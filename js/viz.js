/* Step-through demo engine.
   A demo is a function in DSA30_DEMOS that returns {frames:[...], vb:'0 0 W H'}.
   Each frame can hold: svg (markup), arr (cells), rows (labelled chip rows), grid (table), m (message HTML).
   Put <div class="demo" data-demo="name"><h3>…</h3><p>…</p></div> in the page and it gets Step/Back/Reset. */
(function () {
'use strict';
const V = window.DSA30_VIZ = {};
window.DSA30_DEMOS = window.DSA30_DEMOS || {};

const ACC = '#e0115f', BLUE = '#2453d6';
V.esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Nodes {id:[x,y,label]}, edges [[from,to,weight,directed]], hl {id:'cur'|'done'|'q'|'dim'}, ehl {'a-b':1} */
V.graph = (nodes, edges, hl = {}, ehl = {}, r = 17) => {
  let h = '';
  edges.forEach(([a, b, w, dir]) => {
    const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
    const on = ehl[a + '-' + b] || (!dir && ehl[b + '-' + a]);
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const sx = x1 + dx / L * r, sy = y1 + dy / L * r, ex = x2 - dx / L * (r + (dir ? 4 : 0)), ey = y2 - dy / L * (r + (dir ? 4 : 0));
    h += `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${on ? ACC : 'currentColor'}" stroke-width="${on ? 3 : 1.6}" opacity="${on ? 1 : .5}"${dir ? ` marker-end="url(#${on ? 'gArrA' : 'gArr'})"` : ''}/>`;
    if (w !== undefined && w !== null && w !== '') {
      const mx = (x1 + x2) / 2 - dy / L * 11, my = (y1 + y2) / 2 + dx / L * 11;
      h += `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${on ? ACC : 'currentColor'}">${w}</text>`;
    }
  });
  Object.keys(nodes).forEach(id => {
    const [x, y, lab] = nodes[id], k = hl[id] || '';
    const fill = k === 'cur' ? ACC : k === 'done' ? BLUE : 'var(--panel)';
    const stroke = k === 'q' ? ACC : k === 'cur' ? ACC : k === 'done' ? BLUE : 'currentColor';
    h += `<g opacity="${k === 'dim' ? .35 : 1}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${k === 'q' ? 3 : 1.8}"${k === 'q' ? ' stroke-dasharray="4 3"' : ''}/>`
      + `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${String(lab ?? id).length > 3 ? 11 : 14}" font-weight="700" fill="${k === 'cur' || k === 'done' ? '#fff' : 'currentColor'}">${V.esc(lab ?? id)}</text></g>`;
  });
  return h;
};

/* Lay out a tree given children map {id:[kids]} and root: returns {id:[x,y]} */
V.layoutTree = (root, kids, W, top = 28, gap = 62) => {
  const pos = {}; let leaf = 0; const count = {};
  const walk = (id, depth) => {
    const ks = (kids[id] || []).filter(k => k !== null && k !== undefined);
    if (!ks.length) { pos[id] = [leaf++, depth]; return; }
    ks.forEach(k => walk(k, depth + 1));
    const xs = ks.map(k => pos[k][0]);
    pos[id] = [(Math.min(...xs) + Math.max(...xs)) / 2, depth];
  };
  walk(root, 0);
  const n = Math.max(1, leaf - 1);
  Object.keys(pos).forEach(id => { pos[id] = [20 + (W - 40) * (leaf === 1 ? .5 : pos[id][0] / n), top + pos[id][1] * gap]; });
  return pos;
};

const defs = `<defs><marker id="gArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#8a94ad"/></marker><marker id="gArrA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${ACC}"/></marker></defs>`;

V.cells = (vals, cls = {}, ptr = {}, idx = true) => vals.map((v, i) => ({ v, c: cls[i] || '', p: ptr[i] || '', i: idx === true ? i : (idx ? idx[i] : '') }));

function frameHTML(f, vb) {
  let h = '';
  if (f.svg) h += `<svg class="gsvg" viewBox="${f.vb || vb}" role="img" aria-label="${V.esc(f.alt || 'Diagram for this step')}">${defs}${f.svg}</svg>`;
  if (f.arr) h += (f.arrLabel ? `<div class="lbl">${f.arrLabel}</div>` : '') + `<div class="arr">${f.arr.map(c => `<div class="cell ${c.c || ''}"><div class="ptr">${c.p || ''}</div><div class="v">${V.esc(c.v)}</div><div class="ix">${c.i ?? ''}</div></div>`).join('')}</div>`;
  (f.rows || []).forEach(r => {
    h += `<div class="lbl">${r.label}</div><div class="seen">${r.chips.length ? r.chips.map(c => `<span class="chip ${c.c || ''}">${V.esc(c.v)}</span>`).join('') : '<span class="note">empty</span>'}</div>`;
  });
  if (f.grid) {
    const g = f.grid;
    h += `<div class="scroll"><table class="ggrid">${g.cols ? `<tr><th></th>${g.cols.map(c => `<th>${V.esc(c)}</th>`).join('')}</tr>` : ''}${g.rows.map(r => `<tr>${r.h !== undefined ? `<th>${V.esc(r.h)}</th>` : ''}${r.cells.map(c => `<td class="${c.c || ''}">${V.esc(c.v ?? '')}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  return h;
}

V.mount = () => {
  document.querySelectorAll('[data-demo]').forEach(el => {
    if (el.dataset.mounted) return;
    const gen = window.DSA30_DEMOS[el.dataset.demo];
    if (!gen) return;
    let out;
    try { out = gen(); } catch (e) { console.error('demo', el.dataset.demo, e); return; }
    const { frames, vb } = out; let i = 0;
    el.dataset.mounted = '1';
    el.insertAdjacentHTML('beforeend', `<div class="viz"></div><p class="msg"></p><div class="row"><button type="button" class="go" data-a="next">Step</button><button type="button" data-a="back">Back</button><button type="button" data-a="reset">Reset</button><span class="note stepn"></span></div>`);
    const viz = el.querySelector('.viz'), msg = el.querySelector('.msg'), n = el.querySelector('.stepn');
    const draw = () => { viz.innerHTML = frameHTML(frames[i], vb); msg.innerHTML = frames[i].m || ''; n.textContent = `Step ${i + 1} of ${frames.length}`; };
    el.querySelector('[data-a=next]').addEventListener('click', () => { if (i < frames.length - 1) { i++; draw(); } });
    el.querySelector('[data-a=back]').addEventListener('click', () => { if (i > 0) { i--; draw(); } });
    el.querySelector('[data-a=reset]').addEventListener('click', () => { i = 0; draw(); });
    draw();
  });

  /* Interview timers: <div class="demo timer" data-phases="Understand:5,Plan:10,..."></div> */
  document.querySelectorAll('.timer[data-phases]').forEach(el => {
    if (el.dataset.mounted) return; el.dataset.mounted = '1';
    const ph = el.dataset.phases.split(',').map(p => { const [name, min] = p.split(':'); return { name, s: Math.round(parseFloat(min) * 60) }; });
    const total = ph.reduce((a, p) => a + p.s, 0);
    el.insertAdjacentHTML('beforeend', `<div class="clock">${fmt(total)}</div><div class="phases">${ph.map(p => `<div>${V.esc(p.name)}<br><small>${p.s / 60} min</small></div>`).join('')}</div><div class="row"><button type="button" class="go" data-t="go">Start</button><button type="button" data-t="reset">Reset</button></div>`);
    const clock = el.querySelector('.clock'), boxes = [...el.querySelectorAll('.phases div')], go = el.querySelector('[data-t=go]');
    let left = total, run = null;
    function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    const paint = () => {
      clock.textContent = fmt(left);
      let used = total - left, acc = 0;
      boxes.forEach((b, k) => { const st = acc, en = acc + ph[k].s; acc = en; b.className = used >= en ? 'past' : used >= st ? 'on' : ''; });
    };
    go.addEventListener('click', () => {
      if (run) { clearInterval(run); run = null; go.textContent = 'Resume'; return; }
      go.textContent = 'Pause';
      run = setInterval(() => { left = Math.max(0, left - 1); paint(); if (!left) { clearInterval(run); run = null; go.textContent = 'Done'; } }, 1000);
    });
    el.querySelector('[data-t=reset]').addEventListener('click', () => { clearInterval(run); run = null; left = total; go.textContent = 'Start'; paint(); });
    paint();
  });

  /* Random prompt pickers: <div class="demo picker" data-items="a|b|c"></div> */
  document.querySelectorAll('.picker[data-items]').forEach(el => {
    if (el.dataset.mounted) return; el.dataset.mounted = '1';
    const items = el.dataset.items.split('|');
    el.insertAdjacentHTML('beforeend', `<p class="big pick" style="font-size:clamp(24px,3.4vw,34px)">Press the button</p><div class="row"><button type="button" class="go">Pick one for me</button></div>`);
    const out = el.querySelector('.pick'); let last = -1;
    el.querySelector('button').addEventListener('click', () => { let k; do { k = Math.floor(Math.random() * items.length); } while (items.length > 1 && k === last); last = k; out.textContent = items[k]; });
  });
};
})();
