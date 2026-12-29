// The picture you can share of a dive: its scene or your own photo, with the line, the animals and the stamp.
// Your note, your buddy and the photos you did not choose are never on it.
import logo from "../public/logo.svg?url";
import { spellDate, spellTime, titleOf, type Dive } from "./dives";
import { heightAt, lineOf } from "./components/Water";
import { isLight, pictureOf } from "./wildlife";

export type Shape = "tall" | "square";
const load = (src: string) => new Promise<HTMLImageElement | null>((resolve) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => resolve(null); image.src = src; });

// A drawing of the page as a picture, with the colours its style gives it written out.
const styles = ["fill", "stroke", "stroke-width", "opacity", "fill-opacity", "stroke-opacity", "stop-color", "stop-opacity", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "display", "font-family", "font-weight"];
function drawn(svg: SVGSVGElement, wide: number, high: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const to = [copy, ...copy.querySelectorAll("*")];
  [svg, ...svg.querySelectorAll("*")].forEach((element, index) => { const style = getComputedStyle(element); to[index].setAttribute("style", styles.map((name) => `${name}:${style.getPropertyValue(name).replaceAll('"', "'")}`).join(";")); });
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(wide));
  copy.setAttribute("height", String(high));
  return load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
}

function wrap(pen: CanvasRenderingContext2D, text: string, width: number, most: number) {
  const lines = [""];
  for (const word of text.split(/\s+/)) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (!lines.at(-1) || pen.measureText(next).width <= width) lines[lines.length - 1] = next;
    else if (lines.length < most) lines.push(word);
    else { lines[lines.length - 1] += "…"; break; }
  }
  return lines;
}

export async function shareCard({ dive, number, shape, photo, often, scene, stamp }: { dive: Dive; number?: number; shape: Shape; photo?: string; often: (name: string) => number; scene: SVGSVGElement | null; stamp: SVGSVGElement | null }): Promise<File | null> {
  const [W, H] = [1080, shape === "tall" ? 1920 : 1080];
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [W, H];
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  await document.fonts.load("700 80px Gelasio").catch(() => undefined);
  const line = lineOf(dive, often);
  // Where each part goes, for the two shapes.
  const at = shape === "tall" ? { photo: 1200, title: 196, big: 96, main: [540, 700, 560], line: 1090, k: 2.7, bead: 62, stats: 1610, foot: 1810 } : { photo: 640, title: 130, big: 74, main: [560, 440, 370], line: 566, k: 1.75, bead: 46, stats: 868, foot: 1016 };
  const hue = getComputedStyle(document.documentElement).getPropertyValue("--h").trim() || "191";
  const deep = dive.night ? "#040817" : `hsl(${hue} 72% 7%)`;
  const cover = (image: HTMLImageElement, high: number) => { const scale = Math.max(W / image.width, high / image.height); pen.drawImage(image, (W - image.width * scale) / 2, (high - image.height * scale) / 2, image.width * scale, image.height * scale); };
  const shade = (from: number, to: number, first: string, last: string) => { const paint = pen.createLinearGradient(0, from, 0, to); paint.addColorStop(0, first); paint.addColorStop(1, last); pen.fillStyle = paint; pen.fillRect(0, Math.min(from, to), W, to === H || from > to ? Math.abs(to - from) : H - from); };
  const clear = deep.startsWith("#") ? "#04081700" : `hsl(${hue} 72% 7% / 0)`;
  pen.fillStyle = deep;
  pen.fillRect(0, 0, W, H);

  const mine = photo ? await load(photo) : null;
  if (mine) {
    pen.save(); pen.beginPath(); pen.rect(0, 0, W, at.photo); pen.clip(); cover(mine, at.photo); pen.restore();
    const paint = pen.createLinearGradient(0, at.photo * 0.72, 0, at.photo + 1);
    paint.addColorStop(0, clear); paint.addColorStop(1, deep);
    pen.fillStyle = paint; pen.fillRect(0, at.photo * 0.72, W, at.photo * 0.28 + 2);
  } else {
    const back = scene && await drawn(scene, 1080, Math.round((1080 * scene.viewBox.baseVal.height) / scene.viewBox.baseVal.width));
    if (back) cover(back, H);
    const paint = pen.createLinearGradient(0, H * 0.5, 0, H * 0.86);
    paint.addColorStop(0, clear); paint.addColorStop(1, deep);
    pen.fillStyle = paint; pen.fillRect(0, H * 0.5, W, H * 0.5);
  }
  shade(H * 0.24, 0, "#02141a00", mine ? "#02141ac0" : "#02141a66");

  const picture = async (name: string, x: number, y: number, size: number, clearness = 1) => {
    const image = await load(pictureOf(name)!);
    if (!image) return;
    const scale = Math.min(size / image.width, (size * 0.8) / image.height);
    pen.save(); pen.globalAlpha = clearness; pen.shadowColor = "#02141a80"; pen.shadowBlur = 26; pen.shadowOffsetY = 12;
    pen.drawImage(image, x - (image.width * scale) / 2, y - (image.height * scale) / 2, image.width * scale, image.height * scale);
    pen.restore();
  };
  if (!mine) {
    // The one you met the least often is in the middle, the others stay further away.
    const [first, second, third] = [...dive.animals].filter((name) => pictureOf(name) && !isLight(name)).sort((a, b) => often(a) - often(b));
    const [x, y, size] = at.main;
    if (second) await picture(second, x - size * 0.62, y + size * 0.4, size * 0.4, 0.9);
    if (third) await picture(third, x + size * 0.66, y - size * 0.32, size * 0.34, 0.85);
    if (first) await picture(first, x, y, size);
  }

  pen.fillStyle = "#fff"; pen.strokeStyle = "#dff8ff"; pen.textBaseline = "alphabetic";
  pen.shadowColor = "#02141ac0"; pen.shadowBlur = 16;
  const words = (text: string, x: number, y: number, font: string, align: CanvasTextAlign = "left") => { pen.font = font; pen.textAlign = align; pen.fillText(text, x, y); };
  const sans = (size: number, weight = 600) => `${weight} ${size}px Inter, "Segoe UI", Roboto, system-ui, sans-serif`;
  const mark = stamp && await drawn(stamp, 480, 480);
  words([spellDate(dive.date), number && `Dive ${number}`, dive.night && "Night dive"].filter(Boolean).join("  ·  "), 68, at.title - at.big * 1.02, sans(shape === "tall" ? 36 : 31));
  pen.font = `700 ${at.big}px Gelasio, Georgia, serif`;
  const lines = wrap(pen, titleOf(dive), W - 136 - (mark ? 250 : 0), 2);
  lines.forEach((text, index) => words(text, 66, at.title + index * at.big * 1.08, `700 ${at.big}px Gelasio, Georgia, serif`));
  if (dive.area && dive.area !== titleOf(dive)) words(dive.area, 68, at.title + (lines.length - 1) * at.big * 1.08 + at.big * 0.62, sans(shape === "tall" ? 38 : 33));
  if (mark) { const size = shape === "tall" ? 240 : 206; pen.save(); pen.translate(W - 54 - size / 2, 56 + size / 2); pen.rotate(-0.17); pen.drawImage(mark, -size / 2, -size / 2, size, size); pen.restore(); }

  // The line of the dive, with the three animals on it.
  pen.save();
  pen.translate(0, at.line); pen.scale(W / 320, at.k);
  const under = new Path2D(`${line.path}V${line.bottom + 60}H0z`);
  pen.shadowColor = "transparent";
  const paint = pen.createLinearGradient(0, 14, 0, line.bottom + 60);
  paint.addColorStop(0, "#ffffff26"); paint.addColorStop(1, "#ffffff00");
  pen.fillStyle = paint; pen.fill(under);
  pen.restore();
  const real = new Path2D();
  real.addPath(new Path2D(line.path), new DOMMatrix([W / 320, 0, 0, at.k, 0, at.line]));
  pen.lineWidth = 8; pen.lineCap = "round"; pen.strokeStyle = `hsl(${hue} 60% 72%)`; pen.stroke(real);
  for (const [index, name] of line.animals.entries()) {
    const [x, y] = [(line.spots[index] * W) / 320, at.line + heightAt(line.curves, line.spots[index]) * at.k];
    const ball = pen.createRadialGradient(x - at.bead * 0.35, y - at.bead * 0.45, 2, x, y, at.bead);
    ball.addColorStop(0, "#d9f6fa"); ball.addColorStop(0.22, `hsl(${hue} 50% 34%)`); ball.addColorStop(1, `hsl(${hue} 62% 17%)`);
    pen.beginPath(); pen.arc(x, y, at.bead, 0, 7); pen.fillStyle = ball; pen.fill(); pen.lineWidth = 4; pen.strokeStyle = "#dff8ff"; pen.stroke();
    if (pictureOf(name) && !isLight(name)) await picture(name, x, y, at.bead * 1.5);
    else { pen.fillStyle = "#fff"; words(name[0].toUpperCase(), x, y + at.bead * 0.28, `700 ${at.bead * 0.9}px Gelasio, Georgia, serif`, "center"); }
  }

  pen.fillStyle = "#fff";
  const facts = [[dive.depth !== undefined && `${dive.depth} m`, "deepest"], [dive.minutes !== undefined && spellTime(dive.minutes), "under water"], [dive.animals.length > 0 && String(dive.animals.length), dive.animals.length === 1 ? "kind of animal" : "kinds of animals"]].filter(([value]) => value) as Array<[string, string]>;
  facts.forEach(([value, name], index) => { const x = (W / facts.length) * (index + 0.5); words(value, x, at.stats, `700 ${shape === "tall" ? 72 : 56}px Gelasio, Georgia, serif`, "center"); words(name, x, at.stats + (shape === "tall" ? 50 : 40), sans(shape === "tall" ? 33 : 28, 500), "center"); });
  const sign = await load(logo);
  const size = shape === "tall" ? 100 : 70;
  pen.font = `700 ${size * 0.58}px Gelasio, Georgia, serif`;
  const wide = size + 20 + pen.measureText("deepdive").width;
  if (sign) pen.drawImage(sign, (W - wide) / 2, at.foot - size / 2, size, size);
  words("deepdive", (W - wide) / 2 + size + 20, at.foot + size * 0.17, `700 ${size * 0.58}px Gelasio, Georgia, serif`);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  return blob && new File([blob], `${titleOf(dive).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "dive"}.jpg`, { type: "image/jpeg" });
}
