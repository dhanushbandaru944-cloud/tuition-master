import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SmoothScrollContext = createContext({
  scrollToTop: () => window.scrollTo({ top: 0, behavior: 'auto' }),
  scrollTo: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * Single root Lenis smooth-scroll controller synced with GSAP ScrollTrigger.
 * Destroys Lenis and restores native scrolling whenever prefers-reduced-motion is active.
 */
export default function SmoothScrollProvider({ children }) {
  const lenisRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);

    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    const updateProgress = (rawProgress) => {
      const clamped = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
      document.documentElement.style.setProperty('--tm-scroll-progress', clamped.toFixed(4));
    };

    if (reducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      const onNativeScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        updateProgress(window.scrollY / max);
      };
      onNativeScroll();
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.11,
      smoothWheel: true,
      anchors: true,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = (instance) => {
      ScrollTrigger.update();
      updateProgress(instance?.progress ?? 0);
    };

    lenis.on('scroll', handleLenisScroll);
    updateProgress(0);

    return () => {
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
      document.documentElement.style.setProperty('--tm-scroll-progress', '0');
    };
  }, [reducedMotion]);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.65 });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const scrollTo = useCallback((target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72, duration: 0.85, ...options });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollToTop, scrollTo }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
