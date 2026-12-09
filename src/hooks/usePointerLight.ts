import { useEffect } from 'react';

export function usePointerLight() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;
    if (prefersReducedMotion || !hasFinePointer) return;

    const root = document.documentElement;
    let curX = window.innerWidth * 0.5;
    let curY = window.innerHeight * 0.35;
    let targetX = curX;
    let targetY = curY;
    let rafId: number | null = null;

    const applyVars = (x: number, y: number) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = Math.max(-1, Math.min(1, (x / vw) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (y / vh) * 2 - 1));

      root.style.setProperty('--pointer-x', `${x.toFixed(1)}px`);
      root.style.setProperty('--pointer-y', `${y.toFixed(1)}px`);
      root.style.setProperty('--pointer-nx', nx.toFixed(3));
      root.style.setProperty('--pointer-ny', ny.toFixed(3));
    };

    const tick = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;

      if (Math.abs(dx) <= 0.4 && Math.abs(dy) <= 0.4) {
        curX = targetX;
        curY = targetY;
        applyVars(curX, curY);
        rafId = null;
        return;
      }

      curX += dx * 0.22;
      curY += dy * 0.22;
      applyVars(curX, curY);
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      root.style.setProperty('--pointer-active', '1');
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerLeave = () => {
      root.style.setProperty('--pointer-active', '0');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);
}
