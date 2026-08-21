// backend/src/controllers/analysis/analysisStatistics.ts
import { calculateMessageStats } from './analysisHelpers';
import { checkAchievements } from './analysisAchievements';
import { CONSTANTS } from './constants';
import AnalysisReport from '../../models/AnalysisReport';
import UserStatistics from '../../models/UserStatistics';

// Helper to calculate category percentages from features
const getCategoryPercentage = (features: any, category: string): number => {
  const categoryData = features?.[category] || {};
  const values = Object.values(categoryData).filter(v => typeof v === 'number');
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + (b as number), 0) / values.length;
};

export const updateRecentFeedback = (stats: any) => {
    // Remove - no longer using made-up strengths/improvements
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
    finalPick: data.finalPick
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



export const generateStatsFromReports = async (userId: string) => {
    const reports = await AnalysisReport.find({ userId }).sort({ createdAt: 1 });
    if (reports.length === 0) {
        const stats = new UserStatistics({ 
            userId,
            username: 'user'
        });
        await stats.save();
        return stats;
    }

    const stats = new UserStatistics({
        userId,
        username: reports[0].username,
    });

    stats.trendHistory = [];

    // Initialize challengeStats if any reports have challenge data
    const challengeReports = reports.filter(r => r.challengeData);
    if (challengeReports.length > 0) {
        stats.challengeStats = {
        totalSessions: 0,
        honesty: 0,
        trust: 0,
        deduction: 0,
        pickPrediction: 0,
        guessPrediction: 0,
        originalPickPreference: { red: 0, blue: 0 },
        finalPickPreference: { red: 0, blue: 0 },
        consistency: 0,
        linguistic: {
            pronouns: 0,
            verb_forms: 0,
            passive_voice: 0,
            subordination: 0,
            stance_markers: 0,
            discourse_markers: 0,
            nominalization: 0,
            lexical: 0,
            other: 0,
            social_digital: 0
        },
        critical: {
            avgEntailment: 0,
            avgContradiction: 0
        },
        social: {
            avgEmotions: {
            joy: 0,
            sadness: 0,
            anger: 0,
            fear: 0,
            disgust: 0,
            surprise: 0,
            neutral: 0
            },
            dominantEmotion: 'neutral'
        }
        };
    }

    for (let i = 0; i < reports.length; i++) {
        const report = reports[i];
        const f = report.features;
        const conversationNumber = i + 1;

        // Aggregate challenge stats
        if (report.challengeData) {
            const data = report.challengeData;
            const cs = stats.challengeStats;
            const count = cs.totalSessions || 0;
            const newCount = count + 1;

            const updateAvg = (field: keyof typeof cs, value: number) => {
                const current = cs[field] as number || 0;
                (cs[field] as any) = (current * count + value) / newCount;
            };

            updateAvg('honesty', data.declaredPick === data.originalPick ? 1 : 0);
            updateAvg('trust', data.declaredGuess === data.opponentDeclaredPick ? 1 : 0);
            updateAvg('deduction', data.finalGuess === data.opponentOriginalPick ? 1 : 0);
            updateAvg('pickPrediction', data.predictedFinalPick === data.opponentFinalPick ? 1 : 0);
            updateAvg('guessPrediction', data.predictedFinalGuess === data.opponentFinalGuess ? 1 : 0);
            updateAvg('consistency', data.originalPick === data.finalPick ? 1 : 0);

            cs.originalPickPreference = {
                red: cs.originalPickPreference.red + (data.originalPick === 'R' ? 1 : 0),
                blue: cs.originalPickPreference.blue + (data.originalPick === 'B' ? 1 : 0)
            };
            cs.finalPickPreference = {
                red: cs.finalPickPreference.red + (data.finalPick === 'R' ? 1 : 0),
                blue: cs.finalPickPreference.blue + (data.finalPick === 'B' ? 1 : 0)
            };

            cs.totalSessions = newCount;
            
            // Push to trend history for this report
            stats.trendHistory.push({
              totalSessions: cs.totalSessions,
              honesty: cs.honesty,
              trust: cs.trust,
              deduction: cs.deduction,
              pickPrediction: cs.pickPrediction,
              guessPrediction: cs.guessPrediction
            });
        }
        // Aggregate AI summaries for challenge stats
        if (report.challengeData) {
          const cs = stats.challengeStats;
          const count = cs.totalSessions || 0;
          const newCount = count + 1;
      
          // Linguistic categories
          const features = report.features;
          if (features) {
            cs.linguistic.pronouns = (cs.linguistic.pronouns * count + getCategoryPercentage(features, 'pronouns')) / newCount;
            cs.linguistic.verb_forms = (cs.linguistic.verb_forms * count + getCategoryPercentage(features, 'verb_forms')) / newCount;
            cs.linguistic.passive_voice = (cs.linguistic.passive_voice * count + getCategoryPercentage(features, 'passive_voice')) / newCount;
            cs.linguistic.subordination = (cs.linguistic.subordination * count + getCategoryPercentage(features, 'subordination')) / newCount;
            cs.linguistic.stance_markers = (cs.linguistic.stance_markers * count + getCategoryPercentage(features, 'stance_markers')) / newCount;
            cs.linguistic.discourse_markers = (cs.linguistic.discourse_markers * count + getCategoryPercentage(features, 'discourse_markers')) / newCount;
            cs.linguistic.nominalization = (cs.linguistic.nominalization * count + getCategoryPercentage(features, 'nominalization')) / newCount;
            cs.linguistic.lexical = (cs.linguistic.lexical * count + getCategoryPercentage(features, 'lexical')) / newCount;
            cs.linguistic.other = (cs.linguistic.other * count + getCategoryPercentage(features, 'other')) / newCount;
            cs.linguistic.social_digital = (cs.linguistic.social_digital * count + getCategoryPercentage(features, 'social_digital')) / newCount;
          }
      
          // Critical
          const critical = report.criticalThinking || {};
          cs.critical.avgEntailment = (cs.critical.avgEntailment * count + (critical.entailment_score || 0)) / newCount;
          cs.critical.avgContradiction = (cs.critical.avgContradiction * count + (critical.contradiction_score || 0)) / newCount;
      
          // Social
          const social = report.socialEmotional?.average || {};
          const emotions = social.emotions || {};
          cs.social.avgEmotions.joy = (cs.social.avgEmotions.joy * count + (emotions.joy || 0)) / newCount;
          cs.social.avgEmotions.sadness = (cs.social.avgEmotions.sadness * count + (emotions.sadness || 0)) / newCount;
          cs.social.avgEmotions.anger = (cs.social.avgEmotions.anger * count + (emotions.anger || 0)) / newCount;
          cs.social.avgEmotions.fear = (cs.social.avgEmotions.fear * count + (emotions.fear || 0)) / newCount;
          cs.social.avgEmotions.disgust = (cs.social.avgEmotions.disgust * count + (emotions.disgust || 0)) / newCount;
          cs.social.avgEmotions.surprise = (cs.social.avgEmotions.surprise * count + (emotions.surprise || 0)) / newCount;
          cs.social.avgEmotions.neutral = (cs.social.avgEmotions.neutral * count + (emotions.neutral || 0)) / newCount;

          // Dominant emotion - update only if this session has data
          if (social.dominant_emotion) {
            // Simple majority vote: track counts or just keep most recent
            // For now, keep the most recent dominant
            cs.social.dominantEmotion = social.dominant_emotion;
          }
        }
    }

    const count = reports.length;

    const lastReport = reports[reports.length - 1];
    await checkAchievements(stats, lastReport);

    await stats.save();
    return stats;
};