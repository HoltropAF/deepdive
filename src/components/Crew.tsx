// Your buddies, each in a place under water, or on your own photo of the two of you.
import type { ReactNode } from "react";
import { countriesOf, type Shelved } from "../library";
import { usePhotos } from "../photos";
import { FitPhoto } from "./FitPhoto";
import { Icon } from "./Icon";

const places = (names: string[]) => (names.length > 3 ? `${names.length} countries` : names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
export function Crew({ people, sceneOf, choose }: { people: Shelved[]; sceneOf: (one: Shelved) => ReactNode; choose: (one: Shelved) => void }) {
  const photos = usePhotos(people.flatMap((one) => one.card?.photo || []));
  return <div className="crew">{people.map((one) => {
    const many = one.dives.length, photo = photos.find(({ name }) => name === one.card?.photo);
    return (
      <button type="button" key={one.name} onClick={() => choose(one)}>
        <span className="own">{photo ? <FitPhoto src={photo.data} fit={one.card?.strip} /> : sceneOf(one)}</span>
        <span className="name"><b>{one.name}{one.card?.again && <Icon name="heart" size={16} />}</b><small>{many ? `${many} ${many === 1 ? "dive" : "dives"} together` : "Not dived yet"}</small>{many > 0 && <small>{places(countriesOf(one.dives))}</small>}</span>
      </button>
    );
  })}</div>;
}
// All of them in one line. The last part opens who you only met along the way.
export function CrewBar({ people, show }: { people: Shelved[]; show: () => void }) {
  const [own, passing] = [people.filter((one) => !one.passing), people.filter((one) => one.passing)];
  const together = new Set(own.flatMap((one) => one.dives)).size, met = passing.reduce((sum, one) => sum + Math.max(1, one.dives.length), 0);
  return (
    <div className="crew-bar">
      <span><b>{own.length}</b>{own.length === 1 ? "buddy" : "buddies"}</span>
      <span><b>{together}</b>{together === 1 ? "dive together" : "dives together"}</span>
      {met > 0 && <button type="button" onClick={show}><b>{met}</b><span>met along the way ›</span></button>}
    </div>
  );
}
