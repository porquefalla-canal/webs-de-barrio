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
/* botón que enseña u oculta los alérgenos de una lista */
const alerg=(b,l,nota)=>{const n=b.nextElementSibling;n.textContent=nota;b.onclick=()=>{const v=l.classList.toggle('ver-al');b.setAttribute('aria-expanded',v);b.textContent=v?'Ocultar alérgenos':'Ver alérgenos';n.hidden=!v}};

{
const D=[
{s:"Para picar",n:"Almejas a la marinera",d:"Vino blanco, ajo y perejil. Con pan para mojar.",p:"15,00",a:["moluscos","sulfitos"],m:1,i:"almejas"},
{s:"Para picar",n:"Gambas al ajillo",d:"En cazuela de barro, con guindilla.",p:"14,00",g:1,a:["crustáceos"],m:1,i:"gambas"},
{s:"Para picar",n:"Pan de cristal con tomate",d:"Aceite de arbequina y sal en escamas.",p:"4,50",v:1,a:["gluten"]},
{s:"Para picar",n:"Croquetas de calamar en su tinta",d:"Seis unidades, muy cremosas.",p:"9,00",a:["gluten","lácteos","huevo","moluscos"],m:1},
{s:"Para picar",n:"Pimientos de Padrón",d:"Unos pican y otros no.",p:"7,00",v:1,g:1},
{s:"Para picar",n:"Tomate y ventresca",d:"Tomate de huerta, cebolla tierna y bonito.",p:"13,50",g:1,a:["pescado"]},
{s:"Del mar",n:"Paella de marisco",d:"Para dos personas o más. Precio por persona.",p:"19,50",g:1,a:["crustáceos","moluscos"],m:1,i:"arroz"},
{s:"Del mar",n:"Salmón a la brasa",d:"Con tabulé de hierbas y crema de limón.",p:"17,00",a:["pescado","gluten"],i:"salmon"},
{s:"Del mar",n:"Pescado del día a la espalda",d:"Lubina, dorada o rodaballo, según la lonja.",p:"Al peso",g:1,a:["pescado"],i:"lonja"},
{s:"Del mar",n:"Pulpo a la brasa",d:"Sobre puré de patata y pimentón de la Vera.",p:"22,00",g:1,a:["moluscos","lácteos"],m:1},
{s:"De la brasa",n:"Entraña con patatas",d:"Poco hecha, con chimichurri de la casa.",p:"18,00",g:1,i:"entrecot"},
{s:"De la brasa",n:"Verduras a la llama",d:"De temporada, con romesco casero.",p:"14,00",v:1,a:["frutos secos"]},
{s:"De la brasa",n:"Secreto ibérico",d:"Con patatas panaderas y piquillo.",p:"18,00",g:1},
{s:"Postres",n:"Tarta de queso al horno",d:"Con compota de arándanos.",p:"6,50",v:1,a:["lácteos","huevo","gluten"],i:"queso"},
{s:"Postres",n:"Torrija caramelizada",d:"Con helado de vainilla.",p:"6,50",v:1,a:["gluten","lácteos","huevo"]},
{s:"Postres",n:"Sorbete de limón y cava",d:"Ligero y muy frío.",p:"5,00",v:1,g:1,a:["sulfitos"]},
{s:"Bebidas",n:"Albariño",d:"Copa 4,50 €, botella 24 €.",p:"4,50",v:1,g:1,a:["sulfitos"]},
{s:"Bebidas",n:"Vermut de grifo",d:"Con piel de naranja y aceituna.",p:"3,50",v:1,g:1,a:["sulfitos"]},
{s:"Bebidas",n:"Caña",d:"De barril.",p:"2,50",v:1,a:["gluten"]},
{s:"Bebidas",n:"Limonada de la casa",d:"Hierbabuena y jengibre.",p:"3,50",v:1,g:1}];
const X=[...new Set(D.map(x=>x.s))];let sec=X[0];const AP=new Set(),eu=p=>p+(/\d$/.test(p)?'\u00a0€':'');
const apunta=n=>{AP.has(n)?AP.delete(n):AP.add(n);draw();tres();aviso()},btn=(n,c)=>`<button type="button" class="${c}" data-ap="${esc(n)}" aria-pressed="${AP.has(n)}">${AP.has(n)?'Apuntado':'Apuntar para mi mesa'}</button>`;
const draw=()=>{$('tabs').innerHTML=X.map(s=>`<button type="button" role="tab" aria-selected="${s===sec}" tabindex="${s===sec?0:-1}" data-s="${s}">${s}</button>`).join('');const r=D.filter(x=>x.s===sec&&(!$('fveg').checked||x.v)&&(!$('fgf').checked||x.g)&&(!$('fmar').checked||!x.m));
 $('dishes').innerHTML=r.length?r.map(x=>{const q=[x.v&&'Vegetariano',x.g&&'Sin gluten'].filter(Boolean).join(', ');return`<article class="p${x.i?' f':''}">${x.i?`<img src="img/c-${x.i}.webp" alt="" loading="lazy" width="420" height="327">`:''}<h3>${esc(x.n)}</h3><span class="pr">${eu(x.p)}</span><p>${esc(x.d)}</p>${q?`<small>${q}</small>`:''}<span class="al">${x.a?'Contiene '+x.a.join(', ')+'.':'Sin alérgenos declarados.'}</span>${x.s==='Bebidas'?'':btn(x.n,'pi')}</article>`}).join(''):'<p style="padding:26px 0">En esta sección no hay platos con esos filtros. Quita alguno o mira otra sección.</p>'};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){sec=b.dataset.s;draw();$('tabs').querySelector('[aria-selected=true]').focus({preventScroll:true})}};$('tabs').onkeydown=e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;sec=X[(X.indexOf(sec)+k+X.length)%X.length];draw();$('tabs').querySelector('[aria-selected=true]').focus()};['fveg','fgf','fmar'].forEach(i=>$(i).onchange=draw);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ap]');if(!b)return;const n=b.dataset.ap,c=b.className;apunta(n);const x=[...document.querySelectorAll('[data-ap]')].find(q=>q.dataset.ap===n&&q.className===c);(x||$('go')).focus({preventScroll:true})});
const aviso=()=>{$('ap').hidden=!AP.size;$('ap').innerHTML=AP.size?'Apuntado para tu mesa: <br>'+[...AP].map(n=>`<button type="button" class="q" data-ap="${esc(n)}" aria-label="Quitar ${esc(n)}">${esc(n)} ×</button>`).join(''):'';calla($('f'))};
$('courses').innerHTML=[["Primeros",["Gazpacho andaluz","Garbanzos con bacalao","Fideuá de verduras"]],["Segundos",["Merluza a la gallega","Pollo de corral al ajillo","Berenjena gratinada"]],["Postres",["Flan casero","Fruta de temporada","Café o infusión"]]].map(([t,l])=>`<div><h3>${t}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');
$('mddf').textContent=dsem>=1&&dsem<=4?`Hoy ${DIAS[ahora.getDay()]}, a mediodía. Con pan y bebida.`:'De martes a viernes, a mediodía. Con pan y bebida.';alerg($('alb'),$('dishes'),'Alérgenos de ejemplo.');
/* ---- reserva ---- */
$('pax').innerHTML=[...Array(10)].map((_,i)=>`<option${i===1?' selected':''}>${i+1}</option>`).join('');
const C=[13,16.5],H=[[],[C],[C],[C,[20,23.5]],[C,[20,24]],[C,[20,24]],[[13,17]]],HS=[["13:00",0],["13:30",2],["14:00",2],["14:30",1],["15:00",0],["20:30",0],["21:00",1],["21:30",2],["22:00",1]],TX=["Hay sitio","Queda poco","Casi lleno"],NIV=[.40,.58,.76];let hora=null,quiere=null,turno=0,VISTA=[];
const dh=()=>{const v=$('dia').value,T=v&&H[(new Date(v+'T12:00').getDay()+6)%7],ce=v&&!T.length,ok=v&&!ce?validas(HS.map(x=>x[0]),v,H,1.5,1):[],L=v?HS.filter(x=>ok.includes(x[0])):HS,no=ce?`Los ${DIAS[new Date(v+'T12:00').getDay()].replace(/o$/,'os')} cerramos. Elige otro día.`:v&&!L.length?'Para ese día ya no quedan horas. Elige otro.':'';
 tope($('dia'),iso(mad()));$('dia').setCustomValidity(no);hora=L.some(x=>x[0]===quiere)?quiere:quiere||!L.length?null:L[0][0];$('hno').textContent=no||(hora?'':`Ese día no hay mesa a las ${quiere}. Elige otra hora.`);
 const G=[L.filter(x=>nh(x[0])<18),L.filter(x=>nh(x[0])>=18)];if(!G[turno].length&&G[1-turno].length)turno=1-turno;$('tur').innerHTML=['Comida','Cena'].map((n,i)=>G[i].length?`<button type="button" data-t="${i}" aria-pressed="${i===turno}">${n}</button>`:'').join('');VISTA=G[turno];
 $('hs').innerHTML=VISTA.map(([h,o])=>`<button type="button" aria-pressed="${h===hora}" data-h="${h}"><b>${h}</b><small>${TX[o]}</small></button>`).join('');$('nivel').hidden=!VISTA.length;const q=VISTA.find(x=>x[0]===hora);$('dice').textContent=q?`${hora}. ${TX[q[1]]}`:'';
 $('go').disabled=!hora;$('go').textContent=no?'Elige otro día':hora?`Reservar a las ${hora}`:'Elige una hora';nivel()};
const elige=h=>{quiere=h;calla($('f'));dh()};$('hs').onclick=e=>{const b=e.target.closest('button');if(b){elige(b.dataset.h);$('hs').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
$('tur').onclick=e=>{const b=e.target.closest('button');if(!b)return;turno=+b.dataset.t;const v=$('dia').value,ok=v?validas(HS.map(x=>x[0]),v,H,1.5,1):HS.map(x=>x[0]),l=ok.filter(h=>(nh(h)>=18)==!!turno);if(l.length&&!l.includes(hora))quiere=l[0];dh();const x=$('tur').querySelector('[aria-pressed=true]');x&&x.focus({preventScroll:true})};
$('f').addEventListener('submit',e=>{const a=hora;dh();if(a&&!hora&&$('dia').validity.valid){e.preventDefault();e.stopImmediatePropagation();calla($('f'));$('hno').textContent=`Las ${a} ya no se pueden reservar. Elige otra hora.`;$('hno').scrollIntoView({block:'center'})}},true);
/* ---- el agua de la reserva: una cuerda de muelles. La boya se puede arrastrar ---- */
const NV=$('nivel'),oc=$('ola'),ox=oc.getContext('2d'),NP=90,Y=new Float32Array(NP).fill(.4),VY=new Float32Array(NP),OB=new Float32Array(NP).fill(.4);let nw=1,nh_=1,nd=1,bx=null,bvx=0,nt=0,nact=false,nview=false,arr=null,ang=0;const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const colx=i=>{const b=$('hs').children[i];if(!b)return nw/2;const r=b.getBoundingClientRect(),n=NV.getBoundingClientRect();return r.left-n.left+r.width/2};
const nivel=()=>{if(!VISTA.length||!nw)return;const P=VISTA.map((v,i)=>[colx(i),NIV[v[1]]]);for(let i=0;i<NP;i++){const x=i/(NP-1)*nw;let k=0;while(k<P.length-1&&x>P[k+1][0])k++;const a=P[k],b=P[Math.min(P.length-1,k+1)],t=b[0]>a[0]?Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]))):0;OB[i]=x<P[0][0]?P[0][1]:a[1]+(b[1]-a[1])*t*t*(3-2*t)}if(quieto)Y.set(OB);nact=true;corre()};
const nmide=()=>{nw=NV.clientWidth;nh_=NV.clientHeight;nd=Math.min(2,devicePixelRatio||1);oc.width=nw*nd;oc.height=nh_*nd;nivel()};
const alt=x=>{const f=Math.max(0,Math.min(NP-1.001,x/nw*(NP-1))),i=Math.floor(f);return Y[i]+(Y[i+1]-Y[i])*(f-i)};
let npend=false,ntm=0;const corre=()=>{if(!npend&&nview){npend=true;requestAnimationFrame(npaso)}};
const npaso=t=>{npend=false;const dt=Math.min(.033,(t-nt)/1000||.016);nt=t;ntm+=dt;let e=0;if(!quieto)for(let s=0;s<3;s++){for(let i=0;i<NP;i++){const a=Y[Math.max(0,i-1)],b=Y[Math.min(NP-1,i+1)],f=(a+b-2*Y[i])*420+(OB[i]-Y[i])*22-VY[i]*2.3;VY[i]+=f*dt/3}for(let i=0;i<NP;i++){Y[i]+=VY[i]*dt/3;e=Math.max(e,Math.abs(VY[i]),Math.abs(OB[i]-Y[i]))}}
 const k=VISTA.findIndex(v=>v[0]===hora),tx=arr!==null?arr:k>=0?colx(k):bx;if(tx!==null&&tx!==undefined){if(bx===null||quieto)bx=tx;const a=(tx-bx)*60-bvx*11;bvx+=a*dt;bx+=bvx*dt;const i=Math.round(bx/nw*(NP-1));if(i>1&&i<NP-2&&Math.abs(bvx)>30){VY[i]+=Math.max(-.5,Math.min(.5,Math.abs(bvx)*.0007));VY[i-1]-=.02}e=Math.max(e,Math.abs(bvx)*.002,Math.abs(tx-bx)*.01)}
 const T=ntm,on=x=>quieto?0:(Math.sin(x*.012+T*1.25)*.010+Math.sin(x*.027-T*1.7)*.0055),sup=(x,o)=>nh_*(1-alt(Math.max(0,Math.min(nw,x)))-on(x+o)-(o?.028+.010*Math.sin(x*.009-T*.8):0)),x_=ox;x_.setTransform(nd,0,0,nd,0,0);x_.clearRect(0,0,nw,nh_);const capa=(o,g)=>{x_.beginPath();x_.moveTo(0,nh_);for(let x=0;x<=nw+6;x+=6)x_.lineTo(x,sup(x,o));x_.lineTo(nw,nh_);x_.closePath();x_.fillStyle=g;x_.fill()};
 let g=x_.createLinearGradient(0,0,0,nh_);g.addColorStop(0,'#8fdad6');g.addColorStop(1,'#1f8f98');capa(420,g);g=x_.createLinearGradient(0,nh_*.12,0,nh_);g.addColorStop(0,'#23a6a9');g.addColorStop(.42,'#08767f');g.addColorStop(1,'#00414b');capa(0,g);
 x_.save();x_.clip();x_.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=(i+.5)/7*nw+Math.sin(T*.17+i*2.1)*40,w=18+22*Math.abs(Math.sin(i*1.7+T*.11));const q=x_.createLinearGradient(0,nh_*.2,0,nh_*.95);q.addColorStop(0,'rgba(120,230,220,.09)');q.addColorStop(1,'rgba(120,230,220,0)');x_.fillStyle=q;x_.beginPath();x_.moveTo(x,0);x_.lineTo(x+w,0);x_.lineTo(x+w*2.2-nh_*.22,nh_);x_.lineTo(x-nh_*.30,nh_);x_.fill()}x_.restore();
 x_.beginPath();for(let x=0;x<=nw+6;x+=6)x_[x?'lineTo':'moveTo'](x,sup(x,0)+1.5);x_.strokeStyle='rgba(235,255,252,.75)';x_.lineWidth=2.5;x_.stroke();
 if(bx!==null&&bx!==undefined&&VISTA.length){const B=$('boya'),w=B.offsetWidth,h=B.offsetHeight,y=sup(bx,0),m=(sup(bx+22,0)-sup(bx-22,0))/44;ang+=((Math.atan(m)*.8+Math.max(-.35,Math.min(.35,bvx*.0011))+(quieto?0:Math.sin(T*1.3)*.045))-ang)*Math.min(1,dt*7);B.style.transform=`translate(${(bx-w/2).toFixed(1)}px,${(y-h*.66).toFixed(1)}px) rotate(${ang.toFixed(3)}rad)`;const D_=$('dice'),dw=D_.offsetWidth;D_.style.transform=`translate(${Math.max(10,Math.min(nw-dw-10,bx-dw/2)).toFixed(1)}px,${Math.max(0,y-h*.66-D_.offsetHeight-8).toFixed(1)}px)`;
  /* el agua tapa la parte de abajo de la boya */const c=Math.max(0,Math.min(100,(.66+.10)*100));B.style.clipPath=`inset(-10% -10% ${100-c}% -10%)`}
 if(!quieto&&nview)corre()};
new IntersectionObserver(([e])=>{nview=e.isIntersecting;if(nview){nmide();corre()}},{rootMargin:'120px'}).observe(NV);
const cerca=x=>{let m=0,d=1e9;for(let i=0;i<VISTA.length;i++){const q=Math.abs(colx(i)-x);if(q<d){d=q;m=i}}return VISTA[m]&&VISTA[m][0]};let pd=null;
NV.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,id:e.pointerId,m:0}});addEventListener('pointermove',e=>{if(!pd||e.pointerId!==pd.id)return;const dx=e.clientX-pd.x;if(!pd.m&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(e.clientY-pd.y))pd.m=1;if(pd.m){arr=Math.max(20,Math.min(nw-20,e.clientX-NV.getBoundingClientRect().left));const h=cerca(arr);if(h&&h!==hora)elige(h);corre()}},{passive:true});
const suelta=()=>{if(pd&&pd.m){arr=null;corre();const s=e=>{e.stopPropagation();e.preventDefault()};NV.addEventListener('click',s,{capture:true,once:true});setTimeout(()=>NV.removeEventListener('click',s,true),60)}pd=null};addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
dh();const VA=valida($('f'));$('dia').min=iso(ahora);alVolver(dh);$('dia').addEventListener('change',dh);horario(H,$('hours'));
enviado($('f'),()=>`Gracias, ${$('nombre').value.trim()}. En la web real, el restaurante recibiría tu mesa para ${$('pax').value} el ${fecha($('dia').value)} a las ${hora}${$('zona').selectedIndex?`, en ${$('zona').value.toLowerCase()}`:''}${$('com').value.trim()?` (${$('com').value.trim()})`:''}${AP.size?`, con esto apuntado: ${[...AP].join(', ')}`:''}, y te confirmaría por WhatsApp. En esta prueba no se envía nada.`);
/* ---- la orilla ---- */
const TRES=["Almejas a la marinera","Paella de marisco","Gambas al ajillo"],tres=()=>{$('tres').innerHTML=TRES.map((n,i)=>{const x=D.find(q=>q.n===n);return`<div class="et" id="et${i}"><b>${esc(n)}</b><span>${eu(x.p)}</span>${btn(n,'b').replace('para mi mesa','')}</div>`}).join('');etq()};
const R=document.documentElement,V=$('inicio'),cv=$('mar');let M=null,cw=1,ch=1,V0=1,vert=false,p=0,pa=0,t0=0,tm=6,pend=false,cal=1,ant_=0,tope_=0,mal_=0,lento=0,nf=0,act=0,PL=[],enMesa=false;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),s3=t=>t*t*(3-2*t),tr=(a,b)=>s3(cl((pa-a)/(b-a)));
const monta=()=>{const W=vert?3.4:7,h=W*V0/cw/2;if(vert){const x=-W*.255;PL=[[x,h*.55,.68,1.62,.2],[x,-.04,.74,1.62,-.1],[x-.02,-h*.61,.54,1.95,.15]]}else{const k=Math.min(1,cw/1280);PL=[[-2.25,.42,.80,1.62,.2],[-.05,.42,.98,1.62,-.1],[2.15,.42,.64,1.95,.15]];const a=h<1.9?.8:1;PL=PL.map(q=>[q[0],q[1],q[2]*a,q[3],q[4]])}};
const cam=()=>{const W=(vert?3.4:7)*(1+.035*Math.cos(pa*7));return[0,0,W]};
const etq=()=>{if(!M)return;const W=vert?3.4:7;PL.forEach((q,i)=>{const e=$('et'+i);if(!e)return;const px=cw/W,ui=$('p2').getBoundingClientRect(),y=V0/2-q[1]*px-ui.top+$('pega').getBoundingClientRect().top;if(vert){e.style.left=(cw/2+(PL[1][0]+PL[1][2]+.15)*px-ui.left)+'px';e.style.top=y+'px'}else{e.style.left=(cw/2+q[0]*px-ui.left)+'px';e.style.top=(y+(PL[1][2]+.16)*px)+'px'}})};
const lee=()=>{const r=V.getBoundingClientRect(),L=r.height-V0;p=cl(-r.top/L);if(M){$('p0').classList.toggle('no',p>.085);$('p1').classList.toggle('no',p<.245||p>.425);$('p2').classList.toggle('no',p<.60||p>.815);$('cab').classList.toggle('mar',p>.16&&p<.50)}$('cab').classList.toggle('lleno',M?p>.93:r.bottom<V0*.9);$('fija').classList.toggle('on',(M?p>.99:r.bottom<V0*.5)&&!enMesa);if(r.bottom>0)des()};
new IntersectionObserver(([e])=>{enMesa=e.isIntersecting;lee()}).observe($('reservar'));
const des=()=>{act=performance.now();sigue()},sigue=()=>{if(!pend&&M){pend=true;requestAnimationFrame(paso)}};
const mide=()=>{const s=document.createElement('i');s.style.cssText='position:absolute;height:100svh;visibility:hidden';document.body.append(s);V0=s.offsetHeight||innerHeight;s.remove();cw=$('pega').clientWidth;ch=$('pega').clientHeight;vert=cw<=860||cw/V0<.86;if(M){const d=Math.min(devicePixelRatio||1,vert?1.7:1.35)*cal;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);monta();etq()}lee()};
const paso=t=>{pend=false;if(!M||document.hidden)return;const q=t-act;if(q>900&&t-t0<31)return sigue();const cr_=(t-t0)/1000||.016,dt=Math.min(.05,cr_);t0=t;tm+=dt;pa+=(p-pa)*(1-Math.exp(-dt*8));
 const W=cam(),h=W[2]*ch/cw/2,dir=vert?[.119,.993]:[-.944,.330],ex=Math.abs(dir[0])*W[2]/2+Math.abs(dir[1])*h,m0=vert?-h*.36:-.75,m1=ex+8.2,m2=-ex-(vert?.25:-.35);const su=tr(.05,.26),ba=tr(.42,.62),mar=m0+(m1-m0)*su+(m2-m1)*ba,dy=(ch-V0)/2*W[2]/cw;
 M.dibuja({dir,cam:[0,-dy,W[2]],mar,moj:pa>.30?ex+9:mar+.42,bla:pa>.82?-ex-1.6+(2*ex+5.2)*tr(.82,.985):-99,platos:pa>.43?PL:[],pa:s3(cl((pa-.43)/.07))},tm);
 lento+=cr_>.25?dt:cr_;if(++nf>=30){const m=lento/nf;nf=lento=0;if(!window.__pinta&&q<900){if(m>.027&&cal>.42&&!tope_){if(ant_&&m>ant_*.88){tope_=1;cal=Math.min(1,cal/.80)}else{ant_=m;cal*=.80}mide()}else if(m>.075&&++mal_>1)return quita()}}
 if(V.getBoundingClientRect().bottom>0)sigue()};
const irA=id=>{const d=$(id);let y=d.getBoundingClientRect().top+scrollY-(id==='inicio'||id==='menu'?0:40);if(id==='menu'&&M){const r=V.getBoundingClientRect();y=r.top+scrollY+(r.height-V0)*.32}else if(id==='carta'&&M)y=d.getBoundingClientRect().top+scrollY-20;const l=quieto||Math.abs(y-scrollY)>innerHeight*2.6;scrollTo({top:y,behavior:l?'instant':'smooth'});const x=id==='menu'?$('p1'):d;x.tabIndex=-1;x.focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const i=a.getAttribute('href').slice(1);if(!$(i))return;e.preventDefault();irA(i)});
const quita=()=>{M=null;R.classList.remove('vivo');for(const i of[0,1,2])$('p'+i).classList.remove('no');document.querySelectorAll('.et').forEach(e=>e.style.cssText='')};
draw();tres();aviso();if(!quieto){R.classList.add('vivo');M=Marea(cv,{pierde:quita,cambia:des});if(M){if('scrollRestoration'in history)history.scrollRestoration='manual';M.platos('img/platos.webp');mide();pa=p;des()}else quita()}else quita();
addEventListener('scroll',lee,{passive:true});let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if($('pega').clientWidth!==cw||!M)mide();else lee();nmide()},90)});document.addEventListener('visibilitychange',()=>{des();corre()});document.fonts&&document.fonts.ready.then(()=>{nmide();etq()});lee();window.__mar={get M(){return M},salta(){pa=p}};
}
