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
    gate: { open: 'เปิดรับคนใหม่', closed: 'ปิดประตู' }
  };
  C.POL_FX = {
    full: 'ทุกบ้านได้ส่วนแบ่งเต็ม · ระเบียบขึ้น', lean: 'ทุกบ้านได้สามในสี่ส่วน · ยุ้งใช้น้อยลงหนึ่งในห้า · ระเบียบลดลงเล็กน้อย', strict: 'ทุกบ้านได้ครึ่งส่วน · ยุ้งใช้น้อยลงสองในห้า · ระเบียบและสุขภาพลดลง',
    open: 'มีคนมาขออยู่เมื่อนิคมปลอดภัยและมีข้าว · ความปลอดภัยลดลง 10', closed: 'ไม่รับคนใหม่ · ความปลอดภัยสูงขึ้น 5'
  };

  /* สิ่งปลูกสร้างของนิคม (23 ธ.ค. ตามที่ Non สั่ง) สร้างตามลำดับสี่ขั้น
     ขั้นถัดไปเปิดเมื่อสร้างของขั้นก่อนครบตามจำนวน และคนในนิคมถึงเกณฑ์ · ราคาจ่ายจากยุ้งกับกองฟืนของนิคม บางหลังต้องใช้ของจากครัวเรือน
     beds ที่นอนของคนใหม่ นิคมรับคนได้ 30 คนบวกที่นอนของทุกหลัง · vis ทำให้นิคมถูกเห็นจากที่ไกลขึ้น โอกาสถูกบุกเพิ่มตาม
     lure: beast กลิ่นข้าวและสัตว์ในคอกล่อสัตว์ร้าย · band ข่าวเรื่องของมีค่าล่อโจรกับทัพ
     req: รายการสิ่งปลูกสร้างที่ต้องมีก่อน รายการซ้อนคือมีอย่างใดอย่างหนึ่งก็พอ */
  C.STAGES = [
    { n: 'ตั้งหลัก', need: 0, pop: 0 },
    { n: 'ตั้งตัว', need: 2, pop: 24 },
    { n: 'เมืองเล็ก', need: 3, pop: 40 },
    { n: 'นิคมใหญ่', need: 3, pop: 60 }
  ];
  const CB = {
    longhouse: { n: 'เรือนยาว', st: 0, cost: 'cgrain-8 cheat-10', req: [], beds: 14, vis: .04, fx: 'รองรับผู้คนเพิ่มได้อีก 14 คน · ลดการใช้ฟืนลง 1 ทุกรอบดูแลกลุ่ม' },
    granary: { n: 'ยุ้งฉางยกพื้น', st: 0, cost: 'cgrain-6 cheat-8', req: ['store'], beds: 2, vis: .04, lure: 'beast', fx: 'ยุ้งเก็บเสบียงได้นานขึ้นอีกสามรอบ ข้าวส่วนเกินเน่าเสียน้อยลงครึ่งหนึ่ง · กลิ่นข้าวอาจล่อฝูงสัตว์ร้ายเข้ามา' },
    ditch: { n: 'คูดินรอบนิคม', st: 0, cost: 'cgrain-10 cheat-6', req: ['wall'], beds: 2, vis: .02, fx: 'ความปลอดภัยของนิคม +6' },
    workshop: { n: 'โรงช่าง', st: 1, cost: 'cgrain-10 cheat-10 salv-2', req: ['longhouse'], beds: 6, vis: .05, fx: 'นิคมเสาะหาอาหารและฟืนได้มากขึ้นหนึ่งในยี่สิบ · เสียงตอกค้อนดังก้องออกไปไกล' },
    well: { n: 'บ่อน้ำลึก', st: 1, cost: 'cgrain-8 cheat-6', req: [['filter', 'healer']], beds: 4, vis: .02, fx: 'สุขภาพของนิคม +6' },
    pens: { n: 'คอกสัตว์', st: 1, cost: 'cgrain-12 cheat-6', req: ['smokehouse'], beds: 4, vis: .05, lure: 'beast', fx: 'ยุ้งได้รับเสบียงเพิ่ม 2 ทุกรอบดูแลกลุ่ม · กลิ่นสาบสัตว์ในคอกอาจดึงดูดสัตว์ร้ายเข้ามา' },
    bell: { n: 'หอระฆัง', st: 1, cost: 'cgrain-6 cheat-8 salv-1', req: ['watch'], beds: 2, vis: .02, fx: 'ความปลอดภัยของนิคม +5 · ตรวจพบและขับไล่ผู้บุกรุกกลับไปได้บ่อยขึ้น' },
    market: { n: 'ลานตลาด', st: 2, cost: 'cgrain-10 cheat-6', req: ['workshop'], beds: 10, vis: .07, lure: 'band', fx: 'มีคนแปลกหน้าแวะเวียนมาขอพึ่งพิงมากขึ้น · ระเบียบของนิคม +5 · แลกเปลี่ยนสิ่งของตอนพักทบทวนได้คุ้มค่าขึ้น · ข่าวคราวของมีค่าในตลาดอาจล่อพวกโจรเข้ามา' },
    infirmary: { n: 'เรือนรักษา', st: 2, cost: 'cgrain-10 cheat-10 med-2', req: ['healer', 'well'], beds: 4, vis: .02, fx: 'สุขภาพของนิคม +8 · ลดอัตราการตายจากโรคระบาดลงได้ครึ่งหนึ่ง' },
    gatehouse: { n: 'ป้อมประตู', st: 2, cost: 'cgrain-14 cheat-14 salv-2', req: ['ditch', 'bell'], beds: 4, vis: .03, fx: 'ความปลอดภัยของนิคม +8 · ป้องกันแนวประตูและขับไล่ผู้บุกรุกกลับไปได้บ่อยขึ้น' },
    archive: { n: 'หอบันทึก', st: 2, cost: 'cgrain-6 cheat-6 candle-3', req: ['school'], beds: 2, vis: .01, fx: 'ระเบียบของนิคม +6 · ได้รับบทเรียนเพิ่ม 1 ทุกครั้งที่หยุดพักทบทวน' },
    forge: { n: 'โรงตีเหล็ก', st: 3, cost: 'cgrain-14 cheat-18 salv-3', req: ['workshop'], beds: 6, vis: .08, lure: 'band', fx: 'ความปลอดภัยของนิคม +4 · เก็บหาอาหารและฟืนได้มากขึ้นอีกเล็กน้อย · เปลวควันและเสียงตีเหล็กดังไกลจนสังเกตเห็นได้จากระยะไกล' },
    innerfields: { n: 'ไร่ในแนวกำแพง', st: 3, cost: 'cgrain-16 cheat-10', req: ['field', 'ditch'], beds: 8, vis: .04, fx: 'ยุ้งได้รับข้าวเพิ่ม 3 ทุกรอบดูแลกลุ่ม · แม้ในยุคที่มนุษย์ถูกไล่ล่าอย่างหนัก ไร่ภายในแนวกำแพงก็ยังคงเพาะปลูกต่อไปได้' },
    hall: { n: 'หอประชุม', st: 3, cost: 'cgrain-12 cheat-12', req: ['archive'], beds: 6, vis: .03, fx: 'ระเบียบของนิคม +10 · เมื่อนิคมเกิดความระส่ำระสาย จำนวนผู้ที่ตีตัวออกห่างและหนีไปจะลดลงครึ่งหนึ่ง' }
  };
  C.BLIST = Object.keys(CB);
  for (const [id, b] of Object.entries(CB)) G.BUILDINGS[id] = Object.assign({ col: true }, b);
  C.beds = s => C.BLIST.reduce((a, id) => a + (bld(s, id) ? CB[id].beds : 0), 0);
  C.cap = s => 30 + C.beds(s);
  C.vis = s => C.BLIST.reduce((a, id) => a + (bld(s, id) ? CB[id].vis : 0), 0);
  C.lure = (s, k) => C.BLIST.filter(id => bld(s, id) && CB[id].lure === k).length;
  /* แรงงานของนิคม (ช่วงที่ 3 ของรายการ 27 ธ.ค.)
     คนทำงานได้คือผู้ใหญ่ที่แข็งแรง เด็ก คนแก่ และคนป่วยต้องมีคนเลี้ยง · สิ่งปลูกสร้างบางหลังต้องมีคนประจำถึงจะใช้การได้
     คนที่เหลือจัดลงห้างานตามสัดส่วนที่ผู้นำตั้ง (หรือสภานิคมตั้งให้) · การก่อสร้างใช้แรงช่างและเวลา */
  C.JOBS = { food: 'หาอาหารและทำไร่', wood: 'ตัดฟืน', guard: 'เวรยาม', build: 'ช่างก่อสร้าง', care: 'ดูแลคนป่วยและเด็ก' };
  C.JOB_FX = { food: 'ยุ้งได้ข้าวตามจำนวนคน', wood: 'กองฟืนได้ฟืนตามจำนวนคน', guard: 'ความปลอดภัยของนิคมขึ้นตามจำนวนคน', build: 'งานก่อสร้างเสร็จเร็วขึ้นตามจำนวนคน', care: 'สุขภาพของนิคมขึ้นตามจำนวนคน' };
  C.JOB_DEF = { food: 5, wood: 3, guard: 1, build: 1, care: 0 };
  C.STAFF = { healer: 1, field: 1, smokehouse: 1, granary: 1, watch: 1, school: 1, pens: 2, workshop: 2, well: 1, bell: 1, market: 2, infirmary: 2, gatehouse: 2, archive: 1, forge: 3, innerfields: 3 };
  C.workers = s => { const c = s.col, P = C.pop(s); return Math.max(1, Math.round(P * (.7 - Math.max(0, 70 - (c ? c.health : 60)) / 500))); };
  // คนประจำสิ่งปลูกสร้าง: เติมตามลำดับในรายการ คนไม่พอ หลังท้าย ๆ หยุดทำงาน
  C.staff = function (s) {
    let left = C.workers(s); const on = {}, off = [];
    for (const id of Object.keys(C.STAFF)) { if (!bld(s, id)) continue; const n = C.STAFF[id]; if (left >= n) { left -= n; on[id] = 1; } else off.push(id); }
    return { on, off, used: C.workers(s) - left, free: left };
  };
  C.ok = (s, id) => bld(s, id) && (!(id in C.STAFF) || !!C.staff(s).on[id]); // สิ่งปลูกสร้างใช้การได้จริง
  C.jobsOf = s => { const c = s.col; if (!c.jobs) c.jobs = Object.assign({}, C.JOB_DEF, c.labor === 'fields' ? { food: 7, wood: 2 } : c.labor === 'wood' ? { food: 4, wood: 5 } : c.labor === 'guard' ? { guard: 4 } : {}); return c.jobs; };
  // จำนวนคนในแต่ละงานจากสัดส่วน (ปัดแบบเศษเหลือมากได้ก่อน)
  C.crew = function (s) {
    const J = C.jobsOf(s), free = C.staff(s).free, keys = Object.keys(C.JOBS), tot = keys.reduce((a, k) => a + J[k], 0) || 1;
    const raw = keys.map(k => free * J[k] / tot), out = {}; let sum = 0;
    keys.forEach((k, i) => { out[k] = Math.floor(raw[i]); sum += out[k]; });
    keys.map((k, i) => [k, raw[i] - out[k]]).sort((a, b) => b[1] - a[1]).slice(0, free - sum).forEach(([k]) => out[k]++);
    return out;
  };
  C.jobAdj = (s, k, d) => { const J = C.jobsOf(s); J[k] = clamp(J[k] + d, 0, 10); if (!Object.keys(C.JOBS).some(x => J[x] > 0)) J.food = 1; };
  // งานก่อสร้าง: แรงที่ต้องใช้ (คน x รอบ) ตามขั้นของสิ่งปลูกสร้าง
  C.work = id => 6 + 4 * CB[id].st;
  C.building = s => s.col && s.col.bq ? s.col.bq : null;
  function buildTick(s, res) {
    const c = s.col, q = c.bq; if (!q) return;
    const n = C.crew(s).build;
    q.done += n;
    if (q.done >= q.need) {
      c.bq = null; s.home.b[q.id] = s.t; s.grown = s.grown || []; s.grown.push({ t: s.t, kind: 'build', id: q.id });
      res.notes.push('ช่างของนิคมสร้าง' + CB[q.id].n + 'เสร็จแล้ว · ' + CB[q.id].fx);
      s.mem.push({ t: s.t, x: s.home.name + 'สร้าง' + CB[q.id].n });
    } else if (!n && !q.warn) { q.warn = 1; res.notes.push('งานสร้าง' + CB[q.id].n + 'ต้องหยุดชะงักลงกลางคัน เพราะยังไม่มีคนถูกจัดมาเป็นช่างก่อสร้าง'); }
  }
  C.buildLeft = s => { const q = C.building(s); if (!q) return 0; const n = C.crew(s).build; return n ? Math.ceil((q.need - q.done) / n) : Infinity; };

  // ค่าซ่อมแซม (23 ธ.ค. ตามที่ Non เคาะ): สิ่งปลูกสร้างของนิคมหลังละข้าวหนึ่งในห้ากับฟืนหนึ่งในห้าทุกรอบดูแลกลุ่ม ยิ่งสร้างมาก ยิ่งต้องจ่ายมาก
  C.UPKEEP = .2;
  C.upkeep = s => { const n = C.BLIST.filter(id => bld(s, id)).length; return { n, grain: Math.round(n * C.UPKEEP), heat: Math.round(n * C.UPKEEP) }; };
  // สิ่งปลูกสร้างพังลงหนึ่งหลัง: ภัยใหญ่เลือกหลังที่ล่อภัยชนิดนั้นก่อน ค่าซ่อมที่จ่ายไม่ไหวสุ่มหลังใดก็ได้
  C.raze = function (s, lure, res, why) {
    const all = C.BLIST.filter(id => bld(s, id)); if (!all.length) return null;
    const pref = lure ? all.filter(id => CB[id].lure === lure) : [], pool = pref.length ? pref : all;
    const id = pool[H().ri(s, pool.length)]; delete s.home.b[id];
    if (res) res.notes.push(why === 'upkeep' ? 'เสบียงและฟืนของนิคมไม่พอที่จะใช้ซ่อมบำรุงสิ่งปลูกสร้าง ' + CB[id].n + 'จึงพังทลายลงจนสิ้นสภาพ จำต้องลงแรงสร้างขึ้นมาใหม่' : 'การโจมตีระลอกนี้ทำลาย' + CB[id].n + 'จนพังยับเยินไม่อาจใช้การได้อีก จำต้องรื้อถอนและสร้างใหม่');
    s.mem.push({ t: s.t, x: CB[id].n + 'ของ' + s.home.name + 'พังลง' });
    return id;
  };
  C.stageOpen = (s, st) => { if (!st) return true; const S = C.STAGES[st]; return C.BLIST.filter(id => CB[id].st === st - 1 && bld(s, id)).length >= S.need && C.pop(s) >= S.pop; };
  // เหตุที่ยังสร้างไม่ได้ (ไม่นับราคา)
  C.reqMiss = function (s, id) {
    const B = CB[id], miss = [];
    if (!C.stageOpen(s, B.st)) {
      const S = C.STAGES[B.st], prev = C.BLIST.filter(x => CB[x].st === B.st - 1 && bld(s, x)).length;
      if (prev < S.need) miss.push('สร้างของขั้น' + C.STAGES[B.st - 1].n + 'อย่างน้อย ' + S.need + ' หลัง');
      if (C.pop(s) < S.pop) miss.push('คนในนิคมอย่างน้อย ' + S.pop + ' คน');
    }
    for (const r of B.req) { const any = [].concat(r); if (!any.some(x => bld(s, x))) miss.push(any.map(x => G.BUILDINGS[x].n).join('หรือ')); }
    if (G.pk(s) === 'sea') miss.push('ที่มั่นบนแผ่นดิน');
    return miss;
  };
  C.parseCost = str => { const o = { grain: 0, heat: 0, hh: {} }; for (const t of str.split(' ')) { const m = t.match(/^(cgrain|cheat|food|fuel|candle|med|salv)-(\d+)$/); if (!m) continue; if (m[1] === 'cgrain') o.grain = +m[2]; else if (m[1] === 'cheat') o.heat = +m[2]; else o.hh[m[1]] = +m[2]; } return o; };
  // สภานิคมจ่ายของที่ปกติมาจากครัวเรือนด้วยข้าวในยุ้งแทน ตามค่าแลกของ G.TRADE_V
  const hhAsGrain = hh => Object.entries(hh).reduce((a, [k, v]) => a + Math.ceil(v * ((G.TRADE_V || {})[k] || 2)), 0);
  C.canAfford = function (s, id, council, margin) {
    const c = s.col; if (!c) return false;
    const k = C.parseCost(CB[id].cost), m = margin == null ? 1 : margin;
    const g = k.grain + (council ? hhAsGrain(k.hh) : 0);
    if (c.grain - g < m * C.need(s) || c.heat - k.heat < m * Math.max(1, C.heatNeed(s))) return false;
    if (!council) for (const [r, v] of Object.entries(k.hh)) if ((s.res[r] || 0) < v) return false;
    return true;
  };
  C.avail = s => s.col && s.home && !C.building(s) ? C.BLIST.filter(id => !bld(s, id) && !C.reqMiss(s, id).length) : [];
  C.costText = str => str.split(' ').map(t => { const m = t.match(/^(\w+)-(\d+)$/); if (!m) return ''; return (m[1] === 'cgrain' ? 'ข้าวในยุ้ง' : m[1] === 'cheat' ? 'ฟืนของนิคม' : G.RES_TH[m[1]]) + ' ' + m[2]; }).filter(Boolean).join(' ');
  C.build = function (s, id, res, council) {
    const c = s.col, k = C.parseCost(CB[id].cost);
    c.grain = Math.max(0, c.grain - k.grain - (council ? hhAsGrain(k.hh) : 0)); c.heat = Math.max(0, c.heat - k.heat);
    if (!council) for (const [r, v] of Object.entries(k.hh)) s.res[r] = Math.max(0, (s.res[r] || 0) - v);
    c.bq = { id, need: C.work(id), done: 0, t: s.t };
    // ของจ่ายไปแล้ว งานจริงอยู่ที่ช่าง เสร็จเมื่อแรงช่างสะสมครบ
    const n = C.crew(s).build, eta = n ? Math.ceil(C.work(id) / n) : 0;
    const line = (council ? 'สภานิคมลงมติแบ่งข้าวและฟืนจากคลังกลางออกมาเพื่อลงมือก่อสร้าง' + CB[id].n : 'ชาวนิคมช่วยกันแบกไม้และหินมากองรวมกันไว้ เพื่อลงมือสร้าง' + CB[id].n + 'ตามคำสั่งของคุณ')
      + (eta ? ' · ช่าง ' + n + ' คนน่าจะสร้างเสร็จในราว ' + eta + ' รอบดูแลกลุ่ม' : ' · ตอนนี้ยังไม่มีใครเป็นช่างก่อสร้าง งานจะเริ่มเมื่อจัดคนไปทำ');
    if (res) res.notes.push(line);
    return line;
  };
  // สภานิคมสร้างเองปีละหลัง เมื่อตัวละครไม่ได้เป็นผู้นำ และของในยุ้งเหลือพอกินอีกสองรอบหลังจ่าย
  function council(s, res) {
    const c = s.col; if (c.role === 'leader' || s.t - (c.lastB || c.since) < 12) return;
    const id = C.avail(s).find(x => C.canAfford(s, x, true, 2));
    if (id) { c.lastB = s.t; C.build(s, id, res, true); }
  }

  C.on = s => !!s.col;
  C.pop = s => G.pop(s);
  C.need = s => Math.max(1, Math.ceil(C.pop(s) / 4) - (s.col && s.col.ration === 'lean' ? Math.ceil(C.pop(s) / 20) : s.col && s.col.ration === 'strict' ? Math.ceil(C.pop(s) / 10) : 0));
  C.heatNeed = s => {
    const P = C.pop(s), warmHalf = s.t >= 408 && s.t % 12 >= 3 && s.t % 12 < 9;
    if (warmHalf) return 0;
    return Math.max(1, Math.ceil(P / 6) + (s.t >= 24 && s.t < 54 ? 1 : 0) - (bld(s, 'hearth') ? 1 : 0) - (bld(s, 'shelter') ? 1 : 0) - (bld(s, 'longhouse') ? 1 : 0));
  };
  C.granaryCap = s => C.need(s) * (4 + (bld(s, 'store') ? 3 : 0) + (bld(s, 'smokehouse') ? 2 : 0) + (bld(s, 'granary') ? 3 : 0));
  C.woodCap = s => Math.max(4, Math.ceil(C.pop(s) / 6) + 1) * (3 + (bld(s, 'woodshed') ? 3 : 0));
  C.seasons = s => s.col ? s.col.grain / C.need(s) : 0;
  C.heatSeasons = s => { const n = C.heatNeed(s); return s.col ? (n ? s.col.heat / n : 9) : 0; };

  // สภานิคมตั้งนโยบายตามสถานการณ์ เมื่อตัวละครไม่ได้เป็นผู้นำ
  function autoPolicy(s) {
    const c = s.col, sg = C.seasons(s), sh = C.heatSeasons(s);
    c.ration = sg >= 2 ? 'full' : sg >= 1 ? 'lean' : 'strict';
    // สภาจัดคนลงงานตามสิ่งที่ขาด
    const J = sg < 1.5 ? { food: 7, wood: 2, guard: 1, build: 1, care: 0 } : sh < 1.5 ? { food: 4, wood: 5, guard: 1, build: 1, care: 0 } : c.safe < 35 ? { food: 4, wood: 3, guard: 3, build: 1, care: 0 } : Object.assign({}, C.JOB_DEF);
    if (c.health < 45) J.care = 1; if (c.bq && sg >= 1.5) J.build = 2;
    c.jobs = J;
    c.gate = c.safe >= 45 && sg >= 2 && c.health >= 45 ? 'open' : 'closed';
    if (C.outAuto) C.outAuto(s);
  }
  C.autoPolicy = autoPolicy;

  // เริ่มนิคม: ของที่กลุ่มสะสมไว้เข้ายุ้งกับกองฟืนของนิคม ครัวเรือนเก็บไว้แค่พอใช้
  C.init = function (s, role, res) {
    const T0 = s.t;
    s.col = { since: T0, role, grain: 0, heat: 0, safe: 50, health: 60, order: 60, ration: 'full', jobs: Object.assign({}, C.JOB_DEF), gate: 'open', fest: 0, hist: [], bq: null };
    if (role === 'leader') { if (!s.leader) s.led.led = (s.led.led || 0) + 1; s.leader = true; } else s.leader = false;
    const Nh = G.needs(s), keepF = Math.min(s.res.food, Math.max(2, Nh.food * 2)), keepW = Math.min(s.res.fuel, Math.max(2, Nh.fuel * 2));
    s.col.grain = Math.max(0, s.res.food - keepF) + C.need(s) * 2; // ทุกครัวในนิคมเอาข้าวมารวมกัน
    s.col.heat = Math.max(0, s.res.fuel - keepW) + Math.max(2, C.heatNeed(s)) * 2;
    s.res.food = keepF; s.res.fuel = keepW;
    s.col.safe = clamp(Math.round(target(s).safe), 10, 90); s.col.health = clamp(Math.round(target(s).health), 10, 90); s.col.order = clamp(Math.round(target(s).order), 20, 90);
    if (role !== 'leader') autoPolicy(s);
    s.home.tier = 3;
    if (res) res.notes.push('จากนี้' + s.home.name + 'คือนิคม ของที่กลุ่มสะสมไว้ย้ายเข้ายุ้งฉางกับกองฟืนของนิคม บ้านของคุณได้ส่วนแบ่งทุกรอบดูแลกลุ่ม ส่วนบทบาทของคุณคือ' + C.ROLES[role].n);
    if (res) res.notes.push('เรือนของคุณสำรองเสบียงและฟืนไว้ได้เพียงพอสำหรับสองฤดู ส่วนที่เกินจากนี้จะถูกส่งไปสมทบเข้ายุ้งฉางและกองฟืนกลางของนิคมโดยอัตโนมัติ');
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
    const safe = 35 + (bld(s, 'wall') ? 20 : 0) + (C.ok(s, 'watch') ? 15 : 0) + (C.guardSafe ? C.guardSafe(s) : Math.min(20, C.crew(s).guard * 2)) + (c.role === 'guard' ? 10 : 0)
      + (bld(s, 'ditch') ? 6 : 0) + (C.ok(s, 'bell') ? 5 : 0) + (C.ok(s, 'gatehouse') ? 8 : 0) + (C.ok(s, 'forge') ? 4 : 0)
      + Math.min(10, Math.floor(P / 4)) - Math.min(15, Math.floor(Math.max(0, P - 40) / 4)) + ward + (c.gate === 'open' ? -10 : 5) + (T >= 4 ? 5 : 0)
      - (s.flags.marked ? 10 : 0) - (s.flags.traderenemy ? 10 : 0) - (s.flags.huntedbykin ? 10 : 0) + (s.flags.jammer ? 5 : 0);
    const cap = C.cap(s), crowd = P > cap ? Math.min(20, Math.floor((P - cap) / 2)) : 0; // คนเกินที่นอน แออัดจนป่วยง่าย
    const city = Math.min(12, Math.floor(Math.max(0, P - 40) / 8)); // คนอยู่รวมกันมาก โรคติดต่อกันง่ายแม้มีที่นอนพอ
    const health = 55 + Math.min(15, C.crew(s).care * 2) + (C.ok(s, 'healer') ? 15 : 0) + (bld(s, 'filter') ? 10 : 0) + (c.role === 'healer' ? 10 : 0) - crowd - city + (C.ok(s, 'well') ? 6 : 0) + (C.ok(s, 'infirmary') ? 8 : 0)
      - (sg < 1 ? 15 : 0) - (c.heat <= 0 && C.heatNeed(s) > 0 ? 10 : 0) + (s.t >= 408 ? 5 : 0) - (c.ration === 'strict' ? 10 : 0);
    const order = 45 + ({ full: 10, lean: -5, strict: -20 })[c.ration] + (sg >= 2 ? 5 : sg < 1 ? -15 : 0) + (c.role === 'teacher' ? 5 : 0)
      + (c.role === 'leader' ? s.group.trust * 4 : 0) + (bld(s, 'graves') ? 5 : 0) + (C.ok(s, 'school') ? 5 : 0) + (c.fest > s.t ? 10 : 0)
      + ((s.cult && s.cult.law === 'voice') ? 5 : 0) + ((s.cult && s.cult.food === 'equal') ? 5 : 0)
      + (C.ok(s, 'market') ? 5 : 0) + (C.ok(s, 'archive') ? 6 : 0) + (bld(s, 'hall') ? 10 : 0);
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
    const crew = C.crew(s), wk = C.workers(s);
    rate *= (.6 + .4 * c.health / 100) * (.8 + .2 * c.order / 100) * (s.act === 3 ? .85 : 1) * (C.ok(s, 'workshop') ? 1.05 : 1) * (C.ok(s, 'forge') ? 1.03 : 1);
    // องก์ 3: นิคมมนุษย์ทำไร่ไกลจากรั้วไม่ได้ เพราะคนล่ามนุษย์ซุ่มอยู่รอบนอก เวรยามที่คุมแรงงานไว้ช่วยได้ครึ่งหนึ่ง
    if (s.t >= 624 && G.isKin(s, 'rimmen')) rate *= 1 - .25 * (crew.guard >= wk * .15 ? .5 : 1) * (C.ok(s, 'innerfields') ? .7 : 1);
    // นิคมยิ่งใหญ่ ยิ่งต้องเดินไปหาอาหารไกลขึ้น สัตว์และของป่ารอบนิคมร่อยหรอ (เกินสี่สิบคน ผลผลิตต่อคนลดลง สูงสุดหนึ่งในสี่)
    // สิ่งปลูกสร้างที่ผลิตอาหารเอง (แปลงเห็ด คอกสัตว์ ไร่ในแนวกำแพง) จึงเป็นสิ่งที่นิคมใหญ่ต้องพึ่ง
    rate *= 1 - Math.min(.25, Math.max(0, P - 40) / 240);
    let prod = crew.food * rate * 3.15 * (C.inMul || 1) * (.8 + .1 * (d6(s) - 1)) + (C.ok(s, 'field') ? 2 : 0) + (c.role === 'hunter' ? 2 : 0) + (C.ok(s, 'smokehouse') ? 1 : 0) + (C.ok(s, 'pens') ? 2 : 0) + (C.ok(s, 'innerfields') ? 3 : 0);
    prod = Math.max(0, Math.round(prod));
    const need = C.need(s);
    c.grain += prod - need;
    let starved = false;
    if (c.grain < 0) { starved = true; c.grain = 0; }
    // ยุ้งเต็ม ส่วนที่เกินเน่าหรือถูกหนูกิน (ผู้ดูแลคลังช่วยได้ครึ่งหนึ่ง)
    // 30 ธ.ค. ข้าวในคลังไม่อยู่นิ่ง หนู มอด และความชื้นกินไปทุกฤดู ยุ้งที่สร้างดีและผู้ดูแลคลังช่วยลดได้
    if (c.grain > 0) c.grain -= Math.floor(c.grain * (C.ok(s, 'granary') ? .03 : .06) * (c.role === 'keeper' ? .5 : 1));
    const gcap = C.granaryCap(s);
    if (c.grain > gcap) { const rot = Math.ceil((c.grain - gcap) * (c.role === 'keeper' ? .5 : 1) * (C.ok(s, 'granary') ? .5 : 1)); c.grain -= rot; if (rot >= 2) res.notes.push('ข้าวในยุ้งของนิคมล้นจนเน่าไป ' + rot + ' ส่วน'); }
    // ฟืน
    let wrate = .17 * 5.1 * (C.ok(s, 'workshop') ? 1.05 : 1) * (C.ok(s, 'forge') ? 1.03 : 1);
    const dep = G.pk(s) === 'blackforest' || G.hasAd(s, 'coal') || G.hasAd(s, 'peat') ? 0 : Math.min(3, Math.floor((s.t - (s.home.founded || s.t)) / 72));
    wrate *= 1 - .1 * dep;
    const hprod = Math.max(0, Math.round(crew.wood * wrate * (C.inMul || 1) * (.8 + .1 * (d6(s) - 1)) + (G.hasAd(s, 'coal') ? 2 : 0) + (c.role === 'guard' ? 0 : 0)));
    const hneed = C.heatNeed(s);
    c.heat += hprod - hneed;
    let froze = false;
    if (c.heat < 0) { froze = hneed > 0; c.heat = 0; }
    const wcap = C.woodCap(s); if (c.heat > wcap) c.heat = wcap;
    if (C.outSeason) { C.outSeason(s, res); if (c.heat > wcap) c.heat = wcap; }
    buildTick(s, res);
    // ค่าซ่อมแซมสิ่งปลูกสร้าง จ่ายไม่ไหวหลังหนึ่งทรุดพัง
    const up = C.upkeep(s);
    if (up.n) { const short = c.grain < up.grain || c.heat < up.heat; c.grain = Math.max(0, c.grain - up.grain); c.heat = Math.max(0, c.heat - up.heat); if (short) C.raze(s, null, res, 'upkeep'); }
    // ค่าเป้าแล้วขยับเข้าหาทีละหนึ่งในสาม
    const tg = target(s);
    c.safe = clamp(Math.round(c.safe + (tg.safe - c.safe) / 3), 0, 100);
    c.health = clamp(Math.round(c.health + (tg.health - c.health) / 3), 0, 100);
    c.order = clamp(Math.round(c.order + (tg.order - c.order) / 3), 0, 100);
    // คนเกิด คนมา คนตาย คนไป
    let dpop = 0;
    if (!starved && c.health >= 40 && C.seasons(s) >= 1 && R(s) < P * .012 * (P > C.cap(s) ? .3 : 1)) dpop += 1; // คนเกิดช้าลงเมื่อยุ้งพร่อง และเมื่อคนเกินที่นอน
    // คนแปลกหน้ามาขออยู่เมื่อมีที่นอน: นิคมรับได้ 30 คนบวกที่นอนของสิ่งปลูกสร้าง ยิ่งใกล้เต็ม ยิ่งมาน้อย (เดิมใช้เพดาน 90 คนตายตัว)
    if (c.gate === 'open' && c.safe >= 40 && C.seasons(s) >= 2 && C.heatSeasons(s) >= 1.5 && c.order >= 35 && R(s) < 1 - P / C.cap(s)) {
      const n = ri(s, 3) + (G.homeTier(s) >= 4 ? 1 : 0) + (C.ok(s, 'market') ? 1 : 0); if (n) { dpop += n; res.notes.push('มีคนแปลกหน้า ' + n + ' คนมาขออยู่ใน' + s.home.name); if (ri(s, 8) === 0) { res.notes.push('หนึ่งในผู้ลี้ภัยหน้าใหม่หลุดหัวเราะผิดที่ผิดจังหวะขึ้นมาตั้งแต่คืนแรก'); c.health = clamp(c.health - 8, 0, 100); } }
    }
    if (starved) { const n = Math.ceil(P * .08); dpop -= n; res.notes.push('ยุ้งฉางของนิคมว่าง คนในนิคม ' + n + ' คนต้องอดตายหรือทิ้งถิ่นหนีหายไปในรอบนี้'); c.order = clamp(c.order - 10, 0, 100); s.lack = s.lack || {}; s.lack.food = s.t; }
    if (froze) { const n = Math.ceil(P * .05); dpop -= n; res.notes.push('ฟืนของนิคมหมด คนแก่กับเด็ก ' + n + ' คนหนาวแข็งตายไม่ตื่นขึ้นมาอีกในเช้าที่อากาศเยือกแข็งที่สุด'); }
    if (c.health < 25) { const n = Math.ceil(P * .04 * (C.ok(s, 'infirmary') ? .5 : 1)); dpop -= n; res.notes.push('โรคลามไปทั่วนิคม คนป่วยตายไป ' + n + ' คน'); if (ri(s, 3) === 0) H().applyFx(s, 'expose', res); }
    if (c.order < 25) { const n = Math.ceil(P * .06 * (bld(s, 'hall') ? .5 : 1)); dpop -= n; res.notes.push('มีคน ' + n + ' คนแอบเก็บข้าวของหลบหนีออกจากนิคมไปกลางดึก เพราะหมดศรัทธาว่าที่นี่จะรอดพ้นความตายไปได้'); }
    if (dpop) { const b = s.group.size; s.group.size = Math.max(0, b + dpop); chip(res, 'size', s.group.size - b); }
    if (c.order < 15 && c.role === 'leader' && ri(s, 3) === 0) { s.leader = false; c.role = 'folk'; s.group.trust = clamp(s.group.trust - 2, -5, 5); res.notes.push('สภานิคมลงมติปลดคุณออกจากตำแหน่งผู้นำ ชาวนิคมหมดความยำเกรงและไม่ยอมฟังคำสั่งของคุณอีกต่อไป'); s.mem.push({ t: s.t, x: 'ถูกปลดจากตำแหน่งผู้นำนิคม' }); }
    // ส่วนแบ่งของครัวเรือน
    const Nh = G.needs(s);
    const k = ({ full: 1, lean: .75, strict: .5 })[c.ration];
    let fsh = Math.floor(Nh.food * k + .25), wsh = Math.floor(Nh.fuel * k + .25);
    if (starved) fsh = 0; if (froze) wsh = 0;
    // ยุ้งว่าง ชาวนิคมขอแบ่งจากทุกครัว บ้านของคุณเสียเท่าที่ต้องกินหนึ่งรอบ · ว่างสองฤดูติดกัน นิคมระส่ำจนบ้านทุกหลังถูกแย่งของจนหมด (23 ธ.ค. ตามที่ Non เคาะ)
    c.emptyRun = starved ? (c.emptyRun || 0) + 1 : 0; c.coldRun = froze ? (c.coldRun || 0) + 1 : 0;
    if (starved && s.res.food > 0) {
      if (c.emptyRun >= 2) { chip(res, 'food', -s.res.food); s.res.food = 0; c.order = clamp(c.order - 5, 0, 100); res.notes.push('ยุ้งฉางว่างเปล่ามาสองฤดูติดกัน ความอดอยากทำให้นิคมระส่ำระสายจนผู้คนกรูกันเข้าปล้นชิงอาหารตามทุกครัวเรือน เสบียงในบ้านของคุณถูกกวาดต้อนไปจนเกลี้ยง'); }
      else { const tk = Math.min(s.res.food, Math.ceil(Nh.food)); s.res.food -= tk; chip(res, 'food', -tk); res.notes.push('ชาวนิคมต่างพากันมาขอปันส่วนเสบียงจากทุกครัวเรือน บ้านของคุณจำต้องเจียดแบ่งออกไป ' + tk + ' ส่วน'); }
    }
    if (froze && s.res.fuel > 0) {
      if (c.coldRun >= 2) { chip(res, 'fuel', -s.res.fuel); s.res.fuel = 0; res.notes.push('กองฟืนของนิคมหมดสิ้นมาสองฤดูติดกัน ความหนาวเหน็บที่กัดกินจนสิ้นหวังผลักให้ผู้คนบุกเข้ารื้อค้นฟืนจากทุกหลังคาเรือน ฟืนในบ้านของคุณถูกขนย้ายไปจนไม่เหลือแม้แต่ท่อนเดียว'); }
      else { const tk = Math.min(s.res.fuel, Math.max(1, Math.ceil(Nh.fuel))); s.res.fuel -= tk; chip(res, 'fuel', -tk); res.notes.push('ชาวนิคมพากันมาขอปันส่วนฟืนจากทุกครัวเรือน บ้านของคุณจำต้องแบ่งฟืนออกไป ' + tk + ' ส่วน'); }
    }
    const wage = { food: (c.role === 'leader' ? 1 : 0) + (c.role === 'keeper' && C.seasons(s) >= 2 ? 1 : 0), fuel: c.role === 'guard' ? 1 : 0 };
    const half = s.t % 6 < 3;
    if (fsh + wage.food) { s.res.food += fsh + wage.food; chip(res, 'food', fsh + wage.food); }
    if (wsh + wage.fuel) { s.res.fuel += wsh + wage.fuel; chip(res, 'fuel', wsh + wage.fuel); }
    if (c.role === 'healer' && half) { s.res.med += 1; chip(res, 'med', 1); }
    if (c.role === 'teacher' && half && s.t < 408) { s.res.candle += 1; chip(res, 'candle', 1); }
    if (k < 1 && !starved) res.notes.push(k <= .5 ? 'นิคมบังคับใช้กฎปันส่วนอย่างโหดหิน บ้านของคุณจึงได้รับอาหารเหลือเพียงครึ่งส่วนเท่านั้น' : 'นิคมประกาศลดการปันส่วนลง บ้านของคุณได้รับอาหารเหลือเพียงสามในสี่ส่วน');
    c.hist.push({ t: s.t, p: G.pop(s), g: Math.round(C.seasons(s) * 10) / 10, sf: c.safe, hl: c.health, od: c.order }); if (c.hist.length > 40) c.hist.shift();
    // คนเหลือน้อยจนนิคมแตก
    if (G.pop(s) < 9) { C.dissolve(s, res); return; }
    council(s, res);
  };

  // งานของตัวละครเองในนิคม: แรงงานของคนอื่นไปเข้านิคม ครัวเรือนได้แค่สิ่งที่ตัวเองหา
  C.forage = function (s, y, g, F) {
    const c = s.col; if (!c || g < 1 || G.pcOld(s)) return; // คนแก่ไม่ออกไปทำงานกับคนอื่น (29 ธ.ค.)
    if (c.role === 'hunter' && (F === 'food' || F === 'mix')) y.food += 1;
    if (c.role === 'folk') { const k = F === 'mix' ? 'food' : F === 'light' ? 'candle' : F; y[k] = (y[k] || 0) + 1; }
  };

  // คำสั่งในเหตุการณ์ของนิคม: cgrain cheat csafe chealth corder ±N · col:บทบาท เริ่มนิคม · colleave ออกจากนิคม · colrole:บทบาท เปลี่ยนบทบาท · colfest:+เดือน
  C.fx = function (s, tok, res) {
    let m;
    if ((m = tok.match(/^col:(\w+)$/))) { if (!s.col && s.home && C.ROLES[m[1]]) C.init(s, m[1], res); return true; }
    if (tok === 'colleave') { if (s.home) C.leave(s, res); return true; }
    if ((m = tok.match(/^colrole:(\w+)$/))) { if (s.col && C.ROLES[m[1]]) { s.col.role = m[1]; if (m[1] === 'leader' && !s.leader) s.led.led = (s.led.led || 0) + 1; s.leader = m[1] === 'leader'; if (res) res.notes.push('ตอนนี้คุณเป็น' + C.ROLES[m[1]].n); } return true; }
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
