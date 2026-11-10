// backend/src/socket/matchmaking.ts
import { SocketContext } from './types';
import { RoomData } from './types';

export function handleMatchmaking(ctx: SocketContext) {
  const { socket, io, matchmakingQueue, rooms } = ctx;

  socket.on('joinQueue', (data: {
    userId: string;
    username: string;
    topicId: number;
    duration: number;
  }) => {

    // Check if user is already in an active room
    const userId = data.userId;
    for (const [, room] of rooms) {
      if (room.participants.some((p: any) => p.userId === userId) && room.users.size > 0) {
        socket.emit('matchError', { 
          message: 'You are already in an active conversation. Please return to it or end it first.' 
        });
        return;
      }
    }

    const isChallenge = data.duration === null;
    console.log(`📋 ${data.username} queued: ${isChallenge ? 'challenge' : 'classic'}`);

    // Step 1: Try exact duration match
    let match = matchmakingQueue.find(q =>
      q.topicId === data.topicId &&
      q.userId !== data.userId &&
      q.duration === data.duration
    );

    // Step 2: If no exact match, find any match with same topic
    if (!match) {
      match = matchmakingQueue.find(q =>
        q.topicId === data.topicId &&
        q.userId !== data.userId
      );
      if (match) {
        console.log(`   No exact duration match, using: ${match.username} (${match.duration}s)`);
      }
    }

    if (match) {
      // Remove match from queue
      const index = matchmakingQueue.findIndex(q => q.socketId === match!.socketId);
      if (index !== -1) matchmakingQueue.splice(index, 1);

      const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

      const matchedDuration = (!isChallenge && data.duration !== null && match.duration !== null)
        ? Math.min(data.duration, match.duration)
        : data.duration;

      // Create room in rooms Map
      const room: RoomData = {
        users: new Set(),
        participants: [
          { userId: data.userId, username: data.username },
          { userId: match.userId, username: match.username }
        ],
        topicId: isChallenge ? null : data.topicId,
        duration: isChallenge ? null : matchedDuration,
      };
      rooms.set(roomId, room);

      // Challenge payload (5 values)
      const challengePayload = {
        roomId,
        userId: data.userId,
        username: data.username,
        opponentId: match.userId,
        opponent: match.username
      };

      const opponentChallengePayload = {
        roomId,
        userId: match.userId,
        username: match.username,
        opponentId: data.userId,
        opponent: data.username
      };

      const classicPayload = {
        roomId,
        userId: data.userId,
        username: data.username,
        opponentId: match.userId,
        opponent: match.username,
        topicId: data.topicId,
        duration: matchedDuration
      };

      const opponentClassicPayload = {
        roomId,
        userId: match.userId,
        username: match.username,
        opponentId: data.userId,
        opponent: data.username,
        topicId: data.topicId,
        duration: matchedDuration
      };

      // Emit found events
      if (isChallenge) {
        io.to(match.socketId).emit('challengeFound', opponentChallengePayload);
        socket.emit('challengeFound', challengePayload);
      } else {
        io.to(match.socketId).emit('classicFound', opponentClassicPayload);
        socket.emit('classicFound', classicPayload);
      }

      console.log(`🎯 ${isChallenge ? 'challenge' : 'classic'} match found! Room: ${roomId}, Duration: ${matchedDuration}s`);

    } else {
      matchmakingQueue.push({
        ...data,
        socketId: socket.id
      });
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