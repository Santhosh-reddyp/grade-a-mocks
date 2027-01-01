"use strict";
const $=i=>document.getElementById(i),main=$('main'),exam=$('exam');
const YEARS=[2026,2025,2024,2023,2022,2021,2019,2018,2017];
const SEC={RE:'Reasoning',QA:'Quantitative Aptitude (including Data Analysis and Interpretation)',EN:'English Language',GA:'General Awareness',DE:'Descriptive English'};
const SHORT={RE:'Reasoning',QA:'Quantitative Aptitude',EN:'English Language',GA:'General Awareness',DE:'Descriptive English'};
const ORDER=['RE','QA','EN','GA'];
// seconds per question at the Grade A pace: 50 in 45 min, 50 in 45, 20 in 15, 50 in 30
const PACE={RE:54,QA:54,EN:45,GA:36};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const num=n=>(Math.round(n*100)/100).toFixed(2);
const L='ABCDE';
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const papers={};let A=null,P=null,tick=null,last=0,hist=store.get('hist',[]),col=null;
async function paper(y){if(!papers[y]){papers[y]=JSON.parse(PACK.data[y+".json"])[0]}return papers[y]}
const bl=(x,skip)=>x.map(b=>typeof b==='string'?`<p>${b}</p>`:`<img class="f" src="${PIC(b.i)}" width="${b.w}" height="${b.h}" alt="Figure or table from the question paper">`).join('');
const words=t=>(t.trim().match(/\S+/g)||[]).length;

/* ---------- history: private to the signed-in person, with a copy in this browser ---------- */
(async()=>{try{
  const [db,user]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);
  const id=db&&user&&await user.id();if(!id)return;
  col=db.collection('data/users/'+id);
  const s=await col.get(),seen=new Set();
  const rows=s.docs.map(d=>{seen.add(d.id);return d.data()});
  if(!s.metadata?.fromCache)for(const h of hist)if(!seen.has(h.id))await col.doc(h.id).set(h);
  hist=[...rows,...hist.filter(h=>!seen.has(h.id))].sort((a,b)=>b.at-a.at);store.set('hist',hist);
  if(!main.hidden&&main.dataset.v==='home')home();
}catch(e){}})();
function saveHist(h){hist=[h,...hist.filter(x=>x.id!==h.id)];store.set('hist',hist);if(col)col.doc(h.id).set(h).catch(()=>{})}

/* ---------- home ---------- */
const NAV=[['chs','Chapters','learn',()=>learn()],['fst','Fast solutions','fast',()=>fastSol()],['rvs','Revision','rev',()=>revise()],['syb','Syllabus','syl',()=>syllabus()],['tst','All types test','',()=>setupAll()]];
function show(v,h){exam.hidden=true;main.hidden=false;main.dataset.v=v;
  main.innerHTML=(v==='lock'?'':`<header class="hd"><div><button id="hm">RBI Grade A Prep</button><nav aria-label="Sections">${NAV.map(n=>`<button id="${n[0]}"${n[2]===v?' aria-current="page"':''}>${n[1]}</button>`).join('')}</nav></div></header>`)+`<div class="wrap">${h}</div>`;
  if(v!=='lock'){$('hm').onclick=home;NAV.forEach(n=>$(n[0]).onclick=n[3])}scrollTo(0,0)}
// planned sittings before the 18 January 2027 exam
const PLAN={2026:[2027,0,2],2025:[2027,0,7],2024:[2027,0,12]},EXAM=new Date(2027,0,18);
const dm=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'long'});
function home(){
  const live=store.get('live',null),now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),left=Math.round((EXAM-today)/864e5);
  const list=YEARS.map(y=>{const h=hist.filter(x=>x.y===y),f=h.filter(x=>x.mode==='A'),best=f.length?Math.max(...f.map(x=>x.net)):null,max=f[0]?.max||150;
    return{y,n:h.length,best,max,plan:PLAN[y]&&new Date(...PLAN[y])}});
  const nx=list.filter(x=>x.plan&&!x.n&&today<EXAM).sort((a,b)=>a.plan-b.plan)[0],cur=nx||list[0];
  const when=x=>+x.plan===+today?'Planned for today':x.plan<today?`Was planned for ${dm(x.plan)}`:`Planned for ${dm(x.plan)}`;
  const say=x=>x.n?`Taken ${x.n} ${x.n===1?'time':'times'}`:x.plan&&today<EXAM?`<span class="pl">${when(x)}</span>`:'Not taken yet';
  const day=d=>{const t=new Date(2027,0,d),m=list.find(x=>x.plan&&+x.plan===+t),k=d===18?'ex18':+t===+today?'now':t<today?'past':'';
    return`<button data-day="${d}" class="${k}" aria-label="${t.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}${+t===+today?', today':''}${m?`, ${m.y} mock`:''}${d===18?', exam':''}"><small>${t.toLocaleDateString('en-IN',{weekday:'short'})}</small><b>${d}</b>${d===18?'<span>Exam</span>':m?`<span>${m.y} mock</span>`:''}</button>`};
  const mb=(a,m)=>`<span class="mb"><i style="width:${Math.max(0,Math.min(100,100*a/m))}%"></i></span>`;
  show('home',`<section class="lead"><div><h1>${left>1?`${left} days to your RBI Grade A exam`:left===1?'Your RBI Grade A exam is tomorrow':left===0?'Your RBI Grade A exam is today':'RBI Grade A past papers'}</h1><p>${left>=0?'Monday, 18 January 2027':'Nine papers, 2017 to 2026'}</p></div>
  <div class="nxt">${live?`<p>${esc(nameOf(live.y))}, ${fmt(live.left)} left in this section</p><button class="p big" id="resume">Resume test</button>`:`<p>${nx?`${cur.y} mock. ${when(cur)}`:'Newest paper'}</p><button class="p big" id="open">Open ${cur.y} paper</button>`}</div></section>
  ${left>=0?`<div class="cal" role="group" aria-label="January, day by day">${Array.from({length:18},(_,i)=>day(i+1)).join('')}</div><p class="mut" style="margin-top:10px">Press a day to see its revision.</p>`:''}
  <section class="hsec"><h2>Papers</h2><p>Take a full mock or one subject at a time.</p><ul class="pp">${list.map(x=>`<li><span class="yr">${x.y}</span><span class="say">${say(x)}</span>${x.best!==null?mb(x.best,x.max):'<span></span>'}<span class="sc">${x.best!==null?`Best <b>${num(x.best)}</b> / ${x.max}`:''}</span><button data-y="${x.y}" aria-label="Open ${x.y} paper">Open</button></li>`).join('')}</ul></section>
  ${hist.length?`<section class="hsec tries"><h2>Your attempts</h2><p>Newest first.</p><ul class="pp">${hist.slice(0,40).map(h=>`<li><span class="yr">${h.y==='all'?'Types':esc(h.y)}</span><span class="say">${esc(MODE[h.mode]||(SHORT[h.mode]||'')+' only')}<small>${esc(new Date(h.at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}))}</small></span>${mb(h.net,h.max)}<span class="sc"><b>${num(h.net)}</b> / ${esc(h.max)}</span><button data-h="${esc(h.id)}">Review</button></li>`).join('')}</ul></section>`:''}
  <footer class="ftr"><p>The questions are the recollected RBI Grade B Phase 1 ones from EduTap’s papers, sat in the RBI Grade A pattern. This is a personal practice site, not an RBI or EduTap website. RBI has not published the exact screen, so the test follows the usual bank-exam layout.</p></footer>`);
  main.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>setup(+b.dataset.y));
  main.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>+b.dataset.day===18?syllabus():openDay(+b.dataset.day));
  main.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const h=hist.find(x=>x.id===b.dataset.h);if(h)result(h)});
  if(live)$('resume').onclick=async()=>{try{P=await paper(live.y)}catch{return ask('The paper did not load. Check your connection and try again.',[['OK']])}A=live;run()};
  else $('open').onclick=()=>setup(cur.y);
  window.revPop?.();
}
const MODE={A:'Grade A mock',F:'All 200 questions',T:'All subjects'};
const nameOf=y=>y==='all'?'All types test':`${y} paper`;
function plan(p,mode){
  const s=ORDER.filter(k=>mode==='A'||mode==='F'||mode===k).map(k=>{const q=p.q.map((q,i)=>i).filter(i=>p.q[i].s===k&&(mode==='F'||p.q[i].m));return{s:k,q,t:q.length*PACE[k]}});
  return s}
async function setup(y){
  show('setup',`<p>Loading the ${y} paper…</p>`);
  let p;try{p=await paper(y)}catch{show('setup','<p>The paper did not load. Check your connection.</p><button id="bk">Back</button>');$('bk').onclick=home;return}
  const opt=(v,t,d,c)=>`<label class="c"><input type="radio" name="mode" value="${v}" ${c?'checked':''}><span><b>${t}</b><br><span class="mut">${d}</span></span></label>`;
  show('setup',`<button id="bk">Back to papers</button><h1 style="margin-top:18px">${y} paper</h1>
  <fieldset><legend>Choose the test</legend>${opt('A','Grade A mock','150 questions: Reasoning 50, Quantitative Aptitude 30, English 20, General Awareness 50.',1)}${opt('F','All 200 questions','Every question in the paper, at the same speed per question.')}${ORDER.map(k=>opt(k,SHORT[k]+' only','')).join('')}</fieldset>
  <label class="c" id="dl"><input type="checkbox" id="desc" checked><span>Add Descriptive English after the main paper: 2 essays and 1 precis, 45 minutes. These topics are for practice and are not past questions.</span></label>
  <div id="pl"></div>
  <h2>Instructions</h2><ol style="padding-left:22px;max-width:75ch">
  <li>Each section has its own clock. When it reaches 00:00, the section is submitted and the next one opens.</li>
  <li>You cannot go back to a submitted section. Time left over is not carried forward.</li>
  <li>Each correct answer is 1 mark. Each wrong answer loses 1/3 mark. Unanswered questions lose nothing.</li>
  <li><b>Save &amp; Next</b> keeps your answer and moves on. <b>Mark for Review &amp; Next</b> keeps it and flags the question. A marked question with an answer is still marked.</li>
  <li>The coloured numbers on the right show each question’s status. Click a number to go to it.</li>
  <li>If the page closes, your answers are kept in this browser and the clock stops until you resume.</li></ol>
  <p class="mut">A Grade B paper has only 30 Quantitative Aptitude questions, against 50 in Grade A. That section therefore runs 27 minutes, which is the same time per question.</p>
  <label class="c"><input type="checkbox" id="ag"><span>I have read the instructions.</span></label><button class="p" id="go" disabled>Start the test</button>`);
  const mode=()=>main.querySelector('[name=mode]:checked').value;
  const draw=()=>{const m=mode(),s=plan(p,m),full=m==='A'||m==='F';$('dl').hidden=!full;$('dl').style.display=full?'':'none';const d=full&&$('desc').checked;
    $('pl').innerHTML=`<div class="scroll"><table><thead><tr><th>Section</th><th class="n">Questions</th><th class="n">Marks</th><th class="n">Minutes</th></tr></thead><tbody>${s.map(x=>`<tr><td>${SEC[x.s]}</td><td class="n">${x.q.length}</td><td class="n">${x.q.length}</td><td class="n">${x.t/60}</td></tr>`).join('')}${d?'<tr><td>Descriptive English</td><td class="n">3</td><td class="n">30</td><td class="n">45</td></tr>':''}</tbody></table></div>`};
  main.querySelectorAll('[name=mode],#desc').forEach(e=>e.onchange=draw);draw();
  $('bk').onclick=home;$('ag').onchange=e=>$('go').disabled=!e.target.checked;
  $('go').onclick=()=>{const go=()=>{const m=mode(),secs=plan(p,m);if((m==='A'||m==='F')&&$('desc').checked)secs.push({s:'DE',q:[0,1,2],t:2700});
    P=p;A={id:'a'+Date.now().toString(36),y,mode:m,at:Date.now(),secs,si:0,qi:0,left:secs[0].t,ans:{},st:{},tm:{},txt:['','','']};run()};
    if(store.get('live',null))ask('You have an unfinished test. Starting a new one deletes it.',[['Keep the old test'],['Start new',go,1]]);else go()};
}

/* All types test: one past question of every type, taken on the same exam screen */
async function setupAll(){
  show('setup','<p>Loading the test…</p>');
  let p;try{p=await paper('all')}catch{show('setup','<p>The test did not load. Check your connection.</p><button id="bk">Back</button>');$('bk').onclick=home;return}
  const n=p.q.length,hm=t=>{const h=Math.floor(t/3600),m=Math.round(t%3600/60);return(h?h+' h ':'')+(m?m+' min':'')},tot=p.secs.reduce((a,x)=>a+x.t,0);
  const opt=(v,t,d,c)=>`<label class="c"><input type="radio" name="mode" value="${v}" ${c?'checked':''}><span><b>${t}</b><br><span class="mut">${d}</span></span></label>`;
  show('setup',`<button id="bk">Back to papers</button><h1 style="margin-top:18px">All types test</h1>
  <p style="max-width:75ch">${n} past questions, one for every type asked in the nine papers. Some types came only in the 2024, 2025 and 2026 papers, so ${p.q.filter(q=>q.y>2023).length} questions are from those.</p>
  <fieldset><legend>Choose the test</legend>${opt('T','All subjects',`${n} questions, ${hm(tot)}. You can close the page and resume later.`,1)}${p.secs.map(x=>opt(x.s,SHORT[x.s]+' only',`${x.q.length} questions, ${hm(x.t)}`)).join('')}</fieldset>
  <h2>Instructions</h2><ol style="padding-left:22px;max-width:75ch">
  <li>Each subject has its own clock. When it reaches 00:00, that subject is submitted and the next one opens.</li>
  <li>You cannot go back to a submitted subject.</li>
  <li>Each correct answer is 1 mark. Each wrong answer loses 1/3 mark. Unanswered questions lose nothing.</li>
  <li>The type name, its stars and how many times it was asked are above every question. The <b>Types checklist</b> button at the top ticks each type when you open it.</li>
  <li>Most puzzles here come with one question only, so there is extra time for them.</li>
  <li>If the page closes, your answers are kept in this browser and the clock stops until you resume.</li>
  <li>At the end you get the list of types you missed.</li></ol>
  <label class="c"><input type="checkbox" id="ag"><span>I have read the instructions.</span></label><div class="seg"><button class="p" id="go" disabled>Start the test</button><button id="ck0">Types checklist</button></div>`);$('ck0').onclick=()=>checklist(p);
  $('bk').onclick=home;$('ag').onchange=e=>$('go').disabled=!e.target.checked;
  $('go').onclick=()=>{const go=()=>{const m=main.querySelector('[name=mode]:checked').value,secs=p.secs.filter(x=>m==='T'||x.s===m).map(x=>({s:x.s,q:x.q,t:x.t}));
    P=p;A={id:'a'+Date.now().toString(36),y:'all',mode:m,at:Date.now(),secs,si:0,qi:0,left:secs[0].t,ans:{},st:{},tm:{},txt:['','','']};run()};
    if(store.get('live',null))ask('You have an unfinished test. Starting a new one deletes it.',[['Keep the old test'],['Start new',go,1]]);else go()};
}

/* how often a type was asked in the nine papers, as stars: once 1, 2 to 4 times 2, 5 to 9 times 3, 10 to 19 times 4, 20 or more 5 */
const starN=f=>f>19?5:f>9?4:f>4?3:f>1?2:1;
const stars=f=>{const n=starN(f);return`<span class="stars" role="img" aria-label="${n} of 5 stars">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`};
const times=f=>f===1?'Asked once':`Asked ${f} times`;
const typeLine=q=>`<div class="tyl"><b>Type: ${esc(q.tn)}</b><span>${esc(q.cn)}</span><span>${stars(q.f)} ${times(q.f)} in 9 papers</span></div>`;
/* checklist of every type: a type is ticked as soon as its question is opened in the test */
const tk=q=>q.c+'|'+q.t,seen=()=>store.get('tyseen',{});
function tickTypes(p,h){const s=seen();let n=0;for(const k in h.st)if(p.q[k]?.tn&&!s[tk(p.q[k])]){s[tk(p.q[k])]=1;n++}if(n)store.set('tyseen',s);ckBtn(p)}
function ckBtn(p){const s=seen();$('ckb').innerHTML=`Types <span>checklist </span>(${p.q.filter(q=>s[tk(q)]).length}/${p.q.length})`}
function checklist(p){const d=$('dlg'),s=seen(),live=!!A&&!exam.hidden&&A.y==='all',cur=live&&sec().q.includes(qid())?qid():-1,cnt=l=>l.filter(i=>s[tk(p.q[i])]).length,all=p.q.map((q,i)=>i);
  d.innerHTML=`<div class="ckl"><div class="ckh"><h2 tabindex="-1">Types checklist</h2><button class="p" id="ckx">Close</button></div><p><b>${cnt(all)} of ${all.length} types opened.</b> A type is ticked by itself when you open its question in the test.${live?' The clock is still running. Press a type of this subject to go to its question.':''}</p>
  <p class="mut">Stars show how often the type came in the nine papers: 5 stars 20 times or more, 4 stars 10 to 19, 3 stars 5 to 9, 2 stars 2 to 4, 1 star once.</p>
  ${p.secs.map(x=>{const on=live&&sec().s===x.s,ch=[...new Set(x.q.map(i=>p.q[i].cn))];return`<details ${!live&&x===p.secs[0]||on?'open':''}><summary>${SHORT[x.s]}: ${cnt(x.q)} of ${x.q.length}</summary>${ch.map(c=>`<h3>${esc(c)}</h3><ul>${x.q.filter(i=>p.q[i].cn===c).sort((a,b)=>p.q[b].f-p.q[a].f).map(i=>{const q=p.q[i],y=s[tk(q)],go=on&&sec().q.includes(i),n=`<span>${esc(q.tn)}</span>`;return`<li class="${y?'y':''}${i===cur?' cu':''}"><span class="tkb" role="img" aria-label="${y?'Opened':'Not opened yet'}">${y?'✓':''}</span>${go?`<button class="lk" data-i="${i}">${n}</button>`:n}<span class="ckf">${stars(q.f)}<small>${q.f===1?'once':q.f+' times'}</small></span></li>`}).join('')}</ul>`).join('')}</details>`}).join('')}
  ${live?'':'<p style="margin-top:14px"><button id="ckc">Clear all ticks</button></p>'}</div>`;
  d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{d.close();openQ(sec().q.indexOf(+b.dataset.i))});
  $('ckx').onclick=()=>d.close();if($('ckc'))$('ckc').onclick=()=>{store.del('tyseen');d.close();ckBtn(p);checklist(p)};
  if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('h2').focus();d.querySelector('.cu')?.scrollIntoView({block:'center'})}

/* ---------- exam ---------- */
function ask(t,bs){const d=$('dlg');d.innerHTML=`<p>${t}</p><div>${bs.map((b,i)=>`<button data-i="${i}" class="${b[2]?'p':''}">${b[0]}</button>`).join('')}</div>`;d.querySelectorAll('button').forEach(b=>b.onclick=()=>{d.close();bs[+b.dataset.i][1]?.()});if(!d.open)d.showModal()}
const sec=()=>A.secs[A.si],qid=()=>sec().q[A.qi];
const save=()=>store.set('live',A);
function run(){main.hidden=true;exam.hidden=false;$('ttl').textContent=`${nameOf(A.y)}: ${MODE[A.mode]||SHORT[A.mode]}`;$('ckb').hidden=A.y!=='all';$('ckb').onclick=()=>checklist(P);last=performance.now();clearInterval(tick);tick=setInterval(step,250);openQ(A.qi);clock()}
let sv=0;
function step(){const n=performance.now(),d=(n-last)/1000;last=n;A.left-=d;if(sec().s!=='DE')A.tm[qid()]=(A.tm[qid()]||0)+d;clock();if(A.left<=0){if($('dlg').open)$('dlg').close();next(true)}else if(n-sv>1000){sv=n;save()}}
function clock(){$('tm').textContent='Time left '+fmt(A.left);$('tm').classList.toggle('low',A.left<=120)}
function openQ(i){A.qi=i;const k=sec().s==='DE'?'d'+i:qid();if(!A.st[k])A.st[k]=1;save();if(A.y==='all')tickTypes(P,A);draw()}
function cls(k){const s=A.st[k]||0,a=A.ans[k]!=null||(String(k)[0]==='d'&&A.txt[+String(k)[1]].trim());return s===2?(a?'mk ma':'mk'):a?'an':s?'na':''}
function side(){const S=sec(),ks=S.q.map(i=>S.s==='DE'?'d'+i:i),c={an:0,na:0,mk:0,'mk ma':0,'':0};ks.forEach(k=>c[cls(k)]++);
  $('side').innerHTML=`<div class="leg">${[['an','Answered'],['na','Not answered'],['','Not visited'],['mk','Marked for review'],['mk ma','Answered and marked for review']].map(([k,t])=>`<span class="b ${k}">${c[k]}</span><span>${t}</span>`).join('')}</div><p><b>${SHORT[S.s]}</b></p><div id="pal">${ks.map((k,i)=>`<button class="b ${cls(k)} ${i===A.qi?'cur':''}" data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join('')}</div><p style="margin-top:16px"><button class="p" id="sub" style="width:100%">Submit section</button></p>`;
  $('side').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{$('side').classList.remove('open');openQ(+b.dataset.i)});$('sub').onclick=()=>submit()}
function submit(){const S=sec(),n=S.q.filter(i=>S.s==='DE'?A.txt[i].trim():A.ans[i]!=null).length,lastS=A.si===A.secs.length-1;
  ask(`<b>${SHORT[S.s]}</b><br>Answered ${n} of ${S.q.length}. ${fmt(A.left)} left.<br>You cannot come back to this section.`,[['Go back'],[lastS?'Submit and finish':'Submit and open next section',()=>next(false),1]])}
function next(auto){if(A.si<A.secs.length-1){A.si++;A.qi=0;A.left=sec().t;last=performance.now();openQ(0);clock();if(auto)ask(`Time is up. <b>${SHORT[sec().s]}</b> has started.`,[['Continue',null,1]])}else finish()}
function draw(){const S=sec(),n=S.q.length;
  $('tabs').innerHTML=A.secs.map((s,i)=>`<span class="${i===A.si?'on':i<A.si?'done':''}">${SHORT[s.s]}</span>`).join('');
  const qb=$('qb');
  if(S.s==='DE'){const i=A.qi,t=i<2?'Essay':'Precis';$('qh').innerHTML=`<span>Question ${i+1}</span><span>10 marks</span>`;qb.className='two';
    qb.innerHTML=`<div>${i<2?`<p>Write a short essay on the topic below.</p><p><b>${esc(P.essays[i])}</b></p><p class="mut">RBI’s notification gives no word limit. Aim for 200 to 250 words.</p>`:`<p>Write a precis of the passage below in about one-third of its length (${Math.round(P.precis.join(' ').split(' ').length/3)} words).</p>${P.precis.map(x=>`<p>${x}</p>`).join('')}`}</div><div><label for="tx"><b>${t}</b> <span id="wc">0 words</span></label><textarea id="tx" spellcheck="false"></textarea></div>`;
    const x=$('tx');x.value=A.txt[i];const w=()=>$('wc').textContent=words(x.value)+' words';w();x.oninput=()=>{A.txt[i]=x.value;w()};
  }else{const q=P.q[qid()],g=q.g>=0?P.groups[q.g]:null;
    $('qh').innerHTML=`<span>Question ${A.qi+1}</span><span>Q${q.o} in the PDF. Marks: +1, −1/3</span>`;qb.className=g?'two':'';
    qb.innerHTML=(g?`<div>${bl(g)}</div>`:'')+`<div>${q.tn?typeLine(q):''}${bl(q.q)}${opts(q,A.ans[qid()])}</div>`;
    qb.querySelectorAll('input').forEach(r=>r.onchange=()=>{A.ans[qid()]=+r.value;save();side()});
  }
  qb.scrollTop=0;
  $('bot').innerHTML=`<button id="mr">Mark for Review &amp; Next</button><button id="cl">Clear Response</button><button id="sidebtn">Questions</button><button class="r" id="pv" ${A.qi?'':'disabled'}>Previous</button><button class="p" id="nx">Save &amp; Next</button>`;
  const k=S.s==='DE'?'d'+A.qi:qid(),go=()=>A.qi<n-1?openQ(A.qi+1):(save(),draw());
  $('mr').onclick=()=>{A.st[k]=2;go()};$('nx').onclick=()=>{A.st[k]=1;go()};$('pv').onclick=()=>openQ(A.qi-1);
  $('cl').onclick=()=>{const c=()=>{if(S.s==='DE')A.txt[A.qi]='';else delete A.ans[k];A.st[k]=1;save();draw()};S.s==='DE'&&A.txt[A.qi].trim()?ask('Delete everything you have typed for this question?',[['Keep it'],['Delete',c,1]]):c()};
  $('sidebtn').onclick=e=>{e.stopPropagation();$('side').classList.toggle('open')};side()}
const opts=(q,a,rev)=>q.a.map((o,i)=>`<label class="op ${rev?(i===q.k?'ok':i===a?'no':''):''}">${rev?'':`<input type="radio" name="o" id="o${i}" value="${i}" ${a===i?'checked':''}>`}<b>${L[i]}.</b><span>${bl(o)}</span></label>`).join('');
document.addEventListener('click',e=>{const s=$('side');if(s.classList.contains('open')&&!s.contains(e.target))s.classList.remove('open')});
$('full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();p?.catch(()=>{})};
document.addEventListener('click',e=>{const i=e.target.closest?.('img.f');if(i&&!i.closest('#dlg'))ask(`<img class="f" style="width:100%" src="${i.getAttribute('src')}" alt="Enlarged figure">`,[['Close',null,1]])});
addEventListener('pagehide',()=>{if(A&&!exam.hidden)save()});

/* ---------- marks ---------- */
function score(p,h){return h.secs.filter(s=>s.s!=='DE').map(s=>{let c=0,w=0,t=0;for(const i of s.q){t+=h.tm[i]||0;const a=h.ans[i];if(a!=null)a===p.q[i].k?c++:w++}return{s:s.s,n:s.q.length,c,w,net:c-w/3,t}})}
function finish(){clearInterval(tick);store.del('live');const h=A,r=score(P,h);h.net=r.reduce((a,x)=>a+x.net,0);h.max=r.reduce((a,x)=>a+x.n,0);for(const k in h.tm)h.tm[k]=Math.round(h.tm[k]);delete h.left;A=null;saveHist(h);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});result(h)}
// All types test: the types answered wrong or left blank, each linked to its fast solution
function weak(p,h){const bad=h.secs.map(s=>[s.s,s.q.filter(i=>h.ans[i]!==p.q[i].k)]).filter(x=>x[1].length);
  return`<h2>Types to revise</h2>${bad.length?`<p>These are the types you got wrong or left blank. Press one to open its solution.</p>${bad.map(([s,q])=>`<h3>${SHORT[s]} (${q.length})</h3><ul>${q.map(i=>{const x=p.q[i],w=h.ans[i]==null?'left blank':'wrong';return`<li><button class="lk" data-t="${x.c}|${x.t}">${esc(x.tn)}</button> <span class="mut">${w}</span></li>`}).join('')}</ul>`).join('')}`:'<p>None. You got every type right.</p>'}`}
async function result(h){
  show('result','<p>Loading your result…</p>');let p;try{p=await paper(h.y)}catch{show('result','<p>The paper did not load. Check your connection.</p><button id="bk">Back</button>');$('bk').onclick=home;return}
  const r=score(p,h),T=r.reduce((a,x)=>({n:a.n+x.n,c:a.c+x.c,w:a.w+x.w,net:a.net+x.net,t:a.t+x.t}),{n:0,c:0,w:0,net:0,t:0});
  const row=(n,x,b)=>`<tr${b?' style="font-weight:bold"':''}><td>${n}</td><td class="n">${x.n}</td><td class="n">${x.c+x.w}</td><td class="n">${x.c}</td><td class="n">${x.w}</td><td class="n">${num(x.net)}</td><td class="n">${x.c+x.w?Math.round(100*x.c/(x.c+x.w))+'%':'–'}</td><td class="n">${fmt(x.t)}</td></tr>`;
  const de=h.secs.some(s=>s.s==='DE');
  show('result',`<button id="bk">Back to papers</button><h1 style="margin-top:18px">${num(T.net)} out of ${T.n}</h1><p>${esc(nameOf(h.y))}, ${esc(MODE[h.mode]||SHORT[h.mode]+' only')}. ${T.c} correct, ${T.w} wrong, ${T.n-T.c-T.w} left blank. Wrong answers cost ${num(T.w/3)} marks.</p>
  <div class="scroll"><table><thead><tr><th>Section</th><th class="n">Questions</th><th class="n">Attempted</th><th class="n">Correct</th><th class="n">Wrong</th><th class="n">Net marks</th><th class="n">Accuracy</th><th class="n">Time used</th></tr></thead><tbody>${r.map(x=>row(SHORT[x.s],x)).join('')}${r.length>1?row('Total',T,1):''}</tbody></table></div>
  <p style="margin-top:12px"><button id="cp">Copy result for Claude</button> <span id="cm" class="mut" role="status"></span></p>
  ${(h.y==='all'||h.y<2023)&&h.secs.some(s=>s.s==='GA')?'<p class="mut">General Awareness answers here are as of the year of the paper. Ranks, office-holders and rates have changed since.</p>':''}
  ${h.y==='all'?weak(p,h):''}
  ${de?`<h2>Descriptive English</h2><p>This part is not marked automatically. The copy button includes your text.</p>${h.txt.map((t,i)=>`<p><b>${i<2?'Essay: '+esc(p.essays[i]):'Precis'}</b> (${words(t)} words)</p><p style="white-space:pre-wrap">${t.trim()?esc(t):'<span class="mut">Not attempted</span>'}</p>`).join('')}`:''}
  <h2>Review</h2><p><select id="fs" aria-label="Section">${r.map(x=>`<option value="${x.s}">${SHORT[x.s]}</option>`).join('')}</select> <select id="ff" aria-label="Show"><option value="all">All questions</option><option value="w">Wrong</option><option value="b">Left blank</option><option value="m">Marked for review</option><option value="s">Slowest 10</option></select></p><div id="rl"></div>`);
  $('bk').onclick=home;
  main.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const [c,t]=b.dataset.t.split('|');openType(c,+t,()=>result(h))});
  $('cp').onclick=()=>{const t=`${nameOf(h.y)}, ${MODE[h.mode]||SHORT[h.mode]+' only'}: net ${num(T.net)} of ${T.n}\n`+r.map(x=>`${SHORT[x.s]}: ${x.c+x.w}/${x.n} attempted, ${x.c} correct, ${x.w} wrong, net ${num(x.net)}, time ${fmt(x.t)}. Wrong Q: ${h.secs.find(s=>s.s===x.s).q.filter(i=>h.ans[i]!=null&&h.ans[i]!==p.q[i].k).map(i=>p.q[i].o).join(', ')||'none'}`).join('\n')+(de?'\n\n'+h.txt.map((t,i)=>`${i<2?'Essay: '+p.essays[i]:'Precis'}\n${t.trim()||'(not attempted)'}`).join('\n\n'):'');
    navigator.clipboard.writeText(t).then(()=>$('cm').textContent='Copied. Paste it in the chat.',()=>$('cm').textContent='Copying was blocked by the browser.')};
  const list=()=>{const s=h.secs.find(x=>x.s===$('fs').value),f=$('ff').value;let q=s.q.map((i,n)=>[i,n]);
    if(f==='w')q=q.filter(([i])=>h.ans[i]!=null&&h.ans[i]!==p.q[i].k);if(f==='b')q=q.filter(([i])=>h.ans[i]==null);if(f==='m')q=q.filter(([i])=>h.st[i]===2);if(f==='s')q=q.sort((a,b)=>(h.tm[b[0]]||0)-(h.tm[a[0]]||0)).slice(0,10);
    let g=-9;$('rl').innerHTML=q.map(([i,n])=>{const x=p.q[i],a=h.ans[i],d=x.g>=0&&x.g!==g?`<details ${f==='all'?'open':''}><summary>Directions and passage</summary>${bl(p.groups[x.g])}</details>`:'';g=x.g;
      return `<div class="rv">${d}<p class="tag">Question ${n+1} <span class="mut">(Q${x.o} in the PDF, ${fmt(h.tm[i]||0)} spent)</span></p>${x.tn?typeLine(x):''}${bl(x.q)}${opts(x,a,1)}<p style="margin-top:8px"><b>Answer: ${L[x.k]}.</b> ${a==null?'You left it blank.':a===x.k?'You got it right.':`You chose ${L[a]}.`}</p>${x.n?`<p class="mut">${esc(x.n)}</p>`:''}</div>`}).join('')||'<p>No questions here.</p>'};
  $('fs').onchange=$('ff').onchange=list;list();
}
unlock();
