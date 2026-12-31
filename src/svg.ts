// A drawing from outside is only shown as a picture, and only what draws comes through: no scripts, no links, no styles, no text.
const tags = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "polygon", "polyline", "line", "defs", "linearGradient", "radialGradient", "stop", "clipPath"]);
const names = /^(id|d|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|fx|fy|width|height|points|transform|fill|fill-opacity|fill-rule|clip-rule|clip-path|stroke|stroke-width|stroke-opacity|stroke-linecap|stroke-linejoin|stroke-dasharray|opacity|offset|stop-color|stop-opacity|gradientUnits|gradientTransform|viewBox)$/;
const MOST = 40_000;

export function cleanSvg(raw: unknown): string {
  if (typeof raw !== "string" || raw.length > MOST) return "";
  const inside = /<svg\b[\s\S]*<\/svg>/i.exec(raw)?.[0];
  if (!inside || !/viewBox\s*=/.test(inside)) return "";
  const open: string[] = [];
  let out = "", shapes = 0;
  for (const [, close, tag, rest] of inside.matchAll(/<(\/?)([a-zA-Z]+)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    // Anything else, with everything in it, means this is not just a drawing.
    if (!tags.has(tag)) return "";
    if (close) { if (open.pop() !== tag) return ""; out += `</${tag}>`; continue; }
    let words = "";
    for (const [, name, one, two] of rest.matchAll(/([a-zA-Z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      const value = (one ?? two).trim();
      if (names.test(name) && !/[<>&"]/.test(value) && (!/url\s*\(/i.test(value) || /^url\(#[\w-]+\)$/.test(value))) words += ` ${name}="${value}"`;
    }
    if (tag === "svg") { if (out) return ""; words = ` xmlns="http://www.w3.org/2000/svg"${words.replace(/ (width|height)="[^"]*"/g, "")} width="480" height="480"`; }
    if (/^(path|circle|ellipse|rect|polygon|polyline|line)$/.test(tag)) shapes++;
    const alone = /\/\s*$/.test(rest);
    if (!alone) open.push(tag);
    out += `<${tag}${words}${alone ? "/" : ""}>`;
  }
  return !open.length && shapes > 1 ? out : "";
}
export const svgUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (sign) => `%${sign.charCodeAt(0).toString(16)}`)}`;
