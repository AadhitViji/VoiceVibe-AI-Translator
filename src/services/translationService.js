import OpenAI from 'openai';
import db from '../db/index.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Basic text translation using OpenAI with SQLite caching.
 * Later we will add parallel engines (Google + OpenAI).
 */
export async function translateText({ text, sourceLang, targetLang }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set');
  }

  const normalizedSource = sourceLang || null;
  const cacheStmt = db.prepare(
    `SELECT translated_text, engine FROM translations
     WHERE source_text = ? AND source_lang IS ? AND target_lang = ?
     ORDER BY created_at DESC
     LIMIT 1`
  );

  const cached = cacheStmt.get(text, normalizedSource, targetLang);
  if (cached) {
    return {
      text: cached.translated_text,
      engine: cached.engine || 'cache-openai',
      model: 'gpt-4o-mini',
      cached: true,
    };
  }

  const systemPrompt = [
    'You are a translation engine for the VoiceVibe AI Translator.',
    'Translate the user text into the target language.',
    'Keep meaning accurate and natural.',
    'If the text is in mixed language or transliteration (e.g. Manglish),',
    'first understand the intended language and then translate correctly.',
    'Return ONLY the translated text, no explanations.',
  ].join(' ');

  const messages = [
    {
      role: 'system',
      content: systemPrompt,
    },
    {
      role: 'user',
      content: [
        sourceLang ? `Source language (hint): ${sourceLang}` : '',
        `Target language: ${targetLang}`,
        `Text: ${text}`,
      ]
        .filter(Boolean)
        .join('\n'),
    },
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    temperature: 0.2,
  });

  const translatedText = response.choices[0]?.message?.content?.trim();

  const insertStmt = db.prepare(
    `INSERT INTO translations (source_text, source_lang, target_lang, translated_text, engine)
     VALUES (?, ?, ?, ?, ?)`
  );
  insertStmt.run(text, normalizedSource, targetLang, translatedText, 'openai');

  return {
    text: translatedText,
    engine: 'openai',
    model: 'gpt-4o-mini',
    cached: false,
  };
}
