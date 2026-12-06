/* Native Catch: game tables for groups (crew roles, passives, stats), raid sites, challenges, shop and egg-only bugs. */
(function(){"use strict";
/* each group: role for raid matchups, and one passive that works while it is your active buddy.
   [key, role, passive name, kind, value, extra] */
const P=[
 ["Argiope","pred","Zigzag Snare","netC",10],["Neoscona","pred","Night Shift Web","night",15],["Lycosidae","pred","Night Prowler","spawnC",25,"N"],["Oxyopidae","pred","Lynx Eyes","focus",15],
 ["Habronattus","pred","Courtship Dance","photo",10],["Phidippus","pred","Pounce","calm",15],["Salticidae","pred","Sharp Eyes","focus",10],["Theraphosidae","pred","Burrow Boss","raidP",25,"boss"],
 ["Theridiidae","pred","Tangle Trap","vial",15],["Aceria","herb","Gall Maker","xpC",20,"P"],["Vaejovidae","pred","Glow Under Blacklight","rare",12],["Collembola","decomp","Spring Jump","spawnN",1],
 ["Isoptera","decomp","Wood Chewers","raidP",25,"fungus"],["Cantharidae","pred","Flower Patrol","spawnC",20,"F"],["Carabidae","pred","Ground Runner","coinW",12],["Chrysomelidae","herb","Leaf Muncher","raidP",20,"plant"],
 ["Coccinellidae","pred","Lucky Spots","xpAll",8],["Curculionidae","herb","Long Snout","stop",1],["Lampyridae","pred","Lantern","night",25],["Meloidae","herb","Blister Shield","calm",20],
 ["Pleocomidae","decomp","Rain Dance","wx",30,"rainy"],["Scarabaeidae","decomp","Dung Roller","coinC",3],["Tenebrionidae","decomp","Desert Stander","wx",20,"sunny"],["Zopheridae","decomp","Ironclad","raidS",10],
 ["Asilidae","pred","Air Ambush","raidP",20,"boss"],["Bombyliidae","poll","Hover and Sip","bait",30],["Dolichopodidae","pred","Water Skater","spawnC",25,"W"],["Eupeodes","pred","Aphid Patrol","xpC",15,"P"],
 ["Syrphidae","poll","Wasp Disguise","film",12],["Tipuloidea","decomp","Long Legs","reach",8],["Belostomatidae","pred","Pond Giant","raidP",30,"boss"],["Cicadellidae","herb","Quick Hop","netC",8],
 ["Cicadidae","herb","Summer Song","xpAll",6],["Coreidae","herb","Leaf-Foot Kick","raidP",15,"plant"],["Dactylopiidae","herb","Crimson Dye","coinC",4],["Lygaeidae","herb","Seed Stash","stopCD",15],
 ["Chlorochroa","herb","Stink Cloud","calm",10],["Pentatomidae","herb","Shield Up","vial",10],["Reduviidae","pred","Ambush Bug","raidP",15,"boss"],["Rhopalidae","herb","Red Shoulder","coinS",20],
 ["Anthophora","poll","Digger","egg",10],["Apidae","poll","Long Horns","xpC",15,"F"],["Bombus","poll","Buzz Pollinate","raidP",25,"bloom"],["Diadasia","poll","Mallow Lover","host",25],
 ["Xylocopa","poll","Carpenter","raidS",12],["Crabronidae","pred","Square Head","sample",1],["Andricus","herb","Oak Apple","spawnC",25,"P"],["Cynipidae","herb","Tiny Galls","rare",6],
 ["Formicidae","decomp","Teamwork","raidS",15],["Halictidae","poll","Sweat Bee Shine","coinW",8],["Mutillidae","pred","Velvet Armor","rare",10],["Pompilidae","pred","Tarantula Hawk","raidP",35,"boss"],
 ["Sphecidae","pred","Thread Waist","focus",12],["Tenthredinidae","herb","Sawfly Swarm","spawnN",1],["Vespidae","pred","Paper Nest","coinC",2],["Crambidae","herb","Grass Veneer","spawnC",20,"O"],
 ["Erebidae","herb","Porch Light","spawnC",30,"N"],["Hesperiidae","poll","Skip","bait",20],["Lycaenidae","poll","Hairstreak Tails","calm",12],["Noctuidae","herb","Owlet Eyes","wx",20,"cloudy"],
 ["Danaus","poll","Long Migration","coinW",15],["Nymphalidae","poll","Brush Feet","photo",8],["Vanessa","poll","Painted Lady","wx",20,"clear"],["Papilionidae","poll","Swallowtail Glide","reach",10],
 ["Pieridae","poll","Sulphur Flash","xpC",15,"O"],["Riodinidae","poll","Metal Marks","coinS",30],["Saturniidae","herb","Silk Moth","egg",15],["Sphingidae","poll","Hummingbird Moth","raidP",30,"bloom"],
 ["Mantidae","pred","Praying Pose","netC",12],["Chrysopidae","pred","Golden Eyes","film",15],["Myrmeleontidae","pred","Pit Trap","sample",2],["Aeshnidae","pred","Darner Patrol","reach",12],
 ["Coenagrionidae","pred","Pond Dancer","xpC",20,"W"],["Libellulidae","pred","Skimmer","stopCD",20],["Acrididae","herb","Big Leap","raidP",25,"plant"],["Melanoplus","herb","Spur Throat","xpC",15,"O"],
 ["Trimerotropis","herb","Band Wings","wx",25,"sunny"],["Rhaphidophoridae","decomp","Cave Feelers","raidP",25,"carcass"],["Raphidiidae","pred","Snake Neck","stop",1],["Trichoniscidae","decomp","Leaf Litter Crew","raidP",30,"fungus"]];
const CATN={F:"flower",P:"leaf and gall",W:"water's-edge",G:"ground",S:"spider",A:"hunting wasp",N:"night",O:"grassland",H:"yard"};
const SITEN={boss:"boss bug",plant:"giant plant",fungus:"fungus",carcass:"carcass",bloom:"super bloom"};
const WXN={sunny:"sunny",clear:"clear",cloudy:"cloudy",rainy:"rainy",storming:"stormy",foggy:"foggy"};
function desc(k,v,q){return ({netC:`Net catches land ${v}% more often`,focus:`Photo focus locks on ${v}% faster`,calm:`Bugs are ${v}% less likely to flee`,film:`${v}% chance a photo uses no film`,vial:`${v}% chance a net catch uses no vial`,
  xpC:`+${v}% XP from ${CATN[q]} bugs`,xpAll:`+${v}% XP from every catch`,spawnC:CATN[q]?`${CATN[q][0].toUpperCase()+CATN[q].slice(1)} bugs hide in ${v}% more bushes`:"",reach:`Reach bushes and stops ${v} m farther`,stop:`Survey stops give +${v} extra item`,
  coinC:`+${v} coins per catch`,coinW:`+${v} coins per km walked`,raidP:`Crew deals ${v}% more damage at ${SITEN[q]} sites`,raidS:`Your whole crew works ${v}% faster`,bait:`Sugar bait lasts ${v}% longer`,rare:`Rare and very rare bugs show up ${v}% more`,
  wx:`+${v}% XP in ${WXN[q]} weather`,night:`+${v}% XP at night`,egg:`Eggs hatch with ${v}% fewer steps`,host:`+${v}% XP when you log a new host`,photo:`Photo scores +${v}%`,spawnN:`+${v} extra rustling bush nearby`,
  stopCD:`Survey stops recharge ${v}% faster`,sample:`+${v} extra field sample per catch`,coinS:`+${v}% coins from survey stops`})[k]||""}
const PASS={},ROLE={};for(const [k,r,n,kind,v,q] of P){ROLE[k]=r;PASS[k]={n,k:kind,v,q,d:desc(kind,v,q)}}
const ROLEN={pred:"Predator",herb:"Plant eater",decomp:"Recycler",poll:"Pollinator"};
const ROLEI={pred:"🗡️",herb:"🌿",decomp:"♻️",poll:"🌸"};
/* raid sites: matchups by role */
const SITES={
 boss:{n:"Boss Bug",d:"A huge territorial bug guarding its patch. Predators know how to take it on.",i:"🪲",hp:[900,1800,3200],mult:{pred:2,herb:.8,decomp:1,poll:.6},hab:["park","grass","scrub","wood"]},
 plant:{n:"Overgrown Weed Patch",d:"A towering patch of invasive mustard and fennel choking the natives. Plant eaters chew it down fastest.",i:"🌾",hp:[800,1600,3000],mult:{herb:2,pred:.7,decomp:1,poll:.8},hab:["grass","farm","res","lot"]},
 fungus:{n:"Giant Fungus Growth",d:"A huge shelf fungus bursting from a fallen log. Recyclers break it down.",i:"🍄",hp:[850,1700,3100],mult:{decomp:2,herb:.9,pred:.7,poll:.6},hab:["wood","wetl","park"]},
 carcass:{n:"Fallen Log and Carcass",d:"Old wood and remains to recycle back into soil. Recyclers lead and hunters help.",i:"🪵",hp:[700,1400,2600],mult:{decomp:1.8,pred:1.3,herb:.6,poll:.5},hab:["scrub","chap","grass"]},
 bloom:{n:"Super Bloom",d:"A burst of wildflowers ready to be pollinated. Pollinators work it the fastest.",i:"🌼",hp:[750,1500,2800],mult:{poll:2,herb:.9,pred:.6,decomp:.7},hab:["grass","park","scrub"]}};
/* base crew power by tier, and growth per upgrade level */
const TIERPOW=[10,13,17,22];
/* challenges: daily, weekly and milestone, with rewards (xp, coins, items, badges) */
const DAILY=[
 {id:"d_catch5",n:"Catch 5 bugs",t:"catch",g:5,r:{xp:150,coins:40}},{id:"d_photo3",n:"Photograph 3 bugs",t:"photo",g:3,r:{xp:120,coins:35}},{id:"d_net3",n:"Net 3 bugs",t:"net",g:3,r:{xp:120,coins:35}},
 {id:"d_walk1",n:"Walk 1 km",t:"walk",g:1000,r:{xp:150,coins:50}},{id:"d_stop3",n:"Survey 3 stops",t:"stop",g:3,r:{xp:100,coins:40}},{id:"d_host2",n:"Find bugs on 2 different hosts",t:"hosts",g:2,r:{xp:120,coins:35}},
 {id:"d_great",n:"Take a Great photo or better",t:"great",g:1,r:{xp:120,coins:40}},{id:"d_raid",n:"Send a crew to a raid site",t:"send",g:1,r:{xp:80,coins:30}},{id:"d_unc",n:"Catch an Uncommon or rarer bug",t:"tier1",g:1,r:{xp:150,coins:50}},
 {id:"d_poll",n:"Catch 2 pollinators",t:"role:poll",g:2,r:{xp:120,coins:35}},{id:"d_pred",n:"Catch 2 predators",t:"role:pred",g:2,r:{xp:120,coins:35}},{id:"d_herb",n:"Catch 2 plant eaters",t:"role:herb",g:2,r:{xp:120,coins:35}}];
const WEEKLY=[
 {id:"w_catch40",n:"Catch 40 bugs",t:"catch",g:40,r:{xp:900,coins:250,item:"egg_rare"}},{id:"w_walk10",n:"Walk 10 km",t:"walk",g:10000,r:{xp:900,coins:300,item:"incubator"}},
 {id:"w_new5",n:"Catch 5 species you've never caught",t:"newsp",g:5,r:{xp:800,coins:250}},{id:"w_raid3",n:"Clear 3 raid sites",t:"raid",g:3,r:{xp:900,coins:300,item:"treat"}},
 {id:"w_stop20",n:"Survey 20 stops",t:"stop",g:20,r:{xp:700,coins:220}},{id:"w_hatch2",n:"Hatch 2 eggs",t:"hatch",g:2,r:{xp:800,coins:250}},{id:"w_rare",n:"Catch a Rare or Very rare bug",t:"tier2",g:1,r:{xp:800,coins:260,item:"lure"}}];
/* milestones: harder, give badges, field-notes collectibles and profile icons */
const MILES=[
 {id:"m_first",n:"First catch",t:"catch",g:1,r:{xp:50,coins:50,badge:"First Catch"}},
 {id:"m_c50",n:"Catch 50 bugs",t:"catch",g:50,r:{xp:500,coins:200,badge:"Field Hand",icon:"net"}},
 {id:"m_c250",n:"Catch 250 bugs",t:"catch",g:250,r:{xp:2000,coins:600,badge:"Collector",icon:"jar"}},
 {id:"m_c1000",n:"Catch 1,000 bugs",t:"catch",g:1000,r:{xp:6000,coins:1500,badge:"Master Collector",icon:"crown"}},
 {id:"m_g20",n:"Catch 20 different groups",t:"groups",g:20,r:{xp:800,coins:300,note:"pin_board",badge:"Generalist"}},
 {id:"m_g50",n:"Catch 50 different groups",t:"groups",g:50,r:{xp:3000,coins:800,note:"specimen_drawer",badge:"Taxonomist",icon:"lens"}},
 {id:"m_g80",n:"Catch every group",t:"groups",g:80,r:{xp:10000,coins:3000,note:"golden_pin",badge:"Complete Survey",icon:"trophy"}},
 {id:"m_h25",n:"Log 25 host plants or fungi",t:"hostsAll",g:25,r:{xp:800,coins:300,note:"pressed_leaf",badge:"Botanist"}},
 {id:"m_h100",n:"Log 100 hosts",t:"hostsAll",g:100,r:{xp:3000,coins:900,note:"herbarium",badge:"Herbarium Keeper",icon:"oak"}},
 {id:"m_f10",n:"Log 10 fungi",t:"fungi",g:10,r:{xp:1000,coins:350,note:"spore_print",badge:"Mycologist",icon:"mushroom"}},
 {id:"m_w10",n:"Walk 10 km",t:"walkAll",g:10000,r:{xp:500,coins:200,badge:"Trail Walker"}},
 {id:"m_w50",n:"Walk 50 km",t:"walkAll",g:50000,r:{xp:2500,coins:800,note:"trail_map",badge:"Long Hauler",icon:"boot"}},
 {id:"m_w200",n:"Walk 200 km",t:"walkAll",g:200000,r:{xp:8000,coins:2500,note:"compass",badge:"Valley Ranger",icon:"compass"}},
 {id:"m_r5",n:"Clear 5 raid sites",t:"raid",g:5,r:{xp:1200,coins:400,badge:"Crew Boss",icon:"flag"}},
 {id:"m_r25",n:"Clear 25 raid sites",t:"raid",g:25,r:{xp:5000,coins:1500,note:"crew_banner",badge:"Swarm Commander"}},
 {id:"m_boss",n:"Defeat a Very rare boss bug",t:"raidBoss3",g:1,r:{xp:2000,coins:800,note:"boss_trophy",badge:"Giant Slayer",icon:"sword"}},
 {id:"m_e5",n:"Hatch 5 eggs",t:"hatchAll",g:5,r:{xp:1000,coins:400,badge:"Incubator"}},
 {id:"m_eonly",n:"Hatch an egg-only bug",t:"eggonly",g:1,r:{xp:1500,coins:500,note:"nest_box",badge:"Hatchling Hunter",icon:"egg"}},
 {id:"m_p100",n:"Take 100 photos",t:"photoAll",g:100,r:{xp:1500,coins:500,note:"field_camera",badge:"Macro Photographer",icon:"camera"}},
 {id:"m_perf",n:"Take 10 Perfect photos",t:"perfect",g:10,r:{xp:2000,coins:700,badge:"Sharp Shooter",icon:"star"}},
 {id:"m_up5",n:"Upgrade a bug to level 5",t:"uplv",g:5,r:{xp:800,coins:300,badge:"Trainer"}},
 {id:"m_up10",n:"Upgrade a bug to level 10",t:"uplv",g:10,r:{xp:3000,coins:900,note:"ribbon",badge:"Expert Trainer",icon:"ribbon"}},
 {id:"m_night",n:"Catch 25 bugs at night",t:"night",g:25,r:{xp:1500,coins:500,note:"porch_lantern",badge:"Night Owl",icon:"moon"}},
 {id:"m_wx",n:"Catch a bug in all 6 kinds of weather",t:"wxall",g:6,r:{xp:2000,coins:600,note:"rain_gauge",badge:"All-Weather",icon:"cloud"}}];
/* Field Notes collectibles (shown in Field Notes) */
const NOTES={pin_board:{n:"Cork Pin Board",i:"📌",d:"A board for your first pinned finds."},specimen_drawer:{n:"Specimen Drawer",i:"🗄️",d:"A glass-topped drawer of tidy rows."},golden_pin:{n:"Golden Pin",i:"🏅",d:"For a complete survey of the Valley."},
 pressed_leaf:{n:"Pressed Leaf",i:"🍂",d:"A sycamore leaf pressed in your notebook."},herbarium:{n:"Herbarium Sheets",i:"📜",d:"Mounted plants with labels."},spore_print:{n:"Spore Print",i:"🟤",d:"A mushroom's fingerprint on paper."},
 trail_map:{n:"Worn Trail Map",i:"🗺️",d:"Folded and refolded, covered in notes."},compass:{n:"Brass Compass",i:"🧭",d:"Never lost in the Valley."},crew_banner:{n:"Crew Banner",i:"🚩",d:"Flown over cleared raid sites."},
 boss_trophy:{n:"Boss Bug Trophy",i:"🏆",d:"A cast of a giant's footprint."},nest_box:{n:"Nest Box",i:"🪺",d:"Where your eggs wait to hatch."},field_camera:{n:"Field Camera",i:"📷",d:"Scratched, trusted, still sharp."},
 ribbon:{n:"Blue Ribbon",i:"🎀",d:"Best in show for your top bug."},porch_lantern:{n:"Porch Lantern",i:"🏮",d:"Draws moths on warm nights."},rain_gauge:{n:"Rain Gauge",i:"🌧️",d:"Measures every storm you walked in."}};
/* profile icons */
const ICONS={ranger:{n:"Ranger",i:"🧢"},net:{n:"Net",i:"🥅"},jar:{n:"Bug Jar",i:"🫙"},crown:{n:"Crown",i:"👑"},lens:{n:"Hand Lens",i:"🔍"},trophy:{n:"Trophy",i:"🏆"},oak:{n:"Oak",i:"🌳"},mushroom:{n:"Mushroom",i:"🍄"},
 boot:{n:"Boot",i:"🥾"},compass:{n:"Compass",i:"🧭"},flag:{n:"Flag",i:"🚩"},sword:{n:"Stinger",i:"🗡️"},egg:{n:"Egg",i:"🥚"},camera:{n:"Camera",i:"📷"},star:{n:"Star",i:"⭐"},ribbon:{n:"Ribbon",i:"🎀"},moon:{n:"Moon",i:"🌙"},cloud:{n:"Cloud",i:"⛅"},
 bee:{n:"Bee",i:"🐝",cost:300},ladybug:{n:"Lady Beetle",i:"🐞",cost:300},spider:{n:"Spider",i:"🕷️",cost:300},butterfly:{n:"Butterfly",i:"🦋",cost:300},cricket:{n:"Cricket",i:"🦗",cost:300},sun:{n:"Sun",i:"🌞",cost:500},flower:{n:"Poppy",i:"🌺",cost:500}};
/* market */
const SHOP=[
 {id:"film10",n:"Film ×10",d:"Ten more photos.",i:"🎞️",c:60,give:{film:10}},{id:"vial10",n:"Vials ×10",d:"Ten more net catches.",i:"🧪",c:60,give:{vials:10}},
 {id:"bait",n:"Sugar Bait",d:"30 minutes of extra spawns around you.",i:"🍯",c:120,give:{bait:1}},
 {id:"lure",n:"Bloom Lure",d:"Put on a survey stop: more bugs there for 30 minutes.",i:"🌸",c:200,give:{lure:1}},
 {id:"treat",n:"Nectar Treat",d:"Gives your buddy 5 field samples of its group.",i:"🍬",c:150,give:{treat:1}},
 {id:"egg_rare",n:"Rare Egg",d:"A 5 km egg with better odds of rare hatchlings.",i:"🥚",c:400,give:{egg:"5"}},
 {id:"incubator",n:"Extra Incubator",d:"Incubate one more egg at a time (3 uses).",i:"🧺",c:350,give:{incub:3}},
 {id:"up_net",n:"Sturdy Net",d:"Permanent: +4% net catch chance per level (max 5).",i:"🥅",c:300,up:"net",max:5},
 {id:"up_lens",n:"Macro Lens",d:"Permanent: photo focus +6% faster per level (max 5).",i:"🔍",c:300,up:"lens",max:5},
 {id:"up_boots",n:"Trail Boots",d:"Permanent: +5 m reach per level (max 4).",i:"🥾",c:400,up:"boots",max:4},
 {id:"up_bag",n:"Bigger Bag",d:"Permanent: daily refill gives +5 film and vials per level (max 4).",i:"🎒",c:350,up:"bag",max:4},
 {id:"up_crew",n:"Crew Whistle",d:"Permanent: send one more bug to each raid (max 3).",i:"📯",c:500,up:"crew",max:3},
 {id:"up_inc",n:"Nest Box",d:"Permanent: one more egg slot (max 2).",i:"🪺",c:600,up:"slot",max:2}];
const OUTFITS={hat:["#8a5a2b","#3b5a3a","#c94a2a","#2a4a7a","#e8c84a","#6a3a7a","#f2efe4"],shirt:["#d9a441","#5a8a4a","#e86a4a","#4a7ab8","#f2efe4","#a85ab8","#3a3a3a"],pants:["#3b5a3a","#5a4a3a","#2a3a5a","#8a7a5a","#3a3a3a"],pack:["#7a4a2a","#3a5a3a","#c9a24a","#a83a2a","#2a4a6a"],skin:["#f6d7bd","#f1c9a5","#d9a57e","#b07a52","#8a5a3a","#5e3c26"],hair:["#2a1e16","#6a4a2a","#b07a3a","#e0c070","#9a9a9a","#c0482a"]};
const OUTFIT_COST={hat:80,shirt:80,pants:60,pack:60,skin:0,hair:0};
/* eggs: hatch distance, tiers, and egg-only bugs */
const EGGS={"2":{n:"2 km egg",km:2,c:"#9ad08a",odds:[.72,.24,.04,0]},"5":{n:"5 km egg",km:5,c:"#5ab0e0",odds:[.4,.4,.17,.03]},"10":{n:"10 km egg",km:10,c:"#b07ae0",odds:[.1,.35,.4,.15]}};
window.NCGame={PASS,ROLE,ROLEN,ROLEI,SITES,SITEN,TIERPOW,DAILY,WEEKLY,MILES,NOTES,ICONS,SHOP,OUTFITS,OUTFIT_COST,EGGS,STARTERS:["Phidippus","Coccinellidae","Bombus"]};
})();
