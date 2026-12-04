import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { subscribeScrollFrame } from './useScrollFrame';

export function revealDelay(index, step = 110, cap = 550) {
  return `${Math.min(index * step, cap)}ms`;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Observes a single element and reveals it once when entering from below.
 * Listens for 'reveal:settle' (after anchor jumps / hash loads) and checks page bottom.
 * Note: Re-adding `else if (entry.boundingClientRect.top >= window.innerHeight) setIsVisible(false)`
 * inside the IntersectionObserver callback brings back scroll-up replay.
 */
export function useRevealOnScroll(threshold = 0, externalRef = null, options = {}) {
  const { rootMarginBottom = '-22%', revealWhenIdle = false } = options;
  const internalRef = useRef(null);
  const ref = externalRef || internalRef;

  const [isVisible, setIsVisible] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setIsVisible(true);
      return undefined;
    }

    const el = ref.current;
    if (!el) return undefined;

    const resolvedBottom =
      typeof rootMarginBottom === 'function' ? rootMarginBottom() : rootMarginBottom;

    let observer = null;
    let rafId2 = null;
    let idleTimer = null;
    let settled = false;

    const revealOnce = () => {
      if (settled) return;
      settled = true;
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      setIsVisible(true);
      if (observer) observer.disconnect();
    };

    const settleIfInView = () => {
      if (settled) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        revealOnce();
      }
    };

    const rafId1 = requestAnimationFrame(() => {
      rafId2 = requestAnimationFrame(() => {
        if (settled) return;
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                revealOnce();
                break;
              }
            }
          },
          {
            threshold,
            rootMargin: `0px 0px ${resolvedBottom} 0px`,
          },
        );
        observer.observe(el);
      });
    });

    const handleSettle = () => {
      settleIfInView();
    };
    window.addEventListener('reveal:settle', handleSettle);

    const onScrollFrame = () => {
      if (settled) return;
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      ) {
        settleIfInView();
        return;
      }

      if (revealWhenIdle) {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          if (settled) return;
          const rect = el.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight * 0.9) {
            revealOnce();
          }
        }, 200);
      }
    };
    const unsubscribeScroll = subscribeScrollFrame(onScrollFrame);

    return () => {
      cancelAnimationFrame(rafId1);
      if (rafId2) cancelAnimationFrame(rafId2);
      if (idleTimer) clearTimeout(idleTimer);
      window.removeEventListener('reveal:settle', handleSettle);
      if (observer) observer.disconnect();
      unsubscribeScroll();
    };
  }, [ref, threshold, rootMarginBottom, revealWhenIdle]);

  return [ref, isVisible];
}

/**
 * Observes each item in a list individually with one IntersectionObserver (reveal-once),
 * staggering only items that intersect in the same batch (110ms step, 550ms cap).
 * Note: Re-adding a reset branch for `entry.boundingClientRect.top >= window.innerHeight`
 * brings back scroll-up replay.
 */
export function useRevealItems(count, threshold = 0) {
  const elementsRef = useRef([]);
  const [state, setState] = useState(() => {
    const reduced = prefersReducedMotion();
    return {
      visible: Array.from({ length: count }, () => reduced),
      delays: Array.from({ length: count }, () => '0ms'),
    };
  });

  const setItemRef = useCallback((index) => {
    return (el) => {
      elementsRef.current[index] = el;
    };
  }, []);

  const refCallbacks = useMemo(
    () => Array.from({ length: count }, (_, i) => setItemRef(i)),
    [count, setItemRef],
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setState({
        visible: Array.from({ length: count }, () => true),
        delays: Array.from({ length: count }, () => '0ms'),
      });
      return undefined;
    }

    let observer = null;
    let rafId2 = null;
    const revealed = new Set();

    const revealIndicesBatch = (indices) => {
      if (indices.length === 0) return;
      indices.sort((a, b) => a - b);

      const newlyRevealed = [];
      for (const idx of indices) {
        if (!revealed.has(idx)) {
          revealed.add(idx);
          newlyRevealed.push(idx);
          const el = elementsRef.current[idx];
          if (observer && el) observer.unobserve(el);
        }
      }

      if (newlyRevealed.length === 0) return;

      if (revealed.size >= count && observer) {
        observer.disconnect();
      }

      setState((prev) => {
        const nextVisible = prev.visible.slice();
        const nextDelays = prev.delays.slice();
        newlyRevealed.forEach((idx, batchPos) => {
          nextVisible[idx] = true;
          nextDelays[idx] = revealDelay(batchPos);
        });
        return { visible: nextVisible, delays: nextDelays };
      });
    };

    const settleInView = () => {
      if (revealed.size >= count) return;
      const inView = [];
      for (let i = 0; i < count; i += 1) {
        if (revealed.has(i)) continue;
        const el = elementsRef.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          inView.push(i);
        }
      }
      revealIndicesBatch(inView);
    };

    const rafId1 = requestAnimationFrame(() => {
      rafId2 = requestAnimationFrame(() => {
        observer = new IntersectionObserver(
          (entries) => {
            const entering = [];
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const idx = elementsRef.current.indexOf(entry.target);
              if (idx !== -1) entering.push(idx);
            }
            revealIndicesBatch(entering);
          },
          {
            threshold,
            rootMargin: '0px 0px -22% 0px',
          },
        );

        for (let i = 0; i < count; i += 1) {
          if (revealed.has(i)) continue;
          const el = elementsRef.current[i];
          if (el) observer.observe(el);
        }
      });
    });

    window.addEventListener('reveal:settle', settleInView);

    const checkBottom = () => {
      if (revealed.size >= count) return;
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      ) {
        settleInView();
      }
    };
    const unsubscribeScroll = subscribeScrollFrame(checkBottom);

    return () => {
      cancelAnimationFrame(rafId1);
      if (rafId2) cancelAnimationFrame(rafId2);
      window.removeEventListener('reveal:settle', settleInView);
      if (observer) observer.disconnect();
      unsubscribeScroll();
    };
  }, [count, threshold]);

  return [refCallbacks, state.visible, state.delays];
}
