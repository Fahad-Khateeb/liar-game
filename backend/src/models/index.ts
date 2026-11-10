// backend/src/models/index.ts
export { User } from './User';
export { Post } from './Post';
export { Config } from './Config'

// Export types for reuse
export type { 
    LinguisticFeatures, LinguisticSummary,
    CriticalThinkingData, 
    SocialEmotionalData, EmotionPerMessage, EmotionAggregate 
} from './Analysis';