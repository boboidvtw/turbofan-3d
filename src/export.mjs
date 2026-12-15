import {build,materials,parts} from './engine.mjs';
import {poses,transform,camera,project} from './scenes.mjs';
import fs from 'node:fs';
const geo=build();
export function save(frames,file='frames.dat'){
 let out=fs.openSync(file,'w'),i=(...v)=>fs.writeSync(out,Buffer.from(new Int32Array(v).buffer)), f=(...v)=>fs.writeSync(out,Buffer.from(new Float32Array(v).buffer))
 i(frames.length);
 for(let s of frames){
   f(...camera(s).flat(),...s.center,s.h,s.ox,s.oy,s.flow,s.fire,s.time||0,s.fade??1)
   f(...geo.flatMap(g=>transform(g,s)||[0,0,0,0,0,0]));
   let lines=s.lines||[];i(lines.length);if(lines.length)f(...lines.flat());
   let decals=s.decals||[];i(decals.length);if(decals.length)f(...decals.flat());
 }
 fs.closeSync(out)
}
if(process.argv[2]==='test')save(Array.from({length:11},(_,i)=>poses(i)))
