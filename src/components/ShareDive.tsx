import { useEffect, useRef, useState } from "react";
import type { Dive } from "../dives";
import { usePhotos } from "../photos";
import { Scene } from "../scenes/Scene";
import { backdropOf, hasLights, placeOf } from "../scenes/places";
import { shareCard, type Shape } from "../shareCard";
import type { Log } from "../useLog";
import { Segmented } from "./Choice";
import { Popup } from "./Popup";
import { Stamp } from "./Stamp";

export function ShareDive({ log, dive, close }: { log: Log; dive: Dive; close: () => void }) {
  const [shape, setShape] = useState<Shape>("tall");
  const [picture, setPicture] = useState("drawing");
  const [card, setCard] = useState<{ file: File; url: string }>();
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const photos = usePhotos(dive.photos);
  const photo = photos.find((one) => one.name === picture)?.data;
  const group = log.groups.find((one) => one.id === dive.group);
  useEffect(() => {
    let here = true;
    let url = "";
    setCard(undefined);
    const often = (name: string) => log.animals.find((one) => one.name.toLowerCase() === name.toLowerCase())?.dives.length || 0;
    void shareCard({ dive, number: log.numbers.get(dive.id), shape, photo, often, scene: stage.current!.querySelector<SVGSVGElement>(".scene>svg"), stamp: stage.current!.querySelector<SVGSVGElement>(".stamp") })
      .then((file) => { if (!here) return; if (!file) return setFailed(true); url = URL.createObjectURL(file); setCard({ file, url }); }).catch(() => here && setFailed(true));
    return () => { here = false; URL.revokeObjectURL(url); };
    // eslint-disable-next-line
  }, [shape, photo]);
  const canShare = Boolean(card && navigator.canShare?.({ files: [card.file] }));
  const save = () => { const link = document.createElement("a"); link.href = card!.url; link.download = card!.file.name; link.click(); };
  const share = () => void navigator.share({ files: [card!.file] }).then(close).catch((error: Error) => { if (error.name !== "AbortError") save(); });
  return (
    <Popup title="Share this dive" className="share-card" onClose={close}>
      <div className="share-stage" ref={stage} aria-hidden="true"><Scene place={placeOf([dive], group)} tall={backdropOf(dive, group)} lights={hasLights(dive)}>{group && <Stamp group={group} dives={log.dives.filter((one) => one.group === group.id)} />}</Scene></div>
      <div className={`share-preview ${shape}`}>{card ? <img src={card.url} alt="The picture you share" /> : <p role="status">{failed ? "The picture could not be made in this browser." : "Drawing your dive…"}</p>}</div>
      <Segmented label="Shape" value={shape} options={[{ value: "tall", label: "Story" }, { value: "square", label: "Square" }]} onChange={(next) => setShape(next as Shape)} />
      {photos.length > 0 && <Segmented label="Picture" value={picture} options={[{ value: "drawing", label: "Drawing" }, ...photos.map((one, index) => ({ value: one.name, label: photos.length > 1 ? `Photo ${index + 1}` : "Photo" }))]} onChange={setPicture} />}
      <p className="tip">Your note and your buddy are not on it.</p>
      <div className="actions"><button type="button" className="plain" disabled={!card} onClick={canShare ? save : close}>{canShare ? "Save" : "Close"}</button><button type="button" className="primary" disabled={!card} onClick={canShare ? share : save}>{canShare ? "Share" : "Save picture"}</button></div>
    </Popup>
  );
}
