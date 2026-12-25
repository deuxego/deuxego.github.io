precision highp float;
attribute vec3 position;
// Stored shapes: a place, and in w how bright the grain is at night.
attribute vec4 aFrom;
attribute vec4 aTo;
attribute vec4 aSeed;
// Kind 0 is the folded body, 1 is the sea, 2 is a stored shape, 3 is loose grains before they gather.
uniform float uFrom, uTo, uMix;
uniform float uTime, uSize, uAspect, uFocal, uNight;
uniform vec2 uPointer, uPush;
uniform vec3 uShift;
uniform float uScale;
uniform mat3 uTurn;
varying float vAlpha;

vec3 mod289(vec3 x){return x-floor(x/289.)*289.;}
vec4 mod289(vec4 x){return x-floor(x/289.)*289.;}
vec4 permute(vec4 x){return mod289((x*34.+1.)*x);}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  vec3 i=floor(v+dot(v,C.yyy)), x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz), l=1.-g;
  vec3 i1=min(g,l.zxy), i2=max(g,l.zxy);
  vec3 x1=x0-i1+C.xxx, x2=x0-i2+C.yyy, x3=x0-.5;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  vec4 j=p-49.*floor(p/49.);
  vec4 x_=floor(j/7.), y_=floor(j-7.*x_);
  vec4 x=(x_*2.+.5)/7.-1., y=(y_*2.+.5)/7.-1., h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy), b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1., s1=floor(b1)*2.+1., sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy, a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 g0=vec3(a0.xy,h.x), g1=vec3(a0.zw,h.y), g2=vec3(a1.xy,h.z), g3=vec3(a1.zw,h.w);
  vec4 norm=1.79284291400159-.85373472095314*vec4(dot(g0,g0),dot(g1,g1),dot(g2,g2),dot(g3,g3));
  g0*=norm.x; g1*=norm.y; g2*=norm.z; g3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m*=m;
  return 42.*dot(m*m,vec4(dot(g0,x0),dot(g1,x1),dot(g2,x2),dot(g3,x3)));
}

// The living body: a sphere folded by slow noise.
vec3 fold(vec3 d){
  float t=uTime*.075;
  float a=snoise(d*.85+vec3(t,0.,-t*.6));
  float b=snoise(d*1.9+vec3(-t*.7,a*.9,t));
  return d*(1.42+a*.62+b*.2);
}
vec4 body(){
  vec3 d=position;
  vec3 up=abs(d.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.);
  vec3 u=normalize(cross(up,d)), v=cross(d,u);
  vec3 p=fold(d), pu=fold(normalize(d+u*.03)), pv=fold(normalize(d+v*.03));
  vec3 n=normalize(cross(pu-p,pv-p));
  n*=sign(dot(n,d));
  vec3 view=normalize(vec3(0.,0.,9.)-p);
  float light=dot(n,normalize(vec3(-.55,.75,.5)))*.5+.5;
  float rim=1.-abs(dot(n,view));
  float shade=pow(1.-light,1.7)*1.5+pow(rim,2.8)*.8;
  // By day the grains are ink in the shadows. By night they are light on the lit side.
  shade=mix(shade,pow(light,2.6)*.95+pow(rim,2.4)*.9*light,uNight);
  shade*=smoothstep(-.12,.12,dot(n,view));
  return vec4(p,step(aSeed.x,shade));
}
// A quiet sea of grains for the last page.
vec4 sea(){
  vec2 q=vec2((aSeed.x-.5)*15.,-pow(aSeed.y,.72)*12.+3.4);
  float w=snoise(vec3(q*.32,uTime*.09))*.42+snoise(vec3(q*vec2(.9,.6),uTime*.13))*.1;
  float show=step(aSeed.z,.32+smoothstep(-.1,-.5,w)*.75);
  show*=step(aSeed.w,1.-smoothstep(-3.5,1.2,q.y)*.93);
  return vec4(q.x,w-1.15,q.y,show);
}
vec4 form(float kind,vec4 stored){
  if(kind<.5) return body();
  if(kind<1.5) return sea();
  return vec4(stored.xyz,1.);
}
// At night light adds up, so crowded forms need dimmer grains than loose ones.
float lamp(float kind,vec4 stored){
  return kind>1.5?stored.w:(kind<.5?.95:.8)*(.35+1.3*aSeed.z*aSeed.z);
}
void main(){
  // Grains leave one after another, never all together.
  float t=clamp(uMix*1.7-aSeed.w*.7,0.,1.);
  t=t*t*(3.-2.*t);
  vec4 a=t<1.&&uFrom<2.5?form(uFrom,aFrom):vec4(0.);
  vec4 b=t>0.||uFrom>2.5?form(uTo,aTo):a;
  // Loose grains wait around their own places, so the picture can be read before it is sharp.
  if(uFrom>2.5) a=vec4(b.xyz+(aSeed.xyz-.5)*(.25+aSeed.w)*1.5,b.w*step(aSeed.y,.7));
  if(t>=1.) a=b;
  vec4 p=mix(a,b,t);
  float travel=t*(1.-t)*4.;
  if(travel>.001){
    vec3 s=p.xyz*.55+vec3(aSeed.xy*.35,uTime*.06);
    p.xyz+=travel*.62*vec3(snoise(s),snoise(s+17.3),snoise(s-31.7))*(.35+aSeed.z);
  }
  p.xyz*=uScale;
  // The camera sits 9 units back.
  vec3 view=uTurn*p.xyz+uShift+vec3(0.,0.,-9.);
  gl_Position=vec4(view.x*uFocal/uAspect,view.y*uFocal,-view.z-.2,-view.z);
  vec2 ndc=gl_Position.xy/gl_Position.w;
  vec2 away=(ndc-uPointer)*vec2(uAspect,1.);
  float near=exp(-dot(away,away)*26.);
  float force=length(uPush);
  vec2 kick=(normalize(away+1e-4)*force*.55+uPush*vec2(uAspect,1.)*.8)*near*(.3+aSeed.z);
  gl_Position.xy+=kick/vec2(uAspect,1.)*gl_Position.w;
  gl_PointSize=uSize*(.75+aSeed.y*.6);
  vAlpha=p.w*mix(.82,mix(lamp(uFrom,aFrom),lamp(uTo,aTo),t),uNight);
  if(vAlpha<.02) gl_Position=vec4(2.,2.,2.,1.);
}
