// The dive schools of your Library, each at its own jetty: the country on the sign, and who you met with them in the water.
import { countBy, met, type Group } from "../dives";
import type { Shelved } from "../library";
import { plain } from "../names";
import { isLight, pictureOf } from "../wildlife";
import { Icon } from "./Icon";
import { shopOf, Shopfront } from "./Portraits";

// With more than this it becomes a list by country, so you don't have to scroll forever.
const ROOM = 6;
const month = (date: string) => new Date(`${date}T12:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const dived = (one: Shelved) => (one.dives.length ? `${one.dives.length} ${one.dives.length === 1 ? "dive" : "dives"} · ${month(one.dives[0].date)}` : "Not dived yet");
const mostly = (one: Shelved, is: (dive: Shelved["dives"][number]) => boolean) => one.dives.filter(is).length * 2 > one.dives.length;
// The sky is the same for everyone in one country.
const skyOf = (where: string) => [...plain(where)].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 4;

export function Harbours({ list, groups, choose }: { list: Shelved[]; groups: Group[]; choose: (one: Shelved) => void }) {
  const courses = (one: Shelved) => [...new Set(one.dives.map((dive) => groups.find((group) => group.id === dive.group && group.kind === "course")?.name).filter(Boolean))].join(", ");
  const shop = (one: Shelved) => <Shopfront look={shopOf(one)} />;
  if (list.length > ROOM) return <div className="school-list">{countBy(list.map((one) => ({ ...one.dives[0], area: one.where })), (one) => one.area || "Not dived yet").map(([where]) => <section key={where}><h2>{where}</h2>{list.filter((one) => (one.where || "Not dived yet") === where).map((one) => <button type="button" key={one.name} onClick={() => choose(one)}>{shop(one)}<span><b>{one.name}</b><small>{dived(one)}</small>{courses(one) && <small>{courses(one)}</small>}</span>{one.card?.again && <Icon name="heart" size={20} />}</button>)}</section>)}</div>;
  return <div className="harbours">{list.map((one, index) => {
    const friends = met(one.dives).filter(({ name }) => pictureOf(name) && !isLight(name)).sort((a, b) => b.dives.length - a.dives.length).slice(0, 3);
    return (
      <button type="button" key={one.name} className="harbour" data-side={index % 2 ? "left" : "right"} data-sky={mostly(one, (dive) => dive.night === true) ? "night" : skyOf(one.where)} onClick={() => choose(one)}>
        <svg className="waves" viewBox="0 0 340 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7q21-7 42 0t43 0 42 0 43 0 42 0 43 0 42 0 43 0V14H0z" /></svg>
        <span className="deck" aria-hidden="true"><i /><i /><i /><i /></span>
        {(one.where || one.card?.again) && <span className="sign">{one.where}{one.card?.again && <Icon name="heart" size={15} />}</span>}
        {shop(one)}
        <span className="name"><b>{one.name}</b><small>{dived(one)}</small>{courses(one) && <small>{courses(one)}</small>}</span>
        <span className="friends" aria-hidden="true">{friends.map(({ name }) => <img src={pictureOf(name)} alt="" key={name} />)}</span>
      </button>
    );
  })}</div>;
}
