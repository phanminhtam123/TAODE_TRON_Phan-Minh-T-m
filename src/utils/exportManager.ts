import * as XLSX from 'xlsx';
import QRCode from 'qrcode';
import JSZip from 'jszip';
import { ShuffledExamResult } from '../types';

const EX_TEST_STY_ASSET_URL = '/assets/aistudio/ex_test_72375dda.txt';

let cachedExTestSty: string | null = null;

/**
 * Loads the attached ex_test.sty package from the workspace public asset
 */
export async function loadExTestStyContent(): Promise<string> {
  if (cachedExTestSty) return cachedExTestSty;
  try {
    const res = await fetch(EX_TEST_STY_ASSET_URL);
    if (res.ok) {
      const text = await res.text();
      if (text.includes('ProvidesPackage{ex_test}')) {
        cachedExTestSty = text;
        return text;
      }
    }
  } catch {
    // fallback to API route
  }
  const apiRes = await fetch('/api/ex-test-sty');
  if (!apiRes.ok) {
    throw new Error('Không tải được gói ex_test.sty.');
  }
  const text = await apiRes.text();
  cachedExTestSty = text;
  return text;
}

export interface CompilePdfResponse {
  ok: boolean;
  blob?: Blob;
  objectUrl?: string;
  error?: string;
  log?: string;
}

/**
 * Calls the backend /api/compile-pdf route to compile a .tex document together with ex_test.sty into PDF
 */
export async function compileTexToPdf(
  texContent: string,
  filename: string
): Promise<CompilePdfResponse> {
  try {
    const res = await fetch('/api/compile-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        texContent,
        filename,
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/pdf')) {
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      return { ok: true, blob, objectUrl };
    }

    const errJson = (await res.json().catch(() => null)) as {
      error?: string;
      log?: string;
    } | null;

    return {
      ok: false,
      error: errJson?.error || `Biên dịch thất bại (mã HTTP ${res.status}).`,
      log: errJson?.log || '',
    };
  } catch (err) {
    return {
      ok: false,
      error: 'Không kết nối được tới dịch vụ biên dịch PDF.',
      log: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Triggers browser download of a Blob or text content
 */
export function downloadFile(content: Blob | string, filename: string, mimeType?: string) {
  const blob =
    typeof content === 'string'
      ? new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' })
      : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generate TNMaker Excel workbook
 * Column 1: Row indices (1, 2, 3...)
 * Column 2..N: Exam codes as header, then answers in sequence (Part I TN, Part II TF, Part III TL)
 */
export function generateTNMakerExcelBlob(shuffledExams: ShuffledExamResult[]): Blob {
  const wb = XLSX.utils.book_new();

  const maxRows = Math.max(
    ...shuffledExams.map(e => e.ansTN.length + e.ansTF.length + e.ansTL.length),
    1
  );

  const data: (string | number)[][] = [];

  const header: (string | number)[] = ['STT'];
  shuffledExams.forEach(e => header.push(e.code));
  data.push(header);

  for (let r = 0; r < maxRows; r++) {
    const row: (string | number)[] = [r + 1];
    for (const exam of shuffledExams) {
      const allAnswers = [
        ...exam.ansTN,
        ...exam.ansTF,
        ...exam.ansTL.map(v => v.replace(/\./g, ',')),
      ];
      row.push(allAnswers[r] !== undefined ? allAnswers[r] : '');
    }
    data.push(row);
  }

  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Dữ liệu');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Generates QR Code Data URL (PNG) from TNMaker JSON payload
 */
export async function generateTNMakerQrDataUrl(qrPayload: string): Promise<string> {
  try {
    const dataUrl = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'L',
      margin: 2,
      width: 400,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });
    return dataUrl;
  } catch (err) {
    console.error('Lỗi sinh mã QR TNMaker:', err);
    return '';
  }
}

/**
 * Creates a comprehensive ZIP file containing all generated LaTeX files,
 * ex_test.sty package, data files, solution files, answer keys, TNMaker Excel, and QR Code image.
 */
export async function generateCompleteZipPackage(
  shuffledExams: ShuffledExamResult[],
  mainTex: string,
  mainLgTex: string,
  _qrPayload: string,
  qrDataUrl: string
): Promise<Blob> {
  const zip = new JSZip();

  // 1. Root main files & bundled ex_test.sty
  zip.file('main.tex', mainTex);
  zip.file('mainLG.tex', mainLgTex);

  try {
    const exTestSty = await loadExTestStyContent();
    zip.file('ex_test.sty', exTestSty);
  } catch {
    // continue even if asset fetch fails
  }

  // 2. data/ folder for each exam
  const dataFolder = zip.folder('data');
  if (dataFolder) {
    shuffledExams.forEach(exam => {
      dataFolder.file(`de-${exam.code}.tex`, exam.fullTexContent);
      dataFolder.file(`loigiai-${exam.code}.tex`, exam.solutionTexContent);
    });
  }

  // 3. ans/ folder for individual solution answer keys
  const ansFolder = zip.folder('ans');
  if (ansFolder) {
    shuffledExams.forEach(exam => {
      if (exam.ansTN.length > 0) {
        const tnContent = exam.ansTN
          .map((ans, idx) => `\\begin{Solution}{${idx + 1}}\n${ans}\n\\end{Solution}`)
          .join('\n');
        ansFolder.file(`ans-DeTN-${exam.code}.tex`, tnContent);
      }

      if (exam.ansTF.length > 0) {
        const tfContent = exam.ansTF
          .map((ans, idx) => `\\begin{Solution}{${idx + 1}}\n${ans}\n\\end{Solution}`)
          .join('\n');
        ansFolder.file(`ans-DeTF-${exam.code}.tex`, tfContent);
      }

      if (exam.ansTL.length > 0) {
        const tlContent = exam.ansTL
          .map((ans, idx) => `\\begin{Solution}{${idx + 1}}\n\\dapsoSA{${ans}}\n\\end{Solution}`)
          .join('\n');
        ansFolder.file(`ans-DeTL-${exam.code}.tex`, tlContent);
      }
    });
  }

  // 4. Excel file
  const excelBlob = generateTNMakerExcelBlob(shuffledExams);
  zip.file('Dap_anTNMaker.xlsx', excelBlob);

  // 5. QR Code PNG
  if (qrDataUrl && qrDataUrl.includes(',')) {
    const base64Data = qrDataUrl.split(',')[1];
    zip.file('QRcode_TNMaker.png', base64Data, { base64: true });
  }

  // 6. User Guide
  const readme = `PHẦN MỀM TRỘN ĐỀ TOÁN THPT - GÓI EX_TEST & LATEX
Tác giả: Thầy Phan Minh Tâm - THPT Chi Lăng, An Giang
-------------------------------------------------------
Cấu trúc thư mục sau khi giải nén:
1. ex_test.sty: Gói lệnh ex_test (phiên bản 3.0 beta 7) đi kèm sẵn để biên dịch ngay.
2. main.tex: File chính biên dịch toàn bộ các mã đề thi.
3. mainLG.tex: File chính biên dịch hướng dẫn giải chi tiết tất cả mã đề.
4. Thư mục data/: Chứa từng mã đề riêng biệt (de-101.tex, loigiai-101.tex, ...).
5. Thư mục ans/: Chứa các file đáp án trích xuất (ans-DeTN, ans-DeTF, ans-DeTL).
6. Dap_anTNMaker.xlsx: File bảng đáp án chuẩn app chấm trắc nghiệm TNMaker.
7. QRcode_TNMaker.png: Mã QR chứa toàn bộ đáp án, quét trực tiếp bằng app TNMaker trên điện thoại.

Cách biên dịch trên máy tính / Overleaf:
Chạy lệnh "pdflatex main.tex" (2 lần để cập nhật số trang và bảng đáp án) hoặc tải toàn bộ thư mục lên Overleaf.
`;
  zip.file('Huong_dan_su_dung.txt', readme);

  return await zip.generateAsync({ type: 'blob' });
}
