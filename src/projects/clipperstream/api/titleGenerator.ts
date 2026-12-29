// Title Generator Service
// A short title from the words of a recording

import { askTextMakers } from './textMakers';

/** Throws when no title came: the recording then keeps the numbered name it already has. */
export function generateClipTitle(transcription: string): Promise<string> {
  return askTextMakers(
    {
      prompt: `Generate a short, descriptive title (max 6 words) for this voice note transcript. Be specific and capture the main topic. Do not use quotes.

Transcript: ${transcription.substring(0, 500)}`,
      temperature: 0.3, // Low temperature for consistent, focused titles
      maxTokens: 1024,
    },
    (answer) => {
      // Quotes come now and then, despite the instruction
      const title = answer.trim().replace(/^["']|["']$/g, '').trim();
      if (!title) throw new Error('No title came');
      return title;
    },
  );
}
