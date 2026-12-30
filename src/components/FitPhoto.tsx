// Your photo in a frame: which part you see, and how close. The photo itself stays whole.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Fit } from "../cards";
import { Segmented } from "./Choice";
import { Popup } from "./Popup";

const START: Fit = [50, 38, 1], MOST = 4;
const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const FitPhoto = ({ src, alt = "", fit = START }: { src: string; alt?: string; fit?: Fit }) =>
  <span className="fit"><img src={src} alt={alt} draggable={false} style={{ objectPosition: `${fit[0]}% ${fit[1]}%`, transformOrigin: `${fit[0]}% ${fit[1]}%`, scale: `${fit[2]}` }} /></span>;

export function PlacePhoto({ src, name, page = START, strip = START, save, close }: { src: string; name: string; page?: Fit; strip?: Fit; save: (page: Fit, strip: Fit) => void; close: () => void }) {
  const [where, setWhere] = useState<"page" | "strip">("page");
  const [fits, setFits] = useState({ page, strip });
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const fit = fits[where];
  const move = (dx: number, dy: number, closer: number, frame: HTMLElement) => {
    const box = frame.querySelector(".fit")!, picture = frame.querySelector("img")!;
    setFits((now) => {
      const [x, y, zoom] = now[where], next = within(zoom * closer, 1, MOST);
      const cover = Math.max(box.clientWidth / picture.naturalWidth, box.clientHeight / picture.naturalHeight) * next;
      const [wide, high] = [picture.naturalWidth * cover - box.clientWidth, picture.naturalHeight * cover - box.clientHeight];
      return { ...now, [where]: [wide > 1 ? within(x - (dx / wide) * 100, 0, 100) : x, high > 1 ? within(y - (dy / high) * 100, 0, 100) : y, next] };
    });
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const all = fingers.current, old = all.get(event.pointerId);
    if (!old) return;
    const now = { x: event.clientX, y: event.clientY }, other = [...all].find(([id]) => id !== event.pointerId)?.[1];
    all.set(event.pointerId, now);
    const apart = (one: typeof now) => (other ? Math.max(20, Math.hypot(one.x - other.x, one.y - other.y)) : 1);
    move((now.x - old.x) / all.size, (now.y - old.y) / all.size, apart(now) / apart(old), event.currentTarget);
  };
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
    if (step) { event.preventDefault(); move(step[0], step[1], 1, event.currentTarget); }
  };
  const lift = (event: PointerEvent) => { fingers.current.delete(event.pointerId); };
  return (
    <Popup title="Place your photo" onClose={close}>
      <Segmented label="Where" value={where} options={[{ value: "page", label: "On their page" }, { value: "strip", label: "In the list" }]} onChange={setWhere} />
      <div className={`placing in-${where}`} role="group" aria-label="Drag the photo" tabIndex={0} onKeyDown={keys} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY }); }} onPointerMove={drag} onPointerUp={lift} onPointerCancel={lift}>
        {where === "page" ? <FitPhoto src={src} fit={fit} /> : <div className="crew"><div className="crew-card"><span className="own"><FitPhoto src={src} fit={fit} /></span><span className="name"><b>{name}</b></span></div></div>}
      </div>
      <label className="zoom"><span>Closer</span><input type="range" min="1" max={MOST} step="0.02" value={fit[2]} onChange={(event) => setFits({ ...fits, [where]: [fit[0], fit[1], Number(event.target.value)] })} /></label>
      <p className="sub">Drag the photo to move it.</p>
      <div className="actions"><button type="button" className="plain" onClick={() => setFits({ ...fits, [where]: START })}>Start over</button><button type="button" className="primary" onClick={() => save(fits.page, fits.strip)}>Done</button></div>
    </Popup>
  );
}
