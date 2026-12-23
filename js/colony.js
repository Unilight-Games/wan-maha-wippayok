/* วันมหาวิปโยค : นิคม (22 ธ.ค. 2026 ตามที่ Non สั่ง)
   เมื่อชุมชนขึ้นขั้นนิคม เกมเปลี่ยนเลนส์ ตัวละครกลายเป็นคนหนึ่งในนิคมที่มีบทบาทของตัวเอง
   ทรัพยากรแยกเป็นสองบัญชี
   · บัญชีครัวเรือน (s.res) ของตัวละครกับคนข้างกาย ตัวเลขเล็กเหมือนตอนเร่ร่อน ได้ส่วนแบ่งจากนิคมทุกรอบดูแลกลุ่ม บวกงานของตัวเอง
   · บัญชีนิคม (s.col) ยุ้งฉางกับกองฟืนนับเป็นหน่วยเดียวกับครัวเรือน แต่หน้าจอแสดงเป็นจำนวนรอบที่พอใช้
     ความปลอดภัย สุขภาพ และระเบียบ 0 ถึง 100 ขยับเข้าหาค่าเป้าทีละหนึ่งในสาม
   คนในนิคมนับจาก s.group.size เหมือนเดิม คำสั่ง size+N ในเหตุการณ์จึงเพิ่มคนในนิคมได้เลย
   นโยบาย (ส่วนแบ่ง แรงงาน ประตู) ผู้นำตั้งเองในแผงนิคม ถ้าไม่ได้เป็นผู้นำ สภานิคมตั้งตามสถานการณ์ */
(function (G) {
  'use strict';
  const C = {};
  const H = () => G._h;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bld = (s, id) => !!(s.home && s.home.b && s.home.b[id]);

  C.ROLES = {
    leader: { n: 'ผู้นำนิคม', fx: 'ตั้งนโยบายของนิคมเอง ได้ส่วนแบ่งเพิ่ม 1 · ระเบียบของนิคมขึ้นกับความไว้ใจที่คนมีต่อคุณ' },
    keeper: { n: 'ผู้ดูแลคลัง', fx: 'ข้าวในยุ้งเน่าน้อยลงครึ่งหนึ่ง · ได้ส่วนแบ่งเพิ่ม 1 เมื่อยุ้งพอกินเกินสองรอบ' },
    hunter: { n: 'พรานของนิคม', fx: 'ยุ้งฉางได้เพิ่ม 2 ทุกรอบดูแลกลุ่ม · คุณออกล่าได้เสบียงเพิ่ม 1' },
    guard: { n: 'หัวหน้าเวรยาม', fx: 'ความปลอดภัยของนิคมสูงขึ้น 10 · ได้ฟืนเพิ่ม 1 · คุณอยู่แถวหน้าเมื่อมีคนบุก' },
    healer: { n: 'หมอของนิคม', fx: 'สุขภาพของนิคมสูงขึ้น 10 · ได้ยาทุกครึ่งปี · คุณใกล้คนป่วยมากกว่าใคร' },
    teacher: { n: 'ครูของนิคม', fx: 'ระเบียบของนิคมสูงขึ้น 5 · ได้เทียนทุกครึ่งปี · เด็กในบ้านคุณเรียนเร็วขึ้น' },
    folk: { n: 'ชาวบ้าน', fx: 'ไม่มีหน้าที่ประจำ ออกหาของให้ครัวเรือนตัวเองได้เพิ่ม 1' }
  };
  C.POL = {
    ration: { full: 'แบ่งเต็มส่วน', lean: 'ลดส่วนแบ่ง', strict: 'ปันส่วนเข้มงวด' },
    labor: { balance: 'แบ่งงานเท่ากัน', fields: 'ทุ่มแรงหาอาหาร', wood: 'ทุ่มแรงหาฟืน', guard: 'ทุ่มแรงเฝ้ายาม' },
    gate: { open: 'เปิดรับคนใหม่', closed: 'ปิดประตู' }
  };
  C.POL_FX = {
    full: 'ทุกบ้านได้ส่วนแบ่งเต็ม · ระเบียบขึ้น', lean: 'ทุกบ้านได้สามในสี่ส่วน · ยุ้งใช้น้อยลงหนึ่งในห้า · ระเบียบลดลงเล็กน้อย', strict: 'ทุกบ้านได้ครึ่งส่วน · ยุ้งใช้น้อยลงสองในห้า · ระเบียบและสุขภาพลดลง',
    balance: 'ผลผลิตทุกด้านตามปกติ', fields: 'อาหารเพิ่มหนึ่งในสี่ · ฟืนลดลงหนึ่งในห้า', wood: 'ฟืนเพิ่มหนึ่งในสาม · อาหารลดลงเล็กน้อย', guard: 'ความปลอดภัยสูงขึ้น 15 · อาหารลดลงเล็กน้อย',
    open: 'มีคนมาขออยู่เมื่อนิคมปลอดภัยและมีข้าว · ความปลอดภัยลดลง 10', closed: 'ไม่รับคนใหม่ · ความปลอดภัยสูงขึ้น 5'
  };

  C.on = s => !!s.col;
  C.pop = s => G.pop(s);
  C.need = s => Math.max(1, Math.ceil(C.pop(s) / 4) - (s.col && s.col.ration === 'lean' ? Math.ceil(C.pop(s) / 20) : s.col && s.col.ration === 'strict' ? Math.ceil(C.pop(s) / 10) : 0));
  C.heatNeed = s => {
    const P = C.pop(s), warmHalf = s.t >= 408 && s.t % 12 >= 3 && s.t % 12 < 9;
    if (warmHalf) return 0;
    return Math.max(1, Math.ceil(P / 6) + (s.t >= 24 && s.t < 54 ? 1 : 0) - (bld(s, 'hearth') ? 1 : 0) - (bld(s, 'shelter') ? 1 : 0));
  };
  C.granaryCap = s => C.need(s) * (4 + (bld(s, 'store') ? 3 : 0) + (bld(s, 'smokehouse') ? 2 : 0));
  C.woodCap = s => Math.max(4, Math.ceil(C.pop(s) / 6) + 1) * (3 + (bld(s, 'woodshed') ? 3 : 0));
  C.seasons = s => s.col ? s.col.grain / C.need(s) : 0;
  C.heatSeasons = s => { const n = C.heatNeed(s); return s.col ? (n ? s.col.heat / n : 9) : 0; };

  // สภานิคมตั้งนโยบายตามสถานการณ์ เมื่อตัวละครไม่ได้เป็นผู้นำ
  function autoPolicy(s) {
    const c = s.col, sg = C.seasons(s), sh = C.heatSeasons(s);
    c.ration = sg >= 2 ? 'full' : sg >= 1 ? 'lean' : 'strict';
    c.labor = sg < 1.5 ? 'fields' : sh < 1.5 ? 'wood' : c.safe < 35 ? 'guard' : 'balance';
    c.gate = c.safe >= 45 && sg >= 2 && c.health >= 45 ? 'open' : 'closed';
  }
  C.autoPolicy = autoPolicy;

  // เริ่มนิคม: ของที่กลุ่มสะสมไว้เข้ายุ้งกับกองฟืนของนิคม ครัวเรือนเก็บไว้แค่พอใช้
  C.init = function (s, role, res) {
    const T0 = s.t;
    s.col = { since: T0, role, grain: 0, heat: 0, safe: 50, health: 60, order: 60, ration: 'full', labor: 'balance', gate: 'open', fest: 0, hist: [] };
    if (role === 'leader') s.leader = true; else s.leader = false;
    const Nh = G.needs(s), keepF = Math.min(s.res.food, Nh.food * 3), keepW = Math.min(s.res.fuel, Math.max(2, Nh.fuel * 3));
    s.col.grain = Math.max(0, s.res.food - keepF) + C.need(s) * 2; // ทุกครัวในนิคมเอาข้าวมารวมกัน
    s.col.heat = Math.max(0, s.res.fuel - keepW) + Math.max(2, C.heatNeed(s)) * 2;
    s.res.food = keepF; s.res.fuel = keepW;
    s.col.safe = clamp(Math.round(target(s).safe), 10, 90); s.col.health = clamp(Math.round(target(s).health), 10, 90); s.col.order = clamp(Math.round(target(s).order), 20, 90);
    if (role !== 'leader') autoPolicy(s);
    s.home.tier = 3;
    if (res) res.notes.push('จากนี้' + s.home.name + 'คือนิคม ของที่กลุ่มสะสมไว้ย้ายเข้ายุ้งฉางกับกองฟืนของนิคม บ้านของคุณได้ส่วนแบ่งทุกรอบดูแลกลุ่ม ส่วนบทบาทของคุณคือ' + C.ROLES[role].n);
    s.mem.push({ t: s.t, x: s.home.name + 'กลายเป็นนิคม และคุณเป็น' + C.ROLES[role].n });
  };

  // นิคมแตก: คนเหลือน้อยจนไม่มีใครดูแลยุ้งกับรั้ว กลับไปเป็นกลุ่มเล็ก
  C.dissolve = function (s, res, why) {
    const c = s.col; if (!c) return;
    s.res.food += Math.min(c.grain, 12); s.res.fuel += Math.min(c.heat, 10);
    s.col = null; if (s.home) s.home.tier = G.homeTier(s);
    if (res) res.notes.push(why || (s.home ? s.home.name : 'นิคม') + 'เหลือผู้คนร่อยหรอจนไม่อาจแบ่งงานประคองระบบนิคมต่อไปได้อีก ทุกคนจำต้องยุบกลับไปใช้ชีวิตดิ้นรนแบบกลุ่มเล็กเช่นเดิม');
    s.mem.push({ t: s.t, x: 'นิคมแตกกลับเป็นกลุ่มเล็ก' });
  };

  // ออกจากนิคมไปตั้งค่ายเล็กกับคนไม่กี่คน
  C.leave = function (s, res) {
    const n = Math.min(s.group.size, 2 + H().ri(s, 3));
    s.col = null; s.home = null; s.leader = false; s.colAsk = s.t;
    s.group.size = n; s.group.trust = Math.max(1, s.group.trust);
    s.colLeft = s.t;
    if (res) res.notes.push('คุณออกจากนิคมพร้อมคนที่เลือกตามมา ' + n + ' คน และของเท่าที่ครัวเรือนของคุณแบกไหว');
    s.mem.push({ t: s.t, x: 'ออกจากนิคมไปตั้งค่ายเล็กของตัวเอง' });
  };

  function target(s) {
    const c = s.col, P = C.pop(s), T = Math.max(3, G.homeTier(s)), sg = C.seasons(s);
    const ward = G.magic && G.magic.dailyOn(s, 'ward') ? 10 : 0;
    const safe = 35 + (bld(s, 'wall') ? 20 : 0) + (bld(s, 'watch') ? 15 : 0) + (c.labor === 'guard' ? 15 : 0) + (c.role === 'guard' ? 10 : 0)
      + Math.min(15, Math.floor(P / 3)) + ward + (c.gate === 'open' ? -10 : 5) + (T >= 4 ? 5 : 0)
      - (s.flags.marked ? 10 : 0) - (s.flags.traderenemy ? 10 : 0) - (s.flags.huntedbykin ? 10 : 0) + (s.flags.jammer ? 5 : 0);
    const crowd = P > 30 ? Math.min(20, Math.floor((P - 30) / 2)) : 0;
    const health = 55 + (bld(s, 'healer') ? 15 : 0) + (bld(s, 'filter') ? 10 : 0) + (c.role === 'healer' ? 10 : 0) - crowd
      - (sg < 1 ? 15 : 0) - (c.heat <= 0 && C.heatNeed(s) > 0 ? 10 : 0) + (s.t >= 408 ? 5 : 0) - (c.ration === 'strict' ? 10 : 0);
    const order = 45 + ({ full: 10, lean: -5, strict: -20 })[c.ration] + (sg >= 2 ? 5 : sg < 1 ? -15 : 0) + (c.role === 'teacher' ? 5 : 0)
      + (c.role === 'leader' ? s.group.trust * 4 : 0) + (bld(s, 'graves') ? 5 : 0) + (bld(s, 'school') ? 5 : 0) + (c.fest > s.t ? 10 : 0)
      + ((s.cult && s.cult.law === 'voice') ? 5 : 0) + ((s.cult && s.cult.food === 'equal') ? 5 : 0);
    return { safe, health, order };
  }
  C.target = target;

  // หนึ่งรอบดูแลกลุ่มของนิคม เรียกก่อนครัวเรือนออกหาของและกินของตัวเอง
  C.season = function (s, res) {
    if (s.col && !s.home) { s.col = null; s.leader = false; } // บ้านหายไปแล้ว (ย้าย ล่องเรือ หรือถูกเผา) นิคมก็ไม่เหลือ
    const c = s.col; if (!c) return;
    const { R, ri, d6 } = H(), chip = G._eng.chip;
    if (c.role !== 'leader') autoPolicy(s);
    const P = C.pop(s);
    // อาหาร
    const warmHalf = s.t >= 408 && s.t % 12 >= 3 && s.t % 12 < 9;
    let rate = s.t >= 408 ? (warmHalf ? .43 : .19) : .24;
    rate *= ({ balance: 1, fields: 1.25, wood: .9, guard: .9 })[c.labor];
    rate *= (.6 + .4 * c.health / 100) * (.8 + .2 * c.order / 100) * (s.act === 3 ? .85 : 1);
    // องก์ 3: นิคมมนุษย์ทำไร่ไกลจากรั้วไม่ได้ เพราะคนล่ามนุษย์ซุ่มอยู่รอบนอก เวรยามที่คุมแรงงานไว้ช่วยได้ครึ่งหนึ่ง
    if (G.act3(s.t) === 3 && G.isKin(s, 'rimmen')) rate *= 1 - (s.t >= 624 ? .25 : .15) * (c.labor === 'guard' ? .5 : 1);
    let prod = P * rate * (.8 + .1 * (d6(s) - 1)) + (bld(s, 'field') ? 2 : 0) + (c.role === 'hunter' ? 2 : 0) + (bld(s, 'smokehouse') ? 1 : 0);
    prod = Math.max(0, Math.round(prod));
    const need = C.need(s);
    c.grain += prod - need;
    let starved = false;
    if (c.grain < 0) { starved = true; c.grain = 0; }
    // ยุ้งเต็ม ส่วนที่เกินเน่าหรือถูกหนูกิน (ผู้ดูแลคลังช่วยได้ครึ่งหนึ่ง)
    const gcap = C.granaryCap(s);
    if (c.grain > gcap) { const rot = Math.ceil((c.grain - gcap) * (c.role === 'keeper' ? .25 : .5)); c.grain -= rot; if (rot >= 2) res.notes.push('ข้าวในยุ้งของนิคมล้นจนเน่าไป ' + rot + ' ส่วน'); }
    // ฟืน
    let wrate = .17 * ({ balance: 1, fields: .8, wood: 1.35, guard: .9 })[c.labor];
    const dep = G.pk(s) === 'blackforest' || G.hasAd(s, 'coal') || G.hasAd(s, 'peat') ? 0 : Math.min(3, Math.floor((s.t - (s.home.founded || s.t)) / 72));
    wrate *= 1 - .1 * dep;
    const hprod = Math.max(0, Math.round(P * wrate * (.8 + .1 * (d6(s) - 1)) + (G.hasAd(s, 'coal') ? 2 : 0) + (c.role === 'guard' ? 0 : 0)));
    const hneed = C.heatNeed(s);
    c.heat += hprod - hneed;
    let froze = false;
    if (c.heat < 0) { froze = hneed > 0; c.heat = 0; }
    const wcap = C.woodCap(s); if (c.heat > wcap) c.heat = wcap;
    // ค่าเป้าแล้วขยับเข้าหาทีละหนึ่งในสาม
    const tg = target(s);
    c.safe = clamp(Math.round(c.safe + (tg.safe - c.safe) / 3), 0, 100);
    c.health = clamp(Math.round(c.health + (tg.health - c.health) / 3), 0, 100);
    c.order = clamp(Math.round(c.order + (tg.order - c.order) / 3), 0, 100);
    // คนเกิด คนมา คนตาย คนไป
    let dpop = 0;
    if (!starved && c.health >= 40 && C.seasons(s) >= 1 && R(s) < P * .012) dpop += 1; // คนเกิดช้าลงเมื่อยุ้งพร่อง
    if (c.gate === 'open' && c.safe >= 40 && C.seasons(s) >= 2 && C.heatSeasons(s) >= 1.5 && c.order >= 35 && R(s) < 1 - P / 90) { // นิคมที่ใหญ่แล้ว คนแปลกหน้ามาขออยู่น้อยลง
      const n = ri(s, 3) + (G.homeTier(s) >= 4 ? 1 : 0); if (n) { dpop += n; res.notes.push('มีคนแปลกหน้า ' + n + ' คนมาขออยู่ใน' + s.home.name); if (ri(s, 8) === 0) { res.notes.push('หนึ่งในผู้ลี้ภัยหน้าใหม่หลุดหัวเราะผิดที่ผิดจังหวะขึ้นมาตั้งแต่คืนแรก'); c.health = clamp(c.health - 8, 0, 100); } }
    }
    if (starved) { const n = Math.ceil(P * .08); dpop -= n; res.notes.push('ยุ้งฉางของนิคมว่าง คนในนิคม ' + n + ' คนต้องอดตายหรือทิ้งถิ่นหนีหายไปในรอบนี้'); c.order = clamp(c.order - 10, 0, 100); s.lack = s.lack || {}; s.lack.food = s.t; }
    if (froze) { const n = Math.ceil(P * .05); dpop -= n; res.notes.push('ฟืนของนิคมหมด คนแก่กับเด็ก ' + n + ' คนหนาวแข็งตายไม่ตื่นขึ้นมาอีกในเช้าที่อากาศเยือกแข็งที่สุด'); }
    if (c.health < 25) { const n = Math.ceil(P * .04); dpop -= n; res.notes.push('โรคลามไปทั่วนิคม คนป่วยตายไป ' + n + ' คน'); if (ri(s, 3) === 0) H().applyFx(s, 'expose', res); }
    if (c.order < 25) { const n = Math.ceil(P * .06); dpop -= n; res.notes.push('มีคน ' + n + ' คนแอบเก็บข้าวของหลบหนีออกจากนิคมไปกลางดึก เพราะหมดศรัทธาว่าที่นี่จะรอดพ้นความตายไปได้'); }
    if (dpop) { const b = s.group.size; s.group.size = Math.max(0, b + dpop); chip(res, 'size', s.group.size - b); }
    if (c.order < 15 && c.role === 'leader' && ri(s, 3) === 0) { s.leader = false; c.role = 'folk'; s.group.trust = clamp(s.group.trust - 2, -5, 5); res.notes.push('สภานิคมลงมติปลดคุณออกจากตำแหน่งผู้นำ ชาวนิคมหมดความยำเกรงและไม่ยอมฟังคำสั่งของคุณอีกต่อไป'); s.mem.push({ t: s.t, x: 'ถูกปลดจากตำแหน่งผู้นำนิคม' }); }
    // ส่วนแบ่งของครัวเรือน
    const Nh = G.needs(s);
    const k = ({ full: 1, lean: .75, strict: .5 })[c.ration];
    let fsh = Math.floor(Nh.food * k + .25), wsh = Math.floor(Nh.fuel * k + .25);
    if (starved) fsh = 0; if (froze) wsh = 0;
    const wage = { food: (c.role === 'leader' ? 1 : 0) + (c.role === 'keeper' && C.seasons(s) >= 2 ? 1 : 0), fuel: c.role === 'guard' ? 1 : 0 };
    const half = s.t % 6 < 3;
    if (fsh + wage.food) { s.res.food += fsh + wage.food; chip(res, 'food', fsh + wage.food); }
    if (wsh + wage.fuel) { s.res.fuel += wsh + wage.fuel; chip(res, 'fuel', wsh + wage.fuel); }
    if (c.role === 'healer' && half) { s.res.med += 1; chip(res, 'med', 1); }
    if (c.role === 'teacher' && half && s.t < 408) { s.res.candle += 1; chip(res, 'candle', 1); }
    if (k < 1 && !starved) res.notes.push(k <= .5 ? 'นิคมบังคับใช้กฎปันส่วนอย่างโหดหิน บ้านของคุณจึงได้รับอาหารเหลือเพียงครึ่งส่วนเท่านั้น' : 'นิคมประกาศลดการปันส่วนลง บ้านของคุณได้รับอาหารเหลือเพียงสามในสี่ส่วน');
    c.hist.push({ t: s.t, p: G.pop(s), g: Math.round(C.seasons(s) * 10) / 10, sf: c.safe, hl: c.health, od: c.order }); if (c.hist.length > 40) c.hist.shift();
    // คนเหลือน้อยจนนิคมแตก
    if (G.pop(s) < 9) C.dissolve(s, res);
  };

  // งานของตัวละครเองในนิคม: แรงงานของคนอื่นไปเข้านิคม ครัวเรือนได้แค่สิ่งที่ตัวเองหา
  C.forage = function (s, y, g, F) {
    const c = s.col; if (!c || g < 1) return;
    if (c.role === 'hunter' && (F === 'food' || F === 'mix')) y.food += 1;
    if (c.role === 'folk') { const k = F === 'mix' ? 'food' : F === 'light' ? 'candle' : F; y[k] = (y[k] || 0) + 1; }
  };

  // คำสั่งในเหตุการณ์ของนิคม: cgrain cheat csafe chealth corder ±N · col:บทบาท เริ่มนิคม · colleave ออกจากนิคม · colrole:บทบาท เปลี่ยนบทบาท · colfest:+เดือน
  C.fx = function (s, tok, res) {
    let m;
    if ((m = tok.match(/^col:(\w+)$/))) { if (!s.col && s.home && C.ROLES[m[1]]) C.init(s, m[1], res); return true; }
    if (tok === 'colleave') { if (s.home) C.leave(s, res); return true; }
    if ((m = tok.match(/^colrole:(\w+)$/))) { if (s.col && C.ROLES[m[1]]) { s.col.role = m[1]; s.leader = m[1] === 'leader'; if (res) res.notes.push('ตอนนี้คุณเป็น' + C.ROLES[m[1]].n); } return true; }
    if ((m = tok.match(/^colfest:\+(\d+)$/))) { if (s.col) s.col.fest = s.t + (+m[1]); return true; }
    if ((m = tok.match(/^c(grain|heat|safe|health|order)([+-]\d+)$/))) {
      if (!s.col) return true;
      const k = m[1], c = s.col; let d = +m[2];
      // เรื่องของนิคมเขียนไว้สำหรับคนราวยี่สิบสี่คน นิคมที่ใหญ่กว่าได้และเสียมากกว่าตามจำนวนคน ผลร้ายหนักขึ้นตามองก์
      if (k === 'grain' || k === 'heat') d = Math.round(d * Math.max(.6, C.pop(s) / 24) * (d < 0 && s._out && G.press ? G.press(s) : 1)) || Math.sign(d);
      if (k === 'grain' || k === 'heat') { const b = c[k]; c[k] = Math.max(0, b + d); G._eng.chip(res, 'c' + k, c[k] - b); }
      else { const b = c[k]; c[k] = clamp(b + d, 0, 100); G._eng.chip(res, 'c' + k, c[k] - b); }
      return true;
    }
    return false;
  };

  // บทบาทที่ตัวละครรับได้ตอนชุมชนกลายเป็นนิคม
  C.canRole = (s, r) => {
    const st = s.pc.st, has = id => G.hasSkill(s, id);
    if (r === 'leader') return !!s.leader;
    if (r === 'keeper') return has('learned') || st.INT >= 1 || G.hasAd(s, 'nowaste');
    if (r === 'hunter') return has('hunt') || has('forage') || G.hasAd(s, 'track');
    if (r === 'guard') return has('fight') || st.STR >= 2;
    if (r === 'healer') return has('medic') || has('herbs');
    if (r === 'teacher') return has('learned') || has('music') || st.INF >= 2;
    return true;
  };

  G.colony = C;
})(typeof window !== 'undefined' ? window.G : globalThis.G);
