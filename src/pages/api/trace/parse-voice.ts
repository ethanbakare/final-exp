/**
 * Trace API: Parse Voice
 * Endpoint to process voice audio using Gemini AI
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { errorSummary, upstreamStatusOf } from '@/lib/safeError';
import { countTry, withinLimits } from '@/lib/demoLimits';
import { parseVoiceAudio, NoExpenseDetectedError } from '@/projects/trace/services/geminiService';
import type { ExpenseEntry } from '@/projects/trace/types/trace.types';

interface RequestBody {
  base64Audio: string;
  mimeType: string;
}

// Room for a few minutes of speech
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ExpenseEntry[] | { error: string; status?: number }>
) {
  console.log('[TRACE API] parse-voice: Request received');

  if (req.method !== 'POST') {
    console.log('[TRACE API] parse-voice: Invalid method:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!withinLimits(req, res, 'trace')) return;

  try {
    const { base64Audio, mimeType } = req.body as RequestBody;
    console.log('[TRACE API] parse-voice: Request body received', {
      hasAudio: !!base64Audio,
      audioLength: base64Audio?.length || 0,
      mimeType
    });

    if (!base64Audio || !mimeType) {
      console.log('[TRACE API] parse-voice: Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: base64Audio, mimeType' });
    }

    if (!mimeType.startsWith('audio/')) {
      console.log('[TRACE API] parse-voice: Invalid MIME type:', mimeType);
      return res.status(400).json({ error: 'Invalid MIME type. Expected audio/*' });
    }

    console.log('[TRACE API] parse-voice: Calling parseVoiceAudio...');
    const entries = await parseVoiceAudio(base64Audio, mimeType);
    countTry(req, 'trace');
    console.log('[TRACE API] parse-voice: Successfully parsed entries:', {
      count: entries.length,
      ids: entries.map((e) => e.id),
    });

    return res.status(200).json(entries);

  } catch (error) {
    // No expense detected — return 422 with specific error type
    if (error instanceof NoExpenseDetectedError) {
      countTry(req, 'trace');
      console.log('[TRACE API] parse-voice: No expense detected');
      return res.status(422).json({ error: 'no_expense' });
    }

    // Name + status only: Gemini SDK errors carry the provider's response body.
    console.error('[TRACE API] parse-voice: ERROR:', errorSummary(error));
    return res.status(500).json({
      error: 'Failed to parse voice',
      status: upstreamStatusOf(error)
    });
  }
}
