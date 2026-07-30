// backend/src/controllers/analysisController.ts
import { Request, Response } from 'express';
import NeuroBiberReport from '../models/NeuroBiberReport';
import UserStatistics from '../models/UserStatistics';
import axios from 'axios';

const NEUROBIBER_URL = process.env.NEUROBIBER_URL || 'http://localhost:5001';

export class AnalysisController {
  // Request analysis for a debate
  static async requestAnalysis(req: Request, res: Response) {
    try {
        console.log('🧠 Analysis request received');
        const { roomId } = req.params;
        const userId = req.userId;
        const username = req.username || 'user';
        const { messages, topic, opponentId, opponentUsername, topicCategory, duration, mode } = req.body;

        // Validate input
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Messages are required' });
        }

        if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
        }

        // Check if report already exists
        const existingReport = await NeuroBiberReport.findOne({ roomId, userId });
        if (existingReport) {
        return res.json({ 
            message: 'Analysis already exists',
            report: existingReport 
        });
        }

        // Separate messages by user
        const userMessages = messages.filter((m: any) => m.senderId === userId || m.sender === 'user');
        const opponentMessages = messages.filter((m: any) => m.senderId !== userId && m.sender !== 'user');

        // Create conversation context (full transcript)
        const fullTranscript = messages
        .map((m: any) => `${m.sender === 'user' ? 'You' : 'Opponent'}: ${m.text}`)
        .join('\n');

        // Call NeuroBiber for current user
        const neuroResponse = await axios.post(`${NEUROBIBER_URL}/analyze`, {
        messages: userMessages.map((m: any) => ({ text: m.text })),
        topic: { title: topic || 'Debate' }
        }, { timeout: 30000 });

        if (neuroResponse.data.status !== 'completed') {
        throw new Error('NeuroBiber analysis failed');
        }

        const neuroData = neuroResponse.data.results;

        // Call NeuroBiber for opponent (if there are opponent messages)
        let opponentNeuroData = null;
        if (opponentMessages.length > 0) {
        try {
            const opponentResponse = await axios.post(`${NEUROBIBER_URL}/analyze`, {
            messages: opponentMessages.map((m: any) => ({ text: m.text })),
            topic: { title: topic || 'Debate' }
            }, { timeout: 30000 });
            if (opponentResponse.data.status === 'completed') {
            opponentNeuroData = opponentResponse.data.results;
            }
        } catch (err) {
            console.log('⚠️ Could not analyze opponent messages');
        }
        }

        // Create and save report
        const report = new NeuroBiberReport({
        roomId,
        userId,
        username: username,
        opponentId: opponentId || 'unknown',
        opponentUsername: opponentUsername || 'opponent',
        session: {
            topic: topic || 'General Debate',
            topicCategory: topicCategory || 'General',
            duration: duration || 0,
            date: new Date(),
            mode: mode || 'classic'
        },
        userMessages: userMessages.map((m: any, index: number) => ({
            text: m.text,
            timestamp: new Date(m.timestamp || Date.now()),
            position: index
        })),
        opponentMessages: opponentMessages.map((m: any, index: number) => ({
            text: m.text,
            timestamp: new Date(m.timestamp || Date.now()),
            position: index
        })),
        conversationContext: fullTranscript,
        features: {
            pronouns: {
            first_person: neuroData.features?.first_person_pronoun || 0,
            second_person: neuroData.features?.second_person_pronoun || 0,
            third_person: neuroData.features?.third_person_pronoun || 0
            },
            verb_forms: {
            past_tense: neuroData.features?.past_tense || 0,
            present_tense: neuroData.features?.present_tense || 0,
            modal: neuroData.features?.modal_verb || 0,
            infinitive: neuroData.features?.infinitive || 0
            },
            passive_voice: {
            passive: neuroData.features?.passive_voice || 0,
            agentless_passive: neuroData.features?.agentless_passive || 0
            },
            subordination: {
            that_clause: neuroData.features?.that_clause || 0,
            wh_clause: neuroData.features?.wh_clause || 0,
            infinitive: neuroData.features?.infinitive || 0,
            gerund: neuroData.features?.gerund || 0
            },
            stance_markers: {
            hedges: neuroData.features?.hedges || 0,
            emphatics: neuroData.features?.emphatics || 0,
            possibility_modals: neuroData.features?.possibility_modals || 0,
            certainty: neuroData.features?.certainty || 0
            },
            discourse_markers: {
            coordination: neuroData.features?.coordination || 0,
            sentence_connectors: neuroData.features?.sentence_connectors || 0,
            adverbials: neuroData.features?.adverbials || 0
            },
            nominalization: {
            nouns: neuroData.features?.nouns || 0,
            nominalized_verbs: neuroData.features?.nominalized_verbs || 0
            },
            lexical: {
            vocabulary_richness: neuroData.features?.vocabulary_richness || 0,
            lexical_density: neuroData.features?.lexical_density || 0,
            average_word_length: neuroData.features?.average_word_length || 0
            },
            raw_features: neuroData.features || {}
        },
        summary: {
            dominant_style: neuroData.summary?.style || 'exploratory',
            style_confidence: neuroData.summary?.confidence || 0.5,
            emotional_tone: neuroData.summary?.emotional_tone || 'neutral',
            key_strengths: neuroData.summary?.key_strengths || ['Good communication effort'],
            key_improvements: neuroData.summary?.key_improvements || ['Continue practicing active listening'],
            communication_effectiveness: Math.round(
            (neuroData.summary?.confidence || 0.5) * 100
            )
        },
        // Store opponent analysis separately
        opponentSummary: opponentNeuroData ? {
            dominant_style: opponentNeuroData.summary?.style || 'exploratory',
            style_confidence: opponentNeuroData.summary?.confidence || 0.5,
            emotional_tone: opponentNeuroData.summary?.emotional_tone || 'neutral',
            key_strengths: opponentNeuroData.summary?.key_strengths || ['Good communication effort'],
            key_improvements: opponentNeuroData.summary?.key_improvements || ['Continue practicing active listening'],
            communication_effectiveness: Math.round(
            (opponentNeuroData.summary?.confidence || 0.5) * 100
            )
        } : null,
        opponentFeatures: opponentNeuroData ? {
            pronouns: {
            first_person: opponentNeuroData.features?.first_person_pronoun || 0,
            second_person: opponentNeuroData.features?.second_person_pronoun || 0,
            third_person: opponentNeuroData.features?.third_person_pronoun || 0
            },
            lexical: {
            vocabulary_richness: opponentNeuroData.features?.vocabulary_richness || 0,
            lexical_density: opponentNeuroData.features?.lexical_density || 0,
            average_word_length: opponentNeuroData.features?.average_word_length || 0
            }
        } : null,
        processingTime: Date.now() - (req.body._startTime || Date.now())
        });

        await report.save();

        // Update user statistics
        await AnalysisController.updateUserStatistics(userId, username, report);

        res.json({
        success: true,
        message: 'Analysis completed',
        report
        });

    } catch (error: any) {
        console.error('❌ Analysis error:', error);
        res.status(500).json({
        error: 'Analysis failed',
        details: error.message
        });
    }
    }

  // Get user's analysis reports
  static async getUserReports(req: Request, res: Response) {
    try {
      const userId = req.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { limit = 20, offset = 0 } = req.query;

      const reports = await NeuroBiberReport.find({ userId })
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .skip(Number(offset));

      const total = await NeuroBiberReport.countDocuments({ userId });

      res.json({
        reports,
        pagination: {
          total,
          limit: Number(limit),
          offset: Number(offset)
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getAnalysisByRoom(req: Request, res: Response) {
    try {
        const { roomId } = req.params;
        const userId = req.userId;

        if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
        }

        console.log(`🔍 Getting analysis for room: ${roomId}, user: ${userId}`);

        const report = await NeuroBiberReport.findOne({
        roomId: roomId,
        userId: userId
        });
        
        if (!report) {
        return res.status(404).json({ 
            error: 'Analysis not found for this debate',
            roomId: roomId
        });
        }
        
        res.json({ analysis: report });
    } catch (error: any) {
        console.error('❌ Error getting analysis:', error);
        res.status(500).json({ error: error.message });
    }
  }

  // Get a specific report
  static async getReport(req: Request, res: Response) {
    try {
      const reportId = req.params.reportId;
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const report = await NeuroBiberReport.findOne({
        _id: reportId,
        userId: userId
      });
      
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }
      
      res.json({ report });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get user statistics
  static async getUserStats(req: Request, res: Response) {
    try {
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }
      
      let stats = await UserStatistics.findOne({ userId });
      
      // If no stats, generate them
      if (!stats) {
        stats = await AnalysisController.generateStats(userId);
      }

      res.json({ stats });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Update user statistics with new report
  static async updateUserStatistics(userId: string, username: string, report: any) {
    try {
      let stats = await UserStatistics.findOne({ userId });
      
      if (!stats) {
        stats = new UserStatistics({ 
          userId, 
          username: username
        });
      }

      // Update counts
      stats.totalDebates += 1;
      stats.totalMessages += report.userMessages.length;
      
      // Update style distribution
      const style = report.summary.dominant_style;
      if (style === 'persuasive') stats.styleDistribution.persuasive += 1;
      else if (style === 'exploratory') stats.styleDistribution.exploratory += 1;
      else if (style === 'collaborative') stats.styleDistribution.collaborative += 1;
      else if (style === 'defensive') stats.styleDistribution.defensive += 1;
      
      // Update average features
      const f = report.features;
      const oldCount = stats.totalDebates - 1;
      
      // Helper function for updating averages
      const updateAverage = (field: keyof typeof stats.averageFeatures, value: number) => {
        const current = stats.averageFeatures[field] || 0;
        (stats.averageFeatures[field] as any) = (current * oldCount + value) / stats.totalDebates;
      };

      updateAverage('vocabularyRichness', f.lexical?.vocabulary_richness || 0);
      updateAverage('lexicalDensity', f.lexical?.lexical_density || 0);
      updateAverage('firstPersonPronoun', f.pronouns?.first_person || 0);
      updateAverage('secondPersonPronoun', f.pronouns?.second_person || 0);
      updateAverage('thirdPersonPronoun', f.pronouns?.third_person || 0);

      // Update trends
      stats.trends.dates.push(new Date());
      stats.trends.effectivenessScores.push(report.summary.communication_effectiveness);
      stats.trends.vocabularyScores.push(f.lexical?.vocabulary_richness || 0);
      stats.trends.styleConfidences.push(report.summary.style_confidence);

      // Keep only last 20 trends
      if (stats.trends.dates.length > 20) {
        stats.trends.dates = stats.trends.dates.slice(-20);
        stats.trends.effectivenessScores = stats.trends.effectivenessScores.slice(-20);
        stats.trends.vocabularyScores = stats.trends.vocabularyScores.slice(-20);
        stats.trends.styleConfidences = stats.trends.styleConfidences.slice(-20);
      }

      // Update recent strengths/improvements
      stats.recentStrengths = report.summary.key_strengths || [];
      stats.recentImprovements = report.summary.key_improvements || [];

      // Update research data
      stats.researchData.totalAnalyzedDebates = stats.totalDebates;
      stats.researchData.averageEffectiveness = 
        stats.trends.effectivenessScores.reduce((a, b) => a + b, 0) / 
        Math.max(stats.trends.effectivenessScores.length, 1);
      
      // Find most used style
      const styleEntries = Object.entries(stats.styleDistribution);
      const mostUsed = styleEntries.reduce((a, b) => a[1] > b[1] ? a : b);
      stats.researchData.mostUsedStyle = mostUsed[0];

      // Calculate improvement rate
      if (stats.trends.effectivenessScores.length >= 2) {
        const first = stats.trends.effectivenessScores[0];
        const last = stats.trends.effectivenessScores[stats.trends.effectivenessScores.length - 1];
        stats.researchData.improvementRate = 
          (last - first) / Math.max(first, 1) * 100;
      }

      // Check for achievements
      await AnalysisController.checkAchievements(stats, report);

      await stats.save();
      return stats;

    } catch (error) {
      console.error('Error updating statistics:', error);
      throw error;
    }
  }

  // Generate stats from existing reports
  static async generateStats(userId: string) {
    try {
      const reports = await NeuroBiberReport.find({ userId }).sort({ createdAt: 1 });
      
      if (reports.length === 0) {
        const stats = new UserStatistics({ 
          userId,
          username: 'user'
        });
        await stats.save();
        return stats;
      }

      // Initialize stats
      const stats = new UserStatistics({
        userId,
        username: reports[0].username,
        totalDebates: reports.length,
        totalMessages: reports.reduce((sum, r) => sum + r.userMessages.length, 0)
      });

      // Process each report
      for (const report of reports) {
        const style = report.summary.dominant_style;
        if (style === 'persuasive') stats.styleDistribution.persuasive += 1;
        else if (style === 'exploratory') stats.styleDistribution.exploratory += 1;
        else if (style === 'collaborative') stats.styleDistribution.collaborative += 1;
        else if (style === 'defensive') stats.styleDistribution.defensive += 1;

        const f = report.features;
        stats.averageFeatures.vocabularyRichness += f.lexical?.vocabulary_richness || 0;
        stats.averageFeatures.lexicalDensity += f.lexical?.lexical_density || 0;
        stats.averageFeatures.firstPersonPronoun += f.pronouns?.first_person || 0;
        stats.averageFeatures.secondPersonPronoun += f.pronouns?.second_person || 0;
        stats.averageFeatures.thirdPersonPronoun += f.pronouns?.third_person || 0;

        // Trends
        stats.trends.dates.push(report.createdAt);
        stats.trends.effectivenessScores.push(report.summary.communication_effectiveness);
        stats.trends.vocabularyScores.push(f.lexical?.vocabulary_richness || 0);
        stats.trends.styleConfidences.push(report.summary.style_confidence);
      }

      // Average out features
      const count = reports.length;
      Object.keys(stats.averageFeatures).forEach(key => {
        const typedKey = key as keyof typeof stats.averageFeatures;
        (stats.averageFeatures[typedKey] as any) = (stats.averageFeatures[typedKey] as number) / count;
      });

      // Research data
      stats.researchData.totalAnalyzedDebates = count;
      stats.researchData.averageEffectiveness = 
        stats.trends.effectivenessScores.reduce((a, b) => a + b, 0) / 
        Math.max(stats.trends.effectivenessScores.length, 1);

      const styleEntries = Object.entries(stats.styleDistribution);
      const mostUsed = styleEntries.reduce((a, b) => a[1] > b[1] ? a : b);
      stats.researchData.mostUsedStyle = mostUsed[0];

      if (stats.trends.effectivenessScores.length >= 2) {
        const first = stats.trends.effectivenessScores[0];
        const last = stats.trends.effectivenessScores[stats.trends.effectivenessScores.length - 1];
        stats.researchData.improvementRate = 
          (last - first) / Math.max(first, 1) * 100;
      }

      stats.recentStrengths = reports[reports.length - 1].summary.key_strengths || [];
      stats.recentImprovements = reports[reports.length - 1].summary.key_improvements || [];

      await stats.save();
      return stats;

    } catch (error) {
      console.error('Error generating stats:', error);
      throw error;
    }
  }

  // Check and award achievements
  static async checkAchievements(stats: any, report: any) {
    const achievements = [];

    // First debate analyzed
    if (stats.totalDebates === 1) {
      achievements.push({
        type: 'first_analysis',
        description: '🎉 First debate analyzed!'
      });
    }

    // 10 debates milestone
    if (stats.totalDebates === 10) {
      achievements.push({
        type: 'debate_master',
        description: '🏆 10 debates analyzed - You\'re a debate master!'
      });
    }

    // High effectiveness
    if (report.summary.communication_effectiveness > 80) {
      achievements.push({
        type: 'effective_communicator',
        description: '🌟 Exceptional communication effectiveness!'
      });
    }

    // Style specialist
    const style = report.summary.dominant_style;
    let styleCount = 0;
    if (style === 'persuasive') styleCount = stats.styleDistribution.persuasive;
    else if (style === 'exploratory') styleCount = stats.styleDistribution.exploratory;
    else if (style === 'collaborative') styleCount = stats.styleDistribution.collaborative;
    else if (style === 'defensive') styleCount = stats.styleDistribution.defensive;
    
    if (styleCount >= 5) {
      achievements.push({
        type: 'style_specialist',
        description: `🎯 ${style} style specialist!`
      });
    }

    // Add new achievements
    for (const achievement of achievements) {
      // Check if already earned
      const exists = stats.achievements.some((a: any) => a.type === achievement.type);
      if (!exists) {
        stats.achievements.push(achievement);
      }
    }
  }
}