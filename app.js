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
function renderWxPill(){$("#wxIcon").textContent=wxIcon();$("#wxText").textContent=(W.temp!=null&&ST.set.wx==="auto"?Math.round(W.temp)+"° ":"")+WX[curWx()].n;document.body.classList.toggle("night",isNight());FX.set(curWx(),isNight())}

/* ---------- state */
const DEF={v:1,xp:0,film:30,vials:10,bait:1,baitUntil:0,dist:0,caught:{},hosts:{},unlocked:{},done:{},stops:{},surveys:0,catches:0,lastDay:"",log:[],
  set:{units:"mi",cam:false,demo:false,wx:"auto"}};
let ST=Object.assign({},DEF,JSON.parse(localStorage.getItem("nc_save")||"{}"));ST.set=Object.assign({},DEF.set,ST.set||{});
let saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(()=>localStorage.setItem("nc_save",JSON.stringify(ST)),300)}
function dailyRefill(){const d=new Date().toDateString();if(ST.lastDay!==d){ST.lastDay=d;let msg=[];if(ST.film<25){msg.push(`+${25-ST.film} film`);ST.film=25}if(ST.vials<6){msg.push(`+${6-ST.vials} vials`);ST.vials=6}
  const cut=now()-6*3600e3;for(const k in ST.done)if(ST.done[k]<cut)delete ST.done[k];save();if(msg.length&&ST.started)toast("New day! "+msg.join(", "))}}
const LV=L=>250*L*(L-1)+150*(L-1)*(L-1)*(L-1)/3|0;
function level(){let L=1;while(L<50&&ST.xp>=LV(L+1))L++;return L}
const RANKS=[[1,"Volunteer"],[5,"Seasonal Aide"],[10,"Biological Science Technician"],[15,"Wildlife Biologist"],[20,"Entomologist"],[25,"Ecologist"],[30,"Senior Ecologist"],[40,"Refuge Manager"]];
const rank=L=>RANKS.filter(r=>L>=r[0]).pop()[1];
function addXP(n){const L0=level();ST.xp+=n;const L1=level();renderHud();if(L1>L0){ST.film+=10;ST.vials+=5;ST.bait+=1;queueModal(()=>modalLevel(L1))}}
function renderHud(){const L=level();$("#hudLvl").textContent=L;const a=LV(L),b=LV(L+1);$("#hudXp").style.width=Math.min(100,(ST.xp-a)/(b-a)*100)+"%"}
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

/* ---------- map */
let map,meMarker,pos=null,follow=true,lastFix=null;const markers=new Map();const stopMarkers=new Map();
const PLAYER_SVG=`<svg viewBox="0 0 40 56"><ellipse cx="20" cy="52" rx="10" ry="3.5" fill="rgba(0,0,0,.25)"/><path d="M13 30h14l2 18h-6l-3-10-3 10h-6z" fill="#3b5a3a"/><rect x="11" y="18" width="18" height="15" rx="6" fill="#d9a441"/><rect x="25" y="19" width="8" height="12" rx="3" fill="#7a4a2a"/><circle cx="20" cy="13" r="7" fill="#f1c9a5"/><ellipse cx="20" cy="8" rx="13" ry="3.2" fill="#8a5a2b"/><path d="M13 8q7-10 14 0z" fill="#a06a35"/><rect x="13" y="7" width="14" height="2" fill="#3b2a18"/></svg>`;
function initMap(start){
  map=L.map("map",{zoomControl:false,minZoom:15,maxZoom:20,zoomSnap:.5,tap:true,attributionControl:true}).setView(start,18);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:20,maxNativeZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://open-meteo.com/">Open-Meteo</a> · <a href="https://www.inaturalist.org">iNaturalist</a>'}).addTo(map);
  meMarker=L.marker(start,{icon:L.divIcon({className:"",html:`<div class="player"><div class="acc"></div>${PLAYER_SVG}</div>`,iconSize:[64,64],iconAnchor:[32,58]}),zIndexOffset:1000,interactive:false}).addTo(map);
  map.on("dragstart",()=>{follow=false});
  map.on("click",e=>{if(ST.set.demo)walkTo([e.latlng.lat,e.latlng.lng])});
}
function setPos(p,acc){const prev=pos;pos=p;if(meMarker)meMarker.setLatLng(p);if(follow&&map)map.panTo(p,{animate:true,duration:.5});
  if(prev){const d=dist(prev,p);const dt=(now()-(lastFix||now()))/1000||1;if(d>3&&d<200&&d/dt<9&&(acc==null||acc<45)){ST.dist+=d;save()}}lastFix=now();
  const ak=areaAt(p[0],p[1]);const a=ak?AREA[ak].name:"Around the Valley";if($("#hudArea").dataset.k!==String(ak)){$("#hudArea").dataset.k=String(ak);$("#hudArea").innerHTML=`<span>📍 ${esc(a)}</span>`;if(ST.started&&ak)showBanner(`Entering ${a}: local spawn pool active`,4000)}
  if(!W.at||now()-W.at>10*60e3||(W.lat&&dist([W.lat,W.lng],p)>5000)){if(!fetchWeather.busy){fetchWeather.busy=1;fetchWeather(p[0],p[1]).finally(()=>fetchWeather.busy=0)}}
  loadStops(p);refreshSpawns()}
let walkT=0;function walkTo(t){if(!pos)return;cancelAnimationFrame(walkT);const a=pos.slice(),d=dist(a,t),dur=Math.min(12000,d/14*1000);const t0=performance.now();
  const step=ts=>{const k=Math.min(1,(ts-t0)/dur);setPos([a[0]+(t[0]-a[0])*k,a[1]+(t[1]-a[1])*k]);if(k<1)walkT=requestAnimationFrame(step)};follow=true;walkT=requestAnimationFrame(step)}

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
function stopReady(s){return !ST.stops[s.id]||now()-ST.stops[s.id]>5*60e3}
function renderStops(){if(!map||!pos)return;for(const s of STOPS){const d=dist(pos,[s.lat,s.lng]);const vis=d<450;let m=stopMarkers.get(s.id);
  if(!vis){if(m){map.removeLayer(m);stopMarkers.delete(s.id)}continue}
  const used=!stopReady(s);const cls="stop"+(used?" used":"");
  if(!m){m=L.marker([s.lat,s.lng],{icon:L.divIcon({className:"",html:`<div class="${cls}"><div class="pole"></div><div class="base"></div><div class="head">${THEMES[s.th].i}</div></div>`,iconSize:[54,62],iconAnchor:[27,58]})}).addTo(map);m.on("click",()=>openStop(s));m._used=used;stopMarkers.set(s.id,m)}
  else if(m._used!==used){m.setIcon(L.divIcon({className:"",html:`<div class="${cls}"><div class="pole"></div><div class="base"></div><div class="head">${THEMES[s.th].i}</div></div>`,iconSize:[54,62],iconAnchor:[27,58]}));m._used=used}}}
function nearStop(lat,lng){let b=null,bd=90;for(const s of STOPS){const d=dist([lat,lng],[s.lat,s.lng]);if(d<bd){bd=d;b=s}}return b}
const REACH=()=>ST.set.demo?80:70;
function openStop(s){const d=dist(pos,[s.lat,s.lng]);const T=THEMES[s.th];const ready=stopReady(s);
  const left=ready?0:Math.ceil((5*60e3-(now()-ST.stops[s.id]))/60e3);
  modal(`<div style="font-size:56px">${T.i}</div><h2>${esc(T.n)}</h2>${s.name?`<p class="p"><b>${esc(s.name)}</b></p>`:""}<p class="p">${esc(T.t)}</p>
   <div class="chips" style="justify-content:center">${T.c.map(c=>`<span class="chip">Boosts: ${esc(CATN[c])}</span>`).join("")}</div>
   ${d>REACH()?`<p class="p">You're ${fmtD(d)} away. Walk closer to survey it.</p><button class="btn sec" data-close>OK</button>`:ready?`<button class="cta" id="doSurvey">Survey this spot</button>`:`<p class="p">Surveyed. It recovers in ${left} min.</p><button class="btn sec" data-close>OK</button>`}`);
  const b=$("#doSurvey");if(b)b.onclick=()=>{const r=rng(h32(s.id+now()));const film=3+Math.floor(r()*3),vial=r()<.6?1+Math.floor(r()*2):0,bait=r()<.12?1:0;ST.film+=film;ST.vials+=vial;ST.bait+=bait;ST.stops[s.id]=now();ST.surveys++;save();addXP(40);renderStops();
    closeModal();toast(`${T.i} +${film} film${vial?` · +${vial} vial${vial>1?"s":""}`:""}${bait?" · +1 sugar bait":""} · +40 XP`)}}

/* ---------- spawns */
const CLAT=.0009,CLNG=.00108,VIS=330,WIN=600;let poolCache={};
function groupWeight(g,ak,wx,night,month,theme){
  if(isLocked(g))return 0;if(g.night&&!night)return 0;let w=TIERW[g.t];
  if(g.wo){if(!g.wo.w.includes(wx))return 0;w*=3}
  if(ak){const n=g.a[ak]||0;w*=n>0?1+Math.log2(1+n):.12}else{const n=Object.values(g.a).reduce((a,b)=>a+b,0);w*=n>0?.6+Math.log2(1+n)*.5:.1}
  w*=(WXM[wx]&&WXM[wx][g.c])||1;
  if(night){if(g.c==="N")w*=3;if(g.c==="F"||g.c==="A")w*=.25;if(g.ty==="butterfly"||g.ty==="dragonfly"||g.ty==="damselfly")w*=.08}else if(g.c==="N")w*=.35;
  if(!(g.mask&(1<<month)))w*=.2;
  if(theme&&THEMES[theme].c.includes(g.c))w*=3;return w}
function pool(ak,theme){const wx=curWx(),night=isNight(),month=new Date().getMonth();const key=[ak,theme,wx,night,month].join("|");if(poolCache[key])return poolCache[key];
  const items=G.map(g=>[g,groupWeight(g,ak,wx,night,month,theme)]).filter(x=>x[1]>0);return poolCache[key]=items}
function spawnsNear(p){const out=[];const t=now()/1000;const ci=Math.floor(p[1]/CLNG),cj=Math.floor(p[0]/CLAT);const R=Math.ceil(VIS/95);
  const bait=ST.baitUntil>now();
  for(let i=ci-R;i<=ci+R;i++)for(let j=cj-R;j<=cj+R;j++){const clat=j*CLAT,clng=i*CLNG;const cc=[clat+CLAT/2,clng+CLNG/2];const dc=dist(p,cc);if(dc>VIS+60)continue;
    const base=h32(i+","+j);const ph=base%WIN;const win=Math.floor((t+ph)/WIN);const r=rng(h32(i+","+j+","+win));
    const ak=areaAt(cc[0],cc[1]);let dens=ak?.32:.22;if(bait&&dc<220)dens+=.55;
    let n=r()<dens?(r()<.28?2:1):0;if(bait&&dc<220&&r()<.5)n++;
    for(let k=0;k<n;k++){const lat=clat+r()*CLAT,lng=clng+r()*CLNG;const id=`${i}_${j}_${win}_${k}`;const gr=r();if(ST.done[id])continue;
      const st=nearStop(lat,lng);const items=pool(areaAt(lat,lng),st?st.th:null);let tot=0;for(const x of items)tot+=x[1];let x=gr*tot,g=null;for(const it of items){x-=it[1];if(x<=0){g=it[0];break}}if(!g)continue;
      const d=dist(p,[lat,lng]);if(d>VIS)continue;out.push({id,lat,lng,g,d,ak:areaAt(lat,lng),exp:(win+1)*WIN-ph})}}
  return out}
let SPAWNS=[];let refT=0;
function refreshSpawns(force){if(!map||!pos)return;if(!force&&now()-refT<1500)return;refT=now();SPAWNS=spawnsNear(pos);const keep=new Set();
  for(const s of SPAWNS){keep.add(s.id);const near=s.d<=REACH();let m=markers.get(s.id);const seen=!!ST.caught[s.g.k];
    const cls=`spawn t${s.g.t}${s.g.wo?" wo":""}${near?"":" far"}`;
    if(!m){m=L.marker([s.lat,s.lng],{icon:spawnIcon(s,cls,seen),zIndexOffset:near?500:0}).addTo(map);m.on("click",()=>tapSpawn(s.id));m._cls=cls;markers.set(s.id,m)}
    else if(m._cls!==cls){m.setIcon(spawnIcon(s,cls,seen));m._cls=cls;m.setZIndexOffset(near?500:0)}}
  for(const [id,m] of markers)if(!keep.has(id)){map.removeLayer(m);markers.delete(id)}
  renderNearby();renderStops()}
function spawnIcon(s,cls,seen){return L.divIcon({className:"",html:`<div class="${cls}"><div class="disc"></div><div class="ring"><img src="${Art.bugIcon(s.g.ty,s.g.k,64)}" alt=""></div>${seen?"":`<span class="new">NEW</span>`}</div>`,iconSize:[58,58],iconAnchor:[29,40]})}
function renderNearby(){const list=SPAWNS.slice().sort((a,b)=>a.d-b.d).slice(0,10);
  $("#nearby").innerHTML=list.map(s=>`<button class="nb${s.d<=REACH()?" inrange":""}" data-id="${s.id}"><img src="${Art.bugIcon(s.g.ty,s.g.k,64)}">${fmtNear(s.d)}</button>`).join("");
  $("#nearby").querySelectorAll(".nb").forEach(b=>b.onclick=()=>{const s=SPAWNS.find(x=>x.id===b.dataset.id);if(!s)return;if(s.d<=REACH())tapSpawn(s.id);else{map.panTo([s.lat,s.lng]);follow=false;toast(`${s.g.n}: ${fmtD(s.d)} away`)}})}
function tapSpawn(id){const s=SPAWNS.find(x=>x.id===id);if(!s)return;s.d=dist(pos,[s.lat,s.lng]);
  if(s.d>REACH()){toast(`${s.g.n} · ${fmtD(s.d)} away. Get closer!`);return}startEncounter(s)}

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
  if(H)photo(H.id,p=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{if(E)E.bg=im};im.src=p.md});
  setupCanvas();if(STAGE)STAGE.set(ty,g.k,TINY.has(ty)?.55:.46);E.bug=newBug();setMode(null);encHint("Choose Photo or Net");updCounts();cancelAnimationFrame(loopT);last=performance.now();loopT=requestAnimationFrame(loop)}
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
  if(E.mode==="photo"&&!E.over){const R=E.ret;const inside=Math.hypot(b.x-R.x,b.y-R.y)<74;E.inside=inside;E.focus+=dt*(inside?(moving(b)?.3:.85):-1.3);E.focus=Math.max(0,Math.min(1,E.focus))}
  draw(dt);loopT=requestAnimationFrame(loop)}
function drawBg(){const c=bgx;c.setTransform(DPR,0,0,DPR,0,0);if(ST.set.cam&&camOn){c.clearRect(0,0,CW,CH);return}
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
function shoot(){if(!E||E.over||E.mode!=="photo")return;if(ST.film<=0){toast("Out of film. Survey a stop for more.");return}ST.film--;E.shots++;updCounts();save();
  E.fx.push({k:"flash",t:.35});let q=E.focus*100-(moving(E.bug)?15:0)+(Math.random()*8-4);if(!E.inside)q=Math.min(q,15);q=Math.max(0,Math.min(100,q));
  if(q>=40){const lab=q>=88?"Excellent!":q>=68?"Great!":"Nice!";E.fx.push({k:"txt",s:lab,col:"#fff",t:1});E.over=true;setTimeout(()=>success("photo",q),650)}
  else{E.fx.push({k:"txt",s:"Too blurry",col:"#ffb0a0",t:1});E.focus*=.3;missed()}}
function netSwing(){const P=E.path;if(P.length<3){return}const len=P.reduce((a,p,i)=>i?a+Math.hypot(p.x-P[i-1].x,p.y-P[i-1].y):0,0);if(len<70){E.path=[];return}
  const b=E.bug;let md=1e9;for(let i=1;i<P.length;i++){md=Math.min(md,segD(b.x,b.y-b.z,P[i-1].x,P[i-1].y,P[i].x,P[i].y))}E.swings++;
  const hitR=48*bugScale()+(TINY.has(E.ty)?8:0);const chance=[.93,.84,.72,.6][E.g.t]*(b.fly&&moving(b)?.85:1);
  setTimeout(()=>{if(E)E.path=[]},250);
  if(md<hitR&&Math.random()<chance){if(ST.vials<=0){toast("No vials left!");return}ST.vials--;updCounts();save();E.fx.push({k:"txt",s:"Netted!",col:"#fff",t:1});E.over=true;setTimeout(()=>success("net",70),650)}
  else{E.fx.push({k:"txt",s:md<hitR?"It slipped out!":"Missed!",col:"#ffb0a0",t:1});missed()}}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay;const l=dx*dx+dy*dy||1;let t=((px-ax)*dx+(py-ay)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))}
function missed(){const b=E.bug;b.st="move";b.tm=0;bugThink(b,0);const p=[.06,.1,.16,.22][E.g.t]+(FLYT.has(E.ty)?.06:0)+(E.shots+E.swings>4?.1:0);
  if(Math.random()<p){E.over=true;b.gone=true;const a=Math.random()*Math.PI*2;b.vx=Math.cos(a)*700;b.vy=-Math.abs(Math.sin(a))*700-200;b.fly=true;encHint("");
    setTimeout(()=>{fled();},900)}}
function fled(){if(!E)return;ST.done[E.s.id]=now();save();const g=E.g;endEncounter();refreshSpawns(true);modal(`<div style="font-size:48px">💨</div><h2>It got away!</h2><p class="p">The ${esc(g.n.toLowerCase())} took off. Keep walking. There are more out there.</p><button class="btn" data-close>OK</button>`)}
function endEncounter(){cancelAnimationFrame(loopT);E=null;if(STAGE)STAGE.clear();$("#enc3d").style.filter="none";$("#enc").classList.add("hidden");stopCam()}
let camStream=null,camOn=false;async function startCam(){try{camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});const v=$("#encVideo");v.srcObject=camStream;await v.play();camOn=true}catch(e){camOn=false;$("#enc").classList.remove("cam")}}
function stopCam(){camOn=false;if(camStream){camStream.getTracks().forEach(t=>t.stop());camStream=null}}

/* ---------- catching */
function stars(q){return q>=88?3:q>=68?2:1}
function success(how,q){const e=E;const g=e.g,sid=e.sid,H=e.host;endEncounter();ST.done[e.s.id]=now();
  const newG=!ST.caught[g.k];const C=ST.caught[g.k]||(ST.caught[g.k]={n:0,first:now(),sp:{}});C.n++;const newS=!C.sp[sid];const R=C.sp[sid]||(C.sp[sid]={n:0,best:0,photo:0,net:0,first:now(),hosts:{}});
  R.n++;R[how]++;if(how==="photo")R.best=Math.max(R.best,q);let newH=false;if(H){R.hosts[H.id]=1;newH=!ST.hosts[H.id];const HL=ST.hosts[H.id]||(ST.hosts[H.id]={n:0,first:now(),bugs:{}});HL.n++;HL.bugs[sid]=(HL.bugs[sid]||0)+1;HL.rel=H.rel}
  ST.catches++;ST.log.unshift({sid,g:g.k,h:H&&H.id,how,q:Math.round(q),t:now(),ak:e.s.ak});ST.log=ST.log.slice(0,60);
  let xp=100+[0,50,150,300][g.t]+(how==="photo"?(q>=88?100:q>=68?50:0):0);const bonus=[];if(newG){xp+=500;bonus.push("New group +500")}if(newS){xp+=250;bonus.push("New species +250")}if(newH){xp+=150;bonus.push("New host +150")}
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
function renderSheet(){const v=stack[stack.length-1];if(!v){$("#sheet").classList.add("hidden");return}const r=v();$("#sheetTitle").textContent=r.title;$("#sheetBody").innerHTML=r.html;$("#sheet").classList.remove("hidden");$("#sheetBack").style.visibility=stack.length>1?"visible":"hidden";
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
    return `<button class="cell${C?"":L?" lock":" miss"}" data-g="${g.k}"><div class="ph" ${best?`data-ph="${best}"`:""}><img class="art" src="${Art.bugIcon(g.ty,g.k,96)}"></div><span class="no">#${String(g.no).padStart(3,"0")}</span><span class="tb tb${g.t}"></span>${L?`<span class="lk">🔒</span>`:""}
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
   <div class="chips"><span class="chip t${g.t}">${TIER[g.t]}</span><span class="chip">${esc(CATN[g.c]||"")}</span>${g.wo?`<span class="chip wx">Only when ${g.wo.w.map(w=>WX[w].n.toLowerCase()).join("/")}</span>`:""}${g.night?`<span class="chip wx">Night only</span>`:""}${g.u?`<span class="chip ${L?"lock":""}">${L?"🔒 Locked":"🔓 Unlocked"}</span>`:""}</div>
   ${g.u?`<div class="card"><h3>${L?"How to unlock":"Unlocked by"}</h3><p class="p">${esc(g.u.txt)}</p><div class="bar"><i style="width:${ub?ua/ub*100:0}%"></i></div><small>${ua}/${ub}</small></div>`:""}
   ${g.wo?`<div class="card"><h3>Weather special</h3><p class="p">${esc(g.wo.why)}</p></div>`:""}
   <div class="card"><h3>About this group</h3><p class="p">${esc(top.fd)}</p>${top.w?`<p class="p"><b>Where:</b> ${esc(top.w)}</p>`:""}<p class="p"><b>Best weather:</b> ${bestWx(g.c).map(w=>WX[w].i+" "+WX[w].n).join(", ")}</p><h3 style="margin-top:10px">Active months</h3>${monthsHtml(g.mask)}</div>
   <div class="card"><h3>Species (${C?Object.keys(C.sp).length:0}/${g.ids.length} found)</h3>${rows}</div>
   <div class="card"><h3>Local records by area</h3><div class="chips">${areaList(g.a)}</div></div>`,wire:r=>{wireLinks(r);if(v3)NC3D.viewer(r.querySelector("#gHero"),g.ty,g.k)}}}
function speciesView(id){const s=sp(id);const g=SG[id];const R=ST.caught[g.k]&&ST.caught[g.k].sp[id];const hosts=DATA.H[id]||[];
  const hrows=hosts.map(([hid,rel])=>{const h=sp(hid);if(!h)return "";const got=!!ST.hosts[hid];return `<button class="row${got?"":" miss"}" data-h="${hid}" style="width:100%;text-align:left"><div class="th" data-ph="${hid}">${h.k==="f"?"🍄":"🌿"}</div><div class="tx"><b>${esc(h.n)}</b><i>${esc(h.s)}</i><small>${esc(RELB[rel]||rel)}${got?" · logged":""}</small></div></button>`}).join("");
  return {title:s.n,html:`<div class="hero" data-ph="${id}" data-sz="md"><img class="art" src="${Art.bugIcon(g.ty,g.k,200)}"><span class="att" id="att"></span><div class="cap"><b>${esc(s.n)}</b><i>${s.n!==s.s?esc(s.s):esc(s.f)}</i></div></div>
   <div class="chips"><button class="chip t${g.t}" data-g="${g.k}">${esc(g.n)} ›</button><span class="chip">${esc(s.f)}</span><span class="chip">${esc(s.o)}</span><span class="chip">${esc(CATN[s.c]||"")}</span></div>
   ${R?`<div class="card"><h3>Your record</h3><dl class="kv"><dt>Caught</dt><dd>${R.n} time${R.n>1?"s":""} (${R.photo} photo, ${R.net} net)</dd>${R.best?`<dt>Best photo</dt><dd>${"★".repeat(stars(R.best))} ${Math.round(R.best)}%</dd>`:""}<dt>First found</dt><dd>${new Date(R.first).toLocaleDateString()}</dd></dl></div>`:`<div class="card"><p class="p" style="margin:0">You haven't found this species yet.</p></div>`}
   <div class="card"><h3>About</h3><p class="p">${esc(s.ab||s.fd)}</p>${s.fd&&s.ab?`<p class="p"><b>Role:</b> ${esc(s.fd)}</p>`:""}${s.w?`<p class="p"><b>Where to look:</b> ${esc(s.w)}</p>`:""}${s.tip?`<p class="p"><b>Tip:</b> ${esc(s.tip)}</p>`:""}<h3 style="margin-top:10px">Active months</h3>${monthsHtml(s.m)}</div>
   <div class="card"><h3>Plants & fungi it uses (${hosts.length})</h3>${hrows||`<p class="p">No host links yet.</p>`}</div>
   <div class="card"><h3>Local records</h3><div class="chips">${areaList(s.a)}</div><div class="links"><a href="https://www.inaturalist.org/taxa/${id}" target="_blank" rel="noopener">iNaturalist ›</a><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(s.s.replace(/ /g,"_"))}" target="_blank" rel="noopener">Wikipedia ›</a></div></div>`,
   wire:r=>{wireLinks(r);photo(id,p=>{const a=r.querySelector("#att");if(a)a.textContent=p.att||""})}}}
let hostTab="all";
function hostLogView(){const L=HOST_IDS.filter(id=>hostTab==="all"||sp(id).k===hostTab);const got=L.filter(id=>ST.hosts[id]);const miss=L.filter(id=>!ST.hosts[id]).sort((a,b)=>HOSTS[b].length-HOSTS[a].length);
  const cell=(id,g)=>{const h=sp(id);return `<button class="cell${g?"":" miss"}" data-h="${id}"><div class="ph" ${g?`data-ph="${id}"`:""} style="font-size:34px">${g?"":h.k==="f"?"🍄":"🌿"}</div><div class="nm">${esc(h.n)}</div><div class="ct">${g?`${Object.keys(ST.hosts[id].bugs).length} bug${Object.keys(ST.hosts[id].bugs).length>1?"s":""} found`:`${HOSTS[id].length} bugs use it`}</div></button>`};
  return {title:"Host Log",html:`<div class="summary"><div class="stat"><b>${HOST_IDS.filter(i=>ST.hosts[i]&&sp(i).k==="p").length}</b><span>plants logged</span></div><div class="stat"><b>${HOST_IDS.filter(i=>ST.hosts[i]&&sp(i).k==="f").length}</b><span>fungi logged</span></div><div class="stat"><b>${HOST_IDS.length}</b><span>possible hosts</span></div></div>
   <p class="p" style="color:var(--mute)">Every bug you catch is found on a real native plant or fungus it uses. Each one gets logged here with its info card.</p>
   <div class="tabs">${[["all","All"],["p","Plants"],["f","Fungi & lichens"]].map(([k,n])=>`<button class="tab${hostTab===k?" on":""}" data-tab="${k}">${n}</button>`).join("")}</div>
   ${got.length?`<h3 style="color:var(--forest);margin:6px 2px">Logged</h3><div class="grid">${got.map(id=>cell(id,1)).join("")}</div>`:""}
   <h3 style="color:var(--forest);margin:14px 2px 6px">Still to find</h3><div class="grid">${miss.slice(0,150).map(id=>cell(id,0)).join("")}</div>${miss.length>150?`<p class="p" style="text-align:center;color:var(--mute)">+${miss.length-150} more</p>`:""}`,
   wire:r=>{wireLinks(r);r.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{hostTab=b.dataset.tab;renderSheet()})}}}
function hostView(id){const h=sp(id);const HL=ST.hosts[id];const users=(HOSTS[id]||[]).slice().sort((a,b)=>(RELW[b[1]]||1)-(RELW[a[1]]||1));
  const rows=users.map(([bid,rel])=>{const b=sp(bid),g=SG[bid];const got=ST.caught[g.k]&&ST.caught[g.k].sp[bid];const here=HL&&HL.bugs[bid];return `<button class="row${got?"":" miss"}" data-s="${bid}" style="width:100%;text-align:left"><div class="th" ${got?`data-ph="${bid}"`:""}><img src="${Art.bugIcon(g.ty,g.k,64)}"></div><div class="tx"><b>${esc(b.n)}</b><i>${b.n!==b.s?esc(b.s):esc(b.f)}</i><small>${esc(RELB[rel]||rel)}${here?" · you found it here":""}</small></div></button>`}).join("");
  const hc=(HCAT[h.k]||{})[h.c]||"";
  return {title:h.n,html:`<div class="hero" data-ph="${id}" data-sz="md" style="font-size:80px">${h.k==="f"?"🍄":"🌿"}<span class="att" id="att"></span><div class="cap"><b>${esc(h.n)}</b><i>${esc(h.s)} · ${esc(h.f)}</i></div></div>
   <div class="chips"><span class="chip">${h.k==="f"?"Fungus or lichen":"Native plant"}</span>${hc?`<span class="chip">${esc(hc)}</span>`:""}${HL?`<span class="chip t0">Logged ${new Date(HL.first).toLocaleDateString()}</span>`:`<span class="chip lock">Not logged yet</span>`}</div>
   <div class="card"><h3>About</h3><p class="p">${esc(h.ab||h.fd)}</p>${h.fd&&h.ab?`<p class="p"><b>Type:</b> ${esc(h.fd)}</p>`:""}${h.w?`<p class="p"><b>Where:</b> ${esc(h.w)}</p>`:""}${h.tip?`<p class="p"><b>Tip:</b> ${esc(h.tip)}</p>`:""}<h3 style="margin-top:10px">Seen in months</h3>${monthsHtml(h.m)}</div>
   <div class="card"><h3>Bugs that use it (${users.length})</h3>${rows}</div>
   <div class="card"><h3>Local records</h3><div class="chips">${areaList(h.a)}</div><div class="links"><a href="https://www.inaturalist.org/taxa/${id}" target="_blank" rel="noopener">iNaturalist ›</a><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(h.s.replace(/ /g,"_"))}" target="_blank" rel="noopener">Wikipedia ›</a></div></div>`,
   wire:r=>{wireLinks(r);photo(id,p=>{const a=r.querySelector("#att");if(a)a.textContent=p.att||""})}}}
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
   <div class="card"><h3>About</h3><p class="p">Native Catch uses ${G.length} catchable groups covering ${G.reduce((a,g)=>a+g.ids.length,0)} native arthropod species and ${HOST_IDS.length} native host plants and fungi, from iNaturalist records in your 7 Valley areas. Host links come from your Field Journal. Species photos are from iNaturalist contributors. Live weather is from Open-Meteo. Map data © OpenStreetMap contributors, tiles from openstreetmap.org.</p></div>`,
   wire:r=>{wireLinks(r);r.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>{const k=b.dataset.sw;ST.set[k]=!ST.set[k];save();if(k==="demo"){if(ST.set.demo){showBanner("Test mode: tap the map to walk there",5000);if(!pos)setPos([34.2400,-118.5291])}}renderSheet()});
     const u=r.querySelector("#setUnits");u.value=ST.set.units;u.onchange=()=>{ST.set.units=u.value;save();renderSheet();renderNearby()};
     const w=r.querySelector("#setWx");w.value=ST.set.wx;w.onchange=()=>{ST.set.wx=w.value;save();onWeather(true);renderSheet()};
     const ub=r.querySelector("#useBait");if(ub)ub.onclick=()=>{if(ST.bait<1)return;ST.bait--;ST.baitUntil=now()+30*60e3;save();refreshSpawns(true);toast("🍯 Sugar bait set out. Bugs are drawn to you for 30 minutes.");renderSheet()};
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

/* ---------- location */
let watchId=null;
function startGPS(){if(!navigator.geolocation){gpsFail("This browser has no location access.");return}
  watchId=navigator.geolocation.watchPosition(p=>{if(ST.set.demo)return;const q=[p.coords.latitude,p.coords.longitude];if(!map){initMap(q);onReady()}setPos(q,p.coords.accuracy)},
    e=>gpsFail(e.code===1?"Location permission was denied. Turn it on in Settings › Safari › Location (or the app's settings).":"Couldn't get your location yet."),{enableHighAccuracy:true,maximumAge:3000,timeout:25000})}
function gpsFail(msg){if(map&&pos&&!ST.set.demo){showBanner("📡 "+msg,6000);return}ST.set.demo=true;save();if(!map){initMap([34.2400,-118.5291]);onReady()}setPos(pos||[34.2400,-118.5291]);showBanner("📡 "+msg+" Test mode is on: tap the map to walk.",8000)}
function onReady(){renderHud();setInterval(()=>{if(pos){refreshSpawns(true)}},4000);setInterval(()=>{if(pos&&now()-W.at>10*60e3)fetchWeather(pos[0],pos[1])},60e3);setInterval(dailyRefill,60e3);dailyRefill()}

/* ---------- boot */
function boot(){
  const lc=$("#logoBug").getContext("2d");lc.translate(120,120);lc.scale(1.6,1.6);lc.rotate(-.3);let lt=0;(function spin(){lc.save();lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,240,240);lc.restore();Art.drawBug(lc,"butterfly",["#f08a24","#1b1b1b"],lt+=.016,{fly:true});if(!$("#start").classList.contains("hidden"))requestAnimationFrame(spin)})();
  $("#bagIc").innerHTML=`<img src="${Art.bugIcon("ladybug","bag",84)}">`;
  $("#btnStart").onclick=()=>{ST.set.demo=false;go()};$("#btnDemo").onclick=()=>{ST.set.demo=true;go()};
  $("#btnBag").onclick=()=>openSheet(bagView);$("#btnHosts").onclick=()=>openSheet(hostLogView);$("#btnNotes").onclick=()=>openSheet(notesView);$("#btnMe").onclick=()=>openSheet(notesView);
  $("#hudWx").onclick=()=>{const wx=curWx();modal(`<div style="font-size:56px">${wxIcon()}</div><h2>${WX[wx].n}${isNight()?" night":""}</h2><p class="p">${esc(WX[wx].d)}</p><div class="wxgrid">${Object.keys(WX).map(k=>`<div class="wxopt${k===wx?" on":""}"><span>${WX[k].i}</span>${WX[k].n}</div>`).join("")}</div><p class="p" style="margin-top:10px;font-size:12px;color:var(--mute)">${W.temp!=null?Math.round(W.temp)+"°F · wind "+Math.round(W.wind)+" mph · ":""}Weather changes which bugs spawn. Some only appear in one kind of weather.</p><button class="btn" data-close>OK</button>`)};
  $("#sheetBack").onclick=sheetBack;$("#sheetClose").onclick=closeSheet;
  $("#btnCenter").onclick=()=>{follow=true;if(pos)map.setView(pos,Math.max(map.getZoom(),17.5))};
  $("#encRun").onclick=encBack;$("#modePhoto").onclick=()=>{if(E&&!E.over&&E.mode!=="photo")setMode("photo")};$("#modeNet").onclick=()=>{if(E&&!E.over&&E.mode!=="net")setMode("net")};$("#shutter").onclick=shoot;
  $("#modal").onclick=e=>{if(e.target.id==="modal"&&!$("#modalCard").querySelector(".cta,#rsYes"))closeModal()};
  initEncInput();addEventListener("resize",()=>{if(E)setupCanvas()});
  renderWxPill();renderHud();
  if(ST.started){go()}
  if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
function go(){ST.started=true;save();$("#start").classList.add("hidden");if(ST.set.demo){initMap([34.2400,-118.5291]);onReady();setPos([34.2400,-118.5291]);showBanner("Test mode: tap the map to walk there",5000)}else{startGPS();setTimeout(()=>{if(!map)gpsFail("Still waiting for GPS.")},20000)}}
window.NC={get ST(){return ST},get SPAWNS(){return SPAWNS},startEncounter,setPos,success:(...a)=>success(...a),get E(){return E},G,sp,openSheet,bagView,groupView,speciesView,hostLogView,hostView,notesView,checkUnlocks};
boot();
})();
