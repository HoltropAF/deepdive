// While you fill in a dive, a diver goes down the line with you, the light fades, and on the way up it comes back.
import { useCallback } from "react";

const ease = (part: number) => { const t = Math.min(1, Math.max(0, part)); return t * t * (3 - 2 * t); };
export const useDescent = () => useCallback((event: React.UIEvent<HTMLElement>) => {
  const sheet = event.currentTarget;
  if (event.target !== sheet) return;
  const top = (name: string) => sheet.querySelector<HTMLElement>(name)?.offsetTop;
  // The diver is at two thirds of the page, and comes up where the last water ends.
  const spot = sheet.scrollTop + sheet.clientHeight * 0.66;
  const [reef, end] = [top(".reef") ?? top(".coming-up") ?? top(".back-up") ?? top(".table")!, top(".back-up") ?? top(".table")!];
  const surface = sheet.querySelector<HTMLElement>(".surface, .back-up");
  // Where the water starts, on the screens with sky. Above it there is no diver yet.
  const line = (surface ? parseFloat(getComputedStyle(surface).paddingTop) : 190) - 40;
  const water = surface?.matches(".surface") ? surface.offsetTop + line : 0;
  const down = top(".going-down") ?? reef;
  const bottom = reef + ((top(".coming-up") ?? end) - reef) * 0.85;
  const deep = spot < bottom ? ease((spot - down + 120) / (bottom - down + 120)) : 1 - ease((spot - bottom) / (end - bottom));
  sheet.style.setProperty("--down", deep.toFixed(3));
  sheet.style.setProperty("--off", `${Math.max(water - spot, Math.min(0, end + line - spot)).toFixed(0)}px`);
  sheet.toggleAttribute("data-rising", spot > bottom);
}, []);

// The page stops at every depth. Not while you type, because it has to move above the keyboard, and not right after
// either: it would jump away under the word you tap. It starts again when you scroll by hand.
const isTyping = (target: EventTarget | null) => target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && target.type !== "file");
const again = (event: React.UIEvent<HTMLElement>) => { if (!isTyping(document.activeElement)) event.currentTarget.removeAttribute("data-typing"); };
export const stops = { onFocus: (event: React.FocusEvent<HTMLElement>) => { if (event.currentTarget.contains(event.target) && isTyping(event.target)) event.currentTarget.setAttribute("data-typing", ""); }, onTouchMove: again, onWheel: again };

export const Descent = () => (
  <div className="descent" aria-hidden="true">
    <i className="dark" />
    <span className="diver"><svg viewBox="0 0 40 60"><path d="M15 3q-4-3-6 0l3 13M25 3q4-3 6 0l-3 13" fill="#f0745f" stroke="#c9523f" strokeWidth="1" /><path d="M12 14h6l1 17h2l1-17h6l-2 22H14z" fill="#4c93a3" /><path d="M12 34h16l2 12q-10 6-20 0z" fill="#5ba5b4" /><rect x="15" y="26" width="10" height="17" rx="4.500" fill="#f2f8f9" /><path d="M12 40q-7 6-4 14M28 40q7 6 4 14" stroke="#5ba5b4" strokeWidth="4.500" strokeLinecap="round" fill="none" /><circle cx="20" cy="51" r="6.500" fill="#e7b796" /><path d="M13.500 51.500a6.500 6.500 0 0 1 13 0z" fill="#16323d" /></svg><b /><b /><b /></span>
  </div>
);
