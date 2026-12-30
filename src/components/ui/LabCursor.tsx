import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, summary, label[for], [role="button"], .cursor-pointer';
const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';

/**
 * Animasi reticle kursor geometris bernuansa cobalt lab DeepLab.
 * Aktif khusus perangkat pointer halus (desktop) dan menghormati prefers-reduced-motion.
 */
export function LabCursor() {
  const reticleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pointerQuery.matches || motionQuery.matches) return;

    const reticle = reticleRef.current;
    if (!reticle) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let visible = false;
    let isPressed = false;
    let hoverState: 'default' | 'hover' | 'text' = 'default';
    let rafId = 0;

    const applyState = () => {
      reticle.dataset.visible = visible ? 'true' : 'false';
      reticle.dataset.state = isPressed && hoverState !== 'text' ? 'down' : hoverState;
    };

    const resolveHoverState = (target: EventTarget | null): 'default' | 'hover' | 'text' => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest(TEXT_INPUT_SELECTOR)) return 'text';
      if (target.closest(INTERACTIVE_SELECTOR)) return 'hover';
      return 'default';
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      reticle.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

      const stillMoving =
        Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1;
      if (stillMoving && visible) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }
      hoverState = resolveHoverState(e.target);
      applyState();
      scheduleFrame();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      isPressed = true;
      hoverState = resolveHoverState(e.target);
      applyState();

      if (hoverState === 'text') return;
      const ripple = document.createElement('span');
      ripple.className = 'lab-cursor-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      const cleanup = () => ripple.remove();
      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 480);
    };

    const onPointerUp = () => {
      isPressed = false;
      applyState();
    };

    const onPointerLeave = () => {
      visible = false;
      isPressed = false;
      applyState();
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      data-visible="false"
      data-state="default"
      className="lab-cursor-reticle"
    >
      <span className="lab-cursor-dot" />
    </div>
  );
}
