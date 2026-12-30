import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface StepControllerProps {
  currentIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  onChangeIndex: (index: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
  speedMs: number;
  onChangeSpeed: (ms: number) => void;
  label?: string;
}

export function StepController({
  currentIndex,
  totalSteps,
  isPlaying,
  onChangeIndex,
  onTogglePlay,
  onReset,
  speedMs,
  onChangeSpeed,
  label = 'Langkah',
}: StepControllerProps) {
  const maxIndex = Math.max(0, totalSteps - 1);
  const atStart = currentIndex <= 0;
  const atEnd = currentIndex >= maxIndex;

  return (
    <div className="panel-muted flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          aria-label="Langkah pertama"
          disabled={atStart}
          onClick={() => onChangeIndex(0)}
          className="tap-target px-2.5"
        >
          <SkipBack className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-label="Langkah sebelumnya"
          disabled={atStart}
          onClick={() => onChangeIndex(Math.max(0, currentIndex - 1))}
          className="tap-target px-2.5"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="primary"
          size="sm"
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
          onClick={onTogglePlay}
          disabled={totalSteps <= 1}
          className="min-h-[44px] px-3.5"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Jeda</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Putar</span>
            </>
          )}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-label="Langkah berikutnya"
          disabled={atEnd}
          onClick={() => onChangeIndex(Math.min(maxIndex, currentIndex + 1))}
          className="tap-target px-2.5"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-label="Langkah terakhir"
          disabled={atEnd}
          onClick={() => onChangeIndex(maxIndex)}
          className="tap-target px-2.5"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Reset"
          onClick={onReset}
          className="tap-target px-2.5"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-mono text-[var(--text)]">
          {label} {totalSteps === 0 ? 0 : currentIndex + 1} / {totalSteps}
        </span>
        <label className="flex items-center gap-2 text-[var(--text-muted)]">
          <span className="sr-only">Kecepatan pemutaran</span>
          <select
            value={speedMs}
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            className="min-h-[40px] rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm text-[var(--text)]"
          >
            <option value={1400}>Lambat (1.4s)</option>
            <option value={800}>Normal (0.8s)</option>
            <option value={350}>Cepat (0.35s)</option>
          </select>
        </label>
      </div>
    </div>
  );
}
