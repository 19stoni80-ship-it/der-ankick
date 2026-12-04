const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
const aut=G=>0;newGame('T',G_ID=(()=>{const tmp=null;return 2})());
console.log(UC().name,UC().c,'TL listed',Object.values(G.P).filter(p=>p.tl).length);
G.tasks={train:1,lineup:1,friendly:1,pr:1,ext:1,sponsor:1,scout:1,youth:1};
console.log('scout',scStart({reg:'GER',pos:'ST',age:26,price:5e6,focus:'tal'}));
for(let s=0;s<2;s++){
while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null}
const L=UL();console.log('split',!!L.split,L.fx.length,L.r,'table',table(L).slice(0,8).map(id=>C(id).name.slice(0,10)+':'+L.tbl[id][6]).join(' '));
console.log('sc reps',G.sc.rep.length,G.sc.rep[0]&&G.sc.rep[0].list.slice(0,3).map(x=>P(x.pid).l+' est'+x.t+' real'+stars(P(x.pid))).join(', '),'known',Object.keys(G.sc.k).length);
console.log('main',G.sp.main&&G.sp.main.n,'stad',G.sp.stad&&G.sp.stad.n,'fin',JSON.stringify({sc:G.fin['Scouting'],tg:G.fin['Testspiele'],akt:G.fin['Aktivitäten']}));
const out=endSeason();console.log('po',JSON.stringify(L.po&&{sf:L.po.sf.map(x=>typeof x==='number'&&x>50?C(x).name:x),w:C(L.po.w).name}),'euQ AUT',['cl','el','ecl'].map(k=>k+':'+(G.euQ[k]||[]).filter(id=>C(id).c==='AUT').map(id=>C(id).name).join('/')).join(' | '));
startSeason();console.log('TL listed',Object.values(G.P).filter(p=>p.tl).length);}
`,ctx);
