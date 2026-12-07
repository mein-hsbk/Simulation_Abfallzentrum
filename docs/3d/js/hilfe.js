// Mission beenden mit Rückfrage und gestufte Hilfe während einer Mission.
// Die Hilfe verrät nie die ganze Lösung: Stufe 1 zeigt das allgemeine Vorgehen, Stufe 2 nur den Stand
// (wie viele Prüfschritte erfüllt sind), Stufe 3 genau einen noch offenen Schritt – mit Wartezeit
// zwischen zwei Hinweisen. Jede Nutzung wird im Missionsbericht vermerkt.
const $ = (id) => document.getElementById(id);
const WARTEN = 180;   // Sekunden zwischen zwei Hinweisen der Stufe 3

export function initHilfe({ ui, logA, mission, kontext }) {
  // ---------------- Bedienelemente einhängen
  const bar = $('misBar'), ende = $('bEnde');
  const bH = document.createElement('button'); bH.className = 'btn'; bH.id = 'bHilfe'; bH.textContent = '💡 Hilfe';
  bar.insertBefore(bH, ende);
  const ov = (id, html) => { const d = document.createElement('div'); d.className = 'ov'; d.id = id; d.innerHTML = `<div class="card">${html}</div>`; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) d.style.display = 'none'; }); return d; };
  const frage = ov('endeFrage', `<div class="sub">Mission</div><h2>Mission beenden?</h2>
    <p>Die Mission wird beendet und der Bericht erstellt. Danach können Sie nicht mehr weiterarbeiten.</p>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn" id="endeNein">Weiterarbeiten</button><button class="btn on" id="endeJa">Beenden und Bericht erstellen</button></div>`);
  const hilfe = ov('hilfeOv', `<div style="display:flex;align-items:flex-start;gap:8px"><div style="flex:1"><div class="sub">Mission</div><h2>Hilfe</h2></div><button class="btn" id="hilfeX" aria-label="Schließen">×</button></div>
    <p style="opacity:.8;font-size:13px">Die Hinweise bauen aufeinander auf. Jede Nutzung wird im Missionsbericht vermerkt.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><button class="btn" data-s="1">1 · Vorgehen</button><button class="btn" data-s="2">2 · Stand</button><button class="btn" data-s="3">3 · Ein offener Schritt</button></div>
    <div id="hilfeText" style="min-height:90px;line-height:1.45"></div>`);
  ui.overlays.push('endeFrage', 'hilfeOv');
  $('hilfeX').onclick = () => { hilfe.style.display = 'none'; };
  $('endeNein').onclick = () => { frage.style.display = 'none'; };

  // ---------------- Hilfe
  const VORGEHEN = `<ol style="margin:4px 0 8px 18px;padding:0">
    <li><b>Lage erfassen:</b> Auftrag lesen, Leitwarte, Meldungen und Trends ansehen.</li>
    <li><b>Vor Ort prüfen:</b> Anzeigen ablesen, messen, hinsehen und hinhören – Werte notieren.</li>
    <li><b>Ursache eingrenzen:</b> Vermutungen aufstellen und gezielt prüfen, mit Normalwerten und Unterlagen vergleichen.</li>
    <li><b>Sicher handeln:</b> erst Sicherheit, dann Eingriff; Reihenfolge der Bedienschritte beachten.</li>
    <li><b>Abschließen:</b> Anlage in einen sicheren, geregelten Zustand bringen und eine Meldung abgeben.</li></ol>`;
  const h = () => { const c = kontext(); if (!c.hilfe) c.hilfe = { 1: 0, 2: 0, 3: 0, gesehen: 0, t3: -1e9 }; return c.hilfe; };
  const liste = () => { const m = mission(); return ((typeof m.checks === 'function' ? m.checks() : m.checks) || []); };
  const offen = () => liste().filter((c) => { try { return !c[1](); } catch { return true; } });
  function zeige(s) {
    const H = h(), m = mission(), el = $('hilfeText');
    if (s > H.gesehen + 1) { el.innerHTML = `<p>Bitte zuerst Stufe ${H.gesehen + 1} ansehen.</p>`; return; }
    if (s === 1) el.innerHTML = VORGEHEN + (m.bedien ? `<p style="opacity:.85"><b>Hinweise zur Durchführung:</b> ${m.bedien}</p>` : '');
    if (s === 2) {
      const n = liste().length, o = offen().length;
      el.innerHTML = n ? `<p>Sie haben <b>${n - o} von ${n}</b> Prüfschritten erfüllt.</p><p style="opacity:.85">${o === 0 ? 'Alles erfüllt – Sie können die Mission beenden.' : o > n / 2 ? 'Es fehlt noch einiges. Gehen Sie das Vorgehen aus Stufe 1 Schritt für Schritt durch.' : 'Sie sind auf einem guten Weg.'}</p>` : '<p>Für diese Mission gibt es keine Prüfschritte.</p>';
    }
    if (s === 3) {
      const o = offen(), jetzt = performance.now() / 1000, rest = Math.ceil(H.t3 + WARTEN - jetzt);
      if (!o.length) el.innerHTML = '<p>Es ist kein Prüfschritt mehr offen.</p>';
      else if (rest > 0 && H.letzter) el.innerHTML = `<p>Ein Schritt, der noch fehlt:</p><p><b>${H.letzter}</b></p><p style="opacity:.7;font-size:13px">Der nächste Hinweis ist in ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')} min möglich.</p>`;
      else {
        H.letzter = o[0][0]; H.t3 = jetzt;
        el.innerHTML = `<p>Ein Schritt, der noch fehlt:</p><p><b>${H.letzter}</b></p><p style="opacity:.7;font-size:13px">Weitere offene Schritte werden nicht verraten. Der nächste Hinweis ist frühestens in ${WARTEN / 60} min möglich.</p>`;
        H[3]++; logA('Hilfe Stufe 3 genutzt', 'sys');
      }
      H.gesehen = Math.max(H.gesehen, 3); return;
    }
    H[s]++; H.gesehen = Math.max(H.gesehen, s); logA(`Hilfe Stufe ${s} genutzt`, 'sys');
  }
  hilfe.querySelector('[data-s="1"]').parentElement.onclick = (e) => { const s = +e.target.dataset.s; if (s && mission()) zeige(s); };
  bH.onclick = () => { if (!mission()) return; $('hilfeText').innerHTML = '<p>Wählen Sie eine Stufe.</p>'; hilfe.style.display = 'flex'; };

  // ---------------- Beenden mit Rückfrage
  return {
    frageEnde(beenden) { $('endeJa').onclick = () => { frage.style.display = 'none'; beenden(); }; frage.style.display = 'flex'; },
    nutzung: () => { const c = kontext(); const H = c && c.hilfe; return H && (H[1] + H[2] + H[3]) ? `Stufe 1: ${H[1]}×, Stufe 2: ${H[2]}×, Stufe 3: ${H[3]}×` : ''; },
    setBeendet(b) { ende.textContent = b ? '📄 Bericht' : 'Beenden'; bH.style.display = b ? 'none' : ''; },
  };
}
