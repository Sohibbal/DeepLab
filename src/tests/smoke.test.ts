import { describe, expect, it } from 'vitest';
import type { TraceStep } from '../core/algorithms/types';

describe('smoke', () => {
  it('supports TraceStep contract', () => {
    const step: TraceStep<{ value: number }> = {
      stepIndex: 0,
      title: 'Inisialisasi',
      explanation: 'Langkah awal simulasi',
      phase: 'info',
      state: { value: 1 },
    };
    expect(step.stepIndex).toBe(0);
    expect(step.state.value).toBe(1);
  });
});
