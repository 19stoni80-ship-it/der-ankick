// ===== ENGINE =====
let R=Math.random;
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[Math.floor(R()*a.length)];
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const gauss=()=>(R()+R()+R()+R()-2)*1.73;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function hash(s){let h=2166136261;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
const NPS={};for(const k in NP)NPS[k]=[NP[k][0].split(' '),NP[k][1].split(' ').map(x=>x.replace(/_/g,' '))];

// ---- Namensregeln ----
const VM={a:'e',e:'i',i:'o',o:'u',u:'a',á:'é',é:'í',í:'ó',ó:'ú',ú:'á',à:'è',è:'ì',ì:'ò',ò:'ù',ù:'à',ä:'ö',ö:'ü',ü:'ä',â:'ê',ê:'î',î:'ô',ô:'û',û:'â',ã:'õ',õ:'ã',ı:'u',ø:'å',å:'ø'};
const CM={b:'p',c:'k',d:'t',f:'v',g:'k',h:'n',j:'y',k:'g',l:'r',m:'n',n:'m',p:'b',q:'k',r:'l',s:'z',t:'d',v:'w',w:'v',x:'s',y:'i',z:'s',ç:'s',ñ:'n'};
function swapCh(c,map){const lc=c.toLowerCase();const r=map[lc];return c===lc?r:r.toUpperCase()}
// Nachname: erster Selbstlaut wird getauscht
function altSurname(s){for(let i=0;i<s.length;i++){const lc=s[i].toLowerCase();if(VM[lc])return s.slice(0,i)+swapCh(s[i],VM)+s.slice(i+1)}return s}
// Vorname: wird durch einen anderen Vornamen derselben Herkunft ersetzt
function altFirst(f,nat){const pool=NPS[NATPOOL[nat]||'ENG'][0];let i=hash(f+nat)%pool.length;if(pool[i]===f)i=(i+1)%pool.length;return pool[i]}
function altPlayer(full,nat){const ps=full.split(' ');if(ps.length===1)return['',altSurname(full)];return[altFirst(ps[0],nat),altSurname(ps.slice(1).join(' '))]}
// Verein: genau zwei Buchstaben werden geändert
function altClub(name){
 const ws=name.split(' ');
 const letters=w=>w.replace(/[^A-Za-zÀ-ÿ]/g,'').length;
 let el=ws.map((w,i)=>({w,i})).filter(o=>letters(o.w)>=4&&!/^\d/.test(o.w));
 if(!el.length)el=ws.map((w,i)=>({w,i})).filter(o=>letters(o.w)>=2);
 el.sort((a,b)=>b.w.length-a.w.length);
 const h=hash(name),used=new Set();
 [el[0],el[1]||el[0]].forEach((t,k)=>{
  const w=ws[t.i];let cand=[];
  for(const map of[VM,CM]){for(let j=1;j<w.length;j++)if(map[w[j].toLowerCase()]&&!used.has(t.i+':'+j))cand.push(j);if(cand.length)break}
  if(!cand.length)return;
  const j=cand[(h>>>(k*9))%cand.length];used.add(t.i+':'+j);
  const lc=w[j].toLowerCase();const map=VM[lc]?VM:CM;
  ws[t.i]=w.slice(0,j)+swapCh(w[j],map)+w.slice(j+1);
 });
 return ws.join(' ');
}

// ---- Hilfen ----
let G=null;let NTJ_LIVE=null,NTJ_REC=null;const myCid=()=>NTJ_LIVE!=null?NTJ_LIVE:G.uc;
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const C=id=>id>=1e5?G.NTA[id-1e5]:G.C[id],P=id=>G.P[id]||(G.NP&&G.NP[id]);
const UC=()=>G.C[G.uc];
// ---------- Gemeinsame Karriere: mehrere Manager in einem Spielstand ----------
// Welt-Daten teilen sich alle; alles andere (Finanzen, Mitarbeiter, Sponsoren, News …) gehört dem jeweiligen Manager (Slice).
const HU=id=>id===G.uc&&!G.jl||!!(G.mp&&G.mp.mgr.some(m=>m.uc===id));
const MPW=new Set(['v','y','y0','P','C','L','step','NTA','NP','ntx','int','cup','eu','euQ','sched','smk','smn','startD','eco','presim','ended','mp','uc','sclP']);
function mpSwitch(i){const M=G.mp;if(!M||M.cur===i)return;const a=M.mgr[M.cur];const sl={};for(const k of Object.keys(G))if(!MPW.has(k)){sl[k]=G[k];delete G[k]}a.sl=sl;const b=M.mgr[i];for(const k in b.sl)G[k]=b.sl[k];b.sl=null;G.uc=b.uc;M.cur=i;CUR_COMP=null}
function mpEach(fn){if(!G.mp)return;const me=G.mp.cur;try{G.mp.mgr.forEach((m,i)=>{if(i===me)return;mpSwitch(i);fn(i,m)})}finally{mpSwitch(me)}}
function mpInit(id,name,uid,uname){G.mp={id,name,mgr:[{uid,name:uname,uc:G.uc,sl:null}],cur:0,turn:0,wk:null}}
// neuen Manager mit eigenem Verein in den Spielstand aufnehmen (nur vor dem Start)
function mpAdd(uid,uname,cid){const M=G.mp;const me=M.cur;const sl={};for(const k of Object.keys(G))if(!MPW.has(k)){sl[k]=G[k];delete G[k]}M.mgr[me].sl=sl;
 M.mgr.push({uid,name:uname,uc:cid,sl:null});M.cur=M.mgr.length-1;G.uc=cid;const cl=UC();cl.xi=null;cl.bench=null;
 G.mgr=uname;G.news=[];G.hist=[];G.offers=[];G.ev=null;G.stoff=[];G.pend=[];initClubState();G.conf=60;G.fan=60;G.mrep=30;mcNew(3);G.yl=1;G.tp=TR_PRESET.std[1].map(d=>d.slice());G.trainInt=1;G.loan=0;
 G.loanMax=niceRound(Math.max(5e5,Math.pow(1.18,cl.ts-50)*3e5));G.fin={};G.finY=G.y;G.finOpen=cl.money;seasonGoal();trbSet('S');G.camp=0;G.tb=0;G.tkn=0;G.cal={y:G.y,b:{},ev:[],n:0,auto:true};calInit();devSnap();
 news('Willkommen, '+uname+'! Du bist neuer Trainer und Manager bei '+cl.name+'.','board');mpSwitch(me)}
// Ergebnisse aller Manager-Spiele dieser Woche: gespielte übernehmen, fehlende (Zug ausgelassen) simulieren
function mpPrepare(){const M=G.mp;const tag=G.y+':'+G.step;if(!M.wk||M.wk.t!==tag)M.wk={t:tag,r:{}};if(!G.presim||G.presim._t!==tag)G.presim={_t:tag};const me=M.cur;
 try{M.mgr.forEach((m,i)=>{mpSwitch(i);const f=userFixture();if(!f||f.fr)return;const k=f.h+'-'+f.a;if(!M.wk.r[k])M.wk.r[k]=simMatch(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral,eu:f.eu})})}finally{mpSwitch(me)}
 for(const k in M.wk.r)G.presim[k]=M.wk.r[k]}
function mpRecord(res){if(!G.mp||!res)return;const tag=G.y+':'+G.step;if(!G.mp.wk||G.mp.wk.t!==tag)G.mp.wk={t:tag,r:{}};G.mp.wk.r[res.h+'-'+res.a]=res}
function mpPlayed(f){const w=G.mp&&G.mp.wk;return f&&w&&w.t===G.y+':'+G.step&&w.r?w.r[f.h+'-'+f.a]||null:null}
const mpIdx=uc=>G.mp?G.mp.mgr.findIndex(m=>m.uc===uc):-1;
function mpNewsTo(uc,t,k){const i=mpIdx(uc);if(i<0)return;if(i===G.mp.cur)return news(t,k);const sl=G.mp.mgr[i].sl;if(sl&&sl.news){sl.news.unshift({y:G.y,w:G.step+1,t,k:k||'info'});if(sl.news.length>80)sl.news.length=80}}
const fmtM=v=>{const a=Math.abs(v),s=v<0?'-':'';if(a>=1e6)return s+(a/1e6).toLocaleString('de-DE',{maximumFractionDigits:a>=1e8?0:1})+' Mio. €';if(a>=1e3)return s+Math.round(a/1e3).toLocaleString('de-DE')+' Tsd. €';return s+Math.round(a)+' €'};
const pname=p=>p.f?p.f+' '+p.l:p.l;
const pshort=p=>p.f?p.f[0]+'. '+p.l:p.l;
const seasonLbl=y=>y+'/'+String((y+1)%100).padStart(2,'0');
function niceRound(v){return v<1e6?Math.round(v/5000)*5000:Math.round(v/1e5)*1e5}
function pval(p){
 const a=p.a,af=a<=19?1.6:a<=21?1.5:a<=24?1.3:a<=27?1.1:a<=29?.9:a<=31?.65:a<=33?.4:.2;
 const pot=1+Math.max(0,p.pt-p.s)*(a<24?.025:.006);
 return Math.max(5000,niceRound(50000*Math.pow(1.2,p.s-50)*af*pot));
}
const wInf=()=>Math.pow(1.025,Math.max(0,(G&&G.y||2026)-(G&&G.y0||2026)));
function wageFor(p){return Math.max(12000,niceRound((15000+3.2*Math.pow(pval(p),.85))*wInf()))}

// ---- Positionen ----
const CP={AV:{IV:.9,FL:.85,DM:.8},IV:{AV:.88,DM:.88},DM:{ZM:.93,IV:.86,AV:.78},ZM:{DM:.93,OM:.92,FL:.8},OM:{ZM:.9,FL:.88,ST:.86},FL:{OM:.88,ST:.85,AV:.78,ZM:.8},ST:{FL:.85,OM:.85}};
function compat(pp,slot){if(pp===slot)return 1;if(pp==='TW'||slot==='TW')return .3;return CP[pp][slot]||.7}
function peff(p,slot){const b=p.s+p.fo*.5+(p.mo-60)*.05;const fit=p.fi>=85?1:1-(85-p.fi)*.007;return b*compat(p.p,slot||p.p)*fit}
// Sperren gelten nur im Wettbewerb, in dem sie entstanden sind (L Liga, P Pokal, E Europapokal); Test- und Länderspiele sind frei
let CUR_COMP=null,EU_K=null;
const stepComp=()=>{const st=G.sched&&G.sched[Math.min(G.step,G.sched.length-1)];return !st?'L':st.k==='P'?'P':st.k==='E'?'E':st.k==='L'?'L':'F'};
const susIn=(p,c)=>{if(typeof c!=='string'||!c)c=CUR_COMP||stepComp();if(c==='F'||c==='N')return 0;return c==='L'?(p.sus||0):((p.susc&&p.susc[c])||0)};
const avail=(p,c)=>p.inj<=0&&susIn(p,typeof c==='string'?c:null)<=0;
const SLOTPRIO={TW:0,ST:1,IV:2,AV:3,DM:4,ZM:5,OM:6,FL:7};
function formOf(cl){return cl.lay&&cl.lay.length===11?cl.lay:FORM[cl.form]||FORM['4-4-2']}
// Position aus Feldkoordinaten (x: Breite 0-100, y: 0 eigenes Tor -> 100 gegnerisches Tor)
function posFromXY(x,y){const w=x<22||x>78;if(y<34)return w?'AV':'IV';if(y<46)return w?'AV':'DM';if(y<62)return w?'FL':'ZM';if(y<75)return w?'FL':'OM';return(x<18||x>82)?'FL':'ST'}
const stars=p=>clamp(Math.round((p.pt-40)/11*2)/2,.5,5);
function autoLineup(cl,form){
 const slots=form?FORM[form]:formOf(cl);const pool=cl.sq.map(P).filter(avail);const used=new Set();const xi=Array(11).fill(null);
 const order=[...slots.keys()].sort((a,b)=>SLOTPRIO[slots[a][0]]-SLOTPRIO[slots[b][0]]);
 for(const i of order){let best=null,bv=-1;for(const p of pool){if(used.has(p.id))continue;const v=peff(p,slots[i][0]);if(v>bv){bv=v;best=p}}if(best){xi[i]=best.id;used.add(best.id)}}
 const rest=pool.filter(p=>!used.has(p.id)).sort((a,b)=>b.s-a.s);
 const bench=[];const gk=rest.find(p=>p.p==='TW');if(gk)bench.push(gk.id);
 for(const p of rest){if(bench.length>=9)break;if(!bench.includes(p.id))bench.push(p.id)}
 return{xi,bench};
}
const LU_MODES={best:['Beste Elf (automatisch)',null],str:['Stärkste Spieler',p=>p.s],form:['Formstärkste Spieler',p=>p.fo*3+p.s*.1],formlow:['Formschwächste Spieler',p=>-p.fo*3+p.s*.05],few:['Wenigste Einsätze',p=>-p.st[0]*5+p.s*.05],many:['Meiste Einsätze',p=>p.st[0]*5+p.s*.05],young:['Jüngste Spieler',p=>-p.a*5+p.s*.05],old:['Erfahrenste Spieler',p=>p.a*5+p.s*.05],fit:['Fitteste Spieler',p=>p.fi+p.s*.05]};
function autoLineupBy(cl,mode){const f=(LU_MODES[mode]||[])[1];if(!f)return autoLineup(cl);const slots=formOf(cl);const pool=cl.sq.map(P).filter(avail);const used=new Set();const xi=Array(11).fill(null);
 const order=[...slots.keys()].sort((a,b)=>SLOTPRIO[slots[a][0]]-SLOTPRIO[slots[b][0]]);
 for(const i of order){const pos=slots[i][0];const free=pool.filter(p=>!used.has(p.id)&&(pos==='TW'?p.p==='TW':p.p!=='TW'));
  const fit=free.filter(p=>peff(p,pos)>=p.s*.9);const cand=(fit.length?fit:free).sort((a,b)=>f(b)-f(a));const best=cand[0]||pool.find(p=>!used.has(p.id));if(best){xi[i]=best.id;used.add(best.id)}}
 const rest=pool.filter(p=>!used.has(p.id)).sort((a,b)=>f(b)-f(a));const bench=[];const gk=rest.find(p=>p.p==='TW');if(gk)bench.push(gk.id);for(const p of rest){if(bench.length>=9)break;if(!bench.includes(p.id))bench.push(p.id)}
 return{xi,bench}}
function teamStr(cl){const{xi}=autoLineup(cl);let s=0,n=0;formOf(cl).forEach((sl,i)=>{if(xi[i]!=null){s+=peff(P(xi[i]),sl[0]);n++}});return n?s/11:0}

// ---- Welt erzeugen ----
let NEXTP=1;
function mkPlayer(nat,pos,age,s,pt,cl){const _new=!!G.startD;
 const pool=NPS[NATPOOL[nat]||'ENG'];
 const p={id:NEXTP++,f:pick(pool[0]),l:pick(pool[1]),n:nat,p:pos,a:age,s:clamp(s,15,97),pt:0,fo:0,fi:100,mo:ri(60,80),c:G.y+ri(1,4),w:0,cl:cl,inj:0,sus:0,tl:0,st:[0,0,0,0,0,0,0],ct:[0,0]};
 p.pt=clamp(Math.max(p.s,pt!=null?pt:p.s+Math.max(0,24-age)*ri(1,3)+ri(0,3)),p.s,99);
 p.w=wageFor(p);G.P[p.id]=p;if(_new&&cl!=null&&cl>=0)thAdd(p,-2,cl,{t:'youth'});return p;
}
function rndNat(c){return R()<(DOMFOR[c]??.6)?c:pick(FOREIGN.filter(x=>x!==c))}
const QUOTA={TW:3,AV:4,IV:4,DM:2,ZM:3,OM:2,FL:3,ST:3};
function genSquad(cl,t,real){
 const need={...QUOTA};const list=(SQ[real]||'').split(';').filter(Boolean).map(x=>x.split(','));
 let bump=0;if(list.length>=8){const ss=list.map(x=>+x[4]).sort((a,b)=>b-a).slice(0,14);const avg=ss.reduce((a,b)=>a+b,0)/ss.length-1;if(avg<t-3){bump=Math.round(t-3-avg);t=t-3}else t=avg;cl.t=t}
 list.forEach(([nm,nat,pos,yob,s],k)=>{const age=G.y-(+yob<40?2000:1900)-(+yob);const[f,l]=altPlayer(nm,nat);const p=mkPlayer(nat,pos,age,(+s?+s+bump:Math.round(t-2+gauss()*3)),null,cl.id);p.f=f;p.l=l;p.real=1;
  p.pt=clamp(p.s+Math.max(0,24-age)*(1.6+R()*1.2)+ri(0,2),p.s,99);p.w=wageFor(p);p.c=G.y+ri(1,4);cl.sq.push(p.id);if(need[pos]>0)need[pos]--});
 const minTot=Math.max(0,22-cl.sq.length);let extra=0;for(const k in need)extra+=need[k];
 for(const pos in need)for(let k=0;k<need[pos];k++)addGen(cl,pos,t,list.length);
 const poss=['ZM','IV','ST','AV','FL','DM','OM'];for(let i=extra;i<minTot;i++)addGen(cl,poss[i%poss.length],t,list.length);
}
function addGen(cl,pos,t,nReal){const r=R();let age,s,pt=null;const top=nReal<11;
 if(top&&r<.45){age=ri(22,31);s=t-1.5+gauss()*2.5}else if(r<.8){age=ri(20,33);s=t-6+gauss()*3}else{age=ri(17,20);s=t-12+gauss()*3;pt=s+ri(8,26)}
 if(pos==='TW')s-=3;const p=mkPlayer(rndNat(cl.c),pos,age,Math.round(s),pt,cl.id);cl.sq.push(p.id);return p}
const COLS=['#c8102e','#0057b8','#ffd100','#006b3f','#111111','#ffffff','#6cace4','#7a003c','#f26522','#00843d','#5c2d91','#e4002b','#1d428a','#fdb913','#8a1538','#00a3e0'];
function newWorld(){
 G={v:4,y:2026,P:{},Y:{},C:[],L:[],step:0,news:[],hist:[],offers:[],ev:null};NEXTP=1;
 COUNTRIES.forEach((co,ci)=>co.lg.forEach((lg,ti)=>{
  const names=lg.clubs.split('|');const L={id:G.L.length,c:co.c,ci,t:lg.t,g:lg.g||'',n:lg.n,b:lg.b,tv:lg.tv,pr:Math.round(8+(lg.b-50)*1.3),ids:[],fx:[],res:[],r:0,tbl:{}};
  G.L.push(L);const n=names.length;
  names.forEach((real,i)=>{
   const off=-lg.sp*.35+lg.sp*Math.pow(1-i/(n-1),1.7)+gauss()*1;const t=Math.round((lg.b+off)*10)/10;
   const h=hash(real);
   const cl={id:G.C.length,name:altClub(real),rn:real,c:co.c,lg:L.id,t:t,str:t,cap:0,fb:0,price:L.pr,money:0,col:[COLS[h%16],COLS[(h>>>5)%16]],form:pick(['4-4-2','4-3-3','4-2-3-1','4-4-2','4-1-4-1','3-5-2']),tac:{a:0,e:1,s:'kurz'},xi:null,bench:null,sq:[],ts:t};
   if(cl.col[0]===cl.col[1])cl.col[1]=cl.col[0]==='#ffffff'?'#111111':'#ffffff';
   cl.cap=clamp(Math.round((2500+Math.pow(Math.max(0,t-48),2)*48)/500)*500,1500,81000);cl.fb=cl.cap*1.1;
   cl.money=niceRound(2e5+Math.pow(1.18,t-50)*2e5);
   G.C.push(cl);L.ids.push(cl.id);
   genSquad(cl,t,real);
  });
 }));
 mkGuests();
 G.C.forEach(cl=>cl.ts=teamStr(cl));
 return G;
}

// ---- Spielplan ----
function roundRobin(ids,dbl){
 const t=shuffle(ids.slice());if(t.length%2)t.push(null);const n=t.length,rounds=[];
 for(let r=0;r<n-1;r++){const m=[];for(let i=0;i<n/2;i++){const a=t[i],b=t[n-1-i];if(a!=null&&b!=null)m.push(r%2?[b,a]:[a,b])}rounds.push(m);t.splice(1,0,t.pop())}
 if(dbl)return rounds.concat(rounds.map(r=>r.map(([a,b])=>[b,a])));return rounds;
}
const isAutSplit=L=>L.c==='AUT'&&L.t===1&&L.ids.length===12;
function initLeague(L){L.fx=roundRobin(L.ids,L.ids.length<28);L.split=null;L.po=null;if(isAutSplit(L))for(let k=0;k<10;k++)L.fx.push([]);L.res=[];L.r=0;L.tbl={};L.ids.forEach(id=>L.tbl[id]=[0,0,0,0,0,0,0])}
const tblCmp=L=>(a,b)=>{const x=L.tbl[a],y=L.tbl[b];return y[6]-x[6]||(y[4]-y[5])-(x[4]-x[5])||y[4]-x[4]||C(a).name.localeCompare(C(b).name)};
// Österreich: nach 22 Runden Teilung in Meister- und Qualifikationsgruppe (je 6, Hin- und Rückrunde, Punkte bleiben voll erhalten)
function autSplit(L){const tb=L.ids.slice().sort(tblCmp(L));const M=tb.slice(0,6),Q=tb.slice(6);L.split=[M,Q];const a=roundRobin(M,true),b=roundRobin(Q,true);for(let k=0;k<10;k++)L.fx[22+k]=a[k].concat(b[k]);
 if(L.ids.includes(G.uc))news('Grunddurchgang beendet: Wir spielen in der '+(M.includes(G.uc)?'Meistergruppe':'Qualifikationsgruppe')+'.','info')}
// Europacup-Play-off: Halbfinale (ein Spiel, Heimrecht Qualifikationsgruppen-Erster), Finale mit Hin- und Rückspiel
function autPlayoff(L){if(!L.split||L.po)return;const M=L.split[0].slice().sort(tblCmp(L)),Q=L.split[1].slice().sort(tblCmp(L));const cw=G.cup&&G.cup.c===L.c?G.cup.win:null;
 let sfH=Q[0],sfA=M[3],fin=M[2];const ci=M.indexOf(cw);
 if(ci>=0&&ci<=2){sfA=M[4];fin=M[3]}else if(ci===3){sfA=M[4];fin=M[2]}else if(cw===Q[0]){sfH=Q[1];sfA=M[3];fin=M[2]}
 const sf=simMatch(sfH,sfA,{cup:true});const sw=sf.gh!==sf.ga?(sf.gh>sf.ga?sfH:sfA):(sf.pens[0]>sf.pens[1]?sfH:sfA);
 const l1=simMatch(sw,fin);const l2=simMatch(fin,sw,{cup:true,agg:[l1.ga,l1.gh]});const tf=l1.ga+l2.gh,ts=l1.gh+l2.ga;const w=tf>ts?fin:ts>tf?sw:(l2.pens[0]>l2.pens[1]?fin:sw);
 L.po={sf:[sfH,sfA,sf.gh,sf.ga,sf.pens&&sf.gh===sf.ga?sf.pens:null],f1:[sw,fin,l1.gh,l1.ga],f2:[fin,sw,l2.gh,l2.ga,l2.pens&&tf===ts?l2.pens:null],w};
 if([sfH,sfA,fin].includes(G.uc))news(w===G.uc?'Europacup-Play-off gewonnen! Wir sind international dabei.':'Europacup-Play-off verloren – Sieger ist '+C(w).name+'.','info');else news('Europacup-Play-off: '+C(w).name+' holt den letzten Europacup-Platz.','info')}// sp,s,u,n,tore,gegentore,punkte
function table(L){if(L.split)return L.split[0].slice().sort(tblCmp(L)).concat(L.split[1].slice().sort(tblCmp(L)));return L.ids.slice().sort(tblCmp(L))}
function addRes(L,h,a,gh,ga){const x=L.tbl[h],y=L.tbl[a];x[0]++;y[0]++;x[4]+=gh;x[5]+=ga;y[4]+=ga;y[5]+=gh;if(gh>ga){x[1]++;y[3]++;x[6]+=3}else if(gh<ga){y[1]++;x[3]++;y[6]+=3}else{x[2]++;y[2]++;x[6]++;y[6]++}}

// ---- Spielsimulation ----
const WT={TW:[0,0,0],AV:[.8,.2,0],IV:[1,0,0],DM:[.45,.55,0],ZM:[0,1,0],OM:[0,.6,.4],FL:[0,.4,.6],ST:[0,0,1]};
const SW={TW:0,AV:.6,IV:.7,DM:.8,ZM:1.6,OM:3.2,FL:3.4,ST:6},AW={TW:.05,AV:1.4,IV:.5,DM:1,ZM:2.6,OM:4,FL:3.8,ST:2};
function mkSide(cid,home){
 const cl=C(cid);let xi,bench;
 if((HU(cid)||cl.hum)&&cl.xi&&cl.xi.length===11){
  const ok=id=>id!=null&&P(id)&&(cl.nat?cl.sq.includes(id):P(id).cl===cid)&&avail(P(id));
  xi=cl.xi.map(id=>ok(id)?id:null);const slots=formOf(cl);
  xi.forEach((id,i)=>{if(id!=null)return;let best=null,bv=-1;for(const q of cl.sq){if(xi.includes(q)||!ok(q))continue;const v=peff(P(q),slots[i][0]);if(v>bv){bv=v;best=q}}xi[i]=best});
  bench=(cl.bench||[]).filter(id=>ok(id)&&!xi.includes(id));
  if(!bench.length)bench=autoLineup(cl).bench.filter(id=>!xi.includes(id));
 }else{const a=autoLineup(cl);xi=a.xi;bench=a.bench}
 return{cid,home,form:cl.form,lay:formOf(cl),slots:formOf(cl).map(s=>s[0]),xi,bench,tac:tacN({...cl.tac},cl),tk:(HU(cid)||cl.hum)?cl.tk||null:null,subs:0,played:new Set(xi.filter(x=>x!=null)),yc:{},red:[],inj:[],gl:{},as:{},shots:0,onT:0,auto:cid!==G.uc&&cid!==NTJ_LIVE};
}
function rateSide(S,O,m){
 let d=0,mm=0,a=0,nd=0,nm=0,na=0,g=25,ld=0,ft=0,fs=0;
 const mk=O&&O.slots?markedSlots(S,O):new Set();
 S.slots.forEach((pos,i)=>{const w=WT[pos];nd+=w[0];nm+=w[1];na+=w[2];const id=S.xi[i];if(id==null)return;let e=peff(P(id),pos);const pp=P(id);{const big=m&&(m.comp==='P'||m.comp==='E'||m.cup);if(big&&hasT(pp,'nerve'))e*=1.03;if(big&&hasT(pp,'nerv'))e*=.97;if(hasT(pp,'pass'))mm+=w[1]*e*.02;if(hasT(pp,'lead'))ld=1;if(pos==='TW'&&hasT(pp,'feet'))ft=1;if(hasT(pp,'fast')&&(pos==='ST'||pos==='FL'||pos==='OM'))fs++}if(pos==='TW')g=e;if(mk.has(i))e*=.88;const pm=piMod(S,i);if(pm.md)e*=.96;d+=w[0]*e*pm.d;mm+=w[1]*e*pm.m;a+=w[2]*e*pm.a});
 // Torwart ausgefallen? Feldspieler ins Tor
 if(S.slots[0]==='TW'&&S.xi[0]==null)g=25;
 let D=d/nd*Math.pow(nd/3.6,.25),M=mm/nm*Math.pow(nm/3.2,.25),A=a/na*Math.pow(na/3.2,.25);if(ld){D*=1.008;M*=1.008;A*=1.008}if(ft)M*=.985;if(fs&&S.tac.s==='konter')A*=1+.012*Math.min(3,fs);
 const t=S.tac;A*=1+.04*t.a;D*=1-.03*t.a;M*=1+(t.e-1)*.03;const pr=t.pr==null?1:t.pr;M*=1+.03*(pr-1);D*=1+.01*(pr-1);
 if(t.tp!=null){M*=1+.015*(t.tp-1);A*=1+.015*(t.br-1)*(t.s==='fluegel'?1.6:1);if(t.br===2&&O.tac&&O.tac.li===0)A*=1.02;if(t.br===0&&t.s==='kurz')M*=1.015;D*=1+.02*(t.li-1);M*=1+.025*(t.bv||0)}
 if(t.s==='konter'){A*=O.tac.a>0?1.06:.98}else if(t.s==='kurz'){M*=1.03;A*=.99}else if(t.s==='lang'){A*=1.02;M*=.98}else if(t.s==='fluegel'){A*=1.02}
 const hb=S.home&&!m.neutral?(S.cid===G.uc&&G.nb&&G.nb.away?1.015:1.035+(S.cid===G.uc&&G.std&&G.std.nbx?(G.std.nbx.pk.hybrid?.004:0)+(G.std.nbx.pk.heiz?.003:0):0)):1;
 const tb=S.cid===G.uc?1+(G.tb||0)+(G.tkn>0?G.tkv||0:0)+.02*stf('ana')+.004*facE('ana','video')+(S.home?.01*stf('gk'):0):1;
 {const cc=S.auto&&C(S.cid);if(cc&&cc.cq!=null){const f=1+(cc.cq-50)/50*.03;D*=f;M*=f;A*=f;if(cc.cst==='off'){A*=1.02;D*=.99}else if(cc.cst==='def'){D*=1.02;A*=.99}}}
 return{G:g*hb*tb,D:D*hb*tb,M:M*hb*tb,A:A*hb*tb};
}
const TX={
 miss:['{P} zieht ab – knapp vorbei!','{P} scheitert am glänzend reagierenden {K}.','Kopfball {P} … drüber!','{P} trifft nur den Pfosten!','Riesenchance für {T}! Doch {P} vergibt kläglich.','{P} versucht es aus 25 Metern – Abstoß.','{P} kommt einen Schritt zu spät.','{K} faustet den Ball nach einem Schuss von {P} weg.','{P} nimmt den Ball volley – an die Latte!'],
 goal:['TOOOR! {P} schiebt eiskalt ein!','TOOOR für {T}! {P} mit einem Hammer in den Winkel!','TOR! {P} vollendet nach Vorarbeit von {A}!','{P} lässt zwei Mann stehen und trifft – TOOOR!','Abstauber! {P} steht goldrichtig.','TOOOR! {P} mit dem Kopf nach Flanke von {A}!','{P} zirkelt den Freistoß ins Netz – TOOOR!'],
 yellow:['Gelbe Karte für {P} nach hartem Einsteigen.','{P} sieht Gelb wegen Meckerns.','Taktisches Foul von {P} – Gelb.','{P} hält sein Gegenüber am Trikot fest – Gelb.'],
 red:['ROT! {P} fliegt nach einer Notbremse vom Platz!','Glatt Rot für {P}! Das war eine Blutgrätsche.'],
 inj:['{P} bleibt verletzt liegen – es geht nicht weiter.','Bitter: {P} hat sich verletzt.'],
 fill:['Ruhige Phase im Mittelfeld.','Die Fans von {T} machen mächtig Stimmung.','{T} lässt den Ball gut laufen.','Ein Flitzer läuft aufs Feld – kurze Unterbrechung.','Der Schiedsrichter lässt Vorteil laufen.','Ecke für {T} – nichts draus geworden.','Abseits! Die Fahne geht hoch.','{T} versucht es über die Flügel.','Ballverlust im Aufbauspiel von {T}.','Die Trainerbank von {T} gestikuliert wild.','Der Platzwart schaut besorgt auf die tiefen Stellen im Rasen.']
};
const fillT=(s,o)=>s.replace(/\{(\w)\}/g,(_,k)=>o[k]||'');
class Match{
 constructor(h,a,o={}){this.comp=o.nat?'N':EU_K?'E':stepComp();this.euk=this.comp==='E'?(EU_K||o.eu||euUserComp()):null;CUR_COMP=this.comp;this.nat=!!o.nat;this.agg=o.agg||null;this.cup=!!o.cup;this.neutral=!!o.neutral;this.txt=!!o.txt;if(o.fr)this.isFr=true;if(o.duel)this.duel=true;this.s=[mkSide(h,1),mkSide(a,0)];if(!o.live)this.s.forEach(S=>S.auto=true);this.min=0;this.g=[0,0];this.log=[];this.sc=[];this.pc=[0,0];this.pens=null;this.done=false;this.ball=[50,50];if(this.txt)this.vz={sh:[],ht:[new Array(294).fill(0),new Array(294).fill(0)],hp:{},fl:[[0,0,0]],xg:[0,0],pm:[]};this.rate()}
 vzTouch(i,att){const S=this.s[i];const ks=[];S.xi.forEach((id,k)=>{if(id!=null)ks.push(k)});if(!ks.length)return;let k=ks[Math.floor(Math.random()*ks.length)];if(S.slots[k]==='TW'&&Math.random()<.8)k=ks[Math.floor(Math.random()*ks.length)];const id=S.xi[k];const l=S.lay[k];
  const x=clamp(4+l[2]*.62+(att?(l[0]==='TW'?2:14):-2)+gauss()*8,.5,104.5),y=clamp(l[1]*.68+gauss()*6,.5,67.5);this.vzAdd(i,id,x,y,1)}
 vzAdd(i,id,x,y,w){const c=Math.min(20,Math.floor(x/5))+21*Math.min(13,Math.floor(y/5));this.vz.ht[i][c]+=w;if(id!=null){const h=this.vz.hp[id]||(this.vz.hp[id]={});h[c]=(h[c]||0)+w}}
 vzShot(i,sh,q,pen,r,kind,head){let x,y;if(pen){x=94;y=34}else{const d=head?clamp(6+Math.random()*6,5,13):kind==='f'?clamp(19+Math.random()*7,17,28):clamp(7+(.6-q)*42+gauss()*3,5.5,34);const a=(Math.random()-.5)*Math.min(1.9,2.6-d/20);x=105-d*Math.cos(a);y=clamp(34+d*Math.sin(a),3,65)}
  this.vz.sh.push({m:this.min,t:i,x:Math.round(x*10)/10,y:Math.round(y*10)/10,xg:Math.round(q*100)/100,r,p:sh,pen:pen?1:0,k:kind||'',hd:head?1:0});this.vz.xg[i]+=q;this.vzAdd(i,sh,x,y,2)}
 lvl(){return this.agg?(this.g[0]+this.agg[0])===(this.g[1]+this.agg[1]):this.g[0]===this.g[1]}
 rate(){this.r=[rateSide(this.s[0],this.s[1],this),rateSide(this.s[1],this.s[0],this)]}
 say(t,k,side){if(this.txt)this.log.push({m:this.min,t,k,side})}
 tn(i){return C(this.s[i].cid).name}
 pickP(S,W,ex){let tot=0;const c=[];const O=this.s[0]===S?this.s[1]:this.s[0];const mk=markedSlots(S,O);S.slots.forEach((pos,i)=>{const id=S.xi[i];if(id==null||id===ex)return;const pm=piMod(S,i);const w=W[pos]*Math.pow(peff(P(id),pos)/70,3)*(W===SW?pm.sw:pm.aw)*(mk.has(i)?.55:1);if(w>0){c.push([id,w]);tot+=w}});let r=R()*tot;for(const[id,w]of c){r-=w;if(r<=0)return id}return c.length?c[c.length-1][0]:null}
 step(){
  if(this.done)return;this.min++;const m=this.min;const[rH,rA]=this.r;
  const pH=1/(1+Math.pow(rA.M/rH.M,2.4));this.pc[0]+=pH;this.pc[1]+=1-pH;
  if(this.vz){const sd=Math.random()<pH?0:1;this.vz.pm.push(sd);for(let t=0;t<3;t++)this.vzTouch(sd,1);this.vzTouch(1-sd,0)}
  const open=1+.05*(this.s[0].tac.a+this.s[1].tac.a)+.04*(this.s[0].tac.tp+this.s[1].tac.tp-2);
  if(R()<.104*open){const ci=R()<pH?0:1;if(!(this.s[1-ci].tac.li===2&&R()<.07))this.chance(ci)}
  else if(this.txt&&R()<.14){const i=R()<pH?0:1;this.say(fillT(pick(TX.fill),{T:this.tn(i)}),'info',i);this.ball=[ri(25,75),i?ri(20,45):ri(55,80)]}
  for(let i=0;i<2;i++){const x=(this.s[i].tac.sh?.014:0)+(this.s[1-i].tac.li===0?.006:0);if(x&&R()<x)this.chance(i)}
  for(let i=0;i<2;i++){const S=this.s[i],cf=[.6,1,1.6][S.tac.e];
   if(R()<.019*cf)this.card(i,false);else if(R()<.0011*cf)this.card(i,true);
   if(R()<.0022)this.injury(i);}
  if(this.vz)this.vz.fl.push([m,this.vz.xg[0],this.vz.xg[1]]);
  if(m===45)this.say('Halbzeit! Stand: '+this.g[0]+':'+this.g[1],'half');
  if(m>=46&&m<=88)for(let i=0;i<2;i++)if(this.s[i].auto)this.autoSub(i,m);
  if(m===105&&this.cup)this.say('Halbzeit der Verlängerung. Stand: '+this.g[0]+':'+this.g[1],'half');
  if(m>=90&&(!this.cup||(m===90&&!this.lvl())||m>=120)){
   if(this.cup&&this.lvl())this.shootout();
   this.done=true;this.say('Abpfiff! Endstand '+this.g[0]+':'+this.g[1]+(this.pens?' (i.E. '+this.pens[0]+':'+this.pens[1]+')':''),'end');
  }else if(m===90&&this.cup)this.say('Unentschieden nach 90 Minuten – es geht in die Verlängerung!','half');
 }
 chance(i){
  const S=this.s[i],O=this.s[1-i],ra=this.r[i],ro=this.r[1-i];S.shots++;
  const r0=R();const kind=r0<.05?'p':r0<.2?'c':r0<.26?'f':'';const pen=kind==='p';
  let q=clamp(.3*Math.pow(ra.A/(.62*ro.D+.38*ro.G),2),.06,.58);
  const kid=O.xi[0];const K=kid!=null?P(kid).l:'der Keeper';const gkv=kid!=null?peff(P(kid),'TW'):40;
  let sh,fa=null;
  if(pen){sh=spTaker(S,'el');if(sh==null)return;q=clamp(.6+skv(P(sh))[2]*.0028-(gkv-65)*.002-(kid!=null&&hasT(P(kid),'pk')?.1:0),.5,.9)}
  else if(kind==='c'){const tk=spTaker(S,'ec');if(tk==null)return;fa=tk;const v=S.tac.ec;
   if(v===0){sh=this.pickP(S,SW,tk);q*=.85}else{sh=hdPick(S,tk);q*=hdF(S,O,tk)*(v===2?.6+R()*.9:1)*(kid!=null&&hasT(P(kid),'gkout')?1.15:1)}}
  else if(kind==='f'){const tk=spTaker(S,'fs');if(tk==null)return;
   if(S.tac.fs===0){sh=tk;q*=clamp(.42+skv(P(tk))[0]/110,.6,1.4)*.85}else{fa=tk;sh=hdPick(S,tk);q*=hdF(S,O,tk)*.95}}
  else{
   q*=(S.tac.sh?.82:1.03)*[.93,1,1.12][O.tac.li]*(S.tac.s==='konter'&&O.tac.li===2?1.08:1)*(O.tac.bv?1.03:1);
   // Abseitsfalle des Gegners
   if(O.tac.ab&&R()<.3){if(R()<clamp(.55+(ro.D-ra.A)/80,.3,.82)){this.say('Abseits! '+this.tn(1-i)+' stellt die Falle perfekt.','info',1-i);return}q=Math.min(.75,q*1.4);this.say('Die Abseitsfalle von '+this.tn(1-i)+' geht schief – '+this.tn(i)+' ist frei durch!','info',i)}
   sh=this.pickP(S,SW)}
  if(sh==null)return;if(!pen){q*=.84;const sp=P(sh);if(hasT(sp,'sniper'))q*=1.12;if(hasT(sp,'joker')&&S.sin&&S.sin.has&&S.sin.has(sh))q*=1.25;if(!kind){if(kid!=null&&hasT(P(kid),'ref'))q*=.93;if(hasT(sp,'fast')&&O.tac.li===2)q*=1.12;const ns=O.slots.filter((ps,k2)=>(ps==='IV'||ps==='AV')&&O.xi[k2]!=null&&hasT(P(O.xi[k2]),'slow')).length;if(ns)q*=1+.05*ns*(O.tac.li===2?1.6:1)}}q=clamp(q,.03,.92);
  this.ball=[ri(30,70),i?ri(6,18):ri(82,94)];
  const nm=id=>pname(P(id));
  if(pen)this.say('Elfmeter für '+this.tn(i)+'! '+nm(sh)+' läuft an …','pen',i);
  else if(kind==='c')this.say('Ecke für '+this.tn(i)+'. '+nm(fa)+(S.tac.ec===0?' spielt sie kurz aus …':S.tac.ec===2?' zieht sie an den langen Pfosten …':' bringt sie scharf in den Fünfer …'),'info',i);
  else if(kind==='f')this.say('Freistoß für '+this.tn(i)+' aus '+ri(18,26)+' Metern. '+(fa!=null?nm(fa)+' flankt …':nm(sh)+' legt sich den Ball zurecht …'),'info',i);
  const head=(kind==='c'&&S.tac.ec!==0)||(kind==='f'&&fa!=null);
  if(R()<q){S.onT++;this.g[i]++;S.gl[sh]=(S.gl[sh]||0)+1;let as=fa;if(as==null&&!pen&&kind!=='f'&&R()<.72)as=this.pickP(S,AW,sh);if(as!=null)S.as[as]=(S.as[as]||0)+1;
   this.sc.push([this.min,sh,i,pen?'E':kind==='f'&&fa==null?'F':'']);if(this.vz)this.vzShot(i,sh,q,pen,'goal',kind,head);
   const T=pen?'Verwandelt! '+nm(sh)+' bleibt eiskalt.':head?pick(['TOOOR! '+nm(sh)+' köpft ein!','TOR! '+nm(sh)+' steigt am höchsten und nickt ein!']):kind==='f'?'TOOOR! '+nm(sh)+' zirkelt den Freistoß ins Netz!':fillT(pick(as!=null?TX.goal.filter(x=>!x.includes('Freistoß')):TX.goal.filter(x=>!x.includes('{A}')&&!x.includes('Freistoß'))),{P:nm(sh),T:this.tn(i),A:as!=null?nm(as):''});
   this.say(T+'  '+this.g[0]+':'+this.g[1],'goal',i);
  }else{const ot=R()<.45;if(ot)S.onT++;const r=pen||ot?'saved':Math.random()<.35?'blocked':'wide';if(this.vz)this.vzShot(i,sh,q,pen,r,kind,head);
   this.say(pen?K+' hält den Elfmeter von '+nm(sh)+'!':head?(ot?'Kopfball '+nm(sh)+' – '+K+' pariert!':'Kopfball '+nm(sh)+' … knapp drüber!'):kind==='f'?(ot?K+' fischt den Freistoß von '+nm(sh)+' aus dem Winkel!':nm(sh)+' setzt den Freistoß in die Mauer.'):fillT(pick(TX.miss.filter(x=>!x.includes('Kopfball'))),{P:nm(sh),K,T:this.tn(i)}),'miss',i)}
 }
 card(i,red){const S=this.s[i];const cand=S.xi.map((id,k)=>[id,k]).filter(x=>x[0]!=null&&x[1]>0);if(!cand.length)return;let[id,k]=pick(cand);if(hasT(P(id),'fair')&&R()<.6)return;if(!hasT(P(id),'hot')){const h=cand.find(x=>hasT(P(x[0]),'hot'));if(h&&R()<.3)[id,k]=h}
  if(!red){S.yc[id]=(S.yc[id]||0)+1;if(S.yc[id]<2){this.say(fillT(pick(TX.yellow),{P:pname(P(id))}),'yellow',i);return}this.say('Gelb-Rot für '+pname(P(id))+'! Das war eine Dummheit.','red',i);S.red.push([id,1])}
  else{this.say(fillT(pick(TX.red),{P:pname(P(id))}),'red',i);S.red.push([id,2])}
  S.xi[k]=null;this.rate();}
 injury(i){const S=this.s[i];const cand=S.xi.map((id,k)=>[id,k]).filter(x=>x[0]!=null);if(!cand.length)return;let[id,k]=pick(cand);if(hasT(P(id),'iron')&&R()<.65)return;if(!hasT(P(id),'inj')){const h=cand.find(x=>hasT(P(x[0]),'inj'));if(h&&R()<.3)[id,k]=h}S.inj.push(id);this.say(fillT(pick(TX.inj),{P:pname(P(id))}),'inj',i);
  S.xi[k]=null;if(S.subs<5){const pos=S.slots[k];let best=null,bv=-1;for(const b of S.bench){const v=peff(P(b),pos);if(v>bv){bv=v;best=b}}if(best!=null){this.sub(i,k,best,true)}}this.rate();}
 maxSubs(){return this.duel?5:this.isFr?11:5}
 sub(i,k,inId,forced){const S=this.s[i];if(S.subs>=this.maxSubs()||!S.bench.includes(inId))return false;const out=S.xi[k];S.xi[k]=inId;S.bench=S.bench.filter(x=>x!==inId);S.played.add(inId);(S.sin=S.sin||new Set).add(inId);S.subs++;(S.sw=S.sw||[]).push({m:this.min,o:out,n:inId,inj:!!forced});
  this.say('Wechsel bei '+this.tn(i)+': '+pname(P(inId))+(out!=null?' kommt für '+pname(P(out)):' kommt ins Spiel')+'.','sub',i);this.rate();return true}
 coQ(i){const S=this.s[i];return S.cid===G.uc?stf('co'):clamp(((C(S.cid)||{}).ts||60)/100,.3,.9)}
 autoSub(i,m){const S=this.s[i];const mx=this.maxSubs();if(S.subs>=mx||!S.bench.length)return;const q=this.coQ(i);const fr=this.isFr;
  if(fr&&m===46&&!S.gkx){S.gkx=1;const tw=S.bench.find(b=>P(b).p==='TW');if(tw&&S.xi[0]!=null&&R()<.7)this.sub(i,0,tw)}
  const out=S.bench.filter(b=>P(b).p!=='TW');
  if(!S.plan){let n;if(fr){n=Math.min(out.length,ri(7,10));const half=Math.ceil(n*.6);S.plan=[...Array(half).fill(46),...Array(n-half).fill(0).map(()=>ri(60,80))].sort((a,b)=>a-b)}
   else{n=Math.min(out.length,R()<.55+q*.25?5:4);S.plan=[ri(55,64),ri(60,68),ri(64,74),ri(70,80),ri(76,86)].slice(0,n).sort((a,b)=>a-b)}}
  const d=this.g[i]-this.g[1-i];
  if(!fr&&m===75&&Math.abs(d)>=3&&S.plan.length>3&&R()<.5)S.plan.pop();// Spiel entschieden: Wechsel sparen
  let want=S.plan.filter(x=>x<=m).length;
  const tired=S.xi.some((id,k)=>k>0&&id!=null&&(P(id).fi<60||(S.yc&&S.yc[id]&&m>=60)));if(!fr&&tired&&m>=52&&R()<.02+q*.06)want=Math.max(want,S.subs+1);
  if(S.subs>=want)return;
  const trail=d<0&&m>=60,att=['ST','FL','OM'];let worst=-1,wv=1e9;const cameOn=new Set((S.sw||[]).map(x=>x.n));
  S.xi.forEach((id,k)=>{if(id==null||k===0||cameOn.has(id))return;const p=P(id);let v=peff(p,S.slots[k])-(p.fi<75?8:0)-(p.fi<62?6:0)-(S.yc&&S.yc[id]?3+q*6:0)+R()*(8-q*5);if(trail&&!att.includes(S.slots[k])&&S.slots[k]!=='IV')v-=4*q;if(v<wv){wv=v;worst=k}});if(worst<0)return;
  const pos=S.slots[worst];let best=null,bv=-1;for(const b of out){if(!S.bench.includes(b))continue;let v=peff(P(b),pos);if(trail&&att.includes(P(b).p))v+=6*q;if(v>bv){bv=v;best=b}}
  if(best!=null&&(fr||bv>wv-14))this.sub(i,worst,best);else S.plan.pop()}
 shootout(){const ord=i=>{const S=this.s[i];const on=S.xi.filter(x=>x!=null);const l=((S.tk&&S.tk.pso)||[]).filter(id=>on.includes(id));return l.concat(on.filter(id=>!l.includes(id)).sort((a,b)=>(P(a).p==='TW')-(P(b).p==='TW')||skv(P(b))[2]-skv(P(a))[2]))};
  const L=[ord(0),ord(1)];const gk=i=>{const id=this.s[i].xi[0];return id!=null?peff(P(id),'TW'):40};
  const pr=(id,i)=>{const p=P(id);const g=this.s[1-i].xi[0];return clamp(.52+skv(p)[2]*.0042+p.fo*.008+(p.mo-60)*.0015-(gk(1-i)-65)*.003+(hasT(p,'nerve')?.05:0)-(hasT(p,'nerv')?.08:0)-(g!=null&&hasT(P(g),'pk')?.07:0),.4,.95)};
  const p=[0,0],n=[0,0];if(this.txt)this.say('Elfmeterschießen!','half');
  const kick=i=>{const id=L[i][n[i]%L[i].length];n[i]++;const ok=R()<pr(id,i);if(ok)p[i]++;if(this.txt)this.say((ok?'✔ ':'✘ ')+pname(P(id))+(ok?' verwandelt.':R()<.6?' scheitert am Torwart.':' schießt vorbei.')+' ('+p[0]+':'+p[1]+')',ok?'info':'miss',i);return ok};
  for(let k=0;k<5;k++){for(let i=0;i<2;i++){kick(i);const left=[5-n[0],5-n[1]];if(p[0]+left[0]<p[1]||p[1]+left[1]<p[0])break}if(p[0]+(5-n[0])<p[1]||p[1]+(5-n[1])<p[0])break}
  while(p[0]===p[1]){kick(0);kick(1)}
  this.pens=p;this.say('Elfmeterschießen: '+p[0]+':'+p[1]+' – '+this.tn(p[0]>p[1]?0:1)+' kommt weiter!','goal',p[0]>p[1]?0:1)}
 winner(){if(this.g[0]!==this.g[1])return this.g[0]>this.g[1]?0:1;if(this.pens)return this.pens[0]>this.pens[1]?0:1;return -1}
 run(){while(!this.done)this.step();return this}
 finalize(){
  CUR_COMP=null;if(this.res)return this.res;
  const gr={};
  if(this.nat&&this.isFr){// Testspiel: Noten, Torschützen, Fitness und Form – keine Statistik, keine Sperren
   this.s.forEach((S,i)=>{const gf=this.g[i],ga=this.g[1-i],res=Math.sign(gf-ga);const cl=C(S.cid);S.inj.forEach(id=>{P(id).inj=ri(1,3)});
    for(const id of S.played){const p=P(id);let g=3.6+gauss()*.45-res*.4-(S.gl[id]||0)*.9-(S.as[id]||0)*.4;if(['TW','IV','AV'].includes(p.p))g+=ga===0?-.6:ga>1?(ga-1)*.3:0;g-=(p.s-cl.ts)/15;g=clamp(Math.round(g*2)/2,1,6);gr[id]=g;
     p.fi=clamp(p.fi-ri(5,10),20,100);p.fo=clamp(p.fo*.85+(3.5-g),-10,10)}});
   this.res={h:this.s[0].cid,a:this.s[1].cid,gh:this.g[0],ga:this.g[1],pens:this.pens,sc:this.sc.map(x=>[x[0],x[1],x[2],x[3]]),gr,fr:1};return this.res}
  if(this.nat){this.s.forEach(S=>{S.inj.forEach(id=>{P(id).inj=ri(1,4)});for(const id of S.played){const p=P(id);p.fi=clamp(p.fi-ri(6,11),20,100)}});
   this.res={h:this.s[0].cid,a:this.s[1].cid,gh:this.g[0],ga:this.g[1],pens:this.pens,sc:this.sc.map(x=>[x[0],x[1],x[2],x[3]]),gr};if(G.int&&G.int.wl&&this.s[0].cid>=1e5)G.int.wl.push([this.s[0].cid,this.s[1].cid,this.g[0],this.g[1],this.pens]);return this.res}
  this.s.forEach((S,i)=>{
   const gf=this.g[i],ga=this.g[1-i],res=Math.sign(gf-ga);const cl=C(S.cid);
   const newSus=new Set();
   const cc=this.comp==='P'||this.comp==='E'?this.comp:'L';const setSus=(p,v)=>{if(cc==='L')p.sus=Math.max(p.sus||0,v);else{p.susc=p.susc||{};p.susc[cc]=Math.max(p.susc[cc]||0,v)}};
   S.red.forEach(([id,n])=>{setSus(P(id),n+1);P(id).st[4]++;newSus.add(id)});
   S.inj.forEach(id=>{P(id).inj=ri(1,6)+(hasT(P(id),'inj')?2:0)});
   for(const id of S.played){const p=P(id);const pos=p.p;let g=3.6+gauss()*.45-res*.4-(S.gl[id]||0)*.9-(S.as[id]||0)*.4;
    if(pos==='TW'||pos==='IV'||pos==='AV')g+=ga===0?-.6:ga>1?(ga-1)*.3:0;
    if(S.red.some(r=>r[0]===id))g+=1.5;g-=(p.s-cl.ts)/15;g=clamp(Math.round(g*2)/2,1,6);gr[id]=g;
    p.st[0]++;p.st[1]+=S.gl[id]||0;p.st[2]+=S.as[id]||0;p.st[5]+=g;p.st[6]++;p.ct[0]++;p.ct[1]+=S.gl[id]||0;
    {const ck=this.comp==='E'?(this.euk||'E'):this.comp==='P'?'P':'L';const cs=(p.cs=p.cs||{});const c=cs[ck]||(cs[ck]=[0,0,0]);c[0]++;c[1]+=S.gl[id]||0;c[2]+=S.as[id]||0}
    if(S.yc[id]===1){p.st[3]++;if(cc==='L'&&p.st[3]%5===0){setSus(p,2);newSus.add(id)}}
    p.fi=clamp(p.fi-ri(7,13)-(S.tac.e===2?2:0)-((S.tac.pr==null?1:S.tac.pr)-1)*3-((S.tac.tp||1)-1)*2-(S.tac.bv?2:0)+(hasT(p,'fit')?4:0)-(hasT(p,'fitw')?4:0),20,100);p.fo=clamp(p.fo*.75+(3.5-g)*2,-10,10);}
   for(const id of cl.sq){const p=P(id);if(!newSus.has(id)){if(cc==='L'){if(p.sus>0)p.sus--}else if(p.susc&&p.susc[cc]>0)p.susc[cc]--};p.mo=clamp(p.mo+(res*4+(S.played.has(id)?1:-1))*(hasT(p,'moody')?1.8:1)-(hasT(p,'moody')&&!S.played.has(id)?2:0),0,100)}
  });
  const det=this.s.map(S=>({pl:[...S.played],sin:[...(S.sin||[])],bn:[...S.bench],gl:{...S.gl},as:{...S.as}}));
  this.res={h:this.s[0].cid,a:this.s[1].cid,gh:this.g[0],ga:this.g[1],pens:this.pens,sc:this.sc.map(x=>[x[0],x[1],x[2],x[3]]),gr,det};
  return this.res;
 }
}
function simMatch(h,a,o){const J=G.ntj;const mine=o&&o.nat&&J&&(h===J.id||a===J.id);
 if(mine&&NTJ_REC){NTJ_REC.push({h,a,cup:!!o.cup,agg:o.agg||null,neutral:!!o.neutral,fr:!!o.fr})}
 if(mine&&!NTJ_REC&&G.ntjPre&&G.ntjPre.st===G.step){const i=G.ntjPre.res.findIndex(x=>!x.used&&x.h===h&&x.a===a);if(i>=0){const x=G.ntjPre.res[i];x.used=1;new Match(h,a,o).run();const r=x.r;(J.log=J.log||[]).push({h,a,gh:r.gh,ga:r.ga,p:r.pens&&r.pens[0]+r.pens[1]?[r.pens[0],r.pens[1]]:null,y:G.y,me:1});return r}}
 const r=new Match(h,a,o).run().finalize();if(o&&o.nat&&G.ntj&&(h===G.ntj.id||a===G.ntj.id))(G.ntj.log=G.ntj.log||[]).push({h,a,gh:r.gh,ga:r.ga,p:r.pens&&r.pens[0]+r.pens[1]?[r.pens[0],r.pens[1]]:null,y:G.y});return r}

// ---- Saisonablauf ----
const UL=()=>G.L[UC().lg];
function countryLeagues(c){return G.L.filter(L=>L.c===c)}
function buildCup(){
 const ids=[];const cl3=countryLeagues(UC().c).filter(L=>L.t===3).length;countryLeagues(UC().c).forEach(L=>{if(L.t<=2||(L.t===3&&cl3===1))ids.push(...L.ids)});
 let P2=1;while(P2<ids.length)P2*=2;const rounds=Math.round(Math.log2(P2));
 G.cup={c:UC().c,alive:ids,r:0,n:rounds,draw:null,rounds:[],win:null};
}
// Vereinswechsel in ein anderes Land während der Saison: Pokal des neuen Landes übernehmen, verpasste Runden automatisch nachspielen
function cupSwitch(){const old=G.cup;if(!old||old.c===UC().c)return false;const frac=old.n?old.r/old.n:0;buildCup();const cup=G.cup;const target=Math.min(cup.n-1,Math.round(frac*cup.n));
 while(cup.r<target&&cup.alive.length>1){drawCup0();const out=[];const nxt=(cup.bye||[]).slice();for(const[h,a]of cup.draw){const r=simMatch(h,a,{cup:true});const w=r.gh!==r.ga?(r.gh>r.ga?h:a):(r.pens[0]>r.pens[1]?h:a);nxt.push(w);out.push([h,a,r.gh,r.ga,r.pens])}cup.rounds.push({out,bye:cup.bye});cup.alive=nxt;cup.r++;cup.draw=null}
 if(cup.alive.length>1)drawCup0();const co=COUNTRIES[UL().ci];news(cup.alive.includes(G.uc)?'Im '+co.cup+' ist dein neuer Verein noch dabei – nächste Runde: '+CUPRN(cup.n)(cup.r)+'.':'Dein neuer Verein ist im '+co.cup+' schon ausgeschieden.','cup');return true}
function cupRepair(){if(!G||G.ended||G.jl||G.mp||!G.cup||G.uc==null||G.cup.c===UC().c||!G.sched)return;clubBoundReset(null);try{trbSet()}catch(e){};news('Korrigiert: Akademien, Partnervereine, Transferhistorie und Finanzen deines alten Vereins sind nicht mehr bei deinem neuen Verein.','board');const past=G.sched.slice(0,G.step),rem=G.sched.slice(G.step);cupSwitch();
 let need=G.cup.alive.length>1?G.cup.n-G.cup.r:0,cr=G.cup.r;const out=[];for(const x of rem){if(x.k==='P'){if(need>0){out.push({k:'P',r:cr++});need--}}else out.push(x)}
 while(need>0){out.splice(Math.max(0,out.length-1),0,{k:'P',r:cr++});need--}G.sched=past.concat(out)}
const CUPRN=n=>{const names=['Finale','Halbfinale','Viertelfinale','Achtelfinale'];return k=>{const left=n-k;return left<=4?names[left-1]:(k+1)+'. Runde'}};
function drawCup(){try{return drawCup0()}finally{tvCupLive()}}
function drawCup0(){
 const cup=G.cup;const al=shuffle(cup.alive.slice());let target=1;while(target*2<al.length)target*=2;
 const matches=al.length-target;const tierOf=id=>G.L[C(id).lg].t;
 al.sort((a,b)=>tierOf(b)-tierOf(a)+(R()-.5)*.1);// niedrigklassige zuerst -> spielen, Top-Teams Freilos
 const playing=al.slice(0,matches*2),bye=al.slice(matches*2);shuffle(playing);
 const d=[];for(let i=0;i<playing.length;i+=2){let h=playing[i],a=playing[i+1];if(tierOf(a)>tierOf(h)||(tierOf(a)===tierOf(h)&&R()<.5))[h,a]=[a,h];d.push([h,a])}
 cup.draw=d;cup.bye=bye;
}
function buildSchedule(){
 const L=UL();const R0=L.fx.length;const cupN=G.cup.n;const s=[];const at={};const add=(r,x)=>{r=clamp(r,0,R0-1);(at[r]=at[r]||[]).push(x)};
 for(let i=0;i<6;i++)s.push({k:'V',w:i});
 for(let j=0;j<cupN;j++)add(Math.floor((j+1)*R0/(cupN+1))-1,{k:'P',r:j});
 if(G.eu&&!G.eu.bg)for(let i=0;i<EU_EV;i++)add(i===EU_EV-1?R0-1:Math.floor(EU_POS[i]*R0)-1,{k:'E',e:i});
 [['sep',.15],['oct',.2],['nov',.35],['mar',.7]].forEach(([w,f])=>add(Math.floor(f*R0)-1,{k:'N',w}));
 const winter=UC().c!=='ENG';
 for(let r=0;r<R0;r++){s.push({k:'L',r});(at[r]||[]).forEach(x=>s.push(x));if(winter&&r===Math.floor(R0/2)-1)for(let i=0;i<8;i++)s.push({k:'W',w:i})}
 G.sched=s;G.step=0;
}
function windowOpen(at){const S0=at==null?G.step:at;const st=G.sched[S0];if(!st)return true;if(st.k==='V'||st.k==='W')return true;
 let k=0;for(let i=S0-1;i>=0&&k<4;i--){const p=G.sched[i];if(p.k==='V'||p.k==='W')return true;if(p.k==='L')k++}
 if(UC().c==='ENG'){const n=UL().fx.length;const nx=G.sched.slice(S0).find(x=>x.k==='L');if(nx&&Math.abs(nx.r-n/2)<=2)return true}
 return false}
function userFixture(){
 const st=G.sched[G.step];if(!st)return null;
 if(st.k==='L'){const m=UL().fx[st.r].find(m=>m[0]===G.uc||m[1]===G.uc);return m?{h:m[0],a:m[1],cup:false}:null}
 if(st.k==='V'||st.k==='W'||st.k==='N')return null;
 if(st.k==='E')return euUserFixture(st.e);
 if(G.cup.r!==st.r)return null;if(!G.cup.draw)drawCup();const m=G.cup.draw.find(m=>m[0]===G.uc||m[1]===G.uc);return m?{h:m[0],a:m[1],cup:true}:null;
}
function seasonGoal(){
 const L=UL();const ranked=L.ids.slice().sort((a,b)=>C(b).ts-C(a).ts);const ep=ranked.indexOf(G.uc)+1;const n=L.ids.length;
 const co=COUNTRIES[L.ci];const gs=t=>Math.max(1,G.L.filter(X=>X.ci===L.ci&&X.t===t).length);const down=Math.ceil((co.sw[L.t-1]||0)/gs(L.t)),up=L.t>1?Math.ceil(co.sw[L.t-2]/gs(L.t)):0;
 let g;
 if(L.t>1&&ep<=up+1)g={t:'Aufstieg',pos:up};
 else if(ep===1)g={t:'Meisterschaft',pos:1};
 else if(ep<=4)g={t:'Platz 1–'+(L.t===1?4:3),pos:L.t===1?4:3};
 else if(ep<=n/2)g={t:'Obere Tabellenhälfte',pos:Math.floor(n/2)};
 else g={t:down?'Klassenerhalt':'Platz '+(n-2)+' oder besser',pos:n-Math.max(down,2)};
 g.ep=ep;G.goal=g;
}
function sponsorOffers(){
 const cl=UC(),L=UL();const base=Math.pow(1.2,cl.ts-50)*50000+L.tv*1e6*.15;
 return shuffle(SPONSORS.slice()).slice(0,3).map((n,i)=>{const f=[1,.8,.62][i]*(.9+R()*.2);return{n,fix:niceRound(base*f),win:niceRound(base*(1.25-f)*.06)}});
}
function startSeasonUser(){try{const h=(G.hist||[])[0];invSeason(gbProfit(G.fin),h?h.ok:true)}catch(e){}gbPay();ownSeason();try{nemSeason()}catch(e){}try{landSeason()}catch(e){}bilClose();ycFinish();nbSeason();if(G.fac)staffSeason();G.fin={};G.finY=G.y;G.finOpen=UC().money;acadSeason();pcSeason();try{vbSeason()}catch(e){console.error(e)}try{obSeason()}catch(e){console.error(e)}}
function startSeasonUser2(){{const uk=euUserComp();if(uk)bclEuro();if(uk&&G.sp){spPay('eq',uk);bonusSeason('int');stBonusPay('int')}}seasonGoal();trbSet('S');ratesPay();G.camp=0;G.tb=0;G.tkn=0;G.cal={y:G.y,b:{},ev:[],n:0,auto:G.cal?G.cal.auto!==false:true};sponsorSeason();
 news('Saison '+seasonLbl(G.y)+' beginnt. Der Vorstand erwartet: '+G.goal.t+'.','board');execPending();devSnap()}
function startSeason(){
 startSeasonUser();if(G.mp)mpEach(()=>startSeasonUser());G.ended=0;if(G.NTA){ntSummerSetup();try{ntjSeason()}catch(e){console.error(e)}}G.L.forEach(initLeague);buildCup();euSetup(G.euQ||euInitialLists());G.euQ=null;buildSchedule();{const uk=euUserComp();if(uk)bclEuro();if(uk&&G.sp){spPay('eq',uk);bonusSeason('int');stBonusPay('int')}}
 G.C.forEach(cl=>{cl.ts=teamStr(cl);if(!HU(cl.id))aiRescue(cl)});
 aiListPlayers();seasonGoal();trbSet('S');ratesPay();G.camp=0;G.tb=0;G.tkn=0;G.cal={y:G.y,b:{},ev:[],n:0,auto:G.cal?G.cal.auto!==false:true};sponsorSeason();
 news('Saison '+seasonLbl(G.y)+' beginnt. Der Vorstand erwartet: '+G.goal.t+'.','board');
 execPending();devSnap();
 if(G.mp)mpEach(()=>startSeasonUser2());
}
function news(t,k){if(G.jl&&k!=='jl'&&!/^Privat/.test(String(t)))return;G.news.unshift({y:G.y,w:G.step+1,t,k:k||'info'});if(G.news.length>80)G.news.length=80}
function book(cat,v){G.fin[cat]=(G.fin[cat]||0)+v;UC().money+=v;if(cat==='Transfers'||cat==='Leihgebühren')trbBook(v)}

function playLeagueRoundsTo(L,target,userRes){
 while(L.r<target&&L.r<L.fx.length){
  const out=[];
  for(const[h,a]of L.fx[L.r]){let r;if(userRes&&(h===G.uc||a===G.uc))r=userRes;else r=preRes(h,a)||simMatch(h,a);addRes(L,h,a,r.gh,r.ga);out.push([h,a,r.gh,r.ga])}
  L.res.push(out);L.r++;if(L.r===22&&isAutSplit(L)&&!L.split)autSplit(L);
 }
}
function attendance(cl,opp){
 const L=G.L[cl.lg];const ref=L?L.pr:(cl.price||12);const mood=cl.id===G.uc?.55+G.fan/100*.6:.9;
 let d=(cl.fb||cl.cap*.6||5000)*mood*Math.pow(ref/(cl.price||ref),1.25)*(opp?1+(C(opp).ts-cl.ts)/60:1);
 return Math.round(clamp(d,200,cl.cap));
}
// erwartete Zuschauer eines Spiels: {n, cap, where}
function matchAtt(f){if(!f)return null;const st=G.sched[Math.min(G.step,G.sched.length-1)]||{};const fr=!!f.fr;
 const H=C(f.h),A=C(f.a);if(!H||!A)return null;
 if(f.neutral){const n=Math.round(clamp(Math.max(H.cap||0,A.cap||0)*1.3,15000,75000)/100)*100;return{n,cap:n,where:'neutral'}}
 if(f.h===G.uc){const g=stdGate(f.a,fr?.45:st.k==='P'?1.1:st.k==='E'?1.3:1,fr?'L':st.k==='P'||st.k==='E'?st.k:'L',!fr&&st.k==='L');return{n:g.tot,cap:UC().cap,where:'home',by:g.by}}
 if(!H.cap||H.nat)return null;const n=Math.round(attendance(H,G.uc)*(fr?.45:st.k==='E'?1.15:1));return{n:Math.min(n,H.cap),cap:H.cap,where:'away'}}
const attTxt=a=>a?fmtN(a.n)+' Zuschauer'+(a.where!=='neutral'?' · '+Math.round(a.n/a.cap*100)+' % Auslastung'+(a.n>=a.cap?' – ausverkauft!':''):''):'';
function expPts(us,them,home){const d=C(us).ts-C(them).ts+(home?2:-2);const pw=clamp(.37+d*.025,.05,.85);return 3*pw+.26}

// Abschluss einer Woche; userRes = Ergebnis des eigenen Spiels (oder null)
function userWeek(st,userRes,rep,L,ns,tvLive,euFx){const cl=UC();
 // Eigenes Spiel: Zuschauer, Vorstand, Fans
 let homeK=null;
 if(userRes){
  const home=userRes.h===G.uc,opp=home?userRes.a:userRes.h;const gf=home?userRes.gh:userRes.ga,ga=home?userRes.ga:userRes.gh;
  const won=gf>ga||(st.k==='P'&&gf===ga&&userRes.pens&&(home?userRes.pens[0]>userRes.pens[1]:userRes.pens[1]>userRes.pens[0]));
  if(home&&!(st.k==='E'&&st.e===16)){const g=stdGate(opp,(st.k==='P'?1.1:st.k==='E'?1.3:1)*(rivalType(G.uc,opp)?1.25:1),st.k==='P'||st.k==='E'?st.k:'L',st.k==='L');rep.att=g.tot;book('Zuschauer',g.rev);G.lastAtt=g.tot;if(!G.attS||G.attS.y!==G.y)G.attS={y:G.y,n:0,sum:0,max:0};G.attS.n++;G.attS.sum+=g.tot;G.attS.max=Math.max(G.attS.max,g.tot);rep.attCap=UC().cap;std().last=g;homeK=st.k==='E'?'E':'L'}
  else if(st.k==='P')book('Pokalprämien',niceRound(C(opp).fb*cl.price*.3));
  payBonuses(userRes,st.k==='L');spU20(userRes);if(G.tkn>0)G.tkn--;
  if(st.k==='P'&&won)book('Pokalprämien',niceRound(Math.pow(1.6,G.cup.r)*L.tv*1e6*.004+20000));
  if(st.k==='L'&&tvLive){const f=tvLiveFee(L);book('TV Live-Spiele',f);rep.tv='📺 Live im TV: +'+fmtM(f)}
  if(st.k==='P'){const r0=Math.max(0,G.cup.r-1);let tv=tvCupRound(r0);const lv=(G.cup.lvDone||[]).some(x=>x[0]===G.uc||x[1]===G.uc);if(lv)tv+=niceRound(tvCupRound(r0)*1.2*(1+Math.max(0,C(opp).ts-cl.ts)/20));if(G.cup.alive.length===1||G.cup.win!=null)tv+=niceRound(tvCupRound(r0)*3);book('TV Pokal',tv);rep.tv='📺 TV Pokal'+(lv?' (live)':'')+': +'+fmtM(tv)}
  if(st.k==='E'&&euFx){const i=st.e;if(i<8){const f=tvEuLeague(euFx.eu);book('TV Europapokal',f);rep.tv='📺 TV Europapokal (Ligaphase): +'+fmtM(f)}else if(i===16){const f=tvEuFinal(euFx.eu);book('TV Europapokal',f);rep.tv='📺 TV Finale: +'+fmtM(f)}else if(euFx.h===G.uc){const r=tvEuPayHome(i,euFx.a,euFx.eu);rep.tv='📺 TV-Rechte ('+r.why+'): +'+fmtM(r.fee)}}
  if(won&&G.sp.main)book('Sponsor',G.sp.main.win);
  const pts=gf>ga?3:gf===ga?1:0;
  if(st.k==='L'){const e=expPts(G.uc,opp,home);G.conf=clamp(G.conf+(pts-e)*2.6-(ga-gf>=4?3:0),0,100);G.fan=clamp(G.fan+(pts-e)*2,0,100)}
  else if(st.k==='P'){G.conf=clamp(G.conf+(won?2:-3),0,100);G.fan=clamp(G.fan+(won?3:-2),0,100)}
  {const dr=derbyAfter(st,opp,gf,ga,won);if(dr)rep.derby=dr}
  try{const nm=nemAfter(st,opp,gf,ga,won);if(nm)rep.nem=nm}catch(e){}
 }
 // Laufende Einnahmen/Ausgaben
 book('Gehälter',-Math.round(wageBill()/ns));if(G.staff)book('Mitarbeiter',-Math.round(staffBill()/ns));G.fan=clamp(G.fan+stf('fb')*.15+stf('pr')*.08,0,100);G.conf=clamp(G.conf+stf('pr')*.06,0,100);
 book('TV Liga (Sockel)',Math.round(tvA(L)*TV_SPLIT.so/ns*(1+flL()*.01)));if(G.tvPara&&G.tvPara.y===G.y)book('TV Fallschirm',Math.round(G.tvPara.v/ns));
 spWeek(); if(G.sp.main)book('Sponsor',Math.round(G.sp.main.fix/ns));const bn=G.sp.ban.reduce((s,b)=>s+(b?b.fix:0),0);if(bn)book('Bandenwerbung',Math.round(bn/ns));
 if(G.sp.stad)book('Stadionname',Math.round(G.sp.stad.fix/ns));if(G.sp.taf)book('Anzeigetafel',Math.round(G.sp.taf.fix/ns));
 shopWeek(!!rep.att);facilityWeek();youthWeek();
 stdWeek(homeK);try{dkWeek(st)}catch(e){console.error(e)}try{vbWeek()}catch(e){console.error(e)}try{obWeek()}catch(e){console.error(e)}
 const yc=[0,8000,25000,60000][G.yl]*Math.max(.25,Math.pow(1.1,cl.ts-62))*(1+facL('yc','int')*.12);if(yc)book('Jugendarbeit',-Math.round(yc));
 if(G.loan>0)book('Zinsen',-Math.round(G.loan*.07*(1-.3*stf('fin'))/ns));
 if(cl.money<-G.loanMax*.5){G.conf=clamp(G.conf-3,0,100);if(R()<.3)news('Der Vorstand ist entsetzt über den Kontostand!','board')}
 if(st.k==='W'&&st.w===0){winterReview();trbSet('W')}squadCheck();G.conf=clamp(G.conf+(55-G.conf)*.006,0,100);
 tasksWeek(st);userEmergency();acadWeek();pcWeek();try{nemInit();nemWeek();potmWeek()}catch(e){}calWeek(st,rep);ycWeek(st);resWeek(st,rep);mcWeek();scWeek();sclWeek();bclWeek();loanOptWeek();stWeek();nbWeek();nbFinWeek();pvWeek(st,rep);
 return rep}
// Woche der anderen Manager (gemeinsame Karriere): ihr Spiel, Finanzen, Mitarbeiter, Training, Angebote, Ereignisse
function mpWeekOthers(st,ns){mpEach((i,m)=>{const L=UL();const f=userFixture();const res=f&&G.mp.wk&&G.mp.wk.r?G.mp.wk.r[f.h+'-'+f.a]||null:null;const rep={res,ev:[]};
  const tvLive=st.k==='L'?tvIsLive(L,st.r):false;const euFx=st.k==='E'?euUserFixture(st.e):null;
  userWeek(st,res,rep,L,ns,tvLive,euFx);weeklyTraining(st.k,'user');aiOffers();
  G.tb=0;if(G.tw){G.tb=.02*G.tw.sh.takt*Math.min(1,G.tw.vol*1.3)+.015*G.tw.sh.schuss*Math.min(1,G.tw.vol*1.3)}
  if(!G.ev&&R()<.33)G.ev=makeEvent();
  if(G.conf<=20&&!G.warned){G.warned=1;news('ULTIMATUM: Der Vorstand verliert die Geduld. Ohne Besserung droht die Entlassung!','board')}if(G.conf>35)G.warned=0;G.conf=Math.max(G.conf,7);
  G.mpRep={y:G.y,step:G.step,st,att:rep.att||0,attCap:rep.attCap||0,tv:rep.tv||'',res,fr:rep.fr||null}})}
function finishStep(userRes){
 const st=G.sched[G.step];const L=UL();const cl=UC();const ns=G.sched.length;const rep={res:userRes,ev:[]};
 if(G.jl){const a=autoLineup(cl);cl.xi=a.xi;cl.bench=a.bench;userRes=null;rep.res=null}
 let tvLive=false,euFx=null;if(st.k==='L'){tvLeagueLive(L,false);tvLive=tvIsLive(L,st.r)}if(st.k==='E')euFx=euUserFixture(st.e);
 if(st.k==='L'){
  const frac=(st.r+1)/L.fx.length;
  G.L.forEach(X=>playLeagueRoundsTo(X,X===L?st.r+1:Math.round(frac*X.fx.length),X===L?userRes:null));
  euBackground(frac);
 }else if(st.k==='E'){euEvent(st.e,userRes);if(!euUserAlive())euDropSteps()}else if(st.k==='P'){
  const cup=G.cup;if(cup.r===st.r&&cup.alive.length>1){if(!cup.draw)drawCup();cup.lvDone=(cup.lv||[]).slice();const out=[];const nxt=cup.bye.slice();
   for(const[h,a]of cup.draw){let r=(userRes&&(h===G.uc||a===G.uc))?userRes:preRes(h,a)||simMatch(h,a,{cup:true});const w=r.gh!==r.ga?(r.gh>r.ga?h:a):(r.pens[0]>r.pens[1]?h:a);nxt.push(w);out.push([h,a,r.gh,r.ga,r.pens])}
   cup.rounds.push({out,bye:cup.bye});cup.alive=nxt;cup.r++;cup.draw=null;if(cup.alive.length>1){drawCup();const m=cup.draw.find(m=>m[0]===G.uc||m[1]===G.uc);if(m)news(COUNTRIES[UL().ci].cup+' – Auslosung '+CUPRN(cup.n)(cup.r)+': '+C(m[0]).name+' gegen '+C(m[1]).name+'.','info');else if(cup.alive.includes(G.uc))news(COUNTRIES[UL().ci].cup+' – Auslosung '+CUPRN(cup.n)(cup.r)+': Wir haben ein Freilos.','info')}
   if(cup.alive.length===1){cup.win=cup.alive[0];news(C(cup.win).name+' gewinnt den '+COUNTRIES[L.ci].cup+'!','cup')}
   if(userRes&&!nxt.includes(G.uc)&&(userRes.h===G.uc||userRes.a===G.uc))news('Pokal-Aus! Wir sind ausgeschieden.','cup');
  }
 }else{const R0=R;if(G.ntjPre&&G.ntjPre.st===G.step)R=mulb(G.ntjPre.seed);try{if(st.k==='N'){G.int.wl=[];rep.nt=ntWindow(st.w);rep.wl=G.int.wl}else{G.int.wl=[];rep.fr=friendlyWeek(st);if(st.k==='V'){rep.nt=ntSummerWeek(st.w);rep.wl=G.int.wl}}}finally{R=R0;G.ntjPre=null}}
 userWeek(st,userRes,rep,L,ns,tvLive,euFx);if(st.k==='W'&&st.w===0)aiListPlayers();
 if(G.mp)mpWeekOthers(st,ns);
 // Training & Erholung
 if(G.mp){weeklyTraining(st.k,'user');weeklyTraining(st.k,'world')}else weeklyTraining(st.k);
 // KI-Transfers, Angebote
 if(windowOpen())aiTransfers();try{aiFreeAgents()}catch(e){console.error(e)}
 aiOffers();
 G.tb=0;if(G.tw){G.tb=.02*G.tw.sh.takt*Math.min(1,G.tw.vol*1.3)+.015*G.tw.sh.schuss*Math.min(1,G.tw.vol*1.3)}
 G.C.forEach(c=>c.ts=teamStr(c));
 // Ereignis
 if(!G.ev&&!G.jl&&R()<.33)G.ev=makeEvent();
 if(G.jl){G.ev=null;G.offers=[];G.conf=60;G.fired=false}
 talkWeek();
 if(!G.mp&&st.k==='L')coachWeek();
 if(G.conf<=20&&!G.warned){G.warned=1;news('ULTIMATUM: Der Vorstand verliert die Geduld. Ohne Besserung droht die Entlassung!','board')}
 if(G.conf>35)G.warned=0;
 if(G.conf<=6&&!G.mp&&!ownBoss())G.fired=true;if(G.mp)G.conf=Math.max(G.conf,7);
 if(!G.devS)devSnap();G.step++;CUR_COMP=null;try{if(!G.mh||G.mh.y!==G.y)G.mh={y:G.y,v:[]};G.mh.v[G.step]=Math.round(UC().money)}catch(e){}if(!G.jl)try{derbyPre()}catch(e){}{const nx=G.sched[G.step];if(nx&&nx.k==='W'&&nx.w===0)try{rep.dev=devMake('W')}catch(e){}}if(G.sched[G.step]&&G.sched[G.step].k==='L')tvLeagueLive(UL(),true);
 if(G.step>=G.sched.length)rep.seasonEnd=true;else execPending();
 tasksAfter();
 if(G.mp)mpEach(()=>{if(G.step<G.sched.length)execPending();tasksAfter()});
 return rep;
}
// ---------- Trainingsplan: 7 Tage × 2 Einheiten (Vormittag, Nachmittag) ----------
const TR_T={kond:['Kondition','#1f7a35'],tech:['Technik','#2f6fde'],takt:['Taktik','#6d3fc6'],schuss:['Torschuss','#d98b00'],regen:['Regeneration','#0f8a8a']};
const TR_PRESET={std:['Ausgewogen',[['tech','kond'],['takt','tech'],['schuss',''],['tech','takt'],['kond','regen'],['regen',''],['','']]],
 hart:['Leistung',[['kond','tech'],['tech','takt'],['schuss','tech'],['kond','takt'],['tech','schuss'],['regen',''],['regen','']]],
 leicht:['Erholung',[['regen',''],['tech',''],['takt',''],['regen',''],['tech',''],['regen',''],['','']]],
 jung:['Talente fördern',[['tech','tech'],['tech','kond'],['takt','tech'],['tech','schuss'],['kond','tech'],['regen',''],['','']]]};
function trInit(){if(!G.tp||G.tp.length!=7)G.tp=TR_PRESET.std[1].map(d=>d.slice())}
// was an einem Tag möglich ist: 0 = kein Training, 1 = nur Vormittag, 2 = beide Einheiten
function trDayCap(t){calInit();t=day0(t);if(gameDays().includes(t))return{n:0,why:'Spieltag'};const ev=calOn(t);
 if(ev.some(e=>e.t==='camp'))return{n:0,why:'Trainingslager',camp:1};if(ev.some(e=>e.t==='fr'))return{n:0,why:'Testspiel'};
 const a=ev.find(e=>e.t==='act');if(a)return{n:1,why:ACTS.find(x=>x[0]===a.k)[1]};return{n:2}}
// Einheiten im Zeitraum [a,z)
function trSessions(a,z){trInit();const out=[];for(let t=a;t<z;t=addD(t,1)){const c=trDayCap(t);const d=G.tp[wday(t)];for(let k=0;k<c.n;k++)if(d[k])out.push(d[k])}return out}
function weeklyTraining(kind,mode){trInit();calInit();
 const a=G.cal.dates[Math.min(G.step,G.sched.length-1)],z=stepEnd(Math.min(G.step,G.sched.length-1));const days=Math.max(1,dDiff(z,a));
 const ses=trSessions(a,z);const exp=days*10/7;const vol=clamp(ses.length/exp,0,1.5);const sh={};for(const k in TR_T)sh[k]=ses.length?ses.filter(x=>x===k).length/ses.length:0;
 G.tw={n:ses.length,vol,sh};
 const inten=G.trainInt;const prep=kind==='V'||kind==='W'?1.25:1;const hall=kind==='W'?1+.06*facE('tc','hall'):1;const gi=[.7,1,1.4][inten],fr=[18,13,8][inten],ir=[.5,1,1.8][inten];
 const gMix=ses.length?1.3*sh.tech+1*sh.kond+1*sh.takt+1*sh.schuss+.5*sh.regen:0;const rMix=4*sh.kond+10*sh.regen;
 const RT=resTrainG();const VBF=devMap();
 for(const id in G.P){const p=G.P[id];if(p.cl<0)continue;if(mode==='user'&&p.cl!==G.uc)continue;if(mode==='world'&&HU(p.cl))continue;const user=p.cl===G.uc&&!(p.res&&RT);
  let g=(p.res&&RT&&p.cl===G.uc)?RT.g*prep*(p.a>23&&G.res.foc==='jung'?.7:1):(user?1.6*gi*gMix*(.35+.65*vol)*trainMult()*pvEnF()*hall*(1+.25*stf('co'))*(p.p==='TW'?1+.4*stf('tw'):1):1)*prep;let rec=(p.res&&RT&&p.cl===G.uc)?RT.rec:user?fr+rMix+(1-vol)*8+recBonus()+5*stf('ath')+3*stf('ern'):13;
  if(p.inj>0){p.inj--;if(user&&p.inj>0&&R()<facE('tc','regen')*.08+facE('med','reha')*.07+stf('phy')*.3)p.inj--}
  if(VBF&&VBF.has(p.cl)){g*=VBF.get(p.cl);if(!user&&p.inj>1&&R()<.04)p.inj--}
  if(p.a<=24&&p.s<p.pt)p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.0065*g*(.5+R())*eliteF(p.s)*(hasT(p,'lazy')?.7:1));
  else if(p.a>=31)p.s-=.025*(p.a-30)*R()*(user?1.15-.3*Math.min(1,vol)*(1-sh.regen):1);
  p.fi=clamp(p.fi+rec*(.7+R()*.6),0,100);p.fo*=.92;p.mo+=((user?70+8*stf('psy')+3*stf('zw')+3*stf('tm')+1.2*facE('home','lodge')+.8*facE('home','hotel'):70)-p.mo)*.06;
  if(user){if(R()<.004*ir*vol*injMult()*(hasT(p,'inj')?1.7:hasT(p,'iron')?.4:1)*(1-.35*stf('arzt'))&&p.inj<=0){p.inj=ri(1,4);news(pname(p)+' hat sich im Training verletzt ('+p.inj+' Wo.).','inj')}p.mo=Math.min(100,p.mo+2*sh.regen);if(inten===2)p.mo=Math.max(0,p.mo-.5*vol)}
 }
}
// ---- Transfers ----
function askPrice(p){const v=askPrice0(p);if(p.cl===G.uc||p.cl<0)return v;const o=ownPct(p.cl);if(o>=50)return niceRound(v*.8);if(o>=10||pcOf(p.cl))return niceRound(v*(o>=10?.9:PC_DISC));return v}
function askPrice0(p){if(p.tl&&p.tp&&p.cl!==G.uc&&p.cl>=0)return niceRound(p.tp*(1-.08*stf('sd')-.04*stf('cs')));const cl=C(p.cl);const key=cl&&cl.sq.map(P).sort((a,b)=>b.s-a.s).slice(0,5).includes(p);return niceRound(pval(p)*(key?1.25:1)*(p.tl?.85:1)*(p.c<=G.y?.5:1)*(p.cl!==G.uc?1-.08*stf('sd')-.04*stf('cs'):1))}
// Vereinslose Spieler werden mit der Zeit bescheidener: nach ~20 Wochen reicht ein für den Verein übliches Spitzengehalt
const absWk=()=>G.y*60+G.step;
function faWeeks(p){return p.cl<0&&p.fas!=null?Math.max(0,absWk()-p.fas):0}
function faFactor(p){return p.cl<0?clamp(1-faWeeks(p)/36,.45,1):1}
function clubTopWage(cl){let m=0;for(const id of cl.sq){const q=P(id);if(q&&q.w>m)m=q.w}return m||wageFor({s:cl.ts||60,a:26,pt:cl.ts||60,p:'ZM'})}
function playerDemand(p,cid){const cl=C(cid);const gap=p.s-cl.ts;const f=faFactor(p);let d=niceRound(wageFor(p)*(1+Math.max(0,gap)*.04*f)*(p.a>=30?1.05:1)*(cid===G.uc?1+(G.succ||0):1));if(p.cl===cid)d=Math.max(d,niceRound(p.w*(p.mo>70?1.03:1.1)));
 if(p.cl<0){d=niceRound(d*f);const w=faWeeks(p);if(w>=10){const cap=niceRound(clubTopWage(cl)*(1.35-Math.min(.25,(w-10)*.01)));d=Math.max(12000,Math.min(d,cap))}}return d}
// Vereinslose suchen sich das ganze Jahr über einen Verein – je länger ohne Klub, desto eher
function aiFreeAgents(){const fa=Object.values(G.P).filter(p=>p.cl<0&&!p.y&&p.a<=34);if(!fa.length)return;const now=absWk();fa.forEach(p=>{if(p.fas==null)p.fas=now});
 fa.sort((a,b)=>b.s-a.s);for(const p of fa.slice(0,40)){const w=faWeeks(p);if(w<2)continue;if(R()>Math.min(.6,.04+w*.02))continue;
  const cs=G.C.filter(c=>!HU(c.id)&&c.lg!=null&&!c.guest&&!c.nat&&c.sq.length<30&&c.ts>=p.s-9-Math.min(8,w/3)&&c.ts<=p.s+12);if(!cs.length)continue;
  const c=cs.sort((a,b)=>b.ts-a.ts+gauss()*4)[0];const wage=Math.max(12000,Math.min(niceRound(wageFor(p)*faFactor(p)),niceRound(clubTopWage(c)*1.3)));if(c.money<wage)continue;
  moveP(p,c.id,{t:'free'});p.c=G.y+ri(1,3);p.w=wage;delete p.fas;
  if(p.s>=78||c.lg===UC().lg)news('Ablösefrei: '+pname(p)+' (Stärke '+Math.round(p.s)+') unterschreibt nach '+w+' Wochen ohne Verein bei '+c.name+'.','transfer')}}

// ---- Schritt 1: Ablöse mit dem abgebenden Verein verhandeln ----
function dealOf(pid){const d=G.deals&&G.deals[pid];const p=P(pid);if(!d||!p)return null;if(p.cl!==d.from||d.exp<G.step){delete G.deals[pid];return null}return d}
// ---- Ratenzahlung und Spielertausch beim Kauf ----
const PAYPLANS=[[1],[.5,.5],[.4,.3,.3]];const PAYN=['sofort','50 % jetzt, 50 % in einem Jahr','40 % jetzt, je 30 % in einem und in zwei Jahren'];
function payParts(fee,pay){const pl=PAYPLANS[pay]||PAYPLANS[0];const a=pl.map(x=>niceRound(fee*x));a[0]=fee-a.slice(1).reduce((s,x)=>s+x,0);return a}
function payF(pay){const pl=PAYPLANS[pay]||PAYPLANS[0];return pl.reduce((s,x,i)=>s+x*Math.pow(.9,i),0)}
function payNow(fee,pay){return payParts(fee,pay)[0]}
function ratesAdd(from,pid,fee,pay){const a=payParts(fee,pay);G.rates=G.rates||[];for(let i=1;i<a.length;i++)G.rates.push({cid:from,pid,a:a[i],y:G.y+i});}
function ratesOpen(){return(G.rates||[]).reduce((s,r)=>s+r.a,0)}
function ratesPay(){if(!G.rates||!G.rates.length)return;const due=G.rates.filter(r=>r.y<=G.y);G.rates=G.rates.filter(r=>r.y>G.y);
 for(const r of due){book('Transfers',-r.a);if(C(r.cid))C(r.cid).money+=r.a;const p=P(r.pid);news('Rate fällig: '+fmtM(r.a)+' an '+(C(r.cid)?C(r.cid).name:'den Vorbesitzer')+(p?' für '+pname(p):'')+'.','transfer')}}
function swapVal(sp,cid){const sel=C(cid);return niceRound(pval(sp)*clamp(.55+(sp.s-sel.ts)*.06,.25,1.05)*(sp.a<=24?1.05:sp.a>=31?.7:1))}
function swapCheck(sp,cid,target){if(!sp)return'Diesen Spieler gibt es nicht.';if(sp.cl!==G.uc)return pname(sp)+' spielt nicht bei dir.';if(sp.ln)return pname(sp)+' ist nur ausgeliehen.';if(sp.pend)return'Für '+pname(sp)+' ist schon ein Wechsel vereinbart.';if(sp.id===target)return'Nicht möglich.';
 const sel=C(cid);if(sel.sq.length>=32)return sel.name+' hat keinen Platz im Kader.';if(sp.s>sel.ts+10)return pname(sp)+' will nicht zu einem so viel kleineren Verein wechseln.';return''}
function swapDo(sp,cid,val){moveP(sp,cid,{t:'swap',fee:val});sp.mo=clamp(sp.mo-5,0,100);news(pname(sp)+' wechselt im Tausch zu '+C(cid).name+' (angerechnet '+fmtM(val)+').','transfer')}
// ---- Ausstiegsklausel: wie viel Gehalt sie dem Spieler wert ist ----
function akVal(p,ak){if(!ak)return 0;const r=ak/Math.max(1,pval(p));return Math.round(wageFor(p)*(r<1.2?.18:r<1.6?.12:r<2.5?.07:r<4?.03:0))}
function clubNegotiate(pid,fee,cls,opt){opt=opt||{};const pay=clamp(+opt.pay||0,0,2);const p=P(pid),cl=UC();if(p.cl<0)return{ok:1,msg:''};
 if(G.mp&&HU(p.cl)&&p.cl!==G.uc){const M=G.mp,j=mpIdx(p.cl),sl=M.mgr[j].sl||{};fee=Math.round(fee||0);if(fee<=0)return{ok:0,msg:'Gib eine Ablöse ein.'};if(cl.money<fee)return{ok:0,msg:'Dafür fehlt das Geld.'};sl.offers=sl.offers||[];if(sl.offers.some(o=>o.pid===pid&&o.cid===G.uc))return{ok:0,msg:'Dein Angebot liegt '+M.mgr[j].name+' schon vor.'};
  sl.offers.push({pid,cid:G.uc,fee,y:G.y,w:G.step,max:fee,mp:1});mpNewsTo(p.cl,(G.mgr||'Ein Mitspieler')+' ('+cl.name+') bietet '+fmtM(fee)+' für '+pname(p)+'. Du entscheidest bei den Transferangeboten in den News.','offer');return{ok:0,msg:'Angebot über '+fmtM(fee)+' an '+M.mgr[j].name+' geschickt. Die Antwort kommt im nächsten Zug.'}}if(p.ln)return{ok:0,msg:pname(p)+' ist nur ausgeliehen und kann nicht gekauft werden.'};if(p.pend)return{ok:0,msg:'Für '+pname(p)+' ist bereits ein Wechsel vereinbart.'};
 G.deals=G.deals||{};G.talks=G.talks||{};const club=C(p.cl);fee=Math.round(fee||0);
 const t=G.talks[pid]&&G.talks[pid].from===p.cl&&G.talks[pid].y===G.y?G.talks[pid]:(G.talks[pid]={from:p.cl,y:G.y,n:0,ask:askPrice(p)*(.93+R()*.1),block:-1});
 if(t.block>=G.step)return{ok:0,msg:club.name+' will vorerst nicht mehr über '+pname(p)+' sprechen. Versuch es in ein paar Wochen wieder.'};
 const fNow=payNow(Math.round(fee),pay);if(cl.money<fNow)return{ok:0,msg:'So viel Geld hast du nicht auf dem Konto ('+fmtM(cl.money)+').'};
 if(fNow>trbLeftFor(pid))return{ok:0,budget:1,msg:'Der Vorstand gibt dafür kein Geld frei: Vom Transferbudget sind nur noch '+fmtM(trbLeftFor(pid))+' übrig. Du kannst den Vorstand bitten, das Geld für diesen Spieler freizugeben.'};
 const c=sclNorm(cls),ct=sclTxt(c),cv=ct?bclCost(pid,c):0;
 const sp=opt.sw?P(+opt.sw):null;if(sp){const e=swapCheck(sp,p.cl,pid);if(e)return{ok:0,msg:e}}const sv=sp?swapVal(sp,p.cl):0;const pf=payF(pay);const tot=fee*pf+cv+sv;
 const extra=(ct?' plus '+ct:'')+(sp?' plus '+pname(sp)+' im Tausch':'')+(pay?' ('+PAYN[pay]+')':'');
 if((ct||sp)&&fee*pf+sv<t.ask*.35)return{ok:0,msg:club.name+': „Wir brauchen einen ordentlichen Sockelbetrag. Unter '+fmtM(niceRound(Math.max(0,t.ask*.4-sv)/pf))+' fester Ablöse geht nichts.“'};
 if(tot>=t.ask){const f=niceRound(fee);G.deals[pid]={from:p.cl,fee:f,exp:G.step+4,c:ct?c:null,pay,sw:sp?sp.id:null,sv};delete G.talks[pid];
  return{ok:1,msg:'Einigung mit '+club.name+': '+fmtM(f)+' Ablöse'+extra+' für '+pname(p)+'. Jetzt mit dem Spieler über den Vertrag verhandeln.'}}
 t.n++;if(t.n>=3){t.block=G.step+2;t.n=0;return{ok:0,msg:club.name+' bricht die Gespräche ab: „Mit diesen Angeboten kommen wir nicht zusammen.“'}}
 if(ct||sp||pay){const need=niceRound(Math.max(t.ask-cv-sv,t.ask*.4-sv,0)/pf*1.02);const parts=[];if(ct)parts.push('die Klauseln mit '+fmtM(niceRound(cv)));if(sp)parts.push(pname(sp)+' mit '+fmtM(sv));if(pay)parts.push('die Ratenzahlung nur mit '+Math.round(pf*100)+' % des Betrags');return{ok:0,msg:club.name+': „Wir rechnen '+parts.join(', ')+' an. So brauchen wir '+fmtM(need)+' Ablöse.“ (noch '+(3-t.n)+' Versuch'+(3-t.n>1?'e':'')+')'}}
 if(fee<t.ask*.7)return{ok:0,msg:club.name+': „Das ist nicht ernst gemeint. Unter '+fmtM(niceRound(t.ask*1.05))+' brauchen wir nicht zu reden.“ (noch '+(3-t.n)+' Versuch'+(3-t.n>1?'e':'')+')'};
 return{ok:0,msg:club.name+' lehnt ab und fordert '+fmtM(niceRound(t.ask*1.02))+'. (noch '+(3-t.n)+' Versuch'+(3-t.n>1?'e':'')+')'}}
function dealCancel(pid){if(G.deals)delete G.deals[pid]}
// ---- Schritt 2: Vertrag mit dem Spieler ----
function tryBuy(pid,fee,wage,yrs,bo){
 const p=P(pid),cl=UC();const free=p.cl<0;if(p.ln)return{ok:0,msg:pname(p)+' ist nur ausgeliehen und kann nicht gekauft werden.'};if(!free&&obNoSell(p))return{ok:0,msg:pname(p)+' ist auf Anweisung des Eigentümers unverkäuflich.'};
 let cls=null,pay=0,sw=null,sv=0;if(!free){const d=dealOf(pid);if(!d)return{ok:0,msg:'Zuerst musst du dich mit '+C(p.cl).name+' auf die Ablöse einigen.'};fee=d.fee;cls=d.c||null;pay=d.pay||0;sw=d.sw||null;sv=d.sv||0}
 if(sw){const e=swapCheck(P(sw),p.cl,pid);if(e)return{ok:0,msg:'Der Tausch klappt nicht mehr: '+e}}
 if(cl.sq.length>=32&&!sw)return{ok:0,msg:'Dein Kader ist voll (max. 32 Spieler).'};const fNow=free?0:payNow(fee,pay);
 if(!free&&cl.money<fNow)return{ok:0,msg:'Dafür reicht dein Kontostand nicht.'};
 bo=cleanBo(bo,p);const tw=wage+bonusVal(p,bo,yrs);if(cl.money<fNow+(bo.hg||0))return{ok:0,msg:'Ablöse und Handgeld übersteigen deinen Kontostand.'};
 if(p.s>cl.ts+12&&tw<playerDemand(p,G.uc)*1.6)return{ok:0,msg:pname(p)+' hat kein Interesse an einem Wechsel zu einem Verein dieser Größe.'};
 const dem=playerDemand(p,G.uc);if(tw<dem*(.94+R()*.08))return{ok:0,msg:'Der Berater von '+pname(p)+' winkt ab: Gehalt und Boni sind ihm zusammen zu wenig (gefordert ca. '+fmtM(dem)+' pro Jahr).',dem};
 if(!free)dealCancel(pid);
 if(!free&&!windowOpen()){pendAdd({t:'buy',pid,from:p.cl,fee,wage,yrs,bo,cls,pay,sw,sv});if(sw)P(sw).pend=1;news('Vereinbart: '+pname(p)+' wechselt '+nextWindowLbl()+' für '+fmtM(fee)+(sw?' plus '+pname(P(sw)):'')+' von '+C(p.cl).name+' zu uns.','transfer');return{ok:1,msg:'Einigung! '+pname(p)+' wechselt '+nextWindowLbl()+' zu euch. Die Ablöse wird erst beim Wechsel fällig.'}}
 const from=p.cl;if(!free){book('Transfers',-fNow);C(p.cl).money+=fNow;if(pay)ratesAdd(from,pid,fee,pay);if(sw)swapDo(P(sw),from,sv)}
 moveP(p,G.uc,{t:free?'free':'buy',fee:free?0:fee+sv});if(!free)bclAttach(p,from,cls);p.w=wage;p.c=G.y+yrs;p.mo=80;p.tl=0;signBonus(p,bo);news('Neuzugang: '+pname(p)+' ('+p.p+', '+Math.round(p.s)+')'+(free?' kommt ablösefrei.':' für '+fmtM(fee)+'.'),'transfer');
 return{ok:1,msg:pname(p)+' unterschreibt bis '+seasonLbl(p.c).slice(0,4)+'! Willkommen im Team.'+(pay?' Weitere Raten: '+payParts(fee,pay).slice(1).map(fmtM).join(' und ')+'.':'')};
}
function moveP(p,cid,info){const from=p.cl;if(cid<0&&from>=0&&G)p.fas=G.y*60+G.step;else if(cid>=0)delete p.fas;if(p.res&&G.res){G.res.sq=G.res.sq.filter(x=>x!==p.id);G.res.xi=(G.res.xi||[]).filter(x=>x!==p.id);delete p.res}if(p.cl>=0){const o=C(p.cl);o.sq=o.sq.filter(x=>x!==p.id);if(o.xi)o.xi=o.xi.map(x=>x===p.id?null:x);if(o.bench)o.bench=o.bench.filter(x=>x!==p.id)}p.cl=cid;if(cid>=0)C(cid).sq.push(p.id);p.tl=0;p.tp=0;if(from!==cid){thAdd(p,from,cid,info);if(p.scl)sclMove(p,from,cid,info);if(p.bcl)bclMove(p,from,cid,info)}}
// ---- Transferhistorie ----
function nowDay(){try{calInit();return G.cal.dates[Math.min(G.step,G.sched.length-1)]}catch(e){return day0(Date.now())}}
function startDay(){if(!G.startD){const y0=Math.min(G.y,...(G.hist||[]).map(h=>h.y));const t=new Date(y0,6,1).getTime();G.startD=addD(t,-wday(t))}return G.startD}
function thAdd(p,from,to,info){if(!G.startD)return;const e={d:nowDay(),y:G.y,from,to,t:(info&&info.t)||(to<0?'out':'buy'),fee:Math.round((info&&info.fee)||0)};try{tlogInit()}catch(x){}(p.th=p.th||[]).push(e);try{tlogAdd(p,e)}catch(x){}}
// Transferhistorie des eigenen Vereins (Momentaufnahme – bleibt auch, wenn der Spieler später aufhört)
function tlogAdd(p,e){if(e.t==='youth'||e.from===-2)return;const mine=new Set([G.uc,...((G.car||[]).map(c=>c.cid))]);if(!mine.has(e.from)&&!mine.has(e.to))return;
 (G.tlog=G.tlog||[]).push({d:e.d,y:e.y,pid:p.id,n:pname(p),p:p.p,a:p.a,from:e.from,to:e.to,t:e.t,fee:e.fee});if(G.tlog.length>600)G.tlog.splice(0,G.tlog.length-600)}
function tlogInit(){if(G.tlog)return G.tlog;G.tlog=[];const mine=new Set([G.uc,...((G.car||[]).map(c=>c.cid))]);
 for(const id in G.P){const p=G.P[id];for(const e of p.th||[]){if(e.t==='youth'||e.from===-2)continue;if(mine.has(e.from)||mine.has(e.to))G.tlog.push({d:e.d,y:e.y,pid:p.id,n:pname(p),p:p.p,a:p.a-(G.y-e.y),from:e.from,to:e.to,t:e.t,fee:e.fee})}}
 G.tlog.sort((a,b)=>a.d-b.d);return G.tlog}
function sinceOf(p){const th=p.th||[];for(let i=th.length-1;i>=0;i--)if(th[i].to===p.cl)return th[i];return null}
function sellTo(pid,cid,fee,cl){const p=P(pid);try{if(p.cl===G.uc)invSale(p,fee)}catch(e){}moveP(p,cid,{t:'buy',fee});C(cid).money-=fee;book('Transfers',fee);if(G.mp&&HU(cid))mpNewsTo(cid,'Transfer perfekt: '+pname(p)+' kommt für '+fmtM(fee)+' von '+UC().name+'.','transfer');p.w=Math.max(p.w,wageFor(p));scInit();G.sc.k[p.id]=stars(p);
 const k=sclTxt(cl);if(k){p.scl={cid,y:G.y,me:cl.me||0,eu:cl.eu||0,ga:cl.ga||0,gn:cl.gn||0,gb:p.ct[0],go:cl.go||0,gz:cl.gz||0,gl:p.ct[1],rs:cl.rs||0,rb:cl.rb||0};(G.sclP=G.sclP||[]).push(p.id)}
 news(pname(p)+' wechselt für '+fmtM(fee)+' zu '+C(cid).name+(k?' ('+k+')':'')+'.','transfer')}
// ---- Verkaufsklauseln: Erfolgs-, Europapokal-, Einsatzprämie, Weiterverkaufsbeteiligung ----
function stepFor(v){v=Math.abs(v||0);return v>=5e6?100000:v>=1e6?50000:v>=2e5?10000:v>=5e4?5000:v>=1e4?1000:v>=2000?500:100}
const SCL_YRS=3;
function sclTxt(c){if(!c)return '';const a=[];if(c.me)a.push(fmtM(c.me)+' bei Meistertitel');if(c.eu)a.push(fmtM(c.eu)+' bei Europapokal');if(c.ga&&c.gn)a.push(fmtM(c.ga)+' nach '+c.gn+' Pflichtspielen');if(c.go&&c.gz)a.push(fmtM(c.go)+' nach '+c.gz+' Pflichtspieltoren');if(c.rb)a.push('Rückkaufoption für '+fmtM(c.rb));if(c.rs)a.push(c.rs+' % Weiterverkauf');return a.join(', ')}
function sclOdds(pid,cid){const p=P(pid),b=C(cid);const L=G.L[b.lg];const top=L?Math.max(...L.ids.map(id=>C(id).ts)):b.ts;const gap=top-b.ts;
 const me1=clamp(.45-gap*.07,.01,.55),eu1=clamp(.8-gap*.05,.03,.9);const gps=p.s>=b.ts-1?32:p.s>=b.ts-5?22:p.s>=b.ts-9?12:5;
 const rate=(p.ct&&p.ct[0]>=15?p.ct[1]/p.ct[0]:({ST:.45,FL:.28,OM:.25,ZM:.1,DM:.05,AV:.04,IV:.05,TW:0}[p.p]??.05))*clamp(1+(p.s-b.ts)*.03,.6,1.5);
 return{me:1-Math.pow(1-me1,SCL_YRS),eu:1-Math.pow(1-eu1,SCL_YRS),gps,gls:Math.round(gps*rate*10)/10}}
const sclGameP=(n,gps)=>n<=0?0:clamp(1.25-n/(gps*SCL_YRS),.03,.97);
const sclGoalP=(n,gls)=>n<=0?0:gls<=0?.01:clamp(1.25-n/(gls*SCL_YRS),.01,.97);
function sclCost(o,c){const d=sclOdds(o.pid,o.cid);const p=P(o.pid);
 return .85*((c.me||0)*d.me+(c.eu||0)*d.eu+(c.gn?(c.ga||0)*sclGameP(c.gn,d.gps):0)+(c.gz?(c.go||0)*sclGoalP(c.gz,d.gls):0))+rbCost(p,c.rb)+(c.rs||0)/100*pval(p)*(p.a<=24?.9:p.a<=28?.6:.3)}
// Verhandlung über ein Kaufangebot für einen eigenen Spieler
function sellNegotiate(i,fee,c){const o=G.offers[i];if(!o||o.loan)return{msg:'Das Angebot ist nicht mehr da.',gone:1};const b=C(o.cid),p=P(o.pid);
 c=sclNorm(c);fee=Math.max(0,Math.round(fee));
 const cost=sclCost(o,c),tot=fee+cost;o.cnt=o.cnt||0;
 if(tot<=o.max){o.fee=fee;o.cl=c;o.cnt++;return{ok:1,msg:b.name+' ist einverstanden: '+Math.round(fee).toLocaleString('de-DE')+' € Ablöse'+(sclTxt(c)?' plus '+sclTxt(c):'')+'. Du kannst jetzt annehmen.'}}
 o.cnt++;if(o.cnt>=4||tot>o.max*1.35){G.offers.splice(i,1);p.mo=clamp(p.mo-(p.tl?0:3),0,100);return{gone:1,msg:b.name+' bricht die Verhandlungen ab und zieht das Angebot für '+pname(p)+' zurück.'}}
 const fl=v=>{const st=stepFor(v);return Math.floor(v/st)*st};const room=fl(o.max-cost);
 if(room>=fee*.75&&room>0){const nf=Math.max(Math.min(room,fee),0);o.fee=nf;o.cl=c;return{msg:b.name+': „Mit diesen Klauseln zahlen wir höchstens '+Math.round(nf).toLocaleString('de-DE')+' € Ablöse.“'}}
 const nf=niceRound(Math.min(fee,o.max));if(nf>o.fee&&!sclTxt(o.cl)){o.fee=niceRound(o.fee+(nf-o.fee)*.5)}
 return{msg:b.name+': „Diese Klauseln sind uns zu teuer. Ohne Zusätze bieten wir '+Math.round(o.fee).toLocaleString('de-DE')+' €.“'}}
function rbCost(p,rb){if(!rb)return 0;const v=pval(p);const r=rb/Math.max(1,v);return Math.round(v*Math.max(0,1.9-r)*.3*(p.a<=21?1.4:p.a<=24?1.2:p.a>=29?.6:1))}
function sclNorm(c){c=c||{};return{me:Math.max(0,Math.round(c.me||0)),eu:Math.max(0,Math.round(c.eu||0)),ga:Math.max(0,Math.round(c.ga||0)),gn:c.ga>0?(c.gn||20):0,go:Math.max(0,Math.round(c.go||0)),gz:c.go>0?(c.gz||10):0,rs:clamp(Math.round(c.rs||0),0,50),rb:Math.max(0,Math.round(c.rb||0))}}
function rbLive(p){const c=p&&p.scl;return !!(c&&c.rb&&p.cl===c.cid&&G.y<c.y+SCL_YRS&&!HU(p.cl))}
function rbBuy(pid){const p=P(pid);if(!rbLive(p))return{ok:0,msg:'Keine gültige Rückkaufoption.'};const c=p.scl,cl=UC(),own=C(c.cid);
 if(!windowOpen())return{ok:0,msg:'Die Rückkaufoption kannst du nur während eines Transferfensters ziehen.'};if(cl.sq.length>=32)return{ok:0,msg:'Dein Kader ist voll (max. 32 Spieler).'};
 if(cl.money<c.rb)return{ok:0,msg:'Dafür reicht dein Kontostand nicht.'};if(c.rb>trbLeft())return{ok:0,msg:'Die Rückkaufsumme übersteigt das freie Transferbudget ('+fmtM(trbLeft())+').'};
 const rb=c.rb;book('Transfers',-rb);own.money+=rb;moveP(p,G.uc,{t:'buy',fee:rb});p.mo=clamp(p.mo+5,0,100);
 news('Rückkaufoption gezogen: '+pname(p)+' kehrt für '+fmtM(rb)+' von '+own.name+' zurück. Sein Vertrag läuft bis '+p.c+'.','transfer');return{ok:1,msg:pname(p)+' ist zurück! Sein Vertrag (bis '+p.c+', '+fmtM(p.w)+' pro Jahr) läuft weiter.'}}
function sclPay(p,amt,why){const b=C(p.scl.cid);b.money-=amt;book('Transferprämien',amt);news(b.name+' zahlt '+fmtM(amt)+' für '+pname(p)+': '+why+'.','transfer')}
function sclClean(){G.sclP=(G.sclP||[]).filter(id=>{const p=P(id);return p&&p.scl})}
function sclWeek(){for(const id of G.sclP||[]){const p=P(id);if(!p||!p.scl)continue;const c=p.scl;if(p.cl!==c.cid||G.y>=c.y+SCL_YRS)continue;
  if(c.ga&&c.gn&&!c.gp&&p.ct[0]-c.gb>=c.gn){c.gp=1;sclPay(p,c.ga,'Einsatzprämie nach '+c.gn+' Pflichtspielen')}
  if(c.go&&c.gz&&!c.tp&&p.ct[1]-(c.gl||0)>=c.gz){c.tp=1;sclPay(p,c.go,'Torprämie nach '+c.gz+' Pflichtspieltoren')}}}
function sclSeason(champs){sclClean();for(const id of G.sclP||[]){const p=P(id);if(!p||!p.scl)continue;const c=p.scl;if(p.cl!==c.cid||G.y>=c.y+SCL_YRS)continue;
  if(c.me&&!c.mp&&champs[C(c.cid).lg]===c.cid){c.mp=1;sclPay(p,c.me,'Erfolgsprämie für den Meistertitel')}}}
function sclEuro(){if(!G.eu)return;for(const id of G.sclP||[]){const p=P(id);if(!p||!p.scl)continue;const c=p.scl;if(p.cl!==c.cid||c.ep||!c.eu||G.y>c.y+SCL_YRS)continue;
  if(Object.values(G.eu.comps).some(x=>x.ids.includes(c.cid))){c.ep=1;sclPay(p,c.eu,'Prämie für die Europapokal-Teilnahme')}}}
// Weiterverkauf: wird in moveP ausgelöst
function sclMove(p,from,to,info){const c=p.scl;if(!c||from!==c.cid)return;const t=info&&info.t;if(t==='loan'||t==='loanret')return;
 if(c.rs&&to>=0&&to!==G.uc&&info&&info.fee>0){const amt=niceRound(info.fee*c.rs/100);if(amt>0){C(from).money-=amt;book('Transferprämien',amt);news('Weiterverkauf: '+pname(p)+' wechselt für '+fmtM(info.fee)+' von '+C(from).name+' zu '+C(to).name+' – wir erhalten '+c.rs+' % = '+fmtM(amt)+'.','transfer')}}
 delete p.scl;sclClean()}
// ---- Kaufklauseln: wir zahlen dem abgebenden Verein Prämien ----
function bclCost(pid,c){const p=P(pid);const d=sclOdds(pid,G.uc);c=sclNorm(c);
 return .8*((c.me||0)*d.me+(c.eu||0)*d.eu+(c.gn?(c.ga||0)*sclGameP(c.gn,d.gps):0)+(c.gz?(c.go||0)*sclGoalP(c.gz,d.gls):0))+.8*(c.rs||0)/100*pval(p)*(p.a<=24?.9:p.a<=28?.6:.3)}
function bclAttach(p,from,c){if(!c||!sclTxt(c))return;p.bcl=Object.assign({from,y:G.y,gb:p.ct[0],gl:p.ct[1]},sclNorm(c));(G.bclP=G.bclP||[]).push(p.id);news('Klauseln mit '+C(from).name+' für '+pname(p)+': '+sclTxt(p.bcl)+'.','transfer')}
function bclPay(p,amt,why){const c=p.bcl;book('Transferprämien',-amt);C(c.from).money+=amt;news('Wir zahlen '+fmtM(amt)+' an '+C(c.from).name+' für '+pname(p)+': '+why+'.','transfer')}
function bclList(){G.bclP=(G.bclP||[]).filter(id=>{const p=P(id);return p&&p.bcl});return G.bclP.map(P)}
function bclLive(p){const c=p.bcl;return c&&p.cl===G.uc&&G.y<c.y+SCL_YRS}
function bclWeek(){for(const p of bclList()){if(!bclLive(p))continue;const c=p.bcl;
  if(c.ga&&c.gn&&!c.gp&&p.ct[0]-c.gb>=c.gn){c.gp=1;bclPay(p,c.ga,'Einsatzprämie nach '+c.gn+' Pflichtspielen')}
  if(c.go&&c.gz&&!c.tp&&p.ct[1]-c.gl>=c.gz){c.tp=1;bclPay(p,c.go,'Torprämie nach '+c.gz+' Pflichtspieltoren')}}}
function bclMeister(){for(const p of bclList()){const c=p.bcl;if(bclLive(p)&&c.me&&!c.mp){c.mp=1;bclPay(p,c.me,'Erfolgsprämie für den Meistertitel')}}}
function bclEuro(){for(const p of bclList()){const c=p.bcl;if(p.cl===G.uc&&G.y<=c.y+SCL_YRS&&c.eu&&!c.ep){c.ep=1;bclPay(p,c.eu,'Prämie für die Europapokal-Teilnahme')}}}
function bclMove(p,from,to,info){const c=p.bcl;if(!c||from!==G.uc)return;const t=info&&info.t;if(t==='loan'||t==='loanret')return;
 if(c.rs&&to>=0&&info&&info.fee>0){const amt=niceRound(info.fee*c.rs/100);if(amt>0)bclPay(p,amt,'Weiterverkaufsbeteiligung '+c.rs+' % von '+fmtM(info.fee))}
 delete p.bcl;bclList()}
const loanRef=p=>niceRound(Math.max(10000,pval(p)*.06));
// Nachverhandeln: Gegenforderung an einen Interessenten
function counterOffer(i,amt){const o=G.offers[i];if(!o)return 'Das Angebot ist nicht mehr da.';const p=P(o.pid);const c=C(o.cid);amt=Math.round(amt);
 if(amt<=o.fee)return 'Die Forderung liegt unter dem Angebot.';
 if(amt<=o.max){o.fee=niceRound(amt);o.cnt=(o.cnt||0)+1;return c.name+' akzeptiert '+fmtM(o.fee)+'. Du kannst jetzt annehmen.'}
 if(amt<=o.max*1.25&&!(o.cnt>=2)){o.cnt=(o.cnt||0)+1;if(o.max-o.fee<10000)return c.name+': „Mehr als '+fmtM(o.fee)+' zahlen wir nicht.“';o.fee=niceRound(o.fee+(o.max-o.fee)*.6);return c.name+' bessert nach: '+fmtM(o.fee)+'.'}
 G.offers.splice(i,1);return c.name+' zieht das Angebot für '+pname(p)+' zurück.'}
// Bietergefecht um einen eigenen Spieler (mindestens zwei Angebote, einmal je Spieler)
function offerAuction(pid){const os=G.offers.filter(o=>o.pid===pid&&!o.loan);if(os.length<2)return null;if(os.some(o=>o.auc))return ['Das Bietergefecht ist schon gelaufen.'];const log=[];
 os.forEach(o=>{o.auc=1;o.top=niceRound(Math.min(C(o.cid).money,Math.max(o.fee,o.max||o.fee)))});os.sort((a,b)=>b.top-a.top);const w=os[0],sec=os[1];
 os.slice(2).forEach(o=>{log.push(C(o.cid).name+' steigt bei '+fmtM(o.top)+' aus.');G.offers.splice(G.offers.indexOf(o),1)});
 sec.fee=Math.max(sec.fee,sec.top);log.push(C(sec.cid).name+' geht bis '+fmtM(sec.fee)+'.');
 let price=Math.max(w.fee,Math.min(w.top,niceRound(sec.top*1.04)));if(price<=sec.fee)price=niceRound(sec.fee*1.03+1);w.fee=price;w.max=Math.max(w.max||0,price);sec.max=sec.fee;
 log.push(C(w.cid).name+' überbietet mit '+fmtM(price)+'.');news('Bietergefecht um '+pname(P(pid))+': '+log.join(' '),'offer');return log}
function aiOffers(){
 const cl=UC();const open=windowOpen();if(open)promSprung();
 for(const id of cl.sq.concat(resSq())){const p=P(id);const ex=G.offers.filter(o=>o.pid===id);if(p.ln||p.pend||ex.some(o=>o.loan))continue;if(ex.length&&(p.lo||ex.length>=3||!(p.tl||p.s>cl.ts+2)||ex.some(o=>o.auc)))continue;if(!open&&R()>.4)continue;
  if(p.lo){// Leihe mit eigener Forderung (Gebühr + Gehaltsanteil des Leihvereins)
   const ref=loanRef(p),ask=p.lf||ref,ws=p.lws||.75;const r=(ask/ref)*(1+(ws-.75));const pr=clamp(.32*(1.7-r),.02,.45);
   if(R()<pr){const b=pick(G.C.filter(c=>!HU(c.id)&&c.ts>p.s-10&&c.ts<p.s+3)||[]);if(b){const meet=R()<clamp(1.6-r,.1,.9);const fee=meet?ask:niceRound(Math.min(ask,ref*(.6+R()*.5)));const o={pid:id,cid:b.id,fee,ws,loan:1,y:G.y,w:G.step,max:niceRound(Math.max(fee,ref*(1+R()*.6)))};G.offers.push(o);news(b.name+' möchte '+pname(p)+' ausleihen ('+fmtM(fee)+' Leihgebühr'+(meet?', erfüllt die Forderung':'')+').','offer')}}continue}
  const v=pval(p);const ask=p.tl?(p.tp||niceRound(v)):0;const r=ask?ask/v:1;
  const pr=(p.tl?clamp(.28*(1.8-r),.01,.4):(p.s>cl.ts+2?.025:.006))*(ex.length?.7:1);if(R()>pr)continue;
  const buyers=G.C.filter(c=>!HU(c.id)&&c.money>Math.min(v,ask||v)&&c.ts>p.s-8&&c.ts<p.s+12&&!ex.some(o=>o.cid===c.id));if(!buyers.length)continue;
  const b=pick(buyers);const top=Math.min(b.money,v*(1.05+R()*.55)*(1+.1*stf('sd')));// Höchstgebot des Käufers
  let fee;if(p.tl){fee=ask<=top?(R()<.6?ask:niceRound(Math.max(v*.7,ask*(.85+R()*.1)))):niceRound(Math.min(top,v*(.8+R()*.3)))}else fee=niceRound(v*(1.1+R()*.4));
  G.offers.push({pid:id,cid:b.id,fee,y:G.y,w:G.step,max:niceRound(Math.max(fee,top))});
  news((ex.length?'Auch ':'')+b.name+' bietet '+fmtM(fee)+' für '+pname(p)+(p.tl&&fee>=ask?' und erfüllt die Ablöseforderung':'')+(ex.length?' – jetzt gibt es '+(ex.length+1)+' Interessenten.':'.'),'offer');
 }
 G.offers=G.offers.filter(o=>G.step-o.w<4&&P(o.pid).cl===G.uc);
}
function aiTransfers(){
 const all=Object.values(G.P);
 const rich=G.C.filter(c=>!HU(c.id)&&c.lg!=null&&c.money>aiWB(c)*1.5);
 for(let k=0;k<10;k++){
  const b=k>=5&&rich.length?pick(rich):pick(G.C);if(HU(b.id)||b.sq.length>=28||b.money<=0)continue;
  const pos=pick(POS);const mine=b.sq.map(P).filter(p=>p.p===pos).sort((x,y)=>y.s-x.s);const ref=mine.length?mine[0].s:0;
  let best=null;for(let t=0;t<250;t++){const p=pick(all);if(p.ln||p.pend||p.p!==pos||HU(p.cl)||p.cl===b.id||p.s<=ref+1||p.s>b.ts+6)continue;if(p.cl>=0&&C(p.cl).sq.length<=18)continue;const f=p.cl>=0?askPrice(p):0;if(f>b.money*.6)continue;if(obBlock(p,b.id,f))continue;if(!best||p.s>best.s)best=p}
  if(best&&best.cl>=0&&(vbHold(best,b.id,askPrice(best))||obHold(best,b.id,askPrice(best))))best=null;if(best)obSpent(b.id,best.cl>=0?askPrice(best):0);
  if(best){const fee=best.cl>=0?askPrice(best):0;const from=best.cl;if(from>=0)C(from).money+=fee;b.money-=fee;moveP(best,b.id,{t:from>=0?'buy':'free',fee});best.c=G.y+ri(2,4);best.w=wageFor(best);
   if(fee>=pval(best)&&best.s>=UL().b+4&&from>=0&&(C(from).lg===UC().lg||b.lg===UC().lg))news('Transfer: '+pname(best)+' wechselt von '+C(from).name+' zu '+b.name+' ('+fmtM(fee)+').','transfer');}
 }
}
// ---- Vereinbarte Wechsel (bei geschlossenem Transferfenster) ----
function pendAdd(o){o.at=G.step;o.y=G.y;(G.pend=G.pend||[]).push(o);P(o.pid).pend=1}
function nextWindowLbl(){for(let i=G.step+1;i<G.sched.length;i++)if(windowOpen(i)){calInit();return 'zum Transferfenster am '+fmtDay(G.cal.dates[i])}return 'zum Sommer-Transferfenster'}
function pendCancel(i,why){const o=G.pend[i];if(!o)return;const p=P(o.pid);if(p)delete p.pend;G.pend.splice(i,1);if(why)news(why,'transfer')}
function execPending(){if(!G.pend||!G.pend.length||!windowOpen())return;const cl=UC();const L=G.pend.slice();G.pend=[];
 for(const o of L){const p=P(o.pid);if(!p)continue;delete p.pend;const sp=o.sw?P(o.sw):null;if(sp)delete sp.pend;
  if(o.t==='buy'||o.t==='loan'){if(p.cl!==o.from){news('Geplatzt: Der vereinbarte Wechsel von '+pname(p)+' kommt nicht zustande – der Spieler steht nicht mehr bei '+C(o.from).name+' unter Vertrag.','transfer');continue}
   if(cl.sq.length>=32&&!sp){news('Geplatzt: '+pname(p)+' kann nicht kommen – der Kader ist voll (max. 32).','transfer');continue}
   if(sp){const e=swapCheck(sp,o.from,p.id);if(e){news('Geplatzt: Der Tausch für '+pname(p)+' klappt nicht – '+e,'transfer');continue}}
   if(o.t==='buy'){const fNow=payNow(o.fee,o.pay||0);const need=fNow+((o.bo&&o.bo.hg)||0);if(cl.money<need){news('Geplatzt: Für den Wechsel von '+pname(p)+' fehlt das Geld ('+fmtM(need)+').','transfer');continue}
    book('Transfers',-fNow);C(o.from).money+=fNow;if(o.pay)ratesAdd(o.from,p.id,o.fee,o.pay);if(sp)swapDo(sp,o.from,o.sv||0);moveP(p,G.uc,{t:'buy',fee:o.fee+(o.sv||0)});bclAttach(p,o.from,o.cls);p.w=o.wage;p.c=G.y+o.yrs;p.mo=80;p.tl=0;signBonus(p,o.bo||{});news('Neuzugang: '+pname(p)+' ('+p.p+', '+Math.round(p.s)+') kommt wie vereinbart für '+fmtM(o.fee)+'.','transfer')}
   else{if(cl.money<o.fee){news('Geplatzt: Für die Leihe von '+pname(p)+' fehlt das Geld.','transfer');continue}const owner=C(o.from);book('Leihgebühren',-o.fee);owner.money+=o.fee;moveP(p,G.uc,{t:'loan',fee:o.fee});p.ln={f:o.from,ws:o.ws,y:G.y};if(o.opt)p.ln.opt=o.opt;p.mo=75;news('Leihe: '+pname(p)+' kommt wie vereinbart bis Saisonende von '+owner.name+'.','transfer')}}
  else if(o.t==='sell'||o.t==='lout'){if(p.cl!==G.uc){continue}const b=C(o.cid);if(o.t==='sell'){if(b.money<o.fee){news('Geplatzt: '+b.name+' kann die Ablöse für '+pname(p)+' nicht mehr bezahlen.','transfer');continue}sellTo(o.pid,o.cid,o.fee,o.cl)}else loanOut(o)}}}
// ---- Saisonende ----
function endSeasonUser(champs,euw){
 G.brk=Math.max(0,(G.brk||0)-1);
 if(G.jl){const L=UL();const out={tables:{},moves:[],champ:champs,eu:euw,jl:1,lg:L.id,pos:table(L).indexOf(G.uc)+1,goal:{t:'–',pos:99},ok:false};resFinish();tvSeasonEnd();G.hist.unshift({jl:1,eu:euw,y:G.y,lg:L.id,pos:0,goal:'',ok:false,cup:G.cup.win,champs,uc:-1,club:'ohne Verein'});G.mrep=clamp((G.mrep||30)-3,0,100);return out}
 const out={tables:{},moves:[],champ:champs,eu:euw};try{out.dev=devMake('S')}catch(e){}const L=UL();const tb=table(L);const pos=tb.indexOf(G.uc)+1;out.pos=pos;out.lg=L.id;
 const n=L.ids.length;book('Prämien',niceRound(Math.max(L.tv*1e6*.3,L.t===1?3.5e6:L.t===2?1e6:3e5)*(n-pos)/(n-1)));
 // Bewertung
 const ok=pos<=G.goal.pos;out.goal=G.goal;out.ok=ok;if(ok)stBonusPay('ziel');const miss=Math.max(0,pos-G.goal.pos);G.conf=clamp(G.conf+(ok?12:-(18+7*miss))+(pos===1?10:0),0,100);if(miss>=3)news('Der Vorstand ist schwer enttäuscht: Saisonziel um '+miss+' Plätze verfehlt.','board');G.mrep=clamp(G.mrep+(ok?5:-4)+(pos===1?8:0),0,100);
 sclSeason(champs);resFinish();tvSeasonEnd();
 G.hist.unshift({eu:euw,y:G.y,lg:L.id,pos,goal:G.goal.t,ok,cup:G.cup.win,champs,uc:G.uc,club:UC().name,cupR:G.cup.rounds.length});
 if(champs[L.id]===G.uc){bclMeister();spPay('me');bonusSeason('meist');stBonusPay('meist')}if(G.cup.win===G.uc){bonusSeason('pok');stBonusPay('pok')}if(G.cup.win===G.uc)spPay('po');for(const k in euw)if(euw[k]===G.uc)spPay('et',k);
 if(champs[L.id]===G.uc)news('MEISTER! '+UC().name+' gewinnt die '+COUNTRIES[L.ci].n+' '+L.n+'!','cup');
 {let sc=0;if(ok)sc+=.04;if(pos===1)sc+=.08;if(G.cup.win===G.uc)sc+=.04;for(const k in euw)if(euw[k]===G.uc)sc+=.08;const old=G.succ||0;G.succ=Math.min(.3,old*.5+sc);if(G.succ>=.05&&G.succ>old+.02)news('Nach dem Erfolg steigen die Gehaltsforderungen: Spieler verlangen bei Verhandlungen rund '+Math.round(G.succ*100)+' % mehr.','board')}
 return out}
function endSeason(){
 G.ended=1;euFinish();returnLoans();
 const champs={};G.L.forEach(X=>{champs[X.id]=table(X)[0]});G.euQ=euQualify();const euw={};for(const k in G.eu.comps)euw[k]=G.eu.comps[k].win;
 try{if(!G.mp)G.awLast=awardsSeason(champs,euw)}catch(e){G.awLast=null}
 const outs={};if(G.mp)mpEach(i=>{outs[i]=endSeasonUser(champs,euw)});
 const out=endSeasonUser(champs,euw);const L=G.L[out.lg];
 G.L.forEach(X=>{if(!X.ids||!X.ids.length)return;const tb=table(X),n=tb.length;const er=X.ids.slice().sort((a,b)=>C(b).ts-C(a).ts);tb.forEach((id,i)=>{C(id).perf=1+.25*(er.indexOf(id)-i)/n})});
 // Auf-/Abstieg
 COUNTRIES.forEach((co,ci)=>{const tiers={};G.L.filter(X=>X.ci===ci).forEach(X=>(tiers[X.t]=tiers[X.t]||[]).push(X));
  const pts=(id,X)=>X.tbl[id][6]*1000+(X.tbl[id][4]-X.tbl[id][5]);const plan=[];
  for(let t=1;tiers[t+1];t++){const k=co.sw[t-1]||0;if(!k)continue;const upG=tiers[t+1],dnG=tiers[t];
   const tu=upG.map(table),td=dnG.map(table);const up=[],dn=[];
   for(let r=0;up.length<k&&r<40;r++){const b=tu.map((tb,gi)=>tb[r]!=null?[tb[r],upG[gi]]:null).filter(Boolean).sort((x,y)=>pts(y[0],y[1])-pts(x[0],x[1]));for(const x of b)if(up.length<k)up.push(x)}
   for(let r=1;dn.length<k&&r<40;r++){const b=td.map((tb,gi)=>tb[tb.length-r]!=null?[tb[tb.length-r],dnG[gi]]:null).filter(Boolean).sort((x,y)=>pts(x[0],x[1])-pts(y[0],y[1]));for(const x of b)if(dn.length<k)dn.push(x)}
   plan.push([up,dn,upG,dnG])}
  for(const[up,dn,upG,dnG]of plan){
   up.forEach(([id,X])=>{X.ids=X.ids.filter(x=>x!==id)});dn.forEach(([id,X])=>{X.ids=X.ids.filter(x=>x!==id)});
   up.forEach(([id])=>{const T=dnG.slice().sort((a,b)=>a.ids.length-b.ids.length)[0];T.ids.push(id);C(id).lg=T.id;out.moves.push([id,1])});
   dn.forEach(([id])=>{const T=upG.slice().sort((a,b)=>a.ids.length-b.ids.length)[0];T.ids.push(id);C(id).lg=T.id;out.moves.push([id,-1])});}});
 const umN=()=>{const um=out.moves.find(m=>m[0]===G.uc);if(!(um&&um[1]<0)){bonusSeason('kl');stBonusPay('kl')}if(um)news(um[1]>0?'AUFSTIEG! Nächste Saison spielen wir eine Klasse höher!':'Abstieg … Der bittere Gang in die tiefere Liga.','board')};umN();if(G.mp)mpEach(i=>{outs[i].moves=out.moves;umN()});
 // Spieler: Alter, Verträge, Karriereende
 promSeasonCheck();if(G.mp)mpEach(()=>promSeasonCheck());
 G.eco={ret:0,nw:0};const LV={};const leave=(p,t)=>(LV[p.cl]=LV[p.cl]||[]).push(pname(p)+' ('+t+')');
 for(const id in G.P){const p=G.P[id];p.a++;
  if(p.a>=32)p.s-=(p.a-31)*(.9+R()*1.2);else if(p.a<=23&&p.s<p.pt)p.s+=R()*(p.pt-p.s)*.15*eliteF(p.s);
  p.s=clamp(p.s,15,97);p.st=[0,0,0,0,0,0,0];p.cs={};p.sus=0;p.susc={};p.fi=100;p.fo=0;
  if((p.a>=34&&R()<(p.a-33)*.25)||p.a>=39){G.eco.ret++;if(HU(p.cl)){leave(p,'Karriereende');if(p.cl===G.uc)promRetire(p)}if(p.cl>=0)moveP(p,-1);delete G.P[id];continue}
  if(p.cl<0){if(p.a>31||R()<.45){delete G.P[id];G.eco.ret++}continue}
  if(p.c<=G.y&&p.cl===G.uc&&p.opt&&!p.optOff&&!p.ln){p.c=G.y+p.opt;news('Verlängerungsoption gezogen: '+pname(p)+' bleibt bis '+p.c+'.','board');delete p.opt;continue}
  if(p.c<=G.y){if(HU(p.cl)){leave(p,'Vertragsende');moveP(p,-1)}else if(R()<.8){p.c=G.y+1+ri(1,3);p.w=wageFor(p)}else moveP(p,-1)}
 }
 G.y++;
 const postU=(o)=>{const lv=LV[G.uc]||[];if(lv.length)news('Verlassen den Verein: '+lv.join(', '),'transfer');const L0=G.L[o.lg];if(L0&&G.L[UC().lg].t>L0.t){G.tvPara={y:G.y,v:Math.round(tvA(L0)*TV_SPLIT.so*.5)};news('Abstieg: Als TV-Fallschirm erhalten wir in dieser Saison zusätzlich '+fmtM(G.tvPara.v)+'.','board')}};postU(out);if(G.mp)mpEach(i=>postU(outs[i]));
 // Kader auffüllen, Jugend
 G.C.forEach(cl=>{const Lc=G.L[cl.lg]||{tv:3,pr:25,b:cl.t};
  const need={...QUOTA};cl.sq.forEach(id=>{const p=P(id);if(need[p.p]>0)need[p.p]--});
  if(!HU(cl.id))for(const pos in need)for(let i=0;i<need[pos];i++)aiRefill(cl,pos);
  if(!HU(cl.id)){while(cl.sq.length>28){const w=cl.sq.map(P).sort((a,b)=>a.s-b.s)[0];moveP(w,-1)}aiFinance(cl)}
  if(cl.xi)cl.xi=cl.xi.map(x=>x!=null&&P(x)&&P(x).cl===cl.id?x:null);
 });
 for(const id in G.P){const p=G.P[id];p.s=Math.round(p.s*10)/10}
 youthSeason();ntSeasonEnd();G.offers=[];if(G.mp)mpEach(i=>{youthSeason();G.offers=[];G.mpSeason=outs[i]});
 return out;
}
function jobOffers(better){
 const cur=UC();const ban=G.fireBan||{};const cand=G.C.filter(c=>c.id!==G.uc&&!c.guest&&c.lg!=null&&!isReserve(c)&&!(ban[c.id]>=G.y-1)&&(better?c.ts>cur.ts+2&&c.ts<cur.ts+12:c.ts<cur.ts-1&&c.ts>cur.ts-14));
 return shuffle(cand).slice(0,3).map(c=>c.id);
}
// Was zum Verein gehört (nicht zum Trainer), bleibt beim alten Verein
function clubBoundReset(oldId){const na=G.acad&&G.acad.r?Object.keys(G.acad.r).length:0,np=G.pc&&G.pc.l?G.pc.l.length:0;
 G.acad=null;G.pc=null;G.tlog=null;G.landO=null;G.landP=null;G.facNo=null;G.camp=0;if(G.sc)G.sc.m=[];G.sclP=[];G.bclP=[];G.nb=null;G.eco=null;G.attS=null;G.devS=null;G.devH=[];G.bil=[];G.fin={};G.pend=[];G.drb=null;G.ycomp=null;G.dk=null;
 if((na||np)&&oldId!=null&&C(oldId))news([na?na+(na===1?' Jugendakademie':' Jugendakademien'):'',np?np+(np===1?' Partnerverein':' Partnervereine'):''].filter(Boolean).join(' und ')+' bleiben bei '+C(oldId).name+'.','board')}
function takeJob(cid){if(G.inv&&G.inv.cid==null&&G.uc!=null&&!G.jl)G.inv.cid=G.uc;const old=G.uc;clubBoundReset(old);G.uc=cid;const cl=UC();initClubState();mcNew();G.conf=60;G.fan=60;G.loan=0;G.loanMax=niceRound(Math.max(5e5,Math.pow(1.18,cl.ts-50)*3e5));G.offers=[];G.fired=false;cl.xi=null;cl.bench=null;try{trbSet()}catch(e){}}

// ---- Ereignisse im Anstoss-Stil ----
const EVENTS=[
 c=>({t:pname(c.p)+' wurde nachts um 3 Uhr in der Diskothek „Tanzpalast Krawall“ gesichtet – mit Zigarre und Sonnenbrille. Die Lokalpresse hat Fotos.',ch:[
  ['Geldstrafe verhängen ('+fmtM(niceRound(c.p.w*.05))+')',()=>{c.p.mo=Math.max(0,c.p.mo-15);G.C[G.uc].money+=niceRound(c.p.w*.05);teamMo(3);return 'Die Strafe wandert in die Mannschaftskasse. Das Team findet die harte Linie gut.'}],
  ['Unter vier Augen ermahnen',()=>{if(R()<.6){c.p.mo=Math.min(100,c.p.mo+3);return 'Er zeigt sich einsichtig und gelobt Besserung.'}c.p.fo-=4;return 'Er grinst nur. Am nächsten Tag kommt er zu spät zum Training.'}],
  ['Ignorieren',()=>{teamMo(-3);return 'In der Kabine wird gemurrt: Darf hier jeder machen, was er will?'}]]}),
 c=>({t:pname(c.p)+' stürmt in dein Büro und fordert 20 % mehr Gehalt. „Sonst bin ich weg, Trainer!“',ch:[
  ['Gehaltserhöhung gewähren',()=>{c.p.w=niceRound(c.p.w*1.2);c.p.mo=Math.min(100,c.p.mo+20);return 'Er strahlt und verspricht, sich zu zerreißen.'}],
  ['Ablehnen',()=>{c.p.mo=Math.max(0,c.p.mo-25);return 'Er knallt die Tür zu. Seine Moral ist im Keller.'}]]}),
 c=>({t:'Ein Lokalsender möchte eine Doku über den Vereinsalltag drehen und zahlt dafür '+fmtM(c.m*4)+'. Das Kamerateam wäre allerdings jeden Tag beim Training.',ch:[
  ['Zusagen',()=>{book('Sonstiges',c.m*4);teamFit(-6);return 'Die Kameras laufen. Die Spieler sind abgelenkt, aber die Kasse klingelt.'}],
  ['Absagen',()=>'Konzentration statt Kameras.']]}),
 c=>({t:'Der Fanclub „Treue Seelen '+(UC().name.split(' ').pop())+'“ fragt nach einer Autogrammstunde nach dem Training.',ch:[
  ['Klar, machen wir!',()=>{G.fan=Math.min(100,G.fan+6);teamFit(-3);return 'Die Fans sind begeistert. Die Spieler etwas müde.'}],
  ['Keine Zeit',()=>{G.fan=Math.max(0,G.fan-4);return 'Die Fans sind enttäuscht.'}]]}),
 c=>({t:'Der Platzwart meldet: Der Rasen ist in katastrophalem Zustand. Eine Sanierung kostet '+fmtM(c.m*3)+'.',ch:[
  ['Rasen sanieren',()=>{book('Sonstiges',-c.m*3);return 'Neuer Rollrasen. Herrlich grün.'}],
  ['Wird schon gehen',()=>{if(R()<.5){const p=pick(UC().sq.map(P));p.inj=ri(2,5);return pname(p)+' knickt im Training im Loch um – '+p.inj+' Wochen Pause.'}return 'Glück gehabt, diesmal ist nichts passiert.'}]]}),
 c=>({t:'Ein Wunderheiler aus dem Allgäu bietet seine Dienste an. Er verspricht, verletzte Spieler „mit Handauflegen“ zu heilen. Preis: '+fmtM(c.m)+'.',ch:[
  ['Ausprobieren',()=>{book('Sonstiges',-c.m);const inj=UC().sq.map(P).filter(p=>p.inj>0);if(inj.length&&R()<.5){inj.forEach(p=>p.inj=Math.max(0,p.inj-2));return 'Unglaublich – die Verletzten fühlen sich tatsächlich besser!'}return 'Er wedelt mit Räucherstäbchen und verschwindet mit dem Geld.'}],
  ['Rauswerfen',()=>'Der Mann zieht beleidigt von dannen.']]}),
 c=>({t:'Der Trainer des nächsten Gegners lästert in der Zeitung: „Gegen die gewinnen wir im Schlaf.“',ch:[
  ['Zurückschießen',()=>{teamMo(6);G.tb=(G.tb||0)+.01;return 'Deine Antwort sitzt. Die Mannschaft ist heiß.'}],
  ['Souverän schweigen',()=>{G.conf=Math.min(100,G.conf+2);return 'Der Vorstand lobt dein besonnenes Auftreten.'}]]}),
 c=>({t:pname(c.p)+' hat geheiratet! Die Mannschaft möchte ihm ein Geschenk machen.',ch:[
  ['Vereinsgeschenk ('+fmtM(c.m*.2)+')',()=>{book('Sonstiges',-niceRound(c.m*.2));c.p.mo=Math.min(100,c.p.mo+15);teamMo(2);return 'Er ist gerührt. Die Stimmung ist bestens.'}],
  ['Glückwunschkarte reicht',()=>{c.p.mo=Math.min(100,c.p.mo+3);return 'Eine nette Geste.'}]]}),
 c=>({t:'Der Jugendtrainer hat bei einem Dorfturnier ein Riesentalent entdeckt. Ablöse an den Heimatverein: '+fmtM(c.m*.6)+'.',ch:[
  ['Verpflichten',()=>{book('Transfers',-niceRound(c.m*.6));const cl=UC();const p=mkPlayer(rndNat(cl.c),pick(['ST','OM','FL','IV','ZM']),17,Math.round(G.L[cl.lg].b-12),null,cl.id);p.pt=clamp(p.s+ri(22,34),p.s,96);p.c=G.y+4;p.w=15000;cl.sq.push(p.id);return pname(p)+' ('+p.p+') ist jetzt bei uns. Potenzial: riesig!'}],
  ['Kein Interesse',()=>'Der Jugendtrainer ist enttäuscht.']]}),
 c=>({t:'Bei einer Benefizgala zugunsten des Kinderhospizes wird gefragt, ob der Verein '+fmtM(c.m)+' spendet.',ch:[
  ['Spenden',()=>{book('Sonstiges',-c.m);G.fan=Math.min(100,G.fan+5);G.conf=Math.min(100,G.conf+3);return 'Eine schöne Geste, die in der ganzen Stadt gelobt wird.'}],
  ['Ablehnen',()=>{G.fan=Math.max(0,G.fan-3);return 'Die Zeitung titelt: „Geizhals-Klub!“'}]]}),
 c=>({t:'Dein Sponsor will einen Werbespot mit der ganzen Mannschaft drehen – Bonus: '+fmtM(c.m*2)+'.',ch:[
  ['Einverstanden',()=>{book('Sponsor',c.m*2);teamFit(-4);teamMo(-2);return 'Die Spieler müssen im Hühnerkostüm tanzen. Die Kasse freut sich.'}],
  ['Nein danke',()=>'Der Sponsor ist leicht verstimmt.']]}),
 c=>({t:pname(c.p)+' ist beim Golfspielen mit dem Elektrowagen umgekippt.',auto:()=>{c.p.inj=ri(1,3);return 'Diagnose: Prellungen. '+c.p.inj+' Wochen Pause.'}}),
 c=>({t:'Der Präsident möchte, dass sein Neffe beim nächsten Spiel auf der Bank sitzt – „nur zur Motivation“.',ch:[
  ['Na gut',()=>{G.conf=Math.min(100,G.conf+6);teamMo(-3);return 'Der Neffe trägt Sonnenbrille und isst Bratwurst auf der Bank.'}],
  ['Kommt nicht in Frage',()=>{G.conf=Math.max(0,G.conf-5);return 'Der Präsident ist beleidigt.'}]]}),
 c=>{const o=c.ev&&c.ev.inv||invMake();return{t:'Ein Investor klopft an: '+o.n+' möchte '+o.pct+' % an '+UC().name+' übernehmen und bietet '+fmtM(o.amt)+'. Bedingung: '+INV_COND[o.cond]+'.',ch:[
  ['Annehmen',()=>{invAccept(o);return 'Handschlag! '+fmtM(o.amt)+' fließen in die Vereinskasse.'}],
  ['Nachverhandeln',()=>{if(R()<.5){o.amt=niceRound(o.amt*1.15);invAccept(o);return 'Gut gepokert: '+o.n+' legt 15 % drauf und zahlt '+fmtM(o.amt)+'.'}G.invNo=G.y;return o.n+' ist verärgert und zieht das Angebot zurück.'}],
  ['Ablehnen',()=>{G.invNo=G.y;return 'Der Verein bleibt unabhängig. Die Fans feiern dich dafür.'}]]}}
];
function teamMo(d){UC().sq.forEach(id=>{const p=P(id);p.mo=clamp(p.mo+d,0,100)})}
function teamFit(d){UC().sq.forEach(id=>{const p=P(id);p.fi=clamp(p.fi+d,0,100)})}
const EV_HEAL=EVENTS.findIndex(f=>String(f).includes('Wunderheiler'));const EV_INV=EVENTS.length-1;
function makeEvent(){const cl=UC();const ps=cl.sq.map(P).filter(p=>p.inj<=0);if(!ps.length)return null;const last=G.evLast||[];const inj=cl.sq.map(P).some(p=>p.inj>0);
 const w=EVENTS.map((f,i)=>last.includes(i)?0:i===EV_HEAL?(inj&&G.evHeal!==G.y?.15:0):i===EV_INV?(invCur()||ownBoss()||G.mp||G.invAsk===G.y||G.y-(G.invNo||-9)<2?0:.4):1);
 const tot=w.reduce((a,b)=>a+b,0);if(!tot)return null;let x=R()*tot,i=0;for(;i<w.length;i++){x-=w[i];if(x<=0)break}i=Math.min(i,EVENTS.length-1);
 G.evLast=[i,...last].slice(0,8);if(i===EV_HEAL)G.evHeal=G.y;const ev={i,pid:pick(ps).id};if(i===EV_INV){G.invAsk=G.y;ev.inv=invMake()}return ev}
function evalEvent(ev){const c={p:P(ev.pid),m:niceRound(Math.max(5000,Math.pow(1.15,UC().ts-50)*8000)),ev};return EVENTS[ev.i](c)}

// ---- Neues Spiel ----
function newGame(name,cid){
 newWorld();G.y0=G.y;G.mgr=name||'Manager';G.uc=cid;initClubState();ntInit();G.conf=60;G.fan=60;G.mrep=30;mcNew(3);G.yl=1;G.tp=TR_PRESET.std[1].map(d=>d.slice());G.trainInt=1;G.loan=0;
 G.loanMax=niceRound(Math.max(5e5,Math.pow(1.18,UC().ts-50)*3e5));
 startSeason();calInit();G.startD=G.cal.dates[0];
 news('Willkommen, '+G.mgr+'! Du bist neuer Trainer und Manager bei '+UC().name+'.','board');
}
// ---- Vereinszustand (bei Spielstart und Vereinswechsel) ----
const FACA={
 tc:{n:'Trainingscampus',items:{
  pitch:{n:'Trainingsplätze',max:10,b:250000,sz:6,d:'Mehr Trainingsfortschritt für alle Profis.',lv:['Rasenplatz','Kunstrasenplatz','Kleinfeldplätze','Torwart-Trainingsplatz','Hybridrasen mit Rasenheizung','Flutlicht auf allen Plätzen','Spezialfeld für Standards','Sprint- und Koordinationsbahn','Vollüberdachter Platz','Hightech-Campus mit Sensorik']},
  gym:{n:'Fitnessstudio',max:10,b:150000,sz:2,d:'Weniger Fitnessverlust und weniger Verletzungen.'},
  regen:{n:'Regenerationsstation',max:10,b:150000,sz:2,d:'Schnellere Erholung, Verletzte werden schneller fit.'},
  hall:{n:'Fußballhalle',max:10,b:400000,sz:5,d:'Trainieren bei jedem Wetter – besonders wertvoll in der Wintervorbereitung.'}}},
 med:{n:'Medizinzentrum',items:{
  smed:{n:'Sportmedizin',max:10,b:220000,sz:2,d:'Weniger Verletzungen durch bessere Vorsorge.'},
  reha:{n:'Reha-Becken',max:10,b:180000,sz:2,d:'Verletzte kehren schneller zurück.'},
  kryo:{n:'Kryokammer',max:10,b:160000,sz:1,d:'Schnellere Regeneration der Fitness.'},
  diag:{n:'Leistungsdiagnostik',max:10,b:200000,sz:1,d:'Gezielteres Training und weniger Überlastungen.'}}},
 ana:{n:'Analysezentrum',items:{
  video:{n:'Videoanalyse',max:10,b:180000,sz:1,d:'Bessere Spielvorbereitung: bis zu +3 % Teamstärke.'},
  data:{n:'Datenabteilung',max:10,b:160000,sz:1,d:'Genauere und schnellere Scoutingberichte.'}}},
 home:{n:'Unterkünfte',items:{
  lodge:{n:'Spielerunterkünfte',max:10,b:200000,sz:3,d:'Die Spieler fühlen sich wohl: höhere Moral.'},
  hotel:{n:'Mannschaftshotel',max:10,b:350000,sz:4,d:'Ruhige Spielvorbereitung: bessere Moral und Erholung.'}}},
 office:{n:'Geschäftsstelle',items:{office:{n:'Geschäftsstelle',max:10,b:300000,sz:2,d:'Mehr Platz für die Verwaltung: bessere Sponsorenangebote und mehr Verhandlungsgeduld. Ab Stufe 6 eine zusätzliche Baustelle gleichzeitig.'}}},
 media:{n:'Medienzentrum',items:{
  media:{n:'Medien- und Vermarktungszentrum',max:10,b:250000,sz:2,d:'Bessere Sponsorenangebote.'},
  tv:{n:'Vereins-TV',max:10,b:300000,sz:2,d:'Eigener Sender: wöchentliche Einnahmen aus Abos und Werbung.'}}},
 fan:{n:'Fanbereich',items:{
  heim:{n:'Vereinsheim',max:10,b:150000,sz:2,d:'Gastronomie: wöchentliche Einnahmen.'},
  zone:{n:'Fanzone',max:10,b:200000,sz:3,d:'Zufriedenere Fans und mehr Zuschauer.'},
  park:{n:'Parkhaus',max:10,b:300000,sz:5,d:'Mehr Zuschauer und Parkgebühren.'}}},
 shop:{n:'Fanshop',items:{shop:{n:'Verkaufsfläche',max:10,b:200000,sz:2,d:'Je größer der Fanshop, desto mehr Artikel und desto mehr Kundschaft.'}}},
 yc:{n:'Jugendcampus',items:{
  int:{n:'Internat',max:10,b:300000,sz:3,d:'Mehr Talente pro Jahrgang und höheres Talent.'},
  pitch:{n:'Trainingsplätze',max:10,b:150000,sz:4,d:'Schnellere Entwicklung der Nachwuchsspieler.',lv:['Rasenplatz','Kunstrasenplatz','Kleinfeldplätze','Torwart-Trainingsplatz','Hybridrasen mit Rasenheizung','Flutlicht auf allen Plätzen','Spezialfeld für Standards','Sprint- und Koordinationsbahn','Vollüberdachter Platz','Hightech-Campus mit Sensorik']},
  gym:{n:'Fitnessstudio',max:10,b:100000,sz:1,d:'Schnellere Entwicklung der Nachwuchsspieler.'},
  leis:{n:'Freizeitstation',max:10,b:80000,sz:1,d:'Zufriedene Talente entwickeln sich besser.'},
  class:{n:'Lehrsäle',max:10,b:120000,sz:1,d:'Taktikschulung: neue Jahrgänge bringen mehr Talent mit.'},
  hall:{n:'Fußballhalle',max:10,b:250000,sz:3,d:'Training bei jedem Wetter für die Jugend.'},
  school:{n:'Partnerschule',max:10,b:150000,sz:2,d:'Schule und Fußball unter einem Dach: höheres Talent der Jahrgänge.'},
  gk:{n:'Torwartschule',max:10,b:120000,sz:2,d:'Schnellere Entwicklung des Nachwuchses, besonders der Torhüter.'},
  elite:{n:'Leistungszentrum Elite',max:10,b:400000,sz:3,d:'Mehr und bessere Talente pro Jahrgang.'}}},
 eco:{n:'Nachhaltigkeit',items:{
  solar:{n:'Solardach',max:10,b:200000,sz:0,d:'Senkt den Unterhalt aller Gebäude (bis zu 30 %).'},
  water:{n:'Regenwassernutzung',max:10,b:120000,sz:1,d:'Senkt den Unterhalt aller Gebäude (bis zu 19 %).'}}}
};
const FAC_OLD=['tc','office','shop','yc'];
const FAC_LVN=['Basis','Solide','Gut','Modern','Hochwertig','Profi','Spitze','Elite','Weltklasse','Legendär'];
const ARTICLES=[['trikot','Heimtrikot',25,80,1],['schal','Fanschal',5,18,1.4],['muetze','Wollmütze',4,15,1.1],['tasse','Kaffeetasse',3,12,1],['poster','Mannschaftsposter',1,6,1.5],['ball','Fanball',8,25,.7],['fahne','Vereinsfahne',6,20,.8],['wimpel','Autowimpel',1,5,1.2],['bett','Bettwäsche',15,45,.3],['zwerg','Gartenzwerg im Trikot',7,25,.4]];
const facL=(a,k)=>(G.fac&&G.fac[a]&&G.fac[a][k])||0;
function initClubState(){
 const cl=UC();G.std=null;stdInit();staffInit();if(G.fan==null)G.fan=60;const lvl=clamp(Math.round((cl.ts-50)/9),0,4);
 G.fac={};for(const a in FACA){G.fac[a]={};for(const k in FACA[a].items)G.fac[a][k]=FAC_OLD.includes(a)&&!['school','gk','elite'].includes(k)?Math.min(5,a==='office'?Math.max(0,lvl-1):lvl):0}G.facB={};G.facC=null;G.land=null;facMig();
 G.shop={pr:{},last:{}};ARTICLES.forEach(([k,,,ref])=>G.shop.pr[k]=Math.round(ref*Math.min(1.3,.7+cl.ts/200)));
 G.Y={};for(let a=14;a<=18;a++)for(let k=0;k<4;k++)mkYouth(a);
 G.sp={main:null,ban:[],offers:[],bo:[],stad:null,so:[]};sponsorSeason();
}
function wageBill(){let s=0;for(const id of UC().sq.concat(resSq())){const p=P(id);s+=p.ln?p.w*p.ln.ws:p.w}for(const id in G.P){const p=G.P[id];if(p.ln&&p.ln.f===G.uc)s+=p.w*(1-p.ln.ws)}return s}
// Wirkungen
const trainMult=()=>1+.05*facE('tc','pitch')+.03*facE('tc','gym')+.02*facE('tc','hall')+.02*facE('med','diag');
const injMult=()=>Math.max(.35,1.2-.06*facE('tc','gym')-.04*facE('tc','regen')-.03*facE('med','smed')-.02*facE('med','diag'));
const recBonus=()=>facE('tc','regen')*1.5+facE('tc','gym')*.5+facE('med','kryo')*1.2+facE('home','hotel')*.3;
const youthGrowth=()=>1+.05*(facE('yc','pitch')+facE('yc','gym'))+.04*facE('yc','hall')+.03*facE('yc','leis')+.02*facE('yc','gk');
const youthIntake=()=>2+Math.floor((Math.min(5,facE('yc','int'))+Math.min(5,facE('yc','class')))/2)+Math.floor(facE('yc','elite')/3)+((G.yl||0)>=2?1:0)+(stf('nlz')>=.7?1:0);
const youthTalent=()=>facE('yc','int')*2+facE('yc','class')*2.5+facE('yc','school')*1.5+facE('yc','elite')+stf('nlz')*5+stf('cs')*3+((G.nlzr==null?30:G.nlzr)-30)/8;

// ---- Leihgeschäfte ----
function loanOptMin(p){const o=C(p.cl);const rank=o?o.sq.map(P).sort((a,b)=>b.s-a.s).indexOf(p):20;return niceRound(pval(p)*(p.a<=21?1.35:p.a<=24?1.2:1.05)*(rank<11?1.15:1))}
function tryLoan(pid,fee,ws,opt){opt=Math.max(0,Math.round(opt||0));
 const p=P(pid),cl=UC();
 if(p.cl<0)return{ok:0,msg:'Vereinslose Spieler kannst du direkt verpflichten.'};
 if(p.ln)return{ok:0,msg:pname(p)+' ist bereits verliehen.'};
 if(cl.sq.length>=32)return{ok:0,msg:'Dein Kader ist voll (max. 32 Spieler).'};
 if(cl.money<fee)return{ok:0,msg:'Dafür reicht dein Kontostand nicht.'};
 if(fee>trbLeft())return{ok:0,msg:'Die Leihgebühr übersteigt das freie Transferbudget ('+fmtM(trbLeft())+').'};
 const owner=C(p.cl);const rank=owner.sq.map(P).sort((a,b)=>b.s-a.s).indexOf(p);
 if(opt){const om=loanOptMin(p);if(opt<om*(.95+R()*.1))return{ok:0,msg:owner.name+': „Mit Kaufoption gerne – aber nicht unter '+fmtM(om)+'.“'}}
 if(rank<11&&p.a>22&&!opt)return{ok:0,msg:owner.name+': „'+pname(p)+' ist Stammspieler – den verleihen wir nicht. Höchstens mit einer Kaufoption.“'};
 const pcB=pcOf(p.cl)==='big';const min=pcB?0:niceRound(Math.max(10000,pval(p)*(rank<11?.12:.05)));
 if(fee<min*(.9+R()*.2))return{ok:0,msg:owner.name+' verlangt mindestens '+fmtM(min)+' Leihgebühr.'};
 if(ws<(pcB?.3:.5)&&R()<.7)return{ok:0,msg:owner.name+' möchte, dass ihr mindestens '+(pcB?'30 %':'die Hälfte')+' des Gehalts übernehmt.'};
 if(p.s>cl.ts+12)return{ok:0,msg:pname(p)+' sieht bei euch keine sportliche Perspektive.'};
 if(!windowOpen()){pendAdd({t:'loan',pid,from:p.cl,fee,ws,opt});news('Vereinbart: '+pname(p)+' kommt '+nextWindowLbl()+' als Leihspieler von '+owner.name+'.','transfer');return{ok:1,msg:'Einigung! '+pname(p)+' kommt '+nextWindowLbl()+' als Leihspieler. Die Leihgebühr wird erst dann fällig.'}}
 book('Leihgebühren',-fee);owner.money+=fee;const from=p.cl;moveP(p,G.uc,{t:'loan',fee});p.ln={f:from,ws,y:G.y};if(opt)p.ln.opt=opt;p.mo=75;
 news('Leihe: '+pname(p)+' kommt bis Saisonende von '+owner.name+(opt?' – mit Kaufoption über '+fmtM(opt):'')+'.','transfer');
 return{ok:1,msg:pname(p)+' ist bis Saisonende ausgeliehen. Ihr zahlt '+Math.round(ws*100)+' % seines Gehalts.'+(opt?' Die Kaufoption über '+fmtM(opt)+' kannst du bis Saisonende im Spielerfenster ziehen.':'')};
}
function loanOut(o){const p=P(o.pid);moveP(p,o.cid,{t:'loan',fee:o.fee});p.ln={f:G.uc,ws:o.ws,y:G.y,g0:[p.st[0],p.st[1],p.st[2],p.st[5],p.st[6]]};p.lo=0;C(o.cid).money-=o.fee;book('Leihgebühren',o.fee);news(pname(p)+' wird bis Saisonende an '+C(o.cid).name+' verliehen.','transfer')}
function loanOptP(p){return p&&p.ln&&p.ln.opt&&p.cl===G.uc&&p.ln.f!==G.uc}
function loanOptDo(p){const o=p.ln,owner=C(o.f);if(UC().money<o.opt){delete o.ex;news('Geplatzt: Für die Kaufoption von '+pname(p)+' fehlt das Geld.','transfer');return false}
 book('Transfers',-o.opt);owner.money+=o.opt;thAdd(p,o.f,G.uc,{t:'buy',fee:o.opt});const amt=o.opt;delete p.ln;news('Kaufoption gezogen: '+pname(p)+' gehört jetzt fest uns ('+fmtM(amt)+' an '+owner.name+'). Sein Vertrag läuft bis '+p.c+'.','transfer');return true}
function loanOptBuy(pid){const p=P(pid);if(!loanOptP(p))return{ok:0,msg:'Keine Kaufoption vorhanden.'};const o=p.ln;if(o.ex)return{ok:0,msg:'Die Kaufoption ist schon gezogen.'};
 if(UC().money<o.opt)return{ok:0,msg:'Dafür reicht dein Kontostand nicht.'};if(o.opt>trbLeft())return{ok:0,msg:'Die Kaufoption übersteigt das freie Transferbudget ('+fmtM(trbLeft())+'). Bitte den Vorstand um mehr Geld.'};
 if(windowOpen()){loanOptDo(p);return{ok:1,msg:pname(p)+' gehört jetzt fest zu deinem Verein.'}}
 o.ex=1;news('Kaufoption gezogen: '+pname(p)+' wird '+nextWindowLbl()+' fest übernommen.','transfer');return{ok:1,msg:'Kaufoption gezogen. Der Transfer wird '+nextWindowLbl()+' fällig; bis dahin bleibt er Leihspieler.'}}
function loanOptWeek(){const left=G.sched.length-G.step;for(const id of UC().sq){const p=P(id);if(!loanOptP(p))continue;const o=p.ln;
  if(o.ex&&windowOpen()){loanOptDo(p);continue}
  if(!o.ex&&!o.rem&&left<=4){o.rem=1;news('Erinnerung: Die Kaufoption für '+pname(p)+' ('+fmtM(o.opt)+') verfällt am Saisonende.','transfer')}}}
function returnLoans(){for(const id in G.P){const q=G.P[id];if(q.ln&&q.ln.ex&&q.cl===G.uc&&q.ln.f!==G.uc)loanOptDo(q)}for(const id in G.P){const p=G.P[id];if(!p.ln)continue;const f=p.ln.f;delete p.ln;if(C(f)){moveP(p,f,{t:'loanret'});if(f===G.uc)news(pname(p)+' kehrt von der Leihe zurück.','transfer')}}}

// ---- Vereinsgelände: Bau ----
const facScale=()=>clamp(UL().tv/10,.3,6);
function facCost(a,k){return niceRound(FACA[a].items[k].b*Math.pow(1.75,facL(a,k))*facScale())}
function facWeeks(a,k){const l=facL(a,k);return Math.max(3,Math.round((l<5?4+2*(l+1):14+5*(l-4))*(stf('bau')>=.4?.9:1)))}
// Migration und Grundwerte
function facMig(){if(!G.fac)return;for(const a in FACA){if(!G.fac[a])G.fac[a]={};for(const k in FACA[a].items)if(G.fac[a][k]==null)G.fac[a][k]=0}
 if(!G.facB)G.facB={};if(!G.facC){G.facC={};for(const a in FACA){G.facC[a]={};for(const k in FACA[a].items)G.facC[a][k]=100}}for(const a in FACA){if(!G.facC[a])G.facC[a]={};for(const k in FACA[a].items)if(G.facC[a][k]==null)G.facC[a][k]=100}
 if(G.land==null)G.land=facUsed()+30;if(!G.landO)G.landO={y:-1,l:[]};if(!G.landP)G.landP=[];if(!G.facNo)G.facNo={}}
// Wirkung: bis Stufe 5 voll, danach halb; schlechter Zustand mindert die Wirkung
function facCondM(a,k){const c=G.facC&&G.facC[a]&&G.facC[a][k]!=null?G.facC[a][k]:100;return c>=70?1:.7+.3*c/70}
function facE(a,k){const l=facL(a,k);if(!l)return 0;return (l<=5?l:5+(l-5)*.5)*facCondM(a,k)}
const facLvName=(a,k,l)=>{const o=FACA[a].items[k];return l<=0?'nicht gebaut':(o.lv&&o.lv[l-1])||FAC_LVN[l-1]};
// Fläche
function facUsed(){let u=0;for(const a in FACA)for(const k in FACA[a].items)u+=facL(a,k)*(FACA[a].items[k].sz||0);for(const a in G.facB||{}){const b=G.facB[a];if(b)u+=FACA[a].items[b.k].sz||0}return u}
const facFree=()=>(G.land||0)-facUsed();
// Baukapazität
const facSlots=()=>1+(stf('bau')>=.4?1:0)+(facL('office','office')>=6?1:0);
const facActive=()=>Object.values(G.facB||{}).filter(Boolean).length;
// Unterhalt pro Jahr
function facUpkeep(){const sc=facScale();let up=0;for(const a in FACA)for(const k in FACA[a].items){const l=facL(a,k);if(l)up+=FACA[a].items[k].b*.13*Math.pow(l,1.25)*sc}
 return Math.round(up*Math.max(.55,1-.04*facE('eco','solar')-.025*facE('eco','water')))}
function facRenoCost(a,k){const l=facL(a,k);if(!l)return 0;const c=G.facC[a][k];return niceRound(FACA[a].items[k].b*Math.pow(1.75,l-1)*facScale()*.25*(100-c)/100)}
function facReno(a,k){facMig();const c=facRenoCost(a,k);if(!c)return 'Nichts zu renovieren.';if(UC().money<c)return 'Dafür fehlt das Geld.';book('Renovierung Gelände',-c);G.facC[a][k]=100;return ''}
// Grundstücke
function landSeason(){facMig();const sc=facScale();const n=ri(1,3);G.landO={y:G.y,l:[]};for(let i=0;i<n;i++){const sz=ri(10,40);G.landO.l.push({id:i+1,sz,pr:niceRound(sz*45000*sc*(.8+R()*.5)),w:ri(6,14)})}}
function landBuy(id){facMig();if(G.landO.y!==G.y)landSeason();const o=G.landO.l.find(x=>x.id===id);if(!o)return 'Dieses Grundstück ist nicht mehr zu haben.';if(UC().money<o.pr)return 'Dafür fehlt das Geld.';
 book('Grundstückskauf',-o.pr);G.landO.l=G.landO.l.filter(x=>x!==o);G.landP.push({sz:o.sz,w:o.w});news('Grundstück gekauft: '+o.sz+' Flächeneinheiten für '+fmtM(o.pr)+'. Die Baugenehmigung dauert '+o.w+' Wochen.','stadium');return ''}
// Vorstand
function facNeedsBoard(c){return !ownBoss()&&!G.mp&&c>Math.max(1.5e6,revEst()*.12)}
function startBuild(a,k){facMig();if(G.facB[a])return 'Im Bereich '+FACA[a].n+' wird bereits gebaut.';if(facL(a,k)>=FACA[a].items[k].max)return 'Die höchste Ausbaustufe ist erreicht.';
 if(facActive()>=facSlots())return (facActive()===1?'Es läuft bereits eine Baustelle':'Es laufen bereits '+facActive()+' Baustellen')+' – mehr schafft ihr gerade nicht gleichzeitig. Ein Bauleiter oder eine Geschäftsstelle ab Stufe 6 bringt eine weitere.';
 const sz=FACA[a].items[k].sz||0;if(sz>facFree())return 'Zu wenig Fläche: gebraucht '+sz+', frei '+facFree()+'. Kaufe ein Grundstück dazu.';
 const c=facCost(a,k);if(UC().money<c)return 'Dafür fehlt das Geld.';const key=a+':'+k;
 if(facNeedsBoard(c)){if(G.facNo[key]&&G.facNo[key]>nowDay())return 'Der Vorstand hat dieses Projekt abgelehnt. Frühestens ab '+new Date(G.facNo[key]).toLocaleDateString('de-DE')+' kannst du erneut fragen.';
  const ch=clamp(.35+(G.conf-50)/60+(UC().money>c*4?.25:0),.1,.95);if(R()>ch){G.facNo[key]=nowDay()+8*7*864e5;return 'Der Vorstand lehnt das Projekt ('+fmtM(c)+') ab – zu teuer im Moment. In 8 Wochen kannst du es erneut vorlegen.'}}
 book('Vereinsgelände',-c);{const w=facWeeks(a,k);G.facB[a]={k,w,w0:w}};return ''}
function facilityWeek(){facMig();const sc=facScale();const ns=52;const up=facUpkeep();if(up)book('Unterhalt Gelände',-Math.round(up/ns));
 const tv=facE('media','tv'),hm=facE('fan','heim'),pk=facE('fan','park');if(tv)book('Vereins-TV',Math.round(FACA.media.items.tv.b*.012*tv*sc));if(hm)book('Vereinsheim',Math.round(FACA.fan.items.heim.b*.012*hm*sc));if(pk)book('Parkhaus',Math.round(FACA.fan.items.park.b*.006*pk*sc));
 const fz=facE('fan','zone');if(fz)G.fan=clamp(G.fan+.02*fz,0,100);
 // Abnutzung
 for(const a in FACA)for(const k in FACA[a].items){const l=facL(a,k);if(!l)continue;let c=G.facC[a][k]-.25;if(c<=0&&l>0){G.fac[a][k]--;c=60;news(FACA[a].items[k].n+' ('+FACA[a].n+') ist so heruntergekommen, dass eine Ausbaustufe verloren ging. Renoviere rechtzeitig!','stadium')}
  else if(c<40&&G.facC[a][k]>=40)news(FACA[a].items[k].n+' ('+FACA[a].n+') ist in schlechtem Zustand – eine Renovierung wäre fällig.','stadium');G.facC[a][k]=c}
 // Baugenehmigungen
 for(const p of G.landP){p.w--;if(p.w<=0){G.land+=p.sz;news('Baugenehmigung erteilt: '+p.sz+' Flächeneinheiten zusätzlich für das Vereinsgelände.','stadium')}}G.landP=G.landP.filter(p=>p.w>0);
 for(const a in G.facB){const b=G.facB[a];if(!b)continue;b.w--;if(b.w<=0){G.fac[a][b.k]++;G.facC[a][b.k]=100;news(FACA[a].items[b.k].n+' ('+FACA[a].n+') auf Stufe '+G.fac[a][b.k]+' ausgebaut!','stadium');delete G.facB[a]}}}

// ---- Fanshop ----
const shopArticles=()=>ARTICLES.slice(0,Math.min(ARTICLES.length,2*Math.max(1,facL('shop','shop'))));
function shopUnits(art,price,home){const cl=UC();const[k,,cost,ref,w]=art;const lvl=Math.max(1,facL('shop','shop'));
 const d=cl.fb/150*w*(1+.1*stf('mkt'))*(.5+G.fan/100)*(.5+.25*lvl)*(home?1.6:1)*Math.pow(ref/Math.max(1,price),1.6);return Math.max(0,Math.round(d*(.85+R()*.3)))}
function shopWeek(home){let rev=0,cost=0;G.shop.last={};const vsf=vbShopF();for(const a of shopArticles()){const[k,,c0]=a;const c=c0*vsf;const pr=G.shop.pr[k]||a[3];const u=shopUnits(a,pr,home);rev+=u*pr;cost+=u*c;G.shop.last[k]=[u,u*(pr-c)]}
 if(rev)book('Fanshop',Math.round(rev-cost));G.shop.lastRev=rev;G.shop.lastProfit=rev-cost}

// ---- Nachwuchs (U14 bis U19) ----
const AGEGRP=a=>a<=14?'U14':a===15?'U15':a===16?'U16':a===17?'U17':'U19';
function mkYouth(age){
 const cl=UC(),L=UL();const nat=rndNat(cl.c);const pool=NPS[NATPOOL[nat]||'ENG'];
 const pt=clamp(Math.round(50+youthTalent()+(G.yl||0)*2+gauss()*9+R()*10),40,97);
 const s=clamp(Math.round(16+facE('yc','int')+(L.b-55)*.35+(age-14)*6+gauss()*4),8,pt-5);
 const p={id:NEXTP++,f:pick(pool[0]),l:pick(pool[1]),n:nat,p:pick(POS),a:age,s,pt,fo:0,fi:100,mo:70,c:0,w:0,cl:-1,inj:0,sus:0,tl:0,st:[0,0,0,0,0,0,0],ct:[0,0],y:1};
 G.Y[p.id]=p;return p;
}
function youthWeek(){const gm=youthGrowth()*(1+.3*stf('jt')+.15*stf('nlz'));for(const id in G.Y){const p=G.Y[id];const cap=p.pt-Math.max(0,19-p.a)*4;if(p.s<cap)p.s=Math.min(cap,p.s+(p.pt-p.s)*.006*gm*(1+(G.yl||0)*.1)*(.6+R()*.8))}}
function youthSeason(){
 if(G.nlzr!=null)G.nlzr=Math.round((30+(G.nlzr-30)*.85)*10)/10;
 const gone=[];for(const id in G.Y){const p=G.Y[id];p.a++;p.s=Math.round(p.s*10)/10;if(p.a>=19){gone.push(pname(p));delete G.Y[id]}}
 if(gone.length)news('Zu alt für die Jugend, nicht übernommen: '+gone.join(', '),'youth');
 const k=youthIntake();const nw=[];for(let i=0;i<k;i++)nw.push(mkYouth(14));
 const best=nw.sort((a,b)=>b.pt-a.pt)[0];
 news('Neuer U14-Jahrgang: '+k+' Talente. Bester Neuzugang: '+pname(best)+' ('+best.p+', '+stars(best).toLocaleString('de-DE')+' Sterne).','youth');
}
function promoteYouth(id){const p=G.Y[id];if(!p)return 'Spieler nicht gefunden.';if(p.a<16)return 'Erst ab 16 Jahren darf ein Spieler in die Kampfmannschaft.';if(UC().sq.length>=32)return 'Der Kader ist voll (max. 32).';
 delete G.Y[id];delete p.y;p.cl=-1;p.c=G.y+3;p.w=Math.max(12000,niceRound(wageFor(p)*.6));p.mo=85;G.P[id]=p;moveP(p,G.uc,{t:'youth'});news(pname(p)+' wird aus der Jugend in die Kampfmannschaft geholt.','youth');return ''}
function releaseYouth(id){delete G.Y[id]}
// ================= Trainernamen der KI-Vereine =================
function coachName(c){if(!c)return '–';if(c.id===G.uc&&!G.jl)return G.mgr||'Du';if(G.nem&&G.nem.cid===c.id)return G.nem.n;if(!c.cn){const pool=NPS[NATPOOL[c.c]||'ENG']||NPS.ENG;c.cn=pick(pool[0])+' '+pick(pool[1])}return c.cn}

// ================= Erzrivale =================
const NEM_TAUNT=['„Die spielen Fußball wie vor 30 Jahren.“','„Gegen so eine Truppe würde ich nicht einmal meine Stammelf aufstellen.“','„Ich habe gehört, deren Trainer schaut sich die Spiele nur im Liveticker an.“','„Kein Wunder, dass es da nicht läuft.“','„Wer so verteidigt, muss sich nicht wundern.“','„Ich kenne meinen Kollegen. Der kann Krise.“'];
const NEM_LOSS=['„Ein glücklicher Sieg. Nächstes Mal sieht das anders aus.“','„Der Schiedsrichter hat heute für die gepfiffen.“','„Wir waren die bessere Mannschaft – nur das Ergebnis stimmt nicht.“'];
const NEM_WIN=['„Das war eine Lehrstunde.“','„Ich habe ihm vor dem Spiel gesagt, wie es ausgeht.“','„So sieht moderner Fußball aus.“'];
function nemInit(){if(G.nem||G.jl||G.mp)return;const me=UC();const L=UL();const cs=L.ids.filter(id=>id!==G.uc).map(C).sort((a,b)=>Math.abs(a.ts-me.ts)-Math.abs(b.ts-me.ts)).slice(0,4);if(!cs.length)return;const c=pick(cs);
 const pool=NPS[NATPOOL[c.c]||'ENG']||NPS.ENG;G.nem={n:pick(pool[0])+' '+pick(pool[1]),cid:c.id,y0:G.y,w:0,d:0,l:0,last:-9};c.cn=G.nem.n;
 news('Ein neuer Rivale: '+G.nem.n+', Trainer von '+c.name+', über dich in der Presse: '+pick(NEM_TAUNT),'board')}
function nemAfter(st,opp,gf,ga,won){const N=G.nem;if(!N||G.jl||G.mp)return '';if(!(st.k==='L'||st.k==='P'||st.k==='E'))return '';
 if(opp===N.cid){if(gf>ga)N.w++;else if(gf<ga)N.l++;else N.d++;const q=gf>ga?pick(NEM_LOSS):gf<ga?pick(NEM_WIN):'„Ein Punkt, mit dem er leben muss.“';news('Duell der Erzrivalen gegen '+N.n+' ('+C(opp).name+'): '+gf+':'+ga+'. '+N.n+': '+q+' Bilanz: '+N.w+' Siege, '+N.d+' Remis, '+N.l+' Niederlagen.','board');
  if(gf>ga){teamMo(3);G.fan=clamp(G.fan+2,0,100)}return 'Erzrivale '+N.n+': '+q}
 if(gf<ga&&R()<.3&&G.step-N.last>3){N.last=G.step;news(N.n+' ('+C(N.cid).name+') stichelt nach deiner Niederlage: '+pick(NEM_TAUNT),'board')}return ''}
function nemWeek(){const N=G.nem;if(!N||G.jl||G.mp)return;const c=C(N.cid);if(!c)return;
 // Abwerbeversuch im Transferfenster
 if(windowOpen()&&R()<.07){const ps=UC().sq.map(P).filter(p=>p&&!p.ln&&!p.pend&&p.a<=30).sort((a,b)=>b.s-a.s).slice(0,6);const p=ps.length?pick(ps):null;
  if(p&&!G.offers.some(o=>o.pid===p.id&&o.cid===c.id)){const fee=niceRound(askPrice0(p)*(1.05+R()*.25));if(c.money>fee*.6){G.offers.push({pid:p.id,cid:c.id,fee,y:G.y,w:G.step,max:niceRound(fee*1.15),nem:1});news('Abwerbeversuch! Dein Erzrivale '+N.n+' ('+c.name+') bietet '+fmtM(fee)+' für '+pname(p)+'. Gerüchten zufolge hat er dem Spieler schon ein Gehalt versprochen.','offer');p.mo=clamp(p.mo-4,0,100)}}}}
function nemSeason(){const N=G.nem;if(!N||G.jl||G.mp)return;const c=C(N.cid);
 // gelegentlich Vereinswechsel – er bleibt dir auf den Fersen
 if(R()<.25||!c){const me=UC();const cand=G.C.filter(x=>x.lg!=null&&!x.guest&&!x.nat&&x.id!==G.uc&&x.id!==N.cid&&!HU(x.id)&&x.ts>=(c?c.ts:me.ts)-2&&Math.abs(x.ts-me.ts)<14);const t=cand.length?pick(cand.filter(x=>x.lg===me.lg).length&&R()<.6?cand.filter(x=>x.lg===me.lg):cand):null;
  if(t){if(c)c.cn=null;N.cid=t.id;t.cn=N.n;news('Dein Erzrivale '+N.n+' übernimmt '+t.name+(t.lg===me.lg?' – ihr trefft euch also wieder in der Liga.':'.'),'board')}}}

// ================= Auszeichnungen =================
const POTM_MIN=2;
function potmWeek(){if(G.jl||G.mp)return;let m;try{m=new Date(nowDay()).getMonth()}catch(e){return}const L=UL();if(!L||!L.ids)return;
 if(!G.potm||G.potm.lg!==L.id){G.potm={m,lg:L.id,s:potmSnap(L)};return}if(G.potm.m===m)return;
 const prev=G.potm;const best=[];for(const cid of L.ids){for(const id of C(cid).sq){const p=P(id);if(!p)continue;const o=prev.s[id]||[0,0,0,0,0];const ap=p.st[0]-o[0];if(ap<POTM_MIN)continue;const g=p.st[1]-o[1],a=p.st[2]-o[2],gc=p.st[6]-o[4],gs=p.st[5]-o[3];const avg=gc>0?gs/gc:3.5;
  const sc=g*3+a*2+(3.5-avg)*4+ap*.3+(p.p==='TW'||p.p==='IV'?1:0);best.push([sc,p,g,a,avg,ap])}}
 G.potm={m,lg:L.id,s:potmSnap(L)};if(!best.length)return;best.sort((x,y)=>y[0]-x[0]);const[,p,g,a,avg,ap]=best[0];const mn=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][prev.m];
 const mine=p.cl===G.uc;(G.awm=G.awm||[]).unshift({y:G.y,m:prev.m,pid:p.id,n:pname(p),cid:p.cl,club:C(p.cl).name,g,a,avg:Math.round(avg*10)/10});if(G.awm.length>60)G.awm.length=60;
 if(mine){p.mo=clamp(p.mo+8,0,100);G.fan=clamp(G.fan+1,0,100)}
 news((mine?'🏅 ':'')+'Spieler des Monats '+mn+' ('+lgName0(L)+'): '+pname(p)+' ('+C(p.cl).name+') – '+ap+' Spiele, '+g+' Tore, '+a+' Vorlagen, Note Ø '+(Math.round(avg*10)/10).toLocaleString('de-DE')+'.','cup')}
function potmSnap(L){const s={};for(const cid of L.ids)for(const id of C(cid).sq){const p=P(id);if(p)s[id]=[p.st[0],p.st[1],p.st[2],p.st[5],p.st[6]]}return s}
const lgName0=L=>COUNTRIES[L.ci].n+' '+L.n;
function lgStrength(L){return L.tv||1}
function awardsSeason(champs,euw){const aw={y:G.y,coach:{},list:[]};const top=G.L.filter(L=>L.t===1&&L.ids&&L.ids.length);
 const tvs=top.map(lgStrength).sort((a,b)=>b-a);const t5=tvs[Math.min(4,tvs.length-1)]||0,t12=tvs[Math.min(11,tvs.length-1)]||0;const lf=L=>lgStrength(L)>=t5?2:lgStrength(L)>=t12?1.5:1;
 const euWin=id=>(euw.cl===id?10:0)+(euw.el===id?6:0)+(euw.ecl===id?4:0);
 // Trainer der Saison je Land (oberste Liga)
 const cscore={};
 for(const L of top){const tb=table(L);const er=L.ids.slice().sort((a,b)=>C(b).ts-C(a).ts);let best=null;
  tb.forEach((id,i)=>{const over=er.indexOf(id)-i;const s=over*1.2+(i===0?6:0)+euWin(id)*.8+(id===G.uc&&!G.jl&&G.cup&&G.cup.win===G.uc?2:0);cscore[id]=(cscore[id]||0)+s*(lf(L)/1.5)+euWin(id);if(!best||s>best[0])best=[s,id]});
  if(best){const c=C(best[1]);aw.coach[L.ci]={n:coachName(c),cid:c.id,lg:L.id,me:c.id===G.uc&&!G.jl}}}
 const cb=(f)=>{let b=null;for(const id in cscore){const s=f(+id);if(!b||s>b[0])b=[s,+id]}return b?b[1]:null};
 const ec=cb(id=>euWin(id)*2+cscore[id]*.5),wc=cb(id=>cscore[id]+euWin(id));
 // Spieler
 const ps=[];for(const L of top){const tb=table(L);for(const cid of L.ids){const c=C(cid);const rank=tb.indexOf(cid);for(const id of c.sq){const p=P(id);if(!p||p.st[0]<8)continue;const avg=p.st[6]?p.st[5]/p.st[6]:3.5;
   const team=(rank===0?6:rank<4?2:0)+euWin(cid);ps.push({p,cid,L,g:p.st[1],a:p.st[2],ap:p.st[0],avg,shoe:p.st[1]*lf(L),eu:(p.st[1]*1.5+p.st[2])*.6+(3.5-avg)*6+euWin(cid)*2.5+p.s*.25,wf:(p.st[1]*2+p.st[2]*1.4)*lf(L)/1.5+(3.5-avg)*8+team*1.6+p.s*.35})}}}
 const by=k=>ps.slice().sort((x,y)=>y[k]-x[k])[0];const gs=by('shoe'),ep=by('eu'),wf=by('wf');
 const pl=x=>x?{pid:x.p.id,n:pname(x.p),cid:x.cid,club:C(x.cid).name,g:x.g,a:x.a,avg:Math.round(x.avg*10)/10,me:x.cid===G.uc}:null;
 aw.shoe=gs?{...pl(gs),pts:Math.round(gs.shoe*10)/10}:null;aw.eup=pl(ep);aw.wfp=pl(wf);
 aw.euc=ec!=null?{n:coachName(C(ec)),cid:ec,me:ec===G.uc&&!G.jl}:null;aw.wfc=wc!=null?{n:coachName(C(wc)),cid:wc,me:wc===G.uc&&!G.jl}:null;
 // Belohnungen
 const mineP=[aw.shoe,aw.eup,aw.wfp].filter(x=>x&&x.me);mineP.forEach(x=>{const p=P(x.pid);if(p){p.mo=clamp(p.mo+10,0,100)}G.fan=clamp(G.fan+3,0,100)});
 const myC=Object.values(aw.coach).some(x=>x.me);if(myC)G.mrep=clamp((G.mrep||30)+3,0,100);if(aw.euc&&aw.euc.me)G.mrep=clamp(G.mrep+4,0,100);if(aw.wfc&&aw.wfc.me)G.mrep=clamp(G.mrep+6,0,100);
 (G.awh=G.awh||[]).unshift(aw);if(G.awh.length>40)G.awh.length=40;
 const myLg=UL();const mc=aw.coach[myLg.ci];
 news('🏆 Auszeichnungen '+seasonLbl(G.y)+': Weltfußballer '+(aw.wfp?aw.wfp.n+' ('+aw.wfp.club+')':'–')+' · Europas Spieler '+(aw.eup?aw.eup.n:'–')+' · Goldener Schuh '+(aw.shoe?aw.shoe.n+' ('+aw.shoe.g+' Tore)':'–')+' · Welttrainer '+(aw.wfc?aw.wfc.n:'–')+' · Europas Trainer '+(aw.euc?aw.euc.n:'–')+(mc?' · Trainer der Saison '+COUNTRIES[myLg.ci].n+': '+mc.n:'')+'.','cup');
 return aw}

// ================= Investor =================
const INV_N=['Alpenländische Sportholding','Gulf Sports Capital','Nordic Football Ventures','Pacific Star Investments','Atlantic Sports Group','Rheinische Beteiligungs-AG','Iberia Capital Partners','Silver Lake Football'];
function invMake(){const me=UC();const pct=pick([10,15,20,25,30,40,49]);const v=clubVal(me);const amt=niceRound(v*pct/100*(1.1+R()*.5));const cond=pick(['div','press','star']);return{n:pick(INV_N),pct,amt,cond,tried:0}}
const INV_COND={div:'jedes Jahr '+40+' % des Gewinns anteilig als Ausschüttung',press:'ein ehrgeizigeres Saisonziel – verfehlst du es, ist der Vorstand doppelt verärgert',star:'Mitsprache bei Verkäufen: Verkaufst du einen der 3 besten Spieler, will er eine Entschädigung von 10 % der Ablöse'};
const invCur=()=>G.inv&&(G.inv.cid==null||G.inv.cid===G.uc)&&!G.jl?G.inv:null;
function invAccept(o){book('Investor',o.amt);G.inv={n:o.n,pct:o.pct,y:G.y,cond:o.cond,amt:o.amt,cid:G.uc};news(o.n+' steigt mit '+o.pct+' % bei '+UC().name+' ein und zahlt '+fmtM(o.amt)+'.','board');G.conf=clamp(G.conf+4,0,100)}
function invSeason(prof,ok){const I=invCur();if(!I)return;if(I.cond==='div'&&prof>0){const d=Math.round(prof*.4*I.pct/100);book('Ausschüttung Investor',-d);news('Ausschüttung an den Investor '+I.n+': '+fmtM(d)+'.','board')}
 if(I.cond==='press'&&!ok){G.conf=clamp(G.conf-10,0,100);news('Der Investor '+I.n+' ist über das verfehlte Saisonziel verärgert und macht Druck beim Vorstand.','board')}}
function invSale(p,fee){const I=invCur();if(!I||I.cond!=='star')return;const top=UC().sq.map(P).concat([p]).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,3);if(!top.includes(p))return;const c=niceRound(fee*.1);book('Entschädigung Investor',-c);news('Der Investor '+I.n+' erhält für den Verkauf von '+pname(p)+' eine Entschädigung von '+fmtM(c)+'.','board')}

// ================= Deadline Day =================
function ddDue(){return !G.mp&&!G.jl&&!G.ended&&G.step+1<G.sched.length&&windowOpen(G.step)&&!windowOpen(G.step+1)&&G.ddY!==G.y+':'+G.step}
function ddMake(){const me=UC();const ev=[];const mine=me.sq.map(P).filter(p=>p&&!p.ln&&!p.pend&&!(G.pend||[]).some(x=>x.pid===p.id)).sort((a,b)=>b.s-a.s);
 const buyers=G.C.filter(c=>c.lg!=null&&!c.guest&&!c.nat&&c.id!==G.uc&&!HU(c.id)&&c.money>5e5);
 const sellers=G.C.filter(c=>c.lg!=null&&!c.guest&&!c.nat&&c.id!==G.uc&&!HU(c.id)&&c.sq.length>18);
 const n=ri(10,15);let t=9*60;
 for(let i=0;i<n;i++){t+=ri(25,85);if(t>23*60+50)t=23*60+50;const r=R();
  if(r<.45&&mine.length){const p=pick(mine.slice(0,16));const fee=niceRound(askPrice0(p)*(.95+R()*.35));const bs=buyers.filter(c=>c.ts>=p.s-6&&c.money>=fee);if(!bs.length)continue;const b=pick(bs);ev.push({k:'sell',t,pid:p.id,cid:b.id,fee})}
  else{const c=pick(sellers);if(!c)continue;const ps=c.sq.map(P).filter(p=>p&&!p.ln&&p.a<=31&&p.s>=me.ts-6&&p.s<=me.ts+10);if(!ps.length)continue;const p=pick(ps);const fee=niceRound(askPrice0(p)*(.5+R()*.3));ev.push({k:'buy',t,pid:p.id,cid:c.id,fee,w:niceRound(playerDemand(p,G.uc))})}}
 // Pro Spieler nur ein Ereignis: mehrere Interessenten werden zu einem Bieterfeld zusammengefasst
 const out=[],seen={};for(const e of ev){const key=e.k+e.pid;if(e.k==='buy'){if(seen[key])continue;seen[key]=e;out.push(e);continue}
  const f=seen[key];if(f){if(!f.bids.some(b=>b.cid===e.cid))f.bids.push({cid:e.cid,fee:e.fee});continue}e.bids=[{cid:e.cid,fee:e.fee}];seen[key]=e;out.push(e)}
 for(const e of out){if(e.k!=='sell')continue;const p=P(e.pid);if(R()<(p.s>=me.ts?.55:.25)){const extra=buyers.filter(c=>c.ts>=p.s-6&&c.money>=e.fee&&!e.bids.some(b=>b.cid===c.id));for(let k=ri(1,2);k>0&&extra.length;k--){const c=extra.splice(ri(0,extra.length-1),1)[0];e.bids.push({cid:c.id,fee:niceRound(askPrice0(p)*(.95+R()*.35))})}}
  e.bids.sort((a,b)=>b.fee-a.fee);e.cid=e.bids[0].cid;e.fee=e.bids[0].fee}
 out.sort((a,b)=>a.t-b.t);return out}
function ddValid(e){const p=P(e.pid);return !!p&&(e.k==='sell'?p.cl===G.uc:p.cl===e.cid)}
// Bietergefecht (mehrere Interessenten) bzw. Nachverhandeln (ein Interessent) – einmal pro Angebot
function ddAuction(e){if(e.k!=='sell'||e.auc)return null;e.auc=1;const p=P(e.pid);const log=[];const bs=(e.bids||[{cid:e.cid,fee:e.fee}]).filter(b=>!b.out);
 bs.forEach(b=>{b.max=niceRound(Math.min(C(b.cid).money,b.fee*(1.06+R()*.36)))});
 if(bs.length===1){const b=bs[0];if(R()<.25){b.out=1;log.push(C(b.cid).name+' ist das zu viel – das Angebot ist vom Tisch.')}else{const nf=niceRound(b.fee+(b.max-b.fee)*(.45+R()*.55));log.push(C(b.cid).name+' legt nach: '+fmtM(b.fee)+' → '+fmtM(nf)+'.');b.fee=Math.max(b.fee,nf)}}
 else{bs.sort((a,b)=>b.max-a.max);const w=bs[0],sec=bs[1];const price=Math.max(w.fee,Math.min(w.max,niceRound(sec.max*1.04)));
  bs.slice(2).forEach(b=>{b.out=1;log.push(C(b.cid).name+' steigt bei '+fmtM(b.max)+' aus.')});sec.fee=Math.max(sec.fee,sec.max);const pr2=price<=sec.fee?niceRound(sec.fee*1.03+1):price;w.fee=pr2;log.push(C(sec.cid).name+' geht bis '+fmtM(sec.fee)+'.');log.push(C(w.cid).name+' überbietet mit '+fmtM(w.fee)+'.')}
 if(e.bids)e.bids.sort((a,b)=>(a.out?1:0)-(b.out?1:0)||b.fee-a.fee);const top=(e.bids||[]).find(b=>!b.out);if(top){e.cid=top.cid;e.fee=top.fee}return log}
function ddSell(e,j){const p=P(e.pid);if(!p||p.cl!==G.uc)return 'Nicht mehr möglich – der Spieler ist nicht mehr bei dir.';const b=e.bids?e.bids[j||0]:e;if(!b||b.out)return 'Dieses Angebot gilt nicht mehr.';e.cid=b.cid;e.fee=b.fee;if(C(e.cid).money<e.fee)return C(e.cid).name+' kann sich das nicht mehr leisten.';sellTo(p.id,e.cid,e.fee);news('Deadline Day: '+pname(p)+' wechselt für '+fmtM(e.fee)+' zu '+C(e.cid).name+'.','transfer');return ''}
function ddBuy(e){const p=P(e.pid);const me=UC();if(!p||p.cl!==e.cid)return 'Nicht mehr möglich.';if(me.sq.length>=32)return 'Dein Kader ist voll.';if(me.money<e.fee)return 'Dafür reicht der Kontostand nicht.';if(e.fee>trbLeft())return 'Das übersteigt dein freies Transferbudget ('+fmtM(trbLeft())+').';
 book('Transfers',-e.fee);C(e.cid).money+=e.fee;moveP(p,G.uc,{t:'buy',fee:e.fee});p.w=e.w;p.c=G.y+3;p.mo=80;p.tl=0;news('Deadline Day: '+pname(p)+' kommt für '+fmtM(e.fee)+' von '+C(e.cid).name+'.','transfer');return ''}

// ================= Beteiligungen und Übernahme (privat gekauft) =================
// G.own.h[cid]={p:Prozent,inv:investiert,div:erhaltene Ausschüttungen,m0:Kontostand zum Saisonstart,y0}
function ownInit(){if(!G.own)G.own={h:{}};return G.own}
const ownPct=cid=>(G.own&&G.own.h[cid]&&G.own.h[cid].p)||0;
const ownBoss=()=>!G.jl&&G.uc!=null&&ownPct(G.uc)>=50;
function clubVal(c){if(!c)return 0;const sq=c.sq.reduce((s,id)=>{const p=P(id);return s+(p?pval(p):0)},0);return niceRound(Math.max(5e5,sq*.25+(c.cap||5000)*120+Math.max(0,c.money)*.5+aiWB(c)*.5))}
function ownPrice(cid,to){const c=C(cid);const cur=ownPct(cid);if(to<=cur)return 0;const v=clubVal(c);return niceRound(v*(to-cur)/100*(cur<50&&to>=50?1.25:1))}
function ownBuy(cid,to){const O=ownInit();const c=C(cid);if(!c)return 'Verein nicht gefunden.';to=clamp(Math.round(+to||0),1,100);const cur=ownPct(cid);if(to<=cur)return 'Du besitzt schon '+cur+' %.';
 {const I=G.inv&&(G.inv.cid==null?G.uc:G.inv.cid)===cid?G.inv:null;if(I&&to>100-I.pct)return 'Der Investor '+I.n+' hält '+I.pct+' % – mehr als '+(100-I.pct)+' % kannst du nicht erwerben.'}const pr=ownPrice(cid,to);const V=pvEnsure();if(V.cash<pr)return 'Dafür reicht dein Privatvermögen nicht (Bargeld '+fmtM(V.cash)+', nötig '+fmtM(pr)+').';
 pvOut(pr,'Anteile '+c.name+' ('+cur+' → '+to+' %)');const h=O.h[cid]||(O.h[cid]={p:0,inv:0,div:0,m0:c.money,y0:G.y});h.p=to;h.inv+=pr;
 news(to===100?'Übernahme perfekt: Dir gehört '+c.name+' jetzt komplett ('+fmtM(pr)+').':cur<50&&to>=50?'Du bist jetzt Mehrheitseigentümer von '+c.name+' ('+to+' %, '+fmtM(pr)+').':'Du hast Anteile an '+c.name+' gekauft: jetzt '+to+' % ('+fmtM(pr)+').','board');return ''}
function ownSell(cid){const O=ownInit();const h=O.h[cid];if(!h)return 0;const c=C(cid);const v=niceRound(clubVal(c)*h.p/100*.9);const V=pvEnsure();V.cash+=v;pvLog('Verkauf Anteile '+c.name+' ('+h.p+' %)',v);delete O.h[cid];news('Du hast deine '+h.p+' % an '+c.name+' für '+fmtM(v)+' verkauft.','board');return v}
function ownInject(cid,v){const c=C(cid);const V=pvEnsure();v=Math.round(+v||0);if(ownPct(cid)<50)return 'Nur als Mehrheitseigentümer.';if(v<=0)return 'Betrag fehlt.';if(V.cash<v)return 'Nicht genug Bargeld.';
 pvOut(v,'Zuschuss an '+c.name);if(cid===G.uc&&!G.jl)book('Zuschuss Eigentümer',v);else c.money+=v;news('Du schießt '+c.name+' '+fmtM(v)+' zu.','board');return ''}
function ownTake(cid,v){const c=C(cid);v=Math.round(+v||0);if(ownPct(cid)<50)return 'Nur als Mehrheitseigentümer.';const mx=Math.max(0,Math.round(c.money*.5));if(v<=0||v>mx)return 'Höchstens die Hälfte des Kontostands ('+fmtM(mx)+') kann entnommen werden.';
 if(cid===G.uc&&!G.jl)book('Entnahme Eigentümer',-v);else c.money-=v;const h=G.own.h[cid];h.div+=v;pvIn(v,'Entnahme '+c.name);news('Du entnimmst '+c.name+' '+fmtM(v)+'.','board');return ''}
// Saisonende: Ausschüttung (40 % des Gewinns, anteilig); Gewinn des eigenen Vereins aus den Finanzen, sonst aus dem Kontostand
function ownSeason(){const O=G.own;if(!O)return;for(const k in O.h){const cid=+k,h=O.h[k],c=C(cid);if(!c){delete O.h[k];continue}
  const pr=cid===G.uc&&!G.jl?gbProfit(G.fin):c.money-(h.m0??c.money);h.lp=pr;if(pr>0){const d=Math.round(pr*((h.o&&h.p>=50&&h.o.q!=null?h.o.q:40)/100)*h.p/100);if(cid===G.uc&&!G.jl)book('Ausschüttung Eigentümer',-d);else c.money-=d;h.div+=d;pvIn(d,'Ausschüttung '+c.name);news('Ausschüttung von '+c.name+': '+fmtM(d)+' für deine '+h.p+' % (Gewinn '+fmtM(pr)+').','board')}
  h.m0=c.money}}
function ownVal(){const O=G.own;if(!O)return 0;let s=0;for(const k in O.h)s+=clubVal(C(+k))*O.h[k].p/100;return Math.round(s)}
// Selbst als Trainer einsetzen (nur als Mehrheitseigentümer)
function ownCoach(cid,wage){if(ownPct(cid)<50)return 'Nur als Mehrheitseigentümer.';if(G.uc===cid&&!G.jl)return 'Du bist hier schon Trainer.';if(G.mp)return 'Im Mehrspielermodus nicht möglich.';
 const wasJl=!!G.jl,old=G.uc,oldName=wasJl||old==null?'':UC().name;if(!G.car)G.car=wasJl||old==null?[]:[{cid:old,club:oldName,y:G.y0||G.y,how:'Start'}];
 G.jl=null;G.jlq=[];takeJob(cid);G.mc={y:G.y+3,w:Math.round(+wage||mcWage()),off:null,ask:0,bo:{}};G.conf=80;G.car.push({cid,club:UC().name,y:G.y,how:'als Eigentümer',from:oldName||undefined});
 news('Als Mehrheitseigentümer setzt du dich selbst als Trainer von '+UC().name+' ein.','board');return ''}

// ================= Jugendakademien weltweit (Länder, 10 Stufen, eigenes Personal) =================
// Positionsprofile
const ACP={TEC:{OM:3,FL:3,ST:2,AV:2,ZM:2,DM:1,IV:1,TW:1},MID:{ZM:3,ST:3,OM:2,IV:2,DM:2,FL:1,AV:1,TW:1},ATH:{ST:3,FL:3,IV:2,DM:2,AV:2,ZM:1,OM:1,TW:1},WNG:{FL:3,OM:2,AV:2,ZM:2,ST:2,DM:1,IV:1,TW:1},
 DEF:{IV:3,TW:2,ZM:2,ST:2,DM:2,AV:2,FL:1,OM:1},INT:{ZM:3,OM:2,TW:2,IV:2,ST:2,DM:2,FL:1,AV:1},RUN:{ZM:3,FL:2,AV:2,OM:2,DM:1,ST:1,IV:1,TW:1},BAL:{ST:2,AV:2,FL:2,ZM:2,IV:2,DM:1,OM:1,TW:1}};
const ACP_N={TEC:'Technik und Spielwitz',MID:'Spielmacher und Zweikämpfer',ATH:'Tempo und Athletik',WNG:'Dribbelstarke Flügelspieler',DEF:'Abwehr- und Kopfballstärke',INT:'Spielintelligenz und Torhüter',RUN:'Laufstärke und Disziplin',BAL:'Vielseitige Allrounder'};
// [Land, Name, Standort, Länge, Breite, Profil, Talentbonus, Baukosten (Mio.), Merchandising/Jahr je Stufe, Kontinent]
const ACAD_T=[
 ['BRA','Brasilien','São Paulo',-46.6,-23.5,'TEC',3,2.4,60000,'sa'],['ARG','Argentinien','Buenos Aires',-58.4,-34.6,'MID',2,2.0,40000,'sa'],['URU','Uruguay','Montevideo',-56.2,-34.9,'MID',2,1.4,15000,'sa'],
 ['COL','Kolumbien','Medellín',-75.6,6.2,'TEC',1,1.4,40000,'sa'],['CHI','Chile','Santiago',-70.7,-33.4,'MID',0,1.5,25000,'sa'],['ECU','Ecuador','Quito',-78.5,-0.2,'ATH',1,1.0,15000,'sa'],
 ['PER','Peru','Lima',-77,-12,'TEC',0,1.0,15000,'sa'],['PAR','Paraguay','Asunción',-57.6,-25.3,'DEF',0,0.9,10000,'sa'],['VEN','Venezuela','Caracas',-66.9,10.5,'BAL',0,0.9,10000,'sa'],
 ['USA','USA','Dallas',-96.8,32.8,'BAL',-1,2.6,350000,'na'],['MEX','Mexiko','Mexiko-Stadt',-99.1,19.4,'TEC',0,1.8,120000,'na'],['CAN','Kanada','Toronto',-79.4,43.7,'ATH',-1,2.0,80000,'na'],['JAM','Jamaika','Kingston',-76.8,18,'ATH',0,0.8,15000,'na'],
 ['GHA','Ghana','Accra',-0.2,5.6,'ATH',2,1.1,15000,'af'],['NGA','Nigeria','Lagos',3.4,6.5,'ATH',2,1.2,30000,'af'],['CIV','Elfenbeinküste','Abidjan',-4,5.3,'ATH',2,1.1,15000,'af'],
 ['SEN','Senegal','Dakar',-17.4,14.7,'ATH',2,1.0,15000,'af'],['CMR','Kamerun','Douala',9.7,4.1,'ATH',1,1.0,10000,'af'],['MLI','Mali','Bamako',-8,12.6,'MID',1,0.8,8000,'af'],
 ['MAR','Marokko','Casablanca',-7.6,33.6,'WNG',1,1.3,30000,'af'],['ALG','Algerien','Algier',3.1,36.8,'WNG',1,1.2,20000,'af'],['EGY','Ägypten','Kairo',31.2,30,'WNG',0,1.3,60000,'af'],['RSA','Südafrika','Johannesburg',28,-26.2,'BAL',0,1.4,40000,'af'],
 ['SWE','Schweden','Göteborg',12,57.7,'DEF',0,2.0,40000,'eu'],['NOR','Norwegen','Oslo',10.8,59.9,'DEF',0,2.2,40000,'eu'],['DEN','Dänemark','Kopenhagen',12.6,55.7,'DEF',1,2.1,40000,'eu'],
 ['CRO','Kroatien','Zagreb',16,45.8,'INT',2,1.5,30000,'eu'],['SRB','Serbien','Belgrad',20.5,44.8,'INT',2,1.3,20000,'eu'],['POL','Polen','Warschau',21,52.2,'BAL',0,1.6,40000,'eu'],
 ['CZE','Tschechien','Prag',14.4,50.1,'INT',0,1.6,25000,'eu'],['POR','Portugal','Lissabon',-9.1,38.7,'TEC',2,2.2,50000,'eu'],['TUR','Türkei','Istanbul',29,41,'TEC',0,1.8,90000,'eu'],
 ['GEO','Georgien','Tiflis',44.8,41.7,'TEC',1,1.0,10000,'eu'],['UKR','Ukraine','Kiew',30.5,50.4,'BAL',1,1.2,20000,'eu'],
 ['JPN','Japan','Tokio',139.7,35.7,'RUN',0,2.2,250000,'as'],['KOR','Südkorea','Seoul',127,37.6,'RUN',0,2.0,160000,'as'],['CHN','China','Shanghai',121.5,31.2,'RUN',-1,2.6,400000,'as'],
 ['IDN','Indonesien','Jakarta',106.8,-6.2,'TEC',-2,1.2,150000,'as'],['KSA','Saudi-Arabien','Riad',46.7,24.7,'WNG',-1,2.4,120000,'as'],
 ['AUS','Australien','Sydney',151.2,-33.9,'ATH',-1,2.2,100000,'oc'],['NZL','Neuseeland','Auckland',174.8,-36.8,'DEF',-2,1.6,20000,'oc']];
// kompatibles Format: [Schlüssel, Name, Standort, Nationalitäten, Positionsgewichte, Talentbonus, Baukosten, Unterhalt/Jahr (Stufe 1), Merchandising/Jahr (Stufe 1), Profil]
const ACAD=ACAD_T.map(t=>[t[0],t[1],t[2],[t[0]],ACP[t[5]],t[6],t[7]*1e6,Math.round(t[7]*1e6*.14),t[8],ACP_N[t[5]]]);
const ACAD_GEO0={};ACAD_T.forEach(t=>ACAD_GEO0[t[0]]=[t[3],t[4]]);const ACAD_CONT={};ACAD_T.forEach(t=>ACAD_CONT[t[0]]=t[9]);
const ACADK=k=>ACAD.find(a=>a[0]===k);
const ACAD_MAX=10;const ACAD_OLD={bra:'BRA',arg:'ARG',waf:'GHA',naf:'MAR',sca:'SWE',bal:'CRO',asi:'JPN',usa:'USA'};
// EU/EWR und Schweiz: Wechsel ab 16; alle anderen erst ab 18 (FIFA-Regel für Minderjährige)
const EUN=new Set(['GER','AUT','ESP','FRA','ITA','NED','BEL','POR','CRO','SVN','SVK','CZE','POL','HUN','ROU','BUL','GRE','DEN','SWE','FIN','IRL','LUX','EST','LTU','NOR','ISL','SUI']);
function acadInit(){if(!G.acad)G.acad={r:{},pl:{},n:0};const A=G.acad;
 for(const o in ACAD_OLD){if(A.r[o]){A.r[ACAD_OLD[o]]=A.r[o];delete A.r[o]}}for(const id in A.pl){const p=A.pl[id];if(ACAD_OLD[p.ak])p.ak=ACAD_OLD[p.ak];else if(!ACADK(p.ak))p.ak='BRA'}
 for(const k in A.r)if(!A.r[k].st)A.r[k].st={};if(!A.cand)A.cand={};return A}
const acadMinAge=p=>EUN.has(p.n)?16:18;
const acadOk=p=>p.a>=acadMinAge(p);
const acadN=l=>l?1+Math.ceil(l/2):0; // Talente pro Jahrgang
function acadCost(k,l){const a=ACADK(k);return niceRound(a[6]*Math.pow(1.55,Math.max(0,l-1)))}
const acadWeeksUp=l=>6+2*l;
// Personal: Akademieleiter (Talent, Menge) und Cheftrainer (Entwicklung)
const ACST={lead:['Akademieleiter',70000,'Bessere und mehr Talente pro Jahrgang.'],coach:['Cheftrainer',50000,'Die Talente entwickeln sich schneller.']};
function acadStaff(k,role){const r=G.acad&&G.acad.r[k];return r&&r.st&&r.st[role]||null}
function acadLeadBonus(k){const s=acadStaff(k,'lead');return s?(s.q-50)/8:-2}
function acadCoachM(k){const s=acadStaff(k,'coach');return s?.7+s.q/100*.7:.75}
function acadCands(k,role){const A=acadInit();const key=k+':'+role;const c=A.cand[key];if(c&&c.y===G.y&&c.s===Math.floor(G.step/6))return c.l;
 const pool=NPS[NATPOOL[k]||'ENG']||NPS.ENG;const sc=ACADK(k)[6]/2e6;const l=[0,1,2].map(()=>{const q=clamp(Math.round(35+R()*55),30,92);return{n:pick(pool[0])+' '+pick(pool[1]),q,w:niceRound(ACST[role][1]*Math.pow(.5+q/80,2)*(.6+.4*sc))}});
 A.cand[key]={y:G.y,s:Math.floor(G.step/6),l};return l}
function acadHire(k,role,i){const A=acadInit();const r=A.r[k];if(!r)return 'Erst die Akademie eröffnen.';const c=acadCands(k,role)[i];if(!c)return 'Kandidat nicht mehr verfügbar.';
 const old=r.st[role];if(old){book('Akademie-Personal',-Math.round(old.w*.5));}r.st[role]={...c,y:G.y};A.cand[k+':'+role].l.splice(i,1);news(c.n+' ist neuer '+ACST[role][0]+' der Akademie in '+ACADK(k)[2]+' (Qualität '+c.q+', '+fmtM(c.w)+' pro Jahr).','youth');return ''}
function acadFire(k,role){const r=G.acad&&G.acad.r[k];if(!r||!r.st[role])return;const s=r.st[role];book('Akademie-Personal',-Math.round(s.w*.5));news(s.n+' ('+ACST[role][0]+', '+ACADK(k)[2]+') wurde entlassen. Abfindung: '+fmtM(Math.round(s.w*.5))+'.','youth');delete r.st[role]}
function acadUpkeep(){const A=acadInit();let s=0;for(const k in A.r){const r=A.r[k];if(r.l)s+=ACADK(k)[7]*(.6+.4*r.l)}return Math.round(s)}
function acadWages(){const A=acadInit();let s=0;for(const k in A.r)for(const role in A.r[k].st||{})s+=A.r[k].st[role].w;return s}
function acadMerch(){const A=acadInit();let s=0;for(const k in A.r){const r=A.r[k];if(r.l)s+=ACADK(k)[8]*(.5+.5*r.l)}return Math.round(s)}
function acadOpen(k){const A=acadInit();const a=ACADK(k);if(!a)return 'Unbekanntes Land.';if(A.r[k])return 'Hier gibt es schon eine Akademie.';const c=acadCost(k,1);if(UC().money<c)return 'Dafür reicht der Kontostand nicht ('+fmtM(c)+').';
 book('Akademien',-c);A.r[k]={l:0,b:12,bl:1,st:{}};news('Baubeginn: Jugendakademie in '+a[2]+' ('+a[1]+'), Kosten '+fmtM(c)+'. Eröffnung in 12 Wochen.','youth');return ''}
function acadUp(k){const A=acadInit();const r=A.r[k];if(!r||!r.l||r.b)return 'Ausbau gerade nicht möglich.';if(r.l>=ACAD_MAX)return 'Die Akademie ist voll ausgebaut.';const c=acadCost(k,r.l+1);if(UC().money<c)return 'Dafür reicht der Kontostand nicht ('+fmtM(c)+').';
 book('Akademien',-c);r.b=acadWeeksUp(r.l);r.bl=r.l+1;news('Ausbau der Akademie in '+ACADK(k)[2]+' auf Stufe '+r.bl+' begonnen ('+fmtM(c)+', '+r.b+' Wochen).','youth');return ''}
function acadClose(k){const A=acadInit();if(!A.r[k])return;const gone=Object.values(A.pl).filter(p=>p.ak===k);gone.forEach(p=>acadSell(p.id,true));for(const role in A.r[k].st||{})acadFire(k,role);delete A.r[k];news('Die Akademie in '+ACADK(k)[2]+' wurde geschlossen.'+(gone.length?' '+gone.length+' Talente wurden an andere Vereine abgegeben.':''),'youth')}
function mkAcad(k,age){const A=acadInit();const a=ACADK(k);const r=A.r[k];const lv=(r&&r.l)||1;const nat=pick(a[3]);const pool=NPS[NATPOOL[nat]||'ENG']||NPS.ENG;
 const w=a[4];const tot=Object.values(w).reduce((s,v)=>s+v,0);let x=R()*tot,pos='ZM';for(const q in w){x-=w[q];if(x<=0){pos=q;break}}
 const pt=clamp(Math.round(49+a[5]+lv*1.7+acadLeadBonus(k)+gauss()*9+R()*10),40,97);const s=clamp(Math.round(16+lv*.8+(age-14)*6+gauss()*4),8,pt-5);
 const p={id:NEXTP++,f:pick(pool[0]),l:pick(pool[1]),n:nat,p:pos,a:age,s,pt,fo:0,fi:100,mo:70,c:0,w:0,cl:-1,inj:0,sus:0,tl:0,st:[0,0,0,0,0,0,0],ct:[0,0],y:1,ak:k};
 A.pl[p.id]=p;return p}
const acadIntake=k=>{const r=G.acad.r[k];const s=acadStaff(k,'lead');return acadN(r.l)+(s&&s.q>=75?1:0)};
function acadWeek(){const A=G.acad;if(!A||G.jl)return;acadInit();const ns=Math.max(1,G.sched.length);const up=acadUpkeep(),me=acadMerch(),wg=acadWages();if(up)book('Akademien',-Math.round(up/ns));if(wg)book('Akademie-Personal',-Math.round(wg/ns));if(me)book('Merchandising Ausland',Math.round(me/ns));
 for(const k in A.r){const r=A.r[k];if(!r.b)continue;r.b--;if(r.b>0)continue;const first=!r.l;r.l=r.bl;delete r.bl;
  if(first){const n=acadIntake(k);const nw=[];for(let i=0;i<n;i++)nw.push(mkAcad(k,ri(14,17)));news('Die Jugendakademie in '+ACADK(k)[2]+' ist eröffnet! Die ersten '+n+' Talente sind da – bester: '+pname(nw.sort((a,b)=>b.pt-a.pt)[0])+'. Tipp: Stell einen Akademieleiter und einen Cheftrainer ein.','youth')}
  else news('Die Akademie in '+ACADK(k)[2]+' ist jetzt auf Stufe '+r.l+' ausgebaut.','youth')}
 const gm=youthGrowth();for(const id in A.pl){const p=A.pl[id];const lv=(A.r[p.ak]&&A.r[p.ak].l)||1;const cap=p.pt-Math.max(0,19-p.a)*4;if(p.s<cap)p.s=Math.min(cap,p.s+(p.pt-p.s)*.006*gm*(.85+.06*lv)*acadCoachM(p.ak)*(.6+R()*.8))}}
function acadSeason(){const A=G.acad;if(!A||G.jl)return;acadInit();const out=[];
 for(const id in A.pl){const p=A.pl[id];p.a++;p.s=Math.round(p.s*10)/10;if(p.a>=19)out.push(p)}
 out.forEach(p=>acadSell(p.id,true));
 const nw=[];for(const k in A.r){const r=A.r[k];if(!r.l)continue;const n=acadIntake(k);for(let i=0;i<n;i++)nw.push(mkAcad(k,14))}
 if(nw.length){const b=nw.sort((a,b)=>b.pt-a.pt)[0];news('Neuer Jahrgang in deinen Akademien: '+nw.length+' Talente. Größtes Talent: '+pname(b)+' ('+b.p+', '+ACADK(b.ak)[1]+', '+stars(b).toLocaleString('de-DE')+' Sterne).','youth')}}
function acadTake(id,up){const A=acadInit();const p=A.pl[id];if(!p)return 'Spieler nicht gefunden.';if(!acadOk(p))return pname(p)+' darf erst mit '+acadMinAge(p)+' Jahren nach Europa wechseln.';
 if(up&&UC().sq.length>=32)return 'Der Kader ist voll (max. 32).';
 delete A.pl[id];p.akr=p.ak;delete p.ak;G.Y[id]=p;news(pname(p)+' wechselt aus der Akademie in '+ACADK(p.akr)[2]+' zu uns.','youth');if(up)return promoteYouth(id);return ''}
function acadSell(id,auto){const A=acadInit();const p=A.pl[id];if(!p)return;delete A.pl[id];const k=p.ak;delete p.ak;delete p.y;
 const cs=G.C.filter(c=>c.lg!=null&&!c.guest&&c.id!==G.uc&&!HU(c.id)&&c.ts>=40&&c.ts<=72&&c.sq.length<30);const to=cs.length?pick(cs):null;
 const fee=niceRound(Math.max(20000,pval(p)*.6));p.c=G.y+3;p.w=wageFor(p);G.P[id]=p;
 if(!to){delete G.P[id];return}
 moveP(p,to.id,{t:'buy',fee});to.money-=fee;book('Akademie-Verkäufe',fee);try{(G.tlog=G.tlog||[]).push({d:nowDay(),y:G.y,pid:p.id,n:pname(p),p:p.p,a:p.a,from:G.uc,to:to.id,t:'buy',fee})}catch(e){}
 p.scl={cid:to.id,y:G.y,me:0,eu:0,ga:0,gn:0,gb:p.ct[0],go:0,gz:0,gl:p.ct[1],rs:15,rb:0};(G.sclP=G.sclP||[]).push(p.id);
 news((auto?'Aus der Akademie in '+ACADK(k)[2]+': ':'')+pname(p)+' wechselt für '+fmtM(fee)+' zu '+to.name+'. Wir sind mit 15 % an einem Weiterverkauf beteiligt.','youth');return fee}

// ================= Partnervereine (bis zu 3) =================
// farm: kleinerer Verein (wir zahlen eine Jahresgebühr, verleihen Talente mit Entwicklungsbonus)
// big:  größerer Verein (zahlt uns einen Kooperationsbeitrag, verleiht günstig Talente)
const PC_MAX=3,PC_DISC=.85;
function pcInit(){if(!G.pc)G.pc={l:[],ask:{},sug:null};return G.pc}
function pcOf(cid){if(!G.pc||cid==null||cid<0)return null;const x=G.pc.l.find(x=>x.cid===cid);return x?x.t:null}
function pcFee(c,t){return t==='farm'?niceRound(Math.max(50000,aiWB(c)*.06)):niceRound(Math.max(40000,aiWB(c)*.012))}
function pcCands(t){const P0=pcInit();const me=UC();if(!P0.sug||P0.sug.y!==G.y||P0.sug.uc!==G.uc){const base=G.C.filter(c=>c.lg!=null&&!c.guest&&!c.nat&&c.id!==G.uc&&!HU(c.id));
  const f=shuffle(base.filter(c=>c.ts<=me.ts-6&&c.ts>=me.ts-28)).slice(0,6).map(c=>c.id),b=shuffle(base.filter(c=>c.ts>=me.ts+6)).slice(0,6).map(c=>c.id);P0.sug={y:G.y,uc:G.uc,farm:f,big:b}}
 return P0.sug[t].filter(id=>!pcOf(id)).map(C)}
function pcAsk(cid,t){const P0=pcInit();const c=C(cid),me=UC();if(!c)return{ok:0,msg:'Verein nicht gefunden.'};if(P0.l.length>=PC_MAX)return{ok:0,msg:'Du hast bereits '+PC_MAX+' Partnervereine.'};if(pcOf(cid))return{ok:0,msg:'Ist schon Partner.'};
 if(P0.ask[cid]===G.y)return{ok:0,msg:c.name+' hat in dieser Saison bereits abgelehnt.'};
 let ch=t==='farm'?.5+(me.ts-c.ts)*.025+(G.mrep||30)/400+(c.c===me.c?.1:0):.2+((G.mrep||30)-40)/160+(me.ts-c.ts+15)*.02+(G.conf-50)/400;ch=clamp(ch,t==='farm'?.2:.05,t==='farm'?.95:.8);
 if(R()>ch){P0.ask[cid]=G.y;return{ok:0,msg:c.name+': „Danke für das Interesse, aber eine Partnerschaft passt für uns gerade nicht.“ Du kannst in der nächsten Saison erneut fragen.'}}
 const fee=pcFee(t==='farm'?c:c,t);P0.l.push({cid,t,y:G.y,until:G.y+2,fee});book('Partnerschaften',t==='farm'?-fee:fee);
 news('Neue Partnerschaft mit '+c.name+' ('+(t==='farm'?'Farmteam':'großer Partner')+') bis '+seasonLbl(G.y+2)+'. '+(t==='farm'?'Jahresgebühr '+fmtM(fee)+'.':c.name+' zahlt uns '+fmtM(fee)+' pro Jahr.'),'board');
 return{ok:1,msg:c.name+' sagt zu! Partnerschaft bis '+seasonLbl(G.y+2)+'.'}}
function pcEnd(cid){const P0=pcInit();const x=P0.l.find(x=>x.cid===cid);if(!x)return;P0.l=P0.l.filter(y=>y!==x);news('Die Partnerschaft mit '+C(cid).name+' wurde beendet.','board')}
function pcExt(cid){const x=(G.pc&&G.pc.l||[]).find(x=>x.cid===cid);if(!x)return;x.until+=3;news('Partnerschaft mit '+C(cid).name+' bis '+seasonLbl(x.until)+' verlängert.','board')}
function pcSeason(){const P0=G.pc;if(!P0||G.jl)return;for(const x of P0.l.slice()){if(G.y>x.until){P0.l=P0.l.filter(y=>y!==x);news('Die Partnerschaft mit '+C(x.cid).name+' ist ausgelaufen.','board');continue}
  x.fee=pcFee(C(x.cid),x.t);book('Partnerschaften',x.t==='farm'?-x.fee:x.fee)}}
function pcWeek(){const P0=G.pc;if(!P0||!P0.l.length||G.jl)return;for(const id in G.P){const p=G.P[id];if(p.ln&&p.ln.f===G.uc&&pcOf(p.cl)==='farm'&&p.s<p.pt)p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.004)}}
function pcLend(pid,cid){const p=P(pid);if(!p||p.cl!==G.uc||p.ln)return 'Nicht möglich.';if(pcOf(cid)!=='farm')return 'Kein Farmteam.';
 if(!windowOpen()){pendAdd({t:'lout',pid,cid,fee:0,ws:.5});news('Vereinbart: '+pname(p)+' geht '+nextWindowLbl()+' leihweise zum Partnerverein '+C(cid).name+'.','transfer');return ''}
 loanOut({pid,cid,fee:0,ws:.5});return ''}

// ---- Verbund: Vereine, die dir zu 100 % gehören, arbeiten zusammen ----
const VB_LOANMAX=6,VB_FAIR=.5,VB_RK=1.2,VB_INT=.04;
function vbIds(){if(!G||!G.own)return [];return Object.keys(G.own.h).map(Number).filter(id=>G.own.h[id].p>=100&&C(id)&&!C(id).nat&&C(id).lg!=null&&(id===G.uc||!HU(id)))}
const vbOn=()=>vbIds().length>=2;
const vbIn=cid=>cid!=null&&cid>=0&&vbIds().includes(cid);
const vbMe=()=>G.uc!=null&&!G.jl&&vbIn(G.uc);
function vbInit(){if(!G.vb)G.vb={pre:[],dr:{},loans:[],tk:[],y:G.y};return G.vb}
const vbMoney=cid=>cid===G.uc&&!G.jl?UC().money:C(cid).money;
function vbPay(cid,v,cat){if(cid===G.uc&&!G.jl)book(cat,v);else C(cid).money+=v}
const vbTop=(cid,n)=>C(cid).sq.map(P).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,n||3).map(p=>p.id);
const vbTw=p=>vbTop(p.cl,3).includes(p.id)?2:1;
function vbDrain(from,p,w){const V=vbInit();w=w||1;V.dr[from]=(V.dr[from]||0)+w;const d=V.dr[from],c=C(from);
 if(d>=6&&!(V.dp||{})[from]){V.dp=V.dp||{};V.dp[from]=1;if(from===G.uc&&!G.jl)G.fan=clamp(G.fan-6,0,100);else c.fb=Math.round(c.fb*.95);news('Fanproteste bei '+c.name+': „Wir sind kein Ausbildungsverein für den Konzern!“ Die Fans wehren sich gegen die ständigen Abgänge im Verbund.','board')}
 else if(d>=4&&d-w<4){if(from===G.uc&&!G.jl)G.fan=clamp(G.fan-2,0,100);else c.fb=Math.round(c.fb*.98);news('Unruhe bei '+c.name+': Die Fans sehen die vielen Wechsel im Verbund kritisch.','board')}}
function vbCanMove(p,to){if(!vbOn())return 'Ein Verbund braucht mindestens zwei Vereine, die dir zu 100 % gehören.';if(!p||!vbIn(p.cl))return 'Der Spieler spielt nicht in deinem Verbund.';
 if(!vbIn(to)||to===p.cl)return 'Ungültiges Ziel.';if(p.pend||(G.pend||[]).some(x=>x.pid===p.id))return pname(p)+' hat schon einen vereinbarten Wechsel.';
 if(C(to).sq.length>=32)return C(to).name+' hat schon 32 Spieler.';if(C(p.cl).sq.length<=16)return C(p.cl).name+' braucht mindestens 16 Spieler.';
 if(p.cl===G.uc&&(G.offers||[]).some(o=>o.pid===p.id&&o.acc))return 'Für '+pname(p)+' liegt schon ein angenommenes Angebot vor.';return ''}
// Leihe per Klick: keine Gebühr, jederzeit, Gehalt zahlt der aufnehmende Verein
function vbLoan(pid,to){const p=P(pid);const e=vbCanMove(p,to);if(e)return e;if(p.ln)return pname(p)+' ist schon verliehen.';
 const from=p.cl;const n=Object.values(G.P).filter(q=>q.ln&&q.ln.vb&&q.ln.f===from).length;if(n>=VB_LOANMAX)return 'Höchstens '+VB_LOANMAX+' Leihen je Verein im Verbund (FIFA-Regel).';
 const tw=vbTw(p);moveP(p,to,{t:'loan',fee:0});p.ln={f:from,ws:1,y:G.y,vb:1,g0:[p.st[0],p.st[1],p.st[2],p.st[5],p.st[6]]};p.lo=0;vbDrain(from,p,tw);
 news('Verbund: '+pname(p)+' wird von '+C(from).name+' an '+C(to).name+' verliehen.','transfer');return ''}
function vbRecall(pid){const p=P(pid);if(!p||!p.ln||!p.ln.vb)return 'Keine Verbund-Leihe.';const f=p.ln.f;if(!C(f))return 'Nicht möglich.';if(C(f).sq.length>=32)return C(f).name+' hat schon 32 Spieler.';
 const at=p.cl;delete p.ln;moveP(p,f,{t:'loanret'});news('Verbund: '+pname(p)+' kehrt vorzeitig von '+C(at).name+' zu '+C(f).name+' zurück.','transfer');return ''}
// Fester Wechsel im Verbund: marktgerechter Preis (UEFA), automatisches Rückkaufrecht
const vbFair=p=>niceRound(pval(p)*VB_FAIR);
function vbSell(pid,to,fee){const p=P(pid);const e=vbCanMove(p,to);if(e)return e;if(p.ln)return pname(p)+' ist nur ausgeliehen.';fee=Math.round(+fee||0);
 if(fee<vbFair(p))return 'Die UEFA verlangt marktgerechte Preise im Verbund: mindestens '+fmtM(vbFair(p))+'.';if(vbMoney(to)<fee)return C(to).name+' hat dafür nicht genug Geld.';
 const from=p.cl;vbPay(to,-fee,'Transfers');vbPay(from,fee,'Transfers');const tw=vbTw(p);moveP(p,to,{t:'buy',fee});p.vrk={cid:from,fee:niceRound(Math.max(fee,1e4)*VB_RK)};vbDrain(from,p,tw);
 news('Verbund: '+pname(p)+' wechselt für '+fmtM(fee)+' von '+C(from).name+' zu '+C(to).name+'. Rückkaufrecht: '+fmtM(p.vrk.fee)+'.','transfer');return ''}
function vbBuyback(pid){const p=P(pid);if(!p||!p.vrk)return 'Kein Rückkaufrecht.';const r=p.vrk;if(!vbIn(r.cid)||!vbIn(p.cl)){delete p.vrk;return 'Das Rückkaufrecht gilt nur innerhalb des Verbunds.'}
 if(p.ln)return pname(p)+' ist gerade verliehen.';if(C(r.cid).sq.length>=32)return C(r.cid).name+' hat schon 32 Spieler.';if(vbMoney(r.cid)<r.fee)return C(r.cid).name+' hat nicht genug Geld ('+fmtM(r.fee)+').';
 const from=p.cl;vbPay(r.cid,-r.fee,'Transfers');vbPay(from,r.fee,'Transfers');const tw=vbTw(p);moveP(p,r.cid,{t:'buy',fee:r.fee});delete p.vrk;vbDrain(from,p,tw);news('Verbund: Rückkaufrecht gezogen – '+pname(p)+' kehrt für '+fmtM(r.fee)+' zu '+C(r.cid).name+' zurück.','transfer');return ''}
// Vorkaufsrecht: Verkauft ein KI-geführter Verbundverein einen wichtigen Spieler nach außen, darfst du zuerst entscheiden
function vbHold(p,buyer,fee){if(!G||!p||p.cl<0||!vbOn())return false;const from=p.cl;if(!vbIn(from)||from===G.uc&&!G.jl||vbIn(buyer))return false;
 if(!(vbTop(from,5).includes(p.id)||p.a<=21&&stars(p)>=4))return false;const V=vbInit();if(V.pre.some(x=>x.pid===p.id))return true;
 V.pre.push({pid:p.id,from,buyer,fee,w:2});news('Vorkaufsrecht: '+C(buyer).name+' will '+pname(p)+' für '+fmtM(fee)+' von '+C(from).name+' kaufen. Du hast eine Woche Zeit (Privat → Verbund).','transfer');return true}
function vbPreDo(i,act){const V=vbInit();const x=V.pre[i];if(!x)return 'Angebot nicht mehr da.';const p=P(x.pid);
 if(!p||p.cl!==x.from){V.pre.splice(i,1);return 'Der Spieler ist nicht mehr dort.'}
 if(act==='buy'){if(!vbMe()&&(G.uc==null||G.jl))return 'Du trainierst gerade keinen Verein.';if(G.uc===x.from)return 'Nicht möglich.';if(UC().sq.length>=32)return 'Dein Kader ist voll.';
  const fee=niceRound(x.fee*(vbMe()?1:.8));if(UC().money<fee)return 'Dafür fehlt das Geld ('+fmtM(fee)+').';if(!vbMe()&&trbLeft()<fee)return 'Das Transferbudget reicht nicht.';
  book('Transfers',-fee);C(x.from).money+=fee;const tw=vbTw(p);moveP(p,G.uc,{t:'buy',fee});if(!vbMe()){p.c=Math.max(p.c,G.y+2);p.w=Math.max(p.w,wageFor(p))}vbDrain(x.from,p,tw);V.pre.splice(i,1);news('Vorkaufsrecht gezogen: '+pname(p)+' kommt für '+fmtM(fee)+' von '+C(x.from).name+' zu uns.','transfer');return ''}
 if(act==='no'){V.pre.splice(i,1);news('Verkauf untersagt: '+pname(p)+' bleibt bei '+C(x.from).name+'. '+C(x.buyer).name+' geht leer aus.','transfer');return ''}
 V.pre.splice(i,1);vbPreExec(x,p);return ''}
function vbPreExec(x,p){const b=C(x.buyer);if(!b||b.money<x.fee||b.sq.length>=30||p.cl!==x.from)return;C(x.from).money+=x.fee;b.money-=x.fee;moveP(p,b.id,{t:'buy',fee:x.fee});p.c=G.y+ri(2,4);p.w=wageFor(p);news('Freigegeben: '+pname(p)+' wechselt für '+fmtM(x.fee)+' von '+C(x.from).name+' zu '+b.name+'.','transfer')}
// Jugend und Akademie: Talente an einen Verbundverein abgeben
function vbYouthSend(id,to){if(!vbMe())return 'Nur wenn du einen Verbundverein trainierst.';if(!vbIn(to)||to===G.uc)return 'Ungültiges Ziel.';const c=C(to);if(c.sq.length>=32)return c.name+' hat schon 32 Spieler.';
 let p=G.Y[id],src='Jugend';if(!p){const A=G.acad;p=A&&A.pl[id];src='Akademie';if(!p)return 'Spieler nicht gefunden.';if(!acadOk(p))return pname(p)+' darf erst mit '+acadMinAge(p)+' Jahren nach Europa wechseln.';delete A.pl[id];p.akr=p.ak;delete p.ak}else delete G.Y[id];
 if(p.a<16){p.a=16}delete p.y;p.cl=-1;p.c=G.y+3;p.w=Math.max(12000,niceRound(wageFor(p)*.6));p.mo=80;G.P[id]=p;moveP(p,to,{t:'youth'});p.vrk={cid:G.uc,fee:niceRound(Math.max(5e4,pval(p)*.5))};
 news('Verbund: '+pname(p)+' ('+src+') spielt ab sofort bei '+c.name+'. Rückkaufrecht: '+fmtM(p.vrk.fee)+'.','youth');return ''}
// Cash-Pool: Geld direkt zwischen den Vereinen verschieben, auf Wunsch als Darlehen mit Zinsen
function vbCash(from,to,v,loan){if(!vbOn())return 'Kein Verbund.';if(!vbIn(from)||!vbIn(to)||from===to)return 'Ungültige Vereine.';v=Math.round(+v||0);if(v<=0)return 'Betrag fehlt.';
 if(vbMoney(from)<v)return C(from).name+' hat nicht genug Geld.';vbPay(from,-v,'Cash-Pool');vbPay(to,v,'Cash-Pool');
 if(loan){vbInit().loans.push({from,to,v,y:G.y});news('Cash-Pool: '+C(from).name+' leiht '+C(to).name+' '+fmtM(v)+' zu '+Math.round(VB_INT*100)+' % Zinsen.','board')}
 else news('Cash-Pool: '+fmtM(v)+' von '+C(from).name+' an '+C(to).name+'.','board');return ''}
// Synergien
const vbN=()=>vbIds().length;
function vbDevF(cid){if(!vbOn()||!vbIn(cid))return 1;if(cid===G.uc&&!G.jl)return 1+.02*Math.min(3,vbN()-1);let f=.0;try{f=facE('tc','pitch')+facE('tc','gym')}catch(e){}return clamp(1.08+.02*f,1.08,1.25)}
const vbScB=()=>vbMe()&&vbOn()?Math.min(.15,.05*(vbN()-1)):0;
const vbShopF=()=>vbMe()&&vbOn()?1-Math.min(.09,.03*(vbN()-1)):1;
function vbSponsor(){const ids=vbIds();if(ids.length<2)return {tot:0,by:{}};const by={};let tot=0;const m=1+.1*(ids.length-1);for(const id of ids){const c=C(id);const v=niceRound(Math.max(15e4,c.fb*9+Math.pow(1.14,c.ts-50)*8e4)*m);by[id]=v;tot+=v}return {tot,by,m}}
function vbSeason(){const V=G.vb;if(V){V.dr={};V.dp={};V.pre=[];
  for(const l of V.loans.slice()){if(!vbIn(l.to)||!vbIn(l.from)){continue}const due=Math.round(l.v*(1+VB_INT));if(vbMoney(l.to)>=due){vbPay(l.to,-due,'Cash-Pool');vbPay(l.from,due,'Cash-Pool');V.loans=V.loans.filter(x=>x!==l);news('Cash-Pool: '+C(l.to).name+' zahlt '+fmtM(due)+' an '+C(l.from).name+' zurück (inkl. Zinsen).','board')}else{const it=Math.round(l.v*VB_INT);l.v+=it;news('Cash-Pool: '+C(l.to).name+' kann das Darlehen nicht zurückzahlen – es wächst um '+fmtM(it)+' Zinsen.','board')}}}
 const S=vbSponsor();if(S.tot){for(const id in S.by)vbPay(+id,S.by[id],'Konzernsponsor');news('Konzernsponsor: Der Verbund bekommt '+fmtM(S.tot)+' für die neue Saison (+'+Math.round((S.m-1)*100)+' % Verbund-Bonus).','board')}}
function vbKnow(){if(!vbOn())return;scInit();for(const id of vbIds())for(const pid of C(id).sq){const p=P(pid);if(p)G.sc.k[pid]=stars(p)}}
function vbWeek(){if(!vbOn())return;const V=vbInit();
 for(const x of V.pre.slice()){x.w--;if(x.w<=0){V.pre=V.pre.filter(y=>y!==x);const p=P(x.pid);if(p)vbPreExec(x,p)}}
 vbKnow();const ids=vbIds();for(const id of ids){if(id===G.uc&&!G.jl)continue;for(const pid of C(id).sq){const p=P(pid);if(!p||p.a>21)continue;if(stars(p)>=4&&!V.tk.includes(pid)){V.tk.push(pid);if(V.tk.length>300)V.tk.shift();news('Talent im Verbund: '+pname(p)+' ('+p.a+', '+p.p+') bei '+C(id).name+' – '+stars(p).toLocaleString('de-DE')+' Sterne.','youth')}}}}

// ---- Eigentümer-Entscheidungen ohne Traineramt ----
const OB_GOALS={meister:'Meistertitel',eu:'Europapokal',auf:'Aufstieg',mid:'Obere Tabellenhälfte',ks:'Klassenerhalt'};
const OB_STRAT={bal:['Ausgewogen','Die Sportführung entscheidet frei.'],win:['Sofort Erfolg','Kauft fertige Spieler bis 30 Jahre, darf 30 % mehr ausgeben.'],youth:['Jugend und Entwicklung','Kauft nur Spieler bis 23, junge Spieler entwickeln sich schneller.'],save:['Sparkurs','Kauft nur bei vollem Konto, verkauft teure Spieler, kein Gehalt über dem Durchschnitt.']};
const OB_STYLE={aus:'ausgewogen',off:'offensiv',def:'defensiv',jug:'Jugendförderer'};
const OB_PX={low:['Günstig',.92,1.02],mid:['Normal',1,1],high:['Teuer',1.07,.98]};
const obH=cid=>G.own&&G.own.h[cid];
const obO=cid=>{const h=obH(cid);if(!h)return null;if(!h.o)h.o={goal:null,strat:'bal',bud:null,wcap:null,nos:[],wish:null,px:'mid',q:40,fl:0,sp:0,b:null};return h.o};
const obBoss=cid=>ownPct(cid)>=50&&!(cid===G.uc&&!G.jl)&&!HU(cid);
const obCan=cid=>ownPct(cid)>=10&&!(cid===G.uc&&!G.jl)&&!HU(cid);
function obQ(){const O=ownInit();if(!O.q)O.q=[];return O.q}
// Trainer
function obCq(cid){const c=C(cid);return c.cq!=null?c.cq:50}
function obMarket(cid){const c=C(cid);const r=mulb(cid*7919+G.y*131+Math.floor(G.step/4));const pool=NPS[NATPOOL[c.c]||'ENG']||NPS.ENG;const out=[];
 for(let i=0;i<5;i++){const q=Math.round(clamp(c.ts-18+r()*45,30,95));const st=['aus','off','def','jug'][Math.floor(r()*4)];out.push({n:pool[0][Math.floor(r()*pool[0].length)]+' '+pool[1][Math.floor(r()*pool[1].length)],q,st,w:niceRound(8e4*Math.pow(1.05,q-40)*(.85+r()*.3)),a:Math.floor(38+r()*28)})}
 return out.sort((a,b)=>b.q-a.q)}
function obFireCost(cid){const c=C(cid);return niceRound((c.cw||niceRound(8e4*Math.pow(1.05,obCq(cid)-40)))*.5)}
function obHire(cid,i){if(!obBoss(cid))return 'Nur als Mehrheitseigentümer, wenn du dort nicht selbst Trainer bist.';const c=C(cid);const k=obMarket(cid)[i];if(!k)return 'Kandidat nicht gefunden.';
 if(k.n===c.cn)return 'Er ist schon Trainer.';const ab=c.cq!=null||c.cn?obFireCost(cid):0;if(c.money<ab+k.w*.25)return c.name+' fehlt das Geld für Abfindung und Gehalt. Schieß Geld zu.';
 const old=coachName(c);c.money-=ab;c.cn=k.n;c.cq=k.q;c.cst=k.st;c.cw=k.w;c.cy=G.y;if(G.nem&&G.nem.cid===cid)G.nem.cid=-1;
 news('Trainerwechsel bei '+c.name+': '+old+' muss gehen'+(ab?' (Abfindung '+fmtM(ab)+')':'')+', '+k.n+' übernimmt ('+OB_STYLE[k.st]+', Qualität '+k.q+').','board');return ''}
function obFire(cid){if(!obBoss(cid))return 'Nur als Mehrheitseigentümer.';const c=C(cid);const ab=obFireCost(cid);if(c.money<ab)return c.name+' kann die Abfindung ('+fmtM(ab)+') nicht zahlen.';
 const old=coachName(c);c.money-=ab;c.cn=null;c.cq=Math.round(38+R()*30);c.cst='aus';c.cw=niceRound(8e4*Math.pow(1.05,c.cq-40));c.cy=G.y;
 news(c.name+' entlässt '+old+' (Abfindung '+fmtM(ab)+'). Interimstrainer: '+coachName(c)+'.','board');return ''}
// Vorgaben
function obSet(cid,k,v){if(!obBoss(cid))return 'Nur als Mehrheitseigentümer.';const o=obO(cid);
 if(k==='goal')o.goal=OB_GOALS[v]?v:null;else if(k==='strat')o.strat=OB_STRAT[v]?v:'bal';else if(k==='bud')o.bud=v===''||v==null?null:Math.max(0,Math.round(+v));
 else if(k==='wcap')o.wcap=v===''||v==null?null:Math.max(12000,Math.round(+v));else if(k==='px')o.px=OB_PX[v]?v:'mid';else if(k==='q')o.q=clamp(Math.round(+v),0,80);
 else if(k==='nos'){const p=P(+v);if(!p||p.cl!==cid)return 'Spieler nicht gefunden.';o.nos=o.nos.includes(p.id)?o.nos.filter(x=>x!==p.id):o.nos.concat(p.id)}
 else if(k==='wish'){if(v==null||v===''){o.wish=null;return ''}const p=P(+v);if(!p||p.cl===cid)return 'Spieler nicht gefunden.';if(HU(p.cl))return 'Spieler von Managern kann der Verein nicht holen.';o.wish=p.id;o.wn=0;news(C(cid).name+' soll '+pname(p)+' holen – die Sportführung ist informiert.','board')}
 return ''}
const obNoSell=p=>{if(!p||p.cl<0||!G.own)return false;const h=G.own.h[p.cl];return !!(h&&h.o&&h.p>=50&&h.o.nos.includes(p.id))};
function obBlock(p,buyer,fee){if(!G.own)return false;if(obNoSell(p))return true;const h=G.own.h[buyer];if(!h||!h.o||h.p<50||buyer===G.uc)return false;const o=h.o,b=C(buyer);
 if(o.strat==='youth'&&p.a>23)return true;if(o.strat==='win'&&p.a>30)return true;if(o.strat==='save'&&b.money<aiWB(b)*3)return true;
 if(o.bud!=null&&o.sp+fee>o.bud*(o.strat==='win'?1.3:1))return true;const w=wageFor(p);if(o.wcap!=null&&w>o.wcap)return true;if(o.strat==='save'&&w>aiWB(b)/Math.max(1,b.sq.length)*1.2)return true;return false}
function obSpent(buyer,fee){const h=obH(buyer);if(h&&h.o)h.o.sp+=fee}
// Entscheidungen (ab 10 %): große Transfers
const obBig=(cid,fee)=>fee>=Math.max(4e6,clubVal(C(cid))*.12);
function obHold(p,buyer,fee){if(!G||!G.own||!p||p.cl<0)return false;const from=p.cl;const q=obQ();if(q.some(x=>x.pid===p.id))return true;
 if(obCan(from)&&obBig(from,fee)&&!vbIn(buyer)){q.push({t:'sell',cid:from,pid:p.id,buyer,fee,w:2,y:G.y});news('Entscheidung bei '+C(from).name+': '+C(buyer).name+' bietet '+fmtM(fee)+' für '+pname(p)+'. Verkaufen? (Privat → Beteiligungen)','board');return true}
 if(obCan(buyer)&&obBig(buyer,fee)){q.push({t:'buy',cid:buyer,pid:p.id,buyer,from,fee,w:2,y:G.y});news('Entscheidung bei '+C(buyer).name+': Der Trainer will '+pname(p)+' für '+fmtM(fee)+' von '+C(from).name+'. Genehmigen? (Privat → Beteiligungen)','board');return true}
 return false}
function obVote(cid,yes){const pct=ownPct(cid);if(pct>=50)return{res:yes,txt:'Du entscheidest als Mehrheitseigentümer.'};const r=.25+R()*.5;const v=(yes?pct:0)+(100-pct)*r;const res=v>=50;
 return{res,txt:'Abstimmung im Aufsichtsrat: '+Math.round(v)+' % dafür, '+(100-Math.round(v))+' % dagegen'+(res===yes?' – deine Stimme setzt sich durch.':' – du wirst überstimmt.')}}
function obDecide(i,yes,auto){const q=obQ();const x=q[i];if(!x)return 'Entscheidung nicht mehr offen.';q.splice(i,1);const c=C(x.cid);const v=auto?{res:R()<.5,txt:'Ohne deine Stimme entschied der Aufsichtsrat.'}:obVote(x.cid,yes);
 if(x.t==='sell'||x.t==='buy'){const p=P(x.pid);const from=x.t==='sell'?x.cid:x.from;if(!p||p.cl!==from)return 'Der Spieler ist nicht mehr dort.';
  if(v.res){const b=C(x.buyer);if(b.money<x.fee){news('Geplatzt: '+b.name+' fehlt das Geld für '+pname(p)+'.','board');return ''}vbPreExec({from,buyer:x.buyer,fee:x.fee},p);obSpent(x.buyer,x.fee)}
  news(c.name+': '+(x.t==='sell'?'Verkauf von ':'Kauf von ')+pname(p)+' '+(v.res?'beschlossen':'abgelehnt')+'. '+v.txt,'board');return ''}
 if(x.t==='coach'||x.t==='keep'){const fire=x.t==='coach'?v.res:!v.res;if(fire){const ab=obFireCost(x.cid);c.money-=ab;const old=coachName(c);c.cn=null;c.cq=Math.round(40+R()*35);c.cst='aus';c.cw=niceRound(8e4*Math.pow(1.05,c.cq-40));news(c.name+' trennt sich von '+old+'. Neuer Trainer: '+coachName(c)+'. '+v.txt,'board')}
  else news(c.name+': '+coachName(c)+' bleibt Trainer. '+v.txt,'board');return ''}
 return ''}
// Stadion und Einrichtungen
const obSeatCost=cid=>Math.round(1500*Math.pow(1.025,Math.max(0,G.y-(C(cid).revY||G.y))));
function obStadium(cid,s){if(!obBoss(cid))return 'Nur als Mehrheitseigentümer.';const c=C(cid),o=obO(cid);if(o.b)return 'Es wird schon gebaut.';s=Math.round(+s||0);if(s<500)return 'Mindestens 500 Plätze.';if(c.cap+s>100000)return 'Mehr als 100.000 Plätze gehen nicht.';
 const cost=s*obSeatCost(cid);if(c.money<cost)return c.name+' fehlt das Geld ('+fmtM(cost)+'). Schieß Geld zu.';c.money-=cost;o.b={s,w:Math.round(4+s/800)};news(c.name+' baut das Stadion aus: +'+nfE(s)+' Plätze für '+fmtM(cost)+', '+o.b.w+' Wochen.','board');return ''}
const obFacCost=(cid,l)=>niceRound(1.2e6*Math.pow(l+1,1.6)*(1+C(cid).ts/100));
function obFac(cid){if(!obBoss(cid))return 'Nur als Mehrheitseigentümer.';const c=C(cid),o=obO(cid);if(o.fl>=5)return 'Voll ausgebaut.';const cost=obFacCost(cid,o.fl);if(c.money<cost)return c.name+' fehlt das Geld ('+fmtM(cost)+').';
 c.money-=cost;o.fl++;news(c.name+' baut Trainingsgelände und Jugend aus (Stufe '+o.fl+', '+fmtM(cost)+').','board');return ''}
function obRename(cid,name,c1,c2){if(ownPct(cid)<100)return 'Umbenennen geht nur mit 100 %.';const c=C(cid);name=String(name||'').trim().slice(0,32);if(name.length<3)return 'Der Name ist zu kurz.';
 if(G.C.some(x=>x!==c&&x.name===name))return 'Den Namen gibt es schon.';const old=c.name;c.name=name;if(c1)c.col=[c1,c2||c.col[1]];c.fb=Math.round(c.fb*.9);if(cid===G.uc&&!G.jl)G.fan=clamp(G.fan-12,0,100);
 news('Aus '+old+' wird '+name+'. Die Traditionsfans sind empört.','board');return ''}
// Faktoren für die Engine
function obDevF(cid){const h=obH(cid);let f=vbDevF(cid);if(h&&h.o&&h.p>=50){f*=1+.03*h.o.fl;if(h.o.strat==='youth')f*=1.08}const c=C(cid);if(c&&c.cst==='jug')f*=1.06;return f}
function devMap(){const m=new Map();if(!G.own)return null;for(const k in G.own.h){const id=+k;const f=obDevF(id);if(f!==1)m.set(id,f)}for(const id of vbIds())if(!m.has(id)){const f=vbDevF(id);if(f!==1)m.set(id,f)}return m.size?m:null}
const obPx=(cid,i)=>{const h=obH(cid);return h&&h.o&&h.p>=50?OB_PX[h.o.px][i]:1};
// Woche und Saison
function obPos(cid){const c=C(cid),L=G.L[c.lg];if(!L)return null;const i=table(L).indexOf(cid);return i<0?null:{pos:i+1,n:L.ids.length,t:L.t,lg:L.id}}
function obGoalOk(g,ps){if(!g||!ps)return true;const{pos,n,t}=ps;return g==='meister'?pos===1:g==='eu'?pos<=Math.max(3,Math.round(n*.25)):g==='auf'?pos<=2:g==='mid'?pos<=Math.ceil(n/2):pos<=n-2}
function obWeek(){if(!G.own)return;const q=obQ();for(const x of q.slice()){x.w--;if(x.w<=0){const i=q.indexOf(x);obDecide(i,false,true)}}
 const frac=G.step/Math.max(1,G.sched.length);
 for(const k in G.own.h){const cid=+k,h=G.own.h[k],c=C(cid);if(!c||!obCan(cid))continue;const o=obO(cid);const ps=obPos(cid);if(ps&&G.sched[G.step]&&G.sched[G.step].k==='L')o.pos=ps;
  if(o.b){o.b.w--;if(o.b.w<=0){c.cap+=o.b.s;c.rev0=(c.rev0||0)+o.b.s*((G.L[c.lg]||{}).pr||12)*10;c.fb=Math.round(Math.max(c.fb,c.cap*1.05));news('Stadionausbau bei '+c.name+' fertig: jetzt '+nfE(c.cap)+' Plätze.','board');o.b=null}}
  if(h.p>=50){// Wunschspieler
   if(o.wish!=null&&windowOpen()){const p=P(o.wish);if(!p||p.cl===cid){if(p)news(c.name+' hat '+pname(p)+' verpflichtet.','board');o.wish=null}else if(HU(p.cl)||p.ln||p.pend){}else{const fee=p.cl>=0?askPrice0(p):0;const can=c.money-aiWB(c)*.3>=fee&&(o.bud==null||o.sp+fee<=o.bud*(o.strat==='win'?1.3:1));
    if(can&&c.sq.length<30){const from=p.cl;if(from>=0)C(from).money+=fee;c.money-=fee;o.sp+=fee;moveP(p,cid,{t:from>=0?'buy':'free',fee});p.c=G.y+ri(2,4);p.w=wageFor(p);news('Wunschspieler: '+c.name+' holt '+pname(p)+(from>=0?' von '+C(from).name+' für '+fmtM(fee):' ablösefrei')+'.','board');o.wish=null}
    else if(!o.wn){o.wn=1;news(c.name+' kann sich '+pname(p)+' ('+fmtM(fee)+') nicht leisten'+(o.bud!=null?' oder das Budget reicht nicht':'')+'. Schieß Geld zu oder erhöhe das Budget.','board')}}}
   if(o.strat==='save'&&windowOpen()&&R()<.12&&c.sq.length>20){const v=c.sq.map(P).filter(p=>p&&!p.ln&&!p.pend&&!o.nos.includes(p.id)).sort((a,b)=>b.w-a.w)[0];if(v)aiSellRich(c,v)}}
  // Der Trainer wackelt
  if(ps&&(Math.abs(frac-.4)<.5/G.sched.length||Math.abs(frac-.7)<.5/G.sched.length)&&ps.pos>ps.n-Math.max(2,Math.round(ps.n*.2))&&!q.some(x=>x.cid===cid&&x.t==='coach')){q.push({t:'coach',cid,w:2,y:G.y});news('Krise bei '+c.name+' (Platz '+ps.pos+'): Soll '+coachName(c)+' entlassen werden?'+(h.p<50?' Der Aufsichtsrat stimmt ab.':''),'board')}
  // Quartalsbericht
  if(G.step>0&&G.step%13===0&&ps)news('Bericht '+c.name+' ('+h.p+' %): Platz '+ps.pos+' von '+ps.n+', Kontostand '+fmtM(c.money)+', Trainer '+coachName(c)+' (Qualität '+obCq(cid)+')'+(o.goal?', Ziel '+OB_GOALS[o.goal]+(obGoalOk(o.goal,ps)?' – auf Kurs.':' – in Gefahr!'):'.'),'board')}}
function obSeason(){if(!G.own)return;const q=obQ();for(const k in G.own.h){const cid=+k,h=G.own.h[k],c=C(cid);if(!c||!h.o)continue;const o=h.o;
  if(c.cw&&!(cid===G.uc&&!G.jl))c.money-=c.cw;
  if(h.p>=50&&obCan(cid)){c.fb=Math.round(c.fb*OB_PX[o.px][2]);if(o.goal&&o.pos){const ok=obGoalOk(o.goal,o.pos);news('Saisonbilanz '+c.name+': Platz '+o.pos.pos+' – Ziel „'+OB_GOALS[o.goal]+'“ '+(ok?'erreicht.':'verfehlt.'),'board');if(!ok)q.push({t:'keep',cid,w:3,y:G.y})}}
  o.sp=0;o.nos=o.nos.filter(id=>P(id)&&P(id).cl===cid)}}


// ---- Sponsoren, Bandenwerbung, Stadionname ----
const BANNAMES=['Getränke Spritzig','Elektro Funke','Pizzeria Bella Napoli','Fahrschule Vollgas','Autowaschanlage Glanzstück','Bäckerei Knusper','Dachdecker Hoch Hinaus','Steuerbüro Zahlenfuchs','Tankstelle Superplus','Gärtnerei Grünfink','Friseur Schnittig','Schuhhaus Leisetritt','Kfz-Werkstatt Schraube','Brillen Durchblick','Druckerei Tintenklecks','Metzgerei Saftig','Umzüge Muskelkraft','Sanitätshaus Fit','Hotel Zur Post','Spielwaren Kunterbunt'];
const STADNAMES=['Volt AG','Q-Tel','SicherDa','Pixelwerk','Bohnenstark','Rasant Logistik','Hopfenkönig','Weidenglück','Tiefschlaf','Eigenheim','Glanz','Sonnenschein'];
const banSlots=()=>clamp(6+Math.floor(UC().cap/5000),6,20);
function spBase(){const cl=UC(),L=UL();return(Math.pow(1.2,cl.ts-50)*50000+L.tv*1e6*.15)*(1+facE('office','office')*.07+facE('media','media')*.05)*(1+flL()*.02)*(1+.1*stf('mkt'))*(.85+G.fan/100*.3)}
const spVal=(fix,win)=>fix+(win||0)*14;
const spPat=b=>b+Math.floor(Math.min(5,facE('office','office'))/2);
function mkMain(n){const b=spBase()*(.7+R()*.35);const o=Object.assign(mkMainX(n,b),{yrs:ri(1,3),pat:spPat(3),msg:''});o.max=niceRound(spValM(o)*(1.15+R()*.25));return o}
function mkBan(n){const b=spBase()*.015*(.7+R()*.6);return{n,fix:niceRound(b*.85),win:0,yrs:ri(1,3),max:niceRound(b*(1.1+R()*.3)),pat:spPat(2),msg:''}}
function mkStad(n){const b=spBase()*.66*(.7+R()*.5)*(.6+UC().cap/60000);return{n:n+' Arena',fix:niceRound(b*.85),win:0,yrs:ri(3,8),max:niceRound(b*(1.1+R()*.3)),pat:spPat(3),msg:''}}
function mkTaf(n){const lv=TAF_LVL[(G.std&&G.std.tf)||0];const b=spBase()*.035*lv.v*(.7+R()*.5);return{n,fix:niceRound(b*.85),win:0,yrs:ri(1,3),max:niceRound(b*(1.1+R()*.3)),pat:spPat(2),msg:''}}
function stadName(){if(G.stLock&&G.y<G.stLock.until)return G.stLock.n;return G.sp&&G.sp.stad?G.sp.stad.n:(UC().stn||UC().name+' Stadion')}
function sponsorSeason(){
 const s=G.sp;if(!s)return;if(!s.so)s.so=[];
 if(s.main&&s.main.y<G.y){news('Der Vertrag mit Hauptsponsor '+s.main.n+' ist ausgelaufen.','board');s.main=null}
 if(s.stad&&s.stad.y<G.y){news('Der Namensvertrag für das Stadion („'+s.stad.n+'“) ist ausgelaufen.','board');s.stad=null}
 const n=banSlots();s.ban=s.ban.map(b=>b&&b.y<G.y?null:b);while(s.ban.length<n)s.ban.push(null);
 const used=new Set([s.main&&s.main.n,...s.ban.filter(Boolean).map(b=>b.n)]);
 const free=shuffle(SPONSORS.concat(BANNAMES).filter(x=>!used.has(x)));
 s.offers=s.main?[]:free.splice(0,4).map(mkMain);s.bo=free.splice(0,6).map(mkBan);
 s.so=s.stad?[]:shuffle(STADNAMES.slice()).slice(0,3).map(mkStad);
 if(s.taf&&s.taf.y<G.y){news('Der Werbevertrag für die Anzeigetafel ('+s.taf.n+') ist ausgelaufen.','board');s.taf=null}
 s.ao=s.taf?[]:free.splice(0,3).map(mkTaf);
 // Premiumpartner Eder & Steiner GmbH: sehr starker Sponsor, bietet immer mit
 const ES='Eder & Steiner GmbH';const prem=UC().ts>=78;// Premiumpartner nur bei sehr guten Vereinen
 const boost=(o,f)=>spBoost(o,f,prem);
 if(!s.main&&s.offers.length)s.offers.splice(prem?0:ri(0,s.offers.length),0,boost(mkMain(ES),1.8));
 if(!s.stad&&s.stad!==undefined)s.so.splice(prem?0:ri(0,s.so.length),0,boost(mkStad('Eder & Steiner'),1.7));
 if(s.ban.includes(null)&&!s.ban.some(b=>b&&b.n===ES))s.bo.splice(prem?0:ri(0,s.bo.length),0,boost(mkBan(ES),2.2));
 for(const o of [...s.offers,...s.so,...s.bo,...(s.ao||[])])o.exp=G.step+(o.top?ri(6,12):ri(2,9));
}
const SP_ES='Eder & Steiner GmbH';
function spBoost(o,f,prem){if(!prem)return o;const sc=x=>niceRound(x*f);o.fix=sc(o.fix);o.max=sc(o.max);o.win=sc(o.win||0);if(o.eq)for(const k of SP_EU){o.eq[k]=sc(o.eq[k]);o.et[k]=sc(o.et[k])}if(o.me!=null){o.me=sc(o.me);o.po=sc(o.po);o.u20=sc(o.u20)}o.pat+=2;o.top=1;return o}
// Laufender Sponsorenmarkt: Angebote laufen nach einigen Wochen ab, neue Interessenten melden sich
function spWeek(){const s=G.sp;if(!s)return;const now=G.step;const prem=UC().ts>=78;const out=[];
 if(!s.ao)s.ao=[];{const n=banSlots();let add=0;while(s.ban.length<n){s.ban.push(null);add++}if(add)news('Durch den Stadionausbau gibt es '+add+' neue Bandenfläche'+(add>1?'n':'')+' zu vermarkten.','board')}
 for(const[k,lst]of[['m','offers'],['s','so'],['b','bo'],['a','ao']]){const L=s[lst]||(s[lst]=[]);for(const o of L)if(o.exp==null)o.exp=now+ri(1,6);
  const keep=L.filter(o=>o.exp>now);if(k==='m')L.filter(o=>o.exp<=now).forEach(o=>out.push(o.n));s[lst]=keep}
 if(out.length)news((out.length>1?'Die Sponsoren '+out.join(', ')+' haben ihre Angebote':'Der Sponsor '+out[0]+' hat sein Angebot')+' für das Trikot zurückgezogen.','board');
 if(s.main)s.offers=[];if(s.stad)s.so=[];if(s.taf)s.ao=[];if(!s.ban.includes(null))s.bo=[];
 const used=new Set([s.main&&s.main.n,s.stad&&s.stad.n,...s.ban.filter(Boolean).map(b=>b.n),...s.offers.map(o=>o.n),...s.bo.map(o=>o.n),...Object.keys(s.dec||{}).filter(n=>now-s.dec[n]<10)]);
 const pickName=pool=>shuffle(pool.filter(x=>!used.has(x)))[0];
 const add=(lst,o,f)=>{if(o.n===SP_ES||o.n==='Eder & Steiner Arena')spBoost(o,f,prem);o.exp=now+(o.top?ri(5,10):ri(3,9));s[lst].push(o);used.add(o.n);return o};
 const window=G.sched[now]&&(G.sched[now].k==='V'||G.sched[now].k==='W')?1.4:1;
 if(!s.main){const L=s.offers;let tries=L.length<3?3:L.length<5?1:0;while(tries--&&(L.length<2||R()<(L.length<3?.6:.35)*window)){const n=!L.some(o=>o.n===SP_ES)&&R()<.12?SP_ES:pickName(SPONSORS);if(!n)break;const o=add('offers',mkMain(n),1.8);news('Neues Angebot: '+o.n+' möchte Hauptsponsor werden ('+fmtM(o.fix)+' pro Saison).','board')}}
 if(!s.stad){const L=s.so;if(L.length<4&&R()<(L.length<1?.5:.15)){const base=!L.some(o=>o.n==='Eder & Steiner Arena')&&R()<.15?'Eder & Steiner':shuffle(STADNAMES.slice())[0];if(!L.some(o=>o.n===base+' Arena')){const o=add('so',mkStad(base),1.7);news('Neues Angebot für den Stadionnamen: „'+o.n+'“ ('+fmtM(o.fix)+' pro Saison).','board')}}}
 if(!s.taf){const L=s.ao;if(L.length<4&&R()<(L.length<1?.5:.2)){const n=pickName(SPONSORS.concat(BANNAMES));if(n){const o=mkTaf(n);o.exp=now+ri(3,9);L.push(o);used.add(n)}}}
 if(s.ban.includes(null)){const L=s.bo;let tries=L.length<3?2:L.length<7?1:0;while(tries--&&R()<(L.length<3?.7:.3)*window){const n=!L.some(o=>o.n===SP_ES)&&R()<.08?SP_ES:pickName(SPONSORS.concat(BANNAMES));if(!n)break;add('bo',mkBan(n),2.2)}}
}
// Angebot direkt ablehnen; der Sponsor meldet sich ein paar Wochen nicht mehr
function spDecline(k,i){const s=G.sp;const L=spList(k);const o=L[i];if(!o)return'';L.splice(i,1);s.dec=s.dec||{};s.dec[o.n]=G.step;
 if(k==='m'&&!s.main&&!L.length){const used=new Set([o.n,...Object.keys(s.dec)]);const n=shuffle(SPONSORS.filter(x=>!used.has(x)))[0];if(n){const x=mkMain(n);x.exp=G.step+ri(3,8);L.push(x)}}
 return o.n+' – Angebot abgelehnt.'}
const spList=kind=>kind==='m'?G.sp.offers:kind==='s'?G.sp.so:kind==='a'?(G.sp.ao||(G.sp.ao=[])):G.sp.bo;
function signSp(kind,i,fix,win,yrs){if(kind==='s'&&G.stLock&&G.y<G.stLock.until)return{ok:0,msg:'Die Namensrechte sind bis '+G.stLock.until+' an '+G.stLock.sp+' vergeben.'};const s=G.sp;const o=spList(kind)[i];if(!o)return{ok:0};const until=G.y+yrs-1;const lbl=until+'/'+String((until+1)%100).padStart(2,'0');
 if(kind==='b'){const slot=s.ban.indexOf(null);if(slot<0){o.msg='Alle Bandenflächen sind belegt. Baue das Stadion aus, um mehr Werbefläche zu bekommen.';return{ok:0}}
  s.ban[slot]={n:o.n,fix,y:until};s.bo.splice(i,1);news('Bandenwerbung: '+o.n+' zahlt '+fmtM(fix)+' pro Saison bis '+lbl+'.','board');return{ok:1}}
 if(kind==='a'){s.taf={n:o.n,fix,y:until};s.ao=[];news('Anzeigetafel: '+o.n+' wirbt ab sofort für '+fmtM(fix)+' pro Saison bis '+lbl+'.','board');return{ok:1}}
 if(kind==='s'){s.stad={n:o.n,fix,y:until};s.so=[];news('Das Stadion heißt ab sofort „'+o.n+'“ ('+fmtM(fix)+' pro Saison bis '+lbl+').','board');return{ok:1}}
 s.main={n:o.n,fix,win,y:until,eq:o.eq,et:o.et,u20:o.u20||0,me:o.me||0,po:o.po||0};s.offers=[];news('Neuer Hauptsponsor: '+o.n+' ('+fmtM(fix)+' pro Saison + '+fmtM(win)+' je Sieg und Erfolgsprämien).','board');return{ok:1};
}
function negotiate(kind,i,fix,win,yrs){
 const list=spList(kind);const o=list[i];if(!o)return;
 if(kind!=='m')win=0;fix=Math.max(0,Math.round(fix));win=Math.max(0,Math.round(win));
 const want=spVal(fix,win),cur=spVal(o.fix,o.win);const max=o.max*(1+(yrs-o.yrs)*.04);
 if(want<=cur)return signSp(kind,i,fix,win,yrs);
 if(want<=max&&R()<.3+(max-want)/max*5)return signSp(kind,i,fix,win,yrs);
 if(want<=max){o.pat--;o.fix=niceRound(o.fix+(fix-o.fix)*.5);o.win=niceRound(o.win+(win-o.win)*.5);o.yrs=yrs;o.msg='Gegenangebot: '+fmtM(o.fix)+(kind==='m'?' + '+fmtM(o.win)+' je Sieg':'')+'. „Da kommen wir Ihnen entgegen.“'}
 else if(want<=max*1.3){o.pat--;const f=Math.min(max,cur+(max-cur)*.5)/cur;o.fix=niceRound(o.fix*f);o.win=niceRound(o.win*f);o.msg='„Das ist deutlich zu viel.“ Neues Angebot: '+fmtM(o.fix)+(kind==='m'?' + '+fmtM(o.win)+' je Sieg':'')+'.'}
 else{o.pat-=2;o.msg='„Das ist ja unverschämt!“ Der Sponsor ist verärgert.'}
 if(o.pat<=0){list.splice(i,1);news(o.n+' hat die Verhandlungen abgebrochen.','board');return{ok:0,gone:1,msg:o.n+' bricht die Verhandlungen ab.'}}
 return{ok:0,msg:o.msg};
}
// ---- Testspiele in der Vorbereitung ----
function friendlyWeek(st){return null}

// ===== EUROPAPOKALE: Ligaphase (Schweizer Modell), K.-o.-Play-offs, Hin- und Rückspiel, Finale =====
const EU_EV=17; // 8 Ligaphase-Spieltage, PO H/R, AF H/R, VF H/R, HF H/R, Finale
const EU_POS=[.08,.14,.2,.26,.32,.38,.44,.5,.6,.63,.72,.75,.82,.85,.9,.93,1];
const EU_STAGE=['K.-o.-Play-offs','Achtelfinale','Viertelfinale','Halbfinale','Finale'];
function euLbl(i){return i<8?(i+1)+'. Spieltag Ligaphase':['K.-o.-Play-offs, Hinspiel','K.-o.-Play-offs, Rückspiel','Achtelfinale, Hinspiel','Achtelfinale, Rückspiel','Viertelfinale, Hinspiel','Viertelfinale, Rückspiel','Halbfinale, Hinspiel','Halbfinale, Rückspiel','Finale'][i-8]}
function mkGuests(){
 for(const g of GUESTS.split(';')){const[real,c,t]=g.split('|');const h=hash(real);
  const cl={id:G.C.length,name:altClub(real),rn:real,c,lg:-1,t:+t,str:+t,cap:clamp(Math.round((2500+Math.pow(Math.max(0,t-48),2)*48)/500)*500,4000,60000),fb:0,price:25,money:niceRound(2e5+Math.pow(1.18,t-50)*2e5),col:[COLS[h%16],COLS[(h>>>5)%16]],form:pick(['4-4-2','4-3-3','4-2-3-1','4-1-4-1']),tac:{a:0,e:1,s:'kurz'},xi:null,bench:null,sq:[],ts:+t,guest:1};
  if(cl.col[0]===cl.col[1])cl.col[1]=cl.col[0]==='#ffffff'?'#111111':'#ffffff';cl.fb=cl.cap;G.C.push(cl);genSquad(cl,+t,real)}
}
const byReal=n=>G.C.find(c=>c.rn===n);
// Auslosung der Ligaphase: jedes Team trifft q Gegner aus jedem Topf, keine Gegner aus dem eigenen Land
// Heim/Auswärts über einen Euler-Kreis verteilen: jedes Team genau gleich viele Heim- und Auswärtsspiele
function euOrient(ms){const adj={};ms.forEach((m,i)=>{for(const v of m)(adj[v]=adj[v]||[]).push(i)});const used=new Set();
 for(const s0 in adj){const st=[+s0];const path=[];const ptr={};while(st.length){const v=st[st.length-1];const l=adj[v];ptr[v]=ptr[v]||0;while(ptr[v]<l.length&&used.has(l[ptr[v]]))ptr[v]++;
  if(ptr[v]<l.length){const e=l[ptr[v]];used.add(e);const m=ms[e];const w=m[0]===v?m[1]:m[0];m[0]=v;m[1]=w;st.push(w)}else st.pop()}}}
function euDraw(ids,nPots,q,NR){
 const pot={};const sz=ids.length/nPots;ids.forEach((id,i)=>pot[id]=Math.floor(i/sz));
 for(let tries=0;tries<400;tries++){
  const need={},opp={},home={},rounds=[];let strict=tries<300;ids.forEach(id=>{need[id]=Array(nPots).fill(q);opp[id]=new Set();home[id]=0});let ok=true;
  for(let r=0;r<NR&&ok;r++){const free=new Set(ids);const m=[];
   const cand=a=>[...free].filter(b=>b!==a&&!opp[a].has(b)&&need[a][pot[b]]>0&&need[b][pot[a]]>0&&(!strict||C(a).c!==C(b).c));
   while(free.size){let best=null,bc=null;for(const a of free){const c=cand(a);if(!best||c.length<bc.length){best=a;bc=c}if(bc&&bc.length===0)break}
    if(!bc.length){ok=false;break}const b=pick(bc);free.delete(best);free.delete(b);opp[best].add(b);opp[b].add(best);need[best][pot[b]]--;need[b][pot[best]]--;
    let h=best,a=b;if(home[b]<home[best]||(home[b]===home[best]&&R()<.5)){h=b;a=best}home[h]++;m.push([h,a])}
   rounds.push(m)}
  if(ok){euOrient(rounds.flat());return rounds}
 }
 return roundRobin(ids,false).slice(0,NR);
}
function euSetup(lists){
 try{if(G.own){const ks=['cl','el','ecl'];for(let i=0;i<ks.length;i++){const L=lists[ks[i]];if(!L)continue;const mine=L.slice(0,36).filter(id=>ownPct(id)>=50||(id===G.uc&&ownBoss()));if(mine.length<2)continue;
  const keep=mine.sort((a,b)=>(b===G.uc)-(a===G.uc)||C(b).ts-C(a).ts)[0];for(const id of mine){if(id===keep)continue;lists[ks[i]]=lists[ks[i]].filter(x=>x!==id);if(i<2){lists[ks[i+1]]=[id,...lists[ks[i+1]]];news(C(id).name+' darf wegen der Mehrfachbeteiligungs-Regel nicht in der '+EU_NAMES[ks[i]]+' spielen und rückt in die '+EU_NAMES[ks[i+1]]+'.','cup')}else news(C(id).name+' darf wegen der Mehrfachbeteiligungs-Regel nicht in der '+EU_NAMES[ks[i]]+' starten.','cup')}}}}catch(e){}
 G.eu={y:G.y,ev:0,bg:true,cp:{},comps:{}};
 for(const k of['cl','el','ecl']){const ids=lists[k].slice(0,36);const nP=k==='ecl'?6:4,NR=k==='ecl'?6:8;
  const comp={k,n:EU_NAMES[k],ids,rounds:euDraw(ids,nP,k==='ecl'?1:2,NR),r:0,tbl:{},res:[],ko:[],win:null};ids.forEach(id=>comp.tbl[id]=[0,0,0,0,0,0,0]);G.eu.comps[k]=comp}
 sclEuro();const uk=euUserComp();if(uk){G.eu.bg=false;const pz=EU_PRIZE[uk];book('Europapokal',pz.p);news('Wir spielen in der '+EU_NAMES[uk]+'! Startprämie: '+fmtM(pz.p)+'.','cup')}
}
function euInitialLists(){const o={};for(const k in EU_START)o[k]=EU_START[k].map(n=>{const c=byReal(n.replace('*',''));return c?c.id:null}).filter(x=>x!=null);return o}
function euUserComp(){if(!G.eu)return null;for(const k in G.eu.comps)if(G.eu.comps[k].ids.includes(G.uc))return k;return null}
function euTable(comp){return comp.ids.slice().sort((a,b)=>{const x=comp.tbl[a],y=comp.tbl[b];return y[6]-x[6]||(y[4]-y[5])-(x[4]-x[5])||y[4]-x[4]||C(b).ts-C(a).ts})}
function euCp(id,pts){const c=C(id).c;if(!EU_ALLOC[c])return;const cp=G.eu.cp;cp[c]=(cp[c]||0)+pts}
// K.-o.-Runden aufbauen
function euPrepare(i){
 for(const k in G.eu.comps){const comp=G.eu.comps[k];
  if(i>=8&&comp.ko.length===0){const tb=euTable(comp);comp.final=tb;const ties=[];
   for(let g=0;g<4;g++){const s=shuffle([tb[14-2*g],tb[15-2*g]]),u=shuffle([tb[16+2*g],tb[17+2*g]]);for(let j=0;j<2;j++)ties.push({h:u[j],a:s[j],g,l1:null,l2:null,w:null})}
   comp.ko.push({st:0,ties});euDrawNews(comp,ties,0);
   tb.slice(8,24).forEach(id=>{if(id===G.uc)book('Europapokal',EU_PRIZE[k].st[0])});
   if(tb.slice(24).includes(G.uc))news('Aus in der Ligaphase der '+comp.n+' (Platz '+(tb.indexOf(G.uc)+1)+').','cup');}
  const need=i>=16?4:i>=14?3:i>=12?2:i>=10?1:0;
  while(comp.ko.length&&comp.ko.length-1<need){const last=comp.ko[comp.ko.length-1];if(last.ties.some(t=>t.w==null))break;const st=last.st+1;let ties=[];
   if(st===1){const tb=comp.final;const W=g=>last.ties.filter(t=>t.g===g).map(t=>t.w);const seeds=[];
    for(let g=0;g<4;g++){const w=shuffle(W(g));seeds.push([tb[2*g],w[0]],[tb[2*g+1],w[1]])}
    const ord=[0,7,3,4,1,6,2,5];ties=ord.map(s=>({h:seeds[s][1],a:seeds[s][0],l1:null,l2:null,w:null}))}
   else{const w=last.ties.map(t=>t.w);for(let j=0;j<w.length;j+=2){const[a,b]=R()<.5?[w[j],w[j+1]]:[w[j+1],w[j]];ties.push({h:a,a:b,l1:null,l2:null,w:null})}}
   comp.ko.push({st,ties});euDrawNews(comp,ties,st);
   if(ties.some(t=>t.h===G.uc||t.a===G.uc))book('Europapokal',EU_PRIZE[k].st[st]||0);
  }
 }
}
function euDrawNews(comp,ties,st){const t=ties.find(t=>t.h===G.uc||t.a===G.uc);if(!t||G.jl)return;const o=t.h===G.uc?t.a:t.h;news('Auslosung '+comp.n+', '+EU_STAGE[st]+': Wir treffen auf '+C(o).name+(st===4?' (Finale).':' – '+(t.h===G.uc?'Hinspiel zu Hause.':'Hinspiel auswärts.')),'cup')}
function euLeg(i){return i<8?null:i===16?'F':(i%2===0?1:2)}
function euUserFixture(i){
 euPrepare(i);const k=euUserComp();if(!k)return null;const comp=G.eu.comps[k];
 if(i<8){if(comp.r!==i||i>=comp.rounds.length)return null;const m=comp.rounds[i].find(m=>m[0]===G.uc||m[1]===G.uc);return m?{h:m[0],a:m[1],cup:false,eu:k}:null}
 const stg=comp.ko[Math.min(4,Math.floor((i-8)/2))];if(!stg)return null;const t=stg.ties.find(t=>(t.h===G.uc||t.a===G.uc)&&t.w==null);if(!t)return null;
 const lg=euLeg(i);if(lg==='F')return{h:t.h,a:t.a,cup:true,neutral:true,eu:k};if(lg===1)return{h:t.h,a:t.a,cup:false,eu:k};return{h:t.a,a:t.h,cup:true,agg:[t.l1[1],t.l1[0]],eu:k};
}
function euResult(k,h,a,gh,ga){const u=h===G.uc||a===G.uc;
 if(gh>ga){euCp(h,2)}else if(ga>gh){euCp(a,2)}else{euCp(h,1);euCp(a,1)}
 if(u){const me=h===G.uc?gh:ga,them=h===G.uc?ga:gh;const pz=EU_PRIZE[k];if(me>them)book('Europapokal',pz.w);else if(me===them)book('Europapokal',pz.d);
  G.conf=clamp(G.conf+(me>them?2:me<them?-1:0),0,100);G.fan=clamp(G.fan+(me>them?3:me<them?-1:0),0,100)}}
// Ein Europapokal-Termin für alle drei Wettbewerbe
function euEvent(i,userRes){try{return euEvent0(i,userRes)}finally{EU_K=null}}
function euEvent0(i,userRes){
 euPrepare(i);const lg=euLeg(i);
 for(const k in G.eu.comps){const comp=G.eu.comps[k];EU_K=k;
  if(i<8){if(comp.r!==i||i>=comp.rounds.length)continue;const out=[];
   for(const[h,a]of comp.rounds[i]){const r=(userRes&&(h===G.uc||a===G.uc))?userRes:preRes(h,a)||simMatch(h,a);for(const x of [h,a])if(!HU(x)&&C(x))C(x).money+=EU_TVL[k];const x=comp.tbl[h],y=comp.tbl[a];
    x[0]++;y[0]++;x[4]+=r.gh;x[5]+=r.ga;y[4]+=r.ga;y[5]+=r.gh;if(r.gh>r.ga){x[1]++;y[3]++;x[6]+=3}else if(r.gh<r.ga){y[1]++;x[3]++;y[6]+=3}else{x[2]++;y[2]++;x[6]++;y[6]++}
    euResult(k,h,a,r.gh,r.ga);out.push([h,a,r.gh,r.ga])}
   comp.res.push(out);comp.r++;continue}
  const stg=comp.ko[Math.min(4,Math.floor((i-8)/2))];if(!stg)continue;
  for(const t of stg.ties){if(t.w!=null)continue;const mine=t.h===G.uc||t.a===G.uc;
   if(lg===1){const r=(userRes&&mine)?userRes:preRes(t.h,t.a)||simMatch(t.h,t.a);t.l1=[r.gh,r.ga];euResult(k,t.h,t.a,r.gh,r.ga)}
   else if(lg===2){const r=(userRes&&mine)?userRes:preRes(t.a,t.h)||simMatch(t.a,t.h,{cup:true,agg:[t.l1[1],t.l1[0]]});t.l2=[r.gh,r.ga,r.pens];euResult(k,t.a,t.h,r.gh,r.ga);
    const ta=t.l1[1]+r.gh,th=t.l1[0]+r.ga;t.w=ta>th?t.a:th>ta?t.h:(r.pens&&r.pens[0]>r.pens[1]?t.a:t.h);euCp(t.w,1);
    if(mine)news(t.w===G.uc?'Weiter in der '+comp.n+': '+EU_STAGE[stg.st]+' überstanden!':'Aus in der '+comp.n+' ('+EU_STAGE[stg.st]+').','cup')}
   else if(lg==='F'){const r=(userRes&&mine)?userRes:preRes(t.h,t.a)||simMatch(t.h,t.a,{cup:true,neutral:true});t.l1=[r.gh,r.ga,r.pens];t.w=r.gh>r.ga?t.h:r.ga>r.gh?t.a:(r.pens[0]>r.pens[1]?t.h:t.a);comp.win=t.w;euCp(t.w,2);
    news(C(t.w).name+' gewinnt die '+comp.n+'!','cup');if(t.w===G.uc){book('Europapokal',EU_PRIZE[k].win);G.conf=clamp(G.conf+15,0,100);G.fan=clamp(G.fan+15,0,100);G.mrep=clamp(G.mrep+12,0,100)}}}
 }
 EU_K=null;G.eu.ev=i+1;
 // nächste K.-o.-Runde gleich nach Rundenende auslosen, damit der Gegner im Kalender steht
 if(i+1<EU_EV)euPrepare(i+1);
}
function euUserAlive(){const k=euUserComp();if(!k)return false;const comp=G.eu.comps[k];if(G.eu.ev<8)return true;if(comp.win!=null||G.eu.ev>=EU_EV)return false;
 euPrepare(G.eu.ev);const tb=comp.final||euTable(comp);
 for(const st of comp.ko)for(const t of st.ties)if(t.h===G.uc||t.a===G.uc){if(t.w==null)return true;if(t.w!==G.uc)return false}
 return tb.indexOf(G.uc)<8||comp.ko.some(st=>st.ties.some(t=>t.w===G.uc));
}
// Stand eines beliebigen Vereins in Liga, Pokal und Europapokal (für Jobangebote während der Saison)
function euAliveOf(id){if(!G.eu)return null;const k=Object.keys(G.eu.comps).find(k=>G.eu.comps[k].ids.includes(id));if(!k)return null;const comp=G.eu.comps[k];
 if(comp.win===id)return[k,'win'];if(comp.win!=null||G.eu.ev>=EU_EV)return[k,'out'];if(G.eu.ev<8)return[k,'in'];
 for(const st of comp.ko)for(const t of st.ties)if(t.h===id||t.a===id){if(t.w==null)return[k,'in'];if(t.w!==id)return[k,'out']}
 const tb=comp.final||euTable(comp);if(!comp.ko.length)return[k,tb.indexOf(id)<24?'in':'out'];return[k,tb.indexOf(id)<8||comp.ko.some(st=>st.ties.some(t=>t.w===id))?'in':'out']}
function clubNow(id){const c=C(id);const L=G.L[c.lg];if(!L||!G.sched||G.uc==null||G.ended||G.step>=G.sched.length)return null;const x=L.tbl[id]||[0,0,0,0,0,0,0];if(!x[0])return null;
 const o={pos:table(L).indexOf(id)+1,n:L.ids.length,sp:x[0],pts:x[6],gd:x[4]-x[5]};
 if(G.cup&&G.cup.c===c.c)o.cup=G.cup.win===id?'win':G.cup.alive.includes(id)?'in':'out';
 try{const e=euAliveOf(id);if(e)o.eu=e}catch(err){}return o}
function euDropSteps(){G.eu.bg=true;for(let s=G.sched.length-1;s>=G.step;s--)if(G.sched[s].k==='E')G.sched.splice(s,1)}
function euBackground(frac){if(!G.eu||!G.eu.bg)return;while(G.eu.ev<EU_EV&&EU_POS[G.eu.ev]<=frac+1e-9)euEvent(G.eu.ev,null)}
function euFinish(){while(G.eu&&G.eu.ev<EU_EV)euEvent(G.eu.ev,null)}
// ---------- UEFA-5-Jahres-Wertung ----------
// Startwerte für 2021/22–2025/26: angelehnt an die echte Länderwertung (gerundete Näherung)
const EU_COEF0={ENG:[21.7,23.0,29.6,25.4,25.0],ITA:[15.7,22.4,21.0,21.9,20.0],ESP:[18.4,17.6,16.6,19.2,18.6],GER:[18.6,17.6,19.4,17.5,17.0],FRA:[18.3,13.1,19.1,13.6,16.0],NED:[19.1,12.5,13.6,13.3,12.5],BEL:[8.2,15.6,12.6,8.6,10.0],AUT:[9.6,8.2,9.5,7.3,8.5],SUI:[8.0,7.0,6.0,7.5,7.0]};
// Startplätze nach Rang (alle Meister der Top 10 starten direkt in der Ligaphase)
const EU_ACCESS=[['CL','CL','CL','CL','EL','cup:EL','ECLQ'],['CL','CL','CL','CL','EL','cup:EL','ECLQ'],['CL','CL','CL','CL','EL','cup:EL','ECLQ'],['CL','CL','CL','CL','EL','cup:EL','ECLQ'],
 ['CL','CL','CL','CLQ','EL','cup:ELQ','ECLQ'],['CL','CL','CLQ','cup:EL','ELQ','ECLQ'],['CL','CLQ','cup:EL','ELQ','ECLQ'],['CL','CLQ','cup:ELQ','ECLQ','ECLQ'],['CL','cup:ELQ','ECLQ','ECLQ']];
function coefInit(){if(!G.coefH){G.coefH={};for(let i=0;i<5;i++){const y=2021+i;G.coefH[y]={};for(const c in EU_COEF0)G.coefH[y][c]=EU_COEF0[c][i]}}return G.coefH}
function coefSeason(){const comps=G.eu?G.eu.comps:{};const cp=G.eu?G.eu.cp:{};const o={};for(const c in EU_ALLOC){const n=Object.values(comps).reduce((s,x)=>s+x.ids.filter(id=>C(id).c===c).length,0);o[c]=n?Math.round((cp[c]||0)/n*1.6*1000)/1000:0}return o}
function coefYears(){const H=coefInit();return Object.keys(H).map(Number).sort((a,b)=>b-a).slice(0,5)}
function coefRank(){const H=coefInit();const ys=coefYears();return Object.keys(EU_ALLOC).map(c=>({c,tot:Math.round(ys.reduce((s,y)=>s+((H[y]||{})[c]||0),0)*1000)/1000})).sort((a,b)=>b.tot-a.tot)}
function coefClose(){const H=coefInit();if(H[G.y])return;const mine=UC()&&UC().c;const r0=coefRank().findIndex(x=>x.c===mine);H[G.y]=coefSeason();
 const ks=Object.keys(H).map(Number).sort((a,b)=>b-a);ks.slice(8).forEach(y=>delete H[y]);
 const rk=coefRank();const r1=rk.findIndex(x=>x.c===mine);if(r1>=0&&mine){const co=COUNTRIES.find(x=>x.c===mine);news('UEFA-5-Jahres-Wertung: '+(co?co.n:mine)+' steht auf Platz '+(r1+1)+(r0>=0&&r0!==r1?(r1<r0?' (+'+(r0-r1)+')':' ('+(r0-r1)+')'):'')+(n=>' – '+n+(n===1?' direkter Startplatz':' direkte Startplätze')+' in der Champions League.')(EU_ACCESS[Math.min(r1,EU_ACCESS.length-1)].filter(x=>x==='CL').length),'cup')}}
// Qualifikation für die nächste Saison nach der aktuellen Zugangsliste (inkl. zwei Zusatzplätzen für die besten Verbände)
function euQualify(){
 const taken=new Set(),L={cl:[],el:[],ecl:[]},Q=[];const put=(k,id)=>{if(id==null||taken.has(id))return;taken.add(id);L[k].push(id)};
 const comps=G.eu?G.eu.comps:{};if(comps.cl&&comps.cl.win!=null)put('cl',comps.cl.win);if(comps.el&&comps.el.win!=null)put('cl',comps.el.win);if(comps.ecl&&comps.ecl.win!=null)put('el',comps.ecl.win);
 const cp=G.eu?G.eu.cp:{};const nClubs=c=>Math.max(1,Object.values(comps).reduce((s,x)=>s+x.ids.filter(id=>C(id).c===c).length,0));
 const eps=Object.keys(EU_ALLOC).sort((a,b)=>(cp[b]||0)/nClubs(b)-(cp[a]||0)/nClubs(a)).slice(0,2);try{coefClose()}catch(e){console.error(e)}const rank=coefRank().map(x=>x.c);
 for(const c in EU_ALLOC){const L1=G.L.find(X=>X.c===c&&X.t===1);if(!L1)continue;let tb=table(L1);if(L1.split){autPlayoff(L1);if(L1.po){const w=L1.po.w;tb=tb.filter(id=>id!==w);tb.splice(2,0,w)}}let slots=(EU_ACCESS[Math.min(Math.max(0,rank.indexOf(c)),EU_ACCESS.length-1)]||EU_ALLOC[c]).slice();
  if(eps.includes(c)){const n=slots.filter(s=>s==='CL').length;slots.splice(n,0,'CL')}
  let pi=0;const next=()=>{while(pi<tb.length&&taken.has(tb[pi]))pi++;return tb[pi++]};
  for(const s of slots){let id;if(s.startsWith('cup:')){const cw=(G.cup&&G.cup.c===c&&G.cup.win!=null&&!taken.has(G.cup.win))?G.cup.win:null;id=cw!=null?cw:next();
    const kind=s.slice(4);if(kind.endsWith('Q'))Q.push([id,kind]),taken.add(id);else put(kind.toLowerCase(),id);continue}
   id=next();if(s.endsWith('Q')){Q.push([id,s]);taken.add(id)}else put(s.toLowerCase(),id)}}
 const lvl={CLQ:70,ELQ:64,ECLQ:58};const down={CLQ:'el',ELQ:'ecl',ECLQ:null};
 for(const[id,q]of Q){const win=R()<1/(1+Math.exp(-(C(id).ts-lvl[q])/3));const k=win?q.slice(0,-1).toLowerCase():down[q];if(k)L[k].push(id);
  if(id===G.uc)news(win?'Qualifikation geschafft: Wir spielen nächste Saison in der '+EU_NAMES[k]+'!':(k?'Qualifikation verpasst – es geht in die '+EU_NAMES[k]+'.':'In der Qualifikation zur Conference League ausgeschieden.'),'cup')}
 const guests=G.C.filter(c=>c.guest&&!taken.has(c.id)&&!Q.some(x=>x[0]===c.id)).sort((a,b)=>(b.ts+gauss()*3)-(a.ts+gauss()*3)).map(c=>c.id);
 for(const k of['cl','el','ecl']){while(L[k].length>36){const w=L[k].sort((a,b)=>C(b).ts-C(a).ts).pop();if(k==='cl')L.el.unshift(w);else if(k==='el')L.ecl.unshift(w)}while(L[k].length<36&&guests.length)L[k].push(guests.shift())}
 if(L.ecl.length<36){const extra=G.C.filter(c=>!c.guest&&EU_ALLOC[c.c]&&G.L[c.lg].t===1&&!L.cl.includes(c.id)&&!L.el.includes(c.id)&&!L.ecl.includes(c.id)).sort((a,b)=>b.ts-a.ts);while(L.ecl.length<36&&extra.length)L.ecl.push(extra.shift().id)}
 for(const k of['cl','el','ecl']){const hold=k==='cl'&&comps.cl?comps.cl.win:null;L[k].sort((a,b)=>(b===hold)-(a===hold)||C(b).ts-C(a).ts)}
 return L;
}

// ===== NATIONALMANNSCHAFTEN, EM- & WM-QUALIFIKATION, ENDRUNDEN =====
const NT_ID=1e5;const NTQ={TW:3,AV:3,IV:4,DM:2,ZM:3,OM:2,FL:3,ST:3};
const NTN=code=>G.ntx&&G.ntx[code]!=null?C(G.ntx[code]):null;
function ntInit(){
 G.NTA=[];G.NP={};G.ntx={};
 NATIONS.split(';').forEach((s,i)=>{const[c,n,conf,rt]=s.split('|');const h=hash(n+'x');
  const t={id:NT_ID+i,code:c,name:n,conf,rt:+rt,nat:1,col:[COLS[h%16],COLS[(h>>>5)%16]],form:pick(['4-3-3','4-2-3-1','4-4-2','3-5-2']),tac:{a:0,e:1,s:'kurz'},sq:[],xi:null,bench:null,ts:+rt};
  if(t.col[0]===t.col[1])t.col[1]=t.col[0]==='#ffffff'?'#111111':'#ffffff';G.NTA.push(t);G.ntx[c]=t.id});
 G.int={comp:{},hist:[{t:'WM 2026',w:G.ntx.ESP,f:G.ntx.ARG,s:'1:0 n.V.'}],last:null};
 ntSelectAll();
}
function mkNP(code,pos,rt){const pool=NPS[NATPOOL[code]||NT_EXTRAPOOL[code]||'ENG'];
 const p={id:NEXTP++,f:pick(pool[0]),l:pick(pool[1]),n:code,p:pos,a:ri(21,32),s:clamp(Math.round(rt-3+gauss()*3-(pos==='TW'?1:0)),20,95),pt:0,fo:0,fi:100,mo:70,c:0,w:0,cl:-4,inj:0,sus:0,tl:0,st:[0,0,0,0,0,0,0],ct:[0,0]};p.pt=p.s;G.NP[p.id]=p;return p}
function ntSelectAll(){
 const by={};for(const id in G.P){const p=G.P[id];if(p.cl<0)continue;(by[p.n]=by[p.n]||[]).push(p)}
 for(const id in G.NP){const p=G.NP[id];(by[p.n]=by[p.n]||[]).push(p)}
 for(const t of G.NTA){const pool=(by[t.code]||[]).filter(p=>p.inj<=0);const sq=[];
  for(const pos in NTQ){const need=NTQ[pos];const c=pool.filter(p=>p.p===pos);const good=c.filter(p=>p.s>=t.rt-10).length;
   for(let k=good;k<need;k++)c.push(mkNP(t.code,pos,t.rt));c.sort((a,b)=>b.s-a.s);sq.push(...c.slice(0,need).map(p=>p.id))}
  t.sq=sq;if(G.ntj&&t.id===G.ntj.id)ntjApply(t);t.ts=teamStr(t)}
}
function ntCalled(){return UC().sq.map(P).filter(p=>G.NTA.some(t=>t.sq.includes(p.id)))}
const ntConf=c=>G.NTA.filter(t=>t.conf===c);
// ---- Hilfen für Gruppen und K.-o.-Spiele
function ntGroup(ids,dbl){const g={ids,fx:roundRobin(ids,dbl),tbl:{},res:[],r:0};ids.forEach(id=>g.tbl[id]=[0,0,0,0,0,0,0]);return g}
function ntPlayRound(g,r,o){if(r>=g.fx.length)return;const out=[];for(const[h,a]of g.fx[r]){const m=simMatch(h,a,Object.assign({nat:1},o||{}));addRes(g,h,a,m.gh,m.ga);out.push([h,a,m.gh,m.ga])}g.res[r]=out}
function ntTie(a,b,o){const m=simMatch(a,b,Object.assign({nat:1,cup:true},o||{}));const w=m.gh!==m.ga?(m.gh>m.ga?a:b):(m.pens[0]>m.pens[1]?a:b);return{a,b,s:[m.gh,m.ga,m.pens],w}}
function ntTwoLeg(h,a){const l1=simMatch(h,a,{nat:1});const l2=simMatch(a,h,{nat:1,cup:true,agg:[l1.ga,l1.gh]});const ta=l1.ga+l2.gh,th=l1.gh+l2.ga;const w=ta>th?a:th>ta?h:(l2.pens[0]>l2.pens[1]?a:h);return{a:h,b:a,s:[l1.gh,l1.ga],s2:[l2.gh,l2.ga,l2.pens],w}}
function ntDrawGroups(teams,sizes,sep){
 // teams nach Stärke sortiert; Töpfe der Reihe nach auf Gruppen verteilen; sep = Teams, die getrennt sein müssen
 const nG=sizes.length;
 for(let tries=0;tries<300;tries++){const gs=sizes.map(()=>[]);let ok=true;let i=0;
  for(let pot=0;i<teams.length&&ok;pot++){const take=sizes.filter(s=>s>pot).length;const potT=shuffle(teams.slice(i,i+take));i+=take;
   const slots=shuffle([...sizes.keys()].filter(g=>sizes[g]>pot));
   for(const t of potT){const gi=slots.findIndex(g=>gs[g].every(x=>!NT_BAN.some(([p,q])=>(C(x).code===p&&C(t).code===q)||(C(x).code===q&&C(t).code===p)))&&!(sep&&sep(t)&&gs[g].some(sep)));
    if(gi<0){ok=false;break}gs[slots[gi]].push(t);slots.splice(gi,1)}}
  if(ok)return gs}
 const gs=sizes.map(()=>[]);teams.forEach((t,i)=>gs[i%nG].push(t));return gs;
}
const byTs=(a,b)=>C(b).ts-C(a).ts;
// ---- Gruppenqualifikation (EM und UEFA-WM): 12 Gruppen zu 4/5 Teams, Hin- und Rückspiel
function ntQualiGroups(teams,hostSep){const n=teams.length;const n5=Math.max(0,n-48);const sizes=[...Array(12)].map((_,i)=>i>=12-n5?5:4);
 teams.sort(byTs);return ntDrawGroups(teams,sizes,hostSep?(id=>hostSep.includes(C(id).code)):null).map(ids=>ntGroup(ids,true))}
function ntRunnersUp(groups){return groups.map(g=>{const tb=table(g);const ru=tb[1];const fifth=g.ids.length===5?tb[4]:null;let pts=0,gf=0,ga=0;
 g.res.flat().forEach(m=>{if(!m)return;const[h,a,x,y]=m;if(fifth!=null&&(h===fifth||a===fifth))return;if(h===ru){gf+=x;ga+=y;pts+=x>y?3:x===y?1:0}else if(a===ru){gf+=y;ga+=x;pts+=y>x?3:x===y?1:0}});return{id:ru,pts,gd:gf-ga,gf}}).sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf).map(x=>x.id)}
// ---- Endrunde: Gruppen + K.-o.
function ntTournament(kind,year,teams,hosts){
 const nG=kind==='WM'?12:6;const sz=[...Array(nG)].fill(4);
 teams.sort((a,b)=>(hosts.includes(C(b).code)-hosts.includes(C(a).code))||byTs(a,b));
 let gs;if(kind==='WM'){for(let t=0;t<200;t++){gs=ntDrawGroups(teams,sz,null);if(gs.every(g=>{const c={};g.forEach(id=>c[C(id).conf]=(c[C(id).conf]||0)+1);return Object.entries(c).every(([k,v])=>v<=(k==='UEFA'?2:1))}))break}}
 else gs=ntDrawGroups(teams,sz,null);
 return{k:kind.toLowerCase(),t:kind+' '+year,y:year,groups:gs.map(ids=>ntGroup(ids,false)),ko:[],md:0,win:null,hosts};
}
function ntBest3(groups,n){return groups.map((g,gi)=>{const tb=table(g);const id=tb[2];const x=g.tbl[id];return{id,gi,p:x[6],d:x[4]-x[5],f:x[4]}}).sort((a,b)=>b.p-a.p||b.d-a.d||b.f-a.f).slice(0,n)}
function ntPair(A,B,gof){// A gegen B paaren, möglichst nicht aus derselben Gruppe
 for(let t=0;t<200;t++){const b=shuffle(B.slice());if(A.every((a,i)=>gof(a)!==gof(b[i])))return A.map((a,i)=>[a,b[i]])}return A.map((a,i)=>[a,B[i]])}
function ntKOStart(T){
 const gof={};T.groups.forEach((g,gi)=>g.ids.forEach(id=>gof[id]=gi));const g=id=>gof[id];
 const W=T.groups.map(x=>table(x)[0]),RU=T.groups.map(x=>table(x)[1]);
 const sortW=arr=>arr.slice().sort((a,b)=>{const x=T.groups[g(a)].tbl[a],y=T.groups[g(b)].tbl[b];return y[6]-x[6]||(y[4]-y[5])-(x[4]-x[5])||y[4]-x[4]});
 let pairs;
 if(T.k==='wm'){const th=ntBest3(T.groups,8).map(x=>x.id);const w=sortW(W),ru=sortW(RU);
  pairs=ntPair(w.slice(0,8),th,g).concat(ntPair(w.slice(8),ru.slice(0,4),g));const rest=ru.slice(4);pairs=pairs.concat(ntPair(rest.slice(0,4),rest.slice(4),g))}
 else{const th=ntBest3(T.groups,4).map(x=>x.id);const w=sortW(W),ru=sortW(RU);
  pairs=ntPair(w.slice(0,4),th,g).concat(ntPair(w.slice(4),ru.slice(0,2),g)).concat(ntPair(ru.slice(2,4),ru.slice(4),g))}
 // in Turnierbaum-Reihenfolge bringen: starke Seeds verteilen
 const order=[];const n=pairs.length;const L=[],Rr=[];pairs.forEach((p,i)=>(i%2?Rr:L).push(p));order.push(...L,...Rr.reverse());
 T.ko.push({nm:T.k==='wm'?'Sechzehntelfinale':'Achtelfinale',ties:order.map(([a,b])=>({a,b,s:null,w:null}))});
}
function ntKONext(T){const last=T.ko[T.ko.length-1];const w=last.ties.map(t=>t.w);const ties=[];for(let i=0;i<w.length;i+=2)ties.push({a:w[i],b:w[i+1],s:null,w:null});
 const names={16:'Achtelfinale',8:'Viertelfinale',4:'Halbfinale',2:'Finale'};T.ko.push({nm:names[w.length]||'Runde',ties})}
function ntPlayKO(T){const st=T.ko[T.ko.length-1];for(const t of st.ties){if(t.w!=null)continue;const r=ntTie(t.a,t.b,{neutral:true});t.s=r.s;t.w=r.w}
 if(st.nm==='Halbfinale'&&T.k==='wm'){const lo=st.ties.map(t=>t.w===t.a?t.b:t.a);T.p3={a:lo[0],b:lo[1],s:null,w:null}}
 if(st.nm==='Finale'){T.win=st.ties[0].w;const f=st.ties[0];const lo=f.w===f.a?f.b:f.a;G.int.hist.unshift({t:T.t,w:T.win,f:lo,s:(f.w===f.a?f.s[0]+':'+f.s[1]:f.s[1]+':'+f.s[0])+(f.s[2]?' i.E.':'')});
  news((T.k==='wm'?'Weltmeister':'Europameister')+': '+C(T.win).name+'!','cup')}}
// Turnier-Ereignisse in der Sommervorbereitung
function ntTournEvent(T,e){
 if(e<3){T.groups.forEach(g=>ntPlayRound(g,e,{neutral:true}));T.md=e+1;if(e===2)ntKOStart(T);return}
 const st=T.ko[T.ko.length-1];if(st.ties.every(t=>t.w!=null)){if(st.nm==='Finale')return;ntKONext(T)}
 ntPlayKO(T);if(T.p3&&T.ko[T.ko.length-1].nm==='Finale'&&T.p3.w==null){const r=ntTie(T.p3.a,T.p3.b,{neutral:true});T.p3.s=r.s;T.p3.w=r.w}
}
// ---- Qualifikationen anlegen
function ntCreateEMQ(year){const hosts=EM_HOSTS[year]||[];const special=year===2028;
 const teams=ntConf('UEFA').filter(t=>special||!hosts.includes(t.code)).map(t=>t.id);
 G.int.comp.emq={k:'emq',t:'EM '+year+' – Qualifikation',y:year,groups:ntQualiGroups(teams,special?hosts.concat(['NIR']):null),md:0,q:null,po:null,hosts,special};
 news('Die Gruppen der '+G.int.comp.emq.t+' wurden ausgelost.','info');
}
function ntCreateWMQ(year){const hosts=WM_HOSTS[year]||[];
 const ue=ntConf('UEFA').filter(t=>!hosts.includes(t.code)).map(t=>t.id);const sa=ntConf('CONMEBOL').filter(t=>!hosts.includes(t.code)).map(t=>t.id);
 const sag=ntGroup(sa,true);
 G.int.comp.wmq={k:'wmq',t:'WM '+year+' – Qualifikation',y:year,groups:ntQualiGroups(ue,null),sa:sag,slot:0,q:null,po:null,hosts};
 news('Die Gruppen der '+G.int.comp.wmq.t+' wurden ausgelost.','info');
}
// EM-Quali: Spieltag md (1..10); 5er-Gruppen ab MD1, 4er-Gruppen ab MD5
function ntEMQmd(md){const c=G.int.comp.emq;if(!c)return;c.groups.forEach(g=>{const r=g.ids.length===5?md-1:md-5;if(r>=0)ntPlayRound(g,r)});c.md=md}
function ntEMQfinish(){const c=G.int.comp.emq;const W=c.groups.map(g=>table(g)[0]);const RU=ntRunnersUp(c.groups);const direct=W.concat(RU.slice(0,8));
 let hostSpots=[];if(c.special){hostSpots=c.hosts.map(h=>G.ntx[h]).filter(id=>!direct.includes(id)).sort(byTs).slice(0,2)}
 const left=24-20-hostSpots.length-(c.special?0:c.hosts.length);const ru=RU.slice(8).filter(id=>!hostSpots.includes(id));
 const taken=new Set(direct.concat(hostSpots));const nl=ntConf('UEFA').map(t=>t.id).filter(id=>!taken.has(id)&&!ru.includes(id)&&!c.hosts.includes(C(id).code)).sort(byTs);
 c.q=direct.concat(hostSpots).concat(c.special?[]:c.hosts.map(h=>G.ntx[h]));
 let po;if(left===4){const r4=ru.slice(-4);const n4=nl.slice(0,8-r4.length);po={two:true,ties:r4.map((r,i)=>({h:n4[i],a:r,s:null,w:null}))}}
 else{const need=left*4;const tm=ru.slice(0,need).concat(nl).slice(0,need).sort(byTs);po={two:false,paths:[...Array(left)].map((_,p)=>{const t=[tm[p],tm[need-1-p],tm[left+p],tm[need-1-left-p]];return{t,sf:null,f:null,w:null}})}}
 c.po=po;news('EM-Qualifikation beendet: '+c.q.length+' Teams direkt bei der Endrunde, '+left+' Plätze über die Play-offs im März.','info');
}
function ntEMPO(){const c=G.int.comp.emq;if(!c||!c.po)return;const po=c.po;
 if(po.two){po.ties.forEach(t=>{const r=ntTwoLeg(t.h,t.a);t.s=r.s;t.s2=r.s2;t.w=r.w;c.q.push(r.w)})}
 else po.paths.forEach(p=>{const s1=ntTie(p.t[0],p.t[1]),s2=ntTie(p.t[2],p.t[3]);p.sf=[s1,s2];const f=ntTie(s1.w,s2.w);p.f=f;p.w=f.w;c.q.push(f.w)});
 news('EM-Play-offs gespielt. Das Teilnehmerfeld der Endrunde steht.','info');
}
// WM-Quali: Spieltags-Slots 0..15
function ntWMQslot(s){const c=G.int.comp.wmq;if(!c)return;const slot=(r,R)=>Math.floor(r*16/R);
 c.groups.forEach(g=>{const R0=g.fx.length;for(let r=0;r<R0;r++)if(6+Math.floor(r*10/R0)===s)ntPlayRound(g,r)});
 const R1=c.sa.fx.length;for(let r=0;r<R1;r++)if(slot(r,R1)===s)ntPlayRound(c.sa,r);c.slot=s+1}
function ntWMQfinish(){const c=G.int.comp.wmq;const hosts=c.hosts;const hid=hosts.map(h=>G.ntx[h]).filter(x=>x!=null);
 const hostsBy=conf=>hosts.filter(h=>C(G.ntx[h])&&C(G.ntx[h]).conf===conf).length;
 const W=c.groups.map(g=>table(g)[0]);const RU=ntRunnersUp(c.groups);
 const uePO=WM_SLOTS.UEFA-hostsBy('UEFA')-12;const taken=new Set(W.concat(hid));
 const nl=ntConf('UEFA').map(t=>t.id).filter(id=>!taken.has(id)&&!RU.includes(id)).sort(byTs);
 const need=uePO*4;const tm=RU.concat(nl).slice(0,need).sort(byTs);
 const paths=[...Array(Math.max(0,uePO))].map((_,p)=>({t:[tm[p],tm[need-1-p],tm[uePO+p],tm[need-1-uePO-p]],sf:null,f:null,w:null}));
 const q=W.concat(hid);const icp=[];
 const saT=table(c.sa);const saD=WM_SLOTS.CONMEBOL-hostsBy('CONMEBOL');q.push(...saT.slice(0,saD));icp.push(...saT.slice(saD,saD+WM_ICP.CONMEBOL));
 for(const conf of['CAF','AFC','CONCACAF','OFC']){const cand=ntConf(conf).filter(t=>!hosts.includes(t.code)).sort((a,b)=>(b.ts+gauss()*4)-(a.ts+gauss()*4)).map(t=>t.id);const d=WM_SLOTS[conf]-hostsBy(conf);q.push(...cand.slice(0,d));icp.push(...cand.slice(d,d+WM_ICP[conf]))}
 c.q=q;c.po={paths,icp:icp.sort(byTs),icpRes:null};news('WM-Qualifikation beendet: '+q.length+' Teams direkt qualifiziert.','info');
}
function ntWMPO(){const c=G.int.comp.wmq;if(!c||!c.po)return;c.po.paths.forEach(p=>{const s1=ntTie(p.t[0],p.t[1]),s2=ntTie(p.t[2],p.t[3]);p.sf=[s1,s2];const f=ntTie(s1.w,s2.w);p.f=f;p.w=f.w;c.q.push(f.w)});
 const ic=c.po.icp;if(ic.length>=6){const s1=ntTie(ic[2],ic[5],{neutral:true}),s2=ntTie(ic[3],ic[4],{neutral:true});const f1=ntTie(ic[0],s1.w,{neutral:true}),f2=ntTie(ic[1],s2.w,{neutral:true});c.po.icpRes=[s1,s2,f1,f2];c.q.push(f1.w,f2.w)}
 news('WM-Play-offs gespielt. Das Teilnehmerfeld der Endrunde steht.','info');
}
// Testländerspiele (Herbst ohne Qualifikation)
function ntFriendlies(ex){const ids=shuffle(G.NTA.filter(t=>!ex||!ex.has(t.id)).map(t=>t.id));const out=[];for(let i=0;i+1<ids.length;i+=2){const m=simMatch(ids[i],ids[i+1],{nat:1});out.push([ids[i],ids[i+1],m.gh,m.ga])}G.int.fr=out}
// ---- Kalender: was passiert in welcher Länderspielpause / im Sommer
function ntPhase(){return((G.y%4)+4)%4}
function ntWindowLabel(w){const ph=ntPhase();const em=G.y+(ph===2?2:1),wm=G.y+(ph===0?2:1);const ed=G.y+'/'+String((G.y+1)%100).padStart(2,'0');
 if(ph===2)return w==='mar'?'EM '+em+' – Qualifikation (1./2. Spieltag) · Nations League: Viertelfinale und Play-offs':'Nations League '+ed+' – Ligaphase';
 if(ph===0&&w!=='mar')return 'Nations League '+ed+' – Ligaphase · WM '+wm+' – Qualifikation (Südamerika)';
 if(ph===0)return 'WM '+wm+' – Qualifikation · Nations League: Viertelfinale und Play-offs';
 if(ph===3)return w==='mar'?'EM '+em+' – Play-offs':'EM '+em+' – Qualifikation';
 if(ph===0)return 'WM '+wm+' – Qualifikation';return w==='mar'?'WM '+wm+' – Play-offs':'WM '+wm+' – Qualifikation'}
function ntWindow(w){ntSelectAll();const ph=ntPhase();const called=ntCalled();natBonus(called);
 const nlW={sep:[1,2],oct:[3,4],nov:[5,6]}[w];
 if((ph===2||ph===0)&&nlW){if(!G.int.comp.nl||G.int.comp.nl.y!==G.y||!Object.keys(G.int.comp.nl.groups||{}).length)nlCreate(G.y);nlW.forEach(nlMd);if(w==='nov')nlFinishGroups();ntFriendlies(new Set(ntConf('UEFA').map(t=>t.id)))}
 if((ph===2||ph===0)&&w==='mar')nlMarch();
 if(ph===2){if(w==='mar')[1,2].forEach(ntEMQmd)}
 else if(ph===3){if(w==='sep')[5,6].forEach(ntEMQmd);else if(w==='oct')[7,8].forEach(ntEMQmd);else if(w==='nov'){[9,10].forEach(ntEMQmd);ntEMQfinish()}else ntEMPO()}
 else if(ph===0){const m={sep:[0,1],oct:[2,3],nov:[4,5],mar:[6,7]}[w];m.forEach(ntWMQslot)}
 else{if(w==='sep')[10,11].forEach(ntWMQslot);else if(w==='oct')[12,13].forEach(ntWMQslot);else if(w==='nov'){[14,15].forEach(ntWMQslot);ntWMQfinish()}else ntWMPO()}
 G.int.last={lbl:ntWindowLabel(w),called:called.map(p=>p.id)};ntjStamp(G.int.last.lbl);
 return G.int.last;
}
// Sommer (Vorbereitungswoche wk 0..5): Juni-Spieltage bzw. EM/WM-Endrunde
function ntSummerSetup(){const ph=ntPhase();G.int.summer=null;
 if(ph===2&&G.y>2026){const y=G.y;const c=G.int.comp.wmq;if(c&&c.q){ntSelectAll();G.int.comp.wm=ntTournament('WM',y,c.q.slice(0,48),WM_HOSTS[y]||[]);G.int.summer={k:'wm',plan:[[0,1],[2,3],[4],[5],[6],[7,8]]}}}
 if(ph===0){const y=G.y;const c=G.int.comp.emq;if(c&&c.q){ntSelectAll();G.int.comp.em=ntTournament('EM',y,c.q.slice(0,24),EM_HOSTS[y]||[]);G.int.summer={k:'em',plan:[[0,1],[2],[3],[4],[5],[6]]}}}
 if(ph===3)G.int.summer={k:'emq',plan:[[3,4],['nl:sf'],['nl:f']]};
 if(ph===1)G.int.summer={k:'wmq',plan:[[8,9],['nl:sf'],['nl:f']]};
 // neue Qualifikationen anlegen
 if(ph===2)ntCreateEMQ(G.y+2);if(ph===0)ntCreateWMQ(G.y+2);
}
function ntSummerWeek(wk){const s=G.int.summer;if(!s||!s.plan[wk])return null;ntSelectAll();const called=ntCalled();natBonus(called);
 for(const e of s.plan[wk]){if(typeof e==='string'){nlFinals(e.split(':')[1]);continue}if(s.k==='emq')ntEMQmd(e);else if(s.k==='wmq')ntWMQslot(e);else{const T=G.int.comp[s.k];if(s.k==='wm'){if(e<3)ntTournEvent(T,e);else if(e===8){if(T.p3&&T.p3.w==null){const r=ntTie(T.p3.a,T.p3.b,{neutral:true});T.p3.s=r.s;T.p3.w=r.w}ntTournEvent(T,8)}else ntTournEvent(T,e)}else ntTournEvent(T,e)}}
 const nlE=s.plan[wk].find(e=>typeof e==='string');const lbl=nlE?(G.int.comp.nl?G.int.comp.nl.t:'Nations League')+(nlE==='nl:sf'?' – Halbfinale':' – Finale und Spiel um Platz 3'):s.k==='emq'?'EM-Qualifikation (Juni)':s.k==='wmq'?'WM-Qualifikation (Juni)':G.int.comp[s.k].t;
 G.int.last={lbl,called:called.map(p=>p.id)};ntjStamp(lbl);
 if(G.ntj&&(s.k==='em'||s.k==='wm')){const T=G.int.comp[s.k];if(T&&T.win!=null&&!T.ntjDone&&G.ntj.until.k===s.k&&G.ntj.until.y===T.y){T.ntjDone=1;ntjEval(T)}}
 return G.int.last}
function ntSeasonEnd(){for(const id in G.NP){const p=G.NP[id];p.a++;if(p.a>=31)p.s-=ri(0,2);if(p.a>=35)delete G.NP[id]}}

// Probelauf: welche Länderspiele hat das eigene Nationalteam in diesem Schritt? (Zustand wird danach zurückgesetzt)
function ntjStepFn(){const st=G.sched[G.step];if(!G.ntj||G.mp||!st)return null;if(st.k==='N')return()=>ntWindow(st.w);if(st.k==='V'&&G.int.summer&&G.int.summer.plan[st.w])return()=>{friendlyWeek(st);ntSummerWeek(st.w)};return null}
function ntjPeek(){const fn=ntjStepFn();if(!fn)return null;const snap=JSON.stringify({G,NEXTP});const R0=R;const seed=(Math.random()*2147483647)|0;let rec=[];
 R=mulb(seed);NTJ_REC=[];try{G.int.wl=[];fn();rec=NTJ_REC}catch(e){console.error(e);rec=[]}finally{NTJ_REC=null;R=R0;const o=JSON.parse(snap);G=o.G;NEXTP=o.NEXTP}
 return{st:G.step,seed,fx:rec,res:[]}}
function ntjXI(t){const lay=formOf(t);const pool=t.sq.map(P).filter(p=>p&&avail(p));const xi=Array(11).fill(null),used=new Set();
 const cur=(t.hum&&t.xi&&t.xi.length===11)?t.xi:null;if(cur)cur.forEach((id,i)=>{const p=P(id);if(p&&t.sq.includes(id)&&avail(p)&&!used.has(id)){xi[i]=id;used.add(id)}});
 lay.forEach((sl,i)=>{if(xi[i]!=null)return;let b=null,bv=-1;for(const p of pool){if(used.has(p.id))continue;const v=peff(p,sl[0]);if(v>bv){bv=v;b=p.id}}xi[i]=b;if(b!=null)used.add(b)});
 return xi}
// ---------- Nationaltrainer (zusätzlich zum Verein; nur die 13 Länder mit Liga) ----------
function ntjNeed(t){return Math.round(25+(t.rt-70)*2.4)}
function ntjWage(t){return niceRound(1.5e5+(t.rt-70)*5e4)}
function ntjNextT(t){for(let y=G.y+1;y<=G.y+5;y++){const ph=((y%4)+4)%4;if(ph===0&&t.conf==='UEFA')return{k:'em',y};if(ph===2)return{k:'wm',y}}return{k:'wm',y:G.y+4}}
function ntjGoal(t,k){const rk=G.NTA.filter(x=>x.conf===t.conf).sort((a,b)=>b.ts-a.ts).findIndex(x=>x.id===t.id);const r=t.conf==='UEFA'?rk:rk*1.6;
 if(r<=1)return 4;if(r<=4)return 8;if(r<=9)return k==='wm'?32:16;return 0}
function ntjGoalTxt(g,k){if(!g)return 'Qualifikation schaffen';if((k==='em'&&g===16)||(k==='wm'&&g===32))return 'Gruppenphase überstehen';return {16:'Achtelfinale erreichen',8:'Viertelfinale erreichen',4:'Halbfinale erreichen',2:'Finale erreichen'}[g]||'Turnier spielen'}
function ntjTName(u){return (u.k==='em'?'EM ':'WM ')+u.y}
function ntjEligible(){const J=G.ntj;if(!J)return[];const out=[];for(const id in G.P){const p=G.P[id];if(p.n===J.code&&p.cl>=0)out.push(p)}for(const id in G.NP){const p=G.NP[id];if(p.n===J.code)out.push(p)}return out.sort((a,b)=>b.s-a.s)}
function ntjValid(p,code){return p&&p.n===code&&(G.NP[p.id]||p.cl>=0)}
function ntjApply(t){const J=G.ntj;if(J.form&&FORM[J.form])t.form=J.form;if(J.tac)t.tac=Object.assign({},J.tac);
 if(!J.sq)return;const auto=t.sq.slice();const ok=J.sq.filter(id=>{const p=P(id);return ntjValid(p,t.code)&&!(p.inj>0)}).slice(0,26);
 for(const id of auto){if(ok.length>=18)break;if(!ok.includes(id))ok.push(id)}t.sq=ok}
function ntjStamp(lbl){const J=G.ntj;if(!J||!J.log)return;const nw=J.log.filter(x=>!x.l);if(!nw.length)return;const me=J.id;
 nw.forEach(x=>{x.l=lbl;const my=x.h===me?x.gh:x.ga,ot=x.h===me?x.ga:x.gh;const o=C(x.h===me?x.a:x.h);
  news('Länderspiel ('+lbl+'): '+C(me).name+' – '+o.name+' '+my+':'+ot+(x.p?' i.E. '+(x.h===me?x.p[0]+':'+x.p[1]:x.p[1]+':'+x.p[0]):'')+(my>ot||(x.p&&(x.h===me?x.p[0]>x.p[1]:x.p[1]>x.p[0]))?' – Sieg!':my===ot?'':' – Niederlage.'),'nat')});
 if(J.log.length>60)J.log=J.log.slice(-60);
 const t=C(me);for(const id of t.sq){const p=P(id);if(p&&p.cl===G.uc&&!G.jl)p.mo=clamp((p.mo||70)+2,0,100)}}
function ntjSeason(){if(G.mp||!G.NTA)return;const J=G.ntj;
 if(J&&J.until.y===G.y){const T=G.int.comp[J.until.k];if(!T||T.y!==G.y||!T.groups.some(g=>g.ids.includes(J.id))){G.mrep=clamp((G.mrep||30)-5,0,100);ntjEnd('Die '+ntjTName(J.until)+' findet ohne '+C(J.id).name+' statt – der Verband trennt sich von dir.','Qualifikation verpasst')}}
 if(G.ntj||(G.ntjo&&G.ntjo.y===G.y))return;G.ntjo=null;
 const cand=COUNTRIES.map(c=>G.ntx[c.c]!=null?C(G.ntx[c.c]):null).filter(t=>t&&ntjNeed(t)<=(G.mrep||30)&&!(G.ntjNo&&G.ntjNo[t.code]>=G.y-1));
 if(!cand.length||R()>.45)return;cand.sort((a,b)=>b.rt-a.rt);const t=R()<.6?cand[0]:pick(cand);const u=ntjNextT(t);
 G.ntjo={y:G.y,code:t.code,id:t.id,w:ntjWage(t),until:u,goal:ntjGoal(t,u.k)};
 news('Der Verband von '+t.name+' bietet dir den Posten als Nationaltrainer an – zusätzlich zu deinem Job im Verein. Details unter Nationalteams.','board')}
function ntjAccept(){const o=G.ntjo;if(!o)return 'Das Angebot gilt nicht mehr.';if(G.mp)return 'In der gemeinsamen Karriere nicht möglich.';
 G.ntj={code:o.code,id:o.id,w:o.w,until:o.until,goal:o.goal,y0:G.y,sq:null,form:null,tac:null,log:[]};G.ntjo=null;G.mrep=clamp((G.mrep||30)+2,0,100);
 news('Du bist neuer Nationaltrainer von '+C(o.id).name+' – Vertrag bis zur '+ntjTName(o.until)+'. Ziel: '+ntjGoalTxt(o.goal,o.until.k)+'.','board');return ''}
function ntjDecline(){const o=G.ntjo;if(!o)return;(G.ntjNo=G.ntjNo||{})[o.code]=G.y;news('Du sagst dem Verband von '+C(o.id).name+' ab.','board');G.ntjo=null}
function ntjEnd(msg,res){const J=G.ntj;if(!J)return;(G.ntjh=G.ntjh||[]).unshift({code:J.code,y0:J.y0,y1:G.y,res});const t=C(J.id);t.form=t.form||'4-4-2';delete t.hum;t.xi=null;t.bench=null;G.ntj=null;G.ntjPre=null;news(msg,'board')}
function ntjQuit(){if(!G.ntj)return;G.mrep=clamp((G.mrep||30)-3,0,100);ntjEnd('Du trittst als Nationaltrainer von '+C(G.ntj.id).name+' zurück.','Rücktritt')}
function ntjLvl(T,id){let lvl=T.groups.reduce((s,g)=>s+g.ids.length,0);T.ko.forEach(st=>{if(st.ties.some(x=>x.a===id||x.b===id))lvl=st.ties.length*2});if(T.win===id)lvl=1;return lvl}
function ntjEval(T){const J=G.ntj;const id=J.id,t=C(id);const lvl=ntjLvl(T,id);const g=J.goal;const ok=!g||lvl<=g;
 const res=lvl===1?(T.k==='wm'?'Weltmeister':'Europameister'):lvl===2?'Finale':lvl===4?'Halbfinale':lvl===8?'Viertelfinale':lvl===16?'Achtelfinale':lvl===32?'Sechzehntelfinale':'Vorrunde';
 G.mrep=clamp((G.mrep||30)+(lvl===1?15:lvl<=4?7:ok?4:-3),0,100);
 if(lvl===1){const b=niceRound(J.w*.75);try{pvIn(b,'Titelprämie Verband')}catch(e){}news('🏆 '+t.name+' ist '+res+' – mit dir als Nationaltrainer! Der Verband zahlt dir '+fmtM(b)+' Prämie.','cup')}
 if(ok){(G.ntjh=G.ntjh||[]).unshift({code:J.code,y0:J.y0,y1:G.y,res:T.t+': '+res,ok:1});const u=ntjNextT(t);J.until=u;J.goal=ntjGoal(t,u.k);J.w=niceRound(J.w*1.1);J.y0=G.y;
  news('Ziel erreicht ('+T.t+': '+res+'). Der Verband verlängert mit dir bis zur '+ntjTName(u)+' – neues Ziel: '+ntjGoalTxt(J.goal,u.k)+'.','board')}
 else ntjEnd('Bei der '+T.t+' war im '+res+' Schluss – Ziel verfehlt ('+ntjGoalTxt(g,T.k)+'). Der Verband verlängert deinen Vertrag nicht.',T.t+': '+res)}

if(typeof module!=='undefined')module.exports={};


// ---------- Stadion: Tribünen, Preise, Flutlicht ----------
// [Schlüssel, Name, Preisfaktor zum Ligaschnitt, Baukosten pro Platz, überdacht]
const nfE=n=>Math.round(n).toLocaleString('de-DE');
const STD_CAT=[['steh_o','Stehplätze, unüberdacht',.6,500,0],['steh_d','Stehplätze, überdacht',.75,800,1],['sitz_o','Sitzplätze, unüberdacht',.9,900,0],['sitz_d','Sitzplätze, überdacht',1.15,1300,1],['loge','Logenplätze (überdacht)',5,6000,1]];
const STD_ROOF={steh_o:'steh_d',sitz_o:'sitz_d'};
// Anzeigetafel: Ausbaustufen (Größe in m², Kosten, Bauzeit, Wert für Sponsoren, Zuschauer-Bonus)
const TAF_LVL=[{n:'Ziffern-Anzeigetafel',m:6,c:0,w:0,v:1,att:0},{n:'LED-Anzeigetafel',m:24,c:250000,w:4,v:1.7,att:.01},{n:'Videowand',m:60,c:900000,w:6,v:2.6,att:.02},{n:'Zwei Videowände',m:120,c:2200000,w:8,v:3.8,att:.03},{n:'Videowürfel 360°',m:220,c:5500000,w:10,v:5.5,att:.045}];
function tafBuild(){const st=std();st.tf=st.tf||0;if(st.tf>=TAF_LVL.length-1)return 'Die Anzeigetafel ist schon voll ausgebaut.';if(st.tfb)return 'An der Anzeigetafel wird schon gebaut.';
 const n=TAF_LVL[st.tf+1];if(UC().money<n.c)return 'Dafür fehlt das Geld. Vielleicht ein Kredit?';book('Stadionausbau',-n.c);st.tfb={w:n.w};return ''}
const FL_LVL=[{lux:0,c:0,w:0},{lux:400,c:200000,w:4},{lux:800,c:500000,w:5},{lux:1200,c:1100000,w:6},{lux:1600,c:2400000,w:7},{lux:2000,c:5000000,w:8}];
const flNeed=()=>{const t=UL().t;return t===1?3:t===2?2:1};
const FL_EURO=4;
const flL=()=>G.std&&G.std.cl===G.uc?G.std.fl:2;
function stdInit(){
 const cl=UC(),t=UL().t,c=cl.c;const cap=cl.cap;
 let sh;
 if(['ENG','ESP','FRA','USA','KSA','ITA'].includes(c))sh=t===1?{steh_o:0,steh_d:0,sitz_o:.12,sitz_d:.85,loge:.03}:{steh_o:0,steh_d:.05,sitz_o:.4,sitz_d:.53,loge:.02};
 else if(['BRA','ARG'].includes(c))sh=t===1?{steh_o:.15,steh_d:.05,sitz_o:.45,sitz_d:.33,loge:.02}:{steh_o:.35,steh_d:0,sitz_o:.45,sitz_d:.19,loge:.01};
 else sh=t===1?{steh_o:.03,steh_d:.25,sitz_o:.08,sitz_d:.62,loge:.02}:t===2?{steh_o:.12,steh_d:.2,sitz_o:.2,sitz_d:.47,loge:.01}:{steh_o:.3,steh_d:.15,sitz_o:.25,sitz_d:.3,loge:0};
 const cap0={};let sum=0;for(const[k]of STD_CAT){cap0[k]=k==='loge'?Math.round(cap*sh[k]/10)*10:Math.round(cap*sh[k]/50)*50;sum+=cap0[k]}
 cap0.sitz_d+=cap-sum;
 const pr={};const L=UL();for(const[k,,m]of STD_CAT)pr[k]=Math.max(3,Math.round(L.pr*m));
 G.std={cl:G.uc,c:cap0,pr,fl:clamp(flNeed()+(cl.ts>75?1:0),1,5),b:null,fb:null,last:null};
 if(G.build){G.std.b={k:'sitz_d',s:G.build.s,w:G.build.w};G.build=null}
 stdSync();
}
function std(){if(!G.std||G.std.cl!==G.uc)stdInit();return G.std}
function stdSync(){const s=G.std,cl=UC();let cap=0,rv=0;for(const[k]of STD_CAT){cap+=s.c[k];rv+=s.c[k]*s.pr[k]}cl.cap=cap;cl.price=cap?Math.max(1,Math.round(rv/cap)):10}
const stdCold=()=>{const f=G.step/Math.max(1,G.sched.length);return f>.3&&f<.72};
// Zuschauer je Block. mult: Pokal/Europa-Zuschlag
// Eintrittspreise je Wettbewerb: L = Meisterschaft, P = Pokal, E = Europapokal
const STD_COMP={L:['Meisterschaft',1],P:['Pokal',1.1],E:['Europapokal',1.35]};
function stdPr(c){const s=std();if(!c||c==='L'||!STD_COMP[c])return s.pr;if(!s.prc)s.prc={};if(!s.prc[c]){s.prc[c]={};for(const[k]of STD_CAT)s.prc[c][k]=Math.max(1,Math.round(s.pr[k]*STD_COMP[c][1]))}return s.prc[c]}
function stdGate(opp,mult,comp,useDk){
 const s=std(),cl=UC(),L=UL();const PR=stdPr(comp),cf=STD_COMP[comp]?STD_COMP[comp][1]:1;const mood=.55+G.fan/100*.6;const oppF=opp?1+(C(opp).ts-cl.ts)/60:1;
 const nx=s.nbx;const nov=nx?Math.max(0,.15-.05*(G.y-nx.y0)):0;const site=nx?(NB_SITE[nx.site]||[])[4]||0:0;const D=cl.fb*mood*oppF*(1+.02*s.fl)*(1+TAF_LVL[s.tf||0].att)*(1+.05*stf('tix')+.03*stf('fb')+.012*facE('fan','zone')+.015*facE('fan','park'))*(mult||1)*(1+nov+site)*(nx&&nx.mode==='fert'?.96:1);const cold=stdCold()&&!(nx&&nx.pk.heiz);const awF=G.nb&&G.nb.away?Math.min(1,nbAwayCap()/Math.max(1,cl.cap)):1;
 const out={by:{},tot:0,rev:0,dk:0};const dkc=useDk?dkCur():null;
 for(const[k,,m,,cov]of STD_CAT){const cp=s.c[k];if(!cp){out.by[k]=0;continue}
  const ref=L.pr*m*cf;const w=cov?1:cold?.8:.95;const el=k==='loge'?1.5:1.25;const pres=k==='loge'?(.5+cl.ts/120)*(nx&&nx.pk.biz?1.2:1)*(1+site):1;
  let a=Math.round(clamp(D*awF*(cp/cl.cap)*Math.pow(ref/PR[k],el)*w*pres,0,cp*awF));
  // Dauerkarten: Inhaber sitzen fix im Stadion und zahlen an der Kasse nichts mehr
  const dh=dkc?Math.min(dkc.sold[k]||0,Math.floor(cp*awF)):0;let walk=a;if(dh){walk=Math.round(clamp(a-dh*.85,0,cp*awF-dh));a=dh+walk;out.dk+=dh}
  out.by[k]=a;out.tot+=a;out.rev+=walk*PR[k]}
 return out}
// ---- Dauerkarten: Vorverkauf in den 6 Wochen der Sommervorbereitung ----
const DK_SH={steh_o:.66,steh_d:.66,sitz_o:.55,sitz_d:.6,loge:.8};
const dkHomeN=()=>Math.max(1,Math.round(((UL()||{}).fx||[]).length/2)||17);
const dkSingle=k=>stdPr('L')[k]*dkHomeN();
function dkDefPr(k){return Math.max(10,Math.round(dkSingle(k)*(k==='loge'?.9:.8)/5)*5)}
const dkOpen=()=>{const d=dkCur(),st=G.sched&&G.sched[G.step];return !!(d&&d.st!=='done'&&st&&st.k==='V'&&!G.ended)};
function dkCur(){if(G.uc==null||!G.std)return null;const d=G.dk;if(d&&d.cl===G.uc&&d.y===G.y)return d;
 const s=std();const old=d&&d.cl===G.uc?d:null;
 const nd={cl:G.uc,y:G.y,pr:{},q:{},sold:{},wl:{},wk:{},rev:0,st:'pre',prev:old?{sold:old.sold,pr:old.pr}:null,ren:null};
 for(const[k]of STD_CAT){nd.pr[k]=old&&old.pr[k]?old.pr[k]:dkDefPr(k);nd.q[k]=old&&old.q&&old.q[k]!=null?old.q[k]:k==='loge'?80:k.startsWith('steh')?60:50;nd.sold[k]=0;nd.wl[k]=0}
 G.dk=nd;return nd}
function dkSucc(){const h=(G.hist||[])[0];let f=1;if(h&&h.uc===G.uc){f=h.pos===1?1.15:h.ok?1.05:.9;if(h.cup===G.uc)f+=.05}if(typeof euUserComp==='function'&&euUserComp())f+=.08;const nx=std().nbx;if(nx&&G.y===nx.y0)f+=.12;return f}
function dkRen(k){const d=dkCur();if(!d.prev||!d.prev.sold[k])return 0;const up=d.prev.pr[k]?d.pr[k]/d.prev.pr[k]-1:0;return clamp(.55+G.fan/250+(dkSucc()-1)-Math.max(0,up)*1.3,.3,.96)}
function dkTarget(k){const d=dkCur(),s=std();if(!s.c[k]||!d.pr[k])return 0;const base=stdGate(null,1,'L').by[k]||0;
 const ratio=dkSingle(k)*.8/d.pr[k];const pf=Math.min(1.6,Math.pow(ratio,k==='loge'?1.2:1.8));const mood=.6+G.fan/100*.5;
 let T=base*DK_SH[k]*pf*mood*dkSucc()*(1+.08*stf('tix'));if(d.prev&&d.prev.sold[k])T=Math.max(T,d.prev.sold[k]*dkRen(k));return Math.round(T)}
const dkCap=k=>{const d=dkCur();return Math.floor((std().c[k]||0)*(d.q[k]||0)/100)};
function dkWeek(stp){const d=dkCur();if(!d||d.st==='done')return;if(!stp||stp.k!=='V'){dkClose();return}d.st='open';
 let n=0,rv=0;const left=Math.max(1,6-stp.w);const first=!d.wk.s;d.wk.s=1;
 for(const[k]of STD_CAT){if(!std().c[k])continue;const T=dkTarget(k),cap=dkCap(k),want=Math.min(T,cap);let sell=0;
  if(first&&d.prev&&d.prev.sold[k])sell=Math.min(cap,Math.round(d.prev.sold[k]*dkRen(k)))-d.sold[k];
  sell=Math.max(sell,Math.round((want-d.sold[k])*(left<=1?1:.35)));sell=clamp(sell,0,cap-d.sold[k]);
  d.sold[k]+=sell;n+=sell;rv+=sell*d.pr[k];d.wl[k]=d.sold[k]>=cap&&T>cap?T-cap:0}
 if(first&&d.prev){let a=0,b=0;for(const k in d.prev.sold){a+=d.prev.sold[k]||0;b+=Math.min(d.prev.sold[k]||0,d.sold[k]||0)}d.ren=a?b/a:null}
 if(rv>0){book('Dauerkarten',rv);d.rev+=rv}
 const tot=Object.values(d.sold).reduce((x,y)=>x+y,0);
 if(n>0&&stp.w<5)news('Dauerkarten: '+nfE(n)+' diese Woche verkauft, insgesamt '+nfE(tot)+' ('+fmtM(d.rev)+').','stadium');
 if(stp.w>=5)dkClose()}
function dkClose(){const d=dkCur();if(!d||d.st==='done')return;d.st='done';let a=0,b=0,wl=0;
 for(const[k]of STD_CAT){a+=d.sold[k]*d.pr[k];b+=d.sold[k]*dkSingle(k);wl+=d.wl[k]||0}
 const tot=Object.values(d.sold).reduce((x,y)=>x+y,0);if(!tot){return}
 const disc=b?1-a/b:0;const df=clamp(Math.round((disc-.15)*25),-5,3);G.fan=clamp(G.fan+df,0,100);d.fanD=df;
 news('Dauerkartenverkauf beendet: '+nfE(tot)+' Dauerkarten, '+fmtM(d.rev)+' Einnahmen'+(wl?', '+nfE(wl)+' Fans auf der Warteliste':'')+'.'+(df>0?' Die Fans loben die fairen Preise.':df<0?' Die Fans schimpfen über die Preise.':''),'stadium')}
function stdSeatCost(k){const c=STD_CAT.find(x=>x[0]===k)[3];return Math.round(c*(1+UC().cap/150000))}
function stdRoofCost(k){return Math.round((k==='steh_o'?450:550)*(1+UC().cap/150000))}
const stdWeeks=(k,s)=>Math.round(k==='loge'?3+s/60:3+s/700);
function stdBuild(k,s,roof){const st=std();if(st.b)return 'Es läuft schon ein Tribünenausbau.';
 if(roof&&st.c[k]<s)s=st.c[k];if(s<=0)return 'Hier gibt es nichts zu überdachen.';
 const cost=s*(roof?stdRoofCost(k):stdSeatCost(k));if(UC().money<cost)return 'Dafür fehlt das Geld. Vielleicht ein Kredit?';
 book('Stadionausbau',-cost);st.b={k,s,w:roof?Math.round(2+s/1500):stdWeeks(k,s),roof:!!roof};return ''}
function flBuild(){const st=std();if(st.fl>=5)return 'Das Flutlicht ist schon voll ausgebaut.';if(st.fb)return 'Am Flutlicht wird schon gebaut.';
 const n=FL_LVL[st.fl+1];if(UC().money<n.c)return 'Dafür fehlt das Geld. Vielleicht ein Kredit?';book('Stadionausbau',-n.c);st.fb={w:n.w};return ''}
function stdWeek(homeKind){const st=std(),cl=UC();const nm=k=>STD_CAT.find(x=>x[0]===k)[1];
 if(st.b){st.b.w--;if(st.b.w<=0){const b=st.b;st.b=null;
   if(b.roof){const s=Math.min(b.s,st.c[b.k]);st.c[b.k]-=s;st.c[STD_ROOF[b.k]]+=s;cl.fb+=s*.05;news('Überdachung fertig: '+nfE(s)+' '+nm(b.k).split(',')[0]+' sind jetzt überdacht.','stadium')}
   else{st.c[b.k]+=b.s;cl.fb+=b.s*.6;news('Stadionausbau abgeschlossen: '+nfE(b.s)+' neue '+nm(b.k)+'!','stadium')}
   stdSync()}}
 if(st.fb){st.fb.w--;if(st.fb.w<=0){st.fb=null;st.fl++;news('Das neue Flutlicht strahlt mit '+nfE(FL_LVL[st.fl].lux)+' Lux!','stadium')}}
 if(st.tfb){st.tfb.w--;if(st.tfb.w<=0){st.tfb=null;st.tf=(st.tf||0)+1;news('Neue Anzeigetafel: '+TAF_LVL[st.tf].n+' ('+TAF_LVL[st.tf].m+' m²) ist in Betrieb!','stadium')}}
 if(st.tf)book('Anzeigetafel (Unterhalt)',-Math.round(TAF_LVL[st.tf].c*.0015));
 book('Stadionunterhalt',-Math.round((cl.cap*1.2+st.c.loge*4)*(st.nbx&&st.nbx.pk.solar?.7:1)));if(st.nbx&&st.nbx.pk.museum)book('Stadionmuseum',Math.round(cl.fb*.6+G.fan*150));if(homeKind&&G.nb&&G.nb.away)book('Ausweichstadion (Miete)',-niceRound(nbAwayCap()*3));if(st.fl)book('Flutlicht',-Math.round(st.fl*1500));
 if(homeKind){const need=homeKind==='E'?Math.max(FL_EURO,flNeed()):flNeed();
  if(st.fl<need){const fine=niceRound((UL().tv*1e6*.01+20000)*(need-st.fl));book('Lizenzauflagen',-fine);G.conf=clamp(G.conf-1,0,100);
   if(!st.warn||st.warn!==G.y){st.warn=G.y;news('Unser Flutlicht erfüllt die Auflagen nicht ('+nfE(FL_LVL[st.fl].lux)+' statt '+nfE(FL_LVL[need].lux)+' Lux). Bei jedem Heimspiel wird eine Strafe fällig.','board')}}}}

// ---------- Vertragsboni ----------
const BONI=[['hg','Handgeld','einmalig bei Unterschrift'],['se','Startelfprämie','je Spiel in der Startelf'],['pkt','Punkteprämie','je Punkt, wenn im Spieltagskader'],['tor','Torbonus','je Tor'],['vor','Vorlagenbonus','je Vorlage'],['zn','Zu-null-Bonus','je Spiel ohne Gegentor (Torwart und Abwehr)'],['kl','Nichtabstiegsprämie','wenn der Verein nicht absteigt'],['meist','Meisterschaftsprämie','bei Meistertitel'],['pok','Pokalprämie','bei Pokalsieg'],['int','Prämie internationale Plätze','bei Qualifikation für den Europapokal'],['nat','Nationalspieler-Prämie','einmalig bei der ersten Einberufung']];
const BON_G={ST:[.38,.14],FL:[.2,.2],OM:[.2,.24],ZM:[.08,.12],DM:[.04,.07],AV:[.03,.09],IV:[.04,.02],TW:[0,0]};
// Erwartete Werte pro Saison für einen Spieler (für die Bewertung durch den Berater)
function bonusExp(p){const n=Math.max(20,(UL().fx||[]).length||34)+4;const cl=UC();const xi=p.s>=cl.ts-3?.8:p.s>=cl.ts-8?.5:.2;const g=BON_G[p.p]||[0,0];
 const o=spOdds();const nt=NTN(p.n);const natP=p.natp?0:nt&&p.s>=nt.rt-6?.4:nt&&p.s>=nt.rt-12?.1:.01;
 return{se:n*xi,pkt:n*(xi+(1-xi)*.6)*1.4,tor:n*xi*g[0],vor:n*xi*g[1],zn:['TW','IV','AV'].includes(p.p)?n*xi*.3:0,kl:o.kl,meist:o.me,pok:o.po,int:o.q.cl+o.q.el+o.q.ecl,nat:natP}}
function bonusVal(p,bo,yrs){if(!bo)return 0;const ex=bonusExp(p);let v=(bo.hg||0)*1.1/Math.max(1,yrs)+akVal(p,bo.ak)-Math.round(wageFor(p)*.04*(+bo.opt||0));for(const k in ex)v+=(bo[k]||0)*ex[k]*.85;return Math.round(v)}
function cleanBo(bo,p){const o={};if(!bo)return o;for(const[k]of BONI){const v=Math.max(0,Math.round(+bo[k]||0));if(v&&!(k==='zn'&&!['TW','IV','AV'].includes(p.p)))o[k]=v}const ak=Math.round(+bo.ak||0);if(ak>0)o.ak=Math.max(ak,niceRound(pval(p)*.75));const op=clamp(Math.round(+bo.opt||0),0,2);if(op)o.opt=op;return o}
function bonusSeason(kind){let tot=0;for(const id of UC().sq){const p=P(id);if(!p||!p.bo||!p.bo[kind])continue;tot+=p.bo[kind];p.bp=(p.bp||0)+p.bo[kind]}if(tot){book('Spielerprämien',-tot);news({kl:'Nichtabstiegsprämien',meist:'Meisterschaftsprämien',pok:'Pokalprämien',int:'Prämien für den Europapokal'}[kind]+' an die Spieler ausgezahlt: '+fmtM(tot)+'.','board')}}
function signBonus(p,bo){p.bo=cleanBo(bo,p);delete p.bo.hg;p.ak=p.bo.ak||0;delete p.bo.ak;p.opt=p.bo.opt||0;delete p.bo.opt;delete p.optOff;if(bo&&bo.hg>0){book('Handgelder',-Math.round(bo.hg))}}
// Auszahlung nach einem Pflichtspiel des eigenen Vereins
function payBonuses(res,isLeague){if(!res||!res.det)return 0;const i=res.h===G.uc?0:1;const d=res.det[i];const gf=i?res.ga:res.gh,ga=i?res.gh:res.ga;
 const pts=gf>ga?3:gf===ga?1:0;const sq=new Set(d.pl.concat(d.bn));let tot=0;
 for(const id of sq){const p=P(id);if(!p||p.cl!==G.uc||!p.bo)continue;const b=p.bo;const played=d.pl.includes(id),sub=d.sin.includes(id),start=played&&!sub;
  let v=0;if(start)v+=b.se||0;if(sub)v+=b.ein||0;if(isLeague)v+=(b.pkt||0)*pts;v+=(b.tor||0)*(d.gl[id]||0)+(b.vor||0)*(d.as[id]||0);if(played&&ga===0)v+=b.zn||0;
  if(v){tot+=v;p.bp=(p.bp||0)+v}}
 if(tot)book('Spielerprämien',-tot);return tot}

// ---------- UEFA Nations League ----------
// Echte Gruppen der Ligaphase 2026/27 (Auslosung 12.02.2026)
const NL26={A:[['BEL','FRA','TUR','ITA'],['NED','GRE','GER','SRB'],['ESP','CRO','ENG','CZE'],['NOR','POR','DEN','WAL']],
 B:[['SUI','SCO','SVN','MKD'],['NIR','UKR','GEO','HUN'],['AUT','KOS','IRL','ISR'],['SWE','POL','BIH','ROU']],
 C:[['FIN','ALB','BLR','SMR'],['ARM','MNE','CYP','LVA'],['SVK','KAZ','FRO','MDA'],['LUX','EST','ISL','BUL']],
 D:[['MLT','GIB','AND'],['LTU','AZE','LIE']]};
const NLL=['A','B','C','D'];
const nlRank=(g,pos)=>g.map((gr,gi)=>{const id=table(gr)[pos];if(id==null)return null;const x=gr.tbl[id];return{id,gi,p:x[6],d:x[4]-x[5],f:x[4]}}).filter(Boolean).sort((a,b)=>b.p-a.p||b.d-a.d||b.f-a.f);
// Gruppe zu sechs Teams (ab 2028/29): je zwei Teams aus drei Töpfen; Hin- und Rückspiel gegen den Topfpartner, je ein Spiel gegen die vier anderen
function nl6Group(ids){// ids: [p0a,p0b,p1a,p1b,p2a,p2b]
 const same=[[0,1],[2,3],[4,5]];const cross=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(Math.floor(i/2)!==Math.floor(j/2))cross.push([i,j]);
 const ms=[];const used=new Set();
 function rec(){if(ms.length===4)return true;const rest=cross.filter(e=>!used.has(e+''));// eine perfekte Paarung aus den freien Kanten
  const pm=[];const cov=new Set();(function f(k){if(pm.length===3)return true;for(const e of rest){if(cov.has(e[0])||cov.has(e[1]))continue;if(pm.length&&rest.indexOf(e)<rest.indexOf(pm[pm.length-1]))continue;pm.push(e);cov.add(e[0]);cov.add(e[1]);if(f())return true;pm.pop();cov.delete(e[0]);cov.delete(e[1])}return false})();
  if(pm.length<3)return false;pm.forEach(e=>used.add(e+''));ms.push(pm.slice());if(rec())return true;ms.pop();pm.forEach(e=>used.delete(e+''));return false}
 rec();const home={};const fx=[];
 const pair=([i,j])=>{const a=ids[i],b=ids[j];const ha=home[a]||0,hb=home[b]||0;const h=ha<=hb?a:b;home[h]=(home[h]||0)+1;return h===a?[a,b]:[b,a]};
 fx.push(same.map(([i,j])=>{home[ids[i]]=(home[ids[i]]||0)+1;return[ids[i],ids[j]]}));
 ms.forEach(m=>fx.push(m.map(pair)));fx.push(same.map(([i,j])=>[ids[j],ids[i]]));
 const g={ids:ids.slice(),fx:[fx[0],...shuffle(fx.slice(1,5)),fx[5]],tbl:{},res:[],r:0};ids.forEach(id=>g.tbl[id]=[0,0,0,0,0,0,0]);return g}
function nlCreate(year){const n=G.int;const ed=year+'/'+String((year+1)%100).padStart(2,'0');
 const nl={y:year,ed,t:'Nations League '+ed,old:year===2026,groups:{},md:0,ko:null,po:null,fin:null,win:null,moves:null};
 if(year===2026){for(const L in NL26)nl.groups[L]=NL26[L].map(g=>ntGroup(g.map(c=>G.ntx[c]),true))}
 else{let next=n.nlNext;if(!next||!['A','B','C'].some(L=>(next[L]||[]).length)){// Notfall: Ligen nach Stärke einteilen
   const ue=ntConf('UEFA').slice().sort((a,b)=>b.ts-a.ts).map(t=>t.code);next={A:ue.slice(0,18),B:ue.slice(18,36),C:ue.slice(36)}}
  for(const L of['A','B','C']){const ids=(next[L]||[]).map(c=>G.ntx[c]).filter(x=>x!=null).sort(byTs);if(!ids.length)continue;
   const pots=[ids.slice(0,6),ids.slice(6,12),ids.slice(12)].map(shuffle);const gs=[0,1,2].map(gi=>[pots[0][gi*2],pots[0][gi*2+1],pots[1][gi*2],pots[1][gi*2+1],pots[2][gi*2],pots[2][gi*2+1]]);
   nl.groups[L]=gs.map(g=>nl6Group(g.filter(x=>x!=null)))}}
 n.comp.nl=nl;news('Die '+nl.t+' beginnt.','info');}
function nlMd(md){const nl=G.int.comp.nl;if(!nl)return;for(const L in nl.groups)nl.groups[L].forEach(g=>ntPlayRound(g,md-1));nl.md=md}
function nlPairQF(list){// list: [{id,gi,seed}] 8 Teams; 1–8, 2–7 ... möglichst nicht aus derselben Gruppe
 const s=list.slice();const ties=[];while(s.length){const a=s.shift();let k=s.length-1;while(k>0&&s[k].gi===a.gi)k--;const b=s.splice(k,1)[0];ties.push({h:b.id,a:a.id,s:null,s2:null,w:null})}return ties}
function nlFinishGroups(){const nl=G.int.comp.nl;const G_=nl.groups;const code=id=>C(id).code;const mv={A:[],B:[],C:[]};const po=[];
 const pos=(L,p)=>nlRank(G_[L]||[],p);
 if(nl.old){
  const w=pos('A',0),r=pos('A',1),t3=pos('A',2),f4=pos('A',3);
  nl.ko={qf:nlPairQF(w.concat(r)),done:false};
  mv.A.push(...w.concat(r).map(x=>x.id),...t3.slice(0,2).map(x=>x.id));
  const abA=t3.slice(2).concat(f4.slice(0,2)).map(x=>x.id);mv.B.push(...f4.slice(2).map(x=>x.id));
  const bW=pos('B',0),bR=pos('B',1),b3=pos('B',2),b4=pos('B',3);mv.A.push(...bW.map(x=>x.id));mv.B.push(...b3.map(x=>x.id));
  bR.forEach((x,i)=>po.push({k:'A/B',h:x.id,a:abA[i],up:'A',dn:'B'}));
  const cW=pos('C',0),cR=pos('C',1),c3=pos('C',2),c4=pos('C',3);mv.B.push(...cW.map(x=>x.id));mv.C.push(...c3.concat(c4).map(x=>x.id));
  cR.forEach((x,i)=>po.push({k:'B/C',h:x.id,a:b4[i].id,up:'B',dn:'C'}));
  (G_.D||[]).forEach(g=>mv.C.push(...g.ids));
 }else{
  const w=pos('A',0),r=pos('A',1),t3=pos('A',2);const seeds=w.concat(r).concat(t3.slice(0,2));nl.ko={qf:nlPairQF(seeds),done:false};
  const keep=L=>[2,3].flatMap(p=>pos(L,p)).map(x=>x.id);
  mv.A.push(...w.concat(r).map(x=>x.id),...keep('A'));
  const a5=pos('A',4),a6=pos('A',5);mv.B.push(...a6.map(x=>x.id));
  const bW=pos('B',0),bR=pos('B',1),b5=pos('B',4),b6=pos('B',5);mv.A.push(...bW.map(x=>x.id));mv.B.push(...keep('B'));mv.C.push(...b6.map(x=>x.id));
  bR.forEach((x,i)=>a5[i]&&po.push({k:'A/B',h:x.id,a:a5[i].id,up:'A',dn:'B'}));
  const cW=pos('C',0),cR=pos('C',1);mv.B.push(...cW.map(x=>x.id));mv.C.push(...keep('C'),...pos('C',4).concat(pos('C',5),pos('C',6)).map(x=>x.id));
  cR.forEach((x,i)=>b5[i]&&po.push({k:'B/C',h:x.id,a:b5[i].id,up:'B',dn:'C'}));
 }
 nl.po=po.map(p=>Object.assign(p,{s:null,s2:null,w:null}));nl.moves=mv;
 news(nl.t+': Ligaphase beendet. Viertelfinale und Auf-/Abstiegs-Play-offs folgen im März.','info');}
function nlMarch(){const nl=G.int.comp.nl;if(!nl||!nl.ko)return;
 nl.ko.qf.forEach(t=>{const r=ntTwoLeg(t.h,t.a);t.s=r.s;t.s2=r.s2;t.w=r.w});
 const mv=nl.moves;nl.po.forEach(p=>{const r=ntTwoLeg(p.h,p.a);p.s=r.s;p.s2=r.s2;p.w=r.w;const l=r.w===p.h?p.a:p.h;mv[p.up].push(r.w);mv[p.dn].push(l)});
 G.int.nlNext={A:mv.A.map(id=>C(id).code),B:mv.B.map(id=>C(id).code),C:mv.C.map(id=>C(id).code)};
 const w=shuffle(nl.ko.qf.map(t=>t.w));nl.fin={sf:[{a:w[0],b:w[1],s:null,w:null},{a:w[2],b:w[3],s:null,w:null}],p3:null,f:null};
 news(nl.t+': Das Final Four steht – '+w.map(id=>C(id).name).join(', ')+'.','info');}
function nlFinals(e){const nl=G.int.comp.nl;if(!nl||!nl.fin)return;const F=nl.fin;
 if(e==='sf'){F.sf.forEach(t=>{const r=ntTie(t.a,t.b,{neutral:true});t.s=r.s;t.w=r.w});const l=F.sf.map(t=>t.w===t.a?t.b:t.a);F.p3={a:l[0],b:l[1],s:null,w:null};F.f={a:F.sf[0].w,b:F.sf[1].w,s:null,w:null}}
 else if(F.f&&F.f.w==null){const r3=ntTie(F.p3.a,F.p3.b,{neutral:true});F.p3.s=r3.s;F.p3.w=r3.w;const r=ntTie(F.f.a,F.f.b,{neutral:true});F.f.s=r.s;F.f.w=r.w;nl.win=r.w;
  const fl=r.w===F.f.a?F.f.b:F.f.a;const sc=r.w===F.f.a?r.s[0]+':'+r.s[1]:r.s[1]+':'+r.s[0];G.int.hist.unshift({t:'Nations League '+nl.ed,w:r.w,f:fl,s:sc+(r.s[2]?' i.E.':'')});
  news(C(r.w).name+' gewinnt die '+nl.t+'!','info')}}

// ---------- Kalender: Termine, Trainingslager, Testspiele, Aktivitäten ----------
const CAMP_T={kond:['Kondition','Volle Fitness, die Spieler halten ihr Niveau länger und bauen weniger ab.'],tech:['Technik','Deutlich schnellere Entwicklung, besonders bei jungen Spielern.'],fit:['Fitness','Volle Fitness, Verletzungen heilen schneller, bessere Form.'],takt:['Taktik','+3 % Teamstärke in den nächsten drei Pflichtspielen.'],erh:['Erholung','Viel Moral und Erholung, kaum Trainingsfortschritt.']};
// [Schlüssel, Ort, Kosten pro Spieler und Woche, Wirkung Sommer, Wirkung Winter]
const CAMP_L=[['home','Heimisches Trainingsgelände',1200,.9,.75],['alp','Alpen (Tirol)',3500,1.15,.85],['tur','Türkei (Belek)',3000,1.05,1.1],['esp','Spanien (Marbella)',5500,1.1,1.2],['uae','Vereinigte Arabische Emirate (Dubai)',8500,1.0,1.3]];
const ACTS=[['kh','Besuch im Kinderkrankenhaus',3000,'Fans +3, Moral +3'],['auto','Autogrammstunde im Fanshop',1500,'Fans +2, Extra-Umsatz im Fanshop'],['schule','Schulbesuch mit Kindertraining',1500,'Fans +2, Moral +2'],['fan','Fan-Stammtisch mit Mannschaft',2000,'Fans +3'],['odt','Tag der offenen Tür im Stadion',10000,'Fans +4, Extra-Umsatz im Fanshop'],['medien','Medientag mit Interviews',2000,'Vorstand +2, Fans +1'],['social','Social-Media-Kampagne',8000,'Fans +2, Extra-Sponsorengeld'],['amateur','Besuch bei einem Amateurverein',1000,'Fans +2, Ruf +1'],['spons','Sponsorenabend',12000,'Extra-Sponsorengeld, Moral −2'],['team','Teamabend mit Grillfeier',8000,'Moral +6'],['ausflug','Mannschaftsausflug',25000,'Moral +8, Form +1'],['benefiz','Benefizspiel',5000,'Fans +5, Fitness −8 (nicht direkt vor oder nach Pflichtspielen)'],['xmas','Weihnachtsfeier',15000,'Moral +8 (nur im Dezember)']];
const CAL_MAX=40;
// ===== Kalender: taggenaue Termine =====
// Jeder Spielplanschritt hat ein echtes Datum (Liga meist Samstag, Pokal Dienstag/Mittwoch, Europapokal Di–Do, Länderspielpausen Donnerstag, Vorbereitung ab Montag).
// Ein Schritt umfasst die Tage von seinem Datum bis zum Tag vor dem nächsten Schritt; Termine an diesen Tagen werden mit ihm abgearbeitet.
const addD=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);d.setHours(0,0,0,0);return d.getTime()};
const day0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const wday=t=>(new Date(t).getDay()+6)%7; // Mo=0 … So=6
const dDiff=(a,b)=>Math.round((day0(a)-day0(b))/864e5);
const WD=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
function calInit(){if(!G.cal||G.cal.y!==G.y)G.cal={y:G.y,b:{},ev:[],n:0,auto:G.cal?G.cal.auto!==false:true};
 if(!G.cal.ev){G.cal.ev=[];G.cal.n=G.cal.n||0}
 if(G.cal.dv!==5||!G.cal.dates||G.cal.dn!==G.sched.length)calDates();
 if(G.cal.b&&Object.keys(G.cal.b).length)calMigrate()}
const calB=i=>{calInit();return G.cal.b[i]||(G.cal.b[i]={})};
function stepDate(i){if(!G.sched[i])return null;calInit();return new Date(G.cal.dates[i])}
const stepT=i=>{calInit();return G.cal.dates[Math.max(0,Math.min(i,G.sched.length-1))]};
const stepEnd=i=>{calInit();return i+1<G.sched.length?G.cal.dates[i+1]:addD(G.cal.dates[i],7)};
function stepOfDay(t){calInit();t=day0(t);const D=G.cal.dates;if(t<D[0]||t>=stepEnd(D.length-1))return -1;let i=0;while(i+1<D.length&&D[i+1]<=t)i++;return i}
function calDates(){if(!G.cal)G.cal={y:G.y,b:{},ev:[],n:0,auto:true};const y=G.y,S=G.sched,N=S.length;const out=new Array(N);
 const mon=t=>addD(t,-wday(t));const isP=i=>S[i]&&(S[i].k==='V'||S[i].k==='W');const VD=mon(new Date(y,6,1).getTime()),WD0=mon(new Date(y,11,15).getTime());
 const NW={sep:new Date(y,8,24),oct:new Date(y,9,8),nov:new Date(y,10,12),mar:new Date(y+1,2,25)};
 // Spiele eines Abschnitts auf Wochenend- und Mittwochstermine verteilen (bei Bedarf drei Termine pro Woche)
 function place(st,t0,t1){const nW=Math.max(1,dDiff(t1,t0)/7);const nN=st.filter(k=>S[k].k==='N').length;const R=nW-nN;const M=st.length-nN;
  const extra=Math.max(0,M-2*R);const tri=new Set();for(let e=0;e<extra;e++)tri.add(Math.floor((e+.5)*nW/Math.max(1,extra)));
  const slots=[];for(let w=0;w<nW+20;w++){const m=addD(t0,7*w);if(tri.has(w))slots.push({w,ty:'mid',t:addD(m,1)},{w,ty:'mid',t:addD(m,3)},{w,ty:'we',t:addD(m,6)});else slots.push({w,ty:'mid',t:addD(m,2)},{w,ty:'we',t:addD(m,5)})}
  const lim=slots.findIndex(s=>s.w>=nW);let p=0;
  st.forEach((k,n)=>{const s=S[k];const needAfter=st.slice(n+1).reduce((x,q)=>x+(S[q].k==='N'?2:1),0);const tg=t0+(t1-t0)*n/st.length-2*864e5;const ok=c=>lim-1-c>=needAfter;
   if(s.k==='N'){let q=p;while(q<slots.length&&slots[q].w===(p>0?slots[p-1].w:-1))q++;let q2=q;while(q2<lim&&!(slots[q2].t>=tg-864e5&&ok(slots.findIndex(x=>x.w>slots[q2].w)-1)))q2++;if(q2<lim&&slots[q2].w<nW)q=q2;const w=slots[q].w;out[k]=addD(t0,7*w+3);p=slots.findIndex(x=>x.w>w);return}
   const pref=s.k==='L'?'we':'mid';let q=-1;
   for(let c=p;c<lim&&q<0;c++)if(slots[c].ty===pref&&slots[c].t>=tg&&ok(c))q=c;
   for(let c=p;c<lim&&q<0;c++)if(slots[c].ty===pref&&ok(c))q=c;
   if(q<0)q=p;const sl=slots[q];let t=sl.t;if(sl.ty==='mid'&&s.k==='E'&&wday(t)===2)t=addD(t,-1);out[k]=t;p=q+1})}
 let i=0,cur=VD;
 while(i<N){if(isP(i)){const k=S[i].k;let t=k==='V'?VD:WD0;if(t<cur)t=cur;while(i<N&&S[i].k===k){out[i]=t;t=addD(t,7);i++}cur=t;continue}
  let j=i;while(j<N&&!isP(j))j++;let end;if(j<N)end=S[j].k==='V'?VD:WD0;else{const sat=new Date(y+1,4,25).getTime();end=addD(mon(addD(sat,-((wday(sat)+2)%7))),7)}
  if(end<=cur)end=addD(cur,7);
  // Länderspielpausen zu den echten Terminen, wenn es der Spielplan erlaubt
  const st=[];for(let k=i;k<j;k++)st.push(k);const runs=[];let a=cur,run=[],good=true;
  for(const k of st){if(S[k].k==='N'&&NW[S[k].w]){const m=mon(NW[S[k].w].getTime());if(m<=a&&run.length||m<a||m>=end){good=false;break}runs.push([run,a,m]);out[k]=addD(m,3);a=addD(m,7);run=[]}else run.push(k)}
  if(good){runs.push([run,a,end]);if(runs.some(([r,x,z])=>r.length>3*Math.max(0,dDiff(z,x)/7)||(r.length&&z<=x)))good=false}
  if(good)for(const[r,x,z]of runs){if(r.length)place(r,x,z)}else place(st,cur,end);
  cur=end;i=j}
 for(let k=0;k<N;k++)if(out[k]==null)out[k]=k?addD(out[k-1],7):VD;
 G.cal.dates=out;G.cal.dn=N;G.cal.dv=5}
// hat der eigene Verein an diesem Schritt ein Pflichtspiel?
function stepGame(i){const st=G.sched[i];if(!st)return false;if(st.k==='L')return true;
 if(st.k==='P'){if(!G.cup)return false;if(st.r<G.cup.r){const rd=G.cup.rounds[st.r];return !!(rd&&rd.out.some(x=>x[0]===G.uc||x[1]===G.uc))}return G.cup.alive.includes(G.uc)}
 if(st.k==='E')return !!euUserComp();return false}
const gameDays=()=>{calInit();const o=[];for(let i=0;i<G.sched.length;i++)if(stepGame(i))o.push(G.cal.dates[i]);return o};
const isPrepDay=t=>{const i=stepOfDay(t);return i>=0&&(G.sched[i].k==='V'||G.sched[i].k==='W')};
const calOn=t=>{calInit();t=day0(t);return G.cal.ev.filter(e=>e.t==='camp'||e.t==='yt'?t>=e.d&&t<addD(e.d,e.days):e.d===t)};
const campOn=t=>calOn(t).find(e=>e.t==='camp');
function calDayCheck(t){calInit();t=day0(t);if(stepOfDay(t)<0)return 'Dieser Tag liegt außerhalb der Saison.';if(t<G.cal.dates[Math.min(G.step,G.sched.length-1)]||G.step>=G.sched.length)return 'Dieser Tag ist schon vorbei.';return ''}
const nearGame=(t,r)=>gameDays().some(g=>Math.abs(dDiff(t,g))<=r);
function calCanFr(t){const e=calDayCheck(t);if(e)return e;if(nearGame(t,0))return 'An diesem Tag ist ein Pflichtspiel.';if(nearGame(t,1))return 'Zu nah an einem Pflichtspiel (mindestens ein freier Tag dazwischen).';
 if(G.cal.ev.some(e=>e.t==='fr'&&Math.abs(dDiff(e.d,t))<=1))return 'Direkt daneben ist schon ein Testspiel.';return ''}
function calCanAct(t,k){const e=calDayCheck(t);if(e)return e;if(nearGame(t,0))return 'An diesem Tag ist ein Pflichtspiel.';if(campOn(t))return 'Die Mannschaft ist im Trainingslager.';if(calOn(t).some(e=>e.t==='act'))return 'An diesem Tag ist schon ein Termin.';
 if(k==='benefiz'){if(nearGame(t,1))return 'Ein Benefizspiel braucht einen freien Tag vor und nach Pflichtspielen.';if(calOn(t).some(e=>e.t==='fr'))return 'An diesem Tag ist schon ein Testspiel.'}
 if(k==='xmas'&&new Date(t).getMonth()!==11)return 'Die Weihnachtsfeier gibt es nur im Dezember.';return ''}
function calCanCamp(t,days){const e=calDayCheck(t);if(e)return e;t=day0(t);if(!isPrepDay(t))return 'Trainingslager gibt es nur in der Vorbereitung.';const blk=G.sched[stepOfDay(t)].k;
 for(let k=0;k<days;k++){const d=addD(t,k);if(!isPrepDay(d)||G.sched[stepOfDay(d)].k!==blk)return 'So viele Tage hat die Vorbereitung ab hier nicht mehr.';if(nearGame(d,0))return 'In diesem Zeitraum liegt ein Pflichtspiel.';if(calOn(d).some(x=>x.t==='act'))return 'In diesem Zeitraum sind schon andere Termine eingetragen.'}
 if(G.cal.ev.some(x=>x.t==='camp'&&isPrepDay(x.d)&&G.sched[stepOfDay(x.d)].k===blk))return 'In dieser Vorbereitung ist schon ein Trainingslager gebucht.';return ''}
function campCost(loc,n,weeks){const L=CAMP_L.find(x=>x[0]===loc)||CAMP_L[0];return Math.round(L[2]*n*weeks*(1+Math.max(0,UC().ts-60)/60)*(1-.15*stf('tm')))}
const calAdd=o=>{o.id=++G.cal.n;G.cal.ev.push(o);G.cal.ev.sort((a,b)=>a.d-b.d);return o};
// Buchung legt nur Schwerpunkt, Ort und Dauer fest; wer mitfährt, wird erst bei der Abreise bestimmt (campPick)
function calBookCamp(t,type,loc,days){calInit();t=day0(t);const e=calCanCamp(t,days);if(e)return e;
 const est=campCost(loc,Math.min(CAL_MAX,UC().sq.length),days/7);if(UC().money<est*.5)return 'Dafür reicht das Geld voraussichtlich nicht (ca. '+fmtM(est)+').';
 calAdd({t:'camp',d:t,days,type,loc,ids:null,yids:[],rids:[],cost:0});
 news('Trainingslager gebucht: '+CAMP_T[type][0]+' in '+CAMP_L.find(x=>x[0]===loc)[1]+', '+fmtDay(t)+' bis '+fmtDay(addD(t,days-1))+'. Die Spieler wählst du bei der Abreise aus.','info');return ''}
// Trainingslager, das in der aktuellen Woche beginnt und noch keine Teilnehmer hat
function campDue(){calInit();const a=stepT(G.step),z=stepEnd(G.step);return G.cal.ev.find(e=>e.t==='camp'&&e.ids==null&&e.d>=a&&e.d<z)}
function campPick(id,ids,yids,rids){const e=G.cal.ev.find(x=>x.id===id);if(!e)return 'Das Trainingslager gibt es nicht mehr.';rids=rids||[];yids=yids||[];
 const n=ids.length+yids.length+rids.length;if(!n)return 'Wähle mindestens einen Spieler aus.';if(n>CAL_MAX)return 'Höchstens '+CAL_MAX+' Spieler dürfen mit.';
 if(yids.some(y=>!G.Y[y]||G.Y[y].a<16))return 'Aus der Jugend dürfen nur Spieler ab 16 Jahren mit.';
 const cost=campCost(e.loc,n,e.days/7);if(UC().money<cost)return 'Dafür reicht das Geld nicht ('+fmtM(cost)+').';
 book('Trainingslager',-cost);e.ids=ids.slice();e.yids=yids.slice();e.rids=rids.slice();e.cost=cost;
 news('Abreise ins Trainingslager: '+n+' Spieler fahren nach '+CAMP_L.find(x=>x[0]===e.loc)[1]+' ('+fmtM(cost)+').','info');return ''}
function campAutoPick(e){const sq=UC().sq.slice(0,CAL_MAX);if(campPick(e.id,sq,[],[])){e.ids=sq.slice(0,Math.max(1,Math.floor(UC().money/Math.max(1,campCost(e.loc,1,e.days/7)))));const r=campPick(e.id,e.ids,[],[]);if(r){e.ids=[];e.cost=0}}}
const fmtDay=t=>new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
function friendlyTerms(opp,home=true){const cl=UC(),o=C(opp);const att=clamp(.6+(o.ts-cl.ts)/30,.4,2.2);const g=(a,b)=>a.ts>b.ts+8?niceRound((a.ts-b.ts-8)*25000*Math.pow(1.1,Math.max(0,a.ts-70)/3)):0;
 if(home){const inc=niceRound((15000+cl.fb*1.2)*att);return{inc,gage:g(o,cl),net:inc-g(o,cl)}}
 const fee=niceRound(Math.min(g(cl,o),(o.fb||3000)*4)+5000+cl.ts*120);const trav=niceRound(6000+(o.c!==cl.c?14000:0));return{inc:fee,gage:trav,net:fee-trav}}
function friendlySuggest(){const cl=UC();calInit();const all=G.C.filter(c=>c.id!==G.uc&&!c.guest&&!c.nat);const busy=new Set(G.cal.ev.filter(e=>e.t==='fr').map(e=>e.opp));const ok=all.filter(c=>!busy.has(c.id));
 const big=shuffle(ok.filter(c=>c.ts>cl.ts+6).sort((a,b)=>a.ts-b.ts).slice(0,12))[0];const sim=shuffle(ok.filter(c=>Math.abs(c.ts-cl.ts)<5)).slice(0,2);const small=shuffle(ok.filter(c=>c.c===cl.c&&c.ts<cl.ts-6))[0]||shuffle(ok.filter(c=>c.ts<cl.ts-6))[0];
 const out=[big,...sim,small].filter(Boolean);
 // Immer 4 Vorschläge: fehlt eine Kategorie (z. B. weil du selbst zu den Stärksten gehörst), mit den nächststarken Vereinen auffüllen
 if(out.length<4){const rest=shuffle(ok.filter(c=>!out.includes(c)).sort((a,b)=>Math.abs(a.ts-cl.ts)-Math.abs(b.ts-cl.ts)).slice(0,14));while(out.length<4&&rest.length)out.push(rest.shift())}
 return out.map(c=>c.id)}
function calBookFriendly(t,opp,home=true){calInit();t=day0(t);const e=calCanFr(t);if(e)return e;
 const o=C(opp);if(!o||o.id===G.uc)return 'Ungültiger Gegner.';if(o.ts>UC().ts+15&&R()<.5)return o.name+' hat an diesem Tag keine Zeit.';
 calAdd({t:'fr',d:t,opp,home,...friendlyTerms(opp,home)});return ''}
function calBookAct(t,k){calInit();t=day0(t);const a=ACTS.find(x=>x[0]===k);if(!a)return 'Unbekannt.';const e=calCanAct(t,k);if(e)return e;calAdd({t:'act',d:t,k});return ''}
function calCancel(id){calInit();const e=G.cal.ev.find(x=>x.id===id);if(!e)return '';if(e.t==='camp'){if(e.d<stepT(G.step))return 'Das Trainingslager läuft schon.';if(e.cost)book('Trainingslager',Math.round(e.cost*.5))}else if(e.d<stepT(G.step))return 'Dieser Termin ist schon vorbei.';
 G.cal.ev=G.cal.ev.filter(x=>x.id!==id);return e.t==='camp'?'Storniert. Die Hälfte der Kosten wird erstattet.':'Storniert.'}
// freier Tag in einem Schritt (für Mitarbeiter-Aufgaben)
function calFreeDay(i,kind){calInit();const a=G.cal.dates[i],b=stepEnd(i);const pref=kind==='fr'?[5,2,6,3]:[2,3,1,4,0,5,6];const days=[];for(let t=a;t<b;t=addD(t,1))days.push(t);
 days.sort((x,y)=>pref.indexOf(wday(x))-pref.indexOf(wday(y)));for(const t of days)if(!(kind==='fr'?calCanFr(t):calCanAct(t,'')))return t;return null}
// alte, wochenweise Buchungen übernehmen
function calMigrate(){const D=G.cal.dates;for(const[k,b]of Object.entries(G.cal.b)){const i=+k;if(!D[i])continue;
  if(b.camp&&b.camp.wk===0)G.cal.ev.push({id:++G.cal.n,t:'camp',d:D[i],days:b.camp.weeks*7,type:b.camp.type,loc:b.camp.loc,ids:b.camp.ids,yids:b.camp.yids,rids:b.camp.rids||[],cost:b.camp.cost});
  if(b.fr)G.cal.ev.push({id:++G.cal.n,t:'fr',d:addD(D[i],Math.min(5,dDiff(stepEnd(i),D[i])-1)),...b.fr});
  if(b.act)G.cal.ev.push({id:++G.cal.n,t:'act',d:addD(D[i],Math.min(2,dDiff(stepEnd(i),D[i])-1)),k:b.act})}
 G.cal.b={};G.cal.ev.sort((a,b)=>a.d-b.d)}
function pendingFriendlies(){calInit();const i=Math.min(G.step,G.sched.length-1);const a=G.cal.dates[i],z=stepEnd(i);return G.cal.ev.filter(e=>e.t==='fr'&&e.d>=a&&e.d<z&&!e.played).sort((x,y)=>x.d-y.d)}
// Termine des aktuellen Schritts abarbeiten (in finishStep)
function calWeek(st,rep){calInit();const cl=UC();const out=[];const a=G.cal.dates[G.step],z=stepEnd(G.step);const sq=cl.sq.map(P);
 for(const e of G.cal.ev.filter(e=>e.t==='act'&&e.d>=a&&e.d<z)){const ac=ACTS.find(x=>x[0]===e.k);book('Aktivitäten',-ac[2]);const mo=d=>sq.forEach(p=>p.mo=clamp(p.mo+d,0,100));
  ({kh:()=>{G.fan=clamp(G.fan+3,0,100);mo(3)},auto:()=>{G.fan=clamp(G.fan+2,0,100);book('Fanshop',niceRound(cl.fb*(.6+facL('shop','shop')*.25)))},schule:()=>{G.fan=clamp(G.fan+2,0,100);mo(2)},
   spons:()=>{book('Sponsor-Events',niceRound(spBase()*.03));mo(-2)},fan:()=>{G.fan=clamp(G.fan+3,0,100)},odt:()=>{G.fan=clamp(G.fan+4,0,100);book('Fanshop',niceRound(cl.fb*(.4+facL('shop','shop')*.2)))},medien:()=>{G.conf=clamp(G.conf+2,0,100);G.fan=clamp(G.fan+1,0,100)},social:()=>{G.fan=clamp(G.fan+2,0,100);book('Sponsor-Events',niceRound(spBase()*.01))},amateur:()=>{G.fan=clamp(G.fan+2,0,100);G.mrep=clamp((G.mrep||30)+1,0,100)},team:()=>mo(6),ausflug:()=>{mo(8);sq.forEach(p=>p.fo=clamp(p.fo+1,-10,10))},benefiz:()=>{G.fan=clamp(G.fan+5,0,100);sq.forEach(p=>p.fi=clamp(p.fi-8,20,100))},xmas:()=>mo(8)})[e.k]();
  out.push(ac[1]);news('Termin am '+fmtDay(e.d)+': '+ac[1]+'.','info')}
 for(const c of G.cal.ev.filter(e=>e.t==='camp'&&e.d<z&&addD(e.d,e.days)>a)){if(c.ids==null){c.ids=null;campAutoPick(c)}const s0=Math.max(c.d,a),s1=Math.min(addD(c.d,c.days),z);const ov=dDiff(s1,s0);if(ov<=0)continue;
  const L=CAMP_L.find(x=>x[0]===c.loc);const m=G.sched[stepOfDay(c.d)].k==='W'?L[4]:L[3];const gm={kond:1,tech:2,fit:.8,takt:.8,erh:.3}[c.type]*m*ov/7;const first=c.d>=a;const last=addD(c.d,c.days)<=z;
  const ids=new Set(c.ids);const u23=(c.rids||[]).map(P).filter(p=>p&&p.cl===G.uc);for(const p of sq.concat(u23)){if(!ids.has(p.id)&&!u23.includes(p)){if(first)p.mo=clamp(p.mo-3,0,100);continue}
   if(p.a<=26&&p.s<p.pt)p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.012*gm*(.6+R()*.8));
   if(c.type==='kond'||c.type==='fit'||c.type==='erh')p.fi=100;if(c.type==='fit'||c.type==='erh')p.inj=Math.max(0,p.inj-1);
   if(c.type==='fit')p.fo=clamp(p.fo+2,-10,10);if(c.type==='kond')p.fo=clamp(p.fo+1,-10,10);p.mo=clamp(p.mo+(c.type==='erh'?12:4)*ov/7,0,100)}
  for(const id of c.yids){const p=G.Y[id];if(!p)continue;p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.03*gm*(.7+R()*.6));p.mo=clamp((p.mo||70)+6,0,100)}
  if(c.type==='takt'&&last){G.tkn=3;G.tkv=.03*m}
  out.push('Trainingslager ('+CAMP_T[c.type][0]+', '+L[1]+', '+ov+' '+(ov>1?'Tage':'Tag')+')');
}
 for(const f of G.cal.ev.filter(e=>e.t==='fr'&&e.d>=a&&e.d<z)){const hm=f.home!==false;if(f.played){const rs=hm?[G.uc,f.opp,f.res[0],f.res[1]]:[f.opp,G.uc,f.res[0],f.res[1]];if(!rep.fr)rep.fr=rs;(rep.frs=rep.frs||[]).push(rs);out.push('Testspiel '+(hm?'gegen ':'bei ')+C(f.opp).name);continue}const r=hm?simMatch(G.uc,f.opp,{nat:1}):simMatch(f.opp,G.uc,{nat:1});const res=hm?[G.uc,f.opp,r.gh,r.ga]:[f.opp,G.uc,r.gh,r.ga];
  if(!rep.fr)rep.fr=res;(rep.frs=rep.frs||[]).push(res);f.played=1;f.res=res.slice(2);book('Testspiele',f.inc-f.gage);out.push('Testspiel '+(hm?'gegen ':'bei ')+C(f.opp).name)}
 for(const y of G.cal.ev.filter(e=>e.t==='yt'&&!e.played&&addD(e.d,e.days-1)<z&&addD(e.d,e.days-1)>=a)){const T=ytPlay(y);out.push(YT_K[y.kind].n+' ('+y.ag+')');rep.yt=T.id}
 rep.cal=out;return out}


// ---------- Bilanz je Geschäftsjahr ----------
function bilClose(){if(G.finY==null||!G.fin||!Object.keys(G.fin).length)return;G.bil=G.bil||[];if(G.bil.some(b=>b.y===G.finY))return;
 G.bil.unshift({y:G.finY,club:UC().name,fin:Object.assign({},G.fin),open:G.finOpen,close:UC().money,loan:G.loan,wages:wageBill()});if(G.bil.length>30)G.bil.length=30}

// ---------- Nachwuchsmeisterschaften U15 / U17 / U19 ----------
const YC_GR=[['U15',14,15,-15],['U17',16,17,-8],['U19',18,18,0]];
function pois(l){let k=0,p=1;const L=Math.exp(-l);do{k++;p*=R()}while(p>L);return k-1}
const ycAiStr=(cl,off)=>clamp(cl.ts*.62+off+(cl.ts>70?4:2)+gauss()*3,10,80);
function ycUserStr(gr){const[k,a0,a1,off]=YC_GR.find(x=>x[0]===gr);const cl=UC();
 const base=cl.ts*.62+off+(facE('yc','pitch')*.8+facE('yc','gym')*.5+facE('yc','hall')*.5)*.6+(G.yl||0)+(typeof stf==='function'?stf('jt')*3:0);
 const tal=Object.values(G.Y).filter(p=>p.a>=a0&&p.a<=a1).map(p=>p.s).sort((a,b)=>b-a).slice(0,11);
 const v=tal.concat(Array(11-tal.length).fill(base));return v.reduce((s,x)=>s+x,0)/11}
function ycSetup(){const cl=UC();const L=UL();const R0=L.fx.length;const n=clamp(Math.floor(R0/2)+1,6,12);
 const pool=G.C.filter(c=>c.c===cl.c&&!c.nat&&!c.guest&&c.id!==G.uc&&G.L[c.lg]&&G.L[c.lg].t<=2).sort((a,b)=>b.ts-a.ts);
 const ids=[G.uc,...pool.slice(0,n-1).map(c=>c.id)];
 G.ycomp={y:G.y,lg:{},top:{}};
 for(const[k,,,off]of YC_GR){const g={ids:ids.slice(),fx:roundRobin(ids,true),tbl:{},res:[],r:0,str:{}};ids.forEach(id=>{g.tbl[id]=[0,0,0,0,0,0,0];if(id!==G.uc)g.str[id]=ycAiStr(C(id),off)});G.ycomp.lg[k]=g}}
function ycPlayRound(k){const g=G.ycomp.lg[k];if(g.r>=g.fx.length)return;const out=[];const us=ycUserStr(k);
 for(const[h,a]of g.fx[g.r]){const sh=h===G.uc?us:g.str[h],sa=a===G.uc?us:g.str[a];const gh=pois(1.25*Math.exp((sh-sa)/16)+.2),ga=pois(1.25*Math.exp((sa-sh)/16));
  addRes(g,h,a,gh,ga);out.push([h,a,gh,ga]);if(h===G.uc||a===G.uc)ycScorers(k,h===G.uc?gh:ga)}
 g.res.push(out);g.r++}
function ycScorers(k,goals){const[,a0,a1]=YC_GR.find(x=>x[0]===k);const tal=Object.values(G.Y).filter(p=>p.a>=a0&&p.a<=a1);
 const W={ST:5,FL:3.5,OM:3,ZM:1.5,DM:.7,AV:.5,IV:.5,TW:0};
 const xi=tal.sort((a,b)=>b.s-a.s).slice(0,11);xi.forEach(p=>{p.yst=p.yst||[0,0,G.y];if(p.yst[2]!==G.y)p.yst=[0,0,G.y];p.yst[0]++;if(p.s<p.pt)p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.003)});
 for(let i=0;i<goals;i++){const ws=xi.map(p=>(W[p.p]||1)*Math.max(.2,p.s/40));const tot=ws.reduce((s,x)=>s+x,0);if(!tot||R()<.35)continue;let r=R()*tot,j=0;while(j<ws.length-1&&r>ws[j]){r-=ws[j];j++}const p=xi[j];if(!p)continue;p.yst=p.yst&&p.yst[2]===G.y?p.yst:[0,0,G.y];p.yst[1]++;G.ycomp.top[p.id]=(G.ycomp.top[p.id]||0)+1}}
function ycWeek(st){if(st.k!=='L')return;if(!G.ycomp||G.ycomp.y!==G.y||G.ycomp.lg.U15.ids[0]!==G.uc)ycSetup();const R0=UL().fx.length;
 for(const k in G.ycomp.lg){const g=G.ycomp.lg[k];const target=Math.min(g.fx.length,Math.floor((st.r+1)*g.fx.length/R0));while(g.r<target)ycPlayRound(k)}}
function ycFinish(){const c=G.ycomp;if(!c||c.done)return;c.done=1;G.ychist=G.ychist||[];
 for(const k in c.lg){const g=c.lg[k];while(g.r<g.fx.length)ycPlayRound(k);const ch=table(g)[0];const pos=table(g).indexOf(G.uc)+1;
  G.ychist.unshift({y:c.y,k,ch,pos});if(ch===G.uc){G.fan=clamp(G.fan+2,0,100);G.conf=clamp(G.conf+1,0,100);news('Unsere '+k+' ist Meister!','youth')}else news(k+'-Meisterschaft: Meister '+C(ch).name+', wir wurden '+pos+'.','youth')}
 if(G.ychist.length>45)G.ychist.length=45}

// ---------- Mitarbeiter (Staff) ----------
// [Schlüssel, Bezeichnung, Bereich, Wirkung, Grundgehalt/Jahr]
const STAFF=[
 ['sd','Sportdirektor','Sportliche Leitung','Bessere Transferverhandlungen: niedrigere Ablösen beim Kauf, höhere Angebote beim Verkauf.',400000],
 ['co','Co-Trainer','Sportliche Leitung','Mehr Trainingsfortschritt für alle Profis.',250000],
 ['tw','Torwarttrainer','Sportliche Leitung','Torhüter entwickeln sich deutlich schneller.',120000],
 ['ath','Athletiktrainer','Sportliche Leitung','Die Fitness erholt sich schneller.',120000],
 ['ana','Spielanalyst','Sportliche Leitung','Bessere Spielvorbereitung: bis zu +2 % Teamstärke.',90000],
 ['psy','Sportpsychologe','Sportliche Leitung','Höhere und stabilere Moral.',80000],
 ['arzt','Mannschaftsarzt','Medizin','Weniger Verletzungen im Training.',150000],
 ['phy','Physiotherapeut','Medizin','Verletzungen heilen schneller.',70000],
 ['ern','Ernährungsberater','Medizin','Bessere Regeneration.',60000],
 ['cs','Chefscout','Scouting & Nachwuchs','Findet günstigere Transfers und bessere Jugendtalente.',120000],
 ['sc','Scout','Scouting & Nachwuchs','Unterstützt den Chefscout: mehr Aufträge gleichzeitig, schnellere und genauere Berichte.',60000],
 ['nlz','Nachwuchsleiter','Scouting & Nachwuchs','Mehr und talentiertere Spieler in jedem neuen Jahrgang.',150000],
 ['jt','Jugendcheftrainer','Scouting & Nachwuchs','Nachwuchs entwickelt sich schneller, stärkere Jugendteams.',70000],
 ['rt','U23-Trainer','U23','Trainiert die U23-Mannschaft: stärkeres Team, Spieler entwickeln sich schneller.',90000],
 ['rc','Co-Trainer U23','U23','Unterstützt den U23-Trainer: mehr Trainingsfortschritt in der U23.',45000],
 ['tm','Teammanager','Organisation','Trainingslager werden günstiger, die Mannschaft ist zufriedener.',70000],
 ['zw','Zeugwart','Organisation','Kleiner Moralbonus.',35000],
 ['gk','Greenkeeper','Organisation','Perfekter Rasen: kleiner Heimvorteil.',40000],
 ['pr','Pressesprecher','Verwaltung','Bessere Stimmung bei Fans und Vorstand.',70000],
 ['mkt','Marketingleiter','Verwaltung','Bessere Sponsorenangebote, mehr Fanshop-Umsatz.',110000],
 ['fb','Fanbeauftragter','Verwaltung','Die Fans sind zufriedener, etwas mehr Zuschauer.',45000],
 ['tix','Ticketing-Leiter','Verwaltung','Mehr Zuschauer bei den Heimspielen.',60000],
 ['fin','Finanzchef','Verwaltung','Günstigere Kreditzinsen.',120000],
 ['bau','Bauleiter','Verwaltung','Eine zusätzliche Baustelle gleichzeitig und 10 % kürzere Bauzeiten.',90000]];
const stf=k=>G.staff&&G.staff[k]&&G.staff[k].cl===G.uc?G.staff[k].q/100*(G.staff[k].crs?.5:1):0;
const staffLf=()=>clamp(wageBill()/25e6,.12,3);// Mitarbeitergehälter orientieren sich am Gehaltsniveau des Kaders
function staffWage(k,q){const r=STAFF.find(x=>x[0]===k);return niceRound(r[4]*(.2+Math.pow(q/100,2)*1.1)*staffLf())}
function mkStaff(k,q){const cl=UC();const pool=NPS[NATPOOL[cl.c]||'ENG'];q=clamp(Math.round(q),15,99);return{k,n:pick(pool[0])+' '+pick(pool[1]),a:ri(28,63),q,w:staffWage(k,q),c:G.y+ri(1,3),cl:G.uc}}
function staffInit(){const cl=UC();G.staff={};const lvl=cl.ts;
 for(const[k]of STAFF){if(k==='rt'||k==='rc')continue;const must=['co','tw','ath','arzt','phy','zw','gk','jt'].includes(k);if(!must&&R()>clamp((lvl-45)/35,.15,1))continue;G.staff[k]=mkStaff(k,lvl*.85+gauss()*9-10)}
 staffMarket()}
function staffMarketRole(k){const cl=UC();G.stm[k]=[0,1,2].map(i=>{const q=clamp(cl.ts*.8+gauss()*14+(i-1)*8,20,97);const s=mkStaff(k,q);s.c=0;s.dem=Math.round(s.w*(q>cl.ts+12?1.3:1));return s})}
function staffMarket(){G.stm={};for(const[k]of STAFF)staffMarketRole(k)}
function staffBill(){let s=0;for(const k in G.staff||{}){const x=G.staff[k];if(x&&x.cl===G.uc)s+=x.w}return s}
function staffHire(k,i,yrs){const c=(G.stm[k]||[])[i];if(!c)return 'Bewerber nicht gefunden.';const old=G.staff[k];
 if(old&&old.cl===G.uc){const sev=niceRound(Math.max(0,old.c-G.y+1)*old.w*.5);book('Abfindungen',-sev);news(STAFF.find(x=>x[0]===k)[1]+' '+old.n+' wurde freigestellt (Abfindung '+fmtM(sev)+').','board')}
 G.staff[k]={k,n:c.n,a:c.a,q:c.q,w:c.dem,c:G.y+yrs-1,cl:G.uc,sat:2};G.stm[k].splice(i,1);G.stm[k].push(Object.assign(mkStaff(k,clamp(UC().ts*.8+gauss()*14,20,97)),{c:0}));const nx=G.stm[k][G.stm[k].length-1];nx.dem=nx.w;
 news('Neuer '+STAFF.find(x=>x[0]===k)[1]+': '+c.n+' (Qualität '+c.q+').','board');return ''}
function staffFire(k){const o=G.staff[k];if(!o)return;const sev=niceRound(Math.max(0,o.c-G.y+1)*o.w*.5);book('Abfindungen',-sev);delete G.staff[k];news(STAFF.find(x=>x[0]===k)[1]+' '+o.n+' wurde entlassen (Abfindung '+fmtM(sev)+').','board')}
function staffExtend(k,yrs){const o=G.staff[k];if(!o)return;o.w=niceRound(o.w*(1.03+o.q/1000));o.c=Math.max(o.c,G.y)+yrs;news('Vertrag mit '+o.n+' verlängert bis '+o.c+'.','board')}
function staffSeason(){if(!G.staff||!Object.values(G.staff).some(x=>x.cl===G.uc))staffInit();stSeasonSat();
 for(const k in G.staff){const o=G.staff[k];if(o.c<G.y&&o.opt&&!o.optOff&&o.cl===G.uc){o.c=G.y+o.opt-1;news(STAFF.find(x=>x[0]===k)[1]+' '+o.n+': Verlängerungsoption gezogen, Vertrag läuft jetzt bis '+o.c+'.','board');delete o.opt;continue}if(o.c<G.y){news(STAFF.find(x=>x[0]===k)[1]+' '+o.n+' hat den Verein verlassen (Vertrag ausgelaufen).','board');delete G.staff[k]}else{o.a++;if(o.a<50&&R()<.5)o.q=Math.min(99,o.q+1)}}
 staffMarket()}

// ---------- Hauptsponsor: Prämienmodell ----------
// Felder: fix, win (je Sieg), eq{cl,el,ecl} (Teilnahme Europapokal), u20 (je Einsatz U20-Spieler), me (Meister), po (Pokalsieg), et{cl,el,ecl} (Europapokalsieg)
const SP_EU=['cl','el','ecl'];const SP_EUN={cl:'Champions League',el:'Europa League',ecl:'Conference League'};
function spOdds(){const L=UL(),cl=UC();const n=L.ids.length;const ep=(G.goal&&G.goal.ep)||Math.ceil(n/2);const top=L.t===1;const eu=!!EU_ALLOC[cl.c]&&top;
 const games=(L.fx||[]).length||30;const pw=clamp(.62-(ep-1)/n*.5,.12,.78);
 const q=!eu?{cl:0,el:0,ecl:0}:ep<=2?{cl:.65,el:.2,ecl:.08}:ep<=5?{cl:.12,el:.3,ecl:.3}:ep<=8?{cl:.02,el:.08,ecl:.2}:{cl:0,el:.02,ecl:.05};
 const lvl=clamp((cl.ts-70)/20,0,1);const w={cl:q.cl*.05*lvl,el:(q.el+q.cl*.3)*.12*(.4+lvl),ecl:(q.ecl+q.el*.3)*.2*(.5+lvl)};
 const u20=cl.sq.map(P).filter(p=>p.a<20).length*10+3;
 const ti=G.L.filter(X=>X.ci===L.ci&&X.t===L.t).length||1;const kdn=G.L.some(X=>X.ci===L.ci&&X.t===L.t+1)?(COUNTRIES[L.ci].sw[L.t-1]||0)/ti:0;
 const kl=kdn?clamp(1-1/(1+Math.exp(-(ep-(n-kdn+.5))/(n*.12))),.02,.99):1;
 return{kl,wins:games*pw+2,me:top?(ep===1?.45:ep<=3?.12:.02):0,po:ep===1?.25:ep<=3?.1:.03,q,w,u20}}
function spValM(o){const d=spOdds(),c=.75;let v=(o.fix||0)+(o.win||0)*d.wins;
 if(o.eq)for(const k of SP_EU)v+=(o.eq[k]||0)*d.q[k]*c;if(o.et)for(const k of SP_EU)v+=(o.et[k]||0)*d.w[k]*c;
 v+=(o.u20||0)*d.u20*c+(o.me||0)*d.me*c+(o.po||0)*d.po*c;return v}
function mkMainX(n,b){return{n,fix:niceRound(b*.85),win:niceRound(b*.012),eq:{cl:niceRound(b*.25),el:niceRound(b*.12),ecl:niceRound(b*.06)},u20:niceRound(b*.0015),me:niceRound(b*.2),po:niceRound(b*.08),et:{cl:niceRound(b*.5),el:niceRound(b*.2),ecl:niceRound(b*.1)}}}
function spPay(kind,k){const m=G.sp&&G.sp.main;if(!m||m.y<G.y)return;let v=0,t='';
 if(kind==='me'){v=m.me||0;t='Meisterprämie'}else if(kind==='po'){v=m.po||0;t='Pokalprämie'}else if(kind==='eq'){v=(m.eq||{})[k]||0;t='Prämie für die '+SP_EUN[k]}else if(kind==='et'){v=(m.et||{})[k]||0;t='Prämie für den Sieg in der '+SP_EUN[k]}
 if(v>0){book('Sponsor-Prämien',v);news(m.n+' zahlt die '+t+': '+fmtM(v)+'.','board')}}
function spU20(res){const m=G.sp&&G.sp.main;if(!m||!m.u20||!res||!res.det)return;const d=res.det[res.h===G.uc?0:1];const n=d.pl.filter(id=>P(id)&&P(id).a<20).length;if(n)book('Sponsor-Prämien',n*m.u20)}
// Verhandlung mit vollständiger Forderung req (gleiche Felder wie das Angebot)
function negotiateX(kind,i,req,yrs){const list=spList(kind);const o=list[i];if(!o)return{ok:0};
 const clean=x=>Math.max(0,Math.round(+x||0));const r={fix:clean(req.fix)};
 if(kind==='m'){r.win=clean(req.win);r.u20=clean(req.u20);r.me=clean(req.me);r.po=clean(req.po);r.eq={};r.et={};for(const k of SP_EU){r.eq[k]=clean(req.eq&&req.eq[k]);r.et[k]=clean(req.et&&req.et[k])}}
 const val=kind==='m'?spValM:(x=>x.fix);const want=val(r),cur=val(o);const max=o.max*(1+(yrs-o.yrs)*.04);
 const sign=()=>{Object.assign(o,r);return signSp(kind,i,r.fix,r.win||0,yrs)};
 if(want<=cur*1.001)return sign();
 if(want<=max&&R()<.3+(max-want)/max*5)return sign();
 const mix=f=>{const m=(a,b)=>niceRound(a+(b-a)*f);o.fix=m(o.fix,r.fix);if(kind==='m'){o.win=m(o.win,r.win);o.u20=m(o.u20,r.u20);o.me=m(o.me,r.me);o.po=m(o.po,r.po);for(const k of SP_EU){o.eq[k]=m(o.eq[k],r.eq[k]);o.et[k]=m(o.et[k],r.et[k])}}
  // nicht über den Höchstwert hinaus
  let g=0;while(val(o)>max&&g++<20){const s=.95;o.fix=niceRound(o.fix*s);if(kind==='m'){o.win=niceRound(o.win*s);o.u20=niceRound(o.u20*s);o.me=niceRound(o.me*s);o.po=niceRound(o.po*s);for(const k of SP_EU){o.eq[k]=niceRound(o.eq[k]*s);o.et[k]=niceRound(o.et[k]*s)}}}};
 if(want<=max){o.pat--;mix(.5);o.yrs=yrs;o.msg='„Da kommen wir Ihnen entgegen.“ Neues Angebot siehe oben.'}
 else if(want<=max*1.3){o.pat--;mix(.35);o.yrs=yrs;o.msg='„Das ist deutlich zu viel. Mehr als das ist kaum drin.“'}
 else{o.pat-=2;o.msg='„Das ist ja unverschämt!“ Der Sponsor ist verärgert.'}
 if(o.pat<=0){list.splice(i,1);news(o.n+' hat die Verhandlungen abgebrochen.','board');return{ok:0,gone:1,msg:o.n+' bricht die Verhandlungen ab.'}}
 return{ok:0,msg:o.msg}}

// ---------- Nationalspieler-Prämie, Versprechen ----------
function natBonus(called){for(const p of called){if(p.natp)continue;p.natp=1;if(p.bo&&p.bo.nat){book('Spielerprämien',-p.bo.nat);p.bp=(p.bp||0)+p.bo.nat;news(pname(p)+' wird erstmals Nationalspieler – Prämie '+fmtM(p.bo.nat)+' ausgezahlt.','board')}}}
const PROMS={stamm:['Stammplatz-Garantie','Er soll in mindestens der Hälfte der Ligaspiele spielen. Sonst ist er enttäuscht und will weg.',.9,p=>true],
 sprung:['Sprungbrett (Ausstiegsklausel)','Kommt ein deutlich größerer Verein, darf er für eine festgelegte Ablöse wechseln.',.88,p=>false],
 karr:['Posten nach der Karriere','Nach dem Karriereende bekommt er eine Stelle im Trainerteam.',.9,p=>p.a>=30],
 kap:['Kapitänsamt','Er wird Kapitän der Mannschaft. Ein bisheriger Kapitän ist darüber nicht glücklich.',.94,p=>p.a>=25]};
// ---- Vertragsverlängerung mit eigenen Spielern ----
function extDemand(p){let d=playerDemand(p,G.uc);if(p.mo<40)d*=1.12;else if(p.mo>80)d*=.97;return niceRound(d)}
function extNeed(p,yrs,pr){let need=extDemand(p)*(pr&&PROMS[pr]?PROMS[pr][2]:1);if(p.a>=31&&yrs<2)need*=1.05;if(p.a>=33&&yrs>=3)need*=.95;if(p.a<=23&&yrs>=4)need*=1.04;return need}
function tryExtend(p,wage,yrs,bo,pk){if(!p||p.cl!==G.uc)return{ok:0,msg:'Nur eigene Spieler.'};if(p.ln)return{ok:0,msg:pname(p)+' ist nur ausgeliehen.'};
 if(p.noExt===G.y)return{ok:0,end:1,msg:pname(p)+' will in dieser Saison nicht mehr über einen neuen Vertrag reden.'};
 wage=Math.round(wage||0);yrs=clamp(+yrs||1,1,5);bo=cleanBo(bo,p);const pr=pk&&PROMS[pk]&&PROMS[pk][3](p)?pk:'';
 if(UC().money<(bo.hg||0))return{ok:0,msg:'Das Handgeld übersteigt deinen Kontostand.'};
 let need=extNeed(p,yrs,pr);
 const ext=p.ext&&p.ext.y===G.y?p.ext:(p.ext={y:G.y,n:0,f:.95+R()*.08});const tw=wage+bonusVal(p,bo,yrs);
 if(tw>=need*ext.f){p.w=wage;p.c=Math.max(p.c,G.y)+yrs;signBonus(p,bo);if(pr)applyProm(p,pr);p.mo=clamp(p.mo+6,0,100);delete p.ext;
  news('Vertrag verlängert: '+pname(p)+' bleibt bis '+p.c+' ('+fmtM(wage)+'/Jahr'+(pr?', '+PROMS[pr][0]:'')+').','transfer');
  return{ok:1,end:1,msg:pname(p)+' unterschreibt bis '+p.c+'!'}}
 ext.n++;if(ext.n>=3){p.noExt=G.y;p.mo=clamp(p.mo-6,0,100);return{ok:0,end:1,msg:'Der Berater von '+pname(p)+' bricht ab: In dieser Saison wird nicht mehr verhandelt.'}}
 return{ok:0,msg:'Der Berater von '+pname(p)+' lehnt ab. Gehalt und Prämien sind zusammen zu wenig – gefordert sind etwa '+fmtM(niceRound(need))+' pro Jahr. (noch '+(3-ext.n)+' Versuch'+(3-ext.n>1?'e':'')+')'}}
function applyProm(p,k){if(!k||!PROMS[k])return;p.prom={k,y:G.y};
 if(k==='sprung')p.ak=niceRound(pval(p)*1.6);
 if(k==='kap'){if(G.capt&&G.capt!==p.id&&P(G.capt)&&P(G.capt).cl===G.uc){const o=P(G.capt);o.mo=clamp(o.mo-15,0,100);news(pname(o)+' ist enttäuscht, dass er die Kapitänsbinde abgeben muss.','board')}G.capt=p.id}}
function promSeasonCheck(){const L=UL();const n=Math.max(1,(L.fx||[]).length);
 for(const id of UC().sq){const p=P(id);if(!p||!p.prom||p.prom.k!=='stamm'||p.prom.y>=G.y)continue;
  if(p.st[0]<n*.5){p.mo=clamp(p.mo-30,0,100);teamMo(-4);G.brk=(G.brk||0)+1;p.tl=1;news(pname(p)+' fühlt sich betrogen: Ihm wurde ein Stammplatz versprochen ('+p.st[0]+' Einsätze). Er will den Verein verlassen.','board')}}}
function promRetire(p){if(!p.prom||p.prom.k!=='karr')return;const role=!G.staff.jt?'jt':!G.staff.co?'co':'jt';const s=mkStaff(role,clamp(p.s*.75+gauss()*6,35,85));s.n=pname(p);s.a=p.a;
 G.staff[role]=Object.assign(s,{c:G.y+2,cl:G.uc});news(pname(p)+' beendet seine Karriere und wird wie versprochen '+STAFF.find(x=>x[0]===role)[1]+'.','board')}
function promSprung(){for(const id of UC().sq){const p=P(id);if(!p||!p.ak||p.ln||p.pend)continue;const r=p.ak/Math.max(1,pval(p));if(R()>clamp(.09-.03*(r-1),.005,.09))continue;
 const b=pick(G.C.filter(c=>!HU(c.id)&&!c.nat&&!c.guest&&c.lg!=null&&c.ts>=Math.max(UC().ts+3,p.s-6)&&c.money>=p.ak*1.1&&c.sq.length<30));if(!b)continue;
 const fee=p.ak;sellTo(p.id,b.id,fee);p.ak=0;p.prom=null;news(pname(p)+' zieht die Ausstiegsklausel: Wechsel zu '+b.name+' für '+fmtM(fee)+'.','transfer')}}

// ---------- Trainervertrag ----------
const mcWage=()=>niceRound(staffLf()*250000*(1+((G.mrep||30)-30)/200));
function mcNew(yrs){G.mc={y:G.y+(yrs||ri(2,3))-1,w:mcWage(),off:null,ask:0}}
function mcWeek(){if(G.jl)return;if(!G.mc)mcNew(2);const ns=G.sched.length;book('Trainergehalt',-Math.round(G.mc.w/ns));
 if(G.mc.y===G.y&&!G.mc.off&&G.step>ns*.6&&G.conf>=50){mcOffer();news('Der Vorstand bietet dir eine Vertragsverlängerung an – Details in den News.','board')}
 else if(!ownBoss()&&!G.mc.off&&G.mc.y>G.y&&G.conf>=50&&G.mc.rn!==G.y&&G.step>ns*.3&&mcMarket()>G.mc.w*1.35){G.mc.rn=G.y;mcOffer();news('Andere Vereine sind an dir interessiert – der Vorstand will dich halten und bietet einen neuen, besser dotierten Vertrag an.','board')}}
// Marktwert eines Trainers mit deinem Ruf bei einem Verein (wie bei Jobangeboten anderer Klubs)
function coachMkt(id){const c=C(id);const wb=id===G.uc?wageBill():aiWB(c);return niceRound(clamp(wb/25e6,.12,3)*250000*(1+((G.mrep||30)-30)/200))}
// Wie begehrt du gerade bist: Anfragen anderer Vereine in dieser und der letzten Saison
function mcHot(){const h=G.mcHot||{};return (h[G.y]||0)+(h[G.y-1]||0)*.5}
function mcHotAdd(){G.mcHot=G.mcHot||{};G.mcHot[G.y]=(G.mcHot[G.y]||0)+1}
// Was Vereine zahlen würden, die dich mit deinem Ruf holen würden (größere Klubs bei hohem Ruf)
function mcMarket(){const me=UC();const hi=repWin(me.ts)[1];const cs=G.C.filter(c=>c.lg!=null&&!c.guest&&!isReserve(c)&&c.id!==G.uc&&c.ts>=me.ts-2&&c.ts<=hi).sort((a,b)=>b.ts-a.ts).slice(0,6);
 const ext=cs.length?cs.reduce((t,c)=>t+coachMkt(c.id),0)/cs.length:0;return Math.max(coachMkt(G.uc),ext)*(1+Math.min(.3,.12*mcHot()))}
function mcOffer(){const m=G.mc;const own=niceRound(m.w*(1+(G.conf-50)/150));const mkt=mcMarket();
 const w=niceRound(Math.max(own,mkt*clamp(.88+(G.conf-50)/200,.82,1.08)));m.off={yrs:G.conf>=75?3:2,w,mkt:niceRound(mkt)}}
function mcAsk(){const m=G.mc;if(m.off)return 'Es liegt schon ein Angebot vor.';if(m.ask===G.y)return 'Du hast in dieser Saison schon nachgefragt.';m.ask=G.y;
 if(G.conf>=55){mcOffer();return 'Der Vorstand ist einverstanden und legt ein Angebot vor.'}return 'Der Vorstand will erst die weitere Entwicklung abwarten.'}
function mcAccept(){const m=G.mc;if(!m.off)return;if(m.off.bo)return mcSign();m.y=Math.max(m.y,G.y)+m.off.yrs;m.w=m.off.w;m.off=null;news('Du hast deinen Vertrag bis '+seasonLbl(m.y)+' verlängert.','board')}

// ---------- Transferliste der KI-Vereine ----------
function aiListPlayers(){let n=0;for(const cl of G.C){if(HU(cl.id)||cl.nat||cl.guest)continue;const sq=cl.sq.map(P).filter(Boolean);
  sq.forEach(p=>{p.tl=0});
  const sorted=sq.slice().sort((a,b)=>b.s-a.s);const surplus=sorted.slice(22);
  for(const p of sq){if(p.tl)continue;let pr=.03;if(surplus.includes(p))pr=.45;if(p.s<cl.ts-10)pr+=.2;if(p.a>=31)pr+=.08;if(p.c<=G.y)pr+=.15;if(R()<pr){p.tl=1;p.tp=niceRound(pval(p)*(.8+R()*.5));n++}}}
 return n}

// ---------- Vertragsverhandlungen mit Mitarbeitern ----------
function staffNegTarget(kind,k,i){if(kind==='hire'){const c=(G.stm[k]||[])[i];if(c&&c.pat==null)c.pat=3;return c}const o=G.staff[k];if(o){if(o.edem==null||o.ey!==G.y){o.edem=niceRound(Math.max(o.w*(1.04+o.q/800),staffWage(k,o.q)*.95));o.epat=3;o.ey=G.y}}return o}
function staffNeg(kind,k,i,wage,yrs,bo){const o=staffNegTarget(kind,k,i);bo=sbClean(bo);const pk=Math.round(wage)+sbVal(bo,yrs)-optAdj(wage,bo.opt);if(!o)return{ok:0,end:1,msg:'Nicht mehr verfügbar.'};const role=STAFF.find(x=>x[0]===k)[1];
 if(kind==='ext'&&o.noExt===G.y)return{ok:0,end:1,msg:o.n+' will in dieser Saison nicht mehr verhandeln.'};
 const dem=Math.round((kind==='hire'?o.dem:o.edem)*(1+Math.max(0,yrs-2)*.02));const patK=kind==='hire'?'pat':'epat';
 if(pk>=dem*(.96+R()*.04)){if(bo.hg)book('Handgelder Mitarbeiter',-bo.hg);const b2=Object.assign({},bo);delete b2.hg;const op=b2.opt||0;delete b2.opt;if(kind==='hire'){o.dem=wage;const r=staffHire(k,i,yrs);if(!r&&G.staff[k]){G.staff[k].bo=b2;G.staff[k].opt=op}return{ok:!r,end:1,msg:r||o.n+' unterschreibt als '+role+' für '+fmtM(wage)+' pro Jahr bis '+(G.y+yrs-1)+'.'}}
  o.w=wage;o.bo=b2;o.opt=op;delete o.optOff;o.sat=Math.min(2,stSat(o)+1);o.c=Math.max(o.c,G.y)+yrs;o.edem=null;news('Vertrag mit '+o.n+' ('+role+') verlängert bis '+o.c+'.','board');return{ok:1,end:1,msg:o.n+' verlängert bis '+o.c+' für '+fmtM(wage)+' pro Jahr.'}}
 if(pk>=dem*.82){o[patK]--;if(o[patK]<=0)return staffNegEnd(kind,k,i,o);const nd=niceRound(dem-(dem-pk)*(.25+R()*.25));if(kind==='hire')o.dem=nd;else o.edem=nd;return{ok:0,msg:'„Da müssen Sie noch etwas drauflegen.“ Neue Forderung: '+fmtM(nd)+' pro Jahr.'}}
 o[patK]-=2;if(o[patK]<=0)return staffNegEnd(kind,k,i,o);return{ok:0,msg:'„Das ist weit unter meinem Wert.“ Forderung bleibt bei '+fmtM(dem)+' pro Jahr.'}}
function staffNegEnd(kind,k,i,o){if(kind==='hire'){G.stm[k].splice(i,1);const nx=Object.assign(mkStaff(k,clamp(UC().ts*.8+gauss()*14,20,97)),{c:0});nx.dem=nx.w;G.stm[k].push(nx);return{ok:0,end:1,msg:o.n+' bricht die Gespräche ab und sagt ab.'}}
 o.noExt=G.y;return{ok:0,end:1,msg:o.n+' ist verärgert und will in dieser Saison nicht mehr über eine Verlängerung reden.'}}

// ---------- Scouting ----------
function scInit(){if(!G.sc)G.sc={k:{},m:[],rep:[],n:0}}
// Scouting-Abteilung: Chefscout (Hauptgewicht) + Scout. Je besser, desto genauer, schneller und mehr Aufträge gleichzeitig.
const scPow=()=>clamp(stf('cs')*.75+stf('sc')*.35+.04*facE('ana','data')+vbScB(),0,1);
const scQ=()=>Math.max(.15,scPow());
const scSlots=()=>1+Math.round(stf('cs')*2.5)+Math.round(stf('sc')*1.5);
const scWeeks=reg=>Math.max(1,Math.round((reg?3:5)*(1.35-scPow()*.85)));
function scEst(p){const q=scQ();const e=clamp(Math.round((stars(p)+gauss()*(1-q)*1.3)*2)/2,.5,5);return e}
function scStart(o){scInit();if(G.sc.m.length>=scSlots())return 'Alle Scouts sind unterwegs (max. '+scSlots()+' Aufträge gleichzeitig).';
 const world=!o.reg;const wk=scWeeks(o.reg);const pcC=o.reg&&(G.pc&&G.pc.l.some(x=>C(x.cid).c===o.reg)||vbIds().some(id=>C(id).c===o.reg));const cost=niceRound((world?15000:6000)*clamp(staffLf(),.3,2)*(pcC?.5:1));
 const amin=clamp(+o.amin||16,16,40),amax=clamp(+o.age||40,amin,40);
 G.sc.m.push({id:++G.sc.n,reg:o.reg||'',pos:o.pos||'',amin,age:amax,tal:+o.tal||0,price:+o.price||0,focus:o.focus||'now',wl:wk,wk,cost,auto:!!o.auto});return ''}
// Einzelner Spieler: kurzer Auftrag, belegt einen Scout-Platz
const scPWeeks=p=>{if(p.cl>=0&&(pcOf(p.cl)||vbIn(p.cl)))return 1;const home=p.cl>=0&&C(p.cl).c===UC().c;return Math.max(1,Math.round((home?1.5:2.5)*(1.35-scPow()*.85)))};
const scPCost=p=>(p.cl>=0&&(pcOf(p.cl)||vbIn(p.cl)))?0:niceRound((p.cl>=0&&C(p.cl).c===UC().c?3000:6000)*clamp(staffLf(),.3,2));
const scBusy=pid=>{scInit();return G.sc.m.find(m=>m.pid===pid)||null};
function scPlayer(pid){scInit();const p=P(pid);if(!p||p.cl===G.uc)return 'Diesen Spieler kannst du nicht scouten.';if(scBusy(pid))return 'Ein Scout beobachtet '+pname(p)+' bereits.';
 if(G.sc.m.length>=scSlots())return 'Alle Scouts sind unterwegs (max. '+scSlots()+' Aufträge gleichzeitig).';
 const wk=scPWeeks(p);G.sc.m.push({id:++G.sc.n,pid,wl:wk,wk,cost:scPCost(p)});return ''}
function scWeek(){scInit();const done=[];for(const m of G.sc.m){m.wl--;book('Scouting',-m.cost);if(m.wl<=0)done.push(m)}
 for(const m of done){G.sc.m=G.sc.m.filter(x=>x!==m);scReport(m)}}
function scReport(m){const cl=UC();const q=scQ();
 if(m.pid){const p=P(m.pid);if(!p)return;const est=scEst(p);G.sc.k[p.id]=est;const es=clamp(Math.round(p.s+gauss()*(1-q)*3),1,99);
  G.sc.rep.unshift({id:m.id,y:G.y,w:G.step,m,list:[{pid:p.id,s:es,t:est,v:askOrFree(p),gr:q>.75?'genau':q>.45?'ordentlich':'grob'}]});if(G.sc.rep.length>8)G.sc.rep.length=8;
  news('Scoutingbericht über '+pname(p)+' ('+(p.cl>=0?C(p.cl).name:'vereinslos')+'): Talent etwa '+est.toLocaleString('de-DE')+' von 5 Sternen, Stärke ca. '+es+'.','transfer');return}
 let pool=Object.values(G.P).filter(p=>p.cl!==G.uc&&(p.cl<0||!C(p.cl).nat)&&(!m.reg||(p.cl>=0&&C(p.cl).c===m.reg))&&(!m.pos||p.p===m.pos)&&p.a<=m.age&&p.a>=(m.amin||0)&&(!m.price||askOrFree(p)<=m.price));
 const est0=new Map();if(m.tal){pool=pool.filter(p=>{const e=scEst(p);est0.set(p.id,e);return e>=m.tal})}
 const sc={tal:p=>p.pt*1.2-p.a*2+p.s*.3,now:p=>p.s*2-Math.log10(Math.max(1e4,askOrFree(p)))*4,bar:p=>p.s/Math.max(1,Math.log10(Math.max(1e4,askOrFree(p))))*10-p.a*.3}[m.focus]||(p=>p.s);
 pool=pool.map(p=>({p,v:sc(p)+gauss()*(1-q)*8})).sort((a,b)=>b.v-a.v).slice(0,8).map(x=>x.p);
 const list=pool.map(p=>{const est=est0.has(p.id)?est0.get(p.id):scEst(p);G.sc.k[p.id]=est;const es=clamp(Math.round(p.s+gauss()*(1-q)*4),1,99);return{pid:p.id,s:es,t:est,v:askOrFree(p),gr:q>.75?'genau':q>.45?'ordentlich':'grob'}});
 G.sc.rep.unshift({id:m.id,y:G.y,w:G.step,m,list});if(G.sc.rep.length>8)G.sc.rep.length=8;
 if(!list.length){news('Scoutingbericht: Keine Spieler gefunden, die zu den Vorgaben passen'+(m.reg?' in '+(COUNTRIES.find(c=>c.c===m.reg)||{n:m.reg}).n:'')+'.','transfer');return}
 news('Scoutingbericht: '+list.length+' Spieler gefunden'+(m.reg?' in '+(COUNTRIES.find(c=>c.c===m.reg)||{n:m.reg}).n:' weltweit')+(m.pos?' ('+m.pos+')':'')+'.','transfer')}
const askOrFree=p=>p.cl<0?0:askPrice(p);

// ---------- Aufgaben an Mitarbeiter übertragen ----------
const TASKS=[['train','co','Trainingsplanung','Stellt jede Woche den Trainingsplan und die Intensität ein.'],['lineup','co','Aufstellung','Stellt vor jedem Spiel die Mannschaft auf.'],['friendly','tm','Testspiele','Vereinbart in freien Vorbereitungswochen Testspiele.'],['pr','pr','Öffentlichkeitsarbeit','Plant regelmäßig Termine mit Fans und Presse.'],['ext','sd','Vertragsverlängerungen','Verlängert auslaufende Verträge wichtiger Spieler.'],['buy','sd','Transfers','Verpflichtet bei offenem Transferfenster Spieler nach deinem Wunschprofil – im Rahmen des Budgets.'],['sponsor','mkt','Sponsorenverträge','Schließt offene Sponsorenverträge ab.'],['scout','cs','Scouting','Schickt Scouts dorthin, wo der Kader Verstärkung braucht.'],['youth','nlz','Nachwuchs','Holt reife Talente aus der Jugend – in die Kampfmannschaft oder die U23.'],['yturn','nlz','Jugendturniere','Plant in jeder Vorbereitung ein Jugendturnier mit passendem Teilnehmerfeld.']];
const taskOn=k=>G.tasks&&G.tasks[k]&&stf(TASKS.find(t=>t[0]===k)[1])>0;
function userEmergency(){const cl=UC();if(!cl)return;const sq=()=>cl.sq.map(P).filter(p=>p&&!p.ln);if(sq().length>=16)return;
 const got=[];let g=0;while(g++<20){const l=sq();const pos=(l.length<16?['IV','AV','ZM','ST','DM','FL','OM','TW'].map(k=>[k,l.filter(p=>p.p===k).length/(QUOTA[k]||2)]).sort((a,b)=>a[1]-b[1])[0][0]:null);if(!pos)break;
  const n0=cl.sq.length;const t0=cl.t;cl.t=Math.min(cl.t,Math.round(cl.ts||cl.t));aiRefill(cl,pos);cl.t=t0;if(cl.sq.length===n0)break;const p=P(cl.sq[cl.sq.length-1]);p.c=Math.max(p.c||0,G.y+1);p.w=wageFor(p);got.push(pname(p)+' ('+p.p+')')}
 if(got.length)news('Notverpflichtung: Weil der Kader zu klein war, wurden '+got.join(', ')+' unter Vertrag genommen.','board')}
function tasksWeek(st){if(!G.tasks)return;const cl=UC();const sq=cl.sq.map(P);
 if(taskOn('yturn'))ytAuto(st);
 if(taskOn('train')){const q=stf('co');const fit=sq.reduce((s,p)=>s+p.fi,0)/sq.length;let f,i;
  if(R()>q*.9+.1){f=pick(Object.keys(TR_PRESET));i=ri(0,2)}else if(fit<72){f='leicht';i=0}else if(st.k==='V'||st.k==='W'){f=fit>88?'hart':'jung';i=2}else{f=fit>85?'std':'jung';i=1}
  G.tp=TR_PRESET[f][1].map(d=>d.slice());G.trainInt=i}
 if(taskOn('friendly')&&(st.k==='V'||st.k==='W')){calInit();const nx=G.step+1;const s2=G.sched[nx];if(s2&&(s2.k==='V'||s2.k==='W')){const a=G.cal.dates[nx],z=stepEnd(nx);if(!G.cal.ev.some(e=>(e.t==='fr'&&e.d>=a&&e.d<z)||(e.t==='camp'&&e.d<z&&addD(e.d,e.days)>a))){const t=calFreeDay(nx,'fr');const ids=friendlySuggest();const q=stf('tm');const best=ids.map(id=>[id,friendlyTerms(id,true).net]).sort((a,b)=>b[1]-a[1]);const pickId=best.length?(R()<q?best[0][0]:pick(ids)):null;if(t!=null&&pickId!=null&&!calBookFriendly(t,pickId,true))news('Teammanager: Testspiel gegen '+C(pickId).name+' am '+fmtDay(t)+' vereinbart.','info')}}}
 if(taskOn('pr')&&G.step%4===0){calInit();const nx=G.step+1;const s2=G.sched[nx];if(s2){const a=G.cal.dates[nx],z=stepEnd(nx);if(!G.cal.ev.some(e=>e.t==='act'&&e.d>=a&&e.d<z)){const t=calFreeDay(nx,'act');const q=stf('pr');const opts=['kh','auto','schule','fan','medien','amateur'];const k=R()<q?pick(['kh','fan','auto','medien']):pick(opts);if(t!=null&&!calBookAct(t,k))news('Pressesprecher: Termin „'+ACTS.find(a=>a[0]===k)[1]+'“ am '+fmtDay(t)+' eingeplant.','info')}}}
 if(taskOn('ext')&&G.step%3===0){const q=stf('sd');const key=sq.slice().sort((a,b)=>b.s-a.s).slice(0,16);for(const p of key){if(p.c>G.y||p.a>=33||p.prom)continue;const dem=playerDemand(p,G.uc);const w=niceRound(dem*(1.02-.08*q));if(R()<.4+q*.5&&p.mo>=30&&(key.indexOf(p)<8||wageBill()-p.w+w<=wageCap())){p.w=w;p.c=G.y+(p.a<28?3:2);p.mo=clamp(p.mo+5,0,100);news('Sportdirektor: '+pname(p)+' verlängert bis '+p.c+' ('+fmtM(w)+'/Jahr).','transfer')}}}
 if(taskOn('buy'))sdBuyWeek(st);
 if(taskOn('sponsor')){const s=G.sp;const q=stf('mkt');const up=o=>{const f=1+q*.08;o.fix=niceRound(o.fix*f);return o};
  if(!s.main&&s.offers.length){const i=s.offers.map((o,i)=>[i,spValM(o)]).sort((a,b)=>b[1]-a[1])[0][0];up(s.offers[i]);const o=s.offers[i];signSp('m',i,o.fix,o.win,o.yrs);news('Marketingleiter: Hauptsponsor '+o.n+' unter Vertrag genommen.','board')}
  if(!s.stad&&(s.so||[]).length){const i=s.so.map((o,i)=>[i,o.fix]).sort((a,b)=>b[1]-a[1])[0][0];up(s.so[i]);const o=s.so[i];signSp('s',i,o.fix,0,o.yrs);news('Marketingleiter: Stadionname an '+o.n+' verkauft.','board')}
  let g=0;while(s.ban.includes(null)&&s.bo.length&&g++<10){up(s.bo[0]);const o=s.bo[0];const r=signSp('b',0,o.fix,0,o.yrs);if(!r.ok)break}}
 if(taskOn('scout')){scInit();if(!G.sc.m.some(m=>m.auto)&&G.sc.m.length<scSlots()){const need=['TW','IV','AV','DM','ZM','OM','FL','ST'].map(p=>[p,sq.filter(x=>x.p===p).sort((a,b)=>b.s-a.s)[0]]).sort((a,b)=>(a[1]?a[1].s:0)-(b[1]?b[1].s:0))[0][0];scStart({pos:need,age:30,price:niceRound(Math.max(1e5,cl.money*.4)),focus:'now',auto:1})}}
 if(taskOn('youth')&&(st.k==='V'&&st.w===0||st.k==='W'&&st.w===0)){const q=stf('nlz');const avg=sq.reduce((s,p)=>s+p.s,0)/sq.length;const dest=G.ydest==='u23'&&resOn()?'u23':G.ydest==='auto'&&resOn()?'auto':'kmp';
  if(dest==='u23'){for(const y of Object.values(G.Y).filter(p=>p.a>=17).sort((a,b)=>(R()<q?b.pt-a.pt:b.s-a.s))){if(G.res.sq.length>=20)break;if(y.s>=avg-22||stars(y)>=2.5){const n=pname(y);if(!resFromYouth(y.id))news('Nachwuchsleiter: '+n+' wechselt in die U23.','youth')}}}
  else for(const y of Object.values(G.Y).filter(p=>p.a>=16).sort((a,b)=>b.s-a.s)){if(cl.sq.length>=28)break;if(y.s>=avg-12+(1-q)*4||(y.a>=18&&y.pt>=avg+5)){const n=pname(y);if(!promoteYouth(y.id))news('Nachwuchsleiter: '+n+' rückt in die Kampfmannschaft auf.','youth')}}
  if(dest==='auto')for(const y of Object.values(G.Y).filter(p=>p.a>=17&&stars(p)>=2.5).sort((a,b)=>b.pt-a.pt)){if(G.res.sq.length>=20)break;const n=pname(y);if(!resFromYouth(y.id))news('Nachwuchsleiter: '+n+' wechselt in die U23.','youth')}}}
function tasksAfter(){if(taskOn('lineup')){const cl=UC();const q=stf('co');const a=autoLineupBy(cl,R()<(1-q)*.5?'str':'best');cl.xi=a.xi;cl.bench=a.bench}}

// ---------- Jugendturniere (Sommer: Feld, Winter: Halle) ----------
const YT_K={s:{n:'Sommerturnier',ico:'☀️',teams:8,days:[2,3],blk:'V',min:80},h:{n:'Hallenturnier',ico:'🏟️',teams:6,days:[1,2],blk:'W',min:24}};
const YT_LV={reg:['Regional',1,1000],nat:['National',1.6,3000],int:['International',2.6,9000]};
const YT_AG={U17:[[15,17],-8],U19:[[17,18],0]};
const ytKindOf=t=>{const i=stepOfDay(t);if(i<0)return null;const k=G.sched[i].k;return k==='V'?'s':k==='W'?'h':null};
const nlzR=()=>G.nlzr==null?30:G.nlzr;
function ytTrad(kind){const ys=((G.ytrad||{})[kind]||[]);let n=0;for(let y=G.y-1;ys.includes(y);y--)n++;return Math.min(5,n)}
function ytOwnHall(){return facL('yc','hall')>=1}
function calCanYT(t,days){const e=calDayCheck(t);if(e)return e;t=day0(t);const kind=ytKindOf(t);if(!kind)return 'Jugendturniere gibt es nur in der Sommer- und Wintervorbereitung.';
 const blk=G.sched[stepOfDay(t)].k;days=days||YT_K[kind].days[0];for(let k=0;k<days;k++){const d=addD(t,k);if(ytKindOf(d)!==kind||G.sched[stepOfDay(d)].k!==blk)return 'So viele Tage hat die Vorbereitung ab hier nicht mehr.'}
 if(G.cal.ev.some(x=>x.t==='yt'&&ytKindOf(x.d)===kind))return 'In dieser Vorbereitung ist schon ein Jugendturnier geplant.';return ''}
function ytPool(lvl,n){const cl=UC();let a=G.C.filter(c=>c.id!==G.uc&&!c.nat&&!c.guest&&G.L[c.lg]);
 if(lvl==='reg')a=a.filter(c=>c.c===cl.c&&c.ts<=cl.ts+5).sort((x,y)=>Math.abs(x.ts-cl.ts)-Math.abs(y.ts-cl.ts)).slice(0,16);
 else if(lvl==='nat')a=a.filter(c=>c.c===cl.c).sort((x,y)=>y.ts-x.ts).slice(0,14);
 else a=a.filter(c=>c.c!==cl.c&&G.L[c.lg].t===1&&c.ts>=Math.min(78,Math.max(62,cl.ts-4))).sort((x,y)=>y.ts-x.ts).slice(0,40);
 return n?shuffle(a).slice(0,n):a}
function ytAccept(cid,o){const cl=UC(),c=C(cid);return clamp(.45+Math.min(.25,(o.prize||0)/200000)+(nlzR()-30)/200+ytTrad(o.kind)*.04-(c.ts-cl.ts)/45,.08,.95)}
function ytSpOffers(kind,lvl){const tr=ytTrad(kind);const b={reg:8000,nat:20000,int:45000}[lvl]*(kind==='h'?.7:1)*(1+.1*tr);
 return shuffle(SPONSORS.slice()).slice(0,3).map(n=>({n,v:niceRound(b*(.75+R()*.6))}))}
function ytEst(o){const kind=o.kind,K=YT_K[kind],L=YT_LV[o.lvl];const g=K.teams-1;const tr=ytTrad(kind);
 const org=niceRound((kind==='s'?6000:4000)*o.days*L[1]);const rent=kind==='h'&&!ytOwnHall()?5000*o.days:0;const trav=niceRound(g*L[2]*(kind==='s'?Math.max(1,o.days/2):1));
 const pull=(o.teams&&o.teams.length?o.teams.slice(1).reduce((s,id)=>s+C(id).ts,0)/(o.teams.length-1):UC().ts)/62;
 const pf=clamp(1.45-(o.price||0)/11,.15,1.5);let sp=Math.round((kind==='s'?420:650)*L[1]*(.5+G.fan/100)*(1+.08*tr)*pull*pf);
 const cap=kind==='h'?(ytOwnHall()?400+facL('yc','hall')*500:2500):1e9;sp=Math.min(sp,cap);const spect=sp*o.days;const tix=Math.round(spect*(o.price||0));
 const spon=o.sp?o.sp.v:0;const cost=org+rent+trav+(o.prize||0);return{org,rent,trav,prize:o.prize||0,tix,spon,spect,cap:cap<1e9?cap:0,net:tix+spon-cost}}
function calBookYT(t,o){calInit();t=day0(t);const kind=ytKindOf(t);if(!kind)return 'Kein Vorbereitungstag.';const K=YT_K[kind];o.kind=kind;o.days=K.days.includes(o.days)?o.days:K.days[0];
 const e=calCanYT(t,o.days);if(e)return e;if(!YT_AG[o.ag])o.ag='U19';if(!YT_LV[o.lvl])o.lvl='reg';
 const want=(o.inv||[]).filter(id=>C(id)&&id!==G.uc).slice(0,K.teams-1);const acc=[],dec=[];
 for(const id of want){if(R()<ytAccept(id,o))acc.push(id);else dec.push(id)}
 const fill=ytPool(o.lvl).filter(c=>!acc.includes(c.id)&&!dec.includes(c.id));let fl=shuffle(fill).sort((a,b)=>ytAccept(b.id,o)-ytAccept(a.id,o));
 while(acc.length<K.teams-1&&fl.length)acc.push(fl.shift().id);
 if(acc.length<K.teams-1){const more=G.C.filter(c=>c.id!==G.uc&&!c.nat&&!c.guest&&G.L[c.lg]&&!acc.includes(c.id)&&c.c===UC().c);while(acc.length<K.teams-1&&more.length)acc.push(more.splice(ri(0,more.length-1),1)[0].id)}
 const ev=calAdd({t:'yt',d:t,days:o.days,kind,ag:o.ag,lvl:o.lvl,teams:[G.uc,...acc],prize:Math.max(0,Math.round(o.prize||0)),price:Math.max(0,Math.round(o.price||0)),sp:o.sp||null,dec,auto:!!o.auto});
 news(K.n+' ('+o.ag+', '+YT_LV[o.lvl][0]+') am '+fmtDay(t)+' geplant. Zusagen: '+acc.map(id=>C(id).name).join(', ')+(dec.length?'. Abgesagt: '+dec.map(id=>C(id).name).join(', '):'')+'.','youth');return {ev,acc,dec}}
// Simulation
function ytTalents(cid,ag,str){const c=C(cid);const[a0,a1]=YT_AG[ag][0];const out=[];
 for(const pos of ['TW','IV','IV','AV','ZM','ZM','OM','FL','ST','ST']){const nat=rndNat(c.c);const pool=NPS[NATPOOL[nat]||'ENG'];const s=clamp(Math.round(str+gauss()*5),15,85);
  const pt=clamp(Math.round(s+ri(0,16)+(c.ts-65)*.2+gauss()*4),s+2,95);out.push({id:NEXTP++,f:pick(pool[0]),l:pick(pool[1]),n:nat,p:pos,a:ri(Math.max(a0,16),a1),s,pt,cid})}
 return out}
function ytOurs(ag){const[a0,a1]=YT_AG[ag][0];return Object.values(G.Y).filter(p=>p.a>=a0&&p.a<=a1).sort((a,b)=>b.s-a.s).slice(0,16)}
function ytPlay(e){const K=YT_K[e.kind],hall=e.kind==='h';const ag=e.ag,off=YT_AG[ag][1];const q=scQ();
 const T={id:(G.ytn=(G.ytn||0)+1),y:G.y,d:e.d,kind:e.kind,ag,lvl:e.lvl,teams:e.teams.slice(),str:{},pl:{},sc:{},gr:[],ko:[],fin:null};
 for(const id of T.teams){if(id===G.uc){T.str[id]=ycUserStr(ag)+(hall?0:1);T.pl[id]=ytOurs(ag).map(p=>({id:p.id,f:p.f,l:p.l,p:p.p,s:p.s,own:1}))}
  else{T.str[id]=ycAiStr(C(id),off)+(e.lvl==='int'?2:0);T.pl[id]=ytTalents(id,ag,T.str[id])}}
 const W={ST:5,FL:3.5,OM:3,ZM:1.5,DM:.7,AV:.5,IV:.5,TW:.05};
 const score=(id,n)=>{const ps=T.pl[id];for(let i=0;i<n;i++){let x;if(!ps.length)x=null;else{const ws=ps.map(p=>(W[p.p]||1)*Math.max(.3,p.s/40));let r=R()*ws.reduce((s,v)=>s+v,0),j=0;while(r>ws[j]&&j<ws.length-1){r-=ws[j];j++}x=ps[j]}
   const k=x?(x.own?'u':'g')+x.id:'x'+id;const o=T.sc[k]||(T.sc[k]={n:x?pname(x):'Eigentor',cid:id,g:0,pid:x?x.id:null,own:x?!!x.own:false});o.g++}};
 const game=(h,a,ko)=>{const sh=T.str[h],sa=T.str[a];const sc=hall?20:16,lm=hall?1.9:1.3;let gh=pois(lm*Math.exp((sh-sa)/sc)+.15),ga=pois(lm*Math.exp((sa-sh)/sc)+.1);score(h,gh);score(a,ga);
  let pen=null;if(ko&&gh===ga){let ph=0,pa=0;for(let i=0;i<5;i++){if(R()<.75+(sh-sa)/200)ph++;if(R()<.75+(sa-sh)/200)pa++}while(ph===pa){if(R()<.75)ph++;if(R()<.75)pa++}pen=[ph,pa]}return{h,a,gh,ga,pen}};
 // Gruppen
 const ids=shuffle(T.teams.slice());const half=ids.length/2;const grs=[ids.slice(0,half),ids.slice(half)];
 T.gr=grs.map(g=>{const tbl={};g.forEach(id=>tbl[id]=[0,0,0,0,0,0,0]);const res=[];for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const m=game(g[i],g[j]);res.push(m);addRes({tbl},m.h,m.a,m.gh,m.ga)}
  const order=g.slice().sort((x,y)=>tbl[y][6]-tbl[x][6]||(tbl[y][4]-tbl[y][5])-(tbl[x][4]-tbl[x][5])||tbl[y][4]-tbl[x][4]||R()-.5);return{ids:g,tbl,res,order}});
 const win=m=>m.gh>m.ga||(m.pen&&m.pen[0]>m.pen[1])?m.h:m.a;const los=m=>win(m)===m.h?m.a:m.h;
 const sf=[game(T.gr[0].order[0],T.gr[1].order[1],1),game(T.gr[1].order[0],T.gr[0].order[1],1)];T.ko=sf;
 const p3=game(los(sf[0]),los(sf[1]),1);T.p3=p3;
 // Finale mit Ticker
 const scB=JSON.parse(JSON.stringify(T.sc));const fm=game(win(sf[0]),win(sf[1]),1);T.fin=fm;
 const evs=[];for(const k in T.sc){const d=T.sc[k].g-((scB[k]||{}).g||0);for(let i=0;i<d;i++)evs.push([ri(1,K.min),T.sc[k].cid===fm.h?0:1,T.sc[k].n])}
 evs.sort((x,y)=>x[0]-y[0]);let ch=[0,0];for(const v of evs)ch[v[1]]++;
 // Korrektur: Zahl der Ereignisse passt zu den Toren
 fm.ev=evs;T.win=win(fm);
 // Platzierung
 const place={};place[T.win]=1;place[los(fm)]=2;place[win(p3)]=3;place[los(p3)]=4;T.gr.forEach(g=>g.order.slice(2).forEach((id,i)=>place[id]=5+i*2+T.gr.indexOf(g)));T.place=place;
 // Auszeichnungen
 const all=Object.values(T.sc).filter(x=>x.pid!=null);all.sort((a,b)=>b.g-a.g);T.top=all[0]?{n:all[0].n,cid:all[0].cid,g:all[0].g}:null;
 const cand=[];for(const id of T.teams)for(const p of T.pl[id]){const g=(T.sc[(p.own?'u':'g')+p.id]||{}).g||0;cand.push({p,id,v:g*2.2+p.s/9+(5-Math.min(5,place[id]||8))*1.2+gauss()})}
 cand.sort((a,b)=>b.v-a.v);T.mvp=cand[0]?{n:pname(cand[0].p),cid:cand[0].id,own:!!cand[0].p.own,pid:cand[0].p.id}:null;
 // bester Torhüter: Gegentore pro Spiel, Stärke, Platzierung
 const ga={},gp={};const all2=[...T.gr.flatMap(g=>g.res),...T.ko,T.p3,fm];for(const m of all2){ga[m.h]=(ga[m.h]||0)+m.ga;ga[m.a]=(ga[m.a]||0)+m.gh;gp[m.h]=(gp[m.h]||0)+1;gp[m.a]=(gp[m.a]||0)+1}
 const gks=T.teams.map(id=>{const tw=T.pl[id].filter(p=>p.p==='TW').sort((a,b)=>b.s-a.s)[0];return tw?{p:tw,id,v:-(ga[id]||0)/Math.max(1,gp[id]||1)*3+tw.s/10+(5-Math.min(5,place[id]||8))*.8+gauss()*.5,ga:ga[id]||0,gp:gp[id]||0}:null}).filter(Boolean).sort((a,b)=>b.v-a.v);
 T.gk=gks[0]?{n:pname(gks[0].p),cid:gks[0].id,own:!!gks[0].p.own,pid:gks[0].p.id,ga:gks[0].ga,gp:gks[0].gp}:null;
 if(T.top){const tp=Object.values(T.sc).filter(x=>x.pid!=null).sort((a,b)=>b.g-a.g)[0];if(tp){T.top.own=tp.own;T.top.pid=tp.pid}}
 for(const a of [T.mvp,T.gk,T.top])if(a&&a.own&&G.Y[a.pid]){const p=G.Y[a.pid];p.mo=clamp((p.mo||70)+10,0,100);(p.aw=p.aw||[]).push(G.y)}
 // Talente der Gäste: gelten als gescoutet
 T.tal=[];for(const id of T.teams)if(id!==G.uc)for(const p of T.pl[id]){p.est=clamp(Math.round((stars(p)+gauss()*(1-q)*1.1)*2)/2,.5,5);T.tal.push(p)}
 const disc=T.tal.slice().sort((a,b)=>(b.est*10+b.s/5)-(a.est*10+a.s/5))[0];if(disc){disc.disc=1;T.disc=disc.id}
 T.tal.sort((a,b)=>b.est-a.est||b.s-a.s);T.tal=T.tal.slice(0,14);
 // Finanzen
 const est=ytEst({...e,teams:e.teams});const prize=T.win===G.uc?0:e.prize;const att=Math.round(est.spect*(.85+R()*.3));const tix=Math.round(att*e.price);
 const net=tix+est.spon-est.org-est.rent-est.trav-prize;book('Jugendturniere',net);T.fin$={tix,att,spon:est.spon,org:est.org,rent:est.rent,trav:est.trav,prize,net};
 // Wirkung
 const us=place[G.uc]||8;const tr=ytTrad(e.kind);const lv={reg:1,nat:2,int:4}[e.lvl];
 const dr=lv+(us===1?3:us===2?2:us<=4?1:0)+tr*.5;G.nlzr=clamp(nlzR()+dr,0,100);T.dr=dr;
 const boost=us===1?1.5:us<=2?1.25:1;for(const pp of T.pl[G.uc]){const p=G.Y[pp.id];if(!p)continue;p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.025*boost*(hall?.8:1)*(.7+R()*.6));p.mo=clamp((p.mo||70)+(us===1?10:6),0,100)}
 G.fan=clamp(G.fan+(hall?2:1)+(us===1?1:0),0,100);
 G.ytrad=G.ytrad||{s:[],h:[]};if(!G.ytrad[e.kind].includes(G.y))G.ytrad[e.kind].push(G.y);
 G.ytr=G.ytr||[];G.ytr.unshift(T);if(G.ytr.length>6)G.ytr.length=6;
 G.ythist=G.ythist||[];G.ythist.unshift({y:G.y,kind:e.kind,ag,lvl:e.lvl,win:C(T.win).name,us,top:T.top?T.top.n+' ('+T.top.g+')':'',mvp:T.mvp?T.mvp.n:'',gk:T.gk?T.gk.n:'',net,att});if(G.ythist.length>40)G.ythist.length=40;
 e.played=1;e.rid=T.id;
 const ord=['','Sieger','Zweiter','Dritter','Vierter'];
 news(K.n+' '+ag+': '+(T.win===G.uc?'Unsere '+ag+' gewinnt das Turnier!':'Sieger '+C(T.win).name+', wir wurden '+(ord[us]||us+'.')+'.')+' Finale '+C(fm.h).name+' – '+C(fm.a).name+' '+fm.gh+':'+fm.ga+(fm.pen?' ('+fm.pen[0]+':'+fm.pen[1]+' i.E.)':'')+'. Bester Spieler: '+(T.mvp?T.mvp.n:'–')+', bester Torhüter: '+(T.gk?T.gk.n:'–')+', Torschützenkönig: '+(T.top?T.top.n+' ('+T.top.g+')':'–')+'. Zuschauer: '+fmtN0(att)+', Ergebnis '+(net>=0?'+':'')+fmtM(net)+'.','youth');
 if(disc){const d=disc;news('Entdeckung beim '+K.n+': '+pname(d)+' ('+d.p+', '+d.a+' J.) von '+C(d.cid).name+' – geschätzt '+d.est.toLocaleString('de-DE')+' Sterne. Du kannst ihn für deine Jugend anfragen.','youth')}
 return T}
const fmtN0=n=>Math.round(n).toLocaleString('de-DE');
function ytSignCost(t){return niceRound(Math.max(10000,(15000+(t.pt-60)*3500)*Math.max(.6,C(t.cid).ts/62)))}
function ytSign(rid,pid){const T=(G.ytr||[]).find(x=>x.id===rid);if(!T)return 'Turnier nicht gefunden.';const t=T.tal.find(x=>x.id===pid);if(!t)return 'Spieler nicht gefunden.';
 if(t.done)return t.done===1?'Er ist schon bei uns.':'Er hat schon abgesagt.';if(t.a>18)return 'Er ist zu alt für die Jugend.';const cost=ytSignCost(t);if(UC().money<cost)return 'Die Ausbildungsentschädigung ('+fmtM(cost)+') übersteigt den Kontostand.';
 const ch=clamp(.55+(UC().ts-C(t.cid).ts)/40+(nlzR()-30)/150+(t.disc?.1:0),.1,.95);
 if(R()>ch){t.done=2;return pname(t)+' bleibt lieber bei '+C(t.cid).name+'.'}
 book('Ausbildungsentschädigung',-cost);t.done=1;const p={id:t.id,f:t.f,l:t.l,n:t.n,p:t.p,a:t.a,s:t.s,pt:t.pt,fo:0,fi:100,mo:85,c:0,w:0,cl:-1,inj:0,sus:0,tl:0,st:[0,0,0,0,0,0,0],ct:[0,0],y:1};G.Y[p.id]=p;
 news(pname(p)+' ('+p.p+', '+p.a+' J.) wechselt von '+C(t.cid).name+' in unsere Jugend. Ausbildungsentschädigung: '+fmtM(cost)+'.','youth');return ''}
// Mitarbeiter-Aufgabe: Turnier in jeder Vorbereitung planen
function ytAuto(st){if(!(st.k==='V'||st.k==='W')||st.w!==0)return;calInit();const kind=st.k==='V'?'s':'h';if(G.cal.ev.some(x=>x.t==='yt'&&ytKindOf(x.d)===kind))return;
 const r=nlzR();const lvl=r>=65&&UC().money>4e5?'int':r>=40&&UC().money>1.5e5?'nat':'reg';const K=YT_K[kind];
 const t0=G.cal.dates[Math.min(G.sched.length-1,G.step+2)];const days=[];for(let k=0;k<28;k++)days.push(addD(t0,k));days.sort((x,y)=>(wday(x)===5?0:1)-(wday(y)===5?0:1)||x-y);for(const t of days){
  if(!calCanYT(t,K.days[0])){const sp=ytSpOffers(kind,lvl).sort((a,b)=>b.v-a.v)[0];const r2=calBookYT(t,{ag:'U19',lvl,days:K.days[0],inv:[],prize:{reg:10000,nat:25000,int:60000}[lvl],price:kind==='h'?6:4,sp,auto:1});if(r2&&r2.ev)news('Leiter Nachwuchszentrum: '+K.n+' am '+fmtDay(t)+' organisiert.','youth');return}}}

// ---------- Reservemannschaft (U23-Ligen) ----------
const RES_MAX=24,RES_OLD=3,RES_FOC={bal:['Ausgewogen','normale Entwicklung, gute Fitness',1,1],jung:['Talente fördern','Spieler bis 23 entwickeln sich schneller, Ältere stagnieren',1.35,.9],form:['Form & Fitness','mehr Fitness und Form, etwas weniger Entwicklung',.8,1.2],erste:['Wie 1. Mannschaft','übernimmt den Trainingsplan der Profis',1.1,1]};
function resInit(){if(!G.res)G.res={on:false,sq:[],mem:null,c:null,cur:null,hist:[],auto:true,xi:[],foc:'bal',sp:null,spo:null,price:5,off:false,st:{}};return G.res}
const resOn=()=>!!(G.res&&G.res.on);
const resSq=()=>G.res&&G.res.on?G.res.sq.filter(id=>P(id)&&P(id).cl===G.uc):[];
const resName=i=>'U23 Liga '+(i+1);
function resCountryLeagues(){const ci=UL().ci;return G.L.filter(X=>X.ci===ci).sort((a,b)=>a.t-b.t)}
function resMemInit(){const r=resInit();const cl=UC();const Ls=resCountryLeagues();const sizes=Ls.map(X=>X.ids.length);
 const clubs=G.C.filter(c=>c.c===cl.c&&!c.nat&&!c.guest&&G.L[c.lg]&&c.id!==G.uc&&!/\s(II|B|Juniors|Amateure|U23)$/.test(c.name)).sort((a,b)=>b.ts-a.ts).map(c=>c.id);
 const mem=[];let k=0;sizes.forEach((n,i)=>{mem.push(clubs.slice(k,i===sizes.length-1?clubs.length:k+n));k+=n});
 if(r.on)mem[mem.length-1].push(G.uc);r.mem=mem.filter(m=>m.length);r.c=cl.c}
function resTier(){const r=G.res;if(!r||!r.mem)return -1;return r.mem.findIndex(m=>m.includes(G.uc))}
function resAiStr(id){return clamp(C(id).ts*.8+gauss()*3,25,82)}
function resSetup(){const r=resInit();if(!r.mem||r.c!==UC().c)resMemInit();
 r.cur={y:G.y,lg:r.mem.map(ids=>{const g={ids:ids.slice(),fx:roundRobin(ids,true),tbl:{},res:[],r:0,str:{}};ids.forEach(id=>{g.tbl[id]=[0,0,0,0,0,0,0];if(id!==G.uc)g.str[id]=resAiStr(id)});return g}),top:{}};
 for(const id of r.sq){const p=P(id);if(p)p.rst=[0,0,0,0]}}
// Aufstellung: höchstens 3 Spieler über 23, ein Torwart
function resAutoXI(){const ps=resSq().map(P).filter(p=>p.inj<=0);const out=[];let old=0;
 const tw=ps.filter(p=>p.p==='TW').sort((a,b)=>(a.a>23)-(b.a>23)||b.s-a.s)[0];if(tw){out.push(tw);if(tw.a>23)old++}
 for(const p of ps.filter(p=>p!==tw&&p.p!=='TW').sort((a,b)=>b.s-a.s)){if(out.length>=11)break;if(p.a>23){if(old>=RES_OLD)continue;old++}out.push(p)}return out.map(p=>p.id)}
function resXI(){const r=G.res;if(r.auto||!r.xi||!r.xi.length)return resAutoXI();const ok=r.xi.filter(id=>{const p=P(id);return p&&p.cl===G.uc&&r.sq.includes(id)&&p.inj<=0});
 if(ok.length<11||ok.filter(id=>P(id).a>23).length>RES_OLD)return resAutoXI();return ok.slice(0,11)}
function resStr(xi){xi=xi||resXI();const v=xi.map(id=>P(id).s);while(v.length<11)v.push(28);const f=RES_FOC[G.res.foc]||RES_FOC.bal;
 return v.reduce((a,b)=>a+b,0)/11+stf('rt')*3+stf('rc')*1.5+(f===RES_FOC.form?1:0)}
function resPlayRound(g,user){if(g.r>=g.fx.length)return null;let mine=null;const out=[];
 for(const[h,a]of g.fx[g.r]){const us=h===G.uc||a===G.uc;const xi=us?resXI():null;const sh=h===G.uc?resStr(xi):g.str[h],sa=a===G.uc?resStr(xi):g.str[a];
  const gh=pois(Math.min(3.4,1.35*Math.exp((sh-sa)/20))+.15),ga=pois(Math.min(3.4,1.35*Math.exp((sa-sh)/20))+.1);addRes(g,h,a,gh,ga);out.push([h,a,gh,ga]);
  if(us){mine={h,a,gh,ga,xi,sc:resScorers(xi,h===G.uc?gh:ga,Math.sign(h===G.uc?gh-ga:ga-gh))}}}
 g.res.push(out);g.r++;return mine}
function resScorers(xi,goals,res){const W={ST:5,FL:3.5,OM:3,ZM:1.5,DM:.7,AV:.5,IV:.5,TW:0};const ps=xi.map(P);const sc=[];const top=G.res.cur.top;
 const rt=stf('rt'),f=RES_FOC[G.res.foc]||RES_FOC.bal;
 for(const p of ps){p.rst=p.rst||[0,0,0,0];p.rst[0]++;p.mo=clamp(p.mo+(res>0?3:1),0,100);p.fo=clamp(p.fo+res*.8,-10,10);p.fi=clamp(p.fi-ri(4,9),20,100);
  if(p.a<=23&&p.s<p.pt)p.s=Math.min(p.pt,p.s+(p.pt-p.s)*.007*(1+.5*rt)*f[2]*(.6+R()*.8))}
 for(let i=0;i<goals;i++){const ws=ps.map(p=>(W[p.p]||1)*Math.max(.2,p.s/40));const tot=ws.reduce((s,x)=>s+x,0);if(!tot)break;let r=R()*tot,j=0;while(r>ws[j]&&j<ws.length-1){r-=ws[j];j++}const p=ps[j];p.rst[1]++;top[p.id]=(top[p.id]||0)+1;sc.push(p.id)}
 return sc}
function resWeek(st,rep){const r=G.res;if(r&&r.on)resTasks(st);if(!r||!r.on||st.k!=='L')return;if(!r.cur||r.cur.y!==G.y||r.c!==UC().c)resSetup();const R0=UL().fx.length;
 const tier=resTier();const ns=R0;
 for(let i=0;i<r.cur.lg.length;i++){const g=r.cur.lg[i];const target=Math.min(g.fx.length,Math.floor((st.r+1)*g.fx.length/R0));while(g.r<target){const m=resPlayRound(g);if(m&&i===tier){
   const home=m.h===G.uc;const att=home?Math.round((120+G.fan*6+resStr(m.xi)*3)*(.8+R()*.4)*clamp(1.5-(r.price||0)/12,.2,1.5)):0;if(att)book('U23: Zuschauer',Math.round(att*(r.price||0)));m.att=att;(rep.resr=rep.resr||[]).push(m)}}}
 if(tier>=0&&r.cur.lg[tier]&&r.cur.lg[tier].ids.includes(G.uc)){book('U23: Spielbetrieb',-[6000,4500,3000][Math.min(2,tier)]);if(r.sp){book('U23: Sponsor',Math.round(r.sp.fix/ns))}}}
// Trainingseffekt für Reservespieler (in weeklyTraining)
function resTrainG(){const f=RES_FOC[(G.res&&G.res.foc)||'bal']||RES_FOC.bal;if(G.res&&G.res.foc==='erste')return null;return{g:1.15*(1+.35*stf('rt')+.2*stf('rc'))*f[2],rec:13*f[3]}}
function resFinish(){const r=G.res;if(!r||!r.cur||r.cur.done)return;const c=r.cur;c.done=1;const tier=resTier();
 for(const g of c.lg)while(g.r<g.fx.length)resPlayRound(g);
 const tabs=c.lg.map(g=>table(g));
 if(tier>=0&&c.lg[tier].ids.includes(G.uc)){const pos=tabs[tier].indexOf(G.uc)+1;const n=tabs[tier].length;const pr=niceRound((n-pos+1)*[15000,8000,5000][Math.min(2,tier)]);book('U23: Ligaprämie',pr);
  const ts=Object.entries(c.top).sort((a,b)=>b[1]-a[1])[0];r.hist.unshift({y:c.y,lg:tier,pos,n,ch:tabs[tier][0],pts:c.lg[tier].tbl[G.uc][6],top:ts&&P(+ts[0])?pname(P(+ts[0]))+' ('+ts[1]+')':''});if(r.hist.length>30)r.hist.length=30;
  news('U23: Platz '+pos+' in der '+resName(tier)+(pos===1?' – Meister!':'')+'. Ligaprämie '+fmtM(pr)+'.','youth');if(pos===1){G.nlzr=clamp((G.nlzr==null?30:G.nlzr)+3,0,100);G.fan=clamp(G.fan+1,0,100)}}
 r.champs=tabs.map(t=>t[0]);
 // Auf- und Abstieg: je 2
 const mem=tabs.map(t=>t.slice());const moves=[];
 for(let i=0;i<mem.length-1;i++){const k=Math.min(2,Math.floor(mem[i].length/4),Math.floor(mem[i+1].length/4));if(!k)continue;const down=tabs[i].slice(-k),up=tabs[i+1].slice(0,k);
  mem[i]=mem[i].filter(id=>!down.includes(id)).concat(up);mem[i+1]=mem[i+1].filter(id=>!up.includes(id)).concat(down);
  if(up.includes(G.uc))moves.push('Aufstieg in die '+resName(i));if(down.includes(G.uc))moves.push('Abstieg in die '+resName(i+1))}
 r.mem=mem;if(moves.length){news('U23: '+moves.join(', ')+'!','youth');r.hist[0]&&(r.hist[0].mv=moves.join(', '))}
 if(r.off){r.on=false;r.off=false;r.mem=r.mem.map(m=>m.filter(id=>id!==G.uc));const cl=UC();for(const id of r.sq){const p=P(id);if(p&&p.cl===G.uc){delete p.res;cl.sq.push(id)}}r.sq=[];r.sp=null;news('Die U23-Mannschaft ist abgemeldet. Ihre Spieler gehören wieder zum Profikader.','youth')}
 if(r.sp){r.sp.yrs--;if(r.sp.yrs<=0){news('Der Vertrag mit dem U23-Sponsor '+r.sp.n+' ist ausgelaufen.','board');r.sp=null}}r.spo=null}
// Kaderwechsel
function resToRes(pid){const r=resInit();const p=P(pid);if(!r.on)return 'Melde zuerst eine U23-Mannschaft an.';if(!p||p.cl!==G.uc||p.res)return 'Nicht möglich.';if(p.ln)return 'Leihspieler können nicht in die U23.';
 if(r.sq.length>=RES_MAX)return 'Der U23-Kader ist voll (max. '+RES_MAX+').';const cl=UC();if(cl.sq.length<=16)return 'Die 1. Mannschaft braucht mindestens 16 Spieler.';
 cl.sq=cl.sq.filter(x=>x!==pid);if(cl.xi)cl.xi=cl.xi.map(x=>x===pid?null:x);if(cl.bench)cl.bench=cl.bench.filter(x=>x!==pid);if(G.capt===pid)G.capt=null;
 p.res=1;r.sq.push(pid);p.rst=p.rst||[0,0,0,0];const avg=cl.sq.map(P).reduce((s,x)=>s+x.s,0)/cl.sq.length;if(p.s>=avg&&p.a>23)p.mo=clamp(p.mo-8,0,100);return ''}
function resToFirst(pid){const r=G.res;const p=P(pid);if(!r||!p||!p.res)return 'Nicht möglich.';const cl=UC();if(cl.sq.length>=32)return 'Der Profikader ist voll (max. 32).';
 r.sq=r.sq.filter(x=>x!==pid);r.xi=(r.xi||[]).filter(x=>x!==pid);delete p.res;cl.sq.push(pid);p.mo=clamp(p.mo+4,0,100);return ''}
function resFromYouth(id){const r=resInit();const p=G.Y[id];if(!r.on)return 'Melde zuerst eine U23-Mannschaft an.';if(!p)return 'Spieler nicht gefunden.';if(p.a<17)return 'In die U23 erst ab 17 Jahren.';if(r.sq.length>=RES_MAX)return 'Der U23-Kader ist voll.';
 delete G.Y[id];delete p.y;p.cl=-1;p.c=G.y+2;p.w=Math.max(8000,niceRound(wageFor(p)*.4));p.mo=85;G.P[id]=p;moveP(p,G.uc,{t:'youth'});const cl=UC();cl.sq=cl.sq.filter(x=>x!==id);p.res=1;r.sq.push(id);p.rst=[0,0,0,0];
 news(pname(p)+' wechselt aus der Jugend in die U23 (Vertrag bis '+p.c+', '+fmtM(p.w)+'/Jahr).','youth');return ''}
function resRegister(){const r=resInit();if(r.on){if(r.off){r.off=false;return 'Die Abmeldung ist zurückgenommen.'}return ''}r.on=true;if(!r.mem||r.c!==UC().c)resMemInit();else if(resTier()<0)r.mem[r.mem.length-1].push(G.uc);
 const now=!r.cur||r.cur.y!==G.y;if(!now){/* Saison läuft schon */}
 news('Die U23-Mannschaft ist angemeldet'+(now?' und startet in dieser Saison in der '+resName(resTier()):' und startet zur nächsten Saison in der '+resName(resTier()))+'.','youth');return ''}
function resSpOffers(){const t=Math.max(0,resTier());const b=[120000,70000,40000][Math.min(2,t)];return shuffle(SPONSORS.slice()).slice(0,3).map(n=>({n,fix:niceRound(b*(.7+R()*.6)),yrs:ri(1,3)}))}
function resSign(i){const r=G.res;if(!r.spo)return;const o=r.spo[i];if(!o)return;r.sp=Object.assign({},o);r.spo=null;news('Neuer Trikotsponsor der U23: '+o.n+' ('+fmtM(o.fix)+' pro Saison, '+o.yrs+' '+(o.yrs>1?'Jahre':'Jahr')+').','board')}

// ---------- TV-Gelder: Liga (Sockel, Platzierung, Live, Fünfjahreswertung), Pokal, Europapokal ----------
const tvA=L=>L.tv*1e6*.5;// durchschnittliches TV-Geld pro Verein und Saison
const TV_SPLIT={so:.5,pl:.25,lv:.15,f5:.1};
const tvLiveN=L=>L.t===1?2:1;
function tvLiveFee(L){return niceRound(TV_SPLIT.lv*tvA(L)*L.ids.length/(Math.max(1,L.fx.length)*tvLiveN(L)*2))}
function tvLeagueLive(L,announce){if(!L||!L.fx)return;if(L.liveY!==G.y){L.live={};L.liveY=G.y;L.liveC={}}const cnt=L.liveC||(L.liveC={});const tb=L.r>0?table(L):null;
 for(let r=L.r;r<Math.min(L.fx.length,L.r+4);r++){if(L.live[r])continue;const top=new Set(tb?tb.slice(0,4):[]);
  const sc=L.fx[r].map(([h,a])=>[h,a,C(h).ts+C(a).ts+(top.has(h)&&top.has(a)?8:top.has(h)||top.has(a)?3:0)+R()*10-4*((cnt[h]||0)+(cnt[a]||0))]).sort((x,y)=>y[2]-x[2]);
  L.live[r]=sc.slice(0,tvLiveN(L)).map(x=>[x[0],x[1]]);L.live[r].forEach(([h,a])=>{cnt[h]=(cnt[h]||0)+1;cnt[a]=(cnt[a]||0)+1});
  if(announce&&L===UL()){const m=L.live[r].find(x=>x[0]===G.uc||x[1]===G.uc);if(m)news('📺 Live im TV: '+(r+1)+'. Spieltag, '+C(m[0]).name+' – '+C(m[1]).name+'. Zusatzeinnahme ca. '+fmtM(tvLiveFee(L))+'.','info')}}}
const tvIsLive=(L,r)=>!!(L&&L.live&&L.liveY===G.y&&L.live[r]&&L.live[r].some(x=>x[0]===G.uc||x[1]===G.uc));
// Fünfjahreswertung
function tv5Pts(X,id,pos){return (5-X.t)*25+(X.ids.length-pos+1)}
function tv5W(X){const h=G.tv5h||[];const byTs=X.ids.slice().sort((a,b)=>C(b).ts-C(a).ts);const out={};
 for(const id of X.ids){const v=h.map(e=>e.p[id]).filter(x=>x!=null);out[id]=v.length?v.reduce((s,x)=>s+x,0)/v.length:tv5Pts(X,id,byTs.indexOf(id)+1)}return out}
function tv5Rank(X){const w=tv5W(X);return X.ids.slice().sort((a,b)=>w[b]-w[a])}
function tvSeasonEnd(){const rec={};
 for(const X of G.L){if(!X.ids||!X.ids.length)continue;const tb=table(X);const n=tb.length;const A=tvA(X);
  const wp=tb.map((id,i)=>1+2*(n-1-i)/Math.max(1,n-1));const sp=wp.reduce((s,x)=>s+x,0);
  const w5=tv5W(X);const s5=X.ids.reduce((s,id)=>s+w5[id],0)||1;
  tb.forEach((id,i)=>{const pl=niceRound(TV_SPLIT.pl*A*n*wp[i]/sp),f5=niceRound(TV_SPLIT.f5*A*n*w5[id]/s5);
   if(id===G.uc){book('TV Platzierung',pl);book('TV Fünfjahreswertung',f5);G.tvLast={y:G.y,pos:i+1,pl,f5,rank:tv5Rank(X).indexOf(id)+1}}else C(id).money+=pl+f5;rec[id]=tv5Pts(X,id,i+1)})}
 G.tv5h=G.tv5h||[];G.tv5h.unshift({y:G.y,p:rec});if(G.tv5h.length>5)G.tv5h.length=5;
 if(G.tvLast)news('TV-Abrechnung '+seasonLbl(G.y)+': Platzierungsgeld '+fmtM(G.tvLast.pl)+' (Platz '+G.tvLast.pos+'), Fünfjahreswertung '+fmtM(G.tvLast.f5)+' (Rang '+G.tvLast.rank+' der Liga).','board')}
// Landespokal
const tvCupRound=r=>niceRound((UL().tv*1e6*.002+10000)*Math.pow(1.45,r));
function tvCupLive(){const cup=G.cup;if(!cup||!cup.draw)return;const all=cup.alive.length<=8;
 cup.lv=all?cup.draw.map(m=>[m[0],m[1]]):[cup.draw.map(m=>[m[0],m[1],Math.max(C(m[0]).ts,C(m[1]).ts)+Math.abs(C(m[0]).ts-C(m[1]).ts)*.6+R()*3]).sort((x,y)=>y[2]-x[2])[0]].map(x=>[x[0],x[1]]);
 const m=cup.lv.find(x=>x[0]===G.uc||x[1]===G.uc);if(m&&!all)news('📺 Unser Pokalspiel '+C(m[0]).name+' – '+C(m[1]).name+' wird live im TV übertragen.','info')}
function tvCupLiveFee(opp){return niceRound(tvCupRound(G.cup.r)*1.2*(1+Math.max(0,C(opp).ts-UC().ts)/20))}
// Europapokal: Marktpool in der Ligaphase, danach Verhandlungen je Heimspiel
const EU_TVB={cl:900000,el:350000,ecl:150000},EU_TVL={cl:600000,el:220000,ecl:100000};
function tvMarketF(){const top=G.L.filter(X=>X.ci===UL().ci).sort((a,b)=>a.t-b.t)[0];return clamp((top?top.tv:UL().tv)/40,.25,2.2)}
const tvEuLeague=k=>EU_TVL[k];// Ligaphase: zentral vermarktet, für alle Vereine gleich
const tvEuFinal=k=>EU_TVB[k]*4;
function tvEuValue(k,stage,opp){return niceRound(EU_TVB[k]*[1,1.4,1.9,2.6,3.5][stage]*tvMarketF()*(1+(C(opp).ts-62)/80)*(1+(UC().ts-62)/120))}
function tvEuInit(){if(!G.eutv||G.eutv.y!==G.y)G.eutv={y:G.y,deals:{},pkg:null,neg:{}};return G.eutv}
// bekannte Heimspiele in der K.-o.-Phase (ohne Auslosung auszulösen)
function tvEuHomeGames(){const k=euUserComp();if(!k||!G.eu)return[];const comp=G.eu.comps[k];const out=[];
 for(let s=Math.max(0,G.step);s<G.sched.length;s++){const st=G.sched[s];if(st.k!=='E'||st.e<8||st.e===16)continue;const i=st.e;const stage=Math.floor((i-8)/2);const stg=comp.ko[stage];if(!stg)continue;
  const t=stg.ties.find(t=>(t.h===G.uc||t.a===G.uc)&&t.w==null);if(!t)continue;const lg=euLeg(i);
  if(lg===1&&t.h===G.uc&&!t.l1)out.push({i,s,k,stage,opp:t.a});if(lg===2&&t.a===G.uc&&!t.l2)out.push({i,s,k,stage,opp:t.h})}return out}
const TV_BC=[['Sportkanal 1','Free-TV',.85,1.05],['Premium Sport','Pay-TV',.95,1.2],['StreamArena','Streaming',.75,1.12]];
function tvEuNeg(g){const e=tvEuInit();const key=g.i;if(!e.neg[key]){const V=tvEuValue(g.k,g.stage,g.opp);e.neg[key]={V,offers:TV_BC.map(([n,t,a,b])=>({n,t,fee:niceRound(V*(a-.15+R()*.12)),max:niceRound(V*(a+R()*(b-a))),pat:3}))}}return e.neg[key]}
function tvEuAsk(g,bi,fee){const e=tvEuInit();const N=tvEuNeg(g);const o=N.offers[bi];if(!o||o.pat<=0)return{msg:'Dieser Sender verhandelt nicht mehr.'};fee=Math.round(fee);
 if(fee<=o.fee)return tvEuSign(g,bi,o.fee);if(fee<=o.max){return tvEuSign(g,bi,fee)}
 o.pat--;if(o.pat<=0)return{msg:o.n+' steigt aus den Verhandlungen aus.'};o.fee=niceRound(o.fee+(o.max-o.fee)*.5);return{msg:o.n+' bessert nach: '+fmtM(o.fee)+'. Mehr ist kaum drin.'}}
function tvEuSign(g,bi,fee){const e=tvEuInit();const o=tvEuNeg(g).offers[bi];e.deals[g.i]={n:o.n,fee:Math.round(fee)};news('TV-Rechte für das Heimspiel gegen '+C(g.opp).name+' an '+o.n+' verkauft: '+fmtM(fee)+'.','board');return{ok:1,msg:'Einigung mit '+o.n+': '+fmtM(fee)+'.'}}
function tvEuPkgOffer(){const gs=tvEuHomeGames();if(!gs.length)return null;const g=gs[0];return{n:'Premium Sport',rate:.9,ex:niceRound(tvEuValue(g.k,g.stage,g.opp)*.9)}}
function tvEuPkg(){const e=tvEuInit();const o=tvEuPkgOffer();if(!o)return 'Gerade steht kein Heimspiel an.';e.pkg={n:o.n,rate:o.rate,k:euUserComp()};news('Paketvertrag: '+o.n+' überträgt alle restlichen Heimspiele im Europapokal (90 % des Marktwerts je Spiel).','board');return ''}
function tvEuPayHome(i,opp,k){const e=tvEuInit();const stage=Math.floor((i-8)/2);const V=tvEuValue(k,stage,opp);let fee,why;
 if(e.deals[i]){fee=e.deals[i].fee;why=e.deals[i].n}else if(e.pkg&&e.pkg.k===k){fee=niceRound(V*e.pkg.rate);why=e.pkg.n+' (Paket)'}else{fee=niceRound(V*.5);why='Notvergabe';news('Keine TV-Vereinbarung für das Heimspiel gegen '+C(opp).name+' – die Rechte gingen kurzfristig für nur '+fmtM(fee)+' weg.','board')}
 book('TV Europapokal',fee);return{fee,why}}

// ---------- Mitarbeiter-Markt: Abwerben, Vereinslose, Abwerbeversuche, Zufriedenheit ----------
const SAT_L=['unzufrieden','zufrieden','sehr zufrieden'],SAT_I=['☹️','🙂','😀'];
const stSat=s=>s.sat==null?1:s.sat;
function mkStaffAt(k,q,cid){const c=cid>=0?C(cid):UC();const pool=NPS[NATPOOL[c.c]||'ENG'];q=clamp(Math.round(q),15,99);return{id:(G.smn=(G.smn||0)+1),k,n:pick(pool[0])+' '+pick(pool[1]),a:ri(28,63),q,w:staffWage(k,q),c:cid>=0?G.y+ri(0,3):G.y,cl:cid,wr:R(),co:c.c}}
function smkClub(){const L=G.L.filter(X=>X.ids&&X.ids.length);const mine=L.filter(X=>X.ci===UL().ci);const top=L.filter(X=>X.t===1);const pool=R()<.4?mine:top;const X=pick(pool.length?pool:L);return pick(X.ids)}
function smkNew(free){const k=pick(STAFF.map(r=>r[0]));if(free){const q=clamp(UC().ts*.8+gauss()*14,20,92);const s=mkStaffAt(k,q,-1);s.co=pick(COUNTRIES.slice(0,40)).c;s.w=niceRound(s.w*.85);return s}
 const cid=smkClub();const c=C(cid);if(!c||c.id===G.uc||c.nat)return null;return mkStaffAt(k,c.ts*.85+gauss()*9-6,cid)}
function smkInit(){if(G.smk&&G.smk.length)return;G.smk=[];for(let i=0;i<150;i++){const s=smkNew(false);if(s)G.smk.push(s)}for(let i=0;i<30;i++)G.smk.push(smkNew(true))}
function stWill(s){if(s.cl<0)return 2;const c=C(s.cl);if(!c)return 2;let v=(UC().ts-c.ts)/8+(s.c<=G.y?1.5:0)+s.wr*2.2-1-(s.q>UC().ts+12?1:0)+(G.L[UC().lg].t<G.L[c.lg].t?1:0);return v>=1?2:v>=-.6?1:0}
const WILL_L=['will bleiben','unentschlossen','offen'];
function stRef(s){if(s.cl<0)return 0;return niceRound(Math.max(.5,s.c-G.y+1)*s.w*.9*(s.q>=70?1.3:1))}
function stClubNeg(id,fee){const s=(G.smk||[]).find(x=>x.id===id);if(!s)return{msg:'Nicht mehr verfügbar.'};if(s.cl<0)return{ok:1,msg:'Vereinslos – keine Entschädigung nötig.'};
 if(stWill(s)===0)return{msg:s.n+' will bei '+C(s.cl).name+' bleiben.'};if(s.blk&&s.blk>G.step)return{msg:C(s.cl).name+' will vorerst nicht mehr verhandeln.'};
 const t=s.tk||(s.tk={n:0,max:niceRound(stRef(s)*(1.05+R()*.35))});fee=Math.round(fee);
 if(fee>=t.max){s.deal={fee,exp:G.step+4};return{ok:1,msg:C(s.cl).name+' ist einverstanden: '+fmtM(fee)+' Entschädigung. Jetzt mit '+s.n+' über den Vertrag sprechen.'}}
 t.n++;if(t.n>=3){s.blk=G.step+3;s.tk=null;return{msg:C(s.cl).name+' bricht die Gespräche ab. Frühestens in 3 Wochen wieder.'}}
 return{msg:C(s.cl).name+': „Darunter geben wir ihn nicht her.“ Gefordert sind eher '+fmtM(niceRound(t.max*(1+.08*(2-t.n))))+'. (noch '+(3-t.n)+' Versuch'+(3-t.n>1?'e':'')+')'}}
function stDem(s){if(s.dem==null){s.dem=niceRound(Math.max(s.w*(s.cl<0?1:1.12),staffWage(s.k,s.q))*(stWill(s)===1?1.1:1));s.pat=3}return s.dem}
function stPoach(id,wage,yrs,swap,bo){bo=sbClean(bo);const s=(G.smk||[]).find(x=>x.id===id);if(!s)return{end:1,msg:'Nicht mehr verfügbar.'};const role=STAFF.find(x=>x[0]===s.k)[1];
 if(s.cl>=0&&(!s.deal||s.deal.exp<G.step))return{msg:'Zuerst mit '+C(s.cl).name+' über die Entschädigung einigen.'};const fee=s.cl>=0?s.deal.fee:0;
 if(UC().money<fee)return{msg:'Für die Entschädigung reicht das Geld nicht.'};yrs=clamp(+yrs||2,1,4);const dem=Math.round(stDem(s)*(1+Math.max(0,yrs-2)*.02));wage=Math.round(wage);const pk=wage+sbVal(bo,yrs);
 if(pk<dem*.97){if(pk>=dem*.82){s.pat--;if(s.pat<=0){G.smk=G.smk.filter(x=>x!==s);return{end:1,msg:s.n+' hat genug und sagt ab.'}}s.dem=niceRound(dem-(dem-pk)*(.25+R()*.25));return{msg:'„Da müssen Sie noch etwas drauflegen.“ Neue Forderung: '+fmtM(s.dem)+' pro Jahr.'}}
  s.pat-=2;if(s.pat<=0){G.smk=G.smk.filter(x=>x!==s);return{end:1,msg:s.n+' ist verärgert und sagt ab.'}}return{msg:'„Das ist weit unter meinem Wert.“ Forderung: '+fmtM(dem)+' pro Jahr.'}}
 const old=G.staff[s.k];let oldTxt='';
 if(old&&old.cl===G.uc){if(swap&&s.cl>=0&&old.q>=s.q-18){oldTxt=old.n+' wechselt im Gegenzug zu '+C(s.cl).name+'.';G.sthist=G.sthist||[];G.sthist.unshift({y:G.y,t:old.n+' ('+role+') an '+C(s.cl).name+' abgegeben'})}
  else{const sev=niceRound(Math.max(0,old.c-G.y+1)*old.w*.5);book('Abfindungen',-sev);oldTxt=old.n+' wurde freigestellt (Abfindung '+fmtM(sev)+')'+(swap&&s.cl>=0?' – '+C(s.cl).name+' wollte ihn nicht':'')+'.'}}
 if(fee){book('Ablöse Mitarbeiter',-fee);C(s.cl).money+=fee}
 if(bo.hg)book('Handgelder Mitarbeiter',-bo.hg);const b2=Object.assign({},bo);delete b2.hg;G.staff[s.k]={k:s.k,n:s.n,a:s.a,q:s.q,w:wage,c:G.y+yrs-1,cl:G.uc,sat:2,bo:b2};G.smk=G.smk.filter(x=>x!==s);
 const from=s.cl>=0?C(s.cl).name:'vereinslos';G.sthist=G.sthist||[];G.sthist.unshift({y:G.y,t:s.n+' ('+role+') '+(s.cl>=0?'von '+from+' geholt, Ablöse '+fmtM(fee):'vereinslos verpflichtet')});if(G.sthist.length>30)G.sthist.length=30;
 news('Neuer '+role+': '+s.n+' (Qualität '+s.q+') kommt '+(s.cl>=0?'von '+from+(fee?' für '+fmtM(fee)+' Entschädigung':''):'als Vereinsloser')+'. '+oldTxt,'board');return{ok:1,end:1,msg:s.n+' unterschreibt bis '+(G.y+yrs-1)+'. '+oldTxt}}
// Bewerber ablehnen: Nachrücker nach 1–2 Wochen
function staffReject(k,i){const c=(G.stm[k]||[])[i];if(!c)return;G.stm[k].splice(i,1);(G.stmq=G.stmq||[]).push({k,at:G.step+ri(1,2)})}
// Abwerbeversuche anderer Vereine
function stOffWeek(){G.stoff=(G.stoff||[]).filter(o=>G.step-o.w<3&&G.staff[o.k]&&G.staff[o.k].cl===G.uc&&G.staff[o.k].n===o.n);
 for(const k in G.staff){const s=G.staff[k];if(s.cl!==G.uc||G.stoff.some(o=>o.k===k))continue;const pr=.003+(s.q>=70?.006:0)+(stSat(s)===0?.012:0);if(R()>pr)continue;
  const big=G.C.filter(c=>!c.nat&&!c.guest&&c.id!==G.uc&&G.L[c.lg]&&c.ts>UC().ts+2&&c.ts<UC().ts+20);if(!big.length)continue;const b=pick(big);
  const ref=Math.max(20000,niceRound(Math.max(.5,s.c-G.y+1)*s.w*.9*(s.q>=70?1.3:1)));const fee=niceRound(ref*(.8+R()*.4));
  G.stoff.push({k,n:s.n,cid:b.id,fee,max:niceRound(fee*(1.1+R()*.3)),want:R()<[.9,.6,.3][stSat(s)],w:G.step});
  news(b.name+' will unseren '+STAFF.find(x=>x[0]===k)[1]+' '+s.n+' abwerben und bietet '+fmtM(fee)+' Entschädigung.','offer')}}
function stOffAcc(i){const o=G.stoff[i];if(!o)return;const s=G.staff[o.k];const role=STAFF.find(x=>x[0]===o.k)[1];book('Entschädigung Mitarbeiter',o.fee);C(o.cid).money-=o.fee;delete G.staff[o.k];G.stoff.splice(i,1);
 G.sthist=G.sthist||[];G.sthist.unshift({y:G.y,t:o.n+' ('+role+') an '+C(o.cid).name+' verloren, Entschädigung '+fmtM(o.fee)});news(o.n+' wechselt als '+role+' zu '+C(o.cid).name+'. Wir erhalten '+fmtM(o.fee)+'.','board')}
function stOffRej(i){const o=G.stoff[i];if(!o)return'';const s=G.staff[o.k];G.stoff.splice(i,1);if(s&&o.want){s.sat=Math.max(0,stSat(s)-1);return s.n+' ist enttäuscht, dass er nicht wechseln darf.'}return 'Angebot abgelehnt.'}
function stOffRaise(i){const o=G.stoff[i];if(!o)return'';const s=G.staff[o.k];G.stoff.splice(i,1);if(!s)return'';s.w=niceRound(s.w*1.1);s.sat=Math.min(2,stSat(s)+1);return s.n+' bleibt – mit 10 % mehr Gehalt ('+fmtM(s.w)+'/Jahr).'}
function stOffCnt(i,amt){const o=G.stoff[i];if(!o)return'';const c=C(o.cid);amt=Math.round(amt);if(amt<=o.fee)return 'Die Forderung liegt unter dem Angebot.';
 if(amt<=o.max){o.fee=niceRound(amt);o.cnt=(o.cnt||0)+1;return c.name+' akzeptiert '+fmtM(o.fee)+'. Du kannst jetzt annehmen.'}
 if(amt<=o.max*1.25&&!(o.cnt>=2)){o.cnt=(o.cnt||0)+1;o.fee=niceRound(o.fee+(o.max-o.fee)*.6);return c.name+' bessert nach: '+fmtM(o.fee)+'.'}
 G.stoff.splice(i,1);return c.name+' zieht das Angebot zurück.'}
// wöchentlich: Markt bewegt sich, Nachrücker, Abwerbeversuche
function stWeek(){smkInit();crsWeek();
 for(let n=0;n<4;n++){const emp=G.smk.filter(s=>s.cl>=0&&!s.deal);if(!emp.length)break;const s=pick(emp);G.smk=G.smk.filter(x=>x!==s);
  if(s.q>=88&&R()<.4){const to=smkClub();if(C(to)&&to!==s.cl&&to!==G.uc)news(s.n+' ('+STAFF.find(x=>x[0]===s.k)[1]+', Qualität '+s.q+') wechselt von '+C(s.cl).name+' zu '+C(to).name+'.','transfer')}
  const nw=smkNew(false);if(nw)G.smk.push(nw)}
 if(R()<.35){const fr=G.smk.filter(s=>s.cl<0);if(fr.length>20)G.smk=G.smk.filter(x=>x!==pick(fr));G.smk.push(smkNew(true))}
 G.stmq=(G.stmq||[]).filter(q=>{if(G.step<q.at)return true;const nx=Object.assign(mkStaff(q.k,clamp(UC().ts*.8+gauss()*14,20,97)),{c:0});nx.dem=nx.w;(G.stm[q.k]=G.stm[q.k]||[]).push(nx);return false});
 stOffWeek()}
function stSeasonSat(){const ok=G.hist&&G.hist[0]?G.hist[0].ok:true;for(const k in G.staff||{}){const s=G.staff[k];if(s.cl!==G.uc)continue;let v=stSat(s)+(ok?1:-1);if(s.w<staffWage(k,s.q)*.9)v--;s.sat=clamp(v,0,2)}
 if(G.smk)for(const s of G.smk){if(s.cl>=0&&s.c<G.y){s.cl=-1;s.tk=null;s.deal=null}else if(s.cl>=0)s.a++}G.stoff=[]}

// Aufgaben an den U23-Trainer
const RES_TASKS=[['line','Aufstellung','Stellt vor jedem Spiel die U23 auf (höchstens 3 Spieler über 23).'],['train','Trainingsschwerpunkt','Wählt jede Woche den passenden Schwerpunkt für den Kader.'],['youth','Jugendspieler übernehmen','Holt reife Talente ab 17 aus der Jugend in die U23, solange Platz ist (bis 20 Spieler).'],['spon','Trikotsponsor','Schließt einen Sponsorvertrag ab, wenn keiner läuft.']];
const resTaskOn=k=>!!(G.res&&G.res.tasks&&G.res.tasks[k]&&stf('rt')>0);
function resTasks(st){const r=G.res;const q=stf('rt');if(!q)return;
 if(resTaskOn('line')){r.auto=true}
 if(resTaskOn('train')){const ps=resSq().map(P);if(ps.length){const age=ps.reduce((s,p)=>s+p.a,0)/ps.length,fit=ps.reduce((s,p)=>s+p.fi,0)/ps.length;let f=fit<75?'form':age<=22?'jung':'bal';if(R()>q*.8+.2)f=pick(Object.keys(RES_FOC).filter(x=>x!=='erste'));r.foc=f}}
 if(resTaskOn('youth')&&r.sq.length<20){const ys=Object.values(G.Y).filter(p=>p.a>=17);if(ys.length){ys.sort((a,b)=>R()<q?(b.pt-a.pt):(b.s-a.s));const y=ys[0];if(stars(y)>=2||y.a>=18){const m=resFromYouth(y.id);if(!m)news('U23-Trainer: '+pname(P(y.id))+' aus der Jugend in die U23 geholt.','youth')}}}
 if(resTaskOn('spon')&&!r.sp){r.spo=r.spo||resSpOffers();const i=r.spo.map((o,i)=>[i,o.fix*(q>.5?1:R()+.5)]).sort((a,b)=>b[1]-a[1])[0][0];resSign(i)}}

// ---------- Schulungen für Mitarbeiter ----------
const CRS=[['grund','Grundkurs','Wochenendseminar mit Praxisteil',1,[2,4],.1],['aufbau','Aufbaulehrgang','Lehrgang beim Verband mit Prüfung',2,[4,7],.25],['lizenz','Lizenz- und Expertenkurs','Internationaler Lehrgang mit Hospitation bei einem Spitzenklub',4,[7,12],.5]];
function crsCost(k,t){const s=G.staff[k];const c=CRS.find(x=>x[0]===t);const v=Math.max(2000,staffWage(k,Math.max(40,s.q))*c[5]*clamp(staffLf(),.6,2));return Math.round(v/500)*500}
function crsGain(k,t){const s=G.staff[k];const c=CRS.find(x=>x[0]===t);const f=clamp((100-s.q)/45,.2,1.2)*(s.a<40?1.15:s.a>55?.75:1);return[Math.max(1,Math.round(c[4][0]*f)),Math.max(1,Math.round(c[4][1]*f))]}
function crsStart(k,t){const s=G.staff[k];const c=CRS.find(x=>x[0]===t);if(!s||s.cl!==G.uc||!c)return 'Nicht möglich.';if(s.crs)return s.n+' ist bereits auf Schulung.';
 if(s.q>=99)return s.n+' ist bereits auf höchstem Niveau.';if((s.crsY===G.y?s.crsN:0)>=2)return s.n+' war in dieser Saison schon zweimal auf Schulung.';
 const cost=crsCost(k,t);if(UC().money<cost)return 'Dafür reicht das Geld nicht ('+fmtM(cost)+').';const[g0,g1]=crsGain(k,t);
 book('Fortbildung',-cost);s.crs={t,wl:c[3],g:ri(g0,g1)};if(s.crsY!==G.y){s.crsY=G.y;s.crsN=0}s.crsN++;
 news(STAFF.find(x=>x[0]===k)[1]+' '+s.n+' besucht den '+c[1]+' ('+c[3]+' '+(c[3]>1?'Wochen':'Woche')+', '+fmtM(cost)+').','board');return ''}
function crsWeek(){for(const k in G.staff||{}){const s=G.staff[k];if(!s.crs||s.cl!==G.uc)continue;s.crs.wl--;if(s.crs.wl>0)continue;const c=CRS.find(x=>x[0]===s.crs.t);const q0=s.q;s.q=Math.min(99,s.q+s.crs.g);delete s.crs;s.sat=Math.min(2,stSat(s)+1);
 news(s.n+' hat den '+c[1]+' abgeschlossen: Qualität '+q0+' → '+s.q+'. Mit der besseren Qualifikation steigen auch seine Gehaltswünsche.','board')}}

// ---------- Stadionneubau ----------
const NB_SITE={alt:['Am alten Standort','Abriss und Neubau – günstig, aber während der Bauzeit spielen wir im Ausweichstadion.',1,0,0],rand:['Neues Grundstück am Stadtrand','Etwas teurer (Grundstück). Das alte Stadion bleibt bis zur Eröffnung in Betrieb und wird danach verkauft.',1.08,1,0],city:['Innenstadtlage','Am teuersten, dafür dauerhaft mehr Zuschauer und VIP-Umsatz. Das alte Stadion wird verkauft.',1.35,1,.08]};
const NB_PK={dach:['Dach rundum','alle Plätze überdacht, bessere Akustik',220,0],heiz:['Rasenheizung','keine Spielausfälle im Winter, bester Rasen',0,1500000],video:['Videowürfel 360°','größte Anzeigetafel ab Eröffnung',0,5500000],biz:['Business-Seats','mehr VIP-Umsatz',0,2500000],museum:['Museum & Fanshop','eigene Einnahmen jede Woche',0,3000000],hybrid:['Hybridrasen','robuster Rasen, kleiner Heimvorteil',0,1000000],solar:['Solardach','30 % weniger Unterhalt',0,4000000]};
const NB_MODE={std:['Standard','etwa 2 Saisons',1,95],exp:['Express','etwa 1 Saison, rund 30 % teurer',1.3,55],fert:['Fertigbau-Arena','günstig und schnell, aber weniger Atmosphäre',.8,45]};
function nbCost(o){const site=NB_SITE[o.site]||NB_SITE.alt;const cap=o.cap;const loge=Math.round(cap*o.loge/100),steh=Math.round(cap*o.steh/100),sitz=cap-loge-steh;
 const f=1+cap/150000;let seats=(steh*900+sitz*1600+loge*9000)*f;if(o.pk.dach)seats+=cap*NB_PK.dach[2]*f;
 let pk=0;for(const k in o.pk)if(o.pk[k])pk+=NB_PK[k][3];const land=site[3]?niceRound(2e6+cap*120):0;const demo=o.site==='alt'?niceRound(cap*40+5e5):0;
 const sub=(seats+pk)*site[2]*NB_MODE[o.mode][2];return{seats:niceRound(seats*site[2]*NB_MODE[o.mode][2]),pk:niceRound(pk*site[2]*NB_MODE[o.mode][2]),land,demo,tot:niceRound(sub+land+demo),weeks:NB_MODE[o.mode][3],steh,sitz,loge}}
function nbRev(){if(G.bil&&G.bil[0]){return Object.values(G.bil[0].fin).filter(v=>v>0).reduce((s,v)=>s+v,0)}const cl=UC();return cl.fb*cl.price*25+UL().tv*1e6*.5+spBase()*1.5}
function nbLoanRate(){return Math.round((6.2-G.conf/40+(G.loan>0?.5:0))*10)/10}
const nbAnn=(amt,r,n)=>amt>0?Math.round(amt*(r/100)/(1-Math.pow(1+r/100,-n))):0;
function nbSpOffers(cap){const L=UL();return shuffle(SPONSORS.slice()).slice(0,3).map((n,i)=>{const yrs=[10,12,15][i];return{n,yrs,amt:niceRound((cap*40+L.tv*1e6*.05)*yrs*(.8+R()*.35))}})}
function nbAnlMax(){return niceRound(UC().fb*G.fan*2.2)}
function nbCityAsk(o,more){const c=o.city||(o.city={});const cost=nbCost(o).tot;if(c.no)return 'Die Stadt hat den Antrag bereits abgelehnt.';
 if(!c.amt){const ch=clamp(.35+G.conf/250+(o.cap>=20000?.15:0)+(o.site==='alt'?.1:0),.1,.85);if(R()>ch){c.no=1;return 'Die Stadt lehnt einen Zuschuss ab – kein Geld im Haushalt.'}
  c.amt=niceRound(cost*(.06+R()*.1));c.cond=pick(['Das Stadion steht für 3 Konzerte pro Jahr zur Verfügung.','Länderspiele und Pokalendspiele dürfen im Stadion stattfinden.','Ein Teil der Tribüne wird für Schulsport genutzt.']);return 'Die Stadt bietet '+fmtM(c.amt)+' Zuschuss. Auflage: '+c.cond}
 if(more){if(c.neg)return 'Die Stadt hat ihr letztes Wort gesprochen.';c.neg=1;if(R()<.5){c.amt=niceRound(c.amt*1.25);return 'Erfolg! Die Stadt erhöht auf '+fmtM(c.amt)+'.'}c.amt=0;c.no=1;return 'Die Stadt ist verärgert und zieht das Angebot zurück.'}return ''}
function nbStart(o){if(G.nb&&G.nb.phase==='build')return 'Es läuft bereits ein Neubau.';const c=nbCost(o);const cl=UC();
 const eq=Math.max(0,Math.round(o.eq||0)),loan=Math.max(0,Math.round(o.loan||0)),anl=Math.max(0,Math.round(o.anl||0));const sp=o.sp!=null&&o.spo?o.spo[o.sp]:null;const city=o.city&&o.city.acc&&o.city.amt?o.city.amt:0;
 if(eq>cl.money)return 'Das Eigenkapital übersteigt den Kontostand.';if(loan>c.tot*.6)return 'Die Bank finanziert höchstens 60 % der Baukosten.';if(anl>nbAnlMax())return 'So viel Geld bringen die Fans nicht auf (max. '+fmtM(nbAnlMax())+').';
 const fin=eq+loan+anl+(sp?sp.amt:0)+city;if(fin<c.tot)return 'Die Finanzierung deckt die Kosten nicht: es fehlen '+fmtM(c.tot-fin)+'.';
 if(G.conf<30)return 'Der Vorstand lehnt ab: Ihm fehlt das Vertrauen in dich (Vorstandsvertrauen unter 30).';
 const rev=nbRev();if(G.loan+loan+anl>rev*5)return 'Der Vorstand lehnt ab: Die Schulden wären zu hoch ('+fmtM(G.loan+loan+anl)+' bei rund '+fmtM(rev)+' Jahresumsatz). Mehr Eigenkapital oder Sponsorgeld nötig.';
 const r=nbLoanRate();const nm=(sp?sp.n+' Arena':(o.name||'').trim())||UC().name+' Arena';
 G.nb={phase:'build',o:JSON.parse(JSON.stringify({site:o.site,cap:o.cap,steh:o.steh,loge:o.loge,pk:o.pk,mode:o.mode})),cost:c.tot,weeks:c.weeks,wl:c.weeks,ms:0,y0:G.y,name:nm,away:o.site==='alt',acc:0,cap0:cl.cap,ev:[]};
 const fin0=G.fin;const inc=(k,v)=>{fin0[k]=(fin0[k]||0)+v};G.nb.acct=loan+anl+(sp?sp.amt:0)+city;
 if(loan){G.nbl={amt:loan,r,yrs:o.lyrs||20,y0:G.y+1,ann:nbAnn(loan,r,o.lyrs||20)}}
 if(anl){G.nba={amt:anl,r:4,y0:G.y,yrs:7};G.fan=clamp(G.fan+5,0,100)}
 if(sp){inc('Namensrechte Stadion (Vorauszahlung)',sp.amt);G.stLock={n:sp.n+' Arena',until:G.y+sp.yrs,sp:sp.n}}
 if(city){inc('Zuschuss Stadt',city);G.nb.cond=o.city.cond}
 news('Spatenstich! Der Bau des neuen Stadions „'+nm+'“ beginnt: '+fmtN0(o.cap)+' Plätze, Kosten '+fmtM(c.tot)+', geplante Bauzeit '+c.weeks+' Wochen.'+(G.nb.away?' Bis zur Eröffnung spielen wir im Ausweichstadion.':''),'stadium');
 G.stdhist=G.stdhist||[];G.stdhist.unshift({y:G.y,t:'Baubeginn „'+nm+'“ ('+fmtN0(o.cap)+' Plätze, '+fmtM(c.tot)+')'});return ''}
const NB_MS=[[.1,'Die Bagger rollen: Fundamente und Erdarbeiten laufen.'],[.4,'Rohbau steht! Die Tribünen nehmen Form an.'],[.75,'Das Dach wird aufgesetzt.'],[.95,'Endspurt: Sitze, Rasen und Technik werden installiert.']];
function nbWeek(){const nb=G.nb;if(!nb||nb.phase!=='build')return;const ns=G.sched.length;
 const pay=Math.round(nb.cost/nb.weeks);book('Stadionneubau',-pay);const fa=Math.min(nb.acct||0,pay);if(fa>0){UC().money+=fa;nb.acct-=fa}nb.wl--;const prog=1-nb.wl/nb.weeks;
 while(nb.ms<NB_MS.length&&prog>=NB_MS[nb.ms][0]){news('Stadionneubau: '+NB_MS[nb.ms][1]+' ('+Math.round(NB_MS[nb.ms][0]*100)+' %)','stadium');nb.ms++}
 if(R()<.018){const x=R();if(x<.4){const d=ri(3,6);nb.wl+=d;nb.weeks+=d;nb.ev.unshift('Verzögerung: Lieferengpass – '+d+' Wochen später fertig.')}else if(x<.7){const m=niceRound(nb.cost*(.03+R()*.05));book('Stadionneubau (Mehrkosten)',-m);nb.ev.unshift('Kostensteigerung: Baumaterial teurer, '+fmtM(m)+' Mehrkosten.')}else if(x<.85){const d=ri(2,4);nb.wl+=d;nb.weeks+=d;nb.ev.unshift('Streit mit Anrainern: Baustopp, '+d+' Wochen Verzögerung.')}else{const d=Math.min(nb.wl-1,ri(2,4));if(d>0){nb.wl-=d;nb.ev.unshift('Glücksfall: Gutes Wetter – '+d+' Wochen schneller!')}}
  if(nb.ev[0])news('Stadionneubau: '+nb.ev[0],'stadium')}
 if(nb.wl<=0)nbOpen()}
function nbBoost(){const nb=G.nb;if(!nb||nb.phase!=='build'||nb.boost===nb.ms)return 'Gerade nicht möglich.';const c=niceRound(nb.cost*.04);if(UC().money<c)return 'Dafür fehlt das Geld ('+fmtM(c)+').';
 const d=Math.min(nb.wl-1,ri(3,5));if(d<=0)return 'Das Stadion ist fast fertig.';book('Stadionneubau (Beschleunigung)',-c);nb.wl-=d;nb.boost=nb.ms;nb.ev.unshift('Beschleunigt: Zusatzschichten für '+fmtM(c)+' – '+d+' Wochen früher fertig.');return ''}
function nbOpen(){const nb=G.nb;const o=nb.o;const st=std(),cl=UC();const c=nbCost(o);
 if(o.site!=='alt'){const v=niceRound(nb.cap0*350);book('Verkauf altes Stadion',v);news('Das alte Stadion wurde für '+fmtM(v)+' verkauft.','stadium')}
 const roof=!!o.pk.dach;st.c={steh_o:roof?0:Math.round(c.steh*.3),steh_d:roof?c.steh:c.steh-Math.round(c.steh*.3),sitz_o:0,sitz_d:c.sitz,loge:c.loge};st.fl=Math.max(st.fl,4);st.b=null;
 if(o.pk.video)st.tf=4;else st.tf=Math.max(st.tf||0,2);st.nbx={y0:G.y,site:o.site,mode:o.mode,pk:o.pk};
 const L=UL();for(const[k,,m]of STD_CAT)st.pr[k]=Math.max(st.pr[k],Math.round(L.pr*m*1.1));st.prc=null;stdSync();cl.fb=Math.max(cl.fb,cl.cap*.75);
 if(nb.acct>0){UC().money+=nb.acct;nb.acct=0}nb.phase='done';nb.away=false;nb.yOpen=G.y;cl.stn=nb.name;G.fan=clamp(G.fan+8,0,100);
 G.stdhist=G.stdhist||[];G.stdhist.unshift({y:G.y,t:'Eröffnung „'+stadName()+'“ mit '+fmtN0(cl.cap)+' Plätzen'});
 news('🏟️ Eröffnung! Das neue Stadion „'+stadName()+'“ ist fertig: '+fmtN0(cl.cap)+' Plätze. Die Fans sind begeistert!','stadium');
 // Eröffnungsspiel gegen einen großen Klub
 try{calInit();const big=G.C.filter(c=>!c.nat&&!c.guest&&c.id!==G.uc&&c.ts>cl.ts+5).sort((a,b)=>b.ts-a.ts).slice(0,12);const opp=pick(big.length?big:G.C.filter(c=>c.id!==G.uc&&!c.nat));
  for(let i=G.step+1;i<Math.min(G.sched.length,G.step+8);i++){const t=calFreeDay(i,'fr');if(t!=null&&!calBookFriendly(t,opp.id,true)){const e=G.cal.ev.find(x=>x.t==='fr'&&x.d===t);if(e){e.open=1;e.inc=e.inc*4;e.gage=0}news('Eröffnungsspiel am '+fmtDay(t)+' gegen '+opp.name+' – ausverkauft erwartet!','stadium');break}}}catch(e){}}
function nbSeason(){if(G.nbl&&G.y>=G.nbl.y0+G.nbl.yrs){news('Der Stadionkredit ist vollständig abbezahlt!','board');G.nbl=null}
 if(G.nba&&G.y>=G.nba.y0+G.nba.yrs){book('Fan-Anleihe (Rückzahlung)',-G.nba.amt);news('Die Fan-Anleihe über '+fmtM(G.nba.amt)+' wurde an die Fans zurückgezahlt.','board');G.nba=null}
 if(G.stLock&&G.y>=G.stLock.until){news('Die Namensrechte von '+G.stLock.sp+' sind ausgelaufen – der Stadionname kann neu vergeben werden.','board');G.stLock=null}}
function nbFinWeek(){const ns=G.sched.length;if(G.nbl&&G.y>=G.nbl.y0)book('Stadionkredit (Zins und Tilgung)',-Math.round(G.nbl.ann/ns));if(G.nba)book('Fan-Anleihe (Zinsen)',-Math.round(G.nba.amt*G.nba.r/100/ns))}
const nbAwayCap=()=>G.nb&&G.nb.away?Math.min(15000,Math.round((G.nb.cap0||12000)*.6/500)*500):0;

// ---------- Entwicklungsbericht (Winterpause und Saisonende) ----------
const lentP=()=>Object.values(G.P).filter(p=>p.ln&&p.ln.f===G.uc);
function devSnap(){const o={y:G.y,p:{},yo:{}};const ids=UC().sq.concat(resSq(),lentP().map(p=>p.id));for(const id of ids){const p=P(id);if(p)o.p[id]=[Math.round(p.s*10)/10,Math.round(pval(p)),p.a]}for(const id in G.Y){const p=G.Y[id];o.yo[id]=[Math.round(p.s*10)/10,0,p.a]}G.devS=o}
function devRow(p,base,grp){const b=base?base[0]:null;const d=b==null?null:Math.round((p.s-b)*10)/10;const v1=grp==='yth'?0:Math.round(pval(p));const apps=grp==='yth'?(p.yst&&p.yst[2]===G.y?p.yst[0]:0):grp==='u23'?(p.rst?p.rst[0]:0):grp==='loan'&&p.ln?(p.st[0]-((p.ln.g0||[0])[0])):(p.st?p.st[0]:0);
 let why='';if(d!=null&&d<0){why=p.a>=31?'Alter':p.inj>2?'Verletzung':apps<3?'wenig Spielpraxis':'Formtief'}
 return{id:p.id,n:pname(p),p:p.p,a:p.a,s0:b,s1:Math.round(p.s*10)/10,d,t:stars(p),apps,v0:base?base[1]:null,v1,why,grp}}
function devMake(kind){if(!G.devS)return null;const S=G.devS;const rows={kmp:UC().sq.map(P).filter(Boolean).map(p=>devRow(p,S.p[p.id]||S.yo[p.id],'kmp')),u23:resSq().map(P).filter(Boolean).map(p=>devRow(p,S.p[p.id]||S.yo[p.id],'u23')),yth:Object.values(G.Y).map(p=>devRow(p,S.yo[p.id],'yth')),loan:lentP().map(p=>devRow(p,S.p[p.id]||S.yo[p.id],'loan'))};
 const st={};for(const g in rows){const r=rows[g].filter(x=>x.s0!=null);st[g]={n:rows[g].length,avg0:r.length?r.reduce((s,x)=>s+x.s0,0)/r.length:0,avg1:r.length?r.reduce((s,x)=>s+x.s1,0)/r.length:0,up:r.filter(x=>x.d>0).length,down:r.filter(x=>x.d<0).length,v0:r.reduce((s,x)=>s+(x.v0||0),0),v1:r.reduce((s,x)=>s+(x.v1||0),0)}}
 const all=[...rows.kmp,...rows.u23,...rows.yth].filter(x=>x.d!=null);const best=g=>rows[g].filter(x=>x.d!=null).sort((a,b)=>b.d-a.d)[0]||null;
 const hl={up:{kmp:best('kmp'),u23:best('u23'),yth:best('yth')},down:all.slice().sort((a,b)=>a.d-b.d)[0]||null,
  tal:rows.yth.filter(x=>x.d!=null&&x.t>=2).sort((a,b)=>(b.d+b.t*3)-(a.d+a.t*3))[0]||rows.yth.filter(x=>x.d!=null).sort((a,b)=>b.d-a.d)[0]||null,
  stag:[...rows.kmp,...rows.u23].filter(x=>x.d!=null&&x.a<=23&&x.d<=.3).sort((a,b)=>a.d-b.d).slice(0,4)};
 const tips=[];const ys=st.yth;if(ys.n&&ys.avg1-ys.avg0>=4)tips.push('Die Jugend hat sich stark entwickelt'+(facL('yc','int')>=2?' – das Internat zahlt sich aus.':'.'));
 const old=rows.kmp.filter(x=>x.a>=31&&x.d!=null&&x.d<0);if(old.length>=2)tips.push(old.length+' Spieler über 31 bauen ab ('+old.slice(0,3).map(x=>x.n.split(' ').slice(-1)[0]).join(', ')+'). Im Sommer sollten wir uns nach Ersatz umsehen.');
 if(rows.u23.length){const a=rows.u23.filter(x=>x.d!=null&&x.apps>=8&&x.a<=23),b=rows.kmp.filter(x=>x.d!=null&&x.apps<5&&x.a<=23);const ma=a.length?a.reduce((s,x)=>s+x.d,0)/a.length:0,mb=b.length?b.reduce((s,x)=>s+x.d,0)/b.length:0;if(a.length&&b.length&&ma>mb+.8)tips.push('U23-Spieler mit vielen Einsätzen haben deutlich mehr zugelegt (+'+ma.toFixed(1)+') als junge Reservisten der Kampfmannschaft (+'+mb.toFixed(1)+').')}
 if(hl.stag.length)tips.push(hl.stag.length+' junge'+(hl.stag.length>1?' Spieler stagnieren':'r Spieler stagniert')+' – mehr Spielpraxis würde helfen.');
 const k=st.kmp;if(k.avg1-k.avg0>=1.5)tips.push('Die Kampfmannschaft ist spürbar stärker geworden (+'+(k.avg1-k.avg0).toFixed(1)+' im Schnitt). Das Training greift.');else if(k.avg1-k.avg0<-.5)tips.push('Die Kampfmannschaft hat im Schnitt nachgelassen. Trainingsplan und Altersstruktur prüfen.');
 const R={y:G.y,kind,rows,st,hl,tips:tips.slice(0,3)};G.devH=G.devH||[];G.devH=G.devH.filter(x=>!(x.y===R.y&&x.kind===R.kind));G.devH.unshift(R);if(G.devH.length>10)G.devH.length=10;return R}

// ---------- Prämien für Mitarbeiter und Trainer ----------
const SBONI=[['hg','Handgeld','einmalig bei Unterschrift'],['ziel','Saisonziel-Prämie','wenn das Saisonziel des Vorstands erreicht wird'],['meist','Meisterprämie','bei Gewinn der Meisterschaft'],['pok','Pokalprämie','bei Gewinn des Landespokals'],['int','Europapokal-Prämie','bei Qualifikation für den Europapokal']];
function sbExp(){const o=spOdds();return{ziel:clamp(.45+G.conf/400,.3,.75),kl:o.kl,meist:o.me,pok:o.po,int:o.q.cl+o.q.el+o.q.ecl}}
function optAdj(w,o){return Math.round((w||0)*.04*(+o||0))}
// Gewinnbeteiligung des Trainers: Prozent vom Saisongewinn des Vereins (ohne Kredite), ausgezahlt zum Saisonende
function gbProfit(fin){if(!fin)return 0;return Object.entries(fin).filter(([k])=>k!=='Kredit').reduce((s,[,v])=>s+v,0)}
function gbExp(){try{const id=(typeof UI!=='undefined'&&UI.gbc!=null)?UI.gbc:G.uc;const c=C(id);if(!c)return 0;
 if(id!==G.uc||G.jl)return Math.round(aiWB(c)*1.15*.04); // fremder Verein: Schätzung aus dem Gehaltsvolumen
 const b=(G.bil||[]).filter(x=>x.club===c.name).slice(0,2);const last=b.length?b.reduce((s,x)=>s+gbProfit(x.fin),0)/b.length:0;return Math.round(Math.max(revEst()*.04,last,0))}catch(e){return 0}}
function gbPay(){const m=G.mc;if(G.jl||!m||!m.bo||!m.bo.gb||G.finY==null)return;const pr=gbProfit(G.fin);
 if(pr<=0){news('Gewinnbeteiligung: Der Verein hat in '+seasonLbl(G.finY)+' keinen Gewinn gemacht ('+fmtM(pr)+') – keine Auszahlung.','board');return}
 const pay=Math.round(pr*m.bo.gb/100);book('Trainerprämien',-pay);pvIn(pay,'Gewinnbeteiligung');news('Deine Gewinnbeteiligung ('+m.bo.gb+' % von '+fmtM(pr)+' Gewinn): '+fmtM(pay)+'.','board')}
function sbVal(bo,yrs){if(!bo)return 0;const ex=sbExp();let v=(bo.hg||0)*1.1/Math.max(1,yrs)+(bo.gb?bo.gb/100*gbExp()*.85:0);for(const k in ex)v+=(bo[k]||0)*ex[k]*.85;return Math.round(v)}
function sbClean(bo){const o={};if(!bo)return o;for(const[k]of SBONI){const v=Math.max(0,Math.round(+bo[k]||0));if(v)o[k]=v}const op=clamp(Math.round(+bo.opt||0),0,2);if(op)o.opt=op;const gb=clamp(Math.round(+bo.gb||0),0,10);if(gb)o.gb=gb;return o}
function stBonusPay(kind){if(G.jl)return;let tot=0;const who=[];for(const k in G.staff||{}){const s=G.staff[k];if(s.cl===G.uc&&s.bo&&s.bo[kind]){tot+=s.bo[kind];who.push(s.n)}}
 if(tot){book('Prämien Mitarbeiter',-tot);news({ziel:'Saisonziel',kl:'Nichtabstiegs',meist:'Meister',pok:'Pokal',int:'Europapokal'}[kind]+'-Prämien an '+who.length+' Mitarbeiter: '+fmtM(tot)+'.','board')}
 const m=G.mc;if(m&&m.bo&&m.bo[kind]){book('Trainerprämien',-m.bo[kind]);pvIn(m.bo[kind],'Prämie ('+{ziel:'Saisonziel',kl:'Nichtabstieg',meist:'Meister',pok:'Pokal',int:'Europapokal'}[kind]+')');news('Deine '+{ziel:'Saisonziel',kl:'Nichtabstiegs',meist:'Meister',pok:'Pokal',int:'Europapokal'}[kind]+'-Prämie: '+fmtM(m.bo[kind])+'.','board')}}
// Verhandlung des eigenen Vertrags mit dem Vorstand
function mcMax(){const m=G.mc;return Math.round(m.off.w*(1.06+(G.conf-50)/220)+sbVal(m.off.bo||{},m.off.yrs))}
function mcNeg(w,yrs,bo){const m=G.mc;if(!m||!m.off)return{end:1,msg:'Es liegt kein Angebot vor.'};if(m.pat==null)m.pat=3;bo=sbClean(bo);yrs=clamp(+yrs||2,1,5);w=Math.round(w);
 const pk=w+sbVal(bo,yrs)-optAdj(w,bo.opt);const mx=mcMax()*(yrs>m.off.yrs?(G.conf>=70?1.02:.97):1);
 if(pk<=mx){m.off.w=w;m.off.yrs=yrs;m.off.bo=bo;return mcSign()}
 if(pk<=mx*1.2){m.pat--;if(m.pat<=0)return mcBreak();return{msg:'Der Vorstand: „So weit können wir nicht gehen. Als Gesamtpaket sind höchstens etwa '+fmtM(niceRound(mx))+' pro Jahr drin.“'}}
 m.pat-=2;if(m.pat<=0)return mcBreak();return{msg:'Der Vorstand ist irritiert: „Das ist weit von unserer Vorstellung entfernt.“'}}
function mcBreak(){const m=G.mc;m.off=null;m.pat=null;G.conf=clamp(G.conf-5,0,100);news('Die Gespräche über deinen Vertrag sind gescheitert. Der Vorstand ist verstimmt.','board');return{end:1,msg:'Der Vorstand bricht die Verhandlungen ab. Du kannst in der nächsten Saison neu anfragen.'}}
function mcSign(){const m=G.mc;const o=m.off;if(o.bo&&o.bo.hg){book('Trainerprämien',-o.bo.hg);pvIn(o.bo.hg,'Handgeld')}m.y=Math.max(m.y,G.y)+o.yrs;m.w=o.w;m.bo=sbClean(o.bo);delete m.bo.hg;m.opt=m.bo.opt||0;delete m.bo.opt;m.off=null;m.pat=null;
 news('Du hast deinen Vertrag bis '+seasonLbl(m.y)+' verlängert: '+fmtM(m.w)+' pro Jahr'+(Object.keys(m.bo).length?' plus Prämien':'')+'.','board');return{ok:1,end:1,msg:'Einigung! Neuer Vertrag bis '+seasonLbl(m.y)+'.'}}

// ---------- Wirtschaft der KI-Vereine ----------
function aiWB(cl){return cl.sq.reduce((s,id)=>{const p=P(id);return s+(p?p.w:0)},0)}
function aiRaw(cl,Lc){const fill=clamp(.6+.03*(cl.ts-(Lc.b||cl.t)),.35,1);return cl.cap*fill*(Lc.pr||12)*17+(Math.pow(1.2,cl.ts-50)*50000+(Lc.tv||1)*1e6*.15)*1.8+cl.cap*25}
function aiTvBase(Lc){return Lc.ids?tvA(Lc)*(TV_SPLIT.so+TV_SPLIT.lv):0}
function aiEcoK(Lc){if(Lc.ecoK)return Lc.ecoK;const cs=Lc.ids.map(C).filter(c=>c&&!HU(c.id));if(!cs.length)return 1;
 const T=cs.reduce((s,c)=>s+aiWB(c)*1.03+c.cap*20,0),Rw=cs.reduce((s,c)=>s+aiRaw(c,Lc),0);Lc.ecoK=clamp(T/Rw,.1,10);return Lc.ecoK}
function aiRev0(cl,Lc){if(cl.rev0==null){const W=aiWB(cl);const tgt=W*1.03+cl.cap*20;const str=aiRaw(cl,Lc)*aiEcoK(Lc);cl.rev0=Math.max(W*.2,clamp(tgt+.15*(str-tgt),tgt*.7,tgt*1.25)-tvA(Lc));cl.revL=Lc.id;cl.revY=G.y;cl.w0=Math.max(1,W)}
 if(cl.revL!==Lc.id){const o=G.L[cl.revL];if(o)cl.rev0*=Math.pow(Math.max(.05,tvA(Lc))/Math.max(.05,tvA(o)),.35);cl.revL=Lc.id}return cl.rev0}
function aiFinance(cl){const Lc=G.L[cl.lg];if(!Lc||!Lc.ids)return;const W=aiWB(cl),inf=Math.pow(1.025,Math.max(0,G.y-(cl.revY||G.y)));
 const perf=cl.perf||1;
 const r0=aiRev0(cl,Lc);const el=Math.pow(clamp(W/(cl.w0*inf||1),.3,3),.5);const rev=r0*inf*perf*el*obPx(cl.id,1),tv=aiTvBase(Lc)*inf;
 let net=rev+tv-W-cl.cap*20*inf;if(cl.money<0)net+=cl.money*.08;cl.money=Math.round(cl.money+net);
 // Ausbau aus eigenem Geld
 if(cl.money>W*.8&&cl.cap<81000){const inv=(cl.money-W*.8)*(cl.money>W*2?.5:.3);const seats=Math.min(Math.floor(inv/(1500*inf)),Math.round(cl.cap*.15),81000-cl.cap);
  if(seats>=500){cl.money-=Math.round(seats*1500*inf);cl.cap+=seats;cl.rev0=(cl.rev0||0)+seats*(Lc.pr||12)*10;cl.fb=cl.cap*1.1;if(cl.lg===UC().lg&&seats>=3000)news(cl.name+' baut das Stadion aus: '+seats.toLocaleString('de-DE')+' neue Plätze.','info')}}
 // Sparkurs bei Schulden: Topverdiener verkaufen
 if(cl.money<0){const sq=cl.sq.map(P).filter(p=>p&&!p.ln&&!p.pend).sort((a,b)=>b.w-a.w);let k=0;for(const p of sq){if(k>=2||cl.money>=0||cl.sq.length<=18)break;if(aiSellRich(cl,p))k++}
  if(cl.money<-W*.4&&cl.sq.length>18){const top=cl.sq.map(P).sort((a,b)=>b.s-a.s).slice(0,3);const v=cl.sq.map(P).sort((a,b)=>b.w-a.w).find(p=>!top.includes(p));if(v)moveP(v,-1)}}
 // Reiche Vereine investieren in den Kader
 else{let k=0;const mx=cl.money>aiWB(cl)*3?5:3;while(k<mx&&cl.money>aiWB(cl)*2){if(cl.sq.length>=28){const w=cl.sq.map(P).sort((a,b)=>a.s-b.s)[0];moveP(w,-1)}if(!aiBuyFor(cl))break;k++}}}
function aiSellRich(cl,p){const fee=niceRound(pval(p)*(.75+R()*.2));const bs=G.C.filter(b=>b.id!==cl.id&&!HU(b.id)&&b.lg!=null&&b.money>fee+aiWB(b)*1.2&&b.sq.length<28&&b.ts+8>=p.s&&b.ts-8<=p.s);
 if(!bs.length||obNoSell(p))return false;const b=pick(bs);if(vbHold(p,b.id,fee)||obHold(p,b.id,fee))return false;b.money-=fee;cl.money+=fee;moveP(p,b.id,{t:'buy',fee});p.c=G.y+ri(2,4);p.w=wageFor(p);
 if(cl.lg===UC().lg||b.lg===UC().lg)news('Transfer: '+cl.name+' muss sparen und verkauft '+pname(p)+' für '+fmtM(fee)+' an '+b.name+'.','transfer');return true}
function aiBuyFor(b){const sq=b.sq.map(P).filter(Boolean);const pos=POS.map(k=>[k,sq.filter(p=>p.p===k).sort((x,y)=>y.s-x.s)[0]]).sort((x,y)=>(x[1]?x[1].s:0)-(y[1]?y[1].s:0))[0][0];
 const ref=(sq.filter(p=>p.p===pos).sort((x,y)=>y.s-x.s)[0]||{s:0}).s;const lim=b.money-aiWB(b)*1.2;const all=Object.values(G.P);let best=null;
 for(let t=0;t<400;t++){const p=pick(all);if(p.ln||p.pend||p.p!==pos||HU(p.cl)||p.cl===b.id||p.s<=ref+1||p.s>b.ts+8)continue;if(p.cl>=0&&C(p.cl).sq.length<=18)continue;const f=p.cl>=0?askPrice(p):0;if(f>lim)continue;if(obBlock(p,b.id,f))continue;if(!best||p.s>best.s)best=p}
 if(!best)return false;const fee=best.cl>=0?askPrice(best):0;const from=best.cl;if(from>=0&&(vbHold(best,b.id,fee)||obHold(best,b.id,fee)))return false;obSpent(b.id,fee);if(from>=0)C(from).money+=fee;b.money-=fee;moveP(best,b.id,{t:from>=0?'buy':'free',fee});best.c=G.y+ri(2,4);best.w=wageFor(best);
 if(from>=0&&fee>=1e6&&(C(from).lg===UC().lg||b.lg===UC().lg))news('Transfer: '+pname(best)+' wechselt von '+C(from).name+' zu '+b.name+' ('+fmtM(fee)+').','transfer');return true}
function aiRescue(cl){const W=aiWB(cl);if(cl.money<-W*.7){cl.money=-Math.round(W*.35);if(cl.lg===UC().lg)news(cl.name+' steckt in finanziellen Nöten – ein Investor springt ein.','info')}}
function aiRefill(cl,pos){
 const fa=Object.values(G.P).filter(p=>p.cl<0&&!p.y&&p.p===pos&&p.a<=31&&p.s>=cl.t-12&&p.s<=cl.t+2).sort((a,b)=>b.s-a.s)[0];
 if(fa){moveP(fa,cl.id,{t:'free'});fa.c=G.y+ri(1,3);fa.w=wageFor(fa);return}
 const age=ri(17,24);let s=Math.round(cl.t-8+gauss()*3);const over=G.eco&&G.eco.nw>=G.eco.ret;if(G.eco)G.eco.nw++;
 let pt=over?s:clamp(s+Math.max(0,24-age)*ri(0,2)+ri(0,2),s,cl.t+5+(R()<.06?ri(3,10):0));if(over)s-=3;
 const p=mkPlayer(rndNat(cl.c),pos,age,s,pt,cl.id);cl.sq.push(p.id)}

// ---------- Transferbudget des Vorstands ----------
function eliteF(v){return clamp(1-Math.max(0,v-76)/22,.15,1)}
function revEst(){const b=(G.bil||[])[0];if(b&&b.fin){const inc=Object.entries(b.fin).filter(([k,v])=>v>0&&k!=='Transfers'&&k!=='Kredit').reduce((s,[,v])=>s+v,0);if(inc>0)return inc}return wageBill()*1.15}
function wageCap(){return niceRound(revEst()*.7)}
function trbCalc(){const cl=UC();return Math.max(0,niceRound(Math.min(cl.money*.6,cl.money-.3*wageBill())))}
function trbSet(when){const v=trbCalc();const old=G.trb;
 if(when==='W'&&old&&old.y===G.y){const rest=trbLeft();const nv=Math.max(rest,niceRound(v*.5));delete old.pb;old.pn=0;old.v=old.used-old.sale+nv;old.ask=0;news('Winter-Transferbudget: Der Vorstand gibt '+fmtM(nv)+' frei.','board');return}
 G.trb={y:G.y,v,used:0,sale:0,ask:0};news('Transferbudget '+seasonLbl(G.y)+': Der Vorstand gibt '+fmtM(v)+' frei. Verkäufe erhöhen das Budget um die Hälfte der Ablöse.','board')}
function trbPb(){const t=G.trb;if(!t||!t.pb)return null;const pb=t.pb,p=P(pb.pid);const alive=p&&p.cl!==G.uc&&(pb.exp>=G.step||p.pend||dealOf(pb.pid));if(alive)return pb;if(!(p&&p.cl===G.uc))t.v-=pb.v;delete t.pb;return null}
function trbLeft(){if(ownBoss())return Math.max(0,UC().money);if(!G.trb)return Infinity;const t=G.trb;const pb=trbPb();return Math.max(0,t.v+t.sale-t.used-(pb?pb.v:0))}
function trbLeftFor(pid){const pb=trbPb();return trbLeft()+(pb&&pb.pid===pid?pb.v:0)}
function trbPlayer(pid,fee){const t=G.trb,p=P(pid),cl=UC();if(!t||!p||p.cl<0||p.cl===G.uc)return{ok:0,msg:'Nicht möglich.'};fee=Math.round(fee||0);if(fee<=0)return{ok:0,msg:'Gib zuerst die Ablöse ein, die du bieten willst.'};
 t.pa=t.pa||{};if(t.pa[pid]===G.step)return{ok:0,msg:'Der Vorstand hat heute schon über '+pname(p)+' entschieden.'};const pb=trbPb();if(pb&&pb.pid!==pid)return{ok:0,msg:'Der Vorstand hat schon Geld für '+pname(P(pb.pid))+' freigegeben. Erst wenn dieser Transfer erledigt oder geplatzt ist, gibt es eine weitere Freigabe.'};
 const left=trbLeftFor(pid);if(fee<=left)return{ok:1,msg:'Dafür reicht das Transferbudget bereits.'};const need=niceRound(fee-left);
 if((t.pn||0)>=2)return{ok:0,msg:'In diesem Transferfenster hast du den Vorstand schon zweimal um Geld für einen Spieler gebeten. Mehr ist nicht drin.'};
 if(cl.money-fee<.15*wageBill())return{ok:0,msg:'Abgelehnt: Das Konto gibt das nicht her. Nach dem Transfer bliebe zu wenig für die Gehälter.'};
 t.pa[pid]=G.step;const top=cl.sq.map(P).filter(x=>x.p===p.p).sort((a,b)=>b.s-a.s);const best=top.length?top[0].s:cl.ts-5;
 const gain=p.s-cl.ts,posG=p.s-best,ratio=fee/Math.max(1,pval(p)),share=need/Math.max(1,cl.money);
 let sc=.3+gain*.05+Math.max(0,posG)*.03+(p.a<=23?.12:p.a>=31?-.15:0)+(G.conf-55)/80-Math.max(0,ratio-1.15)*.8-share*1.2;
 const pro=[],con=[];if(gain>=3)pro.push('eine klare Verstärkung');else if(gain<-2)con.push('nicht stärker als die Mannschaft');else if(gain<1)con.push('kaum stärker als die Mannschaft');if(p.a<=23)pro.push('jung und entwicklungsfähig');if(p.a>=31)con.push('schon '+p.a+' Jahre alt');if(ratio>1.3)con.push('deutlich über Marktwert');if(share>.3)con.push('ein großer Teil unseres Geldes');if(G.conf<45)con.push('das Vertrauen in dich ist gering');
 if(R()<clamp(sc,.03,.95)){t.pb={pid,v:need,exp:G.step+6};t.pn=(t.pn||0)+1;t.v+=need;G.conf=clamp(G.conf-2,0,100);news('Der Vorstand gibt '+fmtM(need)+' zusätzlich für '+pname(p)+' frei.','board');
  return{ok:1,msg:'Bewilligt! Der Vorstand gibt '+fmtM(need)+' zusätzlich frei – nur für '+pname(p)+(pro.length?' ('+pro.join(', ')+')':'')+'. Die Freigabe gilt 6 Wochen.'}}
 G.conf=clamp(G.conf-1,0,100);return{ok:0,msg:'Abgelehnt. Der Vorstand will dafür kein zusätzliches Geld ausgeben'+(con.length?': '+con.join(', '):'')+'.'}}
function trbBook(v){if(!G.trb)return;if(v<0)G.trb.used+=-v;else G.trb.sale+=Math.round(v*.5)}
function trbAsk(){const t=G.trb;if(!t)return{ok:0,msg:'Kein Budget festgelegt.'};if(t.ask)return{ok:0,msg:'Du hast in diesem Transferfenster schon um mehr Geld gebeten.'};if(!windowOpen())return{ok:0,msg:'Das geht nur bei offenem Transferfenster.'};
 t.ask=1;const extra=niceRound(Math.max(t.v*.3,UC().money*.08));const room=UC().money-trbLeft()-.15*wageBill();
 if(G.conf>=55&&room>extra&&R()<.35+G.conf/200){t.v+=extra;G.conf=clamp(G.conf-3,0,100);news('Der Vorstand erhöht das Transferbudget um '+fmtM(extra)+'.','board');return{ok:1,msg:'Bewilligt! Das Transferbudget steigt um '+fmtM(extra)+'. Jetzt muss es aber auch sportlich passen.'}}
 G.conf=clamp(G.conf-2,0,100);return{ok:0,msg:G.conf<55?'Abgelehnt. Erst müssen die Ergebnisse stimmen.':'Abgelehnt. Der Vorstand will die Finanzen nicht weiter belasten.'}}

// ---------- Zwischenziel zur Winterpause ----------
function winterGoalPos(){return G.goal?G.goal.pos+(G.goal.pos>=4?1:0):0}
function winterReview(){if(!G.goal||G.wrev===G.y)return;G.wrev=G.y;const L=UL();const pos=table(L).indexOf(G.uc)+1;const z=winterGoalPos();let d,t;
 if(pos<=G.goal.pos){d=6;t='Der Vorstand ist zufrieden: Platz '+pos+' zur Winterpause, das Saisonziel ist auf Kurs.'}
 else if(pos<=z){d=-2;t='Zwischenbilanz: Platz '+pos+'. Der Vorstand erwartet in der Rückrunde eine Steigerung.'}
 else if(pos<=z+2){d=-9;t='Ermahnung des Vorstands: Mit Platz '+pos+' liegt das Team hinter dem Zwischenziel (Platz '+z+').'}
 else{d=-16;t='Ultimatum! Platz '+pos+' zur Winterpause ist weit weg vom Ziel. Ohne Wende in der Rückrunde ist dein Job in Gefahr.'}
 G.conf=clamp(G.conf+d,0,100);G.wlast={y:G.y,pos,z,d};news(t,'board')}

// ---------- Kaderplanung ----------
const KMIN={TW:2,IV:3,AV:3,ZM:2,ST:2};const KGRP={TW:'TW',IV:'IV',AV:'AV',DM:'MF',ZM:'MF',OM:'MF',FL:'AN',ST:'AN'};const KGN={TW:'Torhüter',IV:'Innenverteidiger',AV:'Außenverteidiger',MF:'Mittelfeldspieler',AN:'Angreifer (Flügel und Sturm)'};const KPN={TW:'Torhüter',AV:'Außenverteidiger',IV:'Innenverteidiger',DM:'Defensives Mittelfeld',ZM:'Zentrales Mittelfeld',OM:'Offensives Mittelfeld',FL:'Flügel',ST:'Stürmer'};
function squadIssues(){const sq=UC().sq.map(P).filter(p=>p&&!p.ln);const out=[];if(sq.length<18)out.push('Nur '+sq.length+' Spieler im Kader (mindestens 18 empfohlen).');return out}
function squadCheck(){const is=squadIssues();const key=is.join('|');if(key&&key!==G.sqwarn)news('Kaderwarnung: '+is.join(' '),'board');G.sqwarn=key}
// Sportdirektor kauft nach Wunschprofil
function sdProf(){return G.sdp=G.sdp||{pos:'auto',age:29,min:0,share:50,max:2}}
function sdBuyWeek(st){if(!windowOpen())return;const pr=sdProf();const cl=UC();G.sdn=G.sdn&&G.sdn.k===(G.y+':'+(st.k==='W'?'W':'S'))?G.sdn:{k:G.y+':'+(st.k==='W'?'W':'S'),n:0};if(G.sdn.n>=pr.max||cl.sq.length>=28)return;
 const sq=cl.sq.map(P).filter(p=>!p.ln);const q=stf('sd');if(R()>.45+q*.4)return;
 let pos=pr.pos;if(pos==='auto'){const is=['TW','IV','AV','ZM','ST','DM','OM','FL'];pos=is.map(k=>[k,sq.filter(p=>p.p===k).sort((a,b)=>b.s-a.s)])
  .map(([k,l])=>[k,(l.length<(QUOTA[k]||2)-1?-100:0)+(l[0]?l[0].s:0)+(l[1]?l[1].s*.3:0)-cl.ts*1.3]).sort((a,b)=>a[1]-b[1])[0][0]}
 const ref=sq.filter(p=>p.p===pos).sort((a,b)=>b.s-a.s);const need=pr.min||Math.round(Math.max(cl.ts-3,(ref[1]||ref[0]||{s:0}).s+1));
 const t=G.trb;const cap=t?(t.v+t.sale)*pr.share/100-(G.sdn.sp||0):Infinity;const budget=Math.max(0,Math.min(trbLeft(),cap,cl.money-.35*wageBill()));
 let best=null,bf=0;for(const p of Object.values(G.P)){if(p.cl===G.uc||p.ln||p.pend||p.y||p.p!==pos||p.a>pr.age||p.s<need||p.s>cl.ts+10)continue;if(p.cl>=0&&C(p.cl).sq.length<=18)continue;
  const fee=p.cl>=0?niceRound(askPrice(p)*(1.02-.06*q)):0;if(fee>budget)continue;const sc=p.s+(p.pt-p.s)*.3-fee/Math.max(1,budget)*4;if(!best||sc>bf){best=p;bf=sc}}
 if(!best)return;const p=best;if(cl.money-(best.cl>=0?askPrice(best):0)<.4*(wageBill()+playerDemand(best,G.uc)))return;if(wageBill()+playerDemand(best,G.uc)>wageCap()){if(!G.sdwc||G.sdwc!==G.y+':'+G.step){G.sdwc=G.y+':'+G.step;news('Sportdirektor: '+pname(best)+' wäre zu haben, sprengt aber den Gehaltsrahmen ('+fmtM(wageCap())+').','transfer')}return}const fee=p.cl>=0?niceRound(askPrice(p)*(1.02-.06*q)):0;const wage=niceRound(playerDemand(p,G.uc)*(1.04-.06*q));const from=p.cl;
 if(fee){book('Transfers',-fee);C(from).money+=fee}moveP(p,G.uc,{t:fee?'buy':'free',fee});p.w=wage;p.c=G.y+(p.a<27?3:2);p.mo=80;p.tl=0;G.sdn.n++;G.sdn.sp=(G.sdn.sp||0)+fee;
 news('Sportdirektor: '+pname(p)+' ('+p.p+', '+p.a+' J., Stärke '+Math.round(p.s)+') verpflichtet'+(fee?' für '+fmtM(fee)+' von '+C(from).name:' (ablösefrei)')+', '+fmtM(wage)+'/Jahr.','transfer')}

// ---------- Taktik mit/gegen den Ball, Spieleranweisungen, Standards ----------
function tacN(t,cl){if(t.tp==null&&(!cl||HU(cl.id)||cl.hum)){t.tp=1;t.br=1;t.sh=0;t.li=1;t.bv=0;t.ec=1;t.fs=0}if(t.tp==null){const h=hash('tac'+(cl?cl.id:0));const L=cl&&G.L[cl.lg];const rel=L&&L.b!=null?cl.ts-L.b:0;
  t.tp=1;t.br=t.s==='fluegel'?2:t.s==='kurz'?(h%2):1;t.sh=t.s==='lang'&&h%3===0?1:0;t.li=rel>4?2:rel<-4?0:1;t.bv=(h>>>3)%2;t.ec=1+((h>>>5)%2);t.fs=(h>>>7)%2}
 if(t.br==null)t.br=1;if(t.sh==null)t.sh=0;if(t.li==null)t.li=1;if(t.bv==null)t.bv=0;if(t.ec==null)t.ec=1;if(t.fs==null)t.fs=0;if(t.pr==null)t.pr=1;return t}
function tacSync(t){tacN(t);t.a=clamp(Math.round((t.tp-1)*.8+(t.li-1)*.6+(t.pr-1)*.4+(t.sh?.4:0)+(t.s==='konter'?-.6:0)),-2,2);return t}
// Spezialwerte: [Standards, Kopfball, Elfmeter] – angeboren (Versatz) + mit der Stärke wachsend
const SKB={std:{ZM:8,OM:10,FL:8,DM:3,ST:2,TW:-30},hd:{IV:10,ST:9,DM:4,TW:-25,FL:-8,OM:-6},el:{ST:6,OM:5,ZM:2,TW:-25}};
function skv(p){if(!p.sko){const h=hash('sk'+p.id);p.sko=[(h%37)-18,((h>>>8)%37)-18,((h>>>16)%37)-18]}const s=p.s,o=p.sko;
 return[clamp(Math.round(18+s*.62+(SKB.std[p.p]||0)+o[0]),5,99),clamp(Math.round(18+s*.62+(SKB.hd[p.p]||0)+o[1]),5,99),clamp(Math.round(22+s*.58+(SKB.el[p.p]||0)+o[2]),5,99)]}
const SPK={ec:0,fs:0,el:2};
function spTaker(S,key){const on=S.xi.filter(x=>x!=null);if(!on.length)return null;const l=((S.tk&&S.tk[key])||[]).filter(id=>on.includes(id));if(l.length)return l[0];
 const c=on.filter(id=>P(id).p!=='TW');return (c.length?c:on).sort((a,b)=>skv(P(b))[SPK[key]]-skv(P(a))[SPK[key]])[0]}
const HDW={IV:1,ST:1,DM:.6,ZM:.5,OM:.4,FL:.4,AV:.3,TW:0};
function hdPool(S){const out=[];S.slots.forEach((pos,k)=>{const id=S.xi[k];if(id==null)return;let w=HDW[pos]||0;const pm=piIns(S,k);if(pos==='IV'&&pm&&pm.c===0)w=0;if(w>0)out.push([id,w])});return out}
function hdPick(S,ex){const c=hdPool(S).filter(x=>x[0]!==ex).map(([id,w])=>[id,w*Math.pow(skv(P(id))[1]/60,3)]);const tot=c.reduce((s,x)=>s+x[1],0);let r=R()*tot;for(const[id,w]of c){r-=w;if(r<=0)return id}return c.length?c[0][0]:null}
function hdTop(S){const v=hdPool(S).map(([id])=>skv(P(id))[1]).sort((a,b)=>b-a).slice(0,3);return v.length?v.reduce((s,x)=>s+x,0)/v.length:40}
function hdF(S,O,tk){return clamp(1+(hdTop(S)-hdTop(O))/70,.7,1.4)*clamp(.85+skv(P(tk))[0]/350,.85,1.15)}
// Spieleranweisungen
const PI_OPT={TW:[['o','Spieleröffnung',['kurz','weit']]],AV:[['o','Offensive',['hinten bleiben','normal','mit nach vorne']]],IV:[['o','Aufbau',['sicher','riskant']],['c','Bei Ecken',['hinten bleiben','mit in den Strafraum']]],
 DM:[['o','Rolle',['Absicherer','Box-to-Box','Spielmacher']],['s','Abschlüsse',['weniger','normal','öfter']]],ZM:[['o','Rolle',['Absicherer','Box-to-Box','Spielmacher']],['s','Abschlüsse',['weniger','normal','öfter']]],
 OM:[['o','Rolle',['Spielmacher','hängende Spitze']],['s','Abschlüsse',['weniger','normal','öfter']]],FL:[['o','Rolle',['an der Linie flanken','nach innen ziehen']],['s','Abschlüsse',['weniger','normal','öfter']]],
 ST:[['o','Rolle',['Zielspieler','Konterstürmer','falsche Neun']],['s','Abschlüsse',['weniger','normal','öfter']]]};
const PI_DEF={TW:{o:0},AV:{o:1},IV:{o:0,c:1},DM:{o:0,s:1},ZM:{o:1,s:1},OM:{o:0,s:1},FL:{o:0,s:1},ST:{o:0,s:1}};
function piIns(S,k){const cl=C(S.cid);if(!HU(S.cid)&&!(cl&&cl.hum))return null;const id=S.xi[k];const pi=cl&&cl.pi;return id!=null&&pi&&pi[id]?pi[id]:null}
function piMod(S,k){const r={d:1,m:1,a:1,sw:1,aw:1,md:0};const ins=piIns(S,k);if(!ins)return r;const pos=S.slots[k];const o=ins.o;
 if(ins.s!=null&&pos!=='TW'&&pos!=='AV'&&pos!=='IV')r.sw*=[.6,1,1.5][ins.s];r.md=ins.md||0;
 if(pos==='AV'){if(o===0){r.d=1.015;r.aw=.6;r.a=.97}else if(o===2){r.d=.985;r.a=1.04;r.aw=1.6}}
 else if(pos==='IV'){if(o===1){r.m=1.015;r.d=.99}}
 else if(pos==='DM'||pos==='ZM'){if(o===0){r.d=1.02;r.sw*=.5;r.a=.96}else if(o===1){r.sw*=1.4;r.a=1.02}else if(o===2){r.aw=1.7;r.m=1.02}}
 else if(pos==='OM'){if(o===0){r.aw=1.6;r.m=1.02}else{r.sw*=1.4;r.a=1.02;r.aw=.8}}
 else if(pos==='FL'){if(o===0){r.aw=1.35}else{r.sw*=1.5;r.aw=.8}}
 else if(pos==='ST'){if(o===0){r.aw=1.1;r.a=S.tac.s==='lang'||S.tac.s==='fluegel'?1.03:1}else if(o===1){r.a=S.tac.s==='konter'?1.04:1;r.sw*=1.15}else{r.sw*=.8;r.aw=1.5;r.m=1.03}}
 if(r.md){r.a*=.97}return r}
function markedSlots(S,O){const out=new Set();if(!O||!O.slots||O.cid!==G.uc)return out;
 O.slots.forEach((pos,k)=>{const ins=piIns(O,k);if(!ins||!ins.md)return;const want=ins.md===1?['DM','ZM','OM']:['ST','FL','OM'];let best=-1,bv=-1;S.slots.forEach((p2,j)=>{const id=S.xi[j];if(id==null||!want.includes(p2))return;const v=peff(P(id),p2);if(v>bv){bv=v;best=j}});if(best>=0)out.add(best)});return out}
function tkAuto(cl){const on=(cl.xi||[]).filter(x=>x!=null&&P(x));const by=k=>on.filter(id=>P(id).p!=='TW').sort((a,b)=>skv(P(b))[k]-skv(P(a))[k]);return{ec:by(0).slice(0,3),fs:by(0).slice(0,3),el:by(2).slice(0,3),pso:by(2).slice(0,5)}}

// ---------- Stärken und Schwächen ----------
const TRAITS={
 fk:['🎯','Freistoßspezialist','Standardwert sehr hoch: gefährlich bei Freistößen und Ecken',1],pen:['🥅','Elfmeterschütze','Elfmeterwert sehr hoch: verwandelt fast immer',1],head:['🦒','Kopfballungeheuer','Kopfballwert sehr hoch: Gefahr bei Ecken und Flanken',1],
 pk:['🧤','Elfmeterkiller','Torhüter: hält deutlich mehr Elfmeter',1],ref:['⚡','Reflexmonster','Torhüter: pariert öfter Großchancen',1],fit:['🔋','Konditionswunder','Verliert im Spiel weniger Fitness',1],sniper:['⚽','Torjäger','Höhere Trefferquote bei Abschlüssen',1],
 pass:['🧭','Passgenie','Mehr Vorlagen, stärkt das Mittelfeld',1],lead:['👑','Führungsspieler','Hebt die Moral, stärkt die Mannschaft',1],nerve:['🧊','Nervenstark','Besser in Pokal- und Europapokalspielen und im Elfmeterschießen',1],
 iron:['🛡️','Unverwüstlich','Verletzt sich selten',1],joker:['🃏','Joker','Trifft öfter, wenn er eingewechselt wird',1],fair:['🤝','Fairer Zweikämpfer','Bekommt selten Karten',1],fast:['💨','Sprintstark','Gefährlich bei Kontern und gegen hohe Abwehrlinien',1],
 headw:['🪶','Kopfball schwach','Kaum Gefahr bei Flanken, verliert Luftduelle',0],penw:['❌','Schwacher Elferschütze','Vergibt öfter vom Punkt',0],inj:['🩹','Verletzungsanfällig','Fällt öfter und länger aus',0],lazy:['😴','Trainingsfaul','Entwickelt sich langsamer',0],
 hot:['🔥','Heißsporn','Mehr gelbe und rote Karten',0],nerv:['😰','Nervenschwach','Schwächer in wichtigen Spielen und im Elfmeterschießen',0],fitw:['🪫','Konditionsschwach','Baut im Spiel schneller ab',0],moody:['🌧️','Launisch','Moral schwankt stark, unzufrieden auf der Bank',0],
 gkout:['🧈','Fängt keine Flanken','Torhüter: unsicher bei Ecken und Flanken',0],feet:['🦶','Schlecht mit dem Fuß','Torhüter: schwaches Aufbauspiel, schwächt das Mittelfeld',0],slow:['🐢','Langsam','Anfällig gegen schnelle Gegner, besonders mit hoher Abwehrlinie',0]};
const TR_GK_P=['pk','ref','lead','nerve','iron'],TR_GK_N=['gkout','feet','inj','nerv','moody'];
const TR_F_P=['fit','sniper','pass','lead','nerve','iron','joker','fair','fast'],TR_F_N=['inj','lazy','hot','nerv','fitw','moody','slow'];
const TR_X={fit:'fitw',fitw:'fit',iron:'inj',inj:'iron',nerve:'nerv',nerv:'nerve',fair:'hot',hot:'fair',fast:'slow',slow:'fast'};
const TRC=new Map();
function trInnate(p){const gk=p.p==='TW';const oid=p.oid||p.id;const key=(gk?'g':'f')+oid+':'+p.id;const c0=TRC.get(p.id);if(c0&&c0.k===key)return c0;let h=hash('tr'+oid);const rnd=()=>{h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;return h/4294967296};
 const P0=(gk?TR_GK_P:TR_F_P).filter(k=>!(k==='sniper'&&!['ST','FL','OM'].includes(p.p))&&!(k==='pass'&&!['ZM','OM','DM','AV'].includes(p.p))&&!(k==='joker'&&!['ST','FL','OM'].includes(p.p)));const N0=gk?TR_GK_N:TR_F_N;
 const pos=[],neg=[];const q=clamp((p.pt||p.s)-55,0,40)/40;const take=(L,out)=>{const c=L.filter(k=>!out.includes(k)&&!pos.includes(TR_X[k])&&!neg.includes(TR_X[k]));if(c.length)out.push(c[Math.floor(rnd()*c.length)])};
 if(rnd()<.25+q*.45)take(P0,pos);if(rnd()<.08+q*.25)take(P0,pos);if(rnd()<.38-q*.12)take(N0,neg);if(rnd()<.08)take(N0,neg);
 const r={k:key,p:pos,n:neg};TRC.set(p.id,r);return r}
function ptraits(p){const t=trInnate(p);const v=skv(p);const gk=p.p==='TW';const pos=t.p.slice(),neg=t.n.slice();
 if(!gk){const o=p.sko;if(o[0]>=16&&v[0]>=55)pos.unshift('fk');if(o[2]>=16&&v[2]>=55)pos.unshift('pen');if(o[1]>=16&&v[1]>=55)pos.unshift('head');if(o[1]<=-16)neg.unshift('headw');if(o[2]<=-16)neg.unshift('penw')}
 return{pos:[...new Set(pos)],neg:[...new Set(neg)]}}
function hasT(p,k){if(!p)return false;const t=trInnate(p);return t.p.includes(k)||t.n.includes(k)}

// ---------- Konferenz: andere Spiele des Spieltags vorab berechnen ----------
function confFixtures(){const st=G.sched[G.step];if(!st)return null;if(st.k==='L'){const L=UL();if(!L||!L.fx||!L.fx[L.r])return null;return{k:'L',fx:L.fx[L.r].filter(([h,a])=>!HU(h)&&!HU(a))}}
 if(st.k==='P'&&G.cup&&G.cup.draw)return{k:'P',fx:G.cup.draw.filter(([h,a])=>!HU(h)&&!HU(a))};return null}
function confEnsure(){const c=confFixtures();if(!c)return null;const tag=G.y+':'+G.step;if(!G.presim||G.presim._t!==tag){G.presim={_t:tag};for(const[h,a]of c.fx)G.presim[h+'-'+a]=simMatch(h,a,c.k==='P'?{cup:true}:undefined)}
 return c.fx.map(([h,a])=>({h,a,r:G.presim[h+'-'+a]}))}
function preRes(h,a){const p=G.presim;if(!p||p._t!==G.y+':'+G.step)return null;const r=p[h+'-'+a];delete p[h+'-'+a];return r}
// ---------- Spielergespräche: unzufriedene Spieler melden sich ----------
function teamLg(){const L=UL();const x=L&&L.tbl&&L.tbl[G.uc];return x?x[0]:0}
function talkOn(){return !G.jl&&!G.mp&&G.uc!=null}
function talkWeek(){if(!talkOn())return;talkPromCheck();if(G.ev||G.talk||G.step<3)return;if(G.tkL&&G.tkL.y===G.y&&G.step-G.tkL.s<6)return;
 const cl=UC();const tg=teamLg();const sq=cl.sq.map(P).filter(p=>p&&!p.ln&&p.inj<=0);const byS=sq.slice().sort((a,b)=>b.s-a.s);
 const avgW=sq.reduce((s,p)=>s+p.w,0)/Math.max(1,sq.length);const cand=[];
 for(const p of sq){if(p.vs||p.pend||p.tl)continue;if(p.tk!=null&&p.tk<=G.step&&G.step-p.tk<10&&p.tky===G.y)continue;const rk=byS.indexOf(p);
  if(tg>=6&&p.a>=20&&(rk<15||p.w>avgW*1.2)&&p.st[0]<tg*.35)cand.push([p,'zeit',.06+(.35-p.st[0]/tg)*.4]);
  if(p.c>G.y&&p.w<wageFor(p)*.8&&p.mo<80)cand.push([p,'geld',.08]);
  if(p.a<=29&&rk<11&&(p.s>=cl.ts+7||p.mo<25))cand.push([p,'weg',.05])}
 for(const[p,k,pr]of shuffle(cand)){if(R()<pr){p.tk=G.step;p.tky=G.y;G.tkL={y:G.y,s:G.step};G.talk={pid:p.id,k,tg,ap:p.st[0]};return}}}
function talkText(t){const p=P(t.pid);
 if(t.k==='zeit')return pname(p)+' klopft an deine Tür: „Trainer, ich habe in '+t.tg+' Ligaspielen nur '+t.ap+'-mal gespielt. So kann ich nicht weitermachen.“';
 if(t.k==='geld')return pname(p)+' will mit dir reden: „Ich spiele längst auf einem anderen Niveau, verdiene aber nur '+fmtM(p.w)+' im Jahr. Ich will einen besseren Vertrag.“';
 return pname(p)+' sucht das Gespräch: „Ich will den nächsten Schritt machen. Lass mich zu einem größeren Verein wechseln.“'}
function talkBelieve(p){const b=G.brk||0;if(b>=1&&R()<.18*b){p.mo=clamp(p.mo-10,0,100);return false}return true}
const TALK_NOBEL=' Er glaubt dir nicht mehr – in der Kabine hat sich herumgesprochen, dass du Versprechen nicht hältst.';
function talkList(p){p.tl=1;p.tp=niceRound(pval(p))}
function talkOpts(t){const p=P(t.pid),cl=UC();const nw=niceRound(Math.max(p.w*1.2,wageFor(p)*.9));
 if(t.k==='zeit')return[
  ['Mehr Einsatzzeit versprechen (in den nächsten 6 Ligaspielen mindestens jedes zweite)',()=>{if(!talkBelieve(p))return 'Er winkt ab.'+TALK_NOBEL;p.vs={k:'zeit',y:G.y,t0:teamLg(),a0:p.st[0]};p.mo=clamp(p.mo+12,0,100);return 'Er nickt zufrieden. Jetzt musst du ihn aber auch spielen lassen.'}],
  ['Vertrösten: Er muss sich im Training aufdrängen',()=>{if(R()<.45+(p.a<=22?.2:0)){p.mo=clamp(p.mo-3,0,100);return 'Er schluckt und will es im Training zeigen.'}p.mo=clamp(p.mo-12,0,100);return 'Er ist enttäuscht und verlässt wortlos dein Büro.'}],
  ['Zum Verkauf freigeben',()=>{talkList(p);p.mo=clamp(p.mo+5,0,100);return 'Er steht jetzt auf der Transferliste und ist erleichtert.'}]];
 if(t.k==='geld')return[
  ['Sofort mehr Gehalt: '+fmtM(nw)+' pro Jahr statt '+fmtM(p.w),()=>{p.w=nw;p.mo=clamp(p.mo+15,0,100);return 'Er strahlt und verspricht, sich zu zerreißen.'}],
  ['Bis Saisonende einen besseren Vertrag versprechen',()=>{if(!talkBelieve(p))return 'Er winkt ab.'+TALK_NOBEL;p.vs={k:'geld',y:G.y,w0:p.w};p.mo=clamp(p.mo+8,0,100);return 'Er gibt sich vorerst zufrieden. Verlängere oder erhöhe sein Gehalt bis Saisonende um mindestens 10 %.'}],
  ['Ablehnen',()=>{p.mo=clamp(p.mo-18,0,100);return 'Er ist sauer. Seine Moral sinkt deutlich.'}],
  ['Zum Verkauf freigeben',()=>{talkList(p);p.mo=clamp(p.mo+3,0,100);return 'Er steht jetzt auf der Transferliste.'}]];
 const ch=clamp(.25+(G.conf-50)/100+(cl.ts-p.s+7)*.04,.1,.75);
 return[
  ['Wechsel im nächsten Transferfenster zusagen',()=>{if(!talkBelieve(p))return 'Er winkt ab.'+TALK_NOBEL;p.vs={k:'weg',y:G.y};p.mo=clamp(p.mo+10,0,100);return 'Er bedankt sich. Im nächsten Transferfenster kommt er auf die Transferliste – nimm ihn dann nicht herunter.'}],
  ['Überzeugen, dass er hier besser aufgehoben ist (Chance ca. '+Math.round(ch*100)+' %)',()=>{if(R()<ch){p.mo=clamp(p.mo+12,0,100);return 'Du hast ihn überzeugt. Er will mit dem Verein etwas erreichen.'}p.mo=clamp(p.mo-15,0,100);return 'Er glaubt dir kein Wort. Seine Moral sinkt.'}],
  ['Sofort auf die Transferliste',()=>{talkList(p);p.mo=clamp(p.mo+8,0,100);return 'Er steht jetzt auf der Transferliste.'}],
  ['Ablehnen: Er hat einen Vertrag',()=>{p.mo=clamp(p.mo-20,0,100);return 'Er knallt die Tür zu.'}]]}
function talkKept(p,why){delete p.vs;p.mo=clamp(p.mo+10,0,100);teamMo(1);news('Versprechen gehalten: '+why+' – '+pname(p)+' ist zufrieden.','board')}
function talkBroken(p,why){delete p.vs;p.mo=clamp(p.mo-30,0,100);teamMo(-6);G.brk=(G.brk||0)+1;news('Versprechen gebrochen: '+why+'. '+pname(p)+' ist wütend, und die ganze Kabine ist verärgert.','board')}
function talkPromCheck(){const tg=teamLg();const last=G.step>=G.sched.length-1;
 for(const id of UC().sq.slice()){const p=P(id);if(!p||!p.vs)continue;const v=p.vs;
  if(v.k==='weg'){if(!v.on){if(windowOpen()){v.on=1;if(!p.tl)talkList(p);news(pname(p)+' steht wie zugesagt auf der Transferliste.','transfer')}continue}
   if(!p.tl){talkBroken(p,'Ihm wurde ein Wechsel zugesagt, doch du hast ihn von der Transferliste genommen');continue}
   if(!windowOpen()){talkKept(p,'Er stand das ganze Transferfenster wie zugesagt auf der Transferliste');continue}continue}
  if(v.y!==G.y){delete p.vs;continue}
  if(v.k==='zeit'){const n=tg-v.t0;if(n>=6||(last&&n>0)){const got=p.st[0]-v.a0;if(got>=n*.5)talkKept(p,'Er bekam die versprochene Einsatzzeit ('+got+' Spiele)');else talkBroken(p,'Ihm wurde mehr Einsatzzeit versprochen – er spielte nur '+got+'-mal in '+n+' Ligaspielen')}}
  else if(v.k==='geld'){if(p.w>=v.w0*1.1)talkKept(p,'Sein Gehalt wurde wie versprochen erhöht');else if(last)talkBroken(p,'Ihm wurde bis Saisonende ein besserer Vertrag versprochen')}}}
// ---------- Rivalitäten und Derbys ----------
const RIV_STOP=new Set('club sport sporting racing real athletic atletico united union borussia dynamo dinamo olympique stade inter calcio football futebol futbol clube deportivo deportiva sociedad royal spor kulubu verein sportverein rot weiss weib blau schwarz young boys red star city town county rovers wanderers albion hotspur villa wednesday rangers academica associazione societa sportiva olympic olimpia lokomotiv spartak torpedo hapoel maccabi beitar fortuna eintracht alemannia preussen viktoria germania arminia tennis kickers stuttgarter munchner west east north south nord wacker admira austria juniors independiente estudiantes martin defensores belgrano'.split(' '));
function rivNorm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss')}
function rivInit(){if(G.riv)return G.riv;const R0={};const add=(a,b,t)=>{(R0[a]=R0[a]||{})[b]=t;(R0[b]=R0[b]||{})[a]=t};
 const byC={};for(const c of G.C){if(c.lg==null||c.guest||isReserve(c))continue;(byC[c.c]=byC[c.c]||[]).push(c)}
 for(const co in byC){const cs=byC[co];const tok=new Map();
  for(const c of cs){const ws=new Set(rivNorm(c.rn||c.name).split(/[^a-z]+/).filter(w=>w.length>=4&&!RIV_STOP.has(w)));c._tk=ws;for(const w of ws)tok.set(w,(tok.get(w)||0)+1)}
  for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){for(const w of cs[i]._tk){const f=tok.get(w);if(f>=2&&f<=3&&cs[j]._tk.has(w)){add(cs[i].id,cs[j].id,'Derby');break}}}
  for(const c of cs)delete c._tk;
  const L=G.L.filter(l=>G.C[l.ids[0]]&&G.C[l.ids[0]].c===co).sort((a,b)=>(a.t||9)-(b.t||9))[0];
  if(L){const top=L.ids.map(C).filter(c=>!isReserve(c)).sort((a,b)=>(b.str||b.ts)-(a.str||a.ts));if(top.length>=2&&!(R0[top[0].id]&&R0[top[0].id][top[1].id]))add(top[0].id,top[1].id,'Klassiker')}}
 G.riv=R0;return R0}
function rivalType(a,b){const r=rivInit();return r[a]&&r[a][b]||''}
function rivalsOf(id){const r=rivInit()[id]||{};return Object.keys(r).map(k=>[+k,r[k]])}
function derbyAfter(st,opp,gf,ga,won){const rv=rivalType(G.uc,opp);if(!rv||!(st.k==='L'||st.k==='P'||st.k==='E'))return '';
 const d=G.drb=G.drb||{w:0,d:0,l:0};const o=C(opp).name;
 if(won){d.w++;G.fan=clamp(G.fan+6,0,100);G.conf=clamp(G.conf+4,0,100);teamMo(4);news((rv==='Derby'?'Derbysieg':'Sieg im Klassiker')+' gegen '+o+'! Die Fans feiern bis in die Nacht.','board');return 'win'}
 if(gf===ga&&st.k!=='P'){d.d++;return 'draw'}
 d.l++;G.fan=clamp(G.fan-6,0,100);G.conf=clamp(G.conf-4,0,100);teamMo(-3);news((rv==='Derby'?'Derbyniederlage':'Niederlage im Klassiker')+' gegen '+o+'. Die Fans sind bitter enttäuscht, der Vorstand verlangt eine Reaktion.','board');return 'loss'}
function derbyPre(){const f=typeof userFixture==='function'?userFixture():null;if(!f)return;const opp=f.h===G.uc?f.a:f.h;const rv=rivalType(G.uc,opp);if(rv&&G.drbN!==G.step){G.drbN=G.step;news((rv==='Derby'?'Derbyfieber':'Klassiker')+': Diese Woche geht es gegen '+C(opp).name+'. '+(rv==='Derby'?'Die Stadt spricht von nichts anderem':'Das ganze Land schaut hin')+' – mehr Zuschauer, mehr Druck.','board')}}
// ---------- Ohne Verein, Trainerentlassungen, Anfragen von Vereinen ----------
function clubPos(id){const c=C(id);const L=G.L[c.lg];return L?table(L).indexOf(id)+1:0}
function repWin(ref){const r=G.mrep||30;return[ref-14,ref+3+Math.max(0,(r-35)/5)]}
// Passende Vereine für einen Trainer ohne Job (eigenes Land oder alle Länder)
function jlPool(n,excl,sameC){excl=excl||[];const ban=G.fireBan||{};const ref=G.jl?G.jl.ts:UC().ts;const[lo,hi]=repWin(ref);const co=UC().c;
 let c=G.C.filter(c=>c.lg!=null&&!c.guest&&!isReserve(c)&&!HU(c.id)&&!(ban[c.id]>=G.y-1)&&!excl.includes(c.id)&&c.ts>=lo&&c.ts<=hi&&(!sameC||c.c===co)&&c.id!==G.uc);
 c=shuffle(c);if(!sameC){const mine=c.filter(x=>x.c===co);c=mine.slice(0,Math.ceil(n/2)).concat(c.filter(x=>x.c!==co))}
 return c.slice(0,n).map(c=>c.id)}
function jlBegin(why){G.jl={y:G.y,s:G.step,ts:UC().ts,why:why||'',from:G.uc};G.mc=null;G.fired=false;G.offers=[];G.ev=null;G.jlq=[];
 if(why!=='start'&&G.car&&G.car.length)G.car.push({cid:-1,club:'ohne Verein',y:G.y,how:why==='vertrag'?'Vertrag ausgelaufen':'nach Entlassung'});
 news(why==='start'?'Du startest ohne Verein in die Saison. Halte dich bereit – irgendwo muss in jeder Saison ein Trainer gehen.':'Du bist jetzt ohne Verein. Sobald irgendwo ein Trainer gehen muss, kann dein Telefon klingeln.','jl')}
// Start ohne Job: ein Verein aus der Liga des ersten Angebots läuft unsichtbar im Hintergrund mit
function jlShadow(cid){const c=C(cid);const L=G.L[c.lg];const cand=L.ids.filter(id=>!isReserve(C(id)));return cand.slice().sort((a,b)=>C(a).ts-C(b).ts)[Math.floor(cand.length/2)]}
// KI-Vereine entlassen ihre Trainer
function coachWeek(){const out=[];for(const L of G.L){if(L.r<5||L.r>L.fx.length-3)continue;const tb=table(L);const n=tb.length;const exp=L.ids.slice().sort((a,b)=>C(b).ts-C(a).ts);
  for(const id of L.ids){const c=C(id);if(HU(id)||id===G.uc||isReserve(c)||c.guest||c.sk===G.y)continue;const pos=tb.indexOf(id)+1,ex=exp.indexOf(id)+1;const gap=pos-ex;
   if(gap>=Math.max(3,Math.round(n*.3))&&pos>n*.5&&R()<.03+.01*(gap-3)){c.sk=G.y;out.push(id)}}}
 if(!G.sackY||G.sackY.y!==G.y)G.sackY={y:G.y,l:[]};
 const co=UC().c;for(const id of out){const c=C(id);G.sackY.l.unshift({id,w:G.step,pos:clubPos(id)});if(c.c===co)news(c.name+' trennt sich nach '+G.L[c.lg].r+' Spieltagen von seinem Trainer (Platz '+clubPos(id)+').',G.jl?'jl':'info')}
 G.sackY.l=G.sackY.l.slice(0,40);
 // Anfragen an dich
 G.jlq=G.jlq||[];if(G.jlq.length||G.fired)return;if(G.jlLast!=null&&G.jlLast>G.step-3&&G.jlLast<=G.step)return;
 const mine=out.filter(id=>C(id).c===co);let pickId=null;
 if(G.jl){const[lo,hi]=repWin(G.jl.ts);pickId=mine.find(id=>{const t=C(id).ts;return t>=lo&&t<=hi&&R()<.75});
  if(pickId==null&&UL().r>=5&&R()<.05){const o=jlPool(1,[],true);if(o.length)pickId=o[0]}}
 else if(G.mc&&G.step>4){const me=UC();pickId=mine.find(id=>{const t=C(id).ts;return t>=me.ts+3&&t<=me.ts+6+Math.max(0,((G.mrep||30)-40)/6)&&R()<.35})}
 if(pickId!==undefined&&pickId!=null){G.jlq.push(pickId);G.jlLast=G.step;if(!G.jl)mcHotAdd();news(C(pickId).name+' meldet sich bei dir: Der Verein sucht einen neuen Trainer.',G.jl?'jl':'board')}}
// ---------- Trainerkarriere: Einstieg ohne Verein, Jobangebote ----------
// Einstiegs-Pool: alle Vereine der untersten Liga eines Landes + das schwächste Drittel der Liga darüber (nur Länder mit mind. 2 Ligen)
const isReserve=c=>/\bII$|^Jong |^Jung | B$|U2[13]$| Next Gen$| Fortuna$/.test(c.rn||c.name);
function careerPool(){const out=[];COUNTRIES.forEach((co,ci)=>{const Ls=G.L.filter(X=>X.ci===ci);if(!Ls.length)return;const maxT=Math.max(...Ls.map(X=>X.t));if(maxT<2)return;
 for(const X of Ls){if(X.t===maxT)X.ids.filter(id=>!isReserve(C(id))).forEach(id=>out.push({id,low:1}));else if(X.t===maxT-1){const s=X.ids.filter(id=>!isReserve(C(id))).sort((a,b)=>C(a).ts-C(b).ts);s.slice(0,Math.ceil(s.length/3)).forEach(id=>out.push({id,low:0}))}}});return out}
function careerOffers(n,excl){n=n||3;excl=excl||[];const pool=careerPool().filter(x=>!excl.includes(x.id));const byC={};pool.forEach(x=>{const c=C(x.id).c;(byC[c]=byC[c]||[]).push(x)});const cs=Object.keys(byC);const res=[];let g=0;
 while(res.length<n&&g++<300){const L=byC[pick(cs)];const low=R()<.7;const sub=L.filter(x=>!!x.low===low);const x=pick(sub.length?sub:L);if(!res.includes(x.id))res.push(x.id)}return res}
// Eckdaten eines Vereins für die Angebotskarte
function jobInfo(id){const c=C(id);const L=G.L[c.lg];const rk=L.ids.slice().sort((a,b)=>C(b).ts-C(a).ts).indexOf(id)+1;const n=L.ids.length;
 const u=G.uc,g0=G.goal;G.uc=id;let goal;try{seasonGoal();goal=G.goal}finally{G.uc=u;G.goal=g0}
 const sq=c.sq.map(P).filter(Boolean);const age=sq.reduce((s,p)=>s+p.a,0)/Math.max(1,sq.length);const wb=aiWB(c);
 const wage=niceRound(clamp(wb/25e6,.12,3)*250000*(1+((G.mrep||30)-30)/200));
 const tr=[];if(age<25.2)tr.push('Junge Mannschaft mit Talenten');else if(age>27.5)tr.push('Erfahrener Kader');if(c.money<wb*.4)tr.push('klamme Kasse');else if(c.money>wb*1.5)tr.push('solide Finanzen');
 if((c.cap||0)>=20000)tr.push('großes Stadion');if((c.fb||0)>=(c.cap||1)*.8)tr.push('treue Fans');if(rk>n*2/3)tr.push('Abstiegskandidat');else if(rk<=3)tr.push('Favorit');
 return {c,L,rk,n,goal,age,wage,yrs:2,poor:c.money<wb*.5,young:age<25.5,weak:rk>n*2/3,fans:(c.fb||0)>=(c.cap||1)*.7,tr:tr.slice(0,3)}}
// Vorstellungsgespräch: Fragen mit vereinsabhängiger Wirkung (-1 … +1)
const IVQ=[
 {q:'Was ist Ihr Ziel für die erste Saison?',a:[['Den Klassenerhalt sichern.',i=>/Klassenerhalt|oder besser/.test(i.goal.t)?1:i.goal.t==='Aufstieg'?-.5:0,'„Ehrlich und bodenständig.“','„Das ist uns etwas zu wenig.“'],
  ['Oben mitspielen.',i=>i.weak?-.5:/Hälfte|Platz 1/.test(i.goal.t)?1:.3,'„Genau das wollen wir hören.“','„Schöne Worte – realistisch ist das nicht.“'],
  ['Wir steigen auf!',i=>i.goal.t==='Aufstieg'?1:-1,'„Sie haben Mut – gefällt mir!“','„Mit diesem Kader? Das klingt nach Luftschlössern.“']]},
 {q:'Wie soll Ihre Mannschaft spielen?',a:[['Offensiv und mutig – die Leute sollen gern ins Stadion kommen.',i=>i.fans?1:.3,'„Das werden unsere Fans lieben.“','„Hoffentlich nicht auf Kosten der Abwehr.“'],
  ['Kompakt stehen, erst hinten dicht.',i=>i.weak?1:-.3,'„Vernünftig für unsere Lage.“','„Etwas langweilig für unseren Anspruch.“'],
  ['Flexibel, je nach Gegner.',i=>.5,'„Ein kluger Ansatz.“','„Hm, das sagen alle.“']]},
 {q:'Setzen Sie auf die Jugend oder auf Erfahrung?',a:[['Auf die Jugend – Talente bringen wir groß raus.',i=>i.young||i.poor?1:0,'„Das passt perfekt zu uns.“','„Wir brauchen jetzt Ergebnisse.“'],
  ['Auf erfahrene Spieler.',i=>i.poor?-1:.4,'„Erfahrung gewinnt Spiele, richtig.“','„Und wer soll die bezahlen?“'],
  ['Auf eine gesunde Mischung.',i=>.5,'„Ausgewogen, sehr gut.“','„Ein bisschen unentschlossen.“']]},
 {q:'Wir haben nicht viel Geld. Wie gehen Sie damit um?',poor:1,a:[['Ich arbeite mit dem, was da ist.',i=>1,'„Genau so einen Trainer suchen wir.“','„“'],
  ['Ohne Verstärkungen wird es schwer.',i=>-1,'„Dafür sind Sie hier falsch, fürchte ich.“','„Dafür sind Sie hier falsch, fürchte ich.“'],
  ['Teuer verkaufen, klug einkaufen.',i=>.6,'„Ein Plan, der zu uns passt.“','„Leichter gesagt als getan.“']]},
 {q:'Wie gehen Sie mit Druck von den Fans um?',a:[['Ich suche das Gespräch mit ihnen.',i=>i.fans?1:.5,'„Unsere Fans werden das schätzen.“','„Gut gemeint.“'],
  ['Ich konzentriere mich ganz auf die Mannschaft.',i=>.4,'„Professionell.“','„Ein bisschen kühl.“'],
  ['Die Fans sind nicht mein Thema.',i=>-1,'„“','„Bei uns sind die Fans alles. Schade.“']]},
 {q:'Warum gerade unser Verein?',a:[['Ich sehe hier viel Potenzial.',i=>i.young?1:.5,'„Das freut uns zu hören.“','„Das sagt jeder.“'],
  ['Ich verfolge den Verein schon lange.',i=>R()<.5?1:-.3,'„Ein Kenner – wunderbar!“','„Komisch, dann wüssten Sie unseren Tabellenplatz …“'],
  ['Ehrlich gesagt: Ich brauche einen Einstieg.',i=>-.4,'„Immerhin ehrlich.“','„Immerhin ehrlich – überzeugend ist das nicht.“']]}];
function ivPick(info){const qs=IVQ.map((q,i)=>i).filter(i=>!IVQ[i].poor||info.poor);const out=[];while(out.length<2&&qs.length)out.push(qs.splice(ri(0,qs.length-1),1)[0]);return out}
// Wunschspieler: bis zu 2 Spieler des alten Vereins folgen dem Trainer
function followTry(pid,oldId){const p=P(pid);const cl=UC(),o=C(oldId);if(!p||p.cl!==oldId)return{ok:0,msg:'nicht mehr beim Verein'};
 const fee=niceRound(pval(p)*.7);if(cl.money<fee)return{ok:0,msg:'Ablöse von '+fmtM(fee)+' ist zu teuer'};
 const ch=clamp(.45+(cl.ts-o.ts)/40+((p.mo||60)-60)/150+(G.L[cl.lg].t<G.L[o.lg].t?.15:G.L[cl.lg].t>G.L[o.lg].t?-.15:0),.1,.92);
 if(R()>ch)return{ok:0,msg:'möchte lieber bleiben'};
 book('Transfers',-fee);o.money+=fee;moveP(p,G.uc,{t:'buy',fee});p.c=Math.max(p.c||0,G.y+2);p.mo=85;news(pname(p)+' folgt dir zu '+cl.name+' ('+fmtM(fee)+' Ablöse).','transfer');return{ok:1,msg:'kommt mit ('+fmtM(fee)+' Ablöse)'}}
// ---------- Privat: Konto, Vermögen, Wohnen, Statussymbole, Urlaub, Geldanlage ----------
const PV_C={GER:[1,.42],AUT:[1.05,.45],ESP:[.85,.45],ENG:[1.35,.45],NED:[1.1,.49],SUI:[1.7,.3],ITA:[.9,.43],FRA:[1.1,.45],BEL:[.95,.5],BRA:[.45,.27],USA:[1.25,.37],KSA:[1,0],ARG:[.4,.35]};
const PV_RENT=[['r1','Kleine Mietwohnung',9000,0],['r2','Gehobene Mietwohnung',22000,1],['r3','Penthouse zur Miete',60000,3]];
const PV_BUY=[['eh','Eigentumswohnung',380000,1,1],['hs','Haus mit Garten',750000,2,1],['vi','Villa',2400000,4,1],['fm','Ferienhaus am Meer',900000,2,0],['fb','Chalet in den Bergen',1200000,3,0]];
const PV_ITEMS=[['kw','Kleinwagen','🚗',18000,0,.08,-.12],['mk','Mittelklassewagen','🚙',45000,0,.08,-.12],['lx','Luxuslimousine','🚘',120000,2,.07,-.12],['sw','Sportwagen','🏎️',190000,3,.08,-.1],['ot','Oldtimer','🚐',90000,1,.03,.04],['uh','Luxusuhr','⌚',25000,1,0,.02],['ya','Yacht','🛥️',1500000,4,.1,-.06]];
const PV_VAC=[['ku','Kurzurlaub',3000,15],['st','Strandurlaub',9000,30],['lr','Luxusreise',35000,50]];
const pvCo=()=>PV_C[UC().c]||[1,.4];
function pvEnsure(){if(G.pv)return G.pv;const w=(G.mc&&G.mc.w)||60000;G.pv={cash:Math.round(Math.max(15000,w*.5)),sav:0,fund:{u:0,nav:100,in:0},home:{k:'rent',t:'r1',cid:G.uc},props:[],items:[],en:80,h:[],led:[],vac:null,nid:1};pvRec();return G.pv}
function pvLog(t,v){const V=G.pv;V.led.unshift({y:G.y,w:G.step,t,v:Math.round(v)});if(V.led.length>40)V.led.length=40}
function pvIn(gross,t){const V=pvEnsure();const tax=pvCo()[1];const net=Math.round(gross*(1-tax));V.cash+=net;pvLog(t+' (brutto '+fmtM(gross)+', '+Math.round(tax*100)+' % Steuern)',net);return net}
function pvOut(v,t){const V=pvEnsure();V.cash-=Math.round(v);pvLog(t,-v)}
const pvPropVal=()=>G.pv.props.reduce((s,p)=>s+p.val,0),pvItemVal=()=>G.pv.items.reduce((s,i)=>s+i.val,0),pvFundVal=()=>Math.round(G.pv.fund.u*G.pv.fund.nav);
function pvWorth(){const V=pvEnsure();return V.cash+V.sav+pvFundVal()+pvPropVal()+pvItemVal()+ownVal()}
function pvRec(){const V=G.pv;V.h.push([G.y,G.step,Math.round(pvWorth())]);if(V.h.length>400)V.h.splice(0,V.h.length-400)}
const pvLux=()=>{const V=pvEnsure();let l=V.items.reduce((s,i)=>s+(PV_ITEMS.find(x=>x[0]===i.t)||[0,0,0,0,0])[4],0);if(V.home.k==='rent')l+=(PV_RENT.find(r=>r[0]===V.home.t)||[0,0,0,0])[3];else{const p=V.props.find(x=>x.id===V.home.id);if(p)l+=(PV_BUY.find(b=>b[0]===p.t)||[0,0,0,0])[3]}return l};
// Wie passt ein Statussymbol zum Verein? -1 bodenständig, +1 glamourös, 0 neutral
function pvClubStyle(){const c=UC(),L=UL();const wb=aiWB(c);if(L.t>=2||c.money<wb*.6)return -1;if(L.t===1&&c.money>wb*2&&c.ts>=74)return 1;return 0}
function pvImage(lux,what){if(lux<2)return;const st=pvClubStyle();if(st<0){G.fan=clamp((G.fan||60)-lux,0,100);G.conf=clamp(G.conf-Math.ceil(lux/2),0,100);news('Die Fans rümpfen die Nase: '+what+' passt nicht zu unserem bodenständigen Verein.','board')}else if(st>0){G.fan=clamp((G.fan||60)+1,0,100);news(what+' – die Boulevardpresse feiert deinen Stil.','board')}}
function pvJobStart(){const V=pvEnsure();if(pvLux()===0&&pvClubStyle()<0){G.conf=clamp(G.conf+2,0,100);news('Der Vorstand schätzt deinen bescheidenen Lebensstil.','board')}}
// Woche: Gehalt, Kosten, Wertentwicklung, Energie
function pvWeek(st,rep){const V=pvEnsure();const n=Math.max(40,G.sched.length||60);const co=pvCo();
 if(G.step===0&&(V.inW||V.outW)){if(V.inW)pvLog('Gehalt und Mieteinnahmen '+seasonLbl(G.y-1)+' (netto)',V.inW);if(V.outW)pvLog('Lebenshaltung, Miete und Unterhalt '+seasonLbl(G.y-1),-V.outW);V.inW=0;V.outW=0}
 if(G.mc&&G.mc.w){const net=Math.round(G.mc.w/n*(1-co[1]));V.cash+=net;V.inW=(V.inW||0)+net}
 if(G.ntj&&G.ntj.w){const net=Math.round(G.ntj.w/n*(1-co[1]));V.cash+=net;V.inW=(V.inW||0)+net}
 let cost=0;if(V.home.k==='rent'){const r=PV_RENT.find(x=>x[0]===V.home.t)||PV_RENT[0];cost+=r[2]*co[0]/n}
 V.props.forEach(p=>{cost+=p.val*.01/n;if(p.use==='rent'){const inc=p.val*.04/n*(1-(PV_C[p.c]||[1,.4])[1]*.5);V.cash+=inc;V.inW=(V.inW||0)+inc}p.val=Math.max(1000,Math.round(p.val*(1+(.025+(R()+R()+R()-1.5)*.05)/n)))});
 V.items.forEach(i=>{const d=PV_ITEMS.find(x=>x[0]===i.t);if(!d)return;cost+=d[3]*d[5]/n;i.val=Math.max(Math.round(d[3]*.1),Math.round(i.val*(1+d[6]/n)))});
 cost+=24000*co[0]/n;V.cash-=cost;V.outW=(V.outW||0)+cost;
 if(V.cash<0)V.cash-=Math.round(-V.cash*.09/n);if(V.cash<-20000&&!V.dispo){V.dispo=1;news('Privat: Dein Konto ist im Minus – Dispozinsen fressen dein Geld. Verkaufe etwas oder spare.','board')}if(V.cash>=0)V.dispo=0;
 V.sav=Math.round(V.sav*(1+.015/n));V.fund.nav=Math.max(5,V.fund.nav*(1+.06/n+(R()+R()+R()-1.5)*2*.15/Math.sqrt(n)));
 const lost=rep&&rep.res&&((rep.res.h===G.uc&&rep.res.gh<rep.res.ga)||(rep.res.a===G.uc&&rep.res.ga<rep.res.gh));
 V.en=clamp(V.en+(st.k==='V'||st.k==='W'?1.2:st.k==='N'?.6:-(.7+(lost?.5:0))),0,100);
 if(V.en<25&&!V.tired){V.tired=1;news('Du bist ausgelaugt (Energie '+Math.round(V.en)+'). Training und Ansprachen wirken schlechter – gönn dir in der nächsten Pause Urlaub.','board')}if(V.en>40)V.tired=0;
 if(G.step%2===0)pvRec()}
const pvEnF=()=>G.pv?.9+.15*G.pv.en/100:1;
const pvBreak=()=>{const st=G.sched&&G.sched[G.step];return st&&(st.k==='V'||st.k==='W')?st.k:null};
// Aktionen
function pvRent(t){const V=pvEnsure();const r=PV_RENT.find(x=>x[0]===t);if(!r)return'Unbekannt.';if(V.home.k==='own'){const p=V.props.find(x=>x.id===V.home.id);if(p)p.use='empty'}V.home={k:'rent',t,cid:G.uc};pvLog('Umzug: '+r[1],0);pvImage(r[3],'Dein neues '+r[1]);pvRec();return'Du wohnst jetzt in: '+r[1]+'.'}
function pvBuy(t){const V=pvEnsure();const b=PV_BUY.find(x=>x[0]===t);if(!b)return'Unbekannt.';const price=niceRound(b[2]*pvCo()[0]);if(V.cash<price)return'Dafür reicht dein Geld nicht ('+fmtM(price)+').';
 const p={id:V.nid++,t,c:UC().c,city:UC().name,buy:price,val:price,use:'empty',y:G.y};V.props.push(p);pvOut(price,'Kauf: '+b[1]);if(b[4]){if(V.home.k==='own'){const q=V.props.find(x=>x.id===V.home.id);if(q)q.use='empty'}V.home={k:'own',id:p.id};p.use='self'}
 pvImage(b[3],(b[4]?'Deine neue ':'Dein ')+b[1]);pvRec();return b[1]+' gekauft'+(b[4]?' – du wohnst jetzt dort.':'.')}
function pvProp(id,act){const V=pvEnsure();const p=V.props.find(x=>x.id===id);if(!p)return'Unbekannt.';const b=PV_BUY.find(x=>x[0]===p.t);
 if(act==='sell'){if(V.home.k==='own'&&V.home.id===id)V.home={k:'rent',t:'r1',cid:G.uc};const v=Math.round(p.val*.95);V.cash+=v;pvLog('Verkauf: '+b[1]+' (5 % Gebühren)',v);V.props=V.props.filter(x=>x!==p);pvRec();return b[1]+' für '+fmtM(v)+' verkauft.'}
 if(act==='self'){if(!b[4])return'Ein Ferienhaus ist kein Hauptwohnsitz.';if(p.c!==UC().c||p.city!==UC().name)return'Zu weit weg vom Verein – wohnen kannst du nur in der Nähe.';if(V.home.k==='own'){const q=V.props.find(x=>x.id===V.home.id);if(q)q.use='empty'}V.home={k:'own',id};p.use='self';return'Du wohnst jetzt in deiner '+b[1]+'.'}
 if(act==='rent'){if(V.home.k==='own'&&V.home.id===id)V.home={k:'rent',t:'r1',cid:G.uc};p.use='rent';return b[1]+' wird jetzt vermietet.'}
 if(act==='empty'){if(V.home.k==='own'&&V.home.id===id)return'Du wohnst dort – zieh erst um.';p.use='empty';return b[1]+' steht jetzt leer.'}return''}
function pvItemBuy(t){const V=pvEnsure();const d=PV_ITEMS.find(x=>x[0]===t);if(!d)return'Unbekannt.';if(V.cash<d[3])return'Dafür reicht dein Geld nicht.';V.items.push({id:V.nid++,t,val:d[3],y:G.y});pvOut(d[3],'Kauf: '+d[1]);pvImage(d[4],'Dein neuer '+d[1]);pvRec();return d[1]+' gekauft.'}
function pvItemSell(id){const V=pvEnsure();const i=V.items.find(x=>x.id===id);if(!i)return'';const d=PV_ITEMS.find(x=>x[0]===i.t);V.cash+=i.val;pvLog('Verkauf: '+d[1],i.val);V.items=V.items.filter(x=>x!==i);pvRec();return d[1]+' für '+fmtM(i.val)+' verkauft.'}
function pvMoney(k,amt){const V=pvEnsure();amt=Math.round(amt||0);if(amt<=0)return'Gib einen Betrag ein.';
 if(k==='sIn'){if(V.cash<amt)return'So viel Bargeld hast du nicht.';V.cash-=amt;V.sav+=amt;return fmtM(amt)+' aufs Sparkonto gelegt.'}
 if(k==='sOut'){amt=Math.min(amt,V.sav);V.sav-=amt;V.cash+=amt;return fmtM(amt)+' vom Sparkonto abgehoben.'}
 if(k==='fIn'){if(V.cash<amt)return'So viel Bargeld hast du nicht.';V.cash-=amt;V.fund.u+=amt/V.fund.nav;V.fund.in+=amt;return'Fondsanteile für '+fmtM(amt)+' gekauft.'}
 if(k==='fOut'){const val=pvFundVal();amt=Math.min(amt,val);const u=amt/V.fund.nav;V.fund.in=Math.max(0,V.fund.in*(1-u/Math.max(1e-9,V.fund.u)));V.fund.u-=u;V.cash+=amt;return'Fondsanteile für '+fmtM(amt)+' verkauft.'}return''}
function pvVacation(t){const V=pvEnsure();const k=pvBreak();if(!k)return'Urlaub geht nur in der Sommer- oder Winterpause.';const tag=G.y+':'+k;if(V.vac===tag)return'In dieser Pause warst du schon im Urlaub.';
 const v=PV_VAC.find(x=>x[0]===t);if(!v)return'';const own=V.props.some(p=>!(PV_BUY.find(b=>b[0]===p.t)||[])[4]);const cost=Math.round(v[2]*(own?.4:1));if(V.cash<cost)return'Dafür reicht dein Geld nicht.';
 pvOut(cost,v[1]+(own?' im eigenen Ferienhaus':''));V.en=clamp(V.en+v[3]+(own?10:0),0,100);V.vac=tag;return v[1]+' gebucht – Energie jetzt '+Math.round(V.en)+'.'}
// Umzug bei Vereinswechsel: gemietet → automatisch; eigene Wohnung → Entscheidung
function pvMoveNeed(){const V=pvEnsure();if(V.home.k==='rent'){const r=PV_RENT.find(x=>x[0]===V.home.t)||PV_RENT[0];V.home.cid=G.uc;news('Umzug: Du mietest wieder eine '+r[1]+' in der Nähe von '+UC().name+'.','board');return null}const p=V.props.find(x=>x.id===V.home.id);if(!p||(p.c===UC().c&&p.city===UC().name))return null;return p}
