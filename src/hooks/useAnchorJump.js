import { useEffect } from 'react';
import { subscribeScrollFrame } from './useScrollFrame';

const JUMP_CLASS = 'is-jumping';
const IDLE_MS = 150;
const SAFETY_MS = 4000;
const LOAD_SETTLE_MS = 500;

/**
 * Suppresses scroll-reveal transitions during in-page anchor jumps (#about, #work, etc.)
 * and dispatches 'reveal:settle' once scrolling settles so landed elements appear cleanly.
 */
export function useAnchorJump() {
  useEffect(() => {
    let jumping = false;
    let hasScrolled = false;
    let idleTimer = null;
    let safetyTimer = null;
    let raf1 = null;
    let raf2 = null;
    let unsubscribeScroll = null;

    const clearJumpTimers = () => {
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (raf1) {
        cancelAnimationFrame(raf1);
        raf1 = null;
      }
      if (raf2) {
        cancelAnimationFrame(raf2);
        raf2 = null;
      }
    };

    const detachJumpListeners = () => {
      if (unsubscribeScroll) {
        unsubscribeScroll();
        unsubscribeScroll = null;
      }
      window.removeEventListener('wheel', handleManualInput);
      window.removeEventListener('touchstart', handleManualInput);
      window.removeEventListener('keydown', handleManualInput);
    };

    const endJump = () => {
      if (!jumping) return;
      jumping = false;
      hasScrolled = false;
      clearJumpTimers();
      detachJumpListeners();

      window.dispatchEvent(new CustomEvent('reveal:settle'));

      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          document.documentElement.classList.remove(JUMP_CLASS);
        });
      });
    };

    function handleManualInput() {
      endJump();
    }

    const handleScroll = () => {
      if (!jumping) return;
      hasScrolled = true;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (hasScrolled) endJump();
      }, IDLE_MS);
    };

    const startJump = () => {
      clearJumpTimers();
      detachJumpListeners();

      jumping = true;
      hasScrolled = false;
      document.documentElement.classList.add(JUMP_CLASS);

      unsubscribeScroll = subscribeScrollFrame(handleScroll);
      window.addEventListener('wheel', handleManualInput, { passive: true });
      window.addEventListener('touchstart', handleManualInput, { passive: true });
      window.addEventListener('keydown', handleManualInput);
      safetyTimer = setTimeout(endJump, SAFETY_MS);
    };

    const handleDocumentClick = (event) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href === '#top') return;

      startJump();
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });

    let loadSettleTimer = null;
    if (window.location.hash || window.scrollY > 0) {
      loadSettleTimer = setTimeout(() => {
        window.dispatchEvent(new CustomEvent('reveal:settle'));
      }, LOAD_SETTLE_MS);
    }

    return () => {
      document.removeEventListener('click', handleDocumentClick, { capture: true });
      if (loadSettleTimer) clearTimeout(loadSettleTimer);
      clearJumpTimers();
      detachJumpListeners();
      document.documentElement.classList.remove(JUMP_CLASS);
    };
  }, []);
}
