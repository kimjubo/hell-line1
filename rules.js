// 1호선 규칙 + 격투 물리. 화면과 무관하고, 상태 S 는 전부 순수 JSON 이다.
// 전투는 잡권(雜拳) 방식: 강체 몸통 + 스프링으로 따라오는 손발 + 손발 궤적으로 맞히는 판정 + 넘어져 구르기
// 단위: 사람 키 2, 한 칸 길이 9. x 는 열차 방향, y 는 위, z 는 화면 앞쪽(+)
const CW = 9, CARS = 5, END = CW * CARS, SEATX = i => 4.5 + (i - 2) * .64, SEATZ = -1.5, DOORX = [1.5, 7.5], ZB = -1.75, ZF = 1.6;
const RUN = 6.5, OPEN = 2.5, RATE = 3.3, FMAX = 100, LOCK = 4, RUSH = 9, CATCH = .15, JAM = 20, G = 14, DMG = 1.75;
const ST = '청량리 제기동 신설동 동묘앞 동대문 종로5가 종로3가 종각 시청 서울역 남영 용산 노량진 대방 신길 영등포 신도림 구로 구일 개봉 오류동 온수 역곡 소사 부천 중동 송내 부개 부평 백운 동암 간석 주안 도화 제물포 도원 동인천 인천'.split(' ');
const K = {
  citizen: { n: '시민', cost: 5, r: 0, hp: 37, pow: .62, cd: .8, spd: 1.9, w: 65, wl: .25, d: '가장 싸다. 머릿수로 칸을 채운다', s: [['jab', 'cross'], ['jab', 'front'], ['swing']] },
  drunk: { n: '취객', cost: 10, r: 0, hp: 92, pow: .92, cd: .75, spd: 1.6, w: 75, wl: .3, d: '소주병과 박치기. 소매치기도 붙잡는다', s: [['swing'], ['hook', 'swing'], ['head'], ['jab', 'hook', 'round']] },
  rheum: { n: '류마티즘 걸', cost: 15, r: 0, hp: 115, pow: 1, cd: 1.7, spd: 1.35, w: 62, wl: .7, d: '일단 앉는다. 지나가는 적의 다리를 건다', s: [['swing']] },
  thief: { n: '소매치기', cost: 15, r: 1, hp: 1, pow: 0, cd: 1, spd: 2.8, w: 60, wl: 0, d: '맞지 않고 지나가며 적 몸값의 10%를 턴다', s: [] },
  hw: { n: '잡상인 하드웨어', cost: 25, r: 1, hp: 118, pow: .8, cd: 1.15, spd: 1.45, w: 78, wl: 0, range: 4.3, d: '멀리서 팔던 물건을 집어 던진다', s: [['front'], ['jab', 'cross']] },
  sw: { n: '잡상인 소프트웨어', cost: 25, r: 1, hp: 198, pow: .6, cd: 1, spd: 1.45, w: 78, wl: 0, d: '음악을 틀어 주변 아군을 빠르고 세게 한다', s: [['jab'], ['cross', 'front']] },
  cop: { n: '지하철 경찰', cost: 30, r: 2, hp: 274, pow: 1.27, cd: .7, spd: 1.8, w: 92, wl: .5, d: '삼단봉 연타. 소매치기는 보는 즉시 검거한다', s: [['swing', 'side'], ['jab', 'cross', 'round'], ['swing', 'swing', 'smash'], ['front', 'tackle']] },
  musical: { n: '뮤지컬 배우', cost: 25, r: 2, hp: 300, pow: .9, cd: .9, spd: 1.6, w: 68, wl: 0, d: '춤추며 걷어차고, 주변 적을 절반으로 느리게 한다', s: [['round'], ['front', 'spin'], ['lift']] },
  gongik: { n: '공익근무요원', cost: 40, r: 3, hp: 440, pow: 1.42, cd: .6, spd: 1.7, w: 105, wl: .5, d: '경찰보다 세다. 귀찮은 얼굴로 콤보를 끝까지 넣는다', s: [['jab', 'cross', 'hook', 'upper'], ['front', 'side', 'spin'], ['swing', 'swing', 'hammer'], ['front', 'front', 'rise'], ['jab', 'front', 'tackle'], ['jab', 'front', 'sweep']] },
  preacher: { n: '교회 광인', cost: 40, r: 3, hp: 270, pow: .5, cd: 1.6, spd: 1.35, w: 80, wl: 0, d: '1~3명을 설교로 마비시키고 10% 확률로 전도한다', s: [['front']] },
  bike: { n: '자전거 빌런', cost: 25, r: 1, hp: 118, pow: 1, cd: 1, spd: 4.3, w: 95, wl: 0, d: '맞아도 멈추지 않고 돌진해 전부 치고 다닌다', s: [] },
  hiker: { n: '등산객', cost: 20, r: 0, hp: 195, pow: .95, cd: .9, spd: 1.7, w: 80, wl: .75, d: '긴 스틱으로 때린다. 안 맞고 쉬면 체력이 찬다', s: [['swing'], ['swing', 'front'], ['jab', 'smash']] },
  spread: { n: '쩍벌남', cost: 25, r: 1, hp: 490, pow: .7, cd: 1.2, spd: 1.35, w: 125, wl: 0, d: '아주 튼튼하고, 점령할 때 두 명 몫을 한다', s: [['hook'], ['front'], ['tackle']] },
  streamer: { n: '막장 유튜버', cost: 15, r: 1, hp: 98, pow: .7, cd: .9, spd: 1.8, w: 62, wl: .5, d: '곁에서 적이 쓰러질 때마다 후원금 2원을 번다', s: [['swing'], ['jab', 'front']] },
  zombie: { n: '야근 좀비', cost: 15, r: 1, hp: 96, pow: .9, cd: .8, spd: 1.3, w: 70, wl: .2, d: '쓰러져도 한 번은 다시 일어나 출근한다', s: [['hook', 'hook'], ['head'], ['swing']] },
  gym: { n: '헬창', cost: 30, r: 2, hp: 380, pow: 1.15, cd: .75, spd: 1.7, w: 100, wl: 0, d: '때릴수록 점점 세진다. 적을 위로 던져 올린다', s: [['hook', 'upper'], ['lift'], ['jab', 'cross', 'hammer'], ['tackle']] },
  yogurt: { n: '요구르트 아주머니', cost: 30, r: 2, hp: 135, pow: .5, cd: 1.3, spd: 1.55, w: 70, wl: 0, range: 3.6, g: 4, d: '주변 아군의 체력을 계속 채워 준다', s: [['jab'], ['front']] },
  pigeon: { n: '비둘기 아저씨', cost: 20, r: 1, hp: 80, pow: .5, cd: .62, spd: 1.45, w: 66, wl: 0, range: 5.4, g: 5, d: '아주 멀리서 비둘기를 쉴 새 없이 날린다', s: [['front']] },
  bboy: { n: '비보이', cost: 20, r: 1, hp: 198, pow: .82, cd: .7, spd: 2.2, w: 64, wl: 0, d: '빙글빙글 돌며 한 번에 여럿을 걷어찬다', s: [['spin', 'sweep'], ['sweep', 'round'], ['spin'], ['round', 'spin']] },
  dodo: { n: '도를 아십니까', cost: 20, r: 2, hp: 135, pow: .55, cd: 1.2, spd: 1.8, w: 66, wl: 0, d: '적 한 명의 손목을 잡고 뒤로 끌고 간다', s: [['jab', 'cross']] },
  shock: { n: '고압선 누전', cost: 45, r: 3, spell: 1, d: '번개가 열차 안 모든 적을 내리친다. 피해가 가장 크다' },
  gas: { n: '방역', cost: 35, r: 2, spell: 1, d: '하얀 연기가 6초 동안 모든 적의 체력을 깎는다' },
  alert: { n: '긴급 재난문자', cost: 25, r: 2, spell: 1, d: '모든 적이 휴대폰을 보느라 4초간 얼어붙는다' },
};
/* ---------- 상성: 떼 > 힘 > 재주 > 떼 ---------- */
const TY = ['힘', '재주', '떼'], TYD = ['재주를 부순다', '떼를 농락한다', '힘을 에워싼다'], TYPE = { cop: 0, gongik: 0, gym: 0, spread: 0, hiker: 0, bike: 0, hw: 1, sw: 1, musical: 1, preacher: 1, yogurt: 1, pigeon: 1, bboy: 1, dodo: 1, citizen: 2, drunk: 2, rheum: 2, streamer: 2, zombie: 2 };
const EDGE = 1.75, beats = (a, b) => TYPE[a] != null && TYPE[b] != null && (TYPE[a] + 1) % 3 === TYPE[b], edge = (a, b) => beats(a, b) ? EDGE : beats(b, a) ? 1 / EDGE : 1;
// 지금 열차와 승강장에 있는 적에게 이 카드가 얼마나 유리한가: -1 ~ 1. 비싼 적일수록 무겁게 본다
function favor(k, t) { let n = 0, m = 0; const see = (q, w) => { if (TYPE[q] == null) return; w *= 8 + K[q].cost; n += w; m += beats(k, q) ? w : beats(q, k) ? -w : 0; }; for (const u of S.units) if (u.team === 1 - t && u.st !== 'ko') see(u.k, .4 + .6 * clamp(u.hp / u.mh)); for (const q of S.q[1 - t]) see(q, 1.2); return n && TYPE[k] != null ? m / n : 0; }
// a -> b 로 손발이 지나간다 (어깨/골반 기준, x 는 바깥쪽이 +). 잡권의 동작표를 사람 크기에 맞게 줄였다
const MOVES = {
  jab: { t: [.06, .1, .13], dmg: 5, kb: 1.9, up: 0, stun: .3, ln: 2.6, w: [.1, .1, -.3], a: [0, .05, .7], b: [-.15, .1, 1], tw: -.4 },
  cross: { t: [.08, .1, .17], dmg: 6.5, kb: 2.6, up: 0, stun: .34, ln: 2.9, w: [.3, .1, -.5], a: [.1, .05, .6], b: [-.3, .1, 1], tw: -.9, pitch: .22 },
  hook: { t: [.09, .12, .17], dmg: 6, kb: 1.6, up: 0, stun: .44, ln: 2.9, w: [1, .1, -.2], a: [1, .1, .3], b: [-.6, .1, .95], tw: -1.2 },
  upper: { t: [.13, .15, .3], dmg: 9.5, kb: 2, up: 6, stun: .5, ln: 2.9, w: [.3, -1, -.2], a: [0, -.7, .7], b: [-.2, 1, .75], tw: -.6, pitch: -.38, hop: 1.4, big: 1 },
  smash: { t: [.09, .2, .22], dmg: 9, kb: 3, up: 1.6, stun: .45, ln: 2.4, w: [.2, 1, -.4], a: [.1, 1, .4], b: [-.2, -.6, .9], pitch: .5, big: 1 },
  hammer: { t: [.14, .18, .3], dmg: 16, kb: 1.4, up: 3.2, stun: .6, ln: 2.9, w: [.1, 1, -.4], a: [.1, 1, .4], b: [-.2, -.5, 1], pitch: .6, hop: 1.5, big: 1 },
  rise: { t: [.11, .22, .36], dmg: 10, kb: 1.8, up: 7.4, stun: .5, ln: 3.4, w: [.2, -1, -.2], a: [0, -.6, .7], b: [-.1, 1, .7], tw: -.9, pitch: -.4, hop: 3.6, big: 1 },
  swing: { t: [.13, .19, .22], dmg: 7.5, kb: 3.4, up: .9, stun: .42, ln: 2.4, w: [1, .4, -.6], a: [1, .35, .2], b: [-.9, .05, .8], tw: -1.1, wp: 1 },
  front: { t: [.12, .12, .2], dmg: 7.5, kb: 3, up: .5, stun: .4, ln: 2.4, w: [0, -.25, .3], a: [0, -.2, .7], b: [-.1, .35, 1], pitch: -.4, leg: 1 },
  side: { t: [.1, .13, .19], dmg: 7, kb: 2.4, up: .3, stun: .44, ln: 3.2, w: [.4, 0, .1], a: [.5, .1, .5], b: [0, .2, 1], tw: -.5, roll: .3, leg: 1 },
  round: { t: [.17, .2, .3], dmg: 11.5, kb: 5.2, up: 3.6, stun: .5, ln: 2.9, w: [1, -.3, -.4], a: [1, .25, .2], b: [-.9, .4, .9], tw: -1.5, roll: .4, big: 1, leg: 1 },
  lift: { t: [.12, .15, .3], dmg: 8.5, kb: 1.3, up: 6.8, stun: .5, ln: 2.9, w: [0, -.4, -.3], a: [0, -.3, .7], b: [0, .9, .8], pitch: -.55, hop: 1.2, big: 1, leg: 1 },
  sweep: { t: [.12, .2, .26], dmg: 9, kb: 2, up: 2.9, stun: .5, ln: 3.4, w: [1, -.4, -.2], a: [1, -.6, .3], b: [-.9, -.4, .85], tw: -1.6, pitch: .2, big: 1, leg: 1 },
  spin: { t: [.15, .22, .32], dmg: 12, kb: 6.6, up: 3.4, stun: .5, ln: 3.7, w: [1, 0, -.5], a: [1, .3, .1], b: [-1, .35, .9], tw: -2.2, hop: 1.5, big: 1, leg: 1 },
  head: { t: [.14, .2, .26], dmg: 8, kb: 4, up: 1.8, stun: .4, ln: 4.6, pitch: .95, big: 1, body: 1 },
  tackle: { t: [.11, .24, .28], dmg: 10, kb: 5.6, up: 2.8, stun: .5, ln: 6, pitch: .75, big: 1, body: 1 },
  throw: { t: [.2, .12, .25], dmg: 0, ln: 0, w: [.3, .9, -.5], a: [.1, 1, .2], b: [-.2, .1, 1], tw: -.8, pitch: .2 },
  trip: { t: [.12, .22, .3], dmg: 17, kb: 1.4, up: 2.9, stun: .5, ln: 0, big: 1, leg: 1 },
};
// 체형: 다리, 팔, 몸통 길이, 어깨너비, 두께, 팔다리 굵기, 머리 크기
const BUILD = {
  citizen: [.9, .72, 1, 1, 1, 1, 1], drunk: [.76, .74, 1.04, 1.14, 1.3, 1.02, 1.12], rheum: [.66, .76, .8, .92, 1.05, .8, 1.16], thief: [.92, .84, .82, .8, .8, .78, .92], hw: [.8, .88, 1.05, 1.24, 1.2, 1.24, 1], sw: [1, .74, .88, .88, .88, .84, 1.14],
  cop: [.98, .78, 1.06, 1.17, 1.05, 1.12, .95], musical: [.98, .8, .95, .86, .86, .8, .97], gongik: [1.02, .94, 1.2, 1.44, 1.4, 1.42, .97], preacher: [.97, .92, 1.02, .78, .8, .7, 1.1],
  bike: [.96, .8, .96, .94, .9, .95, 1.02], hiker: [.78, .74, .98, 1.08, 1.12, 1.04, 1.06], spread: [.86, .8, 1.08, 1.46, 1.55, 1.38, 1.08], streamer: [.88, .7, .86, .84, .84, .76, 1.2], zombie: [.92, .76, .98, .92, .86, .84, 1.02], gym: [.84, .84, 1.12, 1.5, 1.2, 1.5, .84], yogurt: [.72, .72, .9, 1.06, 1.12, 1, 1.12], pigeon: [.88, .8, .96, 1, 1.1, .9, 1.04], bboy: [.86, .84, .82, .92, .88, .92, 1.08], dodo: [1.02, .86, .94, .84, .84, .8, 1.02],
};
// 신장: 유닛마다 크게 다르고, 같은 유닛끼리도 한 명 한 명 조금씩 다르다. 시민은 평균 키 언저리에서 조금씩만 다르다
const TALL = { drunk: .95, rheum: .82, thief: .88, hw: 1, sw: 1.07, cop: 1.09, musical: 1, gongik: 1.12, preacher: 1.1, bike: 1, hiker: .86, spread: .98, streamer: .82, zombie: 1, gym: .9, yogurt: .83, pigeon: .97, bboy: .88, dodo: 1.17 };
const build3 = (k, v) => {
  const [leg, arm, tor, w, d, th, hd] = BUILD[k], s = k === 'citizen' ? [1, .92, 1.04, .96, 1.03, .94][v % 6] : TALL[k] * [1, .95, 1.03, .97, 1.05, .92][v % 6], W = Math.sqrt(s) * (k === 'citizen' ? [1, .95, 1.06, 1.04, .97, .97][v % 6] : 1);
  const b = { leg: leg * s, arm: arm * s, tor: tor * s, w: w * W, d: d * W, th: th * W, hd: hd * Math.pow(s, .4) }; b.st = .5 * b.tor + b.leg * .955 + .09; b.sit = .56 + .5 * b.tor; b.top = .28 * b.tor + .27 * b.hd; b.bh = V(.25 * b.w, (.84 * b.tor + .27 * b.hd) / 2, .19 * b.d); return b;
};
/* ---------- 합승: 같은 역에서 함께 타면 터지는 짝 ---------- */
const COMBO = [
  { id: 'drink', n: '2차 가자', a: 'drunk', b: 'drunk', d: '취객들의 힘과 체력 1.4배' },
  { id: 'crowd', n: '출근 인파', a: 'citizen', b: 'citizen', d: '시민들이 달려와 몸으로 들이받는다' },
  { id: 'gang', n: '바람잡이', a: 'thief', b: 'citizen', d: '소매치기가 10% 대신 30%를 턴다' },
  { id: 'mall', n: '떨이 장사', a: 'hw', b: 'sw', d: '하드웨어가 물건을 두 개씩 던진다' },
  { id: 'show', n: '지하철 콘서트', a: 'musical', b: 'sw', d: '춤과 음악의 범위가 두 배' },
  { id: 'miracle', n: '기적이 일어났다', a: 'preacher', b: 'rheum', d: '류마티즘 걸이 벌떡 일어나 날아다닌다' },
  { id: 'law', n: '합동 단속', a: 'cop', b: 'gongik', d: '둘이 쉬지 않고 더 세게 때린다' },
  { id: 'ride', n: '주말 라이딩', a: 'bike', b: 'hiker', d: '둘의 체력 1.4배, 자전거가 더 빨라진다' },
  { id: 'protein', n: '단백질 보충', a: 'gym', b: 'yogurt', d: '헬창의 힘과 체력 1.35배' },
  { id: 'dinner', n: '강제 회식', a: 'zombie', b: 'drunk', d: '야근 좀비가 두 번 되살아난다' },
  { id: 'live', n: '라이브 방송', a: 'streamer', b: 'bboy', d: '후원금이 세 배로 터진다' },
  { id: 'jam', n: '자리 쟁탈전', a: 'spread', b: 'citizen', d: '쩍벌남 체력 1.5배, 세 명 몫을 한다' },
  { id: 'mission', n: '연합 포교', a: 'dodo', b: 'preacher', d: '전도 확률이 두 배가 된다' },
  { id: 'feed', n: '먹이 주지 마시오', a: 'pigeon', b: 'hw', d: '비둘기를 두 마리씩 날린다' },
];
const combosIn = q => COMBO.filter(c => c.a === c.b ? q.filter(k => k === c.a).length > 1 : q.includes(c.a) && q.includes(c.b));
function boost(u, ids) {
  const up = (h, p = 1) => { u.mh = u.hp = u.mh * h; u.pw *= p; };
  for (const i of ids) { if (i === 'drink' && u.k === 'drunk') up(1.4, 1.4); if (i === 'crowd' && u.k === 'citizen') { up(1.3, 1.2); u.sp = 1.6; u.ram = 1; } if (i === 'gang' && u.k === 'thief') u.cut = .3; if (i === 'mall' && u.k === 'hw') u.dbl = 1; if (i === 'show' && (u.k === 'musical' || u.k === 'sw')) u.wide = 2; if (i === 'miracle' && u.k === 'rheum') { up(1.9, 1.5); u.sp = 1.8; u.mir = 1; } if (i === 'ride' && (u.k === 'bike' || u.k === 'hiker')) { up(1.4); if (u.k === 'bike') u.sp = 1.25; } if (i === 'protein' && u.k === 'gym') up(1.35, 1.35); if (i === 'dinner' && u.k === 'zombie') u.lives = 2; if (i === 'live' && u.k === 'streamer') u.don = 6; if (i === 'jam' && u.k === 'spread') { up(1.5); u.big = 3; } if (i === 'mission' && u.k === 'preacher') u.cv = .2; if (i === 'feed' && u.k === 'pigeon') u.dbl = 1; if (i === 'law' && (u.k === 'cop' || u.k === 'gongik')) { up(1.1, 1.2); u.cdm = .5; } }
}
/* ---------- 역마다 벌어지는 일 ---------- */
const TRANSFER = [4, 6, 9, 16, 28], SALE = { drunk: '회식 끝난 시간', rheum: '경로 우대', thief: '어수선한 틈', hw: '창고 대방출', sw: '신곡 발매', cop: '특별 단속 기간', musical: '공연 홍보', gongik: '소집해제 임박', preacher: '부흥회 주간', bike: '자전거 휴대 승차일', hiker: '단풍철', spread: '빈자리 대란', streamer: '조회수 폭발', zombie: '월말 마감', gym: '새해 결심', yogurt: '원 플러스 원', pigeon: '비둘기 번식기', bboy: '거리 공연 축제', dodo: '기운이 맑은 날' };
const costOf = k => S.sale === k ? Math.ceil(K[k].cost / 2) : K[k].cost;
const NAMES = '김이박최정강조윤장임한오서신권황안송전홍'.split('');
const DSIZE = 8, DMAX = 2, UNITS = Object.keys(K).filter(k => !K[k].spell), SPELLS = Object.keys(K).filter(k => K[k].spell);
const BOTS = [
  { n: '2차팀 부장', d: ['drunk', 'drunk', 'zombie', 'zombie', 'citizen', 'sw', 'musical', 'gas'] }, { n: '역무실 박 주임', d: ['cop', 'gongik', 'citizen', 'citizen', 'drunk', 'spread', 'yogurt', 'alert'] },
  { n: '주말 산악회장', d: ['hiker', 'hiker', 'bike', 'bike', 'yogurt', 'citizen', 'drunk', 'gas'] }, { n: '부흥회 전도사', d: ['preacher', 'rheum', 'rheum', 'dodo', 'dodo', 'citizen', 'drunk', 'alert'] },
  { n: '떨이 상인회', d: ['hw', 'hw', 'pigeon', 'sw', 'spread', 'citizen', 'citizen', 'shock'] }, { n: '구독자 백만', d: ['streamer', 'streamer', 'bboy', 'bboy', 'musical', 'sw', 'thief', 'shock'] },
  { n: '새벽반 헬스장', d: ['gym', 'gym', 'yogurt', 'citizen', 'citizen', 'drunk', 'bboy', 'alert'] }, { n: '지옥철 단골', d: ['spread', 'spread', 'citizen', 'citizen', 'thief', 'cop', 'pigeon', 'shock'] },
];
const DECK = ['citizen', 'drunk', 'drunk', 'bike', 'hw', 'sw', 'cop', 'shock'];
const GOODS = [{ h: [.22, .04, .04], m: '드라이버' }, { h: [.42, .035, .035], m: '우산' }, { h: [.16, .06, .06], m: '손전등' }, { h: [.13, .11, .05], m: '고무장갑' }, { h: [.06, .1, .06], m: '요구르트' }, { h: [.2, .08, .12], m: '비둘기' }];

/* ---------- 벡터와 회전 ---------- */
const R = Math.random, rnd = (a = 1, b) => b === undefined ? R() * a : a + R() * (b - a), clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const V = (x = 0, y = 0, z = 0) => ({ x, y, z }), add = (a, b, s = 1) => { a.x += b.x * s; a.y += b.y * s; a.z += b.z * s; return a; }, sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), len = a => Math.hypot(a.x, a.y, a.z), cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const qm = (a, b) => ({ x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z });
const qc = q => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w }), qy = a => ({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) });
const qe = (yaw, p, r) => qm(qy(yaw), qm({ x: Math.sin(p / 2), y: 0, z: 0, w: Math.cos(p / 2) }, { x: 0, y: 0, z: Math.sin(r / 2), w: Math.cos(r / 2) }));
const rot = (q, v) => { const tx = 2 * (q.y * v.z - q.z * v.y), ty = 2 * (q.z * v.x - q.x * v.z), tz = 2 * (q.x * v.y - q.y * v.x); return V(v.x + q.w * tx + q.y * tz - q.z * ty, v.y + q.w * ty + q.z * tx - q.x * tz, v.z + q.w * tz + q.x * ty - q.y * tx); };
const spin = (q, w, dt) => { const d = qm({ x: w.x * dt / 2, y: w.y * dt / 2, z: w.z * dt / 2, w: 0 }, q); q.x += d.x; q.y += d.y; q.z += d.z; q.w += d.w; const n = 1 / Math.hypot(q.x, q.y, q.z, q.w); q.x *= n; q.y *= n; q.z *= n; q.w *= n; };
const angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* ---------- 판 ---------- */
let S;
const carOf = x => clamp(Math.floor(x / CW), 0, CARS - 1);
function newGame(mult, bot, d0, d1) {
  const rd = () => BOTS[Math.floor(R() * BOTS.length)].d; d0 = d0 || rd(); d1 = d1 || rd();
  const sh = d => { const a = [...d]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; }
    const j = a.reduce((m, k, i) => !K[k].spell && (K[a[m]].spell || K[k].cost < K[a[m]].cost) ? i : m, 0); if (j > 3)[a[0], a[j]] = [a[j], a[0]]; return a; };
  S = { t: 0, swap: [1, 1], cap: 0, jam: 0, odd: 0, nid: 1, fare: [30, 30], mult: [1, mult], bot, own: [0, 0, -1, 1, 1], lock: [0, 0, 0, 0, 0], hold: [0, 0], units: [], props: [], fx: [], dead: [], seats: [], brk: null, gauge: [30, 30], sale: null, mvp: [null, null], q: [[], []], spawn: [], wit: [2.2, 2.2], ph: 'run', pt: 0, st: 0, deck: [sh(d0), sh(d1)], gas: [0, 0], frz: [0, 0], ai: [1, 1.5], want: [null, null], wt: [0, 0], over: null, ev: [], stat: { kill: [0, 0], steal: [0, 0], conv: [0, 0], cap: [0, 0], combo: [0, 0], brake: [0, 0], good: [0, 0], bad: [0, 0] } };
  for (let c = 0; c < CARS; c++) { const s = Array(5).fill(null); let n = 1 + Math.floor(R() * 3); while (n) { const i = Math.floor(R() * 5); if (!s[i]) { s[i] = neutral(c, i); n--; } } S.seats.push(s); }
  // 가운데 칸에서 곧바로 맞붙는다: 두 번째 칸까지는 이미 각자의 땅
  for (const t of [0, 1]) { const c = t ? 3 : 1; S.seats[c] = S.seats[c].map((s, i) => seatOf(sitDown(mk('citizen', t, c * CW + SEATX(i), SEATZ), c, i), t));['drunk', 'citizen', 'citizen'].forEach((k, i) => addUnit(k, t, t ? 28.5 + i : 16.5 - i, -.6 + i * .7)); }
}
const need = c => 5 - S.seats[c].filter(s => s && s.n).length;
const targetCar = t => { if (!t) { for (let i = 0; i < CARS; i++) if (S.own[i] !== 0) return i; } else for (let i = CARS - 1; i >= 0; i--) if (S.own[i] !== 1) return i; return -1; };
const homeCar = t => { let c = t ? CARS - 1 : 0; if (!t) while (c + 1 < CARS && S.own[c + 1] === 0) c++; else while (c > 0 && S.own[c - 1] === 1) c--; return c; };
// 점령할 때 몇 명 몫인가: 귀한 승객은 한 명 반, 전설은 두 명, 쩍벌남은 두 명(합승이면 세 명)
const share = u => u.k === 'spread' ? u.big || 2 : [1, 1, 1.5, 2][K[u.k].r], crowd = (c, t) => inCar(c, t).reduce((n, u) => n + share(u), 0);
// 버티는 힘: 다칠수록 약해진다. 그래서 싸움을 이겨야 칸이 넘어온다
const grip = (c, t) => inCar(c, t).reduce((n, u) => n + share(u) * (.15 + .95 * clamp(u.hp / u.mh)), 0);
const inCar = (c, t) => S.units.filter(u => u.team === t && u.k !== 'thief' && carOf(u.p.x) === c);
const byId = id => S.units.find(u => u.id === id);
const fx = (s, p, col, big, y = 0) => { if (S.fx.length < 50) S.fx.push({ s, x: p.x, y: p.y + y, z: p.z, col, t: 0, big: big || 0, r: R() < .5 ? -1 : 1 }); };
function play(t, i) {
  const k = S.deck[t][i]; if (!k || S.over || S.fare[t] < costOf(k) || !K[k].spell && S.q[t].length >= 12) return false;
  S.fare[t] -= costOf(k); const fv = favor(k, t); if (fv > .25) S.stat.good[t]++; else if (fv < -.25) S.stat.bad[t]++; if (K[k].spell) cast(t, k); else S.q[t].push(k); const d = S.deck[t]; d[i] = d[4]; d.splice(4, 1); d.push(k); return true;
}

// 환승: 역마다 한 번, 손에 든 카드 한 장을 요금 없이 다음 카드와 바꾼다
function swap(t, i) { const d = S.deck[t]; if (S.over || !S.swap[t] || !d[i] || i > 3) return false; S.swap[t] = 0; const k = d[i]; d[i] = d[4]; d.splice(4, 1); d.push(k); return true; }

/* ---------- 마법: 승강장을 거치지 않고 열차 전체의 적에게 바로 듣는다 ---------- */
function cast(t, k) {
  S.ev.push({ e: 'spell', k, t }); if (k === 'gas') { S.gas[1 - t] = 6; return; } if (k === 'alert') S.frz[1 - t] = 4;
  for (const v of [...S.units]) if (v.team !== t && !v.board && v.st !== 'ko') { v.hp -= k === 'shock' ? 61 : 22; v.flash = .2; if (k === 'shock') { S.fx.push({ bolt: 1, x: v.p.x, y: v.p.y, z: v.p.z, t: 0, r: R() }); if (!rigid(v) && v.seat < 0 && v.k !== 'bike') { v.atk = null; v.str = []; v.st = 'hurt'; v.t = 0; v.stun = .9; } } if (v.hp <= 0) kill(v, V(rnd(-1, 1), 0, .3)); }
}
/* ---------- 몸 ---------- */
function mk(k, team, x, z) {
  const yaw = team === 1 ? -1.3 : team ? 0 : 1.3, v = Math.floor(R() * 12), b = build3(k, v), u = { id: S.nid++, k, team, v, b, mh: K[k].hp, pw: 1, sp: 1, cdm: 1, kl: 0, ace: 0, lives: k === 'zombie' ? 1 : 0, lh: -9, dir: team === 1 ? -1 : 1, nm: NAMES[Math.floor(R() * NAMES.length)], p: V(x, b.st, z), vel: V(), q: qy(yaw), w: V(), yaw, hp: K[k].hp, st: 'free', t: 0, ph: rnd(6), cd: rnd(.2, .6), seat: -1, sc: -1, atk: null, str: [], stun: 0, poise: 0, inv: 0, stop: 0, air: 0, ah: 0, dh: 0, par: 0, tg: [], rob: [], tick: 0, flash: 0, f: 1, near: 0, arm: 0, born: 0, L: [] };
  for (let i = 0; i < 4; i++) { const leg = i > 1 ? 1 : 0, side = i % 2 ? -1 : 1; u.L.push({ leg, side, b: V(side * (leg ? .11 : .27) * b.w, (leg ? -.5 : .16) * b.tor, 0), p: V(x + side * .2, leg ? .1 : .9, z), v: V(), m: V(x, 1, z), s: V(x, 1, z) }); }
  return u;
}
function addUnit(k, t, x, z = 0) { const u = mk(k, t, x, z); S.units.push(u); return u; }
function sitBody(u, c, i) { u.st = 'sit'; u.sx = c * CW + SEATX(i); u.t = 0; u.atk = null; u.par = 0; return u; }
function neutral(c, i) { const u = sitBody(mk('citizen', -1, c * CW + SEATX(i), SEATZ), c, i); return { n: 1, u: sitDown(u, c, i) }; }
function sitDown(u, c, i) { sitBody(u, c, i); u.yaw = 0; u.q = qy(0); u.p.y = u.b.sit; for (let n = 0; n < 40; n++) stepSit(u, 1 / 60); return u; }
const seatOf = (u, team) => ({ k: u.k, team, id: u.id, u });
const sock = (u, l) => { const r = rot(u.q, l.b); l.s.x = u.p.x + r.x; l.s.y = u.p.y + r.y; l.s.z = u.p.z + r.z; return l.s; };
const near = (u, p) => { const h = u.b.bh, l = rot(qc(u.q), sub(p, u.p)); return add(rot(u.q, V(clamp(l.x, -h.x, h.x), clamp(l.y, -h.y, h.y), clamp(l.z, -h.z, h.z))), u.p); };
const fwd = u => V(Math.sin(u.yaw), 0, Math.cos(u.yaw));
const rigid = u => u.st === 'tumble' || u.st === 'ko';
const hittable = u => u.st !== 'ko' && u.k !== 'thief' && !u.board && u.inv <= 0 && u.ah < 5;

// 상자 모서리 8곳으로 바닥 충돌을 푼다. 구르고 튀는 움직임이 여기서 나온다
function ground(o, h, e, mu) {
  const I = dot(h, h) / 3 * .9; let touch = 0, deep = 0;
  for (let i = 0; i < 8; i++) {
    const r = rot(o.q, V(i & 1 ? h.x : -h.x, i & 2 ? h.y : -h.y, i & 4 ? h.z : -h.z)), pen = -(o.p.y + r.y); if (pen <= 0) continue; touch++; deep = Math.max(deep, pen);
    const v = add(cross(o.w, r), o.vel);
    if (v.y < 0) {
      const rn = cross(r, V(0, 1, 0)), j = -(1 + (v.y < -1 ? e : 0)) * v.y / (1 + dot(rn, rn) / I); o.vel.y += j; add(o.w, rn, j / I);
      const s = Math.hypot(v.x, v.z); if (s > 1e-4) { const t = V(-v.x / s, 0, -v.z / s), rt = cross(r, t), jt = Math.min(s / (1 + dot(rt, rt) / I), mu * j + .01); add(o.vel, t, jt); add(o.w, rt, jt / I); }
    }
  }
  if (deep) o.p.y += deep * .5; return touch;
}
// 벽, 천장, 열차 양 끝. 세게 부딪히면 부딪힌 속도를 돌려준다
function walls(o, r, e) {
  let hit = 0; const lim = (k, lo, hi) => { if (o.p[k] < lo) { o.p[k] = lo; if (o.vel[k] < 0) { hit = Math.max(hit, -o.vel[k]); o.vel[k] *= -e; } } else if (o.p[k] > hi) { o.p[k] = hi; if (o.vel[k] > 0) { hit = Math.max(hit, o.vel[k]); o.vel[k] *= -e; } } };
  const lx = o.p.x % CW, seat = lx > 2.8 && lx < 6.2 && o.p.y < 1.1 + r; lim('x', r, END - r); if (!o.board) lim('z', seat ? -1.2 + r * .3 : ZB + r, ZF); if (o.p.y > 2.75 - r) { o.p.y = 2.75 - r; if (o.vel.y > 0) o.vel.y *= -.3; } return hit;
}
function limbs(u, dt) {
  const a = u.st === 'attack' ? u.atk : null, rg = rigid(u), sit = u.st === 'sit' || u.seat >= 0, yq = qy(u.yaw), sp = Math.hypot(u.vel.x, u.vel.z), mv = rot(qc(yq), V(u.vel.x, 0, u.vel.z)); u.ph += (1.6 + sp * 3.4) * dt;
  u.L.forEach((l, i) => {
    const s = sock(u, l), LL = l.leg ? u.b.leg : u.b.arm, act = a && !a.m.body && a.i === i; let k = 520, z = .85, t;
    if (rg) { k = 40; z = .5; t = add(rot(u.q, V(l.b.x * 1.6 + l.side * .22, l.b.y + (l.leg ? -.7 : .35), .1)), u.p); }
    else if (act && a.t <= a.T[0] + a.T[1]) {
      k = 2100; z = .8;
      if (a.n === 'trip') { const f = byId(a.foe); t = f ? V(f.p.x, .22, f.p.z) : add(V(0, -.7, .8), s); if (a.t < a.T[0]) t = V(lerp(s.x, t.x, .3), .3, s.z + .4); }
      else { const pre = a.t < a.T[0], A = pre ? a.m.w : a.m.a, B = pre ? a.m.w : a.m.b, q = pre ? 0 : clamp((a.t - a.T[0]) / (a.T[1] * .75)); t = V(lerp(A[0], B[0], q) * l.side, lerp(A[1], B[1], q), lerp(A[2], B[2], q)); const n = Math.max(1, len(t)); const e = LL * (pre ? .75 : 1.02) / n; t = add(rot(yq, V(t.x * e, t.y * e, t.z * e)), s);
        const f = q > .45 && byId(a.foe); if (f && hittable(f)) { const c = near(f, s); if (len(sub(c, s)) < LL + .3) t = V(lerp(t.x, c.x, .7), lerp(t.y, c.y, .7), lerp(t.z, c.z, .7)); } }
    } else if (u.k === 'bike' && !sit) { const a = u.ph * 1.6 + (l.side > 0 ? 0 : Math.PI); t = add(rot(yq, l.leg ? V(l.side * .12, .4 + Math.sin(a) * .16 - u.p.y, .12 + Math.cos(a) * .16) : V(l.side * .24, .02, .56)), u.p); }
    else if (sit) t = l.leg ? V(u.p.x + l.side * .13, .1, u.p.z + .62) : add(rot(u.q, V(l.side * .13, -.36, .36 + (l.side > 0 ? .06 : 0))), u.p);
    else if (l.leg) {
      const ph = u.ph + (l.side > 0 ? 0 : Math.PI), run = Math.min(1, sp / 1.2);
      if (u.air) t = add(rot(u.q, V(l.b.x * 1.2, l.b.y - LL * .6, l.side * .25)), u.p); else { t = rot(yq, V(l.b.x * (u.near ? 1.7 : 1.1) + mv.x * .14 * Math.sin(ph), 0, (u.near ? l.side * .2 : l.side * .04) * (1 - run) + mv.z * .17 * Math.sin(ph))); t.x += u.p.x; t.z += u.p.z; t.y = .09 + Math.max(0, Math.cos(ph)) * .24 * run; if (u.k === 'zombie') t.y = .09 + (t.y - .09) * (l.side > 0 ? .75 : .12); }
      if (u.k === 'musical' && !u.near && sp < .3 && !u.par) { const d = Math.sin(S.t * 5 + u.id); if (d * l.side > 0) { t = add(rot(yq, V(l.side * .25, -.1 + Math.abs(d) * .3, .5 * Math.abs(d))), s); } }
    } else {
      const bob = Math.sin(u.ph * .7 + i) * .02;
      if (u.st === 'hurt' || u.par) t = V(l.b.x + l.side * .34, l.b.y + (u.par ? .42 : .25), .18);
      else if (u.k === 'preacher') t = l.side > 0 ? V(.2, .28, .42) : V(-.3, .2 + (u.tg.length ? Math.sin(S.t * 9) * .1 : 0), .22);
      else if (u.k === 'musical' && !a) { const d = Math.sin(S.t * 5 + u.id) * .14; t = V(l.side * .52, .55 + d * l.side, .1); }
      else if (u.k === 'sw' && l.side > 0 && !u.near) t = V(.12, .22 + Math.sin(S.t * 8) * .02, .28);
      else if ((u.k === 'hw' || u.k === 'sw') && l.side < 0 && !u.near) t = V(-.34, -.42, -.3);
      else if (u.k === 'zombie' && !a) t = V(l.side * .15, .2 + Math.sin(u.ph + l.side * 1.2) * .08, .95); // 두 팔을 앞으로 뻗는다
      else if ((u.k === 'dodo' && u.tg.length) || (u.k === 'streamer' && l.side > 0 && !u.near)) t = V(.14, u.k === 'dodo' ? .02 : .34, .6);
      else if (u.k === 'thief') t = V(l.side * .22, -.12 + Math.sin(u.ph + i * 3) * .08, .42);
      else if (u.near || a) t = V(l.side * .17, .1 + bob, l.side > 0 ? .3 : .44); // 겨루기 자세
      else t = V(l.b.x + l.side * .07, l.b.y - u.b.arm * .93, Math.sin(u.ph + (l.side > 0 ? Math.PI : 0)) * Math.min(.36, sp * .2) + .05);
      t = add(rot(u.q, t), u.p);
    }
    if (u.par && !rg) { t.x += rnd(-.04, .04); t.y += rnd(-.04, .04); }
    const c = 2 * Math.sqrt(k) * z, f = rg ? .6 : .95; l.v.x += (k * (t.x - l.p.x) + c * (u.vel.x * f - l.v.x)) * dt; l.v.y += (k * (t.y - l.p.y) + c * (u.vel.y * f - l.v.y) - 9) * dt; l.v.z += (k * (t.z - l.p.z) + c * (u.vel.z * f - l.v.z)) * dt; add(l.p, l.v, dt);
    let d = sub(l.p, s), n = len(d) || .001; if (n > LL) { d = V(d.x / n, d.y / n, d.z / n); l.p = add(V(s.x, s.y, s.z), d, LL); const vn = dot(l.v, d) - dot(u.vel, d); if (vn > 0) add(l.v, d, -vn); n = LL; } else d = V(d.x / n, d.y / n, d.z / n);
    if (l.p.y < .08) { l.p.y = .08; if (l.v.y < 0) l.v.y = 0; }
    // 팔꿈치와 무릎
    const pole = rot(u.q, V(l.leg ? l.side * .15 : l.side * .7, l.leg ? .2 : -.75, l.leg ? 1 : -.4)), pd = dot(pole, d); add(pole, d, -pd); const pn = len(pole) || 1, H = LL / 2, o = Math.sqrt(Math.max(0, H * H - n * n / 4)) / pn; l.m = V(s.x + d.x * n / 2 + pole.x * o, s.y + d.y * n / 2 + pole.y * o, s.z + d.z * n / 2 + pole.z * o);
  });
}
// 몸통을 세우는 회전 스프링
function upright(u, p, r, tw, K0, dt) { const e = qm(qe(u.yaw + tw, p, r), qc(u.q)), s = e.w < 0 ? -1 : 1; for (const k of ['x', 'y', 'z']) u.w[k] += (K0 * 2 * e[k] * s - 21 * u.w[k]) * dt; spin(u.q, u.w, dt); }
function stepSit(u, dt) { // 자리에 앉은 몸: 자리까지 걸어가서 앉는다
  u.t += dt; if (u.t > 3) return; const g = clamp(1 - Math.pow(.004, dt)), dx = u.sx - u.p.x, dz = SEATZ - u.p.z, far = Math.abs(dx) + Math.abs(dz) > .25; u.vel = V(clamp(dx * 5, -3, 3), 0, clamp(dz * 5, -3, 3)); add(u.p, u.vel, dt); u.p.y += ((far ? u.b.st : u.b.sit) - u.p.y) * g; u.yaw += angd(0, u.yaw) * g; u.near = u.air = 0; u.flash = 0; upright(u, .04 + Math.sin(S && S.t * 1.3 + u.id || 0) * .02, 0, 0, 300, dt); limbs(u, dt);
}

/* ---------- 때리고 맞기 ---------- */
function start(u, n, foe) {
  const m = MOVES[n], a = { n, m, foe: foe ? foe.id : 0, t: 0, T: m.t.map(x => x * (u.k === 'rheum' && !u.mir ? 1.15 : 1)), hit: [], prev: null, i: m.leg ? 2 + (u.arm++ & 1) : m.wp || n === 'throw' ? 0 : u.arm++ & 1 }; if (n === 'trip') a.i = foe.p.x > u.p.x ? 2 : 3; u.atk = a; u.st = 'attack'; if (foe && u.seat < 0) u.yaw = Math.atan2(foe.p.x - u.p.x, foe.p.z - u.p.z); if (n !== 'throw') S.ev.push({ e: 'swing', x: u.p.x });
}
function stepAttack(u, dt) {
  const a = u.atk, m = a.m, [w, c, r] = a.T, was = a.t; a.t += dt * u.f; const foe = byId(a.foe), f = fwd(u);
  if (was < w && a.t >= w) {
    if (a.n === 'throw') { if (foe) { toss(u, foe); if (u.dbl) toss(u, foe); } }
    else if (a.n === 'trip') { let n = 0; for (const v of S.units) if (v.team !== u.team && hittable(v) && !v.air && Math.hypot(v.p.x - u.p.x, v.p.z - u.p.z) < 2.1 && n < 2) { n++; takeHit(v, u, m, V(v.p.x, .3, v.p.z), V(Math.sign(v.vel.x) || (v.team ? -1 : 1), 0, 0)); S.ev.push({ e: 'trip', x: u.p.x }); } }
    else { let ln = m.ln; if (foe) { const d = Math.hypot(foe.p.x - u.p.x, foe.p.z - u.p.z); if (d < .8 && !m.body) ln *= .35; if (a.far) ln = Math.max(ln, Math.min(6, (d - .8) * 7)); } add(u.vel, f, ln * Math.max(.6, u.f)); if (m.hop) { u.vel.y += m.hop; u.air = 1e-3; } }
  }
  if (m.dmg && a.n !== 'trip' && a.t >= w && a.t < w + c + .03) {
    const pts = []; if (m.body) pts.push(add(V(u.p.x, u.p.y + .3, u.p.z), f, .42)); else { const l = u.L[a.i], wl = m.leg ? 0 : K[u.k].wl * (m.wp ? 1 : .3), d = sub(l.p, l.m), n = len(d) || 1; pts.push({ ...l.p }, V(lerp(l.p.x, l.m.x, .4), lerp(l.p.y, l.m.y, .4), lerp(l.p.z, l.m.z, .4))); if (wl) pts.push(add({ ...l.p }, d, wl / n)); }
    for (const v of S.units) {
      if (v.team === u.team || a.hit.includes(v.id) || !hittable(v) || Math.abs(v.p.x - u.p.x) > 2.4) continue;
      for (let i = 0; i < pts.length; i++) { const P = pts[i], pv = a.prev && a.prev[i]; let ok = null; for (const p of pv ? [P, V((P.x + pv.x) / 2, (P.y + pv.y) / 2, (P.z + pv.z) / 2)] : [P]) { const e = near(v, p); if (len(sub(e, p)) < (m.body ? .36 : .2)) { ok = e; break; } } if (ok) { a.hit.push(v.id); const d = V(v.p.x - u.p.x, 0, (v.p.z - u.p.z) * .6), n = len(d) || 1; takeHit(v, u, m, ok, V(d.x / n, 0, d.z / n)); break; } }
      if (u.st !== 'attack') return;
    }
    a.prev = pts;
  }
  // 콤보: 맞았으면 회수 동작을 끊고 바로 다음 동작으로 이어진다
  const over = a.t - w - c; if (over > r * (a.hit.length ? .15 : .5) && u.str.length && foe && foe.st !== 'ko' && Math.hypot(foe.p.x - u.p.x, foe.p.z - u.p.z) < 2.3 && !u.air) { start(u, u.str.shift(), foe); u.atk.far = 1; return; }
  if (over > r) { u.st = 'free'; u.atk = null; u.str = []; u.cd = (u.mir ? .5 : K[u.k].cd * u.cdm) * rnd(.7, 1.3); }
}
function takeHit(v, from, m, pt, dir, mul = 1, by = 0) {
  if (!hittable(v)) return; v.lh = S.t; if (from && from.k === 'gym') from.pw = Math.min(2.2, from.pw + .035); const src = from || byId(by), pow = (src ? edge(src.k, v.k) : 1) * (from ? K[from.k].pow * from.pw * (from.ace ? 1.2 : 1) * (from.boost ? 1.25 : 1) : 1) * mul, L = clamp(Math.sqrt(72 / K[v.k].w), .6, 1.2), air = v.st === 'tumble';
  if (air) { v.ah++; if (v.p.y < .8 && ++v.dh >= 2) v.inv = .5; }
  const st = m.big ? .09 : .045; v.stop = st; if (from) from.stop = st; v.flash = .12; const kb = m.kb * L * (.7 + .3 * pow);
  if (v.k === 'bike' && v.st === 'free') v.vel.x *= .72; // 맞아도 자전거는 멈추지 않는다
  else if (v.seat < 0) {
    v.vel.x = dir.x * kb + v.vel.x * .2; v.vel.z = dir.z * kb + v.vel.z * .2; v.poise = (v.st === 'hurt' && v.t < 1.2 ? v.poise : 0) + kb;
    const launch = m.up * L > 2.4 || air || v.air || v.poise > 9.5; add(v.w, cross(sub(pt, v.p), dir), kb * (launch ? 2.4 : 1.8)); v.atk = null; v.str = []; v.t = 0;
    if (launch) { v.vel.y = Math.max(2.1, m.up * L) * (air ? .8 : 1); v.st = 'tumble'; v.air = 1e-3; v.bowl = []; add(v.w, cross(V(0, 1, 0), dir), -2.6 * L * (1 + m.up * .14)); } else { v.st = 'hurt'; v.stun = m.stun; }
  }
  S.ev.push({ e: 'hit', big: m.big, k: v.k, x: v.p.x }); S.fx.length < 50 && S.fx.push({ star: 1, x: pt.x, y: pt.y, z: pt.z, t: 0, big: m.big || 0, r: R() * 6 });
  v.hp -= m.dmg * DMG * pow * (air ? .55 : 1); if (v.hp <= 0) { if (!v.lives) credit(from || byId(by)); kill(v, dir); }
}
// 세 명을 쓰러뜨리면 터줏대감: 체력을 되찾고 더 세진다
function credit(u) { if (!u || u.st === 'ko') return; u.kl++; const m = S.mvp[u.team]; if (!m || u.kl > m.kl) S.mvp[u.team] = { k: u.k, nm: u.nm, kl: u.kl }; if (u.kl === 3 && !u.ace) { u.ace = 1; u.hp = Math.max(u.hp, u.mh * .8); fx('터줏대감 ' + u.nm + '씨!', u.p, '#ffe45c', 1, 1.1); S.ev.push({ e: 'ace', t: u.team, x: u.p.x }); } }
// 비상 손잡이: 우리가 당기면 급정거, 적이 당기면 급출발. 당긴 쪽은 미리 버티고 상대만 나뒹군다
const canBrake = t => !S.over && S.gauge[t] >= 100 && S.ph === 'run' && S.pt < RUN - .7 && !S.brk;
function brake(t) { if (!canBrake(t)) return false; S.gauge[t] = 0; S.brk = { t, d: .55 }; S.stat.brake[t]++; S.ev.push({ e: 'brake', t }); return true; }
function lurch(t) {
  const d = t ? -1 : 1; S.ev.push({ e: 'lurch', t, d });
  for (const v of [...S.units]) { if (v.k === 'thief' || v.board || v.seat >= 0 || v.st === 'ko') continue; if (v.team === t) { if (!rigid(v)) v.vel.x += d * 1.2; continue; } v.atk = null; v.str = []; v.st = 'tumble'; v.t = 0; v.air = 1e-3; v.inv = 0; v.ah = 0; v.bowl = []; v.vel = V(d * rnd(6.5, 9), rnd(2.8, 4.2), rnd(-1, 1)); add(v.w, V(rnd(-2, 2), rnd(-3, 3), -d * rnd(5, 9))); v.hp -= 26; if (v.hp <= 0) kill(v, V(d, 0, 0)); }
  for (const p of S.props) p.vel.x += d * 5;
}
function unseat(u) { if (u.seat >= 0) { S.seats[u.sc][u.seat] = null; u.seat = u.sc = -1; u.p.z = -1; u.p.y = u.b.st; } }
function kill(u, dir, force) {
  if (u.st === 'ko') return;
  if (u.lives && !force) { u.lives--; if (u.seat >= 0) unseat(u); u.hp = u.mh * .7; u.atk = null; u.str = []; u.st = 'tumble'; u.t = 0; u.air = 1e-3; u.bowl = []; u.ah = 9; u.vel = V(dir.x * 2, 3, dir.z); add(u.w, cross(V(0, 1, 0), dir), -4); fx('다시 출근!', u.p, '#c8f5a0', 1, 1); S.ev.push({ e: 'revive', x: u.p.x }); return; }
  for (const v of S.units) if (v.k === 'streamer' && v.team === 1 - u.team && v.st !== 'ko' && Math.abs(v.p.x - u.p.x) < 5) { const g = v.don || 2; S.fare[v.team] = Math.min(FMAX, S.fare[v.team] + g); fx('후원 +' + g + '원', v.p, '#ffe45c', 0, 1); S.ev.push({ e: 'coin', t: v.team, x: v.p.x }); } if (u.seat >= 0) unseat(u); u.st = 'ko'; u.dt = 0; u.atk = null; u.par = 0; u.stop = 0; u.vel.x += dir.x * 2.4; u.vel.z += dir.z * 1.5 + .4; u.vel.y = Math.max(u.vel.y, 3.4); add(u.w, cross(V(0, 1, 0), dir), -4); u.w.y += rnd(-4, 4); S.dead.push(u); S.stat.kill[1 - u.team]++; S.gauge[u.team] = Math.min(100, S.gauge[u.team] + 6); S.gauge[1 - u.team] = Math.min(100, S.gauge[1 - u.team] + 3); S.ev.push({ e: 'die', x: u.p.x });
}
function toss(u, foe) {
  const g = K[u.k].g || Math.floor(R() * 4), h = GOODS[g].h, p = { ...u.L[0].p }, d = V(foe.p.x + foe.vel.x * .3 - p.x, foe.p.y - p.y, foe.p.z - p.z), T = clamp(Math.hypot(d.x, d.z) / 8.5, .16, .7);
  S.props.push({ id: S.nid++, g, p, vel: V(d.x / T, d.y / T + .5 * G * T, d.z / T), q: qy(rnd(6)), w: V(rnd(-14, 14), rnd(-9, 9), rnd(-14, 14)), h: V(...h), team: u.team, hot: 1.2, age: 0, by: u.id, mul: K[u.k].pow * (u.boost ? 1.25 : 1) * u.pw * (u.ace ? 1.2 : 1) }); if (S.props.length > 26) S.props.shift(); S.ev.push({ e: 'throw', x: u.p.x });
}
const RAM = { dmg: 12.5, kb: 4.6, up: 3.6, stun: .5, big: 1 };
const THROWN = { dmg: 14.5, kb: 2.9, up: 1, stun: .38 };
function stepProp(p, dt) {
  p.age += dt; p.hot -= dt; p.vel.y -= G * dt; add(p.p, p.vel, dt); spin(p.q, p.w, dt); if (ground(p, p.h, .42, .55)) { p.vel.x *= 1 - 1.4 * dt; p.vel.z *= 1 - 1.4 * dt; const k = 1 - 2.5 * dt; p.w.x *= k; p.w.y *= k; p.w.z *= k; if (len(p.vel) < 2.6) p.hot = 0; } walls(p, .1, .5);
  if (p.hot > 0 && len(p.vel) > 3) for (const v of S.units) if (v.team !== p.team && hittable(v)) { const e = near(v, p.p); if (len(sub(e, p.p)) < .2) { const n = Math.hypot(p.vel.x, p.vel.z) || 1; takeHit(v, null, THROWN, e, V(p.vel.x / n, 0, p.vel.z / n), p.mul, p.by); p.hot = 0; p.vel = V(-p.vel.x * .25, 2.4, p.vel.z * .25 + rnd(-1, 1)); break; } }
}

/* ---------- 유닛 한 명의 판단과 움직임 ---------- */
function think(u, dt) {
  const k = K[u.k], d = u.team ? -1 : 1, U = S.units, car = carOf(u.p.x); let foe = null, fd = 1e9, local = false;
  for (const v of U) if (v.team !== u.team && v.k !== 'thief' && v.st !== 'ko' && !v.board) { if (carOf(v.p.x) === car) local = true; const q = Math.hypot(v.p.x - u.p.x, (v.p.z - u.p.z) * .8) + (v.st === 'tumble' ? .8 : 0) + (v.inv > 0 ? .5 : 0); if (q < fd) { fd = q; foe = v; } }
  const tc = targetCar(u.team), work = local ? car : tc; u.near = foe && fd < 2.8 ? 1 : 0; u.cd -= dt * u.f; const face = v => { u.face = Math.atan2(v.p.x - u.p.x, v.p.z - u.p.z); }; u.face = null;
  if (u.board) return { x: u.bx, z: -.7 };
  if (u.k === 'cop' || u.k === 'gongik' || u.k === 'drunk') for (const v of U) if (v.k === 'thief' && v.st !== 'ko' && v.team !== u.team && Math.abs(v.p.x - u.p.x) < (u.k === 'drunk' ? .7 : 1.5) && !v.rob.includes(-u.id)) {
    v.rob.push(-u.id); if (u.k !== 'drunk' || R() < .5) { start(u, 'cross', v); fx(u.k === 'drunk' ? '잡았다!' : '검거!', v.p, '#fff', 1, 1); kill(v, V(d, 0, 0)); S.ev.push({ e: 'arrest', x: u.p.x }); return null; } fx('놓쳤다', u.p, '#ddd', 0, .9); }
  if (u.k === 'rheum' && !u.mir) {
    if (u.seat >= 0 && u.sc !== work) unseat(u);
    const slot = car === work ? S.seats[work].findIndex(s => !s) : -1;
    if (u.cd <= 0 && foe && fd < (u.seat >= 0 ? 2 : 1.3) && !foe.air) { start(u, u.seat >= 0 ? 'trip' : 'swing', foe); return null; } if (u.seat >= 0) return null;
    if (slot >= 0) { let bi = slot, bd = 1e9; S.seats[work].forEach((s, i) => { const q = Math.abs(work * CW + SEATX(i) - u.p.x); if (!s && q < bd) { bd = q; bi = i; } }); const x = work * CW + SEATX(bi); if (Math.abs(u.p.x - x) < .15 && u.p.z < -.8) { u.seat = bi; u.sc = work; S.seats[work][bi] = { a: u.id }; return null; } return { x, z: -1.1 }; }
  } else if (u.k === 'dodo' && (u.tg.length || (u.cd <= 0 && foe && fd < 1.5 && !foe.par && foe.k !== 'bike' && foe.seat < 0 && !rigid(foe)))) {
    if (!u.tg.length) { u.tg = [foe.id]; u.tick = 0; fx('도를 아십니까?', u.p, '#fff', 1, 1.1); S.ev.push({ e: 'dodo', x: u.p.x }); }
    const v = byId(u.tg[0]); u.tick += dt; if (!v || u.tick > 4.2) { u.tg = []; u.cd = 2.6; if (v) takeHit(v, u, MOVES.lift, { ...v.p }, V(-d, 0, 0)); return null; } face(v); v.hp -= 7 * edge(u.k, v.k) * dt; if (v.hp <= 0) { credit(u); kill(v, V(-d, 0, 0)); u.tg = []; } return { x: u.p.x - d * 2, z: u.p.z };
  } else if (u.k === 'preacher') {
    if (u.tg.length) { const v = byId(u.tg[0]); if (v) face(v); u.tick += dt; if (u.tick >= 2.4) { u.tick = 0; S.ev.push({ e: 'sermon', x: u.p.x }); for (const id of [...u.tg]) if (R() < (u.cv || .1) * edge(u.k, (byId(id) || u).k)) { const v = byId(id); if (!v || v.st === 'ko') continue; unseat(v); v.team = u.team; v.par = 0; v.tg = []; v.rob = []; v.hp = Math.max(v.hp, v.mh * .6); u.tg = u.tg.filter(q => q !== id); u.cd = 4; S.stat.conv[u.team]++; fx('할렐루야!', v.p, '#ffe45c', 1, 1); S.ev.push({ e: 'conv', t: u.team }); } } return { x: u.p.x, z: u.p.z }; }
    if (u.cd <= 0) { const a = U.filter(v => v.team !== u.team && v.st !== 'ko' && !v.par && !v.board && v.k !== 'thief' && Math.abs(v.p.x - u.p.x) < 3.4).sort((a, b) => Math.abs(a.p.x - u.p.x) - Math.abs(b.p.x - u.p.x)).slice(0, 1 + Math.floor(R() * 3)); if (a.length) { u.tg = a.map(v => v.id); u.tick = 0; u.cd = 2; fx('회개하라!', u.p, '#fff', 1, 1.1); S.ev.push({ e: 'preach', x: u.p.x }); return null; } }
    if (foe && fd < 2) { face(foe); return { x: u.p.x, z: u.p.z }; }
  } else if (foe) {
    const reach = 1.12 + k.wl * .45 + (u.b.arm - .72) * .6 + (u.b.d + foe.b.d - 2) * .15;
    if (fd < reach + .25) { face(foe); if (u.cd <= 0) { const ss = u.mir ? K.gongik.s : k.s; u.str = u.ram ? ['tackle'] : [...ss[Math.floor(R() * ss.length)]]; u.ram = 0; start(u, u.str.shift(), foe); return null; } if (fd < reach) return { x: u.p.x - d * .02, z: u.p.z }; }
    else if (k.range && fd < k.range && fd > 1.6) { face(foe); if (u.cd <= 0) { start(u, 'throw', foe); return null; } return { x: u.p.x, z: u.p.z }; }
  }
  // 적이 있으면 에워싸고, 없으면 채워야 할 칸의 자기 자리로
  const h = (u.id * .618) % 1, h2 = (u.id * .377) % 1; let g = { x: work * CW + 1.1 + h * 6.8, z: -.75 + h2 * 2.1 };
  if (foe && (local || fd < 3)) g = { x: foe.p.x - Math.sign(foe.p.x - u.p.x) * (k.range ? 3 : .8), z: clamp(foe.p.z + (h2 - .5) * (fd > 2 ? 1.6 : .8), -1, 1.5) };
  if (tc >= 0) { if (!u.team) g.x = Math.min(g.x, (tc + 1) * CW - .5); else g.x = Math.max(g.x, tc * CW + .5); } return g;
}
function stepUnit(u, dt) {
  if (u.stop > 0) { u.stop -= dt; u.flash -= dt; return; } u.t += dt; u.born += dt; u.inv -= dt; u.flash = Math.max(0, u.flash - dt); const k = K[u.k];
  if (rigid(u)) {
    u.vel.y -= G * dt; add(u.p, u.vel, dt); spin(u.q, u.w, dt); const vy = u.vel.y, n = ground(u, u.b.bh, .3, .5), hit = walls(u, .3, .5); if (n) { if (vy < -3) S.ev.push({ e: 'land', x: u.p.x }); const a = 1 - 2 * dt, b = 1 - 3.4 * dt; u.vel.x *= a; u.vel.z *= a; u.w.x *= b; u.w.y *= b; u.w.z *= b; u.air += dt; }
    if (hit > 3.8 && u.st === 'tumble') { S.ev.push({ e: 'wall', x: u.p.x }); u.hp -= 4; if (u.hp <= 0) return kill(u, V(u.team ? 1 : -1, 0, 0)); }
    // 날아간 몸이 뒤에 선 동료까지 쓰러뜨린다
    if (u.st === 'tumble' && Math.hypot(u.vel.x, u.vel.z) > 3) for (const v of S.units) if (v !== u && v.team === u.team && hittable(v) && !rigid(v) && v.seat < 0 && !u.bowl.includes(v.id) && len(sub(v.p, u.p)) < .75) { u.bowl.push(v.id); const s = Math.hypot(u.vel.x, u.vel.z); takeHit(v, null, { dmg: 4, kb: 2.4, up: 2.8, stun: .4, big: 1 }, near(v, u.p), V(u.vel.x / s, 0, u.vel.z / s)); }
    if (u.st === 'tumble' && n && (u.air > .55 && len(u.vel) < 1.6 || u.air > 1.2)) { u.st = 'getup'; u.t = 0; u.inv = .45; u.air = 0; u.ah = u.dh = 0; }
    limbs(u, dt); return;
  }
  let go = null, sp = 0;
  if (u.k === 'thief') {
    const d = u.team ? -1 : 1; u.face = null; let z = Math.sin(u.p.x * .8 + u.id) * .9; if (u.board) go = { x: u.bx, z: -.7 }; else { for (const v of S.units) if (v.team !== u.team && v.k !== 'thief' && (v.p.x - u.p.x) * d > -.2 && (v.p.x - u.p.x) * d < 1.6) { z = v.rob ? clamp(v.p.z + (v.p.z > .3 ? -.55 : .55), -1, 1.5) : z; break; } go = { x: u.p.x + d * 3, z }; }
    const rob = (id, c, p) => { if (u.rob.includes(id)) return; u.rob.push(id); const g = K[c].cost * (u.cut || .1); S.fare[u.team] = Math.min(FMAX, S.fare[u.team] + g); S.stat.steal[u.team] += g; fx('+' + (g % 1 ? g.toFixed(1) : g) + '원', p, '#ffe45c', 0, .9); S.ev.push({ e: 'coin', t: u.team, x: u.p.x }); };
    for (const v of S.units) if (v.team !== u.team && v.k !== 'thief' && v.st !== 'ko' && Math.abs(v.p.x - u.p.x) < .45) rob(v.id, v.k, v.p);
    const c = carOf(u.p.x); S.seats[c].forEach((s, i) => { if (s && s.team === 1 - u.team && Math.abs(c * CW + SEATX(i) - u.p.x) < .3) rob(s.id, s.k, u.p); });
    if (u.p.x < .6 || u.p.x > END - .6) { u.gone = 1; fx('유유히 하차', u.p, '#fff', 0, .9); return; }
  } else if (u.k === 'bike' && u.st === 'free' && !u.board && !u.par) {
    const d = u.team ? -1 : 1, tc = targetCar(u.team), a = tc < 0 ? 0 : tc * CW, far = clamp(d > 0 ? a + CW + 4 : a - 4, 1, END - 1), back = clamp(d > 0 ? a - 4 : a + CW + 4, 1, END - 1); if ((u.p.x - far) * d > -.3) u.dir = -d; else if ((back - u.p.x) * d > -.3) u.dir = d;
    let z = Math.sin(u.p.x * .5 + u.id) * .7, bd = 5; for (const v of S.units) if (v.team !== u.team && hittable(v) && v.seat < 0) { const q = (v.p.x - u.p.x) * u.dir; if (q > 0 && q < bd) { bd = q; z = v.p.z; } if (Math.hypot(v.p.x - u.p.x, v.p.z - u.p.z) < .95 && !(u.rm && u.rm[v.id] > S.t)) { (u.rm = u.rm || {})[v.id] = S.t + 1.1; takeHit(v, u, RAM, near(v, u.p), V(u.dir, 0, rnd(-.4, .4))); } }
    u.face = null; u.near = 0; go = { x: u.p.x + u.dir * 3, z: clamp(z, -1, 1.4) };
  } else if (u.par || u.st === 'hurt' || u.st === 'getup' || u.st === 'attack') { if (u.par && u.st === 'attack') { u.st = 'free'; u.atk = null; } } else go = think(u, dt);
  if (u.st === 'ko') return;
  const f = u.k === 'thief' ? 1 : u.f; let p = 0, r = 0, tw = 0;
  if (u.st === 'free') {
    if (go) { const dx = go.x - u.p.x, dz = go.z - u.p.z, n = Math.hypot(dx, dz); sp = n < .12 ? 0 : k.spd * u.sp * f * Math.min(1, n * 2.5); const ax = n ? dx / n * sp : 0, az = n ? dz / n * sp : 0, a = Math.min(1, 9 * dt); u.vel.x += (ax - u.vel.x) * a; u.vel.z += (az - u.vel.z) * a; const ty = u.face != null ? u.face : sp > .2 ? Math.atan2(dx, dz) : u.team ? -.7 : .7; u.yaw += angd(ty, u.yaw) * Math.min(1, dt * 9); }
    else { const a = Math.max(0, 1 - 6 * dt); u.vel.x *= a; u.vel.z *= a; }
  } else { const a = 1 - (u.air ? .3 : u.st === 'attack' ? 5 : 3.6) * dt; u.vel.x *= a; u.vel.z *= a; if (u.st === 'attack') stepAttack(u, dt); else if (u.st === 'hurt' && u.t > u.stun || u.st === 'getup' && u.t > .35) u.st = 'free'; }
  if (rigid(u)) return;
  if (u.seat >= 0) { u.p.x += (u.sc * CW + SEATX(u.seat) - u.p.x) * .15; u.p.z += (SEATZ - u.p.z) * .15; u.p.y += (u.b.sit - u.p.y) * .15; u.vel = V(); u.air = 0; u.yaw += angd(0, u.yaw) * .15; }
  else {
    const sy = u.b.st - (u.near ? .05 : 0) + (u.k === 'musical' && !u.par && !u.near ? Math.abs(Math.sin(S.t * 5 + u.id)) * .06 : 0) - (u.k === 'zombie' ? Math.max(0, Math.sin(u.ph)) * .07 : 0);
    if (u.air) { u.vel.y -= G * dt; if (u.vel.y <= 0 && u.p.y <= sy) { u.air = 0; u.vel.y = Math.max(u.vel.y, -4); } } else u.vel.y += (430 * (sy - u.p.y) - 27 * u.vel.y) * dt;
    add(u.p, u.vel, dt); if (u.board && (u.p.z > -1.25 || u.born > 4)) { u.board = 0; u.p.z = Math.max(u.p.z, -1.25); } walls(u, .3, .1);
    const F = fwd(u), fs = dot(u.vel, F), ss = u.vel.x * F.z - u.vel.z * F.x; p = clamp(fs * .06, -.25, .3); r = clamp(-ss * .05, -.25, .25);
  }
  const a = u.st === 'attack' && u.atk; if (a) { const m = a.m, k = a.t < a.T[0] ? -.45 * a.t / a.T[0] : a.t < a.T[0] + a.T[1] ? 1 : Math.max(0, 1 - (a.t - a.T[0] - a.T[1]) / a.T[2] * 1.4), sd = u.L[a.i].side; p += (m.pitch || 0) * k; tw = (m.tw || 0) * k * sd; r += (m.roll || 0) * k * sd; }
  if (u.st === 'hurt') p -= .3; if (u.k === 'rheum' && u.seat < 0 && !u.mir) p += .5; if (u.k === 'thief') p += .28; if (u.k === 'bike') p += .42; if (u.k === 'zombie' && !a) { p += .12 + Math.sin(u.ph * 2) * .07; r += Math.sin(u.ph) * .24; tw = Math.sin(u.ph + .8) * .22; } // 비틀비틀 한쪽 다리를 끈다 if (u.k === 'drunk' && !a) { r += Math.sin(S.t * 2.3 + u.id) * .16; p += Math.sin(S.t * 1.7 + u.id) * .1; } if (u.k === 'musical' && !a && !u.par) r += Math.sin(S.t * 5 + u.id) * .14; if (u.par) p -= .2;
  upright(u, p, r, tw, u.st === 'hurt' ? 150 : 300, dt); limbs(u, dt);
}

/* ---------- 점령과 승패 ---------- */
const HOLD = 1.8, PUSH = () => Math.max(.4, (S.st < 7 ? 1.8 : S.st < 13 ? 1.3 : .8) - Math.max(0, S.t - S.cap - JAM) * .09); // 20초 동안 점령이 없으면 만원 열차가 되어 점점 쉽게 밀린다
// // 종점이 가까울수록 적은 수적 우위로도 넘어온다
function capture(t, c) {
  const mine = inCar(c, t).sort((a, b) => (b.seat >= 0) - (a.seat >= 0) || K[a.k].cost - K[b.k].cost);
  S.seats[c].forEach((s, i) => { if (s && s.team != null) { const u = s.u, d = t ? -1 : 1; u.st = 'tumble'; u.vel = V(d * rnd(2, 4), 0, 2); u.p.z = -.9; u.team = s.team; S.seats[c][i] = null; kill(u, V(d, 0, .3)); u.vel.y = 5.5; } });
  for (const u of inCar(c, 1 - t)) { u.hp = 0; kill(u, V(t ? -1 : 1, 0, 0), 1); u.vel.y = 5; } // 압도당한 적은 그대로 밀려난다
  for (const u of mine) {
    let i = u.seat; if (i < 0) { let bd = 1e9; S.seats[c].forEach((s, j) => { const d = Math.abs(c * CW + SEATX(j) - u.p.x); if (!s && d < bd) { bd = d; i = j; } }); } if (i < 0) continue;
    u.seat = u.sc = -1; u.gone = 1; S.seats[c][i] = { k: u.k, team: t, id: u.id, u: sitBody(u, c, i) };
  }
  S.units = S.units.filter(u => !u.gone && u.st !== 'ko'); S.own[c] = t; S.lock[c] = LOCK; const nx = c + (t ? -1 : 1); if (S.own[nx] === 1 - t) S.lock[nx] = LOCK; // 밀린 쪽도 다음 연결문을 잠그고 재정비
  S.hold = [0, 0]; S.cap = S.t; S.jam = 0; S.stat.cap[t]++; S.ev.push({ e: 'cap', t, c }); if (S.own.every(o => o === t)) finish(t, '끝 칸까지 전부 밀어냈다');
}
function finish(t, why) { if (!S.over) { S.over = { t, why }; S.ev.push({ e: 'over', t }); } }
function terminal() {
  const n = t => S.own.filter(o => o === t).length, p = t => S.units.filter(u => u.team === t).length + S.seats.flat().filter(s => s && s.team === t).length, a = n(0), b = n(1), pa = p(0), pb = p(1);
  if (a !== b) finish(a > b ? 0 : 1, `종점 인천 도착. 점령한 칸 ${a} 대 ${b}`); else if (pa !== pb) finish(pa > pb ? 0 : 1, `칸 수는 ${a} 대 ${b} 동률, 남은 승객 ${pa} 대 ${pb}`); else finish(-1, '칸 수도, 승객 수도 똑같다');
}
function bot(t, dt) {
  if (canBrake(t) && S.pt > 1.2 && S.units.filter(u => u.team !== t && u.k !== 'thief' && !rigid(u) && u.seat < 0).length >= 3 && R() < dt * .5) brake(t);
  S.ai[t] -= dt; S.wt[t] += dt; if (S.ai[t] > 0) return; S.ai[t] = .5 + R() * .9; const h = S.deck[t].slice(0, 4);
  if (!S.want[t] || !h.includes(S.want[t]) || S.wt[t] > 9) {
    const foe = S.units.filter(u => u.team !== t && u.k !== 'thief').length, me = S.units.filter(u => u.team === t).length + S.q[t].length, seated = S.seats.flat().filter(s => s && s.team === 1 - t).length;
    const w = { citizen: foe < 2 ? 4 : 1.6, drunk: 2.6, rheum: foe ? 1.8 : 1, thief: .3 + (foe + seated) * .22, hw: foe ? 2.4 : 1, sw: me >= 3 ? 2.2 : .3, cop: foe ? 2.6 : 1.2, musical: foe >= 3 ? 2.4 : .4, gongik: foe >= 2 ? 2.8 : .9, preacher: foe >= 2 ? 2.4 : .4, bike: foe ? 2.6 : 1, hiker: 2.3, spread: 2.3, streamer: foe >= 2 ? 2.3 : 1, zombie: 2.3, gym: foe ? 2.6 : 1, yogurt: me >= 3 ? 2.4 : .3, pigeon: foe ? 2.4 : .8, bboy: foe ? 2.4 : 1, dodo: foe ? 2.2 : .6, shock: foe >= 4 ? 4 : .02, gas: foe >= 4 ? 3.4 : .02, alert: foe >= 3 && me >= 3 ? 3.4 : .02 };
    let b = -1; const cur = combosIn(S.q[t]).length; for (const k of h) { const s = w[k] * (.4 + R()) * (combosIn([...S.q[t], k]).length > cur ? S.wit[t] : 1) * (S.sale === k ? 1.7 : 1) * Math.pow(S.wit[t], favor(k, t) * 1.3); if (s > b) { b = s; S.want[t] = k; } } S.wt[t] = 0;
  }
  if (S.swap[t] && S.units.length > 3 && R() < (S.wit[t] - 1) * .25) { let b = -1, bs = -.3; h.forEach((k, i) => { const f = favor(k, t); if (k !== S.want[t] && f < bs) { bs = f; b = i; } }); if (b >= 0) swap(t, b); }
  if (K[S.want[t]].spell && S.units.filter(u => u.team !== t && !u.board).length < 3 && S.wt[t] < 9) return;
  if (play(t, h.indexOf(S.want[t]))) S.want[t] = null;
}
function bodies(dt) {
  const U = S.units; S.odd ^= 1; if (S.odd) for (const u of U) stepUnit(u, dt); else for (let i = U.length - 1; i >= 0; i--) stepUnit(U[i], dt); // 어느 팀도 먼저 움직이는 이득이 없게 순서를 번갈아 돈다
  for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const a = U[i], b = U[j]; if (a.k === 'thief' || b.k === 'thief' || a.seat >= 0 || b.seat >= 0 || a.board || b.board || Math.abs(a.p.y - b.p.y) > 1) continue; const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz) || .01; const rr = .31 * (a.b.w + b.b.w); if (d < rr) { const m = K[b.k].w / (K[a.k].w + K[b.k].w), k = (rr - d) * .22; a.p.x -= dx / d * k * m; a.p.z -= dz / d * k * m; b.p.x += dx / d * k * (1 - m); b.p.z += dz / d * k * (1 - m); } }
  for (const u of U) { u.p.x = clamp(u.p.x, .3, END - .3); if (!u.board) u.p.z = clamp(u.p.z, SEATZ, ZF); }
  S.units = U.filter(u => !u.gone && u.st !== 'ko'); for (const p of S.props) stepProp(p, dt); S.props = S.props.filter(p => p.age < 5);
}
function tidy(dt) { for (const s of S.seats.flat()) if (s && s.u) stepSit(s.u, dt); for (const u of S.dead) { u.dt += dt; if (u.dt < 1.5) stepUnit(u, dt); } S.dead = S.dead.filter(u => u.dt < 3); S.fx = S.fx.filter(f => (f.t += dt) < (f.star ? .17 : 1.1)); }
function step(dt) {
  if (S.over) { bodies(dt); tidy(dt); return; } S.t += dt; const was = S.pt; S.pt += dt; for (const t of [0, 1]) S.gauge[t] = Math.min(100, S.gauge[t] + .9 * dt); if (S.brk && (S.brk.d -= dt) <= 0) { const t = S.brk.t; S.brk = null; lurch(t); } const rush = S.st >= RUSH ? 1.6 : 1;
  const lead = S.own.filter(o => o === 0).length - S.own.filter(o => o === 1).length; // 밀리는 쪽은 뒤진 칸마다 요금이 15% 더 찬다
  for (const t of [0, 1]) { S.fare[t] = Math.min(FMAX, S.fare[t] + RATE * rush * S.mult[t] * (1 + CATCH * Math.max(0, t ? lead : -lead)) * dt); if (t || S.bot) bot(t, dt); }
  if (S.ph === 'run' && was < RUN - 2.4 && S.pt >= RUN - 2.4) S.ev.push({ e: 'near', st: S.st + 1 });
  if (S.ph === 'run' && S.pt >= RUN) {
    S.ph = 'open'; S.pt = 0; S.st++; S.swap = [1, 1]; S.ev.push({ e: 'open' }); if (S.st === RUSH) S.ev.push({ e: 'rush' });
    if (S.st % 3 === 2) { const l = Object.keys(SALE).filter(k => k !== S.sale && (S.deck[0].includes(k) || S.deck[1].includes(k))); S.sale = l[Math.floor(R() * l.length)]; S.ev.push({ e: 'sale', k: S.sale }); } else if (S.st % 3 === 1) S.sale = null; // 두 구간 동안 반값
    for (const t of [0, 1]) { const cs = combosIn(S.q[t]), ids = cs.map(c => c.id); S.q[t].forEach((k, i) => S.spawn.push({ k, t, d: .4 + i * .22, cb: ids })); if (TRANSFER.includes(S.st)) for (let i = 0; i < 2; i++) S.spawn.push({ k: 'citizen', t, d: .5 + (S.q[t].length + i) * .22 }); S.q[t] = []; for (const c of cs) { S.stat.combo[t]++; S.ev.push({ e: 'combo', t, n: c.n }); } } if (TRANSFER.includes(S.st)) S.ev.push({ e: 'transfer' }); if (S.st >= ST.length - 1) return terminal();
    for (let c = 0; c < CARS; c++) if (S.own[c] < 0 && R() < .3) { const n = 5 - need(c), i = Math.floor(R() * 5), s = S.seats[c][i]; if (s && s.n && n > 1) S.seats[c][i] = null; else if (!s && n < 3) S.seats[c][i] = neutral(c, i); } // 일반 승객이 가끔 타고 내린다
  } else if (S.ph === 'open' && S.pt >= OPEN && !S.spawn.length && !S.units.some(u => u.board)) { S.ph = 'run'; S.pt = 0; S.ev.push({ e: 'close' }); }
  S.spawn = S.spawn.filter(s => { if ((s.d -= dt) > 0) return true; const x = homeCar(s.t) * CW + DOORX[s.t] + rnd(-.3, .3), u = addUnit(s.k, s.t, x, -2.9); if (s.cb) boost(u, s.cb); u.board = 1; u.bx = x; u.yaw = 0; u.q = qy(0); return false; });
  if (!S.jam && S.t - S.cap > JAM) { S.jam = 1; S.ev.push({ e: 'jam' }); }
  for (let c = 0; c < CARS; c++) S.lock[c] = Math.max(0, S.lock[c] - dt);
  // 광인의 마비, 배우의 감속, 상인의 응원은 매 틱 다시 계산
  for (const t of [0, 1]) { S.gas[t] = Math.max(0, S.gas[t] - dt); S.frz[t] = Math.max(0, S.frz[t] - dt); }
  for (const u of [...S.units]) { if (S.gas[u.team] > 0 && !u.board) { u.hp -= 9.5 * dt; if (u.hp <= 0) kill(u, V(rnd(-1, 1), 0, .3)); } if (u.k === 'hiker' && S.t - u.lh > 2.5) u.hp = Math.min(u.mh, u.hp + 9 * dt); if (u.k === 'yogurt' && !u.par && !rigid(u)) for (const v of S.units) if (v.team === u.team && v !== u && Math.abs(v.p.x - u.p.x) < 3.4 && v.st !== 'ko') v.hp = Math.min(v.mh, v.hp + 3 * dt); }
  const U = S.units; for (const u of U) u.par = S.frz[u.team] > 0 && !u.board ? -1 : 0;
  for (const p of U) if (p.k === 'preacher' || p.k === 'dodo') p.tg = rigid(p) || p.st === 'hurt' ? [] : p.tg.filter(id => { const v = byId(id); return v && v.st !== 'ko' && v.team !== p.team && Math.abs(v.p.x - p.p.x) < 5; });
  for (const p of U) if (p.k === 'dodo' && p.tg.length && !p.par) { const v = byId(p.tg[0]), e = p.team ? -1 : 1; v.p.x += clamp(p.p.x + e * .75 - v.p.x, -3 * dt, 3 * dt); v.p.z += clamp(p.p.z - v.p.z, -2 * dt, 2 * dt); }
  for (const p of U) if ((p.k === 'preacher' || p.k === 'dodo') && !p.par) for (const id of p.tg) { const v = byId(id); v.par = p.id; if (v.k === 'preacher' || v.k === 'dodo') v.tg = []; }
  for (const u of U) { let s = 1, b = 1; for (const v of U) if (!v.par && !rigid(v)) { const d = Math.abs(v.p.x - u.p.x); if (v.k === 'musical' && v.team !== u.team && d < 3.1 * (v.wide || 1)) s = .5; if (v.k === 'sw' && v.team === u.team && v !== u && d < 3.3 * (v.wide || 1)) b = 1.35; } u.slow = s < 1; u.boost = b > 1; u.f = s * b; }
  bodies(dt); tidy(dt);
  for (const t of [0, 1]) { const c = targetCar(t); if (c < 0 || S.over) continue; if (crowd(c, t) >= need(c) + PUSH() * grip(c, 1 - t) && !(S.own[c] === 1 - t && S.lock[c] > 0)) { if ((S.hold[t] += dt) > (S.own[c] < 0 ? .7 : HOLD)) capture(t, c); } else S.hold[t] = 0; } // 적 칸은 4초를 버텨야 넘어온다
}
