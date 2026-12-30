# DeepLab: Website PWA Praktikum Kecerdasan Buatan

**DeepLab** adalah website Progressive Web App (PWA) 100% client-side (tanpa database, dapat berjalan offline) yang dirancang untuk membantu asisten laboratorium mengajar dan mahasiswa memahami algoritma AI secara bertahap.

## Struktur 4 Menu Utama
Setiap menu menggunakan alur belajar seragam: **1. Persiapan Belajar**, **2. Pengenalan & Poin Teori**, **3. Simulator Interaktif**, dan **4. Glosarium Menu**.

1. **AI Klasik** (mengacu penuh ke Silabus Kecerdasan Buatan TIS31233): Pengenalan AI, Ruang Masalah, Pencarian Buta & Heuristik, Graph And-Or/AO*, Representasi Pengetahuan, Sistem Pakar & Ketidakpastian (Bayes, CF, Dempster-Shafer), CSP, Logika Fuzzy, Algoritma Genetika, dan Jaringan Syaraf Tiruan (jembatan ke Deep Learning).
2. **Machine Learning**: Pipeline ML, Bias-Variance, Regresi, Klasifikasi, Clustering, Evaluasi (Confusion Matrix, Precision/Recall/F1).
3. **Deep Learning**: MLP, Fungsi Aktivasi & Turunan, Forward & Backpropagation (Chain Rule), Gradient Descent & Optimizer (SGD, Momentum, Adam), CNN & Regularisasi.
4. **Generative AI**: NLP & Tokenisasi, Embedding & Cosine Similarity, Transformer & Self-Attention (Q, K, V), Sampling (Temperature, Top-K, Top-P), RAG, dan etika AI.

## Fitur Inti (Milestone 1)
- **Mode Proyektor:** memperbesar ukuran teks dan menyembunyikan navigasi sekunder agar nyaman dibaca dari barisan belakang kelas.
- **Light Mode (default) & Dark Mode:** kontras tinggi sesuai `DESIGN.md` tanpa gradien berlebihan khas AI.
- **Data Dinamis Lokal:** preset lab, edit tabel langsung, serta unggah **CSV, TSV, JSON, dan Excel (.xlsx/.xls)** hingga 5 MB (library `xlsx` dimuat lazy). Data tersimpan di `IndexedDB` browser.
- **Glosarium Lintas Menu:** dapat dibuka kapan saja lewat tombol **Glosarium** atau pintasan keyboard `Ctrl+K` / `/`.
- **6 Simulator Interaktif Aktif:**
  - Neural Network: Forward & Backpropagation Step-by-Step (2-2-1 MLP)
  - Gradient Descent & Optimizer Race (SGD vs Momentum vs Adam)
  - Search Graph Visualizer (BFS, DFS, UCS, Greedy BFS, A*)
  - Logika Fuzzy Mamdani (Kontrol Kipas Ruang Server)
  - Perceptron Klasik (AND, OR, dan pembuktian batas XOR)
  - Linear Regression + Gradient Descent (dengan Data Dinamis)

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Pengujian & Build Produksi
```bash
npm test          # Jalankan seluruh unit test Vitest
npm run typecheck # Periksa tipe TypeScript
npm run build     # Build produksi ke folder dist/ (beserta manifest & Service Worker PWA)
npm run preview   # Pratinjau build produksi secara lokal
```

## Deploy Gratis (Tanpa Database)
Karena aplikasi menggunakan `HashRouter` dan seluruh perhitungan berjalan di browser, folder `dist/` dapat di-deploy langsung ke layanan hosting statis gratis:

- **Cloudflare Pages (Direkomendasikan):**
  - Build command: `npm run build`
  - Build output directory: `dist`
- **Vercel:**
  - Framework Preset: `Vite`
  - Output Directory: `dist`
- **GitHub Pages:**
  - Sudah dikonfigurasi dengan `base: './'` di `vite.config.ts` sehingga aman di subpath repositori.

## Status Pengembangan
- **Milestone 1 (Selesai):** Fondasi PWA, `DESIGN.md`, 4 menu × 4 tahap, data dinamis multi-format, glosarium lintas menu, dan 6 simulator inti.
- **Milestone 2 (Terjadwal):** Sistem Pakar & Ketidakpastian (Chaining, Bayes, CF, Dempster-Shafer), AO*, CSP, Algoritma Genetika, Logistic Regression, KNN, K-Means, Naive Bayes, Decision Tree, dan Confusion Matrix.
- **Milestone 3 (Terjadwal):** Activation Explorer, CNN Convolution Stepper, Tokenizer & Embedding Space, Self-Attention (Q, K, V), Next-Token Sampling, dan alur RAG.
