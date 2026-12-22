/* วันมหาวิปโยค : อาคานาและเวท (22 ธ.ค. 2026 ตามที่ Non สั่ง)
   แคนอนที่ใช้ (Astral Sea §อาคานา §กระบวนการเคลื่อนผ่านวิถีของอาคานา §ศาสตร์เวท):
   · รหัสขาวกับเขียวต้องวาดวงแหวนเวทและร่ายคาถา รหัสเหลืองขึ้นไปเปลี่ยนธาตุได้โดยไม่ต้องพึ่งวงแหวน
   · ทุกด่านที่ผ่านต้องจ่ายค่าผ่านทาง ผู้ไม่รู้ตัวถูกหักจากวิญญาณ ไข้มานาคือพันธะวิญญาณหลุดจากร่าง
   · การวนหาทางที่วิญญาณจ่ายไหว แยกนักเวทที่ตายด้วยวัยชราออกจากนักเวทที่ตายด้วยไข้มานา
   · ใช้อาคานามากเกินไปทำให้กลายพันธุ์และเสียสติ · เงินเป็นของแสลงของเวท (คำตัดสินแคนอนข้อ 31)
   กติกาในเกม:
   · ร่ายได้ต่อฤดู (สามเดือน) เท่ากับรหัส ขาว 1 เขียว 2 เหลือง 3 ส้ม 4 เกินจากนั้นเสียสติ 1 ต่อครั้ง
   · ทุกครั้งที่ร่าย ทอย 2d6 ถ้าได้ไม่เกิน แรงของเวท + ครั้งที่เกิน + 1 (ยังไม่ชำนาญ) ไข้มานาขึ้นหนึ่งระยะ
   · ชำนาญ = มีทักษะทฤษฎีมานา หรือความรู้ +2 ขึ้นไป หรือเคยฝึกกดอาคานาจนควบคุมได้ (f:controlled)
   · ร่ายเกินและทอยได้หนึ่งคู่ ร่างผิดรูปไปหนึ่งส่วน เลือดสูงสุดลดหนึ่ง ครบสามครั้งคือจุดจบ "ใช้อาคานาเกินกำลัง"
   · ในบ้านที่มีเครื่องรบกวนมานา (f:jammer) เวทใช้ไม่ได้ทั้งของคุณและของคนอื่น */
(function (G) {
  'use strict';
  const M = G.magic = {};

  // arc รหัสต่ำสุด · pw แรงของเวท · tags ป้ายในอีเวนต์ที่ช่วยให้ได้เปรียบ · daily ใช้เป็นเวทประจำฤดูได้
  M.SPELLS = {
    ringfire: { n: 'วงแหวนจุดไฟ', sc: 'เวทพื้นฐานของรหัสขาว', arc: 1, pw: 1, tags: [], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: เชื้อเพลิงที่ต้องใช้ลดลงหนึ่งหน่วย', d: 'วาดวงแหวนบนพื้นแล้วร่ายคาถาจนฟืนเปียกติดไฟและไหม้ได้นานขึ้น' },
    ringlight: { n: 'วงแหวนแสง', sc: 'เวทพื้นฐานของรหัสขาว', arc: 1, pw: 1, tags: ['dark'], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: ไม่ต้องใช้เทียน · ได้เปรียบในที่มืด', d: 'วงแหวนที่เรืองแสงสลัวพอให้นับวันและมองเห็นทางในความมืด' },
    sense: { n: 'คลื่นตรวจปฐพี', sc: 'ศาสตร์แห่งปฐพีและโลหะ', arc: 2, pw: 1, tags: ['wild', 'hunt'], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: ได้เสบียงเพิ่มหนึ่งหน่วย · ได้เปรียบในป่า ทุ่งหิมะ และตอนล่าสัตว์', d: 'ส่งแรงสั่นลงไปใต้ฝ่าเท้าจนรู้ตำแหน่งของทุกชีวิตที่อยู่บนดินหรือใต้หิมะ' },
    shard: { n: 'เศษเสี้ยวโลหิต', sc: 'ศาสตร์แห่งเวทโลหิต', arc: 2, pw: 2, tags: ['medic'],
      fx: 'ได้เปรียบเมื่อรักษาแผล · ปิดแผลตัวเองได้เมื่อคุณล้มลงที่ขอบเหว', d: 'แปรเลือดที่ไหลออกมาให้แข็งเป็นผลึกปิดปากแผล' },
    ward: { n: 'พิธีกรรมอาคมปกปักษ์', sc: 'เวทพิธีกรรม', arc: 2, pw: 2, tags: [], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: ความปลอดภัยเพิ่ม 15 · ต้องมีคนร่วมพิธีอย่างน้อยหนึ่งคน', d: 'พิธีที่ต้องมีผู้ร่วม วางอาคมรอบที่พักไว้ให้ทุกคนรู้ตัวก่อนภัยจะมาถึง' },
    mist: { n: 'สร้างสายหมอก', sc: 'ศาสตร์แห่งของเหลวและการสลาย', arc: 3, pw: 1, tags: ['hide'],
      fx: 'ได้เปรียบเมื่อซ่อนตัวหรือหนี', d: 'หมอกหนาทึบที่ไม่มีพิษ ใช้พรางตัวเมื่อถูกไล่ล่า' },
    flash: { n: 'ประกายแสง', sc: 'ศาสตร์แห่งแสง', arc: 3, pw: 1, tags: ['fight'],
      fx: 'ได้เปรียบเมื่อต้องสู้', d: 'แสงจ้าจากฝ่ามือในชั่วพริบตา ทำให้อีกฝ่ายตาพร่าก่อนคุณจะลงมือ' },
    ice: { n: 'ปืนพกน้ำแข็ง', sc: 'ศาสตร์แห่งของเหลวและการสลาย', arc: 3, pw: 2, tags: ['hunt', 'fight'],
      fx: 'ได้เปรียบเมื่อล่าสัตว์หรือสู้', d: 'ควบแน่นความชื้นในอากาศเป็นลิ่มน้ำแข็งแล้วยิงออกไป' },
    wall: { n: 'กำแพงปฐพี', sc: 'ศาสตร์แห่งปฐพีและโลหะ', arc: 4, pw: 2, tags: ['hide', 'house'],
      fx: 'ได้เปรียบเมื่อซ่อนตัว หนี หรือป้องกันที่พัก', d: 'เรียกกำแพงหินให้ผุดขึ้นจากดินเป็นที่กำบัง' },
    blaze: { n: 'เพลิงโหม', sc: 'ศาสตร์แห่งไฟและการเผาไหม้', arc: 4, pw: 3, tags: ['fight'],
      fx: 'ได้เปรียบเมื่อต้องสู้ แต่เป็นเวทที่หนักที่สุดที่คุณรู้', d: 'รวบรวมความร้อนไว้ในฝ่ามือแล้วพ่นออกไปเป็นคลื่นเพลิง' }
  };
  M.DAILY = { ringfire: 'ใช้วงแหวนจุดไฟทุกคืน', ringlight: 'ใช้วงแหวนแสงนับวัน', sense: 'ใช้คลื่นตรวจปฐพีหาของ', ward: 'ทำพิธีอาคมปกปักษ์รอบที่พัก' };
  M.CAP = [0, 1, 2, 3, 4];

  // สุ่มแยกจากลำดับสุ่มของเกม เพื่อให้เวทที่รู้ตอนเกิดไม่ไปเลื่อนเหตุการณ์อื่น
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const E = () => G._eng;
  const arc = s => (s.pc && s.pc.arc) || 0;
  M.cap = s => M.CAP[Math.min(4, arc(s))] || 0;
  M.knows = (s, id) => !!(s.mag && s.mag.sp.includes(id));
  M.list = s => (s.mag ? s.mag.sp : []).filter(id => M.SPELLS[id]);
  M.mastery = s => !!(E().has(s, 'mana') || s.flags.controlled || (s.pc.st.INT || 0) >= 2);
  M.jammed = s => !!(s.flags.jammer && s.home && s.place === s.home.place);
  M.banned = s => !!(s.mag && s.mag.ban && s.t < s.mag.ban);
  M.can = s => arc(s) >= 1 && !M.jammed(s) && !M.banned(s);
  const season = s => Math.floor(s.t / 3);
  M.used = s => (s.mag && s.mag.q === season(s)) ? s.mag.n : 0;

  /* ---------------------------------------------------------------- เกิดและทายาท */
  M.init = function (s, heir) {
    const r = rng((s.seed ^ 0x9E3779B9 ^ ((s.gen || 1) * 7919)) >>> 0);
    const a = arc(s), sp = [];
    const pk = L => { const c = L.filter(x => !sp.includes(x)); if (c.length) sp.push(c[Math.floor(r() * c.length)]); };
    const card = G.CARDS ? G.CARDS.find(c => c.id === s.pc.card) : null;
    const study = !!(card && (card.teach || []).some(t => t === 'mana' || t === 'learned')) || (s.pc.sk || []).includes('mana');
    if (a === 1 && r() < .65) pk(['ringfire', 'ringlight']);
    if (a >= 2) { pk(['ringfire', 'ringlight']); if (study || r() < .5) pk(['sense', 'shard', 'ward']); }
    if (a >= 3) { pk(['ringfire', 'ringlight']); pk(['sense', 'shard', 'ward']); pk(['mist', 'flash', 'ice']); }
    if (a >= 4) { pk(['sense', 'shard', 'ward']); pk(['wall', 'blaze']); }
    s.mag = { sp, daily: null, use: true, q: -1, n: 0, total: 0, over: 0, mut: 0, ban: 0, log: [] };
    if (heir) s.mag.inherited = 1;
    return s.mag;
  };
  M.ensure = s => { if (!s.mag) M.init(s); return s.mag; };

  /* ---------------------------------------------------------------- ค่าผ่านทาง */
  // ความเสี่ยงของการร่ายครั้งถัดไป: th คือเกณฑ์ของ 2d6 · p เป็นเปอร์เซ็นต์
  // เกณฑ์ th แปลงเป็นเปอร์เซ็นต์ · เวทที่ร่ายกลางเหตุการณ์คิดเต็ม · เวทประจำฤดูเตรียมทางไว้ล่วงหน้าจึงเบากว่าหนึ่งขั้น (Astral: ผู้ที่ทำสามขั้นแรกไว้ล่วงหน้า)
  // ร่ายเกินกำลังหนักขึ้นสองขั้นต่อครั้งที่เกิน
  const PCT = [0, 1, 3, 8, 17, 28, 42, 58, 72, 83, 92, 97, 100];
  M.risk = function (s, id, extra, daily) {
    const S = M.SPELLS[id]; if (!S) return { th: 0, p: 0, over: 0 };
    const n = M.used(s) + 1 + (extra || 0), over = Math.max(0, n - M.cap(s));
    const th = Math.max(0, S.pw - 1 + 2 * over + (M.mastery(s) ? 0 : 1) - (daily ? 1 : 0));
    return { th, p: PCT[Math.min(12, th)], over };
  };
  M.cast = function (s, id, res, why) {
    const S = M.SPELLS[id]; if (!S || !res) return;
    M.ensure(s);
    const q = season(s); if (s.mag.q !== q) { s.mag.q = q; s.mag.n = 0; }
    const rk = M.risk(s, id, 0, why === 'daily');
    s.mag.n += 1; s.mag.total += 1;
    s.mag.log.push({ t: s.t, id, why: why || '' }); if (s.mag.log.length > 40) s.mag.log.shift();
    res.notes = res.notes || [];
    const e = E(), r = e.d6(s) + e.d6(s), roll = G._h.R(s) * 100;
    if (rk.over) {
      s.mag.over += 1;
      res.notes.push('คุณใช้เวท' + S.n + 'เกินกำลังที่ร่างของคุณแบกไหวในฤดูนี้ ' + (rk.over > 1 ? 'หัวคุณปวดจนตาพร่า' : 'มือของคุณสั่นอยู่นานหลังจากนั้น'));
      e.mind(s, -1, res); if (s.pendingEnd) return;
      if (r === 2) {
        s.mag.mut += 1; s.pc.hpMax = Math.max(3, s.pc.hpMax - 1); s.pc.hp = Math.min(s.pc.hp, s.pc.hpMax);
        res.notes.push(['ผิวที่ฝ่ามือข้างที่ใช้ร่ายแข็งขึ้นเป็นเกล็ดสีเทา และไม่หายอีกเลย', 'นิ้วสองนิ้วของคุณงอเข้าหากันเองและเหยียดออกไม่ได้อีก', 'เส้นเลือดใต้ผิวแขนข้างนั้นเรืองแสงจาง ๆ ทุกครั้งที่คุณโกรธ'][Math.min(2, s.mag.mut - 1)] + ' (เลือดสูงสุดลดลงหนึ่ง)');
        if (s.mag.mut >= 3) { e.endWith(s, { cause: 'overarc' }); return; }
      }
    }
    if (roll < rk.p) {
      res.notes.push('ค่าผ่านทางของ' + S.n + 'ถูกหักจากวิญญาณของคุณโดยที่คุณไม่ทันรู้ตัว');
      e.feverUp(s, res);
    }
  };

  /* ---------------------------------------------------------------- เวทในอีเวนต์ */
  // เวทที่ให้ป้ายนั้นได้ เลือกเวทที่เบาที่สุดก่อน
  M.spellFor = function (s, tag) {
    if (!tag || !s.mag || !M.can(s)) return null;
    let best = null;
    for (const id of M.list(s)) { const S = M.SPELLS[id]; if (S.arc <= arc(s) && S.tags.includes(tag) && (!best || S.pw < M.SPELLS[best].pw)) best = id; }
    return best;
  };
  // ทางเลือกที่ต้องร่ายเวทเอง (ch.spell)
  M.lockWhy = function (s, id) {
    const S = M.SPELLS[id];
    if (arc(s) < 1) return 'ต้องมีอาคานาจึงจะใช้เวทได้';
    if (M.jammed(s)) return 'เครื่องรบกวนมานาในบ้านทำให้เวทเงียบ';
    if (M.banned(s)) return 'คุณสาบานว่าจะไม่ร่ายเวทจนกว่าจะครบปี';
    if (!M.knows(s, id)) return 'ต้องรู้เวท' + S.n;
    if (S.arc > arc(s)) return 'อาคานาของคุณต่ำเกินกว่าจะใช้เวท' + S.n;
    return '';
  };
  M.adv = (s, id) => 'ได้เปรียบเพราะคุณใช้เวท' + M.SPELLS[id].n;

  /* ---------------------------------------------------------------- เวทประจำฤดู */
  M.dailyOn = (s, id) => !!(s.mag && s.mag.daily === id && M.knows(s, id) && M.can(s) && M.SPELLS[id].arc <= arc(s) && (id !== 'ward' || G.compsAlive(s).some(c => c.age >= 10) || s.group.size > 0));
  // เรียกจากรอบดูแลกลุ่มหลังคิดของที่ต้องใช้แล้ว
  M.season = function (s, res) {
    const id = s.mag && s.mag.daily;
    if (!id || !M.dailyOn(s, id)) return;
    // ไม่ร่ายในฤดูที่เวทนั้นไม่ได้ช่วยอะไร (ไม่ต้องใช้ฟืนหรือไม่ต้องนับวัน)
    if (id === 'ringfire' || id === 'ringlight') { s.mag.daily = null; const base = G.needs(s); s.mag.daily = id; if ((id === 'ringfire' ? base.fuel : base.candle) <= 0) return; }
    if (id === 'sense') { s.res.food += 1; E().chip(res, 'food', 1); }
    res.notes.push({ ringfire: 'คุณวาดวงแหวนจุดไฟทุกคืน ฟืนชื้นติดไฟง่ายและไหม้ได้นานขึ้น', ringlight: 'วงแหวนแสงที่คุณวาดไว้เรืองพอให้นับวันได้โดยไม่ต้องจุดเทียน',
      sense: 'คลื่นตรวจปฐพีบอกตำแหน่งโพรงสัตว์และรากไม้ใต้หิมะ คุณได้เสบียงเพิ่ม', ward: 'คุณกับคนในกลุ่มทำพิธีอาคมปกปักษ์รอบที่พักทุกค่ำ' }[id]);
    M.cast(s, id, res, 'daily');
  };

  /* ---------------------------------------------------------------- ขอบเหว */
  M.brink = function (s, res) {
    if (!M.knows(s, 'shard') || arc(s) < 2 || !M.can(s)) return '';
    M.cast(s, 'shard', res, 'brink');
    return 'คุณกดฝ่ามือลงบนแผลแล้วร่ายเศษเสี้ยวโลหิต เลือดที่ไหลออกมาแข็งเป็นผลึกสีแดงคล้ำปิดปากแผลไว้ได้ทันก่อนคุณจะหมดสติ';
  };

  /* ---------------------------------------------------------------- ป้ายและโทเคน */
  M.tags = function (s, set) { if (s.flags && s.flags.silver) set.add('silver'); };
  M.tagSrc = function (s, tag) { if (tag === 'silver' && s.flags.silver) return 'ได้เปรียบเพราะคุณมีมีดเงิน'; return ''; };
  // spell:id เรียนเวท · spellany:รหัส เรียนเวทที่ยังไม่รู้ตามระดับ · cast:id จ่ายค่าผ่านทาง · magban:+เดือน · magdaily:off
  M.fx = function (s, tok, res) {
    let m;
    if ((m = tok.match(/^spell:(\w+)$/))) { learn(s, m[1], res); return true; }
    if ((m = tok.match(/^spellany:(\d)$/))) {
      if (arc(s) < 1) { if (res) res.notes.push('คุณดูจนจบแต่ไม่เห็นเส้นไหนเรืองเลย คนไร้อาคานามองไม่เห็นมานา'); return true; }
      const a = Math.min(arc(s), +m[1]), cand = Object.keys(M.SPELLS).filter(id => M.SPELLS[id].arc <= a && !M.knows(s, id));
      if (cand.length) learn(s, cand[(s.t + (s.mag ? s.mag.total : 0)) % cand.length], res); else if (res) res.notes.push('ไม่มีเวทอะไรในนั้นที่คุณยังไม่รู้');
      return true;
    }
    // infn:กุญแจ:เปอร์เซ็นต์ คนข้างกายคนนั้นติดไข้มานา (เข้าระบบผู้ติดโรคในกลุ่มของ systems.js)
    if ((m = tok.match(/^infn:(\w+):(\d+)$/))) {
      const c = s.comps.find(c => c.npc === m[1] && c.alive);
      if (c && !c.inf && G._h.R(s) * 100 < +m[2]) { c.inf = 1; c.infT = s.t; }
      return true;
    }
    if ((m = tok.match(/^cast:(\w+)$/))) { M.cast(s, m[1], res, 'event'); return true; }
    if ((m = tok.match(/^magban:\+(\d+)$/))) { M.ensure(s).ban = s.t + +m[1]; return true; }
    if (tok === 'magdaily:off') { M.ensure(s).daily = null; return true; }
    return false;
  };
  function learn(s, id, res) {
    const S = M.SPELLS[id]; if (!S) return;
    M.ensure(s);
    if (M.knows(s, id)) return;
    if (S.arc > arc(s)) { if (res) res.notes.push('คุณเข้าใจวิธีของ' + S.n + ' แต่อาคานาในตัวคุณยังแบกมันไม่ไหว'); return; }
    s.mag.sp.push(id);
    s.grown = s.grown || []; s.grown.push({ t: s.t, kind: 'spell', id });
    s.mem = s.mem || []; s.mem.push({ t: s.t, x: 'เรียนเวท' + S.n });
    if (res) res.notes.push('คุณรู้เวท' + S.n + 'แล้ว · ' + S.fx);
  }
  M.learn = learn;

  /* ---------------------------------------------------------------- พักทบทวน */
  // ฝึกเวทด้วยบทเรียน: ต้องมีอาคานาถึง และมีทางเรียน (ทักษะทฤษฎีมานา ตำรา ครู หรือเวทพื้นฐานที่ฝึกเองได้)
  M.offers = function (s) {
    if (arc(s) < 1 || !s.mag) return [];
    const src = !!(E().has(s, 'mana') || s.flags.books || s.flags.k6deal || s.flags.magteach || s.flags.grimoire);
    const out = [];
    for (const id of Object.keys(M.SPELLS)) {
      const S = M.SPELLS[id];
      if (M.knows(s, id) || S.arc > arc(s)) continue;
      if (S.arc >= 2 && !src) continue;
      out.push({ kind: 'spell', id, cost: 2 + S.arc + (src ? 0 : 1) });
      if (out.length >= 2) break;
    }
    return out;
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
