#include <cstdio>
#include <vector>
#include <cmath>
#include <chrono>
#include <thread>
#include <atomic>
#include <algorithm>
#include <memory>
#include <cstring>
#include <string>
using namespace std;
using Clock=chrono::steady_clock;
const int L=384;
const float OFF=-99999;
int W,H,SS;
template<class T> T limit(T x,T a,T b){return x<a?a:x>b?b:x;}
float s01(float x){return limit(x,0.f,1.f);}
float sq(float x){return x*x;}
struct V{
 float x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return{x*k,y*k,z*k};}
 V& operator+=(V b){x+=b.x;y+=b.y;z+=b.z;return *this;}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
};
struct RGB{unsigned char r,g,b;};
inline unsigned char toByte(float v){return (unsigned char)limit(int(v+.5f),0,255);}
inline RGB rgb(V c){return {toByte(c.x),toByte(c.y),toByte(c.z)};}
inline V vec(RGB p){return{float(p.r),float(p.g),float(p.b)};}
struct Material{float data[5];};
struct Vertex{V p,n;float ao;};
struct Tri{int a,b,c;};
struct Group{int part,spin,skin,m,detail,nv,nt;vector<Vertex>v;vector<Tri>t;vector<float>rad;};
struct Pose{V t;float a,cut,vis;};
struct Camera{V right,up,eye,c;float h,ox,oy,flow,fire,time,fade;};
struct Line{float x,y,X,Y,w,r,g,b,op,add;};
struct Decal{float id,x,y,r,g,b,op;};
struct Frame{Camera c;vector<Pose>poses;vector<Line>lines;vector<Decal>decals;};
vector<Group>groups;
vector<Frame>frames;
vector<V>bg;
struct Mask{int w,h;vector<unsigned char>a;};
vector<Mask>masks;
vector<unsigned char>studio;
template<typename T> void readn(FILE*f,T*d,int n=1){if(n&&fread(d,sizeof(T),n,f)!=(size_t)n){fprintf(stderr,"Bad file\n");exit(1);}}
int num(FILE*f){int n;readn(f,&n);return n;}
template<class T>void arr(FILE*f,vector<T>&v,int n){v.resize(n);readn(f,v.data(),n);}
void load(const char*filename){
 FILE*f=fopen("engine.dat","rb");int nm=num(f);vector<Material>m;arr(f,m,nm);
 groups.resize(num(f));
 for(auto &g:groups){
  g.part=num(f);g.spin=num(f);g.skin=num(f);g.m=num(f);g.detail=num(f);g.nv=num(f);g.nt=num(f);
  arr(f,g.v,g.nv);arr(f,g.t,g.nt);g.rad.resize(g.nv);
  for(int k=0;k<g.nv;k++){V p=g.v[k].p;g.rad[k]=sqrtf(p.y*p.y+p.z*p.z);}
 }
 fclose(f);f=fopen("studio.dat","rb");arr(f,studio,nm*L*L*4);fclose(f);
 f=fopen(filename,"rb");frames.resize(num(f));
 for(auto &s:frames){readn(f,&s.c);arr(f,s.poses,groups.size());arr(f,s.lines,num(f));arr(f,s.decals,num(f));}fclose(f);
 if((f=fopen("type.dat","rb"))){masks.resize(num(f));for(auto &s:masks){s.w=num(f);s.h=num(f);arr(f,s.a,s.w*s.h);}fclose(f);}
}
void back(){
 bg.resize(W*H);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   float u=(x+.5f)/W,v=(y+.5f)/H,rad=expf(-3.1f*sq(u-.46f)-4.8f*sq(v-.44f));
   float sky=expf(-4.f*sq(u-.36f)-7*sq(v-.04f));
   float floor=expf(-3.f*sq((u-.49f)*2.15f)-sq((v-.799f)*18));
   float noise=(float(rand())/float(RAND_MAX)-.5f)*1.95f;
   float dx=fabsf(remainderf(u*1920,96)),dy=fabsf(remainderf(v*1080-540,96));
   float grid=(dx<.54f||dy<.54f?1.9f:0)+(dx<1.2f&&dy<1.2f?4.f:0);
   bg[y*W+x]=V{5,11,19}+V{14,22,32}*rad+V{7,12,16}*sky+V{1,1,1}*(noise+grid)-V{10,14,19}*floor;
 }
}
struct Screen{float x,y,z,nx,ny,nz,ao,cut;};
struct Pixel{float z;RGB c;unsigned char dark;};
struct Render{
 int w,h;vector<Pixel>pix;vector<Screen>vertices;vector<V>out;
 vector<RGB>image;
 Render():w(W*SS),h(H*SS),pix(w*h),out(W*H),image(W*H){}
 template<bool clipped>inline void tri(const Screen&A,const Screen&B,const Screen&C,const unsigned char*mat){
   float x0=A.x,y0=A.y,dx1=B.x-x0,dy1=B.y-y0,dx2=C.x-x0,dy2=C.y-y0,det=dx1*dy2-dy1*dx2;
   if(fabsf(det)<.0001f)return;
   int a=max(0,int(ceilf(min(x0,min(B.x,C.x))))),b=min(w-1,int(floorf(max(x0,max(B.x,C.x)))));if(b<a)return;
   int q=max(0,int(ceilf(min(y0,min(B.y,C.y))))),end=min(h-1,int(floorf(max(y0,max(B.y,C.y)))));if(end<q)return;
   float k=1.f/det,px=dy2*k,py=-dx2*k,sx=-dy1*k,sy=dx1*k;
   float dz1=B.z-A.z,dz2=C.z-A.z;
   for(int y=q;y<=end;y++){
    float m=py*(y-y0),n=sy*(y-y0);Pixel*row=pix.data()+w*y;
    for(int x=a;x<=b;x++){
     float u=(x-x0)*px+m,v=(x-x0)*sx+n;
     if(u<-.000018f||v<-.000018f||u+v>1.000018f)continue;
     float z=A.z+u*dz1+v*dz2;auto&p=row[x];if(z<=p.z)continue;
     float t=1-u-v;
     if(clipped&&A.cut*t+B.cut*u+C.cut*v>0)continue;
     float nx=t*A.nx+u*B.nx+v*C.nx,ny=t*A.ny+u*B.ny+v*C.ny,nz=t*A.nz+u*B.nz+v*C.nz;
     float len=nx*nx+ny*ny+nz*nz;
     float f=(nz<0?-.5f*L:.5f*L)/sqrtf(max(.0001f,len));
     int ix=limit(int(nx*f+.5f*L),0,L-1),iy=limit(int(ny*f+.5f*L),0,L-1);
     auto*c=mat+4*(iy*L+ix);
     float ao=t*A.ao+u*B.ao+v*C.ao;
     p={z,{toByte(c[0]*ao),toByte(c[1]*ao),toByte(c[2]*ao)},0};
    }
   }
 }
 void model(Frame const&s){
   auto cam=s.c;float scale=h/cam.h,dx=cam.ox*w-.5f,dy=cam.oy*h-.5f;
   for(int i=0;i<groups.size();i++){
    auto &g=groups[i];auto o=s.poses[i];if(!o.vis)continue;
    auto *mat=studio.data()+4*L*L*g.m;
    float c=cosf(o.a),k=sinf(o.a);
    V offset=o.t-cam.c;
    vertices.resize(g.nv);Screen*vv=vertices.data();
    auto turn=[&](V v)->V{return {v.x,c*v.y-k*v.z,k*v.y+c*v.z};};
    for(int j=0;j<g.nv;j++){
     auto&v=g.v[j];V p=turn(v.p),n=turn(v.n);float cut=p.z-g.rad[j]*o.cut;p+=offset;
     vv[j]={dx+scale*p.dot(cam.right),dy-scale*p.dot(cam.up),scale*p.dot(cam.eye),n.dot(cam.right),n.dot(cam.up),n.dot(cam.eye),v.ao,cut};
    }
    for(const auto&t:g.t){
      const Screen &a=vv[t.a],&b=vv[t.b],&c=vv[t.c];
      if(a.cut>0&&b.cut>0&&c.cut>0)continue;
      if(a.cut>0||b.cut>0||c.cut>0)tri<true>(a,b,c,mat);
      else tri<false>(a,b,c,mat);
    }
   }
 }
 void resolve(const Camera&cam){
   struct Sample {int offset;float r;};
   Sample pat[14];float scale=float(h)/cam.h;
   for(int i=0;i<14;i++){
     float t=2.39996323f*i+.48f;float radius=(.002f+.077f*sq((i+.52f)/14))*scale+SS;
     int dx=roundf(cosf(t)*radius),dy=roundf(sinf(t)*radius);pat[i]={dy*w+dx,radius};
   }
   float ss=1.f/(SS*SS);
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    int j=y*W+x,idx=(y*w+x)*SS;
    auto *top=&pix[idx];if(SS==2&&pix[idx+1].z>top->z)top=&pix[idx+1];
    if(SS==2&&pix[idx+w].z>top->z)top=&pix[idx+w];
    if(SS==2&&pix[idx+w+1].z>top->z)top=&pix[idx+w+1];
    if(top->z==OFF){out[j]=bg[j];continue;}
    float occlusion=0,far=.182f*scale;
    for(auto e:pat){
     int ix=int(top-pix.data())+e.offset;if((unsigned)ix>=pix.size())continue;
     float dz=pix[ix].z-top->z;
     float slope=s01((fabsf(dz)-.13f*e.r)/(.92f*e.r));
     float atten=s01(1-fabsf(dz)/far);
     occlusion+=(dz>0?1.f:-.77f)*slope*atten;
    }
    float ao=1.f-.66f*s01((occlusion-.58f)*.151f);
    V acc={0,0,0};
    for(int k=0;k<SS;k++)for(int l=0;l<SS;l++){
      auto &p=pix[idx+k*w+l]; if(p.z==OFF)acc+=bg[j];else acc+=vec(p.c)*ao;
    }
    out[j]=acc*ss;
   }
 }
 void line(const Line&l){
   float sc=W/1920.f,x=l.x*sc-.5f,y=l.y*sc-.5f,dx=(l.X-l.x)*sc,dy=(l.Y-l.y)*sc,rr=l.w*sc*.5f;
   float inv=1.f/max(1.e-8f,dx*dx+dy*dy);
   int x0=max(0,int(x+min(0.f,dx)-rr-1)),y0=max(0,int(y+min(0.f,dy)-rr-1));
   int x1=min(W-1,int(x+max(0.f,dx)+rr+1)),y1=min(H-1,int(y+max(0.f,dy)+rr+1));
   V c={l.r,l.g,l.b};
   for(int i=y0;i<=y1;i++)for(int j=x0;j<=x1;j++){
    float a=j-x,b=i-y,f=s01((a*dx+b*dy)*inv);float d=sqrtf(sq(a-dx*f)+sq(b-dy*f));
    float alpha=l.op*(l.add>1.5f?sq(s01(1-d/rr)):s01(.5f+rr-d));
    V&v=out[i*W+j];if(l.add>.5f)v+=c*alpha;else v=v+(c-v)*alpha;
   }
 }
 void decal(const Decal&q){
   auto&m=masks.at((int)q.id);float sc=W/1920.f;
   int X=roundf(q.x*sc),Y=roundf(q.y*sc);
   V c={q.r,q.g,q.b};float intensity=q.op/255;
   for(int i=max(0,-Y);i<min(H-Y,int(m.h*sc));i++){
    int a=int(i/sc)*m.w;
    for(int j=max(0,-X);j<min(W-X,int(m.w*sc));j++){
     int k=m.a[a+int(j/sc)];if(k==0)continue;
     V&v=out[(Y+i)*W+X+j];v=v+(c-v)*(k*intensity);
    }
   }
 }
 void render(Frame const&s){
   fill(pix.begin(),pix.end(),Pixel{OFF,{0,0,0},0});
   model(s);resolve(s.c);
   for(auto&e:s.lines)line(e);
   for(auto&e:s.decals)decal(e);
   for(int i=0;i<W*H;i++)image[i]=rgb(out[i]*s.c.fade);
 }
};
int main(int argc,char**argv){
 if(argc<6)return 1;
 W=atoi(argv[1]);H=W*9/16;SS=atoi(argv[2]);int N=atoi(argv[3]);
 load(argv[4]);back();string dest=argv[5];
 int first=argc>6?atoi(argv[6]):0,last=argc>7?min(atoi(argv[7]),(int)frames.size()):frames.size();
 auto start=Clock::now();
 int unit=W*H*3;atomic<int>next(first),writeIndex(first);vector<thread> pool;
 for(int t=0;t<N;t++)pool.emplace_back([&](){
   Render r;
   while(1){
    int i=next++;if(i>=last)break;
    r.render(frames[i]);
    if(dest=="-"){
     while(writeIndex.load()!=i)this_thread::sleep_for(chrono::microseconds(200));
     if(fwrite(r.image.data(),1,unit,stdout)!=unit)exit(2);
     writeIndex++;
    }else if(dest!="null"){
     char file[256];snprintf(file,256,"%s%04d.ppm",dest.c_str(),i);
     FILE*f=fopen(file,"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);fwrite(r.image.data(),1,unit,f);fclose(f);
    }
    if((i-first)%60==59)fprintf(stderr,"%d/%d, %.1f s\n",i+1,last,chrono::duration<double>(Clock::now()-start).count());
   }
 });
 for(auto&t:pool)t.join();
 double dur=chrono::duration<double>(Clock::now()-start).count();fprintf(stderr,"%d frames %.2fs %.2ffps\n",last-first,dur,(last-first)/dur);
}
