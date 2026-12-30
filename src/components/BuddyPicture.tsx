// The picture of a buddy: the place, the diver, or your own photo. What you tap is on the picture above right away.
import { useRef, useState, type ReactNode } from "react";
import type { Card } from "../cards";
import type { Dive } from "../dives";
import { nextLook } from "../faces";
import { keepPhotos, shrink, usePhotos } from "../photos";
import { scenes } from "../scenery";
import { newId } from "../screens/GroupForm";
import { Segmented } from "./Choice";
import { Icon } from "./Icon";
import { Popup } from "./Popup";
import { Swimmer } from "./Portraits";
import { SceneArt } from "./SceneArt";

type Tab = "place" | "diver" | "photo";
const SOME = 8;
const looksFrom = (look: number) => Array.from({ length: SOME - 1 }).reduce<number[]>((list) => [...list, nextLook(list.at(-1)!)], [look]);
export function BuddyPicture({ name, dives, places, place, look = 0, card, others, picture, save, move, close }: { name: string; dives: Dive[]; places: number[]; place: number; look?: number; card?: Card; others: string[]; picture: ReactNode; save: (change: Partial<Card>) => void; move: () => void; close: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>(card?.photo ? "photo" : "place");
  const [looks, setLooks] = useState(() => looksFrom(look));
  const [message, setMessage] = useState("");
  const photos = usePhotos([...new Set([...dives.flatMap((dive) => dive.photos || []), ...others])]);
  const use = (photo: string) => { save({ photo, page: undefined, strip: undefined }); move(); };
  const pick = async (file: File) => {
    setMessage("One moment…");
    let data: string;
    try { data = await shrink(file); } catch { return setMessage("This browser can’t open that picture. Try a JPEG or a screenshot of it."); }
    const fresh = { name: newId(), data };
    try { await keepPhotos([fresh]); } catch { return setMessage("The photo did not fit on this device."); }
    use(fresh.name);
  };
  return (
    <Popup title={name} onClose={close} className="picture-card">
      <div className="own-photo">{picture}</div>
      <Segmented label="Change" value={tab} options={[{ value: "place", label: "Place" }, { value: "diver", label: "Diver" }, { value: "photo", label: "Photo" }]} onChange={setTab} />
      <div className="choices">
        {tab === "place" && <><div className="places-pick">{places.map((index) => <button type="button" key={index} aria-label={scenes[index].label} aria-pressed={!card?.photo && index === place} onClick={() => save({ photo: undefined, scene: index + 1 })}><SceneArt scene={scenes[index]} name={name} look={look} small /></button>)}</div>
          {card?.scene ? <button type="button" className="quiet" onClick={() => save({ photo: undefined, scene: undefined })}>Follow our dives again</button> : <p className="tip">These fit your dives together. It follows the last one, until you choose.</p>}</>}
        {tab === "diver" && <><div className="places-pick">{looks.map((one, index) => <button type="button" key={one} aria-label={`Diver ${index + 1}`} aria-pressed={!card?.photo && one === look} onClick={() => save({ photo: undefined, look: one })}><Swimmer name={name} look={one} /></button>)}</div>
          <button type="button" className="quiet" onClick={() => setLooks(looksFrom(nextLook(looks.at(-1)!)))}>Other divers</button></>}
        {tab === "photo" && <><div className="photos">{photos.map((one, index) => <button type="button" key={one.name} aria-label={`Photo ${index + 1} you already have`} aria-pressed={one.name === card?.photo} onClick={() => use(one.name)}><img src={one.data} alt="" /></button>)}<button type="button" className="add-photo" onClick={() => input.current?.click()}><Icon name="plus" size={20} />Your photo</button></div>
          <input ref={input} type="file" accept="image/*" hidden aria-label="Your photo file" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void pick(file); }} />
          {message && <p className="tip" role="status">{message}</p>}
          {card?.photo && <button type="button" className="quiet" onClick={move}>Move and zoom</button>}</>}
      </div>
      <button type="button" className="primary wide" onClick={close}>Done</button>
    </Popup>
  );
}
