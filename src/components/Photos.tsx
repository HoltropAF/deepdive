// The photos of a dive: small ones next to each other, large when you tap one, and picking them in the form.
import { useRef, useState } from "react";
import { MOST, shrink, usePhotos, type Photo } from "../photos";
import { newId } from "../screens/GroupForm";
import { Icon } from "./Icon";
import { Popup } from "./Popup";

export function PhotoStrip({ names }: { names?: string[] }) {
  const photos = usePhotos(names);
  const [at, setAt] = useState(-1);
  if (!names?.length) return null;
  const one = photos[at];
  return <>
    <div className="photos">{photos.map(({ name, data }, index) => <button type="button" key={name} aria-label={`Photo ${index + 1} of ${photos.length}`} onClick={() => setAt(index)}><img src={data} alt="" /></button>)}{photos.length < names.length && <p className="tip">{names.length - photos.length} not on this device yet</p>}</div>
    {one && <Popup title={photos.length > 1 ? `Photo ${at + 1} of ${photos.length}` : "Photo"} className="photo-card" onClose={() => setAt(-1)}>
      <img src={one.data} alt={`Photo ${at + 1}`} />
      <div className="actions">{photos.length > 1 && <button type="button" className="plain" onClick={() => setAt((at + 1) % photos.length)}>Next photo</button>}<button type="button" className="primary" onClick={() => setAt(-1)}>Close</button></div>
    </Popup>}
  </>;
}

export function PhotoPick({ photos, onChange }: { photos: Photo[]; onChange: (photos: Photo[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const pick = async (files: File[]) => {
    const room = MOST - photos.length;
    setMessage("One moment…");
    const added: Photo[] = [];
    let wrong = 0;
    for (const file of files.slice(0, room)) try { added.push({ name: newId(), data: await shrink(file) }); } catch { wrong++; }
    onChange([...photos, ...added]);
    setMessage(wrong ? "This browser can’t open that picture. Try a JPEG or a screenshot of it." : files.length > room ? `At most ${MOST} photos, so the rest stayed out.` : "");
  };
  return (
    <fieldset><legend>Photos</legend>
      <div className="photos">
        {photos.map((one, index) => <span key={one.name}><img src={one.data} alt={`Photo ${index + 1}`} /><button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => { onChange(photos.filter((other) => other !== one)); setMessage(""); }}><Icon name="close" size={16} /></button></span>)}
        {photos.length < MOST && <button type="button" className="add-photo" onClick={() => input.current?.click()}><Icon name="plus" size={20} />{photos.length ? "Another" : `Add up to ${MOST}`}</button>}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden aria-label="Photos" onChange={(event) => { const files = [...(event.target.files || [])]; event.target.value = ""; if (files.length) void pick(files); }} />
      {message && <p className="tip" role="status">{message}</p>}
    </fieldset>
  );
}
