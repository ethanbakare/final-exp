import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import styles from '@/projects/clipperstream/styles/clipper.module.css';
import { ClipHomeScreen } from './ClipHomeScreen';
import { ClipRecordScreen, PendingClip } from './ClipRecordScreen';
import { RecordNavBarVarMorphing, RecordNavState } from './mainvarmorph';
import { ToastNotification } from './ClipToast';
import { useOutOfSight, whenSeen } from '@/hooks/useOutOfSight';
import { useClipRecording } from '../../hooks/useClipRecording';
// PHASE 4 (v2.6.0): Replace useClipState with Zustand
import { useClipStore, Clip, ClipStatus } from '../../store/clipStore';
import { useOfflineRecording } from '../../hooks/useOfflineRecording';
// PHASE 6 (v2.6.0): Auto-generate parent titles
import { useParentTitleGenerator } from '../../hooks/useParentTitleGenerator';
import { deleteAudio, clearAllAudio, getAudio } from '../../services/audioStorage';
import { copyText } from '../../utils/copyText';
import { generateClipId } from '../../utils/id';
import { today } from '../../utils/date';
import { logger } from '../../utils/logger';
// ✅ NEW IMPORTS for 043_v3
import { attemptTranscription, isRefusal, MAX_SLOW_TRIES, oneTabAtATime, REFUSALS, RETRY_WAITS, TranscriptionResult } from '../../utils/transcriptionRetry';

const log = logger.scope('ClipMasterScreen');

// A proper answer without text: the note says so, keeps its recording and waits for a tap
const answeredWithoutText = (error: TranscriptionResult['error']): Pick<Clip, 'status' | 'lastError'> | null =>
  error === 'validation' ? { status: 'no-audio-detected', lastError: null }
  : isRefusal(error) ? { status: error === 'unclear' ? 'pending-child' : 'audio-corrupted', lastError: error }
  : null;

// ClipMasterScreen Component
// Parent orchestrator that manages screen transitions and shared RecordBar
// Handles: Screen switching (home ↔ record), RecordBar state, navigation
//
// ARCHITECTURE:
// ┌─────────────────────────────────────┐
// │ Screen Container (slide animation)  │
// │  ┌─────────────┐  ┌─────────────┐   │
// │  │ClipHome     │↔ │ClipRecord   │   │
// │  │Screen       │  │Screen       │   │
// │  └─────────────┘  └─────────────┘   │
// ├─────────────────────────────────────┤
// │ RecordBar (RecordNavBarMorphing)    │  ← FIXED, never moves
// └─────────────────────────────────────┘

/* ============================================
   INTERFACES
   ============================================ */

type ActiveScreen = 'home' | 'record';

// SelectedClip extends Clip to ensure compatibility
type SelectedClip = Clip;

interface ClipMasterScreenProps {
  pendingClips?: PendingClip[];
  initialScreen?: ActiveScreen;
  className?: string;
  // [DEMO-SHOWCASE] Optional showcase-side cancel signal (kill-switch
  // architecture). When it aborts, ClipMasterScreen invokes its existing
  // handleCloseClick cancel path and aborts any in-flight transcribe /
  // format-text request. Standalone /clipperstream callers omit this —
  // the cancel path is unchanged.
  // See docs/demo-showcase/KILL-SWITCH-ARCHITECTURE.md §2.3.
  cancelSignal?: AbortSignal;
}

/* ────────────────────────────────────────────────────────────────────
 * [DEMO-SHOWCASE] PORTING NOTE
 * ────────────────────────────────────────────────────────────────────
 * This component contains kill-switch wiring for the demo-showcase
 * carousel. To extract clipperstream as a standalone app, every block
 * tagged `[DEMO-SHOWCASE]` is dead weight. Strip cleanly:
 *
 *     grep -n '\[DEMO-SHOWCASE\]' src/projects/clipperstream/components/ui/ClipMasterScreen.tsx
 *
 * Removal checklist:
 *   1. Drop the `cancelSignal?` prop from ClipMasterScreenProps and the
 *      destructure in the component signature
 *   2. Restore abortControllerRef to its original `useRef<AbortController
 *      | null>(null)` form WITHOUT the lazy-init render-time guard. Move
 *      its declaration back below the useClipRecording destructure where
 *      it originally lived.
 *   3. Drop the `signal: abortControllerRef.current?.signal` arguments
 *      from BOTH /api/clipperstream/format-text fetch calls (the original
 *      code passed no signal — the abortControllerRef was unwired).
 *   4. Drop the externalSignal argument from useClipRecording(...) — call
 *      it as useClipRecording() with no args.
 *   5. Drop the cancelSignal abort-listener block (handleCloseClickRef +
 *      the abort useEffect).
 *
 * Note: handleCloseClick's existing `abortControllerRef.current?.abort()`
 * call was, in the unmodified original, effectively a no-op because the
 * controller was never threaded into any fetch. Leaving it on port is
 * harmless — it'll just abort an unused controller as before. The
 * clipperstream code shipped this way already. The kill-switch's job was
 * to make that call mean something WITHIN the showcase context only.
 * ──────────────────────────────────────────────────────────────────── */

/* ============================================
   CLIP MASTER SCREEN COMPONENT
   ============================================ */

export const ClipMasterScreen: React.FC<ClipMasterScreenProps> = ({
  pendingClips = [],
  initialScreen = 'home',
  className = '',
  cancelSignal // [DEMO-SHOWCASE] drop on port
}) => {
  // ============================================
  // STATE
  // ============================================

  // Recording mode tracking - MUST be declared before Zustand selector that uses it
  const [currentClipId, setCurrentClipId] = useState<string | null>(null);
  const [isAppendMode, setIsAppendMode] = useState(false);
  const [appendBaseContent, setAppendBaseContent] = useState<string>('');

  // PHASE 4 (v2.6.0): Zustand store replaces useClipState hook
  const clips = useClipStore((state) => state.clips);
  // Industry standard: Derive selectedClip from currentClipId + clips array
  const selectedClip = useClipStore(state =>
    currentClipId ? state.clips.find(c => c.id === currentClipId) : null
  );
  // REMOVED: setSelectedClip (no longer needed - selector handles updates)
  const addClip = useClipStore((state) => state.addClip);
  const updateClip = useClipStore((state) => state.updateClip);
  const deleteClip = useClipStore((state) => state.deleteClip);
  const getClipById = useClipStore((state) => state.getClipById);
  
  // Module-level state migration - now in Zustand
  const setIsProcessingPending = useClipStore((state) => state.setIsProcessingPending);
  const deleteAudioRetrievalAttempt = useClipStore((state) => state.deleteAudioRetrievalAttempt);
  
  // Wrapper functions to match old API (backwards compat)
  const createNewClip = useCallback((content: string, title: string, formattedText: string) => {
    const newClip: Clip = {
      id: `clip-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
      title,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: null,
      content,
      rawText: content,
      formattedText,
      currentView: 'formatted',
      createdAt: Date.now()
    };
    addClip(newClip);
    return newClip;
  }, [addClip]);
  
  const updateClipById = useCallback((clipId: string, updates: Partial<Clip>) => {
    updateClip(clipId, updates);
    return getClipById(clipId) || null;  // v2.6.0: Return null instead of undefined for type compatibility
  }, [updateClip, getClipById]);
  
  const deleteClipById = useCallback((clipId: string) => {
    // ✅ NEW: Clean up audioRetrievalAttempts tracking before deletion
    deleteAudioRetrievalAttempt(clipId);
    deleteClip(clipId);
  }, [deleteClip, deleteAudioRetrievalAttempt]);

  // PHASE 5 (v2.6.0): Move global flags to Zustand store
  // v2.7.0: activeHttpClipId moved to line 154 (used in useMemo for selectedPendingClips)
  const activeTranscriptionParentId = useClipStore((state) => state.activeTranscriptionParentId);
  const activeFormattingClipId = useClipStore((state) => state.activeFormattingClipId);
  const setActiveFormattingClipId = useClipStore((state) => state.setActiveFormattingClipId);
  
  // Derived: isFormatting (for backwards compat with existing code)
  const isFormatting = activeFormattingClipId !== null;
  const setIsFormatting = useCallback((value: boolean) => {
    // When setting true, we don't know which clip, so just use a placeholder
    // When setting false, clear it
    setActiveFormattingClipId(value ? 'formatting' : null);
  }, [setActiveFormattingClipId]);

  // PHASE 2: Smart counter - reads from storage (survives page refresh)
  const getNextPendingClipNumber = useCallback(() => {
    // v2.6.0: Use Zustand getState() for fresh data without re-creating callback
    const allClips = useClipStore.getState().clips;

    // Extract existing pending clip numbers
    const existingNumbers = allClips
      .filter(c => c.pendingClipTitle)
      .map(c => {
        const match = c.pendingClipTitle?.match(/Clip (\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter(n => n > 0);

    // Find highest number, increment (wraps at 100)
    const maxNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
    const nextNumber = (maxNumber % 100) + 1;

    return `Clip ${String(nextNumber).padStart(3, '0')}`;
  }, []);

  // Current active screen
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>(initialScreen);

  // RecordBar state (managed here since it persists across screens)
  const [recordNavState, setRecordNavState] = useState<RecordNavState>('record');

  // DELETED - now returned from useClipState hook

  // v2.7.0: Zustand selector for selectedPendingClips (replaces useState)
  // Subscribe to activeHttpClipId from Zustand (clips already declared at line 69)
  const activeHttpClipId = useClipStore((state) => state.activeHttpClipId);

  // Derive selectedPendingClips using useMemo (prevents infinite loop)
  // Only recomputes when currentClipId, clips, or activeHttpClipId change
  const selectedPendingClips = useMemo(() => {
    // If no parent selected, return empty array
    if (!currentClipId) return [];

    // Find all children of current parent
    const children = clips
      .filter(c => c.parentId === currentClipId)
      .sort((a, b) => {
        // Sort by creation time (oldest first = recording order)
        const timestampA = parseInt(a.id.split('-')[1], 10) || 0;
        const timestampB = parseInt(b.id.split('-')[1], 10) || 0;
        return timestampA - timestampB;
      });

    // Convert Clip → PendingClip format (matches PendingClip interface)
    return children.map(child => {
      // Map ClipStatus to ClipOfflineStatus
      let mappedStatus: 'waiting' | 'retry-pending' | 'transcribing' | 'vpn-blocked' | 'audio-corrupted' | 'no-audio-detected' = 'waiting';

      if (child.status === 'transcribing') {
        mappedStatus = 'transcribing';
      } else if (child.status === 'pending-retry') {
        // Check if it's VPN blocked
        mappedStatus = child.lastError === 'dns-block' ? 'vpn-blocked' : 'retry-pending';
      } else if (child.status === 'audio-corrupted') {
        mappedStatus = 'audio-corrupted';
      } else if (child.status === 'no-audio-detected') {
        mappedStatus = 'no-audio-detected';
      } else if (child.status === 'pending-child') {
        mappedStatus = 'waiting';
      }

      return {
        id: child.id,
        title: child.pendingClipTitle || 'Pending',
        time: child.duration || '0:00',
        status: mappedStatus,
        errorText: isRefusal(child.lastError) ? REFUSALS[child.lastError] : undefined,
        isActiveRequest: activeHttpClipId === child.id,
        canTryNow: ((child.status === 'no-audio-detected' || isRefusal(child.lastError)) && !!child.audioId) ||
          (navigator.onLine && (child.status === 'pending-child' || child.status === 'pending-retry'))
      };
    });
  }, [currentClipId, clips, activeHttpClipId]);

  // Track if search is active (to hide RecordBar)
  const [isSearchActive, setIsSearchActive] = useState(false);

  // Track animation variant for RecordNavBar
  // 'fade': Direct transitions (viewing existing clip, or resetting to record)
  // 'morph': Normal recording flow (record → recording → processing → complete)
  const [animationVariant, setAnimationVariant] = useState<'morph' | 'fade'>('morph');

  // Network status for ClipRecordScreen
  const [, setIsOnline] = useState(true); // Using blank identifier for unused state variable

  // Toast notification state
  const [showCopyToast, setShowCopyToast] = useState(false);
  const [copyToastText, setCopyToastText] = useState<string | undefined>(undefined);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('No audio detected');
  const [showAudioToast, setShowAudioToast] = useState(false);
  const hasShownTranscriptionToast = useRef(false);

  // Recording hook - handles audio recording and transcription
  // [DEMO-SHOWCASE] BLOCK START — abort controller lifecycle.
  // Lazy-init render-time so it's never null at fetch sites. Replaced
  // automatically after each abort so subsequent operations get a fresh
  // signal — handleCloseClick can abort, user can start a new recording,
  // and the new format/transcribe fetches use a non-aborted controller.
  // (Pre-kill-switch: this ref was allocated as null and never populated;
  // the abort() call in handleCloseClick was effectively a no-op against
  // an uninitialised controller. Leaving the call there is harmless on
  // port — see file-top porting note.)
  // Declared BEFORE useClipRecording so its signal can be threaded into
  // transcribeRecording via the externalSignal parameter.
  // To delete on port: restore to `useRef<AbortController | null>(null)`
  // and move the declaration back below the destructure.
  const abortControllerRef = useRef<AbortController | null>(null);
  if (!abortControllerRef.current || abortControllerRef.current.signal.aborted) {
    abortControllerRef.current = new AbortController();
  }
  // [DEMO-SHOWCASE] BLOCK END

  const {
    isRecording,
    audioBlob,
    audioId,
    duration,
    audioAnalyser,
    isTranscribing,
    transcriptionError,
    isActiveRequest,  // Controls icon spinning
    startRecording: startRecordingHook,
    stopRecording: stopRecordingHook,
    transcribeRecording,
    reset: resetRecording,
    // [DEMO-SHOWCASE] Drop argument on port — useClipRecording() with no args.
  } = useClipRecording(abortControllerRef.current.signal);

  // Processing timer (for UI transition delay)
  const processingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stable ref to transcribeRecording to prevent useEffect re-triggers from function recreation
  const transcribeRef = useRef(transcribeRecording);
  useEffect(() => {
    transcribeRef.current = transcribeRecording;
  }, [transcribeRecording]);

  // ============================================
  // DERIVED STATE - Content for clipboard
  // ============================================

  /**
   * Content to copy - respects raw/formatted view toggle
   * When viewing an existing clip, copies what the user is looking at
   */
  const copyableContent = useMemo(() => {
    if (!selectedClip) return '';
    return selectedClip.currentView === 'raw'
      ? selectedClip.rawText
      : selectedClip.formattedText;
  }, [selectedClip]);

  // ============================================
  // NAVIGATION HANDLERS
  // ============================================

  // Navigate from home to record screen (when clicking a clip)
  const handleClipClick = useCallback((clipId: string) => {
    // v2.6.0: Use clips from Zustand (already subscribed)
    const clip = clips.find(c => c.id === clipId);
    if (!clip) return;

    // v2.4: ALWAYS set currentClipId so subsequent recordings append correctly
    setCurrentClipId(clipId);

    // v2.4: ALWAYS check for children (fixes Bug #3 - pending clips disappear)
    const children = clips.filter(c => c.parentId === clipId);

    if (children.length > 0) {
      // v2.7.0: selectedPendingClips now uses Zustand selector, no manual set needed
      log.info('Loaded parent with children', {
        parentId: clipId,
        childCount: children.length
      });
    }

      if (clip.content) {
        // Transcribed clip - show in complete state
      // ✅ REMOVED: setSelectedClip(clip) - selector auto-fetches via currentClipId
        setIsAppendMode(false);
        setAppendBaseContent('');
      resetRecording();
      setAnimationVariant('fade');
      setRecordNavState('complete');
        setActiveScreen('record');
      } else {
      // Pending clip - show in waiting state
      // ✅ REMOVED: setSelectedClip(null) - selector returns null when currentClipId is null
        setAnimationVariant('fade');
      setRecordNavState('record');
        setActiveScreen('record');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clips, isActiveRequest, currentClipId, resetRecording]); // Only run when clips change

  // Navigate back from record to home screen (via "Clips" button only)
  const handleBackClick = useCallback(() => {
    // Navigate back from record to home screen (via "Clips" button only)
    // Reset all recording state and return to home
    setIsAppendMode(false);
    setCurrentClipId(null);  // v2.3.1: Clear parent-child context (selector auto-clears)
    setAppendBaseContent('');
    // v2.7.0: selectedPendingClips cleared automatically when currentClipId = null
    // ✅ REMOVED: setSelectedClip(null) - selector returns null when currentClipId is null
    resetRecording(); // This clears transcription from the hook
    setAnimationVariant('fade');  // Use fade for smooth transition to home
    setRecordNavState('record'); // Reset to default record state for next time
    setActiveScreen('home');
    
    log.info('Navigated to home screen (cleared pending context)', {
      clearedContext: true
    });
  }, [resetRecording]);

  // Start fresh recording (via pencil/NewClip button in ClipRecordHeader)
  // Stays on ClipRecordScreen, just resets to record state
  const handleNewClipClick = useCallback(() => {
    setIsAppendMode(false);
    setCurrentClipId(null);  // v2.3.1: Clear context (selector auto-clears)
    setAppendBaseContent('');
    // v2.7.0: selectedPendingClips cleared automatically when currentClipId = null
    // ✅ REMOVED: setSelectedClip(null) - selector returns null when currentClipId is null
    resetRecording();
    setAnimationVariant('fade');  // Use fade for direct transition back to record
    setRecordNavState('record');
    
    log.info('Starting new recording (cleared pending context)', {
      clearedContext: true
    });
    // Already on record screen, just reset state
  }, [resetRecording]);

  // ============================================
  // RECORDING HANDLERS (from mainmorph.tsx demo)
  // ============================================

  const handleRecordClick = async () => {
    // CRITICAL: Clear previous transcription FIRST to prevent flash/duplication
    resetRecording();

    // Case 1: Recording from Home screen → NEW clip
    if (activeScreen === 'home') {
      setIsAppendMode(false);
      setCurrentClipId(null);
      setAppendBaseContent('');
      setActiveScreen('record');
      setAnimationVariant('morph');

      // Small delay to allow screen transition, then start recording (Back meanwhile calls it off)
      startRecordingHook(200);
    }

    // Case 2: Recording from existing clip with content → APPEND mode
    else if (activeScreen === 'record' && selectedClip?.content) {
      // CRITICAL: Update appendBaseContent to CURRENT full content
      // If we just finished a recording, selectedClip.content has the combined text
      // If we're viewing an old clip, selectedClip.content has the old text
      setIsAppendMode(true);
      setCurrentClipId(selectedClip.id);
      setAppendBaseContent(selectedClip.content); // This is the NEW base for next append
      setAnimationVariant('morph'); // CRITICAL: Reset to morph for recording animation

      // If currently viewing raw text, switch back to formatted view
      // Recording always produces formatted output, so switch view to match
      if (selectedClip.currentView === 'raw') {
        updateClipById(selectedClip.id, { currentView: 'formatted' });
        // ✅ REMOVED: setSelectedClip(updatedClip) - selector will pick up the change automatically
      }

      startRecordingHook(200);
    }

    // ✅ NEW Case 2.5: Recording from pending clip (no content yet, but has audioId)
    else if (activeScreen === 'record' && selectedPendingClips.length > 0) {
      // Keep currentClipId - we're adding to the SAME clip file
      // This allows multiple pending recordings in one file
      setIsAppendMode(true);
      // ✅ FIXED (Bug #1): Don't set currentClipId to child ID
      // currentClipId must remain the PARENT ID for selectedPendingClips selector to work
      // Line removed: setCurrentClipId(selectedPendingClips[0].id);
      setAppendBaseContent('');
      log.debug('Recording from pending clip (adding successive recording)', {
        clipId: selectedPendingClips[0].id,
        pendingTitle: selectedPendingClips[0].title
      });
      startRecordingHook(200);
    }

    // Case 3: Recording from record screen (no existing content AND no pending clip) → NEW clip
    else if (selectedPendingClips.length === 0) {  // ← ADDED CONDITION: only create new if no pending clip
      setIsAppendMode(false);
      setCurrentClipId(null);
      setAppendBaseContent('');
      setAnimationVariant('morph'); // CRITICAL: Ensure morph variant for recording

      startRecordingHook(200);
    }
  };

  // ✅ NEW: Format transcription using API route (client-safe)
  const formatChildTranscription = useCallback(async (
    clipId: string,
    rawText: string,
    existingContext?: string
  ): Promise<string> => {
    try {
      const response = await fetch('/api/clipperstream/format-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          existingFormattedContext: existingContext
        }),
        // [DEMO-SHOWCASE] Kill-switch wiring — drop this `signal:` line
        // on port. Originally this fetch ran with no signal at all.
        signal: abortControllerRef.current?.signal
      });

      if (!response.ok) {
        console.error('Formatting API failed', { status: response.status });
        return rawText;  // Fallback to raw
      }

      const data = await response.json();
      return data.formattedText || rawText;
    } catch (error) {
      console.error('Formatting failed', error);
      return rawText;  // Fallback to raw
    }
  }, []);

  // What the user is looking at right now (a send can outlast the screen it began on)
  const viewRef = useRef({ currentClipId, activeScreen, recordNavState });
  useEffect(() => {
    viewRef.current = { currentClipId, activeScreen, recordNavState };
  }, [currentClipId, activeScreen, recordNavState]);

  // A note answered in one tab must not be sent again by a duplicate of that tab
  const sentChannelRef = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('clipstream-sent');
    channel.onmessage = ({ data }) => {
      const { clips: allClips, updateClip: update } = useClipStore.getState();
      const note = allClips.find(c => c.parentId && c.audioId === data.audioId);
      if (!note) return;
      update(note.id, { rawText: data.rawText, status: 'pending-child', lastError: null });
      useClipStore.setState({ nextTryAt: 0 });
    };
    sentChannelRef.current = channel;
    return () => channel.close();
  }, []);

  // Send the waiting notes. The first send is the probe for all of them: if it fails,
  // the run ends and the next try is set (useAutoRetry holds the timer).
  const processAllPendingClips = useCallback(async (tappedId?: string) => {
    const store = useClipStore.getState;
    const tooEarly = !tappedId && Date.now() < store().nextTryAt;
    if (store().isProcessingPending || tooEarly || !navigator.onLine || store().getPendingClips().length === 0) return;

    setIsProcessingPending(true);
    if (tappedId) useClipStore.setState({ retryStep: 0 });

    // The recording was deleted meanwhile: its note goes too
    const deletedMeanwhile = async (note: Clip) => {
      if (getClipById(note.parentId!)) return false;
      deleteClip(note.id);
      await deleteAudio(note.audioId!);
      return true;
    };

    const tryFailed = (note: Clip, error: TranscriptionResult['error']) => {
      updateClip(note.id, { status: 'pending-child', lastError: null });
      if (!navigator.onLine) return; // the 'online' event picks it up

      const { retryStep } = store();
      const wait = RETRY_WAITS[Math.min(retryStep, RETRY_WAITS.length - 1)];
      updateClip(note.id, { retryCount: (note.retryCount || 0) + 1 });
      // "Retrying soon..." is only true for a short wait; after that it is "Waiting to transcribe"
      const status = error === 'dns-block' || wait <= 120000 ? 'pending-retry' : 'pending-child';
      store().getPendingClips().filter(c => c.retryCount)
        .forEach(c => updateClip(c.id, { status, lastError: error }));
      useClipStore.setState({ retryStep: retryStep + 1, lastFailAt: Date.now(), nextTryAt: Date.now() + wait });
    };

    const send = async (note: Clip, firstTime: boolean): Promise<boolean> => {
      const audioBlob = await getAudio(note.audioId!).catch(() => null);
      if (!audioBlob) {
        // Gone for good, unless another tab has just had it transcribed
        if (!getClipById(note.id)?.rawText) {
          updateClip(note.id, {
            status: 'audio-corrupted',
            transcriptionError: 'Audio file could not be retrieved from storage'
          });
        }
        return true;
      }

      updateClip(note.id, { status: 'transcribing' });
      const slowBefore = note.slowTries || 0;
      const result = await attemptTranscription(audioBlob, {
        maxRapidAttempts: firstTime ? 3 : 1,
        slowTriesLeft: MAX_SLOW_TRIES - slowBefore
      });

      if (result.text) {
        // Kept on the note first, so a reload from here on doesn't send it again
        updateClip(note.id, { rawText: result.text, status: 'pending-child', lastError: null });
        sentChannelRef.current?.postMessage({ audioId: note.audioId, rawText: result.text });
        useClipStore.setState({ retryStep: 0, nextTryAt: 0 });
        await deletedMeanwhile(note);
        return true;
      }
      const answered = answeredWithoutText(result.error);
      if (answered) {
        // A proper answer: the others go on, this one waits for a tap (its recording stays)
        useClipStore.setState({ retryStep: 0, nextTryAt: 0 });
        if (await deletedMeanwhile(note)) return true;
        updateClip(note.id, {
          ...answered,
          transcriptionError: `${isRefusal(result.error) ? REFUSALS[result.error] : 'No audio detected'} in ${note.pendingClipTitle}`
        });
        return true;
      }
      updateClip(note.id, { slowTries: slowBefore + (result.slowTries || 0) });
      tryFailed(note, result.error);
      return false;
    };

    const addToRecording = async (note: Clip) => {
      if (await deletedMeanwhile(note)) return;
      updateClip(note.id, { status: 'transcribing' });
      const formattedText = await formatChildTranscription(
        note.id, note.rawText, getClipById(note.parentId!)?.formattedText
      );
      if (await deletedMeanwhile(note)) return;

      const parent = getClipById(note.parentId!)!; // read after formatting: it may have grown
      const view = viewRef.current;
      const text = parent.formattedText ? parent.formattedText + ' ' + formattedText : formattedText;
      updateClip(parent.id, {
        rawText: parent.rawText ? parent.rawText + '\n\n' + note.rawText : note.rawText,
        formattedText: text,
        content: text,
        // Viewing → undefined (ClipRecordScreen animates, then sets true); away → no animation
        hasAnimated: view.currentClipId === parent.id && view.activeScreen === 'record' ? undefined : true
      });
      deleteClip(note.id);

      // Buttons fade in (like opening an existing clip), but never under a running recording
      if (view.currentClipId === parent.id && view.recordNavState === 'record') {
        setAnimationVariant('fade');
        setRecordNavState('complete');
      }
      await deleteAudio(note.audioId!);
    };

    try {
      await oneTabAtATime(async () => {
        let lastSent: Clip | undefined;
        let failed = false;

        for (;;) {
          const notes = store().getPendingClips();
          const unsent = notes.filter(c => !c.rawText);

          // Texts go in in the order they were spoken, unless an earlier note can't be sent now
          const ready = notes.find(c => c.rawText &&
            (failed || !unsent.some(o => o.parentId === c.parentId && o.createdAt < c.createdAt)));
          if (ready) {
            await addToRecording(ready);
            continue;
          }
          if (failed || unsent.length === 0) break;

          // Probe: the tapped note, else the one tried least, so one bad recording can't hold up the rest.
          // After that: the same recording first, then the others.
          const leastTried = [...unsent].sort((a, b) => (a.retryCount || 0) - (b.retryCount || 0))[0];
          const note = lastSent
            ? unsent.find(c => c.parentId === lastSent!.parentId) || unsent[0]
            : unsent.find(c => c.id === tappedId) || leastTried;
          failed = !await send(note, !note.retryCount && !note.slowTries && store().retryStep === 0);
          lastSent = note;
        }
      });
    } catch (error) {
      console.error('[ProcessPending] Error during processing', error);
      store().clips.filter(c => c.parentId && c.status === 'transcribing')
        .forEach(c => updateClip(c.id, { status: 'pending-child' }));
      useClipStore.setState({ nextTryAt: Date.now() + RETRY_WAITS[0] });
    } finally {
      // ✅ FIXED: Always release lock
      setIsProcessingPending(false);
    }
  }, [formatChildTranscription, setIsProcessingPending, getClipById, updateClip, deleteClip]);

  // ✅ NEW: Register processAllPendingClips with Zustand store (MUST be after function definition)
  useEffect(() => {
    useClipStore.setState({ processAllPendingClips });

    return () => {
      // Clean up on unmount
      useClipStore.setState({
        processAllPendingClips: async () => {
          console.warn('processAllPendingClips called after ClipMasterScreen unmounted');
        }
      });
    };
  }, [processAllPendingClips]);

  const handleCloseClick = useCallback(() => {
    // Context 1: User is actively recording
    if (recordNavState === 'recording') {
      stopRecordingHook();  // Stop recording immediately
      resetRecording();     // Discard audio blob
      
      // If appending to existing clip, stay on record screen viewing that clip
      if (isAppendMode && currentClipId) {
        setRecordNavState('record');
        // Keep currentClipId - user stays viewing the clip they were appending to
        // Result: Recording canceled, stays on record screen
      } else {
        // New recording - go back to home screen
        setActiveScreen('home');
        setRecordNavState('record');
        setCurrentClipId(null);
        // Result: Recording canceled, nothing saved, return to home
      }
      return;
    }

    // Context 2: Clip is processing (transcribing or formatting)
    if (recordNavState === 'processing') {
      // Cancel the processing (if AbortController exists)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();  // Cancel HTTP requests
      }

      // If clip was created (has ID), mark as failed
      if (currentClipId) {
        const clip = getClipById(currentClipId);
        if (clip && (clip.status === 'transcribing' || clip.status === 'formatting')) {
          updateClip(currentClipId, { status: 'pending-retry', lastError: 'network' });  // ✅ FIX: User canceled
        }
      }

      // If appending to existing clip, stay on record screen viewing that clip
      if (isAppendMode && currentClipId) {
        setRecordNavState('record');
        resetRecording();
        // Keep currentClipId - user stays viewing the clip they were appending to
        // Result: Processing canceled, stays on record screen
    } else {
        // New recording - go back to home screen
        setActiveScreen('home');
      setRecordNavState('record');
        setCurrentClipId(null);
        resetRecording();
        // Result: Processing canceled, clip saved as failed, return to home
      }
      return;
    }

    // Context 3: Viewing completed clip (has text)
    if (recordNavState === 'complete' && selectedClip) {
      setActiveScreen('home');
      setRecordNavState('record');
      // ✅ REMOVED: setSelectedClip(null) - selector returns null when currentClipId is null
      setCurrentClipId(null);
      // Result: Just closes, clip state preserved in Zustand
      return;
    }

    // Context 4: Empty record screen (no clip selected, not recording)
    if (recordNavState === 'record' && !selectedClip) {
      setActiveScreen('home');
      // Result: Just closes, nothing to save
      return;
    }

    // Context 5: Viewing pending clip (no text yet)
    if (recordNavState === 'record' && selectedClip &&
        (selectedClip.status === 'pending-child' || selectedClip.status === 'pending-retry')) {
      setActiveScreen('home');
      setRecordNavState('record');
      // ✅ REMOVED: setSelectedClip(null) - selector returns null when currentClipId is null
      // Result: Just closes, pending clip preserved in Zustand
      return;
    }

    // Default: Just close
    setActiveScreen('home');
    setRecordNavState('record');
    // ✅ REMOVED: setSelectedClip(null) - selector returns null when currentClipId is null
    setCurrentClipId(null);
  }, [recordNavState, currentClipId, selectedClip, isAppendMode, stopRecordingHook, resetRecording, getClipById, updateClip]);

  // [DEMO-SHOWCASE] BLOCK START — kill-switch abort listener.
  // When an external cancelSignal aborts — i.e., the showcase has detected
  // this slot is no longer active — invoke the product's existing cancel
  // path. handleCloseClick already encodes the right state-machine
  // behaviour for each screen (recording → discard partial; processing →
  // mark pending-retry; complete → navigate). We also abort the internal
  // controller as belt-and-braces in case state doesn't go through one of
  // those branches. After this fires the next render's lazy init replaces
  // the controller with a fresh one.
  // To delete on port: remove from `[DEMO-SHOWCASE] BLOCK START` to the
  // matching `[DEMO-SHOWCASE] BLOCK END` marker below (handleCloseClickRef
  // + sync useEffect + abort useEffect — three blocks, all dead weight on
  // port).
  // See docs/demo-showcase/KILL-SWITCH-ARCHITECTURE.md §2.3.
  const handleCloseClickRef = useRef(handleCloseClick);
  useEffect(() => { handleCloseClickRef.current = handleCloseClick; }, [handleCloseClick]);

  useEffect(() => {
    if (!cancelSignal) return;

    const handleAbort = () => {
      // Belt-and-braces HTTP cancel — works regardless of state machine.
      if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
        abortControllerRef.current.abort();
      }
      // Invoke product's existing cancel path. Resets state per current
      // screen; respects ClipStream's persistence model (pending clips
      // survive, partial recording discarded per existing semantics).
      handleCloseClickRef.current();
    };

    if (cancelSignal.aborted) {
      handleAbort();
      return;
    }

    cancelSignal.addEventListener('abort', handleAbort, { once: true });
    return () => cancelSignal.removeEventListener('abort', handleAbort);
  }, [cancelSignal]);
  // [DEMO-SHOWCASE] BLOCK END

  const finishRecording = async (away: boolean) => {
    setRecordNavState('processing');

    // 1. Stop recording and wait for result
    const { audioBlob: recordedBlob, audioId: recordedAudioId, duration: recordedDuration } = await stopRecordingHook();

    // 2. Validate audio (Bug 3 fix: added duration check)
    if (!recordedBlob || recordedBlob.size < 100 || recordedDuration < 1) {
      setShowErrorToast(true);
      setRecordNavState('record');
      return;
    }

    // 3. Check network status. Out of sight it waits like an offline note: written down
    // at once, sent when the page is seen again (a note that couldn't be saved stays here)
    const isOnline = navigator.onLine;
    const waits = away && !!recordedAudioId;
    if (away && !waits) await whenSeen();

    if (!isOnline || waits) {
      if (waits) useClipStore.setState(state => ({ nextTryAt: 0, retryStep: Math.min(state.retryStep, 1) }));
      handleOfflineRecording({
        audioId: recordedAudioId!,
        duration: recordedDuration,
        currentClipId
      });

      // Show audio saved toast
      setShowAudioToast(true);

      // Check if viewing clip with content
      const currentClip = currentClipId ? getClipById(currentClipId) : null;
      const hasContent = currentClip && currentClip.content && currentClip.content.length > 0;
      setRecordNavState(hasContent ? 'complete' : 'record');
      return;
    }

    // 4. ✅ CHECK: Does parent have pending clips? (Preserve sequential order)
    // If recording in existing file with pending clips, queue instead of transcribing
    if (isAppendMode && currentClipId) {
      const clips = useClipStore.getState().clips;
      const pendingClipsInParent = clips.filter(c => 
        c.parentId === currentClipId && c.audioId && (c.slowTries || 0) < MAX_SLOW_TRIES && !isRefusal(c.lastError) &&
        (c.status === 'pending-child' || c.status === 'pending-retry' || c.status === 'transcribing')
      );
      
      if (pendingClipsInParent.length > 0) {
        // ⛔ Parent has pending clips - preserve sequential order
        console.log('[HandleDone] Parent has pending clips, creating as pending to maintain order', {
          parentId: currentClipId,
          pendingCount: pendingClipsInParent.length
        });
        
        handleOfflineRecording({
          audioId: recordedAudioId!,
          duration: recordedDuration,
          currentClipId
        });
        // Not sent yet: one try now, and soon again if that fails
        useClipStore.setState(state => ({ nextTryAt: 0, retryStep: Math.min(state.retryStep, 1) }));
        
        // Show audio saved toast
        setShowAudioToast(true);
        
        // Check if viewing clip with content
        const currentClip = getClipById(currentClipId);
        const hasContent = currentClip && currentClip.content && currentClip.content.length > 0;
        setRecordNavState(hasContent ? 'complete' : 'record');
        
        return;  // ← Exit early, don't transcribe
      }
    }

    // 5. ✅ UPDATED: Use shared retry logic (Bug 4 fix: use TranscriptionResult)
    const result = await attemptTranscription(recordedBlob, {
      maxRapidAttempts: 3,
    });

    const { text: rawText, error: transcriptionError } = result;

    // 6. ✅ UPDATED: Handle new return type - Route based on error type
    if (!rawText || rawText.length === 0) {
      // DNS/VPN ERROR - Create pending clip
      if (transcriptionError === 'dns-block') {
        console.log('[HandleDone] VPN blocking transcription, saving as pending');
        handleOfflineRecording({
          audioId: recordedAudioId!,
          duration: recordedDuration,
          currentClipId
        });

        // Show audio saved toast
        setShowAudioToast(true);

        // Check if viewing clip with content
        const currentClip = currentClipId ? getClipById(currentClipId) : null;
        const hasContent = currentClip && currentClip.content && currentClip.content.length > 0;
        setRecordNavState(hasContent ? 'complete' : 'record');
        return;
      }

      // Network errors → Create pending clip
      if (transcriptionError === 'network') {
        console.log('[HandleDone] Transcription failed, saving as pending');
        handleOfflineRecording({
          audioId: recordedAudioId!,
          duration: recordedDuration,
          currentClipId,
          slowTries: result.slowTries
        });

        // Show audio saved toast
        setShowAudioToast(true);

        // Check if viewing clip with content
        const currentClip = currentClipId ? getClipById(currentClipId) : null;
        const hasContent = currentClip && currentClip.content && currentClip.content.length > 0;
        setRecordNavState(hasContent ? 'complete' : 'record');
        return;
      }

      // No speech, or refused → say so and keep the recording: a tap can try it again
      const answered = answeredWithoutText(transcriptionError);
      if (answered) {
        useClipStore.setState({ retryStep: 0, nextTryAt: 0 }); // the service answers
        if (recordedAudioId) {
          handleOfflineRecording({
            audioId: recordedAudioId,
            duration: recordedDuration,
            currentClipId,
            ...answered
          });
        }
        if (isRefusal(transcriptionError)) setShowAudioToast(true); // "Audio saved for later"
        else setShowErrorToast(true);
        setRecordNavState(currentClipId && getClipById(currentClipId)?.content ? 'complete' : 'record');
        return;
      }

      // Fallback: treat as validation error
      setShowErrorToast(true);
      setRecordNavState('record');
      return;
    }

    // The service answers: whatever is waiting can go now
    useClipStore.setState({ retryStep: 0, nextTryAt: 0 });

    // 6. Create clip or append (rawText is now guaranteed non-empty)
    if (isAppendMode && currentClipId) {
      const existingClip = getClipById(currentClipId);
      if (existingClip) {
        // Update Zustand - only update rawText, content updated when formatting completes
        updateClip(currentClipId, {
          rawText: existingClip.rawText ? existingClip.rawText + ' ' + rawText : rawText,
          status: 'formatting',
          createdAt: Date.now()  // Update timestamp so clip moves to top on home screen
        });

        formatTranscriptionInBackground(currentClipId, rawText, true);
      }
    } else {
      const newClip: Clip = {
        id: generateClipId(),
        createdAt: Date.now(),
        title: useClipStore.getState().nextRecordingTitle(),
        date: today(),
        rawText: rawText,
        formattedText: '',
        content: '',  // Empty until formatting completes
        status: 'formatting',
        currentView: 'formatted'
      };

      addClip(newClip);
      // ✅ REMOVED: setSelectedClip(newClip) - selector will auto-find via currentClipId
      setCurrentClipId(newClip.id);

    // Background jobs
    formatTranscriptionInBackground(newClip.id, rawText, false);
    generateTitleInBackground(newClip.id, rawText);
  }

  // ✅ REMOVED: setRecordNavState('complete') - moved to formatTranscriptionInBackground
  resetRecording();
  };
  const handleDoneClick = () => finishRecording(false);
  useOutOfSight(() => {
    if (isRecording) finishRecording(true);
  });

  const handleCopyClick = async () => {
    // Copy displayedcontent to clipboard - uses derived copyableContent
    if (!copyableContent) return false;
    const copied = await copyText(copyableContent);
    if (copied) {
      setCopyToastText(undefined);
      setShowCopyToast(true);
    } else {
      setShowCopyToast(false);
      setErrorToastMessage("Couldn't copy the text");
      setShowErrorToast(true);
    }
    return copied;
  };

  // Dismiss toast
  const handleDismissToast = useCallback(() => {
    setShowCopyToast(false);
    setCopyToastText(undefined); // Reset to default message for next time
  }, []);

  // ============================================
  // STORAGE & CALLBACKS
  // ============================================

  // DELETED - now handled inside useClipState hook

  // DELETED - now returned from useClipState hook

  // Helper: Format duration in seconds to "M:SS" format
  const formatDuration = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Helper: Transform Clip → PendingClip for display
  // NOTE: Per clipofflinescreen_spec.md lines 248-252:
  // - Clip FILE (home screen) = "Recording XX" (from clip.title)
  // - ClipOffline (inside clip) = "Clip XXX" format (stored in pendingClipTitle)
  const clipToPendingClip = useCallback((clip: Clip): PendingClip => {
    return {
      id: clip.id,
      title: clip.pendingClipTitle || 'Clip 001',  // Use stored name
      time: clip.duration || '0:00',
      status: clip.status === 'transcribing' ? 'transcribing' : 'waiting',
      isActiveRequest: isActiveRequest
    };
  }, [isActiveRequest]);

  // Toggle between formatted and raw text view
  const handleStructureClick = useCallback(() => {
    if (!selectedClip) {
      log.warn('No clip selected for structure toggle');
      return;
    }

    log.debug('Structure toggle clicked', {
      clipId: selectedClip.id,
      currentView: selectedClip.currentView
    });

    // Toggle between formatted ↔ raw
    const newView = selectedClip.currentView === 'formatted' ? 'raw' : 'formatted';

    updateClipById(selectedClip.id, {
      currentView: newView
    });

    // ✅ REMOVED: setSelectedClip(updatedClip) - selector will pick up the change
      log.info('View toggled', {
        clipId: selectedClip.id,
        newView
      });

    // NO auto-copy on toggle (per requirements)
  }, [selectedClip]);

  // Tap on a waiting note: send it now (ignored while a send is running)
  const handleSmartRetry = useCallback((clipId: string) => {
    // A silent or refused one joins the waiting notes again; one that was always too slow gets one more try
    const note = getClipById(clipId);
    if (note?.status === 'no-audio-detected' || isRefusal(note?.lastError)) updateClip(clipId, { status: 'pending-child', lastError: null });
    if ((note?.slowTries || 0) >= MAX_SLOW_TRIES) updateClip(clipId, { slowTries: MAX_SLOW_TRIES - 1 });
    processAllPendingClips(clipId);
  }, [processAllPendingClips, getClipById, updateClip]);

  // ============================================
  // EFFECTS - Auto-transcription and state management
  // ============================================

  // Update recordNavState based on hook's isRecording
  useEffect(() => {
    if (isRecording) {
      setRecordNavState('recording');
    }
  }, [isRecording]);

  // Auto-trigger transcription when audioBlob is ready
  // GUARD: Don't re-trigger after definitive failure (transcriptionError set)
  // Background title generation with opacity fade
  // Asked for once per recording: here when it is done, and by useParentTitleGenerator for those that waited
  const titleAskedFor = useRef(new Set<string>());
  const generateTitleInBackground = useCallback(async (clipId: string, transcriptionText: string) => {
    if (titleAskedFor.current.has(clipId)) return;
    titleAskedFor.current.add(clipId);
    const startTime = performance.now();
    log.debug('Starting background title generation', {
      clipId,
      textLength: transcriptionText.length
    });
    // console.time('⏱️ TITLE GENERATION');

    try {
      const response = await fetch('/api/clipperstream/generate-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription: transcriptionText })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        log.warn(`Title generation failed (${response.status})`, errorData);
        // Keep the fallback "Clip 001" title - app continues working
        return;
      }

      const { title } = await response.json();
      // console.timeEnd('⏱️ TITLE GENERATION');
      log.info('AI title generated, updating clip', { clipId, title });

      // Update clip with AI-generated title
      // ClipListItem's opacity transition handles the fade automatically
      updateClipById(clipId, { title });
      // ✅ REMOVED: Manual sync - if viewing this clip, selector will auto-update
    } catch (error) {
      // console.timeEnd('⏱️ TITLE GENERATION');
      log.warn('Title generation failed', error);
      // Keep the "Clip 001" fallback title - app continues working
    }
  }, [currentClipId]);

  // Background text formatting with AI
  // NOW: This function also updates contentBlocks and transitions to complete state
  const formatTranscriptionInBackground = useCallback(async (
    clipId: string,
    rawText: string,
    isAppending: boolean
  ) => {
    const clip = getClipById(clipId);
    if (!clip) {
      console.warn('[Formatting] Clip not found:', clipId);
      return;
    }

    console.info('[Formatting] Starting formatting for clip:', clipId, '| isAppending:', isAppending);

    try {
      // Get context if appending
      const context = isAppending ? clip.formattedText : undefined;

      // Call API
      const response = await fetch('/api/clipperstream/format-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          existingFormattedContext: context
        }),
        // [DEMO-SHOWCASE] Kill-switch wiring — drop this `signal:` line
        // on port. Originally this fetch ran with no signal at all.
        signal: abortControllerRef.current?.signal
      });

      // Not tidied: the words stay as they were spoken, and everything after goes on as usual
      const data = response.ok ? await response.json() : {};
      if (!response.ok) log.warn(`Formatting failed (${response.status}), keeping the words as spoken`, { clipId });
      const formattedText = data.formattedText || rawText;

      // Read again after formatting: a waiting note may have joined this clip meanwhile
      const textSoFar = getClipById(clipId)?.formattedText;
      const text = textSoFar ? textSoFar + ' ' + formattedText : formattedText;
      updateClip(clipId, {
        formattedText: text,
        content: text,
        status: null  // Done!
      });

      console.info('[Formatting] Updated clip content in Zustand for clip:', clipId);

      // Switch nav bar to complete state now that formatted text is ready
      console.info('[Formatting] Calling setRecordNavState(complete) for clip:', clipId);
      setRecordNavState('complete');

      // Delete audio from IndexedDB
      if (clip.audioId) {
            await deleteAudio(clip.audioId);
        updateClip(clipId, { audioId: undefined });
      }

      // Auto-copy formatted text to clipboard
      const updatedClip = getClipById(clipId);
      if (updatedClip) {
        const textToCopy = updatedClip.currentView === 'raw'
          ? updatedClip.rawText
          : updatedClip.formattedText;
        // Refused is no fault here: nobody tapped, so it only points to the button
        const copied = await copyText(textToCopy);
        setCopyToastText(copied ? undefined : 'Ready. Press copy');
        setShowCopyToast(true);
      }

          } catch (error) {
      console.error('[Formatting] Error formatting clip:', clipId, '| Error:', error);
      // Fallback: this recording's raw text joins what is already there. Read again, as above;
      // other recordings of this clip may still be formatting and add their own text later
      const textSoFar = getClipById(clipId)?.formattedText;
      const text = textSoFar ? textSoFar + ' ' + rawText : rawText;
      updateClip(clipId, {
        formattedText: text,
        content: text,
              status: null
            });

      console.info('[Formatting] Using fallback (raw text) for clip:', clipId);

      // Switch nav bar to complete state (fallback text is displayed)
      console.info('[Formatting] Calling setRecordNavState(complete) after fallback for clip:', clipId);
        setRecordNavState('complete');
    }
  }, [getClipById, updateClip, selectedClip, setShowCopyToast, setRecordNavState, deleteAudio]);

  // ✅ REMOVED: Old formatChildTranscription - replaced by new implementation in 043_v3

  /**
   * Process single child clip (transcribe + format)
   * Returns formatted text for accumulation
   */
  const processChild = useCallback(async (
    child: Clip,
    context?: string  // ← Accumulated formatted text for AI context
  ): Promise<{
    success: boolean;
    rawText: string;
    formattedText: string;
  }> => {
    console.log('[ProcessChild] Starting:', child.pendingClipTitle);

    try {
      // Step 1: Get audio from IndexedDB
      const audioBlob = await getAudio(child.audioId!);
      if (!audioBlob) {
        console.warn('[ProcessChild] Audio not found for:', child.id);
        updateClip(child.id, {
          status: 'audio-corrupted',  // ✅ FIX: Permanent audio error
          transcriptionError: 'Audio not found in storage'
        });
        return { success: false, rawText: '', formattedText: '' };
      }

      // Step 2: Update status to transcribing
      updateClip(child.id, { status: 'transcribing' });

      // Step 3: Transcribe (uses existing retry mechanism)
      // Retry implementation in useClipRecording.ts lines 410-444:
      //   - Attempts 1-3: Rapid fire (no waits between attempts)
      //   - Attempts 4+: Interval waits (1min, 2min, 4min, 5min cycle repeats)
      // TODO Phase 4: Extract retry logic to shared function for auto-retry
      //   - Track clip.retryCount and clip.nextRetryTime for UI
      //   - Coordinate spinner state (stops during interval waits)
      const transcriptionResult = await transcribeRecording(audioBlob);
      const { text: rawText, error: transcriptionError } = transcriptionResult;

      if (!rawText || rawText.length === 0) {
        console.warn('[ProcessChild] Transcription failed:', child.pendingClipTitle);
        updateClip(child.id, {
          status: transcriptionError === 'validation' ? 'no-audio-detected' : 'pending-retry',  // ✅ FIX: Validation errors are permanent
          lastError: transcriptionError === 'validation' ? 'validation' : 'network',
          transcriptionError: transcriptionError === 'validation'
            ? `No audio detected in ${child.pendingClipTitle}`
            : 'Transcription failed'
        });
        return { success: false, rawText: '', formattedText: '' };
      }

      // Step 4: Store raw text
      updateClip(child.id, {
        rawText: rawText,
        content: rawText,  // Temporary (will be replaced with formatted)
        status: 'formatting'
      });

      // Step 5: Format with context (returns formatted text)
      const formattedText = await formatChildTranscription(child.id, rawText, context);

      // Step 6: Delete audio from IndexedDB
      if (child.audioId) {
        await deleteAudio(child.audioId);
        updateClip(child.id, { audioId: undefined });
      }

      console.log('[ProcessChild] Success:', child.pendingClipTitle);

      return {
        success: true,
        rawText: rawText,
        formattedText: formattedText
      };

    } catch (error) {
      console.error('[ProcessChild] Error:', child.pendingClipTitle, error);
      updateClip(child.id, {
        status: 'pending-retry',  // ✅ FIX: Retryable error
        lastError: 'network',
        transcriptionError: error instanceof Error ? error.message : 'Unknown error'
      });
      return { success: false, rawText: '', formattedText: '' };
    }
  }, [getAudio, updateClip, transcribeRecording, deleteAudio, formatChildTranscription]);

  /**
   * Process all children for a parent (implements user's batch strategy)
   * Strategy:
   *   - 1 child: Show immediately
   *   - 2 children: Show first, show second
   *   - 3+ children: Show first, accumulate rest, show batch
   */
  const processParentChildren = useCallback(async (
    parentId: string,
    children: Clip[]
  ) => {
    // Check if parent exists (orphaned children cleanup)
    const parent = getClipById(parentId);
    if (!parent) {
      console.warn('[ProcessChildren] Parent deleted during processing, cleaning up orphaned children');

      // Clean up orphaned children (parent was deleted while they were pending)
      for (const child of children) {
        console.log('[ProcessChildren] Deleting orphaned child:', child.id);
        // ✅ NEW: Clean up audioRetrievalAttempts tracking before deletion
        deleteAudioRetrievalAttempt(child.id);
        deleteClip(child.id);

        // Delete associated audio blob
        if (child.audioId) {
          await deleteAudio(child.audioId);
        }
      }

      return;
    }

    console.log('[ProcessChildren] Starting for parent:', parentId, '| Children:', children.length);

    // Base content (in case parent already has content from previous sessions)
    let accumulatedRawText = parent.rawText || '';
    let accumulatedFormattedText = parent.formattedText || '';
    let accumulatedContent = parent.content || '';

    // Separate first child from rest
    const [firstChild, ...restChildren] = children;

    // STEP 1: Process first child (show immediately)
    if (firstChild) {
      console.log('[ProcessChildren] Processing FIRST child:', firstChild.pendingClipTitle);

      // No context for first child (it's the beginning)
      const result = await processChild(firstChild, undefined);

      if (result.success) {
        // Merge first child into parent
        accumulatedRawText += (accumulatedRawText ? ' ' : '') + result.rawText;
        accumulatedFormattedText += (accumulatedFormattedText ? ' ' : '') + result.formattedText;
        accumulatedContent += (accumulatedContent ? ' ' : '') + result.formattedText;

        // Update parent with first child content (shows immediately)
        updateClip(parentId, {
          rawText: accumulatedRawText,
          formattedText: accumulatedFormattedText,
          content: accumulatedContent,
          createdAt: Date.now()  // Move to top
        });

        console.log('[ProcessChildren] First child merged into parent:', firstChild.pendingClipTitle);

        // Delete first child
        // ✅ NEW: Clean up audioRetrievalAttempts tracking before deletion
        deleteAudioRetrievalAttempt(firstChild.id);
        deleteClip(firstChild.id);

        // Generate title after first clip (fire-and-forget, appears in background)
        // This matches online behavior: title from first clip's content
        // Robust for edge case: user goes offline after first clip completes
        const currentParent = getClipById(parentId);  // Refetch to avoid stale data
        if (currentParent && currentParent.title.startsWith('Recording ')) {
          console.log('[ProcessChildren] Generating title from first clip (background)');
          generateTitleInBackground(parentId, result.formattedText).catch(err => {
            console.error('[ProcessChildren] Title generation failed:', err);
          });
          // Don't await - title appears separately while rest of clips process
          // User sees: Title + Clip 001 text (remaining clips append later)
        }
      }
    }

    // STEP 2: Process remaining children (accumulate in memory, show batch)
    if (restChildren.length > 0) {
      console.log('[ProcessChildren] Processing BATCH of', restChildren.length, 'children');

      // Accumulate batch in memory (user's strategy)
      let batchRawText = '';
      let batchFormattedText = '';

      for (const child of restChildren) {
        console.log('[ProcessChildren] Processing batch child:', child.pendingClipTitle);

        // Pass accumulated formatted text as context (API slices last 500 chars)
        // Context = first child + previously processed batch children
        const contextForThisChild = accumulatedFormattedText + (batchFormattedText ? ' ' + batchFormattedText : '');
        const result = await processChild(child, contextForThisChild);

        if (result.success) {
          // Accumulate in memory (don't update parent yet)
          batchRawText += (batchRawText ? ' ' : '') + result.rawText;
          batchFormattedText += (batchFormattedText ? ' ' : '') + result.formattedText;

          console.log('[ProcessChildren] Accumulated:', child.pendingClipTitle);

          // Delete child after processing
          // ✅ NEW: Clean up audioRetrievalAttempts tracking before deletion
          deleteAudioRetrievalAttempt(child.id);
          deleteClip(child.id);
        }
      }

      // Merge entire accumulated batch to parent at once
      accumulatedRawText += (accumulatedRawText ? ' ' : '') + batchRawText;
      accumulatedFormattedText += (accumulatedFormattedText ? ' ' : '') + batchFormattedText;
      accumulatedContent += (accumulatedContent ? ' ' : '') + batchFormattedText;

      updateClip(parentId, {
        rawText: accumulatedRawText,
        formattedText: accumulatedFormattedText,
        content: accumulatedContent,
        status: null,  // Complete
        createdAt: Date.now()
      });

      console.log('[ProcessChildren] Batch merged into parent');
    }

    console.log('[ProcessChildren] Completed parent:', parentId);
  }, [getClipById, updateClip, deleteClip, deleteAudio, generateTitleInBackground, processChild]);

  // v2.7.0: Auto-retry pending clips when network comes online
  // ✅ REMOVED: Old handleOnline useEffect - Now replaced by auto-retry service at app root

  // ============================================================================
  // TRANSCRIPTION & OFFLINE HANDLERS
  // ============================================================================

  // PHASE 2.5: Offline recording handler (extracted)
  const { handleOfflineRecording } = useOfflineRecording({
    setCurrentClipId,
    // v2.7.0: setSelectedPendingClips removed (Zustand selector handles it)
    addClip,
    getClips: () => useClipStore.getState().clips
  });

  // PHASE 6 (v2.6.0): Auto-generate parent titles when all children complete
  useParentTitleGenerator({
    generateTitleInBackground
  });

  // Handle transcription errors and save audioId for retry
  useEffect(() => {
    if (transcriptionError && transcriptionError !== 'offline' && transcriptionError !== 'network-retry') {
      // Definitive failure (not offline or network-retry)
      log.error('Definitive transcription failure', { error: transcriptionError });

      // Save audioId, duration, and error with clip for manual retry
      if (audioId && currentClipId) {
        log.info('Status transition', {
          clipId: currentClipId,
          from: 'transcribing',
          to: 'pending-retry',
          trigger: 'transcription-error',
          error: transcriptionError
        });

        updateClipById(currentClipId, {
          audioId: audioId,
          duration: formatDuration(duration),
          status: 'pending-retry',  // ✅ FIX: Retryable error
          lastError: 'network',
          transcriptionError: transcriptionError
        });
      }

      setShowErrorToast(true);

      // If append mode with existing content, stay in complete (can still use buttons)
      // If new clip (no content), go back to record
      if (isAppendMode && appendBaseContent) {
        setRecordNavState('complete');
        log.debug('Append failed - staying in complete state to preserve existing content access');
      } else {
        setRecordNavState('record');
      }
    } else if (transcriptionError === 'offline' || transcriptionError === 'network-retry') {
      // PHASE 2.5: Offline/network-retry handler (extracted to useOfflineRecording hook)
      log.info(transcriptionError === 'offline'
        ? 'Offline - clip saved as pending'
        : 'Network retry - clip saved as pending');

      if (audioId) {
        handleOfflineRecording({
          audioId,
          duration,
          currentClipId
        });
      }

      // Show "Audio saved for later" toast (only for offline, not network-retry)
      if (transcriptionError === 'offline') {
        setShowAudioToast(true);
      }

      // Same logic for offline: preserve existing content access if appending
      if (isAppendMode && appendBaseContent) {
        setRecordNavState('complete');
        log.debug('Offline append - staying in complete state to preserve existing content access');
      } else {
        setRecordNavState('record');
      }
    }
    // NOTE: 'clips' is intentionally excluded from dependencies to prevent infinite loop.
    // The effect calls refreshClips() which updates 'clips', which would trigger re-run.
    // We use getClips() directly inside the effect instead, which reads fresh data without re-triggering.
    // NOTE: 'currentClipId' is also excluded - the effect calls setCurrentClipId() inside,
    // which would cause the effect to re-run and overwrite the pending clip name.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcriptionError, audioId, duration, isAppendMode, appendBaseContent, formatDuration, clipToPendingClip]);

  // NOTE: Audio deletion and status cleanup now happens immediately in formatTranscriptionInBackground
  // Previously used a 10-second delay here, but that caused status to remain stuck at 'transcribing'
  // when user navigated away before the timeout completed (cleanup function would cancel it).
  // Immediate deletion is simpler and avoids the race condition.

  // Cleanup on unmount
  useEffect(() => {
    // Capture ref value INSIDE effect (React best practice for cleanup)
    const timer = processingTimerRef.current;
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, []);

  // ============================================
  // DERIVED STATE
  // ============================================

  // Determine ClipRecordScreen state
  const getRecordScreenState = (): 'recording' | 'transcribed' | 'offline' => {
    // Viewing a specific pending clip (waiting/transcribing)
    if (selectedPendingClips.length > 0) return 'offline';
    // Viewing a transcribed clip (from selected clip)
    if (selectedClip?.content) return 'transcribed';
    // Default: recording state (empty screen, ready to record)
    return 'recording';
  };

  // NOTE: isOnline will be useful in future for:
  // - Auto-triggering transcription when going from offline→online
  // - Updating clip status: 'waiting' → 'transcribing'
  // But it should NOT control which content is displayed

  // Get pending clips to display (either selected one or all pending)
  const getDisplayPendingClips = (): PendingClip[] => {
    if (selectedPendingClips.length > 0) {
      // Viewing selected pending clips
      return selectedPendingClips;
    }
    // Show all pending clips
    return pendingClips;
  };

  // Should RecordBar be hidden?
  const shouldHideRecordBar = isSearchActive;

  return (
    <>
      <div className={`master-screen ${className} ${styles.container}`}>
        {/* Toast Notifications */}
        <ToastNotification
          isVisible={showCopyToast}
          onDismiss={handleDismissToast}
          type="copy"
          text={copyToastText}
        />

        <ToastNotification
          isVisible={showErrorToast}
          onDismiss={() => setShowErrorToast(false)}
          type="error"
          text={errorToastMessage}
        />

        <ToastNotification
          isVisible={showAudioToast}
          onDismiss={() => setShowAudioToast(false)}
          type="audio"
        />

        {/* Screen Container - Slides between screens */}
        <div className="screen-container">
          {/* Home Screen - Slides out left when record is active */}
          <div className={`screen-slide home-screen ${activeScreen === 'home' ? 'active' : ''}`}>
            <ClipHomeScreen
              clips={clips}
              onClipClick={handleClipClick}
              onRecordClick={handleRecordClick}
              onSearchActiveChange={setIsSearchActive}
              activeTranscriptionParentId={activeTranscriptionParentId}  // ✅ v2.5.3 FIX (renamed)
              activeHttpClipId={activeHttpClipId}  // ✅ v2.5.4 CRITICAL FIX
              isActiveRequest={isActiveRequest}
            />
          </div>

          {/* Record Screen - Slides in from right */}
          <div className={`screen-slide record-screen ${activeScreen === 'record' ? 'active' : ''}`}>
            <ClipRecordScreen
              state={getRecordScreenState()}
              selectedClip={selectedClip || undefined}
              pendingClips={getDisplayPendingClips()}
              onBackClick={handleBackClick}
              onNewClipClick={handleNewClipClick}
              onNetworkChange={(status) => setIsOnline(status === 'online')}
              onTranscribeClick={handleSmartRetry}
            />
          </div>
        </div>

        {/* Record Bar - Fixed at bottom, persists across screen transitions */}
        <div className={`record-bar ${shouldHideRecordBar ? 'hidden' : ''}`}>
          <RecordNavBarVarMorphing
            navState={recordNavState}
            variant={animationVariant}
            onRecordClick={handleRecordClick}
            onCloseClick={handleCloseClick}
            onCopyClick={handleCopyClick}
            onDoneClick={handleDoneClick}
            onStructureClick={handleStructureClick}
            audioAnalyser={audioAnalyser}
          />
        </div>
      </div>

      <style jsx>{`
        /* ============================================
           MASTER SCREEN - Full simulated phone container
           Desktop: Fixed 393×852px
           Mobile: Full viewport
           ============================================ */
        
        .master-screen {
          /* Layout */
          display: flex;
          flex-direction: column;
          position: relative;
          
          /* Desktop: Fixed phone dimensions */
          width: 393px;
          height: 852px;
          min-height: 852px;
          max-height: 852px;
          
          background: var(--ClipBg);
          border-radius: 8px;
          
          /* Prevent content overflow */
          overflow: hidden;
        }
        
        /* Mobile: Full viewport */
        @media (max-width: 768px) {
          .master-screen {
            width: 100%;
            height: 100vh;
            min-height: 100vh;
            max-height: 100vh;
            border-radius: 0;
          }
        }
        
        /* ============================================
           SCREEN CONTAINER - Holds both screens for sliding
           ============================================ */
        
        .screen-container {
          /* Fill space above RecordBar */
          flex: 1;
          min-height: 0;
          position: relative;
          overflow: hidden;
        }
        
        /* ============================================
           SCREEN SLIDES - Individual screen wrappers
           ============================================ */
        
        .screen-slide {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          
          /* Slide animation */
          transition: transform 200ms cubic-bezier(0.4, 0, 0.2, 1);
          will-change: transform;
        }
        
        /* Home screen: Default position, slides left when inactive */
        .screen-slide.home-screen {
          transform: translateX(0);
        }
        
        .screen-slide.home-screen:not(.active) {
          transform: translateX(-100%);
        }
        
        /* Record screen: Starts right, slides in when active */
        .screen-slide.record-screen {
          transform: translateX(100%);
        }
        
        .screen-slide.record-screen.active {
          transform: translateX(0);
        }
        
        /* ============================================
           RECORD BAR - Fixed at bottom
           ============================================ */
        
        .record-bar {
          /* Layout */
          display: flex;
          flex-direction: row;
          justify-content: center;
          align-items: flex-start;
          padding: 24px 12px 0px;
          gap: 10px;
          
          /* Dimensions */
          width: 100%;
          height: 160px;
          
          /* Styling */
          background: var(--ClipRecTrayBg);
          border-radius: 16px 16px 0px 0px;
          
          /* Fixed at bottom */
          flex: none;
          
          /* Clip content when collapsing */
          overflow: hidden;
          
          /* Animation - height collapse + opacity fade */
          opacity: 1;
          transition: 
            height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
            padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),
            opacity 0.15s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        /* Hidden state - collapses height and fades out */
        .record-bar.hidden {
          height: 0;
          padding: 0;
          opacity: 0;
          pointer-events: none;
        }
        
        /* ============================================
           ACCESSIBILITY
           ============================================ */
        
        @media (prefers-reduced-motion: reduce) {
          .screen-slide,
          .record-bar {
            transition: none !important;
          }
        }
      `}</style>
    </>
  );
};

// Default export
export default ClipMasterScreen;

