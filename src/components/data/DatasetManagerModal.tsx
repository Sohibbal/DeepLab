import { useEffect, useState, type DragEvent } from 'react';
import { Download, Save, Trash2, Upload } from 'lucide-react';
import { exportDatasetToCsv, parseDatasetFile } from '../../core/data/parser';
import { PRESET_DATASETS } from '../../core/data/presets';
import type { Dataset } from '../../core/data/types';
import { deleteDataset, loadSavedDatasets, saveDataset } from '../../core/storage/datasetStore';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { EmptyState, ErrorState, LoadingState } from '../ui/States';
import { EditableTable } from './EditableTable';

type TabKey = 'preset' | 'upload' | 'edit' | 'saved';

interface DatasetManagerModalProps {
  open: boolean;
  onClose: () => void;
  activeDataset: Dataset;
  onSelectDataset: (dataset: Dataset) => void;
  compatibleTag?: string;
}

export function DatasetManagerModal({
  open,
  onClose,
  activeDataset,
  onSelectDataset,
  compatibleTag,
}: DatasetManagerModalProps) {
  const [tab, setTab] = useState<TabKey>('preset');
  const [draft, setDraft] = useState<Dataset>(activeDataset);
  const [savedList, setSavedList] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setDraft(activeDataset);
  }, [activeDataset, open]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setWarnings([]);
    setStatusMsg(null);
    void loadSavedDatasets().then(setSavedList);
  }, [open]);

  const presets = compatibleTag
    ? PRESET_DATASETS.filter(
        (d) => !d.compatibleSimulators || d.compatibleSimulators.includes(compatibleTag),
      )
    : PRESET_DATASETS;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setWarnings([]);
    setStatusMsg(null);

    try {
      const result = await parseDatasetFile(file);
      if (!result.ok) {
        setError(result.error);
      } else {
        setDraft(result.dataset);
        setWarnings(result.warnings);
        setStatusMsg(`Berhasil membaca "${result.dataset.name}" (${result.dataset.rows.length} baris).`);
        setTab('edit');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const handleSaveLocal = async () => {
    const toSave: Dataset = {
      ...draft,
      id: draft.source === 'preset' ? `manual_${Date.now()}` : draft.id,
      createdAt: new Date().toISOString(),
    };
    await saveDataset(toSave);
    setSavedList(await loadSavedDatasets());
    setStatusMsg(`Dataset "${toSave.name}" disimpan secara lokal di browser.`);
  };

  const handleDeleteLocal = async (id: string) => {
    await deleteDataset(id);
    setSavedList(await loadSavedDatasets());
  };

  const handleExportCsv = () => {
    const csv = exportDatasetToCsv(draft);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.name.replace(/[^\w.-]/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'preset', label: 'Preset Lab' },
    { key: 'upload', label: 'Upload File' },
    { key: 'edit', label: 'Edit Tabel' },
    { key: 'saved', label: `Tersimpan (${savedList.length})` },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Kelola Data Dinamis"
      description="Pilih dataset contoh lab, unggah CSV/TSV/JSON/Excel (.xlsx), atau ubah angka langsung. Semua file diproses lokal di browser."
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        <div role="tablist" className="flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-3">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`min-h-[40px] rounded-[6px] px-3.5 text-sm font-medium transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <LoadingState message="Membaca dan memeriksa format file..." />}
        {error && <ErrorState title="Dataset tidak dapat dimuat" message={error} />}
        {warnings.length > 0 && (
          <div className="rounded-[8px] border border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] p-3 text-sm text-[var(--text)]">
            <p className="font-semibold text-[var(--viz-warn)]">Catatan pemeriksaan kolom:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
        {statusMsg && (
          <div className="rounded-[8px] border border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] px-3.5 py-2 text-sm text-[var(--text)]">
            {statusMsg}
          </div>
        )}

        {tab === 'preset' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {presets.map((ds) => {
              const selected = ds.id === activeDataset.id;
              return (
                <div
                  key={ds.id}
                  className={`flex flex-col justify-between gap-3 rounded-[8px] border p-4 ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--text)]">{ds.name}</p>
                    <p className="text-sm text-[var(--text-muted)]">{ds.description}</p>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      {ds.rows.length} baris, {ds.columns.length} kolom
                    </p>
                  </div>
                  <Button
                    variant={selected ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      onSelectDataset(ds);
                      onClose();
                    }}
                  >
                    {selected ? 'Sedang dipakai' : 'Gunakan dataset ini'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'upload' && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-3 rounded-[10px] border-2 border-dashed p-8 text-center transition-colors ${
              isDragging
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border)] bg-[var(--surface-muted)]'
            }`}
          >
            <Upload className="h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold text-[var(--text)]">
                Tarik dan lepas file data ke sini
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Mendukung CSV, TSV, JSON (array objek), dan Excel (.xlsx / .xls). Maksimum 5 MB.
              </p>
            </div>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--accent-hover)]">
              <span>Pilih file dari perangkat</span>
              <input
                type="file"
                accept=".csv,.tsv,.json,.xlsx,.xls"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  void handleFile(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        )}

        {tab === 'edit' && (
          <div className="space-y-4">
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">Nama dataset</span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--text)]"
              />
            </label>

            <EditableTable dataset={draft} onChange={setDraft} />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => void handleSaveLocal()}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Simpan lokal
                </Button>
                <Button variant="secondary" size="sm" onClick={handleExportCsv}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Ekspor CSV
                </Button>
              </div>
              <Button
                variant="primary"
                onClick={() => {
                  onSelectDataset(draft);
                  onClose();
                }}
              >
                Terapkan ke simulator
              </Button>
            </div>
          </div>
        )}

        {tab === 'saved' && (
          savedList.length === 0 ? (
            <EmptyState
              title="Belum ada dataset tersimpan"
              description="Unggah file atau ubah preset pada tab Edit Tabel, lalu tekan Simpan lokal untuk menyimpannya di browser ini."
              actionLabel="Pilih Preset Lab"
              onAction={() => setTab('preset')}
            />
          ) : (
            <div className="space-y-2">
              {savedList.map((ds) => (
                <div
                  key={ds.id}
                  className="flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-[var(--text)]">{ds.name}</p>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      Sumber: {ds.source.toUpperCase()} | {ds.rows.length} baris | {ds.columns.length} kolom
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onSelectDataset(ds);
                        onClose();
                      }}
                    >
                      Pakai
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      aria-label={`Hapus ${ds.name}`}
                      onClick={() => void handleDeleteLocal(ds.id)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </Modal>
  );
}
