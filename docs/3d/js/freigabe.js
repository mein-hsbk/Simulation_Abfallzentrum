// Arbeitsfreigabe (Erlaubnisschein) für die Instandsetzung von V1 durch eine Fachfirma
// (TRBS 1112 Teil 1, Abschnitt 5; DGUV Regel 114-004, 6.3.2: Öffnen gasführender Leitungen)
import { sim, logA } from './anlage-sim.js';
import { FREIGABE_PUNKTE, freigabeAusstellen, fmtZeit } from './gas-modell.js';

export function initFreigabe(ui) {
  const ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'frg';
  ov.innerHTML = `<div class="card wide">
    <div style="display:flex;align-items:flex-start;gap:8px"><div style="flex:1"><h2>Arbeitsfreigabe (Erlaubnisschein) · Arbeiten an gasführenden Teilen</h2>
    <div class="sub">Gasverdichterstation · Drehkolbengebläse V1 · Ex-Zone 1. Nur ankreuzen, was tatsächlich erledigt bzw. als Auflage festgelegt ist.</div></div><button class="btn" id="frgX" aria-label="Schließen">×</button></div>
    <label for="frgArbeit">Auszuführende Arbeit</label><input type="text" id="frgArbeit" placeholder="z. B. Tausch Gebläsestufe V1">
    <label for="frgFirma">Ausführende (Fachfirma / Personen)</label><input type="text" id="frgFirma" placeholder="z. B. Fa. Muster, 2 Monteure">
    <label>Schutzmaßnahmen (erledigt bzw. Auflage)</label>
    <div id="frgPunkte">${FREIGABE_PUNKTE.map(([k, t]) => `<label style="display:flex;gap:8px;align-items:flex-start;color:#dfe6e9;font-size:14px;margin:6px 0"><input type="checkbox" data-k="${k}" style="width:20px;height:20px;flex:none;margin-top:1px">${t}</label>`).join('')}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:140px"><label for="frgCh4">Messung CH₄ [% UEG]</label><input type="text" inputmode="decimal" id="frgCh4"></div>
    <div style="flex:1;min-width:140px"><label for="frgO2">Messung O₂ [Vol-%]</label><input type="text" inputmode="decimal" id="frgO2"></div>
    <div style="flex:1;min-width:140px"><label for="frgBis">Gültig bis (Uhrzeit)</label><input type="text" id="frgBis" placeholder="z. B. 15:00"></div></div>
    <div class="sub" id="frgStand" style="margin-top:8px"></div>
    <div style="display:flex;gap:8px;margin-top:10px;justify-content:flex-end"><button class="btn" id="frgAbbr">Abbrechen</button><button class="btn on" id="frgOk">Unterschreiben und ausstellen</button></div>
  </div>`;
  document.body.appendChild(ov); ui.overlays.push('frg');
  const $ = (id) => document.getElementById(id), zu = () => { ov.style.display = 'none'; };
  $('frgX').onclick = zu; $('frgAbbr').onclick = zu;
  $('frgOk').onclick = () => {
    const e = { arbeit: $('frgArbeit').value.trim(), firma: $('frgFirma').value.trim(), ch4: $('frgCh4').value.trim(), o2: $('frgO2').value.trim(), bis: $('frgBis').value.trim() };
    for (const c of ov.querySelectorAll('[data-k]')) e[c.dataset.k] = c.checked;
    freigabeAusstellen(sim.G, e, logA); zu(); ui.toast('Arbeitsfreigabe ausgestellt und im Protokoll abgelegt.');
  };
  return {
    open() {
      const f = sim.G.freigabe;
      $('frgStand').textContent = f ? `Bereits ausgestellt um ${fmtZeit(f.t)} – erneutes Ausstellen ersetzt die Freigabe.` : `Stand: ${fmtZeit(sim.G.t)} Uhr`;
      if (f) { for (const k of ['arbeit', 'firma', 'ch4', 'o2', 'bis']) $('frg' + k[0].toUpperCase() + k.slice(1)).value = f[k] || ''; for (const c of ov.querySelectorAll('[data-k]')) c.checked = !!f[c.dataset.k]; }
      ov.style.display = 'flex';
    },
  };
}
