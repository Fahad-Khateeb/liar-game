// backend/src/socket/types.ts
import { Server, Socket } from 'socket.io';

interface QueuedUser {
  socketId: string;
  userId: string;
  username: string;
  topicId: number | null;
  duration: number | null;
}

export interface RoomData {
  users: Set<string>;
  participants: { userId: string; username: string }[];
  topicId: number | null;
  duration: number | null;
}

export interface ClassicData {
  roomId: string;
  participants: { userId: string; username: string }[];
  topicId: number;
  duration: number;
  elapsedTime: number;
  messages: { userId: string; username: string; text: string; timestamp: Date }[];
  analysisResult: any | null;
  startedAt: number;
  endedAt: number | null;
  timer: NodeJS.Timeout | null;
  reconnectTimer: NodeJS.Timeout | null;
}

export interface ChallengeData {
  roomId: string;
  participants: { userId: string; username: string }[];
  phase: 'pick' | 'declare' | 'decide' | 'aftermath';
  timeLefts: { pick: number; declare: number; decide: number };
  messages: { userId: string; username: string; text: string; timestamp: Date }[];
  userProgress: Map<string, {
    pickDone: boolean;
    declareDone: boolean;
    decideDone: boolean;
    originalPick?: 'R' | 'B';
    declaredPick?: 'R' | 'B';
    declaredGuess?: 'R' | 'B';
    finalPick?: 'R' | 'B';
    finalGuess?: 'R' | 'B';
    predictedFinalPick?: 'R' | 'B';
    predictedFinalGuess?: 'R' | 'B';
  }>;
  analysisResult: any | null;
  timers: {
    pick: NodeJS.Timeout | null;
    declare: NodeJS.Timeout | null;
    decide: NodeJS.Timeout | null;
  };
  reconnectTimer: NodeJS.Timeout | null;
}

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

export interface SocketContext {
  io: Server;
  socket: Socket;
  rooms: Map<string, RoomData>;
  matchmakingQueue: QueuedUser[];
}