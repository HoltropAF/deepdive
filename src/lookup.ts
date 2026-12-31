// Looks up a place at OpenStreetMap, only when you ask for it. It gets the words you typed and nothing else.
export type Match = { name: string; country: string; lon: number; lat: number; full: string };

export async function lookUp(words: string): Promise<Match[]> {
  const query = new URLSearchParams({ q: words, format: "jsonv2", limit: "5", addressdetails: "1", "accept-language": "en" });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
  if (!response.ok) throw new Error("no answer");
  const found = await response.json() as Array<{ name?: string; display_name: string; lat: string; lon: string; address?: { country?: string } }>;
  const list = found.map((one) => ({ name: one.name || one.display_name.split(",")[0], country: one.address?.country || "", lon: Number(one.lon), lat: Number(one.lat), full: one.display_name })).filter((one) => Number.isFinite(one.lon) && Number.isFinite(one.lat));
  // One island can come back as a village, a harbour and the island itself: the first is enough.
  return list.filter((one, index) => list.findIndex((other) => other.name === one.name && Math.hypot(other.lon - one.lon, other.lat - one.lat) < 0.3) === index);
}

// The squares of the street map around a point, for a still picture of it.
const SIZE = 256;
const across = (lon: number, zoom: number) => ((lon + 180) / 360) * 2 ** zoom * SIZE;
const down = (lat: number, zoom: number) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 2 ** zoom * SIZE;
// The closest look that has all of these places in it, and where each of them lies, counted from the middle.
export function viewOf(list: Array<{ lon: number; lat: number }>, wide: number, high: number) {
  const span = (all: number[]) => Math.max(...all) - Math.min(...all), middle = (all: number[]) => (Math.max(...all) + Math.min(...all)) / 2;
  let zoom = 7;
  while (zoom > 0 && (span(list.map((one) => across(one.lon, zoom))) > wide || span(list.map((one) => down(one.lat, zoom))) > high)) zoom--;
  const x = middle(list.map((one) => across(one.lon, zoom))), y = middle(list.map((one) => down(one.lat, zoom))), all = 2 ** zoom * SIZE;
  return { zoom, lon: (x / all) * 360 - 180, lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / all))) * 180) / Math.PI, pins: list.map((one) => ({ left: across(one.lon, zoom) - x, top: down(one.lat, zoom) - y })) };
}
export function tilesAround(lon: number, lat: number, zoom: number, wide: number, high: number) {
  const count = 2 ** zoom, x = across(lon, zoom), y = down(lat, zoom);
  const tiles: Array<{ src: string; left: number; top: number }> = [];
  for (let row = Math.floor((y - high / 2) / SIZE); row * SIZE < y + high / 2; row++) if (row >= 0 && row < count) {
    for (let column = Math.floor((x - wide / 2) / SIZE); column * SIZE < x + wide / 2; column++) tiles.push({ src: `https://tile.openstreetmap.org/${zoom}/${((column % count) + count) % count}/${row}.png`, left: Math.round(column * SIZE - x), top: Math.round(row * SIZE - y) });
  }
  return tiles;
}
