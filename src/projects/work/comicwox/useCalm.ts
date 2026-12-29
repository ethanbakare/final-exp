import { useEffect, useState } from 'react';

/** True when the visitor asked their device for less movement. */
export function useCalm(): boolean {
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  return calm;
}
