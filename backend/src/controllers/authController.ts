// backend/src/controllers/authController.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import DebateHistory from '../models/DebateHistory';
import { config } from '../config';


export const register = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already taken' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      password: hashedPassword
    });
    await user.save();
    
    // ✅ Return user without token
    res.status(201).json({
      user: {
        id: user._id,
        username: user.username,
        totalDebates: user.totalDebates || 0,
        debatesWon: user.debatesWon || 0,
        debatesLost: user.debatesLost || 0
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    const token = jwt.sign(
      { userId: user._id },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        totalDebates: user.totalDebates || 0,
        debatesWon: user.debatesWon || 0,
        debatesLost: user.debatesLost || 0
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // ✅ Get total debates (completed only)
    const totalDebates = await DebateHistory.countDocuments({
      'participants.userId': req.userId,
      status: 'completed'
    });

    // ✅ Get top topics (from completed debates)
    const debates = await DebateHistory.find({
      'participants.userId': req.userId,
      status: 'completed'
    }).select('topic');

    // Count topics
    const topicCount: { [key: string]: { name: string; count: number } } = {};
    debates.forEach(debate => {
      const topicId = debate.topic.id;
      const topicName = debate.topic.title;
      if (topicCount[topicId]) {
        topicCount[topicId].count++;
      } else {
        topicCount[topicId] = { name: topicName, count: 1 };
      }
    });

    // Sort and get top 5
    const topTopics = Object.values(topicCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      ...user.toObject(),
      totalDebates,
      topTopics
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};