// backend/src/socket/matchmaking.ts
import { SocketContext } from './types';

export function handleMatchmaking(ctx: SocketContext) {
  const { socket, io, matchmakingQueue } = ctx;

  socket.on('joinQueue', (data: {
    userId: string;
    username: string;
    topicId: string | null;
    topicTitle: string | null;
    duration: number | null;
  }) => {
    const isChallenge = data.duration === null;
    console.log(`📋 ${data.username} queued: ${isChallenge ? 'challenge' : 'classic'}`);

    // Find match
    let match = matchmakingQueue.find(q =>
      q.topicId === data.topicId &&
      q.userId !== data.userId &&
      q.duration === data.duration
    );

    if (match) {
      // Remove match from queue
      const index = matchmakingQueue.findIndex(q => q.socketId === match!.socketId);
      if (index !== -1) matchmakingQueue.splice(index, 1);

      const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

      const payload = {
        roomId,
        yourId: data.userId,
        opponent: match.username,
        opponentId: match.userId,
        you: data.username,
        topicId: data.topicId,
        duration: data.duration
      };

      const opponentPayload = {
        roomId,
        opponent: data.username,
        opponentId: data.userId,    
        you: match.username,
        yourId: match.userId,
        topicId: data.topicId,
        duration: data.duration
      };

      // Emit to both users
      if (isChallenge) {
        io.to(match.socketId).emit('challengeFound', opponentPayload);
        socket.emit('challengeFound', payload);
      } else {
        io.to(match.socketId).emit('classicFound', opponentPayload);
        socket.emit('classicFound', payload);
      }

      console.log(`🎯 ${isChallenge ? 'challenge' : 'classic'} match found! Room: ${roomId}`);

    } else {
      matchmakingQueue.push({
        ...data,
        socketId: socket.id
      });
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
}