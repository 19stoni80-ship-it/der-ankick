// ===== NATIONALMANNSCHAFTEN =====  Kürzel|Name|Verband|Grundstärke (nur für fehlende Kaderplätze und Losung)
const NATIONS='ENG|England|UEFA|86;ESP|Spanien|UEFA|89;FRA|Frankreich|UEFA|87;POR|Portugal|UEFA|84;NED|Niederlande|UEFA|83;GER|Deutschland|UEFA|83;BEL|Belgien|UEFA|80;ITA|Italien|UEFA|81;CRO|Kroatien|UEFA|79;DEN|Dänemark|UEFA|77;'+
'SUI|Schweiz|UEFA|77;AUT|Österreich|UEFA|77;NOR|Norwegen|UEFA|77;TUR|Türkei|UEFA|76;SRB|Serbien|UEFA|74;POL|Polen|UEFA|74;UKR|Ukraine|UEFA|74;SWE|Schweden|UEFA|74;CZE|Tschechien|UEFA|73;HUN|Ungarn|UEFA|73;'+
'SCO|Schottland|UEFA|72;WAL|Wales|UEFA|70;GRE|Griechenland|UEFA|72;SVK|Slowakei|UEFA|71;SVN|Slowenien|UEFA|70;ROU|Rumänien|UEFA|70;IRL|Irland|UEFA|70;ALB|Albanien|UEFA|69;NIR|Nordirland|UEFA|66;BIH|Bosnien-Herzegowina|UEFA|67;'+
'GEO|Georgien|UEFA|69;ISL|Island|UEFA|66;FIN|Finnland|UEFA|66;MKD|Nordmazedonien|UEFA|64;MNE|Montenegro|UEFA|64;ISR|Israel|UEFA|66;KOS|Kosovo|UEFA|66;BUL|Bulgarien|UEFA|63;ARM|Armenien|UEFA|60;BLR|Belarus|UEFA|60;'+
'LUX|Luxemburg|UEFA|60;AZE|Aserbaidschan|UEFA|58;KAZ|Kasachstan|UEFA|59;EST|Estland|UEFA|56;CYP|Zypern|UEFA|57;LVA|Lettland|UEFA|54;FRO|Färöer|UEFA|55;LTU|Litauen|UEFA|54;MDA|Moldau|UEFA|52;MLT|Malta|UEFA|50;'+
'AND|Andorra|UEFA|45;GIB|Gibraltar|UEFA|44;LIE|Liechtenstein|UEFA|44;SMR|San Marino|UEFA|38;'+
'ARG|Argentinien|CONMEBOL|87;BRA|Brasilien|CONMEBOL|85;URU|Uruguay|CONMEBOL|80;COL|Kolumbien|CONMEBOL|80;ECU|Ecuador|CONMEBOL|77;PAR|Paraguay|CONMEBOL|74;CHI|Chile|CONMEBOL|71;PER|Peru|CONMEBOL|70;VEN|Venezuela|CONMEBOL|70;BOL|Bolivien|CONMEBOL|64;'+
'MAR|Marokko|CAF|81;SEN|Senegal|CAF|78;NGA|Nigeria|CAF|75;CIV|Elfenbeinküste|CAF|75;EGY|Ägypten|CAF|74;ALG|Algerien|CAF|74;CMR|Kamerun|CAF|73;TUN|Tunesien|CAF|72;MLI|Mali|CAF|72;GHA|Ghana|CAF|71;COD|DR Kongo|CAF|71;RSA|Südafrika|CAF|70;BFA|Burkina Faso|CAF|69;GUI|Guinea|CAF|67;CPV|Kap Verde|CAF|66;GAB|Gabun|CAF|66;ZAM|Sambia|CAF|64;ANG|Angola|CAF|64;'+
'JPN|Japan|AFC|79;KOR|Südkorea|AFC|76;IRN|Iran|AFC|75;AUS|Australien|AFC|73;UZB|Usbekistan|AFC|70;KSA|Saudi-Arabien|AFC|70;QAT|Katar|AFC|69;IRQ|Irak|AFC|68;JOR|Jordanien|AFC|67;UAE|Vereinigte Arabische Emirate|AFC|67;CHN|China|AFC|63;OMA|Oman|AFC|63;BHR|Bahrain|AFC|61;'+
'USA|USA|CONCACAF|77;MEX|Mexiko|CONCACAF|77;CAN|Kanada|CONCACAF|74;PAN|Panama|CONCACAF|70;CRC|Costa Rica|CONCACAF|68;JAM|Jamaika|CONCACAF|67;HON|Honduras|CONCACAF|65;HAI|Haiti|CONCACAF|64;CUW|Curaçao|CONCACAF|64;SLV|El Salvador|CONCACAF|62;GUA|Guatemala|CONCACAF|62;TRI|Trinidad und Tobago|CONCACAF|61;'+
'NZL|Neuseeland|OFC|66;NCL|Neukaledonien|OFC|52;SOL|Salomonen|OFC|48';
const NT_EXTRAPOOL={MKD:'SLAV',BLR:'SLAV',FRO:'SCAN',MLT:'ITA',SMR:'ITA',LIE:'GER',BOL:'ESP',IRN:'ARAB',IRQ:'ARAB',QAT:'ARAB',UAE:'ARAB',OMA:'ARAB',BHR:'ARAB',CHN:'ASIA',PRK:'ASIA',CRC:'ESP',SLV:'ESP',GUA:'ESP',TRI:'ENG',CUW:'NED',NCL:'FRA',SOL:'ENG',AZE:'TUR',CYP:'SLAV',GIB:'ENG',KAZ:'SLAV',LVA:'SLAV',AND:'ESP'};
// Gastgeber (automatisch qualifiziert); EM 2028: Gastgeber spielen Qualifikation, zwei Plätze reserviert
const EM_HOSTS={2028:['ENG','IRL','SCO','WAL'],2032:['ITA','TUR']};
const WM_HOSTS={2030:['ESP','POR','MAR','ARG','URU','PAR'],2034:['KSA']};
// Startplätze WM (48 Teams) je Verband, inklusive Gastgeber; ICP = interkontinentale Play-offs
const WM_SLOTS={UEFA:16,CONMEBOL:6,CAF:9,AFC:8,CONCACAF:6,OFC:1};
const WM_ICP={CONMEBOL:1,CAF:1,AFC:1,CONCACAF:2,OFC:1};
// Verbotene Paarungen in der Qualifikation (politische Gründe)
const NT_BAN=[['KOS','SRB'],['KOS','BIH'],['ARM','AZE'],['UKR','BLR'],['GIB','ESP']];
