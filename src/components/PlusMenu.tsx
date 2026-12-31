// The plus in Logs. It asks what you want to add: a dive you made, or a trip that is still to come.
import { useState } from "react";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";

export function PlusMenu({ add, plan }: { add: () => void; plan: () => void }) {
  const [open, setOpen] = useState(false);
  const go = (what: () => void) => { setOpen(false); what(); };
  return <>
    <button type="button" className="add" aria-label="Add" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="plus" size={28} /></button>
    {open && <div className="backdrop plus-back" onClick={() => setOpen(false)}>
      <Dialog className="plus-menu" onClose={() => setOpen(false)} aria-label="Add">
        <button type="button" onClick={() => go(plan)}><span>Plan a trip</span><i><Icon name="trip" size={22} /></i></button>
        <button type="button" onClick={() => go(add)}><span>Log a dive</span><i><Icon name="wave" size={22} /></i></button>
        <button type="button" className="add" aria-label="Close" onClick={() => setOpen(false)}><Icon name="plus" size={28} /></button>
      </Dialog>
    </div>}
  </>;
}
