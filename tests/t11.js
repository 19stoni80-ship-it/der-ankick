const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
for(const nm of ['SK Repid Woen','FC Beyern Mänchen','Beyer 04 Leverkasen']){newWorld();const c=G.C.find(c=>c.name===nm);if(!c){console.log('?',nm);continue}newGame('T',c.id);signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);const m0=UC().money;
while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null}
const pos=table(UL()).indexOf(G.uc)+1;endSeason();const s=Object.values(G.fin).reduce((a,b)=>a+b,0);
console.log(nm,'Platz',pos,'Ergebnis',Math.round(s/1e3),'Tsd | Mitarb',Math.round((G.fin['Mitarbeiter']||0)/1e3),'Trainer',Math.round((G.fin['Trainergehalt']||0)/1e3),'Ligaprämie',Math.round((G.fin['Prämien']||0)/1e3),'Gehälter',Math.round(G.fin['Gehälter']/1e3))}
`,ctx);
