import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play } from 'lucide-react';

type AlgoKey =
  | 'search'
  | 'fuzzy'
  | 'perceptron'
  | 'linear-reg'
  | 'knn'
  | 'clustering'
  | 'activation'
  | 'backprop'
  | 'optimizer'
  | 'cnn'
  | 'tokenizer'
  | 'attention'
  | 'sampling'
  | 'rag';

interface AlgoShowcaseItem {
  key: AlgoKey;
  label: string;
  module: string;
  title: string;
  description: string;
  to: string;
  ctaLabel: string;
}

const STAGE_DURATION_MS = 5500;

export const ALGO_SHOWCASE_ITEMS: AlgoShowcaseItem[] = [
  {
    key: 'search',
    label: 'Search: BFS, DFS, A*',
    module: 'AI Klasik',
    title: 'Pencarian Graf & Jalur Terpendek A*',
    description:
      'Algoritma menelusuri simpul frontier berdasarkan biaya tempuh g(n) dan heuristik h(n) hingga mencapai tujuan optimal.',
    to: '/ai-klasik?tab=simulator&sim=search',
    ctaLabel: 'Buka Simulator Search',
  },
  {
    key: 'fuzzy',
    label: 'Logika Fuzzy Mamdani',
    module: 'AI Klasik',
    title: 'Fuzzifikasi, Aturan MIN/MAX & Centroid',
    description:
      'Mengubah nilai tegas (crisp) menjadi derajat keanggotaan himpunan fuzzy, mengevaluasi aturan, lalu mengambil titik tengah area.',
    to: '/ai-klasik?tab=simulator&sim=fuzzy',
    ctaLabel: 'Buka Simulator Fuzzy',
  },
  {
    key: 'perceptron',
    label: 'Perceptron Klasik',
    module: 'AI Klasik',
    title: 'Pemisah Linear & Batas Kemampuan XOR',
    description:
      'Menyesuaikan garis bobot w1*x1 + w2*x2 + b = 0 secara iteratif untuk memisahkan dua kelas pada data linear.',
    to: '/ai-klasik?tab=simulator&sim=perceptron',
    ctaLabel: 'Buka Simulator Perceptron',
  },
  {
    key: 'linear-reg',
    label: 'Linear Regression (SGD)',
    module: 'ML',
    title: 'Mencari Garis Fit Terbaik Meminimalkan MSE',
    description:
      'Parameter kemiringan w dan bias b diperbarui bertahap agar jarak vertikal titik data ke garis prediksi makin kecil.',
    to: '/machine-learning?tab=simulator&sim=linear-reg',
    ctaLabel: 'Buka Simulator Regresi',
  },
  {
    key: 'knn',
    label: 'K-Nearest Neighbors (KNN)',
    module: 'ML',
    title: 'Klasifikasi Berdasarkan Voting Tetangga Terdekat',
    description:
      'Menghitung jarak Euclidean atau Manhattan dari titik uji ke seluruh data latih lalu memilih kelas mayoritas dari k tetangga.',
    to: '/machine-learning?tab=simulator&sim=knn',
    ctaLabel: 'Buka Simulator KNN',
  },
  {
    key: 'clustering',
    label: 'K-Means & DBSCAN',
    module: 'ML',
    title: 'Pengelompokan Berbasis Centroid vs Kepadatan',
    description:
      'K-Means menggeser titik pusat tiap kelompok, sedangkan DBSCAN membentuk cluster bebas dan menandai anomali sebagai noise.',
    to: '/machine-learning?tab=simulator&sim=clustering',
    ctaLabel: 'Buka Simulator Clustering',
  },
  {
    key: 'activation',
    label: 'Fungsi Aktivasi & Turunan',
    module: 'DL',
    title: 'Sigmoid, Tanh, ReLU & Deteksi Gradien Jenuh',
    description:
      'Mengamati nilai aktivasi f(z) dan kekuatan turunannya f\'(z) yang mengendalikan laju belajar lapisan awal jaringan.',
    to: '/deep-learning?tab=simulator&sim=activation-explorer',
    ctaLabel: 'Buka Activation Explorer',
  },
  {
    key: 'backprop',
    label: 'Forward & Backpropagation',
    module: 'DL',
    title: 'Aliran Sinyal Forward & Chain Rule Backward',
    description:
      'Memecah satu epoch MLP neuron demi neuron dari perhitungan aktivasi maju hingga propagasi gradien balik ke tiap bobot.',
    to: '/deep-learning?tab=simulator&sim=backprop',
    ctaLabel: 'Buka Simulator Backprop',
  },
  {
    key: 'optimizer',
    label: 'SGD vs Momentum vs Adam',
    module: 'DL',
    title: 'Balapan Optimizer di Kontur Loss 2D',
    description:
      'Membandingkan SGD yang mudah berosilasi dengan Momentum dan Adam yang lebih mulus meluncur ke titik minimum global.',
    to: '/deep-learning?tab=simulator&sim=gradient-descent',
    ctaLabel: 'Buka Simulator Optimizer',
  },
  {
    key: 'cnn',
    label: 'CNN Convolution & Pooling',
    module: 'DL',
    title: 'Geseran Kernel 3x3 & Max Pooling 2x2',
    description:
      'Mendeteksi fitur lokal seperti tepi citra dengan perkalian elemen kernel lalu meringkas ukuran peta fitur lewat pooling.',
    to: '/deep-learning?tab=simulator&sim=cnn-stepper',
    ctaLabel: 'Buka CNN Stepper',
  },
  {
    key: 'tokenizer',
    label: 'Tokenizer & Embedding',
    module: 'Gen AI',
    title: 'Pemecahan Token ID & Cosine Similarity',
    description:
      'Teks diubah menjadi token numerik dan dipetakan ke ruang vektor sehingga kedekatan makna kata dapat dihitung secara matematis.',
    to: '/generative-ai?tab=simulator&sim=tokenizer-embedding',
    ctaLabel: 'Buka Tokenizer Explorer',
  },
  {
    key: 'attention',
    label: 'Self-Attention (Q, K, V)',
    module: 'Gen AI',
    title: 'Bobot Perhatian Paralel & Causal Mask',
    description:
      'Setiap kata menilai relevansinya terhadap kata lain melalui softmax(QK^T / sqrt(d_k)) untuk merangkai konteks kalimat.',
    to: '/generative-ai?tab=simulator&sim=self-attention',
    ctaLabel: 'Buka Self-Attention',
  },
  {
    key: 'sampling',
    label: 'Sampling Temp / Top-K / Top-P',
    module: 'Gen AI',
    title: 'Mengatur Kreativitas & Konsistensi Token',
    description:
      'Temperature menajamkan atau meratakan distribusi peluang, sedangkan Top-K dan Top-P memangkas kandidat ekor berisiko.',
    to: '/generative-ai?tab=simulator&sim=sampling-explorer',
    ctaLabel: 'Buka Simulator Sampling',
  },
  {
    key: 'rag',
    label: 'Alur RAG & Grounding',
    module: 'Gen AI',
    title: 'Retrieval Dokumen Sumber Anti-Halusinasi',
    description:
      'Mengambil chunk referensi paling relevan dengan pertanyaan pengguna lalu menyuntikkannya ke System Prompt sebelum dijawab.',
    to: '/generative-ai?tab=simulator&sim=rag-flow',
    ctaLabel: 'Buka Simulator RAG',
  },
];

interface ChartAxesProps {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  xTicks: { pos: number; label: string }[];
  yTicks: { pos: number; label: string }[];
  xLabel: string;
  yLabel: string;
}

function ChartAxes({ x0, y0, x1, y1, xTicks, yTicks, xLabel, yLabel }: ChartAxesProps) {
  return (
    <g aria-hidden="true">
      {/* Grid bantu tipis */}
      {xTicks.map((t) => (
        <line
          key={`gx-${t.label}`}
          x1={t.pos}
          y1={y0}
          x2={t.pos}
          y2={y1}
          stroke="var(--border)"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
      ))}
      {yTicks.map((t) => (
        <line
          key={`gy-${t.label}`}
          x1={x0}
          y1={t.pos}
          x2={x1}
          y2={t.pos}
          stroke="var(--border)"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
      ))}

      {/* Garis sumbu X & Y utama + panah */}
      <line x1={x0} y1={y1} x2={x1 + 8} y2={y1} stroke="var(--text-muted)" strokeWidth="1.8" />
      <polyline
        points={`${x1 + 3},${y1 - 4} ${x1 + 9},${y1} ${x1 + 3},${y1 + 4}`}
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="1.6"
      />
      <line x1={x0} y1={y1} x2={x0} y2={y0 - 8} stroke="var(--text-muted)" strokeWidth="1.8" />
      <polyline
        points={`${x0 - 4},${y0 - 3} ${x0},${y0 - 9} ${x0 + 4},${y0 - 3}`}
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="1.6"
      />

      {/* Tick & label angka sumbu X */}
      {xTicks.map((t) => (
        <g key={`tx-${t.label}`}>
          <line x1={t.pos} y1={y1} x2={t.pos} y2={y1 + 5} stroke="var(--text-muted)" strokeWidth="1.4" />
          <text
            x={t.pos}
            y={y1 + 17}
            textAnchor="middle"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill="var(--text-muted)"
          >
            {t.label}
          </text>
        </g>
      ))}

      {/* Tick & label angka sumbu Y */}
      {yTicks.map((t) => (
        <g key={`ty-${t.label}`}>
          <line x1={x0 - 5} y1={t.pos} x2={x0} y2={t.pos} stroke="var(--text-muted)" strokeWidth="1.4" />
          <text
            x={x0 - 9}
            y={t.pos + 3}
            textAnchor="end"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill="var(--text-muted)"
          >
            {t.label}
          </text>
        </g>
      ))}

      {/* Label nama sumbu */}
      <text
        x={(x0 + x1) / 2}
        y={y1 + 35}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        fill="var(--text)"
      >
        {xLabel}
      </text>
      <text
        x={14}
        y={(y0 + y1) / 2}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        fill="var(--text)"
        transform={`rotate(-90 14 ${(y0 + y1) / 2})`}
      >
        {yLabel}
      </text>
    </g>
  );
}

function AlgorithmVisual({ activeKey }: { activeKey: AlgoKey }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % 6);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeKey]);

  if (activeKey === 'search') {
    const lit = step % 4;
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Rute optimal A*: <span className="font-semibold text-[var(--viz-forward)]">Start {'->'} B {'->'} D {'->'} Goal</span>
        </div>
        <svg viewBox="0 0 460 260" className="h-auto w-full max-w-[460px]" role="img" aria-label="Visualisasi pencarian A*">
          <line x1="60" y1="130" x2="175" y2="60" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="175" y1="60" x2="300" y2="60" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="300" y1="60" x2="400" y2="130" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="60" y1="130" x2="175" y2="200" stroke="var(--viz-forward)" strokeWidth="4" className="search-dash-flow" />
          <line x1="175" y1="200" x2="300" y2="140" stroke="var(--viz-forward)" strokeWidth="4" className="search-dash-flow" />
          <line x1="300" y1="140" x2="400" y2="130" stroke="var(--viz-forward)" strokeWidth="4" className="search-dash-flow" />
          {[
            { x: 60, y: 130, label: 'Start', sub: 'g=0', ok: true, s: 0 },
            { x: 175, y: 60, label: 'A', sub: 'h=7', ok: false, s: 9 },
            { x: 175, y: 200, label: 'B', sub: 'g=3', ok: true, s: 1 },
            { x: 300, y: 60, label: 'C', sub: 'h=5', ok: false, s: 9 },
            { x: 300, y: 140, label: 'D', sub: 'g=6', ok: true, s: 2 },
            { x: 400, y: 130, label: 'Goal', sub: 'f=9', ok: true, s: 3 },
          ].map((n) => {
            const cur = n.ok && n.s === lit;
            return (
              <g key={n.label}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={cur ? 32 : 27}
                  fill={cur ? 'var(--viz-forward)' : n.ok ? 'var(--viz-forward-soft)' : 'var(--surface)'}
                  stroke={n.ok ? 'var(--viz-forward)' : 'var(--border)'}
                  strokeWidth={cur ? 3 : 2.5}
                />
                <text x={n.x} y={n.y - 2} textAnchor="middle" fontSize="12" fontWeight="700" fill={cur ? '#FFFFFF' : 'var(--text)'}>
                  {n.label}
                </text>
                <text x={n.x} y={n.y + 13} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill={cur ? '#FFFFFF' : 'var(--text-muted)'}>
                  {n.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (activeKey === 'fuzzy') {
    const inputX = 115 + (step % 5) * 58;
    const suhu = Math.round(((inputX - 64) / 360) * 100);
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Fuzzifikasi Input: <span className="font-semibold text-[var(--accent)]">{suhu}°C</span>
        </div>
        <svg viewBox="0 0 470 268" className="h-auto w-full max-w-[470px]" role="img" aria-label="Kurva himpunan Fuzzy Mamdani dengan sumbu X dan Y">
          <ChartAxes
            x0={64}
            y0={44}
            x1={424}
            y1={206}
            xTicks={[
              { pos: 64, label: '0' },
              { pos: 154, label: '25' },
              { pos: 244, label: '50' },
              { pos: 334, label: '75' },
              { pos: 424, label: '100' },
            ]}
            yTicks={[
              { pos: 206, label: '0.0' },
              { pos: 125, label: '0.5' },
              { pos: 44, label: '1.0' },
            ]}
            xLabel="Suhu Input (°C)"
            yLabel="Derajat μ(x)"
          />
          <polygon points="64,206 64,52 204,206" fill="var(--accent)" fillOpacity="0.16" stroke="var(--accent)" strokeWidth="2.5" />
          <polygon points="134,206 244,52 354,206" fill="var(--viz-forward)" fillOpacity="0.16" stroke="var(--viz-forward)" strokeWidth="2.5" />
          <polygon points="284,206 424,52 424,206" fill="var(--viz-warn)" fillOpacity="0.16" stroke="var(--viz-warn)" strokeWidth="2.5" />
          <line x1={inputX} y1="44" x2={inputX} y2="206" stroke="var(--viz-backward)" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx={inputX} cy="206" r="5" fill="var(--viz-backward)" />
          <text x="108" y="38" textAnchor="middle" fontSize="10.5" fill="var(--accent)" fontWeight="700">Dingin</text>
          <text x="244" y="38" textAnchor="middle" fontSize="10.5" fill="var(--viz-forward)" fontWeight="700">Hangat</text>
          <text x="380" y="38" textAnchor="middle" fontSize="10.5" fill="var(--viz-warn)" fontWeight="700">Panas</text>
        </svg>
      </div>
    );
  }

  if (activeKey === 'perceptron') {
    const angles = [38, 22, 8, -12, -3, 0];
    const rot = angles[step % angles.length];
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Iterasi Bobot: <span className="font-semibold text-[var(--accent)]">w1*x1 + w2*x2 + b = 0</span>
        </div>
        <svg viewBox="0 0 470 278" className="h-auto w-full max-w-[470px]" role="img" aria-label="Garis pemisah Perceptron dengan sumbu X dan Y">
          <ChartAxes
            x0={68}
            y0={34}
            x1={418}
            y1={218}
            xTicks={[
              { pos: 68, label: '-1.0' },
              { pos: 155, label: '0.0' },
              { pos: 243, label: '1.0' },
              { pos: 330, label: '2.0' },
              { pos: 418, label: '3.0' },
            ]}
            yTicks={[
              { pos: 218, label: '-1.0' },
              { pos: 172, label: '0.0' },
              { pos: 126, label: '1.0' },
              { pos: 80, label: '2.0' },
              { pos: 34, label: '3.0' },
            ]}
            xLabel="Fitur x1"
            yLabel="Fitur x2"
          />
          <g transform={`rotate(${rot} 243 126)`} style={{ transition: 'transform 500ms ease-out' }}>
            <line x1="88" y1="210" x2="398" y2="42" stroke="var(--accent)" strokeWidth="3.5" />
          </g>
          {[
            { x: 138, y: 186, c: 'var(--viz-backward)' },
            { x: 185, y: 162, c: 'var(--viz-backward)' },
            { x: 145, y: 122, c: 'var(--viz-backward)' },
            { x: 300, y: 146, c: 'var(--viz-forward)' },
            { x: 336, y: 78, c: 'var(--viz-forward)' },
            { x: 268, y: 74, c: 'var(--viz-forward)' },
          ].map((pt, i) => (
            <circle key={i} cx={pt.x} cy={pt.y} r="8.5" fill={pt.c} stroke="#FFFFFF" strokeWidth="2" />
          ))}
          <text x="108" y="206" fontSize="10.5" fill="var(--viz-backward)" fontWeight="700">Kelas 0</text>
          <text x="348" y="54" fontSize="10.5" fill="var(--viz-forward)" fontWeight="700">Kelas 1</text>
        </svg>
      </div>
    );
  }

  if (activeKey === 'linear-reg') {
    const slopes = [
      { y1: 186, y2: 150, mse: '8.42' },
      { y1: 198, y2: 112, mse: '4.18' },
      { y1: 206, y2: 84, mse: '1.94' },
      { y1: 208, y2: 68, mse: '0.86' },
      { y1: 210, y2: 58, mse: '0.41' },
      { y1: 210, y2: 54, mse: '0.28' },
    ];
    const cur = slopes[step % slopes.length];
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Gradient Descent Fit | MSE: <span className="font-semibold text-[var(--viz-forward)]">{cur.mse}</span>
        </div>
        <svg viewBox="0 0 470 278" className="h-auto w-full max-w-[470px]" role="img" aria-label="Animasi Linear Regression dengan sumbu X dan Y">
          <ChartAxes
            x0={68}
            y0={34}
            x1={420}
            y1={218}
            xTicks={[
              { pos: 68, label: '1' },
              { pos: 126, label: '2' },
              { pos: 185, label: '3' },
              { pos: 244, label: '4' },
              { pos: 302, label: '5' },
              { pos: 361, label: '6' },
              { pos: 420, label: '7' },
            ]}
            yTicks={[
              { pos: 218, label: '40' },
              { pos: 156, label: '60' },
              { pos: 95, label: '80' },
              { pos: 34, label: '100' },
            ]}
            xLabel="Jam Belajar (X)"
            yLabel="Nilai Ujian (Y)"
          />
          <line x1="74" y1={cur.y1} x2="410" y2={cur.y2} stroke="var(--accent)" strokeWidth="3.5" style={{ transition: 'all 550ms ease-out' }} />
          {[
            [92, 198], [140, 174], [190, 152], [244, 134], [295, 108], [348, 82], [398, 60],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="7" fill="var(--viz-forward)" stroke="#FFFFFF" strokeWidth="1.5" />
          ))}
        </svg>
      </div>
    );
  }

  if (activeKey === 'knn') {
    const kVal = (step % 3) * 2 + 1;
    const neighbors = [
      { x: 212, y: 112, cls: 'A' },
      { x: 278, y: 138, cls: 'A' },
      { x: 246, y: 74, cls: 'B' },
      { x: 162, y: 174, cls: 'A' },
      { x: 332, y: 80, cls: 'B' },
    ];
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Tetangga terdekat aktif: <span className="font-semibold text-[var(--accent)]">k = {kVal}</span>
        </div>
        <svg viewBox="0 0 470 278" className="h-auto w-full max-w-[470px]" role="img" aria-label="Visualisasi KNN dengan sumbu X dan Y">
          <ChartAxes
            x0={68}
            y0={34}
            x1={420}
            y1={218}
            xTicks={[
              { pos: 68, label: '40' },
              { pos: 156, label: '55' },
              { pos: 244, label: '70' },
              { pos: 332, label: '85' },
              { pos: 420, label: '100' },
            ]}
            yTicks={[
              { pos: 218, label: '40' },
              { pos: 156, label: '60' },
              { pos: 95, label: '80' },
              { pos: 34, label: '100' },
            ]}
            xLabel="Kehadiran (%)"
            yLabel="Nilai Tugas"
          />
          <circle cx="244" cy="126" r={kVal === 1 ? 38 : kVal === 3 ? 64 : 96} fill="var(--accent)" fillOpacity="0.08" stroke="var(--accent)" strokeDasharray="5 4" strokeWidth="1.5" />
          {neighbors.slice(0, kVal).map((n, i) => (
            <line key={i} x1="244" y1="126" x2={n.x} y2={n.y} stroke="var(--accent)" strokeWidth="2" />
          ))}
          {neighbors.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r="8.5" fill={n.cls === 'A' ? 'var(--viz-forward)' : 'var(--viz-warn)'} stroke="#FFFFFF" strokeWidth="2" />
          ))}
          <circle cx="244" cy="126" r="10" fill="var(--accent)" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="244" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">?</text>
        </svg>
      </div>
    );
  }

  if (activeKey === 'clustering') {
    const dbscan = step >= 3;
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Mode aktif: <span className="font-semibold text-[var(--accent)]">{dbscan ? 'DBSCAN (Outlier = Noise)' : 'K-Means (Centroid)'}</span>
        </div>
        <svg viewBox="0 0 470 278" className="h-auto w-full max-w-[470px]" role="img" aria-label="Perbandingan K-Means dan DBSCAN dengan sumbu X dan Y">
          <ChartAxes
            x0={68}
            y0={34}
            x1={420}
            y1={218}
            xTicks={[
              { pos: 68, label: '0' },
              { pos: 138, label: '2' },
              { pos: 209, label: '4' },
              { pos: 279, label: '6' },
              { pos: 350, label: '8' },
              { pos: 420, label: '10' },
            ]}
            yTicks={[
              { pos: 218, label: '0' },
              { pos: 156, label: '3' },
              { pos: 95, label: '6' },
              { pos: 34, label: '9' },
            ]}
            xLabel="Dimensi Fitur X1"
            yLabel="Dimensi Fitur X2"
          />
          {[
            [132, 92], [156, 76], [122, 118], [160, 114],
          ].map(([x, y], i) => (
            <circle key={`a-${i}`} cx={x} cy={y} r="8" fill="var(--accent)" />
          ))}
          {[
            [302, 160], [326, 142], [286, 182], [332, 184],
          ].map(([x, y], i) => (
            <circle key={`b-${i}`} cx={x} cy={y} r="8" fill="var(--viz-forward)" />
          ))}
          <circle cx="372" cy="64" r="9" fill={dbscan ? 'var(--viz-backward)' : 'var(--viz-forward)'} stroke="#FFFFFF" strokeWidth="2" />
          <text x="372" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill={dbscan ? 'var(--viz-backward)' : 'var(--text-muted)'}>
            {dbscan ? 'Noise' : 'Dipaksa masuk'}
          </text>
          {!dbscan && (
            <>
              <rect x="138" y="94" width="12" height="12" fill="#FFFFFF" stroke="var(--accent)" strokeWidth="3" />
              <rect x="308" y="160" width="12" height="12" fill="#FFFFFF" stroke="var(--viz-forward)" strokeWidth="3" />
            </>
          )}
        </svg>
      </div>
    );
  }

  if (activeKey === 'activation') {
    const t = step % 6;
    const zVal = -4 + t * 1.6;
    const zPos = 68 + t * 70;
    const sigVal = 1 / (1 + Math.exp(-zVal));
    const sigmoidY = 214 - sigVal * 172;
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Sigmoid f(z) & ReLU | <span className="font-semibold text-[var(--accent)]">z = {zVal.toFixed(1)}, f(z) = {sigVal.toFixed(2)}</span>
        </div>
        <svg viewBox="0 0 470 278" className="h-auto w-full max-w-[470px]" role="img" aria-label="Kurva fungsi aktivasi dengan sumbu X dan Y">
          <ChartAxes
            x0={68}
            y0={34}
            x1={418}
            y1={214}
            xTicks={[
              { pos: 68, label: '-4' },
              { pos: 155, label: '-2' },
              { pos: 243, label: '0' },
              { pos: 330, label: '2' },
              { pos: 418, label: '4' },
            ]}
            yTicks={[
              { pos: 214, label: '0.0' },
              { pos: 124, label: '0.5' },
              { pos: 34, label: '1.0' },
            ]}
            xLabel="Input z"
            yLabel="Output f(z)"
          />
          <polyline points="68,210 138,196 208,158 278,94 348,50 418,38" fill="none" stroke="var(--accent)" strokeWidth="3.5" />
          <polyline points="68,214 243,214 396,34" fill="none" stroke="var(--viz-forward)" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx={zPos} cy={sigmoidY} r="8" fill="var(--viz-backward)" stroke="#FFFFFF" strokeWidth="2" style={{ transition: 'all 400ms ease-out' }} />
          <text x="380" y="64" fontSize="11" fontWeight="700" fill="var(--accent)">Sigmoid</text>
          <text x="352" y="30" fontSize="11" fontWeight="700" fill="var(--viz-forward)">ReLU</text>
        </svg>
      </div>
    );
  }

  if (activeKey === 'optimizer') {
    const prog = (step % 6) + 1;
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
        <div className="flex flex-wrap gap-4 font-mono text-xs text-[var(--text-muted)]">
          <span className="text-[var(--viz-backward)]">SGD (Osilasi)</span>
          <span className="text-[var(--viz-warn)]">Momentum</span>
          <span className="text-[var(--viz-forward)]">Adam (Stabil)</span>
        </div>
        <svg viewBox="0 0 470 278" className="h-auto w-full max-w-[470px]" role="img" aria-label="Kontur Optimizer dengan sumbu X dan Y">
          <ChartAxes
            x0={68}
            y0={34}
            x1={420}
            y1={218}
            xTicks={[
              { pos: 68, label: '-4' },
              { pos: 156, label: '-2' },
              { pos: 244, label: '0' },
              { pos: 332, label: '2' },
              { pos: 420, label: '4' },
            ]}
            yTicks={[
              { pos: 218, label: '-3' },
              { pos: 126, label: '0' },
              { pos: 34, label: '3' },
            ]}
            xLabel="Parameter Bobot w1"
            yLabel="Parameter Bobot w2"
          />
          <ellipse cx="322" cy="126" rx="92" ry="62" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          <ellipse cx="322" cy="126" rx="60" ry="38" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          <ellipse cx="322" cy="126" rx="28" ry="18" fill="var(--viz-forward)" fillOpacity="0.16" stroke="var(--viz-forward)" strokeWidth="1.5" />
          <polyline points="92,102 146,162 196,94 244,152 282,110 314,126" fill="none" stroke="var(--viz-backward)" strokeWidth="2.5" strokeOpacity={prog >= 1 ? 0.9 : 0.2} />
          <polyline points="92,102 162,116 226,128 280,124 320,126" fill="none" stroke="var(--viz-forward)" strokeWidth="3.5" className="search-dash-flow" />
          <circle cx="322" cy="126" r="7" fill="var(--viz-forward)" />
          <text x="322" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text)">Minimum</text>
        </svg>
      </div>
    );
  }

  if (activeKey === 'cnn') {
    const pos = step % 4;
    const col = pos % 2;
    const row = Math.floor(pos / 2);
    const grid = [
      [1, 0, 2],
      [3, 1, 0],
      [0, 2, 4],
    ];
    const out = [5, 3, 6, 7];
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-4 sm:p-8 lg:p-10">
        <div className="text-center font-mono text-[11px] text-[var(--text-muted)] sm:text-xs">
          Konvolusi 3x3 {'->'} Kernel 2x2 {'->'} Feature Map 2x2
        </div>
        <div className="flex max-w-full items-center justify-center gap-3 overflow-x-auto sm:gap-6">
          <div className="relative grid grid-cols-3 gap-1 sm:gap-1.5">
            {grid.flat().map((v, idx) => {
              const r = Math.floor(idx / 3);
              const c = idx % 3;
              const inKernel = r >= row && r <= row + 1 && c >= col && c <= col + 1;
              return (
                <div
                  key={idx}
                  className={`flex h-10 w-10 items-center justify-center rounded-[5px] border font-mono text-xs font-bold transition-colors sm:h-12 sm:w-12 sm:text-sm ${
                    inKernel
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                  }`}
                >
                  {v}
                </div>
              );
            })}
          </div>
          <span className="shrink-0 font-mono text-base font-bold text-[var(--accent)] sm:text-lg">{'->'}</span>
          <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
            {out.map((v, idx) => (
              <div
                key={idx}
                className={`flex h-10 w-10 items-center justify-center rounded-[5px] border font-mono text-xs font-bold transition-colors sm:h-12 sm:w-12 sm:text-sm ${
                  idx === pos
                    ? 'border-[var(--viz-forward)] bg-[var(--viz-forward)] text-white'
                    : idx < pos
                      ? 'border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                }`}
              >
                {idx <= pos ? v : '?'}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeKey === 'tokenizer') {
    const tokens = [
      { t: 'kucing', id: 4011 },
      { t: 'anjing', id: 4012 },
      { t: 'laptop', id: 2110 },
    ];
    const compare = step % 2 === 0;
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-4 sm:gap-5 sm:p-8 lg:p-10">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {tokens.map((tok, i) => (
            <div
              key={tok.id}
              className={`rounded-[6px] border px-3 py-1.5 text-center font-mono sm:px-4 sm:py-2 ${
                i === 0 || (compare ? i === 1 : i === 2)
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
              }`}
            >
              <div className="text-sm font-bold">{tok.t}</div>
              <div className="text-[10px] text-[var(--text-muted)]">ID {tok.id}</div>
            </div>
          ))}
        </div>
        <div className="card-surface w-full max-w-sm space-y-2 p-4 text-center">
          <div className="text-xs text-[var(--text-muted)]">
            Cosine Similarity: <strong>kucing</strong> vs <strong>{compare ? 'anjing' : 'laptop'}</strong>
          </div>
          <div className="font-mono text-2xl font-bold text-[var(--accent)]">
            {compare ? '0.999' : '0.264'}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-[4px] bg-[var(--surface-muted)]">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: compare ? '99%' : '26%' }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeKey === 'attention') {
    const tokens = ['Model', 'belajar', 'pola', 'teks'];
    const weights = [
      [0.45, 0.25, 0.15, 0.15],
      [0.3, 0.35, 0.2, 0.15],
      [0.12, 0.28, 0.42, 0.18],
      [0.18, 0.22, 0.24, 0.36],
    ];
    const activeRow = step % tokens.length;
    return (
      <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-3 p-4 sm:gap-4 sm:p-8 lg:p-10">
        <div className="text-center text-[11px] font-medium text-[var(--text-muted)] sm:text-xs">
          Pratinjau Heatmap Self-Attention (Softmax QKᵀ / √d_k)
        </div>
        <div className="max-w-full overflow-x-auto pb-1">
          <div className="grid min-w-max grid-cols-5 gap-1 font-mono text-xs sm:gap-1.5">
            <div />
            {tokens.map((t) => (
              <div key={`h-${t}`} className="px-0.5 text-center text-[10px] font-semibold text-[var(--text-muted)] sm:px-1 sm:text-[11px]">
                {t}
              </div>
            ))}
            {tokens.map((rowTok, r) => (
              <div key={`r-${rowTok}`} className="contents">
                <div className={`flex items-center justify-end pr-1.5 text-[10px] font-semibold sm:pr-2 sm:text-[11px] ${r === activeRow ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
                  {rowTok}
                </div>
                {weights[r].map((w, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`flex h-10 w-11 items-center justify-center rounded-[4px] border text-[10px] font-semibold transition-all duration-300 sm:h-12 sm:w-14 sm:text-[11px] ${
                      r === activeRow ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : 'border-[var(--border)]'
                    }`}
                    style={{
                      backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round(w * 95)}%, var(--surface))`,
                      color: w >= 0.34 ? 'var(--on-accent)' : 'var(--text)',
                      opacity: r === activeRow ? 1 : 0.72,
                    }}
                  >
                    {w.toFixed(2)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeKey === 'sampling') {
    const lowTemp = step % 2 === 0;
    const bars = lowTemp
      ? [
          { t: 'len(data)', p: 82, kept: true },
          { t: 'len', p: 13, kept: true },
          { t: 'count', p: 5, kept: false },
          { t: 'print', p: 0, kept: false },
        ]
      : [
          { t: 'len(data)', p: 44, kept: true },
          { t: 'len', p: 28, kept: true },
          { t: 'count', p: 19, kept: true },
          { t: 'print', p: 9, kept: true },
        ];
    return (
      <div className="showcase-fade-in flex h-full flex-col justify-center gap-4 p-6 sm:p-10">
        <div className="text-center font-mono text-xs text-[var(--text-muted)]">
          Temperature: <span className="font-semibold text-[var(--accent)]">{lowTemp ? '0.2 (Fokus / Deterministik)' : '1.4 (Beragam / Kreatif)'}</span>
        </div>
        <div className="mx-auto w-full max-w-md space-y-3">
          {bars.map((b) => (
            <div key={b.t} className="space-y-1">
              <div className="flex justify-between font-mono text-xs">
                <span className="font-semibold text-[var(--text)]">{b.t}</span>
                <span className="text-[var(--text-muted)]">{b.p}%</span>
              </div>
              <div className="h-5 w-full overflow-hidden rounded-[4px] bg-[var(--surface-muted)]">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${b.p}%`,
                    backgroundColor: b.kept ? 'var(--accent)' : 'var(--border)',
                  }}
                />
              </div>
            </div>
          ))}
          <div className="border-t border-[var(--border)] pt-1.5">
            <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
            <p className="mt-1 text-center text-[11px] font-semibold text-[var(--text)]">
              Sumbu X: Probabilitas Token Berikutnya (%)
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeKey === 'rag') {
    const activeIdx = step % 3;
    const chunks = [
      { title: 'Chunk #1 - Aturan Praktikum', score: '96%', pick: true },
      { title: 'Chunk #2 - Modul Deep Learning', score: '42%', pick: activeIdx >= 1 },
      { title: 'Chunk #3 - Modul AI Klasik', score: '14%', pick: false },
    ];
    return (
      <div className="showcase-fade-in flex h-full flex-col justify-center gap-3 p-6 sm:p-10">
        <div className="rounded-[6px] border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2.5 text-center font-mono text-xs font-semibold text-[var(--accent-text)]">
          Query: &quot;Berapa batas ukuran upload XLSX?&quot;
        </div>
        {chunks.map((c) => (
          <div
            key={c.title}
            className={`card-surface flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
              c.pick ? 'border-[var(--viz-forward)] bg-[var(--viz-forward-soft)]' : 'opacity-65'
            }`}
          >
            <span className="text-xs font-semibold text-[var(--text)]">{c.title}</span>
            <span className="font-mono text-xs font-bold text-[var(--accent)]">{c.score}</span>
          </div>
        ))}
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-center font-mono text-xs text-[var(--text-muted)]">
          System Prompt {'->'} LLM menjawab hanya dari Chunk terpilih
        </div>
      </div>
    );
  }

  // Default: Backprop MLP with live forward/backward pulses
  return (
    <div className="showcase-fade-in flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-10">
      <div className="flex items-center gap-5 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-forward)]" />
          Forward (a = f(z))
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-backward)]" />
          Backward (Chain Rule δ)
        </span>
      </div>
      <svg viewBox="0 0 460 250" className="h-auto w-full max-w-[460px]" role="img" aria-label="Ilustrasi Forward dan Backpropagation">
        <line x1="80" y1="75" x2="230" y2="75" stroke="var(--viz-forward)" strokeWidth="2.8" />
        <line x1="80" y1="175" x2="230" y2="75" stroke="var(--viz-backward)" strokeWidth="2" strokeOpacity="0.6" />
        <line x1="80" y1="75" x2="230" y2="175" stroke="var(--viz-forward)" strokeWidth="2" strokeOpacity="0.6" />
        <line x1="80" y1="175" x2="230" y2="175" stroke="var(--viz-forward)" strokeWidth="2.8" />
        <line x1="230" y1="75" x2="380" y2="125" stroke="var(--viz-forward)" strokeWidth="3.2" />
        <line x1="230" y1="175" x2="380" y2="125" stroke="var(--viz-backward)" strokeWidth="2.4" />
        <circle r="5" fill="var(--viz-forward)">
          <animateMotion dur="2s" repeatCount="indefinite" path="M80,75 L230,75 L380,125" />
        </circle>
        <circle r="5" fill="var(--viz-forward)">
          <animateMotion dur="2.3s" repeatCount="indefinite" path="M80,175 L230,175 L380,125" />
        </circle>
        <circle r="5" fill="var(--viz-backward)">
          <animateMotion dur="2.4s" begin="0.8s" repeatCount="indefinite" path="M380,125 L230,75 L80,175" />
        </circle>
        {[
          { x: 80, y: 75, t: 'x1', s: '0.60', c: 'var(--accent)' },
          { x: 80, y: 175, t: 'x2', s: '0.90', c: 'var(--accent)' },
          { x: 230, y: 75, t: 'h1', s: 'δ=-0.02', c: 'var(--viz-forward)' },
          { x: 230, y: 175, t: 'h2', s: 'δ=+0.01', c: 'var(--viz-forward)' },
          { x: 380, y: 125, t: 'ŷ', s: 'L=0.04', c: 'var(--viz-backward)' },
        ].map((n) => (
          <g key={n.t}>
            <circle cx={n.x} cy={n.y} r="31" fill="var(--surface)" stroke={n.c} strokeWidth="2.5" />
            <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">
              {n.t}
            </text>
            <text x={n.x} y={n.y + 13} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-muted)">
              {n.s}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function AlgorithmShowcase() {
  const [activeKey, setActiveKey] = useState<AlgoKey>('search');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [cycleId, setCycleId] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isAutoPlaying || prefersReduced) return;

    const timer = window.setTimeout(() => {
      setActiveKey((prev) => {
        const idx = ALGO_SHOWCASE_ITEMS.findIndex((item) => item.key === prev);
        return ALGO_SHOWCASE_ITEMS[(idx + 1) % ALGO_SHOWCASE_ITEMS.length].key;
      });
      setCycleId((c) => c + 1);
    }, STAGE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeKey, isAutoPlaying, cycleId]);

  const activeItem =
    ALGO_SHOWCASE_ITEMS.find((i) => i.key === activeKey) ?? ALGO_SHOWCASE_ITEMS[0];

  return (
    <div className="card-surface relative z-10 overflow-hidden">
      <div className="grid grid-cols-1 lg:min-h-[736px] lg:grid-cols-[372px_1fr]">
        {/* Panel Kiri: Chip horizontal di mobile, daftar penuh tanpa scrollbar di desktop */}
        <div className="flex min-w-0 flex-col justify-between border-b border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5 lg:border-r lg:border-b-0">
          <div
            role="tablist"
            aria-label="Daftar algoritma interaktif"
            className="flex flex-row gap-1.5 overflow-x-auto pb-1.5 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {ALGO_SHOWCASE_ITEMS.map((item) => {
              const selected = item.key === activeKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveKey(item.key);
                    setCycleId((c) => c + 1);
                  }}
                  className={`flex min-h-[38px] shrink-0 items-center justify-between gap-2 rounded-[6px] border px-2.5 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer lg:w-full lg:text-[13px] ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-transparent text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)] lg:border-transparent'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4 w-4 shrink-0 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="10"
                        cy="10"
                        r="7"
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth="2.2"
                      />
                      {selected && (
                        <circle
                          key={`${activeKey}-${cycleId}`}
                          cx="10"
                          cy="10"
                          r="7"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          className="showcase-ring-fill"
                          style={{
                            animationDuration: `${STAGE_DURATION_MS}ms`,
                            animationPlayState: isAutoPlaying ? 'running' : 'paused',
                          }}
                        />
                      )}
                    </svg>
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] opacity-80">{item.module}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <Link
              to={activeItem.to}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>{activeItem.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setIsAutoPlaying((p) => !p)}
              aria-label={isAutoPlaying ? 'Jeda perpindahan otomatis' : 'Lanjutkan perpindahan otomatis'}
              title={isAutoPlaying ? 'Jeda animasi' : 'Putar otomatis'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              {isAutoPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Panel Kanan: Deskripsi Ringkas + Visualisasi Animasi */}
        <div className="flex min-w-0 flex-col bg-[var(--bg)] lg:h-full">
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 sm:px-6 sm:py-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
              {activeItem.module}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-[var(--text)] sm:text-xl">
              {activeItem.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)] sm:line-clamp-2 sm:text-sm">
              {activeItem.description}
            </p>
          </div>
          <div className="min-h-[320px] flex-1 overflow-x-auto lg:min-h-0 lg:overflow-hidden">
            <AlgorithmVisual activeKey={activeKey} />
          </div>
        </div>
      </div>
    </div>
  );
}
