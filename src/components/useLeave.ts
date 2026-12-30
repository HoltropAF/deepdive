import { useRef, type TouchEvent, type UIEvent } from "react";

// One swipe past the last page, and you are back where you came from. It has to start at the
// end: a long throw through a full page stops there first.
export function useLeave(close: () => void) {
  const gone = useRef(false), from = useRef(0), gliding = useRef(false);
  const rest = (sheet: HTMLElement) => sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop;
  return {
    onTouchStart: (event: TouchEvent<HTMLElement>) => { gliding.current = false; from.current = rest(event.currentTarget); },
    onScroll: (event: UIEvent<HTMLElement>) => {
      const sheet = event.currentTarget, left = rest(sheet);
      if (event.target !== sheet || gone.current) return;
      // On its way back to the end of the page: nothing closes until it is there.
      if (gliding.current) { if (left >= sheet.clientHeight - 8) { gliding.current = false; from.current = 0; } return; }
      const far = from.current > sheet.clientHeight * 1.12;
      sheet.toggleAttribute("data-leaving", !far && left < sheet.clientHeight - 8);
      if (left >= 6) return;
      if (far) { gliding.current = true; sheet.scrollTo({ top: sheet.scrollHeight - 2 * sheet.clientHeight, behavior: "smooth" }); }
      else { gone.current = true; close(); }
    },
  };
}
