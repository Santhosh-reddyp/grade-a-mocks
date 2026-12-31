"use strict";
/* Entry page scene: a solid 3D title with one set of red, black and white coins that circles it, spells the days left, then lands as nine stacks.
   Letter outlines: Archivo Black, SIL Open Font License.
   Needs THREE r128. coinScene(canvas, options) -> {pick(item), jump(), stop()} */
function coinScene(cv,o){
  const T=THREE,still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=Math.min(innerWidth,innerHeight)<620;
  const N=small?620:1100,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.18;
  R.shadowMap.enabled=!small;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,80);
  const key=new T.DirectionalLight(0xffffff,2.1);key.position.set(-5,8,9);key.castShadow=!small;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.02;
  Object.assign(key.shadow.camera,{left:-10,right:10,top:7,bottom:-7,near:1,far:30});S.add(key);
  const rim=new T.PointLight(0xffffff,1.4,40);rim.position.set(7,-2,5);S.add(rim);

  // a small studio of bright panels for the gold to reflect
  const pm=new T.PMREMGenerator(R);let env=null;
  function studio(c){const s=new T.Scene(),add=(w,h,x,y,z,col,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).convertSRGBToLinear().multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
    s.background=new T.Color('#8d8d93').convertSRGBToLinear().multiplyScalar(.4);
    add(9,3,-3,8,3,'#ffffff',7);add(2.2,9,-9,1,3,'#ffffff',5);add(1.2,8,9,0,2,c,1.6);add(7,1.3,3,-7,5,'#ff2a3c',2.6);add(6,4,2,3,10,'#ffffff',1.6);add(8,2,0,3,-9,'#ffffff',2);
    const r=pm.fromScene(s,.03);s.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});env?.dispose();env=r;S.environment=r.texture;rim.color.set(c).lerp(new T.Color('#ffffff'),.35)}

  // the coin: a turned profile with a raised rim, and a struck face as a bump map
  const prof=[[0,.045],[.235,.045],[.245,.062],[.285,.064],[.3,.05],[.3,-.05],[.285,-.064],[.245,-.062],[.235,-.045],[0,-.045]].map(p=>new T.Vector2(p[0]||.0001,-p[1]));
  const geo=new T.LatheGeometry(prof.reverse(),small?28:40);geo.computeVertexNormals();
  {const p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++){const f=p.getY(i)<0?-1:1;u.setXY(i,.5+f*p.getX(i)/.62,.5-p.getZ(i)/.62)}}
  const bump=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,512,512);x.translate(256,256);
    x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(0,0,176,0,7);x.stroke();x.fillStyle='#fff';for(let i=0;i<44;i++){x.save();x.rotate(i*Math.PI/22);x.beginPath();x.arc(0,-190,4.5,0,7);x.fill();x.restore()}
    x.font='700 235px "Instrument Sans",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('₹',0,12);const t=new T.CanvasTexture(c);t.anisotropy=8;return t})();
  const side=new T.MeshStandardMaterial({color:new T.Color('#ffffff'),metalness:.85,roughness:.26,bumpMap:bump,bumpScale:.012,envMapIntensity:1.15,side:T.DoubleSide});
  const M=new T.InstancedMesh(geo,side,N);M.castShadow=M.receiveShadow=!small;M.frustumCulled=false;M.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(M);
  {const c=new T.Color();const tone=['#d6001c','#d6001c','#f4f4f6','#f4f4f6','#2a2a30'];for(let i=0;i<N;i++){c.set(tone[i%5]).convertSRGBToLinear().multiplyScalar(.88+Math.random()*.2);M.setColorAt(i,c)}}

  // the title: real extruded letters, white and red, so light and the pointer move across them
  const GL={"R":[778,"M 594 288 L 747 0 L 499 0 L 377 251 L 295 251 L 295 0 L 74 0 L 74 688 L 495 688 Q 569 688 622 660 Q 674 631 700 582 Q 727 534 727 477 Q 727 414 693 363 Q 659 312 594 288 M 440 531 L 295 531 L 295 404 L 440 404 Q 466 404 484 422 Q 502 441 502 468 Q 502 495 484 513 Q 466 531 440 531"],"B":[778,"M 722 519 Q 722 392 607 359 L 607 355 Q 738 325 738 183 Q 738 129 712 88 Q 685 46 639 23 Q 593 0 538 0 L 74 0 L 74 688 L 532 688 Q 584 688 628 666 Q 671 645 696 606 Q 722 567 722 519 M 295 420 L 447 420 Q 469 420 484 436 Q 498 451 498 474 L 498 484 Q 498 506 483 522 Q 468 537 447 537 L 295 537 M 295 160 L 463 160 Q 485 160 500 176 Q 514 191 514 214 L 514 224 Q 514 247 500 262 Q 485 278 463 278 L 295 278"],"I":[389,"M 84 0 L 84 688 L 305 688 L 305 0"],"G":[833,"M 770 439 L 559 439 Q 559 482 521 508 Q 483 535 429 535 Q 351 535 311 494 Q 271 452 271 376 L 271 312 Q 271 236 311 194 Q 351 153 429 153 Q 483 153 521 178 Q 559 204 559 244 L 403 244 L 403 384 L 770 384 L 770 0 L 656 0 L 634 68 Q 540 -12 388 -12 Q 217 -12 131 78 Q 45 167 45 344 Q 45 519 142 610 Q 240 700 420 700 Q 519 700 598 670 Q 677 640 724 582 Q 770 523 770 439"],"A":[778,"M 535 0 L 506 97 L 265 97 L 236 0 L 10 0 L 261 688 L 518 688 L 769 0 M 311 251 L 460 251 L 388 496 L 384 496"],"D":[778,"M 733 344 Q 733 0 372 0 L 74 0 L 74 688 L 372 688 Q 733 688 733 344 M 295 165 L 368 165 Q 507 165 507 314 L 507 374 Q 507 523 368 523 L 295 523"],"E":[722,"M 74 688 L 669 688 L 669 523 L 295 523 L 295 428 L 615 428 L 615 270 L 295 270 L 295 165 L 676 165 L 676 0 L 74 0"],"P":[722,"M 680 462 L 680 449 Q 680 385 652 333 Q 624 281 574 252 Q 524 222 460 222 L 295 222 L 295 0 L 74 0 L 74 688 L 460 688 Q 524 688 574 658 Q 624 629 652 578 Q 680 526 680 462 M 295 383 L 386 383 Q 421 383 438 401 Q 456 419 456 450 L 456 458 Q 456 490 438 508 Q 421 525 386 525 L 295 525"]," ":[333,""]};
  const title=new T.Group();S.add(title);
  const mat=(c,g,r)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),emissive:new T.Color(c).convertSRGBToLinear(),emissiveIntensity:g,metalness:.05,roughness:r,transparent:true,toneMapped:false,envMapIntensity:g>.3?.18:.7});
  const FW=mat('#f4f4f6',.5,.42),FR=mat('#f0001e',.55,.42),SW=mat('#b80018',.25,.3),SR=mat('#f2f2f4',.22,.3),mats=[FW,FR,SW,SR],lg={};
  function letter(ch){if(lg[ch])return lg[ch];const t=GL[ch][1].split(' '),p=new T.ShapePath();let i=0;const n=()=>+t[i++]/1000;
    while(i<t.length){const k=t[i++];if(k==='M')p.moveTo(n(),n());else if(k==='L')p.lineTo(n(),n());else p.quadraticCurveTo(n(),n(),n(),n())}
    return lg[ch]=new T.ExtrudeGeometry(p.toShapes(),{depth:.34,bevelEnabled:true,bevelThickness:.022,bevelSize:.014,bevelSegments:small?2:3,curveSegments:small?6:10})}
  function word(){ // [text, faces]: GRADE A is the red one
    while(title.children.length)title.remove(title.children[0]);
    const rows=wide?[[['RBI ',0],['GRADE A',1]],[['PREP',0]]]:[[['RBI',0]],[['GRADE A',1]],[['PREP',0]]],full=W*(wide?.8:.82);
    const len=r=>r.reduce((n,[s])=>n+[...s].reduce((m,c)=>m+GL[c][0]/1000+.015,0),0);
    const top=Math.max(...rows.map(len)),k0=full/top,ks=rows.map(r=>wide?k0:Math.min(full/len(r),H*.17)),gap=wide?k0*.2:H*.022,hs=ks.map(k=>k*.69),tot=hs.reduce((a,b)=>a+b,0)+gap*(rows.length-1);
    let y=tot/2;rows.forEach((r,j)=>{const k=ks[j];y-=hs[j];let x=-len(r)*k/2;r.forEach(([s,red])=>[...s].forEach(c=>{if(c!==' '){const m=new T.Mesh(letter(c),red?[FR,SR]:[FW,SW]);m.scale.setScalar(k);m.position.set(x,y,0);m.castShadow=m.receiveShadow=!small;title.add(m)}x+=(GL[c][0]/1000+.015)*k}));y-=gap});
    title.position.y=wide?H*.075:H*.085}

  const rnd=[...Array(N)].map(()=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random());return{a:Math.random(),b:Math.random()*6.283,c:Math.random(),x:Math.cos(a)*r,y:Math.sin(a)*r,s:.75+Math.random()*.55,w:.4+Math.random()*1.3}});
  let W=14,H=8.8,wide=true,B=[],C=[],stackAt=[];
  const Q=()=>new T.Quaternion(),E=new T.Euler(),qa=Q(),qb=Q(),qc=Q(),v=new T.Vector3(),va=new T.Vector3(),vb=new T.Vector3(),sc=new T.Vector3(),mx=new T.Matrix4();
  function glyph(s){ // fill the shape of a number with a grid of coins
    const c=document.createElement('canvas');c.width=900;c.height=500;const x=c.getContext('2d');x.font='400 520px "Archivo Black","Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='alphabetic';x.fillText(s,450,440);
    const d=x.getImageData(0,0,900,500).data;let st=16,p=[];const need=N*.93;
    for(let k=0;k<14;k++){p=[];let row=0;for(let y=20;y<500;y+=st*.87,row++)for(let q=(row%2)*st/2+4;q<900;q+=st)if(d[((y|0)*900+(q|0))*4+3]>120)p.push([q-450,250-y]);if(p.length>need)st*=1.06;else if(p.length<need*.86)st*=.95;else break}
    const xs=p.map(a=>Math.abs(a[0])),k=Math.min(W*.8/(2*Math.max(...xs)),H*.56/400);return{p,k,r:st*k}}
  function build(){
    const g=glyph(o.word);g.p.sort(()=>Math.random()-.5);
    B=rnd.map((r,i)=>{const p=g.p[i];return p?{x:p[0]*g.k,y:p[1]*g.k+H*.05,z:0,s:g.r*.56/.3}:{x:(r.a-.5)*W*1.2,y:H*(-.2+r.c*.75),z:-3-r.c*4,s:.8,free:1}});
    const n=o.items.length,cols=wide?n:3,rows=Math.ceil(n/cols),gx=wide?Math.min(1.5,W*.94/n):W*.94/3,cs=wide?Math.min(1.75,gx*.44/.3):Math.min(1.7,gx*.33/.3),th=.128*cs,cap=wide?Math.floor(H*.5/th):Math.floor(H*.13/th);
    C=[];stackAt=[];
    o.items.forEach((it,i)=>{const c=i%cols,r=Math.floor(i/cols),x=(c-(cols-1)/2)*gx,y=wide?-H*.27:H*.13-r*H*.235,h=Math.max(3,Math.round(3+(it.pct||0)*(cap-3)));stackAt.push({x,y,h:h*th,w:gx,r:.3*cs});
      for(let k=0;k<h&&C.length<N;k++)C.push({x:x+Math.sin(k*2.3+i)*.035,y:y+k*th,z:Math.cos(k*1.9+i)*.035,s:cs,i,flat:1})});
    for(let k=0;C.length<N;k++){const r=rnd[C.length];C.push({x:(r.a-.5)*W*1.7,y:(r.c-.5)*H*1.5,z:-7-r.w*3,s:k<(small?0:22)?.75:0,rain:1})}
    // spread the stack coins through the whole set so that they fly in from everywhere
    const ix=[...Array(N).keys()];let sd=7;for(let i=N;i-->1;){sd=(sd*16807)%2147483647;const j=sd%(i+1);[ix[i],ix[j]]=[ix[j],ix[i]]}const D=[];ix.forEach((a,i)=>D[a]=C[i]);C=D;
    word();
  }
  function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));R.setSize(w,h,false);cam.aspect=w/h;cam.position.z=14;cam.updateProjectionMatrix();H=2*14*Math.tan(T.MathUtils.degToRad(17.5));W=H*cam.aspect;wide=cam.aspect>1.05;build();place();if(still)draw(0)}
  function place(){const w=cv.clientWidth,h=cv.clientHeight,px=h/H;o.place(stackAt.map(s=>({x:w/2+s.x*px,y:h/2-s.y*px,w:s.w*px,h:s.h*px+s.r*px})))}

  let prog=0,want=0,mxp=0,myp=0,cx=0,cy=0,kick=0,turn=0,dead=false,raf=0,seen=true,hot=-1,lift=o.items.map(()=>0),on=false,t0=performance.now();
  const ease=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10);
  function draw(t){
    cx+=(mxp-cx)*.06;cy+=(myp-cy)*.06;cam.position.x=cx*.9;cam.position.y=-cy*.5;cam.lookAt(0,0,0);
    const s1=ease((prog-.12)/.3),s2=ease((prog-.58)/.3),px=cx*W/2,py=-cy*H/2;
    // ring: a tilted orbit that passes below the title in front and above it behind, so the words stay clear
    const ax=W*(wide?.47:.56),ay=H*(wide?.25:.235),az=2.4,band=(wide?.42:.3)*(1+kick*1.6);
    for(let i=0;i<N;i++){const r=rnd[i],u=6.283*(i/N+t*.021+kick*.02);
      const cu=Math.cos(u),bx=Math.sin(u)*ax*(1-cu*.1),by=-cu*ay+Math.sin(u)*H*.02+Math.sin(u*3+t*.5)*.1+(wide?H*.045:H*.085),bz=cu*az-(wide?1:3.6),th=band*(.75+.45*Math.sin(u*2.5+t*.35));
      va.set(bx+r.x*th*.85,by+r.y*th,bz+(r.a-.5)*th*1.5);E.set(r.b+t*r.w,r.b*2+t*r.w*.6,u);qa.setFromEuler(E);let sa=r.s*(wide?.92:.56);
      const j=r.a,e1=ease(s1*1.5-j*.5),e2=ease(s2*1.5-j*.5);
      if(e1>0){const b=B[i];vb.set(b.x,b.y,b.z);if(b.free){vb.y+=Math.sin(t*.4+r.b)*.3;qb.copy(qa)}else{const wv=Math.sin(b.x*.9-t*1.7+b.y*.5);vb.z+=wv*.12;E.set(1.5708+wv*.3,0,0);E.y=0;qb.setFromEuler(E)}
        const m=Math.sin(e1*3.1416);va.lerp(vb,e1);va.x+=Math.cos(r.b)*m*1.5;va.y+=Math.sin(r.b)*m*1.2;va.z+=m*2.2*r.c;qa.slerp(qb,e1);sa+=(b.s-sa)*e1}
      if(e2>0){const c=C[i];vb.set(c.x,c.y,c.z);if(c.flat){const l=lift[c.i];vb.y+=l*.28;E.set(.2,r.b+l*1.2,0);qb.setFromEuler(E)}else{vb.y=((c.y-t*.35*r.w)%(H*1.5)+H*1.5)%(H*1.5)-H*.75;E.set(r.b+t*r.w,t*r.w*.5,r.b);qb.setFromEuler(E)}
        const m=Math.sin(e2*3.1416);va.lerp(vb,e2);va.y+=m*(2.4+r.c*2.5);va.z+=m*1.5;qa.slerp(qb,e2);sa+=(c.s-sa)*e2}
      // the pointer parts the coins
      if(on&&s2<.6){const dx=va.x-px,dy=va.y-py,d2=dx*dx+dy*dy;if(d2<2.6){const f=(1-d2/2.6)*(1-s2)*.75,d=Math.sqrt(d2)+.05;va.x+=dx/d*f;va.y+=dy/d*f;va.z+=f*.9}}
      sc.setScalar(sa);mx.compose(va,qa,sc);M.setMatrixAt(i,mx)}
    M.instanceMatrix.needsUpdate=true;
    const op=1-ease(s1*1.8);mats.forEach(m=>{m.opacity=op});title.visible=op>.02;title.rotation.y=turn+cx*.3+(still?-.16:Math.sin(t*.55)*.13-.1);title.rotation.x=cy*.16+(still?.1:.08+Math.sin(t*.4)*.04);title.position.z=-s1*5;
    R.render(S,cam)}
  let ft=0,fc=0,fl=0,low=0;
  function frame(n){if(dead)return;raf=requestAnimationFrame(frame);if(!seen){fl=0;return}
    // on a slow machine, trade sharpness and shadows for smooth motion
    if(fl&&low<2){ft+=n-fl;if(++fc===45){if(ft/45>27){low++;R.setPixelRatio(low>1?.8:1);R.setSize(cv.clientWidth,cv.clientHeight,false);key.castShadow=false}ft=fc=0}}fl=n;
    prog+=(want-prog)*.11;kick*=.955;lift=lift.map((l,i)=>l+((i===hot?1:0)-l)*.15);
    turn*=.93;
    draw((n-t0)/1000)}
  const scroll=()=>{want=o.progress();o.onProgress(want);if(still){prog=want;draw(0)}};
  const move=e=>{const r=cv.getBoundingClientRect();mxp=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));myp=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));on=e.pointerType!=='touch'||e.type==='pointermove'};
  const out=()=>{on=false;mxp=myp=0};
  addEventListener('scroll',scroll,{passive:true});addEventListener('pointermove',move,{passive:true});document.documentElement.addEventListener('pointerleave',out);
  const ro=new ResizeObserver(size);ro.observe(cv);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(cv);
  studio('#ff1230');size();prog=want=o.progress();o.onProgress(want);if(still)draw(0);else raf=requestAnimationFrame(frame);
  return{jump(){prog=want=o.progress();draw((performance.now()-t0)/1000)},pick(){if(!still){turn=.9;kick=1}},hot(i){hot=i},
    stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);removeEventListener('scroll',scroll);removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',out);ro.disconnect();io.disconnect();geo.dispose();side.dispose();bump.dispose();Object.values(lg).forEach(g=>g.dispose());mats.forEach(m=>m.dispose());env?.dispose();pm.dispose();R.dispose();R.forceContextLoss()}};
}
