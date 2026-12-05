/* Native Catch: original stylized 3D bug models built from simple shapes with three.js.
   Every model faces +z (head forward), stands on y=0, and is about 2 units long before fitting. */
(function(){
"use strict";
const T=window.THREE;const NC3D={ok:false};window.NC3D=NC3D;if(!T)return;
const V=(x,y,z)=>new T.Vector3(x,y,z);const UP=V(0,1,0);const PI=Math.PI;
/* shared geometry and materials */
const SPH=new T.SphereGeometry(1,24,18);SPH.rotateX(PI/2);
const LOW=new T.SphereGeometry(1,7,5);LOW.rotateX(PI/2);
const WG=new T.CircleGeometry(1,32);WG.rotateX(-PI/2);WG.translate(1,0,0);
const grad=(()=>{const d=new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]);const t=new T.DataTexture(d,3,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const OL=new T.MeshBasicMaterial({color:0x1b1410,side:T.BackSide});
const MC={};
function col(c){return new T.Color(c)}
function shade(c,k){const x=col(c);x.multiplyScalar(k);return x}
function toon(c,o){const k="t"+c+(o?JSON.stringify(o):"");if(MC[k])return MC[k];return MC[k]=new T.MeshToonMaterial(Object.assign({color:col(c),gradientMap:grad},o||{}))}
function gloss(c){const k="g"+c;if(MC[k])return MC[k];return MC[k]=new T.MeshStandardMaterial({color:col(c),roughness:.28,metalness:.18})}
function texm(tex,o){return new T.MeshToonMaterial(Object.assign({map:tex,gradientMap:grad},o||{}))}
function canvasTex(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function stripes(a,b,n,start){return canvasTex(16,256,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;const s=start||.25;for(let i=0;i<n;i++){const y0=h*(s+(1-s-.08)*i/n);x.fillRect(0,y0,w,h*(1-s)/n*.5)}})}
function spots(a,b,n,r,seed){let z=seed||7;const R=()=>(z=(z*9301+49297)%233280)/233280;return canvasTex(256,128,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;for(let i=0;i<n;i++){const px=R()*w,py=h*.3+R()*h*.45;x.beginPath();x.ellipse(px,py,r,r*1.4,0,0,7);x.fill()}})}
function wingTex(kind,a,b){return canvasTex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);
  if(kind==="lep"){x.fillStyle=a;x.fillRect(0,0,w,h);const g=x.createRadialGradient(0,h/2,10,0,h/2,w);g.addColorStop(0,"rgba(0,0,0,.25)");g.addColorStop(.4,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,w,h);
    x.strokeStyle=b;x.lineWidth=26;x.beginPath();x.ellipse(w/2,h/2,w/2,h/2,0,0,7);x.stroke();x.fillStyle="#fff";for(let i=0;i<7;i++){x.beginPath();x.arc(w*.62+Math.cos(i*.9)*w*.3,h/2+Math.sin(i*.9)*h*.36,5,0,7);x.fill()}
    x.fillStyle=b;x.beginPath();x.arc(w*.62,h*.42,12,0,7);x.fill();x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,h/2);x.lineTo(w*.85,h*(.1+i*.16));x.stroke()}}
  else if(kind==="moth"){x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;x.lineWidth=5;for(let i=0;i<3;i++){x.beginPath();x.moveTo(w*(.3+i*.2),0);x.quadraticCurveTo(w*(.2+i*.2),h/2,w*(.3+i*.2),h);x.stroke()}x.fillStyle=b;x.beginPath();x.arc(w*.55,h*.5,9,0,7);x.fill()}
  else{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;x.lineWidth=2;for(let i=0;i<7;i++){x.beginPath();x.moveTo(0,h/2);x.quadraticCurveTo(w*.5,h*(i/6),w,h*(i/6));x.stroke()}for(let i=1;i<6;i++){x.beginPath();x.moveTo(w*i/6,0);x.lineTo(w*i/6,h);x.stroke()}}})}
const OLW=.028;
function E(par,rx,ry,rz,m,x,y,z,o){const me=new T.Mesh(o&&o.low?LOW:SPH,m);me.scale.set(rx,ry,rz);me.position.set(x||0,y||0,z||0);par.add(me);
  if(!o||o.ol!==false){const ol=new T.Mesh(o&&o.low?LOW:SPH,OL);ol.scale.set(rx+OLW,ry+OLW,rz+OLW);ol.position.copy(me.position);par.add(ol);me.userData.ol=ol}return me}
function rod(par,a,b,r,m,r2){const d=V().subVectors(b,a);const L=d.length();const g=new T.CylinderGeometry(r2==null?r*.75:r2,r,L,7);g.translate(0,L/2,0);const me=new T.Mesh(g,m);me.position.copy(a);me.quaternion.setFromUnitVectors(UP,d.clone().normalize());par.add(me);return me}
function tube(par,pts,r,m){const c=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2])));const me=new T.Mesh(new T.TubeGeometry(c,14,r,6),m);par.add(me);return me}
function pair(f){f(1);f(-1)}
function eye(par,x,y,z,r){const m=gloss("#111");E(par,r,r,r,m,x,y,z,{ol:false});const hl=new T.Mesh(SPH,new T.MeshBasicMaterial({color:0xffffff}));hl.scale.setScalar(r*.28);hl.position.set(x+r*.35,y+r*.45,z+r*.55);par.add(hl)}
function eyes(par,x,y,z,r){pair(s=>eye(par,s*x,y,z,r))}
function ant(par,base,pts,r,m){pair(s=>tube(par,[base,...pts].map(p=>[p[0]*s,p[1],p[2]]),r,m))}
/* legs: pivot at the hip, foot on the ground */
function leg(M,par,s,hip,len,o){o=o||{};const m=o.m;const pv=new T.Group();pv.position.copy(hip);par.add(pv);
  const up=o.up!=null?o.up:.3,fwd=o.fwd||0,r=o.r||.035;const knee=V(s*len*.5,up,fwd*len*.35);const foot=V(s*len*(o.reach||.95),-hip.y+.02,fwd*len*.75);
  rod(pv,V(0,0,0),knee,r,m,r*.85);rod(pv,knee,foot,r*.85,m,r*.45);E(pv,r*1.1,r*1.1,r*1.1,m,knee.x,knee.y,knee.z,{ol:false});
  if(o.thick){E(pv,r*2,r*2.2,len*.28,m,knee.x*.5,knee.y*.5+.02,knee.z*.5,{ol:false}).lookAt(pv.localToWorld(knee.clone()))}
  pv.userData={s,ph:o.ph||0};M.legs.push(pv);return pv}
function legs6(M,par,y,z0,dz,len,m,o){o=o||{};[-1,0,1].forEach((i,k)=>pair(s=>leg(M,par,s,V(s*(o.w||.12),y,z0+i*dz),len*(o.k?o.k[k]:1),Object.assign({m,fwd:i*(o.spread||.9),ph:(k+(s>0?1:0))%2*PI},o))))}
function legs8(M,par,y,z0,dz,len,m,o){o=o||{};[-1.5,-.5,.5,1.5].forEach((i,k)=>pair(s=>leg(M,par,s,V(s*(o.w||.14),y,z0+i*dz),len*(k===0||k===3?1.08:.95),Object.assign({m,fwd:i*(o.spread||.75),up:o.up!=null?o.up:.5,ph:(k+(s>0?1:0))%2*PI},o))))}
/* wings: pivot at the base; rotation.z flaps */
function wing(M,par,s,pos,len,wid,m,sweep,o){o=o||{};const pv=new T.Group();pv.position.copy(pos);par.add(pv);const me=new T.Mesh(WG,m);me.scale.set(s*len/2,1,wid/2);me.rotation.y=s*sweep;if(o.tilt)me.rotation.x=o.tilt;pv.add(me);
  pv.userData={s,rest:o.rest!=null?o.rest:0,open:o.open!=null?o.open:.15,amp:o.amp!=null?o.amp:.9,f:o.f||30,fold:o.fold};M.wings.push(pv);return pv}
const CLEAR=()=>new T.MeshBasicMaterial({color:0xe8f4ff,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false});
function clearWing(tint,vein){return new T.MeshBasicMaterial({map:wingTex("clear",tint||"rgba(225,240,255,.35)",vein||"rgba(60,70,90,.45)"),transparent:true,side:T.DoubleSide,depthWrite:false})}
function lepWing(a,b,kind){return new T.MeshToonMaterial({map:wingTex(kind||"lep",a,b),gradientMap:grad,side:T.DoubleSide})}
/* ---------- body plans ---------- */
const B={};
function insect(M,p,o){/* generic three-part body: returns refs */const R={};const g=M.body;
  R.abd=E(g,o.abd[0],o.abd[1],o.abd[2],o.abdM||toon(p[0]),0,o.y,o.abdZ);R.th=E(g,o.th[0],o.th[1],o.th[2],o.thM||toon(o.thC||p[0]),0,o.y+(o.thY||0),o.thZ);
  R.hd=E(g,o.hd[0],o.hd[1],o.hd[2],o.hdM||toon(o.hdC||p[0]),0,o.y+(o.hdY||0),o.hdZ);return R}
B.beetle=(M,p)=>{const g=M.body;const dk=shade(p[0],.6).getStyle();insect(M,p,{y:.42,abd:[.55,.4,.78],abdZ:-.3,abdM:gloss(p[1]),th:[.36,.27,.28],thZ:.45,thC:p[0],hd:[.22,.18,.2],hdZ:.75,hdY:-.03,hdC:p[0]});
  rod(g,V(0,.83,-1.05),V(0,.83,.45),.012,toon("#111"));eyes(g,.15,.45,.85,.06);ant(g,[.08,.45,.9],[[.18,.55,1.1],[.3,.5,1.3]],.02,toon(dk));legs6(M,g,.32,.35,.25,.85,toon(dk))};
B.ladybug=(M,p)=>{const g=M.body;E(g,.68,.5,.72,texm(spots(p[0],p[1],9,15,3)),0,.36,-.05);rod(g,V(0,.86,-.7),V(0,.86,.55),.012,toon("#111"));E(g,.32,.2,.18,toon("#111"),0,.38,.62);pair(s=>E(g,.08,.06,.05,toon("#fff"),s*.18,.48,.72,{ol:false}));
  E(g,.18,.15,.12,toon("#111"),0,.32,.8);eyes(g,.1,.36,.88,.045);ant(g,[.06,.36,.9],[[.12,.42,1],[.18,.4,1.08]],.015,toon("#111"));legs6(M,g,.2,.2,.25,.6,toon("#111"),{up:.15})};
B.firefly=(M,p)=>{const g=M.body;insect(M,p,{y:.3,abd:[.3,.18,.75],abdZ:-.25,th:[.36,.12,.3],thZ:.48,thC:p[1],hd:[.14,.12,.14],hdZ:.72,hdC:"#222"});E(g,.08,.05,.08,toon("#c0392b"),0,.43,.5,{ol:false});
  const glow=E(g,.22,.15,.2,new T.MeshBasicMaterial({color:0xfff27a}),0,.3,-.9,{ol:false});M.glow=glow;eyes(g,.1,.32,.8,.05);ant(g,[.05,.32,.82],[[.2,.42,1.05],[.32,.4,1.3]],.018,toon("#222"));legs6(M,g,.22,.3,.22,.7,toon("#222"))};
B.weevil=(M,p)=>{const g=M.body;insect(M,p,{y:.45,abd:[.48,.45,.6],abdZ:-.2,abdM:gloss(p[1]),th:[.26,.24,.24],thZ:.38,hd:[.16,.15,.16],hdZ:.6});rod(g,V(0,.45,.68),V(0,.2,1.15),.06,toon(p[0]),.04);
  eyes(g,.12,.5,.65,.045);ant(g,[.04,.35,.95],[[.18,.5,.95],[.26,.55,1.1]],.015,toon(p[0]));legs6(M,g,.35,.25,.22,.8,toon(p[0]))};
B.longhorn=(M,p)=>{const g=M.body;E(g,.36,.28,.95,texm(stripes(p[0],p[1],3,.2)),0,.36,-.3);E(g,.24,.22,.24,toon(p[0]),0,.38,.68);E(g,.17,.15,.16,toon(p[0]),0,.36,.95);eyes(g,.13,.4,1,.05);
  ant(g,[.07,.42,1.05],[[.4,.9,1.2],[.9,.9,.6],[1.2,.5,-.4],[1.25,.2,-1.1]],.02,toon(p[0]));legs6(M,g,.28,.5,.28,.95,toon(p[0]))};
B.scarab=(M,p)=>{const g=M.body;insect(M,p,{y:.45,abd:[.62,.46,.75],abdZ:-.25,abdM:gloss(p[1]),th:[.48,.32,.3],thZ:.45,thM:gloss(p[1]),hd:[.26,.16,.18],hdZ:.75,hdY:-.08,hdC:p[0]});rod(g,V(0,.92,-.95),V(0,.92,.3),.012,toon("#111"));
  eyes(g,.2,.4,.82,.05);ant(g,[.1,.36,.9],[[.2,.42,1],[.28,.48,1.05]],.025,toon(p[0]));legs6(M,g,.32,.4,.28,.9,toon(p[0]),{r:.05})};
function lepBody(M,p,o){const g=M.body;const bc=o.body||"#2b2522";E(g,.12,.12,.62,toon(bc),0,.4,-.2);E(g,.16,.15,.22,toon(bc),0,.42,.35);E(g,.12,.12,.12,toon(bc),0,.42,.58);eyes(g,.08,.45,.64,.05);legs6(M,g,.32,.35,.12,.55,toon(bc),{up:.1})}
B.butterfly=(M,p)=>{const g=M.body;lepBody(M,p,{});const fw=lepWing(p[0],p[1]),hw=lepWing(p[0],p[1]);
  pair(s=>{wing(M,g,s,V(s*.08,.5,.38),1.5,1.05,fw,-.55,{rest:.8,open:.25,amp:1.1,f:14});wing(M,g,s,V(s*.08,.48,.1),1.15,.95,hw,.55,{rest:.75,open:.2,amp:1.05,f:14})});
  ant(g,[.04,.5,.65],[[.15,.75,.95],[.25,.9,1.15]],.015,toon("#222"));pair(s=>E(g,.04,.04,.06,toon("#222"),s*.25,.9,1.17,{ol:false}))};
B.moth=(M,p)=>{const g=M.body;lepBody(M,p,{body:p[1]});const m=lepWing(p[0],p[1],"moth");pair(s=>{wing(M,g,s,V(s*.1,.55,.38),1.3,.85,m,1.05,{rest:-.12,open:.2,amp:.9,f:16});wing(M,g,s,V(s*.1,.5,.15),.85,.7,m,.7,{rest:-.18,open:.1,amp:.8,f:16})});
  pair(s=>{tube(g,[[.04*s,.5,.65],[.2*s,.7,.85],[.35*s,.75,.95]],.02,toon(p[1]));for(let i=0;i<5;i++)rod(g,V(s*(.08+i*.055),.56+i*.04,.7+i*.05),V(s*(.12+i*.055),.6+i*.04,.66+i*.05),.008,toon(p[1]))})};
B.sphinx=(M,p)=>{const g=M.body;E(g,.2,.2,.75,texm(stripes(p[0],p[1],4,.15)),0,.42,-.2);E(g,.22,.2,.25,toon(p[0]),0,.45,.45);E(g,.15,.14,.14,toon(p[0]),0,.45,.72);eyes(g,.11,.5,.78,.06);legs6(M,g,.32,.45,.12,.55,toon(p[0]),{up:.1});
  const m=lepWing(p[0],shade(p[0],.6).getStyle(),"moth");pair(s=>{wing(M,g,s,V(s*.12,.55,.5),1.7,.55,m,.85,{rest:-.08,open:.15,amp:.8,f:34});wing(M,g,s,V(s*.12,.5,.25),.8,.4,lepWing(p[1],p[0],"moth"),.5,{rest:-.12,open:.1,amp:.7,f:34})});
  ant(g,[.05,.5,.8],[[.15,.65,1],[.2,.7,1.12]],.02,toon(p[0]))};
function beeBody(M,p,o){const g=M.body;const dark=p[0],pale=p[1];E(g,o.ab[0],o.ab[1],o.ab[2],texm(stripes(o.abA||pale,o.abB||dark,o.n||3,.18)),0,.48,-.35);E(g,o.th,o.th*.95,o.th,toon(o.thC||pale),0,.55,.3);
  E(g,.22,.2,.17,toon(dark),0,.5,.65);eyes(g,.15,.55,.66,.08);ant(g,[.05,.6,.8],[[.12,.85,.95],[.2,.8,1.12]],.018,toon(dark));legs6(M,g,.42,.3,.12,.75,toon(dark),{up:.12});
  const w=clearWing();pair(s=>{wing(M,g,s,V(s*.1,.78,.38),1,.42,w,1.15,{rest:.15,open:.2,amp:.7,f:48});wing(M,g,s,V(s*.1,.76,.25),.7,.3,w,1.3,{rest:.12,open:.15,amp:.6,f:48})})}
B.bee=(M,p)=>beeBody(M,p,{ab:[.38,.34,.55],th:.3});
B.bumble=(M,p)=>{beeBody(M,p,{ab:[.5,.45,.6],th:.4,abA:p[1],abB:p[0],n:2});pair(s=>E(M.body,.08,.08,.08,toon("#f2c12e"),s*.42,.22,.05,{ol:false}))};
B.wasp=(M,p)=>{const g=M.body;const dark=p[0],pale=p[1];E(g,.3,.28,.62,texm(stripes(pale,dark,3,.15)),0,.5,-.6);rod(g,V(0,.52,-.05),V(0,.52,.08),.06,toon(dark));E(g,.24,.22,.3,toon(dark),0,.55,.3);E(g,.2,.2,.16,toon(pale),0,.55,.68);
  eyes(g,.15,.6,.7,.07);ant(g,[.05,.65,.78],[[.15,.9,.95],[.25,.85,1.15]],.02,toon(dark));legs6(M,g,.45,.28,.12,.85,toon(pale),{up:.15});const w=clearWing("rgba(210,170,110,.4)","rgba(90,60,30,.5)");
  pair(s=>{wing(M,g,s,V(s*.08,.75,.35),1.2,.3,w,1.42,{rest:.05,open:.2,amp:.7,f:44});wing(M,g,s,V(s*.08,.74,.2),.8,.22,w,1.45,{rest:.04,open:.15,amp:.6,f:44})})};
B.gallwasp=(M,p)=>{const g=M.body;E(g,.42,.45,.48,gloss(p[0]),0,.5,-.25);E(g,.25,.25,.25,gloss(p[1]),0,.55,.28);E(g,.17,.17,.15,toon(p[0]),0,.52,.58);eyes(g,.12,.55,.62,.05);
  ant(g,[.05,.6,.68],[[.2,.85,.85],[.3,.9,1.05]],.015,toon(p[1]));legs6(M,g,.42,.25,.12,.7,toon(p[1]),{up:.15});const w=clearWing();pair(s=>wing(M,g,s,V(s*.08,.78,.3),1.3,.55,w,1.25,{rest:.1,open:.2,amp:.7,f:40}))};
B.sawfly=(M,p)=>{const g=M.body;E(g,.32,.28,.7,toon(p[1]),0,.45,-.35);E(g,.28,.26,.28,toon(p[0]),0,.5,.4);E(g,.2,.2,.17,toon(p[0]),0,.5,.72);eyes(g,.13,.55,.74,.06);ant(g,[.05,.58,.82],[[.2,.75,1],[.32,.75,1.15]],.025,toon(p[0]));
  legs6(M,g,.4,.4,.12,.75,toon(p[1]),{up:.15});const w=clearWing("rgba(150,140,110,.4)");pair(s=>wing(M,g,s,V(s*.08,.72,.4),1.3,.45,w,1.3,{rest:.08,open:.2,amp:.7,f:36}))};
B.velvet=(M,p)=>{const g=M.body;E(g,.42,.36,.55,toon(p[0]),0,.42,-.35);E(g,.2,.12,.12,toon(p[1]),0,.7,-.2,{ol:false});E(g,.2,.2,.3,toon(p[0]),0,.45,.3);E(g,.22,.2,.2,toon(p[1]),0,.45,.68);eyes(g,.15,.5,.75,.05);
  ant(g,[.06,.5,.85],[[.2,.7,.95],[.3,.65,1.15]],.02,toon(p[1]));legs6(M,g,.36,.3,.14,.85,toon(p[1]),{up:.25})};
B.ant=(M,p)=>{const g=M.body;E(g,.38,.32,.48,gloss(p[0]),0,.45,-.6);E(g,.09,.12,.08,toon(p[1]),0,.45,-.1);E(g,.15,.16,.38,toon(p[1]),0,.45,.25);E(g,.28,.25,.26,gloss(p[0]),0,.5,.78);
  eyes(g,.2,.55,.85,.05);pair(s=>tube(g,[[.08*s,.6,.95],[.3*s,.85,1.05],[.38*s,.6,1.35]],.02,toon(p[0])));legs6(M,g,.36,.25,.12,1.05,toon(p[1]),{up:.35,spread:1})};
function flyBody(M,p,o){const g=M.body;E(g,o.ab[0],o.ab[1],o.ab[2],o.abM||toon(p[0]),0,.42,-.35);E(g,.3,.28,.32,toon(o.thC||p[0]),0,.5,.25);E(g,.22,.22,.18,toon("#3a3030"),0,.5,.62);
  pair(s=>E(g,o.eye||.17,o.eye||.17,.14,gloss(o.eyeC||p[1]),s*.15,.55,.64,{ol:false}));legs6(M,g,.4,.25,.12,.75,toon("#222"),{up:.15});
  const w=o.wm||clearWing();pair(s=>wing(M,g,s,V(s*.1,.74,.28),o.wl||1.1,o.ww||.5,w,o.sweep||1.05,{rest:o.rest||.05,open:.15,amp:.75,f:50}))}
B.fly=(M,p)=>flyBody(M,p,{ab:[.32,.25,.48]});
B.hoverfly=(M,p)=>flyBody(M,p,{ab:[.36,.16,.62],abM:texm(stripes(p[1],p[0],3,.15)),thC:"#4a3a20",eyeC:"#7a3a1a",eye:.2,sweep:.55});
B.beefly=(M,p)=>{flyBody(M,p,{ab:[.45,.4,.5],thC:p[0],eye:.12,eyeC:"#222",sweep:.5,wl:1.2,wm:clearWing("rgba(60,40,20,.35)","rgba(30,20,10,.6)")});rod(M.body,V(0,.45,.75),V(0,.35,1.3),.025,toon("#222"),.01)};
B.cranefly=(M,p)=>{const g=M.body;E(g,.12,.12,.75,toon(p[0]),0,.9,-.4);E(g,.17,.18,.2,toon(p[0]),0,.95,.3);E(g,.1,.1,.1,toon(p[1]),0,.95,.52);eyes(g,.07,.97,.56,.04);
  legs6(M,g,.88,.3,.08,1.7,toon(p[1]),{r:.015,up:.4,spread:1.1});const w=clearWing();pair(s=>wing(M,g,s,V(s*.06,1.08,.32),1.1,.22,w,1.0,{rest:.05,open:.2,amp:.5,f:20}))};
B.midge=(M,p)=>{const g=M.body;E(g,.12,.12,.6,toon(p[0]),0,.6,-.3);E(g,.18,.18,.2,toon(p[0]),0,.62,.25);E(g,.1,.1,.1,toon(p[1]),0,.6,.48);eyes(g,.07,.62,.52,.04);
  pair(s=>{tube(g,[[.04*s,.62,.55],[.12*s,.75,.75],[.2*s,.8,.95]],.012,toon(p[1]));for(let i=0;i<5;i++)rod(g,V(s*(.06+i*.03),.66+i*.03,.6+i*.07),V(s*(.16+i*.03),.7+i*.03,.6+i*.07),.006,toon(p[1]))});
  legs6(M,g,.58,.25,.08,1.1,toon(p[1]),{r:.015,up:.3});const w=clearWing();pair(s=>wing(M,g,s,V(s*.06,.76,.28),.9,.2,w,1.3,{rest:.05,open:.2,amp:.6,f:60}))};
B.dragonfly=(M,p)=>{const g=M.body;E(g,.26,.28,.32,toon(p[0]),0,.55,.35);pair(s=>E(g,.2,.2,.18,gloss(p[1]),s*.13,.62,.72,{ol:false}));E(g,.1,.1,.08,toon(p[0]),0,.55,.82);
  for(let i=0;i<8;i++)E(g,.09-i*.004,.09-i*.004,.15,toon(i%2?p[0]:shade(p[0],.75).getStyle()),0,.52-i*.005,.02-i*.24,{ol:i===0});legs6(M,g,.45,.38,.08,.6,toon("#222"),{up:.12});
  const w=clearWing("rgba(225,240,255,.3)");pair(s=>{wing(M,g,s,V(s*.1,.78,.45),1.6,.32,w,-.12,{rest:.02,open:.04,amp:.35,f:26});wing(M,g,s,V(s*.1,.76,.25),1.5,.36,w,.15,{rest:.02,open:.04,amp:.35,f:26})})};
B.damselfly=(M,p)=>{const g=M.body;E(g,.18,.2,.22,toon(p[0]),0,.45,.35);pair(s=>E(g,.11,.11,.1,gloss(p[0]),s*.17,.5,.6,{ol:false}));E(g,.18,.08,.07,toon(p[1]),0,.48,.6);
  for(let i=0;i<9;i++)E(g,.05,.05,.13,toon(i%2?p[0]:p[1]),0,.42,.1-i*.22,{ol:false});legs6(M,g,.36,.35,.07,.5,toon("#222"),{up:.1});const w=clearWing();
  pair(s=>{wing(M,g,s,V(s*.05,.62,.4),1.3,.22,w,PI/2-.05,{rest:.35,open:.6,amp:.5,f:20});wing(M,g,s,V(s*.05,.6,.3),1.25,.22,w,PI/2+.05,{rest:.3,open:.6,amp:.5,f:20})})};
B.grasshopper=(M,p)=>{const g=M.body;E(g,.28,.3,.72,toon(p[0]),0,.45,-.3);E(g,.3,.32,.3,toon(p[1]),0,.52,.38);E(g,.24,.3,.24,toon(p[0]),0,.55,.75);eyes(g,.18,.68,.82,.07);
  ant(g,[.06,.72,.95],[[.18,.85,1.15],[.28,.9,1.35]],.02,toon(p[0]));pair(s=>{E(g,.08,.06,.6,toon(shade(p[1],.85).getStyle()),s*.18,.62,-.25)});
  legs6(M,g,.35,.45,.18,.6,toon(p[0]),{up:.15,k:[1,1,.01]});pair(s=>{const pv=leg(M,g,s,V(s*.22,.4,0),1,{m:toon(p[0]),up:.55,fwd:-1.3,r:.05,thick:true,ph:s>0?0:PI});pv.userData.hop=1})};
B.cricket=(M,p)=>{const g=M.body;E(g,.32,.3,.6,toon(p[0]),0,.42,-.3);E(g,.33,.27,.3,toon(p[1]),0,.45,.32);E(g,.27,.27,.25,toon(p[0]),0,.45,.68);eyes(g,.2,.55,.78,.05);
  ant(g,[.06,.55,.9],[[.4,.9,1.4],[.9,.8,1.2],[1.3,.5,.5]],.015,toon(p[0]));pair(s=>rod(g,V(s*.1,.45,-.85),V(s*.3,.5,-1.3),.025,toon(p[0])));
  legs6(M,g,.32,.4,.18,.6,toon(p[0]),{up:.15,k:[1,1,.01]});pair(s=>leg(M,g,s,V(s*.22,.38,-.05),.95,{m:toon(p[0]),up:.5,fwd:-1.3,r:.05,thick:true,ph:s>0?0:PI}))};
B.mantis=(M,p)=>{const g=M.body;E(g,.22,.24,.75,toon(p[0]),0,.5,-.55);pair(s=>E(g,.06,.04,.65,toon(p[1]),s*.13,.68,-.5,{ol:false}));rod(g,V(0,.55,.15),V(0,.85,.75),.07,toon(p[0]),.06);
  const hd=new T.Mesh(new T.ConeGeometry(.22,.26,3),toon(p[0]));hd.rotation.set(-PI/2,0,PI);hd.position.set(0,.9,.85);g.add(hd);pair(s=>E(g,.09,.09,.09,gloss(p[1]),s*.17,.98,.86,{ol:false}));
  ant(g,[.04,.98,.9],[[.15,1.2,1.05],[.3,1.25,1.25]],.012,toon(p[0]));pair(s=>{rod(g,V(s*.06,.75,.6),V(s*.18,.95,1.05),.05,toon(p[0]),.04);rod(g,V(s*.18,.95,1.05),V(s*.15,.6,.95),.04,toon(p[0]),.03)});
  [[.05,-.3],[-.25,-.9]].forEach(([z,f],k)=>pair(s=>leg(M,g,s,V(s*.1,.5,z),1,{m:toon(p[0]),up:.35,fwd:f,r:.03,ph:(k+(s>0?1:0))%2*PI})))};
B.shieldbug=(M,p)=>{const g=M.body;const sh=E(g,.62,.26,.75,toon(p[0]),0,.42,-.05,{low:true});sh.rotation.y=PI/7;sh.userData.ol.rotation.y=PI/7;
  const sc=new T.Mesh(new T.ConeGeometry(.3,.6,3),toon(p[1]));sc.scale.set(1,1,.25);sc.rotation.set(PI/2,0,0);sc.position.set(0,.66,-.1);g.add(sc);
  E(g,.22,.13,.18,toon(p[0]),0,.42,.7);eyes(g,.15,.48,.78,.045);ant(g,[.06,.45,.85],[[.25,.55,1.05],[.38,.55,1.25]],.018,toon(p[0]));legs6(M,g,.3,.25,.22,.75,toon(p[0]))};
B.truebug=(M,p)=>{const g=M.body;E(g,.34,.16,.85,toon(p[0]),0,.38,-.2);const ms=toon(p[1]);rod(g,V(-.2,.53,.2),V(.15,.53,-.6),.025,ms);rod(g,V(.2,.53,.2),V(-.15,.53,-.6),.025,ms);
  E(g,.25,.15,.22,toon(p[1]),0,.4,.55);E(g,.13,.11,.15,toon(p[0]),0,.4,.82);eyes(g,.12,.45,.86,.05);rod(g,V(0,.34,.92),V(0,.18,.7),.015,toon("#222"));
  ant(g,[.05,.45,.95],[[.25,.65,1.2],[.4,.6,1.45]],.018,toon(p[0]));legs6(M,g,.28,.25,.22,.85,toon(p[0]))};
B.cicada=(M,p)=>{const g=M.body;E(g,.35,.3,.62,toon(p[0]),0,.45,-.25);E(g,.42,.3,.28,toon(p[0]),0,.5,.38);E(g,.38,.2,.18,toon(p[0]),0,.48,.7);pair(s=>E(g,.13,.13,.13,gloss(p[1]),s*.35,.52,.72,{ol:false}));
  legs6(M,g,.36,.3,.15,.7,toon(p[0]),{up:.15});const w=clearWing("rgba(220,240,230,.35)","rgba(40,60,40,.55)");pair(s=>wing(M,g,s,V(s*.12,.75,.45),1.55,.6,w,PI/2-.25,{rest:.5,open:.15,amp:.6,f:40,tilt:-.1}))};
B.aphid=(M,p)=>{const g=M.body;E(g,.5,.45,.6,gloss(p[0]),0,.48,-.15);E(g,.22,.2,.22,toon(p[0]),0,.42,.45);eyes(g,.14,.48,.55,.045);pair(s=>rod(g,V(s*.18,.6,-.55),V(s*.25,.75,-.85),.04,toon(p[1]),.03));
  ant(g,[.05,.48,.62],[[.3,.8,.7],[.55,.85,.3],[.7,.7,-.2]],.015,toon(p[1]));legs6(M,g,.36,.25,.15,.75,toon(p[1]),{up:.25,r:.025})};
B.hopper=(M,p)=>{const g=M.body;const c=new T.Mesh(new T.ConeGeometry(.3,1.6,8),toon(p[0]));c.rotation.x=-PI/2;c.scale.set(1,1,.75);c.position.set(0,.42,-.25);g.add(c);rod(g,V(0,.62,.45),V(0,.48,-.95),.03,toon(p[1]));
  E(g,.3,.24,.22,toon(p[0]),0,.42,.58);eyes(g,.22,.5,.66,.07);legs6(M,g,.3,.3,.15,.6,toon(p[0]),{up:.15})};
B.strider=(M,p)=>{const g=M.body;E(g,.1,.1,.75,toon(p[0]),0,.4,-.25);E(g,.1,.1,.12,toon(p[0]),0,.42,.55);eyes(g,.08,.45,.6,.04);ant(g,[.03,.45,.65],[[.12,.5,.85],[.18,.48,1]],.012,toon(p[0]));
  pair(s=>leg(M,g,s,V(s*.06,.38,.35),.6,{m:toon(p[0]),fwd:1.4,up:.1,r:.02}));pair(s=>leg(M,g,s,V(s*.06,.38,.05),2,{m:toon(p[0]),fwd:.4,up:.4,r:.015,ph:PI}));pair(s=>leg(M,g,s,V(s*.06,.38,-.1),1.8,{m:toon(p[0]),fwd:-1,up:.35,r:.015}))};
B.waterbug=(M,p)=>{const g=M.body;E(g,.55,.2,.95,toon(p[1]),0,.35,-.15);rod(g,V(0,.56,.4),V(0,.56,-.9),.015,toon(p[0]));E(g,.2,.14,.18,toon(p[0]),0,.35,.85);eyes(g,.16,.42,.9,.06);
  pair(s=>{rod(g,V(s*.15,.35,.65),V(s*.45,.5,.95),.07,toon(p[0]),.06);rod(g,V(s*.45,.5,.95),V(s*.3,.3,1.2),.05,toon(p[0]),.03)});legs6(M,g,.28,0,.3,1.05,toon(p[0]),{k:[.01,1,1.2],r:.045})};
function spiderBody(M,p,o){const g=M.body;const abd=E(g,o.ab[0],o.ab[1],o.ab[2],o.abM||toon(p[0]),0,o.y+o.ab[1]*.5,-.55);E(g,.32,.24,.36,toon(o.ceC||p[0]),0,o.y,.15);
  eyes(g,.07,o.y+.16,.45,o.eye||.05);pair(s=>{E(g,.035,.035,.035,gloss("#111"),s*.15,o.y+.2,.38,{ol:false})});pair(s=>rod(g,V(s*.06,o.y-.05,.45),V(s*.07,o.y-.18,.55),.04,toon(o.ceC||p[0])));
  legs8(M,g,o.y,.18,.1,o.len,toon(o.legC||p[0]),{up:o.up,r:o.r||.035,spread:.8});return abd}
B.spider=(M,p)=>spiderBody(M,p,{y:.42,ab:[.42,.36,.52],abM:texm(spots(p[1],p[0],6,10,4)),len:1.25});
B.jumper=(M,p)=>{const g=M.body;spiderBody(M,p,{y:.42,ab:[.4,.34,.45],abM:texm(spots(p[0],p[1],5,14,9)),len:.95,r:.06,up:.35});pair(s=>eye(g,s*.11,.55,.48,.09));const ch=E(g,.16,.08,.08,toon("#2a8a7a"),0,.32,.5,{ol:false})};
B.orbweaver=(M,p)=>{spiderBody(M,p,{y:.42,ab:[.6,.55,.62],abM:texm(spots(p[0],p[1],10,12,5)),len:1.5,r:.028,legC:p[1]})};
B.tarantula=(M,p)=>spiderBody(M,p,{y:.42,ab:[.5,.42,.55],len:1.35,r:.08,ceC:p[1],legC:p[0],up:.55});
B.scorpion=(M,p)=>{const g=M.body;E(g,.4,.18,.6,toon(p[0]),0,.28,-.05);eyes(g,.05,.43,.45,.04);legs8(M,g,.26,0,.12,.85,toon(p[1]),{up:.35,w:.25});
  pair(s=>{rod(g,V(s*.25,.3,.45),V(s*.5,.35,.85),.06,toon(p[0]));E(g,.14,.1,.25,toon(p[0]),s*.55,.35,1.05)});
  let prev=V(0,.3,-.6);const seg=[[0,.45,-.85],[0,.7,-.95],[0,.95,-.85],[0,1.1,-.6],[0,1.12,-.3]];seg.forEach((q,i)=>{const pt=V(...q);E(g,.09-i*.008,.09-i*.008,.1,toon(p[0]),q[0],q[1],q[2],{ol:false});rod(g,prev,pt,.07-i*.008,toon(p[0]));prev=pt});
  const st=new T.Mesh(new T.ConeGeometry(.06,.25,6),toon("#3a2a1a"));st.position.set(0,1.05,-.1);st.rotation.x=PI*.85;g.add(st)};
B.harvestman=(M,p)=>{const g=M.body;E(g,.32,.25,.36,toon(p[0]),0,1,-.05);E(g,.05,.08,.05,toon(p[1]),0,1.25,.1,{ol:false});eyes(g,.04,1.28,.12,.03);legs8(M,g,.98,0,.06,2.2,toon(p[1]),{r:.014,up:.8,spread:.9,reach:1})};
B.mite=(M,p)=>{const g=M.body;E(g,.6,.4,.65,gloss(p[0]),0,.42,-.1);E(g,.18,.14,.15,toon(p[1]),0,.32,.55);legs8(M,g,.3,.3,.1,.6,toon(p[1]),{up:.2,r:.04})};
B.centipede=(M,p)=>{const g=M.body;M.segs=[];for(let i=0;i<13;i++){const s=new T.Group();s.position.set(0,.22,.95-i*.18);g.add(s);E(s,.17,.08,.1,toon(i%2?p[0]:p[1]),0,0,0,{ol:i===0});
  pair(sd=>{const pv=leg(M,s,sd,V(sd*.12,0,0),.42,{m:toon(p[1]),up:.1,r:.02,ph:i*.6+(sd>0?PI:0)});pv.position.y=0;});M.segs.push(s)}
  E(g,.16,.08,.14,toon(p[0]),0,.24,1.1);ant(g,[.05,.25,1.2],[[.2,.3,1.45],[.35,.25,1.7]],.02,toon(p[1]));pair(s=>rod(g,V(s*.05,.22,-1.3),V(s*.2,.2,-1.6),.02,toon(p[1])))};
B.springtail=(M,p)=>{const g=M.body;E(g,.4,.42,.6,toon(p[0]),0,.45,-.15);E(g,.28,.26,.26,toon(p[0]),0,.48,.5);eyes(g,.15,.55,.65,.05);ant(g,[.06,.6,.7],[[.2,.85,.85],[.3,.9,1.05]],.025,toon(p[1]));
  rod(g,V(0,.15,-.6),V(0,.05,.1),.03,toon(p[1]));legs6(M,g,.3,.15,.15,.5,toon(p[1]),{up:.1})};
B.termite=(M,p)=>{const g=M.body;E(g,.32,.25,.62,toon(p[0]),0,.38,-.35);E(g,.24,.2,.25,toon(p[0]),0,.4,.3);E(g,.22,.2,.22,toon(p[1]),0,.42,.62);eyes(g,.12,.45,.75,.035);
  ant(g,[.06,.45,.8],[[.2,.55,1],[.3,.5,1.15]],.02,toon(p[1]));legs6(M,g,.3,.3,.15,.7,toon(p[0]),{up:.2});const w=clearWing("rgba(200,190,170,.35)");pair(s=>wing(M,g,s,V(s*.06,.6,.3),1.6,.32,w,PI/2-.08,{rest:.08,open:.3,amp:.5,f:30}))};
B.roach=(M,p)=>{const g=M.body;E(g,.5,.2,.9,toon(p[0]),0,.32,-.2);E(g,.42,.16,.3,toon(p[1]),0,.36,.62);E(g,.16,.12,.12,toon(p[0]),0,.28,.85);eyes(g,.1,.32,.9,.04);
  ant(g,[.05,.32,.95],[[.4,.4,1.4],[.9,.35,1.5],[1.3,.25,1.2]],.015,toon(p[0]));legs6(M,g,.25,.2,.3,1,toon(p[0]),{up:.25,r:.04})};
B.lacewing=(M,p)=>{const g=M.body;E(g,.1,.1,.6,toon(p[0]),0,.42,-.2);E(g,.13,.13,.18,toon(p[0]),0,.45,.35);E(g,.11,.1,.1,toon(p[0]),0,.45,.55);pair(s=>E(g,.06,.06,.06,gloss("#d4af37"),s*.09,.48,.58,{ol:false}));
  ant(g,[.03,.5,.62],[[.2,.8,.95],[.4,.9,1.4]],.01,toon(p[0]));legs6(M,g,.36,.35,.08,.55,toon(p[0]),{up:.12});const w=clearWing("rgba(200,240,200,.32)","rgba(60,140,60,.6)");
  pair(s=>{wing(M,g,s,V(s*.05,.55,.4),1.5,.5,w,PI/2-.2,{rest:.65,open:.2,amp:.9,f:14});wing(M,g,s,V(s*.05,.53,.3),1.35,.45,w,PI/2-.1,{rest:.6,open:.15,amp:.9,f:14})})};
B.mayfly=(M,p)=>{const g=M.body;E(g,.12,.12,.65,toon(p[0]),0,.42,-.3);E(g,.15,.16,.2,toon(p[0]),0,.45,.3);E(g,.1,.1,.1,toon(p[0]),0,.45,.52);eyes(g,.07,.5,.55,.05);
  for(const x of[-1,0,1])rod(g,V(0,.45,-.9),V(x*.25,.7,-1.8),.008,toon(p[1]));legs6(M,g,.36,.3,.08,.6,toon(p[0]),{up:.15});
  const w=clearWing("rgba(235,230,210,.4)");pair(s=>wing(M,g,s,V(s*.05,.6,.35),1.2,.75,w,.3,{rest:1.45,open:.4,amp:.5,f:20}))};
B.isopod=(M,p)=>{const g=M.body;for(let i=0;i<8;i++){const z=.7-i*.2;const w=.42*Math.sin((i+1.2)/9.5*PI);E(g,w,.22*Math.sin((i+1.2)/9.5*PI)+.05,.13,toon(i%2?p[0]:shade(p[0],.85).getStyle()),0,.25,z,{ol:i===0||i===7})}
  eyes(g,.18,.35,.8,.035);ant(g,[.1,.25,.85],[[.3,.3,1.05],[.45,.25,1.2]],.02,toon(p[1]));legs8(M,g,.18,.1,.25,.45,toon(p[1]),{up:.1,r:.025})};
B.tiny=(M,p)=>B.beetle(M,p);
/* ---------- assemble, fit and animate ---------- */
const FLY=new Set(["butterfly","moth","sphinx","bee","bumble","wasp","fly","hoverfly","beefly","dragonfly","damselfly","cranefly","midge","lacewing","mayfly","sawfly","gallwasp"]);
function make(type,key,pal){const M={root:new T.Group(),body:new T.Group(),legs:[],wings:[],type};M.root.add(M.body);(B[type]||B.tiny)(M,pal||NCArt.pal(type,key));
  M.root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(M.body);const sz=box.getSize(V());const L=Math.max(sz.x,sz.z,sz.y*1.2);const k=2/L;M.body.scale.setScalar(k);
  M.body.position.set(-(box.min.x+box.max.x)/2*k,0,-(box.min.z+box.max.z)/2*k);M.flier=FLY.has(type);M.anim=(t,st)=>anim(M,t,st||{});anim(M,0,{});return M}
function anim(M,t,st){const mv=!!st.moving,fl=!!st.flying;
  for(const L of M.legs){const u=L.userData;if(u.hop){L.rotation.x=0;continue}const ph=u.ph;
    if(fl){L.rotation.y=0;L.rotation.z=u.s*.25}else if(mv){L.rotation.y=Math.sin(t*14+ph)*.32;L.rotation.z=u.s*Math.max(0,Math.cos(t*14+ph))*.18}else{L.rotation.y=Math.sin(t*1.3+ph)*.02;L.rotation.z=0}}
  for(const W of M.wings){const u=W.userData;let a;if(fl)a=u.open+Math.sin(t*u.f)*u.amp*.5+u.amp*.5;else if(st.display)a=(u.rest>.8?.6:u.rest+.1)+Math.sin(t*2.2)*.04;else a=u.rest+Math.sin(t*2.2)*.03;W.rotation.z=u.s*a}
  if(M.segs)M.segs.forEach((s,i)=>{s.position.x=mv?Math.sin(t*8-i*.7)*.06:0});
  M.body.position.y=fl?Math.sin(t*6)*.06:mv?Math.abs(Math.sin(t*14))*.02:Math.sin(t*2)*.008;
  if(M.glow)M.glow.material.color.setHSL(.15,1,.55+.35*Math.max(0,Math.sin(t*3)))}
/* ---------- renderers ---------- */
function lights(scene){scene.add(new T.HemisphereLight(0xfffbe8,0x445533,1.6));const d=new T.DirectionalLight(0xffffff,1.9);d.position.set(3,6,4);scene.add(d);const r=new T.DirectionalLight(0xbfe0ff,.7);r.position.set(-4,2,-3);scene.add(r)}
let snapR=null,snapS,snapC;
function snapInit(){snapR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});snapR.setPixelRatio(1);snapR.outputColorSpace=T.SRGBColorSpace;snapS=new T.Scene();lights(snapS);
  snapC=new T.PerspectiveCamera(30,1,.1,50);snapC.position.set(3.0,2.8,3.9);snapC.lookAt(0,.35,0)}
const ICON={};
function icon(type,key,size){const k=type+"|"+key+"|"+size;if(ICON[k])return ICON[k];if(!snapR)snapInit();const px=Math.min(256,size*2);snapR.setSize(px,px,false);
  const M=make(type,key);anim(M,0,{display:true});M.root.rotation.y=-.35;snapS.add(M.root);
  const sh=shadow();snapS.add(sh);snapR.setClearColor(0,0);snapR.clear();snapR.render(snapS,snapC);const url=snapR.domElement.toDataURL("image/png");snapS.remove(M.root);snapS.remove(sh);dispose(M.root);return ICON[k]=url}
let SHT=null;function shadow(){if(!SHT)SHT=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,"rgba(0,0,0,.45)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,64,64)});
  const m=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.MeshBasicMaterial({map:SHT,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.005;return m}
function dispose(o){o.traverse(x=>{if(x.geometry&&x.geometry!==SPH&&x.geometry!==LOW&&x.geometry!==WG)x.geometry.dispose()})}
/* live scene for the catch minigame: screen point -> ground point */
function Stage(canvas){const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=T.SRGBColorSpace;const S=new T.Scene();lights(S);
  const cam=new T.PerspectiveCamera(38,1,.1,100);cam.position.set(0,6.2,7.4);cam.lookAt(0,0,0);let M=null,sh=null,yaw=0,last=null;const ray=new T.Raycaster();const pl=new T.Plane(V(0,1,0),0);const tmp=V();
  function size(w,h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();this.w=w;this.h=h}
  function set(type,key,scale){if(M){S.remove(M.root);dispose(M.root)}if(sh)S.remove(sh);M=make(type,key);M.root.scale.setScalar(scale||1);S.add(M.root);sh=shadow();sh.scale.setScalar(scale||1);S.add(sh);last=null;yaw=0;return M}
  function ground(x,y,h){ray.setFromCamera({x:x/this.w*2-1,y:-(y/this.h)*2+1},cam);pl.constant=-h;return ray.ray.intersectPlane(pl,tmp)?tmp.clone():null}
  function frame(sx,sy,lift,t,st){if(!M)return;const p=this.ground(sx,sy,lift);if(p){M.root.position.copy(p);sh.position.set(p.x,.005,p.z);const k=Math.max(.35,1-lift*.12);sh.scale.setScalar(k*(M.root.scale.x));
      if(last){const dx=p.x-last.x,dz=p.z-last.z;if(dx*dx+dz*dz>1e-5){const ty=Math.atan2(dx,dz);let d=ty-yaw;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;yaw+=d*Math.min(1,.2)}}last=p.clone()}
    M.root.rotation.y=yaw;M.anim(t,st);r.render(S,cam)}
  function clear(){if(M){S.remove(M.root);dispose(M.root);M=null}if(sh){S.remove(sh);sh=null}r.clear()}
  return {size,set,ground,frame,clear,r}}
/* turntable viewer for cards */
let VW=null;
function viewer(el,type,key){if(!VW){const c=document.createElement("canvas");const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=T.SRGBColorSpace;const S=new T.Scene();lights(S);
    const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,2.6,5.6);cam.lookAt(0,.45,0);VW={c,r,S,cam,M:null,sh:shadow(),raf:0};S.add(VW.sh)}
  if(VW.M){VW.S.remove(VW.M.root);dispose(VW.M.root)}VW.M=make(type,key);VW.S.add(VW.M.root);el.appendChild(VW.c);VW.c.className="view3d";cancelAnimationFrame(VW.raf);let t0=performance.now(),drag=null,rot=-.6,spin=.5;
  VW.c.onpointerdown=e=>{drag=e.clientX;spin=0;VW.c.setPointerCapture(e.pointerId)};VW.c.onpointermove=e=>{if(drag!=null){rot+=(e.clientX-drag)*.012;drag=e.clientX}};VW.c.onpointerup=()=>{drag=null;spin=.35};
  const loop=ts=>{if(!VW.c.isConnected){return}const w=el.clientWidth,h=el.clientHeight;if(VW.c.width!==Math.round(w*VW.r.getPixelRatio())){VW.r.setSize(w,h,false);VW.cam.aspect=w/h;VW.cam.updateProjectionMatrix()}
    const t=(ts-t0)/1000;rot+=spin*.016;VW.M.root.rotation.y=rot;VW.M.anim(t,{display:true,flying:VW.M.flier&&Math.sin(t*.6)>.5,moving:!VW.M.flier&&Math.sin(t*.8)>.4});VW.r.render(VW.S,VW.cam);VW.raf=requestAnimationFrame(loop)};VW.raf=requestAnimationFrame(loop)}
try{const c=document.createElement("canvas");if(!(c.getContext("webgl2")||c.getContext("webgl")))throw 0;NC3D.ok=true}catch(e){NC3D.ok=false}
Object.assign(NC3D,{make,icon,Stage,viewer,types:Object.keys(B)});
if(NC3D.ok&&window.NCArt){const old=NCArt.bugIcon;NCArt.bugIcon=(type,key,size)=>{try{return icon(type,key,size)}catch(e){return old(type,key,size)}}}
})();
