import { useEffect, useMemo, useState } from 'react';
import { Database } from 'lucide-react';
import {
  runDbscan,
  runKMeansTrace,
  type Point2D,
} from '../../../core/algorithms/ml/clustering';
import { PRESET_DATASETS } from '../../../core/data/presets';
import type { Dataset } from '../../../core/data/types';
import { DatasetManagerModal } from '../../../components/data/DatasetManagerModal';
import { StepController } from '../../../components/math/StepController';
import { Button } from '../../../components/ui/Button';
import { ErrorState } from '../../../components/ui/States';

const CLUSTER_COLORS = [
  'var(--accent)',
  'var(--viz-forward)',
  'var(--viz-warn)',
  'var(--viz-extra)',
  'var(--viz-backward)',
];

type Mode = 'kmeans' | 'dbscan';

export function ClusteringSimulator() {
  const defaultDs =
    PRESET_DATASETS.find((d) => d.id === 'preset_cluster_blobs_outlier') ?? PRESET_DATASETS[0];
  const [dataset, setDataset] = useState<Dataset>(defaultDs);
  const [datasetOpen, setDatasetOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('dbscan');

  const numericCols = useMemo(() => dataset.columns.filter((c) => c.type === 'number'), [dataset]);
  const [xCol, setXCol] = useState<string>(numericCols[0]?.key ?? '');
  const [yCol, setYCol] = useState<string>(numericCols[1]?.key ?? numericCols[0]?.key ?? '');

  // K-Means state
  const [k, setK] = useState(2);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(900);

  // DBSCAN state
  const [eps, setEps] = useState(1.6);
  const [minSamples, setMinSamples] = useState(3);

  useEffect(() => {
    if (numericCols.length > 0 && !numericCols.some((c) => c.key === xCol)) {
      setXCol(numericCols[0].key);
    }
    if (numericCols.length > 1 && !numericCols.some((c) => c.key === yCol)) {
      setYCol(numericCols[1].key);
    }
  }, [numericCols, xCol, yCol]);

  const points = useMemo<Point2D[]>(() => {
    if (!xCol || !yCol) return [];
    return dataset.rows
      .map((r) => ({ x: Number(r[xCol]), y: Number(r[yCol]) }))
      .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  }, [dataset, xCol, yCol]);

  const kmeansRes = useMemo(() => runKMeansTrace(points, k, 12), [points, k]);
  const dbscanRes = useMemo(() => runDbscan(points, eps, minSamples), [points, eps, minSamples]);

  const safeIdx = Math.min(stepIdx, Math.max(0, kmeansRes.steps.length - 1));
  const kmSnap = kmeansRes.steps[safeIdx]?.state;

  useEffect(() => {
    if (mode !== 'kmeans' || !isPlaying) return;
    if (safeIdx >= kmeansRes.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setStepIdx((i) => Math.min(kmeansRes.steps.length - 1, i + 1)),
      speedMs,
    );
    return () => window.clearTimeout(timer);
  }, [mode, isPlaying, safeIdx, kmeansRes.steps.length, speedMs]);

  const bounds = useMemo(() => {
    if (points.length === 0) return { minX: 0, maxX: 10, minY: 0, maxY: 10 };
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const padX = Math.max(0.8, (Math.max(...xs) - Math.min(...xs)) * 0.14);
    const padY = Math.max(0.8, (Math.max(...ys) - Math.min(...ys)) * 0.14);
    return {
      minX: Math.min(...xs) - padX,
      maxX: Math.max(...xs) + padX,
      minY: Math.min(...ys) - padY,
      maxY: Math.max(...ys) + padY,
    };
  }, [points]);

  const svgW = 680;
  const svgH = 340;
  const pad = 42;
  const toX = (x: number) =>
    pad + ((x - bounds.minX) / Math.max(1e-6, bounds.maxX - bounds.minX)) * (svgW - pad * 2);
  const toY = (y: number) =>
    svgH - pad - ((y - bounds.minY) / Math.max(1e-6, bounds.maxY - bounds.minY)) * (svgH - pad * 2);
  const rxEps = (eps / Math.max(1e-6, bounds.maxX - bounds.minX)) * (svgW - pad * 2);
  const ryEps = (eps / Math.max(1e-6, bounds.maxY - bounds.minY)) * (svgH - pad * 2);

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[var(--text)]">
              Clustering Playground: K-Means vs DBSCAN
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Dataset aktif: <strong className="text-[var(--text)]">{dataset.name}</strong> ({points.length} titik). Bandingkan metode pusat (K-Means) vs kepadatan (DBSCAN).
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setDatasetOpen(true)}>
            <Database className="h-4 w-4" aria-hidden="true" />
            Ganti / Upload Data
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('kmeans');
              setStepIdx(0);
              setIsPlaying(false);
            }}
            className={`min-h-[42px] rounded-[6px] border px-4 text-sm font-semibold cursor-pointer ${
              mode === 'kmeans'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-muted)]'
            }`}
          >
            K-Means (Centroid)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('dbscan');
              setIsPlaying(false);
            }}
            className={`min-h-[42px] rounded-[6px] border px-4 text-sm font-semibold cursor-pointer ${
              mode === 'dbscan'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-muted)]'
            }`}
          >
            DBSCAN (Kepadatan & Outlier)
          </button>
        </div>

        {mode === 'kmeans' ? (
          <div className="space-y-3">
            <label className="block max-w-xs space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">
                Jumlah Cluster (k): <span className="font-mono">{k}</span>
              </span>
              <input
                type="range"
                min="2"
                max={Math.max(2, Math.min(5, points.length))}
                step="1"
                value={k}
                onChange={(e) => {
                  setK(Number(e.target.value));
                  setStepIdx(0);
                  setIsPlaying(false);
                }}
                className="w-full accent-[var(--accent)]"
              />
            </label>
            {kmeansRes.error && <ErrorState message={kmeansRes.error} />}
            {kmeansRes.steps.length > 0 && (
              <StepController
                currentIndex={safeIdx}
                totalSteps={kmeansRes.steps.length}
                isPlaying={isPlaying}
                onChangeIndex={(i) => {
                  setIsPlaying(false);
                  setStepIdx(i);
                }}
                onTogglePlay={() => {
                  if (safeIdx >= kmeansRes.steps.length - 1) setStepIdx(0);
                  setIsPlaying((p) => !p);
                }}
                onReset={() => {
                  setStepIdx(0);
                  setIsPlaying(false);
                }}
                speedMs={speedMs}
                onChangeSpeed={setSpeedMs}
                label="Langkah"
              />
            )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">
                Radius eps: <span className="font-mono">{eps.toFixed(1)}</span>
              </span>
              <input
                type="range"
                min="0.4"
                max="3.5"
                step="0.1"
                value={eps}
                onChange={(e) => setEps(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">
                min_samples: <span className="font-mono">{minSamples}</span>
              </span>
              <input
                type="range"
                min="2"
                max="6"
                step="1"
                value={minSamples}
                onChange={(e) => setMinSamples(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </label>
            {dbscanRes.error && <ErrorState message={dbscanRes.error} />}
          </div>
        )}
      </div>

      <div className="card-surface space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {mode === 'kmeans' && kmSnap ? (
            <>
              <span className="font-semibold text-[var(--text)]">
                {kmeansRes.steps[safeIdx]?.title}
              </span>
              <span className="font-mono text-[var(--text-muted)]">
                Inertia (WCSS): {kmSnap.inertia.toFixed(2)}
              </span>
            </>
          ) : (
            <div className="flex flex-wrap gap-3 font-mono">
              <span className="text-[var(--viz-forward)]">Cluster: {dbscanRes.clusterCount}</span>
              <span className="text-[var(--text-muted)]">Core: {dbscanRes.coreCount}</span>
              <span className="text-[var(--viz-warn)]">Border: {dbscanRes.borderCount}</span>
              <span className="text-[var(--viz-backward)]">Noise/Outlier: {dbscanRes.noiseCount}</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="mx-auto h-auto w-full min-w-[460px] max-w-[780px] rounded-[6px] border border-[var(--border)] bg-[var(--bg)]"
            role="img"
            aria-label="Visualisasi clustering K-Means dan DBSCAN"
          >
            {/* DBSCAN eps circles around core points */}
            {mode === 'dbscan' &&
              points.map((p, idx) =>
                dbscanRes.pointTypes[idx] === 'core' ? (
                  <ellipse
                    key={`eps-${idx}`}
                    cx={toX(p.x)}
                    cy={toY(p.y)}
                    rx={rxEps}
                    ry={ryEps}
                    fill={CLUSTER_COLORS[dbscanRes.labels[idx] % CLUSTER_COLORS.length]}
                    fillOpacity="0.08"
                    stroke={CLUSTER_COLORS[dbscanRes.labels[idx] % CLUSTER_COLORS.length]}
                    strokeOpacity="0.28"
                    strokeDasharray="3 3"
                  />
                ) : null,
              )}

            {/* K-Means lines to centroids */}
            {mode === 'kmeans' &&
              kmSnap &&
              points.map((p, idx) => {
                const cIdx = kmSnap.assignments[idx] ?? 0;
                const c = kmSnap.centroids[cIdx];
                if (!c) return null;
                return (
                  <line
                    key={`kl-${idx}`}
                    x1={toX(p.x)}
                    y1={toY(p.y)}
                    x2={toX(c.x)}
                    y2={toY(c.y)}
                    stroke={CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length]}
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                  />
                );
              })}

            {/* Data points */}
            {points.map((p, idx) => {
              if (mode === 'kmeans' && kmSnap) {
                const cIdx = kmSnap.assignments[idx] ?? 0;
                return (
                  <circle
                    key={`pt-${idx}`}
                    cx={toX(p.x)}
                    cy={toY(p.y)}
                    r="8"
                    fill={CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length]}
                    stroke="var(--surface)"
                    strokeWidth="1.8"
                  />
                );
              }
              const lbl = dbscanRes.labels[idx];
              const isNoise = lbl === -1;
              return (
                <circle
                  key={`pt-${idx}`}
                  cx={toX(p.x)}
                  cy={toY(p.y)}
                  r={isNoise ? 8 : dbscanRes.pointTypes[idx] === 'core' ? 9 : 7}
                  fill={isNoise ? 'var(--surface)' : CLUSTER_COLORS[lbl % CLUSTER_COLORS.length]}
                  stroke={isNoise ? 'var(--viz-backward)' : 'var(--surface)'}
                  strokeWidth={isNoise ? 3 : 1.8}
                />
              );
            })}

            {/* K-Means centroids */}
            {mode === 'kmeans' &&
              kmSnap &&
              kmSnap.centroids.map((c, idx) => (
                <g key={`c-${idx}`} transform={`translate(${toX(c.x)}, ${toY(c.y)})`}>
                  <rect
                    x="-9"
                    y="-9"
                    width="18"
                    height="18"
                    rx="3"
                    fill={CLUSTER_COLORS[idx % CLUSTER_COLORS.length]}
                    stroke="var(--text)"
                    strokeWidth="2.5"
                  />
                </g>
              ))}
          </svg>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          {mode === 'kmeans'
            ? 'Kotak berbingkai tebal menunjukkan posisi Centroid aktif.'
            : 'Lingkaran putus-putus menampilkan radius eps pada Core Point; titik berlubang garis merah adalah Noise/Outlier.'}
        </p>
      </div>

      <DatasetManagerModal
        open={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        activeDataset={dataset}
        onSelectDataset={(ds) => {
          setDataset(ds);
          setStepIdx(0);
        }}
        compatibleTag="clustering"
      />
    </div>
  );
}
