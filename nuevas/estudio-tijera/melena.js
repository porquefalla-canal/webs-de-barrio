/* La melena: guías con física (Verlet) y miles de cabellos que las siguen en la tarjeta gráfica. Color, largo y onda se pueden cambiar en cualquier momento y deshacer. */
'use strict';
const Melena=(cv,op={})=>{const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!window.__pinta});if(!gl)return null;
const NU=op.guias||44,NL=3,NG=NU*NL,NS=22,SEG=30;let NH=op.pelos||10500;
const AY=`vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aT;layout(location=1)in vec4 aG;layout(location=2)in vec4 aR;layout(location=3)in vec2 aQ;
uniform sampler2D uP;uniform mat4 uVP;uniform vec2 uPx;uniform vec3 uCam;uniform float uLar,uOnda,uRizo,uT,uCorte,uLar2,uCaida,uCae,uAn,uFor;
out vec3 vT,vP;out vec4 vR;out float vS,vL,vU,vK;
vec3 gu(float g,float s){float q=s*float(${NS}-1);int i=int(min(floor(q),float(${NS}-2)));float f=q-float(i);int y=int(g);vec3 a=texelFetch(uP,ivec2(max(i-1,0),y),0).xyz,b=texelFetch(uP,ivec2(i,y),0).xyz,c=texelFetch(uP,ivec2(i+1,y),0).xyz,d=texelFetch(uP,ivec2(min(i+2,${NS}-1),y),0).xyz;return .5*((2.*b)+(-a+c)*f+(2.*a-5.*b+4.*c-d)*f*f+(-a+3.*b-3.*c+d)*f*f*f);}
vec3 cab(float s){vec3 p=mix(gu(aG.x,s),gu(aG.y,s),aG.z);float u=aG.w;
 /* se junta en mechones hacia la punta */
 float jun=mix(1.,.42,smoothstep(.05,.9,s)),sue=step(.965,aQ.y)*s;p.x+=aR.x*.050*jun+(aQ.x-.5)*.034*s*s;p.z+=aR.y*.055*jun;p.x+=sue*.11*sin(aR.z*17.+s*3.);p.z+=sue*.08;
 float a=smoothstep(.10,mix(.62,.27,uFor),s),fase=u*mix(5.2,8.,uFor)+aR.z*.55+aQ.x*mix(1.1,2.6,uFor);float k=mix(mix(11.5,21.,uFor),40.,uRizo);
 p.x+=uOnda*a*mix(mix(.050,.062,uFor),.036,uRizo)*(1.+.35*aR.w)*sin(k*s+fase);p.z+=uOnda*a*mix(mix(.045,.075,uFor),.040,uRizo)*cos(k*s*1.03+fase*1.1);
 p.x+=.006*sin(s*23.+aR.z*30.)*a+.004*sin(s*51.+aR.x*60.);return p;}
void main(){float u=aG.w,fin=1.-.20*aR.w*aR.w*aR.w-.05*abs(aR.z)-.09*fract(aQ.x*5.7)-.05*u*u;float l1=min(uLar*fin,1.),l2=uLar2*(1.-.022*abs(aR.z)-.03*aR.w*aR.w*aR.w);
 /* el corte entra de lado a lado: lo que ya ha pasado la tijera se queda corto y su trozo cae */
 float fr=clamp((uCorte*1.25-(.5-u*.5))/.02,0.,1.);float s;vec3 of=vec3(0);vK=0.;
 if(uCae<.5)s=aT.x*mix(l1,min(l1,l2),fr);
 else{if(fr<.5||l2>=l1){gl_Position=vec4(2,2,2,1);return;}s=mix(l2,l1,aT.x);float t=max(0.,uCorte*1.25-(.5-u*.5))*uCaida;of=vec3(aR.x*.25*t+.10*t*sin(u*9.),-1.9*t*t-.12*t,.25*t+aR.y*.3*t);vK=t;}
 vec3 p=cab(s),q=cab(min(s+.012,1.));vec3 T=normalize(q-p+vec3(0,-1e-5,0));
 if(uCae>.5){float t=vK,g=(aR.z*.8+sin(u*7.)*.7)*t*1.4;vec3 c=cab(l2);vec3 d=p-c;float co=cos(g),si=sin(g);d.xy=mat2(co,si,-si,co)*d.xy;p=c+d+of;T.xy=mat2(co,si,-si,co)*T.xy;}
 vec4 c=uVP*vec4(p,1),e=uVP*vec4(p+T*.01,1);vec2 dir=normalize((e.xy/e.w-c.xy/c.w)/uPx+1e-6),n=vec2(-dir.y,dir.x);
 float w=uAn*mix(.70,1.30,aQ.y)*mix(1.,.30,smoothstep(.72,1.,aT.x))*(4.4/c.w);w=max(w,.62);c.xy+=n*aT.y*w*uPx*c.w;gl_Position=c;vT=T;vP=p;vR=aR;vS=s;vL=aG.x;vU=u;vK=aQ.x;}`;
const FS=`#version 300 es
precision highp float;in vec3 vT,vP;in vec4 vR;in float vS,vL,vU,vK;out vec4 o;uniform vec3 uCam,uA[3],uB[3];uniform float uTinte,uMeA,uMeB,uExp;${AY}
vec3 tono(vec3 r,vec3 m,vec3 p,float me){float s=clamp(vS*1.05+vR.z*.05,0.,1.);vec3 c=mix(r,m,smoothstep(.0,.34,s));c=mix(c,p,smoothstep(.42,1.,s)*.75);
 /* mechas: unos cabellos sí y otros no, más claros hacia la punta */
 float q=smoothstep(.45,.75,fract(vR.w*7.3+floor((vU*.5+.5)*26.)*.37));return mix(c,mix(m,p,.35+.65*s)*1.12,me*q*smoothstep(.08,.55,s));}
void main(){vec3 T=normalize(vT),V=normalize(uCam-vP);
 float fr=uTinte*1.22-.11+vR.z*.07+.05*sin(vU*13.);float ya=smoothstep(.0,.05,fr-vS);vec3 al=mix(tono(uA[0],uA[1],uA[2],uMeA),tono(uB[0],uB[1],uB[2],uMeB),ya);
 al*=mix(.72,1.24,vR.w);al=mix(al,al*vec3(1.07,.97,.90),vR.z*.5+.5);
 vec3 N=normalize(vec3(sin(vU*1.35),.12,cos(vU*1.35)));float cap=floor(vL/float(${NU}));float ao=mix(1.,.36,cap/2.)*mix(.50,1.,smoothstep(-1.,.8,vR.y))*mix(.70,1.08,vK);
 vec3 L1=normalize(vec3(-.62,.62,.72)),L2=normalize(vec3(.95,.15,.10));float sh=vR.z*.09+(vK)*.05;
 vec3 T1=normalize(T+N*(-.10+sh)),T2=normalize(T+N*(.12+sh));vec3 H=normalize(L1+V);float th1=dot(T1,H),th2=dot(T2,H);float s1=pow(sqrt(max(0.,1.-th1*th1)),130.),s2=pow(sqrt(max(0.,1.-th2*th2)),26.);
 float dl=sqrt(max(0.,1.-pow(dot(T,L1),2.)));float wr=clamp(dot(N,L1)*.62+.42,0.,1.);
 vec3 H2=normalize(L2+V);float r2=pow(sqrt(max(0.,1.-pow(dot(T,H2),2.))),34.)*smoothstep(.25,1.,vU);
 vec3 c=al*(.26+1.55*dl*wr)*ao+(vec3(1.,.95,.88)*s1*.24+al*s2*1.9)*wr*ao*mix(.6,1.15,vR.w)+(al*1.5+.018)*r2*.62*ao;
 c*=mix(.62,1.,smoothstep(.0,.16,vS));{float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.88);}/* tinte fresco: una línea que brilla un poco al bajar */c+=al*smoothstep(.10,.0,abs(fr-vS-.02))*step(.001,uTinte)*step(uTinte,.999)*.55;
 o=vec4(pow(aces(c*uExp),vec3(1./2.2)),1);}`;
const VF=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,.9999,1);}`;
/* pared del estudio: luz de ventana suave y la sombra difusa de la melena */
const FF=`#version 300 es
precision highp float;out vec4 o;uniform vec2 uR;uniform vec3 uF,uF2;uniform vec4 uSo;uniform float uT;${AY}
void main(){vec2 q=gl_FragCoord.xy/uR;float a=uR.x/uR.y;vec2 p=(q*2.-1.)*vec2(a,1);vec3 c=mix(uF2,uF,smoothstep(-1.1,.9,p.y+p.x*-.25));c*=1.-.10*smoothstep(.2,1.9,length(p-vec2(-.4*a,.5)));
 vec2 d=vec2((p.x-uSo.x-.13)/(uSo.y*1.22),p.y);float an=smoothstep(1.25,.45,abs(d.x))*smoothstep(uSo.z-.52,uSo.z+.18,p.y);c*=1.-an*uSo.w;c+=(h1(gl_FragCoord.xy)-.5)/255.;o=vec4(c,1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.warn('melena',gl.getShaderInfoLog(x));return x};
const pr=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('melena',gl.getProgramInfoLog(p));return null}const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const VT=`#version 300 es
precision highp float;uniform mat4 uVP;uniform vec4 uTi;uniform vec3 uTj;out vec2 vU;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vU=vec2(q.x,1.-q.y);vec2 p=vec2(-1.02+2.2*q.x,-.56+1.12*q.y)*uTi.z;float c=cos(uTi.w),s=sin(uTi.w);p=mat2(c,s,-s,c)*p;p.x=-p.x;gl_Position=uVP*vec4(uTi.xy+p,uTj.x,1);}`,FT=`#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uP;uniform vec3 uTj;void main(){vec4 c=texture(uP,vU);if(uTj.y>.5){o=vec4(vec3(.20,.05,.09)*c.a*uTj.z,c.a*uTj.z);return;}o=c;}`;
const PH=pr(VS,FS),PF=pr(VF,FF),PT=pr(VT,FT),HO=[null,null];if(!PH||!PF)return null;
/* ---- cabellos ---- */
let sem=9;const az=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},gau=()=>(az()+az()+az()-1.5)/1.5;
const tira=new Float32Array((SEG+1)*4);for(let i=0;i<=SEG;i++){const t=i/SEG;tira.set([t,-1,t,1],i*4)}
const ins=new Float32Array(NH*10);for(let i=0;i<NH;i++){const capa=az()<.42?0:az()<.55?1:2,x=az()*(NU-1),g=Math.min(NU-2,Math.floor(x)),u=x/(NU-1)*2-1,mec=Math.floor(x*2.2+capa*7);ins.set([g+capa*NU,g+1+capa*NU,x-g,u,gau(),gau(),az()*2-1,az(),((mec*37)%17)/17,az()],i*10)}
const va=gl.createVertexArray();gl.bindVertexArray(va);const b1=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b1);gl.bufferData(gl.ARRAY_BUFFER,tira,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const b2=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b2);gl.bufferData(gl.ARRAY_BUFFER,ins,gl.STATIC_DRAW);[[1,4,0],[2,4,16],[3,2,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(l,1)});gl.bindVertexArray(null);
/* ---- física de las guías ---- */
const P=new Float32Array(NG*NS*3),Q=new Float32Array(NG*NS*3),R0=new Float32Array(NG*NS*3),TX=new Float32Array(NG*NS*4);let hw=.6,cx=0,alto=2.35,Y0=1.22,DL=alto/(NS-1);
const reposo=()=>{DL=alto/(NS-1);for(let c=0;c<NL;c++)for(let i=0;i<NU;i++){const u=i/(NU-1)*2-1,g=c*NU+i;for(let j=0;j<NS;j++){const s=j/(NS-1),o=(g*NS+j)*3,es=1+.10*Math.sin(s*2.4)-.13*s*s;R0[o]=cx+u*hw*es+.02*Math.sin(u*9+c)*s;R0[o+1]=Y0-s*alto*(1-.05*u*u);R0[o+2]=Math.cos(u*1.45)*.34-c*.085-.16}}};
const E={hw,vel:0,mano:{x:0,y:0,vx:0,vy:0,on:0},vivo:3};
E.sitio=(x,ancho,arriba,largo)=>{cx=x;hw=ancho;Y0=arriba;alto=largo;reposo();P.set(R0);Q.set(R0);E.vivo=3};
const fis=(dt,t)=>{E.vel=Math.max(-1,Math.min(1,E.vel));const h=Math.min(dt,.033),g=-9.5*h*h,am=Math.pow(.935,h*60),M=E.mano;let mov=0;const vi=.55*h*h;
 for(let c=0,k=0;c<NG;c++){const u=(c%NU)/(NU-1)*2-1;const w=Math.sin(t*.55+u*1.8)*.6+Math.sin(t*1.13+u*3.1+c*.02)*.4;
  for(let j=0;j<NS;j++,k+=3){if(j<2){P[k]=Q[k]=R0[k];P[k+1]=Q[k+1]=R0[k+1];P[k+2]=Q[k+2]=R0[k+2];continue}
   const s=j/(NS-1),st=(.060*(1-s)*(1-s)+.016)*h*60;let vx=(P[k]-Q[k])*am,vy=(P[k+1]-Q[k+1])*am,vz=(P[k+2]-Q[k+2])*am;Q[k]=P[k];Q[k+1]=P[k+1];Q[k+2]=P[k+2];
   vx+=w*vi*s*.9+(R0[k]-P[k])*st*.5;vz+=(R0[k+2]-P[k+2])*st*.6+Math.cos(t*.8+u*2.)*vi*s*.35;vy+=g+E.vel*s*h*.10+(R0[k+1]-P[k+1])*st*.5;vx+=E.vel*h*.085*s*Math.sin(u*4.+c);
   if(M.on){const dx=P[k]-M.x,dy=P[k+1]-M.y,d=dx*dx+dy*dy;if(d<.09){const f=(1-d/.09)*(1-.3*((c/NU)|0));vx+=M.vx*h*.55*f+dx*.10*f;vy+=M.vy*h*.18*f;vz-=.012*f}}
   P[k]+=vx;P[k+1]+=vy;P[k+2]+=vz;const m=Math.abs(vx)+Math.abs(vy-g);if(m>mov)mov=m}}
 for(let it=0;it<5;it++)for(let c=0;c<NG;c++)for(let j=1;j<NS;j++){const b=(c*NS+j)*3,a=b-3;let dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2];const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-5,f=(l-DL)/l;if(j<3){P[b]-=dx*f;P[b+1]-=dy*f;P[b+2]-=dz*f}else{const q=f*.5;P[b]-=dx*q*1.5;P[b+1]-=dy*q*1.5;P[b+2]-=dz*q*1.5;P[a]+=dx*q*.5;P[a+1]+=dy*q*.5;P[a+2]+=dz*q*.5}}
 E.vel*=Math.pow(.90,h*60);M.vx*=.86;M.vy*=.86;return mov};
const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,NS,NG);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
const lin=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})},srgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>v/255)};
E.lin=lin;Object.defineProperty(E,'geo',{get:()=>({cx,hw,Y0,alto})});E.pelos=NH;E.densidad=1;E.gl=gl;
E.hasta=(x,y)=>[(x*2-1)*E.asp*E.cam,(1-y*2)*E.cam];/* de pantalla (0..1) a su sitio en la escena */
/* e: a,b colores [raíz,medio,punta], ma,mb mechas, tinte 0..1, lar, lar2, corte 0..1, onda, rizo, fondo [arriba,abajo] */
E.dibuja=(e,dt,t,sv=1)=>{if(gl.isContextLost())return;fis(dt,t);const W=cv.width,H=cv.height,asp=W/(H*sv);E.asp=asp;E.cam=1;for(let i=0,j=0;i<P.length;i+=3,j+=4){TX[j]=P[i];TX[j+1]=P[i+1];TX[j+2]=P[i+2]}
 gl.bindTexture(gl.TEXTURE_2D,tx);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NS,NG,gl.RGBA,gl.FLOAT,TX);
 const D=4.4,f=D,n=.5,z=12,VP=new Float32Array([f/asp,0,0,0,0,f*sv,0,0,0,-(1-sv),(z+n)/(n-z),-1,0,D*(1-sv),2*z*n/(n-z)-D*(z+n)/(n-z),D]);VP[8]=0;
 /* cámara en (0,0,D) mirando a -z: clip.w = D - z */
 gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.useProgram(PF.p);gl.uniform2f(PF.u.uR,W,H);gl.uniform3fv(PF.u.uF,srgb(e.fondo[0]));gl.uniform3fv(PF.u.uF2,srgb(e.fondo[1]));const lf=e.lar*(1-(e.corte||0))+Math.min(e.lar,e.lar2)*(e.corte||0);gl.uniform4f(PF.u.uSo,cx,hw,(Y0-alto*lf)*sv+(1-sv),.17);gl.drawArrays(gl.TRIANGLES,0,3);
 const tj=(i,z,an,so)=>{if(!HO[i]||!e.tij)return;gl.useProgram(PT.p);gl.uniformMatrix4fv(PT.u.uVP,false,VP);gl.uniform4f(PT.u.uTi,e.tij.x-(so?.05:0),e.tij.y-(so?.06:0),e.tij.k,an);gl.uniform3f(PT.u.uTj,z,so?1:0,.22);gl.uniform1i(PT.u.uP,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,HO[i]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,tx)};
 if(e.tij)tj(1,-.5,-e.tij.a+(e.tij.g||0));
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PH.p);const u=PH.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform2f(u.uPx,2/W,2/H);gl.uniform3f(u.uCam,0,0,D);gl.uniform1i(u.uP,0);gl.uniform1f(u.uLar,e.lar);gl.uniform1f(u.uLar2,e.lar2);gl.uniform1f(u.uCorte,e.corte||0);gl.uniform1f(u.uOnda,e.onda);gl.uniform1f(u.uRizo,e.rizo||0);gl.uniform1f(u.uFor,e.forma||0);gl.uniform1f(u.uT,t);gl.uniform1f(u.uCaida,1.55);gl.uniform1f(u.uAn,e.an||.80*Math.max(.8,H/1100)/Math.sqrt(E.densidad));
 gl.uniform3fv(u.uA,e.a.flat());gl.uniform3fv(u.uB,e.b.flat());gl.uniform1f(u.uTinte,e.tinte);gl.uniform1f(u.uMeA,e.ma||0);gl.uniform1f(u.uMeB,e.mb||0);gl.uniform1f(u.uExp,e.exp||1.25);
 const nh=Math.round(NH*E.densidad);gl.bindVertexArray(va);gl.uniform1f(u.uCae,0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SEG+1)*2,nh);if(e.corte>.001&&e.corte<1.6){gl.uniform1f(u.uCae,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SEG+1)*2,nh)}gl.bindVertexArray(null);if(e.tij){tj(0,.42,e.tij.a+(e.tij.g||0),1);tj(0,.42,e.tij.a+(e.tij.g||0))}};
E.hojas=L=>L.forEach((u,i)=>{const m=new Image();m.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);HO[i]=t;E.vivo=3};m.src=u});
reposo();P.set(R0);Q.set(R0);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();op.pierde&&op.pierde()});return E};
