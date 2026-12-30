import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { MENU_LIST } from '../../content';
import { useApp } from '../../app/AppContext';

export function HomePage() {
  const { completedTopics } = useApp();

  const totalTopics = MENU_LIST.reduce((acc, m) => acc + m.theory.length, 0);
  const doneCount = completedTopics.length;

  return (
    <div className="space-y-10">
      <section className="grid gap-6 border-b border-[var(--border)] pb-8 lg:grid-cols-[1.45fr_1fr] lg:items-end">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
            Laboratorium Interaktif Kecerdasan Buatan
          </h1>
          <p className="max-w-2xl text-base text-[var(--text-muted)] sm:text-lg">
            Pahami cara kerja algoritma AI Klasik, Machine Learning, Deep Learning, dan Generative AI secara bertahap dengan rumus transparan, visualisasi langkah demi langkah, dan data dinamis yang bisa diubah langsung di browser.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/deep-learning?tab=simulator&sim=backprop"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Buka Simulator Backpropagation
            </Link>
            <Link
              to="/ai-klasik?tab=teori"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)]"
            >
              Mulai dari Silabus AI Klasik
            </Link>
          </div>
        </div>

        <aside className="panel-muted space-y-2 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Alur Belajar Setiap Menu
          </p>
          <ol className="space-y-1.5 text-sm text-[var(--text)]">
            <li><span className="font-mono text-[var(--accent)]">1.</span> Persiapan (matematika, software, library, hardware)</li>
            <li><span className="font-mono text-[var(--accent)]">2.</span> Pengenalan materi dan poin teori inti</li>
            <li><span className="font-mono text-[var(--accent)]">3.</span> Simulator interaktif step-by-step dengan data dinamis</li>
            <li><span className="font-mono text-[var(--accent)]">4.</span> Glosarium khusus menu dan pencarian lintas topik</li>
          </ol>
          {doneCount > 0 && (
            <p className="flex items-center gap-1.5 border-t border-[var(--border)] pt-2.5 text-xs font-medium text-[var(--viz-forward)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Progres lokal Anda: {doneCount} dari {totalTopics} topik teori ditandai selesai.
            </p>
          )}
        </aside>
      </section>

      <section aria-labelledby="peta-menu-heading" className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 id="peta-menu-heading" className="text-2xl font-bold tracking-[-0.02em] text-[var(--text)]">
              Empat Menu Pembelajaran
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Menggabungkan seluruh bab Silabus Kecerdasan Buatan (TIS31233) dengan inti AI modern.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MENU_LIST.map((menu, index) => {
            const readyCount = menu.simulators.filter((s) => s.status === 'ready').length;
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
                    <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
                      Menu 0{index + 1}
                    </span>
                    <span className="rounded-[4px] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                      {menu.theory.length} topik | {menu.glossary.length} istilah
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text)]">{menu.title}</h3>
                  <p className="text-sm text-[var(--text-muted)]">{menu.summary}</p>
                </div>

                <div className="space-y-3 border-t border-[var(--border)] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>
                      Simulator aktif: <strong className="text-[var(--text)]">{readyCount}</strong> dari {menu.simulators.length}
                    </span>
                    {completedInMenu > 0 && (
                      <span className="text-[var(--viz-forward)]">
                        {completedInMenu}/{menu.theory.length} dipelajari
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
                      to={`${menu.slug}?tab=teori`}
                      className="inline-flex min-h-[40px] items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)]"
                    >
                      Teori
                    </Link>
                    <Link
                      to={`${menu.slug}?tab=simulator`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-3 text-sm font-medium text-[var(--accent-text)] hover:opacity-90"
                    >
                      Simulator
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="demo-langsung-heading" className="space-y-4 border-t border-[var(--border)] pt-8">
        <h2 id="demo-langsung-heading" className="text-xl font-bold text-[var(--text)]">
          Pintasan Simulator Aktif (Milestone 1)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
              className="card-surface flex flex-col gap-1.5 p-4 transition-colors hover:border-[var(--accent)]"
            >
              <span className="font-mono text-xs text-[var(--accent)]">{item.menu}</span>
              <span className="font-semibold text-[var(--text)]">{item.title}</span>
              <span className="text-sm text-[var(--text-muted)]">{item.note}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
