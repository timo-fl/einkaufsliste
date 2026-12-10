# Einkaufsliste

Gemeinsame Einkaufsliste als Web-App (PWA). Läuft auf Android, lässt sich auf den Startbildschirm legen und synchronisiert über ein Google Apps Script in deinem Drive.

## Apps-Script einrichten (einmalig, unter deinem Google-Konto)
1. Öffne https://script.google.com und klicke auf **Neues Projekt**.
2. Lösche den Standardinhalt und füge den Inhalt von `apps-script/Code.gs` ein.
3. Links **Projekteinstellungen** (Zahnrad) → **Skripteigenschaften** → **Skripteigenschaft hinzufügen**: Name `KEY`, Wert ein gemeinsamer Schlüssel (z. B. ein Wort, das nur ihr kennt).
4. Oben **Bereitstellen → Neue Bereitstellung** → Typ **Web-App**.
   - Ausführen als: **Ich**
   - Zugriff: **Jeder**
5. **Bereitstellen** und die **Web-App-URL** kopieren. Sie endet auf `/exec`.
6. Die URL in `config.js` bei `SCRIPT_URL` eintragen und committen.

Beim ersten Aufruf fragt Google nach einer Berechtigung für Drive. Die bestätigst du einmal unter deinem Konto.

## Auf den Handys einrichten
1. Die Seite in Chrome öffnen und **App installieren** bzw. **Zum Startbildschirm hinzufügen** wählen.
2. Oben auf **Verbinden** tippen und den gemeinsamen Schlüssel eingeben. Auf beiden Handys derselbe.
3. Die Datei `einkaufsliste.json` wird im Drive des Besitzers gespeichert. Die Liste ist damit für alle, die den Schlüssel kennen, gleich.

## Bedienung
- **Listen:** Oben wählst du zwischen Wocheneinkauf, Weihnachten usw. Mit **+ Liste** legst du neue an.
- **Standard:** Gänge aufklappen und Artikel mit **+ Liste** auf die aktive Liste setzen. Varianten erscheinen im Auswahlfenster.
- **Neu:** Neue Standardartikel anlegen, bestehende im ausklappbaren Bereich bearbeiten.
- **Freitext:** Unten einfach Zeilen tippen, mit **Auf die Liste** übernehmen.
- **Statusanzeige** oben rechts: grün = synchron, orange = wird gesendet, rot = nicht verbunden. Ein Tipp darauf synchronisiert sofort.

## Technik
- Reines HTML, CSS und JavaScript, ohne Build-Schritt.
- Daten liegen lokal im Browser und werden über das Apps-Script mit der Datei im Drive zusammengeführt. Pro Eintrag gewinnt der neuere Stand.
- Ohne eingetragene `SCRIPT_URL` läuft die App nur lokal auf dem Gerät.
