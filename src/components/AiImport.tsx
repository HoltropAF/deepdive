// Lets an AI write out your dives. The app only makes the prompt and reads the answer: it sends nothing itself.
import { useState } from "react";
import { prompt, readAnswer, type FromAi } from "../aiDives";
import { spellDate, titleOf } from "../dives";
import { newId } from "../screens/GroupForm";
import type { Log } from "../useLog";
import { AiSteps } from "./AiSteps";
import { Popup } from "./Popup";

export function AiImport({ log, close }: { log: Log; close: () => void }) {
  const [found, setFound] = useState<FromAi>();
  const many = found?.dives.length || 0;
  return (
    <Popup title={found ? (many ? `${many} ${many === 1 ? "dive" : "dives"} found` : "Nothing new") : "Let AI fill in your dives"} className="ai-card" onClose={close}>
      {found ? <>
        <ul className="rows found">{found.dives.map((dive) => <li className="row" key={dive.id}><b>{titleOf(dive)}</b><em>{[spellDate(dive.date), dive.depth !== undefined && `${dive.depth} m`].filter(Boolean).join(" · ")}</em></li>)}</ul>
        {found.groups.length > 0 && <p>In {found.groups.map((group) => group.name).join(" and ")}.</p>}
        {found.there > 0 && <p>{found.there} {found.there === 1 ? "was" : "were"} already in your log.</p>}
        {found.problems.length > 0 && <p role="alert">{found.problems.join(". ")}.</p>}
        <div className="actions"><button type="button" className="plain" onClick={() => setFound(undefined)}>Back</button>{many ? <button type="button" className="primary" onClick={() => { if (log.addAll(found.dives, found.groups)) close(); }}>Add {many === 1 ? "this dive" : `all ${many}`}</button> : <button type="button" className="primary" onClick={close}>Close</button>}</div>
      </> : <>
        <AiSteps prompt={prompt} give="Give them to an AI, with your screenshots or photos of your logbook" read={(answer) => setFound(readAnswer(answer, log.dives, log.groups, newId))} />
      </>}
    </Popup>
  );
}
