// who: "human" | "computer" (computer-assisted proof or search) | "ai" (AI system produced the key step)
// posed: year the problem was posed (negative = BC), or null when there is no single date
let PROBLEMS = [];

const WHO_LABEL = { human: "Human", computer: "Computer-assisted", ai: "AI" };
// Each era of history has its own name, line and color pair (drives the year gradient and the background glow).
const ERAS = [
  { until: 1950, name: "The pen-and-paper era", line: "Before computers: pen, paper and proof.", c1: "#FFB547", c2: "#FF5E7E" },
  { until: 1990, name: "The machine age", line: "Computers enter the proof.", c1: "#FF7A59", c2: "#E14BFF" },
  { until: 2010, name: "The great conjectures", line: "The famous ones start to fall.", c1: "#38BDF8", c2: "#8B5CF6" },
  { until: 2025, name: "Big collaborations", line: "SAT solvers, Polymath and huge teams.", c1: "#A3E635", c2: "#22D3EE" },
  { until: 1e9, name: "The AI era", line: "AI joins the search.", c1: "#B78BFF", c2: "#FF5FCB" },
];
const eraOf = y => ERAS.find(e => y < e.until);

const $ = id => document.getElementById(id);
const yearEl = $("year"), cardsEl = $("cards"), ticksEl = $("ticks"), rail = $("rail"), thumb = $("thumb");
let filter = "all", years = [], idx = 0, firstRender = true, swapTimer = null;

// digit reels
for (let i = 0; i < 4; i++) {
  const d = document.createElement("span");
  d.className = "digit"; d.setAttribute("aria-hidden", "true");
  d.innerHTML = '<span class="reel">' + "0123456789".split("").map(n => `<span>${n}</span>`).join("") + "</span>";
  yearEl.appendChild(d);
}
function setYear(y) {
  String(y).padStart(4, "0").split("").forEach((n, i) => {
    yearEl.children[i].firstChild.style.transform = `translateY(-${n * 1.08}em)`;
  });
  yearEl.setAttribute("aria-label", String(y));
}

const visible = () => PROBLEMS.filter(p => filter === "all" || p.who === filter);

function esc(s) { return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function cardHTML(p, i, animate) {
  const posed = p.posed == null ? (p.posedLabel || "") :
    (p.posedLabel || (p.posed < 0 ? `${-p.posed} BC` : String(p.posed)));
  const openTxt = p.posed != null
    ? `<span class="n">${(p.year - p.posed).toLocaleString("en-US")}</span><span class="u">years open<br>posed ${esc(posed)}</span>`
    : (posed ? `<span class="u">Posed: ${esc(posed)}</span>` : "");
  return `<article class="card${animate ? " enter" : ""}" data-who="${p.who}" style="animation-delay:${i * 80}ms">
    <div class="card-top">
      <span class="field">${esc(p.field)}</span>
      <span class="badges">
        ${p.status ? `<span class="badge status">${esc(p.status)}</span>` : ""}
        <span class="badge ${p.who}">${WHO_LABEL[p.who]}</span>
      </span>
    </div>
    <h2>${esc(p.title)}</h2>
    <p>${esc(p.what)}</p>
    <div class="solver">Solved by <strong>${esc(p.by)}</strong></div>
    <div class="foot">
      <span class="open">${openTxt}</span>
      <a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">Read more ↗</a>
    </div>
  </article>`;
}

function buildTimeline() {
  const list = visible();
  years = [...new Set(list.map(p => p.year))].sort((a, b) => a - b);
  ticksEl.innerHTML = years.map((y, i) => {
    const hasAI = list.some(p => p.year === y && p.who === "ai");
    return `<li><button class="ry${hasAI ? " ai" : ""}" data-i="${i}" tabindex="-1" aria-label="${y}${hasAI ? ", includes AI" : ""}">
      <span class="lbl">${y}</span><span class="t"></span></button></li>`;
  }).join("");
}

function placeThumb() {
  const b = ticksEl.querySelector(`.ry[data-i="${idx}"]`);
  if (!b) return;
  if (getComputedStyle(thumb).display === "none") {
    // phone layout: horizontal strip, keep the active year in view
    const r = rail, x = b.offsetLeft + b.offsetWidth / 2 - r.clientWidth / 2;
    r.scrollTo({ left: x, behavior: firstRender ? "auto" : "smooth" });
    return;
  }
  const y = b.offsetTop + b.offsetHeight / 2 - 5.5;
  thumb.style.transform = `translateY(${y}px)`;
}

function render() {
  const y = years[idx];
  if (y == null) { cardsEl.innerHTML = '<p class="empty">Nothing matches this filter.</p>'; return; }
  setYear(y);
  ticksEl.querySelectorAll(".ry").forEach(t => {
    const d = Math.abs(+t.dataset.i - idx);
    t.classList.toggle("on", d === 0);
    t.classList.toggle("near", d === 1);
    t.setAttribute("aria-current", d === 0 ? "true" : "false");
  });
  placeThumb();
  $("prev").disabled = idx === 0;
  $("next").disabled = idx === years.length - 1;

  const items = visible().filter(p => p.year === y);
  $("count").innerHTML = `<b>${items.length}</b> problem${items.length === 1 ? "" : "s"} solved`;
  const era = eraOf(y);
  $("era").textContent = era.line;
  $("era-name").textContent = era.name;
  document.documentElement.style.setProperty("--c1", era.c1);
  document.documentElement.style.setProperty("--c2", era.c2);
  try { history.replaceState(null, "", "#y" + y); } catch (e) {}

  const paint = animate => {
    cardsEl.classList.remove("leaving");
    cardsEl.innerHTML = items.map((p, i) => cardHTML(p, i, animate)).join("");
    cardsEl.scrollTop = 0;
  };
  clearTimeout(swapTimer);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (firstRender || reduce) { paint(!firstRender && !reduce); firstRender = false; return; }
  cardsEl.classList.add("leaving");
  swapTimer = setTimeout(() => paint(true), 170);
}

function go(i) {
  const next = Math.max(0, Math.min(years.length - 1, i));
  if (next === idx && !firstRender) return;
  idx = next; render();
}

$("prev").addEventListener("click", () => go(idx - 1));
$("next").addEventListener("click", () => go(idx + 1));
document.addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest(".filters")) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") { go(idx - 1); e.preventDefault(); }
  if (e.key === "ArrowRight" || e.key === "ArrowDown") { go(idx + 1); e.preventDefault(); }
  if (e.key === "Home") { go(0); e.preventDefault(); }
  if (e.key === "End") { go(years.length - 1); e.preventDefault(); }
});

// ruler: click or drag to scrub through years
function nearestFromY(clientY) {
  let best = idx, bestD = Infinity;
  ticksEl.querySelectorAll(".ry").forEach(b => {
    const r = b.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - clientY);
    if (d < bestD) { bestD = d; best = +b.dataset.i; }
  });
  return best;
}
const isVertical = () => getComputedStyle(thumb).display !== "none";
let dragging = false;
rail.addEventListener("pointerdown", e => {
  if (!isVertical()) return;
  dragging = true; rail.setPointerCapture(e.pointerId); go(nearestFromY(e.clientY));
});
rail.addEventListener("pointermove", e => { if (dragging) go(nearestFromY(e.clientY)); });
rail.addEventListener("pointerup", () => { dragging = false; });
rail.addEventListener("pointercancel", () => { dragging = false; });
ticksEl.addEventListener("click", e => {
  const b = e.target.closest(".ry"); if (b && !isVertical()) go(+b.dataset.i);
});

// scroll wheel over the year side steps through time
let wheelAcc = 0, wheelLock = 0;
document.querySelector(".left").addEventListener("wheel", e => {
  if (!isVertical()) return;
  e.preventDefault();
  wheelAcc += e.deltaY;
  const now = Date.now();
  if (Math.abs(wheelAcc) > 40 && now - wheelLock > 140) {
    go(idx + Math.sign(wheelAcc)); wheelAcc = 0; wheelLock = now;
  }
}, { passive: false });

window.addEventListener("resize", placeThumb);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeThumb);

document.querySelectorAll(".filters button").forEach(b => b.addEventListener("click", () => {
  filter = b.dataset.f;
  document.querySelectorAll(".filters button").forEach(o => o.setAttribute("aria-pressed", String(o === b)));
  const current = years[idx];
  buildTimeline();
  // stay on the same year if it still has matches, otherwise the closest one
  let best = 0;
  years.forEach((y, i) => { if (Math.abs(y - current) < Math.abs(years[best] - current)) best = i; });
  idx = best; render();
}));

function fromHash() {
  const m = /^#y(\d{4})$/.exec(location.hash);
  if (!m) return years.length - 1;
  const i = years.indexOf(+m[1]);
  return i < 0 ? years.length - 1 : i;
}
window.addEventListener("hashchange", () => go(fromHash()));

// problems live in problems.json so new entries can be added without touching the page
fetch("problems.json", { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    // Only trust well-formed entries: known "who" values, numeric years, https links.
    const str = v => typeof v === "string" ? v : "";
    PROBLEMS = (Array.isArray(data) ? data : []).filter(p =>
      p && Number.isInteger(p.year) && p.year > 0 && p.year < 10000 &&
      Object.prototype.hasOwnProperty.call(WHO_LABEL, p.who) &&
      str(p.title) && str(p.what) && str(p.by) && str(p.field) &&
      /^https:\/\/[^\s"'<>]+$/.test(str(p.link)) &&
      (p.posed == null || Number.isInteger(p.posed))
    ).map(p => ({ ...p, posedLabel: str(p.posedLabel), status: str(p.status) }));
    buildTimeline();
    idx = fromHash();
    render();
  })
  .catch(() => {
    cardsEl.innerHTML = '<p class="empty">The problem list could not be loaded. Refresh the page to try again.</p>';
  });
