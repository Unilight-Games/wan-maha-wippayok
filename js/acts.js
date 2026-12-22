/* วันมหาวิปโยค : ภัยประจำองก์ (22 ธ.ค. 2026 ตามที่ Non สั่งให้แบ่งการเล่นเป็นสามองก์ และให้ความยากไล่ตามทรัพยากรที่ผลิตได้)
   ทุกรอบดูแลมีโอกาสเจอภัยของยุค ยิ่งสะสมของไว้มาก คนเยอะ มีบ้าน และมีชื่อเสียง ยิ่งถูกเห็น
   องก์ 1 การล่มสลาย ไม่มีภัยประจำ เพราะความหนาวกับความมืดหนักพออยู่แล้ว
   องก์ 2 สงครามแห่งความอดอยาก ทัพขุนศึก ผู้แสยะยิ้ม และคนอดอยากที่ปล้นทุกอย่างที่ขยับได้
   องก์ 3 การไล่ล่ามนุษย์ เผ่าอื่นตามล่ามนุษย์ที่ถูกตราหน้าว่าพาการล่มสลายมาสู่โลก หนักขึ้นหลังคืนที่ทั้งทวีประเบิด (เดือนที่ 624)
   ของที่เสียคิดเป็นส่วนของที่มี บาดแผลจากภัยเหล่านี้ทำให้เหลือเลือดอย่างน้อยหนึ่ง (ตามที่ Non สั่ง) ความตายมาจากความหิว ความหนาว และไข้ที่ตามมา */
(function (G) {
  'use strict';
  const A = G.acts = {};
  const H = () => G._h;
  const human = s => G.isKin(s, 'rimmen');

  // โอกาสต่อรอบดูแล
  A.rate = function (s) {
    if (s.place === 'sea') return 0;
    const a = G.act3(s.t); if (a === 1) return 0;
    const { has, bld } = H();
    const pop = s.col ? G.pop(s) : 1 + s.group.size + G.compsAlive(s).length;
    const stock = s.col ? s.col.grain + s.col.heat : s.res.food + s.res.fuel;
    const vis = .6 + Math.min(1.2, stock / (s.col ? 60 : 25)) + (s.home ? .3 : 0) + Math.min(.8, pop / 25) + Math.max(0, s.noto || 0) * .08;
    const base = a === 2 ? .1 : human(s) ? (s.t >= 624 ? .22 : .15) : .06;
    const guard = (has(s, 'hide') && !s.col ? .2 : 0) + (bld(s, 'wall') ? .25 : 0) + (bld(s, 'watch') ? .15 : 0) + (s.col ? s.col.safe / 200 : 0) + (s.caravan ? .1 : 0);
    return base * vis * (1 - Math.min(.7, guard));
  };

  function take(s, k, f, res) {
    const b = s.res[k]; if (b <= 0) return 0;
    const d = Math.min(b, Math.max(1, Math.round(b * f)));
    s.res[k] = b - d; G._eng.chip(res, k, -d); return d;
  }
  function takeCol(s, k, f, res) {
    const c = s.col, b = c[k]; if (b <= 0) return 0;
    const d = Math.min(b, Math.max(1, Math.round(b * f)));
    c[k] = b - d; G._eng.chip(res, 'c' + k, -d); return d;
  }
  function people(s, n, res) {
    const b = s.group.size, d = Math.min(b, n); if (!d) return 0;
    s.group.size = b - d; G._eng.chip(res, 'size', -d); return d;
  }
  // บาดแผลจากภัยของยุค ใช้เพดานเลือดหนึ่งแบบเดียวกับผลของทางเลือก
  function wound(s, n, cause, res) { s._ev = 1; s._evRes = res; s._evFloor = 0; H().applyFx(s, 'hp-' + n + ':' + cause, res); s._ev = 0; s._evRes = null; }
  const fx = (s, str, res) => H().applyFx(s, str, res);

  const ACT2 = [
    { w: 3, go: (s, res, { ri }) => {
      if (s.col) { takeCol(s, 'grain', .2 + ri(s, 3) * .05, res); fx(s, 'csafe-4', res); }
      const f = take(s, 'food', .2 + ri(s, 3) * .05, res); take(s, 'fuel', .1, res);
      res.notes.push('คนของขุนศึกผ่านมาเก็บเสบียง ' + (s.col ? 'ยุ้งของนิคมพร่องลงไปหลายกระสอบ' : f ? 'และขนของในที่เก็บของคุณไปเท่าที่แบกไหว' : 'แต่ไม่เจออะไรที่คุ้มจะขน') + ' ไม่มีใครกล้าขวาง');
    } },
    { w: 2, go: (s, res, { ri }) => {
      const lost = s.col ? people(s, 1 + ri(s, 3), res) : people(s, ri(s, 2), res);
      fx(s, 'san-1', res); if (!s.col && ri(s, 2) === 0) wound(s, 2, 'smiler', res);
      if (s.col) fx(s, 'chealth-3 corder-3', res);
      res.notes.push('ผู้แสยะยิ้มเข้ามาในคืนหนึ่งระหว่างเปลี่ยนเวรยาม ' + (lost ? 'มีคน ' + lost + ' คนที่ไม่ได้ตื่นมาเห็นเช้า' : 'ทุกคนรอดมาได้ แต่ไม่มีใครหลับได้อีกหลายคืน'));
    } },
    { w: 2, go: (s, res, { ri }) => {
      if (s.col) { takeCol(s, 'grain', .15, res); fx(s, 'corder-3', res); }
      const f = take(s, 'food', .25 + ri(s, 4) * .05, res); take(s, 'candle', .3, res);
      res.notes.push('คนอดอยากกลุ่มหนึ่งงัดที่เก็บของตอนกลางคืน ' + (f ? 'พอเช้าคุณก็เห็นว่าของที่สะสมไว้หายไปเป็นส่วนใหญ่' : 'แต่ได้ของไปไม่มาก เพราะไม่มีอะไรเหลือให้เอา'));
    } }
  ];

  const ACT3H = [
    { w: 3, go: (s, res, { ri }) => {
      if (s.col) { takeCol(s, 'grain', .25 + ri(s, 3) * .05, res); takeCol(s, 'heat', .2, res); fx(s, 'csafe-6 corder-4', res); }
      take(s, 'food', .4 + ri(s, 4) * .05, res); take(s, 'fuel', .35, res);
      res.notes.push('คนเผ่าอื่นกลุ่มหนึ่งลอบเข้ามาเผา' + (s.col ? 'ยุ้งกับกองฟืนของนิคม' : 'ที่เก็บของของคุณ') + ' พวกเขาไม่เอาอะไรไป พวกเขาแค่ไม่อยากให้มนุษย์มีพอกินผ่านหน้าหนาว');
    } },
    { w: 2, go: (s, res, { ri }) => {
      const lost = people(s, s.col ? 2 + ri(s, 4) : 1 + ri(s, 2), res);
      if (s.col) fx(s, 'csafe-8 corder-4', res);
      wound(s, 3, 'hunted', res); take(s, 'food', .15, res);
      res.notes.push('คนล่ามนุษย์บุกเข้ามาตอนรุ่งสาง ' + (lost ? 'มีคนในกลุ่มของคุณ ' + lost + ' คนที่ถูกลากตัวไปหรือล้มลงตรงนั้น' : 'ทุกคนหนีทัน') + ' ส่วนคุณสู้จนพวกมันถอยไป และได้แผลกลับมาเป็นราคา');
    } },
    { w: 2, go: (s, res, { ri }) => {
      take(s, 'food', .2, res); fx(s, 'san-1', res);
      if (s.col) { takeCol(s, 'grain', .15, res); fx(s, 'corder-5', res); }
      res.notes.push('ค่ายของคนล่ามนุษย์มาตั้งอยู่ห่างออกไปครึ่งวันเดิน ตลอดฤดูนั้นไม่มีใครกล้าออกไปหาของไกลจาก' + (s.home ? s.home.name : 'ที่ซ่อน') + ' และทุกคนกินน้อยลงเพื่อให้ของที่มีอยู่พอจนพวกมันย้ายไป');
    } }
  ];

  const ACT3O = [
    { w: 3, go: ACT2[2].go },
    { w: 1, go: (s, res) => {
      fx(s, 'san-1 trust-1', res);
      res.notes.push('คนเผ่าเดียวกับคุณมาค้นที่พักของคุณเพื่อหามนุษย์ที่อาจซ่อนอยู่ พวกเขาไม่เจอใคร แต่ทิ้งคำถามไว้ให้ทุกคนในกลุ่มของคุณมองหน้ากันไปอีกนาน');
    } }
  ];

  // องก์ 3: มนุษย์ที่ออกหาของต้องหลบคนล่า นิคมที่มีเวรยามคุ้มกันแน่นหนาช่วยได้
  A.huntForage = function (s) {
    if (s.place === 'sea' || G.act3(s.t) < 3 || !human(s)) return false;
    if (s.col && s.col.safe >= 60) return false;
    return H().R(s) < (s.t >= 624 ? .6 : .45) * (H().has(s, 'hide') ? .75 : 1);
  };

  A.season = function (s, res) {
    if (s.pendingEnd) return;
    const p = A.rate(s); if (!p) return;
    const h = H(); if (h.R(s) >= p) return;
    const a = G.act3(s.t), list = a === 2 ? ACT2 : human(s) ? ACT3H : ACT3O;
    const v = h.wpick(s, list, x => x.w);
    s.yh = s.yh || {}; s.yh.actRaid = 1;
    v.go(s, res, h);
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
