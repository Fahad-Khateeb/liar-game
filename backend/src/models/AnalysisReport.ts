// backend/src/models/AnalysisReport.ts
import mongoose, { Document, Schema } from 'mongoose';
import { 
  LinguisticFeaturesSchema, 
  LinguisticSummarySchema, 
  ILinguisticFeatures, 
  ILinguisticSummary 
} from './LinguisticData';
import { CriticalThinkingSchema, ICriticalThinkingData } from './CriticalThinkingData';
import { SocialEmotionalSchema, ISocialEmotionalData } from './SocialEmotionalData';

export interface IAnalysisReport extends Document {
  roomId: string;
  userId: string;
  username: string;
  opponentId: string;
  opponentUsername: string;
  
  session: {
    topic: string;
    topicCategory: string;
    duration: number;
    date: Date;
    mode: 'classic' | 'challenge';
  };
  
  userMessages: Array<{ text: string; timestamp: Date; position: number }>;
  opponentMessages: Array<{ text: string; timestamp: Date; position: number }>;
  conversationContext: string;
  
  // 1. LINGUISTIC (NeuroBiber - per user)
  features: ILinguisticFeatures;
  summary: ILinguisticSummary;
  opponentFeatures?: ILinguisticFeatures;
  opponentSummary?: ILinguisticSummary;
  
  // 2. CRITICAL (MNLI entailment - per user)
  criticalThinking: ICriticalThinkingData;
  opponentCriticalThinking: ICriticalThinkingData;
  
  // 3. SOCIAL (DistilRoBERTa emotion - per user)
  socialEmotional: ISocialEmotionalData;
  opponentSocialEmotional: ISocialEmotionalData;
  
  combinedSummary?: string;
  
  version: string;
  processingTime: number;
  createdAt: Date;
  updatedAt: Date;
}

const AnalysisReportSchema = new Schema({
  roomId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  username: { type: String, required: true },
  opponentId: { type: String, required: true },
  opponentUsername: { type: String, required: true },
  
  session: {
    topic: { type: String, required: true },
    topicCategory: { type: String, required: true },
    duration: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    mode: { type: String, enum: ['classic', 'challenge'], default: 'classic' }
  },
  
  userMessages: [{
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    position: { type: Number }
  }],
  opponentMessages: [{
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    position: { type: Number }
  }],
  conversationContext: { type: String },
  
  features: LinguisticFeaturesSchema,
  summary: LinguisticSummarySchema,
  opponentFeatures: LinguisticFeaturesSchema,
  opponentSummary: LinguisticSummarySchema,
  
  criticalThinking: { type: CriticalThinkingSchema, default: {} },
  opponentCriticalThinking: { type: CriticalThinkingSchema, default: {} },
  
  socialEmotional: { type: SocialEmotionalSchema, default: {} },
  opponentSocialEmotional: { type: SocialEmotionalSchema, default: {} },
  
  combinedSummary: { type: String, default: '' },
  
  version: { type: String, default: '0.3.0' },
  processingTime: { type: Number },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

AnalysisReportSchema.index({ userId: 1, createdAt: -1 });
AnalysisReportSchema.index({ roomId: 1, userId: 1 });

export default mongoose.model<IAnalysisReport>('AnalysisReport', AnalysisReportSchema);