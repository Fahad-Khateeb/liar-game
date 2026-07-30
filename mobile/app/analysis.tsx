import React, { useEffect, useState } from 'react';
import { View, ScrollView, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Text } from '../app/components/Text';
import { Colors, AnalysisStyles } from './styles';
import { getDebateAnalysis } from '../services/api';
import { getReportLocal, saveReportLocal } from '../services/localStorage';

export default function AnalysisScreen({ route, navigation }: any) {
  const { roomId, report: passedReport } = route.params;
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeUser, setActiveUser] = useState<'user' | 'opponent'>('user');

  useEffect(() => {
    loadAnalysis();
  }, [roomId]);

  const loadAnalysis = async () => {
    try {
      console.log('📊 Loading analysis for room:', roomId);
      
      if (passedReport) {
        console.log('✅ Using passed report');
        setReport(passedReport);
        setLoading(false);
        return;
      }

      const localReport = await getReportLocal(roomId);
      if (localReport) {
        console.log('✅ Found report locally');
        setReport(localReport);
        setLoading(false);
        return;
      }

      const serverReport = await getDebateAnalysis(roomId);
      if (serverReport) {
        console.log('✅ Found report on server');
        setReport(serverReport);
        await saveReportLocal(serverReport);
      } else {
        setError('No analysis found for this debate');
      }
    } catch (err: any) {
      console.error('❌ Error loading analysis:', err);
      setError(err.message || 'Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  const renderStyleBar = (label: string, value: number, color: string) => {
    const percentage = Math.round((value || 0) * 100);
    return (
      <View style={AnalysisStyles.styleItem}>
        <View style={AnalysisStyles.styleLabelContainer}>
          <Text style={AnalysisStyles.styleLabel}>{label}</Text>
          <Text style={AnalysisStyles.styleValue}>{percentage}%</Text>
        </View>
        <View style={AnalysisStyles.styleBar}>
          <View 
            style={[
              AnalysisStyles.styleFill, 
              { width: `${Math.min(percentage, 100)}%`, backgroundColor: color }
            ]} 
          />
        </View>
      </View>
    );
  };

  const renderUserAnalysis = (userData: any, username: string, isUser: boolean) => {
    // If this is the opponent view, use opponent data
    const data = isUser ? {
        summary: userData.summary || {},
        features: userData.features || {},
        messages: userData.userMessages || []
    } : {
        summary: userData.opponentSummary || {},
        features: userData.opponentFeatures || {},
        messages: userData.opponentMessages || []
    };
    
    const summary = data.summary || {};
    const features = data.features || {};
    const messages = data.messages || [];
    
    // Extract style values from features
    const styles = {
        persuasive: features.persuasive || features.pronouns?.first_person || 0,
        exploratory: features.exploratory || features.subordination?.wh_clause || 0,
        collaborative: features.collaborative || features.pronouns?.second_person || 0,
        defensive: features.defensive || features.passive_voice?.passive || 0
    };

    return (
        <View style={[AnalysisStyles.userCard, isUser ? AnalysisStyles.userCardUser : AnalysisStyles.userCardOpponent]}>
        <Text style={AnalysisStyles.userCardTitle}>
            {isUser ? '🧑 You' : `👤 ${username}`}
        </Text>
        
        {/* Score */}
        <View style={AnalysisStyles.userScoreRow}>
            <View style={AnalysisStyles.userScoreCircle}>
            <Text style={AnalysisStyles.userScoreNumber}>
                {summary.communication_effectiveness || 0}
            </Text>
            <Text style={AnalysisStyles.userScoreLabel}>Effectiveness</Text>
            </View>
            <View style={AnalysisStyles.userScoreInfo}>
            <Text style={AnalysisStyles.userScoreStyle}>
                {summary.dominant_style || 'Exploratory'} Style
            </Text>
            <Text style={AnalysisStyles.userScoreTone}>
                Tone: {summary.emotional_tone || 'Neutral'}
            </Text>
            <View style={AnalysisStyles.confidenceBar}>
                <Text style={AnalysisStyles.confidenceLabel}>Confidence</Text>
                <View style={AnalysisStyles.confidenceTrack}>
                <View 
                    style={[
                    AnalysisStyles.confidenceFill,
                    { width: `${Math.round((summary.style_confidence || 0) * 100)}%` }
                    ]} 
                />
                </View>
            </View>
            </View>
        </View>

        {/* Style Distribution */}
        <View style={AnalysisStyles.section}>
            <Text style={AnalysisStyles.userSectionTitle}>🎭 Communication Style</Text>
            {renderStyleBar('Persuasive', styles.persuasive, '#FF6B6B')}
            {renderStyleBar('Exploratory', styles.exploratory, '#4ECDC4')}
            {renderStyleBar('Collaborative', styles.collaborative, '#45B7D1')}
            {renderStyleBar('Defensive', styles.defensive, '#FFA94D')}
        </View>

        {/* Linguistic Features */}
        <View style={AnalysisStyles.section}>
            <Text style={AnalysisStyles.userSectionTitle}>📊 Linguistic Features</Text>
            <View style={AnalysisStyles.featuresGrid}>
            <View style={AnalysisStyles.featureCard}>
                <Text style={AnalysisStyles.featureValue}>
                {Math.round((features.lexical?.vocabulary_richness || 0) * 100)}%
                </Text>
                <Text style={AnalysisStyles.featureLabel}>Vocabulary Richness</Text>
            </View>
            <View style={AnalysisStyles.featureCard}>
                <Text style={AnalysisStyles.featureValue}>
                {Math.round((features.lexical?.lexical_density || 0) * 100)}%
                </Text>
                <Text style={AnalysisStyles.featureLabel}>Lexical Density</Text>
            </View>
            <View style={AnalysisStyles.featureCard}>
                <Text style={AnalysisStyles.featureValue}>
                {Math.round((features.pronouns?.first_person || 0) * 100)}%
                </Text>
                <Text style={AnalysisStyles.featureLabel}>First Person</Text>
            </View>
            <View style={AnalysisStyles.featureCard}>
                <Text style={AnalysisStyles.featureValue}>
                {Math.round((features.pronouns?.second_person || 0) * 100)}%
                </Text>
                <Text style={AnalysisStyles.featureLabel}>Second Person</Text>
            </View>
            </View>
        </View>

        {/* Strengths & Improvements */}
        <View style={AnalysisStyles.section}>
            <Text style={AnalysisStyles.userSectionTitle}>💪 Strengths</Text>
            {(summary.key_strengths || ['Good communication effort']).map((strength: string, index: number) => (
            <View key={index} style={AnalysisStyles.strengthItem}>
                <Text style={AnalysisStyles.bullet}>✅</Text>
                <Text style={AnalysisStyles.strengthText}>{strength}</Text>
            </View>
            ))}
        </View>

        <View style={AnalysisStyles.section}>
            <Text style={AnalysisStyles.userSectionTitle}>📈 Areas for Improvement</Text>
            {(summary.key_improvements || ['Continue practicing']).map((improvement: string, index: number) => (
            <View key={index} style={AnalysisStyles.improvementItem}>
                <Text style={AnalysisStyles.bullet}>🎯</Text>
                <Text style={AnalysisStyles.improvementText}>{improvement}</Text>
            </View>
            ))}
        </View>

        {/* Message Count */}
        <View style={AnalysisStyles.messageCountContainer}>
            <Text style={AnalysisStyles.messageCountText}>
            📝 {messages.length} messages in this debate
            </Text>
        </View>
        </View>
    );
    };

  if (loading) {
    return (
      <View style={AnalysisStyles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={AnalysisStyles.loadingText}>Loading analysis...</Text>
      </View>
    );
  }

  if (error || !report) {
    return (
      <View style={AnalysisStyles.errorContainer}>
        <Text style={AnalysisStyles.errorIcon}>🔍</Text>
        <Text style={AnalysisStyles.errorTitle}>No Analysis Available</Text>
        <Text style={AnalysisStyles.errorText}>{error || 'This debate has not been analyzed yet'}</Text>
        <TouchableOpacity style={AnalysisStyles.backButton} onPress={() => navigation.goBack()}>
          <Text style={AnalysisStyles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const summary = report.summary || {};
  const features = report.features || {};

  return (
    <ScrollView style={AnalysisStyles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={AnalysisStyles.header}>
        <Text style={AnalysisStyles.title}>🧠 Debate Analysis</Text>
        <Text style={AnalysisStyles.subtitle}>
          {report.session?.topic || 'Debate'} • {report.session?.duration || 0} min
        </Text>
        <Text style={AnalysisStyles.date}>
          {new Date(report.createdAt).toLocaleDateString()}
        </Text>
      </View>

      {/* Overview Card */}
      <View style={AnalysisStyles.overviewCard}>
        <Text style={AnalysisStyles.overviewTitle}>📊 Session Overview</Text>
        <View style={AnalysisStyles.overviewStats}>
            <View style={AnalysisStyles.overviewStat}>
            <Text style={AnalysisStyles.overviewStatNumber}>
                {report.userMessages?.length || 0}
            </Text>
            <Text style={AnalysisStyles.overviewStatLabel}>Your Messages</Text>
            </View>
            <View style={AnalysisStyles.overviewStat}>
            <Text style={AnalysisStyles.overviewStatNumber}>
                {report.opponentMessages?.length || 0}
            </Text>
            <Text style={AnalysisStyles.overviewStatLabel}>Opponent Messages</Text>
            </View>
            <View style={AnalysisStyles.overviewStat}>
            <Text style={AnalysisStyles.overviewStatNumber}>
                {(report.userMessages?.length || 0) + (report.opponentMessages?.length || 0)}
            </Text>
            <Text style={AnalysisStyles.overviewStatLabel}>Total Messages</Text>
            </View>
        </View>
      </View>

      {/* User Toggle */}
      <View style={AnalysisStyles.toggleContainer}>
        <TouchableOpacity
          style={[
            AnalysisStyles.toggleButton,
            activeUser === 'user' && AnalysisStyles.toggleButtonActive
          ]}
          onPress={() => setActiveUser('user')}
        >
          <Text style={[
            AnalysisStyles.toggleButtonText,
            activeUser === 'user' && AnalysisStyles.toggleButtonTextActive
          ]}>
            {report.username || 'You'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            AnalysisStyles.toggleButton,
            activeUser === 'opponent' && AnalysisStyles.toggleButtonActive
          ]}
          onPress={() => setActiveUser('opponent')}
        >
          <Text style={[
            AnalysisStyles.toggleButtonText,
            activeUser === 'opponent' && AnalysisStyles.toggleButtonTextActive
          ]}>
            {report.opponentUsername || 'Opponent'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* User Analysis */}
      {activeUser === 'user' 
        ? renderUserAnalysis(report, report.username || 'You', true)
        : renderUserAnalysis(report, report.opponentUsername || 'Opponent', false)
      }

      {/* Comparison Section */}
      <View style={AnalysisStyles.comparisonCard}>
        <Text style={AnalysisStyles.comparisonTitle}>⚖️ Quick Comparison</Text>
        <View style={AnalysisStyles.comparisonGrid}>
          <View style={AnalysisStyles.comparisonItem}>
            <Text style={AnalysisStyles.comparisonLabel}>Your Style</Text>
            <Text style={AnalysisStyles.comparisonValue}>
              {summary.dominant_style || 'N/A'}
            </Text>
          </View>
          <View style={AnalysisStyles.comparisonItem}>
            <Text style={AnalysisStyles.comparisonLabel}>Opponent Style</Text>
            <Text style={AnalysisStyles.comparisonValue}>
              {report.opponentSummary?.dominant_style || 'N/A'}
            </Text>
          </View>
          <View style={AnalysisStyles.comparisonItem}>
            <Text style={AnalysisStyles.comparisonLabel}>Your Effectiveness</Text>
            <Text style={AnalysisStyles.comparisonValue}>
              {summary.communication_effectiveness || 0}%
            </Text>
          </View>
          <View style={AnalysisStyles.comparisonItem}>
            <Text style={AnalysisStyles.comparisonLabel}>Opponent Effectiveness</Text>
            <Text style={AnalysisStyles.comparisonValue}>
              {report.opponentSummary?.communication_effectiveness || 'N/A'}%
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}