/* วันมหาวิปโยค : ระบบชั้นลึก (22 ธ.ค. 2026 ตามที่ Non สั่ง "ทำระบบทั้งหมดที่ว่ามาได้เลย")
   1 ความปรารถนาประจำชีวิต · 2 นิสัยและความผูกพันของคนข้างกาย · 3 ผู้ติดโรคที่ซ่อนอยู่ในกลุ่ม
   4 ร่องรอยของชีวิตก่อน · 5 สถิติความหายากตอนจบ · จุดจบจริงคืนจันทรศักราชปีที่หนึ่ง (ปีที่ 62)
   เครื่องเกมเรียกระบบนี้ผ่าน G.sys: beat (เลือกอีเวนต์ก่อนกองสุ่ม) · fx (คำสั่งใหม่) · after (หลังเลือกทาง)
   year (สิ้นปี) · intercept (ก่อนตาย) · heir (ส่งต่อทายาท) · born (ชีวิตใหม่) · end (ตอนสร้างจุดจบ) */
(function (G) {
  'use strict';
  const S = G.sys = G.sys || {};
  const h = () => G._h;
  const R = s => h().R(s), ri = (s, n) => h().ri(s, n), pick = (s, a) => h().pick(s, a);
  const alive = s => G.compsAlive(s);
  const F = (s, f) => !!(s.flags && s.flags[f]);
  const yr = s => Math.floor(s.t / 12);

  /* ================================================================ 2 นิสัยและความผูกพัน */
  G.TRAITS = {
    brave: { n: 'ใจกล้า', d: 'กล้าก้าวออกไปยืนแถวหน้าเสมอเมื่อคมภัยประชิดตัว' },
    fearful: { n: 'ขี้กลัว', d: 'ระแวดระวังตัวจนบางคราวพร้อมจะทอดทิ้งคนอื่นไว้เบื้องหลังเพื่อเอาตัวรอด' },
    kind: { n: 'ใจอ่อน', d: 'ยอมแบ่งปันข้าวของให้แม้แต่คนแปลกหน้า และปวดร้าวทุกครั้งเมื่อต้องทนเห็นความโหดเหี้ยม' },
    bitter: { n: 'ผูกใจเจ็บ', d: 'จดจำฝังใจไม่เคยลืมเลือนทุกบาดแผลและความแค้นที่ใครเคยก่อไว้' },
    devout: { n: 'ศรัทธาแรง', d: 'ยึดเหนี่ยวความศรัทธาไว้เหนียวแน่นเสียยิ่งกว่าเชือกเส้นใด' },
    sly: { n: 'ปากหวาน', d: 'เจรจาแลกเปลี่ยนเก่งกาจ และปั้นคำโกหกได้แนบเนียนไม่แพ้กัน' },
    stubborn: { n: 'หัวรั้น', d: 'ดื้อรั้นไม่ยอมถอยแม้จะรู้เต็มอกว่ากำลังเดินเข้าสู่ทางผิด' },
    dreamer: { n: 'ช่างฝัน', d: 'ยังคงพร่ำเล่าตำนานโลกเก่าให้ทุกคนฟัง และดื้อดึงเชื่อว่าโลกใบนี้จะฟื้นคืนได้สักวัน' },
    silent: { n: 'เก็บตัว', d: 'ปิดปากเงียบแบกรับบาดแผลและความลับบางอย่างไว้เพียงลำพัง' },
    jester: { n: 'ตลกร้าย', d: 'กล้าหัวเราะเยาะโชคชะตาได้แม้ในห้วงเวลาที่ไม่มีใครกล้าขำออก' },
    healer: { n: 'มือหมอ', d: 'ทุ่มเทเฝ้าดูแลคนเจ็บป่วยจนหลงลืมที่จะรักษาชีวิตของตัวเอง' },
    wanderer: { n: 'ใจไม่อยู่นิ่ง', d: 'ไม่อาจหยุดนิ่งอยู่กับที่ได้ อยากรู้เสมอว่าหลังสันเนินเบื้องหน้าซ่อนสิ่งใดเอาไว้' },
    // นิสัยเพิ่ม 8 แบบ (28 ธ.ค. Non สั่งให้มี 20 แบบ)
    patient: { n: 'ใจเย็น', d: 'รอได้นานกว่าทุกคน และไม่เคยขึ้นเสียงแม้ในวันที่ทุกอย่างพัง' },
    hothead: { n: 'ใจร้อน', d: 'ลงมือก่อนคิด โกรธเร็วและหายโกรธเร็วพอกัน' },
    proud: { n: 'ถือตัว', d: 'ไม่ยอมก้มหัวให้ใคร และไม่ยอมรับความช่วยเหลือง่าย ๆ' },
    playful: { n: 'ขี้เล่น', d: 'หาเรื่องสนุกได้จากทุกอย่าง แม้แต่กองหิมะกับเศษไม้' },
    guardian: { n: 'หวงคนในบ้าน', d: 'ยอมแลกทุกอย่างเพื่อคนในครอบครัว และไม่ไว้ใจคนนอกง่าย ๆ' },
    curious: { n: 'ช่างสงสัย', d: 'ถามไม่หยุด แกะทุกอย่างที่แกะได้ และอยากรู้ให้ได้ว่าของข้างในทำงานยังไง' },
    tender: { n: 'ช่างเอาใจ', d: 'จำได้ว่าใครชอบอะไร และหาทางทำให้คนข้างตัวรู้ว่ามีคนคอยใส่ใจ' },
    thrifty: { n: 'ขี้หวงของ', d: 'เก็บทุกอย่างไว้เผื่อวันข้างหน้า และนับเสบียงทุกคืนก่อนนอน' },
  };
  const FAMILY = ['mother', 'father', 'sibling', 'kid', 'partner', 'grand'];
  S.ensure = s => {
    for (const c of s.comps) {
      if (c.bd == null) c.bd = FAMILY.includes(c.kind) || c.mine ? 1 : 0;
      if (!c.tr && c.alive && (c.age >= 6 || c.kind !== 'kid')) c.tr = pick(s, Object.keys(G.TRAITS));
      if (!c.mm) c.mm = [];
    }
  };
  S.bondWord = bd => bd <= -2 ? 'เย็นชากับคุณ' : bd === -1 ? 'ห่างเหิน' : bd === 0 ? 'ยังไม่สนิท' : bd === 1 ? 'ผูกพัน' : bd === 2 ? 'รักคุณ' : 'ยอมตายแทนคุณ';
  S.bond = (c, d) => { if (!c) return; c.bd = Math.max(-3, Math.min(3, (c.bd || 0) + d)); };
  const tgt = s => s.ctgt ? s.comps.find(c => c.name === s.ctgt && (c.alive || c.locked)) || null : null; // คนที่ถูกขังยังเป็นเป้าของเรื่องได้
  S.tgt = tgt;
  S.hasTrait = (s, tr, o) => alive(s).some(c => c.tr === tr && (!o || o(c)));
  function chooseTarget(s, kind) {
    S.ensure(s);
    let pool = kind === 'locked' ? s.comps.filter(c => c.locked && !c.alive) : alive(s);
    if (kind === 'sus') pool = pool.filter(c => (c.inf || 0) >= 1 || c.herring);
    else if (kind === 'kid') pool = pool.filter(c => c.age < 16);
    else if (kind === 'adult') pool = pool.filter(c => c.age >= 14);
    else if (kind === 'locked') { }
    else if (kind === 'sick') pool = s.comps.filter(c => (c.alive || c.locked) && (c.inf || 0) >= 1 && (c.inf || 0) < 3);
    else if (kind === 'turned') pool = pool.filter(c => (c.inf || 0) >= 3);
    else if (kind === 'loved') pool = pool.filter(c => (c.bd || 0) >= 2);
    else if (kind === 'cold') pool = pool.filter(c => (c.bd || 0) <= -1);
    else if (kind !== 'any') { const m = kind.match(/^([a-z]+)(\d+)?$/), tr = m ? m[1] : kind, min = m && m[2] ? +m[2] : 10; pool = pool.filter(c => c.tr === tr && c.age >= min); } // นิสัย ตามด้วยอายุขั้นต่ำได้ เช่น brave14
    if (kind === 'sus') pool.sort((a, b) => (b.inf || 0) - (a.inf || 0));
    const c = kind === 'sus' || kind === 'turned' ? pool[0] : pool.length ? pick(s, pool) : null;
    s.ctgt = c ? c.name : null;
  }

  /* ================================================================ 3 ผู้ติดโรคที่ซ่อนอยู่ */
  // ระยะ: 1 ฟักตัว (เย็นชา) · 2 เริ่มเห็นสัญญาณ (หัวเราะผิดจังหวะ) · 3 กลายเป็นผู้แสยะยิ้ม (เริ่มเลือกเหยื่อ) ตามอาการสามขั้นที่ A3 เล่าไว้
  S.SIGNS = G.SMILER_SIGNS || { 1: [], 2: [], herring: [] }; // ข้อความอยู่ใน events_smiler.js
  function infectYear(s, res) {
    const late = F(s, 'followers');
    for (const c of s.comps.filter(c => c.alive || c.locked)) {
      if (c.age < 12) continue;
      if (!c.inf) {
        if (c.locked || (G.compFeverImmune && G.compFeverImmune(s, c))) continue;
        let p = s.act <= 4 ? .014 : .007;
        if (G.cu(s, 'smiler', 'kin')) p *= .7;
        if (late) p *= .3;
        if (G.pk(s) === 'sea') p *= .5;
        if (R(s) < p) { c.inf = 1; c.infT = s.t; }
      } else if (c.inf < 3 && s.t - (c.infT || 0) >= 12) { c.inf += 1; c.infT = s.t; c.noticed = false; }
    }
  }
  function signNote(s, res, e) {
    if (!res || !res.notes || ['A', 'Y', 'Q'].includes(e.L)) return;
    const sick = alive(s).filter(c => (c.inf || 0) >= 1 && (c.inf || 0) < 3);
    if (sick.length && R(s) < .28) {
      const c = pick(s, sick), L = S.SIGNS[c.inf] || [];
      if (L.length) res.notes.push(pick(s, L).split('{x}').join(G.callName(c)));
      return;
    }
    const red = alive(s).filter(c => !c.inf && ['jester', 'silent'].includes(c.tr) && c.age >= 12);
    if (red.length && R(s) < .05 && S.SIGNS.herring.length) { const c = pick(s, red); c.herring = true; res.notes.push(pick(s, S.SIGNS.herring).split('{x}').join(G.callName(c))); }
  }

  /* ================================================================ 1 ความปรารถนา */
  // G.DREAMS อยู่ใน events_dreams.js · s.dream = { id, step, status: open|done|lost, since, lastT, person, from }
  S.dreamFits = s => Object.keys(G.DREAMS || {}).filter(id => { try { return G.DREAMS[id].fits(s); } catch (e) { return false; } });
  function offerDreams(s) {
    // ความปรารถนาที่เคยเดินในเส้นทางนี้แล้ว (คนก่อนหรือตัวเอง) ไม่ถูกเสนอซ้ำ เรื่องของมันจึงไม่วนกลับมา (27 ธ.ค. Non สั่งว่าอีเวนต์ต้องไม่ซ้ำในเส้นทางการเล่น)
    const ids = S.dreamFits(s).filter(id => !(s.usedDR && s.usedDR[id]) || (s.dreamPrev && s.dreamPrev.id === id)), out = [];
    const ws = id => { try { return G.DREAMS[id].w ? G.DREAMS[id].w(s) : 1; } catch (e) { return 1; } };
    while (out.length < 3 && ids.length) { const id = h().wpick(s, ids, ws); if (!id) break; out.push(id); ids.splice(ids.indexOf(id), 1); }
    s.dreamOffer = out;
  }
  S.dreamName = s => { const d = s.dream && G.DREAMS[s.dream.id]; if (!d) return ''; return typeof d.n === 'function' ? d.n(s) : d.n; };
  function setDream(s, id, res, from) {
    const D = G.DREAMS[id]; if (!D) return;
    s.dream = { id, step: 0, status: 'open', since: s.t, lastT: s.t, from: from || null };
    s.usedDR = s.usedDR || {}; s.usedDR[id] = 1;
    if (D.init) D.init(s);
    if (from && s.dreamPrev && s.dreamPrev.id === id) { s.dream.step = s.dreamPrev.step || 0; if (s.dreamPrev.person) s.dream.person = s.dreamPrev.person; }
    s.mem.push({ t: s.t, x: (from ? 'สานต่อความปรารถนาของ' + from + ' คือ' : 'ตั้งใจว่าจะ') + S.dreamName(s) });
    res && res.notes.push('ความปรารถนา: ' + S.dreamName(s));
  }
  function dreamDone(s, res) {
    if (!s.dream || s.dream.status !== 'open') return;
    s.dream.status = 'done'; s.dream.doneT = s.t; s.dreamsDone = (s.dreamsDone || 0) + 1;
    s.pc.san = Math.min(s.pc.sanMax, s.pc.san + 2);
    s.mem.push({ t: s.t, x: 'ทำความปรารถนาสำเร็จ คือ' + S.dreamName(s) });
    res && res.notes.push('ความปรารถนาสำเร็จแล้ว: ' + S.dreamName(s) + ' (สติ +2)');
    if (s.dream.id === 'cure') S.feverCured(s, res);
  }
  /* ยารักษาไข้มานา (28 ธ.ค. ข้อ 14): ทำความปรารถนาหายารักษาสำเร็จ ทุกคนที่ติดโรคและยังไม่กลายเป็นผู้แสยะยิ้มหายไข้
     และไม่มีใครในกลุ่มหรือนิคมของคุณ รวมทั้งตัวคุณ ติดไข้มานาได้อีกตลอดชีวิตที่เหลือ (flags.feverproof) */
  S.FEVER_CURE_T = {
    note: 'ตัวยาที่คุณดั้นด้นตามหามาครึ่งชีวิตได้ผลจริง สมาชิกทุกคนในกลุ่มที่ถูกไข้เกาะอยู่ในอกต่างหายขาดเป็นปกติ และนับแต่วันนี้ ไข้มานาจะไม่อาจแทรกซึมเข้ามาในกลุ่มของคุณได้อีก',
    healed: 'พิษไข้ในร่างของ{n}สลายหายไปสิ้นแล้ว',
    mem: 'นำยารักษาไข้มานากลับมาช่วยกลุ่มไว้ได้ ไม่มีใครในกลุ่มต้องติดโรคนี้อีก',
    deed: 'นำยารักษาไข้มานากลับมาช่วยพวกพ้องของตัวเอง'
  };
  S.feverCured = function (s, res) {
    const T = S.FEVER_CURE_T;
    s.flags.feverproof = 1;
    if (s.pc.fever) { s.flags.hadfever = 1; s.pc.fever = 0; }
    const names = [];
    for (const c of s.comps) if ((c.alive || c.locked) && (c.inf || 0) >= 1 && (c.inf || 0) < 3) { c.inf = 0; c.infT = 0; c.cured = true; if (c.locked) { c.locked = false; c.alive = true; } names.push(G.callName(c)); }
    if (s.col) s.col.feverproof = 1;
    s.mem.push({ t: s.t, x: T.mem });
    if (G.deeds && G.deeds.add) G.deeds.add(s, ['heal'], 'ความปรารถนา', T.deed);
    if (res && res.notes) { res.notes.push(T.note); for (const n of names) res.notes.push(T.healed.replace('{n}', n)); }
  };
  function dreamLost(s, res) {
    if (!s.dream || s.dream.status !== 'open') return;
    s.dream.status = 'lost'; s.dream.lostT = s.t;
    res && res.notes.push('ความปรารถนาที่ต้องปล่อยไป: ' + S.dreamName(s));
  }
  S.dreamDone = dreamDone; S.dreamLost = dreamLost;
  // ความปรารถนาที่ผูกกับหมุดโลก จบเมื่อหมุดนั้นมาถึงขณะยังมีชีวิต
  const DREAM_BEAT = { A15: 'see_sky', A14: 'flute' };

  /* ================================================================ 4 ร่องรอยของชีวิตก่อน */
  // บันทึกหนึ่งรุ่นของชีวิต ใช้ทั้งหน้าพงศาวดารและอีเวนต์ร่องรอยในชีวิตถัดไป
  S.lifeRecord = s => {
    const kids = s.comps.filter(c => c.mine).map(c => c.name);
    const cult = Object.keys(s.cult || {}).map(a => G.CULTURE[a] && G.CULTURE[a].o[s.cult[a]] ? G.CULTURE[a].o[s.cult[a]].n : '').filter(Boolean);
    const e = s.end || {};
    return {
      name: s.pc.name, kin: s.pc.kin, kinN: G.KINS[s.pc.kin] ? G.KINS[s.pc.kin].n : '', sex: s.pc.sex, card: s.pc.card, gen: s.gen,
      place: s.place, placeN: G.PLACES[s.place] ? G.PLACES[s.place].n : '', spawnL: G.realmText(s, s.spawnL), x: s.spawnX, y: s.spawnY,
      home: s.home ? s.home.name : null, homeT: s.home ? s.home.founded : null, leader: !!s.leader, cult,
      endT: s.t, endY: yr(s), age: s.pc.age, ageN: e.ageN != null ? e.ageN : s.pc.age, ageApprox: !!e.ageApprox, cause: e.id || null, endN: e.t || '', title: e.title || '', kind: e.kind || '',
      kids, saved: s.led ? s.led.saved : 0, killed: s.led ? s.led.killed : 0, noto: s.noto || 0,
      dream: s.dream ? { id: s.dream.id, n: S.dreamName(s), status: s.dream.status } : null,
      chronicle: F(s, 'chronicle') || G.hasSkill(s, 'learned'), hunted: F(s, 'huntedhumans'), pet: s.pet && s.pet.alive ? s.pet.name : null,
      caravan: !!s.caravan, d: Date.now(),
      // หน้าพงศาวดาร (28 ธ.ค. Non สั่ง): เพศ ทักษะ และคนในครอบครัว
      sk: (s.pc.sk || []).map(id => G.SKILLS[id] ? G.SKILLS[id].n : '').filter(Boolean),
      fam: (s.comps || []).filter(c => c.kind === 'partner' || c.kind === 'kid' || G.KINREL.includes(c.rel)).map(c => ({
        n: c.name, r: c.kind === 'partner' ? 'คู่ครอง' : c.kind === 'kid' ? (c.mine ? (c.sex === 'f' ? 'ลูกสาว' : 'ลูกชาย') : 'ลูกเลี้ยง') : c.rel, a: !!c.alive, t: !c.alive && (!!c.taken || c.how === 'takenlost') }))
    };
  };
  // หาชีวิตก่อนที่เข้ากับร่องรอยแบบหนึ่ง และยังไม่เคยถูกใช้ในชีวิตนี้
  S.trace = (s, kind) => {
    const L = (s.legacy || []).filter(r => !(s.traceUsed || []).includes(r.d + kind));
    const same = r => r.place === s.place;
    const after = r => s.t > (r.endT || 0);
    const T = {
      ruin: r => r.home && same(r) && after(r),
      grave: r => same(r) && after(r) && r.kind === 'death',
      custom: r => r.cult && r.cult.length && s.t > (r.homeT || 0) + 24,
      kin: r => r.kids && r.kids.length && s.t > (r.endT || 0) - 60,
      smiler: r => r.cause === 'smiler' && after(r),
      legend: r => (r.noto || 0) >= 3 || (r.saved || 0) >= 5,
      stash: r => r.home && same(r) && after(r),
      saved: r => (r.saved || 0) >= 3 && after(r),
      wronged: r => ((r.killed || 0) >= 3 || r.hunted) && after(r),
      dream: r => r.dream && r.dream.status === 'open',
      pet: r => r.pet && after(r),
      caravan: r => r.caravan && after(r),
      book: r => r.chronicle && after(r),
      named: r => (r.noto || 0) >= 2 && after(r),
      unity: r => r.cause === 'unity'
    }[kind];
    return T ? L.find(T) || null : null;
  };

  /* ================================================================ ตัวแปรในข้อความ */
  const f0 = G.fmt;
  G.fmt = function (s, str) {
    if (typeof str !== 'string' || str.indexOf('{') < 0) return f0(s, str);
    const c = tgt(s);
    str = str.replace(/\{t\}/g, c ? G.callName(c) : 'คนข้างกาย').replace(/\{tn\}/g, c ? c.name : 'เขา').replace(/\{tr\}/g, c ? c.rel : 'คนข้างกาย')
      .replace(/\{ttr\}/g, c && c.tr ? G.TRAITS[c.tr].n : '');
    if (s.dream) {
      const p = s.dream.person || {};
      str = str.replace(/\{dn\}/g, S.dreamName(s)).replace(/\{dp\}/g, p.name || 'คนคนนั้น').replace(/\{dpr\}/g, p.rel || 'คนในครอบครัว');
    } else str = str.replace(/\{dn\}/g, 'สิ่งที่ตั้งใจไว้').replace(/\{dp\}/g, 'คนคนนั้น').replace(/\{dpr\}/g, 'คนในครอบครัว');
    const r = s.trace || {};
    str = str.replace(/\{lname\}/g, r.name || 'คนคนหนึ่ง').replace(/\{lhome\}/g, r.home || 'บ้านหลังหนึ่ง').replace(/\{lplace\}/g, r.placeN || 'ถิ่นนี้')
      .replace(/\{lkin\}/g, r.kinN || 'มนุษย์').replace(/\{lyear\}/g, String(r.endY != null ? r.endY : '')).replace(/\{lkid\}/g, (r.kids && r.kids[0]) || 'ลูกของเขา')
      .replace(/\{lcult\}/g, (r.cult && r.cult[0]) || 'ธรรมเนียมเก่า').replace(/\{ldream\}/g, (r.dream && r.dream.n) || 'ความปรารถนาที่ไม่เคยสำเร็จ').replace(/\{lpet\}/g, r.pet || 'หมาตัวหนึ่ง')
      .replace(/\{ltitle\}/g, r.title || 'คนที่รอดมาได้');
    return f0(s, str);
  };

  /* ================================================================ คำสั่งใหม่ในผลของอีเวนต์ */
  S.fx = function (s, tok, res) {
    let m;
    const note = x => res && res.notes && res.notes.push(x);
    if ((m = tok.match(/^tgt:(\w+)$/))) { chooseTarget(s, m[1]); return true; }
    if ((m = tok.match(/^bd([+-]\d+)$/))) { S.bond(tgt(s), +m[1]); return true; }
    if ((m = tok.match(/^bdall([+-]\d+)$/))) { for (const c of alive(s)) S.bond(c, +m[1]); return true; }
    if ((m = tok.match(/^tmm:(\w+)$/))) { const c = tgt(s); if (c && !c.mm.includes(m[1])) c.mm.push(m[1]); return true; }
    if ((m = tok.match(/^tdie:(\w+)$/))) {
      const c = tgt(s); if (!c) return true; c.alive = false; c.how = m[1]; c.locked = false;
      note(G.tagName(c.rel, c.name) + ' ตาย'); s.mem.push({ t: s.t, x: 'เสีย' + G.callName(c) + 'ไป', person: c.name });
      for (const o of alive(s)) if (o.tr === 'kind' || (o.bd || 0) >= 2) o.mm.push('grief');
      return true;
    }
    if (tok === 'tleave' || tok === 'texile') {
      const c = tgt(s); if (!c) return true; c.alive = false; c.locked = false; c.how = tok === 'texile' ? 'exiled' : 'gone';
      note(G.tagName(c.rel, c.name) + (tok === 'texile' ? ' ถูกขับออกจากกลุ่ม' : ' จากไปเอง')); return true;
    }
    if (tok === 'tlock') { const c = tgt(s); if (c) { c.locked = true; c.alive = false; c.how = 'locked'; s.lockedName = c.name; s.lockedRel = c.rel; note(G.tagName(c.rel, c.name) + ' ถูกขังแยกไว้'); } return true; }
    if (tok === 'tfree') { const c = tgt(s); if (c && c.locked) { c.locked = false; c.alive = true; c.how = null; note(G.tagName(c.rel, c.name) + ' ออกจากห้องหินมาอยู่กับทุกคนอีกครั้ง'); } return true; }
    if ((m = tok.match(/^tsk:(\w+)$/))) { const c = tgt(s); if (c && !G.compOld(s, c) && G.SKILLS[m[1]] && !(c.sk || []).includes(m[1])) { c.sk = (c.sk || []).concat(m[1]); note(c.name + 'เรียน' + G.skL(m[1])); } return true; }
    if (tok === 'tcure') { const c = tgt(s); if (c && c.inf) { c.inf = 0; c.infT = 0; c.cured = true; note('ไข้ในตัว' + G.callName(c) + 'หายไปแล้ว'); } return true; }
    if ((m = tok.match(/^tinf:(\d)$/))) { const c = tgt(s); if (c) { c.inf = +m[1]; c.infT = s.t; } return true; }
    if (tok === 'tclear') { const c = tgt(s); if (c) { c.herring = false; c.noticed = true; } return true; }
    if (tok === 'tnotice') { const c = tgt(s); if (c) c.noticed = true; return true; }
    // ตัดสินจากสิ่งที่เห็น: ติดจริงก็ถึงเวลาตัดสินใจ (SM2 เดือนถัดไป) ไม่ติดก็หมดข้อสงสัย
    if (tok === 'tjudge') { const c = tgt(s); if (!c) return true; c.noticed = true; if ((c.inf || 0) >= 1) { if (!s.sched.some(x => x.id === 'SM2')) { s.sched.push({ id: 'SM2', t: s.t + 1 }); s.sched.sort((a, b) => a.t - b.t); } } else { c.herring = false; note('ความสงสัยใน' + G.callName(c) + 'หมดไปแล้ว'); } return true; }
    // ลงมือกับคนที่ไม่ได้ติดโรค
    if (tok === 'twrong') { const c = tgt(s); if (c && !(c.inf || 0)) { h().applyFx(s, 'san-1 bdall-1', res); s.wronged = (s.wronged || []).concat(c.name); s.mem.push({ t: s.t, x: 'ลงมือกับ' + G.callName(c) + 'ทั้งที่เขาไม่ได้ติดโรค', person: c.name }); } return true; }
    // ความปรารถนา
    if (tok === 'dreamoffer') { offerDreams(s); return true; }
    if ((m = tok.match(/^dream:pick:(\d)$/))) { const id = (s.dreamOffer || [])[+m[1]]; if (id) setDream(s, id, res); return true; }
    if (tok === 'dream:carry') { if (s.dreamPrev) { setDream(s, s.dreamPrev.id, res, s.dreamPrev.from); s.dreamPrev = null; } return true; }
    if (tok === 'dream:none') { s.dreamAskT = s.t; return true; }
    // รับความปรารถนาที่ค้างอยู่ของคนจากชีวิตก่อน ให้มันกลับมาเป็นทางเลือกในคืนที่ถามตัวเอง
    if (tok === 'dream:legacy') { const r = s.trace; if (r && r.dream && G.DREAMS[r.dream.id]) { s.dreamPrev = { id: r.dream.id, from: r.name, step: 0, person: null }; s.dreamAskT = null; note('คุณจำสิ่งที่' + r.name + 'ตั้งใจไว้ได้ขึ้นใจ'); } return true; }
    if (tok === 'dream+') { if (s.dream && s.dream.status === 'open') { s.dream.step += 1; s.dream.lastT = s.t; note('ความปรารถนาคืบไปอีกขั้น (' + s.dream.step + ' จาก ' + ((G.DREAMS[s.dream.id] || {}).steps || 3) + ')'); } return true; }
    if (tok === 'dream:wait') { if (s.dream) s.dream.lastT = s.t; return true; }
    if (tok === 'dream:done') { dreamDone(s, res); return true; }
    if (tok === 'dream:lost') { dreamLost(s, res); return true; }
    if (tok === 'dpjoin') {
      const p = s.dream && s.dream.person; if (!p || s.comps.some(c => c.name === p.name && c.alive)) return true;
      const kind = /แม่/.test(p.rel) ? 'mother' : /พ่อ/.test(p.rel) ? 'father' : 'sibling';
      s.comps.push({ kind, rel: p.rel, sex: p.sex || 'f', age: p.age || Math.max(16, s.pc.age + (kind === 'sibling' ? ri(s, 9) - 4 : 24)), name: p.name, kin: p.kin || s.pc.kin, alive: true, sk: [], bd: 2, mm: [] });
      note(G.tagName(p.rel, p.name) + ' กลับมาอยู่กับคุณ'); return true;
    }
    // ร่องรอย
    if ((m = tok.match(/^trace:(\w+)$/))) { s.trace = S.trace(s, m[1]); if (s.trace) { s.traceUsed = (s.traceUsed || []).concat(s.trace.d + m[1]); s.lastTraceT = s.t; s.traceN = (s.traceN || 0) + 1; } return true; }
    if (tok === 'lkidjoin') {
      const r = s.trace; if (!r) return true;
      const name = (r.kids && r.kids[0]) || pick(s, G.NAMES[s.pc.kin].m);
      if (!s.comps.some(c => c.name === name)) { s.comps.push({ kind: 'stranger', rel: 'ลูกหลานของ' + r.name, sex: R(s) < .5 ? 'm' : 'f', age: 14 + ri(s, 20), name, kin: r.kin && G.KINS[r.kin] ? r.kin : 'rimmen', alive: true, sk: [], bd: 1 }); note(name + ' ลูกหลานของ' + r.name + ' มาอยู่กับคุณ'); }
      return true;
    }
    // คืนแสงแรก
    if ((m = tok.match(/^fin:(\w+)$/))) { s.fin = m[1]; return true; }
    return false;
  };

  /* ================================================================ จังหวะของระบบ */
  S.beat = function (s) {
    if (G.pk(s) === 'sea' || s.t < 12) return null;
    S.ensure(s);
    const ok = e => e && h().eligible(s, e);
    const ev = id => G.EVENTS.find(e => e.id === id);
    // ผู้แสยะยิ้มในบ้านที่ไม่มีใครทันเห็น: คืนที่สาม
    if (alive(s).some(c => (c.inf || 0) >= 3 && !c.locked)) { const e = ev('SM6'); if (ok(e)) return e; }
    // สัญญาณชัดพอให้คนในบ้านเริ่มสงสัย
    if (alive(s).some(c => (c.inf || 0) >= 2 && !c.noticed) && R(s) < .5) { const e = ev('SM1'); if (ok(e)) return e; }
    // ความปรารถนา: ถามเมื่อโตพอ ถามซ้ำได้ทุกห้าปีถ้ายังไม่รู้
    if ((!s.dream || s.dream.status !== 'open') && s.pc.age >= 14 && (!s.dreamAskT || s.t - s.dreamAskT >= 60) && (!s.dream || s.t - (s.dream.doneT || s.dream.lostT || 0) >= 48)) {
      if (R(s) < .35 && (!G.nth || G.nth(s, 'H0') <= 5)) { const e = ev('H0'); if (ok(e)) return e; } // ฉากเปิดหกแบบ ครบแล้วไม่ถามอีก (events_dreams.js H0V)
    }
    if (s.dream && s.dream.status === 'open' && s.t - s.dream.lastT >= 18 && R(s) < .45) {
      const D = G.DREAMS[s.dream.id], k = s.dream.step + 1;
      if (D && k <= (D.steps || 3)) {
        const e = ev('DR_' + s.dream.id + k);
        // ขั้นที่เคยลองแล้วไม่คืบ ไม่เล่าเรื่องเดิมซ้ำ ใช้เรื่องลองอีกครั้ง (DRR) หนึ่งหนต่อขั้น ถ้าไม่สำเร็จอีก ความปรารถนาหลุดมือ (27 ธ.ค.)
        if (e && G.nth && G.nth(s, e.id) > 0) { s.dream.retry = s.dream.retry || {}; if (!s.dream.retry[k]) { const r = ev('DRR'); if (r) { s.dream.retry[k] = 1; return r; } } else { return ev('DRL'); } }
        else if (ok(e)) return e;
      }
    }
    return null;
  };

  S.after = function (s, e, c, res, out, alive0) {
    S.ensure(s);
    const fx = ((out && out[1]) || '') + ' ' + (c.cost || '');
    // คนที่เพิ่งหายไปจากกลุ่มในทางเลือกนี้
    s.comps.forEach((x, i) => {
      if (!alive0[i] || x.alive) return;
      if (x.how === 'left') {
        for (const o of alive(s)) { S.bond(o, o.tr === 'kind' ? -2 : o.tr === 'fearful' ? 0 : -1); if (!o.mm.includes('sawleft')) o.mm.push('sawleft'); }
        res.notes.push('นับตั้งแต่วันนั้น สายตาที่คนในกลุ่มมองคุณก็แปรเปลี่ยนไปไม่เหมือนเดิมอีกเลย');
      }
    });
    if (/led:saved\+/.test(fx)) for (const o of alive(s)) if (['kind', 'devout', 'healer'].includes(o.tr)) S.bond(o, 1);
    if (/led:killed\+/.test(fx)) for (const o of alive(s)) if (['kind', 'devout'].includes(o.tr)) S.bond(o, -1);
    if (c.buy && c.buy.kind === 'teach') { const t = alive(s).find(x => x.name === c.buy.who); if (t) { S.bond(t, 1); if (!t.mm.includes('taught')) t.mm.push('taught'); } }
    // ความปรารถนาที่จบด้วยหมุดโลก
    const did = DREAM_BEAT[e.id];
    if (did && s.dream && s.dream.status === 'open' && s.dream.id === did && !s.pendingEnd) dreamDone(s, res);
    if (e.id === 'A22' && s.dream && s.dream.status === 'open' && s.dream.id === 'follow_light' && F(s, 'followers')) dreamDone(s, res);
    if (e.id === 'A22' && s.dream && s.dream.status === 'open' && s.dream.id === 'cure' && F(s, 'followers') && s.dream.step >= 2) dreamDone(s, res);
    signNote(s, res, e);
  };

  S.year = function (s, res) {
    S.ensure(s);
    s.popPeak = Math.max(s.popPeak || 0, G.pop(s));
    const yh = s.yh || {}, A = alive(s);
    if (yh.starve) for (const c of A) if (['fearful', 'bitter'].includes(c.tr)) S.bond(c, -1);
    const q = (s.qh || []).slice(-4).map(x => x.v);
    if (q.length && q.reduce((a, b) => a + b, 0) / q.length >= 60 && A.length && R(s) < .35) S.bond(pick(s, A), 1);
    // คนที่ใจห่างจากคุณหนีไปในปีที่อดอยาก
    if (yh.starve) for (const c of A) {
      if (c.age < 14 || (c.mine && c.age < 16) || c.locked) continue;
      const p = (c.bd || 0) <= -2 ? .4 : c.tr === 'fearful' && (c.bd || 0) <= 0 ? .2 : 0;
      if (p && R(s) < p) { c.alive = false; c.how = 'gone'; res.notes.push(G.tagName(c.rel, c.name) + ' แอบหนีหายออกไปจากค่ายในคืนที่เสบียงหมดเกลี้ยงโดยไม่แม้แต่จะเอ่ยคำลา'); s.mem.push({ t: s.t, x: 'ถูก' + G.callName(c) + 'ทิ้งไปในปีที่อดอยาก', person: c.name }); }
    }
    infectYear(s, res);
  };

  // คนที่รักคุณพอ เอาตัวเข้ารับแทนในคืนที่คุณควรตาย (ครั้งเดียวต่อคน)
  const VIOLENT = ['wound', 'bandit', 'wolves', 'beastraid', 'army', 'smiler', 'hunted', 'mage', 'dark'];
  S.intercept = function (s, o) {
    if (!VIOLENT.includes(o.cause)) return false;
    S.ensure(s);
    const cand = alive(s).filter(c => c.age >= 14 && !c.sacr && !c.locked && (c.inf || 0) < 3 && ((c.bd || 0) >= 2 || (c.tr === 'brave' && (c.bd || 0) >= 1)));
    if (!cand.length) return false;
    const c = cand.sort((a, b) => (b.bd || 0) - (a.bd || 0))[0];
    if (R(s) >= (c.tr === 'brave' ? .7 : .45)) return false;
    c.alive = false; c.how = 'sacrifice'; c.sacr = true;
    s.pc.hp = Math.max(1, Math.min(s.pc.hpMax, 2));
    const res = S.curRes;
    const line = G.callName(c) + 'เอาตัวเข้ารับแทนคุณ ' + c.name + ' ตาย ส่วนคุณยังหายใจอยู่';
    if (res && res.notes) res.notes.push(line);
    s.mem.push({ t: s.t, x: 'รอดมาได้เพราะ' + G.callName(c) + 'ตายแทน', person: c.name });
    s.sacrifices = (s.sacrifices || []).concat({ name: c.name, rel: c.rel, t: s.t });
    for (const x of alive(s)) x.mm.push('grief');
    return true;
  };

  S.heir = function (s, prev, c, prevEnd) {
    if (s.dream && s.dream.status === 'open') s.dreamPrev = { id: s.dream.id, from: prev.name, step: s.dream.step, person: s.dream.person };
    if (s.dream) { s.dreamHist = (s.dreamHist || []).concat({ name: prev.name, id: s.dream.id, n: S.dreamName(s), status: s.dream.status }); }
    s.dream = null; s.dreamAskT = null; s.traceN = 0;
    const bd = c.bd || 0, mm = c.mm || [];
    const lines = [];
    if (bd >= 2) lines.push('คุณรัก' + prev.name + 'มากกว่าที่เคยพูดออกไป และทุกครั้งที่ลังเล คุณได้ยินเสียงของ' + prev.name + 'บอกให้เดินต่อ');
    else if (bd <= -2) lines.push('คุณไม่ได้ร้องไห้ตอนฝัง' + prev.name + ' มีบางอย่างระหว่างคุณสองคนที่ไม่เคยได้พูดกัน และตอนนี้ก็ไม่มีวันได้พูดแล้ว');
    if (mm.includes('sawleft')) lines.push('คุณยังจำวันที่' + prev.name + 'ทิ้งคนไว้ข้างหลังได้ และสัญญากับตัวเองว่าจะไม่ทำแบบนั้น');
    if (mm.includes('taught')) lines.push('มือของคุณยังจำวิธีที่' + prev.name + 'สอนไว้ได้ทุกขั้น');
    if (mm.includes('savedme')) lines.push('คุณยังจำคืนที่' + prev.name + 'ฝ่าอันตรายเข้ามาลากคุณออกไปได้ ชีวิตที่คุณมีตอนนี้ครึ่งหนึ่งเป็นของ' + prev.name);
    if (mm.includes('forgave')) lines.push(prev.name + 'เคยให้อภัยในสิ่งที่คุณเองยังไม่ให้อภัยตัวเอง คุณเลยรู้ว่าการให้อภัยทำได้จริง');
    if (mm.includes('promise')) lines.push('คุณเคยสัญญากับ' + prev.name + 'ไว้ข้อหนึ่ง และคุณยังจำได้ทุกคำ');
    if (lines.length) s.heirIntro = (s.heirIntro || '') + '\n\n' + lines.join(' ');
    if (bd >= 2) s.pc.san = Math.min(s.pc.sanMax, s.pc.san + 1);
    if ((c.inf || 0) >= 1 && !(G.feverImmune && G.feverImmune(s))) s.pc.fever = Math.max(s.pc.fever || 0, Math.min(2, c.inf));
    s.log.push({ t: s.t, mark: 'heir', gen: s.gen, name: s.pc.name, rel: c.rel, prev: prev.name, kin: G.KINS[s.pc.kin] ? G.KINS[s.pc.kin].n : '', will: !!s.pc.will });
    S.ensure(s);
  };

  S.born = function (s, meta) {
    s.legacy = ((meta && meta.legacy) || []).slice(0, 40).map(x => Object.assign({}, x));
    s.dream = null; s.legRecs = [];
    s.originPlace = s.place;
    S.ensure(s);
  };

  S.end = function (s) {
    s.legRecs = (s.legRecs || []).concat(S.lifeRecord(s));
    if (s.dream) s.end.dream = { n: S.dreamName(s), status: s.dream.status, id: s.dream.id, line: S.dreamLine(s) };
  };
  S.dreamLine = s => {
    const D = s.dream && G.DREAMS[s.dream.id]; if (!D) return '';
    const L = D.v || {}; const st = s.dream.status;
    const t = st === 'done' ? L.done : st === 'lost' ? L.lost : L.open;
    try { return G.fmt(s, typeof t === 'function' ? t(s) : (t || '')); } catch (e) { return ''; }
  };

  /* ================================================================ 5 สถิติความหายาก */
  // ตารางมาจาก tools/rarity.js (G.RARITY) · คืนค่าบรรทัดที่น่าสนใจที่สุด 4 ถึง 6 บรรทัด
  S.metrics = s => {
    const lin = s.lineage || [];
    const kids = (s.kidsBorn || 0);
    return {
      years: yr(s), age: s.pc.age, gens: s.gen, kids,
      saved: s.led ? s.led.saved : 0, killed: s.led ? s.led.killed : 0,
      qavg: s.end ? s.end.qavg || 0 : 0, pop: s.popPeak || G.pop(s),
      veil: s.t >= 408 ? 1 : 0, unity: s.end && s.end.id === 'unity' ? 1 : 0,
      dream: s.dreamsDone || 0, lost: s.comps.filter(c => !c.alive).length, kin: s.pc.kin, card: s.pc.card, lin: lin.length
    };
  };
  const pct = (arr, v) => { if (!arr || !arr.length) return null; let n = 0; for (const x of arr) if (x < v) n++; return Math.round(100 * n / arr.length); };
  const few = v => (v < 34 ? 'เพียง ' : 'ราว ') + v + '%';
  S.rarity = s => {
    const T = G.RARITY; if (!T) return [];
    const m = S.metrics(s), out = [];
    const add = (score, text) => out.push({ score, text });
    const p = k => pct(T[k], m[k]);
    if (m.years >= 1) { const v = p('years'); if (v != null) add(Math.abs(v - 50), v >= 50 ? 'สายชีวิตของคุณยืนกว่าผู้รอดชีวิต ' + v + '% ที่เริ่มต้นในวันฟ้าดับเดียวกัน' : 'ผู้รอดชีวิต ' + (100 - v) + '% อยู่ได้นานกว่าสายชีวิตของคุณ'); }
    if (T.veilShare != null) add(m.veil ? 60 - T.veilShare : 0, m.veil ? 'ผู้รอดชีวิต' + few(T.veilShare) + ' ได้เห็นม่านแหวก และคุณคือหนึ่งในนั้น' : '');
    if (T.unityShare != null && m.unity) add(90 - T.unityShare, 'ผู้รอดชีวิต' + few(T.unityShare) + ' อยู่ถึงคืนที่ลักซอนเนียจุดไฟดวงแรก');
    if (m.kids) { const v = p('kids'); if (v != null && v >= 60) add(v - 40, 'คุณมีลูก ' + m.kids + ' คน มากกว่าผู้รอดชีวิต ' + v + '%'); }
    if (m.saved) { const v = p('saved'); if (v != null && v >= 60) add(v - 40, 'คุณช่วยชีวิตคนไว้ ' + m.saved + ' คน มากกว่าผู้รอดชีวิต ' + v + '%'); }
    if (m.killed) { const v = p('killed'); if (v != null && v >= 70) add(v - 45, 'คุณพรากชีวิตไป ' + m.killed + ' ชีวิต มากกว่าผู้รอดชีวิต ' + v + '%'); }
    if (m.gens >= 2) { const v = p('gens'); if (v != null) add(v - 30, 'สายตระกูลของคุณสืบต่อ ' + m.gens + ' รุ่น มากกว่าผู้รอดชีวิต ' + v + '%'); }
    if (T.dreamShare != null && m.dream) add(80 - T.dreamShare, 'ผู้รอดชีวิต' + few(T.dreamShare) + ' ทำความปรารถนาของตัวเองสำเร็จ');
    if (T.kin && T.kin[m.kin] != null && T.kin[m.kin] < 30) add(70 - T.kin[m.kin], 'เผ่า' + G.KINS[m.kin].n + 'เกิดได้ราว 1 ใน ' + Math.max(2, Math.round(100 / Math.max(.5, T.kin[m.kin]))) + ' ของผู้รอดชีวิต');
    if (m.pop >= 10) { const v = p('pop'); if (v != null && v >= 70) add(v - 50, 'ชุมชนของคุณมีคนมากที่สุด ' + m.pop + ' คน มากกว่าผู้รอดชีวิต ' + v + '%'); }
    return out.filter(x => x.text).sort((a, b) => b.score - a.score).slice(0, 6).map(x => x.text);
  };

  /* ================================================================ บทส่งท้ายและม้วนเรื่อง */
  // บทส่งท้ายประกอบจากชิ้นข้อความใน events_finale.js (G.EPI) ตามสิ่งที่ตัวละครเคยทำ
  S.epilogue = s => {
    const E = G.EPI; if (!E) return [];
    const out = [];
    // มีคำบรรยายฉากจบที่ Non เขียน: ใช้แทนชิ้นที่ใช้ร่วม (gen) แล้ววางบรรทัดเฉพาะตัวไว้ก่อนย่อหน้าสุดท้ายของคำบรรยาย
    const story = s.end && s.end.story ? String(s.end.story).split(/\n\n+/).map(x => x.trim()).filter(Boolean) : null;
    for (const blk of E) {
      if (story && blk.gen) continue;
      let ok = true; try { ok = !blk.when || blk.when(s); } catch (e) { ok = false; }
      if (!ok) continue;
      let t = ''; try { t = typeof blk.t === 'function' ? blk.t(s) : blk.t; } catch (e) { t = ''; }
      if (Array.isArray(t)) t = t.filter(Boolean).join('\n\n');
      if (t) out.push(G.fmt(s, t));
      if (blk.stop) break;
    }
    if (story) { const last = story.length > 1 ? story.pop() : null; return story.concat(out, last ? [last] : []); }
    return out;
  };
  // ม้วนเรื่องตอนท้าย: ทุกปีที่ผ่านมา ทุกรุ่น
  S.roll = s => {
    const out = [], log = s.log || [];
    let gen = 0;
    const lin = s.lineage || [];
    for (const x of log) {
      if (x.mark === 'heir') { gen = x.gen; out.push({ kind: 'gen', text: (x.will && G.INH ? G.INH.WILL : 'รุ่นที่ ' + x.gen) + ' · ' + x.name + (x.kin ? ' เผ่า' + x.kin : ''), sub: x.rel + 'ของ' + x.prev }); continue; }
      if (!gen) { gen = 1; const first = lin[0]; out.push({ kind: 'gen', text: 'รุ่นที่ 1 · ' + (first ? first.name : s.pc.name) + (first ? ' เผ่า' + first.kin : ''), sub: '' }); }
      if (!x.title || x.title === 'พักทบทวน') continue;
      out.push({ kind: 'ev', y: Math.floor(x.t / 12), title: x.title, choice: x.choice, tier: x.tier });
    }
    return out;
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
