export type MenuId = 'ai-klasik' | 'machine-learning' | 'deep-learning' | 'generative-ai';

export interface LibraryItem {
  name: string;
  purpose: string;
}

export interface PrepGuide {
  summary: string;
  mathPrerequisites: string[];
  software: string[];
  libraries: LibraryItem[];
  hardware: { label: string; detail: string }[];
  quickChecklist: string[];
}

export interface CaseStudyBlock {
  title: string;
  scenario: string;
  inputs: string[];
  steps: string[];
  result: string;
}

export interface MediaSlot {
  kind: 'image' | 'video';
  title: string;
  caption: string;
  src?: string;
}

export interface TopicSubSection {
  id: string;
  badge?: string;
  title: string;
  summary: string;
  points: string[];
  formulaLatex?: string;
  imagePlaceholder?: {
    title: string;
    caption: string;
    src?: string;
  };
}

export interface ComparisonTableData {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface TheoryTopic {
  id: string;
  title: string;
  summary: string;
  syllabusRef?: string;
  points: string[];
  formulaLatex?: string;
  formulaCaption?: string;
  caseStudy?: string;
  imagePlaceholder?: {
    title: string;
    caption: string;
    src?: string;
  };
  comparisonTable?: ComparisonTableData;
  subSections?: TopicSubSection[];
  simulatorIds?: string[];
  simulatorId?: string;
  simulatorNote?: string;
  bridgeLink?: {
    label: string;
    to: string;
  };
}

export interface SimulatorMeta {
  id: string;
  title: string;
  summary: string;
  status: 'ready' | 'planned';
  milestoneNote?: string;
  supportsDataset?: boolean;
}

export interface GlossaryEntry {
  id: string;
  menuId: MenuId;
  term: string;
  english: string;
  category: string;
  simpleDef: string;
  technicalDef: string;
  formulaLatex?: string;
  example?: string;
}

export interface ClozeBlank {
  id: string;
  answer: string;
  aliases?: string[];
  placeholder?: string;
}

export interface ClozeExercise {
  kind: 'cloze';
  title: string;
  instruction: string;
  // Potongan teks dan ID blank secara bergantian, format "{{id}}"
  passage: string;
  blanks: ClozeBlank[];
  hint: string;
}

export interface CodeBlank {
  id: string;
  answer: string;
  aliases?: string[];
  placeholder?: string;
  widthCh?: number;
}

export interface CodeLabExercise {
  kind: 'code';
  title: string;
  instruction: string;
  language: 'python';
  // Template kode dengan token "{{id}}" untuk bagian rumpang
  codeTemplate: string;
  blanks: CodeBlank[];
  testInputLabel: string;
  expectedOutput: string;
  hint: string;
}

export type ModuleExercise = ClozeExercise | CodeLabExercise;

export interface MenuDefinition {
  id: MenuId;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  summary: string;
  syllabusNote?: string;
  prep: PrepGuide;
  theory: TheoryTopic[];
  simulators: SimulatorMeta[];
  glossary: GlossaryEntry[];
}
