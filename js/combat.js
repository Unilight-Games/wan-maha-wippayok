/* คีรันนา วันมหาวิปโยค : ฉากต่อสู้ (ช่วงที่ 2 · 28 ธ.ค. 2026 ตามที่ Non สั่ง ข้อ 6 7)
   แกนจาก Kirana TTRPG แบบที่ Non เลือก "แกนหลัก": ทอย 2d6 + CV ปะทะ Parry หรือ Evade ของฝ่ายรับ (ฝ่ายรับเลือกทางที่ดีกว่าให้เอง)
   ตำแหน่งที่โดนดูจากผลรวมเต๋าโจมตี หัว 2 3 11 12 · แขนขวา 4 · ขาซ้าย 5 · ลำตัว 6 7 8 · ขาขวา 9 · แขนซ้าย 10
   [6,6] คือ Perfect Strike ความเสียหายสองเท่าและไม่หักเกราะ · [1,1] พลาดเสมอ
   ความเสียหาย = อาวุธ + Might (STR) − เกราะ · Toughness แยกตามอวัยวะ หมดแล้วอวัยวะนั้นบาดเจ็บ
     หัว: มึนหนึ่งตา · แขน: โจมตียากขึ้น · ขา: หนีและหลบยากขึ้น · ลำตัว: เลือดไหลทุกตา
   หนึ่งตาทำได้หนึ่งอย่าง: โจมตี (เล็งอวัยวะได้) · เล็ง · ตั้งรับ · ใช้ยา · ร่ายเวท · หนี
   ไม่มีการต่อสู้ใดฆ่าตัวละคร (กติกาของเกม): แพ้คือล้มลงเหลือเลือดหนึ่ง แล้วผลของภัยนั้นตามมาเต็ม */
(function (G) {
  'use strict';
  const E = G.EVENTS, S = G.sys;
  const H = () => G._h;
  const R = s => H().R(s), ri = (s, n) => H().ri(s, n), pick = (s, a) => H().pick(s, a);
  const C = G.COMBAT = {};
  const d6 = s => 1 + ri(s, 6);
  const alive = s => G.compsAlive(s);
  const fresh = (s, key, L) => {
    s.wtx = s.wtx || {}; const used = s.wtx[key] = s.wtx[key] || [];
    let idx = L.map((x, i) => i).filter(i => !used.includes(i)); if (!idx.length) { used.length = 0; idx = L.map((x, i) => i); }
    const i = idx[ri(s, idx.length)]; used.push(i); return L[i];
  };

  /* ---------------------------------------------------------------- อวัยวะ */
  C.PARTS = { head: 'หัว', torso: 'ลำตัว', rarm: 'แขนขวา', larm: 'แขนซ้าย', rleg: 'ขาขวา', lleg: 'ขาซ้าย' };
  C.loc = sum => (sum <= 3 || sum >= 11) ? 'head' : sum === 4 ? 'rarm' : sum === 5 ? 'lleg' : sum === 9 ? 'rleg' : sum === 10 ? 'larm' : 'torso';
  // กลุ่มเลขของการ Parry (กฎ Kirana): หัว 2,3,11,12 · แขนขวาและขาขวา 4,9 · แขนซ้ายและขาซ้าย 5,10 · ลำตัว 6,7,8
  C.grp = sum => (sum <= 3 || sum >= 11) ? 0 : (sum === 4 || sum === 9) ? 1 : (sum === 5 || sum === 10) ? 2 : 3;
  // Focus (Precise): ใช้ Swift Action ประกาศตำแหน่ง บวก CV ตาม Sight และตำแหน่งไม่เปลี่ยนตามเต๋า
  C.AIMS = ['torso', 'arm', 'leg', 'head'];
  const aimPart = (aim, sum, who) => {
    if (aim === 'head' || aim === 'torso') return aim;
    if (aim === 'arm' || aim === 'leg') { const a = aim === 'arm' ? ['rarm', 'larm'] : ['rleg', 'lleg']; const ok = a.filter(k => !(who && who.wd[k])); return (ok.length ? ok : a)[sum % 2]; }
    return C.loc(sum);
  };

  /* ---------------------------------------------------------------- ศัตรู */
  // hp เลือด · cv ตัวบวก CV · pd Parry Dice · rx Reflex · dm ความเสียหายอาวุธ · mt Might · ar เกราะ (ลำตัว) · tg Toughness ต่ออวัยวะ · td Toughness Damage เพิ่ม · brave ไม่หนี
  C.FOES = {
    wolfT: { n: 'หมาป่าสนธยา', hp: 3, cv: 2, pd: 0, rx: 2, dm: 1, mt: 1, ar: 0, tg: 1, beast: 1 },
    wolfD: { n: 'หมาป่าโลกันต์', hp: 2, cv: 1, pd: 0, rx: 1, dm: 1, mt: 1, ar: 0, tg: 1, beast: 1 },
    ripper: { n: 'ริปเปอร์ไร้ตา', hp: 8, cv: 2, pd: 0, rx: 0, dm: 2, mt: 1, ar: 1, tg: 3, td: 1, beast: 1, brave: 1 },
    bandit: { n: 'โจร', hp: 4, cv: 1, pd: 1, rx: 1, dm: 1, mt: 1, ar: 0, tg: 1 },
    boss: { n: 'หัวหน้าโจร', hp: 6, cv: 2, pd: 1, rx: 1, dm: 2, mt: 1, ar: 1, tg: 2, brave: 1 },
    tribe: { n: 'นักรบชนเผ่า', hp: 5, cv: 2, pd: 1, rx: 1, dm: 1, mt: 1, ar: 0, tg: 2 },
    warlord: { n: 'คนของขุนศึก', hp: 5, cv: 1, pd: 1, rx: 0, dm: 1, mt: 1, ar: 1, tg: 2 },
    starving: { n: 'คนหิวโหย', hp: 2, cv: 0, pd: 0, rx: 0, dm: 0, mt: 1, ar: 0, tg: 1 },
    smiler: { n: 'ผู้แสยะยิ้ม', hp: 6, cv: 2, pd: 0, rx: 1, dm: 1, mt: 2, ar: 0, tg: 2, brave: 1 },
    hunter: { n: 'นักล่าต่างเผ่า', hp: 5, cv: 2, pd: 1, rx: 1, dm: 2, mt: 1, ar: 1, tg: 2 },
    guard: { n: 'คนคุ้มกันพ่อค้า', hp: 5, cv: 2, pd: 1, rx: 0, dm: 1, mt: 1, ar: 1, tg: 2 },
    beastQ: { n: 'สัตว์ร้าย', hp: 7, cv: 2, pd: 0, rx: 1, dm: 2, mt: 1, ar: 1, tg: 3, td: 1, beast: 1, brave: 1 }
  };
  // ชุดศัตรูตามชนิดภัย · จำนวนเพิ่มตามขั้นของขบวนและองก์ (Non สั่ง ข้อ 9: คนยิ่งมาก ศัตรูยิ่งเยอะ)
  const scale = s => Math.floor(Math.max(0, G.WANDER ? G.WANDER.tier(s) : 0) / 2) + ((s.act || 1) >= 3 ? 1 : 0);
  C.ROSTER = {
    mon: s => { const b = G.ACTS && G.ACTS.beast ? G.ACTS.beast(s) : 'dire'; return b === 'ripper' ? ['ripper'] : Array(1 + ri(s, 2) + scale(s)).fill(b === 'twilight' ? 'wolfT' : 'wolfD'); },
    band: s => ['boss'].concat(Array(ri(s, 3) + scale(s)).fill('bandit')),
    tribe: s => Array(2 + ri(s, 2) + scale(s)).fill('tribe'),
    w0: s => Array(1 + ri(s, 2) + scale(s)).fill('warlord'),
    st: s => Array(2 + ri(s, 3)).fill('starving'),
    sm: s => Array(1 + (ri(s, 3) === 0 ? 1 : 0)).fill('smiler'),
    hunt: s => Array(1 + ri(s, 2) + scale(s)).fill('hunter'),
    amb: s => R(s) < .5 ? C.ROSTER.band(s) : C.ROSTER.mon(s),
    rob: s => Array(Math.max(2, s.shop ? Math.min(6, Math.ceil(s.shop.guards / 2)) : 2)).fill('guard'),
    qhunt: s => ['beastQ'],
    qreclaim: s => ['boss'].concat(Array(1 + ri(s, 2)).fill('bandit'))
  };
  const mkFoe = (s, k, i) => { const F = C.FOES[k], tg = {}; for (const p in C.PARTS) tg[p] = F.tg; return { k, n: F.n, hp: F.hp, max: F.hp, tg, wd: {}, up: true }; };

  /* ---------------------------------------------------------------- ผู้เล่นและพวกเดียวกัน */
  const st = (s, k) => (s.pc.st[k] || 0);
  // แรงในการต่อสู้: เลือดหนึ่งหน่วยเท่ากับแรงสองหน่วย คนที่สู้เป็นมีแรงเพิ่ม
  C.pool = s => s.pc.hp * 2 + (G.fighter(s) ? 2 : 0);
  C.poolMax = s => s.pc.hpMax * 2 + (G.fighter(s) ? 2 : 0);
  // ค่าจากสูตรของ Kirana (ปัดลง): Reflex = AGI/2 + 1 · Might = STR/2 + 1 · Sight = PER/2 + 1
  C.reflex = s => Math.floor(st(s, 'AGI') / 2) + 1;
  C.might = s => Math.max(0, Math.floor(st(s, 'STR') / 2) + 1);
  C.sight = s => Math.max(0, Math.floor(st(s, 'PER') / 2) + 1);
  C.ranged = s => !!s.flags.pistol;
  C.pcBonus = s => C.ranged(s) ? C.sight(s) : C.might(s); // Might กับอาวุธประชิด · Sight กับอาวุธระยะไกล
  C.pcWpn = s => s.flags.pistol ? 3 : s.flags.spear ? 3 : s.flags.weapon ? 2 : 1; // ความเสียหายของอาวุธ · มือเปล่าหรือไม้ท่อนแรกที่คว้าได้ 1
  C.pcPD = s => (G.fighter(s) ? 1 : 0) + (s.flags.spear ? 1 : 0); // Parry Dice: ฝึกการต่อสู้มา และด้ามหอกยาวใช้ปัด
  C.pcDice = s => G.veteran(s) ? 3 : 2; // Combat Dice: ผ่านศึกมามากทอยสามลูกแล้วเลือกสอง
  C.pcArmor = s => (s.flags.armor ? 1 : 0);
  C.pcTough = s => Math.max(1, Math.min(4, 2 + Math.floor((st(s, 'VIT') + st(s, 'STR')) / 3))); // Toughness ต่ออวัยวะ คงที่ตลอดชีวิต (กฎ Kirana)
  const allyOf = (s, c) => ({ n: c.name, rel: c.rel, hp: 4 + (c.sk && c.sk.includes('veteran') ? 2 : 0), max: 4, cv: ((c.sk || []).includes('fight') ? 1 : 0), pd: ((c.sk || []).includes('fight') ? 1 : 0), up: true, wd: {}, tg: { head: 1, torso: 2, rarm: 1, larm: 1, rleg: 1, lleg: 1 } });

  /* ---------------------------------------------------------------- เริ่มการต่อสู้ */
  // ctx: { kind: 'raid'|'amb'|'quest'|'rob', key, title } · ถูกเรียกจากภัยใน acts.js, เรื่องดักทาง และงานกับร้านใน wander.js
  C.queue = (s, ctx) => { s.fightQ = ctx; };
  C.start = s => {
    const ctx = s.fightQ || { kind: 'amb', key: 'amb' }; s.fightQ = null;
    const roster = (C.ROSTER[ctx.key] || C.ROSTER.amb)(s).slice(0, 7);
    const tg = {}; for (const p in C.PARTS) tg[p] = C.pcTough(s);
    // วัยชรา (30 ธ.ค. Non เคาะ): ผู้ใหญ่ข้างกายที่ยังแข็งแรงก้าวออกมารับหน้าแทน ถึงไม่มีทักษะต่อสู้ก็ตาม · คนชราข้างกายไม่ถูกดึงออกมาสู้
    const old = G.pcOld && G.pcOld(s), fit = c => G.compAdult(s, c) && !(G.compOld && G.compOld(s, c));
    const allies = (old ? alive(s).filter(fit).sort((a, b) => ((b.sk || []).includes('fight') ? 1 : 0) - ((a.sk || []).includes('fight') ? 1 : 0)).slice(0, 3) : alive(s).filter(c => fit(c) && ((c.sk || []).includes('fight') || c.kind === 'partner')).slice(0, 2)).map(c => allyOf(s, c));
    // คนในกลุ่มที่ยังแข็งแรงช่วยกันถือไม้ถือมีด (คนทุก 3 คนออกมาสู้ 1 คน ไม่เกิน 3)
    for (let i = 0, n = Math.min(3, Math.floor((s.group ? s.group.size : 0) / 3)); i < n; i++) allies.push({ n: 'คนในกลุ่ม', hp: 3, max: 3, cv: 0, pd: 0, up: true, wd: {}, tg: { head: 1, torso: 1, rarm: 1, larm: 1, rleg: 1, lleg: 1 }, gen: 1 });
    const pool0 = old ? Math.max(2, Math.ceil(C.pool(s) * .75)) : C.pool(s);
    s.fight = { ctx, foes: roster.map((k, i) => mkFoe(s, k, i)), allies, pc: { hp: pool0, start: pool0, tg, wd: {}, sw: 1, pre: 0, aim: null, stun: 0 }, round: 1, log: [], done: null, used: {}, tgt: 0, pdef: 0 };
    C.say(s, fresh(s, 'cb_scene', C.SCENE) + ' ' + fresh(s, 'cb_open_' + ctx.key, C.OPEN[ctx.key] || C.OPEN.amb));
    if (old) { const fa = s.fight.allies.filter(x => !x.gen); C.say(s, fa.length ? G.andList(fa.map(x => x.n)) + TXT.oldStand : TXT.oldAlone); }
    return s.fight;
  };
  // ข้อความต่อสู้ตามฤดู (30 ธ.ค. ตรวจพบ: หลังแสงแรกยังเขียนว่าฟ้ามืดไร้ดาวและหิมะสาดแม้ในหน้าร้อน)
  // ก่อนเดือน 408 ใช้ข้อความเดิมทั้งหมด · หลังจากนั้นฟ้าไม่ได้มืดถาวรอีก · หน้าร้อน (เดือนที่ 4 ถึง 9 ของปี) ไม่มีหิมะ
  C.warm = s => s.t >= 408 && s.t % 12 >= 3 && s.t % 12 < 9 && G.pk(s) !== 'sea';
  C.AFTER = [
    ['ท้องฟ้าเบื้องบนดำมืดไร้แสงดาว เหมือนทุกคืนวันนับตั้งแต่วันฟ้าดับ', 'เมฆหนาเคลื่อนเข้าบังดวงจันทร์จนทั่วทั้งลานมืดลงในพริบตา เหลือเพียงแสงจากกองไฟที่ใกล้จะมอด']
  ];
  C.WARM = [
    ['หิมะสาดซัดลงมาหนักจนม่านสีขาวบังสายตาไปหมด มองออกไปได้ไม่เกินสิบก้าว', 'ฝนห่าใหญ่เทลงมาจนม่านน้ำบังสายตาไปหมด มองออกไปได้ไม่เกินสิบก้าว'],
    ['คืนนั้นลมหนาวหยุดพัดสนิท รอบข้างเงียบกริบจนได้ยินเสียงลมหายใจของตัวเองชัดเจน', 'คืนนั้นอากาศอบอ้าวจนลมไม่พัดสักนิด รอบข้างเงียบกริบจนได้ยินเสียงลมหายใจของตัวเองชัดเจน'],
    ['เกล็ดน้ำแข็งเกาะพอกหนาไปตามเต็นท์ ลังไม้ และอาวุธทุกชิ้นในค่าย', 'หมอกยามรุ่งสางลอยต่ำเกาะเป็นหยดน้ำไปตามเต็นท์ ลังไม้ และอาวุธทุกชิ้นในค่าย'],
    ['ลมหนาวกรีดเสียงหวีดหวิวลอดผ่านซากตึกพังรอบตัวไม่ยอมหยุด', 'ลมร้อนพัดหวีดหวิวลอดผ่านซากตึกพังรอบตัว พาฝุ่นแห้งปลิวเข้าตาไม่ยอมหยุด'],
    ['กลิ่นสาบสางโชยมากับลมหนาว', 'กลิ่นสาบสางโชยมากับลมร้อน'],
    ['รอยเท้าบนหิมะข้างหน้า', 'รอยเท้าบนโคลนข้างหน้า'],
    ['ผู้แสยะยิ้มยืนแข็งทื่ออยู่กลางลานหิมะ ไม่สะทกสะท้านต่อลมหนาวที่บาดผ่านร่างเปลือยครึ่งท่อน', 'ผู้แสยะยิ้มยืนแข็งทื่ออยู่กลางลานดินแตกระแหง ไม่สะทกสะท้านต่อแมลงที่ตอมแผลเปิดบนร่างเปลือยครึ่งท่อน'],
    ['ล้มคว่ำลงไปกองกับหิมะ', 'ล้มคว่ำลงไปกองกับพื้นดิน'],
    ['คมอาวุธของคุณจึงสับจมลงบนกองหิมะเปล่า', 'คมอาวุธของคุณจึงสับลงบนพื้นดินเปล่า'],
    ['คุณทิ้งตัวกลิ้งหลบไปบนพื้นหิมะเย็นเฉียบ', 'คุณทิ้งตัวกลิ้งหลบไปบนพื้นดินที่แข็งกระด้าง'],
    ['ขาของพวกมันจมลึกไปในหิมะ', 'ขาของพวกมันจมลึกลงไปในดิน'],
    ['เท้าของคุณจมฮวบลงในกองหิมะลึกจนดึงขาไม่ออก', 'เท้าของคุณจมฮวบลงในหล่มโคลนจนดึงขาไม่ออก'],
    ['ภาพสุดท้ายที่พร่าเลือนคือหิมะสีขาวที่ถูกย้อมจนแดงฉาน', 'ภาพสุดท้ายที่พร่าเลือนคือยอดหญ้าที่ถูกย้อมจนแดงฉาน'],
    ['ก่อนฟุบหน้าจมลงไปในกองหิมะ', 'ก่อนฟุบหน้าลงไปกับพื้นดิน'],
    ['ปล่อยให้หิมะกลบไป', 'ปล่อยให้แมลงวันรุมตอม'],
    ['ตกอยู่บนหิมะ', 'ตกอยู่บนพื้นหญ้า'],
    ['หลุดมือตกจมอยู่ในหิมะ', 'หลุดมือตกปักอยู่ในดิน'],
    ['กระจัดกระจายอยู่บนพื้นหิมะ', 'กระจัดกระจายอยู่บนพื้นหญ้า'],
    ['ทิ้งทางเลือดสีแดงเข้มลากยาวตัดผ่านพื้นหิมะ', 'ทิ้งทางเลือดสีแดงเข้มลากยาวตัดผ่านพื้นหญ้า'],
    ['เลือดซึมเปื้อนหิมะ', 'เลือดซึมลงดิน'],
    ['เมื่อฝุ่นหิมะจางลง', 'เมื่อฝุ่นดินจางลง'],
    ['บนพื้นหิมะที่แดงฉาน', 'บนพื้นหญ้าที่แดงฉาน']
  ];
  C.season = (s, t) => { if (!t || s.t < 408) return t; for (const [a, b] of C.AFTER) t = t.split(a).join(b); if (C.warm(s)) for (const [a, b] of C.WARM) t = t.split(a).join(b); return t; };
  C.say = (s, t) => { const f = s.fight; if (!f || !t) return; t = C.season(s, t); f.log.push(t); if (f.log.length > 40) f.log.shift(); };
  C.foesUp = f => f.foes.filter(x => x.up);

  /* ---------------------------------------------------------------- การทอย (กฎ Kirana TTRPG) */
  // Attack Roll: ทอย Combat Dice แล้วเลือกสองลูก ผลรวมคือ CV และบอกตำแหน่ง หน้าเหมือนกันคือ Perfect Strike
  // Parry: ทอย (2 + Parry Dice)d6 สูงสุด 4 ลูก เลือกสองลูก สำเร็จเมื่อผลรวมอยู่กลุ่มเดียวกับเลขที่ผู้โจมตีทอยได้ ไม่ขึ้นกับ CV
  //        ใช้กับการยิงได้แบบ Parry Disadvantage คือทอย 2d6 เปล่าและต้องได้ Perfect Parry เท่านั้น
  // Evade: 2d6 + Reflex ถึง CV ของผู้โจมตีคือหลบได้ · ใช้กับการโจมตีระยะประชิดติด Disadvantage (3d6 เก็บสองลูกต่ำสุด)
  // Perfect Parry / Perfect Evade: ผลรวมสองลูกเท่ากับผลรวมสองลูกของผู้โจมตี ป้องกันได้เสมอ และได้ Instant Action หนึ่งครั้ง (รอบละครั้ง)
  // ฝ่ายรับเลือกว่าจะ Parry หรือ Evade หลังเห็นผลทอยโจมตี
  const sums2 = [], low3 = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) sums2.push(a + b);
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { const d = [a, b, c].sort((x, y) => x - y); low3.push(d[0] + d[1]); }
  const PAR = {}; // PAR[n][a] = โอกาส Parry สำเร็จเมื่อทอย n ลูกและผู้โจมตีทอยได้ a
  for (const n of [2, 3, 4]) {
    PAR[n] = {}; const tot = Math.pow(6, n);
    for (let a = 2; a <= 12; a++) {
      let ok = 0;
      for (let k = 0; k < tot; k++) { const d = []; let x = k; for (let i = 0; i < n; i++) { d.push(1 + x % 6); x = Math.floor(x / 6); }
        let hit = false; for (let i = 0; i < n && !hit; i++) for (let j = i + 1; j < n; j++) if (C.grp(d[i] + d[j]) === C.grp(a)) { hit = true; break; } if (hit) ok++; }
      PAR[n][a] = ok / tot;
    }
  }
  const pParry = (a, pd, ranged) => ranged ? sums2.filter(x => x === a).length / 36 : PAR[Math.min(4, 2 + pd)][a];
  const pEvade = (a, cv, rx, dis) => { const L = dis ? low3 : sums2; return L.filter(x => x + rx >= cv || x === a).length / L.length; };
  // โอกาสที่การโจมตีหนึ่งครั้งจะเข้าเป้า เมื่อรู้ผลรวมของสองลูกแล้ว (ฝ่ายรับเลือกทางที่ดีกว่า)
  const pHitSum = (a, mod, D) => 1 - Math.max(pParry(a, D.pd, D.ranged), pEvade(a, a + mod, D.rx, !D.ranged || D.leg));
  // ทอยเต๋าโจมตี: n ลูก · adv ผู้โจมตีเลือก · dis ฝ่ายรับเลือก (ถ้ามีทั้งสองอย่างหักล้างกัน)
  const attackDice = (s, n, adv, dis, mod, D) => {
    if (adv && dis) adv = dis = false;
    const d = []; for (let i = 0; i < n + (adv || dis ? 1 : 0); i++) d.push(d6(s));
    if (d.length === 2) return d;
    let best = null, bv = 0;
    for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) {
      const a = d[i] + d[j], v = pHitSum(a, mod, D) + (d[i] === d[j] ? .05 : 0);
      if (!best || (dis ? v < bv : v > bv)) { best = [d[i], d[j]]; bv = v; }
    }
    return best;
  };
  // ฝ่ายรับทอยจริง · คืน { ok, perfect, how }
  const defend = (s, a, cv, D) => {
    const pp = pParry(a, D.pd, D.ranged), pe = pEvade(a, cv, D.rx, !D.ranged || D.leg);
    if (pp >= pe) {
      if (D.ranged) { const x = d6(s) + d6(s); return { ok: x === a, perfect: x === a, how: 'parry' }; }
      const n = Math.min(4, 2 + D.pd), d = []; for (let i = 0; i < n; i++) d.push(d6(s));
      let ok = false, perfect = false;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const x = d[i] + d[j]; if (x === a) perfect = true; if (C.grp(x) === C.grp(a)) ok = true; }
      return { ok, perfect, how: 'parry' };
    }
    const dis = !D.ranged || D.leg; let d = [d6(s), d6(s)];
    if (dis) { d.push(d6(s)); d.sort((x, y) => x - y); d = d.slice(0, 2); }
    const x = d[0] + d[1];
    return { ok: x === a || x + D.rx >= cv, perfect: x === a, how: 'evade' };
  };
  // โอกาสโดนที่แสดงบนปุ่ม · นับครบทุกหน้าเต๋า
  C.hitPct = (n, mod, D) => {
    let tot = 0, hit = 0;
    const L = []; const N = Math.pow(6, n);
    for (let k = 0; k < N; k++) { const d = []; let x = k; for (let i = 0; i < n; i++) { d.push(1 + x % 6); x = Math.floor(x / 6); } L.push(d); }
    for (const d of L) { let bv = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) bv = Math.max(bv, pHitSum(d[i] + d[j], mod, D)); hit += bv; tot++; }
    return Math.round(hit / tot * 100);
  };
  C.foeDef = (foe) => { const F = C.FOES[foe.k]; return { pd: F.pd, rx: F.rx, leg: !!(foe.wd.rleg || foe.wd.lleg) }; };
  C.pcDef = (s, P) => ({ pd: C.pcPD(s), rx: C.reflex(s), leg: legHurt(P), ranged: false });
  // ผลของการโดน: ความเสียหายหักเกราะของส่วนนั้นก่อน · เหลือเกินศูนย์ Toughness ของส่วนนั้นลด 1 (บวก Toughness Damage ของอาวุธ)
  const takeHit = (who, part, raw, armor, td) => {
    const dmg = Math.max(0, raw - armor);
    if (dmg <= 0) return { dmg: 0, broke: false };
    who.tg[part] = (who.tg[part] || 0) - 1 - (td || 0);
    let broke = false; if (who.tg[part] <= 0 && !who.wd[part]) { who.wd[part] = 1; broke = true; }
    return { dmg, broke };
  };
  const armHurt = w => (w.wd.rarm ? 1 : 0) + (w.wd.larm ? 1 : 0);
  const legHurt = w => !!(w.wd.rleg || w.wd.lleg);

  /* ---------------------------------------------------------------- ตาของผู้เล่น */
  // หนึ่งตา = Swift Action 1 ครั้ง + Basic Action 1 ครั้ง (หรือร่ายเวทด้วย Cast Action)
  // a: focus|attack|med|spell|flee · focus รับ aim: torso|arm|leg|head (Focus Precise ใช้ Swift Action ไม่จบตา)
  // tim: จังหวะจากหน้าปัด 1 = ได้เปรียบ (ทอยเพิ่มหนึ่งลูก เลือกเอง) · 0 = ปกติ · −1 = เสียเปรียบ (ทอยเพิ่มหนึ่งลูก ฝ่ายรับเลือกให้)
  C.canAim = P => !P.aim && (P.pre || P.sw > 0);
  C.act = (s, a, t, aim, tim) => {
    const f = s.fight; if (!f || f.done) return;
    const P = f.pc; tim = tim || 0; aim = aim || 'any';
    if (P.stun) { P.stun = 0; P.sw = 1; P.aim = null; C.say(s, fresh(s, 'cb_stun', TXT.stun)); return C.enemyTurn(s); }
    if (a === 'focus') { // Swift Action: ประกาศตำแหน่งที่จะโจมตี ไม่จบตา
      if (!C.canAim(P) || !C.AIMS.includes(aim)) return;
      if (P.pre) P.pre = 0; else P.sw -= 1; P.aim = aim;
      C.say(s, fresh(s, 'cb_focus', TXT.focus).replace(/\{part\}/g, C.AIMN[aim])); return;
    }
    if (a === 'med') { // Swift Action: ไม่จบตา ยังโจมตีต่อได้
      if (s.res.med <= 0 || P.sw <= 0) return; s.res.med -= 1; P.sw -= 1; f.used.med = (f.used.med || 0) + 1;
      P.hp = Math.min(C.poolMax(s), P.hp + 3); P.bleed = 0; C.say(s, fresh(s, 'cb_med', TXT.med)); return;
    }
    if (a === 'attack') {
      const foe = f.foes[t] && f.foes[t].up ? f.foes[t] : C.foesUp(f)[0]; if (!foe) return C.check(s);
      const F = C.FOES[foe.k];
      aim = P.aim || 'any'; P.aim = null;
      const mod = (aim !== 'any' ? C.sight(s) : 0) - armHurt(P) - (G.pcOld && G.pcOld(s) ? 1 : 0); // วัยชรา: มือไม่แม่นเท่าเดิม (30 ธ.ค.)
      const D = Object.assign(C.foeDef(foe), { ranged: C.ranged(s) });
      const d = attackDice(s, C.pcDice(s), tim > 0, tim < 0, mod, D), sum = d[0] + d[1], perfect = d[0] === d[1];
      C.say(s, C.cvLine('คุณ', d, mod));
      const R0 = defend(s, sum, sum + mod, D);
      if (R0.ok) { C.say(s, fresh(s, R0.how === 'parry' ? 'cb_missp' : 'cb_misse', R0.how === 'parry' ? TXT.missP : TXT.missE).replace(/\{foe\}/g, foe.n)); }
      else {
        const part = aimPart(aim, sum, foe), bonus = C.pcBonus(s) * (perfect ? 2 : 1); // Perfect Strike: Might หรือ Sight คูณสอง
        let raw = C.pcWpn(s) + bonus; if (C.bane(s, foe)) raw *= 2; // แพ้ทาง: ความเสียหายคูณสอง
        const H0 = takeHit(foe, part, raw, part === 'torso' ? F.ar : 0, 0);
        foe.hp -= H0.dmg;
        C.say(s, hitLine(s, 'pc', null, foe, part, H0.dmg, perfect, H0.broke));
        if (H0.broke && part === 'head') foe.stun = 1;
        if (foe.hp <= 0) { foe.up = false; C.say(s, fresh(s, F.beast ? 'cb_killb' : 'cb_killp', F.beast ? TXT.killB : TXT.killP).replace(/\{foe\}/g, foe.n)); }
      }
    } else if (a === 'psi') {
      const id = aim, X = G.psi && G.psi.LIST[id]; if (!X || !X.cb || !G.psi.knows(s, id) || (X.once && f.used['psi_' + id])) return;
      f.used['psi_' + id] = 1; f.psiUse = (f.psiUse || []).concat(id);
      const foe = f.foes[t] && f.foes[t].up ? f.foes[t] : C.foesUp(f)[0], up = C.foesUp(f);
      const say = k => C.say(s, fresh(s, 'cb_psi_' + k, TXT['psi_' + k]).replace(/\{foe\}/g, foe ? foe.n : '').replace(/\{psi\}/g, X.n));
      const kill = x => { if (x.hp <= 0 && x.up) { x.up = false; C.say(s, fresh(s, C.FOES[x.k].beast ? 'cb_killb' : 'cb_killp', C.FOES[x.k].beast ? TXT.killB : TXT.killP).replace(/\{foe\}/g, x.n)); } };
      if (X.cb === 'fear' && foe) { foe.stun = 1; say('fear'); }
      else if (X.cb === 'bolts') { say('bolts'); for (let i = 0; i < 3; i++) { const x = C.foesUp(f); if (!x.length) break; const tg = foe && foe.up ? foe : pick(s, x); tg.hp -= 1; kill(tg); } }
      else if (X.cb === 'puppet' && foe && up.length > 1) { const other = pick(s, up.filter(x => x !== foe)), F = C.FOES[foe.k]; other.hp -= F.dm + F.mt; foe.stun = 1; say('puppet'); kill(other); }
      else if (X.cb === 'puppet' && foe) { foe.stun = 1; say('fear'); }
      else if (X.cb === 'blink') { say('blink'); f.done = 'fled'; return C.finishLog(s); }
      else if (X.cb === 'haste') { say('haste'); P.haste = 1; P.sw = 1; return; } // ได้ตาเพิ่มอีกหนึ่งตาทันที
      else if (X.cb === 'root') { say('root'); f.root = 1; }
      else if (X.cb === 'chord') { say('chord'); for (const x of up) { x.hp -= 1; kill(x); } if (C.foesUp(f).length && C.foesUp(f).every(x => !C.FOES[x.k].brave) && R(s) < .4) { for (const x of C.foesUp(f)) { x.up = false; x.fled = 1; } C.say(s, fresh(s, 'cb_rout', TXT.rout)); } }
      else if (X.cb === 'phase') { say('phase'); P.phase = 1; }
      else if (X.cb === 'grasp' && foe) { const d = 2 + ri(s, 3); foe.hp -= d; foe.stun = 1; say('grasp'); kill(foe); }
      if (C.check(s)) return;
    } else if (a === 'spell') {
      if (f.used.spell || !C.canSpell(s)) return; f.used.spell = 1;
      const foe = f.foes[t] && f.foes[t].up ? f.foes[t] : C.foesUp(f)[0];
      const dmg = 2 + ri(s, 3); foe.hp -= dmg; C.say(s, fresh(s, 'cb_spell', TXT.spell).replace(/\{foe\}/g, foe.n).replace(/\{spell\}/g, C.spellName(s)));
      if (foe.hp <= 0) { foe.up = false; C.say(s, fresh(s, 'cb_killp', TXT.killP).replace(/\{foe\}/g, foe.n)); }
    } else if (a === 'flee') {
      const up = C.foesUp(f).length; let d = [d6(s), d6(s)];
      if (legHurt(P)) { d.push(d6(s)); d.sort((x, y) => x - y); d = d.slice(0, 2); }
      if (d[0] + d[1] + st(s, 'AGI') + tim >= 7 + up) { f.done = 'fled'; C.say(s, fresh(s, 'cb_flee', TXT.flee)); return C.finishLog(s); }
      C.say(s, fresh(s, 'cb_fleefail', TXT.fleeFail));
    }
    if (P.haste && a !== 'psi') { P.haste = 0; return C.check(s); } // ตาที่ได้จากการบิดผันเวลา ศัตรูยังไม่ทันขยับ
    C.allyTurn(s);
    return C.enemyTurn(s);
  };
  C.AIMN = { torso: 'ลำตัว', arm: 'แขน', leg: 'ขา', head: 'หัว' };
  // บรรทัดผลทอย: ค่าที่ทอยได้คือ CV (ความแม่น) ตัวบวกจากการเล็งต่อท้าย
  C.cvLine = (who, d, mod) => who + 'ทอยได้ ' + d[0] + ' กับ ' + d[1] + ' · ความแม่น (CV) ' + (d[0] + d[1]) + (mod ? (mod > 0 ? ' +' : ' ') + mod + ' = ' + (d[0] + d[1] + mod) : '') + (d[0] === d[1] ? ' · Perfect Strike' : '');
  C.fleePct = s => { const f = s.fight, P = f.pc, need = 7 + C.foesUp(f).length - st(s, 'AGI'); const L = legHurt(P) ? low3 : sums2; return Math.round(100 * L.filter(x => x >= need).length / L.length); };
  C.bane = (s, foe) => !!(s.flags.silver && foe && foe.k === 'smiler'); // ผู้แสยะยิ้มแพ้ทางเงิน
  C.canSpell = s => !!(s.mag && s.mag.sp && s.mag.sp.length && !(G.magic && G.magic.jammed && G.magic.jammed(s)));
  C.spellName = s => { const id = s.mag && s.mag.sp && s.mag.sp[0]; return id && G.magic && G.magic.SPELLS[id] ? G.magic.SPELLS[id].n : 'เวท'; };

  /* ---------------------------------------------------------------- ตาของพวกเดียวกันและศัตรู */
  C.allyTurn = s => {
    const f = s.fight; if (!f || f.done) return;
    for (const A of f.allies.filter(x => x.up)) {
      const foe = pick(s, C.foesUp(f)); if (!foe) break; const F = C.FOES[foe.k];
      const D = Object.assign(C.foeDef(foe), { ranged: false }), mod = A.cv - armHurt(A);
      const d = attackDice(s, 2, false, false, mod, D), sum = d[0] + d[1], perfect = d[0] === d[1];
      if (defend(s, sum, sum + mod, D).ok) continue;
      const part = C.loc(sum), H0 = takeHit(foe, part, 1 + (perfect ? 2 : 1), part === 'torso' ? F.ar : 0, 0);
      foe.hp -= H0.dmg;
      C.say(s, hitLine(s, 'ally', A, foe, part, H0.dmg, false, false));
      if (foe.hp <= 0) { foe.up = false; C.say(s, fresh(s, F.beast ? 'cb_killb' : 'cb_killp', F.beast ? TXT.killB : TXT.killP).replace(/\{foe\}/g, foe.n)); }
    }
  };
  C.enemyTurn = s => {
    const f = s.fight; if (!f || f.done) return C.check(s);
    if (C.check(s)) return;
    const P = f.pc; f.pdef = 0;
    // ขวัญแตก: ศัตรูที่ไม่กล้าหาญหนีเมื่อพวกตัวเองล้มไปราวสองในห้า
    const up = C.foesUp(f), down = f.foes.length - up.length;
    if (down * 5 >= f.foes.length * 2 && up.length && up.every(x => !C.FOES[x.k].brave) && R(s) < .6) {
      for (const x of up) x.up = false, x.fled = 1;
      C.say(s, fresh(s, 'cb_rout', TXT.rout)); return C.check(s);
    }
    let onPc = 0; const cap = 1 + Math.floor(up.length / 3); // คนที่เข้าถึงตัวคุณได้ในตาเดียวมีจำกัด ที่เหลือติดพันกับคนอื่น
    const root = f.root, phase = P.phase; f.root = 0; P.phase = 0;
    for (const foe of up) {
      if (foe.stun) { foe.stun = 0; continue; }
      if (root && R(s) < .5) continue; // ถูกตรึงกับพื้น
      const F = C.FOES[foe.k];
      const targets = [{ w: 'pc' }].concat(f.allies.filter(x => x.up).map(x => ({ w: 'ally', a: x })));
      let T = (R(s) < .55 || targets.length === 1) && onPc < cap ? targets[0] : targets.length > 1 ? pick(s, targets.slice(1)) : targets[0];
      if (T.w === 'pc') { if (onPc >= cap) continue; onPc++; }
      const who = T.w === 'pc' ? P : T.a;
      const D = T.w === 'pc' ? C.pcDef(s, P) : { pd: who.pd || 0, rx: 1, leg: legHurt(who), ranged: false };
      const mod = F.cv - armHurt(foe), d = attackDice(s, 2, false, false, mod, D), sum = d[0] + d[1], perfect = d[0] === d[1];
      if (T.w === 'pc' && phase) { C.say(s, fresh(s, 'cb_psi_phasehit', TXT.psi_phasehit).replace(/\{foe\}/g, foe.n)); continue; }
      if (T.w === 'pc') C.say(s, C.cvLine(foe.n, d, mod));
      const R0 = defend(s, sum, sum + mod, D);
      if (R0.ok) {
        if (T.w === 'pc') {
          if (R0.perfect && !f.pdef) { f.pdef = 1; P.pre = 1; C.say(s, fresh(s, 'cb_pdef', TXT.pdef).replace(/\{foe\}/g, foe.n)); } // Instant Action: ได้เล็งฟรีหนึ่งครั้งในตาหน้า
          else C.say(s, fresh(s, R0.how === 'parry' ? 'cb_parry' : 'cb_evade', R0.how === 'parry' ? TXT.parry : TXT.evade).replace(/\{foe\}/g, foe.n));
        }
        continue;
      }
      const part = C.loc(sum), raw = F.dm + F.mt * (perfect ? 2 : 1);
      if (T.w === 'pc') {
        // โอบกอดความว่างเปล่า: ครั้งแรกที่จะล้มลง ความมืดคลุมตัวไว้
        if (G.psi && G.psi.knows(s, 'embrace') && !f.used.embrace && P.hp - Math.max(0, raw - (part === 'torso' ? C.pcArmor(s) : 0)) <= 1) { f.used.embrace = 1; f.psiUse = (f.psiUse || []).concat('embrace'); C.say(s, fresh(s, 'cb_psi_embrace', TXT.psi_embrace).replace(/\{foe\}/g, foe.n)); continue; }
        const H0 = takeHit(P, part, raw, part === 'torso' ? C.pcArmor(s) : 0, F.td);
        P.hp = Math.max(1, P.hp - H0.dmg);
        C.say(s, hitLine(s, 'foe', null, foe, part, H0.dmg, perfect, H0.broke));
        if (H0.broke && part === 'head') P.stun = 1;
        if (H0.broke && part === 'torso') P.bleed = 1;
        if (P.hp <= 1) { f.done = 'down'; C.say(s, fresh(s, 'cb_down', TXT.down)); return C.finishLog(s); }
      } else {
        const A = T.a, H0 = takeHit(A, part, raw, 0, F.td); A.hp -= H0.dmg;
        C.say(s, hitLine(s, 'foeAlly', A, foe, part, H0.dmg, perfect, false));
        if (A.hp <= 0) { A.up = false; C.say(s, fresh(s, 'cb_allydown', TXT.allyDown).replace(/\{who\}/g, A.n)); }
      }
    }
    if (P.bleed && !f.done) { P.hp = Math.max(1, P.hp - 1); C.say(s, fresh(s, 'cb_bleed', TXT.bleed)); if (P.hp <= 1) { f.done = 'down'; C.say(s, fresh(s, 'cb_down', TXT.down)); return C.finishLog(s); } }
    f.round++; P.sw = 1; P.aim = null;
    if (f.round > 12 && !f.done) { f.done = 'stalemate'; C.say(s, fresh(s, 'cb_stale', TXT.stale)); return C.finishLog(s); }
    return C.check(s);
  };
  C.check = s => {
    const f = s.fight; if (!f) return true; if (f.done) return true;
    if (!C.foesUp(f).length) { f.done = 'win'; C.say(s, fresh(s, 'cb_win_' + f.ctx.key, C.WIN[f.ctx.key] || TXT.win)); C.finishLog(s); return true; }
    return false;
  };
  C.finishLog = s => { const f = s.fight; f.tier = C.tierOf(s); return true; };
  // ผลของการต่อสู้แปลงเป็นระดับเดียวกับการทอย ok/mix/bad (ใช้กับภัย งาน และการปล้น)
  C.tierOf = s => { const f = s.fight; return f.done === 'win' ? (f.pc.start - f.pc.hp >= s.pc.hpMax ? 'mix' : 'ok') : f.done === 'fled' || f.done === 'stalemate' ? 'mix' : 'bad'; };
  // ปล่อยให้สัญชาตญาณพาไป: เล่นจนจบเองโดยไม่มีโบนัสจากหน้าปัด
  C.auto = s => {
    const f = s.fight; let g = 0;
    while (f && !f.done && g++ < 60) {
      const P = f.pc, up = C.foesUp(f).length;
      if (P.hp <= 3 && s.res.med > 0 && P.sw > 0 && !(f.used.med >= 2)) { C.act(s, 'med'); continue; }
      if (P.hp <= 4 && up >= 2 && !f.triedFlee) { f.triedFlee = 1; C.act(s, 'flee'); continue; }
      const t = f.foes.indexOf(C.foesUp(f)[0]);
      const ps = G.psi ? G.psi.combatList(s).filter(id => !f.used['psi_' + id] && G.psi.LIST[id].cb !== 'blink' && G.psi.LIST[id].cost === 'mp') : [];
      if (ps.length && !f.used.psiAuto) { f.used.psiAuto = 1; C.act(s, 'psi', t, ps[0]); continue; }
      if (C.canSpell(s) && !f.used.spell) C.act(s, 'spell', t);
      else { if (C.canAim(P)) C.act(s, 'focus', t, 'torso'); C.act(s, 'attack', t, null, 0); }
    }
  };
  // จบการต่อสู้: ใส่บาดแผลจริงลงตัวละคร (ไม่ต่ำกว่าเลือดหนึ่ง) แล้วส่งผลต่อให้ภัย งาน หรือร้าน
  C.end = (s, res) => {
    const f = s.fight; if (!f) return; if (!f.done) C.auto(s);
    // แรงที่เสียไประหว่างสู้คือฟกช้ำและหมดแรง ฟื้นเองหลังการต่อสู้
    const lost = Object.keys(f.pc.wd).length + (f.done === 'down' ? 1 : 0) + Math.floor(Math.max(0, f.pc.start - f.pc.hp) / 4); // แผลลึกทุกสี่หน่วยของแรงที่เสียไปกินเลือดจริงหนึ่ง // เลือดหายเฉพาะแผลจริง: อวัยวะที่ Toughness หมด และการล้มลง
    if (lost) { s._ev = 1; s._evRes = res; s._evFloor = 0; H().applyFx(s, 'hp-' + lost + ':' + (f.ctx.key === 'mon' || f.ctx.key === 'qhunt' ? 'wolves' : 'bandit'), res); s._ev = 0; s._evRes = null; }
    if (f.used.med) G._eng.chip(res, 'med', -f.used.med);
    s.battles = (s.battles || 0) + 1;
    for (const A of f.allies.filter(x => !x.gen)) { const c = alive(s).find(x => x.name === A.n); if (c) { c.touchT = s.t; if (!A.up) res.notes.push(G.tagName(c.rel, c.name) + ' ' + fresh(s, 'cb_allyhurt', TXT.allyHurt)); } }
    const tier = C.tierOf(s), ctx = f.ctx; s.fight = null;
    if (f.done === 'win' && ctx.kind !== 'rob') C.spoils(s, f.foes, res);
    C.slain(s, f.foes, res);
    if (f.done === 'win' && G.swalan && G.swalan.is(s)) G.swalan.fedFight(s, res);
    for (const id of f.psiUse || []) if (G.psi) G.psi.use(s, id, res); // ราคาของพลังจิตจ่ายหลังจบการต่อสู้
    if (ctx.kind === 'raid' && G.ACTS && G.ACTS.resolve) G.ACTS.resolve(s, ctx.key, tier, res);
    else if (ctx.kind === 'amb') C.ambEnd(s, tier, res);
    else if (ctx.kind === 'quest') H().applyFx(s, 'qdone:' + tier, res);
    else if (ctx.kind === 'rob') H().applyFx(s, 'shoprob:' + tier, res);
    return tier;
  };
  // ศัตรูที่ล้มลงอาจสิ้นใจจากบาดแผล (29 ธ.ค. Non สั่ง): เฉพาะโจรกับผู้แสยะยิ้ม นับรวมในชีวิตที่พรากไป
  // ล้มพอดีมีโอกาสรอด ยิ่งแผลลึกเกินแรงที่เหลือยิ่งตาย · ผู้แสยะยิ้มไม่ยอมแพ้จึงตายง่ายกว่า · หนีไปแล้วไม่นับ
  C.SLAIN_BASE = { bandit: .35, boss: .35, smiler: .55 };
  C.slain = (s, foes, res) => {
    const dead = foes.filter(x => !x.up && !x.fled && C.SLAIN_BASE[x.k] != null && R(s) < Math.min(.9, C.SLAIN_BASE[x.k] + .2 * Math.max(0, -x.hp)));
    if (!dead.length) return 0;
    s.led = s.led || {}; s.led.killed = (s.led.killed || 0) + dead.length;
    const sm = dead.filter(x => x.k === 'smiler').length, bd = dead.length - sm;
    if (bd) { res.notes.push(C.season(s, fresh(s, 'cb_slain_b', TXT.slainB)).replace(/\{n\}/g, bd === 1 ? 'โจรคนหนึ่ง' : 'โจร ' + bd + ' คน')); s.mem.push({ t: s.t, x: 'ฆ่าโจร ' + bd + ' คนระหว่างป้องกันตัว' }); }
    if (sm) { res.notes.push(C.season(s, fresh(s, 'cb_slain_s', TXT.slainS)).replace(/\{n\}/g, sm === 1 ? 'ผู้แสยะยิ้มตนนั้น' : 'ผู้แสยะยิ้มทั้ง ' + sm + ' ตน')); s.mem.push({ t: s.t, x: 'ปลิดชีพผู้แสยะยิ้ม ' + sm + ' ตน' }); }
    return dead.length;
  };
  C.ambEnd = (s, tier, res) => {
    if (tier === 'bad') { const k = pick(s, ['food', 'fuel', 'salv']); const n = Math.min(s.res[k], 2 + ri(s, 3)); if (n) H().applyFx(s, k + '-' + n, res); res.notes.push(fresh(s, 'cb_robbed', TXT.robbed)); }
  };

  // ของรางวัลเล็กน้อยจากศัตรูที่ล้มลง: เนื้อและหนังจากสัตว์ ของติดตัวจากคน
  C.SPOIL = {
    beast: ['wolfT', 'wolfD', 'ripper', 'beastQ'], man: ['bandit', 'boss', 'warlord', 'guard', 'hunter'],
    tribe: ['tribe'], starving: ['starving'], smiler: ['smiler']
  };
  C.spoils = (s, foes, res) => {
    const down = foes.filter(x => !x.up), got = { food: 0, salv: 0, med: 0, fuel: 0 }, cats = new Set();
    const catOf = k => Object.keys(C.SPOIL).find(c => C.SPOIL[c].includes(k));
    let blade = '';
    for (const x of down) {
      const c = catOf(x.k); if (!c) continue; cats.add(c);
      if (c === 'beast') { got.food += x.k === 'wolfD' ? 1 : 2; if (R(s) < .4) got.salv += 1; }
      else if (c === 'man') {
        if (R(s) < .5) got.salv += 1; if (R(s) < .2) got.med += 1; if (R(s) < .25) got.fuel += 1;
        if (!blade && !s.flags.weapon && (x.k === 'boss' || x.k === 'warlord') && R(s) < .2) blade = 'knife';
        if (!blade && !s.flags.spear && x.k === 'hunter' && R(s) < .12) blade = 'spear';
      }
      else if (c === 'tribe') { if (R(s) < .4) got.food += 1; if (R(s) < .4) got.salv += 1; }
      else if (c === 'starving') { if (R(s) < .2) got.salv += 1; }
      else if (c === 'smiler') { got.salv += 1 + ri(s, 2); if (R(s) < .25) got.med += 1; }
    }
    const fx = Object.keys(got).filter(k => got[k] > 0).map(k => k + '+' + Math.min(3, got[k]));
    if (blade === 'knife') fx.push('f:weapon'); if (blade === 'spear') fx.push('f:weapon f:spear');
    if (fx.length) H().applyFx(s, fx.join(' '), res);
    const c = cats.has('smiler') ? 'smiler' : cats.has('man') ? 'man' : cats.has('beast') ? 'beast' : cats.has('tribe') ? 'tribe' : cats.has('starving') ? 'starving' : null;
    if (!c) return;
    res.notes.push(C.season(s, fresh(s, 'cb_sp_' + c + (fx.length ? '' : '0'), fx.length ? TXT['sp_' + c] : TXT['sp_' + c + '0'])));
    if (blade) res.notes.push(C.season(s, fresh(s, 'cb_sp_' + blade, TXT['sp_' + blade])));
  };

  /* ---------------------------------------------------------------- ข้อความ */
  const hitLine = (s, who, A, foe, part, dmg, perfect, broke) => {
    const P = C.PARTS[part], sev = dmg <= 0 ? 'glance' : dmg >= 4 ? 'heavy' : 'hit';
    const L = who === 'pc' ? TXT['pc_' + sev] : who === 'ally' ? TXT['ally_' + sev] : who === 'foe' ? TXT['foe_' + sev] : TXT['foeAlly_' + sev];
    let t = fresh(s, 'cb_' + who + sev, L).replace(/\{foe\}/g, foe.n).replace(/\{part\}/g, P).replace(/\{who\}/g, A ? A.n : '');
    if (perfect) t = fresh(s, 'cb_perf', TXT.perfect) + ' ' + t;
    if (broke) t += ' ' + fresh(s, 'cb_broke_' + part, TXT['broke_' + (part.endsWith('arm') ? 'arm' : part.endsWith('leg') ? 'leg' : part)]).replace(/\{foe\}/g, who === 'pc' || who === 'ally' ? foe.n : 'คุณ');
    return t;
  };
  const TXT = C.TXT = {
    pc_hit: ['คุณตวัดอาวุธฟันเข้าที่{part}ของ{foe} เลือดสดพุ่งสาดตามแนวคม', 'คมอาวุธของคุณจมลึกเข้าไปใน{part}ของ{foe} แรงปะทะซัดมันเซถลาไปด้านหลัง', 'คุณแทงสวนเข้าใส่{part}ของ{foe}เต็มแรงก่อนที่มันจะทันยกอะไรขึ้นมาบัง', 'คุณฟาดเต็มกำลังเข้าที่{part}ของ{foe} เสียงกระดูกลั่นกรอบดังชัดฝ่าความมืด'],
    pc_heavy: ['คุณทิ้งน้ำหนักทั้งร่างลงไปในการฟันครั้งนี้ {part}ของ{foe}ฉีกยับแหลกเหลวคามือ', 'คุณฟันผ่าเข้าที่{part}ของ{foe}ลึกจนคมอาวุธงับติดกระดูก ต้องออกแรงสองมือกระชากกลับออกมา'],
    pc_glance: ['คุณฟันเข้าที่{part}ของ{foe}เต็มวง แต่หนังหนาและเกราะซับแรงไว้ได้เกือบหมด', 'คมอาวุธของคุณเฉือนครูดผ่าน{part}ของ{foe}ไปแค่ชั้นผิว'],
    ally_hit: ['{who}โถมตัวฟาดเข้าที่{part}ของ{foe}จากมุมอับด้านข้าง', '{who}ชิงจังหวะพุ่งแทงเข้าที่{part}ของ{foe}อย่างแม่นยำ', '{who}พุ่งกระแทกใส่{foe}เต็มแรงจนมันล้มคว่ำลงไปกองกับหิมะ'],
    ally_heavy: ['{who}ฟันจามเข้าที่{part}ของ{foe}เต็มกำลังจนมันแผดเสียงร้องลั่น'],
    ally_glance: ['{who}ฟันถากโดน{foe} แต่มันยังไม่สะเทือนพอจะหยุด'],
    foe_hit: ['{foe}ซัดเข้าที่{part}ของคุณเต็มแรง ความเจ็บแปลบแล่นริ้วขึ้นมาจนตาพร่ามัว', '{foe}ทะลวงเข้ามาประชิดตัวแล้วกรีดแผลเหวอะไว้ที่{part}ของคุณ', 'คุณยกมือขึ้นรับไม่ทัน {foe}กระแทกเข้าที่{part}ของคุณเต็มเหนี่ยว'],
    foe_heavy: ['{foe}ทุ่มน้ำหนักเข้าอัด{part}ของคุณเต็มแรงจนร่างกระเด็นไปกระแทกพื้นแข็ง', 'คมของ{foe}กรีดลึกเข้าที่{part}ของคุณ เลือดอุ่นทะลักซึมชุ่มเสื้อผ้าในพริบตา'],
    foe_glance: ['{foe}หวดโดน{part}ของคุณ แต่เสื้อผ้าหนาหลายชั้นช่วยซับแรงปะทะไว้ได้', '{foe}ฟาดเฉียด{part}ของคุณไปแค่ถากผิว'],
    foeAlly_hit: ['{foe}หวดเข้าที่{part}ของ{who}เต็มแรงจนเซถอยกรูด', '{foe}ฟาดสร้างแผลเลือดซึมไว้ที่{part}ของ{who}', '{who}ฝืนรับแรงกระแทกของ{foe}ไว้ด้วย{part}'],
    foeAlly_heavy: ['{foe}โถมทุ่มเข้าใส่{who}อย่างโหดเหี้ยมจนแทบทรุด'],
    foeAlly_glance: ['{foe}หวดถากตัว{who}ไปเพียงเฉียดผิว'],
    perfect: ['จังหวะนั้นคมกริบไร้ที่ติ', 'ทุกการเคลื่อนไหวรอบตัวพลันเชื่องช้าลงในชั่วพริบตา'],
    broke_head: ['{foe}มึนงงจนโงนเงนยืนแทบไม่อยู่'], broke_arm: ['แขนข้างนั้นของ{foe}ห้อยตกลงมาอย่างไร้เรี่ยวแรง'], broke_leg: ['ขาข้างนั้นของ{foe}พับทรุดลงจนต้องลากถูไปกับพื้น'], broke_torso: ['เลือดแดงฉานทะลักออกจากกลางลำตัวของ{foe}ไม่หยุด'],
    missP: ['{foe}ปัดป้องอาวุธของคุณพ้นตัวไปได้ทันควัน', 'อาวุธของคุณฟาดปะทะเข้ากับอาวุธของ{foe}เสียงดังสนั่น แรงสะท้านแล่นขึ้นแขนแต่คมอาวุธยังไม่ถึงเนื้อ', '{foe}ยกอาวุธขึ้นรับการฟาดของคุณไว้ได้ทัน ก่อนจะกระแทกสวนกลับมาจนคุณต้องเซถอยหลัง'],
    missE: ['{foe}เอี้ยวตัวหลบวูบ คมอาวุธของคุณจึงสับจมลงบนกองหิมะเปล่า', 'ความมืดทึบทำให้คุณกะระยะพลาด อาวุธฟาดวืดเฉียดร่าง{foe}ไปนิดเดียว', '{foe}เบี่ยงตัวหลบไปเพียงครึ่งก้าว คมอาวุธของคุณจึงวืดผ่านไปโดนแค่อากาศว่างเปล่า'],
    parry: ['คุณตวัดปัดการโจมตีของ{foe}พ้นตัวไปได้ทันท่วงที', 'คุณยกอาวุธขวางรับ{foe}ไว้ได้ทัน แรงกระแทกสั่นสะท้านขึ้นมาถึงข้อไหล่'],
    evade: ['คุณกระชากตัวหลบคมของ{foe}พ้นระยะมาได้แบบเส้นยาแดงผ่าแปด', 'คุณทิ้งตัวกลิ้งหลบไปบนพื้นหิมะเย็นเฉียบ ปลายอาวุธของ{foe}เฉียดใบหน้าคุณไปเพียงไม่กี่นิ้ว'],
    psi_fear: ['คุณใช้{psi}อัดภาพความกลัวที่ฝังลึกที่สุดในหัวของ{foe}ใส่ตรงหน้า มันยืนตัวแข็งทื่อ ลืมแม้แต่จะยกอาวุธ', 'ดวงตาของ{foe}เบิกโพลงเมื่อภาพหลอนที่คุณยัดเยียดเข้าไปในหัวเริ่มบิดเบี้ยว มันผงะถอยกรูดออกไปจนมือไม้สั่นเทา'],
    psi_bolts: ['คุณบีบอัดเสียงกรีดร้องในหัวให้กลายเป็นกระสุนพลังจิตสามลูกแล้วซัดออกไป เสียงแหลมเสียดแก้วหูพุ่งกระแทกใส่ร่างศัตรูทีละนัด'],
    psi_puppet: ['คุณแทรกเข้าไปยึดเส้นประสาทของ{foe}ไว้ชั่วอึดใจ ก่อนกระชากแขนของมันให้เหวี่ยงอาวุธฟาดใส่พวกเดียวกันเองเต็มแรง'],
    psi_blink: ['ร่างของคุณวูบหายไปจากจุดเดิมในพริบตา แล้วโผล่ไปยืนห่างออกไปยี่สิบก้าว ก่อนที่ศัตรูจะทันหันมองตาม คุณก็พุ่งตัวกลืนหายเข้าไปในความมืดแล้ว'],
    psi_haste: ['ภาพการเคลื่อนไหวรอบตัวคุณหนืดช้าลงเหมือนทุกอย่างจมอยู่ใต้น้ำ คุณชิงขยับตัวลงมือได้อีกหนึ่งจังหวะก่อนที่ใครจะทันตั้งตัว'],
    psi_root: ['แรงกดอากาศรอบตัวศัตรูกดทับลงมาอย่างหนักจนขาของพวกมันจมลึกไปในหิมะ หลายตัวเกร็งค้างขยับเขยื้อนไม่ได้'],
    psi_chord: ['คุณปลดปล่อยคลื่นเสียงแหลมลึกที่บิดเบี้ยวผิดธรรมชาติออกไป ศัตรูทุกตัวทรุดเซยกมืออุดหูด้วยความเจ็บปวด'],
    psi_phase: ['ร่างของคุณจางลงจนโปร่งแสงมองทะลุได้ คมอาวุธที่ฟาดเข้ามาในตานี้จะทะลุผ่านตัวคุณไปเหมือนฟันใส่กลุ่มหมอก'],
    psi_phasehit: ['อาวุธของ{foe}เหวี่ยงทะลุผ่านร่างโปร่งแสงของคุณไปอย่างจัง แต่กลับฟาดโดนเพียงความว่างเปล่า'],
    psi_grasp: ['หนวดสีดำทะมึนพุ่งขึ้นมาจากเงาใต้เท้าของ{foe} ก่อนจะรัดพันร่างมันแน่นจนได้ยินเสียงกระดูกลั่น'],
    psi_embrace: ['ม่านความมืดจากต่างมิติพวยพุ่งขึ้นมาห่อหุ้มร่างคุณไว้ในเสี้ยววินาทีก่อนคมอาวุธของ{foe}จะฟาดถึงตัว มันจึงฟันลงบนความว่างเปล่า'],
    focus: ['คุณสูดลมหายใจเข้าลึก สายตาจับจ้องเขม็งไปที่{part}ของศัตรู นิ่งรอจังหวะลงมือให้เด็ดขาด', 'คุณชะงักนิ่งไปชั่วอึดใจ กล้ามเนื้อทุกมัดตึงเครียดขณะจ้องเป้าหมายไปที่{part}ของศัตรูไม่กะพริบ'],
    pdef: ['คุณอ่านจังหวะการลงมือของ{foe}ออกทะลุปรุโปร่ง การปัดป้องครั้งนี้เปิดช่องว่างให้คุณเล็งจุดตายเพื่อสวนกลับได้ล่วงหน้า', 'คุณปัดการโจมตีของ{foe}หลุดกระเด็นออกไปได้อย่างหมดจด จังหวะนั้นเองที่ช่องโหว่บนตัวมันเปิดโล่งให้เห็นชัดเจนก่อนมันจะทันตั้งหลัก'],
    med: ['คุณกัดกรามแน่น พันผ้าปิดปากแผลด้วยมือที่เปื้อนเลือด แล้วกรอกยาขมฝาดลงคอ', 'คุณลากสังขารหลบมาหลังกองไฟ เทผงยาลงบนปากแผลสดแล้วดึงผ้ารัดห้ามเลือดจนแน่น'],
    spell: ['คุณรีดเร้น{spell}ออกมา พลังมานาพุ่งวาบจากปลายนิ้วกระแทกใส่{foe}จนร่างกระตุกเกร็ง', 'คุณปลดปล่อยมานาที่อัดแน่นออกมาเป็น{spell} {foe}แผดเสียงร้องโหยหวนขณะที่พลังนั้นฉีกเผาลึกถึงกระดูก'],
    flee: ['คุณตะโกนลั่นสั่งให้ทุกคนถอยหนี แล้วสับเท้าวิ่งตามไปโดยไม่เหลียวหลัง', 'คุณปาของในมือใส่หน้าศัตรู แล้วชิงจังหวะพุ่งตัวหายเข้าไปในความมืด'],
    fleeFail: ['คุณหมุนตัวจะวิ่งหนี แต่ศัตรูขยับมาดักปิดทางรอดไว้หมดแล้ว', 'เท้าของคุณจมฮวบลงในกองหิมะลึกจนดึงขาไม่ออก หนีไม่พ้นแล้ว'],
    stun: ['หัวของคุณอื้ออึงและหมุนคว้างจากแรงกระแทก ทำได้แค่ฝืนยืนทรงตัวไม่ให้ล้ม'],
    bleed: ['เลือดอุ่นจากแผลฉกรรจ์ที่ลำตัวไหลทะลักไม่หยุด เรี่ยวแรงของคุณค่อย ๆ สูบหายไปกับความหนาว'],
    rout: ['พวกที่เหลือเห็นคนของตัวเองล้มตายลงทีละคนก็ขวัญกระเจิง พากันหันหลังวิ่งหนีหายไปในความมืด', 'เสียงโหยหวนของพวกที่ล้มลงทำเอาคนที่เหลือถอยกรูด ก่อนจะแตกตื่นหนีตายไปคนละทิศละทาง'],
    down: ['เรี่ยวแรงในขาดับวูบจนทรุดฮวบ โลกทั้งใบหมุนคว้าง ภาพสุดท้ายที่พร่าเลือนคือหิมะสีขาวที่ถูกย้อมจนแดงฉาน', 'คุณทรุดเข่ากระแทกพื้น แขนหนักอึ้งจนไม่มีแรงจะยกอาวุธขึ้นมาได้อีก'],
    stale: ['การปะทะยืดเยื้อจนต่างฝ่ายต่างหอบหนัก ศัตรูตัดสินใจผละถอยออกไปพร้อมข้าวของที่คว้าติดมือได้'],
    allyDown: ['{who}ทรุดคว่ำลงกับพื้นแล้วแน่นิ่งไปตลอดกาล'], allyHurt: ['บาดเจ็บปางตายจากการต่อสู้ แต่ยังฝืนลมหายใจรอดมาได้'],
    killP: ['{foe}ร่วงลงกระแทกพื้นและไม่กระดิกอีกเลย', '{foe}เข่าอ่อนทรุดฮวบ ก่อนฟุบหน้าจมลงไปในกองหิมะ'],
    killB: ['{foe}แผดเสียงร้องโหยหวนเป็นเฮือกสุดท้ายก่อนร่างจะล้มตึง', '{foe}ชักกระตุกดิ้นรนอยู่บนพื้นครู่หนึ่งก่อนจะแน่นิ่งไป'],
    oldStand: 'ก้าวออกมายืนขวางหน้าคุณไว้ ร่างที่ชราลงของคุณไม่ควรต้องรับคมอาวุธเป็นคนแรกอีกแล้ว',
    oldAlone: 'ไม่มีใครเหลือให้ยืนขวางหน้าคุณ ร่างที่ชราลงต้องยกอาวุธขึ้นเองทั้งที่แขนสั่นและลมหายใจหอบถี่',
    slainB: ['เมื่อฝุ่นหิมะจางลง {n}ไม่ได้ลุกขึ้นมาอีก บาดแผลที่ได้รับจากคุณลึกเกินกว่าจะรอดถึงเช้า', 'คุณก้มลงดู {n}ที่ล้มอยู่ ลมหายใจสุดท้ายผ่อนออกมาเป็นไอขาวบาง ๆ แล้วก็หยุดไป', 'พวกที่หนีรอดไม่ได้หันกลับมามอง ทิ้ง{n}ให้นอนสิ้นใจอยู่บนพื้นหิมะที่แดงฉาน'],
    slainS: ['{n}กระตุกอยู่ครู่หนึ่งก่อนจะนิ่งไป รอยแสยะบนใบหน้ายังค้างอยู่แม้ดวงตาจะดับแสงแล้ว', 'คุณรอจนแน่ใจว่า{n}ไม่ลุกขึ้นมาอีก เสียงหัวเราะแหบแห้งที่เคยดังอยู่ในลำคอเงียบหายไปในที่สุด', '{n}ไม่ยอมหยุดดิ้นรนจนกระทั่งเลือดหยดสุดท้ายไหลออกจากร่าง'],
    win: ['ความเงียบโรยตัวลงมาอีกครั้ง คุณยืนหอบหายใจเป็นไอขาวอยู่ท่ามกลางซากร่างที่นอนเกลื่อนพื้น'],
    sp_beast: ['คุณรีบปาดแล่เนื้อจากซากที่ยังอุ่นจัด แล้วถลกหนังออกมาเท่าที่คมมีดจะทำได้ ก่อนกลิ่นคาวเลือดจะเรียกตัวอื่นให้ตามมา', 'เนื้อจากซากของมันมีมากพอให้ทั้งกลุ่มได้ต้มกินประทังชีวิตไปได้อีกหลายมื้อ', 'คุณลากร่างหนักอึ้งของมันมาทิ้งไว้ข้างกองไฟ เนื้อที่ได้ในคืนนี้คุ้มค่ากับทุกรอยแผลและเลือดที่เสียไป'],
    sp_beast0: ['ซากนั้นเละเทะจนแทบไม่เหลือเนื้อดีให้แล่ คุณจำต้องทิ้งมันไว้เป็นอาหารของฝูงอีกาและปล่อยให้หิมะกลบไป'],
    sp_man: ['คุณพลิกร่างพวกที่นอนนิ่งอยู่บนพื้นเพื่อรื้อค้นย่าม ได้ข้าวของที่ยังพอใช้การติดมือกลับมาบ้าง', 'ในถุงย่ามของพวกมันเต็มไปด้วยข้าวของที่ปล้นชิงมาจากคนอื่น ตอนนี้ทั้งหมดตกเป็นของคุณแล้ว', 'คุณปลดกระเป๋าคาดเอวและรื้อค้นตามเสื้อคลุมชุ่มเลือดของพวกมัน เก็บเอาทุกอย่างที่ยังพอใช้ได้ติดตัวมา'],
    sp_man0: ['ย่ามผ้าขาด ๆ ของพวกมันว่างเปล่าไม่มีอะไรเลย พวกมันเองก็อดอยากไม่ต่างจากคุณ'],
    sp_tribe: ['ข้าวของที่พวกเขาทิ้งเรี่ยราดไว้ระหว่างหนีตาย มีทั้งเสบียงแห้งและเครื่องมือหินหยาบ ๆ ปนอยู่ด้วย', 'หลังพวกเขาล่าถอยหายกลับเข้าป่า คุณก็เดินไล่เก็บข้าวของที่ตกหล่นกระจัดกระจายอยู่บนพื้นหิมะ'],
    sp_tribe0: ['พวกเขากวาดข้าวของทุกชิ้นติดมือหนีหายกลับเข้าป่าไปจนเกลี้ยง ไม่เหลืออะไรทิ้งไว้เลย'],
    sp_starving: ['เมื่อคลี่ห่อผ้ามอมแมมของพวกเขาออกดู ก็เจอของใช้เล็ก ๆ น้อย ๆ ที่ยังพอเอามาใช้งานต่อได้'],
    sp_starving0: ['คุณล้วงค้นตามตัวพวกเขา แต่เจอเพียงร่างกายที่ผอมโซจนเหลือแต่กระดูกกับเศษผ้าขาดวิ่น ไม่มีอะไรให้เก็บกลับมาได้เลย'],
    sp_smiler: ['ร่างที่นอนเหยียดยาวบนพื้นยังคงกำของที่ขโมยมาจากคนตายไว้แน่น คุณต้องง้างนิ้วที่แข็งเกร็งของมันออกทีละนิ้วเพื่อดึงของกลับมา', 'กระเป๋าเสื้อคลุมของมันตุงแน่นไปด้วยข้าวของจุกจิกที่มันกวาดมาจากบ้านคนอื่นที่เคยบุกเข้าไปฆ่า'],
    sp_smiler0: ['บนตัวมันไม่มีข้าวของอะไรติดอยู่เลย เหลือทิ้งไว้แค่เสียงหัวเราะแหบพร่าที่ยังคงก้องอยู่ในหูของคุณ'],
    sp_knife: ['ข้างร่างของหัวหน้ากลุ่มมีมีดเหล็กกล้าคมกริบตกอยู่บนหิมะ คุณก้มลงหยิบมันขึ้นมาไว้ในมือ'],
    sp_spear: ['หอกปลายเหล็กของนักล่าคนนั้นหลุดมือตกจมอยู่ในหิมะ คุณดึงมันขึ้นมาเช็ดเลือดแล้วถือไว้แทนอาวุธเดิม'],
    robbed: ['พวกมันฉกชิงข้าวของของคุณไปได้ส่วนหนึ่งก่อนจะถอยหายลับไปในความมืด']
  };
  C.OPEN = {
    mon: ['เสียงหอนโหยหวนดังประสานกันรอบที่พัก ดวงตาสีเหลืองวาวโรจน์นับสิบคู่โผล่เรียงรายอยู่ที่ขอบแสงไฟ', 'บางสิ่งกำลังย่ำวนเวียนอยู่รอบค่ายในเงามืด และคราวนี้เปลวไฟหยุดมันไว้ไม่อยู่แล้ว', 'สัตว์เลี้ยงในค่ายกรีดร้องลั่นพร้อมกัน ก่อนที่เงาดำสี่ขาจะกระโจนข้ามแนวรั้วเข้ามา', 'รอยอุ้งเท้าขนาดเท่าฝ่ามือวนเวียนอยู่รอบค่ายมาสามคืนติด คืนนี้เจ้าของรอยนั้นบุกเข้ามาถึงข้างในแล้ว', 'กลิ่นสาบสางโชยมากับลมหนาว คนเฝ้ายามยังไม่ทันอ้าปากร้องเตือน เขี้ยวแหลมคมก็งับฝังลึกเข้าที่ขาของเขาแล้ว'],
    band: ['กลุ่มชายฉกรรจ์ถือมีดดาบเดินเรียงหน้าออกมาจากซากกำแพง หัวหน้าของพวกมันชี้ปลายอาวุธตรงมาที่กองเสบียงของคุณ', 'เสียงนกหวีดแหลมดังขึ้นสามครั้งติด พวกโจรก็กรูกันโผล่ออกมาจากทุกทิศทาง', 'คนแปลกหน้าที่มาขอพักแรมเมื่อวานย้อนกลับมาอีกครั้ง คราวนี้มันพากันมาเป็นฝูงพร้อมอาวุธครบมือ', 'หัวหน้าโจรยืนเคาะดาบกับโล่เสียงดังลั่นหน้าค่าย ตะโกนขู่ให้วางข้าวของทั้งหมดลงแล้วจะไว้ชีวิต', 'ลูกธนูดอกแรกพุ่งปักฉึกลงข้างกองไฟ ตามติดด้วยเสียงหัวเราะเย้ยหยันจากในเงามืด'],
    tribe: ['นักรบชนเผ่าที่ละเลงหน้าด้วยขี้เถ้าเดินเรียงแถวหน้ากระดานเข้ามา ไม่มีแม้แต่คำขู่หรือการเจรจา', 'เสียงกลองหนังสัตว์รัวกระหึ่มลงมาจากสันเนิน นักรบชนเผ่าดาหน้าวิ่งกรูลงมาพร้อมเสียงโห่ร้องก้องป่า', 'นักรบชนเผ่าโอบล้อมค่ายไว้ตั้งแต่ฟ้ายังไม่สาง กว่าคุณจะรู้ตัว ทางหนีทุกสายก็ถูกตัดขาดหมดแล้ว'],
    w0: ['คนของขุนศึกยกกำลังมาถึงหน้าค่ายพร้อมอาวุธครบมือ คราวนี้พวกมันตั้งใจมาปล้นชิงเอาด้วยกำลัง', 'คนของขุนศึกเหวี่ยงเท้าเตะหม้อข้าวกลางค่ายจนคว่ำกระจาย แล้วประกาศเสียงแข็งว่าส่วยปีนี้ขึ้นเป็นสองเท่า', 'ธงผ้าขาดวิ่นของขุนศึกสะบัดพรึ่บอยู่หน้าค่าย คนถือธงชี้ปลายหอกตรงมาที่คุณเป็นคนแรก'],
    st: ['ร่างผอมโซกลุ่มหนึ่งเดินโซเซตรงเข้ามาหากองไฟ สายตาหิวกระหายจ้องเขม็งอยู่ที่หม้อข้าว ส่วนในมือแต่ละคนกำของมีคมไว้แน่น', 'เสียงเด็กร้องไห้ดังระงมมาจากนอกแนวค่าย พอคุณก้าวออกไปดู คนหิวโหยกลุ่มหนึ่งก็พุ่งกรูสวนเข้ามาที่กองเสบียง', 'พวกที่หิวโหยจนหน้ามืดบุกทะลวงเข้ามาโดยไม่สนว่าตรงหน้าจะมีใครถืออาวุธขวางอยู่หรือไม่'],
    sm: ['เงาร่างหนึ่งยืนจังก้าอยู่ที่ขอบค่าย มุมปากของมันฉีกแสยะกว้างจนผิดรูป ก่อนจะก้าวเข้ามาช้า ๆ', 'เสียงหัวเราะแหบพร่าดังลอดมาจากหลังเต็นท์ ใครคนหนึ่งในค่ายหายตัวไปจากที่นอนตั้งแต่เมื่อคืน', 'ผู้แสยะยิ้มยืนแข็งทื่ออยู่กลางลานหิมะ ไม่สะทกสะท้านต่อลมหนาวที่บาดผ่านร่างเปลือยครึ่งท่อน ดวงตาของมันจ้องเขม็งมาที่คุณ', 'คนที่คุณเคยรู้จักมักคุ้นเดินย้อนกลับเข้ามาในค่าย ด้วยใบหน้าเดิมแต่มุมปากฉีกแสยะค้างจนผิดรูป'],
    hunt: ['นักล่าต่างเผ่าคลานเงียบเข้ามาล้อมค่ายตั้งแต่ฟ้ายังไม่สาง กว่าคุณจะเอื้อมมือถึงอาวุธ ปลายหอกของพวกมันก็จ่ออยู่ห่างไม่ถึงสิบก้าวแล้ว', 'เสียงแตรเขาสัตว์คำรามก้องมาจากแนวป่า นักล่าต่างเผ่าถือหอกและบ่วงบาศตีวงไล่ต้อนมนุษย์เหมือนต้อนฝูงสัตว์', 'ลูกดอกอาบยาพุ่งเสียบเข้าที่ลำคอคนเฝ้ายามจนล้มฟุบไม่ทันส่งเสียง พวกนักล่าต่างเผ่าก้าวข้ามร่างที่ยังกระตุกนั้นเข้ามาในค่าย', 'พวกมันหิ้วโซ่ตรวนและลากกรงเหล็กติดมือมาด้วย ใบหน้าใต้รอยสักบอกชัดว่าตั้งใจจับคนเป็น ๆ กลับไปมากกว่าจะฆ่าทิ้งตรงนี้'],
    amb: ['ตรงซอกทางเดินแคบระหว่างซากตึก เงาคนนับสิบโผล่ออกมาจากหลังกำแพงที่พวกมันซุ่มรออยู่ก่อนแล้ว', 'เสียงกิ่งไม้แห้งหักดังกร๊อบมาจากพุ่มไม้ข้างทาง เสี้ยววินาทีต่อมาเสียงฝีเท้าและอาวุธก็พุ่งเข้าใส่จากทุกทิศ', 'ขบวนของคุณเดินลึกเข้ามาถึงกลางช่องเขาแคบ แล้วก็ต้องชะงักเมื่อเห็นก้อนหินและซากไม้ถูกนำมากองขวางทางออกอีกด้านไว้จนมิด', 'รอยเท้าบนหิมะข้างหน้ายังใหม่เกินกว่าจะเป็นของคนที่ผ่านไปนานแล้ว กว่าคุณจะเอะใจว่านี่คือกับดัก พวกมันก็โจนออกมาจากที่ซ่อนแล้ว', 'เมื่อเดินมาถึงกลางสะพานไม้ที่ต้องข้าม คุณถึงเห็นว่ามีคนถืออาวุธดักปิดหัวท้ายอยู่ทั้งสองฝั่งแล้ว'],
    rob: ['คนคุ้มกันของพ่อค้ากระชากอาวุธออกจากฝักทันทีที่เห็นมือคุณขยับเข้าหาเอว แววตาพวกมันพร้อมแลกเลือดทุกเมื่อ', 'เสียงนกหวีดแหลมแสบแก้วหูดังขึ้นจากปากพ่อค้า คนคุ้มกันหลายคนกระโจนลงจากหลังเกวียนพร้อมหอกปลายเหล็กที่ชี้ตรงมาทางคุณ'],
    qhunt: ['ร่างมหึมาของสัตว์ร้ายตัวนั้นก้าวพ้นความมืดออกมา แผงกล้ามเนื้อและกรงเล็บของมันใหญ่กว่าที่เคยได้ยินคนเล่าไว้เกือบเท่าตัว', 'กลิ่นเหม็นเน่าของซากศพโชยมาเตะจมูกก่อนที่ตัวมันจะปรากฏ จากนั้นร่างใหญ่โตก็ค่อย ๆ ยืดตัวขึ้นจากกองกระดูกกลางความมืด'],
    qreclaim: ['คุณพุ่งทะลุแนวรั้วเข้าไปในค่ายโจร พวกมันสะดุ้งตื่นจากกองไฟแล้วคว้าอาวุธข้างตัวขึ้นมาตั้งท่าแทบจะในทันที', 'คนเฝ้ายามของพวกมันแผดเสียงร้องเตือนได้ทันก่อนจะทรุดฮวบลงกับพื้น เสียงโวยวายดังระงมไปทั้งค่ายเมื่อทุกคนคว้าอาวุธลุกฮือขึ้นมาพร้อมกัน']
  };
  // ฉากที่ต่อหน้าการเปิดตัวศัตรู ทำให้แต่ละการต่อสู้ไม่ขึ้นต้นเหมือนกัน
  C.SCENE = ['หิมะสาดซัดลงมาหนักจนม่านสีขาวบังสายตาไปหมด มองออกไปได้ไม่เกินสิบก้าว', 'คืนนั้นลมหนาวหยุดพัดสนิท รอบข้างเงียบกริบจนได้ยินเสียงลมหายใจของตัวเองชัดเจน', 'กองไฟกลางค่ายมอดลงจนเหลือแค่ถ่านสีแดงเรื่อกับไออุ่นจาง ๆ', 'ทุกคนเพิ่งทิ้งตัวลงนอนบนพื้นแข็ง ๆ หลังลากสังขารผ่านวันอันแสนหนักหน่วงมาได้', 'ท้องฟ้าเบื้องบนดำมืดไร้แสงดาว เหมือนทุกคืนวันนับตั้งแต่วันฟ้าดับ', 'เกล็ดน้ำแข็งเกาะพอกหนาไปตามเต็นท์ ลังไม้ และอาวุธทุกชิ้นในค่าย', 'ลมหนาวกรีดเสียงหวีดหวิวลอดผ่านซากตึกพังรอบตัวไม่ยอมหยุด', 'คุณกำลังก้มหน้าก้มตาเย็บซ่อมพื้นรองเท้าที่ขาดวิ่นอยู่ข้างกองไฟ', 'พวกเด็ก ๆ เพิ่งผล็อยหลับไปได้ไม่นาน เสียงหายใจยังสม่ำเสมอ', 'กลิ่นควันไฟและกลิ่นเนื้อย่างลอยตามลมออกไปไกลกว่าที่ควรจะเป็น'];
  C.WIN = {
    mon: ['ตัวที่เหลือรอดพากันล่าถอยหายกลับเข้าไปในความมืด ทิ้งซากพวกเดียวกันที่เลือดยังไหลนองไว้เกลื่อนรอบค่าย'],
    band: ['พวกโจรที่ยังพอมีแรงลากตัวหัวหน้าของมันถูลู่ถูกังหนีไป ทิ้งทางเลือดสีแดงเข้มลากยาวตัดผ่านพื้นหิมะ'],
    sm: ['ร่างนั้นฟุบลงกับพื้น เลือดซึมเปื้อนหิมะ แต่มุมปากที่ฉีกยิ้มแสยะยังคงค้างอยู่อย่างนั้นแม้แววตาจะดับแสงไปแล้วก็ตาม']
  };

  /* ---------------------------------------------------------------- อีเวนต์ฉากต่อสู้ */
  const fightTitle = s => { const f = s.fight || {}, c = f.ctx || {}; return c.title || ({ mon: 'สัตว์ร้ายบุกค่าย', band: 'โจรบุก', tribe: 'นักรบชนเผ่าบุก', w0: 'คนของขุนศึก', st: 'คนหิวโหย', sm: 'ผู้แสยะยิ้มที่ขอบค่าย', hunt: 'นักล่าต่างเผ่า', amb: 'ถูกดักกลางทาง', rob: 'ปล้นร้าน', qhunt: 'ล่าสัตว์ร้าย', qreclaim: 'ชิงของคืน' })[c.key] || 'การต่อสู้'; };
  // ภาพฉากต่อสู้ (28 ธ.ค. Non บอกว่ายังไม่มีรูป): เดิมโจรและศัตรูอื่นชี้ไปที่ภาพ raid ซึ่งไม่มีไฟล์ จึงขึ้นภาพว่าง
  const FIGHT_ART = { mon: 'fight_beast', qhunt: 'fight_beast', band: 'fight_band', qreclaim: 'fight_band', hunt: 'fight_band', tribe: 'fight_tribe', w0: 'fight_warlord', st: 'fight_starving', rob: 'fight_guards', sm: 'smiler' };
  C.art = s => { const f = s.fight; if (!f) return 'fight_band'; const k = f.ctx.key;
    if (k === 'amb') return (f.foes || []).some(x => /^wolf|ripper|beast/.test(x.id || x.k || '')) ? 'fight_beast' : 'fight_band';
    return FIGHT_ART[k] || 'fight_band'; };
  E.push({ id: 'WFIGHT', L: 'W', beatOnly: true, dt: 0, title: s => fightTitle(s), art: s => C.art(s), v: ['fear', 'fight'],
    pre: 'fightstart',
    text: s => s.fight ? s.fight.log[0] || '' : '',
    ch: [
      { t: 'ปล่อยให้สัญชาตญาณพาไป (จบการต่อสู้ทันที)', req: s => !!(s.fight && !s.fight.done), hide: true, res: [s => C.summary(s, true), 'fightend'] },
      { t: 'ไปต่อ', req: s => !!(s.fight && s.fight.done), hide: true, res: [s => C.summary(s, false), 'fightend'] }
    ] });
  C.summary = (s, auto) => {
    const f = s.fight; if (!f) return '';
    if (auto && !f.done) C.auto(s);
    const lines = f.log.slice(1).filter(Boolean);
    const keep = lines.length > 8 ? lines.slice(0, 3).concat(lines.slice(-5)) : lines;
    return keep.join('\n\n');
  };
  const fx0 = S.fx;
  S.fx = function (s, tok, res) {
    if (tok === 'fightstart') { if (!s.fight) C.start(s); return true; }
    if (tok === 'fightend') { C.end(s, res || { notes: [], chips: [] }); return true; }
    let m;
    if ((m = tok.match(/^fightgo:(\w+)$/))) { let k = m[1]; if (k === 'quest') { const q = G.WANDER && G.WANDER.qCur(s); k = q && q.k === 'hunt' ? 'qhunt' : 'qreclaim'; } C.queue(s, { kind: k === 'rob' ? 'rob' : 'quest', key: k }); return true; }
    return fx0 ? fx0(s, tok, res) : false;
  };
  const b0 = S.beat;
  S.beat = function (s) {
    if (s.fightQ || s.fight) return G.EVENTS.find(e => e.id === 'WFIGHT');
    const e0 = b0 ? b0(s) : null; if (e0) return e0;
    // ถูกดักกลางทาง (Non สั่ง ข้อ 7 ให้สายพเนจรมีการต่อสู้มากขึ้น): ผู้พเนจรที่อายุถึงเกณฑ์
    if (G.WANDER && G.WANDER.nomad(s) && G.pk(s) !== 'sea' && s.pc.age >= G.adultAge(s) && s.t >= 12 && s.t - (s.ambT == null ? -99 : s.ambT) >= 14 && R(s) < (s.caravan ? .22 : .12)) {
      s.ambT = s.t; C.queue(s, { kind: 'amb', key: 'amb' }); return G.EVENTS.find(e => e.id === 'WFIGHT');
    }
    return null;
  };
})(typeof window !== 'undefined' ? (window.G = window.G || {}) : (globalThis.G = globalThis.G || {}));
