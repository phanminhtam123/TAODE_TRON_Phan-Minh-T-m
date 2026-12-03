import {
  ClassificationMode,
  ChoiceItem,
  ExamPart,
  ExTestQuestion,
  ParsedExTestDoc,
  ParsedMultiExTestBank,
  PartType,
  QuestionCategoryGroup,
  TexSourceFile,
} from '../types';

/**
 * Extracts N balanced braced groups {...} from text starting at given offset
 */
export function extractBracedBlocks(
  text: string,
  startIndex: number,
  count: number
): { blocks: string[]; endIndex: number } | null {
  const blocks: string[] = [];
  let currIndex = startIndex;

  for (let b = 0; b < count; b++) {
    const openIndex = text.indexOf('{', currIndex);
    if (openIndex === -1) return null;

    let depth = 0;
    let closeIndex = -1;
    let inEscape = false;

    for (let i = openIndex; i < text.length; i++) {
      const char = text[i];
      if (char === '\\') {
        inEscape = !inEscape;
        continue;
      }
      if (!inEscape) {
        if (char === '{') {
          depth++;
        } else if (char === '}') {
          depth--;
          if (depth === 0) {
            closeIndex = i;
            break;
          }
        }
      }
      inEscape = false;
    }

    if (closeIndex === -1) return null;

    const blockContent = text.substring(openIndex + 1, closeIndex);
    blocks.push(blockContent);
    currIndex = closeIndex + 1;
  }

  return { blocks, endIndex: currIndex };
}

/**
 * Extracts the content of \loigiai{...} with balanced braces
 */
export function extractLoigiai(text: string): { loigiai: string; cleanedText: string } {
  const match = text.match(/\\loigiai\s*\{/);
  if (!match || match.index === undefined) {
    return { loigiai: '', cleanedText: text };
  }

  const openBrace = text.indexOf('{', match.index);
  const result = extractBracedBlocks(text, openBrace, 1);
  if (!result || result.blocks.length === 0) {
    return { loigiai: '', cleanedText: text };
  }

  const loigiai = result.blocks[0];
  const cleanedText = text.substring(0, match.index) + text.substring(result.endIndex);
  return { loigiai, cleanedText };
}

/**
 * Extracts the content of \shortans{...}
 */
export function extractShortans(text: string): { shortans: string; cleanedText: string } {
  const match = text.match(/\\shortans\s*(?:\[[^\]]*\])?\s*\{/);
  if (!match || match.index === undefined) {
    return { shortans: '', cleanedText: text };
  }

  const openBrace = text.indexOf('{', match.index);
  const result = extractBracedBlocks(text, openBrace, 1);
  if (!result || result.blocks.length === 0) {
    return { shortans: '', cleanedText: text };
  }

  const shortans = result.blocks[0].trim();
  const cleanedText = text.substring(0, match.index) + text.substring(result.endIndex);
  return { shortans, cleanedText };
}

/**
 * Maps Vietnamese ex_test difficulty letters to human-readable Vietnamese labels
 */
function mapDifficultyCode(code?: string): string | undefined {
  if (!code) return undefined;
  const upper = code.toUpperCase();
  if (upper === 'N' || upper === 'Y') return 'Nhận biết';
  if (upper === 'H' || upper === 'B') return 'Thông hiểu';
  if (upper === 'V' || upper === 'K') return 'Vận dụng';
  if (upper === 'C' || upper === 'G') return 'Vận dụng cao';
  return undefined;
}

/**
 * Extracts standard Vietnamese ex_test ID tags such as %[2D1N1-1], %[2H3H2-3], %[12D1Y1-2], [2D1B1-1]
 */
export function extractExTestIdMeta(text: string): {
  exTestId?: string;
  topicCode?: string;
  difficultyCode?: string;
  difficultyLabel?: string;
} {
  // Common patterns: %[2D1N1-1], %[12D1H2-3], %[2H3Y1-2], %[0D1B1-1]
  const idRegex = /%?\s*\[([0-2]?[0-9][A-Z][0-9])([NYHBVKCG])([0-9]+-[0-9]+)\]/i;
  const match = text.match(idRegex);
  if (match) {
    const topicCode = match[1].toUpperCase();
    const difficultyCode = match[2].toUpperCase();
    const tail = match[3];
    return {
      exTestId: `${topicCode}${difficultyCode}${tail}`,
      topicCode,
      difficultyCode,
      difficultyLabel: mapDifficultyCode(difficultyCode),
    };
  }

  // Fallback simpler pattern: %[2D1-1] or %[C1-B2]
  const simpleMatch = text.match(/%\s*\[([A-Za-z0-9_.-]{3,16})\]/);
  if (simpleMatch) {
    const fullId = simpleMatch[1].toUpperCase();
    const topicCode = fullId.split('-')[0];
    return {
      exTestId: fullId,
      topicCode,
    };
  }

  return {};
}

/**
 * Strips LaTeX formatting wrappers from a heading string to get clean display text
 */
function cleanHeadingText(raw: string): string {
  return raw
    .replace(/\\textbf\{([^}]*)\}/g, '$1')
    .replace(/\\textit\{([^}]*)\}/g, '$1')
    .replace(/\\color\{[^}]*\}/g, '')
    .replace(/\\Large|\\large|\\bfseries|\\scshape/g, '')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse an individual question block between \begin{ex} and \end{ex} (or bt/vd)
 */
export function parseSingleQuestion(
  rawText: string,
  index: number,
  options?: {
    defaultPartType?: PartType;
    sourceFileId?: string;
    sourceFileName?: string;
    sectionTitle?: string;
    precedingContext?: string;
  }
): ExTestQuestion {
  const defaultPartType = options?.defaultPartType;

  // Extract ex_test ID from inside rawText or immediately preceding lines
  const idMetaFromSelf = extractExTestIdMeta(rawText);
  const idMetaFromPrev =
    !idMetaFromSelf.exTestId && options?.precedingContext
      ? extractExTestIdMeta(options.precedingContext)
      : {};
  const idMeta = idMetaFromSelf.exTestId ? idMetaFromSelf : idMetaFromPrev;

  // Strip \begin{ex} and \end{ex} if present
  let content = rawText
    .replace(/^\\begin\{(ex|bt|vd)\}(?:\s*\[[^\]]*\])?/, '')
    .replace(/\\end\{(ex|bt|vd)\}$/, '')
    .trim();

  // Remove inline %[ID] comment from the top of leadText if present so preview is clean
  content = content.replace(/^%\s*\[[^\]]+\]\s*\r?\n?/, '').trim();

  // Extract loigiai if present
  const { loigiai, cleanedText } = extractLoigiai(content);
  content = cleanedText;

  // Extract shortans if present
  const { shortans, cleanedText: contentAfterShortans } = extractShortans(content);
  content = contentAfterShortans;

  let partType: PartType = defaultPartType || 'TN';
  let choices: ChoiceItem[] | undefined = undefined;
  let correctAnswer = '';
  let leadText = content;

  // Check for \choiceTF
  const choiceTfMatch = content.match(/\\choiceTF\s*(?:\[[^\]]*\])?/);
  // Check for standard \choice
  const choiceMatch = content.match(/\\choice\s*(?:\[[^\]]*\])?/);

  if (choiceTfMatch && choiceTfMatch.index !== undefined) {
    partType = 'TF';
    const matchEnd = choiceTfMatch.index + choiceTfMatch[0].length;
    leadText = content.substring(0, choiceTfMatch.index).trim();
    const bracedResult = extractBracedBlocks(content, matchEnd, 4);

    if (bracedResult && bracedResult.blocks.length === 4) {
      const labels = ['a', 'b', 'c', 'd'];
      const ansArr: string[] = [];
      choices = bracedResult.blocks.map((block, idx) => {
        const isCorrect = /\\True\b/.test(block);
        const cleanChoice = block.replace(/\\True\b\s*/, '').trim();
        ansArr.push(isCorrect ? 'Đ' : 'S');
        return {
          id: labels[idx],
          text: cleanChoice,
          isCorrect,
        };
      });
      correctAnswer = ansArr.join('-');
    }
  } else if (choiceMatch && choiceMatch.index !== undefined) {
    partType = 'TN';
    const matchEnd = choiceMatch.index + choiceMatch[0].length;
    leadText = content.substring(0, choiceMatch.index).trim();
    const bracedResult = extractBracedBlocks(content, matchEnd, 4);

    if (bracedResult && bracedResult.blocks.length === 4) {
      const labels = ['A', 'B', 'C', 'D'];
      let correctLabel = '';
      choices = bracedResult.blocks.map((block, idx) => {
        const isCorrect = /\\True\b/.test(block);
        const cleanChoice = block.replace(/\\True\b\s*/, '').trim();
        if (isCorrect) correctLabel = labels[idx];
        return {
          id: labels[idx],
          text: cleanChoice,
          isCorrect,
        };
      });
      correctAnswer = correctLabel;
    }
  } else if (shortans) {
    partType = 'TL';
    correctAnswer = shortans;
  } else if (defaultPartType === 'TL' || /trả lời ngắn|kết quả bằng/i.test(leadText)) {
    partType = 'TL';
    if (!correctAnswer && loigiai) {
      const numMatch = loigiai.match(
        /(?:đáp số|kết quả|giá trị|bằng)\s*(?:là|:|=)?\s*(-?[0-9]+(?:[,.][0-9]+)?)/i
      );
      if (numMatch) {
        correctAnswer = numMatch[1];
      }
    }
  } else if (defaultPartType === 'TV' || /^\\begin\{bt\}/.test(rawText.trim())) {
    partType = 'TV';
  } else {
    // No \choice, no \choiceTF, no \shortans -> Tự luận (TV)
    partType = defaultPartType || 'TV';
  }

  const hasTikz = /\\begin\{tikzpicture\}|\\tikz|\\tkzTabInit|\\immini/.test(rawText);

  const filePrefix = options?.sourceFileId || 'single';

  return {
    id: `q-${filePrefix}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    originalIndex: index + 1,
    partType,
    leadText: leadText.trim(),
    choices,
    correctAnswer: correctAnswer || shortans || '',
    explanation: loigiai.trim(),
    hasTikz,
    rawLatex: rawText.trim(),
    isPinned: false,
    sourceFileId: options?.sourceFileId,
    sourceFileName: options?.sourceFileName,
    sectionTitle: options?.sectionTitle,
    exTestId: idMeta.exTestId,
    topicCode: idMeta.topicCode,
    difficultyCode: idMeta.difficultyCode,
    difficultyLabel: idMeta.difficultyLabel,
  };
}

/**
 * Splits TeX content into questions \begin{ex}...\end{ex} or \begin{bt}...\end{bt}
 */
export function extractQuestionBlocks(text: string): string[] {
  const regex = /\\begin\{(ex|bt|vd)\}([\s\S]*?)\\end\{\1\}/g;
  const blocks: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    blocks.push(match[0]);
  }

  return blocks;
}

interface PositionedMarker {
  index: number;
  kind: 'part' | 'section';
  partType?: PartType;
  label: string;
}

/**
 * Scans a single .tex file and extracts all questions along with their nearest
 * preceding Part header (PHẦN I/II/III/IV) and Section/Dạng heading.
 */
export function parseQuestionsFromSingleSource(file: TexSourceFile): ExTestQuestion[] {
  const text = file.content;
  const markers: PositionedMarker[] = [];

  // 1. Detect PHẦN I / II / III / IV markers
  const partRegex = /(?:\\(?:sub)?section\*?\{|\\textbf\{|\b)(PHẦN\s+(?:III|II|IV|I|[1-4])\b[^\n\r}]*)/gi;
  let m: RegExpExecArray | null;
  while ((m = partRegex.exec(text)) !== null) {
    const raw = m[1] || m[0];
    let pt: PartType = 'TN';
    if (/PHẦN\s+III\b|PHẦN\s+3\b/i.test(raw)) pt = 'TL';
    else if (/PHẦN\s+II\b|PHẦN\s+2\b/i.test(raw)) pt = 'TF';
    else if (/PHẦN\s+IV\b|PHẦN\s+4\b/i.test(raw)) pt = 'TV';
    else pt = 'TN';

    markers.push({
      index: m.index,
      kind: 'part',
      partType: pt,
      label: cleanHeadingText(raw),
    });
  }

  // 2. Detect \section{...}, \subsection{...}, \begin{dang}{...}, or Dạng X: ...
  const sectionPatterns = [
    /\\(?:sub)?section\*?\{([^}]+)\}/g,
    /\\begin\{dang\}(?:\[[^\]]*\])?\{([^}]+)\}/g,
    /(?:^|\n)\s*(?:\\textbf\{)?(Dạng\s+[0-9IVX]+[^}\n\r]*)/gi,
    /(?:^|\n)\s*%\s*===\s*([^\n\r=]+?)\s*===/g,
  ];

  for (const pat of sectionPatterns) {
    while ((m = pat.exec(text)) !== null) {
      const cleaned = cleanHeadingText(m[1] || '');
      // Ignore generic PHẦN headers here so they don't overwrite real Dạng/Section titles
      if (!cleaned || /^PHẦN\s+(I{1,3}|IV|[1-4])\b/i.test(cleaned)) continue;
      if (/ĐỀ KIỂM TRA|GIÁO VIÊN BIÊN SOẠN/i.test(cleaned)) continue;

      markers.push({
        index: m.index,
        kind: 'section',
        label: cleaned,
      });
    }
  }

  markers.sort((a, b) => a.index - b.index);

  // 3. Extract all question blocks with their positions
  const qRegex = /\\begin\{(ex|bt|vd)\}([\s\S]*?)\\end\{\1\}/g;
  const questions: ExTestQuestion[] = [];
  let qIdx = 0;

  while ((m = qRegex.exec(text)) !== null) {
    const qPos = m.index;
    const rawBlock = m[0];

    // Look back up to 140 chars right before \begin{ex} to catch %[2D1N1-1] placed above \begin{ex}
    const precedingContext = text.substring(Math.max(0, qPos - 140), qPos);

    let activePartType: PartType | undefined = undefined;
    let activeSectionTitle: string | undefined = undefined;

    for (const marker of markers) {
      if (marker.index > qPos) break;
      if (marker.kind === 'part') {
        activePartType = marker.partType;
      } else if (marker.kind === 'section') {
        activeSectionTitle = marker.label;
      }
    }

    const q = parseSingleQuestion(rawBlock, qIdx, {
      defaultPartType: activePartType,
      sourceFileId: file.id,
      sourceFileName: file.name,
      sectionTitle: activeSectionTitle,
      precedingContext,
    });

    questions.push(q);
    qIdx++;
  }

  return questions;
}

const PART_ORDER: Record<PartType, number> = {
  TN: 1,
  TF: 2,
  TL: 3,
  TV: 4,
};

export const PART_META: Record<
  PartType,
  { name: string; shortLabel: string; title: string }
> = {
  TN: {
    name: 'PHẦN I',
    shortLabel: 'Phần I · Trắc nghiệm',
    title: 'Câu trắc nghiệm nhiều phương án lựa chọn',
  },
  TF: {
    name: 'PHẦN II',
    shortLabel: 'Phần II · Đúng/Sai',
    title: 'Câu trắc nghiệm đúng sai',
  },
  TL: {
    name: 'PHẦN III',
    shortLabel: 'Phần III · Trả lời ngắn',
    title: 'Câu trắc nghiệm trả lời ngắn',
  },
  TV: {
    name: 'PHẦN IV',
    shortLabel: 'Phần IV · Tự luận',
    title: 'Câu hỏi tự luận',
  },
};

function stripTexExt(filename?: string): string {
  if (!filename) return 'Nguồn TeX';
  return filename.replace(/\.(tex|txt)$/i, '');
}

/**
 * Classifies a flat list of questions into QuestionCategoryGroup[] according to mode
 */
export function buildCategoriesFromQuestions(
  questions: ExTestQuestion[],
  mode: ClassificationMode,
  prevCategories?: QuestionCategoryGroup[]
): QuestionCategoryGroup[] {
  const groupMap = new Map<string, QuestionCategoryGroup>();

  // Preserve previous user-selected counts if category ID matches
  const prevMap = new Map<string, { selectedCount: number; enabled: boolean }>();
  if (prevCategories) {
    for (const cat of prevCategories) {
      prevMap.set(cat.id, { selectedCount: cat.selectedCount, enabled: cat.enabled });
    }
  }

  for (const q of questions) {
    let key = '';
    let label = '';
    let subtitle = '';
    const cleanFile = stripTexExt(q.sourceFileName);

    if (mode === 'by_file_and_type') {
      key = `${q.partType}::file::${q.sourceFileId || cleanFile}`;
      label = cleanFile;
      subtitle = q.sectionTitle || PART_META[q.partType].shortLabel;
    } else if (mode === 'by_section_or_dang') {
      const sec = q.sectionTitle || cleanFile;
      key = `${q.partType}::sec::${sec}`;
      label = sec;
      subtitle = q.sectionTitle ? `File: ${cleanFile}` : PART_META[q.partType].shortLabel;
    } else if (mode === 'by_id_and_level') {
      if (q.topicCode) {
        const diff = q.difficultyLabel ? ` — ${q.difficultyLabel}` : '';
        key = `${q.partType}::id::${q.topicCode}::${q.difficultyLabel || 'chung'}`;
        label = `Mã ${q.topicCode}${diff}`;
        subtitle = q.sectionTitle || `File: ${cleanFile}`;
      } else {
        const fallback = q.sectionTitle || cleanFile;
        key = `${q.partType}::noid::${fallback}`;
        label = `${fallback} (Chưa gắn mã ID)`;
        subtitle = `File: ${cleanFile}`;
      }
    } else {
      // by_part_only
      key = `${q.partType}::part`;
      label = `${PART_META[q.partType].name} — ${PART_META[q.partType].title}`;
      subtitle = 'Gộp chung toàn bộ các file nguồn';
    }

    const existing = groupMap.get(key);
    if (existing) {
      existing.questions.push(q);
      if (q.sourceFileName && !existing.sourceFiles.includes(q.sourceFileName)) {
        existing.sourceFiles.push(q.sourceFileName);
      }
    } else {
      groupMap.set(key, {
        id: key,
        label,
        subtitle,
        partType: q.partType,
        sourceFiles: q.sourceFileName ? [q.sourceFileName] : [],
        questions: [q],
        selectedCount: 1,
        enabled: true,
      });
    }
  }

  const categories = Array.from(groupMap.values()).map(cat => {
    const prev = prevMap.get(cat.id);
    const maxAvail = cat.questions.length;
    return {
      ...cat,
      selectedCount: prev ? Math.min(prev.selectedCount, maxAvail) : maxAvail,
      enabled: prev ? prev.enabled : true,
    };
  });

  // Sort by Part I -> II -> III -> IV, then keep natural discovery order
  categories.sort((a, b) => PART_ORDER[a.partType] - PART_ORDER[b.partType]);

  return categories;
}

/**
 * Main multi-file parser: parses multiple .tex files and classifies questions into categories
 */
export function parseMultiExTestFiles(
  sourceFiles: TexSourceFile[],
  mode: ClassificationMode = 'by_section_or_dang',
  prevCategories?: QuestionCategoryGroup[]
): ParsedMultiExTestBank {
  const allQuestions: ExTestQuestion[] = [];
  const updatedFiles: TexSourceFile[] = [];

  for (const file of sourceFiles) {
    const parsedQs = parseQuestionsFromSingleSource(file);
    updatedFiles.push({
      ...file,
      questionCount: parsedQs.length,
    });
    allQuestions.push(...parsedQs);
  }

  const categories = buildCategoriesFromQuestions(allQuestions, mode, prevCategories);

  const partCounts: Record<PartType, number> = {
    TN: 0,
    TF: 0,
    TL: 0,
    TV: 0,
  };
  for (const q of allQuestions) {
    partCounts[q.partType]++;
  }

  return {
    files: updatedFiles,
    allQuestions,
    categories,
    totalQuestions: allQuestions.length,
    partCounts,
  };
}

/**
 * Legacy single-file parser kept for compatibility
 */
export function parseExTestFile(rawTex: string): ParsedExTestDoc {
  const bank = parseMultiExTestFiles(
    [{ id: 'single', name: 'de_thi.tex', content: rawTex }],
    'by_part_only'
  );

  const parts: ExamPart[] = (['TN', 'TF', 'TL', 'TV'] as PartType[])
    .map(pt => {
      const qs = bank.allQuestions.filter(q => q.partType === pt);
      if (qs.length === 0) return null;
      return {
        id: `part-${pt}`,
        type: pt,
        name: PART_META[pt].name,
        title: PART_META[pt].title,
        questions: qs,
        shuffleQuestions: pt !== 'TV',
        shuffleChoices: pt === 'TN',
      };
    })
    .filter(Boolean) as ExamPart[];

  return {
    preamble: '',
    headerCommands: '',
    parts,
    footer: '',
    totalQuestions: bank.totalQuestions,
  };
}
