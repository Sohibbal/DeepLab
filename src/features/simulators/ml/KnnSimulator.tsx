import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Database } from 'lucide-react';
import {
  runKnnClassify,
  type DistanceMetric,
  type LabeledPoint,
} from '../../../core/algorithms/ml/knn';
import { PRESET_DATASETS } from '../../../core/data/presets';
import type { Dataset } from '../../../core/data/types';
import { DatasetManagerModal } from '../../../components/data/DatasetManagerModal';
import { Button } from '../../../components/ui/Button';
import { ErrorState } from '../../../components/ui/States';

const CLASS_COLORS = [
  'var(--viz-forward)',
  'var(--viz-warn)',
  'var(--accent)',
  'var(--viz-backward)',
  'var(--viz-extra)',
];

export function KnnSimulator() {
  const defaultDs = PRESET_DATASETS.find((d) => d.id === 'preset_knn_status') ?? PRESET_DATASETS[0];
  const [dataset, setDataset] = useState<Dataset>(defaultDs);
  const [datasetOpen, setDatasetOpen] = useState(false);

  const numericCols = useMemo(() => dataset.columns.filter((c) => c.type === 'number'), [dataset]);
  const labelCols = useMemo(
    () => dataset.columns.filter((c) => c.type !== 'number'),
    [dataset],
  );

  const [xCol, setXCol] = useState<string>(numericCols[0]?.key ?? '');
  const [yCol, setYCol] = useState<string>(numericCols[1]?.key ?? numericCols[0]?.key ?? '');
  const [labelCol, setLabelCol] = useState<string>(
    labelCols[0]?.key ?? dataset.columns[dataset.columns.length - 1]?.key ?? '',
  );
  const [k, setK] = useState(3);
  const [metric, setMetric] = useState<DistanceMetric>('euclidean');
  const [queryX, setQueryX] = useState(5.5);
  const [queryY, setQueryY] = useState(5.8);

  useEffect(() => {
    if (numericCols.length > 0 && !numericCols.some((c) => c.key === xCol)) {
      setXCol(numericCols[0].key);
    }
    if (numericCols.length > 1 && !numericCols.some((c) => c.key === yCol)) {
      setYCol(numericCols[1].key);
    }
    if (labelCols.length > 0 && !labelCols.some((c) => c.key === labelCol)) {
      setLabelCol(labelCols[0].key);
    }
  }, [numericCols, labelCols, xCol, yCol, labelCol]);

  const points = useMemo<LabeledPoint[]>(() => {
    if (!xCol || !yCol || !labelCol) return [];
    return dataset.rows
      .map((r) => ({
        x: Number(r[xCol]),
        y: Number(r[yCol]),
        label: String(r[labelCol] ?? 'Tanpa Label'),
      }))
      .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  }, [dataset, xCol, yCol, labelCol]);

  const classes = useMemo(() => Array.from(new Set(points.map((p) => p.label))), [points]);
  const colorOf = (label: string) => {
    const idx = Math.max(0, classes.indexOf(label));
    return CLASS_COLORS[idx % CLASS_COLORS.length];
  };

  const bounds = useMemo(() => {
    if (points.length === 0) return { minX: 0, maxX: 10, minY: 0, maxY: 10 };
    const xs = [...points.map((p) => p.x), queryX];
    const ys = [...points.map((p) => p.y), queryY];
    const padX = Math.max(0.8, (Math.max(...xs) - Math.min(...xs)) * 0.14);
    const padY = Math.max(0.8, (Math.max(...ys) - Math.min(...ys)) * 0.14);
    return {
      minX: Math.min(...xs) - padX,
      maxX: Math.max(...xs) + padX,
      minY: Math.min(...ys) - padY,
      maxY: Math.max(...ys) + padY,
    };
  }, [points, queryX, queryY]);

  const svgW = 680;
  const svgH = 340;
  const pad = 42;
  const toX = (x: number) =>
    pad + ((x - bounds.minX) / Math.max(1e-6, bounds.maxX - bounds.minX)) * (svgW - pad * 2);
  const toY = (y: number) =>
    svgH - pad - ((y - bounds.minY) / Math.max(1e-6, bounds.maxY - bounds.minY)) * (svgH - pad * 2);

  const safeK = Math.max(1, Math.min(k, Math.max(1, points.length)));
  const result = useMemo(
    () => runKnnClassify(points, queryX, queryY, safeK, metric),
    [points, queryX, queryY, safeK, metric],
  );

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * svgW;
    const ry = ((e.clientY - rect.top) / rect.height) * svgH;
    const x = bounds.minX + ((rx - pad) / (svgW - pad * 2)) * (bounds.maxX - bounds.minX);
    const y = bounds.minY + ((svgH - pad - ry) / (svgH - pad * 2)) * (bounds.maxY - bounds.minY);
    setQueryX(Number(x.toFixed(2)));
    setQueryY(Number(y.toFixed(2)));
  };

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[var(--text)]">
              Simulator K-Nearest Neighbors (KNN)
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Dataset aktif: <strong className="text-[var(--text)]">{dataset.name}</strong> ({points.length} titik). Klik area grafik untuk memindahkan titik uji (tanda silang biru).
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setDatasetOpen(true)}>
            <Database className="h-4 w-4" aria-hidden="true" />
            Ganti / Upload Data
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Nilai k: <span className="font-mono">{safeK}</span>
            </span>
            <input
              type="range"
              min="1"
              max={Math.max(1, Math.min(9, points.length))}
              step="1"
              value={safeK}
              onChange={(e) => setK(Number(e.target.value))}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Metrik Jarak</span>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as DistanceMetric)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              <option value="euclidean">Euclidean</option>
              <option value="manhattan">Manhattan</option>
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Fitur X</span>
            <select
              value={xCol}
              onChange={(e) => setXCol(e.target.value)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {numericCols.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Fitur Y</span>
            <select
              value={yCol}
              onChange={(e) => setYCol(e.target.value)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {numericCols.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </label>
        </div>

        {result.error && <ErrorState message={result.error} />}
      </div>

      <div className="card-surface space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-3">
            {classes.map((cls) => (
              <span key={cls} className="inline-flex items-center gap-1.5 text-[var(--text)]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorOf(cls) }} />
                {cls}
              </span>
            ))}
          </div>
          {result.predictedLabel && (
            <span className="rounded-[4px] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--accent-text)]">
              Prediksi Titik ({queryX}, {queryY}): {result.predictedLabel}
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            onClick={handleSvgClick}
            className="mx-auto h-auto w-full min-w-[460px] max-w-[780px] cursor-crosshair rounded-[6px] border border-[var(--border)] bg-[var(--bg)]"
            role="img"
            aria-label="Scatter plot interaktif KNN"
          >
            {/* Neighbor connector lines */}
            {result.neighbors.map((nb) => (
              <line
                key={`ln-${nb.index}`}
                x1={toX(queryX)}
                y1={toY(queryY)}
                x2={toX(nb.x)}
                y2={toY(nb.y)}
                stroke="var(--accent)"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            ))}

            {/* Training points */}
            {points.map((p, idx) => {
              const isNb = result.neighbors.some((nb) => nb.index === idx);
              return (
                <circle
                  key={idx}
                  cx={toX(p.x)}
                  cy={toY(p.y)}
                  r={isNb ? 10 : 7.5}
                  fill={colorOf(p.label)}
                  stroke={isNb ? 'var(--text)' : 'var(--surface)'}
                  strokeWidth={isNb ? 2.5 : 1.5}
                />
              );
            })}

            {/* Query point */}
            <g transform={`translate(${toX(queryX)}, ${toY(queryY)})`}>
              <circle r="12" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
              <line x1="-5" y1="-5" x2="5" y2="5" stroke="var(--accent)" strokeWidth="2.5" />
              <line x1="5" y1="-5" x2="-5" y2="5" stroke="var(--accent)" strokeWidth="2.5" />
            </g>
          </svg>
        </div>
      </div>

      <div className="card-surface space-y-3 p-5">
        <h4 className="font-semibold text-[var(--text)]">
          Daftar {result.neighbors.length} Tetangga Terdekat ({metric})
        </h4>
        <div className="overflow-x-auto rounded-[6px] border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <th className="px-3 py-2">Peringkat</th>
                <th className="px-3 py-2">Koordinat (X, Y)</th>
                <th className="px-3 py-2">Kelas</th>
                <th className="px-3 py-2 font-mono">Jarak</th>
              </tr>
            </thead>
            <tbody>
              {result.neighbors.map((nb, i) => (
                <tr key={nb.index} className="border-b border-[var(--border)] last:border-b-0">
                  <td className="px-3 py-2 font-mono">#{i + 1}</td>
                  <td className="px-3 py-2 font-mono">({nb.x.toFixed(2)}, {nb.y.toFixed(2)})</td>
                  <td className="px-3 py-2 font-medium">{nb.label}</td>
                  <td className="px-3 py-2 font-mono">{nb.distance.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {result.votes.map((v) => (
            <span key={v.label} className="panel-muted px-3 py-1.5 font-mono">
              {v.label}: {v.count} suara
            </span>
          ))}
        </div>
      </div>

      <DatasetManagerModal
        open={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        activeDataset={dataset}
        onSelectDataset={(ds) => setDataset(ds)}
        compatibleTag="knn"
      />
    </div>
  );
}
