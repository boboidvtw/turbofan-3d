import {parts,materials,TAU,PI,cos,sin,mix,clamp,smooth,min,max} from './engine.mjs'
import {project,camera} from './scenes.mjs'
import {modes,altParts,views,displayState,applyTime} from './panel.mjs'
import {duration,shot,chapters,traces} from './motion.mjs'
import images from './images.json'
import {init} from './webgl.mjs'
const $=s=>document.getElementById(s);
const icons={
 play:'M6 4l13 8-13 8z',pause:'M6 5h4v14H6z M14 5h4v14h-4z',
 help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9 9a3 3 0 1 1 4 2.83q-1 .4-1 2.17 M12 17h.01',
 full:'M9 3H4v5m11-5h5v5M4 16v5h5m11-5v5h-5',
 tour:'M4 4h16v16H4z M10 8l5 4-5 4z',stop:'M6 6h12v12H6z',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
 back:'M6 4v16 M19 5L8 12l11 7z',forward:'M18 4v16 M5 5l11 7-11 7z',
 orbit:'M13 7C7 6 2 9 2 12s5 5 10 5 10-2 10-5c0-1.4-1-2.5-3-3.5M10 3l4 4-4 3 M12 12h.01',
 home:'M4 11a8 8 0 1 1 1.9 6 M4 5v6h6',
 in:'M4 12h16 M12 4v16',out:'M4 12h16',
 whole:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10',
 slice:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10m-4.5-12.5l9-5v10',
 explode:'M2 6l10-4 10 4-10 4z M2 12l10 4 10-4 M2 18l10 4 10-4',
 flow:'M2 7h13a2 2 0 1 0-2-2M2 12h18a2 2 0 1 0-2-2M3 17h10a2 2 0 1 1-2 2',
 shafts:'M4 6h15a3 3 0 0 1 0 6H4a3 3 0 0 1 0-6zm0 0a3 3 0 0 1 0 6m0 4h16m-16 4h16',
 return:'M10 5l-7 7 7 7M3 12h18',
};
const icon=k=>'<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
$('brand').innerHTML='<circle r="4" fill="currentColor"/>'+Array.from({length:18},(_,i)=>'<path fill="currentColor" opacity="'+(.62+.38*cos(.34*i))+'" transform="rotate('+(i*20)+')" d="M1-7C1-13 2-17 7-21L12-19Q5-15 3-6Z"/>').join('');
for(let k of ['full','help','home','out','in','back','forward'])$(k).innerHTML=icon(k);
$('prev').innerHTML=icon('left');$('next').innerHTML=icon('right');$('return').innerHTML=icon('return')+'返回整機';
$('all').innerHTML=icon('whole')+'全部組件';
$('orbit').innerHTML=icon('orbit')+'自動環繞';
$('modes').innerHTML=views.map(([name],i)=>'<button data-mode="'+i+'">'+icon(['whole','slice','explode','flow','shafts'][i])+name+'</button>').join('');
const two=n=>String(n).padStart(2,'0');
$('index').innerHTML=parts.map(([name],i)=>'<button data-part="'+i+'"><span class="number">'+two(i+1)+'</span><img src="'+images.thumb[i]+'" alt=""><span>'+name+'</span>'+icon('right')+'</button>').join('');
let mode=1,part=-1,alt=false,amount=0,tour=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,orbit=false,time=.62,rate=1,tourTime=0,lastCh=-1;
let yaw=0,elev=0,zoom=1,panX=0,panY=0,w=1,h=1,canvas=$('three'),fx=$('effects'),ctx=fx.getContext('2d'),stage=$('stage'),gpu,current,lastState=null,tween=null,need=true,first=true;
let manual=false,showFallback=false;
const visible=(id,on)=>{$(id).hidden=!on};
const press=(el,on)=>el.setAttribute('aria-pressed',String(!!on));
function playButton(){
 let label=playing?'暫停':'播放';
 $('play').innerHTML=icon(playing?'pause':'play');$('play').title=label+'（空白鍵）';$('play').setAttribute('aria-label',label);
}
function range(id,v){$(id).value=v;$(id).style.setProperty('--fill',(v/Number($(id).max)*100).toFixed(2)+'%')}
function updateSlide(){
 range('slide',Math.round(amount*100));$('amount').value=Math.round(amount*100)+'%';
}
function update(){
 const selected=part>=0,side=selected&&altParts[part],single=alt&&[3,4,6,7].includes(part);
 for(let el of $('modes').children)press(el,+el.dataset.mode===mode);
 for(let el of $('index').children)press(el,+el.dataset.part===part&&!tour);
 press($('all'),!selected&&!tour);press($('orbit'),orbit);
 visible('partnav',selected&&!tour);visible('modes',!selected&&!tour);visible('tourname',tour);visible('tools',!tour&&!showFallback);
 visible('tourbar',tour);visible('orbit',!tour&&!showFallback);visible('sp',!tour&&!showFallback);visible('note',!tour);
 visible('tour',!showFallback);visible('speed',!showFallback);visible('play',!showFallback);
 $('note').textContent=showFallback?'目前為靜態檢視，使用支援 WebGL 2 的瀏覽器可操作 3D 模型。':'原理示意・慢速運轉';
 $('hint').textContent=showFallback||tour?'':matchMedia('(pointer: coarse)').matches?'拖曳旋轉　雙指縮放':'拖曳旋轉　·　滾輪縮放'+(selected?'':'　·　點選零件');
 $('partnum').textContent=two(part+1)+' / 11';
 $('tour').innerHTML=tour?icon('stop')+'結束導覽':icon('tour')+'自動導覽';
 press($('tour'),tour);
 let slider=single?'葉列間距':selected||tour?null:modes[mode]?.[0];
 visible('tools2',!tour&&(!!slider&&!showFallback||!!side));visible('slideBox',!!slider&&!showFallback);visible('extra',!!side&&!tour);
 if(slider){$('slideLabel').textContent=slider;$('slide').setAttribute('aria-label',slider);updateSlide()}
 if(side){$('extra').textContent=alt?'查看整組':side;press($('extra'),alt)}
 if(!tour){
  $('subhead').textContent=selected?two(part+1)+'  /  '+parts[part][1]:['COMPLETE ENGINE','CUTAWAY','EXPLODED VIEW','AIRFLOW','TWIN SPOOLS'][mode];
  $('title').textContent=selected?parts[part][0]+(alt?'・'+side:''):views[mode][1];
  $('explain').textContent=selected?alt&&part===1?'葉片從葉根到葉尖逐漸扭轉，以適應不同半徑的圓周速度。拖曳模型可從側面觀察翼型。':single?part<5?'左側動葉隨轉軸旋轉，右側靜葉固定在機匣上。':'左側固定導向葉片改變燃氣方向，右側動葉由燃氣推動。':parts[part][2]:views[mode][2];
 }
 if(showFallback){let ix=selected?alt?16+Object.keys(altParts).indexOf(String(part)):5+part:mode;$('still').src=images.fallback[ix];$('still').alt=$('title').textContent;visible('still',true)}
 playButton();need=true
}
function reset(){yaw=elev=panX=panY=0;zoom=1;orbit=false;manual=false;press($('orbit'),false);need=true}
function selectMode(m,animate=true){
 let prev=!tour&&part<0&&current&&animate&&!manual?current:null;
 mode=m;part=-1;alt=false;tour=false;amount=modes[mode]?.[1]??0;reset();update();
 tween=prev?{from:prev,start:performance.now()}:null
}
function selectPart(i){
 part=(i+parts.length)%parts.length;tour=false;alt=false;amount=1;tween=null;reset();update();
 $('index').children[part].scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})
}
function togglePlay(){if(showFallback)return;playing=!playing;if(playing&&tour&&tourTime>=duration-.01)tourTime=0;playButton();need=true}
function toggleTour(){
 if(tour){selectMode(mode,false);return}
 reset();tour=true;part=-1;tween=null;lastCh=-1;tourTime=0;playing=true;update()
}
function jump(n){tourTime=chapters[Math.max(0,Math.min(chapters.length-1,lastCh+n))][0]+.46;need=true}
function changeZoom(f){zoom=max(.35,min(5,zoom*f));manual=true;need=true}
$('modes').onclick=e=>{let b=e.target.closest('button');if(b)selectMode(+b.dataset.mode)};
$('index').onclick=e=>{let b=e.target.closest('button');if(b)selectPart(+b.dataset.part)};
$('prev').onclick=()=>selectPart(part-1);$('next').onclick=()=>selectPart(part+1);
$('all').onclick=() =>selectMode(1,false);$('return').onclick=()=>selectMode(mode,false);
$('play').onclick=togglePlay;$('speed').onchange=()=>{rate=+$('speed').value};
$('orbit').onclick=()=>{orbit=!orbit;manual=true;update()};
$('in').onclick=()=>changeZoom(1.23);$('out').onclick=()=>changeZoom(1/1.23);
$('home').onclick=()=>{tween=null;reset()};$('tour').onclick=toggleTour;
$('extra').onclick=()=>{alt=!alt;amount=1;reset();update()};
$('slide').oninput=()=>{amount=+$('slide').value/100;tween=null;updateSlide();need=true};
$('seek').oninput=()=>{tourTime=+$('seek').value;need=true};
$('back').onclick=()=>jump(-1);$('forward').onclick=()=>jump(1);
$('help').onclick=()=>$('guide').showModal();
if(!document.fullscreenEnabled)visible('full',false);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{visible('full',false)}}
document.onkeydown=e=>{
 if($('guide').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape'){if(tour||part>=0)selectMode(mode,false);else reset();return}
 if(['SELECT','INPUT'].includes(e.target.tagName))return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePlay()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const n=e.key==='ArrowLeft'?-1:1;
  if(tour)jump(n);else if(part>=0)selectPart(part+n);else selectMode((mode+n+5)%5)
 }
}
let pts=new Map(),start=null,pinching=false;
const sep=()=>{let [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)};
stage.onpointerdown=e=>{
 if(showFallback||tour)return;
 stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});start={x:e.clientX,y:e.clientY};pinching=pts.size>1;
 stage.classList.add('drag');orbit=false;press($('orbit'),false)
}
stage.onpointermove=e=>{
 if(!pts.has(e.pointerId))return;
 let v=pts.get(e.pointerId),dist=pts.size===2?sep():0;
 let x=e.clientX-v.x,y=e.clientY-v.y;v.x=e.clientX;v.y=e.clientY;
 if(pts.size===2){changeZoom(sep()/max(1,dist));return}
 if(e.shiftKey||e.buttons===2){panX+=x/w;panY+=y/h}
 else{yaw+=x*.42;elev=max(-86,min(74,elev+y*.35))}
 if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>4)manual=true;need=true
}
stage.onpointerup=e=>{
 if(!pts.has(e.pointerId))return;
 pts.delete(e.pointerId);if(!pts.size)stage.classList.remove('drag');
 if(start&&!pinching&&!tour&&part<0&&gpu&&current&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<5){
  let rect=stage.getBoundingClientRect(),id=gpu.pick(current,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  if(id>=0&&id<11)selectPart(id)
 }
}
stage.onpointercancel=e=>{pts.clear();stage.classList.remove('drag')};stage.oncontextmenu=e=>e.preventDefault();
stage.addEventListener('wheel',e=>{if(showFallback||tour)return;e.preventDefault();changeZoom(Math.exp(-e.deltaY*.00155))},{passive:false});
function size(){
 let rect=stage.getBoundingClientRect(),dpi=min(window.devicePixelRatio||1,2,2300/max(1,rect.width));
 w=max(1,Math.round(rect.width*dpi));h=max(1,Math.round(rect.height*dpi));canvas.width=fx.width=w;canvas.height=fx.height=h;need=true
}
new ResizeObserver(size).observe(stage);size();
function mmss(t){return two(Math.floor(t/60))+':'+two(Math.floor(t)%60)}
function state(now){
 let s=tour?shot(Math.min(tourTime,duration-.005)):applyTime(displayState(mode,part,amount,alt),time);
 if(tour){
  s.w=s.h*16/9;
  if(lastCh!==s.ch){
    lastCh=s.ch;let [n,t,en,d]=chapters[lastCh];
    $('tourname').textContent='自動導覽　'+two(lastCh+1)+' / 12';$('subhead').textContent=en;$('title').textContent=t;$('explain').textContent=d
  }
  range('seek',tourTime);$('clock').textContent=mmss(tourTime)+' / 01:16'
 }
 s.h=max(s.h,s.w*h/w)/zoom;
 s.ox+=panX;s.oy+=panY;s.yaw+=yaw;s.elev+=elev;
 if(tween&&!tour){
  let k=smooth((now-tween.start)/920),f=tween.from;
  for(let key of ['h','oy','ox','yaw','elev','cut','deep','exp','axis'])s[key]=mix(f[key],s[key],k);
  s.center=s.center.map((v,i)=>mix(f.center[i],v,k));
  if(k>=1)tween=null
 }
 return s
}
function overlays(s){
 ctx.clearRect(0,0,w,h);if(!s.flow&&!s.fire)return;
 ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 const [a,b]=camera(s),k=h/s.h;
 const pt=(p)=>{let x=p[0]-s.center[0],y=p[1]-s.center[1],z=p[2]-s.center[2];return [s.ox*w+(a[0]*x+a[1]*y+a[2]*z)*k,s.oy*h-(b[0]*x+b[1]*y+b[2]*z)*k]};
 traces(s,(x,y,width,c,op,blend)=>{
  if(op<.002)return;
  let u=pt(x),v=pt(y);
  let sz=width*h/1080;
  ctx.strokeStyle='rgb('+c.map(Math.round).join(',')+')';
  ctx.globalAlpha=clamp(op*(blend===2?.25:.92));ctx.lineWidth=Math.max(.65,sz*(blend===2?.51:1));ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.stroke()
 });ctx.globalAlpha=1
}
let last=performance.now();
function frame(now){
 let dt=min(.075,(now-last)*.001);last=now;
 if(!document.hidden&&gpu&&!$('guide').open&&(playing||orbit||need||tween)){
  if(playing){if(tour){tourTime=min(duration,tourTime+dt*rate);if(tourTime>=duration){playing=false;playButton()}}else time+=dt*rate}
  if(orbit&&!tour)yaw+=dt*13;
  current=state(now);gpu.render(current);overlays(current);need=false;
 }
 if(!showFallback)requestAnimationFrame(frame)
}
function fallback(e){
 console.warn(e);gpu=null;tour=false;showFallback=true;
 visible('three',false);visible('effects',false);visible('loading',false);update()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost')});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
update();
requestAnimationFrame(()=>{try{
 gpu=init(canvas);size();current=state(performance.now());gpu.render(current);visible('loading',false);requestAnimationFrame(frame)
}catch(e){fallback(e)}});
