// Which course did you do? The ones of PADI or SSI, their specialties while you type, and anything else you add yourself.
import { useRef, useState } from "react";
import { plain } from "../names";
import { coursesNow, extrasNow, modulesNow, names, type Agency } from "../training";
import { Icon } from "./Icon";
import { Popup } from "./Popup";

export function PickCourse({ agency, many, pick, close }: { agency: Agency; many: boolean; pick: (course: string, name?: string, to?: number) => void; close: () => void }) {
  const [typed, setTyped] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const own = typed.trim(), fits = (name: string) => plain(name).includes(plain(own));
  const courses = coursesNow(agency).filter((one) => one.id !== "other" && fits(one.name));
  const extra = extrasNow(agency).filter((one) => one.course && fits(one.name)), about = (name: string) => extrasNow(agency).find((one) => one.name === name)?.about;
  const special = own ? modulesNow(agency).filter(fits).slice(0, 5) : [];
  const known = [...courses.map((one) => one.name), ...extra.map((one) => one.name), ...special].some((name) => plain(name) === plain(own));
  return (
    <Popup title={many ? `Which course of ${names[agency]}?` : "What did you do?"} onClose={close} className="courses">
      <input ref={field} className="own-course" aria-label="Course" value={typed} maxLength={80} placeholder="Type any course or specialty" autoComplete="off" onChange={(event) => setTyped(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && own) { event.preventDefault(); pick("other", own); } }} />
      {own ? !known && <button type="button" className="option new" onClick={() => pick("other", own)}><Icon name="plus" size={21} /><span><b>Add “{own}”</b><small>Your own, just as you typed it</small></span></button>
        : <button type="button" className="option new" onClick={() => field.current?.focus()}><Icon name="pen" size={21} /><span><b>Add your own</b><small>Not in the list? Type its name</small></span></button>}
      {courses.map((one) => <button type="button" className="option" key={one.id} onClick={() => pick(one.id)}><Icon name={one.icon} size={21} /><span><b>{one.name}</b><small>{one.about}</small></span></button>)}
      {extra.map((one) => <button type="button" className="option" key={one.name} onClick={() => pick("other", one.name, one.to)}><Icon name="course" size={21} /><span><b>{one.name}</b><small>{one.about || "Added by you"}</small></span></button>)}
      {special.map((name) => <button type="button" className="option" key={name} onClick={() => pick("specialty", name)}><Icon name="star" size={21} /><span><b>{name}</b><small>{about(name) || "Specialty"}</small></span></button>)}
    </Popup>
  );
}
