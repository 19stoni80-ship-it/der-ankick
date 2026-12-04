const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
newGame('T',2);if(!G.sp.main)signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);UC().money+=5e7;
const yids=Object.values(G.Y).filter(p=>p.a>=16).slice(0,4).map(p=>p.id);const y0=yids.map(id=>G.Y[id].s.toFixed(1));
console.log('camp',JSON.stringify(calBookCamp(1,'tech','esp',2,UC().sq.slice(0,25),yids)),'again',calBookCamp(3,'kond','alp',1,UC().sq.slice(0,5),[]));
console.log('fr',calBookFriendly(4,G.C.find(c=>c.id!==G.uc&&c.ts<UC().ts).id),'act',calBookAct(5,'kh'),calBookAct(10,'xmas'));
const nIdx=G.sched.findIndex(s=>s.k==='N');console.log('frN',calBookFriendly(nIdx,G.C[5].id));
// Spieler auf Transferliste mit Forderung
const sp=P(UC().sq[10]);sp.tl=1;sp.tp=Math.round(pval(sp)*1.5);
while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();const rep=finishStep(r);if(rep.cal&&rep.cal.length)console.log(G.step,rep.cal.join(' | '),rep.fr?C(rep.fr[1]).name:'');
 if(G.offers.length&&G.step<20){const o=G.offers[0];console.log('offer',P(o.pid).l,o.fee,'max',o.max,'ask',P(o.pid).tp,counterOffer(0,o.fee*1.1))}G.ev=null}
console.log('youth',y0.join(','),'->',yids.map(id=>G.Y[id]&&G.Y[id].s.toFixed(1)).join(','));
console.log('fin',JSON.stringify(G.fin));endSeason();startSeason();console.log('bil',G.bil.length,G.bil[0].y,G.bil[0].open,G.bil[0].close);
`,ctx);
