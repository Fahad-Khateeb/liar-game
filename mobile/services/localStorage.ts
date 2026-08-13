// mobile/services/localStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const CONVERSATION_KEY_PREFIX = 'conversation_';

// ============ Conversation Logs (Classic & Challenge) ============
export const saveConversationLog = async (roomId: string, data: any) => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(data));
    console.log(`💾 ${data.mode || 'conversation'} saved locally:`, roomId);
    console.log('📝 Messages saved:', data.messages?.length || 0);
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

export const deleteConversationLog = async (roomId: string) => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    await AsyncStorage.removeItem(key);
    console.log('🗑️ Conversation deleted:', roomId);
  } catch (error) {
    console.error('❌ Failed to delete conversation:', error);
  }
};

export const conversationExists = async (roomId: string): Promise<boolean> => {
  try {
    const key = `${CONVERSATION_KEY_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    return data !== null;
  } catch (error) {
    return false;
  }
};

// ============ 🧠 Analysis Reports ============
const ANALYSIS_REPORT_PREFIX = 'analysis_';

export const saveAnalysisReport = async (roomId: string, data: any) => {
  try {
    const key = `${ANALYSIS_REPORT_PREFIX}${roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(data));
    console.log('🧠 Analysis report saved locally:', roomId);
    return true;
  } catch (error) {
    console.error('❌ Failed to save Analysis report:', error);
    return false;
  }
};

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

export const getAllAnalysisReports = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const reportKeys = keys.filter(key => key.startsWith(ANALYSIS_REPORT_PREFIX));
    const reports = [];
    for (const key of reportKeys) {
      const data = await AsyncStorage.getItem(key);
      if (data) {
        reports.push(JSON.parse(data));
      }
    }
    console.log('📋 Found Analysis reports:', reports.length);
    return reports;
  } catch (error) {
    console.error('❌ Failed to list Analysis reports:', error);
    return [];
  }
};

export const deleteAnalysisReport = async (roomId: string) => {
  try {
    const key = `${ANALYSIS_REPORT_PREFIX}${roomId}`;
    await AsyncStorage.removeItem(key);
    console.log('🗑️ Analysis report deleted:', roomId);
    return true;
  } catch (error) {
    console.error('❌ Failed to delete Analysis report:', error);
    return false;
  }
};

export const analysisReportExists = async (roomId: string): Promise<boolean> => {
  try {
    const key = `${ANALYSIS_REPORT_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    return data !== null;
  } catch (error) {
    return false;
  }
};

export const getUserAnalysisReports = async (userId: string) => {
  try {
    const reports = await getAllAnalysisReports();
    const userReports = reports.filter((report: any) => report.userId === userId);
    console.log(`📋 Found ${userReports.length} reports for user ${userId}`);
    return userReports;
  } catch (error) {
    console.error('❌ Failed to get user reports:', error);
    return [];
  }
};

export const getLatestAnalysisReport = async () => {
  try {
    const reports = await getAllAnalysisReports();
    if (reports.length === 0) return null;
    const sorted = reports.sort((a: any, b: any) => 
      new Date(b.createdAt || b.savedAt).getTime() - new Date(a.createdAt || a.savedAt).getTime()
    );
    return sorted[0] || null;
  } catch (error) {
    console.error('❌ Failed to get latest report:', error);
    return null;
  }
};

export const syncAnalysisReport = async (report: any) => {
  if (!report || !report.roomId) {
    console.error('❌ Invalid report for sync - missing roomId');
    return false;
  }
  return await saveAnalysisReport(report.roomId, report);
};

export const clearAllAnalysisReports = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const reportKeys = keys.filter(key => key.startsWith(ANALYSIS_REPORT_PREFIX));
    for (const key of reportKeys) {
      await AsyncStorage.removeItem(key);
    }
    console.log('🧹 All Analysis reports cleared');
    return true;
  } catch (error) {
    console.error('❌ Failed to clear reports:', error);
    return false;
  }
};