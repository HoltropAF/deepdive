// Once in a long while a whale shark swims by, far away.
import { useState } from "react";
import { pictureOf } from "../wildlife";

const asked = new URLSearchParams(window.location.search).has("visitor");
let been = false;
export function Visitor({ found }: { found: () => void }) {
  const [here, setHere] = useState(() => { const comes = asked || (!been && Math.random() < 1 / 14); if (comes) been = true; return comes; });
  if (!here) return null;
  return <button type="button" className="visitor" aria-label="A large shadow in the distance" tabIndex={-1} onClick={() => { setHere(false); found(); }} onAnimationEnd={(event) => event.target === event.currentTarget && setHere(false)}><img src={pictureOf("Whale shark")} alt="" /></button>;
}
