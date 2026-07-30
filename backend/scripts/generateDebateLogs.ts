import mongoose from 'mongoose';
import { config } from '../src/config';
import DebateHistory from '../src/models/DebateHistory';
import User from '../src/models/User';

// Topic for the debate
const TOPIC = {
  id: 'topic_college',
  title: 'College education is overrated',
  category: 'Social'
};

// Define styles for both users
const USER_STYLES = {
  test: {
    // More argumentative, structured, uses statistics-like language
    messages: [
      "Hi! Ok let's do this.",
      "I'm curious to hear your take on this.",
      "From a purely economic standpoint, college doesn't make sense anymore.",
      "The data clearly shows that degree inflation is a real issue.",
      "Many employers are now prioritizing skills over credentials.",
      "I've read studies that suggest critical thinking can be developed without formal education.",
      "The opportunity cost of spending 4 years in college is enormous.",
      "Look at the tech industry - they're hiring based on portfolios now.",
      "I believe we're experiencing a paradigm shift in education.",
      "The prestige of universities is fading in many sectors.",
      "Online learning platforms are revolutionizing education access.",
      "The alumni networks are becoming less relevant in the digital age.",
      "We need to prepare students for a rapidly changing job market.",
      "The traditional curriculum is often years behind industry needs.",
      "I'd recommend apprenticeships over degrees for many fields.",
      "The debt crisis is a symptom of a broken system.",
      "We should treat education as a lifelong journey, not a 4-year milestone.",
      "The best learning happens when you're solving real problems.",
      "I think we need to trust people to guide their own education.",
      "This conversation needs to happen more often in public discourse."
    ],
    replies: [
      "That's an interesting perspective, but have you considered...",
      "I see your point, however the data suggests otherwise.",
      "While that's true for some, the majority still benefit.",
      "Let me challenge that assumption with some facts.",
      "Actually, studies show that college graduates earn significantly more.",
      "That's a common misconception, let me clarify.",
      "I think you're oversimplifying a complex issue.",
      "The research actually supports the opposite conclusion.",
      "That's not entirely accurate based on what I've read.",
      "I'd argue that the benefits extend beyond just economics.",
      "Let's look at this from another angle.",
      "The evidence doesn't really support that conclusion.",
      "I disagree, and here's why...",
      "That's one perspective, but there are other factors at play.",
      "I think we need to be more nuanced about this."
    ]
  },
  test2: {
    messages: [
      "Hey! Great topic choice.",
      "I'm excited to hear what you think.",
      "Interesting point, but I think there's another side to consider.",
      "I know several people whose lives were transformed by college.",
      "The friends and connections I made were worth it honestly.",
      "For first-generation students, college can be life-changing.",
      "I think we underestimate the value of living away from home.",
      "There's something about being surrounded by curious people.",
      "The professors I had really shaped my thinking.",
      "Not everyone has the privilege to learn independently.",
      "I found my passion through a random elective I took.",
      "The structure helped me develop discipline and focus.",
      "Some people need that external motivation to learn.",
      "We shouldn't throw out the whole system because it's imperfect.",
      "I'd like to see more vocational options within universities.",
      "Maybe we just need to modernize the approach.",
      "Both sides have valid points honestly.",
      "We need to find a middle ground that serves everyone.",
      "I appreciate you challenging my views.",
      "This has been a really interesting discussion."
    ],
    replies: [
      "Hmm I see what you're saying but I gotta disagree somewhat.",
      "Wait, don't you think college does more than just job prep?",
      "I mean, I've met so many smart people who really benefited from college.",
      "Yeah the debt part sucks, I'll give you that.",
      "But like, not everyone can be a self-made entrepreneur you know?",
      "Some people need that structured environment to learn effectively.",
      "The networking opportunities are pretty valuable too.",
      "And what about professions like medicine or law?",
      "You can't really learn surgery from YouTube right?",
      "I get your point though, the system does need fixing.",
      "Maybe we need to reform it rather than abandon it?",
      "Like make it more affordable and accessible to everyone.",
      "Not everyone learns the same way, that's for sure.",
      "Some of my best learning happened in group discussions.",
      "The critical thinking skills are useful in any job though.",
      "I think we're both right in different ways.",
      "It's complicated, there's no one-size-fits-all answer.",
      "I appreciate your perspective though, makes me think.",
      "This has been a good convo, let's agree to disagree somewhat.",
      "Thanks for the interesting discussion!"
    ]
  }
};

async function generateDebateLogs() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoUri);
    console.log('📊 Connected to MongoDB');

    // Get test and test2 users
    const userTest = await User.findOne({ username: 'test' });
    const userTest2 = await User.findOne({ username: 'test2' });

    if (!userTest || !userTest2) {
      console.log('❌ Users "test" and "test2" not found. Please create them first.');
      console.log('   Make sure you have users with usernames: test and test2');
      process.exit(1);
      return;
    }

    console.log(`👤 Found users: ${userTest.username} and ${userTest2.username}`);

    // Generate 1 debate log
    const roomId = `${TOPIC.id}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    // Start with test2 (more conversational)
    const firstSpeaker = 'test2';
    const messages = [];
    
    // Generate 20 messages total
    const totalMessages = 20;
    
    let timestamp = new Date(Date.now() - 30 * 60 * 1000);
    let user1MsgCount = 0;
    let user2MsgCount = 0;
    
    // Alternate speakers
    for (let i = 0; i < totalMessages; i++) {
      // Determine who speaks based on alternating pattern
      // If firstSpeaker is 'test2', then even indices (0,2,4...) are test2, odd are test
      // If firstSpeaker is 'test', then even indices are test, odd are test2
      const isTestSpeaker = (firstSpeaker === 'test2') 
        ? (i % 2 !== 0)  // If test2 starts, test speaks on odd indices
        : (i % 2 === 0); // If test starts, test speaks on even indices
      
      // Select user and their message style
      const user = isTestSpeaker ? userTest : userTest2;
      const username = isTestSpeaker ? 'test' : 'test2';
      const style = isTestSpeaker ? USER_STYLES.test : USER_STYLES.test2;
      
      // Alternate between starting messages and replies
      const isStartMessage = i < 2 || (i % 3 === 0 && i < totalMessages - 2);
      const messagePool = isStartMessage ? style.messages : style.replies;
      
      // Select message based on position to ensure variety
      const messageIndex = i % messagePool.length;
      let text = messagePool[messageIndex];
      
      // Add some randomness
      if (Math.random() > 0.7) {
        text = text.replace('.', '...');
      }
      if (Math.random() > 0.8) {
        text = text.replace('!', '?!');
      }
      if (Math.random() > 0.6) {
        text = text.toLowerCase();
      }
      if (Math.random() > 0.85) {
        const words = text.split(' ');
        const idx = Math.floor(Math.random() * words.length);
        if (words[idx].length > 3) {
          words[idx] = words[idx].slice(0, -1) + words[idx].slice(-1).toUpperCase();
        }
        text = words.join(' ');
      }
      
      messages.push({
        userId: user._id.toString(),
        username: username,
        text: text,
        timestamp: new Date(timestamp.getTime())
      });
      
      if (isTestSpeaker) {
        user1MsgCount++;
      } else {
        user2MsgCount++;
      }
      
      // Random delay between messages (30-90 seconds)
      timestamp = new Date(timestamp.getTime() + 30000 + Math.random() * 60000);
      
      // Add occasional pause (longer delay)
      if (i > 3 && i % 5 === 0) {
        timestamp = new Date(timestamp.getTime() + 90000 + Math.random() * 60000);
      }
    }

    const duration = Math.floor((Date.now() - messages[0].timestamp.getTime()) / 1000);

    // Create debate log
    const debate = new DebateHistory({
      roomId,
      topic: {
        id: TOPIC.id,
        title: TOPIC.title,
        category: TOPIC.category
      },
      participants: [
        { userId: userTest._id.toString(), username: userTest.username },
        { userId: userTest2._id.toString(), username: userTest2.username }
      ],
      messages: messages.map(m => ({
        userId: m.userId,
        username: m.username,
        text: m.text,
        timestamp: m.timestamp
      })),
      duration: Math.min(duration, 3600),
      startedAt: messages[0].timestamp,
      endedAt: new Date(),
      status: 'completed'
    });

    await debate.save();
    
    console.log(`✅ Generated debate: ${TOPIC.title}`);
    console.log(`   📝 ${messages.length} messages (test: ${user1MsgCount}, test2: ${user2MsgCount})`);
    console.log(`   ⏱️ ${Math.floor(duration / 60)} minutes duration`);
    console.log(`   🆔 Room ID: ${roomId}`);

    console.log('\n🎉 Debate log generated successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Go to History in the app');
    console.log('2. Find the debate with roomId:', roomId);
    console.log('3. Click "Analyze Debate"');
    console.log('4. View the analysis for both users');
    console.log('\n💡 The two users should show different communication styles:');
    console.log('   - test: More argumentative (higher persuasive score)');
    console.log('   - test2: More conversational (higher collaborative score)');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error generating debates:', error);
    process.exit(1);
  }
}

// Run the script
generateDebateLogs();