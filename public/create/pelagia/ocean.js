import * as T from 'three';

// Colours in the shaders are authored directly in display space. Geometry is in bell radii.
const common = `
uniform float t, pulse, farMix, seed, portrait;
varying vec2 v;
varying vec3 p;
varying float id;
float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
float hash(vec2 a){
  vec3 x=fract(a.xyx*vec3(.1031,.1030,.0973));
  x+=dot(x,x.yzx+33.33);
  return fract((x.x+x.y)*x.z);
}
float noise2(vec2 x){
  vec2 a=floor(x),b=fract(x);
  b=b*b*(3.-2.*b);
  return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
float fb(vec2 x){
  return noise2(x)*.52+noise2(x*2.1+5.)*.26+noise2(x*4.25)*.14+noise2(x*8.6)*.08;
}
float wave(float d){return bell((pulse-d)*4.);}
vec3 water(vec3 col){
  return mix(col,vec3(.09,.505,.72)*(.5+dot(col,vec3(.23,.5,.22))*.9),farMix);
}
`;
const oceanVS=`
varying vec2 xy;
void main(){
  xy=position.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const oceanFS=common+`
varying vec2 xy;
void main(){
  vec2 q=xy*(2.64+portrait*.34);
  float depth=max(.08,.72-q.y);
  float u=(q.x-.27)/(1.5+depth);
  float drift=.023*sin(t*.23+u*9.);
  float ray=fb(vec2(24.*u+drift*4.,t*.06+depth*.24));
  float wisps=fb(vec2(u*95.+drift*10.,-t*.1+depth*.4));
  float beam=pow(ray*.77+wisps*.23,3.3);
  float cone=exp(-2.4*abs(u)-2.5*depth);
  float ocean=fb(q*vec2(6.,3.)+vec2(t*.025,t*.016));
  vec3 c=mix(vec3(.009,.037,.103),vec3(.012,.155,.265),smoothstep(-.62,.52,q.y)*(.3+ocean));
  c+=vec3(.0,.32,.42)*cone*(1.+7.6*beam);
  c+=vec3(.015,.48,.63)*beam*exp(-1.45*depth);
  c+=vec3(.01,.09,.22)*bell((q.y+.02)*3.)*bell((q.x+.28)*4.);
  c+=vec3(.013,.025,.06)*ocean;
  float caustic=fb(q*vec2(17.,50.)+vec2(2.*ocean,.1*t));
  float shoal=fb(q*vec2(7.,13.)+vec2(.15*t,.09*t));
  c+=vec3(.065,.48,.63)*pow(caustic,3.)*(.27+smoothstep(.0,.61,q.y)+.44*portrait);
  c+=vec3(.017,.47,.63)*pow(shoal,3.7)*(.6+.4*sin(q.x*9.+t*.2));
  if(portrait>.001){
    c*=1.-portrait*.41;
    float light=fb(vec2(u*78.+drift*8.,depth+t*.11));
    float glint=fb(q*vec2(48.,24.)+caustic*.22+vec2(.05*t,.04*t));
    c+=vec3(.026,.55,.72)*portrait*(2.7*pow(light,3.0)*exp(-depth*1.45)+pow(glint,3.7)*1.37);
    float lit=1.-smoothstep(-.15,.22,q.x-q.y*.16);
    c*=1.-portrait*(.55*lit+.035);
    c+=vec3(.008,.43,.55)*portrait*(1.-lit)*(.29+smoothstep(-.29,.56,q.y));
  }
  c*=.69+.31*exp(-dot(q,q)*2.);
  c+=(hash(floor(xy*13500.))-.5)*.013;
  gl_FragColor=vec4(c,1.);
}`;

// Delayed contraction along the margin, with sixteen flexible lobes.
const mantle=`
vec3 dome(float a,float s){
  float h=s*1.70;
  float beat=t*1.47-s*1.14;
  float flex=.054*sin(beat)+.022*sin(2.*beat+.5)-.095*wave(.25*s);
  float lobe=sin(16.*a+.6*sin(a*4.+t*.36));
  float fold=sin(32.*a+.55*cos(8.*a+t*.4)+s*1.7);
  float edge=pow(s,7.);
  float r=sin(h)*( .984+flex*s*s+.021*sin(a*8.+s*1.9)*s+.014*sin(3.*a+t*.5)*s);
  r+=edge*(.022*lobe+.018*fold+.006*sin(64.*a+s*4.));
  float y=(cos(h)*.82+.106)*(1.-.68*flex)+.034*sin(3.*a+t*.6)*s;
  y+=edge*(.039*lobe+.028*fold+.008*sin(63.*a+2.*t))+.047*cos(8.*a+s)*s*s;
  return vec3(r*cos(a),y,r*sin(a));
}
`;
const capVS=common+mantle+`
varying vec3 n;
void main(){
  v=position.xy; id=0.;
  float a=v.x*6.2831853, s=max(.0001,v.y);
  vec3 center=dome(a,s);
  vec3 N=normalize(cross(dome(a+.002,s)-dome(a-.002,s),dome(a,s+.001)-dome(a,s-.001)));
  n=normalMatrix*N;
  p=(modelViewMatrix*vec4(center,1.)).xyz;
  gl_Position=projectionMatrix*vec4(p,1.);
}`;
const capFS=common+`
varying vec3 n;
uniform float back;
float speck(vec2 q,float size) {
  vec2 cell=floor(q);
  float d=length(fract(q)-.2-.6*vec2(hash(cell+12.),hash(cell)));
  return (1.-smoothstep(size*.48,size*1.35,d)) * pow(hash(cell+1.),3.6);
}
void main(){
  float a=v.x*6.2831853, s=v.y;
  vec3 N=normalize(n), V=normalize(-p);
  vec2 radial=vec2(cos(a),sin(a))*s;
  float cloud=fb(radial*8.5+7.31);
  float cells=fb(radial*39.+3.8);
  float fine=noise2(radial*420.+8.18);
  float rim=clamp(1.-abs(dot(N,V)),0.,1.);
  float edge=pow(max(rim,0.),3.);
  float f=a*8.+.22*sin(s*5.+a*4.)+.095*sin(s*12.+a*9.)+.23*(cells-.5);
  float stripe=sq(.46+.51*cos(f));
  float canal=bell(sin(f)*15.)+.38*bell(sin(f*2.)*16.);
  float lace=bell(sin(4.*f+.8*sin(s*14.+a*32.))*6.);
  float folds=sin(16.*f+s*5.+cloud*5.);
  float pattern=(.35*stripe+.33*canal+.11*lace+.045*folds)*smoothstep(.03,.55,s);
  float freckles= speck(radial*28.,.19)+.41*speck(radial*55.,.18)+.29*speck(radial*90.,.18);
  float fringe=smoothstep(.78,1.,s);
  float band=bell(64.*(s-.968-.005*sin(32.*a)))+.65*bell(160.*(s-.927));
  float gold=(1.-smoothstep(.23,.85,s))*.75+.46*stripe+.17*cloud;
  vec3 core=mix(vec3(.36,.063,.32),vec3(1.,.26,.06),clamp(gold,0.,1.));
  core+=vec3(.38,.25,.135)*(cloud-.32)*1.4+vec3(.23,.17,.12)*(cells-.4);
  vec3 c=core+vec3(.87,.54,.31)*pattern;
  c+=vec3(.5,.31,.26)*smoothstep(.44,.93,N.y)*(.4+cloud);
  c+=vec3(.24,.38,.75)*fringe;
  c+=vec3(.63,.7,1.)*(edge*.71+.42*pow(rim,10.));
  c+=vec3(1.,.85,.55)*(freckles*(1.45-1.02*portrait)+.25*canal+band*.78);
  c+=vec3(.55,.31,.24)*smoothstep(.97,1.,s);
  c+=vec3(1.,.8,.72)*pow(max(dot(N,normalize(vec3(-.5,.6,.66))),0.),25.)*(.3+cells);
  c+=vec3(.22,.38,.45)*smoothstep(.9,1.,s)*sq(folds);
  c+=(fine-.5)*.068;
  c+=vec3(1.,.47,.2)*.43*bell(5.*s);
  c+=wave(.29*s)*vec3(.37,.36,.41);
  float alpha=.46+edge*.55+pattern*.58+.16*cloud+.23*fringe+freckles*.5+band*.32;
  gl_FragColor=vec4(water(c),clamp(alpha,0.,1.)*(1.-back*.64)*(1.-farMix*.61));
}`;

// Oral arms are twisted sheets with waves of successively shorter wavelengths near each edge.
const veilVS=common+`
void main(){
  v=position.xy; id=position.z;
  float h=v.y, x=2.*v.x-1.;
  float a=id*1.570796;
  float d=h*(2.23+.35*sin(a*2.8+1.)+.13*seed);
  float twist=a+d*3.6-.39*t+.54*sin(d*4.-t);
  float phase=d*19.6+id*5.-t*1.28;
  float w=(.181+.04*sin(d*7.+a+t*.45))*(1.-pow(h,3.));
  float curl=sin(phase+x*3.)+.54*sin(phase*2.7+x*6.2)+.19*cos(phase*6.+x*12.);
  float off=.24+.14*sin(d*2.8-t*.86+a)+.07*sin(d*5.+a);
  vec3 b=vec3(cos(a+.92*sin(d*2.-t*.57)),0.,sin(a+.92*sin(d*2.-t*.57)))*off;
  b+=vec3(.20*sin(3.*d-t*.9)*h,.33-d,.1*cos(d*2.9-t)*h);
  vec3 tangent=vec3(cos(twist),0.,sin(twist));
  vec3 perp=vec3(-tangent.z,0.,tangent.x);
  b+=tangent*x*w*(1.+.15*curl)+perp*w*(.58*curl*sq(x)+.33*cos(phase*.54));
  b.y+=.023*sin(phase*2.+x*9.)*x*x+.022*curl;
  b+=.015*perp*sin(x*19.+phase*8.7)*pow(abs(x),3.);
  b.x-=.45*h*h;
  p=(modelViewMatrix*vec4(b,1.)).xyz;
  gl_Position=projectionMatrix*vec4(p,1.);
}`;
const veilFS=common+`
void main(){
  float r=abs(v.x*2.-1.);
  vec3 N=normalize(cross(dFdx(p),dFdy(p)));
  float rim=1.-abs(dot(N,normalize(-p)));
  float lit=abs(dot(N,normalize(vec3(.15,.86,.42))));
  float grain=noise2(v*vec2(65.,563.));
  float grain2=noise2(v*vec2(14.,65.)+id);
  float lace=smoothstep(.84,.99,r);
  float seam=bell(r*8.)+.35*bell((r-.76)*24.);
  float tex=grain*.36+grain2*.64;
  vec3 c=mix(vec3(.60,.14,.265),vec3(1.,.59,.34),lit);
  c=mix(c,vec3(.55,.39,.89),smoothstep(.27,.94,v.y)*.85);
  c+=vec3(1.,.88,.74)*(.38*rim+.57*lace+.17*seam+.69*(tex-.44));
  c+=vec3(.95,.59,.23)*bell((v.y-.10)*7.);
  c+=wave(.19+v.y*.96)*vec3(.44,.52,.87);
  float opacity=(.40+.13*lit+.35*lace+.18*rim)*(1.-smoothstep(.81,1.,v.y));
  gl_FragColor=vec4(water(c),opacity*(1.-farMix*.68)*(1.-.33*portrait));
}`;

// Each marginal filament is a continuous view-facing ribbon along a 3D centreline.
const threadVS=common+mantle+`
attribute vec3 data;
varying float lum;
vec3 strand(float l,float a,float k,float len){
  float d=l*len, ph=k*34.;
  float delay=d*.92;
  vec3 base=dome(a,1.);
  float stretch=smoothstep(0.,1.1,d);
  float beta=a+.36*sin(1.85*d-t*.71+a)*stretch;
  float r=length(base.xz)*(1.-.39*stretch)+(.255*sin(2.93*d-t*.87+ph)+.122*sin(d*5.2+ph-t))*stretch;
  r+=.066*sin(4.*d-t+ph)*d;
  vec3 c=vec3(cos(beta)*r,base.y-d,sin(beta)*r);
  c.x+=.28*sin(d*2.-t*.6+sin(ph))*stretch-.058*d*d;
  c.z+=.15*stretch*cos(2.7*d-t*.8+ph);
  float amp=(.013+.03*k)*stretch;
  c+=amp*vec3(sin(d*14.+ph-t),.78*cos(d*16.+ph-t),sin(d*19.+ph-t));
  c.y+=.1*stretch*sin(ph+delay-t*.9);
  return (modelViewMatrix*vec4(c,1.)).xyz;
}
void main(){
  v=position.xy;id=position.z;
  p=strand(v.y,data.x,id,data.y);
  vec3 b=strand(v.y+.001,data.x,id,data.y);
  vec2 axis=normalize(b.xy-p.xy);
  float width=length(modelViewMatrix[0].xyz)*data.z*(1.-.57*v.y);
  float dots=pow(.5+.5*sin(v.y*434.+id),7.);
  lum=.42+.58*dots;
  p.xy+=vec2(-axis.y,axis.x)*(v.x-.5)*width*(.87+.27*lum);
  gl_Position=projectionMatrix*vec4(p,1.);
}`;
const threadFS=common+`
varying float lum;
void main(){
  float center=1.-abs(v.x*2.-1.);
  float sh=.58+.42*sin(31.*v.y+id*62.-t*1.22);
  vec3 c=mix(vec3(1.,.33,.17),vec3(.28,.55,1.),smoothstep(.04,.76,v.y+.54*(id-.5)));
  c+=vec3(.45,.38,.34)*(sh*lum+.6*center);
  c+=wave(.29+v.y*1.4)*vec3(.61,.86,1.);
  float a=(.29+.71*center)*(.38+.32*id+.22*sh)*(1.-smoothstep(.62,1.,v.y));
  gl_FragColor=vec4(water(c),a*(1.-farMix*.71)*(1.-.47*portrait));
}`;

const edgeVS=common+mantle+`
uniform float height;
void main(){
  v=position.xy;id=0.;
  float a=v.x*6.2831853;
  vec3 b=dome(a,.97);
  
  p=(modelViewMatrix*vec4(b,1.)).xyz;
  gl_PointSize=height*(.05+.035*sq(cos(16.*a)));
  gl_Position=projectionMatrix*vec4(p,1.);
}`;
const edgeFS=common+`
uniform float squeeze;
void main(){
  float r=length((gl_PointCoord-.5)*vec2(squeeze,1.));
  float intensity=.049*bell(6.*r)+.037*bell(14.*r);
  vec3 c=mix(vec3(.95,.27,.43),vec3(.35,.55,1.),sin(31.4159*v.x+t*.6)*.5+.5);
  gl_FragColor=vec4(c,intensity*(.78+.35*wave(.3)));
}`;
const glowVS=common+`
void main(){
  v=position.xy; id=position.z;
  vec3 center=(modelViewMatrix*vec4(0.,.29,0.,1.)).xyz;
  float r=length(modelViewMatrix[0].xyz);
  p=center+vec3((v-.5)*r*4.4,0.);
  gl_Position=projectionMatrix*vec4(p,1.);
}`;
const glowFS=common+`
void main(){
  float r=length(v-.5)*4.4;
  vec3 c=vec3(1.,.235,.075)*.3*bell(r*1.5)+vec3(.49,.16,.39)*.41*bell(r*.88);
  c+=vec3(.13,.15,.31)*.29*bell(r*.78);
  c+=vec3(.21,.29,.46)*bell(r*.92)*wave(.23);
  gl_FragColor=vec4(water(c)-farMix*vec3(.0425,.25,.365),1.-farMix*.56);
}`;

const dustVS=common+`
attribute vec3 data;
uniform float height;
void main(){
  id=data.x;
  vec3 b=position;
  if(b.z<0.)b.z=mix(b.z,-.115,portrait);
  b.y=mod(b.y+t*(.0013+.0028*id)+.20,.4)-.20;
  b.x+=.009*sin(24.*b.y+6.*id+.23*t);
  b.z+=.004*sin(t*.5+id*151.);
  p=(modelViewMatrix*vec4(b,1.)).xyz;
  v=data.yz;
  gl_Position=projectionMatrix*vec4(p,1.);
  gl_PointSize=max(2.,v.x*height*.00125);
}`;
const dustFS=common+`
uniform float squeeze;
void main(){
  vec2 uv=(gl_PointCoord-.5)*2.;
  uv.x*=squeeze;
  float r=length(uv);
  if(id<.048 && v.x>5.){
    float border=bell((r-.76)*7.);
    float hot=bell(length(uv-vec2(-.35,.51))*5.);
    float shine=bell(length(uv-vec2(.26,-.59))*4.);
    gl_FragColor=vec4(.48,.84,1.,v.y*(border*(.23+.45*abs(uv.y))+hot+.54*shine)*(1.-.22*portrait));
    return;
  }
  float fog=smoothstep(10.,27.,v.x);
  float sparkle=.65+.35*sin(91.*id+t*(.4+id*1.1));
  float a=mix(bell(r*2.25)+.16*bell(r*1.28),.36*(1.-smoothstep(.1,1.,r))+.14*bell((r-.68)*6.),fog);
  vec3 c=mix(vec3(.12,.57,.93),vec3(.64,.97,1.),id);
  if(id>.945)c=vec3(1.,.57,.29);
  gl_FragColor=vec4(c,sparkle*a*v.y*(1.-.43*portrait));
}`;

function grid(m,n,count=1,extra){
  const g=new T.BufferGeometry(), pos=[],data=[],idx=[];
  for(let k=0;k<count;k++){
    const info=extra?.(k), start=pos.length/3;
    for(let j=0;j<=n;j++) for(let i=0;i<=m;i++){
      pos.push(i/m,j/n,info?info[0]:k);
      if(info)data.push(info[1],info[2],info[3]);
      if(i<m&&j<n){
        const a=start+j*(m+1)+i,b=a+m+1;
        idx.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(extra)g.setAttribute('data',new T.Float32BufferAttribute(data,3));
  g.setIndex(idx);
  return g;
}

export function ocean(scene){
  let rng=12731;
  function rand(){rng=rng*16807%2147483647;return rng/2147483647;}
  const global={t:{value:0},pulse:{value:10},height:{value:800},squeeze:{value:1},portrait:{value:0}};
  function material(vertexShader,fragmentShader,uniforms,side=T.DoubleSide,add=false){
    return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side,transparent:true,
      depthWrite:false,depthTest:false,forceSinglePass:true,blending:add?T.AdditiveBlending:T.NormalBlending});
  }
  function place(group,geo,mat,order,Type=T.Mesh){
    const o=new Type(geo,mat); o.frustumCulled=false;o.renderOrder=order;group.add(o);
    return o;
  }
  const sea=place(scene,new T.PlaneGeometry(3,2),material(oceanVS,oceanFS,global),-10);
  sea.position.z=-.166;
  const creatures=[];
  function jelly(fog,sz,x,y,z,roll,pitch,phase){
    const main=fog===0, o=new T.Group(); scene.add(o);
    const u={portrait:global.portrait,t:{value:phase},pulse:{value:10},farMix:{value:fog},seed:{value:rand()}};
    const order=creatures.length*10;
    const cap=main?grid(256,76):grid(96,30);
    const arms=main?grid(28,360,4):grid(9,94,4);
    const num=main?64:24;
    const threads=grid(1,main?176:75,num,k=>{
      const r=rand(),a=(k+rand()*.41)*Math.PI*2/num;
      return [r,a,1.6+rand()*2.4,(.009+.021*r*r)*(main?1:1.9)];
    });
    place(o,cap,material(capVS,capFS,{...u,back:{value:1}},T.FrontSide),order+1);
    place(o,grid(1,1),material(glowVS,glowFS,u,T.DoubleSide,true),order+2);
    place(o,threads,material(threadVS,threadFS,u),order+3);
    place(o,arms,material(veilVS,veilFS,u),order+4);
    place(o,cap,material(capVS,capFS,{...u,back:{value:0}},T.BackSide),order+5);
    if(main){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:192*3},(_,i)=>i%3?0:i/576),3));
      place(o,geo,material(edgeVS,edgeFS,{...u,height:global.height,squeeze:global.squeeze},T.DoubleSide,true),order+6,T.Points);
    }
    creatures.push({o,u,sz,x,y,z,roll,pitch,phase,main});
  }
  jelly(.96,.215,-2.61,.06,-2.85,.27,.22,2);
  jelly(.96,.22,3.04,1.6,-2.8,-.47,.11,6);
  jelly(.92,.395,-3.13,1.12,-2.4,-.28,.25,4);
  jelly(.86,.45,2.77,-.81,-2.15,.42,.30,3);
  jelly(0,1,.38,.40,.04,-.6,.238,0);

  function plankton(front){
    const g=new T.BufferGeometry(),pos=[],data=[];
    for(let i=0;i<(front?240:1440);i++){
      const r=rand(), large=r<.067;
      const z=front?.029+rand()*.028:-.15-rand()*.013;
      pos.push((rand()-.5)*(front?.48:.85),(rand()-.5)*.4,z);
      const hue=front&&i<55?.034:rand();
      data.push(hue,hue<.048?(front?8+rand()**2*33:3+rand()**4*14):large?15+rand()**2*34:2.2+rand()**3*12.5,(.44+ .55*rand())*(front?.81:.98));
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('data',new T.Float32BufferAttribute(data,3));
    place(scene,g,material(dustVS,dustFS,global,T.DoubleSide,true),front?51:38,T.Points);
  }
  plankton(true);plankton(false);
  return function update(t,pulse,aspect,height,yaw=0,tilt=0,squeeze=1){
    global.squeeze.value=squeeze;
    global.t.value=t; global.height.value=height;
    const portrait=Math.max(0,Math.min(1,(1.23-aspect)*1.39));
    global.portrait.value=portrait;
    sea.position.z=-.166+portrait*.05;
    const mm=.0555*Math.min(1,aspect*1.24,1-.4*portrait);
    for(const {o,u,sz,x,y,z,roll,pitch,phase,main} of creatures){
      const tt=t+phase;
      u.t.value=tt;
      u.pulse.value=pulse-(main?0:.35+phase*.17);
      const bob=.063*Math.sin(tt*1.47-.65)+.047*Math.sin(tt*.57);
      const shift=.1*Math.sin(tt*.4);
      const swim=main?Math.exp(-(((pulse-.63)*1.87)**2)):0;
      o.scale.setScalar(mm*sz);
      o.position.set(mm*((main?x-.24*portrait:x*Math.max(.53,Math.min(1,aspect*.95)))+shift*sz+.06*swim),
        mm*(y+bob*sz+(main?portrait*.34:.19*Math.sin(tt*.25)+portrait*(phase===6?1.38:phase===3?-1.17:phase===4?.79:-.22))+.11*swim),
        mm*(z+.046*Math.sin(tt*.63)+.22*swim));
      o.rotation.set(pitch+Math.sin(tt*.57)*.066+(main?tilt:0),
        .14*Math.sin(tt*.37)+(main?yaw:0),roll+.069*Math.sin(tt*.4)+(main?.34*portrait:0),'ZXY');
    }
  };
}
