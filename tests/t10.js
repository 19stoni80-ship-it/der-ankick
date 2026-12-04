const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
newWorld();const id=G.C.find(c=>c.name==='SK Repid Woen').id;newGame('T',id);signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);
console.log('start',UC().money);
while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null}
const F=Object.entries(G.fin).sort((a,b)=>a[1]-b[1]);console.log(F.map(([k,v])=>k+':'+Math.round(v/1000)).join(' '));endSeason();console.log('nach Saisonende',UC().money,JSON.stringify(G.fin['Prämien']));console.log('end',UC().money,'split',!!UL().split,table(UL()).map(i=>C(i).name.slice(0,8)).join(','));
`,ctx);
