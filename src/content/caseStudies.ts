import type { CaseStudyBlock, MediaSlot } from './types';

export const MODULE_MEDIA_SLOTS: Record<string, MediaSlot> = {
  // AI Klasik
  'ak-pengenalan': {
    kind: 'image',
    title: 'Diagram Ruang Lingkup AI, Machine Learning, Deep Learning, dan Generative AI',
    caption: 'Placeholder gambar/video: pasang diagram irisan hierarki AI -> ML -> DL -> Generative AI di sini.',
  },
  'ak-ruang-masalah': {
    kind: 'image',
    title: 'Diagram Perbandingan Tree vs Graph pada State Space',
    caption: 'Placeholder gambar: ilustrasi pohon pencarian tanpa siklus vs graf dengan jalur berulang.',
  },
  'ak-and-or': {
    kind: 'image',
    title: 'Diagram Graph AND-OR dan Alur Reduksi AO*',
    caption: 'Placeholder gambar/video: visualisasi cabang OR alternatif dan busur AND wajib.',
  },
  'ak-representasi': {
    kind: 'image',
    title: 'Diagram Jaringan Semantik & Struktur Frame Akademik',
    caption: 'Placeholder gambar: hubungan node-relasi berlabel dan slot-nilai pada Frame.',
  },
  'ak-sistem-pakar': {
    kind: 'image',
    title: 'Arsitektur Sistem Pakar (Knowledge Base & Inference Engine)',
    caption: 'Placeholder gambar: alur Forward Chaining dan Backward Chaining dari user ke basis pengetahuan.',
  },
  'ak-ketidakpastian': {
    kind: 'image',
    title: 'Visualisasi Teorema Bayes dan Interval Belief-Plausibility',
    caption: 'Placeholder gambar: diagram prior ke posterior serta rentang [Bel(A), Pl(A)] Dempster-Shafer.',
  },
  'ak-csp': {
    kind: 'image',
    title: 'Ilustrasi Pewarnaan Peta & Pemangkasan Domain CSP',
    caption: 'Placeholder gambar: perbandingan Backtracking biasa dengan Forward Checking pada 3 variabel.',
  },
  'ak-genetika': {
    kind: 'image',
    title: 'Siklus Evolusi Algoritma Genetika',
    caption: 'Placeholder gambar/video: populasi awal -> evaluasi fitness -> seleksi -> crossover -> mutasi.',
  },
  // Machine Learning
  'ml-pengenalan': {
    kind: 'image',
    title: 'Diagram Pemrograman Tradisional vs Machine Learning & Pipeline ML',
    caption: 'Placeholder gambar: perbandingan input-output rule-based vs ML serta urutan Kumpul Data -> EDA -> Split -> Train -> Evaluasi.',
  },
  'ml-jenis': {
    kind: 'image',
    title: 'Peta Taksonomi Jenis-Jenis Machine Learning',
    caption: 'Placeholder gambar: Supervised (Regresi, Klasifikasi), Unsupervised (Clustering, Reduksi Dimensi), Semi-Supervised, dan Reinforcement Learning.',
  },
  'ml-bias-variance': {
    kind: 'image',
    title: 'Kurva Underfitting, Optimal Fit, Overfitting & Target Bias-Variance',
    caption: 'Placeholder gambar: perbandingan error data latih vs error data validasi.',
  },
  'ml-transisi-dl': {
    kind: 'image',
    title: 'Perbandingan Feature Engineering Manual (ML) vs Otomatis (Deep Learning)',
    caption: 'Placeholder gambar: mengapa data gambar/audio/teks mendorong lahirnya arsitektur jaringan syaraf dalam.',
  },
  // Deep Learning
  'dl-pengenalan': {
    kind: 'image',
    title: 'Arsitektur Single Perceptron vs MLP vs Deep Neural Network',
    caption: 'Placeholder gambar: menunjukkan penambahan hidden layer untuk mempelajari fitur bertingkat.',
  },
  'dl-transisi-genai': {
    kind: 'image',
    title: 'Evolusi Sekuensial RNN menuju Paralelisasi Transformer / Self-Attention',
    caption: 'Placeholder gambar: alasan model bahasa modern beralih dari RNN/LSTM ke arsitektur Transformer.',
  },
  // Generative AI
  'gen-evolusi': {
    kind: 'image',
    title: 'Garis Waktu Evolusi Generative AI (VAE, GAN, Diffusion, LLM)',
    caption: 'Placeholder gambar: perbandingan alur generasi data antar keluarga model generatif.',
  },
  'gen-token': {
    kind: 'image',
    title: 'Ilustrasi Subword Tokenization & Peta Vektor Embedding',
    caption: 'Placeholder gambar: kalimat -> token ID -> posisi vektor bermakna dekat di ruang 2D.',
  },
  'gen-transformer': {
    kind: 'image',
    title: 'Arsitektur Blok Transformer & Scaled Dot-Product Attention',
    caption: 'Placeholder gambar/video: alur Q, K, V, Causal Mask, Residual, dan LayerNorm.',
  },
  'gen-sampling': {
    kind: 'image',
    title: 'Grafik Pengaruh Temperature, Top-K, dan Top-P pada Logits',
    caption: 'Placeholder gambar: perubahan keruncingan distribusi probabilitas token berikutnya.',
  },
  'gen-rag-ethics': {
    kind: 'image',
    title: 'Diagram Alur RAG (Retrieval-Augmented Generation)',
    caption: 'Placeholder gambar: Dokumen -> Chunking -> Embedding -> Retrieval -> Prompt Akhir.',
  },
};

export const MODULE_CASE_STUDIES: Record<string, CaseStudyBlock> = {
  // === AI KLASIK (11) ===
  'ak-pengenalan': {
    title: 'Memilih Pendekatan AI untuk Layanan Kampus',
    scenario:
      'Fakultas ingin membangun tiga fitur baru sekaligus: pengecekan syarat SKS otomatis, pengatur suhu ruang server yang fluktuatif, dan prediksi risiko mahasiswa cuti.',
    inputs: [
      'Syarat SKS bersifat pasti (aturan buku panduan akademik).',
      'Suhu ruang server bernilai kontinu dan samar (agak panas / lembab).',
      'Data histori akademik tersedia ribuan baris dan penuh pola tidak eksplisit.',
    ],
    steps: [
      'Gunakan aturan logika pasti (AI simbolik) untuk validasi syarat SKS karena tidak boleh ada tebakan.',
      'Gunakan Soft Computing (Logika Fuzzy) untuk kontrol kipas ruang server.',
      'Gunakan Machine Learning untuk memprediksi risiko cuti dari histori nilai dan kehadiran.',
    ],
    result:
      'Tidak semua persoalan perlu Deep Learning atau LLM. Pendekatan paling tepat dipilih sesuai kepastian aturan dan ketersediaan data.',
  },
  'ak-ruang-masalah': {
    title: 'Masalah Dua Teko Air (4 Liter dan 3 Liter)',
    scenario:
      'Diberikan dua teko tanpa garis ukur berkapasitas 4L dan 3L dengan sumber air tak terbatas. Targetnya adalah mendapatkan tepat 2L air di teko 4L.',
    inputs: [
      'Initial State: (0, 0) dengan format (isi teko 4L, isi teko 3L).',
      'Operator: isi penuh, kosongkan, atau tuang antar teko sampai salah satu penuh/kosong.',
      'Goal Test: keadaan berbentuk (2, y) untuk sembarang y.',
    ],
    steps: [
      'Dari (0, 0) -> isi teko 3L menjadi (0, 3).',
      'Tuang teko 3L ke teko 4L -> (3, 0).',
      'Isi penuh teko 3L -> (3, 3), lalu tuang ke teko 4L sampai penuh -> (4, 2).',
      'Kosongkan teko 4L -> (0, 2), lalu pindahkan 2L ke teko 4L -> (2, 0).',
    ],
    result:
      'Goal state (2, 0) tercapai dalam 6 transisi. Representasi graph mencegah pencarian berputar kembali ke (0, 0).',
  },
  'ak-pencarian': {
    title: 'Navigasi Rute Tercepat dari Gerbang ke Lab AI',
    scenario:
      'Mahasiswa baru ingin menuju Lab AI dari Gerbang kampus dengan total jarak tempuh minimum berdasarkan peta gedung dan perkiraan jarak lurus.',
    inputs: [
      'Start: Gerbang, Goal: Lab AI.',
      'Bobot edge: jarak jalan antar gedung (dalam satuan menit/langkah).',
      'Heuristik h(n): estimasi jarak langsung ke Lab AI.',
    ],
    steps: [
      'Jalankan BFS untuk melihat jalur dengan jumlah persimpangan paling sedikit.',
      'Jalankan UCS untuk menjamin total biaya g(n) terkecil tanpa heuristik.',
      'Jalankan A* yang memakai f(n) = g(n) + h(n) agar lebih terarah menuju Lab AI.',
    ],
    result:
      'A* menemukan jalur biaya optimal sama seperti UCS, tetapi biasanya mengunjungi node lebih sedikit karena dipandu heuristik admissible.',
  },
  'ak-and-or': {
    title: 'Perencanaan Perbaikan Laptop Praktikum',
    scenario:
      'Asisten lab harus memastikan laptop yang mati total dapat dipakai lagi. Ada pilihan servis cepat atau instal ulang sistem.',
    inputs: [
      'Root (OR): pilih [Ganti Adaptor] atau [Instal Ulang & Pulihkan Sistem].',
      'Sub-masalah AND: Instal ulang wajib memenuhi [Backup Data] AND [Pasang OS & Library].',
    ],
    steps: [
      'Hitung estimasi biaya tiap cabang alternatif (OR).',
      'Pada busur AND, jumlahkan seluruh biaya sub-masalah karena keduanya wajib selesai.',
      'AO* memperbarui biaya terbaik secara bottom-up lalu memilih rencana total termurah.',
    ],
    result:
      'Jika hanya adaptor yang rusak, cabang OR tunggal dipilih. Jika sistem korup, kedua sub-tugas AND harus masuk rencana.',
  },
  'ak-representasi': {
    title: 'Pemodelan Syarat Ambil Skripsi di Sistem Akademik',
    scenario:
      'Program studi ingin menyimpan aturan akademik agar mudah ditelusuri mesin: syarat mata kuliah, dosen pembimbing, dan status lulus.',
    inputs: [
      'Frame Mahasiswa: {nim, semester, sks_lulus, nilai_metopen}.',
      'Aturan Produksi: IF sks_lulus >= 110 AND nilai_metopen >= C THEN boleh_skripsi.',
    ],
    steps: [
      'Ubah data mahasiswa menjadi instance Frame dengan nilai default jika belum terisi.',
      'Evaluasi logika predikat dan aturan produksi terhadap slot Frame tersebut.',
      'Simpan relasi Mahasiswa -> mengambil -> Skripsi dalam jaringan semantik.',
    ],
    result:
      'Sistem dapat menjelaskan alasan kelayakan secara langsung karena setiap fakta dan aturan tersimpan eksplisit.',
  },
  'ak-sistem-pakar': {
    title: 'Diagnosa Gangguan Koneksi Wi-Fi Laboratorium',
    scenario:
      'Komputer praktikan tidak dapat mengakses internet saat kelas dimulai. Sistem pakar membantu asisten melacak sumber gangguan secara cepat.',
    inputs: [
      'Fakta awal: ikon Wi-Fi terhubung, ping ke router gagal, komputer lain juga gagal.',
      'Aturan R1: IF ping_router gagal AND semua_pc gagal THEN cek_router_atau_dhcp.',
      'Aturan R2: IF cek_router_atau_dhcp AND lampu_wan mati THEN gangguan_isp.',
    ],
    steps: [
      'Forward Chaining mencocokkan fakta awal dengan R1 dan menyimpulkan perlu cek router.',
      'Backward Chaining bisa dimulai dari hipotesis gangguan_isp lalu menanyakan kondisi lampu WAN.',
    ],
    result:
      'Masalah terlokalisasi tanpa membongkar konfigurasi PC satu per satu.',
  },
  'ak-ketidakpastian': {
    title: 'Skor Keyakinan Awal Berdasarkan Dua Gejala',
    scenario:
      'Pada kasus medis ringan, dua gejala (demam dan nyeri otot) muncul bersamaan tetapi tidak menjamin 100% satu diagnosis tertentu.',
    inputs: [
      'Teorema Bayes: prior P(H)=0.25, likelihood P(E|H)=0.8, bukti P(E)=0.4.',
      'Certainty Factor: CF_1 = 0.6 (gejala pertama), CF_2 = 0.5 (gejala kedua).',
    ],
    steps: [
      'Hitung posterior Bayes: (0.8 * 0.25) / 0.4 = 0.50 (50%).',
      'Kombinasikan CF paralel searah: CF_comb = 0.6 + 0.5 * (1 - 0.6) = 0.80.',
    ],
    result:
      'Bukti baru menaikkan tingkat keyakinan secara terukur tanpa harus mengklaim kepastian mutlak.',
  },
  'ak-csp': {
    title: 'Penjadwalan 3 Mata Kuliah di 2 Sesi Waktu',
    scenario:
      'Mata kuliah AI, Basis Data, dan Jaringan harus dijadwalkan pada slot Pagi atau Siang, dengan aturan mata kuliah yang diajar dosen sama tidak boleh bentrok.',
    inputs: [
      'Variabel: {AI, BD, JAR}, Domain awal: {Pagi, Siang}.',
      'Constraint: AI != BD dan BD != JAR.',
    ],
    steps: [
      'Tetapkan AI = Pagi.',
      'Forward Checking langsung memangkas Pagi dari domain BD sehingga tersisa BD = Siang.',
      'Karena BD = Siang, domain JAR dipangkas menjadi {Pagi}.',
    ],
    result:
      'Jadwal valid ditemukan: AI=Pagi, BD=Siang, JAR=Pagi tanpa harus mencoba kombinasi bentrok.',
  },
  'ak-fuzzy': {
    title: 'Pengaturan Kecepatan Kipas Ruang Server',
    scenario:
      'Suhu ruang server terukur 30°C dan kelembaban 65%. Sistem perlu menentukan persentase kecepatan kipas pendingin yang halus tanpa lonjakan kasar.',
    inputs: [
      'Suhu = 30°C (masuk kategori Hangat dan sedikit Panas).',
      'Kelembaban = 65% (masuk kategori Tinggi).',
    ],
    steps: [
      'Lakukan fuzzifikasi menjadi derajat keanggotaan pada rentang [0, 1].',
      'Evaluasi seluruh 6 aturan IF-THEN memakai operator MIN.',
      'Gabungkan area output lalu hitung titik berat (Centroid).',
    ],
    result:
      'Uji langsung angkanya pada simulator Logika Fuzzy Mamdani di bawah untuk melihat perpindahan garis Centroid.',
  },
  'ak-genetika': {
    title: 'Optimasi Pemilihan Modul Barang (Mini Knapsack)',
    scenario:
      'Tim robotika hanya bisa membawa beban maksimal 5 kg pada drone, tetapi memiliki 4 komponen dengan bobot dan skor manfaat berbeda.',
    inputs: [
      'Kromosom biner 4-bit (1 = dibawa, 0 = ditinggal).',
      'Fungsi fitness = total nilai manfaat jika berat <= 5 kg, penalti jika melebihi batas.',
    ],
    steps: [
      'Bangkitkan populasi awal secara acak dan hitung fitness tiap kromosom.',
      'Pilih dua induk terbaik, lakukan crossover 1-titik, lalu mutasi kecil 1 bit.',
      'Ulangi beberapa generasi hingga fitness tertinggi stabil.',
    ],
    result:
      'GA menemukan kombinasi komponen optimal tanpa mengecek seluruh kombinasi secara paksa.',
  },
  'ak-jst': {
    title: 'Menguji Gerbang AND, OR, dan Kegagalan pada XOR',
    scenario:
      'Mahasiswa melatih satu neuron Perceptron untuk meniru tiga tabel kebenaran logika dasar guna memahami batas kemampuan model linear.',
    inputs: [
      '4 pasangan input biner: (0,0), (0,1), (1,0), (1,1).',
      'Bobot awal kecil dan learning rate 0.2.',
    ],
    steps: [
      'Jalankan simulator pada gerbang AND dan OR; perhatikan garis lurus segera memisahkan kelas 0 dan 1.',
      'Pindah ke gerbang XOR; perhatikan garis terus berputar dan tidak pernah konvergen.',
    ],
    result:
      'Satu garis lurus tidak cukup untuk pola XOR. Inilah alasan kita beralih ke MLP dan Backpropagation di Modul Deep Learning.',
  },

  // === MACHINE LEARNING (7) ===
  'ml-pengenalan': {
    title: 'Mengubah Filter Spam Manual Menjadi Model Berbasis Data',
    scenario:
      'Tim IT kampus kewalahan memperbarui ratusan aturan if-else kata terlarang setiap kali spammer mengganti ejaan huruf menjadi simbol.',
    inputs: [
      'Ribuan email histori yang sudah diberi label spam dan bukan spam.',
    ],
    steps: [
      'Kumpulkan dan bersihkan teks email dari noise HTML.',
      'Ubah teks menjadi fitur numerik (mis. frekuensi kata).',
      'Pisahkan data train/test, latih model agar mengenali pola sendiri, lalu evaluasi performanya.',
    ],
    result:
      'Saat pola spam baru muncul, tim cukup melatih ulang model dengan data terbaru tanpa menumpuk aturan if-else manual.',
  },
  'ml-jenis': {
    title: 'Memilih Paradigma ML untuk 3 Fitur Aplikasi Kampus',
    scenario:
      'Satu platform e-learning ingin membangun estimasi nilai akhir (angka), prediksi risiko drop-out (ya/tidak), dan pengelompokan gaya belajar tanpa label.',
    inputs: [
      'Tiga masalah berbeda dengan ketersediaan label yang juga berbeda.',
    ],
    steps: [
      'Estimasi nilai akhir (angka kontinu) -> Supervised Regression.',
      'Prediksi risiko drop-out (kelas biner) -> Supervised Classification.',
      'Pengelompokan gaya belajar (tanpa label) -> Unsupervised Clustering.',
    ],
    result:
      'Menentukan paradigma sejak awal mencegah salah memilih algoritma maupun metrik evaluasi.',
  },
  'ml-bias-variance': {
    title: 'Model Prediksi Nilai Ujian yang Menghafal Data Latih',
    scenario:
      'Sebuah polinomial derajat 10 memperoleh error hampir nol di data latih 15 mahasiswa, tetapi salah jauh saat memprediksi 5 mahasiswa baru.',
    inputs: [
      'Training MSE sangat kecil (0.01), Validation MSE sangat tinggi (14.8).',
    ],
    steps: [
      'Diagnosis sebagai overfitting (high variance).',
      'Turunkan derajat polinomial, tambah data latih, atau gunakan Ridge/Lasso regularization.',
      'Uji ulang dengan K-Fold Cross-Validation agar evaluasi stabil.',
    ],
    result:
      'Model lebih sederhana memberi prediksi jauh lebih akurat pada mahasiswa baru.',
  },
  'ml-regresi': {
    title: 'Estimasi Nilai Ujian dari Jam Belajar Harian',
    scenario:
      'Dari sampel mahasiswa, kita ingin membangun garis prediksi nilai ujian dan mengukur besar kesalahannya dengan MAE, MSE, RMSE, dan R².',
    inputs: [
      'Dataset sintetis preset: jam_belajar (fitur X) dan nilai_ujian (target Y), atau file CSV/XLSX Anda sendiri.',
    ],
    steps: [
      'Jalankan simulator Linear Regression di bawah untuk melihat penurunan MSE per epoch.',
      'Perhatikan perubahan parameter w, b, dan skor R².',
      'Uji pengaruh learning rate terlalu besar untuk melihat osilasi/divergensi.',
    ],
    result:
      'Model regresi yang baik memiliki MSE/RMSE rendah dan nilai R² mendekati 1 pada data uji.',
  },
  'ml-klasifikasi': {
    title: 'Prediksi Status Lulus Praktikum & Evaluasi Risiko Kesalahan',
    scenario:
      'Asisten lab mengelompokkan mahasiswa ke kelas Perlu Remedial, Cukup, atau Lulus Baik berdasarkan kehadiran dan nilai tugas, lalu menilai detektor peringatan dini.',
    inputs: [
      'Preset KNN 2D (Kehadiran, Nilai Tugas -> Status) atau dataset custom unggahan Anda.',
      'Nilai uji TP=80, FP=20, FN=10, TN=90 pada Confusion Matrix.',
    ],
    steps: [
      'Klik area mana saja di simulator KNN untuk menempatkan titik uji dan ubah nilai k.',
      'Periksa jarak Euclidean vs Manhattan dan hasil voting mayoritas.',
      'Gunakan Confusion Matrix di bawahnya untuk mengamati dampak false alarm (FP) vs kasus terlewat (FN).',
    ],
    result:
      'Nilai k yang seimbang dan pemantauan Precision/Recall mencegah salah sasaran saat memberi pendampingan remedial.',
  },
  'ml-clustering': {
    title: 'Membandingkan K-Means vs DBSCAN pada Data Berpola & Outlier',
    scenario:
      'Pengelola sistem ingin mengelompokkan pola akses pengguna menjadi segmen alami sekaligus mendeteksi titik anomali (outlier) tanpa label awal.',
    inputs: [
      'Preset Blobs + Outlier atau Pola Bulan Sabit (Two Moons), atau unggah data 2D sendiri.',
    ],
    steps: [
      'Pilih K-Means pada dataset Blobs + Outlier; perhatikan titik anomali tetap dipaksa masuk ke salah satu cluster.',
      'Beralih ke DBSCAN dan atur eps serta min_samples; titik anomali otomatis ditandai sebagai Noise.',
      'Uji kedua algoritma pada dataset Bulan Sabit untuk melihat perbedaan hasil berbasis pusat vs kepadatan.',
    ],
    result:
      'K-Means cepat untuk cluster berbentuk bulat dan bersih; DBSCAN unggul untuk bentuk bebas dan deteksi anomali.',
  },
  'ml-transisi-dl': {
    title: 'Mengapa Klasifikasi Foto Kucing Tidak Cukup dengan Tabel Excel',
    scenario:
      'Pada data tabular (kehadiran, nilai), kolom fitur sudah rapi. Namun pada foto 100x100 piksel berwarna, terdapat 30.000 angka mentah yang maknanya bergantung pada posisi dan kombinasi lokal.',
    inputs: [
      'Citra mentah (pixel grid) vs daftar fitur buatan manusia (telinga runcing, kumis, bentuk mata).',
    ],
    steps: [
      'Pendekatan ML klasik memaksa manusia menulis ekstraktor fitur manual yang gagal saat pencahayaan atau sudut foto berubah.',
      'Deep Learning membiarkan lapisan jaringan syaraf belajar sendiri fitur tepi -> bentuk -> objek langsung dari data.',
    ],
    result:
      'Inilah alasan utama Deep Learning menjadi fondasi computer vision, pemrosesan suara, hingga model bahasa modern.',
  },

  // === DEEP LEARNING (8) ===
  'dl-pengenalan': {
    title: 'Memecahkan Pola XOR dengan Satu Hidden Layer',
    scenario:
      'Melanjutkan kegagalan Perceptron di Modul AI Klasik, kita menambahkan 2 neuron hidden layer dengan aktivasi non-linear.',
    inputs: [
      'Input 2 fitur (x1, x2), 2 neuron hidden, 1 output.',
    ],
    steps: [
      'Hidden layer membentuk representasi baru sehingga titik XOR menjadi terpisah secara linear.',
      'Neuron output menggabungkan keluaran hidden layer untuk prediksi akhir.',
    ],
    result:
      'Kedalaman jaringan + fungsi aktivasi non-linear memperluas kelas masalah yang dapat diselesaikan.',
  },
  'dl-aktivasi': {
    title: 'Mengapa Jaringan Dalam Memilih ReLU daripada Sigmoid',
    scenario:
      'Pada jaringan 10 lapis dengan aktivasi Sigmoid, gradien lapisan paling awal sering mendekati nol sehingga bobot berhenti belajar.',
    inputs: [
      'Nilai input z = 4.0 vs z = 0.0 pada Activation Explorer di bawah.',
    ],
    steps: [
      'Pada Sigmoid, turunan maksimum hanya 0.25 (di z = 0) dan turun tajam saat |z| membesar.',
      'Perkalian 0.25 sebanyak 10 kali menghasilkan sekitar 0.0000009 (vanishing gradient).',
      'ReLU memiliki turunan konstan 1 untuk semua z > 0.',
    ],
    result:
      'Uji langsung pergeseran slider z pada Activation Explorer di bawah untuk membandingkan f(z) dan f\'(z).',
  },
  'dl-forward-backprop': {
    title: 'Menelusuri Satu Epoch Pelatihan MLP 2-2-1 Secara Nyata',
    scenario:
      'Jaringan menerima input x=(0.6, 0.9) dengan target y=0.8. Kita ingin melihat angka persis yang membuat bobot berubah mendekati target.',
    inputs: [
      'Bobot awal, bias awal, aktivasi Sigmoid, dan learning rate 0.5.',
    ],
    steps: [
      'Jalankan simulator Forward & Backpropagation di bawah dari Tahap 1 sampai Tahap 7.',
      'Klik tombol Terapkan Update untuk memulai Epoch #2 dan lihat nilai Loss turun.',
    ],
    result:
      'Backpropagation bukan kotak hitam: setiap perubahan bobot murni hasil perkalian turunan parsial beruntun.',
  },
  'dl-optimizer': {
    title: 'Perbandingan SGD, Momentum, dan Adam di Lembah Sempit',
    scenario:
      'Ketika skala sumbu x dan y pada fungsi loss sangat berbeda (lembah memanjang), SGD biasa mudah memantul ke kiri dan kanan.',
    inputs: [
      'Permukaan Elongated Valley, titik awal (-3.1, 2.2), learning rate 0.14.',
    ],
    steps: [
      'Amati jalur merah (SGD) yang berosilasi tajam.',
      'Bandingkan dengan Momentum (kuning) dan Adam (hijau) yang langsung meluncur ke minimum.',
    ],
    result:
      'Optimizer adaptif mempercepat konvergensi sekaligus mengurangi kebutuhan tuning manual learning rate.',
  },
  'dl-regularisasi': {
    title: 'Menghentikan Overfitting pada Model Klasifikasi Gambar Kecil',
    scenario:
      'Pelatihan CNN pada 2.000 foto daun menghasilkan akurasi latih 99%, tetapi akurasi validasi stagnan di 72% setelah epoch ke-12.',
    inputs: [
      'Gap train-validation melebar drastis setelah epoch 12.',
    ],
    steps: [
      'Tambahkan Dropout (mis. p=0.3) dan Weight Decay ringan.',
      'Aktifkan Early Stopping dengan patience=5 untuk menyimpan bobot terbaik di sekitar epoch 12.',
    ],
    result:
      'Gap antara training dan validation menyempit sehingga model lebih andal pada foto lapangan baru.',
  },
  'dl-cnn': {
    title: 'Mendeteksi Tepi Vertikal pada Matriks Piksel 6x6',
    scenario:
      'Sebuah matriks piksel 6x6 menyimpan gambar pola garis vertikal. Kernel 3x3 mendeteksi lokasi transisi terang ke gelap secara lokal.',
    inputs: [
      'Grid 6x6 preset Garis Vertikal (dapat diklik untuk diubah) dan kernel tepi vertikal 3x3.',
    ],
    steps: [
      'Geser kernel langkah demi langkah pada simulator CNN Stepper di bawah.',
      'Periksa hasil dot product ke Feature Map 4x4 lalu ringkas dengan Max Pooling 2x2.',
    ],
    result:
      'Feature map menyorot lokasi tepi secara efisien menggunakan parameter sharing.',
  },
  'dl-sequence-ae': {
    title: 'Deteksi Anomali Getaran Mesin dengan Autoencoder',
    scenario:
      'Pabrik memiliki ribuan rekaman getaran mesin normal, tetapi sangat sedikit contoh mesin rusak.',
    inputs: [
      'Jendela sinyal normal yang dilatih masuk ke Encoder -> Bottleneck -> Decoder.',
    ],
    steps: [
      'Autoencoder belajar merekonstruksi pola normal dengan error sangat rendah.',
      'Saat sinyal rusak masuk, error rekonstruksi melonjak tinggi di atas ambang.',
    ],
    result:
      'Tanpa perlu melabeli semua jenis kerusakan sejak awal, sistem mampu memberi peringatan dini anomali.',
  },
  'dl-transisi-genai': {
    title: 'Mengapa Model Bahasa Modern Beralih ke Transformer',
    scenario:
      'Pada kalimat sangat panjang, RNN/LSTM harus membaca kata ke-1 sampai kata ke-500 secara berurutan satu per satu.',
    inputs: [
      'Paragraf panjang yang memerlukan hubungan makna antar kata yang berjauhan.',
    ],
    steps: [
      'Transformer mengganti rekurensi berurutan dengan mekanisme Self-Attention paralel.',
      'Seluruh token dibandingkan sekaligus sehingga training GPU jauh lebih cepat dan konteks jauh terjaga.',
    ],
    result:
      'Fondasi inilah yang melahirkan keluarga model generatif modern (LLM) pada Modul Generative AI.',
  },

  // === GENERATIVE AI (7) ===
  'gen-evolusi': {
    title: 'Membedakan Filter Email vs Asisten Penulis Email',
    scenario:
      'Perusahaan memakai dua sistem berbasis AI: satu mendeteksi apakah email adalah spam, satu lagi menulis draf balasan sopan.',
    inputs: [
      'Isi email masuk pelanggan.',
    ],
    steps: [
      'Detektor spam bertindak diskriminatif: memetakan teks ke probabilitas kelas {spam, normal}.',
      'Asisten penulis bertindak generatif: memprediksi token demi token kalimat balasan baru.',
    ],
    result:
      'Model diskriminatif dan generatif saling melengkapi di aplikasi modern.',
  },
  'gen-token': {
    title: 'Mengukur Kemiripan Dua Vektor Makna Kata',
    scenario:
      'Dalam sistem pencarian catatan kuliah, kata "kucing" dan "anjing" harus berada jauh lebih dekat daripada "kucing" dan "laptop".',
    inputs: [
      'Kalimat preset Perbandingan Makna pada Tokenizer & Embedding Explorer di bawah.',
    ],
    steps: [
      'Klik token "kucing" lalu bandingkan dengan "anjing" dan "laptop" pada panel Cosine Similarity.',
      'Amati posisi ketiga kata tersebut di scatter plot 2D.',
    ],
    result:
      'Cosine Similarity memvalidasi kedekatan semantik secara numerik meskipun bentuk huruf katanya sangat berbeda.',
  },
  'gen-arsitektur': {
    title: 'Memilih Encoder-Only vs Decoder-Only untuk Sistem Kampus',
    scenario:
      'Tim laboratorium ingin membuat dua alat: mesin pencari semantik arsip skripsi dan chatbot tanya jawab praktikum.',
    inputs: [
      'Kebutuhan embedding dua arah untuk pencarian vs generasi kalimat panjang untuk chatbot.',
    ],
    steps: [
      'Mesin pencari arsip cocok memakai Encoder-Only (bidirectional) agar memahami keseluruhan kalimat sebelum menghasilkan embedding.',
      'Chatbot praktikum cocok memakai Decoder-Only (autoregressive) untuk menulis jawaban token demi token.',
    ],
    result:
      'Pemilihan varian Transformer menentukan efisiensi komputasi dan kualitas hasil akhir.',
  },
  'gen-transformer': {
    title: 'Mengapa Kata "mengirimnya" Merujuk ke "laporan"',
    scenario:
      'Pada kalimat "Mahasiswa menyimpan laporan karena lupa mengirimnya", model harus tahu akhiran "nya" merujuk pada "laporan".',
    inputs: [
      'Preset Rujukan Kata pada Self-Attention Visualizer di bawah.',
    ],
    steps: [
      'Pilih token Query "mengirimnya" lalu amati bobot Softmax paling besar pada heatmap.',
      'Aktifkan Causal Mask untuk melihat bagaimana akses ke token di sebelah kanan otomatis menjadi -inf (0%).',
    ],
    result:
      'Self-Attention menangkap ketergantungan jarak jauh antar kata secara paralel.',
  },
  'gen-sampling': {
    title: 'Memilih Temperature untuk Kode Python vs Judul Kreatif',
    scenario:
      'Satu model LLM digunakan untuk dua tugas berbeda: melengkapi fungsi Python dan mengusulkan judul artikel.',
    inputs: [
      'Preset Melengkapi Kode Python vs Menulis Judul Artikel di simulator Sampling.',
    ],
    steps: [
      'Atur Temperature = 0.2 dan Top-K = 2; perhatikan token len(data) mendominasi hampir 100%.',
      'Ganti ke preset Judul Artikel dengan Temperature = 1.2 dan Top-P = 0.95 lalu klik Acak Token beberapa kali.',
    ],
    result:
      'Temperature rendah menjaga konsistensi tugas presisi; Temperature tinggi membuka variasi kreatif.',
  },
  'gen-rag-ethics': {
    title: 'Asisten Chatbot Silabus yang Tidak Mengarang Aturan',
    scenario:
      'Chatbot DeepLab yang Anda pakai di panel kanan adalah contoh langsung pola isolasi konteks berbasis RAG.',
    inputs: [
      'Pertanyaan "Berapa batas ukuran upload file XLSX?" dan korpus aturan praktikum.',
    ],
    steps: [
      'Jalankan simulator Alur RAG di bawah untuk melihat chunk mana yang mendapat skor tertinggi.',
      'Aktifkan Mode Ketat Anti-Halusinasi dan periksa System Prompt final yang dikirim ke LLM.',
    ],
    result:
      'Risiko halusinasi turun drastis karena jawaban selalu berpijak pada dokumen sumber yang terverifikasi.',
  },
  'gen-finetuning-etika': {
    title: 'Menentukan Kapan Memakai Prompt, RAG, atau LoRA',
    scenario:
      'Sebuah klinik kampus ingin asisten AI menjawab pertanyaan jadwal dokter terbaru menggunakan gaya bahasa sopan resmi klinik.',
    inputs: [
      'Jadwal dokter yang berubah setiap minggu + standar gaya jawaban klinik.',
    ],
    steps: [
      'Gunakan Prompt Engineering untuk aturan format & etika dasar.',
      'Gunakan RAG untuk mengambil jadwal dokter harian tanpa melatih ulang model setiap minggu.',
      'Gunakan LoRA hanya jika dibutuhkan penyesuaian gaya bahasa domain khusus dalam skala besar.',
    ],
    result:
      'Kombinasi strategi adaptasi yang tepat menekan biaya komputasi sekaligus menjaga privasi pasien.',
  },
};
