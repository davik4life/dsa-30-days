/* Step-through demos for each lesson. Registered by name; viz.js renders them. */
const D=window.DSA30_DEMOS=window.DSA30_DEMOS||{};
const V=window.DSA30_VIZ;

/* ---------- Day 5 ---------- */
D['stack-parens'] = () => {
  const s = '({[]})(]', pairs = { ')': '(', ']': '[', '}': '{' }, st = [], F = [];
  const snap = (i, m, bad) => F.push({ arr: V.cells([...s], { [i]: bad ? 'win' : 'cur' }), rows: [{ label: 'stack (bottom to top)', chips: st.map((c, k) => ({ v: c, c: k === st.length - 1 ? 'top' : '' })) }], m });
  F.push({ arr: V.cells([...s]), rows: [{ label: 'stack (bottom to top)', chips: [] }], m: 'Read left to right. Openers go on the stack; each closer must match the top.' });
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (pairs[ch]) {
      const top = st[st.length - 1];
      if (top !== pairs[ch]) { snap(i, `"${ch}" needs "${pairs[ch]}" on top, but the top is "${top}". <strong>Invalid string.</strong>`, true); return { frames: F }; }
      st.pop(); snap(i, `"${ch}" matches the "${pairs[ch]}" on top, so pop it.`);
    } else { st.push(ch); snap(i, `"${ch}" is an opener: push it.`); }
  }
  return { frames: F };
};
D['stack-temps'] = () => {
  const t = [73, 74, 75, 71, 69, 72, 76, 73], ans = Array(t.length).fill(0), st = [], F = [];
  const snap = (i, m) => F.push({ arr: V.cells(t, i >= 0 ? { [i]: 'cur' } : {}), arrLabel: 'temperatures', rows: [{ label: 'stack: days still waiting (index: temp)', chips: st.map((j, k) => ({ v: `${j}: ${t[j]}`, c: k === st.length - 1 ? 'top' : '' })) }, { label: 'answer so far', chips: ans.map((a, j) => ({ v: a, c: a ? 'done' : '' })) }], m });
  snap(-1, 'Walk through the days. A warmer day pops every colder day waiting on the stack.');
  t.forEach((x, i) => {
    const popped = [];
    while (st.length && t[st[st.length - 1]] < x) { const j = st.pop(); ans[j] = i - j; popped.push(j); }
    st.push(i);
    snap(i, popped.length ? `${x}° is warmer than ${popped.map(j => `day ${j} (${t[j]}°)`).join(', ')}: pop ${popped.length > 1 ? 'them' : 'it'} and record the wait. Then push day ${i}.` : `${x}° isn't warmer than the top, so day ${i} waits on the stack too.`);
  });
  F[F.length - 1].m += ' Days left on the stack never get warmer, so their answer stays 0.';
  return { frames: F };
};
D['lru-cache'] = () => {
  const req = ['A', 'B', 'A', 'C', 'A', 'D', 'B', 'A', 'E', 'A'], cap = 3, c = [], F = []; let hits = 0;
  F.push({ arr: V.cells(req), arrLabel: 'requests', rows: [{ label: 'cache, most recent first', chips: [] }], m: 'Requests arrive left to right. Press Step.' });
  req.forEach((k, i) => {
    let m; const at = c.indexOf(k);
    if (at >= 0) { hits++; c.splice(at, 1); c.unshift(k); m = `<strong>Hit:</strong> ${k} is cached. Move it to the front.`; }
    else { c.unshift(k); m = `<strong>Miss:</strong> load ${k} from the database and put it in front.`; if (c.length > cap) { const ev = c.pop(); m += ` The cache is over its limit, so evict ${ev}, the least recently used.`; } }
    F.push({ arr: V.cells(req, { [i]: 'cur' }), arrLabel: 'requests', rows: [{ label: 'cache, most recent first', chips: c.map((x, j) => ({ v: x, c: j === 0 ? 'top' : '' })) }], m: m + ` Hits so far: ${hits} of ${i + 1}.` });
  });
  F[F.length - 1].m += ` Final hit ratio: ${hits * 10}%. "A" stays cached because it's used so often.`;
  return { frames: F };
};

/* ---------- Day 6 ---------- */
D['bsearch'] = () => {
  const a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], t = 23, F = []; let lo = 0, hi = a.length - 1, looks = 0;
  const cls = (mid, win) => { const c = {}; a.forEach((_, i) => { if (i < lo || i > hi) c[i] = 'out'; }); if (mid >= 0) c[mid] = win ? 'win' : 'cur'; return c; };
  const ptr = mid => { const p = {}; p[lo] = 'lo'; p[hi] = (p[hi] ? p[hi] + ' ' : '') + 'hi'; if (mid >= 0) p[mid] = (p[mid] ? p[mid] + ' ' : '') + 'mid'; return p; };
  F.push({ arr: V.cells(a, cls(-1), ptr(-1)), m: 'lo and hi cover the whole array. Press Step.' });
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; looks++;
    if (a[mid] === t) { F.push({ arr: V.cells(a, cls(mid, true), ptr(mid)), m: `mid = ${mid}: ${a[mid]} is the target. <strong>Found in ${looks} looks</strong>, instead of ${a.indexOf(t) + 1} with a scan.` }); break; }
    const was = `mid = (${lo} + ${hi}) // 2 = ${mid}. ${a[mid]} is ${a[mid] < t ? 'smaller' : 'bigger'} than ${t}, `;
    F.push({ arr: V.cells(a, cls(mid), ptr(mid)), m: was + (a[mid] < t ? 'so everything up to mid is too small.' : 'so everything from mid on is too big.') });
    if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
    F.push({ arr: V.cells(a, cls(-1), ptr(-1)), m: a[mid] < t ? `Move lo to mid + 1 = ${lo}. Half the array is gone.` : `Move hi to mid − 1 = ${hi}. Half the array is gone.` });
  }
  return { frames: F };
};
D['bsearch-first'] = () => {
  const piles = [3, 6, 7, 11], H = 8, hours = k => piles.reduce((s, p) => s + Math.ceil(p / k), 0), F = [];
  const ks = Array.from({ length: 11 }, (_, i) => i + 1), known = {};
  let lo = 1, hi = 11, checks = 0;
  const view = (mid, m) => F.push({ arr: ks.map(k => ({ v: k in known ? (known[k] ? 'yes' : 'no') : '?', c: k === mid ? 'cur' : (k < lo || k > hi) ? 'out' : '', p: [k === lo ? 'lo' : '', k === hi ? 'hi' : ''].filter(Boolean).join(' '), i: 'k=' + k })), arrLabel: 'is speed k fast enough?', m });
  view(-1, 'Speeds 1 to 11 (the biggest pile). Somewhere the answer flips from no to yes. Find the first yes.');
  while (lo < hi) {
    const mid = (lo + hi) >> 1, h = hours(mid), ok = h <= H; known[mid] = ok; checks++;
    view(mid, `Try k = ${mid}: ${piles.map(p => `⌈${p}/${mid}⌉`).join(' + ')} = ${h} hours. ${ok ? `That fits in ${H}: <strong>yes</strong>, so keep mid as a candidate (hi = mid).` : `More than ${H}: <strong>no</strong>, so the answer is bigger (lo = mid + 1).`}`);
    if (ok) hi = mid; else lo = mid + 1;
  }
  known[lo] = true;
  view(lo, `lo meets hi at k = ${lo}. <strong>The slowest speed that finishes in time is ${lo}</strong>, found after ${checks} checks instead of trying all 11.`);
  return { frames: F };
};

/* ---------- Day 7 ---------- */
D['base62'] = () => {
  const AL = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', F = [];
  let n = 125000000; const start = n, digits = [];
  F.push({ rows: [{ label: 'short code, built right to left', chips: [] }], m: `Link number <strong>${start.toLocaleString()}</strong> from the counter. Repeatedly divide by 62; each remainder is one character.` });
  while (n > 0) {
    const r = n % 62, q = Math.floor(n / 62);
    digits.unshift(AL[r]);
    F.push({ rows: [{ label: 'short code, built right to left', chips: digits.map((d, i) => ({ v: d, c: i === 0 ? 'top' : '' })) }], m: `${n.toLocaleString()} ÷ 62 = ${q.toLocaleString()} remainder ${r}. Character number ${r} is "<strong>${AL[r]}</strong>".` });
    n = q;
  }
  F.push({ rows: [{ label: 'short code', chips: digits.map(d => ({ v: d, c: 'done' })) }], m: `Done: <code>sho.rt/${digits.join('')}</code>. ${digits.length} characters for a link number of ${start.toLocaleString()}. Decoding reverses it: multiply by 62 and add, character by character.` });
  return { frames: F };
};

/* ---------- Days 8-10 ---------- */
D['ll-reverse'] = () => {
  const N = { P: [40, 55, '∅'], 1: [130, 55, '1'], 2: [230, 55, '2'], 3: [330, 55, '3'], 4: [430, 55, '4'], E: [530, 55, '∅'] };
  const nx = { 1: '2', 2: '3', 3: '4', 4: 'E' }, F = [];
  let prev = 'P', cur = '1';
  const view = (m, flip) => {
    const edges = Object.keys(nx).map(k => [k, nx[k], '', true]);
    const hl = {}; if (prev !== 'P') hl[prev] = 'done'; if (cur !== 'E') hl[cur] = 'cur';
    const lab = (id, t) => N[id] ? `<text x="${N[id][0]}" y="${N[id][1] + 38}" text-anchor="middle" font-size="12" fill="${t === 'cur' ? '#e0115f' : 'currentColor'}" font-weight="700">${t}</text>` : '';
    F.push({ svg: V.graph(N, edges, hl, flip ? { [flip]: 1 } : {}) + lab(prev, 'prev') + lab(cur, 'cur'), m });
  };
  view('Start: prev = None, cur = the head (1).');
  while (cur !== 'E') {
    const nxt = nx[cur];
    nx[cur] = prev; const flipped = cur + '-' + prev;
    view(`Save nxt = ${N[nxt][2] === '∅' ? 'None' : nxt}. Flip ${cur}'s arrow to point at ${prev === 'P' ? 'None' : prev}.`, flipped);
    prev = cur; cur = nxt;
    view(cur === 'E' ? `cur is None, so stop. <strong>prev (${prev}) is the new head:</strong> 4 → 3 → 2 → 1.` : `Move along: prev = ${prev}, cur = ${cur}.`);
  }
  return { frames: F, vb: '0 0 570 110' };
};
const T6 = { 1: [200, 32], 2: [110, 102], 3: [290, 102], 4: [60, 172], 5: [160, 172], 6: [340, 172] };
const T6k = { 1: ['2', '3'], 2: ['4', '5'], 3: [null, '6'] };
const T6e = [['1', '2'], ['1', '3'], ['2', '4'], ['2', '5'], ['3', '6']];
D['tree-dfs'] = () => {
  const F = [], hl = {}, stack = [], got = {};
  const shot = m => F.push({ svg: V.graph(T6, T6e, Object.assign({}, hl)) + Object.keys(got).map(id => `<text x="${T6[id][0] + 24}" y="${T6[id][1] - 14}" font-size="12" font-weight="700" fill="#2453d6">${got[id]}</text>`).join(''), rows: [{ label: 'call stack (bottom to top)', chips: stack.map((s, k) => ({ v: 'depth(' + s + ')', c: k === stack.length - 1 ? 'top' : '' })) }], m });
  const dfs = id => {
    stack.push(id); hl[id] = 'cur'; shot(`Call depth(${id}). First ask its children.`);
    const ks = (T6k[id] || []).filter(Boolean);
    let best = 0;
    ks.forEach(k => { hl[id] = 'q'; best = Math.max(best, dfs(k)); hl[id] = 'cur'; });
    const v = 1 + best; got[id] = v; hl[id] = 'done'; stack.pop();
    shot(ks.length ? `Node ${id}: 1 + max(${ks.map(k => got[k]).join(', ')}${ks.length < 2 ? ', 0' : ''}) = <strong>${v}</strong>. Return it to the parent.` : `Node ${id} is a leaf: its children are empty (0), so it returns <strong>1</strong>.`);
    return v;
  };
  shot('Max depth by DFS. Each node asks its children, then adds 1.');
  dfs('1');
  F[F.length - 1].m += ' The whole tree has depth 3.';
  return { frames: F, vb: '0 0 400 200' };
};
D['tree-bfs'] = () => {
  const F = [], hl = {}, q = ['1'], levels = [];
  const shot = m => F.push({ svg: V.graph(T6, T6e, Object.assign({}, hl)), rows: [{ label: 'queue (front on the left)', chips: q.map((x, i) => ({ v: x, c: i === 0 ? 'top' : '' })) }, { label: 'levels found', chips: levels.map(l => ({ v: '[' + l.join(', ') + ']', c: 'done' })) }], m });
  hl['1'] = 'q'; shot('The queue starts with the root.');
  while (q.length) {
    const size = q.length, lev = [];
    shot(`The queue holds ${size} node${size > 1 ? 's' : ''}: that's exactly one level.`);
    for (let i = 0; i < size; i++) {
      const id = q.shift(); hl[id] = 'cur'; lev.push(+id);
      const ks = (T6k[id] || []).filter(Boolean); ks.forEach(k => { q.push(k); hl[k] = 'q'; });
      shot(`popleft ${id}${ks.length ? `, and add its children ${ks.join(' and ')} to the back` : ' (no children)'}.`);
      hl[id] = 'done';
    }
    levels.push(lev); shot(`Level done: [${lev.join(', ')}].`);
  }
  F[F.length - 1].m = 'Queue empty. Levels: [1], [2, 3], [4, 5, 6].';
  return { frames: F, vb: '0 0 400 200' };
};
D['replication'] = () => {
  const N = n => ({ A: [70, 80, 'App'], L: [250, 80, n[0]], F1: [450, 35, n[1]], F2: [450, 130, n[2]] });
  const E = [['A', 'L', '', true], ['L', 'F1', '', true], ['L', 'F2', '', true], ['A', 'F2', '', true]];
  const caps = '<g font-size="12" fill="currentColor" text-anchor="middle"><text x="250" y="122">leader</text><text x="450" y="76">follower 1</text><text x="450" y="171">follower 2</text></g>';
  const f = (names, hl, eh, m) => ({ svg: V.graph(N(names), E, hl, eh, 24) + caps, m });
  return { vb: '0 0 520 180', frames: [
    f(['Ada', 'Ada', 'Ada'], {}, {}, 'All three copies say "Ada".'),
    f(['Ade', 'Ada', 'Ada'], { L: 'cur' }, { 'A-L': 1 }, 'Ada renames herself "Ade". The write goes to the <strong>leader</strong>, which confirms at once (asynchronous replication).'),
    f(['Ade', 'Ade', 'Ada'], { L: 'done', F1: 'done' }, { 'L-F1': 1 }, 'Follower 1 has applied the change. Follower 2 is a little behind: that gap is <strong>replication lag</strong>.'),
    f(['Ade', 'Ade', 'Ada'], { F2: 'cur' }, { 'A-F2': 1 }, 'Ada reloads her profile. The read goes to follower 2, which still says <strong>"Ada"</strong>. She thinks her change was lost.'),
    f(['Ade', 'Ade', 'Ade'], { L: 'done', F1: 'done', F2: 'done' }, { 'L-F2': 1 }, 'A moment later follower 2 catches up. Fix the glitch with "read your own writes": send her own reads to the leader for a few seconds after she edits.')
  ] };
};

/* ---------- Days 11-14 ---------- */
D['bst'] = () => {
  const P = { 8: [250, 30], 3: [130, 92], 10: [370, 92], 1: [70, 154], 6: [190, 154], 14: [430, 154], 4: [150, 216], 7: [230, 216], 13: [400, 216], 5: [180, 272] };
  const kids = { 8: [3, 10], 3: [1, 6], 10: [null, 14], 6: [4, 7], 14: [13, null], 4: [null, null] };
  const F = [];
  const edgesOf = () => { const e = []; Object.keys(kids).forEach(p => kids[p].forEach(c => { if (c !== null) e.push([String(p), String(c)]); })); return e; };
  const nodesOf = () => { const n = {}; const add = id => { n[id] = P[id]; (kids[id] || []).forEach(c => c !== null && add(c)); }; add(8); return n; };
  const shot = (hl, eh, m) => F.push({ svg: V.graph(nodesOf(), edgesOf(), hl, eh), m });
  shot({}, {}, 'Every left subtree is smaller, every right subtree bigger. Search for 7.');
  let path = [8, 3, 6, 7], hl = {};
  path.forEach((id, i) => { hl = Object.assign({}, hl); if (i) hl[path[i - 1]] = 'done'; hl[id] = 'cur'; const nx = path[i + 1];
    shot(hl, i ? { [path[i - 1] + '-' + id]: 1 } : {}, id === 7 ? '7 = 7: <strong>found</strong>, after visiting 4 nodes out of 9.' : `7 is ${7 < id ? 'smaller' : 'bigger'} than ${id}, so go ${7 < id ? 'left' : 'right'} to ${nx}. The other side is never looked at.`); });
  shot({}, {}, 'Now insert 5. Walk down exactly as if searching for it.');
  path = [8, 3, 6, 4]; hl = {};
  path.forEach((id, i) => { hl = Object.assign({}, hl); if (i) hl[path[i - 1]] = 'done'; hl[id] = 'cur';
    shot(hl, {}, id === 4 ? '5 is bigger than 4, and 4 has no right child. That empty spot is where 5 belongs.' : `5 is ${5 < id ? 'smaller' : 'bigger'} than ${id}: go ${5 < id ? 'left' : 'right'}.`); });
  kids[4] = [null, 5];
  shot({ 5: 'cur', 4: 'done' }, { '4-5': 1 }, 'Attach 5 as 4\'s right child. The left-small, right-big rule still holds everywhere.');
  return { frames: F, vb: '0 0 500 295' };
};
D['shards'] = () => {
  const ids = [17, 42, 58, 73, 91, 104, 230, 311, 405, 512], sh = [[], [], [], []], F = [];
  const rows = cur => sh.map((s, i) => ({ label: `shard ${i}`, chips: s.map(x => ({ v: x, c: x === cur ? 'top' : '' })) }));
  F.push({ arr: V.cells(ids, {}, {}, false), arrLabel: 'user IDs', rows: rows(), m: 'Each user goes to shard <code>user_id % 4</code>.' });
  ids.forEach((x, i) => { sh[x % 4].push(x); F.push({ arr: V.cells(ids, { [i]: 'cur' }, {}, false), arrLabel: 'user IDs', rows: rows(x), m: `${x} % 4 = ${x % 4}, so user ${x} lives on shard ${x % 4}.` }); });
  const moved = ids.filter(x => x % 4 !== x % 5);
  F.push({ arr: V.cells(ids, Object.fromEntries(ids.map((x, i) => [i, x % 4 !== x % 5 ? 'win' : 'past'])), {}, false), arrLabel: 'user IDs: pink ones would move', rows: rows(), m: `Now add a fifth shard and switch to <code>% 5</code>. <strong>${moved.length} of ${ids.length} users</strong> land on a different shard and their data must be copied. Day 13 shows how to avoid that.` });
  return { frames: F };
};
D['heap'] = () => {
  const POS = [[200, 30], [110, 92], [290, 92], [60, 154], [160, 154], [240, 154], [340, 154]];
  const h = [], F = [];
  const shot = (hl, m, eh = {}) => { const N = {}, E = []; h.forEach((v, i) => { N[i] = [POS[i][0], POS[i][1], String(v)]; if (i) E.push([String((i - 1) >> 1), String(i)]); });
    F.push({ svg: V.graph(N, E, hl, eh), arr: V.cells(h, Object.fromEntries(Object.entries(hl).filter(([, c]) => c === 'cur').map(([k]) => [k, 'cur']))), arrLabel: 'the same heap as an array', m }); };
  shot({}, 'An empty min-heap.');
  [5, 3, 8, 1, 9, 2].forEach(v => {
    h.push(v); let i = h.length - 1;
    shot({ [i]: 'cur' }, `Push ${v}: put it at the end (index ${i}).`);
    while (i > 0 && h[(i - 1) >> 1] > h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; shot({ [p]: 'cur', [i]: 'done' }, `${h[p]} is smaller than its parent ${h[i]}: swap them.`, { [p + '-' + i]: 1 }); i = p; }
    if (i > 0) shot({ [i]: 'done' }, `${h[i]} is not smaller than its parent ${h[(i - 1) >> 1]}, so it stays. Every parent ≤ its children.`);
  });
  const top = h[0]; h[0] = h.pop(); let i = 0;
  shot({ 0: 'cur' }, `Pop returns the smallest, <strong>${top}</strong>. Move the last item (${h[0]}) to the root.`);
  for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; shot({ [m]: 'cur', [i]: 'done' }, `Swap down with the smaller child (${h[i]}).`, { [i + '-' + m]: 1 }); i = m; }
  shot({}, `Order restored. The new smallest, ${h[0]}, is at the top. Each push or pop moved at most one level per step: O(log n).`);
  return { frames: F, vb: '0 0 400 180' };
};
D['trie'] = () => {
  const kids = { root: [] }, ends = new Set(), F = [];
  const shot = (hl, m) => { const pos = V.layoutTree('root', kids, 440, 26, 56); const N = {}, E = [];
    Object.keys(pos).forEach(id => { N[id] = [pos[id][0], pos[id][1], id === 'root' ? '·' : id.slice(-1)]; (kids[id] || []).forEach(k => E.push([id, k])); });
    const h = {}; ends.forEach(e => h[e] = 'done'); Object.assign(h, hl);
    F.push({ svg: V.graph(N, E, h, {}, 15), m }); };
  shot({}, 'An empty trie: just the root. Blue nodes mark where a word ends.');
  ['car', 'cat', 'cap', 'dog'].forEach(w => {
    let node = 'root', path = '';
    for (const ch of w) { path += ch; const isNew = !kids[node].includes(path); if (isNew) { kids[node].push(path); kids[path] = []; }
      shot({ [path]: 'cur' }, `"${w}": letter "${ch}" ${isNew ? 'is new here, so add a node' : 'already exists, so just walk down it'}.`); node = path; }
    ends.add(path); shot({}, `"${w}" ends here: mark the node.`);
  });
  const hl = { c: 'cur', ca: 'cur' };
  shot(hl, 'Find words starting with "ca": walk c → a (2 steps). Everything below that node is an answer: <strong>car, cat, cap</strong>. "dog" was never looked at.');
  return { frames: F, vb: '0 0 440 220' };
};
D['ring'] = () => {
  const cx = 200, cy = 165, R = 120, xy = a => [cx + R * Math.sin(a * Math.PI / 180), cy - R * Math.cos(a * Math.PI / 180)];
  const keys = [10, 60, 100, 140, 200, 230, 300, 340];
  const owner = (a, S) => { const s = S.slice().sort((p, q) => p[1] - q[1]); return (s.find(x => x[1] >= a) || s[0])[0]; };
  const draw = (S, moved, m) => {
    let h = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="2" opacity=".4"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="12" fill="currentColor">clockwise →</text>`;
    keys.forEach((a, i) => { const [x, y] = xy(a), o = owner(a, S), mv = moved && moved.includes(a); const [lx, ly] = [cx + (R - 28) * Math.sin(a * Math.PI / 180), cy - (R - 28) * Math.cos(a * Math.PI / 180)];
      h += `<circle cx="${x}" cy="${y}" r="6" fill="${mv ? '#e0115f' : 'currentColor'}"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="11" fill="${mv ? '#e0115f' : 'currentColor'}" font-weight="${mv ? 700 : 400}">k${i + 1}→${o}</text>`; });
    S.forEach(([n, a]) => { const [x, y] = xy(a), [ox, oy] = [cx + (R + 26) * Math.sin(a * Math.PI / 180), cy - (R + 26) * Math.cos(a * Math.PI / 180)];
      h += `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="5" fill="${n === 'D' ? '#e0115f' : '#2453d6'}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${n}</text>`; });
    return { svg: h, m };
  };
  const S3 = [['A', 30], ['B', 150], ['C', 260]], S4 = S3.concat([['D', 110]]);
  const moved = keys.filter(a => owner(a, S3) !== owner(a, S4));
  const modMoved = keys.filter(a => a % 3 !== a % 4).length;
  return { vb: '0 0 400 330', frames: [
    draw(S3, null, 'Servers A, B and C sit on a circle. Each key (k1 to k8) belongs to the <strong>next server clockwise</strong>.'),
    draw(S4, moved, `Add server D. Only keys between A and D change owner: <strong>${moved.length} of ${keys.length}</strong> (pink). Everything else stays where it was.`),
    draw(S4, moved, `Compare: with <code>key % 3</code> becoming <code>key % 4</code>, ${modMoved} of these ${keys.length} keys would move. With many servers, the ring moves only about 1/N of the keys.`)
  ] };
};
D['token-bucket'] = () => {
  const reqs = [3, 0, 2, 4, 1, 0, 1, 3], cap = 4, F = []; let tokens = cap, ok = 0, no = 0;
  F.push({ arr: V.cells(reqs, {}, {}, reqs.map((_, i) => 's' + i)), arrLabel: 'requests arriving each second', rows: [{ label: 'tokens in the bucket', chips: Array(tokens).fill({ v: 'token', c: 'done' }) }], m: 'The bucket starts full with 4 tokens.' });
  reqs.forEach((n, s) => {
    if (s) tokens = Math.min(cap, tokens + 1);
    const allow = Math.min(n, tokens), reject = n - allow; tokens -= allow; ok += allow; no += reject;
    F.push({ arr: V.cells(reqs, { [s]: 'cur' }, {}, reqs.map((_, i) => 's' + i)), arrLabel: 'requests arriving each second', rows: [{ label: 'this second', chips: [...Array(allow).fill({ v: '200 OK', c: 'done' }), ...Array(reject).fill({ v: '429', c: 'top' })] }, { label: 'tokens left', chips: Array(tokens).fill({ v: 'token', c: 'done' }) }],
      m: `${s ? '+1 token refilled. ' : ''}${n} request${n === 1 ? '' : 's'}: ${allow} allowed${reject ? `, <strong>${reject} rejected with 429</strong>` : ''}. Totals: ${ok} allowed, ${no} rejected.` });
  });
  F[F.length - 1].m += ' Short bursts get through; a sustained flood is held to about 1 per second.';
  return { frames: F };
};

/* ---------- Days 15-21 ---------- */
D['islands'] = () => {
  const g = ['11000', '11001', '00101', '00011'].map(r => [...r]), R = g.length, C = g[0].length, seen = new Set(), F = []; let count = 0;
  const shot = (cur, m) => F.push({ grid: { rows: g.map((row, r) => ({ cells: row.map((v, c) => ({ v: seen.has(r + ',' + c) ? '✓' : v, c: r + ',' + c === cur ? 'cur' : seen.has(r + ',' + c) ? 'done' : v === '1' ? 'land' : 'water' })) })) }, m });
  shot('', 'Scan the grid row by row. 1 is land, 0 is water.');
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (g[r][c] !== '1' || seen.has(r + ',' + c)) continue;
    count++; shot(r + ',' + c, `Unvisited land at row ${r}, column ${c}: that's island <strong>#${count}</strong>. Flood it.`);
    const stack = [[r, c]];
    while (stack.length) { const [y, x] = stack.pop(); const k = y + ',' + x; if (y < 0 || x < 0 || y >= R || x >= C || g[y][x] !== '1' || seen.has(k)) continue; seen.add(k); shot(k, `Flooding island #${count}: mark (${y}, ${x}) visited and try its 4 neighbours.`); stack.push([y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]); }
  }
  shot('', `Scan finished: <strong>${count} islands</strong>. Each cell was looked at a constant number of times: O(rows × columns).`);
  return { frames: F };
};
D['topo'] = () => {
  const N = { 0: [60, 100, 'C0'], 1: [180, 40, 'C1'], 2: [180, 160, 'C2'], 3: [300, 100, 'C3'], 4: [420, 100, 'C4'], 5: [300, 190, 'C5'] };
  const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 4]], indeg = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, F = [], hl = {}, order = [];
  E.forEach(([, b]) => indeg[b]++);
  const q = Object.keys(indeg).filter(k => !indeg[k]);
  q.forEach(k => hl[k] = 'q');
  const shot = (m, eh = {}) => F.push({ svg: V.graph(N, E.map(([a, b]) => [String(a), String(b), '', true]), Object.assign({}, hl), eh), rows: [{ label: 'waiting on (in-degree)', chips: Object.keys(indeg).map(k => ({ v: `C${k}: ${indeg[k]}`, c: order.includes(+k) ? 'done' : '' })) }, { label: 'ready queue', chips: q.map(k => ({ v: 'C' + k, c: 'top' })) }, { label: 'order', chips: order.map(k => ({ v: 'C' + k, c: 'done' })) }], m });
  shot(`Count what each course waits on. C0 and C5 wait on nothing, so they're ready.`);
  while (q.length) {
    const c = q.shift(); order.push(+c); hl[c] = 'done'; const eh = {}, freed = [];
    E.filter(([a]) => String(a) === c).forEach(([, b]) => { indeg[b]--; eh[c + '-' + b] = 1; if (!indeg[b]) { q.push(String(b)); hl[b] = 'q'; freed.push('C' + b); } });
    shot(`Take C${c}. Courses it unlocks each wait on one fewer${freed.length ? `; ${freed.join(' and ')} now wait${freed.length > 1 ? '' : 's'} on nothing, so ${freed.length > 1 ? 'they join' : 'it joins'} the queue` : ''}.`, eh);
  }
  shot(`All 6 courses placed: <strong>${order.map(k => 'C' + k).join(' → ')}</strong>. No rule is broken.`);
  return { frames: F, vb: '0 0 480 220' };
};
D['uf'] = () => {
  const n = 6, par = [...Array(n).keys()], size = Array(n).fill(1), F = [];
  const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const groups = () => { const g = {}; for (let i = 0; i < n; i++) { const r = find(i); (g[r] = g[r] || []).push(i); } return Object.values(g).map(a => ({ v: '{' + a.join(', ') + '}', c: a.length > 1 ? 'done' : '' })); };
  const shot = (hi, m) => F.push({ arr: V.cells(par, Object.fromEntries(hi.map(i => [i, 'cur']))), arrLabel: 'parent[i]: who each person asks', rows: [{ label: 'groups', chips: groups() }], m });
  shot([], 'Six people, each in their own group: everyone is their own parent (root).');
  [[0, 1], [2, 3], [1, 3], [4, 5], [0, 2]].forEach(([a, b]) => {
    const ra = find(a), rb = find(b);
    if (ra === rb) { shot([a, b], `union(${a}, ${b}): both already have root ${ra}. They're in the same group, so this edge would <strong>close a cycle</strong>.`); return; }
    let big = ra, small = rb; if (size[ra] < size[rb]) { big = rb; small = ra; }
    par[small] = big; size[big] += size[small];
    shot([small], `union(${a}, ${b}): roots ${ra} and ${rb} differ. Attach the smaller group's root (${small}) under ${big}.`);
  });
  return { frames: F };
};
D['subsets'] = () => {
  const nums = [1, 2, 3], kids = {}, lab = { r: '∅' }, F = [], hl = {}, out = [];
  const build = (id, i, sub) => { if (i === 3) return; kids[id] = [id + 'T', id + 'F']; lab[id + 'T'] = sub.concat(nums[i]).join('') || '∅'; lab[id + 'F'] = sub.join('') || '∅'; build(id + 'T', i + 1, sub.concat(nums[i])); build(id + 'F', i + 1, sub); };
  build('r', 0, []);
  const pos = V.layoutTree('r', kids, 520, 24, 54), nodes = {}, edges = [];
  Object.keys(pos).forEach(id => { nodes[id] = [pos[id][0] + 64, pos[id][1], lab[id]]; (kids[id] || []).forEach(k => edges.push([id, k])); });
  Object.keys(nodes).forEach(id => hl[id] = 'dim');
  const shot = (cur, m) => F.push({ svg: V.graph(nodes, edges, Object.assign({}, hl, cur ? { [cur]: 'cur' } : {}), {}, 15) + '<text x="4" y="82" font-size="12" fill="currentColor">take 1?</text><text x="4" y="136" font-size="12" fill="currentColor">take 2?</text><text x="4" y="190" font-size="12" fill="currentColor">take 3?</text>', rows: [{ label: 'answers so far', chips: out.map(s => ({ v: '[' + s + ']', c: 'done' })) }], m });
  hl.r = '';
  shot('r', 'Start with an empty path. Each level decides one number: left branch takes it, right branch skips it.');
  const walk = (id, depth) => {
    hl[id] = '';
    if (!kids[id]) { out.push(lab[id] === '∅' ? '' : lab[id].split('').join(', ')); hl[id] = 'done'; shot(id, `Leaf: save a copy of the path, <strong>[${out[out.length - 1]}]</strong>. Then undo the last choice and back up.`); return; }
    kids[id].forEach((k, j) => { hl[k] = ''; shot(k, j === 0 ? `Choose: take ${nums[depth]}. Path is now [${lab[k] === '∅' ? '' : lab[k].split('').join(', ')}].` : `Un-choose ${nums[depth]} and explore without it.`); walk(k, depth + 1); });
  };
  walk('r', 0);
  F[F.length - 1].m += ` All <strong>${out.length} = 2³ subsets</strong> found.`;
  return { frames: F, vb: '0 0 584 206' };
};
D['dijkstra'] = () => {
  const N = { A: [50, 110], B: [200, 40], C: [200, 180], D: [350, 110], E: [480, 110] };
  const E = [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 1], ['C', 'D', 5], ['D', 'E', 3]];
  const adj = {}; E.forEach(([a, b, w]) => { (adj[a] = adj[a] || []).push([b, w]); (adj[b] = adj[b] || []).push([a, w]); });
  const dist = {}, best = { A: 0 }, heap = [[0, 'A']], F = [], hl = {};
  const shot = (m, eh = {}) => F.push({ svg: V.graph(N, E, Object.assign({}, hl), eh) + Object.keys(best).map(k => `<text x="${N[k][0]}" y="${N[k][1] - 24}" text-anchor="middle" font-size="12" font-weight="700" fill="${dist[k] !== undefined ? '#2453d6' : '#e0115f'}">${best[k]}</text>`).join(''), rows: [{ label: 'heap (distance, node), smallest first', chips: heap.slice().sort((a, b) => a[0] - b[0]).map((h, i) => ({ v: `(${h[0]}, ${h[1]})`, c: i === 0 ? 'top' : '' })) }, { label: 'settled: final distances', chips: Object.keys(dist).map(k => ({ v: `${k} = ${dist[k]}`, c: 'done' })) }], m });
  hl.A = 'q'; shot('Start at A with distance 0. Numbers above nodes are the best distance known so far.');
  while (heap.length) {
    heap.sort((a, b) => a[0] - b[0]); const [d, u] = heap.shift();
    if (dist[u] !== undefined) { shot(`Pop (${d}, ${u}), but ${u} is already settled at ${dist[u]}. Skip this stale entry.`); continue; }
    dist[u] = d; hl[u] = 'done'; const eh = {}, offers = [];
    (adj[u] || []).forEach(([v, w]) => { if (dist[v] !== undefined) return; eh[u + '-' + v] = 1; const nd = d + w; if (best[v] === undefined || nd < best[v]) { best[v] = nd; heap.push([nd, v]); hl[v] = 'q'; offers.push(`${v}: ${nd}`); } });
    shot(`Pop (${d}, ${u}): the closest unsettled node. <strong>${u} = ${d} is final.</strong>${offers.length ? ` Shorter routes through ${u}: ${offers.join(', ')}.` : ''}`, eh);
  }
  shot('Done. Note B: the direct road A–B is 4, but A → C → B is only 3. BFS would have missed that.');
  return { frames: F, vb: '0 0 530 210' };
};
D['merge'] = () => {
  const raw = [[8, 10], [1, 3], [15, 18], [2, 6], [9, 12]], F = [];
  const X = v => 20 + v * 24;
  const bars = (list, hi, out) => { let h = `<line x1="${X(0)}" y1="200" x2="${X(20)}" y2="200" stroke="currentColor" opacity=".4"/>` + [0, 5, 10, 15, 20].map(v => `<text x="${X(v)}" y="216" text-anchor="middle" font-size="11" fill="currentColor">${v}</text>`).join('');
    list.forEach(([s, e], i) => { h += `<rect x="${X(s)}" y="${14 + i * 24}" width="${X(e) - X(s)}" height="16" rx="4" fill="${i === hi ? '#e0115f' : 'currentColor'}" opacity="${i === hi ? 1 : .35}"/><text x="${X(e) + 6}" y="${27 + i * 24}" font-size="11" fill="currentColor">[${s}, ${e}]</text>`; });
    (out || []).forEach(([s, e]) => { h += `<rect x="${X(s)}" y="150" width="${X(e) - X(s)}" height="22" rx="5" fill="#2453d6"/><text x="${(X(s) + X(e)) / 2}" y="166" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">${s}–${e}</text>`; });
    return h + '<text x="20" y="144" font-size="11" fill="currentColor">merged:</text>'; };
  F.push({ svg: bars(raw, -1), m: 'Five intervals, in no particular order.' });
  const s = raw.slice().sort((a, b) => a[0] - b[0]);
  F.push({ svg: bars(s, -1), m: 'Step 1: sort by start time. Now overlaps are always neighbours.' });
  const out = [s[0].slice()];
  F.push({ svg: bars(s, 0, out.map(x => x.slice())), m: 'Keep the first interval.' });
  for (let i = 1; i < s.length; i++) {
    const [a, b] = s[i], last = out[out.length - 1];
    if (a <= last[1]) { const was = last[1]; last[1] = Math.max(was, b); F.push({ svg: bars(s, i, out.map(x => x.slice())), m: `[${a}, ${b}] starts at ${a}, before the last kept interval ends at ${was}. <strong>Overlap:</strong> ${b > was ? `stretch it to [${last[0]}, ${last[1]}]` : `it fits inside, so nothing changes`}.` }); }
    else { out.push([a, b]); F.push({ svg: bars(s, i, out.map(x => x.slice())), m: `[${a}, ${b}] starts after ${last[1]}: no overlap, so keep it as a new interval.` }); }
  }
  F[F.length - 1].m += ` Result: ${out.map(x => '[' + x.join(', ') + ']').join(', ')}.`;
  return { frames: F, vb: '0 0 540 224' };
};

/* ---------- Days 22-26 ---------- */
D['robber'] = () => {
  const h = [2, 7, 9, 3, 1, 5], dp = Array(h.length).fill(null), F = [];
  const shot = (i, m, from) => F.push({ arr: V.cells(h, i >= 0 ? { [i]: 'cur' } : {}), arrLabel: 'money in each house', rows: [{ label: 'dp[i]: most from houses 0..i', chips: dp.map((v, k) => ({ v: v === null ? '?' : v, c: k === i ? 'top' : from && from.includes(k) ? 'done' : '' })) }], m });
  shot(-1, 'You can\'t rob two neighbours. dp[i] is the most you can take from the first i + 1 houses.');
  dp[0] = h[0]; shot(0, `dp[0] = ${h[0]}: with one house, rob it.`);
  dp[1] = Math.max(h[0], h[1]); shot(1, `dp[1] = max(${h[0]}, ${h[1]}) = ${dp[1]}: pick the richer of the first two.`, [0]);
  for (let i = 2; i < h.length; i++) {
    const skip = dp[i - 1], take = dp[i - 2] + h[i]; dp[i] = Math.max(skip, take);
    shot(i, `House ${i}: skip it and keep ${skip}, or rob it: ${dp[i - 2]} + ${h[i]} = ${take}. <strong>dp[${i}] = ${dp[i]}</strong>.`, [i - 1, i - 2]);
  }
  F[F.length - 1].m += ` Answer: <strong>${dp[h.length - 1]}</strong> (houses 0, 2 and 5: 2 + 9 + 5). Six steps, not 2⁶ tries.`;
  return { frames: F };
};
D['coins'] = () => {
  const coins = [1, 3, 4], A = 6, dp = [0].concat(Array(A).fill(Infinity)), how = Array(A + 1).fill(null), F = [];
  const show = v => v === Infinity ? '∞' : v;
  const shot = (a, m, hl) => F.push({ arr: V.cells(dp.map(show), Object.assign({}, hl || {}, a >= 0 ? { [a]: 'cur' } : {})), arrLabel: 'dp[a]: fewest coins to make a (index = amount)', m });
  shot(-1, 'dp[0] = 0: no coins make 0. Everything else starts as ∞ (not possible yet).');
  for (let a = 1; a <= A; a++) {
    const tries = [];
    coins.forEach(c => { if (c <= a) { tries.push(`coin ${c}: dp[${a - c}] + 1 = ${show(dp[a - c] + 1)}`); if (dp[a - c] + 1 < dp[a]) { dp[a] = dp[a - c] + 1; how[a] = c; } } });
    shot(a, `Amount ${a}. Try each coin as the last one: ${tries.join('; ')}. <strong>dp[${a}] = ${dp[a]}</strong>.`, Object.fromEntries(coins.filter(c => c <= a).map(c => [a - c, 'done'])));
  }
  const used = []; for (let a = A; a > 0; a -= how[a]) used.push(how[a]);
  F[F.length - 1].m += ` Following the choices back: ${used.join(' + ')}. Greedy (4 + 1 + 1) would use 3 coins.`;
  return { frames: F };
};
D['paths'] = () => {
  const R = 4, C = 5, g = Array.from({ length: R }, () => Array(C).fill(null)), F = [];
  const shot = (r, c, m) => F.push({ grid: { rows: g.map((row, y) => ({ cells: row.map((v, x) => ({ v: v === null ? '' : v, c: y === r && x === c ? 'cur' : (y === r - 1 && x === c) || (y === r && x === c - 1) ? 'hl' : v === null ? 'dim' : 'done' })) })) }, m });
  for (let c = 0; c < C; c++) g[0][c] = 1; for (let r = 0; r < R; r++) g[r][0] = 1;
  shot(-1, -1, 'The robot starts top-left and moves only right or down. Every cell in the top row and left column has exactly 1 route: a straight line.');
  for (let r = 1; r < R; r++) for (let c = 1; c < C; c++) { g[r][c] = g[r - 1][c] + g[r][c - 1]; shot(r, c, `Routes into (${r}, ${c}) = from above (${g[r - 1][c]}) + from the left (${g[r][c - 1]}) = <strong>${g[r][c]}</strong>.`); }
  F[F.length - 1].m += ` That's the answer: ${g[R - 1][C - 1]} routes, with only ${R * C} cells filled in.`;
  return { frames: F };
};
D['lcs'] = () => {
  const a = 'ABCBD', b = 'BDCAB', m = a.length, n = b.length, dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0)), F = [];
  const shot = (i, j, msg, src) => F.push({ grid: { cols: ['∅', ...b], rows: dp.map((row, y) => ({ h: y ? a[y - 1] : '∅', cells: row.map((v, x) => ({ v: (y && x && (y < i || (y === i && x <= j))) || !y || !x ? v : '', c: y === i && x === j ? 'cur' : src && src.some(([p, q]) => p === y && q === x) ? 'hl' : '' })) })) }, m: msg });
  shot(-1, -1, 'Row and column 0 stand for the empty string: they share nothing, so they\'re 0.');
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; shot(i, j, `"${a[i - 1]}" = "${b[j - 1]}": <strong>match</strong>. Diagonal + 1 = ${dp[i][j]}.`, [[i - 1, j - 1]]); }
    else { dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); shot(i, j, `"${a[i - 1]}" ≠ "${b[j - 1]}". Take the bigger of above (${dp[i - 1][j]}) and left (${dp[i][j - 1]}): ${dp[i][j]}.`, [[i - 1, j], [i, j - 1]]); }
  }
  F[F.length - 1].m += ` The bottom-right cell is the answer: the longest common subsequence has length <strong>${dp[m][n]}</strong> ("BCB" appears in order in both strings).`;
  return { frames: F };
};
D['xor'] = () => {
  const nums = [4, 1, 2, 1, 2], F = []; let x = 0;
  const b = v => v.toString(2).padStart(3, '0');
  F.push({ arr: V.cells(nums), rows: [{ label: 'running XOR', chips: [{ v: `0 = ${b(0)}`, c: 'top' }] }], m: 'Start with x = 0. XOR keeps a bit at 1 only where the two numbers differ.' });
  nums.forEach((n, i) => { const old = x; x ^= n;
    F.push({ arr: V.cells(nums, { [i]: 'cur' }), rows: [{ label: 'running XOR', chips: [{ v: `${b(old)} ^ ${b(n)} = ${b(x)}`, c: 'top' }] }], m: `x = ${old} ^ ${n} = <strong>${x}</strong>.${nums.indexOf(n) !== i ? ` The second ${n} cancels the first.` : ''}` }); });
  F[F.length - 1].m += ` Both pairs cancelled; only the single <strong>${x}</strong> is left.`;
  return { frames: F };
};
