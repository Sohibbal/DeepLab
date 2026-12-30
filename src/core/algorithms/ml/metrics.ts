export interface ClassificationMetrics {
  total: number;
  accuracy: number;
  precision: number;
  recall: number;
  specificity: number;
  f1: number;
}

export function computeClassificationMetrics(
  tp: number,
  fp: number,
  fn: number,
  tn: number,
): ClassificationMetrics {
  const safeTp = Math.max(0, Math.round(tp));
  const safeFp = Math.max(0, Math.round(fp));
  const safeFn = Math.max(0, Math.round(fn));
  const safeTn = Math.max(0, Math.round(tn));
  const total = safeTp + safeFp + safeFn + safeTn;

  const accuracy = total > 0 ? (safeTp + safeTn) / total : 0;
  const precision = safeTp + safeFp > 0 ? safeTp / (safeTp + safeFp) : 0;
  const recall = safeTp + safeFn > 0 ? safeTp / (safeTp + safeFn) : 0;
  const specificity = safeTn + safeFp > 0 ? safeTn / (safeTn + safeFp) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { total, accuracy, precision, recall, specificity, f1 };
}
