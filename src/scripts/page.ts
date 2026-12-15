// Homepage interactions: search sentence + live counter, registry filters, links that set filters, form prefill, header line.
type State = { loc: string; min: number; max: number; area: number; rem: boolean };
const st: State = { loc: "", min: 0, max: 0, area: 0, rem: false };
const SHOW = 6;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const rows = [...document.querySelectorAll<HTMLLIElement>("[data-reg] .row")];
const data = rows.map((r) => ({
  el: r,
  loc: r.dataset.loc ?? "",
  price: Number(r.dataset.price),
  area: Number(r.dataset.area),
  rem: r.dataset.rem === "1",
  photo: r.dataset.photo === "1",
}));

const plural = (n: number, f: [string, string, string]) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return f[2];
  if (b > 1 && b < 5) return f[1];
  if (b === 1) return f[0];
  return f[2];
};
const HOUSES: [string, string, string] = ["будинок", "будинки", "будинків"];
const short = (n: number) => (n >= 1e6 ? `${String(n / 1e6).replace(".", ",")} млн $` : `${n / 1000} тис. $`);

const match = (s: State) => data.filter((d) =>
  (!s.loc || d.loc === s.loc) && d.price >= s.min && (!s.max || d.price <= s.max) && (!s.area || d.area >= s.area) && (!s.rem || d.rem));

/* ---- hero counter ---- */
const count = document.querySelector<HTMLElement>("[data-count]");
const countWord = document.querySelector<HTMLElement>("[data-count-word]");
const countSay = document.querySelector<HTMLElement>("[data-count-say]");
let shownCount = data.length;
function setCounter(n: number) {
  if (!count || n === shownCount) return;
  const up = n < shownCount;
  shownCount = n;
  if (countWord) countWord.textContent = plural(n, HOUSES);
  if (countSay) countSay.textContent = `(${n})`;
  const old = count.querySelector<HTMLElement>(".count__v:not(.is-out)");
  const nu = document.createElement("span");
  nu.className = "num count__v";
  nu.setAttribute("aria-hidden", "true");
  nu.dataset.v = String(n);
  if (reduce || !old) { count.replaceChildren(nu); return; }
  const dy = up ? "-100%" : "100%";
  nu.animate([{ transform: `translateY(${up ? "100%" : "-100%"})`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.2,.7,.2,1)" });
  old.classList.add("is-out");
  old.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${dy})`, opacity: 0 }], { duration: 220, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" }).finished.then(() => old.remove()).catch(() => old.remove());
  count.append(nu);
}

/* ---- hero selects ---- */
const pick = document.getElementById("pick");
const sel = (n: string) => pick?.querySelector<HTMLSelectElement>(`select[data-f="${n}"]`) ?? null;
const sLoc = sel("loc"), sMax = sel("max"), sArea = sel("area");
function readHero() {
  st.loc = sLoc?.value ?? "";
  st.max = Number(sMax?.value ?? 0);
  st.min = 0;
  st.area = Number(sArea?.value ?? 0);
}
function writeHero() {
  if (sLoc) sLoc.value = st.loc;
  if (sMax) sMax.value = [...sMax.options].some((o) => Number(o.value) === st.max) && st.min === 0 ? String(st.max) : "0";
  if (sArea) sArea.value = String(st.area);
  for (const s of [sLoc, sMax, sArea]) s?.closest(".pill")?.classList.toggle("is-set", !!s && s.value !== "" && s.value !== "0");
}
pick?.addEventListener("change", () => {
  readHero();
  writeHero();
  setCounter(match(st).length);
});
pick?.addEventListener("submit", (e) => e.preventDefault());

/* ---- registry ---- */
const shownEl = document.querySelector<HTMLElement>("[data-shown]");
const foundEl = document.querySelector<HTMLElement>("[data-found]");
const sayEl = document.querySelector<HTMLElement>("[data-status-say]");
const chips = document.querySelector<HTMLElement>("[data-chips]");
const reset = document.querySelector<HTMLButtonElement>("[data-reset]");
const empty = document.querySelector<HTMLElement>("[data-empty]");
const togs = [...document.querySelectorAll<HTMLButtonElement>("[data-tog]")];

function render() {
  const found = match(st);
  // objects with a photo go first; the rest keep catalog order
  const ranked = [...found.filter((d) => d.photo), ...found.filter((d) => !d.photo)];
  const set = new Set(ranked.slice(0, SHOW).map((d) => d.el));
  for (const d of data) d.el.hidden = !set.has(d.el);
  if (empty) empty.hidden = found.length > 0;
  const shown = Math.min(SHOW, found.length);
  shownEl?.setAttribute("data-v", String(shown));
  foundEl?.setAttribute("data-v", String(found.length));
  const parts: string[] = [];
  if (st.loc) parts.push(st.loc);
  if (st.min && st.max) parts.push(`${st.min / 1000}–${st.max >= 1e6 ? short(st.max + 1) : `${(st.max + 1) / 1000} тис. $`}`);
  else if (st.min) parts.push(`від ${short(st.min)}`);
  else if (st.max) parts.push(`до ${short(st.max % 1000 ? st.max + 1 : st.max)}`);
  if (st.area) parts.push(`від ${st.area} м²`);
  if (st.rem) parts.push("з ремонтом");
  if (chips) chips.replaceChildren(...parts.map((p) => Object.assign(document.createElement("span"), { textContent: p })));
  if (reset) reset.hidden = parts.length === 0;
  if (sayEl) sayEl.textContent = `Показано ${shown} з ${found.length}${parts.length ? `: ${parts.join(", ")}` : ""}`;
  const any = parts.length > 0;
  for (const t of togs) {
    const k = t.dataset.tog;
    t.setAttribute("aria-pressed", String(k === "all" ? !any : k === "rem" ? st.rem : st.max === 400000 && !st.min));
  }
  writeHero();
  setCounter(found.length);
}
function clear() { st.loc = ""; st.min = 0; st.max = 0; st.area = 0; st.rem = false; }

for (const t of togs) t.addEventListener("click", () => {
  const k = t.dataset.tog;
  if (k === "all") clear();
  else if (k === "rem") st.rem = !st.rem;
  else if (k === "max400") { const on = st.max === 400000 && !st.min; st.min = 0; st.max = on ? 0 : 400000; }
  render();
});
reset?.addEventListener("click", () => { clear(); render(); });

/* links that set a filter and jump to the registry (anchors keep working without JS) */
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-show], a[data-set-loc], a[data-set-band], a[data-book], a[data-book-loc]");
  if (!a) return;
  if (a.hasAttribute("data-show")) { readHero(); render(); }
  else if (a.hasAttribute("data-set-band")) { clear(); st.min = Number(a.dataset.min); st.max = Number(a.dataset.max); render(); }
  else if (a.hasAttribute("data-set-loc") && !a.hasAttribute("data-book-loc")) { clear(); st.loc = a.dataset.setLoc ?? ""; render(); }
  if (a.hasAttribute("data-book") || a.hasAttribute("data-book-loc")) {
    const loc = document.querySelector<HTMLSelectElement>("[data-form-loc]");
    const obj = document.querySelector<HTMLInputElement>("[data-form-obj]");
    if (loc && a.dataset.bookLoc) loc.value = a.dataset.bookLoc;
    if (obj && a.dataset.book) obj.value = `№ ${a.dataset.book}, ${a.dataset.bookLoc ?? ""}`;
  }
});

/* header line after scrolling */
const hdr = document.querySelector<HTMLElement>("[data-hdr]");
const onScroll = () => hdr?.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* close the phone menu after choosing an item */
document.querySelectorAll<HTMLAnchorElement>(".hdr__drop a").forEach((a) => a.addEventListener("click", () => a.closest("details")?.removeAttribute("open")));
