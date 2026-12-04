import { useEffect, useRef, useState } from 'react';
import { ABOUT_TABS } from '../data/portfolioData';
import { useRevealOnScroll, revealDelay } from '../hooks/useRevealOnScroll';
import { subscribeScrollFrame } from '../hooks/useScrollFrame';
import './About.css';

const ABOUT_REVEAL_OPTIONS = {
  rootMarginBottom: () => (window.matchMedia('(min-width: 769px)').matches ? '-50%' : '-22%'),
  revealWhenIdle: true,
};

export default function About() {
  const [leftRef, leftVisible] = useRevealOnScroll(0, null, ABOUT_REVEAL_OPTIONS);
  const [tabsRef, tabsVisible] = useRevealOnScroll(0, null, ABOUT_REVEAL_OPTIONS);
  const [panelStackRef, panelStackVisible] = useRevealOnScroll(0, null, ABOUT_REVEAL_OPTIONS);
  const [activeTabId, setActiveTabId] = useState(ABOUT_TABS[0].id);
  const [exitingTabId, setExitingTabId] = useState(null);
  const [direction, setDirection] = useState(1);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [maxVisitedNode, setMaxVisitedNode] = useState(-1);
  const [activeNodeIndex, setActiveNodeIndex] = useState(-1);
  const [lineProgress, setLineProgress] = useState(0);
  const timerRef = useRef(null);
  const timelineRef = useRef(null);
  const timelineItemRefs = useRef([]);
  const tabRefs = useRef({});

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (activeTabId !== 'education') {
      setMaxVisitedNode(-1);
      setActiveNodeIndex(-1);
      setLineProgress(0);
      return undefined;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const educationTab = ABOUT_TABS.find((t) => t.id === 'education');
    const totalNodes = educationTab?.timeline?.length ?? 0;

    if (reducedMotion) {
      setMaxVisitedNode(totalNodes - 1);
      setActiveNodeIndex(0);
      setLineProgress(1);
      return undefined;
    }

    const updateTimeline = () => {
      const items = timelineItemRefs.current.filter(Boolean);
      if (!items.length) return;

      const vh = window.innerHeight;
      const enterThreshold = vh * 0.88;
      const focusY = vh * 0.52;

      let highestEntered = -1;
      let closestIdx = -1;
      let closestDist = Infinity;

      items.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= enterThreshold && rect.bottom >= 0) {
          highestEntered = Math.max(highestEntered, idx);
        } else if (rect.top < 0) {
          highestEntered = Math.max(highestEntered, idx);
        }

        if (rect.top <= enterThreshold) {
          const nodeY = rect.top + 11;
          const dist = Math.abs(nodeY - focusY);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        }
      });

      if (highestEntered >= 0) {
        setMaxVisitedNode((prev) => (highestEntered > prev ? highestEntered : prev));
      }
      if (closestIdx >= 0) {
        setActiveNodeIndex((prev) => (prev === closestIdx ? prev : closestIdx));
      }

      if (items.length > 1) {
        const firstRect = items[0].getBoundingClientRect();
        const lastRect = items[items.length - 1].getBoundingClientRect();
        const firstNodeY = firstRect.top + 11;
        const lastNodeY = lastRect.top + 11;
        const span = Math.max(1, lastNodeY - firstNodeY);
        const rawProgress = (enterThreshold - firstNodeY) / span;
        const clamped = Math.max(0, Math.min(1, rawProgress));
        setLineProgress((prev) => (clamped > prev ? clamped : prev));
      }
    };

    const initTimer = setTimeout(() => {
      requestAnimationFrame(updateTimeline);
    }, 60);

    const unsubscribe = subscribeScrollFrame(updateTimeline);

    return () => {
      clearTimeout(initTimer);
      unsubscribe();
    };
  }, [activeTabId]);

  const handleTabChange = (nextId) => {
    if (nextId === activeTabId) return;

    const currentIndex = ABOUT_TABS.findIndex((t) => t.id === activeTabId);
    const nextIndex = ABOUT_TABS.findIndex((t) => t.id === nextId);
    const nextDirection = nextId === 'story' || nextIndex > currentIndex ? 1 : -1;

    if (timerRef.current) clearTimeout(timerRef.current);

    setHasInteracted(true);
    setDirection(nextDirection);
    setExitingTabId(activeTabId);
    setActiveTabId(nextId);

    timerRef.current = setTimeout(() => {
      setExitingTabId(null);
    }, 300);
  };

  const handleTabKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % ABOUT_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + ABOUT_TABS.length) % ABOUT_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = ABOUT_TABS.length - 1;
    }

    if (nextIndex === null) return;
    e.preventDefault();
    const nextTab = ABOUT_TABS[nextIndex];
    handleTabChange(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  return (
    <section id="about" className="about">
      <div className="container about__grid">
        <div
          ref={leftRef}
          className={`about__left reveal ${leftVisible ? 'reveal--visible' : ''}`}
        >
          <span className="eyebrow">ABOUT</span>
          <h2 className="about__heading">
            A closer look{' '}
            <span className="about__heading-accent">beyond the code.</span>
          </h2>
          <p className="about__sub">
            Explore the tabs to learn more about my background, education, and experiences.
          </p>
        </div>

        <div className="about__right">
          <div
            ref={tabsRef}
            className={`about__tabs reveal ${tabsVisible ? 'reveal--visible' : ''}`}
            style={{ '--reveal-delay': revealDelay(1) }}
            role="tablist"
            aria-label="About sections"
          >
            {ABOUT_TABS.map((tab, index) => {
              const isActive = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`about-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`about-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  className={`about__tab ${isActive ? 'about__tab--active' : ''}`}
                  onClick={() => handleTabChange(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            ref={panelStackRef}
            className={`about__tabpanel-stack reveal ${panelStackVisible ? 'reveal--visible' : ''}`}
            style={{ '--reveal-delay': revealDelay(2) }}
          >
            {ABOUT_TABS.map((tab) => {
              const isActive = tab.id === activeTabId;
              const isExiting = tab.id === exitingTabId;

              let stateClass = 'about__card--inactive';
              if (isActive) {
                stateClass = hasInteracted
                  ? direction === 1
                    ? 'about__card--enter-right'
                    : 'about__card--enter-left'
                  : '';
              } else if (isExiting) {
                stateClass =
                  direction === 1 ? 'about__card--exit-left' : 'about__card--exit-right';
              }

              return (
                <div
                  key={tab.id}
                  id={`about-panel-${tab.id}`}
                  className={`about__card ${stateClass}`}
                  role="tabpanel"
                  aria-labelledby={`about-tab-${tab.id}`}
                  inert={!isActive}
                >
                  <span className="eyebrow about__card-eyebrow">{tab.eyebrow}</span>
                  {tab.timeline ? (
                    <ol
                      ref={timelineRef}
                      className="about__timeline"
                      aria-label="Academic timeline"
                    >
                      {tab.timeline.map((entry, idx) => {
                        const isVisited = idx <= maxVisitedNode;
                        const isCurrent = idx === activeNodeIndex;
                        const segmentCount = Math.max(1, tab.timeline.length - 1);
                        const segmentProgress = Math.max(
                          0,
                          Math.min(1, lineProgress * segmentCount - idx),
                        );

                        return (
                          <li
                            key={entry.id}
                            ref={(el) => {
                              timelineItemRefs.current[idx] = el;
                            }}
                            style={{
                              '--segment-progress': segmentProgress,
                              '--reveal-delay': `${idx * 90}ms`,
                            }}
                            className={`about__timeline-item ${
                              entry.isPrimary ? 'about__timeline-item--primary' : ''
                            } ${isVisited ? 'about__timeline-item--visited' : ''} ${
                              isCurrent ? 'about__timeline-item--current' : ''
                            }`}
                          >
                            <span className="about__timeline-node" aria-hidden="true" />
                            <div className="about__timeline-content">
                              <h3 className="about__timeline-title">{entry.title}</h3>
                              <p className="about__timeline-inst">{entry.institution}</p>
                              <span className="about__timeline-period">{entry.period}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <>
                      <h3 className="about__card-title">{tab.heading}</h3>
                      {tab.subtitle && (
                        <p className="about__card-subtitle">{tab.subtitle}</p>
                      )}
                      {tab.period && (
                        <span className="about__card-period">{tab.period}</span>
                      )}
                      <p className="about__card-body">{tab.body}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
