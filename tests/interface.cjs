const {JSDOM}=require("jsdom"),fs=require('node:fs'),assert=require('node:assert/strict');
const file=fs.readFileSync(require('node:path').join(__dirname,'../docs/index.html'),'utf8');
let calls=0,draws=0,overlays=0;
function exercise(render){
 let frame,step=30,time=500,errors=[];
 const dom=new JSDOM(file,{
 runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){
 w.matchMedia=()=>({matches:false});w.Element.prototype.scrollIntoView=()=>{};w.ResizeObserver=class{observe(x){}};
 w.requestAnimationFrame=fn=>frame=fn;
 w.Element.prototype.getBoundingClientRect=function(){return {x:0,left:0,top:0,y:0,height:614,width:1057}};
 w.Element.prototype.setPointerCapture=()=>{};
 w.addEventListener('error',e=>errors.push(e.error));
 w.console.warn=e=>{if(render)errors.push(e)};
 w.HTMLCanvasElement.prototype.getContext=function(type){
  if(type==='2d')return {clearRect(){},stroke(){overlays++},moveTo(){},lineTo(){},beginPath(){}};
  if(!render)return null;
  return new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getError:()=>0,NO_ERROR:0,
    getUniformLocation(_,id){return id},createVertexArray(){return {}},createProgram(){return {}},createBuffer(){return {}},
    readPixels(x,y,w,h,t,f,v){v[0]=2},drawElements(ty,n){assert(n>0);draws++},uniform3fv(k,v){assert([...v].every(Number.isFinite))},
    texImage3D(_,l,fmt,w,h,d,b,f,t,data){assert.equal(data.length,w*h*d*4)}
   },{get(obj,key){if(key in obj)return obj[key];if(key===key.toUpperCase())return 1;
   return (...args)=>{calls++;for(let x of args)if(typeof x==='number')assert(Number.isFinite(x),'nan in '+key)}}})
 }
 }});
 const w=dom.window,$=i=>w.document.getElementById(i);
 function tick(n=1){for(let i=0;i<n;i++){time+=step;let old=frame;frame=null;if(old)old(time);if(errors.length)throw errors[0]}}
 function click(id){(typeof id==='string'?$(id):id).click();tick(1)}
 function range(id,n){$(id).value=n;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));tick()}
 tick(2);assert($('loading').hidden);assert.equal($('still').hidden,render);
 assert.equal($('index').children.length,11);
 if(!render){assert($('still').src.startsWith('data:image/webp;base64,'));assert($('play').hidden)}
 if(render){
  let evt={pointerId:1,clientX:330,clientY:321};$('stage').onpointerdown(evt);$('stage').onpointerup(evt);tick();assert.match($('title').textContent,/風扇/);click('return')
 }
 for(let i=0;i<5;i++){
  click($('modes').children[i]);tick(32);assert.equal($('modes').children[i].getAttribute('aria-pressed'),'true')
  if(render&&!$('slideBox').hidden){range('slide',50);assert.equal($('amount').value,'50%')}
 }
 for(let i=0;i<11;i++){
  click($('index').children[i]);assert.equal($('partnum').textContent.slice(0,2),('0'+(i+1)).slice(-2));
  if(!$('extra').hidden){click('extra');if(render&&!$('slideBox').hidden)range('slide',57);click('extra')}
  click('next');click('prev');click('return')
 }
 if(render){
  click('play');assert.equal($('play').getAttribute('aria-label'),'播放');click('play');
  click('in');click('out');click('home');click('orbit');tick(4);click('orbit');click('tour');tick(4);
  for(let i of [0,5.5,9.5,16,22,29.5,34,39,46,53,59,65,75.9])range('seek',i);
  assert.match($('tourname').textContent,/12 \/ 12/);click('back');assert.match($('tourname').textContent,/11 \/ 12/);
  click('forward');click('tour');assert(!$('modes').hidden);
  assert(overlays>0);assert(draws>0)
 }
 assert.equal(errors.length,0);console.log('passed',render?'DOM and state transitions with mock draw calls':'no-WebGL stills', {calls,draws,overlays});
 dom.window.close()
}
exercise(true);exercise(false)
