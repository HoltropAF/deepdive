// A family of animals: the ones from the part of the reef you tapped, then the ones that live elsewhere.
import { familyOf } from "../families";
import { titles, zoneOf, type Zone } from "../scenes/Reef";
import { isLight, everyAnimal, pictureOf } from "../wildlife";
import { Popup } from "./Popup";

export function FamilyCard({ name, zone, met, choose, close }: { name: string; zone: Zone; met: Array<{ name: string; dives: number }>; choose: (name: string) => void; close: () => void }) {
  const dives = new Map(met.map((one) => [one.name.toLowerCase(), one.dives]));
  const everyone = [...met.map((one) => one.name), ...everyAnimal().filter((one) => !dives.has(one.toLowerCase()))].filter((one) => familyOf(one) === name && !isLight(one));
  const zones = [zone, ...(["open", "reef", "sand"] as const).filter((one) => one !== zone)];
  return (
    <Popup title={name} onClose={close} className="family-card">
      <p className="sub">You met {everyone.filter((one) => dives.has(one.toLowerCase())).length} of {everyone.length}. Tap one for its card.</p>
      {zones.map((where) => {
        const here = everyone.filter((one) => zoneOf(one) === where);
        return here.length > 0 && (
          <section key={where}>
            <h3>{titles[where]}</h3>
            <div>{here.map((one) => {
              const times = dives.get(one.toLowerCase());
              return <button type="button" key={one} className={times ? "" : "yet"} onClick={() => choose(one)}><span>{pictureOf(one) ? <img src={pictureOf(one)} alt="" /> : <i>{one[0]?.toUpperCase()}</i>}</span><b>{one}</b><small>{times ? `${times} ${times === 1 ? "dive" : "dives"}` : "not yet"}</small></button>;
            })}</div>
          </section>
        );
      })}
      <button type="button" className="plain" onClick={close}>Close</button>
    </Popup>
  );
}
