// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import { config } from './config';
import mongoose from 'mongoose';
import http from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import topicRoutes from './routes/topicRoutes';
import forumRoutes from './routes/forumRoutes';
import analysisRoutes from './routes/analysisRoutes';
import { setupSocketIO } from './socket/index';
import exportRoutes from './routes/exportRoutes';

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
app.use('/api/forum', forumRoutes);
app.use('/api/users', userRoutes);
app.use('/api', analysisRoutes);
app.use('/api/export', exportRoutes);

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

// Setup Socket.IO
setupSocketIO(io);

app.set('io', io);

// Server Listen
server.listen(Number(config.port), config.host, () => {
  console.log(`🚀 Backend running on http://${config.host}:${config.port}`);
  console.log(`   For phone: http://${config.host}:${config.port}`);
});

export { app, server };