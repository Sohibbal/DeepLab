import { useMemo, useState } from 'react';
import { computeClassificationMetrics } from '../../../core/algorithms/ml/metrics';

export function ConfusionMatrixSimulator() {
  const [tp, setTp] = useState(80);
  const [fp, setFp] = useState(20);
  const [fn, setFn] = useState(10);
  const [tn, setTn] = useState(90);

  const metrics = useMemo(
    () => computeClassificationMetrics(tp, fp, fn, tn),
    [tp, fp, fn, tn],
  );

  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-[var(--text)]">
            Kalkulator Confusion Matrix & Metrik Evaluasi
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Ubah angka TP, FP, FN, dan TN untuk melihat perubahan langsung pada Accuracy, Precision, Recall, Specificity, dan F1-Score.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="p-2" />
                <th className="border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 font-semibold text-[var(--text)]">
                  Prediksi Positif
                </th>
                <th className="border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 font-semibold text-[var(--text)]">
                  Prediksi Negatif
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 text-left font-semibold text-[var(--text)]">
                  Aktual Positif
                </th>
                <td className="border border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] p-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[var(--viz-forward)]">TP (True Positive)</span>
                    <input
                      type="number"
                      min="0"
                      value={tp}
                      onChange={(e) => setTp(Number(e.target.value) || 0)}
                      className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-base font-bold text-[var(--text)]"
                    />
                  </label>
                </td>
                <td className="border border-[var(--viz-backward)] bg-[var(--viz-backward-soft)] p-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[var(--viz-backward)]">FN (False Negative)</span>
                    <input
                      type="number"
                      min="0"
                      value={fn}
                      onChange={(e) => setFn(Number(e.target.value) || 0)}
                      className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-base font-bold text-[var(--text)]"
                    />
                  </label>
                </td>
              </tr>
              <tr>
                <th className="border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 text-left font-semibold text-[var(--text)]">
                  Aktual Negatif
                </th>
                <td className="border border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] p-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[var(--viz-warn)]">FP (False Positive)</span>
                    <input
                      type="number"
                      min="0"
                      value={fp}
                      onChange={(e) => setFp(Number(e.target.value) || 0)}
                      className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-base font-bold text-[var(--text)]"
                    />
                  </label>
                </td>
                <td className="border border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] p-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[var(--viz-forward)]">TN (True Negative)</span>
                    <input
                      type="number"
                      min="0"
                      value={tn}
                      onChange={(e) => setTn(Number(e.target.value) || 0)}
                      className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-base font-bold text-[var(--text)]"
                    />
                  </label>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-3 font-mono sm:grid-cols-5">
          {[
            { label: 'Accuracy', value: pct(metrics.accuracy) },
            { label: 'Precision', value: pct(metrics.precision) },
            { label: 'Recall', value: pct(metrics.recall) },
            { label: 'Specificity', value: pct(metrics.specificity) },
            { label: 'F1-Score', value: pct(metrics.f1) },
          ].map((item) => (
            <div key={item.label} className="panel-muted p-3 text-center">
              <div className="text-xs text-[var(--text-muted)]">{item.label}</div>
              <div className="mt-1 text-lg font-bold text-[var(--text)]">{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
