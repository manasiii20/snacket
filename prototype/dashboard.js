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
    { label: "Active orders", value: "18" },
    { label: "Staff free", value: "1", note: "of 6 on floor" },
    { label: "Avg time to seat", value: "6:40", note: "min" },
    { label: "Needs attention", value: "3", alert: true },
  ],
  staff: [
    { name: "Priya S.", status: "delivering", run: [1, 1, 1, 0], where: "Screen 4", eta: "Free in 2 min", soon: true },
    { name: "Arjun K.", status: "delivering", run: [1, 0, 0, 0], where: "Screen 2", eta: "Free in 9 min" },
    { name: "Neha D.", status: "delivering", run: [1, 1, 0], where: "Screen 5", eta: "Free in 4 min" },
    { name: "Rahul M.", status: "pickup", run: [1, 1, 0, 0], where: "Counter", eta: "Waiting on Theobroma" },
    { name: "Imran A.", status: "free", where: "Counter" },
    { name: "Kavya R.", status: "break", where: "Back in 6 min" },
  ],
  alerts: [
    { tone: "danger", title: "Customer not found", text: "E12 · Screen 2 · Arjun's run", action: "Call customer" },
    { tone: "warn", title: "Theobroma is 8 min late", text: "#4816 · holding Rahul's run", action: "Ping outlet" },
    { tone: "warn", title: "3 bags unassigned", text: "At counter for 4 min", action: "Assign Imran" },
  ],
  screens: [
    { n: 1, outlet: 1, counter: 1, hall: 0 },
    { n: 2, outlet: 1, counter: 1, hall: 3, note: "Interval in 4 min" },
    { n: 3, outlet: 0, counter: 0, hall: 0 },
    { n: 4, outlet: 2, counter: 0, hall: 2 },
    { n: 5, outlet: 1, counter: 2, hall: 2, note: "Interval in 9 min" },
    { n: 6, outlet: 1, counter: 1, hall: 0 },
  ],
  feed: [
    { t: "10:41", id: "4842", outlet: "Starbucks", seat: "S2 · J4", status: "outlet" },
    { t: "10:40", id: "4839", outlet: "Shiv Sagar", seat: "S5 · C7", status: "counter" },
    { t: "10:39", id: "4836", outlet: "Cream Centre", seat: "S1 · G2", status: "counter" },
    { t: "10:38", id: "4821", outlet: "Shiv Sagar", seat: "S2 · E12", status: "issue" },
    { t: "10:36", id: "4816", outlet: "Theobroma", seat: "S2 · H7", status: "late" },
    { t: "10:35", id: "4815", outlet: "Cream Centre", seat: "S4 · F3", status: "hall" },
    { t: "10:33", id: "4807", outlet: "Starbucks", seat: "S4 · C9", status: "done" },
  ],
};

const STATUS = {
  delivering: ["Delivering", "s-blue"], pickup: ["Picking up", "s-amber"], free: ["Free", "s-solid"], break: ["On break", "s-grey"],
  outlet: ["At outlet", "s-grey"], counter: ["At counter", "s-amber"], hall: ["In hall", "s-blue"], done: ["Delivered", "s-grey"],
  issue: ["Not found", "s-red"], late: ["Late", "s-amber"],
};
const chip = (k) => `<span class="d-chip ${STATUS[k][1]}">${STATUS[k][0]}</span>`;

function staffCard(s) {
  const done = s.run ? s.run.filter(Boolean).length : 0;
  const line = s.run ? `${s.where} · ${done} of ${s.run.length} ${s.status === "pickup" ? "scanned" : "done"}` : s.where;
  const dots = s.run ? `<div class="d-run">${s.run.map((x) => `<i class="${x ? "on" : ""}"></i>`).join("")}</div>` : "";
  const foot = s.status === "free"
    ? `<button class="d-btn primary" data-dash="assign" data-name="${s.name}">Assign run</button>`
    : s.eta ? `<div class="d-eta ${s.soon ? "soon" : ""}">${s.eta}</div>` : "";
  return `<div class="d-person ${s.status}">
    <div class="d-p-top"><b>${s.name}</b>${chip(s.status)}</div>
    <div class="d-where">${line}</div>
    ${dots}
    ${foot}
  </div>`;
}

function screenTile(s) {
  const active = s.outlet + s.counter + s.hall;
  const seg = (v, cls) => (v ? `<i class="${cls}" style="flex:${v}"></i>` : "");
  return `<div class="d-screen ${active ? "" : "quiet"}">
    <div class="d-s-top">Screen ${s.n}</div>
    <div class="d-s-num">${active}</div>
    <div class="d-bar">${active ? seg(s.outlet, "b-outlet") + seg(s.counter, "b-counter") + seg(s.hall, "b-hall") : `<i class="b-empty" style="flex:1"></i>`}</div>
    <div class="d-s-show">${s.note || "&nbsp;"}</div>
  </div>`;
}

function renderDash() {
  const d = DASH;
  return `<div class="dash-area"><div class="dash-fit"><div class="dash-frame ${THEME}"><div class="dash ${THEME}">
    <header class="d-head">
      <div>
        <h1>Floor overview</h1>
        <div class="d-sub">Evening shift · Screens 1–6</div>
      </div>
      <div class="d-live"><span class="d-pulse"></span>Live · 10:41</div>
    </header>

    <section class="d-kpis">${d.kpis.map((k) => `
      <div class="d-kpi ${k.alert ? "alert" : ""}">
        <div class="d-k-label">${k.label}</div>
        <div class="d-k-value">${k.value}${k.note ? `<span>${k.note}</span>` : ""}</div>
      </div>`).join("")}
    </section>

    <div class="d-grid">
      <div class="d-col">
      <section class="d-card d-staff">
        <div class="d-c-head"><h2>Staff</h2></div>
        <div class="d-people">${d.staff.map(staffCard).join("")}</div>
      </section>
      <section class="d-card d-screens">
        <div class="d-c-head"><h2>Active orders by screen</h2>
          <div class="d-legend"><span><i class="b-outlet"></i>At outlet</span><span><i class="b-counter"></i>At counter</span><span><i class="b-hall"></i>In hall</span></div></div>
        <div class="d-stiles">${d.screens.map(screenTile).join("")}</div>
      </section>
      </div>
      <div class="d-col">
      <section class="d-card d-alerts">
        <div class="d-c-head"><h2>Needs attention</h2><span class="d-count">${d.alerts.length}</span></div>
        <div class="d-alist">${d.alerts.map((a) => `
          <div class="d-alert ${a.tone}">
            <i class="d-a-dot"></i>
            <div class="d-a-body"><b>${a.title}</b><p>${a.text}</p></div>
            <button class="d-btn ${a.tone === "danger" ? "primary" : ""}" data-dash="act" data-label="${a.action}">${a.action}</button>
          </div>`).join("")}
        </div>
      </section>
      <section class="d-card d-feed">
        <div class="d-c-head"><h2>Latest orders</h2></div>
        <div class="d-rows">${d.feed.map((r) => `
          <div class="d-row">
            <span class="d-r-t">${r.t}</span>
            <div class="d-r-main"><b>${r.outlet}</b><span>${r.seat}</span></div>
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
