// 8-second loop. Intersect camera rays with separate artwork planes in card space.
#include <cmath>
#include <vector>
#include <thread>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#ifdef _WIN32
#include <io.h>
#include <fcntl.h>
#endif
using namespace std;
#ifdef ULTRA
constexpr int S=2;
#else
constexpr int S=1;
#endif
constexpr int W=1080*S,H=1512*S,TW=1500*S,TH=2100*S,N=480*S;
constexpr float tau=6.28318531f;
float sat(float x){return clamp(x,0.f,1.f);}
float sq(float x){return x*x;}
float bell(float x){return 1/(1+x*x);}
float ease(float x){x=sat(x);return x*x*(3-2*x);}
struct Color{
 float r,g,b,a;
 Color operator+(Color c)const{return {r+c.r,g+c.g,b+c.b,a+c.a};}
 Color operator*(float f)const{return {r*f,g*f,b*f,a*f};}
};
Color light(float x){return {x*.955f,x*.977f,x,0};}
Color over(Color bg,Color fg){return bg*(1-fg.a)+fg;}
struct Tex{
 vector<unsigned char> data;
 Tex(const char* path):data(TW*TH*4){
  auto f=fopen(path,"rb");if(!f||fread(data.data(),1,data.size(),f)!=data.size())exit(2);
  fclose(f);
 }
 Color get(int k)const{
  auto p=&data[k];float a=p[3]/255.f;return {a*p[0],a*p[1],a*p[2],a};
 }
 Color at(float x,float y)const{
  x=clamp(x*3*S-.5f,0.f,TW-1.01f);y=clamp(y*3*S-.5f,0.f,TH-1.01f);
  int i=int(x),j=int(y),k=(i+j*TW)*4;
  float u=x-i,v=y-j;
  return (get(k)*(1-u)+get(k+4)*u)*(1-v)+(get(k+4*TW)*(1-u)+get(k+4*TW+4)*u)*v;
 }
};
float star(float u,float v,float k){
 float x=u/k,y=v/k;
 return 150*bell(x*x+y*y)+128*(bell(x*6)*bell(y*.33f)+bell(y*6)*bell(x*.32f));
}
float edge(float x,float y){
 float a=abs(x-250)-233,b=abs(y-350)-333;
 return min(max(a,b),0.f)+sqrtf(sq(max(a,0.f))+sq(max(b,0.f)))-17;
}
int main(){
#ifdef _WIN32
 _setmode(_fileno(stdout),_O_BINARY);
#endif
 Tex back("back.rgba"),metal("metal.rgba"),person("front.rgba"),plate("plate.rgba"),frame("frame.rgba");
 vector<unsigned char> rgb(W*H*3);
 int workers=clamp(int(thread::hardware_concurrency()),2,16);
 for(int n=0;n<N;n++){
  float t=n/float(N),p=t*tau;
  float motion=ease(t/.09f)*ease((.91f-t)/.16f);
  float yaw=motion*.282f*sinf(p+.22f),pitch=motion*.115f*cosf(p*1.56f+.5f);
  float ca=cosf(yaw),sa=sinf(yaw),cb=cosf(pitch),sb=sinf(pitch);
  float dist=1170,scale=(W/500.f)*(.928f-.058f*motion+.028f*sq(sinf(p)));
  float sweep=-220+940*ease((t-.018f)/.45f);
  float ret=750-975*ease((t-.46f)/.415f);
  float phase=sinf(p-.45f);
  float rim=100+270*phase;
  float spark=bell((t-.205f)*38)+.8f*bell((t-.747f)*48);
  float pulse=bell((t-.33f)*38);
  auto draw=[&](int lo,int hi){
   for(int j=lo;j<hi;j++){
    float Y=(j+.5f-H*.5f)/scale;
    for(int i=0;i<W;i++){
     float X=(i+.5f-W*.5f)/scale;
     // Camera at z=dist. Columns of Ry(yaw) Rx(pitch) form the local basis.
     float den=dist*ca*cb-X*sa*cb+Y*sb;
     float k=dist*ca*cb/den;
     float du=(X*ca+dist*sa)/den,dv=(X*sa*sb+Y*cb-dist*ca*sb)/den;
     float u=250+k*X*ca-(1-k)*dist*sa;
     float v=350+k*(X*sa*sb+Y*cb)+(1-k)*dist*ca*sb;
     float e=edge(u,v),bias=Y*.21f+X;
     Color base=light(2.4f+12*bell((bias-rim)/86)+8*bell((Y+275)/90));
     if(e>0 && edge(u+du*6,v+dv*6)<0)base=light(29+52*bell((v-rim)/60));
     if(e<.6f){
      Color c=back.at(u+du*24,v+dv*24);
      float streak=u+v*.32f;
      c=c+light(15*bell((streak-sweep)/26)*sat((480-v)/180));
      if(v<410){
       auto m=metal.at(u+du*6,v+dv*6);
       float d=u+.35f*v-sweep,d2=u+.25f*v-ret;
       float shine=145*bell(d/5)+65*bell(d/25)+65*bell((d+34)/3)+103*bell(d2/10)+34*bell((d2-41)/4);
       c=over(c,m+light(m.a*shine));
       float a=person.at(u-du*22+8,v-dv*22-6).a;
       c=c*(1-.35f*a);
       c=c+light(star(u+du*6-100,v+dv*6-99,spark*5+.02f)*spark+
                 star(u+du*6-71.5f,v+dv*6-289.7f,pulse*3+.02f)*pulse);
      }
      auto f=frame.at(u,v);
      float glint=bell((u+v*.54f-sweep)/17)+bell((u+v*.47f-ret)/8);
      c=over(c,f+light(f.a*glint*137));
      if(v<490 && u<496){
       auto body=person.at(u-du*22,v-dv*22);
       float silk=bell((u-.22f*v-sweep+22)/30)*ease((v-225)/50)*ease((390-v)/70);
       c=over(c,body+light(body.a*silk*22));
      }
      auto label=plate.at(u,v);
      if(u>=136 && u<396 && v>486 && v<592){
       int row=int((v-486)/22.5f);
       float front=137+274*ease((t-.046f-row*.022f)/.175f);
       float mix=ease(t/.04f)*(1-ease((t-.32f)/.05f));
       float bright=1-.83f*mix*ease((u-front)/3);
       label.r*=bright;label.g*=bright;label.b*=bright;
       label=label+light(mix*label.a*bell((u-front)/5)*103);
      }
      if(v>396&&v<425) label=label+light(65*label.a*bell((u-sweep+83)/26));
      c=over(c,label);
      float coverage=sat(.5f-e*scale);
      base=base*(1-coverage)+c*coverage;
     }
     auto dst=&rgb[(j*W+i)*3];
     dst[0]=clamp(base.r+.5f,0.f,255.f);dst[1]=clamp(base.g+.5f,0.f,255.f);dst[2]=clamp(base.b+.5f,0.f,255.f);
    }
   }
  };
  vector<thread> pool;
  for(int w=0;w<workers;w++)pool.emplace_back(draw,H*w/workers,H*(w+1)/workers);
  for(auto& th:pool)th.join();
  if(fwrite(rgb.data(),1,rgb.size(),stdout)!=rgb.size())return 1;
 }
}
