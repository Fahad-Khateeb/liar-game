// backend/src/controllers/configController.ts

import { Request, Response } from 'express';
import Config from '../models/Config';

// Get all config
export const getConfig = async (_req: Request, res: Response) => {
  try {
    const configs = await Config.find();
    const classic = configs.find(c => c.mode === 1);
    const challenge = configs.find(c => c.mode === 0);
    
    res.json({
      classic: {
        topics: classic?.topics,
        durations: classic?.durations
      },
      challenge: {
        missions: challenge?.missions,
        durations: challenge?.durations
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch config' });
  }
};

// // Seed config (for development)
// export const seedConfig = async (req: Request, res: Response) => {
//   try {
//     await Config.deleteMany({});
    
//     await Config.create({
//       type: 1,
//       topics: [
//         { id: 1, title: 'Social media does more harm than good', category: 'social' },
//         { id: 2, title: 'Universal basic income should be implemented', category: 'political' },
//         { id: 3, title: 'AI will replace most human jobs within 10 years', category: 'technological' },
//         { id: 4, title: 'Traditional education is becoming obsolete', category: 'cultural' },
//         { id: 5, title: 'Lying is sometimes justified', category: 'ethical' },
//         { id: 6, title: 'Remote work improves quality of life', category: 'cultural' },
//         { id: 7, title: 'Censorship on social media is necessary', category: 'ethical' },
//         { id: 8, title: 'Animal testing should be banned', category: 'ethical' },
//         { id: 9, title: 'Nuclear energy is the best solution for climate change', category: 'technological' },
//         { id: 10, title: 'College education is overrated', category: 'cultural' }
//       ],
//       durations: [600, 900, 1800, 3600, 7200]
//     });
    
//     await Config.create({
//       type: 0,
//       missions: [{ id: 1, title: 'Red or Blue' }],
//       durations: { pick: 60, declare: 300, decide: 1800 }
//     });
    
//     res.json({ message: 'Config seeded successfully' });
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to seed config' });
//   }
// };