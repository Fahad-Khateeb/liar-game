// mobile/app/analysis.tsx
import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { 
    AnalysisHeader, 
    AnalysisOverview, 
    UserToggle, 
    UserAnalysisCard, 
    ComparisonSection,
    CriticalThinkingSection,
    SocialEmotionalSection
} from './components/Analysis';
import { LoadingState, ErrorState } from './components/shared';
import { getConversationAnalysis } from '../services/api';
import { getReportLocal, saveReportLocal } from '../services/localStorage';
import { AnalysisStyles } from './styles';
import { groupFeatures } from './utils/analysisUtils';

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
      if (passedReport) {
          setReport(passedReport);
          setLoading(false);
          return;
      }

      const localReport = await getReportLocal(roomId);
      if (localReport) {
          setReport(localReport);
          setLoading(false);
          return;
      }

      const serverReport = await getConversationAnalysis(roomId);
      if (serverReport) {
          setReport(serverReport);
          await saveReportLocal(serverReport);
      } else {
          setError('No analysis found for this conversation');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error || !report) return <ErrorState error={error} onBack={() => navigation.goBack()} />;

  const features = activeUser === 'user' ? report.features || {} : report.opponentFeatures || {};
  const groupedFeatures = groupFeatures(features);

  const criticalData = activeUser === 'user' 
      ? report.criticalThinking 
      : report.opponentCriticalThinking;
  
  const socialData = activeUser === 'user' 
      ? report.socialEmotional 
      : report.opponentSocialEmotional;

  return (
    <ScrollView style={AnalysisStyles.container} showsVerticalScrollIndicator={false}>
      <AnalysisHeader
        topic={report.session?.topic || 'Conversation'}
        duration={report.session?.duration || 0}
        date={new Date(report.createdAt).toLocaleDateString()}
      />

      <AnalysisOverview
        userMessages={report.userMessages?.length || 0}
        opponentMessages={report.opponentMessages?.length || 0}
      />

      {report.combinedSummary && (
        <View style={AnalysisStyles.summaryBanner}>
          <Text style={AnalysisStyles.summaryText}>📋 {report.combinedSummary}</Text>
        </View>
      )}

      <UserToggle
        activeUser={activeUser}
        username={report.username || 'You'}
        opponentUsername={report.opponentUsername || 'Opponent'}
        onToggle={setActiveUser}
      />

      <UserAnalysisCard
        username={activeUser === 'user' ? report.username || 'You' : report.opponentUsername || 'Opponent'}
        isUser={activeUser === 'user'}
        groupedFeatures={groupedFeatures}
      />

      <CriticalThinkingSection data={criticalData} />
      <SocialEmotionalSection data={socialData} />

      <ComparisonSection
        userCritical={report.criticalThinking}
        opponentCritical={report.opponentCriticalThinking}
        userSocial={report.socialEmotional}
        opponentSocial={report.opponentSocialEmotional}
        username={report.username || 'You'}
        opponentUsername={report.opponentUsername || 'Opponent'}
      />
    </ScrollView>
  );
}