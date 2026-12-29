import { useRef, type PointerEvent } from "react";

// Swiping sideways over a page moves to the next or previous tab. Fields, windows and
// rows that scroll sideways keep their own swipe.
export function useTabSwipe(step: (by: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const isOwn = (target: Element, page: Element) => {
    const inside = target.closest(`input, textarea, select, [role=dialog], .pop-card`);
    if (!page.contains(target) || (inside && page.contains(inside))) return true;
    for (let at: Element | null = target; at && at !== page; at = at.parentElement) if (at.scrollWidth > at.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(at).overflowX)) return true;
    return false;
  };
  return {
    onPointerDown: (event: PointerEvent) => {
      from.current = event.pointerType === "mouse" || isOwn(event.target as Element, event.currentTarget) ? null : { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event: PointerEvent) => {
      const start = from.current;
      from.current = null;
      if (!start) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      step(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => { from.current = null; },
  };
}
