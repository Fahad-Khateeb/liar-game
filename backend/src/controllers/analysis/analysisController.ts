// backend/src/controllers/analysis/analysisController.ts
import { Request, Response } from 'express';
import UserStatistics from '../../models/UserStatistics';
import { analysisService } from '../../services/AnalysisService';
import { validateAnalysisRequest } from './analysisHelpers';
import { mapFeatures } from './analysisFeatureMapper';
import { updateChallengeStats } from './analysisStatistics';
// import { checkAchievements } from './analysisAchievements';

export class AnalysisController {
  
  static async requestAnalysis(req: Request, res: Response): Promise<void> {
    try {
      const { roomId } = req.params;
      const userId = req.userId;
      const { messages, topic, opponentUsername, duration, mode, challengeData } = req.body;

      validateAnalysisRequest(messages, userId);

      // Format messages for analysis service
      const formattedMessages = messages.map((m: any) => ({
        text: m.text,
        sender: m.senderId === userId ? 'user' : 'opponent'
      }));

      console.log('📤 Calling analysis service...');
      const analysisResult = await analysisService.analyze(formattedMessages, topic);

      // Build report object
      const report = {
        roomId,
        username: req.username || 'user',
        opponentUsername: opponentUsername || 'opponent',
        challengeData: challengeData || null,
        session: {
          topic: topic || 'General Conversation',
          topicCategory: req.body.topicCategory || 'General',
          duration: duration || 0,
          date: new Date(),
          mode: mode || 'classic'
        },
        features: analysisResult.linguistic.user?.features ? 
          mapFeatures({ features: analysisResult.linguistic.user.features }) : null,
        summary: analysisResult.linguistic.user?.summary || {},
        opponentFeatures: analysisResult.linguistic.opponent?.features ?
          mapFeatures({ features: analysisResult.linguistic.opponent.features }) : null,
        opponentSummary: analysisResult.linguistic.opponent?.summary || {},
        criticalThinking: analysisResult.critical.user || {},
        opponentCriticalThinking: analysisResult.critical.opponent || {},
        socialEmotional: analysisResult.social.user || {},
        opponentSocialEmotional: analysisResult.social.opponent || {},
        combinedSummary: analysisResult.combined_summary,
        processingTime: Date.now() - (req.body._startTime || Date.now())
      };

      // Update MongoDB stats
      await AnalysisController.updateUserStatistics(userId!, req.username || 'user', report);

      console.log('📊 Analysis completed, returning report');
      res.json({ success: true, message: 'Analysis completed', report });

    } catch (error: any) {
      console.error('❌ Analysis error:', error);
      res.status(500).json({ error: 'Analysis failed', details: error.message });
    }
  }

  static async checkAnalysisHealth(req: Request, res: Response) {
    try {
      const healthy = await analysisService.health();
      res.json({ 
        status: healthy ? 'ok' : 'unhealthy',
        service: 'analysis-service',
        models: ['linguistic', 'critical', 'social']
      });
    } catch (error: any) {
      res.status(503).json({ 
        status: 'unhealthy', 
        error: error.message 
      });
    }
  }

  static async updateUserStatistics(userId: string, username: string, report: any): Promise<void> {
    try {
      let stats = await UserStatistics.findOne({ userId });
      if (!stats) {
        stats = new UserStatistics({ userId, username });
      }
      
      // Update stats using the report
      updateChallengeStats(stats, report);
      
      // Save to MongoDB
      await stats.save();
      console.log('📊 User statistics updated successfully');
      
    } catch (error) {
      console.error('❌ Error updating statistics:', error);
      throw error;
    }
  }

  static async getUserStatistics(req: Request, res: Response) {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }
      
      let stats = await UserStatistics.findOne({ userId });
      if (!stats) {
        stats = new UserStatistics({ userId, username: req.username || 'user' });
        await stats.save();
      }

      res.json({ stats });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}