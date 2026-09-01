// // backend/src/controllers/analysis/analysisAchievements.ts
// import { ACHIEVEMENTS } from "./achievementConfig";
// // to be updated in later version.. for now it's inactive
// const ACHIEVEMENT_CHECKS = [
//     {
//         id: 'first_analysis',
//         check: (stats: any) => stats.totalConversations === 1
//     },
//     {
//         id: 'five_conversations',
//         check: (stats: any) => stats.totalConversations === 5
//     },
//     {
//         id: 'ten_conversations',
//         check: (stats: any) => stats.totalConversations === 10
//     },
//     {
//         id: 'twenty_conversations',
//         check: (stats: any) => stats.totalConversations === 20
//     },
//     {
//         id: 'fifty_conversations',
//         check: (stats: any) => stats.totalConversations === 50
//     }
// ];

// export const checkAchievements = (stats: any, report: any) => {
//     const earnedAchievements = [];

//     for (const check of ACHIEVEMENT_CHECKS) {
//         const isEarned = check.check(stats);
//         if (isEarned) {
//             const achievementData = ACHIEVEMENTS[check.id as keyof typeof ACHIEVEMENTS];
//             earnedAchievements.push({
//                 type: check.id,
//                 ...achievementData,
//                 earnedAt: new Date()
//             });
//         }
//     }

//     for (const achievement of earnedAchievements) {
//         const exists = stats.achievements.some((a: any) => a.type === achievement.type);
//         if (!exists) {
//             stats.achievements.push(achievement);
//         }
//     }
// };