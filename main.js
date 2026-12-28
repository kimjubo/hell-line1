// 화면, 카메라, 조작
(() => {
'use strict';
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, OUT = '#14201d';
const cv = $('cv'), ov2 = $('ovl'), g2 = ov2.getContext('2d');
let ren, scene, cam3, train, world, W = 1, H = 1, D = 1, q = 0, humans = new Map(), goods = new Map(), camX = END / 2, camTo = null, manual = 0, shake = 0, dist = 0, day = 0, riv = 0, clock = 0, tilt = 0, LT, nt = 0, spark = 0, sparkT = 0, zm = 1, white = 0;
const v3 = new T3.Vector3(), o3 = new T3.Object3D(), col = new T3.Color();

function init3() {
  ren = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); scene = new T3.Scene(); scene.background = new T3.Color('#0c1614'); cam3 = new T3.PerspectiveCamera(34, 1, .5, 260);
  const hm = new T3.HemisphereLight('#f6ffdc', '#4e5d55', .78); scene.add(hm); const k = new T3.DirectionalLight('#fff8e0', .72); k.position.set(-5, 9, 8); scene.add(k); const b = new T3.DirectionalLight('#a8d0ff', .18); b.position.set(6, 3, 6); scene.add(b); const rim = new T3.DirectionalLight('#ffb070', 0); rim.position.set(2, 5, -7); scene.add(rim); LT = { hm, k, b, rim };
  train = makeTrain(scene); world = makeWorld(scene);
}
/* ---------- 카드 초상: 실제 모델을 한 장씩 찍는다 ---------- */
const FACE = {}, BGC = ['#a9bfae', '#8fc0d2', '#e6a0b4', '#f0cb4e'];
function magic(k, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), P = (col, ...p) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); }, C = (x, y, r, col, n = 9) => { const p = []; for (let i = 0; i < n; i++) p.push(x + Math.cos(i / n * 6.283 + x) * r, y + Math.sin(i / n * 6.283 + x) * r); P(col, ...p); };
  if (k === 'shock') { P('#1b2a5e', 0, 0, w, 0, w, h, 0, h); P('#2c4391', 0, 0, 330, 0, 90, h, 0, h); P('#3f5fc0', 330, 0, 430, 0, 250, h, 90, h); for (const y of [92, 128]) { g.fillStyle = '#0c1330'; g.fillRect(0, y, w, 9); } P('#0c1330', 150, 200, 264, 96, 378, 200, 352, 214, 264, 132, 176, 214); P('#fff3a8', 318, 92, 148, 372, 262, 366, 176, 640, 408, 300, 288, 306, 392, 92); P('#ffd23c', 318, 92, 392, 92, 288, 306, 262, 366, 148, 372); P('#ffffff', 336, 118, 366, 118, 250, 322, 200, 344); for (const [x, y] of [[90, 480], [420, 470], [452, 210], [70, 250]]) P('#fff3a8', x, y - 30, x + 9, y - 8, x + 32, y, x + 9, y + 8, x, y + 30, x - 9, y + 8, x - 32, y, x - 9, y - 8); }
  if (k === 'gas') { P('#5f9a8a', 0, 0, w, 0, w, h, 0, h); P('#4a7d70', 0, 470, w, 430, w, h, 0, h); for (const [x, y, r] of [[60, 190, 120], [180, 100, 96], [40, 380, 130], [330, 150, 84]]) C(x, y, r, '#cfe0d6'); for (const [x, y, r] of [[250, 300, 70], [170, 330, 104], [80, 440, 124], [220, 470, 96], [150, 590, 118], [330, 610, 88], [40, 640, 100], [470, 640, 70]]) { C(x + 8, y + 10, r, '#b9cec3'); C(x, y, r, '#f4f8f2'); } P('#1c2422', 300, 262, 318, 246, 482, 352, 470, 372); P('#ffd23c', 284, 250, 304, 226, 334, 246, 314, 272); P('#d8382b', 418, 312, 528, 380, 528, 440, 398, 352); P('#1c2422', 440, 372, 470, 392, 452, 452, 424, 440); }
  if (k === 'alert') { P('#e8b13c', 0, 0, w, 0, w, h, 0, h); for (let i = 0; i < 9; i++) { const a0 = i / 9 * 6.283, a1 = a0 + .35; P('#f4cd6a', 264, 330, 264 + Math.cos(a0) * 700, 330 + Math.sin(a0) * 700, 264 + Math.cos(a1) * 700, 330 + Math.sin(a1) * 700); } g.save(); g.translate(264, 336); g.rotate(-.14); P('#14201d', -128, -230, 128, -230, 142, -216, 142, 216, 128, 230, -128, 230, -142, 216, -142, -216); P('#f4f6ea', -122, -190, 122, -190, 122, 190, -122, 190); P('#d8382b', -122, -190, 122, -190, 122, -104, -122, -104); g.fillStyle = '#fff'; g.font = '46px ' + FONT; g.textAlign = 'center'; g.fillText('긴급 재난', 0, -130); P('#d8382b', 0, -78, 88, 74, -88, 74); P('#fff', -9, -30, 9, -30, 6, 32, -6, 32); g.fillStyle = '#fff'; g.fillRect(-7, 42, 14, 14); g.fillStyle = '#8b978f'; for (const [y, l] of [[100, 190], [126, 190], [152, 120]]) g.fillRect(-95, y, l, 13); g.restore(); g.strokeStyle = '#d8382b'; g.lineWidth = 15; for (const s of [-1, 1]) for (const r of [200, 240]) { g.beginPath(); g.arc(264, 336, r, s > 0 ? -.4 : Math.PI - .4, s > 0 ? .4 : Math.PI + .4); g.stroke(); } }
  return c;
}
function shoot() {
  const keep = S; newGame(1, false); const sc = new T3.Scene(), w = 528, h = 672; sc.add(new T3.HemisphereLight('#ffffff', '#59675f', .8)); const k = new T3.DirectionalLight('#fff6dd', .8); k.position.set(-3, 5, 6); sc.add(k); ren.setPixelRatio(1); ren.setSize(w, h, false);
  for (const kind in K) {
    if (K[kind].spell) { FACE[kind] = magic(kind, w, h); continue; }
    const u = mk(kind, 0, 20, 0); u.v = kind === 'citizen' ? 0 : 0; u.yaw = .5; u.q = qy(.5); u.near = ['cop', 'gongik', 'drunk'].includes(kind) ? 1 : 0; S.units = [u]; S.t = 1.9; for (let i = 0; i < 70; i++) { upright(u, kind === 'thief' || kind === 'rheum' ? .28 : 0, kind === 'drunk' ? .1 : 0, 0, 300, 1 / 60); limbs(u, 1 / 60); }
    const m = new Human(u, sc); for (let i = 0; i < 40; i++) m.pose(u); m.ring.visible = false; if (m.cart && kind === 'bike') { m.cart.rotation.set(0, .5 - Math.PI / 2, 0); } else if (m.cart) m.cart.position.set(19.35, 0, -.45); sc.background = new T3.Color(BGC[K[kind].r]); const tall = lerp((u.b.st + u.b.top) * 1.13, 2.8, .4) + (kind === 'preacher' ? .25 : 0), c = new T3.PerspectiveCamera(22, w / h, .1, 50); c.position.set(20 + (m.cart ? -.2 : 0), tall * .56, 1 + tall * 2.42); c.lookAt(20 + (m.cart ? -.2 : kind === 'preacher' ? -.12 : 0), tall * .5, 0); ren.render(sc, c);
    const cn = document.createElement('canvas'); cn.width = w; cn.height = h; cn.getContext('2d').drawImage(cv, 0, 0); FACE[kind] = cn; m.drop();
  } S = keep;
}
const face = (k, w = 528) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * 14 / 11); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(FACE[k], 0, 0, c.width, c.height); return c; };

// 화면 배율보다 촘촘하게 그려 줄이고(슈퍼샘플링), 느린 기기에서도 화면 본래 해상도 밑으로는 내리지 않는다
const nat = () => Math.min(3, devicePixelRatio || 1), LV = [2, 1.5, 1.25, 1], pr = () => { const top = Math.max(nat(), Math.min(3, nat() * LV[q])); return Math.max(nat(), Math.min(top, Math.sqrt(11e6 / (W * H)))); };
function size() { const r = $('stage').getBoundingClientRect(); if (r.width < 2 || !ren) return; W = r.width; H = r.height; D = pr(); ren.setPixelRatio(D); ren.setSize(W, H, false); const d2 = Math.max(1.5, nat()); ov2.width = W * d2; ov2.height = H * d2; g2.setTransform(d2, 0, 0, d2, 0, 0); cam3.aspect = W / H; cam3.updateProjectionMatrix(); }
// 열차 단면이 화면 높이에 들어오되, 좁은 화면에서도 가로로 최소 반 칸 이상 보이게
const T17 = Math.tan(17 * Math.PI / 180), camD0 = () => Math.max(5.7 / 2 / T17, 6.8 / 2 / T17 / cam3.aspect), zMax = () => Math.max(1, 24.5 / (camD0() * T17 * cam3.aspect)), camD = () => camD0() * zm, half = () => camD() * Math.tan(17 * Math.PI / 180) * cam3.aspect;
const clampCam = () => { const m = Math.min(half() - 1.2, END / 2); camX = clamp(camX, m, END - m); };
// 휠과 핀치: 가리킨 자리를 붙잡은 채로 확대, 축소한다
function zoom(f, px) { const nx = px == null ? 0 : px / W * 2 - 1, h0 = half(); zm = clamp(zm * f, .5, zMax()); camX += nx * (h0 - half()); if (px != null) { manual = 4; camTo = null; } clampCam(); }
const P2 = (x, y, z) => { v3.set(x, y, z).project(cam3); return [(v3.x + 1) * W / 2, (1 - v3.y) * H / 2, v3.z]; };

/* ---------- 한 프레임 ---------- */
function render(dt, frozen) {
  clock += dt; shake = Math.max(0, shake - dt * 2.2); const p = S.ph === 'run' ? S.pt / RUN : 0, sp = S.ph === 'run' && !S.over ? Math.sin(clamp(p) * Math.PI) ** .6 : 0; if (!frozen) dist += sp * dt * 19;
  const i = S.st, wd = i > 9 || i === 9 && S.ph === 'run' && p > .45 ? 1 : 0, wr = i === 11 && S.ph === 'run' && p > .16 && p < .8 ? 1 : 0; day += clamp(wd - day, -dt * 1.6, dt * 1.6); riv += clamp(wr - riv, -dt * 3, dt * 3);
  // 터널을 빠져나오는 순간은 눈부시게
  const out = day > .5; if (day < .5) col.set('#0c1614').lerp(new T3.Color('#fffbe0'), Math.max(0, day - .15) * 2.8); else col.set('#fffbe0').lerp(new T3.Color('#6fb0a8'), (day - .5) * 2); scene.background.copy(col);
  world.tunnel.visible = !out; world.city.visible = out; world.river.visible = riv > .5; world.near.visible = world.mid.visible = riv < .5; const cx = camX;
  if (!out) { world.slide(world.ribs, dist, 1, cx); world.slide(world.lamps, dist, 1, cx); } else { world.slide(world.near, dist, 1, cx, 1); world.slide(world.mid, dist, 1, cx, 1); world.slide(world.farb, dist, 1, cx, 1); world.slide(world.poles, dist, 1, cx); if (riv > .5) { world.slide(world.truss, dist, 1, cx); world.glints.userData.z = -14; world.slide(world.glints, dist, 1, cx, 1); } } world.slide(world.ties, dist, 1, cx);
  let off = null; if (S.ph === 'open') off = 0; else if (S.pt > RUN - 1.9 && !S.over) off = 70 * ((RUN - S.pt) / 1.9) ** 2; else if (S.pt < 1.7 && S.t > 2) off = -70 * (S.pt / 1.7) ** 2; world.plat.visible = off != null; if (off != null) { world.plat.position.x = off; world.setSign(ST[Math.min(ST.length - 1, S.ph === 'open' ? S.st : off > 0 ? S.st + 1 : S.st)] + '역'); }
  // 지하 터널: 역을 떠나면 형광등이 깜빡이다 꺼지고, 다음 역이 다가오면 다시 들어온다
  const want = !out && S.ph === 'run' && S.pt > .8 && S.pt < RUN - 1.5 && !S.over ? 1 : 0; nt += clamp(want - nt, -dt * 1.9, dt * 1.5); spark = Math.max(0, spark - dt * 5); white = Math.max(0, white - dt * 1.6); let dkn = clamp(nt); if (!calm && dkn > 0 && dkn < 1) dkn = clamp(dkn + Math.sin(dkn * 21) * .22 * (1 - dkn)); const lit = 1 - dkn, bz = calm ? .5 : Math.pow(Math.abs(((camX + dist) / 16 % 1) - .5) * 2, 7);
  LT.hm.intensity = .78 * lit + .035 * dkn + spark * .28 * dkn; LT.k.intensity = .72 * lit + spark * .75 * dkn; LT.b.intensity = .18 * lit + .03 * dkn; LT.rim.intensity = dkn * (.75 + bz * 1.3); LT.rim.color.set(Math.floor((camX + dist) / 16 + .5) % 3 < 2 ? '#ff9a55' : '#86c4e8'); train.U.k.value = dkn; train.U.d.value = calm ? 0 : dist; train.U.f.value = spark; train.haze.forEach(m => m.visible = dkn > .01); train.paper.forEach(m => m.color.setScalar(.12 + .88 * lit)); AU.dark(mode === 'play' ? dkn : 0);
  // 터널에 막 들어선 1초만 완전한 실루엣, 그 뒤로는 유닛이 제 빛을 되찾는다
  GLOW.value = dkn * clamp((S.pt - 1.9) / .6) * .95; RIMW.value = crawl > 60 ? 0 : clamp(H / camD() / (2 * T17) * .026, 1.8, 3.6) * 2 / H; ASP.value = W / H;
  // 카메라
  const d = camD(), jx = calm ? 0 : Math.sin(clock * 31) * .006 * sp + Math.sin(clock * 67) * shake * .05, jy = calm ? 0 : Math.sin(clock * 23) * .008 * sp + Math.sin(clock * 83) * shake * .07; cam3.position.set(camX + jx, 2.62 + jy, d); cam3.lookAt(camX + jx, 1.12 + jy, 0); tilt *= Math.max(0, 1 - dt * 2.6); if (!calm) cam3.rotateZ(tilt * .075); cam3.updateMatrixWorld();
  // 열차
  const dk = S.ph === 'open' ? Math.min(clamp(S.pt / .35), S.spawn.length || S.units.some(u => u.board) ? 1 : clamp((OPEN - S.pt) / .35)) : 0;
  train.cars.forEach((c, n) => { const o = S.own[n], see = Math.abs(n * CW + 4.5 - camX) < half() * 1.35 + 5; c.m.visible = see; c.mat.color.set(o < 0 ? '#ffffff' : o ? '#dba79c' : '#93add2'); c.sg.visible = o >= 0; if (o >= 0) c.sg.material.color.set(TEAMC[o]); c.doors.forEach(e => { e.visible = see; e.position.x = e.userData.x + e.userData.s * dk * .62; }); c.gates.forEach((e, s) => { e.visible = false; }); });
  let k = 0; for (let c = 0; c < CARS; c++) for (const z of [-.93, .77]) for (let n = 0; n < 8; n++) { o3.position.set(c * CW + 1 + n, 2.72, z); o3.rotation.set(0, 0, calm ? 0 : tilt * .9 + Math.sin(clock * 2.1 + c + n * .15) * (.05 + sp * .12)); o3.updateMatrix(); train.straps.setMatrixAt(k++, o3.matrix); } train.straps.instanceMatrix.needsUpdate = true;
  // 사람
  const seen = new Set(), put = (u, s) => { seen.add(u.id); let h = humans.get(u.id); if (!h) humans.set(u.id, h = new Human(u, scene)); h.g.visible = Math.abs(u.p.x - camX) < half() * 1.35 + 2; if (h.g.visible) h.pose(u, s); };
  S.units.forEach(u => put(u, 0)); S.seats.forEach(r => r.forEach(s => s && s.u && put(s.u, 0))); S.dead.forEach(u => put(u, u.dt > 1.5 ? (u.dt - 1.5) * .62 : 0));
  if (off != null && off >= 0) for (const t of [0, 1]) (S.ph === 'open' ? S.spawn.filter(s => s.t === t).map(s => s.k) : S.q[t]).slice(0, 6).forEach((kd, n) => { const id = 'w' + t + kd + n; let u = waiters[id]; if (!u) { u = waiters[id] = mk(kd, t, 0, 0); S.nid--; u.id = id; u.yaw = 0; u.q = qy(0); } const x = off + homeCar(t) * CW + DOORX[t] + (n % 3 - 1) * .62; u.st = 'wait'; const dx = x - u.p.x; u.p.x = x; u.p.z = -3.4 - Math.floor(n / 3) * .7; u.p.y = u.b.st - .05; if (Math.abs(dx) > .5) u.L.forEach(l => { l.p.x += dx; }); u.vel = V(); limbs(u, 1 / 60); put(u, 0); });
  for (const [id, h] of humans) if (!seen.has(id)) { h.drop(); humans.delete(id); }
  const gs = new Set(); for (const p of S.props) { gs.add(p.id); let m = goods.get(p.id); if (!m) { m = new T3.Mesh(goodsG[p.g], humanMat); scene.add(m); goods.set(p.id, m); } m.position.set(p.p.x, p.p.y - Math.max(0, p.age - 4.4) * .3, p.p.z); m.quaternion.set(p.q.x, p.q.y, p.q.z, p.q.w); } for (const [id, m] of goods) if (!gs.has(id)) { scene.remove(m); goods.delete(id); }
  ren.render(scene, cam3); overlay();
}
const waiters = {}; let cp0 = '';
/* ---------- 글자와 체력 막대 ---------- */
const word = (t, x, y, s, c, rot = 0) => { g2.save(); g2.translate(x, y); g2.rotate(rot); g2.font = `400 ${s}px ${FONT}`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = s * .24; g2.strokeStyle = OUT; g2.strokeText(t, 0, 0); g2.fillStyle = c; g2.fillText(t, 0, 0); g2.restore(); };
// 체력 막대: 다친 유닛만 보여주고, 겹치면 위로 비켜 세운다
const LIFT = new WeakMap(), hurtBar = u => u.k !== 'thief' && u.hp < u.mh - .5 && u.hp > 0;
function barLift() {
  const L = [], w = H / camD() / (2 * T17) * .5; for (const u of S.units) if (!u.board && hurtBar(u) && Math.abs(u.p.x - camX) < half() + 1) { const [x, y] = P2(u.p.x, u.p.y + u.b.top + (u.k === 'musical' ? .42 : .2), u.p.z); L.push({ u, x, y }); }
  L.sort((a, b) => a.u.id - b.u.id); L.forEach((a, i) => { let y = a.y; for (let n = 0; n < 6; n++) { const h = L.find((b, j) => j < i && Math.abs(b.x - a.x) < w + 4 && Math.abs(b.t - y) < 9); if (!h) break; y = h.t - 9; } a.t = y; const o = LIFT.get(a.u) || 0; LIFT.set(a.u, o + (a.y - y - o) * .2); });
}
function overlay() {
  g2.clearRect(0, 0, W, H); const U = H / camD() / (2 * Math.tan(17 * Math.PI / 180)); // 1 단위가 몇 픽셀인지
  const t0 = targetCar(0), t1 = targetCar(1);
  for (let c = 0; c < CARS; c++) { const [x, y] = P2(c * CW + 4.5, 3.1, 1.75); if (x < -160 || x > W + 160) continue; const o = S.own[c], s = clamp(U * .26, 13, 22), home = c === (o ? 4 : 0) && !S.seats[c].some(e => e && e.team === o), far = CW * U < 130, txt = far ? c + 1 + '' : `${c + 1}번 칸` + (o < 0 ? '' : home ? ' 기지' : ' 점령');
    g2.font = `400 ${s}px ${FONT}`; const w = g2.measureText(txt).width + s * 1.3, h = s * 1.55; g2.fillStyle = o < 0 ? OUT : TEAMC[o]; g2.beginPath(); g2.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g2.fill(); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(txt, x, y + 1);
    for (const t of [0, 1]) if ((t ? t1 : t0) === c) { const n = need(c), a = Math.min(n, crowd(c, t)), z = s * (far ? .4 : .72); for (let i = 0; i < n; i++) { g2.fillStyle = i < a ? TEAMC[t] : '#14201daa'; g2.strokeStyle = '#fff'; g2.lineWidth = 1.6; g2.beginPath(); g2.arc(x + (t ? 1 : -1) * (w / 2 + z * .9 + i * z * 1.25), y, z / 2, 0, 7); g2.fill(); g2.stroke(); } } }
  barLift();
  for (const u of S.units) {
    if (u.board || Math.abs(u.p.x - camX) > half() + 2) continue; const top = u.b.top + (u.k === 'musical' ? .42 : .2), [x, y0] = P2(u.p.x, u.p.y + top, u.p.z), y = y0 - (LIFT.get(u) || 0), w = U * .5, bar = hurtBar(u);
    if (bar) { g2.fillStyle = OUT; g2.fillRect(x - w / 2 - 1, y - 3, w + 2, 6); g2.fillStyle = TEAMC[u.team]; g2.fillRect(x - w / 2, y - 2, w * clamp(u.hp / u.mh), 4); }
    if (u.ace) { g2.font = `400 ${clamp(U * .15, 11, 17)}px ${FONT}`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineWidth = 4; g2.strokeStyle = OUT; const s = `★ ${u.nm}씨 ${u.kl}`; g2.strokeText(s, x, y - 12); g2.fillStyle = '#ffe45c'; g2.fillText(s, x, y - 12); } const mx0 = bar ? w / 2 : 0; if (u.boost) { g2.fillStyle = '#ffe07a'; g2.beginPath(); g2.moveTo(x - mx0 - 12, y + 4); g2.lineTo(x - mx0 - 3, y + 4); g2.lineTo(x - mx0 - 7.5, y - 5); g2.fill(); } if (u.slow) { g2.fillStyle = '#ff9ccc'; g2.beginPath(); g2.moveTo(x + mx0 + 3, y - 4); g2.lineTo(x + mx0 + 12, y - 4); g2.lineTo(x + mx0 + 7.5, y + 5); g2.fill(); }
    if (u.par === -1) { const z = U * .13, b = y - U * .12; g2.fillStyle = OUT; g2.fillRect(x - z, b - z * 2.9, z * 2, z * 3); g2.fillStyle = Math.sin(clock * 12) > 0 || calm ? '#ff5a3c' : '#fff'; g2.fillRect(x - z * .75, b - z * 2.6, z * 1.5, z * 2.4); g2.fillStyle = '#fff'; g2.font = `500 ${z * 2}px sans-serif`; g2.textAlign = 'center'; g2.fillText('!', x, b - z * 1.3); }
    if (u.k === 'yogurt' && !u.par) for (let i = 0; i < 2; i++) { const r = (clock * .6 + i / 2) % 1; g2.globalAlpha = 1 - r; g2.fillStyle = '#c9f5a8'; g2.font = `700 ${U * .24}px sans-serif`; g2.textAlign = 'center'; g2.fillText('+', x + (i ? 1 : -1) * U * .35, y + U * .5 - r * U * .8); g2.globalAlpha = 1; }
    if (u.par > 0) for (let i = 0; i < 3; i++) { const a = clock * 4 + i * 2.1, cap = i ? cp0 : cp0 = (S.units.find(v => v.id === u.par) || {}).k; g2.fillStyle = '#ffe45c'; g2.font = `500 ${U * .16}px sans-serif`; g2.fillText(cap === 'dodo' ? '道' : '✝', x + Math.cos(a) * U * .3, y + U * .16 + Math.sin(a) * U * .07); }
    if ((u.k === 'musical' || u.k === 'sw') && !u.par) for (let i = 0; i < 3; i++) { const r = (clock * .55 + i / 3 + u.id * .1) % 1; g2.globalAlpha = 1 - r; g2.fillStyle = u.k === 'sw' ? '#ffe07a' : '#ffa6d2'; g2.font = `500 ${U * .26}px sans-serif`; g2.textAlign = 'center'; g2.fillText(i % 2 ? '♪' : '♬', x + Math.sin(r * 5 + i * 2) * U * .3 + (i - 1) * U * .3, y - r * U * .7); g2.globalAlpha = 1; }
    if (u.k === 'preacher' && u.tg.length) { const [mx, my] = P2(u.p.x + Math.sin(u.yaw) * .6, 1.75, u.p.z), dr = Math.sin(u.yaw) > 0 ? 0 : Math.PI; g2.lineWidth = 3; g2.strokeStyle = '#fff'; for (let i = 0; i < 3; i++) { const r = (clock * 1.3 + i / 3) % 1; g2.globalAlpha = 1 - r; g2.beginPath(); g2.arc(mx, my, U * (.1 + r * .75), dr - .45, dr + .45); g2.stroke(); } g2.globalAlpha = 1; }
  }
  for (const f of S.fx) { const [x, y] = P2(f.x, f.y, f.z); if (x < -80 || x > W + 80) continue; if (f.bolt) { const k = f.t / .5; if (k > 1) continue; g2.globalAlpha = 1 - k * k; for (const [lw, c] of [[U * .16, '#5a8cff'], [U * .07, '#ffffff']]) { g2.strokeStyle = c; g2.lineWidth = lw; g2.lineJoin = 'miter'; g2.beginPath(); const top = P2(f.x + (f.r - .5), 2.95, f.z), n = 6; for (let i = 0; i <= n; i++) { const j = i % n ? Math.sin(i * 7.3 + f.r * 40 + Math.floor(f.t * 22)) * U * .2 : 0; g2.lineTo(lerp(top[0], x, i / n) + j, lerp(top[1], y, i / n)); } g2.stroke(); } g2.globalAlpha = 1; continue; } if (f.star) { const k = f.t / .17, r = U * (f.big ? .62 : .34) * (.5 + k * .7); g2.save(); g2.translate(x, y); g2.rotate(f.r); for (const [m, c] of [[1, '#ff4b2b'], [.76, '#ffd23c'], [.48, '#ffffff']]) { g2.fillStyle = c; g2.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, z = r * m * (i % 2 ? .46 : i % 4 ? .8 : 1); g2.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g2.fill(); } g2.restore(); continue; }
    const k = f.t / 1.1, z = k < .1 ? lerp(1.9, 1, k * 10) : 1; g2.globalAlpha = clamp((1 - k) * 3); word(f.s, x, y - k * U * .5, clamp(U * (f.big ? .42 : .27), f.big ? 20 : 14, 58) * z, f.col, f.col === '#ffd23c' ? f.r * .35 : 0); g2.globalAlpha = 1; }
  for (const t of [0, 1]) if (S.gas[t] > 0) { const al = Math.min(1, S.gas[t], (6 - S.gas[t]) * 2 + .1); for (const u of S.units) if (u.team === t && !u.board) { const [x, y] = P2(u.p.x, 0, u.p.z); if (x < -99 || x > W + 99) continue; for (let i = 0; i < 4; i++) { const r = (clock * .33 + i / 4 + u.id * .17) % 1; g2.globalAlpha = al * .5 * Math.sin(r * Math.PI); g2.fillStyle = i % 2 ? '#f4f8f2' : '#cfe0d6'; g2.beginPath(); for (let n = 0; n < 9; n++) { const a = n / 9 * 6.283 + i; g2.lineTo(x + Math.sin(i * 9 + u.id) * U * .5 + Math.cos(a) * U * (.3 + r * .4), y - r * U * 1.9 + Math.sin(a) * U * (.26 + r * .35)); } g2.fill(); } } g2.globalAlpha = 1; }
  if (white > 0) { g2.globalAlpha = white * .55; g2.fillStyle = '#f2f6ff'; g2.fillRect(0, 0, W, H); g2.globalAlpha = 1; }
  pill();
}
/* ---------- 알약 미니맵 ---------- */
const mm = $('mm'), mg = mm.getContext('2d'); let mw = 0;
function pill() {
  const w = mm.clientWidth, h = mm.clientHeight, d = Math.max(2, nat()); if (!w) return; if (mw !== w * d) { mw = mm.width = w * d; mm.height = h * d; } mg.setTransform(d, 0, 0, d, 0, 0); mg.clearRect(0, 0, w, h); mg.save(); mg.beginPath(); mg.roundRect(0, 0, w, h, h / 2); mg.clip(); const X = x => x / END * w;
  for (let c = 0; c < CARS; c++) { mg.fillStyle = S.own[c] < 0 ? '#b9c0ae' : TEAMC[S.own[c]]; mg.fillRect(X(c * CW), 0, w / CARS + 1, h); const t = [0, 1].find(t => S.hold[t] > 0 && targetCar(t) === c); if (t != null) { mg.fillStyle = TEAMC[t]; const k = clamp(S.hold[t] / (S.own[c] < 0 ? .7 : HOLD)), z = w / CARS * k; mg.fillRect(t ? X((c + 1) * CW) - z : X(c * CW), 0, z, h); } } mg.fillStyle = '#f3f1e2'; for (let c = 1; c < CARS; c++) mg.fillRect(X(c * CW) - 1, 0, 2, h);
  for (const u of S.units) { mg.fillStyle = TEAMC[u.team]; mg.strokeStyle = '#fff'; mg.lineWidth = 1.5; mg.beginPath(); mg.arc(X(u.p.x), h * (.5 + u.p.z * .12), 3.2, 0, 7); mg.fill(); mg.stroke(); } mg.restore();
  const a = X(Math.max(0, camX - half())), b = X(Math.min(END, camX + half())); mg.strokeStyle = OUT; mg.lineWidth = 3; mg.beginPath(); mg.roundRect(a + 1.5, 1.5, b - a - 3, h - 3, h / 2 - 1.5); mg.stroke();
}
{ let on = false; const go = e => { const r = mm.getBoundingClientRect(); camTo = clamp((e.clientX - r.left) / r.width) * END; manual = 5; }; const box = $('map'); box.onpointerdown = e => { on = true; box.setPointerCapture(e.pointerId); go(e); }; box.onpointermove = e => on && go(e); box.onpointerup = box.onpointercancel = () => on = false; }

/* ---------- 조작부 ---------- */
let mode = 'title', speed = 1, diff = 1, handKey = '', mapKey = '';
let foeN = '적', mult = 1, res = null;
const short = k => ({ rheum: '류마티즘', hw: '하드웨어', sw: '소프트웨어', cop: '경찰', musical: '뮤지컬', gongik: '공익', preacher: '광인', yogurt: '요구르트', streamer: '유튜버', pigeon: '비둘기', dodo: '도인', bike: '자전거' })[k] || K[k].n;
// 양쪽 승강장: 다음 역에서 누가 탈지 서로 보인다
const pk = ['', '']; function plats() { for (const t of [0, 1]) { const key = S.q[t].join(); if (pk[t] === key && $('pl' + t).childElementCount) continue; pk[t] = key; const el = $('pl' + t); el.innerHTML = '<b>' + (t ? foeN : '우리 승강장') + '</b><span></span>'; for (const k of S.q[t].slice(0, 9)) { const c = face(k, Math.round(28 * Math.max(1.5, nat()))); c.title = K[k].n; el.lastChild.append(c); } if (!S.q[t].length) el.lastChild.textContent = '비어 있음'; for (const c of combosIn(S.q[t])) { const e = document.createElement('em'); e.textContent = c.n; el.append(e); } el.setAttribute('aria-label', (t ? '적' : '우리') + ' 승강장: ' + (S.q[t].map(k => K[k].n).join(', ') || '비어 있음')); } }
function brk() { const b = $('brk'), g = S.gauge[0], full = g >= 100, ok = canBrake(0), s = !full ? Math.floor(g) + '%' : ok ? '당기기' : '정차 중'; $('bf').style.height = g + '%'; b.classList.toggle('ok', ok); b.disabled = !ok; if ($('bs').textContent !== s) $('bs').textContent = s; }
const pull = () => { if (mode === 'play' && brake(0)) { AU.init(); brk(); } };
function hud() {
  const key = S.deck[0].slice(0, 5).join(); if (key !== handKey) { handKey = key; $('hand').innerHTML = ''; S.deck[0].slice(0, 5).forEach((k, i) => { const b = document.createElement('button'); b.className = 'card' + (i > 3 ? ' nx' : TYPE[k] == null ? '' : ' ht'); b.append(face(k, Math.round(88 * Math.max(1.5, nat())))); b.insertAdjacentHTML('beforeend', i > 3 ? '<b>다음</b>' : `<div class="tx"><b>${K[k].n}</b><small>${K[k].d}</small></div><i></i><u class="tag"></u>${TYPE[k] == null ? '<s class="ty"></s>' : `<s class="ty y${TYPE[k]}">${TY[TYPE[k]]}</s>`}<div class="cv"></div>`); if (i > 3) { b.tabIndex = -1; b.setAttribute('aria-label', '다음 카드 ' + K[k].n); } else b.onclick = () => buy(i); $('hand').append(b); }); }
  const f = S.fare[0]; $('won').textContent = Math.floor(f) + '원'; $('fill').style.width = f / FMAX * 100 + '%';[...$('hand').children].slice(0, 4).forEach((b, i) => { const k = S.deck[0][i], cost = costOf(k), p = clamp(f / cost), prc = b.querySelector('i'), tg = b.querySelector('u'), sale = S.sale === k, txt = (sale ? '반값 ' : '') + cost + '원';
    if (prc.textContent !== txt) { prc.textContent = txt; prc.className = sale ? 'sale' : ''; }
    const had = combosIn(S.q[0]), hit = combosIn([...S.q[0], k]).find(c => !had.includes(c)), H4 = S.deck[0].slice(0, 4), pal = hit || COMBO.find(c => !had.includes(c) && (c.a === c.b ? c.a === k && H4.filter(x => x === k).length > 1 : (c.a === k && H4.includes(c.b)) || (c.b === k && H4.includes(c.a)))), tt = hit ? (W < 600 ? '합승!' : '합승! ' + hit.n) : pal && W >= 600 ? '＋' + short(pal.a === k ? pal.b : pal.a) : ''; if (tg.textContent !== tt) { tg.textContent = tt; tg.className = 'tag' + (hit ? ' hit' : ''); } b.classList.toggle('combo', !!hit); b.classList.toggle('no', p < 1); b.lastChild.style.height = (1 - p) * 100 + '%'; const fv = favor(k, 0), ty = b.querySelector('s'), ar = fv > .25 ? ' ▲' : fv < -.25 ? ' ▼' : ''; if (TYPE[k] != null && ty.dataset.a !== ar) { ty.dataset.a = ar; ty.innerHTML = TY[TYPE[k]] + (ar && `<small>${ar.trim()}</small>`); b.classList.toggle('good', fv > .25); b.setAttribute('aria-label', `${K[k].n}, ${TY[TYPE[k]]}${ar ? fv > 0 ? ', 지금 유리' : ', 지금 불리' : ''}`); } });
  const sw = $('swp'); sw.disabled = !S.swap[0]; sw.setAttribute('aria-pressed', swapping && !!S.swap[0]); $('hand').classList.toggle('swapping', swapping && !!S.swap[0]);
  const sl = S.sale ? `${SALE[S.sale]}: ${K[S.sale].n} 반값` : TRANSFER.includes(S.st + 1) ? '다음은 환승역, 시민이 몰려온다' : ''; if ($('queue').textContent !== sl) $('queue').textContent = sl; plats(); brk(); const run = S.ph === 'run', nx = Math.min(ST.length - 1, S.st + (run ? 1 : 0)); $('stn').textContent = (run ? '다음 ' : '') + ST[nx]; $('sub').textContent = (run ? `${Math.max(1, Math.ceil(RUN - S.pt))}초 뒤 문 열림` : '문이 열렸습니다') + `, 종점까지 ${ST.length - 1 - S.st}역`;
  const ms = S.own.join(); if (ms !== mapKey) { mapKey = ms; $('map').setAttribute('aria-label', '점령 상황: ' + S.own.map((o, c) => `${c + 1}번 칸 ${o < 0 ? '비어 있음' : o ? '적' : '아군'}`).join(', ')); }
}
// 환승: 버튼을 누르고 버릴 카드를 고른다
let swapping = false; const swapMode = () => { if (mode === 'play' && !S.over && S.swap[0]) { swapping = !swapping; hud(); } }; $('swp').onclick = swapMode;
function buy(i) { if (mode !== 'play' || S.over) return; AU.init(); if (swapping && S.swap[0]) { swapping = false; if (swap(0, i)) AU.fx('sale'); hud(); return; } const k = S.deck[0][i]; if (play(0, i)) AU.unit(k); else AU.fx('no'); hud(); }
function banner(t, c) { const b = $('banner'); b.className = 'han ' + c; b.innerHTML = '<span></span>'; b.firstChild.textContent = t; $('tip').hidden = true; if (tipT > 0 && tipT > 3.5 && tip > 0 && tip < 9) tip--; tipT = Math.max(2.1, Math.min(tipT, 2.1)); void b.offsetWidth; b.classList.add('on'); }
// 추임새: 맞은 유닛, 적과 맞붙어 밀치는 유닛, 점령한 유닛이 한마디씩 한다. 간격은 소리 쪽에서 띄운다
let shT = 0; const shU = new Map();
function shout(u, n) { if (!u || (shU.get(u.id) || -99) > clock - 9) return; if (AU.shout(u.k, n, (u.p.x - camX) / half())) shU.set(u.id, clock); }
// 만담 짝: 편과 상관없이 가까이 마주치면 주고받는다. 같은 만담은 45초에 한 번
const SKITS = [['dodo', 'zombie'], ['cop', 'drunk']], skT = [0, 0];
function chatter(dt) {
  if ((shT -= dt) > 0 || S.over) return; shT = .35; const L = S.units.filter(u => !u.board && u.st !== 'ko' && !K[u.k].spell && Math.abs(u.p.x - camX) < half()), near = u => L.some(v => v.team !== u.team && Math.abs(v.p.x - u.p.x) < 1.1), any = a => a[Math.floor(Math.random() * a.length)];
  const M = S.units.filter(u => !u.board && u.st !== 'ko' && Math.abs(u.p.x - camX) < half() + 2);
  for (let n = 0; n < SKITS.length; n++) if (clock > skT[n] && M.some(u => u.k === SKITS[n][0] && M.some(v => v.k === SKITS[n][1] && Math.abs(v.p.x - u.p.x) < 4)) && AU.skit(n, c => { if (mode === 'play') toast(K[c[2]].n + ': ' + c[0], 3); })) { skT[n] = clock + 45; return; }
  const hurt = L.filter(u => u.st === 'hurt'), push = L.filter(u => u.st !== 'hurt' && u.seat < 0 && near(u)); if (hurt.length && Math.random() < .55) shout(any(hurt), 0); else if (push.length) shout(any(push), Math.random() < .68 ? 1 : 2);
}
function events() {
  for (const e of S.ev) {
    if (mode !== 'play') continue; const vis = e.x == null || Math.abs(e.x - camX) < half() + 3;
    if (e.e === 'cap') { const w = S.units.filter(u => u.team === e.t && !u.board && u.st !== 'ko' && Math.floor(u.p.x / CW) === e.c); if (w.length) shout(w[Math.floor(Math.random() * w.length)], 2); banner(e.t ? `적이 ${e.c + 1}번 칸 점령` : `${e.c + 1}번 칸 점령!`, e.t ? 'e' : 'p'); AU.fx(e.t ? 'lose' : 'cap'); shake = calm ? 0 : 1; if (!manual) camTo = null; } else if (e.e === 'near') { AU.station(ST[e.st], TRANSFER.includes(e.st)); caption(ST[e.st]); } else if (e.e === 'brake') { banner(e.t ? '적이 급출발!' : '급정거!', e.t ? 'e' : 'p'); AU.fx('brake'); } else if (e.e === 'lurch') { tilt = -e.d; shake = calm ? 0 : 1.6; AU.fx('wall', { big: 1 }); } else if (e.e === 'combo') { toast((e.t ? '적 합승: ' : '합승: ') + e.n, e.t); if (!e.t) AU.fx('combo'); } else if (e.e === 'spell') { banner((e.t ? '적의 ' : '') + K[e.k].n + '!', e.t ? 'e' : 'p'); if (e.t) AU.UNIT[e.k](); shake = calm ? 0 : e.k === 'shock' ? 1.6 : .5; if (e.k === 'shock') white = calm ? .25 : .9; } else if (e.e === 'sale') { toast(SALE[e.k] + '! ' + K[e.k].n + ' 반값', 2); AU.fx('sale'); } else if (e.e === 'revive') { if (vis) AU.fx('revive'); } else if (e.e === 'jam') { banner('만원 열차! 밀기 쉬워진다', 'n'); AU.fx('brake'); } else if (e.e === 'transfer') toast('환승역! 양쪽에 시민 2명 공짜', 2); else if (e.e === 'ace') { if (!e.t) AU.fx('ace'); } else if (e.e === 'rush') { banner('러시아워! 요금 1.6배', 'n'); AU.tell('rush', 300); } else if (e.e === 'over') { if (e.t === 0) AU.fx('win'); AU.tell(e.t === 0 ? 'win' : e.t === 1 ? 'lose' : 'draw', 900); const was = S; setTimeout(() => { if (S === was && S.over && mode === 'play') { res = Menu.result(S.over.t); show('over'); } }, 1900); } else if (vis) { AU.fx(e.e, e); if (e.e === 'wall' || e.e === 'hit' && e.big) { shake = Math.max(shake, calm ? 0 : e.e === 'wall' ? .5 : .22); if (!calm && clock - sparkT > .42) { spark = 1; sparkT = clock; } } }
  } S.ev = [];
}
function toast(s, t) { const e = document.createElement('div'); e.className = 't' + t; e.textContent = s; $('toast').append(e); while ($('toast').childElementCount > 3) $('toast').firstChild.remove(); setTimeout(() => e.remove(), 2800); }
let capT; function caption(n) { const c = $('cap'); c.textContent = '이번 역은 ' + (n + '역').replace('역역', '역') + '입니다'; c.hidden = false; clearTimeout(capT); capT = setTimeout(() => c.hidden = true, 3200); }
// 카메라가 볼 곳: 적과 가장 많이 뒤엉킨 무리. 자전거와 소매치기는 돌아다니기만 해서 빼고, 보던 싸움이 비슷하게 크면 계속 본다
let foc = null;
function front() {
  if (S.over) return camX;
  const L = S.units.filter(u => !u.board && u.st !== 'ko' && u.k !== 'bike' && u.k !== 'thief'), heat = L.map(u => { let h = 0; for (const v of L) if (v.team !== u.team) { const d = Math.abs(v.p.x - u.p.x); if (d < 3) h += 1 - d / 3; } return Math.min(h, 3); });
  let best = 0, at = null;
  L.forEach((u, i) => { if (!heat[i]) return; let s = 0, x = 0; L.forEach((v, j) => { if (Math.abs(v.p.x - u.p.x) < 3) { s += heat[j]; x += heat[j] * v.p.x; } }); x /= s; if (foc != null && Math.abs(x - foc) < 3) s *= 1.5; if (s > best) { best = s; at = x; } });
  if (at != null) return foc = at;
  foc = null; const a = L.filter(u => !u.team).map(u => u.p.x), b = L.filter(u => u.team).map(u => u.p.x), t0 = targetCar(0) * CW + 4.5, t1 = targetCar(1) * CW + 4.5;
  if (a.length && b.length) { let near = 1e9, m = camX; for (const x of a) for (const y of b) if (Math.abs(x - y) < near) { near = Math.abs(x - y); m = (x + y) / 2; } return m; }
  return a.length ? lerp(Math.max(...a), t0, .5) : (t0 + t1) / 2;
}
function btns(L) { $('go').innerHTML = ''; L.forEach(([t, s, f, m]) => { const b = document.createElement('button'); b.className = m ? 'm' : ''; b.textContent = t; if (s) { const q = document.createElement('small'); q.textContent = s; b.append(q); } b.onclick = () => { AU.init(); f(); }; $('go').append(b); }); }
function show(m) {
  mode = m; AU.music(m === 'title' && 'lobby'); if (m === 'title') { $('ov').hidden = true; zm = 1; Menu.show(); return; }
  $('ov').hidden = false; $('ov').scrollTop = 0; const T = $('ttl'), M = $('msg');
  if (m === 'pause') { T.textContent = '잠시 정차'; M.innerHTML = '<p>앞 열차와의 간격 조정으로 잠시 정차하고 있습니다.</p><p><b>떼는 힘을 이기고, 힘은 재주를 이기고, 재주는 떼를 이긴다.</b> 카드의 ▲는 지금 유리, ▼는 불리하다는 뜻입니다. 다친 적은 버티는 힘이 약해져 칸을 빼앗기 쉽습니다.</p><p>숫자 키 1~4로 카드를 고르고, R 키로 환승(역마다 한 번 카드 교체)하고, 스페이스로 비상 손잡이를 당깁니다. 화면을 끌면 옆 칸으로 움직이고, 마우스 휠이나 두 손가락으로 확대하고 축소합니다.</p>'; btns([['계속하기', '', resume, 1], ['로비로 나가기', '', title]]); }
  if (m === 'over') { const o = S.over, s = S.stat; T.textContent = o.t === 0 ? '열차 접수!' : o.t === 1 ? '강제 하차' : '무승부'; M.innerHTML = `<p>${o.why}.</p><p>${s.good[0] + s.bad[0] > 3 ? `유리한 카드 ${s.good[0]}장, 불리한 카드 ${s.bad[0]}장.${s.bad[0] > s.good[0] ? ' 적 승강장을 보고 상성을 맞추면 훨씬 쉬워진다.' : ''}</p><p>` : ''}쓰러뜨린 적 ${s.kill[0]}명, 점령 ${s.cap[0]}번, 합승 ${s.combo[0]}번, 비상 손잡이 ${s.brake[0]}번, 소매치기 수입 ${s.steal[0].toFixed(1)}원.</p>${res ? `<p class="pts">${res.d > 0 ? '+' : ''}${res.d}점, 지금 ${res.pts}점${res.up ? `. 새 등급: ${res.up}` : ''}</p>` : ''}<div id="got"></div><div id="mvp"></div>`; if (res) { if (res.got.length) { AU.fx('ace'); for (const k of res.got) { const e = document.createElement('div'); e.append(face(k, 220)); e.insertAdjacentHTML('beforeend', `<p><small>새 카드 획득!</small><b>${K[k].n}</b><span>${K[k].d}</span></p>`); $('got').append(e); } } else if (res.next) $('got').innerHTML = `<p class="up">다음 카드 ${K[res.next[0]].n}까지 ${res.next[1] - res.pts}점</p>`; } const v = S.mvp[0]; if (v) { $('mvp').append(face(v.k)); const e = document.createElement('div'); e.innerHTML = '<small>오늘의 승객</small><b></b><span></span>'; e.children[1].textContent = `${K[v.k].n} ${v.nm}씨`; e.children[2].textContent = `혼자서 ${v.kl}명을 쓰러뜨렸다`; $('mvp').append(e); } btns([['다시 싸우기', '새 상대를 만난다', () => { Menu.show('battle'); $('ov').hidden = true; Menu.again(); }, 1], ['로비로', '덱을 고친다', title]]); }
}
function start(i, m, d, foe) { diff = i; mult = m; foeN = foe.n; res = null; newGame(m, false, d, foe.d); S.wit = [1, [1, 1.8, 2.6][i]]; $('toast').innerHTML = ''; handKey = mapKey = ''; pk[0] = pk[1] = 'x'; camX = END / 2; foc = null; shU.clear(); skT.fill(0); manual = 0; camTo = null; zm = 1; swapping = false; tip = Menu.fresh ? 0 : 9; resume(); }
// 첫 판에만 나오는 안내: 지금 필요한 것 하나씩
let tip = 9, tipT = 0; const TIPS = [['누른 카드는 다음 역에서 탄다', () => S.t > 1], ['▲ 카드가 지금 적에게 유리하다', () => S.st > 0 && S.ph === 'run'], ['환승: 역마다 카드 한 장 공짜 교체', () => S.st > 1 && S.swap[0]], ['칸을 채우면 점령. 다친 적은 잘 밀린다', () => S.st > 2], ['비상 손잡이를 당기면 적이 다 넘어진다', () => canBrake(0)]];
function tips(dt) { const e = $('tip'); if ((tipT -= dt) > 0) return; if (!e.hidden) e.hidden = true; if (tip < TIPS.length && !S.over && TIPS[tip][1]()) { e.textContent = TIPS[tip++][0]; e.hidden = false; tipT = 5.5; } }
function resume() { mode = 'play'; $('ov').hidden = true; AU.init(); AU.music(true); }
function title() { newGame(1, true); handKey = mapKey = ''; show('title'); }
$('pau').onclick = () => { if (mode === 'play' && !S.over) show('pause'); }; $('brk').onclick = pull; $('spd').onclick = () => { speed = speed === 1 ? 2 : 1; $('spd').textContent = speed + '배속'; }; const sound = () => { AU.init(); const v = AU.toggle(), t = v ? '소리 끄기' : '소리 켜기'; $('snd').textContent = t; $('lsnd').setAttribute('aria-label', t); $('lsnd').title = t; $('lsnd').classList.toggle('off', !v); }; $('snd').onclick = $('lsnd').onclick = sound;
// 브라우저는 첫 손길 뒤에만 소리를 허락한다. 대기 화면 음악은 그때 시작한다
let woke = 0; const wake = () => { if (woke) return; woke = 1; AU.init(); if (mode === 'title') AU.music('lobby'); }; for (const n of ['pointerup', 'click', 'keydown']) addEventListener(n, wake, true);
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey) return; if (mode === 'play') { if ('1234'.includes(e.key)) buy(+e.key - 1); if (e.key === 'r' || e.key === 'R' || e.key === 'ㄱ') swapMode(); if (e.key === ' ' || e.key === '5') { e.preventDefault(); pull(); } if (e.key === 'p' || e.key === 'Escape') { e.preventDefault(); $('pau').click(); } if (e.key === '=' || e.key === '+') zoom(.85, W / 2); if (e.key === '-') zoom(1.18, W / 2); if (e.key === '0') zm = 1; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { camTo = clamp((camTo ?? camX) + (e.key === 'ArrowRight' ? 4.5 : -4.5), 0, END); manual = 4; } } else if (mode === 'pause' && (e.key === 'p' || e.key === 'Escape')) { e.preventDefault(); resume(); } });
let drag = null, gap = 0; const pts = new Map(), pair = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, (a[0] + b[0]) / 2]; };
ov2.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'title') return; zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * (e.ctrlKey ? .008 : .0016)), e.clientX - ov2.getBoundingClientRect().left); }, { passive: false });
ov2.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); ov2.setPointerCapture(e.pointerId); if (pts.size === 2) { gap = pair()[0]; drag = null; } else drag = [e.clientX, camX]; }; ov2.onpointermove = e => { if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [g, x] = pair(); zoom(gap / g, x - ov2.getBoundingClientRect().left); gap = g; } else if (drag) { camX = drag[1] - (e.clientX - drag[0]) / W * half() * 2; manual = 4; camTo = null; clampCam(); } }; ov2.onpointerup = ov2.onpointercancel = e => { pts.delete(e.pointerId); const l = [...pts.values()][0]; drag = l ? [l[0], camX] : null; };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !S.over) show('pause'); });

let crawl = 0, pv = 0, acc = 0, slowN = 0, fastN = 0;
function frame(dt) {
  const run = mode === 'play' || mode === 'title' || mode === 'over'; if (run) { acc += dt * (mode === 'play' ? speed : 1); let n = 0; while (acc >= 1 / 60 && n++ < 8) { step(1 / 60); acc -= 1 / 60; } if (n >= 8) acc = 0; if (mode === 'title' && S.over) newGame(1, true); }
  events(); if (!drag) { manual = Math.max(0, manual - dt); if (!manual) camTo = null; const t = camTo != null ? camTo : manual ? camX : front(); camX += (t - camX) * Math.min(1, dt * (camTo != null ? 6 : 1.8)); } clampCam(); render(dt, !run); hud(); if (mode === 'play') { tips(dt); chatter(dt); }
}
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - pv) / 1000 || 0, dt = Math.min(.07, raw); pv = now; frame(dt);
  // 느린 기기에서는 해상도를 낮춘다
  if (crawl <= 60) crawl = clock > 2 && q === LV.length - 1 && raw > .045 && raw < .2 ? crawl + 1 : Math.max(0, crawl - .5); // 해상도를 다 낮춰도 초당 22장이 안 되면 편 테두리를 끈다
  if (clock > 2 && raw > .024 && raw < .2) slowN++; else slowN = Math.max(0, slowN - .7); if (slowN > 45 && q < LV.length - 1) { q++; slowN = 0; size(); }
}
function boot(d) {
  try { init3(); } catch (e) { $('ov').hidden = false; $('ttl').textContent = '지옥철 1호선'; $('msg').innerHTML = '<p>이 브라우저에서는 3D 화면(WebGL)을 열 수 없습니다. 브라우저의 하드웨어 가속을 켜거나 다른 브라우저에서 열어 주세요.</p>'; return; }
  shoot(); Menu.init(face, start); if (d && d.menu) Menu.load(d.menu); AU.onsay = (s, o) => { if (o.who && mode === 'play') toast(K[o.who].n + ': ' + s, 3); };
  if (d && d.S && d.S.gas && d.S.swap && d.S.deck[0].length === DSIZE) { foeN = d.foeN || '적'; mult = d.mult || 1; res = d.res || null; S = d.S; diff = d.diff ?? 1; S.ev = []; if (d.mode === 'title') show('title'); else show(S.over ? 'over' : 'pause'); } else title(); new ResizeObserver(size).observe($('stage')); size(); requestAnimationFrame(loop);
}
window.__line1 = { frame, get camX() { return camX; }, set camX(x) { camX = x; manual = 9; camTo = null; }, info: () => ren.info.render, get S() { return S; }, get nt() { return nt; }, zoom, get zm() { return zm; }, Menu };
window.claude?.hot?.snapshot?.(() => ({ S, mode, diff, mult, foeN, res, menu: Menu.state }));
// 글꼴이 있어야 간판과 피켓 글자가 제대로 구워진다
const fonts = document.fonts ? document.fonts.load('40px "Do Hyeon"', '지옥철방역긴급재난다시출근후원도를아십니까번연속1호선회개하라무릎관절치질은병원영어주완성상가분양역터줏대감씨할렐루야검거잡았다놓쳤다유유히하차번칸점령잠김초기지명★0123456789+.!' + NAMES.join('')).catch(() => { }) : 0;
const ready = Promise.race([fonts, new Promise(r => setTimeout(r, 3500))]); Promise.resolve(fonts).then(() => TEX.forEach(t => t.redraw()));
ready.then(() => window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data));
})();
