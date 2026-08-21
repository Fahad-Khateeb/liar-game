// backend/src/models/PendingExportRequest.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IPendingExportRequest extends Document {
  roomId: string;
  requestedBy: string;
  receivedBy: string; 
  status: 'pending' | 'approved' | 'rejected';
  expiresAt: Date;  
  createdAt: Date;
}

const PendingExportRequestSchema = new Schema({
  roomId: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true 
  },
  requestedBy: { 
    type: String, 
    required: true 
  },
  receivedBy: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  },
  expiresAt: { 
    type: Date, 
    required: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// TTL index: delete after 72 hours
PendingExportRequestSchema.index({ createdAt: 1 }, { expireAfterSeconds: 72 * 60 * 60 });

export default mongoose.model<IPendingExportRequest>('PendingExportRequest', PendingExportRequestSchema, 'PendingExportRequests');