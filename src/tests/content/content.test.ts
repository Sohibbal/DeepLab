import { describe, expect, it } from 'vitest';
import { ALL_GLOSSARY, MENU_LIST } from '../../content';
import { MODULE_CASE_STUDIES, MODULE_MEDIA_SLOTS } from '../../content/caseStudies';
import { MODULE_EXERCISES } from '../../content/exercises';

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

  it('attaches a valid exercise and structured case study to every materi across all 4 modules', () => {
    for (const menu of MENU_LIST) {
      for (const topic of menu.theory) {
        const ex = MODULE_EXERCISES[topic.id];
        expect(ex, `Missing exercise for ${topic.id}`).toBeDefined();
        expect(ex.blanks.length).toBeGreaterThan(0);

        const cs = MODULE_CASE_STUDIES[topic.id];
        expect(cs, `Missing case study for ${topic.id}`).toBeDefined();
        expect(cs.inputs.length).toBeGreaterThan(0);
        expect(cs.steps.length).toBeGreaterThan(0);
      }
    }
    expect(JSON.stringify(MODULE_EXERCISES)).not.toContain('\u2014');
    expect(JSON.stringify(MODULE_CASE_STUDIES)).not.toContain('\u2014');
    expect(JSON.stringify(MODULE_MEDIA_SLOTS)).not.toContain('\u2014');
  });

  it('aggregates global glossary and contains zero em dash characters', () => {
    expect(ALL_GLOSSARY.length).toBeGreaterThanOrEqual(40);
    const serialized = JSON.stringify(MENU_LIST);
    expect(serialized).not.toContain('\u2014');
  });
});
