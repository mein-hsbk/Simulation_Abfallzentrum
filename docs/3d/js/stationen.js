// Begehung als Stationenlernen: acht Stationen in fester Reihenfolge entlang des Gaswegs.
// An jeder Station Aufgaben (ablesen, messen, mit Infoblatt, Datenblatt oder Betriebsanleitung beantworten);
// die nächste Station wird erst frei, wenn alle Aufgaben richtig sind. Fortschritt im Browser (localStorage)
// und als Code je Station (für den Wechsel an einen anderen Rechner). Der Abschlusscode schaltet die
// Störungsmissionen frei (ohne ihn laufen sie im Erkundungsmodus, siehe befund.js).
import { sim, logA, startSzenario } from './anlage-sim.js';
import { brunnenWerte, PG } from './gas-modell.js';
import { f0, f1 } from './instrumente.js';

const $ = (id) => document.getElementById(id);
const KEY = 'aez3d_begehung_v1';
const G = () => sim.G, V = (i) => sim.G.g[i];
const hat = (re) => sim.log.some((l) => re.test(l.text));
const bw = () => brunnenWerte(sim.G);

// Aufgabentypen: zahl (ref = Zahl oder Funktion, tol, abs = Vorzeichen egal), wahl (opt, r = Index), aktion (ok = Funktion)
export const ST = [
  { titel: 'Zugang und Sicherheit', ort: [['verdichter', 'Eingang Verdichterstation']],
    material: 'Stationsblatt 1 (Teil A)',
    inst: ['gv_eingang', 'gv_status', 'gv_lade', 'gv_ex', 'gv_plan', 'gv_gw', 'gv_lueft'],
    auf: [
      { id: 'status', typ: 'aktion', f: 'Statusanzeige der Gaswarnanlage am Eingang ansehen.', ok: () => hat(/angesehen: Status Gaswarnanlage/), h: 'Leuchtmelder links neben der Tür anklicken.' },
      { id: 'statusW', typ: 'wahl', f: 'Was zeigt die Statusanzeige, und was folgt daraus?', opt: ['Gelb – Voralarm, Betreten nur mit Atemschutz', 'Grün – Normalbetrieb, Betreten mit geprüftem Gaswarngerät und Anmeldung', 'Rot – Hauptalarm, Betreten nur zu zweit', 'Grün – Betreten ohne weitere Prüfung erlaubt'], r: 1, h: 'Stationsblatt 1, Kasten „Regeln an der Verdichterstation“.' },
      { id: 'gwg1', typ: 'aktion', f: 'Gaswarngerät Nr. 1 in der Ladestation prüfen: Sichtkontrolle und Anzeigetest.', ok: () => hat(/Gaswarngerät Nr\. 1: Anzeigetest/) && hat(/Gaswarngerät Nr\. 1: Sichtkontrolle/), h: 'Ladestation neben der Tür, beide Prüfungen durchführen.' },
      { id: 'gwg1W', typ: 'zahl', f: 'Prüfgas 50 % UEG Methan: Welchen Wert zeigt Gerät Nr. 1 an?', e: '% UEG', ref: 29, tol: 0.5, h: 'Ergebnis des Anzeigetests (Meldung bzw. Protokoll).' },
      { id: 'gwg1M', typ: 'wahl', f: 'Wie gehen Sie mit Gerät Nr. 1 um?', opt: ['Benutzen – die Abweichung ist gering', 'Benutzen und die Anzeige im Kopf verdoppeln', 'Ins Sperrfach legen und ein anderes Gerät prüfen', 'Ausschalten und ohne Gerät hineingehen'], r: 2, h: 'Stationsblatt 1, Kasten „Das Gaswarngerät richtig benutzen“.' },
      { id: 'gwg2', typ: 'aktion', f: 'Gerät Nr. 2 prüfen (Sichtkontrolle, Anzeigetest), einschalten und anlegen.', ok: () => G().gwg.nr === 2 && G().gwg.sicht && G().gwg.test === true && G().gaswarn, h: 'Erst Gerät Nr. 1 ins Sperrfach legen.' },
      { id: 'ueg', typ: 'zahl', f: 'Ab welchem Methangehalt in Luft ist das Gemisch explosionsfähig (untere Explosionsgrenze)?', e: 'Vol.-%', ref: 4.4, tol: 0, h: 'Stationsblatt 1, Abschnitt 1.1 (Gase und Grenzwerte).' },
      { id: 'alarm1', typ: 'zahl', f: 'Alarm 1 der Gaswarngeräte liegt bei 10 % UEG. Wie viel Vol.-% Methan sind das?', e: 'Vol.-%', ref: 0.44, tol: 0.01, h: '10 % der unteren Explosionsgrenze (Abschnitt 1.1).' },
      { id: 'anm', typ: 'aktion', f: 'Per Ex-Funkgerät bei der Leitwarte anmelden.', ok: () => G().angemeldet, h: 'Stationsblatt 1, Abschnitt 2 (Schritt 4). Die Leitwarte will ein geprüftes, eingeschaltetes Gerät.' },
      { id: 'zone', typ: 'wahl', f: 'Rund um die Gebläse, Flansche und Armaturen gilt Zone 1. Was bedeutet das?', opt: ['Explosionsfähige Atmosphäre ist ständig oder über lange Zeit vorhanden', 'Explosionsfähige Atmosphäre tritt im Normalbetrieb gelegentlich auf', 'Explosionsfähige Atmosphäre tritt normalerweise nicht oder nur kurz auf', 'Dort darf niemand arbeiten'], r: 1, h: 'Stationsblatt 1, Abschnitt 1.3 (Ex-Zonen).' },
      { id: 'kat', typ: 'wahl', f: 'Welche Gerätekategorie (ATEX) brauchen Geräte in Zone 1 mindestens?', opt: ['1G', '2G', '3G', 'keine'], r: 1, h: 'Stationsblatt 1, Abschnitt 1.4.' },
      { id: 'h2s', typ: 'wahl', f: 'Warum darf man sich bei Schwefelwasserstoff (H₂S) nicht auf die Nase verlassen?', opt: ['H₂S ist geruchlos', 'In höherer Konzentration lähmt H₂S den Geruchssinn – man glaubt, das Gas sei weg', 'H₂S riecht nach Methan und wird verwechselt', 'H₂S ist nur im Freien gefährlich'], r: 1, h: 'Stationsblatt 1, Abschnitt 1.1 (Merke).' },
      { id: 'gwa', typ: 'wahl', f: 'Gaswarnanlage im Raum: Was passiert bei Voralarm (10 % UEG)?', opt: ['Die Gebläse schalten sofort ab', 'Die Zwangslüftung schaltet ein, die Leitwarte bekommt eine Meldung', 'Nichts – erst bei 20 % UEG reagiert die Anlage', 'Die Fackel schaltet ab'], r: 1, h: 'Stationsblatt 1, Kasten „Gaswarnanlage, Lüftung und Freimessen“.' },
      { id: 'lw', typ: 'zahl', f: 'Grundlüftung: Wie oft wird die Raumluft je Stunde mindestens gewechselt?', e: '-fach je h', ref: 5, tol: 0, h: 'Stationsblatt 1, Kasten „Gaswarnanlage, Lüftung und Freimessen“.' },
    ] },
  { titel: 'Gasbrunnen GB 1.03', ort: [['gasbrunnen', 'Gasbrunnen GB 1.03']],
    material: 'Stationsblatt 2 (Teil A) · Querschnitt am Brunnenkopf',
    inst: ['gb_kopf'],
    auf: [
      { id: 'gbMess', typ: 'aktion', f: 'Am Messstutzen des Brunnenkopfs messen.', ok: () => hat(/^Handmessung Brunnen GB 1\.03: Unterdruck/), h: 'Brunnenkopf anklicken.' },
      { id: 'gbP', typ: 'zahl', f: 'Unterdruck am Brunnenkopf', e: 'mbar', ref: () => bw().pB, tol: 1.5, abs: true },
      { id: 'gbCH4', typ: 'zahl', f: 'Methan CH₄ im Brunnengas', e: 'Vol.-%', ref: () => bw().ch4, tol: 1.5 },
      { id: 'gbO2', typ: 'zahl', f: 'Sauerstoff O₂ im Brunnengas', e: 'Vol.-%', ref: () => bw().o2, tol: 0.3 },
      { id: 'gbQ', typ: 'zahl', f: 'Gasmenge aus dem Brunnen', e: 'm³/h', ref: () => bw().q, tol: 1 },
      { id: 'qs', typ: 'aktion', f: 'Querschnitt durch Deponie und Brunnen ansehen.', ok: () => hat(/Querschnitt Deponie angesehen/), h: 'Aktion am Brunnenkopf.' },
      { id: 'ueber', typ: 'wahl', f: 'Woran erkennt man an der Gasanalyse eine Übersaugung?', opt: ['CH₄ steigt, O₂ sinkt', 'O₂ und N₂ steigen, CH₄ sinkt', 'CO₂ steigt stark, CH₄ bleibt gleich', 'Die Gastemperatur steigt'], r: 1, h: 'Stationsblatt 2, Abschnitt 3 (Über- und Untersaugung).' },
      { id: 'unter', typ: 'wahl', f: 'Welche Folge hat eine Untersaugung?', opt: ['Luft gelangt in den Deponiekörper', 'Gas tritt unkontrolliert über die Oberfläche aus (Emissionen, Geruch, Gasmigration)', 'Das BHKW bekommt zu viel Gas', 'Der Brunnen säuft ab'], r: 1, h: 'Stationsblatt 2, Abschnitt 3.' },
      { id: 'voll', typ: 'wahl', f: 'Warum ist der obere Teil des Gasbrunnens ein Vollrohr mit Ton- oder Bentonitabdichtung?', opt: ['Damit das Kondensat abläuft', 'Damit keine Luft von der Oberfläche angesaugt wird', 'Damit der Brunnen bei Setzungen nicht abreißt', 'Damit Sickerwasser in den Brunnen läuft'], r: 1, h: 'Stationsblatt 2, Abschnitte 2.1 und 2.2.' },
      { id: 'tele', typ: 'wahl', f: 'Wozu dient das Gleitrohr (Teleskop) am Brunnenkopf?', opt: ['Es gleicht die Setzungen des Deponiekörpers aus', 'Es regelt den Unterdruck', 'Es trennt Kondensat ab', 'Es dient als Messstutzen'], r: 0, h: 'Stationsblatt 2, Abschnitt 2.2 (Tabelle).' },
    ] },
  { titel: 'Gassammelstation GS 1 und Hauptsammler', ort: [['gs1', 'Gassammelstation GS 1'], ['hauptsammler', 'Hauptsammler']],
    material: 'Stationsblatt 3 (Teil A)',
    inst: ['gs_rv', 'gv_ws'],
    auf: [
      { id: 'gsMess', typ: 'aktion', f: 'An der GS 1 am Messstutzen der Leitung 1.03 messen.', ok: () => hat(/^Handmessung GS 1 Leitung 1\.03: Unterdruck/), h: 'Regelarmatur der Leitung 1.03 anklicken.' },
      { id: 'gsP', typ: 'zahl', f: 'Unterdruck an der Sammelstation', e: 'mbar', ref: () => bw().pGs, tol: 1.5, abs: true },
      { id: 'gsV', typ: 'zahl', f: 'Stellung der Regelarmatur', e: '% offen', ref: () => G().br.ventil, tol: 2 },
      { id: 'gsDp', typ: 'zahl', f: 'Druckverlust zwischen Sammelstation und Brunnenkopf (berechnen)', e: 'mbar', ref: () => bw().pGs - bw().pB, tol: 2, abs: true },
      { id: 'gsZw', typ: 'wahl', f: 'Warum hat jeder Brunnen eine eigene Leitung zur Sammelstation?', opt: ['Damit die Leitungen dünner sein können', 'Nur so lässt sich jeder Brunnen einzeln messen und einregeln (gegen Über- und Untersaugung)', 'Damit das Kondensat getrennt abläuft', 'Weil die Brunnen unterschiedlich tief sind'], r: 1, h: 'Stationsblatt 3, Abschnitt 1.' },
      { id: 'hsGef', typ: 'aktion', f: 'Zum Hauptsammler gehen und das Gefälle prüfen.', ok: () => hat(/Hauptsammler Gefälle geprüft/), h: 'Schnellsprung „Hauptsammler“ oben im Panel.' },
      { id: 'hsGefW', typ: 'zahl', f: 'Gemessenes Gefälle des Hauptsammlers zur Station', e: '%', ref: 3, tol: 0.1 },
      { id: 'hsMin', typ: 'zahl', f: 'Welches Gefälle sollen Gasleitungen als Richtwert mindestens haben?', e: '%', ref: 2, tol: 0, h: 'Stationsblatt 3, Kasten „Gefälle – Regeln für die Praxis“.' },
      { id: 'hsWarum', typ: 'wahl', f: 'Warum muss der Hauptsammler Gefälle zur Station haben?', opt: ['Damit das Gas schneller strömt', 'Damit Kondensat zum Abscheider abläuft und sich kein Wassersack bildet', 'Damit Regenwasser ablaufen kann', 'Wegen der Wärmedehnung'], r: 1, h: 'Stationsblatt 3, Abschnitt 1.1.' },
      { id: 'ws30', typ: 'zahl', f: 'Ein Wassersack ist 30 cm hoch. Wie viel Unterdruck „verbraucht“ er etwa?', e: 'mbar', ref: 30, tol: 1, h: 'Stationsblatt 3, Faustregel in Abschnitt 2.2.' },
      { id: 'wsErk', typ: 'wahl', f: 'Woran erkennt man einen Wassersack im Betrieb?', opt: ['Der Unterdruck schwankt regelmäßig, die Leitung gluckert', 'Der Methangehalt steigt dauerhaft', 'Die Fackel geht aus', 'Der Unterdruck ist an allen Brunnen gleich hoch'], r: 0, h: 'Stationsblatt 3, „So erkennt man Wassersäcke im Betrieb“.' },
    ] },
  { titel: 'Saugseite: vom Saugsammler bis vor V1', ort: [['kondensat', 'Kondensatabscheider']],
    material: 'Stationsblatt 4 (Teil A) · Aufstellungsplan',
    inst: ['gv_pi801', 'gv_k1', 'gv_pdi', 'gv_hs0', 'gv_pis0'],
    auf: [
      { id: 'pi801', typ: 'zahl', f: 'PI 801: Unterdruck am Saugsammler', e: 'mbar', ref: () => G().pn, tol: 2, abs: true },
      { id: 'k1', typ: 'wahl', f: 'Kondensatabscheider K1: Was zeigt das Schauglas?', opt: ['Stand über MAX, Gurgeln im Abscheider', 'Stand normal, Sperrwasser im Siphon, Ablauf tropft', 'Abscheider leer, Luft blubbert ein', 'Kondensat schäumt'], r: 1 },
      { id: 'pdi', typ: 'zahl', f: 'PDI 803: Differenzdruck an der Flammendurchschlagsicherung', e: 'mbar', ref: () => G().pdi, tol: 0.8 },
      { id: 'hs811', typ: 'zahl', f: 'Stellung der Saugklappe HV 811', e: '% offen', ref: () => V(0).hs, tol: 2 },
      { id: 'pi811', typ: 'zahl', f: 'PI 811: Unterdruck direkt vor V1', e: 'mbar', ref: () => V(0).pin, tol: 3, abs: true },
      { id: 'dpS', typ: 'zahl', f: 'Druckverlust zwischen PI 801 und PI 811 (berechnen)', e: 'mbar', ref: () => V(0).pin - G().pn, tol: 2, abs: true },
      { id: 'abs801', typ: 'zahl', f: 'Wie groß ist der absolute Druck des Gases an PI 801? (Luftdruck 1013 mbar)', e: 'mbar', ref: () => 1013 - Math.abs(G().pn), tol: 2, h: 'Stationsblatt 4, Abschnitt 1 („So rechnen Sie um“).' },
      { id: 'k1ab', typ: 'wahl', f: 'Warum darf K1 nicht bei laufender Absaugung abgelassen werden?', opt: ['Das Kondensat ist heiß', 'K1 steht unter Unterdruck – Luft würde in den Gasweg gesaugt', 'Der Füllstand würde falsch angezeigt', 'Das Kondensat darf nie abgelassen werden'], r: 1, h: 'Stationsblatt 4, Abschnitt 3 (Tabelle).' },
      { id: 'fds', typ: 'wahl', f: 'Wozu dient die Flammendurchschlagsicherung?', opt: ['Sie trennt Kondensat ab', 'Sie verhindert, dass eine Flamme durch die Rohrleitung ins Gasnetz zurückläuft', 'Sie misst die Gasmenge', 'Sie kühlt das Gas vor dem Gebläse'], r: 1, h: 'Stationsblatt 4, Abschnitt 3 (Tabelle).' },
      { id: 'sip', typ: 'zahl', f: 'Bei −40 mbar Unterdruck: Wie hoch wird das Wasser im Tauchrohr des Siphons angesaugt?', e: 'cm', ref: 40, tol: 1, h: 'Stationsblatt 4, Abschnitt 4 (So funktioniert der Siphon).' },
      { id: 'wasser', typ: 'wahl', f: 'Warum ist Wasser für das Drehkolbengebläse besonders schädlich?', opt: ['Es kühlt das Gebläse zu stark', 'Wasser lässt sich nicht verdichten und passt nicht durch die engen Spalte', 'Es verdünnt das Öl im Förderraum', 'Es erhöht den Methangehalt'], r: 1, h: 'Stationsblatt 4, Abschnitt 5.' },
    ] },
  { titel: 'Gasgebläse V1', ort: [['verdichterInnen', 'Gasgebläse V1/V2']],
    material: 'Stationsblatt 5 (Teil A) · Datenblatt DKG 300 Ex',
    inst: ['gv_v0', 'gv_typ0', 'gv_oel0', 'gv_rs0', 'gv_mot0', 'gv_pid0', 'gv_ti0', 'gv_rk0', 'gv_hd0', 'gv_ent0', 'gv_sk0'],
    auf: [
      { id: 'typN', typ: 'zahl', f: 'Typenschild des Motors (nicht des Gebläses): Bemessungsdrehzahl bei 50 Hz', e: '1/min', ref: 2915, tol: 0, h: 'Am Gasgebläse hängen zwei Schilder. Die 3.600 1/min auf dem Gebläse-Typenschild gelten für die Gebläsewelle – Motordrehzahl × Riemenübersetzung (2.915 × 1,235 ≈ 3.600). Gefragt ist das Motorschild.' },
      { id: 'fu', typ: 'zahl', f: 'Aktuelle Frequenz des Frequenzumrichters von V1 (Vor-Ort-Steuerstelle)', e: 'Hz', ref: () => V(0).f, tol: 1 },
      { id: 'tacho', typ: 'aktion', f: 'Drehzahl der Gebläsewelle mit dem Handtachometer messen.', ok: () => hat(/^V1 Drehzahl Gebläsewelle/), h: 'Gebläsestufe V1 anklicken.' },
      { id: 'nb', typ: 'zahl', f: 'Gemessene Drehzahl der Gebläsewelle', e: '1/min', ref: () => V(0).nb, tol: 60 },
      { id: 'nb55', typ: 'zahl', f: 'Welche Drehzahl der Gebläsewelle ist bei 55 Hz zu erwarten? (Motordrehzahl bei 55 Hz × Übersetzung 1,235)', e: '1/min', ref: PG.N_MOT * 55 / 50 * PG.I_RIEMEN, tol: 30, h: 'Stationsblatt 5, Abschnitt 2 (Drehzahl, Übersetzung und Volumenstrom).' },
      { id: 'hd812', typ: 'zahl', f: 'Stellung der Druckklappe HV 812', e: '% offen', ref: () => V(0).hd, tol: 2 },
      { id: 'pi812', typ: 'zahl', f: 'PI 812: Druck nach V1', e: 'mbar', ref: () => V(0).pout, tol: 6 },
      { id: 'dpV', typ: 'zahl', f: 'Druckerhöhung von V1 aus PI 811 und PI 812 (berechnen)', e: 'mbar', ref: () => V(0).pout + V(0).pin, tol: 8 },
      { id: 'ti812', typ: 'zahl', f: 'TI 812: Druckgastemperatur', e: '°C', ref: () => V(0).td, tol: 3 },
      { id: 'tl', typ: 'zahl', f: 'Lagertemperatur der Gebläsestufe (messen)', e: '°C', ref: () => V(0).tl, tol: 3 },
      { id: 'schw', typ: 'zahl', f: 'Schwingschnelle der Gebläsestufe (messen)', e: 'mm/s', ref: () => V(0).v, tol: 0.4 },
      { id: 'oel', typ: 'zahl', f: 'Ölstand im Schauglas laut Sichtprüfung', e: '%', ref: () => V(0).oel, tol: 3, h: 'Sichtprüfung an der Gebläsestufe.' },
      { id: 'qn', typ: 'wahl', f: 'Wovon hängt der Volumenstrom eines Drehkolbengebläses fast nur ab?', opt: ['Vom Gegendruck', 'Von der Drehzahl', 'Von der Gaszusammensetzung', 'Von der Gastemperatur'], r: 1, h: 'Stationsblatt 5, Abschnitte 1 (Stärken) und 2.' },
      { id: 'gruppe', typ: 'wahl', f: 'V1 erhöht den Druck um gut 120 mbar. Zu welcher Maschinengruppe gehört V1 damit?', opt: ['Ventilator (bis ca. 100 mbar)', 'Gebläse (ca. 0,1 bis 2 bar)', 'Verdichter (über 2 bar)', 'Pumpe'], r: 1, h: 'Stationsblatt 5, Abschnitt 3 (Tabelle).' },
      { id: 'ex', typ: 'wahl', f: 'Passen Gebläse (II 2G … IIB T3) und Motor (II 2G … IIB T4) zum Ex-Zonenplan?', opt: ['Nein – gefordert ist IIA, IIB ist etwas anderes', 'Ja – 2G passt zu Zone 1, IIB deckt IIA ab, T3 und T4 erfüllen „mindestens T3“', 'Nein – der Motor müsste T3 haben', 'Nur das Gebläse passt'], r: 1, h: 'Stationsblatt 5, Abschnitt 4 und Kasten „Die wichtigste Regel beim Ersatzteil“.' },
    ] },
  { titel: 'Steuerung und Schaltanlage', ort: [['schaltanlage', 'Schaltanlage']],
    material: 'Stationsblatt 6 (Teil A)',
    inst: ['gv_st'],
    auf: [
      { id: 'soll', typ: 'zahl', f: 'Sollwert des Unterdrucks PIC 801', e: 'mbar', ref: PG.SOLL, tol: 0, abs: true },
      { id: 'wahl', typ: 'wahl', f: 'Wie stehen die Wahlschalter, und wer regelt?', opt: ['V1 HAND, V2 AUTO – V2 regelt', 'Beide AUTO – V1 führt und regelt, V2 ist Reserve', 'Beide HAND – keine Regelung', 'V1 AUTO, V2 0 – keine Reserve'], r: 1 },
      { id: 'amp', typ: 'zahl', f: 'Motorstrom V1', e: 'A', ref: () => V(0).amp, tol: 0.6 },
      { id: 'inenn', typ: 'zahl', f: 'Bemessungsstrom laut Typenschild des Motors', e: 'A', ref: PG.I_NENN, tol: 0.05, h: 'Typenschild am Motor V1 (Station 5).' },
      { id: 'ms', typ: 'zahl', f: 'Einstellwert des Motorschutzschalters V1', e: 'A', ref: () => V(0).ms, tol: 0.05 },
      { id: 'msOk', typ: 'wahl', f: 'Ist der Einstellwert richtig?', opt: ['Nein – er muss halb so groß sein wie der Bemessungsstrom', 'Ja – Einstellwert = Bemessungsstrom laut Typenschild', 'Nein – er muss dem aktuellen Motorstrom entsprechen', 'Das ist egal, der Kaltleiter schützt'], r: 1, h: 'Stationsblatt 6, Abschnitt 1 (Motorschutzschalter).' },
      { id: 'res', typ: 'wahl', f: 'Was macht die Steuerung, wenn V1 in Störung geht?', opt: ['Die Absaugung steht, bis jemand V2 startet', 'V2 startet automatisch und übernimmt die Regelung', 'V1 startet nach 5 Minuten neu', 'Das BHKW übernimmt die Absaugung'], r: 1, h: 'Stationsblatt 6, Abschnitt 2.' },
      { id: 'hand', typ: 'wahl', f: 'Was passiert, wenn ein Gebläse auf HAND steht?', opt: ['Es regelt den Unterdruck besonders genau', 'Es läuft mit fester Frequenz 45 Hz ohne Regelung', 'Es ist freigeschaltet', 'Es läuft nur, wenn die Reserve ausfällt'], r: 1, h: 'Stationsblatt 6, Abschnitt 1 (Wahlschalter).' },
      { id: 'rep', typ: 'wahl', f: 'Wofür ist der Reparaturschalter da?', opt: ['Zum normalen Ein- und Ausschalten im Betrieb', 'Zum Freischalten bei Arbeiten am Aggregat; er wird mit einem Vorhängeschloss gesichert', 'Zum Quittieren von Störungen', 'Zum Umschalten auf die Reserve'], r: 1, h: 'Stationsblatt 6, Abschnitt 1.' },
      { id: 'regeln', typ: 'wahl', f: 'Welche Funktion der Station ist eine Regelung (nicht nur eine Steuerung)?', opt: ['Förderstopp bei mehr als 6 Vol.-% O₂', 'Die FU-Frequenz wird so verändert, dass PI 801 beim Sollwert bleibt', 'V2 startet bei Störung von V1', 'Die Zwangslüftung startet bei Voralarm'], r: 1, h: 'Stationsblatt 6, Kasten „Steuern oder Regeln?“.' },
    ] },
  { titel: 'Reserve V2 und sicheres Freischalten', ort: [['verdichterInnen', 'Gasgebläse V1/V2']],
    material: 'Stationsblatt 7 (Teil A)',
    inst: ['gv_v1', 'gv_typ1', 'gv_oel1', 'gv_rs1', 'gv_mot1', 'gv_pis1', 'gv_pid1', 'gv_ti1', 'gv_rk1', 'gv_hs1', 'gv_hd1', 'gv_ent1', 'gv_sk1'],
    auf: [
      { id: 'hs821', typ: 'zahl', f: 'Stellung der Saugklappe HV 821 von V2', e: '% offen', ref: () => V(1).hs, tol: 2 },
      { id: 'hd822', typ: 'zahl', f: 'Stellung der Druckklappe HV 822 von V2', e: '% offen', ref: () => V(1).hd, tol: 2 },
      { id: 'resW', typ: 'wahl', f: 'Warum prüft man die Klappen der Reserve vor dem Umschalten?', opt: ['Wegen des Ölstands', 'Nach Wartungen kann eine Klappe zu sein – V2 liefe gegen das Sicherheitsventil und würde heiß', 'Damit V2 leiser läuft', 'Das ist nicht nötig, V2 prüft sich selbst'], r: 1, h: 'Stationsblatt 7, Abschnitt 1, Schritt 1.' },
      { id: 'um', typ: 'aktion', f: 'V1 am Wahlschalter auf 0 stellen – V2 übernimmt.', ok: () => V(0).wahl === '0' && V(1).run, h: 'Vor-Ort-Steuerstelle =+SK V1; Stationsblatt 7, Abschnitt 1, Schritt 2.' },
      { id: 'frei', typ: 'aktion', f: 'V1 freischalten: Reparaturschalter 0, Vorhängeschloss, Einschaltversuch.', ok: () => !V(0).rep && V(0).schloss && hat(/V1 Einschaltversuch \(Wahlschalter HAND\): Antrieb läuft nicht an/), h: 'Stationsblatt 7, Abschnitt 1, Schritte 3 und 4.' },
      { id: 'rie', typ: 'aktion', f: 'Riemenschutz abnehmen und die Riemen begutachten.', ok: () => hat(/^V1 Riementrieb begutachtet/), h: 'Riementrieb V1.' },
      { id: 'eind', typ: 'zahl', f: 'Eindrücktiefe der Keilriemen', e: 'mm', ref: 12, tol: 0.5 },
      { id: 'eindOk', typ: 'wahl', f: 'Liegt die Eindrücktiefe im Sollbereich?', opt: ['Nein, Soll 0 bis 5 mm', 'Ja, Soll 10 bis 15 mm', 'Nein, Soll 20 bis 30 mm', 'Ja, jeder Wert unter 30 mm ist in Ordnung'], r: 1, h: 'Stationsblatt 7, Abschnitt 3.' },
      { id: 'klapp', typ: 'wahl', f: 'In welcher Reihenfolge werden die Klappen beim Außerbetriebnehmen geschlossen?', opt: ['Erst Saugklappe, dann Druckklappe', 'Erst Druckklappe, dann Saugklappe', 'Beide gleichzeitig', 'Gar nicht – das Entspannungsventil reicht'], r: 1, h: 'Stationsblatt 7, Abschnitt 1, Schritt 5.' },
      { id: 'satz', typ: 'wahl', f: 'Ein Keilriemen von dreien ist eingerissen. Was ist richtig?', opt: ['Nur den eingerissenen Riemen ersetzen', 'Den ganzen Satz durch elektrisch leitfähige Riemen ersetzen', 'Einen Standardriemen einsetzen, der Rest bleibt', 'Mit zwei Riemen weiterfahren'], r: 1, h: 'Stationsblatt 7, Abschnitt 3.' },
      { id: 'iso', typ: 'aktion', f: 'Isolationswiderstand des Motors V1 messen.', ok: () => hat(/^V1 Isolationswiderstand/), h: 'Motor V1 – nur freigeschaltet und gesichert (Stationsblatt 7, Abschnitt 3).' },
      { id: 'isoW', typ: 'zahl', f: 'Gemessener Isolationswiderstand', e: 'MΩ', ref: () => V(0).iso, tol: 1 },
      { id: 'wieder', typ: 'aktion', f: 'V1 wieder in Betrieb nehmen (Betriebsanleitung 7.2): Riemenschutz an, Schloss ab, Reparaturschalter EIN, Wahlschalter AUTO.', ok: () => V(0).wahl === 'auto' && V(0).rep && !V(0).schloss && !V(0).schutzAb, h: 'Stationsblatt 7, Abschnitt 2.' },
    ] },
  { titel: 'Gasanalyse und Verwertung', ort: [['verdichter', 'Eingang (Gasanalyse innen)'], ['fackel', 'Fackel / BHKW']],
    material: 'Stationsblatt 8 (Teil A) · Leitwarte',
    inst: ['gv_ga', 'gv_fk', 'gv_bh'],
    auf: [
      { id: 'ch4', typ: 'zahl', f: 'Gasanalyse QI 801: Methan', e: 'Vol.-%', ref: () => G().ch4, tol: 1 },
      { id: 'o2', typ: 'zahl', f: 'Gasanalyse QI 802: Sauerstoff', e: 'Vol.-%', ref: () => G().o2, tol: 0.3 },
      { id: 'o2ab', typ: 'zahl', f: 'Ab welchem O₂-Gehalt wird die Gasförderung abgeschaltet?', e: 'Vol.-%', ref: 6, tol: 0, h: 'Stationsblatt 8, Abschnitt 1 (Gasanalyse).' },
      { id: 'fi801', typ: 'zahl', f: 'FI 801: Gasmenge (Leitwarte)', e: 'Nm³/h', ref: () => G().q, tol: 8 },
      { id: 'pel', typ: 'zahl', f: 'BHKW G 901: elektrische Leistung', e: 'kW', ref: () => G().pel, tol: 10 },
      { id: 'qf', typ: 'zahl', f: 'Fackel F 902: Gasmenge', e: 'Nm³/h', ref: () => G().qFackel, tol: 8 },
      { id: 'bhO2', typ: 'zahl', f: 'Bis zu welchem O₂-Gehalt darf das BHKW starten?', e: 'Vol.-%', ref: 2.5, tol: 0, h: 'Stationsblatt 8, Abschnitt 1 (BHKW).' },
      { id: 'fk', typ: 'wahl', f: 'Wozu dient die Fackel?', opt: ['Sie heizt das BHKW vor', 'Sie verbrennt das Gas, das das BHKW nicht abnehmen kann', 'Sie zeigt an, dass die Anlage läuft', 'Sie trocknet das Gas'], r: 1, h: 'Stationsblatt 8, Abschnitt 1 (Fackel).' },
      { id: 'o2gef', typ: 'wahl', f: 'Warum ist Sauerstoff im Deponiegas gefährlich?', opt: ['Er macht das Gas giftig', 'Mit Methan kann ein zündfähiges Gemisch entstehen', 'Er greift das Öl im Gebläse an', 'Er senkt den Unterdruck'], r: 1, h: 'Stationsblatt 8, Abschnitt 2 (Tabelle).' },
      { id: 'h2sK', typ: 'wahl', f: 'Welchen Schaden richtet Schwefelwasserstoff (H₂S) an der Anlage an?', opt: ['Er verstopft den Flammenfilter mit Staub', 'Mit Wasser und Sauerstoff bildet er Säuren und Ablagerungen: Korrosion', 'Er verdünnt das Getriebeöl', 'Gar keinen, er ist nur für Menschen gefährlich'], r: 1, h: 'Stationsblatt 8, Abschnitt 2 (Tabelle).' },
    ] },
];

// Orte der Schnellsprünge → erste Station, an der sie vorkommen
const WALK_ST = {}; ST.forEach((s, n) => s.ort.forEach(([k]) => { if (WALK_ST[k] == null) WALK_ST[k] = n; }));
const INST_ST = {}; ST.forEach((s, n) => s.inst.forEach((id) => { INST_ST[id] = n; }));

// ---------------------------------------------------------------- Fortschritt und Codes
const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function stationsCode(name, n) {
  let h = 2166136261; for (const c of `${norm(name)}|${n}|aez-gv-begehung`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let s = ''; for (let k = 0; k < 4; k++) { s += ALPH[h % 32]; h = Math.floor(h / 32); }
  return `S${n}-${s}`;
}
/** Code prüfen: liefert die Zahl abgeschlossener Stationen (1–8) oder 0 */
export function codePruefen(name, code) {
  const c = String(code || '').trim().toUpperCase().replace(/\s/g, ''), m = /^S(\d)-?([A-Z0-9]{4})$/.exec(c);
  if (!m || !norm(name)) return 0;
  const n = +m[1]; return n >= 1 && n <= ST.length && stationsCode(name, n) === `S${n}-${m[2]}` ? n : 0;
}
export function laden() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } }
function speichern(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* privat */ } }
export function begehungFertig() { const s = laden(); return !!(s && s.st >= ST.length); }
export function freischalten(name, n) {
  const alt = laden(), s = alt && norm(alt.name) === norm(name) ? alt : { name: String(name).trim(), st: 0, antw: {}, fehl: {} };
  s.st = Math.max(s.st, n); speichern(s); return s;
}

const zahl = (t) => { const v = parseFloat(String(t).trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return isFinite(v) ? v : null; };
const fmt = (v) => (Math.abs(v) >= 100 ? f0(v) : f1(v));

// ---------------------------------------------------------------- Oberfläche
export function initStationen({ ui, walk }) {
  let S = laden(), offen = true;
  const box = document.createElement('div'); box.id = 'stPanel'; document.body.appendChild(box);
  const start = document.createElement('div'); start.className = 'ov'; start.id = 'stStart'; document.body.appendChild(start); ui.overlays.push('stStart');

  // Schnellsprünge zu späteren Stationen sperren
  const orig = $('walkSt').onclick;
  $('walkSt').onclick = (e) => {
    const k = e.target.dataset && e.target.dataset.k;
    if (sim.modus === 'begehung' && k && WALK_ST[k] != null && WALK_ST[k] > S.st) { ui.toast(sperrText()); return; }
    orig(e);
  };
  const sperrText = () => `Gehen Sie erst zu Station ${S.st + 1} („${ST[S.st].titel}“) und bearbeiten Sie die Aufgaben dort.`;

  function zugang(id) {
    if (sim.modus !== 'begehung' || !S || S.st >= ST.length) return null;
    const n = INST_ST[id]; return n != null && n > S.st ? sperrText() : null;
  }

  function startDialog() {
    S = laden();
    const weiter = S && S.name ? `<p>Gespeicherter Stand: <b>${esc(S.name)}</b> – ${S.st >= ST.length ? 'Begehung abgeschlossen' : `weiter mit Station ${S.st + 1} von ${ST.length}`}.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn on" id="stWeiter">${S.st >= ST.length ? 'Ergebnis ansehen' : 'Weiter'}</button><button class="btn" id="stNeu">Neue Gruppe beginnen</button></div><hr>` : '';
    start.innerHTML = `<div class="card"><div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1"><h2>Begehung der Gasverdichterstation</h2>
      <div class="sub">Stationenlernen: ${ST.length} Stationen in fester Reihenfolge entlang des Gaswegs. An jeder Station Werte ablesen, messen und mit Infoblatt, Datenblatt oder Betriebsanleitung beantworten. Die nächste Station wird frei, wenn alle Aufgaben richtig sind.</div></div><button class="btn" id="stX" aria-label="Schließen">×</button></div>
      ${weiter}
      <label for="stName">Gruppe (Namen)</label><input id="stName" autocomplete="off" placeholder="z. B. Gruppe 3: Ali, Lena, Tim" value="${S && !weiter ? esc(S.name) : ''}">
      <label for="stCode">Code der letzten abgeschlossenen Station (nur beim Wechsel an einen anderen Rechner)</label><input id="stCode" autocomplete="off" placeholder="z. B. S3-K7QF">
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn on" id="stLos">Begehung starten</button></div></div>`;
    start.style.display = 'flex';
    $('stX').onclick = () => { start.style.display = 'none'; };
    if (weiter) { $('stWeiter').onclick = () => { start.style.display = 'none'; los(); }; $('stNeu').onclick = () => { $('stName').focus(); ui.toast('Namen der neuen Gruppe eingeben und „Begehung starten“.'); }; }
    $('stLos').onclick = () => {
      const name = $('stName').value.trim(), code = $('stCode').value.trim();
      if (!name) return ui.toast('Bitte den Gruppennamen eingeben.');
      if (code) { const n = codePruefen(name, code); if (!n) return ui.toast('Der Code passt nicht zu diesem Gruppennamen. Namen genau so schreiben wie beim ersten Mal.'); S = freischalten(name, n); }
      else { S = { name, st: 0, antw: {}, fehl: {} }; speichern(S); }
      start.style.display = 'none'; los();
    };
  }

  function los() {
    sim.modus = 'begehung';
    startSzenario({ gas: null, gasOpt: { gwgDefekt: true }, speed: 5, titel: `Begehung (Stationenlernen) · ${S.name}` });
    sim.modus = 'begehung';
    if (S.st >= 1) { const g = G(); Object.assign(g.gwg, { nr: 2, sicht: true, test: true, aussortiert: true }); g.gaswarn = true; g.angemeldet = true; logA('Fortsetzung: Gaswarngerät Nr. 2 geprüft und angelegt, bei der Leitwarte angemeldet (Station 1 bereits abgeschlossen)', 'sys'); }
    logA(`Begehung ${S.name}: Station ${Math.min(S.st + 1, ST.length)} von ${ST.length}`, 'sys');
    document.body.classList.add('mission'); $('misBar').style.display = 'flex'; $('misName').textContent = 'Begehung';
    $('bBefund').style.display = 'none'; $('misTime').textContent = '';
    offen = true; render();
    walk.enter(S.st < ST.length ? ST[S.st].ort[0][0] : 'verdichter');
  }

  function ende() {
    if (sim.modus !== 'begehung') return;
    sim.modus = 'frei'; box.style.display = 'none'; $('misBar').style.display = 'none'; document.body.classList.remove('mission');
    ui.toast(S && S.st < ST.length ? `Begehung unterbrochen – der Stand ist gespeichert (weiter mit Station ${S.st + 1}).` : 'Begehung beendet.');
  }

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function render() {
    box.style.display = 'block';
    if (S.st >= ST.length) return renderFertig();
    const st = ST[S.st], n = S.st;
    box.innerHTML = `<div class="stH"><b>Station ${n + 1}/${ST.length} · ${st.titel}</b><button class="btn" id="stMin" title="Ein- und ausklappen">${offen ? '–' : '+'}</button></div>
      <div class="stBody" style="display:${offen ? '' : 'none'}">
      <div class="stOrt">${st.ort.map(([k, t]) => `<button class="btn" data-go="${k}">📍 ${t}</button>`).join('')}</div>
      <div class="stMat">📘 ${st.material}</div>
      <ol class="stAuf">${st.auf.map((a) => aufgabe(a)).join('')}</ol>
      <div class="stBtns"><button class="btn on" id="stPruef">Antworten prüfen</button><span class="stFort">${fortschritt()}</span></div>
      <div id="stMsg"></div></div>`;
    $('stMin').onclick = () => { offen = !offen; render(); };
    box.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => walk.enter(b.dataset.go); });
    box.querySelectorAll('[data-a]').forEach((el) => {
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, () => { (S.antw[el.dataset.a] = S.antw[el.dataset.a] || {}).w = el.value; S.antw[el.dataset.a].ok = null; speichern(S); });
    });
    $('stPruef').onclick = pruefen;
    aktionen();
  }
  const fortschritt = () => { const st = ST[S.st], ok = st.auf.filter((a) => S.antw[a.id] && S.antw[a.id].ok).length; return `${ok} von ${st.auf.length} richtig`; };

  function aufgabe(a) {
    const r = S.antw[a.id] || {}, cls = r.ok === true ? 'ok' : r.ok === false ? 'no' : '', hilfe = (S.fehl[a.id] || 0) >= 2 && a.h && r.ok !== true ? `<div class="stHilfe">💡 ${a.h}</div>` : '';
    if (a.typ === 'aktion') return `<li class="${cls}" data-akt="${a.id}"><span class="stChk">${r.erledigt || a.ok() ? '✓' : '☐'}</span> ${a.f}${hilfe}</li>`;
    if (a.typ === 'wahl') return `<li class="${cls}">${a.f}<select data-a="${a.id}"><option value="">– auswählen –</option>${a.opt.map((o, k) => `<option value="${k}"${String(r.w) === String(k) ? ' selected' : ''}>${o}</option>`).join('')}</select>${hilfe}</li>`;
    return `<li class="${cls}">${a.f}<span class="stIn"><input data-a="${a.id}" inputmode="decimal" autocomplete="off" value="${r.w != null ? esc(r.w) : ''}"> ${a.e || ''}</span>${hilfe}</li>`;
  }
  // Status der Handlungsaufgaben live nachführen (ohne die Eingabefelder neu aufzubauen)
  function aktionen() {
    if (sim.modus !== 'begehung' || S.st >= ST.length) return;
    let neu = false;
    for (const a of ST[S.st].auf) if (a.typ === 'aktion') {
      const r = (S.antw[a.id] = S.antw[a.id] || {});
      if (!r.erledigt && a.ok()) { r.erledigt = true; neu = true; }          // einmal erledigt bleibt erledigt (z. B. V1 wieder in Betrieb)
      const li = box.querySelector(`[data-akt="${a.id}"] .stChk`); if (li) li.textContent = r.erledigt ? '✓' : '☐';
    }
    if (neu) speichern(S);
  }
  sim.listeners.add(aktionen); setInterval(aktionen, 1000);

  function pruefen() {
    const st = ST[S.st]; let alle = true;
    for (const a of st.auf) {
      const r = (S.antw[a.id] = S.antw[a.id] || {});
      let ok;
      if (a.typ === 'aktion') { ok = !!(r.erledigt || a.ok()); r.w = ok ? 'erledigt' : ''; }
      else if (a.typ === 'wahl') ok = r.w !== '' && r.w != null && +r.w === a.r;
      else {
        const v = zahl(r.w ?? ''), ref = typeof a.ref === 'function' ? a.ref() : a.ref;
        ok = v != null && Math.abs((a.abs ? Math.abs(v) : v) - (a.abs ? Math.abs(ref) : ref)) <= a.tol + 1e-9;
        if (ok) r.ref = ref;
      }
      if (!ok) S.fehl[a.id] = (S.fehl[a.id] || 0) + (r.w || a.typ === 'aktion' ? 1 : 0);
      r.ok = ok; if (!ok) alle = false;
    }
    speichern(S);
    if (!alle) { render(); $('stMsg').innerHTML = '<div class="stNo">Noch nicht alles richtig. Rot markierte Aufgaben prüfen – nach zwei Fehlversuchen erscheint ein Tipp.</div>'; return; }
    const n = S.st + 1, code = stationsCode(S.name, n);
    logA(`Begehung: Station ${n} „${st.titel}“ abgeschlossen (Code ${code})`, 'meldung');
    S.st = n; speichern(S);
    if (n >= ST.length) { render(); return; }
    box.innerHTML = `<div class="stH"><b>Station ${n} abgeschlossen ✓</b></div><div class="stBody">
      <p>Code dieser Station: <b class="stCode">${code}</b><br><span class="stKlein">Notieren – damit geht es an einem anderen Rechner weiter.</span></p>
      <p>Nächste Station: <b>${ST[n].titel}</b></p>
      <div class="stBtns"><button class="btn on" id="stNext">Weiter zu Station ${n + 1}</button></div></div>`;
    $('stNext').onclick = () => { render(); walk.enter(ST[n].ort[0][0]); };
  }

  function renderFertig() {
    const code = stationsCode(S.name, ST.length);
    box.innerHTML = `<div class="stH"><b>Begehung abgeschlossen ✓</b><button class="btn" id="stMin">${offen ? '–' : '+'}</button></div>
      <div class="stBody" style="display:${offen ? '' : 'none'}"><p>Gruppe <b>${esc(S.name)}</b> hat alle ${ST.length} Stationen bearbeitet.</p>
      <p>Freischaltcode für die Missionen: <b class="stCode">${code}</b><br><span class="stKlein">Auf diesem Rechner sind die Missionen jetzt freigeschaltet. An einem anderen Rechner: Gruppenname und Code unter „Missionen“ eingeben.</span></p>
      <div class="stBtns"><button class="btn on" id="stPDF">⬇ Begehungsprotokoll als PDF</button><button class="btn" id="stMis">🎯 Zu den Missionen</button></div></div>`;
    $('stMin').onclick = () => { offen = !offen; render(); };
    $('stPDF').onclick = protokollPDF;
    $('stMis').onclick = () => { ende(); $('bMis').click(); };
  }

  // ---------------------------------------------------------------- Begehungsprotokoll (PDF)
  let jsLaden;
  const ladeJsPDF = () => (jsLaden = jsLaden || new Promise((ok, fail) => {
    if (window.jspdf) return ok(window.jspdf);
    const s = document.createElement('script'); s.src = new URL('../vendor/jspdf.umd.min.js', import.meta.url).href;
    s.onload = () => ok(window.jspdf); s.onerror = () => fail(new Error('jsPDF konnte nicht geladen werden')); document.head.appendChild(s);
  }));
  async function protokollPDF() {
    const b = $('stPDF'); b.disabled = true; b.textContent = 'PDF wird erstellt …';
    try {
      const { jsPDF } = await ladeJsPDF(), d = new jsPDF({ unit: 'mm', format: 'a4' });
      const rein = (t) => String(t).replace(/₂/g, '2').replace(/₄/g, '4').replace(/−/g, '-').replace(/[„“]/g, '"').replace(/Ω/g, 'Ohm').replace(/…/g, '...');
      let y = 18;
      const neu = (h) => { if (y + h > 285) { d.addPage(); y = 18; } };
      d.setFont('helvetica', 'bold'); d.setFontSize(15); d.text('Begehungsprotokoll Gasverdichterstation', 15, y); y += 7;
      d.setFont('helvetica', 'normal'); d.setFontSize(10); d.text(rein(`Gruppe: ${S.name} · ${new Date().toLocaleDateString('de-DE')} · Freischaltcode ${stationsCode(S.name, ST.length)}`), 15, y); y += 8;
      ST.forEach((st, n) => {
        neu(14); d.setFont('helvetica', 'bold'); d.setFontSize(11.5); d.text(rein(`Station ${n + 1}: ${st.titel}`), 15, y); y += 5;
        d.setFont('helvetica', 'italic'); d.setFontSize(8.5); d.text(rein(`Material: ${st.material}`), 15, y); y += 5;
        d.setFont('helvetica', 'normal'); d.setFontSize(9.5);
        for (const a of st.auf) {
          const r = S.antw[a.id] || {};
          const ant = a.typ === 'aktion' ? (r.ok ? 'erledigt' : '–') : a.typ === 'wahl' ? (r.w !== '' && r.w != null ? a.opt[+r.w] : '–') : (r.w ? `${r.w} ${a.e || ''}` : '–');
          const fz = d.splitTextToSize(rein(a.f), 112), az = d.splitTextToSize(rein(ant), 62), h = Math.max(fz.length, az.length) * 4.2 + 1.5;
          neu(h); d.text(fz, 15, y); d.text(az, 132, y); y += h;
        }
        y += 3;
      });
      const name = `Begehungsprotokoll_${S.name.replace(/[^\wäöüÄÖÜß-]+/g, '_').slice(0, 40)}.pdf`;
      d.save(name); ui.toast(`Gespeichert: ${name}`);
    } catch (err) { ui.toast(`PDF konnte nicht erstellt werden: ${err.message}`); }
    finally { b.disabled = false; b.textContent = '⬇ Begehungsprotokoll als PDF'; }
  }

  const toggle = () => { offen = !offen; render(); };
  return { start: startDialog, ende, zugang, toggle, aktiv: () => sim.modus === 'begehung' };
}
