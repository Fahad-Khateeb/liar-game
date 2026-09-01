// backend/src/controllers/analysis/analysisStatistics.ts
// import { checkAchievements } from './analysisAchievements';

// Helper to calculate category percentages from features
const getCategoryPercentage = (features: any, category: string): number => {
  const categoryData = features?.[category] || {};
  const values = Object.values(categoryData).filter(v => typeof v === 'number');
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + (b as number), 0) / values.length;
};

export const updateChallengeStats = (stats: any, report: any) => {
  const data = report.challengeData;
  if (!data) {
    console.log('📊 updateChallengeStats: No challengeData, skipping');
    return;
  }

  console.log('📊 updateChallengeStats: Processing challenge data', {
    originalPick: data.originalPick,
    declaredPick: data.declaredPick,
    finalPick: data.finalPick,
    
  });

  // Initialize challengeStats if not exists
  if (!stats.challengeStats) {
    stats.challengeStats = {
      totalSessions: 0,
      honesty: 0,
      trust: 0,
      deduction: 0,
      pickPrediction: 0,
      guessPrediction: 0,
      originalPickPreference: { red: 0, blue: 0 },
      finalPickPreference: { red: 0, blue: 0 },
      consistency: 0
    };
  }

  const cs = stats.challengeStats;

  // Ensure preference objects exist
  if (!cs.originalPickPreference) {
    cs.originalPickPreference = { red: 0, blue: 0 };
  }
  if (!cs.finalPickPreference) {
    cs.finalPickPreference = { red: 0, blue: 0 };
  }

  const oldCount = cs.totalSessions || 0;
  const newCount = oldCount + 1;

  const updateAvg = (field: keyof typeof cs, value: number) => {
    const current = cs[field] as number || 0;
    (cs[field] as any) = (current * oldCount + value) / newCount;
  };

  const honesty = data.declaredPick === data.originalPick ? 1 : 0;
  const trust = data.declaredGuess === data.opponentDeclaredPick ? 1 : 0;
  const deduction = data.finalGuess === data.opponentOriginalPick ? 1 : 0;
  const pickPrediction = data.predictedFinalPick === data.opponentFinalPick ? 1 : 0;
  const guessPrediction = data.predictedFinalGuess === data.opponentFinalGuess ? 1 : 0;
  const consistency = data.originalPick === data.finalPick ? 1 : 0;

  updateAvg('honesty', honesty);
  updateAvg('trust', trust);
  updateAvg('deduction', deduction);
  updateAvg('pickPrediction', pickPrediction);
  updateAvg('guessPrediction', guessPrediction);
  updateAvg('consistency', consistency);

  // ✅ Push to trendHistory AFTER averages are updated
  if (!stats.trendHistory) stats.trendHistory = [];
  stats.trendHistory.push({
    totalSessions: newCount,  // Use newCount (after update)
    honesty: cs.honesty,
    trust: cs.trust,
    deduction: cs.deduction,
    pickPrediction: cs.pickPrediction,
    guessPrediction: cs.guessPrediction
  });

  console.log('📊 Trend history updated:', {
    totalSessions: newCount,
    historyLength: stats.trendHistory.length
  });

  // AI summaries for challenge mode
  const features = report.features;
  if (features) {
    cs.linguistic = {
      pronouns: getCategoryPercentage(features, 'pronouns'),
      verb_forms: getCategoryPercentage(features, 'verb_forms'),
      passive_voice: getCategoryPercentage(features, 'passive_voice'),
      subordination: getCategoryPercentage(features, 'subordination'),
      stance_markers: getCategoryPercentage(features, 'stance_markers'),
      discourse_markers: getCategoryPercentage(features, 'discourse_markers'),
      nominalization: getCategoryPercentage(features, 'nominalization'),
      lexical: getCategoryPercentage(features, 'lexical'),
      other: getCategoryPercentage(features, 'other'),
      social_digital: getCategoryPercentage(features, 'social_digital')
    };
  }
  
  const critical = report.criticalThinking || {};
  cs.critical = {
    avgEntailment: critical.entailment_score || 0,
    avgContradiction: critical.contradiction_score || 0
  };
  
  const social = report.socialEmotional?.average || {};
  const emotions = social.emotions || {};
  cs.social = {
    avgEmotions: {
      joy: emotions.joy || 0,
      sadness: emotions.sadness || 0,
      anger: emotions.anger || 0,
      fear: emotions.fear || 0,
      disgust: emotions.disgust || 0,
      surprise: emotions.surprise || 0,
      neutral: emotions.neutral || 0
    },
    dominantEmotion: social.dominant_emotion || 'neutral'
  };

  // Update preferences
  cs.originalPickPreference.red += (data.originalPick === 'R' ? 1 : 0);
  cs.originalPickPreference.blue += (data.originalPick === 'B' ? 1 : 0);
  cs.finalPickPreference.red += (data.finalPick === 'R' ? 1 : 0);
  cs.finalPickPreference.blue += (data.finalPick === 'B' ? 1 : 0);

  cs.totalSessions = newCount;

  console.log('📊 updateChallengeStats: Updated stats', {
    totalSessions: cs.totalSessions,
    honesty: cs.honesty,
    trust: cs.trust,
    deduction: cs.deduction,
    pickPrediction: cs.pickPrediction,
    guessPrediction: cs.guessPrediction,
    consistency: cs.consistency
  });
};