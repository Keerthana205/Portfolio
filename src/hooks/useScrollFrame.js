import { useEffect, useRef } from 'react';

const subscribers = new Set();
let rafId = null;

function flushFrame() {
  rafId = null;
  subscribers.forEach((cb) => {
    cb();
  });
}

function scheduleFrame() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(flushFrame);
}

/**
 * Subscribes a callback to a single shared passive scroll + resize rAF scheduler.
 * Returns an unsubscribe function.
 */
export function subscribeScrollFrame(callback) {
  if (typeof window === 'undefined') return () => {};

  if (subscribers.size === 0) {
    window.addEventListener('scroll', scheduleFrame, { passive: true });
    window.addEventListener('resize', scheduleFrame, { passive: true });
  }

  subscribers.add(callback);

  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', scheduleFrame);
      window.removeEventListener('resize', scheduleFrame);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };
}

/**
 * React hook wrapper around subscribeScrollFrame.
 */
export function useScrollFrame(callback, enabled = true) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled) return undefined;
    const runner = () => callbackRef.current();
    return subscribeScrollFrame(runner);
  }, [enabled]);
}
