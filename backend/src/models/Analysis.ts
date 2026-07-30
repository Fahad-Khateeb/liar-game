// backend/src/models/Analysis.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalysis extends Document {
  roomId: string;
  userId: string;
  debateId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  messages?: any[]; // For storing messages if needed
  results?: {
    summary: {
      style: 'persuasive' | 'exploratory' | 'collaborative' | 'defensive';
      confidence: number;
      key_strengths: string[];
      key_improvements: string[];
      emotional_tone: string;
    };
    features: {
      [key: string]: number; // Dynamic features
    };
    message_count?: number;
  };
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AnalysisSchema = new Schema({
  roomId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  debateId: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  messages: { type: [Schema.Types.Mixed], default: [] },
  results: {
    summary: {
      style: { type: String, enum: ['persuasive', 'exploratory', 'collaborative', 'defensive'] },
      confidence: { type: Number },
      key_strengths: [{ type: String }],
      key_improvements: [{ type: String }],
      emotional_tone: { type: String }
    },
    features: { type: Schema.Types.Mixed },
    message_count: { type: Number }
  },
  error: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IAnalysis>('Analysis', AnalysisSchema);