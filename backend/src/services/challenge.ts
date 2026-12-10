import { RoomData, ChallengeData } from "../types";
import { createAndStoreSystemMessage } from "./systemMessages";

export const challengeRooms = new Map<string, ChallengeData>();

// ============ HELPERS ============
export const getUserState = (challenge: ChallengeData, userId: string) => {
  const progress = challenge.userProgress.get(userId);
  const opponent = challenge.participants.find(p => p.userId !== userId);
  const oppProgress = opponent ? challenge.userProgress.get(opponent.userId) : null;
  
  return {
    phase: challenge.phase,
    timeLefts: challenge.timeLefts,
    timeLeft: challenge.phase === 'aftermath' ? 0 : (challenge.timeLefts[challenge.phase as 'pick' | 'declare' | 'decide'] || 0),
    messages: challenge.messages,
    user: {
      originalPick: progress?.originalPick || null,
      pickDone: progress?.pickDone || false,
      declaredPick: progress?.declaredPick || null,
      declaredGuess: progress?.declaredGuess || null,
      declareDone: progress?.declareDone || false,
      finalPick: progress?.finalPick || null,
      finalGuess: progress?.finalGuess || null,
      predictedFinalPick: progress?.predictedFinalPick || null,
      predictedFinalGuess: progress?.predictedFinalGuess || null,
      decideDone: progress?.decideDone || false,
    },
    opponent: {
      originalPick: oppProgress?.originalPick || null,
      pickDone: oppProgress?.pickDone || false,
      declaredPick: oppProgress?.declaredPick || null,
      declaredGuess: oppProgress?.declaredGuess || null,
      declareDone: oppProgress?.declareDone || false,
      finalPick: oppProgress?.finalPick || null,
      finalGuess: oppProgress?.finalGuess || null,
      predictedFinalPick: oppProgress?.predictedFinalPick || null,
      predictedFinalGuess: oppProgress?.predictedFinalGuess || null,
      decideDone: oppProgress?.decideDone || false,
    }
  };
};

export const checkAllDone = (challenge: ChallengeData, key: 'pickDone' | 'declareDone' | 'decideDone') => {
  for (const p of challenge.participants) {
    const prog = challenge.userProgress.get(p.userId);
    if (!prog || !prog[key]) return false;
  }
  return true;
};
export const startTimer = (io: any, rooms: Map<string, RoomData>, roomId: string, phase: 'pick' | 'declare' | 'decide', duration: number) => {
  const challenge = challengeRooms.get(roomId);
  if (!challenge || challenge.phase !== phase || challenge.timers[phase]) return;

  io.to(roomId).emit('challengePhaseTransition', { phase, timeLeft: duration, reason: 'timerStart' });

  const halfMark = Math.floor(duration / 2);
  let halfEmitted = false;

  challenge.timers[phase] = setInterval(() => {
    const current = challengeRooms.get(roomId);
    if (!current || current.phase !== phase) { clearTimer(current ?? challenge, phase); return; }

    current.timeLefts[phase]--;

    if (!halfEmitted && current.timeLefts[phase] === halfMark) {
      halfEmitted = true;
      io.to(roomId).emit('challengeTimerSync', { phase, timeLeft: current.timeLefts[phase] });
    }

    if (current.timeLefts[phase] <= 0) {
      clearTimer(current, phase);
      const msg = phase === 'pick' ? 'picks' : phase === 'declare' ? 'declarations' : 'decisions';
      createAndStoreSystemMessage(roomId, `⏰ Timer expired - ${msg} were not completed in time. Session cancelled.`, io, challengeRooms);
      endChallenge(io, rooms, roomId, challengeRooms);
    }
  }, 1000);
};

export const clearTimer = (challenge: ChallengeData, phase: 'pick' | 'declare' | 'decide') => {
  if (challenge.timers[phase]) {
    clearInterval(challenge.timers[phase]!);
    challenge.timers[phase] = null;
  }
};

export const broadcastState = (io: any, roomId: string, userId?: string) => {
  const challenge = challengeRooms.get(roomId);
  if (!challenge) return;

  if (userId) {
    const state = getUserState(challenge, userId);
    io.to(`user_${userId}`).emit('challengeStateSync', { roomId, ...state });
  } else {
    for (const p of challenge.participants) {
      const state = getUserState(challenge, p.userId);
      io.to(`user_${p.userId}`).emit('challengeStateSync', { roomId, ...state });
    }
  }
};
// ============ END CHALLENGE ============
export function endChallenge(io: any, rooms: Map<string, RoomData>, roomId: string, challengeRooms: Map<string, ChallengeData>) {
  const challenge = challengeRooms.get(roomId);
  if (!challenge) return;

  const shouldSave = challenge.phase === 'aftermath';

  io.to(roomId).emit('challengeEnded', {
    roomId,
    reason: shouldSave ? 'completed' : 'cancelled',
    data: {
      roomId: challenge.roomId,
      participants: challenge.participants,
      phase: challenge.phase,
      timeLefts: challenge.timeLefts,
      messages: challenge.messages,
      userProgress: Object.fromEntries(challenge.userProgress)
    }
  });

  for (const participant of challenge.participants) {
    io.to(`user_${participant.userId}`).emit('syncState', { active: false });
  }

  Object.values(challenge.timers).forEach(t => { if (t) clearInterval(t); });
  if (challenge.reconnectTimer) clearTimeout(challenge.reconnectTimer);

  const socketRoom = io.sockets.adapter.rooms.get(roomId);
  if (socketRoom) {
    for (const sid of socketRoom) {
      io.sockets.sockets.get(sid)?.leave(roomId);
    }
  }

  rooms.delete(roomId);
  challengeRooms.delete(roomId);
  console.log(`🏁 Challenge room cleaned up: ${roomId}`);
}

// ============ DISCONNECT HANDLER ============
export function handleDisconnect(socketId: string, io: any, rooms: Map<string, RoomData>, challengeRooms: Map<string, ChallengeData>) {
  for (const [roomId, room] of rooms) {
    if (room.users.has(socketId)) {
      room.users.delete(socketId);
      console.log(`🔴 User disconnected from challenge room ${roomId}, ${room.users.size} remaining`);

      const challenge = challengeRooms.get(roomId);
      if (!challenge) { rooms.delete(roomId); return; }

      if (room.users.size === 0) {
        endChallenge(io, rooms, roomId, challengeRooms);
        return;
      }

      if (room.users.size < 2 && !challenge.reconnectTimer) {
        const remainingUserId = Array.from(room.users)[0];
        io.to(`user_${remainingUserId}`).emit('opponentDisconnected', {
          message: 'Opponent disconnected. Waiting 15 minutes for reconnect.'
        });

        challenge.reconnectTimer = setTimeout(() => {
          const currentRoom = rooms.get(roomId);
          if (currentRoom && currentRoom.users.size < 2) {
            const remaining = Array.from(currentRoom.users)[0];
            io.to(`user_${remaining}`).emit('opponentReconnectTimeout', {
              message: 'Opponent did not reconnect. Session ended.'
            });
            endChallenge(io, rooms, roomId, challengeRooms);
          }
        }, 15 * 60 * 1000);
      }
      break;
    }
  }
}