import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Github,
  Instagram,
  Linkedin,
} from 'lucide-react';
import { MENU_LIST } from '../../content';
import { useApp } from '../../app/AppContext';
import { GridSnakeLayer } from './GridSnakeLayer';
import { AlgorithmShowcase } from './AlgorithmShowcase';

interface TeamMember {
  id: string;
  name: string;
  initials: string;
  program: string;
  role: string;
  email: string;
  photoUrl?: string;
  socials: {
    github?: string;
    linkedin?: string;
    instagram?: string;
  };
}

// Ganti photoUrl (mis. './images/nama.jpg') dan URL sosmed saat file foto & profil final sudah siap
const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'sohibbal',
    name: 'M. Sohibbal',
    initials: 'MS',
    program: 'Teknik Informatika 2023',
    role: 'Komputasi Cerdas dan Visualisasi',
    email: 'm.sohibbal5312@student.unri.ac.id',
    photoUrl: './images/sohibbal.jpg',
    socials: {
      github: 'https://github.com/Sohibbal',
      linkedin: 'https://www.linkedin.com/in/msohibbal/',
      instagram: 'https://www.instagram.com/iib25_',
    },
  },
  {
    id: 'radityo',
    name: 'Muhamad Radityo Pratama',
    initials: 'MR',
    program: 'Teknik Informatika 2024',
    role: 'Komputasi Cerdas dan Visualisasi',
    email: 'muhamad.radityo0908@student.unri.ac.id',
    socials: {
      github: '',
      linkedin: '',
      instagram: '',
    },
  },
];

const MODULE_STAGES: Record<string, string[]> = {
  'ai-klasik': ['Persiapan & Glosarium', 'Ruang Masalah & Pencarian', 'Fuzzy, Sistem Pakar & GA', 'Perceptron Klasik'],
  'machine-learning': ['Persiapan & Glosarium', 'Konsep & Bias-Variance', 'Regresi & Klasifikasi', 'Clustering & Transisi DL'],
  'deep-learning': ['Persiapan & Glosarium', 'MLP & Fungsi Aktivasi', 'Backprop & Optimizer', 'CNN, RNN/LSTM & AE'],
  'generative-ai': ['Persiapan & Glosarium', 'Tokenisasi & Embedding', 'Transformer & Attention', 'Sampling, RAG & LoRA'],
};

function TeamAvatar({ member }: { member: TeamMember }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (member.photoUrl && !imgFailed) {
    return (
      <div className="team-photo-elevated relative w-28 shrink-0 self-stretch overflow-hidden rounded-[6px] border border-[var(--border)] bg-[var(--surface-muted)] sm:w-32">
        <img
          src={member.photoUrl}
          alt={`Foto profil ${member.name}`}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-[50%_24%]"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Avatar inisial ${member.name}`}
      className="team-photo-elevated flex w-28 shrink-0 self-stretch items-center justify-center rounded-[6px] border border-[var(--accent)] bg-[var(--accent-soft)] font-mono text-xl font-bold text-[var(--accent-text)] sm:w-32"
    >
      {member.initials}
    </div>
  );
}

function JunctionSquares({ position = 'bottom' }: { position?: 'top' | 'bottom' }) {
  const verticalClass = position === 'top' ? '-top-[5px]' : '-bottom-[5px]';
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -left-[5px] ${verticalClass} z-20 hidden h-[9px] w-[9px] border border-[var(--accent)] bg-[var(--surface)] lg:block`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-[5px] ${verticalClass} z-20 hidden h-[9px] w-[9px] border border-[var(--accent)] bg-[var(--surface)] lg:block`}
      />
    </>
  );
}

export function HomePage() {
  const { completedTopics } = useApp();

  return (
    <div className="relative w-full overflow-x-clip bg-[var(--bg)]">
      {/* Band 1: Full-Viewport Centered Hero Section (grid hanya di dalam border kiri-kanan) */}
      <div className="relative w-full border-b border-[var(--border)]">
        <section className="lab-grid-surface relative mx-auto flex min-h-[calc(100vh-72px)] max-w-[1320px] flex-col items-center justify-between border-[var(--border)] px-4 py-14 text-center sm:px-8 lg:border-x lg:px-14 lg:py-20">
          <GridSnakeLayer />
          <JunctionSquares position="top" />
          <JunctionSquares position="bottom" />

          <div aria-hidden="true" className="relative z-10 h-4" />

          <div className="relative z-10 mx-auto max-w-3xl space-y-5">
            <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text)] sm:text-5xl lg:text-[60px]">
              Fondasi Kuat Memahami Cara Kerja Algoritma AI
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Media belajar interaktif untuk AI Klasik, Machine Learning, Deep Learning, dan Generative AI dengan perhitungan bertahap dan data dinamis langsung di browser.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById('modul-pembelajaran')?.scrollIntoView?.({ behavior: 'smooth' })
            }
            className="animate-eksplor-float relative z-10 inline-flex min-h-[44px] flex-col items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[var(--text)] transition-colors hover:text-[var(--accent)] cursor-pointer"
          >
            <span>Eksplor</span>
            <ArrowDown className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Band 2: Modul Pembelajaran */}
      <div className="relative w-full border-b border-[var(--border)]">
        <section
          id="modul-pembelajaran"
          aria-labelledby="peta-menu-heading"
          className="lab-grid-surface relative z-10 mx-auto max-w-[1320px] scroll-mt-[72px] border-[var(--border)] px-4 py-14 sm:px-8 lg:border-x lg:px-14 lg:py-20"
        >
          <GridSnakeLayer />
          <JunctionSquares position="bottom" />

          <div className="relative z-10 mb-8 flex justify-start text-left">
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                Kurikulum Terstruktur
              </p>
              <h2 id="peta-menu-heading" className="text-2xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-3xl">
                Modul Pembelajaran
              </h2>
            </div>
          </div>

          <div className="relative z-10 grid gap-4 md:grid-cols-2">
            {MENU_LIST.map((menu, index) => {
              const stages = MODULE_STAGES[menu.id] ?? ['Persiapan', 'Glosarium', 'Materi Inti'];
              const completedInMenu = menu.theory.filter((t) =>
                completedTopics.includes(t.id),
              ).length;

              return (
                <article
                  key={menu.id}
                  className="card-surface flex flex-col justify-between gap-5 p-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)]">
                          {index + 1}
                        </span>
                        <span>Modul 0{index + 1}</span>
                      </span>
                      <span className="rounded-[4px] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                        {menu.theory.length} materi
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-[var(--text)]">{menu.title}</h3>
                      <p className="text-sm leading-relaxed text-[var(--text-muted)]">{menu.summary}</p>
                    </div>

                    {/* UI Track Tahapan per Modul */}
                    <ol className="relative space-y-2.5 pl-6">
                      <span
                        aria-hidden="true"
                        className="absolute top-2 bottom-2 left-[7px] w-[2px] bg-[var(--border)]"
                      />
                      {stages.map((stage, stageIdx) => (
                        <li key={stage} className="relative flex items-center text-xs text-[var(--text)]">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-6 h-3.5 w-3.5 rounded-full border-2 ${
                              stageIdx === 0
                                ? 'border-[var(--accent)] bg-[var(--accent)]'
                                : 'border-[var(--accent)] bg-[var(--surface)]'
                            }`}
                          />
                          <span className="font-medium">{stage}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {completedInMenu > 0
                        ? `${completedInMenu}/${menu.theory.length} materi selesai`
                        : `${menu.glossary.length} istilah glosarium`}
                    </span>
                    <Link
                      to={`${menu.slug}?tab=persiapan`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-4 text-sm font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90"
                    >
                      <span>Buka Modul</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Band 3: Interactive Showcase of Algorithms */}
      <div className="relative w-full border-b border-[var(--border)]">
        <section
          id="cara-kerja-algoritma"
          aria-label="Pratinjau cara kerja algoritma"
          className="lab-grid-surface relative z-10 mx-auto max-w-[1320px] scroll-mt-[72px] border-[var(--border)] px-4 py-14 sm:px-8 lg:border-x lg:px-14 lg:py-20"
        >
          <GridSnakeLayer />
          <JunctionSquares position="bottom" />

          <div className="relative z-10 mb-6 flex justify-end text-right">
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                Visualisasi Interaktif
              </p>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-3xl">
                Cara Kerja Algoritma AI
              </h2>
            </div>
          </div>

          <AlgorithmShowcase />
        </section>
      </div>

      {/* Band 4: Tim Pengembang (Compact 2-Column) */}
      <div className="relative w-full">
        <section
          id="tim-pengembang"
          aria-labelledby="tim-pengembang-heading"
          className="lab-grid-surface relative z-10 mx-auto max-w-[1320px] scroll-mt-[72px] border-[var(--border)] px-4 py-14 sm:px-8 lg:border-x lg:px-14"
        >
          <GridSnakeLayer />
          <JunctionSquares position="bottom" />

          <div className="relative z-10 mb-6 flex justify-start text-left">
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                Asisten Praktikum
              </p>
              <h2 id="tim-pengembang-heading" className="text-2xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-3xl">
                Tim Pengembang
              </h2>
            </div>
          </div>

          <div className="relative z-10 grid gap-4 sm:grid-cols-2">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.id}
                className="card-surface flex min-h-[128px] items-stretch gap-4 p-3.5 sm:p-4"
              >
                <TeamAvatar member={member} />

                <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1 py-0.5">
                  <h3 className="text-sm font-bold leading-snug text-[var(--text)] sm:text-base">
                    {member.name}
                  </h3>
                  <p className="text-xs font-semibold text-[var(--accent-text)]">
                    {member.program}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{member.role}</p>
                  <a
                    href={`mailto:${member.email}`}
                    className="block break-all font-mono text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    {member.email}
                  </a>
                </div>

                <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 border-l border-[var(--border)] pl-3.5">
                  {member.socials.github ? (
                    <a
                      href={member.socials.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`GitHub ${member.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      aria-label={`GitHub ${member.name} belum diatur`}
                      title="Tautan GitHub belum ditambahkan"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] opacity-45"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  {member.socials.linkedin ? (
                    <a
                      href={member.socials.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`LinkedIn ${member.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      aria-label={`LinkedIn ${member.name} belum diatur`}
                      title="Tautan LinkedIn belum ditambahkan"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] opacity-45"
                    >
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  {member.socials.instagram ? (
                    <a
                      href={member.socials.instagram}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Instagram ${member.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      aria-label={`Instagram ${member.name} belum diatur`}
                      title="Tautan Instagram belum ditambahkan"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] opacity-45"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
