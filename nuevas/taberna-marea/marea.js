/* La marea: una orilla vista desde arriba. Agua con profundidad, refracción, luz en el fondo y espuma; los platos quedan en la arena cuando se retira. */
'use strict';
const Marea=(cv,op={})=>{const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!window.__pinta});if(!gl)return null;
/* una sola textura que se repite: R nube, G distancia a la célula, B encaje entre células, A grano */
const T=512,D=new Float32Array(T*T*4);{let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;const N=16,P=[...Array(N*N)].map(()=>[r(),r()]);const G={};for(const f of[4,8,16,32,64])G[f]=[...Array(f*f)].map(r);const q=t=>t*t*(3-2*t),v=(x,y,f)=>{const X=x*f,Y=y*f,i=Math.floor(X),j=Math.floor(Y),a=q(X-i),b=q(Y-j),g=(m,n)=>G[f][(m%f)+(n%f)*f];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
for(let y=0;y<T;y++)for(let x=0;x<T;x++){const u=x/T,w=y/T;const n=v(u,w,4)*.44+v(u,w,8)*.26+v(u,w,16)*.15+v(u,w,32)*.09+v(u,w,64)*.06;const X=(u+(v(u,w,8)-.5)*.05)*N,Y=(w+(v(w,u,8)-.5)*.05)*N,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9;for(let m=-1;m<2;m++)for(let k=-1;k<2;k++){const p=P[((i+m+N)%N)+((j+k+N)%N)*N],d=Math.hypot(i+m+p[0]-X,j+k+p[1]-Y);if(d<a){b=a;a=d}else if(d<b)b=d}const o=(x+y*T)*4;D[o]=n;D[o+1]=Math.min(1,a);D[o+2]=Math.min(1,(b-a)*1.25);D[o+3]=r()}}
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`,FS=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uN,uPl;uniform vec2 uR,uDir;uniform vec4 uCam;uniform float uT,uMar,uMoj,uBla,uSube,uK;uniform vec4 uP[3];uniform float uGi[3];uniform float uPa;
vec4 N(vec2 p){return texture(uN,p);}
float ola(vec2 p,float t){return N(p*.021+vec2(t*.0040,-t*.0026)).r*1.25+N(p*.060+vec2(-t*.0100,t*.0070)).r*.56+N(p*.150+vec2(t*.021,t*.016)).r*.23+N(p*.36+vec2(-t*.040,t*.026)).r*.085;}
/* dónde está la orilla: lóbulos grandes que van y vienen */
float orilla(vec2 p,float t,float sem){vec2 a=vec2(-uDir.y,uDir.x);float s=dot(p,a);float l=(N(vec2(s*.031+sem,.13+t*.0011)).r-.5)*2.3+(N(vec2(s*.083-sem,.61+t*.0024)).r-.5)*.85+(N(vec2(s*.23,.37+t*.006)).r-.5)*.20;return l+.11*sin(t*.62+s*.9)+.06*sin(t*.37+s*2.1);}
float caus(vec2 p,float t){float a=N(p*.112+vec2(t*.0085,t*.0052)+(N(p*.060-t*.005).r-.5)*.13).b,b=N(p*.139+vec2(-t*.0072,t*.0080)+.37+(N(p*.075+t*.006).r-.5)*.13).b;return pow(1.-a,7.)*.7+pow(1.-b,7.)*.5+pow(1.-min(a,b),16.)*.6;}
void main(){vec2 q=gl_FragCoord.xy/uR;vec2 p=vec2((q.x-.5)*uCam.z,(q.y-.5)*uCam.z*uR.y/uR.x)+uCam.xy;float px=uCam.z/uR.x;
 float sd=dot(p,uDir)-uMar-orilla(p,uT,0.);float d=-sd;
 float pr=max(0.,d)*.17+smoothstep(0.,.10,d)*.012;pr=min(pr,1.9);
 /* relieve del agua */
 float e=.028+px;float h=ola(p,uT);vec2 g=vec2(ola(p+vec2(e,0),uT)-h,ola(p+vec2(0,e),uT)-h)/e;float ca=smoothstep(.0,.35,d);g*=ca;vec3 n=normalize(vec3(-g*1.15,1));
 vec2 rf=-n.xy*min(pr,.9)*.62;vec2 b=p+rf;
 /* arena */
 vec4 n1=N(b*.09),n2=N(b*.47+.3);float gk=1./(512.*max(px,.0045));float gr=N(b*gk).a*.55+N(b*gk*.46+.21).a*.45;float on=N(vec2(dot(b,uDir)*.36+n1.r*.30,dot(b,vec2(-uDir.y,uDir.x))*.055)).r;
 vec3 ar=mix(vec3(.735,.560,.385),vec3(.840,.680,.500),smoothstep(.28,.72,n1.r*.65+on*.35));ar*=.90+.13*n2.r+.30*(gr-.5)+.17*(on-.5);ar=mix(ar,vec3(.36,.24,.16),smoothstep(.985,1.,N(b*gk*.62+.5).a)*.50);ar=mix(ar,vec3(.96,.90,.82),smoothstep(.990,1.,N(b*gk*.5+.7).a)*.7);
 /* mojada: hasta donde llegó el agua */
 float li=uMoj+orilla(p,uT*.12+4.,.27)*.55;float mo=max(smoothstep(.34,-.06,sd-li),step(0.,d));vec3 mj=ar*ar*vec3(.92,.90,.88)+ar*vec3(.12,.11,.10);ar=mix(ar,mj,mo*.86);
 float es=mo*(1.-step(0.,d));
 vec3 c=ar;float al=0.,an=0.;
 for(int i=0;i<3;i++){vec4 P=uP[i];if(P.z<.01)continue;vec2 k=(b-P.xy)/P.z;float r=length(k);if(r>1.75)continue;
  /* sombra blanda, hacia abajo a la derecha, y contacto */
  vec2 ks=k-vec2(.15,-.17);c*=1.-uPa*.60*smoothstep(1.14,.72,length(ks));c*=1.-uPa*.45*smoothstep(1.13,.97,r)*step(.9,r);
  float co=cos(uGi[i]),si=sin(uGi[i]);vec2 u=mat2(co,-si,si,co)*k/P.w;if(max(abs(u.x),abs(u.y))<1.){vec2 uv=vec2((u.x*.5+.5+float(i))/3.,.5-u.y*.5);vec4 t=texture(uPl,uv);t.a*=uPa;vec3 tc=pow(t.rgb,vec3(2.2));c=mix(c,tc*1.12,t.a);al=max(al,t.a);}
  an=max(an,smoothstep(.17,.0,abs((length((p-P.xy)/P.z)-1.04-.05*(N(p*.6+uT*.01).r-.5))*P.z))*smoothstep(.0,.08,pr)*smoothstep(.34,.10,pr));}
 /* luz que baila en el fondo */
 float cs=caus(b,uT);c*=1.+(cs*1.55-.17)*smoothstep(.02,.22,pr)*exp(-pr*1.35);
 /* agua: absorbe el rojo primero y luego se vuelve turquesa */
 float cu=smoothstep(-.004,.012,d);float pp=pr*mix(1.,.45,al);vec3 ab=exp(-pp*vec3(3.3,.62,.46));vec3 fo=mix(vec3(.022,.425,.500),vec3(.003,.120,.195),smoothstep(.22,1.55,pr));vec3 w=c*ab+fo*(1.-exp(-pp*1.75));
 float fr=.02+.42*pow(1.-n.z,1.6);w=mix(w,vec3(.70,.86,.92),clamp(fr,0.,.5));vec3 L=normalize(vec3(-.46,.52,.74)),H=normalize(L+vec3(0,0,1));float bz=N(p*.9+uT*.03).a;vec3 n2_=normalize(vec3(-g*2.1-(vec2(N(p*.8+uT*.02).r,N(p*.8-uT*.02+.4).r)-.5)*.75,1));w+=vec3(1.,.96,.86)*pow(max(dot(n2_,H),0.),700.)*1.15*smoothstep(.05,.3,pr)*smoothstep(.40,.62,N(p*.09+uT*.006).r);w*=1.+.34*(h-1.05)*ca;
 c=mix(c,w,cu);
 /* brillo del cielo en la arena mojada */
 c=mix(c,vec3(.80,.88,.90),es*(1.-al)*(.06+.17*smoothstep(.50,0.,sd)*N(p*.13+uT*.004).r));
 /* espuma: borde vivo, dos líneas que vienen detrás y encaje que se deshace */
 vec2 pf=p-uDir*uT*.045;float en=N(pf*.235+(N(p*.13).r-.5)*.09).b,en2=N(pf*.62+.4+(N(p*.31).r-.5)*.05).b;float la=max((1.-smoothstep(.0,.30,en))*.95,(1.-smoothstep(.0,.40,en2))*.74);float nb=N(p*.105-uDir*uT*.004).r;
 float bo=smoothstep(.0,.018,d)*smoothstep(.30,.02,d)*(.55+.45*smoothstep(.42,.6,nb))+smoothstep(.02,.0,abs(d-.012))*.6;
 float ban=0.;for(int k=1;k<3;k++){float f=float(k),dk=d-f*1.45-.42*sin(uT*.23+f*2.)-(N(vec2(dot(p,vec2(-uDir.y,uDir.x))*.06,f*.31+uT*.0016)).r-.5)*1.5;ban=max(ban,smoothstep(.62,.0,dk)*smoothstep(-.10,.06,dk)*(.95-.24*f));}
 float ga=N(p*gk*.9).a;float cub=clamp(max(bo,ban*(.40+1.1*(nb-.35)))+.20*smoothstep(.60,.74,nb)*smoothstep(3.6,.6,d)*step(0.,d),0.,1.);float ef=smoothstep(1.-cub,1.-cub+.38,la*.72+nb*.32)*cu;ef=max(ef,bo*smoothstep(.36,.62,la+nb*.3)*cu);ef=max(ef,an*(.45+.55*la)*cu);
 ef*=mix(1.,.30,smoothstep(.75,1.5,pr));vec3 ce=vec3(.97,.985,.98)*(.86+.20*N(p*.42).r);c=mix(c,vec3(.0),ef*0.);ef*=.86+.28*ga;c=mix(c,ce,clamp(ef,0.,1.)*.95);
 /* la última ola es toda espuma: deja la página en blanco */
 if(uBla>-90.){float sb=dot(p,uDir)-uBla-orilla(p,uT,.5)*.8,db=-sb;float m=smoothstep(.0,1.5,db);float e2=smoothstep(1.-m,1.-m+.55,la*.60+nb*.44)*step(0.,db);e2=max(e2,smoothstep(1.15,1.9,db));e2=max(e2,smoothstep(.34,.0,db)*step(0.,db)*smoothstep(.30,.62,la*.7+nb*.35));c=mix(c,vec3(.985,.995,.99),e2);}
 o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.,1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.warn('marea',gl.getShaderInfoLog(x));return x};const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('marea',gl.getProgramInfoLog(p));return null}const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}
const tex=(un,f,rep)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+un);gl.bindTexture(gl.TEXTURE_2D,t);f();rep||gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,rep?gl.REPEAT:gl.CLAMP_TO_EDGE)};
tex(0,()=>{let A=D,n=T,k=0;for(;;){gl.texImage2D(gl.TEXTURE_2D,k++,gl.RGBA16F,n,n,0,gl.RGBA,gl.FLOAT,A);if(n===1)break;const m=n/2,B=new Float32Array(m*m*4);for(let y=0;y<m;y++)for(let x=0;x<m;x++)for(let c=0;c<4;c++)B[(x+y*m)*4+c]=(A[(2*x+2*y*n)*4+c]+A[(2*x+1+2*y*n)*4+c]+A[(2*x+(2*y+1)*n)*4+c]+A[(2*x+1+(2*y+1)*n)*4+c])/4;A=B;n=m}},1);tex(1,()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)));gl.bindVertexArray(gl.createVertexArray());
const E={gl,listo:false};E.platos=url=>{const m=new Image();m.onload=()=>{tex(1,()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m));E.listo=true;op.cambia&&op.cambia()};m.src=url};
/* e: dir, cam [x,y,ancho], mar (nivel), moj (hasta dónde está mojado), bla (ola blanca), platos [[x,y,radio,escala,giro]] */
E.dibuja=(e,t)=>{if(gl.isContextLost())return;gl.viewport(0,0,cv.width,cv.height);gl.useProgram(p);gl.uniform1i(u.uN,0);gl.uniform1i(u.uPl,1);gl.uniform2f(u.uR,cv.width,cv.height);gl.uniform2fv(u.uDir,e.dir);gl.uniform4f(u.uCam,...e.cam,0);gl.uniform1f(u.uT,t);gl.uniform1f(u.uMar,e.mar);gl.uniform1f(u.uMoj,e.moj);gl.uniform1f(u.uBla,e.bla??-99);const P=e.platos||[];gl.uniform1f(u.uPa,e.pa??1);gl.uniform4fv(u.uP,[0,1,2].flatMap(i=>P[i]?P[i].slice(0,4):[0,0,0,1]));gl.uniform1fv(u.uGi,[0,1,2].map(i=>P[i]?P[i][4]:0));gl.drawArrays(gl.TRIANGLES,0,3)};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();op.pierde&&op.pierde()});return E};
