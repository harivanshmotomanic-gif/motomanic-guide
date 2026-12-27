// Flat wiring diagram: diagram.start(element, {ctl, volt, img, parts, lang, ico, names})
// Connection texts come from demo3d.links, so the 3D view and this diagram always say the same.
window.diagram = (() => {
  const W = 1000;
  function start(el, o) {
    const HT = ['light', 'ind', 'horn', 'buzz'].some(k => o.parts.includes(k)) ? 1900 : ['dcdc', 'speedo'].some(k => o.parts.includes(k)) ? 1450 : 1125;
    const LK = demo3d.links, COL = demo3d.colours, has = p => ['motor', 'ctl', 'batt', 'mcb', 'key'].includes(p) || o.parts.includes(p), t = a => a[o.lang];
    const hex = c => '#' + COL[c].toString(16).padStart(6, '0'), nm = k => t(demo3d.names[k]);
    // ---- parts: x, y, width, height, picture ----
    const ph = (f, x, y, w, h) => `<image href="img/${f}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
    const ic = (k, x, y, q) => `<svg x="${x}" y="${y}" width="${q}" height="${q}" viewBox="0 0 48 48">${o.ico[k]}</svg>`;
    const body = o.ctl === 'grey' ? '#7a8592' : '#1787dc', bolts = [[290, 'red', '+'], [360, 'yellow'], [410, 'green'], [460, 'blue'], [540, 'black', '−'], [620, 'brown'], [670, 'grey'], [720, 'white']];
    const box = {
      batt: [30, 60, 240, 170, `<rect x="45" y="82" width="210" height="130" rx="12" fill="#263a5e"/><rect x="45" y="72" width="210" height="22" rx="6" fill="#14181f"/><text x="150" y="150" text-anchor="middle" font-size="44" fill="#fff">${o.volt || '48-72V'}</text><text x="95" y="203" text-anchor="middle" font-size="46" fill="#fff">+</text><text x="205" y="203" text-anchor="middle" font-size="46" fill="#fff">−</text>`],
      mcb: [40, 290, 110, 100, `<rect x="62" y="300" width="66" height="80" rx="8" fill="#1565d8"/><rect x="78" y="318" width="34" height="44" rx="5" fill="#fff"/>`],
      motor: [640, 40, 330, 250, ph(o.img, 655, 48, 300, 225)],
      ctl: [250, 500, 550, 200, `<rect x="250" y="500" width="550" height="200" rx="18" fill="${body}"/><rect x="430" y="560" width="190" height="80" rx="10" fill="#ffffff26"/><path d="M285 660h40M385 660h110M590 660h180" stroke="#ffffff40" stroke-width="10" stroke-linecap="round"/>${bolts.map(b => `<circle cx="${b[0]}" cy="522" r="19" fill="${hex(b[1])}" stroke="#fff" stroke-width="5"/>${b[2] ? `<text x="${b[0]}" y="534" text-anchor="middle" font-size="34" fill="#fff">${b[2]}</text>` : `<circle cx="${b[0]}" cy="522" r="6" fill="#aeb8c4"/>`}`).join('')}`],
      key: [30, 900, 160, 170, ph('keysw', 38, 906, 144, 158)], throttle: [240, 900, 160, 170, ph('r_throttle', 248, 906, 144, 158)], speed: [420, 900, 160, 170, ph('r_speed', 428, 906, 144, 158)],
      ndr: [600, 900, 160, 170, ph('r_ndr', 608, 906, 144, 158)], brake: [780, 900, 170, 170, ph('r_brake', 788, 906, 154, 158)],
      dcdc: [40, 1210, 200, 190, ph('r_dcdc', 48, 1216, 184, 178)], speedo: [380, 1210, 260, 190, ph('r_meter', 390, 1216, 240, 178)],
      light: [50, 1700, 180, 140, ic('light', 95, 1718, 90)], ind: [290, 1700, 180, 140, ic('ind', 335, 1718, 90)], horn: [530, 1700, 180, 140, ic('horn', 575, 1718, 90)], buzz: [770, 1700, 190, 140, ic('buzz', 820, 1718, 90)]
    };
    // ---- wires: link id, colour, corner points, thickness ----
    // switches the customer fits: headlight, horn button, flasher and indicator switch
    const swb = (k, x) => `<g stroke="none"><rect x="${x - 34}" y="1558" width="68" height="68" rx="12" fill="#fff" stroke="#4d5a70" stroke-width="4"/>${k === 'light' ? `<path d="M${x} 1572v10l16 20M${x} 1606v8" fill="none" stroke="#14181f" stroke-width="6" stroke-linecap="round"/>` : k === 'horn' ? `<rect x="${x - 20}" y="1596" width="40" height="14" rx="4" fill="#4d5a70"/><rect x="${x - 13}" y="1574" width="26" height="22" rx="6" fill="#e01b24"/>` : `<path d="M${x - 26} 1592l20-15v30zM${x + 26} 1592l-20-15v30z" style="fill:#ff9d00"/>`}${(k === 'light' ? [['स्विच', 'Switch']] : k === 'horn' ? [['बटन', 'Button']] : [['फ्लैशर', 'Flasher'], ['स्विच', 'switch']]).map((a, i, L) => `<text x="${x - 42}" y="${1601 + (i - (L.length - 1) / 2) * 27}" text-anchor="end" font-size="24" fill="#14181f">${t(a)}</text>`).join('')}</g>`;
    const w = [], add = (lk, c, p, q = 9) => { if (LK[lk][0].every(has)) w.push({ lk, c, p, q }); };
    const bun = (lk, cs, x0, y0, lane, x1, y1) => cs.forEach((c, i) => { const d = (i - (cs.length - 1) / 2) * 15, s = x1 > x0 ? -1 : 1; add(lk, c, [[x0 + d, y0], [x0 + d, lane + s * d], [x1 + d, lane + s * d], [x1 + d, y1]]); });
    add('bplus', 'red', [[95, 230], [95, 300]], 15); add('bplus', 'red', [[95, 380], [95, 466], [290, 466], [290, 505]], 15); add('bminus', 'black', [[205, 230], [205, 440], [540, 440], [540, 505]], 15);
    ['yellow', 'green', 'blue', 'brown', 'grey', 'white'].forEach((c, i) => { const x = bolts.find(b => b[1] === c)[0], y = 318 + i * 18, m = 690 + i * 28; add('phase', c, [[x, 505], [x, y], [m, y], [m, 272]], 11); });
    ['red', 'black', 'blue', 'yellow', 'green'].forEach((c, i) => add('hall', c, [[800, 560 + i * 16], [874 + i * 15, 560 + i * 16], [874 + i * 15, 272]], 7));
    add('keyb', 'black', [[290, 466], [230, 466], [230, 748], [90, 748], [90, 905]]); add('keyr', 'red', [[285, 700], [285, 786], [130, 786], [130, 905]]);
    bun('thr', ['red', 'black', 'green'], 340, 700, 838, 320, 905); bun('spd', ['yellow', 'black', 'brown'], 500, 700, 830, 500, 905); bun('ndr', ['white', 'black', 'blue'], 655, 700, 838, 680, 905); bun('brk', ['black', 'white'], 752, 700, 838, 865, 905);
    add('rv', 'black', [[418, 700], [418, 740]]); add('rv', 'green', [[444, 700], [444, 740]]);
    add('cvr', 'red', [[285, 700], [285, 786], [215, 786], [215, 1140], [120, 1140], [120, 1216]]); add('mred', 'red', [[285, 700], [285, 786], [215, 786], [215, 1140], [445, 1140], [445, 1216]]);
    const gnd = [[205, 230], [205, 262], [16, 262], [16, 1172]];
    add('cvb', 'black', [...gnd, [80, 1172], [80, 1216]]); add('mgnd', 'black', [...gnd, [80, 1172]]); add('mgnd', 'green', [[80, 1172], [405, 1172], [405, 1216]]);
    add('mspd', 'purple', [[590, 700], [590, 1100]]); add('mspd', 'yellow', [[590, 1100], [590, 1172], [500, 1172], [500, 1216]]);
    add('mlight', 'dblue', [[396, 1396], [396, 1446], [172, 1446], [172, 1708]]); add('mind', 'sky', [[606, 1396], [606, 1466], [405, 1466], [405, 1708]]); add('mind', 'orange', [[626, 1396], [626, 1486], [430, 1486], [430, 1708]]);
    [['light', 140], ['ind', 380], ['horn', 620], ['buzz', 860]].forEach(([k, c]) => { const n = 'l_' + k; add(n, 'yellow', [[236, 1300], [300, 1300], [300, 1516], [c - 15, 1516], [c - 15, k === 'buzz' ? 1708 : 1562]]); if (k !== 'buzz') { add(n, 'yellow', [[c - 15, 1624], [c - 15, 1708]]); if (has('dcdc') && has(k)) w[w.length - 1].sw = swb(k, c - 15); add(n, 'black', [[80, 1216], [80, 1172], [16, 1172], [16, 1672], [c - 48, 1672], [c - 48, 1708]]); } });
    add('l_buzz', 'blue', [[695, 868], [770, 868], [770, 1486], [895, 1486], [895, 1708]]);
    // rounded corners
    const path = p => { let d = `M${p[0]}`; for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(16, l1 / 2, l2 / 2); if (!l1 || !l2) continue; d += `L${b[0] - (b[0] - a[0]) / l1 * r} ${b[1] - (b[1] - a[1]) / l1 * r}Q${b} ${b[0] + (c[0] - b[0]) / l2 * r} ${b[1] + (c[1] - b[1]) / l2 * r}`; } return d + `L${p[p.length - 1]}`; };
    const pin = (x, y, n) => `<rect x="${x - n / 2}" y="${y}" width="${n}" height="24" rx="5" fill="#f4f6f8" stroke="#5b6777" stroke-width="3"/>`;
    const on = Object.keys(box).filter(has), dot = (x, y, k) => k ? `<circle cx="${x}" cy="${y}" r="10" fill="#14181f" stroke="#fff" stroke-width="3"/>` : '';
    const tag = (k, y) => { const b = box[k], s = nm(k), n = Math.max(96, s.length * (k === 'speed' ? 13 : o.lang ? 16 : 17) + 24), cx = b[0] + b[2] / 2; return `<rect class="tg2" x="${cx - n / 2}" y="${y}" width="${n}" height="44" rx="12"/><text x="${cx}" y="${y + 32}" text-anchor="middle" font-size="31">${s}</text>`; };
    const ty = { batt: 14, mcb: 0, motor: 0, ctl: 578 };
    el.innerHTML = `<div class="dgz"><button data-q="1" aria-label="+">+</button><button data-q="-1" aria-label="−">−</button></div><div class="dgw"><svg viewBox="0 0 ${W} ${HT}" role="group" aria-label="${t(['वायरिंग डायग्राम', 'Wiring diagram'])}"><g class="bx">${on.map(k => `<rect class="bg" data-n="${k}" x="${box[k][0]}" y="${box[k][1]}" width="${box[k][2]}" height="${box[k][3]}" rx="20"/>`).join('')}</g>
      <g class="wr">${w.map((q, i) => `<g data-w="${i}"><path d="${path(q.p)}" stroke="transparent" stroke-width="30"/><path d="${path(q.p)}" stroke="#eef2f7" stroke-width="${q.q + 9}"/><path d="${path(q.p)}" stroke="#4d5a70" stroke-width="${q.q + 3}"/><path d="${path(q.p)}" stroke="${hex(q.c)}" stroke-width="${q.q}"/>${q.sw || ''}</g>`).join('')}</g><g class="fl"></g>
      <g class="pn">${dot(215, 786, has('dcdc') || has('speedo'))}${dot(215, 1140, has('dcdc') && has('speedo'))}${dot(290, 466, 1)}${dot(205, 262, has('dcdc') || has('speedo'))}${dot(695, 868, has('buzz') && has('ndr') && has('dcdc'))}${dot(80, 1172, has('dcdc') && has('speedo'))}${has('speedo') ? `<rect x="574" y="1084" width="32" height="34" rx="6" fill="#149447" stroke="#fff" stroke-width="3"/>` : ''}
      ${pin(431, 738, 56)}<text x="431" y="796" text-anchor="middle" font-size="25">${t(['दिशा उलटें', 'Reverse'])}</text></g>
      ${on.map(k => `<g class="nd" data-k="${k}" tabindex="0" role="button" aria-label="${nm(k)}"><rect x="${box[k][0]}" y="${box[k][1]}" width="${box[k][2]}" height="${box[k][3]}" rx="20" fill="transparent"/>${box[k][4]}${tag(k, k === 'batt' ? 8 : k === 'motor' ? 0 : k === 'ctl' ? 578 : k === 'mcb' ? 392 : box[k][1] + box[k][3] - 6)}</g>`).join('')}</svg></div>`;
    const wrap = el.querySelector('.dgw'), svg = wrap.firstChild, fl = svg.querySelector('.fl'); let sel = null, z = 1;
    const info = document.createElement('div'); info.className = 'dgi'; info.hidden = true; el.append(info);
    function pick(k, only) {
      sel = k; svg.classList.toggle('sel', !!k); const ids = only ? [only] : Object.keys(LK).filter(i => k && LK[i][0].includes(k) && w.some(q => q.lk === i)), near = new Set(ids.flatMap(i => LK[i][0]));
      svg.querySelectorAll('[data-w]').forEach(g => g.classList.toggle('on', ids.includes(w[g.dataset.w].lk)));
      svg.querySelectorAll('[data-k]').forEach(g => { g.classList.toggle('me', !only && g.dataset.k === k); g.classList.toggle('nr', near.has(g.dataset.k)); });
      svg.querySelectorAll('[data-n]').forEach(g => { g.classList.toggle('me', !only && g.dataset.n === k); g.classList.toggle('nr', near.has(g.dataset.n)); });
      fl.innerHTML = w.filter(q => ids.includes(q.lk)).map(q => `<path d="${path(q.p)}"/>`).join('');
      info.hidden = !k; document.body.classList.toggle('dgo', !!k); if (!k) return;
      info.innerHTML = `<div class="ih"><h2>${only ? t(['यह तार', 'This wire']) : o.lang ? `${nm(k)}: ${ids.length} connection${ids.length > 1 ? 's' : ''}` : `${nm(k)} के ${ids.length} कनेक्शन`}</h2><button data-all>${t(['बंद करें', 'Close'])}</button></div><ul>${ids.map(i => `<li><span>${LK[i][1].map(c => `<i style="background:${hex(c)}"></i>`).join('')}</span><b>${t(LK[i][2])}</b></li>`).join('')}</ul>`;
      // keep the chosen part clear of the panel
      const n = svg.querySelector(`[data-k="${k}"]`).getBoundingClientRect(), top = innerHeight - info.offsetHeight - 80; if (n.bottom > top) scrollBy({ top: n.bottom - top + 20, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }
    const zoom = v => { const o0 = z; z = Math.max(1, Math.min(4, v)); const cx = (wrap.scrollLeft + wrap.clientWidth / 2) / (wrap.clientWidth * o0), cy = (wrap.scrollTop + wrap.clientHeight / 2) / Math.max(1, wrap.scrollHeight); wrap.classList.toggle('z', z > 1); svg.style.width = z * 100 + '%'; let x = cx, y = cy; if (o0 === 1 && sel && z > 1) { const b = box[sel]; x = (b[0] + b[2] / 2) / W; y = (b[1] + b[3] / 2) / HT; } wrap.scrollLeft = x * wrap.scrollWidth - wrap.clientWidth / 2; wrap.scrollTop = y * wrap.scrollHeight - wrap.clientHeight / 2; };
    svg.addEventListener('click', e => { const n = e.target.closest('[data-k]'), g = e.target.closest('[data-w]'); if (n) return pick(n.dataset.k === sel ? null : n.dataset.k); if (g) { const q = w[g.dataset.w]; return pick(LK[q.lk][0][0], q.lk); } pick(null); });
    svg.addEventListener('keydown', e => { const n = e.target.closest('[data-k]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(n.dataset.k); } if (e.key === 'Escape') pick(null); });
    info.addEventListener('click', e => { if (e.target.closest('[data-all]')) pick(null); }); el.querySelector('.dgz').addEventListener('click', e => { const b = e.target.closest('button'); if (b) zoom(z * (b.dataset.q > 0 ? 1.5 : 1 / 1.5)); });
    const P = new Map(); let d0 = 0, z0 = 1; const gap = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    wrap.addEventListener('pointerdown', e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 2) { d0 = gap(); z0 = z; } }); wrap.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 2 && d0) zoom(z0 * gap() / d0); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => wrap.addEventListener(k, e => { P.delete(e.pointerId); d0 = 0; }));
    return { pick, wires: w };
  }
  return { start };
})();
