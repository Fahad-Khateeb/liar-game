// frontend/services/localStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchConfig } from './api';

// ============ Auth Token ============
export const setAuthToken = (token: string) => {
  console.log('💾 Saving token:', token);
  return AsyncStorage.setItem('authToken', token);
};

export const removeAuthToken = () => {
  return AsyncStorage.removeItem('authToken');
};

// ============ Config ============
const KEY = 'config_cache_v1';


export const getConfig = async () => {
  const cached = await AsyncStorage.getItem(KEY);
  if (cached) return JSON.parse(cached);
  return refreshConfig();
};
export const refreshConfig = async () => {
  const fresh = await fetchConfig();
  await AsyncStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
};

// ============ Topic =============

export const getTopicById = async (id: number) => {
  const config = await getConfig();
  return config.classic.topics.find((t: any) => t.id === id) ?? null;
};

// ============ Topic Selection ============

export const setSelectedTopicId = (id: number) =>
  AsyncStorage.setItem('selectedTopicId', JSON.stringify(id));

export const getSelectedTopicId = async (): Promise<number | null> => {
  const data = await AsyncStorage.getItem('selectedTopicId');
  return data ? JSON.parse(data) : null;
};

export const setSelectedDuration = (duration: number) =>
  AsyncStorage.setItem('selectedDuration', JSON.stringify(duration));

export const getSelectedDuration = async (): Promise<number | null> => {
  const data = await AsyncStorage.getItem('selectedDuration');
  return data ? JSON.parse(data) : null;
};

// ============ Conversation Logs ============
const PREFIX = 'conversation_';

export const saveConversation = async (s: any[]) =>
  AsyncStorage.setItem(`${PREFIX}${s[0]}`, JSON.stringify(s));

export const patchConversation = async (roomId: string, patch: Record<number, any>) => {
  const key = `${PREFIX}${roomId}`;
  const existing = JSON.parse(await AsyncStorage.getItem(key) || '[]');
  for (const i in patch) existing[i] = patch[i];
  await AsyncStorage.setItem(key, JSON.stringify(existing));
};

export const getConversation = async (roomId: string) => {
  const data = await AsyncStorage.getItem(`${PREFIX}${roomId}`);
  if (!data) return null;
  const s = JSON.parse(data);

  // Array form (post-morph): [roomId, participants, messages, topic, challengeData, startedAt, endedAt, report]
  // Object form (legacy or partial patches may have converted): return as-is
  if (!Array.isArray(s)) return s;

  return {
    roomId: s[0],
    participants: s[1].map((p: any) => ({ userId: p[0], username: p[1] })),
    messages: s[2],
    topic: s[3],         // challengeData present → challenge (0), absent → classic (1)
    challengeData: s[4],
    startedAt: s[5],
    elapsedTime: s[6] - s[5],
    endedAt: s[6],
    report: s[7],
    exportStatus: s[8] ?? null,
    requestedAt: s[9] ?? null,
  };
};

export const getAllConversations = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const convKeys = keys.filter(k => k.startsWith(PREFIX));
    const logs = await Promise.all(convKeys.map(k => getConversation(k.slice(PREFIX.length))));
    console.log("Emulator local storage data:", logs);
    return logs.filter(Boolean);
  } catch {
    return [];
  }
};

// ============ Export Requests ============
const EXPORT_KEY_PREFIX = 'export_';

export const saveExportRequest = async (roomId: string, data: any) => {
  const key = `${EXPORT_KEY_PREFIX}${roomId}`;
  await AsyncStorage.setItem(key, JSON.stringify(data));
};

export const getExportRequest = async (roomId: string) => {
  const key = `${EXPORT_KEY_PREFIX}${roomId}`;
  const data = await AsyncStorage.getItem(key);
  return data ? JSON.parse(data) : null;
};

// export const deleteExportRequest = async (roomId: string) => {
//   const key = `${EXPORT_KEY_PREFIX}${roomId}`;
//   await AsyncStorage.removeItem(key);
// };
// not being used yet for some reason test

export const updateConversationExportStatus = async (roomId: string, status: string | null, requestedAt?: number) => {
  const key = `${PREFIX}${roomId}`;
  const data = await AsyncStorage.getItem(key);
  if (!data) return;
  const s = JSON.parse(data);
  if (!Array.isArray(s)) return;
  s[8] = status;
  if (requestedAt !== undefined) s[9] = requestedAt;
  await AsyncStorage.setItem(key, JSON.stringify(s));
};