/**
 * ─────────────────────────────────────────────────────────────────────
 * [DEMO-SHOWCASE] PORTING NOTE
 * ─────────────────────────────────────────────────────────────────────
 * This hook contains kill-switch wiring for the demo-showcase carousel
 * (the optional `externalSignal` parameter and its inline composition
 * with the per-call timeout AbortController). When porting clipperstream
 * to a standalone app, every block tagged `[DEMO-SHOWCASE]` is dead
 * weight. To strip cleanly:
 *
 *     grep -n '\[DEMO-SHOWCASE\]' src/projects/clipperstream/hooks/useClipRecording.ts
 *
 * Removal checklist:
 *   1. Drop the `externalSignal` parameter from useClipRecording
 *   2. Drop the externalSignalRef + sync useEffect
 *   3. Drop the inline external-signal composition block inside
 *      transcribeRecording (the `externalSignal` const + listener
 *      attach/cleanup around the fetch call)
 *   4. Drop the isExternalCancellation branch in the catch block
 *
 * Architecture rationale: docs/demo-showcase/KILL-SWITCH-ARCHITECTURE.md §2.3
 * ─────────────────────────────────────────────────────────────────────
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { outOfSight } from '@/hooks/useOutOfSight';
import { storeAudio } from '../services/audioStorage';
import { logger } from '../utils/logger';
// ✅ CRITICAL: Import from transcriptionRetry to share type definition
import { TranscriptionResult } from '../utils/transcriptionRetry';

const log = logger.scope('useClipRecording');

// useClipRecording Hook
// Manages audio recording, transcription, and state
// Following AI Confidence Tracker pattern (useAudioRecording + useDeepgramProcessing combined)

/* ============================================
   INTERFACES
   ============================================ */

// Transcription result with error classification
// ✅ NOW IMPORTED from transcriptionRetry.ts instead of defined here

export interface StopRecordingResult {
  audioBlob: Blob | null;
  audioId: string | null;
  duration: number;
}

export interface UseClipRecordingReturn {
  // Recording state
  isRecording: boolean;
  audioBlob: Blob | null;
  audioId: string | null;
  duration: number;
  error: string | null;
  audioAnalyser: AnalyserNode | null;

  // Transcription state
  isTranscribing: boolean;
  transcription: string;
  transcriptionError: string | null;
  isActiveRequest: boolean;  // Controls icon spinning during retry attempts

  // Actions
  startRecording: (delayMs?: number) => Promise<void>;
  stopRecording: () => Promise<StopRecordingResult>;
  transcribeRecording: (blobOverride?: Blob) => Promise<TranscriptionResult>;
  forceRetry: () => void;  // Allows tap-to-skip wait periods
  reset: () => void;
}

/* ============================================
   HOOK
   ============================================ */

export function useClipRecording(
  // [DEMO-SHOWCASE] Optional showcase cancel signal. Composed inline with
  // the per-call timeout AbortController inside transcribeRecording, so
  // when the showcase aborts (swipe-away) the in-flight transcribe fetch
  // cancels at the network layer alongside the existing 30s timeout.
  // Standalone /clipperstream callers omit this — inline composition is a
  // no-op when undefined.
  externalSignal?: AbortSignal
): UseClipRecordingReturn {
  // [DEMO-SHOWCASE] Ref-cache the external signal so transcribeRecording
  // (which is a useCallback with stable deps) reads the current value at
  // call time without forcing the callback to re-create.
  const externalSignalRef = useRef(externalSignal);
  useEffect(() => { externalSignalRef.current = externalSignal; }, [externalSignal]);

  // ============================================
  // RECORDING STATE
  // ============================================

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioId, setAudioId] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // ============================================
  // TRANSCRIPTION STATE
  // ============================================

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  const [transcriptionError, setTranscriptionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isActiveRequest, setIsActiveRequest] = useState(false);

  // Retry configuration
  const MAX_RAPID_ATTEMPTS = 3;  // Attempts 1-3: no waits
  const RETRY_INTERVALS = [60000, 120000, 240000, 300000]; // 1, 2, 4, 5 min

  // ============================================
  // REFS
  // ============================================

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioAnalyserRef = useRef<AnalyserNode | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const retryTimerRef = useRef<NodeJS.Timeout | null>(null);
  const stopRecordingResolverRef = useRef<((result: StopRecordingResult) => void) | null>(null);
  // Bumped by every start, stop and unmount, so a microphone the browser grants
  // late can tell that nobody is waiting for it any more.
  const attemptRef = useRef(0);

  // ============================================
  // START RECORDING
  // ============================================

  const startRecording = useCallback(async (delayMs = 0) => {
    // Browser environment check
    if (typeof window === 'undefined') {
      setError('Recording is only available in the browser');
      return;
    }

    // Check browser support
    if (!navigator?.mediaDevices?.getUserMedia) {
      setError('Your browser does not support audio recording');
      return;
    }

    // Check secure context
    if (!window.isSecureContext) {
      setError('Microphone access requires a secure connection (HTTPS)');
      return;
    }

    // Record pressed twice: the first press is already recording
    if (mediaRecorderRef.current?.state === 'recording') return;
    const attempt = ++attemptRef.current;

    // Waiting belongs to the attempt: whoever goes back or leaves meanwhile is not recorded
    if (delayMs) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
      if (attempt !== attemptRef.current) return;
    }

    try {
      // Reset previous state
      setError(null);
      setAudioBlob(null);
      setTranscription('');
      setTranscriptionError(null);
      chunksRef.current = [];

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });

      if (attempt !== attemptRef.current || outOfSight()) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      mediaStreamRef.current = stream;

      // Create audio context for waveform visualization
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const context = new AudioContextClass();
      await context.resume();
      if (attempt !== attemptRef.current || outOfSight()) {
        stream.getTracks().forEach(track => track.stop());
        context.close();
        return;
      }
      audioContextRef.current = context;

      // Create analyser node
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.3;
      source.connect(analyser);
      audioAnalyserRef.current = analyser;

      // Create MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        audioBitsPerSecond: 128000, // 128 kbps
      });

      mediaRecorderRef.current = mediaRecorder;

      // Handle data available
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      
      // Handle recording stop
      mediaRecorder.onstop = async () => {
        // Create blob from chunks
        const blob = new Blob(chunksRef.current, { type: mimeType });

        let savedAudioId: string | null = null;
        
        // CRITICAL: Save audio to IndexedDB BEFORE any network call
        // This ensures audio is never lost, even if transcription fails
        try {
          savedAudioId = await storeAudio(blob);
          setAudioId(savedAudioId);
          log.info('Audio saved to IndexedDB', {
            audioId: savedAudioId,
            size: blob.size,
            type: blob.type
          });
        } catch (error) {
          log.error('Failed to save audio to IndexedDB', error);
          // Still set audioBlob for immediate transcription attempt
        }
        
        setAudioBlob(blob);
        
        // Stop duration timer
        if (durationTimerRef.current) {
          clearInterval(durationTimerRef.current);
          durationTimerRef.current = null;
        }

        // CRITICAL: Resolve stopRecording Promise with result
        if (stopRecordingResolverRef.current) {
          const finalDuration = Math.floor((Date.now() - startTimeRef.current) / 1000);
          stopRecordingResolverRef.current({
            audioBlob: blob,
            audioId: savedAudioId,
            duration: finalDuration
          });
          stopRecordingResolverRef.current = null;
        }
      };

      // Handle errors
      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event);
        setError('Recording failed. Please try again.');
        stopRecording();
      };

      // Start recording
      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      startTimeRef.current = Date.now();

      // Start duration timer
      durationTimerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setDuration(elapsed);
      }, 1000);

    } catch (err) {
      if (attempt !== attemptRef.current) return;
      console.error('Error starting recording:', err);

      // Provide helpful error messages
      if ((err as Error).name === 'NotAllowedError') {
        setError('Microphone access was denied. Please grant permission in your browser settings.');
      } else if ((err as Error).name === 'NotFoundError') {
        setError('No microphone found. Please connect a microphone and try again.');
      } else if ((err as Error).name === 'NotReadableError') {
        setError('Microphone is already in use by another application.');
      } else {
        setError('Could not access microphone. Please try again.');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only capture function on mount (intentionally omit stopRecording)

  // ============================================
  // STOP RECORDING
  // ============================================

  const stopRecording = useCallback((): Promise<StopRecordingResult> => {
    attemptRef.current += 1; // also when nothing is recording yet: the browser may still be asking
    return new Promise((resolve) => {
      // If not recording, resolve immediately with current state
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        resolve({
          audioBlob: audioBlob,
          audioId: audioId,
          duration: duration
        });
        return;
      }

      // Store resolver for onstop handler to call
      stopRecordingResolverRef.current = resolve;

      // Stop MediaRecorder (triggers async onstop event)
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;

    // Stop microphone stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Clear analyser
    audioAnalyserRef.current = null;

    // Stop duration timer
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }

    setIsRecording(false);

      // NOTE: Promise will resolve when onstop handler calls stopRecordingResolverRef.current()
    });
  }, [audioBlob, audioId, duration]);

  // ============================================
  // TRANSCRIBE RECORDING
  // ============================================

  const transcribeRecording = useCallback(async (blobOverride?: Blob): Promise<TranscriptionResult> => {
    // Cancel any pending retry timer (prevents clash with external calls)
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    
    // Use provided blob OR fall back to state
    const blobToUse = blobOverride || audioBlob;

    if (!blobToUse) {
      log.warn('No audio blob to transcribe');
      setTranscriptionError('No audio to transcribe');
      return { text: '', error: 'validation' };
    }

    // Validate audio blob size
    if (blobToUse.size < 100) {
      log.warn('Audio blob too small', { size: blobToUse.size });
      setTranscriptionError('Recording is too short. Please record at least 1 second of audio.');
      return { text: '', error: 'validation' };
    }

    // Check if online before attempting
    if (!navigator.onLine) {
      log.info('Offline - transcription will retry when online');
      setTranscriptionError('network');
      setIsTranscribing(false);
      return { text: '', error: 'network' };
    }

    setIsTranscribing(true);
    setTranscriptionError(null);
    setIsActiveRequest(true);  // Icon should spin during active attempt

    try {
      // Prepare form data
      const formData = new FormData();
      const fileName = `recording-${Date.now()}.webm`;
      formData.append('audio', blobToUse, fileName);

      log.debug('Sending audio for transcription', {
        size: blobToUse.size,
        attempt: retryCount + 1,
        source: blobOverride ? 'retry-from-indexeddb' : 'fresh-recording'
      });
      // console.time('⏱️ TRANSCRIPTION (Deepgram)');

      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

      // [DEMO-SHOWCASE] BLOCK START — external signal composition.
      // Compose the external (showcase) signal into our local controller:
      // when external aborts, our controller aborts too, which cancels the
      // fetch. Inline rather than importing a helper to keep clipperstream
      // standalone-portable (no cross-project dependency).
      // To delete on port: collapse the try/finally below and drop the
      // externalSignal const + listener attach/cleanup. The clearTimeout
      // can move back to its original position after the fetch.
      const externalSignal = externalSignalRef.current;
      const handleExternalAbort = () => controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) controller.abort();
        else externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
      }

      let response: Response;
      try {
        response = await fetch('/api/clipperstream/transcribe', {
          method: 'POST',
          body: formData,
          signal: controller.signal
        });
      } finally {
        clearTimeout(timeoutId);
        if (externalSignal) externalSignal.removeEventListener('abort', handleExternalAbort);
      }
      // [DEMO-SHOWCASE] BLOCK END

      // Server error - definitive failure
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(`Server error ${response.status}: ${errorData.error || errorData.details || 'Unknown'}`);
      }

      const data = await response.json();

      // Validate response structure
      if (!data.success || !data.transcript) {
        throw new Error('Invalid transcription response');
      }

      // Success - reset retry count and set transcription
      // console.timeEnd('⏱️ TRANSCRIPTION (Deepgram)');
      setTranscription(data.transcript);
      setRetryCount(0);
      log.info('Transcription successful', {
        textLength: data.transcript.length,
        preview: data.transcript.substring(0, 50) + '...'
      });
      
      // Return success with transcription text
      return { text: data.transcript, error: null };

    } catch (error) {
      // console.timeEnd('⏱️ TRANSCRIPTION (Deepgram)');
      log.error('Transcription failed', {
        error,
        attempt: retryCount + 1
      });

      // Classify error type
      const isAbort = error instanceof Error && error.name === 'AbortError';
      // [DEMO-SHOWCASE] BLOCK START — differentiate external cancellation
      // from timeout. If the external signal was aborted, this was an
      // intentional user-cancel (showcase swipe / X button) — bail silently,
      // don't retry. Without this branch, the existing timeout-retry
      // pipeline below would retry a cancelled request, which is wrong.
      // To delete on port: drop this entire if-block AND the
      // `&& !isExternalCancellation` clause from the isTimeout assignment.
      const isExternalCancellation = isAbort && externalSignalRef.current?.aborted === true;
      if (isExternalCancellation) {
        log.info('Transcription cancelled (external signal)');
        setIsActiveRequest(false);
        setIsTranscribing(false);
        return { text: '', error: 'network' };
      }
      // [DEMO-SHOWCASE] BLOCK END
      const isTimeout = isAbort && !isExternalCancellation; // [DEMO-SHOWCASE] strip `&& !isExternalCancellation` on port
      const isNetworkError = error instanceof TypeError;
      const isServerError = error instanceof Error && error.message.includes('Server error');

      // Server errors (4xx/5xx) are DEFINITIVE failures - don't retry
      if (isServerError) {
        setTranscriptionError('Server rejected audio');
        setRetryCount(0);
        setIsActiveRequest(false);
        log.error('Server rejection (definitive failure)', {
          errorMessage: error instanceof Error ? error.message : 'Unknown',
          retriesAttempted: retryCount + 1
        });
        return { text: '', error: 'api-down' };
      }

      // Network errors (timeout, connection failed) should retry
      const shouldRetry = isTimeout || isNetworkError;

      if (shouldRetry) {
        const nextRetryCount = retryCount + 1;
        setRetryCount(nextRetryCount);

        if (nextRetryCount < MAX_RAPID_ATTEMPTS) {
          // Rapid phase: immediate retry
          log.info('Rapid retry (immediate)', {
            attempt: nextRetryCount + 1,
            reason: isTimeout ? 'timeout' : 'network error'
          });
          retryTimerRef.current = setTimeout(() => transcribeRecording(), 0);
          return { text: '', error: 'network' };
        } else {
          // Interval phase: wait before retry
          const intervalIndex = (nextRetryCount - MAX_RAPID_ATTEMPTS) % RETRY_INTERVALS.length;
          const waitTime = RETRY_INTERVALS[intervalIndex];
          
          setTranscriptionError('network-retry');
          setIsActiveRequest(false);
          
          log.info('Interval retry (scheduled)', {
            attempt: nextRetryCount + 1,
            waitMinutes: waitTime / 60000,
            reason: isTimeout ? 'timeout' : 'network error'
          });
          
          retryTimerRef.current = setTimeout(() => {
            setIsActiveRequest(true);
            setTranscriptionError(null);
            transcribeRecording();
          }, waitTime);
          return { text: '', error: 'network' };
        }
      } else {
        // Unknown error - treat as definitive failure
        const errorMessage = error instanceof Error ? error.message : 'Transcription failed';
        setTranscriptionError(errorMessage);
        setRetryCount(0);
        setIsActiveRequest(false);
        log.error('Unknown transcription failure', { errorMessage, retriesAttempted: retryCount + 1 });
        return { text: '', error: 'api-down' };
      }
    } finally {
      // Only set to false if we're not retrying
      if (!retryTimerRef.current) {
        setIsTranscribing(false);
      }
    }
  }, [audioBlob, retryCount]); // Removed transcribeRecording to prevent circular dependency

  // ============================================
  // FORCE RETRY - Tap-to-skip wait periods
  // ============================================

  const forceRetry = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setIsActiveRequest(true);
    transcribeRecording();
  }, [transcribeRecording]);

  // ============================================
  // RESET
  // ============================================

  const reset = useCallback(() => {
    // Stop any active recording
    stopRecording();

    // Reset all state
    setAudioBlob(null);
    setAudioId(null);
    setDuration(0);
    setError(null);
    setTranscription('');
    setTranscriptionError(null);
    setIsTranscribing(false);
    setRetryCount(0);
    setIsActiveRequest(false);  // Clear icon state

    // Cancel any pending retry
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    // Clear chunks
    chunksRef.current = [];
  }, [stopRecording]);

  // ============================================
  // CLEANUP ON UNMOUNT
  // ============================================

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      attemptRef.current += 1;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
      }
      if (retryTimerRef.current) {  // Clear retry timer
        clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  // ============================================
  // RETURN
  // ============================================

  return {
    // Recording state
    isRecording,
    audioBlob,
    audioId,
    duration,
    error,
    audioAnalyser: audioAnalyserRef.current,

    // Transcription state
    isTranscribing,
    transcription,
    transcriptionError,
    isActiveRequest,  // Controls icon spinning

    // Actions
    startRecording,
    stopRecording,
    transcribeRecording,
    forceRetry,       // Allows tap-to-skip wait
    reset,
  };
}

