// backend/src/socket/challenge.ts

import { SocketContext, RoomData, ChallengeData } from './types';
import { config } from '../config';
import { createAndStoreSystemMessage } from '../utils/systemMessages';

const challengeRooms = new Map<string, ChallengeData>();

export function handleChallenge(ctx: SocketContext) {
  const { socket, io, rooms } = ctx;

  // ============ HELPERS ============
  const getUserState = (challenge: ChallengeData, userId: string) => {
    const progress = challenge.userProgress.get(userId);
    const opponent = challenge.participants.find(p => p.userId !== userId);
    const oppProgress = opponent ? challenge.userProgress.get(opponent.userId) : null;

    return {
      phase: challenge.phase,
      timeLefts: challenge.timeLefts,
      timeLeft: challenge.phase === 'aftermath' ? 0 : (challenge.timeLefts[challenge.phase as 'pick' | 'declare' | 'decide'] || 0),
      messages: challenge.messages,
      analysisResult: challenge.analysisResult || null,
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

  const checkAllDone = (challenge: ChallengeData, key: 'pickDone' | 'declareDone' | 'decideDone') => {
    for (const p of challenge.participants) {
      const prog = challenge.userProgress.get(p.userId);
      if (!prog || !prog[key]) return false;
    }
    return true;
  };

  const clearTimer = (challenge: ChallengeData, phase: 'pick' | 'declare' | 'decide') => {
    if (challenge.timers[phase]) {
      clearInterval(challenge.timers[phase]!);
      challenge.timers[phase] = null;
    }
  };

  const startTimer = (roomId: string, phase: 'pick' | 'declare' | 'decide', duration: number) => {
    const challenge = challengeRooms.get(roomId);
    if (!challenge || challenge.phase !== phase || challenge.timers[phase]) return;

    io.to(roomId).emit('challengePhaseTransition', { phase, timeLeft: duration, reason: 'timerStart' });

    challenge.timers[phase] = setInterval(() => {
      const current = challengeRooms.get(roomId);
      if (!current) { clearTimer(challenge, phase); return; }
      if (current.phase !== phase) { clearTimer(current, phase); return; }

      current.timeLefts[phase]--;
      io.to(roomId).emit('challengeTimerTick', { phase, timeLeft: current.timeLefts[phase] });

      if (current.timeLefts[phase] <= 0) {
        clearTimer(current, phase);
        const msg = phase === 'pick' ? 'picks' : phase === 'declare' ? 'declarations' : 'decisions';
        createAndStoreSystemMessage(roomId, `⏰ Timer expired - ${msg} were not completed in time. Session cancelled.`, io, challengeRooms);
        endChallenge(roomId, io, rooms, challengeRooms);;
      }
    }, 1000);
  };

  const broadcastState = (roomId: string, userId?: string) => {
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

  // ============ CHECK ACTIVE SESSION ============
  socket.on('checkActiveSession', () => {
    const userId = socket.data.userId;
    for (const [roomId, challenge] of challengeRooms) {
      const participant = challenge.participants.find(p => p.userId === userId);
      if (participant) {
        const opponent = challenge.participants.find(p => p.userId !== userId);
        socket.emit('challengeFound', {
          roomId,
          userId: participant.userId,
          username: participant.username,
          opponentId: opponent?.userId,
          opponent: opponent?.username,
        });
        return;
      }
    }
  });

  // ============ JOIN CHALLENGE ============
  socket.on('joinChallenge', ({ roomId, userId, username }: { roomId: string; userId: string; username: string }) => {
    if (!roomId || !userId || !username) {
      socket.emit('error', { message: 'Invalid join data' });
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      socket.emit('error', { message: 'Room not found' });
      return;
    }

    let challenge = challengeRooms.get(roomId);
    const isNewRoom = !challenge;

    if (isNewRoom) {
      challenge = {
        roomId,
        participants: room.participants,
        phase: 'pick',
        timeLefts: {
          pick: config.challenge.pickDuration,
          declare: config.challenge.declareDuration,
          decide: config.challenge.decideDuration,
        },
        messages: [],
        userProgress: new Map(),
        analysisResult: null,
        timers: { pick: null, declare: null, decide: null },
        reconnectTimer: null,
      };
      challengeRooms.set(roomId, challenge);
    }

    socket.data.roomId = roomId;
    socket.join(roomId);
    socket.join(`user_${userId}`);
    room.users.add(socket.id);

    if (challenge!.reconnectTimer) {
      clearTimeout(challenge!.reconnectTimer);
      challenge!.reconnectTimer = null;
    }

    // Initialize user progress if not exists
    if (!challenge!.userProgress.has(userId)) {
      challenge!.userProgress.set(userId, {
        pickDone: false,
        declareDone: false,
        decideDone: false,
        originalPick: undefined,
        declaredPick: undefined,
        declaredGuess: undefined,
        finalPick: undefined,
        finalGuess: undefined,
        predictedFinalPick: undefined,
        predictedFinalGuess: undefined
      });
    }

    console.log(`🏠 ${username} joined challenge room ${roomId} (${room.users.size}/2)`);

    // Broadcast full state to this user
    broadcastState(roomId, userId);

    // Start timer if both users are ready
    if (room.users.size === 2 && challenge!.phase === 'pick' && !challenge!.timers.pick) {
      io.to(roomId).emit('challengePhaseTransition', { phase: 'pick', timeLeft: challenge!.timeLefts.pick, reason: 'timerStart' });
      createAndStoreSystemMessage(roomId, '🎯 Challenge started! Pick Red or Blue (60s)', io, challengeRooms);
      startTimer(roomId, 'pick', challenge!.timeLefts.pick);
    }
  });

  // ============ CHALLENGE PICK ============
  socket.on('challengePick', ({ roomId, userId, pick }: { roomId: string; userId: string; pick: 'R' | 'B' }) => {
    const challenge = challengeRooms.get(roomId);
    if (!challenge || challenge.phase !== 'pick') return;

    const progress = challenge.userProgress.get(userId);
    if (!progress || progress.pickDone) return;

    progress.originalPick = pick;
    progress.pickDone = true;

    const username = challenge.participants.find(p => p.userId === userId)?.username || 'Unknown';
    createAndStoreSystemMessage(roomId, `✅ ${username} has made their pick.`, io, challengeRooms);
    
    // Broadcast state to both users
    broadcastState(roomId);

    if (checkAllDone(challenge, 'pickDone')) {
      clearTimer(challenge, 'pick');
      challenge.phase = 'declare';
      createAndStoreSystemMessage(roomId, '📢 Both users have picked! Entering Declare phase', io, challengeRooms);
      io.to(roomId).emit('challengePhaseTransition', { phase: 'declare', timeLeft: challenge.timeLefts.declare, reason: 'bothReady' });
      broadcastState(roomId);
    }
  });

  // ============ CHALLENGE DECLARE ============
  socket.on('challengeDeclare', ({ roomId, userId, declaredPick, declaredGuess }: {
    roomId: string; userId: string; declaredPick: 'R' | 'B'; declaredGuess: 'R' | 'B';
  }) => {
    const challenge = challengeRooms.get(roomId);
    if (!challenge || challenge.phase !== 'declare') return;

    const progress = challenge.userProgress.get(userId);
    if (!progress) return;

    const pickWasNew = !progress.declaredPick && declaredPick;
    const guessWasNew = !progress.declaredGuess && declaredGuess;

    if (pickWasNew) progress.declaredPick = declaredPick;
    if (guessWasNew) progress.declaredGuess = declaredGuess;

    if (!challenge.timers.declare && (pickWasNew || guessWasNew)) {
      startTimer(roomId, 'declare', challenge.timeLefts.declare);
    }

    const username = challenge.participants.find(p => p.userId === userId)?.username || 'Unknown';
    const opponentName = challenge.participants.find(p => p.userId !== userId)?.username || 'Unknown';

    if (pickWasNew) createAndStoreSystemMessage(roomId, `📋 ${username} declared their pick: ${declaredPick}`, io, challengeRooms);
    if (guessWasNew) createAndStoreSystemMessage(roomId, `🔮 ${username} guessed ${opponentName} picked: ${declaredGuess}`, io, challengeRooms);

    socket.to(roomId).emit('challengeOpponentDeclared', {
      declaredPick: progress.declaredPick || null,
      declaredGuess: progress.declaredGuess || null
    });

    if (progress.declaredPick && progress.declaredGuess) progress.declareDone = true;
    
    // Broadcast state to both users
    broadcastState(roomId);

    if (checkAllDone(challenge, 'declareDone')) {
      clearTimer(challenge, 'declare');
      challenge.phase = 'decide';
      createAndStoreSystemMessage(roomId, '🧠 Both users have declared! Entering Decide phase (30min)', io, challengeRooms);
      io.to(roomId).emit('challengePhaseTransition', { phase: 'decide', timeLeft: challenge.timeLefts.decide, reason: 'bothReady' });
      startTimer(roomId, 'decide', challenge.timeLefts.decide);
      broadcastState(roomId);
    }
  });

  // ============ CHALLENGE DECIDE ============
  socket.on('challengeDecide', ({ roomId, userId, finalPick, finalGuess, predictedFinalPick, predictedFinalGuess }: {
    roomId: string; userId: string; finalPick: 'R' | 'B'; finalGuess: 'R' | 'B'; predictedFinalPick: 'R' | 'B'; predictedFinalGuess: 'R' | 'B';
  }) => {
    const challenge = challengeRooms.get(roomId);
    if (!challenge || challenge.phase !== 'decide') return;

    const progress = challenge.userProgress.get(userId);
    if (!progress || progress.decideDone) return;

    progress.finalPick = finalPick;
    progress.finalGuess = finalGuess;
    progress.predictedFinalPick = predictedFinalPick;
    progress.predictedFinalGuess = predictedFinalGuess;
    progress.decideDone = true;

    const username = challenge.participants.find(p => p.userId === userId)?.username || 'Unknown';
    createAndStoreSystemMessage(roomId, `🔒 ${username} has locked their decisions.`, io, challengeRooms);
    
    // Broadcast state to both users
    broadcastState(roomId);

    if (checkAllDone(challenge, 'decideDone')) {
      clearTimer(challenge, 'decide');
      challenge.phase = 'aftermath';
      createAndStoreSystemMessage(roomId, '🎉 Both users have decided! Entering Aftermath', io, challengeRooms);
      io.to(roomId).emit('challengePhaseTransition', { phase: 'aftermath', timeLeft: 0, reason: 'bothReady' });

      for (const p of challenge.participants) {
        const opp = challenge.participants.find(pp => pp.userId !== p.userId);
        const oppProg = opp ? challenge.userProgress.get(opp.userId) : null;
        if (oppProg) {
          io.to(`user_${p.userId}`).emit('challengeOpponentFullData', {
            originalPick: oppProg.originalPick || null,
            declaredPick: oppProg.declaredPick || null,
            declaredGuess: oppProg.declaredGuess || null
          });
          io.to(`user_${p.userId}`).emit('challengeOpponentFinal', {
            finalPick: oppProg.finalPick || null,
            finalGuess: oppProg.finalGuess || null,
            predictedFinalPick: oppProg.predictedFinalPick || null,
            predictedFinalGuess: oppProg.predictedFinalGuess || null
          });
        }
      }
      broadcastState(roomId);
    }
  });

  // ============ SEND MESSAGE ============
  socket.on('sendMessage', ({ roomId, message }: { roomId: string; message: any }) => {
    const challenge = challengeRooms.get(roomId);
    if (!challenge) return;

    const msg = {
      userId: message.userId,
      username: message.username,
      text: message.text,
      timestamp: message.timestamp
    };
    challenge.messages.push(msg);
    socket.to(roomId).emit('newMessage', msg);
    broadcastState(roomId);
  });

  // ============ TYPING ============
  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('userTyping', { isTyping });
  });

  // ============ END CHALLENGE ============
  socket.on('endChallenge', ({ roomId }: { roomId: string }) => {
    endChallenge(roomId, io, rooms, challengeRooms);;
  });

  // ============ DISCONNECT ============
  socket.on('disconnect', () => {
    handleDisconnect(socket.id, io, rooms, challengeRooms);
  });
}

// ============ END CHALLENGE ============
function endChallenge(roomId: string, io: any, rooms: Map<string, RoomData>, challengeRooms: Map<string, ChallengeData>) {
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
      userProgress: Object.fromEntries(challenge.userProgress),
      analysisResult: challenge.analysisResult || null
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
function handleDisconnect(socketId: string, io: any, rooms: Map<string, RoomData>, challengeRooms: Map<string, ChallengeData>) {
  for (const [roomId, room] of rooms) {
    if (room.users.has(socketId)) {
      room.users.delete(socketId);
      console.log(`🔴 User disconnected from challenge room ${roomId}, ${room.users.size} remaining`);

      const challenge = challengeRooms.get(roomId);
      if (!challenge) { rooms.delete(roomId); return; }

      if (room.users.size === 0) {
        endChallenge(roomId, io, rooms, challengeRooms);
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
            endChallenge(roomId, io, rooms, challengeRooms);
          }
        }, 15 * 60 * 1000);
      }
      break;
    }
  }
}