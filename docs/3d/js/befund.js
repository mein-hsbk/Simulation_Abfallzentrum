// Befund an die Leitwarte: Ursache plus zwei Belege (Messstelle, Ist-Wert, Normalwert aus der Begehung).
// Erst ein bestätigter Befund gibt Eingriffe frei (anlage-sim.js, eingriffGesperrt).
// Erkundungsmodus (Mission ohne abgeschlossene Begehung): ein Versuch, kein Bericht – wer scheitert,
// bekommt nur den Hinweis, sich zuerst mit der Anlage vertraut zu machen.
import { sim, logA } from './anlage-sim.js';
import { KARTEN, PG } from './gas-modell.js';
import { f0, f1 } from './instrumente.js';

const $ = (id) => document.getElementById(id);
const G = () => sim.G, V1 = () => sim.G.g[0];
const letzte = (re) => { for (let i = sim.log.length - 1; i >= 0; i--) { const m = re.exec(sim.log[i].text); if (m) return m; } return null; };
const num = (t) => parseFloat(String(t).replace(/[−–]/g, '-').replace(',', '.'));
const zahl = (t) => { const v = parseFloat(String(t).trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return isFinite(v) ? v : null; };

// Messstellen: Normalwert (aus Begehung), Toleranz, Ist-Wert in der Anlage, Toleranz für den Ist-Wert
export const MESS = {
  pn: { t: 'PI 801 Unterdruck Saugsammler', e: 'mbar', n: PG.SOLL, tn: 2, ist: () => G().pn, ti: 3 },
  dps: { t: 'Druckverlust PI 801 → PI 811', e: 'mbar', n: 5.4, tn: 2.5, ist: () => (V1().run ? V1().pin - G().pn : null), ti: (v) => Math.max(5, v * 0.1) },
  pdi: { t: 'PDI 803 Flammendurchschlagsicherung', e: 'mbar', n: 2.6, tn: 1, ist: () => G().pdi, ti: (v) => Math.max(1, v * 0.1) },
  hs: { t: 'Stellung Saugklappe HV 811', e: '% offen', n: 100, tn: 2, ist: () => V1().hs, ti: 3 },
  hd: { t: 'Stellung Druckklappe HV 812', e: '% offen', n: 100, tn: 2, ist: () => V1().hd, ti: 3 },
  pout: { t: 'PI 812 Druck nach V1', e: 'mbar', n: 83, tn: 8, ist: () => (V1().run ? V1().pout : null), ti: (v) => Math.max(8, v * 0.08) },
  td: { t: 'TI 812 Druckgastemperatur V1', e: '°C', n: 50, tn: 6, ist: () => (V1().run ? V1().td : null), ti: 5 },
  nb: { t: 'Drehzahl Gebläsewelle V1', e: '1/min', n: () => V1().nm * PG.I_RIEMEN, tn: 60, ist: () => (V1().run ? V1().nb : null), ti: 80, hinweis: 'Normalwert = erwartete Drehzahl bei der aktuellen Frequenz' },
  tl: { t: 'Lagertemperatur V1', e: '°C', n: 60, tn: 5, ist: () => V1().tl, ti: 5 },
  schw: { t: 'Schwingschnelle V1', e: 'mm/s', n: 2.2, tn: 0.6, ist: () => (V1().run ? V1().v : null), ti: (v) => Math.max(0.8, v * 0.15) },
  oel: { t: 'Ölstand V1 (Schauglas)', e: '%', n: 55, tn: 10, ist: () => V1().oel, ti: 8 },
  eind: { t: 'Eindrücktiefe Keilriemen V1', e: 'mm', n: 12.5, tn: 2.5, ist: () => { const m = letzte(/^V1 Riementrieb begutachtet: .*Eindrücktiefe (\d+) mm/); return m ? +m[1] : null; }, ti: 1 },
  iso: { t: 'Isolationswiderstand Motor V1', e: 'MΩ', n: 240, tn: 150, ist: () => { const m = letzte(/^V1 Isolationswiderstand .*: ([\d,]+) MΩ/); return m ? num(m[1]) : null; }, ti: (v) => Math.max(0.2, v * 0.1) },
  ms: { t: 'Einstellwert Motorschutz V1', e: 'A', n: PG.I_NENN, tn: 0.2, ist: () => V1().ms, ti: 0.2 },
  o2: { t: 'O₂ Gasanalyse QI 802', e: 'Vol.-%', n: 0.4, tn: 0.3, ist: () => G().o2, ti: (v) => Math.max(0.4, v * 0.15) },
  gef: { t: 'Gefälle Hauptsammler', e: '%', n: 1.5, tn: 0.5, mitVz: true, ist: () => { const m = letzte(/^Hauptsammler Gefälle geprüft: .*?(−?[\d,]+) %/); return m ? num(m[1]) : null; }, ti: 0.6 },
};
// je Ursache: ABW = Messstellen, deren Abweichung die Ursache belegt (mind. eine nötig); NORM = Messstellen,
// deren Normalwert andere Ursachen ausschließt
const BELEG = {
  riemen_defekt: { ABW: ['nb', 'eind'], NORM: ['td', 'dps', 'pdi'] },
  spalt: { ABW: ['td'], NORM: ['nb', 'dps', 'pdi'] },
  saugklappe: { ABW: ['hs', 'dps'], NORM: ['pdi', 'nb'] },
  kondensat: { ABW: ['dps'], NORM: ['hs', 'pdi'] },
  fds: { ABW: ['pdi', 'dps'], NORM: ['hs', 'nb'] },
  wassersack: { ABW: ['gef'], NORM: ['o2', 'nb'] },
  siphon: { ABW: ['o2'], NORM: ['gef', 'nb', 'eind'] },
  riemen_locker: { ABW: ['eind', 'nb'], NORM: ['o2', 'gef'] },
  rsk: { ABW: ['pout'], NORM: ['nb', 'o2', 'gef'] },
  lager: { ABW: ['tl', 'schw'], NORM: ['oel'] },
  oel: { ABW: ['oel', 'tl'], NORM: ['pout', 'hd'] },
  schalld: { ABW: ['pout', 'td'], NORM: ['hd'] },
  druckklappe: { ABW: ['hd', 'pout', 'td'], NORM: ['tl', 'oel'] },
  wicklung: { ABW: ['iso'], NORM: ['ms'] },
  luefter: { ABW: [], NORM: ['iso', 'ms'] },
  einstellung: { ABW: ['ms'], NORM: ['iso'] },
};
const tolI = (m, v) => (typeof m.ti === 'function' ? m.ti(Math.abs(v)) : m.ti);
const normW = (m) => (typeof m.n === 'function' ? m.n() : m.n);
const vgl = (m, v) => (m.mitVz ? v : Math.abs(v));

/** Prüft einen Befund; liefert { ok, fehler: [Texte] } */
export function befundPruefen(u, belege) {
  const f = [];
  if (!u) return { ok: false, fehler: ['Bitte die festgestellte Ursache auswählen.'] };
  if (u === 'unklar') return { ok: false, fehler: ['„Nicht eindeutig“ ist kein Befund – die Leitwarte braucht eine Ursache mit Belegen.'] };
  const b = BELEG[u], erlaubt = [...b.ABW, ...b.NORM];
  if (belege.some((x) => !x.k) || belege[0].k === belege[1].k) return { ok: false, fehler: ['Bitte zwei verschiedene Messstellen als Belege angeben.'] };
  let abw = 0;
  belege.forEach((x, k) => {
    const m = MESS[x.k], nr = `Beleg ${k + 1}`;
    if (!erlaubt.includes(x.k)) { f.push(`${nr}: Diese Messstelle belegt die gewählte Ursache nicht.`); return; }
    const ist = m.ist();
    if (ist == null) { f.push(`${nr}: Dieser Wert lässt sich im jetzigen Zustand der Anlage nicht belegen (noch nicht gemessen bzw. Verdichter steht).`); return; }
    if (x.ist == null || Math.abs(vgl(m, x.ist) - vgl(m, ist)) > tolI(m, ist)) { f.push(`${nr}: Der Ist-Wert stimmt nicht mit der Anlage überein – noch einmal ablesen bzw. messen.`); return; }
    const n = normW(m);
    if (x.normal == null || Math.abs(vgl(m, x.normal) - vgl(m, n)) > m.tn) { f.push(`${nr}: Der Normalwert stimmt nicht mit dem Normalbetrieb überein.`); return; }
    const weicht = Math.abs(vgl(m, ist) - vgl(m, n)) > m.tn;
    if (b.ABW.includes(x.k)) { if (weicht) abw++; else f.push(`${nr}: Hier gibt es keine Abweichung vom Normalbetrieb.`); }
    else if (weicht) f.push(`${nr}: Diese Abweichung spricht gegen die gewählte Ursache.`);
  });
  if (!f.length && b.ABW.length && !abw) f.push('Die Belege zeigen keine Abweichung, die die gewählte Ursache erklärt.');
  if (!f.length && u !== sim.G.ursache0) f.push('Die Leitwarte lässt nachprüfen: Die gemeldete Ursache trifft nicht zu.');
  return { ok: !f.length, fehler: f };
}

export function initBefund({ ui, onScheitern, onAbbruch }) {
  const ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'bef'; document.body.appendChild(ov); ui.overlays.push('bef');
  const fail = document.createElement('div'); fail.className = 'ov'; fail.id = 'befFail'; document.body.appendChild(fail); ui.overlays.push('befFail');
  let versuche = 0;
  const maxV = () => (sim.modus === 'erkunden' ? 1 : 2);
  const opts = () => '<option value="">– Messstelle –</option>' + Object.entries(MESS).map(([k, m]) => `<option value="${k}">${m.t} [${m.e}]</option>`).join('');

  function open() {
    if (!sim.G.karte) return ui.toast('Ein Befund wird nur in einer Störungsmission gemeldet.');
    if (sim.befundOk) return ui.toast('Der Befund ist bereits bestätigt – jetzt beheben bzw. V1 sicher außer Betrieb nehmen und bestellen.');
    const k = KARTEN[sim.G.karte];
    ov.innerHTML = `<div class="card wide"><div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1"><h2>Befund an die Leitwarte</h2>
      <div class="sub">Ursache und zwei Belege: Messstelle, Ist-Wert jetzt und Normalwert im Normalbetrieb. Erst nach bestätigtem Befund wird etwas verstellt, behoben oder bestellt. Versuche: ${maxV() - versuche} von ${maxV()}.</div></div><button class="btn" id="befX" aria-label="Schließen">×</button></div>
      <label for="befU">Festgestellte Ursache</label><select id="befU"><option value="">– Ursache auswählen –</option>${Object.entries(k.ursachen).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}<option value="unklar">Ursache nicht eindeutig feststellbar</option></select>
      ${[1, 2].map((n) => `<label>Beleg ${n}</label><div class="befRow"><select id="befK${n}">${opts()}</select>
        <span><input id="befI${n}" inputmode="decimal" autocomplete="off" placeholder="Ist"></span><span><input id="befN${n}" inputmode="decimal" autocomplete="off" placeholder="Normal"></span></div>`).join('')}
      <div id="befMsg"></div>
      <div style="display:flex;gap:8px;margin-top:10px;justify-content:flex-end"><button class="btn" id="befAbbr">Abbrechen</button><button class="btn on" id="befOk">Befund melden</button></div></div>`;
    ov.style.display = 'flex';
    $('befX').onclick = $('befAbbr').onclick = () => { ov.style.display = 'none'; };
    $('befOk').onclick = melden;
  }

  function melden() {
    const u = $('befU').value, belege = [1, 2].map((n) => ({ k: $(`befK${n}`).value, ist: zahl($(`befI${n}`).value), normal: zahl($(`befN${n}`).value) }));
    if (!u || belege.some((x) => !x.k || x.ist == null || x.normal == null)) { $('befMsg').innerHTML = '<div class="stNo">Bitte Ursache und beide Belege vollständig ausfüllen (Messstelle, Ist, Normal).</div>'; return; }
    const r = befundPruefen(u, belege), k = KARTEN[sim.G.karte];
    const txt = belege.map((x) => `${MESS[x.k].t}: Ist ${x.ist}, normal ${x.normal} ${MESS[x.k].e}`).join('; ');
    versuche++;
    logA(`BEFUND an Leitwarte (Versuch ${versuche}): ${k.ursachen[u] || u} – Belege: ${txt} → ${r.ok ? 'bestätigt' : 'nicht schlüssig'}`, 'meldung');
    if (r.ok) {
      sim.befundOk = true; sim.diagnose = u; logA(`DIAGNOSE: ${k.ursachen[u]}`, 'meldung');
      ov.style.display = 'none'; ui.toast('Leitwarte: „Befund bestätigt.“ Maßnahmen sind freigegeben.'); return;
    }
    if (sim.modus === 'erkunden') { ov.style.display = 'none'; scheitern(); return; }
    if (versuche >= maxV()) {
      sim.diagnose = u; ov.style.display = 'none';
      ui.toast('Der Befund war auch im zweiten Versuch nicht schlüssig – die Mission wird abgebrochen.');
      logA('Mission abgebrochen: Befund zweimal nicht schlüssig', 'sys'); onAbbruch(); return;
    }
    $('befMsg').innerHTML = `<div class="stNo"><b>Leitwarte: Befund nicht schlüssig.</b><br>${r.fehler.join('<br>')}<br>Noch ${maxV() - versuche} Versuch.</div>`;
  }

  function scheitern() {
    logA('Erkundung beendet: Befund nicht schlüssig bzw. Zugang nicht freigegeben', 'sys');
    fail.innerHTML = `<div class="card"><h2>Mission abgebrochen</h2><p class="auftrag">Machen Sie sich zunächst mit der Anlage vertraut. Führen Sie dazu die Begehung durch.</p>
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn on" id="befFailOk">Zur Missionsauswahl</button></div></div>`;
    fail.style.display = 'flex';
    $('befFailOk').onclick = () => { fail.style.display = 'none'; onScheitern(); };
  }

  // Anmeldung bei der Leitwarte nur mit geprüftem, eingeschaltetem Gaswarngerät
  function anmeldePruefung() {
    const g = sim.G;
    if (sim.modus === 'frei' || (g.gaswarn && g.gwg.test === true)) return null;
    const m = 'Leitwarte: „Ohne geprüftes und eingeschaltetes Gaswarngerät gibt es keine Freigabe für die Station.“';
    logA(`Anmeldung abgelehnt: ${g.gaswarn ? 'Gaswarngerät ohne bestandenen Anzeigetest' : 'kein Gaswarngerät eingeschaltet'}`, 'meldung');
    if (sim.modus === 'erkunden') setTimeout(scheitern, 600);
    return m;
  }

  // Zugang zu den Instrumenten im Verdichterraum nur nach Anmeldung (Missionen)
  const AUSSEN = new Set(['gv_eingang', 'gv_status', 'gv_lade', 'gv_ex', 'gv_ws', 'gv_fk', 'gv_bh', 'gb_kopf', 'gs_rv']);
  function zugang(id) {
    if (sim.modus !== 'erkunden' && sim.modus !== 'mission') return null;
    if (!id.startsWith('gv_') || AUSSEN.has(id)) return null;
    if (!sim.G.angemeldet) return 'Zutritt zum Verdichterraum erst nach Anmeldung bei der Leitwarte – siehe Schild am Eingang.';
    return null;
  }

  return { open, scheitern, anmeldePruefung, zugang, reset: () => { versuche = 0; ov.style.display = 'none'; fail.style.display = 'none'; } };
}
