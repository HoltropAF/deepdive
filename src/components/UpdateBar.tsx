// A new version is ready. It never starts by itself: you choose now, or later in Settings.
import { useState } from "react";
import { applyUpdate, later, useUpdate } from "../updates";

export function UpdateBar() {
  const update = useUpdate();
  const [busy, setBusy] = useState(false);
  if (!update || update.later) return null;
  return (
    <aside className="update-bar" role="status">
      <img src="/logo.svg" alt="" />
      <p><b>{update.version ? `${update.version} is ready` : "A new version is ready"}</b><small>{busy ? "One moment…" : "Update when you like"}</small></p>
      <button type="button" className="not-now" onClick={later} disabled={busy}>Later</button>
      <button type="button" className="now" onClick={() => { setBusy(true); void applyUpdate(); }} disabled={busy}>Update</button>
    </aside>
  );
}
