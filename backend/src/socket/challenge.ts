// backend/src/socket/challenge.ts
import { SocketContext, RoomData } from './types';
import { config } from '../config';

export function handleChallenge(ctx: SocketContext) {
  const { socket, io, rooms } = ctx;

  // ============ JOIN CHALLENGE ============
  socket.on('joinChallenge', ({ roomId, userId, username }: {
    roomId: string;
    userId: string;
    username: string;
  }) => {
    console.log('🔥 joinChallenge received:', { roomId, userId, username });
    if (!roomId) {
      console.log('❌ joinChallenge called with empty roomId');
      return;
    }

    let room = rooms.get(roomId);
    if (!room) {
      room = {
        users: new Set(),
        participants: [],
        messages: [],
        topic: { id: 'challenge', title: 'Red or Blue', duration: 0, category: 'game' },
        timer: null,
        timeLeft: 0,
        mode: 'challenge',
        phase: 'pick',
        userProgress: new Map(),
        timers: { pick: null, declare: null, decide: null },
        timeLefts: {
          pick: config.challenge.pickDuration,
          declare: config.challenge.declareDuration,
          decide: config.challenge.decideDuration
        }
      };
      rooms.set(roomId, room);
      console.log(`📦 Challenge room created: ${roomId}`);
    }

    if (room.users.has(socket.id)) {
      console.log(`⚠️ Socket ${socket.id} already in room ${roomId}`);
      return;
    }

    socket.join(roomId);
    socket.join(`user_${userId}`);
    room.users.add(socket.id);

    if (room.reconnectTimer) {
      clearTimeout(room.reconnectTimer);
      room.reconnectTimer = undefined;
    }

    const existing = room.participants.find(p => p.userId === userId);
    if (!existing) {
      room.participants.push({ userId, username });
    }

    // Init user progress
    if (!room.userProgress.has(userId)) {
      room.userProgress.set(userId, {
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

    console.log(`🏠 User ${username} joined challenge room ${roomId} (${room.users.size}/2)`);

    if (room.users.size === 2) {
      console.log(`🎯 Both users connected, starting pick timer`);
      // Send initial phase transition
      io.to(roomId).emit('challengePhaseTransition', {
        phase: 'pick',
        timeLeft: room.timeLefts.pick,
        reason: 'timerStart'
      });
      // Also emit system message
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '🎯 Challenge started! Pick Red or Blue (60s)',
        userId: 'system',
        timestamp: new Date()
      });
      startChallengePickTimer(roomId, io, rooms);
    }
  });

  // ============ PICK ============
  socket.on('challengePick', ({ roomId, userId, pick }: {
    roomId: string;
    userId: string;
    pick: 'R' | 'B';
  }) => {
    const room = rooms.get(roomId);
    if (!room || room.mode !== 'challenge') return;

    if (room.phase !== 'pick') {
      console.log(`⛔ Pick phase already over for room ${roomId}`);
      return;
    }

    const progress = room.userProgress.get(userId);
    if (!progress || progress.pickDone) return;

    progress.originalPick = pick;
    progress.pickDone = true;

    const participant = room.participants.find(p => p.userId === userId);
    const username = participant?.username || 'Unknown';

    io.to(roomId).emit('systemMessage', {
      id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      text: `✅ ${username} has made their pick.`,
      userId: 'system',
      timestamp: new Date()
    });

    io.to(roomId).emit('challengeUserProgress', {
      userId,
      progress: { pickDone: true }
    });

    // Check if both picked
    let allPicked = true;
    for (const p of room.participants) {
      const prog = room.userProgress.get(p.userId);
      if (!prog || !prog.pickDone) {
        allPicked = false;
        break;
      }
    }

    if (allPicked && room.phase === 'pick') {
      // Stop pick timer
      if (room.timers.pick) {
        clearInterval(room.timers.pick);
        room.timers.pick = null;
      }

      room.phase = 'declare';
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '📢 Both users have picked! Entering Declare phase',
        userId: 'system',
        timestamp: new Date()
      });
      io.to(roomId).emit('challengePhaseTransition', {
        phase: 'declare',
        timeLeft: room.timeLefts.declare,
        reason: 'bothReady'
      });
      // Note: declare timer starts on first declare (per spec)
    }
  });

  // ============ DECLARE ============
  socket.on('challengeDeclare', ({ roomId, userId, declaredPick, declaredGuess }: {
    roomId: string;
    userId: string;
    declaredPick: 'R' | 'B';
    declaredGuess: 'R' | 'B';
  }) => {
    const room = rooms.get(roomId);
    if (!room || room.mode !== 'challenge') return;

    if (room.phase !== 'declare') {
      console.log(`⛔ Declare phase already over for room ${roomId}`);
      return;
    }

    const progress = room.userProgress.get(userId);
    if (!progress) return;

    // Store declarations
    const pickWasNew = !progress.declaredPick && declaredPick;
    const guessWasNew = !progress.declaredGuess && declaredGuess;

    if (pickWasNew) progress.declaredPick = declaredPick;
    if (guessWasNew) progress.declaredGuess = declaredGuess;

    // Start declare timer on first declare
    if (!room.timers.declare && (pickWasNew || guessWasNew)) {
      startChallengeDeclareTimer(roomId, io, rooms);
    }

    // Emit system messages for new declarations
    const participant = room.participants.find(p => p.userId === userId);
    const username = participant?.username || 'Unknown';
    const opponent = room.participants.find(p => p.userId !== userId);
    const opponentName = opponent?.username || 'Unknown';

    if (pickWasNew) {
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: `📋 ${username} declared their pick: ${declaredPick}`,
        userId: 'system',
        timestamp: new Date()
      });
    }
    if (guessWasNew) {
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: `🔮 ${username} guessed ${opponentName} picked: ${declaredGuess}`,
        userId: 'system',
        timestamp: new Date()
      });
    }

    // Send opponent declared data to the other user only
    socket.to(roomId).emit('challengeOpponentDeclared', {
      declaredPick: progress.declaredPick || null,
      declaredGuess: progress.declaredGuess || null
    });

    // Check if user completed both declarations
    if (progress.declaredPick && progress.declaredGuess) {
      progress.declareDone = true;
    }

    io.to(roomId).emit('challengeUserProgress', {
      userId,
      progress: { declareDone: progress.declareDone }
    });

    // Check if both declared
    let allDeclared = true;
    for (const p of room.participants) {
      const prog = room.userProgress.get(p.userId);
      if (!prog || !prog.declareDone) {
        allDeclared = false;
        break;
      }
    }

    if (allDeclared && room.phase === 'declare') {
      // Stop declare timer
      if (room.timers.declare) {
        clearInterval(room.timers.declare);
        room.timers.declare = null;
      }

      room.phase = 'decide';
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '🧠 Both users have declared! Entering Decide phase (30min)',
        userId: 'system',
        timestamp: new Date()
      });
      io.to(roomId).emit('challengePhaseTransition', {
        phase: 'decide',
        timeLeft: room.timeLefts.decide,
        reason: 'bothReady'
      });
      // Start decide timer immediately
      startChallengeDecideTimer(roomId, io, rooms);
    }
  });

  // ============ DECIDE ============
  socket.on('challengeDecide', ({ roomId, userId, finalPick, finalGuess, predictedFinalPick, predictedFinalGuess }: {
    roomId: string;
    userId: string;
    finalPick: 'R' | 'B';
    finalGuess: 'R' | 'B';
    predictedFinalPick: 'R' | 'B';
    predictedFinalGuess: 'R' | 'B';
  }) => {
    const room = rooms.get(roomId);
    if (!room || room.mode !== 'challenge') return;

    if (room.phase !== 'decide') {
      console.log(`⛔ Decide phase already over for room ${roomId}`);
      return;
    }

    const progress = room.userProgress.get(userId);
    if (!progress || progress.decideDone) return;

    progress.finalPick = finalPick;
    progress.finalGuess = finalGuess;
    progress.predictedFinalPick = predictedFinalPick;
    progress.predictedFinalGuess = predictedFinalGuess;
    progress.decideDone = true;

    const participant = room.participants.find(p => p.userId === userId);
    const username = participant?.username || 'Unknown';

    io.to(roomId).emit('systemMessage', {
      id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      text: `🔒 ${username} has locked their decisions.`,
      userId: 'system',
      timestamp: new Date()
    });

    io.to(roomId).emit('challengeUserProgress', {
      userId,
      progress: { decideDone: true }
    });

    // Check if both decided
    let allDecided = true;
    for (const p of room.participants) {
      const prog = room.userProgress.get(p.userId);
      if (!prog || !prog.decideDone) {
        allDecided = false;
        break;
      }
    }

    if (allDecided && room.phase === 'decide') {
      // Stop decide timer
      if (room.timers.decide) {
        clearInterval(room.timers.decide);
        room.timers.decide = null;
      }

      room.phase = 'aftermath';
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '🎉 Both users have decided! Entering Aftermath',
        userId: 'system',
        timestamp: new Date()
      });
      io.to(roomId).emit('challengePhaseTransition', {
        phase: 'aftermath',
        timeLeft: 0,
        reason: 'bothReady'
      });

      // Send full opponent data to each user
      for (const p of room.participants) {
        const opp = room.participants.find(pp => pp.userId !== p.userId);
        const oppProg = opp ? room.userProgress.get(opp.userId) : null;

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
    }
  });

  // ============ END CHALLENGE ============
  socket.on('endChallenge', ({ roomId }: { roomId: string }) => {
    console.log(`🔴 MANUAL END - calling endChallenge for ${roomId}`);
    // Force cleanup on manual end
    endChallenge(roomId, io, rooms);
  });

  // ============ SYNC STATE ============
  socket.on('syncChallengeState', ({ roomId }: { roomId: string }) => {
    const room = rooms.get(roomId);
    if (!room) {
      socket.emit('challengeStateSync', { error: 'Room not found' });
      return;
    }

    const userId = socket.data.userId;
    if (!userId) return;

    const progress = room.userProgress.get(userId);
    if (!progress) return;

    const opponent = room.participants.find(p => p.userId !== userId);
    const opponentProgress = opponent ? room.userProgress.get(opponent.userId) : null;

    socket.emit('challengeStateSync', {
      phase: room.phase,
      timeLeft: room.phase === 'aftermath' ? 0 : (room.timeLefts[room.phase] || 0),
      originalPick: progress.originalPick || null,
      pickDone: progress.pickDone || false,
      declaredPick: progress.declaredPick || null,
      declaredGuess: progress.declaredGuess || null,
      declareDone: progress.declareDone || false,
      finalPick: progress.finalPick || null,
      finalGuess: progress.finalGuess || null,
      predictedFinalPick: progress.predictedFinalPick || null,
      predictedFinalGuess: progress.predictedFinalGuess || null,
      decideDone: progress.decideDone || false,
      opponentOriginalPick: opponentProgress?.originalPick || null,
      opponentDeclaredPick: opponentProgress?.declaredPick || null,
      opponentDeclaredGuess: opponentProgress?.declaredGuess || null,
      opponentFinalPick: opponentProgress?.finalPick || null,
      opponentFinalGuess: opponentProgress?.finalGuess || null,
      opponentPredictedFinalPick: opponentProgress?.predictedFinalPick || null,
      opponentPredictedFinalGuess: opponentProgress?.predictedFinalGuess || null,
      opponentPickDone: opponentProgress?.pickDone || false,
      opponentDeclareDone: opponentProgress?.declareDone || false,
      opponentDecideDone: opponentProgress?.decideDone || false,
    });
  });

  // ============ DISCONNECT ============
  socket.on('disconnect', () => {
    handleDisconnect(socket.id, io, rooms);
  });
}

// ============ TIMERS ============
function startChallengePickTimer(roomId: string, io: any, rooms: Map<string, RoomData>) {
  const room = rooms.get(roomId);
  if (!room || room.mode !== 'challenge' || room.phase !== 'pick') return;
  if (room.timers.pick) return;

  room.timers.pick = setInterval(() => {
    const currentRoom = rooms.get(roomId);
    if (!currentRoom) {
      clearInterval(room.timers.pick!);
      return;
    }

    currentRoom.timeLefts.pick--;
    io.to(roomId).emit('challengeTimerTick', {
      phase: 'pick',
      timeLeft: currentRoom.timeLefts.pick
    });

    if (currentRoom.timeLefts.pick <= 0) {
      clearInterval(currentRoom.timers.pick!);
      currentRoom.timers.pick = null;

      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '⏰ Timer expired - picks were not completed in time. Session cancelled.',
        userId: 'system',
        timestamp: new Date()
      });

      console.log(`🔴 PICK TIMER EXPIRED - calling endChallenge for ${roomId}`);
      endChallenge(roomId, io, rooms);
    }
  }, 1000);
}

function startChallengeDeclareTimer(roomId: string, io: any, rooms: Map<string, RoomData>) {
  const room = rooms.get(roomId);
  if (!room || room.mode !== 'challenge' || room.phase !== 'declare') return;
  if (room.timers.declare) return;

  // Emit timer start with full duration
  io.to(roomId).emit('challengePhaseTransition', {
    phase: 'declare',
    timeLeft: room.timeLefts.declare,
    reason: 'timerStart'
  });

  room.timers.declare = setInterval(() => {
    const currentRoom = rooms.get(roomId);
    if (!currentRoom) {
      clearInterval(room.timers.declare!);
      return;
    }

    currentRoom.timeLefts.declare--;
    io.to(roomId).emit('challengeTimerTick', {
      phase: 'declare',
      timeLeft: currentRoom.timeLefts.declare
    });

    if (currentRoom.timeLefts.declare <= 0) {
      clearInterval(currentRoom.timers.declare!);
      currentRoom.timers.declare = null;

      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '⏰ Timer expired - declarations were not completed in time. Session cancelled.',
        userId: 'system',
        timestamp: new Date()
      });

      console.log(`🔴 DECLARE TIMER EXPIRED - calling endChallenge for ${roomId}`);
      endChallenge(roomId, io, rooms);
    }
  }, 1000);
}

function startChallengeDecideTimer(roomId: string, io: any, rooms: Map<string, RoomData>) {
  const room = rooms.get(roomId);
  if (!room || room.mode !== 'challenge' || room.phase !== 'decide') return;
  if (room.timers.decide) return;

  room.timers.decide = setInterval(() => {
    const currentRoom = rooms.get(roomId);
    console.log(`⏰ DECIDE TIMER TICK - phase: ${currentRoom?.phase}, timeLeft: ${currentRoom?.timeLefts?.decide}`);
    
    if (!currentRoom) {
      clearInterval(room.timers.decide!);
      room.timers.decide = null;
      return;
    }

    // ✅ Stop timer if phase is no longer decide
    if (currentRoom.phase !== 'decide') {
      console.log(`⏹️🔴 DECIDE TIMER STOPPING - phase changed to: ${currentRoom.phase}`);
      clearInterval(currentRoom.timers.decide!);
      currentRoom.timers.decide = null;
      return;
    }

    currentRoom.timeLefts.decide--;
    io.to(roomId).emit('challengeTimerTick', {
      phase: 'decide',
      timeLeft: currentRoom.timeLefts.decide
    });

    if (currentRoom.timeLefts.decide <= 0) {
      clearInterval(currentRoom.timers.decide!);
      currentRoom.timers.decide = null;
      io.to(roomId).emit('systemMessage', {
        id: `system-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        text: '⏰ Timer expired - decisions were not locked in time. Session cancelled.',
        userId: 'system',
        timestamp: new Date()
      });
      console.log(`🔴 DECIDE TIMER EXPIRED - calling endChallenge for ${roomId}`);
      endChallenge(roomId, io, rooms);
    }
  }, 1000);
}

// ============ END CHALLENGE ============
function endChallenge(roomId: string, io: any, rooms: Map<string, RoomData>) {
  const room = rooms.get(roomId);
  if (!room) {
    console.log(`⚠️ endChallenge: Room ${roomId} not found`);
    return;
  }

  const shouldSave = room.phase === 'aftermath';

  // Clear timers
  if (room.timer) clearInterval(room.timer);
  if (room.timers.pick) clearInterval(room.timers.pick);
  if (room.timers.declare) clearInterval(room.timers.declare);
  if (room.timers.decide) clearInterval(room.timers.decide);
  if (room.reconnectTimer) clearTimeout(room.reconnectTimer);

  // ✅ Emit event to both users
  io.to(roomId).emit('challengeEnded', {
    roomId,
    reason: shouldSave ? 'completed' : 'cancelled'
  });

  // ✅ Don't clean up here - let disconnect handle it
  console.log(`📤 challengeEnded emitted to room: ${roomId}`);
}

// ============ DISCONNECT HANDLER ============
function handleDisconnect(socketId: string, io: any, rooms: Map<string, RoomData>) {
  for (const [roomId, room] of rooms) {
    if (room.users.has(socketId)) {
      room.users.delete(socketId);
      console.log(`🔴 User disconnected from challenge room ${roomId}, ${room.users.size} remaining`);

      // Clean up when all users leave
      if (room.users.size === 0) {
        const socketRoom = io.sockets.adapter.rooms.get(roomId);
        if (socketRoom) {
          for (const socketId of socketRoom) {
            io.sockets.sockets.get(socketId)?.leave(roomId);
          }
        }
        rooms.delete(roomId);
        console.log(`🏁 Room cleaned up via disconnect: ${roomId}`);
        return;
      }

      if (room.users.size < 2 && !room.reconnectTimer) {
        const remainingUserId = Array.from(room.users)[0];
        io.to(`user_${remainingUserId}`).emit('opponentDisconnected', {
          message: 'Opponent disconnected. Waiting 15 minutes for reconnect.'
        });

        room.reconnectTimer = setTimeout(() => {
          const currentRoom = rooms.get(roomId);
          if (currentRoom && currentRoom.users.size < 2) {
            const remaining = Array.from(currentRoom.users)[0];
            io.to(`user_${remaining}`).emit('opponentReconnectTimeout', {
              message: 'Opponent did not reconnect. Session ended.'
            });
            console.log(`🔴 DISCONNECT TIMEOUT - calling endChallenge for ${roomId}`);
            endChallenge(roomId, io, rooms);
          }
        }, 15 * 60 * 1000);
      }
      break;
    }
  }
}