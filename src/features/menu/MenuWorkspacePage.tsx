import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Cpu,
  Home,
  Image as ImageIcon,
  Layers,
  List,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { MENU_BY_ID } from '../../content';
import { MODULE_CASE_STUDIES, MODULE_MEDIA_SLOTS } from '../../content/caseStudies';
import { MODULE_EXERCISES } from '../../content/exercises';
import type { MenuId } from '../../content/types';
import type { ModuleChatContext } from '../../core/chat/chatClient';
import { useApp } from '../../app/AppContext';
import { MathFormula } from '../../components/math/MathFormula';
import { MenuGlossaryTab } from '../glossary/MenuGlossaryTab';
import { SimulatorRegistry } from '../simulators/SimulatorRegistry';
import { ModuleChatbot } from '../chat/ModuleChatbot';
import { ModuleCheckpoint } from '../exercise/ModuleCheckpoint';

type SectionKey = 'persiapan' | 'glosarium' | 'teori';

interface LessonItem {
  id: string;
  section: SectionKey;
  title: string;
  badgeLabel?: string;
  shortMeta?: string;
  trackable: boolean;
  topicId?: string;
  materiNumber?: number;
  hasSimulator?: boolean;
}

const SECTION_LABELS: Record<SectionKey, string> = {
  persiapan: 'Persiapan Belajar',
  glosarium: 'Glosarium',
  teori: 'Materi Modul',
};

export function MenuWorkspacePage({ menuId }: { menuId: MenuId }) {
  const menu = MENU_BY_ID[menuId];
  const navigate = useNavigate();
  const { completedTopics, toggleTopicCompleted } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [sidebarQuery, setSidebarQuery] = useState('');

  const prepId = `${menu.id}-prep`;
  const glossaryId = `${menu.id}-glossary`;

  // Urutan datar per tombol di sidebar: Persiapan Belajar -> Glosarium -> Materi 1, Materi 2, ...
  const allLessons = useMemo<LessonItem[]>(() => {
    const items: LessonItem[] = [
      {
        id: prepId,
        section: 'persiapan',
        title: 'Persiapan Belajar',
        shortMeta: 'Prasyarat, Software, Library, Hardware',
        trackable: true,
      },
      {
        id: glossaryId,
        section: 'glosarium',
        title: 'Glosarium',
        shortMeta: `${menu.glossary.length} istilah (A-Z)`,
        trackable: false,
      },
    ];

    menu.theory.forEach((topic, idx) => {
      const hasMedia = Boolean(topic.imagePlaceholder || MODULE_MEDIA_SLOTS[topic.id]);
      const metaParts: string[] = [];
      if (topic.syllabusRef) metaParts.push(topic.syllabusRef);
      if (topic.simulatorId) metaParts.push('Simulator');
      else if (hasMedia) metaParts.push('Visual & Kasus');

      items.push({
        id: topic.id,
        section: 'teori',
        badgeLabel: `Materi ${idx + 1}`,
        title: topic.title,
        shortMeta: metaParts.join(' | '),
        trackable: true,
        topicId: topic.id,
        materiNumber: idx + 1,
        hasSimulator: Boolean(topic.simulatorId),
      });
    });

    return items;
  }, [menu, prepId, glossaryId]);

  const activeLesson = useMemo<LessonItem>(() => {
    const itemParam = searchParams.get('item');
    if (itemParam) {
      const exact = allLessons.find((l) => l.id === itemParam);
      if (exact) return exact;
    }

    const simParam = searchParams.get('sim');
    if (simParam) {
      const ownerTopic = menu.theory.find(
        (t) => t.simulatorId === simParam || t.simulatorIds?.includes(simParam),
      );
      if (ownerTopic) {
        const matched = allLessons.find((l) => l.id === ownerTopic.id);
        if (matched) return matched;
      }
    }

    const tabParam = searchParams.get('tab');
    if (tabParam === 'glosarium') {
      return allLessons.find((l) => l.section === 'glosarium') ?? allLessons[0];
    }
    if (tabParam === 'teori' || tabParam === 'simulator') {
      return allLessons.find((l) => l.section === 'teori') ?? allLessons[0];
    }
    return allLessons[0];
  }, [searchParams, allLessons, menu.theory]);

  const currentIdx = allLessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;

  const trackableItems = useMemo(() => allLessons.filter((l) => l.trackable), [allLessons]);
  const completedCount = trackableItems.filter((l) => completedTopics.includes(l.id)).length;
  const progressPct =
    trackableItems.length > 0 ? Math.round((completedCount / trackableItems.length) * 100) : 0;

  const activeTopic = activeLesson.topicId
    ? menu.theory.find((t) => t.id === activeLesson.topicId)
    : undefined;
  const activeTopicDone = activeLesson.trackable && completedTopics.includes(activeLesson.id);
  const activeExercise = activeTopic ? MODULE_EXERCISES[activeTopic.id] : undefined;
  const activeCaseStudy = activeTopic ? MODULE_CASE_STUDIES[activeTopic.id] : undefined;
  const activeMediaSlot = activeTopic
    ? (MODULE_MEDIA_SLOTS[activeTopic.id] ??
      (activeTopic.imagePlaceholder
        ? {
            kind: 'image' as const,
            title: activeTopic.imagePlaceholder.title,
            caption: activeTopic.imagePlaceholder.caption,
            src: activeTopic.imagePlaceholder.src,
          }
        : undefined))
    : undefined;
  const isNextLocked = Boolean(activeTopic && activeExercise && !activeTopicDone);

  // Konteks terisolasi ketat: HANYA materi yang sedang dibuka
  const isolatedChatContext = useMemo<ModuleChatContext>(() => {
    if (activeLesson.section === 'persiapan') {
      const libs = menu.prep.libraries.map((l) => `- ${l.name}: ${l.purpose}`).join('\n');
      const hw = menu.prep.hardware.map((h) => `- ${h.label}: ${h.detail}`).join('\n');
      return {
        lessonId: activeLesson.id,
        menuTitle: `Modul ${menu.title}`,
        sectionLabel: SECTION_LABELS.persiapan,
        lessonTitle: activeLesson.title,
        contentText: [
          menu.prep.summary,
          `Prasyarat Matematika:\n${menu.prep.mathPrerequisites.map((x) => `- ${x}`).join('\n')}`,
          `Software:\n${menu.prep.software.map((x) => `- ${x}`).join('\n')}`,
          `Library:\n${libs}`,
          `Hardware:\n${hw}`,
          `Checklist:\n${menu.prep.quickChecklist.map((x) => `- ${x}`).join('\n')}`,
        ].join('\n\n'),
      };
    }

    if (activeLesson.section === 'glosarium') {
      const terms = [...menu.glossary]
        .sort((a, b) => a.term.localeCompare(b.term, 'id'))
        .map((g) => `- ${g.term} (${g.english}): ${g.simpleDef} | Teknis: ${g.technicalDef}`)
        .join('\n');
      return {
        lessonId: activeLesson.id,
        menuTitle: `Modul ${menu.title}`,
        sectionLabel: SECTION_LABELS.glosarium,
        lessonTitle: `Glosarium Modul ${menu.shortTitle}`,
        contentText: `Daftar istilah khusus Modul ${menu.title}:\n${terms}`,
      };
    }

    if (activeTopic) {
      return {
        lessonId: activeLesson.id,
        menuTitle: `Modul ${menu.title}`,
        sectionLabel: activeLesson.badgeLabel ?? SECTION_LABELS.teori,
        lessonTitle: activeTopic.title,
        contentText: [
          activeTopic.summary,
          `Poin Inti:\n${activeTopic.points.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
          activeTopic.formulaLatex ? `Rumus: ${activeTopic.formulaLatex}` : '',
          activeTopic.formulaCaption ? `Keterangan rumus: ${activeTopic.formulaCaption}` : '',
          activeCaseStudy
            ? `Studi Kasus (${activeCaseStudy.title}): ${activeCaseStudy.scenario} Hasil: ${activeCaseStudy.result}`
            : '',
          activeTopic.simulatorId
            ? `Materi ini dilengkapi simulator interaktif (${activeTopic.simulatorId}).`
            : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
      };
    }

    return {
      lessonId: activeLesson.id,
      menuTitle: `Modul ${menu.title}`,
      sectionLabel: SECTION_LABELS.teori,
      lessonTitle: activeLesson.title,
      contentText: menu.summary,
    };
  }, [activeLesson, activeTopic, activeCaseStudy, menu]);

  useEffect(() => {
    setSidebarQuery('');
    setMobileDrawerOpen(false);
    window.scrollTo?.({ top: 0, behavior: 'auto' });
  }, [menuId]);

  useEffect(() => {
    const simParam = searchParams.get('sim');
    if (simParam && activeTopic?.simulatorId === simParam) {
      const target = document.getElementById('modul-simulator');
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, [searchParams, activeTopic]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen]);

  const selectLesson = (lesson: LessonItem) => {
    const next = new URLSearchParams();
    next.set('tab', lesson.section);
    next.set('item', lesson.id);
    setSearchParams(next, { replace: false });
    setMobileDrawerOpen(false);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (isNextLocked) return;
    if (activeLesson.trackable && !completedTopics.includes(activeLesson.id)) {
      toggleTopicCompleted(activeLesson.id);
    }
    if (nextLesson) {
      selectLesson(nextLesson);
    } else {
      navigate('/');
    }
  };

  const handlePassExercise = (topicId: string) => {
    if (!completedTopics.includes(topicId)) {
      toggleTopicCompleted(topicId);
    }
  };

  const q = sidebarQuery.trim().toLowerCase();
  const topButtons = allLessons.filter(
    (l) =>
      (l.section === 'persiapan' || l.section === 'glosarium') &&
      (!q ||
        l.title.toLowerCase().includes(q) ||
        (l.shortMeta?.toLowerCase().includes(q) ?? false)),
  );
  const materiButtons = allLessons.filter(
    (l) =>
      l.section === 'teori' &&
      (!q ||
        l.title.toLowerCase().includes(q) ||
        (l.badgeLabel?.toLowerCase().includes(q) ?? false) ||
        (l.shortMeta?.toLowerCase().includes(q) ?? false)),
  );

  const renderLessonButton = (item: LessonItem) => {
    const isActive = item.id === activeLesson.id;
    const isDone = item.trackable && completedTopics.includes(item.id);
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => selectLesson(item)}
          aria-current={isActive ? 'page' : undefined}
          className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-[8px] border px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
            isActive
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
              : 'border-transparent bg-transparent text-[var(--text)] hover:border-[var(--border)] hover:bg-[var(--surface-muted)]'
          }`}
        >
          <span className="mt-0.5 shrink-0">
            {isDone ? (
              <CheckCircle2 className="h-4 w-4 text-[var(--viz-forward)]" aria-hidden="true" />
            ) : (
              <Circle
                className={`h-4 w-4 ${
                  isActive ? 'text-[var(--accent)]' : 'text-[var(--border)]'
                }`}
                aria-hidden="true"
              />
            )}
          </span>
          <span className="min-w-0 flex-1">
            {item.badgeLabel && (
              <span
                className={`mb-0.5 block font-mono text-[11px] font-semibold ${
                  isActive ? 'text-[var(--accent-text)]' : 'text-[var(--accent)]'
                }`}
              >
                {item.badgeLabel}
              </span>
            )}
            <span className="block leading-snug">{item.title}</span>
            {item.shortMeta && (
              <span
                className={`mt-0.5 block text-[11px] font-normal ${
                  item.hasSimulator ? 'text-[var(--viz-forward)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {item.shortMeta}
              </span>
            )}
          </span>
        </button>
      </li>
    );
  };

  const renderSidebarContent = () => (
    <div className="flex h-full min-h-0 w-[300px] max-w-full flex-col">
      <div className="space-y-3 border-b border-[var(--border)] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Modul Pembelajaran
            </p>
            <h2 className="text-base font-bold text-[var(--text)]">{menu.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Tutup daftar materi"
            className="tap-target inline-flex items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)] lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <label className="relative block">
          <span className="sr-only">Cari materi di sidebar</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="Cari materi..."
            className="min-h-[40px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] pr-3 pl-9 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
        </label>

        <div className="space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[var(--surface-muted)]">
            <div
              className="h-full bg-[var(--viz-forward)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
            <span>
              {completedCount} / {trackableItems.length} Materi
            </span>
            <span>{progressPct}%</span>
          </div>
        </div>
      </div>

      <nav
        aria-label={`Daftar materi Modul ${menu.title}`}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-y-contain p-3"
      >
        {topButtons.length > 0 && (
          <ul className="space-y-1">{topButtons.map(renderLessonButton)}</ul>
        )}

        {topButtons.length > 0 && materiButtons.length > 0 && (
          <div className="border-t border-[var(--border)] pt-2" />
        )}

        {materiButtons.length > 0 && (
          <ul className="space-y-1">{materiButtons.map(renderLessonButton)}</ul>
        )}

        {q && topButtons.length === 0 && materiButtons.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
            Tidak ada materi yang cocok dengan "{sidebarQuery}".
          </p>
        )}
      </nav>
    </div>
  );

  const nextLabel = nextLesson
    ? nextLesson.badgeLabel
      ? `${nextLesson.badgeLabel}: ${nextLesson.title}`
      : nextLesson.title
    : '';
  const prevLabel = prevLesson
    ? prevLesson.badgeLabel
      ? `${prevLesson.badgeLabel}: ${prevLesson.title}`
      : prevLesson.title
    : '';

  return (
    <div className="flex min-h-[calc(100vh-72px)] w-full items-start">
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-hidden={!sidebarOpen}
        {...(!sidebarOpen ? { inert: true } : {})}
        className={`hidden overflow-hidden border-[var(--border)] bg-[var(--surface)] transition-[width,opacity] duration-300 ease-in-out lg:sticky lg:top-[72px] lg:block lg:h-[calc(100vh-72px)] lg:shrink-0 lg:self-start ${
          sidebarOpen ? 'w-[300px] border-r opacity-100' : 'w-0 border-r-0 opacity-0'
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/45 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
        >
          <aside className="h-full w-[min(86vw,320px)] border-r border-[var(--border)] bg-[var(--surface)] shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative min-w-0 flex-1 transition-all duration-300 ease-in-out">
        <div className="flex items-center px-4 pt-4 sm:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? 'Sembunyikan sidebar modul' : 'Tampilkan sidebar modul'}
            className="hidden min-h-[38px] min-w-[38px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-muted)] lg:inline-flex cursor-pointer"
            title={sidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Buka daftar materi"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] lg:hidden cursor-pointer"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Materi</span>
          </button>
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-10 sm:px-8 lg:px-12">
          {/* PERSIAPAN BELAJAR */}
          {activeLesson.section === 'persiapan' && (
            <article className="space-y-10">
              <header className="space-y-3 border-b border-[var(--border)] pb-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                  Modul {menu.title} | Persiapan Belajar
                </p>
                <h1 className="text-3xl font-bold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
                  Persiapan Belajar {menu.title}
                </h1>
                <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                  {menu.prep.summary}
                </p>
                {menu.syllabusNote && (
                  <p className="inline-block rounded-[4px] bg-[var(--surface-muted)] px-2.5 py-1 text-xs text-[var(--text-muted)]">
                    {menu.syllabusNote}
                  </p>
                )}
              </header>

              <section className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    1. Prasyarat Matematika & Konsep
                  </h2>
                </div>
                <ul className="space-y-3">
                  {menu.prep.mathPrerequisites.map((item, i) => (
                    <li key={i} className="card-surface flex items-start gap-3 p-4 text-base text-[var(--text)]">
                      <span className="font-mono text-sm font-semibold text-[var(--accent)]">
                        0{i + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Terminal className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    2. Software & Environment
                  </h2>
                </div>
                <ul className="list-disc space-y-2.5 pl-6 text-base leading-relaxed text-[var(--text)]">
                  {menu.prep.software.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Package className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    3. Library Utama
                  </h2>
                </div>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {menu.prep.libraries.map((lib) => (
                    <div key={lib.name} className="card-surface space-y-1 p-4">
                      <dt className="font-mono text-sm font-bold text-[var(--accent)]">
                        {lib.name}
                      </dt>
                      <dd className="text-sm text-[var(--text)]">{lib.purpose}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    4. Kebutuhan Hardware
                  </h2>
                </div>
                <dl className="space-y-3">
                  {menu.prep.hardware.map((hw) => (
                    <div key={hw.label} className="panel-muted space-y-1 p-4">
                      <dt className="font-semibold text-[var(--text)]">{hw.label}</dt>
                      <dd className="text-sm text-[var(--text-muted)]">{hw.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="card-surface space-y-3 p-6">
                <h2 className="text-lg font-bold text-[var(--text)]">
                  Daftar Periksa Sebelum Praktikum
                </h2>
                <ul className="space-y-2.5 text-base text-[var(--text)]">
                  {menu.prep.quickChecklist.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--viz-forward)]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </article>
          )}

          {/* GLOSARIUM */}
          {activeLesson.section === 'glosarium' && (
            <article className="space-y-6">
              <header className="space-y-2 border-b border-[var(--border)] pb-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                  Modul {menu.title} | Glosarium
                </p>
                <h1 className="text-3xl font-bold tracking-[-0.025em] text-[var(--text)]">
                  Glosarium {menu.title}
                </h1>
                <p className="text-base text-[var(--text-muted)]">
                  Istilah penting pada Modul {menu.title} yang disusun berurutan sesuai abjad (A-Z), satu baris satu istilah.
                </p>
              </header>
              <MenuGlossaryTab entries={menu.glossary} />
            </article>
          )}

          {/* MATERI N: 1. Pengenalan -> 2. Visual Gambar/Video -> 3. Teori & Rumus -> 4. Studi Kasus -> 5. Simulator -> 6. Uji Pemahaman */}
          {activeLesson.section === 'teori' && activeTopic && (
            <article className="space-y-10">
              {/* 1. Pengenalan Materi */}
              <header className="space-y-3 border-b border-[var(--border)] pb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[4px] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--accent-text)]">
                    {activeLesson.badgeLabel}
                  </span>
                  {activeTopic.syllabusRef && (
                    <span className="rounded-[4px] bg-[var(--surface-muted)] px-2 py-0.5 text-xs text-[var(--text-muted)]">
                      {activeTopic.syllabusRef}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-bold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
                  {activeTopic.title}
                </h1>
                <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                  {activeTopic.summary}
                </p>
              </header>

              {/* 2. Visualisasi Gambar / Video (bila belum ada simulator atau sebagai pengantar visual) */}
              {activeMediaSlot && (
                <section className="space-y-3">
                  <h2 className="text-xl font-bold text-[var(--text)]">Visualisasi & Media Pengantar</h2>
                  {activeMediaSlot.src ? (
                    <figure className="card-surface overflow-hidden p-4">
                      {activeMediaSlot.kind === 'video' ? (
                        <div className="aspect-video w-full overflow-hidden rounded-[6px]">
                          <iframe
                            src={activeMediaSlot.src}
                            title={activeMediaSlot.title}
                            className="h-full w-full"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <img
                          src={activeMediaSlot.src}
                          alt={activeMediaSlot.title}
                          className="h-auto w-full rounded-[6px]"
                        />
                      )}
                      <figcaption className="mt-3 text-sm text-[var(--text-muted)]">
                        {activeMediaSlot.caption}
                      </figcaption>
                    </figure>
                  ) : (
                    <figure className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-[10px] border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-8 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
                        {activeMediaSlot.kind === 'video' ? (
                          <PlayCircle className="h-6 w-6" aria-hidden="true" />
                        ) : (
                          <ImageIcon className="h-6 w-6" aria-hidden="true" />
                        )}
                      </div>
                      <span className="rounded-[4px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--text-muted)]">
                        {activeMediaSlot.kind === 'video' ? '[PLACEHOLDER VIDEO]' : '[PLACEHOLDER GAMBAR]'}
                      </span>
                      <p className="max-w-lg text-base font-semibold text-[var(--text)]">
                        {activeMediaSlot.title}
                      </p>
                      <figcaption className="max-w-lg text-sm text-[var(--text-muted)]">
                        {activeMediaSlot.caption}
                      </figcaption>
                    </figure>
                  )}
                </section>
              )}

              {/* 3. Poin-Poin Teori Inti & Rumus */}
              <section className="space-y-4">
                <h2 className="text-xl font-bold text-[var(--text)]">Poin-Poin Teori Inti</h2>
                <div className="space-y-3">
                  {activeTopic.points.map((pt, i) => (
                    <div key={i} className="card-surface flex items-start gap-3.5 p-5">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-text)]">
                        {i + 1}
                      </span>
                      <p className="text-base leading-relaxed text-[var(--text)]">{pt}</p>
                    </div>
                  ))}
                </div>
              </section>

              {activeTopic.formulaLatex && (
                <section className="space-y-3">
                  <h2 className="text-xl font-bold text-[var(--text)]">Rumus Kunci</h2>
                  <div className="panel-muted space-y-2 px-5 py-5">
                    <MathFormula latex={activeTopic.formulaLatex} display />
                    {activeTopic.formulaCaption && (
                      <p className="text-sm text-[var(--text-muted)]">
                        {activeTopic.formulaCaption}
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Tabel Perbandingan (bila tersedia) */}
              {activeTopic.comparisonTable && (
                <section className="space-y-3">
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    {activeTopic.comparisonTable.title}
                  </h2>
                  <div className="overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)]">
                    <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                          {activeTopic.comparisonTable.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-semibold text-[var(--text)]">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeTopic.comparisonTable.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b border-[var(--border)] last:border-b-0"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top ${
                                  cIdx === 0
                                    ? 'font-semibold text-[var(--text)]'
                                    : 'text-[var(--text-muted)]'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Sub-Bagian Algoritma & Metrik Evaluasi (masing-masing lengkap dengan placeholder gambar) */}
              {activeTopic.subSections && activeTopic.subSections.length > 0 && (
                <section className="space-y-6">
                  {activeTopic.subSections.map((sub) => (
                    <div key={sub.id} className="card-surface space-y-4 p-6">
                      <div className="space-y-1.5">
                        {sub.badge && (
                          <span className="inline-block rounded-[4px] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-text)]">
                            {sub.badge}
                          </span>
                        )}
                        <h3 className="text-xl font-bold text-[var(--text)]">{sub.title}</h3>
                        <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                          {sub.summary}
                        </p>
                      </div>

                      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text)]">
                        {sub.points.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>

                      {sub.formulaLatex && (
                        <div className="panel-muted px-4 py-3">
                          <MathFormula latex={sub.formulaLatex} display />
                        </div>
                      )}

                      {sub.imagePlaceholder &&
                        (sub.imagePlaceholder.src ? (
                          <figure className="overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg)] p-3">
                            <img
                              src={sub.imagePlaceholder.src}
                              alt={sub.imagePlaceholder.title}
                              className="h-auto w-full rounded-[6px]"
                            />
                            <figcaption className="mt-2 text-xs text-[var(--text-muted)]">
                              {sub.imagePlaceholder.caption}
                            </figcaption>
                          </figure>
                        ) : (
                          <figure className="flex min-h-[170px] flex-col items-center justify-center gap-2 rounded-[8px] border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-5 text-center">
                            <span className="rounded-[4px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                              [PLACEHOLDER GAMBAR]
                            </span>
                            <p className="text-sm font-semibold text-[var(--text)]">
                              {sub.imagePlaceholder.title}
                            </p>
                            <figcaption className="max-w-lg text-xs text-[var(--text-muted)]">
                              {sub.imagePlaceholder.caption}
                            </figcaption>
                          </figure>
                        ))}
                    </div>
                  ))}
                </section>
              )}

              {/* 4. Studi Kasus Terstruktur */}
              {activeCaseStudy && (
                <section className="card-surface space-y-4 p-6">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                      Studi Kasus
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold text-[var(--text)]">
                      {activeCaseStudy.title}
                    </h2>
                    <p className="text-base leading-relaxed text-[var(--text)]">
                      {activeCaseStudy.scenario}
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="panel-muted space-y-2 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                        Input / Fakta Awal
                      </p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text)]">
                        {activeCaseStudy.inputs.map((inp, i) => (
                          <li key={i}>{inp}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="panel-muted space-y-2 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                        Alur Penyelesaian
                      </p>
                      <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--text)]">
                        {activeCaseStudy.steps.map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="rounded-[6px] border border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] px-4 py-3 text-sm text-[var(--text)]">
                    <strong className="text-[var(--viz-forward)]">Kesimpulan:</strong>{' '}
                    {activeCaseStudy.result}
                  </div>
                </section>
              )}

              {/* 5. Simulator Interaktif (satu atau beberapa simulator full-width di dalam materi) */}
              {(activeTopic.simulatorIds?.length || activeTopic.simulatorId) && (
                <section id="modul-simulator" className="space-y-6 border-t border-[var(--border)] pt-8">
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--viz-forward)]">
                      Simulasi Interaktif Materi
                    </p>
                    <h2 className="text-2xl font-bold text-[var(--text)]">
                      Praktik & Visualisasi Perhitungan
                    </h2>
                  </div>
                  {(activeTopic.simulatorIds ?? [activeTopic.simulatorId!]).map((simId) => (
                    <SimulatorRegistry key={simId} simulatorId={simId} />
                  ))}
                </section>
              )}

              {activeTopic.bridgeLink && (
                <div className="pt-1">
                  <Link
                    to={activeTopic.bridgeLink.to}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[var(--accent-soft)] px-4 text-sm font-semibold text-[var(--accent-text)] hover:opacity-90"
                  >
                    {activeTopic.bridgeLink.label}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {/* 6. Uji Pemahaman / Virtual Mini IDE */}
              {activeExercise && (
                <ModuleCheckpoint
                  topicId={activeTopic.id}
                  exercise={activeExercise}
                  passed={activeTopicDone}
                  onPass={handlePassExercise}
                />
              )}
            </article>
          )}

          {/* Bottom Sequential Navigation Footer */}
          <footer className="mt-14 space-y-3 border-t border-[var(--border)] pt-6">
            {isNextLocked && (
              <p className="text-right text-xs font-medium text-[var(--viz-warn)]">
                Selesaikan {activeExercise?.kind === 'code' ? 'praktikum kode Mini IDE' : 'kuis wacana rumpang'} di atas dengan benar untuk membuka tombol Lanjut.
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {prevLesson ? (
                  <button
                    type="button"
                    onClick={() => selectLesson(prevLesson)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] sm:w-auto cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="max-w-[260px] truncate">Sebelumnya: {prevLabel}</span>
                  </button>
                ) : (
                  <Link
                    to="/"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] sm:w-auto"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Kembali ke Beranda</span>
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={isNextLocked}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto cursor-pointer"
              >
                {nextLesson ? (
                  <>
                    <span className="max-w-[290px] truncate">Lanjut: {nextLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <span>Kembali ke Beranda Kelas</span>
                    <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </footer>
        </div>
      </div>

      {/* Right-Side Isolated Module Chatbot + Floating Trigger */}
      <ModuleChatbot
        open={chatOpen}
        onToggleOpen={setChatOpen}
        context={isolatedChatContext}
      />
    </div>
  );
}
