// backend/src/socket/index.ts
import { Server, Socket } from 'socket.io';
import { config } from '../config';
import jwt from 'jsonwebtoken';
import { RoomData } from './types';
import { handleMatchmaking } from './matchmaking';
import { handleClassic } from './classic';
import { handleChallenge } from './challenge';

export function setupSocketIO(io: Server) {
  const rooms: Map<string, RoomData> = new Map();
  const matchmakingQueue: any[] = [];

  // Auth middleware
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
    console.log(`🟢 Socket connected: ${socket.id}, userId: ${userId}`);
    
    if (userId) {
      socket.join(`user_${userId}`);
      const room = io.sockets.adapter.rooms.get(`user_${userId}`);
      console.log(`📤 user_${userId} room has ${room?.size || 0} sockets after join`);
    } else {
      console.log(`⚠️ Socket connected but no userId: ${socket.id}`);
    }

    socket.on('joinUserRoom', (userId: string) => {
      socket.join(`user_${userId}`);
      console.log(`📤 User ${userId} joined their private room`);
    });

    // Manual authenticate fallback
    socket.on('authenticate', (userId: string) => {
      socket.data.userId = userId;
      socket.join(`user_${userId}`);
      socket.emit('authenticated', { success: true });
      console.log(`🔑 User authenticated manually: ${userId}`);
    });

    socket.on('testExport', (data) => {
      console.log('🔔 Test export received:', data);
      
      // Get all rooms the sender is in
      const rooms = Array.from(socket.rooms);
      console.log('🔔 Sender rooms:', rooms);
      
      // Emit to all rooms the sender is in
      rooms.forEach(roomId => {
        if (roomId !== socket.id) { // Skip the socket ID room
          io.to(roomId).emit('exportRequested', {
            roomId: data.roomId,
            requestedBy: 'Test User',
            requestedByUsername: 'Test User',
            test: true
          });
        }
      });
      
      // Also emit to the specific user room
      const userId = socket.data.userId;
      if (userId) {
        io.to(`user_${userId}`).emit('exportRequested', {
          roomId: data.roomId,
          requestedBy: 'Test User',
          requestedByUsername: 'Test User',
          test: true
        });
      }
    });

    // Route events to handlers
    const ctx = { socket, io, rooms, matchmakingQueue };
    
    handleMatchmaking(ctx);
    handleClassic(ctx);
    handleChallenge(ctx);

    socket.on('disconnect', () => {
      console.log(`🔴 Socket disconnected: ${socket.id}, userId: ${socket.data.userId}`);
    });
  });
}