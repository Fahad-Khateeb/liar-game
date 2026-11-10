// mobile/app/components/NotificationManager.tsx

import React, { useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  updateConversationExportStatus,
  getConversation
} from '../../../mobile/services/localStorage';
import { getSocket, connectSocket, getMe, apiRequest } from '../../services/api';
import { Socket } from 'socket.io-client';

export default function NotificationManager() {
  const navigation = useNavigation<any>();
  const socketRef = useRef<Socket | null>(null);
  const currentUserId = useRef<string | null>(null);
  const listenersSetup = useRef(false);

  useEffect(() => {
    let socket: Socket | null = null;
    let isSetup = false;

    const getParticipantNames = async (roomId: string, userId: string) => {
      const conversation = await getConversation(roomId);
      const otherUser = conversation?.participants.find((p: any) => p.userId !== userId);
      const currentUser = conversation?.participants.find((p: any) => p.userId === userId);
      return {
        otherName: otherUser?.username || 'The other participant',
        currentName: currentUser?.username || 'You'
      };
    };

    const showExportRequest = async (data: any, userId: string) => {
      const { otherName } = await getParticipantNames(data.roomId, userId);
      Alert.alert(
        '📤 Export Request',
        `${otherName} has requested to export the conversation.`,
        [
          { text: 'Later', style: 'cancel' },
          { 
            text: 'View History', 
            onPress: () => navigation.navigate('HistoryDetail', { roomId: data.roomId, refresh: true })
          },
          { 
            text: 'Approve Export', 
            onPress: async () => {
              try {
                await apiRequest('/api/users/export/request', 'POST', { 
                  roomId: data.roomId, 
                  consent: true 
                });
                await updateConversationExportStatus(data.roomId, 'approved');
                Alert.alert('✅ Approved', 'You have approved the export request.');
              } catch (error) {
                Alert.alert('Error', 'Failed to approve.');
              }
            }
          },
          { 
            text: 'Reject Export', 
            onPress: async () => {
              try {
                await apiRequest('/api/users/export/request', 'POST', { 
                  roomId: data.roomId, 
                  consent: false 
                });
                await updateConversationExportStatus(data.roomId, 'rejected');
                Alert.alert('❌ Rejected', 'You have rejected the export request.');
              } catch (error) {
                Alert.alert('Error', 'Failed to reject.');
              }
            }
          }
        ]
      );
    };

    const showExportApproved = async (roomId: string, userId: string) => {
      const { otherName } = await getParticipantNames(roomId, userId);
      Alert.alert(
        '✅ Export Approved!',
        `${otherName} approved your export request. You can now publish to the forum.`,
        [
          { text: 'Later', style: 'cancel' },
          { 
            text: 'Publish to Forum', 
            onPress: () => {
              navigation.navigate('CreateForumPost', { 
                roomId: roomId,
                postType: 'conversation',
                mode: 'classic'
              });
            }
          }
        ]
      );
    };

    const showExportRejected = async (roomId: string, userId: string) => {
      const { otherName } = await getParticipantNames(roomId, userId);
      Alert.alert('❌ Export Rejected', `${otherName} declined your export request.`, [{ text: 'OK' }]);
    };

    const fetchPendingRequests = async () => {
      try {
        const response = await apiRequest('/api/users/export/requests', 'GET');
        const requests = response.requests || [];
        console.log('📤 Fetched export requests:', requests.length);

        for (const request of requests) {
          const { roomId, requestedBy, receivedBy, requestedAt, expiresAt, status } = request;
          const now = Date.now();

          if (status === 0 && now > expiresAt) {
            await updateConversationExportStatus(roomId, 'approved');
            console.log(`🔄 Auto-approved export for room: ${roomId}`);
            await apiRequest('/api/users/export/request', 'POST', {
              roomId,
              consent: true
            });
            continue;
          }

          if (status === 0 && receivedBy === currentUserId.current) {
            await showExportRequest({ roomId, requestedBy, requestedAt, expiresAt }, currentUserId.current!);
          }

          if (status === 1) {
            await showExportApproved(roomId, currentUserId.current!);
          }

          if (status === 2) {
            await showExportRejected(roomId, currentUserId.current!);
          }
        }
      } catch (error) {
        // silent fail
      }
    };

    const setup = (sock: Socket) => {
      if (listenersSetup.current) return;
      
      socketRef.current = sock;
      
      getMe().then(user => {
        if (user?._id) {
          currentUserId.current = user._id;
          sock.emit('authenticate', user._id);
          sock.emit('joinUserRoom', user._id);
          console.log('🔔 NotificationManager authenticated');
          fetchPendingRequests();
        }
      }).catch(() => console.log('❌ Auth failed'));

      sock.on('exportRequested', async (data: any) => {
        console.log('📨 EXPORT REQUEST RECEIVED:', data);
        await fetchPendingRequests();
        if (currentUserId.current) {
          await showExportRequest(data, currentUserId.current);
        }
      });

      sock.on('exportResponse', async (data: any) => {
        console.log('📨 EXPORT RESPONSE RECEIVED:', data);
        await fetchPendingRequests();
        if (currentUserId.current) {
          if (data.status === 1) {
            await showExportApproved(data.roomId, currentUserId.current);
          } else if (data.status === 2) {
            await showExportRejected(data.roomId, currentUserId.current);
          }
        }
      });

      const subscription = AppState.addEventListener('change', async (nextAppState) => {
        if (nextAppState === 'active') {
          await fetchPendingRequests();
        }
      });

      const interval = setInterval(() => {
        fetchPendingRequests();
      }, 5 * 60 * 1000);

      listenersSetup.current = true;
      isSetup = true;
      console.log('🔔 NotificationManager listeners active');

      (sock as any)._appStateSubscription = subscription;
      (sock as any)._interval = interval;
    };

    const init = async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const existingSocket = getSocket();
      if (existingSocket?.connected) {
        socket = existingSocket;
        setup(socket);
        return;
      }

      socket = await connectSocket();
      if (socket?.connected) {
        setup(socket);
      } else {
        socket?.on('connect', () => {
          if (socket && !isSetup) {
            setup(socket);
          }
        });
      }
    };

    init();

    return () => {
      if (socket) {
        const sub = (socket as any)._appStateSubscription;
        if (sub) sub.remove();
        const interval = (socket as any)._interval;
        if (interval) clearInterval(interval);
        socket.off('exportRequested');
        socket.off('exportResponse');
        socket.off('connect');
        listenersSetup.current = false;
      }
    };
  }, []);

  return null;
}