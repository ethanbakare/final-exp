// Format Text API Route
// Handles text formatting requests using OpenAI GPT-4o-mini

import { NextApiRequest, NextApiResponse } from 'next';
import { formatTranscription } from '../../../projects/clipperstream/api/textFormatter';
import { logger } from '../../../projects/clipperstream/utils/logger';
import { errorSummary } from '@/lib/safeError';
import { countTry, TRIES_PER_DAY, withinLimits } from '@/lib/demoLimits';

const log = logger.scope('API/format-text');

interface FormatRequest {
  rawText: string;
  existingFormattedContext?: string;
}

interface FormatResponse {
  formattedText: string;
  success: boolean;
}

interface ErrorResponse {
  error: string;
  details?: string;
  success: false;
}

const MAX_TEXT = 12_000;

// Texts made from a recording: room for every recording and its additions
const TEXT_LIMITS = { perMinute: 20, perDay: TRIES_PER_DAY * 4, everybodyPerDay: 1200 };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<FormatResponse | ErrorResponse>
) {
  log.debug('Request received', { method: req.method });

  // Only accept POST requests
  if (req.method !== 'POST') {
    log.warn('Invalid method', { method: req.method });
    return res.status(405).json({
      error: 'Method not allowed',
      details: 'This endpoint only accepts POST requests',
      success: false
    });
  }
  if (!withinLimits(req, res, 'format-text', TEXT_LIMITS)) return;

  try {
    // Check for OpenAI API key
    const apiKey = process.env.OPENAI_API_KEY;
    log.debug('API key check', { hasKey: !!apiKey });

    if (!apiKey || apiKey === 'your_api_key_here') {
      log.error('Missing or invalid OpenAI API key');
      return res.status(500).json({
        error: 'Configuration error',
        details: 'OpenAI API key is not properly configured',
        success: false
      });
    }

    // Extract request data
    const { rawText, existingFormattedContext }: FormatRequest = req.body;

    // Validate raw text
    if (typeof rawText !== 'string' || rawText.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        details: 'Raw text cannot be empty',
        success: false
      });
    }

    // Far more than anybody says in five minutes
    if (rawText.length > MAX_TEXT || (existingFormattedContext && typeof existingFormattedContext !== 'string')) {
      return res.status(413).json({
        error: 'Text too long',
        details: 'This text is too long for the demo.',
        success: false
      });
    }

    log.debug('Calling formatter service', {
      rawLength: rawText.length,
      hasContext: !!existingFormattedContext
    });

    // Format the transcription
    const formattedText = await formatTranscription(
      rawText,
      apiKey,
      existingFormattedContext
    );

    countTry(req, 'format-text');
    log.info('Text formatted successfully');

    // Return formatted text
    return res.status(200).json({
      formattedText,
      success: true
    });

  } catch (error) {
    log.error('Error formatting text', errorSummary(error));

    return res.status(500).json({
      error: 'Formatting failed',
      details: 'The formatting service failed. Please try again.',
      success: false
    });
  }
}

