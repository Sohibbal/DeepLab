import type { TraceStep } from '../types';

export type SearchAlgorithmId = 'bfs' | 'dfs' | 'ucs' | 'gbfs' | 'astar';

export interface GraphNode {
  id: string;
  label: string;
  x: number; // 0..100 koordinat SVG
  y: number;
  h: number; // heuristik ke LabAI
}

export interface GraphEdge {
  from: string;
  to: string;
  cost: number;
}

export interface SearchGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface FrontierItem {
  id: string;
  g: number;
  h: number;
  f: number;
  path: string[];
}

export interface SearchSnapshot {
  currentId: string | null;
  frontier: FrontierItem[];
  visited: string[];
  activePath: string[];
  finalPath: string[];
}

export interface SearchResult {
  algorithm: SearchAlgorithmId;
  steps: TraceStep<SearchSnapshot>[];
  found: boolean;
  finalPath: string[];
  totalCost: number | null;
  error?: string;
}

export const CAMPUS_GRAPH: SearchGraph = {
  nodes: [
    { id: 'Gerbang', label: 'Gerbang', x: 10, y: 50, h: 12 },
    { id: 'Rektorat', label: 'Rektorat', x: 30, y: 22, h: 9 },
    { id: 'Kantin', label: 'Kantin', x: 30, y: 78, h: 10 },
    { id: 'Perpus', label: 'Perpus', x: 54, y: 20, h: 6 },
    { id: 'KelasA', label: 'Kelas A', x: 52, y: 52, h: 5 },
    { id: 'Auditorium', label: 'Auditorium', x: 58, y: 82, h: 7 },
    { id: 'Server', label: 'R. Server', x: 76, y: 34, h: 3 },
    { id: 'LabAI', label: 'Lab AI', x: 90, y: 56, h: 0 },
  ],
  edges: [
    { from: 'Gerbang', to: 'Rektorat', cost: 4 },
    { from: 'Gerbang', to: 'Kantin', cost: 3 },
    { from: 'Rektorat', to: 'Perpus', cost: 3 },
    { from: 'Rektorat', to: 'KelasA', cost: 4 },
    { from: 'Kantin', to: 'KelasA', cost: 5 },
    { from: 'Kantin', to: 'Auditorium', cost: 4 },
    { from: 'Perpus', to: 'Server', cost: 4 },
    { from: 'KelasA', to: 'Server', cost: 3 },
    { from: 'KelasA', to: 'LabAI', cost: 8 },
    { from: 'Auditorium', to: 'LabAI', cost: 7 },
    { from: 'Server', to: 'LabAI', cost: 3 },
  ],
};

function getNeighbors(graph: SearchGraph, nodeId: string): { id: string; cost: number }[] {
  const out: { id: string; cost: number }[] = [];
  for (const e of graph.edges) {
    if (e.from === nodeId) out.push({ id: e.to, cost: e.cost });
    else if (e.to === nodeId) out.push({ id: e.from, cost: e.cost });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

export function runSearchAlgorithm(
  graph: SearchGraph,
  startId: string,
  goalId: string,
  algorithm: SearchAlgorithmId,
): SearchResult {
  if ((algorithm === 'ucs' || algorithm === 'astar') && graph.edges.some((e) => e.cost < 0)) {
    return {
      algorithm,
      steps: [],
      found: false,
      finalPath: [],
      totalCost: null,
      error: `Algoritma ${algorithm.toUpperCase()} tidak mendukung bobot edge negatif. Gunakan bobot >= 0.`,
    };
  }

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  if (!nodeMap.has(startId) || !nodeMap.has(goalId)) {
    return {
      algorithm,
      steps: [],
      found: false,
      finalPath: [],
      totalCost: null,
      error: 'Node awal atau node tujuan tidak ditemukan pada graph.',
    };
  }

  const hOf = (id: string) => nodeMap.get(id)?.h ?? 0;
  const startItem: FrontierItem = {
    id: startId,
    g: 0,
    h: hOf(startId),
    f: algorithm === 'gbfs' ? hOf(startId) : algorithm === 'astar' ? hOf(startId) : 0,
    path: [startId],
  };

  const frontier: FrontierItem[] = [startItem];
  const visited: string[] = [];
  const visitedSet = new Set<string>();
  const steps: TraceStep<SearchSnapshot>[] = [];

  steps.push({
    stepIndex: 0,
    title: 'Inisialisasi Frontier',
    phase: 'info',
    explanation: `Masukkan node awal ${startId} ke dalam frontier.`,
    state: {
      currentId: null,
      frontier: [...frontier],
      visited: [],
      activePath: [startId],
      finalPath: [],
    },
  });

  let guard = 0;
  while (frontier.length > 0 && guard < 200) {
    guard++;

    let current: FrontierItem;
    if (algorithm === 'bfs') {
      current = frontier.shift()!;
    } else if (algorithm === 'dfs') {
      current = frontier.pop()!;
    } else {
      frontier.sort((a, b) => {
        const keyA = algorithm === 'ucs' ? a.g : algorithm === 'gbfs' ? a.h : a.f;
        const keyB = algorithm === 'ucs' ? b.g : algorithm === 'gbfs' ? b.h : b.f;
        return keyA - keyB || a.id.localeCompare(b.id);
      });
      current = frontier.shift()!;
    }

    if (visitedSet.has(current.id)) continue;

    visitedSet.add(current.id);
    visited.push(current.id);

    if (current.id === goalId) {
      steps.push({
        stepIndex: steps.length,
        title: `Tujuan Ditemukan: ${goalId}`,
        phase: 'forward',
        formulaLatex: `\\text{Total Biaya } g(${goalId}) = ${current.g}`,
        explanation: `Jalur akhir ditemukan: ${current.path.join(' -> ')} dengan biaya ${current.g}.`,
        state: {
          currentId: current.id,
          frontier: [...frontier],
          visited: [...visited],
          activePath: [...current.path],
          finalPath: [...current.path],
        },
      });
      return {
        algorithm,
        steps,
        found: true,
        finalPath: current.path,
        totalCost: current.g,
      };
    }

    const neighbors = getNeighbors(graph, current.id);
    const added: string[] = [];
    for (const nb of neighbors) {
      if (visitedSet.has(nb.id)) continue;
      if ((algorithm === 'bfs' || algorithm === 'dfs') && frontier.some((x) => x.id === nb.id)) {
        continue;
      }
      const g = current.g + nb.cost;
      const h = hOf(nb.id);
      const f = algorithm === 'gbfs' ? h : algorithm === 'ucs' ? g : g + h;
      frontier.push({
        id: nb.id,
        g,
        h,
        f,
        path: [...current.path, nb.id],
      });
      added.push(`${nb.id} (g=${g}, h=${h})`);
    }

    steps.push({
      stepIndex: steps.length,
      title: `Ekspansi ${current.id}`,
      phase: 'info',
      formulaLatex:
        algorithm === 'astar'
          ? `f(${current.id}) = g(${current.g}) + h(${current.h}) = ${current.f}`
          : algorithm === 'ucs'
            ? `g(${current.id}) = ${current.g}`
            : algorithm === 'gbfs'
              ? `h(${current.id}) = ${current.h}`
              : undefined,
      explanation:
        added.length > 0
          ? `Mengunjungi ${current.id}. Menambahkan tetangga ke frontier: ${added.join(', ')}.`
          : `Mengunjungi ${current.id}. Tidak ada tetangga baru yang ditambahkan.`,
      state: {
        currentId: current.id,
        frontier: [...frontier],
        visited: [...visited],
        activePath: [...current.path],
        finalPath: [],
      },
    });
  }

  steps.push({
    stepIndex: steps.length,
    title: 'Jalur Tidak Ditemukan',
    phase: 'loss',
    explanation: `Frontier kosong sebelum mencapai ${goalId}. Tidak ada jalur penghubung yang tersedia.`,
    state: {
      currentId: null,
      frontier: [],
      visited: [...visited],
      activePath: [],
      finalPath: [],
    },
  });

  return {
    algorithm,
    steps,
    found: false,
    finalPath: [],
    totalCost: null,
  };
}
