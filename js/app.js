/* 30-day DSA and system design: page behaviour */
(function () {
'use strict';

/* Label table cells on narrow screens */
function labelCells(){for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}
labelCells();
const cellObserver=new MutationObserver(labelCells);
cellObserver.observe(document.body,{childList:true,subtree:true});

const plan=[
["Week 1","Core patterns. Free for everyone",[
["Big-O","The map of a web app"],["Arrays and hashing","Latency and estimates"],["Two pointers","Scaling up vs out"],["Sliding window","Load balancers"],["Stack","Caching"],["Binary search","CDNs"],["Review: 10 mixed problems","Design: URL shortener",1]]],
["Week 2","Trees and linked data",[
["Linked lists","SQL vs NoSQL"],["Trees: depth-first","Database indexes"],["Trees: breadth-first","Replication"],["Binary search trees","Sharding"],["Heaps and top-K","CAP and consistency"],["Tries","Consistent hashing"],["Review: 10 mixed problems","Design: rate limiter",1]]],
["Week 3","Graphs and search",[
["Graphs: BFS and DFS","Message queues"],["Topological sort","Pub/sub and events"],["Union-find","API design"],["Backtracking","Rate-limit algorithms"],["Dijkstra","Auth and sessions"],["Intervals and greedy","Monitoring and logs"],["Review: 10 mixed problems","Design: news feed",1]]],
["Week 4","Dynamic programming and mocks",[
["DP: 1D","Search and typeahead"],["DP: 1D, harder","Object storage"],["DP: 2D grids","WebSockets and real-time"],["DP: strings","Design: chat app"],["Bits and math","Design: live price ticker"],["Mock DSA interview","Design: payments"],["Mock DSA interview","Framework drill"],["Fix weak spots","Fix weak spots",1],["Full mock interview","Full mock interview",1]]]
];
const ready=new Set([1,2,3,4]);
const FREE_DAYS=7;   // days 1-7 are the free week; later days point to the waitlist
let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem('dsa30-done')||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem('dsa30-done',JSON.stringify([...done]))}catch(e){}};
const weeks=document.getElementById('weeks');
function drawPlan(){
 let n=0;
 weeks.innerHTML=plan.map(([w,sub,days])=>`<div class="week"><div class="wl">${w}<small>${sub}</small></div><div class="days">${days.map(([d,s,rev])=>{n++;const soon=n>FREE_DAYS;const cls=['day',ready.has(n)?'ready':'',soon?'soon':'',rev?'review':'',done.has(n)?'done':''].join(' ');const link=ready.has(n)?'#day-'+n:soon?'#waitlist':'';const tagn=link?'a':'div';const href=link?` href="${link}"`:'';return `<${tagn} class="${cls}"${href}><b>Day ${n}</b><div class="d">${d}</div><div class="s">${s}</div></${tagn}>`}).join('')}</div></div>`).join('');
 document.getElementById('progTxt').textContent=`${done.size} of 30 days done`;
 document.getElementById('progFill').style.width=(done.size/30*100)+'%';
}
document.querySelectorAll('[data-day]').forEach(cb=>{
 const d=+cb.dataset.day;cb.checked=done.has(d);
 cb.addEventListener('change',()=>{cb.checked?done.add(d):done.delete(d);save();drawPlan()});
});
drawPlan();

/* Big-O race */
const fns=[["O(1)",n=>1,"#2bb673"],["O(log n)",n=>Math.max(1,Math.log2(n)),"#2b9bd6"],["O(n)",n=>n,"#2453d6"],["O(n log n)",n=>n*Math.max(1,Math.log2(n)),"#8a4fd6"],["O(n²)",n=>n*n,"#e0115f"],["O(2ⁿ)",n=>Math.pow(2,n),"#b00b3c"]];
const race=document.getElementById('race'),sl=document.getElementById('nSlider'),nVal=document.getElementById('nVal');
const fmtN=x=>x>=1e15?x.toExponential(1).replace('e+',' × 10^'):Math.round(x).toLocaleString();
function fmtT(ops){const s=ops/1e7;if(!isFinite(s)||s>3.15e7*1e6)return'longer than the universe';if(s<1e-3)return'instant';if(s<1)return Math.round(s*1000)+' ms';if(s<60)return s.toFixed(1)+' s';if(s<3600)return Math.round(s/60)+' min';if(s<86400)return Math.round(s/3600)+' hours';if(s<3.15e7)return Math.round(s/86400)+' days';return Math.round(s/3.15e7).toLocaleString()+' years'}
race.innerHTML=fns.map(([l],i)=>`<div class="rr"><span class="lab">${l}</span><div class="trk"><div class="bar" id="rb${i}"></div></div><span class="val" id="rv${i}"></span></div>`).join('');
function drawRace(){
 const n=Math.max(1,Math.round(Math.pow(10,sl.value/100*6)));
 nVal.textContent=n.toLocaleString();
 fns.forEach(([l,f,c],i)=>{
  const ops=f(n);const w=ops>1e18?100:Math.max(1.5,Math.log10(ops+1)/18*100);
  const b=document.getElementById('rb'+i);b.style.width=w+'%';b.style.background=c;
  document.getElementById('rv'+i).innerHTML=(ops>1e18?'huge':fmtN(ops))+`<small>${fmtT(ops)}</small>`;
 });
}
sl.addEventListener('input',drawRace);drawRace();

/* Hash table */
const NB=8;const table=Array.from({length:NB},()=>[]);
const hsum=k=>[...k].reduce((a,c)=>a+c.charCodeAt(0),0);
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bucketsEl=document.getElementById('buckets'),hMsg=document.getElementById('hMsg'),hKey=document.getElementById('hKey');
function drawBuckets(on=-1,hit=''){
 bucketsEl.innerHTML=table.map((b,i)=>`<div class="bk${i===on?' on':''}"><span class="i">${i}</span><div class="chain">${b.map(k=>`<span class="chip${k===hit?' hit':''}">${esc(k)}</span>`).join('')}</div></div>`).join('');
}
function insert(k,quiet){
 const s=hsum(k),i=s%NB;
 if(!table[i].includes(k))table[i].push(k);
 if(!quiet){drawBuckets(i,k);hMsg.innerHTML=`<code>${esc(k)}</code>: letters add up to ${s}, and ${s} % 8 = <strong>${i}</strong>. `+(table[i].length>1?`Bucket ${i} now holds ${table[i].length} keys, so that's a collision.`:'One jump, straight in.')}
}
['apple','kiwi','mango','grape'].forEach(k=>insert(k,true));drawBuckets();
document.getElementById('hIns').addEventListener('click',()=>{const k=hKey.value.trim().slice(0,20);if(k)insert(k)});
document.getElementById('hFind').addEventListener('click',()=>{
 const k=hKey.value.trim().slice(0,20);if(!k)return;const s=hsum(k),i=s%NB;const found=table[i].includes(k);
 drawBuckets(i,found?k:'');
 hMsg.innerHTML=`Hash <code>${esc(k)}</code> to bucket ${i}, then check only the ${table[i].length} key${table[i].length===1?'':'s'} there. `+(found?'<strong>Found it.</strong> The other 7 buckets were never touched.':'<strong>Not there</strong>, and we only had to look in one bucket to know.');
});
hKey.addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('hIns').click()});

/* Two Sum stepper */
const nums=[3,8,4,5,1],T=9;let ti=-1,seen={},win=null;
const arrEl=document.getElementById('tsArr'),seenEl=document.getElementById('tsSeen'),tsMsg=document.getElementById('tsMsg');
function drawTS(){
 arrEl.innerHTML=nums.map((v,i)=>{let c='cell';if(win&&win.includes(i))c+=' win';else if(i===ti)c+=' cur';else if(i<ti)c+=' past';return `<div class="${c}"><div class="v">${v}</div><div class="ix">i=${i}</div></div>`}).join('');
 const ks=Object.keys(seen);
 seenEl.innerHTML=ks.length?ks.map(k=>`<span class="chip${win&&seen[k]===win[0]?' hit':''}">${k}: ${seen[k]}</span>`).join(''):'<span class="note">empty</span>';
}
document.getElementById('tsStep').addEventListener('click',()=>{
 if(win||ti>=nums.length-1)return;
 ti++;const x=nums[ti],need=T-x;
 if(need in seen){win=[seen[need],ti];tsMsg.innerHTML=`x = ${x}, need 9 − ${x} = <strong>${need}</strong>. It's in seen at index ${seen[need]}! Answer: <strong>[${seen[need]}, ${ti}]</strong>, found in one pass.`}
 else{tsMsg.innerHTML=`x = ${x}, need 9 − ${x} = <strong>${need}</strong>. Not in seen yet, so store ${x} → ${ti} and move on.`;seen[x]=ti}
 drawTS();
});
document.getElementById('tsReset').addEventListener('click',()=>{ti=-1;seen={};win=null;tsMsg.textContent='Press Step to start.';drawTS()});
drawTS();

/* Latency */
const lat=[["Read from memory (RAM)",100e-9],["SSD random read",100e-6],["Round trip, same data centre",500e-6],["Redis call over the network",1e-3],["Simple database query",5e-3],["Hard disk seek",10e-3],["Round trip, US to Europe",150e-3]];
lat.sort((a,b)=>a[1]-b[1]);
const fmtL=s=>s<1e-6?Math.round(s*1e9)+' ns':s<1e-3?Math.round(s*1e6)+' µs':Math.round(s*1e3)+' ms';
const lmin=Math.log10(50e-9),lmax=Math.log10(200e-3);
document.getElementById('lat').innerHTML=lat.map(([l,s])=>`<div class="lr${s>=0.1?' far':''}"><span>${l}</span><div class="trk"><div class="bar" style="width:${Math.max(3,(Math.log10(s)-lmin)/(lmax-lmin)*100)}%"></div></div><span class="val">${fmtL(s)}</span></div>`).join('');

/* QPS calc */
const cD=document.getElementById('cDau'),cR=document.getElementById('cReq'),cP=document.getElementById('cPeak');
function calc(){
 const avg=(+cD.value||0)*(+cR.value||0)/86400,peak=avg*(+cP.value||1);
 document.getElementById('oAvg').textContent=Math.round(avg).toLocaleString();
 document.getElementById('oPeak').textContent=Math.round(peak).toLocaleString();
 const servers=Math.max(1,Math.ceil(peak/1000));
 document.getElementById('oSay').innerHTML=`At about 1,000 requests per second per server, that's <strong>${servers} app server${servers>1?'s':''}</strong> at peak, plus at least one spare so a crash doesn't take you down.`;
}
[cD,cR,cP].forEach(e=>e.addEventListener('input',calc));calc();

/* Say-it buttons: speak the pronunciation with the browser's voice */
const spk='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.5a6 6 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const canSpeak='speechSynthesis' in window;
document.querySelectorAll('button.say').forEach(b=>{
 b.insertAdjacentHTML('afterbegin',spk);
 b.setAttribute('aria-label','Hear: '+b.dataset.say);
 if(!canSpeak){b.title='Your browser has no speech voice; read the words instead';return}
 b.addEventListener('click',()=>{
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(b.dataset.say);u.lang='en-US';u.rate=0.9;
  document.querySelectorAll('button.say.on').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');u.onend=u.onerror=()=>b.classList.remove('on');
  speechSynthesis.speak(u);
 });
});

/* Day 3: two pointers on a sorted array */
const tpNums=[1,3,4,6,8,11,15],tpT=10;let tpL,tpR,tpDone,tpN;
const tpArr=document.getElementById('tpArr'),tpMsg=document.getElementById('tpMsg'),tpCount=document.getElementById('tpCount');
function tpDraw(win){
 tpArr.innerHTML=tpNums.map((v,i)=>{let c='cell';if(win&&(i===tpL||i===tpR))c+=' win';else if(i===tpL)c+=' l';else if(i===tpR)c+=' r';if(i<tpL||i>tpR)c+=' out';const p=i===tpL&&i===tpR?'L R':i===tpL?'L':i===tpR?'R':'';return `<div class="${c}"><div class="ptr">${p}</div><div class="v">${v}</div><div class="ix">i=${i}</div></div>`}).join('');
 tpCount.textContent=tpN;
}
function tpReset(){tpL=0;tpR=tpNums.length-1;tpDone=false;tpN=0;tpMsg.textContent='L starts at the smallest number, R at the biggest. Press Step.';tpDraw(false)}
document.getElementById('tpStep').addEventListener('click',()=>{
 if(tpDone||tpL>=tpR)return;
 const a=tpNums[tpL],b=tpNums[tpR],s=a+b;tpN++;
 if(s===tpT){tpDone=true;tpMsg.innerHTML=`${a} + ${b} = <strong>${s}</strong>. Found it: indices [${tpL}, ${tpR}], after only ${tpN} sums.`;tpDraw(true);return}
 if(s>tpT){tpMsg.innerHTML=`${a} + ${b} = ${s}, <strong>too big</strong>. ${b} is too big even with the smallest number left, so drop it: R moves left.`;tpR--}
 else{tpMsg.innerHTML=`${a} + ${b} = ${s}, <strong>too small</strong>. ${a} is too small even with the biggest number left, so drop it: L moves right.`;tpL++}
 tpDraw(false);
});
document.getElementById('tpReset').addEventListener('click',tpReset);tpReset();

/* Day 3: container with most water */
const cwH=[1,8,6,2,5,4,8,3,7];let cwL,cwR,cwBest,cwStarted;
const cwSvg=document.getElementById('cwSvg'),cwMsg=document.getElementById('cwMsg');
const cwX=i=>24+i*38,cwU=19,cwBase=178;
function cwDraw(){
 let h='';
 if(cwStarted&&cwL<cwR){const lv=Math.min(cwH[cwL],cwH[cwR]);h+=`<rect x="${cwX(cwL)+14}" y="${cwBase-lv*cwU}" width="${cwX(cwR)-cwX(cwL)}" height="${lv*cwU}" fill="#2b9bd6" opacity=".45"/>`}
 cwH.forEach((v,i)=>{
  const act=cwStarted&&(i===cwL||i===cwR);
  h+=`<rect x="${cwX(i)}" y="${cwBase-v*cwU}" width="28" height="${v*cwU}" rx="3" fill="${act?'#e0115f':'currentColor'}" opacity="${act?1:.35}"/>`;
  h+=`<text x="${cwX(i)+14}" y="${cwBase+16}" text-anchor="middle" font-size="12" fill="currentColor">${v}</text>`;
  if(act)h+=`<text x="${cwX(i)+14}" y="${cwBase+32}" text-anchor="middle" font-size="13" font-weight="700" fill="#e0115f">${i===cwL?'L':'R'}</text>`;
 });
 h+=`<line x1="16" y1="${cwBase}" x2="356" y2="${cwBase}" stroke="currentColor" stroke-width="1.5"/>`;
 cwSvg.innerHTML=h;
}
function cwReset(){cwL=0;cwR=cwH.length-1;cwBest=0;cwStarted=false;cwMsg.textContent='Press Step to measure the first pair.';document.getElementById('cwNow').textContent='0';document.getElementById('cwBest').textContent='0';cwDraw()}
document.getElementById('cwStep').addEventListener('click',()=>{
 if(cwL>=cwR){cwMsg.innerHTML=`The pointers met. The answer is <strong>${cwBest}</strong>, found in one pass: O(n), said "O of n".`;return}
 if(!cwStarted){cwStarted=true}
 const w=cwR-cwL,lv=Math.min(cwH[cwL],cwH[cwR]),area=w*lv;
 cwBest=Math.max(cwBest,area);
 document.getElementById('cwNow').textContent=area;document.getElementById('cwBest').textContent=cwBest;
 cwDraw();
 const moveL=cwH[cwL]<cwH[cwR];
 cwMsg.innerHTML=`Width ${w} × height ${lv} = <strong>${area}</strong>. `+(moveL?`Left wall (${cwH[cwL]}) is shorter, so L moves right.`:cwH[cwL]===cwH[cwR]?`Walls are equal, so either can move; R moves left.`:`Right wall (${cwH[cwR]}) is shorter, so R moves left.`);
 moveL?cwL++:cwR--;
});
document.getElementById('cwReset').addEventListener('click',cwReset);cwReset();

/* Day 3: scale up vs scale out */
const scR=document.getElementById('scRps'),scVal=document.getElementById('scVal');
function scDraw(){
 const rps=Math.round(Math.pow(10,2+scR.value/100*3.3)/100)*100||100;
 scVal.textContent=rps.toLocaleString();
 const need=Math.max(1,Math.ceil(rps/1000)),shown=Math.min(need,60);
 document.getElementById('scFleet').innerHTML='<span class="srv"></span>'.repeat(shown)+(need>shown?`<span class="note" style="align-self:center">+${(need-shown).toLocaleString()} more</span>`:'')+'<span class="srv spare" title="spare"></span>';
 document.getElementById('scOut').innerHTML=`<strong>${need} server${need>1?'s':''} plus 1 spare.</strong> If one crashes you lose ${(p=>p<10?p.toFixed(1):Math.round(p))(100/(need+1))}% of capacity, and the spare covers it.`;
 const mult=rps/1000;
 document.getElementById('scUp').innerHTML=mult<=1?'One small server is enough. Scaling up is the simple choice here, but you have no backup.':mult<=32?`One machine about <strong>${Math.ceil(mult)}× bigger</strong> than a small server. It works, but if it crashes, <span class="bad">100% of traffic fails</span>.`:`<span class="bad">No single machine is this big.</span> You'd need about ${Math.ceil(mult)}× a small server; past about 32× you have to scale out.`;
}
scR.addEventListener('input',scDraw);scDraw();

/* Day 4: fixed sliding window, biggest sum of 3 */
const fwN=[2,1,5,1,3,2,9,1],fwK=3;let fwS,fwSum,fwBest;
const fwArr=document.getElementById('fwArr'),fwMsg=document.getElementById('fwMsg');
function fwDraw(moved){
 fwArr.innerHTML=fwN.map((v,i)=>{let c='cell';const inW=i>=fwS&&i<fwS+fwK;if(inW)c+=' in';if(moved&&i===fwS+fwK-1)c+=' add';if(moved&&i===fwS-1)c+=' drop';const p=i===fwS?'L':i===fwS+fwK-1?'R':'';return `<div class="${c}"><div class="ptr">${p}</div><div class="v">${v}</div><div class="ix">i=${i}</div></div>`}).join('');
 document.getElementById('fwSum').textContent=fwSum;document.getElementById('fwBest').textContent=fwBest;
}
function fwReset(){fwS=0;fwSum=fwN.slice(0,fwK).reduce((a,b)=>a+b,0);fwBest=fwSum;fwMsg.textContent=`The first window is 2 + 1 + 5 = ${fwSum}. Press Slide.`;fwDraw(false)}
document.getElementById('fwStep').addEventListener('click',()=>{
 if(fwS+fwK>=fwN.length){fwMsg.innerHTML=`The window reached the end. Best sum: <strong>${fwBest}</strong>, using one addition and one subtraction per slide.`;return}
 const out=fwN[fwS],inn=fwN[fwS+fwK];fwS++;const old=fwSum;fwSum=old+inn-out;const better=fwSum>fwBest;fwBest=Math.max(fwBest,fwSum);
 fwMsg.innerHTML=`${old} + ${inn} (entering) − ${out} (leaving) = <strong>${fwSum}</strong>.`+(better?' A new best!':'');
 fwDraw(true);
});
document.getElementById('fwReset').addEventListener('click',fwReset);fwReset();

/* Day 4: variable sliding window, longest run with no repeated letter */
const vwS='abcbdeaf';let vwL,vwR,vwSet,vwBest;
const vwArr=document.getElementById('vwArr'),vwMsg=document.getElementById('vwMsg');
function vwDraw(){
 vwArr.innerHTML=[...vwS].map((ch,i)=>{let c='cell chr';if(i>=vwL&&i<vwR)c+=' in';else if(i<vwL)c+=' out';if(i===vwR)c+=' head';const p=[i===vwL?'tail':'',i===vwR?'head':''].filter(Boolean).join(' ');return `<div class="${c}"><div class="ptr">${p}</div><div class="v">${ch}</div><div class="ix">${i}</div></div>`}).join('');
 document.getElementById('vwSet').innerHTML=vwSet.size?[...vwSet].map(c=>`<span class="chip">${c}</span>`).join(''):'<span class="note">empty</span>';
 document.getElementById('vwLen').textContent=vwR-vwL;document.getElementById('vwBest').textContent=vwBest;
}
function vwReset(){vwL=0;vwR=0;vwSet=new Set();vwBest=0;vwMsg.textContent='Press Step. Each press is one move of the head or the tail.';vwDraw()}
document.getElementById('vwStep').addEventListener('click',()=>{
 if(vwR>=vwS.length){vwMsg.innerHTML=`Done. The longest stretch is <strong>${vwBest}</strong> letters. The head moved ${vwS.length} times and the tail ${vwL} times: O(n).`;return}
 const ch=vwS[vwR];
 if(vwSet.has(ch)){const drop=vwS[vwL];vwSet.delete(drop);vwL++;vwMsg.innerHTML=`"${ch}" is already in the window, so the rule is broken. The tail moves up and drops "${drop}".`}
 else{vwSet.add(ch);vwR++;const len=vwR-vwL,better=len>vwBest;vwBest=Math.max(vwBest,len);vwMsg.innerHTML=`"${ch}" is new. The head moves on; the window "${vwS.slice(vwL,vwR)}" has length ${len}.`+(better?' A new best!':'')}
 vwDraw();
});
document.getElementById('vwReset').addEventListener('click',vwReset);vwReset();

/* Day 4: load balancer routing rules */
const lbWork=[3,6,2,5,8,3,2,6,4,7,2,5,6,3,4,5];
const lbIPs=['10.0.0.7','10.0.0.12','10.0.0.31','10.0.0.44','10.0.0.58'];
let lbAlg='rr',lbSrv,lbCount,lbRR,lbLast;
const lbRows=document.getElementById('lbRows'),lbMsg=document.getElementById('lbMsg'),lbKill=document.getElementById('lbKill');
function lbReset(){lbSrv=[{n:'A',spd:2,w:2,up:true,act:[],done:0},{n:'B',spd:2,w:2,up:true,act:[],done:0},{n:'C',spd:1,w:1,up:true,act:[],done:0}];lbCount=0;lbRR=0;lbLast=-1;lbKill.textContent='Crash server B';lbMsg.textContent='Pick a rule, then send requests.';lbDraw()}
function lbDraw(){
 lbRows.innerHTML=lbSrv.map((s,i)=>`<div class="lbr${s.up?'':' down'}"><div><b>Server ${s.n}</b><small>${s.spd<2?'half speed':'full speed'}</small></div><div class="q" aria-label="${s.act.length} requests in progress">${s.up?s.act.map((r,j)=>`<i class="${i===lbLast&&j===s.act.length-1?'new':''}" style="width:${Math.max(6,Math.ceil(r)*6)}px" title="${Math.ceil(r)} units of work left"></i>`).join(''):''}</div><div class="h"><b>${s.act.length}</b>in progress</div></div>`).join('');
}
function lbPick(up,ip){
 if(lbAlg==='rr'){const s=up[lbRR%up.length];lbRR++;return [s,'its turn in the rotation']}
 if(lbAlg==='wrr'){const seq=[];up.forEach(s=>{for(let k=0;k<s.w;k++)seq.push(s)});const s=seq[lbRR%seq.length];lbRR++;return [s,`weights A 2, B 2, C 1`]}
 if(lbAlg==='lc'){let s=up[0];up.forEach(x=>{if(x.act.length<s.act.length)s=x});return [s,`it had the fewest in progress (${s.act.length})`]}
 const h=[...ip].reduce((a,c)=>a+c.charCodeAt(0),0);const s=up[h%up.length];return [s,`hash(${ip}) % ${up.length} servers = ${h%up.length}`];
}
function lbSend(){
 lbSrv.forEach(s=>{if(!s.up)return;let budget=s.spd;while(budget>0&&s.act.length){const take=Math.min(budget,s.act[0]);s.act[0]-=take;budget-=take;if(s.act[0]<=0){s.act.shift();s.done++}}});
 const up=lbSrv.filter(s=>s.up);
 const ip=lbIPs[lbCount%lbIPs.length],work=lbWork[lbCount%lbWork.length];lbCount++;
 const [s,why]=lbPick(up,ip);s.act.push(work);lbLast=lbSrv.indexOf(s);
 return `Request ${lbCount} from ${ip} (${work} units of work) went to <strong>server ${s.n}</strong>: ${why}.`;
}
document.querySelectorAll('.lbAlg').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.lbAlg').forEach(x=>x.classList.toggle('go',x===b));
 lbAlg=b.dataset.alg;const keep=!lbSrv[1].up;lbReset();if(keep){lbSrv[1].up=false;lbKill.textContent='Restart server B';lbDraw()}
 lbMsg.textContent=`Rule: ${b.textContent}. Send some requests.`;
}));
document.getElementById('lbOne').addEventListener('click',()=>{lbMsg.innerHTML=lbSend();lbDraw()});
document.getElementById('lbTen').addEventListener('click',()=>{let m='';for(let i=0;i<10;i++)m=lbSend();const c=lbSrv[2];lbMsg.innerHTML=m+(c.up&&c.act.length>=Math.max(...lbSrv.filter(s=>s.n!=='C'&&s.up).map(s=>s.act.length),0)+2?(lbAlg==='hash'?' IP hash sends each client to a fixed server, and here several clients hash to the slow server C, so it gets swamped.':' Notice the queue building up on the slow server C.'):'');lbDraw()});
lbKill.addEventListener('click',()=>{
 const b=lbSrv[1];
 if(b.up){const lost=b.act.length;b.up=false;b.act=[];lbKill.textContent='Restart server B';lbMsg.innerHTML=`Server B crashed. Its health check fails, so new requests skip it.`+(lost?` The ${lost} request${lost>1?'s':''} it was handling failed; clients would retry.`:'')+(lbAlg==='hash'?' With IP hash, clients that were on B now land on different servers.':'')}
 else{b.up=true;lbKill.textContent='Crash server B';lbMsg.textContent='Server B passes its health checks again and is back in rotation.'}
 lbDraw();
});
document.getElementById('lbReset').addEventListener('click',lbReset);lbReset();

/* Waitlist form: posts to the endpoint set in js/config.js */
const wlForm=document.getElementById('wlForm');
if(wlForm){
 const endpoint=((window.DSA30_CONFIG||{}).waitlistEndpoint||'').trim();
 const wlMsg=document.getElementById('wlMsg'),wlBtn=document.getElementById('wlBtn'),wlEmail=document.getElementById('wlEmail');
 const say=(t,cls)=>{wlMsg.textContent=t;wlMsg.className='wl-msg'+(cls?' '+cls:'')};
 let joined=false;
 try{joined=localStorage.getItem('dsa30-waitlist')==='1'}catch(e){}
 if(joined)say("You're on the waitlist. We'll email you when Days 8 to 30 open.",'ok');
 wlForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const email=wlEmail.value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){say('Please enter a valid email address.','err');wlEmail.focus();return}
  if(!/^https:\/\//.test(endpoint)){say("Sign-ups aren't open yet. Please check back soon.",'err');return}
  wlBtn.disabled=true;wlBtn.textContent='Joining…';say('');
  try{
   const res=await fetch(endpoint,{method:'POST',body:new FormData(wlForm),headers:{Accept:'application/json'}});
   if(!res.ok)throw new Error('status '+res.status);
   wlForm.reset();
   try{localStorage.setItem('dsa30-waitlist','1')}catch(e){}
   say("You're on the list. We'll email you when Days 8 to 30 open.",'ok');
  }catch(err){
   say("That didn't go through. Check your connection and try again.",'err');
  }finally{
   wlBtn.disabled=false;wlBtn.textContent='Join the waitlist';
  }
 });
}

/* Copy buttons */
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
 const pre=b.closest('.codebox').querySelector('pre');
 try{await navigator.clipboard.writeText(pre.textContent);b.textContent='Copied'}catch(e){b.textContent='Select and copy'}
 setTimeout(()=>b.textContent='Copy',1600);
}));
})();
