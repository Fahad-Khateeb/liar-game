// mobile/app/context/ConversationContext.tsx
import React, { createContext, useContext, useState } from 'react';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

interface ConversationContextType {
  isInConversation: boolean;
  conversationRoomId: string | null;
  conversationTopic: any | null;
  conversationOpponent: string | null;
  conversationMessages: Message[];
  setIsInConversation: (value: boolean) => void;
  setConversationDetails: (roomId: string, topic: any, opponent: string) => void;
  setConversationMessages: (messages: Message[]) => void;
  addConversationMessage: (message: Message) => void;
  clearConversationMessages: () => void;
}

const ConversationContext = createContext<ConversationContextType>({
  isInConversation: false,
  conversationRoomId: null,
  conversationTopic: null,
  conversationOpponent: null,
  conversationMessages: [],
  setIsInConversation: () => {},
  setConversationDetails: () => {},
  setConversationMessages: () => {},
  addConversationMessage: () => {},
  clearConversationMessages: () => {},
});

export const ConversationProvider = ({ children }: { children: React.ReactNode }) => {
  const [isInConversation, setIsInConversation] = useState(false);
  const [conversationRoomId, setConversationRoomId] = useState<string | null>(null);
  const [conversationTopic, setConversationTopic] = useState<any | null>(null);
  const [conversationOpponent, setConversationOpponent] = useState<string | null>(null);
  const [conversationMessages, setConversationMessages] = useState<Message[]>([]);

  const setConversationDetails = (roomId: string, topic: any, opponent: string) => {
    setConversationRoomId(roomId);
    setConversationTopic(topic);
    setConversationOpponent(opponent);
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
      conversationRoomId,
      conversationTopic,
      conversationOpponent,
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