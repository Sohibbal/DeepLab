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
