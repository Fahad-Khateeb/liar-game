// backend/src/routes/topicRoutes.ts
import { Router } from 'express';
import Topic from '../models/Topic';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get all active topics (protected route)
router.get('/', authenticate, async (req, res) => {
  try {
    const topics = await Topic.find({ isActive: true }).select('-__v');
    res.json(topics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch topics' });
  }
});

// Get a single topic by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id).select('-__v');
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    res.json(topic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch topic' });
  }
});

// Seed initial topics (for development - remove in production)
router.post('/seed', authenticate, async (req, res) => {
  try {
    const initialTopics = [
      {
        title: "Social media does more harm than good",
        description: "Conversation the impact of social media on mental health, relationships, and society.",
        category: "social"
      },
      {
        title: "Universal basic income should be implemented",
        description: "Discuss whether UBI is a viable solution for economic inequality and automation.",
        category: "political"
      },
      {
        title: "AI will replace most human jobs within 10 years",
        description: "Conversation the future of work in the age of artificial intelligence.",
        category: "technological"
      },
      {
        title: "Traditional education is becoming obsolete",
        description: "Discuss whether online learning and self-education are replacing formal schooling.",
        category: "cultural"
      },
      {
        title: "Lying is sometimes justified",
        description: "Conversation the ethics of deception in different contexts.",
        category: "ethical"
      },
      {
        title: "Remote work improves quality of life",
        description: "Discuss the benefits and drawbacks of working from home.",
        category: "cultural"
      },
      {
        title: "Censorship on social media is necessary",
        description: "Conversation the balance between free speech and preventing harm online.",
        category: "ethical"
      },
      {
        title: "Animal testing should be banned",
        description: "Discuss the ethics of using animals for scientific research.",
        category: "ethical"
      },
      {
        title: "Nuclear energy is the best solution for climate change",
        description: "Conversation the role of nuclear power in sustainable energy policy.",
        category: "technological"
      },
      {
        title: "College education is overrated",
        description: "Discuss whether university degrees are worth the cost and time.",
        category: "cultural"
      }
    ];

    for (const topic of initialTopics) {
      await Topic.findOneAndUpdate(
        { title: topic.title },
        topic,
        { upsert: true, new: true }
      );
    }

    res.json({ message: 'Topics seeded successfully', count: initialTopics.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to seed topics' });
  }
});

export default router;