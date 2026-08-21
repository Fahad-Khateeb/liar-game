// backend/src/controllers/analysis/analysisController.ts
import { Request, Response } from 'express';
import AnalysisReport from '../../models/AnalysisReport';
import UserStatistics from '../../models/UserStatistics';
import { analysisService } from '../../services/AnalysisService';
import { extractMessages, createConversationContext, validateAnalysisRequest } from './analysisHelpers';
import { mapFeatures } from './analysisFeatureMapper';
import { updateChallengeStats, generateStatsFromReports } from './analysisStatistics';
import { checkAchievements } from './analysisAchievements';
import { AnalysisReport as IAnalysisReport, ReportMessage } from './types';

export class AnalysisController {
  
  static async requestAnalysis(req: Request, res: Response): Promise<void> {
    try {
      const { roomId } = req.params;
      const userId = req.userId;
      const username = req.username || 'user';
      const { messages, topic, opponentUsername, topicCategory, duration, mode, challengeData } = req.body;

      validateAnalysisRequest(messages, userId);

      const existingReport = await AnalysisReport.findOne({ roomId, userId });
      if (existingReport) {
        res.json({ message: 'Analysis already exists', report: existingReport });
        return;
      }

      const { userMessages, opponentMessages } = extractMessages(messages, userId!);
      const fullTranscript = createConversationContext(messages);

      // Format messages for analysis service with sender info
      const formattedMessages = messages.map((m: any) => ({
        text: m.text,
        sender: m.senderId === userId ? 'user' : 'opponent'
      }));

      console.log('📤 Calling analysis service...');
      const analysisResult = await analysisService.analyze(formattedMessages, topic);

      // Map linguistic features for both users
      const userFeatures = analysisResult.linguistic.user?.features ? 
        mapFeatures({ features: analysisResult.linguistic.user.features }) : null;
      const opponentFeatures = analysisResult.linguistic.opponent?.features ?
        mapFeatures({ features: analysisResult.linguistic.opponent.features }) : null;

      const report = new AnalysisReport({
        roomId,
        username,
        opponentUsername: opponentUsername || 'opponent',
        challengeData: challengeData || null,
        session: {
          topic: topic || 'General Conversation',
          topicCategory: topicCategory || 'General',
          duration: duration || 0,
          date: new Date(),
          mode: mode || 'classic'
        },
        userMessages: userMessages.map((m: any, i: number): ReportMessage => ({
          text: m.text,
          timestamp: new Date(m.timestamp || Date.now()),
          position: i
        })),
        opponentMessages: opponentMessages.map((m: any, i: number): ReportMessage => ({
          text: m.text,
          timestamp: new Date(m.timestamp || Date.now()),
          position: i
        })),
        conversationContext: fullTranscript,
        
        // Linguistic - per user
        features: userFeatures,
        summary: analysisResult.linguistic.user?.summary || {},
        opponentFeatures: opponentFeatures,
        opponentSummary: analysisResult.linguistic.opponent?.summary || {},
        
        // Critical - per user (entailment scores)
        criticalThinking: analysisResult.critical.user || {},
        opponentCriticalThinking: analysisResult.critical.opponent || {},
        
        // Social - per user (emotion)
        socialEmotional: analysisResult.social.user || {},
        opponentSocialEmotional: analysisResult.social.opponent || {},
        
        combinedSummary: analysisResult.combined_summary,
        
        processingTime: Date.now() - (req.body._startTime || Date.now())
      });

      await report.save();
      console.log('📊 Report saved, updating user statistics...');
      await AnalysisController.updateUserStatistics(userId!, username, report);
      console.log('📊 User statistics updated successfully');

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

  static async updateUserStatistics(userId: string, username: string, report: IAnalysisReport): Promise<any> {
    try {
      let stats = await UserStatistics.findOne({ userId });
      if (!stats) {
        stats = new UserStatistics({ userId, username });
      }
      
      updateChallengeStats(stats, report);
      // await checkAchievements(stats, report); --- to be done later
      await stats.save();
      
    } catch (error) {
      console.error('Error updating statistics:', error);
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
        stats = await AnalysisController.generateStats(userId);
      }

      res.json({ stats });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async generateStats(userId: string) {
    return await generateStatsFromReports(userId);
  }
}