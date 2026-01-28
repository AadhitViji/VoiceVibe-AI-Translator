import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import translateRoutes from './routes/translateRoutes.js';
import aiChatRoutes from './routes/aiChatRoutes.js';
import audioRoutes from './routes/audioRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/translate', translateRoutes);
app.use('/api/ai-chat', aiChatRoutes);
app.use('/api/audio', audioRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'VoiceVibe AI Translator Backend' });
});

app.listen(PORT, () => {
  console.log(`VoiceVibe backend running on port ${PORT}`);
});
