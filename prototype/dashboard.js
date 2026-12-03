/* Snacket · System Ops — supervisor dashboard (web).
   Shown when the panel toggle is set to "System Ops". Static, believable floor data. */

const DI = {
  live: P('<circle cx="12" cy="12" r="3"/><path d="M5.6 5.6a9 9 0 000 12.8M18.4 5.6a9 9 0 010 12.8"/>'),
  alert: P('<path d="M12 8v5M12 16.5h.01"/><circle cx="12" cy="12" r="9"/>', 2.2),
  clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  bag: P('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>', 2),
  phone: P('<path d="M5 4h3.2l1.6 4-2 1.3a10.5 10.5 0 004.9 4.9l1.3-2 4 1.6V17a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z"/>'),
  arrowDown: P('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  pin: P('<path d="M12 21s-6-5.3-6-11a6 6 0 0112 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4),
};

const DASH = {
  kpis: [
    { label: "Active orders", value: "18", note: "6 at outlets · 5 at counter · 7 in the hall" },
    { label: "Avg time to seat", value: "6m 40s", note: "40s faster than last hour", good: true },
    { label: "Staff on floor", value: "6", note: "4 busy · 1 free · 1 on break" },
    { label: "Needs attention", value: "3", note: "1 customer not found", alert: true },
  ],
  staff: [
    { name: "Priya S.", initials: "PS", status: "delivering", run: [1, 1, 1, 0], where: "Screen 4 · Row F", eta: "Free in ~2 min", soon: true },
    { name: "Arjun K.", initials: "AK", status: "delivering", run: [1, 0, 0, 0], where: "Screen 2 · Row H", eta: "Free in ~9 min", flag: "1 skipped" },
    { name: "Neha D.", initials: "ND", status: "delivering", run: [1, 1, 0], where: "Screen 5 · Row B", eta: "Free in ~4 min" },
    { name: "Rahul M.", initials: "RM", status: "pickup", run: [1, 1, 0, 0], where: "Pickup counter", eta: "Waiting on Theobroma", warn: true },
    { name: "Imran A.", initials: "IA", status: "free", where: "Pickup counter", eta: "Ready for a run" },
    { name: "Kavya R.", initials: "KR", status: "break", where: "Staff room", eta: "Back in 6 min" },
  ],
  alerts: [
    { tone: "danger", title: "Customer not found", text: "E12 · Screen 2 · Shiv Sagar #4821. Arjun buzzed twice and moved it to the end of his run.", time: "1 min", actions: [["Call customer", "primary"], ["Message Arjun", ""]] },
    { tone: "warn", title: "Outlet running late", text: "Theobroma #4816 is 8 min past its ETA. Rahul's run can't start until it arrives.", time: "3 min", actions: [["Ping outlet", "primary"], ["Split run", ""]] },
    { tone: "warn", title: "Bags waiting at counter", text: "3 bags for Screen 1 and 6 have waited 4 min with no one assigned.", time: "4 min", actions: [["Assign Imran", "primary"]] },
  ],
  screens: [
    { n: 1, active: 2, outlet: 1, counter: 1, hall: 0, done: 9, show: "Interval in 18 min" },
    { n: 2, active: 5, outlet: 1, counter: 1, hall: 3, done: 14, show: "Interval in 4 min", busiest: true },
    { n: 3, active: 0, outlet: 0, counter: 0, hall: 0, done: 6, show: "Show ends in 22 min" },
    { n: 4, active: 4, outlet: 2, counter: 0, hall: 2, done: 11, show: "In the 2nd half" },
    { n: 5, active: 5, outlet: 1, counter: 2, hall: 2, done: 8, show: "Interval in 9 min" },
    { n: 6, active: 2, outlet: 1, counter: 1, hall: 0, done: 5, show: "Trailers playing" },
  ],
  feed: [
    { t: "10:41", id: "4842", outlet: "Starbucks", seat: "S2 · J4", status: "outlet" },
    { t: "10:40", id: "4839", outlet: "Shiv Sagar", seat: "S5 · C7", status: "counter" },
    { t: "10:39", id: "4836", outlet: "Cream Centre", seat: "S1 · G2", status: "counter", wait: true },
    { t: "10:38", id: "4821", outlet: "Shiv Sagar", seat: "S2 · E12", status: "issue", staff: "AK" },
    { t: "10:36", id: "4816", outlet: "Theobroma", seat: "S2 · H7", status: "late", staff: "RM" },
    { t: "10:35", id: "4815", outlet: "Cream Centre", seat: "S4 · F3", status: "hall", staff: "PS" },
    { t: "10:33", id: "4807", outlet: "Starbucks", seat: "S4 · C9", status: "done", staff: "PS" },
  ],
};

const STATUS = {
  delivering: ["Delivering", "s-blue"], pickup: ["Picking up", "s-amber"], free: ["Free", "s-solid"], break: ["On break", "s-grey"],
  outlet: ["At outlet", "s-grey"], counter: ["At counter", "s-amber"], hall: ["In the hall", "s-blue"], done: ["Delivered", "s-grey"],
  issue: ["Not found", "s-red"], late: ["Outlet late", "s-amber"],
};
const chip = (k) => `<span class="d-chip ${STATUS[k][1]}">${STATUS[k][0]}</span>`;

function staffCard(s) {
  const dots = s.run ? `<div class="d-run">${s.run.map((d) => `<i class="${d ? "on" : ""}"></i>`).join("")}<span>${s.run.filter(Boolean).length} of ${s.run.length} ${s.status === "pickup" ? "scanned" : "delivered"}</span></div>` : "";
  const foot = s.status === "free"
    ? `<button class="d-btn primary" data-dash="assign" data-name="${s.name}">Assign next run</button>`
    : `<div class="d-eta ${s.soon ? "soon" : ""} ${s.warn ? "warn" : ""}">${s.soon ? DI.check : DI.clock}${s.eta}</div>`;
  return `<div class="d-person ${s.status}">
    <div class="d-p-top">
      <div class="d-avatar">${s.initials}</div>
      <div class="d-p-name"><b>${s.name}</b></div>
      ${chip(s.status)}
    </div>
    <div class="d-where">${DI.pin}${s.where}</div>
    ${dots}
    ${s.flag ? `<div class="d-flag">${DI.alert}${s.flag}</div>` : ""}
    ${foot}
  </div>`;
}

function screenTile(s) {
  const seg = (v, cls) => (v ? `<i class="${cls}" style="flex:${v}"></i>` : "");
  return `<div class="d-screen ${s.active ? "" : "quiet"}">
    <div class="d-s-top"><b>Screen ${s.n}</b>${s.busiest ? `<span class="d-chip s-blue">Busiest</span>` : ""}</div>
    <div class="d-s-show">${s.show}</div>
    <div class="d-s-num">${s.active}<span>active</span></div>
    <div class="d-bar">${s.active ? seg(s.outlet, "b-outlet") + seg(s.counter, "b-counter") + seg(s.hall, "b-hall") : `<i class="b-empty" style="flex:1"></i>`}</div>
    <div class="d-s-foot">${s.done} delivered today</div>
  </div>`;
}

function renderDash() {
  const d = DASH;
  const busy = d.staff.filter((s) => s.status === "delivering" || s.status === "pickup").length;
  return `<div class="dash-area"><div class="dash-fit"><div class="dash-frame ${THEME}"><div class="dash ${THEME}">
    <header class="d-head">
      <div>
        <div class="d-eyebrow"><span class="d-pulse"></span>Live · updated just now</div>
        <h1>Floor overview</h1>
        <div class="d-sub">Evening shift · Screens 1–6 · 10:41</div>
      </div>
      <div class="d-head-r">
        <div class="d-seg"><button class="on">Live</button><button data-dash="soon">Today</button></div>
      </div>
    </header>

    <section class="d-kpis">${d.kpis.map((k) => `
      <div class="d-kpi ${k.alert ? "alert" : ""}">
        <div class="d-k-label">${k.label}</div>
        <div class="d-k-value">${k.value}</div>
        <div class="d-k-note ${k.good ? "good" : ""}">${k.good ? DI.arrowDown : ""}${k.note}</div>
      </div>`).join("")}
    </section>

    <div class="d-grid">
      <div class="d-col">
      <section class="d-card d-staff">
        <div class="d-c-head"><h2>Staff on floor</h2>
          <div class="d-legend"><span><i class="s-blue"></i>${busy} busy</span><span><i class="s-solid"></i>1 free</span><span><i class="s-grey"></i>1 on break</span></div></div>
        <div class="d-people">${d.staff.map(staffCard).join("")}</div>
      </section>

      <section class="d-card d-screens">
        <div class="d-c-head"><h2>Orders by screen</h2>
          <div class="d-legend"><span><i class="b-outlet"></i>At outlet</span><span><i class="b-counter"></i>At counter</span><span><i class="b-hall"></i>In the hall</span></div></div>
        <div class="d-stiles">${d.screens.map(screenTile).join("")}</div>
      </section>

      </div>
      <div class="d-col">
      <section class="d-card d-alerts">
        <div class="d-c-head"><h2>Needs attention</h2><span class="d-count">${d.alerts.length}</span></div>
        <div class="d-alist">${d.alerts.map((a) => `
          <div class="d-alert ${a.tone}">
            <div class="d-a-ic">${a.tone === "danger" ? DI.alert : a.title.startsWith("Bags") ? DI.bag : DI.clock}</div>
            <div class="d-a-body">
              <div class="d-a-top"><b>${a.title}</b><span>${a.time}</span></div>
              <p>${a.text}</p>
              <div class="d-a-acts">${a.actions.map(([l, k]) => `<button class="d-btn ${k}" data-dash="act" data-label="${l}">${l}</button>`).join("")}</div>
            </div>
          </div>`).join("")}
        </div>
      </section>

      <section class="d-card d-feed">
        <div class="d-c-head"><h2>Incoming orders</h2><span class="d-muted">Last 10 min</span></div>
        <div class="d-rows">${d.feed.map((r) => `
          <div class="d-row">
            <span class="d-r-t">${r.t}</span>
            <div class="d-r-main"><b>${r.outlet}</b><span>#${r.id} · ${r.seat}</span></div>
            ${r.staff ? `<span class="d-mini">${r.staff}</span>` : `<span class="d-mini empty"></span>`}
            ${chip(r.status)}
          </div>`).join("")}
        </div>
      </section>
      </div>
    </div>
    <div class="d-toast" id="dToast"></div>
  </div></div></div></div>`;
}

// Dashboard actions: confirm with a small toast (prototype)
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-dash]");
  if (!b) return;
  const t = document.getElementById("dToast");
  if (!t) return;
  const kind = b.dataset.dash;
  t.textContent = kind === "assign" ? `Next run sent to ${b.dataset.name}` : kind === "soon" ? "Today's summary · coming soon" : `${b.dataset.label} · done`;
  t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
});

// Fit the fixed 1520×940 dashboard screen into the free area (right of the panel when it's open).
const DASH_W = 1520, DASH_H = 940;
function dashFit() {
  const area = document.querySelector(".dash-area");
  if (!area) return;
  const live = document.body.classList.contains("live");
  const panelOpen = live && !document.body.classList.contains("side-collapsed");
  const left = live ? (panelOpen ? 300 : 0) : 0;
  area.style.left = left + "px";
  const r = area.getBoundingClientRect();
  const padX = 48, padY = live ? 76 : 40;
  const sc = Math.min((r.width - padX * 2) / DASH_W, (r.height - padY * 2) / DASH_H, 1.15);
  const fit = area.querySelector(".dash-fit");
  fit.style.width = DASH_W * sc + "px";
  fit.style.height = DASH_H * sc + "px";
  fit.firstElementChild.style.transform = `scale(${sc})`;
}
window.addEventListener("resize", dashFit);
new MutationObserver(() => requestAnimationFrame(dashFit)).observe(document.body, { attributes: true, attributeFilter: ["class"] });
