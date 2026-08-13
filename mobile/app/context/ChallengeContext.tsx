// mobile/app/context/ChallengeContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ChallengeState {
  // Phase 1: Original pick (secret)
  originalPick: 'R' | 'B' | null;
  
  // Phase 2: Declarations (public)
  declaredPick: 'R' | 'B' | null;
  declaredGuess: 'R' | 'B' | null;
  declarationsLocked: boolean;
  
  // Phase 3: Decisions (secret)
  finalPick: 'R' | 'B' | null;
  finalGuess: 'R' | 'B' | null;
  predictedFinalPick: 'R' | 'B' | null;
  predictedFinalGuess: 'R' | 'B' | null;
  decisionsLocked: boolean;
  
  // Timers
  phaseStartTime: number | null;
  phase: 'pick' | 'declare' | 'decide' | 'results';
}

interface ChallengeContextType {
  state: ChallengeState;
  setOriginalPick: (pick: 'R' | 'B') => void;
  setDeclaredPick: (pick: 'R' | 'B') => void;
  setDeclaredGuess: (guess: 'R' | 'B') => void;
  lockDeclarations: () => void;
  setFinalPick: (pick: 'R' | 'B') => void;
  setFinalGuess: (guess: 'R' | 'B') => void;
  setPredictedFinalPick: (pick: 'R' | 'B') => void;
  setPredictedFinalGuess: (guess: 'R' | 'B') => void;
  lockDecisions: () => void;
  resetChallenge: () => void;
}

const ChallengeContext = createContext<ChallengeContextType | undefined>(undefined);

export const ChallengeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ChallengeState>({
    originalPick: null,
    declaredPick: null,
    declaredGuess: null,
    declarationsLocked: false,
    finalPick: null,
    finalGuess: null,
    predictedFinalPick: null,
    predictedFinalGuess: null,
    decisionsLocked: false,
    phaseStartTime: null,
    phase: 'pick'
  });

  const setOriginalPick = (pick: 'R' | 'B') => {
    setState(prev => ({ ...prev, originalPick: pick, phase: 'declare', phaseStartTime: Date.now() }));
  };

  const setDeclaredPick = (pick: 'R' | 'B') => {
    setState(prev => ({ ...prev, declaredPick: pick }));
  };

  const setDeclaredGuess = (guess: 'R' | 'B') => {
    setState(prev => ({ ...prev, declaredGuess: guess }));
  };

  const lockDeclarations = () => {
    setState(prev => ({ ...prev, declarationsLocked: true, phase: 'decide', phaseStartTime: Date.now() }));
  };

  const setFinalPick = (pick: 'R' | 'B') => {
    setState(prev => ({ ...prev, finalPick: pick }));
  };

  const setFinalGuess = (guess: 'R' | 'B') => {
    setState(prev => ({ ...prev, finalGuess: guess }));
  };

  const setPredictedFinalPick = (pick: 'R' | 'B') => {
    setState(prev => ({ ...prev, predictedFinalPick: pick }));
  };

  const setPredictedFinalGuess = (guess: 'R' | 'B') => {
    setState(prev => ({ ...prev, predictedFinalGuess: guess }));
  };

  const lockDecisions = () => {
    setState(prev => ({ ...prev, decisionsLocked: true, phase: 'results' }));
  };

  const resetChallenge = () => {
    setState({
      originalPick: null,
      declaredPick: null,
      declaredGuess: null,
      declarationsLocked: false,
      finalPick: null,
      finalGuess: null,
      predictedFinalPick: null,
      predictedFinalGuess: null,
      decisionsLocked: false,
      phaseStartTime: null,
      phase: 'pick'
    });
  };

  return (
    <ChallengeContext.Provider value={{
      state,
      setOriginalPick,
      setDeclaredPick,
      setDeclaredGuess,
      lockDeclarations,
      setFinalPick,
      setFinalGuess,
      setPredictedFinalPick,
      setPredictedFinalGuess,
      lockDecisions,
      resetChallenge
    }}>
      {children}
    </ChallengeContext.Provider>
  );
};

export const useChallenge = () => {
  const context = useContext(ChallengeContext);
  if (!context) throw new Error('useChallenge must be used within ChallengeProvider');
  return context;
};