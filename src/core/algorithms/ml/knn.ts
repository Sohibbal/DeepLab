export type DistanceMetric = 'euclidean' | 'manhattan';

export interface LabeledPoint {
  x: number;
  y: number;
  label: string;
}

export interface NeighborDistance {
  index: number;
  x: number;
  y: number;
  label: string;
  distance: number;
}

export interface KnnResult {
  neighbors: NeighborDistance[];
  allDistances: NeighborDistance[];
  votes: { label: string; count: number }[];
  predictedLabel: string | null;
  error?: string;
}

export function computeDistance(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  metric: DistanceMetric,
): number {
  if (metric === 'manhattan') {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
  }
  return Math.hypot(x1 - x2, y1 - y2);
}

export function runKnnClassify(
  points: LabeledPoint[],
  queryX: number,
  queryY: number,
  k: number,
  metric: DistanceMetric,
): KnnResult {
  if (points.length === 0) {
    return {
      neighbors: [],
      allDistances: [],
      votes: [],
      predictedLabel: null,
      error: 'Dataset kosong. Tambahkan minimal 1 titik berlabel.',
    };
  }
  if (!Number.isInteger(k) || k < 1) {
    return {
      neighbors: [],
      allDistances: [],
      votes: [],
      predictedLabel: null,
      error: 'Nilai k harus berupa bilangan bulat >= 1.',
    };
  }
  if (k > points.length) {
    return {
      neighbors: [],
      allDistances: [],
      votes: [],
      predictedLabel: null,
      error: `Nilai k (${k}) tidak boleh melebihi jumlah data (${points.length}).`,
    };
  }

  const allDistances: NeighborDistance[] = points
    .map((p, index) => ({
      index,
      x: p.x,
      y: p.y,
      label: p.label,
      distance: computeDistance(queryX, queryY, p.x, p.y, metric),
    }))
    .sort((a, b) => a.distance - b.distance);

  const neighbors = allDistances.slice(0, k);
  const voteMap = new Map<string, number>();
  for (const nb of neighbors) {
    voteMap.set(nb.label, (voteMap.get(nb.label) ?? 0) + 1);
  }

  const votes = Array.from(voteMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return {
    neighbors,
    allDistances,
    votes,
    predictedLabel: votes[0]?.label ?? null,
  };
}
