import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from '../data/portfolioData';
import { subscribeScrollFrame } from '../hooks/useScrollFrame';
import './MobileBottomNav.css';

const MOBILE_NAV_LINKS = [{ label: 'Home', href: '#top' }, ...NAV_LINKS];

export default function MobileBottomNav() {
  const [activeId, setActiveId] = useState('top');
  const clickLockUntilRef = useRef(0);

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

      const scrollMarker = window.scrollY + window.innerHeight * 0.38;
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
    window.addEventListener('touchstart', releaseClickLock, { passive: true });
    return () => {
      unsubscribe();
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
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <div className="mobile-bottom-nav__pill">
        {MOBILE_NAV_LINKS.map((link) => {
          const id = link.href.replace('#', '');
          const isActive = activeId === id;
          return (
            <a
              key={link.href}
              href={link.href}
              className={`mobile-bottom-nav__item ${
                isActive ? 'mobile-bottom-nav__item--active' : ''
              }`}
              onClick={(e) => handleLinkClick(e, id)}
            >
              {link.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
