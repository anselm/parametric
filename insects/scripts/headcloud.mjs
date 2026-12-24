// Head/eye point-cloud comparison: OURS vs the real bee sculpt (scan/honeybee_art.glb).
// Segments the reference head (verts weighted to head_Jnt — eyes are bound to it) and our
// head (head mesh + eye meshes), puts both in one canonical frame (forward = body→head,
// up = thorax→wing-root, from the sculpt's own skeleton — no PCA guessing), normalises
// scale, then (a) prints shape metrics and (b) writes overlaid scatter projections to SVG.
//   node scripts/headcloud.mjs   →  /tmp/headcloud.svg  (+ PNG via convert)
import * as THREE from 'three';
import { readFileSync, writeFileSync } from 'node:fs';
import { makeSpecies } from '../src/species/presets.js';
import { InsectRig } from '../src/rig/InsectRig.js';

// ---------- glb reader ----------
function loadGlb(path) {
  const buf = readFileSync(path); let off = 12, json = null, bin = null;
  while (off < buf.length) { const l = buf.readUInt32LE(off), t = buf.readUInt32LE(off + 4), d = buf.subarray(off + 8, off + 8 + l); if (t === 0x4E4F534A) json = JSON.parse(d.toString()); else if (t === 0x004E4942) bin = d; off += 8 + l; }
  return { json, bin };
}
const CT = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function makeAccessor(json, bin) {
  return (i) => {
    const a = json.accessors[i], bv = json.bufferViews[a.bufferView];
    const [Arr, sz] = CT[a.componentType], n = NC[a.type];
    const start = (bv.byteOffset || 0) + (a.byteOffset || 0), out = [];
    for (let k = 0; k < a.count; k++) { const row = []; for (let c = 0; c < n; c++) row.push(new Arr(bin.buffer, bin.byteOffset + start + (k * n + c) * sz, 1)[0]); out.push(row); }
    return out;
  };
}

// ---------- reference head cloud (verts dominated by head_Jnt) ----------
const { json, bin } = loadGlb(new URL('../scan/honeybee_art.glb', import.meta.url).pathname);
const acc = makeAccessor(json, bin);
const prim = json.meshes[0].primitives[0];
const POS = acc(prim.attributes.POSITION), JNT = acc(prim.attributes.JOINTS_0), WGT = acc(prim.attributes.WEIGHTS_0);
const skinJoints = json.skins[0].joints;
const jointName = (skinIdx) => (json.nodes[skinJoints[skinIdx]].name || '');
// joint rest positions from inverse bind matrices
const IBM = acc(json.skins[0].inverseBindMatrices);
const jointRest = {};
for (let j = 0; j < skinJoints.length; j++) {
  const m = new THREE.Matrix4().fromArray(IBM[j]); m.invert();
  jointRest[(json.nodes[skinJoints[j]].name || '')] = new THREE.Vector3(m.elements[12], m.elements[13], m.elements[14]);
}
const find = (rx) => Object.keys(jointRest).find((n) => rx.test(n));
const headP = jointRest[find(/head_Jnt/i)], bodyP = jointRest[find(/body_jnt/i)] || jointRest[find(/thorax_jnt/i)];
const thoraxP = jointRest[find(/thorax_jnt/i)] || bodyP;
const wingL = jointRest[find(/l_wingroot/i)], wingR = jointRest[find(/r_wingroot/i)];
const wingMid = wingL.clone().add(wingR).multiplyScalar(0.5);
// canonical frame from anatomy: forward = body→head, up = thorax→wing-root (dorsal)
const fwd = headP.clone().sub(bodyP).normalize();
let up = wingMid.clone().sub(thoraxP).normalize();
const lat = new THREE.Vector3().crossVectors(fwd, up).normalize();
up = new THREE.Vector3().crossVectors(lat, fwd).normalize();   // re-orthogonalise
const R = new THREE.Matrix4().makeBasis(fwd, up, lat).transpose(); // world→canonical (rows are axes)

const HEAD = /head_Jnt/i;
const refHead = [];
for (let v = 0; v < POS.length; v++) {
  let bj = 0, bw = -1; for (let c = 0; c < 4; c++) if (WGT[v][c] > bw) { bw = WGT[v][c]; bj = c; }
  if (HEAD.test(jointName(JNT[v][bj]))) refHead.push(new THREE.Vector3(POS[v][0], POS[v][1], POS[v][2]).applyMatrix4(R));
}

// ---------- our head cloud (head mesh + eyes) ----------
const rig = new InsectRig(makeSpecies('honeybee')); rig.updateMatrixWorld(true);
// Measure in the HEAD-LOCAL frame (undo tilt + arc) so ours is framed the same way as the
// real head (forward = +X, up = +Y). Measuring in world frame would let the head's tilt
// masquerade as a shape difference (reads too long-forward / too short-up).
const invHead = rig.bodyParts.headGroup.matrixWorld.clone().invert();
function meshPts(...objs) { const out = [], v = new THREE.Vector3(); for (const o of objs) o?.traverse?.((m) => { if (m.isMesh && m.geometry?.attributes?.position) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) out.push(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(invHead).clone()); } }); return out; }
const ourHead = meshPts(rig.bodyParts.headMesh, ...(rig.eyeMeshes || []));
const ourEyes = meshPts(...(rig.eyeMeshes || []));
rig.dispose();

// ---------- normalise: centre at centroid, scale by RMS radius (shape, not size) ----------
function normalise(pts) {
  const c = new THREE.Vector3(); pts.forEach((p) => c.add(p)); c.multiplyScalar(1 / pts.length);
  let rms = 0; pts.forEach((p) => (rms += p.distanceToSquared(c))); rms = Math.sqrt(rms / pts.length);
  return pts.map((p) => p.clone().sub(c).multiplyScalar(1 / rms));
}
const R2 = normalise(refHead), O2 = normalise(ourHead);
// eyes normalised by the SAME head transform (so their relative size/position is preserved)
function normaliseBy(pts, ref) { const c = new THREE.Vector3(); ref.forEach((p) => c.add(p)); c.multiplyScalar(1 / ref.length); let rms = 0; ref.forEach((p) => (rms += p.distanceToSquared(c))); rms = Math.sqrt(rms / ref.length); return pts.map((p) => p.clone().sub(c).multiplyScalar(1 / rms)); }
const OE2 = normaliseBy(ourEyes, ourHead);

// ---------- metrics ----------
function extents(pts) { // min/max on canonical axes (x=fwd, y=up, z=lat)
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const p of pts) { const a = [p.x, p.y, p.z]; for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], a[i]); mx[i] = Math.max(mx[i], a[i]); } }
  return { len: mx[0] - mn[0], height: mx[1] - mn[1], width: mx[2] - mn[2], mn, mx };
}
const er = extents(R2), eo = extents(O2);
console.log('HEAD SHAPE (normalised; x=forward, y=up, z=lateral)');
console.log(`  metric            REAL     OURS    Δ`);
const line = (n, a, b) => console.log(`  ${n.padEnd(16)} ${a.toFixed(3).padStart(6)}  ${b.toFixed(3).padStart(6)}   ${(b - a >= 0 ? '+' : '') + (b - a).toFixed(3)}`);
line('forward length', er.len, eo.len);
line('height (up)', er.height, eo.height);
line('width (lateral)', er.width, eo.width);
line('width/length', er.width / er.len, eo.width / eo.len);
line('height/length', er.height / er.len, eo.height / eo.len);
// eye lateral reach (how far eyes bulge sideways) — ours measurable; ref eyes not separable, so report head max width
const eyeReach = OE2.length ? Math.max(...OE2.map((p) => Math.abs(p.z))) : 0;
console.log(`  our eye lateral reach (|z| max): ${eyeReach.toFixed(3)}   vs head half-width real ${(er.width / 2).toFixed(3)} ours ${(eo.width / 2).toFixed(3)}`);
console.log(`  points: real head ${R2.length}, our head ${O2.length}, our eyes ${OE2.length}`);

// ---------- SVG scatter: 3 projections, real=blue ours=red ----------
const VIEWS = [['lateral (x→,y↑)', 'x', 'y'], ['front (z→,y↑)', 'z', 'y'], ['top (x→,z↑)', 'x', 'z']];
const S = 300, PAD = 20, GAP = 24;
function panel(pts, ax, ay, cx, color, rad, opacity) { return pts.map((p) => `<circle cx="${(cx + PAD + (p[ax] * 0.32 + 0.5) * (S - 2 * PAD)).toFixed(1)}" cy="${(PAD + (0.5 - p[ay] * 0.32) * (S - 2 * PAD)).toFixed(1)}" r="${rad}" fill="${color}" fill-opacity="${opacity}"/>`).join(''); }
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${3 * S + 2 * GAP}" height="${S + 40}" style="background:#111">`;
svg += `<text x="8" y="16" fill="#ccc" font-family="sans-serif" font-size="13">HEAD point clouds — real bee (blue) vs ours (red) + our eyes (orange). Normalised, canonical frame.</text>`;
VIEWS.forEach(([title, ax, ay], i) => {
  const cx = i * (S + GAP);
  svg += `<g transform="translate(0,28)"><rect x="${cx + PAD - 4}" y="${PAD - 4}" width="${S - 2 * PAD + 8}" height="${S - 2 * PAD + 8}" fill="none" stroke="#333"/>`;
  svg += panel(R2, ax, ay, cx, '#4a9eff', 1.1, 0.5);
  svg += panel(O2, ax, ay, cx, '#ff5a4a', 1.1, 0.5);
  svg += panel(OE2, ax, ay, cx, '#ffb020', 1.0, 0.7);
  svg += `<text x="${cx + PAD}" y="${S - 2}" fill="#aaa" font-family="sans-serif" font-size="11">${title}</text></g>`;
});
svg += '</svg>';
writeFileSync('/tmp/headcloud.svg', svg);
console.log('\nwrote /tmp/headcloud.svg');
