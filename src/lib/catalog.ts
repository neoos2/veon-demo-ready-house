// Catalog figures for the homepage — computed at build time from src/data/cards.json
// (copy of veon/research/biz/cards.json: objects for sale on the client's catalog page).
import raw from "../data/cards.json";

export interface Card {
  id: string;
  loc: string;
  rem: boolean;
  area: number;
  price: number;
  sotok: string | null;
  rooms: string | null;
}

export const cards: Card[] = (raw as Card[]).filter((c) => c.price > 0);
export const total = cards.length;

/** Client photos available for these objects (public/img/obj-<id>-*.webp). */
export const photos = new Set([
  "249", "276", "25", "299", "288", "285", "298", "291", "294", "297",
  "286", "279", "280", "275", "272", "34", "250", "257", "258", "260", "264", "273", "262", "31",
]);

const sortedPrices = cards.map((c) => c.price).sort((a, b) => a - b);
export const priceMin = sortedPrices[0];
export const priceMax = sortedPrices[sortedPrices.length - 1];
export const priceMedian = (() => {
  const n = sortedPrices.length;
  return n % 2 ? sortedPrices[(n - 1) / 2] : (sortedPrices[n / 2 - 1] + sortedPrices[n / 2]) / 2;
})();
const areas = cards.map((c) => c.area);
export const areaMin = Math.min(...areas);
export const areaMax = Math.max(...areas);
export const remCount = cards.filter((c) => c.rem).length;

export interface Loc { name: string; count: number; share: number; in: string; }

/** Locative case for «у …» in the search sentence. */
const LOCATIVE: Record<string, string> = {
  "Ходосівка": "Ходосівці",
  "Плюти": "Плютах",
  "Лісники": "Лісниках",
  "Гатне": "Гатному",
  "Київ": "Києві",
  "Хотів": "Хотові",
  "Гореничі": "Гореничах",
  "Петропавлівська Борщагівка": "Петропавлівській Борщагівці",
  "Іванковичі": "Іванковичах",
  "Козин": "Козині",
  "Петрушки": "Петрушках",
  "Романків": "Романкові",
  "Кременище": "Кременищі",
  "Чайки": "Чайках",
};

export const locations: Loc[] = (() => {
  const m = new Map<string, number>();
  for (const c of cards) m.set(c.loc, (m.get(c.loc) ?? 0) + 1);
  return [...m.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "uk"))
    .map(([name, count]) => ({ name, count, share: count / total, in: LOCATIVE[name] ?? name }));
})();

export const lead = locations[0];

export interface Band { key: string; label: string; min: number; max: number; count: number; }
export const bands: Band[] = [
  { key: "a", label: "до 300 тис. $", min: 0, max: 299999 },
  { key: "b", label: "300–700 тис. $", min: 300000, max: 699999 },
  { key: "c", label: "від 700 тис. $", min: 700000, max: 0 },
].map((b) => ({ ...b, count: cards.filter((c) => c.price >= b.min && (b.max === 0 || c.price <= b.max)).length }));

/** Dot positions for the price scale: stacked bins (desktop and phone use different bin widths). */
export const SCALE_TOP = 2850000;
export function scaleDots(step: number) {
  const stack = new Map<number, number>();
  return [...cards].sort((a, b) => a.price - b.price).map((c) => {
    const bin = Math.floor(c.price / step);
    const y = stack.get(bin) ?? 0;
    stack.set(bin, y + 1);
    return { id: c.id, price: c.price, x: ((bin + 0.5) * step) / SCALE_TOP, y };
  });
}

/* ---------- formatting ---------- */
const NBSP = " ";
/** 2800000 -> "2 800 000" (no-break spaces); used only inside data-v attributes. */
export function digits(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}
/** Spoken/plain form without digit groups: 890000 -> "890 тис.", 2800000 -> "2,8 млн". */
export function short(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : n % 100_000 === 0 ? 1 : 2).replace(".", ",")} млн`;
  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(".", ",")} тис.`;
  return String(n);
}
export function area(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}
/** Ukrainian plural: plural(5, ["будинок","будинки","будинків"]). */
export function plural(n: number, forms: [string, string, string]): string {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}
export const HOUSES: [string, string, string] = ["будинок", "будинки", "будинків"];
