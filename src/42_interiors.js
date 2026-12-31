/* ============================== interiors: finishes, joinery, furniture, and the old convent ============================== */
// Wall finishes hang off the wall material: mat.userData.finish = { dado: material, dh: dado height, uv: metres per dado tile,
// cap: rail on top of it, skirt, cornice }. hollow() and partition() read it, so every room gets a proper bottom, middle and top.
function buildInteriorMaterials() {
  const S = o => new THREE.MeshStandardMaterial(o), P = (k, m, pbr, w) => { MAT[k] = m; if (pbr) applyPBR(m, m.map, { strength: pbr[0], vary: pbr[1], ao: pbr[2] }); weather(m, w || { stain: .12, grain: .04, relief: .0003 }); return m; };
  const tiles = (n, col, grout, j = 10, brick = false) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = grout; g.fillRect(0, 0, w, h); const s = w / n, sh = brick ? s / 2 : s; for (let r = 0; r * sh < h - 1; r++) for (let c = -1; c <= n; c++) { const x = c * s + (brick && r % 2 ? s / 2 : 0), k = rr(-j, j); g.fillStyle = `rgb(${col.map(v => clamp(v + k, 0, 255) | 0)})`; g.fillRect(x + 1.5, r * sh + 1.5, s - 3, sh - 3); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 1.5, r * sh + 1.5, s - 3, 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 1.5, r * sh + sh - 3.5, s - 3, 2); } });
  P('hallDado', S({ map: tiles(8, [104, 26, 30], '#3a1012'), roughness: .3 }), [.7, .15, .8]);
  P('blockWall', S({ map: tiles(3, [206, 200, 184], '#a9a493', 4, true), roughness: .75 }), [1.6, .15, .9]);
  P('blockDado', S({ map: tiles(3, [108, 28, 32], '#4a1418', 4, true), roughness: .5 }), [1.6, .15, .9]);
  P('lino', S({ map: canvasTex(256, 256, (g, w, h) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#b9ae94' : '#8d8a72'; g.fillRect(i * 128, j * 128, 128, 128); } speckle(g, w, h, 1800, ['#5a5644', '#e0d8c0'], [1, 3], [.08, .25]); }), roughness: .5 }), [.3, .2, .3]);
  P('acoustic', S({ map: canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, [196, 193, 182], 6, .05, 2); speckle(g, w, h, 1500, ['#8a877c', '#6a675e'], [1, 2.4], [.2, .5]); g.fillStyle = '#d8d6ce'; for (const p of [0, 128]) { g.fillRect(p, 0, 5, h); g.fillRect(0, p, w, 5); } g.fillStyle = 'rgba(0,0,0,.35)'; for (const p of [5, 133]) { g.fillRect(p, 0, 2, h); g.fillRect(0, p, w, 2); } }), roughness: .95, color: 0xf2eee2, emissive: 0x9a9a90, emissiveIntensity: .035 }), [1, .05, .6], { stain: .16, grain: .02, relief: 0, scale: .35 });
  P('steelDado', S({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#b9bec2'); gr.addColorStop(1, '#a4a9ae'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let j = -8; j < 16; j++) for (const s of [-1, 1]) { g.lineWidth = 4; g.strokeStyle = 'rgba(40,44,50,.55)'; g.beginPath(); g.moveTo(j * 32, s > 0 ? 0 : h); g.lineTo(j * 32 + 256, s > 0 ? h : 0); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(j * 32 + 4, s > 0 ? 0 : h); g.lineTo(j * 32 + 260, s > 0 ? h : 0); g.stroke(); } }), roughness: .28, metalness: .8 }), [1.2, .12, .5]);
  // raised-and-fielded panelling, drawn with its own bevel light
  const panel = (base, line, hi, grain) => canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, base, 9, .05, 2); if (grain) for (let i = 0; i < 150; i++) { g.strokeStyle = `rgba(20,8,2,${rr(.05, .2)})`; g.lineWidth = rr(.5, 1.6); const x = rr(0, w); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rr(-5, 5), h * .3, x + rr(-5, 5), h * .7, x + rr(-3, 3), h); g.stroke(); }
    for (const x of [14, 142]) for (const [i, a] of [[0, 1], [12, .6]]) { g.lineWidth = 3; g.strokeStyle = line; g.globalAlpha = a; g.strokeRect(x + i, 20 + i, 100 - i * 2, 216 - i * 2); g.strokeStyle = hi; g.beginPath(); g.moveTo(x + i + 2, 234 - i); g.lineTo(x + 98 - i, 234 - i); g.lineTo(x + 98 - i, 22 + i); g.stroke(); g.globalAlpha = 1; } });
  P('panel', S({ map: panel([74, 46, 30], 'rgba(10,4,2,.8)', 'rgba(190,140,96,.35)', true), roughness: .5 }), [1.6, .2, .9]);
  P('panelWhite', S({ map: panel([214, 208, 194], 'rgba(90,82,70,.6)', 'rgba(255,255,255,.7)', false), roughness: .5 }), [1.4, .15, .8]);
  P('laminate', S({ map: canvasTex(256, 128, (g, w, h) => { noiseFill(g, w, h, [184, 146, 100], 8, .03, 2); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(100,62,30,${rr(.06, .2)})`; g.lineWidth = rr(.5, 2); const y = rr(0, h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-5, 5), w * .7, y + rr(-5, 5), w, y + rr(-2, 2)); g.stroke(); } g.strokeStyle = 'rgba(30,20,60,.35)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(rr(20, 230), rr(20, 100), rr(3, 9), 0, rr(3, 6)); g.stroke(); } }), roughness: .38 }), [.3, .2, .2]);
  MAT.chairBlue = S({ color: 0x24344c, roughness: .42, side: THREE.DoubleSide }); MAT.chairRed = S({ color: 0x5e191c, roughness: .42, side: THREE.DoubleSide });
  P('oldPlaster', S({ map: canvasTex(512, 512, (g, w, h) => { noiseFill(g, w, h, [150, 142, 124], 30, .03, 4); for (let i = 0; i < 34; i++) { const x = rr(0, w), y = rr(0, h), r = rr(10, 74); g.fillStyle = `rgba(${pick(['122,104,86', '112,106,92', '134,124,106'])},.55)`; g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, q = r * rr(.6, 1.1); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } for (let i = 0; i < 40; i++) { const x = rr(0, w); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(28,34,24,.5)'); gr.addColorStop(rr(.3, .9), 'rgba(28,34,24,0)'); g.fillStyle = gr; g.fillRect(x, 0, rr(4, 22), h); } g.strokeStyle = 'rgba(20,16,12,.6)'; for (let i = 0; i < 12; i++) { let x = rr(0, w), y = rr(0, h); g.lineWidth = rr(.6, 2); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += rr(-22, 22), y += rr(4, 26)); g.stroke(); } }), roughness: .98 }), [2.4, .1, 1], { stain: .3, relief: .002 });
  P('flagstone', S({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#25231d'; g.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const s = w / 6, k = rr(-16, 16); g.fillStyle = `rgb(${96 + k | 0},${92 + k | 0},${80 + k | 0})`; g.beginPath(); const x = c * s, y = r * s, q = () => rr(1, 3.5); g.moveTo(x + q(), y + q()); g.lineTo(x + s - q(), y + q()); g.lineTo(x + s - q(), y + s - q()); g.lineTo(x + q(), y + s - q()); g.fill(); } speckle(g, w, h, 5000, ['#2c3320', '#12100c', '#a89f88'], [1, 4], [.1, .4]); }), roughness: .92 }), [2.2, .2, 1], { stain: .32, relief: .0014 });
  MAT.floorBoards = P('floorBoards', S({ map: TEX.wood, color: 0x8d7a66, roughness: .5 }), [1.2, .35, .7], { stain: .14, relief: .0005 });
  MAT.concrete2 = S({ color: 0x4a4a48, roughness: .95 }); MAT.clothWhite = S({ color: 0xd9d4c6, roughness: 1 }); MAT.metalWhite = S({ color: 0xc9cbc8, roughness: .35, metalness: .15 }); MAT.enamel = S({ color: 0xbdbbb0, roughness: .32 });
  MAT.exit = S({ map: textTex('EXIT', { w: 256, h: 96, size: 76, color: '#ff4a3a', bg: '#160606', letter: 8 }), emissive: 0xff2010, emissiveIntensity: .8 }); MAT.exit.emissiveMap = MAT.exit.map;
  MAT.skyPane = S({ color: 0x8fa0a8, emissive: 0xb8c6cc, emissiveIntensity: .7, roughness: .3 }); World.nightFns.push(n => { MAT.skyPane.emissiveIntensity = lerp(.7, .015, smooth(0, .8, n)); });
  MAT.cardboard = weather(S({ color: 0x8a6a46, roughness: 1 }), { stain: .15, grain: .06, relief: .0005 }); MAT.pumpkin = S({ color: 0x9c4a12, roughness: .6 }); MAT.cup = S({ color: 0x9c1218, roughness: .4 });
  MAT.sheet = weather(S({ color: 0xcfd2cf, roughness: 1 }), { stain: .1, grain: .1, relief: .002, scale: 3 });
  MAT.lantern = S({ color: 0xffe2b0, emissive: 0xffb060, emissiveIntensity: 1.1, roughness: .4 });
  // the ceilings above every room soak up more light than the walls, so the lamps no longer burn a white disc into them
  MAT.ceilPaint = weather(S({ map: TEX.plaster, color: 0xa8a498, roughness: 1 }), { stain: .12, grain: .03, relief: .0003 });
  MAT.hallWall.userData.finish = { dado: MAT.hallDado, dh: 1.2, uv: 1.2, cap: MAT.woodDark, skirt: MAT.black, cornice: MAT.trim };
  MAT.blockWall.userData.finish = { dado: MAT.blockDado, dh: 1.8, uv: 1.2, skirt: MAT.black };
  MAT.dinerWall.userData.finish = { dado: MAT.steelDado, dh: .98, uv: .98, cap: MAT.vinyl, skirt: MAT.black, cornice: MAT.chrome };
  MAT.chapelWall = P('chapelWall', S({ map: TEX.plaster, color: 0xb9ae98, roughness: .95 }), [1.4, .15, .6], { stain: .26, grain: .05, relief: .0008 });
  MAT.chapelWall.userData.finish = { dado: MAT.panel, dh: 1.5, uv: 1.5, cap: MAT.woodDark, skirt: MAT.woodDark };
}
function wallpaper(kind, base, ink) {
  const m = new THREE.MeshStandardMaterial({ roughness: .92, map: canvasTex(256, 256, (g, w, h) => {
    noiseFill(g, w, h, base, 7, .04, 2); g.fillStyle = g.strokeStyle = ink;
    if (kind === 'stripe') for (let i = 0; i < 4; i++) { g.globalAlpha = .4; g.fillRect(i * 64 + 6, 0, 24, h); g.globalAlpha = .7; g.fillRect(i * 64 + 34, 0, 2, h); }
    if (kind === 'floral') for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 64 + (r % 2 ? 48 : 16), y = r * 64 + 32; g.globalAlpha = .5; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 4, a, 0, TAU); g.fill(); } g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 12); g.quadraticCurveTo(x + 12, y + 22, x + 2, y + 34); g.stroke(); }
    if (kind === 'plain') { g.globalAlpha = .06; for (let i = 0; i < 400; i++) g.fillRect(rr(0, w), rr(0, h), rr(1, 3), rr(4, 14)); }
    g.globalAlpha = 1; }) });
  applyPBR(m, m.map, { strength: .5, vary: .1, ao: .3 }); weather(m, { stain: .2, grain: .04, relief: .0005 });
  m.userData.finish = { dado: kind === 'plain' ? null : MAT.panelWhite, dh: .85, uv: .85, cap: MAT.frame, skirt: MAT.frame, cornice: MAT.frame }; return m;
}
// One stretch of finished wall face. axis: the direction it runs; face: where the surface sits; inw: which way the room is.
function lineWall(B, axis, a, b, face, inw, y0, y1, mat, floorY = 0, top = 1e3) {
  const L = b - a, m = (a + b) / 2; y0 = Math.max(y0, floorY); y1 = Math.min(y1, top); if (L < .02 || y1 - y0 < .02) return;
  const put = (ya, yb, th, mt, uv) => { if (yb - ya < .01) return; const p = face + inw * th / 2, yc = (ya + yb) / 2; if (axis === 'x') B.box(L, yb - ya, th, mt, m, yc, p, 0, uv); else B.box(th, yb - ya, L, mt, p, yc, m, 0, uv); };
  const f = mat.userData.finish || {}, dt = f.dado ? floorY + f.dh : floorY;
  put(Math.max(y0, dt), y1, .02, mat, 1.2);
  if (f.dado && y0 < dt) { put(y0, Math.min(y1, dt), .035, f.dado, f.uv); if (f.cap && y1 >= dt) put(dt - .03, dt + .035, .065, f.cap, 1); }
  if (f.skirt && y0 <= floorY + .01) put(floorY, Math.min(y1, floorY + .13), .05, f.skirt, 1);
  if (f.cornice && y1 >= top - .01) put(top - .1, top, .07, f.cornice, 1);
}
// casing boards round a window, on the room side
function windowCasing(B, axis, c, w, b, t, face, inw, mat = MAT.frame) {
  const put = (al, y, len, h, th = .05) => { const p = face + inw * th / 2; if (axis === 'x') B.box(len, h, th, mat, c + al, y, p, 0, 1); else B.box(th, h, len, mat, p, y, c + al, 0, 1); };
  for (const s of [-1, 1]) put(s * (w / 2 + .045), (b + t) / 2, .09, t - b + .18); put(0, t + .045, w, .09); put(0, b - .07, w + .3, .05, .14); put(0, b - .14, w + .18, .09, .03);
}
// local frame for furniture: L.box(w,h,d,mat, x,y,z) with y up from the floor
function Loc(B, ox, oy, oz, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), W = (x, z) => [ox + x * c + z * s, oz - x * s + z * c];
  const L = { W, box(w, h, d, m, x, y, z, r = 0, uv = 1) { const [px, pz] = W(x, z); B.box(w, h, d, m, px, oy + y, pz, ry + r, uv); return L; },
    add(g, m, x, y, z, r = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) { const [px, pz] = W(x, z); B.add(g, m, M(px, oy + y, pz, ry + r, sx, sy, sz, rx, rz)); return L; },
    cyl(r0, r1, h, m, x, y, z, n = 10) { return L.add(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z); },
    col(x, z, w, d, h, y = 0, o = { noCam: true }) { const [px, pz] = W(x, z), q = Math.abs(s) > .7; addBoxC(px, pz, q ? d : w, q ? w : d, h, oy + y, o); return L; },
    flame(x, y, z) { const [px, pz] = W(x, z); World.flames.push(new THREE.Vector3(px, oy + y, pz)); return L; } };
  return L;
}
function schoolChair(B, x, y, z, ry, mat = MAT.chairBlue) {
  const L = Loc(B, x, y, z, ry); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.19, .18], [.19, .18]]) L.cyl(.011, .013, .44, MAT.chrome, a, .22, b, 6);
  for (const a of [-.17, .17]) L.add(new THREE.CylinderGeometry(.011, .011, .44, 6), MAT.chrome, a, .62, .2, 0, 1, 1, 1, .16); // seat faces -z, back at +z
  L.box(.42, .03, .4, mat, 0, .45, 0); L.box(.42, .025, .06, mat, 0, .44, -.21); L.add(new THREE.CylinderGeometry(.6, .6, .28, 10, 1, true, -.36, .72), mat, 0, .76, -.37);
}
function curtains(B, axis, c, w, b, t, face, inw, mat) {
  const strip = (al, cw) => { const g = new THREE.PlaneGeometry(cw, t - b + .5, 14, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((i % 15) * 1.7) * .035); g.computeVertexNormals(); const at = face + inw * .2, y = (t + b) / 2 - .08; B.add(g, mat, axis === 'x' ? M(c + al, y, at) : M(at, y, c + al, Math.PI / 2)); };
  for (const s of [-1, 1]) strip(s * (w / 2 + .05), .42); const rod = new THREE.CylinderGeometry(.015, .015, w + .8, 6); rod.rotateZ(Math.PI / 2); B.add(rod, MAT.gold, axis === 'x' ? M(c, t + .17, face + inw * .2) : M(face + inw * .2, t + .17, c, Math.PI / 2));
}
const _pics = {}; function pic(id, w, h, draw) { return _pics[id] || (_pics[id] = new THREE.MeshStandardMaterial({ map: canvasTex(w, h, draw, { repeat: false }), roughness: .75 })); }
function framed(B, mat, w, h, x, y, z, ry, frame = MAT.woodDark) { const L = Loc(B, x, y, z, ry); L.box(w + .08, h + .08, .025, frame, 0, 0, .012); L.add(new THREE.PlaneGeometry(w, h), mat, 0, 0, .028); }
const picSacred = () => pic('sacred', 128, 160, (g, w, h) => { noiseFill(g, w, h, [70, 52, 34], 16, .05, 2); g.fillStyle = '#caa24e'; g.beginPath(); g.arc(64, 56, 30, 0, TAU); g.fill(); g.fillStyle = '#6c4632'; g.beginPath(); g.ellipse(64, 60, 15, 20, 0, 0, TAU); g.fill(); g.fillStyle = '#33425e'; g.beginPath(); g.moveTo(22, 160); g.quadraticCurveTo(28, 82, 64, 80); g.quadraticCurveTo(100, 82, 106, 160); g.fill(); g.fillStyle = '#8c1c1c'; g.beginPath(); g.arc(64, 112, 9, 0, TAU); g.fill(); });
const picFamily = k => pic('fam' + k, 128, 96, (g, w, h) => { noiseFill(g, w, h, [96 + k * 8, 92, 84], 14, .05, 2); for (let i = 0; i < 3 + k % 2; i++) { const x = 26 + i * 25, y = 44 + (i % 2) * 8; g.fillStyle = ['#4a3428', '#7a5a44', '#a07a5c'][(i + k) % 3]; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.fillStyle = ['#2a3444', '#5a2226', '#3a4434', '#504636'][(i + k) % 4]; g.fillRect(x - 11, y + 9, 22, 50); } });
const picLamb = () => pic('lamb', 160, 128, (g, w, h) => { // Leo's drawing: a girl bound the way the lamb is in Zurbarán's Agnus Dei
  g.fillStyle = '#d9d0ba'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1c1814'; g.lineWidth = 1; for (let i = 0; i < 260; i++) { g.globalAlpha = rr(.2, .6); const x = rr(4, 156), y = rr(74, 122); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(4, 16), y - rr(1, 6)); g.stroke(); } g.globalAlpha = .9; g.lineWidth = 2; g.beginPath(); g.ellipse(76, 70, 42, 17, -.08, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(124, 78, 12, 10, .3, 0, TAU); g.stroke(); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(120 + rr(-12, 18), 72 + rr(-10, 14), rr(2, 5), 0, TAU); g.stroke(); } g.lineWidth = 3; for (const x of [84, 90, 96]) { g.beginPath(); g.moveTo(x, 82); g.lineTo(x + 7, 100); g.stroke(); } g.globalAlpha = 1; });
const picLions = () => pic('lions', 256, 160, (g, w, h) => { g.fillStyle = '#4e1417'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,170,.22)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = 26 + i * 25, y = 74 + (i % 2) * 10; g.fillStyle = ['#8a5c42', '#c99a78', '#5a3626', '#dcb498'][i % 4]; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.fillStyle = i === 4 ? '#e2dccf' : '#1a1012'; g.fillRect(x - 9, y + 8, 18, 60); } g.fillStyle = '#e4cf96'; g.font = '700 22px Georgia,serif'; g.textAlign = 'center'; g.fillText('LIONS DANCE 2004', w / 2, 34); });

/* ---------- the main hall: what goes in the rooms ---------- */
function dressHall(B, F, C, zp) {
  const zn = -55.67;
  // open classroom doors, folded back against the partition, with a pane of wired glass
  for (const cx of [-19, 19]) { const L = Loc(B, cx + .68, F, zp - .12, -Math.PI / 2 + .25); L.box(1.2, 2.44, .05, MAT.panel, .6, 1.22, 0, 0, 1.2); L.box(.3, .8, .06, MAT.glassDark, .95, 1.75, 0); L.add(new THREE.SphereGeometry(.035, 8, 6), MAT.gold, 1.1, 1.0, .06); }
  // corridor: exit signs, extinguishers, class photographs, benches under the memorial, a statue of Our Lady
  B.box(.62, .26, .06, MAT.black, 0, C - .75, -33.9, 0, 1); B.add(new THREE.PlaneGeometry(.56, .21), MAT.exit, M(0, C - .75, -33.935, Math.PI));
  for (const s of [-1, 1]) { B.box(.06, .26, .62, MAT.black, s * 39.6, C - .4, -41.5, 0, 1); for (const q of [-1, 1]) B.add(new THREE.PlaneGeometry(.56, .21), MAT.exit, M(s * 39.6 + q * .036, C - .4, -41.5, q * Math.PI / 2)); }
  for (const x of [-9.2, 9.2]) { const L = Loc(B, x, F, zp + .1); L.cyl(.07, .07, .42, MAT.vinyl, 0, 1.0, .1); L.cyl(.025, .04, .09, MAT.black, 0, 1.25, .1); }
  for (let i = 0; i < 2; i++) for (const s of [-1, 1]) framed(B, i === 1 ? picLions() : picFamily(i + (s > 0 ? 3 : 0)), 1.0, .62, s * 9.9, F + 2.0, [-49.6, -54.8][i], s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (const s of [-1, 1]) { const L = Loc(B, s * 6.6, F, -54.9); L.box(2.2, .06, .45, MAT.laminate, 0, .46, 0); for (const a of [-.9, .9]) L.box(.06, .44, .4, MAT.metal, a, .22, 0); L.col(0, 0, 2.2, .45, .5);
    framed(B, picSacred(), .8, 1.0, s * 6.6, F + 2.3, zn + .02, 0, MAT.gold); }
  // the two rooms
  for (const cx of [-19, 19]) {
    const chem = cx > 0, R = Loc(B, cx, F, 0);
    // window wall: radiators, casings; back of the room: boards and maps
    for (const wx of chem ? [15, 23] : [-25, -13]) { const L = Loc(B, wx, F, zn + .12); for (let k = 0; k < 11; k++) L.box(.07, .55, .14, MAT.enamel, -.55 + k * .11, .4, 0); L.cyl(.02, .02, .5, MAT.enamel, .68, .25, 0, 6); }
    const W = Loc(B, cx - 8.88, F, -52.2, Math.PI / 2), E = Loc(B, cx + 8.88, F, -52.2, -Math.PI / 2); // both walls, facing into the room
    if (!chem) {
      // bookcase of battered Bibles and catechisms
      W.box(2.6, 1.9, .03, MAT.woodDark, 0, .95, .02); for (const a of [-1.3, 0, 1.3]) W.box(.04, 1.9, .34, MAT.woodDark, a, .95, .19); for (let r = 0; r < 5; r++) W.box(2.6, .035, .34, MAT.woodDark, 0, .06 + r * .46, .19);
      const cols = [MAT.black, MAT.red, MAT.fabricBrown, MAT.fabricGreen, MAT.fabricBlue]; for (let r = 0; r < 4; r++) { let a = -1.26; while (a < 1.2) { const t = rr(.03, .065), h = rr(.24, .36); if (Math.abs(a) > .06 && Math.random() > .06) W.box(t - .004, h, rr(.18, .24), pick(cols), a + t / 2, .08 + r * .46 + h / 2, .17); a += t; } } W.col(0, .19, 2.6, .36, 1.9, 0, null);
      framed(B, picLamb(), 1.1, .88, ...[cx + 8.9, F + 2.0, -53.2], -Math.PI / 2); signPlane(B, 'ZURBARÁN · AGNUS DEI · c. 1635', .9, .1, cx + 8.88, F + 1.42, -53.2, -Math.PI / 2, { size: 40, color: '#2a2420', bg: '#efe8d8' });
      framed(B, picSacred(), .7, .9, cx + 8.9, F + 2.1, -50.8, -Math.PI / 2, MAT.gold);
    } else {
      // lab bench down the wall: sinks, glassware, gas taps, a skeleton key of the elements
      W.box(4.8, .82, .62, MAT.panelWhite, 0, .43, .33, 0, .82); W.box(4.9, .05, .7, MAT.black, 0, .88, .35); W.col(0, .35, 4.9, .7, .92, 0, null);
      for (let k = 0; k < 9; k++) { const a = -2.1 + k * .5; if (k % 3 === 1) { W.add(new THREE.ConeGeometry(.08, .18, 12, 1, true), MAT.glass, a, 1.0, .3); W.cyl(.022, .022, .1, MAT.glass, a, 1.13, .3); W.cyl(.055, .075, .05, k > 4 ? MAT.tealNeon : MAT.amber, a, .94, .3); } else if (k % 3 === 2) { W.cyl(.05, .05, .2, MAT.glassDark, a, 1.01, .22); W.cyl(.05, .05, .16, MAT.amber, a + .13, .99, .22); } else { W.cyl(.012, .012, .3, MAT.chrome, a, 1.05, .2); W.box(.03, .03, .16, MAT.chrome, a, 1.19, .27); } }
      const pt = pic('ptable', 512, 320, (g, w, h) => { g.fillStyle = '#efe9d8'; g.fillRect(0, 0, w, h); const c = ['#c98a7a', '#d8b86a', '#8aa87a', '#7a9ab0', '#a88ab0']; for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) { if (r === 0 && k > 0 && k < 17 || r < 3 && r > 0 && k > 1 && k < 12) continue; g.fillStyle = c[(k * 3 + r) % 5 | 0]; g.fillRect(16 + k * 27, 46 + r * 34, 24, 31); g.fillStyle = '#1a1a1a'; g.fillRect(21 + k * 27, 60 + r * 34, 11, 7); } g.font = '700 22px Arial'; g.fillText('PERIODIC TABLE OF THE ELEMENTS', 60, 32); });
      framed(B, pt, 2.4, 1.5, cx + 8.9, F + 2.0, -52.2, -Math.PI / 2);
    }
    // 2004: a television strapped to a cart, a projector on another, a flag, a bin, a clock, the teacher's desk
    { const L = Loc(B, cx - 6.9, F, zn + .95, .5); for (const a of [-.36, .36]) for (const b of [-.24, .24]) L.cyl(.015, .015, 1.25, MAT.metal, a, .66, b, 6); for (const y of [.1, .66, 1.28]) L.box(.8, .03, .56, MAT.black, 0, y, 0); L.box(.68, .54, .46, MAT.black, 0, 1.57, -.02); L.add(new THREE.PlaneGeometry(.54, .4), MAT.screen, 0, 1.59, .215); L.box(.44, .1, .32, MAT.metal, 0, .74, 0); L.box(.8, .02, .5, MAT.vinyl, 0, 1.72, 0, 0, 1); L.col(0, 0, .8, .7, 1.8); }
    { const L = Loc(B, cx - 1.6, F, zn + 1.7); L.box(.5, .7, .5, MAT.metalLight, 0, .36, 0); L.box(.42, .16, .42, MAT.enamel, 0, .8, 0); L.cyl(.015, .015, .5, MAT.metal, -.18, 1.12, -.18, 6); L.box(.18, .1, .18, MAT.black, 0, 1.36, -.05); L.col(0, 0, .5, .5, .9); }
    { const L = Loc(B, cx + 7.8, F, zn + .4); L.cyl(.014, .014, 2.4, MAT.gold, 0, 1.2, 0, 6); const fg = pic('flag', 96, 160, (g, w, h) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#cfc8ba' : '#7e1d20'; g.fillRect(i * w / 9, 0, w / 9 + 1, h); } g.fillStyle = '#22304e'; g.fillRect(0, 0, w * .55, h * .45); }); fg.side = THREE.DoubleSide; const c = new THREE.CylinderGeometry(.1, .2, 1.15, 12, 1, true); L.add(c, fg, .05, 1.72, .04); }
    { const L = Loc(B, cx + 3.6, F, zn + 1.8); L.box(.34, .02, .24, MAT.paper, -.3, .775, .05, .2); L.box(.2, .06, .28, MAT.red, .45, .79, 0, -.15); L.cyl(.04, .035, .1, MAT.enamel, .15, .81, -.1); L.cyl(.035, .03, .1, MAT.black, .3, .81, -.2); schoolChair(B, cx + 3.6, F, zn + .85, Math.PI, MAT.chairRed); }
    R.cyl(.16, .13, .34, MAT.metal, 1.9, .17, zn + .5, 12); B.add(new THREE.CircleGeometry(.2, 24), new THREE.MeshStandardMaterial({ map: TEX.clock, roughness: .5 }), M(cx + 3.6, F + 3.2, zn + .03)); B.add(new THREE.TorusGeometry(.21, .02, 6, 24), MAT.black, M(cx + 3.6, F + 3.2, zn + .03));
    // notebooks on some desks, one bag nobody has claimed
    for (const [r, c] of [[0, 1], [1, 3], [2, 0], [2, 4], [0, 4]]) R.box(.2, .015, .26, (r + c) % 2 ? MAT.red : MAT.fabricBlue, -5 + c * 2.1, .775, zn + 2.75 + r * 1.3, .2 * (r - 1));
    { const L = Loc(B, cx - 5.55, F, zn + 3.3, .4); L.box(.32, .42, .2, MAT.fabricBlue, 0, .21, 0); L.box(.24, .2, .08, MAT.fabricBlue, 0, .15, .13); }
  }
}

/* ---------- the chapel: roof timbers, statues, stations ---------- */
function dressChapel(B, x, z, w, d, h) {
  const th = Math.atan(.8333), mx = x;
  for (const s of [-1, 1]) B.add(boxGeo(w - .6, .08, 10.1, 1.6), MAT.woodDark, M(mx, 13.06, z + s * 3.85, 0, 1, 1, 1, s * th));
  for (let i = 0; i < 6; i++) { const tx = x - 15 + i * 6 + (i === 5 ? -.6 : 0);
    for (const s of [-1, 1]) { B.add(boxGeo(.3, .4, 9.9, 1), MAT.woodDark, M(tx, 12.72, z + s * 3.85, 0, 1, 1, 1, s * th)); B.box(.62, h, .16, MAT.stone, tx, h / 2, z + s * (d / 2 - .37), 0, 2); B.box(.74, .22, .26, MAT.trim, tx, 6.9, z + s * (d / 2 - .42), 0, 1);
      B.add(boxGeo(.22, .26, 2.9, 1), MAT.woodDark, M(tx, 8.0, z + s * 6.65, 0, 1, 1, 1, s * -.78)); } // braces
    B.box(.3, .36, d - .6, MAT.woodDark, tx, 9.1, z, 0, 1); B.box(.26, 6.4, .26, MAT.woodDark, tx, 12.4, z, 0, 1);
    if (i < 5) for (const s of [-1, 1]) for (const k of [2.6, 5.2]) if (i === 0) B.box(w - .6, .2, .2, MAT.woodDark, mx, 16.0 - .8333 * k, z + s * k, 0, 1); }
  // lanterns on chains down the nave
  for (const lx of [-9, -3, 3, 9]) for (const s of [-1, 1]) { B.add(new THREE.CylinderGeometry(.012, .012, 3.6, 5), MAT.black, M(x + lx, 7.2, z + s * 3.3)); B.add(new THREE.CylinderGeometry(.17, .11, .46, 6), MAT.lantern, M(x + lx, 5.15, z + s * 3.3)); B.add(new THREE.ConeGeometry(.24, .2, 6), MAT.metal, M(x + lx, 5.48, z + s * 3.3)); B.add(new THREE.CylinderGeometry(.13, .06, .07, 6), MAT.metal, M(x + lx, 4.89, z + s * 3.3)); }
  // the runner, worn pale down the middle
  const run = pic('runner', 64, 512, (g, W, H) => { noiseFill(g, W, H, [96, 20, 24], 14, .06, 2); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(.25, 'rgba(180,130,110,0)'); gr.addColorStop(.5, 'rgba(180,130,110,.28)'); gr.addColorStop(.75, 'rgba(180,130,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#b08a48'; g.fillRect(3, 0, 3, H); g.fillRect(W - 6, 0, 3, H); }); run.roughness = 1; applyPBR(run, run.map, { strength: 1.4, vary: .05, ao: .6 });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 26.6), run); rm.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rm.position.set(x + 2.1, .072, z); rm.receiveShadow = true; World.group.add(rm);
  // sanctuary: second step, altar frontal, tabernacle, pulpit, lectern, choir stalls, two statues
  const ax = x - w / 2 + 2.2; B.box(2.6, .2, 5.2, MAT.trim, ax - .1, .55, z, 0, 1); B.box(1.24, .5, 3.46, MAT.clothWhite, ax, 1.4, z, 0, 1); B.box(1.26, .06, 3.48, MAT.gold, ax, 1.17, z); B.box(.02, .5, .1, MAT.gold, ax + .63, 1.34, z); B.box(.02, .1, .36, MAT.gold, ax + .63, 1.44, z);
  B.box(.42, .55, .5, MAT.gold, ax - .35, 1.9, z, 0, 1); B.add(new THREE.ConeGeometry(.34, .22, 4), MAT.gold, M(ax - .35, 2.28, z, Math.PI / 4)); B.box(.32, .06, .46, MAT.red, ax + .2, 1.66, z + .1, .12, 1);
  B.box(.12, 6, 5.4, MAT.fabric, x - w / 2 + .42, 3.6, z, 0, 1); // dossal behind the cross
  { const L = Loc(B, x - w / 2 + 4.0, .45, z + 4.3, Math.PI / 2 - .35); L.add(new THREE.CylinderGeometry(.62, .5, 1.05, 8), MAT.panel, 0, 1.05, 0); L.cyl(.16, .24, .55, MAT.woodDark, 0, .27, 0); L.add(new THREE.BoxGeometry(.6, .04, .42), MAT.woodDark, 0, 1.66, .42, 0, 1, 1, 1, .35); L.box(.5, .05, .32, MAT.red, 0, 1.72, .4); L.col(0, 0, 1.2, 1.2, 1.6); }
  { const L = Loc(B, x - w / 2 + 4.0, .45, z - 3.0, Math.PI / 2 + .3); L.box(.1, 1.05, .1, MAT.gold, 0, .52, 0); L.box(.44, .04, .3, MAT.gold, 0, .02, 0); L.add(new THREE.BoxGeometry(.52, .04, .4), MAT.gold, 0, 1.1, 0, 0, 1, 1, 1, .45); }
  for (const s of [-1, 1]) { const L = Loc(B, x - w / 2 + 1.35, .45, z + s * 5.9, Math.PI / 2 - s * .5); L.box(.8, .95, .8, MAT.trim, 0, .47, 0); const pts = [[.34, 0], [.32, .3], [.25, .9], [.21, 1.25], [.24, 1.45], [.1, 1.6], [0, 1.62]].map(p => new THREE.Vector2(...p)); L.add(new THREE.LatheGeometry(pts, 20), MAT.stoneDark, 0, .95, 0); L.add(new THREE.SphereGeometry(.115, 14, 10), MAT.stoneDark, 0, 2.68, .02, 0, 1, 1.2, 1); L.add(new THREE.SphereGeometry(.165, 14, 10, 0, TAU, 0, Math.PI * .62), MAT.stoneDark, 0, 2.69, -.03); for (const q of [-1, 1]) L.add(new THREE.CylinderGeometry(.045, .06, .5, 8), MAT.stoneDark, q * .13, 2.1, .2, 0, 1, 1, 1, .9, q * .45); L.col(0, 0, .8, .8, 2.6, 0, null); L.cyl(.04, .04, .22, MAT.candle, .3, 1.06, .32); L.flame(.3, 1.2, .32); }
  // stations of the cross, hymn board, holy water by the door, kneelers and hymnals in the pews
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const tx = x - 9 + i * 6, L = Loc(B, tx, 2.6, z + s * (d / 2 - .46), s > 0 ? Math.PI : 0); L.box(.46, .62, .05, MAT.woodDark, 0, 0, 0); L.box(.34, .5, .04, MAT.trim, 0, 0, .02); L.box(.03, .32, .04, MAT.woodDark, .02, .02, .05, 0); L.box(.2, .03, .04, MAT.woodDark, .02, .1, .05); L.add(new THREE.SphereGeometry(.03, 8, 6), MAT.stoneDark, -.06, .02, .05); L.box(.05, .16, .03, MAT.stoneDark, -.06, -.1, .05); }
  { const hb = pic('hymns', 128, 200, (g, W, H) => { g.fillStyle = '#1a120c'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8dcc0'; g.font = '700 50px Georgia,serif'; g.textAlign = 'center'; ['114', '328', '13'].forEach((t, k) => g.fillText(t, W / 2, 56 + k * 60)); }); framed(B, hb, .5, .78, x - 12.6, 3.0, z + d / 2 - .36, Math.PI); }
  for (const s of [-1, 1]) { B.add(new THREE.CylinderGeometry(.24, .1, .16, 12), MAT.stone, M(x + 15.2, 1.05, z + s * 2.2)); B.add(new THREE.CylinderGeometry(.08, .16, 1, 10), MAT.stone, M(x + 15.2, .5, z + s * 2.2)); }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const px = x - 6 + i * 2.2, pz = z + s * 3.9; B.box(.14, .08, 5, MAT.fabric, px - .5, .2, pz, 0, 1); B.box(.05, .16, 5, MAT.woodDark, px + .39, .72, pz, 0, 1); for (let k = 0; k < 5; k++) if ((i * 3 + k) % 4) B.box(.05, .2, .15, k % 2 ? MAT.red : MAT.black, px + .4, .84, pz - 2 + k, 0, 1); }
}

/* ---------- the gym ---------- */
function dressGym(B, x, z, w, d, h) {
  // open-web joists, a duct, high-bay lights in black housings
  for (let i = 0; i < 6; i++) { const jx = x - 14 + i * 5.6; for (const y of [h - .25, h - .95]) B.box(.12, .1, d - .5, MAT.metal, jx, y, z, 0, 1); for (let k = 0; k < 17; k++) B.add(boxGeo(.05, .95, .05, 1), MAT.metal, M(jx, h - .6, z - 12 + k * 1.5, 0, 1, 1, 1, k % 2 ? .72 : -.72)); }
  { const g = new THREE.CylinderGeometry(.42, .42, w - 3, 16); g.rotateZ(Math.PI / 2); B.add(g, MAT.metalLight, M(x, h - 1.4, z + 7.6)); for (let i = 0; i < 7; i++) { const r = new THREE.TorusGeometry(.43, .025, 6, 18); B.add(r, MAT.metal, M(x - 14 + i * 4.6, h - 1.4, z + 7.6, Math.PI / 2)); B.box(.4, .1, .3, MAT.black, x - 12 + i * 4.6, h - 1.84, z + 7.6, 0, 1); } }
  // clerestory windows seen from inside
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const wx = x - 12 + i * 4, fz = z + s * (d / 2 - .27); B.add(new THREE.PlaneGeometry(2.6, 1.4), MAT.skyPane, M(wx, 7.6, fz, s > 0 ? Math.PI : 0)); for (const a of [-1.3, -.43, .43, 1.3]) B.box(.06, 1.5, .06, MAT.metal, wx + a, 7.6, fz - s * .02, 0, 1); for (const a of [-.7, 0, .7]) B.box(2.7, .06, .06, MAT.metal, wx, 7.6 + a, fz - s * .02, 0, 1); }
  // bleachers: planks over dark risers, an aisle, a rail
  for (let i = 0; i < 4; i++) { const y = .45 * (4 - i), rz = z - d / 2 + 1 + i * .9; B.box(28, .05, .34, MAT.court, x, y + .035, rz + .28, 0, 2); B.box(28, .3, .04, MAT.black, x, y - .2, rz + .455, 0, 1); B.box(1.1, .06, .92, MAT.concreteSolid, x, y + .06, rz, 0, 1); }
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) B.add(new THREE.CylinderGeometry(.025, .025, .95, 8), MAT.metal, M(x + s * 14, .45 * (4 - i) + .47, z - d / 2 + 1 + i * .9)); B.add(boxGeo(.05, .05, 3.0, 1), MAT.metal, M(x + s * 14, 2.05, z - d / 2 + 2.35, 0, 1, 1, 1, .463)); }
  // wall pads, backboards with a painted square, nets
  for (const [px, pz, ry] of [[x + w / 2 - .3, z - 2.4, -Math.PI / 2], [x + w / 2 - .3, z - .1, -Math.PI / 2], [x - w / 2 + .3, z - 4, Math.PI / 2], [x - w / 2 + .3, z + 4, Math.PI / 2]]) for (let k = 0; k < 2; k++) B.add(boxGeo(1.08, 2, .1, 1), MAT.vinyl, M(px, 1.15, pz + (k - .5) * 1.12, ry));
  const net = pic('net', 128, 64, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#e8e4d8'; g.lineWidth = 2; for (let i = -4; i < 20; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8 + 32, H); g.moveTo(i * 8 + 32, 0); g.lineTo(i * 8, H); g.stroke(); } }); net.alphaTest = .3; net.transparent = true; net.side = THREE.DoubleSide;
  for (const s of [-1, 1]) { const bx = x + s * (w / 2 - 1.27); for (const [a, y, ww, hh] of [[0, 3.72, .6, .04], [0, 3.26, .6, .04], [-.3, 3.49, .04, .46], [.3, 3.49, .04, .46]]) B.box(.02, hh, ww, MAT.vinyl, bx, y, z + a, 0, 1); B.add(new THREE.CylinderGeometry(.225, .14, .42, 14, 1, true), net, M(x + s * (w / 2 - 1.5), 2.83, z)); for (const a of [-.6, .6]) B.box(1.0, .06, .06, MAT.metal, x + s * (w / 2 - .72), 3.8, z + a, 0, 1); }
  // scoreboard: the last game nobody finished
  const sb = pic('score', 512, 200, (g, W, H) => { g.fillStyle = '#0c0d0e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7e1d20'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#d8d2c0'; g.font = '700 24px Arial'; g.textAlign = 'center'; g.fillText('HOME', 100, 44); g.fillText('GUEST', 412, 44); g.fillText('PERIOD', 256, 128); g.fillStyle = '#ff5a30'; g.font = '700 72px "Courier New",monospace'; g.fillText('00', 100, 118); g.fillText('00', 412, 118); g.fillText('11:52', 256, 88); g.font = '700 44px "Courier New",monospace'; g.fillText('4', 256, 172); }); sb.emissiveMap = sb.map; sb.emissive = new THREE.Color(0xffffff); sb.emissiveIntensity = .7;
  B.box(4.2, 1.7, .2, MAT.black, x, 5.3, z - d / 2 + .36, 0, 1); B.add(new THREE.PlaneGeometry(4.1, 1.6), sb, M(x, 5.3, z - d / 2 + .47));
  B.add(new THREE.PlaneGeometry(.7, .26), MAT.exit, M(x - w / 2 + .27, 3.95, z, Math.PI / 2)); B.add(new THREE.PlaneGeometry(.7, .26), MAT.exit, M(x, 3.55, z + d / 2 - .27, Math.PI));
  // the corner the Lions live in: stacked mats, a boom box, pom-poms, bags
  { const L = Loc(B, x - w / 2 + 2, .06, z + d / 2 - 1.8); for (let k = 0; k < 4; k++) L.box(2.2, .11, 1.3, k % 2 ? MAT.fabricBlue : MAT.vinyl, rr(-.05, .05), .06 + k * .115, 0, rr(-.03, .03)); L.col(0, 0, 2.2, 1.3, .5); L.box(.62, .22, .2, MAT.black, .2, .62, 0, .2); for (const a of [-.2, .2]) L.add(new THREE.CylinderGeometry(.08, .08, .02, 14), MAT.metalLight, .2 + a, .62, .11, .2, 1, 1, 1, Math.PI / 2); for (const a of [1.7, 2.3]) { L.box(.55, .28, .28, a > 2 ? MAT.vinyl : MAT.black, a, .14, .2, a); } for (let k = 0; k < 5; k++) L.add(new THREE.IcosahedronGeometry(.16, 0), k % 2 ? MAT.gold : MAT.vinyl, -.8 + k * .22, .62, -.3 + (k % 2) * .2, k); }
}

/* ---------- houses on Maple Row ---------- */
const HOUSE_LOOK = [
  { paper: ['stripe', [196, 186, 160], '#8a7a58'], curtain: 0x5e2226, quilt: 0x6e2a2e, sofa: 'fabricBrown' }, { paper: ['plain', [182, 190, 180], '#5a6a5a'], curtain: 0x8a8268, quilt: 0x8a9a86, sofa: 'fabricGreen' },
  { paper: ['floral', [190, 178, 158], '#7a5a58'], curtain: 0xa89c80, quilt: 0x5a5470, sofa: 'fabricBlue' }, { paper: ['plain', [196, 180, 150], '#6a5a3a'], curtain: 0x4a5a48, quilt: 0x7a5a3a, sofa: 'fabricBrown' },
  { paper: ['floral', [178, 172, 150], '#6a6a48'], curtain: 0xb0a68e, quilt: 0xb8b4a6, sofa: 'fabricGreen' }, { paper: ['stripe', [170, 178, 186], '#4a5a70'], curtain: 0x2e3a4e, quilt: 0x2e3e5a, sofa: 'fabricBlue' },
  { paper: ['floral', [188, 160, 128], '#7a3a28'], curtain: 0x7a3a22, quilt: 0x6e3448, sofa: 'fabricBrown' }, { paper: ['stripe', [190, 178, 180], '#8a6070'], curtain: 0x6a4656, quilt: 0x8a5a6a, sofa: 'fabricGreen' }
];
// lx runs along the front, lz toward the street; f turns the whole plan round for the far side of the road
function furnishHouse(B, x, z, f, name, i, wall) {
  const T = Loc(B, x, .06, z, f < 0 ? Math.PI : 0), look = HOUSE_LOOK[i], sofa = MAT[look.sofa], cur = weather(new THREE.MeshStandardMaterial({ color: look.curtain, roughness: 1, side: THREE.DoubleSide }), { stain: .15, relief: .002, scale: 3 });
  const part = (axis, a0, a1, fixed, gaps = []) => { const wx = v => x + v * f, wz = v => z + v * f, m = axis === 'x' ? wx : wz, n = axis === 'x' ? wz : wx, [p, q] = [m(a0), m(a1)].sort((a, b) => a - b); partition(B, axis, p, q, n(fixed), .06, 2.9, wall, gaps.map(g => ({ ...g, c: m(g.c) })), .12); };
  const rug = (cx, cz, w, d, m, uv = 1) => { const [px, pz] = T.W(cx, cz), r = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(w, d), uv, uv > 1 ? uv * d / w : 1), m); r.rotation.x = -Math.PI / 2; r.position.set(px, .075, pz); r.receiveShadow = true; World.group.add(r); };
  const chair = (cx, cz, r) => { const c = Math.cos(r), s = Math.sin(r), at = (w, h, d, a, y, b) => T.box(w, h, d, MAT.woodDark, cx + a * c + b * s, y, cz - a * s + b * c, r); at(.42, .04, .42, 0, .45, 0); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) at(.04, .44, .04, a, .22, b); for (const a of [-.18, .18]) at(.04, .55, .04, a, .74, .19); for (const y of [.68, .82, .96]) at(.36, .06, .02, 0, y, .19); };
  const light = (lx, ly, lz, col, it, dist, fl = 0) => { const [px, pz] = T.W(lx, lz); addLightSource(px, ly, pz, col, it, dist, false, fl); };
  const facing = r => r + (f < 0 ? Math.PI : 0), hang = (m, w, h, lx, ly, lz, r, fr) => { const [px, pz] = T.W(lx, lz); framed(B, m, w, h, px, ly, pz, facing(r), fr); };
  // ---- living room
  rug(-3.0, 1.1, 3.4, 2.5, MAT.carpet);
  T.box(.9, .22, 2.1, sofa, -4.75, .22, .95).box(.24, .62, 2.1, sofa, -5.08, .58, .95); for (const s of [-1, 1]) { T.box(.86, .4, .22, sofa, -4.77, .4, .95 + s * 1.12); T.add(new THREE.CylinderGeometry(.12, .12, .86, 10), sofa, -4.77, .6, .95 + s * 1.12, 0, 1, 1, 1, 0, Math.PI / 2); T.box(.66, .16, .96, sofa, -4.68, .41, .95 + s * .49, s * .015); T.add(boxGeo(.14, .42, .42, 1), cur, -4.88, .68, .95 + s * .72, s * .2, 1, 1, 1, 0, .28); } T.col(-4.8, .95, 1, 2.6, .9);
  T.box(.62, .04, 1.1, MAT.woodDark, -3.3, .42, .95).box(.54, .02, 1.0, MAT.woodDark, -3.3, .16, .95); for (const a of [-.26, .26]) for (const b of [-.48, .48]) T.box(.05, .4, .05, MAT.woodDark, -3.3 + a, .2, .95 + b); T.col(-3.3, .95, .62, 1.1, .45);
  T.box(.2, .02, .28, MAT.paper, -3.3, .45, 1.2, .3).box(.05, .025, .18, MAT.black, -3.2, .45, .85, .5).cyl(.04, .035, .09, MAT.enamel, -3.42, .485, .62);
  // television on its cabinet, VCR blinking, tapes underneath
  T.box(.5, .52, 1.25, MAT.woodDark, -.85, .28, .95).box(.02, .2, .52, MAT.black, -1.105, .36, .66).box(.4, .06, .4, MAT.black, -.88, .575, .95).box(.55, .52, .66, MAT.black, -.83, .87, .95).box(.03, .46, .6, MAT.metal, -1.11, .87, .95); { const [px, pz] = T.W(-1.128, .95); B.add(new THREE.PlaneGeometry(.5, .37), MAT.screen, M(px, .94, pz, facing(-Math.PI / 2))); } T.box(.01, .015, .06, MAT.tealNeon, -1.09, .575, .85); for (let k = 0; k < 6; k++) T.box(.2, .03, .11, MAT.black, -1.0, .3 + k * .031, 1.25, rr(-.1, .1)); T.col(-.85, .95, .55, 1.3, 1.1);
  T.add(new THREE.CylinderGeometry(.006, .006, .5, 4), MAT.chrome, -.8, 1.36, .85, 0, 1, 1, 1, .4).add(new THREE.CylinderGeometry(.006, .006, .5, 4), MAT.chrome, -.8, 1.36, 1.05, 0, 1, 1, 1, -.4);
  // floor lamp, side table with a phone and photographs
  T.cyl(.02, .02, 1.5, MAT.gold, -5, .76, 2.75, 6).cyl(.14, .16, .03, MAT.gold, -5, .02, 2.75, 16).add(new THREE.CylinderGeometry(.13, .24, .28, 16, 1, true), MAT.lampGlass, -5, 1.6, 2.75); light(-4.9, 1.5, 2.75, 0xffb870, 10, 9);
  T.box(.45, .04, .45, MAT.woodDark, -5.05, .56, -.72).cyl(.03, .04, .54, MAT.woodDark, -5.05, .28, -.72).box(.2, .06, .2, MAT.black, -5.05, .61, -.72, .3).box(.05, .04, .22, MAT.black, -5.05, .66, -.72, .3); T.col(-5.05, -.72, .45, .45, .6);
  hang(picFamily(i), .8, .58, -5.31, 1.75, .95, Math.PI / 2, MAT.gold); hang(picFamily(i + 2), .3, .24, -5.31, 1.6, -.1, Math.PI / 2); hang(picFamily(i + 5), .24, .3, -5.31, 1.9, -.5, Math.PI / 2);
  // ---- kitchen: base units, sink, stove, wall units, fridge with things stuck to it; its own lino
  rug(-2.0, -2.75, 6.6, 2.2, MAT.lino, 7);
  T.box(2.0, .84, .58, MAT.panelWhite, -4.3, .46, -3.5, 0, .84).box(1.2, .84, .58, MAT.panelWhite, -1.9, .46, -3.5, 0, .84).box(2.04, .05, .64, MAT.formica, -4.3, .905, -3.49).box(1.24, .05, .64, MAT.formica, -1.9, .905, -3.49).box(2.0, .72, .34, MAT.panelWhite, -4.3, 1.95, -3.65, 0, .72).box(1.2, .72, .34, MAT.panelWhite, -1.9, 1.95, -3.65, 0, .72);
  T.box(.78, .9, .62, MAT.enamel, -2.9, .46, -3.48).box(.66, .34, .02, MAT.glassDark, -2.9, .42, -3.16).box(.6, .02, .03, MAT.chrome, -2.9, .68, -3.14).box(.78, .18, .06, MAT.enamel, -2.9, 1.0, -3.76).box(.78, .16, .5, MAT.enamel, -2.9, 1.72, -3.58); for (const a of [-.19, .19]) for (const b of [-.14, .14]) T.add(new THREE.TorusGeometry(.085, .012, 5, 16), MAT.black, -2.9 + a, .925, -3.47 + b, 0, 1, 1, 1, Math.PI / 2); for (let k = 0; k < 4; k++) T.add(new THREE.CylinderGeometry(.02, .02, .03, 8), MAT.black, -3.14 + k * .16, 1.0, -3.71, 0, 1, 1, 1, Math.PI / 2);
  T.add(new THREE.SphereGeometry(.1, 12, 8, 0, TAU, 0, Math.PI * .6), MAT.chrome, -2.71, 1.0, -3.6).box(.5, .02, .38, MAT.chrome, -4.4, .935, -3.48).box(.42, .015, .3, MAT.metal, -4.4, .94, -3.48).cyl(.012, .012, .22, MAT.chrome, -4.4, 1.04, -3.7, 6).box(.02, .02, .16, MAT.chrome, -4.4, 1.15, -3.63);
  T.box(.24, .18, .15, MAT.chrome, -1.6, 1.02, -3.55, .1).cyl(.05, .05, .16, MAT.clothWhite, -5.0, 1.0, -3.6).cyl(.045, .045, .13, MAT.clothWhite, -4.88, .99, -3.62).cyl(.04, .035, .09, MAT.vinyl, -3.7, .975, -3.4).cyl(.09, .09, .02, MAT.enamel, -3.88, .94, -3.45).box(.02, .3, .22, MAT.woodDark, -3.5, 1.07, -3.72);
  T.box(.78, 1.78, .68, MAT.enamel, -.82, .92, -3.45).box(.8, .012, .69, MAT.black, -.82, 1.32, -3.45).box(.03, .3, .04, MAT.chrome, -1.13, 1.1, -3.09).box(.03, .22, .04, MAT.chrome, -1.13, 1.52, -3.09); hang(picFamily(i + 1), .12, .1, -.85, 1.6, -3.095, 0, MAT.paper); hang(picSacred(), .09, .12, -.62, 1.55, -3.095, 0, MAT.paper);
  T.col(-2.95, -3.5, 4.8, .68, .95).col(-.82, -3.45, .8, .7, 1.8); light(-2.6, 2.1, -2.7, 0xffe8c4, 7, 7);
  // ---- dining table under a glass pendant
  T.box(1.25, .045, .85, MAT.woodDark, .55, .75, -1.35); for (const a of [-.54, .54]) for (const b of [-.34, .34]) T.box(.06, .73, .06, MAT.woodDark, .55 + a, .365, -1.35 + b); T.col(.55, -1.35, 1.2, .8, .78); chair(.2, -2.05, Math.PI); chair(.95, -2.02, Math.PI + .2); chair(.25, -.62, 0); chair(.98, -.66, -.15);
  T.cyl(.006, .006, .75, MAT.black, .55, 2.5, -1.35, 4).add(new THREE.SphereGeometry(.2, 16, 8, 0, TAU, 0, Math.PI / 2), MAT.lampGlass, .55, 1.96, -1.35).cyl(.12, .07, .09, MAT.enamel, .5, .82, -1.3); for (let k = 0; k < 4; k++) T.add(new THREE.SphereGeometry(.045, 8, 6), k % 2 ? MAT.vinyl : MAT.pumpkin, .5 + Math.cos(k * 1.6) * .055, .88, -1.3 + Math.sin(k * 1.6) * .055); light(.55, 1.8, -1.35, 0xffcf98, 9, 9);
  // ---- stairs up along the side wall, into the dark
  const n = 13, rise = 2.86 / n, run = .2, sx = 4.72, z0 = -1.0;
  for (let k = 0; k < n; k++) { const y = rise * (k + 1), sz = z0 - k * run; T.box(1.14, .035, run + .035, MAT.woodDark, sx, y - .017, sz + .012).box(1.14, rise, .02, MAT.frame, sx, y - rise / 2 - .02, sz + run / 2 - .01).box(1.14, Math.max(.02, y - .04), run, MAT.frame, sx, (y - .04) / 2, sz); T.box(.026, .86, .026, MAT.frame, sx - .55, y + .43, sz); T.box(.62, .012, run + .02, cur, sx, y + .006, sz + .012); }
  { const len = Math.hypot(n * run, 2.86), a = Math.atan2(2.86, n * run); T.add(boxGeo(.06, .06, len, 1), MAT.woodDark, sx - .55, 2.86 / 2 + .86 + rise, z0 - (n - 1) * run / 2, 0, 1, 1, 1, a).box(.1, 1.15, .1, MAT.woodDark, sx - .55, .58, z0 + .18).add(new THREE.SphereGeometry(.07, 10, 8), MAT.woodDark, sx - .55, 1.2, z0 + .18); }
  T.box(1.26, .02, 2.1, MAT.black, sx, 2.83, -2.78).box(.08, .16, 2.2, MAT.frame, sx - .66, 2.78, -2.78).box(1.3, .16, .08, MAT.frame, sx, 2.78, -1.7); T.col(sx, z0 - 1.25, 1.2, 2.75, 3, 0, null);
  // crucifix, mirror by the stairs, coat hooks and shoes at the front door
  T.box(.05, .42, .03, MAT.woodDark, 2.9, 2.05, -3.79).box(.25, .05, .03, MAT.woodDark, 2.9, 2.14, -3.79); T.box(.9, .06, .03, MAT.woodDark, -2.75, 1.7, 3.79); for (const [a, m] of [[-.3, cur], [0, MAT.black], [.3, sofa]]) { T.box(.03, .04, .08, MAT.gold, -2.75 + a, 1.68, 3.74); if (a) T.add(new THREE.CylinderGeometry(.05, .17, .8, 8, 1), m, -2.75 + a, 1.28, 3.7, 0, 1, 1, .5); } for (const [a, r] of [[-3.0, .1], [-2.86, -.05], [-2.5, .3], [-2.38, .2]]) T.box(.09, .08, .26, a < -2.7 ? MAT.black : MAT.fabricBrown, a, .04, 3.6, r); rug(-1.5, 3.35, .8, .5, MAT.fabricBrown);
  // ---- bedroom, front corner
  part('z', .4, 3.85, 2.05, [{ c: 1.2, w: .9, h: 2.1 }]); part('x', 2.05, 5.35, .4);
  { const L = Loc(B, ...(([px, pz]) => [px, .06, pz])(T.W(2.0, .78)), (f < 0 ? Math.PI : 0) + Math.PI + .3); L.box(.86, 2.06, .04, MAT.panelWhite, .43, 1.03, 0, 0, 1); L.add(new THREE.SphereGeometry(.03, 8, 6), MAT.gold, .8, 1.0, .05); }
  rug(3.6, 2.3, 1.5, 2.2, MAT.carpet);
  const quilt = weather(new THREE.MeshStandardMaterial({ color: look.quilt, roughness: 1 }), { stain: .2, relief: .003, scale: 2.5 }), sick = name === 'FRANKLIN';
  T.box(1.2, .3, 2.1, sick ? MAT.metalWhite : MAT.woodDark, 4.55, .2, 1.58).box(1.12, .2, 2.02, MAT.clothWhite, 4.55, .44, 1.58).box(1.24, sick ? .7 : 1.05, .06, sick ? MAT.metalWhite : MAT.woodDark, 4.55, .52, .52).box(1.24, .55, .05, sick ? MAT.metalWhite : MAT.woodDark, 4.55, .28, 2.64); T.col(4.55, 1.58, 1.24, 2.1, .6);
  T.add(new THREE.SphereGeometry(1, 16, 10), MAT.sheet, 4.55, .57, .82, 0, .36, .085, .2); if (!sick) T.box(1.18, .07, 1.4, quilt, 4.55, .555, 1.92).box(1.2, .22, 1.4, quilt, 4.55, .45, 1.93);
  T.box(.42, .5, .4, MAT.woodDark, 3.62, .25, .66).cyl(.05, .07, .2, MAT.enamel, 3.62, .6, .62).add(new THREE.CylinderGeometry(.07, .13, .15, 14, 1, true), MAT.lampGlass, 3.62, .76, .62); T.col(3.62, .66, .42, .4, .7); light(3.62, .95, .9, sick ? 0xffc890 : 0xffb870, sick ? 6 : 4.5, 6, sick ? .08 : 0);
  // desk under the front window with a family PC, still dialled in
  T.box(1.2, .04, .55, MAT.laminate, 3.3, .74, 3.5).box(.04, .72, .5, MAT.laminate, 2.72, .37, 3.5).box(.36, .72, .5, MAT.laminate, 3.7, .37, 3.5).box(.42, .38, .36, MAT.clothWhite, 3.2, .97, 3.52).box(.46, .03, .18, MAT.clothWhite, 3.2, .775, 3.28).box(.2, .42, .44, MAT.clothWhite, 3.0, .22, 3.5); { const aim = pic('aim', 160, 120, (g, w, h) => { g.fillStyle = '#26527e'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d4c8'; g.fillRect(16, 12, 104, 92); g.fillStyle = '#1a3a8a'; g.fillRect(16, 12, 104, 10); g.fillStyle = '#fff'; g.fillRect(20, 26, 96, 48); g.font = '700 7px Arial'; for (const [k, [c, t]] of [['#c01818', 'xoLiOnGrLxo: r u there'], ['#1838c0', 'gr8ce0fgod: im here'], ['#1838c0', 'gr8ce0fgod: im always here']].entries()) { g.fillStyle = c; g.fillText(t, 22, 36 + k * 12); } g.fillStyle = '#f0c020'; g.fillRect(128, 14, 26, 86); }); aim.emissiveMap = aim.map; aim.emissive = new THREE.Color(0xffffff); aim.emissiveIntensity = .9; const [px, pz] = T.W(3.2, 3.335); B.add(new THREE.PlaneGeometry(.32, .25), aim, M(px, 1.05, pz, facing(Math.PI))); } T.col(3.3, 3.5, 1.2, .55, .76); { const [px, pz] = T.W(3.2, 2.85); schoolChair(B, px, .06, pz, facing(0), MAT.chairRed); }
  T.box(.5, .95, 1.0, MAT.woodDark, 5.08, .48, 3.3); for (const y of [.2, .48, .76]) T.box(.02, .24, .92, MAT.panel, 4.825, y, 3.3, 0, 1); T.col(5.08, 3.3, .5, 1, .95); T.cyl(.03, .03, .14, MAT.glassDark, 5.05, 1.03, 3.1).cyl(.025, .025, .1, MAT.vinyl, 5.0, 1.01, 3.25).box(.16, .12, .12, MAT.vinyl, 5.1, 1.02, 3.55);
  T.box(.05, .34, .03, MAT.woodDark, 4.55, 1.9, .475).box(.2, .05, .03, MAT.woodDark, 4.55, 1.97, .475);
  // curtains on the windows that face the road, the side and the back
  for (const [lx, w] of [[1.2, 1.2], [3.6, 1.2], [-4, 1.1]]) curtains(B, 'x', x + lx * f, w, .95, 2.3, z + f * 3.83, -f, cur); curtains(B, 'x', x + 1.6 * f, 1.2, 1.1, 2.3, z - f * 3.83, f, cur);
  // ---- what makes it theirs
  if (name === 'FRANKLIN') { // Grace's room, turned into a sickroom, turned into a shrine
    vigil(() => {
    T.cyl(.012, .012, 1.8, MAT.chrome, 5.2, .92, .72, 6).box(.16, .24, .05, MAT.glass, 5.2, 1.68, .76).box(.4, .03, .4, MAT.metalWhite, 3.72, .66, 1.4).box(.4, .03, .4, MAT.metalWhite, 3.72, .22, 1.4).box(.3, .1, .26, MAT.black, 3.72, .29, 1.4).box(.34, .28, .28, MAT.enamel, 3.72, .82, 1.4).box(.012, .2, .24, MAT.black, 3.546, .83, 1.4).box(.06, .012, .28, MAT.chrome, 3.72, .975, 1.4); for (const a of [-.18, .18]) for (const b of [-.18, .18]) T.cyl(.012, .012, .66, MAT.chrome, 3.72 + a, .33, 1.4 + b, 6).cyl(.025, .025, .03, MAT.black, 3.72 + a, .02, 1.4 + b, 8); T.col(3.72, 1.4, .42, .42, 1.0);
    const mon = pic('monitor', 128, 96, (g, w, h) => { g.fillStyle = '#04110a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#38e07a'; g.lineWidth = 2; g.beginPath(); for (let q = 0; q <= w; q++) { const p = q % 42; g.lineTo(q, 40 - (p === 14 ? 24 : p === 16 ? -10 : p > 22 && p < 30 ? 4 : 0)); } g.stroke(); g.fillStyle = '#38e07a'; g.font = '700 22px Arial'; g.fillText('52', 90, 84); g.fillStyle = '#e8c040'; g.fillText('97%', 8, 84); }); mon.emissiveMap = mon.map; mon.emissive = new THREE.Color(0xffffff); mon.emissiveIntensity = 1.3; const [px, pz] = T.W(3.536, 1.4); B.add(new THREE.PlaneGeometry(.22, .18), mon, M(px, .9, pz, facing(-Math.PI / 2)));
    hang(picSacred(), .5, .64, 3.0, 1.8, .475, 0, MAT.gold); hang(picLions(), .8, .5, 5.31, 1.75, .8, -Math.PI / 2);
    for (let k = 0; k < 16; k++) { const a = k / 15, cx = 3.85 + (k % 2) * .14, cz = 1.95 + a * .75, h = .06 + (k % 3) * .05; T.cyl(.03, .035, h, MAT.candle, cx, h / 2 + .01, cz, 8); if (k % 3) T.flame(cx, h + .05, cz); }
    for (let k = 0; k < 22; k++) T.add(new THREE.SphereGeometry(.05, 6, 5), k % 4 ? MAT.flowers : MAT.vinyl, 4.55 + rr(-.6, .6), .08 + rr(0, .06), 2.85 + rr(-.1, .14));
    });
    chair(3.3, 2.05, -Math.PI / 2); World.graceBed = { x: T.W(4.55, 2.3)[0], z: T.W(4.55, 2.3)[1], yaw: f < 0 ? Math.PI : 0, y: .06 + .66 };
    { const g = new THREE.SphereGeometry(1, 28, 16, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, Math.pow(Math.max(0, p.getY(k)), .45) * (1 + noise2(p.getX(k) * 5, p.getZ(k) * 5) * .12)); g.scale(.52, .33, .92); g.computeVertexNormals(); const m = new THREE.Mesh(g, MAT.sheet), [bx, bz] = T.W(4.55, 1.86); m.position.set(bx, .06 + .52, bz); m.castShadow = m.receiveShadow = true; m.visible = false; World.group.add(m); World.graceSheet = m; }
    const [sx2, sz2] = T.W(3.3, 1.9); PLACES.grace_bed = { x: sx2, z: sz2, r: 1.7, label: "Grace's room" };
  }
  if (name === 'BUTLER') { hang(picLions(), 1.1, .68, .2, 1.8, -3.79, 0, MAT.gold); for (let k = 0; k < 5; k++) { const h = .16 + (k % 3) * .06; T.cyl(.03, .045, h, MAT.gold, -.8, 1.16 + h / 2, .7 + k * .11, 8); } hang(picLions(), .8, .5, 5.31, 1.8, 1.0, -Math.PI / 2); }
  if (name === 'MILLER') { for (const a of [-.3, .3]) for (const b of [-.55, .55]) T.box(.04, .95, .04, MAT.frame, 2.6 + a, .48, 2.95 + b * .8); for (let k = 0; k < 9; k++) for (const a of [-.3, .3]) T.box(.015, .5, .015, MAT.frame, 2.6 + a, .66, 2.55 + k * .1); T.box(.56, .1, .84, MAT.clothWhite, 2.6, .42, 2.95); T.col(2.6, 2.95, .6, .95, .95); }
  if (name === 'ANDERSON') { for (const [a, b, r, y] of [[-2.0, 3.3, .1, .2], [-.4, 3.45, -.2, .2], [-.38, 3.42, .25, .58], [1.5, 3.3, .1, .2]]) { T.box(.5, .38, .42, MAT.cardboard, a, y, b, r); T.box(.505, .385, .06, MAT.paper, a, y, b, r); } hang(picLamb(), .34, .27, 2.115, 1.65, 2.2, Math.PI / 2, MAT.paper); hang(picLamb(), .3, .24, 2.115, 1.3, 2.5, Math.PI / 2, MAT.paper); for (let k = 0; k < 5; k++) { const h = .22 + (k % 3) * .1; T.box(.03, h, .02, MAT.woodDark, -5.29, 2.3 - (k % 2) * .3, 1.75 + k * .18).box(.02, .03, h * .6, MAT.woodDark, -5.29, 2.35 - (k % 2) * .3, 1.75 + k * .18); } }
  if (name === 'KOWALSKI') { for (let k = 0; k < 4; k++) T.box(.34, .1 + k * .12, .26, MAT.paper, -.1 + k * .4, .05 + k * .06, 3.5, rr(-.2, .2)); }
  if (name === 'MAXWELL') { for (let k = 0; k < 6; k++) T.cyl(.06, .06, .008, MAT.gold, 5.3, 1.7 - (k % 2) * .14, .7 + k * .14, 12).box(.012, .3, .03, k % 2 ? MAT.vinyl : MAT.fabricBlue, 5.31, 1.9 - (k % 2) * .14, .7 + k * .14); T.add(new THREE.SphereGeometry(.1, 12, 8), MAT.fabricBrown, 3.0, .12, 2.9, .4, 1.6, 1, 1); T.box(.6, .3, .3, MAT.fabricBlue, -.3, .16, 3.4, .2); }
  if (name === 'ZAKARIA') { T.box(.16, .1, .3, MAT.black, -3.3, .5, .95, .4).cyl(.05, .05, .1, MAT.black, -3.3, .51, 1.15); hang(pic('rug', 96, 128, (g, w, h) => { g.fillStyle = '#5a1c1c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 6; k++) { g.strokeStyle = ['#c8963c', '#24344c', '#d8c8a0'][k % 3]; g.lineWidth = 3; g.strokeRect(6 + k * 7, 6 + k * 9, w - 12 - k * 14, h - 12 - k * 18); } }), 1.1, 1.5, .1, 1.7, -3.79, 0, MAT.gold); }
  if (name === 'DELANEY') { for (const a of [0, .14]) { T.add(new THREE.CylinderGeometry(.014, .014, 1.2, 6), MAT.metalLight, .3 + a, .62, 3.62, 0, 1, 1, 1, .12); T.box(.2, .04, .05, MAT.black, .3 + a, 1.22, 3.7); } hang(picLions(), .8, .5, 5.31, 1.8, 1.0, -Math.PI / 2); }
}

/* ---------- Devil's House: what is left of the old convent ---------- */
// The debutante ball: strings of bulbs, paper lanterns, balloons and a punch table. Hidden except on the night.
function buildBall() {
  const G = new THREE.Group(), B = new Batch(), x = 62, bulbs = [], wire = new THREE.MeshBasicMaterial({ color: 0x15130f }), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.45, .7) });
  const paper = new THREE.MeshStandardMaterial({ color: 0xf2ead8, emissive: 0xffc890, emissiveIntensity: .55, roughness: 1 }), cloth = MAT.clothWhite, bal = [MAT.paper, MAT.vinyl, MAT.gold];
  for (let r = 0; r < 7; r++) { const bx = x - 12 + r * 4; let px = null; for (let k = 0; k <= 26; k++) { const t = k / 26, z = -12.4 + t * 24.8, y = 7.4 - 2.2 * Math.sin(t * Math.PI) - .25 * Math.abs(Math.sin(t * Math.PI * 3)); if (px) { const dy = y - px[0], dz = z - px[1], l = Math.hypot(dy, dz); B.add(new THREE.CylinderGeometry(.008, .008, l, 4), wire, M(bx, (y + px[0]) / 2, (z + px[1]) / 2, 0, 1, 1, 1, Math.atan2(dz, dy))); } px = [y, z]; B.add(new THREE.SphereGeometry(.055, 6, 5), glow, M(bx, y - .07, z)); }
    if (r % 2) for (const z of [-5, 0, 5]) { const y = 4.6 + (z ? .5 : 0); B.add(new THREE.SphereGeometry(.34, 14, 10), paper, M(bx, y, z, 0, 1, .82, 1)); } }
  for (const s of [-1, 1]) for (let c = 0; c < 4; c++) { const cx = x + 6 + c * 2.6, cz = 12.1, n = 7; if (s < 0) continue; for (let k = 0; k < n; k++) { const bx = cx + rr(-.35, .35), by = 2.2 + rr(0, .9), bz = cz - rr(0, .4); B.add(new THREE.SphereGeometry(.17, 10, 8), bal[k % 3], M(bx, by, bz, 0, 1, 1.18, 1)); B.add(new THREE.CylinderGeometry(.003, .003, by, 3), wire, M((bx + cx) / 2, by / 2, bz)); } }
  B.box(4.4, .8, .95, cloth, x + 10, .46, 11.0, 0, 1); B.add(new THREE.SphereGeometry(.24, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), MAT.glass, M(x + 10, 1.12, 11)); B.add(new THREE.CylinderGeometry(.2, .16, .1, 16), MAT.vinyl, M(x + 10, 1.0, 11)); for (let k = 0; k < 16; k++) B.add(new THREE.CylinderGeometry(.035, .028, .09, 8), k % 3 ? MAT.paper : MAT.cup, M(x + 8.2 + (k % 8) * .17, .91, 10.8 + (k > 7 ? .2 : 0)));
  B.flush(G, false); G.visible = false; return G;
}
function buildDevilsHouse(B) {
  const x0 = -49, x1 = -31, z0 = -173.4, z1 = -158.6, dx = -38.5, cx = -40, cz = -165, t = .7, R = mulberry32(17);
  const fl = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(x1 - x0, z1 - z0), 5, 4), MAT.flagstone); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, .035, (z0 + z1) / 2); fl.receiveShadow = true; World.group.add(fl);
  FLOORS.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, s: 'concrete', open: true }); FOOTPRINTS.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 });
  // walls: a metre at a time, each course broken off at its own height, tall lancet windows with nothing in them
  const wall = (axis, a0, a1, fixed, hi, wins, gap) => {
    for (let a = a0; a < a1 - .01; a += .5) { const c = a + .25; if (gap && Math.abs(c - gap) < 1.75) continue;
      const edge = Math.min(c - a0, a1 - c), n = noise2(c * .24 + fixed, fixed * .7) * .5 + .5, h = hi * (.5 + n * .5) + 1.3 * smooth(2.6, .4, edge) + R() * .22, w = wins.some(q => Math.abs(q - c) < .7);
      const put = (ya, yb) => { if (yb - ya < .05) return; const yc = (ya + yb) / 2, off = (R() - .5) * .03; for (const [th, m, o] of [[t, MAT.stoneDark, 0], [.04, MAT.oldPlaster, (fixed < (axis === 'x' ? cz : cx) ? 1 : -1) * (t / 2 + .02)]]) { if (m === MAT.oldPlaster && (yb > h - .1 && R() < .35)) continue; if (axis === 'x') B.box(.51, yb - ya, th, m, c, yc, fixed + off + o, 0, 2); else B.box(th, yb - ya, .51, m, fixed + off + o, yc, c, 0, 2); } };
      if (w) { put(0, 1.5); put(4.1, h); } else put(0, h); }
    for (const q of wins) if (axis === 'x') B.box(1.7, .18, t + .16, MAT.stone, q, 1.5, fixed, 0, 2); else B.box(t + .16, .18, 1.7, MAT.stone, fixed, 1.5, q, 0, 2);
    const seg = (a, b) => { if (axis === 'x') addCollider(a, b, fixed - t / 2, fixed + t / 2, 0, 3); else addCollider(fixed - t / 2, fixed + t / 2, a, b, 0, 3); }; if (gap) { seg(a0, gap - 1.75); seg(gap + 1.75, a1); } else seg(a0, a1);
  };
  wall('x', x0, x1, z0, 7.2, [-45.1, -40, -34.9]); wall('x', x0, x1, z1, 5, [-45.1], dx); wall('z', z0, z1, x0, 5.6, [-169, -163]); wall('z', z0, z1, x1, 4.4, [-169.7, -162.2]);
  // the doorway: jambs, a pointed arch, the doors long gone
  for (const s of [-1, 1]) { B.box(.55, 3.4, .95, MAT.stone, dx + s * 1.85, 1.7, z1, 0, 2); const g = new THREE.TorusGeometry(2.25, .26, 6, 12, Math.PI / 2.9); if (s > 0) g.rotateY(Math.PI); B.add(g, MAT.stone, M(dx - s * .4 * -1, 3.25, z1)); }
  signPlane(B, 'CONVENT OF THE SACRED HEART · 1911', 2.2, .22, dx - 4.3, 1.9, z1 + .4, 0, { size: 30, color: '#1c1a16', bg: '#77705f' });
  // columns down the nave, two still carrying an arch; beams where the roof was
  for (const s of [-1, 1]) for (const [i, zz] of [-161.6, -168.6].entries()) { const h = i ? 5.2 : 2.2 + (s > 0 ? 1.1 : 0), px = cx + s * 5.2; B.add(new THREE.CylinderGeometry(.34, .38, h, 14), MAT.stoneDark, M(px, h / 2, zz)); B.box(1, .3, 1, MAT.stoneDark, px, .15, zz, 0, 2); if (i) B.box(.95, .3, .95, MAT.stone, px, h, zz, 0, 2); addCircleC(px, zz, .42, 6); }
  { const g = new THREE.TorusGeometry(5.2, .26, 7, 24, Math.PI); g.scale(1, .42, 1); B.add(g, MAT.stoneDark, M(cx, 5.35, -168.6)); }
  for (let i = 0; i < 5; i++) { const zz = -172.6 + i * 1.0; B.add(boxGeo(i === 3 ? 11 : 17.6, .24, .2, 1), MAT.woodDark, M(i === 3 ? -43 : cx, 6.0 + R() * .2 - (i === 3 ? .8 : 0), zz, 0, 1, 1, 1, 0, i === 3 ? -.2 : (R() - .5) * .04)); }
  for (const lx of [-46, -43.6, -36.8, -34]) B.add(boxGeo(.1, .1, 4.4, 1), MAT.woodDark, M(lx, 6.2, -171, R() * .1));
  for (let i = 0; i < 46; i++) { const a = R() * TAU, side = i % 4, px = side < 2 ? (side ? x0 + 1 + R() * 1.4 : x1 - 1 - R() * 1.4) : x0 + 1 + R() * 16, pz = side < 2 ? z0 + 1 + R() * 13 : side === 2 ? z0 + 1 + R() : z1 - .9 - R() * .6; if (Math.abs(px - dx) < 2.4 && pz > -161) continue; const s = .1 + R() * .26; B.add(new THREE.DodecahedronGeometry(s, 0), i % 3 ? MAT.stoneDark : MAT.brick, M(px, s * .5, pz, a, 1, .7, 1)); }
  // altar, the cross hung the wrong way up as a joke, candles, cups
  { const L = Loc(B, cx, .03, -171.6); L.box(5, .22, 2.4, MAT.stoneDark, 0, .11, 0, 0, 2).box(2.5, .85, .95, MAT.stone, 0, .64, 0, 0, 2).box(2.9, .16, 1.15, MAT.stoneDark, 0, 1.14, 0, 0, 2); L.col(0, 0, 2.9, 1.2, 1.2, 0, null); addBoxC(cx, -171.6, 5, 2.4, .25, 0, { noCam: true });
    L.box(.16, 2.8, .1, MAT.woodDark, 0, 3.4, -1.3).box(1.5, .16, .1, MAT.woodDark, 0, 2.65, -1.29);
    for (let k = 0; k < 11; k++) { const h = .08 + R() * .28, lx = -1.3 + k * .26 + R() * .08, lz = -.35 + R() * .5; L.cyl(.035, .045, h, MAT.candle, lx, 1.22 + h / 2, lz, 8); L.flame(lx, 1.26 + h, lz); } L.cyl(.05, .035, .12, MAT.cup, .5, 1.28, .38).cyl(.05, .035, .12, MAT.cup, -.7, 1.28, .42).cyl(.13, .09, .1, MAT.gold, 0, 1.27, .3); }
  // graffiti, one of them older than the rest
  const spray = (id, W, H, draw) => { const m = pic(id, W, H, (g, w, h) => { g.clearRect(0, 0, w, h); draw(g, w, h); }); m.transparent = true; m.depthWrite = false; m.roughness = .7; m.polygonOffset = true; m.polygonOffsetFactor = -4; return m; };
  B.add(new THREE.PlaneGeometry(4.6, 1.5), spray('dh', 768, 256, (g, w, h) => { g.fillStyle = '#7a0f12'; g.font = 'italic 700 96px Georgia,serif'; g.textAlign = 'center'; g.fillText("DEVIL'S HOUSE", w / 2, 130); for (let i = 0; i < 22; i++) g.fillRect(rr(40, w - 40), 100, rr(1, 4), rr(20, 130)); }), M(x0 + .52, 2.5, -166, Math.PI / 2));
  B.add(new THREE.PlaneGeometry(2.6, 1), spray('lt', 512, 192, (g, w, h) => { g.fillStyle = '#cfc8b4'; g.font = '700 58px Arial'; g.fillText("LIONS '98 '01 '04", 10, 70); g.fillStyle = '#24506a'; g.font = '700 46px Arial'; g.fillText('god is not here', 60, 150); }), M(x1 - .52, 1.9, -166, -Math.PI / 2));
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), spray('star', 512, 512, (g, w, h) => { g.strokeStyle = '#6e1013'; g.lineWidth = 9; g.globalAlpha = .85; g.beginPath(); g.arc(w / 2, h / 2, 236, 0, TAU); g.stroke(); g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; g[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * 232, h / 2 + Math.sin(a) * 232); } g.stroke(); })); m.rotation.x = -Math.PI / 2; m.position.set(cx, .05, cz); m.receiveShadow = true; World.group.add(m); }
  // what is left of the party: pews dragged round the fire, a couch, a boom box, pumpkins, cups
  const pew = (px, pz, r, tip = 0) => { const L = Loc(B, px, .03, pz, r); if (tip) { L.box(2.4, .4, .06, MAT.woodWeather, 0, .2, 0).box(2.4, .06, .8, MAT.woodWeather, 0, .06, .4); } else { L.box(2.4, .06, .42, MAT.woodWeather, 0, .45, 0).box(2.4, .5, .05, MAT.woodWeather, 0, .8, .22); for (const a of [-1.15, 1.15]) L.box(.06, .95, .5, MAT.woodWeather, a, .48, .02); } const q = Math.abs(Math.cos(r)); addBoxC(px, pz, .5 + 1.9 * q, .5 + 1.9 * (1 - q), .6, 0, { noCam: true }); };
  pew(-46.6, -169.6, Math.PI / 2); pew(-46.8, -160.8, Math.PI / 2, 1); pew(-33.2, -161.6, -Math.PI / 2 + .2); pew(-33.6, -170.4, -Math.PI / 2, 1);
  { const L = Loc(B, -46.4, .03, -165.3, Math.PI / 2); L.box(2, .24, .9, MAT.fabricGreen, 0, .24, 0).box(2, .6, .24, MAT.fabricGreen, 0, .58, -.36); for (const a of [-1, 1]) L.box(.22, .5, .9, MAT.fabricGreen, a, .38, 0); L.col(0, 0, 2.2, .9, .8); }
  { const L = Loc(B, -34.2, .03, -165.6, -Math.PI / 2 + .3); L.box(.8, .5, .5, MAT.woodWeather, 0, .25, 0).box(.66, .24, .2, MAT.black, 0, .62, 0); for (const a of [-.2, .2]) L.add(new THREE.CylinderGeometry(.085, .085, .02, 14), MAT.metalLight, a, .62, .11, 0, 1, 1, 1, Math.PI / 2); L.col(0, 0, .8, .5, .7); }
  for (let i = 0; i < 26; i++) { const px = x0 + 1.4 + R() * 15, pz = z0 + 3 + R() * 11; if (Math.hypot(px - cx, pz - cz) < 1.8) continue; const up = R() < .3; B.add(new THREE.CylinderGeometry(.05, .035, .12, 9), MAT.cup, up ? M(px, .1, pz) : M(px, .085, pz, R() * 6, 1, 1, 1, Math.PI / 2)); }
  const face = pic('jack', 128, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffb040'; for (const q of [38, 90]) { g.beginPath(); g.moveTo(q - 13, 40); g.lineTo(q + 13, 40); g.lineTo(q, 14); g.fill(); } g.beginPath(); g.moveTo(16, 56); g.lineTo(34, 64); g.lineTo(46, 58); g.lineTo(62, 68); g.lineTo(80, 58); g.lineTo(94, 64); g.lineTo(112, 56); g.quadraticCurveTo(64, 104, 16, 56); g.fill(); }); face.transparent = true; face.emissive = new THREE.Color(0xff9030); face.emissiveMap = face.map; face.emissiveIntensity = 2.4; face.depthWrite = false;
  for (const [px, pz, r, s] of [[dx - 2.6, z1 + .9, .15, .3], [dx + 2.6, z1 + 1.0, -.2, .26], [-44.4, -171.4, .5, .27], [-35.7, -171.8, -.5, .32]]) { const L = Loc(B, px, 0, pz, r); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; L.add(new THREE.SphereGeometry(s * .62, 10, 8), MAT.pumpkin, Math.cos(a) * s * .42, s * .72, Math.sin(a) * s * .42, 0, 1, 1.15, 1); } L.cyl(.02, .035, .12, MAT.woodDark, 0, s * 1.48, 0, 6); const fg = new THREE.SphereGeometry(s * 1.08, 14, 10, Math.PI / 2 - .75, 1.5, Math.PI / 2 - .5, 1.0); L.add(fg, face, 0, s * .72, 0); }
  addLightSource(cx, 1.9, -170.6, 0xff9040, 12, 11, false, .3);
  PLACES.altar = { x: cx, z: -169.6, r: 2.4 };
}
