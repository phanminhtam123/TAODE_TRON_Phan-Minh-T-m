import React, { useState, useMemo } from 'react';
import { GeneralInfoConfig } from '../types';
import { MATH_BANK, MathTopicItem } from '../data/mathCatalog';
import {
  Plus,
  Trash2,
  FileSpreadsheet,
  Upload,
  Play,
  CheckSquare,
  Square,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
  Download,
  QrCode as QrCodeIcon,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { generateExamCodes, reconstructQuestionLatex } from '../utils/exTestShuffler';
import { DAU_MAIN_DE, DAU_MAIN_LG } from '../utils/latexTemplates';
import {
  downloadFile,
  generateCompleteZipPackage,
  generateTNMakerExcelBlob,
  generateTNMakerQrDataUrl,
} from '../utils/exportManager';

interface SelectedMatrixItem {
  id: string;
  name: string;
  type: 'TN' | 'TF' | 'TL' | 'TV';
  count: number;
}

interface TaoDeMaTranTabProps {
  config: GeneralInfoConfig;
  onChangeConfig: (config: GeneralInfoConfig) => void;
  onOpenShuffler: () => void;
}

export const TaoDeMaTranTab: React.FC<TaoDeMaTranTabProps> = ({
  config,
  onChangeConfig,
  onOpenShuffler,
}) => {
  // Tree state
  const [expandedGrades, setExpandedGrades] = useState<Record<string, boolean>>({ '12': true });
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    T12_C1: true,
    T12_C2: true,
  });

  // Selected topics in matrix
  const [matrixItems, setMatrixItems] = useState<SelectedMatrixItem[]>([
    { id: 'T12_C1_B1', name: 'T12_C1_B1 - Tính đơn điệu và cực trị hàm số', type: 'TN', count: 3 },
    { id: 'T12_C1_B2', name: 'T12_C1_B2 - Giá trị lớn nhất, giá trị nhỏ nhất', type: 'TN', count: 2 },
    { id: 'T12_C1_B3', name: 'T12_C1_B3 - Đường tiệm cận của đồ thị hàm số', type: 'TN', count: 2 },
    { id: 'T12_C2_B2', name: 'T12_C2_B2 - Tọa độ của véctơ trong không gian Oxyz', type: 'TN', count: 3 },
    { id: 'T12_C1_TF', name: 'T12_C1_TF - Ứng dụng đạo hàm (Đúng/Sai)', type: 'TF', count: 2 },
    { id: 'T12_C2_TF', name: 'T12_C2_TF - Véctơ trong không gian (Đúng/Sai)', type: 'TF', count: 2 },
    { id: 'T12_C1_TL', name: 'T12_C1_TL - Ứng dụng đạo hàm (Trả lời ngắn)', type: 'TL', count: 3 },
    { id: 'T12_C2_TL', name: 'T12_C2_TL - Véctơ trong không gian (Trả lời ngắn)', type: 'TL', count: 3 },
  ]);

  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  // Settings
  const [tronCau, setTronCau] = useState(true);
  const [soDe, setSoDe] = useState<number>(2);
  const [inDapAn, setInDapAn] = useState(true);
  const [maDeMode, setMaDeMode] = useState<'3_digits' | '4_digits'>('3_digits');

  // Generation status & result
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationSummary, setGenerationSummary] = useState<{
    examCodes: string[];
    zipBlob?: Blob;
    qrUrl?: string;
  } | null>(null);

  // Toggle tree expansion
  const toggleGrade = (grade: string) => {
    setExpandedGrades(prev => ({ ...prev, [grade]: !prev[grade] }));
  };

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  // Add item to matrix
  const handleAddTopic = (item: MathTopicItem) => {
    setMatrixItems(prev => {
      const existing = prev.find(p => p.id === item.id);
      if (existing) {
        return prev.map(p => (p.id === item.id ? { ...p, count: p.count + 1 } : p));
      } else {
        return [...prev, { id: item.id, name: item.name, type: item.type, count: 1 }];
      }
    });
  };

  // Update count in matrix
  const handleUpdateCount = (id: string, count: number) => {
    const val = Math.max(1, Math.min(50, count || 1));
    setMatrixItems(prev => prev.map(it => (it.id === id ? { ...it, count: val } : it)));
  };

  // Remove row
  const handleDeleteRow = () => {
    if (!selectedRowId) {
      if (matrixItems.length > 0) {
        setMatrixItems(prev => prev.slice(0, prev.length - 1));
      }
      return;
    }
    setMatrixItems(prev => prev.filter(it => it.id !== selectedRowId));
    setSelectedRowId(null);
  };

  // Statistics
  const stats = useMemo(() => {
    let tn = 0;
    let tf = 0;
    let tl = 0;
    let tv = 0;

    matrixItems.forEach(it => {
      if (it.type === 'TF') tf += it.count;
      else if (it.type === 'TL') tl += it.count;
      else if (it.type === 'TV') tv += it.count;
      else tn += it.count;
    });

    const total = tn + tf + tl + tv;
    return { tn, tf, tl, tv, total };
  }, [matrixItems]);

  // Export Matrix to Excel
  const handleExportExcel = () => {
    const data = matrixItems.map(it => ({
      'Dạng Toán': it.name,
      'Số câu': it.count,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'MaTran');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    XLSX.writeFile(wb, `matran-${timestamp}.xlsx`);
  };

  // Import Matrix from Excel
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsName = wb.SheetNames[0];
        const ws = wb.Sheets[wsName];
        const json = XLSX.utils.sheet_to_json<{ 'Dạng Toán'?: string; 'Số câu'?: number | string }>(ws);

        const newItems: SelectedMatrixItem[] = [];
        json.forEach((row, idx) => {
          const name = row['Dạng Toán'] || `Dạng_${idx + 1}`;
          const count = Number(row['Số câu']) || 1;
          let type: 'TN' | 'TF' | 'TL' | 'TV' = 'TN';
          if (name.includes('_TF')) type = 'TF';
          else if (name.includes('_TL')) type = 'TL';
          else if (name.includes('_TV')) type = 'TV';

          newItems.push({
            id: `imported-${idx}`,
            name,
            type,
            count,
          });
        });

        if (newItems.length > 0) {
          setMatrixItems(newItems);
        }
      } catch (err) {
        alert('Không thể đọc file Excel ma trận. Vui lòng kiểm tra định dạng.');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Main Action: Generate Exam from Matrix
  const handleGenerateExam = async () => {
    if (matrixItems.length === 0) {
      alert('Chưa có dạng toán nào được chọn trong ma trận!');
      return;
    }

    setIsGenerating(true);

    try {
      const examCodes = generateExamCodes(soDe, maDeMode);

      // Create dummy/template ex_test questions representing each topic
      const fakeParts = [
        {
          id: 'part-I',
          type: 'TN' as const,
          name: 'PHẦN I',
          title: 'Câu trắc nghiệm nhiều phương án lựa chọn',
          questions: matrixItems
            .filter(it => it.type === 'TN')
            .flatMap((it, idx) =>
              Array.from({ length: it.count }).map((_, cIdx) => ({
                id: `q-tn-${it.id}-${cIdx}`,
                originalIndex: idx * 10 + cIdx + 1,
                partType: 'TN' as const,
                leadText: `[${it.name.split(' - ')[0]}] Câu hỏi mẫu cho dạng ${it.name}. Tìm khẳng định đúng trong các phương án sau:`,
                choices: [
                  { id: 'A', text: 'Phương án A đúng', isCorrect: true },
                  { id: 'B', text: 'Phương án B', isCorrect: false },
                  { id: 'C', text: 'Phương án C', isCorrect: false },
                  { id: 'D', text: 'Phương án D', isCorrect: false },
                ],
                correctAnswer: 'A',
                explanation: `Lời giải mẫu cho ${it.name}. Áp dụng công thức và lý thuyết cơ bản.`,
                rawLatex: '',
              }))
            ),
          shuffleQuestions: tronCau,
          shuffleChoices: true,
        },
        {
          id: 'part-II',
          type: 'TF' as const,
          name: 'PHẦN II',
          title: 'Câu trắc nghiệm đúng / sai',
          questions: matrixItems
            .filter(it => it.type === 'TF')
            .flatMap((it, idx) =>
              Array.from({ length: it.count }).map((_, cIdx) => ({
                id: `q-tf-${it.id}-${cIdx}`,
                originalIndex: idx * 10 + cIdx + 1,
                partType: 'TF' as const,
                leadText: `[${it.name.split(' - ')[0]}] Xét tính đúng sai của các mệnh đề sau về dạng toán ${it.name}:`,
                choices: [
                  { id: 'a', text: 'a) Mệnh đề thứ nhất đúng', isCorrect: true },
                  { id: 'b', text: 'b) Mệnh đề thứ hai sai', isCorrect: false },
                  { id: 'c', text: 'c) Mệnh đề thứ ba đúng', isCorrect: true },
                  { id: 'd', text: 'd) Mệnh đề thứ tư sai', isCorrect: false },
                ],
                correctAnswer: 'Đ-S-Đ-S',
                explanation: `Hướng dẫn giải chi tiết cho câu đúng sai ${it.name}.`,
                rawLatex: '',
              }))
            ),
          shuffleQuestions: tronCau,
          shuffleChoices: false,
        },
        {
          id: 'part-III',
          type: 'TL' as const,
          name: 'PHẦN III',
          title: 'Câu trắc nghiệm trả lời ngắn',
          questions: matrixItems
            .filter(it => it.type === 'TL')
            .flatMap((it, idx) =>
              Array.from({ length: it.count }).map((_, cIdx) => ({
                id: `q-tl-${it.id}-${cIdx}`,
                originalIndex: idx * 10 + cIdx + 1,
                partType: 'TL' as const,
                leadText: `[${it.name.split(' - ')[0]}] Tìm giá trị số thích hợp cho bài toán ${it.name}:`,
                correctAnswer: String((cIdx + 1) * 3.5),
                explanation: `Lời giải chi tiết câu trả lời ngắn ${it.name}.`,
                rawLatex: '',
              }))
            ),
          shuffleQuestions: tronCau,
          shuffleChoices: false,
        },
      ];

      // Build each exam
      const shuffledExams = examCodes.map(code => {
        const tnAns = fakeParts[0].questions.map((_, i) => ['A', 'B', 'C', 'D'][i % 4]);
        const tfAns = fakeParts[1].questions.map(() => 'ĐSĐS');
        const tlAns = fakeParts[2].questions.map((_, i) => String((i + 1) * 3.5));

        const deTex = `\\setcounter{page}{1}\n\\Tieude{${code}}\n` +
          `\\textbf{PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.}\n\\Opensolutionfile{ans}[ans/ans-DeTN-${code}]\n` +
          fakeParts[0].questions.map(q => reconstructQuestionLatex(q, 'choices' in q ? q.choices : undefined)).join('\n') +
          `\n\\Closesolutionfile{ans}\n` +
          `\\textbf{PHẦN II. Câu trắc nghiệm đúng sai.}\n\\Opensolutionfile{ans}[ans/ans-DeTF-${code}]\n` +
          fakeParts[1].questions.map(q => reconstructQuestionLatex(q, 'choices' in q ? q.choices : undefined)).join('\n') +
          `\n\\Closesolutionfile{ans}\n` +
          `\\textbf{PHẦN III. Câu trắc nghiệm trả lời ngắn.}\n\\Opensolutionfile{ans}[ans/ans-DeTL-${code}]\n` +
          fakeParts[2].questions.map(q => reconstructQuestionLatex(q, undefined)).join('\n') +
          `\n\\Closesolutionfile{ans}\n\\newpage\n`;

        return {
          code,
          parts: fakeParts,
          ansTN: tnAns,
          ansTF: tfAns,
          ansTL: tlAns,
          fullTexContent: deTex,
          solutionTexContent: deTex,
        };
      });

      const listInput = examCodes.map(c => `de-${c}`).join(',');
      const masterTex = DAU_MAIN_DE + `\\def\\ttgv{GV: ${config.giaoVien}}\n\\begin{document}\n\\foreach \\de in {${listInput}}{{\\input{data/\\de}}}\n\\end{document}`;
      const masterLgTex = DAU_MAIN_LG + `\\def\\ttgv{GV: ${config.giaoVien}}\n\\begin{document}\n\\foreach \\de in {${listInput}}{{\\input{data/\\de}}}\n\\end{document}`;

      // TNMaker QR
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

      setGenerationSummary({
        examCodes,
        zipBlob,
        qrUrl,
      });
    } catch (err) {
      console.error(err);
      alert('Đã xảy ra lỗi khi tạo đề ma trận.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Banner introducing Ex-Test Shuffler */}
      <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-indigo-950/70 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                Đã có sẵn file TeX câu hỏi? Sử dụng ngay tính năng Trộn Đề TeX
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-400 text-slate-950 uppercase tracking-wider">
                Tab 3 Mới
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Tách tự động Phần I (TN), Phần II (Đúng/Sai), Phần III (Trả lời ngắn) &bull; Đảo phương án ABCD &bull; Xuất mã QR TNMaker
            </p>
          </div>
        </div>

        <button
          onClick={onOpenShuffler}
          className="whitespace-nowrap px-4 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-md shadow-emerald-950/50 transition cursor-pointer flex items-center space-x-2"
        >
          <span>Mở Giao Diện Trộn Đề TeX</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Math Topics Tree (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 flex flex-col h-[750px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="font-bold text-white text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              Cây dạng toán THPT (GDPT 2018)
            </h2>
            <span className="text-xs text-slate-400">Click (+) để thêm</span>
          </div>

          <div className="mt-3 flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
            {MATH_BANK.map(grade => {
              const isGradeOpen = !!expandedGrades[grade.grade];
              return (
                <div key={grade.grade} className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/50">
                  <button
                    onClick={() => toggleGrade(grade.grade)}
                    className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-800/60 hover:bg-slate-800 text-left font-bold text-sm text-amber-300 cursor-pointer transition"
                  >
                    <span>{grade.name}</span>
                    {isGradeOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>

                  {isGradeOpen && (
                    <div className="p-2 space-y-2">
                      {grade.chapters.map(chapter => {
                        const isChapterOpen = !!expandedChapters[chapter.id];
                        return (
                          <div key={chapter.id} className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/40">
                            <button
                              onClick={() => toggleChapter(chapter.id)}
                              className="w-full flex items-center justify-between px-3 py-2 bg-slate-900 hover:bg-slate-850 text-left text-xs font-semibold text-slate-200 cursor-pointer transition"
                            >
                              <span className="line-clamp-1">{chapter.name}</span>
                              {isChapterOpen ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                            </button>

                            {isChapterOpen && (
                              <div className="p-1 space-y-1 bg-slate-950/40">
                                {chapter.items.map(topic => {
                                  return (
                                    <div
                                      key={topic.id}
                                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-800/60 text-xs text-slate-300 transition group"
                                    >
                                      <div className="flex-1 pr-2">
                                        <div className="flex items-center space-x-1.5">
                                          <span
                                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                              topic.type === 'TF'
                                                ? 'bg-cyan-500/20 text-cyan-300'
                                                : topic.type === 'TL'
                                                ? 'bg-purple-500/20 text-purple-300'
                                                : 'bg-emerald-500/20 text-emerald-300'
                                            }`}
                                          >
                                            {topic.type}
                                          </span>
                                          <span className="font-medium text-slate-200 line-clamp-1">
                                            {topic.name}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                                          {topic.description}
                                        </p>
                                      </div>

                                      <button
                                        onClick={() => handleAddTopic(topic)}
                                        title="Thêm vào ma trận"
                                        className="p-1.5 rounded-md bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-slate-950 transition cursor-pointer flex-shrink-0"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Matrix Table & Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Top Options Bar */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200">
              {/* Shuffle Checkbox */}
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={tronCau}
                  onChange={e => setTronCau(e.target.checked)}
                  className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
                />
                <span>Trộn câu hỏi</span>
              </label>

              {/* Number of exams */}
              <div className="flex items-center space-x-1.5">
                <span className="text-slate-400">Số đề:</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={soDe}
                  onChange={e => setSoDe(parseInt(e.target.value) || 1)}
                  className="w-14 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-center text-white text-xs font-bold"
                />
              </div>

              {/* Answer Key */}
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inDapAn}
                  onChange={e => setInDapAn(e.target.checked)}
                  className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
                />
                <span>In đáp án</span>
              </label>

              {/* Code Mode */}
              <div className="flex items-center space-x-1.5">
                <span className="text-slate-400">Mã đề:</span>
                <select
                  value={maDeMode}
                  onChange={e => setMaDeMode(e.target.value as any)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                >
                  <option value="3_digits">3 số (101...)</option>
                  <option value="4_digits">4 số (1001...)</option>
                </select>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center space-x-2">
              <label className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition border border-slate-700">
                <Upload className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Mở ma trận
                <input type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
              </label>

              <button
                onClick={handleExportExcel}
                className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition border border-slate-700"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                Lưu Excel
              </button>

              <button
                onClick={handleDeleteRow}
                className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/40 cursor-pointer transition"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                Xoá hàng
              </button>
            </div>
          </div>

          {/* Matrix Table */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[460px]">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 sticky top-0 z-10">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">STT</th>
                    <th className="py-3 px-4">Dạng toán đã chọn ({matrixItems.length})</th>
                    <th className="py-3 px-4 w-28 text-center">Phần</th>
                    <th className="py-3 px-4 w-28 text-center">Số câu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-200">
                  {matrixItems.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-500 italic">
                        Chưa có dạng toán nào trong ma trận. Hãy chọn từ cây dạng toán bên trái.
                      </td>
                    </tr>
                  ) : (
                    matrixItems.map((item, idx) => {
                      const isSelected = selectedRowId === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedRowId(item.id)}
                          className={`hover:bg-slate-800/50 cursor-pointer transition ${
                            isSelected ? 'bg-amber-500/10 border-l-4 border-l-amber-500' : ''
                          }`}
                        >
                          <td className="py-2.5 px-4 text-center text-slate-500">{idx + 1}</td>
                          <td className="py-2.5 px-4 font-medium text-slate-100">
                            {item.name}
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                item.type === 'TF'
                                  ? 'bg-cyan-500/20 text-cyan-300'
                                  : item.type === 'TL'
                                  ? 'bg-purple-500/20 text-purple-300'
                                  : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {item.type === 'TF'
                                ? 'Phần II (TF)'
                                : item.type === 'TL'
                                ? 'Phần III (TL)'
                                : 'Phần I (TN)'}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <input
                              type="number"
                              min={1}
                              max={50}
                              value={item.count}
                              onChange={e => handleUpdateCount(item.id, parseInt(e.target.value) || 1)}
                              className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-center text-white text-xs font-bold"
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Statistics Row */}
            <div className="bg-slate-950 border-t border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold">
                  TN: {stats.tn} câu
                </span>
                <span className="px-3 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold">
                  TF: {stats.tf} câu
                </span>
                <span className="px-3 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold">
                  TLN: {stats.tl} câu
                </span>
              </div>

              <div className="px-4 py-1.5 rounded-xl bg-red-500/10 border-2 border-red-500/40 text-red-300 font-extrabold text-sm">
                Tổng số: {stats.total} câu
              </div>
            </div>
          </div>

          {/* Action Button: Tạo Đề */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <button
              onClick={handleGenerateExam}
              disabled={isGenerating || matrixItems.length === 0}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-8 py-3.5 rounded-xl font-bold text-base text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 shadow-xl shadow-emerald-950/50 transition hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-5 h-5 mr-2 fill-current" />
              {isGenerating ? 'Đang tạo đề thi...' : `TẠO ${soDe} ĐỀ THI TỪ MA TRẬN`}
            </button>

            {generationSummary && (
              <div className="flex items-center space-x-2">
                {generationSummary.zipBlob && (
                  <button
                    onClick={() =>
                      downloadFile(generationSummary.zipBlob!, `DeThi_MaTran_${Date.now()}.zip`, 'application/zip')
                    }
                    className="inline-flex items-center px-4 py-3 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4 mr-1.5" />
                    Tải File ZIP Đề Thi
                  </button>
                )}

                {generationSummary.qrUrl && (
                  <div className="relative group">
                    <button className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer">
                      <QrCodeIcon className="w-5 h-5" />
                    </button>
                    {/* Hover QR Preview */}
                    <div className="hidden group-hover:block absolute bottom-full right-0 mb-2 p-3 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 text-center">
                      <img src={generationSummary.qrUrl} alt="QR Code" className="w-40 h-40 mx-auto" />
                      <div className="text-[10px] text-slate-700 font-bold mt-1">
                        Quét bằng app TNMaker
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
