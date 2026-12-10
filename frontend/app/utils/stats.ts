import { ChartColors, EMOTION_COLORS } from '../styles/colors';

export type MetricSeries = { label: string; color: string; data: number[] };

const emptySeries = (): number[] => [];
const emptySocial = (): number[][] => [[], [], [], [], [], [], []];

const emptyChallengeStats = () => ({
  totalSessions: 0,
  honesty: 0,
  trust: 0,
  intuition: 0,
  deduction: 0,
  doubt: 0,
  pickPrediction: 0,
  guessPrediction: 0,
  consistency: 0,
  originalPickPreference: { red: 0, blue: 0 },
  finalPickPreference: { red: 0, blue: 0 },
  raw: {
    honesty: emptySeries(),
    trust: emptySeries(),
    intuition: emptySeries(),
    deduction: emptySeries(),
    doubt: emptySeries(),
    pickPrediction: emptySeries(),
    guessPrediction: emptySeries(),
    consistency: emptySeries(),
  },
  critical: { entailment: emptySeries(), contradiction: emptySeries() },
  social: emptySocial(),
  linguistic: emptySeries(),
});

const emptyClassicStats = () => ({
  totalSessions: 0,
  critical: { entailment: emptySeries(), contradiction: emptySeries() },
  social: emptySocial(),
  linguistic: emptySeries(),
});

const hasSeriesGroups = (value: any, count: number): boolean =>
  Array.isArray(value) &&
  value.length >= count &&
  value.slice(0, count).every((series: unknown) => Array.isArray(series));

const hasChallengeShape = (stats: any[]): boolean =>
  stats.length >= 14 &&
  stats.slice(1, 9).every((series: unknown) => Array.isArray(series)) &&
  Array.isArray(stats[9]) && stats[9].length >= 2 &&
  Array.isArray(stats[10]) && stats[10].length >= 2 &&
  Array.isArray(stats[11]) &&
  hasSeriesGroups(stats[12], 2) &&
  hasSeriesGroups(stats[13], 7);

const hasClassicShape = (stats: any[]): boolean =>
  stats.length >= 4 &&
  Array.isArray(stats[1]) &&
  hasSeriesGroups(stats[2], 2) &&
  hasSeriesGroups(stats[3], 7);

export const getPercentage = (value: number): number => Math.round(value * 100);

export const getPiePercentages = (red: number, blue: number) => {
  const total = red + blue;
  return {
    total,
    redPercent: total ? red / total : 0,
    bluePercent: total ? blue / total : 0,
  };
};

const avg = (arr: number[]): number =>
  arr.length ? arr.reduce((sum, value) => sum + value, 0) / arr.length : 0;

const decodeBits = (encoded: string): number[] => {
  const raw = atob(encoded);
  const bits: number[] = [];

  for (let i = 0; i < raw.length; i++) {
    const byte = raw.charCodeAt(i);
    for (let bit = 7; bit >= 0; bit--) {
      bits.push((byte >> bit) & 1);
    }
  }

  return bits;
};

export const linguisticPresence = (buffers: string[]): number[] => {
  if (buffers.length === 0) return [];

  const sum = new Array(96).fill(0);
  for (const buffer of buffers) {
    const bits = decodeBits(buffer);
    if (bits.length < 96) {
      throw new Error(`Expected at least 96 linguistic bits, received ${bits.length}`);
    }
    for (let i = 0; i < 96; i++) sum[i] += bits[i];
  }

  return sum.map(value => value / buffers.length);
};

export const parseChallengeStats = (challenge: any[] | null | undefined) => {
  if (!Array.isArray(challenge) || challenge[0] === 0) {
    return emptyChallengeStats();
  }
  if (!hasChallengeShape(challenge)) {
    throw new Error('Invalid challenge stats shape');
  }

  const series = (index: number): number[] => challenge[index];
  return {
    totalSessions: challenge[0],
    honesty: avg(series(1)),
    trust: avg(series(2)),
    intuition: avg(series(3)),
    deduction: avg(series(4)),
    doubt: avg(series(5)),
    pickPrediction: avg(series(6)),
    guessPrediction: avg(series(7)),
    consistency: avg(series(8)),
    originalPickPreference: { red: challenge[9][0], blue: challenge[9][1] },
    finalPickPreference: { red: challenge[10][0], blue: challenge[10][1] },
    raw: {
      honesty: series(1),
      trust: series(2),
      intuition: series(3),
      deduction: series(4),
      doubt: series(5),
      pickPrediction: series(6),
      guessPrediction: series(7),
      consistency: series(8),
    },
    critical: {
      entailment: challenge[12][0],
      contradiction: challenge[12][1],
    },
    social: challenge[13],
    linguistic: linguisticPresence(challenge[11]),
  };
};

export const parseClassicStats = (classic: any[] | null | undefined) => {
  if (!Array.isArray(classic) || classic[0] === 0) {
    return emptyClassicStats();
  }
  if (!hasClassicShape(classic)) {
    throw new Error('Invalid classic stats shape');
  }

  return {
    totalSessions: classic[0],
    critical: {
      entailment: classic[2][0],
      contradiction: classic[2][1],
    },
    social: classic[3],
    linguistic: linguisticPresence(classic[1]),
  };
};


export const getChallengeSeries = (challenge: ReturnType<typeof parseChallengeStats>): MetricSeries[] => [
  { label: 'Honesty', color: ChartColors.honesty, data: challenge.raw.honesty },
  { label: 'Trust', color: ChartColors.trust, data: challenge.raw.trust },
  { label: 'Intuition', color: ChartColors.intuition, data: challenge.raw.intuition },
  { label: 'Deduction', color: ChartColors.deduction, data: challenge.raw.deduction },
  { label: 'Doubt', color: ChartColors.doubt, data: challenge.raw.doubt },
  { label: 'Pick Pred.', color: ChartColors.pickPrediction, data: challenge.raw.pickPrediction },
  { label: 'Guess Pred.', color: ChartColors.guessPrediction, data: challenge.raw.guessPrediction },
  { label: 'Consistency', color: ChartColors.consistency, data: challenge.raw.consistency },
];

export const getCriticalSeries = (
  data: ReturnType<typeof parseChallengeStats> | ReturnType<typeof parseClassicStats>,
): MetricSeries[] => [
  { label: 'Entailment', color: ChartColors.entailment, data: data.critical.entailment },
  { label: 'Contradiction', color: ChartColors.contradiction, data: data.critical.contradiction },
];

export const getSocialSeries = (
  data: ReturnType<typeof parseChallengeStats> | ReturnType<typeof parseClassicStats>,
): MetricSeries[] => [
  { label: 'Anger', color: EMOTION_COLORS.anger, data: data.social[0] },
  { label: 'Disgust', color: EMOTION_COLORS.disgust, data: data.social[1] },
  { label: 'Fear', color: EMOTION_COLORS.fear, data: data.social[2] },
  { label: 'Joy', color: EMOTION_COLORS.joy, data: data.social[3] },
  { label: 'Neutral', color: EMOTION_COLORS.neutral, data: data.social[4] },
  { label: 'Sadness', color: EMOTION_COLORS.sadness, data: data.social[5] },
  { label: 'Surprise', color: EMOTION_COLORS.surprise, data: data.social[6] },
];