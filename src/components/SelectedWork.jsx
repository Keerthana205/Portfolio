import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { useRevealItems, useRevealOnScroll, revealDelay } from '../hooks/useRevealOnScroll';
import { subscribeScrollFrame } from '../hooks/useScrollFrame';
import './SelectedWork.css';

function ProjectPreview({ project, phase, liveRegion = false, isActive = true }) {
  const videoRefs = useRef({});
  const hasLiveUrl = Boolean(project.liveUrl && project.liveUrl.startsWith('https://'));
  const hasRepoUrl = Boolean(project.repoUrl && project.repoUrl.startsWith('https://'));
  const liveLabel = project.liveLabel || 'Live demo';

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([id, video]) => {
      if (!video) return;

      if (isActive && id === project.id) {
        if (video.currentTime !== 0) {
          video.currentTime = 0;
        }
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Playback may be blocked by browser autoplay/power-saving policies
          });
        }
      } else {
        video.pause();
      }
    });
  }, [project.id, isActive]);

  const detailsClass =
    phase === 'exiting'
      ? 'work__details--exit'
      : phase === 'entering'
        ? 'work__details--enter'
        : '';

  return (
    <article className="work__preview" aria-live={liveRegion ? 'polite' : undefined}>
      <div className="work__preview-meta">
        <span>{project.eyebrowLeft}</span>
        <span>{project.eyebrowRight}</span>
      </div>

      <div className="work__mockup" aria-hidden="true">
        <div className="work__mockup-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="work__mockup-bar" />
        <div className="work__mockup-canvas">
          {PROJECTS.map((item, itemIndex) => {
            const isCurrent = item.id === project.id;
            return (
              <div
                key={item.id}
                className={`work__mockup-slide ${
                  isCurrent ? 'work__mockup-slide--active' : ''
                } ${isCurrent && phase === 'entering' ? 'work__mockup-slide--reveal' : ''}`}
              >
                {item.previewVideo ? (
                  <video
                    ref={(el) => {
                      if (el) {
                        videoRefs.current[item.id] = el;
                      } else {
                        delete videoRefs.current[item.id];
                      }
                    }}
                    src={item.previewVideo}
                    poster={item.previewImage}
                    width={item.previewWidth || 1280}
                    height={item.previewHeight || 586}
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    aria-label={`${item.title} demo video`}
                    className="work__mockup-img work__mockup-img--top"
                  />
                ) : (
                  item.previewImage && (
                    <img
                      src={item.previewImage}
                      alt={`${item.title} landing page preview`}
                      width={item.previewWidth || 1200}
                      height={item.previewHeight || 512}
                      decoding="async"
                      loading={itemIndex === 0 ? 'eager' : 'lazy'}
                      className="work__mockup-img"
                    />
                  )
                )}
              </div>
            );
          })}
        </div>
        <div className="work__mockup-footer">
          <span className="work__mockup-accent" />
        </div>
      </div>

      <div className={`work__details-wrap ${detailsClass}`}>
        <div key={project.id} className="work__details-inner">
          <h3 className="work__preview-title">{project.title}</h3>
          <p className="work__preview-desc">{project.description}</p>

          <div className="work__tags">
            {project.tags.map((tag, idx) => (
              <span
                key={`${project.id}-tag-${idx}`}
                className={`work__tag ${phase === 'entering' ? 'work__tag--enter' : ''}`}
                style={
                  phase === 'entering'
                    ? { animationDelay: `${60 + idx * 38}ms` }
                    : undefined
                }
              >
                {tag}
              </span>
            ))}
          </div>

          <dl className="work__specs">
            <div className="work__spec-row">
              <dt>{project.specLabel || 'STACK'}</dt>
              <dd>
                {project.specLabel === 'STATUS' ? (
                  <span className="work__status-badge">{project.stack}</span>
                ) : (
                  project.stack
                )}
              </dd>
            </div>
          </dl>

          <ul className="work__highlights">
            {project.highlights.map((item, idx) => (
              <li key={`${project.id}-hl-${idx}`}>{item}</li>
            ))}
          </ul>

          {(hasLiveUrl || hasRepoUrl) && (
            <div className="work__cta-row">
              {hasLiveUrl && (
                <a
                  href={project.liveUrl}
                  aria-label={
                    project.liveLabel
                      ? `${project.liveLabel} ${project.title}`
                      : `Open ${project.title} live demo`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn pill-btn--dark work__cta"
                >
                  {liveLabel} <ArrowUpRight size={15} strokeWidth={2} />
                </a>
              )}
              {hasRepoUrl && (
                <a
                  href={project.repoUrl}
                  aria-label={`View ${project.title} repository on GitHub`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={hasLiveUrl ? 'work__live-link' : 'pill-btn pill-btn--dark work__cta'}
                >
                  GitHub repo <ArrowUpRight size={hasLiveUrl ? 14 : 15} strokeWidth={2} />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function SelectedWork() {
  const [selectedId, setSelectedId] = useState(PROJECTS[0].id);
  const [displayedId, setDisplayedId] = useState(PROJECTS[0].id);
  const [phase, setPhase] = useState('idle');
  const [mobileExitingId, setMobileExitingId] = useState(null);
  const [mobileEnteringId, setMobileEnteringId] = useState(null);
  const [mobileListMinHeight, setMobileListMinHeight] = useState(undefined);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(max-width: 768px)').matches;
    }
    return false;
  });

  const timerRef = useRef(null);
  const mobileTimerRef = useRef(null);
  const listRef = useRef(null);
  const maxPreviewHeightRef = useRef(0);

  useEffect(() => {
    let idleId = null;
    let fallbackTimer = null;

    const preloadRemaining = () => {
      try {
        PROJECTS.slice(1).forEach((project) => {
          if (project.previewImage) {
            const img = new Image();
            img.decoding = 'async';
            img.src = project.previewImage;
          }
        });
      } catch {
        // Ignore preloading errors in restricted environments
      }
    };

    try {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(preloadRemaining, { timeout: 2000 });
      } else {
        fallbackTimer = window.setTimeout(preloadRemaining, 800);
      }
    } catch {
      fallbackTimer = window.setTimeout(preloadRemaining, 800);
    }

    return () => {
      try {
        if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleId);
        }
      } catch {
        // Ignore cleanup errors
      }
      if (fallbackTimer !== null) clearTimeout(fallbackTimer);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (mobileTimerRef.current) clearTimeout(mobileTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => {
      setIsMobile(e.matches);
      maxPreviewHeightRef.current = 0;
    };
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    const updateMobileMinHeight = () => {
      if (!isMobile) {
        setMobileListMinHeight(undefined);
        return;
      }
      if (!listRef.current) return;

      const rowEls = listRef.current.querySelectorAll('.work__row');
      let rowsHeight = 0;
      rowEls.forEach((el) => {
        rowsHeight += el.getBoundingClientRect().height;
      });

      const activePreview = listRef.current.querySelector('.work__mobile-preview .work__preview');
      if (activePreview) {
        maxPreviewHeightRef.current = Math.max(
          maxPreviewHeightRef.current,
          activePreview.getBoundingClientRect().height,
        );
      }

      if (rowsHeight > 0 && maxPreviewHeightRef.current > 0) {
        setMobileListMinHeight(Math.ceil(rowsHeight + maxPreviewHeightRef.current + 24));
      }
    };

    let lastWidth = window.innerWidth;
    const onFrame = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      maxPreviewHeightRef.current = 0;
      updateMobileMinHeight();
    };

    updateMobileMinHeight();
    return subscribeScrollFrame(onFrame);
  }, [isMobile, selectedId]);

  const handleSelectProject = (nextId) => {
    if (nextId === selectedId) return;

    const prevId = selectedId;
    setSelectedId(nextId);

    if (window.matchMedia('(max-width: 768px)').matches) {
      if (mobileTimerRef.current) clearTimeout(mobileTimerRef.current);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setMobileExitingId(null);
        setMobileEnteringId(null);
        setDisplayedId(nextId);
        return;
      }

      setDisplayedId(nextId);
      setMobileExitingId(prevId);
      setMobileEnteringId(nextId);

      mobileTimerRef.current = setTimeout(() => {
        setMobileExitingId(null);
        setMobileEnteringId(null);
      }, 420);
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedId(nextId);
      setPhase('idle');
      return;
    }

    setPhase('exiting');
    timerRef.current = setTimeout(() => {
      setDisplayedId(nextId);
      setPhase('entering');

      timerRef.current = setTimeout(() => {
        setPhase('idle');
      }, 460);
    }, 160);
  };

  const activeProject = PROJECTS.find((p) => p.id === displayedId) || PROJECTS[0];
  const [headerRef, headerVisible] = useRevealOnScroll(0);
  const [rowRefs, rowVisible, rowDelays] = useRevealItems(PROJECTS.length, 0);
  const [previewRef, previewVisible] = useRevealOnScroll(0);

  return (
    <section id="work" className="work">
      <div className="container">
        <div
          ref={headerRef}
          className={`work__header reveal ${headerVisible ? 'reveal--visible' : ''}`}
        >
          <span className="eyebrow">PROJECTS</span>
          <h2 className="work__title">
            Things I&apos;ve <span className="work__title-accent">Built</span>
          </h2>
          <p className="work__sub">
            A closer look at the projects I&apos;ve worked on and the ideas behind them.
          </p>
        </div>

        <div className="work__grid">
          <div
            ref={listRef}
            className="work__list"
            style={mobileListMinHeight ? { minHeight: `${mobileListMinHeight}px` } : undefined}
          >
            {PROJECTS.map((project, index) => {
              const isSelected = project.id === selectedId;
              const isMobileExiting = project.id === mobileExitingId;
              const isMobileEntering = project.id === mobileEnteringId;
              const showMobilePanel = isMobile && (isSelected || isMobileExiting);
              const mobilePanelId = `work-mobile-panel-${project.id}`;

              return (
                <div key={project.id} className="work__item-group">
                  <button
                    ref={rowRefs[index]}
                    type="button"
                    aria-pressed={!isMobile ? isSelected : undefined}
                    aria-expanded={isMobile ? isSelected : undefined}
                    aria-controls={isMobile ? mobilePanelId : 'work-desktop-preview'}
                    style={{ '--reveal-delay': rowDelays[index] }}
                    className={`work__row reveal ${rowVisible[index] ? 'reveal--visible' : ''} ${
                      isSelected ? 'work__row--active' : ''
                    }`}
                    onClick={() => handleSelectProject(project.id)}
                  >
                    <span className="work__row-left">
                      <span className="work__row-num">{project.number}</span>
                      <span className="work__row-name">{project.title}</span>
                    </span>
                    <ArrowRight
                      className={`work__row-arrow ${isSelected ? 'work__row-arrow--active' : ''}`}
                      size={26}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </button>

                  {showMobilePanel && (
                    <div
                      id={mobilePanelId}
                      className={`work__mobile-preview ${
                        isMobileExiting
                          ? 'work__mobile-preview--exit'
                          : isMobileEntering
                            ? 'work__mobile-preview--enter'
                            : ''
                      }`}
                    >
                      <div className="work__mobile-preview-inner">
                        <ProjectPreview project={project} phase="idle" isActive={isSelected} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!isMobile && (
            <div
              id="work-desktop-preview"
              ref={previewRef}
              style={{ '--reveal-delay': revealDelay(2) }}
              className={`work__desktop-preview reveal ${previewVisible ? 'reveal--visible' : ''}`}
            >
              <ProjectPreview project={activeProject} phase={phase} liveRegion />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
