
/* ============================== surface & light library ============================== */
// ---------- procedural noise ----------
// One tileable RGBA noise texture feeds every shader: R broad clouds, G fine grain, B cells (pores, pitting), A soft blotches.
function makeNoiseTex(S = 256) {
  const r = mulberry32(777), data = new Uint8Array(S * S * 4);
  const layer = (freq, oct, gain) => { // periodic value noise, summed octaves
    const out = new Float32Array(S * S); let amp = 1, tot = 0;
    for (let o = 0; o < oct; o++) {
      const f = freq << o, g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r();
      for (let y = 0; y < S; y++) { const v = y / S * f, y0 = v | 0, y1 = (y0 + 1) % f; let ty = v - y0; ty = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < S; x++) { const u = x / S * f, x0 = u | 0, x1 = (x0 + 1) % f; let tx = u - x0; tx = tx * tx * (3 - 2 * tx);
          const a = g[y0 * f + x0], b = g[y0 * f + x1], c = g[y1 * f + x0], d = g[y1 * f + x1]; out[y * S + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty); } }
      tot += amp; amp *= gain;
    }
    let lo = 1e9, hi = -1e9; for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo); void tot; return out;
  };
  const cells = f => { // tileable worley distance
    const px = new Float32Array(f * f), py = new Float32Array(f * f), out = new Float32Array(S * S); for (let i = 0; i < f * f; i++) { px[i] = r(); py[i] = r(); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * f, v = y / S * f, cx = u | 0, cy = v | 0; let m = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((cy + j + f) % f) * f + (cx + i + f) % f, dx = cx + i + px[k] - u, dy = cy + j + py[k] - v; m = Math.min(m, dx * dx + dy * dy); }
      out[y * S + x] = Math.min(1, Math.sqrt(m)); }
    return out;
  };
  const A = layer(4, 5, .55), B = layer(32, 3, .7), C = cells(36), D = layer(3, 3, .45);
  for (let i = 0; i < S * S; i++) { data[i * 4] = A[i] * 255; data[i * 4 + 1] = B[i] * 255; data[i * 4 + 2] = C[i] * 255; data[i * 4 + 3] = D[i] * 255; }
  const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const NOISE = { value: null };

// ---------- normal, roughness and occlusion maps derived from a texture ----------
// Height comes from luminance (or a bump image). Returns a tangent-space normal map and an ORM map (R occlusion, G roughness).
const PBR_CACHE = new Map();
function pbrMaps(src, { strength = 2, rough = .85, vary = .2, ao = .9, invert = false, size = 0 } = {}) {
  const img = src && src.image; if (!img || !img.width) return null;
  const key = [src.uuid, strength, rough, vary, ao, invert].join('|'); if (PBR_CACHE.has(key)) return PBR_CACHE.get(key);
  const cap = size || 512, W = Math.min(cap, img.width), H = Math.min(cap, img.height), n = W * H;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  let px; try { g.drawImage(img, 0, 0, W, H); px = g.getImageData(0, 0, W, H).data; } catch (e) { return null; }
  const h = new Float32Array(n); for (let i = 0; i < n; i++) { const l = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255; h[i] = invert ? 1 - l : l; }
  const blur = (a, rad) => { // wrapping box blur, two axes
    const t = new Float32Array(n), o = new Float32Array(n), k = 1 / (rad * 2 + 1);
    for (let y = 0; y < H; y++) { let s = 0; for (let i = -rad; i <= rad; i++) s += a[y * W + (i + W * 4) % W]; for (let x = 0; x < W; x++) { t[y * W + x] = s * k; s += a[y * W + (x + rad + 1) % W] - a[y * W + (x - rad + W * 4) % W]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let i = -rad; i <= rad; i++) s += t[((i + H * 4) % H) * W + x]; for (let y = 0; y < H; y++) { o[y * W + x] = s * k; s += t[((y + rad + 1) % H) * W + x] - t[((y - rad + H * 4) % H) * W + x]; } }
    return o;
  };
  const b1 = blur(h, 1), b2 = blur(h, Math.max(3, W >> 6)), b3 = blur(h, Math.max(6, W >> 4));
  const nm = new Uint8Array(n * 4), orm = new Uint8Array(n * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xl = y * W + (x + W - 1) % W, xr = y * W + (x + 1) % W, yu = ((y + H - 1) % H) * W + x, yd = ((y + 1) % H) * W + x;
    const dx = ((h[xl] - h[xr]) * .5 + (b1[xl] - b1[xr])) * strength, dy = ((h[yd] - h[yu]) * .5 + (b1[yd] - b1[yu])) * strength; // canvas rows run down, v runs up
    const L = 1 / Math.sqrt(dx * dx + dy * dy + 1); nm[i * 4] = (dx * L * .5 + .5) * 255; nm[i * 4 + 1] = (dy * L * .5 + .5) * 255; nm[i * 4 + 2] = (L * .5 + .5) * 255; nm[i * 4 + 3] = 255;
    const pit = Math.max(0, (b2[i] - b1[i]) * 2.2 + (b3[i] - b1[i]) * 1.4); // lower than its surroundings: a joint or a crack
    orm[i * 4] = clamp(1 - pit * ao, .25, 1) * 255; orm[i * 4 + 1] = clamp(rough + pit * vary * 1.5 - (h[i] - b3[i]) * vary * 1.5, .04, 1) * 255; orm[i * 4 + 2] = 0; orm[i * 4 + 3] = 255;
  }
  // DataTexture rows start at the bottom; canvas rows start at the top
  const flip = a => { if (!src.flipY) return a; const o = new Uint8Array(a.length), s = W * 4; for (let y = 0; y < H; y++) o.set(a.subarray(y * s, y * s + s), (H - 1 - y) * s); return o; };
  const mk = a => { const t = new THREE.DataTexture(flip(a), W, H); t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.repeat.copy(src.repeat); t.offset.copy(src.offset); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = maxAniso; t.needsUpdate = true; return t; };
  const out = { normal: mk(nm), orm: mk(orm) }; PBR_CACHE.set(key, out); return out;
}
// Hang the derived maps on a material. Roughness lives in the map from here on, so the scalar becomes 1.
function applyPBR(m, src, o = {}) {
  const p = pbrMaps(src, Object.assign({ rough: m.roughness }, o)); if (!p) return m;
  m.normalMap = p.normal; m.normalScale = new THREE.Vector2(o.scale || 1, o.scale || 1); m.bumpMap = null; m.roughnessMap = p.orm; m.roughness = 1; m.aoMap = p.orm; m.aoMapIntensity = 1; m.needsUpdate = true; return m;
}

// ---------- planar reflections ----------
// One reflection plane is live at a time (the glossy floor you are standing on, or the lake): the scene is rendered again
// from below it, and the surfaces that lie on that plane mix it in by Fresnel, blurred by their roughness.
const Planar = {
  list: [], cur: null, rt: null, cam: new THREE.PerspectiveCamera(), t: 0,
  u: { uPlTex: { value: null }, uPlOn: { value: 0 }, uPlY: { value: -999 }, uPlRes: { value: new THREE.Vector2(1, 1) }, uPlLod: { value: 6 } },
  add(o) { this.list.push(o); },
  resize(w, h, k) {
    if (this.rt) { this.rt.dispose(); this.rt = null; } this.u.uPlOn.value = 0; this.cur = null; this.k = k; this.u.uPlRes.value.set(w, h); if (!k) return;
    this.rt = new THREE.WebGLRenderTarget(Math.max(64, Math.floor(w * k)), Math.max(64, Math.floor(h * k)), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    this.u.uPlTex.value = this.rt.texture;
  },
  render(renderer, scene, camera) {
    const c = camera.position; let hit = null;
    if (this.rt) for (const p of this.list) { const b = p.box; if (c.x > b[0] && c.x < b[1] && c.z > b[2] && c.z < b[3] && c.y > p.y + .05 && c.y < p.y + (p.top || 12)) { hit = p; break; } }
    this.cur = hit; if (!hit) { this.u.uPlOn.value = 0; this.u.uPlY.value = -999; return; }
    const y = hit.y, v = this.cam; v.fov = camera.fov; v.aspect = camera.aspect; v.near = camera.near; v.far = hit.far || 400; v.layers.mask = camera.layers.mask;
    camera.updateMatrixWorld();
    // mirror the camera through the plane; a real camera can't be left-handed, so its image comes out flipped left to right
    const pos = _pl.a.copy(c); pos.y = 2 * y - c.y; const fwd = camera.getWorldDirection(_pl.b); const look = _pl.c.copy(c).add(fwd); look.y = 2 * y - look.y;
    const up = _pl.d.set(0, 1, 0).applyQuaternion(camera.quaternion); up.y *= -1;
    v.up.copy(up); v.position.copy(pos); v.lookAt(look); v.updateMatrixWorld(); v.updateProjectionMatrix();
    // oblique near plane: clip everything below the surface
    _pl.plane.setFromNormalAndCoplanarPoint(_pl.e.set(0, 1, 0), _pl.f.set(0, y + .004, 0)).applyMatrix4(v.matrixWorldInverse);
    const cp = _pl.v4.set(_pl.plane.normal.x, _pl.plane.normal.y, _pl.plane.normal.z, _pl.plane.constant), P = v.projectionMatrix.elements, q = _pl.q4;
    q.x = (Math.sign(cp.x) + P[8]) / P[0]; q.y = (Math.sign(cp.y) + P[9]) / P[5]; q.z = -1; q.w = (1 + P[10]) / P[14]; cp.multiplyScalar(2 / cp.dot(q));
    P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    // this pass reuses the last shadow map, and skips what it doesn't need
    const hide = [World.gymMirror, World.grass, ...(hit.hide || [])].filter(o => o && o.visible); hide.forEach(o => o.visible = false);
    const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; this.u.uPlOn.value = 0;
    this.u.uPlTex.value = NOISE.value; // never bound while it is being drawn to
    renderer.setRenderTarget(this.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, v); renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = sh; hide.forEach(o => o.visible = true); this.u.uPlTex.value = this.rt.texture;
    this.u.uPlOn.value = 1; this.u.uPlY.value = y;
  }
};
const _pl = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), e: new THREE.Vector3(), f: new THREE.Vector3(), plane: new THREE.Plane(), v4: new THREE.Vector4(), q4: new THREE.Vector4() };

// ---------- world surfaces ----------
// Breaks up tiling and flatness on any standard material with world-space noise: large stains, fine grain, uneven sheen and
// micro-relief. `gloss` > 0 also lets the surface take the planar reflection.
const MICRO_NORMAL = `
  vec3 bumpBy(vec3 n, vec3 vp, float h){ vec3 dx = dFdx(vp), dy = dFdy(vp), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(max(abs(det), 1e-9) * n - g); }`;
function weather(m, { stain = .22, grain = .1, sheen = .18, relief = .0012, scale = 1, gloss = 0, ripple = 0 } = {}) {
  if (m.userData.weathered) return m; m.userData.weathered = true;
  const prev = m.onBeforeCompile, chain = m.userData.chain ? prev : null, wu = { uW: { value: new THREE.Vector4(stain, grain, sheen, relief) }, uWs: { value: scale }, uGloss: { value: gloss }, uRip: { value: ripple } };
  m.onBeforeCompile = s => {
    if (chain) chain(s);
    Object.assign(s.uniforms, wu, { uNoise: NOISE }); if (gloss) Object.assign(s.uniforms, Planar.u);
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 wq = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq;
      #endif
      vWp = (modelMatrix * wq).xyz; }`);
    s.fragmentShader = `varying vec3 vWp; uniform sampler2D uNoise; uniform vec4 uW; uniform float uWs, uGloss, uRip;
      ${gloss ? 'uniform sampler2D uPlTex; uniform float uPlOn, uPlY, uPlLod; uniform vec2 uPlRes;' : ''}
      ${MICRO_NORMAL}
      ` + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 nuv = (vWp.xz + vWp.y * vec2(.71, .53)) * uWs;
        vec4 nzA = texture2D(uNoise, nuv * .037), nzB = texture2D(uNoise, nuv * .31), nzC = texture2D(uNoise, nuv * 2.3);
        float stainN = nzA.r * .6 + nzB.a * .4 - .5;
        diffuseColor.rgb *= 1. + stainN * uW.x * 2. + (nzC.g - .5) * uW.y * 2.;
        diffuseColor.rgb *= mix(vec3(1.), vec3(1.03, 1., .95), clamp(stainN * 2., -1., 1.) * uW.x * 2.);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (nzB.r - .5) * uW.z + (nzC.g - .5) * uW.z * .5, .03, 1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fd = 1. - smoothstep(4., 16., length(vViewPosition)); if (fd > 0. && uW.w > 0.) normal = bumpBy(normal, -vViewPosition, (nzC.g + nzC.b * .5) * uW.w * fd); }`)
      .replace('#include <opaque_fragment>', `${gloss ? `
        if (uPlOn > .5 && abs(vWp.y - uPlY) < .05) {
          vec3 nW = inverseTransformDirection(normal, viewMatrix);
          if (nW.y > .6) {
            vec2 suv = gl_FragCoord.xy / uPlRes; suv.x = 1. - suv.x; suv += nW.xz * uRip; float nv = saturate(dot(normal, normalize(vViewPosition)));
            float fr = .04 + .96 * pow(1. - nv, 5.); float gl = 1. - smoothstep(.15, .75, roughnessFactor);
            vec3 rf = textureLod(uPlTex, clamp(suv, .002, .998), roughnessFactor * uPlLod).rgb;
            float k = saturate(fr * uGloss) * mix(.35, 1., gl);
            outgoingLight = mix(outgoingLight - reflectedLight.indirectSpecular * k, min(rf, vec3(12.)), k);
          }
        }` : ''}
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'weather' + (gloss ? 'G' : '') + (chain ? chain.toString().length : '');
  m.needsUpdate = true; return m;
}

// ---------- soft shadows ----------
// Percentage-closer soft shadows: contact stays crisp, the edge widens with distance from whatever casts it.
// Used on High and Ultra (PCFSoftShadowMap); Medium keeps three's plain PCF branch. shadowRadius carries the sun's size.
{
  // lamps have a size: without this a bulb near a ceiling burns a white disc into it
  THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace('1.0 / max( pow( lightDistance, decayExponent ), 0.01 )', '1.0 / ( pow( lightDistance, decayExponent ) + 0.8 )');
  const C = THREE.ShaderChunk, a = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', b = '#elif defined( SHADOWMAP_TYPE_VSM )', src = C.shadowmap_pars_fragment, i = src.indexOf(a), j = src.indexOf(b);
  if (i > 0 && j > i) C.shadowmap_pars_fragment = (src.slice(0, i) + a + `
      vec2 texel = 1. / shadowMapSize; float ang = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      float zr = shadowCoord.z, blk = 0., nb = 0.; float search = max(texel.x * 3., shadowRadius * .009);
      for (int k = 0; k < 10; k++) { float fk = float(k); float th = fk * 2.3999632 + ang; vec2 o = vec2(cos(th), sin(th)) * sqrt((fk + .5) / 10.);
        float d = unpackRGBAToDepth(texture2D(shadowMap, shadowCoord.xy + o * search)); if (d < zr - .00012) { blk += d; nb += 1.; } }
      if (nb > 0.) {
        float pen = clamp((zr - blk / nb) * shadowRadius * .22, texel.x * 1.1, search); shadow = 0.;
        for (int k = 0; k < 18; k++) { float fk = float(k); float th = fk * 2.3999632 + ang; vec2 o = vec2(cos(th), sin(th)) * sqrt((fk + .5) / 18.); shadow += texture2DCompare(shadowMap, shadowCoord.xy + o * pen, zr); }
        shadow /= 18.;
      }
    ` + src.slice(j));
  else console.warn('PCSS patch skipped: unexpected shadow chunk');
}
