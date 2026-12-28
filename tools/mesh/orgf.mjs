import fs from 'fs';import {MeshoptDecoder as D} from './sources/mo/package/meshopt_decoder.mjs';
await D.ready;
const b=fs.readFileSync('sources/fem/open-anatomy-3d-0.1.0/package/models/anatomy-female.glb');const n=b.readUInt32LE(12);const j=JSON.parse(b.subarray(20,20+n));const bin=b.subarray(20+n+8);
const bv={};function view(i){if(bv[i])return bv[i];const v=j.bufferViews[i],e=v.extensions?.EXT_meshopt_compression;if(!e)return bv[i]=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
const o=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(o,e.count,e.byteStride,bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);bv[i]=Buffer.from(o.buffer);bv[i].st=e.byteStride;return bv[i]}
fs.mkdirSync('orgf',{recursive:true});
for(const nd of j.nodes){if(nd.mesh==null)continue;const pr=j.meshes[nd.mesh].primitives[0],A=j.accessors[pr.attributes.POSITION],I=j.accessors[pr.indices];
const pv=view(A.bufferView),st=j.bufferViews[A.bufferView].byteStride||pv.st||8,s=nd.scale||[1,1,1],t=nd.translation||[0,0,0];const P=new Float32Array(A.count*3);
for(let i=0;i<A.count;i++)for(let k=0;k<3;k++){let x=pv.readInt16LE((A.byteOffset||0)+i*st+k*2);if(A.normalized)x=Math.max(-1,x/32767);P[i*3+k]=x*s[k]+t[k]}
const iv=view(I.bufferView),X=new Uint32Array(I.count);for(let i=0;i<I.count;i++)X[i]=I.componentType==5125?iv.readUInt32LE((I.byteOffset||0)+i*4):iv.readUInt16LE((I.byteOffset||0)+i*2);
fs.writeFileSync(`orgf/${nd.name}.p`,Buffer.from(P.buffer));fs.writeFileSync(`orgf/${nd.name}.i`,Buffer.from(X.buffer));}
