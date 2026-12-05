(function () {
  "use strict";
  const KEY = "einkauf.v1";
  // Startliste. Feste IDs (c0, p0-1 …), damit beide Geräte beim Start dieselben Einträge erzeugen.
  const SEED = [
    ["Obst & Gemüse", ["Bananen", "Äpfel", "Zitronen", "Tomaten", "Gurken", "Paprika", "Zwiebeln", "Knoblauch", "Kartoffeln", "Möhren", "Salat", "Champignons", "Zucchini", "Beeren", "Avocado", "Ingwer", "Petersilie"]],
    ["Brot & Backwaren", ["Brötchen", "Vollkornbrot", "Toastbrot", "Laugenbrezeln", "Croissants", "Wraps"]],
    ["Kühlregal", ["Milch", "Butter", "Joghurt", "Sahne", "Eier", "Gouda", "Frischkäse", "Schinken", "Aufschnitt", "Tofu", "Hummus", "Quark", "Mozzarella", "Hafermilch"]],
    ["Tiefkühl", ["Erbsen", "Pommes", "Gemüse-Mix", "Pizza", "Eis", "Spinat", "Beeren (TK)"]],
    ["Getränke", ["Mineralwasser", "Saft", "Kaffee", "Tee", "Bier", "Wein", "Cola"]],
    ["Nudeln, Reis & Konserven", ["Nudeln", "Reis", "Dosentomaten", "Kidneybohnen", "Mais (Dose)", "Linsen", "Haferflocken", "Mehl", "Zucker", "Backpulver", "Semmelbrösel"]],
    ["Öl, Gewürze & Saucen", ["Olivenöl", "Sonnenblumenöl", "Essig", "Salz", "Pfeffer", "Paprikapulver", "Curry", "Ketchup", "Senf", "Sojasauce", "Pesto", "Gemüsebrühe"]],
    ["Frühstück & Süßes", ["Müsli", "Marmelade", "Honig", "Nutella", "Kekse", "Schokolade", "Chips", "Nüsse"]],
    ["Sonstiges", []],
  ];
  const OTHER = "c" + (SEED.length - 1);

  function seedState() {
    const s = { v: 1, cats: {}, products: {}, list: {} };
    SEED.forEach(([name, items], ci) => {
      s.cats["c" + ci] = { name, order: ci, u: 0 };
      items.forEach((p, pi) => { s.products["p" + ci + "-" + pi] = { name: p, cat: "c" + ci, u: 0, del: false }; });
    });
    return s;
  }

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.cats) return s;
    } catch (e) {}
    return seedState();
  }

  let state = load();
  let editMode = false;
  let query = "";

  // ---------- Hilfsfunktionen ----------
  const $ = (s) => document.querySelector(s);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "x" + Date.now() + Math.random().toString(36).slice(2));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const live = (m) => Object.entries(m).filter(([, v]) => !v.del);
  const sortedCats = () => live(state.cats).sort((a, b) => a[1].order - b[1].order);
  const byName = (a, b) => a[1].name.localeCompare(b[1].name, "de");
  const touch = (o) => { o.u = Date.now(); return o; };
  const catOptions = (cur) => sortedCats().map(([id, c]) => `<option value="${id}"${id === cur ? " selected" : ""}>${esc(c.name)}</option>`).join("");
  const clock = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v)
    ? Object.keys(v).sort().reduce((r, key) => { r[key] = v[key]; return r; }, {}) : v));

  // ---------- Zusammenführen (pro Eintrag gewinnt der neuere Stand) ----------
  function mergeMap(x = {}, y = {}) {
    const out = { ...x };
    for (const [id, v] of Object.entries(y)) {
      const cur = out[id];
      if (!cur || (v.u || 0) >= (cur.u || 0)) out[id] = v;
    }
    return out;
  }
  const merge = (a, b) => ({ v: 1, cats: mergeMap(a.cats, b.cats), products: mergeMap(a.products, b.products), list: mergeMap(a.list, b.list) });

  // ---------- Speichern & Anzeigen ----------
  function persist() { localStorage.setItem(KEY, JSON.stringify(state)); }

  function commit() {
    persist();
    render();
    scheduleSync();
  }

  function render() {
    renderList();
    renderCatalog();
    const fill = (el) => { const cur = el.value || OTHER; el.innerHTML = catOptions(cur); el.value = cur; };
    fill($("#add-cat"));
    fill($("#new-cat"));
  }

  function renderList() {
    const items = live(state.list);
    let html = "";
    for (const [cid, cat] of sortedCats()) {
      const rows = items
        .filter(([, v]) => v.cat === cid)
        .sort((a, b) => (a[1].done - b[1].done) || byName(a, b));
      if (!rows.length) continue;
      html += `<h2>${esc(cat.name)}</h2>`;
      html += rows.map(([id, v]) => `
        <div class="row${v.done ? " done" : ""}" data-id="${id}">
          <button class="check" data-act="toggle" aria-label="Erledigt">${v.done ? "✓" : ""}</button>
          <span class="name">${esc(v.name)}</span>
          <span class="qty"><button data-act="minus" aria-label="Weniger">−</button><b>${v.qty}</b><button data-act="plus" aria-label="Mehr">+</button></span>
          <button class="del" data-act="remove" aria-label="Entfernen">✕</button>
        </div>`).join("");
    }
    $("#list").innerHTML = html || `<p class="empty">Die Liste ist leer. Tipp auf „Standard“, um Artikel hinzuzufügen.</p>`;
  }

  function renderCatalog() {
    const q = query.trim().toLowerCase();
    const cats = sortedCats();
    const products = live(state.products);
    let html = "";
    cats.forEach(([cid, cat], idx) => {
      const rows = products
        .filter(([, p]) => p.cat === cid && (!q || p.name.toLowerCase().includes(q)))
        .sort(byName);
      if (!rows.length && !editMode) return;
      html += `<div class="cathead"><h2>${esc(cat.name)}</h2>${editMode
        ? `<span class="move"><button data-act="up" data-cat="${cid}"${idx === 0 ? " disabled" : ""}>▲</button> <button data-act="down" data-cat="${cid}"${idx === cats.length - 1 ? " disabled" : ""}>▼</button></span>`
        : ""}</div>`;
      html += rows.map(([pid, p]) => {
        if (editMode) {
          return `<div class="row" data-id="${pid}"><span class="name">${esc(p.name)}</span>
            <select data-setcat data-id="${pid}">${catOptions(p.cat)}</select>
            <button class="del" data-act="delprod" aria-label="Löschen">✕</button></div>`;
        }
        const e = state.list[pid];
        const on = !!(e && !e.del && !e.done);
        return `<div class="row${on ? " on" : ""}" data-id="${pid}"><span class="name">${esc(p.name)}</span>
          <button class="pick" data-act="pick">${on ? "✓ auf Liste" : "+"}</button></div>`;
      }).join("");
    });
    $("#catalog").innerHTML = html || `<p class="empty">Keine Artikel gefunden.</p>`;
  }

  // ---------- Aktionen ----------
  function listAct(id, act) {
    const e = state.list[id];
    if (!e) return;
    if (act === "toggle") e.done = !e.done;
    if (act === "plus") e.qty += 1;
    if (act === "minus") e.qty = Math.max(1, e.qty - 1);
    if (act === "remove") e.del = true;
    touch(e);
    commit();
  }

  function pickProduct(pid) {
    const p = state.products[pid];
    if (!p) return;
    const e = state.list[pid];
    if (e && !e.del && !e.done) touch(e).del = true;
    else state.list[pid] = touch({ name: p.name, cat: p.cat, qty: 1, done: false, del: false });
    commit();
  }

  function moveCat(cid, dir) {
    const cats = sortedCats();
    const i = cats.findIndex(([id]) => id === cid);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= cats.length) return;
    const a = cats[i][1], b = cats[j][1];
    [a.order, b.order] = [b.order, a.order];
    touch(a); touch(b);
    commit();
  }

  $("#add-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = $("#add-name").value.trim();
    if (!name) return;
    const cat = $("#add-cat").value || OTHER;
    const dup = live(state.list).find(([, v]) => !v.done && v.name.toLowerCase() === name.toLowerCase());
    if (dup) {
      dup[1].qty += 1;
      touch(dup[1]);
    } else if ($("#add-std").checked) {
      const existing = live(state.products).find(([, p]) => p.name.toLowerCase() === name.toLowerCase());
      const pid = existing ? existing[0] : uid();
      if (!existing) state.products[pid] = touch({ name, cat, del: false });
      state.list[pid] = touch({ name, cat, qty: 1, done: false, del: false });
    } else {
      state.list[uid()] = touch({ name, cat, qty: 1, done: false, del: false });
    }
    $("#add-name").value = "";
    $("#add-std").checked = false;
    commit();
  });

  $("#new-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = $("#new-name").value.trim();
    if (!name) return;
    const exists = live(state.products).some(([, p]) => p.name.toLowerCase() === name.toLowerCase());
    if (exists) return;
    state.products[uid()] = touch({ name, cat: $("#new-cat").value || OTHER, del: false });
    $("#new-name").value = "";
    commit();
  });

  $("#clear-done").addEventListener("click", () => {
    for (const e of Object.values(state.list)) {
      if (!e.del && e.done) touch(e).del = true;
    }
    commit();
  });

  $("#list").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-act]");
    if (!b) return;
    listAct(b.closest(".row").dataset.id, b.dataset.act);
  });

  $("#catalog").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === "up" || act === "down") return moveCat(b.dataset.cat, act === "up" ? -1 : 1);
    const row = b.closest(".row");
    const pid = row && row.dataset.id;
    if (act === "pick") pickProduct(pid);
    if (act === "delprod" && state.products[pid]) { touch(state.products[pid]).del = true; commit(); }
  });

  $("#catalog").addEventListener("change", (ev) => {
    const sel = ev.target.closest("select[data-setcat]");
    if (!sel) return;
    const p = state.products[sel.dataset.id];
    if (!p) return;
    p.cat = sel.value;
    touch(p);
    commit();
  });

  $("#search").addEventListener("input", (ev) => { query = ev.target.value; renderCatalog(); });

  $("#edit-toggle").addEventListener("click", () => {
    editMode = !editMode;
    $("#edit-toggle").textContent = editMode ? "Fertig" : "Bearbeiten";
    $("#new-form").classList.toggle("hidden", !editMode);
    renderCatalog();
  });

  document.querySelectorAll("nav button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("nav button").forEach((x) => x.classList.toggle("active", x === btn));
      document.querySelectorAll("main > section").forEach((s) => s.classList.toggle("hidden", s.id !== btn.dataset.view));
    });
  });

  // ---------- Synchronisation ----------
  function setStatus(kind, text) {
    const el = $("#status");
    el.className = "status " + kind;
    el.textContent = text;
  }

  let timer = null, busy = false, again = false;
  function scheduleSync() { clearTimeout(timer); timer = setTimeout(syncNow, 1500); }

  async function syncNow() {
    if (!EinkaufSync.enabled()) return;
    if (!EinkaufSync.isConnected()) {
      setStatus("off", "nicht verbunden");
      $("#signin").classList.remove("hidden");
      return;
    }
    if (busy) { again = true; return; }
    busy = true;
    setStatus("busy", "synchronisiere …");
    try {
      const remote = await EinkaufSync.read();
      const merged = remote.data ? merge(state, remote.data) : state;
      const changed = !remote.data || canon(merged) !== canon(remote.data);
      state = merged;
      persist();
      render();
      if (changed) await EinkaufSync.write(remote.id, merged);
      setStatus("ok", "synchron " + clock());
    } catch (err) {
      setStatus("err", "Sync-Fehler: " + err.message);
      $("#signin").classList.remove("hidden");
    } finally {
      busy = false;
      if (again) { again = false; scheduleSync(); }
    }
  }

  function init() {
    render();
    persist();
    if (!EinkaufSync.enabled()) {
      setStatus("off", "nur lokal (keine Client-ID)");
    } else {
      setStatus("off", "nicht verbunden");
      $("#signin").classList.remove("hidden");
    }
    $("#signin").addEventListener("click", () => {
      EinkaufSync.connect()
        .then(() => { $("#signin").classList.add("hidden"); syncNow(); })
        .catch((err) => setStatus("err", err.message));
    });
    EinkaufSync.silentConnect().then((ok) => {
      if (ok) { $("#signin").classList.add("hidden"); syncNow(); }
    });
    setInterval(() => { if (!document.hidden) syncNow(); }, 30000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) syncNow(); });
    window.addEventListener("online", syncNow);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
  }

  init();
})();
