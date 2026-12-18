import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/**
 * GSAP-powered numeric counter for KPI metrics.
 * Respects prefers-reduced-motion by rendering the final formatted number immediately.
 */
export default function AnimatedNumber({
  value = 0,
  formatter = (n) => String(Math.round(n)),
  duration = 0.75,
}) {
  const target = Number(value) || 0;
  const spanRef = useRef(null);
  const prevTargetRef = useRef(0);
  const [displayValue, setDisplayValue] = useState(target);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        prevTargetRef.current = target;
        setDisplayValue(target);
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const proxy = { val: prevTargetRef.current };
        const tween = gsap.to(proxy, {
          val: target,
          duration,
          ease: 'power2.out',
          onUpdate: () => {
            setDisplayValue(proxy.val);
          },
          onComplete: () => {
            prevTargetRef.current = target;
            setDisplayValue(target);
          },
        });
        return () => tween.kill();
      });

      return () => mm.revert();
    },
    { scope: spanRef, dependencies: [target, duration] }
  );

  return <span ref={spanRef}>{formatter(displayValue)}</span>;
}
