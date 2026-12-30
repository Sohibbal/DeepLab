import type { MenuDefinition } from '../types';

export const generativeAiMenu: MenuDefinition = {
  id: 'generative-ai',
  slug: '/generative-ai',
  title: 'Generative AI',
  shortTitle: 'Generative AI',
  subtitle: 'Dari model generatif dasar, Tokenisasi & Embedding, Transformer, Self-Attention (Q, K, V), Sampling, RAG, hingga Fine-Tuning & Etika AI',
  summary:
    'Memahami bagaimana model generatif modern memecah teks menjadi token, merepresentasikan makna sebagai vektor embedding, menghitung perhatian antar kata dengan Transformer, memilih token berikutnya, serta mengurangi halusinasi melalui RAG.',
  prep: {
    summary:
      'Seluruh simulator Generative AI di DeepLab berjalan 100% offline di browser menggunakan contoh matriks dan korpus tereduksi agar mekanisme matematisnya transparan tanpa GPU maupun API berbayar.',
    mathPrerequisites: [
      'Dasar Deep Learning: MLP, matriks bobot, Softmax, dan Cross-Entropy Loss.',
      'Cosine Similarity dan perkalian matriks (dot product) dari Aljabar Linear.',
      'Distribusi probabilitas diskrit untuk memahami strategi sampling.',
    ],
    software: [
      'Python 3.10+ dan Jupyter/Colab jika ingin mencoba model open-weight kecil.',
      'Alat bantu CLI seperti Ollama hanya bila ingin bereksperimen menjalankan LLM lokal terkuantisasi.',
    ],
    libraries: [
      { name: 'transformers', purpose: 'Mengakses arsitektur Transformer dan tokenizer pretrained.' },
      { name: 'tokenizers', purpose: 'Membangun dan menjalankan subword tokenization (BPE / WordPiece) berkecepatan tinggi.' },
      { name: 'sentence-transformers', purpose: 'Menghasilkan vektor embedding kalimat untuk pencarian semantik & RAG.' },
      { name: 'torch', purpose: 'Komputasi tensor, multi-head attention, dan fine-tuning.' },
    ],
    hardware: [
      { label: 'Simulasi DeepLab', detail: '100% client-side offline di browser, tidak memerlukan GPU atau API key.' },
      { label: 'Inferensi model lokal (opsional)', detail: 'Model kecil terkuantisasi (1B sampai 3B) membutuhkan sekitar 4 sampai 8 GB RAM/VRAM.' },
      { label: 'Fine-tuning / LoRA', detail: 'Disarankan menggunakan GPU minimal 12 GB VRAM atau cloud notebook gratis.' },
    ],
    quickChecklist: [
      'Sudah memahami fungsi Softmax dan perkalian matriks (Q . K^T).',
      'Menyadari bahwa LLM memprediksi probabilitas token berikutnya, bukan membaca tabel jawaban tetap.',
      'Memahami cara kerja embedding vektor sebagai fondasi pencarian semantik dan RAG.',
    ],
  },
  theory: [
    // MATERI 1
    {
      id: 'gen-evolusi',
      title: 'Pengenalan Generative AI: Diskriminatif vs Generatif & Peta Model',
      summary: 'Membedakan model pemilah kelas dari model pencipta konten baru serta mengenal keluarga utama arsitektur generatif modern.',
      points: [
        'Model diskriminatif mempelajari batas keputusan P(y | x) untuk mengklasifikasikan atau memprediksi nilai numerik.',
        'Model generatif mempelajari distribusi data P(x) atau P(x_next | x_context) guna menghasilkan teks, gambar, kode, maupun audio baru.',
        'Evolusi dari Deep Learning menuju Generative AI didorong oleh arsitektur Transformer, dataset berskala masif, dan pelatihan paralel di GPU.',
      ],
      comparisonTable: {
        title: 'Peta Keluarga Utama Model Generatif Modern',
        headers: ['Keluarga Model', 'Cara Kerja Inti', 'Domain Utama', 'Contoh Populer'],
        rows: [
          ['VAE', 'Memetakan data ke ruang laten probabilistik lalu merekonstruksi', 'Kompresi & generasi ringan', 'Variational Autoencoder'],
          ['GAN', 'Dua jaringan bersaing (Generator vs Discriminator)', 'Sintesis citra cepat', 'StyleGAN'],
          ['Diffusion', 'Menghapus noise acak bertahap hingga terbentuk pola', 'Gambar, video, audio', 'Stable Diffusion'],
          ['Autoregressive Transformer', 'Memprediksi token berikutnya berdasarkan konteks sebelumnya', 'Teks, kode, penalaran', 'GPT, Gemini, Llama, Qwen'],
        ],
      },
      imagePlaceholder: {
        title: 'Diagram Perbandingan Model Diskriminatif vs Generatif',
        caption: 'Placeholder gambar: klasifikasi label P(y|x) dibanding generasi konten baru P(x_next|x_context).',
      },
      bridgeLink: {
        label: 'Kilas balik: Transisi dari Deep Learning ke Generative AI',
        to: '/deep-learning?tab=teori&item=dl-transisi-genai',
      },
    },
    // MATERI 2
    {
      id: 'gen-token',
      title: 'Tokenisasi, Vektor Embedding, dan Cosine Similarity',
      summary: 'Bagaimana teks manusia diubah menjadi Token ID numerik dan dipetakan ke ruang vektor yang menyimpan hubungan makna.',
      points: [
        'Model bahasa tidak membaca huruf atau kata mentah secara langsung, melainkan potongan subword bernama token.',
        'Setiap token direpresentasikan sebagai vektor angka berdimensi tetap (embedding) sehingga makna dapat diukur secara geometris.',
      ],
      subSections: [
        {
          id: 'gen-subword',
          badge: 'Prapemrosesan Teks',
          title: 'Subword Tokenization (BPE & WordPiece)',
          summary: 'Memecah kata langka atau berimbuhan menjadi potongan umum agar vocabulary tetap ringkas tanpa kehilangan makna.',
          points: [
            'Satu kata pendek umumnya 1 token; kata panjang atau istilah teknis dapat terpecah menjadi 2 sampai 4 token.',
            'Rasio karakter per token memengaruhi efisiensi biaya API serta batas jendela konteks (context window).',
          ],
          imagePlaceholder: {
            title: 'Diagram Pemecahan Kalimat Menjadi Subword Token & ID',
            caption: 'Placeholder gambar: contoh kata "pembelajaran" dipecah menjadi awalan, akar kata, dan akhiran.',
          },
        },
        {
          id: 'gen-cosine',
          badge: 'Geometri Makna',
          title: 'Dense Embedding & Cosine Similarity',
          summary: 'Dua token atau kalimat bermakna dekat memiliki arah vektor hampir sejajar pada ruang embedding.',
          points: [
            'Cosine Similarity bernilai +1 jika arah identik, 0 jika tegak lurus (tidak terkait), dan -1 jika berlawanan.',
            'Tidak dipengaruhi panjang absolut vektor, sehingga cocok membandingkan teks pendek dan panjang.',
          ],
          formulaLatex: '\\text{cos}(\\mathbf{u}, \\mathbf{v}) = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{\\|\\mathbf{u}\\|\\,\\|\\mathbf{v}\\|}',
          imagePlaceholder: {
            title: 'Ilustrasi Sudut Antar Vektor pada Ruang Embedding 2D',
            caption: 'Placeholder gambar: posisi berdekatan antara kucing/anjing vs jaraknya ke laptop.',
          },
        },
      ],
      simulatorId: 'tokenizer-embedding',
    },
    // MATERI 3
    {
      id: 'gen-arsitektur',
      title: 'Arsitektur Transformer & Positional Encoding',
      summary: 'Mengenal struktur blok penyusun model bahasa modern yang menggantikan pemrosesan berurutan pada RNN dan LSTM.',
      points: [
        'Transformer memproses seluruh token kalimat secara paralel sekaligus, membuat pelatihan di GPU jauh lebih cepat.',
        'Karena sifatnya paralel tanpa urutan rekurensi, posisi setiap token disuntikkan secara eksplisit melalui Positional Encoding.',
        'Setiap blok menyatukan Multi-Head Attention, Residual Connection, Layer Normalization, dan Feed-Forward Network (FFN).',
      ],
      subSections: [
        {
          id: 'gen-pos-enc',
          badge: 'Informasi Urutan',
          title: 'Positional Encoding & Blok Residual',
          summary: 'Tanpa informasi posisi, kalimat "A mengejar B" dan "B mengejar A" akan tampak sama bagi Attention.',
          points: [
            'Positional Encoding menambahkan sinyal sinus-kosinus atau rotasi (RoPE) pada vektor embedding input.',
            'Residual Connection (+ input) dan LayerNorm menjaga aliran gradien tetap stabil meski tumpukan layer mencapai puluhan lapis.',
          ],
          imagePlaceholder: {
            title: 'Diagram Blok Decoder Transformer',
            caption: 'Placeholder gambar: Input Embedding + Positional Encoding -> Masked Multi-Head Attention -> Add & Norm -> FFN.',
          },
        },
      ],
      comparisonTable: {
        title: 'Tiga Varian Utama Arsitektur Transformer',
        headers: ['Varian', 'Arah Perhatian', 'Kekuatan Utama', 'Contoh Model'],
        rows: [
          ['Encoder-Only', 'Dua arah (bidirectional)', 'Pemahaman konteks, klasifikasi, embedding', 'BERT, RoBERTa'],
          ['Decoder-Only', 'Satu arah ke kiri (causal)', 'Generasi teks autoregresif & chat', 'GPT, Llama, Qwen, Gemini'],
          ['Encoder-Decoder', 'Bidirectional -> Causal', 'Terjemahan & peringkasan dokumen', 'T5, BART'],
        ],
      },
    },
    // MATERI 4
    {
      id: 'gen-transformer',
      title: 'Self-Attention (Q, K, V) & Causal Mask',
      summary: 'Membedah operasi matematis inti yang memungkinkan setiap kata menimbang kata lain paling relevan dalam konteks kalimat.',
      points: [
        'Setiap token menghasilkan tiga vektor proyeksi linear: Query (yang dicari), Key (label identitas), dan Value (isi informasi).',
        'Skor dot product Q . K^T dibagi sqrt(d_k) agar nilainya tidak meledak dan tidak menjenuhkan fungsi Softmax.',
      ],
      subSections: [
        {
          id: 'gen-qkv',
          badge: 'Mekanisme Inti',
          title: 'Scaled Dot-Product Attention',
          summary: 'Menghitung bobot relevansi antar seluruh pasangan token lalu mengagregasi vektor Value.',
          points: [
            'Bobot pada setiap baris matriks hasil Softmax selalu berjumlah tepat 1 (100%).',
            'Multi-Head Attention menjalankan beberapa matriks Q, K, V secara paralel untuk menangkap hubungan sintaksis dan semantik berbeda.',
          ],
          formulaLatex: '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V',
          imagePlaceholder: {
            title: 'Diagram Alur Q, K, V Menjadi Bobot Attention',
            caption: 'Placeholder gambar: proyeksi matriks -> perkalian QK^T -> skala -> Softmax -> kali V.',
          },
        },
        {
          id: 'gen-causal-mask',
          badge: 'Autoregresif',
          title: 'Causal Mask pada Decoder-Only LLM',
          summary: 'Menutup akses ke token di sebelah kanan (masa depan) saat memprediksi token berikutnya.',
          points: [
            'Elemen segitiga atas matriks skor diisi nilai -infinitum sebelum Softmax sehingga bobotnya menjadi tepat 0.',
            'Menjaga pelatihan paralel tetap adil tanpa kebocoran jawaban masa depan.',
          ],
          imagePlaceholder: {
            title: 'Ilustrasi Matriks Segitiga Causal Mask',
            caption: 'Placeholder gambar: sel masa depan tertutup agar token hanya memperhatikan token kiri dan dirinya.',
          },
        },
      ],
      simulatorId: 'self-attention',
    },
    // MATERI 5
    {
      id: 'gen-sampling',
      title: 'Strategi Decoding: Temperature, Top-K, dan Top-P',
      summary: 'Mengatur keseimbangan antara ketepatan faktual dan variasi kreatif saat LLM memilih satu token berikutnya dari ribuan kandidat.',
      points: [
        'Keluaran akhir LLM berupa vektor logits atas seluruh vocabulary, lalu diubah menjadi probabilitas melalui Softmax.',
        'Parameter decoding memodifikasi distribusi tersebut sebelum token dipilih secara deterministik maupun acak.',
      ],
      subSections: [
        {
          id: 'gen-temp',
          badge: 'Kontrol Keacakan',
          title: 'Temperature Scaling',
          summary: 'Membagi logits dengan nilai Temperature (T) sebelum masuk ke fungsi Softmax.',
          points: [
            'T rendah (0.1 sampai 0.3) menajamkan peluang kandidat teratas (cocok untuk kode dan jawaban faktual).',
            'T tinggi (1.0 sampai 1.5) meratakan distribusi sehingga pilihan kata lebih beragam dan kreatif.',
          ],
          formulaLatex: 'P_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}',
        },
        {
          id: 'gen-topk-topp',
          badge: 'Pemangkasan Kandidat',
          title: 'Top-K vs Top-P (Nucleus Sampling)',
          summary: 'Membuang token berekor sangat kecil yang berisiko menghasilkan kalimat tidak masuk akal.',
          points: [
            'Top-K selalu mengambil jumlah tetap K token terbaik tanpa peduli seberapa rata distribusinya.',
            'Top-P mengambil himpunan terkecil token teratas yang total probabilitas kumulatifnya mencapai ambang P (dinamis mengikuti keyakinan model).',
          ],
        },
      ],
      comparisonTable: {
        title: 'Panduan Pengaturan Decoding Berdasarkan Kasus Pakai',
        headers: ['Kasus Pakai', 'Temperature', 'Top-P / Top-K', 'Karakter Jawaban'],
        rows: [
          ['Generasi kode & ekstraksi JSON', '0.0 sampai 0.2', 'Top-P 0.8 / K 10', 'Deterministik, konsisten'],
          ['Tanya jawab modul / RAG', '0.2 sampai 0.5', 'Top-P 0.85 / K 20', 'Akurat, tetap natural'],
          ['Brainstorming & penulisan kreatif', '0.8 sampai 1.2', 'Top-P 0.95 / K 50', 'Bervariasi & eksploratif'],
        ],
      },
      simulatorId: 'sampling-explorer',
    },
    // MATERI 6
    {
      id: 'gen-rag-ethics',
      title: 'Retrieval-Augmented Generation (RAG) & Grounding',
      summary: 'Menghubungkan model generatif dengan dokumen sumber terverifikasi untuk menekan risiko halusinasi dan menjaga akurasi data terbaru.',
      points: [
        'LLM murni hanya mengandalkan pola statistik saat pelatihan, sehingga rentan lupa fakta baru atau mengarang jawaban (halusinasi).',
        'RAG menambahkan tahap pencarian dokumen eksternal sebelum LLM menyusun jawaban.',
      ],
      subSections: [
        {
          id: 'gen-rag-pipeline',
          badge: 'Arsitektur 3 Tahap',
          title: 'Chunking, Retrieval, dan Grounded Prompting',
          summary: 'Dokumen dipecah menjadi potongan kecil (chunk), dicari yang paling relevan dengan pertanyaan, lalu disisipkan ke prompt.',
          points: [
            'Ukuran chunk dan overlap yang tepat mencegah informasi penting terpotong di tengah kalimat.',
            'Instruksi ketat pada System Prompt meminta model hanya menjawab dari konteks dan menyebutkan bila data tidak ditemukan.',
          ],
          imagePlaceholder: {
            title: 'Diagram Alur RAG End-to-End',
            caption: 'Placeholder gambar: Dokumen -> Chunking -> Vector Index -> Query -> Top-K Retrieval -> System Prompt -> LLM.',
          },
        },
      ],
      simulatorId: 'rag-flow',
    },
    // MATERI 7
    {
      id: 'gen-finetuning-etika',
      title: 'Fine-Tuning (LoRA), Prompt Engineering, Evaluasi & Etika AI',
      summary: 'Menentukan kapan cukup memakai prompting, kapan perlu RAG, dan kapan harus melatih ulang sebagian parameter model secara efisien.',
      points: [
        'Pendekatan terbaik biasanya bertahap: mulai dari Prompt Engineering jelas, tambah RAG untuk fakta terbaru, baru gunakan Fine-Tuning untuk gaya/format khusus.',
        'Penggunaan AI di lingkungan akademik wajib transparan, terverifikasi, dan menjaga privasi data sensitif.',
      ],
      comparisonTable: {
        title: 'Memilih Strategi Adaptasi LLM',
        headers: ['Strategi', 'Masalah yang Diselesaikan', 'Kebutuhan Komputasi', 'Contoh Penerapan'],
        rows: [
          ['Prompt Engineering', 'Instruksi tugas & format output', 'Sangat rendah', 'Template ringkasan & rubrik'],
          ['RAG', 'Pengetahuan baru / dokumen privat', 'Rendah sampai sedang', 'Chatbot silabus & SOP kampus'],
          ['Fine-Tuning (LoRA)', 'Gaya bahasa khusus / tugas spesifik berulang', 'Sedang sampai tinggi (GPU)', 'Klasifikasi domain medis lokal'],
        ],
      },
      subSections: [
        {
          id: 'gen-ethics-detail',
          badge: 'Tanggung Jawab Akademik',
          title: 'Halusinasi, Privasi, dan Verifikasi Sumber',
          summary: 'Model bahasa menghasilkan prediksi probabilistik sehingga setiap klaim penting tetap harus diverifikasi.',
          points: [
            'Jangan mengunggah data pribadi, kredensial, atau dataset rahasia ke layanan API publik tanpa izin.',
            'Selalu cantumkan sumber referensi asli dan gunakan LLM sebagai alat bantu memahami konsep, bukan pengganti verifikasi ilmiah.',
          ],
        },
      ],
    },
  ],
  simulators: [
    {
      id: 'tokenizer-embedding',
      title: 'Tokenizer & Embedding Space Explorer',
      summary: 'Pecah kalimat menjadi token ID, hitung Cosine Similarity, dan amati proyeksi 2D makna kata.',
      status: 'ready',
    },
    {
      id: 'self-attention',
      title: 'Self-Attention (Q, K, V) & Causal Mask Visualizer',
      summary: 'Matriks QK^T/sqrt(d_k), Softmax baris demi baris, toggle Causal Mask, dan heatmap interaktif.',
      status: 'ready',
    },
    {
      id: 'sampling-explorer',
      title: 'Next-Token Sampling (Temperature, Top-K, Top-P)',
      summary: 'Eksperimen langsung bagaimana parameter decoding mengubah distribusi probabilitas token berikutnya.',
      status: 'ready',
    },
    {
      id: 'rag-flow',
      title: 'Alur RAG & Grounded Prompt Builder',
      summary: 'Simulasi pencarian chunk relevan Top-K dan perakitan System Prompt anti-halusinasi.',
      status: 'ready',
    },
  ],
  glossary: [
    {
      id: 'gl-gen-causal',
      menuId: 'generative-ai',
      term: 'Causal Mask',
      english: 'Causal Masking',
      category: 'Transformer',
      simpleDef: 'Penutup agar model tidak mengintip kata di masa depan saat memprediksi kata berikutnya.',
      technicalDef: 'Masking segitiga atas (-inf sebelum Softmax) pada decoder-only Transformer untuk menjaga sifat autoregresif.',
    },
    {
      id: 'gl-gen-chunking',
      menuId: 'generative-ai',
      term: 'Chunking',
      english: 'Document Chunking',
      category: 'RAG',
      simpleDef: 'Memecah dokumen panjang menjadi potongan kecil agar mudah dicari oleh sistem RAG.',
      technicalDef: 'Strategi pembagian teks korpus berdasarkan panjang karakter/token dengan overlap opsional sebelum proses indexing.',
    },
    {
      id: 'gl-gen-cosine',
      menuId: 'generative-ai',
      term: 'Cosine Similarity',
      english: 'Cosine Similarity',
      category: 'Representasi',
      simpleDef: 'Ukuran seberapa mirip arah dua vektor makna pada rentang -1 sampai 1.',
      technicalDef: 'Rasio dot product dua vektor dibagi hasil kali panjang Euclidean keduanya: (u . v) / (||u|| ||v||).',
    },
    {
      id: 'gl-gen-embedding',
      menuId: 'generative-ai',
      term: 'Embedding',
      english: 'Token Embedding',
      category: 'Representasi',
      simpleDef: 'Daftar angka (vektor) yang merepresentasikan makna suatu kata atau kalimat.',
      technicalDef: 'Pemetaan ruang diskrit ID token ke ruang vektor kontinu berdimensi tetap di mana item bermakna mirip berada berdekatan.',
    },
    {
      id: 'gl-gen-hallucination',
      menuId: 'generative-ai',
      term: 'Halusinasi',
      english: 'Hallucination',
      category: 'Evaluasi LLM',
      simpleDef: 'Kondisi ketika AI mengarang jawaban yang terdengar meyakinkan padahal salah.',
      technicalDef: 'Keluaran model generatif yang tidak konsisten dengan fakta dunia nyata atau konteks sumber yang diberikan.',
    },
    {
      id: 'gl-gen-lora',
      menuId: 'generative-ai',
      term: 'LoRA',
      english: 'Low-Rank Adaptation',
      category: 'Fine-Tuning',
      simpleDef: 'Cara menyesuaikan model besar secara hemat memori dengan melatih matriks tambahan kecil.',
      technicalDef: 'Metode Parameter-Efficient Fine-Tuning yang membekukan bobot asli dan melatih dekomposisi matriks berperingkat rendah.',
    },
    {
      id: 'gl-gen-posenc',
      menuId: 'generative-ai',
      term: 'Positional Encoding',
      english: 'Positional Encoding',
      category: 'Transformer',
      simpleDef: 'Penanda nomor urut kata agar Transformer tahu urutan kalimat meski membaca paralel.',
      technicalDef: 'Vektor posisi (sinusoidal atau rotary/RoPE) yang ditambahkan ke embedding token untuk menyuntikkan informasi urutan.',
    },
    {
      id: 'gl-gen-qkv',
      menuId: 'generative-ai',
      term: 'Query, Key, Value',
      english: 'Q, K, V Vectors',
      category: 'Transformer',
      simpleDef: 'Query mencari informasi, Key memberi label identitas, Value membawa isi informasinya.',
      technicalDef: 'Tiga proyeksi linear terpisah dari embedding input untuk menghitung skor relevansi dan kombinasi konteks.',
    },
    {
      id: 'gl-gen-rag',
      menuId: 'generative-ai',
      term: 'RAG',
      english: 'Retrieval-Augmented Generation',
      category: 'Aplikasi LLM',
      simpleDef: 'Mencari dokumen referensi dulu lalu memberikannya ke AI sebelum menjawab.',
      technicalDef: 'Arsitektur yang menggabungkan pencarian vektor dokumen eksternal dengan generasi teks LLM untuk meningkatkan akurasi faktual.',
    },
    {
      id: 'gl-gen-attention',
      menuId: 'generative-ai',
      term: 'Self-Attention',
      english: 'Scaled Dot-Product Attention',
      category: 'Transformer',
      simpleDef: 'Mekanisme agar setiap kata bisa melihat kata lain yang relevan dalam kalimat yang sama.',
      technicalDef: 'Operasi softmax((QK^T)/sqrt(d_k)).V yang memberi bobot dinamis pada representasi Value setiap token konteks.',
    },
    {
      id: 'gl-gen-temp',
      menuId: 'generative-ai',
      term: 'Temperature',
      english: 'Sampling Temperature',
      category: 'Sampling',
      simpleDef: 'Pengatur tingkat keacakan atau kreativitas pilihan kata berikutnya.',
      technicalDef: 'Pembagi nilai logits sebelum fungsi Softmax. T -> 0 mendekati greedy decoding; T > 1 meratakan peluang.',
    },
    {
      id: 'gl-gen-token',
      menuId: 'generative-ai',
      term: 'Token & Tokenisasi',
      english: 'Token & Tokenization',
      category: 'NLP',
      simpleDef: 'Potongan kata atau simbol yang menjadi unit terkecil pembacaan model bahasa.',
      technicalDef: 'Hasil pemecahan teks menjadi subword/karakter (mis. BPE) yang masing-masing diberi indeks numerik dari vocabulary.',
    },
    {
      id: 'gl-gen-topk',
      menuId: 'generative-ai',
      term: 'Top-K Sampling',
      english: 'Top-K Sampling',
      category: 'Sampling',
      simpleDef: 'Membatasi pilihan kata berikutnya hanya pada K kandidat paling mungkin.',
      technicalDef: 'Pemotongan distribusi probabilitas dengan mempertahankan K token tertinggi lalu melakukan normalisasi ulang.',
    },
    {
      id: 'gl-gen-topp',
      menuId: 'generative-ai',
      term: 'Top-P (Nucleus Sampling)',
      english: 'Top-P Sampling',
      category: 'Sampling',
      simpleDef: 'Hanya mengambil kelompok kata paling masuk akal sampai total peluangnya menyentuh batas P.',
      technicalDef: 'Pemotongan distribusi probabilitas secara dinamis berdasarkan ambang kumulatif P setelah token diurutkan menurun.',
    },
  ],
};
