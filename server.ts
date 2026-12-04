import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Confined asset path for the attached ex_test.sty package
const ASSETS_BASE_DIR = path.resolve(__dirname, 'public', 'assets', 'aistudio');
const EX_TEST_STY_PATH = path.resolve(ASSETS_BASE_DIR, 'ex_test_72375dda.txt');

const MAX_TEX_BYTES = 2_000_000;
const TEXLIVE_ENDPOINT = 'https://texlive.net/cgi-bin/latexcgi';
const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]{1,64}$/;

// Block dangerous TeX primitives that could attempt shell execution or absolute file access
const DANGEROUS_TEX_PATTERNS: RegExp[] = [
  /\\write\s*18\b/i,
  /\\immediate\s*\\write\s*18\b/i,
  /\\openin\b/i,
  /\\openout\b/i,
  /\\(?:input|include)\s*\{\s*\//i,
  /\\(?:input|include)\s*\{[^}]*\.\.[/\\]/i,
  /\\directlua\b/i,
];

function validateTexSafety(content: string): string | null {
  if (typeof content !== 'string' || content.trim().length === 0) {
    return 'Nội dung LaTeX không được để trống.';
  }
  if (Buffer.byteLength(content, 'utf8') > MAX_TEX_BYTES) {
    return 'Nội dung LaTeX vượt quá giới hạn cho phép (2MB).';
  }
  for (const pattern of DANGEROUS_TEX_PATTERNS) {
    if (pattern.test(content)) {
      return 'Mã LaTeX chứa lệnh hệ thống không được phép biên dịch trực tuyến.';
    }
  }
  return null;
}

async function readExTestPackage(): Promise<string> {
  if (!EX_TEST_STY_PATH.startsWith(ASSETS_BASE_DIR + path.sep)) {
    throw new Error('Invalid ex_test.sty path');
  }
  return fs.readFile(EX_TEST_STY_PATH, 'utf8');
}

function extractLatexErrorSnippet(logText: string): string {
  const lines = logText.split(/\r?\n/);
  const errorLines: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('!') || lines[i].includes('LaTeX Error:') || lines[i].includes('Emergency stop')) {
      errorLines.push(...lines.slice(i, Math.min(lines.length, i + 6)));
      errorLines.push('---');
    }
  }
  if (errorLines.length > 0) {
    return errorLines.slice(0, 40).join('\n');
  }
  return lines.slice(-50).join('\n');
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '5mb' }));

  // Health & package info endpoint
  app.get('/api/ex-test-sty', async (_req: Request, res: Response) => {
    try {
      const styContent = await readExTestPackage();
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(styContent);
    } catch {
      res.status(500).json({ ok: false, error: 'Không tìm thấy gói ex_test.sty trên máy chủ.' });
    }
  });

  // Compile LaTeX (.tex) + attached ex_test.sty -> PDF via TeXLive pdflatex
  app.post('/api/compile-pdf', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        texContent?: unknown;
        filename?: unknown;
        extraFiles?: unknown;
      };

      if (typeof body?.texContent !== 'string') {
        res.status(400).json({ ok: false, error: 'Thiếu nội dung file LaTeX (texContent).' });
        return;
      }

      const safetyError = validateTexSafety(body.texContent);
      if (safetyError) {
        res.status(400).json({ ok: false, error: safetyError });
        return;
      }

      const rawName = typeof body.filename === 'string' ? body.filename.trim() : 'de_thi';
      const safeName = SAFE_FILENAME_RE.test(rawName)
        ? rawName.replace(/\.pdf$/i, '')
        : 'de_thi';

      const exTestSty = await readExTestPackage();

      const formData = new FormData();
      formData.append('filecontents[]', body.texContent);
      formData.append('filename[]', 'document.tex');
      formData.append('filecontents[]', exTestSty);
      formData.append('filename[]', 'ex_test.sty');

      if (Array.isArray(body.extraFiles)) {
        for (const item of body.extraFiles.slice(0, 30)) {
          if (
            item &&
            typeof item === 'object' &&
            typeof (item as { name?: unknown }).name === 'string' &&
            typeof (item as { content?: unknown }).content === 'string'
          ) {
            const extraName = (item as { name: string }).name.trim();
            const extraContent = (item as { content: string }).content;
            if (!SAFE_FILENAME_RE.test(extraName) || extraName.includes('..')) {
              continue;
            }
            if (validateTexSafety(extraContent) === null) {
              formData.append('filecontents[]', extraContent);
              formData.append('filename[]', extraName);
            }
          }
        }
      }

      formData.append('engine', 'pdflatex');
      formData.append('return', 'pdf');

      const upstreamRes = await fetch(TEXLIVE_ENDPOINT, {
        method: 'POST',
        body: formData,
        signal: AbortSignal.timeout(55_000),
      });

      const arrayBuf = await upstreamRes.arrayBuffer();
      const pdfBuffer = Buffer.from(arrayBuf);
      const isPdf = pdfBuffer.length >= 5 && pdfBuffer.subarray(0, 5).toString('ascii') === '%PDF-';

      if (upstreamRes.ok && isPdf) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${safeName}.pdf"`);
        res.setHeader('Cache-Control', 'no-store');
        res.send(pdfBuffer);
        return;
      }

      const logText = pdfBuffer.toString('utf8');
      const snippet = extractLatexErrorSnippet(logText);
      res.status(422).json({
        ok: false,
        error: 'Biên dịch pdflatex không tạo được file PDF. Vui lòng xem chi tiết nhật ký biên dịch.',
        log: snippet || logText.slice(-3000),
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'TimeoutError';
      res.status(504).json({
        ok: false,
        error: isTimeout
          ? 'Quá thời gian biên dịch PDF (55 giây). Hãy thử biên dịch từng mã đề riêng lẻ.'
          : 'Không thể kết nối tới máy chủ biên dịch TeXLive.',
        log: err instanceof Error ? err.message : String(err),
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
