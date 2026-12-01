/* Snacket Ops — staff app prototype (v0.2, light)
   Vanilla JS state machine. Every screen is a pure function of state,
   so the "All screens" board renders the exact same components. */

// ───────────────────────── Data ─────────────────────────
// `slot` = delivery sequence decided by the system (revealed only on scan).
const ORDERS = [
  { id: "4807", outlet: "Starbucks",    slot: 3, ready: true,  items: [["Caffe Latte", 1, 290], ["Blueberry Muffin", 1, 210]],  seat: { screen: 4, row: "C", no: 9 } },
  { id: "4821", outlet: "Shiv Sagar",   slot: 1, ready: true,  items: [["Cheese Chilli Nachos", 1, 120], ["Veg Sandwich", 1, 190]],  seat: { screen: 2, row: "E", no: 12 } },
  { id: "4815", outlet: "Cream Centre", slot: 4, ready: true,  items: [["Chole Bhature", 1, 320], ["Fudge Sundae", 1, 260]],  seat: { screen: 4, row: "F", no: 3 } },
  { id: "4816", outlet: "Theobroma",    slot: 2, ready: false, items: [["Choco Brownie", 2, 110], ["Cold Coffee", 1, 180]], seat: { screen: 2, row: "H", no: 7 }, eta: "3 min", etaShort: "3m" },
];
const WRONG = { id: "5130", outlet: "Burger King", items: [["Whopper Meal", 1, 229], ["Peri Peri Fries", 1, 109]] };

// ───────────────────────── Icons ─────────────────────────
const P = (d, sw = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  back: P('<path d="M15 18l-6-6 6-6"/>'),
  close: P('<path d="M18 6L6 18M6 6l12 12"/>'),
  help: P('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17h.01"/>'),
  history: P('<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>'),
  more: P('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', 2.5),
  arrow: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  scan: P('<path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2"/><path d="M7 12h10"/>'),
  lock: P('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>'),
  unlock: P('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 017.7-1.5"/>'),
  clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6),
  torch: P('<path d="M8 2h8v4l-2 4v11a1 1 0 01-1 1h-2a1 1 0 01-1-1V10L8 6z"/><path d="M12 13v2"/>'),
  camera: P('<path d="M3 8a2 2 0 012-2h2l2-2h6l2 2h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>'),
  keyboard: P('<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9"/>'),
  alert: P('<path d="M12 8v5M12 16.5h.01"/><circle cx="12" cy="12" r="9"/>', 2.2),
  bag: P('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>', 2.2),
  phone: P('<path d="M5 4h3.2l1.6 4-2 1.3a10.5 10.5 0 004.9 4.9l1.3-2 4 1.6V17a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z"/>'),
  bulb: P('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>'),
};
const statusIcons = `<span class="sb-icons">
  <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
  <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 008 .5 10.3 10.3 0 00.8 3.4L2 4.7a8.5 8.5 0 016-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 008 4.1c-1.8 0-3.5.7-4.7 1.8l1.3 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 9.4l2-2a2.8 2.8 0 00-4 0z"/></svg>
  <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45"/></svg>
</span>`;


function qr(seed) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const fz = (x, y) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  let cells = "";
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (!fz(x, y) && rnd() > 0.5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#f2f1ec"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg class="r-qr" viewBox="0 0 21 21" shape-rendering="crispEdges" fill="#121212">${cells}${f(0, 0)}${f(14, 0)}${f(0, 14)}</svg>`;
}


I.user = P('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>');

// ───────────────────────── State ─────────────────────────
const fresh = () => ({
  screen: "lock", scanned: {}, arrived: false, sheet: null, current: null, found: false, forceError: false, toast: null, just: null,
  queue: null, buzzes: 0, buzzing: false, done: [], returned: [], retry: {}, view: "list", phase: null, stackOpen: false, enter: false, help: false,
});
let S = fresh();
let MODE = "proto";
let VARIANT = "B";
let THEME = "light"; // A: next bag suggested inside the scanner · B: back to the list after every scan
let timers = [];
let arrivalTimer = null;
let toastTimer = null;
let last = { screen: null, sheet: null };

const isReady = (o, st) => o.ready || st.arrived;
const nScanned = (st) => Object.keys(st.scanned).length;
const nextBag = (st) => ORDERS.find((o) => !st.scanned[o.id] && isReady(o, st));
const pending = (st) => ORDERS.filter((o) => !st.scanned[o.id] && !isReady(o, st));
const allIn = (st) => nScanned(st) === ORDERS.length;
const byId = (id) => ORDERS.find((o) => o.id === id);
// The bag the staff member tapped (if still to scan), otherwise the suggested next bag.
const targetBag = (st) => { const p = st.pick && byId(st.pick); return p && !st.scanned[p.id] && isReady(p, st) ? p : nextBag(st); };
const seatCode = (o) => `${o.seat.row}${o.seat.no}`;
const ensureQueue = (st) => { if (!st.queue) st.queue = [...ORDERS].sort((a, b) => a.slot - b.slot).map((o) => o.id); };

I.help = P('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17h.01"/>');
I.buzz = P('<rect x="7.5" y="3" width="9" height="18" rx="2.2"/><path d="M3.5 9v6M20.5 9v6"/>');
I.list = P('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', 2.2);
I.map = P('<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M4 9h16M8 13h2M14 13h2M8 16h2M14 16h2"/>');
I.chev = P('<path d="M6 9l6 6 6-6"/>');

// ───────────────────────── Components ─────────────────────────
const statusBar = (light) => `<div class="statusbar ${light ? "light" : ""}">${STATUS_BAR_SVG}</div>`;
const toastHTML = (st) => (st.toast ? `<div class="toast"><b>${st.toast.title}</b><span>${st.toast.text}</span></div>` : "");
const helpBtn = (cls = "") => `<button class="icon-btn ${cls}" data-act="help" aria-label="Help">${I.help}</button>`;

// 2×2 bag, compartments labelled 1–4 (labels printed inside the bag)
function grid2(st, cur, cls = "") {
  return `<div class="grid2 ${cls}">${[1, 2, 3, 4].map((n) => {
    const o = ORDERS.find((x) => x.slot === n);
    const c = n === cur ? "c" : st.scanned[o.id] ? "f" : "";
    return `<span class="${c}">${n}</span>`;
  }).join("")}</div>`;
}

// ───────────────────────── A0 · Notification ─────────────────────────
function rLock() {
  return `<div class="screen lock">
    ${statusBar()}
    <div class="lock-head"><div class="lock-date">Friday, 28 November</div><div class="lock-time">10:41</div></div>
    <button class="notif" data-go="list">
      <div class="app-icon">${I.bag}</div>
      <div class="notif-body">
        <div class="notif-top"><span class="notif-title">4 orders assigned to you</span><span>now</span></div>
        <div class="notif-text">Tap to start scanning at the counter.</div>
      </div>
    </button>
    <div class="lock-foot"><div class="icon-btn">${I.torch}</div><div class="icon-btn">${I.camera}</div></div>
  </div>`;
}

// ───────────────────────── A1 · Your orders ─────────────────────────
function orderRow(o, st, isNext) {
  const slot = st.scanned[o.id];
  const just = st.just === o.id ? "just" : "";
  if (slot) return `<div class="order done ${just}"><div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id} · in slot ${slot}</div></div><div class="badge slot">${slot}</div></div>`;
  if (!isReady(o, st)) return `<div class="order arriving"><div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id}</div></div><div class="badge eta">${I.clock}${o.eta}</div></div>`;
  return `<div class="order tappable ${isNext ? "next" : ""} ${just}" data-act="scan-this" data-id="${o.id}"><div class="o-main">${isNext ? `<div class="o-tag">Scan next</div>` : ""}<div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id}</div></div><div class="badge scan-badge">${I.scan}</div></div>`;
}

function rList(st) {
  const n = nScanned(st);
  const done = allIn(st);
  const wait = !done && !nextBag(st) && pending(st)[0];
  const nb = nextBag(st);
  const sorted = [...ORDERS].sort((a, b) => {
    if (done) return a.slot - b.slot;
    const rank = (o) => (st.scanned[o.id] ? 2 : isReady(o, st) ? 0 : 1);
    return rank(a) - rank(b);
  });

  const groups = [
    ["Ready at counter", sorted.filter((o) => !st.scanned[o.id] && isReady(o, st))],
    ["On the way", sorted.filter((o) => !st.scanned[o.id] && !isReady(o, st))],
    ["In your bag", sorted.filter((o) => st.scanned[o.id]).sort((a, b) => a.slot - b.slot)],
  ];
  let title, sub, cta;
  if (done) { title = "All 4 scanned"; sub = "Seats are unlocked"; cta = `<button class="btn primary" data-act="start">Start Delivery ${I.arrow}</button>`; }
  else if (wait) { title = `${n} of 4 scanned`; sub = `Waiting for ${wait.outlet}`; cta = `<button class="btn waiting"><span class="spinner"></span>Waiting for ${wait.outlet}</button>`; }
  else { title = n ? `${n} of 4 scanned` : `${ORDERS.length} orders to pick up`; sub = n ? `Next: ${nb.outlet}` : "Find each bag at the counter and scan it"; cta = `<button class="btn primary" data-go="scanner">${I.scan}${n ? "Scan next" : "Start scanning"}</button>`; }

  return `<div class="screen">
    ${statusBar()}
    ${toastHTML(st)}
    <div class="head big"><div><div class="big-n">${String(n === 0 ? ORDERS.length : n).padStart(2, "0")}</div><div class="big-l">${n === 0 ? "orders to pick up" : done ? "of 4 scanned / all in your bag" : "of 4 scanned"}</div></div>${helpBtn()}</div>
    <div class="content">${groups.map(([label, list]) => list.length ? `<div class="sec-h"><span>${label}</span><span>${list.length}</span></div><div class="list">${list.map((o) => orderRow(o, st, nb && o.id === nb.id && n > 0)).join("")}</div>` : "").join("")}</div>
    <div class="bottom">${cta}</div>
  </div>`;
}

// ───────────────────────── A2 · Scanner ─────────────────────────
// Printed receipt stapled to the bag: outlet + order no. on top, items, total, QR at the bottom.
function receipt(o) {
  const items = o.items || [];
  const total = items.reduce((s, [, q, p]) => s + q * p, 0);
  return `<div class="receipt">
    <div class="r-outlet">${o.outlet}</div>
    <div class="r-id">#${o.id}</div>
    <div class="r-rule"></div>
    ${items.map(([n, q, p]) => `<div class="r-item"><div>${n}</div><div class="r-line"><span>${q} x ${p}</span><span>₹${q * p}</span></div></div>`).join("")}
    <div class="r-rule"></div>
    <div class="r-total"><span>Total</span><span>₹${total}</span></div>
    <div class="r-rule"></div>
    <div class="r-thanks">Thank you!<br>Visit again.</div>
    ${qr(parseInt(o.id, 10))}
    <div class="r-scan">Scan for delivery</div>
  </div>`;
}
function rScanner(st) {
  const bad = st.sheet === "error" || st.forceError;
  const nb = targetBag(st);
  const target = st.sheet === "match" ? byId(st.current) : bad ? WRONG : nb;
  const chip = st.found
    ? bad ? `<div class="cam-chip bad">${I.alert}Not your order</div>` : `<div class="cam-chip ok">${I.check}Matched</div>`
    : `<div class="cam-chip">Looking for QR…</div>`;

  // Variant A shows which bag to look for; Variant B keeps the panel generic.
  const panel = VARIANT === "A" && nb
    ? `<div class="cb-label">Find this bag · ${nScanned(st)} of 4 scanned</div>
       <div class="find"><div><div class="find-name">${nb.outlet}</div><div class="o-sub">#${nb.id}</div></div><div class="badge">${I.scan}</div></div>`
    : `<div class="cb-title">Scan the QR on the receipt</div><div class="cb-sub">${nScanned(st)} of 4 scanned</div>`;

  let sheet = "";
  if (st.sheet === "match") {
    const o = byId(st.current);
    const nxt = nextBag(st);
    const label = "Done";
    sheet = `<div class="scrim"></div>
    <div class="sheet ${st._anim ? "anim" : ""}">
      <div class="grabber"></div>
      <div class="m-ok">${I.check}Matched</div>
      <div class="m-name">${o.outlet}</div>
      <div class="m-sub">#${o.id}</div>
      <div class="slot-hero">
        <div><div class="sh-label">Put it in slot</div><div class="sh-num">${o.slot}</div></div>
        <div>${grid2(st, o.slot)}<div class="grid-cap">Your bag</div></div>
      </div>
      <button class="btn primary" data-act="placed">${label}</button>
    </div>`;
  }
  if (st.sheet === "error") {
    sheet = `<div class="scrim"></div>
    <div class="sheet ${st._anim ? "anim" : ""}">
      <div class="grabber"></div>
      <div class="err-icon">${I.alert}</div>
      <div class="err-title">Not your order</div>
      <div class="err-text">This bag is assigned to someone else. Leave it at the counter.</div>
      <div class="err-card"><div class="o-name">${WRONG.outlet}</div><div class="o-sub">#${WRONG.id}</div></div>
      <button class="btn secondary" data-act="rescan">${I.scan}Scan again</button>
    </div>`;
  }

  // Camera scene drawn twice: soft (blurred, faded) everywhere, sharp inside the scan frame — like Google Pay / Lens.
  const scene = target ? `<div class="scene"><div class="cam-bag"></div>${receipt(target)}</div>` : "";
  return `<div class="screen scanner">
    ${toastHTML(st)}
    <div class="cam cam-soft">${scene}</div>
    <div class="cam-veil"></div>
    <div class="vf-win"><div class="cam cam-copy">${scene}</div></div>
    <div class="vf ${st.found ? (bad ? "bad found" : "found") : ""}" data-act="scan-now"><i></i><i></i><i></i><i></i><div class="line"></div></div>
    ${statusBar(false)}
    <div class="cam-top"><button class="icon-btn" data-go="list">${I.close}</button>${helpBtn()}</div>
    ${chip}
    <div class="cam-bottom">
      ${panel}
      <button class="manual" data-act="manual">${I.keyboard}Enter code instead</button>
    </div>
    ${sheet}
  </div>`;
}

// ───────────────────────── A3 · Delivery ─────────────────────────
// Seat map (SVG). Rows A (front) → J, seats 1–12 in blocks 3 | 6 | 3, entry bottom-right.
function seatMap(target, st) {
  const L = 30, PITCH = 23, SZ = 18, AIS = 16, Y0 = 62, RP = 24, W = 360, WALK = 318;
  const sx = (n) => L + (n - 1) * PITCH + (n > 3 ? AIS : 0) + (n > 9 ? AIS : 0);
  const ry = (r) => Y0 + "ABCDEFGHIJ".indexOf(r) * RP;
  const aisles = [102.5, 256.5, 345];
  let g = `<rect x="20" y="${ry(target.seat.row) - 3}" width="${W - 26}" height="24" rx="8" fill="var(--blue-50)"/>`;
  for (const r of "ABCDEFGHIJ") {
    const isRow = target.seat.row === r;
    g += `<text x="10" y="${ry(r) + 13}" class="m-rowl ${isRow ? "on" : ""}">${r}</text>`;
    for (let n = 1; n <= 12; n++) {
      const t = isRow && target.seat.no === n;
      g += `<rect x="${sx(n)}" y="${ry(r)}" width="${SZ}" height="${SZ}" rx="5" fill="${t ? "var(--blue-600)" : "var(--seat)"}"/>`;
    }
  }
  const cx = sx(target.seat.no) + 9, cy = ry(target.seat.row) + 9;
  const ax = aisles.reduce((a, b) => (Math.abs(b - cx) < Math.abs(a - cx) ? b : a));
  const ex = cx < ax ? cx + 14 : cx - 14;
  g = `<path d="M345 342 L345 ${WALK} L${ax} ${WALK} L${ax} ${cy} L${ex} ${cy}" class="m-path"/>` + g;
  g += `<circle cx="${cx}" cy="${cy}" r="13" class="m-pulse"/><circle cx="${cx}" cy="${cy}" r="3.2" fill="#fff"/>`;
  return `<svg viewBox="0 0 ${W} 356" class="seatmap">
    <path d="M40 26 Q180 4 320 26" class="m-screen"/><text x="180" y="44" class="m-lbl">SCREEN ${target.seat.screen}</text>${g}
    <rect x="322" y="338" width="34" height="14" rx="7" fill="var(--text)"/><text x="339" y="348.5" class="m-entry">Entry</text>
  </svg>`;
}

const miniRow = (o, st) => `<div class="order mini"><div class="o-main"><div class="o-name">Screen ${o.seat.screen} · ${seatCode(o)}</div><div class="o-sub">${o.outlet} · #${o.id}${st.retry[o.id] ? " · retry" : ""}</div></div><div class="badge slot">${o.slot}</div></div>`;
const pastRow = (o, ret) => `<div class="order mini past"><div class="o-main"><div class="o-name">Screen ${o.seat.screen} · ${seatCode(o)}</div><div class="o-sub">${ret ? "Returned to counter" : "Delivered"}</div></div><div class="badge">${ret ? I.back : I.check}</div></div>`;

// iOS-style collapsed stack: first card visible, the rest tucked underneath.
function stack(st) {
  const rest = st.queue.slice(1).map(byId);
  const past = [...st.done.map((id) => pastRow(byId(id), false)), ...st.returned.map((id) => pastRow(byId(id), true))];
  if (!rest.length && !past.length) return "";
  if (st.stackOpen) {
    return `<div class="stack-head"><span>Up next</span><button data-act="stack">Show less</button></div>
      <div class="list tight">${rest.map((o) => miniRow(o, st)).join("")}${past.join("")}</div>`;
  }
  if (!rest.length) return `<div class="stack-head"><span>Up next</span><button data-act="stack">${past.length} done</button></div>
    <div class="stack" data-act="stack" style="--layers:0">
      <div class="order mini none"><div class="o-main"><div class="o-name">No more deliveries</div><div class="o-sub">This is your last one for this run</div></div><div class="badge">${I.check}</div></div>
    </div>`;
  const layers = Math.min(rest.length - 1, 2);
  return `<div class="stack-head"><span>Up next</span>${rest.length > 1 || past.length ? `<button data-act="stack">${rest.length - 1 ? `+${rest.length - 1} more` : `${past.length} done`}</button>` : ""}</div>
    <div class="stack ${st.enter ? "shift" : ""}" data-act="stack" style="--layers:${layers}">
      ${layers > 1 ? `<div class="layer l2"></div>` : ""}${layers > 0 ? `<div class="layer l1"></div>` : ""}
      ${miniRow(rest[0], st)}
    </div>`;
}

function cardActions(o, st) {
  if (st.phase === "flash" || st.phase === "leave") return `<div class="c-done"><span>${I.check}</span>Delivered</div>`;
  if (st.buzzing) return `<button class="cbtn buzzing"><span class="ripple"></span>${I.buzz}Buzzing…</button>`;
  if (!st.buzzes) return `<button class="cbtn" data-act="buzz">${I.buzz}Buzz customer</button>`;
  const second = st.buzzes === 1
    ? `<button class="cbtn ghost" data-act="buzz">Buzz again · 1 left</button>`
    : `<button class="cbtn ghost" data-act="notfound">Can’t find them</button>`;
  return `<div class="row2">${second}<button class="cbtn" data-act="delivered">${I.check}Delivered</button></div>`;
}

function mainCard(o, st, compact) {
  const n = st.done.length + st.returned.length + 1;
  const cls = st.phase === "leave" ? "leave" : st.enter ? "in" : "";
  return `<div class="dcard ${compact ? "compact" : ""} ${cls}">
    <div class="c-top"><span>Now delivering${st.retry[o.id] ? " · second try" : ""}</span><span>${n} of 4</span></div>
    <div class="c-seat">
      <div><small>Screen</small><b>${o.seat.screen}</b></div>
      <div><small>Row</small><b>${o.seat.row}</b></div>
      <div><small>Seat</small><b>${o.seat.no}</b></div>
    </div>
    ${compact ? `<div class="c-slot-line">Slot ${o.slot} · ${o.outlet} · #${o.id}</div>` : `
    <div class="c-slot">
      <div><div class="c-slot-l">Take from slot</div><div class="c-slot-n">${o.slot}</div><div class="c-out">${o.outlet} · #${o.id}</div></div>
      ${grid2({ scanned: {} }, o.slot, "on-blue")}
    </div>`}
    <div class="c-actions">${cardActions(o, st)}</div>
  </div>`;
}

function rDeliver(st) {
  ensureQueue(st);
  const o = byId(st.queue[0]);
  const toggle = `<div class="toggle"><button class="${st.view === "list" ? "on" : ""}" data-act="view-list">${I.list}List</button><button class="${st.view === "map" ? "on" : ""}" data-act="view-map">${I.map}Map</button></div>`;
  const body = st.view === "map"
    ? `<div class="map-card">${seatMap(o, st)}</div>${mainCard(o, st, true)}`
    : `${stack(st)}${mainCard(o, st, false)}`;

  let sheet = "";
  if (st.sheet === "notfound") {
    const retry = st.retry[o.id];
    sheet = `<div class="scrim"></div><div class="sheet ${st._anim ? "anim" : ""}">
      <div class="grabber"></div>
      <div class="err-icon">${I.alert}</div>
      <div class="err-title">Customer not found</div>
      <div class="err-text">No one responded to 2 buzzes at ${seatCode(o)}, Screen ${o.seat.screen}. ${retry ? "Take the bag back to the counter." : `Keep the bag in slot ${o.slot} and try again at the end.`}</div>
      <button class="btn primary" data-act="${retry ? "return" : "skip"}">${retry ? "Return to counter" : "Skip, try at the end"}</button>
      <button class="btn secondary" data-act="supervisor">Call supervisor</button>
    </div>`;
  }
  return `<div class="screen">
    ${statusBar()}
    ${toastHTML(st)}
    <div class="top between">${toggle}${helpBtn()}</div>
    <div class="dl ${st.view} ${st.stackOpen && st.view === "list" ? "open" : ""}">${body}</div>
    ${sheet}
  </div>`;
}

// ───────────────────────── A4 · Run complete ─────────────────────────
function rComplete(st) {
  const d = st.done.length, r = st.returned.length;
  return `<div class="screen complete">
    ${statusBar()}
    ${toastHTML(st)}
    <div class="top">${helpBtn()}</div>
    <div class="ph">
      <div class="done-icon">${I.check}</div>
      <h3>${r ? `${d} of 4 delivered` : "All 4 delivered"}</h3>
      <p>${r ? `${r} bag returned to the counter.<br>Your supervisor has been told.` : "Your bag is empty.<br>Nice run."}</p>
      <div class="stats"><div><b>11</b><span>min</span></div><div><b>${d}</b><span>delivered</span></div><div><b>2</b><span>screens</span></div></div>
    </div>
    <div class="bottom"><button class="btn primary" data-act="next-run">Next orders ${I.arrow}</button></div>
  </div>`;
}

// ───────────────────────── B1 · Moviegoer: buzz notification ─────────────────────────
function rCustomer() {
  const o = byId("4821");
  const steps = ["Ordered", "Picked up", "In the hall", "At your seat"];
  return `<div class="screen cust">
    ${statusBar(THEME !== "light")}
    <div class="lock-head"><div class="lock-date">Friday, 28 November</div><div class="lock-time">10:41</div></div>
    <div class="live-card">
      <div class="live-meta"><span class="live-brand">snacket</span><span>now</span></div>
      <div class="live-top">
        <div class="live-icon"><i></i><i></i>${I.buzz}</div>
        <div class="live-head">
          <div class="live-title">Your order is here</div>
          <div class="live-sub">Look up, staff is at Row ${o.seat.row}</div>
        </div>
      </div>
      <div class="live-chips">
        <span><small>Screen</small>${o.seat.screen}</span>
        <span><small>Seat</small>${seatCode(o)}</span>
        <span class="wide"><small>Order</small>${o.outlet} · #${o.id}</span>
      </div>
      <div class="live-track">
        <div class="lt-bar"><i></i><b></b></div>
        <div class="lt-steps">${steps.map((s, i) => `<span class="${i === steps.length - 1 ? "on" : ""}">${s}</span>`).join("")}</div>
      </div>
    </div>
    <div class="lock-foot"><div class="icon-btn">${I.torch}</div><div class="icon-btn">${I.camera}</div></div>
  </div>`;
}

// ───────────────────────── Help (? on every screen) ─────────────────────────
// One centred card per screen: what's happening, 3 steps, one tip, then escalate to a supervisor.
const HELP = {
  list: {
    title: "Picking up your orders",
    intro: "These bags are assigned to you. Collect all of them from the counter before you start delivering.",
    steps: [
      "Find a bag by the <b>outlet name</b> printed in bold on its receipt.",
      "Tap <b>Start scanning</b>, or tap the order in the list, and scan the QR on the receipt.",
      "Put the bag in the <b>slot number</b> the app shows you.",
    ],
    tip: "An order showing a time is still on its way. Scan the others, and the app tells you when it arrives.",
  },
  listDone: {
    title: "All bags are in",
    intro: "Every order for this run is scanned and in your bag. Seats are now unlocked.",
    steps: [
      "Check each bag is in the slot shown next to it.",
      "Tap <b>Start Delivery</b>. Customers get an \u201con its way\u201d message.",
      "Deliver slot 1 first, then 2, 3 and 4.",
    ],
    tip: "The slots are already in the best order. You don\u2019t need to plan the route.",
  },
  scanner: {
    title: "Scanning a bag",
    intro: "Point the camera at the receipt stapled to the bag. It scans on its own.",
    steps: [
      "Hold the phone over the <b>QR code</b> at the bottom of the receipt.",
      "Keep the QR inside the frame until it says <b>Matched</b>.",
      "Torn or wet receipt? Tap <b>Enter code instead</b> and type the order number.",
    ],
    tip: "If it says \u201cNot your order\u201d, leave that bag on the counter. It belongs to someone else.",
  },
  match: {
    title: "Bag matched",
    intro: "This bag is yours. The big number tells you where it goes in your bag.",
    steps: [
      "Look at the <b>slot number</b>.",
      "Put the bag in that compartment. Your bag has labels 1 to 4 inside.",
      "Tap <b>Done</b> and scan the next bag.",
    ],
    tip: "The scan order doesn\u2019t matter. Slot 1 is always delivered first.",
  },
  error: {
    title: "Not your order",
    intro: "This bag is assigned to another staff member\u2019s run.",
    steps: [
      "Put this bag back on the counter.",
      "Tap <b>Scan again</b>.",
      "Find your bag by the <b>outlet name</b> on the receipt.",
    ],
    tip: "Most bags look the same. The bold outlet name on the receipt is the quickest way to spot yours.",
  },
  deliver: {
    title: "Delivering an order",
    intro: "The blue card shows the order you\u2019re delivering now. Follow it one step at a time.",
    steps: [
      "Take the bag from the <b>slot</b> shown on the card.",
      "Walk to the <b>Screen, Row and Seat</b>. Tap <b>Map</b> to see the seat layout.",
      "At the row, tap <b>Buzz customer</b>. Their phone lights up. Hand over the bag and tap <b>Delivered</b>.",
    ],
    tip: "No reply after 2 buzzes? Tap <b>Can\u2019t find them</b>. You\u2019ll try again at the end of the run.",
  },
  complete: {
    title: "Run complete",
    intro: "Every order in this run has been delivered or handed back.",
    steps: [
      "Make sure your bag is empty.",
      "Return any bag marked <b>Returned</b> to the counter.",
      "Tap <b>Next orders</b> when you\u2019re ready for your next run.",
    ],
    tip: "New orders arrive as a notification, so you can wait at the counter.",
  },
};

function helpKey(st) {
  if (st.screen === "scanner") return st.sheet === "match" ? "match" : st.sheet === "error" ? "error" : "scanner";
  if (st.screen === "list") return allIn(st) ? "listDone" : "list";
  return HELP[st.screen] ? st.screen : "list";
}

function helpDialog(st) {
  const h = HELP[helpKey(st)];
  return `<div class="help-scrim" data-act="help-close"></div>
  <div class="help" role="dialog" aria-label="Help">
    <div class="help-top">
      <div class="help-ic">${I.help}</div>
      <button class="help-x" data-act="help-close" aria-label="Close">${I.close}</button>
    </div>
    <div class="help-eyebrow">How this screen works</div>
    <div class="help-title">${h.title}</div>
    <div class="help-intro">${h.intro}</div>
    <div class="help-steps">${h.steps.map((s, i) => `<div class="help-step"><span>${i + 1}</span><p>${s}</p></div>`).join("")}</div>
    <div class="help-tip">${I.bulb}<p>${h.tip}</p></div>
    <div class="help-more"><b>Need more help?</b><span>Your supervisor will call you right away.</span></div>
    <button class="btn primary help-cta" data-act="help-supervisor">${I.phone}Contact supervisor</button>
  </div>`;
}

const SCREENS = { lock: rLock, list: rList, scanner: rScanner, deliver: rDeliver, complete: rComplete, customer: rCustomer };
const LIVE = document.body.classList.contains("live");
const HW = `<i class="hw hw-action"></i><i class="hw hw-vol1"></i><i class="hw hw-vol2"></i><i class="hw hw-power"></i>`;
const device = (st) => `<div class="device ${THEME}">${LIVE ? HW : ""}<div class="viewport">${SCREENS[st.screen](st)}${st.help ? helpDialog(st) : ""}</div><div class="island"></div><div class="home-ind"></div></div>`;

// ───────────────────────── Render ─────────────────────────
const stage = document.getElementById("stage");

function render() {
  if (MODE === "all") return renderAll();
  const changed = last.screen !== S.screen;
  S._anim = last.sheet !== S.sheet;
  stage.className = "stage";
  stage.innerHTML = `<div class="device-wrap">${device(S)}</div>`;
  if (changed) stage.querySelector(".screen").classList.add("enter");
  last.screen = S.screen; last.sheet = S.sheet;
  renderJump(); fit();
}

const ALL3 = { 4807: 3, 4821: 1, 4815: 4 };
const ALL4 = { ...ALL3, 4816: 2 };
const D = { screen: "deliver", arrived: true, scanned: ALL4 };
const BOARD = [
  ["A0", "Notification", { screen: "lock" }],
  ["A1", "Your orders", { screen: "list" }],
  ["A2", "Scanner", { screen: "scanner" }],
  ["A2a", "Matched → slot 3", { screen: "scanner", sheet: "match", current: "4807", found: true, scanned: { 4807: 3 } }],
  
  ["A1", "After a scan · back to list", { screen: "list", scanned: { 4807: 3 } }],
  ["A2b", "Not your order", { screen: "scanner", sheet: "error", found: true, forceError: true, scanned: { 4807: 3 } }],
  ["A1", "Waiting on late order", { screen: "list", scanned: ALL3 }],
  ["A1", "All scanned", { screen: "list", arrived: true, scanned: ALL4 }],
  ["A3", "Delivery 1 · list", { ...D }],
  ["A3", "Stack expanded", { ...D, stackOpen: true }],
  ["A3", "Delivery 1 · map", { ...D, view: "map" }],
  ["A3", "Buzzing", { ...D, buzzing: true }],
  ["A3", "Buzzed once", { ...D, buzzes: 1 }],
  ["A3", "Buzzed twice", { ...D, buzzes: 2 }],
  ["A3x", "Customer not found", { ...D, buzzes: 2, sheet: "notfound" }],
  ["A3", "Delivered", { ...D, buzzes: 1, phase: "flash" }],
  ["A3", "Delivery 3 · Screen 4 map", { ...D, view: "map", queue: ["4807", "4815"], done: ["4821", "4816"] }],
  ["A4", "Run complete", { screen: "complete", done: ["4821", "4816", "4807", "4815"] }],
  ["B1", "Moviegoer · buzz notification", { screen: "customer" }],
];

function renderAll() {
  stage.className = "stage all";
  stage.innerHTML = `<div class="ov">${BOARD.map(([id, label, st]) => `
    <div class="ov-item"><div class="ov-frame">${device({ ...fresh(), ...st })}</div>
    <div class="ov-label"><b>${id}</b>${label}</div></div>`).join("")}</div>`;
  renderJump();
}

const JUMPS = [
  ["A0", "Notification", () => reset({ screen: "lock" })],
  ["A1", "Your orders", () => reset({ screen: "list" })],
  ["A2", "Scanner", () => { reset({ screen: "list" }); go("scanner"); }],
  ["A2a", "Matched → slot", () => reset({ screen: "scanner", sheet: "match", current: "4807", found: true, scanned: { 4807: 3 } })],
  ["A2b", "Not your order", () => reset({ screen: "scanner", sheet: "error", found: true, forceError: true })],
  ["A3", "Delivering", () => reset({ ...D })],
  ["A4", "Run complete", () => reset({ screen: "complete", done: ["4821", "4816", "4807", "4815"] })],
  ["B1", "Moviegoer · buzz", () => reset({ screen: "customer" })],
];
function renderJump() {
  const key = S.sheet ? `${S.screen}-${S.sheet}` : S.screen;
  const map = { lock: "A0", list: "A1", scanner: "A2", "scanner-match": "A2a", "scanner-error": "A2b", deliver: "A3", complete: "A4", customer: "B1" };
  const jumpEl = document.getElementById("jump");
  if (!jumpEl) return;
  jumpEl.innerHTML = JUMPS.map(([id, label], i) =>
    `<button data-jump="${i}" class="${MODE === "proto" && map[key] === id ? "on" : ""}"><span>${id}</span>${label}</button>`).join("");
}

function fit() {
  const r = stage.getBoundingClientRect();
  const [H, W] = LIVE ? [924, 450] : [866, 412];
  const sc = Math.min(1, (r.height - 40) / H, (r.width - 24) / W);
  document.documentElement.style.setProperty("--sc", sc.toFixed(3));
}

// ───────────────────────── Behaviour ─────────────────────────
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

// Toasts own their timer, so navigating never leaves one stuck on screen.
function toast(title, text, ms = 2800) {
  clearTimeout(toastTimer);
  S.toast = { title, text };
  render();
  toastTimer = setTimeout(() => { S.toast = null; if (MODE === "proto") render(); }, ms);
}

function reset(patch) {
  clearTimers(); clearTimeout(arrivalTimer); clearTimeout(toastTimer); arrivalTimer = null;
  S = { ...fresh(), ...patch };
  last.screen = null; MODE = "proto"; syncMode();
  render();
}

function go(screen) {
  clearTimers();
  S.screen = screen; S.sheet = null; S.found = false; S.help = false;
  if (screen !== "list") S.just = null;
  if (screen === "list") S.pick = null;
  render();
  if (screen === "scanner") later(detect, 1800);
  if (screen === "list") { maybeScheduleArrival(); later(() => { S.just = null; }, 1300); }
}

function detect() {
  if (S.screen !== "scanner" || S.sheet || S.help) return;
  clearTimers();
  if (S.forceError) {
    S.found = true; render(); vibrate([70, 50, 70]);
    later(() => { S.sheet = "error"; render(); }, 380);
    return;
  }
  const o = targetBag(S);
  if (!o) return;
  S.found = true; render(); vibrate(35);
  later(() => { S.scanned[o.id] = o.slot; S.current = o.id; S.sheet = "match"; render(); vibrate([0, 30, 60, 30]); }, 480);
}

function maybeScheduleArrival() {
  if (S.arrived || arrivalTimer) return;
  if (!nextBag(S) && pending(S).length) arrivalTimer = setTimeout(arrive, 3800);
}

function arrive() {
  clearTimeout(arrivalTimer); arrivalTimer = null;
  if (S.arrived) return;
  const o = pending(S)[0];
  S.arrived = true;
  if (!o) return render();
  S.just = o.id; vibrate([40, 60, 40]);
  toast(`${o.outlet} just arrived`, "It's ready at the counter.", 3200);
}

function startDelivery() {
  S.view = "list"; S.enter = true;
  go("deliver"); S.enter = false;
  toast("Customers notified", "Each customer gets an “on its way” message.");
}

function nextDelivery() {
  S.buzzes = 0; S.phase = null;
  if (!S.queue.length) return go("complete");
  S.enter = true; render(); S.enter = false;
}

function act(name, el) {
  switch (name) {
    case "scan-this": S.pick = el && el.dataset.id; return go("scanner");
    case "placed":
      S.just = S.current; S.sheet = null; S.current = null; S.pick = null;
      if (allIn(S)) return startDelivery();
      if (VARIANT === "A" && nextBag(S)) { S.found = false; render(); later(detect, 1800); return; }
      return go("list");
    case "start": return startDelivery();
    case "rescan": S.forceError = false; S.sheet = null; S.found = false; render(); later(detect, 1400); return;
    case "scan-now": if (!S.sheet && !S.found) detect(); return;
    case "manual": return;
    case "restart": return reset({});
    case "next-run": return reset({ screen: "list" });
    case "wrong": reset({ screen: "list", scanned: { ...S.scanned }, arrived: S.arrived }); S.forceError = true; return go("scanner");
    case "arrive": return arrive();
    case "variant": return;
    case "view-list": S.view = "list"; return render();
    case "view-map": S.view = "map"; return render();
    case "stack": S.stackOpen = !S.stackOpen; return render();
    case "buzz":
      S.buzzing = true; render(); vibrate([200, 100, 200]);
      later(() => { S.buzzing = false; S.buzzes++; render(); }, 1800); return;
    case "delivered":
      S.phase = "flash"; render(); vibrate(60);
      later(() => { S.phase = "leave"; render(); }, 650);
      later(() => { S.done.push(S.queue.shift()); S.stackOpen = false; nextDelivery(); }, 1200); return;
    case "notfound": S.sheet = "notfound"; return render();
    case "skip": { const id = S.queue.shift(); S.retry[id] = true; S.queue.push(id); S.sheet = null; return nextDelivery(); }
    case "return": S.sheet = null; S.returned.push(S.queue.shift()); return nextDelivery();
    case "help":
      clearTimers(); S.help = true; return render();
    case "help-close":
      S.help = false; render();
      if (S.screen === "scanner" && !S.sheet && !S.found) later(detect, 1800);
      return;
    case "help-supervisor":
      S.help = false;
      if (S.screen === "scanner" && !S.sheet && !S.found) later(detect, 1800);
      return toast("Supervisor notified", "They'll call you in a moment.");
    case "supervisor": { const o = byId(S.queue[0]); S.sheet = null; return toast("Supervisor notified", `They'll call you about ${seatCode(o)}.`); }
  }
}

document.addEventListener("click", (e) => {
  const j = e.target.closest("[data-jump]");
  if (j) return JUMPS[+j.dataset.jump][2]();
  const m = e.target.closest("[data-mode]");
  if (m) { MODE = m.dataset.mode; syncMode(); last.screen = null; return render(); }
  const t = e.target.closest("[data-theme]");
  if (t) { THEME = t.dataset.theme; syncMode(); return render(); }
  const v = e.target.closest("[data-variant]");
  if (v) { VARIANT = v.dataset.variant; syncMode(); last.screen = null; return render(); }
  if (MODE === "all") return;
  const a = e.target.closest("[data-act]");
  if (a) return act(a.dataset.act, a);
  const g = e.target.closest("[data-go]");
  if (g) return go(g.dataset.go);
});

function syncMode() {
  document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === MODE));
  document.querySelectorAll("[data-theme]").forEach((b) => b.classList.toggle("on", b.dataset.theme === THEME));
  document.querySelectorAll("[data-variant]").forEach((b) => b.classList.toggle("on", b.dataset.variant === VARIANT));
}

window.addEventListener("resize", () => MODE === "proto" && fit());
syncMode();
render();
