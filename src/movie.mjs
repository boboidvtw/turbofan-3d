import {chapters,duration,shot,traces,aqua,ice,soft,amber} from './motion.mjs';
import {cos,sin,PI,TAU,clamp,mix,ramp} from './engine.mjs'
import {camera,project} from './scenes.mjs'
import {save} from './export.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const list=[],ids=new Map();let metrics;
function decor(s){
 let lines=s.lines=[],decals=s.decals=[],t=s.time,{u,d,v}=s,chapter=chapters[s.ch],intro=s.ch===0?1:ramp(.03,.6,u),alpha=intro*(1-ramp(d-.46,d-.025,u));
 function line(x,y,X,Y,w,c,o=1,p=0){if(o>0)lines.push([x,y,X,Y,w,...c,o,p])}
 function dot(x,y,r,c,o=1,p=0){line(x,y,x,y,r*2,c,o,p)}
 function text(str,x,y,size=30,font='tw',col=ice,track=0,alpha=1,align=0){
  let info=[str,size,font,track],key=JSON.stringify(info);if(!ids.has(key)){ids.set(key,list.length);list.push(info)}
  let id=ids.get(key),[w,h]=metrics?.[id]||[0,0];
  if(alpha>0)decals.push([id,Math.round(x-align*w),Math.round(y-h/2),...col,alpha]);return w
 }
 if(metrics)traces(s,(a,b,w,c,v,mode)=>{let A=project(a,s),B=project(b,s);line(A[0],A[1],B[0],B[1],w,c,v,mode)});
 const pad=i=>('0'+i).slice(-2);
 let toc=pad(s.ch+1)+'    /    '+chapter[2];
 line(78,68,113,68,4,aqua,alpha);
 text(toc,131,68,21,'en',aqua,3,alpha);
 text(chapter[1],76,136+(1-intro)*13,s.ch===0?67:56,'tw',ice,2,alpha);
 // Bespoke fan-shaped chapter insignia
 let X=1802,Y=99;
 for(let j=0;j<18;j++){
  let a=j*TAU/18+s.time*.24;
  line(X+cos(a)*18,Y+sin(a)*18,X+cos(a+.34)*40,Y+sin(a+.34)*40,4.6,j<Math.round((s.ch+1)*1.5)?aqua:soft,.82)
 }
 dot(X,Y,8,ice,.9)
 text('TURBOFAN',1727,83,24,'en',ice,3,.93,1);
 text('雙軸渦扇  /  機械原理',1729,120,19,'regular',soft,1,.95,1);
 for(let l of s.labels){
  let [a,b]=project(l.target,s),o=alpha*l.on,w=text(l.name,l.x,l.y,29,'tw',l.c===ice?ice:l.c,1,o,.5);
  let destX=l.x,destY=l.y+(l.y>b?-28:28),ad=Math.abs(destY-b);
  if((s.ch!==1||l.name==="同心雙軸")&&Math.abs(a-l.x)>w*.56&&ad<197){
     destX=l.x+(a>l.x?1:-1)*(w/2+18);destY=l.y;
     let mid=destX+(a-destX)*.38;
     line(destX,destY,mid,destY,1.8,l.c,o*.84);line(mid,destY,a,b,1.8,l.c,o*.84)
  }else{
     let mid=destY+(b-destY)*.38;
     line(destX,destY,destX,mid,1.8,l.c,o*.84);line(destX,mid,a,b,1.8,l.c,o*.84)
  }
  dot(a,b,8.5,[6,22,34],o*.86);dot(a,b,5.3,l.c,o);dot(a,b,2,ice,o)
 }
 line(79,943,79,971,4,aqua,alpha);
 text(chapter[3],103,957,32,'regular',ice,1,alpha);
 text('慢速示意',1841,957,22,'regular',soft,2,.94,1);
 for(let i=0;i<chapters.length;i++){
  let a=chapters[i][0],b=chapters[i+1]?.[0]??duration,x=79+a/duration*1764,X=79+b/duration*1764-8;
  line(x,1020,X,1020,3.5,[68,90,107],.72);
  if(t>a)line(x,1020,mix(x,X,clamp((t-a)/(b-a))),1020,3.5,aqua,.95)
 }
 return s
}
const mode=process.argv[2]||"story";
for(let i=0;i<duration*5;i++)decor(shot(i/5))
fs.writeFileSync('type.json',JSON.stringify(list));execFileSync('python3',['font.py']);metrics=JSON.parse(fs.readFileSync('type-metrics.json'))
let times=mode==='all'?Array.from({length:duration*30},(_,i)=>i/30):mode==='story'?[1.25,5.53,10.57,13.45,16.98,22.96,25.9,29.2,31,34.57,37.27,40.65,43.31,46.94,49.25,53.2,56.17,59.22,63.17,66.24,69.2,72.18,74.75]:process.argv.slice(2).map(Number)
let frames=times.map(t=>decor(shot(t)));save(frames,mode+'.dat');
console.log(frames.length+' frames',metrics.length+' captions')
