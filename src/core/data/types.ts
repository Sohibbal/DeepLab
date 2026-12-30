export type ColumnType = 'number' | 'category' | 'text';

export interface DatasetColumn {
  key: string;
  label: string;
  type: ColumnType;
}

export type DatasetRow = Record<string, string | number | null>;

export interface Dataset {
  id: string;
  name: string;
  source: 'preset' | 'manual' | 'csv' | 'tsv' | 'json' | 'xlsx';
  columns: DatasetColumn[];
  rows: DatasetRow[];
  createdAt: string;
  description?: string;
  compatibleSimulators?: string[];
}

export type ParseResult =
  | {
      ok: true;
      dataset: Dataset;
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
    };
