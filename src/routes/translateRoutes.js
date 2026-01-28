import { Router } from 'express';
import { translateText } from '../services/translationService.js';

const router = Router();

// POST /api/translate
router.post('/', async (req, res) => {
  try {
    const { text, sourceLang, targetLang } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({
        error: 'text and targetLang are required',
      });
    }

    const result = await translateText({ text, sourceLang, targetLang });
    return res.json(result);
  } catch (err) {
    console.error('Error in /api/translate:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
