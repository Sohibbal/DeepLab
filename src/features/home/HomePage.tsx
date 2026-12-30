import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Grid2x2,
  Layers,
  Network,
  Search,
} from 'lucide-react';
import { ALL_GLOSSARY, MENU_LIST } from '../../content';
import { useApp } from '../../app/AppContext';

type ShowcaseKey = 'persiapan' | 'glosarium' | 'klasik' | 'mldl' | 'genai';

interface ShowcaseStep {
  key: ShowcaseKey;
  label: string;
  tag: string;
  title: string;
  description: string;
  to: string;
  ctaLabel: string;
}

const SHOWCASE_STEPS: ShowcaseStep[] = [
  {
    key: 'persiapan',
    label: 'Persiapan Belajar',
    tag: 'Tahap 1',
    title: 'Siapkan Fondasi & Lingkungan Praktikum',
    description:
      'Setiap modul dimulai dengan daftar prasyarat matematika, software, library Python, serta kebutuhan hardware yang realistis.',
    to: '/ai-klasik?tab=persiapan',
    ctaLabel: 'Buka persiapan belajar',
  },
  {
    key: 'glosarium',
    label: 'Glosarium (A-Z)',
    tag: 'Tahap 2',
    title: 'Kenali Istilah Sebelum Masuk ke Rumus',
    description:
      'Daftar istilah per modul tersusun rapi satu baris satu istilah sesuai abjad agar mudah dibaca mahasiswa di proyektor maupun ponsel.',
    to: '/ai-klasik?tab=glosarium',
    ctaLabel: 'Lihat glosarium A-Z',
  },
  {
    key: 'klasik',
    label: 'AI Klasik (Silabus)',
    tag: 'TIS31233',
    title: 'Ruang Masalah, Pencarian, Fuzzy, & JST',
    description:
      'Visualisasi BFS, DFS, UCS, Greedy BFS, A*, sistem fuzzy Mamdani, dan Perceptron klasik sesuai Silabus AI TI-2025.',
    to: '/ai-klasik?tab=simulator&sim=search',
    ctaLabel: 'Buka pencarian A*',
  },
  {
    key: 'mldl',
    label: 'Machine & Deep Learning',
    tag: 'Inti Modern',
    title: 'Forward Pass, Backpropagation, & Optimizer',
    description:
      'Pecah perhitungan Chain Rule neuron per neuron, bandingkan SGD/Momentum/Adam, dan uji Linear Regression dengan data CSV/JSON/Excel.',
    to: '/deep-learning?tab=simulator&sim=backprop',
    ctaLabel: 'Buka simulator Backprop',
  },
  {
    key: 'genai',
    label: 'Generative AI',
    tag: 'Transformer',
    title: 'Tokenisasi, Self-Attention (Q, K, V), & RAG',
    description:
      'Pelajari cara kerja LLM modern dari token embedding, scaled dot-product attention, causal mask, hingga strategi sampling.',
    to: '/generative-ai?tab=simulator&sim=self-attention',
    ctaLabel: 'Buka simulator Self-Attention',
  },
];

function ShowcaseVisual({ activeKey }: { activeKey: ShowcaseKey }) {
  if (activeKey === 'persiapan') {
    return (
      <div className="flex h-full flex-col justify-center gap-3 p-6 sm:p-8">
        {[
          { icon: Layers, title: 'Prasyarat Matematika', note: 'Matematika Diskrit, Aljabar Linear, Kalkulus & Probabilitas' },
          { icon: Cpu, title: 'Kebutuhan Hardware', note: 'Simulasi berjalan 100% di CPU browser tanpa GPU' },
          { icon: BookOpen, title: 'Library & Environment', note: 'Python, Jupyter/Colab, numpy, scikit-learn, PyTorch' },
        ].map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.title} className="card-surface flex items-start gap-3.5 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-text)]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">{row.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{row.note}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeKey === 'glosarium') {
    const sample = ALL_GLOSSARY.slice().sort((a, b) => a.term.localeCompare(b.term, 'id')).slice(0, 4);
    return (
      <div className="flex h-full flex-col justify-center gap-2.5 p-6 sm:p-8">
        {sample.map((entry) => (
          <div key={entry.id} className="card-surface px-4 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-[var(--text)]">{entry.term}</p>
              <span className="text-[11px] text-[var(--text-muted)]">{entry.english}</span>
            </div>
            <p className="mt-1 line-clamp-1 text-xs text-[var(--text-muted)]">{entry.simpleDef}</p>
          </div>
        ))}
      </div>
    );
  }

  if (activeKey === 'klasik') {
    return (
      <div className="flex h-full items-center justify-center p-6 sm:p-8">
        <svg viewBox="0 0 420 230" className="h-auto w-full max-w-[420px]" role="img" aria-label="Ilustrasi graph pencarian A*">
          <line x1="55" y1="115" x2="160" y2="55" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="55" y1="115" x2="160" y2="175" stroke="var(--viz-forward)" strokeWidth="3.5" />
          <line x1="160" y1="55" x2="275" y2="55" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="160" y1="175" x2="275" y2="120" stroke="var(--viz-forward)" strokeWidth="3.5" />
          <line x1="275" y1="55" x2="365" y2="115" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="275" y1="120" x2="365" y2="115" stroke="var(--viz-forward)" strokeWidth="3.5" />

          {[
            { x: 55, y: 115, label: 'Start', sub: 'g=0', active: true },
            { x: 160, y: 55, label: 'A', sub: 'h=7', active: false },
            { x: 160, y: 175, label: 'B', sub: 'g=3', active: true },
            { x: 275, y: 55, label: 'C', sub: 'h=5', active: false },
            { x: 275, y: 120, label: 'D', sub: 'g=6', active: true },
            { x: 365, y: 115, label: 'Goal', sub: 'f=9', active: true },
          ].map((n) => (
            <g key={n.label}>
              <circle
                cx={n.x}
                cy={n.y}
                r="26"
                fill={n.active ? 'var(--viz-forward-soft)' : 'var(--surface)'}
                stroke={n.active ? 'var(--viz-forward)' : 'var(--border)'}
                strokeWidth={n.active ? 2.5 : 2}
              />
              <text x={n.x} y={n.y - 2} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
                {n.label}
              </text>
              <text x={n.x} y={n.y + 12} textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fill="var(--text-muted)">
                {n.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (activeKey === 'genai') {
    const tokens = ['Model', 'belajar', 'pola', 'teks'];
    const weights = [
      [0.45, 0.25, 0.15, 0.15],
      [0.3, 0.35, 0.2, 0.15],
      [0.12, 0.28, 0.42, 0.18],
      [0.18, 0.22, 0.24, 0.36],
    ];
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
          <Grid2x2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>Pratinjau Heatmap Self-Attention (Softmax QKᵀ / √d_k)</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5 font-mono text-xs">
          <div />
          {tokens.map((t) => (
            <div key={`h-${t}`} className="px-1 text-center text-[11px] font-semibold text-[var(--text-muted)]">
              {t}
            </div>
          ))}
          {tokens.map((rowTok, r) => (
            <div key={`r-${rowTok}`} className="contents">
              <div className="flex items-center justify-end pr-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                {rowTok}
              </div>
              {weights[r].map((w, c) => (
                <div
                  key={`${r}-${c}`}
                  className="flex h-11 w-12 items-center justify-center rounded-[4px] border border-[var(--border)] text-[11px] font-semibold text-[var(--text)] sm:h-12 sm:w-14"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round(w * 95)}%, var(--surface))`,
                    color: w >= 0.34 ? 'var(--on-accent)' : 'var(--text)',
                  }}
                >
                  {w.toFixed(2)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: Neural Network Forward & Backward preview
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 sm:p-8">
      <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Network className="h-3.5 w-3.5 text-[var(--viz-forward)]" aria-hidden="true" />
          Forward (a = f(z))
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--viz-backward)]" />
          Backward (Chain Rule δ)
        </span>
      </div>
      <svg viewBox="0 0 420 220" className="h-auto w-full max-w-[420px]" role="img" aria-label="Ilustrasi Forward dan Backpropagation">
        <line x1="75" y1="65" x2="210" y2="65" stroke="var(--viz-forward)" strokeWidth="2.8" />
        <line x1="75" y1="155" x2="210" y2="65" stroke="var(--viz-backward)" strokeWidth="2" strokeOpacity="0.6" />
        <line x1="75" y1="65" x2="210" y2="155" stroke="var(--viz-forward)" strokeWidth="2" strokeOpacity="0.6" />
        <line x1="75" y1="155" x2="210" y2="155" stroke="var(--viz-forward)" strokeWidth="2.8" />
        <line x1="210" y1="65" x2="345" y2="110" stroke="var(--viz-forward)" strokeWidth="3.2" />
        <line x1="210" y1="155" x2="345" y2="110" stroke="var(--viz-backward)" strokeWidth="2.4" />

        {[
          { x: 75, y: 65, t: 'x1', s: '0.60', c: 'var(--accent)' },
          { x: 75, y: 155, t: 'x2', s: '0.90', c: 'var(--accent)' },
          { x: 210, y: 65, t: 'h1', s: 'δ=-0.02', c: 'var(--viz-forward)' },
          { x: 210, y: 155, t: 'h2', s: 'δ=+0.01', c: 'var(--viz-forward)' },
          { x: 345, y: 110, t: 'ŷ', s: 'L=0.04', c: 'var(--viz-backward)' },
        ].map((n) => (
          <g key={n.t}>
            <circle cx={n.x} cy={n.y} r="28" fill="var(--surface)" stroke={n.c} strokeWidth="2.5" />
            <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">
              {n.t}
            </text>
            <text x={n.x} y={n.y + 12} textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fill="var(--text-muted)">
              {n.s}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HomePage() {
  const { completedTopics, setGlossaryOpen } = useApp();
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState<ShowcaseKey>('mldl');
  const [quickQuery, setQuickQuery] = useState('');

  const totalTopics = MENU_LIST.reduce((acc, m) => acc + m.theory.length, 0);
  const doneCount = completedTopics.length;
  const activeStep = SHOWCASE_STEPS.find((s) => s.key === activeKey) ?? SHOWCASE_STEPS[3];

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) {
      setGlossaryOpen(true);
      return;
    }
    if (q.includes('fuzzy') || q.includes('search') || q.includes('a*') || q.includes('bfs') || q.includes('pakar') || q.includes('csp')) {
      navigate('/ai-klasik?tab=teori');
    } else if (q.includes('regresi') || q.includes('linear') || q.includes('knn') || q.includes('kmeans')) {
      navigate('/machine-learning?tab=teori');
    } else if (q.includes('backprop') || q.includes('gradient') || q.includes('cnn') || q.includes('neural')) {
      navigate('/deep-learning?tab=simulator&sim=backprop');
    } else if (q.includes('transformer') || q.includes('attention') || q.includes('token') || q.includes('rag') || q.includes('gen')) {
      navigate('/generative-ai?tab=teori');
    } else {
      setGlossaryOpen(true);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] border-[var(--border)] lg:border-x">
      {/* Hero Section with Dicoding 2-Column Split Composition & Subtle Drafting Grid */}
      <section className="lab-grid-surface border-b border-[var(--border)] px-4 pt-12 pb-14 sm:px-8 lg:px-14 lg:pt-16 lg:pb-16">
        <div className="grid gap-8 lg:grid-cols-[1.22fr_0.78fr] lg:items-end lg:gap-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span>Praktikum Kecerdasan Buatan TI-2025 (TIS31233)</span>
            </div>
            <h1 className="text-4xl font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text)] sm:text-5xl lg:text-[52px]">
              Fondasi Kuat Memahami Cara Kerja Algoritma AI
            </h1>
          </div>

          <div className="space-y-5 lg:pb-1">
            <p className="text-base leading-relaxed text-[var(--text-muted)]">
              Media belajar interaktif untuk AI Klasik, Machine Learning, Deep Learning, dan Generative AI dengan perhitungan bertahap dan data dinamis langsung di browser.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/ai-klasik"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Mulai dari AI Klasik
              </Link>
              <Link
                to="/deep-learning?tab=simulator&sim=backprop"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                Simulator Backpropagation
              </Link>
            </div>
          </div>
        </div>

        {/* Centerpiece Split Showcase Card */}
        <div className="card-surface mt-12 overflow-hidden">
          <div className="grid lg:grid-cols-[360px_1fr]">
            {/* Left Stage Selector */}
            <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] bg-[var(--surface)] p-6 lg:border-r lg:border-b-0">
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[var(--text)]">
                    {activeStep.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {activeStep.description}
                  </p>
                </div>

                <div role="tablist" aria-label="Pratinjau tahapan belajar" className="space-y-1.5">
                  {SHOWCASE_STEPS.map((step) => {
                    const selected = step.key === activeKey;
                    return (
                      <button
                        key={step.key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveKey(step.key)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[6px] border px-3.5 text-left text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <span>{step.label}</span>
                        <span className="font-mono text-[11px] opacity-80">{step.tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <Link
                  to={activeStep.to}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)]"
                >
                  <span>{activeStep.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {doneCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--viz-forward)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {doneCount}/{totalTopics}
                  </span>
                )}
              </div>
            </div>

            {/* Right Live Visual Preview */}
            <div className="min-h-[290px] bg-[var(--bg)]">
              <ShowcaseVisual activeKey={activeKey} />
            </div>
          </div>
        </div>

        {/* Overlapping Centered Quick Search (Dicoding pattern) */}
        <form
          onSubmit={handleQuickSearch}
          className="relative z-10 mx-auto -mt-6 flex max-w-md items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-sm"
        >
          <input
            type="search"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Cari materi atau istilah (mis. backpropagation, fuzzy)"
            aria-label="Cari materi atau istilah"
            className="min-h-[42px] flex-1 bg-transparent px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Jalankan pencarian"
            className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[6px] bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* 4-Menu Structured Grid */}
      <section
        aria-labelledby="peta-menu-heading"
        className="border-b border-[var(--border)] px-4 py-14 sm:px-8 lg:px-14"
      >
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h2 id="peta-menu-heading" className="text-2xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-3xl">
              Empat Modul Pembelajaran
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Urutan belajar seragam di tiap modul: Persiapan Belajar, Glosarium (A-Z), lalu Materi 1, Materi 2, dst. beserta visual dan studi kasus.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MENU_LIST.map((menu, index) => {
            const simCount = menu.theory.filter((t) => t.simulatorId).length;
            const completedInMenu = menu.theory.filter((t) =>
              completedTopics.includes(t.id),
            ).length;

            return (
              <article
                key={menu.id}
                className="card-surface flex flex-col justify-between gap-5 p-6"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                      Modul 0{index + 1}
                    </span>
                    <span className="rounded-[4px] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                      {menu.theory.length} materi | {menu.glossary.length} istilah
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text)]">{menu.title}</h3>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">{menu.summary}</p>
                </div>

                <div className="space-y-3 border-t border-[var(--border)] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>
                      Materi dengan simulator aktif:{' '}
                      <strong className="text-[var(--text)]">{simCount}</strong>
                    </span>
                    {completedInMenu > 0 && (
                      <span className="text-[var(--viz-forward)]">
                        {completedInMenu}/{menu.theory.length} selesai
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`${menu.slug}?tab=persiapan`}
                      className="inline-flex min-h-[40px] items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)]"
                    >
                      Persiapan
                    </Link>
                    <Link
                      to={`${menu.slug}?tab=glosarium`}
                      className="inline-flex min-h-[40px] items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)]"
                    >
                      Glosarium
                    </Link>
                    <Link
                      to={`${menu.slug}?tab=teori`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-3.5 text-sm font-semibold text-[var(--accent-text)] hover:opacity-90"
                    >
                      Buka Materi
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Active Simulators Grid */}
      <section
        aria-labelledby="demo-langsung-heading"
        className="px-4 py-14 sm:px-8 lg:px-14"
      >
        <div className="mb-6 space-y-1">
          <h2 id="demo-langsung-heading" className="text-2xl font-bold tracking-[-0.02em] text-[var(--text)]">
            Pintasan Simulator Aktif
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Setiap simulator terbuka langsung di dalam modul teorinya masing-masing.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: 'Forward & Backpropagation',
              menu: 'Deep Learning',
              to: '/deep-learning?tab=simulator&sim=backprop',
              note: 'Edit bobot, aktivasi, dan lihat Chain Rule per node.',
            },
            {
              title: 'Gradient Descent & Optimizer',
              menu: 'Deep Learning',
              to: '/deep-learning?tab=simulator&sim=gradient-descent',
              note: 'Bandingkan SGD, Momentum, dan Adam di kontur 2D.',
            },
            {
              title: 'Search BFS, DFS, UCS, Greedy, A*',
              menu: 'AI Klasik',
              to: '/ai-klasik?tab=simulator&sim=search',
              note: 'Pantau frontier, visited set, dan nilai g/h/f.',
            },
            {
              title: 'Logika Fuzzy Mamdani',
              menu: 'AI Klasik',
              to: '/ai-klasik?tab=simulator&sim=fuzzy',
              note: 'Fuzzifikasi, aturan MIN/MAX, dan defuzzifikasi centroid.',
            },
            {
              title: 'Perceptron Klasik',
              menu: 'AI Klasik',
              to: '/ai-klasik?tab=simulator&sim=perceptron',
              note: 'Uji AND, OR, dan batas linear separability pada XOR.',
            },
            {
              title: 'Linear Regression (Data Dinamis)',
              menu: 'Machine Learning',
              to: '/machine-learning?tab=simulator&sim=linear-reg',
              note: 'Unggah CSV/TSV/JSON/XLSX atau edit tabel langsung.',
            },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="card-surface flex flex-col gap-1.5 p-5 transition-colors hover:border-[var(--accent)]"
            >
              <span className="font-mono text-xs font-semibold text-[var(--accent)]">{item.menu}</span>
              <span className="font-bold text-[var(--text)]">{item.title}</span>
              <span className="text-sm text-[var(--text-muted)]">{item.note}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
