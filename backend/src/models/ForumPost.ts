import mongoose, { Document, Schema } from 'mongoose';

export interface IForumPost extends Document {
  roomId: string;
  title: string;
  content: string;
  debateLog: {
    topic: { id: string; title: string };
    participants: { userId: string; username: string }[];
    messages: { userId: string; username: string; text: string; timestamp: Date }[];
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
  status: 'active' | 'removed';
}

const ForumPostSchema = new Schema({
  roomId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  debateLog: {
    topic: {
      id: { type: String, required: true },
      title: { type: String, required: true }
    },
    participants: [{
      userId: { type: String, required: true },
      username: { type: String, required: true }
    }],
    messages: [{
      userId: { type: String, required: true },
      username: { type: String, required: true },
      text: { type: String, required: true },
      timestamp: { type: Date, default: Date.now }
    }],
    duration: { type: Number, default: 0 }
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
  status: { 
    type: String, 
    enum: ['active', 'removed'], 
    default: 'active' 
  }
});

export default mongoose.model<IForumPost>('ForumPost', ForumPostSchema);