// backend/scripts/generateConversationLogs.ts
import mongoose from 'mongoose';
import { config } from '../src/config';
import ConversationHistory from '../src/models/ConversationHistory';
import User from '../src/models/User';

// Topic for the conversation
const TOPIC = {
  id: 'topic_college',
  title: 'College education is overrated',
  category: 'Social'
};

// Define styles for both users
const USER_STYLES = {
  test: {
    // More argumentative, structured, uses statistics-like language
    // Each message is 50-150 words to get more balanced features
    messages: [
      "Hi there! I'm really looking forward to this discussion. I think the topic of whether college education is overrated is fascinating and complex. There are so many factors to consider, from the skyrocketing costs to the changing job market and the rise of alternative learning paths.",
      
      "I'm curious to hear your perspective on this. From what I've observed, the traditional college model seems increasingly out of step with what employers actually need. Many companies are dropping degree requirements and focusing more on skills and practical experience.",
      
      "From a purely economic standpoint, college simply doesn't make sense anymore for many people. The average student debt is over $30,000, and many graduates end up in jobs that don't even require a degree. The return on investment has been declining for decades.",
      
      "The data clearly shows that degree inflation is a serious issue. Jobs that once required a high school diploma now ask for bachelor's degrees, not because the work has changed, but because employers use degrees as a filtering mechanism. This creates a vicious cycle.",
      
      "Many employers are now prioritizing skills over credentials, definitely. I've seen this firsthand in the tech industry, where companies like Google, Apple, and IBM have dropped degree requirements for many positions. They've realized that demonstrated ability matters more than credentials.",
      
      "I've read compelling studies suggesting critical thinking can be developed without formal education. In fact, some research indicates that self-directed learning and real-world problem-solving can be more effective than classroom instruction for developing certain skills.",
      
      "The opportunity cost of spending 4 years in college is enormous! During those years, students could be gaining work experience, building a portfolio, or starting a business. That's 4 years of lost income and 4 years of delayed career progression.",
      
      "Look at the tech industry - they're hiring based on portfolios now. A developer with a strong GitHub profile and real projects often gets hired over someone with a computer science degree but no practical experience. This trend is spreading to other industries too.",
      
      "I believe we're experiencing a paradigm shift in education. The traditional lecture-based model is being challenged by more interactive, project-based approaches. Online learning platforms are demonstrating that effective education can happen outside the classroom.",
      
      "The prestige of universities is fading in many sectors, certainly. With the rise of alternative credentials, micro-degrees, and bootcamps, employers are starting to realize that a degree doesn't necessarily indicate competence or readiness for the workforce.",
      
      "Online learning platforms are revolutionizing education access! Platforms like Coursera, edX, and Udemy offer high-quality courses from top universities at a fraction of the cost. This democratization of education is making traditional colleges less essential.",
      
      "The alumni networks are becoming less relevant in the digital age. Professional networking now happens online through platforms like LinkedIn, GitHub, and Twitter. People are building connections based on shared interests and skills, not just where they went to school.",
      
      "We need to prepare students for a rapidly changing job market. The skills that were valuable 10 years ago may be obsolete tomorrow. Traditional colleges are too slow to adapt their curricula, leaving graduates unprepared for the actual demands of the workforce.",
      
      "The traditional curriculum is often years behind industry needs. By the time a course is developed and approved, the industry has already moved on. This lag is particularly problematic in fields like technology, where change happens at breakneck speed.",
      
      "I'd recommend apprenticeships over degrees for many fields. Apprenticeships combine hands-on learning with mentorship, and they often lead directly to job offers. They provide real experience and networking opportunities that a classroom simply cannot replicate.",
      
      "The debt crisis is a symptom of a broken system, absolutely. We're burdening young people with massive debt at the start of their careers, which delays major life milestones like buying a home, starting a family, or even pursuing entrepreneurship.",
      
      "We should treat education as a lifelong journey, not a 4-year milestone. The concept of front-loading all education into early adulthood is outdated. Continuous learning, upskilling, and reskilling should be the norm throughout our careers.",
      
      "The best learning happens when you're solving real problems. Theory has its place, but practical application is where true understanding develops. Colleges often focus too heavily on theoretical knowledge at the expense of hands-on experience.",
      
      "I think we need to trust people to guide their own education. Not everyone thrives in a traditional academic environment, and that's okay. We should support diverse paths to success, including vocational training, entrepreneurship, and self-directed learning.",
      
      "This conversation needs to happen more often in public discourse. Education is one of the most important investments society makes, and we need to have honest conversations about what works, what doesn't, and how we can improve the system for everyone."
    ],
    replies: [
      "That's an interesting perspective, and I appreciate you sharing it. However, I think there are several important factors you might be overlooking. The value of a college education extends far beyond just the economic return on investment.",
      
      "I see your point, but I believe the data suggests otherwise when you look at lifetime earnings and career trajectories. College graduates consistently earn more over their lifetimes, and they also tend to have better benefits, more job security, and greater career mobility.",
      
      "While that's true for some fields, the majority of people still benefit significantly from a college education. The networking opportunities alone can be transformative, especially for first-generation students who might not have professional connections otherwise.",
      
      "Let me challenge that assumption with some compelling evidence. Studies consistently show that college graduates are more likely to be employed, less likely to be unemployed, and more likely to have jobs that provide health insurance and retirement benefits.",
      
      "Actually, studies show that college graduates earn significantly more over time. The wage gap between degree holders and non-degree holders has actually widened in recent years, despite the rise of alternative credentials and the increasing cost of tuition.",
      
      "That's a common misconception, so let me clarify the research. While there are certainly examples of successful people without degrees, they are the exception rather than the rule. For most people, a college degree remains a reliable path to economic stability.",
      
      "I think you're oversimplifying a very complex issue. Education serves multiple purposes: personal growth, critical thinking development, social skills, and exposure to diverse perspectives. These benefits are difficult to quantify but are incredibly valuable.",
      
      "The research actually supports the opposite conclusion, you know. Studies on cognitive development show that college education correlates with improved analytical thinking, problem-solving abilities, and even better health outcomes and civic engagement.",
      
      "That's not entirely accurate based on what I've read. The benefits of college education extend well beyond economics to include improved quality of life, better health outcomes, lower crime rates, and stronger civic participation.",
      
      "I'd argue that the benefits extend well beyond just economics. College provides a unique environment for personal growth, exposure to diverse perspectives, and the development of critical thinking skills that are essential for navigating a complex world.",
      
      "Let's look at this from another angle entirely. What about the social and emotional development that happens during college? Living away from home, managing your own schedule, and interacting with people from different backgrounds all contribute to personal growth.",
      
      "The evidence doesn't really support that conclusion at all. While there are certainly issues with the current system, the overall impact of college education on individuals and society is overwhelmingly positive. We should focus on reform, not abandonment.",
      
      "I respectfully disagree, and I'd like to explain why. The benefits of college are not just financial. College graduates tend to have better health, longer lifespans, and more satisfying relationships. These outcomes matter even if they're harder to quantify.",
      
      "That's one perspective, but I think there are other factors at play. The college experience is about more than job preparation. It's about discovering your passions, learning to think critically, and building relationships that can last a lifetime.",
      
      "I think we need to be much more nuanced about this issue. There are legitimate criticisms of the current system, but throwing out the entire model would be throwing away something that has consistently produced positive outcomes for individuals and society."
    ]
  },
  test2: {
    // More empathetic, conversational, uses personal experiences
    // Each message is 50-150 words to get more balanced features
    messages: [
      "Hey there! This is such a great topic to discuss. I'm really excited to hear what you think about all of this. I've been thinking a lot about education lately, especially with everything changing so fast in the world.",
      
      "I'm so excited to hear your thoughts on this topic! It's one that I think about a lot, especially since I've seen how education has affected people I know personally. Everyone seems to have a different experience with college.",
      
      "Interesting point, but I think there's another side to consider. While college costs are definitely a problem, we shouldn't overlook the transformative power of higher education for many people, especially those who are the first in their families to attend.",
      
      "I know several people whose lives were transformed by college education. One of my close friends was the first in her family to go to college, and it completely changed her trajectory. She found her passion in environmental science and now works for a nonprofit.",
      
      "The friends and connections I made were honestly worth it! I met some of my closest friends in college, and those relationships have been invaluable both personally and professionally. I can't imagine my life without those connections.",
      
      "For first-generation students, college can be absolutely life-changing. It opens doors that would otherwise remain closed, and it provides a pathway to careers that might seem completely out of reach. That's something we shouldn't discount.",
      
      "I think we underestimate the value of living away from home. Learning to be independent, managing your own finances, and navigating life without parental support are all important aspects of personal development that happen during college years.",
      
      "There's something truly special about being surrounded by curious people. The intellectual environment of a university, where people are constantly questioning assumptions and exploring new ideas, is something that's hard to replicate in other settings.",
      
      "The professors I had really shaped my thinking, you know? I had some incredible mentors who inspired me to pursue a career I love. Their guidance and support were invaluable, and I don't think I would have found my path without them.",
      
      "Not everyone has the privilege to learn independently. Some people thrive in structured environments where they can get feedback, guidance, and support from instructors. Those students might struggle without the structure that college provides.",
      
      "I found my passion through a random elective I took! I signed up for a philosophy class on a whim, and it completely changed my perspective on the world. That kind of serendipity is one of the great benefits of a liberal arts education.",
      
      "The structure helped me develop discipline and focus. Before college, I struggled with procrastination and time management. The demands of college forced me to develop study habits and organizational skills that have served me well in my career.",
      
      "Some people need that external motivation to learn effectively. Not everyone is a self-starter who can teach themselves complex subjects. Having professors, deadlines, and classmates provides accountability that many students need to succeed.",
      
      "We shouldn't throw out the whole system because it's imperfect. There are definitely problems that need to be addressed, but I believe we should be focused on reforming and improving the system rather than dismantling it entirely.",
      
      "I'd love to see more vocational options within universities. Not everyone wants to pursue a traditional academic path, and that's okay. We should make college more flexible and diverse to accommodate different learning styles and career goals.",
      
      "Maybe we just need to modernize the approach, don't you think? There's no reason why we can't combine the best aspects of traditional education with new technologies and teaching methods. We need to evolve, not abandon.",
      
      "Both sides have valid points honestly. I can see why people are frustrated with the current system, but I also see the value that college education provides for so many people. The truth is somewhere in the middle.",
      
      "We need to find a middle ground that serves everyone well. The answer isn't to either embrace or reject higher education entirely. We need to find ways to make college more accessible, more affordable, and more relevant to the modern world.",
      
      "I really appreciate you challenging my views on this, seriously! It's so important to have these conversations and to consider different perspectives. I've definitely learned a lot from thinking about this topic more deeply.",
      
      "This has been such a really interesting discussion, thank you! I've enjoyed hearing your perspective, and it's given me a lot to think about. I hope we can continue this conversation in the future."
    ],
    replies: [
      "Hmm I see what you're saying but I do have some reservations about that perspective. While I agree that college has benefits, I think we also need to acknowledge its limitations and the ways in which it doesn't work for everyone.",
      
      "Wait, don't you think college does more than just job preparation? I think we tend to focus too much on the economic benefits and not enough on the personal growth, intellectual development, and social connections that college facilitates.",
      
      "I mean, I've met so many smart people who really benefited from college. But I've also met brilliant people who didn't go to college and are thriving. I think it really depends on the individual and what they want out of life.",
      
      "Yeah the debt part is definitely a serious problem, I'll give you that. It's really heartbreaking to see so many young people starting their careers burdened with such significant financial obligations. Something needs to change.",
      
      "But like, not everyone can be a self-made entrepreneur, you know? Most people need a structured path to a career, and college provides that structure. It's not perfect, but it works for a lot of people.",
      
      "Some people need that structured environment to learn effectively. I know I did. Without the deadlines and expectations that college provided, I would have procrastinated endlessly. The structure was essential for my success.",
      
      "The networking opportunities are pretty valuable too, honestly. I've gotten several job opportunities through connections I made in college, and those relationships continue to be important in my career.",
      
      "And what about professions like medicine or law? You can't really become a doctor or lawyer without a formal education. For certain professions, college isn't just helpful—it's absolutely essential.",
      
      "You can't really learn surgery from YouTube, right? Some skills require hands-on training with experts in controlled environments. There's no substitute for that kind of education and experience.",
      
      "I get your point though, the system does need fixing, for sure. It's too expensive, too exclusive, and too slow to adapt to changing circumstances. We definitely need to make some significant changes.",
      
      "Maybe we need to reform it rather than abandon it? I think we should focus on making college more accessible and more effective, rather than dismissing the entire institution as outdated or obsolete.",
      
      "Like make it more affordable and accessible to everyone, right? If we could find a way to provide high-quality education without the crushing debt, I think a lot of the criticisms would become less relevant.",
      
      "Not everyone learns the same way, that's for certain. Some people thrive in academic environments, while others learn better through hands-on experience or self-directed study. We need to accommodate different learning styles.",
      
      "Some of my best learning happened in group discussions, you know? The collaborative environment of a classroom, where you can bounce ideas off other people and learn from different perspectives, is really valuable.",
      
      "The critical thinking skills are useful in any job though. Even if you don't use specific knowledge from your major, the analytical skills you develop in college are applicable across many different fields.",
      
      "I think we're both right in different ways, honestly. There's truth in both perspectives, and the best approach probably lies somewhere in the middle. We should acknowledge the value of college while also recognizing its limitations.",
      
      "It's complicated, there's no one-size-fits-all answer. Education is deeply personal, and what works for one person might not work for another. We need to be more flexible and understanding of different paths.",
      
      "I really appreciate your perspective though, it makes me think. I hadn't considered some of the points you raised, and they've definitely given me a more nuanced view of this issue.",
      
      "This has been a really productive conversation, let's agree to disagree somewhat. I think we both have valid points, and I've learned a lot from hearing your perspective. Thanks for sharing your thoughts!",
      
      "Thanks again for this discussion! It's been really valuable to explore this topic together. I hope we can continue to have these kinds of conversations in the future."
    ]
  }
};

async function generateConversationLogs() {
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

    // Generate 1 conversation log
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

    // Create conversation log
    const conversation = new ConversationHistory({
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

    await conversation.save();
    
    console.log(`✅ Generated conversation: ${TOPIC.title}`);
    console.log(`   📝 ${messages.length} messages (test: ${user1MsgCount}, test2: ${user2MsgCount})`);
    console.log(`   ⏱️ ${Math.floor(duration / 60)} minutes duration`);
    console.log(`   🆔 Room ID: ${roomId}`);

    console.log('\n🎉 Conversation log generated successfully!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error generating conversations:', error);
    process.exit(1);
  }
}

// Run the script
generateConversationLogs();