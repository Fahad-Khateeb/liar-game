// backend/src/models/NeuroBiberReport.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface INeuroBiberReport extends Document {
  // Core identifiers
  roomId: string;
  userId: string;
  username: string;
  opponentId: string;
  opponentUsername: string;
  
  // Session context
  session: {
    topic: string;
    topicCategory: string;
    duration: number; // in minutes
    date: Date;
    mode: 'classic' | 'challenge'; // for future challenge mode
  };
  
  // User's messages only (for privacy)
  userMessages: Array<{
    text: string;
    timestamp: Date;
    position: number; // index in conversation
  }>;

  // Store opponent messages separately
  opponentMessages: Array<{
    text: string;
    timestamp: Date;
    position: number;
  }>;
  
  // Opponent analysis
  opponentSummary?: {
    dominant_style: 'persuasive' | 'exploratory' | 'collaborative' | 'defensive';
    style_confidence: number;
    emotional_tone: string;
    key_strengths: string[];
    key_improvements: string[];
    communication_effectiveness: number;
  };
  
  opponentFeatures?: {
    pronouns: {
      first_person: number;
      second_person: number;
      third_person: number;
    };
    lexical: {
      vocabulary_richness: number;
      lexical_density: number;
      average_word_length: number;
    };
  };
  
  // Full conversation context (anonymized for analysis)
  conversationContext: string; // Full transcript for context
  
  // NeuroBiber linguistic features
  features: {
    // Linguistic categories
    pronouns: {
      first_person: number;
      second_person: number;
      third_person: number;
    };
    verb_forms: {
      past_tense: number;
      present_tense: number;
      modal: number;
      infinitive: number;
    };
    passive_voice: {
      passive: number;
      agentless_passive: number;
    };
    subordination: {
      that_clause: number;
      wh_clause: number;
      infinitive: number;
      gerund: number;
    };
    stance_markers: {
      hedges: number;
      emphatics: number;
      possibility_modals: number;
      certainty: number;
    };
    discourse_markers: {
      coordination: number;
      sentence_connectors: number;
      adverbials: number;
    };
    nominalization: {
      nouns: number;
      nominalized_verbs: number;
    };
    lexical: {
      vocabulary_richness: number;
      lexical_density: number;
      average_word_length: number;
    };
    // Keep raw features for future analysis
    raw_features: { [key: string]: number };
  };
  
  // NeuroBiber summary
  summary: {
    dominant_style: 'persuasive' | 'exploratory' | 'collaborative' | 'defensive';
    style_confidence: number;
    emotional_tone: 'confident' | 'cautious' | 'neutral' | 'assertive';
    key_strengths: string[];
    key_improvements: string[];
    communication_effectiveness: number; // 0-100 score
  };
  
  // Metadata
  version: string; // NeuroBiber version
  processingTime: number; // in milliseconds
  createdAt: Date;
  updatedAt: Date;
}

const NeuroBiberReportSchema = new Schema({
  roomId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  username: { type: String, required: true },
  opponentId: { type: String, required: true },
  opponentUsername: { type: String, required: true },
  
  session: {
    topic: { type: String, required: true },
    topicCategory: { type: String, required: true },
    duration: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    mode: { type: String, enum: ['classic', 'challenge'], default: 'classic' }
  },
  
  userMessages: [{
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    position: { type: Number }
  }],
  
  conversationContext: { type: String },
  
  features: {
    pronouns: {
      first_person: { type: Number, default: 0 },
      second_person: { type: Number, default: 0 },
      third_person: { type: Number, default: 0 }
    },
    verb_forms: {
      past_tense: { type: Number, default: 0 },
      present_tense: { type: Number, default: 0 },
      modal: { type: Number, default: 0 },
      infinitive: { type: Number, default: 0 }
    },
    passive_voice: {
      passive: { type: Number, default: 0 },
      agentless_passive: { type: Number, default: 0 }
    },
    subordination: {
      that_clause: { type: Number, default: 0 },
      wh_clause: { type: Number, default: 0 },
      infinitive: { type: Number, default: 0 },
      gerund: { type: Number, default: 0 }
    },
    stance_markers: {
      hedges: { type: Number, default: 0 },
      emphatics: { type: Number, default: 0 },
      possibility_modals: { type: Number, default: 0 },
      certainty: { type: Number, default: 0 }
    },
    discourse_markers: {
      coordination: { type: Number, default: 0 },
      sentence_connectors: { type: Number, default: 0 },
      adverbials: { type: Number, default: 0 }
    },
    nominalization: {
      nouns: { type: Number, default: 0 },
      nominalized_verbs: { type: Number, default: 0 }
    },
    lexical: {
      vocabulary_richness: { type: Number, default: 0 },
      lexical_density: { type: Number, default: 0 },
      average_word_length: { type: Number, default: 0 }
    },
    raw_features: { type: Schema.Types.Mixed, default: {} }
  },

  opponentMessages: [{
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    position: { type: Number }
  }],
  
  opponentSummary: {
    dominant_style: { 
      type: String, 
      enum: ['persuasive', 'exploratory', 'collaborative', 'defensive'],
    },
    style_confidence: { type: Number, default: 0 },
    emotional_tone: { type: String, default: 'neutral' },
    key_strengths: [{ type: String }],
    key_improvements: [{ type: String }],
    communication_effectiveness: { type: Number, default: 0 }
  },
  
  opponentFeatures: {
    pronouns: {
      first_person: { type: Number, default: 0 },
      second_person: { type: Number, default: 0 },
      third_person: { type: Number, default: 0 }
    },
    lexical: {
      vocabulary_richness: { type: Number, default: 0 },
      lexical_density: { type: Number, default: 0 },
      average_word_length: { type: Number, default: 0 }
    }
  },
  
  summary: {
    dominant_style: { 
      type: String, 
      enum: ['persuasive', 'exploratory', 'collaborative', 'defensive'],
      required: true 
    },
    style_confidence: { type: Number, default: 0 },
    emotional_tone: { 
      type: String, 
      enum: ['confident', 'cautious', 'neutral', 'assertive'],
      default: 'neutral' 
    },
    key_strengths: [{ type: String }],
    key_improvements: [{ type: String }],
    communication_effectiveness: { type: Number, default: 0 }
  },
  
  version: { type: String, default: '0.1.0' },
  processingTime: { type: Number },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes for efficient querying
NeuroBiberReportSchema.index({ userId: 1, createdAt: -1 });
NeuroBiberReportSchema.index({ userId: 1, 'session.mode': 1 });
NeuroBiberReportSchema.index({ roomId: 1, userId: 1 });
NeuroBiberReportSchema.index({ 'session.date': 1 });

export default mongoose.model<INeuroBiberReport>('NeuroBiberReport', NeuroBiberReportSchema);