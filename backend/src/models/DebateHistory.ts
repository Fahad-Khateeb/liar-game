import mongoose, { Document, Schema } from 'mongoose';

export interface IConversationHistory extends Document {
  roomId: string;
  topic: {
    id: string;
    title: string;
    category: string;  // ✅ Add category
  };
  participants: {
    userId: string;
    username: string;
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

  exportRequested: {
    requestedBy: string;
    requestedAt: Date | null;
    status: 'pending' | 'approved' | 'rejected' | 'expired' | 'none';
  };
  exportedBy: string | null;
  exportedAt: Date | null;
  exportConsent: {
    userId: string;
    consented: boolean;
    respondedAt: Date | null;
  }[];
}

const ConversationHistorySchema = new Schema({
  roomId: { type: String, required: true, unique: true },
  topic: {
    id: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, default: 'general' }
  },
  participants: [{
    userId: { type: String, required: true },
    username: { type: String, required: true },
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
  },
  exportRequested: {
    requestedBy: { type: String, default: '' },
    requestedAt: { type: Date, default: null },
    status: { 
      type: String, 
      enum: ['pending', 'approved', 'rejected', 'expired', 'none'], 
      default: 'none'
    }
  },
  exportedBy: { type: String, default: null },
  exportedAt: { type: Date, default: null },
  exportConsent: [{
    userId: { type: String, required: true },
    consented: { type: Boolean, default: false },
    respondedAt: { type: Date, default: null }
  }]
});

export default mongoose.model<IConversationHistory>('ConversationHistory', ConversationHistorySchema);