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
/* ---- el mostrador ---- */
const CO={entera:['entera',4.8,'1 kg.'],media:['media',2.6,'500 g. La otra mitad se la lleva otro.'],rebanadas:['en rebanadas',4.8,'1 kg, cortada. Cortarla no cuesta más.']};
const P=[["Panes","Hogaza de nueces","Harina integral, masa madre, agua, sal y nueces.",5.6,"nueces"],["Bollería","Croissant de mantequilla","27 capas de hojaldre.",1.8,"croissant"],["Panes","Baguette","Tres hornadas al día.",1.6,"baguette"],["Bollería","Caracola de canela","Masa brioche y azúcar glas.",2.4,"caracola"],["Bollería","Napolitana de chocolate","Con dos barritas de chocolate negro.",1.9,"napolitana"],["Tartas","Tarta de queso al horno","Cremosa por dentro. 8 raciones.",28,"queso"],["Tartas","Tarta de limón y merengue","Merengue tostado al soplete. 8 raciones.",24,"limon"]];
/* cada línea del encargo: h-corte (hogaza) o el número del producto */
const C={},nom=k=>k[0]==='h'?`Hogaza de masa madre, ${CO[k.slice(2)][0]}`:P[k][1],val=k=>k[0]==='h'?CO[k.slice(2)][1]:P[k][3];
let cat="Todo",corte='rebanadas',cant=1,hayCesta=false,enForm=false;
const draw=()=>{$('cats').innerHTML=["Todo","Panes","Bollería","Tartas"].map(c=>`<button type="button" aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join('');$('list').classList.toggle('corta',cat!=="Todo");
 $('list').innerHTML=P.map((x,i)=>[x,i]).filter(([x])=>cat==="Todo"||x[0]===cat).map(([x,i])=>`<article><img src="img/p-${x[4]}.webp" alt="${esc(x[1])}" loading="lazy" width="700" height="591"><div><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></div><div class="pie"><b>${eur(x[3])}</b><button type="button" class="mas" data-i="${i}" aria-label="Añadir ${esc(x[1])}">${C[i]?`Añadido (${C[i]})`:'Añadir'}</button></div></article>`).join('')};
const lineas=()=>Object.entries(C).filter(([,q])=>q>0).sort((a,b)=>(b[0][0]==='h')-(a[0][0]==='h'));
const cesta=()=>{const e=lineas(),n=e.reduce((a,[,q])=>a+q,0),t=e.reduce((a,[i,q])=>a+val(i)*q,0);
 $('ticket').innerHTML=e.length?e.map(([i,q])=>`<li><span>${esc(nom(i))}</span><span class="st"><button type="button" data-i="${i}" data-d="-1" aria-label="Quitar ${esc(nom(i))}">−</button><span>${q}</span><button type="button" data-i="${i}" data-d="1" aria-label="Añadir ${esc(nom(i))}">+</button></span><b>${eur(val(i)*q)}</b></li>`).join(''):'<li class="vac">Aún no has añadido nada. Elige en el mostrador y aparecerá aquí.</li>';
 $('tot').textContent=eur(t);$('barraT').textContent=`${n} ${n===1?'producto':'productos'}, ${eur(t)}`;hayCesta=n>0;$('cesta').textContent=n?`Encargo (${n})`:'Encargar';$('cesta').href=n?'#encargos':'#etiqueta';ver();turno()};
const ver=()=>$('barra').classList.toggle('on',hayCesta&&!enForm&&!enViaje);let enViaje=true;
new IntersectionObserver(([e])=>{enForm=e.isIntersecting;ver()}).observe($('encargos'));new IntersectionObserver(([e])=>{enViaje=e.isIntersecting;ver()},{rootMargin:'0px 0px -55% 0px'}).observe($('inicio'));
$('cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;draw();$('cats').querySelector(`[data-c="${cat}"]`).focus()}};
$('list').onclick=e=>{const b=e.target.closest('.mas');if(b){C[b.dataset.i]=(C[b.dataset.i]||0)+1;b.textContent=`Añadido (${C[b.dataset.i]})`;cesta()}};
$('ticket').onclick=e=>{const b=e.target.closest('button');if(b){const i=b.dataset.i,d=b.dataset.d;C[i]+=+d;if(C[i]<1)delete C[i];cesta();draw();const x=$('ticket').querySelector(`[data-i="${i}"][data-d="${d}"]`);x&&x.focus()}};
/* ---- la etiqueta: corte, precio y cantidad ---- */
const E=$('etiqueta'),pinta=()=>{const c=CO[corte];$('pre').textContent=eur(c[1]*cant);$('peso').textContent=cant>1?`${cant} × ${eur(c[1])}. ${c[2]}`:c[2];$('q').textContent=cant};
E.addEventListener('change',e=>{if(e.target.name==='corte'){corte=e.target.value;pinta();muestra(corte)}});E.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b){cant=Math.max(1,Math.min(12,cant+ +b.dataset.q));pinta()}});
E.addEventListener('submit',e=>{e.preventDefault();const k='h-'+corte;C[k]=(C[k]||0)+cant;$('ya').innerHTML=`Añadido: ${cant} ${cant>1&&corte!=='rebanadas'?CO[corte][0]+'s':CO[corte][0]}. <a href="#encargos">Ver encargo</a>`;cant=1;pinta();cesta()});
/* ---- horario, hornadas y plazos ---- */
const H=[[[7,14]],[[7,14],[17,20]],[[7,14],[17,20]],[[7,14],[17,20]],[[7,14],[17,20]],[[8,14]],[]];horario(H,$('hours'));$('estado').textContent=estado(H).t;
const HN=[[7,"Hogazas y barras"],[9.5,"Croissants y napolitanas"],[12,"Segunda hornada de baguettes"],[17,"Pan de la tarde"]],hoyH=HN.map(([h])=>H[dsem].some(([a,b])=>h>=a-1&&h<b)),si=HN.findIndex(([h],i)=>hoyH[i]&&h>horaN);
$('linea').innerHTML='<span class="hoy"></span>'+HN.map((x,i)=>`<button type="button" data-h="${x[0]}"><b>${hh(x[0])}</b><span>${x[1]}</span>${i===si?'<i>La próxima</i>':hoyH[i]&&x[0]<=horaN?'<i>Ya ha salido</i>':!hoyH[i]?'<i>Hoy no hay</i>':''}<small>Recoger a esta hora</small></button>`).join('');
{const T=HN.map(x=>x[0]).concat(20);let i=T.findIndex(t=>t>horaN);const v=H[dsem].length?(i<0?1:i===0?0:(i-1+(horaN-T[i-1])/(T[i]-T[i-1]))/4):0;$('linea').style.setProperty('--h',(v*100).toFixed(1)+'%')}
const FR=[[7,10],[10,14],[17,20]],tarta=()=>Object.keys(C).some(i=>i[0]!=='h'&&P[i][0]==='Tartas'),inicio=(v,h)=>new Date(v+'T00:00').getTime()+h*36e5;
const franjas=v=>{const T=H[(new Date(v+'T12:00').getDay()+6)%7],min=mad().getTime()+48*36e5;return FR.map(([a,b])=>{const t=T.find(([x,y])=>x<b&&y>a);return t&&[Math.max(a,t[0]),Math.min(b,t[1])]}).filter(f=>f&&(!tarta()||inicio(v,f[0])>=min)).map(([a,b])=>`${hh(a)} a ${hh(b)}`)};
const manana=n=>{const d=mad();d.setDate(d.getDate()+n);return iso(d)};
function turno(){const D=$('dia'),v=D.value,a=$('hora').value,L=v?franjas(v):FR.map(([a,b])=>`${hh(a)} a ${hh(b)}`),ce=v&&!H[(new Date(v+'T12:00').getDay()+6)%7].length;tope(D,manana(1));let n=1;while(!franjas(manana(n)).length)n++;const p=manana(n);$('plazo').textContent=tarta()?`Con tarta, puedes recoger desde el ${DIAS[new Date(p+'T12:00').getDay()]} ${+p.slice(8)}, de ${franjas(p)[0]}.`:'';
 $('hora').innerHTML=(L.includes(a)?'':'<option value="">Elige hora</option>')+L.map(x=>`<option>${x}</option>`).join('');$('hora').value=L.includes(a)?a:'';D.setCustomValidity(ce?'Ese día está cerrado. Elige otro.':v&&!L.length?'Las tartas necesitan 48 horas. Elige otro día.':'')}
/* tocar una hornada deja puesto el primer día que se puede recoger a esa hora */
$('linea').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const h=+b.dataset.h;for(let n=1;n<15;n++){const v=manana(n),i=franjas(v).find(x=>{const[a,z]=x.split(' a ').map(nh);return h>=a-1&&h<z});if(i){$('dia').value=v;turno();$('hora').value=i;break}}irA('encargos')};
$('f').addEventListener('submit',turno,true);const VA=valida($('f'));draw();$('dia').addEventListener('change',()=>{turno();if($('dia').value>'2000')VA('dia')});alVolver(turno);
$('f').addEventListener('submit',e=>{if(!hayCesta){e.preventDefault();e.stopImmediatePropagation();const o=$('f').querySelector('.ok');o.innerHTML='Tu encargo está vacío. <a href="#productos">Elige algo del mostrador</a>.';o.style.display='block'}});
enviado($('f'),()=>`Gracias, ${$('nombre').value.trim()}. En la web real, la panadería recibiría este encargo por WhatsApp: ${lineas().map(([i,q])=>`${q} × ${nom(i)}`).join(', ')}. Para el ${fecha($('dia').value)}, de ${$('hora').value}${$('com').value.trim()?'. '+$('com').value.trim():''}. Total, ${$('tot').textContent}. En esta prueba no se envía nada.`);
/* ---- la toma: una secuencia de fotogramas que avanza y retrocede con el dedo ---- */
const ANCHA=false,R=document.documentElement,V=$('inicio'),cv=$('pan'),x=cv.getContext('2d',{alpha:false}),N=80,NX=13,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData);
let jg='',B=[],bm=new Map(),pide=new Set(),act=0,obj=0,vis=0,w=0,h=0,sv=1,t0=0,cola=0,modo='viaje',X={v:NX-1,de:null,a:null,k:1},dir=1,ses=0;
const url=(t,i)=>`sec/${jg}-${t}${String(i).padStart(2,'0')}.webp`;
/* se guardan los archivos comprimidos; solo se tienen abiertos los que rodean al que se ve, para no llenar la memoria del móvil */
const abre=(k,u)=>{if(bm.has(k)||pide.has(k))return;pide.add(k);const s=ses,b=B[k]||(B[k]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}));b.then(q=>createImageBitmap(q)).then(m=>{pide.delete(k);if(s!==ses)return m.close();bm.set(k,m);despierta()}).catch(()=>{pide.delete(k);delete B[k]})};
const cuida=()=>{const c=Math.round(act*(N-1)),q=new Set();for(const d of[0,1,-1,2,3,-2,4,5,-3,6])q.add(Math.max(0,Math.min(N-1,c+d*dir)));for(const i of[0,N-1])q.add(i);for(const i of q)if(B[i])abre(i);
 if(act>.88||modo==='corte')for(let i=0;i<NX;i++)abre('x'+i,url('x',i));if(act>.88)abre('media',url('m',0));
 for(const[k,m]of bm)if(typeof k==='number'?!q.has(k)&&bm.size>14:act<.7&&modo==='viaje'){m.close();bm.delete(k)}};
const baja=async()=>{const s=ses,o=[];const ya=new Set();for(const p of[8,4,2,1])for(let i=0;i<N;i+=p)if(!ya.has(i)){ya.add(i);o.push(i)}ya.has(N-1)||o.push(N-1);o.splice(3,0,N-1);let j=0;const uno=async()=>{while(j<o.length&&s===ses){const i=o[j++];if(!B[i]){B[i]=fetch(url('f',i)).then(r=>{if(!r.ok)throw 0;return r.blob()});try{await B[i]}catch{delete B[i]}if(Math.abs(i-act*(N-1))<6)despierta()}}};await Promise.all([uno(),uno(),uno(),uno()])};
const cerca=(i,d)=>{for(let k=i;k>=0&&k<N;k+=d)if(bm.has(k))return k;return-1};
const pon=(m,a)=>{if(!m)return;const e=Math.max(w/m.width,h/m.height),W=m.width*e,Q=m.height*e;x.globalAlpha=a;x.drawImage(m,(w-W)/2,(h-Q)*.5,W,Q);x.globalAlpha=1};
const mezcla=f=>{const s=(f-.30)/.40;return s<0?0:s>1?1:s*s*(3-2*s)};
let pend=false;const despierta=()=>{if(!pend){pend=true;requestAnimationFrame(paso)}};
const paso=t=>{pend=false;const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;const d=obj-act;if(Math.abs(d)>.0002){dir=d>0?1:-1;act+=d*(1-Math.exp(-dt*9))}else act=obj;cuida();let sigue=act!==obj;
 if(act<.985&&modo==='corte'&&obj<.97){modo='viaje'}if(modo==='viaje'){/* al parar, se queda en un fotograma entero: nunca dos a la vez */let g=act*(N-1);{const q=Math.round(g);g=q+(g-q)*Math.min(1,Math.abs(obj-act)*260)}const i=Math.floor(g);let a=cerca(i,-1),b=cerca(Math.min(N-1,i+1),1);if(a<0)a=b;if(b<0)b=a;if(a>=0){pon(bm.get(a),1);if(b-a===1){const m=mezcla(g-a);if(m>0)pon(bm.get(b),m)}else if(b!==a&&g-a>(b-a)/2)pon(bm.get(b),1);R.classList.add('pintado')}}
 else{if(X.a!==null){X.k=Math.min(1,X.k+dt/.32);pon(X.de,1);pon(bm.get(X.a),X.k);if(X.k<1)sigue=true;else if(X.a[0]==='x'){X.v=+X.a.slice(1);X.a=null}}if(X.a===null){const f=corte==='entera'?0:NX-1,q=f-X.v;if(Math.abs(q)>.01){X.v+=Math.sign(q)*Math.min(Math.abs(q),dt*NX/.78);sigue=true}else X.v=f;const i=Math.floor(X.v),a=bm.get('x'+i),b=bm.get('x'+Math.min(NX-1,i+1));pon(a||bm.get(N-1),1);if(b&&X.v>i)pon(b,mezcla(X.v-i))}}
 if(sigue)despierta()};
/* al elegir el corte: entre entera y rebanadas se ve cortar; a media se llega con un fundido */
const muestra=c=>{if(!R.classList.contains('vivo'))return;if(modo==='viaje'){modo='corte';X={v:NX-1,de:null,a:null,k:1}}const foto=()=>{const q=document.createElement('canvas');q.width=w;q.height=h;q.getContext('2d').drawImage(cv,0,0);return Object.assign(q,{})};if(c==='media'){X.de=foto();X.a='media';X.k=0}else if(X.a==='media'){X.de=foto();X.a=c==='entera'?'x0':'x'+(NX-1);X.k=0}despierta()};
/* dónde estás del recorrido: del 0 al 82 % se mueve el pan; el resto, quieto en el mostrador para pedir */
const FIN=.80,lee=()=>{const r=V.getBoundingClientRect(),L=r.height-sv,p=Math.max(0,Math.min(1,-r.top/L));obj=Math.min(1,p/FIN);const q=obj;$('tit').classList.toggle('no',q>.13);$('n1').classList.toggle('no',q<.20||q>.46);$('n2').classList.toggle('no',q<.60||q>.82);E.classList.toggle('no',q<.93);R.style.setProperty('--fu',Math.max(0,(q-.9)*10));$('cab').classList.toggle('lleno',q>.16||r.bottom<sv*.9);despierta()};
const mide=()=>{const c=$('pega').clientWidth,a=$('pega').clientHeight;sv=innerHeight;const v=c/a<.86||!ANCHA?'m':'d';if(v!==jg){jg=v;ses++;for(const m of bm.values())m.close();bm.clear();pide.clear();B=[];baja()}const d=Math.min(devicePixelRatio||1,v==='m'?2:1.5);const W=Math.round(c*d),Q=Math.round(a*d);if(W!==w||Q!==h){w=cv.width=W;h=cv.height=Q}lee()};
const irA=(id,suave=true)=>{const d=$(id);let y;if(id==='etiqueta'&&R.classList.contains('vivo')){const r=V.getBoundingClientRect();y=r.top+scrollY+(r.height-sv)*(FIN+.06)}else y=d.getBoundingClientRect().top+scrollY-(id==='inicio'?0:56);const l=Math.abs(y-scrollY)>innerHeight*1.5&&id!=='etiqueta';scrollTo({top:y,behavior:quieto||l||!suave?'instant':'smooth'});d.tabIndex=-1;d.focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);if(!$(id))return;e.preventDefault();irA(id)});
document.querySelector('.pega').id='pega';cesta();pinta();
if(!quieto&&'createImageBitmap'in window&&'fetch'in window&&(ANCHA||innerWidth/innerHeight<.86)){R.classList.add('vivo');if('scrollRestoration'in history)history.scrollRestoration='manual';E.classList.add('no');mide();addEventListener('scroll',lee,{passive:true});let r=0;addEventListener('resize',()=>{clearTimeout(r);r=setTimeout(mide,80)})}
window.__pan={get e(){return{act,obj,modo,listos:B.filter(Boolean).length,abiertos:bm.size}}}
}
