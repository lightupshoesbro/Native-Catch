/* Native Catch: the tilted 3D map. Ground, streets and building shapes come from OpenStreetMap and are painted in the colors of
   the Valley's native habitats (grassland, coastal sage scrub, oak woodland, riparian, washes). Also draws the walking ranger,
   the pet bug, mystery bush spawns with rarity rings, survey posts and raid sites. */
(function(){
"use strict";
const T=window.THREE;if(!T){window.NCWorld=null;return}
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x||0,y||0,z||0);
const MLAT=110574,mlng=lat=>111320*Math.cos(lat*PI/180);
function h32(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---------- toon kit ---------- */
const grad=(()=>{const d=new Uint8Array([90,90,90,255,160,160,160,255,215,215,215,255,255,255,255,255]);const t=new T.DataTexture(d,4,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const MC={};const tn=c=>MC[c]||(MC[c]=new T.MeshToonMaterial({color:c,gradientMap:grad}));
function olMat(w){const m=new T.MeshBasicMaterial({color:0x1d140e,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*"+w.toFixed(3)+";")};m.customProgramCacheKey=()=>"wol"+w;return m}
const OL=olMat(.09),OLS=olMat(.05);
function mk(par,g,c,o){o=o||{};const me=new T.Mesh(g,typeof c==="string"?tn(c):c);if(o.p)me.position.set(...o.p);if(o.r)me.rotation.set(...o.r);if(o.s)me.scale.set(...o.s);par.add(me);if(o.ol!==false)me.add(new T.Mesh(g,o.thin?OLS:OL));return me}
const G={sph:new T.SphereGeometry(1,16,12),cyl:new T.CylinderGeometry(1,1,1,10),cone:new T.ConeGeometry(1,1,10),box:new T.BoxGeometry(1,1,1),cap:new T.CapsuleGeometry(1,1,4,10)};
function canvasTex(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
/* ---------- habitat palette ---------- */
const wet=(()=>{const m=new Date().getMonth();return m<=4||m===11})();/* green season Dec-May, golden Jun-Nov */
const HAB={
 grass:{c:wet?"#a8c27a":"#cdbb84",d:wet?"#8fb064":"#b59f68",n:"Valley grassland"},
 park:{c:wet?"#9fc476":"#b8c47e",d:"#86ab5e",n:"Park meadow"},
 scrub:{c:"#a3ab84",d:"#7d8a62",n:"Coastal sage scrub"},
 chap:{c:"#859468",d:"#5f7048",n:"Chaparral"},
 wood:{c:"#7d9a58",d:"#56733c",n:"Oak woodland"},
 wetl:{c:"#86ad70",d:"#5f8a4e",n:"Riparian willows"},
 water:{c:"#7fb3c4",d:"#5f98ad",n:"Creek and pond"},
 sand:{c:"#ddcba2",d:"#c8b386",n:"Sandy wash"},
 farm:{c:wet?"#b9c47e":"#d3c08a",d:"#b3a36c",n:"Old field"},
 res:{c:"#c9c49a",d:"#b2ad84",n:"Garden neighborhood"},
 urban:{c:"#d2cbb0",d:"#bdb596",n:"Town"},
 park2:{c:"#9cc070",d:"#80a85a"},
 lot:{c:"#ddd6c0",d:"#cfc7ae"}};
const CLS={grass:1,park:2,scrub:3,chap:4,wood:5,wetl:6,water:7,sand:8,farm:9,res:10,urban:11,lot:12,road:20,bldg:21,path:22};
function areaClass(t){const l=t.landuse,n=t.natural,le=t.leisure;
  if(n==="water"||l==="reservoir"||l==="basin"||t.water)return "water";if(n==="wetland")return "wetl";if(n==="wood"||l==="forest"||l==="orchard")return "wood";
  if(n==="scrub"||n==="heath")return "scrub";if(n==="sand"||n==="bare_rock"||n==="scree"||n==="beach"||l==="quarry")return "sand";if(n==="grassland"||l==="meadow"||l==="grass"||l==="village_green"||l==="cemetery"||l==="recreation_ground")return "grass";
  if(le==="park"||le==="garden"||le==="golf_course"||le==="nature_reserve"||le==="playground"||le==="pitch"||le==="dog_park")return "park";if(l==="farmland"||l==="allotments")return "farm";
  if(l==="residential")return "res";if(l==="commercial"||l==="retail"||l==="industrial"||l==="construction"||l==="railway"||l==="education"||l==="institutional")return "urban";if(t.amenity==="parking")return "lot";return null}
const AORD=["res","urban","lot","farm","grass","park","scrub","chap","sand","wood","wetl","water"];
const RW={motorway:16,trunk:14,primary:12,secondary:11,tertiary:9,unclassified:7,residential:7,living_street:6,service:4.5,motorway_link:8,trunk_link:7,primary_link:7,secondary_link:7,tertiary_link:6,pedestrian:5,track:3.5,footway:2.4,path:2.2,cycleway:2.6,bridleway:2.4,steps:2};
/* ---------- OSM tiles ---------- */
const TLAT=.006,TLNG=.007;
function tileKey(lat,lng){return Math.floor(lat/TLAT)+"_"+Math.floor(lng/TLNG)}
let MI=0;async function fetchTile(key){const [i,j]=key.split("_").map(Number);const s=i*TLAT,w=j*TLNG,n=s+TLAT,e=w+TLNG;
  const c=localStorage.getItem("nc_t2_"+key);if(c)try{return JSON.parse(c)}catch(_){}
  const q=`[out:json][timeout:25][bbox:${s},${w},${n},${e}];(way[building];way[highway];way[landuse];way[natural];way[leisure];way[waterway];way[amenity=parking];relation[landuse];relation[natural];relation[leisure];);out geom qt;`;
  const M=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter","https://maps.mail.ru/osm/tools/overpass/api/interpreter"];let j2=null;for(let a=0;a<M.length&&!j2;a++){const k=(MI+a)%M.length;try{const r=await fetch(M[k]+"?data="+encodeURIComponent(q));if(r.ok){const tx=await r.text();if(tx[0]==="{"){j2=JSON.parse(tx);MI=k}}}catch(_){}}if(!j2)throw new Error("overpass");
  const P=g=>{const a=[];for(const p of g)a.push(Math.round((p.lat-s)*1e5),Math.round((p.lon-w)*1e5));return a};const D={b:[],r:[],a:[],w:[]};
  for(const el of j2.elements||[]){const t=el.tags||{};
    if(el.type==="way"&&el.geometry){if(t.building){const lv=+t["building:levels"]||0;D.b.push([lv?Math.min(40,lv*3.3):0,P(el.geometry)]);continue}
      if(t.highway&&RW[t.highway]){D.r.push([t.highway,P(el.geometry)]);continue}if(t.waterway){D.w.push([t.waterway==="river"?10:t.waterway==="canal"?8:4,P(el.geometry)]);continue}
      const cl=areaClass(t);if(cl)D.a.push([cl,P(el.geometry)])}
    else if(el.type==="relation"&&el.members){const cl=areaClass(t);if(!cl)continue;for(const m of el.members)if(m.role==="outer"&&m.geometry)D.a.push([cl,P(m.geometry)])}}
  try{localStorage.setItem("nc_t2_"+key,JSON.stringify(D))}catch(_){try{for(const k of Object.keys(localStorage))if(k.startsWith("nc_t2_"))localStorage.removeItem(k);localStorage.setItem("nc_t2_"+key,JSON.stringify(D))}catch(__){}}
  return D}
/* ---------- the world ---------- */
function init(el,cb){
  const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(1.75,devicePixelRatio||1));R.outputColorSpace=T.SRGBColorSpace;R.domElement.id="world";el.appendChild(R.domElement);
  const S=new T.Scene();const sky=new T.Color("#cfe6ef");S.background=sky;S.fog=new T.Fog(sky,260,520);
  const hemi=new T.HemisphereLight(0xfff8e4,0x56664a,1.6);S.add(hemi);const sun=new T.DirectionalLight(0xfff2d8,1.9);sun.position.set(80,160,60);S.add(sun);
  const cam=new T.PerspectiveCamera(44,1,1,1400);
  let O=null;const toXZ=(lat,lng)=>[(lng-O[1])*mlng(O[0]),-(lat-O[0])*MLAT];const toLL=(x,z)=>[O[0]-z/MLAT,O[1]+x/mlng(O[0])];
  const base=new T.Mesh(new T.PlaneGeometry(4000,4000),tn(wet?"#a9bd80":"#c4b787"));base.rotation.x=-PI/2;base.position.y=-.3;S.add(base);
  const world=new T.Group();S.add(world);
  /* camera state */
  let yaw=0,dist=125,el0=.6,P=V(),tgt=V(),dragging=null,pinch=null,paused=false;
  function size(){const w=el.clientWidth,h=el.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener("resize",size);size();
  /* ---------- tiles ---------- */
  const TILES=new Map();
  function tileOrigin(key){const [i,j]=key.split("_").map(Number);return [i*TLAT,j*TLNG]}
  function paintTile(key,D){const [s,w]=tileOrigin(key);const Wm=TLNG*mlng(s+TLAT/2),Hm=TLAT*MLAT;const N=1024,C=128;const r0=rng(h32("tile"+key));
    const toPx=(a,k,n)=>{const out=[];for(let q=0;q<a.length;q+=2)out.push(a[q+1]/1e5/TLNG*n,n-a[q]/1e5/TLAT*n);return out};
    const cls=document.createElement("canvas");cls.width=cls.height=C;const cx=cls.getContext("2d");cx.imageSmoothingEnabled=false;
    const tex=canvasTex(N,N,(x)=>{/* natural mosaic underneath everything */const mos=[["grass",.5],["scrub",.3],["chap",.12],["wood",.08]];
      x.fillStyle=HAB.grass.c;x.fillRect(0,0,N,N);cx.fillStyle=`rgb(${CLS.grass},0,0)`;cx.fillRect(0,0,C,C);
      for(let i=0;i<70;i++){const px=r0()*N,py=r0()*N,rr=30+r0()*110;let u=r0(),k="grass";for(const [kk,p] of mos){u-=p;if(u<=0){k=kk;break}}
        blob(x,px,py,rr,HAB[k].c,r0);blob(cx,px*C/N,py*C/N,rr*C/N,`rgb(${CLS[k]},0,0)`,r0)}
      const poly=(ctx,pts,n)=>{ctx.beginPath();for(let q=0;q<pts.length;q+=2)q?ctx.lineTo(pts[q],pts[q+1]):ctx.moveTo(pts[q],pts[q+1]);ctx.closePath()};
      const areas=D.a.slice().sort((a,b)=>AORD.indexOf(a[0])-AORD.indexOf(b[0]));
      for(const [k,a] of areas){const H=HAB[k];if(!H)continue;poly(x,toPx(a,0,N));x.fillStyle=H.c;x.fill();poly(cx,toPx(a,0,C));cx.fillStyle=`rgb(${CLS[k]},0,0)`;cx.fill();
        if(k!=="water"&&k!=="lot"&&k!=="urban"){x.save();poly(x,toPx(a,0,N));x.clip();const n=k==="wood"?120:40;for(let i=0;i<n;i++){const p=toPx(a,0,N);const q=Math.floor(r0()*p.length/2)*2;dot(x,p[q]+(r0()-.5)*80,p[q+1]+(r0()-.5)*80,4+r0()*(k==="wood"?14:8),H.d)}x.restore()}
        if(k==="water"){x.strokeStyle="#5a8fa0";x.lineWidth=2;poly(x,toPx(a,0,N));x.stroke()}}
      /* speckle texture so open ground never looks flat */
      for(let i=0;i<2600;i++){const px=r0()*N,py=r0()*N;const k=cx.getImageData(Math.floor(px*C/N),Math.floor(py*C/N),1,1).data[0];const H=Object.values(HAB)[0];const hk=Object.keys(CLS).find(z=>CLS[z]===k);const hh=HAB[hk]||HAB.grass;
        if(hk==="water"||hk==="lot")continue;dot(x,px,py,1.2+r0()*2.6,r0()<.5?hh.d:shade(hh.c,1.08))}
      for(const [ww,a] of D.w){const p=toPx(a,0,N);x.lineCap=x.lineJoin="round";x.strokeStyle=HAB.wetl.d;x.lineWidth=(ww+14)/Wm*N;line(x,p);x.stroke();x.strokeStyle=HAB.water.c;x.lineWidth=ww/Wm*N;line(x,p);x.stroke();
        cx.strokeStyle=`rgb(${CLS.wetl},0,0)`;cx.lineWidth=(ww+18)/Wm*C;line(cx,toPx(a,0,C));cx.stroke()}
      /* streets: soft edge first, then fill; paths are dotted dirt trails */
      const roads=D.r.slice().sort((a,b)=>(RW[a[0]]||4)-(RW[b[0]]||4));x.lineCap=x.lineJoin="round";
      for(const [hw,a] of roads){const wd=(RW[hw]||5)/Wm*N,p=toPx(a,0,N);const trail=wd<3.2/Wm*N;
        if(trail){x.setLineDash([wd*1.4,wd*1.1]);x.strokeStyle="#d8c49a";x.lineWidth=wd*1.25;line(x,p);x.stroke();x.setLineDash([])}
        else{x.strokeStyle="#b8ab88";x.lineWidth=wd+5;line(x,p);x.stroke()}}
      for(const [hw,a] of roads){const wd=(RW[hw]||5)/Wm*N,p=toPx(a,0,N);if(wd<3.2/Wm*N)continue;x.strokeStyle=wd>11/Wm*N?"#f2ead2":"#ece3c8";x.lineWidth=wd;line(x,p);x.stroke();
        cx.strokeStyle=`rgb(${CLS.road},0,0)`;cx.lineWidth=Math.max(1,(RW[hw]||5)/Wm*C*1.3);line(cx,toPx(a,0,C));cx.stroke()}
      for(const [hgt,a] of D.b){const p=toPx(a,0,N);x.fillStyle="rgba(60,50,30,.18)";poly(x,p.map((v,q)=>v+(q%2?6:5)));x.fill();poly(cx,toPx(a,0,C));cx.fillStyle=`rgb(${CLS.bldg},0,0)`;cx.fill()}
      if(!D.a.length&&!D.r.length&&!D.b.length){/* no map data: draw a few wandering trails */for(let i=0;i<3;i++){x.strokeStyle="#d8c49a";x.lineWidth=7;x.setLineDash([10,8]);x.beginPath();let px=r0()*N,py=0;x.moveTo(px,py);for(let k=0;k<12;k++){px+=(r0()-.5)*200;py+=N/12;x.lineTo(px,py)}x.stroke();x.setLineDash([])}}});
    const ground=new T.Mesh(new T.PlaneGeometry(Wm,Hm),new T.MeshLambertMaterial({map:tex}));ground.rotation.x=-PI/2;const [ox,oz]=toXZ(s+TLAT/2,w+TLNG/2);ground.position.set(ox,0,oz);
    const grp=new T.Group();grp.add(ground);
    const cd=cx.getImageData(0,0,C,C).data;const clsAt=(u,v)=>cd[(Math.min(C-1,Math.floor(v*C))*C+Math.min(C-1,Math.floor(u*C)))*4];
    /* buildings: extruded footprints with flat roofs, merged into one mesh */
    if(D.b.length)grp.add(buildMesh(D.b,s,w,Wm,Hm,ox,oz,key));
    /* plants */
    grp.add(vegetation(key,clsAt,Wm,Hm,ox,oz,r0));
    world.add(grp);return {grp,tex,clsAt,Wm,Hm,ox,oz}}
  function buildMesh(B,s,w,Wm,Hm,ox,oz,key){const pos=[],nor=[],col=[];const WALL=["#f1e7d2","#e8dcc2","#ede4d6","#dfe2d2","#f0dcc8"],ROOF=["#d8b494","#c98d6a","#d6cbb4","#bfae94","#cf9b77"];
    const r=rng(h32("b"+key));const c3=new T.Color();
    const push=(a,b,c,n,cc)=>{pos.push(...a,...b,...c);for(let i=0;i<3;i++){nor.push(n.x,n.y,n.z);col.push(cc.r,cc.g,cc.b)}};
    for(const [lv,a] of B){const pts=[];for(let q=0;q<a.length;q+=2)pts.push(new T.Vector2(a[q+1]/1e5/TLNG*Wm-Wm/2+ox,-(a[q]/1e5/TLAT*Hm-Hm/2)+oz));if(pts.length>3&&pts[0].distanceTo(pts[pts.length-1])<.01)pts.pop();if(pts.length<3)continue;
      const h=lv||(3.6+r()*3.2);const wc=new T.Color(WALL[Math.floor(r()*WALL.length)]),rc=new T.Color(ROOF[Math.floor(r()*ROOF.length)]);wc.convertSRGBToLinear();rc.convertSRGBToLinear();
      const cw=T.ShapeUtils.isClockWise(pts);const P2=cw?pts.slice().reverse():pts;
      for(let i=0;i<P2.length;i++){const p=P2[i],q=P2[(i+1)%P2.length];const n=V(q.y-p.y,0,-(q.x-p.x)).normalize().multiplyScalar(-1);const shadeK=.82+.18*Math.abs(n.x);c3.copy(wc).multiplyScalar(shadeK);
        push([p.x,0,p.y],[q.x,0,q.y],[q.x,h,q.y],n,c3);push([p.x,0,p.y],[q.x,h,q.y],[p.x,h,p.y],n,c3)}
      const tri=T.ShapeUtils.triangulateShape(P2,[]);const up=V(0,1,0);for(const [i0,i1,i2] of tri){const a0=P2[i0],a1=P2[i1],a2=P2[i2];push([a0.x,h,a0.y],[a2.x,h,a2.y],[a1.x,h,a1.y],up,rc)}}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
    return new T.Mesh(g,BMAT)}
  const BMAT=new T.MeshLambertMaterial({vertexColors:true});
  /* instanced plants per habitat */
  function vegetation(key,clsAt,Wm,Hm,ox,oz,r){const grp=new T.Group();const lists={};const add=(k,x,z,s,ry)=>{(lists[k]||(lists[k]=[])).push([x,z,s,ry])};
    const n=Math.round(Wm*Hm/220);for(let i=0;i<n;i++){const u=r(),v=r();const c=clsAt(u,v);const x=u*Wm-Wm/2+ox,z=v*Hm-Hm/2+oz;const q=r(),s=.75+r()*.6,ry=r()*6.28;
      if(c===CLS.wood){if(q<.32)add("oak",x,z,s,ry);else if(q<.5)add("shrub",x,z,s,ry)}
      else if(c===CLS.scrub){if(q<.26)add("sage",x,z,s,ry);else if(q<.34)add("buck",x,z,s,ry);else if(q<.37)add("oak",x,z,s*.8,ry)}
      else if(c===CLS.chap){if(q<.4)add("chap",x,z,s,ry)}
      else if(c===CLS.wetl){if(q<.25)add("willow",x,z,s,ry);else if(q<.5)add("cattail",x,z,s,ry)}
      else if(c===CLS.grass||c===CLS.farm){if(q<.18)add("tuft",x,z,s,ry);else if(q<.22)add("flower",x,z,s,ry);else if(q<.235)add("oak",x,z,s,ry)}
      else if(c===CLS.park){if(q<.05)add("oak",x,z,s,ry);else if(q<.1)add("sycamore",x,z,s,ry);else if(q<.2)add("tuft",x,z,s,ry);else if(q<.24)add("flower",x,z,s,ry)}
      else if(c===CLS.res){if(q<.06)add("street",x,z,s,ry);else if(q<.1)add("shrub",x,z,s,ry);else if(q<.12)add("flower",x,z,s,ry)}
      else if(c===CLS.urban){if(q<.03)add("street",x,z,s,ry)}
      else if(c===CLS.sand){if(q<.05)add("rock",x,z,s,ry);else if(q<.08)add("cactus",x,z,s,ry);else if(q<.12)add("buck",x,z,s*.8,ry)}}
    const m4=new T.Matrix4(),qq=new T.Quaternion(),sc=V(),ps=V();
    for(const k in lists){const parts=PLANTS[k];for(const [g,mat] of parts){const L=lists[k];const im=new T.InstancedMesh(g,mat,L.length);
      L.forEach(([x,z,s,ry],i)=>{qq.setFromAxisAngle(V(0,1,0),ry);sc.set(s,s,s);ps.set(x,0,z);m4.compose(ps,qq,sc);im.setMatrixAt(i,m4)});im.instanceMatrix.needsUpdate=true;grp.add(im)}}
    return grp}
  function merge(list){/* merge geometries (position+normal) after applying transforms */const pos=[],nor=[];for(const [g0,mtx] of list){const g=g0.index?g0.toNonIndexed():g0.clone();g.applyMatrix4(mtx);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));return g}
  const M4=(x,y,z,sx,sy,sz,rx,ry,rz)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),V(sx,sy==null?sx:sy,sz==null?sx:sz));
  const blobTree=(n,R,y0,spread,seed)=>{const r=rng(seed);const L=[];for(let i=0;i<n;i++){const a=i/n*6.28+r(),d=spread*(.3+r()*.7);L.push([G.sph,M4(Math.cos(a)*d,y0+r()*R*.8,Math.sin(a)*d,R*(.7+r()*.5),R*(.6+r()*.35),R*(.7+r()*.5))])}L.push([G.sph,M4(0,y0+R*.7,0,R*1.05,R*.8,R*1.05)]);return merge(L)};
  const lam=c=>new T.MeshToonMaterial({color:c,gradientMap:grad});
  const PLANTS={
    oak:[[merge([[G.cyl,M4(0,2.2,0,.7,4.4,.7)],[G.cyl,M4(1,4.2,0,.35,2.6,.35,0,0,-.7)],[G.cyl,M4(-.9,4,.4,.35,2.4,.35,.4,0,.8)]]),lam("#6b5034")],[blobTree(6,3.4,5.6,4.2,1),lam("#4f7a36")]],
    sycamore:[[merge([[G.cyl,M4(0,3.5,0,.6,7,.6)]]),lam("#e8e0d0")],[blobTree(5,3,8,3,2),lam("#79a24a")]],
    street:[[merge([[G.cyl,M4(0,2.5,0,.45,5,.45)]]),lam("#6b5034")],[blobTree(4,2.4,5.8,2,3),lam("#5f8f40")]],
    willow:[[merge([[G.cyl,M4(0,1.8,0,.4,3.6,.4)]]),lam("#7a6448")],[blobTree(6,2.2,4.2,2.6,4),lam("#8aae58")]],
    shrub:[[blobTree(4,1.4,1,1.2,5),lam("#5e8a44")]],
    sage:[[blobTree(5,1.2,.9,1.3,6),lam("#9aa88a")]],
    buck:[[blobTree(4,1,.7,1,7),lam("#8a9a6a")],[merge([[G.sph,M4(.4,1.7,.2,.45,.3,.45)],[G.sph,M4(-.5,1.5,-.3,.4,.28,.4)],[G.sph,M4(.1,1.8,-.5,.35,.25,.35)]]),lam(wet?"#f4ecea":"#c98a6a")]],
    chap:[[blobTree(6,1.6,1.4,1.8,8),lam("#4f6a3c")]],
    tuft:[[merge([[G.cone,M4(0,.7,0,.6,1.4,.6)],[G.cone,M4(.5,.5,.2,.4,1,.4,0,0,-.4)],[G.cone,M4(-.4,.55,-.2,.45,1.1,.45,.3,0,.4)]]),lam(wet?"#7fa84e":"#c9b06a")]],
    flower:[[merge([[G.cone,M4(0,.5,0,.5,1,.5)]]),lam("#6f9a48")],[merge([[G.sph,M4(.2,1.1,0,.32)],[G.sph,M4(-.25,.95,.2,.28)],[G.sph,M4(0,1,-.3,.26)]]),lam(["#f2a33a","#b07ad8","#f4d84a"][0])]],
    cattail:[[merge([[G.cyl,M4(0,1.6,0,.08,3.2,.08)],[G.cyl,M4(.5,1.4,.3,.08,2.8,.08)],[G.cyl,M4(-.4,1.5,-.2,.08,3,.08)]]),lam("#7a9a48")],[merge([[G.cap,M4(0,3,0,.18,.45,.18)],[G.cap,M4(.5,2.6,.3,.17,.42,.17)],[G.cap,M4(-.4,2.8,-.2,.17,.42,.17)]]),lam("#6a4a2a")]],
    rock:[[merge([[G.sph,M4(0,.4,0,1.2,.7,1)],[G.sph,M4(.9,.3,.3,.6,.45,.6)]]),lam("#a9a196")]],
    cactus:[[merge([[G.sph,M4(0,1,0,.9,1,.25)],[G.sph,M4(.7,2,0,.7,.8,.22,0,0,-.5)],[G.sph,M4(-.6,1.9,.1,.6,.7,.2,0,.3,.5)]]),lam("#6f9a50")]]};
  function blob(x,px,py,r,c,rr){x.fillStyle=c;x.beginPath();const n=9;for(let i=0;i<=n;i++){const a=i/n*6.283,d=r*(.7+rr()*.5);x[i?"lineTo":"moveTo"](px+Math.cos(a)*d,py+Math.sin(a)*d)}x.fill()}
  function dot(x,px,py,r,c){x.fillStyle=c;x.beginPath();x.arc(px,py,r,0,6.283);x.fill()}
  function line(x,p){x.beginPath();for(let q=0;q<p.length;q+=2)q?x.lineTo(p[q],p[q+1]):x.moveTo(p[q],p[q+1])}
  function shade(c,k){const x=new T.Color(c);x.multiplyScalar(k);return "#"+x.getHexString()}
  const LOADING=new Set(),FAIL={};
  function placeholder(k){if(!TILES.has(k)&&TILES.size<12)TILES.set(k,Object.assign(paintTile(k,{a:[],r:[],b:[],w:[]}),{fallback:true}))}
  function ensureTiles(lat,lng){const need=[];const c=tileKey(lat,lng);need.push(c);for(const dl of[-1,0,1])for(const dg of[-1,0,1]){const k=tileKey(lat+dl*TLAT*.75,lng+dg*TLNG*.75);if(!need.includes(k))need.push(k)}
    for(const k of need){const t=TILES.get(k);if((t&&!t.fallback)||LOADING.has(k))continue;if(FAIL[k]&&Date.now()-FAIL[k].t<FAIL[k].n*45e3){placeholder(k);continue}
      if(LOADING.size>=2){if(!t)setTimeout(()=>{if(!TILES.has(k))placeholder(k)},1500);continue}
      LOADING.add(k);const ph=setTimeout(()=>placeholder(k),1500);
      fetchTile(k).then(D=>{if(TILES.has(k))unload(k);TILES.set(k,paintTile(k,D));cb.onTiles&&cb.onTiles()}).catch(e=>{FAIL[k]={t:Date.now(),n:Math.min(10,((FAIL[k]&&FAIL[k].n)||0)+1)};placeholder(k)}).finally(()=>{clearTimeout(ph);LOADING.delete(k);if(lastLL)setTimeout(()=>ensureTiles(lastLL[0],lastLL[1]),50)})}
    for(const k of [...TILES.keys()])if(!need.includes(k)){const [i,j]=k.split("_").map(Number),[ci,cj]=c.split("_").map(Number);if(Math.abs(i-ci)>2||Math.abs(j-cj)>2)unload(k)}}
  let lastLL=null;
  function unload(k){const t=TILES.get(k);if(!t)return;world.remove(t.grp);t.grp.traverse(o=>{if(o.geometry&&!Object.values(G).includes(o.geometry)&&!PLANT_GEO.has(o.geometry))o.geometry.dispose()});t.tex.dispose();TILES.delete(k)}
  const PLANT_GEO=new Set(Object.values(PLANTS).flat().map(p=>p[0]));
  function habitatAt(lat,lng){const k=tileKey(lat,lng);const t=TILES.get(k);if(!t)return null;const [s,w]=tileOrigin(k);const c=t.clsAt((lng-w)/TLNG,1-(lat-s)/TLAT);const name=Object.keys(CLS).find(z=>CLS[z]===c);return name}
  /* ---------- the ranger ---------- */
  const PL=new T.Group();S.add(PL);const BODY=new T.Group();PL.add(BODY);const LIMB={};let outfit={hat:"#8a5a2b",shirt:"#d9a441",pants:"#3b5a3a",pack:"#7a4a2a"};
  function buildPlayer(){BODY.clear();if(LIMB.acc)PL.remove(LIMB.acc);const sk=outfit.skin||"#f1c9a5";const s=1.25;
    const leg=(sx)=>{const g=new T.Group();g.position.set(sx*.9*s,4.2*s,0);BODY.add(g);mk(g,G.cap,outfit.pants,{p:[0,-1.7*s,0],s:[.62*s,1.5*s,.62*s]});mk(g,G.sph,"#4a3426",{p:[0,-3.8*s,.35*s],s:[.75*s,.5*s,1.05*s]});return g};
    LIMB.l=leg(-1);LIMB.r=leg(1);
    mk(BODY,G.cap,outfit.shirt,{p:[0,6*s,0],s:[1.55*s,1.6*s,1.15*s]});mk(BODY,G.box,"#c8b48a",{p:[0,6.1*s,.95*s],s:[2.3*s,2.2*s,.25*s],ol:true});
    mk(BODY,G.box,outfit.pack,{p:[0,6.4*s,-1.35*s],s:[2.1*s,2.6*s,1.1*s]});mk(BODY,G.cyl,"#5a3a22",{p:[0,7.9*s,-1.35*s],s:[.9*s,.5*s,.9*s],r:[0,0,PI/2]});
    const arm=(sx)=>{const g=new T.Group();g.position.set(sx*1.85*s,7.4*s,0);BODY.add(g);mk(g,G.cap,outfit.shirt,{p:[0,-1.2*s,0],s:[.48*s,1.1*s,.48*s]});mk(g,G.sph,sk,{p:[0,-2.55*s,0],s:[.52*s,.52*s,.52*s]});return g};
    LIMB.la=arm(-1);LIMB.ra=arm(1);
    const net=new T.Group();LIMB.ra.add(net);mk(net,G.cyl,"#8a6a3a",{p:[0,-2.6*s,.9*s],s:[.12*s,3.2*s,.12*s],r:[PI/2.3,0,0]});mk(net,new T.TorusGeometry(1,.1,6,18),"#7a4a2a",{p:[0,-2.1*s,2.6*s],s:[.8*s,.8*s,.8*s],r:[PI/2.6,0,0]});
    mk(BODY,G.sph,sk,{p:[0,9.6*s,0],s:[1.35*s,1.35*s,1.3*s]});mk(BODY,G.sph,"#1a1410",{p:[-.45*s,9.8*s,1.18*s],s:[.16*s,.2*s,.1*s],ol:false});mk(BODY,G.sph,"#1a1410",{p:[.45*s,9.8*s,1.18*s],s:[.16*s,.2*s,.1*s],ol:false});
    mk(BODY,G.sph,outfit.hair||"#6a4a2a",{p:[0,10.3*s,-.25*s],s:[1.38*s,.9*s,1.3*s],ol:false});
    mk(BODY,G.cyl,outfit.hat,{p:[0,10.85*s,0],s:[2.7*s,.18*s,2.7*s]});mk(BODY,G.cyl,outfit.hat,{p:[0,11.5*s,0],s:[1.3*s,1.2*s,1.3*s]});mk(BODY,G.cyl,"#3b2a18",{p:[0,11.05*s,0],s:[1.33*s,.28*s,1.33*s],ol:false});
    const sh=new T.Mesh(new T.CircleGeometry(4.2,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-PI/2;sh.position.y=.15;BODY.add(sh);
    const acc=new T.Mesh(new T.RingGeometry(9,10.2,40),new T.MeshBasicMaterial({color:0x2f7a4a,transparent:true,opacity:.35,depthWrite:false}));acc.rotation.x=-PI/2;acc.position.y=.2;PL.add(acc);LIMB.acc=acc}
  buildPlayer();
  let heading=0,walkPh=0,speed=0,lastP=null;
  /* ---------- pet ---------- */
  let PET=null,petPos=V(),petYaw=0;
  function setPet(type,key){if(PET){S.remove(PET.holder);PET=null}if(!type||!window.NC3D||!NC3D.ok)return;try{const M=NC3D.make(type,key);const holder=new T.Group();holder.add(M.root);M.root.scale.setScalar(2.6);S.add(holder);PET={M,holder,key};petPos.copy(P).add(V(-6,0,6));holder.position.copy(petPos)}catch(e){PET=null}}
  /* ---------- spawns: mystery bushes with rarity rings ---------- */
  const TIERC=["#8bbf8f","#46a3d8","#a564dd","#f0a020"];const SP=new Map();const PICK=[];
  const bushGeo=blobTree(5,1.5,1.3,1.5,21),bushGeo2=blobTree(4,1.2,1,1.1,22);const leafM=[lam("#5f9a44"),lam("#4f8a3c"),lam("#6aa64e")];
  function spawnObj(s){const g=new T.Group();const r=rng(h32(s.id));for(let i=0;i<3;i++){const b=new T.Mesh(i?bushGeo2:bushGeo,leafM[i]);const a=i*2.1+r(),d=i?2.1:0;b.position.set(Math.cos(a)*d,0,Math.sin(a)*d);b.scale.setScalar(i?.9:1.15);b.rotation.y=r()*6;g.add(b);b.add(new T.Mesh(b.geometry,OLS))}
    const ring=new T.Mesh(new T.RingGeometry(4.6,5.8,40),new T.MeshBasicMaterial({color:TIERC[s.t]||TIERC[0],transparent:true,opacity:.9,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.25;g.add(ring);
    const disc=new T.Mesh(new T.CircleGeometry(4.6,32),new T.MeshBasicMaterial({color:TIERC[s.t]||TIERC[0],transparent:true,opacity:.22,depthWrite:false}));disc.rotation.x=-PI/2;disc.position.y=.2;g.add(disc);
    if(s.wo){for(let i=0;i<4;i++){const sp=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:0x9fe6ff}));sp.scale.setScalar(.35);sp.userData.sp=i;g.add(sp)}}
    const hit=new T.Mesh(new T.CylinderGeometry(7,7,8,10),new T.MeshBasicMaterial({visible:false}));hit.position.y=3;hit.userData.pick={kind:"spawn",id:s.id};g.add(hit);PICK.push(hit);
    g.userData={ring,ph:r()*6,s};return g}
  function setSpawns(list){if(!O)return;const keep=new Set();for(const s of list){keep.add(s.id);let o=SP.get(s.id);if(!o){o=spawnObj(s);const [x,z]=toXZ(s.lat,s.lng);o.position.set(x,0,z);S.add(o);SP.set(s.id,o)}o.userData.near=s.near}
    for(const [id,o] of SP)if(!keep.has(id)){S.remove(o);o.traverse(m=>{if(m.userData.pick){const i=PICK.indexOf(m);if(i>=0)PICK.splice(i,1)}});SP.delete(id)}}
  /* ---------- survey posts ---------- */
  const ST2=new Map();const emojiTex={};
  function emTex(e,used){const k=e+(used?1:0);return emojiTex[k]||(emojiTex[k]=canvasTex(128,128,(x)=>{x.fillStyle=used?"#b9b4a6":"#2f7a4a";x.beginPath();x.arc(64,64,60,0,6.283);x.fill();x.lineWidth=8;x.strokeStyle=used?"#8a8578":"#f2e6c0";x.stroke();x.font="64px serif";x.textAlign="center";x.textBaseline="middle";if(used)x.globalAlpha=.55;x.fillText(e,64,70)}))}
  function stopObj(s){const g=new T.Group();mk(g,G.cyl,"#7a5a36",{p:[0,4,0],s:[.45,8,.45]});mk(g,G.cyl,"#cbbd98",{p:[0,.3,0],s:[4,.6,4]});
    const disk=new T.Mesh(new T.CylinderGeometry(3.2,3.2,.6,28),[tn("#e9dcb2"),new T.MeshBasicMaterial({map:emTex(s.icon,s.used)}),new T.MeshBasicMaterial({map:emTex(s.icon,s.used)})]);disk.rotation.x=PI/2;const dh=new T.Group();dh.position.y=10.5;dh.add(disk);g.add(dh);disk.add(new T.Mesh(disk.geometry,OL));
    const hit=new T.Mesh(new T.CylinderGeometry(5,5,14,8),new T.MeshBasicMaterial({visible:false}));hit.position.y=7;hit.userData.pick={kind:"stop",id:s.id};g.add(hit);PICK.push(hit);g.userData={dh,used:s.used,icon:s.icon};return g}
  function setStops(list){if(!O)return;const keep=new Set();for(const s of list){keep.add(s.id);let o=ST2.get(s.id);if(o&&(o.userData.used!==s.used)){S.remove(o);dropPick(o);ST2.delete(s.id);o=null}
      if(!o){o=stopObj(s);const [x,z]=toXZ(s.lat,s.lng);o.position.set(x,0,z);S.add(o);ST2.set(s.id,o)}}
    for(const [id,o] of ST2)if(!keep.has(id)){S.remove(o);dropPick(o);ST2.delete(id)}}
  function dropPick(o){o.traverse(m=>{if(m.userData.pick){const i=PICK.indexOf(m);if(i>=0)PICK.splice(i,1)}})}
  /* ---------- raid sites (models supplied by the app) ---------- */
  const RD=new Map();
  function setRaids(list){if(!O)return;const keep=new Set();for(const s of list){keep.add(s.id);let o=RD.get(s.id);if(o&&o.userData.v!==s.v){S.remove(o);dropPick(o);RD.delete(s.id);o=null}if(o&&o.userData.fg&&s.bar!=null){o.userData.fg.scale.x=Math.max(.001,s.bar);o.userData.fg.position.x=-8*(1-s.bar)}
      if(!o){o=new T.Group();try{const m=s.make();o.add(m)}catch(e){}const ring=new T.Mesh(new T.RingGeometry(13,15,48),new T.MeshBasicMaterial({color:s.color||0xffb040,transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.3;o.add(ring);
        if(s.bar!=null){const bg=new T.Mesh(new T.PlaneGeometry(16,1.8),new T.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.6,depthWrite:false}));const fg=new T.Mesh(new T.PlaneGeometry(16,1.8),new T.MeshBasicMaterial({color:0x7ce06a,depthWrite:false}));fg.position.z=.01;fg.scale.x=Math.max(.001,s.bar);fg.position.x=-8*(1-s.bar);const bb=new T.Group();bb.add(bg);bb.add(fg);bb.position.y=s.h||22;o.add(bb);o.userData.bb=bb;o.userData.fg=fg}
        const crew=[];(s.crew||[]).forEach((c,i,a)=>{try{const M=window.NC3D.make(c.type,c.key);M.root.scale.setScalar(3.2);const h=new T.Group();h.add(M.root);const ang=i/a.length*PI*2;h.userData={ang,M,fl:M.flier};h.position.set(Math.cos(ang)*12,0,Math.sin(ang)*12);h.rotation.y=Math.atan2(-Math.cos(ang),-Math.sin(ang));o.add(h);crew.push(h)}catch(e){}});o.userData.crew=crew;
        const hit=new T.Mesh(new T.CylinderGeometry(13,13,20,10),new T.MeshBasicMaterial({visible:false}));hit.position.y=8;hit.userData.pick={kind:"raid",id:s.id};o.add(hit);PICK.push(hit);
        const [x,z]=toXZ(s.lat,s.lng);o.position.set(x,0,z);o.userData.v=s.v;S.add(o);RD.set(s.id,o)}}
    for(const [id,o] of RD)if(!keep.has(id)){S.remove(o);dropPick(o);RD.delete(id)}}
  /* ---------- input ---------- */
  const cvs=R.domElement;const ptrs=new Map();let tapStart=null;
  cvs.addEventListener("pointerdown",e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});cvs.setPointerCapture(e.pointerId);if(ptrs.size===1)tapStart={x:e.clientX,y:e.clientY,t:performance.now(),moved:0};else tapStart=null;
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),dist}}});
  cvs.addEventListener("pointermove",e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(tapStart)tapStart.moved+=Math.abs(dx)+Math.abs(dy);
    if(ptrs.size===1&&(!tapStart||tapStart.moved>8)){yaw-=dx*.006;dist=Math.max(55,Math.min(220,dist*(1+dy*.004)))}
    if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);dist=Math.max(55,Math.min(220,pinch.dist*pinch.d/Math.max(20,d)))}});
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(tapStart&&tapStart.moved<10&&performance.now()-tapStart.t<450)tap(e.clientX,e.clientY);tapStart=null};
  cvs.addEventListener("pointerup",up);cvs.addEventListener("pointercancel",e=>{ptrs.delete(e.pointerId);tapStart=null});
  cvs.addEventListener("wheel",e=>{e.preventDefault();dist=Math.max(55,Math.min(220,dist*(1+e.deltaY*.001)))},{passive:false});
  const ray=new T.Raycaster();
  function tap(cx,cy){const r=cvs.getBoundingClientRect();const v={x:(cx-r.left)/r.width*2-1,y:-(cy-r.top)/r.height*2+1};ray.setFromCamera(v,cam);const hits=ray.intersectObjects(PICK,false);
    if(hits.length){const p=hits[0].object.userData.pick;cb.onPick&&cb.onPick(p.kind,p.id);return}
    if(PET){const ph=ray.intersectObject(PET.holder,true);if(ph.length){cb.onPick&&cb.onPick("pet",PET.key);return}}
    const pl=new T.Plane(V(0,1,0),0),pt=V();if(ray.ray.intersectPlane(pl,pt)&&O)cb.onGround&&cb.onGround(...toLL(pt.x,pt.z))}
  /* ---------- per-frame ---------- */
  let night=false;
  function setNight(n){night=n;const c=new T.Color(n?"#26324a":"#cfe6ef");S.background=c;S.fog.color=c;hemi.intensity=n?.75:1.6;hemi.color.set(n?0x9fb0e0:0xfff8e4);sun.intensity=n?.35:1.9}
  function setPlayer(lat,lng){if(!O){O=[lat,lng]}const [x,z]=toXZ(lat,lng);if(Math.hypot(x,z)>2500){/* move the origin and rebuild */O=[lat,lng];for(const k of [...TILES.keys()])unload(k);for(const m of [SP,ST2,RD])for(const [id,o] of m){S.remove(o);dropPick(o);m.delete(id)}P.set(0,0,0);tgt.set(0,0,0);ensureTiles(lat,lng);return}
    tgt.set(x,0,z);lastLL=[lat,lng];ensureTiles(lat,lng)}
  let lastT=performance.now(),raf=0;
  function frame(ts){raf=requestAnimationFrame(frame);if(paused||document.hidden)return;const dt=Math.min(.1,(ts-lastT)/1000);lastT=ts;
    const d=V().subVectors(tgt,P);const dl=d.length();if(dl>400)P.copy(tgt);else P.addScaledVector(d,Math.min(1,dt*4));const v=dl*4;speed+=(Math.min(1,v/6)-speed)*Math.min(1,dt*6);
    if(dl>.3){const th=Math.atan2(d.x,d.z);let dd=th-heading;while(dd>PI)dd-=2*PI;while(dd<-PI)dd+=2*PI;heading+=dd*Math.min(1,dt*8)}
    PL.position.copy(P);BODY.rotation.y=heading;walkPh+=dt*(4+speed*7)*(speed>.08?1:0);const sw=Math.sin(walkPh)*.7*Math.min(1,speed*1.5);
    LIMB.l.rotation.x=sw;LIMB.r.rotation.x=-sw;LIMB.la.rotation.x=-sw*.8;LIMB.ra.rotation.x=sw*.6;BODY.position.y=Math.abs(Math.cos(walkPh))*.5*Math.min(1,speed*1.5)+(speed<.08?Math.sin(ts/600)*.12:0);
    LIMB.acc.scale.setScalar(1+Math.sin(ts/500)*.04);
    if(PET){const behind=V(Math.sin(heading)*-9,0,Math.cos(heading)*-9).add(V(Math.cos(heading)*5,0,-Math.sin(heading)*5)).add(P);const pd=V().subVectors(behind,petPos);const pl=pd.length();
      if(pl>.6){petPos.addScaledVector(pd,Math.min(1,dt*2.2));const ty=Math.atan2(pd.x,pd.z);let dd=ty-petYaw;while(dd>PI)dd-=2*PI;while(dd<-PI)dd+=2*PI;petYaw+=dd*Math.min(1,dt*5)}
      PET.holder.position.copy(petPos);PET.holder.rotation.y=petYaw;const fl=PET.M.flier;PET.holder.position.y=fl?4+Math.sin(ts/400)*.8:0;PET.M.anim(ts/1000,{moving:pl>1.5&&!fl,flying:fl})}
    for(const o of SP.values()){const u=o.userData;const t=ts/1000+u.ph;const k=1+Math.sin(t*(u.near?5:2.2))*.035;o.children[0].scale.set(1.15*k,1.15/k,1.15*k);u.ring.material.opacity=u.near?.65+.35*Math.sin(t*4):.85;
      for(const c of o.children)if(c.userData.sp!=null){const a=t*1.5+c.userData.sp*1.57;c.position.set(Math.cos(a)*4,3+Math.sin(t*2+c.userData.sp)*1.2,Math.sin(a)*4)}}
    for(const o of ST2.values())o.userData.dh.rotation.y=ts/1500;for(const o of RD.values()){if(o.userData.bb)o.userData.bb.quaternion.copy(cam.quaternion);for(const h of o.userData.crew||[]){const u=h.userData,t=ts/1000+u.ang*3;const lunge=Math.max(0,Math.sin(t*3));h.position.set(Math.cos(u.ang)*(12-lunge*2.5),u.fl?5+Math.sin(t*2)*1.2:0,Math.sin(u.ang)*(12-lunge*2.5));u.M.anim(t,{moving:!u.fl&&lunge>.2,flying:u.fl})}if(o.children[0])o.children[0].rotation.y=Math.sin(ts/2000)*.15}
    const el=el0+(dist-55)/165*.12;cam.position.set(P.x+Math.sin(yaw)*Math.cos(el)*dist,P.y+Math.sin(el)*dist,P.z+Math.cos(yaw)*Math.cos(el)*dist);cam.lookAt(P.x,P.y+6,P.z);
    S.fog.near=dist*1.6;S.fog.far=dist*1.6+260;
    R.render(S,cam)}
  raf=requestAnimationFrame(frame);
  return {setPlayer,setSpawns,setStops,setRaids,setPet,setNight,habitatAt,toXZ,toLL,
    pause(b){paused=b;if(!b)lastT=performance.now()},recenter(){yaw=0;dist=125},
    setOutfit(o){Object.assign(outfit,o);buildPlayer()},
    get yaw(){return yaw},get tiles(){return [...TILES.entries()].map(([k,t])=>({k,fb:!!t.fallback}))},HAB,renderer:R,scene:S,camera:cam,frameNow(){lastT=performance.now()-16;frame(performance.now())}}}
window.NCWorld={init,HAB,tileKey};
})();
