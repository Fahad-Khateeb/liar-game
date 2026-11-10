// mobile/services/localStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Topic {
  id: number;
  title: string;
  category: string;
}

const CONVERSATION_KEY_PREFIX = 'conversation_';

// ============ Topic =============

export const getTopicById = async (id: number): Promise<Topic | null> => {
  const data = await AsyncStorage.getItem('topics');
  if (!data) return null;
  const topics: Topic[] = JSON.parse(data);
  return topics.find(t => t.id === id) || null;
};

// ============ Topic Selection ============

export const setSelectedTopicId = (id: number) =>
  AsyncStorage.setItem('selectedTopicId', JSON.stringify(id));

export const getSelectedTopicId = async (): Promise<number | null> => {
  const data = await AsyncStorage.getItem('selectedTopicId');
  return data ? JSON.parse(data) : null;
};

// ============ Conversation Logs ============
export const saveConversation = async (roomId: string, data: any) => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('❌ Failed to save conversation:', error);
    return false;
  }
};

export const getConversation = async (roomId: string) => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('❌ Failed to read conversation:', error);
    return null;
  }
};

export const getAllConversations = async (mode?: 'classic' | 'challenge') => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const conversationKeys = keys.filter(key => key.startsWith(CONVERSATION_KEY_PREFIX));
    const logs = [];
    for (const key of conversationKeys) {
      const data = await AsyncStorage.getItem(key);
      if (data) {
        const log = JSON.parse(data);
        if (!mode || log.mode === mode) {
          logs.push(log);
        }
      }
    }
    return logs;
  } catch (error) {
    console.error('❌ Failed to list conversations:', error);
    return [];
  }
};

// ============ Reports ============
const ANALYSIS_REPORT_PREFIX = 'analysis_';

export const saveReportLocal = async (report: any) => {
  try {
    if (!report || !report.roomId) {
      console.error('❌ Invalid report - missing roomId');
      return false;
    }
    const key = `${ANALYSIS_REPORT_PREFIX}${report.roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(report));
    console.log('🧠 Analysis report saved locally:', report.roomId);
    return true;
  } catch (error) {
    console.error('❌ Failed to save Analysis report:', error);
    return false;
  }
};

export const getReportLocal = async (roomId: string) => {
  try {
    const key = `${ANALYSIS_REPORT_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) {
      console.log('❌ No Analysis report found for roomId:', roomId);
      return null;
    }
    console.log('✅ Analysis report found for roomId:', roomId);
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Failed to read Analysis report:', error);
    return null;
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

export const deleteExportRequest = async (roomId: string) => {
  const key = `${EXPORT_KEY_PREFIX}${roomId}`;
  await AsyncStorage.removeItem(key);
};

export const updateConversationExportStatus = async (
  roomId: string, 
  status: null | 'pending' | 'approved' | 'rejected',
  expiresAt?: string
) => {
  const log = await getConversation(roomId);
  if (log) {
    log.exportStatus = status;
    if (expiresAt) log.expiresAt = expiresAt;
    await saveConversation(roomId, log);
  }
};