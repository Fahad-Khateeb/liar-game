// backend/src/controllers/analysis/analysisStatistics.ts
import { calculateMessageStats } from './analysisHelpers';
import { checkAchievements } from './analysisAchievements';
import { CONSTANTS } from './constants';
import NeuroBiberReport from '../../models/AnalysisReport';
import UserStatistics from '../../models/UserStatistics';

const { MAX_TRENDS, SEGMENT_SIZE } = CONSTANTS;

export const updateOverviewStats = (stats: any, report: any, oldCount: number) => {
    stats.totalDebates += 1;
    stats.totalMessages += report.userMessages.length;
    stats.averageMessagesPerDebate = stats.totalMessages / stats.totalDebates;
    
    const msgStats = calculateMessageStats(report.userMessages);
    const currentAvgWords = stats.averageWordsPerMessage || 0;
    stats.averageWordsPerMessage = (currentAvgWords * oldCount + msgStats.averageWords) / stats.totalDebates;
    
    stats.completionRate = Math.min((stats.totalDebates / Math.max(stats.totalDebates + 1, 1)) * 100, 100);
};

export const updateFeatureAverages = (stats: any, features: any, oldCount: number) => {
    const updateAverage = (field: keyof typeof stats.averageFeatures, value: number) => {
        const current = stats.averageFeatures[field] || 0;
        (stats.averageFeatures[field] as any) = (current * oldCount + value) / stats.totalDebates;
    };

    updateAverage('firstPersonPronoun', features.pronouns?.first_person || 0);
    updateAverage('secondPersonPronoun', features.pronouns?.second_person || 0);
    updateAverage('thirdPersonPronoun', features.pronouns?.third_person || 0);
    updateAverage('hedges', features.stance_markers?.hedges || 0);
    updateAverage('emphatics', features.stance_markers?.emphatics || 0);
    updateAverage('certainty', features.stance_markers?.certainty || 0);
    updateAverage('conditionals', features.stance_markers?.conditionals || 0);
};

export const updateTrends = (stats: any, report: any, features: any) => {
    stats.trends.dates.push(new Date());
    stats.trends.messageCounts.push(report.userMessages.length || 0);

    if (stats.trends.dates.length > MAX_TRENDS) {
        stats.trends.dates = stats.trends.dates.slice(-MAX_TRENDS);
        stats.trends.messageCounts = stats.trends.messageCounts.slice(-MAX_TRENDS);
    }
};

export const updateSegmentation = (stats: any, report: any, features: any) => {
    const totalDebates = stats.totalDebates;
    
    let segment: 'early' | 'mid' | 'late';
    if (totalDebates <= SEGMENT_SIZE) {
        segment = 'early';
    } else if (totalDebates <= SEGMENT_SIZE * 2) {
        segment = 'mid';
    } else {
        segment = 'late';
    }
    
    const seg = stats.segmentation[segment];
    seg.debates += 1;
};

export const updateResearchData = (stats: any) => {
    stats.researchData.totalAnalyzedDebates = stats.totalDebates;
};

export const updateRecentFeedback = (stats: any) => {
    // Remove - no longer using made-up strengths/improvements
};

export const generateStatsFromReports = async (userId: string) => {
    const reports = await NeuroBiberReport.find({ userId }).sort({ createdAt: 1 });    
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
        totalDebates: reports.length,
        totalMessages: reports.reduce((sum, r) => sum + r.userMessages.length, 0)
    });

    for (let i = 0; i < reports.length; i++) {
        const report = reports[i];
        const f = report.features;
        const debateNumber = i + 1;

        stats.averageFeatures.firstPersonPronoun += f.pronouns?.first_person || 0;
        stats.averageFeatures.secondPersonPronoun += f.pronouns?.second_person || 0;
        stats.averageFeatures.thirdPersonPronoun += f.pronouns?.third_person || 0;
        stats.averageFeatures.hedges += f.stance_markers?.hedges || 0;
        stats.averageFeatures.emphatics += f.stance_markers?.emphatics || 0;
        stats.averageFeatures.certainty += f.stance_markers?.certainty || 0;
        stats.averageFeatures.conditionals += f.stance_markers?.conditionals || 0;

        stats.trends.dates.push(report.createdAt);
        stats.trends.messageCounts.push(report.userMessages.length || 0);

        let segment: 'early' | 'mid' | 'late';
        if (debateNumber <= SEGMENT_SIZE) segment = 'early';
        else if (debateNumber <= SEGMENT_SIZE * 2) segment = 'mid';
        else segment = 'late';
        
        const seg = stats.segmentation[segment];
        seg.debates += 1;
    }

    const count = reports.length;
    Object.keys(stats.averageFeatures).forEach(key => {
        const typedKey = key as keyof typeof stats.averageFeatures;
        (stats.averageFeatures[typedKey] as any) = (stats.averageFeatures[typedKey] as number) / count;
    });

    stats.researchData.totalAnalyzedDebates = count;

    const lastReport = reports[reports.length - 1];
    await checkAchievements(stats, lastReport);

    await stats.save();
    return stats;
};