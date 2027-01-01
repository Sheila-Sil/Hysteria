
/* ============================== renderer & post ============================== */
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 2200);
camera.position.set(0, 20, 60);
const isTouch = matchMedia('(pointer: coarse)').matches;

// soft: contact-hardening shadows · vol: steps through the volumetric light · planar: resolution of floor and water reflections · mb: motion blur
const QUALITY = {
  low: { pr: .7, shadow: 0, soft: false, bloom: false, msaa: 0, grass: .25, ao: false, vol: 0, planar: 0, mb: false, label: 'Low' },
  medium: { pr: 1, shadow: 1024, soft: false, bloom: true, msaa: 0, grass: .55, ao: false, vol: 10, planar: 0, mb: false, label: 'Medium' },
  high: { pr: 1.5, shadow: 2048, soft: true, bloom: true, msaa: 4, grass: 1, ao: true, vol: 20, planar: .5, mb: true, label: 'High' },
  ultra: { pr: 2, shadow: 4096, soft: true, bloom: true, msaa: 4, grass: 1.5, ao: true, vol: 32, planar: .75, mb: true, label: 'Ultra' }
};
const settings = Object.assign({ quality: isTouch ? 'medium' : 'high', sens: 1, fov: 62, invert: false, grain: true, mblur: true }, store.get('settings', {}));

const FSQ_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
// ---------- colour grade ----------
// Works on the tone-mapped image: lift / gamma / gain, contrast around middle grey, saturation, split toning. The look follows the
// time of day and place (see GRADES); visions, the camcorder and the vignette sit on top.
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: .05 }, uVig: { value: .58 }, uCA: { value: .0012 }, uHyst: { value: 0 }, uFlash: { value: 0 }, uCam: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
    uLift: { value: new THREE.Vector3() }, uGamma: { value: new THREE.Vector3(1, 1, 1) }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uLook: { value: new THREE.Vector2(1.06, 1) }, uShad: { value: new THREE.Vector3(1, 1, 1) }, uHigh: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: FSQ_VERT,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVig, uCA, uHyst, uFlash, uCam; uniform vec2 uRes, uLook; uniform vec3 uLift, uGamma, uGain, uShad, uHigh; varying vec2 vUv;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main(){
      vec2 uv = vUv; vec2 c = uv - .5;
      float glitch = step(.93, h(vec2(floor(uTime*12.), 7.))) * uHyst;
      uv.x += sin(uv.y*38. + uTime*5.) * .0035 * uHyst + (h(vec2(floor(uv.y*70.), floor(uTime*24.))) - .5) * .05 * glitch;
      uv.y += sin(uv.x*20. + uTime*3.) * .002 * uHyst;
      // camcorder: slight barrel + wobble
      uv += c * dot(c,c) * .08 * uCam; uv.x += sin(uv.y*400. + uTime*30.) * .0006 * uCam;
      float a = uCA + uHyst * .012 + uCam * .004;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + c * a).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - c * a).b;
      col = pow(max(col * uGain + uLift * (1. - col), 0.), 1. / uGamma);
      col = mix(vec3(.42), col, uLook.x);
      float l = dot(col, vec3(.2126,.7152,.0722));
      col = max(mix(vec3(l), col, uLook.y), 0.);
      col *= mix(uShad, vec3(1.), smoothstep(0., .5, l)) * mix(vec3(1.), uHigh, smoothstep(.45, 1., l));
      l = dot(col, vec3(.299,.587,.114));
      col = mix(col, vec3(l), uHyst * .45 + uCam * .25);
      col = mix(col, col * vec3(1.25,.72,.72), uHyst * .4);
      col += vec3(.0,.012,.02) * uCam;
      float v = smoothstep(1.05, .3, length(c * vec2(1.05, 1.)));
      col *= mix(1., v, clamp(uVig + uHyst * .5, 0., 1.));
      col *= 1. - uCam * .2 * step(.5, fract(uv.y * uRes.y * .5));        // scanlines
      float gr = h(floor(vUv * uRes) + fract(uTime * 7.13) * 311.7) - .5;
      col += gr * (uGrain * (1.15 - l) + uCam * .06 + uHyst * .05);      // film grain sits in the shadows and mids
      col = mix(col, vec3(1.), uFlash);
      gl_FragColor = vec4(col, 1.);
    }`
};
const GRADES = { // lift, gamma, gain, [contrast, saturation], shadow tint, highlight tint
  day: [[.008, .012, .016], [1.0, 1.01, 1.02], [.96, .985, .985], [1.07, .74], [.88, .98, 1.05], [.99, 1.0, .97]],
  golden: [[.010, .010, .014], [1.0, 1.0, 1.0], [.99, .97, .91], [1.09, .80], [.86, .97, 1.08], [1.02, 1.0, .92]],
  night: [[.003, .009, .014], [.99, 1.03, 1.04], [.92, 1.0, 1.0], [1.1, .74], [.80, 1.0, 1.10], [1.03, 1.0, .90]],
  inside: [[.006, .008, .008], [1.0, 1.01, .99], [.99, .99, .93], [1.08, .84], [.90, 1.0, 1.02], [1.02, 1.0, .92]]
};
const _gw = { day: 1, golden: 0, night: 0, inside: 0 };
function updateGrade(dt, golden) {
  const u = gradePass.uniforms, inside = typeof Player !== 'undefined' && Player.inside && Game.state === 'play' ? 1 : 0, n = TOD.night;
  const want = { inside: inside * .8, night: n * (1 - inside * .8), golden: golden * (1 - n) * (1 - inside * .8), day: 0 }; want.day = Math.max(0, 1 - want.inside - want.night - want.golden);
  for (const k in _gw) _gw[k] = damp(_gw[k], want[k], 3, dt);
  ['uLift', 'uGamma', 'uGain', 'uLook', 'uShad', 'uHigh'].forEach((name, i) => { const v = u[name].value; v.set(0, 0, 0); for (const k in _gw) { const g = GRADES[k][i]; v.x += g[0] * _gw[k]; v.y += g[1] * _gw[k]; if (g.length > 2) v.z += g[2] * _gw[k]; } });
}

// ---------- scene pass ----------
// Renders the scene once (HDR colour + depth), then works from that depth: ambient occlusion, volumetric light and motion blur.
// NaN/Inf are scrubbed and runaway values clamped on the way out: one bad pixel otherwise blurs into a black frame in bloom.
const VOL_LIGHTS = 6, VOL_SPOTS = 2;
const VIEW_GLSL = `uniform sampler2D tDepth; uniform mat4 uInvVP; uniform vec3 uEye; varying vec2 vUv;
  vec3 worldAt(vec2 uv, float d){ vec4 p = uInvVP * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }`;
const vecs = (n, C) => Array.from({ length: n }, () => new C());
const volMat = new THREE.ShaderMaterial({
  defines: { STEPS: 20 },
  uniforms: { tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, tShadow: { value: null }, uSM: { value: new THREE.Matrix4() }, uHasSM: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uDens: { value: .004 }, uG: { value: .72 }, uT: { value: 0 }, uNoise: NOISE,
    uPP: { value: vecs(VOL_LIGHTS, THREE.Vector4) }, uPC: { value: vecs(VOL_LIGHTS, THREE.Vector3) }, uSP: { value: vecs(VOL_SPOTS, THREE.Vector4) }, uSD: { value: vecs(VOL_SPOTS, THREE.Vector4) }, uSC: { value: vecs(VOL_SPOTS, THREE.Vector3) } },
  vertexShader: FSQ_VERT,
  fragmentShader: `#include <packing>
    ${VIEW_GLSL}
    uniform sampler2D tShadow, uNoise; uniform mat4 uSM; uniform float uHasSM, uDens, uG, uT; uniform vec3 uSunDir, uSunCol;
    uniform vec4 uPP[${VOL_LIGHTS}], uSP[${VOL_SPOTS}], uSD[${VOL_SPOTS}]; uniform vec3 uPC[${VOL_LIGHTS}], uSC[${VOL_SPOTS}];
    float hg(float c, float g){ float g2 = g * g; return (1. - g2) / (12.566 * pow(max(1. + g2 - 2. * g * c, 1e-3), 1.5)); }
    void main(){
      float d = texture2D(tDepth, vUv).x; vec3 P = worldAt(vUv, d), r = P - uEye; float L = length(r); vec3 D = r / max(L, 1e-4);
      float far = min(L, 72.), stp = far / float(STEPS), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      vec3 acc = vec3(0.); float ph = hg(dot(D, uSunDir), uG) + .035, trans = 1.;
      for (int i = 0; i < STEPS; i++) {
        float t = (float(i) + j) * stp; vec3 p = uEye + D * t;
        float n = texture2D(uNoise, p.xz * .021 + p.y * .013 + vec2(uT * .006, uT * .003)).r;
        float den = uDens * mix(.45, 1.55, n) * exp(-max(p.y - 2., 0.) * .055); trans *= exp(-den * stp);
        if (uHasSM > .5) {
          vec4 s = uSM * vec4(p, 1.); s.xyz /= s.w; float lit = 1.;
          if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && s.z < 1.) lit = step(s.z - .0006, unpackRGBAToDepth(texture2D(tShadow, s.xy)));
          acc += uSunCol * (lit * ph * den * stp * trans);
        }
        for (int k = 0; k < ${VOL_SPOTS}; k++) if (uSP[k].w > 0.) {
          vec3 q = p - uSP[k].xyz; float dq = length(q), cs = dot(q / max(dq, 1e-3), uSD[k].xyz);
          float cone = smoothstep(uSD[k].w, mix(uSD[k].w, 1., .6), cs) * (1. - smoothstep(uSP[k].w * .5, uSP[k].w, dq));
          acc += uSC[k] * (cone * den * stp * trans / (1.5 + dq * dq * .35));
        }
      }
      // lamps: closed-form glow of a point light seen through haze
      for (int k = 0; k < ${VOL_LIGHTS}; k++) if (uPP[k].w > 0.) {
        vec3 q = uEye - uPP[k].xyz; float b = dot(D, q), c = dot(q, q), s = 1. / sqrt(max(c - b * b, .02));
        float air = s * (atan((min(L, 200.) + b) * s) - atan(b * s)); acc += uPC[k] * (max(air - .12, 0.) * uDens);
      }
      gl_FragColor = vec4(min(acc, vec3(8.)), 1.);
    }`, depthTest: false, depthWrite: false
});
const compMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, tAO: { value: null }, tVol: { value: null }, tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uAO: { value: 0 }, uVol: { value: 0 }, uTexel: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2(.1, 2200) } },
  vertexShader: FSQ_VERT,
  fragmentShader: `${VIEW_GLSL} uniform sampler2D tDiffuse, tAO, tVol; uniform float uAO, uVol; uniform vec2 uTexel, uNF;
    float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv); float d = texture2D(tDepth, vUv).x, z = lin(d);
      bool ok = c.r >= 0. && c.r < 6e4 && c.g >= 0. && c.g < 6e4 && c.b >= 0. && c.b < 6e4; vec3 col = ok ? min(c.rgb, vec3(48.)) : vec3(0.);
      if (uAO > 0. && d < 1.) { float ao = texture2D(tAO, vUv).r, k = uAO * (1. - smoothstep(35., 110., z)); // haze hides occlusion in the distance
        float lum = dot(col, vec3(.2126, .7152, .0722)); k *= 1. - smoothstep(1.5, 4., lum); // light sources aren't occluded
        col *= mix(vec3(1.), mix(vec3(ao), pow(vec3(ao), vec3(.85, .95, 1.)), .5), k); }
      if (uVol > 0.) { vec3 v = vec3(0.); float w = 0.;
        for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 o = vUv + vec2(x, y) * uTexel; float zz = lin(texture2D(tDepth, o).x), k = exp(-abs(zz - z) / (z * .06 + .05)); v += texture2D(tVol, o).rgb * k; w += k; }
        col += v / max(w, 1e-3) * uVol; }
      gl_FragColor = vec4(col, 1.);
    }`, depthTest: false, depthWrite: false
});
// Motion blur from depth: where was this point on screen last frame? uBody moves with the player (or their car), so the camera
// tracking alongside doesn't smear them.
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uPrevVP: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uBody: { value: new THREE.Vector4() }, uMove: { value: new THREE.Vector3() }, uShutter: { value: .5 } },
  vertexShader: FSQ_VERT,
  fragmentShader: `${VIEW_GLSL} uniform sampler2D tDiffuse; uniform mat4 uPrevVP; uniform vec4 uBody; uniform vec3 uMove; uniform float uShutter;
    bool body(vec3 p){ vec3 q = p - uBody.xyz; return length(q.xz) < uBody.w && q.y > .02 && q.y < 2.4; }
    void main(){
      vec3 P = worldAt(vUv, texture2D(tDepth, vUv).x); bool me = body(P); if (me) P -= uMove;
      vec4 q = uPrevVP * vec4(P, 1.); vec2 v = (vUv - (q.xy / q.w * .5 + .5)) * uShutter; float l = length(v); if (q.w <= 0.) l = 0.;
      vec3 c = texture2D(tDiffuse, vUv).rgb; if (l < .0006) { gl_FragColor = vec4(c, 1.); return; }
      v *= min(1., .03 / l); float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), w = 1.;
      for (int i = 0; i < 9; i++) { vec2 o = clamp(vUv + v * ((float(i) + j) / 9. - .5), .001, .999); if (!me && uBody.w > 0. && body(worldAt(o, texture2D(tDepth, o).x))) continue; c += texture2D(tDiffuse, o).rgb; w += 1.; }
      gl_FragColor = vec4(c / w, 1.);
    }`, depthTest: false, depthWrite: false
});
class ScenePass extends Pass {
  constructor(w, h, q) {
    super(); this.q = q; this.quad = new FullScreenQuad(null); this.prevVP = new THREE.Matrix4(); this.vp = new THREE.Matrix4(); this.inv = new THREE.Matrix4(); this.hasPrev = false; this.prevEye = new THREE.Vector3(); this.prevDir = new THREE.Vector3(); this.prevBody = new THREE.Vector3(); this.dir = new THREE.Vector3(); this.wasCar = null;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: q.msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.mid = q.mb ? new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }) : null;
    this.volK = q.vol > 10 ? .5 : .34; this.vol = q.vol ? new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }) : null;
    if (q.vol) { volMat.defines.STEPS = q.vol; volMat.needsUpdate = true; }
    if (q.ao) {
      const g = this.gtao = new GTAOPass(scene, camera, 4, 4);
      g.updateGtaoMaterial({ radius: .8, distanceExponent: 1.4, thickness: 1, scale: 1.15, samples: 12, distanceFallOff: 1 });
      g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      // use this pass's depth and rebuild normals from it, instead of drawing the whole scene a second time
      for (const m of [g.gtaoMaterial, g.pdMaterial]) { m.defines.NORMAL_VECTOR_TYPE = 0; m.uniforms.tNormal.value = null; m.uniforms.tDepth.value = this.rt.depthTexture; m.needsUpdate = true; }
    }
    this.setSize(w, h);
  }
  setSize(w, h) {
    this.rt.setSize(w, h); if (this.mid) this.mid.setSize(w, h);
    const vw = Math.max(2, Math.floor(w * this.volK)), vh = Math.max(2, Math.floor(h * this.volK)); if (this.vol) this.vol.setSize(vw, vh); compMat.uniforms.uTexel.value.set(1 / vw, 1 / vh);
    if (this.gtao) { this.gtao.setSize(Math.max(2, Math.floor(w * .5)), Math.max(2, Math.floor(h * .5))); for (const m of [this.gtao.gtaoMaterial, this.gtao.pdMaterial]) m.uniforms.tDepth.value = this.rt.depthTexture; }
    Planar.resize(w, h, this.q.planar); this.hasPrev = false;
  }
  draw(r, mat, target) { this.quad.material = mat; r.setRenderTarget(target); this.quad.render(r); }
  render(r, writeBuffer, readBuffer, dt) {
    Planar.render(r, scene, camera);
    r.setRenderTarget(this.rt); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, camera);
    camera.getWorldDirection(this.dir); this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this.inv.copy(this.vp).invert();
    for (const m of [volMat, compMat, blurMat]) { m.uniforms.tDepth.value = this.rt.depthTexture; m.uniforms.uInvVP.value.copy(this.inv); m.uniforms.uEye.value.copy(camera.position); }
    if (this.gtao) {
      const g = this.gtao, u = g.gtaoMaterial.uniforms; u.cameraNear.value = camera.near; u.cameraFar.value = camera.far; u.cameraProjectionMatrix.value.copy(camera.projectionMatrix); u.cameraProjectionMatrixInverse.value.copy(camera.projectionMatrixInverse); u.cameraWorldMatrix.value.copy(camera.matrixWorld);
      g.renderPass(r, g.gtaoMaterial, g.gtaoRenderTarget, 0xffffff, 1); g.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(camera.projectionMatrixInverse); g.renderPass(r, g.pdMaterial, g.pdRenderTarget, 0xffffff, 1);
      compMat.uniforms.tAO.value = g.pdRenderTarget.texture;
    }
    if (this.vol) { this.lights(); this.draw(r, volMat, this.vol); compMat.uniforms.tVol.value = this.vol.texture; }
    const c = compMat.uniforms; c.tDiffuse.value = this.rt.texture; c.uAO.value = this.gtao ? .95 : 0; c.uVol.value = this.vol ? 1 : 0; c.uNF.value.set(camera.near, camera.far);
    // no blur across cuts and teleports, or the first frame after one
    const cut = !this.hasPrev || camera.position.distanceTo(this.prevEye) > 4 || this.dir.dot(this.prevDir) < .8;
    const blur = this.mid && settings.mblur && !cut && dt > 0; this.draw(r, compMat, blur ? this.mid : writeBuffer);
    const inCar = !!Player.car, playing = Game.state === 'play', bp = inCar ? Player.car.pos : Player.pos;
    if (blur) {
      const u = blurMat.uniforms; u.tDiffuse.value = this.mid.texture; u.uPrevVP.value.copy(this.prevVP);
      u.uShutter.value = Math.min(1, .5 * (1 / 60) / dt * 1.6); // same look at any frame rate: about a 180 degree shutter
      if (playing && this.wasCar === inCar && bp.distanceTo(this.prevBody) < 4) { u.uBody.value.set(bp.x, bp.y, bp.z, inCar ? 3 : .75); u.uMove.value.subVectors(bp, this.prevBody); } else { u.uBody.value.set(0, 0, 0, 0); u.uMove.value.set(0, 0, 0); }
      this.draw(r, blurMat, writeBuffer);
    }
    this.prevVP.copy(this.vp); this.prevEye.copy(camera.position); this.prevDir.copy(this.dir); this.prevBody.copy(bp); this.wasCar = inCar; this.hasPrev = true;
  }
  lights() {
    const u = volMat.uniforms, sm = sunLight.shadow.map, night = TOD.night;
    u.uHasSM.value = sm && sunLight.castShadow && sunLight.intensity > .01 ? 1 : 0; u.tShadow.value = sm ? sm.texture : null; u.uSM.value.copy(sunLight.shadow.matrix);
    u.uSunDir.value.copy(sunLight.userData.dir || TOD.sunDir); u.uSunCol.value.copy(sunLight.color).multiplyScalar(sunLight.intensity * lerp(.9, 3, Math.max(night, TOD.golden * .1)));
    u.uDens.value = lerp(.0016, .003, Math.max(night, TOD.golden)) + scene.fog.density * .55; u.uT.value = U.time.value;
    World.lights.forEach((l, i) => { if (i >= VOL_LIGHTS) return; const on = l.intensity > .05; u.uPP.value[i].set(l.position.x, l.position.y, l.position.z, on ? 1 : 0); u.uPC.value[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * lerp(.05, .16, night) * (Player.inside ? .35 : 1)); });
    [World.spotGuard, World.spotCar].forEach((l, i) => { if (!l) return; const on = l.intensity > .05; u.uSP.value[i].set(l.position.x, l.position.y, l.position.z, on ? l.distance : 0); this.dir.subVectors(l.target.position, l.position).normalize(); u.uSD.value[i].set(this.dir.x, this.dir.y, this.dir.z, Math.cos(l.angle)); u.uSC.value[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * .35); });
    camera.getWorldDirection(this.dir);
  }
  dispose() { this.rt.depthTexture.dispose(); this.rt.dispose(); if (this.mid) this.mid.dispose(); if (this.vol) this.vol.dispose(); if (this.gtao) this.gtao.dispose(); this.quad.dispose(); }
}
let composer, scenePass, bloomPass, gradePass, outputPass;
function buildComposer() {
  const q = QUALITY[settings.quality];
  const pr = Math.min(devicePixelRatio || 1, q.pr);
  renderer.setPixelRatio(pr);
  renderer.setSize(innerWidth, innerHeight, false);
  const w = Math.floor(innerWidth * pr), h = Math.floor(innerHeight * pr);
  if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); scenePass.dispose(); bloomPass.dispose(); }
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(w, h);
  scenePass = new ScenePass(w, h, q); composer.addPass(scenePass);
  bloomPass = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .55, .55, .82); bloomPass.enabled = q.bloom; composer.addPass(bloomPass);
  outputPass = new OutputPass(); composer.addPass(outputPass);
  gradePass = new ShaderPass(GradeShader); gradePass.uniforms.uRes.value.set(w, h); composer.addPass(gradePass);
}
function applyQuality() {
  const q = QUALITY[settings.quality];
  buildComposer();
  renderer.shadowMap.enabled = q.shadow > 0; renderer.shadowMap.type = q.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  if (sunLight) {
    sunLight.castShadow = q.shadow > 0;
    if (q.shadow > 0) { sunLight.shadow.mapSize.set(q.shadow, q.shadow); if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; } }
  }
  scene.traverse(o => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.needsUpdate = true); } });
  if (World.grass) World.grass.geometry.instanceCount = Math.floor(World.grassMax * Math.min(1, q.grass / 1.5));
  camera.fov = settings.fov; camera.updateProjectionMatrix();
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  const q = QUALITY[settings.quality]; const pr = Math.min(devicePixelRatio || 1, q.pr);
  renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false);
  const w = Math.floor(innerWidth * pr), h = Math.floor(innerHeight * pr);
  composer.setSize(w, h); gradePass.uniforms.uRes.value.set(w, h);
});

/* ============================== sky, light & time ============================== */
// The sky is an HDR panorama rendered in-engine. SkyLUT integrates sunlight scattered by air, haze and ozone into a small
// floating-point equirect map whenever the sun moves; the dome adds the sun's disc, lit clouds and stars at screen resolution. The
// same dome is filtered into the environment map, so reflections and ambient light always match the sky you see.
const ATM = { R: 6360e3, T: 6460e3, HR: 8000, HM: 1200, bR: [5.8e-6, 13.5e-6, 33.1e-6], bO: [.65e-6, 1.88e-6, .085e-6], bM: 7e-6, g: .78, E: 13 };
const skyLUT = (() => {
  const rt = new THREE.WebGLRenderTarget(256, 128, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: false });
  const m = new THREE.ShaderMaterial({ uniforms: { uSun: { value: new THREE.Vector3(0, 1, 0) } }, vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    fragmentShader: `varying vec2 vUv; uniform vec3 uSun; const float R0 = ${ATM.R.toFixed(1)}, R1 = ${ATM.T.toFixed(1)}; const vec3 bR = vec3(${ATM.bR.join(',')}), bO = vec3(${ATM.bO.join(',')}); const float bM = ${ATM.bM};
      float exitDist(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r * r, q = b * b - c; return q < 0. ? -1. : -b + sqrt(q); }
      void main(){
        float s = vUv.y * 2. - 1., el = sign(s) * s * s * 1.5707963, az = vUv.x * 6.2831853; vec3 D = vec3(cos(el) * sin(az), max(sin(el), .0015), cos(el) * cos(az)); D = normalize(D);
        vec3 O = vec3(0., R0 + 30., 0.); float L = exitDist(O, D, R1), st = L / 20.; vec2 od = vec2(0.); vec3 sr = vec3(0.), sm = vec3(0.), ms = vec3(0.);
        for (int i = 0; i < 20; i++) { float f = (float(i) + .5) / 20.; vec3 p = O + D * L * f * f; st = L * (2. * f) / 20.; float h = length(p) - R0; vec2 dn = exp(-h / vec2(${ATM.HR}., ${ATM.HM}.)) * st; od += dn;
          float gb = dot(p, uSun), gd = dot(p, p) - gb * gb; float hid = gb < 0. ? smoothstep(R0 - 9000., R0 + 5000., sqrt(max(gd, 0.))) : 1.;
          float ll = exitDist(p, uSun, R1); vec2 ol = vec2(0.); for (int k = 0; k < 6; k++) { vec3 q = p + uSun * ll * (float(k) + .5) / 6.; ol += exp(-max(length(q) - R0, 0.) / vec2(${ATM.HR}., ${ATM.HM}.)) * ll / 6.; }
          vec3 att = exp(-(bR * (od.x + ol.x) + bO * (od.x + ol.x) + bM * 1.1 * (od.y + ol.y))) * hid; sr += att * dn.x; sm += att * dn.y;
          ms += exp(-(bR * od.x + bM * 1.1 * od.y)) * (bR * dn.x + bM * dn.y) * smoothstep(-.14, .35, uSun.y); }
        float mu = dot(D, uSun), g = ${ATM.g}; float pR = .0597 * (1. + mu * mu), pM = .1194 * (1. - g * g) * (1. + mu * mu) / ((2. + g * g) * pow(1. + g * g - 2. * g * mu, 1.5));
        vec3 c = ${ATM.E}. * (sr * bR * pR + sm * bM * pM + ms * vec3(.030, .036, .045));
        gl_FragColor = vec4(min(max(c, 0.), vec3(40.)), 1.);
      }` });
  const q = new FullScreenQuad(m); let last = 999;
  return { rt, update(dir, elev) { if (Math.abs(elev - last) < .06) return false; last = elev; m.uniforms.uSun.value.copy(dir); const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); q.render(renderer); renderer.setRenderTarget(old); return true; } };
})();
const sky = (() => {
  const m = new THREE.ShaderMaterial({
    uniforms: { tLUT: { value: skyLUT.rt.texture }, uNoise: NOISE, uSun: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uFog: { value: new THREE.Color() }, uNight: { value: 0 }, uCover: { value: .5 }, uT: { value: 0 }, uDisc: { value: 1 }, uHaze: { value: .5 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; gl_Position.z = p.w * .99999; }`,
    fragmentShader: `varying vec3 vDir; uniform sampler2D tLUT, uNoise; uniform vec3 uSun, uMoon, uSunCol, uFog; uniform float uNight, uCover, uT, uDisc, uHaze;
      vec3 lut(vec3 d){ float el = asin(clamp(d.y, -1., 1.)) / 1.5707963; return textureLod(tLUT, vec2(atan(d.x, d.z) / 6.2831853, .5 + .5 * sign(el) * sqrt(abs(el))), 0.).rgb; }
      float dens(vec2 p){ float a = textureLod(uNoise, p * .11, 0.).r * .55 + textureLod(uNoise, p * .29 + 3.7, 0.).r * .28 + textureLod(uNoise, p * .83 - uT * .0006, 0.).r * .12 + textureLod(uNoise, p * 2.1, 0.).g * .05; return smoothstep(1. - uCover, 1.28 - uCover, a + .14); }
      vec3 h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      void main(){
        vec3 D = normalize(vDir), U = vec3(D.x, max(D.y, .004), D.z); U = normalize(U); vec3 c = lut(U);
        // night: deep blue overhead, a little skyglow at the horizon, stars and a faint band of milky way
        vec3 nite = mix(vec3(.012, .017, .032), vec3(.0022, .0035, .0085), pow(U.y, .5)); 
        if (uNight > .2 && D.y > 0.) { vec3 g = D * 170., id = floor(g), r = h3(id); float s = 1. - smoothstep(0., .13 + r.z * .12, length(fract(g) - .3 - r * .4)); float mag = pow(r.x, 26.) * 5. + step(.965, r.y) * .35;
          float band = exp(-pow(dot(D, normalize(vec3(.6, .35, -.7))) * 3.2, 2.)) * (textureLod(uNoise, D.xz * 1.7, 0.).r * .8 + .1);
          nite += (s * mag * (.7 + .3 * sin(uT * (2. + r.y * 5.) + r.z * 40.)) * mix(vec3(1., .85, .7), vec3(.75, .87, 1.), r.z) + band * vec3(.010, .011, .016)) * smoothstep(0., .25, D.y); }
        c += nite * uNight;
        float mu = dot(D, uSun);
        // the disc, with limb darkening
        float disc = smoothstep(.99990, .99996, mu); c += uSunCol * disc * 7. * uDisc * smoothstep(-.02, .01, D.y);
        // two sheets of cloud on a curved ceiling, shaded by how much cloud lies toward the light
        if (D.y > .01) {
          vec2 w = vec2(uT * .0011, uT * .0005); vec2 p = D.xz / (D.y + .16) + w; float a = dens(p);
          if (a > .002) {
            bool moon = uNight > .5; vec3 Ld = moon ? uMoon : uSun; vec2 l2 = Ld.xz / (abs(Ld.y) + .3) * .16; float occ = dens(p + l2) * .6 + dens(p + l2 * 2.3) * .4;
            float m = dot(D, Ld), silver = pow(saturate(m), 10.) * (1. - a) * 2.2; float sh = exp(-occ * 2.1) * (1. - .3 * a);
            vec3 amb = lut(normalize(vec3(-D.x * .3, .75, -D.z * .3))) * .95 + lut(normalize(vec3(D.x, .1, D.z))) * .28;
            vec3 cc = moon ? vec3(.030, .036, .052) * (sh * 1.2 + silver * 2.) + vec3(.004, .005, .008) : uSunCol * (sh * .30 + silver * .32) + amb;
            c = mix(c, cc, a * .94 * smoothstep(.01, .16, D.y));
          }
        }
        c = mix(c, uFog, (1. - smoothstep(-.01, .14, D.y)) * uHaze); // the horizon melts into the same haze as the land
        c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))) * vec3(.99, 1., 1.02), .5 * (1. - uNight)); // no blue skies this November
        if (D.y < 0.) c = mix(c, uFog * .42, smoothstep(0., -.12, D.y));
        if (uDisc < .5) c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))) * vec3(1.06, 1., .93), .42); // ambient light reaches surfaces after bouncing about, so it is less blue than the sky
        gl_FragColor = vec4(c, 1.);
      }`.replace(/saturate\(/g, 'sat1(').replace('vec3 h3', 'float sat1(float x){ return clamp(x, 0., 1.); }\n vec3 h3'),
    side: THREE.BackSide, depthWrite: false, fog: false });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 32), m); o.renderOrder = -3; o.frustumCulled = false; scene.add(o); return o;
})();
const skyU = sky.material.uniforms;
const envScene = new THREE.Scene(); const envSky = new THREE.Mesh(sky.geometry, sky.material); envSky.frustumCulled = false; envScene.add(envSky);
// The same scattering on the CPU, averaged round the horizon: distance fog takes its colour from it.
function horizonColor(sun, out) {
  let r = 0, g = 0, b = 0; const el = .06, N = 6;
  for (let a = 0; a < N; a++) {
    const az = a / N * TAU, D = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)], O = ATM.R + 30, bb = O * D[1], L = -bb + Math.sqrt(bb * bb - O * O + ATM.T * ATM.T);
    let oR = 0, oM = 0; const S = [0, 0, 0], Mi = [0, 0, 0], Ms = [0, 0, 0], sf = smooth(-.14, .35, sun.y);
    for (let i = 0; i < 14; i++) { const f = (i + .5) / 14, t = L * f * f, st = L * 2 * f / 14, px = D[0] * t, py = O + D[1] * t, pz = D[2] * t, h = Math.hypot(px, py, pz) - ATM.R, dR = Math.exp(-h / ATM.HR) * st, dM = Math.exp(-h / ATM.HM) * st; oR += dR; oM += dM;
      const gb = px * sun.x + py * sun.y + pz * sun.z, p2 = px * px + py * py + pz * pz, hid = gb < 0 ? smooth(ATM.R - 9000, ATM.R + 5000, Math.sqrt(Math.max(0, p2 - gb * gb))) : 1, ll = -gb + Math.sqrt(gb * gb - p2 + ATM.T * ATM.T); let lR = 0, lM = 0;
      for (let k = 0; k < 5; k++) { const u = ll * (k + .5) / 5, hh = Math.max(0, Math.hypot(px + sun.x * u, py + sun.y * u, pz + sun.z * u) - ATM.R); lR += Math.exp(-hh / ATM.HR) * ll / 5; lM += Math.exp(-hh / ATM.HM) * ll / 5; }
      for (let c = 0; c < 3; c++) { const at = Math.exp(-((ATM.bR[c] + ATM.bO[c]) * (oR + lR) + ATM.bM * 1.1 * (oM + lM))) * hid; S[c] += at * dR; Mi[c] += at * dM; Ms[c] += Math.exp(-(ATM.bR[c] * oR + ATM.bM * 1.1 * oM)) * (ATM.bR[c] * dR + ATM.bM * dM) * sf; } }
    const mu = D[0] * sun.x + D[1] * sun.y + D[2] * sun.z, G = ATM.g, pR = .0597 * (1 + mu * mu), pM = Math.min(.6, .1194 * (1 - G * G) * (1 + mu * mu) / ((2 + G * G) * Math.pow(1 + G * G - 2 * G * mu, 1.5))), msT = [.030, .036, .045];
    const v = [0, 1, 2].map(c => ATM.E * (S[c] * ATM.bR[c] * pR + Mi[c] * ATM.bM * pM + Ms[c] * msT[c])); r += v[0]; g += v[1]; b += v[2];
  }
  return out.setRGB(r / N, g / N, b / N);
}
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null, lastEnvElev = 999, lastEnvAt = -99;

const hemi = new THREE.HemisphereLight(0xbcd2ff, 0x3a3020, .6); scene.add(hemi);
const sunLight = new THREE.DirectionalLight(0xffe0b0, 2.5);
sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 600;
const SH = 70; Object.assign(sunLight.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH });
sunLight.shadow.bias = -.00025; sunLight.shadow.normalBias = .045; sunLight.shadow.radius = 1.6;
scene.add(sunLight); scene.add(sunLight.target);
scene.fog = new THREE.FogExp2(0x9aa3ad, .005);

const moon = (() => {
  const t = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,250,1)'); gr.addColorStop(.18, 'rgba(240,240,235,1)'); gr.addColorStop(.2, 'rgba(200,215,255,.35)'); gr.addColorStop(.5, 'rgba(140,160,220,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(160,160,170,.35)'; for (const [x, y, r] of [[118, 120, 8], [136, 134, 6], [124, 140, 4], [140, 116, 5]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }, { repeat: false });
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: 0xffffff }));
  m.scale.setScalar(320); m.renderOrder = -1; scene.add(m); return m;
})();

const TOD = { hour: 16.5, night: 0, golden: 0, elev: 0, sunDir: new THREE.Vector3(), moonDir: new THREE.Vector3(), fogBoost: 0, fogDensity: .005 };
const AMB = { k: 0, set: 0, want: 0 };
function setEnvIntensity(k) { scene.traverse(o => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.isMeshStandardMaterial) { if (m.userData.envBase == null) m.userData.envBase = m.envMapIntensity; m.envMapIntensity = m.userData.envBase * k; } }); }
const _c1 = new THREE.Color(), _c2 = new THREE.Color(), HORIZON = new THREE.Color();
const FOGC = { day: new THREE.Color(0x949d9f), dusk: new THREE.Color(0x92807a), night: new THREE.Color(0x0d1320), blue: new THREE.Color(0x3a4a66) };
function updateSky(force = false) {
  const h = TOD.hour;
  const elevDeg = Math.sin((h - 6.3) / 12 * Math.PI) * 52;
  const az = THREE.MathUtils.degToRad(100 + (h - 6) * 13.5);
  TOD.elev = elevDeg;
  const el = THREE.MathUtils.degToRad(elevDeg);
  TOD.sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const mel = THREE.MathUtils.degToRad(Math.max(18, -elevDeg * .8 + 10));
  TOD.moonDir.set(Math.cos(mel) * Math.sin(az + 2.6), Math.sin(mel), Math.cos(mel) * Math.cos(az + 2.6)).normalize();
  const night = TOD.night = 1 - smooth(-7, 3, elevDeg);
  const golden = TOD.golden = smooth(-3, 4, elevDeg) * (1 - smooth(8, 26, elevDeg));
  // light: sun by day, moon by night (same shadow caster)
  const dayK = smooth(-2, 6, elevDeg);
  const useMoon = elevDeg < -1.5;
  const dir = useMoon ? TOD.moonDir : TOD.sunDir;
  sunLight.userData.dir = dir;
  _c1.set(0xf0a878).lerp(_c2.set(0xeef0ea), smooth(2, 30, elevDeg));
  if (useMoon) sunLight.color.set(0x7f97d6); else sunLight.color.copy(_c1);
  sunLight.intensity = useMoon ? 1.0 * night : 2.0 * dayK;
  hemi.intensity = lerp(1.0, .3, dayK) + golden * .04; // the sky's own light arrives through the environment map
  hemi.color.set(useMoon ? 0x4e5f8a : 0xe6ecf6).lerp(_c2.set(0xffc39a), golden * .6);
  hemi.groundColor.set(useMoon ? 0x1a1c22 : 0x5a4c38);
  moon.position.copy(TOD.moonDir).multiplyScalar(1600);
  moon.material.opacity = smooth(.3, .9, night);
  renderer.toneMappingExposure = lerp(.86, 1.08, night) * lerp(1, .96, golden);
  // indoors the sky reaches you second hand: less of it, plus warm light bounced off walls and floors
  AMB.want = Player.inside && Game.state === 'play' && !Player.inside.open ? 1 : 0; AMB.k = force ? AMB.want : damp(AMB.k, AMB.want, 5, 1 / 60);
  if (AMB.k > .001) { hemi.intensity = lerp(hemi.intensity, .62, AMB.k); hemi.color.lerp(_c2.set(0xffe9d0), AMB.k); hemi.groundColor.lerp(_c2.set(0x7a6650), AMB.k); }
  if (Math.abs(AMB.k - AMB.set) > .03 || (AMB.k !== AMB.set && Math.abs(AMB.k - AMB.want) < .002) || force) { AMB.set = AMB.k; setEnvIntensity(lerp(1, .38, AMB.k)); }
  // fog takes the colour of the real horizon, leaned toward the mood palette
  const fc = scene.fog.color;
  fc.copy(FOGC.day).lerp(FOGC.dusk, golden).lerp(FOGC.blue, smooth(-2, -6, elevDeg) * .7 + smooth(0, -2, elevDeg) * .3 * (1 - smooth(-6, -9, elevDeg))).lerp(FOGC.night, smooth(-5, -12, elevDeg));
  if (skyLUT.update(TOD.sunDir, elevDeg) || force) horizonColor(TOD.sunDir, HORIZON);
  _c2.copy(FOGC.night).multiplyScalar(night).add(HORIZON); fc.lerp(_c2, .45);
  skyU.uSun.value.copy(TOD.sunDir); skyU.uMoon.value.copy(TOD.moonDir); skyU.uSunCol.value.copy(_c1).multiplyScalar(1.75 * smooth(-4, 6, elevDeg)); skyU.uNight.value = smooth(.35, 1, night); skyU.uFog.value.copy(fc); skyU.uT.value = U.time.value;
  skyU.uCover.value = .68 - golden * .04 + Math.sin(h * .9) * .05; skyU.uHaze.value = lerp(.75, .9, golden);
  TOD.fogDensity = lerp(.0046, .0088, Math.max(golden * .55, night)) + TOD.fogBoost;
  if (bloomPass) { bloomPass.strength = lerp(.14, .42, night); bloomPass.threshold = lerp(1.0, .82, night); }
  scene.fog.density = damp(scene.fog.density, TOD.fogDensity, 2, 1 / 60);
  if (force) scene.fog.density = TOD.fogDensity;
  // night lamps & windows
  World.setNight && World.setNight(night, golden);
  // environment map: the dome itself (without the sun's disc, which the directional light already covers), refiltered as the sun moves
  const now = performance.now() / 1000, dE = Math.abs(elevDeg - lastEnvElev);
  if (force || dE > 1.5 || (now - lastEnvAt > 20 && dE > .3)) {
    skyU.uDisc.value = 0; const old = envRT; envRT = pmrem.fromScene(envScene, 0, .1, 5000); skyU.uDisc.value = 1; scene.environment = envRT.texture; if (old) old.dispose();
    lastEnvElev = elevDeg; lastEnvAt = now;
  }
}
function setHour(h) { TOD.hour = ((h % 24) + 24) % 24; updateSky(true); }
function fmtTime(h) { const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); const ap = hh >= 12 ? 'PM' : 'AM'; let h12 = hh % 12; if (h12 === 0) h12 = 12; return `${h12}:${String(mm).padStart(2, '0')} ${ap}`; }
