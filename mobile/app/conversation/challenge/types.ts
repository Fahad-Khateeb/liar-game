// mobile/app/challenge/types.ts
import { Phase } from '../shared';
import { ChallengeOption } from './config';

// ============ Phase Data (accumulates) ============
export interface PickData {
  originalPick: ChallengeOption | null;
}

export interface DeclareData extends PickData {
  declaredPick: ChallengeOption | null;
  declaredGuess: ChallengeOption | null;
}

export interface DecideData extends DeclareData {
  finalPick: ChallengeOption | null;
  finalGuess: ChallengeOption | null;
  predictedFinalPick: ChallengeOption | null;
  predictedFinalGuess: ChallengeOption | null;
}

export interface AftermathData extends DecideData {
  opponentOriginalPick: ChallengeOption | null;
  opponentDeclaredPick: ChallengeOption | null;
  opponentDeclaredGuess: ChallengeOption | null;
  opponentFinalPick: ChallengeOption | null;
  opponentFinalGuess: ChallengeOption | null;
  opponentPredictedFinalPick: ChallengeOption | null;
  opponentPredictedFinalGuess: ChallengeOption | null;
}

// ============ Full State ============
export interface ChallengeState {
  // Accumulated data
  data: AftermathData;
  
  // Current phase
  phase: Phase;
  
  // Timers
  timers: {
    pick: { started: boolean; timeLeft: number };
    declare: { started: boolean; timeLeft: number };
    decide: { started: boolean; timeLeft: number };
  };
  
  // User progress
  progress: {
    pickDone: boolean;
    declareDone: boolean;
    decideDone: boolean;
  };
  
  // Opponent progress (visible to user)
  opponent: {
    pickDone: boolean;
    declareDone: boolean;
    decideDone: boolean;
    declaredPick: ChallengeOption | null;
    declaredGuess: ChallengeOption | null;
  };
  
  // UI flags
  ui: {
    showResults: boolean;
    showPickModal: boolean;
    showDeclareModal: boolean;
    showDecideModal: boolean;
  };
}

export const initialChallengeState: ChallengeState = {
  data: {
    originalPick: null,
    declaredPick: null,
    declaredGuess: null,
    finalPick: null,
    finalGuess: null,
    predictedFinalPick: null,
    predictedFinalGuess: null,
    opponentOriginalPick: null,
    opponentDeclaredPick: null,
    opponentDeclaredGuess: null,
    opponentFinalPick: null,
    opponentFinalGuess: null,
    opponentPredictedFinalPick: null,
    opponentPredictedFinalGuess: null,
  },
  phase: 'pick',
  timers: {
    pick: { started: false, timeLeft: 0 },
    declare: { started: false, timeLeft: 0 },
    decide: { started: false, timeLeft: 0 },
  },
  progress: {
    pickDone: false,
    declareDone: false,
    decideDone: false,
  },
  opponent: {
    pickDone: false,
    declareDone: false,
    decideDone: false,
    declaredPick: null,
    declaredGuess: null,
  },
  ui: {
    showResults: false,
    showPickModal: false,
    showDeclareModal: false,
    showDecideModal: false,
  },
};

// ============ Timer ============
export interface TimerState {
  timeLeft: number;
  isRunning: boolean;
  phase: Phase;
}