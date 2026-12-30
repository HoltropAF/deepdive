// Your buddies, each in the water with who you met together. With your own photo of the two of you, that one is there instead.
import { countriesOf, friendsOf, type Shelved } from "../library";
import { usePhotos } from "../photos";
import { pictureOf } from "../wildlife";
import { Icon } from "./Icon";
import { Swimmer } from "./Portraits";

const places = (names: string[]) => (names.length > 3 ? `${names.length} countries` : names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
export function Crew({ people, lookOf, choose }: { people: Shelved[]; lookOf: (one: Shelved) => number | undefined; choose: (one: Shelved) => void }) {
  const photos = usePhotos(people.flatMap((one) => one.card?.photo || []));
  return <div className="crew">{people.map((one, index) => {
    const many = one.dives.length, photo = photos.find(({ name }) => name === one.card?.photo);
    return (
      <button type="button" key={one.name} data-water={index % 3} onClick={() => choose(one)}>
        {photo ? <img className="own" src={photo.data} alt="" /> : <span className="pals" aria-hidden="true"><Swimmer name={one.name} look={lookOf(one)} />{friendsOf(one.dives, 2).map((name) => <img src={pictureOf(name)} alt="" key={name} />)}</span>}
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
