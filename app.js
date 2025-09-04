// GreenKeeper data & UI
const DATA = {
  months: ["Jan-Feb", "Mar-Apr", "May-Jun", "Jul-Aug", "Sep-Oct", "Nov-Dec"],
  calendar: {
    "Jan-Feb": {
      pruning: [
        "Heavy prune boxwood and podocarpus",
        "Cut pink muhly grass down to 4–6\"",
        "Light shape junipers & cypress if needed",
        "Hold loropetalum until after bloom"
      ],
      feeding: [
        "Balanced slow-release for boxwood, ligustrum, podocarpus, junipers, cypress, yucca, blue fescue",
        "Compost/Black Kow top-dress beds"
      ]
    },
    "Mar-Apr": {
      pruning: [
        "Heavy prune loropetalum right after bloom (up to 1/3)",
        "Heavy cut sunshine ligustrum to control size",
        "Light shape gold mop cypress, junipers, fernspray cypress"
      ],
      feeding: [
        "Acid-loving fertilizer for loropetalum, cypress, junipers",
        "Balanced fertilizer for ligustrum",
        "Nitrogen boost for pink muhly foliage"
      ]
    },
    "May-Jun": {
      pruning: [
        "Light shaping: boxwood, ligustrum, podocarpus",
        "Touch-up trims on gold mop & junipers if shaggy"
      ],
      feeding: [
        "Light balanced feed across beds",
        "Slow-release nitrogen for blue fescue & muhly",
        "Compost top-up for yucca (light)"
      ]
    },
    "Jul-Aug": {
      pruning: [
        "Light touch-ups only for boxwood, ligustrum, podocarpus",
        "Avoid heavy pruning in heat; skip loropetalum/cypress/junipers"
      ],
      feeding: [
        "Iron supplement if foliage yellows",
        "Gentle organic feed (e.g., Milorganite) mid-season"
      ]
    },
    "Sep-Oct": {
      pruning: [
        "Light shaping early fall: boxwood, ligustrum, podocarpus",
        "Let pink muhly bloom; avoid heavy pruning"
      ],
      feeding: [
        "Low-nitrogen 5-10-10 to strengthen roots",
        "Light feeding for conifers (junipers, cypress, fernspray) in September"
      ]
    },
    "Nov-Dec": {
      pruning: [
        "No major pruning; remove damaged/dead branches only"
      ],
      feeding: [
        "Stop fertilizing; refresh mulch to protect roots"
      ]
    }
  },
  plants: [
    { name: "Boxwood", notes: "Heavy prune late winter; light trims spring–early fall." },
    { name: "Loropetalum", notes: "Heavy prune after spring bloom; light trim mid-summer." },
    { name: "Sunshine Ligustrum", notes: "Heavy cut in spring; light trims into early fall." },
    { name: "Podocarpus", notes: "Major cuts late winter; hedge shaping spring–summer." },
    { name: "Pink Muhly Grass", notes: "Cut back to 4–6\" late winter; do not cut in summer/fall." },
    { name: "Juniper prostrata", notes: "Only light shaping; avoid cutting into old wood." },
    { name: "Limelight juniper", notes: "Light shaping in spring/early summer; avoid hard pruning." },
    { name: "Gold Mop cypress", notes: "Tip prune to shape; feed as acid-lover in spring/fall." },
    { name: "Fernspray cypress", notes: "Tip prune; avoid cuts into bare wood." },
    { name: "Blue Rug juniper", notes: "Low groundcover; light shaping only." },
    { name: "Color Guard yucca", notes: "Remove dead leaves anytime; light feed once in spring." },
    { name: "Blue fescue", notes: "Shear lightly in late winter; replace clumps every 3–5 years." }
  ]
};

// --- State helpers ---
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function renderCalendar(month) {
  const cal = DATA.calendar[month];
  $("#monthTitle").textContent = month;
  $("#pruningList").innerHTML = cal.pruning.map(i => `<li>${i}</li>`).join("");
  $("#feedingList").innerHTML = cal.feeding.map(i => `<li>${i}</li>`).join("");

  // Per-plant notes
  const q = $("#plantSearch").value.trim().toLowerCase();
  const filtered = DATA.plants.filter(p => p.name.toLowerCase().includes(q));
  $("#plantNotes").innerHTML = filtered
    .map(p => `<div class="p-3 rounded-xl border border-stone-200"><div class="font-semibold">${p.name}</div><div class="text-sm text-stone-600">${p.notes}</div></div>`)
    .join("");
}

function renderPlants() {
  const q = $("#plantSearch").value.trim().toLowerCase();
  const filtered = DATA.plants.filter(p => p.name.toLowerCase().includes(q));
  $("#plantsGrid").innerHTML = filtered
    .map(p => `<div class="card bg-white rounded-2xl p-4 border border-stone-200"><div class="font-semibold">${p.name}</div><div class="text-sm text-stone-600">${p.notes}</div></div>`)
    .join("");
}

function loadTasks() { try { return JSON.parse(localStorage.getItem("gk_tasks") || "[]"); } catch { return []; } }
function saveTasks(items) { localStorage.setItem("gk_tasks", JSON.stringify(items)); }
function renderChecklist() {
  const items = loadTasks();
  $("#checklist").innerHTML = items.map((t, i) => `
    <label class="flex items-start gap-2 p-2 rounded-xl hover:bg-stone-50 border border-stone-200">
      <input type="checkbox" data-idx="${i}" ${t.done ? "checked" : ""} class="mt-1">
      <span class="${t.done ? "line-through text-stone-400" : ""}">${t.text}</span>
      <button data-del="${i}" class="ml-auto text-xs text-red-600">Delete</button>
    </label>
  `).join("");
}

// --- Events ---
$("#monthSelect").addEventListener("change", (e) => renderCalendar(e.target.value));
$("#plantSearch").addEventListener("input", () => { renderCalendar($("#monthSelect").value); renderPlants(); });

// Tabs
$("#tabs").addEventListener("click", (e) => {
  if (e.target.tagName !== "BUTTON") return;
  $$("#tabs button").forEach(b => b.classList.remove("tab-active"));
  e.target.classList.add("tab-active");
  const tab = e.target.dataset.tab;
  $("#view-calendar").classList.toggle("hidden", tab !== "calendar");
  $("#view-plants").classList.toggle("hidden", tab !== "plants");
  $("#view-checklist").classList.toggle("hidden", tab !== "checklist");
  if (tab === "plants") renderPlants();
  if (tab === "checklist") renderChecklist();
});

// Checklist handlers
$("#addTaskBtn").addEventListener("click", () => {
  const val = $("#newTask").value.trim();
  if (!val) return;
  const items = loadTasks();
  items.push({ text: val, done: false });
  saveTasks(items);
  $("#newTask").value = "";
  renderChecklist();
});
$("#checklist").addEventListener("click", (e) => {
  if (e.target.matches("input[type=checkbox]")) {
    const idx = +e.target.dataset.idx;
    const items = loadTasks();
    items[idx].done = e.target.checked;
    saveTasks(items);
    renderChecklist();
  }
  if (e.target.dataset.del) {
    const idx = +e.target.dataset.del;
    const items = loadTasks();
    items.splice(idx, 1);
    saveTasks(items);
    renderChecklist();
  }
});

// Install prompt
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('installBtn').disabled = false;
});
document.getElementById('installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById('installBtn').disabled = true;
});

// Initial render
renderCalendar("Jan-Feb");

// ===== Notifications (on-device best effort) =====
const NOTIF_KEY = "gk_notif_prefs";
function getNotifPrefs() { try { return JSON.parse(localStorage.getItem(NOTIF_KEY) || "{}"); } catch { return {}; } }
function saveNotifPrefs(p) { localStorage.setItem(NOTIF_KEY, JSON.stringify(p)); }
async function requestNotificationPermission() {
  if (!('Notification' in window)) { alert("Notifications not supported on this device/browser."); return; }
  if (Notification.permission === 'granted') { alert("Notifications already allowed."); return; }
  const res = await Notification.requestPermission();
  if (res !== 'granted') alert("Notifications were not allowed.");
}
function getSelectedMonths() { const sel = document.getElementById("notifMonths"); return Array.from(sel.selectedOptions).map(o => o.value); }
function setSelectedMonths(months=[]) { const sel = document.getElementById("notifMonths"); Array.from(sel.options).forEach(o => o.selected = months.includes(o.value)); }
function monthBucketFor(date) {
  const m = date.getMonth() + 1;
  if (m<=2) return "Jan-Feb"; if (m<=4) return "Mar-Apr"; if (m<=6) return "May-Jun";
  if (m<=8) return "Jul-Aug"; if (m<=10) return "Sep-Oct"; return "Nov-Dec";
}
function scheduleTodayCheck() {
  const prefs = getNotifPrefs();
  if (!prefs.time || !prefs.months || prefs.months.length === 0) return;
  const now = new Date();
  const [hh, mm] = prefs.time.split(':').map(Number);
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
  let delay = target - now;
  if (delay < 0) delay += 24*60*60*1000;
  setTimeout(showDailyReminder, delay);
}
async function showDailyReminder() {
  const prefs = getNotifPrefs();
  const bucket = monthBucketFor(new Date());
  if (!prefs.months || !prefs.months.includes(bucket)) { scheduleTodayCheck(); return; }
  const title = "GreenKeeper reminder";
  const body = `Tasks for ${bucket}: review pruning & feeding.`;
  if (navigator.serviceWorker && Notification.permission === 'granted') {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg && reg.active) {
      reg.active.postMessage({ type: 'SHOW_NOTIFICATION', payload: { title, options: { body, icon: 'assets/icon-192.png', badge: 'assets/icon-192.png' } } });
    } else {
      new Notification(title, { body });
    }
  } else if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
  scheduleTodayCheck();
}
document.getElementById("notifEnable").addEventListener("click", requestNotificationPermission);
document.getElementById("notifSave").addEventListener("click", () => {
  const time = document.getElementById("notifTime").value || "09:00";
  const months = getSelectedMonths();
  saveNotifPrefs({ time, months });
  alert("Notification preferences saved.");
  scheduleTodayCheck();
});
document.getElementById("notifTest").addEventListener("click", async () => {
  if (Notification.permission !== 'granted') { await requestNotificationPermission(); if (Notification.permission !== 'granted') return; }
  const reg = await navigator.serviceWorker.getRegistration();
  if (reg && reg.active) {
    reg.active.postMessage({ type: 'SHOW_NOTIFICATION', payload: { title: 'GreenKeeper test', options: { body: 'This is a test notification.', icon: 'assets/icon-192.png' } } });
  } else {
    new Notification('GreenKeeper test', { body: 'This is a test notification.' });
  }
});
window.addEventListener("load", () => {
  const prefs = getNotifPrefs();
  if (prefs.time) document.getElementById("notifTime").value = prefs.time;
  if (prefs.months) setSelectedMonths(prefs.months);
  scheduleTodayCheck();
});
