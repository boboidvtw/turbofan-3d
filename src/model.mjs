import {build,materials,finishes} from './engine.mjs'
import fs from 'node:fs'
let file=fs.openSync('engine.dat','w'),i=(...v)=>fs.writeSync(file,Buffer.from(new Int32Array(v).buffer)), f=(...v)=>fs.writeSync(file,Buffer.from(new Float32Array(v).buffer));
i(materials.length);for(let m of materials){let [hex,metal,rough]=finishes[m];f(...hex.match(/../g).map(x=>parseInt(x,16)/255),metal,rough)}
const geo=build();i(geo.length);let verts=0,tris=0
for(let {p,spin,skin,m,detail,V,I} of geo){i(p,spin,skin,materials.indexOf(m),detail,V.length/7,I.length/3);fs.writeSync(file,Buffer.from(V.buffer));fs.writeSync(file,Buffer.from(I.buffer));verts+=V.length/7;tris+=I.length/3;
if (V.some(x=>!Number.isFinite(x))||I.some(x=>x>=V.length/7))throw Error('invalid vertices')}
console.log({verts,tris,groups:geo.length});fs.closeSync(file)
