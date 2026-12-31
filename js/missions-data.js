/* What each mission shows. missions.js runs it; see README.md, "Missions".
   DSA30_SKILLS  the strength meters
   DSA30_CARDS   review cards. mission: finishing it adds the card. Never change an id: progress is stored under it
   DSA30_LOCKS   the question that finishes a mission. The first option is the right one; w explains each option
   DSA30_PLAYS   the puzzles. Each gets its box and calls done(clean) when finished; clean means no wrong moves */
(function () {
'use strict';
window.DSA30_SKILLS={ends:'Two pointers: opposite ends',same:'Two pointers: same direction',scale:'Scaling up and out'};

window.DSA30_CARDS=[
 {id:'3-dict',mission:'3-pair',skill:'ends',q:'You need two numbers that add up to a target. When do two pointers beat a dict?',a:'<p>When the list is already sorted. Two pointers then need O(1) extra space, and the dict needs O(n). If the list isn\'t sorted, use the dict: sorting costs O(n log n) and loses the original positions.</p>'},
 {id:'3-palin',mission:'3-pair',skill:'ends',q:'Valid Palindrome: where do the two pointers start, and when do they stop?',a:'<p>L starts at the first letter and R at the last. Skip anything that isn\'t a letter or digit, compare in lowercase, and move both inward. Stop when L ≥ R.</p>'},
 {id:'3-wall',mission:'3-water',skill:'ends',q:'Container With Most Water: which wall do you move, and why?',a:'<p>The shorter one. It caps the water. Moving the taller wall keeps that cap and loses width, so the water can only go down.</p>'},
 {id:'3-3sum',mission:'3-spot',skill:'ends',q:'How do you solve 3Sum, and what does it cost?',a:'<p>Sort, fix one number, then close in from both ends for the other two. That\'s an O(n) loop with an O(n) scan inside, so "O of n squared".</p>'},
 {id:'3-write',mission:'3-zeroes',skill:'same',q:'Move Zeroes: what is always true of everything to the left of <code>write</code>?',a:'<p>It\'s all finished non-zero numbers, in their original order. A fact that stays true on every step is called an <strong>invariant</strong>.</p>'},
 {id:'3-dupes',mission:'3-zeroes',skill:'same',q:'Remove duplicates from a sorted list, in place: when do you keep <code>nums[read]</code>?',a:'<p>When it differs from the last number you kept, <code>nums[write - 1]</code>. Equal numbers sit together because the list is sorted.</p>'},
 {id:'3-db',mission:'3-shop',skill:'scale',q:'Why is a database harder to scale out than app servers?',a:'<p>App servers hold no data, so any copy will do. Database copies must stay in sync, and every write has to reach the right place.</p>'},
 {id:'3-spof',mission:'3-shop',skill:'scale',q:'What is a single point of failure? Name one.',a:'<p>One part that takes the whole system down when it fails. One big server is one. So is a load balancer with no backup.</p>'},
 {id:'3-auto',mission:'3-shop',skill:'scale',q:'Traffic is five times higher every evening and quiet at night. What do you use, and what does it need?',a:'<p>Autoscaling: add servers when CPU or traffic climbs, remove them when it drops. It only works if the servers are stateless.</p>'},
 {id:'3-up',mission:'3-shop',skill:'scale',q:'When is scaling up the right call?',a:'<p>Early on, when one machine is plenty and simple is better. Also for a database, where a bigger machine puts off the hard work of sharding.</p>'}
];

window.DSA30_LOCKS={
 '3-pair':{q:'Now in code. Which line fills the gap?',code:'while l &lt; r:\n    s = nums[l] + nums[r]\n    if s == target:\n        return [l, r]\n    if s &gt; target:\n        <mark>  ?  </mark>\n    else:\n        l += 1',
  o:['<code>r -= 1</code>','<code>l -= 1</code>','<code>r += 1</code>'],
  w:['The sum is too big, so drop the biggest number left.','That brings back a number you already ruled out.','That moves R off the end, or back to a number you already ruled out.']},
 '3-zeroes':{q:'Stop the loop at any moment. What is always true of everything to the left of <code>write</code>?',
  o:['Finished non-zeroes, in order','Zeroes waiting to be moved','Numbers nobody has read yet'],
  w:['Interviewers love hearing this. A fact that holds on every step is called an invariant.','Zeroes end up to the right of <code>write</code>, never to the left.','<code>read</code> is always at or ahead of <code>write</code>, so those have all been read.']},
 '3-water':{q:'The left wall is 3 and the right wall is 7. You move the 7 inward by mistake. What can the water do?',
  o:['Only go down','Go up if the next wall is taller','Stay the same if the next wall is also 7'],
  w:['The 3 still caps the height, and you just lost width.','The 3 still caps the height, however tall the next wall is.','The height stays capped at 3, but the walls are now closer together.']},
 '3-shop':{q:'Which of these is safe to keep in one app server\'s memory?',
  o:['A cached copy you can rebuild','A customer\'s login session','A photo a customer just uploaded'],
  w:['Losing it costs a little time and no data.','When that server dies, or the next request lands on another one, the customer is logged out.','When that server dies, the photo is gone. Files go in object storage, such as S3.']}
};

/* ---------- Puzzles ---------- */
const PLAYS=window.DSA30_PLAYS={};
/* Shared frame: a stage to draw on, a message, choices, and a count of first-try moves.
   turn() returns {ask, choices:[[label, onPick]]}; onPick returns {ok, m}. A wrong pick changes nothing.
   turn() returns {end} when the puzzle is over. */
function frame(box,{draw,turn,reset},done){
 box.classList.add('play');
 box.innerHTML='<div class="stage"></div><p class="msg" role="status"></p><p class="pask"></p><div class="row pick"></div>';
 const $=c=>box.querySelector(c),stage=$('.stage'),msg=$('.msg'),ask=$('.pask'),row=$('.pick');
 let moves,first,missed;
 function next(){
  draw(stage);const t=turn();missed=false;
  if(t.end){
   ask.innerHTML='';msg.innerHTML=t.end+(moves?` <strong>${first} of ${moves}</strong> right first time.`:'');
   row.innerHTML='<button type="button">Play again</button>';
   row.firstChild.addEventListener('click',()=>{start();row.querySelector('button').focus()});
   done(first===moves);return;
  }
  ask.innerHTML=t.ask;
  row.innerHTML=t.choices.map(([l],i)=>`<button type="button" data-i="${i}">${l}</button>`).join('');
  row.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
   const r=t.choices[i][1]();
   msg.innerHTML=r.m;msg.className='msg '+(r.ok?'good':'bad');
   if(!r.ok){missed=true;return}
   moves++;if(!missed)first++;
   next();const f=row.querySelectorAll('button');(f[Math.min(i,f.length-1)]).focus({preventScroll:true});
  }));
 }
 function start(){moves=first=0;msg.className='msg';msg.innerHTML='';reset();next()}
 start();
}
const cells=(nums,cls,ptr)=>`<div class="arr">${nums.map((v,i)=>`<div class="cell ${cls(i)}"><div class="ptr">${ptr(i)}</div><div class="v">${v}</div></div>`).join('')}</div>`;

/* Pair that sums to 10 */
PLAYS.pair=(box,done)=>{
 const a=[1,3,4,6,8,11,15],T=10;let l,r;
 frame(box,{
  reset(){l=0;r=a.length-1},
  draw(st){const win=a[l]+a[r]===T;st.innerHTML=cells(a,i=>i===l||i===r?(win?'win':i===l?'l':'r'):i<l||i>r?'out':'',i=>i===l?'L':i===r?'R':'')},
  turn(){
   const s=a[l]+a[r];
   if(s===T)return{end:`${a[l]} + ${a[r]} = ${T}. Found it after 6 sums. Checking every pair could take 21.`};
   const big=s>T;
   return{ask:`${a[l]} + ${a[r]} = <strong>${s}</strong>. You need ${T}. Which finger moves?`,choices:[
    ['Move L right →',()=>big?{ok:false,m:`${s} is already too big, and moving L makes it bigger.`}:{ok:true,m:`Yes. ${a[l]} is too small even with the biggest number left, so it's out.${(l++,'')}`}],
    ['← Move R left',()=>big?{ok:true,m:`Yes. ${a[r]} is too big even with the smallest number left, so it's out.${(r--,'')}`}:{ok:false,m:`${s} is already too small, and moving R makes it smaller.`}]]};
  }},done);
};

/* Move Zeroes */
PLAYS.zeroes=(box,done)=>{
 let a,rd,wr;
 frame(box,{
  reset(){a=[0,4,0,7,2];rd=wr=0},
  draw(st){const end=rd>=a.length;st.innerHTML=cells(a,i=>i<wr?'done':i===rd?'cur':'',i=>[i===wr&&!end?'write':'',i===rd?'read':''].filter(Boolean).join('<br>'))},
  turn(){
   if(rd>=a.length)return{end:'The zeroes ended up at the back, and you never moved one on purpose.'};
   const v=a[rd];
   return{ask:`<code>read</code> sees <strong>${v}</strong>. What do you do?`,choices:[
    ['Skip it',()=>{if(v)return{ok:false,m:`${v} isn't a zero, so it belongs at the front.`};rd++;return{ok:true,m:'Yes. Only <code>read</code> moves on. <code>write</code> waits at the free slot.'}}],
    ['Swap it into write',()=>{if(!v)return{ok:false,m:'That puts a zero at the front. You want zeroes at the back.'};[a[wr],a[rd]]=[a[rd],a[wr]];wr++;rd++;return{ok:true,m:`Yes. ${v} is in its final place, and both pointers move on.`}}]]};
  }},done);
};

/* Container With Most Water */
PLAYS.water=(box,done)=>{
 const h=[3,8,6,2,5,7],U=19,B=178,X=i=>32+i*54;let l,r,best;
 const area=()=>(r-l)*Math.min(h[l],h[r]);
 frame(box,{
  reset(){l=0;r=h.length-1;best=0},
  draw(st){
   const on=l<r,lv=on?Math.min(h[l],h[r]):0;if(on)best=Math.max(best,area());
   st.innerHTML=`<svg viewBox="0 0 360 214" role="img" aria-label="Walls of height ${h.join(', ')}.${on?` L is at ${h[l]} and R is at ${h[r]}, holding ${area()} units of water.`:''}">`
   +(on?`<rect x="${X(l)+15}" y="${B-lv*U}" width="${X(r)-X(l)}" height="${lv*U}" fill="#2b9bd6" opacity=".45"/>`:'')
   +h.map((v,i)=>{const act=on&&(i===l||i===r);return `<rect x="${X(i)}" y="${B-v*U}" width="30" height="${v*U}" rx="3" fill="${act?'#e0115f':'currentColor'}" opacity="${act?1:.35}"/><text x="${X(i)+15}" y="${B+16}" text-anchor="middle" font-size="13" fill="currentColor">${v}</text>${act?`<text x="${X(i)+15}" y="${B+33}" text-anchor="middle" font-size="14" font-weight="700" fill="#e0115f">${i===l?'L':'R'}</text>`:''}`}).join('')
   +`<line x1="20" y1="${B}" x2="344" y2="${B}" stroke="currentColor" stroke-width="1.5"/></svg><p class="stat"><span>Best so far: <b>${best}</b></span></p>`;
  },
  turn(){
   if(l>=r)return{end:`The most water is ${best}, found in one pass.`};
   const left=h[l]<h[r],lo=left?h[l]:h[r];
   const no={ok:false,m:`That's the taller wall. The ${lo} still caps the water, and you'd lose width.`},yes=`Yes. The ${lo} was the limit, so only replacing it can help.`;
   return{ask:`Width ${r-l} × height ${lo} = <strong>${area()}</strong>. Which wall do you give up?`,choices:[
    ['Move L right →',()=>left?(l++,{ok:true,m:yes}):no],['← Move R left',()=>left?no:(r--,{ok:true,m:yes})]]};
  }},done);
};

/* Which pattern fits? */
PLAYS.spot=(box,done)=>{
 const N=['Opposite ends','Same direction','Fast and slow','Not two pointers'];
 const Q=[
  ['Does this word read the same backwards?',0,'It compares the two ends of something.'],
  ['Remove repeats from a sorted list, without a second list.',1,'"In place" is the clue: one pointer reads, one writes.'],
  ['Find two numbers in an unsorted list that add up to 9, and return their positions.',3,'Sorting would lose the positions. Use the dict from Day 2.'],
  ['Find three numbers that add up to 0.',0,'Sort first and fix one number. The other two are the puzzle from mission 1.'],
  ['Does this chain of linked nodes loop back on itself?',2,'The fast one laps the slow one if there\'s a loop. More on Day 8.']];
 const no=['Closing in from both ends needs a sorted list, or two ends to compare.','Read and write pointers are for rewriting a list in place.','Fast and slow are for linked nodes: finding the middle, or a loop.','Two pointers do fit here. Look at what the question gives you.'];
 let i;
 frame(box,{reset(){i=0},
  draw(st){st.innerHTML=i<Q.length?`<p class="spotq"><small>Problem ${i+1} of ${Q.length}</small>${Q[i][0]}</p>`:''},
  turn(){
   if(i>=Q.length)return{end:'All five sorted.'};
   const [,k,why]=Q[i];
   return{ask:'Which pattern fits?',choices:N.map((n,j)=>[n,()=>j===k?(i++,{ok:true,m:`Yes, ${n.toLowerCase()}. ${why}`}):{ok:false,m:no[j]}])};
  }},done);
};

/* Keep the shop online. Choices here have consequences instead of wrong answers. */
PLAYS.shop=(box,done)=>{
 box.classList.add('play');
 let step,good,big;
 const srv=(n,o={})=>`<span class="srv${o.big?' big':''}${o.dead?' dead':''}"></span>`.repeat(n);
 const R=[
  {rps:800,q:'Opening day: 800 requests per second. One small server handles about 1,000. What do you run?',
   see:()=>srv(1),
   o:[['One small server',1,'Good call. It copes, and simple is easier to fix.'],['Ten servers, to be safe',0,'It works, but nine of them sit idle while you pay for them.']]},
  {rps:6000,q:'A post goes viral: 6,000 requests per second. What now?',
   see:()=>srv(1),
   o:[['One machine, 6 times bigger',0,'It copes, and you changed no code. Remember this choice.',()=>{big=true}],['7 small servers and a load balancer',1,'It copes, with one server to spare. Remember this choice.',()=>{big=false}]]},
  {rps:6000,q:'A machine just died. What do your customers see?',
   see:()=>big?srv(1,{big:1,dead:1}):srv(6)+srv(1,{dead:1}),
   o:()=>[['The shop is offline',big?1:0,big?'Right. One big machine is a single point of failure. You rebuild with 7 small servers.':'Luckily not. The load balancer skips the dead server, and the other 6 can carry 6,000.'],['Almost nothing changes',big?0:1,big?'Sadly not. Your only machine is gone, so everyone is offline. You rebuild with 7 small servers.':'Right. The load balancer skips the dead server, and the other 6 can carry 6,000.']]},
  {rps:6000,q:'Customers keep getting logged out. Each server remembers only the logins it handled. How do you fix it?',
   see:()=>srv(7),
   o:[['Keep logins in one shared store',1,'Good call. Now any server can take any request. That is what <strong>stateless</strong> means.'],['Always send a customer to the same server',0,'That hides it for a while. When that server dies, all its customers are logged out.']]},
  {rps:6000,q:'The servers are fine, but your one database is slow. What do you try first?',
   see:()=>srv(7),
   o:[['A bigger database machine',1,'Good call. It buys time without changing how your data is stored.'],['Split the data across 10 databases',0,'You may need that one day. It\'s a lot of work and risk, so try a bigger machine first.']]}];
 function start(){step=good=0;big=false;round()}
 function round(){
  if(step>=R.length){
   box.innerHTML=`<p class="spotq"><small>The shop survived</small>${good} of ${R.length} good calls</p><div class="row"><button type="button">Play again</button></div>`;
   box.querySelector('button').addEventListener('click',()=>{start();box.querySelector('button').focus()});
   done(good>=4);return;
  }
  const t=R[step],opts=typeof t.o==='function'?t.o():t.o;
  box.innerHTML=`<div class="fleet" aria-hidden="true">${t.see()}</div><p class="spotq"><small>Round ${step+1} of ${R.length} · ${t.rps.toLocaleString('en-US')} requests per second</small>${t.q}</p><p class="msg" role="status"></p><div class="row pick">${opts.map(([l])=>`<button type="button">${l}</button>`).join('')}</div>`;
  const row=box.querySelector('.row'),msg=box.querySelector('.msg');
  row.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
   const [,ok,why,then]=opts[i];good+=ok;if(then)then();
   msg.className='msg '+(ok?'good':'bad');msg.innerHTML=why;
   if(step===1){msg.className='msg';box.querySelector('.fleet').innerHTML=big?srv(1,{big:1}):srv(7)}
   if(step===0&&!ok)box.querySelector('.fleet').innerHTML=srv(10);
   row.innerHTML=`<button type="button" class="go">${step===R.length-1?'See how you did':'Next round'}</button>`;
   row.firstChild.addEventListener('click',()=>{step++;round();const n=box.querySelector('.row button');if(n)n.focus({preventScroll:true})});
   row.firstChild.focus({preventScroll:true});
  }));
 }
 start();
};
})();
