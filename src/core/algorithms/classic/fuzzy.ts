export interface MembershipDegree {
  label: string;
  degree: number;
}

export interface FuzzyRuleResult {
  id: string;
  description: string;
  strength: number;
  outputLabel: 'Lambat' | 'Sedang' | 'Cepat';
}

export interface FuzzyCurvePoint {
  z: number;
  slow: number;
  medium: number;
  fast: number;
  aggregated: number;
}

export interface FuzzyResult {
  inputTemp: number;
  inputHumidity: number;
  tempMemberships: MembershipDegree[];
  humidityMemberships: MembershipDegree[];
  rules: FuzzyRuleResult[];
  curve: FuzzyCurvePoint[];
  outputSpeed: number;
}

export function trimf(x: number, a: number, b: number, c: number): number {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

export function trapmf(x: number, a: number, b: number, c: number, d: number): number {
  if (x <= a && b > a) return 0;
  if (x >= d && d > c) return 0;
  if (x >= b && x <= c) return 1;
  if (x < b) return (x - a) / Math.max(1e-9, b - a);
  return (d - x) / Math.max(1e-9, d - c);
}

export function runFuzzyMamdani(inputTemp: number, inputHumidity: number): FuzzyResult {
  const t = Math.max(15, Math.min(40, inputTemp));
  const h = Math.max(20, Math.min(100, inputHumidity));

  const tempCold = trapmf(t, 15, 15, 20, 25);
  const tempWarm = trimf(t, 21, 27, 33);
  const tempHot = trapmf(t, 29, 34, 40, 40);

  const humLow = trapmf(h, 20, 20, 35, 55);
  const humHigh = trapmf(h, 45, 70, 100, 100);

  const rules: FuzzyRuleResult[] = [
    {
      id: 'R1',
      description: 'IF Suhu Dingin AND Kelembaban Rendah THEN Kipas Lambat',
      strength: Math.min(tempCold, humLow),
      outputLabel: 'Lambat',
    },
    {
      id: 'R2',
      description: 'IF Suhu Dingin AND Kelembaban Tinggi THEN Kipas Sedang',
      strength: Math.min(tempCold, humHigh),
      outputLabel: 'Sedang',
    },
    {
      id: 'R3',
      description: 'IF Suhu Hangat AND Kelembaban Rendah THEN Kipas Sedang',
      strength: Math.min(tempWarm, humLow),
      outputLabel: 'Sedang',
    },
    {
      id: 'R4',
      description: 'IF Suhu Hangat AND Kelembaban Tinggi THEN Kipas Cepat',
      strength: Math.min(tempWarm, humHigh),
      outputLabel: 'Cepat',
    },
    {
      id: 'R5',
      description: 'IF Suhu Panas AND Kelembaban Rendah THEN Kipas Cepat',
      strength: Math.min(tempHot, humLow),
      outputLabel: 'Cepat',
    },
    {
      id: 'R6',
      description: 'IF Suhu Panas AND Kelembaban Tinggi THEN Kipas Cepat',
      strength: Math.min(tempHot, humHigh),
      outputLabel: 'Cepat',
    },
  ];

  const maxSlow = Math.max(...rules.filter((r) => r.outputLabel === 'Lambat').map((r) => r.strength), 0);
  const maxMedium = Math.max(...rules.filter((r) => r.outputLabel === 'Sedang').map((r) => r.strength), 0);
  const maxFast = Math.max(...rules.filter((r) => r.outputLabel === 'Cepat').map((r) => r.strength), 0);

  const curve: FuzzyCurvePoint[] = [];
  let num = 0;
  let den = 0;

  for (let z = 0; z <= 100; z += 2) {
    const slow = trapmf(z, 0, 0, 20, 45);
    const medium = trimf(z, 25, 50, 75);
    const fast = trapmf(z, 55, 80, 100, 100);
    const aggregated = Math.max(
      Math.min(slow, maxSlow),
      Math.min(medium, maxMedium),
      Math.min(fast, maxFast),
    );
    curve.push({ z, slow, medium, fast, aggregated });
    num += z * aggregated;
    den += aggregated;
  }

  const outputSpeed = den > 1e-9 ? num / den : 0;

  return {
    inputTemp: t,
    inputHumidity: h,
    tempMemberships: [
      { label: 'Dingin', degree: tempCold },
      { label: 'Hangat', degree: tempWarm },
      { label: 'Panas', degree: tempHot },
    ],
    humidityMemberships: [
      { label: 'Rendah', degree: humLow },
      { label: 'Tinggi', degree: humHigh },
    ],
    rules,
    curve,
    outputSpeed,
  };
}
