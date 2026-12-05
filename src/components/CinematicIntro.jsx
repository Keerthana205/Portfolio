import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import './CinematicIntro.css';

const TOTAL_SQUARES = 9;

export default function CinematicIntro({ onComplete, onExitStart }) {
  const [filledCount, setFilledCount] = useState(0);
  const [showSkip, setShowSkip] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const timersRef = useRef([]);
  const animationRef = useRef(null);
  const exitingRef = useRef(false);
  const completedRef = useRef(false);
  const prevOverflowRef = useRef({ html: '', body: '' });
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onExitStartRef = useRef(onExitStart);
  onExitStartRef.current = onExitStart;

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    document.documentElement.classList.remove('intro-active', 'intro-flying', 'intro-landing');
    document.documentElement.style.overflow = prevOverflowRef.current.html;
    document.body.style.overflow = prevOverflowRef.current.body;
    setIsDone(true);
    onCompleteRef.current?.();
  }, []);

  const handleSkip = useCallback(() => {
    if (exitingRef.current || completedRef.current) return;
    exitingRef.current = true;
    clearAllTimers();
    onExitStartRef.current?.();
    setIsExiting(true);
    timersRef.current.push(setTimeout(finishIntro, 600));
  }, [clearAllTimers, finishIntro]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      completedRef.current = true;
      onCompleteRef.current?.();
      setIsDone(true);
      return undefined;
    }

    let effectActive = true;
    exitingRef.current = false;
    completedRef.current = false;
    document.documentElement.classList.add('intro-active');

    prevOverflowRef.current = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const startNormalExit = () => {
      if (exitingRef.current || completedRef.current) return;
      exitingRef.current = true;
      onExitStartRef.current?.();

      const source = document.querySelector('.intro-logo-stack');
      const target = document.querySelector('.navbar__logo-img');
      const sourceRect = source?.getBoundingClientRect();
      const targetRect = target?.getBoundingClientRect();
      const canFly =
        source &&
        target &&
        sourceRect.width > 0 &&
        sourceRect.height > 0 &&
        targetRect.width > 0 &&
        targetRect.top >= 0 &&
        targetRect.bottom <= window.innerHeight;

      if (!canFly) {
        setIsExiting(true);
        timersRef.current.push(setTimeout(finishIntro, 600));
        return;
      }

      const scale = (targetRect.width * 0.501) / (sourceRect.width * 0.501);
      const sourceCenterX = (0.255 + 0.501 / 2) * sourceRect.width;
      const sourceCenterY = (0.213 + 0.523 / 2) * sourceRect.height;
      const targetCenterX = (0.255 + 0.501 / 2) * targetRect.width;
      const targetCenterY = (0.213 + 0.523 / 2) * targetRect.height;
      const translateX = targetRect.left + targetCenterX - (sourceRect.left + scale * sourceCenterX);
      const translateY = targetRect.top + targetCenterY - (sourceRect.top + scale * sourceCenterY);

      try {
        animationRef.current = source.animate(
          [
            { transform: 'translate3d(0px, 0px, 0px) scale(1)', transformOrigin: 'top left' },
            {
              transform: `translate3d(${translateX}px, ${translateY}px, 0px) scale(${scale})`,
              transformOrigin: 'top left',
            },
          ],
          {
            duration: 820,
            easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
            fill: 'forwards',
          },
        );
      } catch {
        setIsExiting(true);
        timersRef.current.push(setTimeout(finishIntro, 600));
        return;
      }

      document.documentElement.classList.add('intro-flying');
      setIsFlying(true);
      setIsExiting(true);

      const flyAnimation = animationRef.current;
      let landingStarted = false;
      let fallbackTimer;
      const startLanding = () => {
        if (
          !effectActive ||
          landingStarted ||
          completedRef.current ||
          animationRef.current !== flyAnimation ||
          flyAnimation.playState === 'idle'
        ) {
          return;
        }

        landingStarted = true;
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          timersRef.current = timersRef.current.filter((timer) => timer !== fallbackTimer);
        }
        document.documentElement.classList.remove('intro-active', 'intro-flying');
        document.documentElement.classList.add('intro-landing');
        timersRef.current.push(setTimeout(finishIntro, 180));
      };

      try {
        flyAnimation.finished.then(startLanding).catch(() => {});
      } catch {
        // The fallback timer completes the fly if the finished promise is unavailable.
      }

      fallbackTimer = setTimeout(() => {
        if (
          !effectActive ||
          completedRef.current ||
          animationRef.current !== flyAnimation ||
          flyAnimation.playState === 'idle'
        ) {
          return;
        }

        if (flyAnimation.playState !== 'finished') {
          try {
            flyAnimation.finish();
          } catch {
            return;
          }
        }
        startLanding();
      }, 850);
      timersRef.current.push(fallbackTimer);
    };

    timersRef.current = [
      setTimeout(() => setFilledCount(1), 230),
      setTimeout(() => setFilledCount(2), 500),
      setTimeout(() => setFilledCount(3), 770),
      setTimeout(() => setFilledCount(4), 1040),
      setTimeout(() => setFilledCount(5), 1310),
      setTimeout(() => setShowSkip(true), 450),
      setTimeout(() => setFilledCount(6), 1580),
      setTimeout(() => setFilledCount(7), 1850),
      setTimeout(() => setFilledCount(8), 2120),
      setTimeout(() => setFilledCount(9), 2390),
      setTimeout(startNormalExit, 2700),
    ];

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      } else if (e.key === 'Enter') {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault();
          handleSkip();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      effectActive = false;
      window.removeEventListener('keydown', onKeyDown);
      clearAllTimers();
      animationRef.current?.cancel();
      animationRef.current = null;
      document.documentElement.classList.remove('intro-active', 'intro-flying', 'intro-landing');
      document.documentElement.style.overflow = prevOverflowRef.current.html;
      document.body.style.overflow = prevOverflowRef.current.body;
    };
  }, [clearAllTimers, finishIntro, handleSkip]);

  if (isDone) return null;

  const showK = filledCount >= 2;
  const showD = filledCount >= 4;
  const showSwoosh = filledCount >= 6;
  const showStar = filledCount >= 8;

  return (
    <>
      <div
        className={`intro-overlay ${isFlying ? 'intro-overlay--flying' : ''} ${
          isExiting && !isFlying ? 'intro-overlay--exit' : ''
        }`}
        role="presentation"
        aria-hidden="true"
      >
        <div className={`intro-stage ${isExiting && !isFlying ? 'intro-stage--exit' : ''}`}>
          <div className="intro-logo-stack">
            <img
              src="/intro/k.png?v=8"
              alt=""
              className={`intro-layer intro-layer--k ${showK ? 'intro-layer--visible' : ''}`}
            />
            <img
              src="/intro/d.png?v=9"
              alt=""
              className={`intro-layer intro-layer--d ${showD ? 'intro-layer--visible' : ''}`}
            />
            <img
              src="/intro/swoosh.png?v=8"
              alt=""
              className={`intro-layer intro-layer--swoosh ${
                showSwoosh ? 'intro-layer--swoosh-visible' : ''
              }`}
            />
            <img
              src="/intro/star.png?v=7"
              alt=""
              className={`intro-layer intro-layer--star ${
                showStar ? 'intro-layer--star-visible' : ''
              }`}
            />
          </div>

          <div className="intro-loader" aria-hidden="true">
            <div className="intro-bars">
              {Array.from({ length: TOTAL_SQUARES }).map((_, index) => {
                const isFilled = index < filledCount;
                return (
                  <span
                    key={index}
                    className={`intro-bar ${isFilled ? 'intro-bar--filled' : ''}`}
                  />
                );
              })}
            </div>
            <span className="intro-loading-text">LOADING...</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Skip intro"
        className={`intro-skip ${showSkip && !isExiting ? 'intro-skip--visible' : ''} ${
          isExiting ? 'intro-skip--exit' : ''
        }`}
        onClick={handleSkip}
      >
        <span className="intro-skip__label">Skip</span>
        <ArrowRight size={16} strokeWidth={1.8} className="intro-skip__arrow" aria-hidden="true" />
      </button>
    </>
  );
}
