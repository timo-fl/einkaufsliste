// Synchronisation über ein Google Apps Script unter deinem Google-Konto.
// Die Liste liegt weiterhin als Datei im Drive. Zugriff gibt nur der gemeinsame Schlüssel.
(function () {
  "use strict";
  const KEY_STORE = "einkauf.key";
  const url = () => (window.EINKAUF_CONFIG && EINKAUF_CONFIG.SCRIPT_URL) || "";
  const enabled = () => /^https?:\/\//.test(url());
  const key = () => localStorage.getItem(KEY_STORE) || "";
  const isConnected = () => !!key();

  async function call(method, body) {
    const u = url() + "?key=" + encodeURIComponent(key());
    const res = await fetch(u, method === "POST"
      ? { method: "POST", headers: { "Content-Type": "text/plain" }, body }
      : { method: "GET" });
    if (!res.ok) throw new Error("Server-Fehler " + res.status);
    return res.text();
  }

  async function read() {
    const text = await call("GET");
    let data = null;
    try { data = JSON.parse(text); } catch (e) {}
    if (data && data.error === "forbidden") {
      localStorage.removeItem(KEY_STORE);
      throw new Error("Schlüssel falsch");
    }
    if (data && data.error) throw new Error(data.error);
    return { id: "script", data: data && data.products ? data : null };
  }

  async function write(_id, data) {
    const text = await call("POST", JSON.stringify(data));
    let j = null;
    try { j = JSON.parse(text); } catch (e) {}
    if (j && j.error) throw new Error(j.error === "forbidden" ? "Schlüssel falsch" : j.error);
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
