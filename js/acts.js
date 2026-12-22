/* วันมหาวิปโยค : ภัยประจำองก์ (22 ธ.ค. 2026 ตามที่ Non สั่งให้แบ่งการเล่นเป็นสามองก์ และให้ความยากไล่ตามทรัพยากรที่ผลิตได้)
   ทุกรอบดูแลมีโอกาสเจอภัยของยุค ยิ่งสะสมของไว้มาก คนเยอะ มีบ้าน และมีชื่อเสียง ยิ่งถูกเห็น
   องก์ 1 การล่มสลาย มอนสเตอร์ ผู้แสยะยิ้ม และโจร (เพิ่ม 23 ธ.ค. พร้อมระบบความปลอดภัย โอกาสต่ำกว่าองก์อื่น)
   องก์ 2 สงครามแห่งความอดอยาก ทัพขุนศึก ผู้แสยะยิ้ม และคนอดอยากที่ปล้นทุกอย่างที่ขยับได้
   องก์ 3 การไล่ล่ามนุษย์ เผ่าอื่นตามล่ามนุษย์ที่ถูกตราหน้าว่าพาการล่มสลายมาสู่โลก หนักขึ้นหลังคืนที่ทั้งทวีประเบิด (เดือนที่ 624)
   ของที่เสียคิดเป็นส่วนของที่มี บาดแผลจากภัยเหล่านี้ทำให้เหลือเลือดอย่างน้อยหนึ่ง (ตามที่ Non สั่ง) ความตายมาจากความหิว ความหนาว และไข้ที่ตามมา */
(function (G) {
  'use strict';
  const A = G.acts = {};
  const H = () => G._h;
  const human = s => G.isKin(s, 'rimmen');

  /* ความปลอดภัยของค่ายหรือชุมชน (23 ธ.ค. ตามที่ Non สั่ง) 0 ถึง 95 มาจากสองทาง
     ซ่อนตัว: ทักษะซ่อนตัว พูดเบา ไฟหลุม ที่ที่มีที่หลบ กลุ่มเล็ก ของในคลังไม่มากจนส่งกลิ่น ไม่มีบ้านที่ใครก็รู้ที่ตั้ง และไม่มีใครตามล่า
     ป้องกัน: รั้ว หอเฝ้า เวรยาม คนถืออาวุธ คนในกลุ่มที่ยืนสู้ด้วยกัน ระดับของชุมชน ธรรมเนียมที่ระวังภัย และความปลอดภัยของนิคม
     ทางที่ดีกว่าใช้เต็ม อีกทางช่วยเสริมหนึ่งในสาม · ใช้ทั้งโอกาสถูกบุก และในคุณภาพชีวิตด้านปลอดภัย */
  G.safety = function (s) {
    const { has, bld, ad, cu } = H(), comps = G.compsAlive(s), pop = G.pop(s), T = Math.max(0, G.homeTier(s));
    const fl = s.flags || {}, warded = G.magic && G.magic.dailyOn(s, 'ward');
    const skilled = id => comps.filter(c => (c.sk || []).includes(id)).length;
    let hide = 25 + (has(s, 'hide') ? 25 : 0) + 6 * Math.min(2, skilled('hide')) + (ad(s, 'hush') ? 10 : 0) + (ad(s, 'smallhearth') ? 8 : 0)
      + (s.place === 'blackforest' ? 12 : s.place === 'capital' || s.place === 'port' ? 6 : s.place === 'plain' ? -6 : 0) - (s.caravan ? 5 : 0)
      - Math.round(7 * Math.sqrt(Math.max(0, pop - 2))) - Math.min(15, Math.round(((s.res.food || 0) + (s.res.fuel || 0) + (s.res.candle || 0)) / 5))
      - (s.home ? 8 + 4 * T : 0) - 4 * Math.max(0, s.noto || 0)
      - (fl.marked ? 15 : 0) - (fl.huntedbykin ? 20 : 0) - (fl.traderenemy ? 10 : 0) - (cu(s, 'smiler', 'exile') ? 10 : 0);
    let def = 10 + (bld(s, 'wall') ? 25 : 0) + (bld(s, 'watch') ? 15 : 0) + (ad(s, 'watchsleep') ? 10 : 0) + (has(s, 'fight') ? 10 : 0) + 5 * Math.min(2, skilled('fight'))
      + Math.min(25, Math.round(4 * Math.sqrt(Math.max(0, pop - 1)))) + 4 * T + (s.pet && s.pet.alive ? 6 : 0)
      + (s.group.trust >= 3 ? 6 : s.group.trust <= -2 ? -10 : 0) + (cu(s, 'stranger', 'closed') ? 10 : 0) + (cu(s, 'law', 'exile') ? 5 : 0)
      + (cu(s, 'mark', 'fang') ? 8 : 0) + (cu(s, 'mark', 'hands') ? 4 : 0) + (cu(s, 'oath', 'nosmile') ? 6 : 0) + (warded ? 15 : 0)
      - (fl.marked ? 10 : 0) - (fl.huntedbykin ? 10 : 0);
    if (s.col) def = Math.max(def, s.col.safe);
    hide = Math.max(0, Math.min(90, hide)); def = Math.max(0, Math.min(95, def));
    const v = Math.max(0, Math.min(95, Math.round(Math.max(hide, def) + Math.min(hide, def) / 3)));
    return { v, hide, def };
  };
  // ความปลอดภัยต่ำ ถูกบุกบ่อย: ปลอดภัย 0 บ่อยกว่าค่ากลาง 1.6 เท่า ปลอดภัย 95 เหลือราวหนึ่งในหก
  const risk = v => 1.6 - 1.45 * v / 100;
  A.base = function (s) {
    if (s.place === 'sea') return 0;
    const a = G.act3(s.t);
    return a === 1 ? .06 : a === 2 ? .16 : human(s) ? (s.t >= 624 ? .34 : .26) : .09;
  };
  A.rate = function (s) { const b = A.base(s); return b ? b * risk(G.safety(s).v) : 0; };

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

  // ผลเมื่อแนวป้องกันไล่ผู้บุกกลับไปได้ (ใส่ให้ภัยเดิมของแต่ละองก์)
  ACT2[0].rep = (s, res) => { take(s, 'fuel', .05, res); res.notes.push('คนของขุนศึกมาถึงหน้าที่พัก เห็นรั้วกับคนถืออาวุธยืนรออยู่ จึงขอฟืนแค่มัดเดียวแล้วเดินผ่านไป'); };
  ACT2[1].rep = (s, res) => res.notes.push('ผู้แสยะยิ้มสองคนเดินมาถึงแนวรั้วกลางดึก เวรยามเห็นก่อน ทุกคนตื่นทัน และไล่พวกมันออกไปได้โดยไม่มีใครถูกแตะตัว');
  ACT2[2].rep = (s, res) => res.notes.push('คนอดอยากกลุ่มหนึ่งพยายามงัดที่เก็บของตอนกลางคืน เวรยามจับได้ก่อนจะงัดสำเร็จ พวกเขาวิ่งหนีไปมือเปล่า');
  ACT3H[0].hunt = ACT3H[1].hunt = 1;
  ACT3H[0].rep = ACT3H[1].rep = (s, res) => { s.noto = (s.noto || 0) + 1; res.notes.push('คนล่ามนุษย์กลุ่มหนึ่งลองบุกเข้ามาตอนรุ่งสาง แต่เจอแนวป้องกันที่แน่นหนา พวกเขาถอยกลับไปพร้อมคนเจ็บ และคงจำที่นี่ไว้'); };

  /* ภัยใหม่ (23 ธ.ค.): มอนสเตอร์ โจร และฝูงปล้นของเผ่าอื่น
     มอนสเตอร์ตามที่อยู่ในไฟล์สัตว์ พืชพรรณ และจุลชีวินแห่งคีรันนา: หมาป่าโลกันต์ไม่อยู่เป็นที่ และบุกค่ายเพื่อขโมยอาหาร
     หมาป่าสนธยาเป็นนักล่าบนสุดของป่าสน · ริปเปอร์ไร้ตาล่าด้วยเสียงในซากปรักหักพัง ค่ายที่พูดเบาเสมอมันจึงหาไม่เจอ */
  const beast = s => s.place === 'blackforest' ? 'twilight' : (s.place === 'capital' || s.place === 'port') && !H().ad(s, 'hush') ? 'ripper' : 'dire';
  const MON = { w: 3, go: (s, res, { ri }) => {
    const b = beast(s);
    if (b === 'ripper') {
      const lost = people(s, s.col ? 1 : ri(s, 2), res); fx(s, 'san-1', res); if (!lost) wound(s, 2, 'beastraid', res);
      if (s.col) fx(s, 'csafe-3 corder-2', res);
      res.notes.push('ริปเปอร์ตัวหนึ่งตามเสียงคุยกันของคนในที่พักมาตั้งแต่หัวค่ำ มันไม่มีตา แต่ได้ยินทุกฝีเท้า ' + (lost ? 'มันลากคนในกลุ่มของคุณไป ' + lost + ' คนก่อนที่ใครจะตั้งตัวทัน' : 'คุณได้แผลจากเขี้ยวของมัน และรอดมาได้เพราะทุกคนพากันเงียบจนมันหาเป้าไม่เจอ'));
      return;
    }
    if (s.col) { takeCol(s, 'grain', .12 + ri(s, 3) * .03, res); fx(s, 'csafe-3', res); }
    const f = take(s, 'food', .25 + ri(s, 3) * .05, res), lost = b === 'twilight' ? people(s, ri(s, 2), res) : 0;
    if (ri(s, 2) === 0) wound(s, 2, 'wolves', res);
    res.notes.push((b === 'twilight' ? 'ฝูงหมาป่าสนธยาขนดำเดินวนรอบที่พักตั้งแต่พลบค่ำ แล้วเข้ามาพร้อมกันจากหลายทาง ' : 'ฝูงหมาป่าโลกันต์สี่ห้าตัวบุกเข้ามาถึงที่เก็บของตอนดึก จ่าฝูงกระโจนเข้ามาก่อน ')
      + (f ? 'พวกมันลากเสบียงออกไปได้ส่วนหนึ่ง' : 'แต่ที่เก็บของว่างจนพวกมันได้แค่ข่วนประตู') + (lost ? ' และคาบคนในกลุ่มของคุณไป ' + lost + ' คน' : '') + ' คนที่เหลือรอดมาจนถึงเช้า');
  }, rep: (s, res, { ri }) => {
    const b = beast(s);
    if (b === 'ripper') { res.notes.push('ริปเปอร์ย่องเข้ามาใกล้ที่พัก แต่เวรยามได้ยินก่อน ทุกคนเคาะหม้อพร้อมกันหลายทาง มันสับสนแล้วถอยกลับเข้าไปในซาก'); return; }
    const meat = 1 + ri(s, 2); s.res.food += meat; G._eng.chip(res, 'food', meat);
    res.notes.push('ฝูง' + (b === 'twilight' ? 'หมาป่าสนธยา' : 'หมาป่าโลกันต์') + 'ลองเข้ามาใกล้ที่พัก แต่เจอรั้วกับคนถือไฟและอาวุธ พวกคุณล้มได้หนึ่งตัว ฝูงที่เหลือหนีไป เนื้อของมันพอกินได้อีกหลายมื้อ');
  } };
  const BAND = { w: 2, go: (s, res, { ri }) => {
    if (s.col) { takeCol(s, 'grain', .12, res); takeCol(s, 'heat', .1, res); fx(s, 'csafe-3 corder-2', res); }
    const f = take(s, 'food', .2 + ri(s, 3) * .05, res); take(s, 'fuel', .15, res); take(s, 'salv', .3, res);
    if (ri(s, 3) === 0) wound(s, 2, 'bandit', res);
    res.notes.push('โจรกลุ่มหนึ่งที่สะกดรอยคุณมาหลายวันบุกเข้ามาตอนรุ่งสาง ' + (f ? 'พวกมันขนเสบียง ฟืน และของแลกไปเท่าที่แบกไหว' : 'แต่เจอของน้อยกว่าที่หวัง จึงรื้อทุกอย่างกระจายก่อนจากไป') + ' ทุกคนรอดมาได้');
  }, rep: (s, res) => res.notes.push('โจรกลุ่มหนึ่งมาด้อมดูที่พักของคุณ เห็นรั้วกับคนยืนเวรยามถืออาวุธ แล้วถอยกลับไปหาเหยื่อที่ง่ายกว่า') };
  const TRIBE = { w: 2, go: (s, res, { ri }) => {
    if (s.col) { takeCol(s, 'grain', .15, res); fx(s, 'csafe-4 corder-3', res); }
    const f = take(s, 'food', .25, res); take(s, 'fuel', .2, res); const lost = people(s, ri(s, 2), res);
    if (ri(s, 2) === 0) wound(s, 2, 'bandit', res);
    res.notes.push('ฝูงปล้นของเผ่าอื่นที่อดอยากพอกันบุกเข้ามาแย่งของ ' + (f ? 'พวกเขาขนเสบียงกับฟืนไปได้ส่วนหนึ่ง' : 'แต่ได้ของไปน้อยมาก') + (lost ? ' และมีคนในกลุ่มของคุณ ' + lost + ' คนที่ไม่ได้กลับมาหลังไล่ตามออกไป' : '') + ' คุณรอดมาได้');
  }, rep: (s, res) => res.notes.push('ฝูงปล้นของเผ่าอื่นมาถึงแนวรั้ว เห็นว่าที่นี่มีคนพร้อมสู้ จึงตะโกนด่าอยู่พักหนึ่งแล้วถอยกลับไป') };

  // ใครมาบุกในแต่ละองก์ · องก์ 3 คนที่มาบุกเป็นเผ่าอื่นแทนผู้แสยะยิ้ม (ตามที่ Non สั่ง)
  const LISTS = {
    1: [MON, ACT2[1], BAND],
    2: [ACT2[0], ACT2[1], ACT2[2], Object.assign({}, MON, { w: 2 }), Object.assign({}, BAND, { w: 1 })],
    3: ACT3H.concat([Object.assign({}, MON, { w: 2 }), Object.assign({}, BAND, { w: 1 })]),
    o: ACT3O.concat([TRIBE, Object.assign({}, MON, { w: 2 })])
  };

  // องก์ 3: มนุษย์ที่ออกหาของต้องหลบคนล่า นิคมที่มีเวรยามคุ้มกันแน่นหนาช่วยได้
  A.huntForage = function (s) {
    if (s.place === 'sea' || G.act3(s.t) < 3 || !human(s)) return false;
    const sf = G.safety(s); if (sf.v >= 60) return false; // ค่ายที่ปลอดภัยพอ ออกไปหาของได้โดยไม่ต้องรีบกลับ
    return H().R(s) < (s.t >= 624 ? .6 : .45) * (1 - sf.hide / 150);
  };

  A.season = function (s, res) {
    if (s.pendingEnd) return;
    const p = A.rate(s); if (!p) return;
    const h = H(); if (h.R(s) >= p) return;
    const a = G.act3(s.t), list = a === 3 ? (human(s) ? LISTS[3] : LISTS.o) : LISTS[a];
    const v = h.wpick(s, list, x => x.w);
    s.yh = s.yh || {}; s.yh.actRaid = 1;
    // แนวป้องกันมีโอกาสไล่ผู้บุกกลับไป ยิ่งป้องกันแน่น ยิ่งไล่ได้บ่อย · ค่ายที่ซ่อนตัวเก่งถูกพบน้อย แต่ถ้าถูกพบก็ต้องรับเต็ม
    // คนล่ามนุษย์ในองก์ 3 มากันเป็นขบวนที่เตรียมตัวมา ไล่กลับยากกว่าภัยอื่น
    if (v.rep && h.R(s) < Math.min(.75, G.safety(s).def / (v.hunt ? 170 : 130))) { s.yh.raidRep = 1; v.rep(s, res, h); return; }
    v.go(s, res, h);
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
