/* Missions, strength meters, reviews and the streak.
   A day that has <div class="missions" data-day="N"> shows its <article class="mission"> blocks one at a time.
   Each mission opens with something to do (js/missions-data.js), explains it afterwards, then asks one question.
   Finishing a mission adds its review cards. The home page brings cards back just as they start to fade.
   Everything is saved in this browser's localStorage under dsa30-game. See README.md, "Missions". */
(function () {
'use strict';
const KEY='dsa30-game',DAY=864e5,STEPS=[1,3,7,16,30],SESSION=5;
const PLAYS=window.DSA30_PLAYS||{},LOCKS=window.DSA30_LOCKS||{},CARDS=window.DSA30_CARDS||[],SKILLS=window.DSA30_SKILLS||{};
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}};
const G=Object.assign({done:{},cards:{},days:[]},read(KEY));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Local calendar day as a whole number, so "tomorrow" means the learner's tomorrow */
const dayNo=(t=Date.now())=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/DAY);
const s=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- Streak: any finished mission, solved problem, passed checkpoint or review counts ---------- */
function markToday(){const d=dayNo();if(!G.days.includes(d)){G.days.push(d);G.days=G.days.slice(-400);save()}drawHome()}
function streak(){let d=dayNo(),n=0;if(!G.days.includes(d))d--;while(G.days.includes(d)){n++;d--}return n}

/* ---------- Review cards ----------
   lv: how well it was known at the last look (0 to 1), last: when, iv: days until the next look.
   Strength halves over iv days, so a meter reaches about half when its review is due. */
const known=id=>G.cards[id];
const strength=c=>c.lv*Math.pow(.5,Math.max(0,Date.now()-c.last)/DAY/c.iv);
const dueDay=c=>dayNo(c.last)+c.iv;
const myCards=()=>CARDS.filter(c=>known(c.id));
const dueCards=()=>myCards().filter(c=>dueDay(known(c.id))<=dayNo()).sort((a,b)=>strength(known(a.id))-strength(known(b.id)));
function learn(mission,clean){CARDS.filter(c=>c.mission===mission&&!known(c.id)).forEach(c=>{G.cards[c.id]={lv:clean?.85:.6,last:Date.now(),iv:1}})}
function rate(id,r){
 const c=known(id),onTime=dayNo()>=dueDay(c);
 if(r==='got'){if(onTime)c.iv=STEPS.find(x=>x>c.iv)||30;c.lv=1}
 else{c.iv=1;c.lv=r==='shaky'?.7:.4}
 c.last=Date.now();save();
}

/* ---------- Home page panel ---------- */
const home=document.getElementById('train');
function drawHome(){
 if(!home)return;
 const mine=myCards(),n=streak();
 home.hidden=!mine.length&&!G.days.length;if(home.hidden)return;
 const today=dayNo(),doneToday=G.days.includes(today),due=dueCards().length;
 const week=[6,5,4,3,2,1,0].map(b=>{const d=today-b,on=G.days.includes(d);
  return `<li class="${on?'on':''}${b?'':' today'}"><span aria-hidden="true">${'SMTWTFS'[(d+4)%7]}</span><span class="vh">${b?s(b,'day')+' ago':'Today'}: ${on?'done':'nothing yet'}</span></li>`}).join('');
 const next=mine.length?Math.min(...mine.map(c=>dueDay(known(c.id))))-today:0;
 const k=Math.min(SESSION,due);
 home.innerHTML=`<div class="tr-streak"><p class="tr-n"><b>${n}</b> day streak</p><ol class="tr-week">${week}</ol><p class="tr-note">${doneToday?'Today is done.':n?`Finish a review or a mission today to keep it.`:'Finish a review or a mission to start one.'}</p></div>`
 +(mine.length?`<div class="tr-meters"><h2>What you remember</h2>${Object.keys(SKILLS).map(k=>{
   const cs=mine.filter(c=>c.skill===k);if(!cs.length)return'';
   const p=Math.round(cs.reduce((a,c)=>a+strength(known(c.id)),0)/cs.length*100),w=p>=65?'Strong':p>=35?'Fading':'Weak';
   return `<div class="tr-m ${w.toLowerCase()}"><span>${SKILLS[k]}</span><div class="tr-bar" role="img" aria-label="${p}%"><i style="width:${p}%"></i></div><b>${w}</b></div>`}).join('')}
  <div class="tr-go"><button type="button" class="${due?'go':''}" id="trGo">${due?`Review ${s(k,'card')}`:'Practice anyway'}</button><span>${due?'About 5 minutes.':`Nothing is due. Next review ${next===1?'tomorrow':`in ${s(next,'day')}`}.`}</span></div></div>`:'');
 const b=document.getElementById('trGo');if(b)b.addEventListener('click',()=>review(due>0));
}

/* ---------- Review session: write it, compare, rate yourself ---------- */
let dlg=null;
function review(onlyDue){
 const pool=onlyDue?dueCards():myCards().sort((a,b)=>strength(known(a.id))-strength(known(b.id)));
 const queue=pool.slice(0,SESSION).map(c=>({c,again:false})),total=queue.length;let left=0;const tally={got:0,shaky:0,forgot:0};
 if(!total)return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='rv';dlg.setAttribute('aria-labelledby','rvT');document.body.append(dlg);dlg.addEventListener('close',()=>{drawHome();const b=document.getElementById('trGo');if(b)b.focus()})}
 const shut='<form method="dialog"><button class="rv-x" aria-label="Close review">✕</button></form>';
 function card(){
  if(!queue.length)return end();
  const {c,again}=queue[0];
  dlg.innerHTML=`${shut}<p class="rv-top">${again?'One more look':`Card ${left+1} of ${total}`} · ${SKILLS[c.skill]}</p>
<h2 id="rvT">${c.q}</h2><label for="rvA">Your answer. A few words are enough.</label><textarea id="rvA" rows="3"></textarea>
<div class="row"><button type="button" class="go" id="rvC">Compare</button><button type="button" id="rvN">I don't remember</button></div>`;
  const ta=dlg.querySelector('#rvA');ta.focus();
  const show=blank=>{
   const mine=ta.value.trim();ta.closest('dialog').querySelectorAll('label,textarea,.row').forEach(e=>e.remove());
   const out=document.createElement('div');
   out.innerHTML=`${mine?'<p class="rv-l">You wrote</p><p class="rv-mine"></p>':''}<p class="rv-l">Answer</p><div class="rv-ans">${c.a}</div>
${blank?'<div class="row"><button type="button" class="go" data-r="forgot">Got it, show me again later</button></div>':'<p class="rv-l">How close were you?</p><div class="row"><button type="button" data-r="forgot">Forgot</button><button type="button" data-r="shaky">Partly</button><button type="button" data-r="got">Got it</button></div>'}`;
   if(mine)out.querySelector('.rv-mine').textContent=mine;
   dlg.append(out);out.querySelector('button').focus({preventScroll:true});
   out.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>{
    const r=b.dataset.r;queue.shift();
    /* the first look sets the schedule; a second look the same day is extra practice */
    if(!again){rate(c.id,r);tally[r]++;left++;if(r==='forgot')queue.push({c,again:true})}
    card();
   }));
  };
  dlg.querySelector('#rvC').addEventListener('click',()=>{if(ta.value.trim())show(false);else{ta.placeholder='Write something first, even a guess.';ta.focus()}});
  dlg.querySelector('#rvN').addEventListener('click',()=>show(true));
 }
 function end(){
  markToday();const n=streak();
  dlg.innerHTML=`${shut}<p class="rv-top">Review done</p><h2 id="rvT">${tally.got} of ${total} remembered</h2><p>${tally.forgot+tally.shaky?`${s(tally.forgot+tally.shaky,'card')} will come back tomorrow.`:'You won\'t see these again until they start to fade.'} Your streak is ${s(n,'day')}.</p><form method="dialog"><button class="go">Done</button></form>`;
  dlg.querySelector('.go').focus();
 }
 card();dlg.showModal();const ta=dlg.querySelector('textarea');if(ta)ta.focus();
}

/* ---------- Missions ---------- */
const decks=[];
function mount(box){
 const day=box.dataset.day,ms=[...box.querySelectorAll('.mission')],id=m=>m.dataset.m,isDone=m=>!!G.done[id(m)];
 let cur=0;
 const track=document.createElement('ol');track.className='mtrack';track.setAttribute('aria-label',`Day ${day} missions`);box.prepend(track);

 /* Problems solved and checkpoints passed before missions existed still count */
 const solved=read('dsa30-solve'),prog=read('dsa30-progress');
 const isSolved=m=>m.dataset.solve.split(',').some(p=>solved[p]&&solved[p].solved);
 ms.forEach(m=>{if(isDone(m))return;if((m.dataset.solve&&isSolved(m))||(m.dataset.pass&&prog[day]&&prog[day].passed)){G.done[id(m)]=Date.now();learn(id(m),true)}});

 function drawTrack(){
  track.innerHTML=ms.map((m,i)=>`<li><button type="button" class="${isDone(m)?'done':''}${m.dataset.boss!=null?' boss':''}"${i===cur?' aria-current="step"':''} data-i="${i}"><span class="mk" aria-hidden="true">${isDone(m)?'✓':i+1}</span><span class="mt">${m.dataset.title}</span>${isDone(m)?'<span class="vh">, done</span>':''}</button></li>`).join('');
 }
 function foot(m){
  const f=m.querySelector('.mfoot'),i=ms.indexOf(m),nx=ms[i+1];
  if(!nx){f.innerHTML='';return}
  f.innerHTML=isDone(m)?`<p class="mdone">Mission complete</p><button type="button" class="go">Next: ${nx.dataset.title}</button>`:`<button type="button" class="mskip">Skip for now</button>`;
  f.querySelector('button').addEventListener('click',()=>show(i+1,true));
 }
 function show(i,focus){
  cur=i;ms.forEach((m,k)=>{m.hidden=k!==i});drawTrack();foot(ms[i]);
  if(focus){const h=ms[i].querySelector('h2,h3');h.tabIndex=-1;h.focus({preventScroll:true});box.scrollIntoView({behavior:'instant'})}
 }
 function complete(m,clean){
  if(!isDone(m)){G.done[id(m)]=Date.now();learn(id(m),clean);save();markToday()}
  drawTrack();foot(m);
 }
 track.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i,true)});

 ms.forEach(m=>{
  m.insertAdjacentHTML('beforeend','<div class="mfoot"></div>');
  const play=m.querySelector('[data-play]'),after=m.querySelector('.after'),lock=m.querySelector('[data-lock]');
  if(after)after.hidden=!isDone(m);
  if(play)PLAYS[play.dataset.play](play,clean=>{
   if(after&&after.hidden)after.hidden=false;
   if(!lock)complete(m,clean);
  });
  if(lock)question(lock,LOCKS[lock.dataset.lock],clean=>complete(m,clean));
 });
 document.addEventListener('dsa30:solved',e=>{markToday();ms.filter(m=>m.dataset.solve&&m.dataset.solve.split(',').includes(e.detail)).forEach(m=>complete(m,true))});
 document.addEventListener('dsa30:passed',e=>{if(String(e.detail)===day)ms.filter(m=>m.dataset.pass).forEach(m=>complete(m,true))});

 const first=ms.findIndex(m=>!isDone(m));
 save();show(first<0?0:first);
 decks.push(el=>{const m=el.closest('.mission'),i=ms.indexOf(m);if(i>=0&&i!==cur)show(i)});
}
/* One question. A wrong pick says why and stays open, so the learner always ends on the right answer. */
function question(box,q,done){
 let clean=true;
 box.classList.add('lock');
 box.innerHTML=`<p class="lq">${q.q}</p>${q.code?`<pre>${q.code}</pre>`:''}<div class="lo">${shuffle(q.o.map((t,i)=>({t,i}))).map(o=>`<button type="button" data-i="${o.i}">${o.t}</button>`).join('')}</div><p class="lw" role="status"></p>`;
 const w=box.querySelector('.lw');
 box.querySelectorAll('.lo button').forEach(b=>b.addEventListener('click',()=>{
  if(box.classList.contains('ok'))return;
  const i=+b.dataset.i,ok=i===0;
  w.innerHTML=(ok?'<b>Right.</b> ':'<b>Not quite.</b> ')+q.w[i];
  if(ok){b.classList.add('yes');box.classList.add('ok');done(clean)}else{b.classList.add('no');b.disabled=true;clean=false;box.querySelector('.lo button:not(:disabled)').focus({preventScroll:true})}
 }));
}

document.addEventListener('dsa30:passed',markToday);
document.querySelectorAll('.missions[data-day]').forEach(mount);
drawHome();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawHome()});
/* app.js calls this before it scrolls to something inside a day */
window.DSA30_GAME={reveal:el=>decks.forEach(f=>f(el))};
})();
