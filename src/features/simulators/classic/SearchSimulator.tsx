import { useEffect, useMemo, useState } from 'react';
import {
  CAMPUS_GRAPH,
  runSearchAlgorithm,
  type SearchAlgorithmId,
} from '../../../core/algorithms/classic/search';
import { MathFormula } from '../../../components/math/MathFormula';
import { StepController } from '../../../components/math/StepController';
import { ErrorState } from '../../../components/ui/States';

const ALGOS: { id: SearchAlgorithmId; label: string; desc: string }[] = [
  { id: 'bfs', label: 'BFS (Queue)', desc: 'Melebar per level; optimal untuk bobot seragam.' },
  { id: 'dfs', label: 'DFS (Stack)', desc: 'Menyelam ke cabang terdalam lebih dulu.' },
  { id: 'ucs', label: 'UCS (Cost g)', desc: 'Selalu ekspansi biaya akumulatif g(n) terkecil.' },
  { id: 'gbfs', label: 'Greedy BFS (h)', desc: 'Mengutamakan perkiraan jarak heuristik h(n) terkecil.' },
  { id: 'astar', label: 'A* (g + h)', desc: 'Optimal bila heuristik h(n) admissible.' },
];

export function SearchSimulator() {
  const [algorithm, setAlgorithm] = useState<SearchAlgorithmId>('astar');
  const [startId, setStartId] = useState('Gerbang');
  const [goalId, setGoalId] = useState('LabAI');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(800);

  const result = useMemo(
    () => runSearchAlgorithm(CAMPUS_GRAPH, startId, goalId, algorithm),
    [startId, goalId, algorithm],
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, result.steps.length - 1));
  const current = result.steps[safeIdx];
  const snap = current?.state;

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= result.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setStepIdx((i) => Math.min(result.steps.length - 1, i + 1)),
      speedMs,
    );
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, result.steps.length, speedMs]);

  const nodeMap = useMemo(() => new Map(CAMPUS_GRAPH.nodes.map((n) => [n.id, n])), []);

  const isEdgeInPath = (from: string, to: string, path: string[]) => {
    for (let i = 0; i < path.length - 1; i++) {
      if ((path[i] === from && path[i + 1] === to) || (path[i] === to && path[i + 1] === from)) {
        return true;
      }
    }
    return false;
  };

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div>
          <h2 className="text-xl font-bold text-[var(--text)]">
            Visualisasi Pencarian Graph (BFS, DFS, UCS, Greedy BFS, A*)
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Studi kasus rute kampus menuju Lab AI. Bandingkan isi frontier (open list) dan visited set (closed list) tiap strategi.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Algoritma</span>
            <select
              value={algorithm}
              onChange={(e) => {
                setAlgorithm(e.target.value as SearchAlgorithmId);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {ALGOS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Node Awal</span>
            <select
              value={startId}
              onChange={(e) => {
                setStartId(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {CAMPUS_GRAPH.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Node Tujuan</span>
            <select
              value={goalId}
              onChange={(e) => {
                setGoalId(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {CAMPUS_GRAPH.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="text-sm text-[var(--text-muted)]">
          {ALGOS.find((a) => a.id === algorithm)?.desc}
        </p>

        {result.error && <ErrorState message={result.error} />}

        {result.steps.length > 0 && (
          <StepController
            currentIndex={safeIdx}
            totalSteps={result.steps.length}
            isPlaying={isPlaying}
            onChangeIndex={(i) => {
              setIsPlaying(false);
              setStepIdx(i);
            }}
            onTogglePlay={() => {
              if (safeIdx >= result.steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            onReset={() => {
              setStepIdx(0);
              setIsPlaying(false);
            }}
            speedMs={speedMs}
            onChangeSpeed={setSpeedMs}
          />
        )}
      </div>

      {snap && current && (
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className="card-surface p-4">
            <div className="mb-3 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" /> Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-warn)]" /> Frontier
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)]" /> Visited
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-forward)]" /> Jalur Akhir
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 600 320"
                className="h-auto w-full min-w-[440px]"
                role="img"
                aria-label="Graph ruang masalah kampus"
              >
                {CAMPUS_GRAPH.edges.map((e) => {
                  const a = nodeMap.get(e.from)!;
                  const b = nodeMap.get(e.to)!;
                  const x1 = a.x * 5.6 + 20;
                  const y1 = a.y * 2.8 + 20;
                  const x2 = b.x * 5.6 + 20;
                  const y2 = b.y * 2.8 + 20;
                  const inFinal = isEdgeInPath(e.from, e.to, snap.finalPath);
                  const inActive = isEdgeInPath(e.from, e.to, snap.activePath);

                  return (
                    <g key={`${e.from}-${e.to}`}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={
                          inFinal
                            ? 'var(--viz-forward)'
                            : inActive
                              ? 'var(--accent)'
                              : 'var(--border)'
                        }
                        strokeWidth={inFinal ? 4 : inActive ? 3 : 2}
                      />
                      <rect
                        x={(x1 + x2) / 2 - 12}
                        y={(y1 + y2) / 2 - 10}
                        width="24"
                        height="18"
                        rx="4"
                        fill="var(--surface)"
                        stroke="var(--border)"
                      />
                      <text
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 + 3}
                        textAnchor="middle"
                        fontSize="11"
                        fontFamily="var(--font-mono)"
                        fill="var(--text)"
                      >
                        {e.cost}
                      </text>
                    </g>
                  );
                })}

                {CAMPUS_GRAPH.nodes.map((n) => {
                  const cx = n.x * 5.6 + 20;
                  const cy = n.y * 2.8 + 20;
                  const isCurrent = snap.currentId === n.id;
                  const inFinal = snap.finalPath.includes(n.id);
                  const isFrontier = snap.frontier.some((f) => f.id === n.id);
                  const isVisited = snap.visited.includes(n.id);

                  const fill = inFinal
                    ? 'var(--viz-forward-soft)'
                    : isCurrent
                      ? 'var(--accent-soft)'
                      : isFrontier
                        ? 'var(--viz-warn-soft)'
                        : isVisited
                          ? 'var(--surface-muted)'
                          : 'var(--surface)';

                  const stroke = inFinal
                    ? 'var(--viz-forward)'
                    : isCurrent
                      ? 'var(--accent)'
                      : isFrontier
                        ? 'var(--viz-warn)'
                        : 'var(--border)';

                  return (
                    <g key={n.id}>
                      <circle cx={cx} cy={cy} r={24} fill={fill} stroke={stroke} strokeWidth={isCurrent || inFinal ? 3 : 2} />
                      <text x={cx} y={cy - 1} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text)">
                        {n.label}
                      </text>
                      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fill="var(--text-muted)">
                        h={n.h}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="card-surface space-y-4 p-5">
            <h3 className="text-lg font-bold text-[var(--text)]">{current.title}</h3>
            <p className="text-sm text-[var(--text)]">{current.explanation}</p>
            {current.formulaLatex && (
              <div className="panel-muted px-3 py-2">
                <MathFormula latex={current.formulaLatex} display />
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Frontier / Open List ({snap.frontier.length})
              </p>
              {snap.frontier.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">(Kosong)</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {snap.frontier.map((item, idx) => (
                    <span
                      key={`${item.id}-${idx}`}
                      className="rounded-[4px] border border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                    >
                      {item.id} (g={item.g}, h={item.h}, f={item.f})
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Visited / Closed List ({snap.visited.length})
              </p>
              <p className="font-mono text-xs text-[var(--text)]">
                {snap.visited.length > 0 ? snap.visited.join(' → ') : '(Belum ada)'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
