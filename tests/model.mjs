import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {AnimationMixer,Box3,Vector3} from 'three'
import fs from 'node:fs'
let a=fs.readFileSync(new URL('../assets/turbofan.glb', import.meta.url));
let gltf=await new GLTFLoader().parseAsync(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),'');
let {scene,animations}=gltf;
let [ani]=animations,mix=new AnimationMixer(scene),act=mix.clipAction(ani).play();
let count=0;
scene.traverse(o=>{
 if(o.isMesh){
  let g=o.geometry,attr=g.attributes.position,n=g.attributes.normal;
  if(g.index.array.some(v=>v>=attr.count))throw Error('index');
  for(let i=0;i<n.count;i++){
   let len=Math.hypot(n.getX(i),n.getY(i),n.getZ(i));if(Math.abs(len-1)>.005)throw Error(o.name+' normal '+len)
  }
  count+=g.index.count/3;
 }
})
console.log('triangles',count,'duration',ani.duration,'s',ani.tracks.length,'tracks');
for(let t of [0,4,7,12,16]){
 mix.setTime(t);scene.updateMatrixWorld(true);let b=new Box3().setFromObject(scene,true);
 console.log(t,b.getSize(new Vector3()).toArray().map(n=>n.toFixed(2)))
}
