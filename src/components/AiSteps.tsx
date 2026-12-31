// Copy the instructions, give them to an AI, paste its answer. The app itself sends nothing. Only the next thing to do is bright.
import { useState } from "react";
import { Icon } from "./Icon";

export function AiSteps({ prompt, give, read }: { prompt: string; give: string; read: (answer: string) => void }) {
  const [copied, setCopied] = useState<{ yes: boolean; prompt: string }>();
  // Undefined until you want to paste it yourself, or your browser can't do it for you.
  const [answer, setAnswer] = useState<string>();
  const [wrong, setWrong] = useState("");
  // Other words in the instructions means you have to copy them again.
  const now = copied?.prompt === prompt ? copied : undefined;
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setCopied({ yes: true, prompt }); } catch { setCopied({ yes: false, prompt }); } };
  const check = (text: string) => { try { read(text); setWrong(""); } catch (error) { setWrong((error as Error).message); } };
  const paste = async () => {
    let text = "";
    try { text = await navigator.clipboard.readText(); } catch { return setAnswer(""); }
    if (text.trim() === prompt.trim()) return setWrong("That is still the text for the AI. Copy the answer it gives you, and tap Paste again.");
    if (text.trim()) check(text); else setWrong("There is nothing to paste yet. Copy the whole answer of the AI first.");
  };
  return <>
    <ol className="steps">
      <li data-done={now?.yes || undefined}><button type="button" className={`step ${now ? "" : "next"}`} onClick={() => void copy()}><Icon name={now?.yes ? "done" : "copy"} size={18} />{now?.yes ? "Copied" : "Copy the text"}</button>
        {now && !now.yes && <textarea readOnly value={prompt} aria-label="The instructions" onFocus={(event) => event.target.select()} />}</li>
      <li><b>{give}</b><small>Claude, ChatGPT or Gemini, whichever you use. It reads what you send there.</small></li>
      <li>{answer === undefined ? <><button type="button" className={`step ${now ? "next" : ""}`} onClick={() => void paste()}><Icon name="paste" size={18} />Paste its answer</button><button type="button" className="by-hand" onClick={() => setAnswer("")}>or put it in yourself</button></>
        : <><textarea value={answer} autoFocus onChange={(event) => { setAnswer(event.target.value); setWrong(""); }} placeholder="The whole answer, with its code block" aria-label="The answer of the AI" /><button type="button" className="step next" disabled={!answer.trim()} onClick={() => check(answer)}>See what is in it</button></>}
        {wrong && <p role="alert">{wrong}</p>}</li>
    </ol>
  </>;
}
