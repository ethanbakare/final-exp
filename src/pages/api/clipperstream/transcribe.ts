import { NextApiRequest, NextApiResponse } from 'next';
import formidable, { Fields, Files } from 'formidable';
import fs from 'fs';
import { transcribeAudio } from '../../../projects/clipperstream/api/deepgramProvider';
import { errorSummary, upstreamStatusOf } from '@/lib/safeError';
import { countTry, MAX_AUDIO_BYTES, withinLimits } from '@/lib/demoLimits';
// TEMPORARY: For VPN testing
import { transcribeWithWhisper } from '../../../projects/clipperstream/api/whisperProvider';

// Clipperstream Transcription API Route
// Handles audio file uploads and transcription using Deepgram Nova 3
// Following AI Confidence Tracker pattern

/* ============================================
   TYPES
   ============================================ */

interface FormidableFile {
  filepath: string;
  path?: string; // for backward compatibility
  mimetype?: string;
  type?: string; // for backward compatibility
  size: number;
  [key: string]: unknown;
}

/* ============================================
   CONFIGURATION
   ============================================ */

// Disable default body parser to handle file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

/* ============================================
   FORM PARSING
   ============================================ */

/**
 * Parse multipart form data with file upload
 */
const parseForm = async (req: NextApiRequest): Promise<{
  fields: Fields;
  files: Files;
}> => {
  return new Promise((resolve, reject) => {
    const form = formidable({
      maxFileSize: MAX_AUDIO_BYTES,
    });
    
    form.parse(req, (err: Error | null, fields: Fields, files: Files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
};

/* ============================================
   API HANDLER
   ============================================ */

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      error: 'Method not allowed',
      details: 'This endpoint only accepts POST requests'
    });
  }
  if (!withinLimits(req, res, 'clipstream')) return;

  try {
    // TEMPORARY: Check for provider parameter (for VPN testing)
    const { files, fields } = await parseForm(req);
    
    // Handle provider parameter (formidable returns arrays for fields)
    const providerField = fields.provider;
    const provider = Array.isArray(providerField) 
      ? providerField[0] 
      : (providerField || 'deepgram');
    
    console.log('Transcription request', { provider, providerField });
    
    // Check for API keys
    const deepgramKey = process.env.DEEPGRAM_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    
    if (!deepgramKey || deepgramKey === 'your_api_key_here') {
      console.error('Missing or invalid Deepgram API key');
      return res.status(500).json({ 
        error: 'Configuration error',
        details: 'Deepgram API key is not properly configured.'
      });
    }

    // Parse the incoming form data
    
    console.log('Files received:', Object.keys(files));
    
    if (!files.audio) {
      return res.status(400).json({ 
        error: 'No audio recorded',
        details: 'No audio file provided. Please try recording again.'
      });
    }
    
    // Handle both array and single file formats from formidable v3+
    const audioFile = Array.isArray(files.audio) ? files.audio[0] : files.audio;
    
    if (!audioFile) {
      return res.status(400).json({ 
        error: 'No audio recorded',
        details: 'No audio file provided or invalid format. Please try recording again.'
      });
    }

    // Explicitly cast to the interface we defined with backward compatibility
    const typedAudioFile = audioFile as unknown as FormidableFile;
    
    // Support both filepath (new) and path (old) properties
    const filePath = typedAudioFile.filepath || typedAudioFile.path;
    const mimeType = typedAudioFile.mimetype || typedAudioFile.type || 'audio/webm';
    
    if (!filePath) {
      return res.status(400).json({ 
        error: 'File error',
        details: 'Invalid file path. The uploaded file may be corrupted.'
      });
    }

    // Validate the file exists
    if (!fs.existsSync(filePath)) {
      return res.status(400).json({ 
        error: 'File error',
        details: 'Uploaded file not found. The temporary file may have been removed.'
      });
    }

    // Read the file
    const audioData = fs.readFileSync(filePath);
    
    // Validate audio data
    if (!audioData || audioData.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ 
        error: 'No audio recorded',
        details: 'The recorded audio file is empty. Please try recording again with your microphone enabled.'
      });
    }
    
    // ========================================
    // DIAGNOSTIC LOGGING: Verify WebM format
    // ========================================
    const isValidWebM = audioData.length >= 4 &&
                       audioData[0] === 0x1A &&
                       audioData[1] === 0x45 &&
                       audioData[2] === 0xDF &&
                       audioData[3] === 0xA3;

    const hexDump = audioData.slice(0, 64)
      .toString('hex')
      .match(/.{1,2}/g)
      ?.join(' ') || '';

    console.log('=== 🔬 SERVER AUDIO VERIFICATION ===');
    console.log('File path:', filePath);
    console.log('Size:', audioData.length, 'bytes');
    console.log('MIME type:', mimeType);
    console.log('Is valid WebM:', isValidWebM ? '✅ YES' : '❌ NO');
    console.log('First 64 bytes (hex):', hexDump);
    console.log('Expected WebM header: 1a 45 df a3');
    console.log('====================================');

    if (!isValidWebM) {
      console.error('❌ INVALID WEBM FILE - rejecting before sending to Deepgram');
      console.error('First 4 bytes:', hexDump.split(' ').slice(0, 4).join(' '));
      console.error('Expected:      1a 45 df a3');
      fs.unlinkSync(filePath);
      return res.status(400).json({
        error: 'Invalid audio format',
        details: 'File does not contain valid WebM data. Audio may be corrupted.',
        hexDump: hexDump.substring(0, 50) + '...'
      });
    }
    // ========================================
    
    console.log(`Processing audio file: ${filePath}, size: ${audioData.length} bytes, type: ${mimeType}`);

    // TEMPORARY: Route to correct provider based on parameter
    let result;
    
    if (provider === 'whisper') {
      console.log('[API] Using Whisper provider (VPN test)');
      if (!openaiKey || openaiKey === 'your_api_key_here') {
        throw new Error('OpenAI API key is not configured');
      }
      result = await transcribeWithWhisper(audioData, mimeType, openaiKey);
      countTry(req, 'clipstream', result.duration);
    } else {
      console.log('[API] Using Deepgram provider');
      result = await transcribeAudio(audioData, mimeType, deepgramKey, (seconds) => countTry(req, 'clipstream', seconds));
    }

    // Clean up temporary file
    try {
      fs.unlinkSync(filePath);
    } catch (unlinkError) {
      console.warn('Failed to clean up temporary file:', unlinkError);
      // Continue execution, as this is not critical
    }
    
    // Return the transcription result
    return res.status(200).json({
      transcript: result.transcript,
      duration: result.duration,
      success: true
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';

    // ✅ NEW: Detect DNS errors on server (VPN blocking)
    if (
      errorMessage.includes('ENOTFOUND') ||
      errorMessage.includes('ECONNREFUSED') ||
      errorMessage.includes('getaddrinfo') ||
      errorMessage.includes('DNS')
    ) {
      console.error('[API] DNS error - VPN or network blocking Deepgram:', errorSummary(error));

      // Return 503 with specific error type
      return res.status(503).json({
        error: 'dns-block',
        message: 'Cannot reach transcription API. Check VPN or network settings.'
      });
    }

    // API key issues (from Deepgram)
    if (errorMessage.includes('Unauthorized') || errorMessage.includes('401')) {
      return res.status(401).json({
        error: 'api-key-issue',
        message: 'Invalid API key'
      });
    }

    // Name + status only: provider/SDK error text never reaches logs or the browser.
    console.error('Error processing audio:', errorSummary(error));
    
    // The recording itself was refused, here (formidable: over the size limit) or by the
    // service: the same again next time, so the status says so instead of looking like an outage.
    const tooLarge = (error as { httpCode?: number } | null)?.httpCode === 413;
    const refusal = tooLarge ? 413 : upstreamStatusOf(error);
    if (refusal && [400, 413, 415, 422].includes(refusal)) {
      return res.status(refusal).json({
        error: 'Recording refused',
        details: 'The transcription service does not accept this recording.',
        success: false
      });
    }

    // Provide more specific error messages based on the error type
    let errorType = 'Transcription failed';
    let details = 'The transcription service could not process this recording. Please try again.';
    
    if (error instanceof Error) {
      // Check for specific error patterns
      // Our own helper messages (no provider text) are matched to fixed copies.
      if (error.message.includes('No audio recorded') || error.message.includes('too short')) {
        errorType = 'No audio recorded';
        details = 'Recording is too short or empty. Please record at least 1 second of audio.';
      } else if (error.message.includes('No speech detected')) {
        errorType = 'No speech detected';
        details = 'No speech detected in recording. Please try again and speak clearly.';
      } else if (error.message.includes('API key') || error.message.includes('Unauthorized')) {
        errorType = 'API key error';
      } else if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
        errorType = 'Connection timeout';
        details = 'The request to Deepgram API timed out. Please check your internet connection and try again.';
      } else if (error.message.includes('rate limit') || error.message.includes('quota')) {
        errorType = 'Rate limit exceeded';
      }
    }
    
    return res.status(500).json({ 
      error: errorType,
      details: details,
      status: upstreamStatusOf(error),
      success: false
    });
  }
}

