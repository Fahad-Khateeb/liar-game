import mongoose, { Document, Schema } from 'mongoose';

// backend/src/models/ForumPost.ts
export interface IForumPost extends Document {
  roomId: string;
  title: string;
  content: string;
  type: 'conversation' | 'general' | 'challenge';
  conversationLog?: {
    topic: { 
      id: string; 
      title: string;
      category: string;
    };
    participants: { userId: string; username: string }[];
    duration: number;
  };
  author: {
    userId: string;
    username: string;
  };
  upvotes: number;
  downvotes: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
  editedAt: Date;
  editedCount: number;
  status: 'active' | 'removed';
}

const ForumPostSchema = new Schema({
  roomId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  type: { 
    type: String, 
    enum: ['conversation', 'general', 'challenge'], 
    default: 'general' 
  },
  conversationLog: {
    type: {
      topic: {
        id: { type: String, required: true },
        title: { type: String, required: true },
        category: { type: String, default: 'general' }
      },
      participants: [{
        userId: { type: String, required: true },
        username: { type: String, required: true }
      }],
      duration: { type: Number, default: 0 }
    },
    required: false,  // ✅ Make it optional
    default: undefined  // ✅ Don't create empty objects
  },
  author: {
    userId: { type: String, required: true },
    username: { type: String, required: true }
  },
  upvotes: { type: Number, default: 0 },
  downvotes: { type: Number, default: 0 },
  commentCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  editedAt: { type: Date, default: null },
  editedCount: { type: Number, default: 0 },
  status: { 
    type: String, 
    enum: ['active', 'removed'], 
    default: 'active' 
  }
});

export default mongoose.model<IForumPost>('ForumPost', ForumPostSchema);