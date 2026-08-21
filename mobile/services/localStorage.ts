// mobile/services/localStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const CONVERSATION_KEY_PREFIX = 'conversation_';

// ============ Conversation Logs ============
export const saveConversationLog = async (roomId: string, data: any) => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(data));
    console.log(`💾 ${data.mode || 'conversation'} saved locally:`, roomId);
    console.log('📝 Messages saved:', data.messages?.length || 0);
    
    // ✅ Verify it was saved
    const saved = await AsyncStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;
    console.log('✅ Verified saved data roomId:', parsed?.roomId);
    console.log('✅ Verified saved data messages:', parsed?.messages?.length || 0);
    
    return true;
  } catch (error) {
    console.error('❌ Failed to save conversation:', error);
    return false;
  }
};

export const getConversationLog = async (roomId: string) => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) {
      console.log('❌ No conversation log found for roomId:', roomId);
      return null;
    }
    console.log('✅ Conversation log found for roomId:', roomId);
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Failed to read conversation:', error);
    return null;
  }
};

export const getAllConversationLogs = async (mode?: 'classic' | 'challenge') => {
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
    console.log(`📋 Found ${logs.length} conversation logs${mode ? ` (${mode})` : ''}`);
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
  status: 'pending' | 'approved' | 'rejected',
  expiresAt?: string
) => {
  const log = await getConversationLog(roomId);
  if (log) {
    log.exportStatus = status;
    if (expiresAt) log.expiresAt = expiresAt;
    await saveConversationLog(roomId, log);
  }
};