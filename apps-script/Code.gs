// Einkaufsliste: Apps-Script für die gemeinsame Liste.
// Einrichtung: siehe README.md, Abschnitt "Apps-Script einrichten".
// Schlüssel setzen: Projekt-Einstellungen → Skripteigenschaften → KEY = gemeinsamer Schlüssel.

const FILE_NAME = "einkaufsliste.json";

function checkKey_(key) {
  const expected = PropertiesService.getScriptProperties().getProperty("KEY");
  return !!expected && key === expected;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Datei im eigenen Drive finden oder anlegen.
function getFile_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FILE_ID");
  if (id) {
    try { return DriveApp.getFileById(id); } catch (e) {}
  }
  const it = DriveApp.getFilesByName(FILE_NAME);
  const f = it.hasNext() ? it.next() : DriveApp.createFile(FILE_NAME, "{}", MimeType.PLAIN_TEXT);
  props.setProperty("FILE_ID", f.getId());
  return f;
}

function doGet(e) {
  const cb = e.parameter.callback;
  const body = checkKey_(e.parameter.key)
    ? (getFile_().getBlob().getDataAsString() || "{}")
    : JSON.stringify({ error: "forbidden" });
  if (cb && /^[A-Za-z0-9_]+$/.test(cb)) {
    return ContentService.createTextOutput(cb + "(" + body + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  if (!checkKey_(e.parameter.key)) return json_({ error: "forbidden" });
  getFile_().setContent(e.postData.contents);
  return json_({ ok: true });
}
