// backend/src/models/CriticalThinkingData.ts
import { Schema } from 'mongoose';

export interface ICriticalThinkingData {
  entailment_score: number;
  contradiction_score: number;
  neutral_score: number;
  analysis_time?: number;
}

export const CriticalThinkingSchema = new Schema({
  entailment_score: { type: Number, default: 0 },
  contradiction_score: { type: Number, default: 0 },
  neutral_score: { type: Number, default: 0 },
  analysis_time: { type: Number, default: 0 }
});

export const OpponentCriticalThinkingSchema = CriticalThinkingSchema;