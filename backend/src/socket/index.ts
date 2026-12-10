// backend/src/socket/index.ts
import { Server, Socket } from 'socket.io';
import { config } from '../config';
import jwt from 'jsonwebtoken';
import { RoomData } from '../types';
import { handleMatchmaking } from './matchmaking';
import { handleClassic } from './classic';
import { handleChallenge } from './challenge';

export function setupSocketIO(io: Server) {
  const rooms: Map<string, RoomData> = new Map();
  const matchmakingQueue: any[] = [];

  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      console.log('❌ Socket auth failed: No token provided');
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch (error: any) {
      console.log('❌ Socket auth failed:', error.message);
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId;

    if (userId) {
      socket.join(`user_${userId}`);
      console.log(`🟢 User ${userId} connected`);
    }

    socket.on('joinUserRoom', (userId: string) => {
      socket.join(`user_${userId}`);
    });

    socket.on('authenticate', (userId: string) => {
      socket.data.userId = userId;
      socket.join(`user_${userId}`);
      socket.emit('authenticated', { success: true });
      console.log(`🔑 User ${userId} authenticated`);
    });

    const ctx = { socket, io, rooms, matchmakingQueue };
    handleMatchmaking(ctx);
    handleClassic(ctx);
    handleChallenge(ctx);

    socket.on('disconnect', () => {
      console.log(`🔴 User ${socket.data.userId} disconnected`);
    });
  });
}