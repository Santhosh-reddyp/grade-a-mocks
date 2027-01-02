"use strict";
/* Chapter-wise past questions. Uses bl, opts, esc, store, paper and show from app.js. */
(()=>{
const SUBJ=['QA','RE','EN','GA'],FSUB=['QA','RE','EN','GA'],YRS=[2017,2018,2019,2021,2022,2023,2024,2025,2026],HELD=[2024,2025,2026];
let CH=null,sub=store.get('lsub','QA');
const prac=()=>store.get('prac',{}),held=()=>!store.get('hide3',false);
const yrs=()=>held()?YRS:YRS.filter(y=>!HELD.includes(y));
const left=(c,y)=>c.items[y]||[];
const heldBox=()=>`<label class="c hold"><input type="checkbox" id="held" ${held()?'':'checked'}><span>Hide the 2024, 2025 and 2026 questions, to keep those three papers fresh for your mocks.</span></label>`;
const fail=()=>{show('learn','<p>The chapters did not load. Check your connection.</p><button id="bk">Back to papers</button>');$('bk').onclick=home};

async function index(){
  show('learn','<p>Loading chapters…</p>');
  try{CH||=await getCh()}catch{return fail()}
  draw()}
function draw(){
  const p=prac(),list=CH.filter(c=>c.s===sub).sort((a,b)=>b.n-a.n),max=Math.max(...list.flatMap(c=>YRS.map(y=>(c.items[y]||[]).length)));
  show('learn',`<div class="lr"><button id="bk">Back to papers</button><h1>Chapters</h1>
  <p>All 1,800 questions from the nine papers, sorted by chapter. Open a chapter to get every question in it. ${sub==='GA'?'In General Awareness, “news” means the answer belonged to that year and may be old now.':''} Answers stay hidden until you ask for them. The most asked chapter is on top.</p>
  <div class="seg" role="group" aria-label="Subject">${SUBJ.map(s=>`<button data-s="${s}" aria-pressed="${s===sub}">${SHORT[s]}</button>`).join('')}</div>${heldBox()}
  <div class="scroll"><table class="ct"><thead><tr><th>Chapter</th>${YRS.map(y=>`<th class="n y">${y}</th>`).join('')}<th class="n">Total</th><th>Practised</th></tr></thead><tbody>${list.map(c=>{
    let n=0,d=0,r=0;for(const y of yrs())for(const i of left(c,y)){n++;const a=p[y+'-'+i];if(a!=null&&a[0]!=null){d++;if(a[1])r++}}
    return`<tr><td><button class="lk" data-c="${c.id}">${esc(c.t)}</button><span class="ex">${c.s==='GA'?`${fixN(c)} fixed facts, ${c.n-fixN(c)} news`:full(c)===c.n?`All ${c.n} explained`:`${full(c)} of ${c.n} explained so far`}</span></td>${YRS.map(y=>{const k=(c.items[y]||[]).length;return`<td class="n y" style="background:rgba(12,84,67,${k?(.06+.34*k/max).toFixed(2):0})">${k||''}</td>`}).join('')}<td class="n"><b>${c.n}</b></td><td>${d?`${d} of ${n}, ${r} right`:n?`0 of ${n}`:'Hidden years only'}</td></tr>`}).join('')}</tbody></table></div></div>`);
  $('bk').onclick=home;
  main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sub=b.dataset.s;store.set('lsub',sub);draw();main.querySelector(`[data-s="${sub}"]`).focus()});
  $('held').onchange=e=>{store.set('hide3',e.target.checked);const y=scrollY;draw();scrollTo(0,y);$('held').focus()};
  main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>chapter(CH.find(c=>c.id===b.dataset.c)));
}
// working for one question; a set also has shared first steps
const li=a=>`<ol>${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const work1=s=>!s?'':`<div class="wk w1"><h3>Working</h3>${s.length>1?`<details open><summary>First steps for the whole set</summary>${li(s[0])}</details>`:''}${li(s[s.length-1])}</div>`;
const full=c=>c.solved.reduce((n,s)=>n+s.q.length,0)+Object.keys(c.sol).length;
// General Awareness: a short explanation and pages to check it on
let GS=null;
const getGs=()=>Promise.resolve(JSON.parse(PACK.data['gsrc.json']));
const why=k=>{const g=GS?.[k];if(!g)return'';const a=(l,t)=>l.length?`<p class="srcs"><b>${t}</b> ${l.map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join('<span>, </span>')}</p>`:'';
  return`<div class="wk w1"><h3>Explanation</h3><p>${esc(g[0])}</p>${a(g[1].filter(x=>x[2]===1||x[2]===2),'Source to check:')}${a(g[1].filter(x=>!x[2]),'Official site:')}${a(g[1].filter(x=>x[2]===3),'No exact page found yet.')}${g[1].length?'':'<p class="mut">I did not find a page I could trust for this one.</p>'}</div>`};
// General Awareness: fixed facts stay true, news belongs to the year of the paper
const isNews=(y,i)=>{const k=y+'-'+i,c=CH.find(c=>k in c.qt);return !!c.ty[c.qt[k]][2]};
const fixN=c=>c.ty.filter(t=>!t[2]).reduce((n,t)=>n+Object.values(t[1]).reduce((a,b)=>a+b,0),0);
const fixO=()=>store.get('gfix',false);
/* One question on the screen at a time: letters, Previous and Next, and a number grid. Used by Chapters, Fast solutions and saved questions. */
const FA={}; // Fast solutions answers, kept until the page is closed
const saved=()=>store.get('rvq',{});
const plain=x=>x.map(b=>typeof b==='string'?b.replace(/<[^>]+>/g,''):'#'.repeat(400)).join('');
const chSel=c=>`<label class="qsel">Chapter <select id="qch">${SUBJ.map(s=>`<optgroup label="${SHORT[s]}">${CH.filter(x=>x.s===s).sort((a,b)=>b.n-a.n).map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${esc(x.t)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
function quiz(o){ // o: items [{c,y,i,n}], P papers, at, fast, pick(c) for the chapter box, moved(k), extra html
  const host=$('qz'),T=o.items,picks={},open=new Set();let n=Math.min(Math.max(o.at||0,0),T.length-1);
  // long chapters get a smaller heading, and everything stays inside the window: only the text boxes scroll
  const len=t=>{const q=o.P[t.y].q[t.i];return plain(q.q)+q.a.map(plain).join('')+(q.g>=0?plain(o.P[t.y].groups[q.g]):'')},tight=T.filter(t=>len(t).length>420).length>T.length*.15;host.closest('.one').classList.toggle('tight',tight);
  const room=()=>{const top=host.getBoundingClientRect().top+scrollY;host.style.setProperty('--room',Math.max(360,innerHeight-top-16)+'px')};
  const rs=()=>host.isConnected?room():removeEventListener('resize',rs);addEventListener('resize',rs);
  const key=t=>t.y+'-'+t.i,all=()=>o.fast?FA:prac(),put=(k,v)=>{const p=all();if(v)p[k]=v;else delete p[k];if(!o.fast)store.set('prac',p)};
  const sets=c=>c._st||=Object.fromEntries(c.solved.flatMap(s=>s.q.map(x=>[x.join('-'),s])));
  const setW=(c,k)=>{const s=sets(c)[k];if(!s)return'';const l=li(s.st);return s.q.length===1?`<h3>Working</h3>${l}`:`<details><summary>Working for the whole set (gives the answers to its ${s.q.length} questions)</summary>${l}</details>`};
  const inner=h=>h.replace(/^<div[^>]*>|<\/div>$/g,'');
  const solve=t=>{const{c,y,i}=t,k=key(t),q=o.P[y].q[i],w=c.warn[k],f=o.fast&&FX.find(f=>f.id===c.id).ty[t.n],m=f&&more(f);
    const main=c.s==='GA'?inner(why(k)):o.fast?`<h3>Slow way (skip this)</h3><p>${esc(f.n)}</p><h3>Fast way, step by step</h3>${li(f.st.map(esc))}<h3>Remember for this type</h3><p>${esc(f.r)}</p>`:inner(work1(c.sol[k]))+setW(c,k);
    return(main||'<p>No working is written for this one yet. The answer is from the paper’s key.</p>')+(isNews(y,i)?`<p class="mut">This was news or a limit in ${y}. Check the latest one before you learn it.</p>`:'')+(w?`<p class="mut">${w}</p>`:q.n?`<p class="mut">${esc(q.n)}</p>`:'')+(m?`<p class="mut">More of this type in the papers: ${m}</p>`:'')};
  const more=f=>{const g={};f.o.forEach(([y,o])=>(g[y]||=[]).push(o));return Object.keys(g).map(y=>`${y}: Q${g[y].join(', Q')}`).join('. ')};
  const wait=t=>o.fast&&HELD.includes(t.y)&&!held()&&!open.has(t.n);
  function draw(foc){
    const t=T[n],{c,y,i}=t,k=key(t),q=o.P[y].q[i],d=all()[k],ty=c.ty[c.qt[k]],shut=wait(t),g=q.g>=0?o.P[y].groups[q.g]:null,long=g&&!shut&&plain(g).length>330,pk=d?d[0]:picks[k]??null;
    const dir=g&&!shut?`<div class="qd" ${long?'tabindex="0" role="region" aria-label="Directions"':''}>${bl(g)}</div>`:'';
    const f=ty[1],tot=Object.values(f).reduce((a,b)=>a+b,0),fx=o.fast&&FX.find(f=>f.id===c.id).ty[t.n];
    const sv=d&&!shut?`<div class="wk w1" id="qw" tabindex="-1">${solve(t)}</div>`:'';
    $('ql').className=long||sv?'two':'';
    $('ql').innerHTML=`<div class="mid">${long?dir:''}<div class="qm" ${tight?'tabindex="0" role="region" aria-label="Question"':''}><h2 class="qn" tabindex="-1">${o.fast?`Type ${n+1}: ${esc(ty[0])}`:`Question ${n+1}, ${y} paper, Q${q.o}`}</h2>${o.fast?`<p class="qt2">${stars(tot)} ${times(tot)}. This one: ${y} paper, Q${q.o}</p>${fx.s?`<p class="qt2"><b>How to spot it:</b> ${esc(fx.s)}</p>`:''}`:o.mixed?`<p class="qt2">${esc(c.t)}</p>`:''}
    ${shut?`<p>This type came only in the papers you chose to hide. The example is from the ${y} paper, planned for ${WAIT[y]}.</p><button id="qo">Show it anyway</button>`:`${long?'':dir}<div class="qx">${bl(q.q)}<div class="ol">${q.a.map((a,j)=>`<div class="oo${d&&j===q.k?' ok':d&&j===pk?' no':''}" data-o="${j}"><b>(${L[j]})</b><div>${bl(a)}</div></div>`).join('')}</div></div>`}${long?sv:''}</div>${long?'':sv}</div>
    <div class="qa"><div class="let" role="group" aria-label="Your answer">${shut?'':q.a.map((a,j)=>`<button data-j="${j}" aria-pressed="${pk===j}" class="${d&&j===q.k?'ok':d&&j===pk?'no':''}" ${d?'disabled':''}>(${L[j]})</button>`).join('')}</div><div class="pn"><button id="qp" ${n?'':'disabled'}>Previous</button><button class="p" id="qnx" ${n<T.length-1?'':'disabled'}>Next</button></div></div>
    <p id="sc" role="status">${shut?'':d?`<b>${d[0]==null?`The answer is (${L[q.k]}).`:d[1]?'Right.':`Wrong. The answer is (${L[q.k]}).`}</b>`:pk==null?'Choose an answer.':`You chose (${L[pk]}). Press Show solution to check.`}</p>
    <div class="qc">${chSel(c)}<button id="qr">${saved()[k]?'Remove from Revision':'Add to Revision'}</button>${shut?'':`<button id="qs">${d?'Try again':'Show solution'}</button>`}</div>`;
    grid();room();o.moved?.(k);
    $('qp').onclick=()=>go(n-1,'qp');$('qnx').onclick=()=>go(n+1,'qnx');
    $('qch').onchange=e=>o.pick(CH.find(x=>x.id===e.target.value));
    $('qr').onclick=()=>{const s=saved();if(s[k])delete s[k];else s[k]=c.id;store.set('rvq',s);draw('qr');$('sc').textContent=s[k]?'Added. It is in the Revision page, under “Questions you added”.':'Removed from Revision.'};
    if($('qo'))$('qo').onclick=()=>{open.add(t.n);draw()};
    const sel=j=>{if(d)return;picks[k]=picks[k]===j?null:j;draw();$('ql').querySelector(`[data-j="${j}"]`).focus({preventScroll:true})};
    $('ql').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>sel(+b.dataset.j));$('ql').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(!getSelection().toString())sel(+b.dataset.o)});
    if($('qs'))$('qs').onclick=()=>{if(d){put(k);picks[k]=null;draw('qs')}else{put(k,[pk,pk===q.k?1:0]);draw();const w=$('qw'),m=w.closest('.qm');w.focus({preventScroll:true});if(innerWidth<=800)w.scrollIntoView({block:'nearest'});else if(m)m.scrollTop=w.offsetTop-m.offsetTop-8}};
    if(foc){const b=$(foc);(b&&!b.disabled?b:$('ql').querySelector('.qn')).focus({preventScroll:true})}
  }
  function grid(){const p=all(),ks=T.map(key),dn=ks.filter(k=>p[k]),r=dn.filter(k=>p[k][1]);
    const old=$('qg').querySelector('.gr')?.scrollTop||0;
    $('qg').innerHTML=`<div class="gr">${T.map((t,j)=>{const v=p[ks[j]],s=!v?'':v[0]==null?'sh':v[1]?'ok':'no';return`<button data-n="${j}" class="${s}${j===n?' cur':''}" ${j===n?'aria-current="true"':''} aria-label="${o.fast?'Type':'Question'} ${j+1}${s==='ok'?', right':s==='no'?', wrong':s?', solution seen':''}">${j+1}</button>`}).join('')}</div><p>${dn.length?`${dn.length} of ${T.length} done, ${r.length} right`:`${T.length} ${o.fast?(T.length===1?'type':'types'):(T.length===1?'question':'questions')}`}</p>`;
    $('qg').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>go(+b.dataset.n));
    const G=$('qg').querySelector('.gr'),C=G.querySelector('.cur');G.scrollTop=old;if(C.offsetTop<G.scrollTop||C.offsetTop+C.offsetHeight>G.scrollTop+G.clientHeight)G.scrollTop=C.offsetTop-G.clientHeight/2}
  function go(j,foc){n=j;draw(foc||'');if(!foc)$('ql').querySelector('.qn').focus({preventScroll:true});if(host.getBoundingClientRect().top<0)host.scrollIntoView()}
  draw();
}
const QZ='<div id="qz" class="qz"><div id="ql"></div><aside id="qg" aria-label="Questions"></aside></div>';
const pos=()=>store.get('qpos',{});
async function chapter(c,back,yr=0){
  sub=c.s;store.set('lsub',sub);
  show('learn','<p>Loading the chapter…</p>');
  const P={};try{if(c.s==='GA')GS||=await getGs();await Promise.all(yrs().filter(y=>c.items[y]).map(async y=>P[y]=await paper(y)))}catch{return fail()}
  const ga=c.s==='GA',hf=ga&&yrs().some(y=>left(c,y).some(i=>!isNews(y,i))),lf=y=>left(c,y).filter(i=>!hf||!fixO()||!isNews(y,i)),ys=yrs().filter(y=>lf(y).length).reverse(),all=ys.reduce((n,y)=>n+lf(y).length,0);
  if(!ys.includes(yr))yr=0;
  const items=(yr?[yr]:ys).flatMap(y=>lf(y).map(i=>({c,y,i}))),order=CH.filter(x=>x.s===c.s).sort((a,b)=>b.n-a.n),nx=order[order.indexOf(c)+1];
  show('learn',`<div class="lr one"><button id="bk">${back?'Back':'Back to chapters'}</button><h1>${esc(c.t)}</h1><p class="sub"><span id="pq">${all===c.n?`${c.n} questions`:`${all} of ${c.n} questions`}</span> from the nine papers. <b>Quick way:</b> ${c.fast[0]}</p>
  ${ys.length?QZ:'<p>All the questions of this chapter are in the hidden papers. Untick the box below to see them.</p>'}
  <details class="trp" id="tip"><summary>Paper, tips and settings</summary>
  ${ys.length?`<p><label class="qsel">Paper <select id="qy"><option value="0">All years (${all})</option>${ys.map(y=>`<option value="${y}" ${y===yr?'selected':''}>${y} (${lf(y).length})</option>`).join('')}</select></label> <button id="rs">Clear my answers here</button></p>`:''}
  <p>${c.how}</p><h3>${ga?'What to learn':'Fastest way'}</h3><ol>${c.fast.map(x=>`<li>${x}</li>`).join('')}</ol>
  <details><summary>${ga?'Be careful with these':'Traps in the papers (gives away some answers)'}</summary><ul>${c.traps.map(x=>`<li>${x}</li>`).join('')}</ul></details>
  ${hf?`<label class="c hold"><input type="checkbox" id="gfx" ${fixO()?'checked':''}><span>Show only fixed facts. This hides the old news questions.</span></label>`:ga?'<p>These questions were all news of their year. Use them to see what RBI asks, then read the latest news on the same things.</p>':''}${heldBox()}</details>
  ${nx?`<p class="seg"><button id="nx2">Next chapter: ${esc(nx.t)}</button></p>`:''}</div>`);
  const again=async id=>{await chapter(c,back,yr);$('tip').open=true;$(id)?.focus()};
  $('bk').onclick=back||draw;if($('nx2'))$('nx2').onclick=()=>chapter(nx,back);
  $('held').onchange=e=>{store.set('hide3',e.target.checked);again('held')};
  if($('gfx'))$('gfx').onchange=e=>{store.set('gfix',e.target.checked);again('gfx')};
  if(!ys.length)return;
  $('qy').onchange=e=>{chapter(c,back,+e.target.value)};
  $('rs').onclick=()=>{const p=prac();for(const t of items)delete p[t.y+'-'+t.i];store.set('prac',p);again('rs')};
  quiz({items,P,at:items.findIndex(t=>t.y+'-'+t.i===pos()[c.id]),pick:x=>chapter(x,back),moved:k=>{const p=pos();p[c.id]=k;store.set('qpos',p)}});
}
/* questions saved with Add to Revision, from any chapter */
async function savedQ(back){
  show('rev','<p>Loading…</p>');const P={},m=saved(),ks=Object.keys(m);
  if(!ks.length)return back();
  const items=ks.map(k=>{const[y,i]=k.split('-').map(Number);return{c:CH.find(c=>c.id===m[k]),y,i}}).filter(t=>t.c);
  try{if(items.some(t=>t.c.s==='GA'))GS||=await getGs();await Promise.all([...new Set(items.map(t=>t.y))].map(async y=>P[y]=await paper(y)))}catch{return fail()}
  show('rev',`<div class="lr one"><button id="bk">Back to timetable</button><h1>Questions you added</h1><p class="sub">${items.length} ${items.length===1?'question':'questions'} from your Add to Revision button. Press “Remove from Revision” when you know one well.</p>${QZ}</div>`);
  $('bk').onclick=back;quiz({items,P,mixed:1,pick:x=>chapter(x,()=>savedQ(back))});
}
/* Fast solutions: one past question for each type, with a time-saving solution. */
let FX=null,fsub=store.get('fsub','QA');
const WAIT={2026:'2 January',2025:'7 January',2024:'12 January'};
async function fast(){
  show('fast','<p>Loading…</p>');
  try{CH||=await getCh();FX||=await getFx()}catch{return fail()}
  fdraw()}
function fdraw(){
  const list=CH.filter(c=>c.s===fsub).sort((a,b)=>b.n-a.n);
  show('fast',`<div class="lr"><button id="bk">Back to papers</button><h1>Fast solutions</h1>
  <p>One real question for every type asked in the nine papers. Try it first. Then open the fast solution: how to spot the type, the slow way to avoid, and the quick way step by step. General Awareness has no shortcut, so there you get an explanation and a source.</p>
  <div class="seg" role="group" aria-label="Subject">${FSUB.map(s=>`<button data-s="${s}" aria-pressed="${s===fsub}">${SHORT[s]}</button>`).join('')}</div>
  <div class="scroll"><table class="ct"><thead><tr><th>Chapter</th><th class="n">Types</th><th class="n">Questions</th></tr></thead><tbody>${list.map(c=>`<tr><td><button class="lk" data-c="${c.id}">${esc(c.t)}</button><span class="tl">${c.ty.map(t=>esc(t[0])).join('; ')}</span></td><td class="n"><b>${c.ty.length}</b></td><td class="n">${c.n}</td></tr>`).join('')}</tbody></table></div></div>`);
  $('bk').onclick=home;
  main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{fsub=b.dataset.s;store.set('fsub',fsub);fdraw();main.querySelector(`[data-s="${fsub}"]`).focus()});
  main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>fchap(CH.find(c=>c.id===b.dataset.c)))}
async function fchap(c,at,back){
  fsub=c.s;store.set('fsub',fsub);
  show('fast','<p>Loading the chapter…</p>');
  const F=FX.find(f=>f.id===c.id).ty,P={};
  try{if(c.s==='GA')GS||=await getGs();await Promise.all([...new Set(F.map(f=>f.q[0]))].map(async y=>P[y]=await paper(y)))}catch{return fail()}
  const order=CH.filter(x=>x.s===c.s).sort((a,b)=>b.n-a.n),nx=order[order.indexOf(c)+1];
  show('fast',`<div class="lr one"><button id="bk">${back?'Back':'Back to all chapters'}</button><h1>${esc(c.t)}</h1><p class="sub">${c.ty.length} ${c.ty.length===1?'type':'types'}, one question each. Choose an answer, then press Show solution${c.s==='GA'?' for the explanation and source':' for the fast way'}.</p>${QZ}${nx?`<p class="seg"><button id="nx2">Next chapter: ${esc(nx.t)}</button></p>`:''}</div>`);
  $('bk').onclick=back||fdraw;if($('nx2'))$('nx2').onclick=()=>fchap(nx,0,back);
  quiz({items:F.map((f,n)=>({c,y:f.q[0],i:f.q[1],n})),P,fast:1,at:at||0,pick:x=>fchap(x,0,back)});
}
const getCh=()=>Promise.resolve(JSON.parse(PACK.data['chapters.json'])),getFx=()=>Promise.resolve(JSON.parse(PACK.data['fast.json']));
/* Revision: a timetable from 1 January to the day before the exam, with quick cards and a daily popup. */
let PL=null;
const getPl=()=>Promise.resolve(JSON.parse(PACK.data['plan.json']));
const loadR=async()=>{CH||=await getCh();FX||=await getFx();PL||=await getPl()};
const dte=d=>new Date(2027,0,d),mid=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const dno=()=>Math.round((mid()-dte(1))/864e5)+1; // 1 = 1 January, 18 = exam day
const wd=d=>dte(d).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
const rv=()=>store.get('rev',{});
const info=([id,i])=>{const c=CH.find(c=>c.id===id);return{k:id+'|'+c.ty[i][0],c,i,n:c.ty[i][0],f:FX.find(f=>f.id===id).ty[i],q:Object.values(c.ty[i][1]).reduce((a,b)=>a+b,0)}};
const doneIn=(p,r)=>p.t.filter(x=>r[info(x).k]).length;
const early=d=>PL.filter(p=>p.d<d).flatMap(p=>p.t).map(info).filter(x=>!rv()[x.k]);
const again=d=>PL.flatMap(p=>p.t).map(info).filter(x=>{const a=rv()[x.k];return a&&a[1]&&a[0]<d});
const chaps=t=>[...new Set(t.map(x=>info(x).c.t))];
const bySub=l=>SUBJ.map(s=>[s,l.filter(x=>x.c.s===s)]).filter(x=>x[1].length);
const gch=p=>CH.find(c=>c.id===p.g);
const mockLine=p=>p.m?`${p.m} mock paper`:'';
async function revise(){show('rev','<p>Loading…</p>');try{await loadR()}catch{return fail()}rlist()}
function rlist(){
  const r=rv(),t=dno(),all=PL.flatMap(p=>p.t),dn=all.filter(x=>r[info(x).k]).length;
  show('rev',`<div class="lr"><button id="bk">Back to papers</button><h1>Revision</h1>
  <p>${t<18?`${18-t} ${18-t===1?'day':'days'} to the exam on 18 January. `:''}Every type comes once by 15 January. The last two days are for the ones you found hard and the lists.</p>
  <p><b>${dn} of ${all.length} types revised.</b></p>${t>=1&&t<=17?`<p><button class="p" id="td">Start today: ${wd(t)}</button></p>`:t<1?`<p>It starts on ${wd(1)}.</p>`:''}
  ${Object.keys(saved()).length?`<p><button id="svq">Questions you added (${Object.keys(saved()).length})</button></p>`:''}
  <h2>Timetable</h2><div class="scroll"><table class="ct rt"><thead><tr><th>Day</th><th>What to revise</th><th class="n">Done</th></tr></thead><tbody>${PL.map(p=>`<tr${p.d===t?' class="now"':''}><td><button class="lk" data-d="${p.d}">${dte(p.d).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</button><span class="ex">${dte(p.d).toLocaleDateString('en-IN',{weekday:'long'})}${p.d===t?', today':''}</span></td><td>${p.m?`<b>${mockLine(p)}</b>, then light revision. `:''}${p.d===16?'Everything you marked “Revise again”, and the most asked types':p.d===17?'All the lists to remember. Nothing new.':chaps(p.t).map(esc).join(', ')}${p.g?`<span class="ex">General Awareness: ${esc(gch(p).t)}${rv()['GA|'+p.g]?' (done)':''}</span>`:''}</td><td class="n">${p.t.length?`${doneIn(p,r)} of ${p.t.length}`:''}</td></tr>`).join('')}<tr><td><b>${dte(18).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</b></td><td><b>Exam day</b></td><td></td></tr></tbody></table></div></div>`);
  if($('svq'))$('svq').onclick=()=>savedQ(rlist);$('bk').onclick=home;if($('td'))$('td').onclick=()=>rday(t);
  main.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>rday(+b.dataset.d))}
function rday(d){
  const p=PL[d-1],t=dno(),now=d===t;
  const top=d===16?PL.flatMap(p=>p.t).map(info).sort((a,b)=>b.q-a.q).slice(0,15):[];
  const secs=[];
  if(p.t.length)bySub(p.t.map(info)).forEach(([s,l])=>secs.push([SHORT[s],l]));
  if(now||d===16){const a=again(d),e=early(d);if(a.length)secs.push(['Marked “Revise again”',a]);if(e.length)secs.push(['Left from earlier days',e])}
  if(top.length)secs.push(['The most asked types',top]);
  const facts=d===17?PL.flatMap(x=>x.d===2||x.d===7||x.d>15?[]:x.f):p.f,fx=SUBJ.map(s=>[s,facts.filter(f=>f[0]===s)]).filter(x=>x[1].length);
  const wait=x=>{const y=x.f.q[0],w=PLAN[y];return w&&mid()<new Date(...w)};
  const mark=x=>{const a=rv()[x.k];return a?`<span class="mk">${a[1]?'Revise again':'Done'}</span>`:''};
  let id=0;const M=[];
  const card=x=>{const n=id++;M.push(x);return`<article class="rc" id="rc${n}"><h3>${esc(x.n)}</h3><p class="mut">${esc(x.c.t)}, asked ${x.q} ${x.q===1?'time':'times'} ${mark(x)}</p><p><b>You see:</b> ${esc(x.f.s)}</p><p class="mut">Say the first step in your head. Then check.</p><button data-n="${n}" class="p rs">Check</button></article>`};
  const lists=`<h2>Remember ${d===17?'all of these':now?'today':'on this day'}</h2>${fx.map(([s,l])=>`<h3>${SHORT[s]}</h3><ul>${l.map(f=>`<li>${esc(f[1])}</li>`).join('')}</ul>`).join('')}`;
  const gb=p.g?`<h2>General Awareness</h2><article class="rc" id="gad"><h3>${esc(gch(p).t)}</h3><p>Read “What to learn”, then try the past questions. After that, read today’s current affairs for 20 minutes.</p><p class="seg"><button class="p" id="go1">Open this chapter</button><button id="gd">${rv()['GA|'+p.g]?'Done':'Mark as done'}</button></p></article>`:'';
  show('rev',`<div class="lr"><button id="bk">Back to timetable</button><h1>${wd(d)}</h1>
  <p>${p.m?`Take the ${p.m} mock first. Then do these few cards. `:''}${d===17?'Only read today.':'Revision only. Give each card a minute or two.'}</p>${p.d===17?lists:lists+secs.map(([h,l])=>`<h2>${h} <small>(${l.length})</small></h2><div class="rg">${l.map(card).join('')}</div>`).join('')+gb}
  <p class="seg">${d<17?`<button id="nd">See ${wd(d+1)}</button>`:''}</p></div>`);
  if(p.g){$('go1').onclick=()=>chapter(gch(p),()=>{rday(d);$('gad').scrollIntoView()});$('gd').onclick=()=>{const r=rv();if(r['GA|'+p.g])delete r['GA|'+p.g];else r['GA|'+p.g]=[dno(),0];store.set('rev',r);$('gd').textContent=r['GA|'+p.g]?'Done':'Mark as done'}}
  $('bk').onclick=rlist;if($('nd'))$('nd').onclick=()=>rday(d+1);
  main.querySelectorAll('.rg').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n,x=M[n],el=$('rc'+n);
    if(b.classList.contains('rs')){const w=wait(x);b.previousElementSibling.remove();b.outerHTML=`<div class="wk"><h4 tabindex="-1">Remember</h4><p>${esc(x.f.r)}</p>${w?'<p class="mut">The example is from a paper you have not taken yet, so its steps open after that mock.</p>':`<details><summary>Fast steps on the ${x.f.q[0]} question</summary>${li(x.f.st.map(esc))}</details>`}</div><p class="seg"><button class="p ok1" data-n="${n}">Got it</button><button class="ag" data-n="${n}">Revise again</button>${w?'':`<button class="op1" data-n="${n}">Open the question</button>`}</p>`;el.querySelector('h4').focus({preventScroll:true})}
    else if(b.classList.contains('op1'))fchap(x.c,x.i,()=>{rday(d);$('rc'+n)?.scrollIntoView()});
    else{const r=rv();r[x.k]=[dno(),b.classList.contains('ag')?1:0];store.set('rev',r);el.querySelector('.seg').remove();el.querySelector('.mk')?.remove();el.querySelector('.mut').insertAdjacentHTML('beforeend',mark(x));el.classList.add('fin');el.querySelector('h3').tabIndex=-1;el.querySelector('h3').focus({preventScroll:true})}})}
/* popup: once a day on the home page, until that day's cards are finished */
async function revPop(){
  const t=dno();if(t<1||t>18||store.get('revpop',0)===t||store.get('live',null))return;
  try{await loadR()}catch{return}
  if(main.dataset.v!=='home'||!exam.hidden||$('rdlg').open||$('dlg').open)return;
  const d=$('rdlg'),p=PL[t-1],r=rv();
  if(p&&p.t.length&&doneIn(p,r)===p.t.length&&!again(t).length)return;
  const a=p?again(t).length:0,e=p?early(t).length:0;
  d.innerHTML=t===18?`<h2 tabindex="-1">Exam day</h2><p>All the best. Read the question’s last line twice, and leave any question that takes too long.</p><div class="seg"><button class="p" id="rl">Close</button></div>`
  :`<p class="mut">${wd(t)}. ${18-t} ${18-t===1?'day':'days'} to the exam.</p><h2 tabindex="-1">Today’s revision</h2>${p.m?`<p><b>Take the ${p.m} mock today.</b> Then do ${p.t.length} quick cards.</p>`:''}
  ${t===16?'<p>Go through everything you marked “Revise again”, and the most asked types.</p>':t===17?'<p>Only read the lists to remember. Nothing new today.</p>':`<ul>${chaps(p.t).map(c=>`<li><b>${esc(c)}:</b> ${p.t.map(info).filter(x=>x.c.t===c).map(x=>esc(x.n)).join('; ')}</li>`).join('')}${p.g?`<li><b>General Awareness:</b> ${esc(gch(p).t)}</li>`:''}</ul>`}
  ${a||e?`<p>${[a?`${a} marked “Revise again”`:'',e?`${e} left from earlier days`:''].filter(Boolean).join(' and ')} also ${a+e===1?'waits':'wait'} for you.</p>`:''}
  <h3>Remember today</h3><ul>${SUBJ.map(s=>p.f.find(f=>f[0]===s)).filter(Boolean).map(f=>`<li>${esc(f[1])}</li>`).join('')}</ul>
  <div class="seg"><button class="p" id="rg1">Start revision</button><button id="rl">Later</button></div>`;
  const shut=()=>{store.set('revpop',t);if(d.open)d.close()};
  d.onclose=()=>store.set('revpop',t);$('rl').onclick=shut;if($('rg1'))$('rg1').onclick=()=>{shut();show('rev','');rday(t)};
  d.showModal();d.querySelector('h2').focus()}
/* Syllabus: RBI's own pattern, then topics from the nine papers, each with a tick and a link to its chapter */
let SY=null;
const getSy=()=>Promise.resolve(JSON.parse(PACK.data['syl.json']));
const PAT={RE:[50,45],QA:[50,45],EN:[20,15],GA:[50,30]};
async function syllabus(){show('syl','<p>Loading…</p>');try{CH||=await getCh();SY||=await getSy()}catch{return fail()}
  const done=()=>store.get('sylx',{}),S=['RE','QA','EN','GA'],all=S.flatMap(s=>SY[s].map(x=>x[0])),cnt=()=>{const d=done();return all.filter(i=>d[i]).length};
  const X=[['de','Essay','Two short essays of 10 marks each. Topics: economy, banking and RBI, digital payments and AI, climate, jobs, social issues'],['pr','Precis','One precis of 10 marks. Keep the main idea, drop the examples, use your own words']];
  const CUT=[[2026,"https://www.rbi.org.in/Scripts/Result_Officers_Grade_B_General_DR_PY_2026.aspx",[108.75,39,29.25,14.5,14.5],[86,30.25,22.75,11.25,11.25]],[2025,"https://www.rbi.org.in/Scripts/Result_Officers_GradeB_General_DR_2025.aspx",[77.5,24,18,9,9],[64.75,16,12,6,6]],[2024,"https://rbi.org.in/scripts/Result_Officers_GradeB_Gen_DR_2024.aspx",[67.25,20,15,7.5,7.5],[67.25,20,15,7.5,7.5]],[2023,"https://rbi.org.in/Scripts/Result_Officers_GradeB_Gen_DR_2023.aspx",[54.25,12,9,4.5,4.5],[54.25,12,9,4.5,4.5]],[2022,"https://www.rbi.org.in/scripts/Result_Recofficer_phase_I_GRB_Gen_DR_2022.aspx",[63.75,12,9,4.5,4.5],[63.75,12,9,4.5,4.5]],[2021,"https://www.rbi.org.in/Scripts/Result_Recofficer_phase_I_GRB2021.aspx",[66.75,16,12,6,6],[66.75,16,12,6,6]],[2019,"https://www.rbi.org.in/Scripts/Result_RecOfficerGRBDR_PH_I_2019.aspx",[122,20,15,7.5,7.5],[122,20,15,7.5,7.5]],[2018,"https://rbi.org.in/Scripts/Result_DirectRecOfficer_GRB2018.aspx",[105.75,20,15,7.5,7.5],null],[2017,"https://rbi.org.in/Scripts/Result_DirectRecOfficer_GRB2017.aspx",[78,16.5,11,6.75,4],null]];
  const cutT=`<h2>Cutoffs for General and EWS</h2><p><b>This RBI Grade A (General) exam has no old cutoff.</b> The January 2027 exam is the first one for this post. The closest official numbers are from RBI Grade B (General) Phase 1, the same nine papers you practise here.</p>
  <p>RBI sets cutoffs by category. It gives no separate cutoff for men and women, so these numbers are for male candidates too.</p>
  <div class="scroll"><table class="ct cut"><thead><tr><th>Year</th><th>Category</th><th class="n">Total (200)</th><th class="n">Percent</th><th class="n">GA (80)</th><th class="n">Reasoning (60)</th><th class="n">English (30)</th><th class="n">Quant (30)</th></tr></thead><tbody>${CUT.map(([y,u,g,e])=>{const row=(n,v,f)=>`<tr${f?'':' class="e"'}><td>${f?`<a href="${u}" target="_blank" rel="noopener" aria-label="${y} cutoff on RBI website">${y}</a>`:''}</td><td>${n}</td>${v?v.map((x,i)=>`<td class="n">${i?x.toFixed(2):`<b>${x.toFixed(2)}</b></td><td class="n">${(x/2).toFixed(1)}%`}</td>`).join(''):'<td colspan="6">No EWS cutoff listed for this year</td>'}</tr>`;return row('General',g,1)+row('EWS',e)}).join('')}</tbody></table></div>
  <p class="mut">Source: RBI’s own result pages. Press a year to open its page.</p>
  <ul><li>You must clear the cutoff of each test and also the total.</li><li>In 2026 General needed 54.4% and EWS 43.0%. The same percentages of the 170 objective marks in Grade A are about 92 and 73. This is only a conversion and not a prediction.</li><li>Cutoffs move a lot with difficulty and vacancies: the General total went from 54.25 in 2023 to 122.00 in 2019.</li></ul>`;
  show('syl',`<div class="lr sy"><button id="bk">Back to papers</button><h1>RBI Grade A syllabus</h1>
  <p>Exam on 18 January 2027. RBI’s notice gives the tests, marks and time. <b>It does not give a topic list.</b> So the topics here come from the nine past papers on this site and from the usual bank exam topics. A new topic can still come.</p>
  <h2>Exam pattern</h2><div class="scroll"><table class="ct"><thead><tr><th>Test</th><th class="n">Questions</th><th class="n">Marks</th><th class="n">Minutes</th></tr></thead><tbody>${S.map(s=>`<tr><td>${esc(SEC[s])}</td><td class="n">${PAT[s][0]}</td><td class="n">${PAT[s][0]}</td><td class="n">${PAT[s][1]}</td></tr>`).join('')}<tr><td>Descriptive English, typed</td><td class="n">3</td><td class="n">30</td><td class="n">45</td></tr><tr><td><b>Total</b></td><td class="n"><b>173</b></td><td class="n"><b>200</b></td><td class="n"><b>180</b></td></tr></tbody></table></div>
  <ul><li>A wrong answer in the objective tests loses one-third of the mark.</li><li>Each test has its own time. You cannot carry time from one test to another.</li><li>You need the minimum marks in each objective test and in the total. RBI has not printed those marks in the notice.</li><li>The descriptive paper is checked only for those who clear the objective paper, up to 15 times the vacancies in each category.</li><li>After the exam: two group activities (20 marks) and an interview (20 marks). The final merit is out of 240.</li></ul>
  <p class="mut">Source: RBI Services Board, Advt. No. RBISB/DA/03/2026-27, Appendix II. <a href="https://rbidocs.rbi.org.in/rdocs/content/pdfs/DARODR04122026_AP2.pdf" target="_blank" rel="noopener">Read RBI’s notice</a></p>
  ${cutT}
  <p role="status"><b id="sn"></b></p>
  ${S.map(s=>`<h2>${esc(SHORT[s])}</h2>${s==='GA'?'<p>In the nine papers, about 4 in 10 questions were fixed facts and the rest were news of that year. For news, read the last 6 months, and the last 3 months most carefully.</p>':''}<div class="scroll"><table class="ct syt"><thead><tr><th>Done</th><th>Topic and what to study</th><th class="n">Asked in 9 papers</th></tr></thead><tbody>${SY[s].map(([i,t])=>{const c=CH.find(c=>c.id===i);return[c,i,t]}).sort((a,b)=>b[0].n-a[0].n).map(([c,i,t])=>`<tr><td><input type="checkbox" data-k="${i}" aria-label="Done: ${esc(c.t)}" ${done()[i]?'checked':''}></td><td><button class="lk" data-c="${i}">${esc(c.t)}</button><span class="sb">${esc(t)}</span></td><td class="n"><b>${c.n}</b></td></tr>`).join('')}</tbody></table></div>`).join('')}
  <h2>Descriptive English</h2><ul>${X.map(x=>`<li><b>${x[1]}:</b> ${x[2]}.</li>`).join('')}</ul>
  <h2>Group activities and interview</h2><ul><li><b>Group discussion</b> on a current topic in banking, economy or policy (10 marks).</li><li><b>Group case study</b> (10 marks). Groups have about six people.</li><li><b>Interview</b> (20 marks), in Hindi or English. RBI gives no topics. Prepare your own background, RBI’s work and the news.</li></ul></div>`);
  const say=()=>{$('sn').textContent=`${cnt()} of ${all.length} topics done.`};say();
  $('bk').onclick=home;
  main.querySelectorAll('[data-k]').forEach(b=>b.onchange=()=>{const d=done();if(b.checked)d[b.dataset.k]=1;else delete d[b.dataset.k];store.set('sylx',d);say()});
  main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const y=scrollY;chapter(CH.find(c=>c.id===b.dataset.c),async()=>{await syllabus();scrollTo(0,y)})})}
window.openType=async(id,t,back)=>{try{CH||=await getCh();FX||=await getFx()}catch{return fail()}fchap(CH.find(c=>c.id===id),t,back)};
window.openDay=async d=>{show('rev','<p>Loading…</p>');try{await loadR()}catch{return fail()}rday(d)};
window.learn=index;window.fastSol=fast;window.syllabus=syllabus;window.revise=revise;window.revPop=revPop;
if(main.dataset.v==='home')revPop();
})();
