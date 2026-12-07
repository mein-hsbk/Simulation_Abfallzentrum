// Kleine Entdeckungen am Rand: Gartenzwerg am BHKW, Möwen über der Deponie,
// Schwarzes Brett im Verdichterraum. Keine Wirkung auf Simulation, Protokoll oder Bewertung.
import * as THREE from 'three';
import { makeInstFactory, textZeilen, insts, instMeshes } from './instrumente.js';

export function buildEaster(scene, h, opt = {}) {
  const { M, std } = h;
  const makeInst = makeInstFactory(scene, M);
  const cx = 165, cz = -40, X = (v) => cx + v;
  const ground = opt.ground || (() => 0);
  const noCol = (o) => { o.traverse((m) => { m.userData.noCol = true; }); return o; };
  const unsichtbar = (it) => { it.mesh.material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }); return it; };

  // ---------------------------------------------------------------- Schwarzes Brett (Verdichterraum, Nordwand innen)
  const bx = X(0.9), by = 1.6, bz = cz - 3.77;
  const rahmen = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.72, 0.03), std(0x6d4c2f, { r: 0.8 }));
  rahmen.position.set(bx, by, bz - 0.02); scene.add(noCol(rahmen));
  const ZETTEL = [
    { x: 0.04, y: 0.07, w: 0.40, h: 0.40, bg: '#fff59d', rot: -0.05, kopf: 'VERMISST', z: ['Messingschlüssel SW 17', '(der gute, funkenarm!)', 'Wer ihn hat: bitte', 'zurück in Fach 3.', '– Kalle'] },
    { x: 0.50, y: 0.05, w: 0.46, h: 0.46, bg: '#ffffff', rot: 0.03, kopf: 'Dienstplan KW 50', z: ['Frühschicht: M. Ethan', 'Spätschicht: C. O. Zwei', 'Nacht: H. Zwo-Es', 'Bereitschaft: Gustav', '(steht hinterm BHKW)'] },
    { x: 0.07, y: 0.53, w: 0.52, h: 0.42, bg: '#c8e6c9', rot: 0.04, kopf: 'Weihnachtsfeier', z: ['Abt. Gaserfassung', 'Fr 18.12., 15 Uhr, Kantine', 'Wichteln bis 10 €', 'Bitte KEINE Duftkerzen'] },
    { x: 0.64, y: 0.58, w: 0.32, h: 0.34, bg: '#ffccbc', rot: -0.06, kopf: 'Kaffeekasse', z: ['3 € pro Woche', 'Schulden:', 'Kalle 12 €'] },
  ];
  function brett(ctx, W, Hc, gross) {
    ctx.fillStyle = '#b5835a'; ctx.fillRect(0, 0, W, Hc);
    for (let k = 0; k < 260; k++) { ctx.fillStyle = k % 2 ? '#a2734c' : '#c49468'; ctx.fillRect((k * 97) % W, (k * 53) % Hc, W * 0.006, W * 0.006); }
    for (const n of ZETTEL) {
      ctx.save(); ctx.translate((n.x + n.w / 2) * W, (n.y + n.h / 2) * Hc); ctx.rotate(n.rot);
      const w = n.w * W, hh = n.h * Hc;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 3, -hh / 2 + 4, w, hh);
      ctx.fillStyle = n.bg; ctx.fillRect(-w / 2, -hh / 2, w, hh);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, -hh / 2 + W * 0.018, W * 0.012, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      const fs = W * 0.03;
      ctx.font = `bold ${fs * 1.15}px "Comic Sans MS", "Segoe Print", cursive`; ctx.fillText(n.kopf, -w / 2 + w * 0.07, -hh / 2 + hh * 0.13, w * 0.86);
      ctx.font = `${fs}px "Comic Sans MS", "Segoe Print", cursive`;
      textZeilen(ctx, n.z, -w / 2 + w * 0.07, -hh / 2 + hh * 0.13 + fs * 1.6, fs * 1.25, w * 0.86, hh / 2 - 4);
      ctx.restore();
    }
  }
  makeInst('gv_brett', { name: 'Schwarzes Brett Verdichterraum', tag: 'Schwarzes Brett', pos: [bx, by, bz], size: 0.94, aspect: 0.72, res: 512, detailW: 1024, detailAspect: 0.72, nolog: true,
    info: 'Aushänge der Belegschaft. Für die Aufgaben ohne Bedeutung.',
    draw: (ctx, W, Hc) => brett(ctx, W, Hc, false), detail: (ctx, W, Hc) => brett(ctx, W, Hc, true) });

  // ---------------------------------------------------------------- Gartenzwerg Gustav hinter dem BHKW
  const gx = 145.2, gz = -55.35, gy = ground(gx, gz);
  const zw = new THREE.Group(); zw.position.set(gx, gy, gz); zw.rotation.y = Math.PI;   // schaut nach Norden (weg vom Container)
  const haut = std(0xf2c29b, { r: 0.7 }), weste = std(0xff7a00, { r: 0.6 }), hose = std(0x2e4a7a, { r: 0.7 }), weiss = std(0xf5f5f5, { r: 0.8 }), helm = std(0xffd31a, { r: 0.4 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; zw.add(m); return m; };
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 10), hose, s * 0.045, 0.06, 0); add(new THREE.BoxGeometry(0.06, 0.03, 0.09), std(0x3b2a1a), s * 0.045, 0.015, 0.02); }
  add(new THREE.CylinderGeometry(0.075, 0.1, 0.18, 14), weste, 0, 0.21, 0);
  for (const y of [0.17, 0.24]) add(new THREE.CylinderGeometry(0.087, 0.093, 0.015, 14), std(0xdfe6e9, { r: 0.2, m: 0.6 }), 0, y, 0);
  add(new THREE.BoxGeometry(0.05, 0.06, 0.03), std(0xf39c12), 0.08, 0.2, 0.05);                       // Gaswarngerät am Gürtel
  add(new THREE.SphereGeometry(0.006, 6, 6), new THREE.MeshBasicMaterial({ color: 0x2ecc71 }), 0.08, 0.215, 0.066);
  add(new THREE.SphereGeometry(0.07, 16, 12), haut, 0, 0.36, 0);
  add(new THREE.SphereGeometry(0.018, 8, 6), std(0xe8a07a), 0, 0.355, 0.068);                          // Nase
  const bart = add(new THREE.ConeGeometry(0.06, 0.12, 14), weiss, 0, 0.29, 0.035); bart.rotation.x = Math.PI;
  const hm = add(new THREE.SphereGeometry(0.078, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), helm, 0, 0.39, 0);
  add(new THREE.CylinderGeometry(0.095, 0.095, 0.01, 18), helm, 0, 0.39, 0); void hm;
  for (const s of [-1, 1]) { const a = add(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 8), weste, s * 0.1, 0.22, 0.01); a.rotation.z = s * 0.35; }
  scene.add(zw);
  makeInst('ee_zwerg', { name: 'Gustav, Betriebsbeauftragter für Abfall (seit 1987)', tag: 'Gustav', pos: [gx, gy + 0.25, gz + 0.12], size: 0.4, aspect: 1.2, res: 256, detailW: 640, detailAspect: 0.62, nolog: true,
    info: 'Steht hier seit der Inbetriebnahme. Hat noch nie eine Unterweisung verpasst.',
    draw: () => {},
    detail: (ctx, W, Hc) => {
      ctx.fillStyle = '#eef3f8'; ctx.fillRect(0, 0, W, Hc); ctx.fillStyle = '#1f4e79'; ctx.fillRect(0, 0, W, Hc * 0.18);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${W * 0.045}px Arial`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('DIENSTAUSWEIS · AEZ Schwierbach', W * 0.04, Hc * 0.09);
      ctx.fillStyle = '#ffd31a'; ctx.beginPath(); ctx.arc(W * 0.17, Hc * 0.45, W * 0.09, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(W * 0.17, Hc * 0.48, W * 0.075, 0, 7); ctx.fill();
      ctx.fillStyle = '#f5f5f5'; ctx.beginPath(); ctx.moveTo(W * 0.11, Hc * 0.52); ctx.lineTo(W * 0.23, Hc * 0.52); ctx.lineTo(W * 0.17, Hc * 0.75); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7a00'; ctx.fillRect(W * 0.1, Hc * 0.75, W * 0.14, Hc * 0.13);
      ctx.fillStyle = '#222'; const r = [['Name', 'Gustav (Zwerg)'], ['Funktion', 'Betriebsbeauftragter für Abfall'], ['Im Dienst seit', '1987'], ['Gaswarngerät', 'geprüft ✓'], ['Status', 'freigemessen']];
      r.forEach(([k, v], i) => {
        const y = Hc * (0.3 + i * 0.13); ctx.font = `${W * 0.032}px Arial`; ctx.fillStyle = '#636e72'; ctx.fillText(k, W * 0.33, y);
        ctx.font = `bold ${W * 0.04}px Arial`; ctx.fillStyle = '#222'; ctx.fillText(v, W * 0.55, y, W * 0.42);
      });
    } });
  unsichtbar(insts.ee_zwerg);

  // ---------------------------------------------------------------- Möwen: eine sitzt auf dem BHKW-Container, drei kreisen über dem Einbauabschnitt
  const gefieder = std(0xf4f4f2, { r: 0.8 }), fluegel = std(0xb8c0c8, { r: 0.8 }), spitze = std(0x222222, { r: 0.8 }), schnabel = std(0xf1c40f, { r: 0.5 });
  function moewe(fliegt) {
    const g = new THREE.Group();
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), gefieder); k.scale.set(1, 0.85, 2.2); g.add(k);
    const kopf = new THREE.Group(); kopf.position.set(0, 0.08, 0.2); g.add(kopf);
    kopf.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), gefieder));
    const sn = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.07, 8), schnabel); sn.rotation.x = Math.PI / 2; sn.position.set(0, -0.005, 0.08); kopf.add(sn);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), spitze); a.position.set(s * 0.04, 0.015, 0.035); kopf.add(a); }
    const sw = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 8), fluegel); sw.rotation.x = -Math.PI / 2; sw.position.set(0, 0.01, -0.25); g.add(sw);
    const fl = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group(); p.position.set(s * 0.06, 0.04, 0); g.add(p);
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.015, 0.16), fluegel); w.position.x = s * 0.27; p.add(w);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.016, 0.12), spitze); t.position.x = s * 0.58; p.add(t);
      if (!fliegt) { p.rotation.y = s * 1.42; p.rotation.z = s * -0.12; p.position.set(s * 0.07, 0.05, 0.08); p.scale.set(0.62, 1, 0.9); }
      fl.push([p, s]);
    }
    if (!fliegt) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), schnabel); b.position.set(s * 0.035, -0.11, 0.02); g.add(b); }
    noCol(g); scene.add(g);
    return { g, kopf, fl };
  }
  const sitz = moewe(false); sitz.g.position.set(150.6, 3.2 + 0.12, -51.45); sitz.g.rotation.y = 0.4;
  makeInst('ee_moewe', { name: 'Silbermöwe (Larus argentatus) auf dem BHKW-Container', tag: 'Möwe', pos: [150.6, 3.3, -51.3], size: 0.6, aspect: 0.7, res: 128, detailW: 640, detailAspect: 0.62, nolog: true,
    info: 'Stammgast. Deponien sind für Möwen ein All-you-can-eat-Buffet.',
    draw: () => {}, detail: (ctx, W, Hc) => typenschild(ctx, W, Hc) });
  unsichtbar(insts.ee_moewe);
  const FLUG = [0, 1, 2].map((i) => ({ m: moewe(true), cx: 600 + i * 18, cz: -60 + i * 25, r: 28 + i * 12, w: (0.11 + i * 0.03) * (i % 2 ? -1 : 1), ph: i * 2.1, hy: 20 + i * 6 }));
  const hit = [];
  for (const f of FLUG) {
    f.m.g.scale.setScalar(1.6);
    const s = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    s.userData.noCol = true; scene.add(s); f.hit = s; hit.push(s);
  }
  function typenschild(ctx, W, Hc) {
    ctx.fillStyle = '#c9ccd0'; ctx.fillRect(0, 0, W, Hc); ctx.strokeStyle = '#7f8c8d'; ctx.lineWidth = W * 0.01; ctx.strokeRect(W * 0.03, W * 0.03, W * 0.94, Hc - W * 0.06);
    for (const [x, y] of [[0.06, 0.08], [0.94, 0.08], [0.06, 0.92], [0.94, 0.92]]) { ctx.fillStyle = '#7f8c8d'; ctx.beginPath(); ctx.arc(W * x, Hc * y, W * 0.015, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#222'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${W * 0.055}px Arial`; ctx.fillText('LARUS argentatus', W * 0.09, Hc * 0.18);
    const r = [['Typ', 'Silbermöwe, flugfähig'], ['Baujahr', '2019'], ['Schutzart', 'IP 67 (wasserdicht, sehr)'], ['Ex-Schutz', 'keiner – nicht in Zone 1 abstellen'], ['Leistung', '≈ 1 Pommes/h'], ['Hersteller', 'Natur GmbH & Co. KG']];
    r.forEach(([k, v], i) => { const y = Hc * (0.33 + i * 0.105); ctx.font = `${W * 0.034}px Arial`; ctx.fillText(k, W * 0.09, y); ctx.font = `bold ${W * 0.036}px Arial`; ctx.fillText(v, W * 0.33, y, W * 0.6); });
  }

  // ---------------------------------------------------------------- Hilfen für die neuen Entdeckungen
  const toast = (m) => opt.toast && opt.toast(m);
  const schliessen = () => { const c = document.getElementById('dClose'); if (c) c.click(); };
  function weg(id) {   // Instrument entfernen (aufgehoben)
    const it = insts[id]; if (!it) return;
    scene.remove(it.mesh); const k = instMeshes.indexOf(it.mesh); if (k >= 0) instMeshes.splice(k, 1); delete insts[id];
  }
  const leer = () => {};
  function karte(ctx, W, Hc, titel, zeilen, farbe = '#2d3436') {   // eslint-disable-line
    ctx.fillStyle = '#f7f1e3'; ctx.fillRect(0, 0, W, Hc); ctx.fillStyle = farbe; ctx.fillRect(0, 0, W, Hc * 0.2);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${W * 0.05}px Arial`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(titel, W * 0.05, Hc * 0.1, W * 0.9);
    ctx.fillStyle = '#222'; ctx.font = `${W * 0.038}px Arial`; ctx.textBaseline = 'top';
    textZeilen(ctx, zeilen, W * 0.05, Hc * 0.27, W * 0.052, W * 0.9, Hc * 0.7);
  }

  // ---------------------------------------------------------------- Müll aufheben → Blume wächst
  const BLUMEN = [];
  const MUELL = [
    { id: 'ee_muell1', x: 178.2, z: -50.6, art: 'dose', name: 'Leere Getränkedose' },
    { id: 'ee_muell2', x: 160.4, z: -28.3, art: 'tuete', name: 'Chipstüte' },
    { id: 'ee_muell3', x: 187.6, z: -45.2, art: 'flasche', name: 'Plastikflasche' },
    { id: 'ee_muell4', x: 151.2, z: -41.6, art: 'becher', name: 'Kaffeebecher' },
  ];
  for (const m of MUELL) {
    const y = ground(m.x, m.z), g = new THREE.Group(); g.position.set(m.x, y, m.z); g.rotation.y = m.x * 1.7;
    if (m.art === 'dose') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.115, 12), std(0xd63031, { r: 0.3, m: 0.7 })); c.rotation.z = Math.PI / 2; c.position.y = 0.033; g.add(c); }
    if (m.art === 'tuete') { const c = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.3), std(0xf1c40f, { r: 0.4, m: 0.4 })); c.position.y = 0.015; c.rotation.x = 0.1; g.add(c); }
    if (m.art === 'flasche') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0x74b9ff, transparent: true, opacity: 0.6, roughness: 0.2 })); c.rotation.z = Math.PI / 2; c.position.y = 0.04; g.add(c); }
    if (m.art === 'becher') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.11, 12), std(0xffffff, { r: 0.7 })); c.rotation.z = Math.PI / 2.3; c.position.y = 0.04; g.add(c); }
    scene.add(noCol(g)); m.g = g;
    makeInst(m.id, { name: m.name, tag: 'Müll', pos: [m.x, y + 0.08, m.z], rotY: 0, size: 0.4, aspect: 1, res: 32, detailW: 640, detailAspect: 0.45, nolog: true,
      info: 'Liegt hier nicht richtig.', draw: leer,
      detail: (ctx, W, Hc) => karte(ctx, W, Hc, m.name, ['Jemand hat das hier einfach fallen lassen.', 'Gehört eigentlich in den Mülleimer.'], '#636e72'),
      actions: () => [{ label: 'Aufheben und entsorgen', fn: () => { scene.remove(m.g); weg(m.id); schliessen(); blume(m.x, m.z); toast('Danke! Wo eben noch Müll lag, wächst jetzt etwas Schönes.'); } }] });
    unsichtbar(insts[m.id]); insts[m.id].mesh.rotation.x = -Math.PI / 2;
  }
  function blume(x, z) {
    const g = new THREE.Group(), y = ground(x, z); g.position.set(x, y, z); g.scale.setScalar(0.01);
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.35, 6), std(0x2d8a3e)); stiel.position.y = 0.175; g.add(stiel);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 4), std(0x3aa64c)); b.scale.set(1.6, 0.25, 0.7); b.position.set(s * 0.05, 0.12, 0); b.rotation.z = s * 0.4; g.add(b); }
    const farbe = [0xe84393, 0xfdcb6e, 0xe17055, 0xa29bfe][BLUMEN.length % 4];
    for (let k = 0; k < 6; k++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std(farbe, { r: 0.6 })); const a = k / 6 * Math.PI * 2; bl.position.set(Math.cos(a) * 0.045, 0.36, Math.sin(a) * 0.045); bl.scale.set(1, 0.4, 1); g.add(bl); }
    const mitte = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), std(0xf9ca24)); mitte.position.y = 0.37; g.add(mitte);
    scene.add(noCol(g)); BLUMEN.push({ g, t: 0 });
  }

  // ---------------------------------------------------------------- Zigaretten im Verdichterraum
  const zx = 161.3, zz = -43.15;
  const zig = new THREE.Group(); zig.position.set(zx, 0.012, zz); zig.rotation.y = 0.6;
  { const b = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.088), std(0xffffff, { r: 0.6 })); zig.add(b);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.023, 0.03), std(0xc0392b, { r: 0.5 })); r.position.z = -0.03; zig.add(r); }
  scene.add(noCol(zig));
  let zigaretten = 0;
  const imRaum = () => { const P = opt.walk && opt.walk.player; return P && P.x > 155.4 && P.x < 174.2 && P.z > -44.4 && P.z < -36.1; };
  const hud = document.createElement('button'); hud.id = 'eeZig'; hud.textContent = '🚬'; hud.title = 'Zigarette rauchen';
  hud.style.cssText = 'position:fixed;right:14px;bottom:120px;z-index:40;display:none;font-size:22px;background:rgba(20,30,40,.75);border:1px solid #636e72;border-radius:8px;padding:4px 8px;cursor:pointer';
  document.body.appendChild(hud);
  const tot = document.createElement('div');
  tot.style.cssText = 'position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;flex-direction:column;gap:18px;background:radial-gradient(circle,#7a1f00 0%,#1a0500 70%);color:#fff;font:20px Arial;text-align:center;padding:20px';
  tot.innerHTML = '<div style="font-size:64px">💥</div><div style="font-size:30px;font-weight:bold">Sie sind tot.</div><div>Die Verdichterstation wurde durch eine Explosion zerstört.</div><div style="font-size:14px;color:#fab1a0;max-width:520px">Im Verdichterraum herrscht Ex-Zone: offenes Feuer und Rauchen sind verboten. Zum Glück ist das nur eine Simulation.</div><button class="btn act" style="font-size:16px;padding:8px 18px">Noch einmal von vorn</button>';
  document.body.appendChild(tot);
  tot.querySelector('button').onclick = () => { tot.style.display = 'none'; zigaretten = 0; if (opt.walk) opt.walk.goTo('verdichter'); };
  function rauchen() {
    if (zigaretten <= 0) return;
    zigaretten--; schliessen();
    if (imRaum()) { tot.style.display = 'flex'; return; }
    toast(zigaretten > 0 ? 'Sie rauchen eine Zigarette. Gesund ist das nicht – aber wenigstens nicht im Ex-Bereich.' : 'Das war die letzte. Gute Gelegenheit, ganz aufzuhören.');
  }
  hud.onclick = rauchen;
  makeInst('ee_zig', { name: 'Zigarettenschachtel auf dem Boden', tag: 'Zigaretten', pos: [zx, 0.06, zz], size: 0.35, aspect: 1, res: 32, detailW: 640, detailAspect: 0.45, nolog: true,
    info: 'Hat wohl jemand verloren.', draw: leer,
    detail: (ctx, W, Hc) => karte(ctx, W, Hc, 'Zigarettenschachtel', ['Noch fast voll.', 'Wer die hier wohl verloren hat?'], '#c0392b'),
    actions: () => [
      { label: 'Einstecken', fn: () => { zigaretten = 19; scene.remove(zig); weg('ee_zig'); schliessen(); toast('Zigaretten eingesteckt (Knopf 🚬 rechts unten).'); } },
      { label: 'Gleich eine rauchen', fn: () => { zigaretten = 19; scene.remove(zig); weg('ee_zig'); rauchen(); } },
    ] });
  unsichtbar(insts.ee_zig); insts.ee_zig.mesh.rotation.x = -Math.PI / 2;

  // ---------------------------------------------------------------- Kiosk mit Gertrud
  const kx = 182, kz = -24, ky = ground(kx, kz);
  const kiosk = new THREE.Group(); kiosk.position.set(kx, ky, kz);
  const holz = std(0xc8a27a, { r: 0.8 }), rot = std(0xc0392b, { r: 0.7 }), weissK = std(0xf5f6fa, { r: 0.7 });
  const kb = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; kiosk.add(m); return m; };
  kb(2.6, 1.0, 2.2, holz, 0, 0.5, 0);                    // Unterbau mit Theke
  kb(2.6, 1.2, 0.1, holz, 0, 1.6, 1.05); kb(0.1, 1.2, 2.2, holz, -1.25, 1.6, 0); kb(0.1, 1.2, 2.2, holz, 1.25, 1.6, 0);
  kb(2.8, 0.12, 2.5, rot, 0, 2.26, -0.1);                 // Dach
  const mk = kb(2.7, 0.04, 0.7, rot, 0, 2.05, -1.35); mk.rotation.x = -0.35;   // Markise
  kb(2.6, 0.05, 0.45, weissK, 0, 1.03, -1.0);             // Thekenbrett
  { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d');
    x.fillStyle = '#fdcb6e'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#2d3436'; x.font = 'bold 54px "Comic Sans MS", cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("Gertruds Kiosk", 256, 50);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.42), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); s.position.set(0, 2.56, -1.06); s.rotation.y = Math.PI; kiosk.add(s); }
  // Gertrud
  { const kittel = std(0xa29bfe, { r: 0.8 }), haut2 = std(0xf2c29b, { r: 0.7 }), haar = std(0xb2bec3, { r: 0.9 });
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.7, 14), kittel); k.position.set(0, 1.35, -0.35); kiosk.add(k);
    const sch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.02), weissK); sch.position.set(0, 1.3, -0.6); kiosk.add(sch);
    const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), haut2); kopf.position.set(0, 1.85, -0.35); kiosk.add(kopf);
    const dutt = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), haar); dutt.position.set(0, 1.98, -0.27); kiosk.add(dutt);
    const ha = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), haar); ha.position.set(0, 1.86, -0.33); kiosk.add(ha);
    for (const s2 of [-1, 1]) { const br = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16), std(0x2d3436)); br.position.set(s2 * 0.05, 1.86, -0.47); kiosk.add(br); }
  }
  kiosk.rotation.y = 0; scene.add(kiosk);
  const SPRUECHE = [
    'Na, Kind, auch mal wieder hier? Brötchen sind frisch, der Kaffee ist stark.',
    'Der Gustav steht immer noch hinterm BHKW. Der hat seit 1987 nix gekauft.',
    'Die Möwen kriegen nix von mir. Die haben Hausverbot.',
    'Energy? Kind, das macht nicht wach. Das macht nur zappelig.',
    'Kalle schuldet mir auch noch Geld. Der schuldet allen Geld.',
    'Ohne Gaswarngerät lass ich nicht mal meinen Dackel in die Station.',
    'Mein Enkel lernt auch Umwelttechnologe. Der kann jetzt Bernoulli. Ich kann Brötchen.',
    'Wenn die Fackel brennt, gibt\'s Ärger, sagt der Chef. Ich sag: Wenn der Kaffee alle ist, gibt\'s Ärger.',
    'Rauchen? Hier draußen von mir aus. Da drin nur einmal.',
  ];
  let spruch = 'Moin! Was darf\'s sein?', sIdx = 0, tempoBis = 0;
  const tempo = (f, s, text) => { if (opt.walk) opt.walk.tempo = f; tempoBis = t + s; spruch = text; };
  makeInst('ee_kiosk', { name: 'Gertruds Kiosk', tag: 'Kiosk', pos: [kx, ky + 1.25, kz - 1.25], rotY: Math.PI, size: 1.4, aspect: 0.5, res: 32, detailW: 760, detailAspect: 0.62, nolog: true,
    info: 'Brötchen, Kaffee und Energy – und ein offenes Ohr.', draw: leer,
    detail: (ctx, W, Hc) => {
      ctx.fillStyle = '#2d3436'; ctx.fillRect(0, 0, W, Hc);
      ctx.fillStyle = '#fdcb6e'; ctx.font = `bold ${W * 0.05}px "Comic Sans MS", cursive`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('Gertruds Kiosk', W * 0.05, Hc * 0.05);
      ctx.fillStyle = '#dfe6e9'; ctx.font = `${W * 0.036}px "Comic Sans MS", cursive`;
      [['Brötchen (Käse/Mett)', '1,50 €'], ['Kaffee, schwarz', '1,20 €'], ['Energy 0,5 l', '2,50 €']].forEach(([a, b], i) => { const y = Hc * (0.2 + i * 0.09); ctx.textAlign = 'left'; ctx.fillText(a, W * 0.05, y); ctx.textAlign = 'right'; ctx.fillText(b, W * 0.5, y); });
      ctx.fillStyle = '#fff'; const bx = W * 0.05, by = Hc * 0.52, bw = W * 0.9, bh = Hc * 0.4;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.fill();
      ctx.fillStyle = '#2d3436'; ctx.font = `italic ${W * 0.038}px Arial`; ctx.textAlign = 'left';
      textZeilen(ctx, ['Gertrud: „' + spruch + '“'], bx + W * 0.03, by + Hc * 0.05, W * 0.05, bw - W * 0.06, by + bh - Hc * 0.03);
      ctx.fillStyle = '#a29bfe'; ctx.beginPath(); ctx.arc(W * 0.8, Hc * 0.22, W * 0.07, 0, 7); ctx.fill(); ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(W * 0.8, Hc * 0.2, W * 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = '#b2bec3'; ctx.beginPath(); ctx.arc(W * 0.8, Hc * 0.14, W * 0.03, 0, 7); ctx.fill();
    },
    actions: () => [
      { label: '🥖 Brötchen', fn: () => { spruch = ['Mit Mett, wie immer. Zwiebeln sind drauf.', 'Käse ist aus, nimm Mett.', 'Lass es dir schmecken, Kind.'][sIdx++ % 3]; } },
      { label: '☕ Kaffee', fn: () => tempo(1.6, 45, 'Schwarz und stark. Jetzt aber flott!') },
      { label: '🥤 Energy', fn: () => tempo(0.55, 45, 'Ich hab\'s dir gesagt. Jetzt ist dir flau, oder?') },
      { label: '💬 Quatschen', fn: () => { spruch = SPRUECHE[sIdx++ % SPRUECHE.length]; } },
    ] });
  unsichtbar(insts.ee_kiosk);

  // ---------------------------------------------------------------- Animation
  let t = 0;
  function update(dt) {
    t += dt;
    for (const b of BLUMEN) if (b.t < 1) { b.t = Math.min(1, b.t + dt / 2.5); const e = 1 - Math.pow(1 - b.t, 3); b.g.scale.setScalar(Math.max(0.01, e)); }
    if (tempoBis && t > tempoBis) { tempoBis = 0; if (opt.walk) opt.walk.tempo = 1; toast('Die Wirkung lässt nach.'); }
    hud.style.display = zigaretten > 0 && document.body.classList.contains('walking') ? 'block' : 'none';
    for (const f of FLUG) {
      const a = f.ph + t * f.w, x = f.cx + Math.cos(a) * f.r, z = f.cz + Math.sin(a) * f.r, y = ground(x, z) + f.hy + Math.sin(t * 0.7 + f.ph) * 2;
      f.m.g.position.set(x, y, z); f.m.g.rotation.y = -a + (f.w > 0 ? 0 : Math.PI); f.m.g.rotation.z = (f.w > 0 ? 1 : -1) * 0.25;
      const schlag = Math.sin(t * 1.3 + f.ph) > 0.4 ? Math.sin(t * 9 + f.ph) * 0.5 : 0.05;
      for (const [p, s] of f.m.fl) p.rotation.z = s * schlag;
      f.hit.position.copy(f.m.g.position);
    }
    const kp = Math.sin(t * 0.6) > 0.7 ? 0.9 : Math.sin(t * 0.37) > 0.8 ? -0.7 : 0;
    sitz.kopf.rotation.y += (kp - sitz.kopf.rotation.y) * Math.min(1, dt * 6);
  }

  // Klick auf eine kreisende Möwe in der Übersicht
  function pickMoewe(ray) { return ray.intersectObjects(hit, false).length > 0; }
  const MOEWE_INFO = { name: 'Silbermöwe (Larus argentatus)', kks: 'Bj. 2019 · IP 67 · nicht Ex-geschützt',
    text: 'Kreist über dem offenen Einbauabschnitt und hält Ausschau nach Essbarem. Möwen sind auf Deponien Stammgäste – deshalb wird der Einbaubereich täglich abgedeckt.',
    rows: [['Flughöhe', 'nach Lust und Laune'], ['Wartung', 'keine, putzt sich selbst'], ['Hersteller', 'Natur GmbH & Co. KG']] };
  return { update, pickMoewe, MOEWE_INFO, setWalk: (w) => { opt.walk = w; } };
}
