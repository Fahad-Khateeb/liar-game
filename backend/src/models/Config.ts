// backend/src/models/Config.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface Config extends Document {
  mode: 0 | 1;
  topics?: { id: number; title: string; category: string }[];
  missions?: { id: number; title: string }[];
  durations: number[] | { pick: number; declare: number; decide: number };
}

const ConfigSchema = new Schema({
  mode: { type: Number, enum: [0, 1], required: true },
  topics: [{ id: Number, title: String, category: String }],
  missions: [{ id: Number, title: String }],
  durations: { type: Schema.Types.Mixed, required: true }
}, { versionKey: false });

export default mongoose.model<Config>('Config', ConfigSchema, 'Config');