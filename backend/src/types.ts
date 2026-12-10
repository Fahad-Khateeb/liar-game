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
  timers: {
    pick: NodeJS.Timeout | null;
    declare: NodeJS.Timeout | null;
    decide: NodeJS.Timeout | null;
  };
  reconnectTimer: NodeJS.Timeout | null;
}

export interface SocketContext {
  io: Server;
  socket: Socket;
  rooms: Map<string, RoomData>;
  matchmakingQueue: QueuedUser[];
}