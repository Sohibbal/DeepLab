import type { MenuDefinition } from '../types';

export const machineLearningMenu: MenuDefinition = {
  id: 'machine-learning',
  slug: '/machine-learning',
  title: 'Machine Learning',
  shortTitle: 'Machine Learning',
  subtitle: 'Dari pengenalan, paradigma, Bias-Variance, Regresi, Klasifikasi, Clustering (K-Means & DBSCAN), hingga transisi ke Deep Learning',
  summary:
    'Inti AI modern berbasis data: membangun, mengevaluasi, dan memahami cara kerja algoritma Supervised dan Unsupervised Learning secara bertahap dengan data dinamis.',
  prep: {
    summary:
      'Machine Learning bertumpu pada pemahaman data tabular, aljabar linear, statistika, serta disiplin evaluasi agar model tidak hanya menghafal data latih.',
    mathPrerequisites: [
      'Aljabar Linear: vektor, perkalian titik (dot product), dan perkalian matriks.',
      'Statistika & Probabilitas: rata-rata, variansi, distribusi peluang, dan peluang bersyarat.',
      'Kalkulus dasar: konsep turunan untuk meminimalkan fungsi galat (loss function).',
    ],
    software: [
      'Python 3.10+ dengan Jupyter Notebook, VS Code, atau Google Colab.',
      'Spreadsheet dasar atau viewer CSV untuk memeriksa isi dataset sebelum dilatih.',
    ],
    libraries: [
      { name: 'numpy', purpose: 'Operasi array dan aljabar linear cepat.' },
      { name: 'pandas', purpose: 'Membaca CSV/Excel, membersihkan missing value, dan mengolah tabel.' },
      { name: 'scikit-learn', purpose: 'Pipeline preprocessing, split data, algoritma klasik ML, dan metrik evaluasi.' },
      { name: 'matplotlib / seaborn', purpose: 'Eksplorasi sebaran fitur dan visualisasi confusion matrix.' },
    ],
    hardware: [
      { label: 'Minimum', detail: 'CPU standar dan RAM 8 GB sudah memadai untuk dataset tabular kecil hingga menengah.' },
      { label: 'Catatan', detail: 'GPU tidak wajib untuk Regresi, KNN, Decision Tree, K-Means, maupun DBSCAN.' },
    ],
    quickChecklist: [
      'Memisahkan data latih (train) dan data uji (test) sebelum melakukan scaling.',
      'Memahami perbedaan tipe kolom numerik kontinu vs kategorikal.',
      'Menyiapkan dataset CSV/TSV/JSON/XLSX sendiri bila ingin menguji simulator secara custom.',
    ],
  },
  theory: [
    // MATERI 1
    {
      id: 'ml-pengenalan',
      title: 'Pengenalan Machine Learning',
      summary:
        'Memahami bagaimana komputer belajar pola dari data dibandingkan pemrograman aturan eksplisit (rule-based), beserta siklus hidup proyek ML.',
      points: [
        'Pada pemrograman tradisional, manusia menulis aturan eksplisit + data -> komputer menghasilkan jawaban.',
        'Pada Machine Learning, manusia menyediakan data + contoh jawaban (atau pola data) -> algoritma mempelajari aturan/model secara otomatis.',
        'Pipeline standar ML: Kumpulkan Data -> Eksplorasi (EDA) -> Preprocessing & Feature Scaling -> Split Train/Test -> Latih Model -> Evaluasi -> Deploy & Pantau.',
      ],
      comparisonTable: {
        title: 'Pemrograman Tradisional vs Machine Learning',
        headers: ['Aspek', 'Pemrograman Tradisional', 'Machine Learning'],
        rows: [
          ['Input utama', 'Data + Aturan (if-else)', 'Data + Contoh Jawaban / Pola'],
          ['Output', 'Hasil / Keputusan', 'Model (pola matematis)'],
          ['Cocok untuk', 'Aturan pasti (pajak, syarat SKS)', 'Pola kompleks (prediksi, spam, segmentasi)'],
          ['Pemeliharaan', 'Ubah kode aturan manual', 'Latih ulang dengan data terbaru'],
        ],
      },
    },
    // MATERI 2
    {
      id: 'ml-jenis',
      title: 'Jenis-Jenis Machine Learning',
      summary:
        'Mengenal empat paradigma utama pembelajaran mesin beserta kapan masing-masing digunakan.',
      points: [
        'Supervised Learning belajar dari pasangan fitur (X) dan label (y). Terbagi menjadi Regresi (target angka) dan Klasifikasi (target kelas).',
        'Unsupervised Learning bekerja tanpa label untuk menemukan struktur tersembunyi seperti kelompok data (Clustering) atau reduksi dimensi.',
        'Semi-Supervised Learning menggabungkan sedikit data berlabel dengan banyak data tak berlabel untuk menghemat biaya pelabelan.',
        'Reinforcement Learning melatih agen mengambil keputusan berurutan di suatu lingkungan berdasarkan umpan balik reward dan penalti.',
      ],
      comparisonTable: {
        title: 'Perbandingan Paradigma Machine Learning',
        headers: ['Paradigma', 'Label Data', 'Tujuan Utama', 'Contoh Algoritma', 'Contoh Kasus'],
        rows: [
          ['Supervised: Regresi', 'Ada (numerik)', 'Memprediksi angka kontinu', 'Linear, Polynomial, Ridge', 'Estimasi harga rumah'],
          ['Supervised: Klasifikasi', 'Ada (kategori)', 'Menentukan kelas diskrit', 'Logistic, KNN, Naive Bayes, Tree', 'Deteksi spam email'],
          ['Unsupervised', 'Tidak ada', 'Pengelompokan / struktur', 'K-Means, DBSCAN, PCA', 'Segmentasi pelanggan'],
          ['Reinforcement', 'Reward / Penalti', 'Memaksimalkan skor aksi', 'Q-Learning, Policy Gradient', 'Robot navigasi / game'],
        ],
      },
    },
    // MATERI 3
    {
      id: 'ml-bias-variance',
      title: 'Underfitting, Overfitting, Bias, dan Variance',
      summary:
        'Menjaga keseimbangan kapasitas model agar akurat pada data baru (generalisasi), bukan sekadar menghafal data latih.',
      points: [
        'Bias adalah kesalahan akibat asumsi model terlalu sederhana (terkait Underfitting: error latih tinggi dan error uji tinggi).',
        'Variance adalah sensitivitas model yang berlebihan terhadap fluktuasi kecil/noise data latih (terkait Overfitting: error latih sangat rendah, error uji melonjak).',
        'Solusi praktis untuk Overfitting: perbanyak data, kurangi kompleksitas model, gunakan K-Fold Cross-Validation, serta terapkan regularisasi L1/L2.',
        'Solusi praktis untuk Underfitting: tambah fitur yang relevan, tingkatkan kapasitas model, atau kurangi regularisasi yang terlalu kuat.',
      ],
      formulaLatex: '\\text{Total Error} = \\text{Bias}^2 + \\text{Variance} + \\text{Irreducible Noise}',
      formulaCaption: 'Meningkatkan kompleksitas model biasanya menurunkan Bias tetapi menaikkan Variance.',
      comparisonTable: {
        title: 'Diagnosis Cepat Underfitting vs Optimal vs Overfitting',
        headers: ['Kondisi', 'Error Data Latih', 'Error Data Uji', 'Tindakan yang Disarankan'],
        rows: [
          ['Underfitting (High Bias)', 'Tinggi', 'Tinggi', 'Tambah fitur atau naikkan kapasitas model'],
          ['Optimal Fit (Balanced)', 'Rendah', 'Rendah', 'Model siap diuji lebih lanjut'],
          ['Overfitting (High Variance)', 'Sangat rendah', 'Tinggi', 'Tambah data, Cross-Validation, Regularisasi'],
        ],
      },
    },
    // MATERI 4
    {
      id: 'ml-regresi',
      title: 'Supervised Learning: Regresi & Metrik Evaluasi',
      summary:
        'Memprediksi nilai numerik kontinu melalui beberapa algoritma regresi utama lalu mengevaluasi galatnya secara objektif.',
      points: [
        'Selalu periksa skala fitur sebelum melatih model berbasis gradien atau regularisasi agar konvergensi stabil.',
        'Pilih algoritma dari yang paling sederhana (Linear Regression) sebagai baseline sebelum beralih ke model non-linear atau ensemble.',
      ],
      subSections: [
        {
          id: 'reg-linear',
          badge: 'Algoritma 1',
          title: 'Linear Regression',
          summary: 'Mencari garis lurus terbaik yang meminimalkan rata-rata kuadrat error menggunakan Gradient Descent atau Ordinary Least Squares.',
          points: [
            'Sangat mudah diinterpretasikan: koefisien w menunjukkan besar perubahan y setiap x naik 1 satuan.',
            'Keterbatasan: hanya akurat bila hubungan fitur dan target mendekati linear.',
          ],
          formulaLatex: '\\hat{y} = w x + b',
          imagePlaceholder: {
            title: 'Diagram Garis Linear Regression & Residual',
            caption: 'Placeholder gambar: scatter plot dengan garis prediksi lurus dan jarak vertikal (residual) tiap titik.',
          },
        },
        {
          id: 'reg-poly',
          badge: 'Algoritma 2',
          title: 'Polynomial Regression',
          summary: 'Memperluas Linear Regression dengan fitur pangkat (x², x³, ...) untuk menangkap pola melengkung.',
          points: [
            'Derajat polinomial terlalu kecil memicu underfitting; terlalu besar mudah menyebabkan overfitting tajam di tepi data.',
          ],
          formulaLatex: '\\hat{y} = w_0 + w_1 x + w_2 x^2 + \\dots + w_d x^d',
          imagePlaceholder: {
            title: 'Perbandingan Kurva Polynomial Derajat 1, 3, dan 12',
            caption: 'Placeholder gambar: menunjukkan transisi underfitting, optimal fit, dan overfitting.',
          },
        },
        {
          id: 'reg-regularized',
          badge: 'Algoritma 3',
          title: 'Ridge (L2) & Lasso (L1) Regression',
          summary: 'Menambahkan penalti besar bobot ke fungsi loss agar model tetap sederhana dan tahan terhadap overfitting.',
          points: [
            'Ridge (L2) mengecilkan semua bobot mendekati nol secara halus.',
            'Lasso (L1) dapat mendorong bobot fitur yang kurang penting tepat menjadi nol (seleksi fitur otomatis).',
          ],
          formulaLatex: 'L_{\\text{Ridge}} = \\text{MSE} + \\alpha \\sum w_j^2, \\quad L_{\\text{Lasso}} = \\text{MSE} + \\alpha \\sum |w_j|',
          imagePlaceholder: {
            title: 'Ilustrasi Penalti Regularisasi L1 (Belah Ketupat) vs L2 (Lingkaran)',
            caption: 'Placeholder gambar: mengapa Lasso menghasilkan bobot nol sedangkan Ridge mengecilkan bobot.',
          },
        },
        {
          id: 'reg-metrics',
          badge: 'Metrik Evaluasi Regresi',
          title: 'MAE, MSE, RMSE, dan R² Score',
          summary: 'Empat ukuran utama untuk menilai seberapa dekat prediksi angka model terhadap nilai asli.',
          points: [
            'MAE (Mean Absolute Error): rata-rata selisih absolut; satuannya sama dengan target dan tahan terhadap outlier ekstrem.',
            'MSE (Mean Squared Error): mengkuadratkan error sehingga sangat sensitif terhadap kesalahan besar.',
            'RMSE (Root Mean Squared Error): akar dari MSE agar kembali ke satuan asli target.',
            'R² Score (Koefisien Determinasi): porsi variasi data yang dijelaskan model (mendekati 1 = makin baik).',
          ],
          formulaLatex: '\\text{MAE} = \\frac{1}{n}\\sum |y_i - \\hat{y}_i|, \\quad \\text{RMSE} = \\sqrt{\\frac{1}{n}\\sum (y_i - \\hat{y}_i)^2}, \\quad R^2 = 1 - \\frac{SS_{\\text{res}}}{SS_{\\text{tot}}}',
          imagePlaceholder: {
            title: 'Visualisasi Perbandingan MAE vs MSE pada Titik Outlier',
            caption: 'Placeholder gambar: bagaimana satu titik jauh memengaruhi kuadrat error dibanding error absolut.',
          },
        },
      ],
      simulatorId: 'linear-reg',
    },
    // MATERI 5
    {
      id: 'ml-klasifikasi',
      title: 'Supervised Learning: Klasifikasi & Metrik Evaluasi',
      summary:
        'Memetakan fitur ke label kelas diskrit melalui lima algoritma klasifikasi populer dan mengevaluasi performanya memakai Confusion Matrix.',
      points: [
        'Pada klasifikasi, kesalahan memprediksi kelas positif sebagai negatif (FN) sering memiliki dampak berbeda dari false alarm (FP).',
        'Oleh karena itu, pemilihan metrik harus disesuaikan dengan risiko nyata di domain kasus.',
      ],
      subSections: [
        {
          id: 'clf-logreg',
          badge: 'Algoritma 1',
          title: 'Logistic Regression',
          summary: 'Menggunakan fungsi Sigmoid untuk mengubah skor linear menjadi probabilitas kelas di rentang (0, 1).',
          points: [
            'Menghasilkan decision boundary linear yang mudah dijelaskan.',
            'Ambang (threshold) default 0.5 dapat digeser untuk mengatur keseimbangan Precision vs Recall.',
          ],
          formulaLatex: 'p = \\sigma(z) = \\frac{1}{1 + e^{-(w \\cdot x + b)}}',
          imagePlaceholder: {
            title: 'Kurva Sigmoid & Threshold Klasifikasi Biner',
            caption: 'Placeholder gambar: pemetaan skor z ke probabilitas 0 sampai 1 dengan garis ambang 0.5.',
          },
        },
        {
          id: 'clf-knn',
          badge: 'Algoritma 2',
          title: 'K-Nearest Neighbors (KNN)',
          summary: 'Mengklasifikasikan titik uji berdasarkan suara terbanyak dari k tetangga terdekatnya.',
          points: [
            'Wajib melakukan scaling fitur karena perhitungan jarak Euclidean/Manhattan sensitif terhadap satuan.',
            'Nilai k terlalu kecil rentan noise; k terlalu besar membuat batas kelas terlalu kabur.',
          ],
          formulaLatex: 'd_{\\text{Euclidean}} = \\sqrt{\\sum (x_i - y_i)^2}, \\quad d_{\\text{Manhattan}} = \\sum |x_i - y_i|',
          imagePlaceholder: {
            title: 'Ilustrasi Voting K=3 vs K=7 pada KNN',
            caption: 'Placeholder gambar: lingkaran radius tetangga terdekat di sekitar titik uji.',
          },
        },
        {
          id: 'clf-nb-tree-svm',
          badge: 'Algoritma 3 sampai 5',
          title: 'Naive Bayes, Decision Tree, dan SVM (Ringkas)',
          summary: 'Tiga pendekatan berbeda yang sangat sering digunakan pada data tabular dan teks.',
          points: [
            'Naive Bayes: menghitung probabilitas posterior dengan asumsi fitur saling independen (cepat untuk klasifikasi teks/spam).',
            'Decision Tree & Random Forest: memecah data berdasarkan Entropy / Information Gain atau Gini Impurity.',
            'SVM (Support Vector Machine): mencari hyperplane dengan jarak margin paling lebar antar kelas.',
          ],
          imagePlaceholder: {
            title: 'Perbandingan Decision Boundary Tree vs SVM Margin Maksimum',
            caption: 'Placeholder gambar: pemisahan sumbu tegak lurus Tree vs garis margin lebar SVM.',
          },
        },
        {
          id: 'clf-metrics',
          badge: 'Metrik Evaluasi Klasifikasi',
          title: 'Confusion Matrix, Accuracy, Precision, Recall, F1, dan ROC-AUC',
          summary: 'Standar evaluasi klasifikasi yang jujur, terutama saat jumlah kelas tidak seimbang.',
          points: [
            'Confusion Matrix merangkum 4 kondisi: TP (benar positif), TN (benar negatif), FP (alarm palsu), FN (terlewat).',
            'Accuracy dapat menyesatkan pada data timpang (mis. 95% kelas negatif).',
            'Precision = TP / (TP + FP), Recall = TP / (TP + FN), dan F1-Score adalah rata-rata harmoniknya.',
            'ROC-AUC mengukur kemampuan pemisahan kelas di seluruh kemungkinan ambang threshold.',
          ],
          formulaLatex: '\\text{Precision} = \\frac{TP}{TP + FP}, \\quad \\text{Recall} = \\frac{TP}{TP + FN}, \\quad F_1 = 2 \\cdot \\frac{P \\cdot R}{P + R}',
          imagePlaceholder: {
            title: 'Diagram Confusion Matrix 2x2 & Kurva ROC',
            caption: 'Placeholder gambar: pemetaan warna sel TP/FP/FN/TN serta sumbu TPR vs FPR pada kurva ROC.',
          },
        },
      ],
      simulatorIds: ['knn', 'confusion-matrix'],
      simulatorId: 'knn',
    },
    // MATERI 6
    {
      id: 'ml-clustering',
      title: 'Unsupervised Learning: Clustering (K-Means & DBSCAN)',
      summary:
        'Mengelompokkan data tanpa label menggunakan pendekatan berbasis pusat (K-Means) maupun berbasis kepadatan (DBSCAN).',
      points: [
        'Tidak ada jawaban benar (ground truth label) seperti pada supervised learning; kualitas dievaluasi dari kekompakan dan pemisahan cluster.',
        'Scaling fitur tetap penting agar dimensi dengan angka besar tidak mendominasi perhitungan jarak.',
      ],
      subSections: [
        {
          id: 'clu-kmeans',
          badge: 'Algoritma 1',
          title: 'K-Means Clustering',
          summary: 'Membagi data menjadi k kelompok dengan meminimalkan jarak kuadrat setiap titik ke centroid terdekat.',
          points: [
            'Langkah iteratif: (1) assign titik ke centroid terdekat, (2) perbarui centroid ke rata-rata anggota.',
            'Gunakan Metode Elbow (grafik Inertia/WCSS) untuk memperkirakan jumlah k.',
            'Keterbatasan: pengguna harus menentukan k di awal, kurang cocok untuk pola melengkung, dan mudah tertarik oleh outlier.',
          ],
          formulaLatex: '\\text{WCSS} = \\sum_{c=1}^{k} \\sum_{x_i \\in C_c} \\|x_i - \\mu_c\\|^2',
          imagePlaceholder: {
            title: 'Diagram Iterasi K-Means & Kurva Elbow',
            caption: 'Placeholder gambar: pergerakan centroid per iterasi dan titik siku pada grafik inertia.',
          },
        },
        {
          id: 'clu-dbscan',
          badge: 'Algoritma 2',
          title: 'DBSCAN (Density-Based Spatial Clustering)',
          summary: 'Membentuk cluster berdasarkan kepadatan titik dalam radius eps dan jumlah tetangga minimal min_samples.',
          points: [
            'Core Point: memiliki >= min_samples titik dalam radius eps.',
            'Border Point: berada dalam radius eps milik core point, tetapi tetangganya kurang dari min_samples.',
            'Noise / Outlier: tidak terjangkau dari core point mana pun (otomatis diberi label -1).',
            'Keunggulan: tidak perlu menebak jumlah cluster k, kuat pada bentuk bebas/melengkung, dan otomatis memisahkan anomali.',
          ],
          imagePlaceholder: {
            title: 'Diagram Core, Border, dan Noise Point pada DBSCAN',
            caption: 'Placeholder gambar: lingkaran radius eps di sekeliling titik inti, tepi, dan pencilan.',
          },
        },
        {
          id: 'clu-eval',
          badge: 'Evaluasi Clustering',
          title: 'Inertia (WCSS) & Silhouette Score',
          summary: 'Mengukur seberapa rapat anggota dalam satu cluster dan seberapa jauh jaraknya dari cluster lain.',
          points: [
            'Inertia selalu turun saat k naik, sehingga dicari titik melandai (Elbow).',
            'Silhouette Score berada di rentang [-1, +1]; nilai mendekati +1 menandakan cluster rapi dan terpisah jelas.',
          ],
          imagePlaceholder: {
            title: 'Perbandingan Visual Hasil K-Means vs DBSCAN pada Pola Bulan Sabit',
            caption: 'Placeholder gambar: K-Means memotong secara lurus sedangkan DBSCAN mengikuti bentuk lengkungan.',
          },
        },
      ],
      simulatorId: 'clustering',
    },
    // MATERI 7
    {
      id: 'ml-transisi-dl',
      title: 'Transisi Menuju Deep Learning (Mengapa Deep Learning Muncul?)',
      summary:
        'Gambaran singkat alasan munculnya Deep Learning sebagai kelanjutan dari keterbatasan Machine Learning klasik pada data tidak terstruktur.',
      points: [
        'ML klasik bekerja sangat baik pada data tabular terstruktur (kolom usia, harga, kehadiran), tetapi kesulitan pada data mentah tidak terstruktur seperti foto, rekaman suara, dan teks panjang.',
        'Pada ML klasik, manusia harus merancang fitur secara manual (Feature Engineering) yang sulit, mahal waktu, dan rapuh saat variasi data makin beragam.',
        'Deep Learning menggunakan jaringan syaraf berlapis untuk mempelajari representasi fitur secara otomatis langsung dari data mentah (end-to-end learning).',
        'Tiga pendorong lonjakan era Deep Learning: (1) algoritma/arsitektur jaringan dalam + Backpropagation, (2) ketersediaan data skala besar, dan (3) percepatan komputasi paralel GPU.',
      ],
      comparisonTable: {
        title: 'Ringkasan Transisi: ML Klasik vs Deep Learning',
        headers: ['Aspek', 'Machine Learning Klasik', 'Deep Learning'],
        rows: [
          ['Data paling cocok', 'Tabular terstruktur', 'Citra, audio, video, teks panjang'],
          ['Ekstraksi fitur', 'Dirancang manual oleh manusia', 'Dipelajari otomatis oleh hidden layer'],
          ['Kebutuhan data & komputasi', 'Efektif di data kecil & CPU', 'Umumnya butuh data besar & GPU'],
          ['Interpretabilitas', 'Tinggi (mis. koefisien, aturan pohon)', 'Lebih kompleks (butuh visualisasi/XAI)'],
        ],
      },
      bridgeLink: {
        label: 'Lanjut ke Modul Deep Learning',
        to: '/deep-learning?tab=persiapan',
      },
    },
  ],
  simulators: [
    {
      id: 'linear-reg',
      title: 'Linear Regression + Gradient Descent',
      summary: 'Unggah CSV/TSV/JSON/XLSX atau edit tabel langsung untuk melihat garis regresi, gradien, dan kurva MSE.',
      status: 'ready',
      supportsDataset: true,
    },
    {
      id: 'knn',
      title: 'K-Nearest Neighbors (KNN) Interactive',
      summary: 'Ubah nilai k, metrik jarak Euclidean/Manhattan, klik titik uji, dan muat dataset 2D custom.',
      status: 'ready',
      supportsDataset: true,
    },
    {
      id: 'confusion-matrix',
      title: 'Confusion Matrix & Metrics Calculator',
      summary: 'Edit TP, FP, FN, TN secara langsung untuk melihat perubahan Accuracy, Precision, Recall, Specificity, dan F1.',
      status: 'ready',
    },
    {
      id: 'clustering',
      title: 'K-Means & DBSCAN Clustering Playground',
      summary: 'Bandingkan pengelompokan berbasis centroid vs kepadatan pada preset atau dataset unggahan sendiri.',
      status: 'ready',
      supportsDataset: true,
    },
  ],
  glossary: [
    {
      id: 'gl-ml-bias-variance',
      menuId: 'machine-learning',
      term: 'Bias dan Variance',
      english: 'Bias & Variance',
      category: 'Evaluasi',
      simpleDef: 'Bias adalah error karena model terlalu sederhana; Variance adalah error karena model terlalu peka pada noise.',
      technicalDef: 'Dua komponen utama error generalisasi yang harus diseimbangkan dalam pemilihan kapasitas model.',
    },
    {
      id: 'gl-ml-centroid',
      menuId: 'machine-learning',
      term: 'Centroid',
      english: 'Centroid',
      category: 'Clustering',
      simpleDef: 'Titik rata-rata yang menjadi pusat sebuah kelompok pada K-Means.',
      technicalDef: 'Vektor rata-rata koordinat seluruh sampel yang menjadi anggota suatu cluster.',
    },
    {
      id: 'gl-ml-confusion',
      menuId: 'machine-learning',
      term: 'Confusion Matrix',
      english: 'Confusion Matrix',
      category: 'Evaluasi',
      simpleDef: 'Tabel pencocokan prediksi model terhadap jawaban asli (TP, FP, FN, TN).',
      technicalDef: 'Matriks kontingensi yang memisahkan jumlah prediksi benar dan jenis kesalahan tiap kelas.',
    },
    {
      id: 'gl-ml-dbscan',
      menuId: 'machine-learning',
      term: 'DBSCAN',
      english: 'Density-Based Spatial Clustering',
      category: 'Clustering',
      simpleDef: 'Metode pengelompokan berdasarkan kepadatan titik yang otomatis bisa menandai anomali.',
      technicalDef: 'Algoritma clustering berbasis parameter eps dan min_samples yang mengidentifikasi core, border, dan noise point.',
    },
    {
      id: 'gl-ml-elbow',
      menuId: 'machine-learning',
      term: 'Metode Elbow',
      english: 'Elbow Method',
      category: 'Clustering',
      simpleDef: 'Cara memilih jumlah k dengan mencari tekukan siku tempat penurunan error mulai melandai.',
      technicalDef: 'Heuristik visual berbasis kurva WCSS/Inertia terhadap variasi nilai jumlah cluster k.',
    },
    {
      id: 'gl-ml-epoch',
      menuId: 'machine-learning',
      term: 'Epoch',
      english: 'Epoch',
      category: 'Training',
      simpleDef: 'Satu putaran penuh ketika model telah melihat seluruh baris data latih sekali.',
      technicalDef: 'Satu siklus iterasi penuh melewati seluruh sampel pada training set selama optimisasi.',
    },
    {
      id: 'gl-ml-feature',
      menuId: 'machine-learning',
      term: 'Fitur dan Label',
      english: 'Feature & Label',
      category: 'Dasar ML',
      simpleDef: 'Fitur adalah kolom petunjuk (input), label adalah jawaban yang ingin diprediksi.',
      technicalDef: 'Variabel independen X yang menjadi input model dan variabel dependen y sebagai target pembelajaran terawasi.',
    },
    {
      id: 'gl-ml-hyperparam',
      menuId: 'machine-learning',
      term: 'Hyperparameter',
      english: 'Hyperparameter',
      category: 'Training',
      simpleDef: 'Pengaturan yang ditentukan sebelum proses belajar dimulai (mis. learning rate, k, eps).',
      technicalDef: 'Parameter konfigurasi eksternal yang mengendalikan perilaku algoritma dan tidak dipelajari langsung dari data.',
    },
    {
      id: 'gl-ml-mse',
      menuId: 'machine-learning',
      term: 'Mean Squared Error',
      english: 'MSE',
      category: 'Regresi',
      simpleDef: 'Rata-rata kuadrat jarak antara prediksi model dan nilai sebenarnya.',
      technicalDef: 'Fungsi loss regresi yang menghukum kesalahan besar secara kuadratik.',
      formulaLatex: '\\text{MSE} = \\frac{1}{n}\\sum_{i=1}^{n}(y_i - \\hat{y}_i)^2',
    },
    {
      id: 'gl-ml-overfit',
      menuId: 'machine-learning',
      term: 'Overfitting',
      english: 'Overfitting',
      category: 'Evaluasi',
      simpleDef: 'Model terlalu hafal data latihan sehingga kinerjanya buruk saat menghadapi data baru.',
      technicalDef: 'Kondisi error data latih sangat rendah tetapi error generalisasi (validation/test) tinggi akibat variansi berlebihan.',
    },
    {
      id: 'gl-ml-precision',
      menuId: 'machine-learning',
      term: 'Precision',
      english: 'Precision',
      category: 'Evaluasi',
      simpleDef: 'Dari semua yang ditebak positif oleh model, berapa persen yang benar-benar positif.',
      technicalDef: 'TP / (TP + FP). Penting ketika false positive memiliki biaya tinggi (mis. filter spam).',
    },
    {
      id: 'gl-ml-r2',
      menuId: 'machine-learning',
      term: 'Koefisien Determinasi',
      english: 'R-Squared (R²)',
      category: 'Regresi',
      simpleDef: 'Skor seberapa pas garis regresi menjelaskan variasi data (1 = sempurna).',
      technicalDef: 'Rasio 1 - (SS_res / SS_tot) yang membandingkan error model terhadap prediksi rata-rata konstan.',
    },
    {
      id: 'gl-ml-recall',
      menuId: 'machine-learning',
      term: 'Recall',
      english: 'Recall (Sensitivity)',
      category: 'Evaluasi',
      simpleDef: 'Dari seluruh kasus positif yang nyata, berapa persen yang berhasil tertangkap model.',
      technicalDef: 'TP / (TP + FN). Penting ketika melewatkan kasus positif sangat berisiko (mis. skrining medis).',
    },
    {
      id: 'gl-ml-regularization',
      menuId: 'machine-learning',
      term: 'Regularisasi (L1 / L2)',
      english: 'Regularization',
      category: 'Regresi',
      simpleDef: 'Penalti terhadap bobot terlalu besar agar model tidak menghafal noise.',
      technicalDef: 'Penambahan suku penalti norma L1 (Lasso) atau L2 (Ridge) ke fungsi loss guna menekan overfitting.',
    },
    {
      id: 'gl-ml-underfit',
      menuId: 'machine-learning',
      term: 'Underfitting',
      english: 'Underfitting',
      category: 'Evaluasi',
      simpleDef: 'Model terlalu sederhana sehingga tidak menangkap pola dasar data.',
      technicalDef: 'Kondisi bias tinggi dengan error besar baik pada data latih maupun data uji.',
    },
  ],
};
