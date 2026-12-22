// Homepage behaviour. Everything here enhances content that is already visible without scripting.
const top = document.querySelector<HTMLElement>("[data-top]");
const solid = () => top?.classList.toggle("is-solid", window.scrollY > 24);
solid();
addEventListener("scroll", solid, { passive: true });

const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");
if (menu) {
  const close = (refocus: boolean) => {
    if (!menu.open) return;
    menu.open = false;
    if (refocus) menu.querySelector("summary")?.focus();
  };
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => close(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target as Node)) close(false); });
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 1120px)");
const ease = "cubic-bezier(.2, .7, .2, 1)";
const SHOWN = "inset(0 0 0 0)";
const LIFTED = "inset(0 0 100% 0)";
const LOW = "inset(100% 0 0 0)";
const closest = (el: Element, sel: string) => el.closest<HTMLElement>(sel)!;

// Tabs: arrows, Home and End move; onPick gets the key and the direction (+1 is down the list).
function tabs(list: HTMLElement, onPick: (key: string, dir: number) => void) {
  const btns = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  let at = 0;
  const pick = (i: number, focus = false, quiet = false) => {
    if (focus) btns[i].focus();
    if (i === at) return;
    const dir = i > at ? 1 : -1;
    at = i;
    btns.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    if (!quiet) onPick(btns[i].dataset.key!, dir);
  };
  btns.forEach((b, i) => b.addEventListener("click", () => pick(i)));
  list.addEventListener("keydown", (e) => {
    const n = btns.length;
    const next = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    pick((next + n) % n, true);
  });
  return { set: (key: string) => pick(btns.findIndex((b) => b.dataset.key === key)) };
}

// Place: one choice drives the comparison on phones and the plans everywhere.
const cmp = document.querySelector<HTMLElement>("[data-place]");
const placeBtns = document.querySelectorAll<HTMLButtonElement>("[data-place-btn]");
const setPlace = (key: string) => {
  if (cmp) cmp.dataset.place = key;
  placeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.placeBtn === key)));
  document.querySelectorAll<HTMLElement>("[data-house]").forEach((h) => h.classList.toggle("is-on", h.dataset.house === key));
};
const houseTabs = document.querySelector<HTMLElement>('[data-tabs="house"]');
if (houseTabs) {
  const t = tabs(houseTabs, setPlace);
  placeBtns.forEach((b) => b.addEventListener("click", () => t.set(b.dataset.placeBtn!)));
}

// Floors: going down, the upper plan lifts away and uncovers the lower one; going up, it comes back over.
document.querySelectorAll<HTMLElement>('[data-tabs="floor"]').forEach((list) => {
  const house = closest(list, "[data-house]");
  const levels = [...house.querySelectorAll<HTMLElement>("[data-level]")];
  let running: Animation | null = null;
  tabs(list, (key, dir) => {
    running?.finish();
    const from = levels.find((l) => l.classList.contains("is-on"))!;
    const to = levels.find((l) => l.dataset.level === key)!;
    from.classList.remove("is-on");
    to.classList.add("is-on");
    if (still.matches) return;
    const mover = dir > 0 ? from : to;
    from.classList.add("is-leaving");
    mover.classList.add("is-front");
    const frames = [{ clipPath: SHOWN, transform: "none" }, { clipPath: LIFTED, transform: "translateY(-24px)" }];
    running = mover.querySelector(".level__pic")!.animate(dir > 0 ? frames : frames.reverse(), { duration: 450, easing: ease });
    running.onfinish = () => { from.classList.remove("is-leaving"); mover.classList.remove("is-front"); running = null; };
  });
});

// Works: wide screens show one window that opens from below; narrow screens unfold rows.
const index = document.querySelector<HTMLElement>("[data-index]");
if (index) {
  const rows = [...index.children] as HTMLElement[];
  const btn = (r: HTMLElement) => r.querySelector("button")!;
  const open = (r: HTMLElement, on: boolean) => { r.classList.toggle("is-open", on); btn(r).setAttribute("aria-expanded", String(on)); };
  const reveal = (r: HTMLElement) => still.matches ? null
    : r.querySelector(".index__win")!.animate([{ clipPath: LOW }, { clipPath: SHOWN }], { duration: 400, easing: ease });
  const layout = () => rows.forEach((r, i) => { r.classList.remove("is-under"); open(r, wide.matches ? i === 0 : i < 2); });
  layout();
  wide.addEventListener("change", layout);
  const show = (r: HTMLElement) => {
    if (r.classList.contains("is-open")) return;
    const prev = rows.find((x) => x.classList.contains("is-open"));
    rows.forEach((x) => x.classList.toggle("is-under", x === prev));
    rows.forEach((x) => open(x, x === r));
    const a = reveal(r);
    if (a) a.onfinish = () => { if (r.classList.contains("is-open")) prev?.classList.remove("is-under"); };
    else prev?.classList.remove("is-under");
  };
  rows.forEach((r) => {
    btn(r).addEventListener("pointerenter", (e) => { if (wide.matches && e.pointerType === "mouse") show(r); });
    btn(r).addEventListener("focus", () => { if (wide.matches) show(r); });
    btn(r).addEventListener("click", () => {
      if (wide.matches) return show(r);
      const on = !r.classList.contains("is-open");
      open(r, on);
      if (on) reveal(r);
    });
  });
}

// Contacts: one topic, one number.
const ask = document.querySelector<HTMLElement>('[data-tabs="ask"]');
if (ask) tabs(ask, (key) => document.querySelectorAll<HTMLElement>("[data-way]").forEach((w) => w.classList.toggle("is-on", w.dataset.way === key)));
