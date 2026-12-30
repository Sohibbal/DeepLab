# DeepLab Milestone 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun fondasi PWA **DeepLab** siap pakai untuk mengajar di kelas: shell 4 menu (`AI Klasik`, `Machine Learning`, `Deep Learning`, `Generative AI`) dengan 4 tahap belajar seragam (Persiapan, Teori, Simulator, Glosarium), engine data dinamis (Preset, Edit Tabel, CSV, TSV, JSON, lazy XLSX + IndexedDB), Mode Proyektor, Light/Dark Mode, serta 6 simulator inti interaktif step-by-step yang terverifikasi unit test.

**Architecture:** Aplikasi Vite + React 19 + TypeScript + Tailwind CSS v4 dengan `HashRouter` dan `vite-plugin-pwa`. Seluruh perhitungan algoritma berada di `src/core/algorithms/` sebagai fungsi pure TypeScript yang mengembalikan `TraceStep<TState>[]` agar kontrol maju/mundur/play/pause, tampilan rumus KaTeX dinamis, dan unit test Vitest berbagi sumber kebenaran yang sama. Arah visual mengikuti `DESIGN.md` (Light default ramah proyektor + Dark Mode, aksen tunggal biru kobalt `#1D4ED8`, tanpa gradien AI).

**Tech Stack:** React 19, TypeScript 5, Vite 6, Tailwind CSS v4, `react-router-dom` (HashRouter), `katex`, `recharts`, `papaparse`, `xlsx` (lazy-loaded), `lucide-react` (ikon fungsional minimal), `vite-plugin-pwa`, `vitest`, `@testing-library/react`.

**Spec:** [2026-12-30-deeplab-pwa-design.md](../specs/2026-12-30-deeplab-pwa-design.md) and [DESIGN.md](../../../DESIGN.md)

## Global Constraints
- Zero em dash character (`U+2014`) in any UI text, content file, or documentation (antislop R-02).
- Mobile responsive from `360px` width upward with no horizontal overflow and minimum `44px` tap targets (antislop R-03).
- Solid flat palette from `DESIGN.md`: Light default (`#F7F8FA` / `#FFFFFF` / `#1D4ED8`), Dark toggle (`#0F141C` / `#171E29` / `#60A5FA`), semantic visualization colors only (`#0F766E`, `#BE123C`, `#B45309`, `#5B21B6`), zero AI gradients/glows/blobs (antislop R-01, R-25, R-34).
- All interactive elements keyboard navigable with visible focus ring and `Escape` closes modals/drawers (antislop R-32).
- Data UIs provide explicit `Empty`, `Loading`, and `Error` states in Bahasa Indonesia (antislop R-27).
- Pure TypeScript algorithm modules under `src/core/algorithms/` must have zero React imports.
- `xlsx` (SheetJS) must be dynamically imported (`import('xlsx')`) only when reading `.xlsx` / `.xls` files.
- Fonts (`Plus Jakarta Sans` and `IBM Plex Mono`) and `KaTeX` bundled locally (`@fontsource`) or served reliably so offline PWA rendering stays crisp.
- Copy uses Bahasa Indonesia with technical terms paired in English where appropriate; no fabricated statistics, testimonials, or marketing buzzwords (antislop R-17, R-18, R-36, R-38).
- Initialize git repository with `git init` at Task 1 only if the user approves committing locally, otherwise keep working tree clean and track progress in tasks.

## Review Focus
1. **Divergensi numerik (`NaN`/`Infinity`) pada Backpropagation dan Gradient Descent**: learning rate terlalu besar (mis. `lr = 10`) harus berhenti aman dengan status error yang jelas dan saran mengecilkan learning rate, bukan merender grafik kosong atau `NaN` di SVG/KaTeX.
2. **CSV/TSV dengan kolom numerik bercampur teks atau baris kosong**: parser harus membersihkan trailing empty row, mendeteksi nilai invalid secara eksplisit, dan menampilkan pesan error baris/kolom yang dapat dipahami mahasiswa.
3. **File Excel `.xlsx` kosong atau melebihi batas 5 MB**: loader lazy harus menolak file sebelum parsing berat dan selalu mengembalikan UI ke state normal (tidak macet di `Loading`).
4. **Graph pencarian tanpa jalur solusi atau graph dengan bobot negatif**: BFS/DFS/UCS/Greedy/A* harus mengakhiri pencarian dengan status `"Jalur tidak ditemukan"` dan menolak bobot negatif pada UCS/A* dengan pesan validasi yang ramah.
5. **Toggle Mode Gelap + Mode Proyektor pada layar sempit (`360px`) dan rumus KaTeX panjang**: rumus dan tabel matriks tidak boleh memecah layout halaman (harus berada dalam wrapper `overflow-x: auto`) dan kontras tombol/teks tetap terbaca di kedua tema.

---

### Task 1: Project Scaffold, Design Tokens, PWA Config, and Test Setup

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`
- Create: `src/index.css`
- Create: `src/main.tsx`
- Create: `public/icons/icon-192.svg`, `public/icons/icon-512.svg`, `public/icons/maskable-icon.svg`
- Create: `src/core/algorithms/types.ts`
- Test: `src/tests/smoke.test.ts`

**Interfaces:**
- Produces:
  - `TraceStep<TState>` (`stepIndex`, `title`, `formulaLatex?`, `explanation`, `phase?`, `state`)
  - `AlgorithmPhase = 'forward' | 'loss' | 'backward' | 'update' | 'info'`
  - CSS variables in `src/index.css` matching `DESIGN.md` (`--bg`, `--surface`, `--surface-muted`, `--border`, `--text`, `--text-muted`, `--accent`, `--accent-hover`, `--accent-soft`, `--viz-forward`, `--viz-backward`, `--viz-warn`, `--viz-extra`)
  - `.dark` theme overrides and `.projector-mode` scale rules

- [ ] **Step 1: Initialize `package.json`, install dependencies, and create Vite/TS/Vitest config**
  - Dependencies: `react`, `react-dom`, `react-router-dom`, `katex`, `recharts`, `papaparse`, `xlsx`, `lucide-react`, `@fontsource/plus-jakarta-sans`, `@fontsource/ibm-plex-mono`
  - Dev dependencies: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vite-plugin-pwa`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@types/react`, `@types/react-dom`, `@types/katex`, `@types/papaparse`
  - `vite.config.ts`: configure `base: './'`, `VitePWA` with `registerType: 'autoUpdate'`, `manifest` for **DeepLab**, `workbox.globPatterns` caching js/css/html/svg/woff2, and `test` block (`environment: 'jsdom'`, `globals: true`).

- [ ] **Step 2: Create `src/index.css` with Tailwind v4 + `DESIGN.md` tokens, `src/core/algorithms/types.ts`, and simple geometric SVG icons**
  - Ensure `body` uses `Plus Jakarta Sans`, `.font-mono` uses `IBM Plex Mono` with `font-variant-numeric: tabular-nums`.
  - Ensure `focus-visible` outline uses `2px solid var(--accent)`.
  - Ensure minimal `44px` tap target utility and `projector-mode` root scaling.
  - Create simple geometric `D` wordmark icons in `#1D4ED8` for PWA manifest.

- [ ] **Step 3: Write `src/tests/smoke.test.ts` and verify test runner works**
  - Test asserts `TraceStep` shape compiles and `vitest` runs cleanly.

- [ ] **Step 4: Run `npx vitest run` and `npx tsc --noEmit`**
  - Expected: 1/1 test PASS, 0 TypeScript errors.

---

### Task 2: App Shell, Context (Theme, Projector Mode, Progress), UI Primitives & Math Components

**Files:**
- Create: `src/app/AppContext.tsx`
- Create: `src/app/Layout.tsx`
- Create: `src/app/router.tsx`
- Create: `src/app/App.tsx`
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/States.tsx` (`EmptyState`, `LoadingState`, `ErrorState`)
- Create: `src/components/ui/Modal.tsx` (Escape-to-close, focus ring)
- Create: `src/components/math/MathFormula.tsx` (KaTeX wrapper with `overflow-x: auto` and safe fallback on render error)
- Create: `src/components/math/StepController.tsx` (First, Prev, Play/Pause, Next, Last, Reset + step progress + speed selector)
- Test: `src/tests/ui/shell.test.tsx`

**Interfaces:**
- Consumes: `src/index.css`, `src/core/algorithms/types.ts`
- Produces:
  - `useApp()`: `{ theme, toggleTheme, projectorMode, toggleProjectorMode, glossaryOpen, setGlossaryOpen, completedTopics, toggleTopicCompleted }`
  - `MathFormula({ latex, display?, className? })`
  - `StepController({ currentIndex, totalSteps, isPlaying, onChangeIndex, onTogglePlay, onReset, speedMs, onChangeSpeed })`
  - `Modal({ open, onClose, title, children, maxWidthClass? })`
  - `EmptyState`, `LoadingState`, `ErrorState`

- [ ] **Step 1: Write failing test `src/tests/ui/shell.test.tsx`**
  - Tests `StepController` step navigation (next/prev/first/last/reset) and disabled bounds.
  - Tests `Modal` closes on `Escape` key.
  - Tests `MathFormula` renders KaTeX markup and safely shows fallback text on malformed LaTeX.

- [ ] **Step 2: Run `npx vitest run src/tests/ui/shell.test.tsx` to verify failure**
  - Expected: FAIL (modules not found).

- [ ] **Step 3: Implement `AppContext`, UI primitives, `MathFormula`, `StepController`, `Layout`, `router`, `App`**
  - Header contains: `DeepLab` wordmark, 4 menu links (`AI Klasik`, `Machine Learning`, `Deep Learning`, `Generative AI`), `Glosarium` search trigger, `Mode Proyektor` toggle, `Tema` toggle, mobile hamburger drawer (`44px` tap targets).
  - Keyboard shortcut `Ctrl+K` (or `/`) opens global glossary modal.
  - `localStorage` persists theme, projector mode, and topic completion safely inside `try/catch`.

- [ ] **Step 4: Run `npx vitest run src/tests/ui/shell.test.tsx` and `npx tsc --noEmit`**
  - Expected: PASS, 0 TypeScript errors.

---

### Task 3: Universal Dynamic Dataset Engine (Presets, Manual Edit, CSV/TSV/JSON, Lazy XLSX, IndexedDB)

**Files:**
- Create: `src/core/data/types.ts`
- Create: `src/core/data/parser.ts`
- Create: `src/core/data/presets.ts`
- Create: `src/core/storage/datasetStore.ts`
- Create: `src/components/data/DatasetManagerModal.tsx`
- Create: `src/components/data/EditableTable.tsx`
- Test: `src/tests/data/parser.test.ts`

**Interfaces:**
- Produces:
  - `Dataset`, `DatasetColumn`, `ColumnType`
  - `parseCsvOrTsv(text: string, name: string, source: 'csv' | 'tsv'): ParseResult`
  - `parseJsonDataset(text: string, name: string): ParseResult`
  - `parseDatasetFile(file: File): Promise<ParseResult>` (enforces 5 MB max, lazy-imports `xlsx` for `.xlsx`/`.xls`)
  - `exportDatasetToCsv(dataset: Dataset): string`
  - `loadSavedDatasets()`, `saveDataset(ds)`, `deleteDataset(id)` (`IndexedDB` with safe in-memory fallback)
  - `PRESET_DATASETS`: presets for Linear Regression (jam belajar vs nilai), Perceptron (AND/OR/XOR), Neural Net (XOR / non-linear 2D), Fuzzy (suhu/kelembaban ke kecepatan kipas), Search Graph (peta kampus / grid lab)
  - `DatasetManagerModal({ open, onClose, activeDataset, onSelectDataset, compatibleTag?, numericColumnsOnly? })`

- [ ] **Step 1: Write failing test `src/tests/data/parser.test.ts`**
  - Tests CSV parsing with trailing empty rows & automatic number/category detection.
  - Tests TSV parsing with tab delimiter.
  - Tests JSON array-of-objects parsing and invalid schema rejection.
  - Tests mixed text inside mostly numeric column produces clear warning/error info or column classification as `category`/`text`.
  - Tests rejecting files > 5 MB and unsupported extensions (e.g. `.pdf`).
  - Tests `exportDatasetToCsv` round-trip.

- [ ] **Step 2: Run `npx vitest run src/tests/data/parser.test.ts` to verify failure**
  - Expected: FAIL.

- [ ] **Step 3: Implement `types.ts`, `parser.ts`, `presets.ts`, `datasetStore.ts`, `EditableTable.tsx`, `DatasetManagerModal.tsx`**
  - `DatasetManagerModal` tabs: **Preset Lab**, **Upload File (CSV/TSV/JSON/XLSX)**, **Edit Tabel**, **Tersimpan Lokal**.
  - Explicit `Empty`, `Loading` (during lazy `xlsx` import/parse), and `Error` states.
  - Column export buttons (Download CSV / JSON).

- [ ] **Step 4: Run `npx vitest run src/tests/data/parser.test.ts` and `npx tsc --noEmit`**
  - Expected: PASS, 0 TypeScript errors.

---

### Task 4: Structured Content for All 4 Menus (Persiapan, Poin Teori, Glosarium) & Home + Menu Pages

**Files:**
- Create: `src/content/types.ts`
- Create: `src/content/menus/aiKlasik.ts`
- Create: `src/content/menus/machineLearning.ts`
- Create: `src/content/menus/deepLearning.ts`
- Create: `src/content/menus/generativeAi.ts`
- Create: `src/content/index.ts`
- Create: `src/features/home/HomePage.tsx`
- Create: `src/features/menu/MenuWorkspacePage.tsx`
- Create: `src/features/glossary/GlobalGlossaryModal.tsx`
- Create: `src/features/glossary/MenuGlossaryTab.tsx`
- Test: `src/tests/content/content.test.ts`

**Interfaces:**
- Produces:
  - `MenuDefinition` (`id`, `slug`, `title`, `subtitle`, `summary`, `prep`, `theory`, `simulators`, `glossary`)
  - `MENU_LIST: MenuDefinition[]`, `ALL_GLOSSARY: GlossaryEntry[]`
  - `HomePage` (4 menu overview, learning flow explanation grounded in syllabus, local progress summary, direct links to simulators)
  - `MenuWorkspacePage` (4 uniform tabs: **Persiapan Belajar**, **Pengenalan & Poin Teori**, **Simulator Interaktif**, **Glosarium Menu**)
  - `GlobalGlossaryModal` (instant cross-menu search + category filter + jump-to-menu links)

- [ ] **Step 1: Write failing test `src/tests/content/content.test.ts`**
  - Asserts all 4 menus exist with non-empty `prep`, `theory`, `simulators`, and `glossary`.
  - Asserts `aiKlasik` covers every syllabus item (Pengenalan AI, Ruang Masalah, Pencarian Buta/Heuristik, Graph And-Or/AO*, Representasi Pengetahuan, Ketidakpastian Bayes/CF/Dempster-Shafer, CSP, Logika Fuzzy, Algoritma Genetika, Jaringan Syaraf Tiruan).
  - Asserts zero em dash (`\u2014`) characters across all content strings.

- [ ] **Step 2: Run `npx vitest run src/tests/content/content.test.ts` to verify failure**
  - Expected: FAIL.

- [ ] **Step 3: Author complete Bahasa Indonesia academic content for all 4 menus + build Home, MenuWorkspace, and Glossary views**
  - Include bridge link inside AI Klasik `Jaringan Syaraf Tiruan` pointing straight to `/deep-learning?tab=simulator&sim=backprop`.
  - Simulators not yet built in Milestone 1 (reserved for Milestone 2 & 3) MUST be clearly marked `Segera hadir` with `status: 'planned'` so there are zero dead controls or fake buttons (antislop R-26, R-38).

- [ ] **Step 4: Run `npx vitest run src/tests/content/content.test.ts` and `npx tsc --noEmit`**
  - Expected: PASS, 0 TypeScript errors.

---

### Task 5: Core Algorithms Engine (Pure TS) + Comprehensive Mathematical Unit Tests

**Files:**
- Create: `src/core/algorithms/dl/activations.ts`
- Create: `src/core/algorithms/dl/neuralNet.ts`
- Create: `src/core/algorithms/dl/optimizers.ts`
- Create: `src/core/algorithms/classic/search.ts`
- Create: `src/core/algorithms/classic/fuzzy.ts`
- Create: `src/core/algorithms/classic/perceptron.ts`
- Create: `src/core/algorithms/ml/linearReg.ts`
- Test: `src/tests/algorithms/algorithms.test.ts`

**Interfaces:**
- Produces:
  - `runActivation(fn, z)`, `runActivationDerivative(fn, z)` (`sigmoid | tanh | relu | leaky_relu`)
  - `runNeuralNetStepTrace(config, input, target): NeuralNetTraceResult` (full step-by-step `TraceStep` covering `z`, `a`, `loss`, `output delta`, `hidden delta via chain rule`, and `weight update`, plus `checkNumericalGradient` helper & `diverged` guard for `NaN`/`Infinity`)
  - `runOptimizerRace(surfaceId, startX, startY, learningRate, steps): OptimizerTraceResult` (`sgd`, `momentum`, `adam` with divergence guard)
  - `runSearchAlgorithm(graph, startId, goalId, algorithm): SearchResult` (`bfs`, `dfs`, `ucs`, `gbfs`, `astar` with negative-weight validation and unreachable-goal handling)
  - `runFuzzyMamdani(inputTemp, inputHumidity): FuzzyResult` (triangular/trapezoidal membership, rule evaluation MIN, aggregation MAX, Centroid defuzzification with sampled curve points)
  - `runPerceptronTraining(points, learningRate, maxEpochs): PerceptronResult`
  - `runLinearRegressionTrace(points, learningRate, epochs): LinearRegResult` (MSE + step-by-step gradients `dL/dw`, `dL/db`, plus R² metric and divergence guard)

- [ ] **Step 1: Write failing mathematical test suite `src/tests/algorithms/algorithms.test.ts`**
  - **Gradient check**: verifies analytical backpropagation gradients match numerical finite-difference (`eps = 1e-5`) within `< 1e-4` for both `sigmoid` and `tanh`.
  - **Divergence guard**: `lr = 1000` on Gradient Descent / Linear Regression sets `diverged: true` with no unhandled `NaN` crash.
  - **Search algorithms**: verifies `astar` and `ucs` find optimal lowest-cost path; verifies `bfs` finds shortest edge count; verifies negative edge weight returns validation error; verifies unreachable goal returns `found: false`.
  - **Fuzzy Mamdani**: verifies membership values stay in `[0, 1]`, symmetric rules produce centered centroid, and extreme inputs produce bounded outputs.
  - **Perceptron**: converges on `AND` and `OR` gates, does not falsely report convergence on `XOR`.
  - **Linear Regression**: fits `y = 2x + 1` accurately with low MSE and `R² > 0.99`.

- [ ] **Step 2: Run `npx vitest run src/tests/algorithms/algorithms.test.ts` to verify failure**
  - Expected: FAIL.

- [ ] **Step 3: Implement all 7 pure TypeScript algorithm modules**
  - Clean, readable, zero React imports, every `TraceStep` includes actual substituted KaTeX formulas and concise Bahasa Indonesia explanations.

- [ ] **Step 4: Run `npx vitest run src/tests/algorithms/algorithms.test.ts` and `npx tsc --noEmit`**
  - Expected: PASS, all mathematical assertions green.

---

### Task 6: Interactive Simulators UI (Milestone 1 Core Set)

**Files:**
- Create: `src/features/simulators/dl/BackpropSimulator.tsx`
- Create: `src/features/simulators/dl/GradientDescentSimulator.tsx`
- Create: `src/features/simulators/classic/SearchSimulator.tsx`
- Create: `src/features/simulators/classic/FuzzySimulator.tsx`
- Create: `src/features/simulators/classic/PerceptronSimulator.tsx`
- Create: `src/features/simulators/ml/LinearRegressionSimulator.tsx`
- Create: `src/features/simulators/SimulatorRegistry.tsx`
- Modify: `src/features/menu/MenuWorkspacePage.tsx` (wire `SimulatorRegistry`)

**Interfaces:**
- Consumes: Task 2 UI/math components, Task 3 `DatasetManagerModal` & presets, Task 5 pure algorithm engines.
- Produces: 6 fully interactive, responsive, projector-friendly simulators wired into the 4 menu workspaces.

- [ ] **Step 1: Build `BackpropSimulator.tsx` (hero simulator)**
  - Interactive SVG network diagram showing nodes (`x`, `h`, `y`), edges colored semantically (teal positive weight, rose negative weight, thickness proportional to `|w|`), phase highlight (`forward`, `loss`, `backward`, `update`).
  - Editable inputs, target, weights, biases, activation (`sigmoid`/`tanh`/`relu`), learning rate, hidden neuron count (2 to 3), and button to load row from dynamic dataset.
  - Clicking any neuron or edge highlights its substituted KaTeX formula in the calculation panel.
  - Clear divergence warning banner if `NaN`/`Infinity` occurs.

- [ ] **Step 2: Build `GradientDescentSimulator.tsx`**
  - Responsive HTML5 Canvas/SVG 2D contour plot comparing **SGD**, **Momentum**, and **Adam** trajectories across selectable loss landscapes (`Bowl`, `Elongated Valley`, `Saddle`), synchronized with Recharts loss-vs-step curve.
  - Click anywhere on contour to set starting point `(x0, y0)`, slider for learning rate & iterations, `StepController` playback.

- [ ] **Step 3: Build `SearchSimulator.tsx`**
  - Algorithm selector (`BFS`, `DFS`, `UCS`, `Greedy BFS`, `A*`), clickable start/goal node or preset graph selector, step-by-step highlight of `current`, `frontier (open)`, `visited (closed)`, and final `path`.
  - Side panel displays live queue/stack/priority-queue with `g(n)`, `h(n)`, `f(n)` values in `IBM Plex Mono`.

- [ ] **Step 4: Build `FuzzySimulator.tsx` & `PerceptronSimulator.tsx`**
  - `FuzzySimulator`: sliders for temperature & humidity (or dataset row picker), SVG charts for input membership functions, active rules table (`IF ... THEN ...`), aggregated output curve with shaded centroid line and crisp value.
  - `PerceptronSimulator`: gate preset (`AND`, `OR`, `XOR`) or dynamic dataset, 2D scatter plot + moving decision boundary line, step-by-step weight update table, clear note explaining why single perceptron cannot solve XOR (link to Backprop simulator).

- [ ] **Step 5: Build `LinearRegressionSimulator.tsx` & `SimulatorRegistry.tsx`**
  - `LinearRegressionSimulator`: integrated with `DatasetManagerModal` (load CSV/TSV/JSON/XLSX or edit table directly), scatter plot + moving regression line + residual lines, Recharts MSE curve, live `w`, `b`, `MSE`, `RMSE`, `R²`.
  - `SimulatorRegistry`: maps active simulator IDs to components and cleanly renders planned Milestone 2/3 items as clearly labeled `"Segera hadir di Milestone berikutnya"` (no dead controls).

- [ ] **Step 6: Run `npx vitest run`, `npx tsc --noEmit`, and `npm run build`**
  - Expected: All tests pass, zero TS errors, clean production build in `dist/` including PWA service worker and manifest.

---

### Task 7: Verification, Offline PWA Check & antislop Delivery Gate

**Files:**
- Modify (if fixes needed): relevant component/style files
- Create: `README.md` (panduan menjalankan lokal, struktur folder, dan deploy gratis ke Cloudflare Pages / Vercel / GitHub Pages)

- [ ] **Step 1: Verify zero em dashes (`U+2014`) across `src/`, `index.html`, `README.md`**
- [ ] **Step 2: Run full test suite (`npx vitest run`), typecheck (`npx tsc --noEmit`), and production build (`npm run build`)**
- [ ] **Step 3: Serve `dist/` locally and verify key routes, interactive controls, Light/Dark mode, Projector mode, mobile viewport (`375px`), and zero console errors**
- [ ] **Step 4: Verify `dist/manifest.webmanifest` and `dist/sw.js` exist and are valid for offline PWA install**
- [ ] **Step 5: Write concise `README.md` with Cloudflare Pages / Vercel / GitHub Pages deploy instructions and report full Delivery Gate checklist**
