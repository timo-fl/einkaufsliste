// Synchronisation über ein Google Apps Script unter deinem Google-Konto.
// Die Liste liegt weiterhin als Datei im Drive. Zugriff gibt nur der gemeinsame Schlüssel.
(function () {
  "use strict";
  const KEY_STORE = "einkauf.key";
  const url = () => (window.EINKAUF_CONFIG && EINKAUF_CONFIG.SCRIPT_URL) || "";
  const enabled = () => /^https?:\/\//.test(url());
  const key = () => localStorage.getItem(KEY_STORE) || "";
  const isConnected = () => !!key();

  // Lesen über eine Script-Einbindung (kein CORS nötig), Schreiben ohne Antwortprüfung.
  function jsonp(params) {
    return new Promise((resolve, reject) => {
      const cb = "eink" + Date.now() + Math.floor(Math.random() * 1e6);
      const s = document.createElement("script");
      const timer = setTimeout(() => { cleanup(); reject(new Error("Zeitüberschreitung")); }, 15000);
      function cleanup() { clearTimeout(timer); delete window[cb]; s.remove(); }
      window[cb] = (data) => { cleanup(); resolve(data); };
      s.onerror = () => { cleanup(); reject(new Error("Server nicht erreichbar")); };
      s.src = url() + "?" + new URLSearchParams({ ...params, key: key(), callback: cb }).toString();
      document.head.appendChild(s);
    });
  }

  async function read() {
    const data = await jsonp({});
    if (data && data.error === "forbidden") {
      localStorage.removeItem(KEY_STORE);
      throw new Error("Schlüssel falsch");
    }
    if (data && data.error) throw new Error(data.error);
    return { id: "script", data: data && data.products ? data : null };
  }

  async function write(_id, data) {
    await fetch(url() + "?key=" + encodeURIComponent(key()), {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(data),
    });
    return "script";
  }

  async function connect() {
    if (!enabled()) throw new Error("Server-Adresse fehlt");
    const k = (window.prompt("Gemeinsamen Schlüssel eingeben (auf beiden Handys gleich):") || "").trim();
    if (!k) throw new Error("Kein Schlüssel eingegeben");
    localStorage.setItem(KEY_STORE, k);
    try {
      await read();
    } catch (e) {
      localStorage.removeItem(KEY_STORE);
      throw e;
    }
    return true;
  }

  window.EinkaufSync = {
    enabled,
    isConnected,
    connect,
    silentConnect: async () => isConnected(),
    read,
    write,
  };
})();
