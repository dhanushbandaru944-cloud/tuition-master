import { useEffect, useRef } from 'react';

const MAX_PARTICLES = 100;
const CHALK_WHITE = '244, 241, 230';
const CHALK_GOLD = '212, 175, 55';

export default function ChalkCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles = [];
    let rafId = null;
    let lastFrameTime = 0;

    const spawnParticle = ({ x, y, vx, vy, size, life, isGold, isSmudge }) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        life,
        maxLife: life,
        color: isGold ? CHALK_GOLD : CHALK_WHITE,
        alpha: isSmudge ? 0.34 : 0.55,
        swirlPhase: Math.random() * Math.PI * 2,
        swirlAmp: 0.25 + Math.random() * 0.55,
        blur: isSmudge ? 1.8 : Math.random() > 0.55 ? 1.2 : 0,
      });
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = (now) => {
      const dt = Math.min(32, Math.max(8, now - lastFrameTime));
      lastFrameTime = now;
      const dtScale = dt / 16.67;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        p.swirlPhase += 0.06 * dtScale;
        p.x += (p.vx + Math.sin(p.swirlPhase) * p.swirlAmp) * dtScale;
        p.y += p.vy * dtScale;
        p.vx *= 0.975;
        p.vy *= 0.975;

        const progress = p.life / p.maxLife;
        const opacity = p.alpha * progress * progress;

        ctx.save();
        if (p.blur > 0) {
          ctx.shadowBlur = p.blur * 3;
          ctx.shadowColor = `rgba(${p.color}, ${opacity * 0.85})`;
        }
        ctx.fillStyle = `rgba(${p.color}, ${opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        // Auto-pause animation loop when idle to preserve mobile FPS & battery
        ctx.clearRect(0, 0, width, height);
        rafId = null;
      }
    };

    // Scroll Chalk-Dust Trail (opposite direction to scroll)
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();

    const emitScrollDust = (deltaY, elapsedMs) => {
      const absDelta = Math.abs(deltaY);
      if (absDelta < 1.5) return;

      const velocity = absDelta / Math.max(12, elapsedMs);
      const count = Math.min(11, Math.max(2, Math.round(velocity * 3.2)));
      const dir = deltaY > 0 ? -1 : 1; // Drift opposite to scroll direction

      for (let i = 0; i < count; i++) {
        const isGold = Math.random() < 0.22;
        const speedMult = 0.6 + Math.min(2.4, velocity * 0.85);
        spawnParticle({
          x: Math.random() * width,
          y:
            dir < 0
              ? height * (0.25 + Math.random() * 0.72)
              : height * (0.04 + Math.random() * 0.72),
          vx: (Math.random() - 0.5) * 0.85,
          vy: dir * (0.7 + Math.random() * 1.45) * speedMult,
          size: 0.9 + Math.random() * 2.1,
          life: 620 + Math.random() * 280,
          isGold,
          isSmudge: Math.random() < 0.28,
        });
      }
      startLoop();
    };

    const handleScroll = () => {
      const now = performance.now();
      const nextY = window.scrollY;
      const deltaY = nextY - lastScrollY;
      const elapsed = now - lastScrollTime;
      lastScrollY = nextY;
      lastScrollTime = now;
      emitScrollDust(deltaY, elapsed);
    };

    const handleWheel = (e) => {
      if (Math.abs(e.deltaY) >= 4) {
        emitScrollDust(e.deltaY * 0.35, 16);
      }
    };

    // Touch & Pointer Drag Chalk-Smudge Trail
    let lastTouchX = null;
    let lastTouchY = null;
    let isPointerDown = false;

    const emitPathTrail = (x, y, prevX, prevY) => {
      const dx = prevX !== null ? x - prevX : 0;
      const dy = prevY !== null ? y - prevY : 0;
      const dist = Math.hypot(dx, dy);
      const count = Math.min(5, Math.max(1, Math.round(dist / 10)));

      for (let i = 0; i < count; i++) {
        const t = count > 1 ? i / count : 0.5;
        const px = (prevX !== null ? prevX + dx * t : x) + (Math.random() - 0.5) * 14;
        const py = (prevY !== null ? prevY + dy * t : y) + (Math.random() - 0.5) * 14;
        spawnParticle({
          x: px,
          y: py,
          vx: dx * 0.04 + (Math.random() - 0.5) * 0.65,
          vy: dy * 0.04 - 0.25 + (Math.random() - 0.5) * 0.65,
          size: 1.4 + Math.random() * 2.6,
          life: 650 + Math.random() * 250,
          isGold: Math.random() < 0.2,
          isSmudge: true,
        });
      }
      startLoop();
    };

    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      lastTouchX = touch.clientX;
      lastTouchY = touch.clientY;
    };

    const handleTouchMove = (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      emitPathTrail(touch.clientX, touch.clientY, lastTouchX, lastTouchY);
      lastTouchX = touch.clientX;
      lastTouchY = touch.clientY;
    };

    const handleTouchEnd = () => {
      lastTouchX = null;
      lastTouchY = null;
    };

    const handlePointerDown = (e) => {
      if (e.pointerType === 'touch') return;
      isPointerDown = true;
      lastTouchX = e.clientX;
      lastTouchY = e.clientY;
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      if (!isPointerDown && e.buttons === 0) return;
      emitPathTrail(e.clientX, e.clientY, lastTouchX, lastTouchY);
      lastTouchX = e.clientX;
      lastTouchY = e.clientY;
    };

    const handlePointerUp = () => {
      isPointerDown = false;
      lastTouchX = null;
      lastTouchY = null;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-50"
    />
  );
}
