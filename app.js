/* Native Catch — a GPS walking game for the native bugs of the San Fernando Valley. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const DATA=window.NC_DATA;const Art=window.NCArt;
const now=()=>Date.now();
function h32(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pickW(items,wf,r){let tot=0;const ws=items.map(x=>{const w=Math.max(0,wf(x));tot+=w;return w});if(tot<=0)return null;let x=r()*tot;for(let i=0;i<items.length;i++){x-=ws[i];if(x<=0)return items[i]}return items[items.length-1]}
function dist(a,b){const R=6371000,toR=Math.PI/180;const dLat=(b[0]-a[0])*toR,dLng=(b[1]-a[1])*toR;const x=Math.sin(dLat/2)**2+Math.cos(a[0]*toR)*Math.cos(b[0]*toR)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const fmtD=m=>ST.set.units==="km"?(m<1000?Math.round(m)+" m":(m/1000).toFixed(1)+" km"):(m<1609?Math.round(m*3.281)+" ft":(m/1609.34).toFixed(1)+" mi");
const fmtNear=m=>ST.set.units==="km"?Math.round(m)+"m":Math.round(m*3.281)+"ft";
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* ---------- data */
const SPC={};
function sp(id){id=+id;if(SPC[id])return SPC[id];const a=DATA.S[id];if(!a)return null;
  return SPC[id]={id,n:a[0],s:a[1],k:a[2],o:a[3],f:a[4],g:a[5],l:a[6],fd:a[7],w:a[8],ab:a[9],tip:a[10],c:a[11],m:a[12],a:a[13],cl:a[14]}}
const G=DATA.G;const GI={};const SG={};for(const g of G){GI[g.k]=g;for(const id of g.ids)SG[id]=g;g.mask=g.ids.reduce((m,id)=>m|sp(id).m,0)}
const HOSTS={};for(const [bid,list] of Object.entries(DATA.H))for(const [hid,rel] of list)(HOSTS[hid]||(HOSTS[hid]=[])).push([+bid,rel]);
const HOST_IDS=Object.keys(HOSTS).map(Number).filter(id=>sp(id));
const TIER=["Common","Uncommon","Rare","Very rare"];const TIERW=[100,42,15,5.5];
const CATN=DATA.catN;const HCAT=DATA.hcat;
const AREAS=DATA.areas;const AREA={};for(const a of AREAS)AREA[a.key]=a;
/* rough boxes for each area [s,n,w,e]; first match wins */
const BOX=[["csun",34.2356,34.2553,-118.5340,-118.5233],["pierce",34.1785,34.1900,-118.5900,-118.5690],["aliso",34.2760,34.3010,-118.5470,-118.5240],
 ["wil",34.1180,34.1400,-118.4110,-118.3770],["van",34.1640,34.1930,-118.4370,-118.4090],["sep",34.1580,34.2000,-118.5180,-118.4640],["urb",34.2200,34.2560,-118.5650,-118.5000]];
function areaAt(lat,lng){for(const [k,s,n,w,e] of BOX)if(lat>=s&&lat<=n&&lng>=w&&lng<=e)return k;return null}
const BUTTERFLY=new Set(["butterfly"]);
const FLYT=new Set(["butterfly","moth","sphinx","bee","bumble","wasp","fly","hoverfly","beefly","dragonfly","damselfly","cranefly","midge","lacewing","mayfly","sawfly","gallwasp"]);
const HOPT=new Set(["grasshopper","cricket","springtail","hopper"]);
const TINY=new Set(["aphid","mite","springtail","midge","gallwasp","tiny"]);
const ORDERS=[["all","All"],["spi","Spiders & kin",g=>g.cl==="Arachnida"||g.cl==="Chilopoda"],["bee","Beetles",g=>g.o==="Coleoptera"],["fly","Flies",g=>g.o==="Diptera"],["hem","True bugs",g=>g.o==="Hemiptera"],
 ["hym","Bees, wasps & ants",g=>g.o==="Hymenoptera"],["lep","Butterflies & moths",g=>g.o==="Lepidoptera"],["odo","Dragonflies",g=>g.o==="Odonata"],["ort","Hoppers & crickets",g=>g.o==="Orthoptera"||g.o==="Mantodea"],
 ["oth","Others",g=>!["Arachnida","Chilopoda"].includes(g.cl)&&!["Coleoptera","Diptera","Hemiptera","Hymenoptera","Lepidoptera","Odonata","Orthoptera","Mantodea"].includes(g.o)]];

/* ---------- weather */
const WX={sunny:{i:"☀️",n:"Sunny",d:"Bees, butterflies, hunting wasps and dragonflies are flying."},clear:{i:"🌤️",ni:"🌙",n:"Clear",d:"A calm, clear sky. Spiders, moths and night bugs do well."},
 cloudy:{i:"☁️",n:"Cloudy",d:"Leaf bugs, gall makers and yard bugs stay out longer."},rainy:{i:"🌧️",n:"Rainy",d:"Ground bugs, water bugs and house bugs come out. Rain beetles and termite swarms are possible."},
 storming:{i:"⛈️",n:"Storming",d:"Most fliers hide. Ground and house bugs surge, and giant water bugs fly."},foggy:{i:"🌫️",n:"Foggy",d:"Dewy webs make spiders easy to spot. Springtails, woodlice and crane flies love the damp."}};
const WXM={sunny:{F:2,A:2,O:1.8,P:1,W:1.4,G:.7,S:.8,N:.6,H:1},clear:{F:1.3,A:1.2,O:1.2,P:1.1,W:1.2,G:1,S:1.4,N:1.8,H:1},cloudy:{F:.7,A:.6,O:.8,P:1.6,W:1,G:1.3,S:1.2,N:1.2,H:1.4},
 rainy:{F:.3,A:.3,O:.4,P:1,W:1.8,G:2.2,S:.8,N:.6,H:1.9},storming:{F:.2,A:.2,O:.3,P:.6,W:1.5,G:2.3,S:.5,N:.4,H:2.3},foggy:{F:.4,A:.3,O:.5,P:1.4,W:1.3,G:1.7,S:2.3,N:1,H:1.2}};
let W={state:"clear",isDay:null,temp:null,wind:null,src:"none",at:0};
function curWx(){return ST.set.wx&&ST.set.wx!=="auto"?ST.set.wx:W.state}
function isNight(){if(W.isDay!=null&&ST.set.wx==="auto"&&now()-W.at<3*3600e3)return !W.isDay;const h=new Date().getHours();return h<6||h>=18}
function wxFromCode(c,day,cloud,vis,gust,precip){
  if(c>=95||(gust!=null&&gust>40&&precip>0.5))return "storming";
  if((c>=51&&c<=67)||(c>=80&&c<=82)||(c>=71&&c<=77)||c===85||c===86)return "rainy";
  if(c===45||c===48||(vis!=null&&vis<1000))return "foggy";
  if(c===2||c===3||(cloud!=null&&cloud>=60))return "cloudy";
  return day&&(c===0||(cloud!=null&&cloud<20))?"sunny":"clear"}
async function fetchWeather(lat,lng){
  try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,visibility&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;
    const r=await fetch(u);if(!r.ok)throw 0;const j=await r.json();const c=j.current;
    const prev=W.state;W={state:wxFromCode(c.weather_code,!!c.is_day,c.cloud_cover,c.visibility,c.wind_gusts_10m,c.precipitation),isDay:!!c.is_day,temp:c.temperature_2m,wind:c.wind_speed_10m,src:"Open-Meteo",at:now(),code:c.weather_code,lat,lng};
    localStorage.setItem("nc_wx",JSON.stringify(W));onWeather(prev!==W.state)}catch(e){if(W.src==="none"){const c=JSON.parse(localStorage.getItem("nc_wx")||"null");if(c){W=c;W.src="saved";onWeather(false)}else onWeather(false)}}}
function onWeather(changed){poolCache={};renderWxPill();if(changed&&ST.started)showBanner(`${wxIcon()} ${WX[curWx()].n}: ${WX[curWx()].d}`,7000);refreshSpawns(true)}
function wxIcon(){const s=curWx();return isNight()&&s==="clear"?"🌙":WX[s].i}
function renderWxPill(){$("#wxIcon").textContent=wxIcon();$("#wxText").textContent=(W.temp!=null&&ST.set.wx==="auto"?Math.round(W.temp)+"° ":"")+WX[curWx()].n;document.body.classList.toggle("night",isNight());FX.set(curWx(),isNight());if(map)map.setNight(isNight())}

/* ---------- state */
const DEF={v:1,xp:0,film:30,vials:10,bait:1,baitUntil:0,dist:0,caught:{},hosts:{},unlocked:{},done:{},stops:{},surveys:0,catches:0,lastDay:"",log:[],
  acct:"v4",name:"",starter:null,pet:null,coins:0,up:{},samples:{},ch:{day:"",d:[],dp:{},dc:{},week:"",w:[],wp:{},wc:{}},miles:{},stats:{wx:{}},badges:{},icons:{ranger:1},icon:"ranger",notes:{},items:{lure:0,treat:0},upg:{},
  outfit:{hat:"#8a5a2b",shirt:"#d9a441",pants:"#3b5a3a",pack:"#7a4a2a",skin:"#f1c9a5",hair:"#6a4a2a"},owned:{},eggs:[],xinc:0,raids:{},lures:{},petDist:0,walkCoin:0,
  set:{units:"mi",cam:false,demo:false,wx:"auto"}};
let ST=(()=>{let raw={};try{raw=JSON.parse(localStorage.getItem("nc_save")||"{}")}catch(_){}
  /* v4: one-time fresh start (Roman asked for a reset back to starter pick). The old save is kept under nc_save_v3_backup. */
  if(raw.v&&raw.acct!=="v4"){try{localStorage.setItem("nc_save_v3_backup",JSON.stringify(raw))}catch(_){}const set=raw.set||{};raw={set:{units:set.units||"mi",cam:!!set.cam,demo:false,wx:"auto"}}}
  const o=Object.assign(JSON.parse(JSON.stringify(DEF)),raw);o.set=Object.assign({},DEF.set,o.set||{});for(const k of ["ch","stats","items","upg","outfit","up","samples","miles","badges","icons","notes","owned","raids","lures"])o[k]=Object.assign(JSON.parse(JSON.stringify(DEF[k])),o[k]||{});return o})();
let saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(()=>localStorage.setItem("nc_save",JSON.stringify(ST)),300)}
function dailyRefill(){const d=new Date().toDateString();if(ST.lastDay!==d){ST.lastDay=d;let msg=[];const bf=25+5*(ST.upg.bag||0),bv=6+5*(ST.upg.bag||0);if(ST.film<bf){msg.push(`+${bf-ST.film} film`);ST.film=bf}if(ST.vials<bv){msg.push(`+${bv-ST.vials} vials`);ST.vials=bv}
  const cut=now()-6*3600e3;for(const k in ST.done)if(ST.done[k]<cut)delete ST.done[k];save();if(msg.length&&ST.started)toast("New day! "+msg.join(", "))}}
const LV=L=>250*L*(L-1)+150*(L-1)*(L-1)*(L-1)/3|0;
function level(){let L=1;while(L<50&&ST.xp>=LV(L+1))L++;return L}
const RANKS=[[1,"Volunteer"],[5,"Seasonal Aide"],[10,"Biological Science Technician"],[15,"Wildlife Biologist"],[20,"Entomologist"],[25,"Ecologist"],[30,"Senior Ecologist"],[40,"Refuge Manager"]];
const rank=L=>RANKS.filter(r=>L>=r[0]).pop()[1];
function addXP(n){const L0=level();ST.xp+=n;const L1=level();renderHud();if(L1>L0){ST.film+=10;ST.vials+=5;ST.bait+=1;queueModal(()=>modalLevel(L1))}}
function renderHud(){const L=level();$("#hudLvl").textContent=L;const cb=$("#hudCoins");if(cb)cb.textContent=(ST.coins||0).toLocaleString();const pi=$("#hudPic");if(pi&&window.NCGame)pi.textContent=(NCGame.ICONS[ST.icon]||NCGame.ICONS.ranger).i;const a=LV(L),b=LV(L+1);$("#hudXp").style.width=Math.min(100,(ST.xp-a)/(b-a)*100)+"%"}
const caughtSpecies=()=>{const o=[];for(const g of Object.values(ST.caught))for(const id in g.sp)o.push(+id);return o};

/* ---------- unlocks */
function uProgress(u){if(!u)return [0,0];
  const one=u=>{if(u.t==="host"){let n=0;for(const hid in ST.hosts){const s=sp(hid);if(s&&s.g===u.g)n++}return Math.min(n,u.n)}
    const L=caughtSpecies();if(u.t==="all")return Math.min(L.length,u.n);const q=u.q;
    return Math.min(u.n,L.filter(id=>{const s=sp(id);if(q.o&&s.o!==q.o)return false;if(q.f&&!q.f.includes(s.f))return false;if(q.nf&&q.nf.includes(s.f))return false;if(q.c&&s.c!==q.c)return false;return true}).length)};
  let have=one(u),need=u.n;if(u.also){have+=one(u.also);need+=u.also.n}return [have,need]}
function isLocked(g){return !!(g.u&&!ST.unlocked[g.k])}
function checkUnlocks(){const out=[];for(const g of G){if(!g.u||ST.unlocked[g.k])continue;const [a,b]=uProgress(g.u);if(a>=b){ST.unlocked[g.k]=now();out.push(g)}}if(out.length){poolCache={};save()}return out}

/* ---------- iNaturalist photos */
const PH=JSON.parse(localStorage.getItem("nc_ph")||"{}");let phQ=new Set(),phT=0,phWait={};
function photo(id,cb){id=+id;if(PH[id]!==undefined){if(PH[id])cb(PH[id]);return}(phWait[id]||(phWait[id]=[])).push(cb);phQ.add(id);clearTimeout(phT);phT=setTimeout(phFlush,120)}
async function phFlush(){const ids=[...phQ].slice(0,30);ids.forEach(i=>phQ.delete(i));if(!ids.length)return;
  try{const r=await fetch("https://api.inaturalist.org/v1/taxa/"+ids.join(","));if(!r.ok)throw 0;const j=await r.json();const got=new Set();
    for(const t of j.results||[]){const p=t.default_photo;got.add(t.id);PH[t.id]=p?{sq:p.square_url,md:p.medium_url,att:p.attribution}:null;(phWait[t.id]||[]).forEach(f=>PH[t.id]&&f(PH[t.id]));delete phWait[t.id]}
    for(const i of ids)if(!got.has(i)){PH[i]=null;delete phWait[i]}
    try{localStorage.setItem("nc_ph",JSON.stringify(PH))}catch(e){}}catch(e){for(const i of ids)delete phWait[i]}
  if(phQ.size)setTimeout(phFlush,700)}
function bgPhoto(el,id,size,after){photo(id,p=>{el.style.backgroundImage=`url("${size==="md"?p.md:p.sq}")`;const a=el.querySelector("img.art");if(a)a.remove();if(after)after(p)})}

/* ---------- map (3D world, world.js) */
let map=null,pos=null,lastFix=null;
function initMap(start){
  map=NCWorld.init($("#map"),{onPick:(k,id)=>{if(k==="spawn")tapSpawn(id);else if(k==="stop"){const s=STOPS.find(x=>x.id===id);if(s)openStop(s)}else if(k==="raid"){if(window.NCRaid)NCRaid.tap(id)}else if(k==="pet"){if(window.NCPet)NCPet.tap()}},
    onGround:(lat,lng)=>{if(ST.set.demo)walkTo([lat,lng])}});
  map.setPlayer(start[0],start[1]);if(window.onWorld)onWorld(map);
}
function setPos(p,acc){const prev=pos;pos=p;if(map)map.setPlayer(p[0],p[1]);
  if(prev){const d=dist(prev,p);const dt=(now()-(lastFix||now()))/1000||1;if(d>3&&d<200&&d/dt<9&&(acc==null||acc<45)){ST.dist+=d;onWalk(d);save()}}lastFix=now();
  const ak=areaAt(p[0],p[1]);const a=ak?AREA[ak].name:"Around the Valley";if($("#hudArea").dataset.k!==String(ak)){$("#hudArea").dataset.k=String(ak);$("#hudArea").innerHTML=`<span>📍 ${esc(a)}</span>`;if(ST.started&&ak)showBanner(`Entering ${a}: local spawn pool active`,4000)}
  if(!W.at||now()-W.at>10*60e3||(W.lat&&dist([W.lat,W.lng],p)>5000)){if(!fetchWeather.busy){fetchWeather.busy=1;fetchWeather(p[0],p[1]).finally(()=>fetchWeather.busy=0)}}
  loadStops(p);refreshSpawns()}
let walkT=0;function walkTo(t){if(!pos)return;cancelAnimationFrame(walkT);const a=pos.slice(),d=dist(a,t),dur=Math.min(12000,d/14*1000);const t0=performance.now();
  const step=ts=>{const k=Math.min(1,(ts-t0)/dur);setPos([a[0]+(t[0]-a[0])*k,a[1]+(t[1]-a[1])*k]);if(k<1)walkT=requestAnimationFrame(step)};walkT=requestAnimationFrame(step)}

/* ---------- stops (real map features from OpenStreetMap, with a seeded fallback) */
const THEMES={bloom:{n:"Bloom Patch",i:"🌼",c:["F","A"],t:"Flowers in bloom draw bees, butterflies and hover flies."},oak:{n:"Old Oak",i:"🌳",c:["P","S"],t:"Leaves, galls and bark crevices hide leaf bugs and spiders."},
 log:{n:"Fallen Log",i:"🪵",c:["G","H"],t:"Roll it gently: beetles, centipedes and woodlice live underneath."},wet:{n:"Wet Edge",i:"💧",c:["W"],t:"Damp ground and water draw dragonflies and water bugs."},
 web:{n:"Web Corner",i:"🕸️",c:["S"],t:"Sheltered corners where spiders string their webs."},clear:{n:"Sunny Clearing",i:"☀️",c:["O","A"],t:"Warm open ground for grasshoppers and hunting wasps."},
 shed:{n:"Garden Shed",i:"🏚️",c:["H","G"],t:"Walls, pots and eaves where yard bugs shelter."},light:{n:"Porch Light",i:"💡",c:["N"],t:"At night, moths and other night fliers circle the light."},litter:{n:"Leaf Litter",i:"🍂",c:["G","S"],t:"Dry leaves shelter ground beetles, springtails and spiders."}};
let STOPS=[];const stopCells=new Set();
function osmTheme(t,id){const r=h32(id)%100;if(t.leisure==="garden"||t.landuse==="flowerbed")return "bloom";if(t.natural==="water"||t.amenity==="drinking_water"||t.amenity==="fountain"||t.man_made==="water_tap")return "wet";
  if(t.natural==="tree")return r<45?"oak":r<75?"log":"litter";if(t.highway==="street_lamp")return "light";if(t.amenity==="shelter")return "shed";if(t.tourism==="viewpoint"||t.tourism==="artwork"||t.tourism==="information")return r<50?"clear":"web";
  if(t.amenity==="bench"||t.leisure==="picnic_table"||t.tourism==="picnic_site")return r<40?"litter":r<70?"web":"clear";return "litter"}
const OSM_PRI={bloom:7,wet:6,oak:5,log:5,clear:4,web:3,litter:3,shed:2,light:1};
function addStops(list){for(const s of list){if(STOPS.find(x=>x.id===s.id))continue;STOPS.push(s)}renderStops()}
function seededStops(cx,cy){const out=[];const C=.0016;for(let i=cx-3;i<=cx+3;i++)for(let j=cy-3;j<=cy+3;j++){const r=rng(h32("st"+i+","+j));if(r()<.42){const lat=j*C+r()*C,lng=i*C*1.2+r()*C*1.2;
  const th=Object.keys(THEMES)[Math.floor(r()*9)];out.push({id:"s"+i+"_"+j,lat,lng,th,name:""})}}return out}
async function loadStops(p){const key=Math.round(p[0]/.006)+"_"+Math.round(p[1]/.007);if(stopCells.has(key))return;stopCells.add(key);
  const cx=Math.floor(p[1]/(.0016*1.2)),cy=Math.floor(p[0]/.0016);
  const cache=localStorage.getItem("nc_osm_"+key);if(cache){addStops(JSON.parse(cache));return}
  const c=[Math.round(p[0]/.006)*.006,Math.round(p[1]/.007)*.007];
  const q=`[out:json][timeout:20];(node(around:750,${c[0]},${c[1]})[natural=tree];node(around:750,${c[0]},${c[1]})[amenity~"^(bench|drinking_water|fountain|shelter)$"];node(around:750,${c[0]},${c[1]})[tourism~"^(information|viewpoint|artwork|picnic_site)$"];node(around:750,${c[0]},${c[1]})[leisure=picnic_table];way(around:750,${c[0]},${c[1]})[leisure=garden];way(around:750,${c[0]},${c[1]})[natural=water];node(around:750,${c[0]},${c[1]})[highway=street_lamp];);out center 600;`;
  try{const r=await fetch("https://overpass-api.de/api/interpreter?data="+encodeURIComponent(q));if(!r.ok)throw 0;const j=await r.json();const best={};
    for(const e of j.elements||[]){const lat=e.lat||(e.center&&e.center.lat),lng=e.lon||(e.center&&e.center.lon);if(!lat)continue;const t=e.tags||{};const id="o"+e.id;const th=osmTheme(t,id);
      const b=Math.floor(lat/.0011)+"_"+Math.floor(lng/.0013);const cand={id,lat,lng,th,name:t.name||"",pr:OSM_PRI[th]+(t.name?1:0)};if(!best[b]||best[b].pr<cand.pr)best[b]=cand}
    let list=Object.values(best).map(({pr,...s})=>s);if(list.length<4)list=list.concat(seededStops(cx,cy));
    try{localStorage.setItem("nc_osm_"+key,JSON.stringify(list))}catch(e){}addStops(list)}catch(e){addStops(seededStops(cx,cy))}}
const STOPCD=()=>5*60e3*(1-(window.NCGame?pv("stopCD"):0)/100);function stopReady(s){return !ST.stops[s.id]||now()-ST.stops[s.id]>STOPCD()}
function renderStops(){if(!map||!pos)return;map.setStops(STOPS.filter(s=>dist(pos,[s.lat,s.lng])<450).map(s=>({id:s.id,lat:s.lat,lng:s.lng,icon:THEMES[s.th].i,used:!stopReady(s)})))}
function nearStop(lat,lng){let b=null,bd=90;for(const s of STOPS){const d=dist([lat,lng],[s.lat,s.lng]);if(d<bd){bd=d;b=s}}return b}
const REACH=()=>(ST.set.demo?80:70)+5*(ST.upg.boots||0)+pv("reach");
function openStop(s){const d=dist(pos,[s.lat,s.lng]);const T=THEMES[s.th];const ready=stopReady(s);
  const left=ready?0:Math.ceil((STOPCD()-(now()-ST.stops[s.id]))/60e3);const lured=(ST.lures[s.id]||0)>now();
  modal(`<div style="font-size:56px">${T.i}</div><h2>${esc(T.n)}</h2>${s.name?`<p class="p"><b>${esc(s.name)}</b></p>`:""}<p class="p">${esc(T.t)}</p>
   <div class="chips" style="justify-content:center">${T.c.map(c=>`<span class="chip">Boosts: ${esc(CATN[c])}</span>`).join("")}</div>
   ${d>REACH()?`<p class="p">You're ${fmtD(d)} away. Walk closer to survey it.</p><button class="btn sec" data-close>OK</button>`:ready?`<button class="cta" id="doSurvey">Survey this spot</button>`:`<p class="p">Surveyed. It recovers in ${left} min.</p><button class="btn sec" data-close>OK</button>`}
   ${d<=REACH()?lured?`<p class="p">🌸 Bloom lure active: ${Math.ceil((ST.lures[s.id]-now())/60e3)} min left.</p>`:ST.items.lure?`<button class="btn sec" id="doLure">🌸 Put a bloom lure here (${ST.items.lure})</button>`:"":""}`);
  const lb=$("#doLure");if(lb)lb.onclick=()=>{if(!ST.items.lure)return;ST.items.lure--;ST.lures[s.id]=now()+30*60e3;save();poolCache={};refreshSpawns(true);closeModal();toast("🌸 Bloom lure set. Bugs gather here for 30 minutes.")};
  const b=$("#doSurvey");if(b)b.onclick=()=>{const r=rng(h32(s.id+now()));const film=3+Math.floor(r()*3),vial=r()<.6?1+Math.floor(r()*2):0,bait=r()<.12?1:0;const extra=pv("stop")?1:0;const v2=vial+extra;const coins=addCoins((12+Math.floor(r()*10))*(1+pv("coinS")/100));let egg=null;if(r()<.12&&ST.eggs.length<9){const x=r();egg=x<.7?"2":x<.95?"5":"10";addEgg(egg)}
    ST.film+=film;ST.vials+=v2;ST.bait+=bait;ST.stops[s.id]=now();ST.surveys++;save();track("stop");addXP(40);renderStops();
    closeModal();toast(`${T.i} +${film} film${v2?` · +${v2} vial${v2>1?"s":""}`:""}${bait?" · +1 bait":""} · 🪙${coins}${egg?" · 🥚 "+GM.EGGS[egg].n:""} · +40 XP`)}}

/* ---------- spawns */
const CLAT=.0009,CLNG=.00108,VIS=330,WIN=600;let poolCache={};
function groupWeight(g,ak,wx,night,month,theme){
  if(g.egg||isLocked(g))return 0;if(g.night&&!night)return 0;let w=TIERW[g.t];w*=1+pv("spawnC",g.c)/100;if(g.t>=2)w*=1+pv("rare")/100;
  if(g.wo){if(!g.wo.w.includes(wx))return 0;w*=3}
  if(ak){const n=g.a[ak]||0;w*=n>0?1+Math.log2(1+n):.12}else{const n=Object.values(g.a).reduce((a,b)=>a+b,0);w*=n>0?.6+Math.log2(1+n)*.5:.1}
  w*=(WXM[wx]&&WXM[wx][g.c])||1;
  if(night){if(g.c==="N")w*=3;if(g.c==="F"||g.c==="A")w*=.25;if(g.ty==="butterfly"||g.ty==="dragonfly"||g.ty==="damselfly")w*=.08}else if(g.c==="N")w*=.35;
  if(!(g.mask&(1<<month)))w*=.2;
  if(theme&&THEMES[theme].c.includes(g.c))w*=3;return w}
function pool(ak,theme){const wx=curWx(),night=isNight(),month=new Date().getMonth();const key=[ak,theme,wx,night,month,ST.pet].join("|");if(poolCache[key])return poolCache[key];
  const items=G.map(g=>[g,groupWeight(g,ak,wx,night,month,theme)]).filter(x=>x[1]>0);return poolCache[key]=items}
function spawnsNear(p){const out=[];const t=now()/1000;const ci=Math.floor(p[1]/CLNG),cj=Math.floor(p[0]/CLAT);const R=Math.ceil(VIS/95);
  const bait=ST.baitUntil>now();
  for(let i=ci-R;i<=ci+R;i++)for(let j=cj-R;j<=cj+R;j++){const clat=j*CLAT,clng=i*CLNG;const cc=[clat+CLAT/2,clng+CLNG/2];const dc=dist(p,cc);if(dc>VIS+60)continue;
    const base=h32(i+","+j);const ph=base%WIN;const win=Math.floor((t+ph)/WIN);const r=rng(h32(i+","+j+","+win));
    const ak=areaAt(cc[0],cc[1]);let dens=ak?.32:.22;if(bait&&dc<220)dens+=.55;const ns=nearStop(cc[0],cc[1]);if(ns&&(ST.lures[ns.id]||0)>now())dens+=.6;
    let n=r()<dens?(r()<.28?2:1):0;if(bait&&dc<220&&r()<.5)n++;
    for(let k=0;k<n;k++){const lat=clat+r()*CLAT,lng=clng+r()*CLNG;const id=`${i}_${j}_${win}_${k}`;const gr=r();if(ST.done[id])continue;
      const st=nearStop(lat,lng);const items=pool(areaAt(lat,lng),st?st.th:null);let tot=0;for(const x of items)tot+=x[1];let x=gr*tot,g=null;for(const it of items){x-=it[1];if(x<=0){g=it[0];break}}if(!g)continue;
      const d=dist(p,[lat,lng]);if(d>VIS)continue;out.push({id,lat,lng,g,d,ak:areaAt(lat,lng),exp:(win+1)*WIN-ph})}}
  const xn=Math.round(pv("spawnN"));if(xn){const win=Math.floor(t/WIN);const gi=Math.floor(p[0]/.0018)+"_"+Math.floor(p[1]/.0022);for(let k=0;k<xn;k++){const id=`b_${gi}_${win}_${k}`;if(ST.done[id])continue;const r=rng(h32(id));const lat=Math.floor(p[0]/.0018)*.0018+r()*.0018,lng=Math.floor(p[1]/.0022)*.0022+r()*.0022;
    const items=pool(areaAt(lat,lng),null);let tot=0;for(const x of items)tot+=x[1];let x=r()*tot,g=null;for(const it of items){x-=it[1];if(x<=0){g=it[0];break}}if(g)out.push({id,lat,lng,g,d:dist(p,[lat,lng]),ak:areaAt(lat,lng),exp:(win+1)*WIN})}}
  return out}
let SPAWNS=[];let refT=0;
function refreshSpawns(force){if(!map||!pos)return;if(!force&&now()-refT<1500)return;refT=now();SPAWNS=spawnsNear(pos);
  map.setSpawns(SPAWNS.map(s=>({id:s.id,lat:s.lat,lng:s.lng,t:s.g.t,wo:!!s.g.wo,near:s.d<=REACH()})));renderNearby();renderStops();updRaids()}
const TIERC=["#8bbf8f","#46a3d8","#a564dd","#f0a020"];
function bushIcon(t){return `<svg viewBox="0 0 48 48" class="bush"><ellipse cx="24" cy="40" rx="19" ry="6" fill="none" stroke="${TIERC[t]}" stroke-width="3.5"/><circle cx="15" cy="30" r="9" fill="#4f8a3c"/><circle cx="33" cy="30" r="9" fill="#3f7a34"/><circle cx="24" cy="22" r="12" fill="#5e9c46"/><circle cx="20" cy="18" r="3" fill="#7cb85c"/><circle cx="29" cy="25" r="2.4" fill="#7cb85c"/></svg>`}
function renderNearby(){const list=SPAWNS.slice().sort((a,b)=>a.d-b.d).slice(0,10);
  $("#nearby").innerHTML=list.map(s=>`<button class="nb${s.d<=REACH()?" inrange":""}" data-id="${s.id}">${bushIcon(s.g.t)}${fmtNear(s.d)}</button>`).join("");
  $("#nearby").querySelectorAll(".nb").forEach(b=>b.onclick=()=>{const s=SPAWNS.find(x=>x.id===b.dataset.id);if(!s)return;if(s.d<=REACH())tapSpawn(s.id);else toast(`Something is rustling ${fmtD(s.d)} away (${TIER[s.g.t]})`)})}
function tapSpawn(id){const s=SPAWNS.find(x=>x.id===id);if(!s)return;s.d=dist(pos,[s.lat,s.lng]);
  if(s.d>REACH()){toast(`Something rustles ${fmtD(s.d)} away. Get closer!`);return}startEncounter(s)}

/* ---------- encounter */
const RELV={host:"Raising its young on",gall:"Making galls on",feed:"Feeding on",seed:"Eating the seeds of",nectar:"Visiting the flowers of",hunt:"Hunting on",near:"Found near",
 eats:"Feeding on",breeds:"Breeding in",spreads:"Visiting",grazes:"Grazing on",hunts:"Hunting around",wood:"In the wood beside"};
const RELB={host:"Host plant",gall:"Gall host",feed:"Food plant",seed:"Seed food",nectar:"Nectar flower",hunt:"Hunting ground",near:"Found near",eats:"Food",breeds:"Nursery",spreads:"Carries its spores",grazes:"Grazes on it",hunts:"Hunting ground",wood:"Shares the wood"};
const RELW={host:3,gall:3,feed:2.5,seed:2,nectar:2,hunt:1.2,near:1,eats:2.5,breeds:3,spreads:2.5,grazes:2,hunts:1.2,wood:1.6};
function rollSpecies(g,ak,r){const m=new Date().getMonth();return pickW(g.ids,id=>{const s=sp(id);const n=ak?(s.a[ak]||0):Object.values(s.a).reduce((a,b)=>a+b,0);return (1+Math.sqrt(n))*((s.m&(1<<m))?1:.25)},r)}
function rollHost(sid,ak,r){const L=DATA.H[sid]||[];const h=pickW(L,([hid,rel])=>(RELW[rel]||1)*((ak&&sp(hid)&&sp(hid).a[ak])?3:1),r);return h?{id:h[0],rel:h[1]}:null}
let E=null;
function startEncounter(s){const r=rng(h32("enc"+s.id));const sid=rollSpecies(s.g,s.ak,r);const host=rollHost(sid,s.ak,r);
  const g=s.g;const ty=Art.TYPES.includes(g.ty)?g.ty:"tiny";
  E={s,g,sid,host,ty,pal:Art.pal(ty,g.k),mode:null,shots:0,swings:0,t:0,fx:[],bug:null,ret:null,focus:0,path:[],over:false,bg:null,hint:""};
  $("#encName").textContent=g.n;$("#encTier").innerHTML=`<span style="color:var(--t${g.t})">●</span> ${TIER[g.t]}${g.wo?" · weather special":""}${g.night?" · night only":""}`;
  const H=host&&sp(host.id);$("#encHost").innerHTML=H?`${host.rel in RELV?RELV[host.rel]:"On"} <b>${esc(H.n)}</b>${ST.hosts[H.id]?"":" · new host!"}`:"";
  $("#enc").classList.remove("hidden");$("#enc").classList.toggle("cam",!!ST.set.cam);if(ST.set.cam)startCam();
  setupCanvas();if(STAGE)STAGE.set(ty,g.k,TINY.has(ty)?.55:.46);
  if(STAGE&&STAGE.scene&&!ST.set.cam){try{const gk=groundKind(H,s.ak);STAGE.scene(H?H.id:null,neighbours(H,sid,s.ak,r),gk,GFOG[gk]);E.scene3d=true}catch(e){console.warn("scene",e);E.scene3d=false}}
  if(H&&!E.scene3d)photo(H.id,p=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{if(E)E.bg=im};im.src=p.md});E.bug=newBug();setMode(null);encHint("Choose Photo or Net");updCounts();cancelAnimationFrame(loopT);last=performance.now();loopT=requestAnimationFrame(loop);if(map)map.pause(true)}
const GFOG={R:"#b9d2c0",S:"#e3d8bc",W:"#c2cba8",O:"#e0dab4",G:"#c8dcb0",M:"#d8c4a8"};
function groundKind(H,ak){if(!H)return "O";if(H.k==="f")return {G:"G",M:"W",W:"W",L:"S",P:"O"}[H.c]||"W";return {R:"R",S:"S",W:"W",O:"O"}[H.c]||"O"}
function neighbours(H,sid,ak,r){const out=[];const want=H?H.c:null;const pool=HOST_IDS.filter(id=>{const h=sp(id);if(!h||(H&&id===H.id))return false;if(h.k!=="p")return false;if(want&&H.k==="p"&&h.c!==want)return false;return !ak||(h.a&&h.a[ak]>0)});
  const own=(DATA.H[sid]||[]).map(x=>x[0]).filter(id=>id!==(H&&H.id)&&sp(id)&&sp(id).k==="p");const src=own.concat(pool);const seen=new Set();while(out.length<4&&src.length){const i=Math.floor(r()*Math.min(src.length,own.length&&out.length<1?own.length:src.length));const id=src.splice(i,1)[0];if(!seen.has(id)){seen.add(id);out.push(id)}}return out}
function updCounts(){$("#filmN").textContent=ST.film+" film";$("#vialN").textContent=ST.vials+" vials";$("#modePhoto").disabled=ST.film<=0;$("#modeNet").disabled=ST.vials<=0}
let cv,cx,CW,CH,DPR,loopT=0,last=0;
let bgc,bgx,STAGE=null;
function setupCanvas(){cv=$("#encCanvas");bgc=$("#encBg");DPR=Math.min(2,window.devicePixelRatio||1);CW=innerWidth;CH=innerHeight;for(const c of[cv,bgc]){c.width=CW*DPR;c.height=CH*DPR}cx=cv.getContext("2d");bgx=bgc.getContext("2d");
  if(window.NC3D&&NC3D.ok){try{if(!STAGE)STAGE=NC3D.Stage($("#enc3d"));STAGE.size(CW,CH)}catch(e){STAGE=null}}}
function bugScale(){return Math.min(1.7,Math.min(CW,CH)/250)}
function newBug(){return {x:CW/2,y:CH*.48,ang:0,vx:0,vy:0,st:"rest",tm:1.2,tx:0,ty:0,fly:false,hop:0,z:0,gone:false}}
function bugThink(b,dt){const g=E.g;const sk=1+g.t*.25;b.tm-=dt;const flier=FLYT.has(E.ty),hopper=HOPT.has(E.ty);
  if(b.gone){b.x+=b.vx*dt;b.y+=b.vy*dt;return}
  if(b.st==="rest"){b.vx*=.8;b.vy*=.8;if(E.ty==="hoverfly"||E.ty==="beefly"){b.x+=Math.sin(E.t*9)*.6;b.y+=Math.cos(E.t*7)*.4;b.fly=true}else b.fly=false;
    if(b.tm<=0){b.st="move";const m=70;b.tx=m+Math.random()*(CW-2*m);b.ty=CH*.24+Math.random()*CH*.46;if(!flier&&!hopper){const a=Math.random()*Math.PI*2,d=60+Math.random()*120;b.tx=Math.max(m,Math.min(CW-m,b.x+Math.cos(a)*d));b.ty=Math.max(CH*.24,Math.min(CH*.7,b.y+Math.sin(a)*d))}
      b.tm=hopper?.35:flier?.9+Math.random()*.6:1.5+Math.random()*2;b.hop=0}}
  else{const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy);const sp0=(flier?260:hopper?420:55)*sk*(.8+Math.random()*.4);
    if(d<6||b.tm<=0){b.st="rest";b.tm=(flier?1.4:2.2)/sk*(.6+Math.random()*.9);b.fly=false;b.z=0;return}
    b.vx=dx/d*sp0;b.vy=dy/d*sp0;if(flier)b.vx+=Math.sin(E.t*11)*60;b.x+=b.vx*dt;b.y+=b.vy*dt;b.fly=flier;if(hopper){b.hop+=dt;b.z=Math.sin(Math.min(1,b.hop/.35)*Math.PI)*40}
    const ta=Math.atan2(b.vy,b.vx)+Math.PI/2;let da=ta-b.ang;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;b.ang+=da*Math.min(1,dt*(flier?8:5))}}
function moving(b){return b.st==="move"}
function loop(ts){if(!E)return;const dt=Math.min(.05,(ts-last)/1000);last=ts;E.t+=dt;const b=E.bug;bugThink(b,dt);
  if(E.mode==="photo"&&!E.over){const R=E.ret;const inside=Math.hypot(b.x-R.x,b.y-R.y)<74;E.inside=inside;E.focus+=dt*(inside?(moving(b)?.3:.85)*(1+(6*(ST.upg.lens||0)+pv("focus"))/100):-1.3);E.focus=Math.max(0,Math.min(1,E.focus))}
  draw(dt);loopT=requestAnimationFrame(loop)}
function drawBg(){const c=bgx;c.setTransform(DPR,0,0,DPR,0,0);if((ST.set.cam&&camOn)||E.scene3d){c.clearRect(0,0,CW,CH);return}
  if(E.bg){const im=E.bg;const s=Math.max(CW/im.width,CH/im.height)*1.06;const w=im.width*s,h=im.height*s;c.drawImage(im,(CW-w)/2+Math.sin(E.t*.3)*6,(CH-h)/2,w,h)}
  else{const H=E.host&&sp(E.host.id);const fung=H&&H.k==="f";const gr=c.createLinearGradient(0,0,0,CH);gr.addColorStop(0,fung?"#6a5a45":"#7fb86a");gr.addColorStop(1,fung?"#2e2418":"#2c5a2a");c.fillStyle=gr;c.fillRect(0,0,CW,CH);
    const r=rng(h32(E.s.id));for(let i=0;i<26;i++){const x=r()*CW,y=r()*CH,s=20+r()*60;c.save();c.translate(x,y);c.rotate(r()*6.28);c.fillStyle=fung?`rgba(${200+r()*40},${170+r()*40},${120+r()*40},.35)`:`rgba(${40+r()*60},${110+r()*80},${40+r()*40},.55)`;c.beginPath();c.ellipse(0,0,s*.4,s,0,0,6.283);c.fill();c.restore()}}
  const v=c.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*.3,CW/2,CH/2,Math.max(CW,CH)*.75);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.55)");c.fillStyle=v;c.fillRect(0,0,CW,CH)}
function draw(){const c=cx,b=E.bug;drawBg();const sc=bugScale();c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,CW,CH);
  const blur=E.mode==="photo"?(1-E.focus):0;
  if(!STAGE){c.save();c.translate(b.x,b.y+b.z*0);c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.ellipse(6,14+b.z*.6,34*sc,20*sc,0,0,6.283);c.fill();c.restore()}
  if(STAGE){const lift=b.fly?1.1+Math.sin(E.t*3)*.15:b.z/40*.8;STAGE.frame(b.x,b.y,lift,E.t,{moving:moving(b),flying:b.fly});const bl=Math.round(blur*7);if(E._bl!==bl){E._bl=bl;$("#enc3d").style.filter=bl?`blur(${bl}px)`:"none"}}
  else{const drawAt=(ox,oy,al)=>{c.save();c.globalAlpha=al;c.translate(b.x+ox,b.y+oy-b.z);c.rotate(b.ang);c.scale(sc,sc);Art.drawBug(c,E.ty,E.pal,E.t,{fly:b.fly,mv:moving(b)?1:.15,glow:isNight()});c.restore()};
  if(blur>.05){const o=blur*9;drawAt(-o,0,.35);drawAt(o,o*.5,.35);drawAt(0,-o,.35)}else drawAt(0,0,1)}
  if(E.mode==="photo"&&!E.over){const R=E.ret;const col=E.focus>.85?"#7CFC6a":E.focus>.6?"#c6e85a":E.focus>.35?"#f2c12e":"#ff7a5a";
    c.strokeStyle=col;c.lineWidth=4;const s=88,k=26;c.beginPath();for(const [sx,sy] of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.moveTo(R.x+sx*s,R.y+sy*(s-k));c.lineTo(R.x+sx*s,R.y+sy*s);c.lineTo(R.x+sx*(s-k),R.y+sy*s)}c.stroke();
    c.lineWidth=6;c.strokeStyle="rgba(255,255,255,.25)";c.beginPath();c.arc(R.x,R.y,s+16,-Math.PI/2,Math.PI*1.5);c.stroke();c.strokeStyle=col;c.beginPath();c.arc(R.x,R.y,s+16,-Math.PI/2,-Math.PI/2+Math.PI*2*E.focus);c.stroke();
    c.fillStyle="#fff";c.font="700 13px -apple-system,sans-serif";c.textAlign="center";c.fillText(E.focus>.85?"PERFECT FOCUS":"FOCUS "+Math.round(E.focus*100)+"%",R.x,R.y-s-26)}
  if(E.mode==="net"&&E.path.length>1){const P=E.path;c.lineCap="round";for(let i=1;i<P.length;i++){const a=(i/P.length);c.strokeStyle=`rgba(255,255,255,${a*.8})`;c.lineWidth=30*a;c.beginPath();c.moveTo(P[i-1].x,P[i-1].y);c.lineTo(P[i].x,P[i].y);c.stroke()}
    const e=P[P.length-1];c.strokeStyle="#7a4a2a";c.lineWidth=5;c.beginPath();c.arc(e.x,e.y,34,0,6.283);c.stroke();c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(e.x+i*12,e.y-32);c.lineTo(e.x+i*12,e.y+32);c.stroke();c.beginPath();c.moveTo(e.x-32,e.y+i*12);c.lineTo(e.x+32,e.y+i*12);c.stroke()}}
  for(const f of E.fx){f.t-=1/60;if(f.k==="flash"){c.fillStyle=`rgba(255,255,255,${Math.max(0,f.t*3)})`;c.fillRect(0,0,CW,CH)}if(f.k==="txt"){c.fillStyle=f.col;c.font="900 30px -apple-system,sans-serif";c.textAlign="center";c.globalAlpha=Math.max(0,Math.min(1,f.t*2));c.fillText(f.s,CW/2,CH*.36-(1-f.t)*30);c.globalAlpha=1}}
  E.fx=E.fx.filter(f=>f.t>0)}
function encHint(t){$("#encHint").textContent=t}
function setMode(m){if(!E)return;E.mode=m;$("#modePhoto").classList.toggle("on",m==="photo");$("#modeNet").classList.toggle("on",m==="net");$("#shutter").classList.toggle("hidden",m!=="photo");
  $("#modeNet").classList.toggle("hidden",m==="photo");$("#modePhoto").classList.toggle("hidden",m==="net");
  if(m==="photo"){E.ret={x:CW/2,y:CH*.48};E.focus=0;encHint("Drag anywhere to aim. Hold the bug in the frame until it's sharp, then tap the shutter.")}
  if(m==="net")encHint("Swipe the net right through the bug!");
  if(!m){$("#modeNet").classList.remove("hidden");$("#modePhoto").classList.remove("hidden");$("#shutter").classList.add("hidden")}}
function encBack(){if(E&&E.mode&&!E.over){setMode(null);encHint("Choose Photo or Net")}else endEncounter()}
let ptr=null;
function initEncInput(){const el=$("#encCanvas");
  el.addEventListener("pointerdown",e=>{if(!E||E.over)return;ptr={x:e.clientX,y:e.clientY,t:performance.now()};if(E.mode==="net")E.path=[{x:e.clientX,y:e.clientY,t:performance.now()}];el.setPointerCapture(e.pointerId)});
  el.addEventListener("pointermove",e=>{if(!E||!ptr||E.over)return;if(E.mode==="photo"){E.ret.x=Math.max(40,Math.min(CW-40,E.ret.x+(e.clientX-ptr.x)*1.15));E.ret.y=Math.max(90,Math.min(CH-180,E.ret.y+(e.clientY-ptr.y)*1.15))}
    if(E.mode==="net"){E.path.push({x:e.clientX,y:e.clientY,t:performance.now()});if(E.path.length>24)E.path.shift()}ptr.x=e.clientX;ptr.y=e.clientY});
  const up=()=>{if(!E||!ptr)return;ptr=null;if(E.mode==="net"&&!E.over)netSwing()};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up)}
function shoot(){if(!E||E.over||E.mode!=="photo")return;if(ST.film<=0){toast("Out of film. Survey a stop for more.");return}if(Math.random()>=pv("film")/100)ST.film--;E.shots++;updCounts();save();
  E.fx.push({k:"flash",t:.35});let q=E.focus*100-(moving(E.bug)?15:0)+(Math.random()*8-4);if(!E.inside)q=Math.min(q,15);else q*=1+pv("photo")/100;q=Math.max(0,Math.min(100,q));
  if(q>=40){const lab=q>=88?"Excellent!":q>=68?"Great!":"Nice!";E.fx.push({k:"txt",s:lab,col:"#fff",t:1});E.over=true;setTimeout(()=>success("photo",q),650)}
  else{E.fx.push({k:"txt",s:"Too blurry",col:"#ffb0a0",t:1});E.focus*=.3;missed()}}
function netSwing(){const P=E.path;if(P.length<3){return}const len=P.reduce((a,p,i)=>i?a+Math.hypot(p.x-P[i-1].x,p.y-P[i-1].y):0,0);if(len<70){E.path=[];return}
  const b=E.bug;let md=1e9;for(let i=1;i<P.length;i++){md=Math.min(md,segD(b.x,b.y-b.z,P[i-1].x,P[i-1].y,P[i].x,P[i].y))}E.swings++;
  const hitR=48*bugScale()+(TINY.has(E.ty)?8:0);const chance=Math.min(.98,[.93,.84,.72,.6][E.g.t]*(b.fly&&moving(b)?.85:1)*(1+(4*(ST.upg.net||0)+pv("netC"))/100));
  setTimeout(()=>{if(E)E.path=[]},250);
  if(md<hitR&&Math.random()<chance){if(ST.vials<=0){toast("No vials left!");return}if(Math.random()>=pv("vial")/100)ST.vials--;updCounts();save();E.fx.push({k:"txt",s:"Netted!",col:"#fff",t:1});E.over=true;setTimeout(()=>success("net",70),650)}
  else{E.fx.push({k:"txt",s:md<hitR?"It slipped out!":"Missed!",col:"#ffb0a0",t:1});missed()}}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay;const l=dx*dx+dy*dy||1;let t=((px-ax)*dx+(py-ay)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))}
function missed(){const b=E.bug;b.st="move";b.tm=0;bugThink(b,0);const p=[.06,.1,.16,.22][E.g.t]+(FLYT.has(E.ty)?.06:0)+(E.shots+E.swings>4?.1:0);const pc=p*(1-pv("calm")/100);
  if(Math.random()<pc){E.over=true;b.gone=true;const a=Math.random()*Math.PI*2;b.vx=Math.cos(a)*700;b.vy=-Math.abs(Math.sin(a))*700-200;b.fly=true;encHint("");
    setTimeout(()=>{fled();},900)}}
function fled(){if(!E)return;ST.done[E.s.id]=now();save();const g=E.g;endEncounter();refreshSpawns(true);modal(`<div style="font-size:48px">💨</div><h2>It got away!</h2><p class="p">The ${esc(g.n.toLowerCase())} took off. Keep walking. There are more out there.</p><button class="btn" data-close>OK</button>`)}
function endEncounter(){cancelAnimationFrame(loopT);if(map)map.pause(false);E=null;if(STAGE)STAGE.clear();$("#enc3d").style.filter="none";$("#enc").classList.add("hidden");stopCam()}
let camStream=null,camOn=false;async function startCam(){try{camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});const v=$("#encVideo");v.srcObject=camStream;await v.play();camOn=true}catch(e){camOn=false;$("#enc").classList.remove("cam")}}
function stopCam(){camOn=false;if(camStream){camStream.getTracks().forEach(t=>t.stop());camStream=null}}

/* ---------- catching */
function stars(q){return q>=88?3:q>=68?2:1}
function success(how,q){const e=E;const g=e.g,sid=e.sid,H=e.host;endEncounter();ST.done[e.s.id]=now();
  const newG=!ST.caught[g.k];const C=ST.caught[g.k]||(ST.caught[g.k]={n:0,first:now(),sp:{}});C.n++;const newS=!C.sp[sid];const R=C.sp[sid]||(C.sp[sid]={n:0,best:0,photo:0,net:0,first:now(),hosts:{}});
  R.n++;R[how]++;if(how==="photo")R.best=Math.max(R.best,q);let newH=false;if(H){R.hosts[H.id]=1;newH=!ST.hosts[H.id];const HL=ST.hosts[H.id]||(ST.hosts[H.id]={n:0,first:now(),bugs:{}});HL.n++;HL.bugs[sid]=(HL.bugs[sid]||0)+1;HL.rel=H.rel}
  ST.catches++;ST.log.unshift({sid,g:g.k,h:H&&H.id,how,q:Math.round(q),t:now(),ak:e.s.ak});ST.log=ST.log.slice(0,60);
  let xp=100+[0,50,150,300][g.t]+(how==="photo"?(q>=88?100:q>=68?50:0):0);const bonus=[];if(newG){xp+=500;bonus.push("New group +500")}if(newS){xp+=250;bonus.push("New species +250")}if(newH){xp+=150*(1+pv("host")/100);bonus.push("New host +"+Math.round(150*(1+pv("host")/100)))}
  const night=isNight(),wx=curWx();const mult=1+(pv("xpAll")+pv("xpC",g.c)+pv("wx",wx)+(night?pv("night"):0))/100;if(mult>1.001){bonus.push(`${GI[ST.pet].n} buddy +${Math.round((mult-1)*100)}%`)}xp=Math.round(xp*mult);
  const coins=addCoins([10,15,25,40][g.t]+pv("coinC"));const smp=1+Math.round(pv("sample"))+(ST.pet===g.k?1:0);addSamples(g.k,smp);bonus.push(`🪙 ${coins}`,`🧬 ${smp} sample${smp>1?"s":""}`);
  stat(how);if(how==="photo"&&q>=68)stat("great");if(how==="photo"&&q>=88)stat("perfect");if(night)stat("night");ST.stats.wx[wx]=1;
  track("catch");track(how);if(how==="photo"&&q>=68)track("great");if(g.t>=1)track("tier1");if(g.t>=2)track("tier2");if(ROLE[g.k])track("role:"+ROLE[g.k]);if(newS)track("newsp");if(H&&!ST.ch.dh[H.id]){ST.ch.dh[H.id]=1;track("hosts")}checkMiles();
  const ul=checkUnlocks();save();refreshSpawns(true);
  const S=sp(sid),HS=H&&sp(H.id);
  modal(`<h2>${how==="photo"?"Photographed!":"Netted!"}</h2><div class="photo" id="resPh"><img class="art" src="${Art.bugIcon(e.ty,g.k,160)}">${how==="photo"?`<span class="stamp">${"★".repeat(stars(q))} ${q>=88?"Excellent":q>=68?"Great":"Nice"}</span>`:`<span class="stamp">Netted</span>`}</div>
   <b style="font-size:20px">${esc(S.n)}</b>${S.n!==S.s?`<div><i>${esc(S.s)}</i></div>`:""}<div class="chips" style="justify-content:center;margin-top:6px"><span class="chip t${g.t}">${esc(g.n)}</span><span class="chip t${g.t}">${TIER[g.t]}</span></div>
   ${HS?`<div class="hostline"><div class="th" id="resHost"></div><div><b>${esc(HS.n)}</b><i>${esc(HS.s)}</i><div style="font-size:12px;font-weight:700;color:${newH?"#c0392b":"var(--moss)"}">${esc(RELB[H.rel]||"Found on")} · ${newH?"NEW host logged!":"host logged"}</div></div></div>`:""}
   <div class="reward"><span class="hl">+${xp} XP</span>${bonus.map(b=>`<span>${esc(b)}</span>`).join("")}</div>
   <button class="btn" id="resCard">See card</button><button class="btn sec" data-close>Continue</button>`);
  bgPhoto($("#resPh"),sid,"md");if(HS)bgPhoto($("#resHost"),H.id,"sq");
  $("#resCard").onclick=()=>{closeModal();openSheet(()=>speciesView(sid))};
  addXP(xp);for(const u of ul)queueModal(()=>modalUnlock(u))}
function modalUnlock(g){modal(`<div class="photo" style="background:radial-gradient(circle,#fffbe6,#f2e3a8)"><img class="art" src="${Art.bugIcon(g.ty,g.k,160)}"></div><h2>New spawn unlocked!</h2><p class="p"><b>${esc(g.n)}</b> can now appear on the map.</p><p class="p" style="color:var(--mute)">${esc(g.u.txt)} ✓</p>${g.wo?`<p class="p">Look for them when it's ${g.wo.w.map(w=>WX[w].n.toLowerCase()).join(" or ")}.</p>`:""}<button class="btn" data-close>Awesome</button>`)}
function modalLevel(L){modal(`<div style="font-size:60px">🎖️</div><h2>Level ${L}!</h2><p class="p">${esc(rank(L))}</p><div class="reward"><span>+10 film</span><span>+5 vials</span><span>+1 sugar bait</span></div><button class="btn" data-close>Nice</button>`)}

/* ---------- modal + toast */
const MQ=[];function queueModal(f){MQ.push(f);if($("#modal").classList.contains("hidden"))nextModal()}
function nextModal(){const f=MQ.shift();if(f)f()}
function modal(html){$("#modalCard").innerHTML=html;$("#modal").classList.remove("hidden");$("#modalCard").querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal)}
function closeModal(){$("#modal").classList.add("hidden");setTimeout(nextModal,200)}
let toastT=0;function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),2600)}
let banT=0;function showBanner(t,ms){const b=$("#banner");b.textContent=t;b.classList.remove("hidden");clearTimeout(banT);banT=setTimeout(()=>b.classList.add("hidden"),ms||4000)}

/* ---------- sheets */
const stack=[];
function openSheet(view){stack.push(view);renderSheet()}
function renderSheet(){const v=stack[stack.length-1];if(map)map.pause(!!v||!!E);if(!v){$("#sheet").classList.add("hidden");return}const r=v();$("#sheetTitle").textContent=r.title;$("#sheetBody").innerHTML=r.html;$("#sheet").classList.remove("hidden");$("#sheetBack").style.visibility=stack.length>1?"visible":"hidden";
  $("#sheetBody").scrollTop=0;if(r.wire)r.wire($("#sheetBody"))}
function sheetBack(){stack.pop();renderSheet()}
function closeSheet(){stack.length=0;renderSheet()}
function wireLinks(root){root.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>openSheet(()=>groupView(b.dataset.g)));root.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>openSheet(()=>speciesView(+b.dataset.s)));
  root.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>openSheet(()=>hostView(+b.dataset.h)));root.querySelectorAll("[data-ph]").forEach(el=>bgPhoto(el,+el.dataset.ph,el.dataset.sz||"sq"))}
let bagTab="all",bagOrd="all";
function bagView(){const tot=G.length,got=G.filter(g=>ST.caught[g.k]).length,spn=caughtSpecies().length,allsp=G.reduce((a,g)=>a+g.ids.length,0);
  const of=ORDERS.find(o=>o[0]===bagOrd);let list=G.filter(g=>!of[2]||of[2](g));
  if(bagTab==="got")list=list.filter(g=>ST.caught[g.k]);if(bagTab==="miss")list=list.filter(g=>!ST.caught[g.k]&&!isLocked(g));if(bagTab==="lock")list=list.filter(g=>isLocked(g));
  const cells=list.map(g=>{const C=ST.caught[g.k];const best=C?Object.entries(C.sp).sort((a,b)=>b[1].n-a[1].n)[0][0]:null;const L=isLocked(g);
    return `<button class="cell${C?"":L?" lock":" miss"}" data-g="${g.k}"><div class="ph" ${best?`data-ph="${best}"`:""}><img class="art" src="${Art.bugIcon(g.ty,g.k,96)}"></div><span class="no">#${String(g.no).padStart(3,"0")}</span><span class="tb tb${g.t}"></span>${L?`<span class="lk">🔒</span>`:g.egg?`<span class="lk">🥚</span>`:g.k===ST.pet?`<span class="lk">⭐</span>`:""}
     <div class="nm">${C||!L?esc(g.n):"???"}</div><div class="ct">${C?`${Object.keys(C.sp).length}/${g.ids.length} species`:L?"Locked":`${g.ids.length} species`}</div></button>`}).join("");
  return {title:"Bag",html:`<div class="summary"><div class="stat"><b>${got}/${tot}</b><span>groups</span></div><div class="stat"><b>${spn}/${allsp}</b><span>species</span></div><div class="stat"><b>${ST.catches}</b><span>catches</span></div></div>
   <div class="tabs">${[["all","All"],["got","Caught"],["miss","Still to find"],["lock","Locked"]].map(([k,n])=>`<button class="tab${bagTab===k?" on":""}" data-tab="${k}">${n}</button>`).join("")}</div>
   <div class="tabs">${ORDERS.map(([k,n])=>`<button class="tab${bagOrd===k?" on":""}" data-ord="${k}">${n}</button>`).join("")}</div>
   ${list.length?`<div class="grid">${cells}</div>`:`<div class="empty">Nothing here yet.</div>`}`,
   wire:r=>{wireLinks(r);r.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{bagTab=b.dataset.tab;renderSheet()});r.querySelectorAll("[data-ord]").forEach(b=>b.onclick=()=>{bagOrd=b.dataset.ord;renderSheet()})}}}
function monthsHtml(m){const n=new Date().getMonth();return `<div class="months">${MON.map((x,i)=>`<span class="${m&(1<<i)?"on":""}${i===n?" now":""}">${x[0]}</span>`).join("")}</div>`}
function bestWx(c){return Object.keys(WXM).sort((a,b)=>WXM[b][c]-WXM[a][c]).slice(0,2)}
function areaList(a){const e=Object.entries(a).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);return e.length?e.map(([k,n])=>`<span class="chip">${esc(AREA[k].short||AREA[k].name)} · ${n}</span>`).join(""):`<span class="chip">Few local records yet</span>`}
function groupView(k){const g=GI[k];const C=ST.caught[k];const L=isLocked(g);const top=sp(g.ids[0]);const best=C?Object.entries(C.sp).sort((a,b)=>b[1].n-a[1].n)[0][0]:null;
  const [ua,ub]=uProgress(g.u);
  const rows=g.ids.map(id=>{const s=sp(id);const R=C&&C.sp[id];return `<button class="row${R?"":" miss"}" data-s="${id}" style="width:100%;text-align:left"><div class="th" ${R?`data-ph="${id}"`:""}><img src="${Art.bugIcon(g.ty,g.k,64)}"></div><div class="tx"><b>${esc(s.n)}</b><i>${s.n!==s.s?esc(s.s):esc(s.f)}</i>${R?`<small>Caught ×${R.n}${R.best?` · best ${"★".repeat(stars(R.best))}`:""}</small>`:`<small style="color:var(--mute)">Not found yet</small>`}</div></button>`}).join("");
  const v3=window.NC3D&&NC3D.ok&&!(L&&!C);
  return {title:`#${String(g.no).padStart(3,"0")} ${L&&!C?"Locked":g.n}`,html:`<div class="hero${v3?" v3":""}" id="gHero" ${best&&!v3?`data-ph="${best}" data-sz="md"`:""} style="background-color:#e3dcc4">${v3?"":`<img class="art" src="${Art.bugIcon(g.ty,g.k,200)}" style="${L&&!C?"filter:brightness(0) opacity(.2)":""}">`}<div class="cap"><b>${esc(g.n)}</b><i>${g.r==="genus"?`Genus ${esc(g.k)} · ${esc(g.f)}`:`Family ${esc(g.f)}`} · ${esc(top.o)}</i></div></div>
   <div class="chips"><span class="chip t${g.t}">${TIER[g.t]}</span><span class="chip">${esc(CATN[g.c]||"")}</span>${g.wo?`<span class="chip wx">Only when ${g.wo.w.map(w=>WX[w].n.toLowerCase()).join("/")}</span>`:""}${g.night?`<span class="chip wx">Night only</span>`:""}${g.u?`<span class="chip ${L?"lock":""}">${L?"🔒 Locked":"🔓 Unlocked"}</span>`:""}${g.egg?`<span class="chip">🥚 Hatches from eggs only</span>`:""}${roleChip(k)}</div>
   ${C?buddyCard(k):`<div class="card"><h3>${GM.ROLEI[ROLE[k]]} Buddy passive: ${esc(PASS[k].n)}</h3><p class="p">${esc(PASS[k].d)}. Catch one to make it your buddy.</p></div>`}
   ${g.u?`<div class="card"><h3>${L?"How to unlock":"Unlocked by"}</h3><p class="p">${esc(g.u.txt)}</p><div class="bar"><i style="width:${ub?ua/ub*100:0}%"></i></div><small>${ua}/${ub}</small></div>`:""}
   ${g.wo?`<div class="card"><h3>Weather special</h3><p class="p">${esc(g.wo.why)}</p></div>`:""}
   <div class="card"><h3>About this group</h3><p class="p">${esc(top.fd)}</p>${top.w?`<p class="p"><b>Where:</b> ${esc(top.w)}</p>`:""}<p class="p"><b>Best weather:</b> ${bestWx(g.c).map(w=>WX[w].i+" "+WX[w].n).join(", ")}</p><h3 style="margin-top:10px">Active months</h3>${monthsHtml(g.mask)}</div>
   <div class="card"><h3>Species (${C?Object.keys(C.sp).length:0}/${g.ids.length} found)</h3>${rows}</div>
   <div class="card"><h3>Local records by area</h3><div class="chips">${areaList(g.a)}</div></div>`,wire:r=>{wireLinks(r);wireBuddy(r);if(v3)NC3D.viewer(r.querySelector("#gHero"),g.ty,g.k)}}}
function speciesView(id){const s=sp(id);const g=SG[id];const R=ST.caught[g.k]&&ST.caught[g.k].sp[id];const hosts=DATA.H[id]||[];
  const hrows=hosts.map(([hid,rel])=>{const h=sp(hid);if(!h)return "";const got=!!ST.hosts[hid];return `<button class="row${got?"":" miss"}" data-h="${hid}" style="width:100%;text-align:left"><div class="th" data-ph="${hid}">${h.k==="f"?"🍄":"🌿"}</div><div class="tx"><b>${esc(h.n)}</b><i>${esc(h.s)}</i><small>${esc(RELB[rel]||rel)}${got?" · logged":""}</small></div></button>`}).join("");
  return {title:s.n,html:`<div class="hero" data-ph="${id}" data-sz="md"><img class="art" src="${Art.bugIcon(g.ty,g.k,200)}"><span class="att" id="att"></span><div class="cap"><b>${esc(s.n)}</b><i>${s.n!==s.s?esc(s.s):esc(s.f)}</i></div></div>
   <div class="chips"><button class="chip t${g.t}" data-g="${g.k}">${esc(g.n)} ›</button><span class="chip">${esc(s.f)}</span><span class="chip">${esc(s.o)}</span><span class="chip">${esc(CATN[s.c]||"")}</span></div>
   ${R?`<div class="card"><h3>Your record</h3><dl class="kv"><dt>Caught</dt><dd>${R.n} time${R.n>1?"s":""} (${R.photo} photo, ${R.net} net)</dd>${R.best?`<dt>Best photo</dt><dd>${"★".repeat(stars(R.best))} ${Math.round(R.best)}%</dd>`:""}<dt>First found</dt><dd>${new Date(R.first).toLocaleDateString()}</dd></dl></div>`:`<div class="card"><p class="p" style="margin:0">You haven't found this species yet.</p></div>`}
   <div class="card"><h3>About</h3><p class="p">${esc(s.ab||s.fd)}</p>${s.fd&&s.ab?`<p class="p"><b>Role:</b> ${esc(s.fd)}</p>`:""}${s.w?`<p class="p"><b>Where to look:</b> ${esc(s.w)}</p>`:""}${s.tip?`<p class="p"><b>Tip:</b> ${esc(s.tip)}</p>`:""}<h3 style="margin-top:10px">Active months</h3>${monthsHtml(s.m)}</div>
   <div class="card"><h3>Plants & fungi it uses (${hosts.length})</h3>${hrows||`<p class="p">No host links yet.</p>`}</div>
   <div class="card"><h3>Local records</h3><div class="chips">${areaList(s.a)}</div><div class="links"><a href="https://www.inaturalist.org/taxa/${id}" target="_blank" rel="noopener">iNaturalist ›</a><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(s.s.replace(/ /g,"_"))}" target="_blank" rel="noopener">Wikipedia ›</a></div></div>`,
   wire:r=>{wireLinks(r);const hv=r.querySelector("#hHero");if(hv)try{NCHost.viewer(hv,id)}catch(e){hv.remove()}photo(id,p=>{const a=r.querySelector("#att");if(a)a.textContent=p.att||""})}}}
let hostTab="all";
function hostLogView(){const L=HOST_IDS.filter(id=>hostTab==="all"||sp(id).k===hostTab);const got=L.filter(id=>ST.hosts[id]);const miss=L.filter(id=>!ST.hosts[id]).sort((a,b)=>HOSTS[b].length-HOSTS[a].length);
  const cell=(id,g)=>{const h=sp(id);return `<button class="cell${g?"":" miss"}" data-h="${id}"><div class="ph h3d"><img data-hi="${id}" class="${g?"":"sil"}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""></div><div class="nm">${esc(h.n)}</div><div class="ct">${g?`${Object.keys(ST.hosts[id].bugs).length} bug${Object.keys(ST.hosts[id].bugs).length>1?"s":""} found`:`${HOSTS[id].length} bugs use it`}</div></button>`};
  return {title:"Host Log",html:`<div class="summary"><div class="stat"><b>${HOST_IDS.filter(i=>ST.hosts[i]&&sp(i).k==="p").length}</b><span>plants logged</span></div><div class="stat"><b>${HOST_IDS.filter(i=>ST.hosts[i]&&sp(i).k==="f").length}</b><span>fungi logged</span></div><div class="stat"><b>${HOST_IDS.length}</b><span>possible hosts</span></div></div>
   <p class="p" style="color:var(--mute)">Every bug you catch is found on a real native plant or fungus it uses. Each one gets logged here with its info card.</p>
   <div class="tabs">${[["all","All"],["p","Plants"],["f","Fungi & lichens"]].map(([k,n])=>`<button class="tab${hostTab===k?" on":""}" data-tab="${k}">${n}</button>`).join("")}</div>
   ${got.length?`<h3 style="color:var(--forest);margin:6px 2px">Logged</h3><div class="grid">${got.map(id=>cell(id,1)).join("")}</div>`:""}
   <h3 style="color:var(--forest);margin:14px 2px 6px">Still to find</h3><div class="grid">${miss.slice(0,150).map(id=>cell(id,0)).join("")}</div>${miss.length>150?`<p class="p" style="text-align:center;color:var(--mute)">+${miss.length-150} more</p>`:""}`,
   wire:r=>{wireLinks(r);if(window.NCHost)NCHost.lazy(r,64);r.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{hostTab=b.dataset.tab;renderSheet()})}}}
function hostView(id){const h=sp(id);const HL=ST.hosts[id];const users=(HOSTS[id]||[]).slice().sort((a,b)=>(RELW[b[1]]||1)-(RELW[a[1]]||1));
  const rows=users.map(([bid,rel])=>{const b=sp(bid),g=SG[bid];const got=ST.caught[g.k]&&ST.caught[g.k].sp[bid];const here=HL&&HL.bugs[bid];return `<button class="row${got?"":" miss"}" data-s="${bid}" style="width:100%;text-align:left"><div class="th" ${got?`data-ph="${bid}"`:""}><img src="${Art.bugIcon(g.ty,g.k,64)}"></div><div class="tx"><b>${esc(b.n)}</b><i>${b.n!==b.s?esc(b.s):esc(b.f)}</i><small>${esc(RELB[rel]||rel)}${here?" · you found it here":""}</small></div></button>`}).join("");
  const hc=(HCAT[h.k]||{})[h.c]||"";
  return {title:h.n,html:`<div class="hero" data-ph="${id}" data-sz="md" style="font-size:80px">${h.k==="f"?"🍄":"🌿"}<span class="att" id="att"></span><div class="cap"><b>${esc(h.n)}</b><i>${esc(h.s)} · ${esc(h.f)}</i></div></div>
   ${window.NCHost&&NC3D.ok?`<div class="host3d" id="hHero"><span class="drag">Drag to turn</span></div>`:""}
   <div class="chips"><span class="chip">${h.k==="f"?"Fungus or lichen":"Native plant"}</span>${hc?`<span class="chip">${esc(hc)}</span>`:""}${HL?`<span class="chip t0">Logged ${new Date(HL.first).toLocaleDateString()}</span>`:`<span class="chip lock">Not logged yet</span>`}</div>
   <div class="card"><h3>About</h3><p class="p">${esc(h.ab||h.fd)}</p>${h.fd&&h.ab?`<p class="p"><b>Type:</b> ${esc(h.fd)}</p>`:""}${h.w?`<p class="p"><b>Where:</b> ${esc(h.w)}</p>`:""}${h.tip?`<p class="p"><b>Tip:</b> ${esc(h.tip)}</p>`:""}<h3 style="margin-top:10px">Seen in months</h3>${monthsHtml(h.m)}</div>
   <div class="card"><h3>Bugs that use it (${users.length})</h3>${rows}</div>
   <div class="card"><h3>Local records</h3><div class="chips">${areaList(h.a)}</div><div class="links"><a href="https://www.inaturalist.org/taxa/${id}" target="_blank" rel="noopener">iNaturalist ›</a><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(h.s.replace(/ /g,"_"))}" target="_blank" rel="noopener">Wikipedia ›</a></div></div>`,
   wire:r=>{wireLinks(r);const hv=r.querySelector("#hHero");if(hv)try{NCHost.viewer(hv,id)}catch(e){hv.remove()}photo(id,p=>{const a=r.querySelector("#att");if(a)a.textContent=p.att||""})}}}
function notesView(){const L=level();const a=LV(L),b=LV(L+1);const wx=curWx();const night=isNight();
  const out=G.filter(g=>g.wo&&g.wo.w.includes(wx)&&!isLocked(g));const boosts=Object.entries(WXM[wx]).filter(x=>x[1]>=1.3).sort((x,y)=>y[1]-x[1]);
  const locks=G.filter(g=>g.u).sort((x,y)=>(!!ST.unlocked[x.k])-(!!ST.unlocked[y.k]));
  const sw=(k,on,t,s)=>`<div class="setrow"><div>${t}<small>${s}</small></div><button class="sw${on?" on":""}" data-sw="${k}"></button></div>`;
  return {title:"Field Notes",html:`<div class="card" style="display:flex;gap:14px;align-items:center"><div class="lvl" style="width:60px;height:60px;font-size:24px">${L}</div><div style="flex:1"><b style="font-size:17px">${esc(rank(L))}</b><div class="bar"><i style="width:${Math.min(100,(ST.xp-a)/(b-a)*100)}%"></i></div><small>${ST.xp.toLocaleString()} XP · ${(b-ST.xp).toLocaleString()} to level ${L+1}</small></div></div>
   <div class="summary"><div class="stat"><b>${fmtD(ST.dist)}</b><span>walked</span></div><div class="stat"><b>${caughtSpecies().length}</b><span>species</span></div><div class="stat"><b>${Object.keys(ST.hosts).length}</b><span>hosts</span></div><div class="stat"><b>${ST.surveys}</b><span>surveys</span></div></div>
   <div class="card"><h3>Field kit</h3><dl class="kv"><dt>📷 Film</dt><dd>${ST.film}</dd><dt>🧪 Vials</dt><dd>${ST.vials}</dd><dt>🍯 Sugar bait</dt><dd>${ST.bait}${ST.baitUntil>now()?` (active, ${Math.ceil((ST.baitUntil-now())/60e3)} min left)`:""}</dd></dl>
     <button class="btn" id="useBait" ${ST.bait<1||ST.baitUntil>now()?"disabled style='opacity:.5'":""}>Set out sugar bait (30 min)</button><p class="p" style="color:var(--mute);font-size:12px">Survey stops on the map for film, vials and bait. Film and vials top up each day too.</p></div>
   <div class="card"><h3>${wxIcon()} Weather: ${WX[wx].n}${night?" · Night":""}</h3><p class="p">${esc(WX[wx].d)}</p>
     <div class="chips">${boosts.map(([c,m])=>`<span class="chip wx">${esc(CATN[c])} ×${m}</span>`).join("")}${night?`<span class="chip wx">Night bugs ×3</span>`:""}</div>
     ${out.length?`<p class="p" style="margin-top:8px"><b>Weather specials out now:</b> ${out.map(g=>esc(g.n)).join(", ")}</p>`:""}<small style="color:var(--mute)">${ST.set.wx!=="auto"?"Manual weather (test mode)":W.src==="none"?"Live weather not loaded yet":`Live from ${W.src}${W.at?", "+new Date(W.at).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}):""}`}</small></div>
   <div class="card"><h3>Unlockable spawns (${locks.filter(g=>ST.unlocked[g.k]).length}/${locks.length})</h3>${locks.map(g=>{const [x,y]=uProgress(g.u);const u=!!ST.unlocked[g.k];return `<button class="row" data-g="${g.k}" style="width:100%;text-align:left"><div class="th"><img src="${Art.bugIcon(g.ty,g.k,64)}" style="${u?"":"filter:brightness(0) opacity(.25)"}"></div><div class="tx"><b>${u?esc(g.n):"???"}</b><i>${esc(g.u.txt)}</i><div class="bar"><i style="width:${y?x/y*100:0}%"></i></div></div><span class="st">${u?"✓":x+"/"+y}</span></button>`}).join("")}</div>
   <div class="card"><h3>Settings</h3>${sw("cam",ST.set.cam,"Camera background","Show your real camera behind bugs during catches")}${sw("demo",ST.set.demo,"Walk by tapping the map","Test mode for trying the game at home")}
     <div class="setrow"><div>Units</div><select id="setUnits"><option value="mi">Miles / feet</option><option value="km">Kilometers / meters</option></select></div>
     <div class="setrow"><div>Weather<small>Auto uses live weather. Others are for testing.</small></div><select id="setWx"><option value="auto">Auto (live)</option>${Object.keys(WX).map(k=>`<option value="${k}">${WX[k].n}</option>`).join("")}</select></div>
     <div style="margin-top:8px"><button class="btn sec" id="bkOut">Save a backup</button><button class="btn sec" id="bkIn">Restore backup</button><button class="btn sec" id="reset" style="color:#a02020">Reset progress</button></div></div>
   <div class="card"><h3>About</h3><p class="p">Native Catch uses ${MAPG.length} map groups and ${EGGG.length} egg-only groups covering ${G.reduce((a,g)=>a+g.ids.length,0)} native arthropod species and ${HOST_IDS.length} native host plants and fungi, from iNaturalist records in your 7 Valley areas. Host links come from your Field Journal. Species photos are from iNaturalist contributors. Live weather is from Open-Meteo. Map data © OpenStreetMap contributors, tiles from openstreetmap.org.</p></div>`,
   wire:r=>{wireLinks(r);r.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>{const k=b.dataset.sw;ST.set[k]=!ST.set[k];save();if(k==="demo"){if(ST.set.demo){showBanner("Test mode: tap the map to walk there",5000);if(!pos)setPos([34.2400,-118.5291])}}renderSheet()});
     const u=r.querySelector("#setUnits");u.value=ST.set.units;u.onchange=()=>{ST.set.units=u.value;save();renderSheet();renderNearby()};
     const w=r.querySelector("#setWx");w.value=ST.set.wx;w.onchange=()=>{ST.set.wx=w.value;save();onWeather(true);renderSheet()};
     const ub=r.querySelector("#useBait");if(ub)ub.onclick=()=>{if(ST.bait<1)return;ST.bait--;ST.baitUntil=now()+30*60e3*(1+pv("bait")/100);save();refreshSpawns(true);toast("🍯 Sugar bait set out. Bugs are drawn to you for 30 minutes.");renderSheet()};
     r.querySelector("#bkOut").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(ST)],{type:"application/json"}));a.download="native-catch-backup-"+new Date().toISOString().slice(0,10)+".json";a.click()};
     r.querySelector("#bkIn").onclick=()=>{const i=document.createElement("input");i.type="file";i.accept="application/json,.json";i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());if(!j||j.v!==1)throw 0;ST=Object.assign({},DEF,j);ST.set=Object.assign({},DEF.set,j.set||{});save();poolCache={};renderHud();refreshSpawns(true);renderSheet();toast("Backup restored")}catch(e){toast("That file isn't a Native Catch backup")}};i.click()};
     r.querySelector("#reset").onclick=()=>{modal(`<h2>Reset all progress?</h2><p class="p">This clears your bag, host log, level and items. It can't be undone unless you saved a backup.</p><button class="btn" id="rsYes" style="background:#a02020">Reset</button><button class="btn sec" data-close>Cancel</button>`);$("#rsYes").onclick=()=>{const set=ST.set;ST=JSON.parse(JSON.stringify(DEF));ST.set=set;ST.started=true;localStorage.setItem("nc_save",JSON.stringify(ST));poolCache={};closeModal();renderHud();refreshSpawns(true);renderSheet()}}}}}

/* ---------- weather effects */
const FX=(function(){const c=$("#fx");const x=c.getContext("2d");let st="clear",night=false,P=[],flash=0,nextFlash=0,raf=0,lastT=0,w=0,h=0;
  function size(){w=innerWidth;h=innerHeight;c.width=w;c.height=h}addEventListener("resize",size);size();
  function set(s,n){if(s===st&&n===night&&P.length)return;st=s;night=n;P=[];const N=s==="rainy"?110:s==="storming"?200:s==="foggy"?7:s==="cloudy"?5:s==="clear"&&n?28:s==="sunny"?1:0;
    for(let i=0;i<N;i++)P.push({x:Math.random()*w,y:Math.random()*h,v:.5+Math.random(),r:Math.random()});if(!raf)raf=requestAnimationFrame(tick)}
  function tick(t){raf=requestAnimationFrame(tick);if(t-lastT<33)return;const dt=Math.min(.1,(t-lastT)/1000);lastT=t;x.clearRect(0,0,w,h);
    if(st==="rainy"||st==="storming"){x.strokeStyle=st==="storming"?"rgba(200,215,255,.55)":"rgba(190,210,240,.45)";x.lineWidth=1.3;x.beginPath();for(const p of P){p.y+=900*p.v*dt;p.x-=160*p.v*dt;if(p.y>h){p.y=-20;p.x=Math.random()*(w+200)}x.moveTo(p.x,p.y);x.lineTo(p.x-6*p.v,p.y+22*p.v)}x.stroke();
      x.fillStyle="rgba(40,60,90,.12)";x.fillRect(0,0,w,h);if(st==="storming"){if(t>nextFlash){flash=1;nextFlash=t+5000+Math.random()*9000}if(flash>0){x.fillStyle=`rgba(255,255,255,${flash*.55})`;x.fillRect(0,0,w,h);flash-=dt*3}}}
    else if(st==="foggy"){for(const p of P){p.x+=12*p.v*dt;if(p.x>w+300)p.x=-300;const R=220+p.r*160;const g=x.createRadialGradient(p.x,p.y,10,p.x,p.y,R);g.addColorStop(0,"rgba(240,244,246,.55)");g.addColorStop(1,"rgba(240,244,246,0)");x.fillStyle=g;x.fillRect(p.x-R,p.y-R,R*2,R*2)}x.fillStyle="rgba(235,240,242,.22)";x.fillRect(0,0,w,h)}
    else if(st==="cloudy"){for(const p of P){p.x+=8*p.v*dt;if(p.x>w+260)p.x=-260;const R=200+p.r*120;const g=x.createRadialGradient(p.x,p.y,10,p.x,p.y,R);g.addColorStop(0,"rgba(30,40,50,.16)");g.addColorStop(1,"rgba(30,40,50,0)");x.fillStyle=g;x.fillRect(p.x-R,p.y-R,R*2,R*2)}x.fillStyle="rgba(120,130,140,.08)";x.fillRect(0,0,w,h)}
    else if(st==="sunny"){const g=x.createRadialGradient(-50,-50,20,-50,-50,Math.max(w,h)*1.1);g.addColorStop(0,"rgba(255,230,150,.35)");g.addColorStop(.5,"rgba(255,220,120,.08)");g.addColorStop(1,"rgba(255,220,120,0)");x.fillStyle=g;x.fillRect(0,0,w,h);
      x.save();x.translate(-40,-40);x.rotate(.6+Math.sin(t/4000)*.04);for(let i=0;i<5;i++){x.fillStyle="rgba(255,240,190,.07)";x.fillRect(i*90,-20,36+i*8,Math.max(w,h)*1.6)}x.restore()}
    else if(st==="clear"&&night){for(const p of P){p.x+=Math.sin(t/900+p.r*9)*14*dt;p.y+=Math.cos(t/1100+p.r*7)*10*dt;const a=.35+.65*Math.max(0,Math.sin(t/600+p.r*20));const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,8);g.addColorStop(0,`rgba(250,255,150,${a})`);g.addColorStop(1,"rgba(250,255,150,0)");x.fillStyle=g;x.fillRect(p.x-8,p.y-8,16,16)}}}
  return {set}})();

/* ---------- weather card */
function wxBoost(g,wx,night){let m=(WXM[wx]&&WXM[wx][g.c])||1;if(night){if(g.c==="N")m*=3;if(g.c==="F"||g.c==="A")m*=.25}else if(g.c==="N")m*=.35;if(g.wo&&g.wo.w.includes(wx))m*=3;return m}
function wxCard(){const wx=curWx(),night=isNight();const ak=pos?areaAt(pos[0],pos[1]):null;const month=new Date().getMonth();
  const list=G.filter(g=>!g.egg&&!isLocked(g)&&(!g.night||night)&&(g.mask&(1<<month))&&(!ak||(g.a[ak]||0)>0)).map(g=>[g,wxBoost(g,wx,night)]).filter(x=>x[1]>=1.3).sort((x,y)=>(y[0].wo?9:0)+y[1]-(x[0].wo?9:0)-x[1]).slice(0,15);
  const boosts=Object.entries(WXM[wx]).filter(x=>x[1]>=1.3).sort((x,y)=>y[1]-x[1]);const low=Object.entries(WXM[wx]).filter(x=>x[1]<.9).map(x=>x[0]);
  const hr=new Date().getHours();const phase=night?(hr<6||hr>=22?"Night":"Evening"):(hr<10?"Morning":hr<16?"Midday":"Late afternoon");
  modal(`<div class="wxcard ${night?"n":""} w-${wx}"><div class="wxbig">${wxIcon()}</div><div><h2>${WX[wx].n}</h2><div class="wxsub">${phase}${W.temp!=null&&ST.set.wx==="auto"?" · "+Math.round(W.temp)+"°F · wind "+Math.round(W.wind)+" mph":""}</div></div></div>
   <p class="p">${esc(WX[wx].d)}</p>
   <h3 class="wxh">Boosted right now</h3><div class="chips" style="justify-content:center">${boosts.map(([c,m])=>`<span class="chip wx">▲ ${esc(CATN[c])} ×${m}</span>`).join("")}${night?`<span class="chip wx">▲ Night fliers ×3</span>`:""}</div>
   ${list.length?`<div class="wxgroups">${list.map(([g,m])=>{const seen=!!ST.caught[g.k];return `<div class="wxg${g.wo?" sp":""}"><img src="${seen?Art.bugIcon(g.ty,g.k,64):Art.bugIcon(g.ty,g.k,64)}" class="${seen?"":"sil"}"><span>${seen?esc(g.n):"???"}</span><i>${g.wo?"★ special":"×"+(Math.round(m*10)/10)}</i></div>`}).join("")}</div>`:""}
   ${low.length?`<p class="p" style="font-size:12px;color:var(--mute)">Fewer right now: ${low.map(c=>esc(CATN[c])).join(", ")}.</p>`:""}
   <div class="wxgrid">${Object.keys(WX).map(k=>`<div class="wxopt${k===wx?" on":""}"><span>${WX[k].i}</span>${WX[k].n}</div>`).join("")}</div>
   <p class="p" style="margin-top:8px;font-size:11px;color:var(--mute)">Weather and time of day change which bugs hide in the bushes. ★ specials only appear in this weather.</p><button class="btn" data-close>OK</button>`)}

/* ---------- location */
let watchId=null;
function startGPS(){if(!navigator.geolocation){gpsFail("This browser has no location access.");return}
  watchId=navigator.geolocation.watchPosition(p=>{if(ST.set.demo)return;const q=[p.coords.latitude,p.coords.longitude];if(!map){initMap(q);onReady()}setPos(q,p.coords.accuracy)},
    e=>gpsFail(e.code===1?"Location permission was denied. Turn it on in Settings › Safari › Location (or the app's settings).":"Couldn't get your location yet."),{enableHighAccuracy:true,maximumAge:3000,timeout:25000})}
function gpsFail(msg){if(map&&pos&&!ST.set.demo){showBanner("📡 "+msg,6000);return}ST.set.demo=true;save();if(!map){initMap([34.2400,-118.5291]);onReady()}setPos(pos||[34.2400,-118.5291]);showBanner("📡 "+msg+" Test mode is on: tap the map to walk.",8000)}
function onReady(){renderHud();setInterval(()=>{if(pos){refreshSpawns(true)}},4000);setInterval(()=>{if(pos&&now()-W.at>10*60e3)fetchWeather(pos[0],pos[1])},60e3);setInterval(dailyRefill,60e3);dailyRefill()}

/* ================= v4 game systems: buddy, passives, upgrades, coins, challenges, market, raids, eggs ================= */
const GM=window.NCGame;const PASS=GM.PASS,ROLE=GM.ROLE;
const MAPG=G.filter(g=>!g.egg),EGGG=G.filter(g=>g.egg);
function lvOf(k){return (ST.up&&ST.up[k])||1}
/* the active buddy's passive: returns its strength, or 0 */
function pv(kind,q){const k=ST.pet;if(!k||!ST.caught[k])return 0;const P=PASS[k];if(!P||P.k!==kind)return 0;if(q!=null&&P.q!=null&&P.q!==q)return 0;return P.v*(1+.06*(lvOf(k)-1))}
function passDesc(k){const P=PASS[k];return P?P.d:""}
function addCoins(n){n=Math.round(n);if(!n)return 0;ST.coins=(ST.coins||0)+n;save();renderHud();return n}
function addSamples(k,n){ST.samples[k]=(ST.samples[k]||0)+n}
function upCost(L){return {s:L*3,c:L*60}}
const ROLEC={pred:"#d0563a",herb:"#5a9a3a",decomp:"#8a6a4a",poll:"#e0a020"};
function roleChip(k){const r=ROLE[k];return r?`<span class="chip role" style="background:${ROLEC[r]}22;color:${ROLEC[r]}">${GM.ROLEI[r]} ${GM.ROLEN[r]}</span>`:""}
function power(k){const g=GI[k];return Math.round(GM.TIERPOW[g.t]*(1+.08*(lvOf(k)-1))*10)/10}
/* ---------- challenges */
const dayKey=()=>new Date().toDateString();
function weekKey(){const d=new Date();const j=new Date(d.getFullYear(),0,1);return d.getFullYear()+"w"+Math.floor(((d-j)/864e5+j.getDay())/7)}
function ensureCh(){const c=ST.ch;const dk=dayKey(),wk=weekKey();
  if(c.day!==dk){const r=rng(h32("d"+dk));const L=GM.DAILY.slice();c.d=[];while(c.d.length<3){c.d.push(L.splice(Math.floor(r()*L.length),1)[0].id)}c.day=dk;c.dp={};c.dc={};c.dh={}}
  if(c.week!==wk){const r=rng(h32("w"+wk));const L=GM.WEEKLY.slice();c.w=[];while(c.w.length<3){c.w.push(L.splice(Math.floor(r()*L.length),1)[0].id)}c.week=wk;c.wp={};c.wc={}}}
const CHD=Object.fromEntries(GM.DAILY.concat(GM.WEEKLY).map(x=>[x.id,x]));
function track(t,n,extra){ensureCh();n=n||1;const c=ST.ch;
  for(const id of c.d){const x=CHD[id];if(x.t!==t||c.dc[id])continue;c.dp[id]=Math.min(x.g,(c.dp[id]||0)+n);if(c.dp[id]>=x.g){c.dc[id]=1;grant(x.r,x.n,"Daily challenge")}}
  for(const id of c.w){const x=CHD[id];if(x.t!==t||c.wc[id])continue;c.wp[id]=Math.min(x.g,(c.wp[id]||0)+n);if(c.wp[id]>=x.g){c.wc[id]=1;grant(x.r,x.n,"Weekly challenge")}}
  save()}
function stat(k,n){ST.stats[k]=(ST.stats[k]||0)+(n||1)}
function mileVal(t){const S=ST.stats;switch(t){case "catch":return ST.catches;case "groups":return MAPG.filter(g=>ST.caught[g.k]).length;case "hostsAll":return Object.keys(ST.hosts).length;
  case "fungi":return Object.keys(ST.hosts).filter(id=>sp(id)&&sp(id).k==="f").length;case "walkAll":return ST.dist;case "raid":return S.raids||0;case "raidBoss3":return S.raidBoss3||0;case "hatchAll":return S.hatch||0;case "eggonly":return EGGG.filter(g=>ST.caught[g.k]).length;
  case "photoAll":return S.photo||0;case "perfect":return S.perfect||0;case "uplv":return Math.max(1,...Object.values(ST.up||{}));case "night":return S.night||0;case "wxall":return Object.keys(S.wx||{}).length}return 0}
function checkMiles(){for(const m of GM.MILES){if(ST.miles[m.id])continue;if(mileVal(m.t)>=m.g){ST.miles[m.id]=now();grant(m.r,m.n,"Milestone")}}}
function grant(r,name,kind){const out=[];if(r.coins){addCoins(r.coins);out.push(`🪙 ${r.coins}`)}if(r.item){giveItem(r.item);const it=GM.SHOP.find(s=>s.id===r.item);out.push(it?it.i+" "+it.n:r.item)}
  if(r.badge){ST.badges[r.badge]=now();out.push("🏅 "+r.badge)}if(r.icon){ST.icons[r.icon]=1;out.push(GM.ICONS[r.icon].i+" profile icon")}if(r.note){ST.notes[r.note]=now();out.push(GM.NOTES[r.note].i+" "+GM.NOTES[r.note].n)}
  save();queueModal(()=>modal(`<div style="font-size:54px">${r.badge?"🏅":"✅"}</div><h2>${esc(kind)} complete!</h2><p class="p"><b>${esc(name)}</b></p><div class="reward">${r.xp?`<span class="hl">+${r.xp} XP</span>`:""}${out.map(o=>`<span>${esc(o)}</span>`).join("")}</div><button class="btn" data-close>Collect</button>`));
  if(r.xp)setTimeout(()=>addXP(r.xp),50)}
function giveItem(id){const it=GM.SHOP.find(s=>s.id===id);if(!it||!it.give)return;const g=it.give;if(g.film)ST.film+=g.film;if(g.vials)ST.vials+=g.vials;if(g.bait)ST.bait+=g.bait;if(g.lure)ST.items.lure=(ST.items.lure||0)+g.lure;if(g.treat)ST.items.treat=(ST.items.treat||0)+g.treat;
  if(g.egg)addEgg(g.egg);if(g.incub)ST.xinc=(ST.xinc||0)+g.incub;save()}
function chRow(x,p,done){return `<div class="chrow${done?" done":""}"><div class="tx"><b>${esc(x.n)}</b><div class="bar"><i style="width:${Math.min(100,(p||0)/x.g*100)}%"></i></div><small>${x.t==="walk"||x.t==="walkAll"?fmtD(p||0)+" / "+fmtD(x.g):(p||0)+" / "+x.g}</small></div><div class="rw">${x.r.xp?`<span>+${x.r.xp} XP</span>`:""}${x.r.coins?`<span>🪙${x.r.coins}</span>`:""}${x.r.item?`<span>${GM.SHOP.find(s=>s.id===x.r.item).i}</span>`:""}${x.r.badge?`<span>🏅</span>`:""}${x.r.note?`<span>${GM.NOTES[x.r.note].i}</span>`:""}${x.r.icon?`<span>${GM.ICONS[x.r.icon].i}</span>`:""}</div>${done?`<span class="ok">✓</span>`:""}</div>`}
let chTab="today";
function challengesView(){ensureCh();checkMiles();const c=ST.ch;const midnight=new Date();midnight.setHours(24,0,0,0);const hrs=Math.ceil((midnight-new Date())/36e5);
  const body=chTab==="today"?`<p class="p" style="color:var(--mute)">New daily challenges in ${hrs} h.</p>${c.d.map(id=>chRow(CHD[id],c.dp[id],c.dc[id])).join("")}`
   :chTab==="week"?`<p class="p" style="color:var(--mute)">Weekly challenges reset on Sunday.</p>${c.w.map(id=>chRow(CHD[id],c.wp[id],c.wc[id])).join("")}`
   :GM.MILES.map(m=>chRow(m,Math.min(m.g,mileVal(m.t)),!!ST.miles[m.id])).join("");
  return {title:"Challenges",html:`<div class="tabs">${[["today","Today"],["week","This week"],["miles","Milestones"]].map(([k,n])=>`<button class="tab${chTab===k?" on":""}" data-tab="${k}">${n}</button>`).join("")}</div>${body}`,
   wire:r=>r.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{chTab=b.dataset.tab;renderSheet()})}}
/* ---------- market */
let shopTab="items";
function marketView(){const it=GM.SHOP.filter(s=>shopTab==="items"?!s.up:s.up);const O=GM.OUTFITS;const own=ST.owned||{};
  const items=shopTab==="look"?`<div class="card"><h3>Your ranger</h3><div class="avatar" id="avPrev"></div>${Object.keys(O).map(part=>`<div class="swrow"><b>${{hat:"Hat",shirt:"Shirt",pants:"Pants",pack:"Pack",skin:"Skin",hair:"Hair"}[part]}</b>${O[part].map((c,i)=>{const id=part+i,has=!GM.OUTFIT_COST[part]||i===0||own[id];return `<button class="swatch${ST.outfit[part]===c?" on":""}" data-part="${part}" data-c="${c}" data-id="${id}" style="background:${c}">${has?"":`<i>🪙${GM.OUTFIT_COST[part]}</i>`}</button>`}).join("")}</div>`).join("")}</div>
    <div class="card"><h3>Profile icons</h3><div class="icongrid">${Object.entries(GM.ICONS).map(([k,v])=>`<button class="pic${ST.icon===k?" on":""}${ST.icons[k]?"":" lockd"}" data-icon="${k}"><span>${v.i}</span><small>${ST.icons[k]?esc(v.n):v.cost?"🪙"+v.cost:"🔒"}</small></button>`).join("")}</div><p class="p" style="font-size:12px;color:var(--mute)">Locked icons come from milestones.</p></div>`
   :it.map(s=>{const lv=s.up?(ST.upg[s.up]||0):0;const max=s.up&&lv>=s.max;const cost=s.up?s.c*(lv+1):s.c;return `<div class="shoprow"><div class="si">${s.i}</div><div class="tx"><b>${esc(s.n)}${s.up?` <small>Lv ${lv}/${s.max}</small>`:""}</b><small>${esc(s.d)}</small></div><button class="buy" data-buy="${s.id}" ${max||(ST.coins||0)<cost?"disabled":""}>${max?"Max":"🪙 "+cost}</button></div>`}).join("");
  return {title:"Market",html:`<div class="coinbar">🪙 <b>${(ST.coins||0).toLocaleString()}</b> coins<small>Earn coins from catches, surveys, walking, challenges and raids.</small></div>
   <div class="tabs">${[["items","Supplies"],["up","Upgrades"],["look","Ranger look"]].map(([k,n])=>`<button class="tab${shopTab===k?" on":""}" data-tab="${k}">${n}</button>`).join("")}</div>${items}`,
   wire:r=>{r.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{shopTab=b.dataset.tab;renderSheet()});
     r.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const s=GM.SHOP.find(x=>x.id===b.dataset.buy);const lv=s.up?(ST.upg[s.up]||0):0;const cost=s.up?s.c*(lv+1):s.c;if((ST.coins||0)<cost)return;
       if(s.id==="egg_rare"&&ST.eggs.length>=9){toast("Your egg basket is full (9).");return}ST.coins-=cost;if(s.up){ST.upg[s.up]=lv+1}else giveItem(s.id);save();renderHud();track("buy");toast(`${s.i} ${s.n}${s.up?` level ${lv+1}`:""} bought`);renderSheet()});
     r.querySelectorAll("[data-part]").forEach(b=>b.onclick=()=>{const part=b.dataset.part,c=b.dataset.c,id=b.dataset.id,cost=GM.OUTFIT_COST[part];const free=!cost||id.endsWith("0")||ST.owned[id];
       if(!free){if((ST.coins||0)<cost){toast("Not enough coins");return}ST.coins-=cost;ST.owned[id]=1;toast("Bought!")}ST.outfit[part]=c;save();renderHud();if(map)map.setOutfit(ST.outfit);renderSheet()});
     r.querySelectorAll("[data-icon]").forEach(b=>b.onclick=()=>{const k=b.dataset.icon,v=GM.ICONS[k];if(!ST.icons[k]){if(!v.cost){toast("Earn this icon from a milestone");return}if((ST.coins||0)<v.cost){toast("Not enough coins");return}ST.coins-=v.cost;ST.icons[k]=1}ST.icon=k;save();renderHud();renderSheet()});
     const av=r.querySelector("#avPrev");if(av)avatarPreview(av)}}}
function avatarPreview(el){const O=ST.outfit;el.innerHTML=`<svg viewBox="0 0 60 90"><ellipse cx="30" cy="86" rx="14" ry="3" fill="rgba(0,0,0,.2)"/><rect x="21" y="52" width="7" height="30" rx="3" fill="${O.pants}"/><rect x="32" y="52" width="7" height="30" rx="3" fill="${O.pants}"/><rect x="16" y="30" width="28" height="26" rx="9" fill="${O.shirt}"/><rect x="38" y="31" width="10" height="20" rx="4" fill="${O.pack}"/><circle cx="30" cy="20" r="10" fill="${O.skin}"/><path d="M20 17q10-9 20 0v-3q-10-6-20 0z" fill="${O.hair}"/><ellipse cx="30" cy="12" rx="17" ry="3.5" fill="${O.hat}"/><rect x="22" y="3" width="16" height="9" rx="4" fill="${O.hat}"/><circle cx="26" cy="21" r="1.3" fill="#222"/><circle cx="34" cy="21" r="1.3" fill="#222"/></svg>`}
/* ---------- buddy and upgrades */
function setPet(k){ST.pet=k;save();if(map){const g=k&&GI[k];map.setPet(g?(Art.TYPES.includes(g.ty)?g.ty:"tiny"):null,k)}poolCache={};renderHud();refreshSpawns(true)}
function buddyCard(k){const g=GI[k];const P=PASS[k];const L=lvOf(k);const c=upCost(L);const s=ST.samples[k]||0;const can=L<10&&s>=c.s&&(ST.coins||0)>=c.c;
  return `<div class="card buddy"><h3>${GM.ROLEI[ROLE[k]]} Passive: ${esc(P.n)}</h3><p class="p">${esc(P.d)}${L>1?` <b>(+${(L-1)*6}% from level ${L})</b>`:""}. Works only while this bug is your buddy.</p>
   <div class="chips">${roleChip(k)}<span class="chip">⚔️ Crew power ${power(k)}</span><span class="chip">🧬 ${s} samples</span><span class="chip">Lv ${L}/10</span></div>
   <div class="btnrow">${ST.pet===k?`<button class="btn sec" disabled>⭐ Your buddy</button>`:`<button class="btn" data-pet="${k}">Make buddy</button>`}${L<10?`<button class="btn ${can?"":"sec"}" data-up="${k}" ${can?"":"disabled"}>Upgrade · 🧬${c.s} 🪙${c.c}</button>`:`<button class="btn sec" disabled>Max level</button>`}</div>
   ${ST.items.treat?`<button class="btn sec" data-treat="${k}">🍬 Give nectar treat (+5 samples) · ${ST.items.treat} left</button>`:""}
   <small style="color:var(--mute)">Catch more of this group, raid with it, or walk with it as your buddy to earn samples. Upgrades add 8% crew power and 6% passive strength per level.</small></div>`}
function wireBuddy(r){r.querySelectorAll("[data-pet]").forEach(b=>b.onclick=()=>{setPet(b.dataset.pet);toast("New buddy! It will follow you on the map.");renderSheet()});
  r.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>{const k=b.dataset.up;const L=lvOf(k),c=upCost(L);if(L>=10||(ST.samples[k]||0)<c.s||(ST.coins||0)<c.c)return;ST.samples[k]-=c.s;ST.coins-=c.c;ST.up[k]=L+1;save();renderHud();checkMiles();toast(`${GI[k].n} is now level ${L+1}!`);renderSheet()});
  r.querySelectorAll("[data-treat]").forEach(b=>b.onclick=()=>{if(!ST.items.treat)return;ST.items.treat--;addSamples(b.dataset.treat,5);save();renderSheet()})}
function buddyView(){const L=G.filter(g=>ST.caught[g.k]).sort((a,b)=>(b.k===ST.pet)-(a.k===ST.pet)||lvOf(b.k)-lvOf(a.k));
  return {title:"Buddy & crew",html:`${ST.pet&&GI[ST.pet]?`<div class="hero v3" id="pHero" style="background-color:#e3dcc4;height:200px"><div class="cap"><b>${esc(GI[ST.pet].n)}</b><i>Your buddy · walks with you on the map</i></div></div>${buddyCard(ST.pet)}`:`<p class="p">Pick a buddy from your bag.</p>`}
   <h3 style="color:var(--forest);margin:12px 2px 6px">Your bugs</h3><div class="grid">${L.map(g=>`<button class="cell" data-g="${g.k}"><div class="ph"><img class="art" src="${Art.bugIcon(g.ty,g.k,96)}"></div>${g.k===ST.pet?`<span class="lk">⭐</span>`:""}<span class="tb tb${g.t}"></span><div class="nm">${esc(g.n)}</div><div class="ct">Lv ${lvOf(g.k)} · ${GM.ROLEI[ROLE[g.k]]} · 🧬${ST.samples[g.k]||0}</div></button>`).join("")}</div>`,
   wire:r=>{wireLinks(r);wireBuddy(r);const h=r.querySelector("#pHero");if(h&&NC3D.ok){const g=GI[ST.pet];NC3D.viewer(h,g.ty,g.k)}}}}
/* ---------- profile */
function profileView(){const L=level();const a=LV(L),b=LV(L+1);const B=Object.keys(ST.badges);const N=Object.keys(ST.notes);const ic=GM.ICONS[ST.icon]||GM.ICONS.ranger;
  return {title:"Ranger profile",html:`<div class="card prof"><div class="picbig">${ic.i}</div><div style="flex:1"><b style="font-size:19px">${esc(ST.name||"Ranger")}</b><div>${esc(rank(L))} · Level ${L}</div><div class="bar"><i style="width:${Math.min(100,(ST.xp-a)/(b-a)*100)}%"></i></div><small>${ST.xp.toLocaleString()} XP</small></div><div class="avatar sm" id="avP"></div></div>
   <div class="summary"><div class="stat"><b>🪙 ${(ST.coins||0).toLocaleString()}</b><span>coins</span></div><div class="stat"><b>${fmtD(ST.dist)}</b><span>walked</span></div><div class="stat"><b>${ST.catches}</b><span>catches</span></div><div class="stat"><b>${ST.stats.raids||0}</b><span>raids</span></div></div>
   <div class="card"><h3>Badges (${B.length})</h3>${B.length?`<div class="chips">${B.map(x=>`<span class="chip badge">🏅 ${esc(x)}</span>`).join("")}</div>`:`<p class="p" style="color:var(--mute)">Finish milestones to earn badges.</p>`}</div>
   <div class="card"><h3>Field Notes collection (${N.length}/${Object.keys(GM.NOTES).length})</h3><div class="icongrid">${Object.entries(GM.NOTES).map(([k,v])=>`<div class="pic${ST.notes[k]?"":" lockd"}" title="${esc(v.d)}"><span>${ST.notes[k]?v.i:"❔"}</span><small>${ST.notes[k]?esc(v.n):"???"}</small></div>`).join("")}</div></div>
   <div class="btnrow"><button class="btn" data-open="market">Change look & icon</button><button class="btn sec" data-open="notes">Settings</button></div>`,
   wire:r=>{avatarPreview(r.querySelector("#avP"));r.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{shopTab="look";openSheet(b.dataset.open==="market"?marketView:notesView)})}}}
/* ---------- eggs */
function addEgg(kind){if(ST.eggs.length>=9)return false;ST.eggs.push({id:"e"+now()+Math.floor(Math.random()*1e3),k:kind,d:0,inc:false,t:now()});save();return true}
function slots(){return 1+(ST.upg.slot||0)+(ST.xinc>0?1:0)}
function eggKm(e){return GM.EGGS[e.k].km*1000*(1-pv("egg")/100)}
function walkEggs(d){let any=false;for(const e of ST.eggs)if(e.inc){e.d+=d;if(e.d>=eggKm(e)&&!e.ready){e.ready=1;any=true}}if(any){showBanner("🥚 An egg is ready to hatch! Open Eggs.",6000)}}
function eggsView(){const inc=ST.eggs.filter(e=>e.inc).length;
  return {title:"Eggs",html:`<p class="p">Eggs hatch as you walk. Put up to <b>${slots()}</b> in incubators at a time. They hatch bugs you can't find on the map.</p>
   <div class="eggs">${ST.eggs.map(e=>{const k=eggKm(e);const p=Math.min(1,e.d/k);return `<div class="egg${e.inc?" inc":""}${e.ready?" ready":""}"><img src="${window.NCHost?NCHost.eggIcon(e.k,96):""}"><b>${GM.EGGS[e.k].n}</b>${e.inc?`<div class="bar"><i style="width:${p*100}%"></i></div><small>${fmtD(e.d)} / ${fmtD(k)}</small>`:`<small>Not incubating</small>`}
     ${e.ready?`<button class="btn" data-hatch="${e.id}">Hatch!</button>`:e.inc?"":`<button class="btn sec" data-inc="${e.id}" ${inc>=slots()?"disabled":""}>Incubate</button>`}</div>`}).join("")||`<div class="empty">No eggs yet. Survey stops, clear raids and finish weekly challenges to find them.</div>`}</div>
   <div class="card"><h3>What can hatch</h3>${["2","5","10"].map(k=>{const E=GM.EGGS[k];return `<p class="p"><b>${E.n}:</b> ${E.odds.map((o,t)=>o?`${TIER[t]} ${Math.round(o*100)}%`:"").filter(Boolean).join(" · ")}</p>`}).join("")}
   <div class="grid">${EGGG.map(g=>{const C=ST.caught[g.k];return `<button class="cell${C?"":" miss"}" data-g="${g.k}"><div class="ph"><img class="art" src="${Art.bugIcon(g.ty,g.k,96)}" style="${C?"":"filter:brightness(0) opacity(.25)"}"></div><span class="tb tb${g.t}"></span><div class="nm">${C?esc(g.n):"???"}</div><div class="ct">🥚 ${TIER[g.t]}</div></button>`}).join("")}</div></div>`,
   wire:r=>{wireLinks(r);r.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{const e=ST.eggs.find(x=>x.id===b.dataset.inc);if(e&&ST.eggs.filter(x=>x.inc).length<slots()){e.inc=true;save();renderSheet()}});
     r.querySelectorAll("[data-hatch]").forEach(b=>b.onclick=()=>hatchEgg(b.dataset.hatch))}}}
function hatchEgg(id){const i=ST.eggs.findIndex(x=>x.id===id);if(i<0)return;const e=ST.eggs[i];const r=rng(h32(e.id));const odds=GM.EGGS[e.k].odds;let x=r(),t=0;for(;t<3;t++){x-=odds[t];if(x<=0)break}
  let pool=EGGG.filter(g=>g.t===t);for(let d=1;!pool.length&&d<4;d++)pool=EGGG.filter(g=>Math.abs(g.t-t)===d);const g=pool[Math.floor(r()*pool.length)];const sid=g.ids[Math.floor(r()*Math.min(g.ids.length,3))];
  ST.eggs.splice(i,1);if(ST.xinc>0&&ST.eggs.filter(x=>x.inc).length>=1+(ST.upg.slot||0))ST.xinc--;
  const newG=!ST.caught[g.k];const C=ST.caught[g.k]||(ST.caught[g.k]={n:0,first:now(),sp:{}});C.n++;const R=C.sp[sid]||(C.sp[sid]={n:0,best:0,photo:0,net:0,first:now(),hosts:{}});R.n++;ST.catches++;
  addSamples(g.k,5+g.t*3);const coins=addCoins(30+g.t*30);const xp=400+g.t*300+(newG?500:0);stat("hatch");track("hatch");ST.log.unshift({sid,g:g.k,how:"egg",q:0,t:now()});save();checkMiles();
  const ty=Art.TYPES.includes(g.ty)?g.ty:"tiny";const S=sp(sid);
  modal(`<div class="hatchbox" id="hatchBox"></div><h2 id="hatchT">Oh? The egg is hatching…</h2><div id="hatchInfo" style="visibility:hidden"><b style="font-size:20px">${esc(S.n)}</b><div><i>${esc(S.s)}</i></div><div class="chips" style="justify-content:center;margin-top:6px"><span class="chip t${g.t}">${esc(g.n)}</span><span class="chip t${g.t}">${TIER[g.t]}</span><span class="chip">🥚 Egg only</span></div>
   <div class="reward"><span class="hl">+${xp} XP</span><span>🪙 ${coins}</span><span>🧬 ${5+g.t*3} samples</span>${newG?"<span>New group!</span>":""}</div><button class="btn" data-close>Welcome!</button></div>`);
  const box=$("#hatchBox");const done=()=>{const t=$("#hatchT");if(t)t.textContent="It hatched!";const inf=$("#hatchInfo");if(inf)inf.style.visibility="visible"};
  if(window.NCHost&&NC3D.ok)NCHost.hatch(box,e.k,ty,g.k,done);else done();addXP(xp);renderSheet()}
/* ---------- raid sites */
const RLAT=.0045,RLNG=.0054;
function raidsNear(p){const out=[];const day=dayKey();const ci=Math.floor(p[0]/RLAT),cj=Math.floor(p[1]/RLNG);
  for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const r=rng(h32("raid"+i+"_"+j+day));if(r()>.8)continue;const lat=(i+.15+r()*.7)*RLAT,lng=(j+.15+r()*.7)*RLNG;const id="r"+i+"_"+j+"_"+h32(day).toString(36);
    let hab=null;try{hab=map&&map.habitatAt(lat,lng)}catch(_){}const kinds=Object.keys(GM.SITES);let fit=kinds.filter(k=>hab&&GM.SITES[k].hab.includes(hab));if(!fit.length)fit=kinds;const kind=fit[Math.floor(r()*fit.length)];
    const tier=r()<.6?0:r()<.75?1:2;const R=ST.raids[id];if(R&&R.claimed)continue;out.push({id,lat,lng,kind,tier,seed:h32(id)%1000,d:dist(p,[lat,lng])})}return out}
let RAIDS=[];
function raidRate(R,k){const site=GM.SITES[R.kind];const role=ROLE[k];let m=site.mult[role]||1;const pp=pv("raidP",R.kind);return power(k)*m*(1+pp/100)*(1+pv("raidS")/100)}
function raidState(id){const R=ST.raids[id];if(!R)return null;const site=GM.SITES[R.kind];const hp=site.hp[R.tier]*4;let dmg=R.dmg||0;const t=now();for(const c of R.crew)dmg+=raidRate(R,c.k)*(t-c.t)/60e3;
  return {R,hp,dmg:Math.min(hp,dmg),done:dmg>=hp,eta:R.crew.length?Math.max(0,(hp-dmg)/R.crew.reduce((a,c)=>a+raidRate(R,c.k),0)):null}}
function busy(){const b={};for(const [id,R] of Object.entries(ST.raids))if(!R.claimed&&!R.cleared)for(const c of R.crew)b[c.k]=id;return b}
function updRaids(){if(!map||!pos)return;RAIDS=raidsNear(pos);for(const s of RAIDS){const st=raidState(s.id);if(st&&st.done&&!st.R.cleared){st.R.cleared=now();for(const c of st.R.crew){}save();showBanner(`${GM.SITES[s.kind].i} Your crew cleared a ${GM.SITES[s.kind].n}! Claim it in Harvest.`,6000)}}
  map.setRaids(RAIDS.map(s=>{const st=raidState(s.id);const crew=st&&!st.R.cleared?st.R.crew.map(c=>({type:Art.TYPES.includes(GI[c.k].ty)?GI[c.k].ty:"tiny",key:c.k})):[];
    return {id:s.id,lat:s.lat,lng:s.lng,color:["#46a3d8","#a564dd","#f0a020"][s.tier],bar:st?1-st.dmg/st.hp:1,h:26,v:s.kind+s.tier+(st?st.R.crew.map(c=>c.k).join()+(st.R.cleared?"x":""):""),crew,make:()=>NCHost.raidModel(s.kind,s.tier,s.seed)}}))}
function openRaid(id){const s=RAIDS.find(x=>x.id===id)||(ST.raids[id]&&Object.assign({id},ST.raids[id]));if(!s)return;const site=GM.SITES[s.kind];const st=raidState(id);const R=st&&st.R;const far=s.d!=null&&s.d>300;
  const cap=3+(ST.upg.crew||0);const crew=R?R.crew:[];const fmtT=m=>m==null?"":m<60?Math.ceil(m)+" min":Math.floor(m/60)+" h "+Math.ceil(m%60)+" min";
  const best=Object.entries(site.mult).sort((a,b)=>b[1]-a[1])[0][0];
  modal(`<div class="raidhead t${s.tier}"><span>${site.i}</span><div><h2>${esc(site.n)}</h2><small>${["Small","Large","Huge"][s.tier]} · ${(site.hp[s.tier]*4).toLocaleString()} HP</small></div></div><p class="p">${esc(site.d)}</p>
   <div class="chips" style="justify-content:center">${Object.entries(site.mult).sort((a,b)=>b[1]-a[1]).map(([r,m])=>`<span class="chip" style="background:${ROLEC[r]}22;color:${ROLEC[r]}">${GM.ROLEI[r]} ${GM.ROLEN[r]} ×${m}</span>`).join("")}</div>
   ${st?`<div class="bar big"><i style="width:${(1-st.dmg/st.hp)*100}%;background:#7ce06a"></i></div><small>${Math.round(st.hp-st.dmg).toLocaleString()} HP left${st.done?" · cleared!":st.eta!=null?" · about "+fmtT(st.eta)+" to go":""}</small>`:""}
   <h3 style="margin:10px 0 4px">Crew (${crew.length}/${cap})</h3><div class="crew">${crew.map(c=>{const g=GI[c.k];return `<div class="cm"><img src="${Art.bugIcon(g.ty,g.k,64)}"><small>${esc(g.n)}</small><i>${Math.round(raidRate(R,c.k)*10)/10}/min</i></div>`}).join("")||`<p class="p" style="color:var(--mute)">No bugs working here yet.</p>`}</div>
   ${st&&st.done?`<button class="cta" id="rClaim">Claim rewards</button>`:far&&!R?`<p class="p">Get within 300 m to send bugs here.</p>`:crew.length<cap?`<button class="cta" id="rSend">Send bugs</button><p class="p" style="font-size:12px;color:var(--mute)">Best crew here: ${GM.ROLEI[best]} ${GM.ROLEN[best]}s. They keep working while you walk or close the app.</p>`:""}
   <button class="btn sec" data-close>Close</button>`);
  const sb=$("#rSend");if(sb)sb.onclick=()=>pickCrew(s,cap);const cb=$("#rClaim");if(cb)cb.onclick=()=>{closeModal();claimRaid(id)}}
function pickCrew(s,cap){const B=busy();const site=GM.SITES[s.kind];const L=G.filter(g=>ST.caught[g.k]&&!B[g.k]).map(g=>[g,power(g.k)*(site.mult[ROLE[g.k]]||1)*(1+(PASS[g.k]&&PASS[g.k].k==="raidP"&&PASS[g.k].q===s.kind&&ST.pet===g.k?PASS[g.k].v/100:0))]).sort((a,b)=>b[1]-a[1]);
  const R=ST.raids[s.id];const room=cap-(R?R.crew.length:0);const sel=new Set();
  modal(`<h2>Send bugs</h2><p class="p">Pick up to ${room}. Each bug can work at one site at a time.</p><div class="pick">${L.map(([g,p])=>`<button class="pk" data-k="${g.k}"><img src="${Art.bugIcon(g.ty,g.k,64)}"><b>${esc(g.n)}</b><small>${GM.ROLEI[ROLE[g.k]]} Lv ${lvOf(g.k)} · ${Math.round(p*10)/10}/min</small></button>`).join("")||`<p class="p">All your bugs are busy.</p>`}</div>
   <button class="cta" id="pkGo" disabled>Send</button><button class="btn sec" data-close>Cancel</button>`);
  $("#modalCard").querySelectorAll(".pk").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(sel.has(k))sel.delete(k);else if(sel.size<room)sel.add(k);b.classList.toggle("on",sel.has(k));$("#pkGo").disabled=!sel.size});
  $("#pkGo").onclick=()=>{const R=ST.raids[s.id]||(ST.raids[s.id]={kind:s.kind,tier:s.tier,lat:s.lat,lng:s.lng,crew:[],dmg:0,start:now()});for(const k of sel)R.crew.push({k,t:now()});save();track("send");closeModal();updRaids();toast(`${sel.size} bug${sel.size>1?"s":""} sent to work!`)}}
function claimRaid(id){const st=raidState(id);if(!st||!st.done)return;const R=st.R;R.claimed=now();const t=R.tier;const coins=addCoins([80,170,320][t]);const xp=[300,650,1300][t];const got=[];
  for(const c of R.crew){addSamples(c.k,[3,5,8][t]);got.push(c.k)}stat("raids");if(R.kind==="boss"&&t===2)stat("raidBoss3");track("raid");
  const r=rng(h32(id+"loot"));let egg=null;if(r()<[.25,.45,.8][t]){egg=t===2?(r()<.4?"10":"5"):t===1?(r()<.3?"5":"2"):"2";if(!addEgg(egg))egg=null}const film=3+t*2,vials=2+t;ST.film+=film;ST.vials+=vials;save();checkMiles();updRaids();
  modal(`<div style="font-size:56px">${GM.SITES[R.kind].i}</div><h2>Raid cleared!</h2><div class="reward"><span class="hl">+${xp} XP</span><span>🪙 ${coins}</span><span>📷 +${film}</span><span>🧪 +${vials}</span>${egg?`<span>🥚 ${GM.EGGS[egg].n}</span>`:""}</div><p class="p">Each crew bug earned ${[3,5,8][t]} samples.</p><div class="crew">${got.map(k=>`<div class="cm"><img src="${Art.bugIcon(GI[k].ty,k,64)}"><small>${esc(GI[k].n)}</small></div>`).join("")}</div><button class="btn" data-close>Great</button>`);addXP(xp)}
function harvestView(){const list=Object.entries(ST.raids).filter(([id,R])=>!R.claimed);const fmtT=m=>m==null?"":m<60?Math.ceil(m)+" min":Math.floor(m/60)+" h "+Math.ceil(m%60)+" min";
  const rows=list.map(([id,R])=>{const st=raidState(id);const s=GM.SITES[R.kind];return `<button class="row hv" data-raid="${id}" style="width:100%;text-align:left"><div class="th" style="font-size:30px">${s.i}</div><div class="tx"><b>${esc(s.n)} <small>${["Small","Large","Huge"][R.tier]}</small></b><div class="bar"><i style="width:${st.dmg/st.hp*100}%"></i></div><small>${st.done?"✅ Cleared! Tap to claim.":`${R.crew.length} bug${R.crew.length>1?"s":""} working · ~${fmtT(st.eta)} left`}</small></div><span class="crewmini">${R.crew.map(c=>`<img src="${Art.bugIcon(GI[c.k].ty,c.k,64)}">`).join("")}</span></button>`}).join("");
  return {title:"Harvest",html:`<p class="p">Your crews work at raid sites even while you're away. Raid sites appear on the map each day with a colored ring for their size. Tap one to send bugs.</p>${rows||`<div class="empty">No crews out yet. Find a raid site on the map and send some bugs.</div>`}
   <div class="card"><h3>Matchups</h3>${Object.values(GM.SITES).map(s=>`<p class="p">${s.i} <b>${esc(s.n)}:</b> ${Object.entries(s.mult).filter(x=>x[1]>1).map(([r])=>GM.ROLEI[r]+" "+GM.ROLEN[r]+"s").join(", ")} hit hardest.</p>`).join("")}</div>`,
   wire:r=>r.querySelectorAll("[data-raid]").forEach(b=>b.onclick=()=>{const id=b.dataset.raid;const st=raidState(id);if(st&&st.done){claimRaid(id);renderSheet()}else openRaid(id)})}}
window.NCRaid={tap:openRaid};window.NCPet={tap:()=>openSheet(buddyView)};
window.onWorld=w=>{w.setOutfit(ST.outfit);if(ST.pet&&GI[ST.pet]){const g=GI[ST.pet];w.setPet(Art.TYPES.includes(g.ty)?g.ty:"tiny",ST.pet)}};
/* ---------- new account: name, look and starter */
function starterFlow(){const S=GM.STARTERS.map(k=>GI[k]).filter(Boolean);let pick=null;
  modal(`<h2>Welcome, ranger!</h2><p class="p">What should we call you?</p><input id="rName" class="inp" maxlength="18" placeholder="Ranger name" value="${esc(ST.name||"")}">
   <p class="p" style="margin-top:12px">Choose your first bug partner. It becomes your buddy and walks with you.</p>
   <div class="starters">${S.map(g=>`<button class="st" data-k="${g.k}"><img src="${Art.bugIcon(g.ty,g.k,120)}"><b>${esc(g.n)}</b><small>${GM.ROLEI[ROLE[g.k]]} ${GM.ROLEN[ROLE[g.k]]}</small><i>${esc(PASS[g.k].n)}: ${esc(PASS[g.k].d)}</i></button>`).join("")}</div>
   <button class="cta" id="stGo" disabled>Start my survey</button>`);
  $("#modalCard").querySelectorAll(".st").forEach(b=>b.onclick=()=>{pick=b.dataset.k;$("#modalCard").querySelectorAll(".st").forEach(x=>x.classList.toggle("on",x===b));$("#stGo").disabled=false});
  $("#stGo").onclick=()=>{if(!pick)return;ST.name=($("#rName").value||"").trim().slice(0,18)||"Ranger";const g=GI[pick];const sid=g.ids[0];const C=ST.caught[g.k]={n:1,first:now(),sp:{}};C.sp[sid]={n:1,best:0,photo:0,net:0,first:now(),hosts:{},starter:1};ST.catches=0;
    ST.starter=pick;addSamples(pick,3);ST.coins=(ST.coins||0)+100;addEgg("2");ST.eggs[0].inc=true;setPet(pick);save();closeModal();
    queueModal(()=>modal(`<div style="font-size:50px">🎒</div><h2>Your kit is ready</h2><div class="reward"><span>${esc(g.n)} buddy</span><span>🪙 100</span><span>🥚 2 km egg (incubating)</span><span>📷 ${ST.film} film</span><span>🧪 ${ST.vials} vials</span></div><p class="p">Rustling bushes hide bugs. The ring color tells you how rare it might be. Tap the weather icon to see what's boosted right now.</p><button class="btn" data-close>Let's go</button>`))}}

function onWalk(d){walkEggs(d);ST.walkCoin=(ST.walkCoin||0)+d;while(ST.walkCoin>=100){ST.walkCoin-=100;addCoins((10+pv("coinW"))/10)}track("walk",d);
  if(ST.pet){ST.petDist=(ST.petDist||0)+d;if(ST.petDist>=2000){ST.petDist-=2000;addSamples(ST.pet,3);toast(`🐾 Your buddy found 3 samples on the walk!`)}}if(Math.random()<.05)checkMiles()}

/* ---------- boot */
function boot(){
  const lc=$("#logoBug").getContext("2d");lc.translate(120,120);lc.scale(1.6,1.6);lc.rotate(-.3);let lt=0;(function spin(){lc.save();lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,240,240);lc.restore();Art.drawBug(lc,"butterfly",["#f08a24","#1b1b1b"],lt+=.016,{fly:true});if(!$("#start").classList.contains("hidden"))requestAnimationFrame(spin)})();
  $("#bagIc").innerHTML=`<img src="${Art.bugIcon("ladybug","bag",84)}">`;
  $("#btnStart").onclick=()=>{ST.set.demo=false;go()};$("#btnDemo").onclick=()=>{ST.set.demo=true;go()};
  $("#btnBag").onclick=()=>openSheet(bagView);$("#btnHosts").onclick=()=>openSheet(hostLogView);$("#btnNotes").onclick=()=>openSheet(notesView);$("#btnMe").onclick=()=>openSheet(profileView);$("#btnCoins").onclick=()=>openSheet(marketView);$("#btnHarvest").onclick=()=>openSheet(harvestView);$("#btnCh").onclick=()=>openSheet(challengesView);$("#btnShop").onclick=()=>openSheet(marketView);$("#btnEggs").onclick=()=>openSheet(eggsView);$("#btnBuddy").onclick=()=>openSheet(buddyView);
  $("#hudWx").onclick=wxCard;
  $("#sheetBack").onclick=sheetBack;$("#sheetClose").onclick=closeSheet;
  $("#btnCenter").onclick=()=>{if(map)map.recenter()};
  $("#encRun").onclick=encBack;$("#modePhoto").onclick=()=>{if(E&&!E.over&&E.mode!=="photo")setMode("photo")};$("#modeNet").onclick=()=>{if(E&&!E.over&&E.mode!=="net")setMode("net")};$("#shutter").onclick=shoot;
  $("#modal").onclick=e=>{if(e.target.id==="modal"&&!$("#modalCard").querySelector(".cta,#rsYes"))closeModal()};
  initEncInput();addEventListener("resize",()=>{if(E)setupCanvas()});
  renderWxPill();renderHud();
  if(ST.started){go()}
  if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
function go(){ST.started=true;save();$("#start").classList.add("hidden");if(!ST.starter)setTimeout(starterFlow,600);if(ST.set.demo){initMap([34.2400,-118.5291]);onReady();setPos([34.2400,-118.5291]);showBanner("Test mode: tap the map to walk there",5000)}else{startGPS();setTimeout(()=>{if(!map)gpsFail("Still waiting for GPS.")},20000)}}
window.NC={get ST(){return ST},get SPAWNS(){return SPAWNS},get RAIDS(){return RAIDS},get map(){return map},challengesView,marketView,buddyView,profileView,eggsView,harvestView,openRaid,claimRaid,raidState,hatchEgg,addEgg,setPet,track,checkMiles,starterFlow,wxCard,onWalk,updRaids,pickCrew,startEncounter,setPos,success:(...a)=>success(...a),get E(){return E},G,sp,openSheet,bagView,groupView,speciesView,hostLogView,hostView,notesView,checkUnlocks};
boot();
})();
