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
  username: string;
  opponentUsername: string;
  
  session: {
    topic: string;
    topicCategory: string;
    duration: number;
    date: Date;
    mode: 'classic' | 'challenge';
  };

  challengeData?: {
    originalPick: string | null;
    declaredPick: string | null;
    declaredGuess: string | null;
    finalPick: string | null;
    finalGuess: string | null;
    predictedFinalPick: string | null;
    predictedFinalGuess: string | null;
    opponentOriginalPick: string | null;
    opponentDeclaredPick: string | null;
    opponentDeclaredGuess: string | null;
    opponentFinalPick: string | null;
    opponentFinalGuess: string | null;
    opponentPredictedFinalPick: string | null;
    opponentPredictedFinalGuess: string | null;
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
  username: { type: String, required: true },
  opponentUsername: { type: String, required: true },
  
  session: {
    topic: { type: String, required: true },
    topicCategory: { type: String, required: true },
    duration: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    mode: { type: String, enum: ['classic', 'challenge'], default: 'classic' }
  },

  challengeData: {
    originalPick: { type: String, default: null },
    declaredPick: { type: String, default: null },
    declaredGuess: { type: String, default: null },
    finalPick: { type: String, default: null },
    finalGuess: { type: String, default: null },
    predictedFinalPick: { type: String, default: null },
    predictedFinalGuess: { type: String, default: null },
    opponentOriginalPick: { type: String, default: null },
    opponentDeclaredPick: { type: String, default: null },
    opponentDeclaredGuess: { type: String, default: null },
    opponentFinalPick: { type: String, default: null },
    opponentFinalGuess: { type: String, default: null },
    opponentPredictedFinalPick: { type: String, default: null },
    opponentPredictedFinalGuess: { type: String, default: null },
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