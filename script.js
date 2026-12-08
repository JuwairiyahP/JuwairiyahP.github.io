{
/* =========================================================
   1. YOUR PROJECTS — edit this list, the whole site rebuilds from it
   ========================================================= */
const PROJECTS = [
  {
    id: "gpu-kernels",
    title: "Kernels vs cuBLAS",
    sub: "GPU · CUDA",
    tagline: "How close can hand-written CUDA get to NVIDIA's own library?",
    status: "in progress",
    progress: 18,
    color: "var(--lilac)",           // used for thumbnails, notes, mini cards
    hfSpace: "",                      // e.g. "https://iyah26-my-space.hf.space" → live demo in the studio
    repo: "",                         // e.g. "https://github.com/JuwairiyahP/cuda-matmul"
    notes: [
      { front: "your doodle: a chip", back: "step 1: naive matmul, one thread per output." },
      { front: "your doodle: a graph", back: "step 2: tiling with shared memory. measure it." },
      { front: "your doodle: a rocket", back: "step 3: chase cuBLAS. write down why it's still faster." },
    ],
    specs: [["Language", "CUDA C++"], ["Hardware", "Colab T4"], ["Speedup", "—"], ["Started", "Dec 2026"]],
    hard: "Nothing yet, ask me again in a week.",
  },
  {
    id: "embedded",
    title: "Bare-metal drivers",
    sub: "Embedded · C",
    tagline: "UART and I2C written straight to the registers.",
    status: "not started",
    progress: 0,
    color: "var(--blush)",
    hfSpace: "", repo: "",
    notes: [{ front: "your doodle: a dev board", back: "no HAL, no Arduino libs. just the datasheet." }],
    specs: [["Language", "C"], ["Board", "STM32 / ESP32"], ["Starts", "Feb 2027"]],
    hard: "Coming soon.",
  },
  {
    id: "audio-chip",
    title: "Tiny ears",
    sub: "Embedded ML · audio",
    tagline: "A small audio model running on a microcontroller.",
    status: "not started",
    progress: 0,
    color: "var(--mint)",
    hfSpace: "", repo: "",
    notes: [{ front: "your doodle: an ear", back: "train small, quantize, flash, pray." }],
    specs: [["Language", "C + Python"], ["Model", "TBD"], ["Starts", "Apr 2027"]],
    hard: "Coming soon.",
  },
];

/* how each folder in the pile looks (body, text, tab colours, where its tab sits) */
const LOOKS = [
  { fc: "var(--ink)",    fg: "#fff",       tc: "var(--blue)",   tfg: "#fff",       tx: "0px"   },
  { fc: "var(--yellow)", fg: "var(--ink)", tc: "var(--yellow)", tfg: "var(--ink)", tx: "230px" },
  { fc: "var(--blue)",   fg: "#fff",       tc: "var(--pink)",   tfg: "#fff",       tx: "460px" },
];
/* the fan of cards at the top: projects first, then "soon" cards */
const FAN_EXTRA = [
  { title: "more soon", cc: "var(--pink)", cf: "#fff" },
  { title: "more soon", cc: "var(--mint)", cf: "var(--ink)" },
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = id => document.getElementById(id);

/* =========================================================
   2. THE FAN (top of Projects)
   ========================================================= */
function renderFan() {
  const cards = [
    ...PROJECTS.map((p, i) => ({ title: p.title, meta: p.sub, cc: LOOKS[i % 3].fc, cf: LOOKS[i % 3].fg, href: "#" + p.id })),
    ...FAN_EXTRA.map(x => ({ ...x, meta: "soon", href: "#projects" })),
  ];
  const order = [3, 0, 1, 2, 4];                 // put the projects in the middle of the fan
  const angles = [-30, -15, 0, 15, 30];
  $("fan").innerHTML = order.map((ci, k) => {
    const c = cards[ci];
    return `<a class="fan-card" href="${c.href}" style="--a:${angles[k]}deg; --cc:${c.cc}; --cf:${c.cf}; z-index:${k === 2 ? 5 : 5 - Math.abs(k - 2)}">
      <span class="mono tiny">${esc(c.meta)}</span>
      <span class="fc-title">${esc(c.title)}</span>
    </a>`;
  }).join("");
}

/* =========================================================
   3. THE PILE — overlapping folders, click a tab to pull it to the front
   ========================================================= */
let pileOrder = PROJECTS.map((_, i) => i);         // pileOrder[0] is the folder in front

function renderPile() {
  $("pileBox").style.paddingTop = (PROJECTS.length - 1) * 26 + "px";
  $("pileBox").innerHTML = PROJECTS.map((p, i) => {
    const L = LOOKS[i % LOOKS.length];
    return `
    <div class="pfolder" data-i="${i}" style="--fc:${L.fc}; --fg:${L.fg}; --tc:${L.tc}; --tfg:${L.tfg}; --tx:${L.tx}">
      <button class="ptab" data-i="${i}">project #${i + 1}</button>
      <div class="pbody">
        <div>
          <div class="pmeta">${esc(p.status)}</div>
          <h4>${esc(p.title)}</h4>
          <p class="tagline">${esc(p.tagline)}</p>
          <a class="open-btn" href="#${esc(p.id)}">open project &nearr;</a>
        </div>
        <a class="mini" href="#${esc(p.id)}" aria-label="Open ${esc(p.title)}">
          <div class="mini-back"></div>
          ${[0, 1, 2, 3].map(k => `<div class="mini-card" style="--i:${k}; --mc:${[p.color, "var(--butter)", "#fff", "var(--lilac)"][k]}"><span class="hand">${k === 0 ? "screenshot" : k === 1 ? "notes" : k === 2 ? "demo" : "graph"}</span></div>`).join("")}
          <div class="mini-front"></div>
        </a>
      </div>
    </div>`;
  }).join("");
  layoutPile();
  $("pileBox").querySelectorAll(".ptab").forEach(t => t.addEventListener("click", () => pullOut(+t.dataset.i)));
}

function layoutPile() {
  document.querySelectorAll(".pfolder").forEach(f => {
    const d = pileOrder.indexOf(+f.dataset.i);
    f.style.setProperty("--d", d);
    f.classList.toggle("front", d === 0);
  });
}

function pullOut(i) {
  if (pileOrder[0] === i) return;
  pileOrder = [i, ...pileOrder.filter(x => x !== i)];
  layoutPile();
  const f = document.querySelector(`.pfolder[data-i="${i}"]`);
  f.classList.remove("pulled"); void f.offsetWidth; f.classList.add("pulled");
}

$("toPile").addEventListener("click", e => { e.preventDefault(); $("pile").scrollIntoView({ behavior: "smooth" }); });

/* =========================================================
   4. THE STUDIO — pops up when a project is opened
   ========================================================= */
let current = null, mode = "demo";

function openStudio(p) {
  current = p;
  $("stTitle").textContent = p.title;
  $("stSub").textContent = p.sub;
  $("stList").innerHTML = PROJECTS.map(x => `
    <a class="st-item ${x.id === p.id ? "on" : ""}" href="#${esc(x.id)}">
      <span class="st-thumb" style="--mc:${x.color}"></span>
      <span><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span>
    </a>`).join("");
  $("stSpecs").innerHTML = p.specs.map(([k, v]) => `<div class="spec-row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join("");
  $("stHard").textContent = p.hard;
  $("stBar").style.width = p.progress + "%";
  $("stProg").textContent = `${p.progress}% · ${p.status}`;
  $("stTools").innerHTML =
    (p.repo ? `<a class="tool" href="${esc(p.repo)}" target="_blank" rel="noopener">GitHub repo &nearr;</a>` : `<span class="tool muted">repo coming soon</span>`) +
    (p.hfSpace ? `<a class="tool" href="${esc(p.hfSpace)}" target="_blank" rel="noopener">Open on Hugging Face &nearr;</a>` : "");
  $("stThumbs").innerHTML = `<div class="thumb">screenshot</div><div class="thumb">screenshot</div><div class="thumb add">+</div>`;
  setMode(p.hfSpace ? "demo" : "notes");
  $("studio").hidden = false;
  document.body.classList.add("locked");
}

function setMode(m) {
  mode = m;
  document.querySelectorAll("#stSeg button").forEach(b => b.classList.toggle("on", b.dataset.mode === m));
  const p = current, tilts = ["-2deg", "2.5deg", "-1.5deg", "2deg"];
  if (m === "demo") {
    $("stStage").innerHTML = p.hfSpace
      ? `<iframe src="${esc(p.hfSpace)}" loading="lazy" title="${esc(p.title)} demo"></iframe>`
      : `<div class="stage-empty"><p class="hand">demo coming soon</p><p class="mono tiny">a Hugging Face Space, video or screenshot goes here</p></div>`;
  } else {
    $("stStage").innerHTML = `<div class="notes">${p.notes.map((n, i) => `
      <div class="note-card" style="--nc:${p.color}; --rot:${tilts[i % 4]}">
        <span class="tape" style="--t: var(--lilac); left: 50%; top: -12px; --r: 2deg; transform: translateX(-50%) rotate(var(--r))"></span>
        <div class="note-inner">
          <div class="note-face note-front"><span class="hand">${esc(n.front)}</span></div>
          <div class="note-face note-back"><span class="hand">${esc(n.back)}</span></div>
        </div>
      </div>`).join("")}</div>`;
    $("stStage").querySelectorAll(".note-card").forEach(c => c.addEventListener("click", () => c.classList.toggle("flipped")));
  }
}
document.querySelectorAll("#stSeg button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));

function closeStudio() {
  $("studio").hidden = true;
  document.body.classList.remove("locked");
}
$("studio").addEventListener("click", e => { if (e.target.id === "studio") location.hash = "#projects"; });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("studio").hidden) location.hash = "#projects"; });

/* =========================================================
   5. VIEWS — the window swaps content by #hash
   ========================================================= */
function show() {
  const h = (location.hash || "#home").slice(1);
  const project = PROJECTS.find(p => p.id === h);
  const view = project ? "projects" : (["home", "projects", "about", "contact"].includes(h) ? h : "home");
  const wasHidden = $("view-" + view).hidden;

  document.querySelectorAll(".view").forEach(v => (v.hidden = v.id !== "view-" + view));
  document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("active", a.dataset.view === view));

  if (project) openStudio(project); else closeStudio();
  if (wasHidden) window.scrollTo({ top: 0 });
}

/* =========================================================
   6. LITTLE THINGS — eyes, widget drift, contact form
   ========================================================= */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.addEventListener("mousemove", e => {
    document.querySelectorAll(".eye").forEach(eye => {
      const r = eye.getBoundingClientRect();
      const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
      eye.firstElementChild.style.transform = `translate(${Math.cos(a) * 8}px, ${Math.sin(a) * 8}px)`;
    });
    const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
    document.querySelectorAll(".widget").forEach(w => (w.style.transform = `translate(${dx * 14}px, ${dy * 14}px)`));
  });
}

$("msgForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = encodeURIComponent("Hi from " + f.get("name"));
  const body = encodeURIComponent(f.get("message") + "\n\n— " + f.get("name") + " (" + f.get("email") + ")");
  window.location.href = `mailto:juwairiyahshariff@gmail.com?subject=${subject}&body=${body}`;
  $("formHint").textContent = "if nothing opened, email juwairiyahshariff@gmail.com directly";
});

window.addEventListener("hashchange", show);
renderFan();
renderPile();
show();
}
