// ✅ FIXED: Added missing import
import { logger } from './logger';

const log = logger.scope('TranscriptionRetry');

// The recording itself was refused: it is sent once, stays, and only a tap sends it again.
// The words the note and the list show for each reason.
export const REFUSALS = {
  'refused': 'Audio corrupted',              // can't be read
  'too-large': 'Recording too large',
  'wrong-format': 'Format not supported',
  'unclear': 'Waiting to transcribe'         // refused without a reason we know: claim nothing
};
export type Refusal = keyof typeof REFUSALS;
export const isRefusal = (error?: string | null): error is Refusal => !!error && error in REFUSALS;

// ✅ FIXED: Export types for use in other files
export interface TranscriptionResult {
  text: string;
  error: 'network' | 'dns-block' | 'api-down' | 'validation' | Refusal | null;  // validation = answered properly, but no speech in it
  slowTries?: number;  // How many of these tries got no answer in time
}

export interface RetryOptions {
  maxRapidAttempts: number;   // 3 the first time, 1 for a note that failed before
  slowTriesLeft?: number;     // Stop after this many tries without an answer in time
  onProgress?: (attempt: number, total: number) => void;
}

// Too slow this often: the note is no longer sent by itself, only by a tap
export const MAX_SLOW_TRIES = 5;

// Waits between two tries for the waiting notes; the last one repeats.
// The timer itself lives in useAutoRetry, so nothing is held up while waiting.
export const RETRY_WAITS = [30, 60, 120, 300, 600, 900].map(seconds => seconds * 1000);

// Two tabs can hold the same note (a duplicated tab): only one of them sends at a time.
export async function oneTabAtATime(run: () => Promise<void>): Promise<void> {
  if (navigator.locks) await navigator.locks.request('clipstream-send', run);
  else await run();
}

/**
 * Attempt transcription with retry logic
 *
 * Used by:
 * - Live recordings and pending clips: rapid attempts only
 * - The waits between later tries are RETRY_WAITS (see useAutoRetry)
 *
 * Status behavior (set by caller, not this function):
 * - Caller sets status='transcribing' before calling this
 * - After this returns with error, caller sets status='pending-retry'
 *
 * NOTE: Circuit breaker will be added in v1.50
 * For now, this is basic retry logic only
 *
 * Returns: { text, error }
 */
export async function attemptTranscription(
  audioBlob: Blob,
  options: RetryOptions
): Promise<TranscriptionResult> {

  const { maxRapidAttempts, slowTriesLeft = MAX_SLOW_TRIES, onProgress } = options;
  let slowTries = 0;

  // ============================================
  // RAPID ATTEMPTS (immediate)
  // Status stays 'transcribing' throughout
  // ============================================

  for (let attempt = 1; attempt <= maxRapidAttempts; attempt++) {
    log.info('Rapid attempt', { attempt, max: maxRapidAttempts });

    if (onProgress) {
      onProgress(attempt, maxRapidAttempts);
    }

    const result = await transcribeSingle(audioBlob);

    // SUCCESS
    if (result.text && result.text.length > 0) {
      log.info('Transcription succeeded', { attempt });
      return result;
    }

    // NO SPEECH or REFUSED - A proper answer: asking again would get (and cost) the same
    if (result.error === 'validation' || isRefusal(result.error)) {
      log.info('Nothing to transcribe in the recording', { error: result.error });
      return result;
    }

    // DNS/VPN ERROR - Bail out immediately (all retries will fail)
    if (result.error === 'dns-block') {
      log.warn('DNS error detected (VPN), stopping retries');
      return result;
    }

    // API DOWN - Log and continue
    // NOTE: Circuit breaker (v1.50) will add Whisper fallback here
    if (result.error === 'api-down') {
      log.warn('API down detected', { attempt });
      // Continue to next attempt
    }

    // OFFLINE - Fast-path optimization
    // NOTE: navigator.onLine can have false positives (router with no internet)
    // but NO false negatives (if it says offline, we ARE offline)
    // Use as optimization to avoid wasted fetch when definitely offline
    // ✅ SSR-safe: check typeof navigator first
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      log.info('navigator.onLine is false, likely offline');
      return { text: '', error: 'network', slowTries };
    }

    // TOO SLOW - Counted, so that a recording that always takes too long isn't sent for ever
    if (result.slowTries) {
      slowTries++;
      if (slowTries >= slowTriesLeft) break;
    }
  }

  // All rapid attempts failed
  log.warn('All rapid attempts failed');
  return { text: '', error: 'network', slowTries };
}

/**
 * Single transcription attempt (no retry logic)
 * Classifies errors and returns result
 *
 * ✅ FIXED: DNS errors now detected server-side, not client-side
 */
async function transcribeSingle(audioBlob: Blob): Promise<TranscriptionResult> {
  try {
    const formData = new FormData();
    formData.append('audio', audioBlob, `recording-${Date.now()}.webm`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

    const response = await fetch('/api/clipperstream/transcribe', {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'unknown' }));
      const status = response.status;

      // ✅ FIXED: DNS error detection now happens SERVER-SIDE
      // Server returns 503 with error: 'dns-block' when it can't reach Deepgram
      if (errorData.error === 'dns-block' || status === 503) {
        return { text: '', error: 'dns-block' };
      }

      // The service listened and heard no speech, or got a recording with nothing in it
      if (errorData.error === 'No speech detected' || errorData.error === 'No audio recorded') {
        return { text: '', error: 'validation' };
      }

      // The recording was refused: the same again next time
      if (status === 413) {
        return { text: '', error: 'too-large' };
      }
      if (status === 415 || errorData.error === 'Invalid audio format') { // the latter: our route's own check
        return { text: '', error: 'wrong-format' };
      }
      if (status === 422) {
        return { text: '', error: 'refused' };
      }
      // 400 covers several reasons, and the route never reads the service's explanation
      if (status === 400) {
        return { text: '', error: 'unclear' };
      }

      // The service took too long (504: our own route did, waiting for it)
      if (errorData.error === 'Connection timeout' || status === 504) {
        return { text: '', error: 'network', slowTries: 1 };
      }

      // API key issues - treat as API down
      if (status === 401 || status === 402) {
        return { text: '', error: 'api-down' };
      }

      // API down (server errors)
      if (status === 500 || status === 502) {
        return { text: '', error: 'api-down' };
      }

      // Anything else is an error too, never silence
      return { text: '', error: 'api-down' };
    }

    const data = await response.json();

    if (!data.success || typeof data.transcript !== 'string') {
      return { text: '', error: 'api-down' };
    }
    if (!data.transcript.trim()) {
      return { text: '', error: 'validation' };
    }

    return { text: data.transcript, error: null };

  } catch (error) {
    // Timeout
    if (error instanceof Error && error.name === 'AbortError') {
      return { text: '', error: 'network', slowTries: 1 };
    }

    // Network error (can't reach API route)
    if (error instanceof TypeError) {
      return { text: '', error: 'network' };
    }

    // Unknown error
    log.error('Unknown transcription error', error);
    return { text: '', error: 'api-down' };
  }
}
