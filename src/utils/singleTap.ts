import type React from 'react';
import { useRef } from 'react';

const MAX_TAP_MOVE_PX = 12;
const MAX_TAP_DURATION_MS = 500;
const SYNTHETIC_CLICK_GUARD_MS = 650;

interface TouchStartState {
  x: number;
  y: number;
  time: number;
  moved: boolean;
}

export interface SingleTapHandlers {
  onTouchStart: (event: React.TouchEvent<HTMLElement>) => void;
  onTouchMove: (event: React.TouchEvent<HTMLElement>) => void;
  onTouchEnd: (event: React.TouchEvent<HTMLElement>) => void;
  onTouchCancel: () => void;
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
}

/**
 * Guarantees instant single-tap activation on mobile phones (including iOS Safari
 * and Android WebViews inside scroll-snap containers) while preserving vertical
 * swipe scrolling and desktop mouse/keyboard clicks without double-firing.
 */
export function useSingleTap(onActivate: () => void): SingleTapHandlers {
  const touchStartRef = useRef<TouchStartState | null>(null);
  const lastTouchHandledAtRef = useRef<number>(0);

  return {
    onTouchStart: (event) => {
      if (event.touches.length !== 1) {
        touchStartRef.current = null;
        return;
      }
      const touch = event.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
        moved: false,
      };
    },
    onTouchMove: (event) => {
      const start = touchStartRef.current;
      if (!start || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dist = Math.hypot(touch.clientX - start.x, touch.clientY - start.y);
      if (dist > MAX_TAP_MOVE_PX) {
        start.moved = true;
      }
    },
    onTouchEnd: (event) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || start.moved) return;

      const changed = event.changedTouches[0];
      if (!changed) return;

      const dist = Math.hypot(changed.clientX - start.x, changed.clientY - start.y);
      const elapsed = Date.now() - start.time;

      if (dist <= MAX_TAP_MOVE_PX && elapsed <= MAX_TAP_DURATION_MS) {
        lastTouchHandledAtRef.current = Date.now();
        event.preventDefault();
        onActivate();
      }
    },
    onTouchCancel: () => {
      touchStartRef.current = null;
    },
    onClick: (event) => {
      if (Date.now() - lastTouchHandledAtRef.current < SYNTHETIC_CLICK_GUARD_MS) {
        event.preventDefault();
        return;
      }
      onActivate();
    },
  };
}
