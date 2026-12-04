const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON,Object,Array,Set,String,Number,Date};vm.createContext(ctx);
vm.runInContext(['data.js','squads.js','eu_data.js','nat_data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+`
newGame('T',2);const A=G.L.find(L=>L.c==='AUT'&&L.t===1);console.log(A.ids.length,A.fx.length,isAutSplit(A),A.t,A.c);
while(G.step<G.sched.length){finishStep(null);G.ev=null;if(G.step===30)console.log('mid',A.r,!!A.split)}
console.log('end',A.r,!!A.split,A.fx.length,UL().fx.length);
`,ctx);
