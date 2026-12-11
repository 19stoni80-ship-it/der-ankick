// ===== OBERFLÄCHE =====
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtN=n=>Math.round(n).toLocaleString('de-DE');
const SAVEKEY='flutlicht_save_v1';
const UI={scr:'buero',slot:null,lg:null,rd:null,ks:'pos',q:[],tf:{pos:'',min:0,age:40,land:'',price:0,q:'',mode:'alle'},sp:2,start:{c:0,l:0,cid:null,name:''}};
window.UI=UI;
const POSORD={TW:0,AV:1,IV:2,DM:3,ZM:4,OM:5,FL:6,ST:7};
const ALIGN=['sehr defensiv','defensiv','normal','offensiv','sehr offensiv'],EINS=['fair','normal','hart'],STYLE={kurz:'Kurzpass',fluegel:'Flügelspiel',lang:'Lange Bälle',konter:'Konter'};
const scol=s=>`hsl(${clamp((s-38)*2.7,0,130)} 72% 46%)`;
const sbar=s=>`<div class="sbar"><b>${Math.round(s)}</b><div class="bar"><i style="width:${clamp(s,0,100)}%;background:${scol(s)}"></i></div></div>`;
const posTag=p=>`<span class="pos ${p}">${p}</span>`;
const talentHidden=p=>G&&G.P&&G.P[p.id]===p&&p.cl!==G.uc&&!(G.sc&&G.sc.k[p.id]!=null);
const scBtn=p=>{if(!G||!G.P||G.P[p.id]!==p||p.cl===G.uc)return '';const m=G.sc&&G.sc.m.find(x=>x.pid===p.id);if(m)return ` <span class="tag" title="Scout ist unterwegs">🔍 noch ${m.wl} Wo.</span>`;return talentHidden(p)?` <button class="btn sm scbtn" data-a="scP" data-v="${p.id}" title="Diesen Spieler scouten lassen">🔍 Scouten</button>`:''};
const talent=p=>{if(talentHidden(p))return `<span class="stars" title="Talent unbekannt – Spieler scouten lassen" style="--v:0%;opacity:.45">★★★★★</span> <span class="small mu">?</span>`;const v=G&&G.sc&&G.P[p.id]===p&&p.cl!==G.uc&&G.sc.k[p.id]!=null?G.sc.k[p.id]:stars(p);return `<span class="stars" title="Talent ${v.toLocaleString('de-DE')} von 5" style="--v:${v/5*100}%">★★★★★</span> <span class="small mu">${v.toLocaleString('de-DE',{minimumFractionDigits:1})}</span>`};
function inits(n){const ws=n.replace(/[^A-Za-zÀ-ÿ\s-]/g,'').split(/[\s-]+/).filter(w=>w.length>2&&!/^(FC|SC|SV|AC|AS|CA|CF|CD|UD|SD|RC|US|SSC|VfB|VfL|TSG|FSV|AFC|KV|SK|FK|KSC|Club|Real|Al|de|del|la|do|da|Atlético|Sporting|Deportivo|Calcio|Clube)$/i.test(w));const s=(ws.length?ws:n.split(' ')).slice(0,2).map(w=>w[0]).join('');return s.toUpperCase()}
function badge(cl,s=34){return `<svg class="badge" width="${s}" height="${Math.round(s*1.15)}" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 37 8v16c0 11-8 17-17 20C11 41 3 35 3 24V8Z" fill="${cl.col[0]}" stroke="#000" stroke-width="2"/><path d="M20 4 35 9.5V24c0 9.5-6.6 15-15 18Z" fill="${cl.col[1]}" opacity=".85"/><text x="20" y="29" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="800" font-size="15" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${esc(inits(cl.name))}</text></svg>`}
const lgName=L=>COUNTRIES[L.ci].n+' · '+L.n;
const cupRn=k=>{const left=G.cup.n-k;return left===1?'Finale':left===2?'Halbfinale':left===3?'Viertelfinale':left===4?'Achtelfinale':(k+1)+'. Runde'};
function stepLbl(i){const s=G.sched[i];if(!s)return 'Saisonende';return s.k==='V'?'Sommervorbereitung, Woche '+(s.w+1)+'/6':s.k==='W'?'Wintervorbereitung, Woche '+(s.w+1)+'/8':s.k==='N'?'Länderspielpause – '+ntWindowLabel(s.w):s.k==='L'?(s.r+1)+'. Spieltag':s.k==='E'?(EU_NAMES[euUserComp()]||'Europapokal')+' – '+euLbl(s.e):COUNTRIES[UL().ci].cup+' – '+cupRn(s.r)}
const num=s=>{const el=typeof s==='string'?$(s):s;if(!el)return 0;return +String(el.value).replace(/\./g,'').replace(',','.').replace(/[^\d.-]/g,'')||0};
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
const IDB={db:null,open(){return new Promise((res,rej)=>{try{const r=indexedDB.open('flutlicht',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{IDB.db=r.result;res(r.result)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
 async tx(mode,fn){const db=IDB.db||await IDB.open();return new Promise((res,rej)=>{const t=db.transaction('s',mode);const q=fn(t.objectStore('s'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})}};
// ---------- Spielserver (ankick.tonisteiner.com): Anmeldung und Spielstände am Server ----------
const SRV={on:false,user:null,last:0,busy:false};const BUILD='__BUILD__';
// Neue Version online? Dann Hinweis mit Neu-laden-Knopf (Spielstand wird vorher gesichert)
async function verCheck(){if(!SRV.on||document.getElementById('newver'))return;try{const j=await (await fetch('/api/version',{cache:'no-store'})).json();if(j.build&&j.build!==BUILD){const d=document.createElement('div');d.id='newver';d.className='newver';d.innerHTML='<span><b>Neue Version von Der Ankick ist online.</b> Dein Spielstand wird vor dem Neuladen gesichert.</span><button class="btn sm red" type="button">Jetzt neu laden</button><button class="btn sm" type="button" aria-label="Später">Später</button>';document.body.appendChild(d);
 const[b1,b2]=d.querySelectorAll('button');b1.onclick=async()=>{b1.disabled=true;b1.textContent='Wird gesichert …';try{if(G&&G.mp){if(UI.mpg&&UI.mpg.mine)await mpUpload('save')}else if(G&&G.uc!=null){save();await srvPut(0,JSON.stringify({G,NEXTP}),slotMeta('Automatisch'))}}catch(e){}setTimeout(()=>location.reload(),400)};b2.onclick=()=>d.remove()}}catch(e){}}
const AKEY=()=>SRV.user?'save_'+SRV.user.username:'save';
async function srvApi(path,opt={}){const r=await fetch(path,{method:opt.method||'GET',credentials:'same-origin',headers:opt.body?{'Content-Type':'application/json'}:{},body:opt.body?JSON.stringify(opt.body):undefined});let j={};try{j=await r.json()}catch(_){}
 if(r.status===401||(r.status===403&&j.mustChange)){location.href=j.mustChange?'/?passwort=1':'/?anmelden=1';throw new Error('abgemeldet')}if(!r.ok)throw new Error(j.error||'Der Spielserver ist gerade nicht erreichbar.');return j}
async function srvInit(){if(!/^https?:$/.test(location.protocol))return;try{const r=await fetch('/api/me',{credentials:'same-origin'});if(!/json/.test(r.headers.get('content-type')||''))return;const j=await r.json().catch(()=>({}));if(r.status===401&&j.error==='Bitte anmelden.'){location.href='/?anmelden=1';return}if(!r.ok)return;if(j&&j.user){SRV.on=true;SRV.user=j.user;if(j.user.mustChange)location.href='/?passwort=1';setInterval(verCheck,180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)verCheck()})}}catch(e){}}
async function gz64(str){const blob=await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).blob();return await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]);fr.onerror=no;fr.readAsDataURL(blob)})}
async function ungz64(b64){const bl=await (await fetch('data:application/octet-stream;base64,'+b64)).blob();return await new Response(bl.stream().pipeThrough(new DecompressionStream('gzip'))).text()}
async function srvPut(n,str,meta){return srvApi('/api/slots/'+n,{method:'PUT',body:{data:await gz64(str),meta}})}
function srvAutosave(force){if(UI.duel||(G&&G.duelW)||(G&&G.mp))return;if(!SRV.on||!G||G.uc==null)return;if(SRV.busy){if(force)SRV.again=1;return}if(!force&&Date.now()-SRV.last<180000)return;SRV.busy=true;SRV.last=Date.now();
 srvPut(0,JSON.stringify({G,NEXTP}),slotMeta('Automatisch')).then(r=>{if(force)SRV.autoAt=Date.now()}).catch(()=>{}).finally(()=>{SRV.busy=false;if(SRV.again){SRV.again=0;srvAutosave(true)}})}
function save(){if(UI.duel||(G&&G.duelW))return true;if(G&&G.mp){mpAutosave();return true}const s=JSON.stringify({G,NEXTP});const k=AKEY();IDB.tx('readwrite',st=>{st.put(String(Date.now()),k+'_at');return st.put(s,k)}).catch(()=>{try{localStorage.setItem(SAVEKEY+(SRV.user?'_'+SRV.user.username:''),s)}catch(e){}});srvAutosave();return true}
async function readSave(){try{const v=await IDB.tx('readonly',st=>st.get(AKEY()));if(v)return v}catch(e){}try{return localStorage.getItem(SAVEKEY+(SRV.user?'_'+SRV.user.username:''))}catch(e){return null}}
async function readSaveAt(){try{return +(await IDB.tx('readonly',st=>st.get(AKEY()+'_at')))||0}catch(e){return 0}}
function hasSave(){return !!UI.hasSave}
function loadStr(str){const o=JSON.parse(str);if(!o.G||!o.G.C)throw new Error('kein Spielstand');if(!o.G.fac||!o.G.sp)throw new Error('alt');G=o.G;NEXTP=o.NEXTP;const s=G.sp;if(s.main&&s.main.eq&&s.main.fix>=5e5&&(s.main.win||0)<1000&&!s.main.winFix){s.main.winFix=1;s.main.win=niceRound(s.main.fix/.85*.012);news('Korrigiert: Die Siegprämie von '+s.main.n+' war durch einen Eingabefehler fast null und beträgt jetzt '+fmtM(s.main.win)+' je Pflichtspielsieg.','board')}if(!s.sx3){s.sx3=1;(s.so||[]).forEach(o=>{o.fix*=3;o.max*=3});if(s.stad)s.stad.fix*=3}}

// ---------- Modal mit Warteschlange ----------
function modal(html,wide){$('#modal').innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="box ${wide?'wide':''}">${html}</div></div>`;const f=$('#modal [autofocus]')||$('#modal .btn');if(f)f.focus()}
function modal2(html){$('#modal2').innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="box">${html}</div></div>`;const f=$('#modal2 [autofocus]')||$('#modal2 .btn');if(f)f.focus()}
function closeModal2(){$('#modal2').innerHTML='';const f=UI.q[0];if(f&&f._exp){UI.q.shift();f()}}
function closeModal(){$('#modal2').innerHTML='';$('#modal').innerHTML='';const n=UI.q.shift();if(n)n();else renderAll()}
function queue(...fns){UI.q.push(...fns)}

// ---------- Startbildschirm ----------
function heroSVG(){
 let crowd='';for(let i=0;i<220;i++){const x=(i*37)%1200,y=150+((i*53)%70);crowd+=`<circle cx="${x}" cy="${y}" r="2.2" fill="${['#c8102e','#eee','#7a8796','#e5383b','#ffcf40'][i%5]}" opacity=".7"/>`}
 const mast=x=>`<g><rect x="${x-3}" y="40" width="6" height="170" fill="#1a1f27"/><rect x="${x-26}" y="22" width="52" height="22" rx="3" fill="#2a313b"/>${[0,1,2,3].map(k=>`<circle cx="${x-18+k*12}" cy="33" r="4.5" fill="#fffbe6"/>`).join('')}<path d="M${x-26} 40 L${x-260} 520 L${x+260} 520 L${x+26} 40Z" fill="url(#beam)"/></g>`;
 return `<svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070b"/><stop offset="1" stop-color="#18222f"/></linearGradient>
 <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d6" stop-opacity=".38"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></linearGradient>
 <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8a3a"/><stop offset="1" stop-color="#1d5e26"/></linearGradient></defs>
 <rect width="1200" height="440" fill="url(#sky)"/>
 <path d="M0 130 L1200 130 L1200 250 L0 250Z" fill="#141a22"/>${crowd}
 <path d="M0 236 L1200 236 L1200 252 L0 252Z" fill="#c8102e"/><path d="M0 240 L1200 240" stroke="#fff" stroke-width="2" stroke-dasharray="60 30" opacity=".6"/>
 <path d="M-200 440 L180 252 L1020 252 L1400 440Z" fill="url(#turf)"/>
 ${[0,1,2,3,4,5,6].map(k=>{const a=180+k*120,b=-200+k*228.6;return `<path d="M${a} 252 L${a+120} 252 L${b+228.6} 440 L${b} 440Z" fill="#fff" opacity="${k%2?0:.05}"/>`}).join('')}
 <path d="M180 252 L1020 252 L1400 440 L-200 440Z" fill="none" stroke="#e9f5ea" stroke-width="3" opacity=".8"/>
 <path d="M600 252 L600 440" stroke="#e9f5ea" stroke-width="3" opacity=".7"/><ellipse cx="600" cy="320" rx="120" ry="34" fill="none" stroke="#e9f5ea" stroke-width="3" opacity=".7"/>
 <circle cx="760" cy="390" r="11" fill="#fff"/><path d="M752 386l6-4 7 3-1 7-7 3-6-4z" fill="#111"/><ellipse cx="762" cy="404" rx="14" ry="4" fill="#000" opacity=".35"/>
 ${mast(110)}${mast(1090)}</svg>`;
}
function renderStart(){
 if(SRV.on&&!UI.mpl&&!UI.mplT){UI.mplT=1;mpList()}
 const s=UI.start;const co=COUNTRIES[s.c];const car=s.mode!=='free'&&!UI.mpNew;
 if(!G||G._preview!==s.c+'-'+s.l){/* Vorschau ohne volle Welt: Namen + geschätzte Stärke */}
 const lg=co.lg[s.l];const names=lg.clubs.split('|');const n=names.length;
 const list=names.map((real,i)=>{const t=lg.b-lg.sp*.35+lg.sp*Math.pow(1-i/(n-1),1.7);const h=hash(real);const fake={name:altClub(real),col:[COLS[h%16],COLS[(h>>>5)%16]]};if(fake.col[0]===fake.col[1])fake.col[1]=fake.col[0]==='#ffffff'?'#111111':'#ffffff';
  const exp=i===0?'Meisterschaft':i<4?'Spitzengruppe':i<n/2?'Obere Hälfte':'Klassenerhalt';
  return `<button data-a="pickClub" data-v="${i}" class="${s.cid===i?'sel':''}">${badge(fake,30)}<span><b>${esc(fake.name)}</b><br><span class="small mu">Stärke ~${Math.round(t)} · Ziel: ${exp}</span></span></button>`}).join('');
 $('#app').innerHTML=`<div class="start"><div class="hero">${heroSVG()}${(SRV.on||hasSave()||UI.svAny)?`<div class="ubar"><div class="ub1">${hasSave()?'<button class="btn sm red" data-a="continue">▶ Weiterspielen</button>':''}${UI.svAny?'<button class="btn sm" data-a="slots">Spielstand laden …</button>':''}</div>${SRV.on?`<div class="ub2"><div class="ubr"><span>Angemeldet als <b>${esc(SRV.user.display||SRV.user.username)}</b></span>${SRV.user.admin?'<a class="btn sm" href="/verwaltung">Verwaltung</a>':''}<button class="btn sm" data-a="logout">Abmelden</button></div>${!UI.mpoff?`<div class="ubr"><button class="btn sm" data-a="mpOpen" id="mpbtn">👥 Gemeinsame Karriere${mpBadge()}</button></div>`:''}</div>`:''}</div>`:''}<div class="ttl"><h1>DER <b>ANKICK</b></h1><p>Der Fußballmanager · 13 Länder · 30 Ligen · 577 Vereine</p></div></div>
 <div class="form"><div class="grid" style="align-content:start">
  ${UI.mpNew?`<div class="card" style="border:2px solid var(--acc)"><b>👥 Gemeinsame Karriere „${esc(UI.mpNew)}“</b><p class="small" style="margin:6px 0 8px">Wähle jetzt Land, Liga und deinen Verein und klicke auf „Gemeinsame Karriere anlegen“. Alle Mitspieler wählen später einen Verein aus derselben Liga.</p><button class="btn sm" data-a="mpNew">Abbrechen</button></div>`:''}
  <div class="card grid"><h3>Neue Karriere</h3>
  ${UI.mpNew?'':`<div class="chips"><button class="btn sm ${s.mode!=='free'?'on':''}" data-a="startMode" data-v="car">Trainerkarriere</button><button class="btn sm ${s.mode==='free'?'on':''}" data-a="startMode" data-v="free">Freie Vereinswahl</button></div>`}
  <label>Dein Name<br><input type="text" id="mname" value="${esc(s.name)}" placeholder="z. B. Werner Lorant" maxlength="30" style="width:100%"></label>
  ${car?`<p class="small" style="margin:0">Du beginnst ohne Verein. Drei Klubs aus den unteren Ligen verschiedener Länder melden sich – nach Vorstellungsgespräch und Gehaltsverhandlung unterschreibst du bei einem davon. Mit Erfolgen steigt dein Ruf, und größere Vereine klopfen an.</p><button class="btn red" data-a="startGame" style="min-height:48px;font-size:17px">Karriere beginnen</button>`:`
  <label>Land<br><select id="sc" data-ch="startC" style="width:100%">${COUNTRIES.map((c,i)=>`<option value="${i}" ${i===s.c?'selected':''}>${c.n}</option>`).join('')}</select></label>
  <label>Liga<br><select id="sl" data-ch="startL" style="width:100%">${co.lg.map((l,i)=>`<option value="${i}" ${i===s.l?'selected':''}>${l.n}</option>`).join('')}</select></label>
  <button class="btn red" data-a="startGame" ${s.cid==null?'disabled':''} style="min-height:48px;font-size:17px">${UI.mpNew?'Gemeinsame Karriere anlegen':'Karriere starten'}</button>`}
  <p class="small mu" style="margin:0">Vereins- und Spielernamen sind nach deinen Regeln abgewandelt: Vereine mit zwei geänderten Buchstaben, Spieler mit neuem Vornamen und getauschtem erstem Selbstlaut im Nachnamen. Kader-Stand: Saison 2025/26.</p></div>
 </div>${car?`<div class="card"><h3>So beginnt deine Trainerkarriere</h3><div class="carsteps"><div><i>📨</i><b>Drei Angebote</b><span>Klubs aus der untersten Liga eines Landes oder schwache Vereine eine Liga darüber – aus zufälligen Ländern.</span></div><div><i>🤝</i><b>Vorstellungsgespräch</b><span>Der Präsident stellt dir Fragen. Gute Antworten verbessern das Vertragsangebot, schlechte verschlechtern es.</span></div><div><i>✍️</i><b>Gehaltsverhandlung</b><span>Fordere mehr oder nimm das Angebot an. Zu hoch gepokert? Dann sucht sich der Verein einen anderen.</span></div><div><i>📈</i><b>Aufsteigen</b><span>Mit Erfolgen wächst dein Ruf. Bei einem Wechsel kannst du bis zu 2 Wunschspieler mitnehmen.</span></div></div></div>`:`<div class="card"><h3>Verein wählen <span class="small mu">${esc(co.n)} · ${esc(lg.n)}</span></h3><div class="clubpick">${list}</div></div>`}</div></div>`;
}

// ---------- Hauptlayout ----------
const NAV=[['buero','News'],['kader','Kader'],['aufst','Aufstellung'],['training','Training'],['kalender','Kalender'],['transfer','Transfermarkt'],['nachwuchs','Nachwuchs'],['staff','Mitarbeiter'],['finanzen','Finanzen'],['sponsoren','Sponsoren'],['gelaende','Vereinsgelände'],['liga','Ligen'],['pokale','Pokale'],['nat','Nationalteams'],['historie','Historie'],['karriere','Karriere'],['privat','Privat'],['duell','Duell ⚔️'],['optionen','Optionen']];
function renderAll(){
 if(UI.duel)return;
 if(!G||G.uc==null){renderStart();return}
 const cl=UC(),L=UL();const ended=G.step>=G.sched.length;
 if(G.jl)return jlRender(ended);
 $('#app').innerHTML=`<header class="top"><div class="logo">DER <b>ANKICK</b></div><div class="tclub">${badge(cl,32)}<div><div class="nm">${esc(cl.name)}</div><div class="sub">${esc(lgName(L))} · ${seasonLbl(G.y)} · ${esc(stepLbl(G.step))} <span class="hide-m">· Woche ${Math.min(G.step+1,G.sched.length)}/${G.sched.length}</span> ${windowOpen()?'<span class="tag g">Transferfenster offen</span>':''}${G.mp?` <span class="tag y">👥 ${esc(G.mp.name)}</span>`:''}</div></div></div>${expChips()}
 <div class="cash ${cl.money<0?'neg':''}" title="Kontostand">${fmtM(cl.money)}</div>${G.mp?`<button class="btn" data-a="mpPause" title="Speichern und später weitermachen">⏸ Pause</button>`:`<button class="btn hide-m" data-a="slots" title="Spielstände speichern, laden und löschen" aria-label="Spielstände">💾</button>`}<button class="btn red" data-a="weiter" style="min-width:110px">${G.mp?'Zug beenden ▸':ended?'Saisonabschluss':'Weiter ▸'}</button></header>
 ${calStripHTML()}<div class="wrap"><nav class="side" aria-label="Menü">${NAV.map(([k,t])=>`<button data-a="nav" data-v="${k}" class="${UI.scr===k?'cur':''}">${t}</button>`).join('')}</nav><main id="main"></main></div>`;
 const f=SCR[UI.scr]||SCR.buero;$('#main').innerHTML=f();
 if(UI._ls!==UI.scr){UI._ls=UI.scr;window.scrollTo(0,0)}
 hhSet();
}
function hhSet(){const h=document.querySelector('header.top');if(h)document.documentElement.style.setProperty('--hh',h.offsetHeight+'px')}
addEventListener('scroll',()=>{const on=document.body.classList.contains('mini');const m=on?scrollY>20:scrollY>90;if(document.body.classList.contains('mini')!==m){document.body.classList.toggle('mini',m);hhSet()}},{passive:true});
function meter(lbl,v){return `<div class="meter"><span style="width:70px">${lbl}</span><div class="bar"><i style="width:${v}%;background:${scol(40+v*.5)}"></i></div><b class="num" style="width:34px">${Math.round(v)}</b></div>`}
function miniTable(L,around){const tb=table(L);const i=tb.indexOf(G.uc);let a=0,b=tb.length;if(around){a=clamp(i-3,0,Math.max(0,tb.length-7));b=a+7}return tableHTML(L,tb.slice(a,b),a)}
function zone(L,pos){const co=COUNTRIES[L.ci];const n=L.ids.length;const gs=t=>Math.max(1,G.L.filter(X=>X.ci===L.ci&&X.t===t).length);const up=L.t>1?Math.ceil(co.sw[L.t-2]/gs(L.t)):0,dn=co.sw[L.t-1]?Math.ceil(co.sw[L.t-1]/gs(L.t)):0;if(L.t===1&&pos===1)return 'up';if(pos<=up)return 'up';if(dn&&pos>n-dn)return 'dn';return ''}
function tableHTML(L,ids,off){return `<div class="scroll"><table><thead><tr><th>#</th><th>Verein</th><th class="num">Sp</th><th class="num hide-m">S</th><th class="num hide-m">U</th><th class="num hide-m">N</th><th class="num">Tore</th><th class="num">Diff</th><th class="num">Pkt</th></tr></thead><tbody>${ids.map((id,k)=>{const x=L.tbl[id]||[0,0,0,0,0,0,0];const pos=off+k+1;return (L.split&&(pos===1||pos===7)?`<tr><td colspan="9" class="small" style="background:#f3f5f8;font-weight:700">${pos===1?'Meistergruppe':'Qualifikationsgruppe'}</td></tr>`:'')+`<tr class="${id===G.uc&&!G.jl?'me':''} ${zone(L,pos)}"><td class="num">${pos}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap">${badge(C(id),18)}<span>${esc(C(id).name)}</span></div></td><td class="num">${x[0]}</td><td class="num hide-m">${x[1]}</td><td class="num hide-m">${x[2]}</td><td class="num hide-m">${x[3]}</td><td class="num">${x[4]}:${x[5]}</td><td class="num">${x[4]-x[5]>0?'+':''}${x[4]-x[5]}</td><td class="num"><b>${x[6]}</b></td></tr>`}).join('')}</tbody></table></div>`}

const SCR={};
SCR.buero=()=>{
 const cl=UC(),L=UL();const f=userFixture();let next='<p class="mu">'+esc(stepLbl(G.step))+' – keine Pflichtspielpartie in dieser Woche.</p>';
 if(G.step>=G.sched.length)next='<p>Die Saison ist beendet. Klicke auf <b>Saisonabschluss</b>.</p>';
 else if(f){const h=C(f.h),a=C(f.a);next=`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="text-align:center;flex:1">${badge(h,46)}<div><b>${esc(h.name)}</b></div><div class="small mu">Stärke ${Math.round(h.ts)}</div></div><div class="big">vs</div><div style="text-align:center;flex:1">${badge(a,46)}<div><b>${esc(a.name)}</b></div><div class="small mu">Stärke ${Math.round(a.ts)}</div></div></div><p class="small mu" style="text-align:center;margin:8px 0 0">${esc(stepLbl(G.step))}${f.h===G.uc?' · Heimspiel':' · Auswärtsspiel'}</p>`}
 const off=G.offers.map((o,i)=>{const p=P(o.pid);return `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln)"><span>${badge(C(o.cid),18)} <b>${esc(C(o.cid).name)}</b> ${o.loan?`will ${plink(p)} <b>ausleihen</b>: ${fmtM(o.fee)} Leihgebühr, übernimmt ${Math.round(o.ws*100)} % Gehalt`:`bietet <b>${fmtM(o.fee)}</b>${sclTxt(o.cl)?' <span class="small">+ '+esc(sclTxt(o.cl))+'</span>':''} für ${plink(p)} <span class="mu">(${posTag(p.p)} ${p.a} J. · Stärke ${Math.round(p.s)} · Wert ${fmtM(pval(p))})</span>`}</span><span class="row">${o.loan?`<input type="text" inputmode="numeric" class="money" id="oc${i}" value="${fmtN(niceRound(o.fee*1.2))}" style="width:110px" aria-label="Gegenforderung"><button class="btn sm" data-a="offerCnt" data-v="${i}">Nachverhandeln</button>`:`<button class="btn sm" data-a="sellNeg" data-v="${i}">Verhandeln</button>`}<button class="btn sm on" data-a="offerYes" data-v="${i}">Annehmen</button><button class="btn sm" data-a="offerNo" data-v="${i}">Ablehnen</button></span></div>`}).join('');
 const spon=G.sp.main?`${esc(G.sp.main.n)} · ${fmtM(G.sp.main.fix)} + ${fmtM(G.sp.main.win)} pro Sieg`:`<button class="btn sm red" data-a="nav" data-v="sponsoren">Hauptsponsor verhandeln!</button>`;
 return `<h2>News</h2>${sqWarnHTML()}<div class="grid g2">
 <div class="card"><h3>Nächstes Spiel</h3>${next}</div>
 <div class="card"><h3>Lage im Verein <span class="small mu">Manager ${esc(G.mgr)}</span></h3>
  <div class="grid" style="gap:8px">${meter('Vorstand',G.conf)}${meter('Fans',G.fan)}${meter('Ruf',G.mrep)}</div>
  ${(()=>{if(!G.mc)mcNew(2);const m=G.mc;const last=m.y===G.y;return `<div class="small" style="margin:10px 0 0;padding:8px;border-radius:8px;background:${last?'#fff4e0':'#f3f5f8'}"><b>Dein Vertrag:</b> bis ${seasonLbl(m.y)} · ${fmtM(m.w)} pro Jahr${last?' · <b>läuft zum Saisonende aus!</b>':''}
   ${m.bo&&Object.keys(m.bo).length?' · Prämien: '+SBONI.filter(([k])=>m.bo[k]).map(([k,n])=>n+' '+fmtM(m.bo[k])).join(', '):''}${m.off?`<br>Angebot des Vorstands: ${m.off.yrs} Jahre, ${fmtM(m.off.w)} pro Jahr <button class="btn sm red" data-a="mcNeg">Verhandeln</button> <button class="btn sm on" data-a="mcYes">Annehmen</button> <button class="btn sm" data-a="mcNo">Ablehnen</button>`:m.y-G.y<=1?` <button class="btn sm" data-a="mcAsk">Verlängerung anfragen</button>`:''}</div>`})()}
  <p class="small" style="margin:10px 0 0">Saisonziel: <b>${esc(G.goal.t)}</b> <span class="mu">(Prognose: Platz ${G.goal.ep})</span><br>${G.wlast&&G.wlast.y===G.y?`Zwischenbilanz Winterpause: Platz ${G.wlast.pos} <span class="tag ${G.wlast.d>0?'g':G.wlast.d<=-9?'r':'y'}">${G.wlast.d>0?'auf Kurs':G.wlast.d<=-9?'verfehlt':'knapp'}</span>`:`Zwischenziel zur Winterpause: mindestens Platz ${winterGoalPos()}`}<br>Sponsor: ${spon}</p></div>
 ${off?`<div class="card" style="grid-column:1/-1"><h3>Transferangebote für deine Spieler</h3>${off}</div>`:''}
 <div class="card"><h3>Tabelle <button class="btn sm" data-a="nav" data-v="liga">Alle Ligen</button></h3>${miniTable(L,true)}</div>
 <div class="card"><h3>Posteingang</h3><ul class="news">${G.news.slice(0,40).map(n=>`<li><span class="w">${n.y!==G.y?seasonLbl(n.y).slice(2):'W'+n.w}</span><span>${n.k==='board'?'<span class="tag r">Vorstand</span> ':n.k==='transfer'||n.k==='offer'?'<span class="tag y">Transfer</span> ':n.k==='inj'?'<span class="tag r">Verletzung</span> ':n.k==='cup'?'<span class="tag g">Titel</span> ':''}${esc(n.t)}</span></li>`).join('')}</ul></div>
 </div>`;
};
// Sortierschlüssel: Wert-Funktion; Standardrichtung -1 = größter Wert oben
const plink=p=>`<a href="#" class="plink" data-a="player" data-v="${p.id}" title="Spielerdetails öffnen"><b>${esc(pname(p))}</b></a>`;
const KSORT={pos:[p=>POSORD[p.p]*1000-p.s,1],name:[p=>(p.l+' '+pname(p)).toLowerCase(),1],a:[p=>p.a,1],s:[p=>p.s,-1],t:[p=>stars(p),-1],fo:[p=>p.fo,-1],fi:[p=>p.fi,-1],mo:[p=>p.mo,-1],n:[p=>p.st[6]?p.st[5]/p.st[6]:null,1],sp:[p=>p.st[0],-1],g:[p=>p.st[1],-1],v:[p=>pval(p),-1],w:[p=>p.w,-1],c:[p=>p.c,1]};
function sortSquad(arr){const k=KSORT[UI.ks]?UI.ks:'pos';const[f]=KSORT[k];const d=UI.kd||KSORT[k][1];
 return arr.sort((a,b)=>{const x=f(a),y=f(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;const c=typeof x==='string'?x.localeCompare(y,'de'):x-y;return c*d||(b.s-a.s)})}
const susTxt=p=>[['Liga','Ligaspiel','Ligaspiele',p.sus||0],['Pokal','Pokalspiel','Pokalspiele',(p.susc&&p.susc.P)||0],['Europapokal','Europapokalspiel','Europapokalspiele',(p.susc&&p.susc.E)||0]].filter(x=>x[3]>0).map(x=>x[3]+' '+(x[3]>1?x[2]:x[1])).join(', ');
function statusTxt(p){return (p.pend?`<span class="tag y">${p.cl===G.uc?'geht':'kommt'} ${(()=>{const o=(G.pend||[]).find(x=>x.pid===p.id);return o?(o.t==='buy'||o.t==='loan'?'':'zu '+esc(C(o.cid).name)):''})()}</span> `:'')+(p.ln?`<span class="tag g">Leihe</span> `:'')+(p.lo?'<span class="tag y">Leihliste</span> ':'')+(p.inj>0?`<span class="tag r">verletzt ${p.inj} W.</span> `:'')+(susTxt(p)?`<span class="tag r" title="Sperre gilt nur im jeweiligen Wettbewerb – in Testspielen darf er spielen">🟥 gesperrt für ${susTxt(p)}</span> `:'')+(p.tl&&p.inj<=0&&!susTxt(p)?'<span class="tag y">Transferliste</span>':'')}
SCR.kader=()=>{if(UI.kt==='u23')return SCR.reserve();if(UI.kt==='dev')return `<h2>Kader</h2>${kSub('dev')}${devHTML()}`;
 const cl=UC();const ps=sortSquad(cl.sq.map(P));const th=(k,t,c='')=>{const on=UI.ks===k;const d=on?(UI.kd||KSORT[k][1]):0;const ar=!on?'':d===-1?'▼':'▲';return `<th class="${c}" aria-sort="${on?(d===1?'ascending':'descending'):'none'}"><button class="sorth ${on?'on':''}" data-a="ksort" data-v="${k}" title="Sortieren">${t}<span class="sar">${ar}</span></button></th>`};
 const wages=ps.reduce((s,p)=>s+p.w,0),val=ps.reduce((s,p)=>s+pval(p),0);
 return `<h2>Kader <span class="small mu">${ps.length} Spieler · Gesamtwert ${fmtM(val)} · Gehälter ${fmtM(wages)}/Jahr</span></h2>${kSub('profi')}${sqWarnHTML(1)}
 <div class="card scroll"><table><thead><tr>${th('pos','Pos')}${th('name','Name')}${th('a','Alter','num')}${th('s','Stärke')}${th('t','Talent','hide-m')}${th('fo','Form','num')}${th('fi','Fit','num')}${th('mo','Moral','num hide-m')}${th('n','Note','num')}${th('sp','Sp','num hide-m')}${th('g','Tore','num')}${th('v','Marktwert','num')}${th('w','Gehalt','num hide-m')}${th('c','Vertrag','num hide-m')}<th></th></tr></thead><tbody>
 ${ps.map(p=>`<tr class="click" data-a="player" data-v="${p.id}"><td>${posTag(p.p)}</td><td><div class="kname">${faceSVG(p,30)}<span><b>${esc(pname(p))}</b> <span class="small mu">${p.n}</span>${trIcons(p)}</span></div></td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td class="hide-m" style="white-space:nowrap">${talent(p)}</td><td class="num" style="color:${p.fo>1?'var(--ok)':p.fo<-1?'var(--acc2)':'inherit'}">${Math.round(p.fo)>0?'+':''}${Math.round(p.fo)}</td><td class="num">${Math.round(p.fi)}%</td><td class="num hide-m">${Math.round(p.mo)}</td><td class="num">${p.st[6]?(p.st[5]/p.st[6]).toFixed(1):'–'}</td><td class="num hide-m">${p.st[0]}</td><td class="num">${p.st[1]}</td><td class="num">${fmtM(pval(p))}</td><td class="num hide-m">${fmtM(p.w)}</td><td class="num hide-m">${p.c}</td><td>${statusTxt(p)}</td></tr>`).join('')}</tbody></table></div>${lentHTML()}`;
};
function lentHTML(){const l=lentP();if(!l.length)return '';return `<div class="card scroll" style="margin-top:14px"><h3>Verliehene Spieler</h3><table><thead><tr><th>Pos</th><th>Name</th><th>Verein</th><th class="num">Alter</th><th>Stärke</th><th class="num">Spiele</th><th class="num">Tore</th><th class="num">Assists</th><th class="num">Note</th><th class="num">Gehaltsanteil</th><th class="num">bis</th></tr></thead><tbody>${l.map(p=>`<tr class="click" data-a="player" data-v="${p.id}"><td>${posTag(p.p)}</td><td><div class="kname">${faceSVG(p,28)}<b>${esc(pname(p))}</b></div></td><td class="small"><span class="row" style="gap:5px;flex-wrap:nowrap">${badge(C(p.cl),16)}${esc(C(p.cl).name)}</span></td><td class="num">${p.a}</td><td>${sbar(p.s)}</td>${(()=>{const g=p.ln.g0||[0,0,0,0,0];const n=p.st[6]-g[4];return `<td class="num"><b>${p.st[0]-g[0]}</b></td><td class="num">${p.st[1]-g[1]}</td><td class="num">${p.st[2]-g[2]}</td><td class="num">${n>0?((p.st[5]-g[3])/n).toFixed(1):'–'}</td>`})()}<td class="num small">wir zahlen ${Math.round((1-p.ln.ws)*100)} %</td><td class="num small">Saisonende</td></tr>`).join('')}</tbody></table><p class="small mu" style="margin:6px 0 0">Spiele, Tore, Assists und Note beim Leihverein. Die Entwicklung siehst du unter Kader → Entwicklung → Verliehen.</p></div>`}
function ensureXI(){const cl=UC();if(!cl.xi||cl.xi.length!==11){const a=autoLineup(cl);cl.xi=a.xi;cl.bench=a.bench}cl.xi=cl.xi.map(x=>x!=null&&P(x)&&P(x).cl===G.uc?x:null);cl.bench=(cl.bench||[]).filter(x=>P(x)&&P(x).cl===G.uc&&!cl.xi.includes(x))}
SCR.aufst=()=>{
 ensureXI();const cl=UC();const sl=formOf(cl);const S=mkSide(G.uc,true);const r=rateSide(S,{tac:{a:0}},{neutral:true});
 const slots=sl.map(([pos,x,y],i)=>{const id=cl.xi[i];const p=id!=null?P(id):null;const warn=p&&!avail(p);return `<div class="slot ${UI.slot===i?'sel':''}" data-slot="${i}" role="button" tabindex="0" aria-label="Position ${pos}" style="left:${x}%;top:${yTop(y)}%">${p?`<span class="disc avd" style="${warn?'border-color:var(--acc)':''}">${faceSVG(p,44)}</span>${susIn(p)>0?`<span class="susb" title="gesperrt für ${susIn(p)} ${['P','E'].includes(stepComp())?({P:'Pokal',E:'Europapokal'})[stepComp()]:'Liga'}spiel${susIn(p)>1?'e':''}">${susIn(p)}</span>`:p.inj>0?`<span class="susb inj" title="verletzt ${p.inj} Wochen">+</span>`:''}`:`<span class="disc" style="background:#333;color:#fff">?</span>`}<span class="nm">${p?esc(p.l):'— leer —'}</span><span class="pz">${pos}${p?' ('+Math.round(peff(p,pos))+')':''}${p&&p.p!==pos?' · '+p.p:''}</span></div>`}).join('');
 const grp=p=>{const i=cl.xi.indexOf(p.id);return i>=0?0:cl.bench.includes(p.id)?1:2};const ps=cl.sq.map(P).sort((a,b)=>grp(a)-grp(b)||(grp(a)===0?cl.xi.indexOf(a.id)-cl.xi.indexOf(b.id):grp(a)===1?cl.bench.indexOf(a.id)-cl.bench.indexOf(b.id):POSORD[a.p]-POSORD[b.p]||b.s-a.s));
 const sel=(id,opts,cur)=>`<select data-ch="${id}">${opts.map(([v,t])=>`<option value="${v}" ${String(v)===String(cur)?'selected':''}>${t}</option>`).join('')}</select>`;
 return `<h2>Aufstellung &amp; Taktik</h2>
 <div class="card row" style="margin-bottom:14px">
  <label>Formation ${sel('form',(cl.lay?[['','Eigene']]:[]).concat(Object.keys(FORM).map(k=>[k,k])),cl.lay?'':cl.form)}</label>
</div>
 ${tacCardHTML(cl)}
 <div class="card row" style="margin-bottom:14px"><label>Automatisch aufstellen: ${sel('luMode',Object.entries(LU_MODES).map(([k,v])=>[k,v[0]]),UI.lum||'best')}</label><button class="btn on" data-a="autoXI">Aufstellen</button>
  </div>
 <div class="grid g2"><div class="card"><div class="pitchrow"><div class="pitch"><div class="box t"></div><div class="box b"></div>${slots}</div>
  <div class="benchcol" data-drop="list"><div class="small mu" style="font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">Ersatzbank (${cl.bench.length}/9)</div>${cl.bench.map(id=>{const p=P(id);return p?`<div class="bnch ddrow" data-a="pickXI" data-v="${p.id}" data-dd="${p.id}" title="Auf eine Position im Feld ziehen">${faceSVG(p,34)}<div style="min-width:0"><b>${esc(p.l)}</b><div class="small" style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">${posTag(p.p)} <b>${Math.round(p.s)}</b>${!avail(p)?' '+statusTxt(p):''}</div></div></div>`:''}).join('')||'<p class="small mu">Noch keine Ersatzspieler. Spieler aus der Liste anklicken oder hierher ziehen.</p>'}</div></div>
  <div class="grid g3" style="margin-top:12px;gap:8px">${['D','M','A'].map((k,i)=>`<div><div class="small mu">${['Abwehr','Mittelfeld','Angriff'][i]}</div>${sbar(r[k])}</div>`).join('')}</div>
  <p class="small mu" style="margin:8px 0 0"><b>Positionen frei wählen:</b> Spieler im Feld mit gedrückter Maustaste verschieben – die Rolle ergibt sich aus dem Bereich. <b>Drag &amp; Drop:</b> Spieler aus der Liste oder von der Ersatzbank auf eine Position ziehen; Spieler im Feld aufeinander ziehen (tauscht beide). <b>Ersatzbank:</b> einen Spieler auf einen Ersatzspieler ziehen tauscht die beiden, auf die freie Fläche der Bank ziehen setzt ihn auf die Bank. Alternativ: Position anklicken, dann Spieler in der Liste anklicken.</p></div>
 <div class="card scroll" data-drop="list"><h3>Spieler ${UI.slot!=null?'<span class="tag y">wähle für '+sl[UI.slot][0]+'</span>':''}</h3><table><thead><tr><th>Pos</th><th>Name</th><th>Stärke</th><th class="num">Fit</th><th>Rolle</th></tr></thead><tbody>
 ${ps.map((p,n)=>{const i=cl.xi.indexOf(p.id);const b=cl.bench.includes(p.id);const g=grp(p);const head=(n===0||grp(ps[n-1])!==g)?`<tr class="lugrp"><td colspan="5">${['Startelf','Ersatzbank','Nicht im Kader'][g]} <span class="mu">(${ps.filter(x=>grp(x)===g).length})</span></td></tr>`:'';const role=i>=0?`<span class="tag g">Startelf ${sl[i][0]}</span>`:b?'<span class="tag">Bank</span>':'';
  const v=UI.slot!=null?Math.round(peff(p,sl[UI.slot][0])):null;
  return head+`<tr class="click ddrow ${g===2?'lunot':''}" data-a="pickXI" data-v="${p.id}" data-dd="${p.id}" title="Auf eine Position im Feld ziehen"><td>${posTag(p.p)}</td><td><div class="kname">${faceSVG(p,28)}<a href="#" class="plink" data-a="player" data-v="${p.id}" title="Spielerprofil öffnen" draggable="false">${esc(pname(p))}</a>${trIcons(p)}</div></td><td>${sbar(p.s)}${v!=null&&v!==Math.round(p.s)?`<span class="small mu">als ${sl[UI.slot][0]}: ${v}</span>`:''}</td><td class="num">${Math.round(p.fi)}%</td><td>${role} ${statusTxt(p)}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="pspair">${piCardHTML(cl)}${spCardHTML(cl)}</div>`;
};
SCR.training=()=>{trInit();calInit();
 const cl=UC();const ps=cl.sq.map(P);const av=k=>ps.reduce((s,p)=>s+p[k],0)/ps.length;
 const TRD={kond:'Fitness erholt sich schneller, Form steigt',tech:'Junge Spieler entwickeln sich am schnellsten',takt:'Mehr Teamstärke im nächsten Pflichtspiel',schuss:'Etwas mehr Teamstärke im nächsten Spiel',regen:'Erholung und Moral, kaum Fortschritt'};
 const m0=stripMon();const td=todayT();
 const opt=cur=>`<option value="">– frei –</option>`+Object.entries(TR_T).map(([k,[n]])=>`<option value="${k}" ${cur===k?'selected':''}>${n}</option>`).join('');
 const cols=[0,1,2,3,4,5,6].map(k=>{const t=addD(m0,k);const c=trDayCap(t);const d=G.tp[k];const past=t<td;
  const slot=(n,lbl)=>{if(n>=c.n)return `<div class="trs off"><span class="small">${lbl}</span><b>${n===1&&c.n===1?'Termin':'kein Training'}</b></div>`;const v=d[n];const col=v?TR_T[v][1]:'';
   return `<label class="trs ${v?'on':''}" style="${v?'--tc:'+col:''}"><span class="small">${lbl}</span><select data-ch="tp" data-k="${k}:${n}" aria-label="${WD[k]} ${lbl}">${opt(v)}</select></label>`};
  return `<div class="trd ${past?'past':''} ${t===td?'today':''}"><div class="trh"><b>${WDS[k]}</b> <span class="small mu">${new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}</span></div>
   ${c.n===0?`<div class="trblock ${c.camp?'camp':''}"><b>${esc(c.why)}</b><span class="small">kein Training</span></div>`:slot(0,'Vormittag')+slot(1,'Nachmittag')}
   ${c.n===1?`<div class="small mu trwhy">${esc(c.why)} – nur Vormittag</div>`:''}</div>`}).join('');
 const i0=Math.min(G.step,G.sched.length-1);const ses=trSessions(G.cal.dates[i0],stepEnd(i0));const cnt={};ses.forEach(x=>cnt[x]=(cnt[x]||0)+1);
 return `<h2>Training</h2>
 <div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Wochenplan</h3>
  <span class="row"><span class="small mu">Vorlage:</span>${Object.entries(TR_PRESET).map(([k,[n]])=>`<button class="btn sm" data-a="trPre" data-v="${k}">${n}</button>`).join('')}</span></div>
  <p class="small mu" style="margin:6px 0 10px">Der Plan gilt jede Woche. An Spieltagen, Testspielen und im Trainingslager fällt das Training aus; an Tagen mit einem Termin (etwa Sponsorenabend) gibt es nur das Vormittagstraining. Die Woche blätterst du mit der Kalenderleiste oben.</p>
  <div class="trweek">${cols}</div>
  <div class="row" style="margin-top:12px;gap:14px;align-items:flex-start;justify-content:space-between">
   <div class="small"><b>Bis zum nächsten Spiel:</b> ${ses.length} ${ses.length===1?'Einheit':'Einheiten'}${ses.length?' – '+Object.entries(cnt).map(([k,n])=>`<span class="trtag" style="--tc:${TR_T[k][1]}">${n}× ${TR_T[k][0]}</span>`).join(' '):''}</div>
   <div class="trleg small">${Object.entries(TR_T).map(([k,[n,c]])=>`<div><i style="background:${c}"></i><b>${n}</b> <span class="mu">${TRD[k]}</span></div>`).join('')}</div></div></div>
 <div class="grid g2" style="margin-top:14px">
 <div class="card"><h3>Intensität</h3><div class="chips">${['leicht','normal','hart'].map((t,i)=>`<button class="btn ${G.trainInt===i?'on':''}" data-a="ti" data-v="${i}">${t}</button>`).join('')}</div>
  <p class="small mu">Hartes Training bringt mehr Fortschritt, kostet aber Fitness, Moral und erhöht das Verletzungsrisiko. Viele Einheiten wirken stärker – zu viele ohne Regeneration kosten Kraft.</p>
  <div class="grid" style="gap:8px;margin:12px 0">${meter('Fitness',av('fi'))}${meter('Moral',av('mo'))}</div>
  <h3 style="margin-top:14px">Trainingslager</h3><p class="small mu" style="margin:0 0 8px">Trainingslager, Testspiele und Termine buchst du im Kalender.</p>
  <button class="btn" data-a="nav" data-v="kalender">Zum Kalender</button></div>
 <div class="card"><h3>Jugendarbeit</h3><p class="small mu" style="margin:0 0 8px">Bestimmt Anzahl und Talent der Jugendspieler, die jeden Sommer zum Profikader stoßen.</p>
  <div class="chips">${['keine','normal','gut','Spitze'].map((t,i)=>`<button class="btn sm ${G.yl===i?'on':''}" data-a="yl" data-v="${i}">${t}</button>`).join('')}</div>
  <h3 style="margin-top:16px">Lazarett &amp; Sperren</h3>${ps.filter(p=>p.inj>0||susTxt(p)).map(p=>`<div>${posTag(p.p)} ${esc(pname(p))} ${statusTxt(p)}</div>`).join('')||'<p class="mu">Alle Mann an Bord.</p>'}</div></div>`;
};
function pendHTML(){const L=G.pend||[];if(!L.length)return '';const T={buy:'Kauf',loan:'Leihe (kommt)',sell:'Verkauf',lout:'Leihe (geht)'};
 return `<div class="card" style="margin-top:14px"><h3>Vereinbarte Wechsel <span class="small mu" style="font-family:inherit;text-transform:none">– werden ${esc(nextWindowLbl())} vollzogen</span></h3><table><thead><tr><th>Art</th><th>Spieler</th><th>Verein</th><th class="num">Betrag</th><th></th></tr></thead><tbody>${L.map((o,i)=>{const p=P(o.pid);const c=C(o.t==='buy'||o.t==='loan'?o.from:o.cid);return `<tr><td><span class="tag ${o.t==='buy'||o.t==='loan'?'g':'y'}">${T[o.t]}</span></td><td>${posTag(p.p)} <b class="click" data-a="player" data-v="${p.id}">${esc(pname(p))}</b> <span class="small mu">${Math.round(p.s)}</span></td><td>${badge(c,18)} ${esc(c.name)}</td><td class="num">${fmtM(o.fee)}</td><td style="text-align:right"><button class="btn sm" data-a="pendX" data-v="${i}">${UI.pendC===i?'Wirklich zurückziehen?':'Zurückziehen'}</button></td></tr>`}).join('')}</tbody></table>
 <p class="small mu" style="margin:6px 0 0">Ablöse und Leihgebühren werden erst beim Wechsel fällig. Zurückziehen verärgert den Spieler.</p></div>`}
SCR.transfer=()=>{if(UI.tft==='scout')return scoutHTML();
 const t=UI.tf;const all=Object.values(G.P);const q=t.q.trim().toLowerCase();
 let res=all.filter(p=>p.cl!==G.uc&&(!t.pos||p.p===t.pos)&&p.s>=t.min&&p.a<=t.age&&(!t.land||(p.cl>=0&&C(p.cl).c===t.land))&&(t.mode!=='frei'||p.cl<0)&&(t.mode!=='liste'||p.tl)&&(!t.price||pval(p)<=t.price)&&(!q||pname(p).toLowerCase().includes(q)||(p.cl>=0&&C(p.cl).name.toLowerCase().includes(q))));
 res.sort((a,b)=>b.s-a.s);const shown=res.slice(0,80);
 const own=UC().sq.map(P).filter(p=>p.tl);
 return `<h2>Transfermarkt ${windowOpen()?'<span class="tag g">Fenster offen</span>':'<span class="tag r">Fenster geschlossen</span> <span class="small mu">Verhandeln geht trotzdem – vereinbarte Wechsel erfolgen '+nextWindowLbl()+'</span>'}</h2>${subnav([['markt','Markt'],['scout','Scouting']],'markt','tft')}${trbHTML()}${pendHTML()}
 <div class="card row" style="margin:14px 0">
  <input type="text" data-ch="tfq" value="${esc(t.q)}" placeholder="Name oder Verein" style="flex:1 1 180px">
  <select data-ch="tfpos"><option value="">Alle Positionen</option>${POS.map(p=>`<option ${t.pos===p?'selected':''}>${p}</option>`).join('')}</select>
  <select data-ch="tfland"><option value="">Alle Länder</option>${COUNTRIES.map(c=>`<option value="${c.c}" ${t.land===c.c?'selected':''}>${c.n}</option>`).join('')}</select>
  <label class="small">Stärke ab <input type="number" data-ch="tfmin" value="${t.min}" min="0" max="100" style="width:72px"></label>
  <label class="small">Alter bis <input type="number" data-ch="tfage" value="${t.age}" min="16" max="45" style="width:72px"></label>
  <select data-ch="tfprice"><option value="0">Jeder Preis</option>${[1e5,5e5,1e6,5e6,1e7,3e7,1e8].map(v=>`<option value="${v}" ${t.price===v?'selected':''}>bis ${fmtM(v)}</option>`).join('')}</select>
  <div class="chips">${[['alle','Alle'],['liste','Transferliste'],['frei','Vereinslos']].map(([k,l])=>`<button class="btn sm ${t.mode===k?'on':''}" data-a="tfmode" data-v="${k}">${l}</button>`).join('')}</div></div>
 ${own.length?`<div class="card" style="margin-bottom:14px"><h3>Deine Transferliste</h3>${own.map(p=>`<span class="tag y" style="margin:2px">${esc(pname(p))} · ${fmtM(pval(p))}</span>`).join('')}<p class="small mu" style="margin:6px 0 0">Angebote anderer Vereine landen in den News.</p></div>`:''}
 <div class="card scroll"><h3>${res.length} Treffer <span class="small mu">${res.length>80?'(die 80 stärksten)':''}</span></h3><table><thead><tr><th>Pos</th><th>Name</th><th class="num">Alter</th><th>Stärke</th><th class="hide-m">Talent</th><th>Verein</th><th class="num">Marktwert</th><th class="num hide-m">Gehalt</th></tr></thead><tbody>
 ${shown.map(p=>`<tr class="click" data-a="player" data-v="${p.id}"><td>${posTag(p.p)}</td><td><b>${esc(pname(p))}</b> <span class="small mu">${p.n}</span>${trIcons(p)} ${p.tl?'<span class="tag y">TL</span>':''}</td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td class="hide-m" style="white-space:nowrap">${talent(p)}${scBtn(p)}</td><td>${p.cl>=0?`<span class="row" style="gap:5px;flex-wrap:nowrap">${badge(C(p.cl),16)}${esc(C(p.cl).name)}</span>`:'<span class="tag g">vereinslos</span>'}</td><td class="num">${fmtM(pval(p))}</td><td class="num hide-m">${fmtM(p.w)}</td></tr>`).join('')||'<tr><td colspan="8" class="mu">Keine Spieler gefunden. Lockere die Filter.</td></tr>'}</tbody></table></div>`;
};
SCR.finanzen=()=>{const ft=UI.ft||'cur';const tabs=[['cur','Laufende Saison'],['tv','TV-Rechte'],['bil','Bilanz der Geschäftsjahre']];
 return `<h2>Finanzen</h2>${subnav(tabs,ft,'ft')}<div style="margin-top:14px">${ft==='bil'?bilHTML():ft==='tv'?tvHTML():finCurHTML()}</div>`};
function bilHTML(){const cur={y:G.y,club:UC().name,fin:G.fin,open:G.finOpen!=null?G.finOpen:null,close:UC().money,loan:G.loan,cur:1};const yrs=[cur].concat(G.bil||[]).slice(0,6);
 const cats={};yrs.forEach(b=>{for(const k in b.fin)cats[k]=(cats[k]||0)+b.fin[k]});const inc=Object.keys(cats).filter(k=>yrs.some(b=>(b.fin[k]||0)>0)&&cats[k]>=0).sort((a,b)=>cats[b]-cats[a]);const exp=Object.keys(cats).filter(k=>!inc.includes(k)).sort((a,b)=>cats[a]-cats[b]);
 const cell=v=>v==null||v===0?'<td class="num mu">–</td>':`<td class="num" style="color:${v<0?'var(--acc2)':'inherit'}">${fmtM(v)}</td>`;
 const sum=(b,f)=>Object.entries(b.fin).filter(([,v])=>f(v)).reduce((s,[,v])=>s+v,0);
 const head=`<tr><th>Posten</th>${yrs.map(b=>`<th class="num">${seasonLbl(b.y)}${b.cur?' <span class="small mu">(laufend)</span>':''}</th>`).join('')}</tr>`;
 const sec=(t,ks)=>`<tr><td colspan="${yrs.length+1}" style="background:#f3f5f8"><b>${t}</b></td></tr>`+ks.map(k=>`<tr><td>${esc(k)}</td>${yrs.map(b=>cell(b.fin[k])).join('')}</tr>`).join('');
 const tot=(t,f,bold)=>`<tr><td>${bold?'<b>'+t+'</b>':t}</td>${yrs.map(b=>{const v=f(b);return v==null?'<td class="num mu">–</td>':`<td class="num" style="color:${v<0?'var(--acc2)':'var(--ok)'}">${bold?'<b>':''}${fmtM(v)}${bold?'</b>':''}</td>`}).join('')}</tr>`;
 return `<div class="card scroll"><h3>Gewinn- und Verlustrechnung</h3><table><thead>${head}</thead><tbody>${sec('Erträge',inc)}${tot('Summe Erträge',b=>sum(b,v=>v>0))}${sec('Aufwendungen',exp)}${tot('Summe Aufwendungen',b=>sum(b,v=>v<0))}
 ${tot('Jahresergebnis',b=>sum(b,()=>true),1)}<tr><td colspan="${yrs.length+1}" style="background:#f3f5f8"><b>Vermögen</b></td></tr>${tot('Kontostand zu Beginn',b=>b.open)}${tot(yrs[0].cur?'Kontostand am Ende / aktuell':'Kontostand am Ende',b=>b.close)}${tot('Offener Kredit',b=>b.loan?-b.loan:0)}${tot('Eigenkapital (Konto − Kredit)',b=>b.close-(b.loan||0),1)}</tbody></table>
 <p class="small mu" style="margin:8px 0 0">Ein Geschäftsjahr entspricht einer Saison (Juli bis Juni). Gezeigt werden die laufende und bis zu fünf abgeschlossene Saisons${(G.bil||[]).some(b=>b.club!==UC().name)?'; frühere Jahre können von einem anderen Verein stammen':''}.</p></div>`}
function finCurHTML(){
 const cl=UC();const ent=Object.entries(G.fin).sort((a,b)=>b[1]-a[1]);const inc=ent.filter(e=>e[1]>0),exp=ent.filter(e=>e[1]<0);const sum=ent.reduce((s,e)=>s+e[1],0);
 const rows=a=>a.map(([k,v])=>`<tr><td>${esc(k)}</td><td class="num" style="color:${v<0?'var(--acc2)':'var(--ok)'}">${fmtM(v)}</td></tr>`).join('')||'<tr><td class="mu" colspan="2">Noch keine Buchungen.</td></tr>';
 const wages=wageBill();
 return `<div class="grid g3">
 <div class="card"><div class="small mu">Kontostand</div><div class="big" style="color:${cl.money<0?'var(--acc2)':'inherit'}">${fmtM(cl.money)}</div><div class="small mu" style="margin-top:6px">Saisonbilanz bisher: <b style="color:${sum<0?'var(--acc2)':'var(--ok)'}">${fmtM(sum)}</b></div></div>
 <div class="card"><div class="small mu">Gehälter pro Jahr</div><div class="big">${fmtM(wages)}</div><div class="small mu" style="margin-top:6px">${cl.sq.length} Spieler unter Vertrag${G.trb?' · Transferbudget frei: <b>'+fmtM(trbLeft())+'</b>':''}</div></div>
 <div class="card"><div class="small mu">Sponsor</div><div style="font-weight:700;font-size:18px">${G.sp.main?esc(G.sp.main.n):'—'}</div><div class="small mu">${G.sp.main?fmtM(G.sp.main.fix)+' fix + '+fmtM(G.sp.main.win)+' je Sieg':'<button class="btn sm red" data-a="nav" data-v="sponsoren">Sponsor verhandeln</button>'}</div></div>
 <div class="card"><h3>Einnahmen ${seasonLbl(G.y)}</h3><table><tbody>${rows(inc)}</tbody></table></div>
 <div class="card"><h3>Ausgaben ${seasonLbl(G.y)}</h3><table><tbody>${rows(exp)}</tbody></table></div>
 <div class="card"><h3>Kredit</h3><p style="margin:0 0 6px">Offen: <b>${fmtM(G.loan)}</b> · Rahmen: ${fmtM(G.loanMax)}</p><p class="small mu" style="margin:0 0 10px">7 % Zinsen pro Saison, wöchentlich belastet.</p>
  <div class="row">${[.1,.25,.5].map(f=>`<button class="btn sm" data-a="loan" data-v="${niceRound(G.loanMax*f)}">+${fmtM(niceRound(G.loanMax*f))}</button>`).join('')}<button class="btn sm" data-a="repay" ${G.loan<=0?'disabled':''}>Tilgen</button></div></div></div>`;
}
function stadiumSVG(cap){const k=clamp(cap/81000,.05,1);const h=30+k*110,w=520;const tiers=cap>40000?3:cap>12000?2:1;
 let s='';for(let t=0;t<tiers;t++){const y=200-30-(t+1)*h/tiers;s+=`<path d="M${40-t*14} ${200-30-t*h/tiers} L${70+t*10} ${y} L${w-70-t*10} ${y} L${w-40+t*14} ${200-30-t*h/tiers}Z" fill="${['#2b3442','#323d4d','#3a4759'][t]}" stroke="#000"/>`;for(let i=0;i<40;i++)s+=`<circle cx="${80+t*10+i*((w-160-t*20)/40)}" cy="${y+8}" r="2" fill="${UC().col[i%2]}" opacity=".8"/>`}
 return `<svg class="stadium" viewBox="0 0 ${w} 200" aria-hidden="true"><rect width="${w}" height="200" fill="#0a0d12"/>${s}<path d="M20 200 L60 168 L${w-60} 168 L${w-20} 200Z" fill="#2b7a35"/><path d="M${w/2} 168 L${w/2} 200" stroke="#fff" opacity=".6"/>${[60,w-60].map(x=>`<rect x="${x-2}" y="${200-30-h-30}" width="4" height="${h+30}" fill="#1a1f27"/><rect x="${x-14}" y="${200-30-h-38}" width="28" height="10" fill="#fffbe6"/>`).join('')}</svg>`}
function tafStdCard(){const s=std(),tf=s.tf||0,cur=TAF_LVL[tf],nx=TAF_LVL[tf+1];const sp=G.sp&&G.sp.taf;
 return `<div class="card" style="margin-top:14px"><div class="grid g2" style="align-items:center"><div><h3>Anzeigetafel <span class="pips">${TAF_LVL.slice(1).map((x,i)=>`<i class="${i<tf?'on':''}"></i>`).join('')}</span></h3>
  <p class="small" style="margin:0 0 6px"><b>${cur.n}</b> · ${cur.m} m²${cur.att?` · +${Math.round(cur.att*100)} % Zuschauer`:''}</p>
  <p class="small mu" style="margin:0 0 10px">Eine größere Tafel zieht etwas mehr Zuschauer an und ist für Werbepartner deutlich mehr wert. ${sp?'Werbepartner: <b style="color:var(--ink)">'+esc(sp.n)+'</b> ('+fmtM(sp.fix)+' pro Saison).':'Noch kein Werbepartner – Angebote unter Sponsoren.'}${tf?' Unterhalt: '+fmtM(Math.round(cur.c*.0015))+' pro Woche.':''}</p>
  ${s.tfb?`<p>Bauarbeiten an der Anzeigetafel: noch ${s.tfb.w} Wochen.</p>`:nx?`<button class="btn" data-a="tafbuild">Ausbauen: ${nx.n} (${nx.m} m²) · ${fmtM(nx.c)} · ${nx.w} Wochen</button>`:'<span class="tag g">Voll ausgebaut</span>'}</div>
  <div class="tafel lv${tf}"><div class="tf-top">${esc(UC().name.slice(0,14))} <b>2</b> : <b>1</b> GAST</div><div class="tf-ad">${sp?esc(sp.n):'Ihre Werbung hier'}</div></div></div></div>`}
SCR.stadion=()=>{const ssub=t=>`<div style="margin-bottom:14px">${subnav([['std','Stadion'],['nb','Neubau'+(G.nb&&G.nb.phase==='build'?' · '+Math.round((1-G.nb.wl/G.nb.weeks)*100)+' %':'')]],t,'sstt')}</div>`;
 if(UI.sstt==='nb'){setTimeout(nbSum,0);return `<h2>Stadion</h2>${ssub('nb')}${nbHTML()}`}
 const cl=UC(),s=std(),L=UL();const pc=UI.spc||'L';const PR=stdPr(pc);const cf=STD_COMP[pc][1];const g=stdGate(null,pc==='P'?1.1:pc==='E'?1.3:1,pc);const k0=UI.sbk||'sitz_d';const cat=STD_CAT.find(x=>x[0]===k0);
 const need=flNeed();const fl=FL_LVL[s.fl];const nx=FL_LVL[s.fl+1];
 const rows=STD_CAT.map(([k,n,m,,cov])=>`<tr><td><b>${n}</b>${cov?'':' <span class="small mu">· wetteranfällig</span>'}</td><td class="num">${fmtN(s.c[k])}</td><td><input type="number" min="1" max="${Math.round(L.pr*m*cf*5)}" value="${PR[k]}" data-ch="stp" data-k="${k}" style="width:80px" ${s.c[k]?'':'disabled'}> €</td><td class="num small mu">${Math.round(L.pr*m*cf)} €</td><td class="num">${s.c[k]?fmtN(g.by[k])+' <span class="small mu">('+Math.round(g.by[k]/s.c[k]*100)+' %)</span>':'–'}</td><td class="num">${s.c[k]?fmtM(g.by[k]*PR[k]):'–'}</td></tr>`).join('');
 const amts=k0==='loge'?[20,50,100,200]:[500,1000,2500,5000];const sc=stdSeatCost(k0);
 const roofK=Object.keys(STD_ROOF).filter(k=>s.c[k]>0);
 const bLbl=s.b?(s.b.roof?`Überdachung von ${fmtN(s.b.s)} ${STD_CAT.find(x=>x[0]===s.b.k)[1].split(',')[0]}`:`+${fmtN(s.b.s)} ${STD_CAT.find(x=>x[0]===s.b.k)[1]}`)+`, noch ${s.b.w} Wochen`:'';
 return `<h2>Stadion</h2>${ssub('std')}${G.nb&&G.nb.phase==='build'?`<div class="card" style="margin-bottom:14px">🏗️ Neues Stadion im Bau: <b>${Math.round((1-G.nb.wl/G.nb.weeks)*100)} %</b>, noch ${G.nb.wl} Wochen${G.nb.away?' · wir spielen im Ausweichstadion ('+fmtN0(nbAwayCap())+' Plätze)':''}. <a href="#" data-a="sstt" data-v="nb">Zur Baustelle</a></div>`:''}<div class="grid g2"><div class="card">${stadiumSVG(cl.cap)}<div class="row" style="justify-content:space-between;margin-top:8px"><div><div class="small mu">Fassungsvermögen</div><div class="big">${fmtN(cl.cap)}</div></div><div><div class="small mu">Letztes Heimspiel</div><div class="big">${G.lastAtt?fmtN(G.lastAtt):'–'}</div>${G.lastAtt?`<div class="small mu">${Math.round(G.lastAtt/cl.cap*100)} % Auslastung</div>`:''}</div><div><div class="small mu">Saisonschnitt</div><div class="big">${G.attS&&G.attS.y===G.y&&G.attS.n?fmtN(Math.round(G.attS.sum/G.attS.n)):'–'}</div>${G.attS&&G.attS.y===G.y&&G.attS.n?`<div class="small mu">${Math.round(G.attS.sum/G.attS.n/cl.cap*100)} % · ${G.attS.n} Heimspiele</div>`:''}</div><div><div class="small mu">Flutlicht</div><div class="big">${fmtN(fl.lux)} Lux</div></div></div></div>
 <div class="card"><h3>Flutlicht <span class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=s.fl?'on':''}"></i>`).join('')}</span></h3>
  <p class="small" style="margin:0 0 6px">Liga-Auflage: mindestens <b>${fmtN(FL_LVL[need].lux)} Lux</b> ${s.fl>=need?'<span class="tag g">erfüllt</span>':'<span class="tag r">nicht erfüllt</span>'} · Europapokal: <b>${fmtN(FL_LVL[FL_EURO].lux)} Lux</b> ${s.fl>=FL_EURO?'<span class="tag g">erfüllt</span>':'<span class="tag r">nicht erfüllt</span>'}</p>
  <p class="small mu" style="margin:0 0 10px">Wer die Auflagen nicht erfüllt, zahlt bei jedem Heimspiel eine Strafe. Besseres Licht bringt etwas mehr Zuschauer, TV-Geld und Sponsorengeld. Unterhalt: ${fmtM(s.fl*1500)} pro Woche.</p>
  ${s.fb?`<p>Bauarbeiten am Flutlicht: noch ${s.fb.w} Wochen.</p>`:nx?`<button class="btn" data-a="flbuild">Ausbauen auf ${fmtN(nx.lux)} Lux · ${fmtM(nx.c)} · ${nx.w} Wochen</button>`:'<span class="tag g">Voll ausgebaut</span>'}</div></div>
 ${tafStdCard()}
 <div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Tribünen und Eintrittspreise</h3><span class="row"><span class="small mu">Preise für:</span><span class="chips">${Object.entries(STD_COMP).map(([k,[n]])=>`<button class="btn sm ${pc===k?'on':''}" data-a="spc" data-v="${k}">${n}</button>`).join('')}</span>${pc!=='L'?'<button class="btn sm" data-a="spcCopy">Meisterschaftspreise übernehmen</button>':''}</span></div>
 <p class="small mu" style="margin:6px 0 8px">${pc==='L'?'Gilt für alle Ligaspiele und Testspiele.':pc==='P'?'Gilt für Heimspiele im Landespokal. Pokalspiele ziehen etwas mehr Zuschauer – die Fans akzeptieren etwas höhere Preise.':'Gilt für Heimspiele im Europapokal. Internationale Abende sind gefragt – hier sind deutlich höhere Preise üblich.'} Prognose bei einem durchschnittlichen Gegner.</p><table><thead><tr><th>Bereich</th><th class="num">Plätze</th><th>Preis</th><th class="num">Ligaüblich</th><th class="num">Prognose</th><th class="num">Einnahmen</th></tr></thead><tbody>${rows}<tr><td><b>Gesamt</b></td><td class="num"><b>${fmtN(cl.cap)}</b></td><td></td><td></td><td class="num"><b>${fmtN(g.tot)}</b></td><td class="num"><b>${fmtM(g.rev)}</b></td></tr></tbody></table>
  <p class="small mu" style="margin:8px 0 0">Prognose für ein Heimspiel gegen einen durchschnittlichen Gegner. Unüberdachte Plätze bleiben bei schlechtem Wetter und im Winter öfter leer. Logen bringen viel Geld, sind aber nur bei starken Vereinen gefragt. Zu teure Karten vertreiben die Fans.</p></div>
 <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Tribünen ausbauen</h3>${s.b?`<p>Bauarbeiten laufen: ${bLbl}.</p>`:`<div class="row" style="margin-bottom:10px"><select data-ch="sbk">${STD_CAT.map(([k,n])=>`<option value="${k}" ${k===k0?'selected':''}>${n}</option>`).join('')}</select><span class="small mu">${fmtM(sc)} pro Platz</span></div>
  <div class="grid" style="gap:8px">${amts.map(o=>`<button class="btn" data-a="sbuild" data-v="${k0}:${o}" style="text-align:left">+${fmtN(o)} ${cat[1]} <span class="mu small">· ${fmtM(o*sc)} · ${stdWeeks(k0,o)} Wochen</span></button>`).join('')}</div>`}</div>
  <div class="card"><h3>Überdachen</h3>${s.b?`<p class="mu">Während des Tribünenausbaus ist keine weitere Baustelle möglich.</p>`:roofK.length?`<div class="grid" style="gap:8px">${roofK.flatMap(k=>{const n=STD_CAT.find(x=>x[0]===k)[1].split(',')[0];const c=stdRoofCost(k);return [Math.min(1000,s.c[k]),s.c[k]].filter((v,i,a)=>a.indexOf(v)===i).map(v=>`<button class="btn" data-a="sroof" data-v="${k}:${v}" style="text-align:left">${v===s.c[k]?'Alle '+fmtN(v)+' '+n:fmtN(v)+' '+n} überdachen <span class="mu small">· ${fmtM(v*c)} · ${Math.round(2+v/1500)} Wochen</span></button>`)}).join('')}</div>`:'<p class="mu">Alle Plätze sind bereits überdacht.</p>'}</div></div>`;
};
function lgSelect(cur){return `<select data-ch="lgsel">${COUNTRIES.map((co,ci)=>`<optgroup label="${co.n}">${G.L.filter(L=>L.ci===ci).map(L=>`<option value="${L.id}" ${L.id===cur?'selected':''}>${co.n} · ${L.n}</option>`).join('')}</optgroup>`).join('')}</select>`}
SCR.liga=()=>{
 const L=G.L[UI.lg??UC().lg];const rd=UI.rd!=null&&UI.rd<L.res.length?UI.rd:L.res.length-1;
 const res=rd>=0?L.res[rd]:null;
 return `<h2>Ligen</h2><div class="card row" style="margin-bottom:14px">${lgSelect(L.id)}<span class="mu small">${L.r}/${L.fx.length} Spieltage gespielt</span></div>
 <div class="grid g2"><div class="card"><h3>Tabelle</h3>${tableHTML(L,table(L),0)}<p class="small mu" style="margin:8px 0 0">Grüner Rand: Aufstieg/Meister · Roter Rand: Abstieg</p>${isAutSplit(L)?`<p class="small" style="margin:8px 0 0"><b>Modus:</b> 22 Runden Grunddurchgang, danach Meistergruppe (Plätze 1–6) und Qualifikationsgruppe (7–12) mit je 10 Runden. Die Punkte werden seit 2026/27 nicht mehr halbiert. Meister ist der Erste der Meistergruppe, der Letzte der Qualifikationsgruppe steigt ab. Europacup-Play-off: Halbfinale Erster der Qualifikationsgruppe gegen Vierten der Meistergruppe (ein Spiel), Finale gegen den Dritten der Meistergruppe (Hin- und Rückspiel).</p>`:''}</div>
 <div class="grid" style="align-content:start"><div class="card"><h3>Ergebnisse <span class="row">${rd>0?`<button class="btn sm" data-a="rd" data-v="${rd-1}">◂</button>`:''}<span class="small">${rd>=0?rd+1+'. Spieltag':'noch nicht gespielt'}</span>${rd<L.res.length-1?`<button class="btn sm" data-a="rd" data-v="${rd+1}">▸</button>`:''}</span></h3>
  ${res?`<table><tbody>${res.map(([h,a,gh,ga])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b></td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`:''}</div>
  ${statsCard('L',L.ids.flatMap(id=>C(id).sq.map(P)))}</div></div>`;
};
SCR.pokal=()=>{
 const cup=G.cup;const co=COUNTRIES[UL().ci];const alive=cup.alive.includes(G.uc);
 return `<h2>${esc(co.cup)} ${seasonLbl(G.y)}</h2><div class="card" style="margin-bottom:14px">${cup.win!=null?`Pokalsieger: <b>${esc(C(cup.win).name)}</b>`:alive?'<span class="tag g">Wir sind noch dabei</span>':'<span class="tag r">Ausgeschieden</span>'} <span class="mu small">· ${cup.alive.length} Teams im Wettbewerb · ${cup.n} Runden</span></div>
 <div class="grid g2">${cup.rounds.map((r,k)=>`<div class="card"><h3>${cupRn(k)}</h3><table><tbody>${r.out.map(([h,a,gh,ga,pn])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b>${pn?`<div class="small mu">i.E. ${pn[0]}:${pn[1]}</div>`:''}</td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>${r.bye.length?`<p class="small mu">Freilos: ${r.bye.length} Teams</p>`:''}</div>`).reverse().join('')||'<div class="card mu">Die erste Runde wurde noch nicht gespielt.</div>'}</div>`;
};
SCR.historie=()=>{
 const h=G.hist;const last=h[0];
 return `<h2>Historie</h2><div class="grid g2"><div class="card scroll"><h3>Deine Karriere</h3><table><thead><tr><th>Saison</th><th>Verein</th><th>Liga</th><th class="num">Platz</th><th>Ziel</th></tr></thead><tbody>${h.map(x=>x.jl?`<tr><td>${seasonLbl(x.y)}</td><td class="mu">ohne Verein</td><td>–</td><td class="num">–</td><td>–</td></tr>`:`<tr><td>${seasonLbl(x.y)}</td><td>${esc(x.club)}</td><td>${esc(lgName(G.L[x.lg]))}</td><td class="num"><b>${x.pos}</b></td><td>${x.ok?'<span class="tag g">erreicht</span>':'<span class="tag r">verfehlt</span>'} <span class="small mu">${esc(x.goal)}</span></td></tr>`).join('')||'<tr><td colspan="5" class="mu">Noch keine Saison abgeschlossen.</td></tr>'}</tbody></table></div>
 <div class="card scroll"><h3>Meister ${last?seasonLbl(last.y):''}</h3>${last&&last.eu?`<p>${['cl','el','ecl'].map(k=>last.eu[k]!=null?EU_NAMES[k]+': <b>'+esc(C(last.eu[k]).name)+'</b>':'').filter(Boolean).join('<br>')}</p>`:''}${last?`<table><tbody>${G.L.map(L=>`<tr><td>${esc(lgName(L))}</td><td><b>${esc(C(last.champs[L.id]).name)}</b></td></tr>`).join('')}</tbody></table>`:'<p class="mu">Erscheint nach der ersten Saison.</p>'}</div></div>${(G.ythist||[]).length?`<div class="card scroll" style="margin-top:14px"><h3>Jugendturniere</h3><table><tbody>${G.ythist.slice(0,12).map(h=>`<tr><td>${seasonLbl(h.y)}</td><td>${YT_K[h.kind].ico} ${YT_K[h.kind].n} ${h.ag}</td><td>Sieger <b>${esc(h.win)}</b></td><td class="num">wir: ${h.us}.</td></tr>`).join('')}</tbody></table></div>`:''}${(G.stdhist||[]).length?`<div class="card scroll" style="margin-top:14px"><h3>Stadion</h3><table><tbody>${G.stdhist.slice(0,10).map(h=>`<tr><td>${seasonLbl(h.y)}</td><td>${esc(h.t)}</td></tr>`).join('')}</tbody></table></div>`:''}`;
};
SCR.optionen=()=>`<h2>Optionen</h2><div class="grid g2">${prefCardHTML()}
 <div class="card"><h3>Spielstand</h3><p class="small mu" style="margin:0 0 10px">Bis zu 5 Spielstände speichern, laden und löschen. Zusätzlich speichert das Spiel nach jeder Woche automatisch${SRV.on?' (alle paar Minuten auch auf dem Server)':' in diesem Browser'}.</p><div class="row"><button class="btn red" data-a="slots">Spielstände …</button><button class="btn" data-a="export">Spielstand kopieren</button></div>
 <details style="margin-top:12px"><summary>Spielstand einfügen</summary><textarea id="imp" placeholder="Kopierten Spielstand hier einfügen"></textarea><button class="btn sm" data-a="import" style="margin-top:6px">Laden</button></details></div>
 ${SRV.on?`<div class="card"><h3>Konto</h3><p class="small mu" style="margin:0 0 10px">Angemeldet als <b>${esc(SRV.user.display||SRV.user.username)}</b> (${esc(SRV.user.username)}). Deine Spielstände liegen auf dem Server.</p><div class="row"><a class="btn" href="/?passwort=1">Passwort ändern</a>${SRV.user.admin?'<a class="btn" href="/verwaltung">Verwaltung · Zugänge</a>':''}<button class="btn" data-a="logout">Abmelden</button></div></div>`:''}<div class="card"><h3>Vereinseditor</h3><label>Name deines Vereins<br><input type="text" id="rn" value="${esc(UC().name)}" maxlength="40" style="width:100%"></label><button class="btn" data-a="rename" style="margin-top:8px">Übernehmen</button></div>
 <div class="card"><h3>Spieler-Avatare</h3><p class="small mu" style="margin:0 0 10px">Darstellung der Gesichter im Spielerfenster.</p><div class="chips"><button class="btn sm ${(G.avs||'foto')==='foto'?'on':''}" data-a="avs" data-v="foto">Fotos (${typeof PHOTO_AV!=='undefined'?PHOTO_AV.n:0} Gesichter)</button><button class="btn sm ${G.avs==='comic'?'on':''}" data-a="avs" data-v="comic">Gezeichnet (jeder Spieler einzigartig)</button></div></div>
 <div class="card"><h3>Neues Spiel</h3><p class="small mu" style="margin:0 0 10px">Beendet die aktuelle Karriere. Deine 5 Speicherplätze bleiben erhalten.</p><button class="btn red" data-a="newgame">${UI.confirmNew?'Wirklich? Nochmal klicken':'Neue Karriere starten'}</button></div></div>`;

// ---------- Spielerkarte ----------
function boForm(p,pre){const b=p.bo||{};const ex=bonusExp(p);const B=Object.fromEntries(BONI.map(x=>[x[0],x]));const def=['TW','IV','AV'].includes(p.p);
 const grp=[['Einmalzahlungen',['hg','nat']],['Leistungsprämien',['se','pkt','tor','vor','zn']],['Erfolgsprämien',['kl','meist','pok','int']]];
 const st=k=>k==='hg'?stepFor(p.w*.3):['kl','meist','pok','int','nat'].includes(k)?stepFor(p.w*.15):stepFor(p.w/60);
 const row=k=>{if(!B[k]||(k==='zn'&&!def))return '';const[,n,d]=B[k];const v=k==='hg'?0:(b[k]||0);
  return `<tr><td><b>${n}</b><div class="small mu">${d}</div></td><td class="num small">${k==='hg'?'einmalig':k==='nat'&&p.natp?'schon Nationalspieler':['nat','kl','meist','pok','int'].includes(k)?Math.round((ex[k]||0)*100)+' % Chance':(ex[k]||0)<.05?'kaum':((ex[k]>=10?Math.round(ex[k]):ex[k].toLocaleString('de-DE',{maximumFractionDigits:1}))+'× /Saison')}</td><td style="white-space:nowrap">${mIn(pre+'_'+k,v,110,st(k))}</td><td class="num small" id="${pre}_e_${k}">–</td></tr>`};
 return `<div class="card boni2"><h3 style="margin:0 0 4px">Prämien <span class="small mu" style="font-family:inherit;text-transform:none;font-weight:400">– zählen mit dem erwarteten Wert zur Gehaltsforderung</span></h3><table class="botab"><thead><tr><th>Prämie</th><th class="num">erwartet</th><th>Betrag (€)</th><th class="num">≈ pro Saison</th></tr></thead><tbody>${grp.map(([g,ks])=>{const r=ks.map(row).join('');return r?`<tr class="bogrp"><td colspan="4">${g}</td></tr>${r}`:''}).join('')}</tbody></table></div>`}
// Gesamtpaket live berechnen (Gehalt + bewertete Prämien gegen Forderung)
function cpBox(pre,p,mode){return `<div class="cpsum" data-pre="${pre}" data-pid="${p.id}" data-mode="${mode}"><h3 style="margin:0 0 8px">Gesamtpaket</h3><div id="${pre}_sum"></div></div>`}
function cpUpdate(pre){const el=document.querySelector(`.cpsum[data-pre="${pre}"]`);if(!el)return;const p=P(+el.dataset.pid);if(!p)return;const ext=el.dataset.mode==='ext';
 const w=num('#'+(ext?'ct_w':'bw')),ys=$('#'+(ext?'ct_y':'by')),yrs=ys?+ys.value:3;const bo=cleanBo(readBo(pre),p);const ex=bonusExp(p);
 for(const[k]of BONI){const c=document.getElementById(pre+'_e_'+k);if(!c)continue;const v=bo[k]||0;c.textContent=!v?'–':k==='hg'?fmtM(v/Math.max(1,yrs))+' /J.':fmtM(v*(ex[k]||0))}
 const bv=bonusVal(p,bo,yrs);const need=ext?extNeed(p,yrs,($('#ct_p')||{}).value):playerDemand(p,G.uc);const tot=w+bv;const r=need?tot/need:1;
 const col=r>=1.02?'var(--ok)':r>=.95?'#d99a00':'var(--acc2)';const vd=r>=1.02?'sollte reichen':r>=.95?'knapp – kann klappen':'zu wenig';
 document.getElementById(pre+'_sum').innerHTML=`<div class="cprow"><span>Jahresgehalt</span><b>${fmtM(w)}</b></div><div class="cprow"><span>Prämien (Wert für den Berater)</span><b>${fmtM(bv)}</b></div><div class="cprow tot"><span>Paket pro Jahr</span><b>${fmtM(tot)}</b></div><div class="cprow"><span>Forderung etwa</span><b>${fmtM(niceRound(need))}</b></div>
  <div class="cpbar"><i style="width:${Math.min(100,r*100)}%;background:${col}"></i><em style="left:${Math.min(100,100/Math.max(1,r))}%"></em></div><div class="small" style="color:${col};font-weight:700;margin-top:4px">${Math.round(r*100)} % der Forderung · ${vd}</div>
  ${bo.hg?`<div class="small mu" style="margin-top:4px">Handgeld ${fmtM(bo.hg)} wird sofort fällig.</div>`:''}`}
document.addEventListener('input',e=>{const m=e.target.closest&&e.target.closest('#modal,#modal2');if(!m)return;const s=m.querySelector('.cpsum');if(s)cpUpdate(s.dataset.pre)});
document.addEventListener('change',e=>{const m=e.target.closest&&e.target.closest('#modal,#modal2');if(!m)return;const s=m.querySelector('.cpsum');if(s)cpUpdate(s.dataset.pre)});
function mIn(id,v,w,st){v=Math.max(0,Math.round(v||0));return `<span class="stp"><button type="button" class="stpb" data-a="stp" data-v="${id}:-1" aria-label="verringern" title="verringern">−</button><input type="text" inputmode="numeric" class="money" id="${id}" value="${fmtN(v)}" data-st="${st||stepFor(v)}" style="width:${w||130}px"><button type="button" class="stpb" data-a="stp" data-v="${id}:1" aria-label="erhöhen" title="erhöhen">+</button></span>`}
function readBo(pre){const o={};for(const[k]of BONI){const el=$('#'+pre+'_'+k);if(el)o[k]=num(el)}return o}
// ---------- Gesichter (prozedural, keine echten Personen) ----------
const SKIN={light:['#f6d7c3','#f1c9ad','#eebf9f','#f3cfb6'],med:['#e0ac84','#d49a6e','#c98d60','#dba37c'],tan:['#c68a5a','#b97d4e','#a86f45'],dark:['#8d5a3b','#7a4b2f','#6a3f26','#5a3420'],east:['#f2d2b0','#ecc69f','#e5bb92']};
const EASTA=['JPN','KOR','CHN','PRK','VIE','THA'],MIDE=['KSA','IRN','IRQ','QAT','UAE','JOR','OMA','BHR','KUW','SYR','LIB','PLE','EGY','MAR','ALG','TUN','LBY','TUR'];
function skinOf(p,r){const n=p.n;const t=C(NTN(n)?NTN(n).id:-1);const conf=t?t.conf:'UEFA';const x=r();
 if(EASTA.includes(n))return pick2(SKIN.east,r);if(MIDE.includes(n))return pick2(x<.6?SKIN.tan:SKIN.med,r);
 if(conf==='CAF')return pick2(x<.85?SKIN.dark:SKIN.tan,r);if(conf==='CONMEBOL'||conf==='CONCACAF')return pick2(x<.35?SKIN.light:x<.75?SKIN.med:x<.9?SKIN.tan:SKIN.dark,r);
 if(conf==='AFC'||conf==='OFC')return pick2(x<.5?SKIN.tan:SKIN.med,r);if(['FRA','ENG','NED','BEL','POR','SUI','GER','SWE'].includes(n))return pick2(x<.68?SKIN.light:x<.8?SKIN.med:x<.88?SKIN.tan:SKIN.dark,r);
 return pick2(x<.8?SKIN.light:SKIN.med,r)}
const pick2=(a,r)=>a[Math.floor(r()*a.length)];
function avGroup(p,r){const n=p.n;const t=NTN(n);const conf=t?t.conf:'UEFA';const x=r();
 if(EASTA.includes(n))return 'east';if(MIDE.includes(n))return x<.6?'olive':'med';
 if(conf==='CAF')return x<.8?'dark':'brown';if(conf==='CONMEBOL'||conf==='CONCACAF')return x<.3?'light':x<.6?'med':x<.8?'olive':x<.92?'brown':'dark';
 if(conf==='AFC'||conf==='OFC')return x<.5?'olive':'med';
 if(['FRA','ENG','NED','BEL','POR','SUI','GER','SWE'].includes(n))return x<.6?'light':x<.7?'rosy':x<.8?'med':x<.9?'brown':'dark';
 return x<.65?'light':x<.85?'rosy':'med'}
// Foto-Avatare (Vorlage des Nutzers, 90 Gesichter) – Sprite einmal als CSS hinterlegt
(function(){if(typeof PHOTO_AV==='undefined'||typeof document==='undefined')return;const st=document.createElement('style');st.textContent=`.phav{display:inline-block;flex:none;border-radius:12px;background-image:url(${PHOTO_AV.src});background-repeat:no-repeat;box-shadow:0 1px 3px rgba(0,0,0,.25)}`;document.head.appendChild(st)})();
const PH_POOL={};if(typeof PHOTO_AV!=='undefined')PHOTO_AV.g.forEach((g,i)=>(PH_POOL[g]=PH_POOL[g]||[]).push(i));
const phGrp=g=>({light:'light',rosy:'light',east:'med',med:'med',olive:'med',brown:'dark',dark:'dark'})[g]||'light';
// Fotos gleichmäßig verteilen: jedes Foto wird erst wiederverwendet, wenn alle anderen seiner Gruppe vergeben sind; fest im Spielstand (p.ph)
let PHC=null,PHG=null;
function phAssignAll(){if(PHC&&PHG===G)return;PHG=G;PHC=new Array(PHOTO_AV.n).fill(0);const all=Object.values(G.P).concat(Object.values(G.Y||{}));
 for(const q of all)if(q.ph!=null&&q.ph<PHOTO_AV.n)PHC[q.ph]++;else delete q.ph;
 const todo=all.filter(q=>q.ph==null).sort((x,y)=>(y.s||0)-(x.s||0));const clubSet={};
 for(const q of all)if(q.ph!=null&&q.cl>=0)(clubSet[q.cl]=clubSet[q.cl]||new Set()).add(q.ph);
 for(const q of todo)phPick(q,clubSet)}
function phPick(q,clubSet){const seed=hash((q.f||'')+(q.l||'')+q.id);const g=phGrp(avGroup(q,avRand(seed^0x9e3779b9)));const pool=PH_POOL[g]&&PH_POOL[g].length?PH_POOL[g]:PH_POOL.light;
 const used=q.cl>=0&&clubSet?(clubSet[q.cl]=clubSet[q.cl]||new Set()):null;let best=-1,bc=1e9;const st=seed%pool.length;
 for(let k=0;k<pool.length;k++){const t=pool[(st+k)%pool.length];if(used&&used.has(t))continue;if(PHC[t]<bc){bc=PHC[t];best=t;if(bc===0)break}}
 if(best<0)best=pool[st];q.ph=best;PHC[best]++;if(used)used.add(best)}
function photoAv(p,size){phAssignAll();if(p.ph==null)phPick(p,null);const t=p.ph;const W=size,H=Math.round(size*PHOTO_AV.h/PHOTO_AV.w);const c=t%PHOTO_AV.c,rr=Math.floor(t/PHOTO_AV.c);
 return `<span class="phav" role="img" aria-label="Spielerfoto" style="width:${W}px;height:${H}px;background-size:${W*PHOTO_AV.c}px ${H*PHOTO_AV.r}px;background-position:-${c*W}px -${rr*H}px"></span>`}
// Comic-Avatar: fester, praktisch einmaliger Schlüssel je Spieler (Zufallszahl + Hautton-Gruppe nach Herkunft)
function avAssign(p){G.avn=(G.avn||0)+1;const seed=(hash('av'+(p.oid||p.id))^Math.imul(G.avn,2654435761))>>>0;const grp=avGroup(p,avRand(seed^0x51ed27));p.av=seed+'|'+grp}
function avFromKey(k,age){const[s,g]=String(k).split('|');return avatarOpts(+s||1,g||null,age)}
function faceSVG(p,size=58){if((G.avs||'foto')==='foto'&&typeof PHOTO_AV!=='undefined')return photoAv(p,size);if(!p.av)avAssign(p);{const o=avFromKey(p.av,p.a);o.id='p'+p.id+'_'+size;const col=p.cl>=0?C(p.cl):null;if(col){o.shirt=col.col[0];o.trim=col.col[1]}return avatarSVG(o,size)}const seed=hash((p.f||'')+(p.l||'')+p.id);const r=avRand(seed^0x9e3779b9);const o=avatarOpts(seed,avGroup(p,r),p.a);o.id='p'+p.id+'_'+size;
 const col=p.cl>=0?C(p.cl):null;if(col){o.shirt=col.col[0];o.trim=col.col[1]}return avatarSVG(o,size)}
// Vereinszugehörigkeit und Transferhistorie im Spielerfenster
const TH_T={buy:'Kauf',free:'ablösefrei',loan:'Leihe',loanret:'Rückkehr',youth:'Jugend',out:'Abgang'};
const thClub=id=>id===-2?'Nachwuchs':id<0?'vereinslos':esc(C(id)?C(id).name:'?');
function thHTML(p){const kv=(k,v)=>`<div><div class="small mu">${k}</div><div style="font-weight:700">${v}</div></div>`;const si=sinceOf(p);const sd=si?si.d:startDay();const fmt=t=>new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
 const wk=Math.max(0,Math.round((nowDay()-sd)/6048e5));const dur=wk<1?'diese Woche':wk<9?wk+' Woche'+(wk>1?'n':''):(()=>{const m=Math.round(wk/4.35);return m<24?m+' Monate':(m/12).toFixed(1).replace('.',',')+' Jahre'})();
 const where=p.cl>=0?'Im Verein seit':'Vereinslos seit';
 let fee='',feeSub='';if(!si){fee='–';feeSub='bereits bei Spielbeginn im Verein'}else if(si.t==='buy'&&si.fee>0){fee=fmtM(si.fee);feeSub='von '+thClub(si.from)}else if(si.t==='loan'){fee=si.fee?fmtM(si.fee):'–';feeSub='Leihgebühr · von '+thClub(si.from)}else if(si.t==='youth'){fee='–';feeSub='aus dem Nachwuchs'}else if(si.t==='loanret'){fee='–';feeSub='zurück von der Leihe'}else{fee='ablösefrei';feeSub=si.from>=0?'von '+thClub(si.from):'war vereinslos'}
 const val=si&&si.t==='buy'&&si.fee>0?Math.round((pval(p)-si.fee)/si.fee*100):null;
 const rows=(p.th||[]).slice().reverse();
 return `<div class="grid g3" style="gap:12px;margin-top:12px">${kv(where,fmt(sd)+'<div class="small mu">'+(si?'':'Spielbeginn · ')+dur+'</div>')}${kv(si&&si.t==='loan'?'Leihgebühr':'Ablöse',fee+'<div class="small mu">'+feeSub+'</div>')}${val!=null?kv('Wert seither',`<span style="color:${val>=0?'var(--ok)':'var(--acc2)'}">${val>=0?'+':''}${val} %</span><div class="small mu">Marktwert jetzt ${fmtM(pval(p))}</div>`):''}</div>
 ${rows.length?`<details class="thist" ${rows.length<=4?'open':''}><summary><b>Transferhistorie</b> <span class="small mu">(${rows.length} Wechsel seit Spielbeginn)</span></summary><table><thead><tr><th>Datum</th><th>Wechsel</th><th>Art</th><th class="num">Betrag</th></tr></thead><tbody>${rows.map(h=>`<tr><td class="small">${fmt(h.d)}</td><td>${thClub(h.from)} → ${thClub(h.to)}</td><td><span class="tag ${h.to===G.uc?'g':h.from===G.uc?'y':''}">${TH_T[h.t]||h.t}</span></td><td class="num">${h.fee?fmtM(h.fee):'–'}</td></tr>`).join('')}</tbody></table></details>`:''}`}
function bclForm(p,club,t){const id=p.id;const keep=UI.bcl&&UI.bcl.pid===id?UI.bcl:null;const c=(keep&&keep.c)||{};const fee=keep?keep.fee:(p.tl&&p.tp?p.tp:niceRound(pval(p)));const d=sclOdds(id,G.uc);const st=stepFor(fee);
 const left=trbLeftFor(id),pb=trbPb();const mp=G.mp&&HU(p.cl);
 const row=(lbl,hint,inp)=>`<tr><td><b>${lbl}</b><div class="small mu">${hint}</div></td><td style="white-space:nowrap">${inp}</td></tr>`;
 const cls=mp?'':`<details id="bcd" ${keep&&keep.open||sclTxt(c)?'open':''} style="margin-top:8px"><summary>Zusatzklauseln anbieten (Prämien, Weiterverkauf)</summary>
  <p class="small mu" style="margin:6px 0">Statt alles sofort zu zahlen, kannst du einen Teil der Ablöse an Bedingungen knüpfen. ${esc(club.name)} rechnet die Klauseln nach ihrer Wahrscheinlichkeit an – unsichere Prämien zählen weniger als Bargeld. Alle Prämien gelten ${SCL_YRS} Saisons.</p>
  <table><tbody>
  ${row('Erfolgsprämie','wenn wir Meister werden (Chance ca. '+Math.round(d.me*100)+' %)',mIn('bc_me',c.me||0,130,st))}
  ${row('Europapokal-Prämie','wenn wir uns für den Europapokal qualifizieren (ca. '+Math.round(d.eu*100)+' %)',mIn('bc_eu',c.eu||0,130,st))}
  ${row('Einsatzprämie','sobald er bei uns so viele Pflichtspiele hat (ca. '+d.gps+' pro Saison)',mIn('bc_ga',c.ga||0,130,st)+` nach <select id="bc_gn">${[10,20,30,50,75,100].map(n=>`<option value="${n}" ${(c.gn||20)===n?'selected':''}>${n}</option>`).join('')}</select> Spielen`)}
  ${row('Torprämie','sobald er bei uns so viele Pflichtspieltore erzielt hat (ca. '+String(d.gls).replace('.',',')+' pro Saison)',mIn('bc_go',c.go||0,130,st)+` nach <select id="bc_gz">${[5,10,15,20,30,50].map(n=>`<option value="${n}" ${(c.gz||10)===n?'selected':''}>${n}</option>`).join('')}</select> Toren`)}
  ${row('Weiterverkaufsbeteiligung','Anteil an der Ablöse, wenn wir ihn weiterverkaufen',mIn('bc_rs',c.rs||0,70,5)+' %')}
  </tbody></table></details>`;
 const over=fee>left&&isFinite(left);
 return `<div class="row"><label>Feste Ablöse ${mIn('bf',fee,150)}</label><button class="btn red" data-a="clubOffer" data-v="${id}">Angebot an ${esc(club.name)}</button><span class="small mu">Marktwert ${fmtM(pval(p))}${p.tl&&p.tp?' · steht für '+fmtM(p.tp)+' auf der Transferliste':''}${t&&t.y===G.y&&t.n?' · '+(3-t.n)+' Versuch'+(3-t.n>1?'e':'')+' übrig':''}</span></div>
 ${G.trb?`<div class="row small" style="margin-top:6px;gap:8px"><span class="mu">Transferbudget für ihn: <b>${fmtM(left)}</b>${pb&&pb.pid===id?' <span class="tag g">Sonderfreigabe '+fmtM(pb.v)+'</span>':''}</span>${pb&&pb.pid===id?'':`<button class="btn sm" data-a="trbPl" data-v="${id}" title="Der Vorstand entscheidet nach Stärke, Alter, Preis, Kontostand und seinem Vertrauen in dich.">Vorstand um Freigabe bitten</button>`}${over?'<span style="color:var(--acc2)">Die Ablöse liegt über dem freien Budget.</span>':''}</div>`:''}
 ${cls}`}
function playerModal(id,msg){
 const p=P(id);const own=p.cl===G.uc;const cl=p.cl>=0?C(p.cl):null;
 const kv=(k,v)=>`<div><div class="small mu">${k}</div><div style="font-weight:700">${v}</div></div>`;
 let act='';
 const ed=`<details style="margin-top:12px"><summary>Name bearbeiten (Editor)</summary><div class="row" style="margin-top:8px"><input type="text" id="pf" value="${esc(p.f)}" placeholder="Vorname" maxlength="30"><input type="text" id="pl" value="${esc(p.l)}" placeholder="Nachname" maxlength="40"><button class="btn sm" data-a="pname" data-v="${id}">Speichern</button></div></details>`;
 if(own&&p.ln){act=`<div class="card" style="margin-top:12px"><h3>Leihspieler</h3><p style="margin:0">Ausgeliehen von <b>${esc(C(p.ln.f).name)}</b> bis Saisonende. Ihr zahlt ${Math.round(p.ln.ws*100)} % seines Gehalts. Verlängerung oder Verkauf sind nicht möglich.</p></div>`}
 else if(own){const dem=playerDemand(p,G.uc);const rel=niceRound(Math.max(0,p.c-G.y+1)*p.w*.5);
  act=`<div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Vertrag verlängern</h3><button class="btn on" data-a="ctOpen" data-v="${id}">Anbieten</button></div>${p.prom?`<p class="small mu" style="margin:6px 0 0">Versprechen: ${PROMS[p.prom.k][0]}${p.ak?' · Ausstiegsklausel '+fmtM(p.ak):''}</p>`:''}${G.capt===p.id?'<p class="small" style="margin:6px 0 0"><span class="tag g">Kapitän</span></p>':''}</div>
  <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Verkaufen ${p.tl?'<span class="tag y">auf der Transferliste</span>':''}</h3><div class="row"><label>Ablöseforderung <input type="text" inputmode="numeric" class="money" id="tp" value="${fmtN(p.tp||niceRound(pval(p)))}" step="${pval(p)>2e6?100000:10000}" style="width:150px"></label></div><p class="small mu" style="margin:6px 0 8px">Marktwert ${fmtM(pval(p))}. Je höher die Forderung über dem Marktwert liegt, desto seltener kommen Angebote.</p><div class="row"><button class="btn ${p.tl?'':'on'}" data-a="tl" data-v="${id}">${p.tl?'Forderung ändern':'Auf Transferliste setzen'}</button>${p.tl?`<button class="btn" data-a="tloff" data-v="${id}">Von Transferliste nehmen</button>`:''}</div></div>
  <div class="card"><h3>Verleihen ${p.lo?'<span class="tag y">auf der Leihliste</span>':''}</h3><div class="row"><label>Leihgebühr <input type="text" inputmode="numeric" class="money" id="lpf" value="${fmtN(p.lf||loanRef(p))}" step="10000" style="width:130px"></label><label>Leihverein zahlt <select id="lpw">${[[.5,'50 %'],[.75,'75 %'],[1,'100 %']].map(([v,t])=>`<option value="${v}" ${(p.lws||.75)===v?'selected':''}>${t}</option>`).join('')}</select> Gehalt</label></div><p class="small mu" style="margin:6px 0 8px">Übliche Leihgebühr ca. ${fmtM(loanRef(p))}. Leihe bis Saisonende.</p><div class="row"><button class="btn ${p.lo?'':'on'}" data-a="lo" data-v="${id}">${p.lo?'Bedingungen ändern':'Zum Verleih anbieten'}</button>${p.lo?`<button class="btn" data-a="looff" data-v="${id}">Nicht mehr verleihen</button>`:''}</div></div></div>
  ${p.bcl?`<div class="card" style="margin-top:12px"><h3 style="margin:0 0 4px">Klauseln aus dem Kauf (an ${esc(C(p.bcl.from).name)})</h3><div class="small">${esc(sclTxt(p.bcl))} · gilt bis ${seasonLbl(p.bcl.y+SCL_YRS-1)}${p.bcl.gn?' · bisher '+(p.ct[0]-p.bcl.gb)+' Pflichtspiele':''}${p.bcl.gz?' · bisher '+(p.ct[1]-p.bcl.gl)+' Tore':''}${[p.bcl.mp?'Meisterprämie bezahlt':'',p.bcl.ep?'Europapokal-Prämie bezahlt':'',p.bcl.gp?'Einsatzprämie bezahlt':'',p.bcl.tp?'Torprämie bezahlt':''].filter(Boolean).map(x=>' · <span class="tag y">'+x+'</span>').join('')}</div></div>`:''}
  <div class="row" style="margin-top:12px">${resOn()?`<button class="btn" data-a="resPm" data-v="${id}">${p.res?'↑ In die 1. Mannschaft':'↓ In die U23'}</button>`:''}<button class="btn" data-a="release" data-v="${id}">${UI.confirmRel===id?'Sicher? Abfindung '+fmtM(rel):'Entlassen'}</button></div>`}
 else{const dem=playerDemand(p,G.uc);const d=p.cl>=0?dealOf(p.id):null;
  {scInit();const m=G.sc.m.find(x=>x.pid===p.id);const kn=G.sc.k[p.id]!=null;
   var scc=(p.scl?`<div class="card" style="margin-top:12px"><h3 style="margin:0 0 4px">Klauseln aus unserem Verkauf</h3><div class="small">${esc(sclTxt(p.scl))}${p.scl.gn?' · bisher '+(p.ct[0]-p.scl.gb)+' Pflichtspiele':''}${[p.scl.mp?'Meisterprämie bezahlt':'',p.scl.ep?'Europapokal-Prämie bezahlt':'',p.scl.gp?'Einsatzprämie bezahlt':'',p.scl.tp?'Torprämie bezahlt':''].filter(Boolean).map(x=>' · <span class="tag g">'+x+'</span>').join('')}</div></div>`:'')+`<div class="card scp" style="margin-top:12px"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0 0 4px">🔍 Spieler scouten</h3><div class="small mu">${m?'Dein Scout beobachtet ihn – Bericht in '+m.wl+' '+(m.wl>1?'Wochen':'Woche')+'.':kn?'Bereits gescoutet. Ein neuer Bericht kann die Einschätzung verbessern, wenn dein Scout inzwischen besser ist.':'Talent noch unbekannt. Ein Scout beobachtet ihn und schätzt Talent und Stärke ein.'}${m?'':` · ca. ${scPWeeks(p)} ${scPWeeks(p)>1?'Wochen':'Woche'} · ${fmtM(scPCost(p))} pro Woche · ${G.sc.m.length} von ${scSlots()} Aufträgen belegt`}</div></div>${m?`<button class="btn sm" data-a="scStop" data-v="${m.id}">Abbrechen</button>`:`<button class="btn ${kn?'':'red'}" data-a="scP" data-v="${p.id}">${kn?'Erneut scouten':'Scout losschicken'}</button>`}</div></div>`}const t=G.talks&&G.talks[p.id];const club=p.cl>=0?C(p.cl):null;
  const contract=`<div class="cgrid"><div class="card"><h3 style="margin:0 0 8px">Grundvertrag</h3><div class="cfrow"><span>Jahresgehalt</span>${mIn('bw',dem,150)}</div><div class="cfrow"><span>Laufzeit</span><select id="by">${[1,2,3,4,5].map(y=>`<option value="${y}" ${y===3?'selected':''}>${y} Jahr${y>1?'e':''} (bis ${G.y+y})</option>`).join('')}</select></div><p class="small mu" style="margin:6px 0 0">Forderung etwa ${fmtM(dem)} pro Jahr.</p></div><div class="card">${cpBox('bb',p,'buy')}</div></div>${boForm(p,'bb')}<div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn red" data-a="buy" data-v="${id}">Vertrag anbieten</button></div>`;
  act=`<div class="card" style="margin-top:12px">${p.cl>=0?`
   <div class="negstep ${d?'done':'cur'}"><span class="nsn">1</span><div style="flex:1"><h3 style="margin:0 0 6px;display:block">Ablöse mit ${badge(club,18)} ${esc(club.name)} verhandeln</h3>
   ${d?`<p style="margin:0"><span class="tag g">Einigung</span> <b>${fmtM(d.fee)}</b> Ablöse${d.c&&sclTxt(d.c)?' plus '+esc(sclTxt(d.c)):''} · gilt noch ${Math.max(1,d.exp-G.step+1)} Wochen <button class="btn sm" data-a="dealX" data-v="${id}">Verhandlung abbrechen</button></p>`
   :bclForm(p,club,t)}</div></div>
   <div class="negstep ${d?'cur':'wait'}"><span class="nsn">2</span><div style="flex:1"><h3 style="margin:0 0 6px;display:block">Vertrag mit ${esc(pname(p))}</h3>${d?contract:'<p class="small mu" style="margin:0">Erst nach der Einigung mit dem Verein spricht der Spieler mit dir über Gehalt, Laufzeit und Prämien.</p>'}</div></div>`
   :`<h3>Vertragsangebot <span class="small mu" style="font-family:inherit;text-transform:none">– vereinslos, keine Ablöse</span></h3>${contract}`}
  ${p.cl>=0&&!p.ln?`<h3 style="margin-top:14px">Leihangebot (bis Saisonende)</h3><div class="row"><label>Leihgebühr ${mIn('lf',niceRound(Math.max(10000,pval(p)*.06)),130)}</label><label>Gehaltsanteil <select id="lw"><option value=".5">50 %</option><option value=".75">75 %</option><option value="1" selected>100 %</option></select></label><button class="btn" data-a="loanIn" data-v="${id}">Ausleihen</button></div>`:''}
  <p class="small mu" style="margin:6px 0 0">Kontostand: ${fmtM(UC().money)}${p.cl>=0&&!windowOpen()?' · <span style="color:var(--acc2)">Transferfenster geschlossen – bei Einigung wechselt er '+nextWindowLbl()+'</span>':''}</p></div>`}
 modal(`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap">${posTag(p.p)}${faceSVG(p)}<h2 style="margin:0">${esc(pname(p))}</h2></div><button class="btn sm" data-a="close" aria-label="Schließen">✕</button></div>
 <p class="mu" style="margin:4px 0 12px">${POSN[p.p]} · ${p.a} Jahre · Nation ${p.n} · ${cl?esc(cl.name):'vereinslos'} ${statusTxt(p)}</p>
 ${msg?`<div class="card" style="border-color:var(--led);margin-bottom:12px">${esc(msg)}</div>`:''}
 <div class="grid g3" style="gap:12px">${kv('Stärke',sbar(p.s))}${kv('Talent',talent(p))}${kv('Standards · Kopfball · Elfmeter',skHTML(p))}${kv('Marktwert',fmtM(pval(p)))}${kv('Form',(p.fo>0?'+':'')+p.fo.toFixed(1))}${kv('Fitness',Math.round(p.fi)+' %')}${kv('Moral',Math.round(p.mo))}${kv('Gehalt',fmtM(p.w)+'/Jahr')}${kv('Vertrag bis',p.c)}${kv('Saison',`${p.st[0]} Sp · ${p.st[1]} Tore · ${p.st[2]} Vorl. · Note ${p.st[6]?(p.st[5]/p.st[6]).toFixed(2):'–'}`)}${kv('Karriere',`${p.ct[0]} Spiele · ${p.ct[1]} Tore`)}</div>${trCard(p)}${thHTML(p)}${typeof scc==='string'?scc:''}${act}${ed}`);cpUpdate('bb');
}

// ---------- Woche / Spiel ----------
function weiter(){
 if(G.jl)return jlWeiter();
 if(G.ended){startSeason();save();if(!G.sp.main){UI.scr='sponsoren'}return renderAll()}
 if(G.step>=G.sched.length)return seasonEndFlow();
 if(!G.sp.main){UI.scr='sponsoren';renderAll();return toast('Ohne Hauptsponsor geht es nicht weiter – verhandle zuerst einen Vertrag.')}
 if(UI.mainRes&&UI.mainResStep===G.step){UI.frq=pendingFriendlies();return UI.frq.length?nextFriendly():doFinish(UI.mainRes)}
 if(G.mp){const f0=userFixture();const pr=mpPlayed(f0);if(pr){UI.frq=pendingFriendlies();UI.mainRes=null;UI.mainResStep=null;toast('Das Spiel '+C(pr.h).name+' – '+C(pr.a).name+' hat dein Mitspieler schon gespielt: '+pr.gh+':'+pr.ga+'.');return UI.frq.length?nextFriendly():doFinish(null)}}
 UI.frq=pendingFriendlies();UI.mainRes=null;
 const f=userFixture();if(!f)return UI.frq.length?nextFriendly():doFinish(null);
 const h=C(f.h),a=C(f.a);f.att=matchAtt(f);const missing=UC().sq.map(P).filter(p=>susIn(p)>0||p.inj>0);
 modal(`<h2>${esc(stepLbl(G.step))}</h2><div class="board" style="margin:12px 0"><div class="tm">${badge(h,40)}<span>${esc(h.name)}<div class="small mu">Stärke ${Math.round(h.ts)}</div></span></div><div class="score">– : –</div><div class="tm r"><span>${esc(a.name)}<div class="small mu">Stärke ${Math.round(a.ts)}</div></span>${badge(a,40)}</div></div>${attBox(f.att)}${tvHint(f)?`<p class="small" style="margin:0 0 8px"><b>${tvHint(f)}</b></p>`:''}${missing.length?`<p class="small" style="margin:0 0 8px"><b>Es fehlen:</b> ${missing.map(p=>esc(pname(p))+' <span class="mu">('+(p.inj>0?'verletzt, '+p.inj+' W.':'gesperrt, noch '+susIn(p)+' '+({P:'Pokalspiel',E:'Europapokalspiel'}[stepComp()]||'Ligaspiel')+(susIn(p)>1?'e':''))+')</span>').join(' · ')}</p>`:''}
 <p class="mu small">${f.agg?'Rückspiel – Hinspiel '+f.agg[1]+':'+f.agg[0]+' aus unserer Sicht '+(f.h===G.uc?f.agg[0]+':'+f.agg[1]:f.agg[1]+':'+f.agg[0])+'. ':''}${f.neutral?'Endspiel auf neutralem Platz.':f.h===G.uc?'Heimspiel.':'Auswärtsspiel bei '+esc(h.name)+'.'} Formation ${UC().form}, ${ALIGN[UC().tac.a+2]}.</p>
 <div class="row"><button class="btn red" data-a="live" autofocus>Live ansehen</button><button class="btn" data-a="liveText">Text-Live</button><button class="btn" data-a="instant">Sofortergebnis</button><button class="btn" data-a="toAufst">Aufstellung ändern</button></div>`);
 UI.fx=f;
}
function nextFriendly(){const e=UI.frq.shift();if(!e)return doFinish(UI.mainRes);const hm=e.home!==false;const f={h:hm?G.uc:e.opp,a:hm?e.opp:G.uc,fr:e};f.att=matchAtt(f);UI.fx=f;const h=C(f.h),a=C(f.a);
 modal(`<h2>Testspiel · ${esc(fmtWD(e.d))}</h2><div class="board" style="margin:12px 0"><div class="tm">${badge(h,40)}<span>${esc(h.name)}<div class="small mu">Stärke ${Math.round(h.ts)}</div></span></div><div class="score">– : –</div><div class="tm r"><span>${esc(a.name)}<div class="small mu">Stärke ${Math.round(a.ts)}</div></span>${badge(a,40)}</div></div>${attBox(f.att)}
 <p class="mu small">Freundschaftsspiel ${hm?'im eigenen Stadion':'auswärts'} – zählt nicht für Tabelle und Statistik. ${hm?'Zuschauereinnahmen ca. '+fmtM(e.inc):'Antrittsgage '+fmtM(e.inc)}. Gut, um Spieler zu testen: Aufstellung und Wechsel wie im Pflichtspiel.</p>
 <div class="row"><button class="btn red" data-a="live" autofocus>Live ansehen</button><button class="btn" data-a="liveText">Text-Live</button><button class="btn" data-a="instant">Sofortergebnis</button><button class="btn" data-a="toAufst">Aufstellung ändern</button></div>`)}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const cdist=(a,b)=>{const x=hx(a),y=hx(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])};
function liveCols(m){const h=C(m.s[0].cid).col,a=C(m.s[1].cid).col;let ac=a[0];if(cdist(h[0],ac)<160)ac=cdist(h[0],a[1])>=160?a[1]:(cdist(h[0],'#ffffff')>200?'#ffffff':'#ffd100');return[h[0],ac]}
function attBox(a,live){if(!a)return '';const pct=a.where==='neutral'?100:Math.round(a.n/a.cap*100);const full=a.where!=='neutral'&&a.n>=a.cap*.99;
 return `<div class="attbox ${full?'full':''}"><span class="ai" aria-hidden="true">👥</span><div style="flex:1"><div><b>${fmtN(a.n)}</b> ${live?'Zuschauer':'Zuschauer erwartet'}${a.where==='neutral'?' · neutraler Platz':' · Stadion fasst '+fmtN(a.cap)}${full?' · <b>ausverkauft!</b>':''}</div>${a.where!=='neutral'?`<div class="attbar"><i style="width:${Math.min(100,pct)}%"></i></div><div class="small mu">${pct} % Auslastung${a.where==='home'?' im eigenen Stadion':''}</div>`:''}</div></div>`}
const PITCH_SVG=`<rect x="-3" y="-3" width="111" height="74" fill="var(--grass)"/>${[0,2,4,6].map(i=>`<rect x="${i*15}" y="0" width="15" height="68" fill="var(--grass2)"/>`).join('')}<g stroke="#eef7ee" stroke-width=".35" fill="none" opacity=".9"><rect x="0" y="0" width="105" height="68"/><line x1="52.5" y1="0" x2="52.5" y2="68"/><circle cx="52.5" cy="34" r="9.15"/><circle cx="52.5" cy="34" r=".4" fill="#eef7ee"/><rect x="0" y="13.85" width="16.5" height="40.3"/><rect x="88.5" y="13.85" width="16.5" height="40.3"/><rect x="0" y="24.85" width="5.5" height="18.3"/><rect x="99.5" y="24.85" width="5.5" height="18.3"/><path d="M16.5 26.7a9.15 9.15 0 0 1 0 14.6M88.5 26.7a9.15 9.15 0 0 0 0 14.6"/><rect x="-1.8" y="30.34" width="1.8" height="7.32"/><rect x="105" y="30.34" width="1.8" height="7.32"/></g>`;
const LVT=[['live','Live'],['shots','Torschüsse'],['heat','Heatmap'],['flow','Verlauf']];
function liveModal(){
 const m=UI.m;const[h,a]=[C(m.s[0].cid),C(m.s[1].cid)];UI.lv='live';UI.hl=UI.hl||false;
 modal(`<div class="board"><div class="tm">${badge(h,36)}<span>${esc(h.name)}</span></div><div><div class="score" id="lsc">0:0</div><div class="mclock" id="lmin">0'</div></div><div class="tm r"><span>${esc(a.name)}</span>${badge(a,36)}</div></div>${UI.fx&&UI.fx.att?attBox(UI.fx.att,1):''}
 <div class="row lvbar" style="margin-top:10px;justify-content:space-between"><div class="row" style="gap:6px"><button class="btn" id="lpause" data-a="lpause">Pause</button>${[1,2,4].map(s=>`<button class="btn sm ${UI.sp===s?'on':''}" data-a="lsp" data-v="${s}">${s}×</button>`).join('')}<button class="btn sm ${UI.hl?'on':''}" data-a="lhl" id="lhlb">Nur Highlights</button><button class="btn sm" data-a="lend">Zum Ende</button><button class="btn sm" data-a="lsubOpen">🔁 Wechsel</button><button class="btn sm ${tvOn()?'on':''}" data-a="ltv" id="ltvb">🎬 Torvideo ${tvOn()?'an':'aus'}</button></div><div class="row" style="gap:6px"><span class="sgm"><button class="${UI.lmode!=='text'?'on':''}" data-a="lmode" data-v="2d">2D</button><button class="${UI.lmode==='text'?'on':''}" data-a="lmode" data-v="text">Text</button></span><span id="lvtabs" class="row" style="gap:6px;${UI.lmode==='text'?'display:none':''}">${lvTabs()}</span></div></div>
 <div class="grid lvgrid lvwrap ${UI.lmode==='text'?'txt':''}" id="lvwrap" style="margin-top:10px"><div><div id="lview">${lvPitch(m)}</div><div id="ltext" class="ltext"></div><div class="small mu" id="lcap" style="margin-top:6px;min-height:1.4em"></div><div id="lstat" style="margin-top:6px"></div></div>
 <div><div id="ltac"></div><div id="lconf"></div><ul class="ticker" id="ltick"></ul></div></div>`,true);
 UI.paused=false;UI.shown=0;UI.vg=0;UI.vidOn=false;UI.TX={q:[],last:0,lm:0,fill:0};lvInit(m);if(UI.lmode==='text')txStart(m);drawLive();loop();
}
const lvTabs=()=>LVT.map(([k,t])=>`<button class="btn sm ${UI.lv===k?'on':''}" data-a="lvv" data-v="${k}">${t}</button>`).join('');
function lvPitch(m){return `<div class="mpitch2"><svg id="lp" viewBox="-3 -3 111 74" aria-label="Spielfeld">${PITCH_SVG}<g id="lvz"></g><line id="loff" x1="0" y1="0" x2="0" y2="68" stroke="#ffd166" stroke-width=".35" stroke-dasharray="1 1" opacity="0"/><g id="lpl"></g><circle id="lball" cx="52.5" cy="34" r="1.05" fill="#fff" stroke="#111" stroke-width=".3"/></svg></div>`}
const lvMir=(t,x,y)=>t?[105-x,68-y]:[x,y];
function lvBase(m,t,k){const l=m.s[t].lay[k];return lvMir(t,4+l[2]*.55,l[1]*.68)}
function pitchCols(m){const LC=liveCols(m).slice();const gr='#2f8a3a';[0,1].forEach(i=>{if(cdist(LC[i],gr)<170){const alt=C(m.s[i].cid).col.find(c=>cdist(c,gr)>=170&&cdist(c,LC[1-i])>=160);LC[i]=alt||(cdist(LC[1-i],'#ffffff')>200?'#ffffff':'#ffd100')}});return LC}
function lvInit(m){const LC=pitchCols(m);const g=$('#lpl');if(!g)return;const pl=[];g.innerHTML='';
 m.s.forEach((S,t)=>S.lay.forEach((l,k)=>{const[x,y]=lvBase(m,t,k);const light=LC[t]==='#ffffff'||LC[t]==='#ffd100';const el=document.createElementNS('http://www.w3.org/2000/svg','g');
  el.innerHTML=`<circle r="1.95" fill="${LC[t]}" stroke="${light?'#111':'#fff'}" stroke-width=".4"/><text text-anchor="middle" dy=".72" font-size="1.9" font-weight="700" fill="${light?'#111':'#fff'}" font-family="Barlow,sans-serif">${k+1}</text>`;g.appendChild(el);pl.push({t,k,x,y,el})}));
 UI.LV={m,pl,b:{x:52.5,y:34,fx:52.5,fy:34,tx:52.5,ty:34,t0:0,d:1,arc:0},q:[],poss:0,focus:null,busy:false,last:performance.now(),hold:null};
 cancelAnimationFrame(UI.raf);UI.raf=requestAnimationFrame(lvFrame)}
const lvDur=v=>v/({1:1,2:1.9,4:3.6}[UI.sp]||1);
function lvPass(x,y,d,arc){const L=UI.LV,b=L.b;b.fx=b.x;b.fy=b.y;b.tx=x;b.ty=y;b.t0=performance.now();b.d=lvDur(d);b.arc=arc||0}
function lvMates(t){const L=UI.LV;return L.pl.filter(p=>p.t===t&&p.k>0&&L.m.s[t].xi[p.k]!=null)}
function lvMinute(m){const L=UI.LV;if(!L||!m.vz||!$('#lpl'))return;const mn=m.min;const sh=m.vz.sh.filter(e=>e.m===mn);L.poss=m.vz.pm[m.vz.pm.length-1]||0;
 if(sh.length){const e=sh[0];const t=e.t;const[sx,sy]=lvMir(t,e.x,e.y);const dir=t?-1:1;const w=lvMates(t).sort((a,b)=>dir*(b.x-a.x));const mid=w[Math.min(4,w.length-1)]||w[0],wing=w[1]||w[0];
  const gx=t?-1.2:106.2,gy=e.r==='goal'?34+(Math.random()-.5)*5:e.r==='wide'?(Math.random()<.5?27.5:40.5):34+(Math.random()-.5)*4;
  L.poss=t;L.busy=true;L.hold={m:mn,goal:sh.filter(x=>x.r==='goal').length?sh.filter(x=>x.r==='goal').map(x=>x.t):[]};
  const shotStep=()=>{if(e.r==='blocked')lvPass(sx-dir*3,sy+(Math.random()-.5)*8,300);else if(e.r==='saved')lvPass(t?1.6:103.4,gy,330,1);else lvPass(gx,gy,360,1.5)};
  const cx=t?0.5:104.5,cy=Math.random()<.5?0.5:67.5;const fkx=t?ri(20,30):ri(75,85),fky=ri(8,60);
  const steps=e.pen?[()=>{lvPass(sx,sy,500);L.focus={t,x:sx,y:sy}},()=>lvPass(gx,gy,350,1)]
   :e.k==='c'?[()=>lvPass(cx,cy,550),()=>{lvPass(sx,sy,700,e.hd?4:1.5);L.focus={t,x:sx,y:sy}},shotStep]
   :e.k==='f'&&!e.hd?[()=>{lvPass(sx,sy,500);L.focus={t,x:sx,y:sy}},()=>{},shotStep]
   :e.k==='f'?[()=>lvPass(fkx,fky,500),()=>{lvPass(sx,sy,700,4);L.focus={t,x:sx,y:sy}},shotStep]
   :[()=>{if(mid)lvPass(mid.x,mid.y,520)},()=>{if(wing)lvPass(wing.x+dir*8,wing.y,620,2.5)},()=>{lvPass(sx,sy,560,e.xg>.25?1:3);L.focus={t,x:sx,y:sy}},
   shotStep];
  steps.push(()=>{if(e.r==='goal')lvFlash();L.focus=null},()=>{if(e.r==='goal')lvPass(52.5,34,650);L.busy=false;L.hold=null;drawLive()});
  L.q=steps;L.next=0;$('#lcap')&&($('#lcap').textContent=(e.pen?'Elfmeter: ':e.k==='c'?'Ecke: ':e.k==='f'?'Freistoß: ':'Chance: ')+pname(P(e.p))+(e.hd?' kommt zum Kopfball':' kommt zum Abschluss')+' (xG '+e.xg.toFixed(2).replace('.',',')+')');return}
 if(UI.hl)return;
 const ms=lvMates(L.poss);if(!ms.length)return;const dir=L.poss?-1:1;const c=ms.filter(p=>dir*(p.x-L.b.x)>-10);const q=(c.length?c:ms)[Math.floor(Math.random()*(c.length||ms.length))];
 lvPass(q.x+(Math.random()-.5)*3,q.y+(Math.random()-.5)*3,420+Math.random()*260,Math.random()<.15?3:0)}
function lvFlash(){const p=$('.mpitch2');if(!p)return;p.classList.add('goalfx');setTimeout(()=>p.classList.remove('goalfx'),900)}
function lvFrame(now){const L=UI.LV;if(!L||!$('#lpl')){return}const dt=Math.min(80,now-L.last);L.last=now;
 if(L.q.length&&now>=(L.next||0)&&now-L.b.t0>=L.b.d){const f=L.q.shift();f();L.next=now+60}
 const b=L.b;const k=Math.min(1,(now-b.t0)/b.d);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;b.x=b.fx+(b.tx-b.fx)*e;b.y=b.fy+(b.ty-b.fy)*e;
 const bl=$('#lball');bl.setAttribute('cx',b.x.toFixed(2));bl.setAttribute('cy',b.y.toFixed(2));bl.setAttribute('r',(1.05+Math.sin(Math.PI*k)*b.arc*.22).toFixed(2));
 const m=L.m;const shift=(b.x-52.5)*.4;const sp=Math.min(1,dt*({1:1,2:1.7,4:3}[UI.sp]||1)/700);
 const near={};L.pl.forEach(p=>{if(m.s[p.t].xi[p.k]==null||p.k===0)return;const d=Math.hypot(p.x-b.x,p.y-b.y);if(!near[p.t]||d<near[p.t][1])near[p.t]=[p,d]});
 let dl=null;
 L.pl.forEach(p=>{const on=m.s[p.t].xi[p.k]!=null;p.el.style.display=on?'':'none';if(!on)return;const[bx,by]=lvBase(m,p.t,p.k);const own=p.t===L.poss;const dir=p.t?-1:1;let tx,ty;
  if(p.k===0){tx=bx+shift*.06;ty=34+(b.y-34)*.25}else{tx=bx+shift+dir*(own?8:-4)*(m.s[p.t].tac.a*.15+1);ty=by+(b.y-by)*(own?.12:.28)}
  if(near[p.t]&&near[p.t][0]===p&&!own){tx=b.x-dir*1.6;ty=b.y}
  if(L.focus&&L.focus.t===p.t&&near[p.t]&&near[p.t][0]===p){tx=L.focus.x;ty=L.focus.y}
  tx=clamp(tx,1,104);ty=clamp(ty,1.5,66.5);p.x+=(tx-p.x)*sp;p.y+=(ty-p.y)*sp;p.el.setAttribute('transform',`translate(${p.x.toFixed(2)},${p.y.toFixed(2)})`);
  if(p.k>0&&p.t!==L.poss){const v=p.t?p.x:105-p.x;if(dl==null||v>dl[0])dl=[v,p.x]}});
 const ol=$('#loff');if(ol){const show=UI.lv==='live'&&dl&&m.s[1-L.poss].tac.ab;ol.setAttribute('opacity',show?.85:0);if(dl){ol.setAttribute('x1',dl[1]);ol.setAttribute('x2',dl[1])}}
 UI.raf=requestAnimationFrame(lvFrame)}
function loop(){clearTimeout(UI.timer);const m=UI.m;if(!m||UI.paused)return;const L=UI.LV;const D=UI.duel;
 if(UI.vidOn){UI.timer=setTimeout(loop,120);return}
 if(UI.lmode==='text'&&UI.TX&&(UI.TX.q.length||UI.TX.run)){UI.timer=setTimeout(loop,60);return}
 if(L&&(L.busy||L.q.length)&&!$('#lpl')){L.q=[];L.busy=false;L.hold=null;L.focus=null}
 if(L&&(L.busy||L.q.length)&&!m.done){UI.timer=setTimeout(loop,40);return}
 if(m.done){drawLive();if(D)duelReport();return endLiveUI()}
 if(D&&!duelReady(m)){UI.timer=setTimeout(loop,120);return}
 if(D)dSeed(()=>m.step());else m.step();if(UI.lmode==='text')txMinute(m);else lvMinute(m);drawLive();if(m.min===45&&!m.done&&!D){UI.paused=true;drawLive();tacPanel();return}
 const quiet=UI.hl&&m.vz&&!m.vz.sh.some(e=>e.m===m.min);UI.timer=setTimeout(loop,D?(D.safe-m.min>2?40:quiet?60:250):quiet?25:{1:600,2:260,4:90}[UI.sp]);}
function drawLive(){
 const m=UI.m;if(!$('#lsc'))return;const L=UI.LV;const hold=UI.lmode==='text'?(UI.TX&&UI.TX.hold&&UI.TX.hold.m===m.min?UI.TX.hold:null):(L&&L.hold&&L.hold.m===m.min?L.hold:null);const g=m.g.slice();if(hold)hold.goal.forEach(t=>g[t]--);
 $('#lsc').textContent=g[0]+':'+g[1];$('#lmin').textContent=(m.done&&!hold?'Ende':m.min+"'")+(m.agg?' · Gesamt '+(g[0]+m.agg[0])+':'+(g[1]+m.agg[1]):'')+(m.pens&&!hold?' · i.E. '+m.pens[0]+':'+m.pens[1]:'');
 const tk=$('#ltick');for(;UI.shown<m.log.length;UI.shown++){const e=m.log[UI.shown];if(hold&&e.m>=hold.m)break;if(e.k==='goal'&&UI.lmode!=='text'&&!/^Elfmeterschießen/.test(e.t))goalShown(m);const li=document.createElement('li');li.className=e.k;li.innerHTML=`<span class="m">${e.m}'</span><span>${esc(e.t)}</span>`;tk.prepend(li)}
 if(!hold&&$('#lcap')&&UI.lv==='live')$('#lcap').textContent=m.done?'Abpfiff.':'Live: Die Mannschaften verschieben sich mit dem Ball.';
 const LC=liveCols(m);const tot=m.pc[0]+m.pc[1]||1;const ps=Math.round(m.pc[0]/tot*100);const cards=i=>Object.values(m.s[i].yc).length+'/'+m.s[i].red.length;const xg=m.vz?m.vz.xg:[0,0];
 const st=(l,a,b,pa)=>`<div class="stat"><b>${a}</b><div><div class="mid small">${l}</div>${pa!=null?`<div class="split"><i style="width:${pa}%;background:${LC[0]==="#ffffff"?"#cbd5e1":LC[0]}"></i><i style="flex:1;background:${LC[1]==="#ffffff"?"#cbd5e1":LC[1]}"></i></div>`:''}</div><b class="num">${b}</b></div>`;
 const xs=v=>v.toFixed(2).replace('.',',');
 $('#lstat').innerHTML=st('Ballbesitz',ps+'%',(100-ps)+'%',ps)+st('Torschüsse',m.s[0].shots,m.s[1].shots)+st('Aufs Tor',m.s[0].onT,m.s[1].onT)+(m.vz?st('Erwartete Tore (xG)',xs(xg[0]),xs(xg[1]),Math.round(xg[0]/((xg[0]+xg[1])||1)*100)):'')+st('Gelb / Rot',cards(0),cards(1));
 const pb=$('#lpause');if(pb)pb.textContent=UI.paused?'Weiter':'Pause';
 if(UI.lv&&UI.lv!=='live')lvView(true);
}
// Analyse-Ansichten (live und im Spielbericht)
function vzShotsSVG(m,LC){return m.vz.sh.map(e=>{const[x,y]=lvMir(e.t,e.x,e.y);const r=(1.1+e.xg*6).toFixed(2);const c=LC[e.t]==='#ffffff'?'#e9eef4':LC[e.t];
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="${e.r==='goal'?c:'rgba(0,0,0,.18)'}" stroke="${c}" stroke-width="${e.r==='goal'?.4:.6}" ${e.r==='goal'?'stroke-opacity="1"':''} opacity=".95"><title>${e.m}' ${esc(pname(P(e.p)))} · xG ${e.xg.toFixed(2).replace('.',',')} · ${{goal:'Tor',saved:'gehalten',wide:'daneben',blocked:'geblockt'}[e.r]}</title></circle>${e.r==='goal'?`<circle cx="${x}" cy="${y}" r=".5" fill="#fff"/>`:''}`}).join('')}
function vzHeatSVG(m,t,pid){const g=pid!=null?(m.vz.hp[pid]||{}):m.vz.ht[t];const cells=pid!=null?Object.entries(g).map(([c,v])=>[+c,v]):g.map((v,c)=>[c,v]);const mx=Math.max(1,...cells.map(x=>x[1]));
 return cells.filter(x=>x[1]>0).map(([c,v])=>{const a=Math.pow(v/mx,.65);let x=(c%21)*5,y=Math.floor(c/21)*5;if(t){x=100-x;y=65-y}const col=a>.7?'#d62828':a>.4?'#f08c00':'#ffd166';return `<rect x="${x}" y="${y}" width="5" height="5" fill="${col}" opacity="${(.22+a*.6).toFixed(2)}"/>`}).join('')}
function vzFlowSVG(m,LC){const fl=m.vz.fl;const end=Math.max(90,fl[fl.length-1][0]);const mx=Math.max(.6,m.vz.xg[0],m.vz.xg[1]);const X=v=>30+v/end*560,Y=v=>190-v/mx*170;
 const line=(i)=>`<polyline fill="none" stroke="${LC[i]==='#ffffff'?'#94a3b8':LC[i]}" stroke-width="3" stroke-linejoin="round" points="${fl.map(r=>X(r[0]).toFixed(1)+','+Y(r[i+1]).toFixed(1)).join(' ')}"/>`;
 let s=`<svg viewBox="0 0 600 220" style="width:100%;display:block;background:#fff;border:1px solid var(--ln);border-radius:8px"><line x1="30" y1="190" x2="590" y2="190" stroke="#cbd5e1"/>${[0,45,90].concat(end>90?[end]:[]).map(v=>`<line x1="${X(v)}" y1="20" x2="${X(v)}" y2="190" stroke="#eef1f5"/><text x="${X(v)}" y="208" font-size="12" text-anchor="middle" fill="#5b6878">${v}'</text>`).join('')}<text x="6" y="24" font-size="12" fill="#5b6878">xG</text><text x="6" y="${Y(mx)+14}" font-size="11" fill="#5b6878">${mx.toFixed(1).replace('.',',')}</text>`;
 s+=line(0)+line(1);m.vz.sh.filter(e=>e.r==='goal').forEach(e=>{const r=fl.find(x=>x[0]>=e.m)||fl[fl.length-1];s+=`<circle cx="${X(e.m)}" cy="${Y(r[e.t+1])}" r="6" fill="${LC[e.t]==='#ffffff'?'#94a3b8':LC[e.t]}" stroke="#fff" stroke-width="2"><title>${e.m}' Tor ${esc(pname(P(e.p)))}</title></circle>`});return s+'</svg>'}
const VZCAP={shots:'Torschüsse: Kreisgröße = Torwahrscheinlichkeit (xG), ausgefüllt = Tor. Mit der Maus über einen Kreis fahren für Details.',heat:'Heatmap: Wo die Mannschaft am Ball war – je röter, desto mehr Ballkontakte.',flow:'Spielverlauf: gesammelte Torgefahr (xG) über die Spielzeit, Punkte = Tore.'};
function lvView(soft){const m=UI.m;if(!m.vz)return;const v=UI.lv;const LC=liveCols(m);const box=$('#lview');if(!box)return;
 if(v==='flow'){box.innerHTML=vzFlowSVG(m,LC)}else{if(!$('#lp')){box.innerHTML=lvPitch(m);lvInit(m)}const z=$('#lvz');const ui=m.s[0].cid===G.uc?0:1;
  z.innerHTML=v==='shots'?vzShotsSVG(m,pitchCols(m)):v==='heat'?vzHeatSVG(m,ui,null):'';$('#lpl').style.opacity=v==='live'?1:.12;$('#lball').style.opacity=v==='live'?1:0}
 if(v!=='live')$('#lcap').textContent=VZCAP[v]+(v==='heat'?' ('+C(m.s[m.s[0].cid===G.uc?0:1].cid).name+')':'');}
function tacPanel(){
 const m=UI.m;const ui=m.s[0].cid===G.uc?0:1;const S=m.s[ui];const el=$('#ltac');if(!el)return;
 if(!UI.paused||m.done){el.innerHTML='';return}
 el.innerHTML=`<div class="card" style="margin-bottom:10px"><h3>Taktik &amp; Wechsel <span class="small mu">${S.subs}/${m.maxSubs()} Wechsel</span></h3>
 <div class="ltgrid"><label class="small">Spielidee<select data-ch="ltI"><option value="">eigene Mischung</option>${TIDEAS.map(([n],i)=>`<option value="${i}" ${tIdea(tacN(S.tac))===i?'selected':''}>${n}</option>`).join('')}</select></label>${TACF.map(([k,l,opts])=>`<label class="small">${l}<select data-ch="ltX" data-k="${k}">${opts.map(([v,t])=>`<option value="${v}" ${String(tacN(S.tac)[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`).join('')}</div>
 ${S.subs<m.maxSubs()&&S.bench.length?`<div class="row"><select id="lout">${S.xi.map((id,k)=>[id,k]).reverse().map(([id,k])=>id!=null?`<option value="${k}">${S.slots[k]} ${esc(P(id).l)} (${Math.round(peff(P(id),S.slots[k]))}) · Fit ${Math.round(P(id).fi)} %</option>`:'').join('')}</select><span>raus, rein:</span><select id="lin">${S.bench.map(id=>`<option value="${id}">${P(id).p} ${esc(P(id).l)} (${Math.round(P(id).s)}) ${trEmo(P(id))}</option>`).join('')}</select><button class="btn sm on" data-a="lsub">Wechseln</button></div>`:'<p class="small mu">Keine Wechsel mehr möglich.</p>'}</div>`;
}
function endLiveUI(){const el=$('#ltac');if(el)el.innerHTML=`<button class="btn red" data-a="report" style="margin-bottom:10px">Spielbericht ▸</button>`}
function reportModal(){
 const m=UI.m;const res=m.finalize();const ui=m.s[0].cid===G.uc?0:1;const S=m.s[ui];const[h,a]=[C(m.s[0].cid),C(m.s[1].cid)];
 const sc=res.sc.map(([mi,pid,i,k])=>`<div class="rgl"><b>${mi}'</b> ${esc(pname(P(pid)))}${k?' <span class="mu">(Elfm.)</span>':''} <span class="mu">${esc(C(m.s[i].cid).name)}</span></div>`).join('')||'<div class="small mu">Keine Tore.</div>';
 const sw=S.sw||[];const sin=S.sin||new Set();const starters=[...S.played].filter(id=>!sin.has(id)).map(P).sort((x,y)=>POSORD[x.p]-POSORD[y.p]);
 const injSet=new Set(S.inj||[]);
 const gr=id=>{const g=res.gr[id];return `<b style="color:${g<=2.5?'var(--ok)':g>=4.5?'var(--acc2)':'inherit'}">${g!=null?g.toFixed(1):'–'}</b>`};
 const red=id=>S.red.find(r=>r[0]===id);
 const ev=id=>{const rd=red(id);return '⚽'.repeat(S.gl[id]||0)+'👟'.repeat(S.as[id]||0)+(S.yc[id]&&!rd?'<span class="ycard" title="Gelb"></span>':'')+(rd?`<span class="${rd[1]===1?'yrcard':'rcard'}" title="${rd[1]===1?'Gelb-Rot':'Rot'}"></span>`:'')};
 const out=id=>{const wo=sw.find(w=>w.o===id);return wo?`<span class="swout" title="${wo.inj?'verletzt ausgewechselt':'ausgewechselt'}">${wo.inj?'✚':''}▼${wo.m}'</span>`:injSet.has(id)?'<span class="swout" title="verletzt">✚</span>':''};
 const shown=new Set();
 // Wechsel in derselben Zeile: Startspieler ▼ → Eingewechselter ▲ (mit eigener Note)
 const chain=id=>{const parts=[];let cur=id;let g=0;while(g++<6){const wo=sw.find(w=>w.o===cur);if(!wo)break;const n=P(wo.n);shown.add(wo.n);parts.push(`<span class="rsub">→ <span class="swin">▲</span>${plink(n)} ${ev(wo.n)}${out(wo.n)} ${gr(wo.n)}</span>`);cur=wo.n}return parts.join('')};
 const rows=starters.map(p=>{shown.add(p.id);const rd=red(p.id);return `<tr><td>${posTag(p.p)}</td><td>${plink(p)} ${ev(p.id)}${out(p.id)}${rd?`<span class="swout">${rd[1]===1?'Gelb-Rot':'Rot'}</span>`:''}${chain(p.id)}</td><td class="num">${gr(p.id)}</td></tr>`}).join('')
  +[...S.played].filter(id=>!shown.has(id)).map(id=>{const p=P(id);return `<tr><td>${posTag(p.p)}</td><td><span class="swin">▲</span>${plink(p)} ${ev(id)}${out(id)}</td><td class="num">${gr(id)}</td></tr>`}).join('');
 // Statistik aus der Spielanalyse
 let stat='';if(m.vz){const shots=[0,1].map(i=>m.vz.sh.filter(x=>x.t===i));const on=[0,1].map(i=>shots[i].filter(x=>x.r==='goal'||x.r==='saved').length);const pm=m.vz.pm;const bp=pm.length?Math.round(pm.filter(x=>x===0).length/pm.length*100):50;
  const row=(l,x,y)=>`<tr><td class="num">${x}</td><td style="text-align:center" class="mu">${l}</td><td>${y}</td></tr>`;
  stat=`<table class="rstat"><tbody>${row('Torschüsse',shots[0].length+' ('+on[0]+')',shots[1].length+' ('+on[1]+')')}${row('Ballbesitz',bp+' %',(100-bp)+' %')}${row('Erwartete Tore (xG)',m.vz.xg[0].toFixed(2).replace('.',','),m.vz.xg[1].toFixed(2).replace('.',','))}</tbody></table>`}
 const at=UI.fx&&UI.fx.att;const attL=at?`<div class="ratt">👥 <b>${fmtN(at.n)}</b> Zuschauer${at.where!=='neutral'&&at.cap?` · ${Math.round(at.n/at.cap*100)} % Auslastung`:''}</div>`:'';
 clearTimeout(UI.timer);
 modal(`<div class="board"><div class="tm">${badge(h,36)}<span>${esc(h.name)}</span></div><div class="score">${res.gh}:${res.ga}</div><div class="tm r"><span>${esc(a.name)}</span>${badge(a,36)}</div></div>${attL}
 ${res.pens?`<p style="text-align:center;margin:4px 0">Elfmeterschießen ${res.pens[0]}:${res.pens[1]}</p>`:''}<div class="rgrid"><div class="card"><h3>Tore</h3>${sc}${stat?`<h3 style="margin-top:10px">Statistik</h3>${stat}`:''}
 ${m.vz?`<div class="row" style="gap:6px;margin:10px 0 6px;flex-wrap:wrap">${[['shots','Torschüsse'],['heat','Heatmap'],['flow','Verlauf']].map(([k,t])=>`<button class="btn sm ${(UI.rv||'shots')===k?'on':''}" data-a="rvv" data-v="${k}">${t}</button>`).join('')}<select data-ch="rvp" id="rvp" style="margin-left:auto;${(UI.rv||'shots')==='heat'?'':'display:none'}"><option value="">Ganze Mannschaft</option>${[...S.played].map(P).sort((x,y)=>POSORD[x.p]-POSORD[y.p]).map(p=>`<option value="${p.id}">${p.p} ${esc(pname(p))}</option>`).join('')}</select></div><div id="rvz" class="rvz">${rvHTML(m)}</div>`:''}</div>
 <div class="card"><h3>Noten</h3><table class="rtab"><tbody>${rows}</tbody></table><div class="small mu" style="margin-top:6px">▲ eingewechselt · ▼ ausgewechselt · ✚ verletzt · ⚽ Tor · 👟 Vorlage · <span class="ycard"></span> Gelb · <span class="rcard"></span> Rot</div></div></div>
 <div class="row" style="margin-top:10px"><button class="btn red" data-a="afterMatch" autofocus>Weiter ▸</button></div>`,true);
}
function doFinish(res){if(G.mp)return mpTurnEnd(res);
 const st=G.sched[G.step];const lgr=UL().r;const rep=finishStep(res);save();if(res)srvAutosave(true);weekReport(st,rep);
 if(rep.dev&&!G.devOff)queue(()=>devModal(rep.dev));
 if(G.fired)queue(firedModal);else if(rep.seasonEnd)queue(seasonEndFlow);else if(G.ev)queue(eventModal);
 if(!G.fired&&!rep.seasonEnd&&G.jlq&&G.jlq.length)queue(appModal);
}
function weekReport(st,rep){
 const L=UL();let body='';
 if(st.k==='V'||st.k==='W'||st.k==='N')body=intWeekHTML(st,rep);
 else if(st.k==='E')body=euWeekHTML(st);
 else if(st.k==='L'){const r=L.res[st.r]||[];body=`<h3>${st.r+1}. Spieltag</h3><table><tbody>${r.map(([h,a,gh,ga])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b></td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>${resRepHTML(rep)}`}
 else{const r=G.cup.rounds[G.cup.rounds.length-1];body=r?`<h3>${esc(COUNTRIES[L.ci].cup)} – ${cupRn(G.cup.rounds.length-1)}</h3><table><tbody>${r.out.filter(x=>x.includes(G.uc)).concat(r.out.filter(x=>!x.includes(G.uc)).slice(0,10)).map(([h,a,gh,ga,pn])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b>${pn?' i.E.':''}</td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`:'<p>Pokalwoche – ohne uns.</p>'}
 modal(`<h2>Wochenbericht</h2>${rep.att?`<p class="mu">${fmtN(rep.att)} Zuschauer im Stadion${rep.attCap?' · '+Math.round(rep.att/rep.attCap*100)+' % Auslastung':''}.</p>`:''}${rep.tv?`<p class="mu" style="margin-top:-6px">${esc(rep.tv)}</p>`:''}<div class="grid g2"><div class="card scroll">${body}</div><div class="card scroll">${weekSide(st,rep)}</div></div><div class="row" style="margin-top:12px"><button class="btn red" data-a="close" autofocus>OK</button></div>`,true);
}
// Rechte Seite des Wochenberichts: Tabelle bzw. Auslosung zum gezeigten Ereignis
function grpFind(groups,id){return(groups||[]).find(g=>g.ids.includes(id))}
function weekSide(st,rep){const L=UL();const lg=()=>`<h3>${esc(L.n)}</h3>${miniTable(L,true)}`;
 if(st.k==='L')return lg();
 if(st.k==='P'){const cup=G.cup;const co=COUNTRIES[L.ci];const alive=cup.alive||[];
  if(cup.win!=null)return `<h3>${esc(co.cup)}</h3><p><span class="tag g">Pokalsieger: ${esc(C(cup.win).name)}</span></p>`;
  const nr=cup.rounds.length;const draw=cup.draw&&cup.draw.length?`<p class="small mu" style="margin:0 0 4px">Auslosung ${cupRn(nr)}:</p><table><tbody>${cup.draw.map(([h,a])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num">–</td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`:'';
  return `<h3>${esc(co.cup)} – noch ${alive.length} Teams</h3>${draw||`<p class="small mu" style="margin:0 0 6px">Nächste Runde: ${cupRn(nr)} · Auslosung folgt.</p><div class="small">${alive.slice().sort(byTs).map(id=>`<span class="tag ${id===G.uc?'g':''}" style="margin:2px">${esc(C(id).name)}</span>`).join('')}</div>`}`}
 if(st.k==='E'){const k=euUserComp()||'cl';const comp=G.eu&&G.eu.comps[k];if(!comp)return lg();
  if(!comp.ko.length){const tb=euTable(comp);const i=tb.indexOf(G.uc);const a=i<0?0:clamp(i-4,0,tb.length-10);return `<h3>${esc(comp.n)} – Ligaphase</h3><table><tbody>${tb.slice(a,a+10).map((id,j)=>`<tr class="${id===G.uc&&!G.jl?'me':''}"><td class="num">${a+j+1}</td><td>${esc(C(id).name)}</td><td class="num">${comp.tbl[id][0]}</td><td class="num"><b>${comp.tbl[id][6]}</b></td></tr>`).join('')}</tbody></table>`}
  return `<h3>${esc(comp.n)}</h3>${euKoHTML({...comp,ko:comp.ko.slice(-1)})}`}
 if(rep&&rep.nt){const code=UC().c;const nt=NTN(code);const c=G.int.comp;const lbl=rep.nt.lbl||'';let g=null,t='';
  if(nt){if(/Nations League/.test(lbl)&&c.nl){for(const k in c.nl.groups){const x=grpFind(c.nl.groups[k],nt.id);if(x){g=x;t=c.nl.t+' – Liga '+k}}
    if(!g||/Viertelfinale|Final/.test(lbl)){const F=c.nl.fin;if(F)return `<h3>${esc(c.nl.t)} – Final Four</h3><table><tbody>${F.sf.map(ntTieHTML).join('')}${F.f&&F.f.w!=null?ntTieHTML(F.f):''}</tbody></table>`;if(c.nl.ko)return `<h3>${esc(c.nl.t)} – Viertelfinale</h3><table><tbody>${c.nl.ko.qf.map(q=>ntTieHTML({a:q.h,b:q.a,s:q.s,w:q.w})).join('')}</tbody></table>`}}
   for(const k of['em','wm'])if(c[k]&&lbl.includes(c[k].t||'@@'))return ntTournSide(c[k],k,nt);
   if(!g&&/EM/.test(lbl)&&c.emq){g=grpFind(c.emq.groups,nt.id);t=c.emq.t}
   if(!g&&/WM/.test(lbl)&&c.wmq){g=grpFind(c.wmq.groups,nt.id)||(c.wmq.sa&&c.wmq.sa.ids.includes(nt.id)?c.wmq.sa:null);t=c.wmq.t}
   for(const k of['em','wm'])if(!g&&c[k]&&lbl.includes(c[k].t||'@@')){g=grpFind(c[k].groups,nt.id);t=c[k].t}}
  if(g)return `<h3>${esc(t)}</h3><p class="small mu" style="margin:0 0 4px">Gruppe von ${esc(nt.name)}</p>${ntTableHTML(g,(p,id)=>id===nt.id?'me':'')}`;
  if(nt)return `<h3>${esc(nt.name)}</h3><p class="small mu">In dieser Länderspielpause ohne Tabelle (Testspiele oder bereits qualifiziert).</p>`+lg()}
 return lg()}
// Endrunde im Wochenbericht: alle Gruppen wählbar, danach Turnierbaum
function ntBracket(T){if(!T.ko||!T.ko.length)return '';const tie=t=>{const s=t.s;const row=(id,i)=>`<div class="bt ${t.w===id?'w':''} ${C(id)&&C(id).code===UC().c?'me':''}"><span class="row" style="gap:5px;flex-wrap:nowrap">${badge(C(id),14)}${esc(C(id).name)}</span><b>${s?s[i]:''}</b></div>`;return `<div class="btie">${row(t.a,0)}${row(t.b,1)}${s&&s[2]?'<div class="small mu" style="text-align:right">i.E.</div>':''}</div>`};
 return `<div class="brk">${T.ko.map(st=>`<div class="bcol"><div class="small mu bh">${esc(st.nm)}</div><div class="bties">${st.ties.map(tie).join('')}</div></div>`).join('')}${T.p3&&T.p3.w!=null?`<div class="bcol"><div class="small mu bh">Spiel um Platz 3</div><div class="bties">${tie(T.p3)}</div></div>`:''}</div>${T.win!=null?`<p style="margin:8px 0 0"><span class="tag g">${T.k==='wm'?'Weltmeister':'Europameister'}: ${esc(C(T.win).name)}</span></p>`:''}`}
function ntGroupBox(T,k,gi,nt){const L='ABCDEFGHIJKL';const g=T.groups[gi];return `<div class="chips" style="margin-bottom:6px">${T.groups.map((x,i)=>`<button class="btn sm ${i===gi?'on':''}" data-a="wsg" data-v="${k}:${i}">${L[i]}</button>`).join('')}</div><p class="small mu" style="margin:0 0 4px">Gruppe ${L[gi]}${nt&&g.ids.includes(nt.id)?' – mit '+esc(nt.name):''}</p>${ntTableHTML(g,(p,id)=>nt&&id===nt.id?'me':p<2?'up':'')}`}
function ntTournSide(T,k,nt){const gi=Math.max(0,T.groups.findIndex(g=>nt&&g.ids.includes(nt.id)));
 if(T.ko&&T.ko.length)return `<h3>${esc(T.t)} – Turnierbaum</h3>${ntBracket(T)}<details style="margin-top:8px"><summary class="small">Gruppentabellen</summary><div id="wsgbox" style="margin-top:6px">${ntGroupBox(T,k,gi,nt)}</div></details>`;
 return `<h3>${esc(T.t)} – Gruppenphase</h3><div id="wsgbox">${ntGroupBox(T,k,gi,nt)}</div>`}
function eventModal(){
 if(!G.ev)return renderAll();const e=evalEvent(G.ev);UI.evo=e;
 if(e.auto){const r=e.auto();G.ev=null;return modal(`<h2>Neuigkeiten</h2><p>${esc(e.t)}</p><p><b>${esc(r)}</b></p><button class="btn red" data-a="close" autofocus>OK</button>`)}
 modal(`<h2>Entscheidung gefragt</h2><p style="font-size:17px">${esc(e.t)}</p><div class="grid" style="gap:8px">${e.ch.map((c,i)=>`<button class="btn" data-a="evc" data-v="${i}" style="text-align:left">${esc(c[0])}</button>`).join('')}</div>`);
}
function sponsorModal(thenWeiter){
 modal(`<h2>Sponsorvertrag ${seasonLbl(G.y)}</h2><p class="mu">Wähle einen Hauptsponsor für die neue Saison. Fixbetrag wird wöchentlich ausgezahlt, die Siegprämie nach jedem Sieg.</p><div class="grid" style="gap:10px">${G.spOffers.map((o,i)=>`<button class="btn" data-a="pickSp" data-v="${i}" style="text-align:left;padding:12px"><b style="font-size:17px">${esc(o.n)}</b><br><span class="mu">${fmtM(o.fix)} pro Saison · ${fmtM(o.win)} pro Sieg</span></button>`).join('')}</div>`);
 UI.spThen=thenWeiter;
}
function seasonEndFlow(){
 const out=endSeason();save();const L=G.L[out.lg];const co=COUNTRIES[L.ci];
 const moves=out.moves.filter(([id])=>C(id).c===co.c);
 modal(`<h2>Saisonabschluss ${seasonLbl(G.y-1)}</h2><div class="grid g2"><div class="card"><div class="small mu">${esc(lgName(L))}</div><div class="big">Platz ${out.pos}</div><p>Ziel „${esc(out.goal.t)}“: ${out.ok?'<span class="tag g">erreicht</span>':'<span class="tag r">verfehlt</span>'}</p>
 <h3>Auf- und Abstieg ${esc(co.n)}</h3>${moves.map(([id,d])=>`<div>${d>0?'<span class="tag g">auf</span>':'<span class="tag r">ab</span>'} ${esc(C(id).name)}</div>`).join('')||'<p class="mu small">Kein Auf- und Abstieg in diesem Land.</p>'}</div>
 <div class="card scroll"><h3>Europapokalsieger</h3>${['cl','el','ecl'].map(k=>out.eu&&out.eu[k]!=null?`<div>${EU_NAMES[k]}: <b>${esc(C(out.eu[k]).name)}</b></div>`:'').join('')}${(()=>{const q=G.euQ;if(!q)return '';const k=['cl','el','ecl'].find(k=>q[k].includes(G.uc));return `<p>${k?'Nächste Saison spielen wir in der <b>'+EU_NAMES[k]+'</b>.':'Nächste Saison sind wir nicht im Europapokal.'}</p>`})()}<h3 style="margin-top:12px">Alle Meister</h3><table><tbody>${G.L.map(X=>`<tr class="${out.champ[X.id]===G.uc&&!G.jl?'me':''}"><td class="small">${esc(lgName(X))}</td><td><b>${esc(C(out.champ[X.id]).name)}</b></td></tr>`).join('')}</tbody></table></div></div>
 <div class="row" style="margin-top:12px"><button class="btn red" data-a="close" autofocus>Weiter</button></div>`,true);
 if(out.dev&&!G.devOff)queue(()=>devModal(out.dev));
 if(G.mc&&G.mc.y<G.y){G.fired=true;UI.firedWhy='vertrag';news('Dein Vertrag ist ausgelaufen und wurde nicht verlängert.','board');queue(firedModal,newSeasonUI)}
 else if(G.conf<=10){G.fired=true;UI.firedWhy='';queue(firedModal,newSeasonUI)}
 else{if(out.ok&&R()<.6){const o=jobOffers(true);if(o.length)queue(()=>jobModal(o,false))}queue(newSeasonUI)}
}
function jobModal(ids,fired){UI.jobFired=fired;UI.car={mode:fired&&!G.mp?'fired':'job',offers:ids.slice(),gone:[],fired,nl:fired&&!G.mp?3:0,intro:fired?(UI.firedWhy==='vertrag'?'Dein Vertrag ist ausgelaufen und wurde nicht verlängert. Andere Vereine haben angerufen:':'Der Vorstand hat dir das Vertrauen entzogen. Mit sofortiger Wirkung bist du freigestellt. Zum Glück haben andere Vereine angerufen:'):'Deine Arbeit hat sich herumgesprochen. Diese Vereine wollen dich als Trainer:'};careerOffersModal()}
function firedModal(){
 const cur=UC();const ban=G.fireBan||{};const okc=c=>c.c===cur.c&&c.id!==G.uc&&c.lg!=null&&!c.guest&&!isReserve(c)&&!(ban[c.id]>=G.y-1);let o=G.C.filter(c=>okc(c)&&c.ts<cur.ts-1);o=shuffle(o).slice(0,3);
 if(!o.length)o=shuffle(G.C.filter(okc)).slice(0,3);
 if(G.mp&&!o.length)return jobModal(shuffle(G.C.filter(c=>c.id!==G.uc&&c.lg!=null&&!c.guest&&!isReserve(c))).slice(0,3).map(c=>c.id),true);
 jobModal(o.map(c=>c.id),true);
}
function rebuildAfterJob(){
 if(G.eu)G.eu.bg=true;
 // Spielplan an neuen Verein anpassen (gleiches Land, ggf. andere Liga)
 const L=UL();const past=G.sched.slice(0,G.step);const rem=[];const cupLeft=G.cup.n-G.cup.r;const left=L.fx.length-L.r;
 const at=new Set();for(let j=0;j<cupLeft;j++)at.add(Math.floor((j+1)*left/(cupLeft+1))-1);let cr=G.cup.r;
 for(let k=0;k<left;k++){rem.push({k:'L',r:L.r+k});if(at.has(k)&&cr<G.cup.n)rem.push({k:'P',r:cr++})}
 while(cr<G.cup.n)rem.splice(rem.length-1,0,{k:'P',r:cr++});
 G.sched=past.concat(rem);seasonGoal();
}

// ---------- Aktionen ----------
const yTop=y=>+(8+(100-y)*.82).toFixed(2),yFromTop=t=>100-(t-8)/.82;
// Ersatzbank: tauschen per Drag & Drop
function benchSwap(src,tgt){const cl=UC();ensureXI();if(src===tgt)return '';const bi=cl.bench.indexOf(tgt);if(bi<0)return '';const k=cl.xi.indexOf(src);const sb=cl.bench.indexOf(src);
 if(k>=0){cl.xi[k]=tgt;cl.bench[bi]=src;return pname(P(tgt))+' kommt in die Startelf, '+pname(P(src))+' auf die Bank.'}
 if(sb>=0){cl.bench[sb]=tgt;cl.bench[bi]=src;return ''}
 cl.bench[bi]=src;return pname(P(src))+' sitzt jetzt auf der Bank, '+pname(P(tgt))+' ist nicht mehr im Kader.'}
function toBench(src){const cl=UC();ensureXI();if(cl.bench.includes(src))return '';const k=cl.xi.indexOf(src);if(k>=0)return benchXI(k);if(cl.bench.length>=9)return 'Die Bank ist voll – zieh den Spieler auf einen Ersatzspieler, um zu tauschen.';cl.bench.push(src);return pname(P(src))+' sitzt jetzt auf der Bank.'}
function putXI(id,k){const cl=UC();ensureXI();const cur=cl.xi.indexOf(id);const old=cl.xi[k];if(cur===k)return;cl.bench=cl.bench.filter(x=>x!==id);if(cur>=0)cl.xi[cur]=old;else if(old!=null&&cl.bench.length<9)cl.bench.push(old);cl.xi[k]=id}
function benchXI(k){const cl=UC();const id=cl.xi[k];if(id==null)return '';cl.xi[k]=null;if(cl.bench.includes(id))return 'Auf die Bank gesetzt.';if(cl.bench.length<9){cl.bench.push(id);return 'Auf die Bank gesetzt.'}return 'Aus der Startelf genommen (die Bank ist voll).'}
const ACT={
 nav:v=>{UI.scr=v;UI.slot=null;UI.confirmNew=0;renderAll();window.scrollTo(0,0)},
 startMode:v=>{UI.start.mode=v;UI.start.name=$('#mname').value;renderStart()},
 pickClub:v=>{UI.start.cid=+v;UI.start.name=$('#mname').value;renderStart()},
 startGame:()=>{const s=UI.start;if(s.mode!=='free'&&!UI.mpNew){s.name=($('#mname')?.value||'').trim();return careerStart(s.name||'Manager')}$('#app').innerHTML='<div style="padding:40px;font:18px Barlow,sans-serif">Welt wird erschaffen: 520 Vereine, über 12.000 Spieler …</div>';
  setTimeout(()=>{const name=($('#mname')?.value||s.name||'').trim()||'Manager';
   // Vereins-ID = Summe aller Vereine vor dieser Liga + Index
   let id=0;for(let ci=0;ci<COUNTRIES.length;ci++)for(let li=0;li<COUNTRIES[ci].lg.length;li++){if(ci===s.c&&li===s.l){id+=s.cid;ci=99;break}id+=COUNTRIES[ci].lg[li].clubs.split('|').length}
   newGame(name.slice(0,30),id);ensureXI();if(UI.mpNew&&SRV.on)return mpCreate(UI.mpNew);UI.scr='sponsoren';save();renderAll();toast('Willkommen! Verhandle zuerst mit einem Hauptsponsor.')},30)},
 continue:async()=>{try{let str=null;if(SRV.on&&UI.srvAuto&&UI.srvAuto.updated>(await readSaveAt())){toast('Spielstand wird vom Server geladen …');const j=await srvApi('/api/slots/0');str=await ungz64(j.data)}if(!str)str=await readSave();loadStr(str);UI.scr='buero';renderAll()}catch(e){toast(e.message==='alt'?'Der Spielstand stammt aus einer älteren Version. Bitte starte eine neue Karriere.':'Spielstand konnte nicht geladen werden.')}},
 weiter,
 close:()=>closeModal(),
 player:v=>playerModal(+v),
 ksort:v=>{if(UI.ks===v)UI.kd=-(UI.kd||KSORT[v][1]);else{UI.ks=v;UI.kd=KSORT[v][1]}renderAll()},
 slot:v=>{UI.slot=UI.slot===+v?null:+v;renderAll()},
 pickXI:v=>{const id=+v;const cl=UC();ensureXI();
  if(UI.slot!=null){putXI(id,UI.slot);UI.slot=null}
  else{if(cl.xi.includes(id)){toast('Wähle zuerst eine Position auf dem Feld.');return}if(cl.bench.includes(id))cl.bench=cl.bench.filter(x=>x!==id);else if(cl.bench.length<9)cl.bench.push(id);else toast('Die Bank ist voll (9).')}
  renderAll()},
 autoXI:()=>{const cl=UC();const a=autoLineupBy(cl,UI.lum||'best');cl.xi=a.xi;cl.bench=a.bench;UI.slot=null;renderAll()},
 ti:v=>{G.trainInt=+v;renderAll()},yl:v=>{G.yl=+v;renderAll()},
 camp:()=>{const cl=UC();const cost=niceRound(Math.max(20000,Math.pow(1.15,cl.ts-50)*15000));if(cl.money<cost)return toast('Zu wenig Geld.');book('Trainingslager',-cost);G.camp=G.step<G.sched.length/2?1:2;cl.sq.forEach(id=>{const p=P(id);p.mo=clamp(p.mo+10,0,100);p.fo=clamp(p.fo+2,-10,10);p.fi=100});toast('Die Mannschaft kommt erholt und motiviert zurück.');renderAll()},
 tfmode:v=>{UI.tf.mode=v;renderAll()},
 loan:v=>{const a=Math.min(+v,G.loanMax-G.loan);if(a<=0)return toast('Kreditrahmen ausgeschöpft.');G.loan+=a;UC().money+=a;toast(fmtM(a)+' Kredit aufgenommen.');renderAll()},
 repay:()=>{const a=Math.min(G.loan,Math.max(0,UC().money));if(a<=0)return toast('Kein Geld zum Tilgen.');G.loan-=a;UC().money-=a;toast(fmtM(a)+' getilgt.');renderAll()},
 sbuild:v=>{const[k,s]=v.split(':');const e=stdBuild(k,+s,false);if(e)return toast(e);toast('Die Bagger rollen an!');renderAll()},
 sroof:v=>{const[k,s]=v.split(':');const e=stdBuild(k,+s,true);if(e)return toast(e);toast('Das Dach wird gebaut!');renderAll()},
 tafbuild:()=>{const e=tafBuild();if(e)return toast(e);save();toast('Der Bau der neuen Anzeigetafel beginnt!');renderAll()},
 flbuild:()=>{const e=flBuild();if(e)return toast(e);toast('Die neuen Masten werden aufgestellt!');renderAll()},
 rd:v=>{UI.rd=+v;renderAll()},
 save:()=>toast(save()?'Gespeichert.':'Speichern nicht möglich (Browser-Speicher).'),
 export:async()=>{try{await navigator.clipboard.writeText(JSON.stringify({G,NEXTP}));toast('Spielstand in die Zwischenablage kopiert.')}catch(e){toast('Kopieren nicht möglich.')}},
 import:()=>{try{loadStr($('#imp').value);save();UI.scr='buero';renderAll();toast('Spielstand geladen.')}catch(e){toast('Das ist kein gültiger Spielstand.')}},
 rename:()=>{const v=$('#rn').value.trim();if(v){UC().name=v.slice(0,40);save();renderAll();toast('Vereinsname geändert.')}},
 newgame:()=>{if(!UI.confirmNew){UI.confirmNew=1;return renderAll()}try{localStorage.removeItem(SAVEKEY)}catch(e){}IDB.tx('readwrite',st=>st.delete('save')).catch(()=>{});UI.hasSave=false;G=null;UI.confirmNew=0;UI.start={c:0,l:0,cid:null,name:''};renderStart()},
 offerYes:v=>{const o=G.offers[+v];if(!o)return;if(!windowOpen()){pendAdd({t:o.loan?'lout':'sell',pid:o.pid,cid:o.cid,fee:o.fee,ws:o.ws,cl:o.cl});news('Vereinbart: '+pname(P(o.pid))+' wechselt '+nextWindowLbl()+(o.loan?' als Leihspieler':' für '+fmtM(o.fee))+' zu '+C(o.cid).name+'.','transfer');toast('Einigung – der Wechsel erfolgt '+nextWindowLbl()+'.')}else if(o.loan)loanOut(o);else sellTo(o.pid,o.cid,o.fee,o.cl);G.offers.splice(+v,1);save();renderAll()},
 offerCnt:v=>{const m=counterOffer(+v,num('#oc'+v));toast(m);save();renderAll()},
 offerNo:v=>{const o=G.offers[+v];if(o){P(o.pid).mo=clamp(P(o.pid).mo-(P(o.pid).tl?0:5),0,100);G.offers.splice(+v,1)}renderAll()},
 extend:v=>{const p=P(+v);const w=num('#cw');const y=+$('#cy').value;const dem=playerDemand(p,G.uc);const bo=cleanBo(readBo('cb'),p);const tw=w+bonusVal(p,bo,y);
  if(p.mo<25&&R()<.6)return playerModal(p.id,pname(p)+' will nicht verlängern – er ist unzufrieden.');
  if(UC().money<(bo.hg||0))return playerModal(p.id,'Das Handgeld übersteigt deinen Kontostand.');
  if(tw<dem*(.93+R()*.08))return playerModal(p.id,'Abgelehnt. Sein Berater fordert insgesamt mindestens '+fmtM(dem)+' pro Jahr. Gehalt plus Boni ergeben nur ca. '+fmtM(tw)+'.');
  const yy=p.a>=32?Math.min(y,2):y;signBonus(p,bo);
  p.w=w;p.c=G.y+yy;p.mo=clamp(p.mo+10,0,100);news(pname(p)+' verlängert bis '+p.c+'.','transfer');save();playerModal(p.id,'Unterschrieben! Vertrag bis '+p.c+'.')},
 tl:v=>{const p=P(+v);const f=Math.round(num('#tp'));if(!(f>0))return playerModal(p.id,'Bitte eine Ablöseforderung eingeben.');const was=p.tl;p.tl=1;p.tp=f;save();playerModal(p.id,(was?'Neue Ablöseforderung: ':'Steht jetzt auf der Transferliste. Forderung: ')+fmtM(f)+'. Angebote kommen in die News, solange das Transferfenster offen ist.')},
 tloff:v=>{const p=P(+v);p.tl=0;save();playerModal(p.id,'Von der Transferliste genommen.')},
 looff:v=>{const p=P(+v);p.lo=0;save();playerModal(p.id,'Nicht mehr auf der Leihliste.')},
 release:v=>{const p=P(+v);if(UI.confirmRel!==p.id){UI.confirmRel=p.id;return playerModal(p.id)}const rel=niceRound(Math.max(0,p.c-G.y+1)*p.w*.5);book('Abfindungen',-rel);moveP(p,-1);UI.confirmRel=null;news(pname(p)+' wurde entlassen.','transfer');save();closeModal()},
 buy:v=>{const p=P(+v);const r=tryBuy(p.id,0,num('#bw'),+$('#by').value,readBo('bb'));save();playerModal(p.id,r.msg)},
 clubOffer:v=>{const p=P(+v);const c=$('#bc_me')?{me:num('#bc_me'),eu:num('#bc_eu'),ga:num('#bc_ga'),gn:+$('#bc_gn').value,go:num('#bc_go'),gz:+$('#bc_gz').value,rs:Math.min(50,num('#bc_rs'))}:null;UI.bcl={pid:p.id,fee:num('#bf'),c,open:!!($('#bcd')&&$('#bcd').open)};const r=clubNegotiate(p.id,num('#bf'),c);save();playerModal(p.id,r.msg)},
 trbPl:v=>{const p=P(+v);const c=$('#bc_me')?{me:num('#bc_me'),eu:num('#bc_eu'),ga:num('#bc_ga'),gn:+$('#bc_gn').value,go:num('#bc_go'),gz:+$('#bc_gz').value,rs:Math.min(50,num('#bc_rs'))}:null;UI.bcl={pid:p.id,fee:num('#bf'),c,open:!!($('#bcd')&&$('#bcd').open)};const r=trbPlayer(p.id,num('#bf'));save();playerModal(p.id,r.msg);renderAll()},
 dealX:v=>{dealCancel(+v);save();playerModal(+v,'Die Verhandlung mit dem Verein ist beendet.')},
 liveText:()=>{UI.lmodeF='text';ACT.live()},
 live:()=>{UI.lmode=UI.lmodeF||PREF().vm||'2d';UI.lmodeF=null;UI.tvm=null;UI.m=new Match(UI.fx.h,UI.fx.a,UI.fx.fr?{nat:1,fr:1,txt:true,live:true}:{cup:UI.fx.cup,txt:true,live:true,agg:UI.fx.agg,neutral:UI.fx.neutral});UI.m.fr=UI.fx.fr;UI.m.isFr=!!UI.fx.fr;liveModal()},
 instant:()=>{UI.m=new Match(UI.fx.h,UI.fx.a,UI.fx.fr?{nat:1,fr:1,txt:true}:{cup:UI.fx.cup,txt:true,agg:UI.fx.agg,neutral:UI.fx.neutral});UI.m.fr=UI.fx.fr;UI.m.isFr=!!UI.fx.fr;UI.m.run();UI.tvm=null;const P0=PREF();if(P0.tv&&P0.tvInst){const m=UI.m;const ui=m.s[0].cid===G.uc?0:1;const gl=m.sc.map((x,i)=>[x,i]).filter(([x])=>P0.tvAll||x[2]===ui);if(gl.length){tvSeq(m,gl.map(([,i])=>i),reportModal);return}}reportModal()},
 toAufst:()=>{UI.scr='aufst';closeModal()},
 lpause:()=>{UI.paused=!UI.paused;drawLive();tacPanel();if(!UI.paused)loop()},
 lsp:v=>{UI.sp=+v;document.querySelectorAll('[data-a=lsp]').forEach(b=>b.classList.toggle('on',+b.dataset.v===UI.sp))},
 lend:()=>{if(UI.duel)return toast('Im Duell läuft die Uhr für beide gleich.');clearTimeout(UI.timer);UI.m.s.forEach(S=>S.auto=true);UI.m.run();UI.paused=false;if(UI.TX){UI.TX.q=[];UI.TX.run=false;UI.TX.hold=null;if(UI.lmode==='text')txLine(UI.m.min,'big','Abpfiff! Endstand '+UI.m.g[0]+':'+UI.m.g[1]+'.')}if(UI.LV){UI.LV.q=[];UI.LV.busy=false;UI.LV.hold=null;UI.LV.focus=null}drawLive();endLiveUI();if(UI.lv==='live')ACT.lvv('shots')},
 lsub:()=>{const m=UI.m;const ui=m.s[0].cid===G.uc?0:1;if(UI.duel){duelCmd('sub',{o:+$('#lout').value,n:+$('#lin').value});UI.paused=false;drawLive();tacPanel();loop();return}const ok=m.sub(ui,+$('#lout').value,+$('#lin').value);drawLive();tacPanel();if(!ok)toast('Wechsel nicht möglich.')},
 report:()=>reportModal(),
 afterMatch:()=>{if(UI.duel)return duelEnd();const m=UI.m;const res=m.finalize();UI.m=null;$('#modal').innerHTML='';
  if(m.fr){const e=m.fr;e.played=1;e.res=[res.gh,res.ga];book('Testspiele',e.inc-e.gage);news('Testspiel: '+C(res.h).name+' '+res.gh+':'+res.ga+' '+C(res.a).name+'.','info');save()}else{UI.mainRes=res;UI.mainResStep=G.step}
  if(UI.frq&&UI.frq.length)return nextFriendly();doFinish(UI.mainRes)},
 evc:v=>{const e=UI.evo;const r=e.ch[+v][1]();G.ev=null;save();modal(`<h2>Entscheidung gefragt</h2><p>${esc(e.t)}</p><p><b>${esc(r)}</b></p><button class="btn red" data-a="close" autofocus>OK</button>`)},
 job:v=>{const fired=UI.jobFired;takeJob(+v);if(fired){if(!G.ended)rebuildAfterJob();news('Neuer Job: Du trainierst ab sofort '+UC().name+'.','board')}else news('Wechsel! Du trainierst ab der neuen Saison '+UC().name+'.','board');ensureXI();save();closeModal()}
};
const CH={
 spy:()=>{},
 startC:v=>{UI.start.c=+v;UI.start.l=0;UI.start.cid=null;UI.start.name=$('#mname').value;renderStart()},
 startL:v=>{UI.start.l=+v;UI.start.cid=null;UI.start.name=$('#mname').value;renderStart()},
 form:v=>{if(!v)return;const cl=UC();cl.lay=null;cl.form=v;const a=autoLineup(cl,v);cl.xi=a.xi;cl.bench=a.bench;renderAll()},
 tacA:v=>{UC().tac.a=+v;renderAll()},tacE:v=>{UC().tac.e=+v;renderAll()},tacS:v=>{UC().tac.s=v;renderAll()},tacP:v=>{UC().tac.pr=+v;renderAll()},tacO:v=>{UC().tac.ab=+v;renderAll()},luMode:v=>{UI.lum=v;renderAll()},
 tfq:v=>{UI.tf.q=v;renderAll();const i=document.querySelector('[data-ch=tfq]');i.focus();i.setSelectionRange(v.length,v.length)},
 tfpos:v=>{UI.tf.pos=v;renderAll()},tfland:v=>{UI.tf.land=v;renderAll()},tfmin:v=>{UI.tf.min=+v||0;renderAll()},tfage:v=>{UI.tf.age=+v||45;renderAll()},tfprice:v=>{UI.tf.price=+v;renderAll()},
 stp:(v,el)=>{const PR=stdPr(UI.spc||'L');PR[el.dataset.k]=clamp(Math.round(+v)||1,1,3000);stdSync();save();renderAll()},sbk:v=>{UI.sbk=v;renderAll()},
 lgsel:v=>{UI.lg=+v;UI.rd=null;renderAll()},
 ltA:v=>{const m=UI.m,i=m.s[0].cid===G.uc?0:1;m.s[i].tac.a=+v;m.rate()},ltE:v=>{const m=UI.m,i=m.s[0].cid===G.uc?0:1;m.s[i].tac.e=+v;m.rate()},ltS:v=>{const m=UI.m,i=m.s[0].cid===G.uc?0:1;m.s[i].tac.s=v;m.rate()}
};
// Kontostand in der Kopfzeile immer aktuell halten (auch wenn nur ein Fenster neu gezeichnet wird)
function cashSync(){try{if(!G||G.uc==null)return;const el=document.querySelector('header .cash');if(!el)return;const m=G.jl?pvEnsure().cash:UC().money;const t=fmtM(m);if(el.textContent!==t){el.textContent=t;el.classList.toggle('neg',m<0);el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=ACT[b.dataset.a];if(f){e.preventDefault();let r;try{r=f(b.dataset.v)}catch(err){console.error(err);toast('Fehler: '+err.message+' – bitte melden (Aktion „'+b.dataset.a+'“).');return}if(r&&r.then)r.then(cashSync);else setTimeout(cashSync,0)}});
document.addEventListener('change',()=>setTimeout(cashSync,0));
document.addEventListener('change',e=>{const t=e.target.closest('[data-ch]');if(!t)return;const f=CH[t.dataset.ch];if(f&&t.dataset.ch!=='tfq')f(t.value,t)});
document.addEventListener('input',e=>{const t=e.target;if(!t.classList||!t.classList.contains('money'))return;const fromEnd=t.value.length-(t.selectionStart||0);const v=num(t);t.value=v?fmtN(v):'';try{const p=Math.max(0,t.value.length-fromEnd);t.setSelectionRange(p,p)}catch(_){}const h=t.id&&t.id.startsWith('sn_')&&document.getElementById('snh_'+t.id.slice(3));if(h)h.textContent='= '+fmtM(v)});
let tq;document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&(t.dataset.ch==='scAmin'||t.dataset.ch==='scAmax')){const f=UI.scf;if(t.dataset.ch==='scAmin'){f.amin=+t.value;if(f.age<f.amin)f.age=f.amin}else{f.age=+t.value;if(f.amin>f.age)f.amin=f.age}const l=document.getElementById('scAgeLbl');if(l)l.textContent=f.amin+' bis '+f.age+' Jahre';return}if(t.dataset&&t.dataset.ch==='tfq'){clearTimeout(tq);tq=setTimeout(()=>CH.tfq(t.value),350)}else if(t.dataset&&t.dataset.ch==='price'){UC().price=+t.value;const b=t.parentNode.querySelector('b');if(b)b.textContent=t.value+' €'}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal2').innerHTML){closeModal2();return}if(e.key==='Escape'&&$('#modal').innerHTML&&$('#modal [data-a=close]')&&!UI.m)closeModal()});
// ---------- Neue Bereiche: Nachwuchs, Sponsoren, Vereinsgelände ----------
function ycHTML(){const c=G.ycomp;if(!c||c.y!==G.y)return '<div class="card"><p style="margin:0">Die Nachwuchsmeisterschaften starten mit dem 1. Spieltag der Liga.</p></div>';
 const k=UI.yck||'U19';const g=c.lg[k];const[,a0,a1]=YC_GR.find(x=>x[0]===k);const tb=table(g);
 const mine=g.res.map(r=>r.find(x=>x[0]===G.uc||x[1]===G.uc)).filter(Boolean).slice(-8).reverse();
 const tal=Object.values(G.Y).filter(p=>p.a>=a0&&p.a<=a1&&p.yst&&p.yst[2]===G.y).sort((a,b)=>b.yst[1]-a.yst[1]||b.yst[0]-a.yst[0]);
 const hist=(G.ychist||[]).filter(h=>h.k===k).slice(0,8);
 return `<div class="row" style="margin-bottom:12px">${subnav(YC_GR.map(x=>[x[0],x[0]+'-Meisterschaft']),k,'yck')}<span class="small mu">${g.r}/${g.fx.length} Spieltage · Teamstärke unserer ${k}: <b>${Math.round(ycUserStr(k))}</b></span></div>
 <div class="grid g2"><div class="card scroll"><h3>Tabelle ${k} <span class="small mu">Jahrgänge ${a0===a1?a0:a0+'–'+a1} Jahre</span></h3><table><thead><tr><th>#</th><th>Verein</th><th class="num">Sp</th><th class="num">S-U-N</th><th class="num">Tore</th><th class="num">Pkt</th></tr></thead><tbody>${tb.map((id,i)=>{const x=g.tbl[id];return `<tr class="${id===G.uc&&!G.jl?'me':''} ${i===0?'up':''}"><td class="num">${i+1}</td><td><span class="row" style="gap:6px;flex-wrap:nowrap">${badge(C(id),16)}${esc(C(id).name)} ${k}</span></td><td class="num">${x[0]}</td><td class="num">${x[1]}-${x[2]}-${x[3]}</td><td class="num">${x[4]}:${x[5]}</td><td class="num"><b>${x[6]}</b></td></tr>`}).join('')}</tbody></table></div>
 <div class="grid" style="align-content:start"><div class="card"><h3>Unsere letzten Spiele</h3>${mine.length?`<table><tbody>${mine.map(([h,a,gh,ga])=>`<tr><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b></td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`:'<p class="mu small">Noch keine Spiele.</p>'}</div>
 <div class="card"><h3>Unsere Talente in der ${k}</h3>${tal.length?`<table><thead><tr><th>Pos</th><th>Name</th><th class="num">Spiele</th><th class="num">Tore</th></tr></thead><tbody>${tal.map(p=>`<tr><td>${posTag(p.p)}</td><td>${esc(pname(p))}</td><td class="num">${p.yst[0]}</td><td class="num"><b>${p.yst[1]}</b></td></tr>`).join('')}</tbody></table>`:'<p class="mu small">Noch keine Einsätze.</p>'}<p class="small mu" style="margin:8px 0 0">Die Talente bilden das Gerüst der Mannschaft, aufgefüllt mit weiteren Jugendspielern. Spielpraxis bringt einen kleinen Entwicklungsschub. Ein besserer Jugendcampus und ein guter Jugendtrainer machen die Teams stärker.</p></div>
 ${hist.length?`<div class="card"><h3>Frühere Spielzeiten</h3>${hist.map(h=>`<div class="small">${seasonLbl(h.y)}: Meister ${esc(C(h.ch).name)} · wir: Platz ${h.pos}</div>`).join('')}</div>`:''}</div></div>`}
Object.assign(UI,{});
SCR.nachwuchs=()=>{if(UI.ytab==='turn')return `<h2>Nachwuchs</h2>${subnav([['kader','Talente'],['meister','Meisterschaften'],['turn','Turniere']],'turn','ytab')}<div style="margin-top:14px">${ytHTML()}</div>`;if((UI.ytab||'kader')==='meister')return `<h2>Nachwuchs</h2>${subnav([['kader','Talente'],['meister','Meisterschaften'],['turn','Turniere']],'meister','ytab')}<div style="margin-top:14px">${ycHTML()}</div>`;
 const all=Object.values(G.Y).sort((a,b)=>a.a-b.a||b.pt-a.pt);const g=UI.yg||'alle';const grs=['U14','U15','U16','U17','U19'];
 const list=all.filter(p=>g==='alle'||AGEGRP(p.a)===g);const nxt=youthIntake();
 return `<h2>Nachwuchs</h2>${subnav([['kader','Talente'],['meister','Meisterschaften'],['turn','Turniere']],'kader','ytab')}
 <div class="card" style="margin:14px 0"><div class="chips">${['alle',...grs].map(x=>`<button class="btn sm ${g===x?'on':''}" data-a="yg" data-v="${x}">${x==='alle'?'Alle':x} · ${x==='alle'?all.length:all.filter(p=>AGEGRP(p.a)===x).length}</button>`).join('')}</div>
 <p class="small mu" style="margin:10px 0 0">Die Jugend beginnt mit der U14. Ab 16 Jahren kannst du Spieler in die Kampfmannschaft holen; mit 19 verlassen sie die Jugend. Internat Stufe ${facL('yc','int')}, Lehrsäle Stufe ${facL('yc','class')}, Jugendarbeit „${['keine','normal','gut','Spitze'][G.yl]}“ – zur neuen Saison kommen ${nxt} neue U14-Talente.</p></div>
 <div class="card scroll"><table><thead><tr><th>Team</th><th>Pos</th><th>Name</th><th class="num">Alter</th><th>Stärke</th><th>Talent</th><th></th></tr></thead><tbody>
 ${list.map(p=>`<tr><td><span class="tag">${AGEGRP(p.a)}</span></td><td>${posTag(p.p)}</td><td><b>${esc(pname(p))}</b> <span class="small mu">${p.n}</span></td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td style="white-space:nowrap">${talent(p)}</td><td style="white-space:nowrap">${p.a>=16?`<button class="btn sm on" data-a="ypro" data-v="${p.id}">In die Kampfmannschaft</button>${resOn()&&p.a>=17?` <button class="btn sm" data-a="resYouth" data-v="${p.id}">In die U23</button>`:''}`:'<span class="small mu">ab 16 J.</span>'} <button class="btn sm" data-a="yrel" data-v="${p.id}">${UI.yrel===p.id?'Wirklich?':'Entlassen'}</button></td></tr>`).join('')||'<tr><td colspan="7" class="mu">Keine Spieler in dieser Altersklasse.</td></tr>'}</tbody></table></div>`;
};
function jersey(cl,txt){return `<svg viewBox="0 0 200 170" class="jersey" aria-hidden="true"><path d="M60 10 L85 4 Q100 18 115 4 L140 10 L190 40 L172 75 L150 62 L150 165 L50 165 L50 62 L28 75 L10 40 Z" fill="${cl.col[0]}" stroke="#1b2430" stroke-width="3"/><path d="M85 4 Q100 18 115 4" fill="none" stroke="${cl.col[1]}" stroke-width="6"/><rect x="58" y="80" width="84" height="26" rx="4" fill="#fff" opacity=".92"/><text x="100" y="98" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="800" font-size="${txt.length>16?9:12}" fill="#1b2430">${esc(txt.toUpperCase())}</text></svg>`}
SCR.gelaende=()=>{
 const f=G.fac,b=G.facB;
 return `<h2>Vereinsgelände</h2><div class="card" style="padding:0;overflow:hidden;margin-bottom:14px">${siteSVG()}</div>
 ${b?`<div class="card" style="margin-bottom:14px"><b>Baustelle:</b> ${FAC[b.k].n} auf Stufe ${f[b.k]+1} – noch ${b.w} ${b.w===1?'Woche':'Wochen'}.</div>`:''}
 <div class="grid g2">${Object.entries(FAC).map(([k,o])=>`<div class="card"><h3>${o.n} <span class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=f[k]?'on':''}"></i>`).join('')}</span></h3><p class="small mu" style="margin:0 0 10px">${o.d}</p>
  ${f[k]>=5?'<span class="tag g">Höchste Stufe erreicht</span>':`<button class="btn ${b?'':'red'}" data-a="fac" data-v="${k}" ${b?'disabled':''}>${f[k]===0?'Bauen':'Ausbauen auf Stufe '+(f[k]+1)} · ${fmtM(facCost(k))} · ${facWeeks(k)} Wochen</button>`}</div>`).join('')}</div>
 <p class="small mu">Jede Ausbaustufe erhöht auch die laufenden Unterhaltskosten. Es kann immer nur eine Baustelle gleichzeitig laufen.</p>`;
};
const newSeasonUI=()=>{startSeason();save();if(G.jl){UI.scr='jl';return renderAll()}UI.scr=G.sp.main?'buero':'sponsoren';renderAll();if(!G.sp.main)toast('Neue Saison: Verhandle einen Hauptsponsor.')};
function afterSp(r){if(r&&r.ok){save();toast('Vertrag unterschrieben!')}else if(r&&r.gone)toast(r.msg);
 const s=G.sp;if(!s.main&&!s.offers.length){s.offers=shuffle(SPONSORS.slice()).slice(0,2).map(n=>{const o=mkMain(n);o.fix=niceRound(o.fix*.8);o.win=niceRound(o.win*.8);o.max=niceRound(o.max*.8);return o});news('Neue Interessenten für den Hauptsponsor – allerdings zu schlechteren Konditionen.','board')}
 renderAll()}
Object.assign(ACT,{
 yg:v=>{UI.yg=v;renderAll()},
 ypro:v=>{const m=promoteYouth(+v);if(m)toast(m);else{save();toast('Willkommen in der Kampfmannschaft!')}renderAll()},
 yrel:v=>{if(UI.yrel!==+v){UI.yrel=+v;return renderAll()}releaseYouth(+v);UI.yrel=null;save();renderAll()},
 fac:v=>{const m=startBuild(v);if(m)toast(m);else{save();toast('Die Bauarbeiten beginnen!')}renderAll()},
 spNeg:v=>{const[k,i]=v.split(':');spNegModal(k,+i)},
 spDec:v=>{const[k,i]=v.split(':');toast(spDecline(k,+i));save();renderAll()},
 spAcc:v=>{const[k,i]=v.split(':');const o=spList(k)[+i];if(!o)return;afterSp(signSp(k,+i,o.fix,o.win,o.yrs))},
 loanIn:v=>{const r=tryLoan(+v,+$('#lf').value,+$('#lw').value);if(r.ok)save();playerModal(+v,r.msg)},
 lo:v=>{const p=P(+v);const f=Math.max(0,Math.round(num('#lpf')));p.lf=f;p.lws=+$('#lpw').value;const was=p.lo;p.lo=1;save();playerModal(p.id,(was?'Neue Bedingungen: ':'Steht jetzt auf der Leihliste: ')+fmtM(f)+' Leihgebühr, der Leihverein zahlt '+Math.round(p.lws*100)+' % des Gehalts. Interessenten melden sich in den News, solange das Transferfenster offen ist.')},
 pname:v=>{const p=P(+v);const f=$('#pf').value.trim(),l=$('#pl').value.trim();if(!l)return toast('Der Nachname darf nicht leer sein.');p.f=f.slice(0,30);p.l=l.slice(0,40);save();playerModal(p.id,'Name geändert.')}
});
// Freies Verschieben der Positionen mit gedrückter Maustaste / Finger
let DRAG=null;
document.addEventListener('pointerdown',e=>{const s=e.target.closest('.pitch .slot');if(!s||(e.pointerType==='mouse'&&e.button!==0))return;DRAG={el:s,i:+s.dataset.slot,pitch:s.parentElement,x0:e.clientX,y0:e.clientY,moved:false};try{s.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
document.addEventListener('pointermove',e=>{const d=DRAG;if(!d)return;if(!d.moved&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6)return;d.moved=true;d.el.classList.add('drag');
 const r=d.pitch.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width*100,5,95);let y=yFromTop(clamp((e.clientY-r.top)/r.height*100,8,90));y=d.i===0?clamp(y,0,16):clamp(y,14,100);
 d.el.style.visibility='hidden';const ub=document.elementFromPoint(e.clientX,e.clientY);d.el.style.visibility='';const bh=ub&&ub.closest('.bnch');if(bh)dropHi(bh);
 d.el.style.left=x+'%';d.el.style.top=yTop(y)+'%';d.x=x;d.y=y;d.pos=d.i===0?'TW':posFromXY(x,y);const pz=d.el.querySelector('.pz');const dp=P(UC().xi[d.i]);if(pz)pz.textContent=d.pos+(dp?' ('+Math.round(peff(dp,d.pos))+')'+(dp.p!==d.pos?' · '+dp.p:''):'');
 d.el.style.visibility='hidden';const un=document.elementFromPoint(e.clientX,e.clientY);d.el.style.visibility='';const t2=un&&un.closest('.pitch .slot');dropHi(t2&&t2!==d.el?t2:un&&un.closest('[data-drop=list]'))});
// Drag & Drop: Spieler aus der Liste auf das Feld
function dropHi(el){document.querySelectorAll('.drophi').forEach(x=>x.classList.remove('drophi'));if(el)el.classList.add('drophi')}
let LDRAG=null,NOCLICK=0;
document.addEventListener('pointerdown',e=>{const r=e.target.closest('[data-dd]');if(!r||e.pointerType==='touch'||e.button!==0)return;LDRAG={id:+r.dataset.dd,row:r,x0:e.clientX,y0:e.clientY,g:null}});
document.addEventListener('pointermove',e=>{const d=LDRAG;if(!d)return;if(!d.g){if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6)return;const p=P(d.id);d.g=document.createElement('div');d.g.className='ddghost';d.g.innerHTML=`${faceSVG(p,30)}<span class="disc" style="background:${UC().col[0]}">${Math.round(p.s)}</span><b>${esc(p.l)}</b> <span class="small">${p.p}</span>`;document.body.appendChild(d.g);d.row.classList.add('ddsrc');document.body.classList.add('dragging')}
 d.g.style.left=e.clientX+'px';d.g.style.top=e.clientY+'px';const un=document.elementFromPoint(e.clientX,e.clientY);const s=un&&un.closest('.pitch .slot');const bt=!s&&un&&un.closest('.bnch');const bc=!s&&!bt&&un&&un.closest('.benchcol');dropHi(s||bt||bc);
 if(s){const p=P(d.id);const pos=formOf(UC())[+s.dataset.slot][0];d.g.querySelector('.disc').textContent=Math.round(peff(p,pos))}});
document.addEventListener('pointerup',e=>{const d=LDRAG;if(!d)return;LDRAG=null;if(!d.g)return;d.g.remove();d.row.classList.remove('ddsrc');document.body.classList.remove('dragging');dropHi(null);NOCLICK=Date.now();
 const un=document.elementFromPoint(e.clientX,e.clientY);const s=un&&un.closest('.pitch .slot');
 if(!s){const bt=un&&un.closest('.bnch');if(bt){const m=benchSwap(d.id,+bt.dataset.dd);save();if(m)toast(m);return renderAll()}const bc=un&&un.closest('.benchcol');if(bc){const m=toBench(d.id);save();if(m)toast(m);return renderAll()}return}
 putXI(d.id,+s.dataset.slot);UI.slot=null;save();renderAll()});
document.addEventListener('click',e=>{if(Date.now()-NOCLICK<300){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('pointerup',e=>{const d=DRAG;if(!d)return;DRAG=null;if(!d.moved)return ACT.slot(d.i);const cl=UC();
 d.el.style.visibility='hidden';const under=document.elementFromPoint(e.clientX,e.clientY);d.el.style.visibility='';dropHi(null);
 const tgt=under&&under.closest('.pitch .slot');if(tgt&&+tgt.dataset.slot!==d.i){const j=+tgt.dataset.slot;const a=cl.xi[d.i];cl.xi[d.i]=cl.xi[j];cl.xi[j]=a;save();return renderAll()}
 const bt=under&&under.closest('.bnch');if(bt&&cl.xi[d.i]!=null){const m=benchSwap(cl.xi[d.i],+bt.dataset.dd);save();if(m)toast(m);return renderAll()}
 if(under&&under.closest('[data-drop=list]')){const m=benchXI(d.i);save();if(m)toast(m);return renderAll()}const lay=formOf(cl).map(s=>s.slice());lay[d.i]=[d.pos,Math.round(d.x),Math.round(d.y)];cl.lay=lay;save();renderAll()});
document.addEventListener('pointercancel',()=>{DRAG=null});
document.addEventListener('keydown',e=>{const s=e.target.closest&&e.target.closest('.pitch .slot');if(s&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ACT.slot(s.dataset.slot)}});

// ---------- Europapokale ----------
function euTieTxt(t,final){if(final)return t.l1?`${t.l1[0]}:${t.l1[1]}${t.l1[2]?` <span class="small mu">i.E. ${t.l1[2][0]}:${t.l1[2][1]}</span>`:''}`:'–';
 if(!t.l1)return '–';let s=`${t.l1[0]}:${t.l1[1]}`;if(t.l2){s+=` · ${t.l2[1]}:${t.l2[0]}`;if(t.l2[2])s+=` <span class="small mu">i.E.</span>`}return s}
function euKoHTML(comp){
 if(!comp.ko.length)return '<p class="mu small">Die K.-o.-Phase beginnt nach dem 8. Spieltag der Ligaphase'+(comp.k==='ecl'?' (Conference League: nach dem 6. Spieltag)':'')+'.</p>';
 return comp.ko.map(st=>`<h3 style="margin-top:12px">${EU_STAGE[st.st]}</h3><table><tbody>${st.ties.map(t=>{const fin=st.st===4;const nm=id=>`<span style="${t.w===id?'font-weight:800':''}">${esc(C(id).name)}</span>`;
  return `<tr class="${t.h===G.uc||t.a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${nm(t.h)}</td><td class="num" style="text-align:center">${euTieTxt(t,fin)}</td><td>${nm(t.a)}</td></tr>`}).join('')}</tbody></table>`).reverse().join('');
}
SCR.euro=()=>{
 if(!G.eu)return '<h2>Europapokal</h2><p>Keine Daten.</p>';
 const k=UI.euk||euUserComp()||'cl';const comp=G.eu.comps[k];const tb=euTable(comp);const nR=comp.rounds.length;
 const rd=UI.eurd!=null&&UI.eurd<comp.res.length?UI.eurd:comp.res.length-1;const res=rd>=0?comp.res[rd]:null;
 const zone=i=>i<8?'up':i<24?'':'dn';
 const rows=tb.map((id,i)=>{const x=comp.tbl[id];const c=C(id);return `<tr class="${id===G.uc&&!G.jl?'me':''} ${zone(i)}" style="${i>=8&&i<24?'box-shadow:inset 3px 0 0 #e0a100':''}"><td class="num">${i+1}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap">${badge(c,18)}<span>${esc(c.name)}</span> <span class="small mu">${c.c}</span></div></td><td class="num">${x[0]}</td><td class="num hide-m">${x[1]}-${x[2]}-${x[3]}</td><td class="num">${x[4]}:${x[5]}</td><td class="num"><b>${x[6]}</b></td></tr>`}).join('');
 return `<h2>Europapokal ${seasonLbl(G.y)}</h2>
 <div class="card row" style="margin-bottom:14px"><b>${EU_NAMES[k]}</b>
 ${comp.win!=null?`<span class="tag g">Sieger: ${esc(C(comp.win).name)}</span>`:''}${euUserComp()===k?'<span class="tag y">Wir sind dabei</span>':''}</div>
 <div class="card" style="margin-bottom:14px"><p class="small" style="margin:0"><b>Modus (seit 2024/25):</b> 36 Teams in einer gemeinsamen Ligaphase. ${k==='ecl'?'Jedes Team spielt 6 Partien, je einen Gegner aus jedem der sechs Lostöpfe (3 Heim-, 3 Auswärtsspiele).':'Jedes Team spielt 8 Partien gegen 8 verschiedene Gegner, je zwei aus jedem der vier Lostöpfe (4 Heim-, 4 Auswärtsspiele).'} Keine Gegner aus dem eigenen Land. Platz 1–8: direkt im Achtelfinale. Platz 9–24: K.-o.-Play-offs (9–16 gesetzt, Rückspiel zu Hause). Platz 25–36: ausgeschieden. Ab den Play-offs Hin- und Rückspiel ohne Auswärtstorregel, bei Gleichstand Verlängerung und Elfmeterschießen; das Finale ist ein Endspiel auf neutralem Platz.</p></div>
 <div class="grid g2"><div class="card scroll"><h3>Ligaphase <span class="small mu">${comp.r}/${nR} Spieltage</span></h3><table><thead><tr><th>#</th><th>Verein</th><th class="num">Sp</th><th class="num hide-m">S-U-N</th><th class="num">Tore</th><th class="num">Pkt</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="small mu" style="margin:8px 0 0">Grün: Achtelfinale · Gelb: K.-o.-Play-offs · Rot: ausgeschieden</p></div>
 <div class="grid" style="align-content:start"><div class="card"><h3>Ergebnisse <span class="row">${rd>0?`<button class="btn sm" data-a="eurd" data-v="${rd-1}">◂</button>`:''}<span class="small">${rd>=0?rd+1+'. Spieltag':'noch nicht gespielt'}</span>${rd<comp.res.length-1?`<button class="btn sm" data-a="eurd" data-v="${rd+1}">▸</button>`:''}</span></h3>
  ${res?`<table><tbody>${res.map(([h,a,gh,ga])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b></td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`:(comp.r<nR?`<p class="small mu">Nächster Spieltag:</p><table><tbody>${comp.rounds[comp.r].map(([h,a])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center">–</td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`:'')}</div>
  <div class="card scroll"><h3>K.-o.-Phase</h3>${euKoHTML(comp)}</div></div></div>`;
};
Object.assign(ACT,{euk:v=>{UI.euk=v;UI.eurd=null;renderAll()},eurd:v=>{UI.eurd=+v;renderAll()}});
function euWeekHTML(st){const k=euUserComp()||'cl';const comp=G.eu.comps[k];
 if(st.e<8){const r=comp.res[st.e];if(!r)return '<p>Europapokalwoche.</p>';return `<h3>${esc(comp.n)} – ${st.e+1}. Spieltag</h3><table><tbody>${r.filter(x=>x.includes(G.uc)).concat(r.filter(x=>!x.includes(G.uc)).slice(0,9)).map(([h,a,gh,ga])=>`<tr class="${h===G.uc||a===G.uc&&!G.jl?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b></td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`}
 return `<h3>${esc(comp.n)} – ${euLbl(st.e)}</h3>${euKoHTML({...comp,ko:comp.ko.slice(-1)})}`}

// ---------- Kalender ----------
const fmtD=d=>d?d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
function calFixture(i){const st=G.sched[i];const opp=(h,a)=>({h,a,o:h===G.uc?a:h,home:h===G.uc});
 if(st.k==='L'){const L=UL();const m=L.fx[st.r]&&L.fx[st.r].find(m=>m[0]===G.uc||m[1]===G.uc);if(!m)return{c:(st.r+1)+'. Spieltag',t:isAutSplit(L)&&st.r>=22&&!L.split?'Meister- oder Qualifikationsgruppe – Gegner offen':'spielfrei'};const r=L.res[st.r]&&L.res[st.r].find(x=>x[0]===m[0]&&x[1]===m[1]);return{c:(st.r+1)+'. Spieltag',...opp(m[0],m[1]),res:r?r[2]+':'+r[3]:null}}
 if(st.k==='P'){const co=COUNTRIES[UL().ci];const c='{0} – '.replace('{0}',co.cup)+cupRn(st.r);if(st.r<G.cup.r){const rd=G.cup.rounds[st.r];const m=rd&&rd.out.find(x=>x[0]===G.uc||x[1]===G.uc);return m?{c,...opp(m[0],m[1]),res:m[2]+':'+m[3]+(m[4]?' i.E.':'')}:{c,t:'nicht dabei'}}
  if(!G.cup.alive.includes(G.uc))return{c,t:'ausgeschieden'};if(st.r===G.cup.r&&!G.cup.draw&&G.cup.alive.length>1)drawCup();if(st.r===G.cup.r&&G.cup.draw){const m=G.cup.draw.find(m=>m[0]===G.uc||m[1]===G.uc);if(m)return{c,...opp(m[0],m[1])};return{c,t:'Freilos'}}return{c,t:'Auslosung offen'}}
 if(st.k==='E'){const k=euUserComp();const comp=k&&G.eu.comps[k];const c=(comp?comp.n+' – ':'')+euLbl(st.e);if(comp&&st.e<8&&comp.rounds[st.e]){const m=comp.rounds[st.e].find(m=>m[0]===G.uc||m[1]===G.uc);const r=comp.res[st.e]&&comp.res[st.e].find(x=>x[0]===G.uc||x[1]===G.uc);if(m)return{c,...opp(m[0],m[1]),res:r?r[2]+':'+r[3]:null}}return{c,t:'Gegner offen'}}
 if(st.k==='N')return{c:'Länderspielpause',t:ntWindowLabel(st.w)};
 return{c:st.k==='V'?'Sommervorbereitung, Woche '+(st.w+1):'Wintervorbereitung, Woche '+(st.w+1),t:''}}
// Monatsansicht (Kacheln) im Stil eines Online-Kalenders – taggenau
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WDS=['Mo','Di','Mi','Do','Fr','Sa','So'];
const fmtWD=t=>WD[wday(t)]+', '+fmtDay(t);
const todayT=()=>stepT(Math.min(G.step,G.sched.length-1));
// alle Ereignisse eines Tages
function calDayEvents(t){calInit();t=day0(t);const ev=[];const D=G.cal.dates;
 for(let i=0;i<G.sched.length;i++){const st=G.sched[i];const d=D[i];
  if(d===t){if(st.k==='V'||st.k==='W')ev.push({c:'prep',t:(st.k==='V'?'Sommer':'Winter')+'-Vorbereitung, Woche '+(st.w+1),s:'Vorbereitung',ico:'🏃'});
   else if(st.k==='N'){ev.push({c:'nat',t:'Länderspiel ('+ntWindowLabel(st.w)+')',s:'Länderspielpause',ico:'🌍'})}
   else{const f=calFixture(i);if(f.o!=null)ev.push({c:{L:'liga',P:'cup',E:'eu'}[st.k],o:f.o,home:f.home,t:(f.home?'H: ':'A: ')+C(f.o).name+(f.res?' '+(f.home?f.res:f.res.split(':').reverse().join(':')):''),s:f.c,res:f.res,ico:{L:'⚽',P:'🏆',E:'⭐'}[st.k]});
    else if(st.k==='L')ev.push({c:'liga',t:f.c+': '+(f.t||'spielfrei'),s:f.c,ico:'⚽'});else if(stepGame(i))ev.push({c:st.k==='P'?'cup':'eu',t:f.c+(f.t?': '+f.t:''),s:f.c,ico:st.k==='P'?'🏆':'⭐'})}}
  if(st.k==='L'&&dDiff(t,d)===1&&resMine()){const g=resMine();const R0=UL().fx.length;for(let k=Math.floor(st.r*g.fx.length/R0);k<Math.floor((st.r+1)*g.fx.length/R0);k++){const m=(g.fx[k]||[]).find(x=>x[0]===G.uc||x[1]===G.uc);if(!m)continue;const rs=k<g.r?(g.res[k]||[]).find(x=>x[0]===m[0]&&x[1]===m[1]):null;ev.push({c:'res',t:'U23: '+(m[0]===G.uc?'H gegen ':'A bei ')+C(m[0]===G.uc?m[1]:m[0]).name+' II'+(rs?' '+(m[0]===G.uc?rs[2]+':'+rs[3]:rs[3]+':'+rs[2]):''),s:resName(resTier()),ico:'🅁'})}}
  else if(st.k==='N'&&dDiff(t,d)===3)ev.push({c:'nat',t:'Länderspiel ('+ntWindowLabel(st.w)+')',s:'Länderspielpause',ico:'🌍'})}
 for(const e of calOn(t)){if(e.t==='camp'){const L=CAMP_L.find(x=>x[0]===e.loc);const k=dDiff(t,e.d)+1;ev.push({c:'camp',t:'Trainingslager '+CAMP_T[e.type][0]+(k===1?' – Abreise':k===e.days?' – Rückreise':' ('+k+'/'+e.days+')'),s:L[1],ico:'⛺',id:e.id})}
  else if(e.t==='fr')ev.push({c:'fr',o:e.opp,home:e.home!==false,t:'Test '+(e.home!==false?'gegen ':'bei ')+C(e.opp).name+(e.res?' '+(e.home!==false?e.res[0]+':'+e.res[1]:e.res[1]+':'+e.res[0]):''),s:'Testspiel',ico:'🤝',id:e.id});
  else if(e.t==='act'){const a=ACTS.find(x=>x[0]===e.k);ev.push({c:'act',t:a[1],s:'Öffentlichkeitsarbeit',ico:'📣',id:e.id})}
  else if(e.t==='yt'){const k=dDiff(t,e.d)+1;ev.push({c:'yt',t:YT_K[e.kind].n+' '+e.ag+(e.days>1?' ('+k+'/'+e.days+')':'')+(e.played&&k===e.days?' – Sieger '+((G.ytr||[]).find(x=>x.id===e.rid)?C(G.ytr.find(x=>x.id===e.rid).win).name:''):''),s:'Jugendturnier',ico:'🏅',id:e.played?null:e.id})}}
 return ev}
// Färbung eines Tages (Vorbereitung, Länderspielpause, Trainingslager)
function calDayCls(t){const i=stepOfDay(t);const cls=[];if(i>=0){const k=G.sched[i].k;if(k==='V'||k==='W')cls.push('tprep');if(k==='N'&&dDiff(t,G.cal.dates[i])>=-3)cls.push('tnat')}
 if(campOn(t))cls.push('tcamp');const td=todayT();if(t<td)cls.push('past');if(t===td)cls.push('today');if(i<0)cls.push('off');return cls.join(' ')}
// ---------- Kalenderleiste oben ----------
function stripMon(){if(UI.stw!=null&&UI.stwS===G.step)return UI.stw;const t=todayT();return addD(t,-wday(t))}
function calMiniHTML(m0){const ref=addD(m0,3);let ym=UI.stm&&UI.stmS===G.step?UI.stm:[new Date(ref).getFullYear(),new Date(ref).getMonth()];const[yy,mm]=ym;
 const first=new Date(yy,mm,1).getTime();const start=addD(first,-wday(first));const gd=new Set(gameDays());const td=todayT();let h='';
 for(let w=0;w<6;w++){const ws=addD(start,7*w);if(w>=4&&new Date(ws).getMonth()!==mm)break;h+=`<div class="cm-w ${ws===m0?'sel':''}">`;for(let k=0;k<7;k++){const d=addD(ws,k);const o=new Date(d).getMonth()!==mm;h+=`<span class="${o?'o':''} ${d===td?'td':''} ${gd.has(d)?'g':''}" data-a="stW" data-v="${addD(d,-wday(d))}">${new Date(d).getDate()}</span>`}h+='</div>'}
 return `<div class="cmini"><div class="cm-h"><button data-a="stM" data-v="-1" aria-label="Vorheriger Monat">◂</button><b>${MON[mm].slice(0,3).toUpperCase()} ${yy}</b><button data-a="stM" data-v="1" aria-label="Nächster Monat">▸</button></div><div class="cm-g">${WDS.map(d=>`<i>${d[0]}</i>`).join('')}</div>${h}</div>`}
function calStripHTML(){if(!G.sched||!G.sched.length)return '';calInit();const m0=stripMon();let cells='';
 for(let k=0;k<7;k++){const t=addD(m0,k);const evs=calDayEvents(t);const d=new Date(t);
  const ic=evs.map(e=>{if(e.o!=null&&e.c!=='fr')return `<span class="si si-${e.c}" title="${esc(e.s+' – '+e.t)}">${badge(C(e.o),20)}<em>${e.home?'H':'A'}</em></span>`;if(e.c==='fr')return `<span class="si si-fr" title="${esc(e.t)}">${badge(C(e.o),18)}<em>T</em></span>`;if(e.c==='prep')return '';return `<span class="si si-${e.c}" title="${esc(e.s+' – '+e.t)}">${e.ico}</span>`}).join('');
  const main=evs.find(e=>e.o!=null&&e.c!=='fr')||evs.find(e=>e.c!=='prep')||evs[0];
  cells+=`<button class="cday ${calDayCls(t)}" data-a="calDay" data-v="${t}" title="${esc(fmtWD(t)+(evs.length?' – '+evs.map(e=>e.t).join(' · '):''))}"><span class="cd-w">${WDS[k].toUpperCase()}</span><span class="cd-n">${d.getDate()}</span><span class="cd-i">${ic}</span>${matchTag(main)}<span class="cd-t">${main?esc(main.c==='prep'?'Vorbereitung':main.c==='camp'?'Trainingslager':main.c==='yt'?'Jugendturnier':main.c==='nat'?'Länderspiele':main.t.replace(/^[HA]: /,'')):''}</span></button>`}
 return `<div class="cstrip">${calMiniHTML(m0)}<button class="cnav" data-a="stW" data-v="${addD(m0,-7)}" aria-label="Vorherige Woche">◀</button><div class="cdays">${cells}</div><button class="cnav" data-a="stW" data-v="${addD(m0,7)}" aria-label="Nächste Woche">▶</button>${m0!==addD(todayT(),-wday(todayT()))?`<button class="btn sm ctoday" data-a="stW" data-v="0">Heute</button>`:''}</div>`}
// ---------- Monatsansicht ----------
function calMonthHTML(){calInit();const cur=new Date(todayT());let ym=UI.calm;if(!ym){ym=[cur.getFullYear(),cur.getMonth()];UI.calm=ym}
 const[yy,mm]=ym;const first=new Date(yy,mm,1).getTime();const start=addD(first,-wday(first));
 let cells='';for(let c=0;c<42;c++){const t=addD(start,c);const d=new Date(t);const inM=d.getMonth()===mm;const evs=calDayEvents(t);
  cells+=`<div class="cal-d ${inM?'':'out'} ${calDayCls(t)}" data-a="calDay" data-v="${t}" role="button" tabindex="0"><div class="dn">${d.getDate()===1?d.getDate()+'. '+MON[d.getMonth()].slice(0,3):d.getDate()}</div>${evs.slice(0,3).map(e=>`<div class="ev ev-${e.c}" title="${esc(e.s+' – '+e.t)}">${esc(e.t)}</div>`).join('')}${evs.length>3?`<div class="small mu">+${evs.length-3} weitere</div>`:''}</div>`}
 return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="row"><button class="btn sm" data-a="calM" data-v="-1" aria-label="Vorheriger Monat">◀</button><button class="btn sm" data-a="calM" data-v="0">Heute</button><button class="btn sm" data-a="calM" data-v="1" aria-label="Nächster Monat">▶</button><b style="font-size:20px;margin-left:8px">${MON[mm]} ${yy}</b></div>
 <div class="row small">${[['liga','Liga'],['cup','Pokal'],['eu','Europapokal'],['nat','Länderspiele'],['prep','Vorbereitung'],['camp','Trainingslager'],['fr','Testspiel'],['act','Öffentlichkeitsarbeit'],['yt','Jugendturnier'],['res','U23']].map(([c,t])=>`<span class="row" style="gap:4px"><i class="lg ev-${c}"></i>${t}</span>`).join('')}</div></div>
 <div class="calgrid">${WDS.map(d=>`<div class="cal-h">${d}</div>`).join('')}${cells}</div>
 <p class="small mu" style="margin:8px 0 0">Klicke auf einen Tag, um genau an diesem Tag ein Testspiel, ein Trainingslager, ein Jugendturnier oder einen Termin einzutragen.</p></div>`}
// ---------- Tagesfenster ----------
function calDayModal(t){calInit();t=day0(t);UI.cdT=t;const evs=calDayEvents(t);const fut=!calDayCheck(t);
 const rF=calCanFr(t),rC=calCanCamp(t,3),rA=calCanAct(t,''),rY=calCanYT(t);
 const tile=(a,ico,ti,dsc,why)=>`<button class="btn caltile" data-a="${a}" data-v="${t}" ${why?'disabled':''}><span class="ico">${ico}</span><b>${ti}</b><span class="small mu">${why?esc(why):dsc}</span></button>`;
 modal(`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-a="calDay" data-v="${addD(t,-1)}" aria-label="Vortag">◀</button><h2 style="margin:0">${fmtWD(t)}</h2><button class="btn sm" data-a="calDay" data-v="${addD(t,1)}" aria-label="Folgetag">▶</button></div><button class="btn sm" data-a="close">✕</button></div>
 <div style="margin:10px 0">${evs.length?evs.map(e=>`<div class="ev ev-${e.c} row" style="font-size:14px;padding:6px 10px;margin:4px 0;justify-content:space-between;flex-wrap:nowrap;white-space:normal"><span>${e.ico||''} <b>${esc(e.s)}</b> · ${esc(e.t)}</span>${e.id&&fut?`<button class="btn sm" data-a="calDel" data-v="${e.id}">Stornieren</button>`:''}</div>`).join(''):'<p class="mu">Keine Termine an diesem Tag.</p>'}</div>
 ${fut?`<div class="grid g3" style="gap:10px">${tile('calFr','⚽','Freundschaftsspiel','4 Gegner zur Auswahl, daheim oder auswärts',rF)}${tile('calCamp','⛺','Trainingslager','ab diesem Tag: Dauer, Schwerpunkt, Ort und Spieler wählen',rC)}${tile('calAct','📣','Öffentlichkeitsarbeit','Termine mit Fans, Presse und Sponsoren',rA)}${tile('calYT','🏅','Jugendturnier','Sommer- oder Hallenturnier für die U17/U19 ausrichten',rY)}</div>`:`<p class="mu">${esc(calDayCheck(t))}</p>`}`)}
SCR.kalender=()=>{calInit();if((UI.calv||'m')==='m')return `<h2>Kalender <span class="small mu">Saison ${seasonLbl(G.y)}</span></h2>${subnav([['m','Monat'],['l','Liste']],'m','calv')}<div style="margin-top:14px">${calMonthHTML()}</div>`;
 const past=UI.calp;const from=past?0:G.step;const rows=[];
 for(let i=from;i<G.sched.length;i++){const st=G.sched[i];const f=calFixture(i);const fut=i>=G.step;const a=G.cal.dates[i],z=stepEnd(i);
  const kind={V:'prep',W:'prep',N:'nat',L:'liga',P:'cup',E:'eu'}[st.k];
  const game=f.o!=null?`${f.home?'Heim':'Auswärts'}: <b>${esc(C(f.o).name)}</b>${f.res?` <span class="tag">${f.home?f.res:f.res.split(':').reverse().join(':')}</span>`:''}`:`<span class="mu">${esc(f.t||'')}</span>`;
  const bk=G.cal.ev.filter(e=>e.t==='camp'||e.t==='yt'?e.d<z&&addD(e.d,e.days)>a:e.d>=a&&e.d<z).map(e=>{const dd=WDS[wday(Math.max(e.d,a))]+' '+new Date(Math.max(e.d,a)).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
   if(e.t==='yt')return `<span class="tag y">${dd} 🏅 ${YT_K[e.kind].n} ${e.ag}</span>`;
   if(e.t==='camp')return `<span class="tag g">${dd} Trainingslager ${CAMP_T[e.type][0]} (${fmtDay(e.d).slice(0,6)}–${fmtDay(addD(e.d,e.days-1)).slice(0,6)})</span>`;if(e.t==='fr')return `<span class="tag y">${dd} Test: ${esc(C(e.opp).name)}</span>`;return `<span class="tag">${dd} ${esc(ACTS.find(x=>x[0]===e.k)[1])}</span>`});
  rows.push(`<tr class="cal-${kind} ${i===G.step?'me':''}"><td class="num small" style="white-space:nowrap">${WDS[wday(a)]} ${fmtD(new Date(a))}</td><td class="small">${esc(f.c)}</td><td>${game}</td><td>${bk.join(' ')}</td><td style="white-space:nowrap">${fut?`<button class="btn sm" data-a="calDay" data-v="${a}">Termine …</button>`:''}</td></tr>`)}
 return `<h2>Kalender <span class="small mu">Saison ${seasonLbl(G.y)}</span></h2>${subnav([['m','Monat'],['l','Liste']],'l','calv')}
 <div class="card row" style="margin:14px 0;justify-content:space-between"><span class="small mu">Alle Pflichtspiele und Termine. Testspiele, Trainingslager (max. ${CAL_MAX} Spieler, auch Jugendspieler ab 16) und Termine abseits des Platzes trägst du taggenau ein – über die Kalenderleiste oben, die Monatsansicht oder hier.</span>
 <span class="row"><button class="btn sm" data-a="calPast">${past?'Vergangene ausblenden':'Vergangene Wochen zeigen'}</button></span></div>
 <div class="card scroll"><table class="caltab"><thead><tr><th class="num">Datum</th><th>Wettbewerb</th><th>Spiel</th><th>Termine bis zum nächsten Spiel</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`};
const CAMP_DAYS=[3,5,7,10,14];
function calCampModal(t,msg){calInit();UI.ccT=t;const cl=UC();const blk=G.sched[stepOfDay(t)].k;const okD=CAMP_DAYS.filter(n=>!calCanCamp(t,n));
 const d=UI.cc||{type:'kond',loc:'alp',days:okD.includes(7)?7:okD[okD.length-1]||3,sel:null,ysel:null};UI.cc=d;if(!okD.includes(d.days))d.days=okD[okD.length-1]||3;
 if(!d.sel)d.sel=cl.sq.slice(0,CAL_MAX);if(!d.ysel)d.ysel=[];if(!d.rsel)d.rsel=[];
 const ps=cl.sq.map(P).sort((a,b)=>POSORD[a.p]-POSORD[b.p]||b.s-a.s);const ys=Object.values(G.Y).filter(p=>p.a>=16).sort((a,b)=>b.pt-a.pt);
 const rs=((G.res&&G.res.sq)||[]).map(P).filter(p=>p&&p.cl===G.uc).sort((a,b)=>POSORD[a.p]-POSORD[b.p]||b.s-a.s);
 const n=d.sel.length+d.ysel.length+d.rsel.length;const cost=campCost(d.loc,n,d.days/7);
 const row=(p,y)=>{const on=(y===2?d.rsel:y?d.ysel:d.sel).includes(p.id);return `<label class="row ccp" style="gap:6px;flex-wrap:nowrap;padding:3px 0"><input type="checkbox" data-ch="${y===2?'ccR':y?'ccY':'ccP'}" data-k="${p.id}" ${on?'checked':''}>${posTag(p.p)}<span>${esc(pname(p))}</span><span class="small mu">${p.a} J. · ${Math.round(p.s)}${y===1?' · Talent '+stars(p).toLocaleString('de-DE'):''}</span></label>`};
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Trainingslager buchen</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">${blk==='V'?'Sommervorbereitung':'Wintervorbereitung'} · Abreise ${fmtWD(t)} · Rückreise ${fmtWD(addD(t,d.days-1))}</p>${msg?`<div class="card" style="border-color:var(--led);margin-bottom:10px">${esc(msg)}</div>`:''}
 <div class="grid g2" style="gap:10px"><div><h3>Schwerpunkt</h3>${Object.entries(CAMP_T).map(([k,[nm,dsc]])=>`<label class="row" style="gap:6px;flex-wrap:nowrap;padding:3px 0"><input type="radio" name="cct" data-ch="ccT" value="${k}" ${d.type===k?'checked':''}><b>${nm}</b> <span class="small mu">${dsc}</span></label>`).join('')}</div>
 <div><h3>Ort</h3><select data-ch="ccL" style="width:100%">${CAMP_L.map(l=>`<option value="${l[0]}" ${d.loc===l[0]?'selected':''}>${l[1]} · ${fmtM(campCost(l[0],1,1))} pro Spieler/Woche · Wirkung ${Math.round((blk==='W'?l[4]:l[3])*100)} %</option>`).join('')}</select>
  <h3 style="margin-top:10px">Dauer</h3><div class="chips">${CAMP_DAYS.map(w=>`<button class="btn sm ${d.days===w?'on':''}" data-a="ccW" data-v="${w}" ${okD.includes(w)?'':'disabled'}>${w} Tage</button>`).join('')}</div>
  <p style="margin:10px 0 0"><b>${n}/${CAL_MAX} Spieler</b> · Kosten <b>${fmtM(cost)}</b></p></div></div>
 <div class="grid g3" style="gap:10px;margin-top:10px"><div class="card scroll" style="max-height:300px"><h3>Profis <span class="small"><button class="btn sm" data-a="ccAll">alle</button> <button class="btn sm" data-a="ccNone">keine</button></span></h3>${ps.map(p=>row(p,0)).join('')}</div>
 <div class="card scroll" style="max-height:300px"><h3>Nachwuchs ab 16</h3><p class="small mu" style="margin:0 0 6px">Jugendspieler entwickeln sich im Trainingslager deutlich schneller.</p>${ys.map(p=>row(p,1)).join('')||'<p class="mu small">Keine Jugendspieler ab 16.</p>'}</div>
 <div class="card scroll" style="max-height:300px"><h3>U23</h3><p class="small mu" style="margin:0 0 6px">Spieler der zweiten Mannschaft lernen die Kampfmannschaft kennen und entwickeln sich mit.</p>${rs.map(p=>row(p,2)).join('')||'<p class="mu small">Keine U23-Spieler.</p>'}</div></div>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-a="calDay" data-v="${t}">Zurück</button><button class="btn red" data-a="ccBook" data-v="${t}">Verbindlich buchen</button></div>`,true)}
function calFrModal(t,msg){calInit();if(!UI.frs||UI.frs.t!==t)UI.frs={t,ids:friendlySuggest(),home:true};const s=UI.frs;
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Freundschaftsspiel vereinbaren</h2><button class="btn sm" data-a="close">✕</button></div><p class="mu" style="margin:4px 0 10px">${fmtWD(t)}</p>${msg?`<div class="card" style="border-color:var(--led);margin-bottom:10px">${esc(msg)}</div>`:''}
 <div class="row" style="margin-bottom:10px"><span>Spielort:</span><div class="chips"><button class="btn sm ${s.home?'on':''}" data-a="frHome" data-v="1">Daheim</button><button class="btn sm ${s.home?'':'on'}" data-a="frHome" data-v="0">Auswärts</button></div><button class="btn sm" data-a="frNew" data-v="${t}">Andere Vorschläge</button><button class="btn sm" data-a="calDay" data-v="${t}">Zurück</button></div>
 <div class="grid g2" style="gap:10px">${s.ids.map(id=>{const c=C(id);const f=friendlyTerms(id,s.home);return `<div class="card"><div class="row" style="gap:8px;flex-wrap:nowrap">${badge(c,34)}<div><b>${esc(c.name)}</b><div class="small mu">${esc(COUNTRIES.find(co=>co.c===c.c)?.n||c.c)} · Stärke ${Math.round(c.ts)}</div></div></div>
  <p class="small" style="margin:8px 0">${s.home?`Zuschauereinnahmen ca. <b>${fmtM(f.inc)}</b>${f.gage?` · Antrittsgage für den Gegner ${fmtM(f.gage)}`:''}`:`Antrittsgage für uns <b>${fmtM(f.inc)}</b> · Reisekosten ${fmtM(f.gage)}`}<br>Ergebnis: <b style="color:${f.net<0?'var(--acc2)':'var(--ok)'}">${fmtM(f.net)}</b></p>
  <button class="btn sm on" data-a="frBook" data-v="${t}:${id}">Anfragen</button></div>`}).join('')}</div>`,true)}
function calActModal(t){modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Öffentlichkeitsarbeit</h2><button class="btn sm" data-a="close">✕</button></div><p class="mu" style="margin:4px 0 10px">${fmtWD(t)} <button class="btn sm" data-a="calDay" data-v="${t}">Zurück</button></p>
 <div class="grid" style="gap:8px">${ACTS.map(([k,n,c,d])=>{const why=calCanAct(t,k);return `<button class="btn" data-a="actBook" data-v="${t}:${k}" style="text-align:left" ${why?'disabled':''} title="${esc(why)}"><b>${n}</b> <span class="small mu">· ${fmtM(c)} · ${d}</span></button>`}).join('')}</div>`)}
Object.assign(ACT,{ft:v=>{UI.ft=v;renderAll()},ytab:v=>{UI.ytab=v;renderAll()},yck:v=>{UI.yck=v;renderAll()}});
Object.assign(ACT,{calv:v=>{UI.calv=v;renderAll()},calDay:v=>calDayModal(+v),calM:v=>{if(+v===0)UI.calm=null;else{let[y,m]=UI.calm;m+=+v;if(m<0){m=11;y--}if(m>11){m=0;y++}UI.calm=[y,m]}renderAll()},
 stW:v=>{if(+v===0){UI.stw=null;UI.stm=null}else{UI.stw=+v;UI.stwS=G.step;UI.stm=null}renderAll()},
 stM:v=>{const m0=stripMon();const ref=new Date(addD(m0,3));let[y,m]=UI.stm&&UI.stmS===G.step?UI.stm:[ref.getFullYear(),ref.getMonth()];m+=+v;if(m<0){m=11;y--}if(m>11){m=0;y++}UI.stm=[y,m];UI.stmS=G.step;renderAll()}});
Object.assign(ACT,{
 calPast:()=>{UI.calp=!UI.calp;renderAll()},
 calCamp:v=>{UI.cc=null;calCampModal(+v)},calFr:v=>calFrModal(+v),calAct:v=>calActModal(+v),
 calDel:v=>{const r=calCancel(+v);save();toast(r||'Storniert.');renderAll();if(UI.cdT!=null)calDayModal(UI.cdT)},
 ccW:v=>{UI.cc.days=+v;calCampModal(UI.ccT)},ccAll:()=>{UI.cc.sel=UC().sq.slice(0,CAL_MAX-UI.cc.ysel.length-(UI.cc.rsel||[]).length);calCampModal(UI.ccT)},ccNone:()=>{UI.cc.sel=[];calCampModal(UI.ccT)},
 ccBook:v=>{const d=UI.cc;const r=calBookCamp(+v,d.type,d.loc,d.days,d.sel,d.ysel,d.rsel||[]);if(r)return calCampModal(+v,r);save();UI.cc=null;closeModal();toast('Trainingslager gebucht!')},
 frHome:v=>{UI.frs.home=v==='1';calFrModal(UI.frs.t)},frNew:v=>{UI.frs=null;calFrModal(+v)},frBook:v=>{const[t,c]=v.split(':').map(Number);const r=calBookFriendly(t,c,UI.frs?UI.frs.home:true);UI.frs=null;if(r)return calFrModal(t,r);save();closeModal();toast('Testspiel am '+fmtDay(t)+' vereinbart!')},
 actBook:v=>{const[t,k]=v.split(':');const r=calBookAct(+t,k);if(r)return toast(r);save();closeModal();toast('Termin am '+fmtDay(+t)+' eingetragen.')}});
Object.assign(CH,{calAuto:(v,el)=>{G.cal.auto=el.checked;save()},ccT:v=>{UI.cc.type=v;calCampModal(UI.ccT)},ccL:v=>{UI.cc.loc=v;calCampModal(UI.ccT)},
 ccP:(v,el)=>{const id=+el.dataset.k;const d=UI.cc;d.sel=d.sel.filter(x=>x!==id);if(el.checked){if(d.sel.length+d.ysel.length+(d.rsel||[]).length>=CAL_MAX){toast('Höchstens '+CAL_MAX+' Spieler.')}else d.sel.push(id)}calCampModal(UI.ccT)},
 ccR:(v,el)=>{const id=+el.dataset.k;const d=UI.cc;d.rsel=d.rsel.filter(x=>x!==id);if(el.checked){if(d.sel.length+d.ysel.length+d.rsel.length>=CAL_MAX){toast('Höchstens '+CAL_MAX+' Spieler.')}else d.rsel.push(id)}calCampModal(UI.ccT)},
 ccY:(v,el)=>{const id=+el.dataset.k;const d=UI.cc;d.ysel=d.ysel.filter(x=>x!==id);if(el.checked){if(d.sel.length+d.ysel.length+(d.rsel||[]).length>=CAL_MAX){toast('Höchstens '+CAL_MAX+' Spieler.')}else d.ysel.push(id)}calCampModal(UI.ccT)}});
// ---------- Sponsorverhandlung im eigenen Fenster ----------
function spNegModal(k,i,msg){const o=spList(k)[i];if(!o)return closeModal();UI.spn={k,i};const d=spOdds();
 const inp=(id,v)=>`${mIn('sn_'+id,v,130)}<div class="small mu" id="snh_${id}">= ${fmtM(v)}</div>`;
 const row=(lbl,hint,id,v)=>`<tr><td><b>${lbl}</b><div class="small mu">${hint}</div></td><td class="num">${fmtM(v||0)}</td><td style="white-space:nowrap">${inp(id,v||0)}</td></tr>`;
 let rows=row('Grundbetrag','pro Saison, fix','fix',o.fix);
 if(k==='m'){rows+=row('Siegprämie','je Pflichtspielsieg','win',o.win)+row('Einsatzprämie U20','je Einsatz eines Spielers unter 20 Jahren','u20',o.u20)+row('Meisterprämie','Meistertitel in der Liga','me',o.me)+row('Pokalprämie','Gewinn des Landespokals','po',o.po);
  for(const e of SP_EU)rows+=row('Erreichen '+SP_EUN[e],'Teilnahme an der '+SP_EUN[e],'eq_'+e,o.eq[e]);for(const e of SP_EU)rows+=row('Sieg '+SP_EUN[e],'Titelgewinn in der '+SP_EUN[e],'et_'+e,o.et[e])}
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Verhandlung mit ${esc(o.n)}</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">${k==='m'?'Hauptsponsor (Trikot)':k==='s'?'Namensrechte am Stadion':k==='a'?'Werbung auf der Anzeigetafel':'Bandenwerbung'} · Geduld <span style="color:var(--acc);letter-spacing:2px">${'●'.repeat(Math.max(0,o.pat))}</span>${o.top?' · <span class="tag g">Premiumpartner</span>':''}</p>
 ${msg||o.msg?`<div class="card" style="margin-bottom:10px;font-style:italic">${esc(msg||o.msg)}</div>`:''}
 <div class="scroll" style="max-height:420px"><table><thead><tr><th>Posten</th><th class="num">Angebot</th><th>Deine Forderung (in €)</th></tr></thead><tbody>${rows}</tbody></table></div>
 <div class="row" style="margin-top:10px;justify-content:space-between"><label>Laufzeit <select id="sn_yrs">${(k==='s'?[2,3,4,5,6,8,10]:[1,2,3,4]).map(y=>`<option value="${y}" ${y===o.yrs?'selected':''}>${y} ${y>1?'Jahre':'Jahr'}</option>`).join('')}</select></label>
 <span class="row"><button class="btn" data-a="spNegGo">Forderung stellen</button><button class="btn on" data-a="spNegAcc">Angebot annehmen</button></span></div>
 ${k==='m'?`<p class="small mu" style="margin:8px 0 0">Einschätzung des Sponsors für diese Saison: ca. ${Math.round(d.wins)} Siege, Meistertitel ${Math.round(d.me*100)} %, Pokalsieg ${Math.round(d.po*100)} %, Champions League ${Math.round(d.q.cl*100)} %. Hohe Prämien für unwahrscheinliche Erfolge kosten den Sponsor wenig – hohe Fixbeträge dagegen viel.</p>`:''}`,true)}
Object.assign(ACT,{spDet:()=>spDetModal()});
Object.assign(ACT,{spNegGo:()=>{const{k,i}=UI.spn;const r={fix:num('#sn_fix')};if(k==='m'){r.win=num('#sn_win');r.u20=num('#sn_u20');r.me=num('#sn_me');r.po=num('#sn_po');r.eq={};r.et={};for(const e of SP_EU){r.eq[e]=num('#sn_eq_'+e);r.et[e]=num('#sn_et_'+e)}}
  {const o=spList(k)[i];const low=[];const chk=(l,a,b)=>{if(b>0&&a<b*.25)low.push(l+': '+fmtM(a)+' statt '+fmtM(b))};chk('Grundbetrag',r.fix,o.fix);if(k==='m'){chk('Siegprämie',r.win,o.win);chk('Einsatzprämie U20',r.u20,o.u20);chk('Meisterprämie',r.me,o.me);chk('Pokalprämie',r.po,o.po);for(const e of SP_EU){chk('Erreichen '+SP_EUN[e],r.eq[e],o.eq[e]);chk('Sieg '+SP_EUN[e],r.et[e],o.et[e])}}
   const key=JSON.stringify(r);if(low.length&&UI.spLow!==key){UI.spLow=key;const keep={};document.querySelectorAll('#modal input.money').forEach(x=>keep[x.id]=x.value);spNegModal(k,i,'Achtung, du forderst viel weniger als angeboten – '+low.join(' · ')+'. Ein Tippfehler? Prüfe die Beträge. Klicke noch einmal auf „Forderung stellen“, wenn es so gemeint ist.');for(const id in keep){const x=document.getElementById(id);if(x){x.value=keep[id];const h=document.getElementById('snh_'+id.slice(3));if(h)h.textContent='= '+fmtM(num(x))}}return}UI.spLow=null}
  const res=negotiateX(k,i,r,+$('#sn_yrs').value);if(res.ok){save();closeModal();toast('Vertrag unterschrieben!');return}if(res.gone){save();closeModal();toast(res.msg);return}spNegModal(k,i)},
 spNegAcc:()=>{const{k,i}=UI.spn;const o=spList(k)[i];if(!o)return;const r=signSp(k,i,o.fix,o.win||0,+$('#sn_yrs').value===o.yrs?o.yrs:o.yrs);if(r.ok){save();closeModal();toast('Vertrag unterschrieben!')}else spNegModal(k,i,o.msg)}});
function spDetModal(){const m=G.sp.main;if(!m)return;const got=(G.fin['Sponsor']||0)+(G.fin['Sponsor-Prämien']||0);const d=spOdds();
 const est=(m.fix||0)+(m.win||0)*d.wins+(m.me||0)*d.me+(m.po||0)*d.po+(m.eq?SP_EU.reduce((t,k)=>t+(m.eq[k]||0)*(d.q[k]||0),0):0);
 const kpi=(l,v,h)=>`<div class="spk"><div class="small mu">${l}</div><b>${v}</b>${h?`<div class="small mu">${h}</div>`:''}</div>`;
 const it=(l,v)=>`<div class="spi"><span class="mu">${l}</span><b>${fmtM(v||0)}</b></div>`;
 modal(`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><h2 style="margin:0">${esc(m.n)}</h2><p class="mu" style="margin:2px 0 0">Hauptsponsor (Trikot) · Vertrag bis ${seasonLbl(m.y)}${m.y===G.y?' · <b style="color:var(--acc2)">läuft zum Saisonende aus</b>':''}</p></div><button class="btn sm" data-a="close">✕</button></div>
 <div class="spks">${kpi('Grundbetrag pro Saison',fmtM(m.fix||0))}${kpi('Bisher erhalten',fmtM(got),'diese Saison')}${kpi('Erwartet diese Saison','≈ '+fmtM(niceRound(est)),'mit ca. '+Math.round(d.wins)+' Siegen')}</div>
 <h3 class="sph">⚽ Laufende Prämien</h3><div class="spg">${it('je Pflichtspielsieg',m.win)}${m.eq?it('je Einsatz eines U20-Spielers',m.u20):''}</div>
 ${m.eq?`<h3 class="sph">🏆 Titel</h3><div class="spg">${it('Meisterschaft',m.me)}${it('Landespokal',m.po)}</div>
 <h3 class="sph">⭐ Europapokal</h3><table class="spt"><thead><tr><th></th><th class="num">Teilnahme</th><th class="num">Titel</th></tr></thead><tbody>${SP_EU.map(k=>`<tr><td>${SP_EUN[k]}</td><td class="num">${fmtM(m.eq[k]||0)}</td><td class="num">${fmtM(m.et[k]||0)}</td></tr>`).join('')}</tbody></table>`:''}
 <p class="small mu" style="margin:12px 0 0">„Bisher erhalten“ zählt Grundbetrag und Prämien dieses Sponsors, ohne Bandenwerbung und Stadionnamen. Die Erwartung beruht auf der Einschätzung des Sponsors.</p>`)}
// ---------- Scouting ----------
function scoutHTML(){scInit();const f=UI.scf||(UI.scf={reg:UC().c,pos:'',amin:16,age:30,tal:0,price:0,focus:'now'});if(f.amin==null)f.amin=16;if(f.tal==null)f.tal=0;const q=scQ();const cs=G.staff&&G.staff.cs&&G.staff.cs.cl===G.uc?G.staff.cs:null;const sc=G.staff&&G.staff.sc&&G.staff.sc.cl===G.uc?G.staff.sc:null;
 const opt=(arr,cur)=>arr.map(([v,t])=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${t}</option>`).join('');
 const reps=G.sc.rep;const sel=UI.scr2!=null?reps.find(r=>r.id===UI.scr2):reps[0];
 return `<h2>Transfermarkt</h2>${subnav([['markt','Markt'],['scout','Scouting']],'scout','tft')}
 <div class="grid g2" style="margin-top:14px;align-items:start"><div class="card"><h3>Neuer Scoutingauftrag</h3>
  <div class="grid g2" style="gap:8px"><label class="small">Region<br><select data-ch="scReg" style="width:100%">${opt([['','Weltweit']].concat(COUNTRIES.map(c=>[c.c,c.n])),f.reg)}</select></label>
  <label class="small">Position<br><select data-ch="scPos" style="width:100%">${opt([['','alle']].concat(POS.map(p=>[p,p])),f.pos)}</select></label>
  <label class="small">Preis bis<br><select data-ch="scPrice" style="width:100%">${opt([[0,'egal'],[1e5,fmtM(1e5)],[5e5,fmtM(5e5)],[1e6,fmtM(1e6)],[3e6,fmtM(3e6)],[1e7,fmtM(1e7)],[3e7,fmtM(3e7)]],f.price)}</select></label></div>
  <div class="scage"><div class="small">Alter: <b id="scAgeLbl">${f.amin} bis ${f.age} Jahre</b></div>
   <div class="row" style="gap:10px;flex-wrap:nowrap"><span class="small mu">von</span><input type="range" min="16" max="40" step="1" value="${f.amin}" data-ch="scAmin" aria-label="Mindestalter"><span class="small mu">bis</span><input type="range" min="16" max="40" step="1" value="${f.age}" data-ch="scAmax" aria-label="Höchstalter"></div></div>
  <div class="row" style="margin-top:8px;gap:8px"><span class="small">Talent mindestens:</span><span class="scstars" role="group" aria-label="Mindest-Talent">${[1,2,3,4,5].map(k=>`<button class="scst ${f.tal>=k?'on':f.tal>=k-.5?'half':''}" data-a="scTal" data-v="${k}" aria-label="${k} Sterne" title="${k} ${k>1?'Sterne':'Stern'} (nochmal klicken: halber Stern)">★</button>`).join('')}</span><span class="small mu" id="scTalLbl">${f.tal?f.tal.toLocaleString('de-DE')+' Sterne (geschätzt)':'egal'}</span>${f.tal?'<button class="btn sm" data-a="scTal" data-v="0">zurücksetzen</button>':''}</div>
  <div class="row" style="margin-top:8px"><span class="small">Schwerpunkt:</span><div class="chips">${[['now','Sofortige Verstärkung'],['tal','Talente'],['bar','Schnäppchen']].map(([k,t])=>`<button class="btn sm ${f.focus===k?'on':''}" data-a="scFocus" data-v="${k}">${t}</button>`).join('')}</div></div>
  <div class="row" style="margin-top:10px"><button class="btn red" data-a="scGo">Scouts losschicken</button><span class="small mu">ca. ${scWeeks(f.reg)} ${scWeeks(f.reg)>1?'Wochen':'Woche'} · ${fmtM(niceRound((f.reg?6000:15000)*clamp(staffLf(),.3,2)))} pro Woche · ${G.sc.m.length} von ${scSlots()} Aufträgen belegt</span></div>
  <div class="scdep"><div><span class="small mu">Chefscout</span><b>${cs?esc(cs.n)+' <span class="mu">('+cs.q+')</span>':'<span class="tag r">keiner</span>'}</b></div><div><span class="small mu">Scout</span><b>${sc?esc(sc.n)+' <span class="mu">('+sc.q+')</span>':'<span class="mu">keiner</span>'}</b></div>
   <div><span class="small mu">Genauigkeit</span><b>${q>.75?'hoch':q>.45?'mittel':'gering'}</b></div><div><span class="small mu">Tempo</span><b>${scWeeks('x')} / ${scWeeks('')} Wo.</b></div><div><span class="small mu">Aufträge</span><b>bis zu ${scSlots()}</b></div></div>
  <p class="small mu" style="margin:8px 0 0">Bessere Scouts arbeiten genauer und schneller und schaffen mehr Aufträge gleichzeitig. Tempo: ein Land / weltweit. Den zweiten Scout stellst du unter <a href="#" data-a="nav" data-v="staff">Mitarbeiter</a> ein.<br>Das Talent fremder Spieler ist erst bekannt, wenn sie gescoutet wurden – und dann nur so genau, wie dein Scout arbeitet.</p></div>
 <div class="card"><h3>Laufende Aufträge</h3>${G.sc.m.length?G.sc.m.map(m=>`<div class="row" style="justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--ln)"><span>${m.pid?(P(m.pid)?`🔍 <a href="#" data-a="player" data-v="${m.pid}">${esc(pname(P(m.pid)))}</a> <span class="small mu">${P(m.pid).cl>=0?esc(C(P(m.pid).cl).name):'vereinslos'}</span>`:'Einzelspieler'):`${m.reg?esc((COUNTRIES.find(c=>c.c===m.reg)||{n:m.reg}).n):'Weltweit'} · ${m.pos||'alle Positionen'}`}${m.pid?'':' · '+((m.amin||16)>16||m.age<40?(m.amin||16)+'–'+m.age+' J.':'jedes Alter')}${m.tal?' · ab '+m.tal.toLocaleString('de-DE')+' ★':''}${m.auto?' <span class="tag">automatisch</span>':''}</span><span class="small">noch ${m.wl} ${m.wl>1?'Wochen':'Woche'} <button class="btn sm" data-a="scStop" data-v="${m.id}">Abbrechen</button></span></div>`).join(''):'<p class="mu small">Keine Scouts unterwegs.</p>'}
  <h3 style="margin-top:12px">Berichte</h3>${reps.length?`<div class="chips">${reps.map(r=>`<button class="btn sm ${sel&&sel.id===r.id?'on':''}" data-a="scRep" data-v="${r.id}">${r.m.pid?'🔍 '+(P(r.m.pid)?esc(P(r.m.pid).l):''):(r.m.reg||'Welt')+' '+(r.m.pos||'')} · W${r.w+1}</button>`).join('')}</div>`:'<p class="mu small">Noch keine Berichte.</p>'}</div></div>
 ${sel?`<div class="card scroll" style="margin-top:14px"><h3>Scoutingbericht: ${sel.m.pid?(P(sel.m.pid)?esc(pname(P(sel.m.pid))):'Einzelspieler'):(sel.m.reg?esc((COUNTRIES.find(c=>c.c===sel.m.reg)||{n:sel.m.reg}).n):'Weltweit')+' '+(sel.m.pos||'')} <span class="small mu">Genauigkeit: ${sel.list[0]?sel.list[0].gr:''}</span></h3><table><thead><tr><th>Pos</th><th>Name</th><th>Verein</th><th class="num">Alter</th><th class="num">Stärke (geschätzt)</th><th>Talent (geschätzt)</th><th class="num">Preis</th></tr></thead><tbody>${sel.list.map(x=>{const p=P(x.pid);if(!p)return '';return `<tr class="click" data-a="player" data-v="${p.id}"><td>${posTag(p.p)}</td><td><b>${esc(pname(p))}</b></td><td class="small">${p.cl>=0?esc(C(p.cl).name):'vereinslos'}</td><td class="num">${p.a}</td><td class="num">~${x.s}</td><td>${talent(p)}</td><td class="num">${x.v?fmtM(x.v):'ablösefrei'}</td></tr>`}).join('')}</tbody></table></div>`:''}`}
Object.assign(ACT,{scTal:v=>{const f=UI.scf;const k=+v;f.tal=k===0?0:f.tal===k?k-.5:k;renderAll()},scFocus:v=>{UI.scf.focus=v;renderAll()},scGo:()=>{const m=scStart(UI.scf);if(m)toast(m);else{save();toast('Die Scouts sind unterwegs.')}renderAll()},scStop:v=>{const m=G.sc.m.find(x=>x.id===+v);G.sc.m=G.sc.m.filter(x=>x.id!==+v);save();if(m&&m.pid&&document.querySelector('#modal .scp'))playerModal(m.pid);renderAll()},scRep:v=>{UI.scr2=+v;renderAll()},tft:v=>{UI.tft=v;renderAll()},
 task:v=>{G.tasks=G.tasks||{};G.tasks[v]=!G.tasks[v];save();renderAll()}});
Object.assign(CH,{scReg:v=>{UI.scf.reg=v},scPos:v=>{UI.scf.pos=v},scAge:v=>{UI.scf.age=+v},scPrice:v=>{UI.scf.price=+v}});
// ---------- Mitarbeiter ----------
SCR.staff=()=>{if(!G.staff||!G.stm)staffInit();if(UI.stt2==='markt')return `<h2>Mitarbeiter</h2>${stSub('markt')}<div style="margin-top:14px">${smkHTML()}</div>`;for(const[k]of STAFF)if(!G.stm[k])staffMarketRole(k);const areas=[...new Set(STAFF.map(r=>r[2]))];const bill=staffBill();const n=STAFF.filter(r=>G.staff[r[0]]).length;
 const row=([k,nm,,eff])=>{const s=G.staff[k];return `<tr><td><b>${nm}</b><div class="small mu">${eff}</div></td>${s?`<td>${esc(s.n)} <span class="small mu">${s.a} J.</span> <span title="${SAT_L[stSat(s)]}">${SAT_I[stSat(s)]}</span>${(G.stoff||[]).some(o=>o.k===k)?' <span class="tag y">umworben</span>':''}</td><td>${sbar(s.q)}</td><td class="num">${fmtM(s.w)}</td><td class="num">${s.c}</td>
  <td style="white-space:nowrap">${s.crs?`<span class="tag y">auf Schulung · noch ${s.crs.wl} Wo.</span> `:`<button class="btn sm on" data-a="crsOpen" data-v="${k}">Schulung</button> `}<button class="btn sm" data-a="stfC" data-v="${k}">Ersetzen</button> <button class="btn sm" data-a="stfN" data-v="ext:${k}:0">Verlängern</button> <button class="btn sm" data-a="stfF" data-v="${k}">${UI.stff===k?'Sicher? Abfindung '+fmtM(niceRound(Math.max(0,s.c-G.y+1)*s.w*.5)):'Entlassen'}</button></td>`
  :`<td colspan="4"><span class="tag r">unbesetzt</span></td><td><button class="btn sm on" data-a="stfC" data-v="${k}">Einstellen</button></td>`}</tr>`};
 return `<h2>Mitarbeiter</h2>${stSub('team')}<div style="height:14px"></div>${stOffHTML()}<div class="grid g3" style="margin-bottom:14px"><div class="card"><div class="small mu">Besetzte Stellen</div><div class="big">${n} / ${STAFF.length}</div></div><div class="card"><div class="small mu">Gehälter pro Jahr</div><div class="big">${fmtM(bill)}</div></div><div class="card"><div class="small mu">Durchschnittliche Qualität</div><div class="big">${n?Math.round(Object.values(G.staff).filter(s=>s.cl===G.uc).reduce((a,s)=>a+s.q,0)/n):'–'}</div></div></div>
 <div class="card" style="margin-bottom:14px"><h3>Aufgaben übertragen</h3><p class="small mu" style="margin:0 0 8px">Übertragene Aufgaben erledigt der zuständige Mitarbeiter selbstständig. Wie gut, hängt von seiner Qualität ab: Ein starker Mitarbeiter trifft fast immer die richtige Entscheidung, ein schwacher liegt öfter daneben.</p>
  <div class="taskcols">${TASKS.map(([k,r,t,d])=>{const s=G.staff[r];const on=G.tasks&&G.tasks[k];return `<label class="row taskit" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" data-a="task" data-v="${k}" ${on&&s?'checked':''} ${s?'':'disabled'}><span><b>${t}</b> <span class="small mu">→ ${STAFF.find(x=>x[0]===r)[1]}${s?` (${esc(s.n)}, Qualität ${s.q})`:' – Stelle unbesetzt'}</span><br><span class="small mu">${d}</span>${k==='youth'?`<br><select data-ch="ydest" style="margin-top:4px;font-size:13px;min-height:32px;padding:3px 6px"><option value="kmp" ${(G.ydest||'kmp')==='kmp'?'selected':''}>Ziel: Kampfmannschaft</option><option value="u23" ${G.ydest==='u23'?'selected':''} ${resOn()?'':'disabled'}>Ziel: U23${resOn()?'':' (keine U23 angemeldet)'}</option><option value="auto" ${G.ydest==='auto'?'selected':''} ${resOn()?'':'disabled'}>Ziel: Fertige in die Kampfmannschaft, Talente ab 17 in die U23</option></select>`:''}${k==='buy'?sdProfHTML(on&&s):''}</span></label>`}).join('')}</div></div>
 ${areas.map(a=>`<div class="card scroll" style="margin-bottom:14px"><h3>${a}</h3><table class="sttab"><thead><tr><th>Stelle</th><th>Mitarbeiter</th><th>Qualität</th><th class="num">Gehalt/Jahr</th><th class="num">Vertrag bis</th><th></th></tr></thead><tbody>${STAFF.filter(r=>r[2]===a).map(row).join('')}</tbody></table></div>`).join('')}
 ${(G.sthist||[]).length?`<div class="card scroll" style="margin-bottom:14px"><h3>Wechsel</h3><table><tbody>${G.sthist.slice(0,15).map(h=>`<tr><td class="small">${seasonLbl(h.y)}</td><td>${esc(h.t)}</td></tr>`).join('')}</tbody></table></div>`:''}<p class="small mu">Zufriedenheit: 😀 sehr zufrieden · 🙂 zufrieden · ☹️ unzufrieden – unzufriedene Mitarbeiter lassen sich leichter abwerben. Die Qualität (0–100) bestimmt, wie stark ein Mitarbeiter wirkt. Bessere Leute verlangen mehr Gehalt; bei kleinen Vereinen wollen Spitzenkräfte einen Aufschlag. Neue Bewerber gibt es zu jeder Saison.</p>`};
function staffModal(k,msg){const r=STAFF.find(x=>x[0]===k);const cur=G.staff[k];const list=G.stm[k]||[];
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${r[1]} – Bewerber</h2><button class="btn sm" data-a="close">✕</button></div><p class="mu" style="margin:4px 0 10px">${r[3]}${cur?` Aktuell: <b>${esc(cur.n)}</b>, Qualität ${cur.q}, ${fmtM(cur.w)}/Jahr. Beim Ersetzen wird eine Abfindung fällig.`:''}</p>${msg?`<div class="card" style="margin-bottom:10px">${esc(msg)}</div>`:''}
 <table><thead><tr><th>Name</th><th class="num">Alter</th><th>Qualität</th><th class="num">Gehaltsforderung</th><th></th></tr></thead><tbody>${list.map((c,i)=>`<tr><td><b>${esc(c.n)}</b></td><td class="num">${c.a}</td><td>${sbar(c.q)}</td><td class="num">${fmtM(c.dem)}/Jahr</td><td style="white-space:nowrap"><button class="btn sm on" data-a="stfN" data-v="hire:${k}:${i}">Verhandeln</button> <button class="btn sm" data-a="stfRej" data-v="${k}:${i}">Ablehnen</button></td></tr>`).join('')||'<tr><td colspan="5" class="mu">Keine Bewerber – neue melden sich in Kürze.</td></tr>'}</tbody></table><p class="small mu" style="margin:8px 0 0">Mehr Auswahl: im <a href="#" data-a="stMk" data-v="${k}">Mitarbeiter-Markt</a> nach ${r[1]} suchen – auch Vereinslose.</p>`,true)}
Object.assign(ACT,{stfN:v=>{const[kind,k,i]=v.split(':');staffNegModal(kind,k,+i)},
 stfNok:()=>{closeModal();renderAll()}});
Object.assign(ACT,{stfC:v=>{UI.stff=null;staffModal(v)},stfH:v=>{const[k,i]=v.split(':');const m=staffHire(k,+i,+$('#sty'+i).value);if(m)return staffModal(k,m);save();closeModal();toast('Willkommen im Team!')},
 stfX:v=>{staffExtend(v,2);save();toast('Vertrag verlängert.');renderAll()},stfF:v=>{if(UI.stff!==v){UI.stff=v;return renderAll()}staffFire(v);UI.stff=null;save();renderAll()}});
// ---------- Untermenü-Leiste ----------
const subnav=(items,cur,act)=>`<div class="subnav">${items.map(([k,t])=>`<button class="btn ${cur===k?'on':''}" data-a="${act}" data-v="${k}">${t}</button>`).join('')}</div>`;
// ---------- Sponsoren ----------
SCR.sponsoren=()=>{
 const s=G.sp,cl=UC();if(!s.ao)s.ao=[];const ban=s.ban.reduce((a,b)=>a+(b?b.fix:0),0);const sum=(s.main?s.main.fix:0)+(s.stad?s.stad.fix:0)+(s.taf?s.taf.fix:0)+ban;const tl=TAF_LVL[std().tf||0];
 const t=UI.spt||(s.main?'ov':'m');const cnt=n=>n?` <span class="tag y" style="margin-left:4px">${n}</span>`:'';
 const tabs=[['ov','Übersicht'],['m','Hauptsponsor'+cnt(s.main?0:s.offers.length)],['s','Stadionname'+cnt(s.stad?0:(s.so||[]).length)],['b','Bandenwerbung'+cnt(s.ban.includes(null)?s.bo.length:0)],['a','Anzeigetafel'+cnt(s.taf?0:s.ao.length)]];
 const pat=o=>`<span title="Geduld des Sponsors" style="color:var(--acc);letter-spacing:2px">${'●'.repeat(Math.max(0,o.pat))}</span>`;
 const offers=(list,k)=>list.length?`<div class="card scroll"><table class="sptab"><thead><tr><th>Sponsor</th><th class="num">Grundbetrag</th>${k==='m'?'<th class="num">je Sieg</th><th>Erfolgsprämien</th>':''}<th class="num">Laufzeit</th><th>Geduld</th><th></th></tr></thead><tbody>${list.map((o,i)=>`<tr class="${o.top?'star':''}"><td><b>${esc(o.n)}</b>${o.top?' <span class="tag g">Premiumpartner</span>':''}${o.msg?`<div class="small" style="font-style:italic">${esc(o.msg)}</div>`:''}${o.exp!=null?`<div class="small ${o.exp-G.step<=1?'neg':'mu'}">${o.exp-G.step<=1?'Angebot gilt nur noch diese Woche':'gilt noch '+(o.exp-G.step)+' Wochen'}</div>`:''}</td>
  <td class="num"><b>${fmtM(o.fix)}</b></td>${k==='m'?`<td class="num">${fmtM(o.win||0)}</td><td class="small">${o.eq?'CL '+fmtM(o.eq.cl)+' · Meister '+fmtM(o.me||0)+' · Pokal '+fmtM(o.po||0):''}</td>`:''}<td class="num">${o.yrs} J.</td><td>${pat(o)}</td>
  <td style="white-space:nowrap"><button class="btn sm" data-a="spDec" data-v="${k}:${i}" title="Angebot ablehnen">Ablehnen</button> <button class="btn sm" data-a="spNeg" data-v="${k}:${i}">Verhandeln</button> <button class="btn sm on" data-a="spAcc" data-v="${k}:${i}">Annehmen</button></td></tr>`).join('')}</tbody></table>
  <p class="small mu" style="margin:8px 0 0">„Verhandeln“ öffnet ein eigenes Fenster, in dem du jeden Posten einzeln fordern kannst. Jeder Sponsor hat begrenzte Geduld (rote Punkte) und hält sein Angebot nur ein paar Wochen aufrecht – laufend kommen neue Interessenten dazu. Erfolgsprämien bewertet ein Sponsor nach der Wahrscheinlichkeit, dass er sie zahlen muss.</p></div>`:'<div class="card mu">Derzeit keine Angebote. Neue Interessenten melden sich laufend – schau in ein paar Wochen wieder vorbei.</div>';
 const mainCard=`<div class="card"><h3>Hauptsponsor (Trikot)</h3><div class="row" style="flex-wrap:nowrap;align-items:center">${jersey(cl,s.main?s.main.n:'Ihre Werbung hier')}<div>${s.main?`<p style="margin:0"><b style="font-size:17px">${esc(s.main.n)}</b><br>${fmtM(s.main.fix)} pro Saison<br>+ ${fmtM(s.main.win)} je Sieg<br><span class="mu small">bis ${seasonLbl(s.main.y)}</span><br><button class="btn sm" data-a="spDet" style="margin-top:8px">Vertragsdetails</button></p>`:'<p style="margin:0"><span class="tag r">Kein Hauptsponsor</span><br><button class="btn sm red" data-a="spt" data-v="m" style="margin-top:6px">Angebote ansehen</button></p>'}</div></div></div>`;
 const stadCard=`<div class="card"><h3>Stadionname</h3><div class="big" style="font-size:22px">${esc(stadName())}</div><p class="small mu" style="margin:6px 0 0">${s.stad?`${fmtM(s.stad.fix)} pro Saison · bis ${seasonLbl(s.stad.y)}`:'Die Namensrechte sind noch nicht verkauft.'}</p></div>`;
 const tafCard=`<div class="card"><h3>Anzeigetafel</h3><div class="tafel lv${std().tf||0}"><div class="tf-top">${esc(UC().name.slice(0,14))} <b>2</b> : <b>1</b> GAST</div><div class="tf-ad">${s.taf?esc(s.taf.n):'Ihre Werbung hier'}</div></div><p class="small mu" style="margin:8px 0 0">${tl.n} · ${tl.m} m²${s.taf?` · <b style="color:var(--ink)">${fmtM(s.taf.fix)}</b> pro Saison · bis ${seasonLbl(s.taf.y)}`:' · noch kein Werbepartner'}</p>${!s.taf?`<button class="btn sm" data-a="spt" data-v="a" style="margin-top:8px">Angebote ansehen${s.ao.length?' ('+s.ao.length+')':''}</button>`:''}</div>`;
 const BANC=['#1d4ed8','#b91c1c','#047857','#7c3aed','#c2410c','#0e7490','#a16207','#be185d','#334155','#15803d'];const nBan=s.ban.filter(Boolean).length;
 const banCard=`<div class="card bancard"><div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">Bandenwerbung</h3><span class="small mu">${nBan} von ${s.ban.length} Flächen belegt · <b style="color:var(--ink)">${fmtM(ban)}</b> pro Saison</span></div>
  <div class="banbar" aria-hidden="true"><i style="width:${s.ban.length?Math.round(nBan/s.ban.length*100):0}%"></i></div>
  <div class="bans">${s.ban.map(b=>b?`<div class="ban" style="--bc:${BANC[hash(b.n)%BANC.length]}" title="${esc(b.n)}"><span class="bn">${esc(b.n)}</span><span class="bm">${fmtM(b.fix)} · bis ${seasonLbl(b.y)}</span></div>`:`<button class="ban free" data-a="spt" data-v="b" title="Angebote für Bandenwerbung ansehen"><span class="bn">+ Frei</span><span class="bm">${s.bo.length?s.bo.length+' Angebote':'Werbefläche'}</span></button>`).join('')}</div>
  <div class="banpitch" aria-hidden="true"></div></div>`;
 let body;
 if(t==='ov'){const rows=[s.main&&['Hauptsponsor',s.main.n,s.main.fix,s.main.y,fmtM(s.main.win)+' je Sieg'],s.stad&&['Stadionname',s.stad.n,s.stad.fix,s.stad.y,''],s.taf&&['Anzeigetafel',s.taf.n,s.taf.fix,s.taf.y,''],...s.ban.filter(Boolean).map(b=>['Bande',b.n,b.fix,b.y,''])].filter(Boolean);
  body=`<div class="grid g2">${mainCard}${stadCard}${tafCard}${banCard}</div><div class="card scroll" style="margin-top:14px"><h3>Alle laufenden Verträge</h3><table><thead><tr><th>Art</th><th>Partner</th><th class="num">pro Saison</th><th>Prämie</th><th class="num">bis</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td><b>${esc(r[1])}</b></td><td class="num">${fmtM(r[2])}</td><td class="small">${r[4]}</td><td class="num">${seasonLbl(r[3])}</td></tr>`).join('')||'<tr><td class="mu" colspan="5">Noch keine Verträge.</td></tr>'}<tr><td colspan="2"><b>Summe</b></td><td class="num"><b>${fmtM(sum)}</b></td><td></td><td></td></tr></tbody></table></div>`}
 else if(t==='m')body=`<div class="grid g2" style="align-items:start">${mainCard}<div class="card"><h3>Hinweis</h3><p class="small" style="margin:0">Der Hauptsponsor zahlt einen festen Betrag pro Saison und eine Prämie je Sieg. ${s.main?'Neue Angebote gibt es, wenn der Vertrag ausläuft.':'Ohne Hauptsponsor kann die Saison nicht beginnen.'}</p></div></div><div style="margin-top:14px">${s.main?'':offers(s.offers,'m')}</div>`;
 else if(t==='s')body=`<div class="grid g2" style="align-items:start">${stadCard}<div class="card"><h3>Hinweis</h3><p class="small" style="margin:0">Namenssponsoren zahlen jährlich und binden sich meist mehrere Jahre. Je größer das Stadion und je besser das Flutlicht, desto mehr ist der Name wert.</p></div></div><div style="margin-top:14px">${s.stad?'':offers(s.so||[],'s')}</div>`;
 else if(t==='a')body=`<div class="grid g2" style="align-items:start">${tafCard}<div class="card"><h3>Hinweis</h3><p class="small" style="margin:0">Die Werbung läuft bei jedem Heimspiel auf der Anzeigetafel. Je größer die Tafel, desto mehr zahlt ein Sponsor – ausbauen kannst du sie im Stadion. Jetzt: ${tl.n}, ${tl.m} m².</p><button class="btn sm" data-a="nav" data-v="stadion" style="margin-top:8px">Zum Stadion</button></div></div><div style="margin-top:14px">${s.taf?'':offers(s.ao,'a')}</div>`;
 else body=`${banCard}<div style="margin-top:14px">${s.ban.includes(null)?offers(s.bo,'b'):'<div class="card mu">Alle Bandenflächen sind belegt. Ein größeres Stadion bringt mehr Werbefläche.</div>'}</div>`;
 return `<h2>Sponsoren <span class="small mu">${fmtM(sum)} pro Saison</span></h2>${subnav(tabs,t,'spt')}<div style="margin-top:14px">${body}</div>`;
};
Object.assign(ACT,{spt:v=>{UI.spt=v;renderAll()}});
// ---------- Vereinsgelände ----------
function siteSVG(){
 const cl=UC();const tc=G.fac.tc,yc=G.fac.yc;const busy=a=>G.facB[a]?'<g stroke="#e0a100" stroke-width="3"><line x1="-6" y1="0" x2="-6" y2="-80"/><line x1="-16" y1="-80" x2="44" y2="-80"/><line x1="34" y1="-80" x2="34" y2="-56"/></g><rect x="-8" y="-4" width="64" height="8" fill="url(#hz)"/>':'';
 let pitches='';for(let i=0;i<=tc.pitch;i++){const x=20+(i%3)*92,y=18+Math.floor(i/3)*62;pitches+=`<g transform="translate(${x} ${y})"><rect width="84" height="54" rx="3" fill="${i===1?'#2f7d3a':'#3f9a47'}" stroke="#fff" stroke-width="1.5"/><line x1="42" y1="0" x2="42" y2="54" stroke="#fff" stroke-width="1.2"/><circle cx="42" cy="27" r="8" fill="none" stroke="#fff" stroke-width="1.2"/></g>`}
 const hall=tc.hall?`<g transform="translate(300 112)"><rect x="0" y="-${20+tc.hall*6}" width="${44+tc.hall*7}" height="${20+tc.hall*6}" rx="14" fill="#cfd8e3" stroke="#1b2430" stroke-width="2"/><text x="4" y="12" font-size="10" font-weight="700" fill="#1b2430">Halle · ${tc.hall}</text></g>`:'';
 const shopW=50+facL('shop','shop')*16,offH=30+facL('office','office')*16,campN=1+yc.int;
 let camp='';for(let i=0;i<campN;i++)camp+=`<rect x="${i*26}" y="${-20-(i%2)*10}" width="22" height="${20+(i%2)*10}" fill="#f4efe6" stroke="#8a7f6a"/><rect x="${i*26+6}" y="${-14-(i%2)*10}" width="10" height="6" fill="#9cc3e6"/>`;
 let win='';for(let r=0;r<Math.floor(offH/14);r++)for(let c=0;c<3;c++)win+=`<rect x="${6+c*14}" y="${-offH+6+r*14}" width="8" height="8" fill="#bfe0ff"/>`;
 const sk=clamp(cl.cap/81000,.15,1);
 return `<svg viewBox="0 0 640 250" class="site" role="img" aria-label="Lageplan des Vereinsgeländes"><defs><pattern id="hz" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="10" fill="#f2c200"/><rect x="5" width="5" height="10" fill="#222"/></pattern></defs>
 <rect width="640" height="250" fill="#a9d49c"/><path d="M0 214 H640 V250 H0Z" fill="#c9c3b5"/><path d="M0 228 H640" stroke="#fff" stroke-dasharray="14 10" stroke-width="2"/>
 <g>${pitches}</g><text x="20" y="${tc.pitch>2?160:98}" font-size="12" font-weight="700" fill="#1b2430">Trainingscampus</text><g transform="translate(250 60)">${busy('tc')}</g>${hall}
 <g transform="translate(500 62)">${busy('stadion')}<ellipse rx="${70+sk*35}" ry="${34+sk*16}" fill="#59616d" stroke="#1b2430" stroke-width="2"/><ellipse rx="${46+sk*20}" ry="${20+sk*8}" fill="#3f9a47" stroke="#fff"/><ellipse rx="${70+sk*35}" ry="${34+sk*16}" fill="none" stroke="${cl.col[0]}" stroke-width="5" stroke-dasharray="6 5"/><text y="${52+sk*16}" text-anchor="middle" font-size="12" font-weight="700" fill="#1b2430">${esc(stadName())} · ${cl.cap.toLocaleString('de-DE')}</text></g>
 <g transform="translate(20 210) scale(1.2)">${busy('yc')}${camp}<text x="0" y="13" font-size="10" font-weight="700" fill="#1b2430">Jugendcampus</text></g>
 <g transform="translate(250 210) scale(1.25)">${busy('shop')}<rect x="0" y="-40" width="${shopW}" height="40" fill="${cl.col[0]}" stroke="#1b2430" stroke-width="2"/><rect x="6" y="-26" width="${shopW-12}" height="14" fill="#fff" opacity=".9"/><text x="${shopW/2}" y="-16" text-anchor="middle" font-size="10" font-weight="800" fill="#1b2430">FANSHOP</text><text x="0" y="13" font-size="10" font-weight="700" fill="#1b2430">Fanshop · ${facL('shop','shop')}</text></g>
 <g transform="translate(545 210) scale(1.25)">${busy('office')}<rect x="0" y="${-offH}" width="50" height="${offH}" fill="#d9dee5" stroke="#1b2430" stroke-width="2"/>${win}<text x="50" y="13" text-anchor="end" font-size="10" font-weight="700" fill="#1b2430">Geschäftsstelle · ${facL('office','office')}</text></g></svg>`;
}
function facCards(a){const b=G.facB[a];const items=FACA[a].items;
 return `${b?`<div class="card" style="margin-bottom:14px"><b>Baustelle:</b> ${items[b.k].n} auf Stufe ${facL(a,b.k)+1} – noch ${b.w} ${b.w===1?'Woche':'Wochen'}.</div>`:''}
 <div class="grid g2">${Object.entries(items).map(([k,o])=>{const l=facL(a,k);return `<div class="card"><h3>${o.n} <span class="pips">${[...Array(o.max)].map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span></h3><p class="small mu" style="margin:0 0 6px">${o.d}</p>
  ${o.lv?`<p class="small" style="margin:0 0 10px">${o.lv.map((t,i)=>`<span class="tag ${i<l?'g':''}" style="margin:2px">${t}</span>`).join('')}</p>`:''}
  ${l>=o.max?'<span class="tag g">Höchste Stufe erreicht</span>':`<button class="btn ${b?'':'red'}" data-a="fac" data-v="${a}:${k}" ${b?'disabled':''}>${l===0?'Bauen':'Ausbauen auf Stufe '+(l+1)} · ${fmtM(facCost(a,k))} · ${facWeeks(a,k)} Wochen</button>`}</div>`}).join('')}</div>`}
function shopHTML(){const arts=shopArticles();const lvl=facL('shop','shop');
 return `<div class="card" style="margin-top:14px"><h3>Sortiment & Preise <span class="small mu">${arts.length} von ${ARTICLES.length} Artikeln · letzte Woche ${fmtM(G.shop.lastRev||0)} Umsatz, ${fmtM(G.shop.lastProfit||0)} Gewinn</span></h3>
 <div class="scroll"><table><thead><tr><th>Artikel</th><th class="num">Einkauf</th><th>Verkaufspreis</th><th class="num">Prognose/Woche</th><th class="num">Letzte Woche</th></tr></thead><tbody>
 ${arts.map(a=>{const[k,n,c,ref]=a;const pr=G.shop.pr[k]||ref;const u=shopUnits(a,pr,false);const l=G.shop.last[k];return `<tr><td><b>${n}</b> <span class="small mu">üblich ${ref} €</span></td><td class="num">${c} €</td><td><input type="number" min="1" max="${ref*4}" value="${pr}" data-ch="shopPr" data-k="${k}" style="width:90px"> €</td><td class="num">${fmtN(u)} Stk. · ${fmtM(u*(pr-c))}</td><td class="num">${l?fmtN(l[0])+' Stk. · '+fmtM(l[1]):'–'}</td></tr>`}).join('')}</tbody></table></div>
 <p class="small mu" style="margin:8px 0 0">An Heimspieltagen wird deutlich mehr verkauft. Zu hohe Preise vertreiben die Kundschaft. ${lvl<5?'Mit der nächsten Ausbaustufe kommen zwei neue Artikel dazu: '+ARTICLES.slice(arts.length,arts.length+2).map(a=>a[1]).join(', ')+'.':''}</p></div>`}
SCR.gelaende=()=>{
 const t=UI.gt||'tc';const tabs=[['tc','Trainingscampus'],['office','Geschäftsstelle'],['shop','Fanshop'],['yc','Jugendcampus'],['stadion','Stadion']];
 let body='';
 if(t==='stadion')body=SCR.stadion().replace('<h2>Stadion</h2>','');
 else body=facCards(t)+(t==='shop'?shopHTML():'')+(t==='office'?'<p class="small mu" style="margin-top:10px">Die Geschäftsstelle wird in einer späteren Version um weitere Funktionen erweitert.</p>':'');
 return `<h2>Vereinsgelände</h2>${subnav(tabs,t,'gt')}<div class="card" style="padding:0;overflow:hidden;margin:14px 0;position:relative">${FAC_IMG[t]?`<img src="${FAC_IMG[t]}" alt="${tabs.find(x=>x[0]===t)[1]}" style="display:block;width:100%;height:clamp(170px,24vw,280px);object-fit:cover;object-position:center 45%"><div style="position:absolute;top:14px;left:18px;font-size:24px;font-weight:800;color:#fff;letter-spacing:.5px;text-shadow:0 2px 10px rgba(0,0,0,.65),0 1px 2px rgba(0,0,0,.8)">${tabs.find(x=>x[0]===t)[1]}</div>`:siteSVG()}</div>${body}
 <p class="small mu">Jede Ausbaustufe erhöht die laufenden Unterhaltskosten. Pro Bereich kann immer nur eine Baustelle gleichzeitig laufen.</p>`;
};
// ---------- Pokale ----------
SCR.pokale=()=>{const pk=UI.pk||'land';const co=COUNTRIES[UL().ci];
 const tabs=[['land',co.cup],['cl','Champions League'],['el','Europa League'],['ecl','Conference League']];
 let body;if(pk==='land')body=SCR.pokal();else{UI.euk=pk;body=SCR.euro()}
 return `<h2>Pokale</h2>${subnav(tabs,pk,'pk')}<div style="margin-top:14px">${body.replace(/<h2>[^<]*<\/h2>/,'')}<div style="margin-top:14px">${statsCard(pk==='land'?'P':pk)}</div></div>`};
// ---------- Ranglisten je Bewerb: Tore, Assists, Scorer ----------
const ST_T=[['g','Torschützen',1],['a','Assists',2],['s','Scorer',0]];
function statsCard(key,pool){const t=UI.stt&&UI.stt[key]||'g';const ix={g:1,a:2}[t];
 const v=p=>{const c=p.cs&&p.cs[key];if(!c)return 0;return t==='s'?c[1]+c[2]:c[ix]};
 const list=(pool||Object.values(G.P)).filter(p=>p&&p.cs&&p.cs[key]&&v(p)>0).sort((a,b)=>v(b)-v(a)||(b.cs[key][1]-a.cs[key][1])||(a.cs[key][0]-b.cs[key][0])).slice(0,20);
 return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Ranglisten</h3><span class="chips">${ST_T.map(([k,l])=>`<button class="btn sm ${t===k?'on':''}" data-a="stt" data-v="${key}:${k}">${l}</button>`).join('')}</span></div>
 <table style="margin-top:8px"><thead><tr><th class="num">#</th><th>Spieler</th><th>Verein</th><th class="num">Sp</th><th class="num">Tore</th><th class="num">Assists</th><th class="num">${t==='s'?'Scorer':''}</th></tr></thead><tbody>${list.map((p,i)=>{const c=p.cs[key];return `<tr class="click ${p.cl===G.uc&&!G.jl?'me':''}" data-a="player" data-v="${p.id}"><td class="num">${i+1}</td><td>${posTag(p.p)} ${esc(pname(p))}</td><td class="small">${p.cl>=0&&C(p.cl)?`<span class="row" style="gap:5px;flex-wrap:nowrap">${badge(C(p.cl),16)}${esc(C(p.cl).name)}</span>`:'<span class="mu">vereinslos</span>'}</td><td class="num">${c[0]}</td><td class="num">${t==='g'?'<b>'+c[1]+'</b>':c[1]}</td><td class="num">${t==='a'?'<b>'+c[2]+'</b>':c[2]}</td><td class="num">${t==='s'?'<b>'+(c[1]+c[2])+'</b>':''}</td></tr>`}).join('')||'<tr><td colspan="7" class="mu">Noch keine Einträge in diesem Bewerb.</td></tr>'}</tbody></table></div>`}
Object.assign(ACT,{stt:v=>{const[k,t]=v.split(':');UI.stt=UI.stt||{};UI.stt[k]=t;renderAll()}});
// ---------- Nationalteams ----------
function ntRow(id,extra){const t=C(id);return `<span class="row" style="gap:6px;flex-wrap:nowrap">${badge(t,16)}<span>${esc(t.name)}</span>${extra||''}</span>`}
function ntTableHTML(g,mark){const tb=table(g);return `<table><thead><tr><th>#</th><th>Team</th><th class="num">Sp</th><th class="num">Tore</th><th class="num">Pkt</th></tr></thead><tbody>${tb.map((id,i)=>{const x=g.tbl[id];return `<tr class="${C(id).code===UC().c?'me':''} ${mark?mark(i,id):''}"><td class="num">${i+1}</td><td>${ntRow(id)}</td><td class="num">${x[0]}</td><td class="num">${x[4]}:${x[5]}</td><td class="num"><b>${x[6]}</b></td></tr>`}).join('')}</tbody></table>`}
function ntTieHTML(t){const a=t.a,b=t.b;const s=t.s?`${t.s[0]}:${t.s[1]}${t.s[2]?' <span class="small mu">i.E.</span>':''}`:'–';return `<tr><td style="text-align:right">${t.w===a?'<b>':''}${esc(C(a).name)}${t.w===a?'</b>':''}</td><td class="num" style="text-align:center">${s}</td><td>${t.w===b?'<b>':''}${esc(C(b).name)}${t.w===b?'</b>':''}</td></tr>`}
function ntTournHTML(T){if(!T)return '<div class="card mu">Diese Endrunde steht noch nicht an.</div>';
 const L='ABCDEFGHIJKL';return `${T.win!=null?`<div class="card" style="margin-bottom:14px"><span class="tag g">${T.k==='wm'?'Weltmeister':'Europameister'}: ${esc(C(T.win).name)}</span></div>`:''}
 <div class="grid g3">${T.groups.map((g,i)=>`<div class="card scroll"><h3>Gruppe ${L[i]}</h3>${ntTableHTML(g,(p)=>p<2?'up':'')}</div>`).join('')}</div>
 ${T.ko.length?`<div class="card" style="margin-top:14px"><h3>Turnierbaum</h3>${ntBracket(T)}</div>`:''}`}
function ntQualiHTML(c,kind){if(!c)return '<div class="card mu">Diese Qualifikation hat noch nicht begonnen.</div>';const L='ABCDEFGHIJKL';
 const info=kind==='emq'?`<b>Modus:</b> 54 Teams in 12 Gruppen (6 × 4, 6 × 5), Hin- und Rückspiel, März bis November. Die 12 Gruppensieger und die 8 besten Gruppenzweiten (in Fünfergruppen ohne Spiele gegen den Letzten) sind direkt dabei.${c.special?' Zwei Plätze sind für die bestplatzierten Gastgeber (England, Irland, Schottland, Wales) reserviert, falls sie sich nicht direkt qualifizieren.':' Die Gastgeber sind gesetzt.'} Die übrigen Plätze werden im März in Play-offs vergeben.`
  :`<b>Modus:</b> Europa in 12 Gruppen mit Hin- und Rückspiel; die Gruppensieger fahren direkt zur WM, die übrigen europäischen Plätze werden in Play-offs ausgespielt. Südamerika spielt eine Liga jeder gegen jeden. Afrika, Asien, Nord-/Mittelamerika und Ozeanien werden im Hintergrund entschieden. Sechs Teams aus fünf Verbänden spielen in interkontinentalen Play-offs um die letzten zwei Plätze. Gastgeber sind gesetzt.`;
 const mark=(i,id)=>i===0?'up':'';
 let po='';if(c.po){if(c.po.two)po=`<div class="card"><h3>Play-offs (Hin- und Rückspiel)</h3><table><tbody>${c.po.ties.map(t=>ntTieHTML({a:t.h,b:t.a,s:t.s,w:t.w})).join('')}</tbody></table></div>`;
  else if(c.po.paths)po=c.po.paths.map((p,i)=>`<div class="card"><h3>Play-off-Weg ${i+1}</h3><table><tbody>${p.sf?p.sf.map(ntTieHTML).join('')+ntTieHTML(p.f):p.t.map(id=>`<tr><td>${esc(C(id).name)}</td></tr>`).join('')}</tbody></table></div>`).join('');
  if(c.po.icpRes)po+=`<div class="card"><h3>Interkontinentale Play-offs</h3><table><tbody>${c.po.icpRes.map(ntTieHTML).join('')}</tbody></table></div>`}
 return `<div class="card" style="margin-bottom:14px"><p class="small" style="margin:0">${info}</p>${c.q?`<p class="small" style="margin:8px 0 0"><b>Qualifiziert (${c.q.length}):</b> ${c.q.map(id=>esc(C(id).name)).join(', ')}</p>`:''}</div>
 ${po?`<div class="grid g3" style="margin-bottom:14px">${po}</div>`:''}
 <div class="grid g3">${c.groups.map((g,i)=>`<div class="card scroll"><h3>Gruppe ${L[i]}</h3>${ntTableHTML(g,mark)}</div>`).join('')}${c.sa?`<div class="card scroll"><h3>Südamerika</h3>${ntTableHTML(c.sa,(i)=>i<3?'up':'')}</div>`:''}</div>`}
function ntTeamsHTML(){const conf=UI.ntc||'UEFA';const list=ntConf(conf).sort((a,b)=>b.ts-a.ts);const mine=new Set(UC().sq);
 return `${subnav(['UEFA','CONMEBOL','CAF','AFC','CONCACAF','OFC'].map(c=>[c,c]),conf,'ntc')}<div class="grid g2" style="margin-top:14px"><div class="card scroll"><h3>Stärke</h3><table><tbody>${list.map((t,i)=>{const n=t.sq.filter(id=>mine.has(id)).length;return `<tr class="click ${t.code===UC().c?'me':''}" data-a="ntsq" data-v="${t.code}"><td class="num">${i+1}</td><td>${ntRow(t.id)}</td><td>${sbar(t.ts)}</td><td class="small">${n?'<span class="tag y">'+n+' von uns</span>':''}</td></tr>`}).join('')}</tbody></table></div>
 <div class="card"><h3>Titel</h3>${G.int.hist.map(h=>`<div style="padding:4px 0"><b>${esc(h.t)}</b>: ${esc(C(h.w).name)} <span class="small mu">(Finale gegen ${esc(C(h.f).name)}, ${esc(h.s)})</span></div>`).join('')}
 <h3 style="margin-top:14px">Abstellungen aus deinem Kader</h3>${ntCalled().map(p=>`<div>${posTag(p.p)} ${esc(pname(p))} <span class="small mu">${esc(G.NTA.find(t=>t.sq.includes(p.id)).name)}</span></div>`).join('')||'<p class="small mu">Aktuell niemand nominiert.</p>'}</div></div>`}
SCR.nat=()=>{const t=UI.ntab||'teams';const c=G.int.comp;
 const emy=c.emq?c.emq.y:'',wmy=c.wmq?c.wmq.y:'';
 const tabs=[['teams','Übersicht'],['nl','Nations League'],['emq','EM '+(emy||'')+' Quali'],['em','EM '+((c.em&&c.em.y)||emy||'')],['wmq','WM '+(wmy||'')+' Quali'],['wm','WM '+((c.wm&&c.wm.y)||wmy||'')]];
 const body=t==='teams'?ntTeamsHTML():t==='nl'?nlHTML():t==='emq'?ntQualiHTML(c.emq,'emq'):t==='wmq'?ntQualiHTML(c.wmq,'wmq'):t==='em'?ntTournHTML(c.em):ntTournHTML(c.wm);
 return `<h2>Nationalteams</h2>${subnav(tabs,t,'ntab')}<div style="margin-top:14px">${body}</div>`};
function nlHTML(){const nl=G.int.comp.nl;
 if(!nl)return '<div class="card"><p style="margin:0">Die Nations League 2026/27 beginnt in der Länderspielpause im September. Die Gruppen stehen schon fest (Auslosung vom 12. Februar 2026).</p></div>'+nlPreview();
 const L=UI.nll&&nl.groups[UI.nll]?UI.nll:'A';const lg=Object.keys(nl.groups);
 const mark=(gr,id)=>{const n=gr.ids.length;const p=table(gr).indexOf(id);if(L==='A')return p<2?'up':p===n-1&&!nl.old?'dn':'';if(L==='D')return 'up';return p===0?'up':p===n-1&&L!=='C'?'dn':'';};
 const tie=t=>`<tr><td style="text-align:right">${t.w===t.h?'<b>':''}${esc(C(t.h).name)}${t.w===t.h?'</b>':''}</td><td class="num" style="text-align:center">${t.s?t.s[0]+':'+t.s[1]+' · '+t.s2[1]+':'+t.s2[0]+(t.s2[2]?' <span class="small mu">i.E.</span>':''):'–'}</td><td>${t.w===t.a?'<b>':''}${esc(C(t.a).name)}${t.w===t.a?'</b>':''}</td></tr>`;
 const info=nl.old?'<b>Modus 2026/27:</b> Ligen A, B und C mit je vier Vierergruppen, Liga D mit zwei Dreiergruppen, Hin- und Rückspiel (6 Spieltage, September bis November). Gruppensieger und -zweite der Liga A spielen im März das Viertelfinale (Hin- und Rückspiel), im Juni folgt das Final Four. Weil ab 2028/29 nur noch drei Ligen zu je 18 Teams spielen, gibt es diesmal Sonderregeln: Die zwei besten Dritten der Liga A bleiben oben, die anderen Dritten und die zwei besten Vierten spielen gegen die Zweiten der Liga B um die Liga A. Die Gruppensieger aus B und C steigen auf, die Vierten aus B spielen gegen die Zweiten aus C, und alle Teams der Liga D steigen in Liga C auf.'
  :'<b>Modus ab 2028/29:</b> drei Ligen zu je 18 Teams in drei Sechsergruppen. Jedes Team spielt sechsmal: gegen den Partner aus dem eigenen Lostopf mit Hin- und Rückspiel, gegen die vier übrigen Gegner je einmal. Viertelfinale im März, Final Four im Juni. <span class="mu">Wie genau Viertelfinalisten und Auf- und Absteiger in diesem neuen Format bestimmt werden, hat die UEFA noch nicht im Detail veröffentlicht. Im Spiel: Gruppenerste und -zweite der Liga A plus die zwei besten Dritten im Viertelfinale; Gruppensieger steigen auf, Gruppenletzte ab, Fünfte spielen gegen die Zweiten der Liga darunter.</span>';
 const groups=nl.groups[L].map((g,i)=>`<div class="card scroll"><h3>Gruppe ${L}${i+1}</h3>${ntTableHTML(g,(p,id)=>mark(g,id))}</div>`).join('');
 const ko=nl.ko?`<div class="card"><h3>Viertelfinale (März)</h3><table><tbody>${nl.ko.qf.map(tie).join('')}</tbody></table></div>`:'';
 const F=nl.fin;const one=t=>t?ntTieHTML(t):'';
 const fin=F?`<div class="card"><h3>Final Four (Juni)</h3><table><tbody>${F.sf.map(one).join('')}</tbody></table>${F.p3&&F.p3.w!=null?`<div class="small mu" style="margin-top:6px">Spiel um Platz 3</div><table><tbody>${one(F.p3)}</tbody></table>`:''}${F.f&&F.f.w!=null?`<div class="small mu" style="margin-top:6px">Finale</div><table><tbody>${one(F.f)}</tbody></table>`:''}</div>`:'';
 const po=nl.po&&nl.po.length?`<div class="card"><h3>Auf- und Abstiegs-Play-offs (März)</h3><table><tbody>${nl.po.map(p=>`<tr><td class="small mu">${p.k}</td>${tie(p).slice(4)}`).join('')}</tbody></table></div>`:'';
 return `<div class="card" style="margin-bottom:14px"><p class="small" style="margin:0">${info}</p>${nl.win!=null?`<p style="margin:8px 0 0"><span class="tag g">Sieger: ${esc(C(nl.win).name)}</span></p>`:''}</div>
 <div class="row" style="margin-bottom:12px">${subnav(lg.map(k=>[k,'Liga '+k]),L,'nll')}<span class="small mu">${nl.t} · ${nl.md}/6 Spieltage</span></div>
 <div class="grid g2">${groups}</div><div class="grid g2" style="margin-top:14px">${ko}${fin}${po}</div>`}
function nlPreview(){return `<div class="grid g2" style="margin-top:14px">${Object.entries(NL26).map(([L,gs])=>`<div class="card"><h3>Liga ${L}</h3>${gs.map((g,i)=>`<p class="small" style="margin:4px 0"><b>${L}${i+1}:</b> ${g.map(c=>esc(C(G.ntx[c]).name)).join(', ')}</p>`).join('')}</div>`).join('')}</div>`}
Object.assign(ACT,{nll:v=>{UI.nll=v;renderAll()}});
function ntSquadModal(code){const t=NTN(code);const ps=t.sq.map(P).sort((a,b)=>POSORD[a.p]-POSORD[b.p]||b.s-a.s);
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(t.name)}</h2><button class="btn sm" data-a="close">✕</button></div><p class="mu">${t.conf} · Teamstärke ${Math.round(t.ts)}</p>
 <div class="scroll"><table><tbody>${ps.map(p=>`<tr class="${p.cl===G.uc&&!G.jl?'me':''}"><td>${posTag(p.p)}</td><td>${esc(pname(p))}</td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td class="small mu">${p.cl>=0?esc(C(p.cl).name):'ohne Verein im Spiel'}</td></tr>`).join('')}</tbody></table></div>`,true)}
// ---------- Wochenbericht für Vorbereitung / Länderspiele ----------
function intWeekHTML(st,rep){let h='';
 if(st.k==='V'||st.k==='W')h+=`<h3>${st.k==='V'?'Sommervorbereitung':'Wintervorbereitung'} – Woche ${st.w+1}/${st.k==='V'?6:8}</h3><p class="small mu" style="margin:0 0 8px">Intensives Training: Die Spieler entwickeln sich in der Vorbereitung schneller.</p>`+(rep.fr?(rep.frs||[rep.fr]).map(f=>`<p>Testspiel: <b>${esc(C(f[0]).name)} ${f[2]}:${f[3]} ${esc(C(f[1]).name)}</b></p>`).join(''):'<p class="small mu">Kein Testspiel diese Woche.</p>');
 if(rep.yt){const T=(G.ytr||[]).find(x=>x.id===rep.yt);if(T){const f=T.fin;h+=`<div class="card" style="margin:10px 0"><h3 style="margin:0 0 6px">${YT_K[T.kind].ico} ${YT_K[T.kind].n} ${T.ag} beendet</h3><p style="margin:0 0 8px">Finale: <b>${esc(C(f.h).name)} – ${esc(C(f.a).name)}</b></p><div class="row"><button class="btn red" data-a="ytLive" data-v="${T.id}">▶ Finale live ansehen</button><button class="btn" data-a="ytPage" data-v="${T.id}">Zur Turnierseite</button></div></div>`}}
 if(rep.nt){const code=UC().c;const mine=(rep.wl||[]).filter(m=>[m[0],m[1]].some(id=>id>=1e5&&C(id).code===code));
  h+=`<h3 style="margin-top:10px">${esc(rep.nt.lbl)}</h3>`+(mine.length?`<table><tbody>${mine.map(m=>`<tr class="me"><td style="text-align:right">${esc(C(m[0]).name)}</td><td class="num" style="text-align:center"><b>${m[2]}:${m[3]}</b>${m[4]?' i.E.':''}</td><td>${esc(C(m[1]).name)}</td></tr>`).join('')}</tbody></table>`:'')+
  `<p class="small">${rep.nt.called.length?'Abgestellt: '+rep.nt.called.map(id=>esc(pname(P(id)))).join(', '):'Keine Spieler aus deinem Kader abgestellt.'}</p>`}
 return h}
Object.assign(ACT,{gt:v=>{UI.gt=v;renderAll()},pk:v=>{UI.pk=v;UI.eurd=null;renderAll()},ntab:v=>{UI.ntab=v;renderAll()},ntc:v=>{UI.ntc=v;renderAll()},ntsq:v=>ntSquadModal(v),
 fac:v=>{const[a,k]=v.split(':');const m=startBuild(a,k);if(m)toast(m);else{save();toast('Die Bauarbeiten beginnen!')}renderAll()}});
CH.shopPr=(v,el)=>{const k=el.dataset.k;G.shop.pr[k]=clamp(Math.round(+v||1),1,1000);renderAll()};

Object.assign(ACT,{avs:v=>{G.avs=v;save();renderAll()}});
Object.assign(ACT,{mcAsk:()=>{toast(mcAsk());save();renderAll()},mcYes:()=>{closeModal();mcAccept();save();toast('Vertrag verlängert!');renderAll()},mcNo:()=>{G.mc.off=null;G.mc.ask=G.y;save();renderAll()}});
function contractModal(id,r){const p=P(id);if(!p)return;const dem=extDemand(p);const proms=Object.entries(PROMS).filter(([k,v])=>v[3](p));
 const done=r&&r.end;
 modal2(`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap">${posTag(p.p)}${faceSVG(p,40)}<h2 style="margin:0">Vertrag: ${esc(pname(p))}</h2></div><button class="btn sm" data-a="ctClose" aria-label="Schließen">✕</button></div>
 <p class="mu" style="margin:6px 0 10px">${p.a} Jahre · Stärke ${Math.round(p.s)} · Moral ${Math.round(p.mo)} · bisher ${fmtM(p.w)}/Jahr bis ${p.c}${p.prom?' · Versprechen: '+PROMS[p.prom.k][0]:''}</p>
 ${r&&r.msg?`<div class="card" style="border-color:${r.ok?'var(--ok)':'var(--led)'};margin-bottom:10px">${esc(r.msg)}</div>`:''}
 ${done?`<div class="row" style="justify-content:flex-end"><button class="btn red" data-a="ctOk">OK</button></div>`:`
 <div class="cgrid"><div class="card"><h3 style="margin:0 0 8px">Grundvertrag</h3>
  <div class="cfrow"><span>Jahresgehalt</span>${mIn('ct_w',dem,150)}</div>
  <div class="cfrow"><span>Verlängern um</span><select id="ct_y">${[1,2,3,4,5].map(y=>`<option value="${y}" ${y===(p.a>=31?1:p.a<=24?4:2)?'selected':''}>${y} Jahr${y>1?'e':''} (bis ${Math.max(p.c,G.y)+y})</option>`).join('')}</select></div>
  <div class="cfrow"><span>Versprechen</span><select id="ct_p"><option value="">keines</option>${proms.map(([k,v])=>`<option value="${k}" ${p.prom&&p.prom.k===k?'selected':''}>${v[0]}</option>`).join('')}</select></div>
  <p class="small mu" style="margin:6px 0 0">Ein Versprechen senkt die Forderung, muss aber gehalten werden.</p></div>
  <div class="card">${cpBox('ct',p,'ext')}</div></div>
 ${boForm(p,'ct')}
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-a="ctClose">Abbrechen</button><button class="btn red" data-a="ctGo" data-v="${p.id}">Vertrag anbieten</button></div>`}`);if(!done)cpUpdate('ct')}
Object.assign(ACT,{ctOpen:v=>contractModal(+v),ctClose:()=>closeModal2(),ctOk:()=>{closeModal2();closeModal();renderAll()},
 ctGo:v=>{const p=P(+v);const bo={};for(const[k]of BONI){const el=$('#ct_'+k);if(el)bo[k]=num(el)}const r=tryExtend(p,num('#ct_w'),+$('#ct_y').value,bo,$('#ct_p').value);save();contractModal(p.id,r)}});
// ---------- Spielstände: 5 Speicherplätze (Speichern, Laden, Löschen) ----------
const SLOTS=5;
const slotKey=n=>'slot'+n,slotMetaKey=n=>'meta'+n,slotLS=n=>'flutlicht_slot'+n+'_v1',slotLSM=n=>'flutlicht_meta'+n+'_v1';
function slotMeta(label){const cl=UC(),L=UL();return{label:(label||'').trim().slice(0,40),mgr:G.mgr,club:cl.name,col:cl.col,lg:lgName(L),season:seasonLbl(G.y),week:G.step>=G.sched.length?'Saisonende':stepLbl(G.step),date:fmtDay(todayT()),money:cl.money,pos:table(L).indexOf(G.uc)+1,at:Date.now()}}
async function slotsRead(){if(SRV.on){try{const j=await srvApi('/api/slots');const out=new Array(SLOTS).fill(null);UI.srvAuto=null;for(const x of j.slots){if(x.n===0)UI.srvAuto=x;else if(x.n<=SLOTS)out[x.n-1]={...x.meta,at:x.updated}}return out}catch(e){return new Array(SLOTS).fill(null)}}const out=[];try{const v=await IDB.tx('readonly',st=>{const r=[];for(let n=1;n<=SLOTS;n++)r.push(st.get(slotMetaKey(n)));return{get result(){return r.map(q=>q.result)}}});for(const m of v)out.push(m?JSON.parse(m):null)}catch(e){for(let n=1;n<=SLOTS;n++){let m=null;try{m=JSON.parse(localStorage.getItem(slotLSM(n))||'null')}catch(_){}out.push(m)}}return out}
async function slotWrite(n,label){const s=JSON.stringify({G,NEXTP});if(SRV.on){try{await srvPut(n,s,slotMeta(label));return true}catch(e){toast(e.message);return false}}const m=JSON.stringify(slotMeta(label));
 try{await IDB.tx('readwrite',st=>{st.put(s,slotKey(n));return st.put(m,slotMetaKey(n))});return true}catch(e){try{localStorage.setItem(slotLS(n),s);localStorage.setItem(slotLSM(n),m);return true}catch(_){return false}}}
async function slotReadData(n){if(SRV.on){const j=await srvApi('/api/slots/'+n);return await ungz64(j.data)}try{const v=await IDB.tx('readonly',st=>st.get(slotKey(n)));if(v)return v}catch(e){}try{return localStorage.getItem(slotLS(n))}catch(e){return null}}
async function slotDelete(n){if(SRV.on){try{await srvApi('/api/slots/'+n,{method:'DELETE'})}catch(e){toast(e.message)}return}try{await IDB.tx('readwrite',st=>{st.delete(slotKey(n));return st.delete(slotMetaKey(n))})}catch(e){}try{localStorage.removeItem(slotLS(n));localStorage.removeItem(slotLSM(n))}catch(e){}}
async function slotsModal(){UI.svm=await slotsRead();slotsRender()}
function slotsRender(){const ms=UI.svm||[];const inGame=!!(G&&G.uc!=null);const cf=UI.svc||'';
 const ago=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const rows=ms.map((m,i)=>{const n=i+1;
  if(!m)return `<div class="svrow empty"><div class="svn">${n}</div><div class="svi"><b class="mu">Leerer Speicherplatz</b>${inGame?`<input type="text" id="svl${n}" maxlength="40" placeholder="Name (optional), z. B. Vor dem Derby" style="width:100%;margin-top:6px">`:''}</div><div class="svb">${inGame?`<button class="btn red sm" data-a="svSave" data-v="${n}">Hier speichern</button>`:''}</div></div>`;
  const fake={name:m.club,col:m.col||['#888','#fff']};
  return `<div class="svrow"><div class="svn">${n}</div><div class="svi"><div class="row" style="gap:8px;flex-wrap:nowrap">${badge(fake,30)}<div style="min-width:0"><b>${esc(m.label||m.club)}</b><div class="small mu">${m.label?esc(m.club)+' · ':''}${esc(m.lg)} · Saison ${esc(m.season)}</div></div></div>
   <div class="small" style="margin-top:4px">${esc(m.week)} · ${esc(m.date)}${m.pos?' · Platz '+m.pos:''} · Kontostand ${fmtM(m.money)}</div><div class="small mu">Manager ${esc(m.mgr||'')} · gespeichert am ${ago(m.at)}</div>
   ${inGame&&cf==='s'+n?`<input type="text" id="svl${n}" maxlength="40" value="${esc(m.label||'')}" placeholder="Name (optional)" style="width:100%;margin-top:6px">`:''}</div>
   <div class="svb">${inGame?`<button class="btn sm ${cf==='s'+n?'red':''}" data-a="svSave" data-v="${n}">${cf==='s'+n?'Überschreiben bestätigen':'Überschreiben'}</button>`:''}
   <button class="btn sm ${cf==='l'+n?'red':'on'}" data-a="svLoad" data-v="${n}">${cf==='l'+n?'Wirklich laden?':'Laden'}</button>
   <button class="btn sm ${cf==='d'+n?'red':''}" data-a="svDel" data-v="${n}">${cf==='d'+n?'Wirklich löschen?':'Löschen'}</button></div></div>`}).join('');
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Spielstände</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="small mu" style="margin:4px 0 12px">Bis zu ${SLOTS} Spielstände ${SRV.on?'auf dem Server – auf jedem Gerät abrufbar, auf dem du dich anmeldest':'in diesem Browser'}. ${inGame?'Zusätzlich speichert das Spiel nach jeder Woche automatisch.':''}${inGame?' Beim Laden geht der Fortschritt seit dem letzten Speichern verloren.':''}</p>
 <div class="grid" style="gap:8px">${rows}</div>`,true)}
Object.assign(ACT,{
 slots:()=>{UI.svc='';slotsModal()},
 logout:async()=>{try{if(G&&G.uc!=null){save();await srvPut(0,JSON.stringify({G,NEXTP}),slotMeta('Automatisch'))}}catch(e){}try{await fetch('/api/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'})}catch(e){}location.href='/'},
 svSave:async v=>{const n=+v;const m=UI.svm&&UI.svm[n-1];const inp=$('#svl'+n);const label=inp?inp.value:(m&&m.label)||'';
  if(m&&UI.svc!=='s'+n){UI.svc='s'+n;return slotsRender()}UI.svc='';save();const ok=await slotWrite(n,label);toast(ok?'In Speicherplatz '+n+' gespeichert.':'Speichern nicht möglich (Browser-Speicher voll?).');slotsModal()},
 svLoad:async v=>{const n=+v;if(G&&G.uc!=null&&UI.svc!=='l'+n){UI.svc='l'+n;return slotsRender()}UI.svc='';
  try{const str=await slotReadData(n);if(!str)throw new Error('leer');loadStr(str);save();UI.hasSave=true;UI.scr='buero';UI.stw=null;UI.calm=null;$('#modal').innerHTML='';$('#modal2').innerHTML='';renderAll();toast('Spielstand '+n+' geladen.')}
  catch(e){toast(e.message==='alt'?'Dieser Spielstand stammt aus einer älteren Version.':'Spielstand konnte nicht geladen werden.')}},
 svDel:async v=>{const n=+v;if(UI.svc!=='d'+n){UI.svc='d'+n;return slotsRender()}UI.svc='';await slotDelete(n);toast('Speicherplatz '+n+' gelöscht.');UI.svAny=(await slotsRead()).some(Boolean);slotsModal()}});

Object.assign(CH,{scAmin:v=>{const f=UI.scf;f.amin=+v;if(f.age<f.amin)f.age=f.amin;renderAll()},scAmax:v=>{const f=UI.scf;f.age=+v;if(f.amin>f.age)f.amin=f.age;renderAll()}});
Object.assign(ACT,{trPre:v=>{G.tp=TR_PRESET[v][1].map(d=>d.slice());save();renderAll();toast('Vorlage „'+TR_PRESET[v][0]+'“ übernommen.')}});
Object.assign(CH,{tp:(v,el)=>{trInit();const[d,n]=el.dataset.k.split(':').map(Number);G.tp[d][n]=v;save();renderAll()}});
Object.assign(ACT,{pendX:v=>{const i=+v;if(UI.pendC!==i){UI.pendC=i;return renderAll()}UI.pendC=null;const o=G.pend[i];if(!o)return;const p=P(o.pid);p.mo=clamp(p.mo-(p.cl===G.uc?8:0),0,100);pendCancel(i,'Zurückgezogen: Der vereinbarte Wechsel von '+pname(p)+' findet nicht statt.');save();renderAll()}});
Object.assign(ACT,{spc:v=>{UI.spc=v;renderAll()},spcCopy:()=>{const c=UI.spc;if(!c||c==='L')return;const s=std();const PR=stdPr(c);for(const[k]of STD_CAT)PR[k]=s.pr[k];save();renderAll();toast('Preise der Meisterschaft übernommen.')}});
Object.assign(ACT,{stp:v=>{const i=v.lastIndexOf(':');const el=document.getElementById(v.slice(0,i));if(!el)return;const d=+v.slice(i+1),st=+el.dataset.st||1000,x=num(el);const n=Math.max(0,d>0?(Math.floor(x/st)+1)*st:(Math.ceil(x/st)-1)*st);el.value=fmtN(n);el.dispatchEvent(new Event('input',{bubbles:true}))}});
Object.assign(ACT,{scP:v=>{const p=P(+v);const r=scPlayer(+v);if(r){toast(r);return}save();toast('Ein Scout beobachtet jetzt '+pname(p)+'.');if(document.querySelector('#modal .scp'))playerModal(+v);renderAll()}});
// ---------- Verkaufsverhandlung ----------
function sellNegModal(i,msg){const o=G.offers[i];if(!o||o.loan)return closeModal();const p=P(o.pid),b=C(o.cid);UI.sln=i;const d=sclOdds(o.pid,o.cid);const c=o.cl||{};const pat=Math.max(0,4-(o.cnt||0));
 const st=stepFor(o.fee);
 const row=(lbl,hint,cur,inp)=>`<tr><td><b>${lbl}</b><div class="small mu">${hint}</div></td><td class="num">${cur}</td><td style="white-space:nowrap">${inp}</td></tr>`;
 modal(`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap">${posTag(p.p)}${faceSVG(p,40)}<h2 style="margin:0">Verkauf: <a href="#" class="plink" data-a="player" data-v="${p.id}">${esc(pname(p))}</a></h2></div><button class="btn sm" data-a="close" aria-label="Schließen">✕</button></div>
 <p class="mu" style="margin:6px 0 10px">${badge(b,18)} <b>${esc(b.name)}</b> möchte ihn kaufen · Geduld <span style="color:var(--acc);letter-spacing:2px">${'●'.repeat(pat)}</span><br><span class="small">${p.a} Jahre · Stärke ${Math.round(p.s)} · Marktwert ${fmtM(pval(p))} · Vertrag bis ${p.c}${p.tl&&p.tp?' · deine Forderung auf der Transferliste '+fmtM(p.tp):''}</span></p>
 ${msg?`<div class="card" style="margin-bottom:10px;font-style:italic">${esc(msg)}</div>`:''}
 <div class="scroll" style="max-height:440px"><table><thead><tr><th>Posten</th><th class="num">Angebot</th><th>Deine Forderung</th></tr></thead><tbody>
 ${row('Ablöse','sofort bei Wechsel',fmtM(o.fee),mIn('sl_fee',o.fee,140))}
 ${row('Erfolgsprämie','wenn '+esc(b.name)+' in den nächsten '+SCL_YRS+' Saisons Meister wird',c.me?fmtM(c.me):'–',mIn('sl_me',c.me||0,130,st))}
 ${row('Europapokal-Prämie','wenn '+esc(b.name)+' sich in den nächsten '+SCL_YRS+' Saisons für den Europapokal qualifiziert',c.eu?fmtM(c.eu):'–',mIn('sl_eu',c.eu||0,130,st))}
 ${row('Einsatzprämie','einmalig, sobald er für '+esc(b.name)+' so viele Pflichtspiele absolviert hat',c.ga?fmtM(c.ga)+' / '+c.gn+' Sp.':'–',mIn('sl_ga',c.ga||0,130,st)+` nach <select id="sl_gn">${[10,20,30,50,75,100].map(n=>`<option value="${n}" ${(c.gn||20)===n?'selected':''}>${n}</option>`).join('')}</select> Spielen`)}
 ${row('Torprämie','einmalig, sobald er für '+esc(b.name)+' so viele Pflichtspieltore erzielt hat (ca. '+String(d.gls).replace('.',',')+' pro Saison)',c.go?fmtM(c.go)+' / '+c.gz+' Tore':'–',mIn('sl_go',c.go||0,130,st)+` nach <select id="sl_gz">${[5,10,15,20,30,50].map(n=>`<option value="${n}" ${(c.gz||10)===n?'selected':''}>${n}</option>`).join('')}</select> Toren`)}
 ${row('Weiterverkaufsbeteiligung','Anteil an der Ablöse, wenn '+esc(b.name)+' ihn weiterverkauft',c.rs?c.rs+' %':'–',mIn('sl_rs',c.rs||0,70,5)+' %')}
 </tbody></table></div>
 <div class="row" style="margin-top:12px;justify-content:space-between"><span class="small mu">Einschätzung von ${esc(b.name)}: Meistertitel ${Math.round(d.me*100)} %, Europapokal ${Math.round(d.eu*100)} % (in ${SCL_YRS} Saisons), ca. ${d.gps} Pflichtspiele pro Saison. Prämien für unwahrscheinliche Erfolge kosten den Käufer wenig.</span>
 <span class="row"><button class="btn" data-a="sellNo">Ablehnen</button><button class="btn" data-a="sellGo">Forderung stellen</button><button class="btn on" data-a="sellAcc">Angebot annehmen</button></span></div>`,true)}
Object.assign(ACT,{sellNeg:v=>sellNegModal(+v),
 sellGo:()=>{const i=UI.sln;const c={me:num('#sl_me'),eu:num('#sl_eu'),ga:num('#sl_ga'),gn:+$('#sl_gn').value,go:num('#sl_go'),gz:+$('#sl_gz').value,rs:Math.min(50,num('#sl_rs'))};const r=sellNegotiate(i,num('#sl_fee'),c);save();if(r.gone){closeModal();toast(r.msg);renderAll();return}sellNegModal(i,r.msg);renderAll()},
 sellAcc:()=>{const i=UI.sln;closeModal();ACT.offerYes(String(i))},
 sellNo:()=>{const i=UI.sln;closeModal();ACT.offerNo(String(i))}});
// ---------- Jugendturniere: Planung, Turnierseite, Live-Finale ----------
function ytModal(t,msg){calInit();t=day0(t);const kind=ytKindOf(t);if(!kind)return toast('Kein Vorbereitungstag.');const K=YT_K[kind];
 let o=UI.yto;if(!o||o.t!==t){o=UI.yto={t,kind,ag:'U19',lvl:nlzR()>=55?'nat':'reg',days:K.days[0],inv:[],prize:15000,price:kind==='h'?6:4,sp:null,offers:null}}
 if(!o.offers||o.offL!==o.lvl){o.offers=ytSpOffers(kind,o.lvl);o.offL=o.lvl;o.sp=null}
 const pool=ytPool(o.lvl).slice(0,12);o.inv=o.inv.filter(id=>pool.some(c=>c.id===id));const tr=ytTrad(kind);
 const chip=(a,v,cur,l)=>`<button class="btn sm ${cur===v?'on':''}" data-a="${a}" data-v="${v}">${l}</button>`;
 modal(`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">${K.ico} ${K.n} planen</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">Beginn ${fmtWD(t)} · ${K.teams} Mannschaften · zwei Gruppen, Halbfinale, Spiel um Platz 3 und Finale${kind==='h'?' · '+(ytOwnHall()?'in der eigenen Halle':'in einer gemieteten Halle (5 Tsd. € pro Tag)'):''}${tr?` · <span class="tag g">Tradition: ${tr}. Auflage in Folge</span>`:''}</p>
 ${msg?`<div class="card" style="margin-bottom:10px;border-color:var(--led)">${esc(msg)}</div>`:''}
 <div class="cgrid"><div class="card"><h3 style="margin:0 0 8px">Rahmen</h3>
  <div class="cfrow"><span>Altersklasse</span><span class="chips">${chip('ytAg','U17',o.ag,'U17')}${chip('ytAg','U19',o.ag,'U19')}</span></div>
  <div class="cfrow"><span>Dauer</span><span class="chips">${K.days.map(d=>chip('ytDays',d,o.days,d+' '+(d>1?'Tage':'Tag'))).join('')}</span></div>
  <div class="cfrow"><span>Teilnehmerfeld</span><span class="chips">${Object.entries(YT_LV).map(([k,v])=>chip('ytLvl',k,o.lvl,v[0])).join('')}</span></div>
  <div class="cfrow"><span>Preisgeld (Sieger)</span>${mIn('yt_prize',o.prize,120,5000)}</div>
  <div class="cfrow"><span>Eintritt pro Person</span>${mIn('yt_price',o.price,70,1)}</div>
  <p class="small mu" style="margin:6px 0 0">Unsere ${o.ag}: Teamstärke <b>${Math.round(ycUserStr(o.ag))}</b> · ${ytOurs(o.ag).length} Spieler im Alter ${YT_AG[o.ag][0].join('–')}.</p></div>
  <div class="card"><h3 style="margin:0 0 8px">Turniersponsor</h3>${o.offers.map((s,i)=>`<label class="cfrow" style="cursor:pointer"><span><input type="radio" name="ytsp" data-ch="ytSp" value="${i}" ${o.sp===i?'checked':''}> ${esc(s.n)}-Cup</span><b>${fmtM(s.v)}</b></label>`).join('')}<label class="cfrow" style="cursor:pointer"><span><input type="radio" name="ytsp" data-ch="ytSp" value="-1" ${o.sp==null?'checked':''}> ohne Sponsor</span><b>–</b></label>
  <h3 style="margin:12px 0 6px">Kalkulation</h3><div id="ytsum" class="ytsum"></div></div></div>
 <div class="card"><h3 style="margin:0 0 4px">Wunschgäste <span class="small mu" style="font-family:inherit;text-transform:none;font-weight:400">– bis zu ${K.teams-1}; freie Plätze füllen wir automatisch auf</span></h3>
  <div class="ytinv">${pool.map(c=>{const on=o.inv.includes(c.id);const ch=Math.round(ytAccept(c.id,{kind,prize:num('#yt_prize')||o.prize})*100);return `<button class="ytg ${on?'on':''}" data-a="ytInv" data-v="${c.id}">${badge(c,22)}<span><b>${esc(c.name)}</b><span class="small mu">${esc(COUNTRIES.find(x=>x.c===c.c)?COUNTRIES.find(x=>x.c===c.c).n:'')} · Stärke ${Math.round(c.ts)} · Zusage ca. ${ch} %</span></span></button>`}).join('')}</div>
  <p class="small mu" style="margin:8px 0 0">Höheres Preisgeld, ein guter Ruf des Nachwuchszentrums (jetzt ${Math.round(nlzR())}) und Tradition machen Zusagen wahrscheinlicher. Große Klubs sagen öfter ab.</p></div>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-a="close">Abbrechen</button><button class="btn red" data-a="ytBook">Turnier eintragen und Einladungen verschicken</button></div>`,true);ytSumUpdate()}
function ytSumUpdate(){const el=document.getElementById('ytsum');if(!el||!UI.yto)return;const o=UI.yto;o.prize=num('#yt_prize');o.price=num('#yt_price');
 const avg=(()=>{const p=ytPool(o.lvl);const ids=o.inv.concat(p.slice(0,YT_K[o.kind].teams-1).map(c=>c.id)).slice(0,YT_K[o.kind].teams-1);return [G.uc,...ids]})();
 const e=ytEst({kind:o.kind,lvl:o.lvl,days:o.days,prize:o.prize,price:o.price,sp:o.sp!=null?o.offers[o.sp]:null,teams:avg});
 const r=(l,v,c)=>`<div class="cprow"><span>${l}</span><b style="${c?'color:'+c:''}">${v}</b></div>`;
 el.innerHTML=r('Organisation','−'+fmtM(e.org))+(e.rent?r('Hallenmiete','−'+fmtM(e.rent)):'')+r('Anreise und Unterkunft der Gäste','−'+fmtM(e.trav))+r('Preisgeld','−'+fmtM(e.prize))+r('Eintritt (ca. '+fmtN0(e.spect)+' Zuschauer'+(e.cap?', max. '+fmtN0(e.cap)+' pro Tag':'')+')','+'+fmtM(e.tix))+r('Sponsor','+'+fmtM(e.spon))+`<div class="cprow tot"><span>Erwartetes Ergebnis</span><b style="color:${e.net>=0?'var(--ok)':'var(--acc2)'}">${e.net>=0?'+':''}${fmtM(e.net)}</b></div><p class="small mu" style="margin:4px 0 0">Gewinnt unsere Mannschaft, bleibt das Preisgeld im Verein.</p>`}
document.addEventListener('input',e=>{if(e.target.id==='yt_prize'||e.target.id==='yt_price')ytSumUpdate()});
Object.assign(ACT,{ytPage:v=>{closeModal();UI.ytsel=+v;UI.ytab='turn';ACT.nav('nachwuchs')},calYT:v=>{UI.yto=null;ytModal(+v)},
 ytAg:v=>{UI.yto.ag=v;ytKeep();ytModal(UI.yto.t)},ytDays:v=>{UI.yto.days=+v;ytKeep();ytModal(UI.yto.t)},ytLvl:v=>{UI.yto.lvl=v;UI.yto.inv=[];ytKeep();ytModal(UI.yto.t)},
 ytInv:v=>{const o=UI.yto;const id=+v;ytKeep();if(o.inv.includes(id))o.inv=o.inv.filter(x=>x!==id);else if(o.inv.length>=YT_K[o.kind].teams-1)return toast('Höchstens '+(YT_K[o.kind].teams-1)+' Gäste.');else o.inv.push(id);ytModal(o.t)},
 ytBook:()=>{const o=UI.yto;ytKeep();const r=calBookYT(o.t,{ag:o.ag,lvl:o.lvl,days:o.days,inv:o.inv,prize:o.prize,price:o.price,sp:o.sp!=null?o.offers[o.sp]:null});if(typeof r==='string')return ytModal(o.t,r);
  save();closeModal();UI.yto=null;toast('Turnier eingetragen: '+r.acc.length+' Zusagen'+(r.dec.length?', '+r.dec.length+' Absage'+(r.dec.length>1?'n':''):'')+'.');renderAll()},
 ytOpen:v=>{const kind=v;calInit();const blk=YT_K[kind].blk;for(let i=Math.max(0,G.step);i<G.sched.length;i++){if(G.sched[i].k!==blk)continue;for(let k=0;k<7;k++){const t=addD(G.cal.dates[i],(5+k)%7);if(!calCanYT(t,YT_K[kind].days[0])){UI.yto=null;return ytModal(t)}}}toast('In dieser Saison ist kein passender Termin mehr frei.')},
 ytSel:v=>{UI.ytsel=+v;renderAll()},ytLive:v=>ytLive(+v),ytSign:v=>{const[r,p]=v.split(':').map(Number);const m=ytSign(r,p);toast(m||'Willkommen in unserer Jugend!');save();renderAll()},
 ytSpeed:v=>{if(UI.ytl)UI.ytl.sp=+v},ytEnd:()=>{if(UI.ytl)UI.ytl.m=999}});
Object.assign(CH,{ytSp:v=>{ytKeep();UI.yto.sp=+v<0?null:+v;ytSumUpdate()}});
function ytKeep(){const o=UI.yto;if(!o)return;const a=document.getElementById('yt_prize'),b=document.getElementById('yt_price');if(a)o.prize=num(a);if(b)o.price=num(b)}
// Turnierseite
function ytTbl(g,T){return `<table class="yttb"><thead><tr><th>Team</th><th class="num">Sp</th><th class="num">Tore</th><th class="num">Pkt</th></tr></thead><tbody>${g.order.map((id,i)=>{const x=g.tbl[id];return `<tr class="${id===G.uc&&!G.jl?'me':''} ${i<2?'up':''}"><td><span class="row" style="gap:5px;flex-wrap:nowrap">${badge(C(id),16)}${esc(C(id).name)}</span></td><td class="num">${x[0]}</td><td class="num">${x[4]}:${x[5]}</td><td class="num"><b>${x[6]}</b></td></tr>`}).join('')}</tbody></table>`}
const ytRes=m=>`<span class="ytm ${m.h===G.uc||m.a===G.uc&&!G.jl?'me':''}">${esc(C(m.h).name)} <b>${m.gh}:${m.ga}</b>${m.pen?' <span class="small">('+m.pen[0]+':'+m.pen[1]+' i.E.)</span>':''} ${esc(C(m.a).name)}</span>`;
function ytHTML(){const rs=G.ytr||[];const T=rs.find(x=>x.id===UI.ytsel)||rs[0];calInit();const r=nlzR();
 const slot=kind=>{const K=YT_K[kind];const ev=G.cal.ev.find(x=>x.t==='yt'&&ytKindOf(x.d)===kind);const tr=ytTrad(kind);
  let body;if(ev&&ev.played){const R0=rs.find(x=>x.id===ev.rid);body=`<p style="margin:0">Gespielt am ${fmtDay(ev.d)} · Sieger <b>${R0?esc(C(R0.win).name):''}</b></p>${R0?`<button class="btn sm" data-a="ytSel" data-v="${R0.id}" style="margin-top:6px">Ergebnisse ansehen</button>`:''}`}
  else if(ev)body=`<p style="margin:0"><b>${fmtWD(ev.d)}</b>${ev.days>1?' – '+fmtDay(addD(ev.d,ev.days-1)):''} · ${ev.ag} · ${YT_LV[ev.lvl][0]}${ev.sp?' · '+esc(ev.sp.n)+'-Cup':''}${ev.auto?' <span class="tag">vom Nachwuchsleiter geplant</span>':''}</p><p class="small" style="margin:6px 0">${ev.teams.map(id=>badge(C(id),18)).join(' ')} <span class="mu">${ev.teams.slice(1).map(id=>esc(C(id).name)).join(', ')}</span></p><p class="small mu" style="margin:0">Preisgeld ${fmtM(ev.prize)} · Eintritt ${ev.price} €${ev.dec&&ev.dec.length?' · abgesagt: '+ev.dec.map(id=>esc(C(id).name)).join(', '):''}</p><button class="btn sm" data-a="calDel" data-v="${ev.id}" style="margin-top:6px">Absagen</button>`;
  else{const done=G.step>=G.sched.length||!G.sched.slice(G.step).some(s=>s.k===K.blk);body=done?'<p class="mu" style="margin:0">In dieser Saison nicht mehr möglich.</p>':`<p class="small mu" style="margin:0 0 8px">${kind==='s'?'Feldturnier in der Sommervorbereitung, 8 Mannschaften, 2–3 Tage.':'Hallenturnier in der Winterpause, 6 Mannschaften, 1–2 Tage.'}</p><button class="btn red" data-a="ytOpen" data-v="${kind}">Turnier planen</button>`}
  return `<div class="card"><h3 style="margin:0 0 8px">${K.ico} ${K.n} ${seasonLbl(G.y)} ${tr?`<span class="tag g">${tr}× in Folge</span>`:''}</h3>${body}</div>`};
 let det='';if(T){const K=YT_K[T.kind];const f=T.fin;const ordn=['','1.','2.','3.','4.'];const sc=Object.values(T.sc).filter(x=>x.pid!=null).sort((a,b)=>b.g-a.g).slice(0,6);const F=T.fin$;
  det=`<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${K.ico} ${K.n} ${T.ag} · ${fmtDay(T.d)} <span class="small mu">${YT_LV[T.lvl][0]}</span></h3>${rs.length>1?`<span class="chips">${rs.map(x=>`<button class="btn sm ${x.id===T.id?'on':''}" data-a="ytSel" data-v="${x.id}">${YT_K[x.kind].ico} ${seasonLbl(x.y)} ${x.ag}</button>`).join('')}</span>`:''}</div>
  <div class="ytfinal"><div>${badge(C(f.h),40)}<b>${esc(C(f.h).name)}</b></div><div class="ytsc">${f.gh}:${f.ga}${f.pen?`<span class="small">${f.pen[0]}:${f.pen[1]} i.E.</span>`:''}<span class="small mu">Finale</span></div><div>${badge(C(f.a),40)}<b>${esc(C(f.a).name)}</b></div></div>
  <div class="row" style="justify-content:center;margin-bottom:10px"><button class="btn red" data-a="ytLive" data-v="${T.id}">▶ Finale live ansehen</button></div>
  <div class="grid g4yt" style="gap:10px;margin-bottom:10px"><div class="spk"><div class="small mu">Unsere Platzierung</div><b>${ordn[T.place[G.uc]]||T.place[G.uc]+'.'} Platz</b></div>${[['🏅','Bester Spieler',T.mvp,''],['🧤','Bester Torhüter',T.gk,T.gk&&T.gk.gp?T.gk.ga+' Gegentore in '+T.gk.gp+' Spielen':''],['⚽','Torschützenkönig',T.top,T.top?T.top.g+' Tore':'']].map(([i,l,a,x])=>`<div class="spk ytaw ${a&&a.own?'own':''}"><div class="small mu">${i} ${l}</div><b>${a?esc(a.n):'–'}</b><div class="small mu">${a?esc(C(a.cid).name):''}${x?' · '+x:''}</div></div>`).join('')}</div>
  <div class="grid g2">${T.gr.map((g,i)=>`<div><h3>Gruppe ${'AB'[i]}</h3>${ytTbl(g,T)}<div class="ytres">${g.res.map(ytRes).join('')}</div></div>`).join('')}</div>
  <h3 style="margin-top:12px">Finalrunde</h3><div class="ytres">${T.ko.map(m=>'<span class="small mu">Halbfinale</span> '+ytRes(m)).join('')}<span class="small mu">Platz 3</span> ${ytRes(T.p3)}<span class="small mu">Finale</span> ${ytRes(f)}</div>
  <div class="grid g2" style="margin-top:12px"><div><h3>Torschützen</h3><table><tbody>${sc.map(x=>`<tr class="${x.cid===G.uc&&!G.jl?'me':''}"><td>${esc(x.n)}</td><td class="small mu">${esc(C(x.cid).name)}</td><td class="num"><b>${x.g}</b></td></tr>`).join('')||'<tr><td class="mu">–</td></tr>'}</tbody></table></div>
   <div><h3>Finanzen</h3>${[['Eintritt ('+fmtN0(F.att)+' Zuschauer)',F.tix],['Sponsor',F.spon],['Organisation',-F.org],['Hallenmiete',-F.rent],['Anreise und Unterkunft',-F.trav],['Preisgeld',-F.prize]].filter(x=>x[1]).map(([l,v])=>`<div class="cprow"><span>${l}</span><b>${v>0?'+':''}${fmtM(v)}</b></div>`).join('')}<div class="cprow tot"><span>Ergebnis</span><b style="color:${F.net>=0?'var(--ok)':'var(--acc2)'}">${F.net>=0?'+':''}${fmtM(F.net)}</b></div><p class="small mu" style="margin:6px 0 0">Ruf des Nachwuchszentrums +${T.dr.toLocaleString('de-DE')}</p></div></div>
  <h3 style="margin-top:12px">Talente der Gastmannschaften <span class="small mu" style="font-family:inherit;text-transform:none;font-weight:400">– von deinen Scouts beim Turnier beobachtet</span></h3>
  <div class="scroll"><table><thead><tr><th>Pos</th><th>Name</th><th>Verein</th><th class="num">Alter</th><th class="num">Stärke</th><th>Talent (geschätzt)</th><th class="num">Entschädigung</th><th></th></tr></thead><tbody>${T.tal.map(t=>`<tr class="${t.disc?'ytdisc':''}"><td>${posTag(t.p)}</td><td><b>${esc(pname(t))}</b> <span class="small mu">${t.n}</span>${t.disc?' <span class="tag g">Entdeckung</span>':''}</td><td class="small">${esc(C(t.cid).name)}</td><td class="num">${t.a}</td><td class="num">~${Math.round(t.s)}</td><td><span class="stars" style="--v:${t.est/5*100}%">★★★★★</span> <span class="small mu">${t.est.toLocaleString('de-DE',{minimumFractionDigits:1})}</span></td><td class="num">${fmtM(ytSignCost(t))}</td><td>${t.done===1?'<span class="tag g">bei uns</span>':t.done===2?'<span class="tag">abgesagt</span>':T.y!==G.y?'':`<button class="btn sm on" data-a="ytSign" data-v="${T.id}:${t.id}">Anfragen</button>`}</td></tr>`).join('')}</tbody></table></div></div>`}
 const hist=G.ythist||[];
 return `<div class="grid g3" style="gap:12px">${slot('s')}${slot('h')}<div class="card"><h3 style="margin:0 0 8px">Ruf des Nachwuchszentrums</h3><div class="cpbar"><i style="width:${r}%;background:var(--ok)"></i></div><p style="margin:6px 0 0"><b>${Math.round(r)}</b> von 100</p><p class="small mu" style="margin:6px 0 0">Steigt durch Jugendturniere (größeres Teilnehmerfeld, gute Platzierung, Tradition) und sinkt langsam wieder. Ein guter Ruf bringt talentiertere Jahrgänge und mehr Zusagen von Gästen und Talenten.</p></div></div>
 ${det||'<div class="card" style="margin-top:14px"><p class="mu" style="margin:0">Noch kein Jugendturnier ausgetragen.</p></div>'}
 ${hist.length?`<div class="card scroll" style="margin-top:14px"><h3>Bisherige Turniere</h3><table><thead><tr><th>Saison</th><th>Turnier</th><th>Feld</th><th>Sieger</th><th class="num">Wir</th><th>Bester Spieler</th><th>Bester Torhüter</th><th>Torschützenkönig</th><th class="num">Zuschauer</th><th class="num">Ergebnis</th></tr></thead><tbody>${hist.map(h=>`<tr><td>${seasonLbl(h.y)}</td><td>${YT_K[h.kind].ico} ${YT_K[h.kind].n} ${h.ag}</td><td class="small">${YT_LV[h.lvl][0]}</td><td><b>${esc(h.win)}</b></td><td class="num">${h.us}.</td><td class="small">${esc(h.mvp)}</td><td class="small">${esc(h.gk||'')}</td><td class="small">${esc(h.top)}</td><td class="num">${fmtN0(h.att||0)}</td><td class="num" style="color:${h.net>=0?'var(--ok)':'var(--acc2)'}">${h.net>=0?'+':''}${fmtM(h.net)}</td></tr>`).join('')}</tbody></table></div>`:''}`}
// Live-Ticker für das Finale
function ytLive(rid){const T=(G.ytr||[]).find(x=>x.id===rid);if(!T)return;const f=T.fin,K=YT_K[T.kind];UI.ytl={rid,m:0,sp:1};
 modal2(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${K.ico} Finale ${K.n} ${T.ag}</h2><button class="btn sm" data-a="ctClose">✕</button></div>
 <div class="ytfinal live"><div>${badge(C(f.h),48)}<b>${esc(C(f.h).name)}</b></div><div class="ytsc"><span id="ytl_s">0:0</span><span class="small mu" id="ytl_m">Anpfiff</span></div><div>${badge(C(f.a),48)}<b>${esc(C(f.a).name)}</b></div></div>
 <div class="ytbar"><i id="ytl_b"></i></div><div id="ytl_t" class="ytticker"></div>
 <div class="row" style="justify-content:center;margin-top:10px"><span class="small mu">Tempo</span>${[1,3,8].map(v=>`<button class="btn sm" data-a="ytSpeed" data-v="${v}">${v}×</button>`).join('')}<button class="btn sm" data-a="ytEnd">Zum Ende</button></div>`);
 const st=UI.ytl;const evs=f.ev.slice();let i=0,s=[0,0];const tick=document.getElementById('ytl_t');const line=(m,t,b)=>{tick.insertAdjacentHTML('afterbegin',`<div class="ytl ${b?'goal':''}"><span>${m}'</span>${t}</div>`)};
 line(0,'Anpfiff! '+esc(C(f.h).name)+' gegen '+esc(C(f.a).name)+'.');
 const iv=setInterval(()=>{if(!document.getElementById('ytl_t')||UI.ytl!==st){clearInterval(iv);return}st.m=Math.min(K.min,st.m+st.sp*K.min/90);
  while(i<evs.length&&evs[i][0]<=st.m){if(!st.ht&&evs[i][0]>K.min/2){st.ht=1;line(Math.round(K.min/2),'Halbzeit – '+s[0]+':'+s[1]+'.')}const e=evs[i++];s[e[1]]++;line(e[0],'⚽ Tor für '+esc(C(e[1]?f.a:f.h).name)+'! '+esc(e[2])+' trifft zum '+s[0]+':'+s[1]+'.',1)}
  document.getElementById('ytl_s').textContent=s[0]+':'+s[1];document.getElementById('ytl_m').textContent=Math.floor(st.m)+'. Minute';document.getElementById('ytl_b').style.width=(st.m/K.min*100)+'%';
  if(st.m>=K.min/2&&!st.ht){st.ht=1;line(Math.round(K.min/2),'Halbzeit – '+s[0]+':'+s[1]+'.')}
  if(st.m>=K.min){clearInterval(iv);let end='Abpfiff! '+s[0]+':'+s[1]+'.';if(f.pen){end+=' Elfmeterschießen: '+f.pen[0]+':'+f.pen[1]+'.'}
   line(K.min,end+' <b>'+esc(C(T.win).name)+' gewinnt das '+K.n+'!</b>',1);document.getElementById('ytl_m').textContent=f.pen?'n. E. '+f.pen[0]+':'+f.pen[1]:'Ende';
   if(T.top)line(K.min,'⚽ Torschützenkönig: <b>'+esc(T.top.n)+'</b> ('+esc(C(T.top.cid).name)+', '+T.top.g+' Tore).');if(T.gk)line(K.min,'🧤 Bester Torhüter: <b>'+esc(T.gk.n)+'</b> ('+esc(C(T.gk.cid).name)+').');if(T.mvp)line(K.min,'🏅 Bester Spieler des Turniers: <b>'+esc(T.mvp.n)+'</b> ('+esc(C(T.mvp.cid).name)+').')}},250)}

// ---------- U23 (Reservemannschaft): Bildschirm im Kader ----------
const kSub=k=>`<div style="margin-bottom:14px">${subnav([['profi','Profis'],['u23','U23'+(resOn()?' · '+resSq().length:'')],['dev','Entwicklung']],k,'kt')}</div>`;
Object.assign(ACT,{kt:v=>{UI.kt=v;renderAll()}});
function resMine(){const r=G.res;if(!r||!r.cur||r.cur.y!==G.y)return null;const t=resTier();if(t<0)return null;const g=r.cur.lg[t];return g&&g.ids.includes(G.uc)?g:null}
function resFixtures(){const g=resMine();if(!g)return[];const out=[];g.fx.forEach((rd,k)=>{const m=rd.find(x=>x[0]===G.uc||x[1]===G.uc);if(!m)return;const res=k<g.r?(g.res[k]||[]).find(x=>x[0]===m[0]&&x[1]===m[1]):null;out.push({k,h:m[0],a:m[1],res})});return out}
function resRoundStep(k){const g=resMine();if(!g)return -1;const R0=UL().fx.length;for(let i=0;i<G.sched.length;i++){const st=G.sched[i];if(st.k==='L'&&Math.floor((st.r+1)*g.fx.length/R0)>k)return i}return -1}
function resRow(p,btn){const old=p.a>23;return `<tr class="click" data-a="player" data-v="${p.id}" draggable="true" data-rdrag="${p.id}"><td>${posTag(p.p)}</td><td><div class="kname">${faceSVG(p,28)}<span><b>${esc(pname(p))}</b>${p.inj>0?' <span class="tag r">verletzt</span>':''}</span></div></td><td class="num">${p.a}${old?' <span class="tag y" title="zählt zu den höchstens 3 Spielern über 23">Ü23</span>':''}</td><td>${sbar(p.s)}</td><td class="hide-m" style="white-space:nowrap">${talent(p)}</td><td class="num">${p.rst?p.rst[0]:0}/${p.rst?p.rst[1]:0}</td><td class="num hide-m">${fmtM(p.w)}</td><td>${btn}</td></tr>`}
SCR.reserve=()=>{const r=resInit();
 if(!r.on)return `<h2>Kader</h2>${kSub('u23')}<div class="grid g2"><div class="card"><h3>U23-Mannschaft anmelden</h3><p>Eine U23 (Reservemannschaft) gibt Spielern Spielpraxis, die für die 1. Mannschaft noch nicht gut genug sind: Talente nach der Jugend, Rückkehrer nach Verletzungen und Spieler ohne Einsatzzeit.</p>
  <ul class="small" style="margin:0 0 10px;padding-left:18px"><li>Eigene Meisterschaft: <b>U23 Liga 1, 2${resCountryLeagues().length>2?', 3':''}</b> mit Auf- und Abstieg (je 2 Teams)</li><li>Eigener Kader (bis ${RES_MAX} Spieler), höchstens ${RES_OLD} Spieler über 23 pro Spiel</li><li>Spieler bis 23 entwickeln sich mit Spielpraxis schneller</li><li>Eigener Trainerstab, Trainingsschwerpunkt und Trikotsponsor</li><li>Kosten: Gehälter, Spielbetrieb (3–6 Tsd. € pro Spieltag); Einnahmen: Zuschauer, Sponsor, Ligaprämie</li></ul>
  <p class="small mu">Neue U23-Teams starten in der untersten U23-Liga. ${G.res&&G.res.cur&&G.res.cur.y===G.y?'Die U23-Saison läuft bereits – deine U23 spielt ab der nächsten Saison mit.':'Meldest du jetzt an, spielt sie schon in dieser Saison mit.'}</p>
  <button class="btn red" data-a="resReg">U23 anmelden</button></div></div>`;
 const t=UI.rst||'kader';const tabs=[['kader','Spieler'],['aufst','Aufstellung'],['liga','U23-Liga'],['verw','Training & Finanzen']];const tier=resTier();
 const head=`<h2>Kader <span class="small mu">${tier>=0?resName(tier):'U23'}${r.off?' · abgemeldet zum Saisonende':''}</span></h2>${kSub('u23')}${subnav(tabs,t,'rst')}<div style="margin-top:14px">`;
 if(t==='kader'){const ps=sortSquad(resSq().map(P),'res');const cl=UC();const fs=cl.sq.map(P).filter(p=>!p.ln).sort((a,b)=>a.st[0]-b.st[0]||a.s-b.s);const ys=Object.values(G.Y).filter(p=>p.a>=17).sort((a,b)=>b.s-a.s);
  const th=(k,tt,c='')=>{const on=UI.ks===k;const d=on?(UI.kd||KSORT[k][1]):0;const ar=!on?'':d===-1?'▼':'▲';return `<th class="${c}" aria-sort="${on?(d===1?'ascending':'descending'):'none'}"><button class="sorth ${on?'on':''}" data-a="ksort" data-v="${k}" title="Sortieren">${tt}<span class="sar">${ar}</span></button></th>`};
  const wages=ps.reduce((s,p)=>s+p.w,0),val=ps.reduce((s,p)=>s+pval(p),0),old=resXI().filter(id=>P(id).a>23).length;
  return `<h2>Kader <span class="small mu">U23${tier>=0?' · '+resName(tier):''} · ${ps.length} von ${RES_MAX} Spielern · Gesamtwert ${fmtM(val)} · Gehälter ${fmtM(wages)}/Jahr</span></h2>${kSub('u23')}${subnav(tabs,t,'rst')}
  <div class="card scroll" data-rzone="res" style="margin-top:14px"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="small">Teamstärke <b>${Math.round(resStr())}</b> · über 23 in der Startelf: <b>${old}</b>/${RES_OLD}</span><span class="small mu">Spieler mit der Maus hierher oder in die 1. Mannschaft ziehen</span></div>
  <table><thead><tr>${th('pos','Pos')}${th('name','Name')}${th('a','Alter','num')}${th('s','Stärke')}${th('t','Talent','hide-m')}${th('fo','Form','num')}${th('fi','Fit','num')}${th('mo','Moral','num hide-m')}<th class="num hide-m">Sp</th><th class="num">Tore</th>${th('v','Marktwert','num')}${th('w','Gehalt','num hide-m')}${th('c','Vertrag','num hide-m')}<th></th><th></th></tr></thead><tbody>
  ${ps.map(p=>`<tr class="click" data-a="player" data-v="${p.id}" draggable="true" data-rdrag="${p.id}"><td>${posTag(p.p)}</td><td><div class="kname">${faceSVG(p,30)}<span><b>${esc(pname(p))}</b> <span class="small mu">${p.n}</span>${trIcons(p)}${p.a>23?' <span class="tag y" title="zählt zu den höchstens 3 Spielern über 23">Ü23</span>':''}</span></div></td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td class="hide-m" style="white-space:nowrap">${talent(p)}</td><td class="num" style="color:${p.fo>1?'var(--ok)':p.fo<-1?'var(--acc2)':'inherit'}">${Math.round(p.fo)>0?'+':''}${Math.round(p.fo)}</td><td class="num">${Math.round(p.fi)}%</td><td class="num hide-m">${Math.round(p.mo)}</td><td class="num hide-m">${p.rst?p.rst[0]:0}</td><td class="num">${p.rst?p.rst[1]:0}</td><td class="num">${fmtM(pval(p))}</td><td class="num hide-m">${fmtM(p.w)}</td><td class="num hide-m">${p.c}</td><td>${statusTxt(p)}</td><td><button class="btn sm" data-a="resUp" data-v="${p.id}">↑ 1. Mannschaft</button></td></tr>`).join('')||'<tr><td colspan="15" class="mu">Noch keine Spieler. Hol Spieler aus der 1. Mannschaft oder der Jugend (unten).</td></tr>'}</tbody></table></div>
  <h3 style="margin-top:18px">Spieler in die U23 holen</h3>
  <div class="grid g2"><div class="card scroll" data-rzone="first"><h3>Aus der 1. Mannschaft <span class="small mu" style="font-family:inherit;text-transform:none;font-weight:400">– wenig Einsätze zuerst</span></h3><table><thead><tr><th>Pos</th><th>Name</th><th class="num">Alter</th><th>Stärke</th><th class="num">Sp</th><th></th></tr></thead><tbody>${fs.map(p=>`<tr class="click" data-a="player" data-v="${p.id}" draggable="true" data-rdrag="${p.id}"><td>${posTag(p.p)}</td><td><div class="kname">${faceSVG(p,26)}<b>${esc(pname(p))}</b></div></td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td class="num">${p.st[0]}</td><td><button class="btn sm" data-a="resDown" data-v="${p.id}">↓ U23</button></td></tr>`).join('')}</tbody></table></div>
  <div class="card scroll"><h3>Aus der Jugend (ab 17 Jahren)</h3><table><thead><tr><th>Pos</th><th>Name</th><th class="num">Alter</th><th>Stärke</th><th>Talent</th><th></th></tr></thead><tbody>${ys.map(p=>`<tr><td>${posTag(p.p)}</td><td><b>${esc(pname(p))}</b></td><td class="num">${p.a}</td><td>${sbar(p.s)}</td><td style="white-space:nowrap">${talent(p)}</td><td><button class="btn sm on" data-a="resYouth" data-v="${p.id}">→ U23</button></td></tr>`).join('')||'<tr><td colspan="6" class="mu">Keine Jugendspieler ab 17.</td></tr>'}</tbody></table><p class="small mu" style="margin:8px 0 0">Jugendspieler bekommen einen kleinen Profivertrag (2 Jahre, ca. 40 % eines normalen Gehalts).</p></div></div>`}
 if(t==='aufst'){const rs=resSq().map(P).sort((a,b)=>POSORD[a.p]-POSORD[b.p]||b.s-a.s);const xi=resXI();const man=!r.auto;const sel=man?(r.xi||[]):xi;const old=sel.filter(id=>P(id)&&P(id).a>23).length;
  return head+`<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span class="chips"><button class="btn sm ${!man?'on':''}" data-a="resAuto" data-v="1">Automatisch${stf('rt')?' (U23-Trainer)':''}</button>${resTaskOn('line')?' <span class="tag">Aufgabe beim U23-Trainer</span>':''}<button class="btn sm ${man?'on':''}" data-a="resAuto" data-v="0">Selbst aufstellen</button></span><span>Startelf: <b>${sel.length}</b>/11 · über 23: <b style="color:${old>RES_OLD?'var(--acc2)':'inherit'}">${old}</b>/${RES_OLD} · Teamstärke <b>${Math.round(resStr(xi))}</b></span></div>
  ${man&&(sel.length!==11||old>RES_OLD)?`<p class="small" style="color:var(--acc2);margin:8px 0 0">Die Aufstellung ist unvollständig oder hat zu viele Spieler über 23 – bis das passt, stellt der Trainer automatisch auf.</p>`:''}</div>
  <div class="card scroll"><table><thead><tr><th></th><th>Pos</th><th>Name</th><th class="num">Alter</th><th>Stärke</th><th class="num">Fitness</th><th class="num">Form</th></tr></thead><tbody>${rs.map(p=>{const on=sel.includes(p.id);return `<tr class="${on?'me':''}"><td>${man?`<input type="checkbox" data-ch="resXi" data-k="${p.id}" ${on?'checked':''} ${p.inj>0?'disabled':''} aria-label="Startelf">`:on?'<span class="tag g">Startelf</span>':''}</td><td>${posTag(p.p)}</td><td><b>${esc(pname(p))}</b>${p.inj>0?' <span class="tag r">verletzt</span>':''}</td><td class="num">${p.a}${p.a>23?' <span class="tag y">Ü23</span>':''}</td><td>${sbar(p.s)}</td><td class="num">${Math.round(p.fi)}%</td><td class="num">${Math.round(p.fo)}</td></tr>`}).join('')}</tbody></table></div></div>`}
 if(t==='liga'){const cur=r.cur&&r.cur.y===G.y?r.cur:null;const lt=UI.rsl!=null?UI.rsl:Math.max(0,tier);
  if(!cur)return head+`<div class="card"><p style="margin:0">Die U23-Saison startet mit dem 1. Spieltag der Liga.${tier>=0?' Deine U23 spielt in der <b>'+resName(tier)+'</b>.':''}</p></div>${resHistHTML()}</div>`;
  const g=cur.lg[lt];const tb=table(g);const n=cur.lg.length;const fx=resFixtures();const top=Object.entries(cur.top).sort((a,b)=>b[1]-a[1]).slice(0,8);
  return head+`<div class="row" style="margin-bottom:12px">${subnav(cur.lg.map((x,i)=>[String(i),resName(i)]),String(lt),'rsl')}<span class="small mu">${g.r}/${g.fx.length} Spieltage</span></div>
  <div class="grid g2"><div class="card scroll"><h3>${resName(lt)}</h3><table><thead><tr><th>#</th><th>Mannschaft</th><th class="num">Sp</th><th class="num">S-U-N</th><th class="num">Tore</th><th class="num">Pkt</th></tr></thead><tbody>${tb.map((id,i)=>{const x=g.tbl[id];const up=lt>0&&i<2,dn=lt<n-1&&i>=tb.length-2;return `<tr class="${id===G.uc&&!G.jl?'me':''} ${up?'up':''} ${dn?'down':''}"><td class="num">${i+1}</td><td><span class="row" style="gap:6px;flex-wrap:nowrap">${badge(C(id),16)}${esc(C(id).name)} II</span></td><td class="num">${x[0]}</td><td class="num">${x[1]}-${x[2]}-${x[3]}</td><td class="num">${x[4]}:${x[5]}</td><td class="num"><b>${x[6]}</b></td></tr>`}).join('')}</tbody></table><p class="small mu" style="margin:6px 0 0">${lt>0?'Die ersten 2 steigen auf. ':''}${lt<n-1?'Die letzten 2 steigen ab.':''}</p></div>
  <div><div class="card scroll"><h3>Unsere Spiele</h3><table><tbody>${fx.map(m=>{const st=resRoundStep(m.k);const d=st>=0?fmtDay(addD(G.cal.dates[st],1)).slice(0,6):'';return `<tr class="${m.res?'':'mu'}"><td class="small">${m.k+1}.</td><td class="small">${d}</td><td>${m.h===G.uc?'H':'A'}: ${esc(C(m.h===G.uc?m.a:m.h).name)} II</td><td class="num">${m.res?`<b>${m.h===G.uc?m.res[2]+':'+m.res[3]:m.res[3]+':'+m.res[2]}</b>`:'–'}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:12px"><h3>Unsere Torschützen</h3>${top.length?`<table><tbody>${top.map(([id,g])=>`<tr><td>${P(+id)?esc(pname(P(+id))):'–'}</td><td class="num"><b>${g}</b></td></tr>`).join('')}</tbody></table>`:'<p class="mu small">Noch keine Tore.</p>'}</div></div></div>${resHistHTML()}</div>`}
 // Training & Finanzen
 const rt=G.staff&&G.staff.rt&&G.staff.rt.cl===G.uc?G.staff.rt:null,rc=G.staff&&G.staff.rc&&G.staff.rc.cl===G.uc?G.staff.rc:null;if(!r.sp&&!r.spo)r.spo=resSpOffers();
 const fin=['U23: Zuschauer','U23: Sponsor','U23: Ligaprämie','U23: Spielbetrieb'].map(k=>[k.slice(5),G.fin[k]||0]);const wages=resSq().reduce((s,id)=>s+P(id).w,0);
 return head+`<div class="grid g2"><div class="card"><h3>Trainerstab</h3><div class="cfrow"><span>U23-Trainer</span><b>${rt?esc(rt.n)+' <span class="mu">('+rt.q+')</span>':'<span class="tag r">keiner</span>'}</b></div><div class="cfrow"><span>Co-Trainer U23</span><b>${rc?esc(rc.n)+' <span class="mu">('+rc.q+')</span>':'<span class="mu">keiner</span>'}</b></div><p class="small mu" style="margin:6px 0 8px">Einstellen unter <a href="#" data-a="nav" data-v="staff">Mitarbeiter</a> (Bereich U23). Ein guter Trainer macht das Team stärker und die Spieler entwickeln sich schneller.</p>
  <h3>Aufgaben übertragen</h3>${rt?`<p class="small mu" style="margin:0 0 6px">Übertragene Aufgaben erledigt ${esc(rt.n)} (Qualität ${rt.q}) selbstständig – je besser er ist, desto besser seine Entscheidungen.</p>`:'<p class="small mu" style="margin:0 0 6px">Erst mit einem U23-Trainer möglich.</p>'}
  <div style="display:grid;gap:6px;margin-bottom:12px">${RES_TASKS.map(([k,t,d])=>`<label class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" data-a="resTask" data-v="${k}" ${resTaskOn(k)?'checked':''} ${rt?'':'disabled'}><span><b>${t}</b><br><span class="small mu">${d}</span></span></label>`).join('')}</div>
  <h3>Trainingsschwerpunkt${resTaskOn('train')?' <span class="tag">wählt der U23-Trainer</span>':''}</h3><div class="ytinv" style="grid-template-columns:1fr 1fr">${Object.entries(RES_FOC).map(([k,v])=>`<button class="ytg ${r.foc===k?'on':''}" data-a="resFoc" data-v="${k}"><span><b>${v[0]}</b><span class="small mu">${v[1]}</span></span></button>`).join('')}</div></div>
  <div class="card"><h3>Trikotsponsor</h3>${r.sp?`<div class="cfrow"><span><b>${esc(r.sp.n)}</b></span><b>${fmtM(r.sp.fix)} / Saison</b></div><p class="small mu" style="margin:0">noch ${r.sp.yrs} ${r.sp.yrs>1?'Saisons':'Saison'}</p>`:r.spo.map((o,i)=>`<div class="cfrow"><span><b>${esc(o.n)}</b> <span class="small mu">${o.yrs} ${o.yrs>1?'Jahre':'Jahr'}</span></span><span>${fmtM(o.fix)} / Saison <button class="btn sm on" data-a="resSp" data-v="${i}">Annehmen</button></span></div>`).join('')}
  <h3 style="margin-top:12px">Eintritt bei Heimspielen</h3><div class="cfrow"><span>Preis pro Person</span>${mIn('res_price',r.price||0,70,1)}</div>
  <h3 style="margin-top:12px">Finanzen dieser Saison</h3>${fin.map(([l,v])=>`<div class="cprow"><span>${l}</span><b>${v>0?'+':''}${fmtM(v)}</b></div>`).join('')}<div class="cprow"><span>Gehälter U23-Kader (pro Jahr)</span><b>−${fmtM(wages)}</b></div>
  <div class="row" style="margin-top:12px"><button class="btn" data-a="resOff">${r.off?'Abmeldung zurücknehmen':'U23 zum Saisonende abmelden'}</button></div></div></div></div>`};
function resHistHTML(){const h=(G.res&&G.res.hist)||[];return h.length?`<div class="card scroll" style="margin-top:12px"><h3>Historie der U23</h3><table><thead><tr><th>Saison</th><th>Liga</th><th class="num">Platz</th><th class="num">Pkt</th><th>Meister</th><th>Bester Torschütze</th><th></th></tr></thead><tbody>${h.map(x=>`<tr><td>${seasonLbl(x.y)}</td><td>${resName(x.lg)}</td><td class="num"><b>${x.pos}</b>/${x.n}</td><td class="num">${x.pts}</td><td>${esc(C(x.ch).name)} II</td><td class="small">${esc(x.top||'')}</td><td>${x.mv?'<span class="tag '+(/Auf/.test(x.mv)?'g':'r')+'">'+esc(x.mv)+'</span>':''}</td></tr>`).join('')}</tbody></table></div>`:''}
function resRepHTML(rep){if(!rep.resr||!rep.resr.length)return '';const g=resMine();const pos=g?table(g).indexOf(G.uc)+1:0;
 return `<h3 style="margin-top:12px">U23</h3>${rep.resr.map(m=>`<p style="margin:2px 0">${esc(C(m.h).name)} II <b>${m.gh}:${m.ga}</b> ${esc(C(m.a).name)} II${m.sc.length?' <span class="small mu">· Tore: '+m.sc.map(id=>esc(P(id)?P(id).l:'')).join(', ')+'</span>':''}</p>`).join('')}${pos?`<p class="small mu" style="margin:2px 0">${resName(resTier())}: Platz ${pos}</p>`:''}`}
Object.assign(ACT,{rst:v=>{UI.rst=v;renderAll()},rsl:v=>{UI.rsl=+v;renderAll()},
 resReg:()=>{const m=resRegister();if(m)toast(m);save();renderAll()},resOff:()=>{const r=G.res;r.off=!r.off;toast(r.off?'Die U23 wird zum Saisonende abgemeldet.':'Abmeldung zurückgenommen.');save();renderAll()},
 resDown:v=>{const m=resToRes(+v);toast(m||'In die U23 geschickt.');save();renderAll()},resUp:v=>{const m=resToFirst(+v);toast(m||'In die 1. Mannschaft geholt.');save();renderAll()},
 resYouth:v=>{const m=resFromYouth(+v);toast(m||'Aus der Jugend in die U23 geholt.');save();renderAll()},
 resTask:v=>{const r=G.res;r.tasks=r.tasks||{};r.tasks[v]=!r.tasks[v];if(v==='line'&&r.tasks[v])r.auto=true;save();renderAll()},resAuto:v=>{if(resTaskOn('line')&&v==='0')return toast('Die Aufstellung macht der U23-Trainer – Aufgabe unter „Training & Finanzen“ abwählen.');G.res.auto=v==='1';if(!G.res.auto&&(!G.res.xi||!G.res.xi.length))G.res.xi=resAutoXI();renderAll()},resFoc:v=>{if(resTaskOn('train'))return toast('Den Schwerpunkt wählt der U23-Trainer – Aufgabe abwählen, um selbst zu entscheiden.');G.res.foc=v;save();renderAll()},
 resSp:v=>{resSign(+v);save();renderAll()},
 resPm:v=>{const p=P(+v);const m=p.res?resToFirst(+v):resToRes(+v);toast(m||(p.res?'In die U23 geschickt.':'In die 1. Mannschaft geholt.'));save();playerModal(+v);renderAll()}});
Object.assign(CH,{resXi:(v,el)=>{const r=G.res;const id=+el.dataset.k;r.xi=(r.xi||[]).filter(x=>x!==id);if(el.checked){if(r.xi.length>=11){toast('Schon 11 Spieler in der Startelf.')}else r.xi.push(id)}save();renderAll()}});
document.addEventListener('input',e=>{if(e.target.id==='res_price'&&G&&G.res){G.res.price=num(e.target)}});
// Ziehen und Ablegen zwischen Reserve und 1. Mannschaft
document.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('[data-rdrag]');if(!r)return;e.dataTransfer.setData('text/rdrag',r.dataset.rdrag);e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('[data-rzone]');if(z&&[...e.dataTransfer.types].includes('text/rdrag')){e.preventDefault();z.classList.add('rzover')}});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('[data-rzone]');if(z)z.classList.remove('rzover')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-rzone]');if(!z)return;const id=+e.dataTransfer.getData('text/rdrag');z.classList.remove('rzover');if(!id)return;e.preventDefault();const p=P(id);if(!p)return;
 let m='';if(z.dataset.rzone==='res'&&!p.res)m=resToRes(id);else if(z.dataset.rzone==='first'&&p.res)m=resToFirst(id);else return;toast(m||(p.res?'In die U23 geschickt.':'In die 1. Mannschaft geholt.'));save();renderAll()});

// ---------- TV-Rechte (Finanzen) ----------
function tvHint(f){if(!f)return '';const st=G.sched[G.step];if(!st)return '';
 if(st.k==='L'){const L=UL();tvLeagueLive(L,false);if(tvIsLive(L,st.r))return '📺 Live im TV – Zusatzeinnahme ca. '+fmtM(tvLiveFee(L))}
 if(st.k==='P'){const lv=(G.cup.lv||[]).some(x=>x[0]===G.uc||x[1]===G.uc);return '📺 TV-Geld Pokal ca. '+fmtM(tvCupRound(G.cup.r)+(lv?tvCupLiveFee(f.h===G.uc?f.a:f.h):0))+(lv?' (Live-Übertragung)':'')}
 if(st.k==='E'&&f.eu){const i=st.e;if(i<8)return '📺 TV Europapokal (Ligaphase): '+fmtM(tvEuLeague(f.eu))+' – für alle Vereine gleich';if(i===16)return '📺 TV Finale: '+fmtM(tvEuFinal(f.eu))+' (für beide Finalisten gleich)';
  if(f.h===G.uc){const e=tvEuInit();const d=e.deals[i];return d?'📺 TV-Rechte verkauft an '+d.n+': '+fmtM(d.fee):e.pkg&&e.pkg.k===f.eu?'📺 TV-Rechte im Paket bei '+e.pkg.n:'⚠️ Noch keine TV-Vereinbarung – ohne Deal gehen die Rechte zum halben Preis weg (Finanzen → TV-Rechte)'}}return ''}
function tvHTML(){const L=UL();tvLeagueLive(L,false);const A=tvA(L),n=L.ids.length;const ns=G.sched.length;const tb=L.r>0?table(L):null;const pos=tb?tb.indexOf(G.uc)+1:null;
 const wp=i=>1+2*(n-1-i)/Math.max(1,n-1);const sp=Array.from({length:n},(_,i)=>wp(i)).reduce((s,x)=>s+x,0);const plEst=pos?niceRound(TV_SPLIT.pl*A*n*wp(pos-1)/sp):null;
 const w5=tv5W(L);const s5=L.ids.reduce((s,id)=>s+w5[id],0)||1;const r5=tv5Rank(L);const f5=niceRound(TV_SPLIT.f5*A*n*w5[G.uc]/s5);
 const up=[];for(let r=L.r;r<Math.min(L.fx.length,L.r+4);r++)(L.live[r]||[]).forEach(m=>up.push([r,m]));
 const got=Object.entries(G.fin).filter(([k])=>/^TV/.test(k));const kv=(l,v,h)=>`<div class="cprow"><span>${l}</span><b>${v}</b></div>${h?`<p class="small mu" style="margin:0 0 6px">${h}</p>`:''}`;
 const k=euUserComp();const hg=tvEuHomeGames();const e=tvEuInit();const pk=tvEuPkgOffer();
 return `<div class="grid g2"><div class="card"><h3>Liga-TV-Topf ${esc(lgName(L))}</h3><p class="small mu" style="margin:0 0 8px">Insgesamt ${fmtM(A*n)} pro Saison, im Schnitt ${fmtM(A)} je Verein. Verteilung: 50 % Sockel, 25 % Platzierung, 15 % Live-Spiele, 10 % Fünfjahreswertung.</p>
  ${kv('Sockel (wöchentlich)',fmtM(A*TV_SPLIT.so*(1+flL()*.01))+' / Saison','Gleich für alle; die Flutlichtstufe gibt einen kleinen Aufschlag.')}
  ${kv('Platzierung (Saisonende)',plEst?'ca. '+fmtM(plEst):'–',pos?'Stand jetzt Platz '+pos+'. Der Meister bekommt etwa das Dreifache des Letzten.':'Abrechnung nach der Abschlusstabelle.')}
  ${kv('Live-Spiele',fmtM(tvLiveFee(L))+' je Live-Spiel',tvLiveN(L)+' Live-Spiel'+(tvLiveN(L)>1?'e':'')+' pro Spieltag, ausgewählt nach Spitzenteams und Tabellenlage.')}
  ${kv('Fünfjahreswertung (Saisonende)','ca. '+fmtM(f5),'Rang '+(r5.indexOf(G.uc)+1)+' von '+n+' in dieser Liga ('+((G.tv5h||[]).length||0)+' Saison'+((G.tv5h||[]).length===1?'':'s')+' Wertung; fehlende Jahre werden aus der Vereinsstärke geschätzt).')}
  ${G.tvPara&&G.tvPara.y===G.y?kv('Fallschirm nach Abstieg',fmtM(G.tvPara.v)+' / Saison'):''}</div>
  <div class="card"><h3>Kommende Live-Spiele</h3><table><tbody>${up.map(([r,m])=>`<tr class="${m[0]===G.uc||m[1]===G.uc&&!G.jl?'me':''}"><td class="small">${r+1}. Spieltag</td><td>📺 ${esc(C(m[0]).name)} – ${esc(C(m[1]).name)}</td></tr>`).join('')||'<tr><td class="mu">Noch keine Ansetzungen.</td></tr>'}</tbody></table>
  <h3 style="margin-top:12px">TV-Einnahmen diese Saison</h3>${got.map(([k,v])=>`<div class="cprow"><span>${esc(k)}</span><b>${fmtM(v)}</b></div>`).join('')||'<p class="mu small">Noch keine.</p>'}
  ${G.tvLast?`<p class="small mu" style="margin:8px 0 0">Letzte Abrechnung ${seasonLbl(G.tvLast.y)}: Platzierung ${fmtM(G.tvLast.pl)}, Fünfjahreswertung ${fmtM(G.tvLast.f5)}.</p>`:''}</div></div>
 <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Landespokal</h3><p class="small" style="margin:0">TV-Geld pro Runde, steigend: ${[0,1,2,3,4].map(r=>fmtM(tvCupRound(r))).join(' → ')} … Pro Runde ein Live-Spiel, ab dem Viertelfinale alle – mit Extra-Prämie, für den Außenseiter besonders hoch. Die Finalisten bekommen zusätzlich das Dreifache.</p></div>
 <div class="card"><h3>Europapokal ${k?esc(EU_NAMES[k]):''}</h3>${!k?'<p class="mu small" style="margin:0">Wir spielen in dieser Saison nicht international.</p>':`
  <p class="small" style="margin:0 0 8px"><b>Ligaphase:</b> zentrale Vermarktung – jeder Verein bekommt gleich viel: ${fmtM(tvEuLeague(k))} je Spiel (Champions League ${fmtM(EU_TVL.cl)}, Europa League ${fmtM(EU_TVL.el)}, Conference League ${fmtM(EU_TVL.ecl)}). Das Finale bringt beiden Finalisten ${fmtM(tvEuFinal(k))}. <b>Ab der K.-o.-Phase</b> verkauft jeder Verein die Rechte an seinen Heimspielen selbst – einzeln oder als Paket. Ohne Vereinbarung gehen sie am Spieltag zum halben Preis weg.</p>
  ${e.pkg&&e.pkg.k===k?`<p><span class="tag g">Paket aktiv</span> ${esc(e.pkg.n)} überträgt alle restlichen Heimspiele zu 90 % des Marktwerts.</p>`:''}
  <table><tbody>${hg.map(g=>{const d=e.deals[g.i];return `<tr><td class="small">${fmtDay(G.cal.dates[g.s])}</td><td>vs ${esc(C(g.opp).name)} <span class="small mu">${['Play-off','Achtelfinale','Viertelfinale','Halbfinale'][g.stage]}</span></td><td class="num">Wert ca. ${fmtM(tvEuValue(g.k,g.stage,g.opp))}</td><td>${d?`<span class="tag g">${esc(d.n)}: ${fmtM(d.fee)}</span>`:e.pkg&&e.pkg.k===k?'<span class="tag">Paket</span>':`<button class="btn sm red" data-a="tvNeg" data-v="${g.i}">Verhandeln</button>`}</td></tr>`}).join('')||'<tr><td class="mu small">Noch kein K.-o.-Heimspiel ausgelost.</td></tr>'}</tbody></table>
  ${pk&&!(e.pkg&&e.pkg.k===k)?`<div class="row" style="margin-top:8px;justify-content:space-between"><span class="small">Paketangebot von <b>${esc(pk.n)}</b>: alle restlichen Heimspiele zu 90 % des Marktwerts (nächstes Spiel ca. ${fmtM(pk.ex)})</span><button class="btn sm" data-a="tvPkg">Paket annehmen</button></div>`:''}`}</div></div>`}
function tvNegModal(i,msg){const g=tvEuHomeGames().find(x=>x.i===i);if(!g)return closeModal();const N=tvEuNeg(g);UI.tvn=i;
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">📺 TV-Rechte: Heimspiel gegen ${esc(C(g.opp).name)}</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">${esc(EU_NAMES[g.k])} · ${['Play-off','Achtelfinale','Viertelfinale','Halbfinale'][g.stage]} · ${fmtWD(G.cal.dates[g.s])} · geschätzter Marktwert ${fmtM(N.V)}</p>
 ${msg?`<div class="card" style="margin-bottom:10px;font-style:italic">${esc(msg)}</div>`:''}
 <table><thead><tr><th>Sender</th><th class="num">Angebot</th><th>Geduld</th><th>Deine Forderung</th><th></th></tr></thead><tbody>${N.offers.map((o,bi)=>`<tr><td><b>${esc(o.n)}</b><div class="small mu">${o.t}</div></td><td class="num">${o.pat>0?fmtM(o.fee):'–'}</td><td><span style="color:var(--acc);letter-spacing:2px">${'●'.repeat(Math.max(0,o.pat))}</span></td><td>${o.pat>0?mIn('tvf_'+bi,o.fee,130,stepFor(o.fee)):'<span class="mu small">steigt aus</span>'}</td><td style="white-space:nowrap">${o.pat>0?`<button class="btn sm" data-a="tvAsk" data-v="${bi}">Fordern</button><button class="btn sm on" data-a="tvAcc" data-v="${bi}">Annehmen</button>`:''}</td></tr>`).join('')}</tbody></table>
 <p class="small mu" style="margin:8px 0 0">Jeder Sender hat eine Obergrenze. Wer zu viel fordert, verliert Geduld – nach drei Versuchen steigt er aus.</p>`,true)}
Object.assign(ACT,{tvNeg:v=>tvNegModal(+v),tvPkg:()=>{const m=tvEuPkg();toast(m||'Paketvertrag abgeschlossen.');save();renderAll()},
 tvAsk:v=>{const i=UI.tvn;const g=tvEuHomeGames().find(x=>x.i===i);if(!g)return;const r=tvEuAsk(g,+v,num('#tvf_'+v));save();if(r.ok){closeModal();toast(r.msg);renderAll()}else tvNegModal(i,r.msg)},
 tvAcc:v=>{const i=UI.tvn;const g=tvEuHomeGames().find(x=>x.i===i);if(!g)return;const o=tvEuNeg(g).offers[+v];const r=tvEuSign(g,+v,o.fee);save();closeModal();toast(r.msg);renderAll()}});

// ---------- Schulungen ----------
function crsModal(k,msg){const s=G.staff[k];if(!s)return closeModal();const role=STAFF.find(x=>x[0]===k);const used=s.crsY===G.y?s.crsN:0;
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Schulung: ${esc(s.n)}</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">${role[1]} · ${s.a} Jahre · Qualität <b>${s.q}</b> · ${role[3]}</p>${msg?`<div class="card" style="margin-bottom:10px;border-color:var(--led)">${esc(msg)}</div>`:''}
 <div class="grid g3" style="gap:10px">${CRS.map(([t,n,d,w])=>{const[g0,g1]=crsGain(k,t);return `<div class="card" style="margin:0;display:flex;flex-direction:column;gap:6px"><h3 style="margin:0">${n}</h3><span class="small mu">${d}</span>
  <div class="cprow"><span>Dauer</span><b>${w} ${w>1?'Wochen':'Woche'}</b></div><div class="cprow"><span>Kosten</span><b>${fmtM(crsCost(k,t))}</b></div><div class="cprow"><span>Qualität</span><b style="color:var(--ok)">+${g0}${g1>g0?' bis +'+g1:''}</b></div>
  <button class="btn red" data-a="crsGo" data-v="${k}:${t}" style="margin-top:auto">Anmelden</button></div>`}).join('')}</div>
 <p class="small mu" style="margin:10px 0 0">Während der Schulung arbeitet ${esc(s.n)} nur mit halber Wirkung. Junge Mitarbeiter und solche mit niedriger Qualität lernen am meisten, Spitzenkräfte nur noch wenig. Höchstens 2 Schulungen pro Saison (${used} von 2 genutzt). Nach der Schulung ist er zufriedener – verlangt aber bei der nächsten Verlängerung mehr Gehalt.</p>`,true)}
Object.assign(ACT,{crsOpen:v=>crsModal(v),crsGo:v=>{const[k,t]=v.split(':');const m=crsStart(k,t);if(m)return crsModal(k,m);save();closeModal();toast('Angemeldet!');renderAll()}});
// ---------- Mitarbeiter-Markt (Oberfläche) ----------
const stSub=t=>subnav([['team','Unser Team'],['markt','Mitarbeiter-Markt']],t,'stt2');
function stOffHTML(){const o=G.stoff||[];if(!o.length)return '';return `<div class="card" style="margin-bottom:14px;border-color:var(--acc)"><h3>Abwerbeversuche</h3>${o.map((x,i)=>{const s=G.staff[x.k];const role=STAFF.find(r=>r[0]===x.k)[1];return `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln)"><span>${badge(C(x.cid),18)} <b>${esc(C(x.cid).name)}</b> will ${esc(role)} <b>${esc(x.n)}</b> – ${fmtM(x.fee)} Entschädigung <span class="small mu">(${x.want?'er würde gern wechseln':'er ist unentschlossen'})</span></span>
 <span class="row">${mIn('so'+i,niceRound(x.fee*1.2),110)}<button class="btn sm" data-a="soCnt" data-v="${i}">Nachverhandeln</button><button class="btn sm on" data-a="soAcc" data-v="${i}">Annehmen</button><button class="btn sm" data-a="soRaise" data-v="${i}" title="Er bleibt, du zahlst 10 % mehr Gehalt">Halten (+10 % Gehalt)</button><button class="btn sm" data-a="soRej" data-v="${i}">Ablehnen</button></span></div>`}).join('')}</div>`}
function smkHTML(){smkInit();const f=UI.smf||(UI.smf={k:'',q:0,co:'',open:false});
 let list=G.smk.filter(s=>(!f.k||s.k===f.k)&&s.q>=f.q&&(!f.co||(f.co==='free'?s.cl<0:s.cl>=0&&C(s.cl).c===f.co))&&(!f.open||stWill(s)===2));
 list.sort((a,b)=>b.q-a.q);const shown=list.slice(0,60);
 return `<div class="card row" style="margin-bottom:14px"><select data-ch="smK"><option value="">Alle Stellen</option>${STAFF.map(r=>`<option value="${r[0]}" ${f.k===r[0]?'selected':''}>${r[1]}</option>`).join('')}</select>
 <select data-ch="smCo"><option value="">Alle Länder</option><option value="free" ${f.co==='free'?'selected':''}>Nur vereinslos</option>${COUNTRIES.map(c=>`<option value="${c.c}" ${f.co===c.c?'selected':''}>${c.n}</option>`).join('')}</select>
 <label class="small">Qualität ab <input type="number" data-ch="smQ" value="${f.q}" min="0" max="99" style="width:72px"></label><label class="small"><input type="checkbox" data-ch="smO" ${f.open?'checked':''}> nur wechselbereit</label><span class="small mu">${list.length} Treffer</span></div>
 <div class="card scroll"><table><thead><tr><th>Stelle</th><th>Name</th><th class="num">Alter</th><th>Verein</th><th>Qualität</th><th class="num">Gehalt</th><th class="num">Vertrag</th><th>Wechsel</th><th class="num">Ablöse ca.</th><th></th></tr></thead><tbody>
 ${shown.map(s=>{const w=stWill(s);const role=STAFF.find(r=>r[0]===s.k)[1];const cur=G.staff[s.k];return `<tr><td><b>${role}</b>${cur&&cur.cl===G.uc?`<div class="small mu">bei uns: Q ${cur.q}</div>`:''}</td><td>${esc(s.n)}</td><td class="num">${s.a}</td><td class="small">${s.cl>=0?`<span class="row" style="gap:5px;flex-wrap:nowrap">${badge(C(s.cl),16)}${esc(C(s.cl).name)}</span>`:'<span class="tag g">vereinslos</span>'}</td><td>${sbar(s.q)}</td><td class="num">${fmtM(s.w)}</td><td class="num">${s.cl>=0?s.c:'–'}${s.cl>=0&&s.c<=G.y?' <span class="tag y">läuft aus</span>':''}</td><td><span class="tag ${w===2?'g':w===1?'y':'r'}">${WILL_L[w]}</span></td><td class="num">${s.cl>=0?fmtM(stRef(s)):'–'}</td><td>${w===0?'':`<button class="btn sm ${s.deal?'on':'red'}" data-a="smOpen" data-v="${s.id}">${s.cl<0?'Verpflichten':s.deal?'Vertrag':'Abwerben'}</button>`}</td></tr>`}).join('')||'<tr><td colspan="10" class="mu">Keine passenden Mitarbeiter.</td></tr>'}</tbody></table></div>
 <p class="small mu">Wechselbereitschaft hängt von Vereinsgröße und Liga, Restlaufzeit und Gehalt ab. Bei Vereinen wird zuerst die Entschädigung verhandelt, danach der Vertrag mit dem Mitarbeiter. Vereinslose kosten keine Ablöse.</p>`}
function smModal(id,msg){const s=(G.smk||[]).find(x=>x.id===id);if(!s)return closeModal();const role=STAFF.find(r=>r[0]===s.k);const cur=G.staff[s.k];const d=s.deal&&s.deal.exp>=G.step?s.deal:null;const free=s.cl<0;const dem=stDem(s);const t=s.tk;
 const contract=`<div class="cgrid" style="margin:0"><div><div class="cfrow"><span>Jahresgehalt</span>${mIn('sm_w',dem,140)}</div><div class="cfrow"><span>Laufzeit</span><select id="sm_y">${[1,2,3,4].map(y=>`<option value="${y}" ${y===2?'selected':''}>${y} Jahr${y>1?'e':''} (bis ${G.y+y-1})</option>`).join('')}</select></div></div>
  <div>${cur&&cur.cl===G.uc?`<p class="small" style="margin:0 0 6px">Bisher: <b>${esc(cur.n)}</b> (Q ${cur.q}, bis ${cur.c})</p><label class="small"><input type="radio" name="smold" value="0" checked> freistellen – Abfindung ${fmtM(niceRound(Math.max(0,cur.c-G.y+1)*cur.w*.5))}</label><br>${!free?`<label class="small"><input type="radio" name="smold" value="1"> im Gegenzug an ${esc(C(s.cl).name)} abgeben (ohne Abfindung, wenn er gut genug ist)</label>`:''}`:'<p class="small mu" style="margin:0">Die Stelle ist bei uns unbesetzt.</p>'}
  <p class="small mu" style="margin:6px 0 0">Forderung etwa ${fmtM(dem)} pro Jahr · Geduld <span style="color:var(--acc);letter-spacing:2px">${'●'.repeat(Math.max(0,s.pat||0))}</span></p></div></div>
  <div style="margin-top:8px">${sbForm('smb',null,dem)}</div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn red" data-a="smSign" data-v="${s.id}">Vertrag anbieten</button></div>`;
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${role[1]}: ${esc(s.n)}</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">${s.a} Jahre · Qualität ${s.q} · ${free?'vereinslos':'bei '+esc(C(s.cl).name)+', Vertrag bis '+s.c+', '+fmtM(s.w)+'/Jahr'} · <span class="tag ${stWill(s)===2?'g':'y'}">${WILL_L[stWill(s)]}</span></p>
 ${msg?`<div class="card" style="margin-bottom:10px;font-style:italic">${esc(msg)}</div>`:''}
 <div class="card">${free?`<h3 style="margin:0 0 8px">Vertrag</h3>${contract}`:`
  <div class="negstep ${d?'done':'cur'}"><span class="nsn">1</span><div style="flex:1"><h3 style="margin:0 0 6px;display:block">Entschädigung mit ${badge(C(s.cl),18)} ${esc(C(s.cl).name)}</h3>${d?`<p style="margin:0"><span class="tag g">Einigung</span> <b>${fmtM(d.fee)}</b> · gilt noch ${Math.max(1,d.exp-G.step+1)} Wochen</p>`:`<div class="row">${mIn('sm_f',stRef(s),140)}<button class="btn red" data-a="smClub" data-v="${s.id}">Angebot an ${esc(C(s.cl).name)}</button><span class="small mu">Richtwert ${fmtM(stRef(s))}${t&&t.n?' · noch '+(3-t.n)+' Versuch'+(3-t.n>1?'e':''):''}</span></div>`}</div></div>
  <div class="negstep ${d?'cur':'wait'}"><span class="nsn">2</span><div style="flex:1"><h3 style="margin:0 0 6px;display:block">Vertrag mit ${esc(s.n)}</h3>${d?contract:'<p class="small mu" style="margin:0">Erst nach der Einigung mit dem Verein.</p>'}</div></div>`}</div>`,true)}
Object.assign(ACT,{stMk:v=>{closeModal();UI.stt2='markt';UI.smf={k:v,q:0,co:'',open:false};ACT.nav('staff')},stt2:v=>{UI.stt2=v;renderAll()},smOpen:v=>smModal(+v),
 smClub:v=>{const r=stClubNeg(+v,num('#sm_f'));save();smModal(+v,r.msg)},
 smSign:v=>{const sw=document.querySelector('input[name=smold]:checked');const r=stPoach(+v,num('#sm_w'),+$('#sm_y').value,sw&&sw.value==='1',sbRead('smb'));save();if(r.end){closeModal();toast(r.msg);renderAll()}else smModal(+v,r.msg)},
 stfRej:v=>{const[k,i]=v.split(':');staffReject(k,+i);save();toast('Bewerber abgelehnt – ein neuer meldet sich in 1–2 Wochen.');staffModal(k)},
 soAcc:v=>{stOffAcc(+v);save();toast('Wechsel bestätigt.');renderAll()},soRej:v=>{toast(stOffRej(+v));save();renderAll()},soRaise:v=>{toast(stOffRaise(+v));save();renderAll()},soCnt:v=>{toast(stOffCnt(+v,num('#so'+v)));save();renderAll()}});
Object.assign(CH,{ydest:v=>{G.ydest=v;save();renderAll()},smK:v=>{UI.smf.k=v;renderAll()},smCo:v=>{UI.smf.co=v;renderAll()},smQ:v=>{UI.smf.q=+v||0;renderAll()},smO:(v,el)=>{UI.smf.open=el.checked;renderAll()}});

Object.assign(ACT,{wsg:v=>{const[k,i]=v.split(':');const T=G.int.comp[k];const box=document.getElementById('wsgbox');if(T&&box)box.innerHTML=ntGroupBox(T,k,+i,NTN(UC().c))}});
// ---------- Stadionneubau (Oberfläche) ----------
function nbSVG(prog,cap){const w=520,k=clamp(cap/81000,.05,1),h=30+k*110;const p=clamp(prog,0,1);const tiers=cap>40000?3:cap>12000?2:1;let s='';
 const sh=Math.min(1,p/.75);for(let t=0;t<tiers;t++){const th=h/tiers*Math.max(0,Math.min(1,sh*tiers-t));if(th<=0)continue;const y0=170-t*h/tiers,y=y0-th;s+=`<path d="M${40-t*14} ${y0} L${70+t*10} ${y} L${w-70-t*10} ${y} L${w-40+t*14} ${y0}Z" fill="${p<.4?'#8a8f98':['#2b3442','#323d4d','#3a4759'][t]}" stroke="#000"/>`}
 if(p>=.75)s+=`<path d="M30 ${170-h-10} Q${w/2} ${170-h-40-(p-.75)*40} ${w-30} ${170-h-10}" fill="none" stroke="#cfd6df" stroke-width="${4+Math.round((p-.75)*40)}"/>`;
 const crane=p<.95?`<g stroke="#f2b705" stroke-width="4"><line x1="${w-110}" y1="185" x2="${w-110}" y2="25"/><line x1="${w-200}" y1="30" x2="${w-60}" y2="30"/><line x1="${w-150}" y1="30" x2="${w-150}" y2="${80+40*(1-p)}" stroke-width="1.5"/></g>`:'';
 return `<svg class="stadium" viewBox="0 0 ${w} 200" aria-hidden="true"><rect width="${w}" height="200" fill="#0d1420"/><rect y="170" width="${w}" height="30" fill="${p<.9?'#6b4f2a':'#2b7a35'}"/>${s}${crane}${p<.1?'<text x="260" y="120" fill="#fff" font-size="16" text-anchor="middle" opacity=".7">Baugrube</text>':''}</svg>`}
function nbDef(){return {site:'rand',cap:Math.max(10000,Math.round(Math.max(UC().cap*1.4,12000)/1000)*1000),steh:20,loge:3,pk:{dach:true},mode:'std',name:'',eq:0,loan:0,lyrs:20,anl:0,sp:null,spo:null,city:null}}
function nbHTML(){const nb=G.nb;
 if(nb&&nb.phase==='build'){const prog=1-nb.wl/nb.weeks;const o=nb.o;const bc=niceRound(nb.cost*.04);
  return `<div class="grid g2"><div class="card">${nbSVG(prog,o.cap)}<div class="cpbar" style="margin-top:10px"><i style="width:${Math.round(prog*100)}%;background:var(--acc)"></i></div><p style="margin:6px 0 0"><b>${Math.round(prog*100)} %</b> fertig · noch <b>${nb.wl}</b> Wochen · „${esc(nb.name)}“</p></div>
  <div class="card"><h3>Baustelle</h3>${[['Plätze',fmtN0(o.cap)],['Standort',NB_SITE[o.site][0]],['Bauweise',NB_MODE[o.mode][0]],['Baukosten',fmtM(nb.cost)],['Baukonto (Kredit, Sponsor, Zuschuss)',fmtM(nb.acct||0)+' · danach aus der Vereinskasse'],['Ausweichstadion',nb.away?fmtN0(nbAwayCap())+' Plätze, Miete je Heimspiel':'– (altes Stadion in Betrieb)']].map(([a,b])=>`<div class="cprow"><span>${a}</span><b>${b}</b></div>`).join('')}
   <div class="small" style="margin:8px 0">${NB_MS.map(([f,t],i)=>`<div>${i<nb.ms?'✅':'⬜'} ${Math.round(f*100)} % – ${esc(t)}</div>`).join('')}</div>
   ${nb.ev.length?`<h3 style="margin-top:8px">Ereignisse</h3><div class="small">${nb.ev.slice(0,5).map(x=>`<div>• ${esc(x)}</div>`).join('')}</div>`:''}
   ${nb.cond?`<p class="small mu">Auflage der Stadt: ${esc(nb.cond)}</p>`:''}
   <div class="row" style="margin-top:10px"><button class="btn" data-a="nbBoost" ${nb.boost===nb.ms?'disabled':''}>Zusatzschichten (${fmtM(bc)}, 3–5 Wochen schneller)</button><span class="small mu">einmal pro Bauabschnitt</span></div></div></div>${nbFinHTML()}`}
 const o=UI.nbo||(UI.nbo=nbDef());if(!o.spo)o.spo=nbSpOffers(o.cap);const c=nbCost(o);const done=nb&&nb.phase==='done';
 const chip=(a,v,cur,l)=>`<button class="btn sm ${cur===v?'on':''}" data-a="${a}" data-v="${v}">${l}</button>`;const r=nbLoanRate();
 return `${done?`<div class="card" style="margin-bottom:14px"><span class="tag g">Eröffnet ${seasonLbl(nb.yOpen)}</span> „${esc(stadName())}“ – ${fmtN0(UC().cap)} Plätze. Ein weiterer Neubau ist möglich, lohnt sich aber erst in vielen Jahren.</div>`:''}
 <div class="grid g2"><div class="card"><h3>Planung</h3>
  <div class="small" style="margin-bottom:6px"><b>Grundstück</b></div><div class="ytinv" style="grid-template-columns:1fr;margin:0 0 10px">${Object.entries(NB_SITE).map(([k,v])=>`<button class="ytg ${o.site===k?'on':''}" data-a="nbSite" data-v="${k}"><span><b>${v[0]}</b><span class="small mu">${v[1]}</span></span></button>`).join('')}</div>
  <div class="cfrow"><span>Plätze: <b id="nb_capl">${fmtN0(o.cap)}</b></span><input type="range" id="nb_cap" min="10000" max="80000" step="1000" value="${o.cap}" style="flex:1"></div>
  <div class="cfrow"><span>Stehplätze: <b id="nb_stehl">${o.steh} %</b></span><input type="range" id="nb_steh" min="0" max="60" step="1" value="${o.steh}" style="flex:1"></div>
  <div class="cfrow"><span>Logen und VIP: <b id="nb_logel">${o.loge} %</b></span><input type="range" id="nb_loge" min="1" max="8" step="1" value="${o.loge}" style="flex:1"></div>
  <p class="small mu" style="margin:0 0 8px">Sitzplätze: der Rest. Viele Stehplätze sorgen für Stimmung, Logen für Umsatz.</p>
  <div class="small" style="margin-bottom:6px"><b>Ausstattung</b></div><div style="display:grid;gap:4px;margin-bottom:10px">${Object.entries(NB_PK).map(([k,v])=>`<label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-ch="nbPk" data-k="${k}" ${o.pk[k]?'checked':''}><span><b>${v[0]}</b> <span class="small mu">– ${v[1]} · ${v[3]?fmtM(v[3]):'je Platz'}</span></span></label>`).join('')}</div>
  <div class="cfrow"><span>Bauweise</span><span class="chips">${Object.entries(NB_MODE).map(([k,v])=>chip('nbMode',k,o.mode,v[0])).join('')}</span></div><p class="small mu" style="margin:0 0 8px">${NB_MODE[o.mode][1]}.</p>
  <div class="cfrow"><span>Name</span><input type="text" id="nb_name" value="${esc(o.name)}" placeholder="${esc(UC().name)} Arena" style="flex:1" ${o.sp!=null?'disabled':''}><button class="btn sm" data-a="nbVote">Fan-Abstimmung</button></div>${o.sp!=null?`<p class="small mu" style="margin:0">Der Name gehört dem Namenssponsor: <b>${esc(o.spo[o.sp].n)} Arena</b>.</p>`:''}</div>
 <div class="card"><h3>Finanzierung</h3>
  <div class="cfrow"><span>Eigenkapital <span class="small mu">(Kasse ${fmtM(UC().money)})</span></span>${mIn('nb_eq',o.eq,140,stepFor(c.tot/20))}</div>
  <div class="cfrow"><span>Baukredit <span class="small mu">(max. 60 %, ${r.toLocaleString('de-DE')} % Zins)</span></span>${mIn('nb_loan',o.loan,140,stepFor(c.tot/20))}</div>
  <div class="cfrow"><span>Laufzeit</span><select id="nb_lyrs" data-ch="nbLyrs">${[10,15,20,25].map(y=>`<option value="${y}" ${o.lyrs===y?'selected':''}>${y} Jahre</option>`).join('')}</select></div>
  <div class="cfrow"><span>Fan-Anleihe <span class="small mu">(4 % Zins, 7 Jahre, max. ${fmtM(nbAnlMax())})</span></span>${mIn('nb_anl',o.anl,140,stepFor(nbAnlMax()/10))}</div>
  <div class="small" style="margin:8px 0 4px"><b>Namenssponsor (Vorauszahlung)</b></div>${o.spo.map((s,i)=>`<label class="cfrow" style="cursor:pointer"><span><input type="radio" name="nbsp" data-ch="nbSp" value="${i}" ${o.sp===i?'checked':''}> ${esc(s.n)} Arena <span class="small mu">${s.yrs} Jahre</span></span><b>${fmtM(s.amt)}</b></label>`).join('')}<label class="cfrow" style="cursor:pointer"><span><input type="radio" name="nbsp" data-ch="nbSp" value="-1" ${o.sp==null?'checked':''}> ohne Namenssponsor</span><b>–</b></label>
  <div class="small" style="margin:8px 0 4px"><b>Zuschuss der Stadt</b></div>${o.city&&o.city.amt?`<div class="cfrow"><span>${fmtM(o.city.amt)} <span class="small mu">– ${esc(o.city.cond)}</span></span><span>${o.city.acc?'<span class="tag g">angenommen</span>':`<button class="btn sm on" data-a="nbCityAcc">Annehmen</button>${o.city.neg?'':' <button class="btn sm" data-a="nbCityMore">Mehr fordern</button>'}`}</span></div>`:o.city&&o.city.no?'<p class="small mu" style="margin:0">Die Stadt gibt keinen Zuschuss.</p>':'<button class="btn sm" data-a="nbCity">Zuschuss beantragen</button>'}
  <h3 style="margin-top:12px">Kalkulation</h3><div id="nbsum"></div>
  <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn red" data-a="nbGo">Bauantrag beim Vorstand einreichen</button></div></div></div>${nbFinHTML()}`}
function nbFinHTML(){const a=[];if(G.nbl)a.push(['Stadionkredit',fmtM(G.nbl.amt)+' · '+G.nbl.r.toLocaleString('de-DE')+' % · '+fmtM(G.nbl.ann)+'/Jahr bis '+(G.nbl.y0+G.nbl.yrs-1)]);if(G.nba)a.push(['Fan-Anleihe',fmtM(G.nba.amt)+' · Rückzahlung '+(G.nba.y0+G.nba.yrs)]);if(G.stLock)a.push(['Namensrechte',G.stLock.sp+' bis '+G.stLock.until]);
 const h=G.stdhist||[];if(!a.length&&!h.length)return '';return `<div class="card" style="margin-top:14px"><h3>Verpflichtungen und Chronik</h3>${a.map(([x,y])=>`<div class="cprow"><span>${x}</span><b>${esc(y)}</b></div>`).join('')}${h.length?`<div class="small" style="margin-top:6px">${h.slice(0,8).map(x=>`<div>${seasonLbl(x.y)}: ${esc(x.t)}</div>`).join('')}</div>`:''}</div>`}
function nbRead(){const o=UI.nbo;if(!o)return;const g=id=>document.getElementById(id);if(g('nb_cap'))o.cap=+g('nb_cap').value;if(g('nb_steh'))o.steh=+g('nb_steh').value;if(g('nb_loge'))o.loge=+g('nb_loge').value;if(g('nb_eq'))o.eq=num(g('nb_eq'));if(g('nb_loan'))o.loan=num(g('nb_loan'));if(g('nb_anl'))o.anl=num(g('nb_anl'));if(g('nb_name'))o.name=g('nb_name').value;if(g('nb_lyrs'))o.lyrs=+g('nb_lyrs').value}
function nbSum(){const el=document.getElementById('nbsum');if(!el||!UI.nbo)return;nbRead();const o=UI.nbo;const c=nbCost(o);const cl=UC();
 ['cap','steh','loge'].forEach(k=>{const l=document.getElementById('nb_'+k+'l');if(l)l.textContent=k==='cap'?fmtN0(o.cap):o[k]+' %'});
 const sp=o.sp!=null?o.spo[o.sp].amt:0,city=o.city&&o.city.acc?o.city.amt:0;const fin=o.eq+o.loan+o.anl+sp+city;const cov=fin/c.tot;
 const r=nbLoanRate();const ann=nbAnn(o.loan,r,o.lyrs||20)+Math.round(o.anl*.04);
 const L=UL();const mood=.55+G.fan/100*.6;const site=NB_SITE[o.site][4];const dem=cl.fb*mood*1.15*(1+site);const att=Math.min(o.cap*.97,dem);const ap=(c.steh*L.pr*.75+c.sitz*L.pr*1.15+c.loge*L.pr*5*(o.pk.biz?1.2:1))/o.cap;
 const games=Math.max(15,Math.round((L.ids.length-1)));const revNew=att*ap*games+(o.pk.museum?(cl.fb*.6+G.fan*150)*G.sched.length:0);const curAtt=Math.min(cl.cap,cl.fb*mood);const revOld=curAtt*cl.price*games;
 const up=(o.cap*1.2+c.loge*4)*(o.pk.solar?.7:1)*G.sched.length,upOld=(cl.cap*1.2+std().c.loge*4)*G.sched.length;const gain=revNew-revOld-(up-upOld);
 const row=(l,v,col)=>`<div class="cprow"><span>${l}</span><b style="${col?'color:'+col:''}">${v}</b></div>`;
 el.innerHTML=row('Tribünen und Plätze',fmtM(c.seats))+row('Ausstattung',fmtM(c.pk))+(c.land?row('Grundstück',fmtM(c.land)):'')+(c.demo?row('Abriss',fmtM(c.demo)):'')+`<div class="cprow tot"><span>Baukosten gesamt</span><b>${fmtM(c.tot)}</b></div>`+row('Bauzeit','ca. '+c.weeks+' Wochen')+
  `<div class="cprow"><span>Finanzierung</span><b style="color:${cov>=1?'var(--ok)':'var(--acc2)'}">${fmtM(fin)} (${Math.round(cov*100)} %)</b></div><div class="cpbar"><i style="width:${Math.min(100,cov*100)}%;background:${cov>=1?'var(--ok)':'var(--acc2)'}"></i></div>`+
  row('Belastung pro Jahr (Kredit, Anleihe)',fmtM(ann))+row('Zuschauer pro Heimspiel (Schätzung)',fmtN0(att)+' ('+Math.round(att/o.cap*100)+' %)')+row('Mehreinnahmen pro Saison',(gain>=0?'+':'')+fmtM(gain),gain>=0?'var(--ok)':'var(--acc2)')+row('Amortisation',gain>0?'ca. '+Math.max(1,Math.round(c.tot/gain))+' Jahre':'kaum')}
document.addEventListener('input',e=>{if(e.target.id&&e.target.id.startsWith('nb_'))nbSum()});
const NB_VOTE=n=>pick([n+' Arena','Stadion am '+pick(['Fluss','Park','Bahnhof','Ring','Berg']),n.split(' ').slice(-1)[0]+'-Park','Arena '+pick(['Nord','Süd','Ost','West']),'Fanstadion '+n.split(' ').slice(-1)[0]]);
Object.assign(ACT,{sstt:v=>{UI.sstt=v;renderAll()},nbSite:v=>{nbRead();UI.nbo.site=v;renderAll()},nbMode:v=>{nbRead();UI.nbo.mode=v;renderAll()},
 nbVote:()=>{nbRead();UI.nbo.name=NB_VOTE(UC().name);toast('Die Fans haben abgestimmt: „'+UI.nbo.name+'“');renderAll()},
 nbCity:()=>{nbRead();toast(nbCityAsk(UI.nbo,false));renderAll()},nbCityMore:()=>{nbRead();toast(nbCityAsk(UI.nbo,true));renderAll()},nbCityAcc:()=>{nbRead();UI.nbo.city.acc=1;renderAll()},
 nbGo:()=>{nbRead();const m=nbStart(UI.nbo);if(m)return toast(m);UI.nbo=null;save();toast('Der Vorstand genehmigt den Neubau!');renderAll()},
 nbBoost:()=>{const m=nbBoost();toast(m||'Zusatzschichten laufen.');save();renderAll()}});
Object.assign(CH,{nbPk:(v,el)=>{nbRead();UI.nbo.pk[el.dataset.k]=el.checked;renderAll()},nbSp:v=>{nbRead();UI.nbo.sp=+v<0?null:+v;renderAll()},nbLyrs:v=>{nbRead();UI.nbo.lyrs=+v;nbSum()}});

// ---------- Entwicklungsbericht (Oberfläche) ----------
const DEV_G=[['kmp','Kampfmannschaft'],['u23','U23'],['yth','Nachwuchs'],['loan','Verliehen']];
const devTabs=R=>DEV_G.filter(([k])=>k==='kmp'||k==='yth'||(R.rows[k]&&R.rows[k].length)).map(([k,l])=>[k,l+' · '+R.rows[k].length]);
const devG=R=>UI.devg&&R.rows[UI.devg]&&(UI.devg==='kmp'||UI.devg==='yth'||R.rows[UI.devg].length)?UI.devg:'kmp';
function devBody(R,g,sortK){const rows=R.rows[g]||[];const st=R.st[g]||{n:0,avg0:0,avg1:0,up:0,down:0,v0:0,v1:0};const kd=sortK||UI.devs||'d';
 const sorted=rows.slice().sort((a,b)=>kd==='d'?((b.d??-99)-(a.d??-99)):kd==='s'?b.s1-a.s1:kd==='a'?a.a-b.a:kd==='t'?b.t-a.t:POSORD[a.p]-POSORD[b.p]);
 const delta=x=>x.d==null?'<span class="tag">neu</span>':x.d>0?`<b style="color:var(--ok)">▲ +${x.d.toLocaleString('de-DE')}</b>${x.d>=4?' <span class="tag g">⭐ Durchbruch</span>':''}`:x.d<0?`<b style="color:var(--acc2)">▼ ${x.d.toLocaleString('de-DE')}</b> <span class="small mu">${esc(x.why)}</span>`:'<span class="mu">±0</span>';
 const bar=x=>`<div class="devbar"><i style="width:${clamp(x.s1,0,100)}%"></i>${x.s0!=null?`<em style="left:${clamp(x.s0,0,100)}%"></em>`:''}</div>`;
 const cur=G.devH&&G.devH[0]===R;const P2=id=>G.P[id]||G.Y[id];
 const act=x=>{if(!cur)return '';const p=P2(x.id);if(!p)return '';if(g==='kmp'&&resOn()&&!p.res&&p.cl===G.uc)return `<button class="btn sm" data-a="devAct" data-v="down:${x.id}">↓ U23</button>`;if(g==='u23'&&p.res)return `<button class="btn sm" data-a="devAct" data-v="up:${x.id}">↑ 1. Mannschaft</button>`;
  if(g==='yth'&&G.Y[x.id]){let b='';if(p.a>=16)b+=`<button class="btn sm" data-a="devAct" data-v="kmp:${x.id}">Kampfmannschaft</button> `;if(p.a>=17&&resOn())b+=`<button class="btn sm" data-a="devAct" data-v="u23:${x.id}">U23</button>`;return b}return ''};
 const th=(k,l,c)=>`<th class="${c||''}"><button class="sorth ${kd===k?'on':''}" data-a="devSort" data-v="${k}">${l}</button></th>`;
 return `<div class="grid g3" style="gap:10px;margin-bottom:10px"><div class="spk"><div class="small mu">Stärke im Schnitt</div><b>${st.avg0.toFixed(1)} → ${st.avg1.toFixed(1)}</b><div class="small" style="color:${st.avg1>=st.avg0?'var(--ok)':'var(--acc2)'}">${st.avg1>=st.avg0?'+':''}${(st.avg1-st.avg0).toFixed(1)}</div></div>
  <div class="spk"><div class="small mu">Aufsteiger / Absteiger</div><b><span style="color:var(--ok)">▲ ${st.up}</span> · <span style="color:var(--acc2)">▼ ${st.down}</span></b><div class="small mu">von ${st.n} Spielern</div></div>
  <div class="spk"><div class="small mu">${g==='yth'?'Spieler':'Marktwert'}</div><b>${g==='yth'?st.n:fmtM(st.v0)+' → '+fmtM(st.v1)}</b>${g==='yth'?'':`<div class="small" style="color:${st.v1>=st.v0?'var(--ok)':'var(--acc2)'}">${st.v1>=st.v0?'+':''}${fmtM(st.v1-st.v0)}</div>`}</div></div>
 <div class="scroll" style="max-height:420px"><table><thead><tr>${th('p','Pos')}<th>Name</th>${th('a','Alter','num')}<th class="num">vorher</th>${th('s','jetzt','num')}<th style="min-width:110px"></th>${th('d','Veränderung')}${th('t','Talent')}<th class="num">Einsätze</th>${g==='yth'?'':'<th class="num">Marktwert</th>'}<th></th></tr></thead><tbody>
 ${sorted.map(x=>`<tr class="click" data-a="${G.P[x.id]?'player':''}" data-v="${x.id}"><td>${posTag(x.p)}</td><td><b>${esc(x.n)}</b></td><td class="num">${x.a}</td><td class="num">${x.s0!=null?Math.round(x.s0):'–'}</td><td class="num"><b>${Math.round(x.s1)}</b></td><td>${bar(x)}</td><td>${delta(x)}</td><td style="white-space:nowrap"><span class="stars" style="--v:${x.t/5*100}%">★★★★★</span></td><td class="num">${x.apps}</td>${g==='yth'?'':`<td class="num small">${x.v0!=null&&x.v1!==x.v0?`<span style="color:${x.v1>=x.v0?'var(--ok)':'var(--acc2)'}">${x.v1>=x.v0?'+':''}${fmtM(x.v1-x.v0)}</span>`:'–'}</td>`}<td style="white-space:nowrap">${act(x)}</td></tr>`).join('')||'<tr><td colspan="11" class="mu">Keine Spieler.</td></tr>'}</tbody></table></div>`}
function devHL(R){const c=(i,l,x,sub)=>`<div class="spk"><div class="small mu">${i} ${l}</div><b>${x?esc(x.n):'–'}</b><div class="small mu">${x?sub(x):''}</div></div>`;const H=R.hl;
 const up=['kmp','u23','yth'].map(g=>H.up[g]?[g,H.up[g]]:null).filter(Boolean);
 return `<div class="grid g4yt" style="gap:10px;margin-bottom:10px">${up.map(([g,x])=>c('🚀','Größte Verbesserung · '+DEV_G.find(y=>y[0]===g)[1],x,x=>(x.d>0?'+':'')+x.d.toLocaleString('de-DE')+' auf '+Math.round(x.s1))).join('')}
  ${c('📉','Größter Rückschritt',H.down&&H.down.d<0?H.down:null,x=>x.d.toLocaleString('de-DE')+' · '+esc(x.why))}${c('💎','Talent des '+(R.kind==='W'?'Halbjahres':'Jahres'),H.tal,x=>'+'+x.d.toLocaleString('de-DE')+' bei '+x.t.toLocaleString('de-DE')+' Sternen')}</div>
  ${H.stag.length?`<div class="card" style="margin:0 0 10px;border-color:#e0a100"><b>⚠️ Stagniert:</b> ${H.stag.map(x=>`${esc(x.n)} (${x.a} J., ${x.d>0?'+':''}${x.d.toLocaleString('de-DE')}, ${x.apps} Einsätze)${resOn()&&G.P[x.id]&&!G.P[x.id].res&&G.devH[0]===R?` <button class="btn sm" data-a="devAct" data-v="down:${x.id}">↓ U23</button>`:''}`).join(' · ')}<div class="small mu">Mehr Spielpraxis würde helfen – in der U23 kommen junge Spieler regelmäßig zum Einsatz.</div></div>`:''}
  ${R.tips.length?`<div class="card" style="margin:0 0 10px"><b>Hinweise des Trainerstabs</b><ul class="small" style="margin:6px 0 0;padding-left:18px">${R.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}`}
function devTitle(R){return (R.kind==='W'?'Entwicklungsbericht Hinrunde ':'Entwicklungsbericht Saison ')+seasonLbl(R.y)}
function devModal(R){if(!R)return renderAll();UI.devR=R;const g=devG(R);
 modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">📈 ${devTitle(R)}</h2><button class="btn sm" data-a="close">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">Veränderung der Stärke seit Saisonbeginn${R.kind==='W'?' (Hinrunde)':''} – für Kampfmannschaft${R.rows.u23.length?', U23':''}, Nachwuchs${R.rows.loan&&R.rows.loan.length?' und verliehene Spieler':''}.</p>
 ${devHL(R)}<div style="margin-bottom:8px">${subnav(devTabs(R),g,'devg')}</div><div id="devbody">${devBody(R,g)}</div>
 <div class="row" style="margin-top:12px;justify-content:space-between"><label class="small"><input type="checkbox" data-ch="devOff" ${G.devOff?'checked':''}> Bericht nicht mehr automatisch anzeigen (bleibt unter Kader → Entwicklung)</label><button class="btn red" data-a="close">Weiter</button></div>`,true)}
function devHTML(){const H=G.devH||[];if(!H.length)return '<div class="card"><p class="mu" style="margin:0">Der erste Entwicklungsbericht erscheint zur Winterpause.</p></div>';const R=H.find(x=>x.y+x.kind===UI.devsel)||H[0];const g=devG(R);
 return `<div class="card" style="margin-bottom:12px"><div class="chips">${H.map(x=>`<button class="btn sm ${x===R?'on':''}" data-a="devSel" data-v="${x.y}${x.kind}">${x.kind==='W'?'Winter':'Saisonende'} ${seasonLbl(x.y)}</button>`).join('')}</div></div>
 <h3>📈 ${devTitle(R)}</h3>${devHL(R)}<div style="margin-bottom:8px">${subnav(devTabs(R),g,'devg')}</div><div class="card">${devBody(R,g)}</div>`}
Object.assign(ACT,{devg:v=>{UI.devg=v;if(document.querySelector('#modal #devbody'))return devModal(UI.devR);renderAll()},devSort:v=>{UI.devs=v;if(document.querySelector('#modal #devbody'))return devModal(UI.devR);renderAll()},devSel:v=>{UI.devsel=v;renderAll()},
 devAct:v=>{const[a,id]=v.split(':');const n=+id;let m='';if(a==='down')m=resToRes(n)||'In die U23 geschickt.';else if(a==='up')m=resToFirst(n)||'In die 1. Mannschaft geholt.';else if(a==='kmp')m=promoteYouth(n)||'In die Kampfmannschaft geholt.';else if(a==='u23')m=resFromYouth(n)||'In die U23 geholt.';toast(m);save();
  const btn=document.querySelector(`[data-a=devAct][data-v="${v}"]`);if(btn&&/geschickt|geholt/.test(m))btn.replaceWith(Object.assign(document.createElement('span'),{className:'tag g',textContent:'erledigt'}));if(!document.querySelector('#modal #devbody'))renderAll()}});
Object.assign(CH,{devOff:(v,el)=>{G.devOff=el.checked;save()}});

// ---------- Vertragsfenster für Mitarbeiter und Trainer (wie bei Spielern) ----------
function sbForm(pre,bo,w){const ex=sbExp();bo=bo||{};const st=k=>stepFor(w*.5);
 return `<div class="card boni2"><h3 style="margin:0 0 4px">Prämien <span class="small mu" style="font-family:inherit;text-transform:none;font-weight:400">– zählen mit dem erwarteten Wert zum Gesamtpaket</span></h3><table class="botab"><thead><tr><th>Prämie</th><th class="num">erwartet</th><th>Betrag (€)</th><th class="num">≈ pro Saison</th></tr></thead><tbody>
 ${SBONI.map(([k,n,d])=>`<tr><td><b>${n}</b><div class="small mu">${d}</div></td><td class="num small">${k==='hg'?'einmalig':Math.round((ex[k]||0)*100)+' % Chance'}</td><td style="white-space:nowrap">${mIn(pre+'_'+k,k==='hg'?0:(bo[k]||0),110,st(k))}</td><td class="num small" id="${pre}_e_${k}">–</td></tr>`).join('')}</tbody></table></div>`}
function sbRead(pre){const o={};for(const[k]of SBONI){const el=document.getElementById(pre+'_'+k);if(el)o[k]=num(el)}return o}
// opt: {pre,title,sub,pat,msg,w,yrs,yrsOpts,ref,refLbl,mode:'dem'|'off',go,goV,close,extra}
function ctPkModal(opt,show){UI.ctpk=opt;(show||modal)(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${opt.title}</h2><button class="btn sm" data-a="${opt.close}">✕</button></div>
 <p class="mu" style="margin:4px 0 10px">${opt.sub}${opt.pat!=null?` · Geduld <span style="color:var(--acc);letter-spacing:2px">${'●'.repeat(Math.max(0,opt.pat))}</span>`:''}</p>
 ${opt.msg?`<div class="card" style="margin-bottom:10px;font-style:italic">${esc(opt.msg)}</div>`:''}
 <div class="cgrid"><div class="card"><h3 style="margin:0 0 8px">Grundvertrag</h3><div class="cfrow"><span>Jahresgehalt</span>${mIn(opt.pre+'_w',opt.w,150)}</div>
  <div class="cfrow"><span>Laufzeit</span><select id="${opt.pre}_y">${opt.yrsOpts.map(([y,l])=>`<option value="${y}" ${y===opt.yrs?'selected':''}>${l}</option>`).join('')}</select></div>${opt.extra||''}</div>
  <div class="card"><div class="cpsum" data-ctpk="1"><h3 style="margin:0 0 8px">Gesamtpaket</h3><div id="${opt.pre}_sum"></div></div></div></div>
 ${sbForm(opt.pre,opt.bo,opt.w)}
 <div class="row" style="margin-top:12px;justify-content:flex-end">${opt.btns||''}<button class="btn" data-a="${opt.close}">Abbrechen</button><button class="btn red" data-a="${opt.go}" data-v="${opt.goV||''}">${opt.goL||'Vertrag anbieten'}</button></div>`,true);ctPkSum()}
function ctPkSum(){const o=UI.ctpk;if(!o)return;const el=document.getElementById(o.pre+'_sum');if(!el)return;const w=num('#'+o.pre+'_w');const yrs=+($('#'+o.pre+'_y')||{}).value||2;const bo=sbClean(sbRead(o.pre));const ex=sbExp();
 for(const[k]of SBONI){const c=document.getElementById(o.pre+'_e_'+k);if(!c)continue;const v=bo[k]||0;c.textContent=!v?'–':k==='hg'?fmtM(v/Math.max(1,yrs))+' /J.':fmtM(v*(ex[k]||0))}
 const bv=sbVal(bo,yrs);const tot=w+bv;const ref=o.ref*(o.mode==='dem'?(1+Math.max(0,yrs-2)*.02):1);const r=ref?tot/ref:1;
 let col,vd;if(o.mode==='dem'){col=r>=1.02?'var(--ok)':r>=.95?'#d99a00':'var(--acc2)';vd=r>=1.02?'sollte reichen':r>=.95?'knapp – kann klappen':'zu wenig'}else{col=r<=1.03?'var(--ok)':r<=1.15?'#d99a00':'var(--acc2)';vd=r<=1.03?'im Rahmen des Angebots':r<=1.15?'über dem Angebot – Verhandlungssache':'deutlich zu hoch'}
 el.innerHTML=`<div class="cprow"><span>Jahresgehalt</span><b>${fmtM(w)}</b></div><div class="cprow"><span>Prämien (erwarteter Wert)</span><b>${fmtM(bv)}</b></div><div class="cprow tot"><span>Paket pro Jahr</span><b>${fmtM(tot)}</b></div><div class="cprow"><span>${o.refLbl}</span><b>${fmtM(niceRound(ref))}</b></div>
  <div class="cpbar"><i style="width:${Math.min(100,r*100/(o.mode==='dem'?1:1.3))}%;background:${col}"></i><em style="left:${Math.min(100,(o.mode==='dem'?100/Math.max(1,r):100/1.3))}%"></em></div><div class="small" style="color:${col};font-weight:700;margin-top:4px">${Math.round(r*100)} % ${o.mode==='dem'?'der Forderung':'des Angebots'} · ${vd}</div>${bo.hg?`<div class="small mu" style="margin-top:4px">Handgeld ${fmtM(bo.hg)} wird sofort fällig.</div>`:''}`}
document.addEventListener('input',e=>{if(UI.ctpk&&e.target.id&&e.target.id.startsWith(UI.ctpk.pre+'_'))ctPkSum()});
document.addEventListener('change',e=>{if(UI.ctpk&&e.target.id&&e.target.id.startsWith(UI.ctpk.pre+'_'))ctPkSum()});
// Mitarbeiter: Einstellung und Verlängerung
function staffNegModal(kind,k,i,res){const o=staffNegTarget(kind,k,i);const role=STAFF.find(x=>x[0]===k);const show=kind==='hire'?modal2:modal;
 if(res&&res.end)return show(`<h2 style="margin:0 0 8px">${res.ok?'Einigung erzielt!':'Keine Einigung'}</h2><p>${esc(res.msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn on" data-a="stfNok" autofocus>OK</button></div>`);
 if(!o)return closeModal();const dem=kind==='hire'?o.dem:o.edem;const pat=kind==='hire'?o.pat:o.epat;
 ctPkModal({pre:'sn',title:(kind==='hire'?'Einstellungsgespräch':'Vertragsverlängerung')+': '+esc(o.n),sub:role[1]+' · '+o.a+' Jahre · Qualität '+o.q+(kind==='ext'?' · bisher '+fmtM(o.w)+'/Jahr bis '+o.c:''),pat,msg:res&&res.msg,w:dem,yrs:2,
  yrsOpts:[1,2,3,4].map(y=>[y,y+' '+(y>1?'Jahre':'Jahr')+' (bis '+((kind==='ext'?Math.max(o.c,G.y):G.y-1)+y)+')']),ref:dem,refLbl:'Forderung etwa',mode:'dem',bo:kind==='ext'?o.bo:null,go:'stfNgo',goV:kind+':'+k+':'+i,close:kind==='hire'?'ctClose':'close'},show)}
Object.assign(ACT,{stfNgo:v=>{const[kind,k,i]=v.split(':');const r=staffNeg(kind,k,+i,num('#sn_w'),+$('#sn_y').value,sbRead('sn'));save();staffNegModal(kind,k,+i,r)}});
// Eigener Vertrag mit dem Vorstand
function mcModal(msg,end){const m=G.mc;if(end)return modal(`<h2 style="margin:0 0 8px">${end.ok?'Einigung erzielt!':'Keine Einigung'}</h2><p>${esc(end.msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn on" data-a="mcOk" autofocus>OK</button></div>`);
 if(!m||!m.off)return closeModal();if(m.pat==null)m.pat=3;const o=m.off;
 ctPkModal({pre:'mcn',title:'Dein Vertrag: Verhandlung mit dem Vorstand',sub:'Bisher '+fmtM(m.w)+' pro Jahr bis '+seasonLbl(m.y)+' · Vertrauen des Vorstands '+G.conf,pat:m.pat,msg,w:o.w,yrs:o.yrs,
  yrsOpts:[1,2,3,4,5].map(y=>[y,y+' '+(y>1?'Jahre':'Jahr')+' (bis '+seasonLbl(Math.max(m.y,G.y)+y)+')']),ref:o.w+sbVal(o.bo||{},o.yrs),refLbl:'Angebot des Vorstands ('+o.yrs+' J.)',mode:'off',bo:o.bo,go:'mcGo',goL:'Forderung stellen',close:'close',
  btns:`<button class="btn on" data-a="mcYes">Angebot so annehmen</button>`,extra:`<p class="small mu" style="margin:6px 0 0">Das Angebot: <b>${fmtM(o.w)}</b> pro Jahr für <b>${o.yrs} Jahre</b>. Mit hohem Vertrauen ist mehr drin – längere Laufzeiten gibt der Vorstand nur, wenn er dir sehr vertraut.</p>`})}
Object.assign(ACT,{mcNeg:()=>mcModal(),mcGo:()=>{const r=mcNeg(num('#mcn_w'),+$('#mcn_y').value,sbRead('mcn'));save();if(r.end)return mcModal(null,r);mcModal(r.msg)},mcOk:()=>{closeModal();renderAll()}});

function sqWarnHTML(mini){const is=squadIssues();if(!is.length)return '';return `<div class="card" style="margin:${mini?'12px 0 0':'0 0 14px'};border-left:4px solid var(--acc);background:#fff4f2"><b>⚠️ Kaderwarnung</b><ul style="margin:6px 0 0;padding-left:20px">${is.map(t=>`<li class="small">${esc(t)}</li>`).join('')}</ul><div class="row" style="margin-top:8px;gap:6px"><button class="btn sm red" data-a="nav" data-v="transfer">Zum Transfermarkt</button><button class="btn sm" data-a="nav" data-v="nachwuchs">Nachwuchs</button>${resOn()?'<button class="btn sm" data-a="sqU23">U23</button>':''}</div></div>`}
function trbHTML(){if(!G.trb)return '';const t=G.trb;const left=trbLeft();const tot=t.v+t.sale;const pct=tot?Math.min(100,t.used/tot*100):100;
 return `<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div style="flex:1 1 260px"><div class="small mu">Transferbudget ${seasonLbl(G.y)} (vom Vorstand freigegeben)</div><div class="big">${fmtM(left)} <span class="small mu">frei</span></div>
 <div class="bar" style="margin:8px 0 4px;height:8px"><i style="width:${pct}%;background:${pct>85?'var(--acc)':'var(--ok)'}"></i></div><div class="small mu">Rahmen ${fmtM(t.v)} · aus Verkäufen +${fmtM(t.sale)} · ausgegeben ${fmtM(t.used)}${trbPb()?' · davon '+fmtM(trbPb().v)+' nur für '+esc(pname(P(trbPb().pid))):''}</div></div>
 <div style="text-align:right">${t.ask?'<span class="small mu">Budgetanfrage in diesem Fenster bereits gestellt</span>':`<button class="btn sm" data-a="trbAsk" ${windowOpen()?'':'disabled'}>Mehr Budget beantragen</button>`}<div class="small mu" style="margin-top:6px;max-width:260px">Verkäufe erhöhen das Budget um die Hälfte der Ablöse. Zur Winterpause legt der Vorstand neu fest.</div></div></div></div>`}
function sdProfHTML(on){const p=sdProf();const st=on?'':'opacity:.55;pointer-events:none';const sel='style="margin-top:4px;font-size:13px;min-height:32px;padding:3px 6px"';
 return `<div class="row" style="gap:6px;margin-top:6px;${st}"><select data-ch="sdpos" ${sel}><option value="auto" ${p.pos==='auto'?'selected':''}>Position: wo es fehlt</option>${POS.map(k=>`<option value="${k}" ${p.pos===k?'selected':''}>${k} · ${POSN[k]}</option>`).join('')}</select>
 <select data-ch="sdage" ${sel}>${[21,23,25,27,29,31,34].map(a=>`<option value="${a}" ${p.age===a?'selected':''}>bis ${a} Jahre</option>`).join('')}</select>
 <select data-ch="sdmin" ${sel}><option value="0" ${!p.min?'selected':''}>Stärke: Verstärkung</option>${[55,60,65,70,75,80,85].map(v=>`<option value="${v}" ${p.min===v?'selected':''}>Stärke ab ${v}</option>`).join('')}</select>
 <select data-ch="sdshare" ${sel}>${[25,50,75,100].map(v=>`<option value="${v}" ${p.share===v?'selected':''}>${v} % des Budgets</option>`).join('')}</select>
 <select data-ch="sdmax" ${sel}>${[1,2,3,4].map(v=>`<option value="${v}" ${p.max===v?'selected':''}>max. ${v} je Fenster</option>`).join('')}</select></div>`}
Object.assign(ACT,{sqU23:()=>{UI.scr='kader';UI.kt='u23';renderAll()},trbAsk:()=>{const r=trbAsk();save();renderAll();toast(r.msg)}});
Object.assign(CH,{sdpos:v=>{sdProf().pos=v;save()},sdage:v=>{sdProf().age=+v;save()},sdmin:v=>{sdProf().min=+v;save()},sdshare:v=>{sdProf().share=+v;save()},sdmax:v=>{sdProf().max=+v;save()}});
function rvHTML(m){const v=UI.rv||'shots';const LC=liveCols(m);const ui=m.s[0].cid===G.uc?0:1;
 if(v==='flow')return vzFlowSVG(m,LC)+`<p class="small mu" style="margin:6px 0 0">${VZCAP.flow}</p>`;
 const pid=v==='heat'&&UI.rvp?+UI.rvp:null;const inner=v==='shots'?vzShotsSVG(m,pitchCols(m)):vzHeatSVG(m,ui,pid);
 return `<div class="mpitch2" style="max-width:640px;margin:0 auto"><svg viewBox="-3 -3 111 74">${PITCH_SVG}${inner}</svg></div><p class="small mu" style="margin:6px 0 0">${VZCAP[v]}${v==='heat'?' – '+(pid!=null?esc(pname(P(pid))):'ganze Mannschaft'):''}${v==='shots'?' '+esc(C(m.s[0].cid).name)+' spielt nach rechts.':''}</p>`}
Object.assign(ACT,{lvv:v=>{UI.lv=v;const t=$('#lvtabs');if(t)t.innerHTML=lvTabs();if(v==='live'){const box=$('#lview');if(!$('#lp')){box.innerHTML=lvPitch(UI.m);lvInit(UI.m)}else{$('#lvz').innerHTML='';$('#lpl').style.opacity=1;$('#lball').style.opacity=1}drawLive()}else lvView()},
 lhl:()=>{UI.hl=!UI.hl;const b=$('#lhlb');if(b)b.classList.toggle('on',UI.hl)},
 rvv:v=>{UI.rv=v;document.querySelectorAll('[data-a=rvv]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));const s=$('#rvp');if(s)s.style.display=v==='heat'?'':'none';$('#rvz').innerHTML=rvHTML(UI.m)}});
Object.assign(CH,{rvp:v=>{UI.rvp=v;$('#rvz').innerHTML=rvHTML(UI.m)}});
// ---------- Taktik-Oberfläche ----------
const TACF=[['s','Spielweise',Object.entries(STYLE)],['tp','Tempo',[[0,'ruhig'],[1,'normal'],[2,'hoch']]],['br','Breite',[[0,'eng'],[1,'normal'],[2,'breit']]],['sh','Abschlüsse',[[0,'herausspielen'],[1,'oft schießen']]],
 ['pr','Pressing',[[0,'tief'],[1,'mittel'],[2,'hoch']]],['li','Abwehrlinie',[[0,'tief'],[1,'normal'],[2,'hoch']]],['e','Zweikampfhärte',EINS.map((t,i)=>[i,t])],['bv','Nach Ballverlust',[[0,'zurückziehen'],[1,'Gegenpressing']]]];
function segHTML(k,opts,cur){return `<div class="seg">${opts.map(([v,t])=>`<button class="btn sm ${String(cur)===String(v)?'on':''}" data-a="tacSet" data-v="${k}:${v}">${t}</button>`).join('')}</div>`}
function tacEff(t){const sw={kurz:0,fluegel:1,lang:2,konter:3}[t.s]||0;const c=v=>Math.round(clamp(v,4,100));
 return{ch:c([50,55,52,46][sw]+[-6,0,8][t.tp]+(t.sh?7:0)+[0,3,6][t.pr]+(t.bv?4:0)),q:c([56,50,46,58][sw]+(t.sh?-12:4)+[2,0,-4][t.tp]+(t.br===2?2:0)),
  ri:c(30+[0,8,18][t.li]+(t.ab?-4:0)+[-6,0,6][t.pr]+(t.bv?5:0)+[0,0,4][t.e]),kr:c(30+[-8,0,12][t.tp]+[-6,0,10][t.pr]+(t.bv?12:0)+[0,3,8][t.e]),ka:c(20+[0,12,42][t.e])}}
function tacNotes(t){const n=[];if(t.li===2&&!t.ab)n.push('Hohe Linie ohne Abseitsfalle: Schnelle Stürmer des Gegners werden gefährlich.');if(t.tp===2&&t.bv)n.push('Hohes Tempo und Gegenpressing: stark, aber in englischen Wochen müde Beine.');if(t.sh)n.push('Oft schießen: mehr Abschlüsse, aber weniger Tore pro Schuss.');if(t.s==='konter'&&t.li===2)n.push('Konter mit hoher Linie passt schlecht zusammen.');if(t.s==='fluegel'&&t.br===2)n.push('Flügelspiel und breites Spiel ergänzen sich gut.');if(t.s==='kurz'&&t.br===0)n.push('Kurzpass durch die enge Mitte stärkt das Mittelfeld.');return n.join(' ')}
function tacBoard(t){const line=[16,24,33][t.li]+(t.ab?3:0),wide=[.7,.85,1][t.br],push=t.s==='konter'?-4:0;const pz=[[78,25],[62,41],[45,58]][t.pr];
 const F=[[6,34],[20,10],[18,26],[18,42],[20,58],[38,12],[36,28],[36,40],[38,56],[54,28],[54,40]];
 return `<svg viewBox="-2 -2 109 72" style="width:100%;display:block;border-radius:8px;background:var(--grass)">${PITCH_SVG.replace(/<rect x="-3"[^>]*>/,'')}<rect x="${pz[0]}" y="2" width="${pz[1]}" height="64" fill="#ffd166" opacity=".2"/><line x1="${line}" y1="4" x2="${line}" y2="64" stroke="#ffd166" stroke-width=".5" stroke-dasharray="1.2 1"/>${F.map(([x,y],i)=>{const X=i?x+(line-24)*(1-x/90)+push:x;const Y=34+(y-34)*(i?wide:1);return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="2" fill="var(--acc)" stroke="#fff" stroke-width=".4"/>`}).join('')}</svg>`}
const TIDEAS=[['Ausgewogen','Solide in allen Bereichen',{s:'kurz',tp:1,br:1,sh:0,pr:1,li:1,ab:0,e:1,bv:0}],['Ballbesitz','Kurzpass, Geduld, eng',{s:'kurz',tp:0,br:0,sh:0,pr:1,li:1,ab:0,e:1,bv:1}],['Gegenpressing','Hoch, schnell, intensiv',{s:'kurz',tp:2,br:1,sh:1,pr:2,li:2,ab:1,e:1,bv:1}],
 ['Konter','Tief stehen, schnell umschalten',{s:'konter',tp:2,br:1,sh:0,pr:0,li:0,ab:0,e:1,bv:0}],['Flügelspiel','Breit, viele Flanken',{s:'fluegel',tp:1,br:2,sh:0,pr:1,li:1,ab:0,e:1,bv:0}],['Mauern','Kompakt, hart, wenig Risiko',{s:'lang',tp:0,br:0,sh:0,pr:0,li:0,ab:0,e:2,bv:0}]];
const TROWS={mb:[['s','Spielweise',[['kurz','Kurzpass'],['fluegel','Flügel'],['lang','Lang'],['konter','Konter']]],['tp','Tempo',[[0,'ruhig'],[1,'normal'],[2,'hoch']]],['br','Breite',[[0,'eng'],[1,'normal'],[2,'breit']]],['sh','Abschlüsse',[[0,'herausspielen'],[1,'oft schießen']]]],
 gb:[['pr','Pressing',[[0,'tief'],[1,'mittel'],[2,'hoch']]],['li','Abwehrlinie',[[0,'tief'],[1,'normal'],[2,'hoch']]],['ab','Abseitsfalle',[[0,'aus'],[1,'an']]],['e','Zweikampf',EINS.map((t,i)=>[i,t])],['bv','Ballverlust',[[0,'zurückziehen'],[1,'Gegenpressing']]]]};
const tIdea=t=>TIDEAS.findIndex(x=>Object.keys(x[2]).every(k=>String(x[2][k])===String(k==='ab'?(t.ab?1:0):t[k])));
function tacCardHTML(cl){const t=tacN(cl.tac,cl);const e=tacEff(t);const tab=UI.tt||'mb';const ci=tIdea(t);
 const lbl=(k,g)=>{const r=TROWS[g].find(x=>x[0]===k);const v=k==='ab'?(t.ab?1:0):t[k];const o=r[2].find(x=>String(x[0])===String(v));return o?o[1]:''};
 const short=g=>TROWS[g].slice(0,2).map(([k])=>lbl(k,g)).join(' · ');
 const bar=(l,v,c)=>`<div class="mt2"><span>${l}</span><div class="bar"><i style="width:${v}%;background:${c}"></i></div><b class="num">${v}</b></div>`;
 const rows=TROWS[tab].map(([k,l,opts])=>{const v=k==='ab'?(t.ab?1:0):t[k];return `<div class="trow"><span>${l}</span><div class="sg">${opts.map(([x,n])=>`<button class="${String(v)===String(x)?'on':''}" data-a="tacSet" data-v="${k}:${x}">${n}</button>`).join('')}</div></div>`}).join('');
 return `<div class="card" style="margin-bottom:14px"><h3>Mannschaftstaktik</h3>
 <div class="small mu" style="margin:-2px 0 6px">1 · Spielidee wählen – setzt alle Regler auf einmal</div>
 <div class="ideas">${TIDEAS.map(([n,d],i)=>`<button class="idea ${i===ci?'on':''}" data-a="tacIdea" data-v="${i}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
 <div class="small mu" style="margin:14px 0 6px">2 · Feinjustierung</div>
 <div class="tac2"><div><div class="ttabs"><button class="${tab==='mb'?'on':''}" data-a="tacTab" data-v="mb">⚽ Mit Ball <small>${short('mb')}</small></button><button class="${tab==='gb'?'on':''}" data-a="tacTab" data-v="gb">🛡️ Gegen den Ball <small>${short('gb')}</small></button></div>${rows}</div>
 <div class="tboard">${tacBoard(t)}<div class="small mu" style="margin-top:4px">Gelb gestrichelt: Abwehrlinie · gelbe Fläche: Pressing</div></div><div class="teff"><div class="small mu" style="margin-bottom:4px">Wirkung</div>${bar('Eigene Chancen',e.ch,'var(--ok)')}${bar('Konter-Risiko',e.ri,'var(--acc)')}${bar('Kraftverbrauch',e.kr,'var(--warn)')}<p class="small mu" style="margin:8px 0 0">${ci>=0?'Spielidee: <b>'+TIDEAS[ci][0]+'</b>. ':'Eigene Mischung. '}${tacNotes(t)}</p></div></div></div>`}
const PI_AB={TW:{o:['KRZ','WEIT']},AV:{o:['HIN','AV','OFF']},IV:{o:['SIC','RIS']},DM:{o:['ABS','B2B','SPM']},ZM:{o:['ABS','B2B','SPM']},OM:{o:['SPM','HSP']},FL:{o:['FLA','INN']},ST:{o:['ZSP','KON','F9']}};
function piCur(cl,id,pos){return Object.assign({},PI_DEF[pos]||{},(cl.pi||{})[id]||{})}
function piChanged(cl,id,pos){const c=piCur(cl,id,pos),d=PI_DEF[pos]||{};return Object.keys(c).some(k=>k==='md'?c.md>0:c[k]!==d[k])}
function piCardHTML(cl){const lay=formOf(cl);const ks=cl.xi.map((id,k)=>id!=null?k:-1).filter(k=>k>=0);if(!ks.length)return '';
 if(UI.pis==null||!ks.includes(UI.pis))UI.pis=ks.find(k=>lay[k][0]!=='TW')??ks[0];const k=UI.pis;const id=cl.xi[k];const p=P(id);const pos=lay[k][0];const ins=piCur(cl,id,pos);
 const dots=ks.map(j=>{const pid=cl.xi[j];const ps=lay[j][0];const c=piCur(cl,pid,ps);const x=lay[j][1]*.68,y=103-lay[j][2]*1.05;const sel=j===k;const mod=piChanged(cl,pid,ps);const ab=(PI_AB[ps]&&PI_AB[ps].o[c.o])||ps;
  return `<g class="pidot" data-a="piSel" data-v="${j}" role="button" aria-label="${esc(pname(P(pid)))}"><circle cx="${x}" cy="${y}" r="3.6" fill="${sel?'#ffd166':'var(--acc)'}" stroke="${mod?'#ffd166':'#fff'}" stroke-width="${mod?1.1:.5}"/><text x="${x}" y="${y+1.05}" text-anchor="middle" font-size="2.5" font-weight="700" fill="${sel?'#412402':'#fff'}">${ab}</text><text x="${x}" y="${y+7.4}" text-anchor="middle" font-size="3.1" fill="#fff">${esc(P(pid).l)}</text>${c.md?`<text x="${x+3.6}" y="${y-2.6}" font-size="3" fill="#ffd166">◎</text>`:''}</g>`}).join('');
 const btns=(key,vs)=>`<div class="sg">${vs.map((v,j)=>`<button class="${ins[key]===j?'on':''}" data-a="piBtn" data-v="${id}:${key}:${j}">${v}</button>`).join('')}</div>`;
 const opts=(PI_OPT[pos]||[]).map(([key,l,vs])=>`<div class="tlab">${l}</div>${btns(key,vs)}`).join('');
 const md=pos==='TW'?'':`<div class="tlab">Manndeckung</div>${btns('md',['keine','Spielmacher','Torjäger'])}`;
 const nmod=ks.filter(j=>piChanged(cl,cl.xi[j],lay[j][0])).length;
 return `<div class="card"><h3>Spieleranweisungen <span class="small mu">${nmod?nmod+' mit eigener Anweisung':'alle mit Standardrolle'}</span></h3><div class="pigrid">
 <div><svg viewBox="-2 -2 72 109" class="pipitch" aria-label="Startelf mit Rollen"><rect x="-2" y="-2" width="72" height="109" fill="var(--grass)"/><g stroke="#eef7ee" stroke-width=".35" fill="none" opacity=".85"><rect x="0" y="0" width="68" height="105"/><line x1="0" y1="52.5" x2="68" y2="52.5"/><circle cx="34" cy="52.5" r="9.15"/><rect x="13.85" y="88.5" width="40.3" height="16.5"/><rect x="13.85" y="0" width="40.3" height="16.5"/></g>${dots}</svg><div class="small mu" style="margin-top:4px">Spieler anklicken · gelber Rand = eigene Anweisung · ◎ Manndeckung</div></div>
 <div><div class="row" style="gap:8px;flex-wrap:nowrap">${posTag(pos)}<b style="font-size:16px">${esc(pname(p))}</b></div><div class="small mu">${esc(piRoleName(pos,ins))} · Stärke ${Math.round(p.s)}</div>${opts}${md}<p class="small mu" style="margin:10px 0 0">${piExplain(pos,ins)}</p>
 ${nmod?'<button class="btn sm" data-a="piReset" style="margin-top:8px">Alle auf Standard zurücksetzen</button>':''}</div></div></div>`}
function piRoleName(pos,ins){const o=(PI_OPT[pos]||[])[0];return o?o[2][ins.o]||'':''}
function piExplain(pos,ins){const t={TW:['Spielt kurz auf die Abwehr.','Schlägt lange Bälle nach vorne.'],AV:['Bleibt hinten: sicherer, aber weniger Flanken.','Normale Rolle.','Geht mit nach vorne: mehr Flanken und Vorlagen, Lücken hinten.'],IV:['Sicherer Aufbau.','Riskanter Aufbau: stärkt das Mittelfeld, etwas anfälliger.'],
 DM:['Absicherer: stärkt die Abwehr, kaum Offensive.','Box-to-Box: läuft viel, schießt öfter.','Spielmacher: viele Vorlagen laufen über ihn.'],ZM:['Absicherer: stärkt die Abwehr, kaum Offensive.','Box-to-Box: läuft viel, schießt öfter.','Spielmacher: viele Vorlagen laufen über ihn.'],
 OM:['Spielmacher: viele Vorlagen laufen über ihn.','Hängende Spitze: schießt öfter, weniger Vorlagen.'],FL:['Bleibt an der Linie und flankt.','Zieht nach innen und schließt selbst ab.'],ST:['Zielspieler: Anspielstation für Flanken und lange Bälle.','Konterstürmer: lauert auf Ballgewinne, stark mit Konterspiel.','Falsche Neun: lässt sich fallen, legt mehr auf.']}[pos]||[];
 let x=t[ins.o]||'';if(ins.md)x+=' Manndeckung: nimmt dem Gegenspieler viel Einfluss, kostet etwas eigene Offensive.';return x}
function tkGet(cl){const a=tkAuto(cl);cl.tk=cl.tk||{};for(const k of ['ec','fs','el','pso']){const n=k==='pso'?5:3;let cur=(cl.tk[k]||[]).filter(id=>cl.sq.includes(id));if(!cur.length)cur=a[k].slice(0,n);cl.tk[k]=cur.slice(0,n)}return cl.tk}
const SPT={ec:['Ecken',0,3],fs:['Freistöße',0,3],el:['Elfmeter',2,3],pso:['Elfmeterschießen',2,5]};
function spCardHTML(cl){const tk=tkGet(cl);const t=tacN(cl.tac,cl);const k=SPT[UI.sptk]?UI.sptk:'ec';const[nm,si,max]=SPT[k];const lbl=si===2?'Elfmeter':'Standards';
 const sub=x=>{const f=tk[x][0];const v=x==='ec'?['kurz','Fünfer','langer Pfosten'][t.ec]+' · ':x==='fs'?['direkt','flanken'][t.fs]+' · ':'';return v+(f!=null&&P(f)?esc(P(f).l):'–')};
 const tabs=`<div class="ttabs sptabs">${Object.entries(SPT).map(([x,[n]])=>`<button class="${x===k?'on':''}" data-a="spTab" data-v="${x}">${n}<small>${sub(x)}</small></button>`).join('')}</div>`;
 const exe=k==='ec'?`<div class="trow"><span>Ausführung</span><div class="sg">${[[0,'kurz'],[1,'in den Fünfer'],[2,'langer Pfosten']].map(([v,n])=>`<button class="${t.ec===v?'on':''}" data-a="tacSet" data-v="ec:${v}">${n}</button>`).join('')}</div></div>`
  :k==='fs'?`<div class="trow"><span>Ausführung</span><div class="sg">${[[0,'direkt aufs Tor'],[1,'flanken']].map(([v,n])=>`<button class="${t.fs===v?'on':''}" data-a="tacSet" data-v="fs:${v}">${n}</button>`).join('')}</div></div>`:'';
 const list=tk[k].map((id,i)=>{const p=P(id);const v=skv(p)[si];return `<div class="tkrow"><span class="mu">${i+1}.</span><span class="tkn">${posTag(p.p)} ${esc(p.l)}</span><div class="bar"><i style="width:${v}%;background:var(--warn)"></i></div><b class="num">${v}</b><button class="ib" data-a="tkUp" data-v="${k}:${i}" title="nach oben" ${i?'':'disabled'}>↑</button><button class="ib" data-a="tkDel" data-v="${k}:${i}" title="entfernen" ${tk[k].length>1?'':'disabled'}>✕</button></div>`}).join('');
 const cand=cl.sq.map(P).filter(p=>!tk[k].includes(p.id)&&p.p!=='TW'&&!p.ln).sort((a,b)=>skv(b)[si]-skv(a)[si]).slice(0,5);
 const heads=k==='ec'||k==='fs'?`<div class="tlab">Kopfballstärkste im Strafraum</div>${hdPool({slots:formOf(cl).map(x=>x[0]),xi:cl.xi,cid:cl.id,tac:t}).map(([id])=>P(id)).sort((a,b)=>skv(b)[1]-skv(a)[1]).slice(0,3).map(p=>`<div class="cdrow"><span class="tkn">${posTag(p.p)} ${esc(p.l)}</span><b class="num">${skv(p)[1]}</b></div>`).join('')}`:'';
 return `<div class="card"><h3>Standards &amp; Elfmeter</h3>${tabs}${exe}<div class="spgrid"><div><div class="tlab">Schützen in Reihenfolge${tk[k].length<max?` <span class="small">(${tk[k].length}/${max})</span>`:''}</div>${list}<p class="small mu" style="margin:6px 0 0">Zahl: ${lbl}wert. Fällt der Erste aus, schießt der Nächste.</p></div>
 <div><div class="tlab">Beste Kandidaten · ${lbl}</div>${cand.map(p=>`<div class="cdrow"><span class="tkn">${posTag(p.p)} ${esc(p.l)}</span><b class="num">${skv(p)[si]}</b><button class="ib" data-a="tkAdd" data-v="${k}:${p.id}" title="hinzufügen">+</button></div>`).join('')}${heads}</div></div></div>`}
function skHTML(p){if(talentHidden(p))return '<span class="mu">? · ? · ? <span class="small">(scouten)</span></span>';const v=skv(p);return `<span title="Standards ${v[0]}, Kopfball ${v[1]}, Elfmeter ${v[2]}">${v.map(x=>`<b style="color:${x>=75?'var(--ok)':x<45?'var(--acc2)':'inherit'}">${x}</b>`).join(' · ')}</span>`}
Object.assign(ACT,{spTab:v=>{UI.sptk=v;renderAll()},tkUp:v=>{const[k,i]=v.split(':');const l=tkGet(UC())[k];const j=+i;if(j>0)[l[j-1],l[j]]=[l[j],l[j-1]];save();renderAll()},tkDel:v=>{const[k,i]=v.split(':');const l=tkGet(UC())[k];if(l.length>1)l.splice(+i,1);save();renderAll()},tkAdd:v=>{const[k,id]=v.split(':');const l=tkGet(UC())[k];const max=SPT[k][2];if(l.length>=max)l.pop();l.push(+id);save();renderAll()},tacTab:v=>{UI.tt=v;renderAll()},tacIdea:v=>{const cl=UC();const t=tacN(cl.tac,cl);Object.assign(t,TIDEAS[+v][2]);tacSync(t);save();renderAll()},piSel:v=>{UI.pis=+v;renderAll()},piBtn:v=>{const[id,k,x]=v.split(':');const cl=UC();cl.pi=cl.pi||{};const o=cl.pi[id]||(cl.pi[id]={});o[k]=+x;save();renderAll()},piReset:()=>{UC().pi={};save();renderAll()},tacSet:v=>{const[k,x]=v.split(':');const t=tacN(UC().tac,UC());t[k]=k==='s'?x:+x;tacSync(t);save();renderAll()}});
Object.assign(CH,{piSet:(v,el)=>{const[id,k]=el.dataset.k.split(':');const cl=UC();cl.pi=cl.pi||{};const o=cl.pi[id]||(cl.pi[id]={});o[k]=+v;save();renderAll()},
 tkSet:(v,el)=>{const[k,i]=el.dataset.k.split(':');const tk=tkGet(UC());const id=+v;const j=tk[k].indexOf(id);if(j>=0&&j!==+i)tk[k][j]=tk[k][+i];tk[k][+i]=id;save();renderAll()},
 ltI:v=>{if(v==='')return;const m=UI.m,i=m.s[0].cid===G.uc?0:1;if(UI.duel){duelCmd('tac',{f:'idea',v:+v});return}Object.assign(m.s[i].tac,TIDEAS[+v][2]);tacSync(m.s[i].tac);m.rate();tacPanel()},
 ltX:(v,el)=>{const m=UI.m,i=m.s[0].cid===G.uc?0:1;const k=el.dataset.k;if(UI.duel){duelCmd('tac',{f:k,v:k==='s'?v:+v});return}m.s[i].tac[k]=k==='s'?v:+v;tacSync(m.s[i].tac);m.rate()}});
function trIcons(p){if(talentHidden(p))return '';const t=ptraits(p);const b=(k,n)=>{const d=TRAITS[k];return `<span class="trb ${n?'n':''}" title="${d[1]}: ${d[2]}">${d[0]}</span>`};const h=t.pos.map(k=>b(k)).concat(t.neg.map(k=>b(k,1)));return h.length?`<span class="trset">${h.join('')}</span>`:''}
function trCard(p){if(talentHidden(p))return `<div class="small mu" style="margin-top:10px">Stärken und Schwächen: unbekannt – Spieler scouten lassen.</div>`;const t=ptraits(p);if(!t.pos.length&&!t.neg.length)return `<div class="small mu" style="margin-top:10px">Keine besonderen Stärken oder Schwächen.</div>`;
 const c=(k,n)=>{const d=TRAITS[k];return `<span class="trc ${n?'n':''}" title="${d[2]}">${d[0]} ${d[1]}</span>`};return `<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">${t.pos.map(k=>c(k)).join('')}${t.neg.map(k=>c(k,1)).join('')}</div>`}
// ---------- Anzeige-Einstellungen (pro Browser) ----------
function PREF(){if(UI._pref)return UI._pref;let p={};try{p=JSON.parse(localStorage.getItem('ankick_prefs')||'{}')}catch(e){}if(p.v!==2){delete p.tvAll;p.v=2}UI._pref=Object.assign({vm:'2d',tv:1,tvAll:1,tvInst:0,v:2},p);return UI._pref}
function prefSave(){try{localStorage.setItem('ankick_prefs',JSON.stringify(PREF()))}catch(e){}}
function prefCardHTML(){const p=PREF();const sg=(k,opts)=>`<span class="sg">${opts.map(([v,t])=>`<button class="${String(p[k])===String(v)?'on':''}" data-a="pref" data-v="${k}:${v}">${t}</button>`).join('')}</span>`;
 return `<div class="card"><h3>Spielanzeige</h3><div class="trow"><span>Standard-Ansicht im Spiel</span>${sg('vm',[['2d','2D-Spielfeld'],['text','Text-Reportage']])}</div><div class="trow"><span>Torvideo bei Toren</span>${sg('tv',[[1,'an'],[0,'aus']])}</div><div class="trow"><span>Bei welchen Toren</span>${sg('tvAll',[[1,'alle'],[0,'nur eigene']])}</div><div class="trow"><span>Auch bei Sofortergebnis</span>${sg('tvInst',[[1,'ja'],[0,'nein']])}</div><p class="small mu" style="margin:8px 0 0">Gilt für diesen Browser. Im Spiel kannst du das Torvideo mit „🎬 Torvideo“ für das laufende Spiel ein- und ausschalten.</p></div>`}
const tvOn=()=>UI.tvm!=null?UI.tvm:!!PREF().tv;
const trEmo=p=>{if(talentHidden(p))return '';const t=ptraits(p);return t.pos.slice(0,2).map(k=>TRAITS[k][0]).join('')+(t.neg.length?' '+t.neg.slice(0,1).map(k=>TRAITS[k][0]).join(''):'')};
// ---------- Torvideo ----------
function goalShown(m){const i=UI.vg||0;const x=m.sc[i];UI.vg=i+1;if(!x||!tvOn())return;const ui=m.s[0].cid===G.uc?0:1;if(!PREF().tvAll&&x[2]!==ui)return;UI.vidOn=true;tvPlay(m,i,()=>{UI.vidOn=false})}
function tvSeq(m,list,done){const n=list.shift();if(n==null)return done();tvPlay(m,n,()=>tvSeq(m,list,done),true)}
function tvPlay(m,i,done,multi){const x=m.sc[i];const g=[0,0];for(let k=0;k<=i;k++)g[m.sc[k][2]]++;const h=C(m.s[0].cid),a=C(m.s[1].cid);const sc=x[1]!=null?P(x[1]):null;const team=C(m.s[x[2]].cid);const anon=!sc||!team||team.guest||team.lg==null||team.lg<0||team.cid>=1e5||!(team.sq||[]).includes(x[1]);
 const old=document.getElementById('tvov');if(old)old.remove();const ov=document.createElement('div');ov.id='tvov';ov.className='tvov';
 ov.innerHTML=`<div class="tvbox"><video id="tvv" src="video/tor.mp4" playsinline muted autoplay preload="auto"></video><div class="tvbar" id="tvbar"><span class="a">DER ANKICK</span><span>${esc(h.name.toUpperCase())}</span><span class="y">${g[0]} : ${g[1]}</span><span>${esc(a.name.toUpperCase())}</span><span class="s">${x[0]}.</span></div>
 <div class="tvbtns"><button class="btn sm" id="tvskip">Überspringen ✕</button>${multi?'<button class="btn sm" id="tvall">Alle überspringen</button>':''}</div></div>`;
 document.body.appendChild(ov);const v=ov.querySelector('video');let fin=false;const close=(all)=>{if(fin)return;fin=true;clearTimeout(to);ov.remove();if(all&&multi){UI._tvAbort=1}done()};
 const sw=()=>{const b=document.getElementById('tvbar');if(b&&!b.dataset.sw){b.dataset.sw=1;b.innerHTML=anon?`<span class="a">DER ANKICK</span><span class="y">TOR FÜR</span><span class="big">${esc((team?team.name:'').toUpperCase())}</span><span class="s">${x[0]}.</span>`:`<span class="a">DER ANKICK</span><span class="y">TORSCHÜTZE:</span><span class="big">${esc(pname(sc).toUpperCase())}</span><span class="t">(${esc(team.name)})${x[3]==='E'?' · Elfmeter':''}</span><span class="s">${x[0]}.</span>`}};
 v.addEventListener('timeupdate',()=>{if(v.currentTime>=6.2)sw()});v.addEventListener('ended',()=>close());v.addEventListener('error',()=>close());
 const to=setTimeout(()=>close(),12500);setTimeout(sw,6400);ov.querySelector('#tvskip').onclick=()=>close();const al=ov.querySelector('#tvall');if(al)al.onclick=()=>{fin=true;clearTimeout(to);ov.remove();done&&reportModal()};
 const p=v.play();if(p&&p.catch)p.catch(()=>{})}
// ---------- Text-Reportage ----------
const TXW=['Leichter Nieselregen','Kalter Wind pfeift durchs Stadion','Strahlender Sonnenschein','Flutlicht und klare Luft','Dichter Schneefall','Drückende Hitze','Bewölkt, aber trocken'];
function txWeather(){const mo=new Date(nowDay()).getMonth();return mo===11||mo<=1?pick([TXW[1],TXW[4],TXW[3]]):mo>=5&&mo<=7?pick([TXW[2],TXW[5],TXW[3]]):pick([TXW[0],TXW[6],TXW[3]])}
function txOn(m,t){return m.s[t].xi.filter(x=>x!=null)}
function txPl(m,t,ex){const l=txOn(m,t).filter(id=>id!==ex&&P(id).p!=='TW');return l.length?P(pick(l)):null}
function txLine(mn,cls,t){const f=$('#ltext');if(!f)return;const d=document.createElement('div');d.className='txe '+(cls||'');d.innerHTML=`<span class="m">${mn}'</span><span></span>`;d.lastChild.textContent=t;f.prepend(d)}
function txStart(m){const f=$('#ltext');if(f&&f.childElementCount)return;const h=C(m.s[0].cid),a=C(m.s[1].cid);const att=UI.fx&&UI.fx.att?UI.fx.att.n:null;
 txLine(0,'big',`Herzlich willkommen zum Spiel ${h.name} gegen ${a.name}! ${att?fmtN(att)+' Zuschauer, ':''}${txWeather()}.`);UI.TX.conf=m.isFr?null:confEnsure();confDraw(m)}
function confDraw(m,flash){const el=$('#lconf');if(!el)return;const c=UI.TX&&UI.TX.conf;if(UI.lmode!=='text'||!c||!c.length){el.innerHTML='';return}const mn=m.min;
 const sc=r=>{const g=[0,0];(r.sc||[]).forEach(x=>{if(x[0]<=mn)g[x[2]]++});return g};
 el.innerHTML=`<div class="card" style="margin-bottom:10px"><h3 style="margin-bottom:6px">Konferenz <span class="small mu">andere Plätze</span></h3>${c.map((x,i)=>{const g=sc(x.r);return `<div class="cfrow ${flash===i?'flash':''}"><span>${esc(C(x.h).name)} – ${esc(C(x.a).name)}</span><b>${g[0]}:${g[1]}</b></div>`}).join('')}</div>`}
function txPush(cls,t,delay,extra){UI.TX.q.push([cls,t,delay,extra])}
function txMinute(m){const T=UI.TX;if(!T)return;const mn=m.min;const ui=m.s[0].cid===G.uc?0:1;
 if(!T.started){T.started=1}
 const ev=m.log.slice(T.last);T.last=m.log.length;const shots=m.vz?m.vz.sh.filter(e=>e.m===mn):[];let si=0;
 const goalsNow=[];
 for(const e of ev){if(e.k==='goal'&&!/^Elfmeterschießen/.test(e.t))goalsNow.push(e.side!=null?e.side:0);
  if((e.k==='goal'||e.k==='miss')&&!/^Elfmeterschießen/.test(e.t)){const sh=shots[si++];
   if(sh&&!sh.k&&!sh.pen){const a=txPl(m,sh.t,sh.p),b=txPl(m,sh.t,sh.p);const T1=C(m.s[sh.t].cid).name;
    if(a)txPush('',pick([`${a.l} treibt den Ball nach vorne und spielt auf ${b?b.l:'den Flügel'} …`,`${T1} kombiniert sich durchs Mittelfeld, ${a.l} mit dem Steilpass …`,`Ballgewinn für ${T1}! ${a.l} schaltet schnell um …`,`${a.l} flankt von außen in den Strafraum …`]),900);
    txPush('sus',pick([`… ${pname(P(sh.p))} kommt zum Abschluss …`,`… ${pname(P(sh.p))} zieht ab …`,`… ${pname(P(sh.p))} ist frei …`]),sh.xg>.3?1500:1100)}
   else if(sh)txPush('sus','…',1200);
   txPush(e.k==='goal'?'goal':'big',e.t,e.k==='goal'?1600:1000,e.k==='goal'?{goal:1}:null)}
  else if(e.k==='pen'||e.k==='info'||e.k==='yellow'||e.k==='red'||e.k==='inj'||e.k==='half'||e.k==='end'||e.k==='sub')txPush(e.k==='half'||e.k==='end'?'big':e.k==='pen'?'big':'',e.t,e.k==='pen'?1300:800);
  else txPush('',e.t,700)}
 if(mn===45||mn===90&&!m.done){}
 if(mn===45){const tot=m.pc[0]+m.pc[1]||1;txPush('sum',`Halbzeitbilanz: Ballbesitz ${Math.round(m.pc[0]/tot*100)} : ${100-Math.round(m.pc[0]/tot*100)} %, Torschüsse ${m.s[0].shots}:${m.s[1].shots}, xG ${m.vz.xg[0].toFixed(2).replace('.',',')} : ${m.vz.xg[1].toFixed(2).replace('.',',')}.`,900)}
 if(m.done){const tot=m.pc[0]+m.pc[1]||1;txPush('sum',`Schlussbilanz: Ballbesitz ${Math.round(m.pc[0]/tot*100)} : ${100-Math.round(m.pc[0]/tot*100)} %, Torschüsse ${m.s[0].shots}:${m.s[1].shots}, aufs Tor ${m.s[0].onT}:${m.s[1].onT}, xG ${m.vz.xg[0].toFixed(2).replace('.',',')} : ${m.vz.xg[1].toFixed(2).replace('.',',')}.`,600)}
 // Konferenz
 const c=T.conf;if(c&&mn<=90)c.forEach((x,i)=>{(x.r.sc||[]).filter(g=>g[0]===mn).forEach(g=>{const tm=C(g[2]?x.a:x.h);const cnt=[0,0];(x.r.sc||[]).forEach(z=>{if(z[0]<=mn)cnt[z[2]]++});txPush('conf',`Konferenz: Tor bei ${C(x.h).name} – ${C(x.a).name}! ${pname(P(g[1]))} trifft für ${tm.name}, jetzt ${cnt[0]}:${cnt[1]}.`,900,{conf:i})})});
 // Atmosphäre
 if(!ev.length&&!UI.hl&&mn<90&&mn-T.fill>=ri(4,7)){T.fill=mn;const sd=m.vz?m.vz.pm[m.vz.pm.length-1]:0;const tn=C(m.s[sd].cid).name,on=C(m.s[1-sd].cid).name;const p=txPl(m,sd);
  txPush('',pick([`${tn} lässt den Ball geduldig laufen.`,`${on} steht tief und wartet auf Konter.`,p?`${p.l} sucht die Lücke, findet aber keinen Abnehmer.`:`${tn} drückt aufs Tempo.`,`Die Fans von ${tn} machen mächtig Stimmung.`,`Ruhige Phase im Mittelfeld, viele Zweikämpfe.`,p?`${p.l} mit einem schönen Dribbling – dann ist die Lücke zu.`:`Abstoß.`]),700)}
 if(T.q.length){T.hold={m:mn,goal:goalsNow};T.run=true;txRun(m)}}
function txRun(m){const T=UI.TX;if(!T)return;if(UI.vidOn){setTimeout(()=>txRun(m),150);return}const it=T.q.shift();if(!it){T.run=false;T.hold=null;drawLive();confDraw(m);return}
 const[cls,t,delay,ex]=it;txLine(m.min,cls,t);if(ex&&ex.goal){const s=T.hold&&T.hold.goal.shift();drawLive();goalShown(m)}if(ex&&ex.conf!=null)confDraw(m,ex.conf);
 const sp={1:1,2:1.8,4:3.4}[UI.sp]||1;setTimeout(()=>txRun(m),UI.hl&&!cls?120:Math.round(delay/sp))}
Object.assign(ACT,{lmode:v=>{UI.lmode=v;const tb=$('#lvtabs');if(tb)tb.style.display=v==='text'?'none':'';if(v==='text'&&UI.lv!=='live')ACT.lvv('live');const w=$('#lvwrap');if(w)w.classList.toggle('txt',v==='text');document.querySelectorAll('[data-a=lmode]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(v==='text'){UI.TX.last=UI.m.log.length;txStart(UI.m)}else{const L=UI.LV;if(L){L.busy=false;L.hold=null}}confDraw(UI.m);drawLive()},
 ltv:()=>{UI.tvm=!tvOn();const b=$('#ltvb');if(b){b.classList.toggle('on',UI.tvm);b.textContent='🎬 Torvideo '+(UI.tvm?'an':'aus')}},
 lsubOpen:()=>{UI.paused=true;drawLive();tacPanel();const el=$('#ltac');if(el)el.scrollIntoView({block:'nearest',behavior:'smooth'})},
 pref:v=>{const[k,x]=v.split(':');PREF()[k]=k==='vm'?x:+x;prefSave();renderAll()}});
// ---------- Auslaufende Verträge in der Kopfzeile ----------
function expPlayers(){const cl=UC();return cl.sq.map(P).filter(p=>p&&!p.ln&&p.c<=G.y).sort((a,b)=>b.s-a.s)}
function expStaff(){const o=[];for(const[k,r]of STAFF){const x=G.staff&&G.staff[k];if(x&&x.cl===G.uc&&x.c<=G.y)o.push([k,r,x])}return o.sort((a,b)=>b[2].q-a[2].q)}
function expChips(){const np=expPlayers().length,ns=expStaff().length;if(!np&&!ns)return '';const late=G.sched&&G.sched[G.step]&&(G.sched[G.step].k==='W'||G.step>G.sched.length*.45);
 return `<div class="expch">${np?`<button class="chipx ${late?'warn':''}" data-a="expOpen" data-v="pl" title="Spielerverträge, die zum Saisonende auslaufen">📝 <b>${np}</b><span class="hide-m"> Spielerverträge laufen aus</span></button>`:''}${ns?`<button class="chipx" data-a="expOpen" data-v="st" title="Mitarbeiterverträge, die zum Saisonende auslaufen">👔 <b>${ns}</b><span class="hide-m"> Mitarbeiterverträge</span></button>`:''}</div>`}
function expModal(k){const pl=k==='pl';const yr=G.y+1;
 const rows=pl?expPlayers().map(p=>`<tr><td>${posTag(p.p)}</td><td>${plink(p)}${trIcons(p)}</td><td class="num">${p.a} J.</td><td>${sbar(p.s)}</td><td class="num">${fmtM(p.w)}/J.</td><td><button class="btn sm red" data-a="expExt" data-v="pl:${p.id}">Verlängern</button></td></tr>`).join('')
  :expStaff().map(([key,r,x])=>`<tr><td><b>${esc(r)}</b></td><td>${esc(x.n)}</td><td class="num">${x.a} J.</td><td>${sbar(x.q)}</td><td class="num">${fmtM(x.w)}/J.</td><td><button class="btn sm red" data-a="expExt" data-v="st:${key}">Verlängern</button></td></tr>`).join('');
 modal(`<h2>${pl?'Auslaufende Spielerverträge':'Auslaufende Mitarbeiterverträge'}</h2><p class="small mu" style="margin:-4px 0 10px">Verträge, die zum Ende der Saison ${seasonLbl(G.y)} auslaufen – sortiert nach ${pl?'Stärke':'Qualität'}. „Verlängern“ öffnet die gewohnte Verhandlung, danach geht es hierher zurück.</p>
 ${rows?`<div class="scroll"><table><thead><tr><th>${pl?'Pos':'Stelle'}</th><th>Name</th><th class="num">Alter</th><th>${pl?'Stärke':'Qualität'}</th><th class="num">Gehalt</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p>Alle Verträge sind verlängert. 👍</p>'}
 <div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn sm" data-a="expOpen" data-v="${pl?'st':'pl'}">${pl?'👔 Zu den Mitarbeiterverträgen':'📝 Zu den Spielerverträgen'}</button><button class="btn" data-a="close">Schließen</button></div>`)}
// Spielart-Schild im Kalender
function matchTag(e){if(!e||e.o==null)return '';const k=e.c==='fr'?'fr':e.c;const lab=k==='fr'?'TESTSPIEL':k==='liga'?'LIGA':k==='cup'?(e.s||'POKAL').replace(' – ',' · ').toUpperCase():k==='eu'?(e.s||'EUROPAPOKAL').replace(/\s*·.*$/,'').toUpperCase():'';if(!lab)return '';
 const sh=k==='fr'?'TEST':k==='liga'?'LIGA':k==='cup'?'CUP':'EU';return `<span class="mtag mt-${k}" title="${esc(e.s||lab)}"><span class="hide-m">${esc(lab)}</span><span class="show-m">${sh}</span></span>`}
Object.assign(ACT,{expOpen:v=>{UI.q=UI.q.filter(f=>!f._exp);expModal(v)},expExt:v=>{const[k,id]=v.split(':');const back=()=>expModal(k);back._exp=1;UI.q.unshift(back);if(k==='pl')contractModal(+id);else staffNegModal('ext',id,0)}});
// ---------- Duell-Modus (beide online) und Bestenliste ----------
const DUEL={ms:1100,ht:10000,lead:6000};
function mul32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function dSeed(fn){const D=UI.duel;const mr=Math.random,r0=R,u=G.uc;Math.random=D.rng;R=D.rng;G.uc=-7;try{return fn()}finally{Math.random=mr;R=r0;G.uc=u}}
function dClock(t0){const e=Date.now()-t0;if(e<0)return 0;if(e<45*DUEL.ms)return Math.floor(e/DUEL.ms);if(e<45*DUEL.ms+DUEL.ht)return 45;return Math.min(90,45+Math.floor((e-45*DUEL.ms-DUEL.ht)/DUEL.ms))}
async function dApi(path,body){const r=await fetch('/api/duell/'+path,body?{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{credentials:'same-origin',cache:'no-store'});const j=await r.json().catch(()=>({}));if(j.mpOff&&!UI.dmpoff){UI.dmpoff=true;if(UI.scr==='duell'&&!UI.duel)renderAll()}if(!r.ok)throw new Error(j.error||('Fehler '+r.status));return j}
function duelTeam(cl){cl=cl||UC();if(cl.id===G.uc)ensureXI();const ids=cl.sq.filter(id=>P(id)&&!P(id).ln);const players=ids.map(id=>{const p=P(id);skv(p);trInnate(p);return JSON.parse(JSON.stringify(p))});
 const c=JSON.parse(JSON.stringify(cl));for(const k of ['hist','hi','his','news','fx','tr','ys','yh'])delete c[k];return {club:c,players}}
function duelWorld(teams,side){const W={P:{},C:[],L:{},NTA:[],NP:{},y:G?G.y:2026,step:0,sched:[],news:[],cal:{y:0,b:{},ev:[],n:0},tasks:{},staff:{},uc:side+1,duelW:1};
 teams.forEach((t,i)=>{const cid=i+1,base=(i+1)*100000,map={};t.players.forEach((p,j)=>map[p.id]=base+j+1);
  t.players.forEach(p=>{const q=JSON.parse(JSON.stringify(p));q.oid=p.oid||p.id;q.id=map[p.id];q.cl=cid;q.ln=0;W.P[q.id]=q});
  const c=JSON.parse(JSON.stringify(t.club));const mp=x=>x==null?null:(map[x]??null);c.id=cid;c.hum=1;c.lg=null;c.sq=t.players.map(p=>map[p.id]);
  c.xi=Array.isArray(c.xi)?c.xi.map(mp):null;if(c.xi&&c.xi.length!==11)c.xi=null;c.bench=(c.bench||[]).map(mp).filter(x=>x!=null);
  if(c.tk&&typeof c.tk==='object'){const tk={};for(const k in c.tk)tk[k]=Array.isArray(c.tk[k])?c.tk[k].map(mp).filter(x=>x!=null):c.tk[k];c.tk=tk}
  if(c.pi&&typeof c.pi==='object'){const pi={};for(const k in c.pi)if(map[k])pi[map[k]]=c.pi[k];c.pi=pi}
  W.C[cid]=c});return W}
// Spiel starten (vom Server oder als Probe-Duell gegen eine Testmannschaft)
function duelStart(info){if(UI.duel)return;if(UI.m){toast('Erst das laufende Spiel beenden.');return}
 save();closeModal2&&closeModal2();$('#modal').innerHTML='';UI.q=[];
 const D=UI.duel={gid:info.gid||null,local:!!info.local,real:G,side:info.side,names:info.names||['',''],t0:info.t0,ev:[],n:0,ai:0,safe:0,rng:mul32(info.seed>>>0),res:null,sent:false,delta:null,pt:0};
 G=duelWorld(info.teams,info.side);TRC.clear();
 UI.fx={h:1,a:2,fr:null};UI.lmode=PREF().vm||'2d';UI.tvm=null;UI.sp=1;UI.paused=false;UI.shown=0;
 UI.m=dSeed(()=>new Match(1,2,{nat:1,fr:1,duel:1,txt:true,live:true,neutral:true}));UI.m.isFr=true;UI.m.s.forEach(S=>S.auto=false);
 liveModal();{const bx=$('#modal .box');if(bx)bx.classList.add('induel')}duelBar();clearTimeout(UI.timer);UI.paused=false;duelPoll();loop()}
function duelBar(){const D=UI.duel;if(!D)return;let el=$('#dbar');const box=$('#modal .box');if(!box)return;if(!el){el=document.createElement('div');el.id='dbar';el.className='dbar';box.prepend(el)}
 const me=D.names[D.side]||'Du',op=D.names[1-D.side]||'Testmannschaft';const left=Math.ceil((D.t0-Date.now())/1000);
 el.innerHTML=`<b>Duell</b> · ${esc(D.side===0?me:op)} gegen ${esc(D.side===0?op:me)}${D.local?' · <span class="mu">Probe-Duell, zählt nicht für die Bestenliste</span>':''}${left>0?` · <b>Anpfiff in ${left} s</b>`:''}${D.res?` · Endstand gemeldet${D.delta!=null?` · <b>${D.delta>=0?'+':''}${D.delta} Duell-Punkte</b>`:''}`:''}`}
async function duelPoll(){const D=UI.duel;if(!D)return;clearTimeout(D.pt);
 try{if(D.local){D.safe=dClock(D.t0)}else{const j=await dApi('m/'+D.gid+'?since='+D.n);if(UI.duel!==D)return;D.ev.push(...j.ev);D.n=j.n;D.safe=j.safe;if(j.res&&D.res==null&&D.sent)D.res=j.res}}catch(e){}
 duelBar();const m=UI.m;if(m&&m.done){duelReport();return}D.pt=setTimeout(duelPoll,D.local?400:700)}
// vor jeder Spielminute: Befehle beider Seiten anwenden, die für diese Minute gelten
function duelReady(m){const D=UI.duel;const nx=m.min+1;if(nx>D.safe)return false;
 while(D.ai<D.ev.length&&D.ev[D.ai].min<=nx){const e=D.ev[D.ai++];const S=m.s[e.side];if(!S)continue;
  dSeed(()=>{if(e.k==='sub'){const ok=m.sub(e.side,+e.d.o,+e.d.n);if(e.side===D.side&&!ok)toast('Wechsel war nicht mehr möglich.')}
   else if(e.k==='tac'){if(e.d.f==='idea'&&TIDEAS[+e.d.v])Object.assign(S.tac,TIDEAS[+e.d.v][2]);else if(e.d.f&&e.d.f!=='idea')S.tac[e.d.f]=e.d.f==='s'?e.d.v:+e.d.v;tacSync(S.tac);m.rate()}})}
 return true}
async function duelCmd(k,d){const D=UI.duel;if(!D)return;try{let min;if(D.local){min=Math.max(1,dClock(D.t0)+2);D.ev.push({k,side:D.side,min,d})}else{const j=await dApi('m/'+D.gid+'/cmd',Object.assign({k},k==='sub'?{o:d.o,n:d.n}:{f:d.f,v:d.v}));min=j.min;duelPoll()}
 toast(k==='sub'?`Wechsel kommt in der ${min}. Minute.`:`Taktik gilt ab der ${min}. Minute.`)}catch(e){toast(e.message)}}
async function duelReport(){const D=UI.duel;if(!D||D.sent)return;D.sent=true;const m=UI.m;
 if(!D.local){try{const j=await dApi('m/'+D.gid+'/result',{g0:m.g[0],g1:m.g[1]});D.res=j.res;D.delta=j.delta}catch(e){D.sent=false;D.pt=setTimeout(duelPoll,1500);return}}else D.res=m.g.slice();duelBar()}
function duelEnd(){const D=UI.duel;if(!D)return;clearTimeout(D.pt);clearTimeout(UI.timer);const m=UI.m;const g=m?m.g.slice():[0,0];
 G=D.real;TRC.clear();UI.duel=null;UI.m=null;UI.fx=null;UI.LV=null;UI.TX=null;$('#modal').innerHTML='';$('#modal2').innerHTML='';
 const my=g[D.side],op=g[1-D.side];UI.dlast={g:[my,op],delta:D.delta,local:D.local,op:D.names[1-D.side]};UI.scr='duell';renderAll();duelPing(true);
 toast(`Duell beendet: ${my}:${op}${D.delta!=null?` · ${D.delta>=0?'+':''}${D.delta} Duell-Punkte`:''}`)}
function duelProbe(){if(UI.m)return toast('Erst das laufende Spiel beenden.');const u=UC();const pool=G.C.filter(c=>c&&c.id!==G.uc&&c.sq&&c.sq.length>=14&&c.lg!=null);const ts=teamStr(u);
 const opp=pool.map(c=>[c,Math.abs(teamStr(c)-ts)+R()*4]).sort((a,b)=>a[1]-b[1])[0][0];
 duelStart({local:true,side:0,names:[SRV.user?SRV.user.display:'Du',opp.name],t0:Date.now()+3000,seed:Math.floor(Math.random()*4e9),teams:[duelTeam(u),duelTeam(opp)]})}
// Lobby: Anwesenheit melden, Herausforderungen abholen
async function duelPing(force){if(UI.dmpoff||!SRV.on||!G||G.uc==null||UI.duel)return;if(!force&&UI.scr!=='duell'&&Date.now()-(UI.dlp||0)<12000)return;UI.dlp=Date.now();
 try{const cl=UC();const j=await dApi('ping',{club:cl.name,str:Math.round(teamStr(cl)),busy:!!UI.m});if(UI.duel)return;UI.dl=Object.assign(UI.dl||{},j);
  if(j.match&&!UI.duel){const f=await dApi('m/'+j.match+'?full=1');if(!UI.duel&&f.teams)duelStart({gid:j.match,side:f.side,names:f.names,t0:f.t0,seed:f.seed,teams:f.teams});return}
  duelInc();if(UI.scr==='duell'&&!$('#modal').innerHTML){const el=$('#dlob');if(el)el.innerHTML=duelLobbyHTML()}}catch(e){}}
setInterval(()=>duelPing(),3000);
function duelInc(){const inc=(UI.dl&&UI.dl.inc)||[];let el=$('#dinc');if(!inc.length||UI.duel){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='dinc';el.className='dinc';document.body.appendChild(el)}const c=inc[0];
 el.innerHTML=`<span>⚔️ <b>${esc(c.name)}</b> (${esc(c.club)}, Stärke ${c.str}, ${c.elo} Punkte) fordert dich zum Duell heraus · noch ${c.left} s</span><span class="row" style="gap:6px"><button class="btn sm" data-a="duelAns" data-v="0:${c.id}">Ablehnen</button><button class="btn sm red" data-a="duelAns" data-v="1:${c.id}">Annehmen</button></span>`}
function duelLobbyHTML(){const d=UI.dl;if(!d)return '<p class="mu">Lobby wird geladen …</p>';
 const st={free:'<span class="tag g">bereit</span>',busy:'<span class="tag y">im Spiel</span>',duel:'<span class="tag y">im Duell</span>'};
 const out=(d.out||[]).find(o=>o.status==='open');const sent=(d.out||[]).filter(o=>o.status!=='open'&&o.status!=='angenommen').slice(-1)[0];
 return `${out?`<div class="dwait">Warte auf Antwort von <b>${esc(out.name)}</b> … noch ${out.left} s</div>`:''}${sent?`<div class="small mu" style="margin-bottom:8px">${esc(sent.name)}: Herausforderung ${esc(sent.status)}.</div>`:''}
 ${d.online&&d.online.length?`<table class="dtab"><thead><tr><th></th><th>Manager</th><th>Verein</th><th class="num">Stärke</th><th class="num">Punkte</th><th></th></tr></thead><tbody>${d.online.map(o=>`<tr><td><span class="ddot ${o.state}"></span></td><td><b>${esc(o.name)}</b></td><td>${esc(o.club)}</td><td class="num">${o.str}</td><td class="num">${o.elo}</td><td style="text-align:right">${o.state==='free'?`<button class="btn sm" data-a="duelCh" data-v="${o.id}" ${out?'disabled':''}>Herausfordern</button>`:st[o.state]}</td></tr>`).join('')}</tbody></table>`
 :'<p class="mu">Gerade ist niemand sonst online. Sobald jemand das Spiel öffnet, erscheint er hier.</p>'}`}
SCR.duell=()=>{const d=UI.dl||{};const me=d.me;const L=UI.dlast;
 const lastC=L?`<div class="card dres"><b>Letztes Duell gegen ${esc(L.op||'?')}: ${L.g[0]}:${L.g[1]}</b>${L.delta!=null?` · ${L.delta>=0?'+':''}${L.delta} Duell-Punkte`:''}${L.local?' · Probe-Duell':''}</div>`:'';
 if(UI.dmpoff)return `<h2>Duell</h2><div class="card"><p>Duelle und die Bestenliste sind für dein Konto ausgeschaltet (Jugendschutz-Einstellung im Benutzerkonto).</p></div>`;
 if(!SRV.on)return `<h2>Duell</h2>${lastC}<div class="card"><p>Duelle gegen andere Manager gibt es auf <b>ankick.tonisteiner.com</b>, wenn du angemeldet bist. Hier kannst du ein <b>Probe-Duell</b> gegen eine ähnlich starke Testmannschaft spielen – mit Duell-Uhr und Wechseln wie im echten Duell. Es zählt nicht für die Bestenliste.</p><button class="btn red" data-a="duelProbe">Probe-Duell starten</button></div>`;
 if(!UI.dtop||Date.now()-UI.dtopT>20000){UI.dtopT=Date.now();dApi('top').then(j=>{UI.dtop=j;if(UI.scr==='duell'&&!UI.duel&&!$('#modal').innerHTML){const el=$('#dtop');if(el)el.innerHTML=duelTopHTML()}}).catch(()=>{})}
 return `<h2>Duell</h2>${L?`<div class="card dres"><b>Letztes Duell gegen ${esc(L.op||'?')}: ${L.g[0]}:${L.g[1]}</b>${L.delta!=null?` · ${L.delta>=0?'+':''}${L.delta} Duell-Punkte`:''}${L.local?' · Probe-Duell':''}</div>`:''}
 <div class="grid g2"><div class="card"><h3>Wer ist online? ${me?`<span class="small mu">Deine Duell-Punkte: <b>${me.elo}</b> · ${me.w}-${me.d}-${me.l}</span>`:''}</h3><div id="dlob">${duelLobbyHTML()}</div>
 <p class="small mu" style="margin-top:10px">Es spielt deine Mannschaft aus dem aktuellen Spielstand mit Aufstellung, Taktik, Anweisungen und Standards. Ein Duell hat keine Folgen für Geld, Fitness oder Verletzungen. Wechsel und Taktik-Änderungen gelten ab der übernächsten Minute, damit beide Bildschirme gleich bleiben.</p>
 <button class="btn sm" data-a="duelProbe" style="margin-top:6px">Probe-Duell gegen Testmannschaft</button></div>
 <div class="card"><h3>Bestenliste</h3><div id="dtop">${duelTopHTML()}</div></div></div>`};
function duelTopHTML(){const t=UI.dtop;if(!t)return '<p class="mu">Wird geladen …</p>';if(!t.top.length)return '<p class="mu">Noch keine Duelle gespielt. Fordere jemanden heraus!</p>';
 const ser=s=>s>1?s+' Siege':s===1?'1 Sieg':s<-1?(-s)+' Niederlagen':s===-1?'1 Niederlage':'–';
 return `<table class="dtab"><thead><tr><th>#</th><th>Manager</th><th class="num">Punkte</th><th class="num">S-U-N</th><th class="num">Tore</th><th class="hide-m">Serie</th></tr></thead><tbody>${t.top.map((r,i)=>`<tr class="${r.id===t.me?'me':''}"><td>${i+1}</td><td><b>${esc(r.name)}</b><div class="small mu">${esc(r.club||'')}</div></td><td class="num"><b>${r.elo}</b></td><td class="num">${r.w}-${r.d}-${r.l}</td><td class="num">${r.gf}:${r.ga}</td><td class="hide-m">${ser(r.streak)}</td></tr>`).join('')}</tbody></table>
 ${t.last&&t.last.length?`<h3 style="margin-top:14px">Deine letzten Duelle</h3>${t.last.map(g=>{const a=g.a===t.me;const my=a?g.ga:g.gb,op=a?g.gb:g.ga;const dl=a?g.delta:-g.delta;return `<div class="small"><span class="tag ${my>op?'g':my<op?'r':''}">${my>op?'S':my<op?'N':'U'}</span> ${my}:${op} gegen <b>${esc(a?g.nb:g.na)}</b> (${esc(a?g.club_b:g.club_a)}) · ${dl>=0?'+':''}${dl}</div>`}).join('')}`:''}`}
Object.assign(ACT,{duelProbe:()=>duelProbe(),
 duelCh:async v=>{if(UI.m)return toast('Erst das laufende Spiel beenden.');try{await dApi('challenge',{to:+v,team:duelTeam(),str:Math.round(teamStr(UC()))});toast('Herausforderung gesendet.');duelPing(true)}catch(e){toast(e.message)}},
 duelAns:async v=>{const[a,id]=v.split(':');const el=$('#dinc');if(el)el.remove();if(a==='1'&&UI.m){toast('Erst das laufende Spiel beenden.');return}
  try{const j=await dApi('answer',{id,accept:a==='1',team:a==='1'?duelTeam():null});if(UI.dl)UI.dl.inc=[];if(j.match){const f=await dApi('m/'+j.match+'?full=1');duelStart({gid:j.match,side:f.side,names:f.names,t0:f.t0,seed:f.seed,teams:f.teams})}}catch(e){toast(e.message)}}});

// ---------- Gemeinsame Karriere (Hot-Seat über den Server) ----------
const mpMe=()=>SRV.user?SRV.user.id:null;
async function mpData(){return gz64(JSON.stringify({G,NEXTP}))}
function mpMeta(){try{const L=UL();const tb=table(L);return {y:G.y,step:G.step,lbl:stepLbl(G.step),season:seasonLbl(G.y),lg:lgName(L),top:tb.slice(0,3).map(id=>C(id).name),mgr:G.mp.mgr.map(m=>({uid:m.uid,club:C(m.uc).name,pos:tb.indexOf(m.uc)+1}))}}catch(e){return {}}}
async function mpLoad(id){const j=await srvApi('/api/mp/'+id);const str=await ungz64(j.data);loadStr(str);G.mp.id=id;UI.mpg=j.game;const i=G.mp.mgr.findIndex(m=>m.uid===mpMe());if(i<0)throw new Error('Du bist in diesem Spielstand nicht eingetragen.');mpSwitch(i);return j.game}
async function mpUpload(kind){if(!G||!G.mp||!UI.mpg)return false;const id=G.mp.id;try{const g=await srvApi('/api/mp/'+id+'/'+kind,{method:'POST',body:{data:await mpData(),ver:UI.mpg.ver,meta:mpMeta()}});UI.mpg=g.game;UI.mpSaved=Date.now();return true}
 catch(e){toast(e.message);return false}}
function mpAutosave(){if(!G||!G.mp||!UI.mpg||!UI.mpg.mine||UI.mpBusy)return;if(Date.now()-(UI.mpSaved||0)<120000)return;UI.mpSaved=Date.now();mpUpload('save')}
function mpLeave(){G=null;UI.mpg=null;UI.q=[];$('#modal').innerHTML='';$('#modal2').innerHTML='';UI.scr='buero';renderStart();mpList()}
// Startbildschirm: Liste der gemeinsamen Karrieren
async function mpList(){if(!SRV.on)return;try{const j=await srvApi('/api/mp');UI.mpl=j.games}catch(e){UI.mpl=UI.mpl||[];if(/ausgeschaltet/.test(e.message))UI.mpoff=true}const el=$('#mpbox');if(el&&!G)el.innerHTML=mpListHTML();const b=$('#mpbtn');if(b&&!G)b.innerHTML='👥 Gemeinsame Karriere'+mpBadge()}
function mpBadge(){const L=UI.mpl||[];const me=mpMe();const n=L.filter(g=>(g.status==='run'&&g.mine)||(g.status==='setup'&&g.members.some(m=>m.uid===me&&m.club==null))).length;return n?` <span class="mpdot">${n}</span>`:''}
function mpModal(){modal(`<h2>👥 Gemeinsame Karriere</h2><div id="mpbox">${mpListHTML()}</div><div class="row" style="margin-top:12px"><button class="btn" data-a="close">Schließen</button></div>`);mpList()}
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<60?m+' Min.':m<1440?Math.round(m/60)+' Std.':Math.round(m/1440)+' Tagen'};
function mpListHTML(){if(UI.mpoff)return '<p class="small mu">Mehrspieler ist für dein Konto ausgeschaltet.</p>';const L=UI.mpl;if(!L)return '<p class="small mu">Wird geladen …</p>';const me=mpMe();
 const rows=L.map(g=>{const own=g.owner===me;const mine=g.members.find(m=>m.uid===me)||{};const ms=g.members.map(m=>`<span class="tag ${m.club==null?'':'g'}">${esc(m.name)}${m.clubName?' · '+esc(m.clubName):m.club==null?' · eingeladen':''}</span>`).join(' ');
  let act='';
  if(g.status==='setup'){
   if(own)act=`<div class="row" style="gap:6px;margin-top:6px"><input type="text" id="mpinv${g.id}" placeholder="Benutzername" style="width:150px"><button class="btn sm" data-a="mpInvite" data-v="${g.id}">Einladen</button><button class="btn sm red" data-a="mpStart" data-v="${g.id}">Karriere starten</button><button class="btn sm" data-a="mpDel" data-v="${g.id}">Löschen</button></div><p class="small mu" style="margin:6px 0 0">Eingeladene wählen ihren Verein aus deiner Liga. Danach startest du die Karriere – du beginnst.</p>`;
   else if(mine.club==null)act=`<div class="row" style="gap:6px;margin-top:6px"><button class="btn sm red" data-a="mpJoin" data-v="${g.id}">Verein wählen</button><button class="btn sm" data-a="mpLeaveG" data-v="${g.id}">Absagen</button></div>`;
   else act='<p class="small mu" style="margin:6px 0 0">Du bist dabei. Warte, bis der Gründer die Karriere startet.</p>'}
  else if(g.status==='run'){const t=g.turn;
   if(g.mine)act=`<div class="row" style="margin-top:6px"><button class="btn red" data-a="mpPlay" data-v="${g.id}">Du bist am Zug – spielen</button></div>`;
   else act=`<p class="small" style="margin:6px 0 0"><b>${esc(t?t.name:'?')}</b> ist am Zug (seit ${t?ago(t.since):'?'}).</p>${t&&t.overdue?`<button class="btn sm" data-a="mpSkip" data-v="${g.id}">Zug von ${esc(t.name)} vom Co-Trainer machen lassen</button>`:''}`}
  const mt=g.meta||{};
  return `<div class="mpg"><div class="row" style="justify-content:space-between"><b>👥 ${esc(g.name)}</b><span class="small mu">${mt.lbl?esc(mt.season+' · '+mt.lbl):g.status==='setup'?'noch nicht gestartet':''}</span></div><div class="small" style="margin-top:4px">${ms}</div>${act}</div>`}).join('');
 return `${rows||'<p class="small mu" style="margin:0 0 8px">Spielt zu zweit bis zu viert in einer gemeinsamen Liga. Jeder macht seinen Zug am eigenen Gerät, wann er Zeit hat.</p>'}
 <div class="row" style="gap:6px;margin-top:8px"><input type="text" id="mpname" placeholder="Name, z. B. Familienliga" maxlength="40" style="flex:1;min-width:140px" value="${esc(UI.mpNew||'')}"><button class="btn ${UI.mpNew?'on':''}" data-a="mpNew">${UI.mpNew?'Abbrechen':'Neue gemeinsame Karriere'}</button></div>
`}
async function mpCreate(name){const me=SRV.user;mpInit(null,name,me.id,me.display||me.username);
 try{const j=await srvApi('/api/mp',{method:'POST',body:{name,data:await mpData(),meta:mpMeta(),club:G.uc,clubName:UC().name}});G.mp.id=j.id;
  toast('Gemeinsame Karriere angelegt. Lade jetzt deine Mitspieler ein.')}catch(e){toast(e.message)}UI.mpNew=null;mpLeave();mpModal()}
// Vereinswahl der Eingeladenen
async function mpJoinUI(id){try{const g=await (async()=>{const j=await srvApi('/api/mp/'+id);loadStr(await ungz64(j.data));G.mp.id=id;return j.game})();UI.mpj={id,g};
  const own=G.mp.mgr[0];const L=G.L[C(own.uc).lg];const taken=new Set(G.mp.mgr.map(m=>m.uc));
  const list=L.ids.map(C).sort((a,b)=>b.ts-a.ts).map(c=>`<button data-a="mpJoinPick" data-v="${c.id}" ${taken.has(c.id)?'disabled':''}>${badge(c,30)}<span><b>${esc(c.name)}</b><br><span class="small mu">Stärke ${Math.round(c.ts)}${taken.has(c.id)?' · vergeben an '+esc(G.mp.mgr.find(m=>m.uc===c.id).name):''}</span></span></button>`).join('');
  modal(`<h2>Verein wählen</h2><p class="small mu">${esc(g.name)} · ${esc(lgName(L))}</p><div class="clubpick">${list}</div><div class="row" style="margin-top:12px"><button class="btn" data-a="mpJoinCancel">Abbrechen</button></div>`,true)}catch(e){toast(e.message);G=null}}
// Zug beenden (statt der normalen Wochenberechnung)
async function mpTurnEnd(res){if(UI.mpBusy)return;UI.mpBusy=true;try{if(res)mpRecord(res);const M=G.mp;const last=M.cur===M.mgr.length-1;
 if(!last){modal('<h2>Zug wird gespeichert …</h2>');if(!await mpUpload('turn')){UI.mpBusy=false;closeModal();return}const nx=M.mgr[M.cur+1];
  modal(`<h2>Zug beendet</h2><p>Jetzt ist <b>${esc(nx.name)}</b> (${esc(C(nx.uc).name)}) am Zug. Sobald alle durch sind, wird der Spieltag berechnet.</p><div class="row" style="margin-top:12px"><button class="btn red" data-a="mpOverview" autofocus>Zur Übersicht</button></div>`);UI.mpBusy=false;return}
 await mpRound(false)}catch(e){UI.mpBusy=false;toast('Fehler: '+e.message)}}
// Spieltag für alle berechnen (letzter Manager oder Vertretung bei überfälligem Zug)
async function mpRound(skip){modal('<h2>Spieltag wird berechnet …</h2><p class="mu">Alle Spiele, Finanzen und Training für jeden Manager.</p>');await new Promise(r=>setTimeout(r,30));
 const st=G.sched[G.step];mpPrepare();const own=mpPlayed(userFixture());const rep=finishStep(own||null);let season=null;
 if(rep.seasonEnd){season=endSeason();startSeason();G.mpSeason=null}
 if(!await mpUpload(skip?'skip':'turn')){UI.mpBusy=false;modal('<h2>Speichern fehlgeschlagen</h2><p>Der Spieltag konnte nicht gespeichert werden. Bitte lade die Karriere neu.</p><button class="btn red" data-a="mpOverview">Zur Übersicht</button>');return}
 UI.mpBusy=false;if(skip){mpLeave();toast('Der Zug wurde vom Co-Trainer gemacht.');return}
 weekReport(st,rep);UI.q=[];if(season)queue(()=>mpSeasonModal(season));queue(()=>modal(`<h2>Runde abgeschlossen</h2><p>Der Spieltag ist berechnet. Als Nächstes ist <b>${esc(G.mp.mgr[0].name)}</b> am Zug.</p><div class="row" style="margin-top:12px"><button class="btn red" data-a="mpOverview" autofocus>Zur Übersicht</button></div>`))}
function mpSeasonModal(out){const L=G.L[out.lg];modal(`<h2>Saisonabschluss ${seasonLbl(G.y-1)}</h2><div class="card"><div class="small mu">${esc(lgName(L))}</div><div class="big">Platz ${out.pos}</div><p>Ziel „${esc(out.goal.t)}“: ${out.ok?'<span class="tag g">erreicht</span>':'<span class="tag r">verfehlt</span>'}</p><p>Meister: <b>${esc(C(out.champ[L.id]).name)}</b></p>${(out.moves||[]).filter(([id])=>C(id).c===COUNTRIES[L.ci].c).map(([id,d])=>`<div>${d>0?'<span class="tag g">auf</span>':'<span class="tag r">ab</span>'} ${esc(C(id).name)}</div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn red" data-a="close" autofocus>Weiter</button></div>`)}
// Was seit dem letzten eigenen Zug passiert ist
function mpSince(){const r=G.mpRep,s=G.mpSeason;if(!r&&!s)return;delete G.mpRep;delete G.mpSeason;
 if(r&&r.st){const st=r.st;const L=UL();let body='';
  if(st.k==='L'&&L.res&&L.res.length){const res=L.res[L.res.length-1]||[];body=`<h3>Letzter Spieltag</h3><table><tbody>${res.map(([h,a,gh,ga])=>`<tr class="${HU(h)||HU(a)?'me':''}"><td style="text-align:right">${esc(C(h).name)}</td><td class="num" style="text-align:center"><b>${gh}:${ga}</b></td><td>${esc(C(a).name)}</td></tr>`).join('')}</tbody></table>`}
  else if(r.res)body=`<h3>Dein Spiel</h3><p><b>${esc(C(r.res.h).name)} ${r.res.gh}:${r.res.ga} ${esc(C(r.res.a).name)}</b>${r.res.pens?' (i.E. '+r.res.pens[0]+':'+r.res.pens[1]+')':''}</p>`;
  const tb=table(L);const me=tb.indexOf(G.uc)+1;
  queue(()=>modal(`<h2>Seit deinem letzten Zug</h2>${r.att?`<p class="mu">${fmtN(r.att)} Zuschauer im Stadion.</p>`:''}${r.tv?`<p class="mu">${esc(r.tv)}</p>`:''}<div class="grid g2"><div class="card scroll">${body||'<p class="mu">Keine Spiele für uns.</p>'}</div><div class="card"><h3>Tabelle</h3><p>Wir stehen auf <b>Platz ${me}</b>.</p>${G.mp.mgr.map(m=>`<div class="small">${esc(m.name)} · ${esc(C(m.uc).name)}: Platz ${tb.indexOf(m.uc)+1}</div>`).join('')}<p class="small mu" style="margin-top:8px">Alle Neuigkeiten stehen unter News.</p></div></div><div class="row" style="margin-top:12px"><button class="btn red" data-a="close" autofocus>OK</button></div>`,true))}
 if(s)queue(()=>mpSeasonModal(s));if(G.ev)queue(eventModal);if(!$('#modal').innerHTML){const n=UI.q.shift();if(n)n()}}
Object.assign(ACT,{
 mpOpen:()=>mpModal(),
 mpNew:()=>{if(UI.mpNew){UI.mpNew=null}else{const n=($('#mpname')?.value||'').trim();if(!n)return toast('Gib der gemeinsamen Karriere einen Namen.');UI.mpNew=n;$('#modal').innerHTML=''}renderStart()},
 mpInvite:async v=>{const u=($('#mpinv'+v)?.value||'').trim();if(!u)return toast('Benutzername eingeben.');try{await srvApi('/api/mp/'+v+'/invite',{method:'POST',body:{username:u}});toast(u+' ist eingeladen.');mpList()}catch(e){toast(e.message)}},
 mpStart:async v=>{try{await srvApi('/api/mp/'+v+'/start',{method:'POST',body:{}});toast('Los geht’s – du bist am Zug.');mpList()}catch(e){toast(e.message)}},
 mpDel:async v=>{if(UI.mpdel!==v){UI.mpdel=v;return toast('Zum Löschen noch einmal klicken.')}try{await srvApi('/api/mp/'+v+'/delete',{method:'POST',body:{}});UI.mpdel=null;mpList()}catch(e){toast(e.message)}},
 mpLeaveG:async v=>{try{await srvApi('/api/mp/'+v+'/leave',{method:'POST',body:{}});mpList()}catch(e){toast(e.message)}},
 mpJoin:v=>mpJoinUI(+v),
 mpJoinCancel:()=>{G=null;UI.mpj=null;$('#modal').innerHTML='';renderStart();mpModal()},
 mpJoinPick:async v=>{const J=UI.mpj;if(!J)return;try{const me=SRV.user;mpAdd(me.id,me.display||me.username,+v);const cn=C(+v).name;await srvApi('/api/mp/'+J.id+'/join',{method:'POST',body:{club:+v,clubName:cn,data:await mpData(),ver:J.g.ver}});toast('Du übernimmst '+cn+'. Es geht los, sobald der Gründer startet.')}catch(e){toast(e.message)}G=null;UI.mpj=null;$('#modal').innerHTML='';renderStart();mpModal()},
 mpPlay:async v=>{try{toast('Karriere wird geladen …');await mpLoad(+v);UI.mpSaved=Date.now();ensureXI();UI.scr='buero';renderAll();mpSince()}catch(e){G=null;toast(e.message)}},
 mpSkip:async v=>{try{await mpLoad(+v);const M=G.mp;const t=M.mgr.findIndex(m=>m.uid===UI.mpg.turn.uid);if(t<0)throw new Error('Unbekannter Manager.');
  if(t===M.mgr.length-1){UI.mpBusy=true;await mpRound(true)}else{UI.mpg.mine=true;await mpUpload('skip');mpLeave();toast('Der Zug wurde vom Co-Trainer gemacht.')}}catch(e){toast(e.message);mpLeave()}},
 mpOverview:()=>mpLeave(),
 mpPause:async()=>{modal('<h2>Wird gespeichert …</h2>');if(await mpUpload('save')){mpLeave();toast('Gespeichert. Du kannst später weitermachen.')}else closeModal()}});
setInterval(()=>{if(!G&&SRV.on&&$('#mpbox')&&!UI.mpj)mpList()},30000);
window.mpList=mpList;

// ---------- Trainerkarriere: Angebote, Vorstellungsgespräch, Gehaltsverhandlung, Wunschspieler ----------
function careerStart(name){$('#app').innerHTML='<div style="padding:40px;font:18px Barlow,sans-serif">Welt wird erschaffen: 520 Vereine, über 12.000 Spieler …</div>';
 setTimeout(()=>{newWorld();G.y0=G.y;G.mgr=(name||'Manager').slice(0,30);G.mrep=30;G.conf=60;G.uc=null;UI.car={mode:'start',offers:careerOffers(3),gone:[],nl:3};UI.car.first=UI.car.offers[0];renderStart();careerOffersModal()},30)}
function careerOffersModal(msg){const K=UI.car;if(!K.offers.length)return carEmpty(msg);
 const cards=K.offers.map(id=>{const I=jobInfo(id);const c=I.c;const co=COUNTRIES[I.L.ci];
  return `<div class="ofc"><div class="row" style="gap:10px;align-items:center">${badge(c,44)}<div><b style="font-size:18px">${esc(c.name)}</b><div class="small mu">${esc(co.n)} · ${esc(I.L.n)}</div></div></div>
  <div class="ofg"><span>Stärke</span><b>${Math.round(c.ts)}</b><span>Prognose</span><b>Platz ${I.rk} von ${I.n}</b><span>Ziel des Vorstands</span><b>${esc(I.goal.t)}</b><span>Kontostand</span><b>${fmtM(c.money)}</b><span>Stadion</span><b>${fmtN(c.cap||0)} Plätze</b><span>Dein Vertrag</span><b>${I.yrs} Jahre · ${fmtM(I.wage)}/Jahr</b></div>
  ${I.tr.length?`<p class="small" style="margin:8px 0 0">${I.tr.map(t=>esc(t[0].toUpperCase()+t.slice(1))).join(' · ')}</p>`:''}
  <div class="row" style="margin-top:10px;gap:8px;flex-wrap:nowrap"><button class="btn red" data-a="carTalk" data-v="${id}" style="flex:1">Zum Vorstellungsgespräch</button><button class="btn" data-a="carDecl" data-v="${id}" title="Diesem Verein absagen">Absagen</button></div></div>`}).join('');
 const must=['start','fired','jls'].includes(K.mode);const hint=must?(K.nl>0?`Sagst du ab oder scheitert ein Gespräch, melden sich höchstens noch ${K.nl} ${K.nl>1?'weitere Vereine':'weiterer Verein'}.`:'Es melden sich keine weiteren Vereine mehr. Sagst du allen ab, '+(K.mode==='jls'?'bleibst du auch in der neuen Saison ohne Verein.':'beginnst du ohne Job.')):'';
 modal(`<h2>${K.mode==='start'?'Deine ersten Jobangebote':'Jobangebote'}</h2><p class="mu" style="margin:0 0 10px">${K.mode==='start'?`Willkommen, ${esc(G.mgr)}! Noch hast du keinen Verein. Diese drei Klubs wollen mit dir sprechen:`:esc(K.intro||'Diese Vereine wollen dich als Trainer:')}</p>${msg?`<div class="card" style="margin-bottom:10px"><i>${esc(msg)}</i></div>`:''}<div class="ofgrid" ${K.offers.length===1?'style="max-width:440px"':''}>${cards}</div>${hint?`<p class="small mu" style="margin:10px 0 0">${hint}</p>`:''}${K.mode==='job'&&!K.fired||K.mode==='app'&&!G.jl?'<div class="row" style="margin-top:12px"><button class="btn" data-a="carStay">Alle ablehnen – ich bleibe</button></div>':''}`,true)}
function carRefill(K){if(!(K.nl>0))return false;const ex=K.gone.concat(K.offers);const n=K.mode==='start'?careerOffers(1,ex):jlPool(1,ex,K.mode==='fired');if(!n.length)return false;K.offers.push(n[0]);K.nl--;return true}
function carEmpty(msg){const K=UI.car;if(K.mode==='start'||K.mode==='fired'||K.mode==='jls')return jlGo(msg);UI.car=null;closeModal();if(msg)toast(msg)}
function carDecline(id){const K=UI.car;K.offers=K.offers.filter(x=>x!==id);K.gone.push(id);if(K.mode==='app'||G.jl)news('Du hast '+C(id).name+' abgesagt.',G.jl?'jl':'board');const add=carRefill(K);careerOffersModal('Du hast '+C(id).name+' abgesagt.'+(add?' Ein neuer Verein hat sich gemeldet.':''))}
function careerTalk(id){const K=UI.car;const I=jobInfo(id);K.cur={id,I,qs:ivPick(I),qi:0,s:0,ans:[]};ivModal()}
function ivModal(fb){const K=UI.car,T=K.cur;const c=T.I.c;
 if(T.qi>=T.qs.length){const s=T.s;const v=s>=1.2?['beeindruckt','Der Präsident lächelt: „Sie sind unser Wunschkandidat. Reden wir über Ihren Vertrag.“','g']:s>=.3?['zufrieden','Der Präsident nickt: „Gutes Gespräch. Lassen Sie uns über die Zahlen reden.“','g']:s>-.5?['unentschlossen','Der Präsident zögert: „Wir sind noch nicht ganz überzeugt, aber reden wir weiter.“','y']:['skeptisch','Der Präsident verzieht das Gesicht: „Ehrlich gesagt hatten wir uns mehr erwartet. Unser Angebot fällt entsprechend aus.“','r'];
  const w=niceRound(T.I.wage*(1+.07*s));T.off={w,yrs:T.I.yrs,bo:{}};T.max=Math.round(w*(1.06+.04*s));T.pat=clamp(3+(s>=1.2?1:s<=-.5?-1:0),2,4);
  return modal(`<h2>Vorstellungsgespräch bei ${esc(c.name)}</h2>${fb?`<div class="card" style="margin-bottom:10px"><i>${esc(fb)}</i></div>`:''}<div class="card"><p style="margin:0 0 6px">Der Vorstand ist <span class="tag ${v[2]}">${v[0]}</span></p><p style="margin:0">${esc(v[1])}</p>
   <div class="ivbar"><i style="left:${clamp(50+s*22,4,96)}%"></i></div><div class="row small mu" style="justify-content:space-between"><span>schlechteres Angebot</span><span>besseres Angebot</span></div>
   <p class="small" style="margin:8px 0 0">Angebot: <b>${fmtM(w)}</b> pro Jahr für <b>${T.off.yrs} Jahre</b> · Geduld in der Verhandlung: ${'●'.repeat(T.pat)}</p></div>
   <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-a="carBack">Zurück zu den Angeboten</button><button class="btn red" data-a="carNeg">Zur Gehaltsverhandlung</button></div>`)}
 const Q=IVQ[T.qs[T.qi]];
 modal(`<h2>Vorstellungsgespräch bei ${esc(c.name)}</h2><p class="mu" style="margin:0 0 10px">Frage ${T.qi+1} von ${T.qs.length} · Der Präsident fragt:</p>${fb?`<div class="card" style="margin-bottom:10px"><i>${esc(fb)}</i></div>`:''}<div class="card"><b>„${esc(Q.q)}“</b></div><div class="grid" style="gap:8px;margin-top:10px">${Q.a.map((a,i)=>`<button class="btn" data-a="carAns" data-v="${i}" style="text-align:left">${esc(a[0])}</button>`).join('')}</div>`)}
function careerNegModal(msg){const T=UI.car.cur;const o=T.off;if(UI.car.mode==='start')G.uc=T.id;
 ctPkModal({pre:'jn',title:'Dein Vertrag bei '+T.I.c.name,sub:'Angebot nach dem Vorstellungsgespräch',pat:T.pat,msg,w:o.w,yrs:o.yrs,
  yrsOpts:[1,2,3,4].map(y=>[y,y+' '+(y>1?'Jahre':'Jahr')+' (bis '+seasonLbl(G.y+y-1)+')']),ref:o.w+sbVal(o.bo||{},o.yrs),refLbl:'Angebot des Vorstands ('+o.yrs+' J.)',mode:'off',bo:o.bo,go:'carGo',goL:'Forderung stellen',close:'carBack',
  btns:`<button class="btn on" data-a="carYes">Angebot so annehmen</button>`,extra:`<p class="small mu" style="margin:6px 0 0">Das Angebot: <b>${fmtM(o.w)}</b> pro Jahr für <b>${o.yrs} Jahre</b>. Das Vorstellungsgespräch hat es ${T.s>=.3?'verbessert':T.s>-.5?'kaum verändert':'verschlechtert'}.</p>`})}
function careerGo(){const T=UI.car.cur;const w=Math.round(num('#jn_w')),yrs=clamp(+$('#jn_y').value||2,1,4),bo=sbClean(sbRead('jn'));const pk=w+sbVal(bo,yrs);const mx=T.max*(yrs>T.off.yrs?.97:1);
 if(pk<=mx)return careerSign({w,yrs,bo});
 if(pk<=mx*1.2){T.pat--;if(T.pat<=0)return careerFail();return careerNegModal('„So weit können wir nicht gehen. Als Gesamtpaket sind höchstens etwa '+fmtM(niceRound(mx))+' pro Jahr drin.“')}
 T.pat-=2;if(T.pat<=0)return careerFail();careerNegModal('„Das ist weit von unserer Vorstellung entfernt.“')}
function careerFail(){const K=UI.car;if(K.mode==='start')G.uc=null;const id=K.cur.id;K.offers=K.offers.filter(x=>x!==id);K.gone.push(id);K.cur=null;const add=carRefill(K);careerOffersModal(C(id).name+' hat die Gespräche abgebrochen und sich für einen anderen Trainer entschieden.'+(add?' Dafür hat sich ein neuer Verein gemeldet.':''))}
function careerSign(ct){const K=UI.car,T=K.cur;const id=T.id;const mc={y:G.y+ct.yrs-1,w:ct.w,off:null,ask:0,bo:sbClean(ct.bo||{})};const hg=mc.bo.hg||0;if(mc.bo.hg)delete mc.bo.hg;
 if(K.mode==='start'){G.uc=id;initClubState();ntInit();G.conf=clamp(Math.round(60+4*T.s),45,75);G.fan=60;G.mrep=30;G.mc=mc;G.yl=1;G.tp=TR_PRESET.std[1].map(d=>d.slice());G.trainInt=1;G.loan=0;
  G.loanMax=niceRound(Math.max(5e5,Math.pow(1.18,UC().ts-50)*3e5));startSeason();calInit();G.startD=G.cal.dates[0];
  news('Willkommen, '+G.mgr+'! Du bist neuer Trainer und Manager bei '+UC().name+' – Vertrag bis '+seasonLbl(mc.y)+', '+fmtM(mc.w)+' pro Jahr.','board');G.car=[{cid:id,club:UC().name,y:G.y,how:'Start'}];G.pv=null;pvEnsure();G.pv.cash=15000;G.pv.h=[];pvRec();if(hg){book('Trainerprämien',-hg);pvIn(hg,'Handgeld')}pvJobStart();
  UI.car=null;ensureXI();UI.scr='sponsoren';save();closeModal();renderAll();toast('Willkommen! Verhandle zuerst mit einem Hauptsponsor.');return}
 // Vereinswechsel während der Karriere
 const wasJl=!!G.jl,old=G.uc,oldName=wasJl?'':UC().name;const now=K.fired||K.now||(wasJl&&K.mode!=='jls');const fired=K.fired;if(!G.car)G.car=wasJl?[]:[{cid:old,club:oldName,y:G.y0||G.y,how:'Start'}];
 if(fired&&UI.firedWhy!=='vertrag'){G.fireBan=G.fireBan||{};G.fireBan[old]=G.y}
 G.jl=null;G.jlq=[];takeJob(id);G.mc=mc;G.conf=clamp(Math.round(60+4*T.s),45,75);G.car.push({cid:id,club:UC().name,y:G.y,how:wasJl?'aus der Vereinslosigkeit':fired?(UI.firedWhy==='vertrag'?'Vertragsende':'nach Entlassung'):now?'Wechsel während der Saison':'Wechsel',from:oldName||undefined});
 if(now&&!G.ended){rebuildAfterJob();news('Neuer Job: Du trainierst ab sofort '+UC().name+'.','board')}else news((wasJl?'Neuer Job! ':'Wechsel! ')+'Du trainierst ab der neuen Saison '+UC().name+'.','board');
 if(wasJl){UI.scr='buero';if(!G.sp||!G.sp.main)UI.scr='sponsoren'}
 if(hg){book('Trainerprämien',-hg);pvIn(hg,'Handgeld')}pvJobStart();const mv=pvMoveNeed();
 ensureXI();UI.firedWhy=null;save();UI.car={mode:'follow',old,sel:[],skip:wasJl};if(mv)pvMoveModal(mv);else followModal()}
function followModal(res){const K=UI.car;if(!K||K.skip){UI.car=null;closeModal();return}const o=C(K.old);const sq=o.sq.map(P).filter(p=>p&&!p.ln).sort((a,b)=>b.s-a.s).slice(0,18);
 if(res)return modal(`<h2>Wunschspieler</h2>${res.map(r=>`<div class="card" style="margin-bottom:6px"><b>${esc(r.n)}</b> ${r.ok?'<span class="tag g">kommt mit</span>':'<span class="tag r">bleibt</span>'} <span class="small mu">${esc(r.msg)}</span></div>`).join('')}<div class="row" style="margin-top:12px"><button class="btn red" data-a="carDone">Weiter</button></div>`);
 modal(`<h2>Wunschspieler mitnehmen</h2><p class="mu" style="margin:0 0 10px">Bis zu 2 Spieler von ${esc(o.name)} kannst du fragen, ob sie dir folgen. Der Verein bekommt 70 % des Marktwerts. Ob ein Spieler mitkommt, hängt von seiner Laune und vom neuen Verein ab.</p>
  <div class="scroll" style="max-height:50vh"><table><tbody>${sq.map(p=>`<tr class="click ${K.sel.includes(p.id)?'me':''}" data-a="carSel" data-v="${p.id}"><td>${posTag(p.p)}</td><td><b>${esc(pname(p))}</b></td><td class="num">${p.a} J.</td><td class="num">Stärke ${Math.round(p.s)}</td><td class="num">${fmtM(niceRound(pval(p)*.7))}</td><td>${K.sel.includes(p.id)?'✔':''}</td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-a="carDone">Niemanden mitnehmen</button><button class="btn red" data-a="carFollow" ${K.sel.length?'':'disabled'}>${K.sel.length?K.sel.length+' Spieler fragen':'Spieler auswählen'}</button></div>`,true)}
Object.assign(ACT,{
 carTalk:v=>careerTalk(+v),
 carAns:v=>{const T=UI.car.cur;const Q=IVQ[T.qs[T.qi]];const a=Q.a[+v];const d=a[1](T.I)+(R()-.5)*.3;T.s+=d;T.qi++;ivModal((d>=0?a[2]:a[3])||'')},
 carNeg:()=>careerNegModal(),carGo:()=>careerGo(),carYes:()=>{const o=UI.car.cur.off;careerSign({w:o.w,yrs:o.yrs,bo:o.bo})},
 carBack:()=>{if(UI.car.mode==='start')G.uc=null;UI.car.cur=null;careerOffersModal()},
 carStay:()=>{const K=UI.car;if(K&&K.mode==='app')K.offers.forEach(id=>news('Du hast '+C(id).name+' abgesagt.','board'));UI.car=null;closeModal()},
 carDecl:v=>carDecline(+v),
 carSel:v=>{const K=UI.car;const id=+v;const i=K.sel.indexOf(id);if(i>=0)K.sel.splice(i,1);else if(K.sel.length<2)K.sel.push(id);else toast('Höchstens 2 Spieler.');followModal()},
 carFollow:()=>{const K=UI.car;const res=K.sel.map(id=>{const p=P(id);const r=followTry(id,K.old);return {n:pname(p),...r}});save();followModal(res)},
 carDone:()=>{UI.car=null;UI.scr='buero';closeModal()}});
// Karriere-Bildschirm
SCR.karriere=()=>{const h=G.hist||[];const car=G.car&&G.car.length?G.car:G.jl?[]:[{cid:G.uc,club:UC().name,y:G.y0||G.y,how:'Start'}];
 const tit={m:0,p:0,e:0};h.forEach(x=>{if(x.champs&&x.champs[x.lg]===x.uc)tit.m++;if(x.cup===x.uc)tit.p++;for(const k in x.eu||{})if(x.eu[k]===x.uc)tit.e++});
 const m=G.mc||{};const rep=Math.round(G.mrep||30);const rl=rep>=80?'Weltklasse':rep>=65?'Spitzentrainer':rep>=50?'Etabliert':rep>=35?'Aufstrebend':'Unbekannt';
 return `<h2>Karriere</h2><div class="grid g2"><div class="card"><h3>${esc(G.mgr||'Manager')}</h3>${G.jl?`<p style="margin:0 0 10px"><b>Ohne Verein</b> seit ${seasonLbl(G.jl.y)}</p>`:`<p style="margin:0 0 6px">Trainer bei <b>${esc(UC().name)}</b> seit ${seasonLbl(car[car.length-1].y)}</p>
  <p class="small mu" style="margin:0 0 10px">Vertrag bis ${seasonLbl(m.y||G.y)} · ${fmtM(m.w||0)} pro Jahr</p>`}
  <div class="small">Ruf als Trainer: <b>${rl}</b> (${rep})</div><div class="ivbar" style="margin:6px 0 2px"><i style="left:${rep}%"></i></div>
  <div class="row" style="gap:16px;margin-top:12px"><div><div class="big">${h.length}</div><div class="small mu">Saisonen</div></div><div><div class="big">${new Set(car.filter(s=>s.cid>=0).map(s=>s.cid)).size}</div><div class="small mu">Vereine</div></div><div><div class="big">${tit.m}</div><div class="small mu">Meistertitel</div></div><div><div class="big">${tit.p}</div><div class="small mu">Pokalsiege</div></div><div><div class="big">${tit.e}</div><div class="small mu">Europapokal</div></div></div>
  <p class="small mu" style="margin:12px 0 0">Der Ruf steigt mit Erfolgen und erfüllten Zielen. Je besser er ist, desto größere Vereine melden sich.</p></div>
  <div class="card"><h3>Stationen</h3>${car.slice().reverse().map((s,i)=>{const c=s.cid>=0?C(s.cid):null;return `<div class="row" style="gap:10px;align-items:center;margin-bottom:8px">${c?badge(c,30):''}<div><b>${esc(s.club)}</b><div class="small mu">ab ${seasonLbl(s.y)} · ${esc(s.how)}${s.from?' (vorher '+esc(s.from)+')':''}</div></div>${i===0?'<span class="tag g" style="margin-left:auto">aktuell</span>':''}</div>`}).join('')}</div></div>
  <div class="card scroll" style="margin-top:14px"><h3>Saison für Saison</h3>${h.length?`<table><thead><tr><th>Saison</th><th>Verein</th><th>Liga</th><th class="num">Platz</th><th>Ziel</th><th>Titel</th></tr></thead><tbody>${h.map(x=>{const t=[x.champs&&x.champs[x.lg]===x.uc?'🏆 Meister':'',x.cup===x.uc?'🥇 Pokal':'',...Object.keys(x.eu||{}).filter(k=>x.eu[k]===x.uc).map(k=>'⭐ '+EU_NAMES[k])].filter(Boolean).join(' · ');return x.jl?`<tr><td>${seasonLbl(x.y)}</td><td class="mu">ohne Verein</td><td>–</td><td class="num">–</td><td>–</td><td></td></tr>`:`<tr><td>${seasonLbl(x.y)}</td><td>${esc(x.club)}</td><td>${esc(lgName(G.L[x.lg]))}</td><td class="num"><b>${x.pos}</b></td><td>${x.ok?'<span class="tag g">erreicht</span>':'<span class="tag r">verfehlt</span>'} <span class="small mu">${esc(x.goal)}</span></td><td class="small">${t}</td></tr>`}).join('')}</tbody></table>`:'<p class="mu">Erscheint nach deiner ersten Saison.</p>'}</div>`};

// ---------- Ohne Verein ----------
function jlGo(msg){const K=UI.car;UI.car=null;
 if(K.mode==='start'){const ref=K.gone.length?K.gone.reduce((a,id)=>a+C(id).ts,0)/K.gone.length:null;G.uc=jlShadow(K.first!=null?K.first:K.gone[0]);initClubState();ntInit();G.conf=60;G.fan=60;G.mrep=30;G.yl=1;G.tp=TR_PRESET.std[1].map(d=>d.slice());G.trainInt=1;G.loan=0;
  G.loanMax=niceRound(Math.max(5e5,Math.pow(1.18,UC().ts-50)*3e5));G.car=[{cid:-1,club:'ohne Verein',y:G.y,how:'Start ohne Verein'}];G.pv=null;pvEnsure();G.pv.cash=15000;G.pv.h=[];pvRec();jlBegin('start');if(ref)G.jl.ts=ref;
  startSeason();calInit();G.startD=G.cal.dates[0];UI.scr='jl';save();closeModal();renderAll();
  return modal(`<h2>Ohne Verein in die Saison</h2>${msg?`<div class="card" style="margin-bottom:10px"><i>${esc(msg)}</i></div>`:''}<p>Kein Verein ist mehr im Rennen. Du startest ohne Job in die Saison ${seasonLbl(G.y)}.</p><p class="small mu">Woche für Woche verfolgst du die Ligen. Muss in ${esc(COUNTRIES[UL().ci].n)} ein Trainer gehen, kann sich der Verein bei dir melden. Am Saisonende kommen außerdem Angebote für die neue Spielzeit. Ein Gehalt gibt es so lange nicht.</p><div class="row" style="margin-top:12px"><button class="btn red" data-a="close" autofocus>Verstanden</button></div>`)}
 if(K.mode==='fired'){if(UI.firedWhy!=='vertrag'){G.fireBan=G.fireBan||{};G.fireBan[G.uc]=G.y}jlBegin(UI.firedWhy==='vertrag'?'vertrag':'fired');UI.firedWhy=null;UI.scr='jl';save();closeModal();return toast((msg?msg+' ':'')+'Kein Verein mehr im Rennen – du bist jetzt ohne Verein.')}
 UI.scr='jl';save();closeModal();toast((msg?msg+' ':'')+'Du bleibst vorerst ohne Verein.')}
function jlWeiter(){if(G.ended){startSeason();save();UI.scr='jl';return renderAll()}
 if(G.step>=G.sched.length)return jlSeasonEnd();
 finishStep(null);save();if(G.jlq&&G.jlq.length)return appModal();renderAll()}
function jlSkip(){if(G.ended||G.step>=G.sched.length)return jlWeiter();toast('Du wartest ab …');
 setTimeout(()=>{let n=0;while(G.jl&&G.step<G.sched.length&&!(G.jlq&&G.jlq.length)&&n<80){finishStep(null);n++}save();
  if(G.jlq&&G.jlq.length)return appModal();if(G.step>=G.sched.length)return jlSeasonEnd();renderAll()},30)}
function jlSeasonEnd(){endSeason();save();const ids=jlPool(3,[],false);
 if(!ids.length){renderAll();return toast('Die Saison ist vorbei. Noch hat sich kein Verein gemeldet.')}
 UI.car={mode:'jls',offers:ids,gone:[],nl:3,intro:'Die Saison '+seasonLbl(G.y-1)+' ist vorbei. Für die neue Spielzeit melden sich diese Vereine bei dir:'};careerOffersModal()}
function appModal(){const id=G.jlq.shift();if(id==null||!C(id))return renderAll();const c=C(id);
 UI.car={mode:'app',offers:[id],gone:[],nl:0,now:true,intro:(c.sk===G.y?c.name+' hat sich von seinem Trainer getrennt (Platz '+clubPos(id)+') und möchte mit dir sprechen.':c.name+' sucht einen neuen Trainer und möchte mit dir sprechen.')+(G.jl?'':' Ein Wechsel wäre sofort möglich – dein Verein würde dich ziehen lassen.')};careerOffersModal()}
function jlRender(ended){const V=pvEnsure();
 const allow=['jl','liga','pokale','nat','historie','karriere','privat','optionen'];if(!allow.includes(UI.scr))UI.scr='jl';
 const nav=[['jl','Ohne Verein'],['liga','Ligen'],['pokale','Pokale'],['nat','Nationalteams'],['historie','Historie'],['karriere','Karriere'],['privat','Privat'],['optionen','Optionen']];
 $('#app').innerHTML=`<header class="top"><div class="logo">DER <b>ANKICK</b></div><div class="tclub"><span style="font-size:28px;line-height:1" aria-hidden="true">👤</span><div><div class="nm">${esc(G.mgr||'Manager')} · ohne Verein</div><div class="sub">${seasonLbl(G.y)} · ${G.ended?'Sommerpause':esc(stepLbl(G.step))} <span class="hide-m">· Woche ${Math.min(G.step+1,G.sched.length)}/${G.sched.length}</span></div></div></div>
 <div class="cash ${V.cash<0?'neg':''}" title="Dein Privatkonto">${fmtM(V.cash)}</div><button class="btn hide-m" data-a="slots" title="Spielstände speichern, laden und löschen" aria-label="Spielstände">💾</button><button class="btn red" data-a="weiter" style="min-width:110px">${G.ended?'Neue Saison ▸':ended?'Saisonabschluss':'Woche abwarten ▸'}</button></header>
 <div class="wrap"><nav class="side" aria-label="Menü">${nav.map(([k,t])=>`<button data-a="nav" data-v="${k}" class="${UI.scr===k?'cur':''}">${t}</button>`).join('')}</nav><main id="main"></main></div>`;
 $('#main').innerHTML=(SCR[UI.scr]||SCR.jl)();if(UI._ls!==UI.scr){UI._ls=UI.scr;window.scrollTo(0,0)}hhSet()}
SCR.jl=()=>{const J=G.jl||{y:G.y,s:0};const V=pvEnsure();const rep=Math.round(G.mrep||30);const co=COUNTRIES[UL().ci];
 const sk=(G.sackY&&G.sackY.y===G.y?G.sackY.l:[]).filter(x=>C(x.id).c===UC().c).slice(0,12);
 const since=J.y===G.y?(J.s>0?'seit '+stepLbl(J.s):'seit Saisonbeginn'):'seit der Saison '+seasonLbl(J.y);
 const rl=rep>=80?'Weltklasse':rep>=65?'Spitzentrainer':rep>=50?'Etabliert':rep>=35?'Aufstrebend':'Unbekannt';
 return `<h2>Ohne Verein</h2><div class="grid g2"><div class="card"><h3>Deine Lage</h3><p style="margin:0 0 8px">Du bist ${since} ohne Verein. Es gibt kein Gehalt, Miete und Lebenshaltung laufen weiter. Privatkonto: <b>${fmtM(V.cash)}</b>.</p>
  <div class="small">Ruf als Trainer: <b>${rl}</b> (${rep})</div><div class="ivbar" style="margin:6px 0 10px"><i style="left:${rep}%"></i></div>
  <p class="small mu" style="margin:0 0 12px">Entlässt ein Verein in ${esc(co.n)} seinen Trainer und passt er zu deinem Ruf, meldet er sich bei dir. Am Saisonende melden sich Vereine aus allen Ländern für die neue Spielzeit. Jede Saison ohne Verein kostet etwas Ruf.</p>
  <div class="row">${G.ended?`<button class="btn red" data-a="weiter">Neue Saison beginnen</button>`:`<button class="btn red" data-a="weiter">Woche abwarten</button><button class="btn" data-a="jlSkip">Bis zum nächsten Angebot abwarten</button>`}</div></div>
  <div class="card"><h3>Trainerwechsel in ${esc(co.n)} ${seasonLbl(G.y)}</h3>${sk.length?`<table><tbody>${sk.map(x=>{const c=C(x.id);return `<tr><td>${badge(c,20)} ${esc(c.name)}</td><td class="small mu">${esc(lgName(G.L[c.lg]))}</td><td class="small">Platz ${x.pos} · ${esc(stepLbl(x.w))}</td></tr>`}).join('')}</tbody></table>`:'<p class="mu small">In dieser Saison musste noch kein Trainer gehen.</p>'}</div></div>
  <div class="card" style="margin-top:14px"><h3>Neuigkeiten</h3>${G.news.slice(0,14).map(n=>`<div class="small" style="padding:5px 0;border-bottom:1px solid var(--ln)">${esc(n.t)}</div>`).join('')||'<p class="mu small">Noch nichts Neues.</p>'}</div>`};
Object.assign(ACT,{jlSkip:()=>jlSkip()});
// ---------- Privat-Bildschirm ----------
function pvCurve(){const h=G.pv.h;if(h.length<2)return '<p class="small mu">Die Kurve wächst mit jeder Spielwoche.</p>';const W=640,H=170,vs=h.map(x=>x[2]);const mn=Math.min(0,...vs),mx=Math.max(...vs,1);const X=i=>8+i*(W-16)/(h.length-1),Y=v=>H-18-(v-mn)/(mx-mn||1)*(H-34);
 const pts=h.map((x,i)=>X(i).toFixed(1)+','+Y(x[2]).toFixed(1)).join(' ');const yrs=[];h.forEach((x,i)=>{if(i&&x[0]!==h[i-1][0])yrs.push([i,x[0]])});
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block"><line x1="8" x2="${W-8}" y1="${Y(0)}" y2="${Y(0)}" stroke="#cbd5e1" stroke-dasharray="3 3"/>${yrs.map(([i,y])=>`<line x1="${X(i)}" x2="${X(i)}" y1="8" y2="${H-18}" stroke="#e2e8f0"/><text x="${X(i)+3}" y="${H-4}" font-size="11" fill="#64748b">${seasonLbl(y)}</text>`).join('')}<polyline points="${pts}" fill="none" stroke="#16a34a" stroke-width="2.5"/><text x="${W-8}" y="16" text-anchor="end" font-size="12" fill="#0f172a" font-weight="700">${fmtM(vs[vs.length-1])}</text></svg>`}
function pvEnBar(){const e=Math.round(G.pv.en);return `<div class="row" style="justify-content:space-between"><span>Energie</span><b>${e}</b></div><div class="enbar"><i style="width:${e}%;background:${e<25?'#dc2626':e<50?'#f59e0b':'#16a34a'}"></i></div><div class="small mu">Training wirkt ${Math.round((pvEnF()-1)*100)>=0?'+':''}${Math.round((pvEnF()-1)*100)} %</div>`}
SCR.privat=()=>{const V=pvEnsure();const co=pvCo();const t=UI.pvt||'ov';const n=Math.max(40,G.sched.length||60);
 const nav=subnav([['ov','Übersicht'],['wohnen','Wohnen'],['garage','Garage'],['anlagen','Geldanlage'],['urlaub','Urlaub']],t,'pvTab');
 const home=V.home.k==='rent'?(PV_RENT.find(r=>r[0]===V.home.t)||PV_RENT[0])[1]+' (Miete)':(()=>{const p=V.props.find(x=>x.id===V.home.id);return p?(PV_BUY.find(b=>b[0]===p.t)||['',''])[1]+' (Eigentum)':'–'})();
 const inc=Math.round(((G.mc&&G.mc.w)||0)*(1-co[1]));
 let body='';
 if(t==='ov'){body=`<div class="pvg4" style="margin-bottom:12px">${[['Vermögen',fmtM(pvWorth())],['Bargeld',fmtM(V.cash)],['Immobilien',fmtM(pvPropVal())],['Anlagen',fmtM(V.sav+pvFundVal())]].map(([a,b])=>`<div class="card pvst"><div class="small mu">${a}</div><div class="big">${b}</div></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h3>Vermögen</h3>${pvCurve()}</div><div class="card"><h3>Du</h3><p style="margin:0 0 6px">Wohnung: <b>${esc(home)}</b></p><p style="margin:0 0 10px" class="small">Gehalt netto: <b>${fmtM(inc)}</b> pro Jahr (${Math.round(co[1]*100)} % Steuern in ${esc(COUNTRIES.find(c=>c.c===UC().c)?.n||'')})</p>${pvEnBar()}<p class="small mu" style="margin:8px 0 0">Garage: ${V.items.length?V.items.map(i=>(PV_ITEMS.find(x=>x[0]===i.t)||[])[2]).join(' '):'leer'} · Lebensstil ${pvLux()} von 10</p></div></div>
  <div class="card" style="margin-top:12px"><h3>Letzte Buchungen</h3>${V.led.length?`<table><tbody>${V.led.slice(0,12).map(l=>`<tr><td class="small mu">${seasonLbl(l.y)}</td><td>${esc(l.t)}</td><td class="num ${l.v<0?'pvn':'pvp'}">${l.v?(l.v>0?'+':'')+fmtM(l.v):''}</td></tr>`).join('')}</tbody></table>`:'<p class="small mu">Noch keine. Gehalt und Lebenshaltung laufen jede Woche automatisch.</p>'}</div>`}
 if(t==='wohnen'){const st=pvClubStyle();body=`<div class="grid g2"><div class="card"><h3>Mieten</h3><p class="small mu">In der Nähe von ${esc(UC().name)} · Preise pro Jahr</p>${PV_RENT.map(r=>{const cur=V.home.k==='rent'&&V.home.t===r[0];return `<div class="pvrow"><span><b>${r[1]}</b><span class="small mu"> · ${fmtM(niceRound(r[2]*co[0]))}/Jahr${r[3]?' · Lebensstil +'+r[3]:''}</span></span>${cur?'<span class="tag g">deine Wohnung</span>':`<button class="btn sm" data-a="pvRent" data-v="${r[0]}">Einziehen</button>`}</div>`}).join('')}</div>
  <div class="card"><h3>Kaufen</h3><p class="small mu">Preise in ${esc(COUNTRIES.find(c=>c.c===UC().c)?.n||'')} · Bargeld: ${fmtM(V.cash)}</p>${PV_BUY.map(b=>`<div class="pvrow"><span><b>${b[1]}</b><span class="small mu"> · ${fmtM(niceRound(b[2]*co[0]))}${b[4]?'':' · Ferienhaus: Urlaub günstiger'}${b[3]>=2&&st<0?' · <span style="color:#b45309">Fans könnten das protzig finden</span>':''}</span></span><button class="btn sm" data-a="pvBuy" data-v="${b[0]}" ${V.cash<niceRound(b[2]*co[0])?'disabled':''}>Kaufen</button></div>`).join('')}</div></div>
  <div class="card" style="margin-top:12px"><h3>Deine Immobilien</h3>${V.props.length?V.props.map(p=>{const b=PV_BUY.find(x=>x[0]===p.t);const u={self:'du wohnst hier',rent:'vermietet (+4 %/Jahr)',empty:'steht leer'}[p.use];const d=p.val-p.buy;return `<div class="pvrow"><span><b>${b[1]}</b> <span class="small mu">bei ${esc(p.city)} · Wert ${fmtM(p.val)} (<span class="${d<0?'pvn':'pvp'}">${d>=0?'+':''}${fmtM(d)}</span>) · ${u}</span></span><span class="row" style="gap:4px">${p.use!=='self'&&b[4]?`<button class="btn sm" data-a="pvProp" data-v="${p.id}:self">Einziehen</button>`:''}${p.use!=='rent'?`<button class="btn sm" data-a="pvProp" data-v="${p.id}:rent">Vermieten</button>`:''}${p.use==='rent'?`<button class="btn sm" data-a="pvProp" data-v="${p.id}:empty">Leer stehen</button>`:''}<button class="btn sm" data-a="pvProp" data-v="${p.id}:sell">Verkaufen</button></span></div>`}).join(''):'<p class="small mu">Noch keine. Eine eigene Wohnung spart die Miete und kann an Wert gewinnen. Kosten: 1 % des Werts pro Jahr.</p>'}</div>`}
 if(t==='garage'){const st=pvClubStyle();body=`<div class="card" style="margin-bottom:12px"><p class="small" style="margin:0">${st<0?'Dein Verein ist <b>bodenständig</b>: Protzige Anschaffungen (Lebensstil ab +2) kosten Sympathie bei Fans und Vorstand.':st>0?'Dein Verein ist <b>glamourös</b>: Luxus kommt bei Fans und Presse gut an.':'Bei deinem Verein fällt ein bisschen Luxus nicht weiter auf.'}</p></div>
  <div class="grid g2"><div class="card"><h3>Deine Garage</h3>${V.items.length?V.items.map(i=>{const d=PV_ITEMS.find(x=>x[0]===i.t);return `<div class="pvrow"><span>${d[2]} <b>${d[1]}</b> <span class="small mu">Wert ${fmtM(i.val)} · Unterhalt ${fmtM(Math.round(d[3]*d[5]))}/Jahr</span></span><button class="btn sm" data-a="pvSellI" data-v="${i.id}">Verkaufen</button></div>`}).join(''):'<p class="small mu">Noch leer.</p>'}</div>
  <div class="card"><h3>Händler</h3>${PV_ITEMS.map(d=>`<div class="pvrow"><span>${d[2]} <b>${d[1]}</b> <span class="small mu">${fmtM(d[3])}${d[4]?' · Lebensstil +'+d[4]:''}${d[6]>0?' · gewinnt an Wert':''}</span></span><button class="btn sm" data-a="pvBuyI" data-v="${d[0]}" ${V.cash<d[3]?'disabled':''}>Kaufen</button></div>`).join('')}</div></div>`}
 if(t==='anlagen'){const fv=pvFundVal();const perf=V.fund.in?Math.round((fv/V.fund.in-1)*100):0;body=`<div class="grid g2"><div class="card"><h3>Sparkonto</h3><div class="big">${fmtM(V.sav)}</div><p class="small mu">1,5 % Zinsen pro Jahr, kein Risiko.</p><div class="row" style="gap:6px">${mIn('pv_s',10000,120,5000)}<button class="btn sm" data-a="pvMoney" data-v="sIn">Einzahlen</button><button class="btn sm" data-a="pvMoney" data-v="sOut">Abheben</button></div></div>
  <div class="card"><h3>Aktienfonds</h3><div class="big">${fmtM(fv)}</div><p class="small mu">Langfristig etwa 6 % pro Jahr – kann aber deutlich schwanken. Kurs: ${V.fund.nav.toFixed(1)}${V.fund.in?` · Ergebnis: <span class="${perf<0?'pvn':'pvp'}">${perf>=0?'+':''}${perf} %</span>`:''}</p><div class="row" style="gap:6px">${mIn('pv_f',10000,120,5000)}<button class="btn sm" data-a="pvMoney" data-v="fIn">Kaufen</button><button class="btn sm" data-a="pvMoney" data-v="fOut">Verkaufen</button></div></div></div><p class="small mu">Bargeld: ${fmtM(V.cash)}</p>`}
 if(t==='urlaub'){const k=pvBreak();const done=V.vac===G.y+':'+k;const own=V.props.some(p=>!(PV_BUY.find(b=>b[0]===p.t)||[])[4]);
  body=`<div class="grid g2"><div class="card"><h3>Deine Energie</h3>${pvEnBar()}<p class="small mu" style="margin:8px 0 0">Während der Saison sinkt die Energie jede Woche, nach Niederlagen etwas mehr. In den Pausen erholst du dich ein wenig – richtig auftanken kannst du im Urlaub.</p></div>
  <div class="card"><h3>Urlaub buchen</h3>${!k?'<p class="mu">Urlaub geht nur in der Sommervorbereitung oder in der Winterpause.</p>':done?'<p class="mu">In dieser Pause warst du schon im Urlaub.</p>':PV_VAC.map(v=>{const c=Math.round(v[2]*(own?.4:1));return `<div class="pvrow"><span><b>${v[1]}</b> <span class="small mu">${fmtM(c)} · Energie +${v[3]+(own?10:0)}</span></span><button class="btn sm" data-a="pvVac" data-v="${v[0]}" ${V.cash<c?'disabled':''}>Buchen</button></div>`}).join('')+(own?'<p class="small mu">Mit eigenem Ferienhaus günstiger und erholsamer.</p>':'')}</div></div>`}
 return `<h2>Privat</h2>${nav}${body}`};
function pvMoveModal(p){const b=PV_BUY.find(x=>x[0]===p.t);modal(`<h2>Umzug</h2><p>Du wechselst zu <b>${esc(UC().name)}</b>. Was passiert mit deiner ${esc(b[1])} bei ${esc(p.city)} (Wert ${fmtM(p.val)})?</p>
 <div class="grid" style="gap:8px"><button class="btn" data-a="pvMv" data-v="sell">Verkaufen – ${fmtM(Math.round(p.val*.95))} nach Gebühren</button><button class="btn" data-a="pvMv" data-v="rent">Vermieten – etwa ${fmtM(Math.round(p.val*.04))} pro Jahr</button><button class="btn" data-a="pvMv" data-v="empty">Behalten und leer stehen lassen</button></div><p class="small mu" style="margin:8px 0 0">Am neuen Ort mietest du zunächst eine kleine Wohnung.</p>`)}
Object.assign(ACT,{pvTab:v=>{UI.pvt=v;renderAll()},
 pvRent:v=>{toast(pvRent(v));save();renderAll()},pvBuy:v=>{toast(pvBuy(v));save();renderAll()},
 pvProp:v=>{const[id,a]=v.split(':');toast(pvProp(+id,a));save();renderAll()},
 pvBuyI:v=>{toast(pvItemBuy(v));save();renderAll()},pvSellI:v=>{toast(pvItemSell(+v));save();renderAll()},
 pvMoney:v=>{toast(pvMoney(v,num(v[0]==='s'?'#pv_s':'#pv_f')));save();renderAll()},
 pvVac:v=>{toast(pvVacation(v));save();renderAll()},
 pvMv:v=>{const V=G.pv;const p=V.props.find(x=>x.id===V.home.id);V.home={k:'rent',t:'r1',cid:G.uc};if(p){p.use='empty';if(v==='sell')toast(pvProp(p.id,'sell'));else if(v==='rent')toast(pvProp(p.id,'rent'))}news('Umzug: Du mietest eine kleine Wohnung in der Nähe von '+UC().name+'.','board');save();followModal()}});

G=null;renderStart();srvInit().then(async()=>{if(SRV.on&&!UI.start.name)UI.start.name=SRV.user.display||'';const v=await readSave();const m=await slotsRead();UI.hasSave=!!v||!!UI.srvAuto;UI.svAny=m.some(Boolean);if(!G)renderStart()});
}
