// Your own photo with a buddy: one from the dives you did together, or another one from this device.
import { useRef, useState } from "react";
import type { Dive } from "../dives";
import { keepPhotos, shrink, usePhotos } from "../photos";
import { newId } from "../screens/GroupForm";
import { Icon } from "./Icon";
import { Popup } from "./Popup";

export function BuddyPhoto({ name, dives, photo, save, close }: { name: string; dives: Dive[]; photo?: string; save: (photo?: string) => void; close: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const together = usePhotos([...new Set(dives.flatMap((dive) => dive.photos || []))]);
  const pick = async (file: File) => {
    setMessage("One moment…");
    let data: string;
    try { data = await shrink(file); } catch { return setMessage("This browser can’t open that picture. Try a JPEG or a screenshot of it."); }
    const own = { name: newId(), data };
    try { await keepPhotos([own]); } catch { return setMessage("The photo did not fit on this device."); }
    save(own.name);
  };
  return (
    <Popup title={`A photo with ${name}`} onClose={close}>
      {together.length > 0 && <><p className="sub">From your dives together</p><div className="photos">{together.map((one, index) => <button type="button" key={one.name} aria-label={`Photo ${index + 1} of your dives together`} aria-pressed={one.name === photo} onClick={() => save(one.name)}><img src={one.data} alt="" /></button>)}</div></>}
      {!together.length && <p className="sub">It takes the place of the drawing, and stays in your own log.</p>}
      <input ref={input} type="file" accept="image/*" hidden aria-label="Your photo" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void pick(file); }} />
      {message && <p className="tip" role="status">{message}</p>}
      <div className="actions one-photo">{photo && <button type="button" className="plain" onClick={() => save(undefined)}>Take it away</button>}<button type="button" className="primary" onClick={() => input.current?.click()}><Icon name="plus" size={18} />{together.length ? "Another photo" : "Choose a photo"}</button></div>
    </Popup>
  );
}
