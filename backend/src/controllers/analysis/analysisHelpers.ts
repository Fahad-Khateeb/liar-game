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

 // Validate analysis request
export const validateAnalysisRequest = (messages: any[], userId?: string): void => {
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    throw new Error('Messages are required');
  }
  if (!userId) {
    throw new Error('User not authenticated');
  }
};