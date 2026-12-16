/* 30-day DSA and system design: page behaviour */
(function () {
'use strict';

/* Label table cells on narrow screens */
function labelCells(){for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}
labelCells();
const cellObserver=new MutationObserver(labelCells);
cellObserver.observe(document.body,{childList:true,subtree:true});

const plan=[
["Week 1","Core patterns",[
["Big-O","The map of a web app"],["Arrays and hashing","Latency and estimates"],["Two pointers","Scaling up vs out"],["Sliding window","Load balancers"],["Stack","Caching"],["Binary search","CDNs"],["Review: 10 mixed problems","Design: URL shortener",1]]],
["Week 2","Trees and linked data",[
["Linked lists","SQL vs NoSQL"],["Trees: depth-first","Database indexes"],["Trees: breadth-first","Replication"],["Binary search trees","Sharding"],["Heaps and top-K","CAP and consistency"],["Tries","Consistent hashing"],["Review: 10 mixed problems","Design: rate limiter",1]]],
["Week 3","Graphs and search",[
["Graphs: BFS and DFS","Message queues"],["Topological sort","Pub/sub and events"],["Union-find","API design"],["Backtracking","Rate-limit algorithms"],["Dijkstra","Auth and sessions"],["Intervals and greedy","Monitoring and logs"],["Review: 10 mixed problems","Design: news feed",1]]],
["Week 4","Dynamic programming and mocks",[
["DP: 1D","Search and typeahead"],["DP: 1D, harder","Object storage"],["DP: 2D grids","WebSockets and real-time"],["DP: strings","Design: chat app"],["Bits and math","Design: live price ticker"],["Mock DSA interview","Design: payments"],["Mock DSA interview","Framework drill"],["Fix weak spots","Fix weak spots",1],["Full mock interview","Full mock interview",1]]]
];
const ready=new Set([1,2]);
let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem('dsa30-done')||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem('dsa30-done',JSON.stringify([...done]))}catch(e){}};
const weeks=document.getElementById('weeks');
function drawPlan(){
 let n=0;
 weeks.innerHTML=plan.map(([w,sub,days])=>`<div class="week"><div class="wl">${w}<small>${sub}</small></div><div class="days">${days.map(([d,s,rev])=>{n++;const cls=['day',ready.has(n)?'ready':'',rev?'review':'',done.has(n)?'done':''].join(' ');const tagn=ready.has(n)?'a':'div';const href=ready.has(n)?` href="#day-${n}"`:'';return `<${tagn} class="${cls}"${href}><b>Day ${n}</b><div class="d">${d}</div><div class="s">${s}</div></${tagn}>`}).join('')}</div></div>`).join('');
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

/* Copy buttons */
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
 const pre=b.closest('.codebox').querySelector('pre');
 try{await navigator.clipboard.writeText(pre.textContent);b.textContent='Copied'}catch(e){b.textContent='Select and copy'}
 setTimeout(()=>b.textContent='Copy',1600);
}));
})();
