import mongoose, { Document, Schema } from 'mongoose';

export interface IVote extends Document {
  userId: string;
  targetId: string;
  targetType: 'post' | 'comment';
  voteType: 'up' | 'down';
  createdAt: Date;
}

const VoteSchema = new Schema({
  userId: { type: String, required: true, index: true },
  targetId: { type: String, required: true, index: true },
  targetType: { type: String, enum: ['post', 'comment'], required: true },
  voteType: { type: String, enum: ['up', 'down'], required: true },
  createdAt: { type: Date, default: Date.now }
});

// ✅ Unique vote per user per target
VoteSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true });

export default mongoose.model<IVote>('Vote', VoteSchema);