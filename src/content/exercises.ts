import type { ModuleExercise } from './types';

export const MODULE_EXERCISES: Record<string, ModuleExercise> = {
  // === AI KLASIK (11 MODUL) ===
  'ak-pengenalan': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Pengenalan Kecerdasan Buatan',
    instruction: 'Lengkapi bagian kosong pada wacana di bawah untuk membuka modul berikutnya.',
    passage:
      'Kecerdasan buatan berfokus membuat sistem yang dapat menalar dan mengambil keputusan. Dibandingkan kecerdasan alami, AI unggul pada {{b1}} dan kecepatan hitung. Sementara itu, pendekatan {{b2}} seperti logika fuzzy dan algoritma genetika dirancang untuk menoleransi ketidakpastian data.',
    blanks: [
      { id: 'b1', answer: 'konsistensi', placeholder: 'sifat kerja AI' },
      { id: 'b2', answer: 'soft computing', aliases: ['softcomputing'], placeholder: 'nama pendekatan' },
    ],
    hint: 'Lihat kembali poin ke-2 dan ke-3 pada modul ini (konsistensi dan soft computing).',
  },
  'ak-ruang-masalah': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Masalah dan Ruang Masalah',
    instruction: 'Isi istilah yang tepat berdasarkan definisi state space.',
    passage:
      'Himpunan seluruh keadaan yang dapat dicapai dari keadaan awal melalui operator yang sah disebut {{b1}}. Struktur {{b2}} cocok dipakai ketika tidak ada siklus antar keadaan, sedangkan graph digunakan ketika beberapa jalur dapat menuju state yang sama.',
    blanks: [
      { id: 'b1', answer: 'state space', aliases: ['ruang masalah'], placeholder: 'istilah Inggris/Indo' },
      { id: 'b2', answer: 'tree', aliases: ['pohon'], placeholder: 'struktur data' },
    ],
    hint: 'Kata pertama adalah padanan Inggris dari ruang masalah, kata kedua adalah struktur hierarki tanpa siklus.',
  },
  'ak-pencarian': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Skor Prioritas Algoritma A*',
    instruction: 'Lengkapi kode Python untuk menghitung skor f(n) dan memilih node terbaik dari frontier.',
    language: 'python',
    codeTemplate: `def pilih_node_astar(frontier):
    # frontier berisi dict: {"node": str, "g": int, "h": int}
    return min(frontier, key=lambda item: {{b1}} + {{b2}})

kandidat = [
    {"node": "Perpus", "g": 7, "h": 6},
    {"node": "Server", "g": 10, "h": 3},
]
print("Terpilih:", pilih_node_astar(kandidat)["node"])`,
    blanks: [
      { id: 'b1', answer: 'item["g"]', aliases: ["item['g']", 'item["h"]', "item['h']"], placeholder: 'biaya aktual', widthCh: 10 },
      { id: 'b2', answer: 'item["h"]', aliases: ["item['h']", 'item["g"]', "item['g']"], placeholder: 'heuristik', widthCh: 10 },
    ],
    testInputLabel: 'kandidat = [Perpus(g=7,h=6), Server(g=10,h=3)]',
    expectedOutput: 'Terpilih: Perpus  # f(Perpus)=13, f(Server)=13 (tie-break urutan pertama)',
    hint: 'Rumus A* adalah f(n) = g(n) + h(n), jadi akses kunci "g" dan "h" dari variabel item.',
  },
  'ak-and-or': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Graph And-Or dan AO*',
    instruction: 'Lengkapi wacana tentang perbedaan cabang OR dan busur AND.',
    passage:
      'Pada graph And-Or, jika suatu persoalan memiliki cabang {{b1}}, maka cukup satu sub-masalah saja yang diselesaikan. Sebaliknya, pada busur {{b2}}, seluruh sub-masalah wajib berhasil agar tujuan tercapai.',
    blanks: [
      { id: 'b1', answer: 'OR', aliases: ['or'], placeholder: 'AND/OR' },
      { id: 'b2', answer: 'AND', aliases: ['and'], placeholder: 'AND/OR' },
    ],
    hint: 'OR bersifat alternatif (pilih salah satu), AND mengharuskan semua terpenuhi.',
  },
  'ak-representasi': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Representasi Pengetahuan',
    instruction: 'Lengkapi jenis representasi pengetahuan yang tepat.',
    passage:
      'Dalam representasi pengetahuan, logika {{b1}} menggunakan objek, relasi, dan kuantor. Sedangkan model {{b2}} menyimpan pengetahuan dalam bentuk pasangan kondisi IF dan aksi THEN.',
    blanks: [
      { id: 'b1', answer: 'predikat', aliases: ['predicate'], placeholder: 'proposisi/predikat' },
      { id: 'b2', answer: 'aturan produksi', aliases: ['production rules', 'aturan'], placeholder: 'nama model' },
    ],
    hint: 'Logika predikat memperluas proposisi; aturan produksi memakai pola IF-THEN.',
  },
  'ak-sistem-pakar': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Aturan Forward Chaining',
    instruction: 'Lengkapi logika mesin inferensi maju untuk menurunkan fakta baru.',
    language: 'python',
    codeTemplate: `fakta = {"demam", "batuk"}

# Aturan: IF demam AND batuk THEN curiga_flu
if "demam" {{b1}} fakta and "batuk" {{b2}} fakta:
    fakta.add("curiga_flu")

print("Hasil:", "curiga_flu" in fakta)`,
    blanks: [
      { id: 'b1', answer: 'in', placeholder: 'op', widthCh: 4 },
      { id: 'b2', answer: 'in', placeholder: 'op', widthCh: 4 },
    ],
    testInputLabel: 'fakta = {"demam", "batuk"}',
    expectedOutput: 'Hasil: True',
    hint: 'Gunakan operator keanggotaan Python untuk mengecek apakah string ada di dalam set fakta.',
  },
  'ak-ketidakpastian': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Kalkulasi Teorema Bayes',
    instruction: 'Lengkapi rumus peluang posterior P(H|E) menggunakan Python.',
    language: 'python',
    codeTemplate: `def bayes_posterior(likelihood, prior, evidence):
    return ({{b1}} * {{b2}}) / {{b3}}

print(round(bayes_posterior(0.8, 0.25, 0.4), 2))`,
    blanks: [
      { id: 'b1', answer: 'likelihood', aliases: ['prior'], placeholder: 'likelihood', widthCh: 10 },
      { id: 'b2', answer: 'prior', aliases: ['likelihood'], placeholder: 'prior', widthCh: 7 },
      { id: 'b3', answer: 'evidence', placeholder: 'evidence', widthCh: 9 },
    ],
    testInputLabel: 'likelihood=0.8, prior=0.25, evidence=0.4',
    expectedOutput: '0.5',
    hint: 'P(H|E) = (P(E|H) * P(H)) / P(E).',
  },
  'ak-csp': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Constraint Satisfaction Problem',
    instruction: 'Lengkapi tiga komponen dan metode pemangkasan CSP.',
    passage:
      'Setiap persoalan CSP terdiri dari variabel, {{b1}}, dan constraint. Untuk mempercepat pencarian dibandingkan backtracking biasa, metode {{b2}} memangkas nilai domain tetangga yang melanggar aturan lebih awal.',
    blanks: [
      { id: 'b1', answer: 'domain', placeholder: 'komponen ke-2' },
      { id: 'b2', answer: 'forward checking', aliases: ['forwardchecking'], placeholder: 'nama metode' },
    ],
    hint: 'Tuple CSP adalah (X, D, C). Metode pemangkasan dini disebut Forward Checking.',
  },
  'ak-fuzzy': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Operator AND Aturan Fuzzy Mamdani',
    instruction: 'Lengkapi fungsi firing strength aturan fuzzy menggunakan operator yang sesuai.',
    language: 'python',
    codeTemplate: `def firing_strength_and(mu_suhu, mu_lembab):
    # Pada Mamdani, operator AND mengambil nilai terkecil
    return {{b1}}(mu_suhu, mu_lembab)

print(firing_strength_and(0.6, 0.35))`,
    blanks: [
      { id: 'b1', answer: 'min', placeholder: 'fn', widthCh: 5 },
    ],
    testInputLabel: 'mu_suhu=0.6, mu_lembab=0.35',
    expectedOutput: '0.35',
    hint: 'Gunakan fungsi bawaan Python untuk mengambil nilai minimum dari dua derajat keanggotaan.',
  },
  'ak-genetika': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Algoritma Genetika',
    instruction: 'Lengkapi istilah tahapan evolusi pada GA.',
    passage:
      'Dalam Algoritma Genetika, kandidat solusi dikodekan sebagai {{b1}}. Setelah dinilai dengan fungsi fitness, operator {{b2}} menukar bagian gen dari dua individu induk, lalu mutasi menjaga keragaman populasi.',
    blanks: [
      { id: 'b1', answer: 'kromosom', aliases: ['chromosome'], placeholder: 'representasi' },
      { id: 'b2', answer: 'crossover', aliases: ['kawin silang'], placeholder: 'operator' },
    ],
    hint: 'Kandidat solusi disebut kromosom, pertukaran gen antar induk disebut crossover.',
  },
  'ak-jst': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Fungsi Aktivasi Perceptron',
    instruction: 'Lengkapi perhitungan penjumlahan berbobot z dan ambang batas Perceptron.',
    language: 'python',
    codeTemplate: `def perceptron(x1, x2, w1, w2, b):
    z = w1 * x1 + w2 * x2 {{b1}} b
    return 1 if z >= {{b2}} else 0

print(perceptron(1, 1, 0.6, 0.6, -1.0))`,
    blanks: [
      { id: 'b1', answer: '+', placeholder: 'op', widthCh: 3 },
      { id: 'b2', answer: '0', placeholder: 'ambang', widthCh: 3 },
    ],
    testInputLabel: 'x=(1,1), w=(0.6,0.6), b=-1.0',
    expectedOutput: '1  # karena z = 0.2 >= 0',
    hint: 'Bias ditambahkan ke hasil perkalian bobot dan input; ambang fungsi step adalah 0.',
  },

  // === MACHINE LEARNING (7 MODUL) ===
  'ml-pengenalan': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Pengenalan Machine Learning',
    instruction: 'Lengkapi perbedaan pemrograman tradisional dengan Machine Learning.',
    passage:
      'Pada pemrograman tradisional, komputer menerima data dan {{b1}} eksplisit untuk menghasilkan output. Sebaliknya, pada Machine Learning, algoritma mempelajari {{b2}} langsung dari data dan contoh jawaban.',
    blanks: [
      { id: 'b1', answer: 'aturan', aliases: ['rules', 'if-else'], placeholder: 'if-else/aturan' },
      { id: 'b2', answer: 'pola', aliases: ['model'], placeholder: 'pola/model' },
    ],
    hint: 'Pemrograman tradisional memakai aturan eksplisit; ML mempelajari pola/model dari data.',
  },
  'ml-jenis': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Jenis-Jenis Machine Learning',
    instruction: 'Lengkapi dua paradigma utama pembelajaran mesin.',
    passage:
      'Pembelajaran {{b1}} menggunakan pasangan fitur X dan label y untuk melakukan prediksi. Sebaliknya, pembelajaran {{b2}} mencari kelompok atau struktur tersembunyi tanpa label target.',
    blanks: [
      { id: 'b1', answer: 'supervised', aliases: ['terawasi'], placeholder: 'dengan label' },
      { id: 'b2', answer: 'unsupervised', aliases: ['tak terawasi'], placeholder: 'tanpa label' },
    ],
    hint: 'Supervised = terawasi (ada label), Unsupervised = tak terawasi (tanpa label).',
  },
  'ml-bias-variance': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Overfitting, Underfitting, Bias, & Variance',
    instruction: 'Isi istilah kondisi error model di bawah ini.',
    passage:
      'Ketika model terlalu sederhana (bias tinggi) dan gagal menangkap pola bahkan pada data latih, terjadi {{b1}}. Sebaliknya, ketika model menghafal noise (variance tinggi) sehingga error uji melonjak, terjadi {{b2}}.',
    blanks: [
      { id: 'b1', answer: 'underfitting', placeholder: 'bias tinggi' },
      { id: 'b2', answer: 'overfitting', placeholder: 'variance tinggi' },
    ],
    hint: 'Underfitting = terlalu sederhana, Overfitting = menghafal data latih.',
  },
  'ml-regresi': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Prediksi, Update Linear Regression & RMSE',
    instruction: 'Lengkapi rumus prediksi garis dan pembaruan bobot Gradient Descent.',
    language: 'python',
    codeTemplate: `def step_regresi(x, y, w, b, lr):
    y_hat = w * x {{b1}} b
    err = y_hat - y
    dw = 2 * err * x
    w_baru = w {{b2}} lr * dw
    return round(w_baru, 3)

print(step_regresi(2, 5, 1.0, 1.0, 0.1))`,
    blanks: [
      { id: 'b1', answer: '+', placeholder: 'op', widthCh: 3 },
      { id: 'b2', answer: '-', placeholder: 'op', widthCh: 3 },
    ],
    testInputLabel: 'x=2, y=5, w=1.0, b=1.0, lr=0.1',
    expectedOutput: '1.8  # err = -2, dw = -8, w_baru = 1.0 - 0.1*(-8)',
    hint: 'Persamaan garis adalah w*x + b, dan Gradient Descent mengurangi bobot dengan arah gradien (-).',
  },
  'ml-klasifikasi': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Precision & Recall Klasifikasi',
    instruction: 'Lengkapi penyebut rumus Precision dan Recall dari Confusion Matrix.',
    language: 'python',
    codeTemplate: `def evaluasi(tp, fp, fn):
    precision = tp / (tp + {{b1}})
    recall = tp / (tp + {{b2}})
    return round(precision, 2), round(recall, 2)

print(evaluasi(80, 20, 10))`,
    blanks: [
      { id: 'b1', answer: 'fp', aliases: ['FP'], placeholder: 'fp/fn', widthCh: 4 },
      { id: 'b2', answer: 'fn', aliases: ['FN'], placeholder: 'fp/fn', widthCh: 4 },
    ],
    testInputLabel: 'TP=80, FP=20, FN=10',
    expectedOutput: '(0.8, 0.89)',
    hint: 'Precision = TP / (TP + FP); Recall = TP / (TP + FN).',
  },
  'ml-clustering': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Cek Tetangga Radius eps (DBSCAN)',
    instruction: 'Lengkapi syarat jarak Euclidean agar titik p2 masuk radius eps dari titik p1.',
    language: 'python',
    codeTemplate: `import math

def dalam_radius(x1, y1, x2, y2, eps):
    jarak = math.hypot(x1 - x2, y1 - y2)
    return jarak {{b1}} {{b2}}

print(dalam_radius(1.0, 1.0, 1.4, 1.3, 0.8))`,
    blanks: [
      { id: 'b1', answer: '<=', placeholder: 'op', widthCh: 4 },
      { id: 'b2', answer: 'eps', placeholder: 'radius', widthCh: 5 },
    ],
    testInputLabel: 'p1=(1,1), p2=(1.4,1.3), eps=0.8',
    expectedOutput: 'True  # jarak = 0.5 <= 0.8',
    hint: 'Pada DBSCAN, titik dianggap tetangga bila jaraknya lebih kecil atau sama dengan (<=) eps.',
  },
  'ml-transisi-dl': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Mengapa Deep Learning Muncul?',
    instruction: 'Lengkapi alasan transisi dari ML klasik menuju Deep Learning.',
    passage:
      'ML klasik membutuhkan {{b1}} manual yang sulit saat menangani data tidak terstruktur seperti gambar atau audio. Deep Learning mengatasi batas ini dengan mempelajari representasi fitur secara otomatis menggunakan jaringan syaraf berlapis dan komputasi paralel {{b2}}.',
    blanks: [
      { id: 'b1', answer: 'feature engineering', aliases: ['ekstraksi fitur', 'fitur'], placeholder: 'proses fitur' },
      { id: 'b2', answer: 'GPU', aliases: ['gpu'], placeholder: 'hardware' },
    ],
    hint: 'Proses membuat fitur manual disebut feature engineering; hardware paralel yang mempercepat training adalah GPU.',
  },

  // === DEEP LEARNING (8 MODUL) ===
  'dl-pengenalan': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Pengenalan Deep Learning',
    instruction: 'Lengkapi alasan pentingnya fungsi aktivasi non-linear dan hidden layer.',
    passage:
      'Tanpa fungsi aktivasi {{b1}}, tumpukan beberapa lapisan linear hanya setara dengan satu transformasi linear saja. Menambahkan {{b2}} layer memungkinkan jaringan mempelajari batas keputusan kompleks seperti pola XOR.',
    blanks: [
      { id: 'b1', answer: 'non-linear', aliases: ['nonlinear', 'non linear'], placeholder: 'jenis aktivasi' },
      { id: 'b2', answer: 'hidden', aliases: ['tersembunyi'], placeholder: 'jenis layer' },
    ],
    hint: 'Aktivasinya harus non-linear, dan layer di antara input & output disebut hidden layer.',
  },
  'dl-aktivasi': {
    kind: 'code',
    title: 'Praktikum Mini IDE: ReLU & Turunan Sigmoid',
    instruction: 'Lengkapi implementasi fungsi ReLU dan rumus turunan Sigmoid.',
    language: 'python',
    codeTemplate: `def relu(z):
    return {{b1}}(0, z)

def sigmoid_deriv(s):
    # s = sigmoid(z)
    return s * (1 - {{b2}})

print(relu(-3), round(sigmoid_deriv(0.5), 2))`,
    blanks: [
      { id: 'b1', answer: 'max', placeholder: 'fn', widthCh: 5 },
      { id: 'b2', answer: 's', placeholder: 'var', widthCh: 3 },
    ],
    testInputLabel: 'relu(-3), sigmoid_deriv(0.5)',
    expectedOutput: '0 0.25',
    hint: 'ReLU mengambil max(0, z). Turunan Sigmoid adalah s * (1 - s).',
  },
  'dl-forward-backprop': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Backpropagation (Chain Rule)',
    instruction: 'Lengkapi rumus delta output dan pembaruan bobot pada satu langkah Backpropagation.',
    language: 'python',
    codeTemplate: `def backprop_step(a_out, target, a_hidden, w_old, lr):
    # Loss = 0.5 * (a_out - target)^2, aktivasi sigmoid
    dL_da = a_out - target
    da_dz = a_out * (1 - a_out)
    delta_o = dL_da * {{b1}}
    dL_dw = delta_o * a_hidden
    w_new = w_old - {{b2}} * dL_dw
    return round(w_new, 4)

print(backprop_step(0.6, 1.0, 0.5, 0.4, 0.5))`,
    blanks: [
      { id: 'b1', answer: 'da_dz', placeholder: 'turunan', widthCh: 7 },
      { id: 'b2', answer: 'lr', placeholder: 'rate', widthCh: 4 },
    ],
    testInputLabel: 'a_out=0.6, target=1.0, a_hidden=0.5, w_old=0.4, lr=0.5',
    expectedOutput: '0.424  # bobot naik mendekati target 1.0',
    hint: 'Chain Rule mengalikan dL_da dengan da_dz; update bobot mengalikan gradien dengan lr.',
  },
  'dl-optimizer': {
    kind: 'code',
    title: 'Praktikum Mini IDE: SGD dengan Momentum',
    instruction: 'Lengkapi rumus akumulasi kecepatan v pada optimizer Momentum.',
    language: 'python',
    codeTemplate: `def momentum_update(w, v_prev, grad, lr, gamma=0.9):
    v = gamma * {{b1}} + lr * grad
    w_new = w {{b2}} v
    return round(w_new, 3), round(v, 3)

print(momentum_update(2.0, 0.1, 0.5, 0.2))`,
    blanks: [
      { id: 'b1', answer: 'v_prev', placeholder: 'kecepatan lama', widthCh: 7 },
      { id: 'b2', answer: '-', placeholder: 'op', widthCh: 3 },
    ],
    testInputLabel: 'w=2.0, v_prev=0.1, grad=0.5, lr=0.2, gamma=0.9',
    expectedOutput: '(1.81, 0.19)',
    hint: 'Momentum menggabungkan kecepatan sebelumnya (v_prev) lalu mengurangkan v dari w.',
  },
  'dl-regularisasi': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Regularisasi & Stabilisasi',
    instruction: 'Lengkapi dua teknik penting untuk mencegah overfitting dan menstabilkan aktivasi.',
    passage:
      'Teknik {{b1}} mematikan sebagian neuron secara acak saat training untuk mencegah ketergantungan pada satu jalur. Sementara itu, {{b2}} menghentikan training ketika validation loss berhenti membaik.',
    blanks: [
      { id: 'b1', answer: 'dropout', placeholder: 'nama teknik' },
      { id: 'b2', answer: 'early stopping', aliases: ['earlystopping'], placeholder: 'nama teknik' },
    ],
    hint: 'Dropout mematikan neuron acak; Early Stopping menghentikan training di titik validation terbaik.',
  },
  'dl-cnn': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Rumus Dimensi Output Konvolusi',
    instruction: 'Lengkapi rumus ukuran output feature map 2D pada CNN.',
    language: 'python',
    codeTemplate: `def conv_output_size(N, K, P=0, S=1):
    # N=input, K=kernel, P=padding, S=stride
    return ((N - {{b1}} + 2 * P) // {{b2}}) + 1

print(conv_output_size(6, 3, P=0, S=1))`,
    blanks: [
      { id: 'b1', answer: 'K', aliases: ['k'], placeholder: 'kernel', widthCh: 4 },
      { id: 'b2', answer: 'S', aliases: ['s'], placeholder: 'stride', widthCh: 4 },
    ],
    testInputLabel: 'N=6, K=3, P=0, S=1',
    expectedOutput: '4',
    hint: 'Rumusnya adalah floor((N - K + 2*P) / S) + 1.',
  },
  'dl-sequence-ae': {
    kind: 'cloze',
    title: 'Uji Pemahaman: RNN, LSTM, dan Autoencoder',
    instruction: 'Lengkapi peran arsitektur sekuensial dan kompresi representasi.',
    passage:
      'Untuk mengatasi keterbatasan memori jangka pendek RNN, sel {{b1}} menambahkan cell state dan tiga gate pengatur. Adapun {{b2}} memampatkan input ke ruang laten (bottleneck) lalu merekonstruksinya kembali.',
    blanks: [
      { id: 'b1', answer: 'LSTM', aliases: ['lstm'], placeholder: 'singkatan 4 huruf' },
      { id: 'b2', answer: 'autoencoder', placeholder: 'nama arsitektur' },
    ],
    hint: 'Long Short-Term Memory disingkat LSTM; pasangan Encoder-Decoder tanpa label disebut Autoencoder.',
  },
  'dl-transisi-genai': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Transisi ke Generative AI',
    instruction: 'Lengkapi alasan Transformer menggantikan RNN pada model bahasa modern.',
    passage:
      'RNN memproses urutan kata satu per satu sehingga sulit diparalelkan di GPU. Arsitektur {{b1}} memanfaatkan mekanisme {{b2}} untuk membaca seluruh konteks kalimat secara paralel.',
    blanks: [
      { id: 'b1', answer: 'transformer', placeholder: 'arsitektur' },
      { id: 'b2', answer: 'self-attention', aliases: ['attention', 'self attention'], placeholder: 'mekanisme' },
    ],
    hint: 'Arsitekturnya adalah Transformer dengan mekanisme Self-Attention.',
  },

  // === GENERATIVE AI (7 MODUL) ===
  'gen-evolusi': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Model Diskriminatif vs Generatif',
    instruction: 'Lengkapi perbedaan tujuan belajar kedua jenis model.',
    passage:
      'Model {{b1}} mempelajari peluang bersyarat P(y|x) untuk mengklasifikasikan data, sedangkan model {{b2}} mempelajari distribusi data untuk menghasilkan konten baru seperti teks atau gambar.',
    blanks: [
      { id: 'b1', answer: 'diskriminatif', aliases: ['discriminative'], placeholder: 'pemilah kelas' },
      { id: 'b2', answer: 'generatif', aliases: ['generative'], placeholder: 'pencipta konten' },
    ],
    hint: 'Diskriminatif memilah kelas; Generatif menghasilkan konten baru.',
  },
  'gen-token': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Cosine Similarity Embedding',
    instruction: 'Lengkapi rumus kemiripan kosinus antara dua vektor embedding.',
    language: 'python',
    codeTemplate: `import math

def cosine_sim(u, v):
    dot = sum(a * b for a, b in zip(u, v))
    norm_u = math.sqrt(sum(a * a for a in u))
    norm_v = math.sqrt(sum(b * b for b in v))
    return {{b1}} / ({{b2}} * norm_v)

print(round(cosine_sim([1, 2], [2, 4]), 2))`,
    blanks: [
      { id: 'b1', answer: 'dot', placeholder: 'pembilang', widthCh: 5 },
      { id: 'b2', answer: 'norm_u', aliases: ['norm_v'], placeholder: 'panjang u', widthCh: 7 },
    ],
    testInputLabel: 'u=[1, 2], v=[2, 4]',
    expectedOutput: '1.0  # arah vektor identik',
    hint: 'Cosine Similarity membagi dot product (dot) dengan perkalian panjang norm_u * norm_v.',
  },
  'gen-arsitektur': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Varian & Urutan pada Transformer',
    instruction: 'Lengkapi komponen penanda urutan dan varian arsitektur LLM chat modern.',
    passage:
      'Karena Transformer memproses seluruh token secara paralel, informasi urutan disuntikkan melalui {{b1}}. Model LLM generatif seperti GPT dan Llama umumnya menggunakan varian {{b2}}.',
    blanks: [
      { id: 'b1', answer: 'positional encoding', aliases: ['positional', 'rope'], placeholder: 'penanda posisi' },
      { id: 'b2', answer: 'decoder-only', aliases: ['decoder only', 'decoder'], placeholder: 'varian arsitektur' },
    ],
    hint: 'Penanda urutan disebut Positional Encoding; LLM autoregresif memakai Decoder-Only.',
  },
  'gen-transformer': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Scaled Dot-Product Attention',
    instruction: 'Lengkapi faktor pembagi skala agar nilai dot product tidak menjenuhkan Softmax.',
    language: 'python',
    codeTemplate: `import math

def attention_score(dot_qk, d_k):
    return dot_qk / math.{{b1}}({{b2}})

print(round(attention_score(8.0, 4), 2))`,
    blanks: [
      { id: 'b1', answer: 'sqrt', placeholder: 'fn', widthCh: 5 },
      { id: 'b2', answer: 'd_k', placeholder: 'dimensi', widthCh: 5 },
    ],
    testInputLabel: 'dot_qk=8.0, d_k=4',
    expectedOutput: '4.0',
    hint: 'Rumus Attention membagi Q.K^T dengan akar kuadrat dimensi key: math.sqrt(d_k).',
  },
  'gen-sampling': {
    kind: 'code',
    title: 'Praktikum Mini IDE: Temperature Scaling',
    instruction: 'Lengkapi operasi scaling logits sebelum masuk ke fungsi Softmax.',
    language: 'python',
    codeTemplate: `def scale_logits(logits, temperature):
    # Semakin kecil temperature, semakin tajam distribusi peluang
    return [z {{b1}} {{b2}} for z in logits]

print(scale_logits([2.0, 1.0], 0.5))`,
    blanks: [
      { id: 'b1', answer: '/', placeholder: 'op', widthCh: 3 },
      { id: 'b2', answer: 'temperature', placeholder: 'pembagi', widthCh: 11 },
    ],
    testInputLabel: 'logits=[2.0, 1.0], temperature=0.5',
    expectedOutput: '[4.0, 2.0]',
    hint: 'Logits dibagi dengan nilai temperature sebelum dihitung Softmax.',
  },
  'gen-rag-ethics': {
    kind: 'cloze',
    title: 'Uji Pemahaman: RAG dan Halusinasi',
    instruction: 'Lengkapi istilah mekanisme pengambilan dokumen dan kesalahan faktual LLM.',
    passage:
      'Untuk menekan risiko {{b1}} (jawaban yang meyakinkan tetapi salah secara faktual), pendekatan {{b2}} mencari potongan dokumen relevan lebih dulu lalu menyisipkannya ke dalam prompt model.',
    blanks: [
      { id: 'b1', answer: 'halusinasi', aliases: ['hallucination'], placeholder: 'kesalahan faktual' },
      { id: 'b2', answer: 'RAG', aliases: ['rag'], placeholder: 'singkatan 3 huruf' },
    ],
    hint: 'Kesalahan mengarang fakta disebut halusinasi; Retrieval-Augmented Generation disingkat RAG.',
  },
  'gen-finetuning-etika': {
    kind: 'cloze',
    title: 'Uji Pemahaman: Fine-Tuning Hemat Memori (LoRA)',
    instruction: 'Lengkapi istilah teknik fine-tuning efisien dan prinsip verifikasi AI.',
    passage:
      'Teknik {{b1}} membekukan bobot asli model besar lalu hanya melatih matriks adaptor kecil berperingkat rendah. Dalam penggunaan akademik, setiap klaim faktual keluaran AI tetap wajib melalui proses {{b2}} terhadap sumber asli.',
    blanks: [
      { id: 'b1', answer: 'LoRA', aliases: ['lora'], placeholder: 'singkatan 4 huruf' },
      { id: 'b2', answer: 'verifikasi', aliases: ['validasi', 'pengecekan'], placeholder: 'tindakan' },
    ],
    hint: 'Low-Rank Adaptation disingkat LoRA; pastikan selalu melakukan verifikasi fakta.',
  },
};
