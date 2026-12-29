// Title Generator Service
// Generates smart titles from transcription text using OpenAI
// Following AI SDK pattern (like deepgramProvider.ts)

import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { logger } from '../utils/logger';

const log = logger.scope('TitleGenerator');

/* ============================================
   GENERATE CLIP TITLE
   A short title from the words of a recording. Throws when none came:
   the recording then keeps the numbered name it already has.
   ============================================ */

export async function generateClipTitle(
  transcription: string,
  apiKey: string
): Promise<string> {
  const { text } = await generateText({
    model: createOpenAI({ apiKey })('gpt-4o-mini'),
    prompt: `Generate a short, descriptive title (max 6 words) for this voice note transcript. Be specific and capture the main topic. Do not use quotes.

Transcript: ${transcription.substring(0, 500)}`,
    temperature: 0.3, // Low temperature for consistent, focused titles
  });

  // Quotes come now and then, despite the instruction
  const title = text.trim().replace(/^["']|["']$/g, '').trim();
  if (!title) throw new Error('No title came');

  log.info('Title generated successfully', { title });
  return title;
}
