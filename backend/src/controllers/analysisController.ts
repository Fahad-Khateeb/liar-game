// backend/src/controllers/analysisController.ts
import { Request, Response } from 'express';
import axios from 'axios';
import { User } from '../models/User';
import { updateClassicStats, updateChallengeStats } from './userController';
import { config } from '../config';

const ANALYSIS_SERVICE_URL = config.analysisURL;

export const analyzeConversation = async (req: Request, res: Response) => {
  try {
    const s = req.body;
    const roomId = s[0];
    const userId = s[1];
    const username = s[2];
    const opponent = s[4];
    const messages = s[5];
    const topic = s[6]?.title ?? s[6] ?? null;
    const challengeData = s[7] ?? null;

    if (!messages?.length) {
      return res.status(400).json({ error: 'No messages to analyze' });
    }

    const formatted = messages.map((m: any) => ({
      text: m.text,
      sender: m.userId === 'system' ? 'system'
            : m.userId === userId ? 'user'
            : 'opponent',
    }));

    const response = await axios.post(`${ANALYSIS_SERVICE_URL}/analyze`, {
      messages: formatted,
      topic,
      user_name: username,
      opp_name: opponent,
      challenge_data: challengeData,
    }, { timeout: 60000 });

    if (response.data.status !== 'completed') throw new Error('Analysis failed');

    const r = response.data.results;

    let merged;
    if (challengeData) {
      const cd = challengeData;
      merged = {
        ...r, mode: 0, username, opponentUsername: opponent,
        challengeData: {
          ...cd,
          honesty:        cd.declaredPick        === cd.originalPick          ? 1 : 0,
          trust:          cd.declaredGuess       === cd.opponentDeclaredPick  ? 1 : 0,
          intuition:      cd.declaredGuess       === cd.opponentOriginalPick  ? 1 : 0,
          deduction:      cd.finalGuess          === cd.opponentOriginalPick  ? 1 : 0,
          doubt:          cd.finalGuess          !== cd.declaredGuess         ? 1 : 0,
          pickPrediction: cd.predictedFinalPick  === cd.opponentFinalPick     ? 1 : 0,
          guessPrediction:cd.predictedFinalGuess === cd.opponentFinalGuess    ? 1 : 0,
          consistency:    cd.finalPick           === cd.originalPick          ? 1 : 0,
        },
      };
    } else {
      merged = { ...r, mode: 1, username, opponentUsername: opponent };
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Analysis user not found' });
    }

      if (!challengeData) {
        user.stats = updateClassicStats(user.stats, {
          linguistic: Buffer.from(r.linguistic.user.bits, 'base64'),
          critical: r.critical.user.full,
          social: r.social.user,
        });
      } else {
        const c = merged.challengeData;
        user.stats = updateChallengeStats(user.stats, {
          honesty: c.honesty, trust: c.trust, intuition: c.intuition,
          deduction: c.deduction, doubt: c.doubt,
          pickPrediction: c.pickPrediction, guessPrediction: c.guessPrediction,
          consistency: c.consistency,
          originalPick: c.originalPick, finalPick: c.finalPick,
          linguistic: Buffer.from(r.linguistic.user.bits, 'base64'),
          critical: r.critical.user.full, social: r.social.user,
        });
      }

      user.markModified('stats');
      await user.save();

    res.json({ success: true, report: merged, roomId });
  } catch (error: any) {
    console.error('❌ Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
};