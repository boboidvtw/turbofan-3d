import fs from 'node:fs';
import {build,parts,finishes,materials,sin,cos,TAU,PI,clamp,ramp,norm} from './engine.mjs'
const doc={asset:{version:"2.0",generator:"Turbofan mechanical study / original parametric model",extras:{note:"Civil twin-spool educational model. Illustrative geometry, timing and scale."}},scene:0,scenes:[{name:'雙軸高涵道比渦扇發動機',nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[],animations:[]};
const chunks=[];let length=0;
function put(b){chunks.push(b);length+=b.length;if(length%4){chunks.push(Buffer.alloc(4-length%4));length+=4-length%4}}
function accessor(array,k=1,kind=5126,target=0,bounds=false,normalized=false){
 let b=Buffer.from(array.buffer,array.byteOffset,array.byteLength),n=array.length/k;
 const v={buffer:0,byteOffset:length,byteLength:b.length};if(target)v.target=target;
 let a={bufferView:doc.bufferViews.push(v)-1,componentType:kind,count:n,type:k===1?'SCALAR':'VEC'+k};
 if(bounds){
   a.max=Array(k).fill(-Infinity);a.min=Array(k).fill(Infinity);
   for(let j=0;j<array.length;j++){let i=j%k;a.max[i]=Math.max(a.max[i],array[j]);a.min[i]=Math.min(a.min[i],array[j])}
 }
 if(normalized)a.normalized=true;
 put(b);return doc.accessors.push(a)-1
}
function node(name,parent,extras={}){
 let n=doc.nodes.push({name,...extras})-1;
 if(parent==null)doc.scenes[0].nodes.push(n);
 else (doc.nodes[parent].children??=[]).push(n);return n;
}
for(let m of materials){
 let [hex,metal,rough]=finishes[m],base=hex.match(/../g).map(s=>Math.pow(parseInt(s,16)/255,2.2));
 doc.materials.push({name:m,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[...base,1],metallicFactor:metal*.77,roughnessFactor:rough+.065}})
}
const animation={name:'整機運轉、拆解與復位',samplers:[],channels:[]};doc.animations.push(animation);
const keys=Array.from({length:129},(_,i)=>i/8),times=accessor(new Float32Array(keys),1,5126,0,true);
const open=t=>ramp(2.7,6.9,t)*(1-ramp(9.25,13.35,t));
const shells=t=>ramp(1.67,4.17,t)*(1-ramp(11.8,14.48,t));
function anim(idx,path,fn){
 let a=keys.map(fn);let output=accessor(new Float32Array(a.flat()),a[0].length);
 let sampler=animation.samplers.push({input:times,output,interpolation:"LINEAR"})-1;
 animation.channels.push({sampler,target:{node:idx,path}});doc.nodes[idx][path]=a[0]
}
function rot(a,b,c,angle){return [a*sin(angle*.5),b*sin(angle*.5),c*sin(angle*.5),cos(angle*.5)]}
const root=node('Turbofan • 雙軸渦扇',null),view=node('觀看角度',root),base=node('組件總成',view);
anim(root,'rotation',t=>rot(1,0,0,.125-.083*open(t)));
anim(view,'rotation',t=>rot(0,1,0,.63-.48*open(t)));
anim(base,'scale',t=>Array(3).fill(1-.544*open(t)));
anim(base,'translation',t=>[.57*open(t),.13*open(t),0]);
const names=parts.map((p,i)=>{
 let n=node(String(i+1).padStart(2,'0')+' '+p[0]+' · '+p[1],base);
 anim(n,'translation',t=>[p[5]*open(t),i>=9?-4.03*open(t):0,0]);return n
})
const buckets=new Map();
function bucket(g,half=0){
 const key=[g.p,g.spin,g.skin,half,g.detail].join('/');
 if(!buckets.has(key))buckets.set(key,{g,half,primitives:[]});return buckets.get(key)
}
function primitive(g,V,I,half=0){
 if(I.length===0)return;
 const n=V.length/7,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Uint8Array(n*4);
 for(let i=0;i<n;i++){
  for(let k=0;k<3;k++){pos[i*3+k]=V[i*7+k];nor[i*3+k]=V[i*7+3+k];col[i*4+k]=Math.round(255*clamp(V[i*7+6])**1.55)}
  col[i*4+3]=255
 }
 let attributes={POSITION:accessor(pos,3,5126,34962,true),NORMAL:accessor(nor,3,5126,34962),COLOR_0:accessor(col,4,5121,34962,false,true)};
 let indices=n<65536?accessor(new Uint16Array(I),1,5123,34963):accessor(new Uint32Array(I),1,5125,34963);
 bucket(g,half).primitives.push({attributes,indices,material:materials.indexOf(g.m)})
}
// Split the upper and lower casings at their horizontal seam for a separate opening track.
function split(g,h){
 let v=[],i=[],seen=new Map();
 function vertex(k){if(typeof k==='number'&&seen.has(k))return seen.get(k);let ix=v.length/7;
 if(typeof k==='number'){seen.set(k,ix);v.push(...g.V.subarray(k*7,k*7+7))}else v.push(...k);return ix}
 for(let j=0;j<g.I.length;j+=3){
  let q=[];
  for(let c=0;c<3;c++){
   let a=g.I[j+c],b=g.I[j+(c+1)%3],u=h*g.V[7*a+1],w=h*g.V[7*b+1];
   if(u>=0)q.push(vertex(a));
   if(u*w<0){
    let t=u/(u-w),s=Array.from({length:7},(_,k)=>g.V[7*a+k]*(1-t)+g.V[7*b+k]*t);
    s[1]=0;s.splice(3,3,...norm(s.slice(3,6)));q.push(vertex(s))
   }
  }
  for(let n=2;n<q.length;n++)i.push(q[0],q[n-1],q[n])
 }
 primitive(g,v,i,h)
}
for(let g of build()){if(g.skin===1){split(g,1);split(g,-1)}else primitive(g,g.V,g.I)}
const rotor=new Map(),cover=new Map();
for(let {g,half,primitives} of buckets.values()){
 let {p,spin,detail}=g,parent=names[p];
 if(spin){
  if(!rotor.has(p)){
   let n=node(spin===1?'N1 · 低壓轉子':'N2 · 高壓轉子',parent);rotor.set(p,n);
   anim(n,'rotation',t=>rot(1,0,0,t*(spin===1?2:3)*TAU/16))
  }parent=rotor.get(p)
 }
 if(half){
  let key=p*10+half;
  if(!cover.has(key)){
   let n=node(half>0?'上機匣':'下機匣',parent);cover.set(key,n);
   anim(n,'translation',t=>[0,half*(p===0?.98:1.67)*shells(t),0])
  }parent=cover.get(key);
 }
 let name=(detail>=10?'第 '+(detail-9)+' 級 · ':'')+(half?'機匣':detail===7?'單片風扇葉片':spin?(p>=9?'軸身':'轉動組件'):'固定組件');
 let mesh=doc.meshes.push({name,primitives})-1;node(name,parent,{mesh})
}
doc.buffers.push({byteLength:length});
let json=Buffer.from(JSON.stringify(doc));if(json.length%4)json=Buffer.concat([json,Buffer.alloc(4-json.length%4,32)]);
function header(...nums){return Buffer.from(new Uint32Array(nums).buffer)}
let file=Buffer.concat([header(0x46546c67,2,28+json.length+length,json.length,0x4e4f534a),json,header(length,0x004e4942),...chunks]);
fs.writeFileSync(new URL('../assets/turbofan.glb', import.meta.url),file);
console.log(doc.nodes.length,'nodes,',doc.meshes.length,'meshes,',animation.channels.length,'animation channels,',file.length,'bytes');
