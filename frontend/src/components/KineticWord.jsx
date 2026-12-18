import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/**
 * Loads and cycles a single highlighted word in place via a masked vertical slide.
 * Holds the first word statically when prefers-reduced-motion is active.
 */
export default function KineticWord({
  words = ['Attendance.'],
  intervalMs = 2400,
  className = '',
}) {
  const safeWords = words.length ? words : ['Ready.'];
  const [index, setIndex] = useState(0);
  const wordRef = useRef(null);

  useEffect(() => {
    if (safeWords.length <= 1) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safeWords.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [safeWords.length, intervalMs]);

  useGSAP(
    () => {
      if (!wordRef.current) return;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          wordRef.current,
          { yPercent: 105, opacity: 0, filter: 'blur(4px)' },
          {
            yPercent: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.45,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
          }
        );
      });

      return () => mm.revert();
    },
    { scope: wordRef, dependencies: [index] }
  );

  return (
    <span className="inline-flex overflow-hidden align-bottom">
      <span ref={wordRef} className={`inline-block ${className}`}>
        {safeWords[index]}
      </span>
    </span>
  );
}
