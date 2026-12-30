import { useState } from "react";
import { Animal } from "../components/Bits";
import { Popup } from "../components/Popup";
import { badgesOf, levelOf, levels, medalsOf, metals } from "../badges";
import { spellDate, titleOf, type Dive } from "../dives";
import { secretsOf } from "../secrets";
import type { Log } from "../useLog";

export function Badges({ log, open }: { log: Log; open: (dive: Dive) => void }) {
  const [chosen, setChosen] = useState("");
  const level = levelOf(log.points);
  const badges = badgesOf(log.dives, log.sightings);
  const medals = medalsOf(log.dives, log.sightings, new Map(log.groups.map((group) => [group.id, group.name])));
  const medal = medals.find((other) => other.name === chosen);
  const left = medal && medal.steps[medal.at + 1] - medal.count;
  const hidden = secretsOf(log.dives, log.profile.secrets || [], log.profile.birthday || "", log.profile.tries);
  const secret = hidden.find((other) => other.id === chosen);
  const one = badges.find((badge) => badge.name === chosen);
  return <>
    <div className="level">
      <Animal name={level.name} />
      <div><small>Level {level.at + 1}</small><h2>{level.name}</h2><div className="level-bar"><i style={{ width: `${level.part * 100}%` }} /></div><small>{level.next ? `${level.left} more to ${level.next.toLowerCase()}` : "The highest level there is"}</small></div>
    </div>
    <div className="level-steps" aria-hidden="true">{levels.map(([name], index) => <span key={name} className={index === level.at ? "now" : index > level.at ? "later" : ""}><Animal name={name} /></span>)}</div>
    <p className="tip">Every dive counts for one, and so does every kind of animal you meet.</p>
    <h2>Medals<small>{medals.reduce((sum, other) => sum + other.at + 1, 0)} of {medals.length * metals.length}</small></h2>
    <div className="badge-grid medals">{medals.map((other) => {
      const [from, to] = [other.steps[other.at] || 0, other.steps[other.at + 1]];
      return <button type="button" key={other.name} className={other.at < 0 ? "later" : ""} data-metal={metals[other.at]} onClick={() => setChosen(other.name)}><span style={{ "--part": to ? (other.count - from) / (to - from) : 1 } as React.CSSProperties}><Animal name={other.animal} /></span><b>{other.name}</b><small>{metals[other.at] || "Not yet"}</small></button>;
    })}</div>
    {medal && <Popup title={medal.name} onClose={() => setChosen("")} className="badge-card">
      <span className={`medal ${medal.at < 0 ? "later" : ""}`} data-metal={metals[medal.at]}><Animal name={medal.animal} /></span>
      <p>You have {medal.count} {medal.unit[medal.count === 1 ? 0 : 1]}.{left ? ` ${left} more for ${metals[medal.at + 1].toLowerCase()}.` : " That is the highest medal there is."}</p>
      <ol className="metals">{metals.map((metal, index) => <li key={metal} data-metal={metal} className={index > medal.at ? "ahead" : ""}><i>{medal.steps[index]}</i>{metal}</li>)}</ol>
      <button type="button" className="plain" onClick={() => setChosen("")}>Close</button>
    </Popup>}
    <h2 className="next-head">Badges<small>{badges.filter((badge) => badge.got || badge.loose).length} of {badges.length}</small></h2>
    <div className="badge-grid">{badges.map((badge) => <button type="button" key={badge.name} className={badge.got || badge.loose ? "" : "later"} onClick={() => setChosen(badge.name)}><span><Animal name={badge.animal} /></span><b>{badge.name}</b></button>)}</div>
    {one && <Popup title={one.name} onClose={() => setChosen("")} className="badge-card">
      <span className={one.got || one.loose ? "" : "later"}><Animal name={one.animal} /></span>
      <p>{one.how}.</p>
      {one.got ? <div className="rows"><button type="button" className="row" onClick={() => { setChosen(""); open(one.got!); }}><b>{titleOf(one.got)}</b><em>{spellDate(one.got.date)} ›</em></button></div> : one.loose ? <p className="sub">Earned, on a dive you don’t remember.</p> : <p className="sub">Not yet. It will light up when you do.</p>}
      <button type="button" className="plain" onClick={() => setChosen("")}>Close</button>
    </Popup>}
    <h2 className="next-head">Secrets<small>{hidden.filter((other) => other.got).length} of {hidden.length}</small></h2>
    <div className="badge-grid">{hidden.map((other) => <button type="button" key={other.id} className={other.got ? "" : "later"} onClick={() => setChosen(other.id)}><span>{other.got ? <Animal name={other.animal} /> : <i className="animal" aria-hidden="true">?</i>}</span><b>{other.got ? other.name : "???"}</b>{Boolean(other.times) && <small>{other.times}×</small>}</button>)}</div>
    {secret && <Popup title={secret.got ? secret.name : "Still a secret"} onClose={() => setChosen("")} className="badge-card">
      <span className={secret.got ? "" : "later"}>{secret.got ? <Animal name={secret.animal} /> : <i className="animal" aria-hidden="true">?</i>}</span>
      <p>{secret.got ? secret.how : secret.hint}.</p>
      {secret.dive && <div className="rows"><button type="button" className="row" onClick={() => { setChosen(""); open(secret.dive!); }}><b>{titleOf(secret.dive)}</b><em>{spellDate(secret.dive.date)} ›</em></button></div>}
      <button type="button" className="plain" onClick={() => setChosen("")}>Close</button>
    </Popup>}
  </>;
}
