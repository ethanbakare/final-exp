import { useEffect, useState } from 'react';

/**
 * AnalyserNode driven by an OscillatorNode + LFO-modulated gain.
 * Output connects ONLY to the analyser — never to ctx.destination —
 * so nothing plays through speakers, but WaveClipper sees real FFT
 * data and animates organically.
 *
 * Phase-bound lifecycle is acceptable per spec §10.12 as long as
 * cleanup is correct on unmount and adjacent steps don't thrash.
 * Steps 2 + 3 keep `enabled` true continuously, so no thrash.
 */
export function useFakeAnalyser(enabled: boolean) {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  useEffect(() => {
    if (!enabled) {
      setAnalyser(null);
      return;
    }
    if (typeof window === 'undefined') return;

    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 220;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 4;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.35;

    const mainGain = ctx.createGain();
    mainGain.gain.value = 0.45;

    const an = ctx.createAnalyser();
    an.fftSize = 256;
    an.smoothingTimeConstant = 0.85;

    lfo.connect(lfoGain);
    lfoGain.connect(mainGain.gain);
    osc.connect(mainGain);
    mainGain.connect(an);

    osc.start();
    lfo.start();

    setAnalyser(an);

    return () => {
      try { osc.stop(); } catch { /* noop */ }
      try { lfo.stop(); } catch { /* noop */ }
      try { osc.disconnect(); } catch { /* noop */ }
      try { lfo.disconnect(); } catch { /* noop */ }
      try { lfoGain.disconnect(); } catch { /* noop */ }
      try { mainGain.disconnect(); } catch { /* noop */ }
      try { an.disconnect(); } catch { /* noop */ }
      void ctx.close();
    };
  }, [enabled]);

  return analyser;
}
