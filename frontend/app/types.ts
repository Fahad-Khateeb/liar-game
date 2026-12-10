// frontend/app/types.ts

// ========= Auth Context =======
export interface User {
  id: string;
  username: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  setNavigationReady: () => void;
}

// ========= Shared ==========
export interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

export interface Props {
  roomId: string;
  userId: string;
  username: string;
  socket: any;
  styles: any;
}

export interface ChatViewHandle {
  getMessages: () => Message[];
  setMessages: (msgs: Message[]) => void;
}

// ======== Ribbon =========
export type Ribbon = {
  roomId: string;
  userId: string;
  username: string;
  opponentId: string;
  opponent: string;
  topicId?: number;
  duration?: number;
};

// ======== Classic =========

export interface Topic {
  id: number;
  title: string;
  category: string;
}

// ========= Challenge ==========
export type Option = 'R' | 'B';
type TimedChallengePhase = 'pick' | 'declare' | 'decide';
type ChallengePhase = TimedChallengePhase | 'aftermath';


export interface ChallengeState {
  phase: ChallengePhase;
  timeLefts: Record<TimedChallengePhase, number>;
  user: {
    originalPick: Option | null;
    pickDone: boolean;
    declaredPick: Option | null;
    declaredGuess: Option | null;
    declareDone: boolean;
    finalPick: Option | null;
    finalGuess: Option | null;
    predictedFinalPick: Option | null;
    predictedFinalGuess: Option | null;
    decideDone: boolean;
  };
  opponent: {
    originalPick: Option | null;
    pickDone: boolean;
    declaredPick: Option | null;
    declaredGuess: Option | null;
    declareDone: boolean;
    finalPick: Option | null;
    finalGuess: Option | null;
    predictedFinalPick: Option | null;
    predictedFinalGuess: Option | null;
    decideDone: boolean;
  };
  report: any | null;
}

export const CHALLENGE_DURATIONS = {
  pick: 60,
  declare: 300,
  decide: 1800
};

// ========= Forum Post ============

export interface Comment {
  _id: string;
  userId: string;
  username: string;
  content: string;
  upvotes: number;
  downvotes: number;
  children?: Comment[];
  createdAt: number;
  editedAt?: number;
  status?: number;
  userVote?: 'up' | 'down' | null;
  parentCommentId: string | null;
}

export interface ForumPost {
  roomId: string;
  title: string;
  content: string;
  type: number;
  author: { userId: string; username: string };
  votes: [number, number];
  comments: Comment[];
  createdAt: number;
  editedAt?: number;
  editedCount?: number;
  userVote?: 'up' | 'down' | null;
  log: [
    number,                                          // 0: topicId
    number,                                          // 1: duration
    { userId: string; username: string }[],          // 2: participants
    [string, string, string, number][]   // 3: messages (raw or parsed)
  ] | null;
  topicData: { title: string, category: string }
}

// ========= History =========

export interface Conversation {
  roomId: string;
  participants: { userId: string; username: string }[];
  messages: any[];
  topic?: { id: number; title: string; category: string };
  challengeData?: any;
  endedAt: number;
  elapsedTime: number;
  report: any;
  exportStatus: 'pending' | 'approved' | 'rejected' | null;
  requestedAt: number | null;
}