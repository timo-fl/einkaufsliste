(function () {
  "use strict";
  const KEY = "einkauf.v1";
  // Gänge mit Gruppen. Eine Gruppe bündelt verwandte Artikel (z. B. alle Käse) innerhalb eines Gangs.
  const SEED = [
    ["Obst & Gemüse", [
      ["Obst", ["Bananen", "Äpfel", "Zitronen", "Avocado", "Beeren"]],
      ["Gemüse", ["Tomaten", "Gurken", "Paprika", "Zucchini", "Möhren", "Salat", "Champignons", "Kartoffeln", "Zwiebeln", "Knoblauch", "Ingwer"]],
      ["Kräuter", ["Petersilie"]],
    ]],
    ["Brot & Backwaren", [
      ["Brot & Gebäck", ["Vollkornbrot", "Toastbrot", "Brötchen", "Croissants", "Laugenbrezeln", "Wraps"]],
    ]],
    ["Kühlregal", [
      ["Milch & Co", ["Milch", "Hafermilch", "Sahne", "Joghurt", "Quark", "Butter"]],
      ["Käse", ["Gouda", "Mozzarella", "Frischkäse"]],
      ["Aufschnitt", ["Schinken", "Aufschnitt"]],
      ["Dips & Tofu", ["Hummus", "Tofu"]],
    ]],
    ["Tiefkühl", [
      ["", ["Erbsen", "Gemüse-Mix", "Spinat", "Pommes", "Pizza", "Eis", "Beeren (TK)", "Kroketten"]],
    ]],
    ["Getränke", [
      ["Wasser & Saft", ["Mineralwasser", "Saft", "Cola"]],
      ["Heißgetränke", ["Kaffee", "Tee"]],
      ["Alkohol", ["Bier", "Wein"]],
    ]],
    ["Nudeln, Reis & Konserven", [
      ["Nudeln & Reis", ["Nudeln", "Reis", "Linsen"]],
      ["Konserven", ["Dosentomaten", "Kidneybohnen", "Mais (Dose)"]],
      ["Backen", ["Mehl", "Zucker", "Backpulver", "Semmelbrösel", "Haferflocken", "Eier"]],
    ]],
    ["Öl, Gewürze & Saucen", [
      ["Öle & Essig", ["Olivenöl", "Sonnenblumenöl", "Essig"]],
      ["Gewürze", ["Salz", "Pfeffer", "Paprikapulver", "Curry"]],
      ["Saucen", ["Ketchup", "Senf", "Sojasauce", "Pesto", "Gemüsebrühe"]],
    ]],
    ["Frühstück & Süßes", [
      ["Frühstück", ["Müsli", "Marmelade", "Honig", "Nutella"]],
      ["Knabbern & Naschi", ["Kekse", "Schokolade", "Chips", "Nüsse"]],
    ]],
    ["Sonstiges", []],
  ];
  const OTHER = "c" + (SEED.length - 1);
  const cmp = (a, b) => String(a).localeCompare(String(b), "de");

  // Startwerte für Varianten (Gruppen; Optionen innerhalb einer Gruppe mit Komma getrennt)
  const SEED_OPTS = {
    "Champignons": [["weiß", "braun"]],
    "Äpfel": [["Elstar", "Braeburn", "Pink Lady", "Gala", "Boskoop", "Granny Smith"]],
    "Kartoffeln": [["festkochend", "vorwiegend festkochend", "mehligkochend"], ["groß", "klein"]],
    "Paprika": [["rot", "gelb", "grün", "orange"]],
    "Zwiebeln": [["rot", "weiß", "gelb"]],
    "Joghurt": [["natur", "Vanille", "Erdbeere", "Pfirsich"]],
    "Pizza": [["Margherita", "Salami", "Hawaii", "Funghi"]],
  };

  // ---------- Wörterbuch: erkennt Gruppe und Gang anhand des Artikelnamens ----------
  // Schlüssel sind kleingeschrieben und ohne Umlaute. Singular und Plural werden zusätzlich erkannt.
  const THES = [
    ["Obst & Gemüse", "Obst", "apfel banane birne zitrone limette orange mandarine clementine avocado beere erdbeere himbeere heidelbeere kirsche traube weintraube pflaume pfirsich mango ananas kiwi melone nektarine granatapfel"],
    ["Obst & Gemüse", "Gemüse", "tomate gurke paprika zucchini mohre mohren karotte salat champignon pilz kartoffel brokkoli blumenkohl kohl kohlrabi lauch aubergine radieschen"],
    ["Obst & Gemüse", "Gemüse", "zwiebel knoblauch ingwer schalotte lauchzwiebel"],
    ["Obst & Gemüse", "Kräuter", "petersilie basilikum schnittlauch dill minze koriander rosmarin thymian"],
    ["Brot & Backwaren", "Brot & Gebäck", "brot vollkornbrot toast mischbrot baguette roggenbrot"],
    ["Brot & Backwaren", "Brot & Gebäck", "brotchen croissant laugenbrezel brezel wrap tortilla fladenbrot muffin"],
    ["Kühlregal", "Milch & Co", "milch hafermilch sojamilch mandelmilch sahne schmand joghurt quark kefir buttermilch"],
    ["Kühlregal", "Käse", "kase gouda emmentaler mozzarella feta parmesan frischkase camembert brie cheddar gorgonzola"],
    ["Kühlregal", "Aufschnitt", "schinken aufschnitt salami wurst bresaola"],
    ["Kühlregal", "Milch & Co", "butter margarine"],
    ["Nudeln, Reis & Konserven", "Backen", "ei eier"],
    ["Kühlregal", "Dips & Tofu", "hummus tofu dip guacamole"],
    ["Kühlregal", "", "antipasti blatterteig fraiche sourcreme streichbutter nurnberger lachs"],
    ["Tiefkühl", "", "erbse spinat pommes pizza lasagne eis kroketten"],
    ["Getränke", "Wasser & Saft", "wasser mineralwasser saft orangensaft apfelsaft cola limonade sprudel schorle"],
    ["Getränke", "Heißgetränke", "kaffee tee kakao"],
    ["Getränke", "Alkohol", "bier wein sekt prosecco schnaps"],
    ["Getränke", "", "weisswein rum ubersee mezzomix gluhwein"],
    ["Nudeln, Reis & Konserven", "Nudeln & Reis", "nudel spaghetti penne fusilli reis linse couscous bulgur"],
    ["Nudeln, Reis & Konserven", "Konserven", "dosentomate kidneybohne bohne mais tomatenmark kichererbse"],
    ["Nudeln, Reis & Konserven", "Backen", "mehl zucker backpulver hefe semmelbrosel haferflocken vanillezucker puderzucker"],
    ["Öl, Gewürze & Saucen", "Öle & Essig", "ol olivenol sonnenblumenol rapsol essig balsamico"],
    ["Öl, Gewürze & Saucen", "Gewürze", "salz pfeffer paprikapulver curry zimt oregano muskat kreuzkummel chili"],
    ["Öl, Gewürze & Saucen", "Saucen", "ketchup senf sojasauce pesto gemusebruhe bruhe mayo mayonnaise sriracha"],
    ["Frühstück & Süßes", "Frühstück", "musli marmelade honig nutella aufstrich"],
    ["Frühstück & Süßes", "Knabbern & Naschi", "keks kekse schokolade chips nuss nusse gummibarchen"],
  ];
  const norm = (s) => String(s).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
  const WORDS = new Map();
  for (const [cat, sub, words] of THES) {
    for (const w of words.split(" ")) if (!WORDS.has(w)) WORDS.set(w, { cat, sub });
  }
  // Gibt { sub, cat } zurück, wenn ein Wort des Namens bekannt ist, sonst null.
  function suggest(name) {
    for (const t of norm(name).split(/[\s\-&(),\/]+/).filter(Boolean)) {
      for (const c of [t, t.slice(0, -1), t.slice(0, -2)]) {
        const hit = WORDS.get(c);
        if (hit) return { sub: hit.sub, cat: "c" + SEED.findIndex(([n]) => n === hit.cat) };
      }
    }
    return null;
  }

  function seedState() {
    const s = { v: 2, mig: MIG_LATEST, cats: {}, products: {}, list: {}, lists: { main: { name: "Wocheneinkauf", u: 0 } } };
    let n = 0;
    SEED.forEach(([name, subs], ci) => {
      s.cats["c" + ci] = { name, order: ci, u: 0 };
      subs.forEach(([sub, items], si) => {
        items.forEach((item) => {
          const id = "s-" + norm(item).replace(/[^a-z0-9]+/g, "-");
          s.products[id] = { name: item, cat: "c" + ci, sub, so: si, opts: SEED_OPTS[item] || [], u: 0, del: false };
        });
      });
    });
    return s;
  }

  // Umbenennungen von Gruppen, werden beim Laden auf alle Artikel angewendet.
  const SUB_RENAMES = { "Milch & Milchersatz": "Milch & Co", "Brot": "Brot & Gebäck", "Gebäck": "Brot & Gebäck", "Snacks": "Knabbern & Naschi" };
  // Einzelne Artikel, die in eine andere Gruppe wandern: Artikelname -> [Gang, Gruppe]
  const MOVE_BY_NAME = { "Eier": ["Nudeln, Reis & Konserven", "Backen"], "Butter": ["Kühlregal", "Milch & Co"] };
  const MIGRATION = 2;
  const MIG_LATEST = 4;

  // Ältere Stände ohne Gruppen bekommen die Gruppe aus der Startliste.
  function migrate(s) {
    const once = (s.mig || 0) < MIGRATION;
    if (!s.lists) s.lists = { main: { name: "Wocheneinkauf", u: 0 } };
    const groups = {};
    for (const [id, p] of Object.entries(s.products)) {
      if (p.del) continue;
      const key = norm(p.name).replace(/[^a-z0-9]+/g, "");
      (groups[key] = groups[key] || []).push([id, p]);
    }
    for (const items of Object.values(groups)) {
      if (items.length < 2) continue;
      items.sort((a, b) => ((b[1].u || 0) - (a[1].u || 0)) || (a[0] < b[0] ? -1 : 1));
      const keep = items[0][0];
      const maxU = Math.max(...items.map(([, p]) => p.u || 0));
      for (const [id, p] of items.slice(1)) {
        p.del = true;
        p.u = maxU + 1;
        for (const [k, e] of Object.entries(s.list || {})) if ((e.pid || k) === id) e.pid = keep;
      }
    }
    for (const e of Object.values(s.list || {})) if (!e.lid) e.lid = "main";
    const seed = {};
    Object.values(seedState().products).forEach((p) => { seed[p.name.toLowerCase()] = p; });
    for (const p of Object.values(s.products)) {
      if (once && SUB_RENAMES[p.sub]) {
        p.sub = SUB_RENAMES[p.sub];
        const peer = Object.values(s.products).find((q) => q !== p && !q.del && q.cat === p.cat && q.sub === p.sub);
        if (peer) p.so = peer.so;
        p.u = Date.now();
      }
      if (once && MOVE_BY_NAME[p.name]) {
        const [catName, sub] = MOVE_BY_NAME[p.name];
        const cid = "c" + SEED.findIndex(([n]) => n === catName);
        const peer = Object.values(s.products).find((q) => q !== p && !q.del && q.cat === cid && q.sub === sub);
        p.cat = cid;
        p.sub = sub;
        p.so = peer ? peer.so : 99;
        p.u = Date.now();
      }
      if (p.sub === undefined) {
        const m = seed[p.name.toLowerCase()];
        const same = m && m.cat === p.cat;
        p.sub = same ? m.sub : "";
        p.so = same ? m.so : 99;
      }
      if (p.so === undefined) p.so = 99;
      if (p.opts === undefined) p.opts = SEED_OPTS[p.name] || [];
    }
    if ((s.mig || 0) < MIG_LATEST) {
      const kz = (n) => norm(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
      const MOVES = {
        antipasti: ["Kühlregal", ""], blatterteig: ["Kühlregal", ""], cremefraiche: ["Kühlregal", ""],
        sourcreme: ["Kühlregal", ""], lachsfilets: ["Kühlregal", ""], nurnberger: ["Kühlregal", ""],
        streichbutter: ["Kühlregal", ""], weisswein: ["Getränke", ""], rumubersee: ["Getränke", ""],
        mezzomix: ["Getränke", ""], gluhwein: ["Getränke", ""], kroketten: ["Tiefkühl", ""], tkerbsen: ["Tiefkühl", ""],
      };
      const catId = (n) => "c" + SEED.findIndex(([x]) => x === n);
      const peerSo = (cid, sub, self) => {
        const q = Object.values(s.products).find((x) => x !== self && !x.del && x.cat === cid && x.sub === sub && x.so < 99);
        return q ? q.so : null;
      };
      for (const p of Object.values(s.products)) {
        const before = JSON.stringify([p.cat, p.sub]);
        if (p.cat === catId("Obst & Gemüse") && p.sub === "Zwiebeln & Co") p.sub = "Gemüse";
        if (p.cat === catId("Tiefkühl")) p.sub = "";
        const mv = MOVES[kz(p.name)];
        if (mv) { p.cat = catId(mv[0]); p.sub = mv[1]; }
        if (JSON.stringify([p.cat, p.sub]) !== before) {
          if (!p.sub) p.so = 99;
          else { const ps = peerSo(p.cat, p.sub, p); if (ps !== null) p.so = ps; }
          p.u = Date.now();
        }
      }
      for (const [k, e] of Object.entries(s.list || {})) {
        if (s.products[e.pid || k]) continue; // Katalog-Artikel: Gang kommt aus dem Katalog
        const mv = MOVES[kz(e.name)];
        if (mv) { e.cat = catId(mv[0]); e.sub = mv[1]; e.u = Date.now(); }
        else if (e.cat === catId("Sonstiges")) {
          const sg = suggest(e.name);
          if (sg) { e.cat = sg.cat; e.sub = sg.sub; e.u = Date.now(); }
        }
      }
    }
    s.mig = MIG_LATEST;
    return s;
  }

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.cats) return migrate(s);
    } catch (e) {}
    return seedState();
  }

  let state = load();
  let query = "";
  // Aktive Liste (nur auf diesem Gerät gemerkt)
  let activeList = localStorage.getItem("einkauf.activeList") || "main";
  // Welche Gänge im Standard-Tab aufgeklappt sind (nur auf diesem Gerät gespeichert)
  let openCats;
  try { openCats = new Set(JSON.parse(localStorage.getItem("einkauf.openCats") || "[]")); }
  catch (e) { openCats = new Set(); }
  const pending = {}; // Menge im Standard-Tab, bevor ein Artikel auf die Liste kommt (nur auf diesem Gerät)

  // ---------- Hilfsfunktionen ----------
  const $ = (s) => document.querySelector(s);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "x" + Date.now() + Math.random().toString(36).slice(2));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const live = (m) => Object.entries(m).filter(([, v]) => !v.del);
  const sortedCats = () => live(state.cats).sort((a, b) => a[1].order - b[1].order);
  const touch = (o) => { o.u = Date.now(); return o; };
  const catOptions = (cur) => sortedCats().map(([id, c]) => `<option value="${id}"${id === cur ? " selected" : ""}>${esc(c.name)}</option>`).join("");
  const clock = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v)
    ? Object.keys(v).sort().reduce((r, key) => { r[key] = v[key]; return r; }, {}) : v));
  const entriesOf = (pid) => live(state.list).filter(([k, e]) => !e.done && (e.pid || k) === pid && (e.lid || "main") === activeList);
  const onList = (pid) => entriesOf(pid).length > 0;
  const qtyOf = (pid) => (onList(pid) ? entriesOf(pid)[0][1].qty : (pending[pid] || 1));

  // Gang zu einer bekannten Gruppe finden (Groß-/Kleinschreibung egal)
  function catOfSub(sub, exceptPid) {
    const s = String(sub || "").trim().toLowerCase();
    if (!s) return null;
    const hit = live(state.products).find(([id, p]) => id !== exceptPid && (p.sub || "").toLowerCase() === s);
    return hit ? hit[1].cat : null;
  }

  // Sortierreihenfolge einer Gruppe innerhalb eines Gangs: übernimmt die Position einer bestehenden Gruppe, sonst hängt sie hinten an.
  function soFor(cat, sub, exceptPid) {
    if (!sub) return 99;
    const hit = live(state.products).find(([id, p]) => id !== exceptPid && p.cat === cat && p.sub === sub);
    if (hit) return hit[1].so;
    const max = live(state.products)
      .filter(([, p]) => p.cat === cat && p.so < 99)
      .reduce((m, [, p]) => Math.max(m, p.so), -1);
    return max + 1;
  }

  // ---------- Zusammenführen (pro Eintrag gewinnt der neuere Stand) ----------
  function mergeMap(x = {}, y = {}) {
    const out = { ...x };
    for (const [id, v] of Object.entries(y)) {
      const cur = out[id];
      if (!cur || (v.u || 0) >= (cur.u || 0)) out[id] = v;
    }
    return out;
  }
  const merge = (a, b) => ({ v: 2, mig: Math.max(a.mig || 0, b.mig || 0), cats: mergeMap(a.cats, b.cats), products: mergeMap(a.products, b.products), list: mergeMap(a.list, b.list), lists: mergeMap(a.lists, b.lists) });

  // ---------- Speichern & Anzeigen ----------
  function persist() { localStorage.setItem(KEY, JSON.stringify(state)); }

  function showOffline(show) { $("#offline").classList.toggle("hidden", !show); }

  // Zeigt sofort, ob eine Änderung noch nicht gesendet werden kann.
  function markPending() {
    if (!EinkaufSync.enabled()) return;
    if (!EinkaufSync.isConnected()) {
      setStatus("err", "nicht verbunden · nur hier gespeichert");
      showOffline(true);
    } else {
      setStatus("pending", "Änderung wird gesendet …");
    }
  }

  function commit() {
    persist();
    render();
    markPending();
    scheduleSync();
  }

  function render() {
    renderLists();
    renderList();
    renderPick();
    renderManage();
    renderSubs();
    const fill = (el) => { const cur = el.value || OTHER; el.innerHTML = catOptions(cur); el.value = cur; };
    fill($("#new-cat"));
  }

  function renderLists() {
    const lists = live(state.lists).sort((a, b) => (a[0] === "main" ? -1 : b[0] === "main" ? 1 : cmp(a[1].name, b[1].name)));
    let html = lists.map(([id, l]) => `<button class="lchip${id === activeList ? " active" : ""}" data-list="${id}">${esc(l.name)}</button>`).join("");
    html += `<button class="lchip add" data-newlist>+ Liste</button>`;
    if (activeList !== "main") html += `<button class="lchip ghost" data-renamelist aria-label="Umbenennen">✎</button><button class="lchip ghost" data-dellist aria-label="Liste löschen">✕</button>`;
    $("#listbar").innerHTML = html;
  }

  function setList(id) {
    activeList = id;
    localStorage.setItem("einkauf.activeList", id);
    commit();
  }

  $("#listbar").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.list) return setList(b.dataset.list);
    if ("newlist" in b.dataset) {
      const name = (window.prompt("Name der neuen Liste, z. B. Weihnachten") || "").trim();
      if (!name) return;
      const id = uid();
      state.lists[id] = touch({ name, del: false });
      return setList(id);
    }
    if ("renamelist" in b.dataset) {
      const name = (window.prompt("Neuer Name", state.lists[activeList].name) || "").trim();
      if (!name) return;
      state.lists[activeList].name = name;
      touch(state.lists[activeList]);
      return commit();
    }
    if ("dellist" in b.dataset) {
      if (!window.confirm(`Liste „${state.lists[activeList].name}“ und alle Artikel darauf löschen?`)) return;
      for (const e of Object.values(state.list)) if ((e.lid || "main") === activeList) touch(e).del = true;
      touch(state.lists[activeList]).del = true;
      return setList("main");
    }
  });

  function renderSubs() {
    const subs = [...new Set(live(state.products).map(([, p]) => p.sub).filter(Boolean))].sort(cmp);
    $("#subs").innerHTML = subs.map((s) => `<option value="${esc(s)}">`).join("");
  }

  function listRow(id, v) {
    return `
      <div class="row${v.done ? " done" : ""}" data-id="${id}">
        <button class="check" data-act="toggle" aria-label="Erledigt">${v.done ? "✓" : ""}</button>
        <span class="name">${esc(v.name)}${v.opt ? ` <span class="opt">(${esc(v.opt)})</span>` : ""}${v.note ? `<small class="note">${esc(v.note)}</small>` : ""}</span>
        <span class="qty"><button data-act="minus" aria-label="Weniger">−</button><b>${v.qty}</b><button data-act="plus" aria-label="Mehr">+</button></span>
        <button class="del" data-act="remove" aria-label="Entfernen">✕</button>
      </div>`;
  }

  function renderList() {
    const rows = live(state.list).filter(([, e]) => (e.lid || "main") === activeList).map(([id, e]) => {
      const p = state.products[e.pid || id];
      return { id, e, cat: p ? p.cat : e.cat, sub: p ? p.sub : (e.sub || ""), so: p ? p.so : 99 };
    });
    let html = "";
    for (const [cid, cat] of sortedCats()) {
      const items = rows
        .filter((r) => r.cat === cid)
        .sort((a, b) => a.so - b.so || cmp(a.sub, b.sub) || (a.e.done - b.e.done) || cmp(a.e.name, b.e.name));
      if (!items.length) continue;
      html += `<h2>${esc(cat.name)}</h2>`;
      let last = null;
      for (const r of items) {
        if (r.sub !== last) { if (r.sub) html += `<div class="sub">${esc(r.sub)}</div>`; last = r.sub; }
        html += listRow(r.id, r.e);
      }
    }
    $("#list").innerHTML = html || `<p class="empty">Die Liste ist leer. Tipp auf „Standard“, um Artikel hinzuzufügen.</p>`;
  }

  function pickRow(pid, p) {
    const on = onList(pid);
    return `<div class="row${on ? " on" : ""}" data-id="${pid}"><span class="name">${esc(p.name)}</span>
      <span class="qty"><button data-act="qminus" aria-label="Weniger">−</button><b>${qtyOf(pid)}</b><button data-act="qplus" aria-label="Mehr">+</button></span>
      <button class="pick" data-act="pick">${on ? "✓ Liste" : "+ Liste"}</button></div>`;
  }

  function editRow(pid, p) {
    return `<div class="row edit" data-id="${pid}">
      <input type="text" class="namein" data-setname data-id="${pid}" value="${esc(p.name)}" aria-label="Name">
      <select data-setcat data-id="${pid}" aria-label="Gang">${catOptions(p.cat)}</select>
      <input type="text" class="subin" list="subs" data-setsub data-id="${pid}" value="${esc(p.sub || "")}" placeholder="Gruppe" aria-label="Gruppe">
      <input type="text" class="optin" data-setopts data-id="${pid}" value="${esc(optsText(p))}" placeholder="Varianten, z. B. weiß, braun" aria-label="Varianten">
      <input type="text" class="notein" data-setnote data-id="${pid}" value="${esc(p.note || "")}" placeholder="Hinweis" aria-label="Hinweis" aria-label="Hinweis">
      <button class="del" data-act="delprod" aria-label="Löschen">✕</button></div>`;
  }

  // Ein Katalog mit Gängen und Gruppen. mode "pick": Auswahl für die Liste (mit Suche). mode "manage": Bearbeiten.
  function catalogHtml(mode) {
    const q = mode === "pick" ? norm(query.trim()) : "";
    const cats = sortedCats();
    let html = "";
    cats.forEach(([cid, cat], idx) => {
      const items = live(state.products)
        .filter(([, p]) => p.cat === cid && (!q || norm(p.name).includes(q)))
        .sort((a, b) => a[1].so - b[1].so || cmp(a[1].sub, b[1].sub) || cmp(a[1].name, b[1].name));
      if (!items.length && mode === "pick") return;
      const move = mode === "manage"
        ? `<span class="move"><button data-act="up" data-cat="${cid}"${idx === 0 ? " disabled" : ""}>▲</button> <button data-act="down" data-cat="${cid}"${idx === cats.length - 1 ? " disabled" : ""}>▼</button></span>`
        : "";
      if (mode === "pick") {
        const open = !!q || openCats.has(cid);
        html += `<button class="cat-btn" data-act="togglecat" data-cat="${cid}" aria-expanded="${open}">${open ? "▾" : "▸"} ${esc(cat.name)} <span class="cnt">(${items.length})</span></button>`;
        if (!open) return;
      } else {
        html += `<div class="cathead"><h2>${esc(cat.name)}</h2>${move}</div>`;
      }
      let last = null;
      for (const [pid, p] of items) {
        if (p.sub !== last) { if (p.sub) html += `<div class="sub">${esc(p.sub)}</div>`; last = p.sub; }
        html += mode === "pick" ? pickRow(pid, p) : editRow(pid, p);
      }
    });
    return html || `<p class="empty">Keine Artikel gefunden.</p>`;
  }

  function renderPick() { $("#catalog").innerHTML = catalogHtml("pick"); }
  function renderManage() { $("#manage-catalog").innerHTML = catalogHtml("manage"); }

  // ---------- Varianten ----------
  const parseOpts = (text) => String(text).split(";")
    .map((g) => g.split(",").map((v) => v.trim()).filter(Boolean))
    .filter((g) => g.length);
  const optsText = (p) => (p.opts || []).map((g) => g.join(", ")).join("; ");

  const stem = (s) => norm(s).replace(/(en|er|e|n|s)$/, "");
  function similarProduct(name) {
    const st = stem(name);
    return live(state.products).find(([, p]) => stem(p.name) === st) || null;
  }

  const needsSheet = (p) => !!((p.opts && p.opts.length) || p.note);

  let sheetCtx = null;
  function openSheet(pid, qty) {
    if (!state.products[pid]) return;
    sheetCtx = { pid, qty: qty || 1, note: state.products[pid].note || "", sel: (state.products[pid].opts || []).map(() => "") };
    drawSheet();
    $("#sheet").classList.remove("hidden");
  }

  function drawSheet() {
    const p = state.products[sheetCtx.pid];
    const groups = p.opts || [];
    $("#sheet").innerHTML = `<div class="sheet-box">
      <h3>${esc(p.name)}</h3>
      <input type="text" id="sheet-note" class="sheetnote" value="${esc(sheetCtx.note)}" aria-label="Hinweis" autocomplete="off">
      ${groups.map((g, gi) => `<div class="chips">${g.map((v) => `<button class="chip${sheetCtx.sel[gi] === v ? " sel" : ""}" data-g="${gi}" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div>`).join("")}
      <div class="sheet-actions">
        <span class="qty"><button data-q="-1" aria-label="Weniger">−</button><b>${sheetCtx.qty}</b><button data-q="1" aria-label="Mehr">+</button></span>
        <button class="primary" data-ok>Auf die Liste</button>
        <button class="cancel" data-cancel>Abbrechen</button>
      </div>
    </div>`;
  }

  function closeSheet() {
    sheetCtx = null;
    $("#sheet").classList.add("hidden");
    $("#sheet").innerHTML = "";
  }

  $("#sheet").addEventListener("input", (ev) => {
    if (sheetCtx && ev.target.id === "sheet-note") sheetCtx.note = ev.target.value;
  });

  $("#sheet").addEventListener("click", (ev) => {
    if (!sheetCtx) return;
    if (ev.target.id === "sheet") return closeSheet();
    const chip = ev.target.closest("[data-v]");
    if (chip) {
      const gi = Number(chip.dataset.g);
      sheetCtx.sel[gi] = sheetCtx.sel[gi] === chip.dataset.v ? "" : chip.dataset.v;
      return drawSheet();
    }
    const qb = ev.target.closest("[data-q]");
    if (qb) {
      sheetCtx.qty = Math.max(1, sheetCtx.qty + Number(qb.dataset.q));
      return drawSheet();
    }
    if (ev.target.closest("[data-ok]")) {
      const opt = sheetCtx.sel.filter(Boolean).join(", ");
      addVariant(sheetCtx.pid, opt, sheetCtx.qty, sheetCtx.note.trim());
      return closeSheet();
    }
    if (ev.target.closest("[data-cancel]")) closeSheet();
  });

  // Fügt einen Artikel mit Variante und Hinweis hinzu; gleiche Kombination wird zusammengezählt.
  function addVariant(pid, opt, qty, note) {
    const p = state.products[pid];
    if (!p) return;
    const n = note === undefined || note === null ? (p.note || "") : note;
    const hit = entriesOf(pid).find(([, e]) => (e.opt || "") === opt && (e.note || "") === n);
    if (hit) {
      hit[1].qty += qty;
      touch(hit[1]);
    } else {
      state.list[uid()] = touch({ pid, name: p.name, cat: p.cat, sub: p.sub, opt, note: n, qty, done: false, del: false, lid: activeList });
    }
    commit();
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
    if (onList(pid)) {
      for (const [, e] of entriesOf(pid)) touch(e).del = true;
      return commit();
    }
    const qty = pending[pid] || 1;
    delete pending[pid];
    if (needsSheet(p)) return openSheet(pid, qty);
    addVariant(pid, "", qty);
  }

  function bumpQty(pid, d) {
    if (onList(pid)) {
      const e = entriesOf(pid)[0][1];
      e.qty = Math.max(1, e.qty + d);
      touch(e);
      commit();
    } else {
      pending[pid] = Math.max(1, (pending[pid] || 1) + d);
      renderPick();
    }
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

  function onCatalogClick(ev) {
    const b = ev.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === "up" || act === "down") return moveCat(b.dataset.cat, act === "up" ? -1 : 1);
    if (act === "togglecat") {
      const id = b.dataset.cat;
      if (openCats.has(id)) openCats.delete(id); else openCats.add(id);
      localStorage.setItem("einkauf.openCats", JSON.stringify([...openCats]));
      return renderPick();
    }
    const row = b.closest(".row");
    const pid = row && row.dataset.id;
    if (!pid) return;
    if (act === "pick") pickProduct(pid);
    if (act === "qminus") bumpQty(pid, -1);
    if (act === "qplus") bumpQty(pid, 1);
    if (act === "delprod" && state.products[pid]) { touch(state.products[pid]).del = true; commit(); }
  }

  // ---------- Formulare ----------
  // Freitext: jede Zeile wird ein Artikel auf der Liste (Menge 1, Gang und Gruppe werden erkannt)
  const freeEl = $("#free-text");
  freeEl.value = localStorage.getItem("einkauf.draft") || "";
  const growFree = () => { freeEl.style.height = "auto"; freeEl.style.height = freeEl.scrollHeight + 2 + "px"; };
  freeEl.addEventListener("input", () => {
    localStorage.setItem("einkauf.draft", freeEl.value);
    growFree();
  });
  $("#free-add").addEventListener("click", () => {
    const lines = freeEl.value.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    for (const name of lines) {
      const lower = name.toLowerCase();
      const dup = live(state.list).find(([, v]) => !v.done && (v.lid || "main") === activeList && v.name.toLowerCase() === lower);
      if (dup) { dup[1].qty += 1; touch(dup[1]); continue; }
      const product = live(state.products).find(([, p]) => p.name.toLowerCase() === lower);
      if (product) { addVariant(product[0], "", 1); continue; }
      const s = suggest(name);
      state.list[uid()] = touch({ name, cat: s ? s.cat : OTHER, sub: s ? s.sub : "", qty: 1, done: false, del: false, lid: activeList });
    }
    freeEl.value = "";
    localStorage.removeItem("einkauf.draft");
    growFree();
    commit();
  });

  let autoSub = "";
  $("#new-name").addEventListener("input", (ev) => {
    const s = suggest(ev.target.value);
    const subEl = $("#new-sub");
    if (s && (subEl.value === "" || subEl.value === autoSub)) {
      subEl.value = s.sub;
      autoSub = s.sub;
      $("#new-cat").value = s.cat;
    } else if (!s && subEl.value === autoSub) {
      subEl.value = "";
      autoSub = "";
    }
  });

  $("#new-sub").addEventListener("input", (ev) => {
    const c = catOfSub(ev.target.value);
    if (c) $("#new-cat").value = c;
  });

  $("#new-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = $("#new-name").value.trim();
    if (!name) return;
    const lower = name.toLowerCase();
    if (live(state.products).some(([, p]) => p.name.toLowerCase() === lower)) return;
    const similar = similarProduct(name);
    if (similar && !window.confirm(`Ähnlicher Artikel vorhanden: „${similar[1].name}“. Trotzdem neu anlegen?`)) return;
    const typed = $("#new-sub").value.trim();
    const s = typed ? null : suggest(name);
    const sub = typed || (s ? s.sub : "");
    const cat = catOfSub(sub) || (s ? s.cat : null) || $("#new-cat").value || OTHER;
    const pid = uid();
    state.products[pid] = touch({ name, cat, sub, so: soFor(cat, sub), opts: [], del: false });
    if ($("#new-list").checked) addVariant(pid, "", 1);
    $("#new-name").value = "";
    $("#new-sub").value = "";
    $("#new-list").checked = false;
    autoSub = "";
    commit();
  });

  $("#clear-done").addEventListener("click", () => {
    for (const e of Object.values(state.list)) {
      if (!e.del && e.done && (e.lid || "main") === activeList) touch(e).del = true;
    }
    commit();
  });

  $("#list").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-act]");
    if (!b) return;
    listAct(b.closest(".row").dataset.id, b.dataset.act);
  });

  $("#catalog").addEventListener("click", onCatalogClick);
  $("#manage-catalog").addEventListener("click", onCatalogClick);

  $("#manage-catalog").addEventListener("change", (ev) => {
    const t = ev.target;
    const p = t.dataset && state.products[t.dataset.id];
    if (!p) return;
    if (t.matches("input[data-setname]")) {
      const name = t.value.trim();
      if (!name) { t.value = p.name; return; }
      p.name = name;
      if (state.list[t.dataset.id]) touch(state.list[t.dataset.id]).name = name;
    } else if (t.matches("input[data-setnote]")) {
      p.note = t.value.trim();
    } else if (t.matches("input[data-setopts]")) {
      p.opts = parseOpts(t.value);
    } else if (t.matches("select[data-setcat]")) {
      p.cat = t.value;
      p.so = soFor(p.cat, p.sub, t.dataset.id);
    } else if (t.matches("input[data-setsub]")) {
      p.sub = t.value.trim();
      const c = catOfSub(p.sub, t.dataset.id);
      if (c) p.cat = c;
      p.so = soFor(p.cat, p.sub, t.dataset.id);
    } else {
      return;
    }
    touch(p);
    commit();
  });

  $("#search").addEventListener("input", (ev) => { query = ev.target.value; renderPick(); });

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
      if (!(await EinkaufSync.silentConnect())) {
        setStatus("err", "nicht verbunden · nur hier gespeichert");
        $("#signin").classList.remove("hidden");
        showOffline(true);
        return;
      }
    }
    $("#signin").classList.add("hidden");
    showOffline(false);
    if (busy) { again = true; return; }
    busy = true;
    setStatus("busy", "synchronisiere …");
    try {
      const remote = await EinkaufSync.read();
      const merged = remote.data ? migrate(merge(state, remote.data)) : state;
      const changed = !remote.data || canon(merged) !== canon(remote.data);
      state = merged;
      persist();
      render();
      if (changed) await EinkaufSync.write(remote.id, merged);
      $("#signin").classList.add("hidden");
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
    if (!state.lists[activeList] || state.lists[activeList].del) activeList = "main";
    render();
    persist();
    if (!EinkaufSync.enabled()) {
      setStatus("off", "nur lokal (keine Client-ID)");
    } else {
      setStatus("err", "nicht verbunden · nur hier gespeichert");
      $("#signin").classList.remove("hidden");
      showOffline(true);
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
    if ("serviceWorker" in navigator) {
      // Nach einem Update einmal neu laden, damit die neue Version sofort läuft.
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!reloaded) { reloaded = true; location.reload(); }
      });
      navigator.serviceWorker.register("sw.js").then((reg) => reg.update()).catch(() => {});
    }
  }

  $("#offline-btn").addEventListener("click", () => $("#signin").click());
  $("#status").addEventListener("click", () => {
    if (!EinkaufSync.enabled()) return;
    if (EinkaufSync.isConnected()) return syncNow();
    EinkaufSync.connect()
      .then(() => { showOffline(false); $("#signin").classList.add("hidden"); syncNow(); })
      .catch((err) => setStatus("err", err.message));
  });

  init();
})();
