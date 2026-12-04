import { useEffect, useRef, useState } from 'react';
import { SKILL_CATEGORIES, SKILLS } from '../data/portfolioData';
import { useRevealItems, useRevealOnScroll, revealDelay } from '../hooks/useRevealOnScroll';
import './Skills.css';

const HEADING_TEXT = 'What I Work With';
const PART1_END = 7; // "What I "
const PART2_END = 11; // "Work"

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [displayedCategory, setDisplayedCategory] = useState('All');
  const [hasFiltered, setHasFiltered] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [typedCount, setTypedCount] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return HEADING_TEXT.length;
    }
    return 0;
  });
  const [showCursor, setShowCursor] = useState(false);
  const [cursorFading, setCursorFading] = useState(false);
  const timerRef = useRef(null);
  const sectionRef = useRef(null);
  const wasIntersectingRef = useRef(false);
  const [subRef, subVisible] = useRevealOnScroll(0);
  const [filtersRef, filtersVisible] = useRevealOnScroll(0);
  const [pillRefs, pillVisible, pillDelays] = useRevealItems(SKILLS.length, 0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedCount(HEADING_TEXT.length);
      setShowCursor(false);
      return undefined;
    }

    const el = sectionRef.current;
    if (!el) return undefined;

    let typeInterval = null;
    let fadeTimer = null;
    let removeTimer = null;
    let hasShown = false;

    const clearTypingTimers = () => {
      if (typeInterval) {
        clearInterval(typeInterval);
        typeInterval = null;
      }
      if (fadeTimer) {
        clearTimeout(fadeTimer);
        fadeTimer = null;
      }
      if (removeTimer) {
        clearTimeout(removeTimer);
        removeTimer = null;
      }
    };

    const showFullInstantly = () => {
      hasShown = true;
      wasIntersectingRef.current = true;
      clearTypingTimers();
      setTypedCount(HEADING_TEXT.length);
      setShowCursor(false);
      setCursorFading(false);
      observer.disconnect();
    };

    const startTyping = () => {
      hasShown = true;
      wasIntersectingRef.current = true;
      clearTypingTimers();
      setTypedCount(0);
      setShowCursor(true);
      setCursorFading(false);

      let count = 0;
      typeInterval = setInterval(() => {
        count += 1;
        setTypedCount(count);
        if (count >= HEADING_TEXT.length) {
          clearInterval(typeInterval);
          typeInterval = null;
          fadeTimer = setTimeout(() => {
            setCursorFading(true);
            removeTimer = setTimeout(() => {
              setShowCursor(false);
            }, 300);
          }, 350);
        }
      }, 72);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some((entry) => entry.isIntersecting);
        if (!isIntersecting || hasShown) return;

        if (document.documentElement.classList.contains('is-jumping')) {
          showFullInstantly();
        } else {
          observer.disconnect();
          startTyping();
        }
        // Type once per page load; re-adding the (!isIntersecting) reset branch brings back replay.
      },
      { threshold: 0.15 },
    );

    observer.observe(el);

    const handleSettle = () => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        if (!hasShown || typeInterval || fadeTimer || removeTimer) {
          showFullInstantly();
        }
      }
    };
    window.addEventListener('reveal:settle', handleSettle);

    return () => {
      wasIntersectingRef.current = false;
      window.removeEventListener('reveal:settle', handleSettle);
      observer.disconnect();
      clearTypingTimers();
    };
  }, []);

  const handleCategorySelect = (category) => {
    if (category === selectedCategory) return;

    setHasFiltered(true);
    setSelectedCategory(category);
    if (timerRef.current) clearTimeout(timerRef.current);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedCategory(category);
      setPhase('idle');
      return;
    }

    setPhase('exiting');
    timerRef.current = setTimeout(() => {
      setDisplayedCategory(category);
      setPhase('entering');

      timerRef.current = setTimeout(() => {
        setPhase('idle');
      }, 360);
    }, 160);
  };

  const visibleSkills =
    displayedCategory === 'All'
      ? SKILLS
      : SKILLS.filter((skill) => skill.category === displayedCategory);

  const typedPart1 = HEADING_TEXT.slice(0, Math.min(typedCount, PART1_END));
  const typedPart2 =
    typedCount > PART1_END ? HEADING_TEXT.slice(PART1_END, Math.min(typedCount, PART2_END)) : '';
  const typedPart3 = typedCount > PART2_END ? HEADING_TEXT.slice(PART2_END, typedCount) : '';

  return (
    <section id="skills" ref={sectionRef} className="skills">
      <div className="container">
        <span className="eyebrow skills__eyebrow">SKILLS</span>
        <h2 className="skills__heading" aria-label={HEADING_TEXT}>
          <span className="skills__heading-ghost" aria-hidden="true">
            What I <span className="skills__heading-highlight">Work</span> With
          </span>
          <span className="skills__heading-typed" aria-hidden="true">
            {typedPart1}
            {typedPart2 && <span className="skills__heading-highlight">{typedPart2}</span>}
            {typedPart3}
            {showCursor && (
              <span
                className={`skills__heading-cursor ${
                  cursorFading ? 'skills__heading-cursor--done' : ''
                }`}
              />
            )}
          </span>
        </h2>
        <p ref={subRef} className={`skills__sub reveal ${subVisible ? 'reveal--visible' : ''}`}>
          The technologies I use to bring ideas to life.
        </p>

        <div
          ref={filtersRef}
          className="skills__filters"
          role="group"
          aria-label="Filter skills by category"
        >
          {SKILL_CATEGORIES.map((category, idx) => {
            const isActive = category === selectedCategory;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                style={{ '--reveal-delay': revealDelay(idx) }}
                className={`skills__filter-pill reveal ${filtersVisible ? 'reveal--visible' : ''} ${
                  isActive ? 'skills__filter-pill--active' : ''
                }`}
                onClick={() => handleCategorySelect(category)}
              >
                {category}
              </button>
            );
          })}
        </div>

        <ul className="skills__list" role="list" aria-label="Skills">
          {visibleSkills.map((skill, idx) => {
            const isVisible = hasFiltered || pillVisible[idx];
            return (
              <li
                key={`${displayedCategory}-${skill.name}`}
                ref={!hasFiltered ? pillRefs[idx] : undefined}
                className={`skills__pill reveal ${isVisible ? 'reveal--visible' : ''} ${
                  phase === 'exiting'
                    ? 'skills__pill--exit'
                    : phase === 'entering'
                      ? 'skills__pill--enter'
                      : ''
                }`}
                style={
                  phase === 'entering'
                    ? { animationDelay: `${idx * 24}ms` }
                    : !hasFiltered
                      ? { '--reveal-delay': pillDelays[idx] }
                      : undefined
                }
              >
                <span className="skills__pill-hash" aria-hidden="true">#</span>
                <span>{skill.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
