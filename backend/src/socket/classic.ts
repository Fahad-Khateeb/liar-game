// backend/src/socket/classic.ts
import { SocketContext, RoomData } from './types';

export function handleClassic(ctx: SocketContext) {
  const { socket, io, rooms } = ctx;

  // Room storage
  if (!rooms) {
    console.error('❌ rooms map not found in context');
    return;
  }

  socket.on('joinClassic', ({ roomId, userId, username, topicId, duration }: {
    roomId: string;
    userId: string;
    username: string;
    topicId: string;
    duration: number;
  }) => {
    if (!roomId) {
      console.log('❌ joinClassic called with empty roomId');
      return;
    }

    let room = rooms.get(roomId);
    if (!room) {
      room = {
        users: new Set(),
        participants: [],
        messages: [],
        topic: { id: topicId, title: 'Conversation', duration: duration || 300, category: 'general' },
        timer: null,
        timeLeft: duration || 300,
        mode: 'classic',
        phase: 'declare',
        userProgress: new Map(),
        timers: { pick: null, declare: null, decide: null },
        timeLefts: { pick: 0, declare: 0, decide: 0 }
      };
      rooms.set(roomId, room);
      console.log(`📦 Room created: ${roomId}`);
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

    console.log(`🏠 User ${username} joined room ${roomId} (${room.users.size}/2)`);

    if (room.users.size === 2) {
      console.log(`🎯 Both users connected, starting timer`);
      startTimer(roomId, io, rooms);
    }
  });

  socket.on('sendMessage', ({ roomId, message }: { roomId: string; message: any }) => {
    const room = rooms.get(roomId);
    if (!room) return;

    room.messages.push({
      userId: message.userId,
      username: message.username,
      text: message.text,
      timestamp: new Date()
    });
    socket.to(roomId).emit('newMessage', { ...message, timestamp: new Date() });
  });

  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('userTyping', { userId: socket.id, isTyping });
  });

  socket.on('endConversation', ({ roomId }: { roomId: string }) => {
    endClassic(roomId, io, rooms);
  });

  socket.on('disconnect', () => {
    handleDisconnect(socket.id, io, rooms);
  });
}

function startTimer(roomId: string, io: any, rooms: Map<string, RoomData>) {
  const room = rooms.get(roomId);
  if (!room || room.users.size !== 2 || room.timer) return;

  let timeLeft = room.timeLeft || room.topic.duration;
  io.to(roomId).emit('timerUpdate', { timeLeft });

  room.timer = setInterval(() => {
    timeLeft--;
    room.timeLeft = timeLeft;
    io.to(roomId).emit('timerUpdate', { timeLeft });

    if (timeLeft <= 0) {
      clearInterval(room.timer!);
      room.timer = null;
      io.to(roomId).emit('timerEnd', { roomId });
      endClassic(roomId, io, rooms);
    }
  }, 1000);
}

function endClassic(roomId: string, io: any, rooms: Map<string, RoomData>) {
  const room = rooms.get(roomId);
  if(room?.mode === 'classic'){
  if (!room) return;

  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }

  if (room.reconnectTimer) {
    clearTimeout(room.reconnectTimer);
    room.reconnectTimer = undefined;
  }

  io.to(roomId).emit('conversationEnded', { roomId, reason: 'completed' });

  const socketRoom = io.sockets.adapter.rooms.get(roomId);
  if (socketRoom) {
    for (const socketId of socketRoom) {
      io.sockets.sockets.get(socketId)?.leave(roomId);
    }
  }

  rooms.delete(roomId);
  console.log(`🏁 Room cleaned up: ${roomId}`);
  }
}

function handleDisconnect(socketId: string, io: any, rooms: Map<string, RoomData>) {
  for (const [roomId, room] of rooms) {
    if (room.users.has(socketId)) {
      room.users.delete(socketId);
      console.log(`🔴 User disconnected from ${roomId}, ${room.users.size} remaining`);

      if (room.users.size === 0) {
        rooms.delete(roomId);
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
            endClassic(roomId, io, rooms);
          }
        }, 15 * 60 * 1000);
      }
      break;
    }
  }
}