// While you fill in a dive, a diver goes down the line with you, the light fades, and on the way up it comes back.
import { useCallback } from "react";

const ease = (part: number) => { const t = Math.min(1, Math.max(0, part)); return t * t * (3 - 2 * t); };
export const useDescent = () => useCallback((event: React.UIEvent<HTMLElement>) => {
  const sheet = event.currentTarget;
  if (event.target !== sheet) return;
  const top = (name: string) => sheet.querySelector<HTMLElement>(name)?.offsetTop;
  // The diver is at two fifths of the page, and stays on the line.
  const spot = sheet.scrollTop + sheet.clientHeight * 0.4;
  const [reef, end] = [top(".reef") ?? top(".coming-up")!, top(".back-up")!];
  const down = top(".going-down") ?? reef;
  const bottom = (reef + (top(".coming-up") ?? end)) / 2;
  const deep = spot < bottom ? ease((spot - down + 120) / (bottom - down + 120)) : 1 - ease((spot - bottom) / (end - bottom));
  sheet.style.setProperty("--down", deep.toFixed(3));
  sheet.style.setProperty("--off", `${Math.min(0, end + 60 - spot).toFixed(0)}px`);
  sheet.toggleAttribute("data-rising", spot > bottom);
}, []);

export const Descent = () => (
  <div className="descent" aria-hidden="true">
    <i className="dark" />
    <span className="diver"><svg viewBox="0 0 40 60"><path d="M15 3q-4-3-6 0l3 13M25 3q4-3 6 0l-3 13" fill="#f0745f" stroke="#c9523f" strokeWidth="1" /><path d="M12 14h6l1 17h2l1-17h6l-2 22H14z" fill="#4c93a3" /><path d="M12 34h16l2 12q-10 6-20 0z" fill="#5ba5b4" /><rect x="15" y="26" width="10" height="17" rx="4.500" fill="#f2f8f9" /><path d="M12 40q-7 6-4 14M28 40q7 6 4 14" stroke="#5ba5b4" strokeWidth="4.500" strokeLinecap="round" fill="none" /><circle cx="20" cy="51" r="6.500" fill="#e7b796" /><path d="M13.500 51.500a6.500 6.500 0 0 1 13 0z" fill="#16323d" /></svg><b /><b /><b /></span>
  </div>
);
