/**
 * Trace API: Parse Receipt
 * Endpoint to process receipt images using Gemini AI
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { errorSummary, upstreamStatusOf } from '@/lib/safeError';
import { countTry, withinLimits } from '@/lib/demoLimits';
import { parseReceiptImage, NotAReceiptError } from '@/projects/trace/services/geminiService';
import type { ExpenseEntry } from '@/projects/trace/types/trace.types';

interface RequestBody {
  base64Image: string;
  mimeType: string;
}

// Room for a photo, and about what the host accepts
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.4mb',
    },
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ExpenseEntry | { error: string; status?: number }>
) {
  console.log('[TRACE API] parse-receipt: Request received');

  if (req.method !== 'POST') {
    console.log('[TRACE API] parse-receipt: Invalid method:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!withinLimits(req, res, 'trace')) return;

  try {
    const { base64Image, mimeType } = req.body as RequestBody;
    console.log('[TRACE API] parse-receipt: Request body received', {
      hasImage: !!base64Image,
      imageLength: base64Image?.length || 0,
      mimeType
    });

    if (!base64Image || !mimeType) {
      console.log('[TRACE API] parse-receipt: Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: base64Image, mimeType' });
    }

    if (!mimeType.startsWith('image/')) {
      console.log('[TRACE API] parse-receipt: Invalid MIME type:', mimeType);
      return res.status(400).json({ error: 'Invalid MIME type. Expected image/*' });
    }

    console.log('[TRACE API] parse-receipt: Calling parseReceiptImage...');
    const entry = await parseReceiptImage(base64Image, mimeType);
    countTry(req, 'trace');
    console.log('[TRACE API] parse-receipt: Successfully parsed entry:', entry.id);

    return res.status(200).json(entry);

  } catch (error) {
    // Not a receipt — return 422 with specific error type
    if (error instanceof NotAReceiptError) {
      countTry(req, 'trace');
      console.log('[TRACE API] parse-receipt: Not a receipt');
      return res.status(422).json({ error: 'not_a_receipt' });
    }

    // Name + status only: Gemini SDK errors carry the provider's response body.
    console.error('[TRACE API] parse-receipt: ERROR:', errorSummary(error));
    return res.status(500).json({
      error: 'Failed to parse receipt',
      status: upstreamStatusOf(error)
    });
  }
}
