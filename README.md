<div align="center">
  <img src="./public/icons/icon-192.svg" alt="Logo DeepLab" width="84" height="84" />
  <h1>DeepLab</h1>
  <p>Platform Progressive Web App (PWA) interaktif untuk praktikum Kecerdasan Buatan, Machine Learning, Deep Learning, dan Generative AI.</p>
  <p>
    <img src="https://img.shields.io/badge/PWA-Offline%20Ready-1D4ED8?style=flat-square" alt="PWA Offline Ready" />
    <img src="https://img.shields.io/badge/Architecture-100%25%20Client--Side-1E293B?style=flat-square" alt="Client-Side" />
    <img src="https://img.shields.io/badge/Database-None-334155?style=flat-square" alt="No Database" />
    <img src="https://img.shields.io/badge/Deploy-Vercel-0F172A?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

---

## Tentang DeepLab

**DeepLab** dirancang untuk membantu asisten laboratorium mengajar dan mahasiswa memahami cara kerja algoritma AI secara bertahap, terukur, dan visual langsung dari browser.

- **Tanpa backend dan database**: seluruh perhitungan algoritma, penyimpanan progres, serta pengelolaan dataset berjalan sepenuhnya di sisi klien (`localStorage` dan `IndexedDB`).
- **Pendekatan visual dan terstruktur**: setiap modul memadukan materi teori, persamaan matematis (`KaTeX`), simulator interaktif, serta evaluasi pemahaman sebelum berlanjut ke tahap berikutnya.
- **Siap pakai untuk ruang kelas**: mendukung Dark Mode default dengan opsi Light Mode, desain akademik kontras tinggi, serta navigasi responsif di desktop, tablet, dan ponsel.

## Tech Stack

**Core & Antarmuka**

![React](https://img.shields.io/badge/React-19.0-1D4ED8?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-1E40AF?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.2-334155?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1-0F766E?style=flat-square&logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router-7.4-1E293B?style=flat-square&logo=reactrouter&logoColor=white)

**Visualisasi, Matematika & Data**

![KaTeX](https://img.shields.io/badge/KaTeX-0.16-1E293B?style=flat-square)
![Recharts](https://img.shields.io/badge/Recharts-2.15-1D4ED8?style=flat-square)
![PapaParse](https://img.shields.io/badge/PapaParse-5.5-334155?style=flat-square)
![SheetJS](https://img.shields.io/badge/SheetJS%20(xlsx)-0.18-0F766E?style=flat-square)
![Lucide](https://img.shields.io/badge/Lucide%20React-0.487-1E293B?style=flat-square)

**Offline, Pengujian & AI Assistant (BYOK)**

![Vite PWA](https://img.shields.io/badge/Vite%20PWA-Workbox-1D4ED8?style=flat-square&logo=pwa&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-3.0-1E40AF?style=flat-square&logo=vitest&logoColor=white)
![Testing Library](https://img.shields.io/badge/Testing%20Library-16.3-334155?style=flat-square&logo=testinglibrary&logoColor=white)
![Groq API](https://img.shields.io/badge/Groq%20API-BYOK-0F172A?style=flat-square)
![Gemini API](https://img.shields.io/badge/Gemini%20API-BYOK-1D4ED8?style=flat-square&logo=googlegemini&logoColor=white)

## Fitur Utama

- **Landing page interaktif**: menampilkan alur kurikulum, pratinjau visual cara kerja algoritma dengan sumbu grafik yang jelas, serta profil tim pengembang.
- **Dark Mode default & Light Mode**: palet warna cobalt akademik yang konsisten dan mudah dibaca di kedua tema.
- **Pencarian global (`Cari`)**: mencari Persiapan Belajar, materi di seluruh modul, simulator, dan istilah glosarium dari satu jendela.
- **Deepy (asisten modul AI)**: panel chat yang hanya menjawab dalam lingkup materi aktif, mendukung API key pribadi dari Groq atau Gemini yang disimpan lokal di browser.
- **Data dinamis lokal**: menyediakan preset praktikum, editor tabel langsung, dan impor berkas **CSV, TSV, JSON, serta Excel (`.xlsx`/`.xls`)** secara lokal.
- **Evaluasi mandiri & Mini IDE**: latihan pertanyaan pemahaman dan pelengkapan kode sebelum membuka materi berikutnya.
- **Dukungan offline (PWA)**: bundle aplikasi, font lokal (`Plus Jakarta Sans` dan `IBM Plex Mono`), stylesheet `KaTeX`, serta gambar di-precache menggunakan `vite-plugin-pwa`.

## Struktur Modul & Simulator

DeepLab mencakup **4 modul utama** dan **15 simulator interaktif**:

| Modul | Cakupan Materi | Simulator Interaktif |
| --- | --- | --- |
| **AI Klasik** | Pengenalan AI, Ruang Masalah, Pencarian Buta & Heuristik, Graph And-Or/AO*, Representasi Pengetahuan, Sistem Pakar & Ketidakpastian (Bayes, CF, Dempster-Shafer), CSP, Logika Fuzzy, Algoritma Genetika, Perceptron | Search Graph (BFS, DFS, UCS, Greedy BFS, A*), Fuzzy Mamdani, Perceptron |
| **Machine Learning** | Pengenalan ML, Jenis ML, Underfitting/Overfitting & Bias-Variance, Regresi, Klasifikasi, Clustering, Evaluasi Model, Jembatan ke Deep Learning | Linear Regression, KNN, Confusion Matrix, Clustering (K-Means & DBSCAN) |
| **Deep Learning** | Perceptron & MLP, Fungsi Aktivasi & Turunan, Forward & Backpropagation (Chain Rule), Gradient Descent & Optimizer, CNN, Regularisasi | Activation Explorer, Forward & Backpropagation (2-2-1 MLP), Gradient Descent & Optimizer, CNN Convolution Stepper |
| **Generative AI** | Tokenisasi & Embedding, Cosine Similarity, Transformer & Self-Attention (Q, K, V), Strategi Sampling, Alur RAG | Tokenizer & Embedding, Self-Attention (Q, K, V), Sampling (Temperature, Top-K, Top-P), RAG Flow |

## Menjalankan Secara Lokal

- Pastikan **Node.js** versi LTS sudah terpasang.
- Clone repositori, pasang dependensi, lalu jalankan server pengembangan:

```bash
git clone https://github.com/Sohibbal/DeepLab.git
cd DeepLab
npm install
npm run dev
```

## Skrip Pengembangan

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite secara lokal |
| `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm test` | Menjalankan seluruh unit dan integration test dengan Vitest |
| `npm run test:watch` | Menjalankan Vitest dalam mode watch |
| `npm run build` | Typecheck sekaligus build produksi ke `dist/` beserta Service Worker PWA |
| `npm run preview` | Menampilkan pratinjau hasil build produksi secara lokal |

## Deployment

Proyek ini sudah dikonfigurasi untuk deployment statis di **Vercel** melalui `vercel.json`:

- **Framework preset**: `Vite`
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Header cache**: `sw.js` memakai `Cache-Control: public, max-age=0, must-revalidate` dan `manifest.webmanifest` dikirim dengan `application/manifest+json`.
- **Alternatif hosting**: karena menggunakan `HashRouter` dan `base: './'`, hasil build `dist/` juga kompatibel dengan Cloudflare Pages maupun GitHub Pages.

## Tim Pengembang

| Nama | Program Studi | Bidang | Email |
| --- | --- | --- | --- |
| **M. Sohibbal** | Teknik Informatika 2023 | Komputasi Cerdas dan Visualisasi | `m.sohibbal5312@student.unri.ac.id` |
| **Muhamad Radityo Pratama** | Teknik Informatika 2024 | Komputasi Cerdas dan Visualisasi | `muhamad.radityo0908@student.unri.ac.id` |
