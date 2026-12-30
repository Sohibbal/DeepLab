export type AlgorithmPhase = 'forward' | 'loss' | 'backward' | 'update' | 'info';

export interface TraceStep<TState> {
  stepIndex: number;
  title: string;
  formulaLatex?: string;
  explanation: string;
  phase?: AlgorithmPhase;
  state: TState;
}
