// backend/src/utils/systemMessages.ts

import { ChallengeData } from '../socket/types';
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 10)}-${Math.random().toString(36).substring(2, 6)}`;
};

// ✅ Helper to create system message and push to room.messages

export const createAndStoreSystemMessage = (
  roomId: string,
  text: string,
  io: any,
  challengeRooms: Map<string, ChallengeData>
) => {
  const challenge = challengeRooms.get(roomId);
  if (!challenge) return;

  const message = {
    userId: 'system',
    username: 'System',
    text,
    timestamp: new Date(),
  };

  challenge.messages.push(message);
  io.to(roomId).emit('systemMessage', message);
};

// Keep the existing helpers for building messages
export const SystemMessages = {
  declare: (username: string, pick: string) => ({
    id: `declare-${generateId()}`,
    text: `${username} declared they originally picked: ${pick}`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
  
  declareGuess: (username: string, target: string, guess: string) => ({
    id: `declare-guess-${generateId()}`,
    text: `${username} believes ${target} actually picked: ${guess}`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
  
  decisionsLocked: (username: string) => ({
    id: `decisions-locked-${generateId()}`,
    text: `${username} locked their decisions`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
  
  allDeclared: () => ({
    id: `all-declared-${generateId()}`,
    text: 'Both users finished declaring, proceeding to Decide Phase...',
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
  
  bothDecisionsLocked: () => ({
    id: `both-decisions-locked-${generateId()}`,
    text: 'Both users have locked their decisions, proceeding to Aftermath Phase...',
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
  
  phaseTransition: (phase: string) => ({
    id: `phase-${generateId()}`,
    text: `📌 ${phase.toUpperCase()} PHASE`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
  
  opponentDisconnected: (username: string) => ({
    id: `disconnect-${generateId()}`,
    text: `${username} has disconnected. They have 15 minutes to reconnect.`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),

  opponentReconnected: (username: string) => ({
    id: `reconnect-${generateId()}`,
    text: `${username} has reconnected.`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),

  opponentReconnectTimeout: (username: string) => ({
    id: `timeout-${generateId()}`,
    text: `${username} did not reconnect in time. The session has ended.`,
    userId: 'system',
    username: '',
    timestamp: new Date()
  }),
};