const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
for(const cid of [0,2,40,300]){newGame('T',cid);const s=std();
console.log(UC().name,UC().c,UL().t,'cap',UC().cap,JSON.stringify(s.c),JSON.stringify(s.pr),'fl',s.fl,'need',flNeed(),'gate',JSON.stringify(stdGate(null,1)));
for(let season=0;season<2;season++){ if(!G.sp.main)signSp('m',0,G.sp.offers[0].fix,G.sp.offers[0].win,3);
 if(season===0){UC().money+=1e8;console.log('b',stdBuild('steh_d',2500),stdBuild('sitz_o',1000,true),flBuild())}
 let z=0,n=0;G.fin={};
 while(G.step<G.sched.length){const f=userFixture();let r=null;if(f)r=new Match(f.h,f.a,{cup:f.cup,agg:f.agg,neutral:f.neutral}).run().finalize();finishStep(r);G.ev=null;if(G.fired){takeJob(jobOffers()[0]||cid)}}
 console.log(' Saison',G.y,'cap',UC().cap,JSON.stringify(G.std.c),'fl',G.std.fl,'Zusch',G.fin['Zuschauer'],'Unterh',G.fin['Stadionunterhalt'],'Lizenz',G.fin['Lizenzauflagen']||0,'b',JSON.stringify(G.std.b));
 endSeason();startSeason();}
}`,ctx);
