// The makers that name a recording and tidy its text. The first one with a key is asked first;
// the next one only when that fails or its answer can't be used. Without any answer it throws.

import Anthropic from '@anthropic-ai/sdk';
import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { logger } from '../utils/logger';
import { errorSummary } from '@/lib/safeError';

const log = logger.scope('TextMakers');

export interface TextJob {
  system?: string;
  prompt: string;
  /** Low: consistent and close to what was said. Only for makers that take it. */
  temperature: number;
  /** Room for the longest answer, thinking included. Only for makers that need it. */
  maxTokens: number;
}

interface TextMaker {
  name: string;
  key: () => string | undefined;
  /** `last`: nobody comes after this one, so it is worth trying again. */
  write: (job: TextJob, apiKey: string, last: boolean) => Promise<string>;
}

const openAI: TextMaker = {
  name: 'OpenAI',
  key: () => process.env.OPENAI_API_KEY,
  write: async ({ system, prompt, temperature }, apiKey, last) => {
    const { text } = await generateText({
      model: createOpenAI({ apiKey })('gpt-4o-mini'),
      system,
      prompt,
      temperature,
      maxRetries: last ? 2 : 0,
    });
    return text;
  },
};

const claude: TextMaker = {
  name: 'Claude',
  key: () => process.env.ANTHROPIC_API_KEY,
  write: async ({ system, prompt, maxTokens }, apiKey) => {
    const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 20_000 });
    const answer = await client.messages.create({
      model: 'claude-haiku-5-5',
      max_tokens: maxTokens,
      output_config: { effort: 'low' },
      system: system ?? 'Answer with the text that was asked for, and nothing else.',
      messages: [{ role: 'user', content: prompt }],
    });
    // Refused, or cut off in the middle
    if (answer.stop_reason !== 'end_turn') throw new Error(`Claude stopped: ${answer.stop_reason}`);
    return answer.content.map((block) => (block.type === 'text' ? block.text : '')).join('');
  },
};

const MAKERS = [openAI, claude];

const ready = () => MAKERS.filter((maker) => ![undefined, '', 'your_api_key_here'].includes(maker.key()));

export const hasTextMaker = (): boolean => ready().length > 0;

/** `use` turns the answer into what is wanted, and throws when the answer is no good. */
export async function askTextMakers(job: TextJob, use: (answer: string) => string): Promise<string> {
  const makers = ready();
  let failure: unknown = new Error('No text maker is set up');
  for (const [i, maker] of makers.entries()) {
    try {
      return use(await maker.write(job, maker.key()!, i === makers.length - 1));
    } catch (error) {
      failure = error;
      // Name + status only: SDK errors carry the provider's response body.
      log.warn(`${maker.name} gave no usable answer`, errorSummary(error));
    }
  }
  throw failure;
}
