/**
 * 领域模型：三种阅读模式共用的输入、来源与结果结构。
 * 设计原则：任何“结论”都必须能追溯到 evidence（原文/用户资料/模型推断），
 * 无法追溯的内容一律进入 uncertainties（待核验）。
 */

export type Mode = 'whole' | 'close' | 'compare';
export type Lang = 'zh' | 'en' | 'bilingual';
export type Level = 'junior' | 'senior' | 'undergrad' | 'teacher';
export type Depth = 'brief' | 'standard' | 'deep';
export type EngineKind = 'local' | 'deepseek';

/** 信息来源类别：原文事实 / 二手解读 / 模型推断 */
export type SourceKind = 'primary' | 'secondary' | 'model';

export interface WorkInput {
  id: string;
  title: string;
  author: string;
  /** 具体篇章 / 短篇 / 诗歌 / 节选名，整部作品模式可留空 */
  piece: string;
  genre: string;
  era: string;
  /** 原文片段（上传解析或粘贴），用于细读统计与证据引用 */
  text: string;
  /** 用户补充说明：版本、译者、教学要求等 */
  notes: string;
}

export interface SourceRef {
  id: string;
  label: string;
  kind: SourceKind;
  url?: string;
  accessed: string;
  verified: boolean;
  note?: string;
}

export interface Evidence {
  /** 仅允许短引（≤ 40 字），无原文时给出转述（note） */
  quote?: string;
  note: string;
  sourceId?: string;
}

export interface ArchiveField {
  label: string;
  value: string;
  kind: SourceKind;
  sourceId?: string;
}

export interface BackgroundItem {
  title: string;
  body: string;
  kind: SourceKind;
  sourceId?: string;
}

export interface TimelineItem {
  order: string;
  label: string;
  desc: string;
  /** 叙事时间与故事时间的关系（顺叙/倒叙/插叙/预叙） */
  narrative: string;
}

export interface PointItem {
  label: string;
  desc: string;
  significance: string;
}

export interface CharacterItem {
  name: string;
  traits: string;
  relation: string;
  evidence?: string;
}

export interface RhetoricItem {
  device: string;
  example: string;
  effect: string;
  /** 是否由程序从用户提供的原文中实际检出 */
  detected: boolean;
}

export interface StrategyItem {
  label: string;
  desc: string;
}

export interface ImageryItem {
  image: string;
  occurrences: number;
  reading: string;
}

export interface StructureItem {
  label: string;
  share: string;
  desc: string;
}

export interface TextStats {
  /** 检测到的原文语言：中文按“字”统计，英文按“词”统计 */
  language: 'zh' | 'en';
  /** 句长的计量单位：字 / 词 */
  unit: '字' | '词';
  charCount: number;
  wordCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  longestSentence: number;
  shortSentenceRatio: number;
  longSentenceRatio: number;
  dialogueRatio: number;
  questionCount: number;
  exclamationCount: number;
  person: { first: number; second: number; third: number };
  topImagery: ImageryItem[];
  repeatedPhrases: { phrase: string; count: number }[];
  rhythmNote: string;
}

export interface ReadingMap {
  kind: 'whole' | 'close';
  headline: string;
  timeline?: TimelineItem[];
  turningPoints?: PointItem[];
  characters?: CharacterItem[];
  structure: StructureItem[];
  rhetoric?: RhetoricItem[];
  strategies?: StrategyItem[];
  imagery?: ImageryItem[];
  voice?: string;
  tone?: string;
  rhythmNote?: string;
  themes?: string[];
  conflict?: string;
  ending?: string;
  stats?: TextStats;
}

export interface MatrixCell {
  note: string;
  evidence: string;
}

export interface ComparisonMatrix {
  works: string[];
  dimensions: { dimension: string; cells: MatrixCell[]; insight: string }[];
  balanceNote: string;
}

export interface Dimension {
  name: string;
  reason: string;
  questions: string[];
}

export interface ReadingSupport {
  before: string[];
  whileReading: string[];
  after: string[];
  classroomTasks: string[];
  groupDiscussion: string[];
  writingPrompts: string[];
  differentiation: { level: string; suggestion: string }[];
}

export interface RubricRow {
  criterion: string;
  novice: string;
  developing: string;
  proficient: string;
  exemplary: string;
}

export interface GuideMeta {
  mode: Mode;
  lang: Lang;
  level: Level;
  depth: Depth;
  engine: EngineKind;
  searchUsed: boolean;
  generatedAt: string;
  titles: string[];
}

export interface GuideResult {
  meta: GuideMeta;
  archive: { work: string; fields: ArchiveField[] }[];
  background: BackgroundItem[];
  readingMap: ReadingMap;
  comparison?: ComparisonMatrix;
  extensionDimensions: Dimension[];
  support: ReadingSupport;
  rubric: RubricRow[];
  sources: SourceRef[];
  uncertainties: string[];
  alternativeReadings: string[];
  notices: string[];
}

export interface GenerateOptions {
  mode: Mode;
  works: WorkInput[];
  lang: Lang;
  level: Level;
  depth: Depth;
  goal: string;
  /** 用户粘贴的参考资料 / 书评 / 学术观点 */
  userReferences: string;
  /** 用户提供的 URL 列表 */
  userUrls: string[];
  /** 联网检索摘要（若启用搜索 API） */
  webFindings?: { title: string; url: string; snippet: string }[];
  sources: SourceRef[];
  searchUsed: boolean;
  engine: EngineKind;
  /** 生成时是否已有用户提供原文（决定是否可用“短引”） */
  hasPrimaryText: boolean;
}

export const MODE_LABEL: Record<Mode, string> = {
  whole: '整部作品总体阅读',
  close: '具体篇章细读',
  compare: '比较阅读',
};

export const LEVEL_LABEL: Record<Level, string> = {
  junior: '初中 / 基础学段',
  senior: '高中 / 进阶学段',
  undergrad: '本科 / 大学通识',
  teacher: '教师 / 教研（备课视角）',
};

export const DEPTH_LABEL: Record<Depth, string> = {
  brief: '概览（课堂快速导览）',
  standard: '标准（一课时备课量）',
  deep: '深入（单元 / 论文级）',
};
