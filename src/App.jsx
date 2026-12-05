import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar, { FloatingNav } from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import About from './components/About';
import SelectedWork from './components/SelectedWork';
import Skills from './components/Skills';
import Contact from './components/Contact';
import MobileBottomNav from './components/MobileBottomNav';
import Kiki from './components/Kiki';
import CinematicIntro from './components/CinematicIntro';
import { subscribeScrollFrame } from './hooks/useScrollFrame';
import { useAnchorJump } from './hooks/useAnchorJump';

const INTRO_SEEN_KEY = 'kd_intro_seen';

export default function App() {
  useAnchorJump();
  const [introDone, setIntroDone] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return true;
    }
    try {
      return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [heroReveal, setHeroReveal] = useState(() => introDone);

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // sessionStorage unavailable (e.g., restricted private mode)
    }
    setIntroDone(true);
  }, []);
  const homeLayerRef = useRef(null);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    let lastScale = '';

    const resetStack = () => {
      if (homeLayerRef.current && lastScale !== '1') {
        lastScale = '1';
        homeLayerRef.current.style.setProperty('--home-stack-scale', '1');
      }
    };

    const updateStack = () => {
      const layer = homeLayerRef.current;
      const aboutEl = document.getElementById('about');
      if (!layer || !aboutEl) return;

      if (reducedMotionQuery.matches || mobileQuery.matches) {
        resetStack();
        return;
      }

      const vh = window.innerHeight || 1;
      const aboutTop = aboutEl.getBoundingClientRect().top;
      const rawProgress = (vh - aboutTop) / vh;
      const progress = Math.max(0, Math.min(1, rawProgress));
      const eased = 1 - Math.pow(1 - progress, 2);

      const scale = (1 - eased * 0.02).toFixed(4);
      if (scale !== lastScale) {
        lastScale = scale;
        layer.style.setProperty('--home-stack-scale', scale);
      }
    };

    updateStack();
    return subscribeScrollFrame(updateStack);
  }, []);

  return (
    <>
      {!introDone && (
        <CinematicIntro onComplete={handleIntroComplete} onExitStart={() => setHeroReveal(true)} />
      )}
      <div inert={!introDone} className={heroReveal ? 'intro-done' : 'intro-pending'}>
        <a href="#about" className="skip-link">
          Skip to content
        </a>
        <FloatingNav />
        <main>
          <div className="home-about-stack">
            <div ref={homeLayerRef} className="home-stack-layer">
              <Navbar />
              <Hero />
              <Marquee />
            </div>
            <About />
          </div>
          <SelectedWork />
          <Skills />
        </main>
        <Contact />
        <MobileBottomNav />
        <Kiki introDone={introDone} />
      </div>
    </>
  );
}
