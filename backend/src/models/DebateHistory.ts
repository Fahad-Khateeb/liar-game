import mongoose, { Document, Schema } from 'mongoose';

export interface IDebateHistory extends Document {
  roomId: string;
  topic: {
    id: string;
    title: string;
  };
  participants: {
    userId: string;
    username: string;
    role: 'persuader' | 'listener';
  }[];
  messages: {
    userId: string;
    username: string;
    text: string;
    timestamp: Date;
  }[];
  duration: number;
  startedAt: Date;
  endedAt: Date;
  status: 'active' | 'completed' | 'abandoned';
}

const DebateHistorySchema = new Schema({
  roomId: { type: String, required: true, unique: true },
  topic: {
    id: { type: String, required: true },
    title: { type: String, required: true }
  },
  participants: [{
    userId: { type: String, required: true },
    username: { type: String, required: true },
    role: { type: String, enum: ['persuader', 'listener'], required: true }
  }],
  messages: [{
    userId: { type: String, required: true },
    username: { type: String, required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  duration: { type: Number, default: 0 },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
  status: { 
    type: String, 
    enum: ['active', 'completed', 'abandoned'], 
    default: 'active' 
  }
});

export default mongoose.model<IDebateHistory>('DebateHistory', DebateHistorySchema);