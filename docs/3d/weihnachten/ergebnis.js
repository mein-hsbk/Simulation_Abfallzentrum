// Weihnachtsspiel „Weihnachtschaos im AEZ Schwierbach“ (Abfall- & Energiezentrum) – gemeinsame Daten für Spiel und Lehrerseite.
// Bewusst ein klassisches Skript (kein Modul): Die Lehrerseite funktioniert so auch per Doppelklick
// direkt von der Festplatte oder aus IServ.
//
// Die Prüfsumme erschwert das Ändern von Ergebnisdateien von Hand. Sie ist kein echter Schutz:
// Wer den Quelltext liest, kann sie nachbauen. Für eine Klassen-Bestenliste reicht das.

(function () {
  const SALZ = 'AEZ·Schwierbach·Kalle·SW17·Ballen·2026·🎄';
  const FORMAT = 'aez-weihnacht';
  const VERSION = 1;

  // Die vier Minispiele. max = Plausibilitätsgrenze: Höhere Bestwerte markiert die Lehrerseite.
  const SPIELE = [
    { id: 'sortier', icon: '🎁', name: 'Geschenke am Sortierband', kurz: 'Sortierband', max: 4000,
      preis: { titel: 'Goldener Sortiergreifer', icon: '🦾' } },
    { id: 'bunker', icon: '🗑️', name: 'Geschenkpapier-Lawine im Müllbunker', kurz: 'Bunker', max: 1500,
      preis: { titel: 'Kranführer/in des Jahres', icon: '🏗️' } },
    { id: 'moewen', icon: '🐦', name: 'Möwenalarm auf der Deponie', kurz: 'Möwen', max: 3000,
      preis: { titel: 'Möwenschreck', icon: '❄️' } },
    { id: 'ballen', icon: '🧱', name: 'Ballenturm an der Sortieranlage', kurz: 'Ballen', max: 3500,
      preis: { titel: 'Ballenkönig/in', icon: '👑' } },
  ];

  // Abzeichen, die man in einzelnen Runden erspielen kann
  const ABZEICHEN = {
    schluessel: { icon: '🔧', titel: 'Kalles Schlüssel gefunden', text: 'den vermissten Messingschlüssel SW 17 vom Sortierband gefischt' },
    bunker: { icon: '🧤', titel: 'Bunker im Griff', text: 'die Geschenkpapier-Lawine ohne vollen Bunker und ohne erloschenes Feuer gemeistert' },
    scharf: { icon: '🎯', titel: 'Schneeball-Scharfschütze/in', text: 'mindestens 15 Möwen mit über 90 % Trefferquote' },
    perfekt: { icon: '✨', titel: 'Millimeterarbeit', text: '5 Ballen hintereinander perfekt gestapelt' },
    halle: { icon: '🏭', titel: 'Höher als die Anlieferhalle', text: 'den Ballenturm über 14 m gebaut' },
  };

  function h53(str, seed) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  const signieren = (text) => h53(SALZ + text, 7) + h53(text + SALZ, 1225);

  function gesamt(daten) {
    return SPIELE.reduce((s, g) => s + ((daten.spiele && daten.spiele[g.id] && daten.spiele[g.id].best) || 0), 0);
  }

  // Ergebnisdatei aus dem Spielstand bauen (feste Reihenfolge der Schlüssel, damit die Prüfsumme stabil ist)
  function erzeugen(profil) {
    const spiele = {};
    for (const g of SPIELE) {
      const s = (profil.spiele && profil.spiele[g.id]) || {};
      spiele[g.id] = { best: s.best || 0, versuche: s.versuche || 0, verlauf: (s.verlauf || []).slice(-30) };
    }
    const daten = {
      name: String(profil.name || '').trim().slice(0, 40),
      klasse: String(profil.klasse || '').trim().slice(0, 20),
      gespeichert: new Date().toISOString(),
      spiele,
      abzeichen: Object.keys(ABZEICHEN).filter((k) => (profil.abzeichen || []).includes(k)),
    };
    daten.gesamt = gesamt(daten);
    return { format: FORMAT, version: VERSION, daten, pruefsumme: signieren(JSON.stringify(daten)) };
  }

  // Text (Datei oder kopierter Code) einlesen und prüfen.
  // Rückgabe: { ok, daten, status: 'ok' | 'veraendert' | 'unplausibel', hinweise: [] } oder { ok:false, fehler }
  function pruefen(text) {
    let obj = null;
    const t = String(text || '').trim();
    try { obj = JSON.parse(t); } catch (e) {
      try { obj = JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g, ''))))); } catch (e2) { /* weiter unten */ }
    }
    if (!obj || obj.format !== FORMAT || !obj.daten) return { ok: false, fehler: 'keine Ergebnisdatei des Weihnachtsspiels' };
    const d = obj.daten;
    const hinweise = [];
    let status = 'ok';
    if (signieren(JSON.stringify(d)) !== obj.pruefsumme) { status = 'veraendert'; hinweise.push('Prüfsumme passt nicht – Datei wurde verändert'); }
    for (const g of SPIELE) {
      const s = d.spiele && d.spiele[g.id];
      if (!s) continue;
      const verlauf = Array.isArray(s.verlauf) ? s.verlauf : [];
      if (s.best > g.max) hinweise.push(`${g.kurz}: ${s.best} Punkte sind mehr als möglich`);
      if (verlauf.length && Math.max(...verlauf) < s.best && s.versuche <= verlauf.length) hinweise.push(`${g.kurz}: Bestwert fehlt im Verlauf`);
      if (s.best > 0 && !s.versuche) hinweise.push(`${g.kurz}: Bestwert ohne Versuch`);
    }
    if (status === 'ok' && hinweise.length) status = 'unplausibel';
    d.gesamt = gesamt(d);
    return { ok: true, daten: d, status, hinweise };
  }

  function codeAus(datei) { return btoa(unescape(encodeURIComponent(JSON.stringify(datei)))); }

  window.WEIHNACHT = { SPIELE, ABZEICHEN, erzeugen, pruefen, gesamt, codeAus };
})();
