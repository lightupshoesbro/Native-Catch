// Builds data.js for Native Catch from the Field Journal data and host rules.
const fs=require('fs'),vm=require('vm');
const SRC=process.argv[2], OUT=process.argv[3];
const D=JSON.parse(fs.readFileSync(SRC+'/data_v18.json','utf8'));
const AK=D.areas.map(a=>a.key);
// area records for a species: [{a:{key},n}]
const AR={};
for(const [lk,list] of Object.entries(D.rec)){const a=AK.find(k=>lk.startsWith(k));for(const r of list)(AR[r[0]]||(AR[r[0]]=[])).push({a:{key:a},n:r[2],m:r[4],c:r[3]})}
for(const [lk,list] of Object.entries(D.unc)){const a=AK.find(k=>lk.startsWith(k));for(const r of list){(AR[r[0]]||(AR[r[0]]=[])).push({a:{key:a},n:0,m:4095,c:r[2],u:1})}}
const INV=new Set();for(const list of Object.values(D.inv))for(const r of list)INV.add(r[0]);
const ctx={D,areaRecs:id=>AR[id]||[],console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(SRC+'/hosts.js','utf8')+';this.hLinksK=hLinksK;this.HG=HG;this.hNative=hNative;',ctx);
const sp=D.sp;
const native=id=>sp[id]&&sp[id].f!=='Pulicidae'&&!sp[id].i&&!INV.has(+id)&&AR[id];
const bugs=Object.keys(sp).filter(id=>sp[id].k==='a'&&native(id));
// ---- grouping
const SPLIT=new Set(['Eupeodes','Danaus']);
const byFam={};for(const id of bugs)(byFam[sp[id].f]||(byFam[sp[id].f]=[])).push(id);
const groups=[];
const MERGE={Entomobryidae:'Collembola',Bourletiellidae:'Collembola',Dicyrtomidae:'Collembola',Katiannidae:'Collembola',Tipulidae:'Tipuloidea',Limoniidae:'Tipuloidea',Archotermopsidae:'Isoptera',Heterotermitidae:'Isoptera',Kalotermitidae:'Isoptera'};
const merged={};for(const f of Object.keys(byFam))if(MERGE[f]){(merged[MERGE[f]]||(merged[MERGE[f]]={rank:'family',sci:MERGE[f],f,ids:[]})).ids.push(...byFam[f]);delete byFam[f]}
groups.push(...Object.values(merged));
for(const [f,ids] of Object.entries(byFam)){
  const byG={};for(const id of ids)(byG[sp[id].g]||(byG[sp[id].g]=[])).push(id);
  let rest=[];
  for(const [g,gi] of Object.entries(byG)){
    if(SPLIT.has(g)||(ids.length>=10&&gi.length>=3))groups.push({rank:'genus',sci:g,f,ids:gi});else rest.push(...gi)}
  if(rest.length)groups.push({rank:'family',sci:f,f,ids:rest});
}
const cnt=id=>(AR[id]||[]).reduce((a,x)=>a+x.n,0);
// ---- names
const NAME=JSON.parse(fs.readFileSync(__dirname+'/names.json','utf8'));
function plural(l){
  l=l.replace(/ \(.*\)/,'');
  const parts=l.split(' or ');
  const pl=w=>{const ws=w.split(' ');let x=ws.pop();
    if(/[^aeiou]y$/.test(x))x=x.slice(0,-1)+'ies';else if(/(s|x|ch|sh)$/.test(x)){if(!/thrips$/i.test(x))x+='es'}else x+='s';ws.push(x);return ws.join(' ')};
  const t=parts.map(pl).join(' & ');return t.replace(/\b\w/g,c=>c.toUpperCase()).replace(/'S\b/g,"'s")}
// ---- type for art
const BUTTER=new Set(['Nymphalidae','Papilionidae','Pieridae','Lycaenidae','Hesperiidae','Riodinidae']);
const BEES=new Set(['Apidae','Halictidae','Megachilidae','Andrenidae','Colletidae']);
function type(s){const o=s.o,f=s.f;
  if(o==='Coleoptera')return f==='Coccinellidae'?'ladybug':f==='Lampyridae'?'firefly':f==='Curculionidae'?'weevil':f==='Cerambycidae'?'longhorn':f==='Scarabaeidae'||f==='Pleocomidae'?'scarab':'beetle';
  if(o==='Lepidoptera')return BUTTER.has(f)?'butterfly':f==='Sphingidae'?'sphinx':'moth';
  if(o==='Hymenoptera')return BEES.has(f)?(s.g==='Bombus'||s.g==='Xylocopa'?'bumble':'bee'):f==='Formicidae'?'ant':f==='Mutillidae'||f==='Myrmosidae'?'velvet':['Cynipidae','Diplolepididae','Chalcididae','Leucospidae'].includes(f)?'gallwasp':f==='Tenthredinidae'?'sawfly':'wasp';
  if(o==='Diptera')return f==='Syrphidae'?'hoverfly':['Tipulidae','Limoniidae'].includes(f)?'cranefly':['Culicidae','Chironomidae','Cecidomyiidae','Simuliidae'].includes(f)?'midge':f==='Bombyliidae'?'beefly':'fly';
  if(o==='Odonata')return ['Coenagrionidae','Lestidae'].includes(f)?'damselfly':'dragonfly';
  if(o==='Orthoptera')return ['Acrididae','Tetrigidae'].includes(f)?'grasshopper':'cricket';
  if(o==='Mantodea')return 'mantis';
  if(o==='Hemiptera')return ['Pentatomidae','Scutelleridae'].includes(f)?'shieldbug':f==='Cicadidae'?'cicada':['Aphididae','Aleyrodidae','Psyllidae','Triozidae','Dactylopiidae'].includes(f)?'aphid':['Cicadellidae','Membracidae','Delphacidae'].includes(f)?'hopper':f==='Gerridae'?'strider':['Notonectidae','Belostomatidae','Gelastocoridae'].includes(f)?'waterbug':'truebug';
  if(o==='Araneae')return ['Araneidae','Tetragnathidae','Uloboridae'].includes(f)?'orbweaver':f==='Salticidae'?'jumper':f==='Theraphosidae'||f==='Antrodiaetidae'||f==='Halonoproctidae'||f==='Euctenizidae'?'tarantula':'spider';
  if(o==='Scorpiones')return 'scorpion';if(o==='Opiliones')return 'harvestman';if(o==='Ixodida'||o==='Sarcoptiformes')return 'mite';
  if(s.cl==='Chilopoda')return 'centipede';if(s.cl==='Entognatha')return 'springtail';
  if(o==='Blattodea')return f==='Blattellidae'||f==='Blattidae'?'roach':'termite';
  if(o==='Neuroptera'||o==='Raphidioptera')return 'lacewing';if(o==='Ephemeroptera')return 'mayfly';
  if(o==='Isopoda')return 'isopod';return 'tiny'}
// ---- specials
const W=(ws,why)=>({w:ws,why});
const WEATHER_ONLY={Pleocomidae:W(['rainy','storming'],'Rain beetle males fly only during and just after rain.'),Collembola:W(['foggy','rainy'],'Springtails need moisture and pop up in damp weather.'),Tipuloidea:W(['cloudy','foggy','rainy'],'Crane flies like cool, humid days.'),Isoptera:W(['rainy','storming'],'Termite swarmers leave their nests right after rain.'),
 Heterotermitidae:W(['rainy','storming'],'Termite swarmers leave the nest right after rain.'),Kalotermitidae:W(['rainy','storming'],'Drywood termites swarm on warm days after rain.'),Archotermopsidae:W(['rainy','storming'],'Dampwood termites swarm after fall rains.'),
 Rhaphidophoridae:W(['rainy','foggy'],'Camel crickets come out on damp nights.'),Bourletiellidae:W(['foggy','rainy'],'Springtails need moisture and pop up in damp weather.'),Entomobryidae:W(['foggy','rainy'],'Springtails need moisture and pop up in damp weather.'),Dicyrtomidae:W(['foggy','rainy'],'Springtails need moisture.'),Katiannidae:W(['foggy','rainy'],'Springtails need moisture.'),
 Trichoniscidae:W(['foggy','rainy'],'Tiny woodlice wander in damp air.'),Pompilidae:W(['sunny'],'Spider wasps hunt in hot sun.'),Mutillidae:W(['sunny'],'Velvet ants run over hot bare ground.'),Cicadidae:W(['sunny'],'Cicadas sing in the heat.'),
 Tipulidae:W(['cloudy','foggy','rainy'],'Crane flies like cool, humid days.'),Limoniidae:W(['cloudy','foggy','rainy'],'Crane flies like cool, humid days.'),Belostomatidae:W(['storming'],'Giant water bugs fly to new ponds on stormy nights.')};
const NIGHT_ONLY=new Set(['Lampyridae','Saturniidae','Vaejovidae']);
const BEEF=['Apidae','Halictidae','Megachilidae','Andrenidae','Colletidae'];
const UNLOCK={
 Eupeodes:{t:'sp',q:{o:'Diptera'},n:5,txt:'Photograph 5 different fly species'},
 Danaus:{t:'host',g:'Asclepias',n:1,txt:'Log milkweed as a host'},
 Chrysopidae:{t:'sp',q:{f:['Aphididae']},n:2,txt:'Catch 2 different aphid species'},
 Myrmeleontidae:{t:'sp',q:{f:['Formicidae']},n:4,txt:'Catch 4 different ant species'},
 Pompilidae:{t:'sp',q:{o:'Araneae'},n:5,txt:'Catch 5 different spider species'},
 Sphingidae:{t:'host',g:'Datura',n:1,txt:'Log sacred datura as a host'},
 Bombyliidae:{t:'sp',q:{f:BEEF},n:5,txt:'Catch 5 different bee species'},
 Meloidae:{t:'sp',q:{f:BEEF},n:10,txt:'Catch 10 different bee species'},
 Dactylopiidae:{t:'host',g:'Opuntia',n:1,txt:'Log a prickly pear as a host'},
 Aeshnidae:{t:'sp',q:{o:'Odonata'},n:5,txt:'Catch 5 dragonfly or damselfly species'},
 Tenthredinidae:{t:'host',g:'Salix',n:1,txt:'Log a willow as a host'},
 Pleocomidae:{t:'sp',q:{o:'Coleoptera'},n:5,txt:'Catch 5 different beetle species'},
 Saturniidae:{t:'sp',q:{o:'Lepidoptera',nf:[...BUTTER]},n:6,txt:'Catch 6 different moth species'},
 Riodinidae:{t:'host',g:'Baccharis',n:1,txt:'Log a baccharis (mule fat or coyote brush) as a host'},
 Belostomatidae:{t:'sp',q:{c:'W'},n:5,txt:'Catch 5 water-edge species'},
 Theraphosidae:{t:'sp',q:{o:'Araneae'},n:10,txt:'Catch 10 different spider species'},
 Mutillidae:{t:'sp',q:{o:'Hymenoptera',nf:BEEF.concat(['Formicidae'])},n:5,txt:'Catch 5 different wasp species'},
 Raphidiidae:{t:'host',g:'Quercus',n:1,also:{t:'all',n:20},txt:'Log an oak as a host and catch 20 species'},
 Vaejovidae:{t:'sp',q:{c:'G'},n:8,txt:'Catch 8 ground-dwelling species'},
 Lampyridae:{t:'all',n:25,txt:'Catch 25 different species'}};
// ---- hosts per bug species
const BYG={};for(const [id,s] of Object.entries(sp)){if(s.k==='a'||!native(id))continue;if(s.k==='p'&&!ctx.hNative(s))continue;(BYG[s.g]||(BYG[s.g]=[])).push(id)}
const FALL={F:'@NECTAR',P:'@SHRUB',W:'@WET',O:'@GRASS Eriogonum Artemisia',G:'Quercus Platanus Salix Juglans',S:'@SHRUB',A:'@NECTAR',N:'@NECTAR Salix Quercus',H:'Quercus Platanus Sambucus Juglans Heteromeles'};
const FALLF={G:['Agaricales','Polyporales'],H:['Polyporales'],W:[],N:[]};
function gensFor(spec){const out=[];for(const t of spec.split(' '))if(t[0]==='@')out.push(...ctx.HG[t.slice(1)].split(' '));else out.push(t);return out}
const HOST={},used=new Set();
function bugCat(id){const r=AR[id]||[];const c={};for(const x of r)c[x.c]=(c[x.c]||0)+1+x.n;return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]||'P'}
for(const id of bugs){
  let L=[...ctx.hLinksK(+id,'p'),...ctx.hLinksK(+id,'f')].filter(r=>native(r.id)&&(sp[r.id].k!=='p'||ctx.hNative(sp[r.id])));
  let rows=L.slice(0,14).map(r=>[r.id,r.rel]);
  if(!rows.length){const c=bugCat(id);
    const ids=gensFor(FALL[c]||'@SHRUB').flatMap(g=>BYG[g]||[]);
    const sc=ids.map(x=>[x,cnt(x)]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>[+x[0],c==='F'||c==='A'||c==='N'?'nectar':'near']);
    for(const o of (FALLF[c]||[])){const fs=Object.keys(sp).filter(x=>sp[x].k==='f'&&native(x)&&sp[x].o===o).sort((a,b)=>cnt(b)-cnt(a)).slice(0,3);for(const x of fs)sc.push([+x,'near'])}
    rows=sc;rows.fb=1}
  HOST[id]=rows.map(r=>[r[0],r[1]]);for(const r of rows)used.add(String(r[0]));
}
// ---- output species table
const S={};
const trim=(t,n)=>!t?'':t.length<=n?t:t.slice(0,t.lastIndexOf('.',n)+1||n)+'';
function mmask(id){let m=0;for(const x of AR[id]||[])m|=(x.m>0?x.m:0);return m||4095}
function areaCounts(id){const o={};for(const x of AR[id]||[])o[x.a.key]=(o[x.a.key]||0)+x.n+(x.u?0:1);return o}
for(const id of [...bugs,...used]){const s=sp[id];
  S[id]=[s.n||s.s,s.s,s.k,s.o,s.f,s.g,s.l||'',s.fd||'',s.w||'',trim(s.ab,520),s.tip||'',s.k==='a'?bugCat(id):(AR[id]||[])[0]?.c||'',mmask(id),areaCounts(id),s.cl||'']}
// ---- groups output
const tot=g=>g.ids.reduce((a,id)=>a+cnt(id),0);
const G=groups.map(g=>{const s=sp[g.ids[0]];const key=g.sci;const t=tot(g);
  const lab=Object.entries(g.ids.reduce((o,id)=>(o[sp[id].l]=(o[sp[id].l]||0)+1,o),{})).sort((a,b)=>b[1]-a[1])[0][0];
  const name=NAME[key]||plural(lab);
  const top=g.ids.slice().sort((a,b)=>cnt(b)-cnt(a));
  const areas={};for(const id of g.ids)for(const [a,n] of Object.entries(areaCounts(id)))areas[a]=(areas[a]||0)+n;
  const cats={};for(const id of g.ids){const c=bugCat(id);cats[c]=(cats[c]||0)+1+cnt(id)}
  const cat=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0][0];
  const tier=t>=120?0:t>=30?1:t>=8?2:3;
  const types={};for(const id of g.ids){const ty=type(sp[id]);types[ty]=(types[ty]||0)+1}
  return {k:key,r:g.rank,n:name,o:s.o,cl:s.cl,f:g.f,c:cat,t:tier,tot:t,ty:Object.entries(types).sort((a,b)=>b[1]-a[1])[0][0],ids:top.map(Number),a:areas,
    wo:WEATHER_ONLY[key]||WEATHER_ONLY[g.f]||null,night:NIGHT_ONLY.has(g.f)?1:0,u:UNLOCK[key]||null}});
const KEEP_MIN=+(process.env.KEEP_MIN||20);
const EGG={Tettigoniidae:0,Oecanthidae:0,Gerridae:0,Megachilidae:0,Thomisidae:0,Membracidae:0,Cerambycidae:1,Buprestidae:1,Scolopendridae:1,Elateridae:1,Copestylum:1,Sclerosomatidae:1,Halonoproctidae:2,Amelidae:3,Staphylinidae:2,Gelastocoridae:2,Scoliidae:3,Sesiidae:2};
const Gk=G.filter(g=>g.tot>=KEEP_MIN||g.u||g.wo||g.night||EGG[g.k]!=null);for(const g of Gk)if(EGG[g.k]!=null&&!(g.tot>=KEEP_MIN||g.u||g.wo||g.night)){g.egg=1;g.t=EGG[g.k]}G.length=0;G.push(...Gk);
const keptBugs=new Set(G.flatMap(g=>g.ids.map(String)));const keptHosts=new Set();
for(const id of Object.keys(HOST)){if(!keptBugs.has(id)){delete HOST[id];continue}for(const r of HOST[id])keptHosts.add(String(r[0]))}
for(const id of Object.keys(S))if(!keptBugs.has(id)&&!keptHosts.has(id))delete S[id];
G.sort((a,b)=>(a.cl+a.o+a.f+a.k).localeCompare(b.cl+b.o+b.f+b.k));
G.forEach((g,i)=>g.no=i+1);
const AREAS=D.areas.map(a=>({key:a.key,name:a.name,short:a.short,sub:a.sub,hab:a.habitat}));
const out={v:1,areas:AREAS,S,G,H:HOST,catN:D.cats.a,hcat:{p:D.cats.p,f:D.cats.f}};
fs.writeFileSync(OUT,'window.NC_DATA='+JSON.stringify(out)+';');
console.log('groups',G.length,'species',Object.keys(S).length,'bugs',bugs.length,'hosts',used.size,'bytes',fs.statSync(OUT).size);
console.log('tiers',[0,1,2,3].map(t=>G.filter(g=>g.t===t).length),'bugs kept',keptBugs.size,'hosts kept',keptHosts.size);
if(process.env.NAMES)fs.writeFileSync(process.env.NAMES,G.map(g=>g.k+'|'+g.r+'|'+g.n+'|'+g.ids.length+'|'+g.ty+'|'+sp[g.ids[0]].n).join('\n'));
