// Loads a map file and builds the city: geometry, collision, road graph and walking graph.
const CITIES={
  mall:{name:'金鼠廣場 The Mall',sub:'Run 500 m to get home',like:'hk',mall:true,home:500,start:[0,-247.5],goal:[0,249.4],env:'van',expo:.8,cls:'hk',left:false,sky:['#6fa8dc','#eef4f8'],fog:'#e6ddce',fogR:[34,125],range:[20,46,52],sun:['#fff3dc',1.7,[.16,1,.1]],hemi:['#fff4e4','#b39c80',1.5],lit:0,glow:0,peds:62,cars:-99},
  hk:{gov:4,name:'旺角 Mong Kok',sub:'Hong Kong, neon dusk',env:'hk',expo:1.0,road2:['asphalt',.9],pave2:['paver',1/2.4],shopk:'shop_hk',cls:'hk',left:true,sky:['#5b4a86','#f39a78'],fog:'#d58f86',sun:['#ffb070',2.1,[-.7,.62,.45]],hemi:['#cbb4e6','#6d5148',.72],lit:.5,glow:.85,peds:120,cars:34,tints:['#efe3d0','#d9c3b0','#e8c9b8','#c9d6d0','#f0dcc0','#d2c8d6','#cfe0dc','#e6d6a8'],
    wear:['#f3f0ea','#2c3340','#c4423c','#3a6ea5','#e3b23f','#5a7d6a','#8b5d86','#1f1f22']},
  van:{name:'Granville and Robson',sub:'Vancouver, steady rain',env:'van',expo:.95,road2:['asphalt',.3],pave2:['slab',1/3],shopk:'shop_ca',cls:'van',left:false,sky:['#6f8f9b','#cfdcda'],fog:'#b9cbcb',sun:['#eef2f2',.55,[.5,.8,.4]],hemi:['#e6f1f2','#66706a',.85],lit:.3,glow:.6,peds:80,cars:34,tints:['#ffffff','#dfe8e6','#e9ded0','#cfdad8','#f2ece2','#d3d3cc'],
    wear:['#f2c521','#23303a','#2b6d74','#c14b36','#4a4f57','#7c94a3','#1f1f22']},
  wpg:{name:'Portage and Main',sub:'Winnipeg, fresh snow',env:'wpg',expo:.8,road2:['slush',.8],pave2:['snow',1/4],shopk:'shop_ca',cls:'wpg',left:false,sky:['#5f9bd0','#e8f0f3'],fog:'#d6e4ec',sun:['#ffe9c4',2.0,[-.6,.5,.5]],hemi:['#e4f0ff','#a3adb8',.75],lit:.22,glow:.5,peds:52,cars:34,tints:['#ffffff','#e6cdb8','#dcc0a8','#ebe4d6','#d8dcdc','#caa58c'],
    wear:['#c62f2c','#22314d','#2c2c30','#e07b27','#3c6b52','#6a4c74','#d9d2c4']},
  sage:{name:'Sage Creek',sub:'Winnipeg, summer on Grey Heron Drive',start:[-20,-135],like:'wpg',green:true,env:'wpg',expo:.86,road2:['asphalt',.92],pave2:['grass',1/2.6],shopk:'shop_ca',cls:'wpg',left:false,sky:['#3f86cf','#dcecf2'],fog:'#cfe2ea',sun:['#fff0d2',2.5,[-.5,.75,.45]],hemi:['#dcebff','#7f8a5a',.8],lit:.12,glow:.12,peds:46,cars:24,tints:['#d8d3c8','#b8ab93','#8f9ea9','#a8906f','#8b9883','#c7b89c','#75838f','#9c6f5a'],
    wear:['#c62f2c','#2d5f8a','#f0efe9','#e0a02b','#3c6b52','#7a5a8c','#2c2c30']},
  rmd:{name:'No. 3 Road',sub:'Richmond BC, clear evening',like:'van',green:true,env:'van',expo:1.02,road2:['asphalt',.85],pave2:['grass',1/2.6],shopk:'shop_ca',cls:'van',left:false,sky:['#5d86b8','#f6d9b4'],fog:'#e2d2c0',sun:['#ffd9a0',2.2,[.65,.5,.4]],hemi:['#dfe8f5','#7a7460',.8],lit:.26,glow:.4,peds:92,cars:36,tints:['#ffffff','#e4e6e6','#e9dccb','#d4dcdf','#f0e6d8','#c9cdd0'],
    wear:['#f0efe9','#23303a','#c14b36','#2b6d74','#d9a93a','#7c94a3','#1f1f22']},
  poco:{name:'Shaughnessy Street',sub:'Port Coquitlam BC, soft overcast',like:'van',green:true,env:'van',expo:1.0,road2:['asphalt',.8],pave2:['grass',1/2.6],shopk:'shop_ca',cls:'van',left:false,sky:['#86a3b3','#e4e9e4'],fog:'#d2dcd9',sun:['#fff3df',1.2,[.4,.8,.5]],hemi:['#eaf2f2','#6f7a5c',.9],lit:.22,glow:.35,peds:64,cars:30,tints:['#ffffff','#dfe5e0','#e6d5c2','#cdd6d6','#efe5d5','#c8b9a6'],
    wear:['#2f5d50','#23303a','#c14b36','#e2b13c','#4a4f57','#8c6f9a','#f0efe9']}
};
// only the mall is played; the street maps stay defined above in case they are wanted again
for(const k in CITIES)if(!CITIES[k].mall)delete CITIES[k];
for(const k in CITIES){const c=CITIES[k];c.like=c.like||k;c.weather=k==='van'?'rain':k==='wpg'?'snow':null}
const City=(()=>{
const T=THREE,{rnd,pick}=Art,lin=Kit.lin,HALF=400,CELL=10,GN=HALF*2/CELL;
const pts=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
class Path{constructor(p){this.p=p;this.s=[0];for(let i=1;i<p.length;i++)this.s.push(this.s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));this.len=this.s[p.length-1]}
  at(s){const{p}=this;let i=1;while(i<p.length-1&&this.s[i]<s)i++;const a=p[i-1],b=p[i],l=this.s[i]-this.s[i-1]||1,t=(s-this.s[i-1])/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]}
  near(x,z){let best=1e9,S=0;for(let i=1;i<this.p.length;i++){const a=this.p[i-1],b=this.p[i],l=this.s[i]-this.s[i-1]||1,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l/l)),d=Math.hypot(a[0]+(b[0]-a[0])*t-x,a[1]+(b[1]-a[1])*t-z);if(d<best){best=d;S=this.s[i-1]+t*l}}return[best,S]}}
// growable textured mesh
class Tri{constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
  v(x,y,z,n,u,v,c){this.p.push(x,y,z);this.n.push(...n);this.u.push(u,v);this.c.push(c.r,c.g,c.b)}
  quad(a,b,y0,y1,n,u0,u1,v0,v1,c,c0=c){const V=(p,y,u,v,k)=>this.v(p[0],y,p[1],n,u,v,k);V(a,y0,u1,v0,c0);V(b,y1,u0,v1,c);V(b,y0,u0,v0,c0);V(a,y0,u1,v0,c0);V(a,y1,u1,v1,c);V(b,y1,u0,v1,c)}
  flat(poly,holes,y,c,uv){const V=q=>q.map(p=>new T.Vector2(p[0],p[1])),all=[...poly,...holes.flat()];for(const f of T.ShapeUtils.triangulateShape(V(poly),holes.map(V))){let[a,b,d]=f.map(i=>all[i]);if((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>0)[b,d]=[d,b];for(const p of[a,b,d])this.v(p[0],y,p[1],[0,1,0],p[0]*uv,p[1]*uv,c)}}
  // flat strip on the ground from a to b
  strip(a,b,w,y,c){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2;this.flat([[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],[],y,c,1)}
  mesh(mat,cast,recv){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));const m=new T.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=recv!==false;m.matrixAutoUpdate=false;return m}}
async function load(key,progress){
  const cf=CITIES[key];if(cf.mall)return Mall.build(key,cf);const kinds=cf.green?['siding','brick','glass','office']:key==='hk'?['tonglau','estate','glass','office']:['brick','brick','glass','office'],mats=Promise.all([Promise.all(kinds.map(Kit.wall)),Kit.wall(cf.shopk),Kit.floor(cf.road2[0]),Kit.floor(cf.pave2[0]),cf.green?Kit.floor('slab'):null,cf.gov?Kit.gov('mk',cf.gov):null]);mats.catch(()=>{});
  const r=await fetch(`data/${key}.json`);if(!r.ok)throw Error('map file '+r.status);
  let txt='';if(r.body&&r.body.getReader){const rd=r.body.getReader(),d=new TextDecoder();let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;txt+=d.decode(value,{stream:true});progress(n)}txt+=d.decode()}else txt=await r.text();
  return build(key,JSON.parse(txt),await mats)}
function build(key,rec,[wm,sm,rm,pm,lm,gov]){
  const cfg=CITIES[key],green=cfg.green,like=cfg.like,group=new T.Group(),by=t=>rec.filter(r=>r.t===t),lam=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.85,...o}),NS=v=>new T.Vector2(v,v),W=new T.Color('#fff');
  // -- masks: 1 = pavement
  const PX=2,sz=HALF*2*PX,c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d',{willReadFrequently:true});g.scale(PX,PX);g.translate(HALF,HALF);g.fillStyle='#f00';
  const trace=q=>q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));
  const pave=by('g').map(r=>({p:pts(r.p),q:r.q.map(pts)}));for(const r of pave){g.beginPath();for(const q of[r.p,...r.q]){trace(q);g.closePath()}g.fill('evenodd')}
  const im=g.getImageData(0,0,sz,sz).data,mask=new Uint8Array(sz*sz);for(let i=0;i<mask.length;i++)mask[i]=im[i*4]>127?1:0;
  const road=(x,z)=>{const i=(x+HALF)*PX|0,j=(z+HALF)*PX|0;return i>=0&&j>=0&&i<sz&&j<sz&&!mask[j*sz+i]};
  const layers=by('l').map(r=>({k:r.k,p:pts(r.p),q:r.q.map(pts)}));let lawn=null;
  if(green){g.globalCompositeOperation='source-over';g.fillStyle='#000';for(const r of layers){g.beginPath();for(const q of[r.p,...r.q]){trace(q);g.closePath()}g.fill('evenodd')}for(const b of by('b')){g.beginPath();trace(pts(b.p));g.closePath();g.fill()}const d=g.getImageData(0,0,sz,sz).data;lawn=(x,z)=>{const i=(x+HALF)*PX|0,j=(z+HALF)*PX|0;return i>=0&&j>=0&&i<sz&&j<sz&&d[(j*sz+i)*4]>127}}
  // -- small map picture
  const mini=document.createElement('canvas');mini.width=mini.height=HALF*2*1.5;const mg=mini.getContext('2d');mg.scale(1.5,1.5);mg.translate(HALF,HALF);mg.fillStyle='#4d4a50';mg.fillRect(-HALF,-HALF,800,800);
  const g0=(o,q)=>q.forEach((p,i)=>i?o.lineTo(p[0],p[1]):o.moveTo(p[0],p[1]));mg.fillStyle=green?'#b9cf9a':'#e9e4da';for(const r of pave){mg.beginPath();for(const q of[r.p,...r.q]){g0(mg,q);mg.closePath()}mg.fill('evenodd')}
  if(green)for(const r of layers){mg.fillStyle={lot:'#bdb9b0',walk:'#ece8df',water:'#6fb0d8'}[r.k];mg.beginPath();for(const q of[r.p,...r.q]){g0(mg,q);mg.closePath()}mg.fill('evenodd')}
  // -- buildings
  const mats=wm.map(m=>lam({...m,normalScale:NS(2.2),roughness:1,metalness:1,emissive:'#fff',emissiveIntensity:cfg.glow,envMapIntensity:1.1}));
  // a sign box with thickness: the lettering is on the outward face only, so it can never show through reversed
  const box=(A,B,y0,y1,n,th,u0,u1,v0,v1,c)=>{const off=(p,k)=>[p[0]+n[0]*k,p[1]+n[2]*k],a=off(A,th),b=off(B,th),l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,0,(B[1]-A[1])/l],dk=c.clone().multiplyScalar(.45),U=u0+.0012,V=(v0+v1)/2;
    sign.quad(a,b,y0,y1,n,u0,u1,v0,v1,c);sign.quad(A,a,y0,y1,d.map(x=>-x),U,U,V,V,dk);sign.quad(b,B,y0,y1,d,U,U,V,V,dk);for(const p of[A,a,b,A,b,B])sign.v(p[0],y0,p[1],[0,-1,0],U,V,dk)};
  const shingle=new Tri(),walls=mats.map(()=>new Tri()),shop=new Tri(),roofs=new Tri(),sign=new Tri(),cells=Array.from({length:GN*GN},()=>[]);
  const ROOFC=['#a79d94','#8f8d8c','#a08a76','#7f858c'].map(c=>lin(c).multiplyScalar(3.4)),wallCells=(a,d)=>{const l=Math.hypot(d[0]-a[0],d[1]-a[1]),n2=Math.ceil(l/CELL*2)||1,S=[a[0],a[1],d[0],d[1]],seen=new Set;for(let t=0;t<=n2;t++){const ci=cell(a[0]+(d[0]-a[0])*t/n2,a[1]+(d[1]-a[1])*t/n2);if(ci>=0&&!seen.has(ci)){seen.add(ci);cells[ci].push(S)}}};
  // a house: sided walls, pitched shingle roof over the footprint's rectangle, front door, garage and drive on the street side
  const drives=[],house=(b,p)=>{if(area(p)<0)p.reverse();mg.beginPath();g0(mg,p);mg.fill();const[cx,cz,ux,uz,L,H]=b.r,rise=Math.min(2.7,Math.max(.9,H*.52)),ev=Math.max(2.5,b.h-rise*.62),col=lin(pick(cfg.tints)).multiplyScalar(rnd(.8,.95)),low=col.clone().multiplyScalar(.8),fl=Math.max(1,Math.round(ev/3)),o=rnd(4)|0,small=L*H*4<65;let front=null,fd=1e9;
    p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.05)return;const n=[(d[1]-a[1])/l,0,-(d[0]-a[0])/l],k=l<2.4?l/3.4:Math.round(l/3.4)||1;
      if(small)roofs.quad(a,d,0,ev,n,0,1,0,1,col.clone().multiplyScalar(.62),low.clone().multiplyScalar(.55));else walls[0].quad(a,d,.35,ev,n,o/4,(o+k)/4,o/4,(o+fl)/4,col,low),roofs.quad(a,d,0,.35,n,0,1,0,1,lin('#77746e'));wallCells(a,d);
      if(l>3.2){const m=[(a[0]+d[0])/2,(a[1]+d[1])/2];for(let s=2;s<24;s+=1){const x=m[0]+n[0]*s,z=m[1]+n[2]*s;if(road(x,z)){if(s<fd-l*.15){fd=s-l*.15;front={a,d,l,n,s}}break}}}});
    // roof: gable along the long side, .45 m eaves
    const e=.45,vx=-uz,vz=ux,P=(s,t)=>[cx+ux*s+vx*t,cz+uz*s+vz*t],y=ev-e*rise/H,rc=pick(ROOFC),sl=Math.hypot(H+e,rise+e*rise/H),ny=(H)/Math.hypot(H,rise),nh=rise/Math.hypot(H,rise),L2=L+e,A=P(-L2,-H-e),B=P(L2,-H-e),C=P(L2,H+e),D=P(-L2,H+e),R0=P(-L2,0),R1=P(L2,0),top=ev+rise,q=(pp,n,uv)=>pp.forEach(([a,h],i)=>shingle.v(a[0],h,a[1],n,uv[i][0],uv[i][1],rc)),U=L2*2/2.4,V=sl/2.4;
    for(const[a,b2,r0,r1,s]of[[A,B,R0,R1,-1],[C,D,R1,R0,1]]){const n=[vx*s*nh,ny,vz*s*nh];q([[a,y],[r1,top],[b2,y]],n,[[0,0],[U,V],[U,0]]);q([[a,y],[r0,top],[r1,top]],n,[[0,0],[0,V],[U,V]])}
    for(const s of[-1,1]){const a=P(L*s,-H),c=P(L*s,H),t=P(L*s,0),n=[ux*s,0,uz*s],g=col.clone().multiplyScalar(small?.55:.66),w=s>0?[a,t,c]:[c,t,a];w.forEach(v=>roofs.v(v[0],v===t?top-.06:ev,v[1],n,0,0,g));
      const a2=P(L2*s,-H-e),c2=P(L2*s,H+e),t2=P(L2*s,0),tr=lin('#e4e2dc');for(const[m,k]of[[a2,t2],[t2,c2]]){const h=v=>v===t2?top:y;for(const[v,dy]of[[m,0],[m,-.2],[k,-.2],[m,0],[k,-.2],[k,0]])roofs.v(v[0]+n[0]*.01,h(v)+dy,v[1]+n[2]*.01,n,0,0,tr)}}
    if(!front)return;const{a,d,l,n,s}=front,G=l>9&&!small?4.9:Math.min(l-.5,l>6?4.9:2.6),flip=rnd()<.5,at=f=>flip?[d[0]+(a[0]-d[0])*f/l,d[1]+(a[1]-d[1])*f/l]:[a[0]+(d[0]-a[0])*f/l,a[1]+(d[1]-a[1])*f/l],pn=(f0,f1,y0,y1,o,c)=>{let m=at(f0),k=at(f1);if(flip)[m,k]=[k,m];roofs.quad([m[0]+n[0]*o,m[1]+n[2]*o],[k[0]+n[0]*o,k[1]+n[2]*o],y0,y1,n,0,1,0,1,c)};
    const g0_=small?(l-G)/2:.4,gc=lin(pick(['#eceae4','#d8d2c4','#8b7a68','#5e6468'])),trim=lin('#efede8');pn(g0_-.12,g0_+G+.12,0,2.42,.05,trim);for(let i=0;i<4;i++)for(let j=0;j<Math.round(G/1.2);j++){const w=G/Math.round(G/1.2);pn(g0_+j*w+.03,g0_+j*w+w-.03,.05+i*.56,.05+i*.56+.52,.075,i===3&&gc.r>.3?lin('#3a444c'):gc.clone().multiplyScalar(i%2?1:.95))}
    if(!small&&l>g0_+G+1.9){const f=g0_+G+.8;pn(f-.12,f+1.07,0,2.35,.05,trim);pn(f,f+.95,.12,2.22,.075,lin(pick(['#7c1f1c','#23405c','#2f4a38','#3a2c24','#c08a2c'])));pn(f+.78,f+.84,1.02,1.12,.09,lin('#d9c48a'))}
    const m=at(g0_+G/2);drives.push([m,[m[0]+n[0]*(s+.2),m[1]+n[2]*(s+.2)],G+.3])};
  const cell=(x,z)=>{const i=(x+HALF)/CELL|0,j=(z+HALF)/CELL|0;return i<0||j<0||i>=GN||j>=GN?-1:j*GN+i};
  const SH=new T.Color(.5,.5,.5),ON=new T.Color(cfg.lit*2.4+.25,cfg.lit*2.4+.25,cfg.lit*2.4+.25),CN=lin('#8b867f');
  mg.fillStyle='#b9a892';
  const inP=(x,z,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>z)!==(q[j][1]>z)&&x<(q[j][0]-q[i][0])*(z-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c},base=by('b').filter(b=>b.m<1).map(b=>({h:b.h,p:pts(b.p)}));
  for(const b of by('b')){let p=pts(b.p);if(b.m>9){const m=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);if(!base.some(q=>q.h>b.m-5&&inP(m[0],m[1],q.p)))continue}if(area(p)<0)p.reverse();const A=Math.abs(area(p)),h=b.h-b.m;
    if(b.s){mg.beginPath();g0(mg,p);mg.fill()}
    if(b.r){house(b,p);continue}
    const kind=green?(b.h>26?(rnd()<.6?2:3):rnd()<.45?1:3):key==='hk'?(b.h>95||A>2200?(rnd()<.55?2:rnd()<.5?1:3):b.h>42?1:rnd()<.82?0:3):(b.h>45?(rnd()<.62?2:3):rnd()<.68?0:3),tr=walls[kind];
    const col=lin(pick(cfg.tints)).lerp(W,.35).multiplyScalar(rnd(.82,1)),low=col.clone().multiplyScalar(.72),shops=b.s&&h>5&&(!green||b.c),y0=b.m+(shops?4.2:0),fl=Math.max(1,Math.round((b.h-y0)/3.4)),o=rnd(4)|0;
    p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.05)return;const n=[(d[1]-a[1])/l,0,-(d[0]-a[0])/l],k=l<2.4?l/3.4:Math.round(l/3.4)||1;
      if(!b.g)tr.quad(a,d,y0,b.h,n,o/4,(o+k)/4,o/4,(o+fl)/4,col,low);
      if(y0>b.m&&!b.g){const ks=Math.max(.2,l<4?l/5:Math.round(l/5)),q=(rnd(4)|0)/4;shop.quad(a,d,0,4.2,n,q,q+ks/4,0,1,W,SH);
        if(l>3.4&&h>5)for(let k=0;k<ks;k++)if(rnd()<(key==='hk'?.86:.6)){const m=(k+.5)/ks,hw=Math.min(2.15,l/ks*.44)/l,P=f=>[a[0]+(d[0]-a[0])*f,a[1]+(d[1]-a[1])*f],i=rnd(32)|0,u=i%4/4,v=.5-((i>>2)+1)/16;box(P(m-hw),P(m+hw),3.36,3.92,n,.16,u+.001,u+.249,v+.001,v+.0615,ON)}
        if(key==='hk'&&l>6&&h>8&&rnd()<.5){const o=rnd(.8,1.5),A1=[a[0]+n[0]*o,a[1]+n[2]*o],B1=[d[0]+n[0]*o,d[1]+n[2]*o];roofs.quad(A1,B1,4.2,4.5,n,0,1,0,1,CN);roofs.flat([a,d,B1,A1],[],4.5,CN,1);roofs.flat([a,A1,B1,d],[],4.2,CN,1)}}
      if(b.s){const n2=Math.ceil(l/CELL*2),S=[a[0],a[1],d[0],d[1]],seen=new Set;for(let t=0;t<=n2;t++){const ci=cell(a[0]+(d[0]-a[0])*t/n2,a[1]+(d[1]-a[1])*t/n2);if(ci>=0&&!seen.has(ci)){seen.add(ci);cells[ci].push(S)}}
        const m=[(a[0]+d[0])/2,(a[1]+d[1])/2];if(l>5&&h>6&&(road(m[0]+n[0]*5,m[1]+n[2]*5)||road(m[0]+n[0]*8,m[1]+n[2]*8))){
          for(let s=2.5;s<l-1.5;s+=rnd(6,13)){const f=s/l,x=a[0]+(d[0]-a[0])*f,z=a[1]+(d[1]-a[1])*f,q=rnd(16)|0;
            if(rnd()<(b.g?.3:key==='hk'?.8:green?(shops&&key==='rmd'?.3:.02):.22)&&b.h>11){const w=rnd(1,1.7),H=w*rnd(3.6,4.2),y=rnd(5,Math.max(5.1,Math.min(13,b.h-H+1))),e=.16,A1=[x+n[0]*e,z+n[2]*e],B1=[x+n[0]*(e+w),z+n[2]*(e+w)],t=[n[2],0,-n[0]],u0=q/16+.0005,u1=(q+1)/16-.0005;box(A1,B1,y,y+H,t,.09,u0,u1,.5,1,ON);box(B1,A1,y,y+H,t.map(v=>-v),.09,u0,u1,.5,1,ON);for(const Y of[y+.3,y+H-.3]){const c=lin('#444');roofs.quad([x,z],A1,Y,Y+.08,t,0,1,0,1,c);roofs.quad(A1,[x,z],Y,Y+.08,t.map(v=>-v),0,1,0,1,c)}}}}}
    });
    if(b.g)continue;
    roofs.flat(p,[],b.h,lin(key==='wpg'?'#eef3f6':green?'#a5a29b':'#8f8a86').multiplyScalar(rnd(.85,1)),1);if(b.m>2)roofs.flat(p.map(q=>q).reverse(),[],b.m+.01,lin('#777'),1);
    if(b.s&&A>90&&h>12){const m=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),r=1.6,q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(v=>[m[0]+v[0],m[1]+v[1]]);q.forEach((a,i)=>{const d=q[(i+1)%4],L=2*r;roofs.quad(a,d,b.h,b.h+2.6,[(d[1]-a[1])/L,0,-(d[0]-a[0])/L],0,1,0,1,low)});roofs.flat(q,[],b.h+2.6,low,1)}
  }
  // -- ground
  const tuft=[],clearP=(x,z)=>!by('b').some(b=>b.m<7&&inP(x,z,pts(b.p)));const pv=new Tri(),kerb=new Tri(),KC=lin(green?'#b5b2ab':key==='wpg'?'#cfd8e0':key==='van'?'#8d8f8d':'#a8a29a'),KH=.14;
  for(const r of pave){pv.flat(r.p,r.q,KH,W,cfg.pave2[1]);for(const q0 of[r.p,...r.q]){const s=area(q0)*(q0===r.p?1:-1)>0?q0:[...q0].reverse();s.forEach((a,i)=>{const d=s[(i+1)%s.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.02)return;const n=[(d[1]-a[1])/l,0,-(d[0]-a[0])/l];kerb.quad(a,d,0,KH,n,0,1,0,1,KC);kerb.flat([a,d,[d[0]-n[0]*.28,d[1]-n[2]*.28],[a[0]-n[0]*.28,a[1]-n[2]*.28]],[],KH+.008,KC,1)})}}
  if(green){const wk=new Tri,lt=new Tri,wa=new Tri,G1=lin(key==='sage'?'#a9a69f':'#c9c6bf');for(const r of layers)({walk:wk,lot:lt,water:wa})[r.k].flat(r.p,r.q,KH+(r.k==='walk'?.012:r.k==='lot'?.008:.004),r.k==='walk'?G1:W,r.k==='walk'?1/3:r.k==='lot'?1/6:1/9);
    for(const[a,b,w]of drives){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);let c=0;for(;c<l-.3&&!road(a[0]+(b[0]-a[0])*c/l,a[1]+(b[1]-a[1])*c/l);)c+=.4;wk.strip(a,[a[0]+(b[0]-a[0])*c/l,a[1]+(b[1]-a[1])*c/l],w,KH+.018,lin(key==='sage'?'#8f8c85':'#aeaba3'))}
    for(const r of layers)if(r.k==='water')for(const q of[r.p,...r.q])q.forEach((a,i)=>wallCells(a,q[(i+1)%q.length]));
    const po=k=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-2*k});
    group.add(wk.mesh(lam({...lm,normalScale:NS(1),roughness:1,...po(3)})),lt.mesh(lam({...rm,normalScale:NS(1),...po(2)})),wa.mesh(lam({color:'#33525c',roughness:.07,metalness:.25,envMapIntensity:1.5,...po(4)})));
    // tall grass: thick by the water, thin on lawns
    const wet=[];for(const r of layers)if(r.k==='water')wet.push(...r.p);const tg=new T.BufferGeometry,tp=[],tn=[],tc=[];for(let i=0;i<9;i++){const a=i*2.4,x=Math.cos(a)*.09*(i%3),z=Math.sin(a)*.09*(i%3),h=.55+.45*((i*7)%5)/5,lx=Math.cos(a*1.7)*.16,lz=Math.sin(a*1.7)*.16,w=.012;for(const[dx,dy,k]of[[-w,0,.4],[w,0,.4],[0,h,1.15]]){tp.push(x+dx*Math.cos(a)+(dy?lx:0),dy,z+dx*Math.sin(a)+(dy?lz:0));tn.push(0,1,0);tc.push(.34*k,.42*k,.15*k)}}
    tg.setAttribute('position',new T.Float32BufferAttribute(tp,3));tg.setAttribute('normal',new T.Float32BufferAttribute(tn,3));tg.setAttribute('color',new T.Float32BufferAttribute(tc,3));tg.boundingSphere=new T.Sphere(new T.Vector3,75);
    const tm=lam({side:T.DoubleSide}),lots={},put=(x,z,s)=>{if(!lawn(x,z))return;const k=Math.floor(x/90)+','+Math.floor(z/90);(lots[k]=lots[k]||[]).push([x,z,rnd(6),KH,s])};for(let i=0;i<5200;i++)put(rnd(-330,330),rnd(-330,330),rnd(.18,.4));if(wet.length)for(let i=0;i<5200;i++){const q=pick(wet),a=rnd(6.28),d=rnd(.3,7);put(q[0]+Math.cos(a)*d,q[1]+Math.sin(a)*d,rnd(.7,1.5))}
    for(const k in lots){const[i,j]=k.split(',').map(Number),q=tg.clone(),x=i*90+45,z=j*90+45;q.boundingSphere=new T.Sphere(new T.Vector3(x,0,z),70);tuft.push([q,tm,lots[k]])}
    // rails: a viaduct where the line is elevated, ballast and track where it is not
    const cc=lin('#b4b1aa'),dk=lin('#6d6a65');for(const r of by('r')){const p=pts(r.p),P=new Path(p);for(let s=0;s<P.len;s+=r.u?6:8){const v=P.at(s),w=P.at(Math.min(P.len,s+(r.u?6:8))),a=[v[0],v[1]],b=[w[0],w[1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3||Math.abs(a[0])>395||Math.abs(a[1])>395)continue;const nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,O=(q,o)=>[q[0]+nx*o,q[1]+nz*o],n=[nx,0,nz],m=[-nx,0,-nz];
        if(r.u){const W2=4.3;roofs.quad(O(b,W2),O(a,W2),8.1,9.7,n,0,1,0,1,cc,cc);roofs.quad(O(a,-W2),O(b,-W2),8.1,9.7,m,0,1,0,1,cc,cc);const F=(o0,o1,y,c)=>roofs.flat([O(a,o0),O(b,o0),O(b,o1),O(a,o1)],[],y,c,1);F(-W2,W2,8.9,dk);F(-W2,W2,8.1,dk);roofs.quad(O(b,1.6),O(a,1.6),6.9,8.1,n,0,1,0,1,cc,dk);roofs.quad(O(a,-1.6),O(b,-1.6),6.9,8.1,m,0,1,0,1,cc,dk);F(-1.6,1.6,6.9,dk);
          if(Math.round(s/6)%5===0&&!road(a[0],a[1])&&clearP(a[0],a[1])){const R=.95,c=[];for(let i=0;i<10;i++)c.push([a[0]+Math.cos(i*.628)*R,a[1]+Math.sin(i*.628)*R]);c.forEach((p,i)=>{const d=c[(i+1)%10],e=Math.hypot(d[0]-p[0],d[1]-p[1]);roofs.quad(d,p,0,7,[Math.cos((i+.5)*.628),0,Math.sin((i+.5)*.628)],0,1,0,1,cc,dk);wallCells(p,d)})}}
        else{roofs.strip(a,b,3.2,KH+.03,lin('#6f6862'));for(const o of[-.72,.72]){roofs.strip(O(a,o),O(b,o),.09,KH+.16,lin('#a8a6a2'));roofs.quad(O(b,o+.045),O(a,o+.045),KH+.03,KH+.16,n,0,1,0,1,lin('#5a4334'));roofs.quad(O(a,o-.045),O(b,o-.045),KH+.03,KH+.16,m,0,1,0,1,lin('#5a4334'))}}}}}
  const rd=new Tri();rd.flat([[-900,-900],[900,-900],[900,900],[-900,900]],[],0,W,1/6);
  group.add(pv.mesh(lam({...pm,normalScale:NS(1.3),roughness:key==='van'?.55:1})),kerb.mesh(lam({side:T.DoubleSide})),rd.mesh(lam({...rm,normalScale:NS(key==='van'?.55:1),roughness:cfg.road2[1]})));
  const ST=Art.signs(like);walls.forEach((t,i)=>group.add(t.mesh(mats[i],true)));
  group.add(shop.mesh(lam({...sm,normalScale:NS(2),roughness:1,metalness:1,emissive:'#fff',emissiveIntensity:cfg.glow*1.1}),true),roofs.mesh(lam({side:T.DoubleSide}),true),sign.mesh(new T.MeshBasicMaterial({map:ST,vertexColors:true}),false,false));if(green)group.add(shingle.mesh(lam({...rm,normalScale:NS(2),roughness:1,side:T.DoubleSide}),true));
  // official Lands Department models: photo textures, so mostly lit flat with a little of the scene's light
  // a dark plinth closes the slits left where the real ground slopes under the government models
  if(gov){const q=[];for(const b of rec)if(b.g){const P=b.p;let A=0;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)A+=P[j]*P[i+1]-P[i]*P[j+1];for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){let[x,z,u,w]=[P[j],P[j+1],P[i],P[i+1]];const l=Math.hypot(u-x,w-z)||1,k=.45*Math.sign(A)/l,ox=-(w-z)*k,oz=(u-x)*k;x+=ox;u+=ox;z+=oz;w+=oz;q.push(x,0,z,u,0,w,u,1.1,w,x,0,z,u,1.1,w,x,1.1,z)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:Kit.lin('#2b2724'),roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:3,polygonOffsetUnits:12}));m.matrixAutoUpdate=false;group.add(m)}
  if(gov){for(const c of gov.cells){const m=new T.Mesh(c.geo,gov.mats[c.at]);m.castShadow=!matchMedia('(pointer:coarse)').matches;m.receiveShadow=true;m.matrixAutoUpdate=false;group.add(m)}group.userData.gov=gov}
  // -- road graph; join pieces that were only split by a crossing
  let E=by('e').map(r=>({a:r.a,b:r.b,w:r.w,o:r.o,n:r.n,p:pts(r.p)}));const inc=new Map,add=(n,e)=>(inc.get(n)||inc.set(n,[]).get(n)).push(e);
  E.forEach(e=>{add(e.a,e);add(e.b,e)});
  for(const[n,L]of inc){if(L.length!==2||L[0]===L[1])continue;let[e,f]=L;if(e.o!==f.o)continue;if(e.o&&e.b!==n)[e,f]=[f,e];if(e.o&&!(e.b===n&&f.a===n))continue;
    const flip=x=>{x.p.reverse();[x.a,x.b]=[x.b,x.a]};if(!e.o){if(e.b!==n)flip(e);if(f.a!==n)flip(f)}if(e.a===f.b)continue;
    e.w=e.p.length>f.p.length?Math.min(e.w,f.w+.6):Math.min(f.w,e.w+.6);e.n=e.n||f.n;e.p=e.p.concat(f.p.slice(1));e.b=f.b;f.dead=1;inc.set(n,[]);const l=inc.get(f.b);l[l.indexOf(f)]=e}
  E=E.filter(e=>!e.dead);E.forEach((e,i)=>{e.i=i;e.path=new Path(e.p);e.lanes=Math.max(1,Math.floor((e.o?2:1)*e.w/3))});
  const np=pts(by('n')[0].p),nodes=np.map((p,i)=>({x:p[0],z:p[1],e:inc.get(i)||[],i}));
  // signal groups: nodes close together share a clock
  const ax=(()=>{let s=0,q=0;for(const e of E)for(let i=1;i<e.p.length;i++){const dx=e.p[i][0]-e.p[i-1][0],dz=e.p[i][1]-e.p[i-1][1],l=Math.hypot(dx,dz),a=Math.atan2(dz,dx)*4;s+=l*Math.sin(a);q+=l*Math.cos(a)}return Math.atan2(s,q)/4})();
  const phase=(dx,dz)=>Math.abs(Math.cos(Math.atan2(dz,dx)-ax))>.707?0:1,J=nodes.filter(n=>n.e.length>2);
  J.forEach(n=>n.k=n.i);for(let r=0;r<4;r++)for(const n of J)for(const m of J)if(Math.hypot(n.x-m.x,n.z-m.z)<20)n.k=m.k=Math.min(n.k,m.k);
  const CYC=17,state=(k,ph,t)=>{const u=(t+k*3.7+ph*CYC/2)%CYC;return u<6.6?2:u<7.7?1:0}; // 2 green 1 amber 0 red
  const cross=by('x').map(r=>{const p=pts(r.p),m=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2];let e=null,d=1e9;for(const f of E){const q=f.path.near(...m);if(q[0]<d){d=q[0];e=f;var s=q[1]}}const v=e.path.at(s);let k=null,kd=26;for(const n of J){const q=Math.hypot(n.x-m[0],n.z-m[1]);if(q<kd){kd=q;k=n.k}}(e.x=e.x||[]).push(s);return{p,m,ph:phase(v[2],v[3]),k,e}});
  const lights=[];for(const e of E)for(const dir of e.o?[1]:[1,-1]){const n=nodes[dir>0?e.b:e.a];if(n.k===undefined||e.path.len<16)continue;const mw=Math.max(...n.e.map(f=>f.w));let s=e.path.len-Math.min(mw+3.5,e.path.len*.45);for(const x of e.x||[]){const q=dir>0?x:e.path.len-x;if(q>e.path.len-24&&q>9)s=Math.min(s,q-2.6)}
    const v=e.path.at(dir>0?s:e.path.len-s),dx=v[2]*dir,dz=v[3]*dir,l={s,k:n.k,ph:phase(dx,dz),dx,dz};(e.stop=e.stop||{})[dir]=l;
    const side=cfg.left?-1:1,W2=e.w+.55;l.x=v[0]-dz*side*W2;l.z=v[1]+dx*side*W2;l.sx=v[0];l.sz=v[1];lights.push(l)}
  // -- paint
  const pt=new Tri(),wh=lin(key==='wpg'?'#c9ced2':'#cfcbc0'),yl=lin(green?'#d3a02a':'#c9921c');
  for(const x of cross){const[a,b]=x.p,l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]];for(let s=.7;s<l-.3;s+=1.15){const q=[a[0]+u[0]*s,a[1]+u[1]*s];pt.strip([q[0]-n[0]*1.5,q[1]-n[1]*1.5],[q[0]+n[0]*1.5,q[1]+n[1]*1.5],.58,.022,wh)}}
  for(const e of E){const L=e.path.len,s0=e.stop?.[-1]?L-e.stop[-1].s:6,s1=e.stop?.[1]?.s??L-6,off=(s,o)=>{const v=e.path.at(s);return[v[0]-v[3]*o,v[1]+v[2]*o]},line=(o,on,gap,w,c)=>{for(let s=s0;s<s1-on;s+=on+gap)pt.strip(off(s,o),off(s+on,o),w,.018,c)};
    if(!e.o)for(const o of e.w>5?[-.16,.16]:[0])line(o,3,.02,.11,key==='hk'?wh:yl);const lw=(e.o?2*e.w:e.w)/e.lanes;for(let i=1;i<e.lanes;i++)if(e.o)line(-e.w+i*lw,2,4,.12,wh);else{line(i*lw,2,4,.12,wh);line(-i*lw,2,4,.12,wh)}
    if(key==='hk'&&e.w>3)for(const o of[-e.w+.35,-e.w+.55,e.w-.35,e.w-.55])line(o,4,.02,.08,yl);
    for(const d in e.stop||{}){const l=e.stop[d],o0=e.o?-e.w:0,o1=e.o?e.w:(cfg.left?-1:1)*e.w,sg=+d,r=[-l.dz,l.dx];pt.strip([l.sx+r[0]*o0,l.sz+r[1]*o0],[l.sx+r[0]*o1,l.sz+r[1]*o1],.32,.02,wh)}}
  group.add(pt.mesh(lam({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,roughness:key==='van'?.35:.8})));
  // -- collision
  const around=(x,z,f)=>{const i=(x+HALF)/CELL|0,j=(z+HALF)/CELL|0;for(let b=Math.max(0,j-1);b<=Math.min(GN-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(GN-1,i+1);a++)for(const s of cells[b*GN+a])f(s)};
  const push=(p,r)=>{let hit=false;for(let k=0;k<2;k++)around(p.x,p.z,s=>{const dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p.x-s[0])*dx+(p.z-s[1])*dz)/l)),x=p.x-s[0]-dx*t,z=p.z-s[1]-dz*t,d=Math.hypot(x,z);if(d<r&&d>1e-6){p.x+=x/d*(r-d);p.z+=z/d*(r-d);hit=true}});return hit};
  const ray=(x,z,dx,dz)=>{let best=1;around(x,z,s=>{const ex=s[2]-s[0],ez=s[3]-s[1],q=dx*ez-dz*ex;if(Math.abs(q)<1e-9)return;const t=((s[0]-x)*ez-(s[1]-z)*ex)/q,u=((s[0]-x)*dz-(s[1]-z)*dx)/q;if(t>0&&t<best&&u>=-.01&&u<=1.01)best=t});return best};
  const clear=(x,z,r)=>{const p={x,z};return!push(p,r)};
  // -- walking graph
  const V=[],link=(a,b,x)=>{if(a!==b&&!V[a].n.some(q=>q[0]===b)){V[a].n.push([b,x]);V[b].n.push([a,x])}},vg=new Map,vk=(x,z)=>Math.floor(x/6)+','+Math.floor(z/6),addV=(x,z)=>{const i=V.push({x,z,n:[]})-1,k=vk(x,z);(vg.get(k)||vg.set(k,[]).get(k)).push(i);return i},find=(x,z,r,not)=>{let b=-1,bd=r;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of vg.get(vk(x+i*6,z+j*6))||[]){if(not&&not.has(q))continue;const d=Math.hypot(V[q].x-x,V[q].z-z);if(d<bd){bd=d;b=q}}return b};
  const ends=[];for(const r of by('w')){const P=new Path(pts(r.p)),n=Math.max(1,Math.round(P.len/4)),own=new Set;let last=-1;for(let i=0;i<=n;i++){const v=P.at(P.len*i/n),q=addV(v[0],v[1]);own.add(q);if(last>=0)link(last,q);if(i===0||i===n)ends.push([q,own]);last=q}}
  for(const[q,own]of ends){const m=find(V[q].x,V[q].z,3.5,own);if(m>=0)link(q,m)}
  cross.forEach(x=>{const a=find(...x.p[0],6),b=find(...x.p[1],6);if(a>=0&&b>=0)link(a,b,x)});
  // only the main connected network is used, so cheese is never sealed in a courtyard
  const comp=new Array(V.length).fill(-1);let big=0,bn=0;for(let i=0;i<V.length;i++)if(comp[i]<0){const st=[i];comp[i]=i;let c=0;while(st.length){const q=st.pop();c++;for(const[m]of V[q].n)if(comp[m]<0){comp[m]=i;st.push(m)}}if(c>bn){bn=c;big=i}}
  const walk=V.map((v,i)=>i).filter(i=>comp[i]===big&&V[i].n.length&&!road(V[i].x,V[i].z)&&Math.max(Math.abs(V[i].x),Math.abs(V[i].z))<300&&clear(V[i].x,V[i].z,.32));
  // -- street furniture
  const inst=(geo,mat,list,cast)=>{const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length)),o=new T.Object3D;m.count=list.length;list.forEach((p,i)=>{o.position.set(p[0],p[3]||KH,p[1]);o.rotation.y=p[2]||0;o.scale.setScalar(p[4]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=!!cast;m.frustumCulled=false;group.add(m);return m};
  const lampL=[],trees=[],bins=[];let q=0;for(const e of E)for(let s=9;s<e.path.len-9;s+=15,q++)for(const sd of[-1,1]){const v=e.path.at(s),o=(e.w+.7)*sd,x=v[0]-v[3]*o,z=v[1]+v[2]*o;if(road(x,z)||!clear(x,z,.4)||Math.abs(x)>380||Math.abs(z)>380)continue;const a=Math.atan2(v[3]*sd,-v[2]*sd);if((q+(sd>0))%2)lampL.push([x,z,a]);else if(key!=='hk'&&clear(x,z,1.6))trees.push([x,z,rnd(6),0,rnd(.8,1.25)]);else if(q%3===0)bins.push([x,z,a])}
  if(green)for(let i=0;i<900&&trees.length<330;i++){const x=rnd(-335,335),z=rnd(-335,335);if(lawn(x,z)&&lawn(x+2,z)&&lawn(x-2,z)&&lawn(x,z+2)&&lawn(x,z-2)&&clear(x,z,2.6))trees.push([x,z,rnd(6),0,rnd(.7,1.35)])}
  const M3=Art.Mesh3,vm=lam({});for(const[q,m,l]of tuft)inst(q,m,l).frustumCulled=true;
  inst(new M3().cyl(.06,.1,7,0,3.5,0,'#6f7274',7).box(.07,.07,1.7,0,6.95,.8,'#6f7274').box(.24,.1,.6,0,6.9,1.6,'#fff2c4').geo(),vm,lampL,true);
  if(trees.length){const bg=Art.branches(key==='wpg'),lots=(geo,mat)=>{const by={};for(const t of trees){const k=Math.floor(t[0]/90)+','+Math.floor(t[1]/90);(by[k]=by[k]||[]).push(t)}for(const k in by){const[i,j]=k.split(',').map(Number),q=new T.BufferGeometry;for(const n in geo.attributes)q.setAttribute(n,geo.attributes[n]);q.boundingSphere=new T.Sphere(new T.Vector3(i*90+45,4,j*90+45),74);inst(q,mat,by[k],true).frustumCulled=true}};lots(bg,vm);
    if(key!=='wpg'){const L=new Tri,P=bg.attributes.position,Q=new T.Color;for(let k=0;k<210;k++){let i;do i=rnd(P.count)|0;while(P.getY(i)<2.9);const x=P.getX(i)+rnd(-.3,.3),y=P.getY(i)+rnd(-.2,.3),z=P.getZ(i)+rnd(-.3,.3),a=new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),b=new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).cross(a).normalize(),h=rnd(.5,.85);Q.setScalar(rnd(.55,1)*(.6+.09*(y-2.9)));const nn=[x*.35,.75,z*.35];for(const[u,v]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])L.v(x+(a.x*(u-.5)+b.x*(v-.5))*h*1.6,y+(a.y*(u-.5)+b.y*(v-.5))*h*1.6,z+(a.z*(u-.5)+b.z*(v-.5))*h*1.6,nn,u,v,Q)}
      lots(L.mesh(vm).geometry,lam({map:Art.leaves(['#3f6b2c','#567f34','#6f8f3a','#8a8f35','#2f5a2a']),alphaTest:.4,side:T.DoubleSide}))}}
  inst(new M3().cyl(.26,.23,.9,0,.45,0,key==='hk'?'#e0701f':'#2d4a42',10).cyl(.28,.28,.08,0,.93,0,'#26282a',10).geo(),vm,bins,true);
  if(key==='wpg'){const L=[];for(const e of E)for(let s=5;s<e.path.len-8;s+=2.6)for(const sd of[-1,1]){const v=e.path.at(s),o=(e.w+.05)*sd,x=v[0]-v[3]*o,z=v[1]+v[2]*o;if(rnd()<.62&&clear(x,z,.5)&&!cross.some(c=>Math.hypot(c.m[0]-x,c.m[1]-z)<c.e.w+3))L.push([x,z,rnd(6),.02,rnd(.5,1.1)])}inst(new M3().ball(1.1,.42,.6,0,0,0,'#dfe7ee',7).geo(),vm,L)}
  const la=l=>Math.atan2(-l.dx,-l.dz);inst(new M3().cyl(.06,.07,3.6,0,1.8,0,'#3a3d40',7).box(.34,1.0,.24,0,3.3,0,'#17181a').geo(),vm,lights.map(l=>[l.x,l.z,la(l)]),true);
  const bulbs=new T.InstancedMesh(new T.SphereGeometry(.125,10,8),new T.MeshBasicMaterial(),Math.max(1,lights.length));bulbs.frustumCulled=false;
  const xl=cross.filter(x=>x.k!==null),pb=new T.InstancedMesh(new T.BoxGeometry(.22,.3,.22),new T.MeshBasicMaterial(),Math.max(1,xl.length*2));pb.frustumCulled=false;const posts=[],o=new T.Object3D;
  xl.forEach((x,i)=>[0,1].forEach(j=>{const a=x.p[j],b=x.p[1-j],l=Math.hypot(a[0]-b[0],a[1]-b[1]),ux=(a[0]-b[0])/l,uz=(a[1]-b[1])/l,X=a[0]+ux*.7-uz*1.8,Z=a[1]+uz*.7+ux*1.8;posts.push([X,Z,0]);o.position.set(X,2.35,Z);o.updateMatrix();pb.setMatrixAt(i*2+j,o.matrix)}));
  inst(new M3().cyl(.05,.05,2.2,0,1.1,0,'#3a3d40',6).box(.3,.42,.18,0,2.22,0,'#17181a').geo(),vm,posts);group.add(bulbs,pb);
  const cols=['#ff2a1c','#ffae1a','#28e07a'].map(h=>lin(h));let lt=-1;
  const tick=t=>{if(t-lt<.2&&t>=lt)return;lt=t;lights.forEach((l,i)=>{const s=state(l.k,l.ph,t);o.position.set(l.x-l.dx*.13,3.44+(1-s)*.3,l.z-l.dz*.13);o.updateMatrix();bulbs.setMatrixAt(i,o.matrix);bulbs.setColorAt(i,cols[s])});xl.forEach((x,i)=>{const c=cols[state(x.k,x.ph,t)===0?2:0];pb.setColorAt(i*2,c);pb.setColorAt(i*2+1,c)});bulbs.instanceMatrix.needsUpdate=true;if(bulbs.instanceColor)bulbs.instanceColor.needsUpdate=true;if(pb.instanceColor)pb.instanceColor.needsUpdate=true};
  tick(0);
  const street=(x,z)=>{let b=1e9,n='';for(const e of E)if(e.n){const d=e.path.near(x,z)[0]-e.w;if(d<b){b=d;n=e.n}}return n};
  const dispose=()=>group.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&!m.material.userData.keep){if(m.material.map===ST)ST.dispose();m.material.dispose()}});
  return{key,cfg,group,E,nodes,V,walk,cross,road,push,ray,clear,state,tick,street,mini,dispose,KH}}
return{load,HALF}})();
