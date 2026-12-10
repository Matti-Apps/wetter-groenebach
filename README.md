# Wetter Grönebach

Private Wetter-App für **Grönebach bei Winterberg** (620 m ü. NN). Läuft kostenlos über GitHub Pages, ohne Server und ohne Programmierkenntnisse pflegbar.

## Was kann die App?
Amtliche Warnungen, Messwerte vom Kahlen Asten, Wintersport-Überblick, Dieselpreise, Ausflugswetter, aktuelles Wetter, Kurzfrist-Hinweis (Regen in den nächsten Stunden), Gräserpollen, Stundenverlauf, Modellvergleich und Konsens-Prognose (DWD ICON-D2, ECMWF), Stundentabelle, Niederschlagsradar mit Vorhersage, Windrose, 7-Tage-Prognose, Sonne und Mond, Webcams und Schneewerte. Installierbar auf dem Handy (PWA).

## Dateien
| Datei | Aufgabe |
|---|---|
| `index.html` | Die komplette App (Aussehen und Logik) |
| `manifest.webmanifest` | Name und Symbol für die Installation auf dem Handy |
| `sw.js` | Zwischenspeicher, damit die App auch bei schlechtem Netz startet |
| `README.md` | Diese Anleitung |

## Einfache Änderungen direkt bei GitHub
1. Datei `index.html` öffnen und oben rechts auf das **Stift-Symbol** (Edit) klicken.
2. Mit **Strg+F** nach dem Stichwort suchen (siehe unten), Text ändern.
3. Oben rechts **Commit changes** und bestätigen. Nach 1–2 Minuten ist die Änderung online (Seite mit Strg+F5 neu laden).

**Ort und Höhe:** Suche nach `const LAT`. Dort stehen Breitengrad, Längengrad und Höhe in Metern. Koordinaten findest du in Google Maps: Ort lange antippen bzw. mit Rechtsklick anklicken, die Zahlen kopieren. Die Überschrift `Grönebach · Winterberg · 620 m` ändern, indem du nach `<h1>` suchst.

**Webcams:** Suche nach `const WEBCAMS`. Weitere Einträge nach dem Muster `{name:"Name", link:"https://..."}` ergänzen, durch Komma getrennt. Ein Live-Bild (`bild:`) nur eintragen, wenn der Betreiber die Einbindung erlaubt. Die Panomax-Webcam steht weiter unten im Bereich `id="panomax"`.

**Dieselpreise:** Den kostenlosen Schlüssel von Tankerkönig direkt in der App eingeben. Ihn **nicht** in die `index.html` schreiben, wenn das GitHub-Projekt oder die Seite öffentlich ist, sonst kann ihn jeder lesen.

**Bei einem Ortswechsel** hängen weitere Angaben am Standort: Tankstellen (`const TANKS` und die Suchadresse `list.php?lat=`), Messstation (`const OBS`), Ausflugsziele (`const CITIES`) und Texte mit „Grönebach“.

**Bibliotheken:** Wird in der `index.html` eine Bibliotheks-Version geändert, die Adresse auch in `sw.js` bei `const LIBS` anpassen.

**Auto-Hinweis:** Die Abfahrtszeit steht bei `const ABFAHRT` (volle Stunde zwischen 5 und 8).

## Etwas rückgängig machen
Datei bei GitHub öffnen, oben rechts auf **History** klicken, die gewünschte ältere Version wählen, dort auf die drei Punkte und **View file** bzw. **Download raw file**. Alte Datei hochladen und mit **Commit changes** speichern.

## Wenn etwas nicht funktioniert
- Seite mit **Strg+F5** neu laden (Handy: App schließen und neu öffnen oder oben rechts auf ↻ tippen).
- Fehlt ein Bereich, ist meist eine Datenquelle kurzzeitig nicht erreichbar. Die App blendet ihn dann aus oder zeigt den letzten Stand.
- Nach einem Fehler beim Bearbeiten: Version über **History** wiederherstellen (siehe oben).

## Datenquellen und Lizenzen
- Wetter, Pollen: [Open-Meteo](https://open-meteo.com) (Modelle DWD ICON, ECMWF; Pollen CAMS)
- Warnungen: [Brightsky](https://brightsky.dev) / Deutscher Wetterdienst
- Radar: Deutscher Wetterdienst (Europakarte und Ersatz: RainViewer, nur private Nutzung), Europa-Vorhersage: DWD ICON-EU, Karte © OpenStreetMap
- Sonne und Mond: SunCalc
- Webcams: Panomax / Winterberg, sauerland.camera, Foto-Webcam.eu, YouTube
- Dieselpreise: [Tankerkönig](https://creativecommons.tankerkoenig.de) / MTS-K (CC BY 4.0)

## Haftungsausschluss
Private Anwendung ohne Gewähr. Es handelt sich **nicht** um amtliche Wetterwarnungen. Maßgeblich sind die Angaben des Deutschen Wetterdienstes (dwd.de).
