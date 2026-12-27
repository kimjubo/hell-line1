// 매치 전 메뉴: 전투 / 카드(8장 덱 편성) / 합승
const Menu = (() => {
  const $ = i => document.getElementById(i), RN = ['흔한 승객', '드문 승객', '귀한 승객', '전설의 승객'], KEY = 'line1.v4';
  const TRAINS = [['첫차', '한산하다', '적 요금 75%', .75], ['출근길', '대등하다', '적 요금 100%', 1], ['막차', '만만치 않다', '적 요금 112%', 1.12]];
  const RANK = [[0, '무임승차'], [100, '입석 승객'], [250, '단골 승객'], [450, '정기권 소지자'], [700, '지정석의 주인'], [1000, '1호선의 전설']];
  const BASE = [['citizen', 'drunk', 'drunk', 'bike', 'hw', 'sw', 'cop', 'shock'], ['cop', 'cop', 'hiker', 'drunk', 'drunk', 'citizen', 'sw', 'shock'], ['bike', 'bike', 'hw', 'hw', 'rheum', 'citizen', 'drunk', 'shock']];
  // 해금: 지금까지 가장 높았던 점수로 열린다. 져서 점수가 내려가도 다시 잠기지 않는다. 여기 없는 9장은 처음부터 쓴다
  const UNLOCK = [['zombie', 20], ['pigeon', 50], ['spread', 100], ['gas', 150], ['streamer', 200], ['bboy', 250], ['gym', 310], ['yogurt', 380], ['thief', 450], ['musical', 530], ['dodo', 610], ['alert', 700], ['gongik', 850], ['preacher', 1000]], AT = Object.fromEntries(UNLOCK);
  let st = { decks: BASE.map(d => [...d]), cur: 0, pts: 0, win: 0, lose: 0, train: 0, top: 0, nw: [] }, tab = 'battle', face, go, pick = null, vsT = 0, order = 'cost', foe = null;
  const own = k => st.top >= (AT[k] || 0), nextUp = () => UNLOCK.find(u => u[1] > st.top);
  // 잠긴 카드가 든 덱은 시작 카드로 빈자리를 메운다
  const fit = (d, i) => { const full = d.length >= DSIZE; d = clean(d); if (full) for (const k of [...BASE[i], ...BASE[0], ...BASE[1]]) if (d.length < DSIZE && d.filter(x => x === k).length < DMAX) d.push(k); return d; };
  const clean = d => { const n = {}; return (Array.isArray(d) ? d : []).filter(k => K[k] && own(k) && (n[k] = (n[k] || 0) + 1) <= DMAX).slice(0, DSIZE); };
  function load(o) { if (!o || !Array.isArray(o.decks)) return; st = { ...st, ...o }; st.top = Math.max(+o.top || 0, +st.pts || 0); st.nw = (Array.isArray(o.nw) ? o.nw : []).filter(k => AT[k]); st = { ...st, decks: [0, 1, 2].map(i => fit(Array.isArray(o.decks[i]) ? o.decks[i] : [], i)), cur: clamp(o.cur | 0, 0, 2), train: clamp(o.train | 0, 0, 2) }; }
  try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const deck = () => st.decks[st.cur], cnt = k => deck().filter(x => x === k).length, avg = () => deck().length ? deck().reduce((a, k) => a + K[k].cost, 0) / deck().length : 0;
  const rank = () => { let i = 0; RANK.forEach((r, n) => { if (st.pts >= r[0]) i = n; }); return i; };
  const has = c => c.a === c.b ? cnt(c.a) > 1 : cnt(c.a) && cnt(c.b);
  function card(k, w, cls = '', n = '') { const b = document.createElement('button'); b.className = 'mc r' + K[k].r + ' ' + cls; b.dataset.k = k; b.append(face(k, w)); b.insertAdjacentHTML('beforeend', `<i>${K[k].cost}원</i><b>${K[k].n}</b>${n}${TYPE[k] == null ? '' : `<s class="ty y${TYPE[k]}">${TY[TYPE[k]]}</s>`}`); b.setAttribute('aria-label', K[k].n + ' ' + K[k].cost + '원'); return b; }
  function draw() {
    const d = deck(), full = d.length === DSIZE, i = rank(), nx = RANK[i + 1];
    $('rk').textContent = RANK[i][1]; $('pt').textContent = st.pts + '점'; $('pf').style.width = (nx ? (st.pts - RANK[i][0]) / (nx[0] - RANK[i][0]) * 100 : 100) + '%'; $('rec').textContent = st.win + '승 ' + st.lose + '패';
    const nu = nextUp(); $('nx').textContent = nu ? `다음 카드 ${nu[1]}점` : '모든 카드 획득'; $('t-cards').classList.toggle('new', st.nw.length > 0);
    for (const t of ['battle', 'cards', 'combos']) { $('p-' + t).hidden = t !== tab; $('t-' + t).setAttribute('aria-selected', t === tab); }
    $('menu').className = tab; if (tab === 'battle') {
      $('trains').innerHTML = ''; TRAINS.forEach((t, n) => { const b = document.createElement('button'); b.innerHTML = `<b>${t[0]}</b><small>${t[2]}</small>`; b.setAttribute('aria-pressed', n === st.train); b.onclick = () => { st.train = n; save(); draw(); }; $('trains').append(b); });
      $('ld').textContent = `덱 ${st.cur + 1}, 평균 ${avg().toFixed(1)}원`; $('mini').innerHTML = ''; d.forEach(k => { const c = card(k, 220, 'sm'); c.onclick = () => { tab = 'cards'; draw(); sheet(k); }; $('mini').append(c); }); for (let n = d.length; n < DSIZE; n++) $('mini').insertAdjacentHTML('beforeend', '<div class="mc sm empty"></div>');
      $('fight').disabled = !full; $('fs').textContent = full ? TRAINS[st.train][0] + ' 타고 출발' : `덱에 카드 ${DSIZE - d.length}장이 더 필요합니다`;
    }
    if (tab === 'cards') {
      $('dtabs').innerHTML = ''; st.decks.forEach((_, n) => { const b = document.createElement('button'); b.textContent = '덱 ' + (n + 1); b.setAttribute('aria-pressed', n === st.cur); b.onclick = () => { st.cur = n; pick = null; save(); draw(); }; $('dtabs').append(b); });
      const D = $('deck'); D.innerHTML = ''; D.classList.toggle('swap', !!pick); d.forEach((k, n) => { const c = card(k, 200); c.onclick = () => { if (pick) { d[n] = pick; if (clean(d).length < d.length) { d[n] = k; note('같은 카드는 2장까지입니다'); return; } pick = null; save(); draw(); } else { d.splice(n, 1); save(); draw(); note(K[k].n + ' 뺐습니다'); } }; grab(c, k, n); D.append(c); }); for (let n = d.length; n < DSIZE; n++) D.insertAdjacentHTML('beforeend', '<div class="mc empty"><span>빈자리</span></div>');
      $('avg').textContent = `평균 요금 ${avg().toFixed(1)}원`; $('dn').textContent = pick ? `${K[pick].n} 대신 뺄 카드를 고르세요` : `${d.length} / ${DSIZE}장`; $('cancel').hidden = !pick;
      const L = Object.keys(K).sort((a, b) => own(b) - own(a) || (own(a) ? 0 : AT[a] - AT[b]) || (order === 'cost' ? K[a].cost - K[b].cost : K[b].r - K[a].r || K[a].cost - K[b].cost)), P = (id, l) => { $(id).innerHTML = ''; l.forEach(k => { if (!own(k)) { const c = card(k, 200, 'lock', `<q>${AT[k]}점</q>`); c.setAttribute('aria-label', `${K[k].n}, 잠김, ${AT[k]}점에 열림`); c.onclick = () => sheet(k); $(id).append(c); return; } const c = card(k, 200, cnt(k) ? 'in' : '', cnt(k) ? `<em>${cnt(k)}장</em>` : st.nw.includes(k) ? '<em class="nw">새 카드</em>' : ''); c.onclick = () => add(k); grab(c, k, -1); $(id).append(c); }); };
      P('spells', L.filter(k => K[k].spell)); P('units', L.filter(k => !K[k].spell)); $('sort').textContent = order === 'cost' ? '요금순' : '희귀한 순';
    }
    place();
    if (tab === 'combos') { const C = $('clist'); C.innerHTML = ''; [...COMBO].sort((a, b) => !!has(b) - !!has(a)).forEach(c => { const e = document.createElement('div'); e.className = has(c) ? 'on' : ''; e.append(face(c.a, 110), face(c.b, 110)); e.insertAdjacentHTML('beforeend', `<p><b>${c.n}</b><span>${K[c.a].n} ＋ ${K[c.b].n}</span><small>${c.d}${[...new Set([c.a, c.b])].filter(k => !own(k)).map(k => `. ${K[k].n} ${AT[k]}점에 열림`).join('')}</small></p>`); C.append(e); }); }
  }
  // 전투 장면을 로비의 빈 자리(#view)에 정확히 맞춘다
  function place() { const s = $('stage'), r = $('view').getBoundingClientRect(); s.classList.toggle('off', tab !== 'battle'); if (tab !== 'battle' || r.width < 2) return; for (const [k, v] of [['--vx', r.left], ['--vy', r.top], ['--vw', r.width], ['--vh', r.height]]) s.style.setProperty(k, v + 'px'); }
  // 누르면 더하고, 덱이 꽉 찼으면 바꿀 카드를 고르게 한다
  function add(k) { st.nw = st.nw.filter(x => x !== k); if (cnt(k) >= DMAX) return note('같은 카드는 2장까지입니다'); if (deck().length >= DSIZE) { pick = k; draw(); $('p-cards').scrollTop = 0; return; } pick = null; deck().push(k); save(); draw(); note(K[k].n + ' 넣었습니다'); }
  // 끌어다 놓기. 마우스는 바로, 손가락은 잠깐 누르거나 옆으로 끌면 들린다. 길게 눌렀다 그냥 떼면 카드 정보
  let dg = null, eat = 0;
  function grab(c, k, from) {
    c.oncontextmenu = e => { e.preventDefault(); if (!dg) sheet(k, from < 0 ? undefined : from); };
    c.addEventListener('click', e => { if (performance.now() < eat) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    c.onpointerdown = e => { if (e.button || dg) return; const g = dg = { c, k, from, x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse' }; if (g.touch) g.t = setTimeout(() => dg === g && lift(g), 320); };
  }
  function lift(g) { g.on = 1; pick = null; $('deck').classList.remove('swap'); const w = g.c.offsetWidth, q = g.el = g.c.cloneNode(true); q.querySelector('canvas').replaceWith(face(g.k, 200)); q.classList.add('fly'); q.style.width = w + 'px'; document.body.append(q); g.c.classList.add('hole'); g.w = w; moveTo(g, g.x, g.y); g.s = setInterval(() => { const p = $('p-cards'), r = p.getBoundingClientRect(); if (g.cy < r.top + 60) p.scrollTop -= 14; else if (g.cy > r.bottom - 60) p.scrollTop += 14; }, 16); }
  function slotAt(x, y) { const e = document.elementFromPoint(x, y), s = e && e.closest('#deck .mc'); return s ? [...$('deck').children].indexOf(s) : e && e.closest('.dk') ? -1 : -2; }
  function moveTo(g, x, y) { g.cx = x; g.cy = y; g.el.style.transform = `translate(${x - g.w / 2}px,${y - g.w * .75}px) rotate(-3deg)`; const n = slotAt(x, y);[...$('deck').children].forEach((e, i) => e.classList.toggle('hot', i === n)); }
  function end(ok) {
    const g = dg; dg = null; if (!g) return; clearTimeout(g.t); if (!g.on) return; clearInterval(g.s); g.el.remove(); g.c.classList.remove('hole'); eat = performance.now() + 350; const d = deck(), n = slotAt(g.cx, g.cy); if (!ok) return draw();
    if (g.touch && Math.hypot(g.cx - g.x, g.cy - g.y) < 8) { draw(); return sheet(g.k, g.from < 0 ? undefined : g.from); }
    if (g.from >= 0) { if (n >= 0 && n < d.length) [d[g.from], d[n]] = [d[n], d[g.from]]; else if (n === -2) { d.splice(g.from, 1); note(K[g.k].n + ' 뺐습니다'); } }
    else if (n > -2) { const put = n >= 0 && n < d.length; if (cnt(g.k) - (put && d[n] === g.k ? 1 : 0) >= DMAX) note('같은 카드는 2장까지입니다'); else if (put) d[n] = g.k; else if (d.length < DSIZE) d.push(g.k); else note('바꿀 카드 위에 놓으세요'); }
    save(); draw();
  }
  addEventListener('pointermove', e => { const g = dg; if (!g || e.pointerId !== g.id) return; const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y); if (!g.on) { if (g.touch ? dx > 10 && dx > dy : dx + dy > 6) { clearTimeout(g.t); lift(g); } else if (g.touch && dy > 10) { clearTimeout(g.t); dg = null; return; } else return; } moveTo(g, e.clientX, e.clientY); });
  addEventListener('pointerup', e => dg && e.pointerId === dg.id && end(1)); addEventListener('pointercancel', e => dg && e.pointerId === dg.id && end(0)); document.addEventListener('touchmove', e => { if (dg && dg.on) e.preventDefault(); }, { passive: false });
  let nt; function note(s) { $('note').textContent = s; $('note').hidden = false; clearTimeout(nt); nt = setTimeout(() => $('note').hidden = true, 1900); }
  // 마우스를 올리면 카드 설명이 옆에 뜬다. 손가락에는 뜨지 않는다(길게 누르면 카드 정보)
  let hv = null, ht, hw;
  function unhover() { clearTimeout(ht); clearInterval(hw); hv = null; $('hov').hidden = true; }
  function hover(c) {
    const k = c.dataset.k, u = K[k], h = $('hov'), t = TYPE[k]; h.className = 'r' + u.r;
    h.innerHTML = `<small>${u.spell ? '전체공격 마법' : RN[u.r]}, ${u.cost}원</small><b>${u.n}</b>${own(k) ? '' : `<p class="lk">최고 점수 ${AT[k]}점에 열립니다</p>`}<p>${u.d}.</p>${t == null ? '' : `<p><s class="ty y${t}">${TY[t]}</s> ${TY[(t + 1) % 3]}에 강하고 ${TY[(t + 2) % 3]}에 약하다</p>`}${u.spell ? '' : `<p class="st">체력 <b>${u.hp}</b> 공격 <b>${Math.round(u.pow * 100)}</b> 걸음 <b>${word(u.spd, [1.5, '느림', 2, '보통', '빠름'])}</b></p>`}${COMBO.filter(c => c.a === k || c.b === k).map(c => `<p class="cb"><b>${c.n}</b> ${K[c.a === k ? c.b : c.a].n}와 함께: ${c.d}</p>`).join('')}`.replace(/([가-힣])와 함께/g, (_, x) => x + ((x.charCodeAt(0) - 44032) % 28 ? '과' : '와') + ' 함께');
    h.hidden = false; const r = c.getBoundingClientRect(), w = h.offsetWidth, H = h.offsetHeight, W = innerWidth, V = innerHeight; let x, y;
    if (c.classList.contains('card')) { x = r.left + r.width / 2 - w / 2; y = $('fr').getBoundingClientRect().top - H - 8; } else { x = r.right + 10 + w < W ? r.right + 10 : r.left - w - 10; y = r.top; }
    h.style.left = clamp(x, 8, Math.max(8, W - w - 8)) + 'px'; h.style.top = clamp(y, 8, Math.max(8, V - H - 8)) + 'px';
    clearInterval(hw); hw = setInterval(() => { if (!c.isConnected || !c.matches(':hover')) unhover(); }, 150);
  }
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || e.buttons || dg) return; const c = e.target.closest && e.target.closest('[data-k]'); if (c === hv) return; unhover(); if (c) { hv = c; ht = setTimeout(() => c.isConnected && hover(c), 180); } });
  for (const t of ['pointerdown', 'wheel', 'keydown']) addEventListener(t, unhover, { capture: true, passive: true });
  const word = (v, a) => a[v < a[0] ? 1 : v < a[2] ? 3 : 4];
  function sheet(k, slot) {
    const u = K[k], n = cnt(k), full = deck().length >= DSIZE, S = $('sheet'); S.hidden = false; const box = S.firstElementChild; box.innerHTML = ''; box.className = 'r' + u.r; box.append(face(k, 330)); const spd = word(u.spd, [1.5, '느림', 2, '보통', '빠름']);
    box.insertAdjacentHTML('beforeend', `<div><small>${u.spell ? '전체공격 마법' : RN[u.r]}</small><h2 class="han">${u.n}</h2><p>${u.d}.</p>${TYPE[k] == null ? '' : `<p><s class="ty y${TYPE[k]}">${TY[TYPE[k]]}</s> ${TY[(TYPE[k] + 1) % 3]}에 강하고 ${TY[(TYPE[k] + 2) % 3]}에 약하다</p>`}<dl><div><dt>요금</dt><dd>${u.cost}원</dd></div>${u.spell ? '<div><dt>대상</dt><dd>적 전체</dd></div><div><dt>발동</dt><dd>즉시</dd></div>' : `<div><dt>체력</dt><dd>${u.hp}</dd></div><div><dt>공격</dt><dd>${Math.round(u.pow * 100)}</dd></div><div><dt>걸음</dt><dd>${spd}</dd></div>`}</dl>${COMBO.filter(c => c.a === k || c.b === k).map(c => `<p class="cb"><b>합승 ${c.n}</b> 짝은 ${K[c.a === k ? c.b : c.a].n}, ${c.d}</p>`).join('')}<nav></nav></div>`);
    const nav = box.querySelector('nav'), B = (t, f, m) => { const b = document.createElement('button'); b.textContent = t; b.className = m ? 'm' : ''; b.onclick = f; nav.append(b); return b; }, close = () => { S.hidden = true; AU.hush(); };
    if (!own(k)) { box.querySelector('h2').insertAdjacentHTML('afterend', `<p class="lk">최고 점수 ${AT[k]}점에 열립니다. 지금 ${st.top}점</p>`); B('목소리 듣기', () => AU.unit(k)); B('닫기', close); nav.lastChild.focus(); return; }
    if (n < DMAX) B(n ? '한 장 더 넣기' : '덱에 넣기', () => { if (full) { pick = k; $('p-cards').scrollTop = 0; } else { deck().push(k); save(); } close(); draw(); }, 1); if (n) B(n > 1 ? '한 장 빼기' : '덱에서 빼기', () => { const d = deck(); d.splice(slot ?? d.lastIndexOf(k), 1); save(); close(); draw(); }, n >= DMAX); B('목소리 듣기', () => AU.unit(k)); B('닫기', close); nav.firstChild.focus();
  }
  function vs() {
    foe = BOTS[Math.floor(Math.random() * BOTS.length)]; const V = $('vs'); V.hidden = false; $('v1').textContent = foe.n; $('v0').textContent = RANK[rank()][1]; $('vd0').innerHTML = $('vd1').innerHTML = ''; deck().forEach(k => $('vd0').append(face(k, 120))); foe.d.forEach((k, n) => { if (n < 8) $('vd1').append(face(k, 120)); }); V.classList.remove('on'); void V.offsetWidth; V.classList.add('on'); AU.init(); AU.UNIT.dodo(); AU.tell('depart', 250);
    clearTimeout(vsT); vsT = setTimeout(begin, 2600);
  }
  function begin() { if ($('vs').hidden) return; clearTimeout(vsT); $('vs').hidden = true; hide(); go(st.train, TRAINS[st.train][3], [...deck()], foe); }
  function show(t) { if (t) tab = t; pick = null; $('menu').hidden = false; document.body.classList.add('lobby'); draw(); }
  function hide() { $('menu').hidden = true; $('sheet').hidden = true; document.body.classList.remove('lobby'); }
  function result(w) { const d = w === 0 ? [20, 30, 40][st.train] : w === 1 ? -[20, 15, 10][st.train] : 0, was = rank(), t0 = st.top; st.pts = Math.max(0, st.pts + d); st.top = Math.max(st.top, st.pts); const got = UNLOCK.filter(u => u[1] > t0 && u[1] <= st.top).map(u => u[0]); st.nw.push(...got); if (w === 0) st.win++; if (w === 1) st.lose++; save(); return { d, got, next: nextUp(), pts: st.pts, up: rank() > was ? RANK[rank()][1] : '' }; }
  function init(f, start) {
    face = f; go = start; new ResizeObserver(place).observe($('view')); addEventListener('resize', place); $('p-battle').onscroll = place; for (const t of ['battle', 'cards', 'combos']) $('t-' + t).onclick = () => { if (tab === 'cards' && t !== 'cards' && st.nw.length) { st.nw = []; save(); } tab = t; pick = null; draw(); $('p-' + t).scrollTop = 0; };
    $('fight').onclick = vs; $('vs').onclick = begin; $('edit').onclick = () => { tab = 'cards'; draw(); }; $('cancel').onclick = () => { pick = null; draw(); }; $('sort').onclick = () => { order = order === 'cost' ? 'rare' : 'cost'; draw(); }; $('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').hidden = true; };
    $('rand').onclick = () => { const l = [...UNITS, ...UNITS].filter(own).sort(() => Math.random() - .5), sp = SPELLS.filter(own), d = [sp[Math.floor(Math.random() * sp.length)], ...UNITS.filter(k => K[k].cost <= 10)]; for (const k of l) if (d.length < DSIZE && d.filter(x => x === k).length < DMAX) d.push(k); st.decks[st.cur] = d; pick = null; save(); draw(); }; $('reco').onclick = () => { st.decks[st.cur] = [...BASE[st.cur]]; pick = null; save(); draw(); }; $('clear').onclick = () => { st.decks[st.cur] = []; pick = null; save(); draw(); };
    addEventListener('keydown', e => { if ($('menu').hidden || e.key !== 'Escape') return; if (!$('sheet').hidden) { $('sheet').hidden = true; e.preventDefault(); } else if (pick) { pick = null; draw(); e.preventDefault(); } });
  }
  return { init, show, hide, result, load, again: vs, get state() { return st; }, get fresh() { return st.win + st.lose === 0; }, get tab() { return tab; }, get foe() { return foe; }, set foe(f) { foe = f; }, get open() { return !$('menu').hidden; } };
})();
