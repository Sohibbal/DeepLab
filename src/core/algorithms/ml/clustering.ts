import type { TraceStep } from '../types';

export interface Point2D {
  x: number;
  y: number;
}

export interface KMeansSnapshot {
  iteration: number;
  centroids: Point2D[];
  assignments: number[];
  inertia: number;
}

export interface KMeansResult {
  steps: TraceStep<KMeansSnapshot>[];
  clusterCount: number;
  finalInertia: number;
  converged: boolean;
  error?: string;
}

function sqDist(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function computeInertia(points: Point2D[], centroids: Point2D[], assignments: number[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const c = centroids[assignments[i]];
    if (c) sum += sqDist(points[i], c);
  }
  return sum;
}

// Inisialisasi deterministik tersebar (farthest-first) agar hasil demo di kelas selalu konsisten
function initCentroids(points: Point2D[], k: number): Point2D[] {
  const centroids: Point2D[] = [{ ...points[0] }];
  while (centroids.length < k) {
    let bestIdx = 0;
    let bestDist = -1;
    for (let i = 0; i < points.length; i++) {
      const minD = Math.min(...centroids.map((c) => sqDist(points[i], c)));
      if (minD > bestDist) {
        bestDist = minD;
        bestIdx = i;
      }
    }
    centroids.push({ ...points[bestIdx] });
  }
  return centroids;
}

export function runKMeansTrace(
  points: Point2D[],
  k: number,
  maxIterations = 12,
): KMeansResult {
  if (points.length < 2) {
    return {
      steps: [],
      clusterCount: 0,
      finalInertia: 0,
      converged: false,
      error: 'Minimal dibutuhkan 2 titik data untuk clustering K-Means.',
    };
  }
  if (!Number.isInteger(k) || k < 1 || k > points.length) {
    return {
      steps: [],
      clusterCount: 0,
      finalInertia: 0,
      converged: false,
      error: `Nilai k harus di antara 1 dan ${points.length}.`,
    };
  }

  let centroids = initCentroids(points, k);
  let assignments = new Array(points.length).fill(0);
  let converged = false;
  const steps: TraceStep<KMeansSnapshot>[] = [];

  for (let iter = 1; iter <= maxIterations; iter++) {
    const nextAssignments = points.map((p) => {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const d = sqDist(p, centroids[c]);
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      return bestC;
    });

    const inertiaAssign = computeInertia(points, centroids, nextAssignments);
    steps.push({
      stepIndex: steps.length,
      title: `Iterasi ${iter}: Assign ke Centroid Terdekat`,
      phase: 'forward',
      formulaLatex: `\\text{WCSS / Inertia} = ${inertiaAssign.toFixed(2)}`,
      explanation: 'Setiap titik dipetakan ke centroid dengan jarak kuadrat terkecil.',
      state: {
        iteration: iter,
        centroids: centroids.map((c) => ({ ...c })),
        assignments: [...nextAssignments],
        inertia: inertiaAssign,
      },
    });

    const nextCentroids: Point2D[] = centroids.map((c, idx) => {
      const members = points.filter((_, i) => nextAssignments[i] === idx);
      if (members.length === 0) return { ...c };
      const mx = members.reduce((s, p) => s + p.x, 0) / members.length;
      const my = members.reduce((s, p) => s + p.y, 0) / members.length;
      return { x: mx, y: my };
    });

    const changed = nextAssignments.some((val, i) => val !== assignments[i]);
    assignments = nextAssignments;
    centroids = nextCentroids;

    const inertiaUpdate = computeInertia(points, centroids, assignments);
    steps.push({
      stepIndex: steps.length,
      title: `Iterasi ${iter}: Perbarui Posisi Centroid`,
      phase: 'update',
      formulaLatex: `\\text{WCSS / Inertia} = ${inertiaUpdate.toFixed(2)}`,
      explanation: 'Posisi setiap centroid dipindahkan ke rata-rata koordinat seluruh anggota clusternya.',
      state: {
        iteration: iter,
        centroids: centroids.map((c) => ({ ...c })),
        assignments: [...assignments],
        inertia: inertiaUpdate,
      },
    });

    if (!changed && iter > 1) {
      converged = true;
      break;
    }
  }

  const last = steps[steps.length - 1].state;
  return {
    steps,
    clusterCount: k,
    finalInertia: last.inertia,
    converged,
  };
}

export type DbscanPointType = 'core' | 'border' | 'noise';

export interface DbscanResult {
  labels: number[]; // -1 berarti noise
  pointTypes: DbscanPointType[];
  clusterCount: number;
  coreCount: number;
  borderCount: number;
  noiseCount: number;
  error?: string;
}

export function runDbscan(
  points: Point2D[],
  eps: number,
  minSamples: number,
): DbscanResult {
  if (points.length === 0) {
    return {
      labels: [],
      pointTypes: [],
      clusterCount: 0,
      coreCount: 0,
      borderCount: 0,
      noiseCount: 0,
      error: 'Dataset kosong.',
    };
  }
  if (!Number.isFinite(eps) || eps <= 0) {
    return {
      labels: [],
      pointTypes: [],
      clusterCount: 0,
      coreCount: 0,
      borderCount: 0,
      noiseCount: 0,
      error: 'Radius eps harus lebih besar dari 0.',
    };
  }

  const n = points.length;
  const neighborsOf: number[][] = points.map((p, i) => {
    const nb: number[] = [];
    for (let j = 0; j < n; j++) {
      if (Math.hypot(p.x - points[j].x, p.y - points[j].y) <= eps) {
        nb.push(j);
      }
    }
    return nb.length > 0 ? nb : [i];
  });

  const isCore = neighborsOf.map((nb) => nb.length >= minSamples);
  const labels = new Array<number>(n).fill(-2); // -2 = belum dikunjungi, -1 = noise
  let clusterId = 0;

  for (let i = 0; i < n; i++) {
    if (labels[i] !== -2) continue;
    if (!isCore[i]) {
      labels[i] = -1;
      continue;
    }

    const queue = [...neighborsOf[i]];
    labels[i] = clusterId;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (labels[curr] === -1) {
        labels[curr] = clusterId; // border point
      }
      if (labels[curr] !== -2) continue;
      labels[curr] = clusterId;
      if (isCore[curr]) {
        for (const nextNb of neighborsOf[curr]) {
          if (labels[nextNb] === -2 || labels[nextNb] === -1) {
            queue.push(nextNb);
          }
        }
      }
    }

    clusterId++;
  }

  const pointTypes: DbscanPointType[] = labels.map((lbl, i) => {
    if (lbl === -1) return 'noise';
    return isCore[i] ? 'core' : 'border';
  });

  return {
    labels,
    pointTypes,
    clusterCount: clusterId,
    coreCount: pointTypes.filter((t) => t === 'core').length,
    borderCount: pointTypes.filter((t) => t === 'border').length,
    noiseCount: pointTypes.filter((t) => t === 'noise').length,
  };
}
