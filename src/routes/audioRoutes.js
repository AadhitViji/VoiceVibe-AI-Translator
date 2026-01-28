import { Router } from 'express';
import { upload, speechToTextFromBuffer, textToSpeechMeta, audioTranslate } from '../services/audioService.js';

const router = Router();

// POST /api/audio/speech-to-text
router.post('/speech-to-text', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'audio file is required (field name: audio)' });
    }

    const { sourceLang } = req.body;

    const result = await speechToTextFromBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      sourceLang,
    });

    return res.json(result);
  } catch (err) {
    console.error('Error in /api/audio/speech-to-text:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/audio/text-to-speech
router.post('/text-to-speech', async (req, res) => {
  try {
    const { text, lang } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'text is required' });
    }

    const result = await textToSpeechMeta({ text, lang });
    return res.json(result);
  } catch (err) {
    console.error('Error in /api/audio/text-to-speech:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/audio/audio-translate
router.post('/audio-translate', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'audio file is required (field name: audio)' });
    }

    const { sourceLang, targetLang } = req.body;

    const result = await audioTranslate({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      sourceLang,
      targetLang,
    });

    return res.json(result);
  } catch (err) {
    console.error('Error in /api/audio/audio-translate:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
