import { useEffect, useRef, useState } from 'react';

const CELL_SIZE = 36;
const SNAKE_LENGTH = 5;
const TICK_MS = 160;
const TAIL_OPACITIES = [0.85, 0.62, 0.42, 0.25, 0.12];

type Cell = { col: number; row: number };
type Dir = { dc: number; dr: number };

const DIRS: Dir[] = [
  { dc: 1, dr: 0 },
  { dc: -1, dr: 0 },
  { dc: 0, dr: 1 },
  { dc: 0, dr: -1 },
];

interface SnakeState {
  segments: Cell[];
  dir: Dir;
}

function makeInitialSnake(startCol: number, startRow: number, dir: Dir): SnakeState {
  const segments: Cell[] = [];
  for (let i = 0; i < SNAKE_LENGTH; i += 1) {
    segments.push({
      col: Math.max(0, startCol - dir.dc * i),
      row: Math.max(0, startRow - dir.dr * i),
    });
  }
  return { segments, dir };
}

function stepSnake(state: SnakeState, maxCols: number, maxRows: number): SnakeState {
  const head = state.segments[0];

  // Hindari berbalik 180 derajat langsung
  const validDirs = DIRS.filter((d) => {
    if (d.dc === -state.dir.dc && d.dr === -state.dir.dr) return false;
    const nc = head.col + d.dc;
    const nr = head.row + d.dr;
    return nc >= 0 && nc < maxCols && nr >= 0 && nr < maxRows;
  });

  // Jika buntu di sudut, izinkan arah mana pun yang berada dalam batas grid
  const fallbackDirs = DIRS.filter((d) => {
    const nc = head.col + d.dc;
    const nr = head.row + d.dr;
    return nc >= 0 && nc < maxCols && nr >= 0 && nr < maxRows;
  });

  const choices = validDirs.length > 0 ? validDirs : fallbackDirs;
  if (choices.length === 0) return state;

  // 65% lanjut lurus, 35% belok acak agar terlihat mengalir seperti ular
  const canContinue = choices.some((d) => d.dc === state.dir.dc && d.dr === state.dir.dr);
  let nextDir: Dir;
  if (canContinue && Math.random() < 0.62) {
    nextDir = state.dir;
  } else {
    nextDir = choices[Math.floor(Math.random() * choices.length)];
  }

  const nextHead: Cell = {
    col: head.col + nextDir.dc,
    row: head.row + nextDir.dr,
  };

  return {
    dir: nextDir,
    segments: [nextHead, ...state.segments.slice(0, SNAKE_LENGTH - 1)],
  };
}

export function GridSnakeLayer() {
  const layerRef = useRef<HTMLDivElement>(null);
  const boundsRef = useRef({ cols: 30, rows: 18 });
  const [snakes, setSnakes] = useState<SnakeState[]>(() => [
    makeInitialSnake(4, 3, { dc: 1, dr: 0 }),
    makeInitialSnake(24, 12, { dc: -1, dr: 0 }),
  ]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateBounds = () => {
      const el = layerRef.current;
      if (!el) return;
      const cols = Math.max(8, Math.floor(el.clientWidth / CELL_SIZE));
      const rows = Math.max(8, Math.floor(el.clientHeight / CELL_SIZE));
      boundsRef.current = { cols, rows };
    };

    updateBounds();
    window.addEventListener('resize', updateBounds);

    if (prefersReduced) {
      return () => {
        window.removeEventListener('resize', updateBounds);
      };
    }

    const timer = window.setInterval(() => {
      updateBounds();
      const { cols, rows } = boundsRef.current;
      setSnakes((prev) => prev.map((s) => stepSnake(s, cols, rows)));
    }, TICK_MS);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', updateBounds);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {snakes.map((snake, sIdx) =>
        snake.segments.map((seg, idx) => (
          <span
            key={`${sIdx}-${idx}`}
            className="absolute left-0 top-0"
            style={{
              width: `${CELL_SIZE}px`,
              height: `${CELL_SIZE}px`,
              transform: `translate3d(${seg.col * CELL_SIZE}px, ${seg.row * CELL_SIZE}px, 0)`,
              backgroundColor: 'var(--accent)',
              opacity: TAIL_OPACITIES[idx] ?? 0.1,
              transition: 'opacity 120ms linear',
            }}
          />
        )),
      )}
    </div>
  );
}
