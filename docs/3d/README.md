# 3D-Ansicht Abfall- & Energiezentrum Schwierbach

Läuft ohne Build-Schritt direkt von GitHub Pages; three.js und jsPDF liegen lokal in `vendor/` (offline nutzbar).

## Ansichten

- **Luftbild**: Orbit-Kamera, Rundgang, Beschriftungen, Stoffströme, Innenansicht Gasverdichterstation.
- **Begehung** („🚶 Begehen“ bzw. „Station begehen“ im Infofenster der Gasverdichterstation): Ich-Perspektive
  rund um Verdichterstation, Hauptsammler, Fackel und BHKW. W A S D gehen, ziehen = umsehen, E/Klick = Instrument,
  Tab = Leitwarte. Touch: links ziehen = gehen, rechts ziehen = umsehen.

## Deponiegas-Simulation (`js/gas-modell.js`)

Zwei Drehkolbengebläse V1/V2 (Rotar DKG 300 Ex, Keilriemen 1 : 1,235, Ex-Motor 5,5 kW), Unterdruckregelung PIC 801
(−35 mbar) über den FU des Führungsverdichters, automatische Reserveübernahme. Brunnenfeld-Kennlinie mit Luftansaugung
bei zu hohem Unterdruck, Kondensatabscheider K1 mit Siphon, Flammendurchschlagsicherung, Saug-/Druckklappen,
Rückschlagklappe, Druckschalldämpfer, Sicherheitsventil 350 mbar, Druckgas- und Motortemperatur, Motorschutz/Kaltleiter,
Gasanalyse CH₄/O₂, BHKW/Fackel-Aufteilung, diffuse Emission bei Absaugungsausfall.

Vor Ort (`js/gas-szene.js`): Manovakuummeter/Manometer/Thermometer je Verdichter, Klappen, Entspannungsventil
(Abblaseleitung), Ölschauglas, Riemenschutz (abnehmen, Riemen prüfen, nachspannen), Typenschilder Gebläse und Motor,
Vor-Ort-Steuerstelle (Wahlschalter, Reparaturschalter mit Schloss, Einschaltversuch, Quittieren), Steuerung mit
Störungsspeicher und Motorschutz-Einstellung, K1 (ablassen, spülen, Siphon auffüllen), PDI 803, Gasanalyse,
Gaswarnanlage, Ex-Zonenplan, Zugang mit persönlichem Gaswarngerät, Hauptsammler (bei Wassersack sichtbar abgesackt;
Gefälle prüfen, abhören, provisorisch unterbauen), Fackel- und BHKW-Bedienfeld.

## Orientierung, Gasbrunnen, Querschnitt

- Aufstellungsplan am Eingang innen (Button „🗺 Aufstellungsplan“): Grundriss mit nummerierten Armaturen/Messstellen und eigenem Standort; im Prüfungsmodus ausgeblendet.
- Persönliches Gaswarngerät: Ladestation mit Teststation neben der Tür (Button „📟 Gaswarngerät“ öffnet sie): Sichtkontrolle,
  Anzeigetest mit Prüfgas (in ≈ 35 % der Starts fällt Gerät Nr. 1 durch → Sperrfach, Gerät Nr. 2), dann einschalten;
  Anzeige (CH₄ % UEG, O₂, H₂S, CO) oben rechts. Ein ungeprüftes defektes Gerät zeigt Methan zu niedrig an.
- Zugang nach DGUV Regel 114-004 / DGUV Information 213-057: Statusanzeige der Gaswarnanlage außen (Grün/Gelb/Rot),
  An-/Abmeldung bei der Leitwarte per Ex-Funkgerät (Alleinarbeit), Querlüftung (Zuluftgitter West, Abluftventilator Ost).
- Gaswarnanlage: Voralarm 10 % UEG → Zwangslüftung, Hauptalarm 20 % UEG → Verdichter aus. Gasanalyse: Sicherheitsabschaltung
  der Förderung bei O₂ > 6 Vol-% oder CH₄ < 25 Vol-% (Voralarm CH₄ 30 %), Quittieren erst bei guter Gasqualität.
- Arbeitsfreigabe (Erlaubnisschein, `js/freigabe.js`, an der Steuerung) vor dem Öffnen gasführender Teile: am
  Entspannungsventil mit N₂ spülen und Gasfreiheit messen; geprüft wird, ob alle bestätigten Maßnahmen wirklich umgesetzt sind.
- Begehung „Gasbrunnen GB 1.03“ (erste Berme, Gelände folgt der Böschung) und „Gassammelstation GS 1“: Messung am Brunnenkopf
  und Messstutzen, Regelarmatur der Leitung 1.03 einstellbar (Über-/Untersaugung, `brunnenWerte` in `gas-modell.js`, nur Anzeige).
- Querschnitt (`js/querschnitt.js`, aus Brunnenkopf, GS 1 oder Infokarte „Deponiegaserfassung“): maßstäblicher Schnitt Böschung
  mit Oberflächen- und Basisabdichtung, Brunnenausbau, Anschlussleitung mit Gefälle, GS 1, Kondensatschacht, Ringleitung;
  Detail A Brunnendurchführung; Gas- und Kondensatweg animiert; Umschalter „Setzung der Berme (Wassersack)“; Live-Unterdrücke.

## Missionen (`js/missionen.js`)

Störungskarten G1 Gasmenge zu gering · G2 Druckschwankungen · G3 Verdichter laut/heiß · G4 Motorschutz ausgelöst,
je 3–5 Ursachen (zufällig), plus Zufallskarte und freies Üben. Falle (≈ 35 %, G1–G3): Druckklappe der Reserve V2 nach
Wartung geschlossen. Ablauf: Diagnose → vor Ort beheben oder V2 übernehmen, V1 ex-gerecht freischalten, absperren
(erst Druck-, dann Saugseite), entspannen, mit N₂ spülen, Gasfreiheit messen, **Arbeitsfreigabe** → **Bestellanforderung** (`js/bestellung.js`) aus einem Katalog mit bewusst
ungeeigneten Artikeln (ohne Ex-Schutz, 3G, T1, nicht leitfähige Riemen, Fremdfilter, falscher Werkstoff) mit Typ,
Serien-Nr. und Anforderungen → Meldung. Missionsbericht mit Prüfschritten, Bestellungen, Diagrammen und PDF (`js/bericht.js`).
Lösungshinweise stehen bewusst nicht auf der Seite und nicht im Code, sondern in einem separaten Dokument für Lehrkräfte; das
Missionsmenü zeigt nur Hinweise zur Durchführung, der Bericht nennt das gezogene Szenario.

## Begehung als Stationenlernen (`js/stationen.js`)

Missionskarte „Begehung der Gasverdichterstation (Stationenlernen)“, Pflicht vor den Störungsmissionen. Acht Stationen in
fester Reihenfolge: 1 Zugang und Sicherheit · 2 Gasbrunnen GB 1.03 · 3 GS 1 und Hauptsammler · 4 Saugseite · 5 Gasgebläse V1 ·
6 Steuerung · 7 Reserve V2 und sicheres Freischalten · 8 Gasanalyse und Verwertung. Je Station Aufgaben im Panel links
(Werte ablesen/messen, Handlungen in der Anlage, Fragen zu Infoblatt, Datenblatt und Betriebsanleitung); geprüft wird gegen
die laufende Simulation. Instrumente und Schnellsprünge späterer Stationen sind gesperrt („Gehen Sie erst zu Station …“).
In der Begehung ist Gaswarngerät Nr. 1 immer defekt; Eingriffe (Klappen, K1, Bestellung …) sind gesperrt, Freischalten
von V1 in Station 7 ist erlaubt. Nach zwei Fehlversuchen erscheint je Aufgabe ein Tipp (Ort bzw. Material).

Fortschritt: im Browser (localStorage) und als Code je Station (`S3-K7QF`, abhängig vom Gruppennamen) für den Wechsel an
einen anderen Rechner. Abschluss: Begehungsprotokoll als PDF und Freischaltcode `S8-…`; damit laufen die Störungsmissionen
mit Bericht. Lehrkraft: Gruppenname „Lehrkraft“, Code **S8-YTU3** (unter „Missionen“ → Freischaltcode eingeben).

## Befund und Erkundungsmodus (`js/befund.js`)

In allen Störungsmissionen wird erst ein **Befund** an die Leitwarte gemeldet (Button „🩺 Befund“): Ursache plus zwei Belege
(Messstelle, Ist-Wert, Normalwert). Geprüft wird, ob die Messstellen die Ursache belegen bzw. andere ausschließen, ob Ist-
und Normalwert stimmen und ob die Ursache zutrifft. Vorher sind Eingriffe gesperrt (`eingriffGesperrt` in `anlage-sim.js`;
Klappen der Reserve V2 ausgenommen). Zutritt zum Verdichterraum erst nach Anmeldung, Anmeldung nur mit geprüftem,
eingeschaltetem Gaswarngerät.

- Mit abgeschlossener Begehung: zwei Befundversuche, danach Missionsbericht wie bisher.
- Ohne Begehung (**Erkundungsmodus**): ein Befundversuch, kein Bericht, keine Ursache. Scheitern (Befund nicht schlüssig,
  Anmeldung ohne geprüftes Gerät oder „Beenden“) zeigt nur: „Machen Sie sich zunächst mit der Anlage vertraut. Führen Sie
  dazu die Begehung durch.“

## Weihnachtsspiel „Weihnachtschaos im AEZ“ (`weihnachten/`)

Abgeschlossener Spielmodus für eine Unterrichtsstunde (ca. 45 Minuten), thematisch angepasste Fassung des Weihnachtsspiels
aus Klaeranlage_PLS. Erreichbar über den roten Knopf „🎄“ in der 3D-Ansicht oder direkt unter `…/3d/weihnachten/`.
Keine Wirkung auf Simulation, Stationenlernen, Missionen oder Berichte. Läuft ohne Build und ohne Internet (three.js aus `../vendor/`).

| Spiel | Dauer | Inhalt |
|-------|-------|--------|
| 🎁 Geschenke am Sortierband | 75 s | Störstofflese mit dem Sortiergreifer: Geschenke und Akkus herausholen (verpasster Akku = Brandgefahr im Shredder), Kohle meiden, Kombo ×2/×3, Kalles Messingschlüssel SW 17 als Bonus |
| 🗑️ Geschenkpapier-Lawine im Müllbunker | 90 s | Bunkerfüllstand mit Durchsatz Linie 1 und Zuschaltung Linie 2 im Sollbereich 35–59 % halten; angekündigte Anlieferwellen, Bunker voll ab 82 %, unter 9 % geht das Feuer aus |
| 🐦 Möwenalarm auf der Deponie | 60 s | Möwen mit Schneebällen von den Lebkuchen auf dem Deponieplateau fernhalten, Bonus für Trefferquote und gerettete Lebkuchen |
| 🧱 Ballenturm an der Sortieranlage | max. 90 s | Stapelspiel mit Wertstoffballen, Bonus für genaue Treffer und für mehr als 14 m (Anlieferhalle) |

Bestwert je Spiel zählt, die Summe ergibt die Gesamtpunktzahl. Spielstand im Browser (`localStorage`, eigener Schlüssel,
unabhängig vom Kläranlagen-Spiel).

**Bestenliste ohne Server:** „⬇ Ergebnis speichern“ lädt `Weihnachtsspiel_<Klasse>_<Name>.json` mit Prüfsumme herunter
(Ausweg: „Code kopieren“); die Dateien kommen in den Klassenordner. Die Lehrerseite `weihnachten/auswertung.html` liest
sie per Drag-and-drop oder Dateiauswahl ein (auch per Doppelklick von der Festplatte), zeigt Bestenliste mit Klassenfilter
und Auszeichnungen (Goldene Mülltonne, Silberner Greifer, Bronzener Ballen, je Spiel ein Preis, Fleißigste Müllwerkerelfe,
fünf Abzeichen) und startet eine Siegerehrung im Vollbild; CSV-Export. Dateien des Kläranlagen-Spiels werden hier nicht
angenommen (eigenes Dateiformat). Veränderte Dateien oder unmögliche Punktzahlen werden mit ⚠ markiert und erst nach
Freigabe gewertet; das erschwert Schummeln, verhindert es aber nicht.

| Datei | Inhalt |
|-------|--------|
| `weihnachten/index.html` | Spielseite: Anmeldung, Übersicht, Rahmen (Countdown, Punkte, Rundenende), Ton (standardmäßig aus) |
| `weihnachten/minispiele.js` | Die vier Minispiele und die Kulisse der Übersicht |
| `weihnachten/ergebnis.js` | Spiele, Abzeichen, Ergebnisdatei mit Prüfsumme, Prüfung (klassisches Skript, auch für die Lehrerseite) |
| `weihnachten/auswertung.html` | Lehrerseite: Einlesen, Bestenliste, Auszeichnungen, Siegerehrung, CSV |
