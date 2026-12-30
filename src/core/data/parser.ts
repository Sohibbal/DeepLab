import Papa from 'papaparse';
import type { ColumnType, Dataset, DatasetColumn, DatasetRow, ParseResult } from './types';

export const MAX_DATASET_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function makeId(prefix = 'ds'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function parseNumericCandidate(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const normalized = trimmed.replace(',', '.');
  if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

function sanitizeKey(raw: string, fallbackIndex: number): string {
  const cleaned = raw.trim().replace(/\s+/g, '_').replace(/[^\w.-]/g, '');
  return cleaned || `kolom_${fallbackIndex + 1}`;
}

export function buildDatasetFromRows(
  rawRows: Record<string, unknown>[],
  name: string,
  source: Dataset['source'],
): ParseResult {
  const warnings: string[] = [];
  const filteredRows = rawRows.filter((row) =>
    Object.values(row).some((v) => v !== null && v !== undefined && String(v).trim() !== ''),
  );

  if (filteredRows.length === 0) {
    return { ok: false, error: 'File tidak memiliki baris data yang valid (dataset kosong).' };
  }

  const keySet = new Set<string>();
  for (const row of filteredRows) {
    for (const k of Object.keys(row)) {
      if (k.trim() !== '') keySet.add(k);
    }
  }
  const originalKeys = Array.from(keySet);
  if (originalKeys.length === 0) {
    return { ok: false, error: 'Tidak ditemukan nama kolom (header) yang valid.' };
  }

  const columns: DatasetColumn[] = [];
  const keyMap = new Map<string, string>();
  const usedKeys = new Set<string>();

  originalKeys.forEach((orig, idx) => {
    let key = sanitizeKey(orig, idx);
    let suffix = 2;
    while (usedKeys.has(key)) {
      key = `${sanitizeKey(orig, idx)}_${suffix++}`;
    }
    usedKeys.add(key);
    keyMap.set(orig, key);

    let nonEmpty = 0;
    let numericCount = 0;
    const uniqueText = new Set<string>();
    const badSamples: string[] = [];

    for (const row of filteredRows) {
      const val = row[orig];
      if (val === null || val === undefined || String(val).trim() === '') continue;
      nonEmpty++;
      const num = parseNumericCandidate(val);
      if (num !== null) {
        numericCount++;
      } else {
        const s = String(val).trim();
        uniqueText.add(s);
        if (badSamples.length < 3) badSamples.push(s);
      }
    }

    let type: ColumnType = 'text';
    if (nonEmpty > 0 && numericCount === nonEmpty) {
      type = 'number';
    } else if (nonEmpty > 0 && numericCount / nonEmpty >= 0.7 && badSamples.length > 0) {
      type = 'category';
      warnings.push(
        `Kolom "${orig.trim()}" sebagian besar berisi angka, tetapi ditemukan teks (${badSamples.join(', ')}). Kolom ditandai sebagai kategori.`,
      );
    } else if (uniqueText.size <= Math.max(12, Math.ceil(nonEmpty * 0.5))) {
      type = 'category';
    }

    columns.push({
      key,
      label: orig.trim() || key,
      type,
    });
  });

  const colTypeByKey = new Map(columns.map((c) => [c.key, c.type]));
  const rows: DatasetRow[] = filteredRows.map((raw) => {
    const out: DatasetRow = {};
    for (const orig of originalKeys) {
      const key = keyMap.get(orig)!;
      const val = raw[orig];
      if (val === null || val === undefined || String(val).trim() === '') {
        out[key] = null;
      } else if (colTypeByKey.get(key) === 'number') {
        const num = parseNumericCandidate(val);
        out[key] = num;
      } else {
        out[key] = String(val).trim();
      }
    }
    return out;
  });

  return {
    ok: true,
    dataset: {
      id: makeId(source),
      name: name.trim() || 'Dataset Tanpa Nama',
      source,
      columns,
      rows,
      createdAt: new Date().toISOString(),
    },
    warnings,
  };
}

export function parseCsvOrTsv(text: string, name: string, source: 'csv' | 'tsv'): ParseResult {
  const cleaned = text.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return { ok: false, error: `Isi file ${source.toUpperCase()} kosong.` };
  }

  const parsed = Papa.parse<Record<string, unknown>>(cleaned, {
    header: true,
    delimiter: source === 'tsv' ? '\t' : '',
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    return {
      ok: false,
      error: `Gagal membaca ${source.toUpperCase()}: ${parsed.errors[0].message}`,
    };
  }

  return buildDatasetFromRows(parsed.data, name, source);
}

export function parseJsonDataset(text: string, name: string): ParseResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return { ok: false, error: 'Isi file JSON kosong.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Format JSON tidak valid';
    return { ok: false, error: `Gagal mengurai JSON: ${msg}` };
  }

  if (!Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Format JSON harus berupa array objek, contoh: [{"x": 1, "y": 2}].',
    };
  }

  if (parsed.length === 0) {
    return { ok: false, error: 'Array JSON kosong (tidak ada baris data).' };
  }

  const invalidItem = parsed.find((item) => typeof item !== 'object' || item === null || Array.isArray(item));
  if (invalidItem !== undefined) {
    return {
      ok: false,
      error: 'Setiap elemen dalam array JSON harus berupa objek key-value.',
    };
  }

  return buildDatasetFromRows(parsed as Record<string, unknown>[], name, 'json');
}

export async function parseDatasetFile(file: File): Promise<ParseResult> {
  if (file.size === 0) {
    return { ok: false, error: 'File kosong (0 byte).' };
  }
  if (file.size > MAX_DATASET_FILE_BYTES) {
    return {
      ok: false,
      error: 'Ukuran file melebihi batas 5 MB. Gunakan sampel lebih kecil agar browser tetap responsif.',
    };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'csv') {
    const text = await file.text();
    return parseCsvOrTsv(text, file.name, 'csv');
  }
  if (ext === 'tsv') {
    const text = await file.text();
    return parseCsvOrTsv(text, file.name, 'tsv');
  }
  if (ext === 'json') {
    const text = await file.text();
    return parseJsonDataset(text, file.name);
  }
  if (ext === 'xlsx' || ext === 'xls') {
    try {
      const XLSX = await import('xlsx');
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        return { ok: false, error: 'Workbook Excel tidak memiliki sheet.' };
      }
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[firstSheet],
        { defval: null },
      );
      return buildDatasetFromRows(rows, file.name, 'xlsx');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'File Excel tidak dapat dibaca';
      return { ok: false, error: `Gagal membaca file Excel: ${msg}` };
    }
  }

  return {
    ok: false,
    error: `Format ".${ext || 'tidak dikenal'}" belum didukung. Gunakan CSV, TSV, JSON, atau Excel (.xlsx/.xls).`,
  };
}

export function exportDatasetToCsv(dataset: Dataset): string {
  const fields = dataset.columns.map((c) => c.key);
  const rows = dataset.rows.map((row) => fields.map((f) => row[f] ?? ''));
  return Papa.unparse({ fields, data: rows });
}
