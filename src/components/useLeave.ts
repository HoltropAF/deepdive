import { useRef, type TouchEvent, type UIEvent } from "react";

// One swipe past the last page, and you are back where you came from. It has to start at the
// end: a long throw through a full page stops there first.
export function useLeave(close: () => void) {
  const gone = useRef(false), from = useRef(0);
  const rest = (sheet: HTMLElement) => sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop;
  return {
    onTouchStart: (event: TouchEvent<HTMLElement>) => { from.current = rest(event.currentTarget); },
    onScroll: (event: UIEvent<HTMLElement>) => {
      const sheet = event.currentTarget, left = rest(sheet);
      if (event.target !== sheet || gone.current) return;
      const far = from.current > sheet.clientHeight * 1.12;
      sheet.toggleAttribute("data-leaving", !far && left < sheet.clientHeight - 8);
      if (left >= 6) return;
      if (far) { from.current = 0; sheet.scrollTo({ top: sheet.scrollHeight - 2 * sheet.clientHeight, behavior: "smooth" }); }
      else { gone.current = true; close(); }
    },
  };
}
