"use strict";
/* Chapter-wise past questions. Uses bl, opts, esc, store, paper and show from app.js. */
(()=>{
const SUBJ=['QA','RE','EN'],YRS=[2017,2018,2019,2021,2022,2023,2024,2025,2026],HELD=[2024,2025,2026];
let CH=null,sub=store.get('lsub','QA');
const prac=()=>store.get('prac',{}),held=()=>store.get('lheld',false);
const yrs=()=>held()?YRS:YRS.filter(y=>!HELD.includes(y));
const solvedKeys=c=>new Set(c.solved.flatMap(s=>s.q.map(x=>x.join('-'))));
const left=(c,y)=>{const k=solvedKeys(c);return(c.items[y]||[]).filter(i=>!k.has(y+'-'+i))};
const heldBox=()=>`<label class="c hold"><input type="checkbox" id="held" ${held()?'checked':''}><span>Show the 2024, 2025 and 2026 questions too. They are hidden so that those three papers stay fresh for your mocks.</span></label>`;
const fail=()=>{show('learn','<p>The chapters did not load. Check your connection.</p><button id="bk">Back to papers</button>');$('bk').onclick=home};

async function index(){
  show('learn','<p>Loading chapters…</p>');
  try{CH||=await getCh()}catch{return fail()}
  draw()}
function draw(){
  const p=prac(),list=CH.filter(c=>c.s===sub).sort((a,b)=>b.n-a.n),max=Math.max(...list.flatMap(c=>YRS.map(y=>(c.items[y]||[]).length)));
  show('learn',`<div class="lr"><button id="bk">Back to papers</button><h1>Chapters</h1>
  <p>Every Quantitative Aptitude, Reasoning and English question from the nine papers, sorted by chapter. Under each chapter name you can see the types of questions asked, with how many times each came. Open a chapter for the years, then past questions with full working, then the rest to practise. Answers stay hidden until you ask for them. The most asked chapter is on top.</p>
  <div class="seg" role="group" aria-label="Subject">${SUBJ.map(s=>`<button data-s="${s}" aria-pressed="${s===sub}">${SHORT[s]}</button>`).join('')}</div>${heldBox()}
  <div class="scroll"><table class="ct"><thead><tr><th>Chapter</th>${YRS.map(y=>`<th class="n y">${y}</th>`).join('')}<th class="n">Total</th><th>Practised</th></tr></thead><tbody>${list.map(c=>{
    let n=0,d=0,r=0;for(const y of yrs())for(const i of left(c,y)){n++;const a=p[y+'-'+i];if(a!=null&&a[0]!=null){d++;if(a[1])r++}}
    return`<tr><td><button class="lk" data-c="${c.id}">${esc(c.t)}</button><span class="ex">${full(c)===c.n?`All ${c.n} explained`:`${full(c)} of ${c.n} explained so far`}</span><span class="tl"><b>Types:</b> ${c.ty.map(t=>`<span>${esc(t[0])} (${Object.values(t[1]).reduce((a,b)=>a+b,0)})</span>`).join('; ')}</span></td>${YRS.map(y=>{const k=(c.items[y]||[]).length;return`<td class="n y" style="background:rgba(28,90,148,${k?(.06+.34*k/max).toFixed(2):0})">${k||''}</td>`}).join('')}<td class="n"><b>${c.n}</b></td><td>${d?`${d} of ${n}, ${r} right`:n?`0 of ${n}`:'Hidden years only'}</td></tr>`}).join('')}</tbody></table></div></div>`);
  $('bk').onclick=home;
  main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sub=b.dataset.s;store.set('lsub',sub);draw();main.querySelector(`[data-s="${sub}"]`).focus()});
  $('held').onchange=e=>{store.set('lheld',e.target.checked);const y=scrollY;draw();scrollTo(0,y);$('held').focus()};
  main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>chapter(CH.find(c=>c.id===b.dataset.c)));
}
// a worked example can belong to another chapter, so look the type up in all of them
const typ=k=>{const c=CH.find(c=>k in c.qt);return c.ty[c.qt[k]][0]};
const ref=(y,i,q)=>`<p class="tag">${y} paper, Q${q.o}<span class="qt">Type: ${esc(typ(y+'-'+i))}</span></p>`;
// an unanswered question: options can be chosen and changed, nothing is given away until Show answer
const ask1=(P,y,i,pick)=>{const q=P[y].q[i];return ref(y,i,q)+bl(q.q)+`<div class="ops">${q.a.map((o,j)=>`<button class="po" data-j="${j}" aria-pressed="${pick===j}"><b>${L[j]}.</b><span>${bl(o)}</span></button>`).join('')}</div><button class="p sa">Show answer</button>`};
// working for one question; a set also has shared first steps
const li=a=>`<ol>${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const work1=s=>!s?'':`<div class="wk w1"><h3>Working</h3>${s.length>1?`<details open><summary>First steps for the whole set</summary>${li(s[0])}</details>`:''}${li(s[s.length-1])}</div>`;
const full=c=>c.solved.reduce((n,s)=>n+s.q.length,0)+Object.keys(c.sol).length;
const done1=(P,c,y,i,a)=>{const q=P[y].q[i],w=c.warn[y+'-'+i];return ref(y,i,q)+bl(q.q)+`<div class="ops">${opts(q,a,1)}</div><p class="res" tabindex="-1"><b>${a==null?`The answer is ${L[q.k]}.`:a===q.k?'Right.':`Wrong. The answer is ${L[q.k]}.`}</b></p>${work1(c.sol[y+'-'+i])}${w?`<p class="mut">${w}</p>`:q.n?`<p class="mut">${esc(q.n)}</p>`:''}`};
const chosen=box=>{const b=box.querySelector('.po[aria-pressed=true]');return b?+b.dataset.j:null};
const choose=b=>{const on=b.getAttribute('aria-pressed')==='true';b.parentNode.querySelectorAll('.po').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(!on))};
// question types asked in this chapter, most asked first
const types=c=>{const ys=YRS.filter(y=>c.items[y]),m=Math.max(...c.ty.flatMap(t=>Object.values(t[1]))),sum=t=>Object.values(t[1]).reduce((a,b)=>a+b,0);
  return`<h2>Types of questions asked</h2><div class="scroll"><table class="ct ty"><thead><tr><th>Type</th>${ys.map(y=>`<th class="n y">${y}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>${c.ty.map(t=>`<tr><td>${esc(t[0])}<span class="ex yl">${Object.keys(t[1]).join(', ')}</span></td>${ys.map(y=>{const k=t[1][y]||0;return`<td class="n y" style="background:rgba(28,90,148,${k?(.06+.34*k/m).toFixed(2):0})">${k||''}</td>`}).join('')}<td class="n"><b>${sum(t)}</b></td></tr>`).join('')}</tbody></table></div>`};
async function chapter(c){
  show('learn','<p>Loading the chapter…</p>');
  const P={};try{await Promise.all([...new Set([...yrs().filter(y=>c.items[y]),...c.solved.flatMap(s=>s.q.map(x=>x[0]))])].map(async y=>P[y]=await paper(y)))}catch{return fail()}
  const ys=yrs().filter(y=>left(c,y).length),pr=prac();
  let cur=ys.find(y=>left(c,y).some(i=>pr[y+'-'+i]==null))||ys[0];
  const order=CH.filter(x=>x.s===c.s).sort((a,b)=>b.n-a.n),nx=order[order.indexOf(c)+1];
  show('learn',`<div class="lr"><button id="bk">Back to chapters</button><h1>${esc(c.t)}</h1><p>${c.how}</p>${types(c)}
  <h2>Fastest way</h2><ol>${c.fast.map(x=>`<li>${x}</li>`).join('')}</ol>
  <h2>Learn from these first</h2><p>Try each one. Choose an option, then press Show answer.</p>${c.solved.map((s,n)=>{const f=s.q[0],g=P[f[0]].q[f[1]].g,one=s.q.length===1;
    return`<article class="sv"><div>${g>=0?`<details open><summary>Directions</summary>${bl(P[f[0]].groups[g])}</details>`:''}${s.q.map(([y,i])=>`<div class="tq" data-n="${n}" data-q="${y}-${i}">${ask1(P,y,i,null)}</div>`).join('')}</div><div class="wk" id="wk${n}">${one?'<p class="mut">The working appears here after you press Show answer.</p>':`<p class="mut">The working covers all ${s.q.length} questions and gives their answers.</p><button data-w="${n}">Show working</button>`}</div></article>`}).join('')}
  <details class="trp"><summary>Traps in the papers (gives away some answers)</summary><ul>${c.traps.map(x=>`<li>${x}</li>`).join('')}</ul></details>
  <h2 id="pq">Every other question in this chapter</h2><p>${full(c)===c.n?'All of these have full working too. It opens with the answer.':'These show the answer. Full working is being added chapter by chapter.'}</p>${heldBox()}${ys.length?`<div class="seg" role="group" aria-label="Paper">${ys.map(y=>`<button data-y="${y}">${y}</button>`).join('')}</div><p id="sc" role="status"></p><div id="pl2"></div><p class="seg"><button id="rs">Clear my answers for this paper</button>${nx?` <button class="p" id="nx2">Next chapter: ${esc(nx.t)}</button>`:''}</p>`:`<p>${held()?'Every question of this chapter is solved above.':'The remaining questions of this chapter are in the hidden papers.'}</p>${nx?`<p><button class="p" id="nx2">Next chapter: ${esc(nx.t)}</button></p>`:''}`}</div>`);
  $('bk').onclick=draw;if($('nx2'))$('nx2').onclick=()=>chapter(nx);
  const work=n=>{$('wk'+n).innerHTML=`<h3>Working</h3><ol>${c.solved[n].st.map(x=>`<li>${x}</li>`).join('')}</ol>`};
  main.querySelectorAll('.tq').forEach(t=>t.onclick=e=>{const b=e.target.closest('.po');if(b)return choose(b);if(!e.target.closest('.sa'))return;
    const [y,i]=t.dataset.q.split('-').map(Number),n=+t.dataset.n;t.innerHTML=done1(P,c,y,i,chosen(t));if(c.solved[n].q.length===1)work(n);t.querySelector('.res').focus({preventScroll:true})});
  main.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>work(+b.dataset.w));
  $('held').onchange=async e=>{store.set('lheld',e.target.checked);await chapter(c);$('pq').scrollIntoView();$('held').focus({preventScroll:true})};
  if(!ys.length)return;
  const status=()=>{const p=prac(),l=left(c,cur),d=l.filter(i=>p[cur+'-'+i]?.[0]!=null),r=d.filter(i=>p[cur+'-'+i][1]).length;$('sc').textContent=`${cur} paper: ${l.length} ${l.length===1?'question':'questions'}. ${d.length?`Answered ${d.length}, ${r} right.`:'Choose an option, then press Show answer.'}`};
  const body=(y,i)=>{const a=prac()[y+'-'+i];return a==null?ask1(P,y,i,null):done1(P,c,y,i,a[0])};
  const list=()=>{let g=-9;main.querySelectorAll('[data-y]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.y===cur));
    $('pl2').innerHTML=left(c,cur).map(i=>{const q=P[cur].q[i],d=q.g>=0&&q.g!==g?`<details open class="dr"><summary>Directions</summary>${bl(P[cur].groups[q.g])}</details>`:'';g=q.g;return d+`<div class="pq" id="q${cur}-${i}">${body(cur,i)}</div>`}).join('');status()};
  $('pl2').onclick=e=>{const b=e.target.closest('.po');if(b)return choose(b);if(!e.target.closest('.sa'))return;const box=e.target.closest('.pq'),k=box.id.slice(1),[y,i]=k.split('-').map(Number),j=chosen(box),p=prac();p[k]=[j,j===P[y].q[i].k?1:0];store.set('prac',p);box.innerHTML=body(y,i);box.querySelector('.res').focus({preventScroll:true});status()};
  main.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{cur=+b.dataset.y;list()});
  $('rs').onclick=()=>{const p=prac();for(const i of left(c,cur))delete p[cur+'-'+i];store.set('prac',p);list()};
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
  <p>One real question for every type asked in the nine papers. Try it first. Then open the fast solution: how to spot the type, the slow way to avoid, and the quick way step by step.</p>
  <div class="seg" role="group" aria-label="Subject">${SUBJ.map(s=>`<button data-s="${s}" aria-pressed="${s===fsub}">${SHORT[s]}</button>`).join('')}</div>
  <div class="scroll"><table class="ct"><thead><tr><th>Chapter</th><th class="n">Types</th><th class="n">Questions</th></tr></thead><tbody>${list.map(c=>`<tr><td><button class="lk" data-c="${c.id}">${esc(c.t)}</button><span class="tl">${c.ty.map(t=>esc(t[0])).join('; ')}</span></td><td class="n"><b>${c.ty.length}</b></td><td class="n">${c.n}</td></tr>`).join('')}</tbody></table></div></div>`);
  $('bk').onclick=home;
  main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{fsub=b.dataset.s;store.set('fsub',fsub);fdraw();main.querySelector(`[data-s="${fsub}"]`).focus()});
  main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>fchap(CH.find(c=>c.id===b.dataset.c)))}
async function fchap(c){
  show('fast','<p>Loading the chapter…</p>');
  const F=FX.find(f=>f.id===c.id).ty,P={};
  try{await Promise.all([...new Set(F.map(f=>f.q[0]))].map(async y=>P[y]=await paper(y)))}catch{return fail()}
  const order=CH.filter(x=>x.s===c.s).sort((a,b)=>b.n-a.n),nx=order[order.indexOf(c)+1],seen=new Set();
  const dirs=(y,i)=>{const g=P[y].q[i].g;if(g<0)return'';const k=y+'-'+g,h=bl(P[y].groups[g]),open=!seen.has(k)&&h.replace(/<[^>]+>/g,'').length<1900;seen.add(k);return`<details ${open?'open':''}><summary>${c.id==='rc'?'Passage':'Directions'}${open?'':' (press to open)'}</summary>${h}</details>`};
  const ask=(n,pick)=>{const[y,i]=F[n].q;return dirs(y,i)+`<div class="tq">${ask1(P,y,i,pick).replace('Show answer</button>','Show fast solution</button>')}</div>`};
  const more=f=>{const g={};f.o.forEach(([y,o])=>(g[y]||=[]).push(o));return Object.keys(g).map(y=>`${y}: Q${g[y].join(', Q')}`).join('. ')};
  const sol=f=>`<h3>Slow way (skip this)</h3><p>${esc(f.n)}</p><h3>Fast way, step by step</h3>${li(f.st.map(esc))}<h3>Remember for this type</h3><p>${esc(f.r)}</p>`;
  show('fast',`<div class="lr"><button id="bk">Back to all chapters</button><h1>${esc(c.t)}</h1><p>${c.ty.length} ${c.ty.length===1?'type':'types'}, one question each. Choose an option, then press Show fast solution.</p>
  ${c.ty.map((t,n)=>{const f=F[n],y=f.q[0],k=Object.values(t[1]).reduce((a,b)=>a+b,0),m=more(f);
    return`<section class="ft" id="ft${n}"><h2>Type ${n+1}: ${esc(t[0])}</h2><p class="mut">Asked ${k} ${k===1?'time':'times'}: ${Object.keys(t[1]).join(', ')}</p><p><b>How to spot it:</b> ${esc(f.s)}</p>
    <article class="sv"><div class="fq" data-n="${n}">${HELD.includes(y)&&!held()?`<p>This type came only in the papers you are saving for mocks. The example is from the ${y} paper, planned for ${WAIT[y]}.</p><button class="p fo">Show it anyway</button>`:ask(n,null)}</div><div class="wk" id="fw${n}"><p class="mut">The fast solution opens here.</p></div></article>${m?`<p class="mut">More of this type in the papers: ${m}</p>`:''}</section>`}).join('')}
  <p class="seg">${nx?`<button class="p" id="nx2">Next chapter: ${esc(nx.t)}</button>`:''}</p></div>`);
  $('bk').onclick=fdraw;if($('nx2'))$('nx2').onclick=()=>fchap(nx);
  main.querySelectorAll('.fq').forEach(b=>b.onclick=e=>{const n=+b.dataset.n,o=e.target.closest('.po');if(o)return choose(o);
    if(e.target.closest('.fo')){b.innerHTML=ask(n,null);return}
    if(!e.target.closest('.sa'))return;
    const t=b.querySelector('.tq'),[y,i]=F[n].q,a=chosen(t),q=P[y].q[i],w=$('fw'+n);
    t.innerHTML=ref(y,i,q)+bl(q.q)+`<div class="ops">${opts(q,a,1)}</div><p class="res" tabindex="-1"><b>${a==null?`The answer is ${L[q.k]}.`:a===q.k?'Right.':`Wrong. The answer is ${L[q.k]}.`}</b></p>`;
    w.innerHTML=sol(F[n]);t.querySelector('.res').focus({preventScroll:true})});
}
const getCh=()=>Promise.resolve(JSON.parse(PACK.data['chapters.json'])),getFx=()=>Promise.resolve(JSON.parse(PACK.data['fast.json']));
window.learn=index;window.fastSol=fast;
})();
