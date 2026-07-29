import mongoose, { Document, Schema } from 'mongoose';

export interface IForumComment extends Document {
  postId: string;
  userId: string;
  username: string;
  content: string;
  upvotes: number;
  downvotes: number;
  parentCommentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  editedAt: Date | null;
  editedCount: number;
  isDeleted: boolean;
  status: 'active' | 'removed' | 'reported';
}

const ForumCommentSchema = new Schema({
  postId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  username: { type: String, required: true },
  content: { type: String, required: true },
  upvotes: { type: Number, default: 0 },
  downvotes: { type: Number, default: 0 },
  parentCommentId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  editedAt: { type: Date, default: null },
  editedCount: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  status: { 
    type: String, 
    enum: ['active', 'removed', 'reported'], 
    default: 'active' 
  }
});

export default mongoose.model<IForumComment>('ForumComment', ForumCommentSchema);