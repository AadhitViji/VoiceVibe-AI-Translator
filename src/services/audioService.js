import OpenAI from 'openai';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Configure multer to store uploads in memory (we send buffers to OpenAI)
export const upload = multer({ storage: multer.memoryStorage() });

export async function speechToTextFromBuffer({ buffer, originalName, sourceLang }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set');
  }

  // Whisper expects a File-like object; we create a temporary file on disk
  const tmpDir = path.join(process.cwd(), 'data', 'tmp');
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }

  const tmpPath = path.join(tmpDir, `${Date.now()}-${originalName || 'audio.webm'}`);
  fs.writeFileSync(tmpPath, buffer);

  try {
    const file = fs.createReadStream(tmpPath);

    const transcription = await openai.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      language: sourceLang || undefined,
    });

    return {
      text: transcription.text,
      model: 'whisper-1',
    };
  } finally {
    // clean up temp file
    fs.unlink(tmpPath, () => {});
  }
}

// Text-to-speech placeholder: backend just returns data;
// frontend will use Web Speech API (speechSynthesis) to speak.
export async function textToSpeechMeta({ text, lang }) {
  if (!text) {
    throw new Error('Text is required for TTS');
  }

  return {
    text,
    lang: lang || 'en',
    mode: 'client-speech-synthesis',
  };
}

// High-level helper: audio -> translated text (and optionally TTS meta)
export async function audioTranslate({ buffer, originalName, sourceLang, targetLang }) {
  const stt = await speechToTextFromBuffer({ buffer, originalName, sourceLang });

  // Simple reuse of existing translateText via HTTP is possible,
  // but here we only return the transcription and let the frontend
  // call /api/translate for now to keep dependencies separate.

  return {
    transcription: stt.text,
    transcriptionModel: stt.model,
    targetLang,
  };
}
