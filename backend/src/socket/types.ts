// backend/src/socket/types.ts
import { Server, Socket } from 'socket.io';

export interface QueuedUser {
  userId: string;
  username: string;
  topicId: string | null;
  topicTitle: string | null;
  duration: number | null;
  socketId: string;
  mode?: 'classic' | 'challenge';
}

export interface RoomData {
  reconnectTimer?: NodeJS.Timeout;
  users: Set<string>;
  participants: { userId: string; username: string }[];
  messages: any[];
  topic: { id: string; title: string; duration: number; category: string };
  timer: NodeJS.Timeout | null;
  timeLeft: number;
  mode?: 'classic' | 'challenge';
  phase: 'pick' | 'declare' | 'decide' | 'aftermath';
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
  timeLefts: {
    pick: number;
    declare: number;
    decide: number;
  };
}

export interface SocketContext {
  io: Server;
  socket: Socket;
  rooms: Map<string, RoomData>;
  matchmakingQueue: QueuedUser[];
}