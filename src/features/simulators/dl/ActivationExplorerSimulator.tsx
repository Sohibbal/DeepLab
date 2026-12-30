import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ACTIVATION_LABELS,
  activationLatex,
  runActivation,
  runActivationDerivative,
  sampleActivationCurve,
  type ActivationId,
} from '../../../core/algorithms/dl/activations';
import { MathFormula } from '../../../components/math/MathFormula';

export function ActivationExplorerSimulator() {
  const [fn, setFn] = useState<ActivationId>('sigmoid');
  const [zVal, setZVal] = useState(0);

  const data = useMemo(() => sampleActivationCurve(fn, -6, 6, 0.25), [fn]);
  const fx = runActivation(fn, zVal);
  const dfx = runActivationDerivative(fn, zVal);
  const isSaturated = Math.abs(dfx) < 0.05;

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-[var(--text)]">
            Activation & Derivative Explorer
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Geser nilai input z untuk membandingkan nilai aktivasi f(z) dan turunannya f'(z) saat Backpropagation.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Fungsi Aktivasi</span>
            <select
              value={fn}
              onChange={(e) => setFn(e.target.value as ActivationId)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {(Object.keys(ACTIVATION_LABELS) as ActivationId[]).map((id) => (
                <option key={id} value={id}>
                  {ACTIVATION_LABELS[id]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Nilai Input z</span>
              <span className="font-mono">{zVal.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="-6"
              max="6"
              step="0.25"
              value={zVal}
              onChange={(e) => setZVal(Number(e.target.value))}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="grid gap-3 font-mono sm:grid-cols-3">
          <div className="panel-muted p-3">
            <div className="text-xs text-[var(--text-muted)]">Rumus</div>
            <div className="mt-1 overflow-x-auto text-sm">
              <MathFormula latex={activationLatex(fn)} />
            </div>
          </div>
          <div className="panel-muted p-3">
            <div className="text-xs text-[var(--text-muted)]">Nilai f({zVal.toFixed(2)})</div>
            <div className="mt-1 text-xl font-bold text-[var(--viz-forward)]">{fx.toFixed(4)}</div>
          </div>
          <div className="panel-muted p-3">
            <div className="text-xs text-[var(--text-muted)]">Turunan f'({zVal.toFixed(2)})</div>
            <div
              className={`mt-1 text-xl font-bold ${
                isSaturated ? 'text-[var(--viz-backward)]' : 'text-[var(--accent)]'
              }`}
            >
              {dfx.toFixed(4)}
            </div>
          </div>
        </div>

        {isSaturated && (
          <p className="rounded-[6px] border border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] px-3.5 py-2 text-sm text-[var(--text)]">
            <strong>Perhatian gradien lemah:</strong> Nilai turunan sangat dekat nol ({dfx.toFixed(4)}). Pada jaringan dalam, kondisi ini memicu <em>vanishing gradient</em> atau <em>dead neuron</em>.
          </p>
        )}
      </div>

      <div className="card-surface space-y-2 p-5">
        <h4 className="font-semibold text-[var(--text)]">
          Kurva f(z) dan Turunan f'(z)
        </h4>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="z" type="number" domain={[-6, 6]} stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              />
              <Legend />
              <ReferenceLine x={zVal} stroke="var(--accent)" strokeWidth={2} strokeDasharray="4 4" />
              <ReferenceLine y={0} stroke="var(--border)" />
              <Line
                type="monotone"
                dataKey="fx"
                name="f(z) Aktivasi"
                stroke="var(--viz-forward)"
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="dfx"
                name="f'(z) Turunan"
                stroke="var(--viz-backward)"
                strokeWidth={2.2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
