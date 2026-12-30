# Spesifikasi Desain: DeepLab PWA

**Tanggal:** 2026-12-30  
**Status:** Menunggu review pengguna  
**Arah Visual:** [DESIGN.md](../../../DESIGN.md)  
**Sumber Silabus:** [Silabus AI TI-2025.pdf](../../../Silabus_Materi/Silabus%20AI%20TI-2025.pdf) (Kecerdasan Buatan, TIS31233, 4 SKS, Semester 5)

---

## 1. Tujuan & Kriteria Keberhasilan
**DeepLab** adalah website Progressive Web App (PWA) 100% client-side (tanpa database, gratis di-deploy ke Cloudflare Pages/Vercel/GitHub Pages) untuk membantu asisten laboratorium mengajar dan mahasiswa Teknik Informatika memahami cara kerja algoritma AI secara bertahap dari dasar hingga AI modern.

**Kriteria keberhasilan:**
1. Seluruh 4 menu utama (**AI Klasik**, **Machine Learning**, **Deep Learning**, **Generative AI**) memiliki alur belajar 4 tahap yang konsisten: **Persiapan Belajar**, **Pengenalan Materi & Poin Teori**, **Simulator Interaktif Bertahap**, dan **Glosarium Menu**.
2. Seluruh materi wajib di `Silabus AI TI-2025.pdf` tercakup dengan jelas, termasuk **Jaringan Syaraf Tiruan** (sebagai jembatan klasik ke Deep Learning), **Sistem Pakar**, **Ketidakpastian (Bayes, CF, Dempster-Shafer)**, **CSP**, **Logika Fuzzy**, **Algoritma Genetika**, ditambah inti AI modern (**Machine Learning**, **Deep Learning**, **Generative AI**).
3. Simulator inti (**Forward & Backpropagation**, **Gradient Descent**, **Search BFS/DFS/A***, **Fuzzy Mamdani**, **Linear/Logistic Regression**, **KNN**, **K-Means**, **Naive Bayes**, **Self-Attention Q/K/V**, **Sampling**) dapat dijalankan langkah demi langkah (*step-by-step*) dengan hasil perhitungan akurat yang terverifikasi unit test.
4. Praktikan dapat mengganti data secara dinamis dari **preset lab**, **edit tabel manual**, atau unggah file **CSV, TSV, JSON, dan Excel (.xlsx)** sepenuhnya di browser dan menyimpannya di `IndexedDB`.
5. Aplikasi dapat diinstal sebagai PWA, bekerja offline penuh setelah pemuatan awal, responsif di ponsel (`>= 360px`), memenuhi WCAG AA, dan memiliki **Mode Proyektor** untuk presentasi kelas.

---

## 2. Tech Stack & Deployment
- **Frontend:** React 19 + TypeScript + Vite 6
- **Styling:** Tailwind CSS v4 dengan CSS custom properties dari `DESIGN.md` (Light default + Dark toggle)
- **Routing:** `react-router-dom` dengan `HashRouter` agar aman di Cloudflare Pages, Vercel, dan GitHub Pages tanpa error 404 pada deep link
- **Matematika:** `katex` (bundled lokal agar tetap tajam saat offline)
- **Visualisasi:**
  - SVG / HTML5 Canvas kustom (dengan ResizeObserver responsif) untuk graph pencarian, jaringan syaraf Forward/Backprop, kontur Gradient Descent, konvolusi CNN, heatmap Self-Attention, dan kurva fungsi keanggotaan Fuzzy
  - `recharts` untuk grafik metrik standar (kurva loss, scatter plot ML, bar chart probabilitas sampling & token, evaluasi model)
- **Parser Data Dinamis:**
  - `papaparse` untuk CSV dan TSV
  - JSON parser bawaan dengan validasi skema
  - `xlsx` (SheetJS) dimuat secara **lazy (`import()`)** hanya ketika pengguna mengunggah file `.xlsx` / `.xls` agar ukuran bundle awal tetap kecil
- **Penyimpanan Lokal (Tanpa Database):**
  - `IndexedDB` (via wrapper ringan `idb-keyval` atau utilitas native) untuk menyimpan dataset custom pengguna
  - `localStorage` untuk preferensi tema, status Mode Proyektor, dan penanda modul yang telah dipelajari
- **PWA:** `vite-plugin-pwa` (Workbox `generateSW`, precache shell aplikasi, font lokal, dan seluruh konten teori/glosarium)
- **Pengujian:** `vitest` untuk verifikasi matematis seluruh engine algoritma di `src/core/algorithms/` serta `tsc --noEmit` dan `vite build`

**Deployment gratis:** Static build (`dist/`) tanpa server backend. Konfigurasi siap pakai untuk Cloudflare Pages (rekomendasi utama), Vercel, dan GitHub Pages.

---

## 3. Arsitektur Informasi & Navigasi

### 3.1 Navigasi Global (Header)
Seluruh item navigasi menuju halaman yang benar-benar ada (tidak ada tautan kosong):
- Wordmark **DeepLab** -> `/` (Beranda: Peta Belajar 4 Menu & Progres Lokal)
- **AI Klasik** -> `/ai-klasik`
- **Machine Learning** -> `/machine-learning`
- **Deep Learning** -> `/deep-learning`
- **Generative AI** -> `/generative-ai`
- Tombol **Cari Glosarium** -> membuka modal pencarian cepat lintas 4 menu (pintasan keyboard `/` atau `Ctrl+K`, tutup dengan `Escape`)
- Tombol **Mode Proyektor** -> mengaktifkan mode presentasi kelas (perbesar skala teks/rumus dan minimalkan chrome navigasi)
- Toggle **Tema** -> Light Mode (default) / Dark Mode

### 3.2 Template 4 Tahap Seragam di Setiap Menu
Setiap route menu (`/ai-klasik`, `/machine-learning`, `/deep-learning`, `/generative-ai`) memakai tab navigasi horizontal yang jelas (dan tetap nyaman digulir di layar ponsel):
1. **Persiapan Belajar**
   - Prasyarat matematika & logika (mis. Matematika Diskrit, Aljabar Linear, Kalkulus/Turunan Parsial, Probabilitas)
   - Software & environment (Python, VS Code, Jupyter Notebook / Google Colab, Git)
   - Daftar library kunci beserta fungsi singkatnya
   - Rekomendasi hardware nyata (CPU cukup / RAM minimal / GPU opsional / Cloud gratis)
2. **Pengenalan Materi & Poin Teori**
   - Daftar topik terstruktur sesuai silabus / domain modern
   - Poin teori inti per topik (ringkas, padat, cocok untuk dijelaskan asisten lab di kelas)
   - Rumus KaTeX disertai penjelasan arti setiap simbol
   - Studi kasus nyata dan tautan jembatan antar menu (mis. dari JST di AI Klasik ke Forward/Backprop di Deep Learning)
3. **Simulator Interaktif**
   - Daftar kartu/selector simulator khusus menu tersebut
   - Kanvas visualisasi interaktif + panel kontrol step-by-step (*Langkah Pertama, Sebelumnya, Play/Pause, Berikutnya, Terakhir, Reset*)
   - Panel **Rincian Perhitungan** yang sinkron dengan langkah aktif (menampilkan rumus terisi angka aktual dari data pengguna)
   - Pemilih **Sumber Data Dinamis** (Preset Lab / Edit Tabel / Upload CSV, TSV, JSON, XLSX)
4. **Glosarium Menu**
   - Daftar istilah khusus menu tersebut
   - Pencarian real-time + filter kategori istilah
   - Tiap entri memuat: Istilah (Indonesia & padanan Inggris), Definisi Sederhana, Definisi Teknis, Rumus/Contoh singkat, dan tautan ke topik/simulator terkait bila tersedia

---

## 4. Cakupan Materi & Simulator per Menu

### Menu 1: AI Klasik (`Silabus AI TI-2025.pdf` + Topik Deskripsi)
- **Persiapan:** Matematika Diskrit, Logika Proposisi/Predikat, Struktur Data (Stack, Queue, Priority Queue, Tree, Graph), Python dasar (`networkx`, `numpy`, `scikit-fuzzy`). Hardware: CPU standar cukup.
- **Pengenalan & Poin Teori:**
  1. Pengenalan AI (definisi, sejarah, lingkup, AI vs Kecerdasan Alami, Soft Computing)
  2. Masalah & Ruang Masalah (State Space, Tree & Graph)
  3. Metode Pencarian Buta & Heuristik (BFS, DFS, UCS, Greedy BFS, A*)
  4. Reduksi Masalah (Graph And-Or & Algoritma AO*)
  5. Representasi Pengetahuan (Logika Proposisi, Logika Predikat, Tree, Semantic Network, Frame, Aturan Produksi, Script)
  6. Sistem Pakar & Ketidakpastian (Arsitektur Sistem Pakar, Forward & Backward Chaining, Teorema Bayes, Certainty Factor, Teori Dempster-Shafer)
  7. Constraint Satisfaction Problem / CSP (variabel, domain, constraint, Backtracking, Forward Checking, Arc Consistency)
  8. Logika Fuzzy (sistem fuzzy, himpunan, fungsi keanggotaan, variabel linguistik, operasi dasar, aturan IF-THEN, defuzzifikasi)
  9. Algoritma Genetika (kromosom, fitness, seleksi, crossover, mutasi)
  10. Jaringan Syaraf Tiruan Pengantar (komponen JST, arsitektur SLP/MLP, aktivasi, pembelajaran supervised & unsupervised) dengan tautan jembatan ke menu Deep Learning
- **Simulator Interaktif:**
  1. **Search Graph & Grid Visualizer:** BFS, DFS, UCS, Greedy BFS, A* (bisa edit node/edge atau halangan grid, lihat frontier/queue/stack, visited set, nilai $g(n), h(n), f(n)$ per langkah)
  2. **AO\* & Graph And-Or Solver:** Langkah reduksi AND/OR dengan perhitungan biaya heuristik terakumulasi
  3. **Sistem Pakar & Ketidakpastian:**
     - Inference Engine aturan IF-THEN (Forward & Backward Chaining interaktif)
     - Kalkulator bertahap **Teorema Bayes**, **Certainty Factor (CF)**, dan **Dempster-Shafer** (kombinasi belief/plausibility/konflik $K$)
  4. **CSP Solver:** Masalah pewarnaan peta / penjadwalan kecil dengan Backtracking vs Forward Checking
  5. **Logika Fuzzy (Mamdani):** Input crisp via slider/dataset -> fuzzifikasi segitiga/trapesium -> evaluasi aturan MIN/MAX -> agregasi -> defuzzifikasi Centroid dengan grafik kurva terisi
  6. **Algoritma Genetika:** Visualisasi populasi, tabel fitness, seleksi roulette/tournament, crossover, mutasi, dan grafik perkembangan fitness tiap generasi
  7. **Perceptron Klasik:** Uji gerbang logika AND, OR, dan XOR (menunjukkan mengapa single perceptron gagal pada XOR dan memotivasi MLP di Deep Learning)
- **Glosarium Menu:** State space, Heuristic, Admissible, Open/Closed list, AND-OR node, Modus Ponens, Forward/Backward Chaining, Belief, Plausibility, Certainty Factor, CSP, Arc Consistency, Fuzzifikasi, Defuzzifikasi, Centroid, Kromosom, Fitness, Elitisme, Linear Separability, dll.

### Menu 2: Machine Learning
- **Persiapan:** Aljabar Linear (vektor, matriks, dot product), Statistika & Probabilitas, Kalkulus dasar, Python (`numpy`, `pandas`, `scikit-learn`, `matplotlib`). Hardware: CPU standar cukup untuk dataset tabular kecil/menengah.
- **Pengenalan & Poin Teori:**
  1. Paradigma Belajar (Supervised, Unsupervised, Reinforcement) & Pipeline ML
  2. Data Preprocessing, Encoding, Scaling (Min-Max & StandardScaler), Train/Validation/Test Split
  3. Bias-Variance Tradeoff, Overfitting, Underfitting, Regularisasi L1/L2
  4. Regresi (Linear, Polynomial, MSE/RMSE/MAE/R²)
  5. Klasifikasi (Logistic Regression, KNN, Naive Bayes, Decision Tree, SVM pengantar)
  6. Clustering (K-Means, metode Elbow)
  7. Evaluasi Model (Confusion Matrix, Accuracy, Precision, Recall, F1-Score, ROC/AUC konsep)
- **Simulator Interaktif:**
  1. **Linear Regression + Gradient Descent:** Menerima dataset CSV/JSON/XLSX/manual 2D, menampilkan scatter plot, garis regresi yang bergerak per epoch, nilai $w$, $b$, gradien, serta grafik MSE
  2. **Logistic Regression:** Visualisasi fungsi Sigmoid, decision boundary 2D, perhitungan probabilitas $p = \sigma(w\cdot x + b)$ dan Binary Cross-Entropy
  3. **K-Nearest Neighbors (KNN):** Pilih titik uji di canvas atau dari tabel, ubah nilai `k` dan metrik jarak (Euclidean/Manhattan), lihat daftar jarak terurut dan voting mayoritas
  4. **K-Means Clustering:** Langkah bergantian *Assign ke centroid terdekat* dan *Hitung ulang centroid*, kurva inersia/WCSS
  5. **Naive Bayes (Tabular):** Menerima tabel kategorikal (preset Cuaca/Main Tenis atau data unggahan pengguna), menampilkan tabel frekuensi, likelihood dengan Laplace smoothing, dan perkalian posterior per kelas
  6. **Decision Tree (ID3 / Entropy & Gain):** Perhitungan Entropy tiap node dan Information Gain tiap fitur secara bertahap hingga terbentuk pohon keputusan visual
  7. **Confusion Matrix & Evaluasi:** Edit nilai TP/FP/FN/TN atau ambil hasil prediksi simulator klasifikasi untuk menghitung Accuracy, Precision, Recall, F1 secara live
- **Glosarium Menu:** Feature, Label, Hyperparameter, Epoch, Underfitting, Overfitting, Regularisasi, Entropy, Information Gain, Gini, Centroid, Distance Metric, Likelihood, Prior, Posterior, Laplace Smoothing, Precision, Recall, F1-Score, Confusion Matrix, dll.

### Menu 3: Deep Learning
- **Persiapan:** Aljabar Linear matriks, Kalkulus multivariat (Turunan Parsial & *Chain Rule*), Python (`numpy`, `torch` / PyTorch atau `tensorflow`/Keras). Hardware: CPU cukup untuk simulasi kecil; GPU CUDA (min. 6 sampai 8 GB VRAM) atau Google Colab T4 gratis direkomendasikan untuk training model nyata.
- **Pengenalan & Poin Teori:**
  1. Evolusi dari Perceptron ke Multi-Layer Perceptron (MLP) dan Deep Neural Network
  2. Fungsi Aktivasi & Turunannya (Sigmoid, Tanh, ReLU, Leaky ReLU, Softmax)
  3. Loss Functions (MSE, Binary Cross-Entropy, Categorical Cross-Entropy)
  4. Mekanisme Training: Forward Propagation, Backpropagation (*Chain Rule*), Vanishing/Exploding Gradient
  5. Optimisasi: Batch GD, SGD, Mini-Batch, Momentum, RMSProp, Adam
  6. Regularisasi & Stabilisasi (Dropout, Weight Decay, Batch Normalization, Early Stopping)
  7. Arsitektur Lanjutan: CNN (Konvolusi, Stride, Padding, Pooling), RNN/LSTM (Sequence & Gate), Autoencoder
- **Simulator Interaktif:**
  1. **Neural Network Forward & Backpropagation (Simulator Utama):**
     - Arsitektur dapat disesuaikan (mis. 2 input, 1 sampai 2 hidden layer dengan 2 sampai 4 neuron, 1 sampai 2 output)
     - Pengguna dapat memilih fungsi aktivasi, fungsi loss, input $x$, target $y$, bobot $w$, bias $b$, dan *learning rate* $\eta$ (atau meload titik data dari dataset dinamis)
     - Langkah terpisah & jelas: **(1) Linear sum $z$**, **(2) Aktivasi $a$**, **(3) Hitung Loss $L$**, **(4) Output Gradient $\delta$**, **(5) Propagasi Gradien Hidden Layer (Chain Rule)**, **(6) Update Bobot $w_{new} = w - \eta \frac{\partial L}{\partial w}$**
     - Klik node atau edge mana pun untuk menyorot rumus substitusi angka penuh di panel kanan
  2. **Gradient Descent & Optimizer Playground:**
     - Kanvas kontur 2D (pilihan fungsi loss: Bowl Kuadratik, Lembah Elongasi, Saddle Point / Himmelblau ringan)
     - Bandingkan secara bersamaan lintasan **SGD**, **Momentum**, dan **Adam** dengan slider *learning rate* (menunjukkan konvergensi lambat, ideal, dan divergensi/osilasi)
  3. **Activation Function Explorer:** Plot nilai $f(x)$ dan turunannya $f'(x)$ secara berdampingan dengan penanda titik $x$ interaktif (menjelaskan secara visual mengapa Sigmoid rentan *vanishing gradient*)
  4. **CNN Convolution & Pooling Stepper:** Grid piksel input (preset pola tepi/huruf atau edit klik langsung) × kernel 3×3 (edge vertical, horizontal, sharpen, blur, atau custom) + stride/padding -> highlight perkalian elemen per elemen ke feature map -> Max/Avg Pooling
- **Glosarium Menu:** Neuron, Weight, Bias, Weighted Sum, Activation Function, Logit, Forward Pass, Backpropagation, Chain Rule, Gradien, Learning Rate, Vanishing Gradient, Loss Landscape, Momentum, Adam, Dropout, Batch Normalization, Kernel, Stride, Padding, Pooling, Feature Map, Epoch, Mini-Batch, dll.

### Menu 4: Generative AI
- **Persiapan:** Pemahaman dasar Deep Learning (MLP, Embedding, Softmax, Cross-Entropy), konsep dasar NLP, Python (`transformers`, `tokenizers`, `torch`, `sentence-transformers`, opsional `chromadb` untuk RAG). Hardware: simulasi di DeepLab berjalan 100% di browser tanpa GPU; untuk menjalankan model lokal nyata (mis. model kecil 1B sampai 8B terkuantisasi) dibutuhkan GPU/RAM memadai atau cloud notebook gratis.
- **Pengenalan & Poin Teori:**
  1. Perbedaan AI Diskriminatif vs Generatif & evolusi (VAE, GAN, Diffusion, Autoregressive LLM)
  2. NLP Dasar & Representasi Teks (Tokenisasi BPE/WordPiece, Vocabulary, Token Embedding, Cosine Similarity)
  3. Arsitektur **Transformer** (Encoder-Decoder, Decoder-Only seperti LLM modern, Positional Encoding, Multi-Head Attention, Residual Connection & LayerNorm, Feed-Forward Network)
  4. Mekanisme Inferensi LLM (Autoregressive Next-Token Prediction, KV Cache konsep, Decoding Strategies)
  5. Prompt Engineering dasar, RAG (Retrieval-Augmented Generation), serta keterbatasan (Halusinasi, Context Window, Bias & Etika AI)
- **Simulator Interaktif (100% Client-Side Offline):**
  1. **Tokenizer & Embedding Space Explorer:** Masukkan kalimat pendek atau pilih preset Bahasa Indonesia/Inggris -> lihat pemecahan token, warna batas token bergantian, ID numerik dari vocabulary mini, serta proyeksi 2D embedding preset dengan pengukur **Cosine Similarity** antar kata
  2. **Self-Attention (Q, K, V) Visualizer:** Masukkan/pilih kalimat (maks. 8 token agar terbaca jelas di proyektor) -> lihat pembentukan matriks $Q, K, V$ (proyeksi tereduksi $d_k=4$), perkalian $QK^T$, scaling $\frac{QK^T}{\sqrt{d_k}}$, opsional **Causal Mask** (untuk memahami perbedaan Encoder vs Decoder LLM!), Softmax per baris, dan **heatmap interaktif** bobot attention antar token (klik kata untuk menyorot kata mana yang paling ia perhatikan)
  3. **Next-Token Sampling Explorer (Temperature, Top-K, Top-P):** Pilih contoh konteks kalimat (preset logits realistis) -> geser slider **Temperature**, **Top-K**, dan **Top-P (Nucleus)** -> lihat bar chart perubahan probabilitas token secara langsung, token mana yang tereliminasi, serta tombol **Sample Token** untuk mencoba hasil acakan sesuai distribusi aktif
  4. **Alur RAG & Prompt Sandbox:** Diagram alur interaktif langkah demi langkah (*Dokumen -> Chunking -> Embedding -> Pencarian Cosine -> Context Injection -> Prompt Akhir*) memakai potongan teks sampel yang bisa diubah praktikan
- **Glosarium Menu:** Token, Tokenization, BPE, Embedding, Cosine Similarity, Transformer, Positional Encoding, Query/Key/Value, Scaled Dot-Product Attention, Multi-Head Attention, Causal Mask, LayerNorm, Residual Connection, Logits, Softmax, Temperature, Top-K, Top-P, Context Window, Autoregressive, Hallucination, Fine-Tuning, LoRA, RAG, Diffusion, GAN, VAE, dll.

---

## 5. Arsitektur Data Dinamis & Manajemen State

### 5.1 Skema Dataset Universal (`src/core/data/types.ts`)
```ts
export type ColumnType = 'number' | 'category' | 'text';

export interface DatasetColumn {
  key: string;
  label: string;
  type: ColumnType;
}

export interface Dataset {
  id: string;
  name: string;
  source: 'preset' | 'manual' | 'csv' | 'tsv' | 'json' | 'xlsx';
  columns: DatasetColumn[];
  rows: Record<string, string | number | null>[];
  createdAt: string;
  compatibleSimulators?: string[];
}
```

### 5.2 Pipeline Pemrosesan Lokal
1. **Unggah file:** drag-and-drop atau pilih file `.csv`, `.tsv`, `.json`, `.xlsx`, `.xls` (maksimum ukuran file wajar mis. 5 MB dengan peringatan jelas agar browser tidak membeku).
2. **Validasi & deteksi tipe kolom:** otomatis mengenali angka vs kategori vs teks, menolak file korup atau format tidak sesuai dengan pesan error yang dapat ditindaklanjuti (state `Error`).
3. **Pratinjau & Pemetaan Kolom:** pengguna memilih kolom fitur ($X$), target ($y$), atau kolom label sebelum mengirim data ke simulator (mis. Linear Regression meminta `x` dan `y` numerik; Naive Bayes menerima fitur kategorikal/numerik terdiskritisasi).
4. **Edit Tabel Langsung:** tambah/hapus baris, ubah sel angka/teks secara inline, dan ekspor kembali ke CSV atau JSON.
5. **Persistensi:** dataset buatan pengguna disimpan di `IndexedDB` sehingga tidak hilang saat tab ditutup atau offline. Tombol reset tersedia untuk kembali ke preset awal.

---

## 6. Struktur Folder Kode
```text
D:\Project\DeepLab\
  index.html
  vite.config.ts
  tsconfig.json
  DESIGN.md
  docs/superpowers/specs/2026-12-30-deeplab-pwa-design.md
  public/
    icons/                     # Ikon PWA (192x192, 512x512, maskable) sederhana geometris DeepLab
  src/
    main.tsx
    index.css                  # Design tokens Light/Dark & mode proyektor
    app/
      App.tsx
      router.tsx               # HashRouter untuk semua route aktif
      AppContext.tsx           # Tema, Mode Proyektor, Progres lokal, Modal Glosarium
      Layout.tsx               # Header, Navigasi responsif mobile, Footer ringkas
    components/
      ui/                      # Button, Card, Tabs, Modal, Drawer, Slider, EmptyState, ErrorState, LoadingState
      math/                    # MathFormula (KaTeX), MatrixTable, StepController, CalculationLog
      data/                    # DatasetManagerModal, FileDropzone, EditableTable, ColumnMapper
    core/
      algorithms/              # PURE TypeScript (tanpa impor React)
        types.ts               # Kontrak umum TraceStep<T>
        classic/               # search, aoStar, expertSystem (chaining, bayes, cf, ds), csp, fuzzy, ga, perceptron
        ml/                    # linearReg, logisticReg, knn, kmeans, naiveBayes, decisionTree, metrics
        dl/                    # activations, neuralNet, optimizers, conv2d
        genai/                 # tokenizer, embedding, attention, sampling, ragDemo
      data/                    # parser (csv/tsv/json/xlsx lazy), validator, presets
      storage/                 # indexedDb datasets, localStorage preferences
    content/
      menus/
        aiKlasik.ts            # Persiapan, Teori, Daftar Simulator, Glosarium
        machineLearning.ts
        deepLearning.ts
        generativeAi.ts
    features/
      home/                    # Beranda Peta Belajar 4 Menu
      menu/                    # MenuWorkspacePage (template 4 tahap seragam)
      simulators/
        classic/
        ml/
        dl/
        genai/
      glossary/                # GlobalGlossaryModal & MenuGlossaryTab
    tests/
      algorithms/              # Unit test Vitest untuk seluruh perhitungan inti
      data/                    # Unit test parser CSV/TSV/JSON & validasi skema
```

**Kontrak `TraceStep<T>` (inti fitur step-by-step):**
```ts
export interface TraceStep<TState> {
  stepIndex: number;
  title: string;          // Judul singkat langkah (Bahasa Indonesia)
  formulaLatex?: string;  // Rumus KaTeX simbolik atau terisi angka aktual
  explanation: string;    // Penjelasan ramah mahasiswa
  phase?: 'forward' | 'loss' | 'backward' | 'update' | 'info';
  state: TState;          // Snapshot nilai untuk merender visualisasi di langkah ini
}
```
Dengan kontrak ini, seluruh visualisasi dapat digeser maju/mundur/diputar ulang secara deterministik, dan pengujian otomatis langsung memverifikasi angka yang ditampilkan ke mahasiswa.

---

## 7. Penanganan Error, State UI & Aksesibilitas (antislop)
- Setiap simulator dan pemuat data menerapkan 3 state wajib (**R-27**):
  - **Empty:** misalnya belum ada dataset unggahan, atau pencarian glosarium tanpa hasil (dengan tombol reset filter / muat preset).
  - **Loading:** indikator singkat saat memuat modul lazy (`xlsx` atau chunk simulator) dan memproses file besar.
  - **Error:** pesan Bahasa Indonesia jelas jika file tidak didukung, kolom numerik berisi teks tidak valid, nilai parameter di luar batas (mis. `k > jumlah data` pada KNN), atau terjadi divergensi numerik (`NaN` / `Infinity` akibat *learning rate* terlalu besar pada Gradient Descent, langsung diberi saran mengecilkan `learning rate`).
- **Aksesibilitas (R-25, R-32, R-34):** Kontras teks WCAG AA terverifikasi di kedua mode (Light & Dark), navigasi keyboard penuh, `focus-visible` ring tegas, dan `Escape` menutup modal/drawer.
- **Kejujuran Konten (R-17, R-36, R-38):** Tidak ada statistik pengguna fiktif, testimoni fiktif, atau klaim keamanan palsu. Data contoh/preset di simulator diberi label jelas sebagai *Data Contoh Lab* / *Preset Simulasi*. Simulasi Gen AI menyatakan secara jujur bahwa bobot embedding, attention, dan logits adalah data edukatif tereduksi untuk memahami mekanisme matematis Transformer di browser.

---

## 8. Strategi Implementasi Bertahap (3 Milestone)
Arsitektur dirancang utuh untuk keempat menu; eksekusi kode dilakukan dalam 3 milestone agar setiap fitur selesai teruji sebelum melanjut:

1. **Milestone 1 (Fondasi & Inti Lab):**
   - Setup Vite + React + TS + Tailwind v4 + `vite-plugin-pwa` + KaTeX + Vitest + token `DESIGN.md` (Light/Dark + Mode Proyektor)
   - Shell 4 menu, Beranda, pencarian glosarium global, dan template 4 tahap seragam beserta seluruh konten **Persiapan Belajar**, **Poin Teori**, dan **Glosarium** untuk keempat menu
   - Engine data dinamis lengkap (Preset + Edit Tabel + CSV/TSV/JSON + lazy XLSX + IndexedDB)
   - Simulator inti: **Forward & Backpropagation Neural Network**, **Gradient Descent & Optimizer**, **Search BFS/DFS/UCS/Greedy/A***, **Logika Fuzzy (Mamdani)**, **Linear Regression**, **Perceptron Klasik**
2. **Milestone 2 (AI Klasik & Machine Learning Lengkap):**
   - Simulator AI Klasik: **AO\***, **Sistem Pakar (Forward/Backward Chaining + Bayes, CF, Dempster-Shafer)**, **CSP**, **Algoritma Genetika**
   - Simulator Machine Learning: **Logistic Regression**, **KNN**, **K-Means**, **Naive Bayes**, **Decision Tree (Entropy/Gain)**, **Confusion Matrix & Evaluasi**
3. **Milestone 3 (Deep Learning & Generative AI Modern + Delivery Gate):**
   - Simulator Deep Learning: **Activation Function Explorer**, **CNN Convolution & Pooling Stepper**
   - Simulator Generative AI: **Tokenizer & Embedding Space**, **Self-Attention (Q, K, V) + Causal Mask**, **Sampling (Temperature, Top-K, Top-P)**, **Alur RAG**
   - Verifikasi lengkap antislop Delivery Gate: build produksi, console bersih, uji klik semua elemen interaktif, uji Light & Dark mode, uji responsif mobile, uji instalabilitas & offline PWA

---

## 9. Pengujian & Kriteria Verifikasi
- **Unit Test (`vitest`):**
  - Verifikasi **gradient check** (gradien analitik backpropagation vs gradien numerik finite difference, toleransi `< 1e-5`).
  - Verifikasi optimalitas jalur **A\*** dan **UCS**, serta urutan traversal **BFS/DFS**.
  - Verifikasi **Fuzzy Mamdani** (derajat keanggotaan dan centroid pada kasus referensi).
  - Verifikasi **Bayes, Certainty Factor, Dempster-Shafer** (termasuk deteksi konflik $K$).
  - Verifikasi **Linear/Logistic Regression, KNN, K-Means, Naive Bayes, Decision Tree, Confusion Matrix**.
  - Verifikasi **Softmax** (jumlah probabilitas `= 1`), **Scaled Dot-Product Attention**, **Temperature/Top-K/Top-P**, dan **Cosine Similarity**.
  - Verifikasi parser CSV/TSV/JSON (valid, kosong, delimiter berbeda, tipe kolom campuran, dan file tidak valid).
- **Verifikasi UI & PWA:**
  - `tsc --noEmit` & `npm run build` tanpa error.
  - Uji manual/browser semua rute, tab 4 tahap, kontrol step-by-step, modal glosarium, unggah dataset, Mode Proyektor, toggle Light/Dark, serta lebar layar mobile (`375px`).
  - Audit Service Worker & manifest PWA (manifest valid, ikon tersedia, offline cache aktif).

---

## 10. Pertanyaan Terbuka / Catatan Implementasi
- Folder `D:\Project\DeepLab` saat ini belum menjadi repository git; inisialisasi git (`git init`) bisa dilakukan saat memulai implementasi jika pengguna menginginkannya untuk deploy ke GitHub + Cloudflare Pages/Vercel.
- File ikon PWA di `public/icons/` akan dibuat sebagai ikon geometris sederhana bertema huruf `D` dengan warna `#1D4ED8` (sesuai arah visual DeepLab) agar tidak memakai ilustrasi AI klise.
