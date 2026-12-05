# Einkaufsliste

Eine gemeinsame Einkaufsliste als Web-App (PWA). Sie läuft auf dem Android-Handy, lässt sich auf den Startbildschirm legen und synchronisiert über Google Drive. Beide Konten sehen dieselbe Datei.

## Einrichtung (einmalig)

### 1. Google-Projekt und Client-ID
1. Öffne https://console.cloud.google.com und erstelle ein Projekt, z. B. „Einkaufsliste“.
2. **APIs & Dienste → Bibliothek** → „Google Drive API“ suchen und **aktivieren**.
3. **APIs & Dienste → OAuth-Zustimmungsbildschirm**: Nutzertyp **Extern**, App-Name und eure E-Mail eintragen. Unter **Testnutzer** beide Gmail-Adressen eintragen.
4. **APIs & Dienste → Anmeldedaten → Anmeldedaten erstellen → OAuth-Client-ID**, Anwendungstyp **Webanwendung**.
5. Unter **Autorisierte JavaScript-Quellen** die Adresse der App eintragen, z. B. `https://timo-fl.github.io` (nur der Ursprung, ohne Pfad).
6. Die angezeigte **Client-ID** kopieren.

### 2. Client-ID eintragen
In `config.js` die Client-ID zwischen die Anführungszeichen setzen und committen.

### 3. Hosting über GitHub Pages
1. Im Repo **Settings → Pages**: Branch `main`, Ordner `/ (root)`.
2. Die App ist danach unter `https://timo-fl.github.io/einkaufsliste/` erreichbar.

### 4. Auf dem Handy installieren
1. Die Adresse in Chrome öffnen.
2. Menü (⋮) → **App installieren** oder **Zum Startbildschirm hinzufügen**.
3. Auf dem zweiten Handy (Frau) dasselbe machen.

### 5. Gemeinsame Datei
1. Auf dem ersten Handy **„Mit Google verbinden“** antippen und zustimmen. Die App legt die Datei `einkaufsliste.json` in eurem Google Drive an.
2. In Google Drive die Datei `einkaufsliste.json` suchen → **Teilen** → die Gmail-Adresse der anderen Person als **Editor** eintragen.
3. Auf dem zweiten Handy **„Mit Google verbinden“** antippen. Die App findet die geteilte Datei und zeigt dieselbe Liste.

Hinweis: Google zeigt bei nicht verifizierten Apps eine Warnung. Dann auf **Erweitert → Weiter zu …** tippen. Die App nutzt den vollen Drive-Zugriff, weil nur so die geteilte Datei für beide Konten sichtbar ist.

## Bedienung
- **Liste:** Antippen des Kreises hakt einen Artikel ab. Erledigte Artikel bleiben grau sichtbar, bis du **Erledigte entfernen** drückst. Mit − und + änderst du die Menge. ✕ entfernt den Artikel.
- **Artikel hinzufügen:** Name eingeben, Gang wählen. Mit dem Haken „Standard“ wird der Artikel auch in den Standardbestand übernommen.
- **Standard:** Tipp auf „+“ setzt einen Artikel auf die Liste, ein zweiter Tipp nimmt ihn wieder herunter.
- **Bearbeiten:** Gang eines Artikels ändern, Artikel löschen, Reihenfolge der Gänge mit ▲ ▼ ändern. Neue Standardartikel lassen sich unten eintragen.

## Technik
- Reines HTML, CSS und JavaScript, ohne Build-Schritt.
- Daten liegen lokal im Browser und werden über die Drive-Datei zusammengeführt. Pro Eintrag gewinnt der neuere Stand.
- Ohne Client-ID läuft die App nur lokal auf dem Gerät.
