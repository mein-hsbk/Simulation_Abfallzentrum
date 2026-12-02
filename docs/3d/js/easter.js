// Kleine Entdeckungen am Rand: Gartenzwerg am BHKW, Möwen über der Deponie,
// Schwarzes Brett im Verdichterraum. Keine Wirkung auf Simulation, Protokoll oder Bewertung.
import * as THREE from 'three';
import { makeInstFactory, textZeilen, insts } from './instrumente.js';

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

  // ---------------------------------------------------------------- Animation
  let t = 0;
  function update(dt) {
    t += dt;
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
  return { update, pickMoewe, MOEWE_INFO };
}
