import { describe, expect, it } from 'vitest';
import {
  exportDatasetToCsv,
  parseCsvOrTsv,
  parseDatasetFile,
  parseJsonDataset,
} from '../../core/data/parser';

describe('universal dataset parser', () => {
  it('parses CSV with trailing empty rows and detects column types', () => {
    const csv = 'jam_belajar,nilai,kelas\n1,55,A\n2,62,B\n3,75,A\n\n';
    const result = parseCsvOrTsv(csv, 'nilai.csv', 'csv');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.dataset.rows).toHaveLength(3);
    expect(result.dataset.columns.map((c) => c.type)).toEqual(['number', 'number', 'category']);
    expect(result.dataset.rows[1].nilai).toBe(62);
  });

  it('parses TSV with tab delimiter', () => {
    const tsv = 'x\ty\n1\t10\n2\t20\n';
    const result = parseCsvOrTsv(tsv, 'data.tsv', 'tsv');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.dataset.rows).toHaveLength(2);
    expect(result.dataset.rows[0].y).toBe(10);
  });

  it('warns when a mostly numeric column contains non-numeric text', () => {
    const csv = 'x,y\n1,10\n2,20\n3,bukan_angka\n4,40\n5,50\n';
    const result = parseCsvOrTsv(csv, 'campur.csv', 'csv');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.dataset.columns[1].type).toBe('category');
  });

  it('parses valid JSON array of objects and rejects malformed schema', () => {
    const ok = parseJsonDataset('[{"x":1,"y":2},{"x":3,"y":6}]', 'ok.json');
    expect(ok.ok).toBe(true);

    const bad = parseJsonDataset('{"bukan":"array"}', 'bad.json');
    expect(bad.ok).toBe(false);
  });

  it('rejects oversized files (> 5 MB) and unsupported extensions', async () => {
    const huge = new File([new Uint8Array(5 * 1024 * 1024 + 10)], 'besar.xlsx');
    const hugeResult = await parseDatasetFile(huge);
    expect(hugeResult.ok).toBe(false);
    if (!hugeResult.ok) {
      expect(hugeResult.error).toMatch(/5 MB/i);
    }

    const unsupported = new File(['hello'], 'dokumen.pdf', { type: 'application/pdf' });
    const badExt = await parseDatasetFile(unsupported);
    expect(badExt.ok).toBe(false);
  });

  it('exports dataset back to valid CSV round-trip', () => {
    const parsed = parseCsvOrTsv('x,y\n1,3\n2,5\n', 'uji.csv', 'csv');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const csv = exportDatasetToCsv(parsed.dataset);
    expect(csv).toContain('x,y');
    expect(csv).toContain('2,5');
  });
});
