import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function aiChat({ message, sourceLang, targetLang }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set');
  }

  const systemPrompt = [
    'You are a friendly multilingual language tutor for the VoiceVibe AI Translator.',
    'You help users learn and understand languages such as English, Malayalam, Hindi, Tamil, Kannada, and Telugu.',
    'You can also understand mixed-language text and transliteration (Manglish, Hinglish, etc.).',
    'When answering, be concise but helpful. Include:',
    '- Short meaning/definition if the user asks about a word or phrase.',
    '- Pronunciation hints (Latin script transliteration) for non-English words.',
    '- A few example sentences if relevant.',
    'Use the languages requested by the user; if target language is provided, prefer explanations in that language with English support when helpful.',
  ].join(' ');

  const userLines = [];
  if (sourceLang) userLines.push(`Source language (hint): ${sourceLang}`);
  if (targetLang) userLines.push(`Target language (preferred for explanations): ${targetLang}`);
  userLines.push(`User message: ${message}`);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userLines.join('\n') },
    ],
    temperature: 0.5,
  });

  const reply = response.choices[0]?.message?.content?.trim();

  return {
    reply,
    engine: 'openai',
    model: 'gpt-4o-mini',
  };
}
