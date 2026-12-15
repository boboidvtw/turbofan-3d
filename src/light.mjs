import {finishes,materials,clamp,mix,smooth,norm,dot} from './engine.mjs'
export function makeStudio(S=256){
 const light=new Uint8Array(S*S*4*materials.length);
 const lamps=[
 // direction, up-vector, half angles, intensity
 [[-.58,.77,.49],[0,1,0],.83,.29,.79],
 [[.4,.9,-.34],[0,1,0],.94,.2,1.22],
 [[-.85,.12,-.67],[0,1,0],.19,.89,.91],
 [[.92,.18,.38],[0,1,0],.10,.8,.59],
 [[.42,-.8,-.68],[0,1,0],1.06,.125,.62],
 [[-.32,-.59,.86],[0,1,0],.61,.082,.41],
 [[-.02,.15,.89],[0,1,0],.06,.43,.18],
 ].map(([d,up,w,h,energy])=>{d=norm(d);let u=norm([d[2],0,-d[0]]);let v=norm([-d[1]*u[2],d[2]*u[0]-d[0]*u[2],d[1]*u[0]]);return [d,u,v,w,h,energy]});
 for(let i=0;i<materials.length;i++){
  let [hex,metal,rgh]=finishes[materials[i]],base=hex.match(/../g).map(x=>parseInt(x,16)/255)
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   let a=(x+.5)/S*2-1,b=(y+.5)/S*2-1,z=Math.sqrt(Math.max(0,1-a*a-b*b));
   let r=[2*z*a,2*z*b,2*z*z-1],rx=r[0],ry=r[1],rz=r[2];
   let fr=Math.pow(1-z,3),key=Math.max(0,-.48*a+.76*b+.44*z);
   let diffuse=.42+.47*key+.1*b+.11*z+.09*Math.max(a,0);
   let sky=.20+.19*(ry+1)*.5+.26*smooth((ry-.15)/.36)+.18*smooth((-ry-.31)/.22)+.087*rz;
   let box=0;
   for(let [d,u,v,w,h,intensity] of lamps){
    let c=dot(r,d);
    if(c<.04)continue;
    let dx=Math.abs(dot(r,u))/c,dy=Math.abs(dot(r,v))/c;
    let edge=rgh*.95,bl=smooth(.5+(w-dx)/(edge*2))*smooth(.5+(h-dy)/(edge*2));
    let soft=smooth(.5+(w-dx)/(edge*4.8))*smooth(.5+(h-dy)/(edge*4.8));
    box+=(.70*bl+.30*soft)*intensity*(1.45-1.8*rgh);
   }
   let amt=mix(diffuse,sky+.10*key,metal);
   let index=(i*S*S+y*S+x)*4;
   for(let k=0;k<3;k++){
    let c=base[k], cool=k===0?.91:k===1?.98:1.065, warm=k===0?1.02:k===1?1:.97;
    let value=c*amt*mix(cool,warm,clamp(key+.08))+box*((.24+.76*c)*metal+.23*(1-metal))*mix(cool,warm,Math.max(0,ry));
    value+=fr*(.24+.24*metal)*cool;
    if(value>.81)value=.81+.19*(1-Math.exp(-5.26*(value-.81)));
    light[index+k]=Math.round(clamp(value)*255);
   }
   light[index+3]=255;
  }
 }
 return light
}
