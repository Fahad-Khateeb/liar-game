// backend/src/models/UserStatistics.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IUserStatistics extends Document {
  userId: string;
  username: string;

  trendHistory: Array<{
    totalSessions: number;
    honesty: number;
    trust: number;
    deduction: number;
    pickPrediction: number;
    guessPrediction: number;
  }>;

  // Challenge Stats (game logic + AI summaries)
  challengeStats: {
    totalSessions: number;
    honesty: number;
    trust: number;
    deduction: number;
    pickPrediction: number;
    guessPrediction: number;
    consistency: number;
    originalPickPreference: { red: number; blue: number };
    finalPickPreference: { red: number; blue: number };
    linguistic: {
      pronouns: number;
      verb_forms: number;
      passive_voice: number;
      subordination: number;
      stance_markers: number;
      discourse_markers: number;
      nominalization: number;
      lexical: number;
      other: number;
      social_digital: number;
    };
    critical: {
      avgEntailment: number;
      avgContradiction: number;
    };
    social: {
      avgEmotions: {
        joy: number;
        sadness: number;
        anger: number;
        fear: number;
        disgust: number;
        surprise: number;
        neutral: number;
      };
      dominantEmotion: string;
    };
  };

  // Classic Stats (AI summaries only)
  classicStats: {
    totalSessions: number;
    linguistic: {
      pronouns: number;
      verb_forms: number;
      passive_voice: number;
      subordination: number;
      stance_markers: number;
      discourse_markers: number;
      nominalization: number;
      lexical: number;
      other: number;
      social_digital: number;
    };
    critical: {
      avgEntailment: number;
      avgContradiction: number;
    };
    social: {
      avgEmotions: {
        joy: number;
        sadness: number;
        anger: number;
        fear: number;
        disgust: number;
        surprise: number;
        neutral: number;
      };
      dominantEmotion: string;
    };
  };
  
  achievements: Array<{
    type: string;
    tier: 'bronze' | 'silver' | 'gold' | 'platinum';
    earnedAt: Date;
    description: string;
    icon: string;
  }>;
  
  createdAt: Date;
  updatedAt: Date;
}

const UserStatisticsSchema = new Schema({
  userId: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true },

  trendHistory: [{
    totalSessions: { type: Number, required: true },
    honesty: { type: Number, default: 0 },
    trust: { type: Number, default: 0 },
    deduction: { type: Number, default: 0 },
    pickPrediction: { type: Number, default: 0 },
    guessPrediction: { type: Number, default: 0 }
  }],

  challengeStats: {
    totalSessions: { type: Number, default: 0 },
    honesty: { type: Number, default: 0 },
    trust: { type: Number, default: 0 },
    deduction: { type: Number, default: 0 },
    pickPrediction: { type: Number, default: 0 },
    guessPrediction: { type: Number, default: 0 },
    consistency: { type: Number, default: 0 },
    originalPickPreference: { red: { type: Number, default: 0 }, blue: { type: Number, default: 0 } },
    finalPickPreference: { red: { type: Number, default: 0 }, blue: { type: Number, default: 0 } },
    linguistic: {
      pronouns: { type: Number, default: 0 },
      verb_forms: { type: Number, default: 0 },
      passive_voice: { type: Number, default: 0 },
      subordination: { type: Number, default: 0 },
      stance_markers: { type: Number, default: 0 },
      discourse_markers: { type: Number, default: 0 },
      nominalization: { type: Number, default: 0 },
      lexical: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      social_digital: { type: Number, default: 0 }
    },
    critical: {
      avgEntailment: { type: Number, default: 0 },
      avgContradiction: { type: Number, default: 0 }
    },
    social: {
      avgEmotions: {
        joy: { type: Number, default: 0 },
        sadness: { type: Number, default: 0 },
        anger: { type: Number, default: 0 },
        fear: { type: Number, default: 0 },
        disgust: { type: Number, default: 0 },
        surprise: { type: Number, default: 0 },
        neutral: { type: Number, default: 0 }
      },
      dominantEmotion: { type: String, default: 'neutral' }
    }
  },

  classicStats: {
    totalSessions: { type: Number, default: 0 },
    linguistic: {
      pronouns: { type: Number, default: 0 },
      verb_forms: { type: Number, default: 0 },
      passive_voice: { type: Number, default: 0 },
      subordination: { type: Number, default: 0 },
      stance_markers: { type: Number, default: 0 },
      discourse_markers: { type: Number, default: 0 },
      nominalization: { type: Number, default: 0 },
      lexical: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      social_digital: { type: Number, default: 0 }
    },
    critical: {
      avgEntailment: { type: Number, default: 0 },
      avgContradiction: { type: Number, default: 0 }
    },
    social: {
      avgEmotions: {
        joy: { type: Number, default: 0 },
        sadness: { type: Number, default: 0 },
        anger: { type: Number, default: 0 },
        fear: { type: Number, default: 0 },
        disgust: { type: Number, default: 0 },
        surprise: { type: Number, default: 0 },
        neutral: { type: Number, default: 0 }
      },
      dominantEmotion: { type: String, default: 'neutral' }
    }
  },
  
  achievements: [{
    type: { type: String },
    tier: { 
      type: String, 
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze'
    },
    earnedAt: { type: Date, default: Date.now },
    description: { type: String },
    icon: { type: String }
  }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUserStatistics>('UserStatistics', UserStatisticsSchema);