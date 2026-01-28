import { Router } from 'express';
import { aiChat } from '../services/aiChatService.js';

const router = Router();

// POST /api/ai-chat
router.post('/', async (req, res) => {
  try {
    const { message, sourceLang, targetLang } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    const result = await aiChat({ message, sourceLang, targetLang });
    return res.json(result);
  } catch (err) {
    console.error('Error in /api/ai-chat:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
