// Copy the instructions, give them to an AI, paste its answer. The app itself sends nothing.
import { useState } from "react";

export function AiSteps({ prompt, give, read }: { prompt: string; give: string; read: (answer: string) => void }) {
  const [copied, setCopied] = useState<{ yes: boolean; prompt: string }>();
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState("");
  // Other words in the instructions means you have to copy them again.
  const now = copied?.prompt === prompt ? copied : undefined;
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setCopied({ yes: true, prompt }); } catch { setCopied({ yes: false, prompt }); } };
  const check = () => { try { read(answer); setWrong(""); } catch (error) { setWrong((error as Error).message); } };
  return <>
    <ol className="steps">
      <li><b>Copy the instructions</b><button type="button" className="plain" onClick={() => void copy()}>{now?.yes ? "Copied" : "Copy"}</button></li>
      <li><b>{give}</b><small>Claude, ChatGPT or Gemini, whichever you use. What you send there is read by that AI.</small></li>
      <li><b>Paste its whole answer here</b></li>
    </ol>
    {now && !now.yes && <textarea readOnly value={prompt} aria-label="The instructions" onFocus={(event) => event.target.select()} />}
    <textarea value={answer} onChange={(event) => { setAnswer(event.target.value); setWrong(""); }} placeholder="The answer of the AI" aria-label="The answer of the AI" />
    {wrong && <p role="alert">{wrong}</p>}
    <button type="button" className="primary" disabled={!answer.trim()} onClick={check}>See what is in it</button>
  </>;
}
