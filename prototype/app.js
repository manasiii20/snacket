/* Snacket Ops — staff app prototype (v0.2, light)
   Vanilla JS state machine. Every screen is a pure function of state,
   so the "All screens" board renders the exact same components. */

// ───────────────────────── Data ─────────────────────────
// `slot` = delivery sequence decided by the system (revealed only on scan).
const ORDERS = [
  { id: "4821", outlet: "McDonald's", slot: 3, ready: true,  seat: { screen: 4, row: "C", no: 9 } },
  { id: "4807", outlet: "Starbucks",  slot: 1, ready: true,  seat: { screen: 2, row: "E", no: 12 } },
  { id: "4833", outlet: "Domino's",   slot: 4, ready: true,  seat: { screen: 4, row: "F", no: 3 } },
  { id: "4840", outlet: "Theobroma",  slot: 2, ready: false, seat: { screen: 2, row: "H", no: 7 }, eta: "3 min", etaShort: "3m" },
];
const WRONG = { id: "5130", outlet: "Burger King" };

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
  const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#f3f0e9"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg class="r-qr" viewBox="0 0 21 21" shape-rendering="crispEdges" fill="#121212">${cells}${f(0, 0)}${f(14, 0)}${f(0, 14)}</svg>`;
}


I.user = P('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>');

// ───────────────────────── State ─────────────────────────
const fresh = () => ({ screen: "lock", scanned: {}, arrived: false, sheet: null, current: null, found: false, forceError: false, toast: null, just: null,
  started: false, queue: null, buzzes: 0, buzzing: false, done: [], returned: [], retry: {}, view: "list", flash: false });
let S = fresh();
let MODE = "proto";
let timers = [];
let arrivalTimer = null;
let last = { screen: null, sheet: null };

const isReady = (o, st) => o.ready || st.arrived;
const nScanned = (st) => Object.keys(st.scanned).length;
const nextBag = (st) => ORDERS.find((o) => !st.scanned[o.id] && isReady(o, st));
const pending = (st) => ORDERS.filter((o) => !st.scanned[o.id] && !isReady(o, st));
const allIn = (st) => nScanned(st) === ORDERS.length;
const byId = (id) => ORDERS.find((o) => o.id === id);

// ───────────────────────── Components ─────────────────────────
const statusBar = (light) => `<div class="statusbar ${light ? "light" : ""}"><span>7:42</span>${statusIcons}</div>`;
const toastHTML = (st) => (st.toast ? `<div class="toast"><b>${st.toast.title}</b><span>${st.toast.text}</span></div>` : "");

// 2×2 bag, compartments labelled 1–4 (as printed inside the bag)
function grid2(st, cur) {
  return `<div class="grid2">${[1, 2, 3, 4].map((n) => {
    const o = ORDERS.find((x) => x.slot === n);
    const cls = n === cur ? "c" : st.scanned[o.id] ? "f" : "";
    return `<span class="${cls}">${n}</span>`;
  }).join("")}</div>`;
}

// ───────────────────────── A0 · Lock screen notification ─────────────────────────
function rLock() {
  return `<div class="screen lock">
    ${statusBar()}
    <div class="lock-head"><div class="lock-date">Friday, 28 November</div><div class="lock-time">7:42</div></div>
    <button class="notif" data-go="list">
      <div class="app-icon">${I.bag}</div>
      <div class="notif-body">
        <div class="notif-top"><span>Snacket Ops</span><span>now</span></div>
        <div class="notif-title">4 orders assigned to you</div>
        <div class="notif-text">3 ready at counter, 1 on the way. Tap to start scanning.</div>
      </div>
    </button>
    <div class="lock-foot"><div class="icon-btn">${I.torch}</div><div class="icon-btn">${I.camera}</div></div>
  </div>`;
}

// ───────────────────────── A1 · Orders list (+ scan CTA) ─────────────────────────
function orderRow(o, st) {
  const slot = st.scanned[o.id];
  const just = st.just === o.id ? "just" : "";
  if (slot) return `<div class="order done ${just}"><div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id} · in slot ${slot}</div></div><div class="badge slot">${slot}</div></div>`;
  if (!isReady(o, st)) return `<div class="order arriving"><div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">On the way to counter</div></div><div class="badge">${o.etaShort}</div></div>`;
  return `<div class="order ${just}" data-go="scanner"><div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id}</div></div><div class="badge">${I.scan}</div></div>`;
}

function rList(st) {
  const n = nScanned(st);
  const done = allIn(st);
  const wait = !done && !nextBag(st) && pending(st)[0];
  const readyLeft = ORDERS.filter((o) => !st.scanned[o.id] && isReady(o, st)).length;
  const pend = pending(st).length;

  const sorted = [...ORDERS].sort((a, b) => {
    if (done) return a.slot - b.slot;
    const rank = (o) => (st.scanned[o.id] ? 2 : isReady(o, st) ? 0 : 1);
    return rank(a) - rank(b);
  });

  let title, sub;
  if (done) { title = "All 4 scanned"; sub = "Seats are unlocked"; }
  else if (n === 0) { title = `${ORDERS.length} orders to pick up`; sub = `${readyLeft} ready at counter${pend ? ` · ${pend} on the way` : ""}`; }
  else if (wait) { title = `${n} of 4 scanned`; sub = `${wait.outlet} is on the way · ${wait.eta}`; }
  else { title = `${n} of 4 scanned`; sub = `${readyLeft} ready at counter${pend ? ` · ${pend} on the way` : ""}`; }

  let cta;
  if (done) cta = `<button class="btn primary" data-go="deliver">Show seats ${I.arrow}</button>`;
  else if (wait) cta = `<button class="btn waiting"><span class="spinner"></span>Waiting for ${wait.outlet}</button>`;
  else cta = `<button class="btn primary" data-go="scanner">${I.scan}${n ? "Scan next" : "Start scanning"}</button>`;

  return `<div class="screen">
    ${statusBar()}
    ${toastHTML(st)}
    <div class="top"><div class="icon-row"><button class="icon-btn">${I.history}</button><button class="icon-btn">${I.user}</button></div></div>
    <div class="content">
      <div class="title">${title}</div>
      <div class="subtitle">${sub}</div>
      <div class="list">${sorted.map((o) => orderRow(o, st)).join("")}</div>
    </div>
    <div class="bottom">
      ${done ? "" : `<div class="footnote">${I.lock}Seats show once all 4 are scanned</div>`}
      ${cta}
    </div>
  </div>`;
}

// ───────────────────────── A2 · Scanner + sheets ─────────────────────────
function rScanner(st) {
  const bad = st.sheet === "error" || st.forceError;
  const target = st.sheet === "match" ? byId(st.current) : bad ? WRONG : nextBag(st);
  const chip = st.found
    ? bad ? `<div class="cam-chip bad">${I.alert}Not your order</div>` : `<div class="cam-chip ok">${I.check}Matched</div>`
    : `<div class="cam-chip">Looking for QR…</div>`;

  let sheet = "";
  if (st.sheet === "match") {
    const o = byId(st.current);
    const label = allIn(st) ? "Done · Show seats" : nextBag(st) ? "Done · Scan next" : "Done · Back to list";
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

  return `<div class="screen scanner">
    <div class="cam">
      ${target ? `<div class="cam-bag"></div>
      <div class="receipt">
        <div class="r-outlet">${target.outlet}</div>
        <div class="r-meta"><span>SNACKET #${target.id}</span><span>SEAT DELIVERY</span></div>
        ${qr(parseInt(target.id, 10))}
        <div class="r-foot">SCAN TO PICK UP</div>
      </div>` : ""}
    </div>
    <div class="vf ${st.found ? (bad ? "bad found" : "found") : ""}" data-act="scan-now"><i></i><i></i><i></i><i></i><div class="line"></div></div>
    ${statusBar(true)}
    <div class="cam-top">
      <button class="icon-btn" data-go="list">${I.close}</button>
      <button class="icon-btn">${I.torch}</button>
    </div>
    ${chip}
    <div class="cam-bottom">
      <div class="cb-title">Scan the QR on the receipt</div>
      <div class="cb-sub">${nScanned(st)} of 4 scanned</div>
      <button class="manual" data-act="manual">${I.keyboard}Enter code instead</button>
    </div>
    ${sheet}
  </div>`;
}


// ───────────────────────── Batch 2 · Delivery ─────────────────────────
I.buzz = P('<rect x="7.5" y="3" width="9" height="18" rx="2.2"/><path d="M3.5 9v6M20.5 9v6"/>');
I.list = P('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', 2.2);
I.map = P('<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M4 9h16M8 13h2M14 13h2M8 16h2M14 16h2"/>');

const seatCode = (o) => `${o.seat.row}${o.seat.no}`;
const ensureQueue = (st) => { if (!st.queue) st.queue = [...ORDERS].sort((a, b) => a.slot - b.slot).map((o) => o.id); };
const activeOrder = (st) => (st.started && st.queue.length ? byId(st.queue[0]) : null);

// ── Seat map (SVG). Rows A (front) → J, seats 1–12 in blocks 3 | 6 | 3, entry bottom-right.
function seatMap(screenNo, target, st) {
  const L = 30, P = 23, S = 18, AIS = 16, Y0 = 62, RP = 24, W = 360, WALK = 318;
  const sx = (n) => L + (n - 1) * P + (n > 3 ? AIS : 0) + (n > 9 ? AIS : 0);
  const ry = (r) => Y0 + "ABCDEFGHIJ".indexOf(r) * RP;
  const aisles = [102.5, 256.5, 345];
  const others = (st.queue || []).map(byId).filter((o) => o && o !== target && o.seat.screen === screenNo);
  let g = "";
  if (target) g += `<rect x="20" y="${ry(target.seat.row) - 3}" width="${W - 26}" height="24" rx="8" fill="var(--blue-50)"/>`;
  for (const r of "ABCDEFGHIJ") {
    const isRow = target && target.seat.row === r;
    g += `<text x="10" y="${ry(r) + 13}" class="m-rowl ${isRow ? "on" : ""}">${r}</text>`;
    for (let n = 1; n <= 12; n++) {
      const t = target && isRow && target.seat.no === n;
      const o = others.find((x) => x.seat.row === r && x.seat.no === n);
      const fill = t ? "var(--blue-600)" : o ? "var(--blue-100)" : "#e9e9e6";
      g += `<rect x="${sx(n)}" y="${ry(r)}" width="${S}" height="${S}" rx="5" fill="${fill}"/>`;
      if (o) g += `<text x="${sx(n) + 9}" y="${ry(r) + 13}" class="m-other">${o.slot}</text>`;
    }
  }
  if (target) {
    const cx = sx(target.seat.no) + 9, cy = ry(target.seat.row) + 9;
    const ax = aisles.reduce((a, b) => (Math.abs(b - cx) < Math.abs(a - cx) ? b : a));
    const ex = cx < ax ? cx + 14 : cx - 14;
    g = `<path d="M345 342 L345 ${WALK} L${ax} ${WALK} L${ax} ${cy} L${ex} ${cy}" class="m-path"/>` + g;
    g += `<circle cx="${cx}" cy="${cy}" r="13" class="m-pulse"/><circle cx="${cx}" cy="${cy}" r="3.2" fill="#fff"/>`;
  }
  return `<svg viewBox="0 0 ${W} 356" class="seatmap">
    <path d="M40 26 Q180 4 320 26" class="m-screen"/><text x="180" y="44" class="m-lbl">SCREEN</text>
    ${g}
    <rect x="322" y="338" width="34" height="14" rx="7" fill="var(--text)"/><text x="339" y="348.5" class="m-entry">Entry</text>
  </svg>`;
}

function upcomingRow(o, st) {
  const retry = st.retry[o.id] ? " · retry" : "";
  return `<div class="order"><div class="o-main"><div class="o-name">Screen ${o.seat.screen} · ${seatCode(o)}</div><div class="o-sub">${o.outlet} · #${o.id}${retry}</div></div><div class="badge slot">${o.slot}</div></div>`;
}
function doneRow(o, returned) {
  return `<div class="order past"><div class="o-main"><div class="o-name">Screen ${o.seat.screen} · ${seatCode(o)}</div><div class="o-sub">${returned ? "Returned to counter" : "Delivered"}</div></div><div class="badge">${returned ? I.back : I.check}</div></div>`;
}

function activeCard(o, st) {
  return `<div class="active ${st.flash ? "ok" : ""} ${st._advance ? "in" : ""}">
    <div class="a-top"><span>Screen ${o.seat.screen}</span><span class="a-slot">Slot ${o.slot}</span></div>
    <div class="a-seat">${seatCode(o)}</div>
    <div class="a-row">Row ${o.seat.row} · Seat ${o.seat.no}</div>
    <div class="a-meta">${o.outlet} · #${o.id}${st.retry[o.id] ? " · second try" : ""}</div>
    ${st.flash ? `<div class="a-done"><span>${I.check}</span>Delivered</div>` : ""}
  </div>`;
}

function dock(st) {
  const o = activeOrder(st);
  if (!st.started) return `<div class="footnote">${I.buzz}Customers get an “on its way” message</div><button class="btn primary" data-act="start">Start delivery ${I.arrow}</button>`;
  if (st.flash) return `<button class="btn primary">${I.check}Delivered</button>`;
  if (st.buzzing) return `<div class="footnote">Watch for a phone lighting up in Row ${o.seat.row}</div><button class="btn buzzing"><span class="ripple"></span>${I.buzz}Buzzing…</button>`;
  if (!st.buzzes) return `<div class="footnote">Buzz when you reach Row ${o.seat.row}</div><button class="btn primary" data-act="buzz">${I.buzz}Buzz customer</button>`;
  const second = st.buzzes === 1
    ? `<button class="btn secondary half" data-act="buzz">Buzz again · 1 left</button>`
    : `<button class="btn secondary half danger" data-act="notfound">Can’t find customer</button>`;
  return `<div class="footnote">Buzzed ${st.buzzes} of 2</div><div class="row2">${second}<button class="btn primary half" data-act="delivered">${I.check}Delivered</button></div>`;
}

function rDeliver(st) {
  ensureQueue(st);
  const o = activeOrder(st);
  const focus = o || byId(st.queue[0]);
  const toggle = `<div class="toggle"><button class="${st.view === "list" ? "on" : ""}" data-act="view-list">${I.list}List</button><button class="${st.view === "map" ? "on" : ""}" data-act="view-map">${I.map}Map</button></div>`;
  const n = st.done.length + st.returned.length;

  let body;
  if (st.view === "map") {
    body = `<div class="title">Screen ${focus.seat.screen}</div>
      <div class="subtitle">Row ${focus.seat.row} · Seat ${focus.seat.no} · Slot ${focus.slot}</div>
      <div class="map-card">${seatMap(focus.seat.screen, focus, st)}</div>
      <div class="legend"><span><i class="lg-t"></i>Deliver now</span><span><i class="lg-n"></i>Next in this screen</span></div>
      ${st.queue[1] && st.queue[1] !== focus.id ? `<div class="sec">Up next</div><div class="list tight">${upcomingRow(byId(st.queue[1]), st)}</div>` : ""}`;
  } else if (!st.started) {
    const screens = [...new Set(st.queue.map((id) => byId(id).seat.screen))];
    body = `<div class="title">Your route</div><div class="subtitle">${st.queue.length} deliveries · ${screens.length} screens · in slot order</div>
      ${screens.map((s) => `<div class="sec">Screen ${s}</div><div class="list tight">${st.queue.map(byId).filter((x) => x.seat.screen === s).map((x) => upcomingRow(x, st)).join("")}</div>`).join("")}`;
  } else {
    const rest = st.queue.slice(1).map(byId);
    const past = [...st.done.map((id) => doneRow(byId(id), false)), ...st.returned.map((id) => doneRow(byId(id), true))];
    body = `<div class="title">Delivery ${n + 1} of 4</div><div class="subtitle">Take the bag from slot ${o.slot}</div>
      <div class="list">${activeCard(o, st)}</div>
      ${rest.length ? `<div class="sec">Up next</div><div class="list tight">${rest.map((x) => upcomingRow(x, st)).join("")}</div>` : ""}
      ${past.length ? `<div class="sec">Done</div><div class="list tight">${past.join("")}</div>` : ""}`;
  }

  let sheet = "";
  if (st.sheet === "notfound") {
    const retry = st.retry[o.id];
    sheet = `<div class="scrim"></div><div class="sheet ${st._anim ? "anim" : ""}">
      <div class="grabber"></div>
      <div class="err-icon">${I.alert}</div>
      <div class="err-title">Customer not found</div>
      <div class="err-text">No one responded to 2 buzzes at ${seatCode(o)}, Screen ${o.seat.screen}. ${retry ? "Take the bag back to the counter." : "Keep the bag in slot " + o.slot + " and try again at the end."}</div>
      <button class="btn primary" data-act="${retry ? "return" : "skip"}">${retry ? "Return to counter" : "Skip, try at the end"}</button>
      <button class="btn secondary" data-act="supervisor">Call supervisor</button>
    </div>`;
  }

  return `<div class="screen">
    ${statusBar()}
    ${toastHTML(st)}
    <div class="top between">${toggle}<button class="icon-btn">${I.more}</button></div>
    <div class="content">${body}</div>
    <div class="bottom">${dock(st)}</div>
    ${sheet}
  </div>`;
}

function rComplete(st) {
  const d = st.done.length, r = st.returned.length;
  return `<div class="screen">
    ${statusBar()}
    <div class="ph">
      <div class="done-icon">${I.check}</div>
      <h3>${r ? `${d} of 4 delivered` : "All 4 delivered"}</h3>
      <p>${r ? `${r} bag returned to the counter.<br>Your supervisor has been told.` : "Your bag is empty.<br>Nice run."}</p>
      <div class="stats"><div><b>11</b><span>min</span></div><div><b>${d}</b><span>delivered</span></div><div><b>2</b><span>screens</span></div></div>
    </div>
    <div class="bottom"><button class="btn primary" data-act="restart">Back to available</button></div>
  </div>`;
}

// ── Behaviour
function act2(name) {
  const o = activeOrder(S);
  switch (name) {
    case "view-list": S.view = "list"; return render();
    case "view-map": S.view = "map"; return render();
    case "start":
      S.started = true; S.toast = { title: "Customers notified", text: "4 “on its way” messages sent." };
      render(); later(() => { S.toast = null; render(); }, 2800); return;
    case "buzz":
      S.buzzing = true; render(); vibrate([200, 100, 200]);
      later(() => { S.buzzing = false; S.buzzes++; render(); }, 1800); return;
    case "delivered":
      S.flash = true; render(); vibrate(60);
      later(() => { S.flash = false; S.done.push(S.queue.shift()); nextDelivery(); }, 900); return;
    case "notfound": S.sheet = "notfound"; return render();
    case "skip": { const id = S.queue.shift(); S.retry[id] = true; S.queue.push(id); S.sheet = null; return nextDelivery(); }
    case "return": S.sheet = null; S.returned.push(S.queue.shift()); return nextDelivery();
    case "supervisor": S.sheet = null; S.toast = { title: "Supervisor notified", text: `They'll call you about ${seatCode(o)}.` }; render(); later(() => { S.toast = null; render(); }, 2800); return;
  }
}
function nextDelivery() {
  S.buzzes = 0;
  if (!S.queue.length) return go("complete");
  S._advance = true; render(); S._advance = false;
}

const SCREENS = { lock: rLock, list: rList, scanner: rScanner, deliver: rDeliver, complete: rComplete };
const device = (st) => `<div class="device"><div class="viewport">${SCREENS[st.screen](st)}</div><div class="island"></div><div class="home-ind ${st.screen === "scanner" && !st.sheet ? "" : ""}"></div></div>`;

// ───────────────────────── Notes (right panel) ─────────────────────────
const NOTES = {
  lock: ["A0", "Assignment notification", "The staff member knows what's waiting before opening the app.", [
    "<b>The counts are in the push</b>, so they can head to the counter straight away.",
    "One tap opens the list with scanning ready. There's no screen in between.",
  ]],
  list: ["A1", "Your orders", "One screen: what to pick up, and a button to start.", [
    "<b>The outlet name is the only strong text</b> because it matches the bold header on the receipt.",
    "<b>Scanning is one tap away</b> from the moment the app opens.",
    "<b>Scanned bags turn blue and move down</b>, so the next bag to find stays on top.",
    "<b>A late order</b> shows its ETA, and the button waits instead of failing.",
    "Seats stay hidden until all 4 bags are scanned.",
  ]],
  scanner: ["A2", "Scanner", "Auto-detects the QR code. No shutter button.", [
    "<b>The frame is shaped like a receipt</b>, so the outlet name and QR code fit together.",
    "<b>Manual code entry</b> for damaged receipts.",
    "<i>Demo: tap the frame to scan instantly.</i>",
  ]],
  "scanner-match": ["A2a", "Matched: put it in slot", "One instruction, one large number.", [
    "<b>The slot number dominates</b> and can be read at arm's length.",
    "<b>The 2×2 grid mirrors the bag</b>, whose compartments are labelled 1–4 inside.",
    "<b>Scan order ≠ delivery order.</b> The first bag scanned can go in slot 3, because the system has already planned the route.",
  ]],
  "scanner-error": ["A2b", "Not your order", "Every bag looks the same. This catches a look-alike.", [
    "<b>Plain instruction:</b> leave it at the counter and scan again.",
    "Red is used only here, so it always means stop.",
  ]],
  route: ["—", "Route (next batch)", "Placeholder. Batch 2 starts here.", []],
};

function renderNotes() {
  const key = S.sheet ? `${S.screen}-${S.sheet}` : S.screen;
  const [id, title, sub, list] = NOTES[key] || NOTES[S.screen] || ["", "", "", []];
  document.getElementById("notes").innerHTML = MODE === "all"
    ? `<div class="notes"><div class="notes-id">Board</div><div class="notes-title">All screens</div><div class="notes-sub">Every state, laid out to rebuild in Figma. Switch to Prototype to click through.</div></div>`
    : `<div class="notes"><div class="notes-id">${id}</div><div class="notes-title">${title}</div><div class="notes-sub">${sub}</div><ul>${list.map((l) => `<li>${l}</li>`).join("")}</ul></div>`;
}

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
  renderNotes(); renderJump(); fit();
}

const ALL3 = { 4821: 3, 4807: 1, 4833: 4 };
const ALL4 = { ...ALL3, 4840: 2 };
const BOARD = [
  ["A0", "Notification", { screen: "lock" }],
  ["A1", "Your orders", { screen: "list" }],
  ["A2", "Scanner", { screen: "scanner" }],
  ["A2a", "Matched → slot 3", { screen: "scanner", sheet: "match", current: "4821", found: true, scanned: { 4821: 3 } }],
  ["A1", "In progress", { screen: "list", scanned: { 4821: 3, 4807: 1 } }],
  ["A2b", "Not your order", { screen: "scanner", sheet: "error", found: true, forceError: true, scanned: { 4821: 3 } }],
  ["A1", "Waiting on late order", { screen: "list", scanned: ALL3 }],
  ["A1", "Late order arrived", { screen: "list", scanned: ALL3, arrived: true, toast: { title: "Theobroma just arrived", text: "It's ready at the counter." } }],
  ["A2a", "Last bag → slot 2", { screen: "scanner", sheet: "match", current: "4840", found: true, arrived: true, scanned: ALL4 }],
  ["A1", "All scanned", { screen: "list", arrived: true, scanned: ALL4 }],
  ["A3", "Route revealed", { screen: "deliver", arrived: true, scanned: ALL4 }],
  ["A4", "Delivery 1 · list", { screen: "deliver", started: true }],
  ["A4", "Delivery 1 · map", { screen: "deliver", started: true, view: "map" }],
  ["A5", "Buzzing", { screen: "deliver", started: true, buzzing: true }],
  ["A5", "Buzzed once", { screen: "deliver", started: true, buzzes: 1 }],
  ["A5", "Buzzed twice", { screen: "deliver", started: true, buzzes: 2 }],
  ["A5x", "Customer not found", { screen: "deliver", started: true, buzzes: 2, sheet: "notfound" }],
  ["A6", "Delivered", { screen: "deliver", started: true, buzzes: 1, flash: true }],
  ["A4", "Delivery 3 · Screen 4", { screen: "deliver", started: true, view: "map", queue: ["4821", "4833"], done: ["4807", "4840"] }],
  ["A7", "Run complete", { screen: "complete", done: ["4807", "4840", "4821", "4833"] }],
];

function renderAll() {
  stage.className = "stage all";
  stage.innerHTML = `<div class="ov">${BOARD.map(([id, label, st]) => `
    <div class="ov-item"><div class="ov-frame">${device({ ...fresh(), ...st })}</div>
    <div class="ov-label"><b>${id}</b>${label}</div></div>`).join("")}</div>`;
  renderNotes(); renderJump();
}

const JUMPS = [
  ["A0", "Notification", () => reset({ screen: "lock" })],
  ["A1", "Your orders", () => reset({ screen: "list" })],
  ["A2", "Scanner", () => { reset({ screen: "list" }); go("scanner"); }],
  ["A2a", "Matched → slot", () => reset({ screen: "scanner", sheet: "match", current: "4821", found: true, scanned: { 4821: 3 } })],
  ["A2b", "Not your order", () => reset({ screen: "scanner", sheet: "error", found: true, forceError: true })],
  ["A3", "Route", () => reset({ screen: "deliver", arrived: true, scanned: ALL4 })],
  ["A4", "Delivering", () => reset({ screen: "deliver", arrived: true, scanned: ALL4, started: true })],
];
function renderJump() {
  const key = S.sheet ? `${S.screen}-${S.sheet}` : S.screen;
  const map = { lock: "A0", list: "A1", scanner: "A2", "scanner-match": "A2a", "scanner-error": "A2b", deliver: S.started ? "A4" : "A3" };
  document.getElementById("jump").innerHTML = JUMPS.map(([id, label], i) =>
    `<button data-jump="${i}" class="${MODE === "proto" && map[key] === id ? "on" : ""}"><span>${id}</span>${label}</button>`).join("");
}

function fit() {
  const r = stage.getBoundingClientRect();
  const sc = Math.min(1, (r.height - 48) / 866, (r.width - 32) / 412);
  document.documentElement.style.setProperty("--sc", sc.toFixed(3));
}

// ───────────────────────── Behaviour ─────────────────────────
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

function reset(patch) {
  clearTimers(); clearTimeout(arrivalTimer); arrivalTimer = null;
  S = { ...fresh(), ...patch };
  last.screen = null; MODE = "proto"; syncMode();
  render();
}

function go(screen) {
  clearTimers();
  S.screen = screen; S.sheet = null; S.found = false;
  if (screen !== "list") S.just = null;
  render();
  if (screen === "scanner") later(detect, 1800);
  if (screen === "list") { maybeScheduleArrival(); later(() => { S.just = null; }, 1300); }
}

function detect() {
  if (S.screen !== "scanner" || S.sheet) return;
  clearTimers();
  if (S.forceError) {
    S.found = true; render(); vibrate([70, 50, 70]);
    later(() => { S.sheet = "error"; render(); }, 380);
    return;
  }
  const o = nextBag(S);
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
  if (o) {
    S.toast = { title: `${o.outlet} just arrived`, text: "It's ready at the counter." };
    S.just = o.id; vibrate([40, 60, 40]);
    later(() => { S.toast = null; if (MODE === "proto") render(); }, 3600);
  }
  render();
}

function act(name) {
  switch (name) {
    case "placed":
      S.just = S.current; S.sheet = null; S.current = null;
      return allIn(S) || !nextBag(S) ? go("list") : go("scanner");
    case "rescan": S.forceError = false; S.sheet = null; S.found = false; render(); later(detect, 1400); return;
    case "scan-now": if (!S.sheet && !S.found) detect(); return;
    case "manual": return; // later batch: manual code entry
    case "restart": return reset({});
    case "wrong": reset({ screen: "list", scanned: { ...S.scanned }, arrived: S.arrived }); S.forceError = true; return go("scanner");
    case "arrive": return arrive();
    default: return act2(name);
  }
}

document.addEventListener("click", (e) => {
  const j = e.target.closest("[data-jump]");
  if (j) return JUMPS[+j.dataset.jump][2]();
  const m = e.target.closest("[data-mode]");
  if (m) { MODE = m.dataset.mode; syncMode(); last.screen = null; return render(); }
  if (MODE === "all") return;
  const a = e.target.closest("[data-act]");
  if (a) return act(a.dataset.act);
  const g = e.target.closest("[data-go]");
  if (g) return go(g.dataset.go);
});

function syncMode() { document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === MODE)); }

window.addEventListener("resize", () => MODE === "proto" && fit());
render();
