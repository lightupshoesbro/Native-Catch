/* Native Catch: procedural top-down bug art. drawBug(ctx, type, pal, t, o) draws a bug centred at 0,0 facing up, about 100 units long. */
(function(){
const TAU=Math.PI*2;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const PALS={
 beetle:[["#2b2b33","#4a4a58"],["#1f3b2a","#3f7a4f"],["#3a2417","#7a4a2a"],["#14213d","#2f4f8f"],["#4a1f1f","#9a3a2a"],["#2b2b2b","#c9a227"]],
 ladybug:[["#d6281f","#111"],["#e07a1f","#111"],["#c21d3c","#111"],["#111","#d6281f"]],
 firefly:[["#2a2a2a","#e6a23c"]],weevil:[["#5a4a3a","#8f7a5f"],["#3a3a3a","#7a7a7a"]],longhorn:[["#1a1a1a","#d9b23a"],["#3a2a1a","#a5823c"],["#222","#c0392b"]],
 scarab:[["#1e6b3a","#62c25a"],["#3b2a12","#8a5a1e"],["#1a1a1a","#444"]],
 butterfly:[["#f08a24","#1b1b1b"],["#f4d03f","#1b1b1b"],["#ffffff","#2b2b2b"],["#7fb3f5","#2b3d6b"],["#e0e0e0","#f2a93b"],["#b5651d","#f7d08a"],["#d35400","#2c3e50"],["#9ed36a","#2f4f2f"]],
 moth:[["#8a7d6a","#5a4f40"],["#b9a98a","#6d5d45"],["#6e6a61","#3d3a35"],["#c9b28f","#8f6f45"],["#e8dfcf","#9a8a6a"]],
 sphinx:[["#7a6a55","#e78fa0"],["#6b6b5a","#e8e1c0"]],
 bee:[["#2a2219","#e2b13c"],["#3b6e4f","#9fd3a6"],["#1a1a1a","#d8d8d8"],["#2a2219","#c9822b"]],bumble:[["#1a1a1a","#f2c12e"],["#141414","#4040a0"]],
 wasp:[["#1a1a1a","#f2c12e"],["#7a2a12","#e0a030"],["#111","#3355aa"],["#2a1a0a","#d4a017"]],gallwasp:[["#2a1a12","#7a4a2a"],["#111","#555"]],sawfly:[["#222","#e0b050"]],
 velvet:[["#c0392b","#111"],["#f0c419","#111"],["#eaeaea","#222"]],ant:[["#2a1a12","#5a3a22"],["#7a3412","#b5651d"],["#1a1a1a","#3a3a3a"]],
 fly:[["#4a4f55","#b03a2e"],["#2b6e4f","#b03a2e"],["#3a3a42","#8a3020"],["#2f4fa0","#b03a2e"]],hoverfly:[["#1a1a1a","#f2c12e"],["#22201a","#e8d27a"]],beefly:[["#c9a46a","#3a2a1a"],["#3a2a1a","#e0c48a"]],
 cranefly:[["#8a7a5a","#4a3a2a"]],midge:[["#6a6a5a","#3a3a3a"],["#8a8a7a","#4a5a4a"]],
 dragonfly:[["#2f6fd1","#9fd0ff"],["#d63a2a","#ff9a8a"],["#3a8a3a","#a8e08a"],["#6a4aa0","#c0a0f0"],["#2a6a8a","#7ad0e0"]],damselfly:[["#2f8fd1","#111"],["#5ab04a","#111"],["#c03a6a","#111"]],
 grasshopper:[["#8a7a4a","#c2b280"],["#5a7a3a","#a0c060"],["#9a6a3a","#d8b07a"]],cricket:[["#5a3a1a","#8a6a3a"],["#6a8a3a","#b8d880"],["#c8b890","#8a7050"]],
 mantis:[["#6aa84f","#a8d880"],["#b8a070","#e0cfa0"]],shieldbug:[["#3f7a3f","#d8c070"],["#c0392b","#111"],["#6a5a3a","#c8a060"]],truebug:[["#c0392b","#111"],["#6a5a3a","#c8a060"],["#3f7a3f","#a8d080"],["#111","#e74c3c"]],
 cicada:[["#3a3a2a","#7a9a6a"]],aphid:[["#8fc26a","#3a5a2a"],["#1a1a1a","#555"],["#f2e0a0","#a08040"],["#c87a9a","#6a3a4a"]],hopper:[["#6ab04a","#f2e060"],["#c0392b","#2a6ab0"],["#8a7a5a","#c8b890"]],
 strider:[["#3a3a3a","#7a7a7a"]],waterbug:[["#6a5a3a","#a08a5a"],["#4a4a3a","#7a7a5a"]],
 spider:[["#5a4030","#c8a070"],["#2a2a2a","#e0e0e0"],["#8a6a4a","#e0c090"],["#111","#c0392b"],["#d8c8a0","#e8a0a0"]],orbweaver:[["#f2c12e","#111"],["#8a6a4a","#e8d8b0"],["#c8a060","#5a3a1a"],["#7a8a4a","#d8e0a0"]],
 jumper:[["#111","#f0f0f0"],["#1a1a1a","#e86a1a"],["#4a3a2a","#d8c0a0"],["#111","#c0392b"]],
 tarantula:[["#2a1a12","#5a3a22"],["#3a2a1a","#8a6a4a"]],scorpion:[["#c8a060","#8a6a3a"]],harvestman:[["#8a6a4a","#4a3a2a"]],mite:[["#c0392b","#7a1a12"],["#5a3a2a","#a08060"],["#e0c060","#8a7030"]],
 centipede:[["#c8842a","#5a3a1a"],["#d8b070","#8a6a3a"]],springtail:[["#8a8aa0","#4a4a6a"],["#c8a040","#5a4a2a"]],termite:[["#e8dcc0","#b8742a"]],roach:[["#7a4a2a","#c08a5a"]],
 lacewing:[["#7ac25a","#e0f0c0"],["#8a6a4a","#d8c8a0"]],mayfly:[["#c8a070","#7a5a3a"]],isopod:[["#7a7a80","#3a3a40"]],tiny:[["#7a6a5a","#3a2a1a"]]};
function pal(type,key){const p=PALS[type]||PALS.tiny;return p[hash(key||type)%p.length]}
function ell(c,x,y,rx,ry,f,s,lw){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||2;c.stroke()}}
function line(c,pts,col,w){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";c.lineJoin="round";c.stroke()}
function legs(c,n,y0,dy,len,col,w,ph,spread,bend){for(let i=0;i<n;i++){const y=y0+i*dy;const a=(i-(n-1)/2)*(spread||.5)+Math.sin(ph+i*2.1)*.25;for(const s of[-1,1]){const ang=s>0?a:-a;const kx=s*len*.55*Math.cos(ang),ky=len*.55*Math.sin(ang)*(bend||1);
  const ex=kx+s*len*.5*Math.cos(ang*1.6+(i<n/2?-.6:.6)*s),ey=ky+len*.5*Math.sin(ang*1.4)+(i-(n-1)/2)*len*.25;line(c,[0,y,kx,y+ky,ex,y+ey],col,w)}}}
function ant(c,col,len,curl,w){for(const s of[-1,1])line(c,[s*3,-36,s*(8+curl),-36-len*.6,s*(8+curl*2),-36-len],col,w||2)}
function stripes(c,x,y,rx,ry,col,n){c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.clip();c.fillStyle=col;for(let i=0;i<n;i++){c.fillRect(x-rx,y-ry+(i*2+1)*ry*2/(n*2+1),rx*2,ry*2/(n*2+1))}c.restore()}
function wingPair(c,x,y,rx,ry,ang,col,edge,flap){for(const s of[-1,1]){c.save();c.translate(x,y);c.rotate(s*ang);c.scale(s*(flap==null?1:flap),1);c.beginPath();c.ellipse(rx*.95,0,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}c.restore()}}
function shine(c,x,y,rx,ry){const g=c.createRadialGradient(x-rx*.35,y-ry*.4,1,x,y,Math.max(rx,ry));g.addColorStop(0,"rgba(255,255,255,.45)");g.addColorStop(.4,"rgba(255,255,255,.08)");g.addColorStop(1,"rgba(0,0,0,.15)");ell(c,x,y,rx,ry,g)}
const D={};
D.beetle=(c,p,t,o)=>{legs(c,3,-6,10,26,p[0],3,t*8*o.mv);ant(c,p[0],18,4);ell(c,0,-30,7,6,p[0]);ell(c,0,-18,14,9,p[0]);ell(c,0,10,19,27,p[1],p[0],2);line(c,[0,-9,0,36],p[0],1.5);shine(c,0,10,19,27)};
D.ladybug=(c,p,t,o)=>{legs(c,3,-4,9,20,"#111",3,t*8*o.mv);ant(c,"#111",10,2);ell(c,0,-22,10,7,"#111");ell(c,-5,-22,3,2,"#fff");ell(c,5,-22,3,2,"#fff");ell(c,0,4,24,24,p[0]);line(c,[0,-19,0,28],"#111",1.5);
 for(const [x,y,r] of[[-11,-6,4.5],[11,-6,4.5],[-13,10,4],[13,10,4],[-6,20,3.5],[6,20,3.5]])ell(c,x,y,r,r,p[1]);shine(c,0,4,24,24)};
D.firefly=(c,p,t,o)=>{if(o.glow){const g=c.createRadialGradient(0,28,2,0,28,40);g.addColorStop(0,"rgba(255,240,120,.9)");g.addColorStop(1,"rgba(255,240,120,0)");ell(c,0,28,40,40,g)}legs(c,3,-6,9,20,"#222",2.5,t*8*o.mv);ant(c,"#222",16,3);ell(c,0,-24,13,9,p[1]);ell(c,0,-24,5,5,"#c0392b");ell(c,0,10,13,26,p[0]);ell(c,0,30,9,6,"#f6e58d")};
D.weevil=(c,p,t,o)=>{legs(c,3,-4,9,22,p[0],3,t*8*o.mv);line(c,[0,-26,0,-46],p[0],5);for(const s of[-1,1])line(c,[0,-40,s*10,-48,s*12,-54],p[0],2);ell(c,0,-22,7,6,p[0]);ell(c,0,8,17,25,p[1],p[0],2);shine(c,0,8,17,25)};
D.longhorn=(c,p,t,o)=>{legs(c,3,-6,10,24,p[0],2.5,t*8*o.mv);for(const s of[-1,1]){c.beginPath();c.moveTo(s*4,-34);c.quadraticCurveTo(s*40,-60,s*36,20);c.strokeStyle=p[0];c.lineWidth=2;c.stroke()}ell(c,0,-30,7,6,p[0]);ell(c,0,-18,10,9,p[0]);ell(c,0,14,13,30,p[0]);stripes(c,0,14,13,30,p[1],3);line(c,[0,-14,0,44],p[0],1.2)};
D.scarab=(c,p,t,o)=>{legs(c,3,-4,10,24,p[0],3.5,t*8*o.mv);ell(c,0,-30,10,6,p[0]);ell(c,0,-18,18,10,p[1]);ell(c,0,10,21,26,p[1],p[0],2);line(c,[0,-8,0,36],p[0],1.5);shine(c,0,4,22,32)};
function lepWings(c,p,fl,o,shape){const fw=shape==="sphinx"?[30,10,.9]:[30,22,.55];const hw=shape==="sphinx"?[18,9,1.9]:[24,18,1.9];
 for(const s of[-1,1]){c.save();c.scale(s*fl,1);c.save();c.rotate(-fw[2]);c.beginPath();c.ellipse(fw[0]*.9,0,fw[0],fw[1],0,0,TAU);c.fillStyle=p[0];c.fill();c.strokeStyle=p[1];c.lineWidth=4;c.stroke();
  ell(c,fw[0]*1.25,-fw[1]*.2,4,4,p[1]);ell(c,fw[0]*.7,fw[1]*.2,3,3,"rgba(255,255,255,.6)");c.restore();
  c.save();c.rotate(hw[2]*.7);c.beginPath();c.ellipse(hw[0]*.9,0,hw[0],hw[1],0,0,TAU);c.fillStyle=p[0];c.fill();c.strokeStyle=p[1];c.lineWidth=3;c.stroke();ell(c,hw[0]*1.1,hw[1]*.1,3.5,3.5,p[1]);c.restore();c.restore()}}
D.butterfly=(c,p,t,o)=>{const fl=o.fly?.25+.75*Math.abs(Math.cos(t*14)):1;lepWings(c,p,fl,o);for(const s of[-1,1]){line(c,[s*2,-24,s*12,-44],"#222",1.5);ell(c,s*12,-45,2.2,2.2,"#222")}ell(c,0,-20,4,4,"#222");ell(c,0,2,4.5,24,"#2a2a2a")};
D.moth=(c,p,t,o)=>{if(o.fly){const fl=.3+.7*Math.abs(Math.cos(t*16));lepWings(c,p,fl,o)}else{c.beginPath();c.moveTo(0,-18);c.lineTo(-26,30);c.quadraticCurveTo(0,40,26,30);c.closePath();c.fillStyle=p[0];c.fill();c.strokeStyle=p[1];c.lineWidth=2;c.stroke();
  line(c,[-16,14,0,4,16,14],p[1],2);line(c,[-10,24,0,18,10,24],p[1],1.5)}for(const s of[-1,1]){c.beginPath();c.moveTo(s*3,-22);c.quadraticCurveTo(s*14,-34,s*16,-42);c.strokeStyle=p[1];c.lineWidth=3.5;c.stroke()}ell(c,0,-20,6,6,p[1])};
D.sphinx=(c,p,t,o)=>{const fl=o.fly?.3+.7*Math.abs(Math.cos(t*22)):1;lepWings(c,p,fl,o,"sphinx");ell(c,0,-22,6,6,p[0]);ell(c,0,4,8,26,p[0]);stripes(c,0,10,8,18,p[1],3);for(const s of[-1,1])line(c,[s*2,-26,s*8,-38],p[0],2)};
function clearWings(c,fl,len,w,ang,col){col=col||"rgba(220,235,255,.55)";wingPair(c,0,-10,len,w,ang,col,"rgba(80,90,110,.5)",fl)}
D.bee=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*30)):1;legs(c,3,-6,8,18,"#222",2,t*8*o.mv);clearWings(c,fl,22,8,1.1);ant(c,"#222",12,6);ell(c,0,-28,8,7,p[0]);ell(c,0,-14,11,10,p[1]);ell(c,0,10,12,18,p[0]);stripes(c,0,10,12,18,p[1],3);c.globalAlpha=.25;ell(c,0,-14,13,12,null,"#fff",1);c.globalAlpha=1};
D.bumble=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*26)):1;legs(c,3,-4,9,20,"#111",3,t*8*o.mv);clearWings(c,fl,24,9,1.1,"rgba(60,60,80,.45)");ant(c,"#111",12,6);ell(c,0,-28,10,8,"#111");ell(c,0,-12,16,13,p[1]);ell(c,0,12,17,20,p[0]);stripes(c,0,12,17,20,p[1],1);c.globalAlpha=.3;ell(c,0,2,19,32,null,"#fff",1.5);c.globalAlpha=1};
D.wasp=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*28)):1;legs(c,3,-10,8,22,p[0],2,t*8*o.mv);clearWings(c,fl,30,7,1.25,"rgba(200,170,120,.45)");ant(c,p[0],16,5);ell(c,0,-30,7,7,p[1]);ell(c,0,-16,9,9,p[0]);ell(c,0,-5,2.5,4,p[0]);ell(c,0,16,10,20,p[0]);stripes(c,0,16,10,20,p[1],3)};
D.gallwasp=(c,p,t,o)=>{legs(c,3,-6,8,18,p[0],2,t*8*o.mv);clearWings(c,1,26,9,1.3);ant(c,p[0],14,4);ell(c,0,-26,7,6,p[0]);ell(c,0,-12,10,9,p[1]);ell(c,0,10,13,16,p[0]);shine(c,0,10,13,16)};
D.sawfly=(c,p,t,o)=>{legs(c,3,-6,8,20,p[0],2,t*8*o.mv);clearWings(c,1,28,9,1.3,"rgba(120,110,90,.45)");ant(c,p[0],12,6);ell(c,0,-26,8,7,p[0]);ell(c,0,4,12,26,p[1]);ell(c,0,-12,11,9,p[0])};
D.velvet=(c,p,t,o)=>{legs(c,3,-8,9,22,"#111",2.5,t*10*o.mv);ant(c,"#111",14,4);ell(c,0,-28,8,7,p[1]);ell(c,0,-14,8,9,p[0]);ell(c,0,12,15,20,p[0]);c.globalAlpha=.35;for(let i=0;i<20;i++){const a=i/20*TAU;line(c,[Math.cos(a)*13,12+Math.sin(a)*18,Math.cos(a)*17,12+Math.sin(a)*22],"#fff",1)}c.globalAlpha=1;ell(c,0,24,6,5,p[1])};
D.ant=(c,p,t,o)=>{legs(c,3,-12,6,26,p[0],2,t*12*o.mv,.9);for(const s of[-1,1])line(c,[s*3,-34,s*10,-48,s*20,-50],p[0],2);ell(c,0,-30,8,8,p[0]);ell(c,0,-14,5,10,p[1]);ell(c,0,0,4,4,p[0]);ell(c,0,18,12,16,p[0]);shine(c,0,18,12,16)};
D.fly=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*32)):1;legs(c,3,-6,8,20,"#222",2,t*8*o.mv);clearWings(c,fl,26,10,.9);ell(c,0,-14,13,11,p[0]);ell(c,0,10,12,16,p[0]);ell(c,-8,-28,7,6,p[1]);ell(c,8,-28,7,6,p[1]);ell(c,0,-27,6,5,"#333");shine(c,0,10,12,16)};
D.hoverfly=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*34)):1;legs(c,3,-6,8,18,"#333",2,t*8*o.mv);clearWings(c,fl,26,9,.85);ell(c,0,-14,11,10,"#3a3020");ell(c,0,10,11,20,p[0]);stripes(c,0,10,11,20,p[1],3);ell(c,-7,-26,6,6,"#a0522d");ell(c,7,-26,6,6,"#a0522d")};
D.beefly=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*30)):1;clearWings(c,fl,28,9,1.2,"rgba(60,40,20,.45)");line(c,[0,-30,0,-52],"#222",2);legs(c,3,-4,8,18,"#222",1.5,t*8*o.mv);ell(c,0,-4,17,22,p[0]);c.globalAlpha=.4;ell(c,0,-4,20,25,null,p[1],3);c.globalAlpha=1;ell(c,0,-26,8,7,p[1])};
D.cranefly=(c,p,t,o)=>{legs(c,3,-10,5,48,p[1],1.2,t*4*o.mv,.9);clearWings(c,1,30,5,1.35);ell(c,0,-24,5,5,p[1]);ell(c,0,-12,7,8,p[0]);ell(c,0,18,4,24,p[0])};
D.midge=(c,p,t,o)=>{const fl=o.fly?.4+.6*Math.abs(Math.cos(t*36)):1;legs(c,3,-8,6,30,p[1],1.2,t*6*o.mv,.8);clearWings(c,fl,22,6,1.35);for(const s of[-1,1])line(c,[s*2,-26,s*8,-40],p[1],2.5);ell(c,0,-22,5,5,p[1]);ell(c,0,-10,7,9,p[0]);ell(c,0,14,4,20,p[0])};
D.dragonfly=(c,p,t,o)=>{const fl=o.fly?.6+.4*Math.abs(Math.cos(t*24)):1;for(const [y,a] of[[-14,-.18],[-6,.2]])for(const s of[-1,1]){c.save();c.translate(0,y);c.rotate(s*a);c.scale(s,fl);c.beginPath();c.ellipse(32,0,32,7,0,0,TAU);c.fillStyle="rgba(220,235,255,.55)";c.fill();c.strokeStyle="rgba(70,80,100,.5)";c.lineWidth=1;c.stroke();ell(c,56,-1,3,2,"#333");c.restore()}
 ell(c,0,-26,10,7,p[1]);ell(c,0,-12,7,9,p[0]);ell(c,0,26,3.5,30,p[0]);for(let i=0;i<6;i++)line(c,[-3.5,6+i*9,3.5,6+i*9],"rgba(0,0,0,.35)",1)};
D.damselfly=(c,p,t,o)=>{for(const s of[-1,1]){c.save();c.translate(0,-10);c.rotate(s*(o.fly?1.2+Math.cos(t*20)*.3:.12));c.scale(1,1);c.beginPath();c.ellipse(0,22,5,24,0,0,TAU);c.fillStyle="rgba(220,235,255,.5)";c.fill();c.restore()}
 ell(c,-8,-26,5,5,p[0]);ell(c,8,-26,5,5,p[0]);ell(c,0,-24,6,4,p[1]);ell(c,0,-12,5,8,p[0]);ell(c,0,26,2.2,32,p[0]);for(let i=0;i<7;i++)line(c,[-2.5,0+i*8,2.5,0+i*8],p[1],1)};
D.grasshopper=(c,p,t,o)=>{legs(c,2,-10,8,18,p[0],2.5,t*6*o.mv);for(const s of[-1,1]){line(c,[s*6,4,s*22,-6,s*16,34],p[0],5);line(c,[s*16,34,s*14,44],p[0],2)}ant(c,p[0],14,3);ell(c,0,-28,9,10,p[0]);ell(c,0,-12,11,10,p[1]);ell(c,0,16,10,26,p[0]);line(c,[-6,-6,-8,40],p[1],2);line(c,[6,-6,8,40],p[1],2)};
D.cricket=(c,p,t,o)=>{legs(c,2,-10,8,18,p[0],2.5,t*6*o.mv);for(const s of[-1,1]){line(c,[s*7,4,s*24,-2,s*18,32],p[0],5);c.beginPath();c.moveTo(s*3,-32);c.quadraticCurveTo(s*30,-70,s*40,-10);c.strokeStyle=p[0];c.lineWidth=1.5;c.stroke();line(c,[s*4,34,s*8,50],p[0],1.5)}ell(c,0,-26,10,10,p[0]);ell(c,0,-10,13,10,p[1]);ell(c,0,14,13,22,p[0])};
D.mantis=(c,p,t,o)=>{legs(c,2,6,10,28,p[0],2,t*5*o.mv,.6);for(const s of[-1,1]){line(c,[s*3,-24,s*14,-36,s*8,-46],p[0],4)}c.beginPath();c.moveTo(-10,-46);c.lineTo(10,-46);c.lineTo(0,-36);c.closePath();c.fillStyle=p[1];c.fill();ell(c,-9,-46,3.5,3.5,p[0]);ell(c,9,-46,3.5,3.5,p[0]);ell(c,0,-20,4,16,p[0]);ell(c,0,20,10,26,p[1],p[0],2)};
D.shieldbug=(c,p,t,o)=>{legs(c,3,-6,9,20,p[0],2.5,t*8*o.mv);ant(c,p[0],14,4);c.beginPath();c.moveTo(0,-34);c.lineTo(-10,-24);c.lineTo(-24,-14);c.lineTo(-18,24);c.lineTo(0,34);c.lineTo(18,24);c.lineTo(24,-14);c.lineTo(10,-24);c.closePath();c.fillStyle=p[0];c.fill();
 c.beginPath();c.moveTo(-12,-12);c.lineTo(12,-12);c.lineTo(0,16);c.closePath();c.fillStyle=p[1];c.fill();ell(c,-8,-20,2,2,p[1]);ell(c,8,-20,2,2,p[1]);shine(c,0,0,22,30)};
D.truebug=(c,p,t,o)=>{legs(c,3,-6,9,22,p[0],2,t*8*o.mv);ant(c,p[0],18,4);ell(c,0,-30,6,6,p[0]);c.beginPath();c.moveTo(-12,-14);c.lineTo(12,-14);c.lineTo(13,28);c.lineTo(0,38);c.lineTo(-13,28);c.closePath();c.fillStyle=p[0];c.fill();
 c.beginPath();c.moveTo(-10,-18);c.lineTo(10,-18);c.lineTo(0,10);c.closePath();c.fillStyle=p[1];c.fill();line(c,[-12,20,0,32,12,20],p[1],2.5)};
D.cicada=(c,p,t,o)=>{legs(c,3,-6,8,18,"#222",2,t*8*o.mv);c.save();for(const s of[-1,1]){c.save();c.rotate(s*.18);c.beginPath();c.ellipse(s*8,14,12,36,0,0,TAU);c.fillStyle="rgba(220,240,230,.45)";c.fill();c.strokeStyle=p[1];c.lineWidth=1.5;c.stroke();c.restore()}c.restore();ell(c,0,-28,16,7,p[0]);ell(c,-15,-28,5,5,p[1]);ell(c,15,-28,5,5,p[1]);ell(c,0,-14,15,11,p[0]);ell(c,0,10,11,18,p[0])};
D.aphid=(c,p,t,o)=>{legs(c,3,-4,8,16,p[1],1.5,t*4*o.mv);ant(c,p[1],22,6,1.2);ell(c,0,-24,7,6,p[0]);ell(c,0,4,16,24,p[0]);line(c,[-8,18,-12,30],p[1],3);line(c,[8,18,12,30],p[1],3);shine(c,0,4,16,24)};
D.hopper=(c,p,t,o)=>{legs(c,3,-6,8,14,p[0],2,t*6*o.mv);c.beginPath();c.moveTo(-12,-26);c.quadraticCurveTo(0,-34,12,-26);c.lineTo(9,30);c.lineTo(0,38);c.lineTo(-9,30);c.closePath();c.fillStyle=p[0];c.fill();line(c,[-6,-10,-5,30],p[1],3);line(c,[6,-10,5,30],p[1],3);ell(c,-8,-26,3,3,"#fff")};
D.strider=(c,p,t,o)=>{const ph=t*6*o.mv;line(c,[0,-14,-10,-26,-14,-34],p[0],2);line(c,[0,-14,10,-26,14,-34],p[0],2);for(const s of[-1,1]){line(c,[0,0,s*30,-12+Math.sin(ph)*4,s*56,-30],p[0],1.5);line(c,[0,6,s*26,22,s*40,54],p[0],1.5)}ell(c,0,-20,4,5,p[0]);ell(c,0,4,4.5,22,p[0]);ant(c,p[0],8,3)};
D.waterbug=(c,p,t,o)=>{for(const s of[-1,1]){line(c,[s*8,-20,s*20,-30,s*12,-42],p[0],4);line(c,[s*12,8,s*30,20,s*36,38],p[0],3)}ell(c,0,-28,9,6,p[0]);ell(c,-7,-30,3,3,"#222");ell(c,7,-30,3,3,"#222");ell(c,0,4,19,30,p[1],p[0],2);shine(c,0,4,19,30)};
function spiderLegs(c,col,len,w,ph,hair){for(let i=0;i<4;i++){const a=-.9+i*.55+Math.sin(ph+i*1.9)*.12;for(const s of[-1,1]){const kx=s*len*.6*Math.cos(a),ky=-8+len*.6*Math.sin(a)-len*.15;const ex=s*len*Math.cos(a*1.15),ey=-8+len*Math.sin(a*1.2)+(i<2?-len*.2:len*.25);line(c,[0,-8,kx,ky,ex,ey],col,w)}}}
D.spider=(c,p,t,o)=>{spiderLegs(c,p[0],38,2.5,t*9*o.mv);ell(c,0,-12,11,12,p[0]);ell(c,0,18,15,19,p[1],p[0],2);ell(c,-4,-21,2.4,2.4,"#111");ell(c,4,-21,2.4,2.4,"#111");line(c,[0,6,0,30],p[0],2)};
D.jumper=(c,p,t,o)=>{spiderLegs(c,p[0],30,4.5,t*9*o.mv);for(const s of[-1,1])line(c,[s*6,-26,s*10,-34],p[0],5);ell(c,0,-12,15,14,p[0]);ell(c,-5,-22,5,5,"#222");ell(c,5,-22,5,5,"#222");ell(c,-6,-23.5,1.8,1.8,"#fff");ell(c,4,-23.5,1.8,1.8,"#fff");ell(c,-12,-18,2.5,2.5,"#222");ell(c,12,-18,2.5,2.5,"#222");ell(c,0,16,15,17,p[0]);ell(c,0,10,6,4,p[1]);ell(c,-7,20,3,3,p[1]);ell(c,7,20,3,3,p[1]);c.globalAlpha=.25;ell(c,0,16,17,19,null,"#fff",1.5);c.globalAlpha=1};
D.orbweaver=(c,p,t,o)=>{spiderLegs(c,p[1],44,2.2,t*6*o.mv);ell(c,0,-12,9,10,p[1]);ell(c,0,18,19,22,p[0]);for(let i=0;i<3;i++)line(c,[-14+i*2,10+i*8,0,14+i*8,14-i*2,10+i*8],p[1],2.5)};
D.tarantula=(c,p,t,o)=>{spiderLegs(c,p[0],44,6,t*5*o.mv);ell(c,0,-12,14,14,p[1]);ell(c,0,22,17,19,p[0]);c.globalAlpha=.3;ell(c,0,22,19,21,null,"#ddd",2);c.globalAlpha=1};
D.scorpion=(c,p,t,o)=>{spiderLegs(c,p[1],26,2.5,t*7*o.mv);for(const s of[-1,1]){line(c,[s*6,-22,s*18,-36,s*14,-50],p[0],5);ell(c,s*14,-54,7,6,p[0])}ell(c,0,-14,12,12,p[0]);ell(c,0,8,12,16,p[0]);let y=24;for(let i=0;i<5;i++){ell(c,0,y,6-i*.4,5,p[1]);y+=8}ell(c,0,y+2,5,6,p[0])};
D.harvestman=(c,p,t,o)=>{spiderLegs(c,p[1],70,1.3,t*5*o.mv);ell(c,0,-4,13,12,p[0]);shine(c,0,-4,13,12)};
D.mite=(c,p,t,o)=>{spiderLegs(c,p[1],22,3,t*8*o.mv);ell(c,0,-20,6,5,p[1]);ell(c,0,2,19,21,p[0]);shine(c,0,2,19,21)};
D.centipede=(c,p,t,o)=>{for(let i=0;i<14;i++){const y=-34+i*6;const w=Math.sin(t*6+i*.6)*3*o.mv;line(c,[-6,y,-20,y+w-3],p[1],1.5);line(c,[6,y,20,y-w-3],p[1],1.5);ell(c,0,y,8,4,i%2?p[0]:p[1])}ant(c,p[1],18,6)};
D.springtail=(c,p,t,o)=>{legs(c,3,-6,7,12,p[1],1.5,t*6*o.mv);ant(c,p[1],18,4);ell(c,0,4,15,22,p[0]);ell(c,0,-22,9,8,p[0]);shine(c,0,4,15,22)};
D.termite=(c,p,t,o)=>{legs(c,3,-8,8,18,p[0],2,t*8*o.mv);for(const s of[-1,1])line(c,[s*3,-30,s*10,-44],p[1],2);ell(c,0,-28,9,9,p[1]);ell(c,0,-14,8,6,p[0]);ell(c,0,10,11,22,p[0]);for(let i=0;i<5;i++)line(c,[-9,0+i*6,9,0+i*6],"rgba(0,0,0,.12)",1)};
D.roach=(c,p,t,o)=>{legs(c,3,-4,9,26,p[0],2.5,t*10*o.mv);for(const s of[-1,1]){c.beginPath();c.moveTo(s*4,-28);c.quadraticCurveTo(s*24,-60,s*36,-56);c.strokeStyle=p[0];c.lineWidth=1.5;c.stroke()}ell(c,0,-20,16,11,p[1]);ell(c,0,10,17,26,p[0]);shine(c,0,4,17,32)};
D.lacewing=(c,p,t,o)=>{const fl=o.fly?.5+.5*Math.abs(Math.cos(t*16)):1;wingPair(c,0,-10,32,11,1.3,"rgba(200,240,200,.45)","rgba(60,120,60,.55)",fl);wingPair(c,0,-2,28,10,1.6,"rgba(200,240,200,.4)","rgba(60,120,60,.5)",fl);for(const s of[-1,1])line(c,[s*2,-24,s*12,-56],p[0],1.2);ell(c,-5,-24,3,3,"#d4af37");ell(c,5,-24,3,3,"#d4af37");ell(c,0,-14,5,8,p[0]);ell(c,0,12,4,22,p[0])};
D.mayfly=(c,p,t,o)=>{c.save();for(const s of[-1,1]){c.beginPath();c.moveTo(0,-10);c.lineTo(s*32,-4);c.lineTo(s*8,14);c.closePath();c.fillStyle="rgba(230,230,210,.55)";c.fill()}c.restore();ell(c,0,-20,5,6,p[0]);ell(c,0,4,4,22,p[0]);for(const s of[-1,0,1])line(c,[0,24,s*10,56],p[1],1)};
D.isopod=(c,p,t,o)=>{legs(c,4,-10,8,14,p[1],2,t*8*o.mv);ell(c,0,0,15,28,p[0]);for(let i=0;i<7;i++)line(c,[-14,-20+i*7,14,-20+i*7],p[1],1.2);ant(c,p[1],12,6);shine(c,0,0,15,28)};
D.tiny=(c,p,t,o)=>{legs(c,3,-4,7,14,p[1],1.5,t*8*o.mv);ant(c,p[1],14,4);ell(c,0,-18,8,7,p[0]);ell(c,0,4,12,16,p[0]);shine(c,0,4,12,16)};
function drawBug(c,type,p,t,o){o=o||{};if(o.mv==null)o.mv=0;(D[type]||D.tiny)(c,p,t||0,o)}
const ICON={};
function bugIcon(type,key,size){const k=type+"|"+key+"|"+size;if(ICON[k])return ICON[k];const cv=document.createElement("canvas");const d=2;cv.width=cv.height=size*d;const c=cv.getContext("2d");c.scale(d,d);c.translate(size/2,size/2);const s=size/96;c.scale(s,s);c.rotate(-.35);
 c.shadowColor="rgba(0,0,0,.35)";c.shadowBlur=6;c.shadowOffsetY=3;drawBug(c,type,pal(type,key),0,{});return ICON[k]=cv.toDataURL()}
window.NCArt={drawBug,pal,bugIcon,hash,TYPES:Object.keys(D)};
})();
