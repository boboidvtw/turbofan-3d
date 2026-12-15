import {parts,PI,TAU,sin,cos,mix,max,min,smooth,clamp,ramp,cyl} from './engine.mjs'
import {basic,camera,project} from './scenes.mjs'
export const chapters=[
[0,'航空渦扇發動機','HIGH-BYPASS TURBOFAN','雙軸高涵道比構型，前端是大型風扇，中央是核心機。'],
[6,'沿軸拆解','EXPLODED VIEW','各模組沿氣流方向排列，兩支同心軸移到下方展示。'],
[12,'進氣與風扇','INLET & FAN','短艙引導來流，風扇加速空氣，整流錐讓氣流繞過輪轂。'],
[18,'動葉與導流葉片','ROTOR & GUIDE VANES','風扇隨低壓軸旋轉，後方固定的導流葉片減少氣流旋轉。'],
[24,'兩段壓縮','AXIAL COMPRESSION','核心氣流先經低壓段，再經高壓段，流道隨空氣密度增加而收窄。'],
[30,'拆開一級壓縮機','SINGLE COMPRESSOR STAGE','動葉對空氣做功，靜葉讓氣流減速並調整方向，送往下一級。'],
[36,'環形燃燒室','ANNULAR COMBUSTOR','燃油由環狀排列的噴嘴注入，與壓縮空氣混合燃燒，形成高溫燃氣。'],
[42,'高壓與低壓渦輪','TURBINE EXPANSION','燃氣膨脹，依序推動高壓與低壓渦輪，將能量傳給兩組轉子。'],
[48,'同心雙軸','TWIN SPOOLS','高壓軸帶動高壓壓縮機，低壓軸從中穿過，帶動風扇與低壓壓縮機。'],
[55,'核心排氣','EXHAUST NOZZLE','尾錐與噴嘴形成環形流道，讓核心燃氣向後排出。'],
[60,'兩條氣流路徑','BYPASS & CORE FLOW','大部分空氣走外涵道，另一部分通過核心。兩股氣流都產生推力。'],
[68,'整機運轉','REASSEMBLY','兩組轉子以不同速度運轉，共同維持進氣、壓縮、燃燒與排氣。']
]
export const duration=76;
export const aqua=[85,222,236],amber=[255,177,86],ice=[235,244,249],soft=[153,182,201];
export function shot(t){
 let s=basic(),j=chapters.findLastIndex(v=>v[0]<=t),start=chapters[j][0],d=(chapters[j+1]?.[0]??duration)-start,u=t-start,v=u/d,q=smooth(v);
 const a=(a,b,x=q)=>mix(a,b,x),e=(a,b)=>ramp(a,b,u);
 let ep=0;
 Object.assign(s,{ch:j,time:t,u,d,v,l:t*.67,hp:t*1.18,labels:[],fade:1,flowtype:'all'});
 function set(yaw,elev,h,x,oy=.505,ox=.5){Object.assign(s,{yaw,elev,h,center:[x,0,0],oy,ox})}
 function label(name,target,x,y,c=aqua,on=1){if(on>0)s.labels.push({name,target,x,y,c,on})}
 switch(j){
 case 0:{
   set(a(63,27),a(7,10),a(7.19,7.62),a(-.72,.16),a(.464,.467));
   s.cut=e(2.24,5.76);s.l=t*.79;
   break}
 case 1:{
   let k=e(.1,2.98);
   set(a(27,10,k),a(10,5,k),a(7.62,14.87,k),a(.16,-1.47,k),a(.467,.48,k));
   s.exp=k;s.cut=1;s.l=6*.79+u*.54;
   const names=['短艙','風扇','導流葉片','低壓壓縮機','高壓壓縮機','燃燒室','高壓渦輪','低壓渦輪','排氣噴嘴'];
   const xs=[245,517,668,779,965,1200,1350,1515,1734];
   for(let i=0;i<9;i++){
    let top=i%2===0, y=[2,1.58,1.72,.86,.8,.97,.89,1,.96][i];
    label(names[i],[parts[i][3]+parts[i][5]*k,top?y:-y,.12],xs[i],top?266:(i===1?747:679),[5,6,7].includes(i)?amber:aqua,e(2.28+i*.062,2.65+i*.062))
   }
   label('同心雙軸',[3.52,-3.78,.16],1520,798,ice,e(2.95,3.32));
   break}
 case 2:{
   set(a(88,53),a(1,12),a(7.03,7.0),a(-3.62,-3.09),.481,.495);
   s.parts=[0,1,2];s.cut=e(2.47,5.64)*.84;s.l=u*1.48;
   label('進氣唇口',[-4.753,1.82,-1.16],259,302,ice,1-e(1.87,2.53));
   label('整流錐',[-4.37,.08,.16],275,654,aqua,e(.4,.9));
   label('風扇葉片',[-3.29,.87,1.01],1645,345,aqua,e(3.62,4.25));
   break}
 case 3:{
   let k=e(.16,2.95);
   set(a(51,19),a(12,6),a(5.85,5.95),-3.13,.495);
   s.parts=[1,2];s.exp=0;s.split=k*2.05;s.l=1.13*u;
   label('旋轉動葉',[-3.35-s.split/2,1.06,.91],273,357,aqua,e(1,1.65));
   label('固定導流葉片',[-2.69+s.split/2,.62,1.62],1645,393,ice,e(1.47,2.13));
   break}
 case 4:{
   set(a(39,8),a(13,5),a(3.81,3.55),-1.18,.501);
   s.parts=[3,4];s.cut=1;s.deep=.94*e(2.7,5.75);
   label('低壓段',[-2.38,.74,.25],374,239,aqua,e(.20,.83));
   label('高壓段',[-.5,.687,.21],1432,247,amber,e(.57,1.14));
   break}
 case 5:{
   let k=e(.18,2.63);
   set(a(41,17),a(11,6),a(2.94,2.86),-2.676,.493);
   s.parts=[3];s.filter=g=>g.detail===10;s.cut=0;s.pair=k*.78;
   s.l=t*.74;
   label('動葉',[-2.78-s.pair,.518,.56],302,254,aqua,e(1.18,1.78));
   label('靜葉',[-2.555+s.pair,.559,.515],1572,248,ice,e(1.63,2.23));
   break}
 case 6:{
   set(a(51,-9),a(13,3),a(3.74,3.56),1.247,.501);
   s.parts=[5];s.cut=1;s.deep=e(.84,3.13);s.fire=e(2.91,3.77);
   label('燃油噴嘴',[.81,.705,.02],411,262,amber,e(2.62,3.18));
   label('環形內襯',[1.41,-.928,.02],1507,775,ice,e(1.28,1.89));
   break}
 case 7:{
   let k=e(.75,3.01);
   set(a(28,-25),a(10,8),a(4.13,4.05),3.17,.511);
   s.parts=[6,7];s.turb=k*.61;
   label('高壓渦輪',[2.29-s.turb,.68,.54],334,240,amber,e(.5,1.08));
   label('低壓渦輪',[3.64+s.turb,.8,.596],1603,233,aqua,e(1.11,1.69));
   break}
 case 8:{
   set(a(26,-8),a(12,4),a(6.49,6.42),.06,a(.458,.498));
   s.filter=g=>g.spin!==0;s.axis=e(1.7,3.79);s.deep=0;
   label('低壓內軸',[1.52,.061,.119],1396,291,aqua,e(3.35,3.97));
   label('高壓外軸',[.929,-.207,.056],1055,752,amber,e(.38,.85));
   break}
 case 9:{
   set(a(-66,-12),a(12,4),a(3.85,3.61),a(4.43,4.85),.496,a(.476,.49));
   s.parts=[7,8];s.cut=e(.84,3.6);s.deep=.97*e(2.38,4.25);s.flowtype='exit';s.flow=e(3,3.91);
   label('尾錐',[5.55,.15,.04],1488,317,amber,e(.34,.94));
   label('排氣噴嘴',[5.18,-1.066,0],1340,871,ice,e(.78,1.35));
   break}
 case 10:{
   set(a(10,.7),a(4,.3),a(8.32,8.15),.56,.508);
   s.deep=1;s.flow=e(.22,1.44);s.fire=e(1.32,2.19);
   label('外涵道氣流',[-1.42,1.59,.05],875,221,aqua,e(.33,1.03));
   label('核心氣流',[-.56,-.723,.06],870,868,ice,e(.92,1.56));
   label('高溫燃氣',[2.5,.75,.04],1409,206,amber,e(1.79,2.44));
   break}
 case 11:{
   let k=1-e(.63,3.45);
   set(a(11,44),a(6,11),a(7.61,7.3)+k*7.35,a(.11,-.35)-k*1.5,a(.482,.447));
   s.exp=k;s.cut=1-e(4.67,7.45);s.l=t*.76;
   break}
 }
 const incoming=j<=1?1:e(0,.25),outgoing=j===0?1:1-e(d-(j===11?.83:.24),d-.001);
 s.fade=incoming*outgoing;
 return s
}
const gasPath=[[-8,.88,.36],[-4.42,.91,.34],[-3.42,.876,.34],[-2.94,.75,.397],[-1.57,.741,.282],[.48,.734,.171],[.715,.706,.149],[.93,.70,.413],[1.44,.70,.425],[1.94,.702,.247],[2.74,.739,.344],[4.35,.797,.529],[4.87,.788,.55],[5.4,.714,.53],[6.12,.68,.763],[8,.621,.959]]
const fanPath=[[-8,1.59,.69],[-4.5,1.56,.73],[-3.4,1.47,.91],[-2.8,1.515,.761],[-.97,1.568,.584],[.78,1.581,.7],[2.5,1.626,.74],[4.23,1.691,.802],[5.8,1.725,.877],[8,1.77,.93]]
function pathAt(path,x,b){
 let i=1;while(path[i][0]<x&&i<path.length-1)i++;
 let a=path[i-1],c=path[i],k=clamp((x-a[0])/(c[0]-a[0]));
 return mix(a[1]+a[2]*b,c[1]+c[2]*b,k)
}
// Streamlines are illustrative traces on the section plane.
export function traces(s,draw){
 const t=s.time;
 if(s.flow>.001){
  for(let side of [-1,1])for(let core of [false,true]){
   if(s.flowtype==='exit'&&!core)continue;
   let m=core?4:6,X=s.flowtype==='exit'?4.46:-6.62,Y=s.flowtype==='exit'?7.95:7.85,speed=core?3.049:3.492;
   for(let k=0;k<m;k++){
    let b=(k+.5)/m-.5,curve=x=>[x,side*(pathAt(core?gasPath:fanPath,x,b)+.009*sin(x*4+k*5.2+t*2)),.035];
    let segment=(x,dx,intensity,w,glow)=>{
     let heat=core?ramp(.69,.981,x):0,fade=ramp(X,X+.66,x)*(1-ramp(Y-.91,Y,x));
     if(x<X||x+dx>Y)return;
     let c=core?[mix(151,255,heat),mix(221,143,heat),mix(255,43,heat)]:[41,202,253];
     draw(curve(x),curve(x+dx),w,c,intensity*s.flow*fade,glow)
    }
    for(let x=X;x<Y-.15;x+=.15)segment(x,.15,.20,1.22,1);
    let gap=core?2.18:2.55,speedK=speed*(1+.04*cos(k*2.45));
    for(let x=X-gap+((t*speedK+k*1.428+side*4.14+8)%gap);x<Y+.96;x+=gap){
     for(let j=0;j<8;j++){
      let b=x-j*.102,v=(1-j/8);
      segment(b,.102,v*.35,12,2);segment(b,.102,v*.76,2.85,1)
     }
    }
   }
  }
 }
 if(s.fire>.001){
  for(let side of [-1,1]){
   for(let j=0;j<9;j++){
    let b=(j-4)/4,next=x=>[.845+x*1.053,side*(.698+.019*sin(13*x+2*t)+b*(.018+.209*sin(PI*min(1,x*.94)))*(.74+.20*cos(23*x-t*9+j*7))+.015*sin(16*x+3*j-13*t)),.012];
    for(let i=0;i<19;i++){
     let x=(i+(j%3)*.26)/19,v=.24*s.fire*(.89+.11*cos(i*.48-8*t+j*3))*(1-ramp(.51,1,x));
     let a=next(x),b2=next(x+1/19),f=1080/s.h;
     draw(a,b2,f*(.20+.26*sin(x*PI)),[255,64,5],v*.43,2);
     draw(a,b2,f*(.049+.058*sin(x*PI)),[255,117+60*(1-x),28],v*.48,2)
    }
   }
  }
 }
}
