import React, { useState } from 'react';
import { GeneralInfoConfig } from '../types';
import { generateExamCodes, reconstructQuestionLatex } from '../utils/exTestShuffler';
import { DAU_MAIN_DE, DAU_MAIN_LG } from '../utils/latexTemplates';
import {
  downloadFile,
  generateCompleteZipPackage,
  generateTNMakerExcelBlob,
  generateTNMakerQrDataUrl,
} from '../utils/exportManager';
import { X, Zap, Download, Play, CheckCircle } from 'lucide-react';

interface QuickExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  generalInfo: GeneralInfoConfig;
}

export const QuickExamModal: React.FC<QuickExamModalProps> = ({
  isOpen,
  onClose,
  generalInfo,
}) => {
  const [grade, setGrade] = useState<'12' | '11' | '10' | 'THPT'>('12');
  const [chapterFilter, setChapterFilter] = useState('ALL');
  const [numTN, setNumTN] = useState(12);
  const [numTF, setNumTF] = useState(4);
  const [numTL, setNumTL] = useState(6);
  const [numTV, setNumTV] = useState(0);
  const [numExams, setNumExams] = useState(2);

  const [headLeft, setHeadLeft] = useState(generalInfo.kyThi || 'Đề ôn tập Toán THPT');
  const [headRight, setHeadRight] = useState(generalInfo.truong || 'THPT Chi Lăng - An Giang');
  const [footerText, setFooterText] = useState(`Giáo viên: ${generalInfo.giaoVien || 'Phan Minh Tâm'}`);

  const [isGenerating, setIsGenerating] = useState(false);
  const [doneSummary, setDoneSummary] = useState<{
    zipBlob?: Blob;
    codes: string[];
    qrUrl?: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const examCodes = generateExamCodes(numExams, '3_digits');

      const dummyQuestionsTN = Array.from({ length: numTN }).map((_, i) => ({
        id: `q-quick-tn-${i}`,
        originalIndex: i + 1,
        partType: 'TN' as const,
        leadText: `Cho bài toán kiểm tra ôn tập Toán ${grade} câu hỏi số ${i + 1}:`,
        choices: [
          { id: 'A', text: `Khẳng định phương án A`, isCorrect: i % 4 === 0 },
          { id: 'B', text: `Khẳng định phương án B`, isCorrect: i % 4 === 1 },
          { id: 'C', text: `Khẳng định phương án C`, isCorrect: i % 4 === 2 },
          { id: 'D', text: `Khẳng định phương án D`, isCorrect: i % 4 === 3 },
        ],
        correctAnswer: ['A', 'B', 'C', 'D'][i % 4],
        explanation: `Hướng dẫn giải chi tiết câu ${i + 1}.`,
        rawLatex: '',
      }));

      const dummyQuestionsTF = Array.from({ length: numTF }).map((_, i) => ({
        id: `q-quick-tf-${i}`,
        originalIndex: i + 1,
        partType: 'TF' as const,
        leadText: `Xét tính đúng sai của các khẳng định sau về chương trình Toán ${grade}:`,
        choices: [
          { id: 'a', text: `a) Mệnh đề thứ nhất`, isCorrect: true },
          { id: 'b', text: `b) Mệnh đề thứ hai`, isCorrect: false },
          { id: 'c', text: `c) Mệnh đề thứ ba`, isCorrect: true },
          { id: 'd', text: `d) Mệnh đề thứ tư`, isCorrect: false },
        ],
        correctAnswer: 'Đ-S-Đ-S',
        explanation: `Hướng dẫn giải chi tiết câu đúng sai số ${i + 1}.`,
        rawLatex: '',
      }));

      const dummyQuestionsTL = Array.from({ length: numTL }).map((_, i) => ({
        id: `q-quick-tl-${i}`,
        originalIndex: i + 1,
        partType: 'TL' as const,
        leadText: `Tính giá trị của bài toán số ${i + 1}:`,
        correctAnswer: String(i * 2 + 5),
        explanation: `Lời giải chi tiết câu trả lời ngắn số ${i + 1}.`,
        rawLatex: '',
      }));

      const shuffledExams = examCodes.map(code => {
        const tnAns = dummyQuestionsTN.map(q => q.correctAnswer);
        const tfAns = dummyQuestionsTF.map(() => 'ĐSĐS');
        const tlAns = dummyQuestionsTL.map(q => q.correctAnswer);

        const deTex = `\\setcounter{page}{1}\n\\begin{center}\\Large{\\textbf{${headLeft} ${grade} - Mã đề: ${code}}}\\end{center}\\par\n` +
          `\\textbf{PHẦN I. Trắc nghiệm nhiều phương án lựa chọn:}\n\\Opensolutionfile{ans}[ans/ans-DeTN-${code}]\n` +
          dummyQuestionsTN.map(q => reconstructQuestionLatex(q, q.choices)).join('\n') +
          `\n\\Closesolutionfile{ans}\n` +
          `\\textbf{PHẦN II. Trắc nghiệm Đúng / Sai:}\n\\Opensolutionfile{ans}[ans/ans-DeTF-${code}]\n` +
          dummyQuestionsTF.map(q => reconstructQuestionLatex(q, q.choices)).join('\n') +
          `\n\\Closesolutionfile{ans}\n` +
          `\\textbf{PHẦN III. Trả lời ngắn:}\n\\Opensolutionfile{ans}[ans/ans-DeTL-${code}]\n` +
          dummyQuestionsTL.map(q => reconstructQuestionLatex(q, undefined)).join('\n') +
          `\n\\Closesolutionfile{ans}\n\\newpage\n`;

        return {
          code,
          parts: [],
          ansTN: tnAns,
          ansTF: tfAns,
          ansTL: tlAns,
          fullTexContent: deTex,
          solutionTexContent: deTex,
        };
      });

      const listInput = examCodes.map(c => `de-${c}`).join(',');
      const masterTex = DAU_MAIN_DE + `\\def\\ttgv{${footerText}}\n\\begin{document}\n\\foreach \\de in {${listInput}}{{\\input{data/\\de}}}\n\\end{document}`;
      const masterLgTex = DAU_MAIN_LG + `\\def\\ttgv{${footerText}}\n\\begin{document}\n\\foreach \\de in {${listInput}}{{\\input{data/\\de}}}\n\\end{document}`;

      const qrDict = shuffledExams.map(
        e => `"${e.code}":"${e.ansTN.join('')}#${e.ansTF.join('_')}#${e.ansTL.join('_')}"`
      );
      const qrPayload = `{${qrDict.join(',')},"success":true,"type":5}`;
      const qrUrl = await generateTNMakerQrDataUrl(qrPayload);

      const zipBlob = await generateCompleteZipPackage(
        shuffledExams,
        masterTex,
        masterLgTex,
        qrPayload,
        qrUrl
      );

      setDoneSummary({
        codes: examCodes,
        zipBlob,
        qrUrl,
      });
    } catch (err) {
      console.error(err);
      alert('Lỗi tạo đề nhanh.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
              <Zap className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">TẠO ĐỀ NHANH THEO KHỐI LỚP VÀ CHƯƠNG</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Khối Lớp:</label>
              <select
                value={grade}
                onChange={e => setGrade(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
              >
                <option value="12">Lớp 12</option>
                <option value="11">Lớp 11</option>
                <option value="10">Lớp 10</option>
                <option value="THPT">Toán THPT Tổng hợp</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Lọc chương:</label>
              <input
                type="text"
                value={chapterFilter}
                onChange={e => setChapterFilter(e.target.value)}
                placeholder="Nhập 'ALL' hoặc 'C1, C2...'"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
              />
            </div>
          </div>

          {/* Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div>
              <label className="block text-[11px] font-bold text-emerald-400 mb-1">Trắc nghiệm (TN):</label>
              <input
                type="number"
                value={numTN}
                onChange={e => setNumTN(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-center font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-cyan-400 mb-1">Đúng / Sai (TF):</label>
              <input
                type="number"
                value={numTF}
                onChange={e => setNumTF(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-center font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-purple-400 mb-1">Trả lời ngắn (TL):</label>
              <input
                type="number"
                value={numTL}
                onChange={e => setNumTL(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-center font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-pink-400 mb-1">Tự luận (TV):</label>
              <input
                type="number"
                value={numTV}
                onChange={e => setNumTV(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-center font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-amber-400 mb-1">Số lượng đề:</label>
              <input
                type="number"
                value={numExams}
                onChange={e => setNumExams(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-center font-bold text-xs"
              />
            </div>
          </div>

          {/* Titles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tiêu đề trái:</label>
              <input
                type="text"
                value={headLeft}
                onChange={e => setHeadLeft(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tiêu đề phải:</label>
              <input
                type="text"
                value={headRight}
                onChange={e => setHeadRight(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Chân trang:</label>
              <input
                type="text"
                value={footerText}
                onChange={e => setFooterText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
              />
            </div>
          </div>

          {/* Result summary */}
          {doneSummary && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs text-emerald-300">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>
                  Đã tạo thành công {doneSummary.codes.length} đề thi! Mã đề: {doneSummary.codes.join(', ')}
                </span>
              </div>

              {doneSummary.zipBlob && (
                <button
                  onClick={() =>
                    downloadFile(doneSummary.zipBlob!, `DeNhanh_${grade}_${Date.now()}.zip`, 'application/zip')
                  }
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải file ZIP</span>
                </button>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Đóng
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 transition shadow-lg cursor-pointer flex items-center space-x-1.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isGenerating ? 'Đang tạo đề...' : 'BẮT ĐẦU TẠO ĐỀ NHANH'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
