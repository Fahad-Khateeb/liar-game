// backend/src/models/UserStatistics.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IUserStatistics extends Document {
  userId: string;
  username: string;
  
  totalConversations: number;
  totalMessages: number;
  averageMessagesPerConversation: number;
  averageWordsPerMessage: number;
  completionRate: number;
  
  averageFeatures: {
    firstPersonPronoun: number;
    secondPersonPronoun: number;
    thirdPersonPronoun: number;
    hedges: number;
    emphatics: number;
    certainty: number;
    conditionals: number;
  };
  
  trends: {
    dates: Date[];
    messageCounts: number[];
  };

  segmentation: {
    early: {
      conversations: number;
    };
    mid: {
      conversations: number;
    };
    late: {
      conversations: number;
    };
  };
  
  researchData: {
    totalAnalyzedConversations: number;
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
  
  totalConversations: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  averageMessagesPerConversation: { type: Number, default: 0 },
  averageWordsPerMessage: { type: Number, default: 0 },
  completionRate: { type: Number, default: 0 },
  
  averageFeatures: {
    firstPersonPronoun: { type: Number, default: 0 },
    secondPersonPronoun: { type: Number, default: 0 },
    thirdPersonPronoun: { type: Number, default: 0 },
    hedges: { type: Number, default: 0 },
    emphatics: { type: Number, default: 0 },
    certainty: { type: Number, default: 0 },
    conditionals: { type: Number, default: 0 }
  },
  
  trends: {
    dates: [{ type: Date }],
    messageCounts: [{ type: Number }]
  },
  
  segmentation: {
    early: {
      conversations: { type: Number, default: 0 },
    },
    mid: {
      conversations: { type: Number, default: 0 },
    },
    late: {
      conversations: { type: Number, default: 0 },
    }
  },
  
  researchData: {
    totalAnalyzedConversations: { type: Number, default: 0 },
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