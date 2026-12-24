// Fit the honeybee head's (len, w, h) to the real bee head's normalised proportions by
// grid search — the converge loop, automated. Objective: match height/length and
// width/length of the real head cloud (measured from scan/honeybee_art.glb, head_Jnt verts,
// its own anatomical frame). Prints the best combo to paste into the preset.
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { makeSpecies } from '../src/species/presets.js';
import { InsectRig } from '../src/rig/InsectRig.js';

// ---- real head target ratios (reuse the measurement from headcloud) ----
function loadGlb(p){const b=readFileSync(p);let o=12,j=null,bin=null;while(o<b.length){const l=b.readUInt32LE(o),t=b.readUInt32LE(o+4),d=b.subarray(o+8,o+8+l);if(t===0x4E4F534A)j=JSON.parse(d.toString());else if(t===0x004E4942)bin=d;o+=8+l;}return{json:j,bin};}
const CT={5120:[Int8Array,1],5121:[Uint8Array,1],5122:[Int16Array,2],5123:[Uint16Array,2],5125:[Uint32Array,4],5126:[Float32Array,4]};
const NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
const {json,bin}=loadGlb(new URL('../scan/honeybee_art.glb',import.meta.url).pathname);
const acc=(i)=>{const a=json.accessors[i],bv=json.bufferViews[a.bufferView],[A,sz]=CT[a.componentType],n=NC[a.type],st=(bv.byteOffset||0)+(a.byteOffset||0),out=[];for(let k=0;k<a.count;k++){const r=[];for(let c=0;c<n;c++)r.push(new A(bin.buffer,bin.byteOffset+st+(k*n+c)*sz,1)[0]);out.push(r);}return out;};
const prim=json.meshes[0].primitives[0];
const POS=acc(prim.attributes.POSITION),JNT=acc(prim.attributes.JOINTS_0),WGT=acc(prim.attributes.WEIGHTS_0);
const sj=json.skins[0].joints, jn=(i)=>(json.nodes[sj[i]].name||'');
const IBM=acc(json.skins[0].inverseBindMatrices),rest={};
for(let j=0;j<sj.length;j++){const m=new THREE.Matrix4().fromArray(IBM[j]);m.invert();rest[(json.nodes[sj[j]].name||'')]=new THREE.Vector3(m.elements[12],m.elements[13],m.elements[14]);}
const f=(rx)=>Object.keys(rest).find(n=>rx.test(n));
const hP=rest[f(/head_Jnt/i)],bP=rest[f(/body_jnt/i)],tP=rest[f(/thorax_jnt/i)],wl=rest[f(/l_wingroot/i)],wr=rest[f(/r_wingroot/i)];
const fwd=hP.clone().sub(bP).normalize();let up=wl.clone().add(wr).multiplyScalar(0.5).sub(tP).normalize();
const lat=new THREE.Vector3().crossVectors(fwd,up).normalize();up=new THREE.Vector3().crossVectors(lat,fwd).normalize();
const R=new THREE.Matrix4().makeBasis(fwd,up,lat).transpose();
const refHead=[];for(let v=0;v<POS.length;v++){let bj=0,bw=-1;for(let c=0;c<4;c++)if(WGT[v][c]>bw){bw=WGT[v][c];bj=c;}if(/head_Jnt/i.test(jn(JNT[v][bj])))refHead.push(new THREE.Vector3(POS[v][0],POS[v][1],POS[v][2]).applyMatrix4(R));}
function ratios(pts){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of pts){const a=[p.x,p.y,p.z];for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],a[i]);mx[i]=Math.max(mx[i],a[i]);}}const len=mx[0]-mn[0],h=mx[1]-mn[1],w=mx[2]-mn[2];return{hl:h/len,wl:w/len};}
const T=ratios(refHead);
console.log(`real head target: height/length=${T.hl.toFixed(3)} width/length=${T.wl.toFixed(3)}\n`);

// ---- measure OUR head (head-local frame) for a given head param override ----
function ourRatios(over){
  const p=makeSpecies('honeybee');
  Object.assign(p.body.head, {len:over.len,w:over.w,h:over.h});
  if(over.eye!==undefined) p.head.eye=over.eye;
  const rig=new InsectRig(p);rig.updateMatrixWorld(true);
  const inv=rig.bodyParts.headGroup.matrixWorld.clone().invert();
  const pts=[],v=new THREE.Vector3();
  for(const o of [rig.bodyParts.headMesh,...(rig.eyeMeshes||[])])o?.traverse?.(m=>{if(m.isMesh&&m.geometry?.attributes?.position){const pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i++)pts.push(v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld).applyMatrix4(inv).clone());}});
  rig.dispose();return ratios(pts);
}
// ---- grid search len × w × h ----
const LEN=[0.28,0.31,0.34,0.37,0.40], W=[0.42,0.46,0.50,0.54,0.58], H=[0.18,0.22,0.26,0.30,0.34], EYE=[0.20,0.26,0.32,0.38];
let best=null;
for(const len of LEN)for(const w of W)for(const h of H)for(const eye of EYE){
  const r=ourRatios({len,w,h,eye});
  const err=Math.pow(r.hl-T.hl,2)+Math.pow(r.wl-T.wl,2);
  if(!best||err<best.err)best={len,w,h,eye,...r,err};
}
console.log('best fit:');
console.log(`  len=${best.len} w=${best.w} h=${best.h} eye=${best.eye}`);
console.log(`  height/length=${best.hl.toFixed(3)} (target ${T.hl.toFixed(3)})  width/length=${best.wl.toFixed(3)} (target ${T.wl.toFixed(3)})  err=${best.err.toFixed(4)}`);
