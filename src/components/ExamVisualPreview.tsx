import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { GeneralInfoConfig, ShuffledExamResult } from '../types';
import { CheckCircle2, Image as ImageIcon } from 'lucide-react';

interface MathTokenProps {
  latex: string;
  displayMode?: boolean;
}

/**
 * Safely renders a single KaTeX formula into a DOM node via katex.render
 * with trust: false (no dangerouslySetInnerHTML).
 */
const MathSpan: React.FC<MathTokenProps> = ({ latex, displayMode = false }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const normalized = latex
      .replace(/\\vec\{/g, '\\overrightarrow{')
      .replace(/\\vv\{/g, '\\overrightarrow{')
      .replace(/\\hoac\{([\s\S]*?)\}/g, '\\left[\\begin{aligned}$1\\end{aligned}\\right.')
      .replace(/\\heva\{([\s\S]*?)\}/g, '\\left\\{\\begin{aligned}$1\\end{aligned}\\right.');

    try {
      katex.render(normalized, ref.current, {
        displayMode,
        throwOnError: false,
        trust: false,
        strict: false,
      });
    } catch {
      if (ref.current) {
        ref.current.textContent = latex;
      }
    }
  }, [latex, displayMode]);

  return <span ref={ref} className={displayMode ? 'block my-2 overflow-x-auto' : 'inline'} />;
};

interface LatexRichTextProps {
  text: string;
}

/**
 * Parses Vietnamese LaTeX text containing $...$, $$...$$, \[...\], and TikZ blocks
 * into safe React elements without raw HTML injection.
 */
const LatexRichText: React.FC<LatexRichTextProps> = ({ text }) => {
  if (!text) return null;

  // Split out TikZ / center blocks first so they render as clean visual placeholders
  const blockRegex =
    /(?:\\begin\{center\}\s*)?\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}(?:\s*\\end\{center\})?/g;

  const segments: Array<{ kind: 'text' | 'tikz'; value: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', value: text.slice(lastIndex, match.index) });
    }
    segments.push({ kind: 'tikz', value: match[0] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ kind: 'text', value: text.slice(lastIndex) });
  }

  return (
    <span className="leading-relaxed">
      {segments.map((seg, sIdx) => {
        if (seg.kind === 'tikz') {
          const isBbt = /\\tkzTabInit/.test(seg.value);
          return (
            <div
              key={`tikz-${sIdx}`}
              className="my-2.5 px-4 py-3 rounded-lg bg-slate-100 border border-dashed border-slate-300 text-slate-600 text-xs flex items-center gap-2.5"
            >
              <ImageIcon className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                <strong>{isBbt ? 'Bảng biến thiên (TikZ / tkz-tab)' : 'Hình vẽ đồ họa (TikZ)'}</strong>{' '}
                — hiển thị đầy đủ khi biên dịch sang PDF bằng gói <span className="font-mono">ex_test.sty</span>.
              </span>
            </div>
          );
        }

        // Tokenize math expressions: $$...$$, \[...\], $...$
        const mathRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\\])+\$)/g;
        const parts = seg.value.split(mathRegex);

        return (
          <React.Fragment key={`txt-${sIdx}`}>
            {parts.map((part, pIdx) => {
              if (!part) return null;
              if (part.startsWith('$$') && part.endsWith('$$')) {
                return <MathSpan key={pIdx} latex={part.slice(2, -2)} displayMode />;
              }
              if (part.startsWith('\\[') && part.endsWith('\\]')) {
                return <MathSpan key={pIdx} latex={part.slice(2, -2)} displayMode />;
              }
              if (part.startsWith('$') && part.endsWith('$')) {
                return <MathSpan key={pIdx} latex={part.slice(1, -1)} />;
              }
              // Clean simple text-level LaTeX macros for readable preview
              const cleaned = part
                .replace(/\\textbf\{([^}]*)\}/g, '$1')
                .replace(/\\textit\{([^}]*)\}/g, '$1')
                .replace(/\\\\/g, '\n')
                .replace(/\\,/g, ' ');
              return (
                <span key={pIdx} className="whitespace-pre-line">
                  {cleaned}
                </span>
              );
            })}
          </React.Fragment>
        );
      })}
    </span>
  );
};

interface ExamVisualPreviewProps {
  exam: ShuffledExamResult;
  generalInfo: GeneralInfoConfig;
  showAnswers: boolean;
}

export const ExamVisualPreview: React.FC<ExamVisualPreviewProps> = ({
  exam,
  generalInfo,
  showAnswers,
}) => {
  const tnLabels = ['A', 'B', 'C', 'D'];
  const tfLabels = ['a', 'b', 'c', 'd'];

  return (
    <div className="bg-white text-slate-900 rounded-2xl border border-slate-300 shadow-lg p-6 sm:p-10 max-w-4xl mx-auto font-serif">
      {/* Official Exam Header */}
      {generalInfo.kieuTieuDe === 'two_col' ? (
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <div className="grid grid-cols-12 gap-3 text-center text-xs sm:text-sm">
            <div className="col-span-5">
              <div className="uppercase">{generalInfo.soGiaoDuc}</div>
              <div className="font-bold underline uppercase">{generalInfo.truong}</div>
              <div className="mt-1.5 inline-block border border-slate-900 px-2.5 py-0.5 text-xs font-bold">
                {showAnswers ? 'HƯỚNG DẪN GIẢI CHI TIẾT' : 'ĐỀ CHÍNH THỨC'}
              </div>
            </div>
            <div className="col-span-7">
              <div className="font-bold uppercase text-sm sm:text-base">{generalInfo.kyThi}</div>
              <div className="font-bold">MÔN: {generalInfo.monThi}</div>
              <div className="text-xs italic mt-0.5">
                Thời gian làm bài: {generalInfo.thoiGian} (Không kể thời gian phát đề)
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-2 text-xs">
            <span className="italic text-slate-600">
              GV biên soạn: {generalInfo.giaoVien}
            </span>
            <span className="border-2 border-slate-900 px-3 py-0.5 font-bold font-sans tabular-nums">
              Mã đề: {exam.code}
            </span>
          </div>

          {!showAnswers && (
            <div className="mt-3 pt-2 border-t border-dotted border-slate-400 text-xs flex flex-wrap gap-x-6 gap-y-1">
              <span>
                <strong>Họ và tên học sinh:</strong> ......................................................
              </span>
              <span>
                <strong>Lớp:</strong> ...............
              </span>
              <span>
                <strong>SBD:</strong> ...............
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
          <div className="text-base font-bold uppercase">
            {generalInfo.kyThi} — MÃ ĐỀ: {exam.code}
          </div>
          <div className="text-xs mt-1">
            Môn: {generalInfo.monThi} · Thời gian: {generalInfo.thoiGian}
          </div>
        </div>
      )}

      {/* Exam Parts */}
      <div className="space-y-6 text-[14px]">
        {exam.parts.map(part => (
          <section key={part.id} className="space-y-4">
            <div className="border-b border-slate-300 pb-1.5">
              <span className="font-bold uppercase text-slate-900">{part.name}.</span>{' '}
              <span className="font-bold text-slate-900">{part.title}.</span>{' '}
              <span className="italic text-xs text-slate-600">
                (Gồm {part.questions.length} câu)
              </span>
            </div>

            <div className="space-y-4">
              {part.questions.map((q, qIdx) => (
                <div
                  key={`${part.id}-${q.id}-${qIdx}`}
                  className="space-y-2 pb-3 border-b border-slate-100 last:border-b-0"
                >
                  <div className="leading-relaxed">
                    <strong className="text-slate-900 mr-1.5">Câu {qIdx + 1}.</strong>
                    {showAnswers && q.exTestId && (
                      <span className="font-mono text-[11px] text-slate-500 mr-1.5">
                        [{q.exTestId}]
                      </span>
                    )}
                    <LatexRichText text={q.leadText} />
                  </div>

                  {/* Part I: Multiple Choice A, B, C, D */}
                  {part.type === 'TN' && q.choices && q.choices.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pl-4 pt-1">
                      {q.choices.map((c, cIdx) => {
                        const highlight = showAnswers && c.isCorrect;
                        return (
                          <div
                            key={`${q.id}-c-${cIdx}`}
                            className={`flex items-baseline gap-1.5 px-2 py-0.5 rounded ${
                              highlight ? 'bg-red-50 text-red-700 font-semibold' : ''
                            }`}
                          >
                            <strong
                              className={
                                highlight
                                  ? 'inline-flex items-center justify-center w-5 h-5 rounded-full border border-red-600 text-red-700 text-xs shrink-0'
                                  : 'shrink-0'
                              }
                            >
                              {tnLabels[cIdx]}.
                            </strong>
                            <LatexRichText text={c.text} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Part II: True / False a), b), c), d) */}
                  {part.type === 'TF' && q.choices && q.choices.length > 0 && (
                    <div className="space-y-1 pl-4 pt-1">
                      {q.choices.map((c, cIdx) => {
                        const strippedText = c.text.replace(/^[a-d]\)\s*/i, '');
                        return (
                          <div
                            key={`${q.id}-tf-${cIdx}`}
                            className="flex items-start justify-between gap-3 py-0.5"
                          >
                            <div className="flex items-baseline gap-1.5">
                              <strong className="shrink-0">{tfLabels[cIdx]})</strong>
                              <LatexRichText text={strippedText} />
                            </div>
                            {showAnswers && (
                              <span
                                className={`font-sans text-xs font-bold shrink-0 ${
                                  c.isCorrect ? 'text-emerald-700' : 'text-red-600'
                                }`}
                              >
                                {c.isCorrect ? 'Đúng' : 'Sai'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Part III: Short Answer */}
                  {part.type === 'TL' && (
                    <div className="pl-4 pt-1 flex items-center justify-end gap-2 text-xs font-sans">
                      <span className="font-semibold text-slate-700">KQ:</span>
                      <span
                        className={`inline-block min-w-[96px] text-center px-3 py-1 rounded border ${
                          showAnswers
                            ? 'border-red-500 bg-red-50 text-red-700 font-bold tabular-nums'
                            : 'border-slate-400 text-transparent select-none'
                        }`}
                      >
                        {showAnswers ? q.correctAnswer || '—' : '....'}
                      </span>
                    </div>
                  )}

                  {/* Explanation when showAnswers is on */}
                  {showAnswers && q.explanation && (
                    <div className="mt-2 ml-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-1">
                      <div className="font-sans font-bold text-blue-700 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Lời giải chi tiết</span>
                      </div>
                      <LatexRichText text={q.explanation} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Footer note */}
      <div className="mt-8 pt-3 border-t border-slate-300 flex items-center justify-between text-xs italic text-slate-500">
        <span>{generalInfo.giaoVien}</span>
        <span>Hết đề — Mã đề {exam.code}</span>
      </div>
    </div>
  );
};
