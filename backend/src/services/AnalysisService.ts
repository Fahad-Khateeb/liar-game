// backend/src/services/AnalysisService.ts
import axios from 'axios';
import { CONSTANTS } from '../controllers/analysis/constants';

const ANALYSIS_SERVICE_URL = CONSTANTS.ANALYSIS_SERVICE_URL;

export interface AnalysisResult {
  linguistic: {
    user: {
      features: any;
      summary: any;
      message_count: number;
    };
    opponent: {
      features: any;
      summary: any;
      message_count: number;
    };
  };
  critical: {
    user: {
      entailment_score: number;
      contradiction_score: number;
      neutral_score: number;
      analysis_time?: number;
    };
    opponent: {
      entailment_score: number;
      contradiction_score: number;
      neutral_score: number;
      analysis_time?: number;
    };
  };
  social: {
    user: {
      per_message: Array<{
        text: string;
        char_count: number;
        emotions: Record<string, number>;
        dominant_emotion: string;
        dominant_score: number;
      }>;
      count: number;
      average: {
        emotions: Record<string, number>;
        dominant_emotion: string;
        dominant_score: number;
      };
      weighted_average: {
        emotions: Record<string, number>;
        dominant_emotion: string;
        dominant_score: number;
      };
    };
    opponent: {
      per_message: Array<{
        text: string;
        char_count: number;
        emotions: Record<string, number>;
        dominant_emotion: string;
        dominant_score: number;
      }>;
      count: number;
      average: {
        emotions: Record<string, number>;
        dominant_emotion: string;
        dominant_score: number;
      };
      weighted_average: {
        emotions: Record<string, number>;
        dominant_emotion: string;
        dominant_score: number;
      };
    };
  };
  combined_summary: string;
}

export class AnalysisService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = ANALYSIS_SERVICE_URL;
  }

  async analyze(messages: any[], topic?: string): Promise<AnalysisResult> {
    try {
      console.log(`🔍 Calling analysis service at ${this.baseUrl}/analyze`);
      
      const response = await axios.post(`${this.baseUrl}/analyze`, {
        messages: messages.map((m: any) => ({ 
          text: m.text,
          sender: m.sender || 'user'
        })),
        topic: topic ? { title: topic } : undefined
      }, {
        timeout: CONSTANTS.TIMEOUT
      });

      if (response.data.status !== 'completed') {
        throw new Error('Analysis service returned error status');
      }

      return response.data.results;
    } catch (error) {
      console.error('❌ Analysis service error:', error);
      throw error;
    }
  }

  async health(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/health`);
      return response.data.status === 'ok';
    } catch {
      return false;
    }
  }
}

export const analysisService = new AnalysisService();