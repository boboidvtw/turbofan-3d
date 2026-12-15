// Original civil turbofan study. The X axis goes from intake to exhaust.
// Coordinates are for illustration only.
export const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,abs,pow,min,max}=Math;
export const mix=(a,b,t)=>a+(b-a)*t, clamp=t=>min(1,max(t,0)),smooth=t=>(t=clamp(t), t*t*(3-2*t)), ramp=(a,b,t)=>smooth((t-a)/(b-a));
export const cyl=(x,r,a)=>[x,r*cos(a),r*sin(a)];
export const parts=[
 ['進氣唇口與短艙','INLET & NACELLE','圓弧形唇口將空氣引向風扇。短艙內壁與核心機匣之間形成外涵道。',-2.89,6.1,-8.38],
 ['整流錐與風扇','FAN & SPINNER','整流錐引導空氣繞過輪轂。扭轉的寬弦葉片推動大量空氣，並與低壓渦輪同軸轉動。',-3.48,5.12,-3.95],
 ['出口導流葉片','OUTLET GUIDE VANES','固定的導流葉片減少風扇出口氣流的旋轉分量。內側分流環將氣流分到外涵道與核心。',-2.69,4.9,-2.62],
 ['低壓壓縮機','LP COMPRESSOR','低壓轉子帶動動葉，對進入核心的空氣做功。靜葉調整流向，讓氣流進入下一級。',-2.2,2.95,-1.8],
 ['高壓壓縮機','HP COMPRESSOR','高壓軸帶動多級動葉，進一步提高空氣總壓。空氣密度上升，流道截面逐漸縮小。',-.53,3.08,-.65],
 ['環形燃燒室','ANNULAR COMBUSTOR','燃油從環狀排列的噴嘴注入，與壓縮空氣混合燃燒。高溫燃氣從環形出口流向渦輪。',1.235,3.05,.64],
 ['高壓渦輪','HP TURBINE','高溫燃氣經導向葉片進入高壓渦輪，推動轉子。高壓軸將功傳回高壓壓縮機。',2.35,2.67,1.78],
 ['低壓渦輪','LP TURBINE','燃氣繼續膨脹，推動後段較大的渦輪葉片。低壓軸把功傳給風扇與低壓壓縮機。',3.55,3.22,2.86],
 ['排氣噴嘴與尾錐','EXHAUST & PLUG','尾錐與噴嘴形成環形流道，將核心燃氣向後排出。外涵道氣流從短艙後緣分開排出。',5.09,3.32,4.26],
 ['低壓內軸','LOW-PRESSURE SHAFT','低壓軸從高壓軸內部穿過，連接低壓渦輪、低壓壓縮機與風扇。青色標記代表低壓組。',.43,1.38,0],
 ['高壓外軸','HIGH-PRESSURE SHAFT','中空高壓軸套在低壓軸外，連接高壓渦輪與高壓壓縮機。兩軸可各自以不同轉速運轉。',.59,1.45,0]
];
// sRGB base tone, metallicity, roughness
export const finishes={
 nickel:['b4c9d8',.84,.27],silver:['e2e9ec',.81,.2],tin:['8499ad',.83,.26],
 graphite:['334358',.74,.31],rubber:['111b29',.15,.56],carbon:['273343',.56,.34],ice:['e2edef',.28,.22],
 ocean:['145578',.58,.22],stripe:['1cc2cc',.55,.21],rim:['f5ba63',.78,.25],
 rotor:['82b9d9',.8,.27],vane:['a1b6c8',.74,.3],steel:['677a90',.84,.3],blade:['748ca7',.9,.22],
 cobalt:['317899',.75,.25],brass:['cd9156',.8,.32],gold:['f8c585',.78,.26],
 bronze:['a26039',.8,.29],hast:['c8b8a6',.82,.255],inox:['b4b4ad',.75,.34],
 cyan:['22cddd',.49,.24],orange:['ff9b40',.56,.24],white:['fcffff',.06,.32],hole:['100f13',.2,.52],
};
export const materials=Object.keys(finishes);
export const norm=([x,y,z])=>{let l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]},
 cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],
 diff=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

export function build(){
 const data=new Map();let p=0,spin=0,skin=1,detail=0;
 function set(i,s=0,k=0,d=0){p=i;spin=s;skin=k;detail=d}
 function buf(m){let key=[p,spin,skin,m,detail].join('/');if(!data.has(key))data.set(key,{p,spin,skin,m,detail,V:[],I:[]});return data.get(key)}
 function vertex(b,v,n,ao=1){b.V.push(...v,...n,ao)}
 function quad(b,a,c,d,e){b.I.push(a,c,d,a,d,e)}
 // Turn a profile around X. The third value softens a profile vertex. Fourth is ambient occlusion.
 function lathe(m,pts,n=96,start=0,span=TAU,y=0,z=0){
   const b=buf(m),k=pts.length-1;
   let ns=[];for(let j=0;j<k;j++)ns.push(norm([pts[j][1]-pts[j+1][1],pts[j+1][0]-pts[j][0],0]))
   let row;
   for(let j=0;j<k;j++){
    let [x,r,sm,ao=1]=pts[j],[X,R,S,A=1]=pts[j+1];
    let [a,l]=j&&sm?norm(ns[j].map((v,i)=>v+ns[j-1][i])):ns[j],
        [h,g]=S&&j<k-1?norm(ns[j].map((v,i)=>v+ns[j+1][i])):ns[j];
    let first=b.V.length/7,skip=j&&sm;
    if(!skip){row=first;for(let i=0;i<=n;i++){let t=start+i*span/n,c=cos(t),s=sin(t);vertex(b,[x,y+r*c,z+r*s],[a,l*c,l*s],ao)}}
    let last=b.V.length/7;
    for(let i=0;i<=n;i++){let t=start+i*span/n,c=cos(t),s=sin(t);vertex(b,[X,y+R*c,z+R*s],[h,g*c,g*s],A);if(i)quad(b,row+i-1,row+i,last+i,last+i-1)}
    row=last;
   }
 }
 function ring(m,a,b,inner,outer,bevel=.006,n=88){
   let f=min((b-a)*.38,(outer-inner)*.38,bevel);
   lathe(m,f>0?[[a,inner],[a,outer-f],[a+f,outer],[b-f,outer],[b,outer-f],[b,inner],[a,inner]]:[[a,inner],[a,outer],[b,outer],[b,inner],[a,inner]],n)
 }
 function rib(m,x,r,w=.032,h=.03,n=88){ring(m,x-w/2,x+w/2,r-.007,r+h,.005,n)}
 function screws(m,x,r,count,size=.023,d=-1,offset=0){
   for(let j=0;j<count;j++){let t=TAU*j/count+offset;
    let seq=[[x,size],[x+d*size*.53,size],[x+d*size*.67,size*.82],[x+d*size*.67,0]];
    lathe(m,d>0?seq:seq.reverse(),6,t,TAU,r*cos(t),r*sin(t))
   }
 }
 function tube(m,path,r,n=8){
   let b=buf(m),lastN=abs(norm(diff(path[1],path[0]))[0])<.8?[1,0,0]:[0,1,0];
   for(let j=0;j<path.length;j++){
    let axis=norm(diff(path[min(j+1,path.length-1)],path[max(j-1,0)])),a=norm(cross(axis,lastN)),u=norm(cross(a,axis));lastN=u;
    let f=b.V.length/7;
    for(let i=0;i<=n;i++){
     let t=TAU*i/n,nn=u.map((q,k)=>q*cos(t)+a[k]*sin(t));
     vertex(b,path[j].map((q,k)=>q+r*nn[k]),nn);
     if(j>0&&i)quad(b,f+i-n-2,f+i-n-1,f+i,f+i-1)
    }
   }
 }
 function hoop(m,x,r,th=.014){tube(m,Array.from({length:97},(_,i)=>cyl(x,r,TAU*i/96)),th)}
 // Cambered, swept, twisted closed airfoils. Radial stations and chordwise cosine sampling.
 function blades(m,x,ri,ro,count,w,twist,sw=0,lean=0,phase=0,fan=false,thick=.052){
   let nr=fan?22:5,nc=fan?16:6,baseD=detail;
   for(let j=0;j<count;j++){
    const phi=phase+j*TAU/count;
    if(fan)detail=j===0?7:0;
    function pos(v,q,side){
      let rad=mix(ri,ro,v),t=q-.5;
      let chord=w*(fan?(.59+.60*v+.08*sin(PI*v)):(.94+.1*v));
      let axial=fan?(.79-.38*v):1;
      let ax=x+chord*t*axial+sw*(fan?(v*v*1.55-.65*v-.28):(v-.5));
      let bend=twist*(fan?.46+.64*v:.7+.26*v);
      let camber=chord*(.145*(1-4*t*t)*Math.sign(twist)+side*thick*sqrt(max(0,1-4*t*t))*(1-.73*t));
      let angle=phi+lean*(fan?v*v*1.42-.42*v:v)+(chord*t*bend+camber)/rad;
      return cyl(ax,rad,angle);
    }
    for(let side of [-1,1]){
      let intervals=fan?[[0,2,'silver'],[2,nc,m]]:[[0,nc,m]];
      for(let [start,end,mat] of intervals){
       let b=buf(mat),stride=end-start+1;
       for(let ir=0;ir<=nr;ir++)for(let ic=start;ic<=end;ic++){
        let v=ir/nr,q=(1-cos(PI*ic/nc))/2;
        let du=diff(pos(v,min(1,q+.001),side),pos(v,max(0,q-.001),side));
        let dv=diff(pos(v+.001,q,side),pos(v-.001,q,side));
        let nn=norm(cross(du,dv)).map(c=>c*side);
        let f=b.V.length/7;
        let ao=fan?(.62+.38*Math.pow(v,.48))*(.92+.08*cos(q*PI)): .66+.34*sin(PI*(.08+.8*v));
        vertex(b,pos(v,q,side),nn,ao);
        if(ir&&ic>start)side===1?quad(b,f-stride-1,f-stride,f,f-1):quad(b,f-stride-1,f-1,f,f-stride)
       }
      }
    }
    for(let v of [1,0]){
      let b=buf(fan?'nickel':m);
      for(let ic=0;ic<=nc;ic++){
       let q=(1-cos(PI*ic/nc))/2, vtx=pos(v,q,1);
       let nn=norm([0,vtx[1],vtx[2]]).map(x=>v?x:-x);
       let a=b.V.length/7;vertex(b,vtx,nn);vertex(b,pos(v,q,-1),nn);
       if(ic)quad(b,a-2,a,a+1,a-1)
      }
    }
   }
   detail=baseD;
 }
 // Rolled intake lip, acoustic barrel, bypass and modular aft fairing.
 set(0,0,1);
 lathe('silver',[[-4.30,2.00],[-4.52,2.018,1],[-4.665,2.054,1],[-4.742,2.103,1],[-4.776,2.16,1],[-4.773,2.215,1],[-4.74,2.266,1],[-4.656,2.311,1],[-4.50,2.344,1],[-4.305,2.36]],160);
 lathe('ice',[[-4.30,2.36],[-4.07,2.374,1],[-3.68,2.378,1],[-3.24,2.365,1],[-2.95,2.346]],144);
 lathe('ocean',[[-2.94,2.345],[-2.62,2.318,1],[-2.14,2.26,1],[-1.76,2.194,1],[-1.38,2.105,1],[-1.01,2.006]],144);
 lathe('carbon',[[-1.01,2.006],[-.934,1.98],[-.92,1.947],[-1.08,1.94],[-2.52,1.993],[-3.05,2],[-4.3,2]],144);
 for(const [x,r] of [[-4.304,2.36],[-2.945,2.345],[-2.16,2.266],[-1.035,2.014]])rib('graphite',x,r,.015,.002,144);
 lathe('stripe',[[-2.86,2.342],[-2.791,2.336]],144);lathe('rim',[[-2.758,2.332],[-2.735,2.33]],144);
 lathe('nickel',[[-1.081,2.028],[-1.001,2.006],[-.945,1.984]],144);
 for(let j=0;j<8;j++){
   let a=TAU*j/8+.22;tube('steel',[[-4.29,2.36],[-4.07,2.374],[-3.68,2.378],[-3.24,2.365],[-2.96,2.346]].map(k=>cyl(...k,a)),.006,5);
   tube('graphite',[[-2.92,2.345],[-2.62,2.318],[-2.14,2.26],[-1.76,2.194],[-1.38,2.105],[-1.1,2.03]].map(k=>cyl(...k,a)),.008,5);
 }
 for(let i=0;i<9;i++)ring(i%4===0?'tin':'graphite',-4.26+i*.057,-4.249+i*.057,1.996,2.002,0,128);
 for(let i=0;i<48;i++){let a=TAU*i/48;tube('steel',[cyl(-4.282,2,a),cyl(-3.755,2,a)],.004,4)}
 // Spinner, spiral paint and fan disc.
 set(1,1,0);
 function tip(t){return [-4.42+.813*(1-cos(t*PI*.5)),.508*sin(t*PI*.5)]}
 lathe('carbon',Array.from({length:33},(_,i)=>[...tip(i/32),1]),112);
 {let b=buf('white');
 for(let j=0;j<=120;j++){let t=j/120,a=-t*TAU*1.06+.86;
  let k=b.V.length/7;
  for(let side of [-1,1]){
   let [x,r]=tip(.015+t*.92+side*(.034-.022*t));
   let nn=norm([(x+3.607)/.661,r*cos(a)/.258,r*sin(a)/.258]);
   vertex(b,cyl(x-.002,r+.002,a),nn)
  }if(j)quad(b,k-2,k-1,k+1,k)
 }}
 ring('silver',-3.61,-3.577,.15,.51);ring('graphite',-3.577,-3.02,.136,.522);
 ring('tin',-3.555,-3.52,.483,.541);screws('silver',-3.557,.524,30,.011);
 ring('cobalt',-3.078,-3.03,.15,.529);
 blades('blade',-3.325,.512,1.974,18,.684,-1,.349,.128,.025,true,.04);
 // Splitter and stationary bypass guide vanes
 set(2,0,0);
 lathe('nickel',[[-2.457,1.087],[-2.67,1.074,1],[-2.88,1.039,1],[-2.966,1.005,1],[-2.981,.99,1],[-2.945,.978,1],[-2.457,.945]],96);
 ring('graphite',-2.904,-2.45,1.965,1.992,.006,112);
 ring('silver',-2.85,-2.82,1.956,1.994,.006,112);
 blades('vane',-2.695,1.052,1.971,36,.264,.59,.18,-.047,.04,false,.06);
 // Stage casings, split-line flanges, manifold tubes and fasteners.
 function shroud(id,a,b,r1,r2,m){
  set(id,0,1);
  lathe(m,[[a,r1],[a,r1+.052],[a+.03,r1+.065],[b-.03,r2+.065],[b,r2+.052],[b,r2],[a,r1]]);
  for(let j of [0,1]){
   let x=j?b-.03:a+.03,rad=j?r2:r1;
   rib('nickel',x,rad+.029,.055,.103);
   screws('graphite',j?b:a,rad+.098,42,.024,j?1:-1)
  }
  for(let j=1;j<4;j++){let t=j/4;rib(j==2?'steel':'tin',mix(a,b,t),mix(r1,r2,t)+.061,.035,.026)}
  if(id===4||id===7||id===5){
   let t=id===5?.5:.31;
   hoop('brass',mix(a,b,t),mix(r1,r2,t)+.132,.019);
   for(let j=0;j<6;j++){
     let phi=j*PI/3+.19;
     let pts=[[.1,.06,0],[.137,.139,0],[.19,.173,0],[.25,.174,0],[.58,.174,.085],[.78,.174,.085],[.86,.147,.085],[.893,.06,.085]];
     tube(j%2?'tin':'gold',pts.map(([t,h,o])=>cyl(mix(a,b,t),mix(r1,r2,t)+h,phi+o)),.017);
   }
  }
 }
 function compressor(id,a,b,n,r1,r2,R1,R2,spinID){
  let w=(b-a)/n,lp=spinID===1,shaft=lp?.136:.222;
  for(let j=0;j<n;j++){
    let A=a+j*w,B=A+w,x=A+.254*w,rad=mix(r1,r2,(j+.29)/n),R=mix(R1,R2,(j+.29)/n);
    let N=lp?26+2*j:32+2*j;
    set(id,spinID,0,j+10);
    lathe(lp?'cobalt':'steel',[[A+.015,shaft],[A+.015,rad-.151],[x-.05,rad-.086],[A+.003,rad-.065],[A+.003,rad-.013],[A+.026,rad],[B-.012,rad+(r2-r1)*.49/n],[B-.003,rad-.018],[B-.003,rad-.072],[x+.065,rad-.095],[x+.062,shaft],[A+.015,shaft]],72);
    ring(lp?'cyan':'orange',A+.026,A+.054,rad-.015,rad+.008,.003,72);
    ring('graphite',A+.01,B-.01,shaft,shaft+.064,.003,64);
    if(j===0)screws('silver',A+.015,rad-.222,21,.024);
    blades(lp?'rotor':'nickel',x,rad-.008,R-.014,N,.402*w,-.91,-.016,.03,j*.15);
    set(id,0,0,j+10);
    let Rs=mix(R1,R2,(j+.758)/n),rs=mix(r1,r2,(j+.758)/n);
    blades('steel',A+w*.752,rs+.014,Rs+.009,N+4,.38*w,.86,.021,-.04,.07*j);
    set(id,0,1,j+10);ring('graphite',A+w*.52,B-.01,Rs,Rs+.017,.002,72);
  }
  shroud(id,id===3?-2.456:a,b,id===3?1.02:R1+.001,R2+.003,'tin')
 }
 compressor(3,-2.896,-1.57,3,.522,.581,.974,.899,1);
 compressor(4,-1.57,.53,6,.581,.638,.899,.826,2);
 // Annular burner: outer and inner liners, dome, ferrules, fuel manifold.
 set(5,0,0);
 lathe('bronze',[[.53,.635],[.72,.509],[.92,.445,1],[1.41,.443,1],[1.65,.476,1],[1.95,.56],[1.95,.514],[1.65,.426],[.91,.392],[.675,.47],[.53,.591],[.53,.635]]);
 lathe('brass',[[.53,.83],[.73,.898,1],[.89,.982,1],[1.46,.983,1],[1.67,.943,1],[1.95,.877],[1.95,.83],[1.61,.90],[1.43,.934],[.9,.935],[.73,.855],[.53,.796],[.53,.83]]);
 lathe('hast',[[.715,.471],[.745,.893],[.79,.907],[.782,.478],[.715,.471]]);
 for(let j=0;j<6;j++){
   let x=.92+j*.113;rib(j%2?'hast':'gold',x,.981,.027,.022);rib('brass',x,.44,.026,.028);
   for(let k=0;k<44;k++){
    let a=(k+j%2*.5)*TAU/44,r=j===2?.027:.017;
    let b=buf('hole'),start=b.V.length/7;
    for(let i=0;i<=8;i++){let t=i*TAU/8,phi=a+sin(t)*r;
     vertex(b,cyl(x+.052+cos(t)*r,.986,phi),cyl(0,1,phi));
     if(i>1)b.I.push(start,start+i-1,start+i)}
   }
 }
 hoop('gold',.755,1.016,.032);
 for(let j=0;j<18;j++){
   let a=j*TAU/18,y=.704*cos(a),z=.704*sin(a);
   lathe('gold',[[.627,0],[.627,.07],[.695,.096],[.805,.096],[.842,.081],[.842,.059],[.755,.042],[.755,0]],18,0,TAU,y,z);
   lathe('graphite',[[.82,.077],[.859,.068],[.86,.045],[.785,.044]],16,0,TAU,y,z);
   lathe('bronze',[[.775,.032],[.855,.028],[.855,0]],12,0,TAU,y,z);
   tube('brass',[[.75,1.016],[.661,1.02],[.614,.981],[.601,.91],[.6,.768],[.629,.704]].map(v=>cyl(...v,a)),.022);
 }
 shroud(5,.531,1.949,1.056,1.055,'graphite');
 // Turbine stator precedes rotor, annulus opens towards the rear.
 function turbine(id,a,b,n,r1,r2,R1,R2,sp){
  let w=(b-a)/n,hi=sp===2,shaft=hi?.222:.136;
  for(let j=0;j<n;j++){
    let A=a+j*w,B=A+w,x=A+.75*w,rad=mix(r1,r2,(j+.75)/n),R=mix(R1,R2,(j+.75)/n),nc=hi?36:34-2*j;
    set(id,sp,0,j+10);
    lathe(hi?'bronze':'steel',[[A+.008,rad-.06],[A+.008,rad+.003],[B-.019,rad],[B-.006,rad-.019],[B-.006,shaft],[x-.062,shaft],[x-.062,rad-.17],[x-.105,rad-.06],[A+.008,rad-.06]],72);
    ring(hi?'orange':'cyan',B-.044,B-.022,rad-.016,rad+.006,.003,72);
    if(j===n-1)screws('silver',B-.005,rad-.094,24,.02,1);
    blades(hi?'gold':'hast',x,rad-.004,R-.013,nc,.421*w,.91,.012,-.073,.14*j,false,.091);
    set(id,0,0,j+10);
    let Rs=mix(R1,R2,(j+.25)/n);
    blades(hi?'brass':'inox',A+w*.251,rad+.026,Rs+.012,nc+2,.381*w,-.93,-.007,.037,.11*j,false,.074);
    set(id,0,1,j+10);ring('steel',A+.009,A+.49*w,Rs,Rs+.024,.004,72)
  }
  shroud(id,a,b,R1+.006,R2+.007,'steel');
 }
 turbine(6,1.95,2.75,2,.558,.516,.874,.951,2);
 turbine(7,2.75,4.35,4,.516,.471,.951,1.139,1);
 // Exhaust frame, annular nozzle and central plug
 set(8,0,0);
 lathe('inox',[[4.35,.155],[4.35,.474],[4.464,.489,1],[4.84,.494,1],[5.13,.452,1],[5.35,.38,1],[5.74,.201,1],[6.017,.059,1],[6.047,.026],[6.048,.001],[6.00,.0],[4.35,.155]],96);
 rib('graphite',4.79,.492,.026,.006);rib('steel',4.89,.484,.029,.008);
 blades('tin',4.569,.482,1.129,12,.245,.24,.13,.01,0,false,.122);
 set(8,0,1);
 lathe('graphite',[[4.351,1.141],[4.351,1.206],[4.65,1.201,1],[4.964,1.147,1],[5.295,1.052,1],[5.402,1.025],[5.402,1.002],[5.207,1.033],[4.624,1.118],[4.351,1.141]],112);
 rib('nickel',4.386,1.183,.049,.071);rib('steel',4.722,1.183,.036,.025);
 lathe('hast',[[5.295,1.055],[5.393,1.032],[5.41,1.015],[5.41,1.001],[5.289,1.02]],112);
 for(let j=0;j<28;j++){
  let a=TAU*j/28;
  tube('tin',[[4.738,1.192],[4.929,1.155],[5.277,1.057]].map(v=>cyl(...v,a)),.009,6)
 }
 // Independent concentric shafts. Inner shaft remains visible in the section.
 for(let [id,s,a,b,ri,ro,m] of [[9,1,-3.574,4.345,.072,.135,'cyan'],[10,2,-1.57,2.748,.158,.221,'orange']]){
  set(id,s,id===9?2:0);
  ring(m,a,b,ri,ro,.007,60);
  for(let x of [a+.081,b-.081]){
    ring('silver',x-.05,x+.05,ri-.006,ro+.002,.005,64);
    for(let j=0;j<20;j++){let t=TAU*j/20;tube('graphite',[cyl(x-.034,ro+.002,t),cyl(x+.034,ro+.002,t)],.006,5)}
  }
  for(let i=0;i<3;i++){let t=TAU*i/3; tube('white',[cyl(a+.18,ro,t),cyl(b-.18,ro,t)],.006,5)}
  for(let t of [.14,.16,.79,.81]){let x=mix(a,b,t);ring('graphite',x,x+.021,ro-.007,ro+.002,.002,48)}
 }
 return Array.from(data.values()).map(g=>({...g,V:new Float32Array(g.V),I:new Uint32Array(g.I)}))
}
