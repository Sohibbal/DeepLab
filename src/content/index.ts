import { aiKlasikMenu } from './menus/aiKlasik';
import { deepLearningMenu } from './menus/deepLearning';
import { generativeAiMenu } from './menus/generativeAi';
import { machineLearningMenu } from './menus/machineLearning';
import type { GlossaryEntry, MenuDefinition, MenuId } from './types';

export const MENU_LIST: MenuDefinition[] = [
  aiKlasikMenu,
  machineLearningMenu,
  deepLearningMenu,
  generativeAiMenu,
];

export const MENU_BY_ID: Record<MenuId, MenuDefinition> = {
  'ai-klasik': aiKlasikMenu,
  'machine-learning': machineLearningMenu,
  'deep-learning': deepLearningMenu,
  'generative-ai': generativeAiMenu,
};

export const ALL_GLOSSARY: GlossaryEntry[] = MENU_LIST.flatMap((m) => m.glossary);
