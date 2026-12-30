import { useState } from "react";
import { AnimalCard } from "../components/AnimalCard";
import { Table } from "../components/Deep";
import { Dialog } from "../components/Dialog";
import { Icon } from "../components/Icon";
import { LogPage } from "../components/LogPage";
import { ShareDive } from "../components/ShareDive";
import { useLeave } from "../components/useLeave";
import { titleOf, type Dive } from "../dives";
import type { Log } from "../useLog";
import { linesOf } from "./told";

export type DiveView = { log: Log; dive: Dive; close: () => void; edit: () => void; openGroup: (id: string) => void; show: (dive: Dive) => void };
// The short version: straight into your logbook, with everything about the dive on its first page. DiveStory is the long one.
export function DiveSheet({ log, dive, close, edit, openGroup, show }: DiveView) {
  const [card, setCard] = useState("");
  const [sharing, setSharing] = useState(false);
  const leave = useLeave(close);
  return (
    <div className="backdrop">
      <Dialog as="article" className={`sheet dive-down recap only-book ${dive.night ? "night" : ""}`} onClose={close} {...leave} aria-label={titleOf(dive)}>
        <div className="form-bar"><button type="button" className="close" onClick={() => setSharing(true)} aria-label="Share this dive"><Icon name="share" size={19} /></button><button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button></div>
        <section className="table">
          <Table />
          <div className="table-head"><h2>In your logbook</h2><button type="button" onClick={edit}><Icon name="pen" size={16} />Edit</button></div>
          <LogPage log={log} dive={dive} edit={edit} show={setCard} lines={linesOf(log, dive, openGroup)} />
          <button type="button" className="deeper" onClick={close}>Close your logbook<i aria-hidden="true" /></button>
        </section>
        <div className="tail" />
      </Dialog>
      {sharing && <ShareDive log={log} dive={dive} close={() => setSharing(false)} />}
      {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={(other) => { setCard(""); if (other.id !== dive.id) show(other); }} />}
    </div>
  );
}
