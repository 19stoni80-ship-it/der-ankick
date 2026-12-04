const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
const t0=Date.now();newGame('T',${process.argv[2]||0});
for(let season=0;season<${process.argv[3]||5};season++){
 if(!G.sp.main)signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);
 const kinds={};G.sched.forEach(s=>kinds[s.k]=(kinds[s.k]||0)+1);
 while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null;if(G.fired){takeJob(jobOffers(false)[0]||G.uc);G.fired=false}}
 const c=G.int.comp;console.log('Saison',G.y,JSON.stringify(kinds),'emq md',c.emq&&c.emq.md,'q',c.emq&&c.emq.q&&c.emq.q.length,'wmq slot',c.wmq&&c.wmq.slot,'q',c.wmq&&c.wmq.q&&c.wmq.q.length,'shop',fmtM(G.fin.Fanshop||0),'money',fmtM(UC().money));
 endSeason();startSeason();
 for(let w=0;w<6;w++){}
}
console.log('hist',G.int.hist.map(h=>h.t+': '+C(h.w).name+' – '+C(h.f).name+' '+h.s).join(' | '));
const em=G.int.comp.em;if(em)console.log('EM ko',em.ko.map(s=>s.nm+':'+s.ties.length).join(', '));
const wm=G.int.comp.wm;if(wm)console.log('WM ko',wm.ko.map(s=>s.nm+':'+s.ties.length).join(', '),'teams',wm.groups.flatMap(g=>g.ids).length);
console.log('NP',Object.keys(G.NP).length,'ms',Date.now()-t0,'size',(JSON.stringify(G).length/1e6).toFixed(2));
console.log('GER sq',NTN('GER').sq.slice(0,11).map(id=>P(id).l+' '+Math.round(P(id).s)).join(', '),'ts',NTN('GER').ts.toFixed(1),'SMR',NTN('SMR').ts.toFixed(1));`,ctx);
