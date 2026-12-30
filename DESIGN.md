# DESIGN.md: DeepLab

Dokumen arah visual resmi untuk **DeepLab**, platform PWA praktikum Kecerdasan Buatan, Machine Learning, Deep Learning, dan Generative AI.

## 1. Identitas & Karakter Produk
- **Nama produk:** DeepLab
- **Logo:** Wordmark teks bersih `DeepLab` dalam font `Plus Jakarta Sans` (weight 700, tracking ketat `-0.02em`), tanpa ikon sparkle, robot, orb, atau efek glow.
- **Pengguna utama:** Asisten laboratorium (demo langsung melalui proyektor kelas) dan mahasiswa Teknik Informatika semester 5+ (belajar mandiri di laptop maupun ponsel).
- **Kepribadian visual:** Akademis, tenang, presisi, seperti buku praktikum digital modern. Kejelasan angka, rumus, dan alur langkah algoritma selalu diutamakan di atas dekorasi.

## 2. Dials (antislop)
- **ENERGY: 2 (Tenang & fokus)** : Kontras teks tinggi dan ruang bernapas lega agar nyaman dilihat mahasiswa dari barisan belakang kelas maupun layar ponsel.
- **RHYTHM: 2 (Terstruktur dengan variasi berbasis fungsi)** : Halaman Beranda menampilkan peta 4 menu utama dengan hierarki jelas; halaman menu memakai alur 4 tahap seragam (Persiapan, Teori, Simulator, Glosarium) dengan komposisi panel yang mengikuti kebutuhan masing-masing simulator.
- **MOTION: 1 (Fungsional terbatas)** : Animasi hanya digunakan untuk membantu mata mengikuti perubahan langkah algoritma (perpindahan node aktif pada BFS/A*, perubahan bobot dan gradien pada Forward/Backpropagation, perpindahan titik pada Gradient Descent, transisi tab dan drawer). Tidak ada dekorasi floating, bounce, atau fade-up template pada setiap elemen.

## 3. Palet Warna (Solid, Tanpa Gradien AI)
Seluruh permukaan memakai warna solid rata. Gradien biru-ungu, orb radial, dan efek glow dilarang.

### Light Mode (Default, Optimal Proyektor Kelas)
| Peran | Hex | Alasan / Tujuan |
| :--- | :--- | :--- |
| Background utama (`--bg`) | `#F7F8FA` | Mengurangi silau putih murni pada proyektor sekaligus menjaga kontras baca. |
| Surface kartu / panel (`--surface`) | `#FFFFFF` | Memisahkan area konten dan kanvas simulator dari latar halaman. |
| Surface sekunder (`--surface-muted`) | `#EEF1F5` | Area input, header tabel, dan panel log langkah perhitungan. |
| Garis batas (`--border`) | `#D5DCE6` | Pemisah struktural tajam tanpa bergantung pada bayangan besar. |
| Teks utama (`--text`) | `#111827` | Kontras tinggi (> 15:1 terhadap `#FFFFFF`) untuk keterbacaan proyektor. |
| Teks sekunder (`--text-muted`) | `#4B5563` | Kontras > 7:1 terhadap `#FFFFFF` (memenuhi WCAG AA). |
| Aksen tunggal (`--accent`) | `#1D4ED8` | Biru kobalt akademis solid untuk navigasi aktif, tombol utama, dan focus ring. |
| Aksen hover (`--accent-hover`) | `#1E40AF` | Umpan balik status hover/active yang jelas. |
| Aksen latar lembut (`--accent-soft`) | `#E8F0FE` | Penanda item tab/step aktif (teks di atasnya tetap `#1E3A8A`). |

### Dark Mode (Toggle Penuh, Terverifikasi R-34)
| Peran | Hex | Alasan / Tujuan |
| :--- | :--- | :--- |
| Background utama (`--bg`) | `#0F141C` | Latar gelap netral kebiruan yang tidak hitam pekat sehingga mata tidak cepat lelah. |
| Surface kartu / panel (`--surface`) | `#171E29` | Memisahkan panel simulator dan teori dari latar halaman. |
| Surface sekunder (`--surface-muted`) | `#1F2937` | Area input, header tabel, dan log langkah. |
| Garis batas (`--border`) | `#2E3A4B` | Pemisah komponen yang tegas di mode gelap. |
| Teks utama (`--text`) | `#F1F5F9` | Kontras tinggi terhadap `#171E29`. |
| Teks sekunder (`--text-muted`) | `#CBD5E1` | Kontras > 9:1 terhadap `#171E29` (memenuhi WCAG AA). |
| Aksen tunggal (`--accent`) | `#60A5FA` | Biru kobalt terang agar tetap terbaca tajam di latar gelap (teks tombol `#0F141C`). |
| Aksen hover (`--accent-hover`) | `#93C5FD` | Umpan balik hover yang jelas. |
| Aksen latar lembut (`--accent-soft`) | `#1E2F4A` | Penanda tab/step aktif (teks `#DBEAFE`). |

### Warna Semantik Khusus Visualisasi Matematis
Digunakan hanya untuk membedakan peran matematis pada kanvas algoritma, bukan untuk hiasan kartu atau badge pemasaran.
| Makna Visualisasi | Light | Dark | Contoh Pemakaian |
| :--- | :--- | :--- | :--- |
| Forward / Positif / Tercapai | `#0F766E` | `#2DD4BF` | Aliran Forward Pass, bobot positif, jalur solusi A*, status konvergen. |
| Backward / Gradien / Error | `#BE123C` | `#FB7185` | Aliran Backpropagation, gradien error, bobot negatif, titik melenceng. |
| Peringatan / Frontier / Himpunan B | `#B45309` | `#FBBF24` | Node frontier pada pencarian, nilai ambang batas, kelas ke-2. |
| Kelas Tambahan (terbatas) | `#5B21B6` | `#A78BFA` | Hanya dipakai jika scatter plot / cluster membutuhkan kelas ke-3+. |

Catatan aksesibilitas: setiap penanda kelas/status pada grafik tidak hanya mengandalkan warna, tetapi juga bentuk simbol (lingkaran, persegi, segitiga) atau label teks singkat.

## 4. Tipografi
- **UI & Heading:** `Plus Jakarta Sans` (alasan: proporsi huruf terbuka dan keterbacaan sangat baik untuk Bahasa Indonesia di layar laptop, ponsel, maupun proyektor).
- **Angka, Indeks Matriks, Tabel, Token ID:** `IBM Plex Mono` dengan `font-variant-numeric: tabular-nums` (alasan: kolom angka perhitungan Forward/Backprop, matriks bobot, dan tabel probabilitas selalu lurus sejajar saat nilai berubah).
- **Rumus Matematika:** `KaTeX` lokal (alasan: notasi pecahan, sigma, turunan parsial, dan matriks tampil tajam di semua resolusi serta bekerja offline).
- **Skala Minimum:**
  - Teks isi normal: `15px` sampai `16px` (`line-height: 1.65`).
  - Label kecil/caption: tidak di bawah `12px` dengan kontras >= 4.5:1.
  - **Mode Proyektor:** memperbesar basis font root sebesar ~15% dan memfokuskan area simulasi agar jelas dibaca dari jarak ruang kelas.

## 5. Elevation, Border Radius & Permukaan
- **Border Radius (konsisten, tidak semua pill):**
  - Panel/kartu utama & kanvas simulator: `10px`.
  - Tombol, input, select, dan item navigasi: `6px`.
  - Tag status fungsional kecil (mis. jenis dataset atau kategori glosarium): `4px`.
  - Node neuron / titik data scatter: `9999px` (murni karena bentuk geometris graf).
- **Bayangan (R-12):** Default rata dengan garis batas `1px solid var(--border)`. Bayangan tipis hanya dipakai pada elemen melayang sementara: modal, drawer navigasi mobile, dan popover tooltip glosarium.
- **Glassmorphism (R-10) & Glow (R-13):** Tidak digunakan sebagai estetika halaman. Backdrop blur maksimal 1 elemen (overlay modal) untuk memusatkan fokus.
- **Latar Belakang (R-07):** Polos tanpa grid dekoratif, dot pattern, atau blob. Garis kisi koordinat hanya muncul di dalam kanvas grafik/kontur algoritma karena memang berfungsi membaca nilai sumbu.

## 6. Navigasi & Pola Komponen
- **Navbar Atas:** Wordmark `DeepLab`, 4 menu utama (`AI Klasik`, `Machine Learning`, `Deep Learning`, `Generative AI`), tombol `Glosarium` (pencarian cepat lintas menu), tombol `Mode Proyektor`, dan toggle `Tema`. Tidak ada tautan mati atau halaman placeholder.
- **Ikonografi (R-04):** Hanya ikon fungsional sederhana dengan stroke seragam yang relevan langsung dengan kontrol (play, pause, step back/forward, reset, upload, sun/moon, expand proyektor, search, menu mobile). Hindari ikon dekoratif sparkle/robot/magic.
- **Panah Tombol (R-08):** Tidak dipasang otomatis di setiap tombol. Hanya dipakai untuk kontrol navigasi langkah (Sebelumnya/Berikutnya) dan tautan jembatan antar bab (mis. JST klasik ke Deep Learning).
- **Badge (R-09):** Hanya untuk metadata nyata (contoh: `Format: CSV`, `Prasyarat`, `Offline Ready`). Tidak ada badge "AI Powered", "Beta", atau "New".
- **Aksesibilitas & Mobile (R-03, R-32):**
  - Target sentuh minimum `44px x 44px` pada ponsel.
  - Tidak ada horizontal overflow pada lebar `360px` ke atas (tabel lebar dan rumus panjang berada di wadah `overflow-x: auto`).
  - Semua tombol, tab, modal, dan slider dapat dioperasikan dengan keyboard (`Tab`, `Enter`, `Space`, `Escape`) dengan `focus-visible` ring biru kobalt `2px` yang jelas.
- **State Lengkap Data (R-27):** Komponen pemuat data, pencarian glosarium, dan tabel simulator selalu menyediakan state `Empty`, `Loading`, dan `Error` dengan pesan Bahasa Indonesia yang jelas dan solusi tindakan.
