import { useEffect } from 'react';
import { useClipStore } from '../store/clipStore';
import { RETRY_WAITS } from '../utils/transcriptionRetry';

/**
 * Auto-Retry Background Service
 *
 * Runs at app root (never unmounts)
 * Keeps ONE timer for all waiting notes, set to the store's nextTryAt.
 * The timer rests while the tab is hidden or offline; coming online tries at once.
 */
export function useAutoRetry(processAllPendingClips: () => Promise<void>) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Labels that stopped being true: a send cut off by a reload is not transcribing,
    // and nothing is retried (or blocked by a VPN) while offline.
    const correctLabels = () => {
      const { clips, isProcessingPending, updateClip } = useClipStore.getState();
      for (const c of clips) {
        const cutOff = c.status === 'transcribing' && !isProcessingPending;
        const offline = c.status === 'pending-retry' && !navigator.onLine;
        if (c.parentId && (cutOff || offline)) {
          updateClip(c.id, { status: 'pending-child', lastError: null });
        }
      }
    };

    const setTimer = () => {
      clearTimeout(timer);
      const { isProcessingPending, nextTryAt, getPendingClips } = useClipStore.getState();
      const resting = document.visibilityState === 'hidden' || !navigator.onLine;
      if (isProcessingPending || resting || getPendingClips().length === 0) return;
      const wait = Math.min(nextTryAt - Date.now(), RETRY_WAITS[RETRY_WAITS.length - 1]);
      timer = setTimeout(() => {
        // The wait is over, even if the computer's clock was set back meanwhile. Only then:
        // every change of the store sets this timer again
        if (Date.now() < useClipStore.getState().nextTryAt) useClipStore.setState({ nextTryAt: 0 });
        processAllPendingClips();
      }, Math.max(0, wait));
    };

    const handleOnline = () => {
      // A connection that keeps dropping must not mean a try every time
      const { lastFailAt } = useClipStore.getState();
      useClipStore.setState({ retryStep: 0, nextTryAt: lastFailAt + RETRY_WAITS[0] });
      processAllPendingClips(); // does nothing if it is too early or already sending
    };

    const handleOffline = () => {
      correctLabels();
      setTimer();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', setTimer);
    const unsubscribe = useClipStore.subscribe(setTimer); // new note, or a try has ended

    correctLabels();
    setTimer();

    return () => {
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', setTimer);
    };
  }, [processAllPendingClips]);
}
