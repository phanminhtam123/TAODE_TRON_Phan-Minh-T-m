import React, { useState, useMemo, useEffect } from 'react';
import {
  ClassificationMode,
  GeneralInfoConfig,
  PartType,
  QuestionCategoryGroup,
  ShuffledExamResult,
  ShufflerSettings,
  TexSourceFile,
} from '../types';
import {
  buildCategoriesFromQuestions,
  PART_META,
  parseMultiExTestFiles,
} from '../utils/exTestParser';
import { shuffleFromCategories } from '../utils/exTestShuffler';
import { SAMPLE_MULTI_TEX_FILES } from '../utils/latexTemplates';
import {
  downloadFile,
  generateCompleteZipPackage,
  generateTNMakerExcelBlob,
  generateTNMakerQrDataUrl,
} from '../utils/exportManager';
import {
  X,
  Shuffle,
  Upload,
  FileCode,
  CheckCircle,
  Copy,
  Download,
  QrCode,
  FileSpreadsheet,
  Pin,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Sliders,
  Trash2,
  Plus,
  Files,
  Minus,
  FolderOpen,
  AlertCircle,
} from 'lucide-react';

interface ExTestShufflerModalProps {
  isOpen: boolean;
  onClose: () => void;
  generalInfo: GeneralInfoConfig;
}

const CLASSIFICATION_OPTIONS: Array<{
  mode: ClassificationMode;
  label: string;
  hint: string;
}> = [
  {
    mode: 'by_section_or_dang',
    label: 'Theo Dạng / Mục',
    hint: 'Tách theo \\section, \\begin{dang}, Dạng X trong file',
  },
  {
    mode: 'by_file_and_type',
    label: 'Theo File nguồn',
    hint: 'Mỗi file .tex là một dạng riêng theo từng Phần',
  },
  {
    mode: 'by_id_and_level',
    label: 'Theo Mã ID ex_test',
    hint: 'Phân loại theo mã %[2D1N1-1] và mức độ NB/TH/VD/VDC',
  },
  {
    mode: 'by_part_only',
    label: 'Gộp theo Phần (I–IV)',
    hint: 'Chỉ tách Phần I (TN), II (Đ/S), III (TLN), IV (TL)',
  },
];

function createDefaultSampleFiles(): TexSourceFile[] {
  return SAMPLE_MULTI_TEX_FILES.map((f, idx) => ({
    id: `sample-${idx + 1}`,
    name: f.name,
    content: f.content,
  }));
}

export const ExTestShufflerModal: React.FC<ExTestShufflerModalProps> = ({
  isOpen,
  onClose,
  generalInfo,
}) => {
  // Steps: 'input' (multi-file upload) -> 'classify' (categories & counts) -> 'results'
  const [currentStep, setCurrentStep] = useState<'input' | 'classify' | 'results'>('input');

  // Multiple .tex source files
  const [sourceFiles, setSourceFiles] = useState<TexSourceFile[]>(() =>
    createDefaultSampleFiles()
  );
  const [activeFileId, setActiveFileId] = useState<string>('sample-1');
  const [isDragOver, setIsDragOver] = useState(false);

  // Classification mode & stateful categories (user can edit selectedCount, enabled, pinned)
  const [classificationMode, setClassificationMode] =
    useState<ClassificationMode>('by_section_or_dang');
  const [categories, setCategories] = useState<QuestionCategoryGroup[]>([]);
  const [partFilter, setPartFilter] = useState<'ALL' | PartType>('ALL');
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Record<string, boolean>>({});
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<Record<string, boolean>>({});

  // Shuffling settings
  const [settings, setSettings] = useState<ShufflerSettings>({
    numExams: 4,
    codeMode: '3_digits',
    customCodes: '101, 102, 103, 104',
    shuffleQuestions: true,
    keepCategoryOrder: false,
    shuffleChoices: true,
    shuffleSubQuestionsTF: false,
    includeSolutions: true,
    includeAnsBox: true,
    headerStyle: generalInfo.kieuTieuDe || 'two_col',
  });

  // Results state
  const [shuffledResults, setShuffledResults] = useState<{
    shuffledExams: ShuffledExamResult[];
    mainTex: string;
    mainLgTex: string;
    qrPayload: string;
  } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [activeExamCode, setActiveExamCode] = useState<string>('');
  const [activeResultTab, setActiveResultTab] = useState<'tex' | 'sol' | 'matrix' | 'qr'>('tex');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live parsed overview of all uploaded files
  const liveBank = useMemo(() => {
    return parseMultiExTestFiles(sourceFiles, classificationMode);
  }, [sourceFiles, classificationMode]);

  // Sync categories whenever source files or classification mode change
  useEffect(() => {
    setCategories(prev =>
      buildCategoriesFromQuestions(liveBank.allQuestions, classificationMode, prev)
    );
  }, [liveBank.allQuestions, classificationMode]);

  // Keep activeFileId valid
  useEffect(() => {
    if (sourceFiles.length > 0 && !sourceFiles.some(f => f.id === activeFileId)) {
      setActiveFileId(sourceFiles[0].id);
    }
  }, [sourceFiles, activeFileId]);

  // Compute live selected summary from categories
  const selectionSummary = useMemo(() => {
    const byPart: Record<PartType, { available: number; selected: number; categoryCount: number }> = {
      TN: { available: 0, selected: 0, categoryCount: 0 },
      TF: { available: 0, selected: 0, categoryCount: 0 },
      TL: { available: 0, selected: 0, categoryCount: 0 },
      TV: { available: 0, selected: 0, categoryCount: 0 },
    };

    let totalAvailable = 0;
    let totalSelected = 0;

    for (const cat of categories) {
      const avail = cat.questions.length;
      const sel = cat.enabled ? cat.selectedCount : 0;
      byPart[cat.partType].available += avail;
      byPart[cat.partType].selected += sel;
      byPart[cat.partType].categoryCount += 1;
      totalAvailable += avail;
      totalSelected += sel;
    }

    return { byPart, totalAvailable, totalSelected };
  }, [categories]);

  if (!isOpen) return null;

  // Read multiple uploaded files
  const readIncomingFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const filesArray = Array.from(fileList);
    Promise.all(
      filesArray.map(
        file =>
          new Promise<TexSourceFile>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = evt => {
              resolve({
                id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                name: file.name,
                content: (evt.target?.result as string) || '',
              });
            };
            reader.onerror = () => reject(new Error(`Không đọc được file ${file.name}`));
            reader.readAsText(file, 'utf-8');
          })
      )
    )
      .then(loadedFiles => {
        setSourceFiles(prev => {
          // If only default sample files are currently loaded and user uploads their own, replace samples cleanly
          const isOnlySamples = prev.every(f => f.id.startsWith('sample-'));
          const next = isOnlySamples ? loadedFiles : [...prev, ...loadedFiles];
          if (loadedFiles.length > 0) {
            setActiveFileId(loadedFiles[0].id);
          }
          return next;
        });
      })
      .catch(err => {
        setErrorMsg(err.message || 'Lỗi đọc file .tex');
      });
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    readIncomingFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    readIncomingFiles(e.dataTransfer.files);
  };

  const handleAddEmptyTexFile = () => {
    const newIndex = sourceFiles.length + 1;
    const newFile: TexSourceFile = {
      id: `manual-${Date.now()}`,
      name: `Dang_${newIndex}.tex`,
      content: `\\section{Dạng ${newIndex}: Chủ đề mới}\n\n\\begin{ex}%[2D1N1-1]\nNội dung câu hỏi...\n\\choice\n{\\True Phương án A}\n{Phương án B}\n{Phương án C}\n{Phương án D}\n\\loigiai{Lời giải chi tiết.}\n\\end{ex}\n`,
    };
    setSourceFiles(prev => [...prev, newFile]);
    setActiveFileId(newFile.id);
    setErrorMsg(null);
  };

  const handleLoadSamplePack = () => {
    const samples = createDefaultSampleFiles();
    setSourceFiles(samples);
    setActiveFileId(samples[0].id);
    setErrorMsg(null);
  };

  const handleRemoveFile = (fileId: string) => {
    setSourceFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleClearAllFiles = () => {
    setSourceFiles([]);
    setActiveFileId('');
    setShuffledResults(null);
  };

  const handleUpdateActiveFileContent = (newContent: string) => {
    setSourceFiles(prev =>
      prev.map(f => (f.id === activeFileId ? { ...f, content: newContent } : f))
    );
  };

  const handleRenameActiveFile = (newName: string) => {
    setSourceFiles(prev =>
      prev.map(f => (f.id === activeFileId ? { ...f, name: newName } : f))
    );
  };

  const handleProceedToClassify = () => {
    if (liveBank.totalQuestions === 0) {
      setErrorMsg('Chưa nhận diện được câu hỏi \\begin{ex}...\\end{ex} nào từ các file TeX đã nạp.');
      return;
    }
    setErrorMsg(null);
    setCurrentStep('classify');
  };

  // Category manipulation handlers
  const handleToggleCategoryEnabled = (catId: string) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.id !== catId) return cat;
        const nextEnabled = !cat.enabled;
        return {
          ...cat,
          enabled: nextEnabled,
          selectedCount:
            nextEnabled && cat.selectedCount === 0
              ? Math.min(1, cat.questions.length)
              : cat.selectedCount,
        };
      })
    );
  };

  const handleUpdateCategoryCount = (catId: string, nextVal: number) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.id !== catId) return cat;
        const pinnedCount = cat.questions.filter(q => q.isPinned).length;
        const maxAvail = cat.questions.length;
        const clamped = Math.max(pinnedCount, Math.min(maxAvail, Number.isNaN(nextVal) ? 0 : nextVal));
        return {
          ...cat,
          selectedCount: clamped,
          enabled: clamped > 0,
        };
      })
    );
  };

  const handleQuickQuotaAction = (action: 'max' | 'half' | 'one' | 'zero') => {
    setCategories(prev =>
      prev.map(cat => {
        if (partFilter !== 'ALL' && cat.partType !== partFilter) return cat;
        const maxAvail = cat.questions.length;
        const pinnedCount = cat.questions.filter(q => q.isPinned).length;
        let target = maxAvail;
        if (action === 'half') target = Math.max(pinnedCount, Math.ceil(maxAvail / 2));
        else if (action === 'one') target = Math.max(pinnedCount, Math.min(1, maxAvail));
        else if (action === 'zero') target = pinnedCount;
        return {
          ...cat,
          selectedCount: target,
          enabled: target > 0,
        };
      })
    );
  };

  const handleTogglePinQuestion = (catId: string, questionId: string) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.id !== catId) return cat;
        const nextQuestions = cat.questions.map(q =>
          q.id === questionId ? { ...q, isPinned: !q.isPinned } : q
        );
        const pinnedCount = nextQuestions.filter(q => q.isPinned).length;
        const nextSelected = Math.max(cat.selectedCount, pinnedCount);
        return {
          ...cat,
          questions: nextQuestions,
          selectedCount: nextSelected,
          enabled: nextSelected > 0 ? true : cat.enabled,
        };
      })
    );
  };

  // Run shuffling from classified categories
  const handleExecuteShuffle = async () => {
    if (selectionSummary.totalSelected === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 câu hỏi trong các dạng để tiến hành trộn đề.');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const res = shuffleFromCategories(categories, settings, generalInfo);
      setShuffledResults(res);
      setActiveExamCode(res.shuffledExams[0]?.code || '');

      const qrUrl = await generateTNMakerQrDataUrl(res.qrPayload);
      setQrDataUrl(qrUrl);

      setCurrentStep('results');
    } catch (err) {
      console.error(err);
      setErrorMsg('Có lỗi xảy ra trong quá trình trộn đề. Vui lòng kiểm tra lại cấu trúc TeX.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Exports
  const handleDownloadZip = async () => {
    if (!shuffledResults) return;
    const blob = await generateCompleteZipPackage(
      shuffledResults.shuffledExams,
      shuffledResults.mainTex,
      shuffledResults.mainLgTex,
      shuffledResults.qrPayload,
      qrDataUrl
    );
    downloadFile(blob, `BoDeTron_ExTest_${Date.now()}.zip`, 'application/zip');
  };

  const handleDownloadExcel = () => {
    if (!shuffledResults) return;
    const blob = generateTNMakerExcelBlob(shuffledResults.shuffledExams);
    downloadFile(blob, `Dap_anTNMaker.xlsx`);
  };

  const handleDownloadQrImage = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = 'QRcode_TNMaker.png';
    a.click();
  };

  const handleCopyCurrentTex = () => {
    if (!shuffledResults) return;
    const currentExam = shuffledResults.shuffledExams.find(e => e.code === activeExamCode);
    if (!currentExam) return;

    const content =
      activeResultTab === 'sol' ? currentExam.solutionTexContent : currentExam.fullTexContent;
    navigator.clipboard.writeText(content);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const activeFile = sourceFiles.find(f => f.id === activeFileId);
  const currentExam = shuffledResults?.shuffledExams.find(e => e.code === activeExamCode);
  const visibleParts: PartType[] =
    partFilter === 'ALL' ? ['TN', 'TF', 'TL', 'TV'] : [partFilter];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="relative w-full max-w-6xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Modal Header */}
        <div className="bg-slate-950 border-b border-slate-800 px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Shuffle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Trộn đề từ nhiều file TeX (ex_test)
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Phân loại từng dạng câu hỏi · Chọn số câu mỗi dạng · Tách Phần I–IV · Xuất TNMaker QR
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Step Segmented Navigation */}
            <div className="hidden md:flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-medium">
              <button
                onClick={() => setCurrentStep('input')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  currentStep === 'input'
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                1. Nguồn file ({sourceFiles.length})
              </button>
              <button
                onClick={handleProceedToClassify}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  currentStep === 'classify'
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                2. Phân loại &amp; Chọn số câu ({selectionSummary.totalSelected})
              </button>
              {shuffledResults && (
                <button
                  onClick={() => setCurrentStep('results')}
                  className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentStep === 'results'
                      ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  3. Kết quả ({shuffledResults.shuffledExams.length} đề)
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              aria-label="Đóng cửa sổ trộn đề"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Error Notification Banner */}
        {errorMsg && (
          <div className="mx-6 mt-4 px-4 py-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-200 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-red-300 hover:text-white text-xs font-semibold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* ============================================================== */}
          {/* STEP 1: MULTI-FILE TEX UPLOAD & SOURCE MANAGER                 */}
          {/* ============================================================== */}
          {currentStep === 'input' && (
            <div className="space-y-5">
              {/* Multi-file Drop Zone */}
              <div
                onDragOver={e => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
                  isDragOver
                    ? 'border-emerald-400 bg-emerald-950/20'
                    : 'border-slate-700 bg-slate-950/50 hover:border-slate-600'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
                  <div className="flex items-center gap-4 text-left">
                    <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Kéo thả một hoặc nhiều file <span className="font-mono text-emerald-300">.tex</span> vào đây
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Hệ thống tự động gom câu hỏi từ tất cả các file, đọc mã <span className="font-mono">%[2D1N1-1]</span>, tiêu đề <span className="font-mono">\section</span> / Dạng và tách Phần I–IV.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors cursor-pointer whitespace-nowrap">
                      <FolderOpen className="w-4 h-4 mr-1.5" />
                      Chọn nhiều file .tex
                      <input
                        type="file"
                        accept=".tex,.txt"
                        multiple
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleAddEmptyTexFile}
                      className="inline-flex items-center px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1.5" />
                      Dán TeX mới
                    </button>

                    <button
                      type="button"
                      onClick={handleLoadSamplePack}
                      className="inline-flex items-center px-3.5 py-2.5 rounded-xl text-xs font-semibold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Nạp bộ 3 file mẫu
                    </button>
                  </div>
                </div>
              </div>

              {/* Multi-file Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <div className="flex flex-wrap items-center gap-3 text-slate-300 tabular-nums">
                  <span className="font-semibold text-white">
                    Đã nạp {sourceFiles.length} file · Tổng {liveBank.totalQuestions} câu hỏi
                  </span>
                  <span className="text-slate-600" aria-hidden="true">|</span>
                  <span>Phần I (TN): <strong className="text-emerald-400">{liveBank.partCounts.TN}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Phần II (Đ/S): <strong className="text-cyan-400">{liveBank.partCounts.TF}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Phần III (TLN): <strong className="text-purple-400">{liveBank.partCounts.TL}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Phần IV (TL): <strong className="text-pink-400">{liveBank.partCounts.TV}</strong></span>
                </div>

                {sourceFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllFiles}
                    className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    Xóa toàn bộ file
                  </button>
                )}
              </div>

              {/* Split Workspace: File List + TeX Code Editor */}
              {sourceFiles.length === 0 ? (
                <div className="py-16 text-center rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                  <Files className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm text-slate-400">
                    Chưa có file TeX nào. Hãy chọn nhiều file <span className="font-mono">.tex</span> từ máy tính hoặc nạp bộ 3 file mẫu để thử nghiệm.
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadSamplePack}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    Nạp bộ 3 file mẫu (29 câu)
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Uploaded Files List */}
                  <div className="lg:col-span-4 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col max-h-[420px]">
                    <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">
                        Danh sách file nguồn ({sourceFiles.length})
                      </span>
                      <label className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5" />
                        Thêm file
                        <input
                          type="file"
                          accept=".tex,.txt"
                          multiple
                          onChange={handleFileInputChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80">
                      {liveBank.files.map(file => {
                        const isSelected = file.id === activeFileId;
                        const fileQuestions = liveBank.allQuestions.filter(
                          q => q.sourceFileId === file.id
                        );
                        const tnC = fileQuestions.filter(q => q.partType === 'TN').length;
                        const tfC = fileQuestions.filter(q => q.partType === 'TF').length;
                        const tlC = fileQuestions.filter(q => q.partType === 'TL').length;
                        const tvC = fileQuestions.filter(q => q.partType === 'TV').length;

                        const breakdown = [
                          tnC ? `${tnC} TN` : null,
                          tfC ? `${tfC} Đ/S` : null,
                          tlC ? `${tlC} TLN` : null,
                          tvC ? `${tvC} TL` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ');

                        return (
                          <div
                            key={file.id}
                            onClick={() => setActiveFileId(file.id)}
                            className={`px-4 py-3 flex items-start justify-between gap-2 cursor-pointer transition-colors ${
                              isSelected ? 'bg-slate-800/80' : 'hover:bg-slate-900'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <FileCode
                                  className={`w-4 h-4 shrink-0 ${
                                    isSelected ? 'text-emerald-400' : 'text-slate-500'
                                  }`}
                                />
                                <span
                                  className={`text-xs font-semibold truncate ${
                                    isSelected ? 'text-white' : 'text-slate-300'
                                  }`}
                                >
                                  {file.name}
                                </span>
                              </div>
                              <div className="mt-1 pl-6 text-[11px] text-slate-400 tabular-nums">
                                <span className="text-slate-200 font-medium">
                                  {file.questionCount || 0} câu
                                </span>
                                {breakdown && (
                                  <>
                                    <span className="mx-1.5" aria-hidden="true">·</span>
                                    <span>{breakdown}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                handleRemoveFile(file.id);
                              }}
                              title="Xóa file này"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Active File Editor */}
                  <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col max-h-[420px]">
                    {activeFile ? (
                      <>
                        <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                            <input
                              type="text"
                              value={activeFile.name}
                              onChange={e => handleRenameActiveFile(e.target.value)}
                              className="bg-transparent text-xs font-semibold text-white focus:outline-none focus:bg-slate-900 px-2 py-1 rounded border border-transparent focus:border-slate-700 flex-1 min-w-0"
                            />
                          </div>
                          <span className="text-[11px] text-slate-500 font-mono tabular-nums shrink-0">
                            {activeFile.content.length.toLocaleString()} ký tự
                          </span>
                        </div>
                        <textarea
                          value={activeFile.content}
                          onChange={e => handleUpdateActiveFileContent(e.target.value)}
                          placeholder="Dán hoặc chỉnh sửa mã LaTeX ex_test tại đây..."
                          className="flex-1 w-full bg-slate-950 font-mono text-xs text-slate-200 p-4 focus:outline-none resize-none leading-relaxed"
                        />
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
                        Chọn một file bên trái để xem hoặc chỉnh sửa mã TeX.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 1 Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-xs text-slate-400">
                  Mẹo: Bạn có thể chọn cùng lúc nhiều file .tex (VD: Chương 1, Chương 2, Chương 3...) để trộn thành 1 đề tổng hợp.
                </span>
                <button
                  type="button"
                  onClick={handleProceedToClassify}
                  disabled={liveBank.totalQuestions === 0}
                  className="px-6 py-3 rounded-xl font-semibold text-sm text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Phân loại dạng &amp; Chọn số câu</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 2: CLASSIFY BY QUESTION TYPE & SELECT COUNT PER CATEGORY  */}
          {/* ============================================================== */}
          {currentStep === 'classify' && (
            <div className="space-y-6">
              {/* Classification Mode Switcher & Live Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Mode Selector */}
                <div className="lg:col-span-7 bg-slate-950 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">
                      Tiêu chí phân loại dạng câu hỏi
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {CLASSIFICATION_OPTIONS.find(o => o.mode === classificationMode)?.hint}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800">
                    {CLASSIFICATION_OPTIONS.map(opt => (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => setClassificationMode(opt.mode)}
                        className={`px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                          classificationMode === opt.mode
                            ? 'bg-emerald-400 text-slate-950 font-semibold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Quota Counter */}
                <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-slate-400">
                      Cơ cấu mỗi đề sẽ trộn
                    </span>
                    <span className="text-lg font-bold text-emerald-400 tabular-nums">
                      {selectionSummary.totalSelected}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        / {selectionSummary.totalAvailable} câu ngân hàng
                      </span>
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800/80 text-xs tabular-nums">
                    <div>
                      <div className="text-[11px] text-slate-500">Phần I (TN)</div>
                      <div className="font-semibold text-slate-100">
                        {selectionSummary.byPart.TN.selected}
                        <span className="text-slate-500 font-normal">/{selectionSummary.byPart.TN.available}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Phần II (Đ/S)</div>
                      <div className="font-semibold text-slate-100">
                        {selectionSummary.byPart.TF.selected}
                        <span className="text-slate-500 font-normal">/{selectionSummary.byPart.TF.available}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Phần III (TLN)</div>
                      <div className="font-semibold text-slate-100">
                        {selectionSummary.byPart.TL.selected}
                        <span className="text-slate-500 font-normal">/{selectionSummary.byPart.TL.available}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Phần IV (TL)</div>
                      <div className="font-semibold text-slate-100">
                        {selectionSummary.byPart.TV.selected}
                        <span className="text-slate-500 font-normal">/{selectionSummary.byPart.TV.available}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter & Quick Quota Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Part Filter */}
                <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs overflow-x-auto">
                  {(
                    [
                      { key: 'ALL', label: `Tất cả (${categories.length} dạng)` },
                      { key: 'TN', label: `Phần I · TN (${selectionSummary.byPart.TN.categoryCount})` },
                      { key: 'TF', label: `Phần II · Đ/S (${selectionSummary.byPart.TF.categoryCount})` },
                      { key: 'TL', label: `Phần III · TLN (${selectionSummary.byPart.TL.categoryCount})` },
                      { key: 'TV', label: `Phần IV · TL (${selectionSummary.byPart.TV.categoryCount})` },
                    ] as const
                  ).map(tab => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setPartFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        partFilter === tab.key
                          ? 'bg-slate-800 text-white font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Quick Quota Actions */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 hidden sm:inline">Chọn nhanh:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickQuotaAction('max')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors cursor-pointer"
                  >
                    Lấy tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickQuotaAction('half')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors cursor-pointer"
                  >
                    Lấy 50%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickQuotaAction('one')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors cursor-pointer"
                  >
                    Mỗi dạng 1 câu
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickQuotaAction('zero')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 font-medium transition-colors cursor-pointer"
                  >
                    Bỏ chọn
                  </button>
                </div>
              </div>

              {/* Category Table Grouped by Part */}
              <div className="space-y-4">
                {visibleParts.map(pt => {
                  const partCategories = categories.filter(c => c.partType === pt);
                  if (partCategories.length === 0) return null;

                  const partSelectedTotal = partCategories.reduce(
                    (sum, c) => sum + (c.enabled ? c.selectedCount : 0),
                    0
                  );
                  const partAvailTotal = partCategories.reduce(
                    (sum, c) => sum + c.questions.length,
                    0
                  );

                  return (
                    <div
                      key={pt}
                      className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden"
                    >
                      {/* Part Section Header */}
                      <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold text-amber-300">{PART_META[pt].name}</span>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-slate-200 font-medium">{PART_META[pt].title}</span>
                        </div>
                        <div className="text-xs text-slate-400 tabular-nums shrink-0">
                          Đã chọn{' '}
                          <strong className="text-emerald-400">{partSelectedTotal}</strong> /{' '}
                          {partAvailTotal} câu ({partCategories.length} dạng)
                        </div>
                      </div>

                      {/* Table Rows */}
                      <div className="divide-y divide-slate-800/80">
                        {partCategories.map(cat => {
                          const isCatExpanded = !!expandedCategoryIds[cat.id];
                          const pinnedCount = cat.questions.filter(q => q.isPinned).length;
                          const maxAvail = cat.questions.length;

                          return (
                            <div key={cat.id} className="bg-slate-950">
                              <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/50 transition-colors">
                                {/* Left: Checkbox + Expand + Category Title */}
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={cat.enabled && cat.selectedCount > 0}
                                    onChange={() => handleToggleCategoryEnabled(cat.id)}
                                    className="mt-1 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                                  />

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedCategoryIds(prev => ({
                                        ...prev,
                                        [cat.id]: !prev[cat.id],
                                      }))
                                    }
                                    className="mt-0.5 p-0.5 text-slate-400 hover:text-white cursor-pointer shrink-0"
                                    title="Xem danh sách câu hỏi trong dạng này"
                                  >
                                    {isCatExpanded ? (
                                      <ChevronDown className="w-4 h-4" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4" />
                                    )}
                                  </button>

                                  <div className="min-w-0 flex-1">
                                    <div
                                      onClick={() =>
                                        setExpandedCategoryIds(prev => ({
                                          ...prev,
                                          [cat.id]: !prev[cat.id],
                                        }))
                                      }
                                      className={`text-sm font-semibold truncate cursor-pointer ${
                                        cat.enabled && cat.selectedCount > 0
                                          ? 'text-white'
                                          : 'text-slate-500 line-through'
                                      }`}
                                    >
                                      {cat.label}
                                    </div>
                                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                                      <span>{cat.subtitle}</span>
                                      {cat.sourceFiles.length > 1 && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span>{cat.sourceFiles.length} file nguồn</span>
                                        </>
                                      )}
                                      {pinnedCount > 0 && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="text-amber-400 font-medium">
                                            {pinnedCount} câu đã ghim
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Right: Bank Count + Stepper */}
                                <div className="flex items-center justify-between sm:justify-end gap-4 pl-10 sm:pl-0 shrink-0">
                                  <div className="text-right tabular-nums">
                                    <div className="text-[11px] text-slate-500">Ngân hàng</div>
                                    <div className="text-xs font-semibold text-slate-300">
                                      {maxAvail} câu
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] text-slate-400 mr-1">Lấy:</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateCategoryCount(cat.id, cat.selectedCount - 1)
                                      }
                                      disabled={cat.selectedCount <= pinnedCount}
                                      className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 disabled:opacity-30 flex items-center justify-center text-slate-200 cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>

                                    <input
                                      type="number"
                                      min={pinnedCount}
                                      max={maxAvail}
                                      value={cat.enabled ? cat.selectedCount : 0}
                                      onChange={e =>
                                        handleUpdateCategoryCount(
                                          cat.id,
                                          parseInt(e.target.value, 10)
                                        )
                                      }
                                      className="w-14 h-7 bg-slate-900 border border-slate-700 rounded-lg text-center text-xs font-bold text-white tabular-nums focus:outline-none focus:border-emerald-500"
                                    />

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateCategoryCount(
                                          cat.id,
                                          (cat.enabled ? cat.selectedCount : 0) + 1
                                        )
                                      }
                                      disabled={cat.enabled && cat.selectedCount >= maxAvail}
                                      className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 disabled:opacity-30 flex items-center justify-center text-slate-200 cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleUpdateCategoryCount(cat.id, maxAvail)}
                                      className="ml-1 px-2 h-7 rounded-lg text-[11px] font-medium bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-white cursor-pointer"
                                      title="Lấy tối đa câu hỏi trong dạng này"
                                    >
                                      Max
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Expanded Question Inspector inside Category */}
                              {isCatExpanded && (
                                <div className="bg-slate-900/40 border-t border-slate-800/70 px-4 py-2 space-y-1.5 max-h-72 overflow-y-auto">
                                  {cat.questions.map((q, qIdx) => {
                                    const isQOpen = !!expandedQuestionIds[q.id];
                                    return (
                                      <div
                                        key={q.id}
                                        className={`rounded-lg px-3 py-2 border transition-colors ${
                                          q.isPinned
                                            ? 'bg-amber-500/10 border-amber-500/30'
                                            : 'bg-slate-950/70 border-slate-800/80'
                                        }`}
                                      >
                                        <div className="flex items-start justify-between gap-3">
                                          <div
                                            onClick={() =>
                                              setExpandedQuestionIds(prev => ({
                                                ...prev,
                                                [q.id]: !prev[q.id],
                                              }))
                                            }
                                            className="flex-1 min-w-0 cursor-pointer"
                                          >
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                              <span className="font-semibold text-emerald-400 tabular-nums">
                                                Câu {qIdx + 1}
                                              </span>
                                              {q.exTestId && (
                                                <>
                                                  <span className="text-slate-600" aria-hidden="true">·</span>
                                                  <span className="font-mono text-amber-300">
                                                    {q.exTestId}
                                                  </span>
                                                </>
                                              )}
                                              {q.difficultyLabel && (
                                                <>
                                                  <span className="text-slate-600" aria-hidden="true">·</span>
                                                  <span className="text-slate-300">
                                                    {q.difficultyLabel}
                                                  </span>
                                                </>
                                              )}
                                              {q.correctAnswer && (
                                                <>
                                                  <span className="text-slate-600" aria-hidden="true">·</span>
                                                  <span className="font-mono text-slate-300">
                                                    Đ/A: {q.correctAnswer}
                                                  </span>
                                                </>
                                              )}
                                              {q.sourceFileName && (
                                                <>
                                                  <span className="text-slate-600" aria-hidden="true">·</span>
                                                  <span className="text-slate-500">
                                                    {q.sourceFileName}
                                                  </span>
                                                </>
                                              )}
                                            </div>
                                            <p className="text-xs text-slate-400 truncate mt-1 font-mono">
                                              {q.leadText
                                                .replace(/\\[a-zA-Z]+/g, ' ')
                                                .replace(/\$+/g, '')}
                                            </p>
                                          </div>

                                          <button
                                            type="button"
                                            onClick={() => handleTogglePinQuestion(cat.id, q.id)}
                                            title={
                                              q.isPinned
                                                ? 'Bỏ ghim câu hỏi'
                                                : 'Ghim câu hỏi (luôn được chọn trong mọi mã đề)'
                                            }
                                            className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                                              q.isPinned
                                                ? 'bg-amber-400 text-slate-950'
                                                : 'bg-slate-800 text-slate-400 hover:text-amber-300'
                                            }`}
                                          >
                                            <Pin className="w-3.5 h-3.5" />
                                          </button>
                                        </div>

                                        {isQOpen && (
                                          <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2 text-xs">
                                            <div className="p-2.5 rounded-lg bg-slate-900 font-mono text-[11px] text-slate-300 whitespace-pre-wrap">
                                              {q.leadText}
                                            </div>
                                            {q.choices && q.choices.length > 0 && (
                                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                                {q.choices.map(c => (
                                                  <div
                                                    key={c.id}
                                                    className={`px-2.5 py-1.5 rounded-lg border font-mono text-[11px] flex items-center justify-between ${
                                                      c.isCorrect
                                                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                                        : 'bg-slate-900 border-slate-800 text-slate-400'
                                                    }`}
                                                  >
                                                    <span className="truncate">
                                                      <strong>{c.id}.</strong> {c.text}
                                                    </span>
                                                    {c.isCorrect && (
                                                      <span className="text-[10px] font-semibold text-emerald-400 ml-2 shrink-0">
                                                        \True
                                                      </span>
                                                    )}
                                                  </div>
                                                ))}
                                              </div>
                                            )}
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
                  );
                })}
              </div>

              {/* Shuffling Configuration Panel */}
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 border-b border-slate-800 pb-3">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span>Tùy chọn sinh mã đề và xáo trộn</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-medium mb-1.5">
                      Số lượng mã đề cần tạo
                    </label>
                    <select
                      value={settings.numExams}
                      onChange={e =>
                        setSettings({ ...settings, numExams: parseInt(e.target.value, 10) || 2 })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold tabular-nums"
                    >
                      {[1, 2, 4, 6, 8, 10, 12, 16, 20].map(n => (
                        <option key={n} value={n}>
                          {n} mã đề
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-medium mb-1.5">
                      Kiểu đánh mã đề
                    </label>
                    <select
                      value={settings.codeMode}
                      onChange={e =>
                        setSettings({
                          ...settings,
                          codeMode: e.target.value as ShufflerSettings['codeMode'],
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold"
                    >
                      <option value="3_digits">3 chữ số (101, 102...)</option>
                      <option value="4_digits">4 chữ số (1001, 1002...)</option>
                      <option value="custom">Tự nhập danh sách mã đề</option>
                    </select>
                  </div>

                  {settings.codeMode === 'custom' && (
                    <div className="sm:col-span-2">
                      <label className="block text-slate-400 font-medium mb-1.5">
                        Danh sách mã đề (phân cách bằng dấu phẩy)
                      </label>
                      <input
                        type="text"
                        value={settings.customCodes}
                        onChange={e => setSettings({ ...settings, customCodes: e.target.value })}
                        placeholder="VD: 101, 103, 105, 107"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 text-xs text-slate-300">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.shuffleQuestions}
                      onChange={e =>
                        setSettings({ ...settings, shuffleQuestions: e.target.checked })
                      }
                      className="rounded border-slate-700 text-emerald-500"
                    />
                    <span>Trộn thứ tự câu hỏi</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.keepCategoryOrder}
                      onChange={e =>
                        setSettings({ ...settings, keepCategoryOrder: e.target.checked })
                      }
                      className="rounded border-slate-700 text-emerald-500"
                    />
                    <span>Giữ thứ tự từng dạng (chỉ trộn trong dạng)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.shuffleChoices}
                      onChange={e =>
                        setSettings({ ...settings, shuffleChoices: e.target.checked })
                      }
                      className="rounded border-slate-700 text-emerald-500"
                    />
                    <span>Hoán vị 4 phương án A, B, C, D (Phần I)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.shuffleSubQuestionsTF}
                      onChange={e =>
                        setSettings({ ...settings, shuffleSubQuestionsTF: e.target.checked })
                      }
                      className="rounded border-slate-700 text-emerald-500"
                    />
                    <span>Hoán vị 4 ý a, b, c, d (Phần II Đ/S)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.includeAnsBox}
                      onChange={e =>
                        setSettings({ ...settings, includeAnsBox: e.target.checked })
                      }
                      className="rounded border-slate-700 text-emerald-500"
                    />
                    <span>In bảng đáp án cuối file (\indapan)</span>
                  </label>
                </div>
              </div>

              {/* Step 2 Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCurrentStep('input')}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  &larr; Quay lại quản lý file TeX
                </button>

                <button
                  type="button"
                  onClick={handleExecuteShuffle}
                  disabled={isProcessing || selectionSummary.totalSelected === 0}
                  className="px-7 py-3 rounded-xl font-semibold text-sm text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>
                    {isProcessing
                      ? 'Đang xáo trộn đề...'
                      : `Trộn ${settings.numExams} mã đề (${selectionSummary.totalSelected} câu / đề)`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 3: SHUFFLED RESULTS, ANSWER MATRIX & EXPORT               */}
          {/* ============================================================== */}
          {currentStep === 'results' && shuffledResults && (
            <div className="space-y-5">
              {/* Result Summary Strip */}
              <div className="bg-slate-950 border border-emerald-500/30 p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white">
                      Đã tạo thành công {shuffledResults.shuffledExams.length} mã đề thi ({selectionSummary.totalSelected} câu/đề)
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      Mã đề: {shuffledResults.shuffledExams.map(e => e.code).join(', ')} · Đủ main.tex, mainLG.tex, Excel &amp; QR TNMaker
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadZip}
                  className="inline-flex items-center px-5 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Tải trọn gói file ZIP
                </button>
              </div>

              {/* Exam Code Selector & View Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-400 font-medium mr-1">Mã đề:</span>
                  {shuffledResults.shuffledExams.map(e => (
                    <button
                      key={e.code}
                      type="button"
                      onClick={() => setActiveExamCode(e.code)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        activeExamCode === e.code
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {e.code}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-medium">
                  {(
                    [
                      { key: 'tex', label: 'TeX Đề thi' },
                      { key: 'sol', label: 'Lời giải chi tiết' },
                      { key: 'matrix', label: 'Bảng đáp án' },
                      { key: 'qr', label: 'QR TNMaker' },
                    ] as const
                  ).map(tab => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveResultTab(tab.key)}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        activeResultTab === tab.key
                          ? 'bg-slate-800 text-white font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* TeX / Solution Viewer */}
              {(activeResultTab === 'tex' || activeResultTab === 'sol') && currentExam && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-mono">
                      {activeResultTab === 'sol'
                        ? `mainLG.tex (Mã đề ${currentExam.code})`
                        : `data/de-${currentExam.code}.tex`}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyCurrentTex}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                      >
                        {copySuccess ? (
                          <>
                            <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                            Đã sao chép
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 mr-1.5" />
                            Sao chép TeX
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          downloadFile(
                            activeResultTab === 'sol'
                              ? currentExam.solutionTexContent
                              : currentExam.fullTexContent,
                            activeResultTab === 'sol'
                              ? `loigiai-${currentExam.code}.tex`
                              : `de-${currentExam.code}.tex`
                          )
                        }
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 mr-1.5" />
                        Tải file .tex
                      </button>
                    </div>
                  </div>

                  <textarea
                    readOnly
                    value={
                      activeResultTab === 'sol'
                        ? currentExam.solutionTexContent
                        : currentExam.fullTexContent
                    }
                    rows={16}
                    className="w-full bg-slate-950 font-mono text-xs text-slate-200 p-4 rounded-2xl border border-slate-800 focus:outline-none leading-relaxed"
                  />
                </div>
              )}

              {/* Answer Matrix Comparison */}
              {activeResultTab === 'matrix' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                      Bảng đối chiếu đáp án các mã đề
                    </h4>

                    <button
                      type="button"
                      onClick={handleDownloadExcel}
                      className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Tải Excel (Dap_anTNMaker.xlsx)
                    </button>
                  </div>

                  <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-x-auto max-h-96">
                    <table className="w-full text-center text-xs tabular-nums">
                      <thead className="bg-slate-900 text-slate-300 font-semibold sticky top-0 border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3 w-28 text-left">Câu</th>
                          {shuffledResults.shuffledExams.map(e => (
                            <th key={e.code} className="py-2.5 px-4 text-amber-300 font-bold">
                              Mã {e.code}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 font-mono text-slate-200">
                        {shuffledResults.shuffledExams[0]?.ansTN.map((_, qIdx) => (
                          <tr key={`tn-${qIdx}`} className="hover:bg-slate-900/50">
                            <td className="py-2 px-3 text-left text-slate-400 font-sans font-medium">
                              Câu {qIdx + 1} · TN
                            </td>
                            {shuffledResults.shuffledExams.map(e => (
                              <td key={e.code} className="py-2 px-4 font-semibold text-emerald-400">
                                {e.ansTN[qIdx] || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}

                        {shuffledResults.shuffledExams[0]?.ansTF.map((_, qIdx) => (
                          <tr key={`tf-${qIdx}`} className="hover:bg-slate-900/50">
                            <td className="py-2 px-3 text-left text-cyan-300 font-sans font-medium">
                              Câu {qIdx + 1} · Đ/S
                            </td>
                            {shuffledResults.shuffledExams.map(e => (
                              <td key={e.code} className="py-2 px-4 font-semibold text-cyan-300">
                                {e.ansTF[qIdx] || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}

                        {shuffledResults.shuffledExams[0]?.ansTL.map((_, qIdx) => (
                          <tr key={`tl-${qIdx}`} className="hover:bg-slate-900/50">
                            <td className="py-2 px-3 text-left text-purple-300 font-sans font-medium">
                              Câu {qIdx + 1} · TLN
                            </td>
                            {shuffledResults.shuffledExams.map(e => (
                              <td key={e.code} className="py-2 px-4 font-semibold text-purple-300">
                                {e.ansTL[qIdx] || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TNMaker QR Code */}
              {activeResultTab === 'qr' && (
                <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 flex flex-col md:flex-row items-center justify-around gap-8">
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 bg-white rounded-2xl border border-slate-200">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="Mã QR đáp án TNMaker"
                          className="w-56 h-56 object-contain"
                        />
                      ) : (
                        <div className="w-56 h-56 flex items-center justify-center text-slate-400 text-xs">
                          Đang tạo mã QR...
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadQrImage}
                      className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Tải ảnh QR (QRcode_TNMaker.png)
                    </button>
                  </div>

                  <div className="max-w-md space-y-4">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                      <QrCode className="w-5 h-5" />
                      <span>Hướng dẫn quét đáp án bằng TNMaker</span>
                    </div>

                    <div className="text-xs text-slate-300 space-y-2 leading-relaxed bg-slate-900 p-4 rounded-xl border border-slate-800">
                      <p>
                        <strong>Bước 1:</strong> Mở ứng dụng <strong>TNMaker</strong> trên điện thoại.
                      </p>
                      <p>
                        <strong>Bước 2:</strong> Chọn mục <strong>Nhập đáp án bằng mã QR</strong>.
                      </p>
                      <p>
                        <strong>Bước 3:</strong> Quét trực tiếp mã QR bên cạnh để tự động nạp đáp án cho toàn bộ {shuffledResults.shuffledExams.length} mã đề.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3 Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCurrentStep('classify')}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  &larr; Điều chỉnh lại số câu từng dạng
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadExcel}
                    className="inline-flex items-center px-4 py-2.5 rounded-xl font-semibold text-xs text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 mr-1.5" />
                    Tải Excel TNMaker
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    className="inline-flex items-center px-6 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Tải file ZIP trọn gói
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
