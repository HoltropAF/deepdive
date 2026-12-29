// At night the water lights up where you touch it, the way ostracods and plankton do.
import { useEffect, useRef } from "react";

const MOST = 46;
export function NightLights({ found }: { found: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const tell = useRef(found);
  tell.current = found;
  useEffect(() => {
    let [x, y, many] = [-99, -99, 0];
    const light = (atX: number, atY: number, target: EventTarget | null) => {
      const here = box.current;
      if (!here || Math.hypot(atX - x, atY - y) < 13 || (target as Element | null)?.closest?.("[role=dialog],.bottom-nav")) return;
      [x, y] = [atX, atY];
      const edge = here.getBoundingClientRect();
      for (let one = 0; one < 2; one++) {
        const spark = document.createElement("i");
        spark.style.cssText = `left:${atX - edge.left + (Math.random() - 0.5) * 26}px;top:${atY - edge.top + (Math.random() - 0.5) * 26}px;--b:${3 + Math.random() * 6}px;animation-delay:${one * 70}ms`;
        spark.onanimationend = () => spark.remove();
        here.append(spark);
        if (here.childElementCount > MOST) here.firstElementChild!.remove();
      }
      if (++many === 12) tell.current();
    };
    // Touch events keep coming while the page scrolls; pointer events don't.
    const touch = (event: TouchEvent) => { for (const one of event.touches) light(one.clientX, one.clientY, event.target); };
    const mouse = (event: PointerEvent) => { if (event.pointerType === "mouse") light(event.clientX, event.clientY, event.target); };
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("pointermove", mouse, { passive: true });
    return () => { window.removeEventListener("touchstart", touch); window.removeEventListener("touchmove", touch); window.removeEventListener("pointermove", mouse); };
  }, []);
  return <div className="night-lights" ref={box} aria-hidden="true" />;
}
