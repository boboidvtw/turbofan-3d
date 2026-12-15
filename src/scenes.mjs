import {parts,PI,TAU,sin,cos,mix,max,min,smooth,clamp,ramp,cyl,build,materials} from './engine.mjs'
export function basic(){
 return {yaw:37,elev:13,center:[-.05,0,0],h:6.78,ox:.5,oy:.517,cut:1,deep:0,exp:0,l:0,hp:0,flow:0,fire:0,parts:null,filter:null,lift:0,blade:0,stage:0,axis:0,aim:0}
}
export function transform(g,s){
 let {p,spin,skin,detail}=g;
 if((s.parts&&!s.parts.includes(p))||(s.filter&&!s.filter(g))||(s.blade&&!(detail===7&&p===1)))return null;
 let x=parts[p][5]*s.exp,y=0,z=0;
 let angle=spin===1?s.l:spin===2?s.hp:0;
 let section=skin===1?s.cut:skin===2?0:s.deep;
 if(s.axis&&p===10)section=s.axis;
 if(p>=9)y=-3.78*s.exp;
 if(p===1&&detail===7&&s.lift){y+=s.lift*cos(angle);z+=s.lift*sin(angle)}
 if(s.split)x+=s.split*(p===1?-.5:.5);
 if(s.pair)x+=s.pair*(spin===0?1:-1);
 if(s.turb)x+=s.turb*(p===6?-1:1);
 if(s.stage&&detail>=10)x+=(detail-10-s.stage[1])*s.stage[0];
 return [x,y,z,angle,section<.0001?1.2:cos(section*1.65),1]
}
export const camera=s=>{
 let a=s.yaw*PI/180,b=s.elev*PI/180;
 return [[cos(a),0,sin(a)],[sin(a)*sin(b),cos(b),-cos(a)*sin(b)],[-sin(a)*cos(b),sin(b),cos(a)*cos(b)]]
}
export function project(pt,s){
 let v=pt.map((x,i)=>x-s.center[i]), [u,w,d]=camera(s);
 const f=t=>t.reduce((a,b,i)=>a+b*v[i],0);
 return [s.ox*1920+1080/s.h*f(u),s.oy*1080-1080/s.h*f(w),f(d)]
}
export function poses(i){
 let s=basic();
 return Object.assign(s,[
 {},{yaw:49,cut:0,elev:10,h:6.5},{yaw:3,cut:1,deep:1,elev:2,h:7.56,center:[.54,-.1,0]},
 {yaw:17,cut:1,exp:1,elev:12,h:13.62,center:[-.32,-.2,0]},
 {yaw:75,h:5.49,parts:[1],center:[-3.43,0,0]},{yaw:26,h:3.81,cut:1,parts:[3,4],center:[-1.16,0,0]},
 {yaw:46,parts:[5],deep:.92,h:3.54,center:[1.25,0,0],fire:1},
 {yaw:-22,h:3.44,parts:[6,7],center:[3.11,.01,0]},
 {yaw:-53,h:4.41,center:[4,0,0],parts:[7,8],cut:.6},
 {yaw:11,h:6.48,elev:7,cut:1,center:[.57,0,0]},
 {yaw:2,h:6.7,elev:1,cut:1,deep:1,center:[.57,0,0],flow:1,fire:1},
 ][i])
}
