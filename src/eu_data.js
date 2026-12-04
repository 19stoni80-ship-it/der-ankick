// ===== EUROPAPOKALE 2026/27 (Teilnehmer der Ligaphase, nach Lostöpfen) =====
// '*' = Gastverein aus einem Land ohne spielbare Liga (Name|Land|Stärke in GUESTS)
const EU_START={
 cl:['Paris Saint-Germain','FC Bayern München','Real Madrid','Liverpool FC','Inter Mailand','Manchester City','Arsenal FC','FC Barcelona','Atlético Madrid',
     'Borussia Dortmund','AS Rom','*Sporting CP','Aston Villa','*FC Porto','Manchester United','FC Brügge','Real Betis','PSV Eindhoven',
     'Feyenoord Rotterdam','OSC Lille','*FK Bodø/Glimt','SSC Neapel','RB Leipzig','Villarreal CF','*Fenerbahçe Istanbul','*Schachtar Donezk','*Galatasaray Istanbul',
     '*Slavia Prag','*Slovan Bratislava','VfB Stuttgart','*AEK Athen','LASK','Como 1907','RC Lens','*Viking FK','*Sabah FK'],
 el:['Bayer 04 Leverkusen','*Benfica Lissabon','Juventus Turin','AC Mailand','Olympique Lyon','AZ Alkmaar','*Olympiakos Piräus','Real Sociedad','Olympique Marseille',
     '*Ferencváros Budapest','*Viktoria Pilsen','Union Saint-Gilloise','*Dinamo Zagreb','FC Red Bull Salzburg','*Celtic Glasgow','*Sparta Prag','Stade Rennes','RSC Anderlecht',
     'SK Sturm Graz','*Lech Posen','Crystal Palace','AFC Bournemouth','Sunderland AFC','*NK Celje','*Jagiellonia Białystok','*Omonia Nikosia','Celta Vigo',
     'TSG Hoffenheim','*Beşiktaş Istanbul','*SCU Torreense','*Hapoel Be’er Sheva','NEC Nijmegen','*OFI Kreta','*Lillestrøm SK','*Levski Sofia','*Ararat-Armenia'],
 ecl:['Atalanta Bergamo','*SC Braga','Ajax Amsterdam','SC Freiburg','AS Monaco','*FC Kopenhagen',
     '*FC Midtjylland','*Roter Stern Belgrad','KAA Gent','*Panathinaikos Athen','*Pafos FC','Brighton & Hove Albion',
     'FC Lugano','Getafe CF','*KuPS Kuopio','FC Twente','*Lincoln Red Imps','*Borac Banja Luka',
     'Sint-Truidense VV','*SK Brann','*Heart of Midlothian','*FK Kairat','*Trabzonspor','*Universitatea Craiova',
     '*FK Riga','*Hajduk Split','*FK Jablonec','*FC Nordsjælland','*AGF Aarhus','*Inter Club d’Escaldes',
     'FC Thun','*CSKA Sofia','*Kauno Žalgiris','*Mjällby AIF','*Iberia 1999','*KF Egnatia']
};
const GUESTS='Sporting CP|POR|78;FC Porto|POR|77;FK Bodø/Glimt|NOR|71;Fenerbahçe Istanbul|TUR|75;Schachtar Donezk|UKR|72;Galatasaray Istanbul|TUR|76;Slavia Prag|CZE|70;Slovan Bratislava|SVK|64;AEK Athen|GRE|68;Viking FK|NOR|64;Sabah FK|AZE|60;'+
'Benfica Lissabon|POR|77;Olympiakos Piräus|GRE|72;Ferencváros Budapest|HUN|66;Viktoria Pilsen|CZE|66;Dinamo Zagreb|CRO|67;Celtic Glasgow|SCO|70;Sparta Prag|CZE|68;Lech Posen|POL|64;NK Celje|SVN|61;Jagiellonia Białystok|POL|62;Omonia Nikosia|CYP|61;Beşiktaş Istanbul|TUR|72;SCU Torreense|POR|60;Hapoel Be’er Sheva|ISR|62;OFI Kreta|GRE|60;Lillestrøm SK|NOR|60;Levski Sofia|BUL|60;Ararat-Armenia|ARM|57;'+
'SC Braga|POR|72;FC Kopenhagen|DEN|68;FC Midtjylland|DEN|68;Roter Stern Belgrad|SRB|68;Panathinaikos Athen|GRE|67;Pafos FC|CYP|62;KuPS Kuopio|FIN|57;Lincoln Red Imps|GIB|50;Borac Banja Luka|BIH|56;SK Brann|NOR|63;Heart of Midlothian|SCO|63;FK Kairat|KAZ|58;Trabzonspor|TUR|68;Universitatea Craiova|ROU|62;FK Riga|LVA|56;Hajduk Split|CRO|63;FK Jablonec|CZE|60;FC Nordsjælland|DEN|62;AGF Aarhus|DEN|63;Inter Club d’Escaldes|AND|45;CSKA Sofia|BUL|61;Kauno Žalgiris|LTU|55;Mjällby AIF|SWE|59;Iberia 1999|GEO|55;KF Egnatia|ALB|52;'+
'Glasgow Rangers|SCO|68;Malmö FF|SWE|64;Molde FK|NOR|62;Legia Warschau|POL|63;FCSB Bukarest|ROU|62;Maccabi Tel Aviv|ISR|63;Qarabağ FK|AZE|66;Ludogorez Rasgrad|BUL|63;Sheriff Tiraspol|MDA|57;Partizan Belgrad|SRB|62;Vitória Guimarães|POR|64;Başakşehir FK|TUR|64;Dynamo Kiew|UKR|66;Shamrock Rovers|IRL|58;PAOK Saloniki|GRE|68';
// Startplätze je Land (vereinfachte UEFA-Zugangsliste): CL/EL/ECL = Ligaphase, ...Q = Qualifikation, cup = Pokalsieger
const EU_ALLOC={
 ENG:['CL','CL','CL','CL','EL','cup:EL','ECLQ'],ESP:['CL','CL','CL','CL','EL','cup:EL','ECLQ'],ITA:['CL','CL','CL','CL','EL','cup:EL','ECLQ'],GER:['CL','CL','CL','CL','EL','cup:EL','ECLQ'],
 FRA:['CL','CL','CL','CLQ','EL','cup:ELQ','ECLQ'],NED:['CL','CL','CLQ','cup:EL','ELQ','ECLQ'],BEL:['CL','CLQ','cup:EL','ELQ','ECLQ'],
 AUT:['CLQ','CLQ','cup:ELQ','ECLQ','ECLQ'],SUI:['CLQ','cup:ELQ','ECLQ','ECLQ']
};
const EU_NAMES={cl:'Champions League',el:'Europa League',ecl:'Conference League'};
const EU_PRIZE={cl:{p:18.6e6,w:2.1e6,d:.7e6,st:[1e6,11e6,12.5e6,15e6,18.5e6],win:6.5e6},el:{p:4.3e6,w:.45e6,d:.15e6,st:[.3e6,1.75e6,2.5e6,2.8e6,6e6],win:4e6},ecl:{p:3.2e6,w:.4e6,d:.13e6,st:[.2e6,.8e6,1.3e6,2.5e6,3e6],win:2e6}};
