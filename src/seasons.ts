// Special days, when something small changes in the sea.
import { read } from "./storage";

export type Season = "christmas" | "newyear" | "valentine" | "halloween" | "easter" | "kingsday" | "sinterklaas" | "birthday";
type MonthDay = readonly [month: number, day: number];
const order = ([month, day]: MonthDay) => month * 100 + day;
// Both ends included. A window may run over the new year.
function within(date: Date, from: MonthDay, to: MonthDay) {
  const [at, start, end] = [order([date.getMonth() + 1, date.getDate()]), order(from), order(to)];
  return start <= end ? at >= start && at <= end : at >= start || at <= end;
}

// Easter Sunday by the usual Gregorian computus.
export function easterSunday(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(year, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

// A birthday is "MM-DD". Who was born on 29 February celebrates on the 28th in other years.
export const cleanBirthday = (value: unknown) => {
  const found = typeof value === "string" && /^(\d\d)-(\d\d)$/.exec(value);
  if (!found) return "";
  const [month, day] = [Number(found[1]), Number(found[2])];
  return month >= 1 && month <= 12 && day >= 1 && day <= new Date(2024, month, 0).getDate() ? found[0] : "";
};
export function isBirthday(date: Date, birthday: string) {
  if (!birthday) return false;
  const leap = new Date(date.getFullYear(), 1, 29).getDate() === 29;
  const [month, day] = (birthday === "02-29" && !leap ? "02-28" : birthday).split("-").map(Number);
  return date.getMonth() + 1 === month && date.getDate() === day;
}

export function seasonOf(date: Date, birthday = ""): Season | "" {
  if (isBirthday(date, birthday)) return "birthday";
  if (within(date, [1, 1], [1, 1])) return "newyear";
  if (within(date, [12, 5], [12, 5])) return "sinterklaas";
  // King's Day is 27 April, or the 26th when the 27th is a Sunday.
  if (within(date, [4, 26], [4, 27]) && date.getDate() === (new Date(date.getFullYear(), 3, 27).getDay() === 0 ? 26 : 27)) return "kingsday";
  const days = Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - easterSunday(date.getFullYear()).getTime()) / 864e5);
  if (days >= -2 && days <= 1) return "easter";
  if (within(date, [10, 25], [10, 31])) return "halloween";
  if (within(date, [2, 8], [2, 14])) return "valentine";
  if (within(date, [12, 6], [1, 6])) return "christmas";
  return "";
}

const all: Season[] = ["christmas", "newyear", "valentine", "halloween", "easter", "kingsday", "sinterklaas", "birthday"];
// ?season=halloween shows one for this visit, so each can be looked at.
const preview = typeof window === "undefined" ? undefined : all.find((one) => one === new URLSearchParams(window.location.search).get("season"));
export const seasonNow = (birthday = ""): Season | "" => preview || (read("dd-seasons", true) ? seasonOf(new Date(), birthday) : "");
