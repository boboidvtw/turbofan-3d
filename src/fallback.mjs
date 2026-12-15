import {save} from './export.mjs'
import {displayState,applyTime,modes,altParts} from './panel.mjs'
import {traces} from './motion.mjs'
import {project} from './scenes.mjs'
let arr=[];
for(let i=0;i<5;i++)arr.push(displayState(i,-1,modes[i]?.[1]||0))
for(let i=0;i<11;i++)arr.push(displayState(1,i,1))
for(let i of Object.keys(altParts))arr.push(displayState(1,+i,1,true))
for(let s of arr){
 s.h=Math.max(s.h,s.w*9/16);s.lines=[];applyTime(s,1.254)
 traces(s,(a,b,w,c,v,mode)=>{let A=project(a,s),B=project(b,s);s.lines.push([A[0],A[1],B[0],B[1],w,...c,v,mode])})
}
save(arr,'fallback.dat')
