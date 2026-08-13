// backend/src/controllers/analysis/analysisAchievements.ts
import { ACHIEVEMENTS } from "./achievementConfig";

const ACHIEVEMENT_CHECKS = [
    {
        id: 'first_analysis',
        check: (stats: any) => stats.totalDebates === 1
    },
    {
        id: 'five_debates',
        check: (stats: any) => stats.totalDebates === 5
    },
    {
        id: 'ten_debates',
        check: (stats: any) => stats.totalDebates === 10
    },
    {
        id: 'twenty_debates',
        check: (stats: any) => stats.totalDebates === 20
    },
    {
        id: 'fifty_debates',
        check: (stats: any) => stats.totalDebates === 50
    }
];

export const checkAchievements = (stats: any, report: any) => {
    const earnedAchievements = [];

    for (const check of ACHIEVEMENT_CHECKS) {
        const isEarned = check.check(stats);
        if (isEarned) {
            const achievementData = ACHIEVEMENTS[check.id as keyof typeof ACHIEVEMENTS];
            earnedAchievements.push({
                type: check.id,
                ...achievementData,
                earnedAt: new Date()
            });
        }
    }

    for (const achievement of earnedAchievements) {
        const exists = stats.achievements.some((a: any) => a.type === achievement.type);
        if (!exists) {
            stats.achievements.push(achievement);
        }
    }
};