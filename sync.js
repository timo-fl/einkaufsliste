// Synchronisation über Google Drive: eine JSON-Datei im Drive, die beide Konten teilen.
(function () {
  "use strict";
  const SCOPE = "https://www.googleapis.com/auth/drive";
  const FILE_NAME = "einkaufsliste.json";
  const TOKEN_KEY = "einkauf.token";
  const FILE_KEY = "einkauf.fileId";
  let tokenClient = null;
  let pending = null;
  let inflight = null;
  let token = null; // { value, expires }

  try {
    const t = JSON.parse(localStorage.getItem(TOKEN_KEY) || "null");
    if (t && t.expires > Date.now()) token = t;
  } catch (e) {}

  const enabled = () => !!(window.EINKAUF_CONFIG && EINKAUF_CONFIG.CLIENT_ID);
  const gisReady = () => !!(window.google && google.accounts && google.accounts.oauth2);

  function saveToken(t) {
    token = t;
    localStorage.setItem(TOKEN_KEY, JSON.stringify(t));
  }

  function getClient() {
    if (!tokenClient) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: EINKAUF_CONFIG.CLIENT_ID,
        scope: SCOPE,
        callback: (r) => {
          const p = pending; pending = null;
          if (r.error) return p && p.reject(new Error("Anmeldung fehlgeschlagen"));
          saveToken({ value: r.access_token, expires: Date.now() + (r.expires_in || 3600) * 1000 });
          p && p.resolve();
        },
        error_callback: () => {
          const p = pending; pending = null;
          p && p.reject(new Error("Anmeldung abgebrochen"));
        },
      });
    }
    return tokenClient;
  }

  // interactive: zeigt bei Bedarf das Google-Anmeldefenster; sonst nur still erneuern.
  // Gleichzeitige Anfragen teilen sich eine Antwort; hängt Google, gibt es nach 20 Sekunden einen Fehler.
  function requestToken(interactive) {
    if (pending && pending.promise) return pending.promise;
    const promise = new Promise((resolve, reject) => {
      if (!gisReady()) return reject(new Error("Google-Anmeldung nicht geladen"));
      const me = { resolve, reject };
      pending = me;
      setTimeout(() => {
        if (pending === me) { pending = null; reject(new Error("Zeitüberschreitung bei der Anmeldung")); }
      }, 20000);
      getClient().requestAccessToken({ prompt: interactive ? "" : "none" });
    });
    if (pending) pending.promise = promise;
    return promise;
  }

  async function api(url, opts = {}) {
    if (!token || token.expires < Date.now() + 30000) await requestToken(false);
    const res = await fetch(url, { ...opts, headers: { ...(opts.headers || {}), Authorization: "Bearer " + token.value } });
    if (res.status === 401) { token = null; localStorage.removeItem(TOKEN_KEY); }
    if (!res.ok) throw new Error("Drive-Fehler " + res.status);
    return res;
  }

  async function findFile() {
    const cached = localStorage.getItem(FILE_KEY);
    if (cached) return cached;
    const q = `name='${FILE_NAME}' and trashed=false`;
    const r = await api(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id)&orderBy=createdTime`);
    const { files } = await r.json();
    if (files && files.length) { localStorage.setItem(FILE_KEY, files[0].id); return files[0].id; }
    return null;
  }

  async function read() {
    const id = await findFile();
    if (!id) return { id: null, data: null };
    let r;
    try {
      r = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
    } catch (e) {
      if (String(e.message).includes("404")) localStorage.removeItem(FILE_KEY);
      throw e;
    }
    return { id, data: await r.json() };
  }

  async function write(id, data) {
    const body = JSON.stringify(data);
    if (id) {
      await api(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body,
      });
      return id;
    }
    const boundary = "einkauf" + Date.now();
    const meta = JSON.stringify({ name: FILE_NAME, mimeType: "application/json" });
    const multipart =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
    const r = await api("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
      method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body: multipart,
    });
    const j = await r.json();
    localStorage.setItem(FILE_KEY, j.id);
    return j.id;
  }

  window.EinkaufSync = {
    enabled,
    isConnected: () => !!(token && token.expires > Date.now()),
    connect: () => requestToken(true),
    silentConnect() {
      if (!inflight) {
        inflight = (async () => {
          for (let i = 0; i < 50 && !gisReady(); i++) await new Promise((r) => setTimeout(r, 200));
          try { await requestToken(false); return true; } catch (e) { return false; }
        })().finally(() => { inflight = null; });
      }
      return inflight;
    },
    read,
    write,
  };
})();
