/* Motor de la calle. WebGL2 a pelo: la fachada trae su luz calculada en Blender en tres capas (cielo, farolas, sol)
   y aquí se mezclan según la hora. Los cierres de cada tienda se dibujan y se mueven en directo. */
'use strict';
const Motor=(()=>{
const COMUN=`#version 300 es
precision highp float;precision highp int;
uniform vec3 uCi,uFa,uSo,uCam,uSd;uniform float uT,uExp,uNoche;uniform int uSal;uniform sampler2D uN;
uniform vec4 uAb[9];uniform vec3 uAc[9];
vec4 ru(vec2 p){return texture(uN,p);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
/* salida: 0 a pantalla, 1 al espejo del suelo (en lineal, comprimida) */
vec3 sale(vec3 x){if(uSal==1)return sqrt(clamp(x/8.,0.,1.));x*=uExp;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./2.2));return x+(h2(gl_FragCoord.xy)-.5)/255.;}
/* luz que se escapa de los locales abiertos */
vec3 derrame(vec3 w){vec3 s=vec3(0);for(int i=0;i<9;i++){vec4 a=uAb[i];if(a.z<.003)continue;float d=(w.x-a.x)/(a.y+.9);s+=uAc[i]*a.z*exp(-d*d);}return s;}
`;
const V_CALLE=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 p;layout(location=1)in vec2 ms;layout(location=2)in vec4 c;layout(location=3)in vec4 l;
uniform mat4 uVP;uniform float uEsp,uT;out vec3 w,a,L;out vec2 e;flat out int m;
void main(){m=int(ms.x+.5);int s=int(ms.y+.5);vec3 q=p*.002;if(m==7||m==8){float k=sin(uT*.9+q.x*2.3+q.y*1.7);q.x+=k*.010;q.z+=sin(uT*1.3+q.y*3.)*.008;}
w=q;a=c.rgb;L=l.rgb;e=vec2(s==1||s==2?1.:0.,s>1?1.:0.);q.y*=uEsp;gl_Position=uVP*vec4(q,1);}`;
const F_CALLE=COMUN+`in vec3 w,a,L;in vec2 e;flat in int m;out vec4 o;
void main(){vec3 k=pow(a,vec3(2.2)),em=vec3(0);
vec3 ir=L.r*L.r*1.15*uCi+L.g*L.g*2.6*uFa+L.b*L.b*1.15*uSo;
float fu=w.z>-.01?smoothstep(.02,.5,w.z)*exp(-w.z*.22)*exp(-max(w.y-1.2,0.)*.42):.8;ir+=derrame(w)*fu*.55;
vec2 q=abs(w.z)<.2?w.xy:vec2(w.x+w.z,w.y);
if(m==0){float n=ru(q*.16).r,n2=ru(q*vec2(.9,.07)).g,g=ru(q*1.9).b;k*=.80+.36*n;k*=1.-.34*smoothstep(.52,.85,n2)*smoothstep(8.,2.,w.y);k*=.95+.10*g;k=mix(k,k*vec3(.62,.60,.58),smoothstep(.55,.0,w.y)*.5);}
else if(m==1)k*=.84+.26*ru(q*.7).r;
else if(m==2){float s=w.y/.05,f=fract(s),fa=smoothstep(.7,.25,fwidth(s));k*=mix(.72,mix(1.25,.28,smoothstep(.25,.95,f)),fa);}
else if(m==3)k*=.78+.44*ru(vec2(q.x*2.2,q.y*.3)).r;
else if(m==5){vec2 t=w.xy/.15,f=abs(fract(t)-.5);float d=f.x+f.y,fa=smoothstep(.45,.15,max(fwidth(t.x),fwidth(t.y))),p=max(step(d,.40)*step(.25,d),step(f.x*f.y,.012)*step(.12,d)),j=max(step(.476,f.x),step(.476,f.y));vec3 cr=vec3(.68,.64,.55);k=mix(mix(cr,k,.52),mix(mix(cr,k,p),vec3(.30,.28,.25),j),fa);float br=pow(ru(w.xy*.35+uCam.xy*.03).r,6.);ir*=1.+br*.8;}
else if(m==6){float on=step(1.-uNoche*1.02,a.r*.96+.02)*step(.02,uNoche);float co=.72+.28*sin(w.x*62.+sin(w.y*2.)*.8);co*=smoothstep(.0,.18,e.y)*.35+.65;vec3 cal=mix(vec3(1.,.60,.26),vec3(1.,.78,.52),a.g);em=cal*on*(.55+a.b*.55)*co*1.5;k=vec3(.012);em+=uCi*.10*(1.-on)*(.5+e.y);}
else if(m==7){ir*=1.15+.5*ru(w.xy*.8).r;ir+=uSo*.05;}
else if(m==11){em=vec3(1.,.66,.32)*(uFa.r*3.4+.05);}
else if(m==12){ir*=.8+.5*step(.5,fract(e.y*3.));em=uCi*.06;}
o=vec4(sale(k*ir+em),1);}`;
const F_SUELO=COMUN+`in vec3 w,a,L;in vec2 e;flat in int m;out vec4 o;uniform sampler2D uRe;uniform vec2 uRes;uniform float uMoj;
void main(){if(m==1){vec3 k=pow(a,vec3(2.2));vec3 ir=L.r*L.r*1.15*uCi+L.g*L.g*2.6*uFa+L.b*L.b*1.15*uSo+derrame(w)*.25;o=vec4(sale(k*ir),1);return;}
vec2 g=w.xz;float dist=length(uCam-w);vec3 V=(uCam-w)/dist;float ch=smoothstep(.34,.74,ru(g*.085).r*.75+ru(g*.31).g*.25)*uMoj;vec3 k;vec2 n=(ru(g*.9).rg-.5)*.6+(ru(g*4.1).ba-.5)*.5;float j=0.;
if(m==13){vec2 t=g/.20,f=abs(fract(t)-.5),t2=g/.10,f2=abs(fract(t2)-.5);float fw=max(fwidth(t.x),fwidth(t.y)),fa=smoothstep(.5,.12,fw);j=max(smoothstep(.455,.487,max(f.x,f.y)),smoothstep(.40,.48,max(f2.x,f2.y))*.45)*fa;vec2 id=floor(t);k=vec3(.215,.195,.175)*(.80+.34*h2(id))*(.85+.3*ru(g*.5).r);k*=1.-.62*j;n+=(h2(id)-.5)*.10*fa;}
else k=vec3(.052,.052,.056)*(.7+.6*ru(g*.4).r+.35*ru(g*3.).b);
vec3 ir=L.r*L.r*1.15*uCi+L.g*L.g*2.6*uFa+L.b*L.b*1.15*uSo;float s=exp(-w.z*.42);ir+=derrame(w)*s*1.5;
k*=mix(1.,.55,ch);float fr=.035+.965*pow(1.-clamp(V.y,0.,1.),5.);float ru_=mix(.62,.10,ch)+j*.3;
vec2 uv=gl_FragCoord.xy/uRes+vec2(n.x*.012,n.y*.05)*(1.-.35*ch)*min(1.,5./dist);vec3 r=textureLod(uRe,uv,ru_*5.6).rgb;r=r*r*8.;
vec3 c=k*ir+r*fr*mix(.55,1.5,ch)*(1.-.6*j);o=vec4(sale(c),1);}`;
const V_PANEL=`#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uO,uX,uY;uniform float uEsp;out vec3 w;out vec2 u;flat out vec3 N;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=q;vec3 p=uO+uX*q.x+uY*q.y;w=p;N=normalize(cross(uX,uY)+vec3(1e-6));p.y*=uEsp;gl_Position=uVP*vec4(p,1);}`;
const F_PANEL=COMUN+`in vec3 w;in vec2 u;flat in vec3 N;out vec4 o;uniform int uK;uniform vec2 uTam;uniform float uLev,uVib,uEm;uniform vec3 uCol,uTin,uX;uniform vec4 uLam,uP,uS;uniform sampler2D uA,uB;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float arco(vec2 p){if(uP.w<.5)return 1.;float r=uTam.x*.5,y=uTam.y-r;vec2 d=vec2(p.x-r,max(p.y-y,0.));float s=length(d)-r;return smoothstep(.004,-.004,s);}
/* luz sobre chapa, tela o madera: cielo + aplique + sol + farolas */
vec3 luz(vec3 n,out float es){vec3 V=normalize(uCam-w),d=uLam.xyz-w;float d2=dot(d,d);vec3 l=d/sqrt(d2);float co=smoothstep(.05,.62,l.y);
vec3 i=uCi*(.40+.24*n.y+.22*n.z);float g=uLam.w*co*max(dot(n,l),0.)/(d2+.22);i+=uFa*g;i+=uSo*max(dot(n,uSd),0.)*.42;i+=uFa*.10;
vec3 h=normalize(l+V);es=pow(max(dot(n,h),0.),46.)*g;return i;}
void main(){vec3 c=vec3(0);float al=1.;
if(uK==0){ /* persiana enrollable */
 vec2 P=vec2(u.x*uTam.x,uLev+u.y*(uTam.y-uLev));float pi=.092,pv=P.y-uLev,id=floor(pv/pi);pv+=uVib*sin(id*2.4+uT*61.)*.0042;float s=pv/pi,f=fract(s),fw=fwidth(s),fa=smoothstep(.62,.20,fw);id=floor(s);
 vec2 q=vec2(u.x,pv/uTam.y);float m=texture(uA,q).r;float mh=smoothstep(.0,.6,textureLod(uA,q,2.5).r);
 float a=clamp((f-.47)/.46,-1.,1.)*mix(.98,.30,mh)*fa;vec3 n=normalize(vec3((ru(vec2(P.x*.17,id*.171)).r-.5)*.16*(1.-mh),sin(a),cos(a)));
 float jn=(smoothstep(.945,.985,f)+smoothstep(.045,.005,f))*fa;float es;vec3 i=luz(n,es);
 vec3 k=mix(uCol*(.90+.20*ru(vec2(P.x*.3,pv*.8)).r),uTin,m);k=mix(k,vec3(.16),smoothstep(.70,.80,ru(vec2(P.x*.7,id*.31+pv*2.)).g)*.35*(1.-mh)*uP.x);
 k*=1.-jn*mix(.80,.24,mh);k*=1.-.34*smoothstep(.40,.0,pv)*(ru(vec2(P.x*.4,pv)).b)*(1.-m);
 c=k*i+es*vec3(1.,.86,.66)*uFa*mix(.34,.05,mh)*(1.-jn);c+=uTin*m*uEm*(uFa*.5+uCi*.5+.02);c*=mix(.30,1.,smoothstep(.0,.42,uTam.y-P.y));c*=.62+.38*smoothstep(0.,.10,min(u.x,1.-u.x)*uTam.x);}
else if(uK==1){ /* reja de tijera */
 vec2 P=u*uTam;float n=uP.x,a=uTam.x/n*.5,Lb=.155,b=sqrt(max(Lb*Lb-a*a,.0004));float t=1./sqrt(1./(a*a)+1./(b*b));float d1=abs(fract((P.x/a+P.y/b)*.5)-.5)*2.*t,d2=abs(fract((P.x/a-P.y/b)*.5)-.5)*2.*t,dp=abs(fract(P.x/(2.*a)+.5)-.5)*2.*a;
 float px=length(fwidth(P))*.7;float A=smoothstep(.0085+px,.0085-px*.3,min(d1,d2)),B=smoothstep(.0105+px,.0105-px*.3,dp),bo=smoothstep(.03+px,.03,min(P.y,uTam.y-P.y));al=clamp(max(max(A,B),bo),0.,1.);
 float es;vec3 nn=normalize(vec3((dp-.005)*40.*B,0.,1.));vec3 i=luz(nn,es);c=uCol*(.7+.6*B)*i*1.5+es*uFa*.5;al*=arco(vec2(P.x+uP.y,P.y)+vec2(0.));}
else if(uK==2){ /* portón seccional */
 vec2 P=u*uTam;vec2 t=vec2(fract(P.x/(uTam.x/4.))*uTam.x/4.,P.y);vec2 h=abs(t-vec2(uTam.x/8.,uTam.y*.5))-vec2(uTam.x/8.-.09,uTam.y*.5-.11);float d=max(h.x,h.y);vec3 n=normalize(vec3(0.,.02,1.)+vec3(sign(t.x-uTam.x/8.)*step(h.y,h.x),sign(t.y-uTam.y*.5)*step(h.x,h.y),0.)*(smoothstep(-.035,-.02,d)-smoothstep(-.005,.012,d))*.85);n=normalize(N*n.z+vec3(n.x,0.,0.)+vec3(0.,n.y,0.));float es;vec3 i=luz(n,es);
 float m=texture(uA,vec2(u.x,(uP.x+u.y)/4.)).r;vec3 k=mix(uCol*(.86+.28*ru(P*vec2(.4,.9)+uP.x*.37).r),uTin,m);if(uP.y>.5&&d<0.){k=vec3(.02);c=uCi*.3+vec3(1.,.62,.28)*uP.z*.5;}
 c+=k*i+es*uFa*vec3(1.,.86,.66)*.22;c*=.35+.65*smoothstep(.0,.018,min(P.y,uTam.y-P.y));c+=uTin*m*uEm*(uFa*.4+uCi*.5);}
else if(uK==3){ /* contraventana mallorquina */
 vec2 P=u*uTam;vec2 g=vec2(uP.y>0.?P.x:uTam.x-P.x,P.y);float R=uP.z;float top=uTam.y;if(uP.w>.5){float x=R-g.x;top=uTam.y-R+sqrt(max(R*R-x*x,0.));}if(P.y>top)discard;
 vec2 b=vec2(min(P.x,uTam.x-P.x),min(P.y,min(top-P.y,abs(P.y-1.25)-.02)));bool mar=b.x<.085||b.y<.10;float s=P.y/.058,f=fract(s),fa=smoothstep(.7,.25,fwidth(s));vec3 n=mar?N:normalize(N+vec3(0.,mix(0.,1.1-1.6*f,fa),0.));float es;vec3 i=luz(n*sign(dot(n,uCam-w)),es);vec3 k=uCol*(.82+.36*ru(vec2(P.x*2.,P.y*.25)).r);if(!mar)k*=mix(.72,mix(1.12,.22,smoothstep(.35,.97,f)),fa);k*=.55+.45*smoothstep(.0,.012,abs(b.x-.085));c=k*i+es*uFa*.10;}
else if(uK==4){ /* lama vertical de tela */
 float m=texture(uA,vec2(uP.x+u.x*uP.y,u.y)).r;vec3 n=normalize(N*sign(dot(N,uCam-w))+uX*(u.x-.5)*3.);float es;vec3 i=luz(n,es);vec3 k=mix(uCol*(.9+.16*ru(vec2(u.x,u.y*3.)*4.).r),uTin,m*step(0.,dot(N,uCam-w)));c=k*(i+uAc[6]*uP.z*.10);c*=.72+.28*smoothstep(0.,.10,min(u.x,1.-u.x));}
else if(uK==5){ /* la web, encendida tras el cierre */
 vec2 q=u*uS.xy+uS.zw;vec3 t=texture(uA,q).rgb;c=lin(t)*uEm;float b=min(min(u.x,1.-u.x)*uTam.x,min(u.y,1.-u.y)*uTam.y);c*=smoothstep(0.,.018,b);c+=uCi*.012;}
else if(uK==6){ /* rótulo */
 float m=texture(uA,u).r;float es;vec3 i=luz(vec3(0,.05,1),es);vec2 P=u*uTam;float b=min(min(P.x,uTam.x-P.x),min(P.y,uTam.y-P.y));c=uCol*(.88+.24*ru(P*.5).r)*i*(.6+.4*smoothstep(.02,.032,b))+uTin*m*(i*.4+uEm);}
else if(uK==7){ /* interior cálido del local de Gece: la luz sale de la propia frase */
 vec3 p=w;float x=clamp(p.x,uP.x,uP.y);vec3 d=vec3(x,uP.z,uP.w)-p;float r=dot(d,d);float g=max(dot(normalize(N+vec3(1e-5)),normalize(d)),0.)*.8+.2;c=uCol*(.9+.2*ru(p.xy*.4+p.z).r)*vec3(1.,.63,.34)*uEm*g/(r*1.5+.16);}
else if(uK==8){ /* letra encendida */
 vec4 t=texture(uA,u);float m=t.r,g=t.g;c=vec3(1.,.92,.78)*m*uEm*3.4;al=clamp(m+g*.0,0.,1.);o=vec4(uSal==1?sqrt(clamp(c/8.,0.,1.)):sale(c),uSal==1?m:m);if(m<.004&&g<.004)discard;if(uP.x>.5){vec3 k=vec3(1.,.50,.17)*g*g*uEm*.55;o=vec4(uSal==1?sqrt(clamp(k/8.,0.,1.)):pow(k/(1.+k),vec3(1./2.2))*.8,0.);}return;}
else if(uK==9){float r=length(u-.5)*2.;float g=pow(max(1.-r,0.),2.6);vec3 k=uCol*g*uEm;o=vec4(uSal==1?sqrt(clamp(k/8.,0.,1.)):pow(k/(1.+k),vec3(1./2.2)),0.);return;}
else if(uK==10){ /* chapa microperforada: la luz de dentro escribe */
 vec2 P=u*uTam;float g=uP.y;vec2 s=P/g,id=floor(s);float th=h2(id),fw=max(fwidth(s.x),fwidth(s.y)),fa=smoothstep(.75,.30,fw);vec2 ce=(id+.5)*g/uTam;vec3 t=th<uP.x?texture(uA,ce).rgb:texture(uB,ce).rgb;float d=length(fract(s)-.5),pt=mix(.42,smoothstep(.41+fw*.5,.37-fw*.5,d),fa);
 float f=fract(P.y/.31),jn=smoothstep(.975,.99,f)+smoothstep(.02,.005,f);float es;vec3 i=luz(normalize(vec3((ru(P*.12).r-.5)*.1,(f-.5)*.16,1.)),es);vec3 k=vec3(.036,.036,.042)*(1.-pt*.75)*(1.-.6*jn);c=k*i*1.4+es*uFa*.03*(1.-pt);c+=(lin(t)*uEm+vec3(.030,.018,.008)*uP.z)*pt*(1.-.8*jn);c*=mix(.4,1.,smoothstep(0.,.5,uTam.y-P.y));}
else if(uK==11){ /* zócalo de la persiana */
 vec2 P=u*uTam;float es;vec3 i=luz(normalize(vec3(0.,(u.y-.5)*1.6,1.)),es);c=vec3(.030,.030,.034)*i+es*uFa*.12;vec2 q=abs(P-vec2(uP.x,uTam.y*.5));float t1=max(q.x-.045,q.y-.022),t2=max(abs(P.x-uP.x+.30)-.10,q.y-.010);float s=smoothstep(.002,-.002,min(t1,t2));c=mix(c,vec3(.42)*i*1.3,s);}
else if(uK==13){ /* toldo a rayas */
 float r=u.x*uP.x;float f=fract(r*.5);vec3 k=f<.5?uCol:uTin;if(uP.y>.5){float s=abs(fract(r)-.5)*2.;if(u.y<.30*(s*s))discard;}float es;vec3 i=luz(normalize(N*sign(N.z)+vec3(0,.3,0)),es);i+=uAc[1]*uAb[1].z*.22;c=k*i*(.86+.14*ru(u*vec2(3.,.5)).r);}
o=vec4(sale(c),al);}`;
const V_HILO=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 q;uniform mat4 uVP;uniform float uEsp;out vec3 w;out vec3 t;void main(){w=p;t=q;vec3 r=p;r.y*=uEsp;gl_Position=uVP*vec4(r,1);}`;
const F_HILO=COMUN+`in vec3 w;in vec3 t;out vec4 o;uniform sampler2D uA;uniform float uEm;
void main(){float x=t.x*2.-1.;vec3 k=pow(texture(uA,vec2(t.z,1.-t.y)).rgb,vec3(2.2));float s=t.y*96.,f=fract(s),fa=smoothstep(.8,.3,fwidth(s));float b=mix(.85,.35+.9*sqrt(max(1.-pow(abs(f-.5)*2.,3.),0.)),fa);vec3 n=normalize(vec3(x*.8,0.,1.));vec3 i=uCi*(.6+.2*n.z)+uFa*(.55*smoothstep(3.4,1.2,w.y)*.5+.42)*max(dot(n,normalize(vec3(-.3,.6,.8))),0.)+uSo*.35;i+=uAc[3]*uEm*.12;vec3 c=k*i*b+pow(max(n.z,0.),24.)*(uFa*.05+uCi*.08)*b;o=vec4(sale(c),1);}`;
const V_CIELO=`#version 300 es
precision highp float;out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.9999,1);}`;
const F_CIELO=COMUN+`in vec2 u;out vec4 o;uniform mat4 uIV;uniform vec3 uZe,uHo,uBr;uniform float uEsp;
void main(){vec4 a=uIV*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);d.y*=uEsp;float y=clamp(d.y,0.,1.);vec3 c=mix(uHo,uZe,1.-pow(1.-y,2.4));c+=uBr*pow(1.-y,7.)*(.6+.4*d.x);vec2 s=d.xy/max(-d.z,.2)*46.;vec2 id=floor(s);float e=h2(id);c+=step(.988,e)*smoothstep(.18,.0,length(fract(s)-.5))*uNoche*uNoche*.5*smoothstep(.1,.4,y)*(e-.988)*80.;o=vec4(sale(c),1);}`;
/* ---------- matrices ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const persp=(fy,as,n,f)=>{const t=1/Math.tan(fy/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o};
const nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cru=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pun=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mira=(p,t)=>{const z=nor([p[0]-t[0],p[1]-t[1],p[2]-t[2]]),x=nor(cru([0,1,0],z)),y=cru(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-pun(x,p),-pun(y,p),-pun(z,p),1])};
const inv=m=>{const a=m,o=new Float32Array(16),b=[];const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=a;b[0]=a00*a11-a01*a10;b[1]=a00*a12-a02*a10;b[2]=a00*a13-a03*a10;b[3]=a01*a12-a02*a11;b[4]=a01*a13-a03*a11;b[5]=a02*a13-a03*a12;b[6]=a20*a31-a21*a30;b[7]=a20*a32-a22*a30;b[8]=a20*a33-a23*a30;b[9]=a21*a32-a22*a31;b[10]=a21*a33-a23*a31;b[11]=a22*a33-a23*a32;const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
o[0]=(a11*b[11]-a12*b[10]+a13*b[9])*d;o[1]=(a02*b[10]-a01*b[11]-a03*b[9])*d;o[2]=(a31*b[5]-a32*b[4]+a33*b[3])*d;o[3]=(a22*b[4]-a21*b[5]-a23*b[3])*d;o[4]=(a12*b[8]-a10*b[11]-a13*b[7])*d;o[5]=(a00*b[11]-a02*b[8]+a03*b[7])*d;o[6]=(a32*b[2]-a30*b[5]-a33*b[1])*d;o[7]=(a20*b[5]-a22*b[2]+a23*b[1])*d;o[8]=(a10*b[10]-a11*b[8]+a13*b[6])*d;o[9]=(a01*b[8]-a00*b[10]-a03*b[6])*d;o[10]=(a30*b[4]-a31*b[2]+a33*b[0])*d;o[11]=(a21*b[2]-a20*b[4]-a23*b[0])*d;o[12]=(a11*b[7]-a10*b[9]-a12*b[6])*d;o[13]=(a00*b[9]-a01*b[7]+a02*b[6])*d;o[14]=(a31*b[1]-a30*b[3]-a32*b[0])*d;o[15]=(a20*b[3]-a21*b[1]+a22*b[0])*d;return o};
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
return{COMUN,V_CALLE,F_CALLE,F_SUELO,V_PANEL,F_PANEL,V_HILO,F_HILO,V_CIELO,F_CIELO,mul,persp,mira,inv,nor,cru,pun,hex};
})();
