// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import { config } from './config';
import mongoose from 'mongoose';
import http from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import configRoutes from './routes/configRoutes';
import forumRoutes from './routes/forumRoutes';
import analysisRoutes from './routes/analysisRoutes';
import { setupSocketIO } from './socket/index';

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
app.use('/api/config', configRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/users', userRoutes);
app.use('/api', analysisRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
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