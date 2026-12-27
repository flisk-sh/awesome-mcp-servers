// The motion of the first screen. The page is complete without it: this only plays what the HTML already says.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), me = document.currentScript;
  const stage = $('#stage'), rows = [...stage.querySelectorAll('.ask')];
  const svg = $('.wires', stage), app = $('#app'), key = $('#key'), box = $('#tile'), say = $('#say');
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
  const path = (cls = '') => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', cls); svg.append(p); return p; };
  const line = path(), wires = rows.map(() => path());
  let mark = null, run = 0, onScreen = true;

  function draw() {
    const o = svg.getBoundingClientRect();
    const at = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, b: r.bottom - o.top, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }; };
    const a = at(app), c = at(box), w = c.r - c.l;
    line.setAttribute('d', `M${a.r} ${a.y}L${c.l + w * 0.2} ${a.y}`);
    rows.forEach((row, i) => {
      const e = at(row);
      if (e.l > c.r - w * 0.3) {
        const x = c.r - w * 0.2, m = (e.l - x) * 0.55;
        wires[i].setAttribute('d', `M${x} ${c.y}C${x + m} ${c.y} ${e.l - m} ${e.y} ${e.l} ${e.y}`);
      } else { // on a phone the list is under the picture
        const x = e.l - 17, y = c.b - w * 0.1;
        wires[i].setAttribute('d', `M${c.x} ${y}C${c.x} ${y + 46} ${x} ${y + 4} ${x} ${y + 64}L${x} ${e.y - 11}Q${x} ${e.y} ${x + 11} ${e.y}L${e.l} ${e.y}`);
      }
    });
  }
  function show(n) {
    rows.forEach((r, i) => { r.classList.toggle('on', i === n); r.setAttribute('aria-pressed', i === n); wires[i].setAttribute('class', i === n ? 'on' : ''); });
    if (n < 0) return;
    svg.append(wires[n]);
    const name = document.createElement('b');
    name.textContent = rows[n].dataset.name;
    say.replaceChildren(name, ` runs ${rows[n].dataset.tool}`);
  }
  // A short bright dash that runs along a line.
  const send = (from, live, ms) => new Promise((done) => {
    const n = from.getTotalLength(), d = path('dash'), L = 34, t0 = performance.now();
    d.setAttribute('d', from.getAttribute('d'));
    d.style.strokeDasharray = `0 ${n}`;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      if (k === 1 || !live()) { d.remove(); done(); return; }
      d.style.strokeDasharray = `${L} ${n + L}`;
      d.style.strokeDashoffset = L - e * (n + L);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  async function once(n, live) {
    if (calm.matches) { show(n); return; }
    show(-1);
    app.classList.add('hit');
    await wait(120);
    app.classList.remove('hit');
    key.classList.add('hit');
    await send(line, live, 520);
    key.classList.remove('hit');
    if (!live()) return;
    mark?.kick();
    await wait(170);
    await send(wires[n], live, 620);
    if (live()) show(n);
  }
  // It plays by itself until somebody presses a question; from then on it only answers the presses.
  async function play() {
    const id = ++run, live = () => run === id;
    if (calm.matches) return;
    await wait(1400);
    for (let round = 1; round <= rows.length * 2 && live(); round++) {
      while ((document.hidden || !onScreen) && live()) await wait(400);
      if (live()) await once(round % rows.length, live);
      if (live()) await wait(2200);
    }
  }
  rows.forEach((r, n) => r.addEventListener('click', () => { const id = ++run; say.setAttribute('aria-live', 'polite'); once(n, () => run === id).catch(() => show(n)); }));
  new IntersectionObserver((all) => { onScreen = all.at(-1).isIntersecting; }).observe(stage);
  new ResizeObserver(draw).observe(stage);
  document.fonts?.ready.then(draw, () => {});
  draw();
  show(0);
  play().catch(() => show(0));

  // The solid mark is 150 KB of script, so it comes after the page and never for somebody who saves data.
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  async function solid() {
    if (navigator.connection?.saveData) return;
    await load(me.dataset.three);
    await load(me.dataset.mark);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    box.append(canvas);
    mark = globalThis.mcpMark(canvas, calm);
    if (mark) box.classList.add('live'); else canvas.remove();
  }
  const start = () => { solid().catch(() => { /* the flat mark stays */ }); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
