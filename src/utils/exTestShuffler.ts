import {
  ExamPart,
  ExTestQuestion,
  GeneralInfoConfig,
  PartType,
  QuestionCategoryGroup,
  ShuffledExamResult,
  ShufflerSettings,
} from '../types';
import {
  buildExTestPreamble,
  DAU_MAIN_DE,
  DAU_MAIN_LG,
  escapeLatexText,
  ExTestCompileMode,
} from './latexTemplates';
import { PART_META } from './exTestParser';

/**
 * Modern Fisher-Yates array shuffle (returns a new array)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Generate unique exam codes
 */
export function generateExamCodes(
  count: number,
  mode: '3_digits' | '4_digits' | 'custom',
  customList?: string
): string[] {
  if (mode === 'custom' && customList) {
    const parsed = customList
      .split(/[,;\s]+/)
      .map(s => s.trim())
      .filter(Boolean);
    if (parsed.length >= count) {
      return parsed.slice(0, count);
    }
  }

  const low = mode === '3_digits' ? 101 : 1001;
  const high = mode === '3_digits' ? 999 : 9999;
  const codes = new Set<string>();

  let attempts = 0;
  while (codes.size < count && attempts < 1000) {
    const num = Math.floor(Math.random() * (high - low + 1)) + low;
    codes.add(String(num));
    attempts++;
  }

  let fallbackNum = low;
  while (codes.size < count) {
    codes.add(String(fallbackNum++));
  }

  return Array.from(codes);
}

/**
 * Re-construct LaTeX for a single question based on shuffled choices
 */
export function reconstructQuestionLatex(
  question: ExTestQuestion,
  shuffledChoices: typeof question.choices,
  includeSolution: boolean = false
): string {
  const idComment = question.exTestId ? `%[${question.exTestId}]\n` : '';
  let tex = `\\begin{ex}\n${idComment}${question.leadText}\n`;

  if (question.partType === 'TN' && shuffledChoices && shuffledChoices.length === 4) {
    tex += `\\choice\n`;
    shuffledChoices.forEach(choice => {
      const truePrefix = choice.isCorrect ? '\\True ' : '';
      tex += `{${truePrefix}${choice.text}}\n`;
    });
  } else if (question.partType === 'TF' && shuffledChoices && shuffledChoices.length === 4) {
    tex += `\\choiceTF\n`;
    shuffledChoices.forEach(choice => {
      const truePrefix = choice.isCorrect ? '\\True ' : '';
      tex += `{${truePrefix}${choice.text}}\n`;
    });
  } else if (question.partType === 'TL') {
    if (question.correctAnswer) {
      tex += `\\shortans{${question.correctAnswer}}\n`;
    }
  }

  if (includeSolution && question.explanation) {
    tex += `\\loigiai{\n${question.explanation}\n}\n`;
  }

  tex += `\\end{ex}`;
  return tex;
}

/**
 * Randomly samples `count` questions from a category, guaranteeing all pinned questions are included
 */
function sampleQuestionsFromCategory(
  questions: ExTestQuestion[],
  count: number,
  shuffleWithin: boolean
): ExTestQuestion[] {
  const targetCount = Math.max(0, Math.min(count, questions.length));
  if (targetCount === 0) return [];

  const pinned = questions.filter(q => q.isPinned);
  const unpinned = questions.filter(q => !q.isPinned);

  if (pinned.length >= targetCount) {
    return pinned.slice(0, targetCount);
  }

  const needed = targetCount - pinned.length;
  const pickedUnpinned = shuffleArray(unpinned).slice(0, needed);

  if (!shuffleWithin) {
    // Preserve original relative order of picked questions
    const pickedIds = new Set([...pinned, ...pickedUnpinned].map(q => q.id));
    return questions.filter(q => pickedIds.has(q.id));
  }

  // Keep pinned items at relative indices if possible, shuffle unpinned around them
  const combined = [...pinned, ...pickedUnpinned];
  if (pinned.length === 0) {
    return shuffleArray(combined);
  }

  const pickedSet = new Set(combined.map(q => q.id));
  const orderedSelection = questions.filter(q => pickedSet.has(q.id));
  const shuffledUnpinned = shuffleArray(pickedUnpinned);
  let uIdx = 0;
  return orderedSelection.map(q => (q.isPinned ? q : shuffledUnpinned[uIdx++]));
}

/**
 * Main upgraded function: Shuffle exams from classified multi-file categories
 * respecting exact selectedCount per category and separating Phần I, II, III, IV.
 */
export function shuffleFromCategories(
  categories: QuestionCategoryGroup[],
  settings: ShufflerSettings,
  generalInfo: GeneralInfoConfig
): {
  shuffledExams: ShuffledExamResult[];
  mainTex: string;
  mainLgTex: string;
  qrPayload: string;
} {
  const examCodes = generateExamCodes(settings.numExams, settings.codeMode, settings.customCodes);
  const shuffledExams: ShuffledExamResult[] = [];
  const partTypes: PartType[] = ['TN', 'TF', 'TL', 'TV'];

  const hasPartData: Record<PartType, boolean> = {
    TN: false,
    TF: false,
    TL: false,
    TV: false,
  };

  for (const code of examCodes) {
    const newParts: ExamPart[] = [];
    const ansTN: string[] = [];
    const ansTF: string[] = [];
    const ansTL: string[] = [];
    const ansTV: string[] = [];

    let examTexBody = '';
    let examLgBody = '';

    const isTwoCol = settings.headerStyle === 'two_col';
    examTexBody += `\\setcounter{page}{1}\n\\setcounter{subsection}{0}\n`;
    examLgBody += `\\setcounter{page}{1}\n\\setcounter{subsection}{0}\n`;

    if (isTwoCol) {
      examTexBody += `\\Tieude{${code}}\n`;
      examLgBody += `\\Tieude{${code}}\n`;
    } else {
      examTexBody += `\\begin{center}\n\\Large{\\textbf{${generalInfo.kyThi} - Mã đề: ${code}}} \\\\\n\\textbf{Họ và tên: ..................................... Lớp: ...........}\n\\end{center}\\par\n`;
      examLgBody += `\\begin{center}\n\\Large{\\textbf{HƯỚNG DẪN GIẢI CHI TIẾT - Mã đề: ${code}}}\n\\end{center}\\par\n`;
    }

    for (const partType of partTypes) {
      const partCats = categories.filter(
        c => c.partType === partType && c.enabled && c.selectedCount > 0
      );
      if (partCats.length === 0) continue;

      // Sample questions per category
      let partQuestions: ExTestQuestion[] = [];
      for (const cat of partCats) {
        const drawn = sampleQuestionsFromCategory(
          cat.questions,
          cat.selectedCount,
          settings.shuffleQuestions
        );
        partQuestions.push(...drawn);
      }

      if (partQuestions.length === 0) continue;
      hasPartData[partType] = true;

      // If user does NOT want to keep category order, shuffle across the whole Part (preserving pinned slots)
      if (settings.shuffleQuestions && !settings.keepCategoryOrder) {
        const pinnedMap = new Map<number, ExTestQuestion>();
        const unpinnedPool: ExTestQuestion[] = [];
        partQuestions.forEach((q, idx) => {
          if (q.isPinned) {
            pinnedMap.set(idx, q);
          } else {
            unpinnedPool.push(q);
          }
        });
        const shuffledUnpinned = shuffleArray(unpinnedPool);
        let uIdx = 0;
        partQuestions = partQuestions.map((_, idx) =>
          pinnedMap.has(idx) ? pinnedMap.get(idx)! : shuffledUnpinned[uIdx++]
        );
      }

      // Transform choices inside each selected question
      const labelsTN = ['A', 'B', 'C', 'D'];
      const transformedQuestions: ExTestQuestion[] = partQuestions.map(q => {
        let transformedChoices = q.choices ? [...q.choices] : undefined;
        let finalAns = q.correctAnswer || '';

        if (q.partType === 'TN' && q.choices && q.choices.length === 4) {
          if (settings.shuffleChoices) {
            transformedChoices = shuffleArray(q.choices);
          }
          const correctIdx = transformedChoices?.findIndex(c => c.isCorrect) ?? -1;
          if (correctIdx !== -1) {
            finalAns = labelsTN[correctIdx];
          }
          ansTN.push(finalAns);
        } else if (q.partType === 'TF' && q.choices && q.choices.length === 4) {
          if (settings.shuffleSubQuestionsTF) {
            transformedChoices = shuffleArray(q.choices);
          }
          const tfString = (transformedChoices || [])
            .map(c => (c.isCorrect ? 'Đ' : 'S'))
            .join('');
          finalAns = tfString;
          ansTF.push(tfString);
        } else if (q.partType === 'TL') {
          const normAns = (q.correctAnswer || '').replace(/\./g, ',');
          finalAns = normAns;
          ansTL.push(normAns);
        } else if (q.partType === 'TV') {
          ansTV.push(q.leadText.substring(0, 40));
        }

        return {
          ...q,
          choices: transformedChoices,
          correctAnswer: finalAns,
        };
      });

      const meta = PART_META[partType];
      newParts.push({
        id: `part-${partType}`,
        type: partType,
        name: meta.name,
        title: meta.title,
        questions: transformedQuestions,
        shuffleQuestions: settings.shuffleQuestions,
        shuffleChoices: partType === 'TN' ? settings.shuffleChoices : settings.shuffleSubQuestionsTF,
      });

      // Emit LaTeX section
      const qCount = transformedQuestions.length;
      if (partType === 'TN') {
        examTexBody += `\n\\textbf{${meta.name}. ${meta.title}.} \\textit{(Thí sinh trả lời từ câu 1 đến câu ${qCount}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.)}\n`;
        examTexBody += `\\setcounter{ex}{0}\n`;
        examTexBody += `\\Opensolutionfile{ans}[ans/ans-DeTN-${code}]\n`;

        examLgBody += `\n\\textbf{${meta.name}. ${meta.title}.}\n\\setcounter{ex}{0}\n`;
      } else if (partType === 'TF') {
        examTexBody += `\n\\textbf{${meta.name}. ${meta.title}.} \\textit{(Thí sinh trả lời từ câu 1 đến câu ${qCount}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.)}\n`;
        examTexBody += `\\setcounter{ex}{0}\n`;
        examTexBody += `\\Opensolutionfile{ans}[ans/ans-DeTF-${code}]\n`;

        examLgBody += `\n\\textbf{${meta.name}. ${meta.title}.}\n\\setcounter{ex}{0}\n`;
      } else if (partType === 'TL') {
        examTexBody += `\n\\textbf{${meta.name}. ${meta.title}.} \\textit{(Thí sinh trả lời từ câu 1 đến câu ${qCount}. Mỗi câu viết kết quả dạng số.)}\n`;
        examTexBody += `\\setcounter{ex}{0}\n`;
        examTexBody += `\\Opensolutionfile{ans}[ans/ans-DeTL-${code}]\n`;

        examLgBody += `\n\\textbf{${meta.name}. ${meta.title}.}\n\\setcounter{ex}{0}\n`;
      } else if (partType === 'TV') {
        examTexBody += `\n\\textbf{${meta.name}. ${meta.title}.} \\textit{(Thí sinh trình bày lời giải chi tiết từ câu 1 đến câu ${qCount}.)}\n`;
        examTexBody += `\\setcounter{ex}{0}\\setcounter{bt}{0}\n`;
        examTexBody += `\\Opensolutionfile{ans}[ans/ans-DeTV-${code}]\n`;

        examLgBody += `\n\\textbf{${meta.name}. ${meta.title}.}\n\\setcounter{ex}{0}\\setcounter{bt}{0}\n`;
      }

      transformedQuestions.forEach(q => {
        examTexBody += reconstructQuestionLatex(q, q.choices, false) + '\n';
        examLgBody += reconstructQuestionLatex(q, q.choices, true) + '\n';
      });

      examTexBody += `\\Closesolutionfile{ans}\n`;
    }

    examTexBody += `\\newpage\n`;
    examLgBody += `\\newpage\n`;

    shuffledExams.push({
      code,
      parts: newParts,
      ansTN,
      ansTF,
      ansTL,
      ansTV,
      fullTexContent: examTexBody,
      solutionTexContent: examLgBody,
    });
  }

  // Construct master main.tex and mainLG.tex
  const listInputDe = examCodes.map(c => `de-${c}`).join(',');
  const listInputLg = examCodes.map(c => `loigiai-${c}`).join(',');
  const isTwoCol = settings.headerStyle === 'two_col';

  const headerDefs = isTwoCol
    ? `\\def\\tdso{${escapeLatexText(generalInfo.soGiaoDuc)}}
\\def\\tdtruong{${escapeLatexText(generalInfo.truong)}}
\\def\\tdkithi{${escapeLatexText(generalInfo.kyThi)}}
\\def\\tdlop{MÔN: ${escapeLatexText(generalInfo.monThi)}}
\\def\\tdthoigian{Thời gian: ${escapeLatexText(generalInfo.thoiGian)}}
\\def\\ttgv{GV: ${escapeLatexText(generalInfo.giaoVien)}}
`
    : `\\def\\ttgv{GV: ${escapeLatexText(generalInfo.giaoVien)}}
`;

  let masterMainTex =
    DAU_MAIN_DE +
    headerDefs +
    `\\begin{document}\n\\foreach \\de in {${listInputDe}}{{\\input{data/\\de}}}\n`;

  if (settings.includeAnsBox) {
    for (const code of examCodes) {
      if (hasPartData.TN) {
        masterMainTex += `\n\\indapan{${code} (Trắc nghiệm)}{10}{ans/ans-DeTN-${code}}`;
      }
      if (hasPartData.TF) {
        masterMainTex += `\n\\indapan{${code} (Đúng - Sai)}{4}{ans/ans-DeTF-${code}}`;
      }
      if (hasPartData.TL) {
        masterMainTex += `\n\\indapan{${code} (Trả lời ngắn)}{6}{ans/ans-DeTL-${code}}`;
      }
    }
  }
  masterMainTex += `\n\\end{document}\n`;

  const masterMainLgTex =
    DAU_MAIN_LG +
    headerDefs +
    `\\begin{document}\n\\foreach \\de in {${listInputLg}}{{\\input{data/\\de}}}\n\\end{document}\n`;

  // Construct TNMaker QR Code JSON Payload
  const qrDictParts: string[] = [];
  for (const item of shuffledExams) {
    const tnStr = item.ansTN.join('');
    const tfStr = item.ansTF.join('_');
    const tlStr = item.ansTL.join('_');

    const subParts: string[] = [];
    if (tnStr) subParts.push(tnStr);
    if (tfStr) subParts.push(tfStr);
    if (tlStr) subParts.push(tlStr);

    const ansString = subParts.join('#');
    qrDictParts.push(`"${item.code}":"${ansString}"`);
  }

  const qrPayload = `{${qrDictParts.join(',')},"success":true,"type":5}`;

  return {
    shuffledExams,
    mainTex: masterMainTex,
    mainLgTex: masterMainLgTex,
    qrPayload,
  };
}

/**
 * Builds a complete, self-contained .tex document ready to compile directly
 * with pdflatex + ex_test.sty (flat answer file paths so no subdirectory is required).
 */
export function buildStandaloneCompileTex(
  exams: ShuffledExamResult[],
  mode: ExTestCompileMode,
  generalInfo: GeneralInfoConfig,
  options: {
    includeAnsBox: boolean;
    headerStyle: 'two_col' | 'one_col';
  }
): string {
  const preamble = buildExTestPreamble(mode);
  const includeSolutions = mode === 'loigiai' || mode === 'solcolor';
  const isTwoCol = options.headerStyle === 'two_col';

  const headerDefs = `\\def\\tdso{${escapeLatexText(generalInfo.soGiaoDuc)}}
\\def\\tdtruong{${escapeLatexText(generalInfo.truong)}}
\\def\\tdkithi{${escapeLatexText(generalInfo.kyThi)}}
\\def\\tdlop{MÔN: ${escapeLatexText(generalInfo.monThi)}}
\\def\\tdthoigian{Thời gian: ${escapeLatexText(generalInfo.thoiGian)}}
\\def\\ttgv{GV: ${escapeLatexText(generalInfo.giaoVien)}}
`;

  let body = '';
  const ansBlocks: string[] = [];

  exams.forEach((exam, examIdx) => {
    const code = exam.code;
    if (examIdx > 0) {
      body += `\n\\newpage\n\\setcounter{page}{1}\n`;
    } else {
      body += `\\setcounter{page}{1}\n`;
    }

    if (isTwoCol) {
      body += `\\Tieude{${code}}\n`;
    } else {
      const titleText = includeSolutions
        ? `HƯỚNG DẪN GIẢI CHI TIẾT - Mã đề: ${code}`
        : `${escapeLatexText(generalInfo.kyThi)} - Mã đề: ${code}`;
      body += `\\begin{center}\n\\Large{\\textbf{${titleText}}}\\\\\n\\normalsize Môn: ${escapeLatexText(generalInfo.monThi)} --- Thời gian: ${escapeLatexText(generalInfo.thoiGian)}\n\\end{center}\\par\\medskip\n`;
    }

    for (const part of exam.parts) {
      if (part.questions.length === 0) continue;
      const qCount = part.questions.length;
      const ansKey =
        part.type === 'TN'
          ? `ans-DeTN-${code}`
          : part.type === 'TF'
          ? `ans-DeTF-${code}`
          : part.type === 'TL'
          ? `ans-DeTL-${code}`
          : `ans-DeTV-${code}`;

      if (part.type === 'TN') {
        body += `\n\\textbf{${part.name}. ${part.title}.} \\textit{(Thí sinh trả lời từ câu 1 đến câu ${qCount}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.)}\n`;
        body += `\\setcounter{ex}{0}\n\\Opensolutionfile{ans}[${ansKey}]\n`;
        if (options.includeAnsBox) {
          ansBlocks.push(`\\indapan{${code} (Trắc nghiệm)}{10}{${ansKey}}`);
        }
      } else if (part.type === 'TF') {
        body += `\n\\textbf{${part.name}. ${part.title}.} \\textit{(Thí sinh trả lời từ câu 1 đến câu ${qCount}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.)}\n`;
        body += `\\setcounter{ex}{0}\n\\Opensolutionfile{ans}[${ansKey}]\n`;
        if (options.includeAnsBox) {
          ansBlocks.push(`\\indapan{${code} (Đúng - Sai)}{4}{${ansKey}}`);
        }
      } else if (part.type === 'TL') {
        body += `\n\\textbf{${part.name}. ${part.title}.} \\textit{(Thí sinh trả lời từ câu 1 đến câu ${qCount}. Mỗi câu viết kết quả dạng số.)}\n`;
        body += `\\setcounter{ex}{0}\n\\Opensolutionfile{ans}[${ansKey}]\n`;
        if (options.includeAnsBox) {
          ansBlocks.push(`\\indapan{${code} (Trả lời ngắn)}{6}{${ansKey}}`);
        }
      } else {
        body += `\n\\textbf{${part.name}. ${part.title}.} \\textit{(Thí sinh trình bày lời giải chi tiết từ câu 1 đến câu ${qCount}.)}\n`;
        body += `\\setcounter{ex}{0}\n\\Opensolutionfile{ans}[${ansKey}]\n`;
      }

      part.questions.forEach(q => {
        body += reconstructQuestionLatex(q, q.choices, includeSolutions) + '\n';
      });

      body += `\\Closesolutionfile{ans}\n`;
    }
  });

  if (options.includeAnsBox && ansBlocks.length > 0) {
    body += `\n\\newpage\n` + ansBlocks.join('\n') + `\n`;
  }

  return `${preamble}${headerDefs}\\begin{document}\n${body}\\end{document}\n`;
}

/**
 * Legacy helper kept for backward compatibility
 */
export function shuffleExamParts(
  originalParts: ExamPart[],
  settings: ShufflerSettings,
  generalInfo: GeneralInfoConfig
) {
  const categories: QuestionCategoryGroup[] = originalParts.map(p => ({
    id: p.id,
    label: `${p.name} — ${p.title}`,
    partType: p.type,
    sourceFiles: [],
    questions: p.questions,
    selectedCount: p.questions.length,
    enabled: true,
  }));
  return shuffleFromCategories(categories, settings, generalInfo);
}
