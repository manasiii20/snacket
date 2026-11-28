/* Snacket Ops — staff app prototype (Batch 1: A0–A3)
   Vanilla JS state machine. Every screen is a pure function of state,
   so the "All screens" board renders the exact same components. */

// ───────────────────────── Data ─────────────────────────
// List order = how bags show up at the counter (ready first).
// `slot` = delivery sequence decided by the system (hidden until scanned).
const ORDERS = [
  { id: "4821", outlet: "McDonald's", emoji: "🍔", items: 3, slot: 3, ready: true,  seat: { screen: 4, row: "C", no: 9 } },
  { id: "4807", outlet: "Starbucks",  emoji: "☕", items: 2, slot: 1, ready: true,  seat: { screen: 2, row: "E", no: 12 } },
  { id: "4833", outlet: "Domino's",   emoji: "🍕", items: 1, slot: 4, ready: true,  seat: { screen: 4, row: "F", no: 3 } },
  { id: "4840", outlet: "Theobroma",  emoji: "🍰", items: 2, slot: 2, ready: false, seat: { screen: 2, row: "H", no: 7 }, eta: "~3 min" },
];
const STAFF = { name: "Arjun K.", initials: "AK", counter: "Counter B", run: "R-0412" };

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

// ───────────────────────── State ─────────────────────────
const fresh = () => ({ screen: "lock", scanned: {}, arrived: false, sheet: null, current: null, found: false, forceError: false, toast: null, just: null });
let S = fresh();
let MODE = "proto";
let timers = [];
let arrivalTimer = null;
let last = { screen: null, sheet: null, toast: null };

const isReady = (o, st) => o.ready || st.arrived;
const nScanned = (st) => Object.keys(st.scanned).length;
const nextBag = (st) => ORDERS.find((o) => !st.scanned[o.id] && isReady(o, st));
const pending = (st) => ORDERS.filter((o) => !st.scanned[o.id] && !isReady(o, st));
const allIn = (st) => nScanned(st) === ORDERS.length;
const byId = (id) => ORDERS.find((o) => o.id === id);

// ───────────────────────── Components ─────────────────────────
const statusBar = () => `<div class="statusbar"><span>7:42</span>${statusIcons}</div>`;

function bag(st, highlight, cls = "") {
  return `<div class="bag ${cls}">${[1, 2, 3, 4].map((n) => {
    const o = ORDERS.find((x) => x.slot === n);
    const filled = o && st.scanned[o.id];
    if (highlight === n) return `<div class="slot cur">${n}</div>`;
    if (filled) return `<div class="slot filled"><small>${o.emoji}</small>${n}</div>`;
    return `<div class="slot">${n}</div>`;
  }).join("")}</div>`;
}

function qr(seed) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const fz = (x, y) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  let cells = "";
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (!fz(x, y) && rnd() > 0.5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#ebe7de"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg class="r-qr" viewBox="0 0 21 21" shape-rendering="crispEdges" fill="#121212">${cells}${f(0, 0)}${f(14, 0)}${f(0, 14)}</svg>`;
}

const toastHTML = (st) => st.toast
  ? `<div class="toast"><div class="t-emoji">${st.toast.emoji}</div><div><b>${st.toast.title}</b><span>${st.toast.text}</span></div></div>` : "";

// ───────────────────────── A0 · Lock screen notification ─────────────────────────
function rLock() {
  return `<div class="screen lock">
    ${statusBar()}
    <div class="lock-head"><div class="lock-date">Friday, 28 November</div><div class="lock-time">7:42</div></div>
    <button class="notif" data-go="home">
      <div class="app-icon">${I.bag}</div>
      <div class="notif-body">
        <div class="notif-top"><span>Snacket Ops</span><span>now</span></div>
        <div class="notif-title">4 orders assigned to you</div>
        <div class="notif-text">3 ready at ${STAFF.counter}, 1 arriving in ~3 min. Head to the counter to start pickup.</div>
      </div>
    </button>
    <div class="lock-hint">Tap the notification to open</div>
    <div class="lock-foot"><div class="icon-btn">${I.torch}</div><div class="icon-btn">${I.camera}</div></div>
  </div>`;
}

// ───────────────────────── A1 · Run dashboard ─────────────────────────
function rHome(st) {
  const ready = ORDERS.filter((o) => isReady(o, st)).length;
  const coming = ORDERS.length - ready;
  return `<div class="screen">
    ${statusBar()}
    <div class="topbar">
      <div class="who"><div class="avatar">${STAFF.initials}</div>
        <div><div class="who-name">${STAFF.name}</div><div class="who-sub"><span class="dot"></span>On shift · ${STAFF.counter}</div></div></div>
      <div class="icon-row"><button class="icon-btn">${I.history}</button><button class="icon-btn">${I.more}</button></div>
    </div>
    <div class="content">
      <div class="eyebrow"><span class="pulse"></span>New run · ${STAFF.run} · assigned 7:42 PM</div>
      <div class="hero"><span class="hero-n">${ORDERS.length}</span><span class="hero-l">orders<br>to pick up</span></div>
      <div class="card stats">
        <div class="stat"><div class="stat-l">Ready at counter</div><div class="stat-v">${ready}</div></div>
        <div class="vr"></div>
        <div class="stat"><div class="stat-l">Arriving</div><div class="stat-v">${coming}${coming ? ` <small>· ${ORDERS.find((o) => !isReady(o, st)).eta}</small>` : ""}</div></div>
      </div>
      <div class="card">
        <div class="card-h"><span>Your bag</span><span class="muted">${nScanned(st)} of 4 filled</span></div>
        ${bag(st)}
        <p class="hint">Each bag you scan is given a slot. Slot 1 is delivered first.</p>
      </div>
      <div class="steps">
        <div class="step"><span class="step-n">1</span>Scan every bag at ${STAFF.counter}</div>
        <div class="step"><span class="step-n">2</span>Seats unlock when all 4 are in</div>
        <div class="step"><span class="step-n">3</span>Deliver in slot order, 1 → 4</div>
      </div>
    </div>
    <div class="bottom"><button class="btn primary" data-go="pickup">Start pickup ${I.arrow}</button></div>
  </div>`;
}

// ───────────────────────── A2 · Pickup checklist ─────────────────────────
function orderRow(o, st) {
  const slot = st.scanned[o.id];
  if (slot) {
    return `<div class="order done ${st.just === o.id ? "just" : ""}">
      <div class="emoji">${o.emoji}</div>
      <div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id} · ${o.items} item${o.items > 1 ? "s" : ""}</div></div>
      <div class="slot-chip"><small>Slot</small><b>${slot}</b></div>
    </div>`;
  }
  if (!isReady(o, st)) {
    return `<div class="order arriving">
      <div class="emoji">${o.emoji}</div>
      <div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub plain">Still at the outlet</div></div>
      <div class="pill eta">${I.clock}${o.eta}</div>
    </div>`;
  }
  return `<div class="order ${st.just === o.id ? "just" : ""}" data-go="scanner">
    <div class="emoji">${o.emoji}</div>
    <div class="o-main"><div class="o-name">${o.outlet}</div><div class="o-sub">#${o.id} · ${o.items} item${o.items > 1 ? "s" : ""}</div></div>
    <div class="pill todo">To scan</div>
  </div>`;
}

function rPickup(st) {
  const n = nScanned(st);
  const done = allIn(st);
  const waiting = !done && !nextBag(st) && pending(st).length;
  // Scanned bags sink to the bottom so the next bag to find is always on top.
  const sorted = [...ORDERS].sort((a, b) => {
    const rank = (o) => (st.scanned[o.id] ? 2 : isReady(o, st) ? 0 : 1);
    return rank(a) - rank(b);
  });
  let cta;
  if (done) cta = `<button class="btn primary" data-go="route">See delivery route ${I.arrow}</button>`;
  else if (waiting) cta = `<button class="btn waiting"><span class="spinner"></span>Waiting for ${pending(st)[0].outlet} · ${pending(st)[0].eta}</button>`;
  else cta = `<button class="btn primary" data-go="scanner">${I.scan}Scan bag</button>`;

  return `<div class="screen">
    ${statusBar()}
    ${toastHTML(st)}
    <div class="topbar">
      <button class="icon-btn" data-go="home">${I.back}</button>
      <span class="topbar-title">Pickup</span>
      <button class="icon-btn">${I.help}</button>
    </div>
    <div class="content">
      <div class="p-head">
        <div><div class="eyebrow">${STAFF.counter}</div><h2>${done ? "All bags<br>are in" : "Find &amp; scan<br>your bags"}</h2></div>
        <div class="count"><b>${n}</b> / 4</div>
      </div>
      <div class="segs">${[0, 1, 2, 3].map((i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>
      ${done
        ? `<div class="banner ok">${I.unlock}Seats unlocked. Your route is ready.</div>`
        : `<div class="banner">${I.lock}Seats unlock once all 4 bags are scanned and in your bag.</div>`}
      <div class="list">${sorted.map((o) => orderRow(o, st)).join("")}</div>
    </div>
    <div class="bottom">${cta}</div>
  </div>`;
}

// ───────────────────────── A3 · Scanner + sheets ─────────────────────────
const WRONG = { id: "5130", outlet: "Burger King", emoji: "🍟", items: 2, owner: "Priya S." };

function rScanner(st) {
  const target = st.sheet === "match" ? byId(st.current) : st.forceError || st.sheet === "error" ? WRONG : nextBag(st);
  const left = ORDERS.length - nScanned(st);
  const bad = st.sheet === "error";
  const chip = st.found
    ? bad ? `<div class="cam-chip glass" style="color:var(--danger)">${I.alert}Not on your run</div>`
          : `<div class="cam-chip ok">${I.check}QR recognised</div>`
    : `<div class="cam-chip glass">Looking for QR…</div>`;

  let sheet = "";
  if (st.sheet === "match") {
    const o = byId(st.current);
    const last = allIn(st);
    const label = last ? `Placed · See route` : nextBag(st) ? `Placed · Scan next` : `Placed · Back to list`;
    sheet = `<div class="scrim"></div>
    <div class="sheet ${st._animSheet ? "anim" : ""}">
      <div class="grabber"></div>
      <div class="m-head"><div class="emoji">${o.emoji}</div>
        <div><div class="m-ok">${I.check}Bag matched</div><div class="m-name">${o.outlet}<span>#${o.id} · ${o.items} items</span></div></div></div>
      <div class="slot-hero">
        <div class="sh-label">Place this bag in<b>Slot ${o.slot}</b></div>
        <div class="sh-num">${o.slot}</div>
      </div>
      <div class="bag-cap"><span>Your bag</span><span>${nScanned(st)} of 4 filled</span></div>
      ${bag(st, o.slot, "lg")}
      <button class="btn primary" data-act="placed">${label}</button>
    </div>`;
  }
  if (st.sheet === "error") {
    sheet = `<div class="scrim"></div>
    <div class="sheet ${st._animSheet ? "anim" : ""}">
      <div class="grabber"></div>
      <div class="err-icon">${I.alert}</div>
      <div class="err-title">Not your bag</div>
      <div class="err-text">This order is assigned to <b>${WRONG.owner}</b>. Leave it on the counter and scan the next one.</div>
      <div class="err-card"><div class="emoji">${WRONG.emoji}</div>
        <div><div class="o-name" style="font-size:16px">${WRONG.outlet}</div><div class="o-sub">#${WRONG.id} · ${WRONG.items} items</div></div></div>
      <button class="btn secondary" data-act="rescan">${I.scan}Scan again</button>
    </div>`;
  }

  return `<div class="screen scanner">
    <div class="cam">
      ${target ? `<div class="cam-bag"></div>
      <div class="receipt">
        <div class="r-outlet">${target.outlet}</div>
        <div class="r-meta"><span>SNACKET #${target.id}</span><span>${target.items} ITEMS</span></div>
        ${qr(parseInt(target.id, 10))}
        <div class="r-foot">SCAN TO PICK UP · DO NOT REMOVE</div>
      </div>` : ""}
    </div>
    <div class="vf ${st.found ? (bad ? "bad found" : "found") : ""}" data-act="scan-now"><i></i><i></i><i></i><i></i><div class="line"></div></div>
    ${statusBar()}
    <div class="cam-top">
      <button class="icon-btn glass" data-go="pickup">${I.close}</button>
      <div class="cam-title glass">Scan receipt QR</div>
      <button class="icon-btn glass">${I.torch}</button>
    </div>
    ${chip}
    <div class="cam-bottom">
      <div class="cb-row">
        <div><div class="cb-title">Point at the QR on the receipt</div><div class="cb-sub">${left} bag${left === 1 ? "" : "s"} left to scan</div></div>
        <div class="mini-bag">${[1, 2, 3, 4].map((n) => { const o = ORDERS.find((x) => x.slot === n); return `<i class="${st.scanned[o.id] ? "on" : ""}"></i>`; }).join("")}</div>
      </div>
      <button class="manual" data-act="manual">${I.keyboard}Enter order code instead</button>
    </div>
    ${sheet}
  </div>`;
}

// Placeholder for A4 (Batch 2)
function rRoute() {
  return `<div class="screen">
    ${statusBar()}
    <div class="topbar"><button class="icon-btn" data-go="pickup">${I.back}</button><span class="topbar-title">Route</span><span style="width:44px"></span></div>
    <div class="ph">
      <div class="err-icon" style="background:var(--accent-soft);color:var(--accent)">${I.unlock}</div>
      <h3>Route unlocked</h3>
      <p>A4 · Bag packed → delivery route<br>comes in Batch 2.</p>
    </div>
    <div class="bottom"><button class="btn secondary" data-act="restart">Restart prototype</button></div>
  </div>`;
}

const SCREENS = { lock: rLock, home: rHome, pickup: rPickup, scanner: rScanner, route: rRoute };
const device = (st) => `<div class="device"><div class="viewport">${SCREENS[st.screen](st)}</div><div class="island"></div><div class="home-ind"></div></div>`;

// ───────────────────────── Notes (right panel) ─────────────────────────
const NOTES = {
  lock: ["A0", "Assignment notification", "The first touchpoint. The staff member is told what is waiting for them before the app is even open.", [
    "<b>The counts are in the push itself</b> (3 ready, 1 arriving), so the staff member can start walking to the counter before unlocking the phone.",
    "<b>Names the counter.</b> The notification says where to go, so there's nothing to look up.",
    "One tap goes straight to the run, with no home screen in between.",
  ]],
  home: ["A1", "Run dashboard", "Where the notification lands. It answers one question: how much do I need to pick up?", [
    "<b>One hero number.</b> The rest of the screen supports it.",
    "<b>The empty 4-slot bag</b> introduces the bag's 4 compartments before scanning starts, so “Place in slot 3” makes sense later.",
    "<b>No seat locations here.</b> At this stage the staff member has nothing to plan.",
    "Three short steps describe the whole job; that's the full training.",
  ]],
  pickup: ["A2", "Pickup checklist", "A list of bags to find, written the way the receipt is printed.", [
    "<b>The outlet name is the biggest text</b> because it matches the bold header on the bag's receipt. The staff member matches by reading, not by thinking.",
    "<b>Scanned bags move to the bottom</b>, so the next bag to find is always at the top.",
    "<b>Locked banner:</b> seats stay hidden until all 4 are in the bag. This stops partial runs.",
    "<b>A late order</b> shows an ETA, and the main button turns into a waiting state rather than a dead end.",
    "<b>The Scan button sits in the thumb zone</b>, since the other hand is holding a bag.",
  ]],
  scanner: ["A3", "Scanner", "Auto-detects the QR code, so there's no shutter button to press.", [
    "<b>The viewfinder is shaped like a receipt</b>, not a square, so the outlet name and the QR code fit in one frame.",
    "<b>The bag progress mini-map</b> (bottom right) shows how many bags are left without leaving the camera.",
    "<b>Manual code fallback</b> for crumpled or wet receipts.",
    "<i>Demo: tap the viewfinder to scan instantly.</i>",
  ]],
  "scanner-match": ["A3a", "Bag matched: place in slot", "The signature moment of the app. One number, very large.", [
    "<b>The slot number is 150pt</b>, readable at arm's length while the other hand holds the bag.",
    "<b>Scan order ≠ delivery order.</b> McDonald's was scanned first but goes in slot 3. The system has already sorted the route.",
    "<b>The bag diagram</b> shows the physical compartment, and filled slots show which outlet went where.",
    "Haptic tick on match (on a real device), so the staff member can keep their eyes on the bag.",
  ]],
  "scanner-error": ["A3b", "Wrong bag", "Every bag at the counter is brown. This screen catches the look-alike.", [
    "<b>Says whose bag it is</b>, so the staff member can hand it over if that person is standing nearby.",
    "<b>Says exactly what to do</b>: leave it and scan again. No error codes.",
    "Uses the red accent only here, so red always means “stop”.",
  ]],
  route: ["A4", "Route (next batch)", "Placeholder. Batch 2 starts here.", []],
};

function renderNotes() {
  const key = S.sheet ? `${S.screen}-${S.sheet}` : S.screen;
  const [id, title, sub, list] = NOTES[key] || NOTES[S.screen];
  document.getElementById("notes").innerHTML = MODE === "all"
    ? `<div class="notes"><div class="notes-id">Board</div><div class="notes-title">All screens</div><div class="notes-sub">Every state from Batch 1, laid out to be rebuilt in Figma. Switch back to Prototype to click through.</div></div>`
    : `<div class="notes"><div class="notes-id">${id}</div><div class="notes-title">${title}</div><div class="notes-sub">${sub}</div><ul>${list.map((l) => `<li>${l}</li>`).join("")}</ul></div>`;
}

// ───────────────────────── Render ─────────────────────────
const stage = document.getElementById("stage");

function render() {
  if (MODE === "all") return renderAll();
  const changedScreen = last.screen !== S.screen;
  S._animSheet = last.sheet !== S.sheet;
  stage.className = "stage";
  stage.innerHTML = `<div class="device-wrap">${device(S)}</div>`;
  if (changedScreen) stage.querySelector(".screen").classList.add("enter");
  last.screen = S.screen;
  last.sheet = S.sheet;
  renderNotes();
  renderJump();
  fit();
}

const BOARD = [
  ["A0", "Notification", { screen: "lock" }],
  ["A1", "Run dashboard", { screen: "home" }],
  ["A2", "Pickup · start", { screen: "pickup" }],
  ["A3", "Scanner · seeking", { screen: "scanner" }],
  ["A3a", "Matched → slot 3", { screen: "scanner", sheet: "match", current: "4821", found: true, scanned: { 4821: 3 } }],
  ["A2", "Pickup · in progress", { screen: "pickup", scanned: { 4821: 3, 4807: 1 } }],
  ["A3b", "Wrong bag", { screen: "scanner", sheet: "error", found: true, forceError: true, scanned: { 4821: 3 } }],
  ["A2", "Waiting on late order", { screen: "pickup", scanned: { 4821: 3, 4807: 1, 4833: 4 } }],
  ["A3a", "Last bag → slot 2", { screen: "scanner", sheet: "match", current: "4840", found: true, arrived: true, scanned: { 4821: 3, 4807: 1, 4833: 4, 4840: 2 } }],
  ["A2", "All bags in", { screen: "pickup", arrived: true, scanned: { 4821: 3, 4807: 1, 4833: 4, 4840: 2 } }],
];

function renderAll() {
  stage.className = "stage all";
  stage.innerHTML = `<div class="ov">${BOARD.map(([id, label, st]) => `
    <div class="ov-item"><div class="ov-frame">${device({ ...fresh(), ...st })}</div>
    <div class="ov-label"><b>${id}</b>${label}</div></div>`).join("")}</div>`;
  renderNotes();
  renderJump();
}

const JUMPS = [
  ["A0", "Notification", () => reset({ screen: "lock" })],
  ["A1", "Run dashboard", () => reset({ screen: "home" })],
  ["A2", "Pickup checklist", () => reset({ screen: "pickup" })],
  ["A3", "Scanner", () => { reset({ screen: "pickup" }); go("scanner"); }],
  ["A3a", "Matched → slot", () => reset({ screen: "scanner", sheet: "match", current: "4821", found: true, scanned: { 4821: 3 } })],
  ["A3b", "Wrong bag", () => reset({ screen: "scanner", sheet: "error", found: true, forceError: true })],
];
function renderJump() {
  const key = S.sheet ? `${S.screen}-${S.sheet}` : S.screen;
  const map = { lock: "A0", home: "A1", pickup: "A2", scanner: "A3", "scanner-match": "A3a", "scanner-error": "A3b" };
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
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

function reset(patch) {
  clearTimers();
  clearTimeout(arrivalTimer); arrivalTimer = null;
  S = { ...fresh(), ...patch };
  last.screen = null;
  MODE = "proto"; syncMode();
  render();
}

function go(screen) {
  clearTimers();
  S.screen = screen; S.sheet = null; S.found = false; S.just = screen === "pickup" ? S.just : null;
  render();
  if (screen === "scanner") later(detect, 1800);
  if (screen === "pickup") { maybeScheduleArrival(); later(() => { S.just = null; }, 1300); }
}

function detect() {
  if (S.screen !== "scanner" || S.sheet) return;
  clearTimers();
  if (S.forceError) {
    S.found = true; render(); buzz([70, 50, 70]);
    later(() => { S.sheet = "error"; render(); }, 380);
    return;
  }
  const o = nextBag(S);
  if (!o) return;
  S.found = true; render(); buzz(35);
  later(() => { S.scanned[o.id] = o.slot; S.current = o.id; S.sheet = "match"; render(); buzz([0, 30, 60, 30]); }, 480);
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
    S.toast = { emoji: o.emoji, title: `${o.outlet} just arrived`, text: `It's on ${STAFF.counter}. Scan it to finish pickup.` };
    S.just = o.id;
    buzz([40, 60, 40]);
    later(() => { S.toast = null; if (MODE === "proto") render(); }, 3600);
  }
  render();
}

function act(name) {
  switch (name) {
    case "placed": {
      S.just = S.current; S.sheet = null; S.current = null;
      if (allIn(S)) return go("pickup");
      return nextBag(S) ? go("scanner") : go("pickup");
    }
    case "rescan": S.forceError = false; S.sheet = null; S.found = false; render(); later(detect, 1400); return;
    case "scan-now": if (!S.sheet && !S.found) detect(); return;
    case "manual": return; // Batch 2: manual code entry sheet
    case "restart": return reset({});
    case "wrong": reset({ screen: "pickup", scanned: { ...S.scanned }, arrived: S.arrived }); S.forceError = true; return go("scanner");
    case "arrive": return arrive();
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
