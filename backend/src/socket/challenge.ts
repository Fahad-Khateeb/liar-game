// backend/src/socket/challenge.ts
import { SocketContext } from '../types';
import { challengeRooms, broadcastState, startTimer, clearTimer, checkAllDone, endChallenge, handleDisconnect } from '../services/challenge';
import { createAndStoreSystemMessage } from '../services/systemMessages';
import Config from '../models/Config';

export function handleChallenge(ctx: SocketContext) {
  const { socket, io, rooms } = ctx;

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
  socket.on('joinChallenge', async ({ roomId, userId, username }: { roomId: string; userId: string; username: string }) => {
    if (!roomId || !userId || !username) {
      socket.emit('error', { message: 'Invalid join data' });
      return;
    }

    let room = rooms.get(roomId);
    let challenge = challengeRooms.get(roomId);

    // Recover rooms entry from challenge if it was cleaned up while challenge survives
    if (!room && challenge) {
      console.log('🔧 Recovering rooms entry from challenge:', roomId);
      room = {
        users: new Set(),
        participants: challenge.participants,
        topicId: null,
        duration: null,
      };
      rooms.set(roomId, room);
    }

    if (!room) {
      socket.emit('error', { message: 'Room not found' });
      return;
    }

    const isNewRoom = !challenge;
    const config = isNewRoom ? await Config.findOne({ mode: 0 }) : null;
    const duration = config?.durations as { pick: number; declare: number; decide: number };

    if (isNewRoom) {
      challenge = {
        roomId,
        participants: room.participants,
        phase: 'pick',
        timeLefts: {
          pick: duration.pick,
          declare: duration.declare,
          decide: duration.decide,
        },
        messages: [],
        userProgress: new Map(),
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
    broadcastState(io, roomId, userId);

    // Start timer if both users are ready
    if (room.users.size === 2 && challenge!.phase === 'pick' && !challenge!.timers.pick) {
      io.to(roomId).emit('challengePhaseTransition', { phase: 'pick', timeLeft: challenge!.timeLefts.pick, reason: 'timerStart' });
      createAndStoreSystemMessage(roomId, '🎯 Challenge started! Pick Red or Blue (60s)', io, challengeRooms);
      startTimer(io, rooms, roomId, 'pick', challenge!.timeLefts.pick);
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
    broadcastState(io, roomId);

    if (checkAllDone(challenge, 'pickDone')) {
      clearTimer(challenge, 'pick');
      challenge.phase = 'declare';
      createAndStoreSystemMessage(roomId, '📢 Both users have picked! Entering Declare phase', io, challengeRooms);
      io.to(roomId).emit('challengePhaseTransition', { phase: 'declare', timeLeft: challenge.timeLefts.declare, reason: 'bothReady' });
      broadcastState(io, roomId);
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
      startTimer(io, rooms, roomId, 'declare', challenge.timeLefts.declare);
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
    broadcastState(io, roomId);

    if (checkAllDone(challenge, 'declareDone')) {
      clearTimer(challenge, 'declare');
      challenge.phase = 'decide';
      createAndStoreSystemMessage(roomId, '🧠 Both users have declared! Entering Decide phase (30min)', io, challengeRooms);
      io.to(roomId).emit('challengePhaseTransition', { phase: 'decide', timeLeft: challenge.timeLefts.decide, reason: 'bothReady' });
      startTimer(io, rooms, roomId, 'decide', challenge.timeLefts.decide);
      broadcastState(io, roomId);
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
    broadcastState(io, roomId);

    if (checkAllDone(challenge, 'decideDone')) {
      clearTimer(challenge, 'decide');

      // Emit opponent data FIRST
      for (const p of challenge.participants) {
        const opp = challenge.participants.find(pp => pp.userId !== p.userId);
        const oppProg = opp ? challenge.userProgress.get(opp.userId) : null;
        if (oppProg) {
          io.to(`user_${p.userId}`).emit('challengeOpponentFullData', {
            originalPick: oppProg.originalPick || null,
            declaredPick: oppProg.declaredPick || null,
            declaredGuess: oppProg.declaredGuess || null,
          });
          io.to(`user_${p.userId}`).emit('challengeOpponentFinal', {
            finalPick: oppProg.finalPick || null,
            finalGuess: oppProg.finalGuess || null,
            predictedFinalPick: oppProg.predictedFinalPick || null,
            predictedFinalGuess: oppProg.predictedFinalGuess || null,
          });
        }
      }

      // Then transition
      challenge.phase = 'aftermath';
      createAndStoreSystemMessage(roomId, '🎉 Both users have decided! Entering Aftermath', io, challengeRooms);
      io.to(roomId).emit('challengePhaseTransition', { phase: 'aftermath', timeLeft: 0, reason: 'bothReady' });
      broadcastState(io, roomId);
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
  });

  // ============ TYPING ============
  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('userTyping', { isTyping });
  });

  // ============ END CHALLENGE ============
  socket.on('endChallenge', ({ roomId }: { roomId: string }) => {
    endChallenge(io, rooms, roomId, challengeRooms);;
  });

  // ============ DISCONNECT ============
  socket.on('disconnect', () => {
    handleDisconnect(socket.id, io, rooms, challengeRooms);
  });
}