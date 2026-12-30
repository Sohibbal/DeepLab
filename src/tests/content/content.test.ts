import { describe, expect, it } from 'vitest';
import { ALL_GLOSSARY, MENU_LIST } from '../../content';

describe('4-menu content integrity', () => {
  it('defines all 4 required menus with prep, theory, simulators, and glossary', () => {
    expect(MENU_LIST.map((m) => m.id)).toEqual([
      'ai-klasik',
      'machine-learning',
      'deep-learning',
      'generative-ai',
    ]);

    for (const menu of MENU_LIST) {
      expect(menu.prep.mathPrerequisites.length).toBeGreaterThan(0);
      expect(menu.prep.software.length).toBeGreaterThan(0);
      expect(menu.prep.libraries.length).toBeGreaterThan(0);
      expect(menu.prep.hardware.length).toBeGreaterThan(0);
      expect(menu.theory.length).toBeGreaterThan(0);
      expect(menu.simulators.length).toBeGreaterThan(0);
      expect(menu.glossary.length).toBeGreaterThan(0);
    }
  });

  it('covers every topic from Silabus AI TI-2025 inside AI Klasik', () => {
    const classic = MENU_LIST.find((m) => m.id === 'ai-klasik');
    expect(classic).toBeDefined();
    const combinedTitles = classic!.theory.map((t) => t.title.toLowerCase()).join(' | ');

    const requiredKeywords = [
      'pengenalan',
      'ruang masalah',
      'pencarian',
      'and-or',
      'representasi pengetahuan',
      'sistem pakar',
      'ketidakpastian',
      'constraint satisfaction',
      'fuzzy',
      'genetika',
      'jaringan syaraf tiruan',
    ];

    for (const kw of requiredKeywords) {
      expect(combinedTitles).toContain(kw);
    }
  });

  it('aggregates global glossary and contains zero em dash characters', () => {
    expect(ALL_GLOSSARY.length).toBeGreaterThanOrEqual(40);
    const serialized = JSON.stringify(MENU_LIST);
    expect(serialized).not.toContain('\u2014');
  });
});
