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
    let hide = 25 + (pop <= 2 ? 12 : 0) + (has(s, 'hide') ? 25 : 0) + 6 * Math.min(2, skilled('hide')) + (ad(s, 'hush') ? 10 : 0) + (ad(s, 'smallhearth') ? 8 : 0)
      + (G.pk(s) === 'blackforest' ? 12 : G.town(s) ? 6 : G.pk(s) === 'plain' ? -6 : 0) - (s.caravan ? 5 : 0)
      - Math.round(7 * Math.sqrt(Math.max(0, pop - 2))) - Math.min(15, Math.round(((s.res.food || 0) + (s.res.fuel || 0) + (s.res.candle || 0)) / 5))
      - (s.home ? 8 + 4 * T : 0) - 4 * Math.max(0, s.noto || 0)
      - (fl.marked ? 15 : 0) - (fl.huntedbykin ? 20 : 0) - (fl.traderenemy ? 10 : 0) - (cu(s, 'smiler', 'exile') ? 10 : 0);
    // คนถืออาวุธ (24 ธ.ค.): ตัวละครที่ใช้อาวุธเป็นและอายุถึงเกณฑ์ +20 เจนศึกอีก +10 · คนข้างกายที่ใช้อาวุธเป็นและอายุถึงเกณฑ์คนละ +6 สูงสุดสามคน
    const armed = comps.filter(c => (c.sk || []).includes('fight') && (G.compAdult(s, c))).length;
    let def = 10 + (bld(s, 'wall') ? 25 : 0) + (bld(s, 'watch') ? 15 : 0) + (ad(s, 'watchsleep') ? 10 : 0) + (G.fighter(s) ? 20 : 0) + (G.veteran(s) ? 10 : 0) + 6 * Math.min(3, armed)
      + Math.min(25, Math.round(4 * Math.sqrt(Math.max(0, pop - 1)))) + 4 * T + (s.pet && s.pet.alive ? 6 : 0) + (G.WANDER ? G.WANDER.safeBonus(s) : 0) + (s.flags && s.flags.weapon ? 6 : 0)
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
    if (G.pk(s) === 'sea') return 0;
    const a = G.act3(s.t);
    return a === 1 ? .07 : a === 2 ? .21 : human(s) ? (s.t >= 624 ? .48 : .21) : .18;
  };
  // นิคมใหญ่เป็นเป้าที่เห็นชัด (23 ธ.ค. หลังตรวจพบว่านิคมแทบไม่ถูกบุก): ความปลอดภัยที่ใช้คิดโอกาสถูกบุกสูงสุด 80 และโอกาสเพิ่มตามจำนวนคนเกินสิบหก
  // สิ่งปลูกสร้างของนิคม (23 ธ.ค. ตามที่ Non สั่ง ยิ่งสร้าง ยิ่งเป็นเป้า): ทุกหลังทำให้ถูกเห็นจากที่ไกลขึ้น (G.colony.vis) คนเกินสิบหกคิดหนึ่งในสามสิบสองต่อคน
  A.draw = s => s.col ? 1 + Math.max(0, G.pop(s) - 16) / 32 + (G.colony.vis ? G.colony.vis(s) : 0) : 1;
  A.rate = function (s) {
    const b = A.base(s) * ((G.HARD && G.HARD.raid[G.act3(s.t) - 1]) || 1); if (!b) return 0; // ตัวคูณความยาก (23 ธ.ค.)
    const v = G.safety(s).v;
    return s.col ? Math.min(.9, b * risk(Math.min(80, v)) * A.draw(s)) : b * risk(v);
  };

  /* ยืนขวาง (24 ธ.ค. Non สั่งให้ทักษะการต่อสู้มีผลมากกว่านี้): ภัยที่ฝ่าแนวป้องกันเข้ามาได้ ถ้าตัวละครอายุ 16 ปีขึ้นไปและใช้อาวุธเป็น
     คุณจับอาวุธยืนขวาง ทอยแบบเดียวกับทางเลือกที่ใช้กำลังและได้เปรียบเพราะทักษะ (บาดเจ็บหักล้างได้เปรียบ) เจนศึก +1 ขบวนคนล่ามนุษย์กับภัยใหญ่ของนิคม -1
     สำเร็จ: ของที่เสียเหลือครึ่ง ไม่มีใครถูกพาไป แผลเบาลงอีกหนึ่ง · สำเร็จบางส่วน: ของที่เสียเหลือสามในสี่ คนหายน้อยลงหนึ่ง · พลาด: เหมือนไม่ได้ขวาง */
  const STAND_F = { ok: .5, mix: .75 };
  function stand(s, v) {
    if (!v.foe || !G.fighter(s)) return null;
    const h = H(), ri = G.rollInfo(s, 'STR', true), d = [h.d6(s), h.d6(s)];
    if (ri.adv || ri.dis) d.push(h.d6(s));
    d.sort((a, b) => ri.dis ? a - b : b - a);
    const k = d.slice(0, 2), tot = k[0] + k[1] + ri.mod + (G.veteran(s) ? 1 : 0) - (v.hunt || v.big ? 1 : 0);
    let t = tot >= 10 ? 'ok' : tot >= 7 ? 'mix' : 'bad';
    if (k[0] === 6 && k[1] === 6) t = 'ok'; if (k[0] === 1 && k[1] === 1) t = 'bad';
    s.battles = (s.battles || 0) + 1;
    return t;
  }
  function take(s, k, f, res) {
    f *= STAND_F[s._stand] || 1;
    const b = s.res[k]; if (b <= 0) return 0;
    const d = Math.min(b, Math.max(1, Math.round(b * f)));
    s.res[k] = b - d; G._eng.chip(res, k, -d); return d;
  }
  // นิคมที่ถูกเห็นจากที่ไกล ผู้บุกมากันมากขึ้นและขนไปได้มากขึ้น (สูงสุด 1.4 เท่า)
  function takeCol(s, k, f, res) {
    f *= STAND_F[s._stand] || 1;
    const c = s.col, b = c[k]; if (b <= 0) return 0;
    f *= Math.min(1.4, .85 + .15 * A.draw(s));
    const d = Math.min(b, Math.max(1, Math.round(b * f)));
    c[k] = b - d; G._eng.chip(res, 'c' + k, -d); return d;
  }
  function people(s, n, res) {
    if (s._stand === 'ok') n = 0; else if (s._stand === 'mix') n = Math.max(0, n - 1);
    const b = s.group.size, d = Math.min(b, n); if (!d) return 0;
    s.group.size = b - d; G._eng.chip(res, 'size', -d); return d;
  }
  // บาดแผลจากภัยของยุค ใช้เพดานเลือดหนึ่งแบบเดียวกับผลของทางเลือก
  function wound(s, n, cause, res) { if (s._fought) return; if (s._stand === 'ok' && n > 1) n -= 1; s._ev = 1; s._evRes = res; s._evFloor = 0; H().applyFx(s, 'hp-' + n + ':' + cause, res); s._ev = 0; s._evRes = null; }
  const fx = (s, str, res) => H().applyFx(s, str, res);

  // ข้อความตอนถูกบุกอยู่ใน js/data_raid.js (แท็บ "ข้อความตอนถูกบุก" ใน Google Sheet) สุ่มหนึ่งแบบต่อครั้ง
  function T(s, k, o) {
    const RT = G.RAID_TXT || {}; let L = (RT[k] || []).filter(Boolean);
    // ก่อนอายุ 16 ใช้แบบที่ตัวละครไม่ได้เป็นคนสู้ (data_age.js)
    if (G.RAID_ADULT && G.RAID_ADULT[k] && s.pc.age < G.adultAge(s)) { const kid = (RT[k] || []).filter((x, i) => x && !G.RAID_ADULT[k].includes(i)); L = kid.length ? kid : (RT[k + '_young'] || []).filter(Boolean).length ? (RT[k + '_young'] || []).filter(Boolean) : L; }
    if (!L.length) return '';
    o = o || {};
    // ใช้แบบที่ยังไม่เคยขึ้นในเส้นทางนี้ก่อน ครบทุกแบบแล้วจึงวนกลับ (27 ธ.ค. อีเวนต์ไม่ซ้ำ)
    s.raidSeen = s.raidSeen || {}; const seen = s.raidSeen[k] = s.raidSeen[k] || [];
    let fresh = L.filter(x => !seen.includes(x.slice(0, 40))); if (!fresh.length) { seen.length = 0; fresh = L; }
    const pickT = H().pick(s, fresh); seen.push(pickT.slice(0, 40));
    return pickT.replace(/\{n\}/g, o.n != null ? o.n : '').replace(/\{home\}/g, s.home ? s.home.name : 'ที่ซ่อน').replace(/\{beast\}/g, o.beast || 'สัตว์ร้าย');
  }
  const note = (res, ...parts) => { const t = parts.filter(Boolean).join(' ').trim(); if (t) res.notes.push(t); };

  const ACT2 = [
    { w: 3, go: (s, res, { ri }) => {
      if (s.col) { takeCol(s, 'grain', .2 + ri(s, 3) * .05, res); fx(s, 'csafe-4', res); }
      const f = take(s, 'food', .2 + ri(s, 3) * .05, res); take(s, 'fuel', .1, res);
      note(res, T(s, s.col ? 'warlord_col' : f ? 'warlord_got' : 'warlord_none'));
    } },
    { w: 2, go: (s, res, { ri }) => {
      const lost = s.col ? people(s, 1 + ri(s, 3), res) : people(s, ri(s, 2), res);
      fx(s, 'san-1', res); if (!s.col && ri(s, 2) === 0) wound(s, 2, 'smiler', res);
      if (s.col) fx(s, 'chealth-3 corder-3', res);
      note(res, T(s, lost ? 'smiler_lost' : 'smiler_safe', { n: lost }));
    } },
    { w: 2, go: (s, res, { ri }) => {
      if (s.col) { takeCol(s, 'grain', .15, res); fx(s, 'corder-3', res); }
      const f = take(s, 'food', .25 + ri(s, 4) * .05, res); take(s, 'candle', .3, res);
      note(res, T(s, f ? 'starving_got' : 'starving_none'));
    } }
  ];

  const ACT3H = [
    { w: 3, go: (s, res, { ri }) => {
      if (s.col) { takeCol(s, 'grain', .25 + ri(s, 3) * .05, res); takeCol(s, 'heat', .2, res); fx(s, 'csafe-6 corder-4', res); }
      take(s, 'food', .4 + ri(s, 4) * .05, res); take(s, 'fuel', .35, res);
      note(res, T(s, s.col ? 'hunt_burn_col' : 'hunt_burn'));
    } },
    { w: 2, go: (s, res, { ri }) => {
      const lost = people(s, s.col ? 2 + ri(s, 4) : 1 + ri(s, 2), res);
      if (s.col) fx(s, 'csafe-8 corder-4', res);
      wound(s, 3, 'hunted', res); take(s, 'food', .15, res);
      note(res, T(s, lost ? 'hunt_dawn_lost' : 'hunt_dawn_safe', { n: lost }));
    } },
    { w: 2, go: (s, res) => {
      take(s, 'food', .2, res); fx(s, 'san-1', res);
      if (s.col) { takeCol(s, 'grain', .15, res); fx(s, 'corder-5', res); }
      note(res, T(s, 'hunt_camp'));
    } }
  ];

  const ACT3O = [
    { w: 3, foe: 'p', go: ACT2[2].go },
    { w: 1, go: (s, res) => { fx(s, 'san-1 trust-1', res); note(res, T(s, 'kinsearch')); } }
  ];

  // ผลเมื่อแนวป้องกันไล่ผู้บุกกลับไปได้ (ใส่ให้ภัยเดิมของแต่ละองก์)
  ACT2[0].rep = (s, res) => { take(s, 'fuel', .05, res); note(res, T(s, 'warlord_rep')); };
  ACT2[1].rep = (s, res) => note(res, T(s, 'smiler_rep'));
  ACT2[2].rep = (s, res) => note(res, T(s, 'starving_rep'));
  ACT3H[0].hunt = ACT3H[1].hunt = 1;
  // ชนิดของผู้บุกสำหรับการยืนขวาง: b สัตว์ร้าย p คน s ผู้แสยะยิ้ม · การตามหาของเผ่าอื่นไม่ใช่การบุกจึงไม่มี
  ACT2[0].foe = ACT2[2].foe = 'p'; ACT2[1].foe = 's'; ACT3H[0].foe = ACT3H[1].foe = ACT3H[2].foe = 'p';
  ACT3H[0].rep = ACT3H[1].rep = (s, res) => { s.noto = (s.noto || 0) + 1; note(res, T(s, 'hunt_rep')); };

  /* ภัยใหม่ (23 ธ.ค.): มอนสเตอร์ โจร และฝูงปล้นของเผ่าอื่น
     มอนสเตอร์ตามที่อยู่ในไฟล์สัตว์ พืชพรรณ และจุลชีวินแห่งคีรันนา: หมาป่าโลกันต์ไม่อยู่เป็นที่ และบุกค่ายเพื่อขโมยอาหาร
     หมาป่าสนธยาเป็นนักล่าบนสุดของป่าสน · ริปเปอร์ไร้ตาล่าด้วยเสียงในซากปรักหักพัง ค่ายที่พูดเบาเสมอมันจึงหาไม่เจอ */
  const beast = s => G.pk(s) === 'blackforest' ? 'twilight' : G.town(s) && !H().ad(s, 'hush') ? 'ripper' : 'dire';
  const BEAST_N = { twilight: 'หมาป่าสนธยา', dire: 'หมาป่าโลกันต์' };
  const MON = { w: 3, lure: 'beast', foe: 'b', go: (s, res, { ri }) => {
    const b = beast(s);
    if (b === 'ripper') {
      const lost = people(s, s.col ? 1 : ri(s, 2), res); fx(s, 'san-1', res); if (!lost) wound(s, 2, 'beastraid', res);
      if (s.col) fx(s, 'csafe-3 corder-2', res);
      note(res, T(s, lost ? 'ripper_lost' : 'ripper_hurt', { n: lost }));
      return;
    }
    if (s.col) { takeCol(s, 'grain', .12 + ri(s, 3) * .03, res); fx(s, 'csafe-3', res); }
    const f = take(s, 'food', .25 + ri(s, 3) * .05, res), lost = b === 'twilight' ? people(s, ri(s, 2), res) : 0;
    if (ri(s, 2) === 0) wound(s, 2, 'wolves', res);
    note(res, T(s, b + (f ? '_got' : '_none')), lost ? T(s, 'wolf_lost', { n: lost }) : '', T(s, 'wolf_close'));
  }, rep: (s, res, { ri }) => {
    const b = beast(s);
    if (b === 'ripper') { note(res, T(s, 'ripper_rep')); return; }
    const meat = 1 + ri(s, 2); s.res.food += meat; G._eng.chip(res, 'food', meat);
    note(res, T(s, 'wolf_rep', { beast: BEAST_N[b] }));
  } };
  const BAND = { w: 2, lure: 'band', foe: 'p', go: (s, res, { ri }) => {
    if (s.col) { takeCol(s, 'grain', .12, res); takeCol(s, 'heat', .1, res); fx(s, 'csafe-3 corder-2', res); }
    const f = take(s, 'food', .2 + ri(s, 3) * .05, res); take(s, 'fuel', .15, res); take(s, 'salv', .3, res);
    if (ri(s, 3) === 0) wound(s, 2, 'bandit', res);
    note(res, T(s, f ? 'bandit_got' : 'bandit_none'));
  }, rep: (s, res) => note(res, T(s, 'bandit_rep')) };
  const TRIBE = { w: 2, lure: 'band', foe: 'p', go: (s, res, { ri }) => {
    if (s.col) { takeCol(s, 'grain', .15, res); fx(s, 'csafe-4 corder-3', res); }
    const f = take(s, 'food', .3 + ri(s, 3) * .05, res); take(s, 'fuel', .25, res); const lost = people(s, ri(s, 3), res);
    wound(s, 2, 'bandit', res);
    note(res, T(s, f ? 'tribe_got' : 'tribe_none'), lost ? T(s, 'tribe_lost', { n: lost }) : '', T(s, 'tribe_close'));
  }, rep: (s, res) => note(res, T(s, 'tribe_rep')) };

  /* ภัยของนิคมที่ใหญ่และเห็นชัด (23 ธ.ค.): เกิดเมื่อนิคมถูกเห็นจากที่ไกลมาก (A.draw 1.8 ขึ้นไป)
     ฝูงสัตว์ร้ายทั้งฝูงตามกลิ่นยุ้งกับคอก · กองโจรใหญ่มาเรียกส่วย นิคมที่ป้องกันอ่อนยอมจ่าย นิคมที่แข็งพอสู้กลับและเสียคน */
  const COLBEAST = { w: 2, lure: 'beast', big: 1, foe: 'b', go: (s, res, { ri }) => {
    const b = beast(s) === 'ripper' ? 'dire' : beast(s);
    takeCol(s, 'grain', .15 + ri(s, 3) * .04 + (H().bld(s, 'pens') ? .08 : 0), res);
    const lost = people(s, 1 + ri(s, 2), res); fx(s, 'csafe-4 corder-2 san-1', res); G.colony.raze(s, 'beast', res);
    if (ri(s, 2) === 0) wound(s, 2, 'wolves', res);
    note(res, T(s, 'colbeast_got', { beast: BEAST_N[b], n: lost }));
  }, rep: (s, res, { ri }) => {
    const b = beast(s) === 'ripper' ? 'dire' : beast(s), meat = 2 + ri(s, 3); s.res.food += meat; G._eng.chip(res, 'food', meat);
    note(res, T(s, 'colbeast_rep', { beast: BEAST_N[b] }));
  } };
  const COLBAND = { w: 2, lure: 'band', big: 1, foe: 'p', go: (s, res, { ri }) => {
    if (s.col.safe < 55) { takeCol(s, 'grain', .3, res); takeCol(s, 'heat', .2, res); fx(s, 'corder-4', res); note(res, T(s, 'colband_tribute')); return; }
    const lost = people(s, 1 + ri(s, 3), res); fx(s, 'csafe-5 corder-2', res); wound(s, 2, 'bandit', res); G.colony.raze(s, 'band', res);
    note(res, T(s, 'colband_fight', { n: lost }));
  }, rep: (s, res) => { s.noto = (s.noto || 0) + 1; note(res, T(s, 'colband_rep')); } };

  // ใครมาบุกในแต่ละองก์ · องก์ 3 คนที่มาบุกเป็นเผ่าอื่นแทนผู้แสยะยิ้ม (ตามที่ Non สั่ง)
  const LISTS = {
    1: [MON, ACT2[1], BAND],
    2: [ACT2[0], ACT2[1], ACT2[2], Object.assign({}, MON, { w: 2 }), Object.assign({}, BAND, { w: 1 })],
    3: ACT3H.concat([Object.assign({}, MON, { w: 2 }), Object.assign({}, BAND, { w: 1 })]),
    o: ACT3O.concat([Object.assign({}, TRIBE, { w: 3 }), Object.assign({}, MON, { w: 2 })])
  };

  // องก์ 3: มนุษย์ที่ออกหาของต้องหลบคนล่า นิคมที่มีเวรยามคุ้มกันแน่นหนาช่วยได้
  A.huntForage = function (s) {
    if (G.pk(s) === 'sea' || s.t < 624 || !human(s)) return false;
    const sf = G.safety(s); if (sf.v >= 60) return false; // ค่ายที่ปลอดภัยพอ ออกไปหาของได้โดยไม่ต้องรีบกลับ
    return H().R(s) < .6 * (1 - sf.hide / 150);
  };

  // รหัสของภัยไว้ใช้กับฉากต่อสู้ · ตัวที่ถูกคัดลอกด้วย Object.assign หาจาก go เดิม
  const KEYS = () => [[ACT2[0], 'w0'], [ACT2[1], 'sm'], [ACT2[2], 'st'], [ACT3H[0], 'hunt'], [ACT3H[1], 'hunt'], [ACT3H[2], 'hunt'], [ACT3O[0], 'st'], [MON, 'mon'], [BAND, 'band'], [TRIBE, 'tribe']];
  const keyOf = v => { const L = KEYS(); const a = L.find(x => x[0] === v) || L.find(x => x[0].go === v.go); return a ? a[1] : null; };
  G.ACTS = { beast: s => beast(s), resolve: (s, k, tier, res) => {
    const v = (KEYS().find(x => x[1] === k) || [])[0]; if (!v) return;
    s._stand = tier; s._fought = 1;
    try { v.go(s, res, H()); } finally { s._stand = null; s._fought = 0; }
  } };
  A.season = function (s, res) {
    if (s.pendingEnd) return;
    const p = A.rate(s); if (!p) return;
    const h = H(); if (h.R(s) >= p) return;
    const a = G.act3(s.t), base = a === 3 ? (human(s) ? (s.t >= 624 ? LISTS[3] : LISTS[2]) : LISTS.o) : LISTS[a] // มนุษย์ถูกล่าหลังคืนเปลวระเบิดเท่านั้น (28 ธ.ค.);
    // นิคมที่เห็นชัดเจอภัยใหญ่เพิ่ม · สิ่งปลูกสร้างที่ล่อสัตว์ร้ายหรือโจรทำให้ภัยชนิดนั้นมาบ่อยขึ้น หลังละครึ่งเท่า
    const list = s.col && A.draw(s) >= 1.8 && a >= 2 ? base.concat([COLBEAST, COLBAND]) : base;
    const lw = x => s.col && x.lure && G.colony.lure ? 1 + .5 * G.colony.lure(s, x.lure) : 1;
    const v = h.wpick(s, list, x => x.w * lw(x));
    s.yh = s.yh || {}; s.yh.actRaid = 1;
    // แนวป้องกันมีโอกาสไล่ผู้บุกกลับไป ยิ่งป้องกันแน่น ยิ่งไล่ได้บ่อย · ค่ายที่ซ่อนตัวเก่งถูกพบน้อย แต่ถ้าถูกพบก็ต้องรับเต็ม
    // คนล่ามนุษย์ในองก์ 3 มากันเป็นขบวนที่เตรียมตัวมา ไล่กลับยากกว่าภัยอื่น
    // หอระฆังกับป้อมประตูของนิคมช่วยไล่กลับได้บ่อยขึ้น
    const bonus = s.col ? (h.bld(s, 'bell') ? .05 : 0) + (h.bld(s, 'gatehouse') ? .07 : 0) : 0;
    if (v.rep && h.R(s) < Math.min((s.col ? .6 : .75) + bonus, G.safety(s).def / (v.hunt || v.big ? 200 : 130) + bonus)) { s.yh.raidRep = 1; v.rep(s, res, h); return; }
    // ฉากต่อสู้ (28 ธ.ค.): ภัยที่มีผู้บุกและค่ายที่ยังไม่เป็นนิคม ตัวละครอายุถึงเกณฑ์ได้สู้จริง ผลของภัยรอจนการต่อสู้จบ
    if (v.foe && !s.col && G.COMBAT && s.pc.age >= G.adultAge(s)) { const k = keyOf(v); if (k) { G.COMBAT.queue(s, { kind: 'raid', key: k }); return; } }
    // ยืนขวาง: นิคมที่ป้องกันอ่อนยอมจ่ายส่วยให้กองโจรใหญ่โดยไม่สู้
    const st = v === COLBAND && s.col && s.col.safe < 55 ? null : stand(s, v);
    s._stand = st; const n0 = res.notes.length;
    try { v.go(s, res, h); } finally { s._stand = null; }
    // ลำดับข้อความ: ภัยที่เกิด แล้วการยืนขวาง แล้วแผลที่ปัดให้เบาลง
    if (st) { const add = res.notes.splice(n0), par = G.FIGHT_T ? add.filter(x => x === G.FIGHT_T.parry) : []; res.notes.push(...add.filter(x => !par.includes(x)), T(s, 'stand_' + v.foe + '_' + st), ...par); }
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
