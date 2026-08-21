// mobile/app/context/ConversationContext.tsx
import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

interface ConversationContextType {
  isInConversation: boolean;
  conversationMode: 'classic' | 'challenge' | null;
  conversationRoomId: string | null;
  conversationTopic: any | null;
  opponent: string;
  conversationMessages: Message[];
  setIsInConversation: (value: boolean) => void;
  setConversationDetails: (roomId: string, topic: any, opponent: string, mode?: 'classic' | 'challenge') => void;
  setConversationMessages: (messages: Message[]) => void;
  addConversationMessage: (message: Message) => void;
  clearConversationMessages: () => void;
}

const ConversationContext = createContext<ConversationContextType>({
  isInConversation: false,
  conversationMode: null,
  conversationRoomId: null,
  conversationTopic: null,
  opponent: 'unknown',
  conversationMessages: [],
  setIsInConversation: () => {},
  setConversationDetails: () => {},
  setConversationMessages: () => {},
  addConversationMessage: () => {},
  clearConversationMessages: () => {},
});

export const ConversationProvider = ({ children }: { children: React.ReactNode }) => {
  const [isInConversation, setIsInConversation] = useState(false);
  const [conversationMode, setConversationMode] = useState<'classic' | 'challenge' | null>(null);
  const [conversationRoomId, setConversationRoomId] = useState<string | null>(null);
  const [conversationTopic, setConversationTopic] = useState<any | null>(null);
  const [opponent, setOpponent] = useState<string >('unknown');
  const [conversationMessages, setConversationMessages] = useState<Message[]>([]);

  const setConversationDetails = (roomId: string, topic: any, opponent: string, mode: 'classic' | 'challenge' = 'classic') => {
    setConversationRoomId(roomId);
    setConversationTopic(topic);
    setOpponent(opponent);
    setConversationMode(mode);
  };

  const addConversationMessage = (message: Message) => {
    setConversationMessages(prev => [...prev, message]);
  };

  const clearConversationMessages = () => {
    setConversationMessages([]);
  };

  return (
    <ConversationContext.Provider value={{
      isInConversation,
      conversationMode,
      conversationRoomId,
      conversationTopic,
      opponent,
      conversationMessages,
      setIsInConversation,
      setConversationDetails,
      setConversationMessages,
      addConversationMessage,
      clearConversationMessages,
    }}>
      {children}
    </ConversationContext.Provider>
  );
};

export const useConversation = () => useContext(ConversationContext);