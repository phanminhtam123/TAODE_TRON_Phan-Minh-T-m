export type PartType = 'TN' | 'TF' | 'TL' | 'TV';

export type ClassificationMode =
  | 'by_file_and_type'
  | 'by_section_or_dang'
  | 'by_id_and_level'
  | 'by_part_only';

export interface TexSourceFile {
  id: string;
  name: string;
  content: string;
  questionCount?: number;
}

export interface ChoiceItem {
  id: string; // 'A' | 'B' | 'C' | 'D' or 'a' | 'b' | 'c' | 'd'
  text: string; // TeX content of choice
  isCorrect: boolean; // contains \True
}

export interface ExTestQuestion {
  id: string;
  originalIndex: number;
  partType: PartType;
  leadText: string; // Question body
  choices?: ChoiceItem[]; // For Part I (4 choices) or Part II (4 sub-items)
  correctAnswer?: string; // e.g. "B" or "Đ-S-Đ-S" or "12,5"
  explanation?: string; // \loigiai{...}
  isPinned?: boolean; // Guaranteed to be picked & kept in position
  hasTikz?: boolean;
  rawLatex: string;
  // Multi-file & classification metadata
  sourceFileId?: string;
  sourceFileName?: string;
  sectionTitle?: string;
  exTestId?: string; // e.g. "2D1N1-1"
  topicCode?: string; // e.g. "2D1"
  difficultyCode?: string; // 'N'|'Y'|'H'|'B'|'V'|'K'|'C'|'G'
  difficultyLabel?: string; // 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao'
}

export interface QuestionCategoryGroup {
  id: string;
  label: string;
  subtitle?: string;
  partType: PartType;
  sourceFiles: string[];
  questions: ExTestQuestion[];
  selectedCount: number;
  enabled: boolean;
}

export interface ExamPart {
  id: string;
  type: PartType;
  name: string; // e.g. "PHẦN I"
  title: string; // e.g. "Câu trắc nghiệm nhiều phương án lựa chọn"
  instructions?: string;
  questions: ExTestQuestion[];
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
}

export interface ParsedExTestDoc {
  preamble: string;
  headerCommands: string;
  parts: ExamPart[];
  footer: string;
  totalQuestions: number;
  unrecognizedText?: string;
}

export interface ParsedMultiExTestBank {
  files: TexSourceFile[];
  allQuestions: ExTestQuestion[];
  categories: QuestionCategoryGroup[];
  totalQuestions: number;
  partCounts: Record<PartType, number>;
}

export interface ShuffledExamResult {
  code: string;
  parts: ExamPart[];
  ansTN: string[];
  ansTF: string[];
  ansTL: string[];
  ansTV?: string[];
  fullTexContent: string;
  solutionTexContent: string;
}

export interface GeneralInfoConfig {
  soGiaoDuc: string;
  truong: string;
  kyThi: string;
  monThi: string;
  thoiGian: string;
  giaoVien: string;
  kieuTieuDe: 'two_col' | 'one_col';
  maDeType: '3_digits' | '4_digits' | 'custom';
  customMaDeList?: string;
}

export interface ShufflerSettings {
  numExams: number;
  codeMode: '3_digits' | '4_digits' | 'custom';
  customCodes: string;
  shuffleQuestions: boolean;
  keepCategoryOrder: boolean; // Preserve category sequence within each part
  shuffleChoices: boolean; // Part I choices A, B, C, D
  shuffleSubQuestionsTF: boolean; // Part II sub-items a, b, c, d
  includeSolutions: boolean;
  includeAnsBox: boolean;
  headerStyle: 'two_col' | 'one_col';
}
