import { RoomData, ClassicData } from "../types";

// ============ START TIMER ============
export function startTimer(roomId: string, io: any, classicRooms: Map<string, ClassicData>) {
  const classic = classicRooms.get(roomId);
  if (!classic || classic.timer) return;

  const halfMark = Math.floor(classic.duration / 2);
  let halfEmitted = false;

  classic.timer = setInterval(() => {
    classic.elapsedTime++;
    const timeLeft = classic.duration - classic.elapsedTime;

    if (!halfEmitted && timeLeft === halfMark) {
      halfEmitted = true;
      io.to(roomId).emit('classicTimerSync', { timeLeft });
    }

    if (timeLeft <= 0) {
      clearInterval(classic.timer!);
      classic.timer = null;
      io.to(roomId).emit('timerEnd', { roomId });
      endClassic(roomId, io, null, classicRooms);
    }
  }, 1000);
}

// ============ END CLASSIC ============
export function endClassic(roomId: string, io: any, rooms: Map<string, RoomData> | null, classicRooms: Map<string, ClassicData>) {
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
export function handleDisconnect(socketId: string, io: any, rooms: Map<string, RoomData>, classicRooms: Map<string, ClassicData>) {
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