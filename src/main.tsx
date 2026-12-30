import { createRoot } from "react-dom/client";
import { App } from "./App";
import { restOutOfSight } from "./rest";
import { applyLook, followDevice } from "./settings";
import { startUpdates } from "./updates";
import "./styles/index.css";

applyLook();
followDevice();
restOutOfSight();
startUpdates();
createRoot(document.getElementById("root")!).render(<App />);
