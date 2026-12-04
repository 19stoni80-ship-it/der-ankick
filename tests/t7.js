const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
for(const cid of [2,0]){newGame('T',cid);if(!G.sp.main)signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);
while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null}
for(const k in G.ycomp.lg){const g=G.ycomp.lg[k];const tb=table(g);console.log(UC().name,k,g.r+'/'+g.fx.length,'pos',tb.indexOf(G.uc)+1,'/',tb.length,'us',ycUserStr(k).toFixed(1),'ai',Object.values(g.str).map(x=>x.toFixed(0)).join(','))}
endSeason();startSeason();console.log(JSON.stringify(G.ychist.slice(0,3).map(h=>[h.k,C(h.ch).name,h.pos])));}
`,ctx);
