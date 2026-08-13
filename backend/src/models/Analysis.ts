// backend/src/models/Analysis.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalysis extends Document {
  roomId: string;
  userId: string;
  conversationId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  messages?: any[]; // For storing messages if needed
  results?: {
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
  conversationId: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  messages: { type: [Schema.Types.Mixed], default: [] },
  results: {
    features: { type: Schema.Types.Mixed },
    message_count: { type: Number }
  },
  error: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IAnalysis>('Analysis', AnalysisSchema);