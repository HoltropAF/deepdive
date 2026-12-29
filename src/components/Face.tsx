// The puffer fish of the logo, in four moods.
import { useId } from "react";
import puffer from "../assets/logo/puffer.svg?raw";
import { feelings } from "../screens/words";

const smile = '<path d="M226 284Q240 301 256 301T286 284"/>';
const mouths: Record<string, string> = {
  great: '<path d="M222 282Q256 292 290 282Q284 322 256 322T222 282z" fill="#fff"/>', good: smile,
  okay: '<path d="M232 294H280"/>', bad: '<path d="M230 304Q256 280 282 304"/>',
};
// The mouth is drawn larger than in the logo, so that a mood can be told apart in a list too.
export function Face({ feel, size, quiet }: { feel: string; size: number; quiet?: boolean }) {
  const id = `fish${useId().replace(/\W/g, "")}`;
  const drawing = puffer.replace('<g stroke="#8a463e" stroke-width="8"', '<g transform="translate(256 300) scale(1.55) translate(-256 -296)" stroke="#8a463e" stroke-width="8.5"').replace(smile, mouths[feel] || smile).replace(/(id="|url\(#)/g, `$1${id}`);
  return <span className="face" style={{ width: size, height: size }} {...(quiet ? { "aria-hidden": true } : { role: "img", "aria-label": `It was ${feelings[feel]}` })} dangerouslySetInnerHTML={{ __html: drawing }} />;
}
