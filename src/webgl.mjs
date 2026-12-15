import {build,materials,cos,sin} from './engine.mjs'
import {makeStudio} from './light.mjs'
import {camera,transform} from './scenes.mjs'
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float occlusion;
uniform vec3 rightV,upV,eyeV,center,offset;
uniform vec4 scaleBias;
uniform vec3 motion;
out vec3 nrm;
out float ao;
out float distToCut;
vec3 turn(vec3 v){
 return vec3(v.x,motion.x*v.y-motion.y*v.z,motion.y*v.y+motion.x*v.z);
}
vec3 view(vec3 p){return vec3(dot(rightV,p),dot(upV,p),dot(eyeV,p));}
void main(){
 vec3 p=turn(position);
 distToCut=p.z-motion.z*length(p.yz);
 vec3 vp=view(p+offset-center);
 gl_Position=vec4(vp.xy*scaleBias.xy+scaleBias.zw,-vp.z/40.0,1.);
 nrm=view(turn(normal));ao=occlusion;
}`;
const frag=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 nrm;
in float ao;
in float distToCut;
uniform vec2 id;
uniform sampler2DArray env;
out vec4 color;
void main(){
 if(distToCut>0.00001)discard;
 if(id.y>0.){color=vec4(id.y,0.,0.,1.);return;}
 vec3 n=normalize(nrm);
 if(n.z<0.)n=-n;
 vec3 tex=texture(env,vec3(n.xy*.5+.5,id.x)).rgb;
 color=vec4(tex*ao,1.);
}`;
export function init(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 2');
 const prog=gl.createProgram();
 function add(type,text){let obj=gl.createShader(type);gl.shaderSource(obj,text);gl.compileShader(obj);
  if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
  gl.attachShader(prog,obj);gl.deleteShader(obj)}
 add(gl.VERTEX_SHADER,vert);add(gl.FRAGMENT_SHADER,frag);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const locations={};for(let k of ['rightV','upV','eyeV','center','offset','scaleBias','motion','id','env'])locations[k]=gl.getUniformLocation(prog,k)
 let texture=gl.createTexture(),target=gl.TEXTURE_2D_ARRAY,size=192;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(target,texture);
 gl.texImage3D(target,0,gl.RGBA8,size,size,materials.length,0,gl.RGBA,gl.UNSIGNED_BYTE,makeStudio(size));
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.uniform1i(locations.env,0);
 gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
 const groups=build().map(({V,I,...g})=>{
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);
  let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,12*i)}
  let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
  return {...g,mat:materials.indexOf(g.m),len:I.length,vao}
 })
 if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL setup');
 function render(s,pick=false){
   const [a,b,c]=camera(s);let ratio=canvas.width/canvas.height;
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform3fv(locations.rightV,a);gl.uniform3fv(locations.upV,b);gl.uniform3fv(locations.eyeV,c);gl.uniform3fv(locations.center,s.center);
   gl.uniform4f(locations.scaleBias,2/(ratio*s.h),2/s.h,2*s.ox-1,1-2*s.oy);
   for(let g of groups){
    let tx=transform(g,s);if(!tx)continue;
    gl.uniform3f(locations.offset,tx[0],tx[1],tx[2]);gl.uniform3f(locations.motion,cos(tx[3]),sin(tx[3]),tx[4]);
    gl.uniform2f(locations.id,g.mat,pick?(g.p+1)/255:0);gl.bindVertexArray(g.vao);
    gl.drawElements(gl.TRIANGLES,g.len,gl.UNSIGNED_INT,0)
   }
   gl.bindVertexArray(null)
 }
 function pick(s,x,y){
  let res=new Uint8Array(4);render(s,true);
  gl.readPixels(Math.floor(x*canvas.width),Math.floor((1-y)*canvas.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,res);
  render(s);return res[0]-1
 }
 return {render,pick}
}
