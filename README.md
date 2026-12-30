# DeepLab: Platform PWA Praktikum Kecerdasan Buatan

**DeepLab** adalah website Progressive Web App (PWA) 100% client-side (tanpa database dan siap berjalan offline) yang dirancang untuk membantu asisten laboratorium dan mahasiswa mempelajari cara kerja algoritma AI secara bertahap dan interaktif.

## Struktur Modul Pembelajaran

1. **AI Klasik**: Pengenalan AI, Ruang Masalah, Pencarian Buta & Heuristik, Graph And-Or/AO*, Representasi Pengetahuan, Sistem Pakar & Ketidakpastian (Bayes, CF, Dempster-Shafer), CSP, Logika Fuzzy, Algoritma Genetika, serta Perceptron sebagai jembatan ke Deep Learning.
2. **Machine Learning**: Pengenalan ML, Jenis ML, Underfitting/Overfitting & Bias-Variance, Regresi, Klasifikasi, Clustering (K-Means & DBSCAN), Evaluasi (Confusion Matrix), dan jembatan menuju Deep Learning.
3. **Deep Learning**: Perceptron & MLP, Fungsi Aktivasi & Turunan, Forward & Backpropagation (Chain Rule), Gradient Descent & Optimizer (SGD, Momentum, Adam), CNN, dan Regularisasi.
4. **Generative AI**: Tokenisasi & Embedding, Cosine Similarity, Arsitektur Transformer & Self-Attention (Q, K, V), Strategi Sampling (Temperature, Top-K, Top-P), dan alur Retrieval-Augmented Generation (RAG).

## Fitur Utama

- **Dark Mode Default & Light Mode**: palet cobalt akademik yang kontras dan nyaman dibaca di kelas maupun di perangkat pribadi.
- **Pencarian Global (`Cari`)**: mencari Persiapan Belajar, materi di seluruh modul, simulator, dan istilah glosarium dengan cepat.
- **Deepy (Asisten Modul AI)**: panel chatbot interaktif yang terisolasi sesuai materi modul aktif, mendukung API key pribadi dari **Groq** atau **Gemini** yang disimpan secara lokal di browser.
- **Data Dinamis Lokal**: preset praktikum, editor tabel, serta impor **CSV, TSV, JSON, dan Excel (`.xlsx`/`.xls`)** langsung di browser (disimpan di `IndexedDB`).
- **Mini IDE & Evaluasi Mandiri**: latihan melengkapi kode/pertanyaan pemahaman pada alur modul sebelum melanjutkan ke materi berikutnya.
- **15 Simulator Interaktif**:
  - AI Klasik: `Search Graph` (BFS, DFS, UCS, Greedy BFS, A*), `Fuzzy Mamdani`, dan `Perceptron`.
  - Machine Learning: `Linear Regression`, `KNN`, `Confusion Matrix`, dan `Clustering` (K-Means / DBSCAN).
  - Deep Learning: `Activation Explorer`, `Forward & Backpropagation` (2-2-1 MLP), `Gradient Descent & Optimizer`, dan `CNN Convolution Stepper`.
  - Generative AI: `Tokenizer & Embedding`, `Self-Attention (Q, K, V)`, `Sampling` (Temperature, Top-K, Top-P), dan `RAG Flow`.
- **Siap Offline (PWA)**: aset statis, font lokal, KaTeX, dan gambar di-precache menggunakan `vite-plugin-pwa`.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Pengujian & Build Produksi

```bash
npm test          # Jalankan unit & integration test (Vitest)
npm run typecheck # Periksa tipe TypeScript
npm run build     # Build produksi ke folder dist/ beserta PWA Service Worker
npm run preview   # Pratinjau hasil build produksi secara lokal
```

## Deployment

Aplikasi ini dikonfigurasi untuk deploy statis di **Vercel** (melalui `vercel.json`):

- Build command: `npm run build`
- Output directory: `dist`
- Framework preset: `Vite`

Karena menggunakan `HashRouter` dan `base: './'`, hasil build `dist/` juga kompatibel dengan layanan statis lain seperti Cloudflare Pages dan GitHub Pages.

## Tim Pengembang

- **M. Sohibbal** (Teknik Informatika 2023) - Komputasi Cerdas dan Visualisasi
- **Muhamad Radityo Pratama** (Teknik Informatika 2024) - Komputasi Cerdas dan Visualisasi
