// backend/src/models/SocialEmotionalData.ts
import { Schema } from 'mongoose';

export interface IEmotionPerMessage {
  text: string;
  char_count: number;
  emotions: { [key: string]: number };
  dominant_emotion: string;
  dominant_score: number;
}

export interface IEmotionAggregate {
  emotions: { [key: string]: number };
  dominant_emotion: string;
  dominant_score: number;
}

export interface ISocialEmotionalData {
  per_message: IEmotionPerMessage[];
  count: number;
  average: IEmotionAggregate;
  weighted_average: IEmotionAggregate;
}

const EmotionPerMessageSchema = new Schema({
  text: { type: String, required: true },
  char_count: { type: Number, required: true },
  emotions: { type: Schema.Types.Mixed, default: {} },
  dominant_emotion: { type: String, default: 'neutral' },
  dominant_score: { type: Number, default: 0 }
});

const EmotionAggregateSchema = new Schema({
  emotions: { type: Schema.Types.Mixed, default: {} },
  dominant_emotion: { type: String, default: 'neutral' },
  dominant_score: { type: Number, default: 0 }
}, { _id: false });

export const SocialEmotionalSchema = new Schema({
  per_message: [EmotionPerMessageSchema],
  count: { type: Number, default: 0 },
  average: { type: EmotionAggregateSchema, default: {} },
  weighted_average: { type: EmotionAggregateSchema, default: {} }
});

export const OpponentSocialEmotionalSchema = SocialEmotionalSchema;