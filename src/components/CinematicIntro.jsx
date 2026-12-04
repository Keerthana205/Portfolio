import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import './CinematicIntro.css';

const TOTAL_SQUARES = 9;

export default function CinematicIntro({ onComplete }) {
  const [filledCount, setFilledCount] = useState(0);
  const [showSkip, setShowSkip] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const timersRef = useRef([]);
  const exitingRef = useRef(false);
  const completedRef = useRef(false);
  const prevOverflowRef = useRef({ html: '', body: '' });
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    document.documentElement.style.overflow = prevOverflowRef.current.html;
    document.body.style.overflow = prevOverflowRef.current.body;
    setIsDone(true);
    onCompleteRef.current?.();
  }, []);

  const handleSkip = useCallback(() => {
    if (exitingRef.current || completedRef.current) return;
    exitingRef.current = true;
    clearAllTimers();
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

    exitingRef.current = false;
    completedRef.current = false;

    prevOverflowRef.current = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    timersRef.current = [
      setTimeout(() => setFilledCount(1), 260),
      setTimeout(() => setFilledCount(2), 560),
      setTimeout(() => setFilledCount(3), 860),
      setTimeout(() => setFilledCount(4), 1160),
      setTimeout(() => setFilledCount(5), 1460),
      setTimeout(() => setShowSkip(true), 1500),
      setTimeout(() => setFilledCount(6), 1760),
      setTimeout(() => setFilledCount(7), 2060),
      setTimeout(() => setFilledCount(8), 2360),
      setTimeout(() => setFilledCount(9), 2660),
      setTimeout(() => {
        exitingRef.current = true;
        setIsExiting(true);
      }, 3080),
      setTimeout(finishIntro, 3680),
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
      window.removeEventListener('keydown', onKeyDown);
      clearAllTimers();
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
        className={`intro-overlay ${isExiting ? 'intro-overlay--exit' : ''}`}
        role="presentation"
        aria-hidden="true"
      >
        <div className={`intro-stage ${isExiting ? 'intro-stage--exit' : ''}`}>
          <div className="intro-logo-stack">
            <img
              src="/intro/k.png?v=7"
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
