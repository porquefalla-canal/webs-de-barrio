const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
/* hora de Valencia, esté donde esté quien mira la web */
const mad=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Madrid',hourCycle:'h23'}));
const FES=['01-01','01-06','03-19','05-01','08-15','10-09','10-12','11-01','12-06','12-08','12-25'];
const ahora=mad(),dsem=(ahora.getDay()+6)%7,horaN=ahora.getHours()+ahora.getMinutes()/60;
const p2=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,May=s=>s[0].toUpperCase()+s.slice(1);
const eur=v=>v.toFixed(2).replace('.',',')+' €',hh=h=>`${Math.floor(h)%24}:${p2(Math.round(h%1*60))}`;
/* H: 7 días desde lunes; cada día es una lista de tramos [abre,cierra] (cierra puede pasar de 24) */
const estado=H=>{const ay=H[(dsem+6)%7];for(const[,b]of ay)if(b>24&&horaN<b-24)return{ab:true,t:`Abierto hasta las ${hh(b)}`};
 for(const[a,b]of H[dsem])if(horaN>=a&&horaN<b)return{ab:true,t:`Abierto hasta las ${hh(b)}`};
 for(const[a]of H[dsem])if(horaN<a)return{ab:false,t:`Abre hoy a las ${hh(a)}`};
 for(let i=1;i<8;i++){const d=H[(dsem+i)%7];if(d.length)return{ab:false,t:`Cerrado. Abre ${i===1?'mañana':'el '+DIAS[((dsem+i)%7+1)%7]} a las ${hh(d[0][0])}`}}return{ab:false,t:'Cerrado'}};
const horario=(H,el)=>{const f=d=>d.length?d.map(([a,b])=>`${hh(a)} a ${hh(b)}`).join('<br>'):'Cerrado',D=i=>DIAS[(i+1)%7],fila=(n,t,c)=>`<tr${c?' class="hoy"':''}><td>${n}</td><td>${t}</td></tr>`;let o='';
 if(el.classList.contains('junto')){o=fila('Hoy, '+D(dsem),f(H[dsem]),1);for(let i=0;i<7;){let j=i;while(j<6&&f(H[j+1])===f(H[i]))j++;o+=fila(May(D(i))+(j>i?(j===i+1?' y ':' a ')+D(j):''),f(H[i]));i=j+1}}
 else o=H.map((d,i)=>fila(May(D(i))+(i===dsem?', hoy':''),f(d),i===dsem)).join('');el.innerHTML='<tbody>'+o+'</tbody>'};
const calla=f=>{const o=f.querySelector('.ok');if(o)o.style.display='none'};
const enviado=(f,txt)=>{f.addEventListener('submit',e=>{e.preventDefault();const o=f.querySelector('.ok');o.textContent=txt();o.style.display='block';o.scrollIntoView({block:'nearest'})});f.addEventListener('input',()=>calla(f))};
/* primer y último día que se pueden elegir. Solo se tocan si cambian: reescribirlos borra la fecha a medio teclear */
const tope=(e,a,b)=>{if(e.min!==a)e.min=a;if(b&&e.max!==b)e.max=b};
/* un nombre lleva alguna letra; un teléfono, nueve cifras de aquí o el prefijo de otro país. telN lo devuelve limpio (+34600123123) o vacío */
const nomOk=s=>/\p{L}/u.test(s),telN=s=>{s=s.trim();if(!/^(\+|00)?[\d\s().\-]+$/.test(s))return'';const c=s.replace(/\(0\)/,'').replace(/[\s().\-]/g,'').replace(/^00/,'+').replace(/^(?=34[6-9]\d{8}$)/,'+').replace(/^(?=[6-9]\d{8}$)/,'+34');return(/^\+34/.test(c)?/^\+34[6-9]\d{8}$/:/^\+[1-9]\d{7,14}$/).test(c)?c:''};
/* comprueba el formulario al enviarlo: cada fallo se explica junto a su campo, en el idioma de la página, y no se borra nada. R: {campo: valor => aviso} */
const valida=(f,R={})=>{f.noValidate=true;const G={nombre:v=>nomOk(v)?'':'Escribe tu nombre.',tel:v=>telN(v)?'':'Escribe un teléfono completo: nueve cifras, o con el prefijo si es de otro país.',...R};
const fallo=e=>{const m=G[e.id]&&G[e.id](e.value),v=e.validity;if(m)return m;if(!e.willValidate||v.valid)return'';if(v.customError)return e.validationMessage;if(e.type==='date'){if(v.rangeUnderflow)return`Elige un día a partir del ${fecha(e.min)}.`;if(v.rangeOverflow)return`Elige un día hasta el ${fecha(e.max)}.`;return'Elige un día.'}return e.tagName==='SELECT'?'Elige una hora.':'Falta este dato.'};
const mira=e=>{const m=fallo(e);let s=$('e-'+e.id);if(!m){s&&s.remove();e.removeAttribute('aria-invalid');return true}if(!s){s=document.createElement('small');s.className='err';s.id='e-'+e.id;(e.closest('label')||e.parentElement).append(s)}s.textContent=m;e.setAttribute('aria-invalid','true');return false};
const campos=()=>[...f.elements].filter(e=>e.id&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName));
f.addEventListener('submit',e=>{const mal=campos().filter(x=>!mira(x));if(!mal.length)return;e.preventDefault();e.stopImmediatePropagation();calla(f);mal[0].focus()},true);
for(const t of['input','change'])f.addEventListener(t,()=>campos().forEach(x=>x.hasAttribute('aria-invalid')&&mira(x)));return i=>mira($(i))};
const soloAbierto=(i,H)=>i.addEventListener('change',()=>{const v=i.value,c=v&&!H[(new Date(v+'T12:00').getDay()+6)%7].length;i.setCustomValidity(c?'Ese día está cerrado. Elige otro.':'');if(c)i.reportValidity()});
/* horas de una lista que valen ese día: dentro de un turno, «fin» horas antes de cerrar y «ya» horas después de ahora */
const nh=t=>{const[h,m]=t.split(':');return +h+m/60},validas=(T,v,H,fin,ya)=>{const n=mad(),y=v===iso(n)?n.getHours()+n.getMinutes()/60+ya:-1,R=H[(new Date(v+'T12:00').getDay()+6)%7];return T.filter(t=>R.some(([a,b])=>nh(t)>=a&&nh(t)<=b-fin)&&nh(t)>=y)};
const alVolver=f=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)f()});
/* día y hora: la lista solo ofrece las horas de ese día; si la elegida deja de valer, se pide otra */
const porHorario=(D,S,H,{fin=.5,ya=.5}={})=>{const T=[...S.options].map(o=>o.value);S.required=true;
const pon=()=>{const v=D.value,L=v?validas(T,v,H,fin,ya):T,a=S.value,c=v&&!H[(new Date(v+'T12:00').getDay()+6)%7].length;S.innerHTML=(L.includes(a)?'':'<option value="">Elige hora</option>')+L.map(t=>`<option>${t}</option>`).join('');S.value=L.includes(a)?a:'';D.setCustomValidity(c?'Ese día está cerrado. Elige otro.':L.length?'':'Para ese día ya no quedan horas. Elige otro.')};
D.min=iso(ahora);D.addEventListener('change',()=>{pon();if(!D.validity.valid)D.reportValidity()});alVolver(pon);pon();return pon};
/* sin selector de día: se ofrece el primer día con horas y la etiqueta dice cuál es */
const proximo=(S,H,E,txt,{fin=.5,ya=.5,pronto}={})=>{const T=[...S.options].map(o=>o.value);const pon=()=>{const a=S.value;for(let i=0;i<8;i++){const d=mad();d.setDate(d.getDate()+i);const L=validas(T,iso(d),H,fin,ya);if(!L.length)continue;const y=!i&&pronto&&estado(H).ab;S.innerHTML=(y?`<option>${pronto}</option>`:'')+L.map(t=>`<option>${t}</option>`).join('');S.value=y&&(a===pronto||!L.includes(a))?pronto:L.includes(a)?a:L[0];S.dataset.dia=i===0?'hoy':i===1?'mañana':'el '+DIAS[d.getDay()];E.textContent=txt(S.dataset.dia);return}};alVolver(pon);pon()};
const fecha=v=>v?v.split('-').reverse().join('/'):'';
{
const COL=[["nat","Castaño","","#1c0d07","#43230f","#7d4f29",.22],["cobre","Cobre","completo","#34100a","#7f3015","#c0714a",.18],["miel","Miel","mechas","#33200f","#83592c","#ecd09a",1],["lila","Lila","fantasia","#43296a","#8161ba","#d2bdf2",.2],["rosa","Rosa","fantasia","#6e1239","#c93a72","#ffa9c7",.2]];
const LAR=[["larga","Larga",1,""],["media","Media melena",.56,"corte"],["corta","Corta",.37,"corte"]],ACA=[["lisa","Lisa",0,0,""],["ondas","Con ondas",1,0,"ondas"],["rizo","Con tu rizo",1,1,""]];
const SV=[["corte","Corte","Corte y peinado",45,28],["cortec","Corte","Corte de caballero",30,16],["infantil","Corte","Corte infantil",30,12],["color","Color","Color de raíz",90,42],["completo","Color","Color completo",120,65],["mechas","Color","Mechas balayage",150,85],["fantasia","Color","Color fantasía",180,95],["ondas","Peinado y cuidado","Ondas y semirrecogido",45,30],["evento","Peinado y cuidado","Recogido para evento",60,45],["hidra","Peinado y cuidado","Tratamiento hidratante",30,20]].map(([id,c,n,m,p])=>({id,c,n,m,p})),sv=i=>SV.find(x=>x.id===i);
const ST=[["any","Quien antes pueda",""],["laura","Laura","Color y balayage","Mechas y rubios naturales."],["marta","Marta","Peinados y novias","Recogidos, ondas y peinados para eventos."],["sara","Sara","Corte y rizo","Cortes con forma y pelo rizado."]].map(([id,n,r,d])=>({id,n,r,d}));
const L=[["l-ondas","Ondas",["ondas"]],["l-lila","Lila ceniza",["fantasia"]],["l-afro","Rizo natural",["corte","hidra"],"sara"],["l-rosa","Rosa entero",["fantasia"]],["l-arco","Arcoíris",["fantasia"]]];
const T=[[10,20],[10,20],[10,20],[10,21],[9,15]],HR={2:T[0],3:T[1],4:T[2],5:T[3],6:T[4]};
/* ---- la cita: uno o varios servicios seguidos, con la misma persona ---- */
const hoy=new Date(ahora);hoy.setHours(0,0,0,0);const DAYS=[...Array(21)].map((_,i)=>{const d=new Date(hoy);d.setDate(d.getDate()+i);return d});
const S={sv:["corte"],st:"any",day:null,time:null,tono:"",largo:""};const mins=()=>S.sv.reduce((a,i)=>a+sv(i).m,0),pvp=()=>S.sv.reduce((a,i)=>a+sv(i).p,0),dur=m=>m<60?`${m} minutos`:`${Math.floor(m/60)} h${m%60?` y ${m%60} min`:''}`;
const ocup=(k,s,t)=>{let h=0;for(const c of k+s+t)h=(h*31+c.charCodeAt(0))%997;return h%5===0},abre=d=>FES.includes(iso(d).slice(5))?null:HR[d.getDay()];
const libres=(d,st=S.st)=>{const r=abre(d);if(!r)return[];const m=mins(),o=[],lleno=(k,s,t)=>{for(let u=t;u<t+m;u+=30)if(ocup(k,s,hh(u/60)))return true;return false};for(let t=r[0]*60;t+m<=r[1]*60;t+=30){const k=iso(d);if((k===iso(hoy)&&t<=horaN*60+20)||(st==="any"?ST.slice(1).every(s=>lleno(k,s.id,t)):lleno(k,st,t)))continue;o.push(hh(t/60))}return o};
const cuando=d=>{const n=Math.round((d-hoy)/864e5);return n===0?'Hoy':n===1?'Mañana':May(DIAS[d.getDay()])+' '+d.getDate()},cabe=()=>{const a=DAYS.find(x=>iso(x)===S.day);if(!a||!libres(a).length){const d=DAYS.find(x=>libres(x).length);S.day=d?iso(d):iso(DAYS.find(abre))}};
const draw=()=>{calla($('f'));{const o=[];for(const d of DAYS){let n=0;for(const l of libres(d))if(o.length<3&&n<1){o.push([d,l]);n++}}$('pron').innerHTML=o.map(([d,l])=>`<button type="button" data-d="${iso(d)}" data-t="${l}">${cuando(d)}, ${l}</button>`).join('')}
 $('svc').innerHTML=["Corte","Color","Peinado y cuidado"].map(c=>`<div><h3>${c}</h3>${SV.filter(s=>s.c===c).map(s=>`<button type="button" aria-pressed="${S.sv.includes(s.id)}" data-svc="${s.id}"><span>${esc(s.n)}</span><small>${s.m} min</small><b>${s.p} €</b></button>`).join('')}</div>`).join('');
 $('who').innerHTML=ST.map(s=>`<button type="button" aria-pressed="${S.st===s.id}" data-st="${s.id}">${esc(s.n)}${s.r?`<small>${esc(s.r)}</small>`:''}</button>`).join('');
 const sc=$('days').scrollLeft;$('days').innerHTML=DAYS.map(d=>`<button type="button" data-day="${iso(d)}" aria-pressed="${S.day===iso(d)}"${abre(d)?'':' disabled'} aria-label="${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}">${May(DIAS[d.getDay()].slice(0,3))}<b>${d.getDate()}</b>${MESES[d.getMonth()].slice(0,3)}</button>`).join('');$('days').scrollLeft=sc;
 const d=DAYS.find(x=>iso(x)===S.day),h=S.sv.length?libres(d):[];if(S.time&&!h.includes(S.time))S.time=null;
 $('slots').innerHTML=h.length?h.map(l=>`<button type="button" data-t="${l}" aria-pressed="${S.time===l}">${l}</button>`).join(''):`<p style="grid-column:1/-1">${S.sv.length?'Ese día no queda un hueco tan largo. Prueba con otro día o con otra persona.':'Elige antes qué te hacemos.'}</p>`;
 const st=ST.find(x=>x.id===S.st),q=S.sv.map(i=>{const s=sv(i);return`<b>${esc(s.n)}</b>${s.c==='Color'&&S.tono?`, tono ${S.tono}`:''}${s.c==='Corte'&&S.largo?`, ${S.largo}`:''}`});
 $('frase').innerHTML=S.sv.length?`${q.length>1?q.slice(0,-1).join('; ')+'; y '+q[q.length-1]:q[0]}${S.st==='any'?'':` con <b>${st.n}</b>`}, el <b>${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}</b>${S.time?` a las <b>${S.time}</b>`:''}. Dura ${dur(mins())} y cuesta <b>${pvp()} €</b>.`:'Elige al menos un servicio.';
 $('go').disabled=!S.time||!S.sv.length;$('go').textContent=S.time?'Reservar esta cita':S.sv.length?'Elige una hora':'Elige un servicio'};
$('pasos').onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;let q='';if(D.svc){const s=sv(D.svc);S.sv=S.sv.includes(s.id)?S.sv.filter(i=>i!==s.id):[...S.sv.filter(i=>sv(i).c!==s.c),s.id].sort((a,b)=>SV.indexOf(sv(a))-SV.indexOf(sv(b)));if(s.c==='Color')S.tono='';if(s.c==='Corte')S.largo='';if(S.sv.length)cabe();q=`[data-svc="${D.svc}"]`}if(D.st){S.st=D.st;cabe();q=`[data-st="${D.st}"]`}if(D.d){S.day=D.d;S.time=D.t;q=`#slots [data-t="${D.t}"]`}else if(D.t){S.time=D.t;q=`#slots [data-t="${D.t}"]`}if(D.day){S.day=D.day;S.time=null;q=`[data-day="${D.day}"]`}draw();const x=q&&$('pasos').querySelector(q);x&&x.focus({preventScroll:true})};
$('tira').innerHTML=L.map(([i,n,s])=>`<button type="button" class="look" data-i="${i}"><img src="img/${i}.webp" alt="" loading="lazy" width="700" height="933"><span>${n}<b>${s.reduce((a,x)=>a+sv(x).p,0)} €</b></span><small>${s.map(x=>sv(x).n).join(' y ')}</small></button>`).join('');
$('tira').onclick=e=>{const b=e.target.closest('.look');if(b){const l=L.find(x=>x[0]===b.dataset.i);S.sv=[...l[2]];S.st=l[3]||'any';S.tono=S.largo='';S.time=null;cabe();draw();irA('reservar')}};
$('people').innerHTML=ST.slice(1).map(s=>`<div><dt>${s.n}</dt><dd>${esc(s.d)}</dd></div>`).join('');horario([[],[T[0]],[T[1]],[T[2]],[T[3]],[T[4]],[]],$('hours'));
/* ---- el cambio: color, largo y acabado. Cada elección trae su servicio ---- */
const Q={c:1,l:1,a:1},tr_=['tr0'];const pinta=()=>{const c=COL[Q.c],l=LAR[Q.l],a=ACA[Q.a],s=i=>{const x=sv(i);return`<b>${x.n}</b>, ${dur(x.m)}, ${x.p} €.`};
 $('mu').innerHTML=COL.map((x,i)=>`<button type="button" data-i="${i}" style="--a:${x[3]};--b:${x[4]};--c:${x[5]}" aria-label="${x[1]}" aria-pressed="${i===Q.c}"></button>`).join('');$('l1').innerHTML=c[2]?`${c[1]}. ${s(c[2])}`:'Castaño, tu color de siempre. Sin tinte.';
 $('lar').innerHTML=LAR.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===Q.l}">${x[1]}</button>`).join('');$('l2').innerHTML=l[3]?s(l[3]):'Te la dejas larga. Sin corte.';
 $('aca').innerHTML=ACA.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===Q.a}">${x[1]}</button>`).join('');$('l3').innerHTML=a[4]?s(a[4]):a[0]==='rizo'?'Corte pensado para rizo, con Sara.':'Secado liso, incluido con el corte.';
 const I=lleva();$('idea').innerHTML=I.length?I.map(i=>{const x=sv(i);return`<li><span>${x.n}${x.c==='Color'?`, ${c[1].toLowerCase()}`:''}</span><small>${x.m} min</small><b>${x.p} €</b></li>`}).join(''):'<li><span>Nada todavía. Sube y elige color, largo o acabado.</span></li>';const m=I.reduce((a,i)=>a+sv(i).m,0);$('mi').textContent=I.length?dur(m):'';$('eu').textContent=I.length?I.reduce((a,i)=>a+sv(i).p,0)+' €':''};
const lleva=()=>[LAR[Q.l][3],COL[Q.c][2],ACA[Q.a][4]].filter(Boolean);
const foco=(id,i)=>{const b=$(id).children[i];b&&b.focus({preventScroll:true})};
$('mu').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(i===Q.c)return;const de=Q.c;Q.c=i;pinta();foco('mu',i);if(M)An.t={k:0,a:de};else{const n=COL[i][0];$('fs').srcset=`img/mm-${n}.webp`;$('fi').src=`img/md-${n}.webp`}despierta()};
$('lar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(i===Q.l)return;const de=Q.l;Q.l=i;pinta();foco('lar',i);if(M)An.c=LAR[i][2]<LAR[de][2]?{k:0,a:LAR[de][2]}:{g:0,a:LAR[de][2]};despierta()};
$('aca').onclick=e=>{const b=e.target.closest('button');if(!b)return;Q.a=+b.dataset.i;pinta();foco('aca',Q.a);despierta()};
$('pide').addEventListener('click',()=>{const I=lleva();if(!I.length)return;S.sv=I;S.tono=COL[Q.c][2]?COL[Q.c][1].toLowerCase():'';S.largo=LAR[Q.l][3]?LAR[Q.l][1].toLowerCase():'';S.st=ACA[Q.a][0]==='rizo'?'sara':'any';S.time=null;cabe();draw()});$('otra').onclick=()=>irA('color');
cabe();draw();pinta();valida($('f'));enviado($('f'),()=>{const d=DAYS.find(x=>iso(x)===S.day);return`Gracias, ${$('nombre').value.trim()}. En la web real tu cita del ${DIAS[d.getDay()]} ${d.getDate()} a las ${S.time} quedaría guardada y te llegaría un recordatorio. En esta prueba no se guarda nada.`});
/* ---- la escena ---- */
const R=document.documentElement,V=$('inicio'),cv=$('pelo'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let M=null,An={t:null,c:null},p=0,pa=0,t0=0,sv_=1,cw=1,ch=1,V0=1,vert=false,pend=false,calma=0,onda=.72,rizo=0,forma=0,ult=0,ys=0,lento=0,nf=0,cal=1,ant_=0,tope_=0,tiempo=0,sA=1;
const r01=(a,b)=>Math.max(0,Math.min(1,(pa-a)/(b-a))),suv=t=>t*t*(3-2*t);
const PASOS=[[-1,.105],[.17,.335],[.38,.595],[.64,.775],[.825,2]];
const despierta=()=>{calma=0;if(!pend&&M){pend=true;requestAnimationFrame(paso)}};
const lee=()=>{const r=V.getBoundingClientRect(),L=r.height-V0;p=Math.max(0,Math.min(1,-r.top/L));if(M){PASOS.forEach(([a,b],i)=>$('p'+i).classList.toggle('no',p<a||p>b));M.vel+=Math.max(-.5,Math.min(.5,(scrollY-ys)*.004));ys=scrollY}$('cab').classList.toggle('lleno',r.bottom<V0*.95);$('fija').classList.toggle('on',r.bottom<V0*.6&&!enCita);if(r.bottom>0)despierta()};
let enCita=false;new IntersectionObserver(([e])=>{enCita=e.isIntersecting;lee()}).observe($('reservar'));
const coloca=()=>{const a=cw/V0;vert=cw<=860||a<.86;if(vert)M.sitio(0,a*.94,1.28,2.42);else M.sitio(a*.46,Math.min(a*.40,.80),1.30,2.42)};
const mide=()=>{cw=cv.clientWidth||innerWidth;ch=$('pega').clientHeight;const s=document.createElement('i');s.style.cssText='position:absolute;height:100svh;visibility:hidden';document.body.append(s);V0=s.offsetHeight||innerHeight;s.remove();if(M){const d=Math.min(devicePixelRatio||1,vert?2:1.75)*cal;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);coloca()}lee()};
const paso=t=>{pend=false;if(!M||document.hidden)return;const cr_=(t-t0)/1000||.016,dt=Math.min(.04,cr_);t0=t;tiempo+=dt;pa+=(p-pa)*(1-Math.exp(-dt*10));
 const ts=suv(r01(.12,.25)),cs=r01(.385,.56)*1.5,e={fondo:['#fdeaef','#f1bfcc'],exp:1.12,rizo:0};const col=i=>COL[i].slice(3,6).map(M.lin);
 if(An.t){An.t.k+=dt/1.5;if(An.t.k>=1)An.t=null}
 if(An.t){e.a=col(An.t.a);e.b=col(Q.c);e.ma=COL[An.t.a][6];e.mb=COL[Q.c][6];e.tinte=suv(An.t.k)}else{e.a=col(0);e.b=col(Q.c);e.ma=COL[0][6];e.mb=COL[Q.c][6];e.tinte=ts}
 const f=LAR[Q.l][2];if(An.c){if('k'in An.c){An.c.k+=dt/1.55;e.lar=An.c.a;e.lar2=f;e.corte=suv(Math.min(1,An.c.k))*1.5;if(An.c.k>=1)An.c=null}else{An.c.g+=dt/.8;e.lar=An.c.a+(f-An.c.a)*suv(Math.min(1,An.c.g));e.lar2=1;e.corte=0;if(An.c.g>=1)An.c=null}}else{e.lar=1;e.lar2=f;e.corte=f<1?cs:0}
 const A=ACA[Q.a],q=suv(r01(.60,.68)),qo=.72+(A[2]-.72)*q;onda+=(qo-onda)*(1-Math.exp(-dt*3.4));rizo+=(A[3]*q-rizo)*(1-Math.exp(-dt*3.4));forma+=((A[2]?q:0)-forma)*(1-Math.exp(-dt*3.4));e.forma=forma;e.onda=onda;e.rizo=rizo;
 /* las tijeras van justo donde está el corte y abren y cierran al avanzar */
 if(e.corte>0&&e.corte<1.42){const g=M.geo,u=e.corte*1.25*2-1,k=vert?.44:.54,y=g.Y0-g.alto*e.lar2*.985;e.tij={x:g.cx-u*g.hw+k*.52+(1-Math.min(1,e.corte*14))*1.2,y:y+.005,k,a:.07+.21*Math.abs(Math.sin(e.corte*15)),g:.03*Math.sin(e.corte*9)}}
 M.dibuja(e,dt,tiempo,Math.min(1,V0/ch));calma+=dt;lento+=cr_>.25?dt:cr_;if(++nf>=40){const m=lento/nf;nf=lento=0;if(!window.__pinta&&m>.026&&M.densidad>.35&&!tope_){if(ant_&&m>ant_*.88){tope_=1;M.densidad=1}else{ant_=m;M.densidad*=.78}}else if(!window.__pinta&&m>.030&&cal>.6&&!tope_){cal*=.82;mide()}}
 const act=An.t||An.c||Math.abs(p-pa)>.0004;if(V.getBoundingClientRect().bottom>0&&(act||calma<9))despiertaYa()};
const despiertaYa=()=>{if(!pend){pend=true;requestAnimationFrame(paso)}};
cv.addEventListener('pointermove',e=>{if(!M||!M.asp)return;const r=cv.getBoundingClientRect(),x=((e.clientX-r.left)/cw*2-1)*(cw/V0),y=1-(e.clientY-r.top)/V0*2,H=M.mano,t=performance.now();if(H.t&&t-H.t<120){const d=Math.max(8,t-H.t)/1000;H.vx=Math.max(-5,Math.min(5,(x-H.x)/d));H.vy=Math.max(-5,Math.min(5,(y-H.y)/d))}H.x=x;H.y=y;H.t=t;H.on=1;despierta()},{passive:true});for(const n of['pointerleave','pointerup','pointercancel'])cv.addEventListener(n,()=>{if(M)M.mano.on=0});
const irA=id=>{const d=$(id);let y=d.getBoundingClientRect().top+scrollY-(id==='inicio'?0:id==='color'?0:50);if(id==='color'){const r=V.getBoundingClientRect();y=M?r.top+scrollY+(r.height-V0)*.265:$('p1').getBoundingClientRect().top+scrollY-80}const l=quieto||Math.abs(y-scrollY)>innerHeight*2.4;scrollTo({top:y,behavior:l?'instant':'smooth'});const x=id==='color'?$('p1'):d;x.tabIndex=-1;x.focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const i=a.getAttribute('href').slice(1);if(!$(i))return;e.preventDefault();irA(i)});
const quita=()=>{M=null;R.classList.remove('vivo');for(let i=0;i<5;i++)$('p'+i).classList.remove('no');const n=COL[Q.c][0];$('fs').srcset=`img/mm-${n}.webp`;$('fi').src=`img/md-${n}.webp`};
if(!quieto){R.classList.add('vivo');M=Melena(cv,{pelos:innerWidth<=860?7600:10500,pierde:quita});if(M){if('scrollRestoration'in history)history.scrollRestoration='manual';M.hojas(['img/hoja-a.webp','img/hoja-b.webp']);mide();pa=p;despierta()}else quita()}else quita();
addEventListener('scroll',lee,{passive:true});let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(cv.clientWidth!==cw||!M)mide();else lee()},90)});document.addEventListener('visibilitychange',despierta);
window.__pelo={get M(){return M},salta(){pa=p;onda=ACA[Q.a][2]},An};lee();
}
