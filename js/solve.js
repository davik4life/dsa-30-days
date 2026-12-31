/* Practice problems you solve on the page.
   Python runs in the learner's browser with Pyodide, inside a Web Worker, so a slow or
   endless loop never freezes the page: the worker is stopped and replaced.
   Nothing is downloaded until the first "Run tests". Problems are in js/problems.js. */
(function () {
'use strict';
const PYODIDE='https://cdn.jsdelivr.net/npm/pyodide@314.0.8/';
const TEST_LIMIT=6000; /* ms for one test before it counts as too slow */
const KEY='dsa30-solve';
const PROBLEMS=window.DSA30_PROBLEMS||{};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){saved={}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
const rec=id=>saved[id]||(saved[id]={});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Values shown the way Python writes them */
const py=v=>v===null||v===undefined?'None':v===true?'True':v===false?'False':Array.isArray(v)?'['+v.map(py).join(', ')+']':typeof v==='string'?(v.includes("'")&&!v.includes('"')?'"'+v+'"':"'"+v.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'"):String(v);

const HARNESS=`
import json, io, contextlib, traceback

class _Out(io.StringIO):
    def write(self, s):
        if self.tell() < 2000:
            super().write(s[:2000])
        return len(s)

def _short(v):
    r = repr(v)
    return r if len(r) <= 300 else r[:300] + ' ...'

def _plain(v):
    return [_plain(x) for x in v] if isinstance(v, (list, tuple)) else v

def _error(e):
    if isinstance(e, SyntaxError) and e.filename == 'solution.py':
        return {'line': e.lineno, 'error': type(e).__name__ + ': ' + str(e.msg)}
    lines = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == 'solution.py']
    text = str(e)
    return {'line': lines[-1] if lines else None, 'error': type(e).__name__ + (': ' + text if text else '')}

def _load(code, fn):
    space = {'__name__': 'solution'}
    out = _Out()
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, 'solution.py', 'exec'), space)
    except BaseException as e:
        return None, _error(e)
    if not callable(space.get(fn)):
        return None, {'line': None, 'error': "There's no function called " + fn + ". Keep the def line as it was."}
    return space[fn], None

def _judge(mode, got, args, want):
    if mode == 'inplace':
        return args[0] == want, args[0]
    if mode == 'prefix':
        if type(got) is not int:
            return False, got
        return got == len(want) and args[0][:got] == want, 'k = ' + str(got) + ', first k items: ' + _short(args[0][:max(got, 0)])
    got = _plain(got)
    if mode == 'groups':
        try:
            return sorted(sorted(g) for g in got) == sorted(sorted(g) for g in want), got
        except TypeError:
            return False, got
    return type(got) is type(want) and got == want, got

def _run(fn, mode, test):
    t = json.loads(test)
    args = eval(t['py']) if 'py' in t else t['in']
    out = _Out()
    try:
        with contextlib.redirect_stdout(out):
            got = fn(*args)
    except BaseException as e:
        return json.dumps({'ok': False, 'out': out.getvalue(), **_error(e)})
    ok, shown = _judge(mode, got, args, eval(t['pyOut']) if 'py' in t else t['out'])
    text = shown if mode == 'prefix' and isinstance(shown, str) else _short(shown)
    return json.dumps({'ok': ok, 'got': text, 'none': got is None and mode != 'inplace', 'out': out.getvalue()})
`;
const WORKER=`
let py;
const ready=(async()=>{const {loadPyodide}=await import('${PYODIDE}pyodide.mjs');py=await loadPyodide({indexURL:'${PYODIDE}'});py.runPython(${JSON.stringify(HARNESS)});})();
ready.then(()=>postMessage({t:'ready'}),e=>postMessage({t:'fail',m:String(e)}));
onmessage=async({data:d})=>{
 await ready;
 const g=py.globals;g.set('_code',d.code);g.set('_name',d.fn);g.set('_mode',d.check);
 postMessage({t:'start',i:-1});
 const err=py.runPython('_fn, _err = _load(_code, _name)\\njson.dumps(_err)');
 if(err!=='null'){postMessage({t:'broken',r:JSON.parse(err)});return}
 for(let i=0;i<d.tests.length;i++){
  postMessage({t:'start',i});
  g.set('_test',JSON.stringify(d.tests[i]));
  postMessage({t:'result',i,r:JSON.parse(py.runPython('_run(_fn, _mode, _test)'))});
 }
 postMessage({t:'done'});
};`;

/* One worker, shared by every problem and kept warm between runs */
let worker=null,isReady=false,job=null,timer=0;
function stopWorker(){clearTimeout(timer);if(worker)worker.terminate();worker=null;isReady=false}
function finish(kind,data){clearTimeout(timer);const j=job;job=null;if(j)j.end(kind,data)}
function startWorker(){
 /* a data: address also works when index.html is opened straight from disk */
 worker=new Worker('data:text/javascript;charset=utf-8,'+encodeURIComponent(WORKER),{type:'module'});
 const lost=()=>{stopWorker();finish('offline')};
 worker.onerror=lost;
 worker.onmessage=({data:d})=>{
  if(d.t==='fail')return lost();
  if(d.t==='ready'){isReady=true;if(job)job.ready();return}
  if(!job)return;
  if(d.t==='start'){clearTimeout(timer);timer=setTimeout(()=>{stopWorker();finish('slow',d.i)},TEST_LIMIT)}
  else if(d.t==='result')job.result(d.i,d.r);
  else if(d.t==='broken')finish('broken',d.r);
  else if(d.t==='done')finish('done');
 };
}
function run(p,code,on){
 job=on;
 try{if(!worker)startWorker()}catch(e){worker=null;finish('offline');return}
 worker.postMessage({code,fn:p.fn,check:p.check||'return',tests:p.tests});
}

function mount(box){
 /* data-only picks some of the day's problems, data-hp shows passing tests as hits on a boss */
 const only=box.dataset.only&&box.dataset.only.split(','),hp=box.dataset.hp!=null;
 const list=(PROBLEMS[box.dataset.day]||[]).filter(p=>!only||only.includes(p.id));if(!list.length)return;
 const uid=box.id||'sv'+box.dataset.day;
 box.innerHTML=`<div class="sv-list" role="group" aria-label="Choose a problem"></div><div class="sv-main"></div>`;
 const listEl=box.querySelector('.sv-list'),main=box.querySelector('.sv-main');
 let cur=list.find(p=>!rec(p.id).solved)||list[0];

 function drawList(){
  const n=list.filter(p=>rec(p.id).solved).length;
  listEl.innerHTML=`<p class="sv-count">${n} of ${list.length} solved</p>`+list.map((p,i)=>`<button type="button" class="sv-pick${rec(p.id).solved?' solved':''}" data-i="${i}"${p===cur?' aria-current="true"':''}><span class="sv-mark" aria-hidden="true">${rec(p.id).solved?'✓':i+1}</span><span>${esc(p.title)}<small>${p.stretch?'Stretch, ':''}${p.level}${rec(p.id).solved?', solved':''}</small></span></button>`).join('');
 }
 listEl.addEventListener('click',e=>{
  const b=e.target.closest('.sv-pick');if(!b||job)return;
  cur=list[+b.dataset.i];drawList();drawProblem();
  listEl.querySelector('[aria-current]').focus({preventScroll:true});
  if(matchMedia('(max-width:860px)').matches)main.scrollIntoView();
 });

 function call(p,t){return `${p.fn}(${t.in.map(py).join(', ')})`}
 function expected(p,t){return p.check==='prefix'?`k = ${t.out.length}, first k items: ${py(t.out)}`:p.check==='inplace'?`nums becomes ${py(t.out)}`:py(t.out)}

 function drawProblem(){
  const p=cur,r=rec(p.id);
  const slug=p.slug||p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  main.innerHTML=`<h4>${esc(p.title)}</h4>
<p class="note sv-meta">${p.level}. Also on <a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener">LeetCode ${p.n}</a>.</p>
${hp?'<div class="bossbar"></div>':''}${p.text}
<div class="sv-ex">${p.tests.slice(0,p.examples).map(t=>`<div><code>${esc(call(p,t))}</code><span>→ <code>${esc(expected(p,t))}</code></span></div>`).join('')}</div>
<div class="codebox sv-code"><div class="codebar"><label for="${uid}-ed">Your Python</label><button type="button" class="sv-reset">Start over</button></div>
<textarea id="${uid}-ed" class="sv-ed" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" wrap="off" aria-describedby="${uid}-keys"></textarea></div>
<div class="row"><button type="button" class="go sv-run">Run tests</button><button type="button" class="sv-hint"></button><button type="button" class="sv-sol" hidden>Show a solution</button></div>
<p class="note" id="${uid}-keys">${isReady?'':'The first run downloads Python, about 6 MB. '}Tab indents; press Escape, then Tab, to leave the editor. Ctrl or ⌘ + Enter runs the tests.</p>
<ol class="sv-hints"></ol><div class="sv-solbox"></div>
<div class="sv-res" role="status" aria-live="polite"></div>`;
  const $=s=>main.querySelector(s),ed=$('.sv-ed'),runB=$('.sv-run'),hintB=$('.sv-hint'),solB=$('.sv-sol'),res=$('.sv-res'),reset=$('.sv-reset');
  ed.value=r.code!=null?r.code:p.start;
  const size=()=>{ed.rows=Math.max(10,ed.value.split('\n').length+1)};size();
  const changed=()=>{r.code=ed.value;save();size();undo=null;reset.textContent='Start over'};
  let undo=null;
  ed.addEventListener('input',changed);

  /* Editor keys */
  let leave=false;
  const put=(from,to,text)=>{ed.setSelectionRange(from,to);if(!document.execCommand('insertText',false,text)){ed.setRangeText(text,from,to,'end');changed()}};
  ed.addEventListener('blur',()=>{leave=false});
  ed.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'){leave=true;return}
   if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();go();return}
   const v=ed.value,a=ed.selectionStart,b=ed.selectionEnd,ls=v.lastIndexOf('\n',a-1)+1;
   if(e.key==='Tab'&&!leave){
    e.preventDefault();
    if(!e.shiftKey&&!v.slice(a,b).includes('\n')){put(a,b,' '.repeat(4-(a-ls)%4));return}
    let end=v.indexOf('\n',b>a&&v[b-1]==='\n'?b-1:b);if(end<0)end=v.length;
    const old=v.slice(ls,end),neu=old.split('\n').map(l=>e.shiftKey?l.replace(/^ {1,4}/,''):l?'    '+l:l).join('\n');
    if(neu!==old){put(ls,end,neu);if(b>a)ed.setSelectionRange(ls,ls+neu.length);else{const c=Math.max(ls,a-(old.length-neu.length));ed.setSelectionRange(c,c)}}
   }else if(e.key==='Enter'&&!e.shiftKey){
    e.preventDefault();const line=v.slice(ls,a);
    put(a,b,'\n'+/^ */.exec(line)[0]+(/:\s*(#.*)?$/.test(line)?'    ':''));
   }else if(e.key==='Backspace'&&a===b&&a>ls&&/^ +$/.test(v.slice(ls,a))){
    e.preventDefault();put(a-((a-ls)%4||4),a,'');
   }
   if(!['Shift','Control','Alt','Meta','Tab'].includes(e.key))leave=false;
  });

  reset.addEventListener('click',()=>{
   if(undo!=null){ed.value=undo;changed();return}
   const old=ed.value;if(old===p.start)return;
   ed.value=p.start;changed();undo=old;reset.textContent='Undo start over';
  });

  /* Boss health: one point per test */
  function drawHp(hits){
   const n=p.tests.length,left=n-hits;if(!hp)return;
   $('.bossbar').innerHTML=`<b>${left?`Boss health: ${left} of ${n}`:'Boss beaten'}</b><span aria-hidden="true">${p.tests.map((t,i)=>`<i class="${i<left?'':'hit'}"></i>`).join('')}</span>`;
  }
  drawHp(r.solved?p.tests.length:0);

  /* Hints open one at a time; the solution comes after the last hint, or once solved */
  function drawHelp(){
   const h=Math.min(r.hints||0,p.hints.length),leftN=p.hints.length-h;
   $('.sv-hints').innerHTML=p.hints.slice(0,h).map(t=>`<li>${t}</li>`).join('');
   hintB.hidden=!leftN;hintB.textContent=h?`Next hint (${leftN} left)`:`Give me a hint (${leftN})`;
   solB.hidden=!!(leftN&&!r.solved);
  }
  hintB.addEventListener('click',()=>{r.hints=(r.hints||0)+1;save();drawHelp();if(hintB.hidden)solB.focus()});
  solB.addEventListener('click',()=>{
   const sb=$('.sv-solbox'),openNow=!!sb.innerHTML;
   sb.innerHTML=openNow?'':`<div class="codebox"><div class="codebar">One way to solve it</div><pre>${esc(p.sol)}</pre></div><p>${p.cost}</p>${r.solved?'':'<p class="note">Read it, hide it, then write it yourself from memory.</p>'}`;
   solB.textContent=openNow?'Show a solution':'Hide the solution';
  });
  drawHelp();

  function go(){
   if(job)return;
   const results=[];const total=p.tests.length;
   runB.disabled=true;listEl.classList.add('busy');
   res.innerHTML=`<p class="sv-wait">${isReady?'Running...':'Getting Python ready. The first time can take a little while.'}</p>`;
   run(p,ed.value,{
    ready(){res.innerHTML='<p class="sv-wait">Running...</p>'},
    result(i,x){results[i]=x},
    end(kind,x){
     runB.disabled=false;listEl.classList.remove('busy');
     if(kind==='offline'){res.innerHTML='<p class="sv-head no">Python couldn\'t load.</p><p>Check your internet connection and run the tests again. Your code is saved.</p>';return}
     if(kind==='broken'){res.innerHTML=`<p class="sv-head no">Your code didn't start.</p><p><code>${esc(x.error)}</code>${x.line?` on line ${x.line}`:''}</p>`;return}
     if(kind==='slow'&&x<0){res.innerHTML='<p class="sv-head no">Your code never finished loading.</p><p>Look for an endless loop outside the function.</p>';return}
     if(kind==='slow')results[x]={ok:false,slow:true};
     const good=results.filter(t=>t&&t.ok).length,all=good===total,first=all&&!r.solved;
     drawHp(r.solved?total:good);
     if(all){r.solved=true;save();drawList();drawHelp();drawHp(total);document.dispatchEvent(new CustomEvent('dsa30:solved',{detail:p.id}))}
     const next=list[list.indexOf(p)+1];
     res.innerHTML=`<p class="sv-head ${all?'yes':'no'}">${all?(first?'Solved! ':'')+`All ${total} tests pass.`:`${good} of ${total} tests pass.`}</p>`
      +(all?`<p>Now say the time and space cost out loud, then check it against the solution.</p>${next?`<button type="button" class="sv-next">Next: ${esc(next.title)}</button>`:''}`:'')
      +`<ul class="sv-tests">${p.tests.map((t,i)=>row(p,t,results[i],i)).join('')}</ul>`;
     const nb=res.querySelector('.sv-next');
     if(nb)nb.addEventListener('click',()=>{cur=next;drawList();drawProblem();box.scrollIntoView()});
    }});
  }
  runB.addEventListener('click',go);
 }

 function row(p,t,x,i){
  const name=t.name?`Big input: ${t.name}`:`<code>${esc(call(p,t))}</code>`;
  if(!x)return `<li class="t-skip"><b>Not run</b> ${name}</li>`;
  const printed=x.out?`<div>Printed:<pre>${esc(x.out)}</pre></div>`:'';
  if(x.ok)return `<li class="t-ok"><b>Pass</b> ${name}${printed}</li>`;
  let why;
  if(x.slow)why=t.name?'<div>Too slow, so it was stopped. Look for a loop inside a loop.</div>':'<div>It ran too long, so it was stopped. Is there a loop that never ends? Check that a pointer moves every time round.</div>';
  else if(x.error)why=`<div><code>${esc(x.error)}</code>${x.line?` on line ${x.line}`:''}</div>`;
  else if(x.none)why=`<div>${t.name?'':`Expected <code>${esc(expected(p,t))}</code>. `}Your function returned <code>None</code>. Is a <code>return</code> missing?</div>`;
  else why=`<div>${t.name?'':`Expected <code>${esc(expected(p,t))}</code><br>`}Got <code>${esc(p.check==='inplace'?'nums becomes '+x.got:x.got)}</code></div>`;
  return `<li class="t-bad"><b>Fail</b> ${name}${why}${printed}</li>`;
 }
 drawList();drawProblem();
}
document.querySelectorAll('.solver[data-day]').forEach(mount);
})();
