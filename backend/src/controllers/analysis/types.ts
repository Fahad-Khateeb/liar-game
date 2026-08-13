// backend/src/controllers/analysis/types.ts

export interface NeuroBiberFeature {
    [key: string]: number | NeuroBiberFeature;
}

export interface NeuroBiberResults {
    features: NeuroBiberFeature;
    message_count: number;
}

export interface NeuroBiberResponse {
    status: 'completed' | 'failed' | 'error';
    results?: NeuroBiberResults;
    message?: string;
    error?: string;
}

export interface FeatureCategory {
    [key: string]: number;
}

export interface FeatureMap {
    pronouns: FeatureCategory;
    verb_forms: FeatureCategory;
    passive_voice: FeatureCategory;
    subordination: FeatureCategory;
    stance_markers: FeatureCategory;
    discourse_markers: FeatureCategory;
    nominalization: FeatureCategory;
    lexical: FeatureCategory;
    other: FeatureCategory;
    social_digital: FeatureCategory;
    raw_features: { [key: string]: number };
}

export interface AverageFeatures {
    firstPersonPronoun: number;
    secondPersonPronoun: number;
    thirdPersonPronoun: number;
    hedges: number;
    emphatics: number;
    certainty: number;
    conditionals: number;
}

export interface Trends {
    dates: Date[];
    messageCounts: number[];
}

export interface SegmentationData {
    conversations: number;
}

export interface Segmentation {
    early: SegmentationData;
    mid: SegmentationData;
    late: SegmentationData;
}

export interface ResearchData {
    totalAnalyzedConversations: number;
}

export interface Achievement {
    type: string;
    tier: 'bronze' | 'silver' | 'gold' | 'platinum';
    earnedAt: Date;
    description: string;
    icon: string;
}

export interface ReportMessage {
    text: string;
    timestamp: Date;
    position: number;
}

export interface AnalysisReport {
    roomId: string;
    userId: string;
    username: string;
    opponentId: string;
    opponentUsername: string;
    session: {
        topic: string;
        topicCategory: string;
        duration: number;
        date: Date;
        mode: 'classic' | 'challenge';
    };
    userMessages: ReportMessage[];
    opponentMessages: ReportMessage[];
    conversationContext: string;
    features: FeatureMap;
    opponentFeatures?: FeatureMap;
    processingTime: number;
    createdAt: Date;
    updatedAt: Date;
}

// Critical: MNLI entailment scores (per user)
export interface CriticalThinkingData {
    entailment_score: number;
    contradiction_score: number;
    neutral_score: number;
    analysis_time?: number;
}

// Social: DistilRoBERTa emotion (per user)
export interface EmotionPerMessage {
    text: string;
    char_count: number;
    emotions: Record<string, number>;
    dominant_emotion: string;
    dominant_score: number;
}

export interface EmotionAggregate {
    emotions: Record<string, number>;
    dominant_emotion: string;
    dominant_score: number;
}

export interface SocialEmotionalData {
    per_message: EmotionPerMessage[];
    count: number;
    average: EmotionAggregate;
    weighted_average: EmotionAggregate;
}

export interface CombinedAnalysis {
    linguistic: any;
    critical: {
        user: CriticalThinkingData;
        opponent: CriticalThinkingData;
    };
    social: {
        user: SocialEmotionalData;
        opponent: SocialEmotionalData;
    };
    combined_summary: string;
}

export interface UserStats {
    userId: string;
    username: string;
    totalConversations: number;
    totalMessages: number;
    averageMessagesPerConversation: number;
    averageWordsPerMessage: number;
    completionRate: number;
    averageFeatures: AverageFeatures;
    trends: Trends;
    segmentation: Segmentation;
    researchData: ResearchData;
    achievements: Achievement[];
    createdAt: Date;
    updatedAt: Date;
}

export type SegmentType = 'early' | 'mid' | 'late';
export type ModeType = 'classic' | 'challenge';
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type FeatureMapper = (neuroData: any) => FeatureMap;
export type StatisticsUpdater = (stats: any, report: any, ...args: any[]) => void;
export type AchievementChecker = (stats: any, report: any) => void;