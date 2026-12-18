import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/**
 * Animates a headline by loading one word at a time through a clean clip mask
 * with a subtle blur-to-sharp settle. Falls back to static text under reduced motion.
 */
export default function WordRevealText({
  text = '',
  as: Tag = 'h1',
  className = '',
  wordClassName = '',
  stagger = 0.085,
  delay = 0.05,
  duration = 0.52,
}) {
  const containerRef = useRef(null);
  const words = String(text).trim().split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      if (!words.length) return;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.tm-word-unit', {
          yPercent: 110,
          opacity: 0,
          filter: 'blur(5px)',
          duration,
          stagger,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [text, stagger, delay, duration] }
  );

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <span className={`tm-word-unit inline-block ${wordClassName}`}>
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}
