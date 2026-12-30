// Your buddies as photos in a logbook: who they are, how often you dived together and where, and who you met.
import type { ReactNode } from "react";
import { countriesOf, friendsOf, type Shelved } from "../library";
import { pictureOf } from "../wildlife";
import { Icon } from "./Icon";

const list = (names: string[]) => (names.length > 2 ? `${names.length} countries` : names.join(" and "));
export function Album({ people, face, choose }: { people: Shelved[]; face: (one: Shelved) => ReactNode; choose: (one: Shelved) => void }) {
  return <div className="album">{people.map((one) => {
    const many = one.dives.length;
    return (
      <button type="button" key={one.name} onClick={() => choose(one)}>
        <span className="snap" aria-hidden="true">{friendsOf(one.dives, 2).map((name) => <img src={pictureOf(name)} alt="" key={name} />)}{face(one)}</span>
        <b>{one.name}{one.card?.again && <Icon name="heart" size={15} />}</b>
        <small>{many ? `${many} ${many === 1 ? "dive" : "dives"}` : "Not dived yet"}</small>
        {many > 0 && <small>{list(countriesOf(one.dives))}</small>}
      </button>
    );
  })}</div>;
}
