import { Plus, Trash2 } from 'lucide-react';
import type { Dataset, DatasetRow } from '../../core/data/types';
import { Button } from '../ui/Button';

interface EditableTableProps {
  dataset: Dataset;
  onChange: (next: Dataset) => void;
}

export function EditableTable({ dataset, onChange }: EditableTableProps) {
  const updateCell = (rowIndex: number, colKey: string, colType: string, raw: string) => {
    const nextRows = dataset.rows.map((row, i) => {
      if (i !== rowIndex) return row;
      let val: string | number | null = raw;
      if (raw.trim() === '') {
        val = null;
      } else if (colType === 'number') {
        const parsed = Number(raw);
        val = Number.isFinite(parsed) ? parsed : raw;
      }
      return { ...row, [colKey]: val };
    });
    onChange({ ...dataset, source: 'manual', rows: nextRows });
  };

  const addRow = () => {
    const blank: DatasetRow = {};
    for (const col of dataset.columns) {
      blank[col.key] = col.type === 'number' ? 0 : '';
    }
    onChange({ ...dataset, source: 'manual', rows: [...dataset.rows, blank] });
  };

  const removeRow = (rowIndex: number) => {
    onChange({
      ...dataset,
      source: 'manual',
      rows: dataset.rows.filter((_, i) => i !== rowIndex),
    });
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-[8px] border border-[var(--border)]">
        <table className="w-full min-w-[420px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
              <th className="w-10 px-3 py-2 font-mono text-xs font-medium text-[var(--text-muted)]">
                #
              </th>
              {dataset.columns.map((col) => (
                <th key={col.key} className="px-3 py-2 font-semibold text-[var(--text)]">
                  <span>{col.label}</span>
                  <span className="ml-1.5 rounded-[4px] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                    {col.type}
                  </span>
                </th>
              ))}
              <th className="w-12 px-2 py-2" aria-label="Hapus baris" />
            </tr>
          </thead>
          <tbody>
            {dataset.rows.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-[var(--border)] last:border-b-0">
                <td className="px-3 py-2 font-mono text-xs text-[var(--text-muted)]">
                  {rIdx + 1}
                </td>
                {dataset.columns.map((col) => (
                  <td key={col.key} className="px-2 py-1.5">
                    <input
                      type={col.type === 'number' ? 'number' : 'text'}
                      step="any"
                      value={row[col.key] ?? ''}
                      aria-label={`${col.label} baris ${rIdx + 1}`}
                      onChange={(e) => updateCell(rIdx, col.key, col.type, e.target.value)}
                      className="min-h-[40px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-sm text-[var(--text)]"
                    />
                  </td>
                ))}
                <td className="px-2 py-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Hapus baris ${rIdx + 1}`}
                    onClick={() => removeRow(rIdx)}
                    className="tap-target px-2 text-[var(--viz-backward)]"
                    disabled={dataset.rows.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button variant="secondary" size="sm" onClick={addRow}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Tambah baris
      </Button>
    </div>
  );
}
