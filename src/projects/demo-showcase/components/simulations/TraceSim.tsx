/**
 * Embeddable Trace simulation for the demo showcase.
 * Auto-loops: idle → recording → processing → results → clear → restart.
 * Uses the real AnimatedTextBox + TRNavbarV2 with simulateAudio prop.
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatedTextBox } from '@/projects/trace/components/ui/tracefinance-animated';
import { TRNavbarV2 } from '@/projects/trace/components/ui/tracenavbar-v2';
import type { ProcessingState } from '@/projects/trace/components/ui/traceIcons';

// ─── Mock Data ──────────────────────────────────────────────
const MOCK_ENTRIES = [
  {
    date: '13th Apr',
    dateOriginal: '2026-04-13',
    total: '17.47',
    merchants: [
      {
        merchantName: 'Tesco',
        merchantTotal: '8.47',
        items: [
          { quantity: '1x', itemName: 'Sourdough loaf', netPrice: '2.50' },
          { quantity: '2x', itemName: 'Oat milk', netPrice: '3.98' },
          { quantity: '1x', itemName: 'Greek yoghurt', netPrice: '1.99' },
        ],
      },
      {
        merchantName: 'Costa',
        merchantTotal: '9.00',
        items: [
          { quantity: '1x', itemName: 'Flat white', netPrice: '3.50' },
          { quantity: '1x', itemName: 'Croissant', netPrice: '2.50' },
          { quantity: '1x', itemName: 'Orange juice', netPrice: '3.00' },
        ],
      },
    ],
  },
];

// ─── Timing (ms) ─────────────────────────────────────────────
const PHASE_IDLE       = 1500;
const PHASE_RECORDING  = 3000;
const PHASE_PROCESSING = 2500;
const PHASE_RESULTS    = 5000;

// Bar fills exactly over one loop cycle — no separate pause phase,
// so the bar hits 100% exactly when the screen resets to idle.
export const TRACE_SIM_DURATION = PHASE_IDLE + PHASE_RECORDING + PHASE_PROCESSING + PHASE_RESULTS;

type SimState = 'idle' | 'recording' | 'processing_audio' | 'results';

interface TraceSimProps {
  onLoopRestart?: () => void;
  /** Shows the loop's result, standing still, for a page whose reader wants no motion. */
  still?: boolean;
}

export const TraceSim: React.FC<TraceSimProps> = ({ onLoopRestart, still = false }) => {
  const [simState, setSimState] = useState<SimState>(still ? 'results' : 'idle');
  const [days, setDays] = useState<typeof MOCK_ENTRIES>(still ? MOCK_ENTRIES : []);
  const [grandTotal, setGrandTotal] = useState(still ? '17.47' : '0.00');
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];
  }, []);

  const startLoop = useCallback(() => {
    clearTimers();
    setSimState('idle');
    setDays([]);
    setGrandTotal('0.00');

    const at = (delay: number, fn: () => void) => {
      timerRefs.current.push(setTimeout(fn, delay));
    };

    at(PHASE_IDLE, () => setSimState('recording'));
    at(PHASE_IDLE + PHASE_RECORDING, () => setSimState('processing_audio'));
    at(PHASE_IDLE + PHASE_RECORDING + PHASE_PROCESSING, () => {
      setSimState('results');
      setDays(MOCK_ENTRIES);
      setGrandTotal('17.47');
    });
    at(PHASE_IDLE + PHASE_RECORDING + PHASE_PROCESSING + PHASE_RESULTS, () => {
      onLoopRestart?.();
      startLoop();
    });
  }, [clearTimers, onLoopRestart]);

  useEffect(() => {
    if (still) return;
    startLoop();
    return () => clearTimers();
  }, [startLoop, clearTimers, still]);

  const navbarState: 'idle' | 'recording' | 'processing_audio' | 'processing_image' =
    simState === 'results' ? 'idle' : simState;

  const processingState: ProcessingState =
    simState === 'processing_audio' ? 'audio' : 'idle';

  return (
    <div className="trace-sim-embed">
      <AnimatedTextBox
        days={days}
        grandTotal={grandTotal}
        processingState={processingState}
        navbar={
          <TRNavbarV2
            state={navbarState}
            simulateAudio
            onUploadClick={() => {}}
            onSpeakClick={() => {}}
            onCloseClick={() => {}}
            onSendAudioClick={() => {}}
          />
        }
      />

      <style jsx>{`
        .trace-sim-embed {
          width: 100%;
          max-width: 400px;
          margin: 0 auto;
          display: flex;
          justify-content: center;
        }
        /* Reduce the TextBox height so it fits in the showcase slot
           without clipping. The native height is 500px + navbar;
           shrinking by ~80px keeps everything visible on desktop.
           Mobile reduces further — see the @media block below. */
        .trace-sim-embed :global(.text-box) {
          height: calc(var(--trace-textbox-height) - 80px) !important;
        }
        .trace-sim-embed :global(.text-box--with-navbar) {
          height: calc(var(--trace-textbox-height) - 80px + var(--trace-button-height) + 20px) !important;
        }
        @media (max-width: 768px) {
          .trace-sim-embed {
            max-width: 100%;
          }
          /* width: 100% lets the text-box shrink to fit when the
             showcase slot is narrower than the cap below (very small
             viewports — prevents overflow / horizontal scroll).
             max-width caps the fill so the sim doesn't stretch wider
             than the inline demo at toggle.
             VALUE EXPLAINED: the demo card visual width on mobile is
             360 × 0.8 = 288 (demo's natural product CSS × the .layer-demo
             scale at mobile). For the sim VISUAL width to match, we need
             sim_css × 0.9 = 288 ⇒ sim_css = 320. So 320px is the right
             cap given the different scale factors on .layer-sim vs
             .layer-demo (see /pages/demo-showcase/index.tsx:464-470).
             If those scale factors ever change, recompute this. */
          .trace-sim-embed :global(.text-box),
          .trace-sim-embed :global(.text-box--with-navbar) {
            width: 100% !important;
            max-width: 320px !important;
          }
          /* Mobile-specific extra height reduction. The showcase chrome
             above (project-pill / mic banner) and below (progress bar +
             Try Demo button) stacks more aggressively on mobile and
             eats vertical room out of the sim slot. Sim narrative is
             auto-loop only — total + nav + body still need to be
             visible, but the trailing scroll padding doesn't. Drop an
             additional 80px (total -160px from native) to free that
             space. Standalone /trace and TraceDemo are unaffected. */
          .trace-sim-embed :global(.text-box) {
            height: calc(var(--trace-textbox-height) - 160px) !important;
          }
          .trace-sim-embed :global(.text-box--with-navbar) {
            height: calc(var(--trace-textbox-height) - 160px + var(--trace-button-height) + 20px) !important;
          }
        }
      `}</style>
    </div>
  );
};
