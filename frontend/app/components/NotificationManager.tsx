// frontend/app/components/NotificationManager.tsx

import React, { useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  updateConversationExportStatus,
  getConversation
} from '../services/localStorage';
import { getSocket, connectSocket, getMe, apiRequest } from '../services/api';
import { Socket } from 'socket.io-client';

const SHOWN_ALERTS_KEY = 'shownAlerts_v1';

export default function NotificationManager() {
  const navigation = useNavigation<any>();
  const socketRef = useRef<Socket | null>(null);
  const currentUserId = useRef<string | null>(null);
  const listenersSetup = useRef(false);
  const shownAlerts = useRef<Set<string>>(new Set());

  useEffect(() => {
    let socket: Socket | null = null;
    let isSetup = false;

    // ---------- PERSISTENCE ----------

    const loadShownAlerts = async () => {
      try {
        const data = await AsyncStorage.getItem(SHOWN_ALERTS_KEY);
        if (data) {
          const arr = JSON.parse(data);
          if (Array.isArray(arr)) shownAlerts.current = new Set(arr);
        }
      } catch {}
    };

    const markAlert = async (k: string) => {
      shownAlerts.current.add(k);
        await AsyncStorage.setItem(SHOWN_ALERTS_KEY, JSON.stringify([...shownAlerts.current]));
    };

    // ---------- HELPERS ----------

    const alertKey = (roomId: string, status: number) =>
      `${roomId}-${status}-${currentUserId.current}`;

    const getParticipantNames = async (roomId: string, userId: string) => {
      const conversation = await getConversation(roomId);
      const otherUser = conversation?.participants.find((p: any) => p.userId !== userId);
      return { otherName: otherUser?.username || 'The other participant' };
    };

    // ---------- ALERTS ----------

    const showExportRequest = async (data: any, userId: string) => {
      const k = alertKey(data.roomId, 0);
      if (shownAlerts.current.has(k)) return;
      await markAlert(k);
      const { otherName } = await getParticipantNames(data.roomId, userId);
      Alert.alert(
        '📤 Export Request',
        `${otherName} has requested to export the conversation.`,
        [
          { text: 'Later', style: 'cancel' },
          { text: 'View History', onPress: () => navigation.navigate('HistoryDetail', { roomId: data.roomId, refresh: true }) },
          { text: 'Approve Export', onPress: async () => {
              try {
                await apiRequest('/api/users/export/request', 'POST', { roomId: data.roomId, consent: true });
                await updateConversationExportStatus(data.roomId, 'approved');
                Alert.alert('✅ Approved', 'You have approved the export request.');
              } catch { Alert.alert('Error', 'Failed to approve.'); }
          }},
          { text: 'Reject Export', onPress: async () => {
              try {
                await apiRequest('/api/users/export/request', 'POST', { roomId: data.roomId, consent: false });
                await updateConversationExportStatus(data.roomId, 'rejected');
                Alert.alert('❌ Rejected', 'You have rejected the export request.');
              } catch { Alert.alert('Error', 'Failed to reject.'); }
          }}
        ]
      );
    };

    const showExportApproved = async (roomId: string, userId: string) => {
      const k = alertKey(roomId, 1);
      if (shownAlerts.current.has(k)) return;
      await markAlert(k);
      const { otherName } = await getParticipantNames(roomId, userId);
      Alert.alert(
        '✅ Export Approved!',
        `${otherName} approved your export request. You can now publish to the forum.`,
        [
          { text: 'Later', style: 'cancel' },
          { text: 'Publish to Forum', onPress: () => navigation.navigate('CreateForumPost', { roomId, postType: 'conversation', mode: 1 }) }
        ]
      );
    };

    const showExportRejected = async (roomId: string, userId: string) => {
      const k = alertKey(roomId, 2);
      if (shownAlerts.current.has(k)) return;
      await markAlert(k);
      const { otherName } = await getParticipantNames(roomId, userId);
      Alert.alert('❌ Export Rejected', `${otherName} declined your export request.`, [{ text: 'OK' }]);
    };

    // ---------- FETCH ----------

    const fetchPendingRequests = async () => {
      try {
        const response = await apiRequest('/api/users/export/requests', 'GET');
        const requests = response.requests || [];
        console.log('📤 Fetched export requests:', requests.length);

        const me = currentUserId.current;
        if (!me) return;

        for (const request of requests) {
          const { roomId, requestedBy, receivedBy, status } = request;

          if (status === 0 && receivedBy === me) {
            await showExportRequest({ roomId, requestedBy }, me);
          }
          if (status === 1 && requestedBy === me) {
            await showExportApproved(roomId, me);
          }
          if (status === 2 && requestedBy === me) {
            await showExportRejected(roomId, me);
          }
        }
      } catch {}
    };

    // ---------- SETUP ----------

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
        if (!currentUserId.current) return;
        await showExportRequest(data, currentUserId.current);
      });

      sock.on('exportResponse', async (data: any) => {
        console.log('📨 EXPORT RESPONSE RECEIVED:', data);
        await fetchPendingRequests();
      });

      const sub = AppState.addEventListener('change', async (s) => {
        if (s === 'active') await fetchPendingRequests();
      });

      const interval = setInterval(fetchPendingRequests, 5 * 60 * 1000);

      listenersSetup.current = true;
      isSetup = true;
      console.log('🔔 NotificationManager listeners active');

      (sock as any)._appStateSubscription = sub;
      (sock as any)._interval = interval;
    };

    // ---------- SEQUENCED INIT (single source of truth) ----------

    const init = async () => {
      // 1. Load persisted alert keys FIRST — nothing else runs until this completes
      await loadShownAlerts();

      // 2. Check login
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      // 3. Connect socket
      const existing = getSocket();
      if (existing?.connected) {
        socket = existing;
        setup(socket);
        return;
      }

      socket = await connectSocket();
      if (socket?.connected) {
        setup(socket);
      } else {
        socket?.on('connect', () => {
          if (socket && !isSetup) setup(socket);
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