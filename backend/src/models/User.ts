// backend/src/models/User.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  stats: any[];
  exportRequests: any[];
  createdAt: number;
  updatedAt: number;
}

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  stats: { type: [Schema.Types.Mixed], default: [0, [], [0,0,0,0,0,0,0,[0,0],[0,0],[0,0,0,0,0,0,0,0,0,0],[0,0],[[0,0,0,0,0,0,0],'neutral']], [0,[0,0,0,0,0,0,0,0,0,0],[0,0],[[0,0,0,0,0,0,0],'neutral']], []] },
  exportRequests: { type: [Schema.Types.Mixed], default: [] },
  createdAt: { type: Number, default: Date.now },
  updatedAt: { type: Number, default: Date.now }
});

export const User = mongoose.model<IUser>('User', UserSchema);


// Helper types for readability:
// type TrendHistory = [number, number[], number[], number[], number[], number[]];
// // trendHistory: [totalSessions, [honesty], [trust], [deduction], [pickPrediction], [guessPrediction]]
// type ChallengeStats = [number, number, number, number, number, number, number, [number, number], [number, number], Linguistic, Critical, Social];
// // challengeStats: [totalSessions, honesty, trust, deduction, pickPrediction, guessPrediction, consistency, [red, blue], [red, blue], [linguistic], [critical], [social]]
// type ClassicStats = [number, Linguistic, Critical, Social];
// // classicStats: [totalSessions, [linguistic], [critical], [social]]
// type Linguistic = [number, number, number, number, number, number, number, number, number, number];
// // linguistic: [pronouns, verb_forms, passive_voice, subordination, stance_markers, discourse_markers, nominalization, lexical, other, social_digital]
// type Critical = [number, number];
// // critical: [avgEntailment, avgContradiction]
// type Social = [[number, number, number, number, number, number, number], string];
// // social: [[joy, sadness, anger, fear, disgust, surprise, neutral], dominantEmotion]
// type achievements = [string, number, number, string, string];
// // achievements: [[type, tier, earnedAt, description, icon]]

// Export request array format:
// [roomId, requestedBy, requestedAt, expiresAt, status]
// status: 0=pending, 1=approved, 2=rejected, 3=expired
//
// Example: ["room_123", "user_456", 1694000000, 1694086400, 0]