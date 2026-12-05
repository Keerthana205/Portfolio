import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { NAV_LINKS, SITE_META } from '../data/portfolioData';
import { subscribeScrollFrame } from '../hooks/useScrollFrame';
import './Navbar.css';

const HEADER_LINKS = [{ label: 'Home', href: '#top' }, ...NAV_LINKS];

export function FloatingNav() {
  const [activeId, setActiveId] = useState('top');
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  const linkRefs = useRef({});
  const clickLockUntilRef = useRef(0);

  const measureIndicator = useCallback((id) => {
    const el = linkRefs.current[id];
    if (!el) return;
    setIndicator({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    });
  }, []);

  useLayoutEffect(() => {
    measureIndicator(activeId);
  }, [activeId, measureIndicator]);

  useEffect(() => {
    let lastWidth = window.innerWidth;
    const handleFrame = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measureIndicator(activeId);
    };
    return subscribeScrollFrame(handleFrame);
  }, [activeId, measureIndicator]);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.replace('#', ''));

    const updateActiveSection = () => {
      if (Date.now() < clickLockUntilRef.current) return;

      if (window.scrollY < 160) {
        setActiveId((prev) => (prev === 'top' ? prev : 'top'));
        return;
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && sectionIds.length > 0) {
        const lastId = sectionIds[sectionIds.length - 1];
        setActiveId((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      const scrollMarker = window.scrollY + window.innerHeight * 0.35;
      let current = 'top';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const releaseClickLock = () => {
      clickLockUntilRef.current = 0;
    };

    updateActiveSection();
    const unsubscribe = subscribeScrollFrame(updateActiveSection);
    window.addEventListener('wheel', releaseClickLock, { passive: true });
    window.addEventListener('touchstart', releaseClickLock, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener('wheel', releaseClickLock);
      window.removeEventListener('touchstart', releaseClickLock);
    };
  }, []);

  const handleLinkClick = (e, id) => {
    if (id === 'top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    clickLockUntilRef.current = Date.now() + 850;
    setActiveId(id);
  };

  return (
    <nav className="navbar__nav" aria-label="Primary navigation">
      <span
        className="navbar__indicator"
        aria-hidden="true"
        style={{
          width: `${indicator.width}px`,
          transform: `translate3d(${indicator.left}px, -50%, 0)`,
          opacity: indicator.ready ? 1 : 0,
        }}
      />
      <ul className="navbar__links">
        {HEADER_LINKS.map((link) => {
          const id = link.href.replace('#', '');
          const isActive = activeId === id;
          return (
            <li key={link.href}>
              <a
                ref={(el) => {
                  linkRefs.current[id] = el;
                }}
                href={link.href}
                data-label={link.label}
                className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                onClick={(e) => handleLinkClick(e, id)}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function Navbar() {
  const handleHomeClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header id="top" className="navbar">
      <div className="container navbar__inner">
        <a
          href="#top"
          className="navbar__monogram"
          aria-label="Keerthana Devan Home"
          onClick={handleHomeClick}
        >
          <img
            src="/logo.webp?v=3"
            alt={SITE_META.monogram}
            className="navbar__logo-img"
          />
        </a>

        <a
          href="/Keerthana_Devan_Resume.pdf"
          download="Keerthana_Devan_Resume.pdf"
          className="pill-btn pill-btn--accent navbar__resume"
        >
          <Download size={14} strokeWidth={2} aria-hidden="true" />
          <span>Download Resume</span>
        </a>
      </div>
    </header>
  );
}
