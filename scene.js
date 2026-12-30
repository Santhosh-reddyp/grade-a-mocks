"use strict";
/* Entry page scene: one set of gold coins that coils round the year, spells the days left, then lands as nine stacks.
   Needs THREE r128. coinScene(canvas, options) -> {pick(item), jump(), stop()} */
function coinScene(cv,o){
  const T=THREE,still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=Math.min(innerWidth,innerHeight)<620;
  const N=small?620:1100,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.18;
  R.shadowMap.enabled=!small;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,80);
  const key=new T.DirectionalLight(0xfff1d6,2.1);key.position.set(-5,8,9);key.castShadow=!small;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.02;
  Object.assign(key.shadow.camera,{left:-10,right:10,top:7,bottom:-7,near:1,far:30});S.add(key);
  const rim=new T.PointLight(0xffffff,1.4,40);rim.position.set(7,-2,5);S.add(rim);

  // a small studio of bright panels for the gold to reflect
  const pm=new T.PMREMGenerator(R);let env=null;
  function studio(c){const s=new T.Scene(),add=(w,h,x,y,z,col,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).convertSRGBToLinear().multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
    s.background=new T.Color('#c99a4a').convertSRGBToLinear().multiplyScalar(.4);
    add(9,3,-3,8,3,'#fff4dc',7);add(2.2,9,-9,1,3,'#ffffff',5);add(1.2,8,9,0,2,c,1.6);add(7,1.3,3,-7,5,'#ffd9a0',2.4);add(6,4,2,3,10,'#fff0d2',1.5);add(8,2,0,3,-9,'#fff4dc',2);
    const r=pm.fromScene(s,.03);s.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});env?.dispose();env=r;S.environment=r.texture;rim.color.set(c).lerp(new T.Color('#fff0cf'),.8)}

  // the coin: a turned profile with a raised rim, and a struck face as a bump map
  const prof=[[0,.045],[.235,.045],[.245,.062],[.285,.064],[.3,.05],[.3,-.05],[.285,-.064],[.245,-.062],[.235,-.045],[0,-.045]].map(p=>new T.Vector2(p[0]||.0001,-p[1]));
  const geo=new T.LatheGeometry(prof.reverse(),small?28:40);geo.computeVertexNormals();
  {const p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++){const f=p.getY(i)<0?-1:1;u.setXY(i,.5+f*p.getX(i)/.62,.5-p.getZ(i)/.62)}}
  const bump=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,512,512);x.translate(256,256);
    x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(0,0,176,0,7);x.stroke();x.fillStyle='#fff';for(let i=0;i<44;i++){x.save();x.rotate(i*Math.PI/22);x.beginPath();x.arc(0,-190,4.5,0,7);x.fill();x.restore()}
    x.font='700 235px "Instrument Sans",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('₹',0,12);const t=new T.CanvasTexture(c);t.anisotropy=8;return t})();
  const side=new T.MeshStandardMaterial({color:new T.Color('#ffd169').convertSRGBToLinear(),metalness:1,roughness:.24,bumpMap:bump,bumpScale:.012,envMapIntensity:1.15,side:T.DoubleSide});
  const M=new T.InstancedMesh(geo,side,N);M.castShadow=M.receiveShadow=!small;M.frustumCulled=false;M.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(M);
  {const c=new T.Color();for(let i=0;i<N;i++){const k=.86+Math.random()*.2;c.setRGB(k,k*(.95+Math.random()*.07),k*(.82+Math.random()*.25));M.setColorAt(i,c)}}

  // the year, standing inside the scene so coins pass in front of it and behind it
  const tc=document.createElement('canvas');tc.width=2048;tc.height=820;const tt=new T.CanvasTexture(tc);tt.encoding=T.sRGBEncoding;tt.anisotropy=8;
  const title=new T.Mesh(new T.PlaneGeometry(2.5,1),new T.MeshBasicMaterial({map:tt,transparent:true,alphaTest:.35,toneMapped:false,side:T.DoubleSide}));S.add(title);
  function write(s){const x=tc.getContext('2d');x.clearRect(0,0,2048,820);x.fillStyle='#fff6e6';x.font='400 830px "Abril Fatface","Bodoni 72",Didot,Georgia,serif';x.textAlign='center';x.textBaseline='alphabetic';const w=x.measureText(s).width;x.save();x.translate(1024,712);x.scale(Math.min(1.25,1980/w),1);x.fillText(s,0,0);x.restore();tt.needsUpdate=true}

  const rnd=[...Array(N)].map(()=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random());return{a:Math.random(),b:Math.random()*6.283,c:Math.random(),x:Math.cos(a)*r,y:Math.sin(a)*r,s:.75+Math.random()*.55,w:.4+Math.random()*1.3}});
  let W=14,H=8.8,wide=true,B=[],C=[],stackAt=[];
  const Q=()=>new T.Quaternion(),E=new T.Euler(),qa=Q(),qb=Q(),qc=Q(),v=new T.Vector3(),va=new T.Vector3(),vb=new T.Vector3(),sc=new T.Vector3(),mx=new T.Matrix4();
  function glyph(s){ // fill the shape of a number with a grid of coins
    const c=document.createElement('canvas');c.width=900;c.height=500;const x=c.getContext('2d');x.font='400 520px "Abril Fatface",Georgia,serif';x.textAlign='center';x.textBaseline='alphabetic';x.fillText(s,450,440);
    const d=x.getImageData(0,0,900,500).data;let st=16,p=[];const need=N*.93;
    for(let k=0;k<14;k++){p=[];let row=0;for(let y=20;y<500;y+=st*.87,row++)for(let q=(row%2)*st/2+4;q<900;q+=st)if(d[((y|0)*900+(q|0))*4+3]>120)p.push([q-450,250-y]);if(p.length>need)st*=1.06;else if(p.length<need*.86)st*=.95;else break}
    const xs=p.map(a=>Math.abs(a[0])),k=Math.min(W*.8/(2*Math.max(...xs)),H*.56/400);return{p,k,r:st*k}}
  function build(){
    const g=glyph(o.word);g.p.sort(()=>Math.random()-.5);
    B=rnd.map((r,i)=>{const p=g.p[i];return p?{x:p[0]*g.k,y:p[1]*g.k+H*.05,z:0,s:g.r*.56/.3}:{x:(r.a-.5)*W*1.2,y:H*(-.2+r.c*.75),z:-3-r.c*4,s:.8,free:1}});
    const n=o.items.length,cols=wide?n:3,rows=Math.ceil(n/cols),gx=wide?Math.min(1.5,W*.94/n):W*.94/3,cs=wide?Math.min(1.75,gx*.44/.3):Math.min(1.7,gx*.33/.3),th=.128*cs,cap=wide?Math.floor(H*.5/th):Math.floor(H*.13/th);
    C=[];stackAt=[];
    o.items.forEach((it,i)=>{const c=i%cols,r=Math.floor(i/cols),x=(c-(cols-1)/2)*gx,y=wide?-H*.27:H*.2-r*H*.262,h=Math.max(3,Math.round(3+(it.pct||0)*(cap-3)));stackAt.push({x,y,h:h*th,w:gx,r:.3*cs});
      for(let k=0;k<h&&C.length<N;k++)C.push({x:x+Math.sin(k*2.3+i)*.035,y:y+k*th,z:Math.cos(k*1.9+i)*.035,s:cs,i,flat:1})});
    for(let k=0;C.length<N;k++){const r=rnd[C.length];C.push({x:(r.a-.5)*W*1.7,y:(r.c-.5)*H*1.5,z:-7-r.w*3,s:k<(small?0:22)?.75:0,rain:1})}
    // spread the stack coins through the whole set so that they fly in from everywhere
    const ix=[...Array(N).keys()];let sd=7;for(let i=N;i-->1;){sd=(sd*16807)%2147483647;const j=sd%(i+1);[ix[i],ix[j]]=[ix[j],ix[i]]}const D=[];ix.forEach((a,i)=>D[a]=C[i]);C=D;
    title.scale.setScalar(Math.min(W*(wide?.86:.97)/2.5,H*.74));title.position.y=wide?.1:H*.08;
  }
  function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));R.setSize(w,h,false);cam.aspect=w/h;cam.position.z=14;cam.updateProjectionMatrix();H=2*14*Math.tan(T.MathUtils.degToRad(17.5));W=H*cam.aspect;wide=cam.aspect>1.05;build();place();if(still)draw(0)}
  function place(){const w=cv.clientWidth,h=cv.clientHeight,px=h/H;o.place(stackAt.map(s=>({x:w/2+s.x*px,y:h/2-s.y*px,w:s.w*px,h:s.h*px+s.r*px})))}

  let prog=0,want=0,mxp=0,myp=0,cx=0,cy=0,kick=0,turn=0,next=null,dead=false,raf=0,seen=true,hot=-1,lift=o.items.map(()=>0),on=false,t0=performance.now();
  const ease=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10);
  function draw(t){
    cx+=(mxp-cx)*.06;cy+=(myp-cy)*.06;cam.position.x=cx*.9;cam.position.y=-cy*.5;cam.lookAt(0,0,0);
    const s1=ease((prog-.12)/.3),s2=ease((prog-.58)/.3),px=cx*W/2,py=-cy*H/2;
    // coil: a long figure-of-eight that goes in front of the year on one side and behind it on the other
    const ax=W*(wide?.44:.5),ay=H*(wide?.24:.2),az=2.7,band=(wide?.6:.36)*(1+kick*1.6);
    for(let i=0;i<N;i++){const r=rnd[i],u=6.283*(i/N+t*.021+kick*.02);
      const bx=Math.sin(u)*ax,by=Math.sin(2*u+.5)*ay+Math.sin(u*3+t*.5)*.16,bz=Math.cos(u)*az+Math.sin(2*u)*.7,th=band*(.75+.45*Math.sin(u*2.5+t*.35));
      va.set(bx+r.x*th*.85,by+r.y*th+(wide?.3:.9),bz+(r.a-.5)*th*1.5);E.set(r.b+t*r.w,r.b*2+t*r.w*.6,u);qa.setFromEuler(E);let sa=r.s*(wide?.92:.56);
      const j=r.a,e1=ease(s1*1.5-j*.5),e2=ease(s2*1.5-j*.5);
      if(e1>0){const b=B[i];vb.set(b.x,b.y,b.z);if(b.free){vb.y+=Math.sin(t*.4+r.b)*.3;qb.copy(qa)}else{const wv=Math.sin(b.x*.9-t*1.7+b.y*.5);vb.z+=wv*.12;E.set(1.5708+wv*.3,0,0);E.y=0;qb.setFromEuler(E)}
        const m=Math.sin(e1*3.1416);va.lerp(vb,e1);va.x+=Math.cos(r.b)*m*1.5;va.y+=Math.sin(r.b)*m*1.2;va.z+=m*2.2*r.c;qa.slerp(qb,e1);sa+=(b.s-sa)*e1}
      if(e2>0){const c=C[i];vb.set(c.x,c.y,c.z);if(c.flat){const l=lift[c.i];vb.y+=l*.28;E.set(.2,r.b+l*1.2,0);qb.setFromEuler(E)}else{vb.y=((c.y-t*.35*r.w)%(H*1.5)+H*1.5)%(H*1.5)-H*.75;E.set(r.b+t*r.w,t*r.w*.5,r.b);qb.setFromEuler(E)}
        const m=Math.sin(e2*3.1416);va.lerp(vb,e2);va.y+=m*(2.4+r.c*2.5);va.z+=m*1.5;qa.slerp(qb,e2);sa+=(c.s-sa)*e2}
      // the pointer parts the coins
      if(on&&s2<.6){const dx=va.x-px,dy=va.y-py,d2=dx*dx+dy*dy;if(d2<2.6){const f=(1-d2/2.6)*(1-s2)*.75,d=Math.sqrt(d2)+.05;va.x+=dx/d*f;va.y+=dy/d*f;va.z+=f*.9}}
      sc.setScalar(sa);mx.compose(va,qa,sc);M.setMatrixAt(i,mx)}
    M.instanceMatrix.needsUpdate=true;
    title.material.opacity=1-ease(s1*1.8);title.visible=title.material.opacity>.02;title.rotation.y=turn+cx*.12;title.rotation.x=cy*.06;title.position.z=-s1*4;
    R.render(S,cam)}
  let ft=0,fc=0,fl=0,low=0;
  function frame(n){if(dead)return;raf=requestAnimationFrame(frame);if(!seen){fl=0;return}
    // on a slow machine, trade sharpness and shadows for smooth motion
    if(fl&&low<2){ft+=n-fl;if(++fc===45){if(ft/45>27){low++;R.setPixelRatio(low>1?.8:1);R.setSize(cv.clientWidth,cv.clientHeight,false);key.castShadow=false}ft=fc=0}}fl=n;
    prog+=(want-prog)*.11;kick*=.955;lift=lift.map((l,i)=>l+((i===hot?1:0)-l)*.15);
    if(next!==null){turn+=.17;if(turn>1.57){write(next);next=null;turn=-1.57}}else if(turn<0)turn=Math.min(0,turn+.13);
    draw((n-t0)/1000)}
  const scroll=()=>{want=o.progress();o.onProgress(want);if(still){prog=want;draw(0)}};
  const move=e=>{const r=cv.getBoundingClientRect();mxp=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));myp=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));on=e.pointerType!=='touch'||e.type==='pointermove'};
  const out=()=>{on=false;mxp=myp=0};
  addEventListener('scroll',scroll,{passive:true});addEventListener('pointermove',move,{passive:true});document.documentElement.addEventListener('pointerleave',out);
  const ro=new ResizeObserver(size);ro.observe(cv);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(cv);
  studio(o.first.hue[0]);write(String(o.first.y));size();prog=want=o.progress();o.onProgress(want);if(still)draw(0);else raf=requestAnimationFrame(frame);
  return{jump(){prog=want=o.progress();draw((performance.now()-t0)/1000)},pick(it){studio(it.hue[0]);if(still){write(String(it.y));draw(0)}else{next=String(it.y);turn=Math.max(turn,0);kick=1}},hot(i){hot=i},
    stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);removeEventListener('scroll',scroll);removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',out);ro.disconnect();io.disconnect();geo.dispose();side.dispose();bump.dispose();tt.dispose();title.geometry.dispose();title.material.dispose();env?.dispose();pm.dispose();R.dispose();R.forceContextLoss()}};
}
