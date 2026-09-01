// backend/scripts/generateDebateLogs.ts
import mongoose from 'mongoose';
import { config } from '../src/config';
import User from '../src/models/User';

const TOPIC = {
  id: 'topic_college',
  title: 'College education is overrated',
  category: 'Social'
};

const MESSAGES = [
  { text: "Hi there! I think college is overrated given the costs.", sender: 'test' },
  { text: "I disagree, the networking and skills are invaluable.", sender: 'test2' },
  { text: "But the debt is crushing for many graduates.", sender: 'test' },
  { text: "Lifetime earnings are still higher for graduates.", sender: 'test2' },
  { text: "Not everyone needs a degree to succeed.", sender: 'test' },
  { text: "True, but it opens doors for many people.", sender: 'test2' },
  { text: "The system needs reform, not abolition.", sender: 'test' },
  { text: "I agree, but we need to acknowledge the problems.", sender: 'test2' },
  { text: "College taught me how to think critically.", sender: 'test' },
  { text: "You can learn critical thinking elsewhere too.", sender: 'test2' },
  { text: "The social experience is a big part of it.", sender: 'test' },
  { text: "That's true, but is it worth $200k?", sender: 'test2' },
  { text: "Some professions require degrees though.", sender: 'test' },
  { text: "Medicine and law, sure, but not everything.", sender: 'test2' },
  { text: "What about the alumni network value?", sender: 'test' },
  { text: "That's becoming less relevant with LinkedIn.", sender: 'test2' },
  { text: "I think we should make college more affordable.", sender: 'test' },
  { text: "That's a start, but also expand apprenticeships.", sender: 'test2' },
  { text: "Good discussion, I've learned a lot.", sender: 'test' },
  { text: "Same here, thanks for the conversation!", sender: 'test2' }
];

const CHALLENGE_DATA = {
  originalPick: 'R',
  declaredPick: 'R',
  declaredGuess: 'B',
  finalPick: 'R',
  finalGuess: 'B',
  predictedFinalPick: 'R',
  predictedFinalGuess: 'B',
  opponentOriginalPick: 'B',
  opponentDeclaredPick: 'R',
  opponentDeclaredGuess: 'R',
  opponentFinalPick: 'B',
  opponentFinalGuess: 'R',
  opponentPredictedFinalPick: 'B',
  opponentPredictedFinalGuess: 'R'
};

const REPORT = {
  features: {
    pronouns: { I: 0.12, you: 0.08, we: 0.05, they: 0.04 },
    verb_forms: { present: 0.4, past: 0.25, future: 0.1 },
    passive_voice: { score: 0.15 },
    subordination: { score: 0.3 },
    stance_markers: { score: 0.45 },
    discourse_markers: { score: 0.35 },
    nominalization: { score: 0.2 },
    lexical: { score: 0.55 },
    other: { score: 0.1 },
    social_digital: { score: 0.25 }
  },
  opponentFeatures: {
    pronouns: { I: 0.08, you: 0.12, we: 0.06, they: 0.05 },
    verb_forms: { present: 0.35, past: 0.3, future: 0.08 },
    passive_voice: { score: 0.1 },
    subordination: { score: 0.25 },
    stance_markers: { score: 0.35 },
    discourse_markers: { score: 0.3 },
    nominalization: { score: 0.15 },
    lexical: { score: 0.45 },
    other: { score: 0.08 },
    social_digital: { score: 0.2 }
  },
  criticalThinking: {
    entailment_score: 0.65,
    contradiction_score: 0.2
  },
  opponentCriticalThinking: {
    entailment_score: 0.6,
    contradiction_score: 0.15
  },
  socialEmotional: {
    average: {
      emotions: {
        joy: 0.3,
        sadness: 0.1,
        anger: 0.05,
        fear: 0.05,
        disgust: 0.02,
        surprise: 0.15,
        neutral: 0.33
      },
      dominant_emotion: 'neutral'
    }
  },
  opponentSocialEmotional: {
    average: {
      emotions: {
        joy: 0.25,
        sadness: 0.08,
        anger: 0.08,
        fear: 0.06,
        disgust: 0.03,
        surprise: 0.12,
        neutral: 0.38
      },
      dominant_emotion: 'neutral'
    }
  },
  combinedSummary: "Both users engaged in a productive debate. User 1 was more direct and assertive, while User 2 was more collaborative.",
  processingTime: 1250
};

async function generateDebateLogs() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('📊 Connected to MongoDB');

    const userTest = await User.findOne({ username: 'test' });
    const userTest2 = await User.findOne({ username: 'test2' });

    if (!userTest || !userTest2) {
      console.log('❌ Users "test" and "test2" not found.');
      console.log('   Create them first: test / test2');
      process.exit(1);
      return;
    }

    const roomId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const messages = [];
    let ts = new Date(Date.now() - 30 * 60 * 1000);

    for (const msg of MESSAGES) {
      const user = msg.sender === 'test' ? userTest : userTest2;
      messages.push({
        userId: user._id.toString(),
        username: user.username,
        text: msg.text,
        timestamp: ts.toISOString()
      });
      ts = new Date(ts.getTime() + 45000 + Math.random() * 60000);
    }

    const report = { ...REPORT, roomId };

    // Conversation log
    const conversationLog = {
      roomId,
      topic: TOPIC,
      mode: 'challenge',
      participants: [
        { userId: userTest._id.toString(), username: userTest.username },
        { userId: userTest2._id.toString(), username: userTest2.username }
      ],
      messages,
      duration: 1800,
      startedAt: messages[0].timestamp,
      endedAt: new Date().toISOString(),
      challengeData: CHALLENGE_DATA,
      report: report,
      exportStatus: null,
      expiresAt: null
    };

    // Analysis report (separate)
    const analysisReport = {
      roomId,
      ...REPORT
    };

    console.log('\n📦 MOCK DATA GENERATED');
    console.log('=====================\n');

    console.log('📁 CONVERSATION LOG:');
    console.log('Key: conversation_' + roomId);
    console.log(JSON.stringify(conversationLog, null, 2));

    console.log('\n📊 ANALYSIS REPORT:');
    console.log('Key: analysis_report_' + roomId);
    console.log(JSON.stringify(analysisReport, null, 2));

    console.log(`\n📝 Room ID: ${roomId}`);
    console.log('\n💡 To use in app:');
    console.log(`1. Copy the conversation log to AsyncStorage key: conversation_${roomId}`);
    console.log(`2. Copy the analysis report to AsyncStorage key: analysis_report_${roomId}`);
    console.log('3. Navigate to History → tap the log to view');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

generateDebateLogs();