import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import http from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes';
import topicRoutes from './routes/topicRoutes';
import historyRoutes from './routes/historyRoutes';
import DebateHistory from './models/DebateHistory';
import forumRoutes from './routes/forumRoutes';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    credentials: true
  }
});

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/liar_game')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/forum', forumRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
});

// ============ Matchmaking Queue ============
interface QueuedUser {
  userId: string;
  username: string;
  topicId: string;
  topicTitle: string;
  duration: number;
  socketId: string;
}

let matchmakingQueue: QueuedUser[] = [];

// ============ Room Data Map ============
interface RoomData {
  users: Set<string>;
  participants: { userId: string; username: string; role: string }[];
  messages: any[];
  topic: { id: string; title: string; duration: number };
  timer: NodeJS.Timeout | null;
  timeLeft: number;
}

const rooms: Map<string, RoomData> = new Map();

// ============ Room Helpers ============
function getRoom(roomId: string): RoomData {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      users: new Set(),
      participants: [],
      messages: [],
      topic: { id: 'unknown', title: 'Debate Topic', duration: 300 },
      timer: null,
      timeLeft: 0
    });
  }
  return rooms.get(roomId)!;
}

// ============ Save Debate History ============
async function saveDebateHistory(roomId: string, room: RoomData) {
  try {
    const existing = await DebateHistory.findOne({ roomId });
    if (existing) {
      console.log(`📜 Debate history already exists for room ${roomId}`);
      return;
    }
    
    const duration = room.topic.duration - room.timeLeft;
    
    const debateHistory = new DebateHistory({
      roomId,
      topic: {
        id: room.topic.id || 'unknown',
        title: room.topic.title || 'Unknown topic'
      },
      participants: room.participants.map((p) => ({
        userId: p.userId,
        username: p.username,
        role: p.role || 'listener'
      })),
      messages: room.messages.map((m) => ({
        userId: m.userId,
        username: m.username,
        text: m.text,
        timestamp: m.timestamp || new Date()
      })),
      duration: duration,
      startedAt: new Date(Date.now() - duration * 1000),
      endedAt: new Date(),
      status: 'completed'
    });
    
    await debateHistory.save();
    console.log(`💾 Debate history saved for room ${roomId} with ${room.messages.length} messages`);
  } catch (error) {
    console.error('Error saving debate history:', error);
  }
}

// ============ Timer Functions ============
function startTimer(roomId: string) {
  const room = getRoom(roomId);

  console.log(`🔍 startTimer called for room ${roomId}`);
  console.log(`   Room exists: ${rooms.has(roomId)}`);
  console.log(`   Users: ${room.users.size}/2`);
  console.log(`   Topic duration: ${room.topic.duration}`);
  console.log(`   Timer exists: ${!!room.timer}`);
  
  if (room.users.size !== 2) {
    console.log(`⏱️ Cannot start: ${room.users.size}/2 users`);
    return;
  }
  if (room.timer) {
    console.log(`⏱️ Timer already running`);
    return;
  }
  
  const totalDuration = room.topic.duration;
  let timeLeft = room.timeLeft || totalDuration;
  
  console.log(`⏱️ Starting timer for ${roomId} (${totalDuration}s)`);
  io.to(roomId).emit('timerUpdate', { timeLeft });
  
  room.timer = setInterval(() => {
    timeLeft--;
    room.timeLeft = timeLeft;
    io.to(roomId).emit('timerUpdate', { timeLeft });
    
    if (timeLeft <= 0) {
      clearInterval(room.timer!);
      room.timer = null;
      io.to(roomId).emit('timerEnd', { roomId });
      
      saveDebateHistory(roomId, room);
      rooms.delete(roomId);
      console.log(`⏱️ Timer ended for ${roomId}`);
    }
  }, 1000);
}

function stopTimer(roomId: string) {
  const room = rooms.get(roomId);
  if (room?.timer) {
    clearInterval(room.timer);
    room.timer = null;
    console.log(`⏱️ Timer stopped for room ${roomId}`);
  }
}

// ============ End Debate ============
function endDebate(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) {
    console.log(`⚠️ Room ${roomId} not found`);
    return;
  }
  
  console.log(`🏁 Ending debate: ${roomId}`);
  
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
  
  saveDebateHistory(roomId, room);
  io.to(roomId).emit('debateEnded', { roomId });
  
  const socketRoom = io.sockets.adapter.rooms.get(roomId);
  if (socketRoom) {
    for (const socketId of socketRoom) {
      io.sockets.sockets.get(socketId)?.leave(roomId);
    }
  }
  
  rooms.delete(roomId);
  console.log(`🏁 Debate cleaned up: ${roomId}`);
}

// ============ Socket.io ============
io.on('connection', (socket) => {
  console.log('🟢 User connected:', socket.id);

  // ============ Matchmaking ============
  socket.on('joinQueue', (data: { userId: string; username: string; topicId: string; topicTitle: string; duration: number }) => {
    console.log(`📋 ${data.username} queued: ${data.topicTitle} (${data.duration}s)`);
    
    let match = matchmakingQueue.find(q =>
      q.topicId === data.topicId &&
      q.userId !== data.userId &&
      q.duration === data.duration
    );
    
    if (!match) {
      const sameTopic = matchmakingQueue.filter(q =>
        q.topicId === data.topicId && q.userId !== data.userId
      );
      if (sameTopic.length) {
        match = sameTopic.reduce((a, b) =>
          Math.abs(a.duration - data.duration) < Math.abs(b.duration - data.duration) ? a : b
        );
        console.log(`   Closest match: ${match.username} (${match.duration}s)`);
      }
    }
    
    if (match) {
      console.log(`🎯 MATCH FOUND! ${data.username} vs ${match.username}`);
      
      const index = matchmakingQueue.findIndex(q => q.socketId === match!.socketId);
      if (index !== -1) matchmakingQueue.splice(index, 1);
      
      const roomId = `${data.topicId}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      console.log(`   Room created: ${roomId}`);
      
      // Create room with topic data
      const room = getRoom(roomId);
      room.topic = {
        id: data.topicId,
        title: data.topicTitle,
        duration: data.duration
      };
      console.log(`   Room topic set:`, room.topic);
      console.log(`   Room data:`, rooms.get(roomId));
      
      socket.join(roomId);
      const matchedSocket = io.sockets.sockets.get(match.socketId);
      if (matchedSocket) matchedSocket.join(roomId);
      
      const matchData = (opponent: string, opponentId: string) => ({
        roomId,
        topic: { id: data.topicId, title: data.topicTitle },
        opponent,
        opponentId
      });
      
      io.to(match.socketId).emit('matchFound', matchData(data.username, data.userId));
      socket.emit('matchFound', matchData(match.username, match.userId));
      console.log(`   Match events emitted`);
      
    } else {
      matchmakingQueue.push({ ...data, socketId: socket.id });
      socket.emit('queued', { message: 'Waiting for opponent...' });
      console.log(`   Queue size: ${matchmakingQueue.length}`);
    }
  });
  
  socket.on('leaveQueue', () => {
    const index = matchmakingQueue.findIndex(q => q.socketId === socket.id);
    if (index !== -1) {
      const user = matchmakingQueue[index];
      console.log(`🚪 User left queue: ${user.username}`);
      matchmakingQueue.splice(index, 1);
    }
  });

  // ============ Debate ============
  socket.on('joinDebate', ({ roomId, userId, username }: { roomId: string; userId: string; username: string }) => {
    socket.join(roomId);
    console.log(`🏠 User ${socket.id} joined debate room: ${roomId}`);
    
    const room = getRoom(roomId);
    console.log(`   Room data:`, {
      users: [...room.users],
      topic: room.topic,
      timeLeft: room.timeLeft,
      timer: !!room.timer
    });
    room.users.add(socket.id);
    
    const existing = room.participants.find(p => p.userId === userId);
    if (!existing) {
      room.participants.push({
        userId,
        username,
        role: room.participants.length === 0 ? 'persuader' : 'listener'
      });
    }
    
    console.log(`   Room now has ${room.users.size} users`);
    
    if (room.users.size === 2) {
      console.log(`🎯 Both users connected, starting timer`);
      startTimer(roomId);
    } else {
      stopTimer(roomId);
    }
  });

  socket.on('leaveDebate', ({ roomId }: { roomId: string }) => {
    console.log(`🚪 User ${socket.id} leaving debate room: ${roomId}`);
    endDebate(roomId);
  });

  socket.on('endDebate', ({ roomId }: { roomId: string }) => {
    console.log(`🔄 Manual end debate by user ${socket.id}`);
    endDebate(roomId);
  });

  // ============ Messages ============
  socket.on('sendMessage', ({ roomId, message }: { roomId: string; message: any }) => {
    console.log(`📨 Message in room ${roomId}: ${message.text}`);
    const room = getRoom(roomId);
    if (!room) {
      console.log(`❌ Room ${roomId} not found!`);
      return;
    }
    room.messages.push({
      userId: message.userId,
      username: message.username,
      text: message.text,
      timestamp: new Date()
    });
    socket.to(roomId).emit('newMessage', { ...message, timestamp: new Date() });
    console.log(`   Message broadcast to room`);
  });

  // ============ Typing ============
  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('userTyping', { userId: socket.id, isTyping });
  });

  // ============ Disconnect ============
  socket.on('disconnect', () => {
    console.log(`🔴 User disconnected: ${socket.id}`);
    
    for (const [roomId, room] of rooms) {
      if (room.users.has(socket.id)) {
        console.log(`   User was in room ${roomId}, ending debate`);
        endDebate(roomId);
        break;
      }
    }
    
    const index = matchmakingQueue.findIndex(q => q.socketId === socket.id);
    if (index !== -1) {
      console.log(`   Removed from queue: ${matchmakingQueue[index].username}`);
      matchmakingQueue.splice(index, 1);
    }
  });

  // ============ Test Handler ============
  socket.on('testRoom', ({ roomId }: { roomId: string }) => {
    const room = io.sockets.adapter.rooms.get(roomId);
    socket.emit('roomInfo', { 
      users: room ? [...room] : [], 
      roomId 
    });
  });
});

// ============ Server Listen ============
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(Number(PORT), HOST, () => {
  console.log(`🚀 Backend running on http://${HOST}:${PORT}`);
  console.log(`   For phone: http://${HOST}:${PORT}`);
});