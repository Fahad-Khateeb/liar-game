// backend/src/controllers/analysis/analysisHelpers.ts
import { ReportMessage } from './types';

 // Safely get nested feature value from NeuroBiber response
export const getNestedFeature = (obj: any, path: string): number => {
    const parts = path.split('.');
    let current = obj;
    for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
            current = current[part];
        } else {
            return 0;
        }
    }
    return typeof current === 'number' ? current : 0;
};

 // Extract user messages from request
export const extractMessages = (messages: any[], userId: string) => {
    const userMessages = messages.filter((m: any) => m.senderId === userId || m.sender === 'user');
    const opponentMessages = messages.filter((m: any) => m.senderId !== userId && m.sender !== 'user');
    return { userMessages, opponentMessages };
};

 // Create conversation context from messages
export const createConversationContext = (messages: any[]): string => {
    return messages
        .map((m: any) => `${m.sender === 'user' ? 'You' : 'Opponent'}: ${m.text}`)
        .join('\n');
};

 // Calculate message statistics
export const calculateMessageStats = (messages: ReportMessage[]) => {
    const totalWords = messages.reduce((sum: number, msg: ReportMessage) => {
        return sum + (msg.text?.split(/\s+/).length || 0);
    }, 0);
    return {
        totalWords,
        averageWords: messages.length > 0 ? totalWords / messages.length : 0
    };
};

 // Validate analysis request
export const validateAnalysisRequest = (messages: any[], userId?: string): void => {
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        throw new Error('Messages are required');
    }
    if (!userId) {
        throw new Error('User not authenticated');
    }
};