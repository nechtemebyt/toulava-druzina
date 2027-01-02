/* Obsah hry: kraje, předměty, příběh, ceny. Jediná měna je zlato a čísla zůstávají malá. */
const ZONES=[
 {n:'Louka',v:'na Louce',ang:null,shrine:[34,-36],dun:[-46,24],mons:['slizoun','houbak'],hor:'#ffd6c4',top:'#58b4d0',cl:'#fff0dc',wx:0,wc:'#ff8f8a',alb:['#b9d45c','#f0dc6a','#8fc468','#f7b8c8'],gr:1},
 {n:'Hvozd',v:'ve Hvozdu',ang:0,mons:['parezak','jezour'],hor:'#d4f0c8',top:'#3f9aa8',cl:'#e4eed8',wx:0,wc:'#ffc93c',alb:['#3fa588','#7cc98a','#2f8f94','#b79af0'],gr:.95},
 {n:'Bažina',v:'v Bažině',ang:72,mons:['zabak','bludicka'],hor:'#e6dca0',top:'#8f7fc4',cl:'#ddd7ba',wx:1,wc:'#dff3ff',alb:['#8fa04e','#c4c45a','#6f8a5a','#a48fd6'],gr:.8},
 {n:'Poušť',v:'v Poušti',ang:144,mons:['kaktusak','skarab'],hor:'#ffd49a',top:'#4ab8c4',cl:'#ffe8cd',wx:0,wc:'#ffe3b0',alb:['#ffbd7a','#ffd88f','#f59a72','#8fd8cf'],gr:.05},
 {n:'Ledová pláň',v:'na Ledové pláni',ang:288,mons:['mrazoun','rampouch'],hor:'#ffd8ec',top:'#7aa4f0',cl:'#ffffff',wx:2,wc:'#ffffff',alb:['#dfe6ff','#ffffff','#bcd0fa','#ffcfe6'],gr:0},
 {n:'Sopka',v:'u Sopky',ang:216,mons:['lavoun','plaminek'],hor:'#ffb07c',top:'#a04a9a',cl:'#efbfa6',wx:3,wc:'#ff8a3c',alb:['#8a3f6e','#a84f78','#653a78','#e87a5a'],gr:.03},
 {n:'Nebeské ostrovy',v:'na Nebeských ostrovech',ang:null,mons:['mrakoun','maska'],hor:'#f9c8d0',top:'#6f76ca',cl:'#fff0e4',wx:0,wc:'#ffffff',alb:['#f1ddb0','#f8e8c2','#dcc498','#ffd0e4'],gr:.4}];
const DIRS=['za plotem vesnice','na východě','na jihu','na jihozápadě','na severu','na severozápadě','nad ostrovem'],NZ=7;
for(const z of ZONES)if(z.ang!==null){const a=z.ang*Math.PI/180;z.shrine=[Math.cos(a)*138,Math.sin(a)*138];z.dun=[Math.cos(a+.24)*112,Math.sin(a+.24)*112];z.herm=[Math.cos(a-.08)*86,Math.sin(a-.08)*86]}
[[12,-50],[162,6],[40,155],[-112,106],[40,-156],[-126,-60],[3000,-128]].forEach((p,i)=>ZONES[i].set=p);ZONES[6].shrine=[3000,-62];ZONES[6].dun=[3000,-140];ZONES[6].herm=[3005,6];
/* kdo jsou zdejší příšery a proč tu jsou */
const LORE=[
 ['Slizouni bývali ranní rosa a houbáci prostě houby. Král z nich vypil barvu a oni zalezli do sklepení. Nahoře je teď jen ticho.'],
 ['Pařezáci bývali stromy. Tady po nich zbyly díry v zemi a dole ve sklepení slyším šoupat kořeny.','Ježouři se rozběhnou rovně. Uhni do strany, ne dozadu.'],
 ['Žabáci tu zpívali každý večer. Teď je slyšet jen zespoda a zpěv to není.','Bludičky míří tam, kde stojíš. Tak nestůj.'],
 ['Kaktusáci střílejí trny, protože zapomněli kvést.','Skarabové drželi slunce na nebi. Teď valí jen sebe.'],
 ['Mrazouni patří sem, do sněhu. Děti je stavěly, než zešedly. Čekají, až se vrátí.','Nemluv jim o jaru.'],
 ['Lávouni jsou kameny, které se rozbrečely. Láva jsou slzy.','Plamínky po sobě nechávají oheň. Nešlapej do něj.'],
 ['Masky tu nosili herci, když Malířka ještě chodila na představení.','Za nimi je palác. Není dokreslený. On taky ne.']];
/* společníci: zachráníš je ve sklepení, nebo najmeš v hospodě */
const HEROES=[null,
 {n:'Bára',d:'Střílí šípy, které prolétnou skrz',z:0,col:'#8ed46f',fx:{pierce:2}},{n:'Brumla',d:'Drtí kladivem všechno kolem',cost:120,col:'#ffb066',melee:1.9},{n:'Alma',d:'Její led zpomaluje',z:4,col:'#9fe4ff',fx:{slow:1}},{n:'Kovanec',d:'Pomalé, ale strašné pěsti',z:3,col:'#ffc93c',melee:2.4},{n:'Stín',d:'Bodá rychle dvěma dýkami',z:2,col:'#c58bff',melee:1.1,quick:1},{n:'Hvozdík',d:'Občas ti vrátí půlku srdce',z:1,col:'#c9f27a',fx:{slow:1},heal:1},{n:'Jiskra',d:'Pálí nepřátele i podlahu',z:5,col:'#ff7a4a',fx:{burn:1}},{n:'Luna',d:'Její hvězdy si cíl najdou samy',cost:320,col:'#fff2b8',fx:{home:1}},{n:'Nedokreslený',d:'Umí držet kopí a má co splácet',z:6,col:'#ffffff',fx:{pierce:3}}];
const CAGE=[1,6,5,4,3,7,9];
/* služby ve vesnici; from = po kolika obnovených krajích se otevřou */
const PRICE=[20,45,80,130,200];
const BUILD=[
 {id:'forge',n:'Kovárna',who:'Kovář Ctibor',from:0,q:'Dej sem ten štětec. Přikovu mu trochu vzteku.',d:'Síla napořád',f:l=>num(l*2)},
 {id:'inn',n:'Hospoda',who:'Hospoda U Poslední kapky',from:1,q:'Kdo s tebou půjde dolů?'},
 {id:'mine',n:'Důl',who:'Starý důl',from:2,q:'Dole někdo kope. Radši se neptej kdo.',d:'Kapacita dolu',f:l=>`${l*25} zlatých`},
 {id:'herb',n:'Bylinkárna',who:'Bylinkářka Zdislava',from:0,q:'Druhé srdce ti nepřišiju. Ale můžu to první nafouknout.',d:'Počet srdcí',/* kolik jich opravdu máš, i s obtížností, nářadím a věcmi */f:l=>num(clamp(me.mx/2+l-S.up[3],1,12),0)},
 {id:'hatch',n:'Ohrada',who:'Chovatel Matouš',from:0},
 {id:'tower',n:'Hvězdárna',who:'Hvězdárna',from:3,q:'Hvězdy ti před cestou něco půjčí.',d:'Věc na cestu: na výběr z',f:l=>l?`${l+1} věcí`:'ničeho'}];

/* ---------- předměty ---------- */
const TINT='#ff5d4d';
/* a(s) mění statistiky výpravy; look = co se objeví na hlavě */
const ITEMS=[
 {id:'slza',n:'Slaná slza',q:'Něčí byla.',e:'',s:{sila:3.5},r:0,a:s=>{},p:'<path d="M12 2c5 8 7 10 7 13a7 7 0 0 1-14 0c0-3 2-5 7-13z" fill="#69b4e4"/>'},
 {id:'zuby',n:'Mléčné zuby',q:'Pořád koušou.',e:'',s:{strelba:3},r:0,a:s=>{},p:'<path d="M5 5c4-3 10-3 14 0 1 6-1 15-4 15s-1-6-3-6-1 6-3 6S4 11 5 5z" fill="#fff"/>'},
 {id:'boty',n:'Cizí boty',q:'Ještě teplé.',e:'',s:{beh:1.6},r:0,a:s=>{},p:'<path d="M6 3h7v10c5 1 8 3 8 7H4z" fill="#8a5a4a"/>'},
 {id:'dalekohled',n:'Skleněné oko',q:'Vidí dál než ty.',e:'',s:{dostrel:3,sila:1.5},r:0,a:s=>{},look:'eye',p:'<circle cx="12" cy="12" r="9" fill="#fff"/><circle cx="12" cy="12" r="4" fill="#1f9e96"/><circle cx="12" cy="12" r="1.500"/>'},
 {id:'dvojce',n:'Dvojče',q:'Má tvůj hlas.',e:'Střílíš dvě kapky naráz',s:{strelba:-1.4},r:3,a:s=>{s.multi+=1},look:'twin',p:'<circle cx="8" cy="12" r="6" fill="#f0bd95"/><circle cx="16" cy="12" r="6" fill="#f0bd95"/><path d="M7 11v2M17 11v2"/>'},
 {id:'jehla',n:'Krejčovská jehla',q:'Projde vším. I tebou.',e:'Kapky prolétnou nepřítelem',s:{sila:1},r:1,a:s=>{s.pierce+=1},p:'<path d="M3 21L19 5M17 3l4 4-3 1-2-2z" fill="#cfd3de"/>'},
 {id:'micek',n:'Hopík',q:'Vrací se. Vždycky.',e:'Kapky se odrážejí od zdí',s:{dostrel:1},r:1,a:s=>{s.bounce+=2},p:'<circle cx="12" cy="13" r="8" fill="#ff5d4d"/><path d="M5 10c4 3 10 3 14 0"/>'},
 {id:'magnet',n:'Magnet na smutek',q:'Přitahuje, co bolí.',e:'Kapky zatáčejí k nepřátelům',s:{dostrel:1.5},r:2,a:s=>{s.home=1},look:'magnet',p:'<path d="M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0z" fill="#d93f5c"/>'},
 {id:'pavouk',n:'Pavouk v krabičce',q:'Krabička je prázdná.',e:'Zásah zpomalí nepřítele',s:{beh:.5},r:1,a:s=>{s.slow=1},look:'spider',p:'<circle cx="12" cy="13" r="4" fill="#3a2a4e"/><path d="M8 11L3 8M8 14l-5 2M16 11l5-3M16 14l5 2M9 10L6 4M15 10l3-6"/>'},
 {id:'houba',n:'Houba z pod postele',q:'Rostla tam dlouho.',e:'Zásah nepřítele otráví',s:{stesti:.5},r:1,a:s=>{s.poison+=1},look:'shroom',p:'<path d="M3 12c0-11 18-11 18 0zM9 12h6v8H9z" fill="#7fb04a"/>'},
 {id:'svicka',n:'Narozeninová svíčka',q:'Přej si něco.',e:'Kapky hoří a nechávají oheň',s:{sila:1},r:2,a:s=>{s.burn=1},look:'candle',p:'<path d="M9 10h6v11H9z" fill="#fff3dc"/><path d="M12 2c3 3 2 6 0 6s-3-3 0-6z" fill="#ff8a3c"/>'},
 {id:'kladivko',n:'Doktorské kladívko',q:'Reflexy v pořádku.',e:'',s:{sila:9,kapky:8,strelba:-3},r:2,a:s=>{},p:'<path d="M11 9L4 21M7 3l12 5-2 5L5 8z" fill="#8f8aa3"/>'},
 {id:'strep',n:'Střep zrcadla',q:'Sedm let. Začíná se dnes.',e:'Kapka se po zásahu roztříští',s:{strelba:.5},r:2,a:s=>{s.split=1},p:'<path d="M8 2l10 6-3 14-9-7z" fill="#bfe6ff"/><path d="M8 2l3 12 7-6"/>'},
 {id:'budik',n:'Rozbitý budík',q:'Pořád je za pět minut dvanáct.',e:'',s:{strelba:4.5,dostrel:-1.4},r:1,a:s=>{},p:'<circle cx="12" cy="13" r="8" fill="#ffc93c"/><path d="M12 8v5l3 2M5 4L3 7M19 4l2 3"/>'},
 {id:'srdce',n:'Hadrové srdce',q:'Zašité dvakrát.',e:'Hned tě vyléčí',s:{beh:.3},hp:2,r:0,a:s=>{},p:'<path d="M12 21C2 14 2 4 8 4c3 0 4 3 4 3s1-3 4-3c6 0 6 10-4 17z" fill="#ff5d4d"/><path d="M9 9l6 6M9 13l2-2M13 15l2-2"/>'},
 {id:'polevka',n:'Studená polévka',q:'Dojíš to.',e:'',s:{sila:1.2},hp:2,r:0,a:s=>{},p:'<path d="M3 11h18c0 6-4 9-9 9s-9-3-9-9z" fill="#c9774a"/><path d="M8 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4"/>'},
 {id:'ctyrlistek',n:'Pětilístek',q:'Někdo přidal lístek.',e:'',s:{stesti:3},r:1,a:s=>{},p:'<circle cx="8" cy="8" r="4" fill="#5fb56a"/><circle cx="16" cy="8" r="4" fill="#5fb56a"/><circle cx="7" cy="14" r="4" fill="#5fb56a"/><circle cx="17" cy="14" r="4" fill="#5fb56a"/><circle cx="12" cy="17" r="4" fill="#5fb56a"/>'},
 {id:'zubar',n:'Ostnatý límec',q:'Hodný kluk.',e:'Kdo se tě dotkne, dostane ránu',s:{sila:.8},r:1,a:s=>{s.thorn+=9},look:'collar',p:'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>'},
 {id:'krouzek',n:'Planeta na niti',q:'Jen jedna. Zatím.',e:'Obíhá tě koule, která chrání',s:{kapky:1},r:2,a:s=>{s.orbit+=1},p:'<circle cx="12" cy="12" r="6" fill="#a146d6"/><ellipse cx="12" cy="12" rx="11" ry="3.500"/>'},
 {id:'zadnidvirka',n:'Oči vzadu',q:'Máma je měla taky.',e:'Střílíš i dozadu',s:{strelba:.5},r:2,a:s=>{s.back=1},look:'back',p:'<path d="M1 12c6-8 16-8 22 0-6 8-16 8-22 0z" fill="#fff"/><circle cx="12" cy="12" r="4" fill="#ff5d4d"/>'},
 {id:'rohy',n:'Papírové rohy',q:'Z divadla. Asi.',e:'',s:{sila:7},r:3,a:s=>{},look:'horns',p:'<path d="M9 20C2 16 2 8 5 3c0 6 4 7 6 9zM15 20c7-4 7-12 4-17 0 6-4 7-6 9z" fill="#d93f5c"/>'},
 {id:'svatozar',n:'Drátěná svatozář',q:'Trochu tlačí.',e:'',s:{sila:2,strelba:1.5,beh:.7,dostrel:1.4},hp:2,r:4,a:s=>{},look:'halo',p:'<ellipse cx="12" cy="7" rx="9" ry="3.500"/><circle cx="12" cy="16" r="5" fill="#f0bd95"/>'},
 {id:'zaludek',n:'Druhý žaludek',q:'Na smutek.',e:'Srdce ze země léčí dvojnásob',s:{stesti:.5},r:1,a:s=>{s.feast=1},p:'<path d="M8 2v6c-5 2-6 13 3 13 7 0 9-5 9-9 0-5-6-6-8-3V2z" fill="#ff8fb0"/>'},
 {id:'pocitadlo',n:'Lakomcův prst',q:'Pořád ukazuje na tebe.',e:'Čím víc máš zlata, tím větší síla',s:{stesti:1},r:2,a:s=>{s.greed=1},p:'<path d="M9 21V6a2.500 2.500 0 0 1 5 0v15z" fill="#f0bd95"/><path d="M8 14h7" stroke="#ffc93c" stroke-width="3"/>'},
 {id:'zlost',n:'Zatnutá pěst',q:'Přestane to, až to přestane.',e:'S jedním srdcem jsi dvakrát silnější',s:{sila:1},r:2,a:s=>{s.rage=1},p:'<path d="M5 10h14v7c0 3-3 5-7 5s-7-2-7-5zM5 10V6h3v4M9 10V4h3v6M13 10V5h3v5" fill="#f0bd95"/>'},
 {id:'bublina',n:'Bublifuk',q:'Nevdechuj.',e:'Pomalé kapky, které prolétnou',s:{sila:2.5,kapky:11},r:3,a:s=>{s.ss*=.55;s.pierce+=1},p:'<circle cx="9" cy="8" r="5" fill="#bfe6ff"/><path d="M13 12l7 9"/><circle cx="18" cy="6" r="2" fill="#bfe6ff"/>'},
 {id:'liska',n:'Liška v kapse',q:'Spí. Snad.',e:'Nosí ti zlato a srdce',s:{stesti:1},fam:'liska',r:1,a:s=>{s.magnet=1},p:'<path d="M3 4l6 4h6l6-4-2 11-7 6-7-6z" fill="#f08a3c"/><path d="M9 13v1M15 13v1"/>'},
 {id:'duch',n:'Bílek',q:'Kdysi něčí.',e:'Duch, který střílí s tebou',s:{strelba:.5},fam:'duch',r:2,a:s=>{},p:'<path d="M5 21V10a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2z" fill="#fff"/><path d="M10 10v2M14 10v2"/>'},
 {id:'kocka',n:'Kočka Kaňka',q:'Osm životů má za sebou.',e:'Pere se s každým, kdo se přiblíží',s:{beh:.5},fam:'kocka',r:2,a:s=>{},p:'<path d="M4 3l5 4h6l5-4v11c0 9-16 9-16 0z" fill="#3a2a4e"/><path d="M9 12v2M15 12v2" stroke="#ffe04d" stroke-width="2.500"/>'},
 {id:'dracek',n:'Papírový dráček',q:'Nepřibližuj k ohni. Pozdě.',e:'Plive na nepřátele oheň',s:{sila:.8},fam:'dracek',r:3,a:s=>{},p:'<path d="M4 18c0-10 6-14 14-14l-2 5 5 3-7 2c0 5-5 6-10 4z" fill="#1f9e96"/>'},
 {id:'knoflik',n:'Bratrův knoflík',q:'Bratr o něm neví.',e:'',s:{sila:1.6,beh:.6},r:0,a:s=>{},p:'<circle cx="12" cy="12" r="9" fill="#5aaef5"/><circle cx="9" cy="10" r="1.3" fill="#241b33"/><circle cx="15" cy="10" r="1.3" fill="#241b33"/><circle cx="9" cy="15" r="1.3" fill="#241b33"/><circle cx="15" cy="15" r="1.3" fill="#241b33"/>'},
 {id:'tkanicka',n:'Tkanička',q:'Rozvázala se sama.',e:'',s:{strelba:1.6,beh:.6},r:0,a:s=>{},p:'<path d="M12 12C2 2 2 14 12 12c10-10 10 2 0 0l-5 9M12 12l5 9" stroke="#ff5d4d" stroke-width="3"/>'},
 {id:'kaminek',n:'Kamínek z boty',q:'Tlačil tě celou cestu.',e:'',s:{dostrel:2,kapky:1.6},r:0,a:s=>{},p:'<path d="M4 16l3-8 7-3 6 5-1 8-8 3z" fill="#b9b4c9"/><path d="M8 11l5-2"/>'},
 {id:'sipek',n:'Šípková růže',q:'Voní, až když píchne.',e:'Zásah nepřítele zpomalí a otráví',s:{sila:3},r:3,a:s=>{s.slow=1;s.poison+=1},p:'<path d="M12 13v9M12 18l-5-2M12 20l5-3" stroke="#4f9e5a" stroke-width="2.500"/><path d="M12 14c-7 0-8-6-5-10 2 2 3 2 5-2 2 4 3 4 5 2 3 4 2 10-5 10z" fill="#ff4f7d"/>'},
 {id:'zrcatko',n:'Kouzelné zrcátko',q:'Nejhezčí jsi ty. Říká to každému.',e:'Kapky se odrážejí a prolétnou nepřítelem',s:{dostrel:2,sila:1.5},r:3,a:s=>{s.bounce+=2;s.pierce+=1},p:'<path d="M10 15h4v7h-4z" fill="#ffc93c"/><ellipse cx="12" cy="9" rx="7.500" ry="8" fill="#bfe6ff"/><path d="M9 6l-2 4M13 5l-4 8" stroke="#fff"/>'},
 {id:'paleta',n:'Malířčina paleta',q:'Barvy na ní ještě neuschly.',e:'Střílíš tři kapky naráz',s:{sila:1},r:4,a:s=>{s.multi+=2},p:'<path d="M12 3c-6 0-10 4-10 9s4 9 9 9c3 0 2-3 3-4 1-2 8 0 8-6 0-5-4-8-10-8z" fill="#e2b98a"/><circle cx="7" cy="10" r="1.800" fill="#ff5d4d"/><circle cx="12" cy="7" r="1.800" fill="#ffd23f"/><circle cx="17" cy="10" r="1.800" fill="#5aaef5"/><circle cx="7" cy="15" r="1.800" fill="#7fd45a"/>'},
 {id:'slunce',n:'Kapesní slunce',q:'Nedívej se dovnitř.',e:'Kapky hoří a po zásahu se roztříští',s:{sila:4,kapky:2},r:4,a:s=>{s.burn=1;s.split=1},p:'<path d="M12 1l2 5 5-2-2 5 5 3-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-3-2-5 5 2z" fill="#ff9a2e"/><circle cx="12" cy="12" r="5" fill="#ffe04d"/>'},
 {id:'mesicek',n:'Ukradený měsíc',q:'V noci chybí jen trochu.',e:'Obíhají tě tři koule, které chrání',s:{strelba:2,stesti:1},r:4,a:s=>{s.orbit+=3},p:'<path d="M16 2a10 10 0 1 0 5 15A9 9 0 0 1 16 2z" fill="#dfeaff"/><circle cx="19" cy="6" r="1.500" fill="#ffc93c"/><circle cx="21" cy="12" r="1.200" fill="#ffc93c"/>'}];
/* Statistiky: všechno začíná na nule, 1 bod = o 10 % víc než základ */
const STAT={sila:{n:'Síla',c:'#ff6a60',p:'<path d="M22 2l-1 6-9 9-5-5 9-9zM4 11l9 9-2 2-9-9zM6 17l-4 4 1 1 5-3z" fill="#ff6a60"/>'},
 strelba:{n:'Střelba',c:'#5aaef5',p:'<path d="M8 3c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10zM18 9c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7z" fill="#5aaef5"/>'},
 beh:{n:'Běh',c:'#7fd45a',p:'<path d="M8 3h6v9c4 1 7 3 7 7H6zM1 8h4M1 13h3" fill="#7fd45a"/>'},
 dostrel:{n:'Dostřel',c:'#ffc93c',p:'<path d="M2 9h11V4l9 8-9 8v-5H2z" fill="#ffc93c"/>'},
 kapky:{n:'Velikost kapek',c:'#c98af8',p:'<circle cx="14" cy="13" r="8" fill="#c98af8"/><circle cx="4" cy="6" r="2.500" fill="#c98af8"/>'},
 stesti:{n:'Štěstí',c:'#35c4b5',p:'<circle cx="8" cy="8" r="4.500" fill="#35c4b5"/><circle cx="16" cy="8" r="4.500" fill="#35c4b5"/><circle cx="8" cy="15" r="4.500" fill="#35c4b5"/><circle cx="16" cy="15" r="4.500" fill="#35c4b5"/><path d="M12 12l3 10"/>'}};
const num=(v,sg=1)=>{v=Math.round(v*10)/10;return v===0?'0':(v<0?'−':sg?'+':'')+String(Math.abs(v)).replace('.',',')};
const chip=(k,v)=>`<span class="sc${v<0?' neg':''}"><svg class="i" viewBox="-1 -1 26 26">${sP(k)}</svg>${sN(k)} <b>${num(v)}</b></span>`;
/* staty se jmenují podle toho, co máš v ruce: štětec, váleček, pero */
let SL=0;/* než se hra načte, platí základní názvy */const SW=[{},{strelba:{n:'Rychlost máchnutí',p:'<path d="M3 20C3 10 10 3 21 3l-3 5c-7 0-10 5-10 12z" fill="#5aaef5"/><path d="M13 20c0-3 1-5 4-6"/>'},dostrel:{n:'Dosah'},kapky:{n:'Šířka máchnutí',p:'<path d="M12 21L2 8a14 14 0 0 1 20 0z" fill="#c98af8"/>'}},{kapky:{n:'Velikost kouzel',p:'<circle cx="12" cy="12" r="10" fill="#c98af8"/><path d="M12 4l5 14-12-9h14L7 18z" fill="#fff"/>'}}];
function sN(k){return((SL?SW[S.wep|0]:{})[k]||{}).n||STAT[k].n}function sP(k){return((SL?SW[S.wep|0]:{})[k]||{}).p||STAT[k].p}
for(const i of ITEMS)i.d=`${i.e?`<span class="ef">${i.e}</span>`:''}<span class="scs">${Object.entries(i.s).map(([k,v])=>chip(k,v)).join('')}${i.hp?'<span class="sc">Srdce <b>+1</b></span>':''}</span>`;
/* vzácnost: čím vyšší stupeň, tím menší šance; štěstí a hlubší kraje ji zvedají */
const VZAC=[{n:'Běžné',c:'#e9e2d6',w:40,pr:10},{n:'Neobvyklé',c:'#7fd45a',w:30,pr:14},{n:'Vzácné',c:'#5aaef5',w:19,pr:19},{n:'Epické',c:'#b97aff',w:8.5,pr:27},{n:'Legendární',c:'#ffb02e',w:2.5,pr:38}];
const rl=i=>`<span class="rr r${i.r}">${VZAC[i.r].n}</span>`;
/* los: nejdřív stupeň, pak věc; lo = nejnižší stupeň, co tu může být */
function losIt(l,rn,lo=0){const L=(st?Math.max(-1,st.luck):0)+(S.run?S.run.z*.22:0),w=VZAC.map((q,t)=>t>=lo&&l.some(i=>i.r===t)?q.w*Math.max(.3,1+L*.16*t):0);let s=w.reduce((a,b)=>a+b,0);if(!s)return lo?losIt(l,rn,lo-1):ITEMS[0];let q=rn()*s,t=w.findIndex(v=>v&&(q-=v)<=0);if(t<0)t=w.findIndex(v=>v);const c=l.filter(i=>i.r===t);return c[Math.floor(rn()*c.length)]||c[0]}
const volneIt=()=>ITEMS.filter(i=>!(S.run&&S.run.items.includes(i.id))&&!S.keep.includes(i.id));
const IT=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
/* věci na použití: nabíjejí se vyčištěnými místnostmi */
const ACTS=[
 {id:'kniha',n:'Kniha kaněk',q:'Přečti nahlas. Nebo radši ne.',d:'Zasáhne všechny v místnosti',ch:4,p:'<path d="M4 3h15v18H4z" fill="#d93f5c"/><path d="M8 3v18M12 8h4M12 12h4"/>'},
 {id:'pernik',n:'Perníkové srdce',q:'Něčí jméno je seškrábané.',d:'Vyléčí jedno srdce',ch:5,p:'<path d="M12 21C2 14 2 4 8 4c3 0 4 3 4 3s1-3 4-3c6 0 6 10-4 17z" fill="#c9774a"/><path d="M7 9c2 3 8 3 10 0" stroke="#fff"/>'},
 {id:'hodiny',n:'Přesýpací hodiny',q:'Je v nich popel.',d:'Na 6 sekund zpomalí nepřátele',ch:3,p:'<path d="M5 2h14v3l-5 7 5 7v3H5v-3l5-7-5-7z" fill="#bfe6ff"/>'},
 {id:'zvon',n:'Školní zvonek',q:'Všichni ztuhnou.',d:'Odhodí nepřátele a smaže střely',ch:2,p:'<path d="M5 17c2-2 1-12 7-12s5 10 7 12z" fill="#ffc93c"/><circle cx="12" cy="20" r="2" fill="#ffc93c"/>'},
 {id:'prasatko',n:'Rozbité prasátko',q:'Chrochtá, když krvácí.',d:'Vymění půlku srdce za 6 zlatých',ch:1,p:'<ellipse cx="12" cy="13" rx="9" ry="7" fill="#ff8fb0"/><path d="M9 8h5M20 11l2-2M7 19v2M16 19v2"/>'}];
const AT=Object.fromEntries(ACTS.map(i=>[i.id,i]));

/* ---------- stav a uložení ---------- */
/* {on|ona}: text podle zvoleného oslovení */
const g_=s=>String(s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>S.look.sex?b:a);
const LOOK0={sex:window.__ona?1:0,skin:1,hair:window.__ona?9:0,hc:0,beard:0,coat:0,scarf:1,name:'Kresa',face:window.__ona?2:0,fit:window.__ona?1:0,hat:0,legs:0,boots:0,w0c:0,w0h:0,w1c:0,w1h:0,w2c:0,w2h:0},UPS=['forge','inn','mine','herb','hatch','tower'];
const fresh=()=>({v:3,look:{...LOOK0},born:0,gold:0,reg:0,step:0,up:[0,0,0,0,0,0],keep:[],hero:0,heroes:[],mount:0,wep:0,m:{a:{},jar:0,tot:0,best:0,gn:0,gb:0,gv:1},q:{},dek:[],unl:[],k:{},tru:0,pet:'',mineT:0,x:0,z:8,tod:.38,play:0,kills:0,deaths:0,end:0,won:[],pg:[],run:null,t:Date.now()});
function clean(o){if(!o||typeof o!=='object')return null;const f=fresh(),n=(v,d,a=0,b=1e6)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,i=(...a)=>Math.floor(n(...a));
 const L=o.look||{};for(const k in LOOK0)f.look[k]=k==='name'?String(L.name||'Kresa').slice(0,14):i(L[k],o.look?(['face','fit'].includes(k)?0:LOOK0[k]):LOOK0[k],0,30);
 if(o.v===2){f.conv=1;return f}if(o.v!==3)return null;
 f.born=i(o.born,0,0,1);f.gold=i(o.gold,0,0,99999);f.reg=i(o.reg,0,0,7);f.step=i(o.step,0,0,2);f.up=f.up.map((_,k)=>i(o.up&&o.up[k],0,0,5));f.keep=(Array.isArray(o.keep)?o.keep:[]).filter(k=>IT[k]).slice(0,7);f.heroes=(Array.isArray(o.heroes)?o.heroes:[]).filter(h=>HEROES[h]).slice(0,9);f.hero=f.heroes.includes(o.hero)?o.hero:0;{const m=o.m||{};for(const d of MEDY){const v=i(m.a&&m.a[d.id],0,0,9999);if(v)f.m.a[d.id]=v}for(const k of ['jar','tot','best','gn'])f.m[k]=i(m[k],0,0,99999);f.m.gb=m.gv?n(m.gb,0,0,999):0;/* rekord z lehčí verze neplatí */for(const q of UKOLY){const v=i(o.q&&o.q[q.id],0,0,2);if(v)f.q[q.id]=v}f.dek=(Array.isArray(o.dek)?o.dek:[]).filter(k=>DEK.some(d=>d.id===k)||/^(rybnik|kapri|stanek|molo)[123]$/.test(k)).slice(0,40);f.unl=(Array.isArray(o.unl)?o.unl:[]).filter(k=>UNL[k]).slice(0,40);f.pet=o.pet==='cmelak'?'cmelak':''}f.tru=i(o.tru,0,0,9);for(let z=1;z<7;z++){const q=o.k&&o.k[z];if(q&&typeof q==='object'){const k=f.k[z]={i:i(q.i,0,0,3),s:i(q.s,0,0,2),b:n(q.b,0,0,9999),g:i(q.g,0,0,99),...(z===2?{p:i(q.p,0,0,99999),v:i(q.v,0,0,999),u:{prut:i(q.u&&q.u.prut,0,0,3),navn:i(q.u&&q.u.navn,0,0,3)}}:{})};for(const w of['c','d'])if(q[w]&&typeof q[w]==='object'){k[w]={};for(let j=0;j<24;j++){const v=i(q[w]['a'+j],0,0,9999);if(v)k[w]['a'+j]=v}}}}f.mount=i(o.mount,0,0,1);f.wep=i(o.wep,0,0,2);if(f.reg<[0,1,3][f.wep])f.wep=0;f.end=i(o.end,0,0,1);f.won=(Array.isArray(o.won)?o.won:[]).filter(k=>Number.isInteger(k)&&k>=0&&k<14).slice(0,14);f.pg=(Array.isArray(o.pg)?o.pg:[]).filter(k=>Number.isInteger(k)&&k>=0&&k<7).slice(0,7);f.kills=i(o.kills,0,0,1e9);f.deaths=i(o.deaths,0,0,1e9);f.mineT=n(o.mineT,0,0,1e9);f.play=n(o.play,0,0,1e9);f.tod=n(o.tod,.4,0,1);f.x=n(o.x,0,-9999,9999);f.z=n(o.z,8,-9999,9999);f.t=n(o.t,Date.now(),0,1e15);
 const r=o.run;if(r&&typeof r==='object'&&ZONES[r.z]&&r.z<=f.reg)f.run={v:r.v===2?2:1,md:MOOD[r.md]?r.md:'',z:i(r.z,0,0,6),fl:i(r.fl,0,0,1),seed:i(r.seed,1,1,4e9),items:(Array.isArray(r.items)?r.items:[]).filter(k=>IT[k]).slice(0,60),act:AT[r.act]?r.act:'',ch:i(r.ch,0,0,9),hp:n(r.hp,6,1,40),mx:i(r.mx,6,2,40),ink:i(r.ink,0,0,20),b:Object.fromEntries(Object.keys(STAT).map(k=>[k,n(r.b&&r.b[k],0,0,60)])),got:i(r.got,0),pay:i(r.pay,0,0,20),cl:(Array.isArray(r.cl)?r.cl:[]).map(String).slice(0,40),tk:(Array.isArray(r.tk)?r.tk:[]).map(String).slice(0,80)};return f}
let S=fresh();
const lit=i=>i<S.reg,open_=i=>i<=S.reg;

/* ---------- postavy a příběh ---------- */
const NPCS={
 bozena:{n:'Kronikářka Božena',x:-3.6,z:3.6,look:{skin:'#eab38f',hair:'#dcd8e8',hs:4,coat:'#7a4fa8',trim:'#ffc93c',scarf:'#1f9e96',robe:1}},
 ctibor:{n:'Kovář Ctibor',x:14,z:10,b:0,look:{skin:'#c98d6b',hair:'#3a2430',hs:5,beard:2,coat:'#c9774a',apron:'#5a4258',hat:'smith',hatC:'#ff5d4d',wide:1.25}},
 matous:{n:'Chovatel Matouš',x:-16.5,z:7,look:{skin:'#f3cdb0',hair:'#e0a13c',hs:2,coat:'#2f9e67',trim:'#6b3d35',scarf:'#ff5d4d',hat:'straw',hatC:'#f0cf7a'}},
 lidka:{n:'Lidka',x:4.5,z:-4,sc:.72,look:{skin:'#f3cdb0',hair:'#d9622b',hs:1,coat:'#ffc93c',trim:'#ff5d4d',scarf:'#2b7fd4'}},
 zdislava:{n:'Bylinkářka Zdislava',x:9,z:-14.500,b:3,look:{skin:'#a8705a',hair:'#1d1630',hs:3,coat:'#1f9e96',trim:'#ffc93c',scarf:'#8ed46f',hat:'kerchief',hatC:'#ff8fb0',robe:1}},
 medunka:{n:'Včelařka Medunka',x:0,z:0,look:{skin:'#eab38f',hair:'#c9853f',hs:8,face:3,coat:'#ffb52e',trim:'#6b3d35',scarf:'#fff3dc',hat:'vcelar',hatC:'#f6e6c0',apron:'#fff6e6',robe:1}},
 h1:{n:'Hajný Vendelín',z_:1,look:{skin:'#eab38f',hair:'#8a5a3a',beard:3,coat:'#2f7f5a',scarf:'#ffc93c',hat:'feather',hatC:'#6b3d35'}},
 h2:{n:'Vodník Kebule',z_:2,look:{skin:'#9fce8a',hair:'#3f8a5a',hs:3,beard:1,coat:'#3f7f5a',scarf:'#ff5d4d',hat:'straw',hatC:'#8a9a4a'}},
 h3:{n:'Karavanářka Šahrazád',z_:3,look:{skin:'#b57a55',hair:'#241b33',hs:9,coat:'#2b7fd4',trim:'#ffc93c',scarf:'#ff5d4d',hat:'turban',hatC:'#f6e8d2',robe:1}},
 h4:{n:'Polárník Bedřich',z_:4,look:{skin:'#f0bd95',hair:'#f4f0ff',beard:2,coat:'#d93f5c',scarf:'#fff',hat:'hood',hatC:'#c9774a',wide:1.2}},
 h5:{n:'Alchymistka Hedvika',z_:5,look:{skin:'#eab38f',hair:'#ff5d4d',hs:2,coat:'#4a3d78',trim:'#ffc93c',scarf:'#ff8a3c',apron:'#e9defc'}},
 h6:{n:'Hvězdář Kryštof',z_:6,look:{skin:'#8f5a48',hair:'#f4f0ff',hs:0,beard:2,coat:'#2b3f9a',scarf:'#ffc93c',hat:'witch',hatC:'#2b3f9a',robe:1}}};
for(const k in NPCS){const n=NPCS[k];if(n.z_){[n.x,n.z]=ZONES[n.z_].herm}}
{const [x,z]=ZONES[0].set,s=ZONES[0].shrine,a=Math.atan2(s[0]-x,s[1]-z),c=Math.cos(a),d=Math.sin(a),lx=-7.6,lz=3;Object.assign(NPCS.medunka,{x:x+lx*c+lz*d,z:z-lx*d+lz*c})}
const INTRO=['Malířka nakreslila ostrov, kde lvi mluví, ryby plavou vzduchem a moře chutná po citronech. Pak nakreslila ještě jednoho kluka navíc a na barvu pro něj zapomněla.','Bydlel pod podlahou světa a poslouchal, jak se nahoře smějí. Říkal si Bezbarvý.','Jednou v noci vylezl a začal kouzla pít. Barvu schoval do zahrad pod zemí a ke každé kapce posadil strážce.','Zbyla poslední barevná vesnice. V ní ty a štětec, co našli pod Malířčinou postelí.'];
const START=['Tak ses {probudil|probudila}. Dobře. Mám pro tebe jednu práci a nebude hezká.','Pod každým krajem je zakletá zahrada, říkáme jí sklepení. V ní sedí strážce a drží kapku barvy. Vezmi mu ji a dones ji k prameni.','Jakmile kraj dostane barvu, ožije a trny pustí cestu dál. Kraj po kraji, až k němu.','Začni na Louce. Vchod je hned za plotem. A když umřeš, tak se zase probudíš tady. Už se to stalo.'];
/* po obnovení kraje i */
const AFTER=[
 ['Louka má barvu! Slyšíš? Včely. Úplně jsem zapomněla, jak jsou otravné.','Bára z klece je v hospodě. Vezmi si ji s sebou, nebo ji tam nech, je dospělá.','U úlů na Louce sedí včelařka Medunka. Stav se u ní, až budeš mít chvíli.','Trny na východě povolily. Tam je Hvozd.'],
 ['Hvozd zase dýchá. V kronice jsem hledala Bezbarvého. Je tam jen bílé místo a na něm mokrý flek.','Matouš má pro tebe něco v ohradě. Pak na jih, do Bažiny.'],
 ['Kebule říká, že Bezbarvý chodil do Bažiny koukat na svůj odraz.','Nikdy tam žádný nebyl. Dál je Poušť, na jihozápadě.'],
 ['V poušti leží hlava Malířky. Kamenná. Aspoň doufám.','Dnes v noci stál u okna Lidky někdo bílý. Jen se díval na její žlutou sukni. Teď na sever, do sněhu.'],
 ['Sněhuláci se rozpustili. Bedřich brečel a říkal, že je to od větru.','Zbývá Sopka. Buď opatrný, tam dole se bude cítit jako doma.'],
 ['Celý ostrov má barvu. Zbývá on.','Sedí nahoře v paláci, který nikdo nedokreslil. Ve vesnici čeká balon.'],
 ['Tak je to celé. I s ním.','Nedokreslený sedí u ohně a drží kus tvé šály. Lidka mu půjčila žlutou pastelku.']];
const KING=['Vypil jsem je všechny. Žlutou, modrou, i kus tvé šály. Žádná ve mně nezůstala.','Barva se nedá vypít. Dá se jen dostat.','(Namočíš štětec do své šály. Je v ní poslední barva z celého ostrova.)','(Domaluješ mu pusu. Pak nos. Pak ruce, aby je měl komu podat.)','…Je teplá. Já mám nos!','Vystačilo to. Na oba. Ona se spletla, viď?','Tu kapku si vezmi, patří nahoru. Můžu jít s tebou?'];
const BARKS={bozena:['Píšu si to. I to, kolikrát jsi {umřel|umřela}.','Kronika má ještě spoustu prázdných stran. Tvoje jméno se vejde.'],matous:['Zvířata šeď cítí dřív než my. Proto jich je tu tak málo.','Jelena najdeš, kde ho necháš.'],lidka:['Nakreslila jsem ti obrázek. Jsi na něm {živý|živá}.','Ten bílý pán není zlý. Jenom mu nikdo nic nepůjčil.','Dole v zemi něco zpívá. Falešně.']};
const goalText=()=>S.run?(room&&room.t==='boss'&&room.clr?'Vezmi kapku a vylez ven':S.run.fl<floors(S.run.z)-1?'Najdi díru do dalšího patra':'Najdi strážce a poraz ho'):S.end&&S.reg>6?'Ostrov má všechny barvy':S.step===0?'Promluv si s kronikářkou Boženou':S.step===2?`Dones kapku barvy k prameni ${ZONES[S.reg].v}`:S.reg===6&&me.x<1500?'Vyleť balonem na Nebeské ostrovy':S.reg===6?'Vejdi do nedomalovaného paláce':`Vejdi do sklepení ${ZONES[S.reg].v}`;
const floors=z=>z===0||z===6?1:2;
