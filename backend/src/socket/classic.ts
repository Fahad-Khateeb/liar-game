// backend/src/socket/classic.ts

import { SocketContext, RoomData, ClassicData } from './types';

const classicRooms = new Map<string, ClassicData>();

export function handleClassic(ctx: SocketContext) {
  const { socket, io, rooms } = ctx;

  socket.on('checkActiveSession', () => {
    const userId = socket.data.userId;
    for (const [roomId, classic] of classicRooms) {
      const participant = classic.participants.find(p => p.userId === userId);
      if (participant) {
        const opponent = classic.participants.find(p => p.userId !== userId);
        socket.emit('classicFound', {
          roomId,
          userId: participant.userId,
          username: participant.username,
          opponentId: opponent?.userId,
          opponent: opponent?.username,
          topicId: classic.topicId,
          duration: classic.duration
        });
        return;
      }
    }
  });

  // ============ JOIN CLASSIC ============
  socket.on('joinClassic', ({ roomId, userId, username, opponentId, opponent, topicId, duration }: {
    roomId: string;
    userId: string;
    username: string;
    opponentId: string;
    opponent: string;
    topicId: number;
    duration: number;
  }) => {
    console.log('🔍 Backend joinClassic received:', { roomId, userId, username, opponentId, opponent, topicId, duration });
    if (!roomId || !userId || !username) {
      socket.emit('error', { message: 'Invalid join data' });
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      socket.emit('error', { message: 'Room not found' });
      return;
    }

    let classic = classicRooms.get(roomId);
    const isNewRoom = !classic;

    if (isNewRoom) {
      classic = {
        roomId,
        participants: room.participants,
        topicId: topicId ?? room.topicId!,
        duration: duration ?? room.duration!,
        elapsedTime: 0,
        messages: [],
        analysisResult: null,
        timer: null,
        startedAt: Date.now(),
        reconnectTimer: null,
        endedAt: null,
      };
      classicRooms.set(roomId, classic);
    }

    socket.data.roomId = roomId;
    socket.join(roomId);
    socket.join(`user_${userId}`);
    room.users.add(socket.id);

    if (classic!.reconnectTimer) {
      clearTimeout(classic!.reconnectTimer);
      classic!.reconnectTimer = null;
    }

    // ✅ Screen
    socket.emit('classicStateSync', {
      roomId,
      participants: classic!.participants,
      opponent: opponent,
      opponentId: opponentId,
      messages: classic!.messages.map((msg: any) => ({
        userId: msg.userId,
        username: msg.username,
        text: msg.text,
        timestamp: msg.timestamp instanceof Date ? msg.timestamp.getTime() : msg.timestamp
      })),
      timeLeft: classic!.duration - classic!.elapsedTime,
      startedAt: classic!.startedAt,
      topicId: classic!.topicId,
      duration: classic!.duration,
    });

    console.log(`🏠 ${username} joined classic room ${roomId} (${room.users.size}/2)`);

    if (room.users.size === 2 && !classic!.timer) {
      console.log(`🎯 Both users connected, starting timer`);
      startTimer(roomId, io, classicRooms);
    }
  });

  // ============ SEND MESSAGE ============
  socket.on('sendMessage', ({ roomId, message }: { roomId: string; message: any }) => {
    const classic = classicRooms.get(roomId);
    if (!classic) return;

    const msg = {
      userId: message.userId,
      username: message.username,
      text: message.text,
      timestamp: message.timestamp
    };
    classic.messages.push(msg);
    socket.to(roomId).emit('newMessage', msg);
  });

  // ============ TYPING ============
  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('userTyping', { userId: socket.id, isTyping });
  });

  // ============ END CLASSIC ============
  socket.on('endClassic', ({ roomId }: { roomId: string }) => {
    endClassic(roomId, io, rooms, classicRooms);
  });

  // ============ DISCONNECT ============
  socket.on('disconnect', () => {
    handleDisconnect(socket.id, io, rooms, classicRooms);
  });
}

// ============ START TIMER ============
function startTimer(roomId: string, io: any, classicRooms: Map<string, ClassicData>) {
  const classic = classicRooms.get(roomId);
  if (!classic || classic.timer) return;

  classic.timer = setInterval(() => {
    classic.elapsedTime++;
    const timeLeft = classic.duration - classic.elapsedTime;
    io.to(roomId).emit('timerUpdate', { timeLeft });

    if (timeLeft <= 0) {
      clearInterval(classic.timer!);
      classic.timer = null;
      io.to(roomId).emit('timerEnd', { roomId });
      endClassic(roomId, io, null, classicRooms);
    }
  }, 1000);
}

// ============ END CLASSIC ============
function endClassic(roomId: string, io: any, rooms: Map<string, RoomData> | null, classicRooms: Map<string, ClassicData>) {
  const classic = classicRooms.get(roomId);
  if (!classic) return;

  io.to(roomId).emit('classicEnded', {
    roomId,
    reason: 'completed',
    data: {
      roomId: classic.roomId,
      participants: classic.participants,
      topicId: classic.topicId,
      duration: classic.duration,
      analysisResult: classic.analysisResult,
      startedAt: classic.startedAt,
      endedAt: Date.now(),
      elapsedTime: classic.elapsedTime,
      messages: classic.messages.map((msg: any) => ({
        userId: msg.userId,
        username: msg.username,
        text: msg.text,
        timestamp: msg.timestamp instanceof Date ? msg.timestamp.getTime() : msg.timestamp
      })),
    }
  });

  if (classic.timer) {
    clearInterval(classic.timer);
    classic.timer = null;
  }
  if (classic.reconnectTimer) {
    clearTimeout(classic.reconnectTimer);
    classic.reconnectTimer = null;
  }

  const socketRoom = io.sockets.adapter.rooms.get(roomId);
  if (socketRoom) {
    for (const socketId of socketRoom) {
      io.sockets.sockets.get(socketId)?.leave(roomId);
    }
  }

  if (rooms) rooms.delete(roomId);
  classicRooms.delete(roomId);
  console.log(`🏁 Classic room cleaned up: ${roomId}`);
}

// ============ DISCONNECT HANDLER ============
function handleDisconnect(socketId: string, io: any, rooms: Map<string, RoomData>, classicRooms: Map<string, ClassicData>) {
  for (const [roomId, room] of rooms) {
    if (room.users.has(socketId)) {
      room.users.delete(socketId);
      console.log(`🔴 User disconnected from ${roomId}, ${room.users.size} remaining`);

      const classic = classicRooms.get(roomId);
      if (!classic) {
        rooms.delete(roomId);
        return;
      }

      // ✅ Only start timer if not already running
      if (!classic.reconnectTimer) {
        const remainingUserId = room.users.size > 0 ? Array.from(room.users)[0] : null;
        
        if (remainingUserId) {
          io.to(`user_${remainingUserId}`).emit('opponentDisconnected', {
            message: 'Opponent disconnected. Waiting 15 minutes for reconnect.'
          });
        }

        classic.reconnectTimer = setTimeout(() => {
          const currentRoom = rooms.get(roomId);
          // ✅ End if still less than 2 users after 15 minutes
          if (currentRoom && currentRoom.users.size < 2) {
            const remaining = Array.from(currentRoom.users)[0];
            if (remaining) {
              io.to(`user_${remaining}`).emit('opponentReconnectTimeout', {
                message: 'Opponent did not reconnect. Session ended.'
              });
            }
            endClassic(roomId, io, rooms, classicRooms);
          }
        }, 15 * 60 * 1000);
      }
      
      break;
    }
  }
}