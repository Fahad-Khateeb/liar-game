// services/localStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const DEBATE_KEY_PREFIX = 'debate_';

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