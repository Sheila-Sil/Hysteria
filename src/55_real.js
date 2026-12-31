
/* ============================== real assets (photo textures, rigged models) ============================== */
const ASSETS = { base: 'assets/', clips: {}, models: {}, ready: false, progress: 0 };
// Character id -> rigged (Mixamo-style skeleton) glTF file in assets/. Any id from CAST works:
// any CAST id, plus 'photoreal' for the custom student.
// Each one replaces the stylized model and is animated with the shared Mixamo library in assets/Xbot.glb.
const REAL_MODELS = {};
const texLoader = new THREE.TextureLoader(), gltfLoader = new GLTFLoader();
const loadTex = (name, srgb = true) => new Promise(res => texLoader.load(ASSETS.base + name, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; res(t); }, undefined, () => res(null)));
const loadGLB = name => new Promise(res => gltfLoader.load(ASSETS.base + name, g => res(g), undefined, () => res(null)));
const setRep = (ts, x, y = x) => ts.forEach(t => t && t.repeat.set(x, y));

// Keep the vertical component of the hip translation (the axis with the largest magnitude) and pin the other two.
function stripRootMotion(clip) {
  for (const tr of clip.tracks) if (/Hips\.position$/.test(tr.name)) {
    const v = tr.values, m = [0, 0, 0]; for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) m[k] += Math.abs(v[i + k]);
    const up = m.indexOf(Math.max(...m)); const f = [v[0], v[1], v[2]];
    for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) if (k !== up) v[i + k] = f[k];
  }
  clip.tracks = clip.tracks.filter(t => !/\.scale$/.test(t.name) && (!/\.position$/.test(t.name) || /Hips\.position$/.test(t.name)));
  return clip;
}
// Retarget a clip between two humanoid rigs that share bone names but not bone axes or units.
// Works in world space: each source bone's rotation away from its rest pose is applied to the target's rest pose.
function retargetClip(srcScene, dstScene, clip, fps = 30) {
  const src = SkeletonUtils.clone(srcScene), dst = SkeletonUtils.clone(dstScene);
  src.updateMatrixWorld(true); dst.updateMatrixWorld(true);
  const sb = {}, order = []; src.traverse(o => { if (o.isBone) sb[o.name] = o; }); dst.traverse(o => { if (o.isBone) order.push(o); });
  const restS = {}, restD = {}, Q = () => new THREE.Quaternion();
  for (const b of order) { restD[b.name] = b.getWorldQuaternion(Q()); if (sb[b.name]) restS[b.name] = sb[b.name].getWorldQuaternion(Q()); }
  const dstHips = order.find(b => /Hips$/.test(b.name)), srcHips = sb[dstHips?.name];
  const hipRestS = srcHips ? srcHips.getWorldPosition(new THREE.Vector3()) : null, hipRestD = dstHips.getWorldPosition(new THREE.Vector3());
  const ratio = hipRestS ? hipRestD.y / hipRestS.y : 1;
  const mixer = new THREE.AnimationMixer(src); mixer.clipAction(clip).play();
  const n = Math.max(2, Math.round(clip.duration * fps) + 1), times = new Float32Array(n);
  const vals = {}; for (const b of order) vals[b.name] = new Float32Array(n * 4);
  const hipPos = new Float32Array(n * 3);
  const world = {}, pw = Q(), tmp = Q(), wp = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * clip.duration; times[i] = t; mixer.setTime(t); src.updateMatrixWorld(true);
    for (const b of order) {
      const parentWorld = b.parent && b.parent.isBone ? world[b.parent.name] : b.parent.getWorldQuaternion(pw.clone());
      let W;
      if (sb[b.name]) { W = sb[b.name].getWorldQuaternion(Q()).multiply(tmp.copy(restS[b.name]).invert()).multiply(restD[b.name]); }
      else W = parentWorld.clone().multiply(b.quaternion);
      world[b.name] = W;
      const local = parentWorld.clone().invert().multiply(W);
      local.toArray(vals[b.name], i * 4);
    }
    if (srcHips) { srcHips.getWorldPosition(wp); const dy = (wp.y - hipRestS.y) * ratio; const target = hipRestD.clone(); target.y += dy; dstHips.parent.worldToLocal(target); target.toArray(hipPos, i * 3); }
  }
  const tracks = order.map(b => new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, vals[b.name]));
  if (srcHips) tracks.push(new THREE.VectorKeyframeTrack(dstHips.name + '.position', times, hipPos));
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}
// Photo textures ship with a bump and a roughness photo; turn those into proper normal, occlusion and roughness maps.
function photoPBR(m, bump, rough, o) { applyPBR(m, bump || m.map, o); if (rough) m.roughnessMap = rough; m.needsUpdate = true; }
async function loadAssets(onProgress) {
  let done = 0; const total = 11 + 2 + PEOPLE_IDS.length; const tick = () => { done++; ASSETS.progress = done / total; onProgress && onProgress(ASSETS.progress); };
  const T = (n, s) => loadTex(n, s).then(t => { tick(); return t; });
  // textures
  const [bd, bb, br, wd, wb, wr, gd, gn, wn] = await Promise.all([T('brick_diffuse.jpg'), T('brick_bump.jpg', false), T('brick_roughness.jpg', false), T('hardwood2_diffuse.jpg'), T('hardwood2_bump.jpg', false), T('hardwood2_roughness.jpg', false), T('grasslight-big.jpg'), T('grasslight-big-nm.jpg', false), T('waternormals.jpg', false)]);
  if (bd) { setRep([bd, bb, br], .64); Object.assign(MAT.brick, { map: bd, color: new THREE.Color(0xe6dcd4), roughness: .88 }); photoPBR(MAT.brick, bb, br, { strength: 5, vary: .15, ao: 1.1 }); }
  if (wd) {
    setRep([wd, wb, wr], 1, 2); Object.assign(MAT.wood, { map: wd, roughness: .5 }); photoPBR(MAT.wood, wb, wr, { strength: 2.2, vary: .3, ao: .8 });
    const cd = wd.clone(), cb = wb && wb.clone(), cr = wr && wr.clone(); setRep([cd, cb, cr], 21, 32); [cd, cb, cr].forEach(t => t && (t.needsUpdate = true));
    Object.assign(MAT.court, { map: cd, color: new THREE.Color(0xf0d8b8), roughness: .3 }); photoPBR(MAT.court, cb, null, { strength: .7, vary: .2, ao: .5 });
  }
  if (gd) {
    { // the photo is bright summer green: pull its colour most of the way to a tired November olive, keeping the blades' light and dark
      const im = gd.image, c = document.createElement('canvas'); c.width = Math.min(1024, im.width); c.height = Math.min(1024, im.height); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'color'; g.globalAlpha = .82; g.fillStyle = '#6b6a42'; g.fillRect(0, 0, c.width, c.height); gd.image = c; gd.needsUpdate = true; }
    const tm = World.terrainMat; tm.map = gd; if (gn) { tm.normalMap = gn; tm.normalScale = new THREE.Vector2(1.1, 1.1); } const gp = pbrMaps(gd, { rough: .95, vary: .1, ao: 1.1 }); if (gp) { tm.roughnessMap = gp.orm; tm.aoMap = gp.orm; } tm.needsUpdate = true; recolorTerrain(true); }
  if (wn) { MAT.water.normalMap = wn; MAT.water.normalScale.set(.6, .6); MAT.water.needsUpdate = true; if (Anomaly.redWater) Anomaly.redWater.normalMap = wn; TEX.water = wn; }
  // realistic people (Rocketbox avatars + motion capture), streamed in one by one; mannequins stay until each arrives
  await loadPeople(tick);
  // animation library (Mixamo rig) for any extra user-supplied models in REAL_MODELS
  const entries = Object.entries(REAL_MODELS);
  if (entries.length) {
    ASSETS.bot = await loadGLB('Xbot.glb');
    for (const [id, file] of entries) { const m = await loadGLB(file); if (m) { prepareModel(m); ASSETS.models[id] = m; applyRealModel(id, m); } }
  }
  tick();
  ASSETS.ready = true;
  if (wd && World.courtDecal) World.courtDecal.visible = true;
  tick();
  updateSky(true);
  return ASSETS.ready;
}
function applyRealModel(id, m) {
  if (CAST[id]) CAST[id].spec.real = id;
  // every NPC built from this spec (story cast, students, the menu girl) swaps to the realistic body
  for (const n of NPCList) {
    if ((n.def.spec.real || n.id) !== id || n.char.real || n.riding) continue;
    n.def.spec.real = id;
    const old = n.char, vis = old.root.visible; n.char = makeCharacter(n.def.spec); scene.add(n.char.root); n.char.root.visible = vis;
    n.char.root.position.copy(old.root.position); n.char.root.rotation.y = old.root.rotation.y;
    if (n.id === 'ghost') n.char.setOpacity(.92); old.dispose();
  }
  upgradePlayerChar();
  if (typeof preview !== 'undefined' && preview && !preview.real && preview.spec.real === id) setPreview(preview.spec);
  if (Game.state === 'custom' && /^custom_/.test(id)) refreshCustom();
  void m;
}
// swap the player's mannequin for the realistic body once it has loaded (not while driving)
function upgradePlayerChar() {
  const ch = Player.char; if (!ch || ch.real || Player.car || Game.state !== 'play') return;
  const spec = specFor(Game.role); if (!spec.real || !ASSETS.models[spec.real]) return;
  const p = Player.pos.clone(), y = Player.yaw, vis = ch.root.visible; setPlayerChar(spec); Player.char.root.position.copy(p); Player.char.root.rotation.y = y; Player.char.root.visible = vis;
}
// Give a loaded rig its own copies of the shared animation library.
function prepareModel(model) {
  const clips = {};
  if (ASSETS.bot) for (const c of ASSETS.bot.animations) if (['idle', 'walk', 'run', 'agree', 'headShake', 'sad_pose'].includes(c.name)) { try { clips[c.name] = retargetClip(ASSETS.bot.scene, model.scene, c); } catch (e) { console.warn('retarget failed', c.name, e); } }
  for (const c of model.animations) if (/samba|dance/i.test(c.name)) clips.dance = stripRootMotion(c.clone());
  model.userData.clips = clips;
}
function recolorTerrain(photo) {
  const g = World.terrainMesh.geometry, pos = g.attributes.position, col = g.attributes.color;
  // November turf: tint the photo so its average lands on a tired olive (and give the blades the same colour)
  const px = texPixels(World.terrainMat.map, 64), avg = [0, 0, 0], want = new THREE.Color(0x5b5a35); if (px) for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) avg[k] += Math.pow(px[i + k] / 255, 2.2) / (px.length / 4);
  const lawn = px ? new THREE.Color(want.r / avg[0], want.g / avg[1], Math.min(want.b / avg[2], 1.6 * want.g / avg[1])) : new THREE.Color(0xb9b49a); World.grassU.uTint.value.copy(want);
  const dry = lawn.clone().multiply(new THREE.Color(1.35, 1.12, .95)), forest = lawn.clone().multiply(new THREE.Color(.62, .46, .42)), mud = lawn.clone().multiply(new THREE.Color(.55, .5, .6)), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const n = fbm(x * .02, z * .02, 3) * .5 + .5, n2 = fbm(x * .07 + 9, z * .07, 2) * .5 + .5;
    c.copy(lawn).lerp(dry, smooth(.45, .9, n2) * .6 + n * .1).lerp(forest, clamp(treeDensity(x, z) * 1.1, 0, .9));
    const dl = Math.hypot(x - LAKE.x, z - LAKE.z); c.lerp(mud, 1 - smooth(LAKE.r - 6, LAKE.r + 8, dl));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true; void photo;
}

/* ---------- rigged, animated characters (any Mixamo-rigged glTF) ---------- */
class RealCharacter {
  constructor(gltf, spec = {}) {
    this.spec = Object.assign({ fem: true, height: 1 }, spec); this.real = true; this.baseScale = 1;
    this.root = new THREE.Group(); this.mode = 'idle'; this.speed = 0; this.dance = 0; this.t = 0; this.phase = 0;
    const model = SkeletonUtils.clone(gltf.scene);
    model.updateMatrixWorld(true);
    let top = -1e9, bot = 1e9; const v = new THREE.Vector3();
    model.traverse(o => { if (o.isBone) { o.getWorldPosition(v); top = Math.max(top, v.y); bot = Math.min(bot, v.y); } });
    if (top < bot) { const box = new THREE.Box3().setFromObject(model); top = box.max.y; bot = box.min.y; }
    const k = 1.68 * (spec.scale || 1) / ((top - bot) || 1);
    model.scale.multiplyScalar(k); model.position.y -= bot * k; this.baseY = model.position.y;
    this.mats = [];
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.material = o.material.clone(); this.mats.push(o.material); if (o.material.map) o.material.map.anisotropy = maxAniso; } });
    this.root.add(model); this.model = model;
    this.bones = {}; model.traverse(o => { if (o.isBone) this.bones[o.name.replace(/^mixamorig:?/, '')] = o; });
    this.mixer = new THREE.AnimationMixer(model); this.actions = {}; this.w = {};
    const map = { idle: 'idle', walk: 'walk', run: 'run', dance: 'dance', sad: 'sad_pose', agree: 'agree', shake: 'headShake' };
    const lib = gltf.userData.clips || {};
    for (const [k2, name] of Object.entries(map)) { const clip = lib[name]; if (!clip) continue; const a = this.mixer.clipAction(clip); a.play(); a.setEffectiveWeight(k2 === 'idle' ? 1 : 0); this.actions[k2] = a; this.w[k2] = k2 === 'idle' ? 1 : 0; }
    this.root.traverse(m => { if (m.isMesh) m.userData.char = this; });
  }
  setOpacity(a) { for (const m of this.mats) { m.transparent = a < 1; m.opacity = a; } }
  dispose() { this.root.removeFromParent(); this.mixer.stopAllAction(); this.mats.forEach(m => m.dispose()); }
  update(dt) {
    this.t += dt; const s = this.speed;
    if (s > .05) this.phase += dt * (3.2 + s * 1.35);
    const want = { idle: 0, walk: 0, run: 0, dance: 0, sad: 0, agree: 0, shake: 0 };
    if (this.mode === 'dance') want.dance = 1;
    else if (this.mode === 'ghost') { want.sad = this.actions.sad ? 1 : 0; want.idle = this.actions.sad ? 0 : 1; }
    else if (this.mode === 'talk') { want.idle = .65; want.agree = .35; }
    else if (this.mode === 'jump') want.run = 1;
    else { const r = clamp((s - .1) / 1.4, 0, 1), q = clamp((s - 2.4) / 2.2, 0, 1); want.idle = 1 - r; want.walk = r * (1 - q); want.run = r * q; }
    for (const [k, a] of Object.entries(this.actions)) { this.w[k] = damp(this.w[k], want[k] || 0, 8, dt); a.setEffectiveWeight(this.w[k]); }
    if (this.actions.walk) this.actions.walk.timeScale = clamp(s / 1.5, .7, 1.7);
    if (this.actions.run) this.actions.run.timeScale = clamp(s / 5, .8, 1.5);
    this.mixer.update(dt);
    const B = this.bones;
    const seated = this.mode === 'sit' || this.mode === 'drive';
    this.model.position.y = damp(this.model.position.y, this.baseY - (seated ? .46 : 0), 10, dt);
    if ((seated || this.mode === 'ghost') && B.LeftUpLeg) {
      this.model.updateMatrixWorld(true);
      const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(this.root.getWorldQuaternion(new THREE.Quaternion()));
      const turn = (bone, ang) => { if (!bone) return; const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion()); const r = new THREE.Quaternion().setFromAxisAngle(ax, ang); bone.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); bone.updateMatrixWorld(true); };
      if (seated) {
        for (const sd of ['Left', 'Right']) { turn(B[sd + 'UpLeg'], -1.45); turn(B[sd + 'Leg'], 1.5); }
        if (this.mode === 'drive') for (const sd of ['Left', 'Right']) { turn(B[sd + 'Arm'], -.9); turn(B[sd + 'ForeArm'], -.4); }
      } else turn(B.Head, .5);
    }
  }
}

/* ---------- realistic people: Microsoft Rocketbox avatars (MIT) with Rocketbox motion capture ---------- */
// assets/people/<id>.glb, converted from the Rocketbox FBX files; anims_f / anims_m hold the shared clips.
// Who wears which Rocketbox body, and how it is recoloured to match the show's cast:
// [avatar file, skin tone, hair colour, recolour hair painted on the scalp too, extras: { freckles, curls: 0..1 }]. Tones are sRGB; null keeps the avatar's own.
// Hairstyles can't move between bodies (most of the hair volume is part of each head mesh), so bodies are picked for their hair.
const LOOKS = {
  anya: ['elise', '#ecc9ad', '#b08a58', true],       // long, loose dark-blonde hair
  elise: ['anya', '#d9ae8e', '#2a1c14', true],        // dark brown, curtain bangs
  lisbeth: ['coach', '#f1d3bf', '#4c3324', true],    // brown hair pulled back for practice
  steven: ['custom_m', '#c39570', '#1b120d', true, { freckles: .8, curls: 1 }], // light brown skin, freckles, short dark curls
  tyler: ['steven', '#c4946c', '#100b09', true],      // black, shaggy
  father: ['father', '#5e3a28', '#0f0b09', true],     // close-cropped, clean-shaven
  coach: ['custom_f', '#d8a47c', '#9e7448', true],   // honey-brown hair pinned up, tanned
  maddie: ['marisol', '#e6c39e', '#0c0908', true],    // long black hair
  bailey: ['sofia', '#5a3626', '#0c0908', true],      // the Bradley twins: long black hair
  brit: ['sofia', '#5d3828', '#0c0908', true],
  ghost: ['tasha', '#be8c64', '#86603c', false],      // Grace: big light-brown curls
  catherine: ['lauren', '#f2d6c4', '#e8dcc2', true],  // Lisbeth's mother, platinum blonde
  leo: ['kevin', '#efcbb0', '#3a281c', true],         // Lisbeth's brother, dark brown hair
  michael: ['dale', '#4e3022', '#0e0a08', true],      // Grace's father, full beard
  theresa: ['priya', '#a8724c', '#1a120d', true],     // Grace's mother, dark curls
  ruth: ['ruth', null, null], pruitt: ['pruitt', null, null], dale: ['danny', null, null],
  // background students, named after the show's extras
  benji: ['kevin', '#e9c6aa', '#c7a46a', true], melanie: ['jen', '#ecc8ac', '#7a5236', true], olivia: ['nora', '#f0d0b8', '#d2b07a', true],
  claire: ['nora', '#e8c4a6', '#3a2618', true], eden: ['custom_f', '#eccab0', '#24170f', true], amy: ['sofia', '#f0cfb8', '#7a3a1e', true],
  custom_f: ['custom_f', null, null], custom_m: ['custom_m', null, null]
};
const PEOPLE_IDS = Object.keys(LOOKS);
const PEOPLE_MALE = new Set(['steven', 'tyler', 'father', 'dale', 'pruitt', 'leo', 'michael', 'benji', 'custom_m']);
const PEOPLE_GAIT = { f: { walk: 1.21, run: 2.77 }, m: { walk: 1.01, run: 2.88 } }; // metres per second the clips were captured at
async function loadPeople(tick) {
  const [af, am] = await Promise.all([loadGLB('people/anims_f.glb'), loadGLB('people/anims_m.glb')]);
  tick(); tick();
  if (!af || !am) { PEOPLE_IDS.forEach(() => tick()); return; }
  ASSETS.anims = { f: af.animations, m: am.animations };
  // the player's own character first, then whoever is on screen, then everyone else
  const first = Game.role ? [Game.role === 'custom' ? 'custom_' + (Game.custom?.build || 'f') : Game.role] : [];
  const order = [...new Set([...first, ...PEOPLE_IDS])];
  for (const id of order) {
    const g = await loadGLB('people/' + (LOOKS[id] ? LOOKS[id][0] : id) + '.glb'); tick();
    if (!g) continue;
    ASSETS.models[id] = preparePerson(g, PEOPLE_MALE.has(id) ? 'm' : 'f');
    applyRealModel(id, ASSETS.models[id]);
    await new Promise(r => setTimeout(r, 0));
  }
}
// Give one avatar its copies of the clips: the hip-height track is rescaled to this body, everything else is shared.
function preparePerson(gltf, sex) {
  const hips = gltf.scene.getObjectByName('Bip01'); const restY = hips ? hips.position.y : 92;
  const src = ASSETS.anims[sex], ref = (src.find(c => c.name === 'idle') || src[0]).tracks.find(t => t.name === 'Bip01.position');
  const refY = ref ? ref.values[1] : restY, k = restY / refY;
  const clips = {};
  for (const c of src) clips[c.name] = new THREE.AnimationClip(c.name, c.duration, c.tracks.filter(t => /^Bip01/.test(t.name)).map(t => {
    if (t.name !== 'Bip01.position') return t;
    const v = t.values.slice(); for (let i = 1; i < v.length; i += 3) v[i] *= k; return new THREE.VectorKeyframeTrack(t.name, t.times, v);
  }));
  return Object.assign({ rb: true, scene: gltf.scene, clips, sex, gait: PEOPLE_GAIT[sex] }, calibratePerson(gltf.scene));
}
// Measure an avatar's own skin colour and hair brightness from its textures, so recolouring lands on the requested tone.
const skinMask = (r, g, b) => { // r,g,b linear; mirrors the shader's mask
  const sr = Math.sqrt(r), sg = Math.sqrt(g), sb = Math.sqrt(b), mx = Math.max(sr, sg, sb), mn = Math.min(sr, sg, sb);
  const warm = sb <= sg + .02 && sg <= sr ? 1 : 0, hue = (sg - sb) / Math.max(sr - sb, 1e-3), sat = (mx - mn) / Math.max(mx, 1e-3);
  return warm * smooth(.3, .42, mx) * (1 - smooth(.5, .66, hue)) * smooth(.07, .15, sat) * (1 - smooth(.6, .78, sat));
};
function texPixels(tex, n = 128) {
  try { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(tex.image, 0, 0, n, n); return g.getImageData(0, 0, n, n).data; } catch (e) { return null; }
}
const median = a => a.sort((x, y) => x - y)[a.length >> 1];
function calibratePerson(root) {
  let head = null, cards = null; const lin = v => Math.pow(v / 255, 2.2);
  root.traverse(o => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (/_head/i.test(m.name) && m.map) head = m.map; if (/opacity/i.test(m.name) && m.map) cards = m.map; } });
  const out = { skinAvg: null, hairRef: .03 };
  const hp = head && texPixels(head), n = 128;
  if (hp) {
    let w = 0, r = 0, g = 0, b = 0; const hair = [];
    for (let i = 0; i < hp.length; i += 4) {
      const R = lin(hp[i]), G = lin(hp[i + 1]), B = lin(hp[i + 2]); if (R + G + B < .004) continue;
      const k = skinMask(R, G, B); w += k; r += R * k; g += G * k; b += B * k;
      const px = (i / 4) % n, py = Math.floor(i / 4 / n); if (px < n * .3 && py < n * .3) continue;
      const l = .2126 * R + .7152 * G + .0722 * B; if (k < .3 && l < .2) hair.push(l);
    }
    if (w > 50) out.skinAvg = new THREE.Vector3(r / w, g / w, b / w);
    if (hair.length > 50) out.hairRef = median(hair); // median: jewellery and lips on the same texture don't skew it
  }
  const cp = cards && texPixels(cards);
  if (cp) { const l = []; for (let i = 0; i < cp.length; i += 4) if (cp[i + 3] > 128) l.push(.2126 * lin(cp[i]) + .7152 * lin(cp[i + 1]) + .0722 * lin(cp[i + 2])); if (l.length > 50) out.cardRef = median(l); }
  return out;
}
// Recolour a Rocketbox texture in the shader. Skin-coloured texels shift to the character's skin tone; on the body texture
// everything that isn't skin becomes the team colour (the Lions' warm-ups); hair (the cards, and the scalp painted on the head
// texture outside the eye/mouth corner) takes the character's hair colour while keeping its strands' light and dark.
const SKIN_REF = new THREE.Color('#d8a68c'); // fallback average skin of the stock avatars
function tintPerson(m, o) {
  const { tone, team, hair, hairRef = .03, skinAvg, part } = o; // part: 'card' | 'head' | 'body'
  const doHair = hair && (part === 'card' || (part === 'head' && o.headHair));
  const uTone = new THREE.Vector3(1, 1, 1), uTeam = new THREE.Vector3(1, 1, 1), uHair = new THREE.Vector3(1, 1, 1);
  if (tone) { const t = new THREE.Color(tone), ref = skinAvg || new THREE.Vector3(SKIN_REF.r, SKIN_REF.g, SKIN_REF.b); const k = lerp(1, .66, smooth(.12, .6, t.g)); uTone.set(t.r / Math.max(ref.x, 1e-3), t.g / Math.max(ref.y, 1e-3), t.b / Math.max(ref.z, 1e-3)).multiplyScalar(k); } // tones are picked by eye from lit photos, so fair ones sit above true skin albedo
  if (team) { const t = new THREE.Color(team); uTeam.set(t.r, t.g, t.b); }
  if (doHair) { const t = new THREE.Color(hair); uHair.set(t.r, t.g, t.b); }
  // brown hair can pass for dark skin, so on the head "dark" is judged against this avatar's own complexion
  const base = skinAvg && part === 'head' ? Math.sqrt(skinAvg.x) : .7, lo = clamp(base * .47, .22, .42), hi = clamp(base * .62, .32, .55);
  const card = part === 'card', head = part === 'head', freckles = head ? o.freckles || 0 : 0, curls = head ? o.curls || 0 : 0;
  m.onBeforeCompile = s => {
    s.uniforms.uTone = { value: uTone }; s.uniforms.uTeam = { value: uTeam }; s.uniforms.uHair = { value: uHair }; s.uniforms.uHairRef = { value: Math.max(hairRef, 1e-3) }; s.uniforms.uNoise = NOISE; s.uniforms.uFreckle = { value: freckles };
    s.fragmentShader = `uniform vec3 uTone, uTeam, uHair; uniform float uHairRef, uFreckle; uniform sampler2D uNoise;
      float gSkin = 0., gHair = 0., gWet = 0., gStrand = 0.; vec3 gNg = vec3(0., 0., 1.), gUp = vec3(0., 1., 0.);
      ${MICRO_NORMAL}
      ${curls ? `float gCurl = 0.; // tight coils: rings around scattered cell centres, pushed about by noise
      float curl(vec2 uv){ vec2 w = (texture2D(uNoise, uv * 1.7).ra - .5) * .05; float a = texture2D(uNoise, uv * 1.0 + w).b, b = texture2D(uNoise, uv * 1.7 + .37 - w).b; return clamp((.5 + .5 * sin(a * 11.)) * .55 + (.5 + .5 * sin(b * 9.)) * .45 - smoothstep(.55, .9, a) * .35, 0., 1.); }` : ''}
      ` + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec3 sg = sqrt(max(diffuseColor.rgb, vec3(0.)));
        float mx = max(sg.r, max(sg.g, sg.b)), mn = min(sg.r, min(sg.g, sg.b));
        float warm = step(sg.b, sg.g + .02) * step(sg.g, sg.r);
        float hue = (sg.g - sg.b) / max(sg.r - sg.b, 1e-3), sat = (mx - mn) / max(mx, 1e-3);
        float corner = ${head ? '(1. - step(.3, vMapUv.x)) * (1. - step(.3, vMapUv.y))' : '0.'}; // eyes, teeth and tongue share one corner of the head texture
        float skin = ${card ? '0.' : `warm * smoothstep(${lo.toFixed(3)}, ${hi.toFixed(3)}, mx) * (1. - smoothstep(.5, .66, hue)) * smoothstep(.07, .15, sat) * (1. - smoothstep(.6, .78, sat))`};
        float lum = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
        ${tone && !card ? 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uTone, skin * (1. - corner));' : ''}
        ${team && part === 'body' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, uTeam * clamp(.35 + lum * 5., .3, 2.2), 1. - skin);' : ''}
        float hw = ${card ? '1.' : head ? '(1. - skin) * (1. - corner) * step(.002, lum) * (1. - smoothstep(.05, .13, lum))' : '0.'};
        ${doHair ? `diffuseColor.rgb = mix(diffuseColor.rgb, uHair * clamp(lum / uHairRef, .3, ${card ? '1.15' : '2.4'}), ${card ? '1.' : '(1. - skin) * (1. - corner) * step(.002, lum)'});` : ''}
        ${doHair && head ? 'hw = (1. - skin) * (1. - corner) * step(.002, lum);' : ''}
        gSkin = ${head ? 'max(skin, .0) * (1. - corner)' : 'skin'}; gHair = hw; gWet = corner;
        gStrand = texture2D(uNoise, vMapUv * vec2(9., 2.)).g;
        ${curls ? 'gCurl = curl(vMapUv); diffuseColor.rgb *= mix(1., .35 + gCurl * 1.5, gHair);' : ''}
        ${card ? '' : `if (gSkin > .01) { // skin is never one colour: blood close to the surface, fine mottling, freckles
          float bl = texture2D(uNoise, vMapUv * 2.3).a - .5, mo = texture2D(uNoise, vMapUv * 11.).r - .5;
          vec3 sk = diffuseColor.rgb * (vec3(1.) + bl * vec3(.10, -.05, -.06) + mo * vec3(.05, .08, .09));
          ${freckles ? `vec2 fp = (vMapUv - vec2(.5, .665)) / vec2(.17, .062); float where = 1. - smoothstep(.45, 1.25, length(fp)); // across the nose and cheeks
          float c1 = 1. - smoothstep(.16, .34, texture2D(uNoise, vMapUv * 2.6 + .13).b), c2 = 1. - smoothstep(.12, .30, texture2D(uNoise, vMapUv * 4.1 + .57).b), sel = smoothstep(.42, .62, texture2D(uNoise, vMapUv * 7.7).r);
          sk *= mix(vec3(1.), vec3(.66, .54, .47), clamp(c1 * sel + c2 * .55, 0., 1.) * where * uFreckle);` : ''}
          diffuseColor.rgb = mix(diffuseColor.rgb, sk, gSkin); }`}
      }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${card ? 'roughnessFactor = .62;' : `{ float po = texture2D(uNoise, vMapUv * ${head ? '9.' : '14.'}).b, oil = texture2D(uNoise, vMapUv * 3.1).a;
          roughnessFactor = mix(${part === 'body' ? 'clamp(roughnessFactor + (texture2D(uNoise, vMapUv * 5.).r - .5) * .25, .4, 1.)' : 'roughnessFactor'}, .50 - oil * .12 + (1. - po) * .10, gSkin); roughnessFactor = mix(roughnessFactor, .66, gHair); roughnessFactor = mix(roughnessFactor, .09, gWet); }`}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        gNg = normalize(mix(nonPerturbedNormal, normal, .25)); gUp = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
        ${curls ? 'if (gHair > .01) normal = bumpBy(normal, -vViewPosition, gCurl * .0032 * gHair * (1. - smoothstep(4., 14., length(vViewPosition))));' : ''}
        ${card ? '' : `{ float near = 1. - smoothstep(1.2, 5., length(vViewPosition)); // pores and weave, only where you could see them
          if (near > 0.) { float po = texture2D(uNoise, vMapUv * ${head ? '9.' : '14.'}).b * .00022 * gSkin; ${part === 'body' ? 'po += texture2D(uNoise, vMapUv * 22.).g * .0009 * (1. - gSkin);' : ''} normal = bumpBy(normal, -vViewPosition, po * near); } }`}`)
      .replace('#include <lights_physical_pars_fragment>', SKIN_LIGHTS)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // light carried through thin parts from behind: ears, nose edges, loose hair. Its shadow test starts half a metre toward the
        // sun, so the head itself doesn't block it but walls and trees do.
        #if NUM_DIR_LIGHTS > 0
        if (gSkin + gHair > .01) {
          vec3 Ls = directionalLights[0].direction; float open = 1.;
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            open = receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias - .0009, 1., vDirectionalShadowCoord[0]) : 1.;
          #endif
          float bk = pow(saturate(dot(geometryViewDir, -normalize(Ls + geometryNormal * .35))), 3.), rim = pow(1. - saturate(dot(geometryNormal, geometryViewDir)), 1.6);
          reflectedLight.directDiffuse += directionalLights[0].color * open * bk * BRDF_Lambert(diffuseColor.rgb) * (gSkin * (.12 + rim) * vec3(1.15, .34, .16) + gHair * (.35 + rim) * vec3(1.3, 1., .75));
        }
        #endif
        reflectedLight.indirectDiffuse *= mix(vec3(1.), vec3(1.07, .96, .92), gSkin);
        reflectedLight.indirectSpecular *= mix(1., .55, gHair);`);
  };
  m.customProgramCacheKey = () => ['tint', part, !!tone, !!team, !!doHair, !!freckles, curls, lo.toFixed(3), hi.toFixed(3)].join('|');
}
// Direct light on people. Skin: subsurface scattering, approximated by letting light wrap past the terminator (red furthest) and by
// lighting the diffuse layer with softer normals than the surface sheen, which gets two lobes. Hair: Kajiya-Kay strand highlights.
const SKIN_LIGHTS = (() => {
  const src = THREE.ShaderChunk.lights_physical_pars_fragment, spec = 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', dif = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', k = src.indexOf('void RE_Direct_Physical');
  if (k < 0 || src.indexOf(spec, k) < 0 || src.indexOf(dif, k) < 0) { console.warn('skin lighting skipped: unexpected light chunk'); return '#include <lights_physical_pars_fragment>'; }
  return src.slice(0, k) + src.slice(k).replace(spec, `vec3 spc = irradiance * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, material);
    if (gSkin > .01) { PhysicalMaterial oil = material; oil.roughness = max(material.roughness * .62, .05); spc = mix(spc, spc * .8 + irradiance * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, oil) * .25, gSkin); }
    if (gHair > .01) {
      vec3 T = normalize(gUp - geometryNormal * dot(gUp, geometryNormal) + geometryNormal * (gStrand - .5) * .7), H = normalize(directLight.direction + geometryViewDir);
      float a = dot(T, H), b = dot(normalize(T + geometryNormal * .18), H), s1 = pow(max(1. - a * a, 0.), 60.), s2 = pow(max(1. - b * b, 0.), 14.);
      vec3 hs = (s1 * vec3(.022) + s2 * (material.diffuseColor * .5 + .003)) * directLight.color * smoothstep(-.25, .5, dot(geometryNormal, directLight.direction)); spc = mix(spc, hs, gHair);
    }
    reflectedLight.directSpecular += spc;`).replace(dif, `vec3 dfi = irradiance;
    if (gSkin > .01) {
      vec3 nl = mix(vec3(dot(geometryNormal, directLight.direction)), vec3(dot(gNg, directLight.direction)), vec3(.8, .5, .35)), w = vec3(.42, .17, .09);
      vec3 wr = max((nl + w) / (1. + w), 0.); dfi = mix(irradiance, wr * wr * directLight.color, gSkin);
    }
    reflectedLight.directDiffuse += dfi * BRDF_Lambert( material.diffuseColor );`);
})();
class PersonCharacter {
  constructor(entry, spec = {}) {
    this.spec = Object.assign({ fem: entry.sex === 'f', height: 1 }, spec); this.real = true; this.baseScale = 1;
    this.root = new THREE.Group(); this.mode = 'idle'; this.speed = 0; this.dance = 0; this.t = Math.random() * 20; this.phase = 0; this.look = 0;
    this.gait = entry.gait;
    const model = SkeletonUtils.clone(entry.scene);
    model.scale.setScalar(.01 * (this.spec.height || 1)); // Rocketbox works in centimetres
    this.mats = [];
    const ghost = spec.outfit === 'ghost';
    model.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      o.material = (Array.isArray(o.material) ? o.material : [o.material]).map(m => {
        const c = m.clone();
        if (c.map) c.map.anisotropy = maxAniso;
        if (/opacity/i.test(c.name)) { c.transparent = false; c.alphaTest = .42; c.alphaToCoverage = true; c.side = THREE.DoubleSide; } // hair cards
        if (ghost) { c.color.set(/opacity/i.test(c.name) ? '#6a5a4c' : '#8c96a2'); c.emissive = new THREE.Color('#2c3646'); c.emissiveIntensity = .45; c.roughness = .25; }
        else if (!/equipment/i.test(c.name)) {
          const L = LOOKS[this.spec.real] || [], part = /opacity/i.test(c.name) ? 'card' : /_head/i.test(c.name) ? 'head' : 'body';
          tintPerson(c, { tone: this.spec.skinTone || L[1], team: part === 'body' ? this.spec.team : null, hair: L[2], headHair: L[3], freckles: (L[4] || {}).freckles, curls: (L[4] || {}).curls, skinAvg: entry.skinAvg, hairRef: part === 'card' ? (entry.cardRef || entry.hairRef) : entry.hairRef, part });
        }
        this.mats.push(c); return c;
      });
      if (o.material.length === 1) o.material = o.material[0];
    });
    this.root.add(model); this.model = model;
    this.bones = {}; model.traverse(o => { if (o.isBone) this.bones[o.name] = o; });
    if (this.spec.outfit === 'priest') this.addCollar();
    this.mixer = new THREE.AnimationMixer(model); this.actions = {}; this.w = {};
    for (const [k, clip] of Object.entries(entry.clips)) {
      const a = this.mixer.clipAction(clip); a.play(); a.time = Math.random() * clip.duration; a.setEffectiveWeight(k === 'idle' ? 1 : 0); this.actions[k] = a; this.w[k] = k === 'idle' ? 1 : 0;
    }
    this.lookT = 6 + Math.random() * 14; this.looking = 0;
    this.root.traverse(m => { if (m.isMesh) m.userData.char = this; });
  }
  // a white tab collar at the throat, and the suit dyed clerical black (see CAST.father.spec.team)
  addCollar() {
    const neck = this.bones.Bip01_Neck; if (!neck) return;
    this.model.updateMatrixWorld(true);
    const head = this.bones.Bip01_Head, hp = head.getWorldPosition(new THREE.Vector3()), np = neck.getWorldPosition(new THREE.Vector3());
    const m = new THREE.Mesh(new THREE.BoxGeometry(.026, .02, .006), new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: .5 }));
    m.position.set(np.x, lerp(np.y, hp.y, .55), np.z + .062); this.model.add(m); neck.attach(m); this.mats.push(m.material);
  }
  setOpacity(a) { for (const m of this.mats) { m.transparent = a < 1; m.opacity = a; m.depthWrite = true; } }
  dispose() { this.root.removeFromParent(); this.mixer.stopAllAction(); this.mats.forEach(m => m.dispose()); }
  update(dt) {
    this.t += dt; const s = this.speed, G = this.gait;
    if (s > .05) this.phase += dt * (3.2 + s * 1.35);
    const want = { idle: 0, look: 0, walk: 0, run: 0, talk: 0, dance: 0, sit: 0, sad: 0 };
    const seated = this.mode === 'sit' || this.mode === 'drive';
    if (this.mode === 'dance') want.dance = 1;
    else if (this.mode === 'ghost') want.sad = 1;
    else if (this.mode === 'talk') want.talk = 1;
    else if (seated) want.sit = 1;
    else if (this.mode === 'jump') want.run = 1;
    else {
      const r = clamp((s - .12) / .5, 0, 1), q = clamp((s - 1.7) / 1.1, 0, 1);
      want.walk = r * (1 - q); want.run = r * q;
      // now and then an idle person glances around
      if (r < .05) { this.lookT -= dt; if (this.lookT <= 0 && this.actions.look) { this.looking = this.actions.look.getClip().duration; this.actions.look.time = 0; this.lookT = 10 + Math.random() * 18; } } else this.looking = 0;
      if (this.looking > 0) this.looking -= dt;
      const lk = this.looking > .4 ? 1 : 0;
      want.look = (1 - r) * lk; want.idle = (1 - r) * (1 - lk);
    }
    for (const [k, a] of Object.entries(this.actions)) { this.w[k] = damp(this.w[k], want[k] || 0, k === 'walk' || k === 'run' ? 10 : 6, dt); a.setEffectiveWeight(this.w[k]); }
    if (this.actions.walk) this.actions.walk.timeScale = clamp(s / G.walk, .55, 1.9);
    if (this.actions.run) this.actions.run.timeScale = this.mode === 'jump' ? .6 : clamp(s / G.run, .7, 2.3);
    if (this.actions.dance) this.actions.dance.timeScale = 1;
    this.mixer.update(dt);
    // the sit clip carries the pelvis at chair height; line it up with the game's seats
    this.model.position.y = damp(this.model.position.y, seated ? -.1 : 0, 10, dt);
    if (this.mode === 'drive') this.reach();
  }
  // hands on the wheel: swing both arms forward around the character's own side axis
  reach() {
    const B = this.bones; if (!B.Bip01_L_UpperArm) return;
    this.model.updateMatrixWorld(true);
    const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(this.root.getWorldQuaternion(new THREE.Quaternion()));
    const turn = (bone, ang) => { if (!bone) return; const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion()); const r = new THREE.Quaternion().setFromAxisAngle(ax, ang); bone.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); bone.updateMatrixWorld(true); };
    for (const sd of ['L', 'R']) { turn(B['Bip01_' + sd + '_UpperArm'], -.75); turn(B['Bip01_' + sd + '_Forearm'], -.35); }
  }
}
