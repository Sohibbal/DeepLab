import type { MenuDefinition } from '../types';

export const deepLearningMenu: MenuDefinition = {
  id: 'deep-learning',
  slug: '/deep-learning',
  title: 'Deep Learning',
  shortTitle: 'Deep Learning',
  subtitle: 'Dari Perceptron ke MLP, Aktivasi, Forward/Backpropagation, Optimizer, Regularisasi, CNN, RNN/LSTM, hingga transisi ke Generative AI',
  summary:
    'Membedah secara transparan apa yang terjadi di dalam jaringan syaraf berlapis: penjumlahan berbobot, aktivasi dan turunannya, aturan rantai (chain rule), optimisasi, konvolusi citra, hingga pemodelan sekuens.',
  prep: {
    summary:
      'Memahami kalkulus turunan parsial dan perkalian matriks adalah kunci agar Backpropagation terasa logis dan tidak terasa seperti kotak hitam.',
    mathPrerequisites: [
      'Aljabar Linear: perkalian matriks, transpose, dan dimensi tensor.',
      'Kalkulus multivariat: turunan parsial dan Chain Rule (aturan rantai).',
      'Dasar Jaringan Syaraf Tiruan dari Modul AI Klasik (Perceptron & linear separability).',
    ],
    software: [
      'Python 3.10+ dengan PyTorch atau TensorFlow/Keras.',
      'Akun Google Colab atau Kaggle Notebook untuk akses GPU gratis saat melatih model nyata.',
    ],
    libraries: [
      { name: 'torch (PyTorch)', purpose: 'Framework utama riset & industri dengan autograd dinamis yang transparan.' },
      { name: 'tensorflow / keras', purpose: 'Alternatif populer untuk membangun arsitektur berlapis secara ringkas.' },
      { name: 'torchvision', purpose: 'Dataset citra, transformasi, dan model CNN pretrained.' },
      { name: 'numpy', purpose: 'Implementasi manual Forward & Backpropagation dari nol saat praktikum.' },
    ],
    hardware: [
      { label: 'Simulasi DeepLab', detail: 'Berjalan 100% di CPU browser ponsel/laptop tanpa GPU.' },
      { label: 'Training model nyata', detail: 'GPU NVIDIA dengan VRAM minimal 6 sampai 8 GB atau GPU T4 gratis di Google Colab.' },
    ],
    quickChecklist: [
      'Mencoba simulator Perceptron di AI Klasik untuk melihat kegagalan pada XOR.',
      'Menghafal alur 4 langkah: Forward -> Loss -> Backward (Chain Rule) -> Update Bobot.',
      'Memahami mengapa turunan Sigmoid yang kecil bisa memicu vanishing gradient.',
    ],
  },
  theory: [
    // MATERI 1
    {
      id: 'dl-pengenalan',
      title: 'Pengenalan Deep Learning (Perceptron -> MLP -> DNN)',
      summary: 'Memahami bagaimana tumpukan lapisan neuron dengan aktivasi non-linear memungkinkan ekstraksi fitur otomatis dari data mentah.',
      points: [
        'Deep Learning adalah cabang Machine Learning yang menggunakan jaringan syaraf tiruan berlapis (banyak hidden layer).',
        'Tanpa fungsi aktivasi non-linear, tumpukan layer linear hanya setara satu transformasi linear tunggal.',
        'Lapisan awal menangkap pola sederhana (mis. garis/tepi), lapisan lebih dalam menggabungkannya menjadi konsep kompleks (bentuk/objek).',
      ],
      comparisonTable: {
        title: 'Evolusi Arsitektur Jaringan Syaraf',
        headers: ['Arsitektur', 'Hidden Layer', 'Kemampuan Pemisahan', 'Contoh Penggunaan'],
        rows: [
          ['Single Perceptron', '0', 'Linear saja (gagal pada XOR)', 'Gerbang AND / OR'],
          ['MLP (Dangkal)', '1 sampai 2', 'Non-linear', 'Data tabular & klasifikasi dasar'],
          ['Deep Neural Network', 'Banyak (> 2)', 'Representasi bertingkat otomatis', 'Citra, suara, teks skala besar'],
        ],
      },
      bridgeLink: {
        label: 'Kilas balik: Simulator Perceptron (Modul AI Klasik)',
        to: '/ai-klasik?tab=simulator&sim=perceptron',
      },
    },
    // MATERI 2
    {
      id: 'dl-aktivasi',
      title: 'Fungsi Aktivasi & Turunannya',
      summary: 'Mengenal Sigmoid, Tanh, ReLU, Leaky ReLU, dan Softmax beserta bagaimana turunannya menentukan kekuatan sinyal gradien.',
      points: [
        'Fungsi aktivasi memberi sifat non-linear agar jaringan mampu membentuk batas keputusan kompleks.',
        'Besar kecilnya turunan f\'(z) langsung mengendalikan seberapa cepat bobot lapisan awal ikut belajar saat Backpropagation.',
      ],
      subSections: [
        {
          id: 'act-sigmoid-tanh',
          badge: 'Klasik (Rawan Jenuh)',
          title: 'Sigmoid dan Tanh',
          summary: 'Sigmoid memetakan z ke (0, 1); Tanh memetakan z ke (-1, 1) sehingga berpusat di nol.',
          points: [
            'Turunan maksimum Sigmoid hanya 0.25 (ketika z = 0) dan mendekati 0 untuk |z| besar.',
            'Perkalian berulang angka < 0.25 di banyak layer memicu vanishing gradient.',
          ],
          formulaLatex: '\\sigma(z) = \\frac{1}{1+e^{-z}}, \\quad \\sigma\'(z) = \\sigma(z)(1-\\sigma(z))',
          imagePlaceholder: {
            title: 'Grafik Kurva Sigmoid vs Tanh & Daerah Jenuh',
            caption: 'Placeholder gambar: membandingkan rentang output serta puncak turunan di z = 0.',
          },
        },
        {
          id: 'act-relu',
          badge: 'Standar Hidden Layer',
          title: 'ReLU dan Leaky ReLU',
          summary: 'ReLU meneruskan nilai positif apa adanya dan memangkas nilai negatif menjadi nol.',
          points: [
            'Sangat cepat dihitung dan menjaga turunan = 1 untuk z > 0 sehingga konvergensi lebih stabil.',
            'Leaky ReLU memberi kemiringan kecil (mis. 0.01) pada z < 0 untuk mencegah dead neuron.',
          ],
          formulaLatex: '\\text{ReLU}(z) = \\max(0, z), \\quad \\text{LeakyReLU}(z) = \\max(0.01z, z)',
          imagePlaceholder: {
            title: 'Ilustrasi ReLU vs Leaky ReLU dan Dead Neuron',
            caption: 'Placeholder gambar: perbandingan kemiringan di sisi negatif z < 0.',
          },
        },
        {
          id: 'act-softmax',
          badge: 'Output Multikelas',
          title: 'Softmax',
          summary: 'Mengubah vektor logits mentah menjadi distribusi probabilitas yang berjumlah tepat 1.',
          points: [
            'Umumnya dipasang pada layer output terakhir bersama Categorical Cross-Entropy Loss.',
          ],
          formulaLatex: '\\text{Softmax}(z_i) = \\frac{e^{z_i}}{\\sum_{j} e^{z_j}}',
          imagePlaceholder: {
            title: 'Diagram Logits -> Softmax -> Distribusi Probabilitas',
            caption: 'Placeholder gambar: contoh 3 kelas (kucing, anjing, burung) yang total peluangnya = 100%.',
          },
        },
      ],
      simulatorId: 'activation-explorer',
    },
    // MATERI 3
    {
      id: 'dl-forward-backprop',
      title: 'Fungsi Loss, Forward Propagation & Backpropagation',
      summary: 'Mekanisme inti bagaimana jaringan menghitung prediksi, mengukur kesalahan, lalu menyalurkan sinyal koreksi ke tiap bobot dengan Chain Rule.',
      points: [
        'Satu langkah pelatihan terdiri dari 4 tahap: Forward Pass -> Hitung Loss -> Backward Pass (Chain Rule) -> Update Bobot.',
        'Loss function dipilih sesuai tugas: MSE untuk regresi, Binary Cross-Entropy untuk biner, Categorical Cross-Entropy untuk multikelas.',
      ],
      formulaLatex: '\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial a} \\cdot \\frac{\\partial a}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}, \\quad w_{\\text{new}} = w - \\eta \\frac{\\partial L}{\\partial w}',
      formulaCaption: 'Setiap suku pada aturan rantai memiliki nilai numerik nyata yang dapat ditelusuri di simulator bawah.',
      subSections: [
        {
          id: 'bp-loss',
          badge: 'Loss Functions',
          title: 'MSE, Binary Cross-Entropy, dan Categorical Cross-Entropy',
          summary: 'Fungsi loss mengukur jarak antara prediksi jaringan terhadap target sebenarnya.',
          points: [
            'MSE: umum untuk nilai target kontinu (regresi).',
            'Binary Cross-Entropy (BCE): untuk klasifikasi 2 kelas dengan output Sigmoid.',
            'Categorical Cross-Entropy (CCE): untuk klasifikasi banyak kelas dengan output Softmax.',
          ],
          imagePlaceholder: {
            title: 'Perbandingan Kurva Penalty MSE vs Cross-Entropy',
            caption: 'Placeholder gambar: mengapa Cross-Entropy menghukum keras tebakan yakin yang salah.',
          },
        },
        {
          id: 'bp-vanish',
          badge: 'Masalah Klasik Training',
          title: 'Vanishing & Exploding Gradient',
          summary: 'Risiko sinyal gradien mengecil hingga nol atau membesar hingga NaN saat melewati banyak layer.',
          points: [
            'Vanishing gradient diatasi dengan ReLU, inisialisasi bobot tepat (He/Xavier), BatchNorm, dan Residual Connection.',
            'Exploding gradient diatasi dengan learning rate lebih kecil dan Gradient Clipping.',
          ],
          imagePlaceholder: {
            title: 'Ilustrasi Besaran Gradien Lapisan Akhir ke Lapisan Awal',
            caption: 'Placeholder gambar: batang gradien menyusut tajam pada Sigmoid vs stabil pada ReLU.',
          },
        },
      ],
      simulatorId: 'backprop',
    },
    // MATERI 4
    {
      id: 'dl-optimizer',
      title: 'Gradient Descent, Optimizer & Hyperparameter Training',
      summary: 'Strategi memperbarui bobot secara cepat dan stabil serta memahami peran Epoch, Batch Size, dan Learning Rate.',
      points: [
        'Batch GD menghitung gradien seluruh dataset; SGD memakai 1 sampel; Mini-Batch memakai potongan kecil (mis. 32/64) sebagai standar industri.',
        'Learning rate mengatur panjang langkah koreksi: terlalu kecil lambat, terlalu besar memicu osilasi atau divergensi NaN.',
      ],
      comparisonTable: {
        title: 'Perbandingan Optimizer Populer',
        headers: ['Optimizer', 'Mekanisme Kunci', 'Kelebihan', 'Catatan Praktis'],
        rows: [
          ['SGD', 'Langkah langsung -η·g', 'Sederhana, generalisasi baik', 'Rawan zig-zag di lembah sempit'],
          ['Momentum', 'Akumulasi kecepatan v', 'Meredam osilasi, lebih cepat', 'Tambahan hyperparameter gamma'],
          ['RMSProp', 'Skala per parameter (rata-rata g²)', 'Cocok untuk skala gradien tidak rata', 'Stabil pada RNN'],
          ['Adam', 'Momentum + skala adaptif', 'Default kuat & cepat konvergen', 'Paling umum di praktikum DL'],
        ],
      },
      simulatorId: 'gradient-descent',
    },
    // MATERI 5
    {
      id: 'dl-regularisasi',
      title: 'Regularisasi & Stabilisasi Jaringan Dalam',
      summary: 'Teknik mencegah overfitting dan menjaga distribusi aktivasi tetap stabil saat melatih jaringan yang lebih dalam.',
      points: [
        'Jaringan dengan jutaan parameter sangat mudah menghafal data latih bila tidak diberi kendali regularisasi.',
      ],
      subSections: [
        {
          id: 'reg-dropout',
          badge: 'Teknik 1',
          title: 'Dropout',
          summary: 'Mematikan sebagian neuron hidden secara acak dengan probabilitas p saat training.',
          points: [
            'Mencegah neuron terlalu bergantung pada satu jalur fitur tertentu (co-adaptation).',
            'Saat inferensi/evaluasi, seluruh neuron kembali aktif dengan penyesuaian skala otomatis.',
          ],
          imagePlaceholder: {
            title: 'Diagram Jaringan Saat Training (Dropout Aktif) vs Evaluasi',
            caption: 'Placeholder gambar: neuron bertanda silang mati sementara di setiap mini-batch.',
          },
        },
        {
          id: 'reg-norm',
          badge: 'Teknik 2 & 3',
          title: 'Weight Decay (L2), Early Stopping, BatchNorm & LayerNorm',
          summary: 'Kombinasi penalti bobot, penghentian tepat waktu, dan normalisasi aktivasi.',
          points: [
            'Early Stopping menghentikan training ketika validation loss berhenti membaik selama beberapa epoch (patience).',
            'BatchNorm menormalkan aktivasi sepanjang batch (populer di CNN); LayerNorm menormalkan per sampel (fondasi di Transformer).',
          ],
          imagePlaceholder: {
            title: 'Kurva Early Stopping (Titik Minimum Validation Loss)',
            caption: 'Placeholder gambar: train loss terus turun sedangkan val loss mulai naik.',
          },
        },
      ],
      comparisonTable: {
        title: 'Diagnosis Cepat Masalah Training Deep Learning',
        headers: ['Gejala', 'Penyebab Umum', 'Solusi Utama'],
        rows: [
          ['Loss menjadi NaN / meledak', 'Learning rate terlalu besar', 'Turunkan lr & pakai gradient clipping'],
          ['Train loss kecil, val loss naik', 'Overfitting', 'Dropout, L2/Weight Decay, Early Stopping'],
          ['Loss macet tinggi sejak awal', 'Vanishing gradient / lr terlalu kecil', 'Ganti ke ReLU, BatchNorm, naikkan lr'],
        ],
      },
    },
    // MATERI 6
    {
      id: 'dl-cnn',
      title: 'Convolutional Neural Network (CNN) untuk Data Citra',
      summary: 'Mengekstrak fitur spasial gambar (tepi, tekstur, bentuk) secara efisien menggunakan operasi konvolusi kernel dan pooling.',
      points: [
        'Berbeda dari MLP yang meratakan gambar menjadi 1D sehingga kehilangan konteks tetangga piksel, CNN mempertahankan struktur 2D.',
        'Satu kernel yang sama digeser di seluruh gambar (parameter sharing), membuat jumlah bobot jauh lebih hemat.',
      ],
      formulaLatex: 'O = \\left\\lfloor \\frac{N - K + 2P}{S} \\right\\rfloor + 1',
      formulaCaption: 'Rumus ukuran output konvolusi: N=ukuran input, K=ukuran kernel, P=padding, S=stride.',
      subSections: [
        {
          id: 'cnn-conv-pool',
          badge: 'Blok Inti CNN',
          title: 'Conv -> ReLU -> Pooling -> Flatten -> Dense',
          summary: 'Alur klasik jaringan konvolusi dari piksel mentah sampai probabilitas kelas.',
          points: [
            'Konvolusi: kernel 3x3 atau 5x5 menangkap pola lokal menjadi feature map.',
            'Max Pooling: mengambil nilai maksimum tiap area 2x2 untuk merangkum fitur terkuat dan menekan dimensi.',
            'Average Pooling: mengambil rata-rata tiap area 2x2.',
          ],
          imagePlaceholder: {
            title: 'Diagram Arsitektur Lengkap CNN Klasifikasi Gambar',
            caption: 'Placeholder gambar: Input citra -> Conv/Pool bertingkat -> Flatten -> Fully Connected -> Softmax.',
          },
        },
      ],
      simulatorId: 'cnn-stepper',
    },
    // MATERI 7
    {
      id: 'dl-sequence-ae',
      title: 'Model Sekuensial & Representasi: RNN, LSTM, & Autoencoder',
      summary: 'Ringkasan arsitektur untuk data berurutan (teks, sinyal waktu) dan kompresi representasi tanpa label.',
      points: [
        'Data sekuensial seperti kalimat dan sensor waktu memiliki ketergantungan urutan sehingga tidak cukup memakai MLP biasa.',
      ],
      subSections: [
        {
          id: 'seq-rnn-lstm',
          badge: 'Data Urutan',
          title: 'RNN dan LSTM (Long Short-Term Memory)',
          summary: 'RNN menyimpan hidden state dari langkah sebelumnya; LSTM menambahkan cell state dan 3 gerbang kontrol.',
          points: [
            'RNN sederhana mudah melupakan konteks jauh akibat vanishing gradient sepanjang waktu.',
            'LSTM memakai Forget Gate, Input Gate, dan Output Gate untuk memutuskan informasi mana yang disimpan atau dibuang.',
          ],
          imagePlaceholder: {
            title: 'Diagram Unrolled RNN & 3 Gate di Dalam Sel LSTM',
            caption: 'Placeholder gambar: aliran hidden state h_t dan jalur memori cell state c_t.',
          },
        },
        {
          id: 'seq-ae',
          badge: 'Representasi Tanpa Label',
          title: 'Autoencoder (Encoder -> Bottleneck -> Decoder)',
          summary: 'Dilatih merekonstruksi kembali inputnya sendiri melalui ruang laten berdimensi lebih kecil.',
          points: [
            'Berguna untuk reduksi dimensi non-linear, denoising citra, dan deteksi anomali.',
          ],
          imagePlaceholder: {
            title: 'Diagram Encoder, Latent Space (Bottleneck), dan Decoder',
            caption: 'Placeholder gambar: kompresi input ke kode ringkas lalu rekonstruksi output.',
          },
        },
      ],
      comparisonTable: {
        title: 'Pemilihan Arsitektur Deep Learning Berdasarkan Jenis Data',
        headers: ['Arsitektur', 'Data Utama', 'Contoh Kasus'],
        rows: [
          ['MLP', 'Tabular terstruktur', 'Prediksi churn, skor kredit'],
          ['CNN', 'Citra / grid spasial 2D', 'Deteksi penyakit daun, OCR'],
          ['RNN / LSTM', 'Sekuens waktu & teks pendek', 'Peramalan cuaca / sensor'],
          ['Autoencoder', 'Data tanpa label', 'Deteksi anomali, denoising gambar'],
        ],
      },
    },
    // MATERI 8
    {
      id: 'dl-transisi-genai',
      title: 'Transisi Menuju Generative AI',
      summary: 'Mengapa pemrosesan berurutan RNN menjadi hambatan pada teks panjang dan bagaimana Attention + Transformer membuka era Generative AI.',
      points: [
        'RNN/LSTM harus memproses kata satu per satu secara berurutan sehingga sulit diparalelkan di GPU saat melatih miliaran teks.',
        'Mekanisme Self-Attention pada arsitektur Transformer membaca seluruh kata dalam konteks secara paralel sekaligus menangkap relasi jarak jauh.',
        'Deep Learning diskriminatif fokus memetakan input ke label; Generative AI fokus memprediksi distribusi konten baru (teks, gambar, kode, audio).',
      ],
      bridgeLink: {
        label: 'Lanjut ke Modul Generative AI',
        to: '/generative-ai?tab=persiapan',
      },
    },
  ],
  simulators: [
    {
      id: 'activation-explorer',
      title: 'Activation & Derivative Explorer',
      summary: 'Eksplorasi grafik f(z) dan f\'(z) untuk Sigmoid, Tanh, ReLU, dan Leaky ReLU.',
      status: 'ready',
    },
    {
      id: 'backprop',
      title: 'Neural Network: Forward & Backpropagation Step-by-Step',
      summary: 'Klik neuron atau edge untuk melihat rumus substitusi angka penuh: z, aktivasi a, Loss, gradien Chain Rule, dan bobot baru.',
      status: 'ready',
      supportsDataset: true,
    },
    {
      id: 'gradient-descent',
      title: 'Gradient Descent & Optimizer Race (SGD vs Momentum vs Adam)',
      summary: 'Bandingkan lintasan 3 optimizer di permukaan kontur 2D dengan slider learning rate dan deteksi divergensi.',
      status: 'ready',
    },
    {
      id: 'cnn-stepper',
      title: 'CNN Convolution & Pooling Stepper',
      summary: 'Ubah piksel 6x6, pilih kernel 3x3, geser konvolusi langkah demi langkah ke Feature Map dan Max/Avg Pooling.',
      status: 'ready',
    },
  ],
  glossary: [
    {
      id: 'gl-dl-adam',
      menuId: 'deep-learning',
      term: 'Adam',
      english: 'Adaptive Moment Estimation',
      category: 'Optimisasi',
      simpleDef: 'Optimizer populer yang otomatis menyesuaikan besar langkah tiap bobot.',
      technicalDef: 'Menggabungkan estimasi momen pertama (mean) dan momen kedua (uncentered variance) gradien dengan koreksi bias.',
    },
    {
      id: 'gl-dl-autoencoder',
      menuId: 'deep-learning',
      term: 'Autoencoder',
      english: 'Autoencoder',
      category: 'Arsitektur',
      simpleDef: 'Jaringan yang memadatkan data lalu menyusunnya ulang untuk belajar representasi inti.',
      technicalDef: 'Pasangan Encoder-Decoder yang meminimalkan error rekonstruksi melalui bottleneck ruang laten.',
    },
    {
      id: 'gl-dl-backprop',
      menuId: 'deep-learning',
      term: 'Propagasi Mundur',
      english: 'Backpropagation',
      category: 'Training',
      simpleDef: 'Menghitung seberapa besar tiap bobot ikut menyumbang kesalahan agar bisa diperbaiki.',
      technicalDef: 'Algoritma diferensiasi otomatis mode mundur berbasis Chain Rule untuk memperoleh gradien loss terhadap seluruh parameter jaringan.',
    },
    {
      id: 'gl-dl-batchnorm',
      menuId: 'deep-learning',
      term: 'Batch Normalization',
      english: 'BatchNorm',
      category: 'Regularisasi',
      simpleDef: 'Menjaga skala keluaran antar lapisan tetap stabil selama training.',
      technicalDef: 'Normalisasi aktivasi per mini-batch menggunakan mean dan variansi berjalan disertai parameter skala dan geser terlatih.',
    },
    {
      id: 'gl-dl-chain-rule',
      menuId: 'deep-learning',
      term: 'Aturan Rantai',
      english: 'Chain Rule',
      category: 'Kalkulus',
      simpleDef: 'Cara mengalikan turunan beruntun untuk fungsi yang berlapis-lapis.',
      technicalDef: 'Jika y = f(g(x)), maka dy/dx = (dy/dg) · (dg/dx). Fondasi matematis dari backpropagation.',
    },
    {
      id: 'gl-dl-dropout',
      menuId: 'deep-learning',
      term: 'Dropout',
      category: 'Regularisasi',
      english: 'Dropout',
      simpleDef: 'Mematikan sebagian neuron secara acak saat latihan agar jaringan tidak bergantung pada satu jalur.',
      technicalDef: 'Teknik regularisasi stokastik yang menonaktifkan unit hidden dengan probabilitas p di setiap iterasi training.',
    },
    {
      id: 'gl-dl-forward',
      menuId: 'deep-learning',
      term: 'Propagasi Maju',
      english: 'Forward Propagation',
      category: 'Training',
      simpleDef: 'Aliran hitung dari input melewati hidden layer sampai keluar angka prediksi.',
      technicalDef: 'Proses evaluasi berturut-turut transformasi affine z = Wx + b dan fungsi aktivasi a = f(z) di setiap layer.',
    },
    {
      id: 'gl-dl-kernel',
      menuId: 'deep-learning',
      term: 'Kernel Konvolusi',
      english: 'Convolution Kernel / Filter',
      category: 'CNN',
      simpleDef: 'Matriks kecil yang digeser di atas gambar untuk mengenali pola seperti garis atau sudut.',
      technicalDef: 'Matriks bobot terlatih (mis. 3x3) yang melakukan dot product lokal terhadap input tensor untuk membentuk feature map.',
    },
    {
      id: 'gl-dl-lr',
      menuId: 'deep-learning',
      term: 'Laju Belajar',
      english: 'Learning Rate (η)',
      category: 'Optimisasi',
      simpleDef: 'Besarnya langkah koreksi bobot setiap kali belajar.',
      technicalDef: 'Skalar positif yang mengalikan gradien pada pembaruan parameter. Terlalu besar memicu divergensi; terlalu kecil membuat konvergensi sangat lambat.',
    },
    {
      id: 'gl-dl-lstm',
      menuId: 'deep-learning',
      term: 'LSTM',
      english: 'Long Short-Term Memory',
      category: 'Arsitektur',
      simpleDef: 'Pengembangan RNN dengan tiga gerbang pengatur agar mampu mengingat konteks jangka panjang.',
      technicalDef: 'Sel rekuren dengan jalur cell state dan forget/input/output gates untuk mengatasi vanishing gradient sekuensial.',
    },
    {
      id: 'gl-dl-momentum',
      menuId: 'deep-learning',
      term: 'Momentum',
      english: 'Momentum Optimizer',
      category: 'Optimisasi',
      simpleDef: 'Menambahkan efek lembam agar arah langkah tidak mudah zig-zag.',
      technicalDef: 'Akumulasi rata-rata bergerak eksponensial dari gradien sebelumnya untuk meredam osilasi dan mempercepat penurunan loss.',
    },
    {
      id: 'gl-dl-pooling',
      menuId: 'deep-learning',
      term: 'Pooling',
      english: 'Max / Average Pooling',
      category: 'CNN',
      simpleDef: 'Meringkas area kecil pada feature map agar ukuran gambar mengecil tanpa kehilangan pola penting.',
      technicalDef: 'Operasi downsampling spasial pada CNN yang mengambil nilai maksimum atau rata-rata tiap jendela lokal.',
    },
    {
      id: 'gl-dl-relu',
      menuId: 'deep-learning',
      term: 'ReLU',
      english: 'Rectified Linear Unit',
      category: 'Aktivasi',
      simpleDef: 'Membiarkan angka positif tetap apa adanya dan mengubah angka negatif menjadi nol.',
      technicalDef: 'Fungsi aktivasi f(z) = max(0, z) dengan turunan 1 untuk z > 0 dan 0 untuk z < 0.',
      formulaLatex: '\\text{ReLU}(z) = \\max(0, z)',
    },
    {
      id: 'gl-dl-vanishing',
      menuId: 'deep-learning',
      term: 'Gradien Menghilang',
      english: 'Vanishing Gradient',
      category: 'Training',
      simpleDef: 'Sinyal perbaikan error makin mengecil hingga nyaris nol di lapisan awal.',
      technicalDef: 'Terjadi ketika perkalian berulang turunan fungsi aktivasi bernilai < 1 (mis. Sigmoid/Tanh jenuh) membuat bobot awal hampir tidak berubah.',
    },
  ],
};
