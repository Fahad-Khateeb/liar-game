import express from 'express';
import cors from 'cors';
import { config } from './config';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import http from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import topicRoutes from './routes/topicRoutes';
import historyRoutes from './routes/historyRoutes';
import ConversationHistory from './models/ConversationHistory';
import forumRoutes from './routes/forumRoutes';
import analysisRoutes from './routes/analysisRoutes'; 

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: '*',
    credentials: true
  }
});

// MongoDB connection
mongoose.connect(config.mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/users', userRoutes);
app.use('/api', analysisRoutes); 

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
});

// Notification Test
app.get('/api/test-notification/:userId', (req, res) => {
  const { userId } = req.params;
  console.log(`🧪 Testing notification for user ${userId}`);
  
  io.to(`user_${userId}`).emit('exportRequested', {
    roomId: 'test_room',
    requestedBy: 'Test User',
    requestedAt: new Date(),
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    isInConversation: false
  });
  
  res.json({ message: 'Test notification sent to user room' });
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
  participants: { userId: string; username: string }[];
  messages: any[];
  topic: { id: string; title: string; duration: number; category: string };
  timer: NodeJS.Timeout | null;
  timeLeft: number;
}

const rooms: Map<string, RoomData> = new Map();
const activeConversations: Map<string, Set<string>> = new Map();

// ============ Room Helpers ============
function getRoom(roomId: string): RoomData {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      users: new Set(),
      participants: [],
      messages: [],
      topic: { id: 'unknown', title: 'Conversation Topic', duration: 300, category: 'general' },
      timer: null,
      timeLeft: 0
    });
  }
  return rooms.get(roomId)!;
}

// ============ Save Conversation History ============
async function saveConversationHistory(roomId: string, room: RoomData) {
  try {
    const existing = await ConversationHistory.findOne({ roomId });
    if (existing) {
      console.log(`📜 Conversation history already exists for room ${roomId}`);
      return;
    }
    
    const duration = room.topic.duration - room.timeLeft;
    
    const conversationHistory = new ConversationHistory({
      roomId,
      topic: {
        id: room.topic.id || 'unknown',
        title: room.topic.title || 'Unknown topic',
        category: room.topic.category || 'general'
      },
      participants: room.participants.map((p) => ({
        userId: p.userId,
        username: p.username,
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
    
    await conversationHistory.save();
    console.log(`💾 Conversation history saved for room ${roomId} with ${room.messages.length} messages`);
  } catch (error) {
    console.error('Error saving conversation history:', error);
  }
}

// ============ Timer Functions ============
function startTimer(roomId: string) {
  const room = getRoom(roomId);
  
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
      
      saveConversationHistory(roomId, room);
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

// ============ End Conversation ============
function endConversation(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) {
    console.log(`⚠️ Room ${roomId} not found`);
    return;
  }
  
  console.log(`🏁 Ending conversation: ${roomId}`);
  
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
  
  saveConversationHistory(roomId, room);
  io.to(roomId).emit('conversationEnded', { roomId });
  
  const socketRoom = io.sockets.adapter.rooms.get(roomId);
  if (socketRoom) {
    for (const socketId of socketRoom) {
      io.sockets.sockets.get(socketId)?.leave(roomId);
    }
  }
  
  rooms.delete(roomId);
  console.log(`🏁 Conversation cleaned up: ${roomId}`);
}

// ============ Socket.io ============
// ✅ Socket authentication middleware using config
io.use((socket, next) => {
  const token = socket.handshake.auth.token || socket.handshake.query.token;
  
  // ✅ Only log auth attempts, not every connection
  if (!token) {
    console.log('❌ Socket auth failed: No token provided');
    return next(new Error('Authentication required'));
  }
  
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { userId: string };
    socket.data.userId = decoded.userId;
    // ✅ Remove the success log - it's too noisy
    // console.log(`✅ Socket authenticated for user: ${decoded.userId}`);
    next();
  } catch (error: any) {
    console.log('❌ Socket auth failed:', error.message);
    return next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.data.userId;
  
  // ✅ Only log new connections
  if (userId) {
    console.log(`🟢 User connected: ${userId}`);
  } else {
    console.log('🟢 Socket connected (unauthenticated)');
  }

  // ✅ Join user's personal room - check if already joined
  if (userId) {
    const roomName = `user_${userId}`;
    const room = io.sockets.adapter.rooms.get(roomName);
    const isAlreadyInRoom = room?.has(socket.id);
    
    if (!isAlreadyInRoom) {
      socket.join(roomName);
      // ✅ Only log when joining a new room
      console.log(`🔗 User ${userId} joined room`);
    }
    socket.emit('authenticated', { success: true });
  }

  // ✅ Manual authenticate for fallback (when token wasn't sent)
  socket.on('authenticate', (userId: string) => {
    socket.data.userId = userId;
    socket.join(`user_${userId}`);
    console.log(`🔗 User ${userId} joined room user_${userId}`);
    socket.emit('authenticated', { success: true });
  });

  // ============ Matchmaking ============
  socket.on('joinQueue', (data: { userId: string; username: string; topicId: string; topicTitle: string; duration: number; topicCategory?: string }) => {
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
      
      const room = getRoom(roomId);
      room.topic = {
        id: data.topicId,
        title: data.topicTitle,
        duration: data.duration,
        category: data.topicCategory || 'general'
      };
      
      socket.join(roomId);
      const matchedSocket = io.sockets.sockets.get(match.socketId);
      if (matchedSocket) matchedSocket.join(roomId);
      
      const matchData = (opponent: string, opponentId: string) => ({
        roomId,
        topic: { id: data.topicId, title: data.topicTitle, category: data.topicCategory || 'general' },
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

  // ============ Conversation ============
  socket.on('joinConversation', ({ roomId, userId, username }: { roomId: string; userId: string; username: string }) => {
    socket.join(roomId);

    // ✅ Add user to their personal room for notifications
    socket.join(`user_${userId}`);
    
    console.log(`🏠 User ${socket.id} joined conversation room: ${roomId}`);
    
    const room = getRoom(roomId);
    room.users.add(socket.id);

    console.log(`🏠 User ${socket.id} joined conversation room: ${roomId}`);
    
    const existing = room.participants.find(p => p.userId === userId);
    if (!existing) {
      room.participants.push({
        userId,
        username,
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

  socket.on('leaveConversation', ({ roomId }: { roomId: string }) => {
    console.log(`🚪 User ${socket.id} leaving conversation room: ${roomId}`);
    endConversation(roomId);
  });

  socket.on('endConversation', ({ roomId }: { roomId: string }) => {
    console.log(`🔄 Manual end conversation by user ${socket.id}`);
    endConversation(roomId);
  });

  // ============ Messages ============
  socket.on('sendMessage', ({ roomId, message }: { roomId: string; message: any }) => {
    console.log(`📨 Message in room ${roomId}: ${message.text}`);
    const room = getRoom(roomId);
    room.messages.push({
      userId: message.userId,
      username: message.username,
      text: message.text,
      timestamp: new Date()
    });
    socket.to(roomId).emit('newMessage', { ...message, timestamp: new Date() });
  });

  // ============ Typing ============
  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('userTyping', { userId: socket.id, isTyping });
  });

  // ============ Active Conversation Tracking ============
  socket.on('conversationActive', ({ roomId, userId }: { roomId: string; userId: string }) => {
    if (!activeConversations.has(roomId)) {
      activeConversations.set(roomId, new Set());
    }
    activeConversations.get(roomId)!.add(userId);
    console.log(`🔵 User ${userId} active in conversation ${roomId}`);
  });

  socket.on('conversationInactive', ({ roomId, userId }: { roomId: string; userId: string }) => {
    const room = activeConversations.get(roomId);
    if (room) {
      room.delete(userId);
      if (room.size === 0) {
        activeConversations.delete(roomId);
      }
    }
    console.log(`🔴 User ${userId} inactive in conversation ${roomId}`);
  });

  // ============ Disconnect ============
  socket.on('disconnect', () => {
    console.log(`🔴 User disconnected: ${socket.id}`);
    
    for (const [roomId, room] of rooms) {
      if (room.users.has(socket.id)) {
        console.log(`   User was in room ${roomId}, ending conversation`);
        endConversation(roomId);
        break;
      }
    }
    
    const index = matchmakingQueue.findIndex(q => q.socketId === socket.id);
    if (index !== -1) {
      console.log(`   Removed from queue: ${matchmakingQueue[index].username}`);
      matchmakingQueue.splice(index, 1);
    }
  });
});

app.set('io', io);
app.set('activeConversations', activeConversations);

// ============ Server Listen ============
server.listen(Number(config.port), config.host, () => {
  console.log(`🚀 Backend running on http://${config.host}:${config.port}`);
  console.log(`   For phone: http://${config.host}:${config.port}`);
});

export { app, server };