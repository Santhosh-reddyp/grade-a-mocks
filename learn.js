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
const ref=(y,i,q)=>`<p class="tag">${y} paper, Q${q.o}</p>`;
// an unanswered question: options can be chosen and changed, nothing is given away until Show answer
const ask1=(P,y,i,pick)=>{const q=P[y].q[i];return ref(y,i,q)+bl(q.q)+`<div class="ops">${q.a.map((o,j)=>`<button class="po" data-j="${j}" aria-pressed="${pick===j}"><b>${L[j]}.</b><span>${bl(o)}</span></button>`).join('')}</div><button class="p sa">Show answer</button>`};
// working for one question; a set also has shared first steps
const li=a=>`<ol>${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const work1=s=>!s?'':`<div class="wk w1"><h3>Working</h3>${s.length>1?`<details open><summary>First steps for the whole set</summary>${li(s[0])}</details>`:''}${li(s[s.length-1])}</div>`;
const full=c=>c.solved.reduce((n,s)=>n+s.q.length,0)+Object.keys(c.sol).length;
const done1=(P,c,y,i,a)=>{const q=P[y].q[i],w=c.warn[y+'-'+i];return ref(y,i,q)+bl(q.q)+`<div class="ops">${opts(q,a,1)}</div><p class="res" tabindex="-1"><b>${a==null?`The answer is ${L[q.k]}.`:a===q.k?'Right.':`Wrong. The answer is ${L[q.k]}.`}</b></p>${isNews(y,i)?`<p class="mut">This was news or a limit in ${y}. Check the latest one before you learn it.</p>`:''}${c.s==='GA'?why(y+'-'+i):work1(c.sol[y+'-'+i])}${w?`<p class="mut">${w}</p>`:q.n?`<p class="mut">${esc(q.n)}</p>`:''}`};
// General Awareness: a short explanation and pages to check it on
let GS=null;
const getGs=()=>Promise.resolve(JSON.parse(PACK.data['gsrc.json']));
const why=k=>{const g=GS?.[k];if(!g)return'';const a=(l,t)=>l.length?`<p class="srcs"><b>${t}</b> ${l.map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join('<span>, </span>')}</p>`:'';
  return`<div class="wk w1"><h3>Explanation</h3><p>${esc(g[0])}</p>${a(g[1].filter(x=>x[2]===1||x[2]===2),'Source to check:')}${a(g[1].filter(x=>!x[2]),'Official site:')}${a(g[1].filter(x=>x[2]===3),'No exact page found yet.')}${g[1].length?'':'<p class="mut">I did not find a page I could trust for this one.</p>'}</div>`};
// General Awareness: fixed facts stay true, news belongs to the year of the paper
const isNews=(y,i)=>{const k=y+'-'+i,c=CH.find(c=>k in c.qt);return !!c.ty[c.qt[k]][2]};
const fixN=c=>c.ty.filter(t=>!t[2]).reduce((n,t)=>n+Object.values(t[1]).reduce((a,b)=>a+b,0),0);
const fixO=()=>store.get('gfix',false);
const chosen=box=>{const b=box.querySelector('.po[aria-pressed=true]');return b?+b.dataset.j:null};
const choose=b=>{const on=b.getAttribute('aria-pressed')==='true';b.parentNode.querySelectorAll('.po').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(!on))};
async function chapter(c,back){
  show('learn','<p>Loading the chapter…</p>');
  const P={};try{if(c.s==='GA')GS||=await getGs();await Promise.all(yrs().filter(y=>c.items[y]).map(async y=>P[y]=await paper(y)))}catch{return fail()}
  const ga=c.s==='GA',hf=ga&&yrs().some(y=>left(c,y).some(i=>!isNews(y,i))),lf=y=>left(c,y).filter(i=>!hf||!fixO()||!isNews(y,i)),ys=yrs().filter(y=>lf(y).length).reverse();
  let cur=0; // 0 = every year
  const order=CH.filter(x=>x.s===c.s).sort((a,b)=>b.n-a.n),nx=order[order.indexOf(c)+1],all=ys.reduce((n,y)=>n+lf(y).length,0);
  show('learn',`<div class="lr"><button id="bk">Back to chapters</button><h1>${esc(c.t)}</h1><p>${c.how}</p>
  <details class="trp"><summary>${ga?'What to learn':'Fastest way'}</summary><ol>${c.fast.map(x=>`<li>${x}</li>`).join('')}</ol></details>
  <details class="trp"><summary>${ga?'Be careful with these':'Traps in the papers (gives away some answers)'}</summary><ul>${c.traps.map(x=>`<li>${x}</li>`).join('')}</ul></details>
  <h2 id="pq">${all===c.n?`All ${c.n} questions`:`${all} of ${c.n} questions`}</h2>${hf?`<label class="c hold"><input type="checkbox" id="gfx" ${fixO()?'checked':''}><span>Show only fixed facts. This hides the old news questions.</span></label>`:ga?'<p>These questions were all news of their year. Use them to see what RBI asks, then read the latest news on the same things.</p>':''}${heldBox()}
  ${ys.length?`<div class="seg" role="group" aria-label="Paper"><button data-y="0">All years (${all})</button>${ys.map(y=>`<button data-y="${y}">${y} (${lf(y).length})</button>`).join('')}</div><p id="sc" role="status"></p><div id="pl2"></div><p class="seg"><button id="rs">Clear my answers here</button>${nx?` <button class="p" id="nx2">Next chapter: ${esc(nx.t)}</button>`:''}</p>`:`<p>All the questions of this chapter are in the hidden papers. Untick the box above to see them.</p>${nx?`<p><button class="p" id="nx2">Next chapter: ${esc(nx.t)}</button></p>`:''}`}</div>`);
  $('bk').onclick=back||draw;if(back)$('bk').textContent='Back';if($('nx2'))$('nx2').onclick=()=>chapter(nx);
  $('held').onchange=async e=>{store.set('hide3',e.target.checked);await chapter(c,back);$('pq').scrollIntoView();$('held').focus({preventScroll:true})};
  if($('gfx'))$('gfx').onchange=async e=>{store.set('gfix',e.target.checked);await chapter(c,back);$('pq').scrollIntoView();$('gfx').focus({preventScroll:true})};
  if(!ys.length)return;
  const show1=()=>cur?[cur]:ys,keys=()=>show1().flatMap(y=>lf(y).map(i=>y+'-'+i));
  const status=()=>{const p=prac(),l=keys(),d=l.filter(k=>p[k]?.[0]!=null),r=d.filter(k=>p[k][1]).length;$('sc').textContent=`${cur?cur+' paper: ':''}${l.length} ${l.length===1?'question':'questions'}. ${d.length?`Answered ${d.length}, ${r} right.`:'Choose an option, then press Show answer.'}`};
  // worked sets: the steps solve every question of the set together
  const sets={};c.solved.forEach(s=>s.q.forEach(x=>sets[x.join('-')]=s));
  const setW=k=>{const s=sets[k];if(!s)return'';const l=li(s.st);return s.q.length===1?`<div class="wk w1"><h3>Working</h3>${l}</div>`:`<div class="wk w1"><details><summary>Working for the whole set (gives the answers to its ${s.q.length} questions)</summary>${l}</details></div>`};
  const body=(y,i)=>{const a=prac()[y+'-'+i];return a==null?ask1(P,y,i,null):done1(P,c,y,i,a[0])+setW(y+'-'+i)};
  const list=()=>{main.querySelectorAll('[data-y]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.y===cur));
    $('pl2').innerHTML=show1().map(y=>{let g=-9;return(cur?'':`<h3 class="yh">${y} paper (${lf(y).length})</h3>`)+lf(y).map(i=>{const q=P[y].q[i],d=q.g>=0&&q.g!==g?`<details open class="dr"><summary>Directions</summary>${bl(P[y].groups[q.g])}</details>`:'';g=q.g;return d+`<div class="pq" id="q${y}-${i}">${body(y,i)}</div>`}).join('')}).join('');status()};
  $('pl2').onclick=e=>{const b=e.target.closest('.po');if(b)return choose(b);if(!e.target.closest('.sa'))return;const box=e.target.closest('.pq'),k=box.id.slice(1),[y,i]=k.split('-').map(Number),j=chosen(box),p=prac();p[k]=[j,j===P[y].q[i].k?1:0];store.set('prac',p);box.innerHTML=body(y,i);box.querySelector('.res').focus({preventScroll:true});status()};
  main.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{cur=+b.dataset.y;list()});
  $('rs').onclick=()=>{const p=prac();for(const k of keys())delete p[k];store.set('prac',p);list()};
  list();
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
  show('fast','<p>Loading the chapter…</p>');
  const F=FX.find(f=>f.id===c.id).ty,P={};
  try{if(c.s==='GA')GS||=await getGs();await Promise.all([...new Set(F.map(f=>f.q[0]))].map(async y=>P[y]=await paper(y)))}catch{return fail()}
  const order=CH.filter(x=>x.s===c.s).sort((a,b)=>b.n-a.n),nx=order[order.indexOf(c)+1],seen=new Set();
  const dirs=(y,i)=>{const g=P[y].q[i].g;if(g<0)return'';const k=y+'-'+g,h=bl(P[y].groups[g]),open=!seen.has(k)&&h.replace(/<[^>]+>/g,'').length<1900;seen.add(k);return`<details ${open?'open':''}><summary>${c.id==='rc'?'Passage':'Directions'}${open?'':' (press to open)'}</summary>${h}</details>`};
  const ask=(n,pick)=>{const[y,i]=F[n].q;return dirs(y,i)+`<div class="tq">${ask1(P,y,i,pick).replace('Show answer</button>',c.s==='GA'?'Show answer and source</button>':'Show fast solution</button>')}</div>`};
  const more=f=>{const g={};f.o.forEach(([y,o])=>(g[y]||=[]).push(o));return Object.keys(g).map(y=>`${y}: Q${g[y].join(', Q')}`).join('. ')};
  const sol=f=>`<h3>Slow way (skip this)</h3><p>${esc(f.n)}</p><h3>Fast way, step by step</h3>${li(f.st.map(esc))}<h3>Remember for this type</h3><p>${esc(f.r)}</p>`;
  show('fast',`<div class="lr"><button id="bk">Back to all chapters</button><h1>${esc(c.t)}</h1><p>${c.ty.length} ${c.ty.length===1?'type':'types'}, one question each. Choose an option, then press ${c.s==='GA'?'Show answer and source':'Show fast solution'}.</p>
  ${c.ty.map((t,n)=>{const f=F[n],y=f.q[0],k=Object.values(t[1]).reduce((a,b)=>a+b,0),m=more(f);
    return`<section class="ft" id="ft${n}"><h2>Type ${n+1}: ${esc(t[0])}</h2><p class="mut">Asked ${k} ${k===1?'time':'times'}: ${Object.keys(t[1]).join(', ')}</p>${f.s?`<p><b>How to spot it:</b> ${esc(f.s)}</p>`:''}
    <article class="sv"><div class="fq" data-n="${n}">${HELD.includes(y)&&!held()?`<p>This type came only in the papers you chose to hide. The example is from the ${y} paper, planned for ${WAIT[y]}.</p><button class="p fo">Show it anyway</button>`:ask(n,null)}</div><div class="wk" id="fw${n}"><p class="mut">${c.s==='GA'?'The explanation and source open here.':'The fast solution opens here.'}</p></div></article>${m?`<p class="mut">More of this type in the papers: ${m}</p>`:''}</section>`}).join('')}
  <p class="seg">${nx?`<button class="p" id="nx2">Next chapter: ${esc(nx.t)}</button>`:''}</p></div>`);
  $('bk').onclick=back||fdraw;if(back)$('bk').textContent='Back';if($('nx2'))$('nx2').onclick=()=>fchap(nx);if(at!=null)$('ft'+at).scrollIntoView();
  main.querySelectorAll('.fq').forEach(b=>b.onclick=e=>{const n=+b.dataset.n,o=e.target.closest('.po');if(o)return choose(o);
    if(e.target.closest('.fo')){b.innerHTML=ask(n,null);return}
    if(!e.target.closest('.sa'))return;
    const t=b.querySelector('.tq'),[y,i]=F[n].q,a=chosen(t),q=P[y].q[i],w=$('fw'+n);
    t.innerHTML=ref(y,i,q)+bl(q.q)+`<div class="ops">${opts(q,a,1)}</div><p class="res" tabindex="-1"><b>${a==null?`The answer is ${L[q.k]}.`:a===q.k?'Right.':`Wrong. The answer is ${L[q.k]}.`}</b></p>`;
    w.innerHTML=c.s==='GA'?why(y+'-'+i).replace(/^<div[^>]*>|<\/div>$/g,''):sol(F[n]);t.querySelector('.res').focus({preventScroll:true})});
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
  <h2>Timetable</h2><div class="scroll"><table class="ct rt"><thead><tr><th>Day</th><th>What to revise</th><th class="n">Done</th></tr></thead><tbody>${PL.map(p=>`<tr${p.d===t?' class="now"':''}><td><button class="lk" data-d="${p.d}">${dte(p.d).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</button><span class="ex">${dte(p.d).toLocaleDateString('en-IN',{weekday:'long'})}${p.d===t?', today':''}</span></td><td>${p.m?`<b>${mockLine(p)}</b>, then light revision. `:''}${p.d===16?'Everything you marked “Revise again”, and the most asked types':p.d===17?'All the lists to remember. Nothing new.':chaps(p.t).map(esc).join(', ')}${p.g?`<span class="ex">General Awareness: ${esc(gch(p).t)}${rv()['GA|'+p.g]?' (done)':''}</span>`:''}</td><td class="n">${p.t.length?`${doneIn(p,r)} of ${p.t.length}`:''}</td></tr>`).join('')}<tr><td><b>${dte(18).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</b></td><td><b>Exam day</b></td><td></td></tr></tbody></table></div></div>`);
  $('bk').onclick=home;if($('td'))$('td').onclick=()=>rday(t);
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
