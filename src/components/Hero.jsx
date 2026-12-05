import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE_META } from '../data/portfolioData';
import './Hero.css';

const FIRST_LETTERS = SITE_META.nameFirst.split('');
const LAST_ACCENT_LETTERS = SITE_META.nameLast.split('');

const CODE_VIEWS = [
  {
    id: 'profile',
    label: 'Profile',
    lang: 'C',
    lines: [
      { id: 'p0', tokens: [['code-kw', '#include'], [null, ' '], ['code-str', '<stdio.h>']] },
      { id: 'p1', tokens: [], isBlank: true },
      { id: 'p2', tokens: [['code-kw', 'int'], [null, ' '], ['code-id', 'main'], [null, '() {']] },
      { id: 'p3', tokens: [[null, '    '], ['code-key', 'printf'], [null, '('], ['code-str', '"Keerthana Devan\\n"'], [null, ');']] },
      { id: 'p4', tokens: [[null, '    '], ['code-key', 'printf'], [null, '('], ['code-str', '"B.Tech CSE\\n"'], [null, ');']] },
      { id: 'p5', tokens: [[null, '    '], ['code-key', 'printf'], [null, '('], ['code-str', '"Graduating 2027\\n"'], [null, ');']] },
      { id: 'p6', tokens: [[null, '    '], ['code-key', 'printf'], [null, '('], ['code-str', '"IEEE SB CECTL Vice Chair\\n"'], [null, ');']] },
      { id: 'p7', tokens: [[null, '    '], ['code-kw', 'return'], [null, ' '], ['code-str', '0'], [null, ';']] },
      { id: 'p8', tokens: [[null, '}']] },
    ],
  },
  {
    id: 'soft-skills',
    label: 'Soft Skills',
    lang: 'Python',
    lines: [
      { id: 's0', tokens: [['code-id', 'strengths'], [null, ' '], ['code-op', '='], [null, ' [']] },
      { id: 's1', tokens: [[null, '    '], ['code-str', '"Problem Solving"'], [null, ',']] },
      { id: 's2', tokens: [[null, '    '], ['code-str', '"Adaptability"'], [null, ',']] },
      { id: 's3', tokens: [[null, '    '], ['code-str', '"Team Collaboration"'], [null, ',']] },
      { id: 's4', tokens: [[null, '    '], ['code-str', '"Leadership"'], [null, ',']] },
      { id: 's5', tokens: [[null, '    '], ['code-str', '"Communication"']] },
      { id: 's6', tokens: [[null, ']']] },
      { id: 's7', tokens: [], isBlank: true },
      { id: 's8', tokens: [['code-key', 'print'], [null, '('], ['code-id', 'strengths'], [null, ')']] },
    ],
  },
  {
    id: 'interests',
    label: 'Interests',
    lang: 'Java',
    lines: [
      { id: 'i0', tokens: [['code-kw', 'String[]'], [null, ' '], ['code-id', 'interests'], [null, ' '], ['code-op', '='], [null, ' {']] },
      { id: 'i1', tokens: [[null, '    '], ['code-str', '"Artificial Intelligence"'], [null, ',']] },
      { id: 'i2', tokens: [[null, '    '], ['code-str', '"Web Development"'], [null, ',']] },
      { id: 'i3', tokens: [[null, '    '], ['code-str', '"Software Engineering"'], [null, ',']] },
      { id: 'i4', tokens: [[null, '    '], ['code-str', '"Emerging Technologies"']] },
      { id: 'i5', tokens: [[null, '};']] },
    ],
  },
];

function getLineLength(line) {
  if (line.isBlank) return 0;
  return line.tokens.reduce((sum, [, text]) => sum + text.length, 0);
}

function getLeadingSpaces(line) {
  if (line.isBlank || !line.tokens.length) return 0;
  const first = line.tokens[0][1];
  const match = first.match(/^ +/);
  return match ? match[0].length : 0;
}

function renderTypedTokens(tokens, visibleChars) {
  let remaining = visibleChars;
  return tokens.map(([cls, text], idx) => {
    if (remaining <= 0) return null;
    const slice = text.slice(0, remaining);
    remaining -= slice.length;
    return cls ? (
      <span key={idx} className={cls}>
        {slice}
      </span>
    ) : (
      slice
    );
  });
}

export default function Hero() {
  const [replayKey, setReplayKey] = useState(0);
  const [activeViewIndex, setActiveViewIndex] = useState(0);
  const [displayedViewIndex, setDisplayedViewIndex] = useState(0);
  const [isCodeExiting, setIsCodeExiting] = useState(false);
  const [activeLine, setActiveLine] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return CODE_VIEWS[0].lines.length;
    }
    return -1;
  });
  const [typedChars, setTypedChars] = useState(0);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  const heroRef = useRef(null);
  const timersRef = useRef([]);
  const prevStateRef = useRef({ view: 0, replay: 0 });

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const triggerReplay = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimers();
    setIsCodeExiting(false);
    setActiveViewIndex(0);
    setDisplayedViewIndex(0);
    setReplayKey((prev) => prev + 1);
  }, [clearTimers]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsHeroVisible(visible);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleHomeClick = (e) => {
      const anchor = e.target.closest('a[href="#top"], a[href="/"]');
      if (anchor) {
        triggerReplay();
      }
    };
    document.addEventListener('click', handleHomeClick);
    return () => document.removeEventListener('click', handleHomeClick);
  }, [triggerReplay]);

  const scheduleTyping = useCallback(
    (viewIdx, initialDelay) => {
      const viewLines = CODE_VIEWS[viewIdx].lines;
      let elapsed = initialDelay;
      const charDelay = 20;

      viewLines.forEach((line, idx) => {
        if (line.isBlank) {
          timersRef.current.push(
            setTimeout(() => {
              setActiveLine(idx);
              setTypedChars(0);
            }, elapsed)
          );
          elapsed += 90;
          return;
        }

        const total = getLineLength(line);
        const startChars = getLeadingSpaces(line);

        timersRef.current.push(
          setTimeout(() => {
            setActiveLine(idx);
            setTypedChars(startChars);
          }, elapsed)
        );

        for (let c = startChars + 1; c <= total; c += 1) {
          elapsed += charDelay;
          const nextCount = c;
          timersRef.current.push(
            setTimeout(() => {
              setTypedChars(nextCount);
            }, elapsed)
          );
        }

        elapsed += 70;
      });

      timersRef.current.push(
        setTimeout(() => {
          setActiveLine(viewLines.length);
        }, elapsed + 180)
      );

      timersRef.current.push(
        setTimeout(() => {
          setActiveViewIndex((prev) => (prev + 1) % CODE_VIEWS.length);
        }, elapsed + 2600)
      );
    },
    []
  );

  useEffect(() => {
    clearTimers();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsCodeExiting(false);
      setDisplayedViewIndex(activeViewIndex);
      setActiveLine(CODE_VIEWS[activeViewIndex].lines.length);
      return clearTimers;
    }

    if (!isHeroVisible) {
      return clearTimers;
    }

    const isSameView =
      prevStateRef.current.view === activeViewIndex &&
      prevStateRef.current.replay === replayKey;

    if (isSameView) {
      setIsCodeExiting(false);
      setDisplayedViewIndex(activeViewIndex);
      setActiveLine(-1);
      scheduleTyping(activeViewIndex, 480);
      return clearTimers;
    }

    if (prevStateRef.current.replay !== replayKey) {
      prevStateRef.current = { view: activeViewIndex, replay: replayKey };
      setIsCodeExiting(false);
      setDisplayedViewIndex(activeViewIndex);
      setActiveLine(-1);
      scheduleTyping(activeViewIndex, 480);
      return clearTimers;
    }

    prevStateRef.current = { view: activeViewIndex, replay: replayKey };
    setIsCodeExiting(true);

    timersRef.current.push(
      setTimeout(() => {
        setIsCodeExiting(false);
        setDisplayedViewIndex(activeViewIndex);
        setActiveLine(-1);
        scheduleTyping(activeViewIndex, 280);
      }, 200),
    );

    return clearTimers;
  }, [activeViewIndex, replayKey, isHeroVisible, clearTimers, scheduleTyping]);

  const displayedView = CODE_VIEWS[displayedViewIndex];
  const activeView = CODE_VIEWS[activeViewIndex];

  return (
    <section ref={heroRef} className="hero">
      <div className="container">
        <p className="hero__greeting">Hi, I&rsquo;m</p>
        <h1
          className="hero__title"
          aria-label={`${SITE_META.nameFirst} ${SITE_META.nameLast}.`}
        >
          <span className="hero__title-line hero__title-mask" aria-hidden="true">
            {FIRST_LETTERS.map((char, idx) => (
              <span
                key={`first-${idx}`}
                className="hero__letter"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                {char}
              </span>
            ))}
          </span>

          <span className="hero__title-line hero__title-mask" aria-hidden="true">
            <span className="hero__title-accent">
              {LAST_ACCENT_LETTERS.map((char, idx) => (
                <span
                  key={`last-${idx}`}
                  className="hero__letter"
                  style={{ animationDelay: `${(FIRST_LETTERS.length + idx) * 55}ms` }}
                >
                  {char}
                </span>
              ))}
            </span>
            <span className="hero__title-dot">
              <span
                className="hero__letter"
                style={{
                  animationDelay: `${(FIRST_LETTERS.length + LAST_ACCENT_LETTERS.length) * 55}ms`,
                }}
              >
                .
              </span>
            </span>
          </span>
        </h1>

        <div className="hero__grid">
          <div className="hero__copy">
            <p className="hero__lead">{SITE_META.heroLead}</p>
            <p className="hero__sub">{SITE_META.heroSub}</p>

            <div className="hero__actions">
              <a href="#work" className="pill-btn pill-btn--accent">
                Explore My Work
              </a>
              <a href="#contact" className="pill-btn pill-btn--outline-dark">
                Let&apos;s Connect
              </a>
            </div>
          </div>

          <div className="hero__code-wrap">
            <div
              className="hero__code-card"
              role="group"
              aria-label={`Developer ${activeView.label} snippet`}
            >
              <div className="hero__code-header">
                <div className="hero__code-dots" role="group" aria-label="Code card views">
                  {CODE_VIEWS.map((view, idx) => {
                    const isActive = idx === activeViewIndex;
                    return (
                      <button
                        key={view.id}
                        type="button"
                        aria-pressed={isActive}
                        aria-label={`Show ${view.label} (${view.lang})`}
                        className={`hero__dot ${isActive ? 'hero__dot--active' : ''}`}
                        onClick={(event) => {
                          let nextIndex = idx;
                          if (event.detail > 0) {
                            const dots = Array.from(
                              event.currentTarget.parentElement.querySelectorAll('.hero__dot'),
                            );
                            nextIndex = dots.reduce((nearestIndex, dot, dotIndex) => {
                              const bounds = dot.getBoundingClientRect();
                              const distance = Math.hypot(
                                event.clientX - (bounds.left + bounds.width / 2),
                                event.clientY - (bounds.top + bounds.height / 2),
                              );
                              const nearestBounds = dots[nearestIndex].getBoundingClientRect();
                              const nearestDistance = Math.hypot(
                                event.clientX - (nearestBounds.left + nearestBounds.width / 2),
                                event.clientY - (nearestBounds.top + nearestBounds.height / 2),
                              );
                              return distance < nearestDistance ? dotIndex : nearestIndex;
                            }, 0);
                          }
                          if (nextIndex !== activeViewIndex) {
                            setActiveViewIndex(nextIndex);
                          }
                        }}
                      />
                    );
                  })}
                </div>
                <span key={activeView.lang} className="hero__code-lang">
                  {activeView.lang}
                </span>
              </div>

              <pre
                className={`hero__code-pre ${
                  displayedView.id === 'interests' ? 'hero__code-pre--interests' : ''
                } ${isCodeExiting ? 'hero__code-pre--exiting' : ''}`}
              >
                <code>
                  {displayedView.lines.map((line, idx) => {
                    const isDone = idx < activeLine;
                    const isCurrent = idx === activeLine;
                    const isHidden = idx > activeLine;
                    const lineLen = getLineLength(line);
                    const charsToShow = isDone ? lineLen : isCurrent ? typedChars : 0;

                    return (
                      <span
                        key={`${replayKey}-${displayedView.id}-${line.id}`}
                        className={`code-line-row ${isHidden ? 'code-line-row--hidden' : ''}`}
                      >
                        <span className="code-line-text">
                          {line.isBlank ? '\u00A0' : renderTypedTokens(line.tokens, charsToShow)}
                        </span>
                        {isCurrent && !line.isBlank && (
                          <span className="code-cursor" aria-hidden="true" />
                        )}
                      </span>
                    );
                  })}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
