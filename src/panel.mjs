import {parts,PI,min,max,clamp,mix,cos,sin} from './engine.mjs';
import {basic} from './scenes.mjs';
export const views=[
 ['整機','短艙與核心機','從進氣端觀察旋轉的風扇。拖曳模型可以轉到後方，查看尾錐和環形排氣口。'],
 ['剖視','內部構造','從左側風扇沿主軸看向右側，依序可見壓縮機、環形燃燒室、渦輪與排氣噴嘴。'],
 ['拆解','模組拆解','短艙與葉列沿軸分開，兩支同心軸移至下方。拖動滑桿可以逐步拆開或組回整機。'],
 ['氣流','外涵道與核心氣流','藍色氣流繞過核心機，淺色氣流進入壓縮機。燃燒後的高溫燃氣以橘色表示。'],
 ['雙軸','兩組轉子','青色低壓內軸連接風扇、低壓壓縮機和低壓渦輪。橘色高壓外軸連接高壓壓縮機和高壓渦輪。']
];
export const modes=[
 ['外殼開口',0],['內部剖切',0],['拆解程度',1],null,['外軸剖切',1]
]
export const altParts={1:'單片葉片',3:'單級拆解',4:'單級拆解',5:'燃燒剖面',6:'單級拆解',7:'單級拆解',8:'剖開噴嘴'};
export function displayState(mode,p,amount=0,alt=false){
 let s=basic();s.oy=.47;
 const frame=(a,b,h,w,x,y=0,z=0)=>Object.assign(s,{yaw:a,elev:b,h,w,center:[x,y,z]});
 if(p>=0){
  s.parts=[p];let [name,en,d,x,h]=parts[p];
  frame([48,52,51,31,29,36,31,-33,-43,21,28][p],[12,9,9,12,12,12,11,12,10,10,10][p],h,[6.9,4.96,4.72,3.22,3.85,3.59,3.13,3.67,3.85,8.67,5][p],x);
  s.cut=(p===0||p===8)?0:1;
  if(p===9||p===10){s.h=p===9?2.33:1.62;s.oy=.505}
  if(alt&&p===1){
   s.blade=1;s.l=0;frame(43,10,1.965,1.93,-3.345,1.23,.12);s.oy=.51;
  }
  if(alt&&[3,4,6,7].includes(p)){
   s.filter=g=>g.detail===10;s.pair=amount*(p===3?.78:.7)*(p>=6?-1:1);s.cut=0;
   frame(27,9,p===3?2.76:2.49,3.85,({3:-2.676,4:-1.395,6:2.15,7:2.95})[p]);s.oy=.503
  }
  if(alt&&p===5){s.deep=1;s.fire=1;frame(2,3,3.09,3.4,1.25);s.oy=.5}
  if(alt&&p===8){s.cut=1;s.deep=.85;frame(-20,6,3.03,3.6,5.106);s.oy=.5}
 }else if(mode===0){frame(46,10,6.1,11.05,-.36);s.cut=amount;s.oy=.438}
 else if(mode===1){frame(32,11,6.21,11.92,.035);s.deep=amount;s.oy=.449}
 else if(mode===2){let k=amount;frame(mix(24,11,k),mix(10,5,k),mix(6.3,7.86,k),mix(12.04,25.2,k),mix(.175,-1.425,k),-k*.515);s.exp=k;s.oy=.472}
 else if(mode===3){frame(1,1.7,5.94,13.59,.59);s.deep=1;s.fire=1;s.flow=1;s.flowtype='all';s.oy=.504}
 else if(mode===4){frame(14,7,5.03,10.32,.105);s.filter=g=>g.spin!==0;s.axis=amount;s.oy=.476}
 return s
}
export function applyTime(s,t){
 s.l=s.blade?0:.67*t;s.hp=t*1.18;s.time=t;return s
}
