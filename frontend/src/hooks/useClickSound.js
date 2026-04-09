import { useCallback, useRef } from 'react';

/**
 * Optional subtle click sound using Web Audio API (no asset needed).
 * Returns a function to call on button/link click for feedback.
 * Respects reduced-motion / user preference if we add that check.
 */
function useClickSound(enabled = true) {
  const ctxRef = useRef(null);

  const play = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;
    try {
      if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.05);
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } catch (_) {}
  }, [enabled]);

  return play;
}

export default useClickSound;
