import mongoose, { Document, Schema } from 'mongoose';

export interface ITopic extends Document {
  title: string;
  description: string;
  persuaderGoal: string;
  category: string;
  isActive: boolean;
}

const TopicSchema = new Schema({
  title: { 
    type: String, 
    required: true,
    unique: true
  },
  description: { 
    type: String, 
    required: true 
  },
  persuaderGoal: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    enum: ['social', 'ethical', 'technological', 'cultural', 'political'],
    default: 'social'
  },
  isActive: { 
    type: Boolean, 
    default: true 
  }
});

export default mongoose.model<ITopic>('Topic', TopicSchema);