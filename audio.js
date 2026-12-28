// 소리: 전부 합성음. 가야금은 뜯는 줄을 흉내 내는 카플러스-스트롱 방식, 안내방송과 대사는 voices.js의 녹음
const AU = (() => {
  const BGM = .432, UV = 1.15; // 음악 크기, 유닛 목소리 크기(안내방송은 1)
  let lpf, dark = 0, ac, out, bgm, fxg, hits, nb, on = true, timer, next = 0, step = 0, playing = false, strings = {}, last = {}, busy = 0;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12), now = () => ac.currentTime;
  function init(ctx) {
    if (ac) { ac.resume && ac.resume().catch(() => { }); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A && !ctx) return; ac = ctx || new A(); out = ac.createGain(); out.gain.value = on ? .8 : 0; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    bgm = ac.createGain(); bgm.gain.value = BGM; lpf = ac.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 16000; bgm.connect(lpf); lpf.connect(out); fxg = ac.createGain(); fxg.gain.value = 1.15; fxg.connect(out); hits = ac.createGain(); hits.gain.value = 1.7; hits.connect(out);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; if (ac.resume && !ctx) ac.resume().catch(() => { });
  }
  function tone(f, t, vol, type = 'sine', f2 = f, at = now(), dst = fxg) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), at + t); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + t); o.connect(g); g.connect(dst); o.start(at); o.stop(at + t + .02); }
  function noise(t, vol, f, q = 1, type = 'bandpass', at = now(), dst = fxg) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + t); s.connect(b); b.connect(g); g.connect(dst); s.start(at, Math.random() * .5); s.stop(at + t); }

  /* 가야금 */
  function string(n) {
    if (strings[n]) return strings[n]; const sr = ac.sampleRate, N = Math.round(sr / hz(n)), L = Math.floor(sr * 1.9), b = ac.createBuffer(1, L, sr), d = b.getChannelData(0), r = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { p = p * .45 + (Math.random() * 2 - 1) * .55; r[i] = p; }
    const pick = Math.floor(N * .17); let j = 0; const damp = n > 70 ? .4985 : .4992; for (let i = 0; i < L; i++) { const k = (j + 1) % N, v = r[j]; d[i] = v - .55 * r[(j + N - pick) % N]; r[j] = (r[j] + r[k]) * damp; j = k; } let m = 0; for (let i = 0; i < L; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < L; i++) d[i] = d[i] / m * Math.min(1, (L - i) / (sr * .2)); return strings[n] = b;
  }
  // bend: 농현(줄을 눌러 떠는 소리)
  function pluck(n, at, vol, bend, dst = bgm) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = string(n); g.gain.setValueAtTime(vol, at); s.playbackRate.setValueAtTime(bend ? .945 : 1, at); if (bend) { s.playbackRate.linearRampToValueAtTime(1, at + .07); for (let i = 1; i < 6; i++) s.playbackRate.linearRampToValueAtTime(1 + (i % 2 ? .016 : -.008), at + .12 + i * .075); } s.connect(g); g.connect(dst); s.start(at); s.stop(at + 1.85); }
  function daegeum(n, at, len, vol) { const o = ac.createOscillator(), h = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), hg = ac.createGain(); o.type = 'triangle'; h.type = 'sine'; o.frequency.setValueAtTime(hz(n) * .97, at); o.frequency.linearRampToValueAtTime(hz(n), at + .08); h.frequency.value = hz(n) * 2; hg.gain.value = .3; v.frequency.value = 5.2; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(hz(n) * .012, at + len * .6); v.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .06); g.gain.setValueAtTime(vol, at + len * .75); g.gain.linearRampToValueAtTime(0, at + len); o.connect(g); h.connect(hg); hg.connect(g); g.connect(bgm); for (const x of [o, h, v]) { x.start(at); x.stop(at + len + .02); } noise(len * .8, vol * .22, hz(n) * 2, 3, 'bandpass', at, bgm); }
  const deong = (at, v) => { tone(108, .28, v, 'sine', 62, at, bgm); noise(.04, v * .4, 1700, 1, 'bandpass', at, bgm); }, kung = (at, v) => tone(98, .24, v, 'sine', 58, at, bgm), deok = (at, v) => { noise(.05, v, 2600, 1.4, 'bandpass', at, bgm); tone(520, .04, v * .3, 'triangle', 300, at, bgm); };
  /* 뽕짝 메들리: 쿵짝쿵짝 두 박자 위에 가야금이 가락을 뜯는다. 네 곡을 이어 붙이고 곡마다 조와 분위기가 바뀐다. 가락은 전부 새로 지었다 */
  // 가락: '음/길이' 를 16분음표 단위로 적는다. 음은 조의 으뜸음에서 센 반음, ~ 는 꺾는 음, - 는 쉼표
  const P = s => { const o = []; let t = 0; for (const w of s.trim().split(/\s+/)) { const [n, d] = w.split('/'), L = +d; if (n !== '-') o.push([t, +n.replace('~', ''), L, n.includes('~')]); t += L; } return { o, len: t }; };
  const SONGS = [
    { key: 57, minor: 1, st: .107, ch: [0, 0, 5, 0, 7, 7, 0, 0], a: P('0/2 3/2 7/4 7/2 8/2 7~/4  3/2 5/2 7/4 3~/8  5/2 7/2 8/4 12/2 8/2 7/4  3/2 5/2 3/2 2/2 0~/8  7/2 7/2 11/4 14/2 12/2 11/4  7/2 8/2 11/4 7~/8  12/2 8/2 7/4 3/2 5/2 7/4  5/2 3/2 2/2 -1/2 0~/8') },
    { key: 60, minor: 0, st: .102, ch: [0, 0, 7, 7, 5, 0, 7, 0], a: P('7/2 9/2 12/4 12/2 14/2 16~/4  14/2 12/2 9/4 7~/8  9/2 7/2 4/4 7/2 9/2 14/4  12/2 9/2 14/4 14~/8  16/2 16/2 14/4 12/2 9/2 12/4  7/2 9/2 12/4 16~/8  14/2 16/2 14/2 12/2 9/2 7/2 9/4  14/2 16/2 14/2 9/2 12~/8') },
    { key: 62, minor: 1, st: .098, ch: [0, 5, 7, 0, 8, 5, 7, 0], a: P('12/1 12/1 12/2 10/2 12/2 15~/4 12/4  8/2 12/2 10/2 8/2 5~/8  7/1 7/1 7/2 8/2 11/2 14~/4 11/4  12/2 10/2 7/2 3/2 7~/8  8/2 8/2 12/4 15/2 12/2 8/4  5/2 8/2 12/2 10/2 8~/8  7/2 11/2 14/2 11/2 7/2 8/2 11/4  12/4 7/2 11/2 12~/8') },
    { key: 65, minor: 0, st: .098, ch: [0, 5, 0, 7, 0, 5, 7, 0], a: P('0/2 4/2 7/2 4/2 9/4 7~/4  9/2 12/2 9/2 5/2 9~/8  7/2 4/2 7/2 9/2 12/4 9~/4  7/2 9/2 7/2 4/2 2~/8  4/2 7/2 12/2 7/2 16/4 14~/4  17/2 16/2 14/2 12/2 9~/8  7/2 11/2 14/2 11/2 16/2 14/2 11/4  12/2 7/2 4/2 7/2 12~/8') },
  ];
  // 뽕짝 오르간과 트럼펫 같은 신시사이저
  function reed(n, at, len, vol, type = 'square', slide = 0) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(); o.type = type; o2.type = 'sawtooth'; for (const [x, d] of [[o, 0], [o2, 7]]) { x.detune.value = d; x.frequency.setValueAtTime(hz(n) * (slide ? .94 : 1), at); if (slide) x.frequency.linearRampToValueAtTime(hz(n), at + .06); } f.type = 'lowpass'; f.frequency.value = Math.min(9000, hz(n) * 5); v.frequency.value = 6.2; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(hz(n) * .014, at + Math.min(.35, len)); v.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .015); g.gain.setValueAtTime(vol * .8, at + len * .8); g.gain.linearRampToValueAtTime(0, at + len); o.connect(f); o2.connect(f); f.connect(g); g.connect(bgm); for (const x of [o, o2, v]) { x.start(at); x.stop(at + len + .02); } }
  const BAR = 16, SLEN = 8 * BAR; // 여덟 마디가 한 절
  let song = 0, pos = 0;
  function sched(k, t) {
    const S0 = SONGS[song], st = S0.st, i = k % BAR, bar = Math.floor(k / BAR) % 8, verse = Math.floor(k / SLEN), c = S0.ch[bar], third = c === 0 ? (S0.minor ? 3 : 4) : c === 5 ? (S0.minor ? 3 : 4) : c === 8 ? 4 : 4, root = S0.key + c, lo = root - 12 - (root - 12 > 52 ? 12 : 0);
    // 쿵: 베이스와 북, 짝: 오르간과 박수
    if (i % 8 === 0) { tone(hz(lo - 12), st * 3.2, .5, 'triangle', hz(lo - 12), t, bgm); deong(t, .5); } if (i % 8 === 4) { tone(hz(lo - 5), st * 2.6, .42, 'triangle', hz(lo - 5), t, bgm); kung(t, .34); }
    if (i % 4 === 2) { for (const n of [0, third, 7]) reed(root + n, t, st * 1.5, .035, 'square'); noise(.07, .26, 1900, .9, 'bandpass', t, bgm); }
    noise(.03, i % 2 ? .05 : .09, 8200, 1, 'highpass', t, bgm); if (i % 4 === 3 && verse) deok(t, .1);
    if (bar % 4 === 3 && i > 11) { deok(t, .22); tone(170 - (i - 12) * 22, .1, .3, 'sine', 80, t, bgm); }
    // 가야금이 주선율, 둘째 절은 신시사이저가 함께 부르고 가야금이 옥타브로 받친다
    for (const [p, n, d, b] of S0.a.o) if (p === k % SLEN) { const N = S0.key + n + 12; pluck(N, t, .62, b); pluck(N - 12, t + .008, .3); if (d >= 4) { pluck(N, t + st * 2, .26); if (d >= 8) { pluck(N + 7, t + st * 4, .22); pluck(N, t + st * 5, .2); pluck(N - 5, t + st * 6, .22); } } if (verse) reed(N, t, d * st * .92, .06, 'square', b); }
    if (bar % 2 && i === 8) for (const [q, n] of [[0, 12], [1, 7], [2, third], [3, 0]]) pluck(root + n, t + q * st, .2); // 가야금 추임새
    if (k === SLEN * 2 - 1) { song = (song + 1) % SONGS.length; return st + (pos = 0); } return st;
  }
  /* 대기 화면: 환승역 안내방송이 떠오르는 자진모리장단. 대금과 가야금이 가락을 주고받는다. 가락은 새로 지었다 */
  const LST = .158, LKEY = 62, LA = P('7/3 9/2 12/1 14/3 12/3  9/2 12/1 9/2 7/1 4~/6  7/2 4/1 2/3 4/2 7/1 9/3  7~/9 -/3  12/3 14/2 16/1 14/3 12/3  9/2 7/1 9/2 12/1 14~/6  16/2 14/1 12/2 9/1 7/2 9/1 12/3  12~/9 -/3'),
    LB = P('19/3 16/2 14/1 16/3 14/3  12/2 14/1 12/2 9/1 12~/6  9/2 12/1 14/3 16/2 14/1 12/3  14~/9 -/3  16/2 19/1 16/2 14/1 12/3 9/3  7/2 9/1 12/2 9/1 7~/6  4/2 7/1 9/2 12/1 14/2 9/1 14/3  12~/9 -/3'), LCH = [[0, 9, 7, 0, 0, 7, 5, 0], [0, 9, 5, 7, 0, 9, 7, 0]];
  let track = 'fight', lpos = 0;
  // 한 바퀴는 네 절: 가야금 → 대금 → 대금(높은 가락) → 함께
  function lobby(k, t) {
    const st = LST, i = k % 12, bar = Math.floor(k / 12) % 8, part = Math.floor(k / 96) % 4, hi = part >= 2 ? 1 : 0, S1 = hi ? LB : LA, c = LCH[hi][bar], lo = LKEY + c - (c > 4 ? 24 : 12), full = part > 0;
    if (k % 384 === 0) [0, 4, 7, 12].forEach((n, q) => tone(hz(LKEY + 12 + n), .9, .13, 'sine', hz(LKEY + 12 + n), t + q * .1, bgm)); // 딩동댕동
    // 장구: 덩 · · 쿵 · · 쿵 · 덕 쿵 덕 ·
    if (i === 0) deong(t, .42); if (i === 3 || i === 6 || i === 9) kung(t, .26); if (full && (i === 8 || i === 10)) deok(t, .13); if (bar === 7 && i > 8 && full) deok(t, .16);
    if (i === 0 || i === 6) { pluck(lo, t, .42); pluck(lo + 7, t + .02, .22); }
    if (full && (i === 2 || i === 5 || i === 11)) pluck(LKEY + c + [0, 7, 4][(i + 1) / 3 % 3 | 0] - (c > 6 ? 12 : 0), t, .17);
    for (const [p, n, d, b] of S1.o) if (p === k % 96) { const N = LKEY + n; if (part !== 2) { pluck(N, t, part === 1 ? .28 : .6, b); if (d >= 6) { pluck(N - 5, t + st * 3, .22); pluck(N, t + st * 4, .24); } } if (part) daegeum(N, t, d * st * .95, .15); }
    return st;
  }
  function music(go) {
    const want = go === 'lobby' ? 'lobby' : 'fight', swap = go && want !== track; if (go) { if (swap && want === 'lobby') lpos = 0; track = want; } playing = go; clearInterval(timer); if (!go || !ac) return; next = now() + .1;
    if (swap) { const g = bgm.gain, t = now(); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .5); g.setValueAtTime(BGM, t + .85); next = t + .85; }
    const run = () => { if (document.hidden) { next = now() + .2; return; } if (next < now() - .3) next = now() + .05; while (next < now() + .7) { next += track === 'lobby' ? lobby(lpos++, next) : sched(pos++, next); } }; run(); timer = setInterval(run, 160);
  }
  function duck(sec, to = .108) { if (!ac) return; const g = bgm.gain, t = now(); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + .15); g.setValueAtTime(to, t + sec); g.linearRampToValueAtTime(BGM, t + sec + .8); }

  /* 사람 목소리: voices.js에 배역마다 다른 화자로 녹음해 둔 대사를 튼다 */
  let onsay = null, vox, cur = null, turn = 0; const clips = new Map(), lastLine = {}, V = () => typeof VOX === 'undefined' ? null : VOX;
  function clip(c) { let p = clips.get(c); if (!p) { const b = atob(c[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); p = new Promise((ok, no) => { const r = ac.decodeAudioData(u.buffer, ok, no); r && r.catch && r.catch(no); }); clips.set(c, p); if (clips.size > 60) clips.delete(clips.keys().next().value); } return p; }
  function stop() { turn++; if (!cur) return; const c = cur; cur = null; try { c.g.gain.setTargetAtTime(0, now(), .03); c.n.stop(now() + .15); } catch (e) { } }
  // 안내방송(first)이 먼저다. 말이 겹칠 때 승객 대사는 조용히 넘어간다
  function say(list, o = {}) {
    list = list.filter(Boolean); if (!on || !list.length) return !on; const t = performance.now(); if (!o.first && t < busy) return true; busy = t + 900 + list.reduce((a, c) => a + c[0].length, 0) * 150;
    stop(); const my = turn; if (onsay) onsay(list[0][0], o);
    Promise.all(list.map(clip)).then(bs => { if (my !== turn || !on) return; let at0 = now() + .02; if (!vox) { vox = ac.createGain(); vox.gain.value = 1.5; vox.connect(out); } const g = ac.createGain(); g.gain.value = o.who || o.cue ? UV : 1; g.connect(vox); if (!o.first) duck(bs.reduce((a, b) => a + b.duration + .25, -.25), .24);
      bs.forEach((b, i) => { if (o.cue) setTimeout(() => { if (my === turn && on) o.cue(list[i]); }, (at0 - now()) * 1000); const n = ac.createBufferSource(); n.buffer = b; n.connect(g); n.start(at0); at0 += b.duration + .25; cur = { n, g }; }); busy = performance.now() + (at0 - now()) * 1000; if (o.cue) skitT = busy; }).catch(() => { busy = 0; });
    return true;
  }
  const call = (...k) => { const v = V(); return v ? k.map(x => v.call[x]) : []; };
  function line(k) { const v = V(), a = v && v.line[k]; if (!a) return []; let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === lastLine[k]) i = (i + 1) % a.length; lastLine[k] = i; return [a[i]]; }
  // 추임새. n: 0 맞을 때, 1 밀릴 때, 2 기세 좋을 때. 안내방송과 카드 대사가 나오는 동안엔 참고, 음악은 줄이지 않는다
  let shoutT = 0, lastS = '';
  function shout(k, n, pan = 0) {
    const v = V(), c = v && v.shout && v.shout[k] && v.shout[k][n], t = performance.now(); if (!ac || !on || !c || t < shoutT || t < busy || c[0] === lastS) return false; shoutT = t + 1700 + Math.random() * 1700; lastS = c[0];
    clip(c).then(b => { if (!on || performance.now() < busy) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = .97 + Math.random() * .06; g.gain.value = 1.15 * UV; s.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, pan)); g.connect(p); p.connect(out); } else g.connect(out); s.start(); if (cur0) try { cur0.stop(); } catch (e) { } cur0 = s; }).catch(() => { }); return true;
  }
  let cur0 = null;
  // 만담. cue: 한 마디가 시작될 때마다 불린다
  let skitT = 0; const hold = () => Math.max(0, skitT - performance.now()); // 안내방송은 만담이 끝날 때까지 기다린다
  function skit(n, cue) { const v = V(), l = v && v.skit && v.skit[n]; if (!ac || !on || !l || performance.now() < busy) return false; if (cur0) { try { cur0.stop(); } catch (e) { } cur0 = null; } say(l, { cue }); skitT = busy; return true; }
  const hush = () => { busy = skitT = 0; if (ac) stop(); if (cur0) { try { cur0.stop(); } catch (e) { } cur0 = null; } };
  // 배역: 목소리, 빠르기, 높이, 대사
  const VO = {
    citizen: ['airy', 1.15, 1.1, ['잠시만요, 저 내려요.', '아, 좀 지나갈게요.', '저 여기서 타야 돼요!']], drunk: ['buttery', .8, .7, ['야아, 딱 한 잔만 더 하자.', '내가 누군지 알아?', '나 안 취했다니까, 진짜.']], rheum: ['rounded', .8, .8, ['아이고, 무릎이야.', '비가 오려나, 삭신이 쑤시네.', '젊은 사람이 좀 비켜 봐.']],
    thief: ['glassy', 1, .9, ['쉿. 못 본 걸로 해.', '지갑 조심하세요, 손님.']], hw: ['buttery', 1.2, .8, ['자, 단돈 천 원! 천 원에 모십니다.', '오늘 아니면 못 사요!', '이 고무장갑이 말이죠, 안 찢어져요.']], sw: ['glassy', 1.15, 1.1, ['추억의 명곡 이백 곡이 단돈 만 원!', '자, 신나게 한번 가 봅시다!']],
    cop: ['rounded', 1.05, .8, ['경찰입니다. 거기 서세요!', '현행범으로 체포합니다.']], gongik: ['buttery', .78, .6, ['하아, 귀찮은데.', '이거 끝나면 퇴근이죠?', '저, 소집 해제 얼마 안 남았거든요.']], musical: ['airy', .95, 1.3, ['지금 이 순간, 무대는 나의 것!', '오, 나의 청량리여!']], preacher: ['rounded', .95, .7, ['회개하라! 종점이 가까웠느니라!', '믿으십시오, 여러분!']],
    bike: ['glassy', 1.3, 1, ['지나갑니다! 비키세요!', '자전거 들어갑니다아!', '브레이크요? 그런 거 없어요!']], hiker: ['airy', 1, .9, ['정상까지 다 왔어요, 힘내요!', '오이 하나 먹고 가.', '산 공기가 최고야!']], spread: ['buttery', .85, .6, ['내 다리가 원래 좀 이래.', '자리 넓은데 왜 그래?']], streamer: ['airy', 1.35, 1.3, ['구독자 여러분, 지금 난리 났습니다!', '좋아요랑 구독, 부탁드려요!']], zombie: ['rounded', .72, .6, ['퇴근, 시켜 주세요.', '오늘도, 막차네.', '팀장님, 수정했습니다.']],
    gym: ['buttery', 1.1, .7, ['하나만 더! 하나만 더!', '오늘은 등 하는 날이다!', '단백질 챙겨 먹었어?']], yogurt: ['airy', 1.05, 1.1, ['요구르트 하나 드시고 하세요.', '아유, 힘들지? 이거 마셔.']], pigeon: ['rounded', .9, .7, ['가라, 구구야!', '우리 애들은 안 물어요.']], bboy: ['glassy', 1.25, 1, ['비트 주세요!', '자리 좀 넓혀 봐요, 돌아야 돼.']], dodo: ['airy', .85, 1, ['저기, 도를 아십니까?', '인상이 참 좋으세요. 잠깐만요.', '조상님이 많이 우세요.']],
    shock: ['rounded', 1.05, .8, ['누전입니다. 손잡이에서 손을 떼세요!']], gas: ['rounded', 1.05, .8, ['방역을 시작합니다. 숨을 참으세요.']], alert: ['glassy', 1.1, 1, ['긴급 재난문자가 도착했습니다.']],
  };
  // 모음 울림을 흉내 낸 웅얼거림. seq: [높이, 길이, 첫울림, 둘째울림]
  function babble(seq, vol = .3, type = 'sawtooth', wob = 0) { let t = now() + .02; for (const [f, d, a, b] of seq) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (1 + wob * (Math.random() - .5)), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + d * .25); g.gain.linearRampToValueAtTime(.001, t + d); for (const [q, w, k] of [[a, 7, 1], [b, 9, .6]]) { const p = ac.createBiquadFilter(), m = ac.createGain(); p.type = 'bandpass'; p.frequency.value = q; p.Q.value = w; m.gain.value = k * 3; o.connect(p); p.connect(m); m.connect(g); } g.connect(fxg); o.start(t); o.stop(t + d + .02); t += d * .92; } }
  const at = s => now() + s;
  // 카드를 뽑을 때 나는 유닛별 소리
  const UNIT = {
    citizen() { tone(1480, .09, .25, 'sine'); tone(1975, .16, .25, 'sine', 1975, at(.1)); },
    drunk() { const n = 9, s = []; for (let i = 0; i < n; i++) s.push([rnd(85, 135), rnd(.09, .28), pick3([330, 480, 620, 700]), pick3([800, 1000, 1250, 750])]); babble(s, .42, 'sawtooth', .5); const h = at(1.25); tone(260, .09, .3, 'sawtooth', 620, h); noise(.05, .2, 900, 2, 'bandpass', h + .08); },
    rheum() { for (const t of [0, .07, .19, .24]) { noise(.025, .8, 2100, 2, 'bandpass', at(t)); tone(700, .03, .25, 'square', 200, at(t)); } },
    thief() { noise(.16, .35, 3500, 1, 'highpass'); noise(.12, .3, 5200, 1, 'highpass', at(.18)); for (const [i, f] of [523, 494, 523, 622].entries()) tone(f, .08, .16, 'triangle', f, at(.05 + i * .11)); tone(1900, .09, .18, 'square', 1900, at(.52)); tone(2500, .22, .18, 'square', 2500, at(.6)); },
    hw() { for (let i = 0; i < 6; i++) { tone(rnd(700, 1900), .08, .16, 'square', rnd(300, 700), at(i * .05)); noise(.05, .35, rnd(1500, 4000), 2, 'bandpass', at(i * .05)); } },
    sw() { const N = [69, 69, 72, 76, 74, 72, 69]; N.forEach((n, i) => { tone(hz(n), .15, .14, 'square', hz(n), at(i * .13)); tone(hz(n - 24 + (i % 2 ? 7 : 0)), .1, .3, 'triangle', hz(n - 24), at(i * .13)); if (i % 2) noise(.05, .3, 6000, 1, 'highpass', at(i * .13)); }); },
    cop() { for (const [t, d] of [[0, .13], [.18, .55]]) { const T0 = at(t), o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 2650; l.frequency.value = 38; lg.gain.value = 210; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, T0); g.gain.linearRampToValueAtTime(.16, T0 + .02); g.gain.setValueAtTime(.16, T0 + d - .04); g.gain.linearRampToValueAtTime(0, T0 + d); o.connect(g); g.connect(fxg); o.start(T0); l.start(T0); o.stop(T0 + d); l.stop(T0 + d); noise(d, .1, 2700, 4, 'bandpass', T0); } },
    gongik() { noise(.1, .3, 2400, 1.5); tone(1100, .05, .15, 'square', 1100, at(.1)); for (let i = 0; i < 6; i++) { noise(.025, .3, 700, 1, 'bandpass', at(.2 + i * .13)); } },
    musical() { [67, 72, 76, 79, 84].forEach((n, i) => { const T0 = at(i * .15), d = i === 4 ? 1 : .2; for (const m of [1, 2, 3]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = hz(n) * m; l.frequency.value = 6; lg.gain.value = hz(n) * m * .014; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, T0); g.gain.linearRampToValueAtTime(.2 / m / m, T0 + .05); g.gain.linearRampToValueAtTime(0, T0 + d); o.connect(g); g.connect(fxg); o.start(T0); l.start(T0); o.stop(T0 + d); l.stop(T0 + d); } }); },
    bike() { for (const t of [0, .13, .32, .45]) { tone(2350, .22, .2, 'sine', 2300, at(t)); tone(3520, .16, .1, 'sine', 3480, at(t)); } for (let i = 0; i < 12; i++) noise(.02, .25, 3200, 3, 'bandpass', at(.5 + i * .045)); },
    hiker() { for (const t of [0, .2, .4]) { tone(1500, .05, .22, 'triangle', 900, at(t)); noise(.03, .3, 2600, 2, 'bandpass', at(t)); } [64, 69, 73, 76].forEach((n, i) => tone(hz(n), .16, .1, 'triangle', hz(n), at(.1 + i * .1))); },
    spread() { tone(70, .4, .6, 'sine', 38); noise(.25, .4, 400, .8); tone(190, .3, .12, 'sawtooth', 140, at(.2)); },
    streamer() { [880, 1175, 1568].forEach((f, i) => tone(f, .09, .15, 'square', f, at(i * .07))); tone(2093, .3, .1, 'sine', 2093, at(.24)); noise(.06, .3, 5000, 1, 'highpass', at(.4)); },
    zombie() { babble([[80, .5, 420, 850], [66, .7, 350, 760]], .4, 'sawtooth', .3); for (let i = 0; i < 5; i++) noise(.02, .35, 2600, 2, 'bandpass', at(i * .09)); },
    gym() { tone(620, .5, .25, 'triangle', 600); tone(930, .4, .16, 'square', 910); noise(.08, .5, 1800, 1); tone(80, .3, .7, 'sine', 40, at(.25)); noise(.12, .5, 700, .8, 'bandpass', at(.25)); },
    yogurt() { [79, 83, 86, 91].forEach((n, i) => tone(hz(n), .22, .14, 'triangle', hz(n), at(i * .1))); noise(.05, .4, 1500, 3, 'bandpass', at(.5)); },
    pigeon() { for (const t of [0, .32]) { tone(330, .13, .28, 'sine', 420, at(t)); tone(420, .16, .26, 'sine', 300, at(t + .12)); } for (let i = 0; i < 7; i++) noise(.04, .3, 1300, 1, 'bandpass', at(.55 + i * .06)); },
    bboy() { for (const [t, k] of [[0, 1], [.2, 0], [.3, 1], [.5, 0]]) k ? tone(120, .16, .7, 'sine', 45, at(t)) : noise(.1, .5, 1900, .8, 'bandpass', at(t)); noise(.14, .3, 2600, 3, 'bandpass', at(.62)); },
    dodo() { tone(523, 1.4, .2, 'sine', 520); tone(1396, 1.1, .1, 'sine', 1390); tone(2100, .7, .05, 'sine', 2095); },
    shock() { noise(.09, .9, 4500, .6, 'highpass'); for (let i = 0; i < 9; i++) noise(.03, .6, rnd(2000, 7000), 2, 'bandpass', at(i * .05)); tone(110, .9, .4, 'sawtooth', 50); noise(1.2, .8, 220, .7, 'lowpass', at(.08)); },
    gas() { for (const [t, d] of [[0, .35], [.42, .35], [.84, 1.3]]) { noise(d, .55, 5200, .5, 'highpass', at(t)); noise(.04, .4, 900, 2, 'bandpass', at(t)); } },
    alert() { for (let i = 0; i < 4; i++) { tone(1240, .1, .2, 'square', 1240, at(i * .24)); tone(980, .1, .18, 'square', 980, at(i * .24 + .11)); tone(75, .2, .3, 'square', 75, at(i * .24)); } },
    preacher() { tone(950, .5, .1, 'sawtooth', 1500); for (const n of [48, 55, 60, 64, 67]) { tone(hz(n), 1.5, .11, 'triangle', hz(n), at(.35)); tone(hz(n) * 2, 1.4, .04, 'sine', hz(n) * 2, at(.35)); } },
  };
  const mumble = v => { const n = 5; return Array.from({ length: n }, (_, i) => [150 * v[2] * v[2] * (1 + .12 * Math.sin(i * 1.9)), .13 / v[1] * (i === n - 1 ? 2 : 1), pick3([330, 480, 700, 750]), pick3([900, 1200, 1700, 2000])]); };
  const pick3 = a => a[Math.floor(Math.random() * a.length)];
  const H = {
    hit(e) { const v = e.big ? .8 : .45; tone(150, .16, v, 'sine', 45, now(), hits); if (e.k === 'cop' || e.k === 'hw') noise(.08, v * .8, 3400, 1, 'bandpass', now(), hits); noise(e.big ? .13 : .07, v, 1100, .7, 'bandpass', now(), hits); }, swing() { noise(.12, .3, 850, 1.2, 'bandpass', now(), hits); }, land() { tone(95, .13, .4, 'sine', 45, now(), hits); noise(.06, .25, 500, 1, 'bandpass', now(), hits); }, wall() { tone(120, .25, .8, 'sine', 40, now(), hits); noise(.2, .6, 600, .7, 'bandpass', now(), hits); tone(780, .2, .1, 'triangle', 700, now(), hits); },
    throw() { tone(420, .13, .12, 'triangle', 900, now(), hits); }, die() { tone(240, .45, .13, 'sawtooth', 55, now(), hits); }, trip() { tone(480, .22, .24, 'triangle', 90); }, coin() { tone(1319, .07, .14, 'square'); tone(1760, .16, .14, 'square', 1760, at(.07)); }, arrest() { UNIT.cop(); }, preach() { for (const n of [55, 60, 64]) tone(hz(n), .7, .1, 'triangle'); }, sermon() { babble([[150, .12, 700, 1200], [170, .12, 480, 1700], [160, .2, 750, 1150]], .12); }, revive() { [48, 51, 55, 60].forEach((n, i) => tone(hz(n), .3, .18, 'sawtooth', hz(n), at(i * .07))); }, dodo() { tone(523, 1, .16, 'sine', 520); }, conv() { [72, 76, 79, 84].forEach((n, i) => tone(hz(n), .5, .13, 'triangle', hz(n), at(i * .08))); },
    open() { noise(.5, .22, 1500, .6); tone(660, .4, .12, 'sine', 660, at(.05)); tone(880, .5, .12, 'sine', 880, at(.25)); }, close() { for (const t of [0, .2, .4]) tone(1047, .13, .1, 'sine', 1047, at(t)); noise(.4, .2, 900, .6, 'bandpass', at(.6)); }, cap() { [67, 71, 74, 79].forEach((n, i) => { pluck(n, at(i * .07), .7, 0, fxg); pluck(n - 12, at(i * .07), .4, 0, fxg); }); }, lose() { [64, 60, 57, 52].forEach((n, i) => pluck(n, at(i * .11), .7, 1, fxg)); }, win() { [67, 71, 74, 79, 83, 86, 91].forEach((n, i) => pluck(n, at(i * .09), .7, i === 6, fxg)); }, brake() { noise(1.1, .7, 3100, 6); tone(2300, 1, .12, 'sawtooth', 900); tone(1700, 1.1, .1, 'square', 500, at(.05)); }, combo() { [74, 79, 83].forEach((n, i) => pluck(n, at(i * .05), .6, 0, fxg)); tone(hz(91), .4, .1, 'sine', hz(91), at(.15)); }, ace() { [67, 74, 79, 86].forEach((n, i) => pluck(n, at(i * .06), .65, i === 3, fxg)); }, sale() { tone(1319, .1, .14, 'sine'); tone(1568, .25, .14, 'sine', 1568, at(.12)); }, no() { tone(170, .12, .14, 'square', 120); },
  };
  const GAP = { hit: 45, swing: 70, land: 90, throw: 60, sermon: 900, arrest: 900 };
  const api = {
    init, music, UNIT, H, shout, skit, get on() { return on; }, get playing() { return playing; },
    fx(n, e = {}) { if (!ac || !on || !H[n]) return; const t = performance.now(); if (t - (last[n] || 0) < (GAP[n] || 60)) return; last[n] = t; try { H[n](e); } catch (x) { } },
    unit(k) { init(); if (!ac || !on) return; try { UNIT[k](); } catch (x) { } const v = VO[k]; setTimeout(() => { if (on && !say(line(k), { who: k })) babble(mumble(v), .3); }, 420); },
    // 역 안내방송: 차임을 울리고 "ㅇㅇㅇ역"
    station(name, change) { if (!ac || !on) return; if (hold()) { setTimeout(() => { if (playing && track === 'fight') this.station(name, change); }, hold() + 60); return; } duck(change ? 7.5 : 5); [79, 76, 72].forEach((n, i) => tone(hz(n), .5, .16, 'sine', hz(n), at(i * .16))); busy = performance.now() + 700; setTimeout(() => say(call(name, change && 'transfer'), { first: 1 }), 480); },
    tell(key, d = 0) { if (!ac || !on) return; if (key === 'rush') d += hold(); duck(4 + d / 1000); busy = performance.now() + d + 200; setTimeout(() => say(call(key), { first: 1 }), d); },
    hush, set onsay(f) { onsay = f; }, get talking() { return performance.now() < busy; },
    // 터널의 어둠 속에서는 음악이 벽 너머처럼 살짝 먹먹해진다
    dark(v) { if (!ac || Math.abs(v - dark) < .04) return; dark = v; lpf.frequency.setTargetAtTime(16000 * Math.pow(.2, v), now(), .12); },
    toggle() { on = !on; if (out) out.gain.value = on ? .8 : 0; if (!on) hush(); return on; }, sched, lobby, get track() { return track; },
  }; return api;
})();
