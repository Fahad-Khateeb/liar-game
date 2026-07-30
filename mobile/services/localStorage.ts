// mobile/services/localStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const DEBATE_KEY_PREFIX = 'debate_';

// ============ Debate Logs ============
export const saveDebateLog = async (roomId: string, data: any) => {
  try {
    const key = `${DEBATE_KEY_PREFIX}${roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(data));
    console.log('💾 Debate saved locally:', roomId);
    console.log('📝 Messages saved:', data.messages?.length || 0);
    return true;
  } catch (error) {
    console.error('❌ Failed to save debate:', error);
    return false;
  }
};

export const getDebateLog = async (roomId: string) => {
  try {
    const key = `${DEBATE_KEY_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) {
      console.log('❌ No debate log found for roomId:', roomId);
      return null;
    }
    console.log('✅ Debate log found for roomId:', roomId);
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Failed to read debate:', error);
    return null;
  }
};

export const getAllDebateLogs = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const debateKeys = keys.filter(key => key.startsWith(DEBATE_KEY_PREFIX));
    const logs = [];
    for (const key of debateKeys) {
      const data = await AsyncStorage.getItem(key);
      if (data) {
        logs.push(JSON.parse(data));
      }
    }
    console.log('📋 Found debate logs:', logs.length);
    return logs;
  } catch (error) {
    console.error('❌ Failed to list debates:', error);
    return [];
  }
};

export const deleteDebateLog = async (roomId: string) => {
  try {
    const key = `${DEBATE_KEY_PREFIX}${roomId}`;
    await AsyncStorage.removeItem(key);
    console.log('🗑️ Debate deleted:', roomId);
  } catch (error) {
    console.error('❌ Failed to delete debate:', error);
  }
};

export const debateExists = async (roomId: string): Promise<boolean> => {
  try {
    const key = `${DEBATE_KEY_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    return data !== null;
  } catch (error) {
    return false;
  }
};

// ============ 🧠 NeuroBiber Reports ============
const NEUROBIBER_REPORT_PREFIX = 'neurobiber_report_';

/**
 * Save a NeuroBiber analysis report locally
 * @param roomId - The debate room ID
 * @param data - The report data to save
 * @returns boolean indicating success
 */
export const saveNeuroBiberReport = async (roomId: string, data: any) => {
  try {
    const key = `${NEUROBIBER_REPORT_PREFIX}${roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(data));
    console.log('🧠 NeuroBiber report saved locally:', roomId);
    return true;
  } catch (error) {
    console.error('❌ Failed to save NeuroBiber report:', error);
    return false;
  }
};

export const saveReportLocal = async (report: any) => {
  try {
    if (!report || !report.roomId) {
      console.error('❌ Invalid report - missing roomId');
      return false;
    }
    
    const key = `${NEUROBIBER_REPORT_PREFIX}${report.roomId}`;
    await AsyncStorage.setItem(key, JSON.stringify(report));
    console.log('🧠 NeuroBiber report saved locally:', report.roomId);
    return true;
  } catch (error) {
    console.error('❌ Failed to save NeuroBiber report:', error);
    return false;
  }
};

/**
 * Get a NeuroBiber report by roomId from local storage
 * @param roomId - The debate room ID
 * @returns The report or null if not found
 */
export const getReportLocal = async (roomId: string) => {
  try {
    const key = `${NEUROBIBER_REPORT_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) {
      console.log('❌ No NeuroBiber report found for roomId:', roomId);
      return null;
    }
    console.log('✅ NeuroBiber report found for roomId:', roomId);
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Failed to read NeuroBiber report:', error);
    return null;
  }
};

/**
 * Get all NeuroBiber reports from local storage
 * @returns Array of all reports
 */
export const getAllNeuroBiberReports = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const reportKeys = keys.filter(key => key.startsWith(NEUROBIBER_REPORT_PREFIX));
    const reports = [];
    for (const key of reportKeys) {
      const data = await AsyncStorage.getItem(key);
      if (data) {
        reports.push(JSON.parse(data));
      }
    }
    console.log('📋 Found NeuroBiber reports:', reports.length);
    return reports;
  } catch (error) {
    console.error('❌ Failed to list NeuroBiber reports:', error);
    return [];
  }
};

/**
 * Delete a NeuroBiber report from local storage
 * @param roomId - The debate room ID
 * @returns boolean indicating success
 */
export const deleteNeuroBiberReport = async (roomId: string) => {
  try {
    const key = `${NEUROBIBER_REPORT_PREFIX}${roomId}`;
    await AsyncStorage.removeItem(key);
    console.log('🗑️ NeuroBiber report deleted:', roomId);
    return true;
  } catch (error) {
    console.error('❌ Failed to delete NeuroBiber report:', error);
    return false;
  }
};

/**
 * Check if a NeuroBiber report exists locally
 * @param roomId - The debate room ID
 * @returns boolean indicating if report exists
 */
export const neuroBiberReportExists = async (roomId: string): Promise<boolean> => {
  try {
    const key = `${NEUROBIBER_REPORT_PREFIX}${roomId}`;
    const data = await AsyncStorage.getItem(key);
    return data !== null;
  } catch (error) {
    return false;
  }
};

/**
 * Get all NeuroBiber reports for a specific user
 * @param userId - The user ID to filter by
 * @returns Array of reports for the user
 */
export const getUserNeuroBiberReports = async (userId: string) => {
  try {
    const reports = await getAllNeuroBiberReports();
    const userReports = reports.filter((report: any) => report.userId === userId);
    console.log(`📋 Found ${userReports.length} reports for user ${userId}`);
    return userReports;
  } catch (error) {
    console.error('❌ Failed to get user reports:', error);
    return [];
  }
};

/**
 * Get the most recent NeuroBiber report
 * @returns The most recent report or null
 */
export const getLatestNeuroBiberReport = async () => {
  try {
    const reports = await getAllNeuroBiberReports();
    if (reports.length === 0) return null;
    
    // Sort by createdAt descending and get the first
    const sorted = reports.sort((a: any, b: any) => 
      new Date(b.createdAt || b.savedAt).getTime() - new Date(a.createdAt || a.savedAt).getTime()
    );
    return sorted[0] || null;
  } catch (error) {
    console.error('❌ Failed to get latest report:', error);
    return null;
  }
};

/**
 * Sync a report from server to local storage
 * @param report - The report from server (should contain roomId)
 * @returns boolean indicating success
 */
export const syncNeuroBiberReport = async (report: any) => {
  if (!report || !report.roomId) {
    console.error('❌ Invalid report for sync - missing roomId');
    return false;
  }
  return await saveNeuroBiberReport(report.roomId, report);
};

/**
 * Clear all NeuroBiber reports from local storage
 * @returns boolean indicating success
 */
export const clearAllNeuroBiberReports = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const reportKeys = keys.filter(key => key.startsWith(NEUROBIBER_REPORT_PREFIX));
    for (const key of reportKeys) {
      await AsyncStorage.removeItem(key);
    }
    console.log('🧹 All NeuroBiber reports cleared');
    return true;
  } catch (error) {
    console.error('❌ Failed to clear reports:', error);
    return false;
  }
};