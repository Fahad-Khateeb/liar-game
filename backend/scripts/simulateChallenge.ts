// // backend/scripts/simulateFullChallenge.ts
// import mongoose from 'mongoose';
// import { config } from '../src/config';
// import User from '../src/models/User';
// import { saveConversationLog, saveReportLocal } from '../../mobile/services/localStorage';

// // ============ MOCK DATA ============
// const USERS = { test: 'test', test2: 'test2' };

// const PICK_PHASE = [
//   { text: "Alright, this is exciting! Going with my gut on this one.", sender: 'test' },
//   { text: "I'm feeling confident about this. Here we go!", sender: 'test2' },
//   { text: "No hesitation. I know what I want.", sender: 'test' },
//   { text: "This is tougher than I thought... okay, I've decided.", sender: 'test2' },
// ];

// const DECLARE_PHASE = [
//   { text: "I'll reveal my pick first. I went with something bold.", sender: 'test' },
//   { text: "Interesting. I think I know your pattern.", sender: 'test2' },
//   { text: "I'm actually pretty confident about what you chose.", sender: 'test' },
//   { text: "Really? I doubt you've got me figured out.", sender: 'test2' },
//   { text: "I went with my first instinct. It's usually right.", sender: 'test' },
//   { text: "I went against my first instinct. Too obvious.", sender: 'test2' },
//   { text: "I think I've read your style pretty well by now.", sender: 'test' },
//   { text: "We'll see about that. I threw you off, I bet.", sender: 'test2' },
//   { text: "You're not as unpredictable as you think.", sender: 'test' },
//   { text: "And you're not as perceptive as you think!", sender: 'test2' },
// ];

// const DECIDE_PHASE = [
//   { text: "This is it. Final decisions locked in.", sender: 'test' },
//   { text: "I'm sticking with my original gut on the final pick.", sender: 'test2' },
//   { text: "I'm predicting you'll change your final pick. You hesitate.", sender: 'test' },
//   { text: "I'm way more consistent than you give me credit for.", sender: 'test2' },
//   { text: "I've got your final guess predicted perfectly.", sender: 'test' },
//   { text: "I doubt it. I've been playing mind games all along.", sender: 'test2' },
//   { text: "Everything's locked. No regrets.", sender: 'test' },
//   { text: "Same. Let's see who read the other better.", sender: 'test2' },
//   { text: "I think I overthought some of these. Oh well.", sender: 'test' },
//   { text: "I definitely second-guessed myself too much.", sender: 'test2' },
// ];

// const AFTERMATH_PHASE = [
//   { text: "That was intense! I didn't expect it to go that way.", sender: 'test' },
//   { text: "I know! I was second-guessing the whole time.", sender: 'test2' },
//   { text: "I think I got some of your tells, but not all.", sender: 'test' },
//   { text: "You definitely threw me off with your declared guess.", sender: 'test2' },
//   { text: "I wonder what the AI analysis will say about our convo.", sender: 'test' },
//   { text: "Same, I always find the linguistic analysis fascinating.", sender: 'test2' },
//   { text: "I think I was more consistent than I thought I'd be.", sender: 'test' },
//   { text: "I definitely overthought some of my decisions.", sender: 'test2' },
//   { text: "This was really fun. We should do another sometime.", sender: 'test' },
//   { text: "Definitely! I'd love to see how our stats evolve.", sender: 'test2' },
//   { text: "The trust and deduction metrics will be interesting.", sender: 'test' },
//   { text: "I wonder who had better pick prediction accuracy.", sender: 'test2' },
// ];

// const CHALLENGE_DATA = {
//   originalPick: 'R',
//   declaredPick: 'R',
//   declaredGuess: 'B',
//   finalPick: 'R',
//   finalGuess: 'B',
//   predictedFinalPick: 'R',
//   predictedFinalGuess: 'B',
//   opponentOriginalPick: 'B',
//   opponentDeclaredPick: 'B',
//   opponentDeclaredGuess: 'R',
//   opponentFinalPick: 'B',
//   opponentFinalGuess: 'R',
//   opponentPredictedFinalPick: 'B',
//   opponentPredictedFinalGuess: 'R'
// };

// // ============ MOCK REPORT ============
// const MOCK_REPORT = {
//   roomId: null, // Will be set
//   features: {
//     pronouns: { I: 0.15, you: 0.12, we: 0.06, they: 0.04, it: 0.08 },
//     verb_forms: { present: 0.45, past: 0.20, future: 0.10, imperative: 0.05 },
//     passive_voice: { score: 0.12 },
//     subordination: { score: 0.35 },
//     stance_markers: { score: 0.48 },
//     discourse_markers: { score: 0.32 },
//     nominalization: { score: 0.22 },
//     lexical: { score: 0.58 },
//     other: { score: 0.12 },
//     social_digital: { score: 0.28 }
//   },
//   opponentFeatures: {
//     pronouns: { I: 0.10, you: 0.14, we: 0.08, they: 0.05, it: 0.06 },
//     verb_forms: { present: 0.40, past: 0.25, future: 0.08, imperative: 0.04 },
//     passive_voice: { score: 0.08 },
//     subordination: { score: 0.28 },
//     stance_markers: { score: 0.40 },
//     discourse_markers: { score: 0.28 },
//     nominalization: { score: 0.18 },
//     lexical: { score: 0.52 },
//     other: { score: 0.10 },
//     social_digital: { score: 0.22 }
//   },
//   criticalThinking: {
//     entailment_score: 0.68,
//     contradiction_score: 0.22,
//     neutral_score: 0.10
//   },
//   opponentCriticalThinking: {
//     entailment_score: 0.60,
//     contradiction_score: 0.18,
//     neutral_score: 0.22
//   },
//   socialEmotional: {
//     average: {
//       emotions: {
//         joy: 0.32,
//         sadness: 0.08,
//         anger: 0.06,
//         fear: 0.04,
//         disgust: 0.02,
//         surprise: 0.18,
//         neutral: 0.30
//       },
//       dominant_emotion: 'joy'
//     }
//   },
//   opponentSocialEmotional: {
//     average: {
//       emotions: {
//         joy: 0.28,
//         sadness: 0.10,
//         anger: 0.08,
//         fear: 0.06,
//         disgust: 0.03,
//         surprise: 0.15,
//         neutral: 0.30
//       },
//       dominant_emotion: 'neutral'
//     }
//   },
//   combinedSummary: "Both users engaged in a balanced, strategic challenge. User 1 (test) was slightly more confident and direct, while User 2 (test2) was more cautious and analytical. The exchange showed good rapport and mutual respect."
// };

// // ============ MAIN SIMULATION ============
// async function simulateFullChallenge() {
//   try {
//     await mongoose.connect(config.mongoUri);
//     console.log('📊 Connected to MongoDB');

//     const userTest = await User.findOne({ username: 'test' });
//     const userTest2 = await User.findOne({ username: 'test2' });

//     if (!userTest || !userTest2) {
//       console.log('❌ Users "test" and "test2" not found.');
//       console.log('   Create them first: test / test2');
//       process.exit(1);
//       return;
//     }

//     console.log(`👤 Found users: ${userTest.username} and ${userTest2.username}`);

//     // Generate room ID
//     const roomId = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
//     console.log(`🏠 Created room: ${roomId}`);

//     // Build messages with timestamps
//     const messages = [];
//     let ts = new Date(Date.now() - 25 * 60 * 1000); // 25 minutes ago

//     const phases = [
//       { name: 'pick', messages: PICK_PHASE, duration: 60 },
//       { name: 'declare', messages: DECLARE_PHASE, duration: 300 },
//       { name: 'decide', messages: DECIDE_PHASE, duration: 1800 },
//       { name: 'aftermath', messages: AFTERMATH_PHASE, duration: 0 },
//     ];

//     // System messages for phase transitions
//     const phaseSystemMessages = {
//       pick: '🎯 Challenge started! Pick Red or Blue (60s)',
//       declare: '📢 Both users have picked! Entering Declare phase (5min)',
//       decide: '🧠 Both users have declared! Entering Decide phase (30min)',
//       aftermath: '🎉 Both users have decided! Entering Aftermath'
//     };

//     // Lock decisions message
//     const lockMessage = '🔒 Both users have locked their decisions!';

//     for (let p = 0; p < phases.length; p++) {
//       const phase = phases[p];
      
//       // Add phase transition system message
//       messages.push({
//         userId: 'system',
//         username: 'system',
//         text: phaseSystemMessages[phase.name as keyof typeof phaseSystemMessages],
//         timestamp: ts.toISOString()
//       });
//       ts = new Date(ts.getTime() + 2000);

//       // Add user messages for this phase
//       for (let i = 0; i < phase.messages.length; i++) {
//         const msg = phase.messages[i];
//         const user = msg.sender === 'test' ? userTest : userTest2;
//         messages.push({
//           userId: user._id.toString(),
//           username: user.username,
//           text: msg.text,
//           timestamp: ts.toISOString()
//         });
//         // Random delay between messages (20-60 seconds)
//         ts = new Date(ts.getTime() + 20000 + Math.random() * 40000);
//       }

//       // Add lock message for decide phase
//       if (phase.name === 'decide') {
//         messages.push({
//           userId: 'system',
//           username: 'system',
//           text: lockMessage,
//           timestamp: ts.toISOString()
//         });
//         ts = new Date(ts.getTime() + 3000);
//       }

//       // Add completion system message (except aftermath)
//       if (phase.name !== 'aftermath') {
//         const completeText = {
//           pick: '📢 Both users have picked! Entering Declare phase',
//           declare: '🧠 Both users have declared! Entering Decide phase',
//           decide: '🎉 Both users have decided! Entering Aftermath'
//         }[phase.name];
        
//         if (completeText) {
//           messages.push({
//             userId: 'system',
//             username: 'system',
//             text: completeText,
//             timestamp: ts.toISOString()
//           });
//           ts = new Date(ts.getTime() + 2000);
//         }
//       }
//     }

//     // Final timestamp
//     const endedAt = ts.toISOString();
//     const duration = Math.floor((new Date(endedAt).getTime() - new Date(messages[0].timestamp).getTime()) / 1000);

//     // Remove the initial report: null and assign the report directly
//     const conversationLog = {
//       roomId,
//       topic: { id: 'challenge', title: 'Red or Blue' },
//       mode: 'challenge',
//       participants: [
//         { userId: userTest._id.toString(), username: userTest.username },
//         { userId: userTest2._id.toString(), username: userTest2.username }
//       ],
//       messages,
//       duration,
//       startedAt: messages[0].timestamp,
//       endedAt,
//       challengeData: CHALLENGE_DATA,
//       report: report,  // ← Assign the report object directly
//       exportStatus: null,
//       expiresAt: null
//     };

//     console.log(`📝 Generated ${messages.length} messages (${duration}s duration)`);

//     // Create mock report with roomId
// const report = {
//   roomId,
//   username: userTest.username,
//   opponentUsername: userTest2.username,
//   session: {
//     topic: 'Red or Blue',
//     topicCategory: 'Game',
//     duration: duration,
//     date: new Date(),
//     mode: 'challenge'
//   },
//   features: MOCK_REPORT.features,
//   opponentFeatures: MOCK_REPORT.opponentFeatures,
//   criticalThinking: MOCK_REPORT.criticalThinking,
//   opponentCriticalThinking: MOCK_REPORT.opponentCriticalThinking,
//   socialEmotional: MOCK_REPORT.socialEmotional,
//   opponentSocialEmotional: MOCK_REPORT.opponentSocialEmotional,
//   combinedSummary: MOCK_REPORT.combinedSummary,
//   processingTime: 1234
// };

//     // Save conversation log
//     await saveConversationLog(roomId, conversationLog);
//     console.log('💾 Conversation log saved');

//     // Save report
//     await saveReportLocal(report);
//     console.log('🧠 Analysis report saved');

//     // Update conversation log with report
//     conversationLog.report = report;
//     await saveConversationLog(roomId, conversationLog);
//     console.log('🔄 Conversation log updated with report');

//     // Also output to console for manual inspection
//     console.log('\n📦 FULL CHALLENGE SIMULATION COMPLETE');
//     console.log('====================================\n');
//     console.log(`📁 Room ID: ${roomId}`);
//     console.log(`📊 Messages: ${messages.length}`);
//     console.log(`⏱️ Duration: ${Math.floor(duration / 60)} minutes`);
//     console.log(`📝 Participants: ${userTest.username}, ${userTest2.username}`);
//     console.log('\n💡 In the app:');
//     console.log(`   Navigate to History → tap "${roomId}" to view the full challenge`);
//     console.log('   Analysis report should be available in History Detail');

//     // Save to a file for easy viewing
//     const fs = require('fs');
//     const output = {
//       roomId,
//       conversation: conversationLog,
//       report: report
//     };
//     fs.writeFileSync(`./simulated_challenge_${roomId}.json`, JSON.stringify(output, null, 2));
//     console.log(`\n📄 Also saved to: simulated_challenge_${roomId}.json`);

//     process.exit(0);
//   } catch (error) {
//     console.error('❌ Error:', error);
//     process.exit(1);
//   }
// }

// simulateFullChallenge();