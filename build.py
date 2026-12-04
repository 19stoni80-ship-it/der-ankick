# Baut das Spiel als eine einzige HTML-Datei: src/shell.html + Daten + Engine + Oberfläche -> site/spiel.html
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
r=lambda f:open(f,encoding='utf-8').read()
s=r('shell.html')
s=s.replace('/*DATA*/',r('data.js')).replace('/*SQUADS*/','\n'.join(r(f) for f in ['squads.js','eu_data.js','nat_data.js','img.js','avatar.js','photo_av.js'])).replace('/*ENGINE*/',r('engine.js')).replace('/*UI*/',r('ui.js'))
import hashlib
bid=hashlib.sha1(s.encode('utf-8')).hexdigest()[:12]
s=s.replace('__BUILD__',bid)
open('../site/spiel.html','w',encoding='utf-8').write(s)
open('../site/_build.txt','w').write(bid);print(len(s),'Bytes -> site/spiel.html')
