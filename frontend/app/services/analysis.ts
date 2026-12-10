// frontend/app/services/analysis.ts
import { apiRequest } from './api';
import { saveConversation, getConversation } from './localStorage';

const inFlight = new Map<string, Promise<any>>();

export const runAnalysis = async (s: any[]) => {
  const roomId = s[0];

  if (inFlight.has(roomId)) return inFlight.get(roomId)!;

  const p = (async () => {
    try {
      const res = await apiRequest('/api/analyze', 'POST', s);
      s[10] = res.report;

      // morph: [userId, username, opponentId, opponent] → participants
      s[1] = [[s[1], s[2]], [s[3], s[4]]];
      s.splice(2, 3);

      await saveConversation(s);
      return res.report;
    } finally { inFlight.delete(roomId); }
  })();

  inFlight.set(roomId, p);
  return p;
};