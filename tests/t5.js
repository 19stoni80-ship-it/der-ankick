const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
newGame('T',2);
for(let season=0;season<4;season++){ if(!G.sp.main)signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);
 while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null;if(G.fired){takeJob(jobOffers()[0])}}
 const nl=G.int.comp.nl;if(nl)console.log(G.y,nl.t,'md',nl.md,'qf',nl.ko&&nl.ko.qf.map(t=>C(t.h).code+'-'+C(t.a).code+'>'+(t.w?C(t.w).code:'?')).join(' '),'po',nl.po&&nl.po.length,'fin',nl.fin&&nl.fin.f&&nl.fin.f.w?C(nl.fin.f.w).code:'-','groupsA',Object.keys(nl.groups).map(L=>L+nl.groups[L].map(g=>g.ids.length+'/'+g.res.filter(Boolean).length).join(',')).join(' '));
 if(G.int.nlNext)console.log(' next',['A','B','C'].map(L=>L+':'+G.int.nlNext[L].length).join(' '));
 const w=G.int.comp.wmq;if(w)console.log(' wmq slot',w.slot,'ue rounds',w.groups.map(g=>g.res.filter(Boolean).length).join(','));
 endSeason();startSeason();}
console.log(G.int.hist.map(h=>h.t+': '+C(h.w).name+'-'+C(h.f).name+' '+h.s).join(' | '));
`,ctx);
