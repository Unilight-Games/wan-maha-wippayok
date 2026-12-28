/* วันมหาวิปโยค : ไพ่ทาโรต์ของการปรับตัว (28 ธ.ค. 2026 ข้อ 7 ของรายการ 27 ธ.ค.)
   Non: เวลาได้การปรับตัว ให้เป็นเหมือนสับไพ่ทาโรต์จากกองแล้วเปิดออกมาให้เลือก 1 ใน 3 ใบ แนวโน้มขึ้นกับทางเลือกที่เคยเลือก
   วิธีแบ่ง (ผมเลือกเอง Non แก้ได้): การปรับตัวทั้ง 45 อย่างแบ่งเป็นไพ่สี่ชุดตามวิถีชีวิตที่สอนมัน
   · ไม้เท้า ไฟและความหนาว · ถ้วย ผู้คน · ดาบ การล่าและการเดินทาง · เหรียญ การเก็บและการประหยัด
   ทุกทางเลือกที่ผู้เล่นกดนับแต้มให้ชุดไพ่ตามป้ายของทางนั้นและค่าที่ทอย ความลำบากที่รอดมาในปีนั้นนับแต้มให้ชุดที่ตรงกัน
   ไพ่แต่ละใบหนักเท่ากับ 1 + 3 เท่าของส่วนแบ่งแต้มของชุดมัน (ใบที่ตรงกับความลำบากของปีนั้นหนักขึ้นอีกสี่เท่าเหมือนเดิม)
   ชีวิตที่เอาแต่ล่าจึงเปิดเจอไพ่ดาบบ่อย แต่ยังมีโอกาสเจอชุดอื่นเสมอ */
(function (G) {
  'use strict';
  const TA = G.tarot = {};
  const H = () => G._h;
  TA.SUITS = {
    wand: { n: 'ไม้เท้า', d: 'ไฟและความหนาว', why: 'ชีวิตที่ผ่านมาเคี่ยวกรำให้คุณยืนหยัดสู้ความหนาวเหน็บ' },
    cup: { n: 'ถ้วย', d: 'ผู้คน', why: 'ชีวิตที่ผ่านมาผูกชะตาของคุณไว้กับผู้คนรอบข้าง' },
    sword: { n: 'ดาบ', d: 'การล่าและการเดินทาง', why: 'ชีวิตที่ผ่านมาผลักไสให้คุณออกล่าและรอนแรมไม่หยุดนิ่ง' },
    coin: { n: 'เหรียญ', d: 'การเก็บและการประหยัด', why: 'ชีวิตที่ผ่านมาสอนให้คุณกอบโกยและหวงแหนทุกสิ่งที่พอหาได้' }
  };
  TA.OF = {
    snowcave: 'wand', tallow: 'wand', resin: 'wand', peat: 'wand', coal: 'wand', freeze: 'wand', smoke: 'wand', layering: 'wand', coldbody: 'wand', hotstone: 'wand', lampoil: 'wand', pilesleep: 'wand', smallhearth: 'wand',
    sharefire: 'cup', hush: 'cup', graceword: 'cup', storyfire: 'cup', watchsleep: 'cup', tradetongue: 'cup', kidwork: 'cup', cairn: 'cup', sharepot: 'cup',
    snowread: 'sword', icefish: 'sword', snowshoe: 'sword', track: 'sword', snare: 'sword', nightsight: 'sword', windread: 'sword', herd: 'sword', sledge: 'sword', pathsense: 'sword', sealhunt: 'sword',
    lichen: 'coin', barkbread: 'coin', stonetest: 'coin', hungerbody: 'coin', mushroom: 'coin', ruinwood: 'coin', sunlore: 'coin', seedsave: 'coin', onemeal: 'coin', nowaste: 'coin', knotcount: 'coin', ration: 'coin'
  };
  TA.suitOf = id => TA.OF[id] || ((G.ADAPT[id] || {}).kind === 'way' ? 'cup' : 'coin');
  const TAG_SUIT = { fire: 'wand', cold: 'wand', house: 'wand', people: 'cup', street: 'cup', music: 'cup', learned: 'cup', medic: 'cup', mana: 'cup', hunt: 'sword', wild: 'sword', fight: 'sword', sea: 'sword', hide: 'sword', dark: 'sword', tunnel: 'coin', farm: 'coin', salv: 'coin', forage: 'coin' };
  const STAT_SUIT = { VIT: 'wand', INF: 'cup', STR: 'sword', AGI: 'sword', PER: 'coin', INT: 'coin' };
  TA.score = s => { s.suit = s.suit || { wand: 0, cup: 0, sword: 0, coin: 0 }; return s.suit; };
  TA.mark = (s, k, n) => { if (!k) return; const S = TA.score(s); S[k] = (S[k] || 0) + (n || 1); };

  // ทุกทางเลือกที่กดนับแต้มให้ชุดไพ่
  const ch0 = G.choose;
  G.choose = function (s, i, m) {
    const e = s.cur && G.event(s.cur, s), c = e && e.ch && e.ch[i];
    const res = ch0(s, i, m);
    if (res && c && e.L !== 'Y') { TA.mark(s, TAG_SUIT[c.tag], 2); TA.mark(s, STAT_SUIT[c.s], 1); }
    return res;
  };

  // แจกไพ่สามใบ (เรียกจาก learnAdapt ใน engine.js) · ไพ่ที่ยังไม่เลือกค้างไว้ หากถึงรอบหน้ายังไม่เลือก เกมเลือกใบแรกให้
  TA.deal = function (s, cand, yh, elders, res) {
    if (s.tarot) TA.pick(s, 0, res);
    if (yh.cold) TA.mark(s, 'wand', 3); if (yh.starve) TA.mark(s, 'coin', 3); if (yh.dark) TA.mark(s, 'sword', 2);
    const S = TA.score(s), tot = Object.values(S).reduce((a, b) => a + b, 0) || 1;
    const pool = cand.slice(), out = [];
    while (pool.length && out.length < 3) {
      const id = H().wpick(s, pool, id => (1 + 3 * (S[TA.suitOf(id)] || 0) / tot) * (G.ADAPT[id].hard && yh[G.ADAPT[id].hard] ? 4 : 1));
      out.push(id); pool.splice(pool.indexOf(id), 1);
    }
    const teacher = elders.length && H().ri(s, 3) === 0 ? G.callName(H().pick(s, elders)) : '';
    s.tarot = { ids: out, teacher, t: s.t };
    if (res) res.tarot = true;
  };
  TA.view = s => s.tarot ? s.tarot.ids.map(id => { const A = G.ADAPT[id], k = TA.suitOf(id); return { id, n: A.n, kind: A.kind, suit: k, suitN: TA.SUITS[k].n, suitD: TA.SUITS[k].d, fx: G.afx(s, id) }; }) : null;
  TA.top = s => { const S = TA.score(s); return Object.keys(S).sort((a, b) => S[b] - S[a])[0] || 'coin'; };
  TA.pick = function (s, i, res) {
    if (!s.tarot) return null;
    const id = s.tarot.ids[i] != null ? s.tarot.ids[i] : s.tarot.ids[0], teacher = s.tarot.teacher;
    s.tarot = null;
    const r = res || { notes: [], adapt: [] };
    G.giveAdapt(s, id, r, teacher);
    return r.adapt && r.adapt.length ? r.adapt[r.adapt.length - 1] : null;
  };
  G.pickTarot = (s, i) => TA.pick(s, i);
})(typeof window !== 'undefined' ? window.G : globalThis.G);
