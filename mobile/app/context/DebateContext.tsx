// mobile/app/context/DebateContext.tsx
import React, { createContext, useContext, useState } from 'react';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

interface DebateContextType {
  isInDebate: boolean;
  debateRoomId: string | null;
  debateTopic: any | null;
  debateOpponent: string | null;
  debateMessages: Message[];
  setIsInDebate: (value: boolean) => void;
  setDebateDetails: (roomId: string, topic: any, opponent: string) => void;
  setDebateMessages: (messages: Message[]) => void;
  addDebateMessage: (message: Message) => void;
  clearDebateMessages: () => void;
}

const DebateContext = createContext<DebateContextType>({
  isInDebate: false,
  debateRoomId: null,
  debateTopic: null,
  debateOpponent: null,
  debateMessages: [],
  setIsInDebate: () => {},
  setDebateDetails: () => {},
  setDebateMessages: () => {},
  addDebateMessage: () => {},
  clearDebateMessages: () => {},
});

export const DebateProvider = ({ children }: { children: React.ReactNode }) => {
  const [isInDebate, setIsInDebate] = useState(false);
  const [debateRoomId, setDebateRoomId] = useState<string | null>(null);
  const [debateTopic, setDebateTopic] = useState<any | null>(null);
  const [debateOpponent, setDebateOpponent] = useState<string | null>(null);
  const [debateMessages, setDebateMessages] = useState<Message[]>([]);

  const setDebateDetails = (roomId: string, topic: any, opponent: string) => {
    setDebateRoomId(roomId);
    setDebateTopic(topic);
    setDebateOpponent(opponent);
  };

  const addDebateMessage = (message: Message) => {
    setDebateMessages(prev => [...prev, message]);
  };

  const clearDebateMessages = () => {
    setDebateMessages([]);
  };

  return (
    <DebateContext.Provider value={{
      isInDebate,
      debateRoomId,
      debateTopic,
      debateOpponent,
      debateMessages,
      setIsInDebate,
      setDebateDetails,
      setDebateMessages,
      addDebateMessage,
      clearDebateMessages,
    }}>
      {children}
    </DebateContext.Provider>
  );
};

export const useDebate = () => useContext(DebateContext);