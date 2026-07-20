import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  password: string;
  createdAt: Date;
  totalDebates: number;
  debatesWon: number;
  debatesLost: number;
}

const UserSchema = new Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  password: { 
    type: String, 
    required: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  totalDebates: { 
    type: Number, 
    default: 0 
  },
  debatesWon: { 
    type: Number, 
    default: 0 
  },
  debatesLost: { 
    type: Number, 
    default: 0 
  }
});

export default mongoose.model<IUser>('User', UserSchema);