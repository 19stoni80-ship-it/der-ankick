// ---------- Avatar-Baukasten (Comic-Stil nach den Vorlagen des Nutzers) ----------
// Hauttöne (aus der Vorlage gemessen), Nasen 1–15, Augen 1–15, Frisuren 1–20 (+0 = Glatze), Bärte
const AV_SKIN=['#f9d7be','#f8d0b7','#f8c7a6','#f0b49a','#f09f84','#ef937c','#e8ba7f','#ca8f67','#bf7f5c','#b68358','#b79764','#9f8258','#d58c5f','#976544','#946a54','#98563e','#6d432d','#694231','#573a2c','#462a1f'];
const AV_SKIN_GRP={east:[6,1,2],light:[0,1,2,3],rosy:[3,4,5],med:[6,7,8,9,12],olive:[10,11,9],brown:[13,14,15,8],dark:[16,17,18,19]};
const AV_HAIR={black:'#1c1a1a',dbrown:'#3b2619',brown:'#6b4426',lbrown:'#8a6236',dblond:'#a6844f',blond:'#dcc07a',plat:'#ece0b0',red:'#b8401f',auburn:'#7f3a1e',grey:'#a9a9a9',white:'#d9d9d9'};
const AV_IRIS=['#5a3a22','#3d2817','#6b4f2a','#4a6b8a','#5d7a4a','#7a5a2a'];
const OL='#1d1d1d';
function avShade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=x=>Math.max(0,Math.min(255,Math.round(f<0?x*(1+f):x+(255-x)*f)));return '#'+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(b)).toString(16).slice(1)}
// Augen-Vorgaben: w Breite, h Höhe, sl Schräge, hood Lidfalte, bag Tränensack, br Brauenform (0 gerade,1 gebogen,2 kantig,3 dünn), bt Brauendicke
const AV_EYES=[{w:15,h:7,sl:0,hood:0,bag:0,br:0,bt:4},{w:15,h:7,sl:1,hood:1,bag:0,br:1,bt:3.5},{w:14,h:6,sl:0,hood:1,bag:0,br:0,bt:3},{w:15,h:6,sl:-1,hood:1,bag:1,br:3,bt:3},{w:15,h:8,sl:0,hood:0,bag:0,br:1,bt:4},
 {w:16,h:6,sl:1,hood:0,bag:1,br:2,bt:4.5},{w:14,h:7,sl:2,hood:0,bag:0,br:2,bt:3.5},{w:15,h:7,sl:0,hood:1,bag:1,br:0,bt:5},{w:15,h:5,sl:-1,hood:1,bag:0,br:3,bt:3},{w:16,h:7,sl:0,hood:0,bag:1,br:1,bt:3},
 {w:15,h:8,sl:0,hood:0,bag:0,br:2,bt:5},{w:16,h:6,sl:2,hood:1,bag:1,br:0,bt:4},{w:14,h:7,sl:0,hood:0,bag:1,br:3,bt:2.8},{w:15,h:6,sl:-2,hood:1,bag:0,br:1,bt:4},{w:15,h:7,sl:1,hood:1,bag:1,br:2,bt:4}];
// Nasen-Vorgaben: l Länge, w Breite der Flügel, tip Spitze, br Nasenrücken-Linien
const AV_NOSE=[{l:24,w:9,tip:4,br:1},{l:26,w:10,tip:5,br:1},{l:24,w:12,tip:6,br:1},{l:27,w:11,tip:5,br:1},{l:24,w:14,tip:7,br:0},{l:22,w:9,tip:4,br:0},{l:26,w:10,tip:6,br:1},{l:25,w:13,tip:6,br:1},{l:23,w:12,tip:5,br:0},{l:25,w:15,tip:7,br:0},
 {l:22,w:10,tip:5,br:1},{l:24,w:11,tip:6,br:0},{l:26,w:13,tip:6,br:0},{l:24,w:15,tip:8,br:0},{l:25,w:16,tip:8,br:0}];
const AV_HAIRN=['Glatze','Fade mit Tolle','Seitlich gekämmt','Kurze Locken mit Fade','Strubbelig','Zurückgegelt','Irokese','Dutt','Afro','Lang und wellig','Buzzcut','Vokuhila','Dreadlocks','Klassischer Seitenscheitel','Zottelig','Cornrows mit Zöpfen','Stachelig','Mittellange Locken','Kurzhaarschnitt','Lang mit Stirnband','Grauer Kurzhaarschnitt'];
function avatarSVG(o,size=96){
 const sk=o.skin,skD=avShade(sk,-.16),skDD=avShade(sk,-.3),skL=avShade(sk,.22),hc=o.hc,hcD=avShade(hc,-.35),hcL=avShade(hc,.25);
 const jw=o.jaw||0,uid='a'+(o.id||Math.floor(Math.random()*1e9));
 const head=`M100 30 C${142+jw} 30 ${160+jw} 60 ${158+jw} 100 C${157+jw} ${134+jw} ${142+jw} 160 ${118+jw*.5} 170 Q100 ${178+jw*.2} ${82-jw*.5} 170 C${58-jw} 160 ${43-jw} ${134+jw} ${42-jw} 100 C${40-jw} 60 ${58-jw} 30 100 30 Z`;
 const e=AV_EYES[o.eye],n=AV_NOSE[o.nose];const ey=103,ex=[78,122];
 const ear=(x,s)=>`<path d="M${x} 92 C${x-14*s} 86 ${x-16*s} 108 ${x-12*s} 120 C${x-9*s} 128 ${x-3*s} 130 ${x+1*s} 126 Z" fill="${sk}" stroke="${OL}" stroke-width="2.5"/><path d="M${x-4*s} 98 C${x-10*s} 98 ${x-10*s} 112 ${x-6*s} 118" stroke="${skDD}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 // Augen
 const eye=(cx,s)=>{const w=e.w*1.12,h=e.h*1.2,sl=e.sl*s;const iris=AV_IRIS[o.iris||0];
  return `<path d="M${cx-w} ${ey+sl} Q${cx} ${ey-h*1.5} ${cx+w} ${ey-sl} Q${cx} ${ey+h} ${cx-w} ${ey+sl} Z" fill="#fff" stroke="${OL}" stroke-width="1.6"/>
  <clipPath id="${uid}e${s>0?'r':'l'}"><path d="M${cx-w} ${ey+sl} Q${cx} ${ey-h*1.5} ${cx+w} ${ey-sl} Q${cx} ${ey+h} ${cx-w} ${ey+sl} Z"/></clipPath>
  <g clip-path="url(#${uid}e${s>0?'r':'l'})"><circle cx="${cx}" cy="${ey-1}" r="${h*.95}" fill="${iris}"/><circle cx="${cx}" cy="${ey-1}" r="${h*.45}" fill="#111"/><circle cx="${cx+2}" cy="${ey-3}" r="1.6" fill="#fff"/></g>
  <path d="M${cx-w-1} ${ey+sl} Q${cx} ${ey-h*1.6} ${cx+w+1} ${ey-sl}" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${e.hood?`<path d="M${cx-w+2} ${ey-h-2+sl*.5} Q${cx} ${ey-h*1.9-2} ${cx+w-1} ${ey-h-3-sl*.5}" stroke="${skDD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`:''}
  ${e.bag?`<path d="M${cx-w+4} ${ey+h+2} Q${cx} ${ey+h+5} ${cx+w-3} ${ey+h+1}" stroke="${skD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`:''}`};
 const brow=(cx,s)=>{const y=ey-e.h*1.2-12,t=e.bt*1.15,w=e.w*1.12+3;const bc=o.hc===AV_HAIR.plat||o.hc===AV_HAIR.blond?avShade(o.hc,-.35):o.bald?avShade(sk,-.55):hcD;
  const inner=cx-s*w,outer=cx+s*w;const arch=[2,6,4,1][e.br];const yy=y+(e.br===2?-1:0);
  return `<path d="M${inner} ${yy+2} Q${cx} ${yy-arch} ${outer} ${yy+3+(e.br===2?-3:0)} L${outer} ${yy+3+t*.6} Q${cx} ${yy-arch+t} ${inner} ${yy+2+t} Z" fill="${bc}" stroke="${avShade(bc,-.3)}" stroke-width="1"/>`};
 // Nase
 const ny0=ey+4,ny=ny0+n.l,nw=n.w;
 const nose=`${n.br?`<path d="M${94} ${ny0} C${93} ${ny0+n.l*.5} ${92} ${ny-8} ${100-nw*.55} ${ny-4}" stroke="${skD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`:''}
  <path d="M${106} ${ny0+4} C${108} ${ny0+n.l*.55} ${109} ${ny-9} ${100+nw*.45} ${ny-5}" stroke="${skD}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="${ny-4}" rx="${n.tip}" ry="${n.tip*.8}" fill="${skL}" opacity=".55"/>
  <path d="M${100-nw} ${ny-6} C${100-nw-3} ${ny} ${100-nw*.5} ${ny+3} ${100-n.tip*.6} ${ny+1} Q100 ${ny+4} ${100+n.tip*.6} ${ny+1} C${100+nw*.5} ${ny+3} ${100+nw+3} ${ny} ${100+nw} ${ny-6}" stroke="${OL}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M${100-nw*.55} ${ny} q2 -2 4 0 M${100+nw*.55-4} ${ny} q2 -2 4 0" stroke="${skDD}" stroke-width="1.6" fill="none"/>`;
 // Mund
 const my=ny+15+(o.mouthY||0),mw=13+(o.mw||0);const sm=[3,5,1.5,4][o.mouth||0];
 const mouth=`<path d="M${100-mw} ${my-1} Q100 ${my+sm} ${100+mw} ${my-1}" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M${100-mw*.6} ${my+sm*.5+5} Q100 ${my+sm+8} ${100+mw*.6} ${my+sm*.5+5}" stroke="${skD}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${100-mw-2} ${my-3} q2 2 0 4 M${100+mw+2} ${my-3} q-2 2 0 4" stroke="${skDD}" stroke-width="1.4" fill="none"/>`;
 // Bart
 const bc=hc===AV_HAIR.plat?avShade(hc,-.2):hc;
 const beard=[``,
  `<path d="M${48-jw} 116 C${52-jw} 152 ${76} 178 100 178 C124 178 ${148+jw} 152 ${152+jw} 116 C${144+jw} 140 128 ${my+6} 100 ${my+8} C72 ${my+6} ${56-jw} 140 ${48-jw} 116 Z M${100-mw-3} ${my-1} C92 ${my-10} 108 ${my-10} ${100+mw+3} ${my-1} C108 ${my-5} 92 ${my-5} ${100-mw-3} ${my-1}Z" fill="${bc}" opacity=".2"/>`,
  `<path d="M${50-jw} 120 C${55-jw} 150 ${78} 176 100 176 C122 176 ${145+jw} 150 ${150+jw} 120 C${142+jw} 140 128 ${my+6} 100 ${my+8} C72 ${my+6} ${58-jw} 140 ${50-jw} 120 Z" fill="${bc}" stroke="${OL}" stroke-width="2"/>`,
  `<path d="M88 ${my+6} C88 ${my+22} 112 ${my+22} 112 ${my+6} C106 ${my+10} 94 ${my+10} 88 ${my+6}Z" fill="${bc}" stroke="${OL}" stroke-width="2"/><path d="M${100-mw-2} ${my-2} C${92} ${my-10} ${108} ${my-10} ${100+mw+2} ${my-2} C108 ${my-6} 92 ${my-6} ${100-mw-2} ${my-2}Z" fill="${bc}" stroke="${OL}" stroke-width="1.6"/>`,
  `<path d="M${100-mw-3} ${my} C${92} ${my-11} ${108} ${my-11} ${100+mw+3} ${my} C108 ${my-5} 92 ${my-5} ${100-mw-3} ${my}Z" fill="${bc}" stroke="${OL}" stroke-width="1.8"/>`,
  `<path d="M${46-jw} 108 C${48-jw} 150 ${74} 182 100 182 C126 182 ${152+jw} 150 ${154+jw} 108 C${150+jw} 130 132 ${my-4} 118 ${my-6} C110 ${my-12} 90 ${my-12} 82 ${my-6} C68 ${my-4} ${50-jw} 130 ${46-jw} 108 Z" fill="${bc}" stroke="${OL}" stroke-width="2.2"/><path d="M${100-mw+2} ${my+1} Q100 ${my+sm+2} ${100+mw-2} ${my+1}" stroke="${avShade(bc,-.5)}" stroke-width="2.4" fill="none"/>`][o.beard||0];
 // Frisuren: [hinten, vorne]
 const S=`stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"`;const F=`fill="${hc}"`;
 const strands=(arr)=>arr.map(d=>`<path d="${d}" stroke="${hcD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('');
 const cap=(y=58)=>`M${43-jw} 92 C${38-jw} 46 66 22 100 22 C134 22 ${162+jw} 46 ${157+jw} 92 C${152+jw} ${y+10} 138 ${y} 118 ${y-2} C100 ${y-4} 80 ${y-2} 66 ${y+2} C${54-jw} ${y+6} ${46-jw} ${y+18} ${43-jw} 92 Z`;
 const bumps=(cx,cy,rx,ry,r,k)=>{let s='';for(let i=0;i<k;i++){const a=Math.PI*(1+i/(k-1));s+=`<circle cx="${(cx+Math.cos(a)*rx).toFixed(1)}" cy="${(cy+Math.sin(a)*ry).toFixed(1)}" r="${r}"/>`}return s};
 const H=[
  ['',''],
  ['',`<path d="${cap(60)}" ${F} ${S}/><path d="M62 54 C66 18 128 8 150 44 C140 30 112 26 96 34 C86 30 72 38 62 54Z" fill="${hcL}" ${S}/>${strands(['M80 40 Q100 26 128 30','M90 50 Q110 38 140 44'])}`],
  ['',`<path d="M${42-jw} 94 C${36-jw} 44 70 18 106 20 C142 20 ${166+jw} 44 ${158+jw} 96 C${154+jw} 74 144 60 128 56 C108 52 86 60 66 72 C${54-jw} 78 ${46-jw} 84 ${42-jw} 94Z" ${F} ${S}/>${strands(['M60 62 Q96 34 146 46','M70 70 Q104 48 150 60','M110 26 Q140 30 152 52'])}`],
  ['',`<path d="${cap(58)}" ${F} ${S}/><g fill="${hc}" stroke="${OL}" stroke-width="2">${bumps(100,66,52,40,9,11)}</g><g fill="${hcD}" opacity=".5">${bumps(100,70,44,32,4,9)}</g><path d="M${44-jw} 92 L${46-jw} 70 M${156+jw} 92 L${154+jw} 70" stroke="${hcD}" stroke-width="5" opacity=".5"/>`],
  ['',`<path d="M${42-jw} 96 C${34-jw} 40 70 16 104 18 C140 18 ${168+jw} 42 ${158+jw} 98 L${150+jw} 80 L144 92 L138 70 L126 84 L118 64 L106 82 L96 62 L86 80 L76 64 L66 84 L60 70 L${50-jw} 86 Z" ${F} ${S}/>${strands(['M70 40 Q90 30 112 36','M118 34 Q138 38 148 56','M80 56 Q100 44 124 50'])}`],
  ['',`<path d="M${43-jw} 86 C${40-jw} 40 70 18 100 18 C132 18 ${160+jw} 40 ${157+jw} 86 C${150+jw} 62 132 50 100 48 C70 48 ${50-jw} 62 ${43-jw} 86Z" ${F} ${S}/><path d="M70 30 Q100 22 132 30 M64 40 Q100 30 140 40" stroke="${hcL}" stroke-width="2.5" fill="none" opacity=".8"/>`],
  ['',`<path d="${head}" fill="${hc}" opacity=".35" clip-path="url(#${uid}top)"/><path d="M86 58 L84 34 L80 14 L90 26 L92 6 L100 22 L106 2 L110 24 L118 8 L116 30 L122 20 L116 58 Z" ${F} ${S}/>${strands(['M96 54 L98 22','M106 54 L108 26'])}`],
  [`<circle cx="100" cy="16" r="15" fill="${hc}" ${S}/>`,`<path d="${cap(56)}" ${F} ${S}/><path d="M100 22 L100 52 M80 26 Q88 40 86 56 M120 26 Q112 40 114 56" stroke="${hcD}" stroke-width="1.6" fill="none"/><rect x="92" y="24" width="16" height="6" rx="3" fill="${hcD}"/>`],
  [`<g fill="${hc}" stroke="${OL}" stroke-width="2.5"><ellipse cx="100" cy="66" rx="76" ry="56"/>${bumps(100,70,74,56,11,15)}</g>`,`<path d="${cap(62)}" ${F}/><g fill="${hcD}" opacity=".45">${bumps(100,62,56,40,5,13)}</g>`],
  [`<path d="M${36-jw} 70 C${26-jw} 120 ${30-jw} 178 ${44-jw} 196 L70 194 C60 170 56 140 58 100 Z M${164+jw} 70 C${174+jw} 120 ${170+jw} 178 ${156+jw} 196 L130 194 C140 170 144 140 142 100 Z" ${F} ${S}/>`,`<path d="M${40-jw} 110 C${30-jw} 46 66 16 100 18 C134 16 ${170+jw} 46 ${160+jw} 110 C${152+jw} 80 140 62 112 56 C104 66 96 66 88 56 C60 62 ${48-jw} 80 ${40-jw} 110Z" ${F} ${S}/>${strands(['M100 22 Q100 40 96 58','M60 70 Q48 100 52 140','M140 70 Q152 100 148 140','M78 30 Q66 46 62 70','M122 30 Q134 46 138 70'])}`],
  ['',`<path d="${cap(52)}" fill="${hc}" opacity=".6" ${S}/><g fill="${hcD}" opacity=".35">${[...Array(18)].map((_,k)=>`<circle cx="${62+(k%6)*15}" cy="${30+Math.floor(k/6)*10}" r="1.3"/>`).join('')}</g>`],
  [`<path d="M${44-jw} 100 C${40-jw} 140 ${50-jw} 176 70 186 L130 186 C${150+jw} 176 ${160+jw} 140 ${156+jw} 100 Z" ${F} ${S}/>`,`<path d="M${42-jw} 100 C${34-jw} 42 70 18 104 20 C140 20 ${168+jw} 44 ${158+jw} 100 L152 78 L140 64 L128 72 L118 58 L104 70 L92 58 L80 72 L68 62 L58 78 Z" ${F} ${S}/>${strands(['M72 36 Q100 26 130 34','M66 48 Q100 36 140 48'])}`],
  [`<g fill="${hc}" stroke="${OL}" stroke-width="2">${[...Array(14)].map((_,k)=>{const x=40+k*9.4;const len=110+(k%3)*18;return `<rect x="${x.toFixed(1)}" y="40" width="9" height="${len}" rx="4.5"/>`}).join('')}</g>`,`<path d="${cap(54)}" ${F} ${S}/><g stroke="${hcL}" stroke-width="2" opacity=".6">${[...Array(8)].map((_,k)=>`<path d="M${58+k*12} 30 L${56+k*12} 56"/>`).join('')}</g><g fill="${hc}" stroke="${OL}" stroke-width="2"><rect x="${33-jw}" y="62" width="9" height="56" rx="4.5"/><rect x="${158+jw}" y="62" width="9" height="56" rx="4.5"/></g>`],
  ['',`<path d="${cap(56)}" ${F} ${S}/><path d="M76 28 Q74 44 78 56" stroke="${hcL}" stroke-width="2.4" fill="none"/><path d="M80 30 Q110 22 150 46" stroke="${hcD}" stroke-width="1.6" fill="none"/>`],
  [`<path d="M${40-jw} 80 C${34-jw} 110 ${36-jw} 140 ${48-jw} 150 L58 120 Z M${160+jw} 80 C${166+jw} 110 ${164+jw} 140 ${152+jw} 150 L142 120 Z" ${F} ${S}/>`,`<path d="M${38-jw} 110 C${28-jw} 44 66 14 102 16 C140 14 ${172+jw} 44 ${162+jw} 110 L154 92 L148 100 L142 78 L134 88 L126 70 L116 84 L108 66 L98 82 L88 66 L80 82 L70 70 L64 88 L56 80 L50 98 Z" ${F} ${S}/>${strands(['M62 46 Q78 32 96 30','M104 28 Q130 30 146 48','M70 60 Q96 46 128 52'])}`],
  [`<g fill="${hc}" stroke="${OL}" stroke-width="2">${[0,1].map(s=>{const x=s?150:42;return [...Array(4)].map((_,k)=>`<ellipse cx="${x+(s?k*.6:-k*.6)}" cy="${120+k*14}" rx="5.5" ry="8"/>`).join('')}).join('')}</g>`,`<path d="${cap(58)}" ${F} ${S}/><g stroke="${hcL}" stroke-width="2.2" fill="none" opacity=".7">${[...Array(7)].map((_,k)=>`<path d="M${60+k*13} 56 Q${62+k*13} 38 ${70+k*10} 24"/>`).join('')}</g>`],
  ['',`<path d="M${43-jw} 90 C${40-jw} 50 60 36 66 36 L62 14 L78 30 L82 6 L94 26 L102 2 L110 24 L122 6 L126 28 L140 12 L138 36 C${152+jw} 44 ${160+jw} 60 ${157+jw} 90 C${150+jw} 66 132 58 100 58 C70 58 ${50-jw} 66 ${43-jw} 90Z" ${F} ${S}/>${strands(['M84 50 L86 24','M104 50 L104 18','M120 50 L124 24'])}`],
  ['',`<path d="${cap(64)}" ${F} ${S}/><g fill="${hc}" stroke="${OL}" stroke-width="2">${bumps(100,64,56,42,8,13)}</g><g fill="none" stroke="${hcD}" stroke-width="1.6">${[...Array(9)].map((_,k)=>`<path d="M${62+k*9.5} ${40+(k%2)*6} q4 -6 8 0"/>`).join('')}</g>`],
  ['',`<path d="${cap(54)}" ${F} ${S}/><path d="M70 52 L74 60 L82 52 L88 60 L94 52 L100 58 L106 52 L112 60 L118 52 L124 58 L130 52" fill="${hc}" stroke="${OL}" stroke-width="1.6"/>`],
  [`<path d="M${36-jw} 72 C${26-jw} 120 ${28-jw} 176 ${42-jw} 198 L72 196 C62 170 58 140 60 100 Z M${164+jw} 72 C${174+jw} 120 ${172+jw} 176 ${158+jw} 198 L128 196 C138 170 142 140 140 100 Z" ${F} ${S}/>`,`<path d="${cap(60)}" ${F} ${S}/><path d="M${44-jw} 64 C70 54 130 54 ${156+jw} 64 L${157+jw} 78 C130 68 70 68 ${43-jw} 78 Z" fill="#262626" ${S}/>`],
  ['',`<path d="${cap(56)}" ${F} ${S}/><g fill="${hcD}" opacity=".4">${[...Array(24)].map((_,k)=>`<path d="M${58+(k%8)*12} ${30+Math.floor(k/8)*9} l3 -4"/>`).join('')}</g><g stroke="${hcD}" stroke-width="1.4" opacity=".5">${[...Array(16)].map((_,k)=>`<path d="M${58+(k%8)*12} ${32+Math.floor(k/8)*11} l3 -5"/>`).join('')}</g>`]
 ][o.hair||0];
 const shirt=o.shirt||'#2f5fa8',trim=o.trim||'#ffffff';
 return `<svg class="face av" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="Avatar"><defs>
 <clipPath id="${uid}h"><path d="${head}"/></clipPath><clipPath id="${uid}jaw"><rect x="0" y="122" width="200" height="80"/></clipPath><clipPath id="${uid}top"><rect x="0" y="0" width="200" height="62"/></clipPath>
 <clipPath id="${uid}bg"><rect width="200" height="200" rx="24"/></clipPath></defs>
 <g clip-path="url(#${uid}bg)"><rect width="200" height="200" fill="${o.bg||'#e8edf3'}"/>
 ${H[0]}
 <path d="M76 150 L76 186 L124 186 L124 150 Z" fill="${sk}" stroke="${OL}" stroke-width="2.5"/><path d="M76 166 Q100 180 124 166 L124 156 Q100 170 76 156Z" fill="${skD}"/>
 <path d="M14 205 C18 186 44 178 76 176 Q100 196 124 176 C156 178 182 186 186 205 Z" fill="${shirt}" stroke="${OL}" stroke-width="2.5"/><path d="M76 176 Q100 198 124 176" stroke="${trim}" stroke-width="5" fill="none"/>
 ${ear(46-jw,1)}${ear(154+jw,-1)}
 <path d="${head}" fill="${sk}"/>
 <g clip-path="url(#${uid}h)"><ellipse cx="${36-jw}" cy="112" rx="26" ry="70" fill="${skD}" opacity=".55"/><ellipse cx="${164+jw}" cy="112" rx="26" ry="70" fill="${skD}" opacity=".55"/><ellipse cx="100" cy="182" rx="60" ry="22" fill="${skD}" opacity=".5"/><ellipse cx="96" cy="52" rx="34" ry="18" fill="${skL}" opacity=".55"/><ellipse cx="74" cy="128" rx="10" ry="6" fill="#e0806a" opacity="${o.blush?.18:0}"/><ellipse cx="126" cy="128" rx="10" ry="6" fill="#e0806a" opacity="${o.blush?.18:0}"/></g>
 <path d="${head}" fill="none" stroke="${OL}" stroke-width="2.8"/>
 ${eye(ex[0],-1)}${eye(ex[1],1)}${brow(ex[0],1)}${brow(ex[1],-1)}${nose}${mouth}${beard}${H[1]}
 ${o.age>=33?`<path d="M${100-mw-6} ${my-8} q-2 6 1 11 M${100+mw+6} ${my-8} q2 6 -1 11" stroke="${skD}" stroke-width="1.6" fill="none"/>`:''}
 </g><rect x="1" y="1" width="198" height="198" rx="24" fill="none" stroke="#c9d1dc" stroke-width="2"/></svg>`}
// Zufälliger, aber für jeden Spieler fester Avatar
function avRand(seed){let s=seed>>>0||1;return()=>{s=Math.imul(s^(s>>>15),2246822507)>>>0;s=(s^(s>>>13))>>>0;s=Math.imul(s,3266489909)>>>0;s=(s^(s>>>16))>>>0;return(s%100000)/100000}}
function avatarOpts(seed,grp,age){const r=avRand(seed);const pick=a=>a[Math.floor(r()*a.length)];grp=grp||pick(Object.keys(AV_SKIN_GRP));
 const skin=AV_SKIN[pick(AV_SKIN_GRP[grp])];const darkG=grp==='dark'||grp==='brown';
 const hcs=darkG?['black','black','black','dbrown','dbrown']:grp==='light'||grp==='rosy'?['dbrown','brown','lbrown','dblond','blond','blond','plat','red','auburn','black']:['black','black','dbrown','dbrown','brown','lbrown','dblond'];
 let hk=pick(hcs);if(age>=34&&r()<.45)hk=r()<.6?'grey':'white';
 const hairs=darkG?[0,3,3,8,8,10,12,12,15,15,17,18,1,16,4]:[0,1,1,2,2,4,5,6,7,9,10,11,13,13,14,16,17,18,19,20,3];
 let hair=pick(hairs);if(hair===20&&hk!=='grey'&&hk!=='white')hk='grey';if(hair===6)hk=r()<.5?'red':hk;if(hair===9||hair===14)hk=r()<.6&&!darkG?'blond':hk;
 const beard=r()<.45?0:pick([1,1,1,2,2,3,4,5]);
 return{id:seed,skin,hc:AV_HAIR[hk],hair,eye:Math.floor(r()*15),nose:Math.floor(r()*15),beard:age<20&&beard>1?1:beard,mouth:Math.floor(r()*4),jaw:Math.round((r()-.5)*8),iris:darkG?Math.floor(r()*2):Math.floor(r()*6),age:age||25,blush:grp==='rosy'||grp==='light'?1:0,mw:Math.round((r()-.5)*4)}}
