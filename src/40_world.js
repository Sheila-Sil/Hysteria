
/* ============================== world layout ============================== */
const U = { time: { value: 0 } };
const LAKE = { x: 84, z: -238, r: 46, y: -1.2 };
const ROADS = [
  { pts: [[-380, 140], [-200, 140], [-45, 140], [120, 140], [300, 140]], w: 9 },
  { pts: [[-45, 84], [-45, 112], [-45, 140]], w: 7 }
];
const PATHS = [
  { pts: [[0, -27], [0, 50]], w: 4.5 },
  { pts: [[-46, 0], [43, 0]], w: 4 },
  { pts: [[-50, -24], [50, -24]], w: 3.5 },
  { pts: [[50, -24], [52, -28], [52, -60], [0, -62]], w: 3 },
  { pts: [[-50, -24], [-52, -28], [-52, -60], [0, -62]], w: 3 },
  { pts: [[0, 34], [-14, 46], [-30, 56]], w: 3.5 },
  { pts: [[4, 34], [30, 44], [50, 52]], w: 3.5 },
  { pts: [[62, 13.5], [62, 52]], w: 3 },
  { pts: [[-46, 0], [-46, 20], [-45, 55]], w: 3 }
];
const TRAILS = [
  { pts: [[0, -62], [-4, -84], [-12, -104], [-24, -128], [-35, -150], [-38.5, -158.4]], w: 2.6 },
  { pts: [[-12, -104], [4, -132], [22, -160], [32, -186], [36, -204]], w: 2.4 }
];
const DISCS = [{ x: 0, z: 0, r: 9.5 }, { x: 0, z: 26, r: 4.6 }];
const RECTS_PAVED = [{ minX: -67, maxX: -23, minZ: 55, maxZ: 85, s: 'asphalt' }, { minX: -125, maxX: -95, minZ: 150, maxZ: 178, s: 'asphalt' }, { minX: -165, maxX: -135, minZ: 146, maxZ: 156, s: 'asphalt' }];
const FLOORS = []; // interior floors {minX,maxX,minZ,maxZ,s}
const FOOTPRINTS = []; // building footprints for masks
const PLACES = {
  gym: { x: 62, z: 0, r: 5, label: 'Gymnasium' }, gym_door: { x: 41, z: 0 }, chapel: { x: -62, z: 0, r: 4, label: 'Chapel of St. Mark' }, confession: { x: -58.5, z: -5.2, r: 2 },
  fountain: { x: 0, z: 0, r: 6, label: 'The Quad' }, hall_steps: { x: 0, z: -24, r: 4, label: 'Main Hall' }, parking: { x: -45, z: 70, r: 7, label: 'Student Lot' },
  field: { x: 70, z: 85, r: 8, label: 'Lions Field' }, bleachers: { x: 70, z: 58, r: 5, label: 'Bleachers' }, diner: { x: -150, z: 162, r: 4, label: "Dale's Diner" }, diner_lot: { x: -150, z: 151, r: 6 },
  gas: { x: -110, z: 164, r: 6, label: 'Gas station' }, clearing: { x: -40, z: -165, r: 7, label: "Devil's House" }, boathouse: { x: 42, z: -206, r: 4, label: 'Boathouse' },
  dock: { x: 58, z: -206, r: 3 }, trailhead: { x: 0, z: -64, r: 4, label: 'Trailhead' }, watertower: { x: 150, z: -40, r: 8, label: 'Water tower' }, town: { x: -250, z: 140, r: 10, label: 'Everett' },
  statue: { x: 0, z: 26, r: 4 }
};

function rectMask(x, z, x0, x1, z0, z1, f) { const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1); return 1 - smooth(0, f, Math.hypot(dx, dz)); }
function circMask(x, z, cx, cz, r, f) { return 1 - smooth(r, r + f, Math.hypot(x - cx, z - cz)); }
function roadDist(x, z) { let d = 1e9; for (const r of ROADS) d = Math.min(d, polyDist(x, z, r.pts) - r.w / 2); return d; }
function heightAt(x, z) {
  const r = Math.hypot(x, z - 10);
  const hills = (fbm(x * .0045 + 3.1, z * .0045 - 1.7, 4) * 34 + 10) * smooth(170, 340, r);
  const bumps = fbm(x * .028, z * .028, 3) * 2.4;
  let h = hills + bumps;
  let flat = Math.max(
    rectMask(x, z, -115, 135, -72, 122, 26),
    rectMask(x, z, -340, -90, 112, 186, 30),
    circMask(x, z, -40, -165, 16, 14),
    circMask(x, z, 42, -206, 8, 10),
    circMask(x, z, 150, -40, 12, 10),
    1 - smooth(4, 18, roadDist(x, z))
  );
  h *= 1 - flat;
  const dl = Math.hypot(x - LAKE.x, z - LAKE.z);
  if (dl < 56) h = lerp(-5, h, smooth(28, 54, dl));
  return h;
}
function onPolyList(x, z, list, pad = 0) { for (const p of list) if (polyDist(x, z, p.pts) < p.w / 2 + pad) return true; return false; }
function inRect(x, z, r, pad = 0) { return x >= r.minX - pad && x <= r.maxX + pad && z >= r.minZ - pad && z <= r.maxZ + pad; }
function surfaceAt(x, z) {
  for (const f of FLOORS) if (inRect(x, z, f)) return f.s;
  if (roadDist(x, z) < 0) return 'asphalt';
  for (const r of RECTS_PAVED) if (inRect(x, z, r)) return r.s;
  for (const d of DISCS) if (Math.hypot(x - d.x, z - d.z) < d.r) return 'concrete';
  if (onPolyList(x, z, PATHS)) return 'concrete';
  if (onPolyList(x, z, TRAILS)) return 'dirt';
  if (treeDensity(x, z) > .35) return 'leaves';
  return 'grass';
}
function treeDensity(x, z) {
  let d = smooth(-68, -96, z) * .95;
  const r = Math.hypot(x, z - 10); d = Math.max(d, smooth(175, 240, r) * .8);
  d = Math.max(d, rectMask(x, z, 170, 400, -60, 60, 40) * .5);
  return d;
}
function treeBlocked(x, z) {
  if (roadDist(x, z) < 6) return true;
  // campus and town stay clear (rectMask with zero falloff divides by zero, so test the rectangles directly)
  if (x > -118 && x < 138 && z > -70 && z < 124) return true;
  for (const f of FOOTPRINTS) if (inRect(x, z, f, 5)) return true;
  for (const r of RECTS_PAVED) if (inRect(x, z, r, 2)) return true;
  if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 6) return true;
  if (Math.hypot(x + 40, z + 165) < 19) return true;
  if (Math.hypot(x - 42, z + 206) < 13) return true;
  if (Math.hypot(x - 150, z + 40) < 12) return true;
  if (onPolyList(x, z, TRAILS, 2.2)) return true;
  if (Math.abs(x) > 490 || Math.abs(z) > 490) return true;
  return false;
}

/* ============================== geometry helpers ============================== */
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
function M(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) { _e.set(rx, ry, rz); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_v3.set(x, y, z), _q, _s3.set(sx, sy, sz)); }
function boxGeo(w, h, d, uvs = 1) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / uvs, uv.getY(k) * dims[f][1] / uvs); }
  return g;
}
function scaleUV(g, su, sv = su) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return g; }
function gableGeo(w, d, h, overhang = .6) { // ridge along X, width w (x), depth d (z)
  const s = new THREE.Shape(); const hd = d / 2 + overhang;
  s.moveTo(-hd, 0); s.lineTo(hd, 0); s.lineTo(0, h); s.lineTo(-hd, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: w + overhang * 2, bevelEnabled: false });
  g.translate(0, 0, -(w + overhang * 2) / 2); g.rotateY(Math.PI / 2);
  scaleUV(g, .35);
  return g;
}
// a gable prism without its flat underside, for rooms open to the rafters
function openUnderside(g) {
  g = g.index ? g.toNonIndexed() : g; const out = new THREE.BufferGeometry(), n = g.attributes.normal, keep = []; for (let i = 0; i < n.count; i += 3) if (n.getY(i) > -.9) keep.push(i, i + 1, i + 2);
  for (const [k, a] of Object.entries(g.attributes)) { const v = new Float32Array(keep.length * a.itemSize); keep.forEach((s, j) => { for (let c = 0; c < a.itemSize; c++) v[j * a.itemSize + c] = a.array[s * a.itemSize + c]; }); out.setAttribute(k, new THREE.BufferAttribute(v, a.itemSize)); }
  return out;
}
// Things that only appear once Grace is in a coma (posters, candles, the sickbed): merged on their own so Halloween night can hide them.
function vigil(fn) { const n = World.flames.length, ls = World.lightSources.length; World.vigB ||= new Batch(); World.vigOpen = true; fn(); World.vigOpen = false; for (let i = ls; i < World.lightSources.length; i++) World.lightSources[i].vigil = true; for (let i = n; i < World.flames.length; i++) World.flames[i].vigil = true; }
class Batch {
  constructor() { this.map = new Map(); }
  add(geo, mat, m4) {
    if (World.vigB && World.vigOpen && this !== World.vigB) return World.vigB.add(geo, mat, m4);
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m4) g.applyMatrix4(m4);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    g.clearGroups();
    let e = this.map.get(mat); if (!e) { e = []; this.map.set(mat, e); } e.push(g);
    return this;
  }
  box(w, h, d, mat, x, y, z, ry = 0, uvs = 1.6) { return this.add(boxGeo(w, h, d, uvs), mat, M(x, y, z, ry)); }
  flush(parent, cast = true, receive = true) {
    const out = [];
    for (const [mat, list] of this.map) { const merged = mergeGeometries(list, false); merged.computeBoundingSphere(); const mesh = new THREE.Mesh(merged, mat); mesh.castShadow = cast; mesh.receiveShadow = receive; parent.add(mesh); out.push(mesh); list.forEach(g => g.dispose()); }
    this.map.clear(); return out;
  }
}

/* ============================== collision ============================== */
const CELL = 16;
const COL = { grid: new Map(), stamp: 0, list: [] };
const ckey = (i, j) => (i + 512) * 2048 + (j + 512);
function addCollider(minX, maxX, minZ, maxZ, minY = 0, maxY = 20, extra = null) {
  const c = { minX, maxX, minZ, maxZ, minY, maxY, s: 0 }; if (extra) Object.assign(c, extra);
  COL.list.push(c);
  for (let i = Math.floor(minX / CELL); i <= Math.floor(maxX / CELL); i++) for (let j = Math.floor(minZ / CELL); j <= Math.floor(maxZ / CELL); j++) { const k = ckey(i, j); let a = COL.grid.get(k); if (!a) { a = []; COL.grid.set(k, a); } a.push(c); }
  return c;
}
const addBoxC = (x, z, w, d, h = 20, y0 = 0, extra) => addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0, y0 + h, extra);
const addCircleC = (x, z, r, h = 12) => addCollider(x - r, x + r, z - r, z + r, -2, h, { r, cx: x, cz: z });
const _qres = [];
function queryCol(x, z, r) {
  COL.stamp++; _qres.length = 0;
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
    const a = COL.grid.get(ckey(i, j)); if (!a) continue;
    for (const c of a) if (c.s !== COL.stamp) { c.s = COL.stamp; _qres.push(c); }
  }
  return _qres;
}
// Push a circle out of colliders; returns ground height under its centre.
function resolveCircle(p, r, feetY, height, stepH = .5) {
  let ground = heightAt(p.x, p.z);
  const list = queryCol(p.x, p.z, r + 1);
  for (let it = 0; it < 2; it++) for (const c of list) {
    if (c.maxY <= feetY + stepH) {
      if (it === 0 && c.maxY > ground && !c.r && p.x >= c.minX - r * .3 && p.x <= c.maxX + r * .3 && p.z >= c.minZ - r * .3 && p.z <= c.maxZ + r * .3) ground = c.maxY;
      continue;
    }
    if (c.minY > feetY + height) continue;
    if (c.r) {
      const dx = p.x - c.cx, dz = p.z - c.cz, d = Math.hypot(dx, dz), m = c.r + r;
      if (d < m && d > 1e-5) { p.x = c.cx + dx / d * m; p.z = c.cz + dz / d * m; }
      continue;
    }
    const cx = clamp(p.x, c.minX, c.maxX), cz = clamp(p.z, c.minZ, c.maxZ);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
      else { // centre inside: push along the shallowest axis
        const l = p.x - c.minX, rr_ = c.maxX - p.x, t = p.z - c.minZ, b = c.maxZ - p.z, m = Math.min(l, rr_, t, b);
        if (m === l) p.x = c.minX - r; else if (m === rr_) p.x = c.maxX + r; else if (m === t) p.z = c.minZ - r; else p.z = c.maxZ + r;
      }
    }
  }
  return ground;
}
// Ray vs boxes for camera occlusion. Returns hit fraction 0..1.
function rayBoxes(o, d, len) {
  let best = 1; const ex = o.x + d.x * len, ez = o.z + d.z * len;
  const list = queryCol((o.x + ex) / 2, (o.z + ez) / 2, len / 2 + 1);
  for (const c of list) {
    if (c.r || c.noCam) continue;
    if (c.maxY - c.minY < 1.2 && c.maxY < o.y - .5) continue;
    let tmin = 0, tmax = len;
    for (const [oa, da, mn, mx] of [[o.x, d.x, c.minX - .15, c.maxX + .15], [o.y, d.y, c.minY - .15, c.maxY + .15], [o.z, d.z, c.minZ - .15, c.maxZ + .15]]) {
      if (Math.abs(da) < 1e-6) { if (oa < mn || oa > mx) { tmin = 1e9; break; } }
      else { let t1 = (mn - oa) / da, t2 = (mx - oa) / da; if (t1 > t2) [t1, t2] = [t2, t1]; tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) break; }
    }
    if (tmin <= tmax && tmin < len && tmin > 0) best = Math.min(best, tmin / len);
  }
  return best;
}

/* ============================== world build ============================== */
const World = { dim: 1, group: new THREE.Group(), lights: [], lightSources: [], nightFns: [], updaters: [], interactables: [], vehicles: [], ribbons: [], clockHands: [], items: [], grass: null, grassMax: 96000 };
scene.add(World.group);
const MAT = {};
function buildMaterials() {
  const S = (o) => new THREE.MeshStandardMaterial(o);
  MAT.brick = S({ map: TEX.brick, bumpMap: TEX.brickBump, bumpScale: 2, roughness: .9 });
  MAT.stone = S({ map: TEX.stone, roughness: .85, color: 0xe2dccf });
  MAT.stoneDark = S({ map: TEX.stone, roughness: .9, color: 0x7d776c });
  MAT.trim = S({ color: 0xd9d1bf, roughness: .7, map: TEX.stone });
  MAT.slate = S({ map: TEX.slate, roughness: .75, metalness: .05, side: THREE.DoubleSide });
  MAT.shingle = S({ map: TEX.shingle, roughness: .9, side: THREE.DoubleSide });
  MAT.wood = S({ map: TEX.wood, roughness: .55 });
  MAT.woodDark = S({ map: TEX.woodDark, roughness: .7 });
  MAT.woodWeather = S({ map: TEX.woodDark, roughness: .95, color: 0x9a948a });
  MAT.court = S({ map: TEX.court, roughness: .32, metalness: 0 });
  MAT.field = S({ map: TEX.field, roughness: .95 });
  MAT.asphalt = S({ map: TEX.asphalt, roughness: .92 });
  MAT.road = S({ map: TEX.road, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  MAT.concrete = S({ map: TEX.concrete, roughness: .88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  MAT.concreteSolid = S({ map: TEX.concrete, roughness: .88 });
  MAT.dirtTrail = S({ map: TEX.dirt, roughness: 1, transparent: true, alphaMap: canvasTex(64, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#000'); gr.addColorStop(.3, '#fff'); gr.addColorStop(.7, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { srgb: false }), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  MAT.siding = S({ map: TEX.siding, roughness: .8 });
  MAT.metal = S({ color: 0x24262a, roughness: .45, metalness: .8 });
  MAT.metalLight = S({ color: 0x9aa0a6, roughness: .35, metalness: .9 });
  MAT.white = S({ color: 0xe8e4da, roughness: .6 });
  MAT.red = S({ color: 0x7e1d20, roughness: .6 });
  MAT.gold = S({ color: 0xc8a050, roughness: .3, metalness: 1 });
  MAT.black = S({ color: 0x111214, roughness: .6 });
  MAT.checker = S({ map: TEX.checker, roughness: .25 });
  MAT.ceiling = S({ color: 0x2a2826, roughness: .95, side: THREE.DoubleSide });
  MAT.glassDark = S({ color: 0x0c1218, roughness: .05, metalness: .6 });
  MAT.water = S({ color: 0x14242a, roughness: .06, metalness: .1, normalMap: TEX.water, normalScale: new THREE.Vector2(.35, .35), transparent: true, opacity: .92, envMapIntensity: 1.4 });
  MAT.rock = S({ color: 0x77736b, roughness: .95, flatShading: true });
  MAT.ash = S({ color: 0x1b1918, roughness: 1 });
  const E = (map, col = 0xffffff) => S({ map, emissiveMap: map, emissive: col, emissiveIntensity: 0, roughness: .2, metalness: .1, transparent: map === TEX.archLit || map === TEX.archDark, alphaTest: .5 });
  MAT.winLit = E(TEX.winLit, 0xffe2b0); MAT.winLit2 = E(TEX.winLit, 0xd8e6ff); MAT.winDark = E(TEX.winDark, 0x000000);
  MAT.archLit = E(TEX.archLit, 0xffd9a0); MAT.archDark = E(TEX.archDark, 0x000000);
  MAT.stainedIn = S({ map: TEX.stained, emissiveMap: TEX.stained, emissive: 0xffffff, emissiveIntensity: 1.3, transparent: true, alphaTest: .4, roughness: .3 });
  MAT.stainedOut = S({ map: TEX.stained, emissiveMap: TEX.stained, emissive: 0xffffff, emissiveIntensity: .2, transparent: true, alphaTest: .4, roughness: .3 });
  MAT.roseIn = S({ map: TEX.rose, emissiveMap: TEX.rose, emissive: 0xffffff, emissiveIntensity: 1.3, transparent: true, alphaTest: .4 });
  MAT.roseOut = S({ map: TEX.rose, emissiveMap: TEX.rose, emissive: 0xffffff, emissiveIntensity: .2, transparent: true, alphaTest: .4 });
  MAT.lampGlass = S({ color: 0xfff1d0, emissive: 0xffc070, emissiveIntensity: .3, roughness: .2 });
  MAT.lightPanel = S({ color: 0xffffff, emissive: 0xf4f6ff, emissiveIntensity: 1.3, roughness: .3 });
  MAT.flood = S({ color: 0xffffff, emissive: 0xf0f4ff, emissiveIntensity: 0, roughness: .3 });
  MAT.clock = S({ map: TEX.clock, emissiveMap: TEX.clock, emissive: 0xffe6b0, emissiveIntensity: 0, roughness: .5 });
  MAT.flame = new THREE.MeshBasicMaterial({ color: 0xffb255, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  MAT.ember = S({ color: 0x220a04, emissive: 0xff4a12, emissiveIntensity: 2.5, roughness: 1 });
  MAT.candle = S({ color: 0xf0e8d6, roughness: .6 });
  MAT.ribbon = S({ color: 0xb01a22, emissive: 0x6a0408, emissiveIntensity: .6, roughness: .6, side: THREE.DoubleSide });
  MAT.redLight = new THREE.MeshBasicMaterial({ color: 0xff2020 });
  MAT.fabric = S({ color: 0x6e1418, roughness: 1, side: THREE.DoubleSide });
  // interiors
  MAT.glass = new THREE.MeshStandardMaterial({ color: 0xa9bfcc, roughness: .04, metalness: .2, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2 });
  MAT.frame = S({ color: 0xe2ddd0, roughness: .55 });
  MAT.plaster = S({ map: TEX.plaster, roughness: .92 });
  MAT.hallWall = S({ map: TEX.plaster, color: 0xd8cfb4, roughness: .8 });
  MAT.terrazzo = S({ map: TEX.terrazzo, roughness: .3, metalness: .02 });
  MAT.locker = S({ map: TEX.locker, roughness: .45, metalness: .45 });
  MAT.chalk = S({ map: TEX.chalkboard, roughness: .95 });
  MAT.vinyl = S({ color: 0x9c1820, roughness: .32, metalness: .05 });
  MAT.vinylCream = S({ color: 0xece2cc, roughness: .35 });
  MAT.chrome = S({ color: 0xd8dde2, roughness: .12, metalness: 1 });
  MAT.formica = S({ map: TEX.formica, roughness: .25 });
  MAT.dinerWall = S({ map: TEX.plaster, color: 0xe2d6bc, roughness: .42 });
  MAT.carpet = S({ map: TEX.carpet, roughness: 1 });
  MAT.fabricBlue = S({ color: 0x3c4a5e, roughness: 1 });
  MAT.fabricGreen = S({ color: 0x4a5a3c, roughness: 1 });
  MAT.fabricBrown = S({ color: 0x6a4a34, roughness: 1 });
  MAT.screen = S({ color: 0x0a0d10, emissive: 0x7fa8d8, emissiveIntensity: .25, roughness: .1 });
  MAT.cooler = S({ color: 0x0c1014, emissive: 0xe8f4ff, emissiveIntensity: .9, roughness: .1, metalness: .3 });
  MAT.products = S({ map: TEX.products, roughness: .7 });
  MAT.paper = S({ color: 0xf4f0e4, roughness: .9, side: THREE.DoubleSide });
  MAT.bulb = S({ color: 0xfff6e0, emissive: 0xffe2a8, emissiveIntensity: 2.2 });
  MAT.redNeon = S({ color: 0x3a0508, emissive: 0xff2a3a, emissiveIntensity: 2.4 });
  MAT.tealNeon = S({ color: 0x053a33, emissive: 0x2ee6c8, emissiveIntensity: 2.2 });
  MAT.amber = S({ color: 0x5a3008, emissive: 0xffa030, emissiveIntensity: 1.6 });
  MAT.flowers = S({ color: 0xf2f0f0, roughness: .8, emissive: 0x302020, emissiveIntensity: .2 });
  MAT.yellow = S({ color: 0xd8b028, roughness: .5 });
  MAT.rope = S({ color: 0xb09a72, roughness: 1 });
  MAT.lifeRing = S({ color: 0xe8e4dc, roughness: .6 });
  // every textured surface gets normal, roughness and occlusion maps worked out from its own texture: [strength, roughness swing, occlusion]
  applyPBR(MAT.brick, TEX.brickBump, { strength: 1.6, vary: .12, ao: .9 });
  for (const [k, strength, vary, ao] of [['stone', 2.2, .25, 1], ['stoneDark', 2.2, .25, 1], ['trim', 1.4, .2, .7], ['slate', 3, .3, 1], ['shingle', 3, .2, 1], ['wood', 1.2, .35, .7], ['woodDark', 1.6, .3, .8], ['woodWeather', 2.6, .2, 1], ['asphalt', 2.4, .2, .8], ['road', 1.8, .22, .7],
    ['concrete', 1.4, .25, .8], ['concreteSolid', 1.4, .25, .8], ['siding', 2.4, .15, 1], ['checker', .35, .1, .2], ['plaster', 1, .1, .4], ['hallWall', .8, .3, .6], ['terrazzo', .25, .2, .2], ['locker', 1.6, .2, .9], ['formica', .3, .12, .2], ['dinerWall', .7, .25, .5], ['carpet', 2.2, .05, .9], ['products', 1.4, .3, .8], ['court', .5, .15, .4], ['dirtTrail', 2.6, .1, 1]])
    applyPBR(MAT[k], MAT[k].map, { strength, vary, ao });
  // and world-space noise on top, so nothing tiles cleanly or shines evenly
  for (const [k, o] of Object.entries({ brick: { stain: .26, relief: .0016 }, stone: { stain: .24, relief: .0014 }, stoneDark: { stain: .28, relief: .0016 }, trim: { stain: .16 }, slate: { stain: .24 }, shingle: { stain: .24 }, wood: { stain: .12, relief: .0005 }, woodDark: { stain: .16, relief: .0007 }, woodWeather: { stain: .3 },
    asphalt: { stain: .3, sheen: .3, relief: .0022 }, road: { stain: .24, sheen: .3, relief: .0018 }, concrete: { stain: .24, relief: .0012 }, concreteSolid: { stain: .24, relief: .0012 }, siding: { stain: .18 }, plaster: { stain: .08, grain: .04, relief: .0005 }, hallWall: { stain: .08, grain: .03, relief: .0002 }, ceiling: { stain: .16 }, white: { stain: .08, relief: .0004 }, red: { stain: .1, relief: .0004 },
    metal: { stain: .1, grain: .06, sheen: .25, relief: .0002 }, metalLight: { stain: .1, sheen: .25, relief: .0002 }, gold: { stain: .1, sheen: .2, relief: .0002 }, locker: { stain: .12, sheen: .2, relief: .0002 }, vinyl: { stain: .08, grain: .04, sheen: .15, relief: .0004 }, vinylCream: { stain: .1, grain: .04, relief: .0004 }, fabric: { stain: .12, relief: .002, scale: 3 }, fabricBlue: { stain: .14, relief: .002, scale: 3 }, fabricGreen: { stain: .14, relief: .002, scale: 3 }, fabricBrown: { stain: .14, relief: .002, scale: 3 }, rock: { stain: .3, relief: .004 }, dinerWall: { stain: .05, grain: .02, relief: 0 }, formica: { stain: .04, grain: .02, relief: 0 },
    checker: { stain: .08, grain: .03, sheen: .16, relief: 0, gloss: 2.6, ripple: .02 }, terrazzo: { stain: .07, grain: .03, sheen: .14, relief: 0, gloss: 2.4, ripple: .015 }, court: { stain: .08, grain: .04, sheen: .16, relief: 0, gloss: 2.4, ripple: .02 }, water: { stain: 0, grain: 0, sheen: 0, relief: 0, gloss: 1.15, ripple: .11 } })) weather(MAT[k], o);
  buildInteriorMaterials();
}

function addLightSource(x, y, z, color, intensity, distance, nightOnly = true, flicker = 0) { const s = { pos: new THREE.Vector3(x, y, z), color: new THREE.Color(color), intensity, distance, nightOnly, flicker }; World.lightSources.push(s); return s; }
function addInteract(o) { World.interactables.push(Object.assign({ r: 2.2, key: 'E', enabled: () => true }, o)); return o; }

/* ---------- terrain ---------- */
function buildTerrain() {
  const S = 1000, N = 250;
  const g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const cGrass = new THREE.Color(0x56602e), cGrass2 = new THREE.Color(0x77733c), cDry = new THREE.Color(0x8a7a48), cForest = new THREE.Color(0x3d3020), cMud = new THREE.Color(0x4a3f30), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = heightAt(x, z); pos.setY(i, y);
    const n = fbm(x * .02, z * .02, 3) * .5 + .5, n2 = fbm(x * .07 + 9, z * .07, 2) * .5 + .5;
    tmp.copy(cGrass).lerp(cGrass2, n).lerp(cDry, smooth(.6, .9, n2) * .5);
    tmp.lerp(cForest, clamp(treeDensity(x, z) * 1.1, 0, .85));
    const dl = Math.hypot(x - LAKE.x, z - LAKE.z); tmp.lerp(cMud, 1 - smooth(LAKE.r - 6, LAKE.r + 8, dl));
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  scaleUV(g, 160);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX.ground, roughness: 1 });
  weather(m, { stain: .3, grain: .16, sheen: .1, relief: .004 });
  const mesh = new THREE.Mesh(g, m); World.terrainMesh = mesh; World.terrainMat = m; mesh.receiveShadow = true; World.group.add(mesh);
  // lake
  const water = new THREE.Mesh(new THREE.CircleGeometry(LAKE.r + 14, 64), MAT.water); water.rotation.x = -Math.PI / 2; water.position.set(LAKE.x, LAKE.y, LAKE.z); water.receiveShadow = true; World.group.add(water);
  scaleUV(water.geometry, 6); Planar.add({ box: [LAKE.x - 80, LAKE.x + 80, LAKE.z - 80, LAKE.z + 90], y: LAKE.y, top: 16, hide: [water] });
  // heightmap texture for grass
  const HS = 256, hd = new Float32Array(HS * HS);
  for (let j = 0; j < HS; j++) for (let i = 0; i < HS; i++) hd[j * HS + i] = heightAt(-500 + i / (HS - 1) * 1000, -500 + j / (HS - 1) * 1000);
  World.heightTex = new THREE.DataTexture(hd, HS, HS, THREE.RedFormat, THREE.FloatType); World.heightTex.needsUpdate = true;
}
function ribbon(pts, w, yOff, mat, vScale = 8, step = 3) {
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 0; k < n; k++) P.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]); }
  P.push(pts[pts.length - 1]);
  const pos = [], uv = [], nor = [], idx = []; let acc = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const nx = -dz, nz = dx, [x, z] = P[i];
    const lx = x + nx * w / 2, lz = z + nz * w / 2, rx = x - nx * w / 2, rz = z - nz * w / 2;
    pos.push(lx, heightAt(lx, lz) + yOff, lz, rx, heightAt(rx, rz) + yOff, rz); nor.push(0, 1, 0, 0, 1, 0);
    uv.push(0, acc / vScale, 1, acc / vScale);
    if (i < P.length - 1) acc += Math.hypot(P[i + 1][0] - x, P[i + 1][1] - z);
    if (i > 0) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; World.group.add(m); return m;
}
function buildGround() {
  ROADS.forEach((r, i) => ribbon(r.pts, r.w, .06 + i * .01, MAT.road, 18, 4));
  PATHS.forEach((p, i) => ribbon(p.pts, p.w, .045 + i * .002, MAT.concrete, p.w, 2));
  TRAILS.forEach((p, i) => ribbon(p.pts, p.w, .07 + i * .004, MAT.dirtTrail, 4, 2));
  for (const d of DISCS) { const m = new THREE.Mesh(scaleUV(new THREE.CircleGeometry(d.r, 48), d.r / 2), MAT.concrete); m.rotation.x = -Math.PI / 2; m.position.set(d.x, .07, d.z); m.receiveShadow = true; World.group.add(m); }
  // parking lot & gas forecourt
  const lotTex = canvasTex(512, 384, (g, w, h) => { g.drawImage(TEX.asphalt.image, 0, 0, w, h); g.strokeStyle = 'rgba(235,232,220,.8)'; g.lineWidth = 4; for (let i = 0; i <= 12; i++) { const x = 20 + i * (w - 40) / 12; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 120); g.stroke(); g.beginPath(); g.moveTo(x, h - 120); g.lineTo(x, h - 10); g.stroke(); } }, { repeat: false });
  for (const r of RECTS_PAVED) {
    const w = r.maxX - r.minX, d = r.maxZ - r.minZ;
    const mat = r === RECTS_PAVED[0] ? new THREE.MeshStandardMaterial({ map: lotTex, roughness: .9, polygonOffset: true, polygonOffsetFactor: -1 }) : MAT.asphalt;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); if (mat === MAT.asphalt) scaleUV(m.geometry, w / 8, d / 8);
    m.rotation.x = -Math.PI / 2; m.position.set((r.minX + r.maxX) / 2, .05, (r.minZ + r.maxZ) / 2); m.receiveShadow = true; World.group.add(m);
  }
}

/* ---------- reusable props ---------- */
function windowRow(B, { x0, x1, z, y, face, w = 1.5, h = 2.6, step = 4, skip = null, arch = false, litChance = .6, lit2 = .2 }) {
  // face: 'z+' 'z-' 'x+' 'x-' ; x0..x1 runs along the wall axis
  const geo = new THREE.PlaneGeometry(w, h);
  const sill = boxGeo(w + .4, .18, .35, 1);
  for (let a = x0; a <= x1 + .01; a += step) {
    if (skip && skip(a)) continue;
    const r = rand(); const mat = arch ? (r < litChance ? MAT.archLit : MAT.archDark) : (r < litChance * (1 - lit2) ? MAT.winLit : r < litChance ? MAT.winLit2 : MAT.winDark);
    let px, pz, ry;
    if (face === 'z+') { px = a; pz = z + .02; ry = 0; } else if (face === 'z-') { px = a; pz = z - .02; ry = Math.PI; } else if (face === 'x+') { px = z + .02; pz = a; ry = Math.PI / 2; } else { px = z - .02; pz = a; ry = -Math.PI / 2; }
    B.add(geo, mat, M(px, y, pz, ry));
    const off = .16; const sx = face === 'x+' ? px + off : face === 'x-' ? px - off : px, sz = face === 'z+' ? pz + off : face === 'z-' ? pz - off : pz;
    B.add(sill, MAT.trim, M(sx, y - h / 2 - .05, sz, ry));
  }
}
function lampPost(B, x, z, h = 4.2) {
  const y0 = heightAt(x, z);
  B.add(new THREE.CylinderGeometry(.07, .11, h, 8), MAT.metal, M(x, y0 + h / 2, z));
  B.add(new THREE.CylinderGeometry(.18, .22, .4, 8), MAT.metal, M(x, y0 + .2, z));
  B.add(boxGeo(.36, .5, .36), MAT.lampGlass, M(x, y0 + h + .2, z));
  B.add(new THREE.ConeGeometry(.32, .3, 4), MAT.metal, M(x, y0 + h + .6, z, Math.PI / 4));
  addLightSource(x, y0 + h + .1, z, 0xffb86a, 32, 24, true);
  addCircleC(x, z, .2, h);
}
function bench(B, x, z, ry = 0) {
  const y0 = heightAt(x, z), c = Math.cos(ry), s = Math.sin(ry);
  const P = (lx, ly, lz) => [x + lx * c + lz * s, y0 + ly, z - lx * s + lz * c];
  for (let i = 0; i < 3; i++) { const [px, py, pz] = P(0, .45, -.18 + i * .18); B.add(boxGeo(1.8, .05, .14, .5), MAT.woodDark, M(px, py, pz, ry)); }
  for (let i = 0; i < 2; i++) { const [px, py, pz] = P(0, .7 + i * .16, .3); B.add(boxGeo(1.8, .1, .04, .5), MAT.woodDark, M(px, py, pz, ry, 1, 1, 1, -.15)); }
  for (const sx of [-.8, .8]) { const [px, py, pz] = P(sx, .3, 0); B.add(boxGeo(.06, .6, .6), MAT.metal, M(px, py, pz, ry)); }
  const w = Math.abs(c) * 1.8 + Math.abs(s) * .6, d = Math.abs(s) * 1.8 + Math.abs(c) * .6; addBoxC(x, z, w, d, .5, 0, { noCam: true, seat: true });
}
function treeAt(B, x, z, kind = 'oak') { World.extraTrees.push({ x, z, kind }); }

/* ---------- buildings ---------- */
// A straight interior wall with door gaps: axis 'x' runs along x at z = fixed, 'z' runs along z at x = fixed.
function partition(B, axis, a0, a1, fixed, y0, y1, mat, gaps = [], t = .16) {
  let cur = a0; const H = y1 - y0;
  const seg = (a, b, ya, yb) => { if (b - a < .01 || yb - ya < .01) return; const m = (a + b) / 2, yc = (ya + yb) / 2;
    for (const s of [-1, 1]) lineWall(B, axis, a, b, fixed + s * (t / 2 - .02), s, ya, yb, mat, y0, y1);
    if (axis === 'x') { B.box(b - a, yb - ya, t - .05, MAT.plaster, m, yc, fixed, 0, 1.2); addCollider(a, b, fixed - t / 2, fixed + t / 2, ya, yb); }
    else { B.box(t - .05, yb - ya, b - a, MAT.plaster, fixed, yc, m, 0, 1.2); addCollider(fixed - t / 2, fixed + t / 2, a, b, ya, yb); } };
  for (const gp of [...gaps].sort((p, q) => p.c - q.c)) {
    seg(cur, gp.c - gp.w / 2, y0, y1); seg(gp.c - gp.w / 2, gp.c + gp.w / 2, y0 + gp.h, y1);
    if (gp.h < H) { if (axis === 'x') { B.box(gp.w + .2, .1, t + .1, MAT.frame, gp.c, y0 + gp.h + .05, fixed, 0, 1); for (const s of [-1, 1]) B.box(.08, gp.h, t + .1, MAT.frame, gp.c + s * (gp.w / 2 + .04), y0 + gp.h / 2, fixed, 0, 1); }
      else { B.box(t + .1, .1, gp.w + .2, MAT.frame, fixed, y0 + gp.h + .05, gp.c, 0, 1); for (const s of [-1, 1]) B.box(t + .1, gp.h, .08, MAT.frame, fixed, y0 + gp.h / 2, gp.c + s * (gp.w / 2 + .04), 0, 1); } }
    cur = gp.c + gp.w / 2;
  }
  seg(cur, a1, y0, y1);
}
function signPlane(B, text, w, h, x, y, z, ry, o = {}) { const tx = textTex(text, Object.assign({ w: 512, h: Math.round(512 * h / w), size: 46, color: '#1a1a1a', bg: '#efe8d8', letter: 2 }, o)); B.add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: .9, emissive: o.emissive || 0x000000, emissiveMap: o.emissive ? tx : null, emissiveIntensity: o.ei || 1 }), M(x, y, z, ry)); }
function desk(B, x, y, z, ry = 0) { // school desk-chair combo
  const c = Math.cos(ry), s = Math.sin(ry); const P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const L = Loc(B, x, y, z, ry); void P;
  L.box(.62, .025, .46, MAT.laminate, 0, .745, -.15).box(.64, .018, .48, MAT.black, 0, .728, -.15).box(.5, .1, .34, MAT.metal, 0, .66, -.13);
  for (const [a, b] of [[-.25, -.32], [.25, -.32], [-.25, .04], [.25, .04]]) L.cyl(.014, .014, .72, MAT.chrome, a, .36, b, 6); for (const a of [-.25, .25]) L.box(.02, .02, .36, MAT.chrome, a, .16, -.14);
  schoolChair(B, L.W(0, .42)[0], y, L.W(0, .42)[1], ry + (rr(-.18, .18)));
  addBoxC(x, z, .7, .7, .76, y, { noCam: true });
}
function buildHall(B) {
  const z0 = -56, z1 = -34, x0 = -45, x1 = 45, H = 15, F = 1.15, C = 5.5, tz = -36, TH = 31;
  // plinth, upper floors and roof read the same as before from outside
  B.box(92, F, 24, MAT.stoneDark, 0, F / 2, -45);
  hollow(B, { x: 0, z: -45, w: 90, d: 22, h: H, t: .6, mat: MAT.brick, inner: MAT.hallWall, ceiling: false, ceilH: C, ceilMat: MAT.acoustic, ceilUV: 1.2, floorY: F,
    doors: [{ side: 's', at: 0, w: 15, h: C }],
    wins: [...[-25, -13, 15, 23].map(at => ({ side: 'n', at, w: 1.5, b: F + 1, t: F + 3.2 }))] });
  FLOORS.pop(); FLOORS.push({ minX: x0, maxX: x1, minZ: z0, maxZ: -28, s: 'concrete' });
  addCollider(x0, x1, z0, z1, 0, F, { noCam: true });
  const fl = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(89, 21), 56, 13), MAT.terrazzo); fl.rotation.x = -Math.PI / 2; fl.position.set(0, F + .01, -45); fl.receiveShadow = true; World.group.add(fl);
  Planar.add({ box: [x0, x1, z0, -28], y: F + .01, top: C, far: 120 });
  for (const y of [5.25, 10]) B.box(90.5, .35, 22.5, MAT.trim, 0, y + .5, -45, 0, 2);
  B.box(91.2, .9, 23.2, MAT.trim, 0, H + .1, -45, 0, 2);
  B.add(gableGeo(90, 22, 7, .8), MAT.slate, M(0, H + .55, -45));
  for (const x of [-30, 0, 30]) B.box(1.6, 5, 1.6, MAT.brick, x, H + 5, -49);
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) B.box(1.2, H, 1.2, MAT.stone, x, H / 2, z, 0, 2);
  const skipTower = a => a > -10 && a < 10, glassN = a => [-25, -13, 15, 23].includes(a);
  for (const [i, y] of [2.6 + F * .4, 7.6, 12.6].entries()) {
    windowRow(B, { x0: -41, x1: 41, z: z1, y, face: 'z+', skip: skipTower, arch: i === 2, litChance: .55 });
    windowRow(B, { x0: -41, x1: 41, z: z0, y, face: 'z-', skip: i === 0 ? glassN : null, litChance: .45 });
    windowRow(B, { x0: -51, x1: -39, z: x1, y, face: 'x+', litChance: .5 });
    windowRow(B, { x0: -51, x1: -39, z: x0, y, face: 'x-', litChance: .5 });
  }
  // tower: open lobby on the ground floor, solid above
  const t = .6;
  B.box(16, TH - C - .14, 16, MAT.brick, 0, C + .14 + (TH - C - .14) / 2, tz);
  for (const s of [-1, 1]) { B.box(t, C, 6, MAT.brick, s * (8 - t / 2), C / 2, -31); lineWall(B, 'z', -34, -28, s * (8 - t), -s, F, C, MAT.hallWall, F, C); addCollider(s * 8 - (s > 0 ? t : 0), s * 8 + (s < 0 ? t : 0), -34, -28, 0, C); }
  for (const s of [-1, 1]) { B.box(6.3, C, t, MAT.brick, s * 4.85, C / 2, -28 - t / 2); lineWall(B, 'x', s * 4.85 - 3.15, s * 4.85 + 3.15, -28 - t, -1, F, C, MAT.hallWall, F, C); addCollider(s > 0 ? 1.7 : -8, s > 0 ? 8 : -1.7, -28 - t, -28, 0, C); }
  B.box(3.4, C - F - 4.0, t, MAT.brick, 0, F + 4 + (C - F - 4) / 2, -28 - t / 2); addCollider(-1.7, 1.7, -28 - t, -28, F + 4, C);
  B.box(15, .12, 6, MAT.acoustic, 0, C + .06, -31, 0, 1.2); addCollider(-8, 8, -34, -28, C, TH);
  B.box(15, F, 6, MAT.stoneDark, 0, F / 2, -31); addCollider(-8, 8, -34, -28, 0, F, { noCam: true });
  const lob = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(14.8, 5.4), 9, 3), MAT.terrazzo); lob.rotation.x = -Math.PI / 2; lob.position.set(0, F + .01, -31.1); lob.receiveShadow = true; World.group.add(lob);
  for (const [x, z] of [[-8, tz - 8], [8, tz - 8], [-8, tz + 8], [8, tz + 8]]) B.box(1.4, TH, 1.4, MAT.stone, x, TH / 2, z, 0, 2);
  for (const y of [5, 10, 15, 21, 28]) B.box(16.6, .45, 16.6, MAT.trim, 0, y + (y === 5 ? .85 : 0), tz, 0, 2);
  B.box(17.4, 1.2, 17.4, MAT.trim, 0, TH + .6, tz, 0, 2);
  const spire = new THREE.ConeGeometry(11.5, 17, 4, 1); spire.rotateY(Math.PI / 4); scaleUV(spire, 3);
  B.add(spire, MAT.slate, M(0, TH + 1.2 + 8.5, tz));
  B.add(new THREE.CylinderGeometry(.08, .08, 4, 6), MAT.metal, M(0, TH + 19, tz));
  B.box(1.4, .1, .1, MAT.metal, 0, TH + 20, tz, 0, 1);
  for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2; for (const o of [-3, 3]) { const px = Math.sin(a) * 8.05 + Math.cos(a) * o, pz = tz + Math.cos(a) * 8.05 - Math.sin(a) * o; B.add(new THREE.PlaneGeometry(2.2, 3.6), MAT.archDark, M(px, 18, pz, a)); } }
  B.add(new THREE.PlaneGeometry(2, 3.2), MAT.archLit, M(0, 12.6, tz + 8.03, 0));
  for (const s of [-1, 1]) B.box(.05, C - F, .72, MAT.trim, s * 7.49, F + (C - F) / 2, -34.05, 0, 1);
  // stone doorway (open), oak doors swung inward against the lobby walls
  for (const s of [-1, 1]) B.box(1.0, F + 4.6, .7, MAT.stone, s * 2.2, (F + 4.6) / 2, -27.9, 0, 2);
  B.box(5.4, .9, .7, MAT.stone, 0, F + 4.45, -27.9, 0, 2);
  for (const s of [-1, 1]) { B.box(.12, 4.0, 1.6, MAT.woodDark, s * 1.75, F + 2.0, -29.6, 0, 1); B.box(.06, .45, .1, MAT.gold, s * 1.67, F + 1.8, -29.0); }
  for (let i = 0; i < 3; i++) { B.box(9 - i * 1.2, .3 * (i + 1), 1.1, MAT.stone, 0, .15 * (i + 1), tz + 9.6 + (2 - i) * 1.0 - 1, 0, 2); addBoxC(0, tz + 9.6 + (2 - i) * 1.0 - 1, 9 - i * 1.2, 1.1, .3 + i * .3, 0, { noCam: true }); }
  const nameT = textTex("ST. MARK'S", { w: 1024, h: 128, size: 78, color: '#2b241c', font: 'Georgia,serif', letter: 14 });
  B.add(new THREE.PlaneGeometry(7.5, .95), new THREE.MeshStandardMaterial({ map: nameT, transparent: true, roughness: .8 }), M(0, 7.4, tz + 8.52));
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2, px = Math.sin(a) * 8.06, pz = tz + Math.cos(a) * 8.06;
    const face = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), MAT.clock); face.position.set(px, 24.5, pz); face.rotation.y = a; World.group.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.65, .14, 8, 40), MAT.trim); ring.position.copy(face.position); ring.rotation.y = a; World.group.add(ring);
    for (const [len, wid, k] of [[1.5, .16, 'h'], [2.2, .1, 'm']]) {
      const pivot = new THREE.Group(); pivot.position.set(px + Math.sin(a) * (k === 'h' ? .04 : .07), 24.5, pz + Math.cos(a) * (k === 'h' ? .04 : .07)); pivot.rotation.y = a;
      const hand = new THREE.Mesh(boxGeo(wid, len, .03), MAT.black); hand.position.y = len / 2 - .2; const inner = new THREE.Group(); inner.add(hand); pivot.add(inner); World.group.add(pivot);
      World.clockHands.push({ inner, k });
    }
  }
  addCollider(-8.7, 8.7, tz - 8.7, tz + 8.7, C, 52);
  FOOTPRINTS.push({ minX: x0 - 1, maxX: x1 + 1, minZ: z0 - 1, maxZ: z1 + 1 }, { minX: -9, maxX: 9, minZ: tz - 9, maxZ: tz + 12 });

  /* ---------- ground floor interior ---------- */
  const zp = -48.6; // classroom partition; the corridor runs between it and the lockers on the south wall
  partition(B, 'x', -44.7, -10, zp, F, C, MAT.hallWall, [{ c: -19, w: 1.3, h: 2.5 }, { c: -36, w: 1.3, h: 2.5 }]);
  partition(B, 'x', 10, 44.7, zp, F, C, MAT.hallWall, [{ c: 19, w: 1.3, h: 2.5 }, { c: 36, w: 1.3, h: 2.5 }]);
  for (const px of [-28, -10, 10, 28]) partition(B, 'z', -55.7, zp, px, F, C, MAT.hallWall);
  // painted-shut doors on the rooms you can't get into (offices, the stairwells)
  for (const [dx, lbl] of [[-36, 'GUIDANCE'], [36, 'MAIN OFFICE']]) { B.box(1.3, 2.5, .06, MAT.woodDark, dx, F + 1.25, zp + .12, 0, 1); addCollider(dx - .65, dx + .65, zp - .1, zp + .2, F, F + 2.5); signPlane(B, lbl, .9, .2, dx, F + 2.75, zp + .1, 0, { size: 40, color: '#efe8d8', bg: '#2b241c' }); }
  signPlane(B, 'RM 102 · THEOLOGY', 1.1, .22, -19, F + 2.78, zp + .1, 0, { size: 36, color: '#efe8d8', bg: '#2b241c' });
  signPlane(B, 'RM 104 · CHEMISTRY', 1.1, .22, 19, F + 2.78, zp + .1, 0, { size: 36, color: '#efe8d8', bg: '#2b241c' });
  // lockers: south wall (either side of the lobby) and along the partition
  const lockerRun = (a0, a1, z, face) => { const len = a1 - a0, m = (a0 + a1) / 2; const g = boxGeo(len, 2.0, .5, 1); scaleUV(g, 1, 1); B.add(g, MAT.locker, M(m, F + 1.0, z)); B.box(len, .12, .52, MAT.metal, m, F + 2.06, z, 0, 1); B.box(len, .1, .5, MAT.black, m, F + .05, z, 0, 1); addCollider(a0, a1, z - .25, z + .25, F, F + 2.1); void face; };
  lockerRun(-44.4, -8.2, -34.6, -1); lockerRun(8.2, 44.4, -34.6, -1);
  lockerRun(-34.8, -20, zp + .34, 1); lockerRun(-17.6, -10.2, zp + .34, 1); lockerRun(10.2, 17.6, zp + .34, 1); lockerRun(20.4, 34.8, zp + .34, 1);
  addInteract({ id: 'locker214', x: -22, z: -35.6, r: 1.6, label: 'Open locker 214', run: () => toast('Locker 214, Butler. A Lions jacket, a hairbrush, a folded note in Elise\'s handwriting: Boathouse. Ten.') });
  addInteract({ id: 'locker233', x: 26, z: -35.6, r: 1.6, label: 'Open locker 233', run: () => toast('Locker 233, Franklin. Taped inside the door: a tryout number, 13, and a holy card of St. Mark. Someone has left flowers on the shelf.') });
  // memorial alcove: trophy case, PRAY FOR GRACE, candles
  B.box(7, 2.4, .6, MAT.woodDark, 0, F + 1.2, -55.3, 0, 1); B.add(new THREE.PlaneGeometry(6.6, 1.6), MAT.glass, M(0, F + 1.5, -54.99));
  for (let i = 0; i < 7; i++) { const px = -2.7 + i * .9, hh = .3 + (i % 3) * .14; B.add(new THREE.CylinderGeometry(.08, .12, hh, 10), MAT.gold, M(px, F + .95 + hh / 2, -55.25)); B.add(new THREE.SphereGeometry(.09, 10, 8), MAT.gold, M(px, F + 1.0 + hh, -55.25)); B.box(.26, .1, .2, MAT.black, px, F + .9, -55.25); }
  addCollider(-3.5, 3.5, -55.7, -55, F, F + 2.4);
  const grace = canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); g.fillStyle = '#6e1a1d'; g.font = '700 64px Georgia,serif'; g.textAlign = 'center'; g.fillText('PRAY FOR', w / 2, 86); g.fillText('GRACE', w / 2, 156);
    g.fillStyle = '#2a2420'; g.fillRect(96, 196, 320, 300); const gr = g.createLinearGradient(0, 196, 0, 496); gr.addColorStop(0, '#6a5a4c'); gr.addColorStop(1, '#2a2018'); g.fillStyle = gr; g.fillRect(104, 204, 304, 284);
    g.fillStyle = '#4a3024'; g.beginPath(); g.ellipse(256, 330, 66, 84, 0, 0, TAU); g.fill(); g.fillStyle = '#100a08'; g.beginPath(); g.ellipse(256, 300, 92, 90, 0, Math.PI, TAU); g.fill(); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(166 + rr(0, 180), 250 + rr(0, 110), rr(8, 16), 0, TAU); g.fill(); }
    g.fillStyle = '#6e1a1d'; g.fillRect(150, 420, 212, 68); g.fillStyle = '#2a2420'; g.font = 'italic 34px Georgia,serif'; g.fillText('Grace Franklin', w / 2, 548); g.font = '24px Georgia,serif'; g.fillText('Lions Dance · Class of 2008', w / 2, 586); }, { repeat: false });
  vigil(() => {
  B.add(new THREE.PlaneGeometry(1.4, 1.75), new THREE.MeshStandardMaterial({ map: grace, roughness: .9 }), M(0, F + 3.4, -55.66));
  B.box(2.2, .76, .8, MAT.fabric, 0, F + .38, -53.6, 0, 1); addBoxC(0, -53.6, 2.2, .8, .78, F, { noCam: true });
  for (let i = 0; i < 9; i++) { const px = -.9 + (i % 5) * .45 + (i > 4 ? .22 : 0), pz = -53.4 - (i > 4 ? .28 : 0), hh = .08 + (i % 3) * .05; B.add(new THREE.CylinderGeometry(.04, .04, hh, 8), MAT.candle, M(px, F + .76 + hh / 2, pz)); World.flames.push(new THREE.Vector3(px, F + .78 + hh, pz)); }
  for (const s of [-1, 1]) { B.add(new THREE.CylinderGeometry(.08, .06, .3, 8), MAT.glass, M(s * .85, F + .91, -53.85)); for (let k = 0; k < 6; k++) B.add(new THREE.SphereGeometry(.07, 6, 5), k % 2 ? MAT.flowers : MAT.red, M(s * .85 + rr(-.1, .1), F + 1.12 + rr(0, .12), -53.85 + rr(-.1, .1))); }
  addLightSource(0, F + 1.2, -53.2, 0xffa860, 10, 6, false, .2);
  });
  PLACES.memorial = { x: 0, z: -51.4, r: 2.6, label: 'Pray for Grace' };
  // bulletin board and banners in the corridor
  const board = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#a87a4c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2000, ['#6a4a2a', '#c89a6a'], [1, 2], [.2, .5]);
    const note = (x, y, ww, hh, c, lines) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); g.fillStyle = '#c02020'; g.beginPath(); g.arc(x + ww / 2, y + 6, 4, 0, TAU); g.fill(); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; lines.forEach(([t, sz], i) => { g.font = `700 ${sz}px Arial`; g.fillText(t, x + ww / 2, y + 30 + i * (sz + 6)); }); };
    note(18, 16, 150, 110, '#f4f0e2', [['LIONS DANCE', 18], ['TRYOUTS', 16], ['ONE OPEN SPOT', 13], ['Oct. 8 · Gym', 12]]);
    note(184, 20, 140, 92, '#ffe9a0', [['HALLOWEEN', 17], ['DANCE', 17], ['CANCELLED', 16]]);
    note(340, 14, 154, 120, '#e8f0f8', [['GRIEF', 18], ['COUNSELORS', 15], ['AVAILABLE', 15], ['Rm 110 · all week', 11]]);
    note(30, 142, 200, 96, '#f4f0e2', [['MASS FOR GRACE', 16], ['FRANKLIN', 16], ['Sun 9:00 · Chapel', 12]]);
    note(254, 150, 236, 84, '#f8d8d8', [['LIONS @ REGIONALS', 16], ['NOV 20 · FOR GRACE', 14]]); }, { repeat: false });
  B.add(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: board, roughness: .95 }), M(-9.91, F + 2.2, -52.2, Math.PI / 2));
  B.add(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: board, roughness: .95 }), M(9.91, F + 2.2, -52.2, -Math.PI / 2));
  const ban = textTex('GO LIONS · STATE FINALISTS 2003', { w: 1024, h: 128, size: 60, color: '#e9d9a8', bg: '#6e1a1d', letter: 6 });
  B.add(new THREE.PlaneGeometry(7, .9), new THREE.MeshStandardMaterial({ map: ban, roughness: .9, side: THREE.DoubleSide }), M(0, C - .7, -40.5));
  // crucifixes over the classroom doors, a clock, a water fountain
  for (const cx of [-19, 19]) { B.box(.06, .5, .04, MAT.woodDark, cx, F + 3.4, zp + .1); B.box(.3, .06, .04, MAT.woodDark, cx, F + 3.52, zp + .1); }
  B.add(new THREE.CircleGeometry(.3, 24), MAT.clock, M(0, F + 3.2, -34.3, Math.PI));
  B.box(.5, .4, .4, MAT.metalLight, -8.6, F + .9, -48.3, 0, 1); B.box(.1, .9, .1, MAT.metalLight, -8.6, F + .45, -48.3, 0, 1);
  // ceiling lights
  for (let x = -40; x <= 40; x += 8) B.box(2.2, .06, .5, MAT.lightPanel, x, C - .04, -41.5);
  for (const x of [-36, -18, 0, 18, 36]) addLightSource(x, C - .9, -41.5, 0xe8f0ea, 13, 14, false, x === 18 ? .5 : 0);
  addLightSource(0, C - 1.2, -31, 0xfff0d8, 10, 10, false);
  // stairwells at both ends (blocked by a gate: second floor is closed)
  for (const s of [-1, 1]) {
    const sx = s * 42.6;
    for (let i = 0; i < 10; i++) B.box(3.2, .22 * (i + 1), .34, MAT.terrazzo, sx, F + .11 * (i + 1), -45.2 - i * .34, 0, 1);
    for (const e of [-1.62, 1.62]) { B.box(.08, .06, 3.6, MAT.metal, sx + e, F + 1.9, -46.8, 0, 1, 0, 0, 0); }
    addCollider(sx - 1.6, sx + 1.6, -48.6, -44.9, F, C);
    for (let k = 0; k < 9; k++) B.box(.04, 1.4, .04, MAT.metal, sx - 1.6 + k * .4, F + .7, -44.85); B.box(3.2, .06, .06, MAT.metal, sx, F + 1.4, -44.85);
    signPlane(B, '2ND FLOOR CLOSED AFTER 3:30', 1.6, .25, sx, F + 1.65, -44.8, 0, { size: 30, color: '#fff', bg: '#7e1d20' });
  }
  // two classrooms you can walk into
  const room = (cx, title) => {
    const zf = -55.67;
    B.add(new THREE.PlaneGeometry(5.2, 1.4), MAT.chalk, M(cx, F + 1.9, zf + .02)); B.box(5.4, .06, .14, MAT.woodDark, cx, F + 1.18, zf + .06, 0, 1);
    B.box(.06, .5, .04, MAT.woodDark, cx, F + 3.55, zf + .02); B.box(.3, .06, .04, MAT.woodDark, cx, F + 3.67, zf + .02);
    B.box(1.6, .76, .8, MAT.woodDark, cx + 3.6, F + .38, zf + 1.6, 0, 1); addBoxC(cx + 3.6, zf + 1.6, 1.6, .8, .78, F);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) desk(B, cx - 5 + c * 2.1, F, zf + 2.6 + r * 1.3, 0);
    for (const x of [cx - 4, cx + 4]) { B.box(2, .06, .5, MAT.lightPanel, x, C - .04, -52); }
    addLightSource(cx, C - 1.1, -52, 0xeef2ea, 12, 11, false);
    signPlane(B, title, 2.4, .36, cx, F + 2.95, zf + .04, 0, { size: 25, letter: 1, color: '#2a2420', bg: '#efe8d8' });
  };
  room(-19, 'BLESSED ARE THOSE WHO MOURN'); room(19, 'NOTHING IS CREATED OR DESTROYED');
  dressHall(B, F, C, zp);
  PLACES.hall_in = { x: 0, z: -40, r: 6, label: 'Main Hall' };
}
// Hollow building. doors: [{side:'n'|'s'|'e'|'w', at: offset from centre along wall, w, h}]
// wins: [{side, at, w, b: sill height, t: head height}] glazed openings you can see through.
// inner: lining material for the inside faces. ceilH: a lower interior ceiling (the walls above it stay solid).
function hollow(B, { x, z, w, d, h, t = .45, mat, inner = null, doors = [], wins = [], floorMat = null, floorS = 'wood', floorUV = null, roof = 'flat', roofMat = MAT.ceiling, roofH = 4, ceiling = true, ceilH = null, ceilMat = null, ceilUV = 2, floorY = 0, casing = MAT.frame }) {
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
  const walls = { n: { a0: x0, a1: x1, fixed: z0, axis: 'x', inw: 1 }, s: { a0: x0, a1: x1, fixed: z1, axis: 'x', inw: -1 }, w: { a0: z0, a1: z1, fixed: x0, axis: 'z', inw: 1 }, e: { a0: z0, a1: z1, fixed: x1, axis: 'z', inw: -1 } };
  const line = (wl, a, b, y0, y1) => { if (inner) lineWall(B, wl.axis, a, b, wl.fixed + wl.inw * t / 2, wl.inw, y0, y1, inner, floorY, ceilH != null ? ceilH : h); };
  const piece = (wl, a, b, y0, y1, ext) => {
    const len = b - a; if (len <= .01 || y1 - y0 <= .01) return; const mid = (a + b) / 2, hh = y1 - y0, yc = (y0 + y1) / 2;
    if (wl.axis === 'x') { B.box(len + ext, hh, t, mat, mid, yc, wl.fixed); line(wl, a, b, y0, y1); addCollider(a - ext / 2, b + ext / 2, wl.fixed - t / 2, wl.fixed + t / 2, y0, y1); }
    else { B.box(t, hh, len + ext, mat, wl.fixed, yc, mid); line(wl, a, b, y0, y1); addCollider(wl.fixed - t / 2, wl.fixed + t / 2, a - ext / 2, b + ext / 2, y0, y1); }
  };
  for (const [side, wl] of Object.entries(walls)) {
    const base = wl.axis === 'x' ? x : z;
    const ops = [
      ...doors.filter(o => o.side === side).map(o => ({ c: base + (o.at || 0), w: o.w, b: 0, top: o.h })),
      ...wins.filter(o => o.side === side).map(o => ({ c: base + (o.at || 0), w: o.w, b: o.b != null ? o.b : 1, top: o.t != null ? o.t : 2.5, win: true }))
    ].sort((a, b) => a.c - b.c);
    let cur = wl.a0;
    ops.forEach((o, i) => {
      const a = o.c - o.w / 2, b = o.c + o.w / 2;
      piece(wl, cur, a, 0, h, i === 0 ? t : 0);
      piece(wl, a, b, 0, o.b, 0); piece(wl, a, b, o.top, h, 0);
      if (o.win) {
        const gh = o.top - o.b, gy = (o.top + o.b) / 2; if (inner) windowCasing(B, wl.axis, o.c, o.w, o.b, o.top, wl.fixed + wl.inw * (t / 2 + .02), wl.inw, casing);
        if (wl.axis === 'x') { B.add(new THREE.PlaneGeometry(o.w, gh), MAT.glass, M(o.c, gy, wl.fixed)); B.box(o.w + .1, .06, t + .16, MAT.trim, o.c, o.b + .03, wl.fixed, 0, 1); B.box(.06, gh, t + .04, MAT.frame, o.c, gy, wl.fixed, 0, 1); addCollider(a, b, wl.fixed - t / 2, wl.fixed + t / 2, o.b, o.top, { noCam: true }); }
        else { B.add(new THREE.PlaneGeometry(o.w, gh), MAT.glass, M(wl.fixed, gy, o.c, Math.PI / 2)); B.box(t + .16, .06, o.w + .1, MAT.trim, wl.fixed, o.b + .03, o.c, 0, 1); B.box(t + .04, gh, .06, MAT.frame, wl.fixed, gy, o.c, 0, 1); addCollider(wl.fixed - t / 2, wl.fixed + t / 2, a, b, o.b, o.top, { noCam: true }); }
      } else if (o.top < h) { // door frame
        if (wl.axis === 'x') { B.box(o.w + .2, .12, t + .08, MAT.frame, o.c, o.top + .06, wl.fixed, 0, 1); for (const s of [-1, 1]) B.box(.1, o.top, t + .08, MAT.frame, o.c + s * (o.w / 2 + .05), o.top / 2, wl.fixed, 0, 1); }
        else { B.box(t + .08, .12, o.w + .2, MAT.frame, wl.fixed, o.top + .06, o.c, 0, 1); for (const s of [-1, 1]) B.box(t + .08, o.top, .1, MAT.frame, wl.fixed, o.top / 2, o.c + s * (o.w / 2 + .05), 0, 1); }
      }
      cur = b;
    });
    piece(wl, cur, wl.a1, 0, h, t);
  }
  if (floorMat) { const fg = new THREE.PlaneGeometry(w - t, d - t); if (floorUV) scaleUV(fg, floorUV, floorUV * (d - t) / (w - t)); const fm = new THREE.Mesh(fg, floorMat); fm.rotation.x = -Math.PI / 2; fm.position.set(x, .06, z); fm.receiveShadow = true; World.group.add(fm); }
  FLOORS.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, s: floorS });
  FOOTPRINTS.push({ minX: x0 - .5, maxX: x1 + .5, minZ: z0 - .5, maxZ: z1 + .5 });
  if (ceilH != null) { B.box(w - t, .12, d - t, ceilMat || MAT.ceilPaint, x, ceilH + .06, z, 0, ceilUV); addCollider(x0, x1, z0, z1, ceilH, h); }
  if (ceiling) B.box(w + t, .3, d + t, MAT.ceiling, x, h + .15, z, 0, 2);
  // the roof sits on the ceiling slab when there is one and straight on the wall tops when there isn't
  const ry = h + (ceiling ? .3 : 0);
  if (roof === 'gable') { let g = gableGeo(w + t, d + t, roofH, .7); if (!ceiling) g = openUnderside(g); B.add(g, roofMat, M(x, ry, z)); }
  if (roof === 'gableZ') { const g = gableGeo(d + t, w + t, roofH, .7); g.rotateY(Math.PI / 2); B.add(g, roofMat, M(x, ry, z)); }
  addCollider(x0, x1, z0, z1, h, ry + roofH + .5, { noCam: true });
  return { x0, x1, z0, z1 };
}
// Sunlight through stained glass: each window throws a slab of coloured, dusty light along the sun's direction to the floor.
// (The panes sit on solid wall, so the shadow-mapped volumetrics can't do this one.)
function buildShafts(list, w, h, floorY) {
  const pos = [], uv = [], dir = [], idx = [], SL = 9;
  for (const [x, y, z, s] of list) for (let k = 0; k < SL; k++) { const u = (k + .5) / SL, b = pos.length / 3; // vertical sheets, each running from the pane into the room
    for (const [v, l] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { pos.push(x + (u - .5) * w, y + (v - .5) * h, z); uv.push(u, v); dir.push(l, s); } idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aL', new THREE.Float32BufferAttribute(dir, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ uniforms: { uDir: { value: new THREE.Vector3(0, 1, 0) }, uCol: { value: new THREE.Color() }, uFloor: { value: floorY }, uGlass: { value: TEX.stained }, uNoise: NOISE, uTime: U.time },
    vertexShader: `attribute vec2 aL; uniform vec3 uDir; uniform float uFloor; varying vec2 vUv; varying vec3 vP; varying float vK, vL;
      void main(){ vUv = uv; vec3 d = -uDir; float run = min((position.y - uFloor) / max(uDir.y, .12), 13.); vec3 p = position + d * run * aL.x; vK = smoothstep(.02, .3, uDir.z * aL.y); vL = aL.x; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform vec3 uCol; uniform sampler2D uGlass, uNoise; uniform float uTime; varying vec2 vUv; varying vec3 vP; varying float vK, vL;
      void main(){ if (vK <= 0.) discard; vec3 c = textureLod(uGlass, vUv, 3.5).rgb; float n = texture2D(uNoise, vP.xz * .16 + vP.y * .1 + uTime * .006).r, dust = texture2D(uNoise, vP.xy * .9 + uTime * .01).g;
        float e = smoothstep(0., .14, vUv.x) * smoothstep(1., .86, vUv.x) * smoothstep(0., .1, vUv.y) * smoothstep(1., .85, vUv.y); gl_FragColor = vec4((c * c * 2.6 + .04) * uCol * e * vK * (.35 + n * .9 + dust * .25) * mix(1., .25, vL), 1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; World.group.add(mesh);
  World.updaters.push(() => { const night = TOD.night > .5; m.uniforms.uDir.value.copy(sunLight.userData.dir || TOD.sunDir); m.uniforms.uCol.value.copy(sunLight.color).multiplyScalar(sunLight.intensity * (night ? .05 : .034)); mesh.visible = sunLight.intensity > .02 && Math.hypot(camera.position.x - list[0][0], camera.position.z) < 60; });
}
function buildChapel(B) {
  const x = -62, z = 0, w = 32, d = 16, h = 9;
  hollow(B, { x, z, w, d, h, t: .6, mat: MAT.stone, inner: MAT.chapelWall, doors: [{ side: 'e', at: 0, w: 3, h: 4.6 }], floorMat: weather(applyPBR(new THREE.MeshStandardMaterial({ map: TEX.stone, color: 0x8a8378, roughness: .5 }), TEX.stone, { strength: 1.4, vary: .3 }), { stain: .2, sheen: .25, gloss: 3.5, ripple: .02 }), floorS: 'concrete', roof: 'gable', roofMat: MAT.slate, roofH: 7.5, ceiling: false });
  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, .12, { noCam: true });
  for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) B.box(1.4, h + .5, 1.4, MAT.stoneDark, x + sx, (h + .5) / 2, z + sz, 0, 2);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) B.box(1.0, 6.5, 1.1, MAT.stone, x - 12 + i * 6, 3.25, z + s * (d / 2 + .45), 0, 2);
  // gable ends (fill the triangle under the roof)
  const tri = new THREE.Shape(); tri.moveTo(-d / 2 - .3, 0); tri.lineTo(d / 2 + .3, 0); tri.lineTo(0, 7.5); tri.lineTo(-d / 2 - .3, 0);
  // the roof prism overhangs the end walls by .7, so its end caps sit at gx; the gable face and rose windows go just in front of them
  const gx = w / 2 + .6 / 2 + .7;
  const tg = scaleUV(new THREE.ShapeGeometry(tri), .6); const triMat = MAT.stone.clone(); triMat.side = THREE.DoubleSide; for (const sx of [-1, 1]) { const m = new THREE.Mesh(tg, triMat); m.position.set(x + sx * (gx + .03), h, z); m.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; m.castShadow = true; World.group.add(m); }
  Planar.add({ box: [x - w / 2, x + w / 2, z - d / 2, z + d / 2], y: .06, top: 12, far: 120 });
  const shafts = [];
  // stained glass
  const sg = new THREE.PlaneGeometry(1.6, 4.2);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const px = x - 13 + i * 6 + 3, ry = s > 0 ? 0 : Math.PI;
    if (px > x + 13) continue;
    B.add(sg, MAT.stainedOut, M(px, 4.4, z + s * (d / 2 + .31), ry));
    B.add(sg, MAT.stainedIn, M(px, 4.4, z + s * (d / 2 - .335), ry + Math.PI)); for (const q of [-1, 1]) B.box(.14, 4.4, .12, MAT.trim, px + q * .86, 4.4, z + s * (d / 2 - .37), 0, 1); B.box(1.9, .16, .22, MAT.trim, px, 2.22, z + s * (d / 2 - .4), 0, 1); shafts.push([px, 4.4, z + s * (d / 2 - .37), s]);
  }
  B.add(new THREE.CircleGeometry(2.4, 32), MAT.roseOut, M(x - gx - .07, 11, z, -Math.PI / 2));
  B.add(new THREE.CircleGeometry(2.4, 32), MAT.roseIn, M(x - w / 2 + .34, 7.6, z, Math.PI / 2));
  B.add(new THREE.CircleGeometry(1.6, 32), MAT.roseOut, M(x + gx + .07, 11.2, z, Math.PI / 2));
  buildShafts(shafts, 1.45, 3.9, .07);
  // door + porch
  B.box(.25, 4.6, 3.6, MAT.stone, x + w / 2 + .3, 2.3, z - 2.0); B.box(.25, 4.6, .6, MAT.stone, x + w / 2 + .3, 2.3, z + 1.8);
  B.box(.6, .8, 4.4, MAT.stone, x + w / 2 + .35, 5, z, 0, 2);
  B.box(1.6, .12, 5, MAT.stone, x + w / 2 + 1.0, .06, z, 0, 2); addBoxC(x + w / 2 + 1.0, z, 1.6, 5, .12, 0, { noCam: true });
  // belfry & spire
  B.box(4.2, 3.9, 4.2, MAT.stone, x + 11, 16.55, z, 0, 2);
  for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2; B.add(new THREE.PlaneGeometry(1.4, 2.6), MAT.archDark, M(x + 11 + Math.sin(a) * 2.12, h + 7.5, z + Math.cos(a) * 2.12, a)); }
  const sp = new THREE.ConeGeometry(3.1, 13, 4); sp.rotateY(Math.PI / 4); scaleUV(sp, 2); B.add(sp, MAT.slate, M(x + 11, h + 9.5 + 6.5, z));
  B.box(.18, 2.2, .18, MAT.gold, x + 11, h + 24, z); B.box(1.1, .18, .18, MAT.gold, x + 11, h + 24.4, z);
  // interior: pews, altar, cross, confessional
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const px = x - 6 + i * 2.2, pz = z + s * 3.9;
    B.box(.5, .1, 5.2, MAT.woodDark, px, .5, pz, 0, 1); B.box(.1, .9, 5.2, MAT.woodDark, px + .3, .85, pz, 0, 1);
    for (const e of [-2.55, 2.55]) B.box(.6, 1.0, .1, MAT.woodDark, px + .05, .5, pz + e, 0, 1);
    addBoxC(px + .05, pz, .7, 5.2, 1.0, 0, { noCam: true });
  }
  B.box(4, .45, d - 1.4, MAT.stone, x - w / 2 + 2.6, .225, z, 0, 2); addBoxC(x - w / 2 + 2.6, z, 4, d - 1.4, .45, 0, { noCam: true });
  B.box(1.2, 1.1, 3.4, MAT.trim, x - w / 2 + 2.2, 1.0, z, 0, 1); B.box(1.3, .08, 3.6, MAT.gold, x - w / 2 + 2.2, 1.58, z); addBoxC(x - w / 2 + 2.2, z, 1.2, 3.4, 1.5);
  B.box(.2, 4.2, .35, MAT.woodDark, x - w / 2 + .5, 4.5, z, 0, 1); B.box(.2, .35, 2.2, MAT.woodDark, x - w / 2 + .5, 5.4, z, 0, 1);
  for (const s of [-1.1, -.5, .5, 1.1]) { const cx = x - w / 2 + 2.2, cz = z + s; B.add(new THREE.CylinderGeometry(.05, .05, .35 + Math.abs(s) * .1, 8), MAT.candle, M(cx, 1.8 + Math.abs(s) * .05, cz)); World.flames.push(new THREE.Vector3(cx, 2.03 + Math.abs(s) * .1, cz)); }
  addLightSource(x - w / 2 + 3, 2.6, z, 0xffa860, 28, 18, false, .25);
  addLightSource(x + 4, 5.6, z, 0xffc890, 34, 24, false, .04); addLightSource(x - 5, 5.6, z, 0xffc890, 26, 20, false, .04);
  // confessional
  const cx = x + 11.5, cz = z - d / 2 + 1.4;
  B.box(3.2, 2.8, 1.8, MAT.woodDark, cx, 1.4, cz - .2, 0, 1); B.box(3.4, .2, 2.0, MAT.woodDark, cx, 2.9, cz - .2, 0, 1);
  B.add(new THREE.PlaneGeometry(1.0, 2.0), MAT.fabric, M(cx - .8, 1.2, cz + .72)); B.add(new THREE.PlaneGeometry(1.0, 2.0), MAT.fabric, M(cx + .8, 1.2, cz + .72));
  addBoxC(cx, cz - .2, 3.2, 1.8, 2.8);
  PLACES.confession = { x: cx, z: cz + 1.6, r: 1.8 };
  // votive rack by the altar: one candle lit for Grace every hour since Halloween
  { const vx = x - 9.5, vz = z - d / 2 + 1.1;
    B.box(2.0, .9, .5, MAT.woodDark, vx, .45, vz, 0, 1); for (let r = 0; r < 3; r++) B.box(2.0, .05, .16, MAT.metal, vx, .92 + r * .12, vz - .12 + r * .12, 0, 1); addBoxC(vx, vz, 2.0, .5, 1.2);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const px = vx - .84 + k * .28, pz = vz - .12 + r * .12, py = .96 + r * .12; B.add(new THREE.CylinderGeometry(.045, .045, .07, 8), new THREE.MeshStandardMaterial({ color: 0x8a1018, roughness: .3, transparent: true, opacity: .85 }), M(px, py, pz)); if ((k + r) % 3 !== 1) World.flames.push(new THREE.Vector3(px, py + .04, pz)); }
    const card = textTex('FOR GRACE', { w: 256, h: 64, size: 40, color: '#6e1a1d', bg: '#f4f0e4' }); B.add(new THREE.PlaneGeometry(.5, .12), new THREE.MeshStandardMaterial({ map: card }), M(vx, .7, vz + .26));
    addLightSource(vx, 1.4, vz + .4, 0xffa050, 8, 6, false, .35);
    PLACES.votive = { x: vx, z: vz + 1.0, r: 1.8, label: 'Votive candles' }; }
  dressChapel(B, x, z, w, d, h);
  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, h + 9, { noCam: true });
  addCollider(x + 9, x + 13, z - 2, z + 2, h, h + 22, { noCam: true });
}
function buildGym(B) {
  const x = 62, z = 0, w = 34, d = 26, h = 10;
  hollow(B, { x, z, w, d, h, mat: MAT.brick, inner: MAT.blockWall, doors: [{ side: 'w', at: 0, w: 4, h: 3.6 }, { side: 's', at: 0, w: 3, h: 3.2 }], floorMat: MAT.court, floorS: 'wood', ceiling: true });
  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, .06, { noCam: true });
  Planar.add({ box: [x - w / 2, x + w / 2, z - d / 2, z + d / 2], y: .06, top: h, far: 120 });
  { const lines = canvasTex(1024, 512, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(250,250,245,.9)'; g.lineWidth = 5; g.strokeRect(40, 30, W - 80, H - 60); g.beginPath(); g.moveTo(W / 2, 30); g.lineTo(W / 2, H - 30); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, 70, 0, TAU); g.stroke(); g.fillStyle = 'rgba(130,24,30,.78)'; g.fillRect(40, H / 2 - 70, 170, 140); g.fillRect(W - 210, H / 2 - 70, 170, 140); g.strokeRect(40, H / 2 - 70, 170, 140); g.strokeRect(W - 210, H / 2 - 70, 170, 140); g.beginPath(); g.arc(210, H / 2, 70, -Math.PI / 2, Math.PI / 2); g.stroke(); g.beginPath(); g.arc(W - 210, H / 2, 70, Math.PI / 2, Math.PI * 1.5); g.stroke(); g.save(); g.translate(W / 2, H / 2); g.fillStyle = 'rgba(130,24,30,.85)'; g.font = 'bold 54px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIONS', 0, 0); g.restore(); }, { repeat: false });
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(w - .45, d - .45), new THREE.MeshStandardMaterial({ map: lines, transparent: true, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    dm.rotation.x = -Math.PI / 2; dm.position.set(x, .062, z); dm.receiveShadow = true; dm.visible = false; World.group.add(dm); World.courtDecal = dm; }
  B.box(w + 1.2, 1, d + 1.2, MAT.trim, x, h + .6, z, 0, 2);
  for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) B.box(1, h + 1, 1, MAT.stone, x + sx, (h + 1) / 2, z + sz, 0, 2);
  windowRow(B, { x0: x - 14, x1: x + 14, z: z + d / 2 + .23, y: 7.6, face: 'z+', w: 2.6, h: 1.4, step: 4, litChance: .9, lit2: .8 });
  windowRow(B, { x0: x - 14, x1: x + 14, z: z - d / 2 - .23, y: 7.6, face: 'z-', w: 2.6, h: 1.4, step: 4, litChance: .9, lit2: .8 });
  windowRow(B, { x0: z - 10, x1: z + 10, z: x + w / 2 + .23, y: 7.6, face: 'x+', w: 2.6, h: 1.4, step: 5, litChance: .9, lit2: .8 });
  const sign = textTex('GYMNASIUM', { w: 1024, h: 128, size: 76, color: '#e9e2d0', letter: 22 });
  B.add(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshStandardMaterial({ map: sign, transparent: true }), M(x - w / 2 - .24, 5.2, z, -Math.PI / 2));
  B.box(.5, .4, 6, MAT.trim, x - w / 2 - .4, 3.9, z, 0, 1);
  // interior
  for (let i = 0; i < 4; i++) { const hh = .45 * (4 - i), bz = z - d / 2 + 1 + i * .9; B.box(28, hh, .9, MAT.panel, x, hh / 2, bz, 0, 1.2); addBoxC(x, bz, 28, .9, hh, 0, { noCam: true }); } // highest at the wall, stepping down to the court
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { B.box(2.5, .22, .7, MAT.black, x - 9 + i * 9, h - 1.35, z - 6.5 + j * 5, 0, 1); B.box(2.3, .04, .56, MAT.lightPanel, x - 9 + i * 9, h - 1.47, z - 6.5 + j * 5); for (const s of [-1, 1]) B.box(.02, .5, .02, MAT.metal, x - 9 + i * 9 + s, h - 1.0, z - 6.5 + j * 5, 0, 1); }
  const banner = textTex("ST. MARK'S LIONS", { w: 1024, h: 256, size: 78, color: '#e9d9a8', bg: '#7a1a1e', letter: 8 });
  B.add(new THREE.PlaneGeometry(12, 3), new THREE.MeshStandardMaterial({ map: banner, roughness: .9, side: THREE.DoubleSide }), M(x + w / 2 - .29, 6.9, z, -Math.PI / 2));
  const banner2 = textTex('DANCE · STATE FINALISTS 2003', { w: 1024, h: 160, size: 60, color: '#1a1a1a', bg: '#d8c89c', letter: 4 });
  B.add(new THREE.PlaneGeometry(9, 1.4), new THREE.MeshStandardMaterial({ map: banner2, roughness: .9 }), M(x, 5.6, z + d / 2 - .28, Math.PI));
  for (const s of [-1, 1]) { B.box(.1, 1.1, 1.8, MAT.white, x + s * (w / 2 - 1.2), 3.6, z, 0, 1); B.add(new THREE.TorusGeometry(.23, .02, 6, 16), new THREE.MeshStandardMaterial({ color: 0xd2541c }), M(x + s * (w / 2 - 1.5), 3.05, z, 0, 1, 1, 1, Math.PI / 2)); B.box(.1, 3.5, .1, MAT.metal, x + s * (w / 2 - .5), 5.0, z, 0, 1); }
  addLightSource(x - 7, h - 2.2, z, 0xecf0e6, 40, 28, false); addLightSource(x + 8, h - 2.2, z, 0xecf0e6, 40, 28, false);
  dressGym(B, x, z, w, d, h);
  // dance mirror along the far (east) wall, beside the hoop
  { const mz = 6.9, mw = 10.6, mh = 2.4, my = .3 + mh / 2, mx = x + w / 2 - .235;
    const q = QUALITY[settings.quality] || QUALITY.medium; const tw = q.ao ? 1024 : q.shadow ? 768 : 512;
    const mirror = new Reflector(new THREE.PlaneGeometry(mw, mh), { textureWidth: tw, textureHeight: Math.round(tw * mh / mw), clipBias: .003, color: 0xb8bdbf, multisample: q.msaa ? 4 : 0 });
    mirror.position.set(mx - .02, my, z + mz); mirror.rotation.y = -Math.PI / 2; mirror.visible = false;
    mirror.camera.layers.enable(1);
    const base = mirror.onBeforeRender; mirror.onBeforeRender = function (r, s, c, ...a) { if (s.overrideMaterial || !this.visible) return; const on = Planar.u.uPlOn.value; Planar.u.uPlOn.value = 0; base.call(this, r, s, c, ...a); Planar.u.uPlOn.value = on; };
    World.group.add(mirror); World.gymMirror = mirror; World.gymMirrorBox = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
    // backing (seen when the reflection is off), frame and barre
    B.add(new THREE.PlaneGeometry(mw, mh), new THREE.MeshStandardMaterial({ color: 0x8d9497, metalness: .9, roughness: .12 }), M(mx - .01, my, z + mz, -Math.PI / 2));
    for (const yy of [my - mh / 2 - .04, my + mh / 2 + .04]) B.box(.06, .08, mw + .16, MAT.trim, mx - .03, yy, z + mz, 0, 1);
    for (const s of [-1, 1]) B.box(.06, mh + .16, .08, MAT.trim, mx - .03, my, z + mz + s * (mw / 2 + .04), 0, 1);
    B.box(.07, .07, mw - .4, MAT.wood, mx - .38, 1.05, z + mz, 0, 1);
    for (const s of [-1, 0, 1]) B.box(.3, .04, .04, MAT.trim, mx - .2, 1.05, z + mz + s * (mw / 2 - .5), 0, 1);
    addCollider(mx - .45, mx, z + mz - mw / 2, z + mz + mw / 2, 0, 1.2); }
  PLACES.gym_floor = { x: x, z: z + 3, r: 6 };
}
function buildDiner(B) {
  const x = -150, z0 = 157, w = 18, d = 12, z = z0 + d / 2, h = 4.4, x0 = x - w / 2, x1 = x + w / 2, z1 = z0 + d;
  const panel = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f2f3f4'); gr.addColorStop(1, '#c4c8cc'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#9e1f26'; g.fillRect(0, H * .6, W, H * .12); g.fillStyle = '#e8e8ea'; g.fillRect(0, H * .58, W, 2); g.fillRect(0, H * .72, W, 2); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < W; i += 8) g.fillRect(i, H * .74, 1, H * .26); for (let i = 0; i < W; i += 16) g.fillRect(i, 0, 2, H * .58); }), roughness: .22, metalness: .75 });
  const boothX = [-6.6, -3.4, 3.4, 6.6];
  hollow(B, { x, z, w, d, h, t: .35, mat: panel, inner: MAT.dinerWall, ceilH: 3.3, ceilMat: MAT.acoustic, ceilUV: 1.2, casing: MAT.chrome, floorMat: MAT.checker, floorS: 'concrete', floorUV: 5,
    doors: [{ side: 'n', at: 0, w: 1.8, h: 2.5 }],
    wins: [...boothX.map(at => ({ side: 'n', at, w: 2.5, b: 1.05, t: 2.65 })), { side: 'e', at: -2.6, w: 2.2, b: 1.05, t: 2.65 }, { side: 'w', at: -2.6, w: 2.2, b: 1.05, t: 2.65 }] });
  addCollider(x0, x1, z0, z1, 0, .06, { noCam: true });
  Planar.add({ box: [x0, x1, z0, z1], y: .06, top: h, far: 120 });
  // exterior: rounded parapet, fluted skirt, stepped entry, canopy, neon
  B.box(w + 1.2, .55, d + 1.2, MAT.chrome, x, h + .3, z, 0, 2); B.box(w + 1.3, .14, d + 1.3, MAT.vinyl, x, h + .62, z, 0, 2);
  { const sk = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: .6, metalness: .4 });
    B.box(w + .55, .45, .12, sk, x, .22, z1 + .22, 0, 1); for (const s of [-1, 1]) { B.box(.12, .45, d + .55, sk, x + s * (w / 2 + .22), .22, z, 0, 1); B.box(w / 2 - .75, .45, .12, sk, x + s * (w / 4 + .6), .22, z0 - .22, 0, 1); } }
  B.box(3.4, .16, 1.6, MAT.concreteSolid, x, .08, z0 - .9, 0, 1); addBoxC(x, z0 - .9, 3.4, 1.6, .16, 0, { noCam: true });
  B.box(3.6, .12, 1.8, MAT.chrome, x, 3.05, z0 - .95, 0, 1); for (const s of [-1, 1]) B.box(.06, 3.0, .06, MAT.chrome, x + s * 1.7, 1.5, z0 - 1.75, 0, 1);
  // stainless door, propped open
  B.box(.9, 2.4, .05, MAT.chrome, x - 1.35, 1.2, z0 - .5, 0, 1); B.add(new THREE.PlaneGeometry(.6, 1.2), MAT.glass, M(x - 1.35, 1.6, z0 - .53));
  // signage
  const neon = textTex("DALE'S", { w: 512, h: 160, size: 120, color: '#ffd6e0', glow: '#ff3d6e', font: 'Georgia,serif', weight: '700' });
  const neonMat = new THREE.MeshStandardMaterial({ map: neon, emissiveMap: neon, emissive: 0xff5a86, emissiveIntensity: 1, transparent: true, depthWrite: false });
  B.box(7, 2, .3, MAT.black, x, h + 1.8, z0 + .5); B.box(7.2, .1, .4, MAT.chrome, x, h + .82, z0 + .5); B.box(7.2, .1, .4, MAT.chrome, x, h + 2.82, z0 + .5);
  B.add(new THREE.PlaneGeometry(6.6, 2.0), neonMat, M(x, h + 1.8, z0 + .3, Math.PI));
  const neon2 = textTex('DINER · OPEN LATE', { w: 512, h: 96, size: 36, color: '#d8fff6', glow: '#2ee6c8', letter: 6 });
  B.add(new THREE.PlaneGeometry(5.4, 1.0), new THREE.MeshStandardMaterial({ map: neon2, emissiveMap: neon2, emissive: 0x4af0d4, emissiveIntensity: 1, transparent: true, depthWrite: false }), M(x, 3.6, z0 - .2, Math.PI));
  const open = textTex('OPEN', { w: 256, h: 96, size: 70, color: '#ffe0e0', glow: '#ff2030', weight: '700' });
  const openMat = new THREE.MeshStandardMaterial({ map: open, emissiveMap: open, emissive: 0xff3040, emissiveIntensity: 1.6, transparent: true, depthWrite: false });
  B.add(new THREE.PlaneGeometry(.9, .34), openMat, M(x + 3.4, 2.2, z0 + .25, Math.PI));
  // roadside pole sign with a chasing arrow
  const px = x + 12, pz = 146.5;
  B.add(new THREE.CylinderGeometry(.16, .2, 7.5, 10), MAT.metal, M(px, 3.75, pz)); addCircleC(px, pz, .25, 7);
  B.box(4.2, 2.0, .4, MAT.vinyl, px, 7.4, pz, 0, 1); B.box(4.4, .12, .5, MAT.chrome, px, 8.45, pz, 0, 1); B.box(4.4, .12, .5, MAT.chrome, px, 6.35, pz, 0, 1);
  const eat = textTex('EAT', { w: 256, h: 128, size: 100, color: '#fff6d8', glow: '#ffb030', weight: '700' });
  const eatMat = new THREE.MeshStandardMaterial({ map: eat, emissiveMap: eat, emissive: 0xffc060, emissiveIntensity: 1.4, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  B.add(new THREE.PlaneGeometry(3.4, 1.6), eatMat, M(px, 7.4, pz - .22, Math.PI)); B.add(new THREE.PlaneGeometry(3.4, 1.6), eatMat, M(px, 7.4, pz + .22));
  const bulbs = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), MAT.bulb.clone()); m.position.set(px - 1.6 + i * .4 - (i > 6 ? (i - 6) * .4 : 0), 5.6 - (i > 6 ? (i - 6) * .3 : 0), pz - .1); World.group.add(m); bulbs.push(m); }
  World.updaters.push((dt, t) => { const k = Math.floor(t * 6) % 3; bulbs.forEach((b, i) => { b.material.emissiveIntensity = (i % 3 === k ? 3 : .2) * (.3 + TOD.night); }); });
  World.nightFns.push(n => { neonMat.emissiveIntensity = lerp(.7, 2.6, n) * (Math.random() < .004 ? .2 : 1); eatMat.emissiveIntensity = lerp(.5, 2.2, n); openMat.emissiveIntensity = lerp(1, 2.4, n); });
  // menu board by the door, newspaper box, trash can, dumpster out back
  B.box(.9, 1.3, .08, MAT.black, x - 2.6, .9, z0 - .7, .15, 1); signPlane(B, 'TODAY: MEATLOAF · PIE', .8, .36, x - 2.6, 1.2, z0 - .75, Math.PI + .15, { size: 40, color: '#fff', bg: '#151515' });
  B.box(.5, 1.0, .45, new THREE.MeshStandardMaterial({ color: 0x1d4a8a, roughness: .5 }), x + 2.6, .5, z0 - .9, 0, 1); addBoxC(x + 2.6, z0 - .9, .5, .45, 1.0);
  B.box(2.2, 1.4, 1.3, new THREE.MeshStandardMaterial({ color: 0x2e4a32, roughness: .7, metalness: .3 }), x + 4.5, .7, z1 + 1.5, 0, 1); addBoxC(x + 4.5, z1 + 1.5, 2.2, 1.3, 1.4);

  /* ---------- interior ---------- */
  const zc = z0 + 1.4; // booth row along the front windows
  boothX.forEach((bx, i) => {
    const cx = x + bx;
    B.box(1.4, .05, .85, MAT.formica, cx, .78, zc - .05, 0, 1); B.box(1.44, .04, .89, MAT.chrome, cx, .755, zc - .05, 0, 1);
    B.add(new THREE.CylinderGeometry(.06, .06, .72, 10), MAT.chrome, M(cx, .38, zc)); B.add(new THREE.CylinderGeometry(.28, .32, .04, 16), MAT.chrome, M(cx, .02, zc));
    for (const s of [-1, 1]) { // seats with a rolled top and piping
      const sx = cx + s * 1.1;
      B.box(.55, .45, 1.5, MAT.vinyl, sx, .225, zc, 0, 1); B.box(.58, .1, 1.52, MAT.vinyl, sx, .48, zc, 0, 1);
      B.box(.16, .72, 1.5, MAT.vinyl, sx + s * .27, .89, zc, 0, 1); B.add(new THREE.CylinderGeometry(.1, .1, 1.5, 10), MAT.vinylCream, M(sx + s * .29, 1.27, zc, 0, 1, 1, 1, Math.PI / 2));
      for (let k = 0; k < 7; k++) B.add(new THREE.CylinderGeometry(.107, .107, .68, 10), MAT.vinyl, M(sx + s * .2, .88, zc - .642 + k * .214, 0, .42, 1, 1)); for (let k = 0; k < 5; k++) B.add(new THREE.CylinderGeometry(.15, .15, .5, 10), MAT.vinyl, M(sx - s * .02, .5, zc - .6 + k * .3, 0, 1, 1, .3, 0, Math.PI / 2));
    }
    // napkins, ketchup, mustard, sugar, salt & pepper, and a little tableside jukebox against the window
    B.box(.12, .14, .08, MAT.chrome, cx - .2, .87, zc - .42, 0, 1);
    B.add(new THREE.CylinderGeometry(.03, .035, .18, 8), MAT.red, M(cx + .05, .89, zc - .4)); B.add(new THREE.CylinderGeometry(.03, .035, .18, 8), MAT.yellow, M(cx + .12, .89, zc - .4));
    B.add(new THREE.CylinderGeometry(.035, .035, .1, 8), MAT.glass, M(cx + .25, .86, zc - .4)); B.add(new THREE.CylinderGeometry(.036, .036, .03, 8), MAT.chrome, M(cx + .25, .925, zc - .4));
    B.box(.3, .22, .12, MAT.chrome, cx, .91, zc - .44, 0, 1); B.add(new THREE.PlaneGeometry(.24, .1), MAT.amber, M(cx, .94, zc - .375));
    addBoxC(cx, zc, 2.9, 1.55, .9, 0, { noCam: true });
    // pendant lamp
    B.add(new THREE.CylinderGeometry(.006, .006, .9, 4), MAT.black, M(cx, 2.85, zc)); B.add(new THREE.ConeGeometry(.22, .2, 16, 1, true), MAT.vinyl, M(cx, 2.35, zc)); B.add(new THREE.SphereGeometry(.07, 8, 6), MAT.bulb, M(cx, 2.27, zc));
    void i;
  });
  // the corner booth: nobody has sat there since Halloween
  { const cx = x + boothX[0]; B.box(.22, .12, .02, MAT.paper, cx, .86, zc + .1, .3); signPlane(B, 'RESERVED', .2, .08, cx, .87, zc + .09, Math.PI + .3, { size: 60, color: '#6e1a1d', bg: '#f4f0e4' });
    B.add(new THREE.CylinderGeometry(.04, .05, .2, 8), MAT.glass, M(cx - .4, .9, zc + .15)); for (let k = 0; k < 5; k++) B.add(new THREE.SphereGeometry(.045, 6, 5), MAT.flowers, M(cx - .4 + rr(-.06, .06), 1.04 + rr(0, .06), zc + .15 + rr(-.06, .06)));
    B.add(new THREE.CylinderGeometry(.03, .03, .07, 8), MAT.candle, M(cx + .35, .84, zc + .15)); World.flames.push(new THREE.Vector3(cx + .35, .88, zc + .15)); }
  // counter with stools
  const zk = z0 + 7.0; // counter front
  B.box(12, .95, .7, MAT.steelDado, x - .5, .5, zk, 0, .95); B.box(12.02, .07, .72, MAT.vinyl, x - .5, .86, zk, 0, 1); B.box(12.3, .07, .95, MAT.formica, x - .5, 1.0, zk + .05, 0, 1); B.box(12.32, .04, .97, MAT.chrome, x - .5, .975, zk + .05, 0, 1);
  B.box(12, .1, .08, MAT.chrome, x - .5, .2, zk - .38, 0, 1); addBoxC(x - .5, zk, 12, .75, 1.05);
  for (let i = 0; i < 8; i++) { const sx = x - 5.8 + i * 1.5; B.add(new THREE.CylinderGeometry(.24, .22, .1, 16), MAT.vinyl, M(sx, .78, zk - .95)); B.add(new THREE.TorusGeometry(.235, .02, 6, 16), MAT.chrome, M(sx, .76, zk - .95, 0, 1, 1, 1, Math.PI / 2)); B.add(new THREE.CylinderGeometry(.04, .04, .72, 8), MAT.chrome, M(sx, .38, zk - .95)); B.add(new THREE.CylinderGeometry(.2, .22, .03, 14), MAT.chrome, M(sx, .015, zk - .95)); }
  // on the counter: register, pie stand, napkins, coffee cups, a PRAY FOR GRACE jar
  B.box(.45, .3, .4, MAT.black, x + 4.6, 1.2, zk + .1, 0, 1); B.box(.4, .12, .2, MAT.metalLight, x + 4.6, 1.42, zk, -.3, 1); B.add(new THREE.PlaneGeometry(.2, .06), MAT.tealNeon, M(x + 4.6, 1.45, zk - .12, Math.PI));
  for (const [ox, col] of [[-3.6, 0xc87a3a], [-2.4, 0xe8c8a0]]) { B.add(new THREE.CylinderGeometry(.24, .24, .02, 18), MAT.chrome, M(x + ox, 1.12, zk + .05)); B.add(new THREE.CylinderGeometry(.2, .2, .08, 18), new THREE.MeshStandardMaterial({ color: col, roughness: .7 }), M(x + ox, 1.17, zk + .05)); B.add(new THREE.SphereGeometry(.25, 18, 10, 0, TAU, 0, Math.PI / 2), MAT.glass, M(x + ox, 1.13, zk + .05)); }
  for (let i = 0; i < 4; i++) { const cx2 = x - 5 + i * 3; B.add(new THREE.CylinderGeometry(.045, .04, .09, 10), MAT.white, M(cx2, 1.08, zk - .15)); B.add(new THREE.CylinderGeometry(.08, .08, .01, 12), MAT.white, M(cx2, 1.04, zk - .15)); }
  B.add(new THREE.CylinderGeometry(.08, .08, .2, 12), MAT.glass, M(x + 3.6, 1.14, zk - .1)); signPlane(B, 'FOR GRACE', .16, .06, x + 3.6, 1.15, zk - .185, Math.PI, { size: 70, color: '#6e1a1d', bg: '#f4f0e4' });
  // back bar: coffee urns, shake mixers, cake case, soda fountain, menu boards
  const zb = z1 - 2.2; // partition to the kitchen
  B.box(12, .9, .6, MAT.chrome, x - .5, .45, zb - .45, 0, 1); B.box(12, .05, .65, MAT.formica, x - .5, .92, zb - .45, 0, 1); addBoxC(x - .5, zb - .45, 12, .6, .95);
  for (const ox of [-5.2, -4.6]) { B.add(new THREE.CylinderGeometry(.16, .16, .55, 14), MAT.chrome, M(x + ox, 1.22, zb - .45)); B.add(new THREE.CylinderGeometry(.04, .05, .06, 8), MAT.black, M(x + ox, 1.52, zb - .45)); B.add(new THREE.SphereGeometry(.03, 6, 5), MAT.redNeon, M(x + ox, 1.0, zb - .28)); }
  for (const ox of [-3.4, -3.0, -2.6]) { B.box(.18, .42, .2, new THREE.MeshStandardMaterial({ color: 0x4a8a7a, roughness: .3, metalness: .5 }), x + ox, 1.16, zb - .5, 0, 1); B.add(new THREE.CylinderGeometry(.06, .05, .2, 10), MAT.chrome, M(x + ox, 1.04, zb - .36)); }
  B.box(1.4, .8, .55, MAT.chrome, x + .2, 1.35, zb - .45, 0, 1); B.add(new THREE.PlaneGeometry(1.3, .6), MAT.glass, M(x + .2, 1.37, zb - .17)); for (let k = 0; k < 3; k++) for (let s = 0; s < 2; s++) B.add(new THREE.CylinderGeometry(.14, .14, .12, 14), new THREE.MeshStandardMaterial({ color: [0xe8c8a0, 0x7a3020, 0xf0e8e0][k], roughness: .8 }), M(x - .2 + k * .4, 1.06 + s * .36, zb - .45));
  B.box(.8, .5, .35, MAT.chrome, x + 2.4, 1.2, zb - .5, 0, 1); for (let k = 0; k < 4; k++) B.add(new THREE.CylinderGeometry(.02, .02, .14, 6), MAT.black, M(x + 2.15 + k * .17, 1.0, zb - .32));
  const menu = canvasTex(1024, 256, (g, W, H) => { g.fillStyle = '#141414'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '700 30px Arial'; const cols = [['BREAKFAST ALL DAY', [['2 Eggs Any Style', '2.25'], ['Pancakes (3)', '2.75'], ['Western Omelet', '3.95'], ['Coffee · bottomless', '.85']]], ['GRILL', [['Hamburger', '2.95'], ['Cheeseburger', '3.25'], ['Patty Melt', '3.75'], ['Grilled Cheese', '2.25']]], ['SIDES & SHAKES', [['Fries', '1.25'], ['Onion Rings', '1.75'], ['Milkshake', '2.50'], ['Pie a la mode', '2.95']]]];
    cols.forEach(([hd, items], c) => { const x0 = 30 + c * 336; g.fillStyle = '#e8b040'; g.font = '700 30px Arial'; g.fillText(hd, x0, 50); g.font = '24px Arial'; g.fillStyle = '#fff'; items.forEach(([a, b], i) => { g.fillText(a, x0, 100 + i * 38); g.fillText(b, x0 + 250, 100 + i * 38); }); }); }, { repeat: false });
  B.add(new THREE.PlaneGeometry(7.5, 1.6), new THREE.MeshStandardMaterial({ map: menu, emissiveMap: menu, emissive: 0xffffff, emissiveIntensity: .35, roughness: .6 }), M(x - 2.6, 2.45, zb - .11, Math.PI));
  partition(B, 'x', x0 + .2, x1 - .2, zb, 0, 3.3, MAT.dinerWall, [{ c: x + 5.6, w: 1.1, h: 2.2 }], .2);
  // pass-through window into the kitchen with an order wheel
  B.box(2.4, .06, .5, MAT.chrome, x + 3.6, 1.62, zb, 0, 1); B.add(new THREE.PlaneGeometry(2.3, .7), new THREE.MeshStandardMaterial({ color: 0x1a1612, emissive: 0xffd8a0, emissiveIntensity: .35 }), M(x + 3.6, 2.0, zb - .11, Math.PI));
  B.add(new THREE.CylinderGeometry(.3, .3, .04, 16), MAT.chrome, M(x + 3.6, 2.42, zb - .2)); for (let k = 0; k < 6; k++) B.box(.08, .1, .002, MAT.paper, x + 3.6 + Math.cos(k) * .26, 2.32, zb - .2 + Math.sin(k) * .26, -k, 1);
  // kitchen: flat-top grill, fryer, hood, fridge, prep table
  B.box(2.0, .9, .8, MAT.metalLight, x - 3, .45, z1 - .7, 0, 1); B.box(2.0, .05, .8, MAT.black, x - 3, .93, z1 - .7, 0, 1); B.box(2.4, .5, 1.0, MAT.metalLight, x - 3, 2.6, z1 - .7, 0, 1);
  B.box(.8, 1.0, .8, MAT.metalLight, x - 1.4, .5, z1 - .7, 0, 1); B.box(.6, .05, .6, MAT.amber, x - 1.4, 1.0, z1 - .7, 0, 1);
  B.box(1.2, 2.1, .8, MAT.metalLight, x - 7, 1.05, z1 - .7, 0, 1); B.box(.04, 1.6, .04, MAT.chrome, x - 6.5, 1.2, z1 - 1.12, 0, 1);
  B.box(2.4, .9, .8, MAT.metalLight, x + 1.5, .45, z1 - .7, 0, 1);
  addCollider(x0, x1, z1 - 1.2, z1, 0, 3.3);
  addLightSource(x - 2, 2.2, z1 - 1.4, 0xfff0d8, 8, 7, false);
  // jukebox against the west wall, its tubes cycling colour
  const jx = x0 + .7, jz = z0 + 5.0;
  B.box(.7, 1.2, 1.1, MAT.woodDark, jx, .6, jz, 0, 1); const arch = new THREE.CylinderGeometry(.55, .55, .7, 20, 1, false, 0, Math.PI); arch.rotateZ(Math.PI / 2); arch.rotateY(Math.PI / 2); B.add(arch, MAT.woodDark, M(jx, 1.2, jz));
  B.add(new THREE.PlaneGeometry(.8, .4), MAT.glass, M(jx + .36, 1.0, jz, Math.PI / 2)); addBoxC(jx, jz, .7, 1.1, 1.7);
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xff6020, emissiveIntensity: 2.2 }); const tube = new THREE.TorusGeometry(.5, .035, 8, 24, Math.PI); tube.rotateY(Math.PI / 2);
  const tm = new THREE.Mesh(tube, tubeMat); tm.position.set(jx + .37, 1.2, jz); World.group.add(tm); for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.1, 8), tubeMat); st.position.set(jx + .37, .62, jz + s * .5); World.group.add(st); }
  World.updaters.push((dt, t) => { tubeMat.emissive.setHSL((t * .06) % 1, 1, .5); });
  addLightSource(jx + .8, 1.2, jz, 0xff8a50, 4, 4, false, .2);
  // walls: clock, photos, pennant, coat hooks, restroom doors
  const clockM = new THREE.MeshStandardMaterial({ map: TEX.clock, emissiveMap: TEX.clock, emissive: 0xffffff, emissiveIntensity: .25 });
  B.add(new THREE.CircleGeometry(.35, 28), clockM, M(x1 - .23, 2.6, z0 + 8.6, -Math.PI / 2)); B.add(new THREE.TorusGeometry(.37, .03, 8, 28), MAT.redNeon, M(x1 - .24, 2.6, z0 + 8.6, -Math.PI / 2));
  for (let i = 0; i < 4; i++) B.add(new THREE.PlaneGeometry(.45, .35), new THREE.MeshStandardMaterial({ color: [0x6a5040, 0x405a6a, 0x5a5a40, 0x604040][i], roughness: .6 }), M(x1 - .22, 1.85 + (i % 2) * .5, z0 + 6.4 + Math.floor(i / 2) * .7, -Math.PI / 2));
  const pen = textTex('LIONS', { w: 256, h: 96, size: 64, color: '#e8c86a', bg: '#6e1a1d' }); const pg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .25, 0), new THREE.Vector3(0, -.25, 0), new THREE.Vector3(0, 0, 1.2)]); pg.setIndex([0, 1, 2]); pg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, .5], 2)); pg.computeVertexNormals();
  B.add(pg, new THREE.MeshStandardMaterial({ map: pen, side: THREE.DoubleSide }), M(x1 - .25, 2.9, z0 + 4.4));
  signPlane(B, 'GUYS', .5, .16, x0 + .2, 2.35, zb - 1.9, Math.PI / 2, { size: 60, color: '#fff', bg: '#6e1a1d' }); signPlane(B, 'GALS', .5, .16, x0 + .2, 2.35, zb - 3.4, Math.PI / 2, { size: 60, color: '#fff', bg: '#6e1a1d' });
  for (const dz of [-1.9, -3.4]) B.box(.05, 2.1, .9, MAT.woodDark, x0 + .2, 1.05, zb + dz, 0, 1);
  // ceiling fixtures
  for (const ox of [-6, -2, 2, 6]) { B.box(1.6, .05, .4, MAT.lightPanel, x + ox, 3.27, z0 + 5.6); }
  addLightSource(x - 5, 2.15, z0 + 2.2, 0xffd9a8, 9, 9, false); addLightSource(x + 5, 2.15, z0 + 2.2, 0xffd9a8, 9, 9, false); addLightSource(x, 2.5, z0 + 5.6, 0xeef4e8, 13, 12, false, .06);
  addLightSource(x, h + 2, z0 - 1.5, 0xff5a86, 30, 14, true);
  addLightSource(px, 7, pz - 1, 0xffb060, 20, 14, true);
  PLACES.diner = { x: x + 3.4, z: zc + 1.6, r: 2.6, label: "Dale's Diner" };
}
function buildGas(B) {
  const x = -110, z = 162;
  for (const [sx, sz] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) { B.box(.4, 5, .4, MAT.white, x + sx, 2.5, z + sz, 0, 1); addBoxC(x + sx, z + sz, .4, .4, 5); }
  B.box(14, .8, 10, MAT.white, x, 5.3, z, 0, 2); B.box(14.2, .3, 10.2, MAT.red, x, 5.0, z, 0, 2);
  for (const sx of [-3.5, 3.5]) { B.box(5, .06, 1, MAT.lightPanel, x + sx, 4.86, z - 2); B.box(5, .06, 1, MAT.lightPanel, x + sx, 4.86, z + 2); }
  for (const sx of [-3, 3]) { B.box(.8, 1.7, .5, MAT.red, x + sx, .85, z, 0, 1); B.box(.6, .5, .52, MAT.glassDark, x + sx, 1.3, z); B.box(.06, .5, .06, MAT.black, x + sx + .45, 1.0, z, 0, 1); addBoxC(x + sx, z, .8, .5, 1.7); }
  B.box(.6, 1.6, 6, MAT.concreteSolid, x, .3, z, 0, 2);
  // the shop: walk in through the glass door
  const sz = z + 11;
  hollow(B, { x, z: sz, w: 10, d: 6, h: 3.6, t: .3, mat: MAT.siding, inner: MAT.blockWall, ceilH: 3.0, ceilMat: MAT.acoustic, ceilUV: 1.2, floorMat: MAT.lino, floorUV: 5, floorS: 'concrete',
    doors: [{ side: 'n', at: 2.6, w: 1.3, h: 2.3 }], wins: [{ side: 'n', at: -1.6, w: 4.2, b: .8, t: 2.4 }] });
  const gs = textTex('GAS · SNACKS · ICE', { w: 512, h: 96, size: 48, color: '#fff', bg: '#7e1d20', letter: 6 });
  B.add(new THREE.PlaneGeometry(8, 1.4), new THREE.MeshStandardMaterial({ map: gs, emissiveMap: gs, emissive: 0xffffff, emissiveIntensity: .6 }), M(x, 5.3, z - 5.03, Math.PI));
  signPlane(B, 'MIKE\'S MART', 3, .5, x, 3.25, sz - 3.17, Math.PI, { size: 60, color: '#fff', bg: '#1d4a8a', emissive: 0xffffff, ei: .5 });
  // aisles, cooler wall, counter, coffee
  for (const ax of [-3, -.8]) { B.box(1.0, 1.5, 3.2, MAT.metalLight, x + ax, .75, sz + .5, 0, 1); for (const s of [-1, 1]) B.add(new THREE.PlaneGeometry(3.1, 1.3), MAT.products, M(x + ax + s * .51, .8, sz + .5, s * Math.PI / 2)); addBoxC(x + ax, sz + .5, 1.0, 3.2, 1.5); }
  B.box(4.6, 2.2, .6, MAT.metalLight, x - 2.2, 1.1, sz + 2.5, 0, 1); for (let i = 0; i < 4; i++) B.add(new THREE.PlaneGeometry(1.05, 1.9), MAT.cooler, M(x - 3.8 + i * 1.12, 1.15, sz + 2.19, Math.PI)); addBoxC(x - 2.2, sz + 2.5, 4.6, .6, 2.2);
  B.box(2.4, 1.0, .8, MAT.woodDark, x + 3.2, .5, sz + 1.2, 0, 1); B.box(2.5, .05, .9, MAT.formica, x + 3.2, 1.02, sz + 1.2, 0, 1); addBoxC(x + 3.2, sz + 1.2, 2.4, .8, 1.05);
  B.box(.45, .3, .4, MAT.black, x + 2.6, 1.2, sz + 1.2, 0, 1); B.box(.9, .6, .5, MAT.products, x + 3.7, 1.35, sz + 1.25, 0, 1);
  B.box(1.2, .9, .5, MAT.metalLight, x + 3.8, .45, sz + 2.6, 0, 1); for (const k of [0, 1]) B.add(new THREE.CylinderGeometry(.12, .1, .3, 10), MAT.glassDark, M(x + 3.5 + k * .5, 1.05, sz + 2.6));
  signPlane(B, 'LOTTO · POWERBALL $41 MILLION', 1.6, .3, x + 3.2, 2.4, sz + 2.83, Math.PI, { size: 28, color: '#ffe060', bg: '#1a1a1a' });
  const flyer = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#6e1a1d'; g.font = '700 34px Georgia,serif'; g.textAlign = 'center'; g.fillText('PRAY FOR', w / 2, 46); g.fillText('GRACE', w / 2, 86); g.fillStyle = '#3a2a22'; g.fillRect(58, 104, 140, 150); g.fillStyle = '#1a1a1a'; g.font = '16px Georgia,serif'; g.fillText('Vigil · St. Mark\'s Chapel', w / 2, 284); g.fillText('Every night at 7', w / 2, 306); }, { repeat: false });
  B.add(new THREE.PlaneGeometry(.4, .5), new THREE.MeshStandardMaterial({ map: flyer }), M(x + 1.2, 1.7, sz - 3.155, Math.PI));
  for (const ox of [-3, 2]) B.box(1.8, .05, .4, MAT.lightPanel, x + ox, 2.97, sz);
  addLightSource(x, 2.35, sz, 0xeaf6ec, 16, 10, false, .12); addLightSource(x - 2.2, 1.3, sz + 1.7, 0xdcecff, 5, 5, false);
  // shelf edges, cooler door frames, a lotto stand, magazines, cigarettes behind the till, a mop nobody put away
  { const L = Loc(B, x, .06, sz); for (const ax of [-3, -.8]) { for (const y of [.18, .5, .82, 1.14]) L.box(1.12, .025, 3.2, MAT.enamel, ax, y, .5); L.box(1.02, .05, 3.24, MAT.vinyl, ax, 1.5, .5); for (const s of [-1, 1]) L.box(1.04, 1.5, .03, MAT.enamel, ax, .75, .5 + s * 1.61); }
    for (let k = 0; k <= 4; k++) L.box(.05, 1.95, .05, MAT.black, -4.36 + k * 1.12, 1.08, 2.17); L.box(4.6, .28, .1, MAT.vinyl, -2.2, 2.22, 2.2); for (let k = 0; k < 4; k++) { L.box(.03, .5, .04, MAT.chrome, -3.4 + k * 1.12, 1.15, 2.14); for (const y of [.5, .95, 1.4, 1.85]) for (let q = 0; q < 7; q++) L.cyl(.045, .045, .2, [MAT.vinyl, MAT.glassDark, MAT.amber, MAT.fabricBlue][(k + q) % 4], -4.2 + k * 1.12 + q * .13, y - .1, 2.2, 8); }
    L.box(2.4, 1.0, .06, MAT.panel, 3.2, .5, .79, 0, 1); L.box(1.5, .7, .16, MAT.black, 2.9, 1.95, 2.74); for (let r = 0; r < 3; r++) for (let q = 0; q < 14; q++) L.box(.09, .17, .06, [MAT.vinyl, MAT.clothWhite, MAT.fabricGreen, MAT.gold][(q * 3 + r) % 4], 2.24 + q * .103, 1.72 + r * .22, 2.63);
    L.box(.9, 1.3, .3, MAT.metal, 4.5, .66, -1.4, Math.PI / 2); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) L.add(new THREE.BoxGeometry(.2, .26, .01), [MAT.vinyl, MAT.fabricBlue, MAT.paper, MAT.gold][(r + q * 2) % 4], 4.32, .3 + r * .32, -1.74 + q * .22, Math.PI / 2, 1, 1, 1, -.15); L.cyl(.14, .11, .26, MAT.yellow, 1.2, .13, 2.5).cyl(.012, .012, 1.4, MAT.wood, 1.25, .8, 2.62, 6); }
  addLightSource(x, 4.2, z, 0xf4f6ff, 60, 22, false);
}
// Furnished house interior in the house's own frame (lx right, lz toward the front door).
function buildHouses(B) {
  const tints = [0xd9d0bc, 0xb8c4c8, 0xc9b9a0, 0xa9b39a, 0xd2c2c4, 0xe0dccf];
  const spots = [[-200, 118, 0], [-235, 116, 0], [-270, 118, 0], [-305, 117, 0], [-205, 164, Math.PI], [-240, 166, Math.PI], [-275, 164, Math.PI], [-310, 166, Math.PI]];
  const names = ['BUTLER', 'MILLER', 'ANDERSON', 'KOWALSKI', 'FRANKLIN', 'MAXWELL', 'ZAKARIA', 'DELANEY'];
  spots.forEach(([x, z, ry], i) => {
    const w = 11, d = 8, h = 5.2, f = ry === 0 ? 1 : -1;
    const mat = new THREE.MeshStandardMaterial({ map: TEX.siding, color: tints[i % tints.length], roughness: .8 });
    const wallIn = wallpaper(...HOUSE_LOOK[i].paper);
    const fs = f > 0 ? 's' : 'n', bs = f > 0 ? 'n' : 's';
    hollow(B, { x, z, w, d, h, t: .3, mat, inner: wallIn, ceilH: 2.9, floorMat: MAT.floorBoards, floorUV: 4, floorS: 'wood', roof: 'gable', roofMat: MAT.shingle, roofH: 3.4,
      doors: [{ side: fs, at: -1.5 * f, w: 1.1, h: 2.25 }],
      wins: [{ side: fs, at: 1.2 * f, w: 1.2, b: .95, t: 2.3 }, { side: fs, at: 3.6 * f, w: 1.2, b: .95, t: 2.3 }, { side: fs, at: -4 * f, w: 1.1, b: .95, t: 2.3 }, { side: bs, at: 1.6 * f, w: 1.2, b: 1.1, t: 2.3 }, { side: f > 0 ? 'e' : 'w', at: 2.1 * f, w: 1.2, b: 1.15, t: 2.3 }, { side: f > 0 ? 'w' : 'e', at: -1.9 * f, w: 1.1, b: 1.1, t: 2.3 }] });
    B.box(w + .4, .3, d + .4, MAT.stoneDark, x, -.1, z, 0, 2);
    B.box(1.1, 3, 1.1, MAT.brick, x + 3, h + 2, z);
    const fz = z + f * (d / 2);
    windowRow(B, { x0: x - 3.5, x1: x + 3.5, z: fz, y: 4.0, face: f > 0 ? 'z+' : 'z-', w: 1.1, h: 1.1, step: 3.5, litChance: .5 });
    // porch
    B.box(4, .2, 2.4, MAT.woodWeather, x - 1.5 * f, .1, fz + f * 1.2, 0, 1); addBoxC(x - 1.5 * f, fz + f * 1.2, 4, 2.4, .2, 0, { noCam: true });
    B.box(4.2, .15, 2.6, MAT.woodWeather, x - 1.5 * f, 3.0, fz + f * 1.2, 0, 1);
    for (const px of [-3.3, .3]) { B.box(.14, 2.85, .14, MAT.white, x + px * f, 1.55, fz + f * 2.3, 0, 1); addCircleC(x + px * f, fz + f * 2.3, .1, 3); }
    B.box(.25, .3, .12, MAT.lampGlass, x - .6 * f, 2.4, fz + f * .2);
    addLightSource(x - .6 * f, 2.4, fz + f * .6, 0xffc27a, 10, 9, true);
    FOOTPRINTS.push({ minX: x - w / 2 - 1, maxX: x + w / 2 + 1, minZ: z - d / 2 - 3, maxZ: z + d / 2 + 3 });
    // mailbox with the family name
    const mx = x + 4 * f, mz = fz + f * 7;
    B.box(.12, 1.1, .12, MAT.woodDark, mx, .55, mz, 0, 1); B.box(.3, .3, .5, MAT.metal, mx, 1.2, mz);
    signPlane(B, names[i], .5, .12, mx + .155, 1.2, mz, Math.PI / 2, { size: 52, color: '#f2f2f2', bg: '#24262a' });
    World.extraTrees.push({ x: x - 9.8, z: z + f * 7.5, kind: 'oak' });
    furnishHouse(B, x, z, f, names[i], i, wallIn);
    if (names[i] === 'FRANKLIN') vigil(() => { // vigil on the porch
      for (let k = 0; k < 7; k++) { const px = x - 1.5 * f + rr(-1.6, 1.6), pz = fz + f * rr(1.6, 2.2), hh = rr(.08, .2); B.add(new THREE.CylinderGeometry(.05, .05, hh, 8), MAT.candle, M(px, .2 + hh / 2, pz)); World.flames.push(new THREE.Vector3(px, .22 + hh, pz)); }
      for (let k = 0; k < 10; k++) B.add(new THREE.SphereGeometry(.08, 6, 5), k % 3 ? MAT.flowers : MAT.red, M(x - 1.5 * f + rr(-1, 1), .28, fz + f * rr(1.9, 2.3)));
      signPlane(B, 'PRAY FOR GRACE', 1.0, .5, x + 1.2 * f, 1.6, fz - f * .02, f > 0 ? 0 : Math.PI, { size: 54, color: '#6e1a1d', bg: '#f4f0e4' });
      addLightSource(x - 1.5 * f, .6, fz + f * 2, 0xffa860, 6, 5, false, .3);
    });
    if (names[i] === 'BUTLER') { const pen = textTex('LIONS', { w: 256, h: 96, size: 64, color: '#e8c86a', bg: '#6e1a1d' }); B.add(new THREE.PlaneGeometry(.9, .34), new THREE.MeshStandardMaterial({ map: pen, side: THREE.DoubleSide }), M(x + 3.6 * f, 2.75, fz + f * .02, f > 0 ? 0 : Math.PI)); }
  });
  PLACES.butler = { x: -200, z: 128, r: 4, label: 'The Butler house' }; PLACES.franklin = { x: -205, z: 154, r: 4, label: 'The Franklin house' };
}
function buildField(B) {
  const cx = 70, cz = 85;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(92, 46), MAT.field); f.rotation.x = -Math.PI / 2; f.position.set(cx, .04, cz); f.receiveShadow = true; World.group.add(f);
  FOOTPRINTS.push({ minX: cx - 46, maxX: cx + 46, minZ: cz - 23, maxZ: cz + 23 });
  const yel = new THREE.MeshStandardMaterial({ color: 0xd8b53c, roughness: .5 });
  for (const s of [-1, 1]) { const gx = cx + s * 45; B.box(.3, 3, .3, yel, gx, 1.5, cz, 0, 1); B.box(.2, .2, 5.6, yel, gx, 3, cz, 0, 1); for (const e of [-2.8, 2.8]) B.box(.15, 6, .15, yel, gx, 6, cz + e, 0, 1); addCircleC(gx, cz, .3, 3); }
  // bleachers on the north side
  for (let i = 0; i < 6; i++) { const zc = 61 - (i + .5) * .9; B.box(52, .12, .9, MAT.metalLight, cx, .45 * (i + 1), zc, 0, 2); B.box(52, .45 * (i + 1) - .12, .1, MAT.metal, cx, (.45 * (i + 1) - .12) / 2, zc + .45, 0, 2); addCollider(cx - 26, cx + 26, zc - .45, zc + .45, 0, .45 * (i + 1), { noCam: true }); }
  B.box(52, 2.8, .1, MAT.metal, cx, 1.4, 55.55, 0, 2); addCollider(cx - 26, cx + 26, 55.4, 55.6, 0, 3.9);
  for (let i = 0; i < 6; i++) B.box(.1, 1.2, .1, MAT.metalLight, cx - 25 + i * 10, 3.3, 55.6);
  B.box(52, .08, .08, MAT.metalLight, cx, 3.85, 55.6);
  // floodlights
  for (const [sx, sz] of [[-48, -26], [48, -26], [-48, 26], [48, 26]]) {
    const px = cx + sx, pz = cz + sz;
    B.add(new THREE.CylinderGeometry(.18, .3, 18, 8), MAT.metal, M(px, 9, pz)); addCircleC(px, pz, .35, 18);
    B.box(4, 2.2, .4, MAT.metal, px, 18.6, pz, Math.atan2(cx - px, cz - pz));
    const panel = new THREE.Mesh(boxGeo(3.6, 1.8, .1), MAT.flood); panel.position.set(px - Math.sin(Math.atan2(px - cx, pz - cz)) * .3, 18.6, pz - Math.cos(Math.atan2(px - cx, pz - cz)) * .3); panel.rotation.y = Math.atan2(cx - px, cz - pz); World.group.add(panel);
    addLightSource(px - Math.sign(sx) * 4, 16, pz - Math.sign(sz) * 4, 0xeef2ff, 400, 70, true);
  }
  World.nightFns.push(n => { MAT.flood.emissiveIntensity = n * 6; });
  // scoreboard
  const sb = textTex('LIONS  21 · 14  VISITOR', { w: 1024, h: 192, size: 82, color: '#ffcc55', bg: '#0d0d0f', glow: '#ff9900', letter: 4 });
  B.box(12, 4, .5, MAT.black, cx + 56, 7, cz); B.box(.4, 6, .4, MAT.metal, cx + 56, 3, cz - 4); B.box(.4, 6, .4, MAT.metal, cx + 56, 3, cz + 4);
  B.add(new THREE.PlaneGeometry(11, 2.2), new THREE.MeshStandardMaterial({ map: sb, emissiveMap: sb, emissive: 0xffffff, emissiveIntensity: 1.2 }), M(cx + 55.73, 7, cz, -Math.PI / 2));
  addBoxC(cx + 56, cz, .5, 12, 9);
}
function buildWaterTower(B) {
  const x = 150, z = -40;
  for (const [sx, sz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { B.add(new THREE.CylinderGeometry(.25, .3, 22, 6), MAT.metalLight, M(x + sx, 11, z + sz, 0, 1, 1, 1, sz * .025, -sx * .025)); addCircleC(x + sx, z + sz, .35, 22); }
  for (const y of [7, 15]) { B.box(8.2, .15, .15, MAT.metalLight, x, y, z - 3.8); B.box(8.2, .15, .15, MAT.metalLight, x, y, z + 3.8); B.box(.15, .15, 8.2, MAT.metalLight, x - 3.8, y, z); B.box(.15, .15, 8.2, MAT.metalLight, x + 3.8, y, z); }
  const tank = new THREE.CylinderGeometry(6.5, 6.5, 7, 28); B.add(tank, new THREE.MeshStandardMaterial({ color: 0x9aa4a8, roughness: .45, metalness: .7 }), M(x, 25.5, z));
  B.add(new THREE.ConeGeometry(6.8, 3, 28), MAT.metalLight, M(x, 30.5, z));
  const wt = textTex('EVERETT', { w: 1024, h: 160, size: 110, color: '#2a2e33', letter: 20 });
  const wm = new THREE.Mesh(new THREE.CylinderGeometry(6.53, 6.53, 2, 28, 1, true, -.9, 1.8), new THREE.MeshStandardMaterial({ map: wt, transparent: true, roughness: .5 })); wm.position.set(x, 25.5, z); wm.rotation.y = Math.PI * 1.25; World.group.add(wm);
  const red = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 8), MAT.redLight); red.position.set(x, 32.3, z); World.group.add(red);
  World.updaters.push((dt, t) => { red.visible = Math.sin(t * 2.4) > .2; });
}
function buildBoathouse(B) {
  const x = 42, z = -206, w = 8, d = 7, fy = .7, h = 3.4;
  for (const [sx, sz] of [[-4, -3.5], [4, -3.5], [-4, 3.5], [4, 3.5], [0, -3.5], [0, 3.5]]) B.box(.3, 3, .3, MAT.woodDark, x + sx, fy - 1.5, z + sz, 0, 1);
  // deck: the walls stand on it, so the floor you walk on is the floor you see
  B.box(w + .2, .22, d + .2, MAT.woodWeather, x, fy - .11, z, 0, 1); addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, -3, fy, { noCam: true });
  hollow(B, { x, z, w, d, h: h + fy, t: .22, mat: MAT.woodWeather, doors: [{ side: 'w', at: 0, w: 1.4, h: fy + 2.4 }, { side: 'e', at: 0, w: 3.4, h: fy + 2.5 }], roof: 'gable', roofMat: MAT.shingle, roofH: 2.6, ceiling: false });
  FLOORS.pop(); FLOORS.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, s: 'wood' });
  // sill under the west door so the wall doesn't show a gap below the deck
  B.box(.22, fy, 1.4, MAT.woodWeather, x - w / 2, fy / 2, z, 0, 1);
  // steps up to the west door
  for (let i = 0; i < 2; i++) { const sx = x - w / 2 - .45 - (1 - i) * .8; B.box(.8, .35 * (i + 1), 1.6, MAT.woodWeather, sx, .35 * (i + 1) / 2, z, 0, 1); addCollider(sx - .4, sx + .4, z - .8, z + .8, -1, .35 * (i + 1), { noCam: true }); }
  // dock
  for (let i = 0; i < 16; i++) B.box(1, .12, 2.6, MAT.woodWeather, x + w / 2 + .5 + i, fy - .06, z + rr(-.04, .04), rr(-.02, .02), 1);
  addCollider(x + w / 2, x + w / 2 + 16, z - 1.3, z + 1.3, -3, fy, { noCam: true });
  FLOORS.push({ minX: x + w / 2, maxX: x + w / 2 + 16, minZ: z - 1.3, maxZ: z + 1.3, s: 'wood', open: true });
  for (let i = 0; i <= 16; i += 4) for (const s of [-1.3, 1.3]) B.add(new THREE.CylinderGeometry(.12, .12, 3, 6), MAT.woodDark, M(x + w / 2 + .5 + i, fy - 1.2, z + s));
  B.add(new THREE.CylinderGeometry(.05, .05, 1.6, 6), MAT.metal, M(x + w / 2 + 15.5, fy + .8, z + 1.2));
  B.box(.3, .4, .3, MAT.lampGlass, x + w / 2 + 15.5, fy + 1.7, z + 1.2);
  addLightSource(x + w / 2 + 15.5, fy + 1.7, z + 1.2, 0xffb060, 14, 14, true, .1);
  // rowboat
  const hull = new THREE.SphereGeometry(1, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2); hull.scale(1.0, .5, 2.4);
  const boat = new THREE.Mesh(hull, new THREE.MeshStandardMaterial({ color: 0x5a6a5e, roughness: .8, side: THREE.DoubleSide })); boat.position.set(x + w / 2 + 12, LAKE.y + .35, z + 2.6); boat.rotation.y = .3; boat.castShadow = true; World.group.add(boat);
  World.updaters.push((dt, t) => { boat.position.y = LAKE.y + .32 + Math.sin(t * 1.1) * .05; boat.rotation.z = Math.sin(t * .9) * .04; });
  // inside: workbench, canoe on the wall rack, oars, life ring, crates, a hanging lantern
  B.box(2.4, .08, .7, MAT.woodDark, x - 1.6, fy + .9, z + 3.05, 0, 1); for (const s of [-1.1, 1.1]) B.box(.08, .9, .6, MAT.woodDark, x - 1.6 + s, fy + .45, z + 3.05, 0, 1); addBoxC(x - 1.6, z + 3.05, 2.4, .7, .95, fy, { noCam: true });
  B.box(.3, .25, .2, MAT.red, x - 2.2, fy + 1.07, z + 3.05, 0, 1); B.add(new THREE.CylinderGeometry(.08, .08, .2, 8), MAT.metalLight, M(x - 1.2, fy + 1.04, z + 3.05));
  const canoe = new THREE.SphereGeometry(1, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2); canoe.scale(.38, .3, 2.5); canoe.rotateX(Math.PI); canoe.rotateY(Math.PI / 2);
  B.add(canoe, new THREE.MeshStandardMaterial({ color: 0x8a2a1a, roughness: .7, side: THREE.DoubleSide }), M(x, fy + 2.2, z - 3.1));
  for (const s of [-1.2, 1.2]) B.box(.1, .1, .5, MAT.woodDark, x + s, fy + 1.9, z - 3.2, 0, 1);
  for (const s of [0, .25]) { B.add(new THREE.CylinderGeometry(.025, .025, 2.2, 6), MAT.wood, M(x + 3.4 + s, fy + 1.1, z - 3.1, 0, 1, 1, 1, .12)); B.box(.16, .5, .03, MAT.wood, x + 3.4 + s + .12, fy + .2, z - 3.1, 0, 1); }
  B.add(new THREE.TorusGeometry(.32, .08, 8, 18), MAT.lifeRing, M(x + 3.86, fy + 1.7, z + 2, Math.PI / 2)); for (let k = 0; k < 4; k++) B.add(new THREE.TorusGeometry(.32, .085, 6, 4, .3), MAT.red, M(x + 3.86, fy + 1.7, z + 2, Math.PI / 2, 1, 1, 1, 0, k * Math.PI / 2));
  B.box(1, .8, 1, MAT.woodDark, x - 2.8, fy + .4, z - 2.4, .3, 1); B.box(.8, .6, .8, MAT.woodDark, x - 2.7, fy + 1.1, z - 2.3, .7, 1); addBoxC(x - 2.8, z - 2.4, 1.2, 1.2, 1.4, fy);
  B.add(new THREE.TorusGeometry(.3, .07, 6, 14), MAT.rope, M(x + 2.6, fy + .07, z - 2.6, 0, 1, 1, 1, Math.PI / 2));
  B.add(new THREE.CylinderGeometry(.006, .006, .9, 4), MAT.black, M(x, fy + h - .45, z)); B.box(.2, .28, .2, MAT.lampGlass, x, fy + h - 1.0, z);
  // a white ribbon nailed to the doorframe, and the initials scratched into it
  B.box(.04, .5, .02, MAT.paper, x + w / 2 - .2, fy + 2.2, z - 1.8, 0, 1);
  addLightSource(x, fy + h - 1.1, z, 0xffa860, 26, 12, false, .15);
  PLACES.boathouse = { x: x - 1, z: z + 1, r: 2.5, label: 'Boathouse' };
}
function buildClearing(B) {
  const x = -40, z = -165;
  buildDevilsHouse(B);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; B.add(new THREE.DodecahedronGeometry(.32, 0), MAT.rock, M(x + Math.cos(a) * 1.4, heightAt(x, z) + .12, z + Math.sin(a) * 1.4, rr(0, 3))); }
  const ash = new THREE.Mesh(new THREE.CircleGeometry(1.25, 20), MAT.ash); ash.rotation.x = -Math.PI / 2; ash.position.set(x, heightAt(x, z) + .08, z); World.group.add(ash);
  for (let i = 0; i < 4; i++) B.add(new THREE.CylinderGeometry(.11, .13, 1.5, 6), MAT.ember, M(x + rr(-.3, .3), heightAt(x, z) + .2, z + rr(-.3, .3), rr(0, 3), 1, 1, 1, Math.PI / 2 + rr(-.3, .3)));
  addLightSource(x, heightAt(x, z) + 1.1, z, 0xff7a2c, 26, 16, false, .5);
  for (const [a, r] of [[.8, 5.2], [2.6, 5.4], [4.4, 5]]) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; B.add(new THREE.CylinderGeometry(.35, .38, 2.4, 10), MAT.woodDark, M(px, heightAt(px, pz) + .3, pz, a + Math.PI / 2, 1, 1, 1, Math.PI / 2)); addBoxC(px, pz, 1.4, 1.4, .6, -1, { noCam: true }); }
  // candles in a ring
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; const px = x + Math.cos(a) * 3.2, pz = z + Math.sin(a) * 3.2, y0 = heightAt(px, pz); const hh = rr(.15, .32); B.add(new THREE.CylinderGeometry(.045, .05, hh, 8), MAT.candle, M(px, y0 + hh / 2, pz)); World.flames.push(new THREE.Vector3(px, y0 + hh + .05, pz)); }
}
function buildFountain(B) {
  const x = 0, z = 0;
  const outer = new THREE.LatheGeometry([new THREE.Vector2(4.2, 0), new THREE.Vector2(4.6, 0), new THREE.Vector2(4.7, .65), new THREE.Vector2(4.4, .75), new THREE.Vector2(4.2, .7), new THREE.Vector2(4.2, .1)], 48);
  B.add(scaleUV(outer, 6, 1), MAT.stone, M(x, 0, z));
  B.add(new THREE.CylinderGeometry(.5, .7, 2.2, 16), MAT.stone, M(x, 1.1, z));
  const bowl = new THREE.LatheGeometry([new THREE.Vector2(.2, 0), new THREE.Vector2(1.6, .3), new THREE.Vector2(1.8, .55), new THREE.Vector2(1.6, .5), new THREE.Vector2(.2, .25)], 32);
  B.add(bowl, MAT.stone, M(x, 2.1, z));
  B.add(new THREE.CylinderGeometry(.18, .25, 1.0, 12), MAT.stone, M(x, 3.0, z)); B.add(new THREE.SphereGeometry(.3, 12, 8), MAT.stone, M(x, 3.6, z));
  const w1 = new THREE.Mesh(new THREE.CircleGeometry(4.25, 40), MAT.water); w1.rotation.x = -Math.PI / 2; w1.position.set(x, .5, z); World.group.add(w1);
  const w2 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), MAT.water); w2.rotation.x = -Math.PI / 2; w2.position.set(x, 2.55, z); World.group.add(w2);
  World.fountainWater = w1;
  addCircleC(x, z, 4.7, .75);
  // spray particles
  const N = 420, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) seed[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = canvasTex(32, 32, (c, w, h) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, { repeat: false });
  World.softDot = tex;
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: .09, map: tex, transparent: true, opacity: .6, depthWrite: false, color: 0xcfe3ee }));
  World.group.add(pts);
  World.updaters.push((dt, t) => {
    for (let i = 0; i < N; i++) {
      const ph = (t * .55 + seed[i]) % 1, a = seed[i] * 97.3;
      const r = ph * 1.5 + .1, top = i % 3 === 0;
      if (top) { pos[i * 3] = Math.cos(a) * ph * .9; pos[i * 3 + 1] = 3.9 + ph * .5 - ph * ph * 1.8; pos[i * 3 + 2] = Math.sin(a) * ph * .9; }
      else { pos[i * 3] = Math.cos(a) * (1.7 + ph * .25); pos[i * 3 + 1] = 2.6 - ph * ph * 2.1; pos[i * 3 + 2] = Math.sin(a) * (1.7 + ph * .25); }
      void r;
    }
    g.attributes.position.needsUpdate = true;
  });
}
function buildStatue(B) {
  const x = 0, z = 26;
  B.box(1.8, 1.4, 1.8, MAT.stone, x, .7, z, 0, 2); B.box(2.2, .3, 2.2, MAT.stone, x, .15, z, 0, 2);
  const robe = new THREE.LatheGeometry([new THREE.Vector2(.0, 0), new THREE.Vector2(.62, 0), new THREE.Vector2(.55, .5), new THREE.Vector2(.42, 1.2), new THREE.Vector2(.36, 1.6), new THREE.Vector2(.42, 1.75), new THREE.Vector2(.2, 1.95), new THREE.Vector2(0, 1.98)], 24);
  const sm = new THREE.MeshStandardMaterial({ map: TEX.stone, color: 0xb9b4a8, roughness: .8 });
  B.add(robe, sm, M(x, 1.4, z));
  B.add(new THREE.SphereGeometry(.2, 16, 12), sm, M(x, 3.55, z + .02));
  B.add(new THREE.SphereGeometry(.26, 16, 12, 0, TAU, 0, 1.7), sm, M(x, 3.6, z - .02)); // veil
  B.add(new THREE.CapsuleGeometry(.08, .5, 4, 8), sm, M(x - .2, 2.85, z + .28, 0, 1, 1, 1, -1.1, -.3));
  B.add(new THREE.CapsuleGeometry(.08, .5, 4, 8), sm, M(x + .2, 2.85, z + .28, 0, 1, 1, 1, -1.1, .3));
  B.add(new THREE.TorusGeometry(.28, .03, 6, 20), MAT.gold, M(x, 3.92, z - .05, 0, 1, 1, 1, -.25));
  addCircleC(x, z, 1.3, 4);
  const plaque = textTex('S. MARCE · ORA PRO NOBIS', { w: 512, h: 64, size: 32, color: '#3a3226', letter: 3 });
  B.add(new THREE.PlaneGeometry(1.6, .2), new THREE.MeshStandardMaterial({ map: plaque, transparent: true }), M(x, .9, z - .91, Math.PI));
}
function buildFlag() {
  const x = -14, z = -21, y0 = 0;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 12, 8), MAT.metalLight); pole.position.set(x, 6, z); pole.castShadow = true; World.group.add(pole);
  addCircleC(x, z, .15, 12);
  const ft = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#7a1a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#d6b866'; g.fillRect(0, h * .78, w, h * .08); g.font = '700 70px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SA', w / 2, h * .42); }, { repeat: false });
  const fg = new THREE.PlaneGeometry(3.2, 2, 20, 10); fg.translate(1.6, 0, 0);
  const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .9 })); flag.position.set(x + .08, y0 + 10.8, z); flag.castShadow = true; World.group.add(flag);
  const base = fg.attributes.position.array.slice();
  World.updaters.push((dt, t) => { const p = fg.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const u = base[i] / 3.2; p[i + 2] = Math.sin(base[i] * 2.2 - t * 5) * .22 * u + Math.sin(base[i + 1] * 3 - t * 3) * .05 * u; p[i] = base[i] * (1 - .03 * u); } fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); });
}
function buildMisc(B) {
  // lamps along paths
  const okLamp = (x, z) => Math.hypot(x, z) > 11 && Math.hypot(x, z - 26) > 5.5;
  for (let z = -18; z <= 46; z += 16) { if (okLamp(-3.4, z)) lampPost(B, -3.4, z); if (okLamp(3.4, z + 8)) lampPost(B, 3.4, z + 8); }
  for (let x = -40; x <= 36; x += 16) { if (okLamp(x, -3)) lampPost(B, x, -3); if (okLamp(x + 8, 3)) lampPost(B, x + 8, 3); }
  for (let x = -44; x <= 44; x += 22) lampPost(B, x, -21.5);
  for (const [x, z] of [[-30, 58], [-60, 58], [-30, 82], [-60, 82], [62, 30], [62, 46], [-49, 30], [-49, 46], [54, -44], [-54, -44], [0, -64]]) lampPost(B, x, z);
  for (let x = -330; x <= 250; x += 34) lampPost(B, x, 133.5, 6);
  for (let z = 92; z <= 130; z += 18) lampPost(B, -50, z, 5);
  // benches
  World.seats = [];
  for (const [x, z, tx, tz] of [[-6.6, 8.9, 0, 0], [6.6, -8.9, 0, 0], [-8.9, -6.6, 0, 0], [8.9, 6.6, 0, 0], [-7, 20, 0, 22], [7, 32, 0, 30], [-20, 3.2, -20, 0], [20, -3.2, 20, 0], [-30, -21.2, -30, -24], [30, -21.2, 30, -24]]) {
    const fx = tx - x, fz = tz - z, ry = Math.atan2(-fx, -fz); bench(B, x, z, ry);
    const l = Math.hypot(fx, fz) || 1; World.seats.push({ x: x + fx / l * .12, z: z + fz / l * .12, yaw: Math.atan2(fx, fz) });
  }
  // campus trees (hand placed)
  for (const [x, z] of [[-16, 12], [16, 12], [-16, -12], [16, -12], [-24, 30], [24, 30], [-30, 44], [34, 22], [-36, -14], [36, -14], [-90, -10], [-88, 20], [-95, 50], [96, -20], [95, 25], [-26, -66], [24, -66], [-60, -40], [70, -30], [88, 40], [-70, 30], [-12, 70], [10, 72], [-80, 90], [-20, 100], [20, 104]]) World.extraTrees.push({ x, z, kind: 'oak' });
  // bike rack, trash cans, bollards
  for (let i = 0; i < 6; i++) B.add(new THREE.TorusGeometry(.4, .03, 6, 14, Math.PI), MAT.metalLight, M(-14 + i * .6, 0, -27.5));
  for (const [x, z] of [[-6, -3.6], [6, 3.6], [-5, 40], [40, -3], [-40, 3]]) { B.add(new THREE.CylinderGeometry(.3, .28, .9, 12), MAT.metal, M(x, .45, z)); addCircleC(x, z, .32, .9); }
  // bus shelter on the road
  B.box(4, .1, 1.6, MAT.metal, -20, 2.6, 134.5); B.box(4, 2.4, .05, MAT.glassDark, -20, 1.3, 135.3); B.box(1.2, .1, .4, MAT.woodDark, -20, .5, 135); addBoxC(-20, 135.3, 4, .2, 2.6);
  const sign = textTex("ST. MARK'S CATHOLIC HIGH SCHOOL", { w: 1024, h: 128, size: 50, color: '#e9e2d0', letter: 6 });
  B.box(7, 1.6, .5, MAT.brick, -36, .8, 128); B.add(new THREE.PlaneGeometry(6.4, .8), new THREE.MeshStandardMaterial({ map: sign, transparent: true }), M(-36, 1.0, 128.26)); addBoxC(-36, 128, 7, .5, 1.6);
  const town = textTex('EVERETT, N.Y. · POP. 4,210', { w: 512, h: 96, size: 40, color: '#f3f3f3', bg: '#1f5a3a', letter: 3 });
  B.box(.12, 2.4, .12, MAT.metalLight, -175, 1.2, 134); B.add(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshStandardMaterial({ map: town, side: THREE.DoubleSide }), M(-175, 2.3, 134.05));
}

/* ---------- vegetation ---------- */
function shadeLeaf(g) { // fake canopy occlusion: darker underneath and inside, brighter crowns
  g.computeBoundingBox(); const bb = g.boundingBox, p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); const r = mulberry32(p.count);
  for (let i = 0; i < p.count; i++) { const h = (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1); const up = n ? n.getY(i) * .5 + .5 : .5; const k = (.38 + .62 * Math.pow(h, .8)) * (.75 + up * .35) * (.9 + r() * .2); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
// Point every normal of a leaf geometry away from the crown centre: cards then light like a soft volume instead of flat planes.
// a zero-length or NaN normal turns into NaN in the lighting shader, and bloom smears one NaN pixel over the whole frame (the black flicker)
function fixNormals(g) {
  const n = g.attributes.normal; if (!n) return g;
  for (let i = 0; i < n.count; i++) { const x = n.getX(i), y = n.getY(i), z = n.getZ(i), l = Math.hypot(x, y, z); if (!(l > .01)) n.setXYZ(i, 0, 1, 0); else n.setXYZ(i, x / l, y / l, z / l); }
  n.needsUpdate = true; return g;
}
function crownNormals(g, cx, cy, cz, k = .8) {
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i) - cx, (p.getY(i) - cy) * 1.3, p.getZ(i) - cz).normalize(); o.set(n.getX(i), n.getY(i), n.getZ(i)).lerp(v, k).normalize(); n.setXYZ(i, o.x, o.y, o.z); }
  return g;
}
function branchGeo(x0, y0, z0, x1, y1, z1, r0, r1) { // tapered cylinder between two points
  const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r1, r0, len, 6, 1); g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(x0, y0, z0);
  scaleUV(g, 1, len / 2); return g.toNonIndexed();
}
function trunkGeo(h, r0, r1, seed, bend = .25) {
  const g = new THREE.CylinderGeometry(r1, r0, h, 10, 8); g.translate(0, h / 2, 0); const p = g.attributes.position; const r = mulberry32(seed);
  const bx = (r() - .5) * bend, bz = (r() - .5) * bend;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = y / h; const flare = 1 + Math.max(0, .35 - t) * 1.6; p.setXYZ(i, p.getX(i) * flare + bx * t * t * h * .1, y, p.getZ(i) * flare + bz * t * t * h * .1); }
  g.computeVertexNormals(); scaleUV(g, 2, h / 2.2); return g.toNonIndexed();
}
function buildTrees() {
  const R = mulberry32(5);
  // broadleaf (maple / oak): trunk, a few limbs, a dark inner crown and ~60 leaf-cluster cards
  const oak = (() => {
    const wood = [trunkGeo(4.6, .42, .2, 3)];
    const clumps = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R() * .6, rad = 1.3 + R() * 1.1, y = 4.6 + R() * 2.4; clumps.push([Math.cos(a) * rad, y, Math.sin(a) * rad, 1.5 + R() * .7]); wood.push(branchGeo(0, 2.6 + R() * 1.2, 0, Math.cos(a) * rad * .8, y - .6, Math.sin(a) * rad * .8, .16, .06)); }
    clumps.push([0, 7.2, 0, 1.9]);
    const blobs = [], cards = [];
    for (const [cx, cy, cz, cr] of clumps) {
      const s = new THREE.IcosahedronGeometry(cr * .82, 1); const p = s.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (1 + (R() - .5) * .3), p.getY(k) * (.8 + (R() - .5) * .2), p.getZ(k) * (1 + (R() - .5) * .3)); s.translate(cx, cy, cz); blobs.push(s);
      for (let k = 0; k < 9; k++) { const c = new THREE.PlaneGeometry(1.9, 1.9); c.rotateX((R() - .5) * 2.4); c.rotateY(R() * TAU); const u = new THREE.Vector3(R() - .5, (R() - .3) * .8, R() - .5).normalize().multiplyScalar(cr * (.55 + R() * .5)); c.translate(cx + u.x, cy + u.y, cz + u.z); cards.push(c.toNonIndexed()); }
    }
    const leaf = crownNormals(mergeGeometries(cards), 0, 6, 0); const fill = crownNormals(mergeGeometries(blobs), 0, 6, 0, .5);
    return { trunk: mergeGeometries(wood), leaf: shadeLeaf(leaf), fill: shadeLeaf(fill) };
  })();
  // conifer: tiers of drooping needle sprays around a dark inner cone
  const pine = (() => {
    const wood = [trunkGeo(9.5, .3, .06, 7, .1)]; const cards = [];
    const tiers = 8;
    for (let t = 0; t < tiers; t++) {
      const y = 2.4 + t * .92, len = 2.5 * (1 - t / tiers) + .55, n = 7 - Math.floor(t / 3);
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + t * .7 + R() * .4, droop = .35 + R() * .25;
        for (const roll of [0, Math.PI / 2]) { const c = new THREE.PlaneGeometry(len * .9, len); c.translate(0, len / 2, 0); c.rotateY(roll); c.rotateX(Math.PI / 2 + droop); c.rotateY(a); c.translate(0, y, 0); cards.push(c.toNonIndexed()); }
      }
    }
    { const c = new THREE.PlaneGeometry(.9, 1.4); c.translate(0, .7, 0); for (const r of [0, Math.PI / 2]) { const cc = c.clone(); cc.rotateY(r); cc.translate(0, 2.4 + tiers * .92 - .3, 0); cards.push(cc.toNonIndexed()); } }
    const inner = new THREE.ConeGeometry(1.7, 8.6, 10, 4, true); inner.translate(0, 6.4, 0);
    return { trunk: mergeGeometries(wood), leaf: shadeLeaf(crownNormals(mergeGeometries(cards), 0, 6, 0, .6)), fill: shadeLeaf(inner.toNonIndexed()) };
  })();
  // birch: slim white trunk, a second stem, a light and airy crown
  const birch = (() => {
    const wood = [trunkGeo(6.4, .17, .07, 11, .4), branchGeo(.05, 1.2, 0, .6, 5.6, .3, .1, .05)]; const cards = [], blobs = [];
    for (let i = 0; i < 5; i++) { const a = R() * TAU, cx = Math.cos(a) * .8, cz = Math.sin(a) * .8, cy = 4.6 + i * .55;
      const s = new THREE.IcosahedronGeometry(.75, 1); s.translate(cx, cy, cz); blobs.push(s);
      for (let k = 0; k < 7; k++) { const c = new THREE.PlaneGeometry(1.3, 1.3); c.rotateX((R() - .5) * 2.4); c.rotateY(R() * TAU); c.translate(cx + (R() - .5) * 1.4, cy + (R() - .5) * 1.0, cz + (R() - .5) * 1.4); cards.push(c.toNonIndexed()); } }
    return { trunk: mergeGeometries(wood), leaf: shadeLeaf(crownNormals(mergeGeometries(cards), 0, 5.6, 0)), fill: shadeLeaf(mergeGeometries(blobs)) };
  })();
  const list = { pine: [], oak: [], birch: [] };
  const rng = mulberry32(42);
  for (let x = -480; x <= 480; x += 9.5) for (let z = -480; z <= 480; z += 9.5) {
    const px = x + (rng() - .5) * 7, pz = z + (rng() - .5) * 7;
    const d = treeDensity(px, pz); if (d <= 0 || rng() > d * .85) continue; if (treeBlocked(px, pz)) continue;
    const r = rng(); const kind = pz < -70 ? (r < .5 ? 'pine' : r < .85 ? 'oak' : 'birch') : (r < .35 ? 'pine' : r < .9 ? 'oak' : 'birch');
    list[kind].push({ x: px, z: pz, s: .8 + rng() * .6, ry: rng() * TAU });
  }
  for (const t of World.extraTrees) list[t.kind].push({ x: t.x, z: t.z, s: .9 + rng() * .3, ry: rng() * TAU });
  const leafPal = { pine: [0x2a4230, 0x34503a, 0x263a2c, 0x3a4a30], oak: [0xb8481c, 0xd8842c, 0xd0a434, 0x9a2e1c, 0xac5c26, 0x7a8234, 0xe09a34], birch: [0xe6c048, 0xd8aa34, 0xf0d070] };
  const trunkMat = new THREE.MeshStandardMaterial({ map: TEX.bark, color: 0xb0a090, roughness: 1 });
  const birchMat = new THREE.MeshStandardMaterial({ map: TEX.birchBark, roughness: .9 });
  weather(applyPBR(trunkMat, TEX.bark, { strength: 4, ao: 1.1 }), { stain: .25, relief: .003 }); weather(applyPBR(birchMat, TEX.birchBark, { strength: 1.6, ao: .8 }), { stain: .2 });
  const wind = s => {
    s.uniforms.uTime = U.time;
    s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
        vec3 ip = vec3(0.);
      #endif
      float sw = sin(uTime*1.2 + ip.x*.11 + ip.z*.09)*.6 + sin(uTime*2.9 + ip.x*.37)*.2;
      float hk = max(transformed.y - 2.0, 0.);
      float flutter = sin(uTime*7.0 + position.x*3.1 + position.z*2.3 + ip.x) * .03 * hk * .2;
      transformed.x += sw * .05 * hk + flutter; transformed.z += sw * .03 * hk; transformed.y += flutter;`);
  };
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, vertexColors: true }); leafMat.onBeforeCompile = wind;
  const mk = map => { const m = new THREE.MeshStandardMaterial({ map, color: 0xffffff, roughness: .75, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide }); m.onBeforeCompile = wind; return m; };
  const cardMat = { oak: mk(TEX.leaves), birch: mk(TEX.leaves), pine: mk(TEX.needles) };
  const CH = 160; World.treeChunks = []; // spatial chunks so frustum and shadow culling stay cheap
  const dummy = new THREE.Object3D(), col = new THREE.Color(), fillCol = new THREE.Color();
  for (const kind of Object.keys(list)) {
    const geo = kind === 'pine' ? pine : kind === 'oak' ? oak : birch;
    const chunks = new Map();
    for (const t of list[kind]) { const k = Math.floor(t.x / CH) + ',' + Math.floor(t.z / CH); if (!chunks.has(k)) chunks.set(k, []); chunks.get(k).push(t); addCircleC(t.x, t.z, kind === 'oak' ? .45 : .35, 8); }
    for (const arr of chunks.values()) {
      for (const k of ['trunk', 'fill', 'leaf']) if (!geo[k].userData.fixed) { fixNormals(geo[k]); geo[k].userData.fixed = true; }
      const tm = new THREE.InstancedMesh(geo.trunk, kind === 'birch' ? birchMat : trunkMat, arr.length);
      const fm = new THREE.InstancedMesh(geo.fill, leafMat, arr.length);
      const lm = new THREE.InstancedMesh(geo.leaf, cardMat[kind], arr.length);
      arr.forEach((t, i) => { dummy.position.set(t.x, heightAt(t.x, t.z) - .1, t.z); dummy.rotation.set(0, t.ry, 0); dummy.scale.setScalar(t.s); dummy.updateMatrix(); tm.setMatrixAt(i, dummy.matrix); fm.setMatrixAt(i, dummy.matrix); lm.setMatrixAt(i, dummy.matrix); col.set(pick(leafPal[kind])).multiplyScalar(.85 + rand() * .3); lm.setColorAt(i, col); fillCol.copy(col).multiplyScalar(.55); fm.setColorAt(i, fillCol); });
      for (const m of [tm, fm, lm]) { m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); World.group.add(m); World.treeChunks.push(m); }
      fm.castShadow = false;
    }
  }
  World.treeCount = list.pine.length + list.oak.length + list.birch.length;
}
function buildGrass() {
  // where grass may grow, painted at half a metre per pixel: 1 lawn, .4 forest floor, 0 paving, floors and water
  const MS = 2048, S = MS / 1000, X = v => (v + 500) * S, cv = document.createElement('canvas'); cv.width = cv.height = MS; const g2 = cv.getContext('2d', { willReadFrequently: true });
  { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const cg = c.getContext('2d'), im = cg.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = lerp(255, 100, smooth(.2, .5, treeDensity(-500 + (i + .5) / N * 1000, -500 + (j + .5) / N * 1000))); im.data[k + 3] = 255; }
    cg.putImageData(im, 0, 0); g2.drawImage(c, 0, 0, MS, MS); }
  g2.fillStyle = g2.strokeStyle = '#000'; g2.lineCap = 'butt'; g2.lineJoin = 'round';
  for (const [list, pad] of [[ROADS, .7], [PATHS, .35], [TRAILS, -.3]]) for (const p of list) { g2.lineWidth = (p.w + pad) * S; g2.beginPath(); p.pts.forEach(([x, z], i) => i ? g2.lineTo(X(x), X(z)) : g2.moveTo(X(x), X(z))); g2.stroke(); }
  for (const d of [...DISCS, { x: LAKE.x, z: LAKE.z, r: LAKE.r + .5 }]) { g2.beginPath(); g2.arc(X(d.x), X(d.z), (d.r + .2) * S, 0, TAU); g2.fill(); }
  for (const f of [...RECTS_PAVED, ...FLOORS, ...FOOTPRINTS]) g2.fillRect(X(f.minX - .2), X(f.minZ - .2), (f.maxX - f.minX + .4) * S, (f.maxZ - f.minZ + .4) * S);
  const id = g2.getImageData(0, 0, MS, MS).data, md = new Uint8Array(MS * MS); for (let i = 0; i < md.length; i++) md[i] = id[i * 4];
  World.maskTex = new THREE.DataTexture(md, MS, MS, THREE.RedFormat, THREE.UnsignedByteType); World.maskTex.magFilter = World.maskTex.minFilter = THREE.LinearFilter; World.maskTex.needsUpdate = true;
  // a tuft: six fine blades, each a tapering quad and a tip, leaning and curling its own way
  const pos = [], r = mulberry32(3), bl = [];
  for (let b = 0; b < 6; b++) {
    const a = b / 6 * TAU + r() * .9, bx = Math.cos(a) * (.02 + r() * .05), bz = Math.sin(a) * (.02 + r() * .05), h = .6 + r() * .4, lean = .12 + r() * .4, c = Math.cos(a), s = Math.sin(a), wd = .5;
    const at = (side, y, k) => { const l = lean * y * y; pos.push(bx + c * l * .16 - s * side * wd * k, y * h, bz + s * l * .16 + c * side * wd * k); bl.push(-s * side * wd * k, c * side * wd * k); };
    at(-1, 0, 1); at(1, 0, 1); at(-1, .55, .75); at(-1, .55, .75); at(1, 0, 1); at(1, .55, .75); at(-1, .55, .75); at(1, .55, .75); at(0, 1, 0);
  }
  const cnt = pos.length / 3, nrm = new Float32Array(cnt * 3); for (let k = 0; k < cnt; k++) nrm[k * 3 + 1] = 1; // lit like the ground it stands on
  const ig = new THREE.InstancedBufferGeometry(); ig.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ig.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); ig.setAttribute('aW', new THREE.Float32BufferAttribute(bl, 2));
  const R = 24, N = World.grassMax, off = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { off[i * 4] = (r() * 2 - 1) * R; off[i * 4 + 1] = (r() * 2 - 1) * R; off[i * 4 + 2] = r(); off[i * 4 + 3] = r(); }
  ig.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); ig.instanceCount = N;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95, side: THREE.DoubleSide, envMapIntensity: .8 });
  World.grassU = { uPlayer: { value: new THREE.Vector3() }, uR: { value: R }, uHeight: { value: World.heightTex }, uMask: { value: World.maskTex }, uTime: U.time, uTint: { value: new THREE.Color(0x4c4f2c) }, uNoise: NOISE };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, World.grassU);
    s.vertexShader = `attribute vec4 aOff; attribute vec2 aW; uniform vec3 uPlayer, uTint; uniform float uR, uTime; uniform sampler2D uHeight, uMask, uNoise; varying vec3 vG;
      float sampleH(vec2 wp){ vec2 g = (wp + 500.0) / 1000.0 * 255.0; vec2 i = floor(g); vec2 f = g - i;
        float a = texture2D(uHeight, (i + vec2(.5,.5)) / 256.0).r, b = texture2D(uHeight, (i + vec2(1.5,.5)) / 256.0).r;
        float c = texture2D(uHeight, (i + vec2(.5,1.5)) / 256.0).r, d = texture2D(uHeight, (i + vec2(1.5,1.5)) / 256.0).r;
        return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
      ` + s.vertexShader.replace('#include <begin_vertex>', `
        vec2 rel = mod(aOff.xy - uPlayer.xz + uR, 2.0 * uR) - uR, wp = uPlayer.xz + rel;
        float mask = texture2D(uMask, (wp + 500.0) / 1000.0).r, dist = length(rel), lawn = smoothstep(.5, .9, mask);
        vec4 nz = textureLod(uNoise, wp * .031, 0.); float patchy = textureLod(uNoise, wp * .11 + 3.1, 0.).r;
        // tufts drop out one by one toward the edge, so the lawn never ends in a ring
        float vis = step(aOff.w * .9 + .06, mask * mix(.55, 1.0, lawn)) * smoothstep(0., .22, (1. - dist / uR) - aOff.z * .62);
        float hgt = mix(mix(.10, .30, patchy), mix(.045, .105, nz.r), lawn) * (.7 + aOff.z * .6);
        float ang = aOff.w * 43.98, ca = cos(ang), sa = sin(ang); mat2 rot = mat2(ca, -sa, sa, ca);
        vec3 p = position; float up = p.y;
        p.xz -= aW; p.xz *= mix(1.3, 1.0, lawn); p.xz += aW * (.013 + dist * .0011);
        p.xz = rot * p.xz * vis; p.y *= hgt * vis;
        float bend = up * up * hgt;
        p.x += (sin(uTime * 1.5 + wp.x * .33 + wp.y * .21) * .28 + sin(uTime * 3.1 + wp.x * .9) * .08) * bend; p.z += sin(uTime * 1.2 + wp.y * .4) * .16 * bend;
        vec2 away = wp - uPlayer.xz; p.xz += away / max(dist, .001) * (1. - smoothstep(0., .8, dist)) * .8 * bend;
        vec3 transformed = vec3(wp.x + p.x, sampleH(wp) + p.y - .006, wp.y + p.z);
        // same colour as the turf at the root, a little lighter and drier toward the tip
        vec3 dry = uTint * vec3(1.55, 1.22, .95), live = uTint * vec3(.92, 1.06, .8);
        vG = mix(live, dry, clamp(smoothstep(.35, .75, patchy) * .7 + (aOff.z - .5) * .5, 0., 1.)) * mix(.62, 1.35, up); vG = mix(vG, uTint, smoothstep(.35, .95, dist / uR) * .6);`);
    s.fragmentShader = 'varying vec3 vG;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vG;');
  };
  const mesh = new THREE.Mesh(ig, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; World.group.add(mesh);
  World.grass = mesh;
}
function buildAtmosphere() {
  // falling leaves around the camera
  const N = 260, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3), seed = [];
  const pal = [0xc8742a, 0xa8421c, 0xd8b040, 0x8a2c1c].map(c => new THREE.Color(c));
  for (let i = 0; i < N; i++) { seed.push({ x: rr(-30, 30), y: rr(0, 18), z: rr(-30, 30), s: rr(.4, 1), p: rr(0, TAU) }); const c = pick(pal); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  const lt = canvasTex(32, 32, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(16, 16, 12, 6, .6, 0, TAU); g.fill(); }, { repeat: false });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: .22, map: lt, vertexColors: true, transparent: true, alphaTest: .3 }));
  pts.frustumCulled = false; World.group.add(pts);
  World.updaters.push((dt, t) => {
    const c = camera.position; pts.visible = !FLOORS.some(f => !f.open && inRect(c.x, c.z, f)); if (!pts.visible) return;
    for (let i = 0; i < N; i++) { const s = seed[i]; s.y -= dt * (.6 + s.s * .6); s.x += Math.sin(t * 1.3 + s.p) * dt * .8 + dt * .4; s.z += Math.cos(t * .9 + s.p) * dt * .5;
      if (s.y < -2) { s.y = 16; s.x = rr(-30, 30); s.z = rr(-30, 30); }
      let wx = ((s.x - c.x) % 60 + 90) % 60 - 30, wz = ((s.z - c.z) % 60 + 90) % 60 - 30; pos[i * 3] = c.x + wx; pos[i * 3 + 1] = c.y - 4 + s.y; pos[i * 3 + 2] = c.z + wz; }
    g.attributes.position.needsUpdate = true;
  });
  // mist billboards in the woods and over the lake
  const mt = canvasTex(128, 128, (c, w, h) => { const img = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x / w - .5, dy = y / h - .5; const r = Math.sqrt(dx * dx + dy * dy) * 2; const n = fbm(x * .05, y * .05, 3) * .5 + .5; const a = Math.max(0, 1 - r) ** 1.6 * n; const k = (y * w + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = a * 255; } c.putImageData(img, 0, 0); }, { repeat: false });
  const mists = [];
  const mm = new THREE.SpriteMaterial({ map: mt, transparent: true, opacity: .0, depthWrite: false, color: 0xb8c4d0 });
  for (let i = 0; i < 70; i++) {
    let x, z; const k = rand();
    if (k < .35) { const a = rand() * TAU, r = rand() * LAKE.r; x = LAKE.x + Math.cos(a) * r; z = LAKE.z + Math.sin(a) * r; }
    else if (k < .55) { x = -40 + rr(-22, 22); z = -165 + rr(-22, 22); }
    else { x = rr(-160, 160); z = rr(-90, -260); }
    const s = new THREE.Sprite(mm); const y = Math.max(heightAt(x, z), LAKE.y) + rr(.6, 2.2); s.position.set(x, y, z); s.scale.set(rr(14, 26), rr(4, 7), 1); World.group.add(s); mists.push(s);
  }
  World.mistMat = mm;
  // flames
  const fg = new THREE.ConeGeometry(.035, .14, 6); fg.translate(0, .07, 0);
  const fl = new THREE.InstancedMesh(fg, MAT.flame, World.flames.length); const d = new THREE.Object3D();
  World.flames.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); fl.setMatrixAt(i, d.matrix); }); fl.computeBoundingSphere(); World.group.add(fl);
  const fd = new THREE.Object3D();
  World.updaters.push((dt, t) => { World.flames.forEach((p, i) => { fd.position.copy(p); const f = 1 + Math.sin(t * 13 + i * 3.1) * .15 + Math.sin(t * 7.3 + i) * .1; fd.scale.set(1, f, 1); if (p.vigil && World.vigilOn === false) fd.scale.setScalar(0); fd.rotation.z = Math.sin(t * 5 + i) * .1; fd.updateMatrix(); fl.setMatrixAt(i, fd.matrix); }); fl.instanceMatrix.needsUpdate = true; });
  // embers rising from the clearing
  const EN = 70, ep = new Float32Array(EN * 3), es = []; for (let i = 0; i < EN; i++) es.push(rand());
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
  const em = new THREE.Points(eg, new THREE.PointsMaterial({ size: .07, color: 0xff7a30, map: World.softDot, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  World.group.add(em); const by = heightAt(-40, -165);
  World.updaters.push((dt, t) => { for (let i = 0; i < EN; i++) { const ph = (t * .25 + es[i]) % 1; ep[i * 3] = -40 + Math.sin(es[i] * 50 + t) * (.3 + ph); ep[i * 3 + 1] = by + .3 + ph * 4; ep[i * 3 + 2] = -165 + Math.cos(es[i] * 70 + t * .8) * (.3 + ph); } eg.attributes.position.needsUpdate = true; });
}

/* ---------- light pool ---------- */
function buildLightPool() {
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffffff, 0, 20, 2); scene.add(l); World.lights.push(l); }
  World.spotGuard = new THREE.SpotLight(0xe8f0ff, 0, 32, .32, .5, 1.5); scene.add(World.spotGuard, World.spotGuard.target);
  World.spotCar = new THREE.SpotLight(0xfff2d8, 0, 60, .55, .6, 1.2); scene.add(World.spotCar, World.spotCar.target);
  World.spotPreview = new THREE.SpotLight(0xffe0bc, 0, 14, .42, .7, 1.4); World.spotPreview.position.set(-1.2, 3.6, 13.6); World.spotPreview.target.position.set(1.6, 1.0, 10.6); scene.add(World.spotPreview, World.spotPreview.target);
}
let lightPoolT = 0;
function updateLightPool(dt, t, focus) {
  lightPoolT -= dt;
  const night = TOD.night;
  if (lightPoolT <= 0) {
    lightPoolT = .25;
    const cand = [];
    for (const s of World.lightSources) { if (s.nightOnly && night < .25 || s.vigil && World.vigilOn === false) continue; const d = s.pos.distanceToSquared(focus); if (d < 110 * 110) cand.push([d, s]); }
    cand.sort((a, b) => a[0] - b[0]);
    World.lights.forEach((l, i) => { const c = cand[i]; l.userData.src = c ? c[1] : null; if (c) { l.position.copy(c[1].pos); l.color.copy(c[1].color); l.distance = c[1].distance; } });
  }
  if (MAT.lightPanel.userData.dim !== World.dim) { MAT.lightPanel.userData.dim = World.dim; MAT.lightPanel.emissiveIntensity = 1.1 * World.dim; }
  for (const l of World.lights) {
    const s = l.userData.src; if (!s) { l.intensity = damp(l.intensity, 0, 8, dt); continue; }
    const k = s.nightOnly ? smooth(.25, .7, night) : 1;
    const fl = World.dim * (s.flicker ? 1 - s.flicker * (Math.sin(t * 17 + s.pos.x) * .5 + .5) * Math.random() : 1);
    l.intensity = damp(l.intensity, s.intensity * k * fl, World.dim < 1 ? 40 : 10, dt);
  }
}
World.setNight = function (n, golden) {
  const lit = lerp(.15, 1.5, n) + golden * .25;
  MAT.winLit.emissiveIntensity = lit; MAT.winLit2.emissiveIntensity = lit * .9; MAT.archLit.emissiveIntensity = lit;
  MAT.lampGlass.emissiveIntensity = lerp(.3, 2.4, smooth(.2, .7, n));
  MAT.stainedIn.emissiveIntensity = lerp(1.4, .55, n); MAT.stainedOut.emissiveIntensity = lerp(.15, 1.6, n);
  MAT.roseIn.emissiveIntensity = lerp(1.4, .55, n); MAT.roseOut.emissiveIntensity = lerp(.15, 1.6, n);
  MAT.clock.emissiveIntensity = n * 1.1;
  if (World.mistMat) World.mistMat.opacity = lerp(.11, .26, n);
  for (const f of World.nightFns) f(n);
};
World.updaters.push((dt, t) => { if (MAT.screen) MAT.screen.emissiveIntensity = .25 + Math.sin(t * 9) * .05 + (Math.sin(t * 2.3) > .7 ? .12 : 0); });
World.update = function (dt, t, focus) {
  U.time.value = t;
  TEX.water.offset.set(t * .012, t * .007);
  if (World.grassU) World.grassU.uPlayer.value.copy(focus);
  for (const f of World.updaters) f(dt, t);
  // clock hands follow game time
  const h = TOD.hour % 12, m = (TOD.hour % 1) * 60;
  for (const c of World.clockHands) c.inner.rotation.z = -(c.k === 'h' ? h / 12 : m / 60) * TAU;
  updateLightPool(dt, t, focus);
  if (World.treeChunks) for (const m of World.treeChunks) { const c = m.boundingSphere.center; m.visible = Math.hypot(c.x - camera.position.x, c.z - camera.position.z) - m.boundingSphere.radius < 420; }
  sky.position.copy(camera.position); moon.position.copy(camera.position).addScaledVector(TOD.moonDir, 1400);
};
function buildWorld(progress) {
  World.extraTrees = []; World.flames = [];
  buildMaterials();
  const B = new Batch();
  const steps = [
    ['Raising the terrain', () => buildTerrain()],
    ['Laying roads and paths', () => buildGround()],
    ['Building the main hall', () => buildHall(B)],
    ['Building the chapel', () => buildChapel(B)],
    ['Building the gymnasium', () => buildGym(B)],
    ['Opening the diner', () => { buildDiner(B); buildGas(B); buildHouses(B); }],
    ['Lining the field', () => { buildField(B); buildWaterTower(B); }],
    ['Down to the lake', () => { buildBoathouse(B); buildClearing(B); }],
    ['The quad', () => { buildFountain(B); buildStatue(B); buildFlag(); buildMisc(B); }],
    ['Merging geometry', () => { B.flush(World.group); World.ballG = buildBall(); World.group.add(World.ballG); World.vigG = new THREE.Group(); World.group.add(World.vigG); if (World.vigB) World.vigB.flush(World.vigG); }],
    ['Planting the woods', () => buildTrees()],
    ['Growing grass', () => buildGrass()],
    ['Mist', () => { buildAtmosphere(); buildLightPool(); }]
  ];
  return steps.map(([label, fn], i) => ({ label, fn, p: (i + 1) / steps.length }));
}
