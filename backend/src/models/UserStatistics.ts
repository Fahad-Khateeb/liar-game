// backend/src/models/UserStatistics.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IUserStatistics extends Document {
  userId: string;
  username: string;
  
  // Overall stats
  totalDebates: number;
  totalMessages: number;
  averageWordsPerMessage: number;
  
  // Style distribution
  styleDistribution: {
    persuasive: number;
    exploratory: number;
    collaborative: number;
    defensive: number;
  };
  
  // Linguistic averages
  averageFeatures: {
    vocabularyRichness: number;
    lexicalDensity: number;
    firstPersonPronoun: number;
    secondPersonPronoun: number;
    thirdPersonPronoun: number;
  };
  
  // Trends (for charts)
  trends: {
    dates: Date[];
    effectivenessScores: number[];
    vocabularyScores: number[];
    styleConfidences: number[];
  };
  
  // Recent improvements
  recentStrengths: string[];
  recentImprovements: string[];
  
  // Achievement tracking
  achievements: Array<{
    type: string;
    earnedAt: Date;
    description: string;
  }>;
  
  // For thesis research
  researchData: {
    totalAnalyzedDebates: number;
    averageEffectiveness: number;
    mostUsedStyle: string;
    improvementRate: number; // How much they've improved over time
  };
  
  createdAt: Date;
  updatedAt: Date;
}

const UserStatisticsSchema = new Schema({
  userId: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true },
  
  totalDebates: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  averageWordsPerMessage: { type: Number, default: 0 },
  
  styleDistribution: {
    persuasive: { type: Number, default: 0 },
    exploratory: { type: Number, default: 0 },
    collaborative: { type: Number, default: 0 },
    defensive: { type: Number, default: 0 }
  },
  
  averageFeatures: {
    vocabularyRichness: { type: Number, default: 0 },
    lexicalDensity: { type: Number, default: 0 },
    firstPersonPronoun: { type: Number, default: 0 },
    secondPersonPronoun: { type: Number, default: 0 },
    thirdPersonPronoun: { type: Number, default: 0 }
  },
  
  trends: {
    dates: [{ type: Date }],
    effectivenessScores: [{ type: Number }],
    vocabularyScores: [{ type: Number }],
    styleConfidences: [{ type: Number }]
  },
  
  recentStrengths: [{ type: String }],
  recentImprovements: [{ type: String }],
  
  achievements: [{
    type: { type: String },
    earnedAt: { type: Date, default: Date.now },
    description: { type: String }
  }],
  
  researchData: {
    totalAnalyzedDebates: { type: Number, default: 0 },
    averageEffectiveness: { type: Number, default: 0 },
    mostUsedStyle: { type: String, default: 'exploratory' },
    improvementRate: { type: Number, default: 0 }
  },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUserStatistics>('UserStatistics', UserStatisticsSchema);