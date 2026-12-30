// Badges you only see once you have found them. Some are found in the app, and some in your dives.
import type { Dive } from "./dives";
import { isBirthday } from "./seasons";

type Secret = { id: string; name: string; animal: string; how: string; hint: string; test?: (dive: Dive, birthday: string) => boolean };
const noon = (dive: Dive) => new Date(`${dive.date}T12:00:00`);
// Days since a known new moon, on the way through a month of 29.53 days. Half way it is full.
const MONTH = 29.530588;
export const isFullMoon = (date: string) => { const days = (Date.parse(`${date}T21:00:00Z`) - Date.UTC(2000, 0, 6, 18, 14)) / 864e5; return Math.abs((((days % MONTH) + MONTH) % MONTH) - MONTH / 2) < 1.1; };

export const secrets: Secret[] = [
  { id: "shadow", name: "Big shadow", animal: "Whale shark", how: "You tapped the giant that swims by now and then", hint: "Some visitors are rare, and very large" },
  { id: "tricks", name: "Shy ones", animal: "Octopus", how: "You made five animals do their trick", hint: "Not everyone in Wildlife likes to be touched" },
  { id: "glow", name: "Living light", animal: "Jellyfish", how: "You touched the water at night", hint: "Wait until it is dark, and touch the water" },
  { id: "pop", name: "Pop!", animal: "Pufferfish", how: "You made the puffer burst its bubble", hint: "The logo can hold a lot of air" },
  { id: "compass", name: "Lost and found", animal: "Nautilus", how: "You let the compass choose a dive", hint: "Hold on to your compass" },
  { id: "egg", name: "Egg hunter", animal: "Sea bunny", how: "You found the egg on the reef", hint: "Look well around Easter" },
  { id: "trial", name: "Trial and error", animal: "Crab", how: "You deleted a dive, and a badge went with it", hint: "Some badges you only get by losing one" },
  { id: "birthday", name: "Birthday dive", animal: "Clownfish", how: "You dived on your birthday", hint: "A good way to get a year older", test: (dive, birthday) => isBirthday(noon(dive), birthday) },
  { id: "newyear", name: "New Year’s dip", animal: "Blue tang", how: "You dived on the first of January", hint: "Start the year under water", test: (dive) => dive.date.endsWith("-01-01") },
  { id: "moon", name: "Full moon", animal: "Squid", how: "You made a night dive at full moon", hint: "Some nights are lighter than others", test: (dive) => dive.night === true && isFullMoon(dive.date) },
];
export type Found = Secret & { got: boolean; dive?: Dive; times?: number };
export const secretsOf = (dives: Dive[], found: string[], birthday: string, tries = 0): Found[] => secrets.map((one) => {
  const dive = one.test && [...dives].reverse().find((other) => one.test!(other, birthday));
  if (one.id === "trial") return { ...one, got: tries > 0, times: tries, how: tries > 1 ? `${one.how}. That happened ${tries} times` : one.how };
  return { ...one, dive, got: found.includes(one.id) || Boolean(dive) };
});
