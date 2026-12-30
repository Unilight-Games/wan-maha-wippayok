/* วันมหาวิปโยค : ช่วงที่ 4 ของรายการ 27 ธ.ค. (ร่างกาย ครอบครัว และการปรับตัว) · เขียน 28 ธ.ค. 2026
   เลขข้อนับตามต้นฉบับที่ Non ส่งซ้ำ 28 ธ.ค. (เอกสารโปรเจกต์ "รายการ 43 ข้อ")
   · ข้อ 14 ประคองสติคนติดไข้มานา (ส่วนยารักษาอยู่ใน systems.js S.feverCured)
   · ข้อ 17 18 คนข้างกายที่เกิดก่อนและหลังวัฏจักรมานา และอาชีพในโลกเก่า
   · ข้อ 20 เลือดกับสติโตปีละ 1 ถึง 3 แต้ม ทอยหลังฉาก
   · ข้อ 25 นโยบายของตัวละคร (ต่อคนแปลกหน้า การล่า เนื้อคน แสงเทียน)
   · ข้อ 27 สวาลาน: ดูดจนสิ้นชีวิต ผู้เสพวิญญาณ ขอให้คนอื่นร่ายเวทแทน มองเห็นมานา
   · ข้อ 29 ยาอายุวัฒนะ · ข้อ 30 เทียน · ข้อ 34 ผู้ปกครองตัดสินใจแทนเด็ก
   ข้อความทั้งหมดอยู่ใน P4.T ลงแท็บ "สายพเนจร งาน ร้าน" ของ Google Sheet */
(function (G) {
  'use strict';
  // 30 ธ.ค.: ความผูกพันที่ลดทั้งกลุ่มพร้อมกันไม่ทำให้คนในครอบครัวกลายเป็นห่างเหิน (ลดได้ถึงยังไม่สนิท) ครอบครัวห่างเหินได้จากเรื่องของคนคนนั้นเองเท่านั้น
  const P4 = G.p4 = {};
  const H = () => G._h, E = () => G._eng;
  const R = s => H().R(s), ri = (s, n) => H().ri(s, n);
  const hs = t => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const alive = s => G.compsAlive(s);
  const note = (res, x) => { if (res && res.notes && x) res.notes.push(x); };
  const fx = (s, str, res) => H().applyFx(s, str, res);
  const pickOf = (s, key, L) => { s.p4t = s.p4t || {}; const u = s.p4t[key] = s.p4t[key] || []; let idx = L.map((x, i) => i).filter(i => !u.includes(i)); if (!idx.length) { u.length = 0; idx = L.map((x, i) => i); } const i = idx[ri(s, idx.length)]; u.push(i); return L[i]; };

  const T = P4.T = {
    // ข้อ 14 ประคองสติ
    tend_t: 'เฝ้าประคองสติ{n}ไว้ทุกคืน (ยา 1) · ชะลอพิษไข้ในตัวเขาลงราวหนึ่งปี',
    tend_rq: 'ต้องมียาอย่างน้อย 1',
    tend_ok: ['คุณนั่งเฝ้าข้าง{n}ทุกคืน กุมมือเขาไว้แน่นแล้วเล่าถึงเรื่องที่เขาเคยรัก ทุกครั้งที่แววตาของเขาเริ่มเหม่อลอยเย็นชา คุณเรียกชื่อซ้ำจนเขาหันกลับมามอง ไข้ยังคงฝังอยู่ แต่มันคืบคลานช้าลง',
      'คุณต้มยาให้{n}ดื่มทุกเช้าและดึงตัวเขาออกไปทำงานร่วมกับคนอื่นทุกวัน ไม่ปล่อยให้นั่งเงียบตามลำพังแม้แต่ชั่วโมงเดียว ความเย็นชาในอกเขาจึงถอยร่นลงไปได้อีกขั้น'],
    sm2_t: 'ปักหลักเฝ้าประคองสติเขาไว้ระหว่างรอทางรักษา',
    sm2_res: 'คุณประกาศกร้าวว่าจะเฝ้าเขาเองทุกคืนจนกว่าจะพบทางรักษา คนในกลุ่มหลายคนไม่เห็นด้วยแต่ไม่มีใครกล้าขวาง ตลอดฤดูนั้นคุณแทบไม่ได้ข่มตาหลับ และพิษไข้ในตัวเขาก็ลุกลามช้าลงจริง',
    tended: 'พิษไข้ในตัว{n}จะลุกลามช้าลงราวหนึ่งปี',
    // ข้อ 17 18 อาชีพในโลกเก่า
    pre: 'เกิดก่อนวัฏจักรมานา', post: 'เกิดหลังวัฏจักรมานา', oldkid: 'ยังเป็นเด็กตอนฟ้าดับ',
    // ข้อ 20 เลือดกับสติ
    grow_hp: 'สังขารของคุณแกร่งขึ้นจากการฝ่าฟันปีที่ผ่านมา เลือดสูงสุด +{n}',
    grow_san: 'จิตใจของคุณด้านชาและหนักแน่นขึ้นจากทุกเรื่องที่เผชิญ สติสูงสุด +{n}',
    // ข้อ 25 นโยบาย
    pol_head: 'นโยบาย',
    // ข้อ 27 สวาลาน
    ask_t: ' โดยขอให้{n}ร่ายเวท{sp}ให้',
    ask_adv: 'ได้เปรียบเพราะ{n}ร่ายเวท{sp}หนุนหลังให้',
    ask_note: '{n}ร่ายเวท{sp}แทนคุณ ก่อนจะทรุดนั่งหอบหายใจอยู่นานกว่าเรี่ยวแรงจะกลับมา',
    sight: 'คุณมองเห็นกระแสมานาบิดเบี้ยวหมุนวนผิดจังหวะอยู่ในอกของ{n} ไข้มานาเกาะกินเขาเข้าให้แล้ว',
    nomagic: 'สวาลานร่ายเวทไม่ได้ ต้องขอแรงคนอื่นร่ายแทน',
    soul_hunt: ['คืนนั้นคุณสะกดรอยตามตะเกียงชีวิตดวงหนึ่งที่ส่องริบหรี่ห่างออกไปจากค่าย เจ้าของมันเป็นคนพเนจรที่นอนขดตัวอยู่ลำพัง คุณกดฝ่ามือลงบนอกเขาค้างไว้จนแสงนั้นดับสนิท ไออุ่นแล่นพล่านทั่วร่างจนบาดแผลทุกแห่งปิดสนิท และศีรษะก็โล่งโปร่งจนไม่เหลือความปวดร้าวค้างอยู่',
      'คุณย่องตามคนหาของป่าเข้าไปในซากโรงสีร้าง เขาสิ้นใจก่อนจะทันได้ส่งเสียงร้อง ตอนที่คุณก้าวออกมา มานาของเขาเอ่อล้นอยู่ในทุกเส้นเลือดของคุณ พร้อมความทรงจำเรื่องวิธีวางบ่วงดักกระต่ายที่แจ่มชัดในหัว'],
    soul_seen: ['มีคนในกลุ่มบังเอิญเห็นคุณเดินย้อนกลับมาจากทิศที่ศพนอนแข็งอยู่ นับแต่วันนั้นไม่มีใครกล้าปูที่นอนใกล้คุณอีกเลย',
      'ข่าวเรื่องศพซีดขาวไร้รอยแผลแพร่ไปถึงค่ายข้างเคียงเร็วกว่าที่คิด พวกเขาจึงเริ่มจัดเวรยามถือคบไฟเฝ้ากันทุกคืน'],
    soul_miss: ['คืนนั้นคุณแกะรอยตามตะเกียงชีวิตดวงหนึ่งไปจนเกือบสาง แต่เจ้าของมันไหวตัวทันและวิ่งแทรกหนีเข้าไปในฝูงคน คุณจึงต้องเดินมือเปล่ากลับค่ายพร้อมความกระหายที่ยังบีบแน่นอยู่ในอก'],
    over_t: 'ดูดกลืนจนตะเกียงชีวิตของเขาดับสนิท',
    over_res: 'คุณกดมือค้างไว้บนอกเขาไม่ยอมปล่อยจนแสงสุดท้ายในร่างนั้นดับวูบ เลือดดำในเส้นเลือดอุ่นวาบจนบาดแผลทุกแห่งสมานตัว ศีรษะโล่งชัด และความทรงจำทั้งหมดที่เขาเคยเรียนรู้ก็ไหลทะลักเข้ามาในหัวคุณ ส่วนคนที่ยื่นข้อมือให้คุณไม่ลุกขึ้นมาหายใจอีกเลย',
    over_rq: 'ต้องมีคนข้างกายที่เป็นผู้ใหญ่',
    fullheal: 'เลือดและสติของคุณฟื้นคืนเต็มเปี่ยม พร้อมบทเรียนที่สูบกลืนมาจากชีวิตนั้น',
    // ข้อ 29 ยาอายุวัฒนะ
    ex_title: 'ขวดยาจากห้องทดลองคณะแพทย์',
    ex_text: 'ใต้ซากหอสมุดของคณะแพทย์เก่า คุณเจอห้องลับที่ประตูเหล็กยังคงปิดสนิท ด้านในมีตู้กระจกแตกละเอียด โครงกระดูกในชุดคลุมสีขาวเปื้อนฝุ่น และขวดแก้วเล็กหนึ่งใบที่บรรจุของเหลวสีดำปนเงินซึ่งไหลวนอยู่ในขวดเองโดยไม่มีใครแตะ\n\nป้ายกระดาษข้างขวดมีรอยหมึกจาง ๆ เขียนกำกับไว้ว่า ชุดทดลองที่สิบเจ็ด ยาอายุวัฒนะ ห้ามใช้กับผู้ที่ยังอยากเป็นมนุษย์อยู่',
    ex_c0: 'กรอกยานั้นลงคอเอง', ex_c1: 'กรอกยาให้{n}ที่ใกล้สิ้นลม', ex_c1rq: 'ต้องมีคนข้างกายที่ชราหรือป่วยหนัก',
    ex_c2: 'เก็บขวดยาไว้ขายให้พ่อค้าที่ไม่ซักถามที่มา', ex_c3: 'ทุบขวดยาทิ้งแล้วปิดตายประตูห้องตามเดิม',
    ex_ok: 'ของเหลวนั้นเย็นจัดจนปลายลิ้นชาหนึบ มันไหลลงคอแล้วแล่นซ่านออกไปถึงปลายนิ้ว คืนนั้นคุณนอนตัวสั่นกระตุกอยู่บนพื้นหินจนหัวใจหยุดเต้นไปชั่วอึดใจ รุ่งเช้าคุณลืมตาตื่นขึ้นมาเห็นตะเกียงชีวิตสว่างวาบอยู่ในอกของทุกคน ผิวของคุณซีดเย็น เลือดในกายแปรเปลี่ยนเป็นสีดำ และคุณรับรู้ได้เต็มอกว่าความชราจะไม่มาเยือนร่างนี้อีกต่อไป',
    ex_mix: 'ตัวยาแผดเผาอวัยวะภายในของคุณติดต่อกันสามวันเต็ม คนในกลุ่มนึกว่าคุณขาดใจตายไปแล้วถึงสองครั้ง กว่าจะฝืนลุกขึ้นยืนได้ ร่างของคุณก็แปรเปลี่ยนเป็นสวาลานโดยสมบูรณ์ แต่เศษเสี้ยวความทรงจำในอดีตถูกเผาหายไปพร้อมร่างเดิม',
    ex_bad: 'ร่างกายของคุณต่อต้านยานั้นอย่างรุนแรง คุณสำรอกของเหลวสีดำปนลิ่มเลือดออกมาจนหมดไส้หมดพุงและนอนซมอยู่หลายสัปดาห์ ยาที่เหลือในขวดหกซึมหายลงไปตามร่องพื้นหินไม่เหลือแม้แต่หยดเดียว',
    ex_c1res: '{n}กลืนของเหลวสีดำลงคอด้วยมือที่สั่นระริก ตลอดคืนนั้นคุณนั่งฟังเสียงลมหายใจของเขาขาดห้วงแล้วกลับมาใหม่ซ้ำแล้วซ้ำเล่า ครั้นฟ้าสาง เขาลืมตาขึ้นจ้องทะลุมาถึงตะเกียงชีวิตในอกคุณ ผิวหนังของเขาซีดเย็น และสังขารนั้นจะไม่แก่ชราลงอีกเลย',
    ex_c2res: 'คุณห่อขวดแก้วด้วยเศษผ้าหลายชั้นแล้วยัดเก็บไว้ก้นย่าม พ่อค้าคนแรกที่ได้เห็นของข้างในยอมควักของแลกจ่ายให้สูงเกินกว่าที่คุณกล้าเอ่ยปากขอ',
    ex_c3res: 'คุณฟาดขวดแก้วแตกกระจายลงบนพื้นหิน ของเหลวสีดำดิ้นกระตุกไปมาอยู่ครู่หนึ่งก่อนจะซึมหายลงร่องหิน คุณผลักประตูเหล็กปิดสนิทและไม่เคยแพร่งพรายเรื่องห้องนี้ให้ใครฟังอีกเลย',
    became: 'คุณแปรเปลี่ยนเป็นสวาลาน ร่างนี้ไร้อายุขัยตราบใดที่ยังดูดกลืนชีวิตอื่น ร่ายเวทมนตร์ไม่ได้อีก และจำต้องสูบกลืนมานาจากสิ่งมีชีวิตเพื่อประทังความกระหาย',
    became_c: '{n}แปรเปลี่ยนเป็นสวาลานผู้ไร้อายุขัย',
    vial: 'ขวดเลือดผนึกเวทในย่ามแตกโพล๊ะออกเองในจังหวะที่คุณใกล้หมดสติ เลือดอุ่นในขวดซึมเข้าปิดปากแผลฉกรรจ์จนคุณฝืนลุกขึ้นยืนได้อีกครั้ง',
    // ข้อ 30 เทียน
    nolight_rest: 'มืดเกินกว่าจะนั่งเล่าเรียนหรือคุยกันยามค่ำคืน',
    noclock: 'คุณเลิกนับวันคืนไปนานแล้ว รู้เพียงแค่ตอนนี้อากาศหนาวหรืออุ่นลงเท่านั้น',
    darkadapt: 'ดวงตาของคุณชินชากับความมืดจนแยกแยะเงาร่างรอบตัวได้โดยไม่ต้องพึ่งเทียน ความมืดไม่อาจกัดกินใจคุณได้อีก แต่กาลเวลากลับเลือนหายไปจากความทรงจำ',
    // ข้อ 34 ผู้ปกครอง
    g_pick: ' · {n}ตัดสินใจทางนี้',
    g_defy: ' · ฝืนคำของ{n}',
    g_defyWhy: 'ฝืนคำของผู้ปกครอง',
    g_defyNote: '{n}ปิดปากเงียบไม่ยอมคุยกับคุณไปทั้งวันหลังจากที่คุณขัดคำสั่งเขา'
  };

  /* ================================================================ ข้อ 34 ผู้ปกครองตัดสินใจแทน */
  // ผู้ปกครอง: แม่ พ่อ ยาย หรือผู้อาวุโสของเผ่าที่เป็นผู้ใหญ่และยังอยู่ด้วยกัน
  // 28 ธ.ค. 13:52 Non สั่งให้เลิกใช้: ผู้ปกครองเลือกแทนได้ไม่สมเหตุสมผลหลายเรื่อง ผู้เล่นตัดสินใจเองทุกวัย (เปิดกลับได้ที่ P4.GUARD_ON)
  P4.GUARD_ON = false;
  P4.guardian = s => {
    if (!P4.GUARD_ON || G.isAdult(s)) return null;
    return alive(s).filter(c => ['mother', 'father', 'grand', 'clan'].includes(c.kind) && !c.locked && G.compAdult(s, c)).sort((a, b) => (b.bd || 0) - (a.bd || 0))[0] || null;
  };
  // ทางที่ผู้ปกครองเลือก: ทางที่มีโอกาสสำเร็จมากที่สุด เอนตามนิสัยของเขา
  const TR_TAG = { brave: ['fight'], fearful: ['hide'], kind: ['people', 'music'], healer: ['medic'], devout: ['music'], sly: ['street'], wanderer: ['wild'], dreamer: ['learned'] };
  function guardPick(s, e, ch, g) {
    let best = null, bs = -99;
    for (const x of ch) {
      if (x.locked || x.m) continue;
      const c = e.ch[x.i] || {};
      let sc = x.stat ? (x.mod || 0) + (x.adv ? 1.5 : 0) - (x.dis ? 1.5 : 0) : 1.2;
      if ((TR_TAG[g.tr] || []).includes(c.tag)) sc += 1.5;
      if (g.tr === 'fearful' && c.tag === 'fight') sc -= 2;
      if (g.tr === 'brave' && !x.stat) sc -= .5;
      if (c.cost) sc -= .5;
      if (sc > bs) { bs = sc; best = x; }
    }
    return best;
  }
  /* ================================================================ ข้อ 27 สวาลานขอให้คนอื่นร่ายเวทแทน */
  // คนข้างกายที่วาดวงแหวนเป็นร่ายเวทพื้นฐานถึงขั้นสามที่ตรงกับเรื่องให้ได้ ฤดูละครั้ง
  P4.askCaster = function (s, tag) {
    if (!G.swalan || !G.swalan.is(s) || !tag || !G.magic) return null;
    if (s.p4ask === Math.floor(s.t / 3)) return null;
    const c = alive(s).find(c => G.compAdult(s, c) && G.magic.ring(s, c));
    if (!c) return null;
    const M = G.magic, lv = (c.sk || []).includes('mana') ? 3 : 2;
    let sp = null;
    for (const id of Object.keys(M.SPELLS)) { const S = M.SPELLS[id]; if (S.arc <= lv && S.tags.includes(tag) && (!sp || S.pw < M.SPELLS[sp].pw)) sp = id; }
    return sp ? { c, sp } : null;
  };

  const view0 = G.view;
  G.view = function (s) {
    const v = view0(s);
    if (!v || !v.choices || !s.cur || ['Y', 'Q'].includes(s.cur)) return v;
    const e = G.event(s.cur, s);
    if (!e || e.L === 'Y') return v;
    // สวาลาน: ทางที่มีป้ายเวทแต่ไม่มีเวทของตัวเองหรือพลังจิตช่วย
    if (G.swalan && G.swalan.is(s)) {
      const add = [];
      for (const x of v.choices) {
        if (x.m || x.locked || !x.stat || x.adv) continue;
        const c = e.ch[x.i]; if (!c || !c.tag || c.spell) continue;
        if (v.choices.some(y => y.i === x.i && y.m)) continue;
        const a = P4.askCaster(s, c.tag); if (!a) continue;
        const nm = G.callName(a.c), sn = G.magic.SPELLS[a.sp].n;
        add.push(Object.assign({}, x, { m: 'ask', ask: { who: a.c.name, sp: a.sp }, adv: !x.dis, dis: false, cancel: x.dis, t: x.t + T.ask_t.replace('{n}', nm).replace('{sp}', sn), advBy: T.ask_adv.replace('{n}', nm).replace('{sp}', sn) }));
      }
      for (const y of add) { const k = v.choices.findIndex(z => z.i === y.i); v.choices.splice(k + 1, 0, y); }
    }
    // ผู้ปกครองตัดสินใจแทน
    const g = P4.guardian(s);
    if (g && !e.kidOwn && !e.beatOnly && v.choices.filter(x => !x.locked).length > 1) {
      const p = guardPick(s, e, v.choices, g);
      if (p) {
        const nm = G.callName(g);
        for (const x of v.choices) {
          if (x.locked || x.m) continue;
          if (x === p) { x.guard = 1; x.t = x.t + T.g_pick.replace('{n}', nm); }
          else { x.defy = g.name; x.t = x.t + T.g_defy.replace('{n}', nm); if (x.stat && !x.adv) { x.dis = true; x.disWhy = (x.disWhy || []).concat(T.g_defyWhy); } else if (x.stat && x.adv) { x.adv = false; x.cancel = true; } }
        }
      }
    }
    return v;
  };
  const choose0 = G.choose;
  G.choose = function (s, i, m) {
    const v0 = G.view(s), pick = v0 && v0.choices.find(x => x.i === i && !!x.m === !!m && (m !== 'ask' || x.ask));
    // ทางขอให้คนอื่นร่าย: เกมหลักเห็นเป็นทางปกติที่ได้เปรียบ
    if (m === 'ask' && pick && pick.ask) {
      const vw = G.view; G.view = st => { const vv = vw(st); vv.choices = vv.choices.filter(x => !(x.i === i && !x.m)).map(x => x === pick || (x.i === i && x.m === 'ask') ? Object.assign({}, x, { m: undefined }) : x); return vv; };
      let res; try { res = choose0(s, i, undefined); } finally { G.view = vw; }
      if (res) { s.p4ask = Math.floor(s.t / 3); const c = alive(s).find(c => c.name === pick.ask.who); note(res, T.ask_note.replace('{n}', c ? G.callName(c) : pick.ask.who).replace('{sp}', G.magic.SPELLS[pick.ask.sp].n)); }
      return res;
    }
    const res = choose0(s, i, m);
    if (res && pick && pick.defy) {
      const g = alive(s).find(c => c.name === pick.defy);
      if (g) { g.bd = (g.bd || 0) - 1; note(res, T.g_defyNote.replace('{n}', G.callName(g))); }
      s.defyN = (s.defyN || 0) + 1;
    }
    return res;
  };

  /* ================================================================ ข้อ 27 สวาลาน: ใช้เวทไม่ได้ และมองเห็นมานา */
  if (G.magic) {
    const can0 = G.magic.can; G.magic.can = s => !(G.swalan && G.swalan.is(s)) && can0(s);
    const off0 = G.magic.offers; G.magic.offers = s => (G.swalan && G.swalan.is(s)) ? [] : off0(s);
    const lw0 = G.magic.lockWhy; G.magic.lockWhy = (s, id) => (G.swalan && G.swalan.is(s)) ? T.nomagic : lw0(s, id);
  }
  const adv0 = G.advTags;
  G.advTags = s => { const o = adv0(s); if (G.swalan && G.swalan.is(s)) o.add('mana'); return o; };

  /* ================================================================ ข้อ 25 นโยบายของตัวละคร */
  // แกนละหนึ่งค่า เลือกได้ในแผงข้าง · เปลี่ยนได้ทุกเมื่อ · ผลเกิดในการออกหาของและรอบดูแลกลุ่ม
  P4.POL = {
    people: { n: 'ต่อคนกลุ่มอื่น', d: 'ทำอย่างไรเมื่อเจอคนแปลกหน้าระหว่างทาง', opts: {
      hide: { n: 'หลบซ่อน', d: 'ความปลอดภัย +5 · พบพ่อค้าและคนที่มาขอเข้ากลุ่มน้อยลง' },
      friend: { n: 'พยายามผูกมิตร', d: 'คนแปลกหน้ามาขอเข้ากลุ่มและแลกของบ่อยขึ้น · บางครั้งถูกโกง' },
      raid: { n: 'ปล้น', d: 'ได้ของแลกและเสบียงจากคนอื่น · ความไว้ใจในกลุ่มลดลง และถูกล้างแค้นบ่อยขึ้น' },
      soul: { n: 'ผู้เสพวิญญาณ', d: 'ออกล่าคนเพื่อดูดกลืนชีวิตจนหมด ได้เลือดและสติเต็มพร้อมบทเรียน · ทุกครั้งคือการฆ่าคน', kin: 'swalan' } } },
    hunt: { n: 'การล่าสัตว์', d: 'ล่าแค่ไหนเมื่อออกหาอาหาร', opts: {
      daily: { n: 'ล่าพอรอดวันต่อวัน', d: 'ได้อาหารตามปกติ' },
      hoard: { n: 'ล่าเพื่อกักตุนและขาย', d: 'ได้อาหารกับของแลกมากขึ้น · สัตว์ในถิ่นหมดเร็ว อยู่นานแล้วหาอาหารยากขึ้น' },
      keep: { n: 'ล่าแบบอนุรักษ์', d: 'ได้อาหารน้อยลงบ้าง · สัตว์ในถิ่นหมดช้า อยู่ที่เดิมได้นานกว่า' } } },
    flesh: { n: 'เนื้อคน', d: 'จะกินเนื้อคนหรือไม่เมื่อมีศพอยู่ตรงหน้า', opts: {
      never: { n: 'ไม่กินเลย', d: 'อดอยากหนักกว่าเมื่อเสบียงหมด' },
      starve: { n: 'กินเมื่ออดอยาก', d: 'เมื่อเสบียงหมด บางครั้งได้เสบียงจากศพ · เสียสติและคนในกลุ่มบางคนรับไม่ได้' },
      eat: { n: 'กินเป็นปกติ', d: 'ได้เสบียงจากศพบ่อย · คนในกลุ่มบางคนรับไม่ได้ และถูกจดจำในทางร้าย' } } },
    light: { n: 'แสงเทียน', d: 'ใช้เทียนนับวันและให้แสงยามค่ำหรือไม่', opts: {
      use: { n: 'ใช้เทียน', d: 'ใช้เทียนตามปกติ' },
      none: { n: 'ไม่ใช้เทียนเลย', d: 'เก็บเทียนไว้แลก · ปีแรกความมืดกัดกินสติ หลังจากนั้นตาชินกับความมืด แต่เล่าเรียนตอนพักไม่ได้และลืมวันเวลา' } } }
  };
  P4.polDef = { people: 'hide', hunt: 'daily', flesh: 'never', light: 'use' };
  P4.pol = (s, ax) => (s.pol && s.pol[ax]) || P4.polDef[ax];
  P4.polOpts = (s, ax) => Object.keys(P4.POL[ax].opts).filter(k => { const o = P4.POL[ax].opts[k]; return !o.kin || G.isKin(s, o.kin); });
  P4.setPol = (s, ax, v) => { if (!P4.POL[ax] || !P4.POL[ax].opts[v] || !P4.polOpts(s, ax).includes(v)) return; s.pol = s.pol || {}; s.pol[ax] = v; if (ax === 'light' && v === 'none' && s.noLightT == null) s.noLightT = s.t; if (ax === 'light' && v === 'use') s.noLightT = null; };
  P4.polShown = s => s.t >= 3; // ตัวละครเริ่มเลือกวิถีของตัวเองหลังผ่านฤดูแรก

  const safe0 = G.safety;
  if (safe0) G.safety = s => { const f = safe0(s); if (P4.pol(s, 'people') === 'hide') { f.v = Math.min(100, f.v + 5); f.hide += 5; } if (P4.pol(s, 'people') === 'raid' || P4.pol(s, 'people') === 'soul') f.v = Math.max(0, f.v - 5); if (s.flags.wardstone && s.home) { f.v = Math.min(100, f.v + 10); f.def += 10; } if (G.magic && G.magic.dailyOn(s, 'barrier')) { f.v = Math.min(100, f.v + 10); f.def += 10; } return f; };

  /* ================================================================ ข้อ 30 เทียน */
  // ตามองในที่มืดได้ (สวาลาน ไนท์เอลฟ์ และลูกครึ่งไนท์เอลฟ์) ไม่ต้องใช้เทียน · นโยบายไม่ใช้เทียน
  P4.darkSight = s => G.isKin(s, 'swalan') || G.kinsOf(s).includes('nightelf') || s.pc.kin === 'nightelf';
  P4.noCandle = s => P4.darkSight(s) || P4.pol(s, 'light') === 'none' || (s.ringlampT != null && s.t < s.ringlampT);
  P4.darkAdapted = s => P4.darkSight(s) || (P4.pol(s, 'light') === 'none' && s.noLightT != null && s.t - s.noLightT >= 12);
  P4.dark = s => !P4.darkSight(s) && ((P4.pol(s, 'light') === 'none') || (s.lack && s.lack.candle != null && s.t - s.lack.candle <= 3 && s.t < 408));
  P4.noClock = s => P4.pol(s, 'light') === 'none' && s.noLightT != null && s.t - s.noLightT >= 12 && !P4.darkSight(s);
  P4.forageMod = s => (P4.dark(s) && !P4.darkAdapted(s) ? -1 : 0);
  // นโยบายการล่า: กักตุนได้อาหารกับของแลกมากขึ้นแต่สัตว์ในถิ่นหมดเร็ว · อนุรักษ์ได้น้อยลงแต่อยู่ที่เดิมได้นาน
  P4.forageYield = function (s, y, g, F, res) {
    const h = P4.pol(s, 'hunt'), food = F === 'food' || F === 'mix';
    if (!food || g < 1) return;
    if (h === 'hoard') { y.food += 1; if (ri(s, 3) === 0) y.salv += 1; }
    else if (h === 'keep' && y.food >= 2 && ri(s, 2) === 0) y.food -= 1;
  };
  if (G.WANDER && G.WANDER.stay) { const st0 = G.WANDER.stay; G.WANDER.stay = s => st0(s) * ({ hoard: 1.6, keep: .6 }[P4.pol(s, 'hunt')] || 1); }
  const LEARN = ['skill', 'psi', 'spell', 'teach', 'stat', 'tend'];
  const off0 = G.offers;
  G.offers = function (s) {
    let L = off0(s);
    if (P4.dark(s) && s.t < 408) {
      const had = L.some(o => LEARN.includes(o.kind));
      L = L.filter(o => !LEARN.includes(o.kind));
      if (had) L.push({ kind: 'p4dark', id: '', cost: 999 });
    }
    return L.concat(tendOffers(s));
  };
  const ext = G.offerExt = G.offerExt || {};
  ext.p4dark = { label: () => ({ t: T.nolight_rest, req: () => false, rq: T.nolight_rest }), buy: () => ['', ''] };

  /* ================================================================ ข้อ 14 ประคองสติคนติดไข้ */
  function tendOffers(s) {
    if (P4.dark(s) && s.t < 408) return [];
    const y = Math.floor(s.t / 12);
    return s.comps.filter(c => (c.alive || c.locked) && (c.inf || 0) >= 1 && (c.inf || 0) < 3 && (c.noticed || c.locked) && c.tendY !== y).slice(0, 1).map(c => ({ kind: 'tend', id: c.name, cost: 0, rcost: 'med-1' }));
  }
  const tendDo = (s, c, res) => { c.infT = Math.max(c.infT || 0, s.t); c.tendY = Math.floor(s.t / 12); c.bd = (c.bd || 0) + 1; c.touchT = s.t; note(res, T.tended.replace('{n}', G.callName(c))); };
  ext.tend = {
    label: (s, o) => { const c = s.comps.find(x => x.name === o.id); return { t: T.tend_t.replace('{n}', c ? G.callName(c) : o.id), req: s2 => s2.res.med >= 1, rq: T.tend_rq }; },
    buy: (s, o) => { const c = s.comps.find(x => x.name === o.id); if (!c || s.res.med < 1) return ['', '']; s.res.med -= 1; tendDo(s, c, null); return [pickOf(s, 'tend', T.tend_ok).replace(/\{n\}/g, G.callName(c)) + ' · ' + T.tended.replace('{n}', G.callName(c)), '']; }
  };

  /* ================================================================ ข้อ 17 18 คนข้างกายก่อนและหลังวัฏจักรมานา */
  // อาชีพในโลกเก่าของคนที่โตเป็นผู้ใหญ่แล้วตอนฟ้าดับ แต่ละอาชีพให้ทักษะที่ติดตัวมา (k: ทักษะในเกม)
  P4.JOBS = [
    { id: 'farmer', n: 'ชาวนา', k: ['farm', 'forage'] }, { id: 'shepherd', n: 'คนเลี้ยงแกะบนเนิน', k: ['farm', 'hunt'] },
    { id: 'hunter', n: 'พรานป่า', k: ['hunt', 'hide'] }, { id: 'trapper', n: 'คนดักสัตว์ขายขน', k: ['hunt', 'fire'] },
    { id: 'fisher', n: 'ชาวประมง', k: ['sea', 'farm'] }, { id: 'sailor', n: 'กะลาสีเรือสินค้า', k: ['sea', 'fight'] },
    { id: 'ferry', n: 'คนแจวเรือข้ามฟาก', k: ['sea'] }, { id: 'smith', n: 'ช่างตีเหล็ก', k: ['fire', 'fight'] },
    { id: 'miner', n: 'คนงานเหมืองถ่านหิน', k: ['dark', 'fire'] }, { id: 'carpenter', n: 'ช่างไม้', k: ['fire', 'forage'] },
    { id: 'mason', n: 'ช่างก่อหิน', k: ['calm', 'street'] }, { id: 'cook', n: 'พ่อครัวโรงเตี๊ยม', k: ['farm', 'herbs'] },
    { id: 'baker', n: 'คนทำขนมปัง', k: ['farm', 'fire'] }, { id: 'brewer', n: 'คนต้มเหล้า', k: ['herbs', 'farm'] },
    { id: 'nurse', n: 'นางพยาบาลโรงพยาบาลเมือง', k: ['medic', 'calm'] }, { id: 'doctor', n: 'หมอประจำเมือง', k: ['medic', 'learned'] },
    { id: 'apoth', n: 'เภสัชกร', k: ['herbs', 'medic'] }, { id: 'midwife', n: 'หมอตำแย', k: ['medic', 'herbs'] },
    { id: 'teacher', n: 'ครูประจำหมู่บ้าน', k: ['learned', 'calm'] }, { id: 'scribe', n: 'เสมียนที่ว่าการ', k: ['learned', 'street'] },
    { id: 'priest', n: 'นักบวช', k: ['calm', 'music'] }, { id: 'soldier', n: 'ทหารประจำการ', k: ['fight', 'hide'] },
    { id: 'guard', n: 'ยามเฝ้าประตูเมือง', k: ['fight', 'street'] }, { id: 'merchant', n: 'พ่อค้าผ้า', k: ['street', 'learned'] },
    { id: 'peddler', n: 'คนเร่ขายของ', k: ['street', 'hide'] }, { id: 'thief', n: 'นักล้วงกระเป๋า', k: ['street', 'hide'] },
    { id: 'musician', n: 'นักดนตรีโรงละคร', k: ['music', 'street'] }, { id: 'actor', n: 'นักแสดงคณะเร่', k: ['music', 'hide'] },
    { id: 'tailor', n: 'ช่างตัดเสื้อ', k: ['calm', 'fire'] }, { id: 'chandler', n: 'ช่างหล่อเทียน', k: ['fire', 'dark'] },
    { id: 'lamp', n: 'คนจุดตะเกียงถนน', k: ['dark', 'street'] }, { id: 'student', n: 'นักศึกษาวิชาเวท', k: ['mana', 'learned'] },
    { id: 'artificer', n: 'ช่างเครื่องมานา', k: ['mana', 'fire'] }, { id: 'courier', n: 'คนส่งสาร', k: ['hide', 'forage'] },
    { id: 'gardener', n: 'คนสวนในคฤหาสน์ขุนนาง', k: ['farm', 'herbs'] }, { id: 'digger', n: 'สัปเหร่อ', k: ['calm', 'dark'] },
    { id: 'nanny', n: 'พี่เลี้ยงเด็ก', k: ['calm', 'medic'] }, { id: 'servant', n: 'คนรับใช้ในคฤหาสน์', k: ['street', 'calm'] },
    { id: 'woodcut', n: 'คนตัดไม้', k: ['fire', 'forage'] }, { id: 'herbal', n: 'คนเก็บสมุนไพรขายตลาด', k: ['herbs', 'forage'] }
  ];
  // ปีที่เกิดเทียบกับวันฟ้าดับ (เดือน 0): อายุตอนนี้มากกว่าเวลาที่ผ่านไปคือเกิดก่อน
  P4.era = (s, c) => {
    if (c.era) return c.era;
    const atFall = (c.age || 0) - s.t / 12;
    c.era = atFall >= 0 && !c.bornT ? 'pre' : 'post';
    if (c.era === 'pre' && atFall >= 16 && !c.job) {
      const J = P4.JOBS[hs(s.seed + ':' + c.name + ':' + (c.sex || '')) % P4.JOBS.length];
      c.job = J.id; c.sk = [...new Set((c.sk || []).concat(J.k.filter(k => G.SKILLS[k])))];
    }
    return c.era;
  };
  P4.jobOf = c => c.job ? (P4.JOBS.find(j => j.id === c.job) || {}).n || '' : '';
  P4.eraLine = (s, c) => { P4.era(s, c); return c.era === 'pre' ? (c.job ? T.pre + ' · ' + P4.jobOf(c) : T.oldkid) : T.post; };
  const markEra = s => { for (const c of s.comps) if (!c.era) P4.era(s, c); };

  /* ================================================================ ข้อ 20 เลือดกับสติโตทุกปี */
  // ทอยหลังฉากทุกปี: เลือดสูงสุด +1 ถึง +3 สติสูงสุด +1 ถึง +2 จนถึงเพดาน (เลือด 8 + ฐาน · สติ 5 + ฐาน)
  // คนที่ทนทานเพราะฝึกร่างกาย (VIT 2 ขึ้นไป) หรือปรับร่างให้ทนหนาวได้ โตเร็วขึ้นหนึ่ง · คนที่ข่มใจเป็น สติโตเร็วขึ้นหนึ่ง
  // ชดเชยด้วยการฟื้นเลือดประจำฤดูที่เท่าเดิม แผลจึงหายช้าลงเมื่อเทียบกับเลือดที่มีมากขึ้น
  P4.grow = function (s, res) {
    const pc = s.pc;
    if (pc.hpBase == null) pc.hpBase = pc.hpMax;
    if (pc.sanBase == null) pc.sanBase = pc.sanMax;
    if (s.p4growY === Math.floor(s.t / 12)) return; s.p4growY = Math.floor(s.t / 12);
    const capH = pc.hpBase + 8, capS = pc.sanBase + 5;
    const d = ri(s, 6) + 1, h = (d <= 2 ? 1 : d <= 5 ? 2 : 3) + ((pc.st.VIT || 0) >= 2 || G.hasAd(s, 'coldbody') ? 1 : 0);
    const e = ri(s, 6) + 1, m = (e <= 3 ? 1 : 2) + (G.hasSkill(s, 'calm') ? 1 : 0);
    const oldAge = (() => { const sp = G.lifeSpan(pc.kin, pc.lifeMod); return sp && pc.age >= sp.from; })();
    if (oldAge) return;
    const dh = Math.max(0, Math.min(h, capH - pc.hpMax)), ds = Math.max(0, Math.min(m, capS - pc.sanMax));
    if (dh) { pc.hpMax += dh; pc.hp += dh; if (res && res.chips) res.chips.push({ k: 'hp', d: dh }); note(res, T.grow_hp.replace('{n}', dh)); }
    if (ds && !(pc.fever >= 2)) { pc.sanMax += ds; pc.san += ds; note(res, T.grow_san.replace('{n}', ds)); }
  };

  /* ================================================================ รอบดูแลกลุ่มและรอบปี */
  P4.season = function (s, res) {
    markEra(s);
    if (s.flags.bloodvial && s.pc.hp <= 2 && s.pc.hp > 0) { s.flags.bloodvial = 0; const d = Math.min(4, s.pc.hpMax - s.pc.hp); s.pc.hp += d; if (res && res.chips) res.chips.push({ k: 'hp', d }); note(res, T.vial); }
    // สวาลานเห็นไข้มานาในอกของคนข้างกาย
    if (G.swalan && G.swalan.is(s)) for (const c of alive(s)) if ((c.inf || 0) >= 1 && !c.noticed) { c.noticed = true; note(res, T.sight.replace('{n}', G.callName(c))); break; }
    // ไม่มีเทียนเลย: ปีแรกเสียสติ หลังจากนั้นตาชินกับความมืด
    if (P4.pol(s, 'light') === 'none' && !P4.darkSight(s) && s.t < 408) {
      if (s.noLightT == null) s.noLightT = s.t;
      if (s.t - s.noLightT < 12) { if (ri(s, 3) === 0) E().mind(s, -1, res); }
      else if (!s.flags.darkadapt) { s.flags.darkadapt = 1; note(res, T.darkadapt); }
    }
    peopleSeason(s, res); if (s.pendingEnd) return;
    fleshSeason(s, res);
  };
  const year0 = G.sys && G.sys.year;
  if (G.sys) G.sys.year = function (s, res) { if (year0) year0(s, res); if (s.pendingEnd) return; P4.grow(s, res); };

  // ต่อคนกลุ่มอื่น
  function peopleSeason(s, res) {
    const p = P4.pol(s, 'people'); if (s.t < 3 || G.pk(s) === 'sea') return;
    if (p === 'raid' && G.isAdult(s) && ri(s, 4) === 0) {
      const ok = R(s) < .55 + (G.fighter(s) ? .15 : 0) + Math.min(.15, s.group.size * .02);
      if (ok) { fx(s, 'salv+1 food+' + (1 + ri(s, 2)) + ' trust-1', res); note(res, pickOf(s, 'raidok', P4.RAID_T.ok)); if (G.deeds) G.deeds.add(s, ['rob'], P4.T.pol_head, P4.POL.people.opts.raid.n); }
      else { fx(s, 'hp-2:bandit trust-1', res); note(res, pickOf(s, 'raidbad', P4.RAID_T.bad)); }
      for (const c of alive(s).filter(c => ['kind', 'devout', 'healer'].includes(c.tr))) c.bd = Math.max(G.isFamily && G.isFamily(c) ? 0 : -3, (c.bd || 0) - 1);
    } else if (p === 'friend' && ri(s, 5) === 0) {
      if (R(s) < .7) { fx(s, 'size+1 trust+1', res); note(res, pickOf(s, 'friendok', P4.FRIEND_T.ok)); }
      else { fx(s, 'food-2', res); note(res, pickOf(s, 'friendbad', P4.FRIEND_T.bad)); }
    } else if (p === 'soul' && G.swalan && G.swalan.is(s) && G.isAdult(s) && (G.swalan.hungry(s) || ri(s, 6) === 0)) {
      if (R(s) < .75) {
        G.swalan.feed(s, res); P4.fullFeed(s, res); note(res, pickOf(s, 'soulhunt', T.soul_hunt));
        if (G.deeds) G.deeds.add(s, ['kill'], P4.T.pol_head, P4.POL.people.opts.soul.n);
        s.soulKills = (s.soulKills || 0) + 1;
        if (R(s) < .35) { fx(s, 'trust-2', res); note(res, pickOf(s, 'soulseen', T.soul_seen)); for (const c of alive(s)) c.bd = Math.max(G.isFamily && G.isFamily(c) ? 0 : -3, (c.bd || 0) - 1); }
      } else note(res, pickOf(s, 'soulmiss', T.soul_miss));
    }
  }
  // ดูดกลืนจนสิ้นชีวิต: เลือดและสติเต็ม บทเรียน +1
  P4.fullFeed = function (s, res) {
    const pc = s.pc, dh = pc.hpMax - pc.hp, ds = pc.sanMax - pc.san;
    pc.hp = pc.hpMax; pc.san = pc.sanMax; pc.fw = 0; s.lessons = (s.lessons || 0) + 1;
    if (res && res.chips) { if (dh) res.chips.push({ k: 'hp', d: dh }); if (ds) res.chips.push({ k: 'san', d: ds }); }
    note(res, T.fullheal);
  };
  // เนื้อคน: ศพของคนข้างกายหรือคนแปลกหน้า
  function fleshSeason(s, res) {
    const p = P4.pol(s, 'flesh'); if (p === 'never') return;
    const starving = s.res.food <= 0;
    if (p === 'starve' && !starving) return;
    if (ri(s, p === 'eat' ? 7 : 3) !== 0) return;
    fx(s, 'food+' + (2 + ri(s, 2)) + (p === 'starve' ? ' san-1' : ''), res);
    note(res, pickOf(s, 'flesh' + p, P4.FLESH_T[p]));
    if (G.deeds) G.deeds.add(s, ['flesh'], P4.T.pol_head, P4.POL.flesh.opts[p].n);
    s.fleshN = (s.fleshN || 0) + 1;
    for (const c of alive(s).filter(c => ['kind', 'devout', 'fearful', 'healer'].includes(c.tr))) c.bd = Math.max(G.isFamily && G.isFamily(c) ? 0 : -3, (c.bd || 0) - 1);
  }
  P4.RAID_T = {
    ok: ['คุณกับคนในกลุ่มซุ่มดักเล่นงานคาราวานเล็ก ๆ ตรงช่องเขาตอนพลบค่ำ พวกเขาโยนข้าวของทิ้งแล้ววิ่งหนีตายโดยไม่คิดสู้ คืนนั้นทุกคนในกลุ่มกินกันจนอิ่มหนำ แต่ไม่มีใครยอมเอ่ยถึงเสียงเด็กร้องไห้ที่ค้างอยู่บนเกวียน',
      'คุณบุกเข้าปล้นค่ายคนแปลกหน้าที่นอนหลับอยู่รอบกองไฟ กวาดเอาเสบียงและของแลกไปจนเต็มกำลังแบก แล้วทิ้งพวกเขานอนตากลมหนาวไว้ข้างหลัง'],
    bad: ['เหยื่อที่คุณดักปล้นสู้ยิบตาดุกว่าที่คาด คุณต้องถอยหนีมือเปล่ากลับมาพร้อมแผลสดที่เลือดยังไหลไม่หยุด',
      'เหยื่อกลุ่มนั้นพกอาวุธครบมือกันทุกคน กลุ่มของคุณถูกตีแตกกระเจิงจนต้องแยกย้ายวิ่งหนีตายกลับค่ายคนละทิศ']
  };
  P4.FRIEND_T = {
    ok: ['คนพเนจรที่คุณยอมแบ่งกองไฟให้นอนผิงเมื่อคืนเอ่ยปากขอร่วมทางไปด้วย เขาบอกว่านานมากแล้วที่ไม่มีใครแบ่งไฟให้โดยไม่ซักไซ้หรือเรียกร้องอะไร',
      'ครอบครัวเล็ก ๆ ที่คุณช่วยงัดซ่อมเกวียนพังให้ขอติดตามขบวนของคุณไปจนถึงถิ่นหน้า'],
    bad: ['คนแปลกหน้าที่คุณใจดีชวนร่วมวงกินข้าวหายตัวไปตั้งแต่ก่อนสางพร้อมหอบเสบียงหนีไปสองห่อ',
      'คนที่คุณยอมผูกมิตรด้วยยัดเศษไม้ผุห่อผ้าแน่นหนาหลอกแลกของกับคุณ กว่าจะรู้ตัวว่าโดนต้ม เขาก็เดินหนีไปไกลแล้ว']
  };
  P4.FLESH_T = {
    starve: ['เสบียงหมดเกลี้ยงมาสามวันเต็ม ศพคนพเนจรที่แข็งตายอยู่ข้างทางเนื้อยังไม่ทันแข็ง คุณไม่บอกใครในกลุ่มว่าเนื้อในหม้อคืนนั้นแล่มาจากไหน และไม่มีใครกล้าเอ่ยถาม',
      'คุณนั่งจ้องศพนิ่งอยู่นานก่อนจะชักมีดออกจากฝัก คืนนั้นท้องของคุณอิ่ม แต่ตาค้างข่มตาหลับไม่ลงจนสาง'],
    eat: ['ซากศพคนที่ตายกลางพายุถูกแล่เก็บฝังไว้ในหิมะไม่ต่างจากเนื้อสัตว์ คนในกลุ่มของคุณเลิกตั้งคำถามว่ามันผิดบาปไปนานแล้ว',
      'คุณจับมือสอนสมาชิกใหม่ให้แล่เนื้อจากซากศพโดยไม่ต้องหันไปมองใบหน้า ครั้งแรกเขาโก่งคออาเจียนจนหมดไส้ แต่พอครั้งที่สองเขาก็ลงมีดเองได้โดยไม่สั่น']
  };

  /* ================================================================ ข้อ 29 ยาอายุวัฒนะ */
  P4.becomeSwalan = function (s, res, mix) {
    s.pc.kin = 'swalan'; s.flags.elixir = 1; s.pc.blood = null;
    if (G.swalan) { s.swFed = s.t; }
    if (G.psi) { const P = G.psi.ensure(s); if (!P.k.includes('powerful')) P.k.push('powerful'); }
    if (s.mag) s.mag.daily = null;
    s.pc.fever = 0;
    if (mix) { s.mem = s.mem.filter((x, i) => i % 3 !== 0); }
    s.mem.push({ t: s.t, x: 'ดื่มยาอายุวัฒนะจากห้องทดลองคณะแพทย์จนแปรเปลี่ยนเป็นสวาลานไร้อายุขัย' });
    note(res, T.became);
  };
  const sfx = G.sys && G.sys.fx;
  if (G.sys) G.sys.fx = function (s, tok, res) {
    if (tok === 'p4ringlamp') { s.ringlampT = Math.max(s.ringlampT || 0, s.t) + 12; return true; }
    if (tok === 'p4elixir') { P4.becomeSwalan(s, res, false); return true; }
    if (tok === 'p4elixirmix') { P4.becomeSwalan(s, res, true); return true; }
    if (tok === 'p4elixirc') { const c = elderOf(s); if (c) { c.kin = 'swalan'; c.elixir = 1; c.age = Math.min(c.age, 80); note(res, T.became_c.replace('{n}', G.callName(c))); } return true; }
    if (tok === 'p4tend') { const c = s.comps.find(c => (c.alive || c.locked) && (c.inf || 0) >= 1 && (c.inf || 0) < 3 && s.ctgt && c.name === s.ctgt) || s.comps.find(c => (c.alive || c.locked) && (c.inf || 0) >= 1 && (c.inf || 0) < 3); if (c) tendDo(s, c, res); return true; }
    if (tok === 'p4fullfeed') { const c = alive(s).filter(c => G.compAdult(s, c) && !['mother', 'father'].includes(c.kind)).sort((a, b) => (a.bd || 0) - (b.bd || 0))[0] || alive(s).find(c => G.compAdult(s, c)); if (c) { c.alive = false; c.how = 'drained'; } if (G.swalan) G.swalan.feed(s, res); P4.fullFeed(s, res); if (G.deeds) G.deeds.add(s, ['kill'], 'สวาลาน', T.over_t); return true; }
    return sfx ? sfx(s, tok, res) : false;
  };
  const elderOf = s => alive(s).filter(c => c.kin !== 'swalan' && (c.age >= 60 || (c.inf || 0) >= 1)).sort((a, b) => b.age - a.age)[0] || null;
  const EV = G.EVENTS;
  EV.push({ id: 'EX1', L: 'D', w: .5, title: T.ex_title, art: 'g06_abandoned_village', v: ['mind', 'body'],
    need: s => !G.isKin(s, 'swalan') && !G.isKin(s, 'nightelf') && G.isAdult(s) && s.t >= 60 && G.pk(s) !== 'sea' && !s.flags.elixir,
    text: T.ex_text,
    ch: [
      { t: T.ex_c0, s: 'VIT', ok: [T.ex_ok, 'p4elixir san-1'], mix: [T.ex_mix, 'p4elixirmix hp-2:wound san-2'], bad: [T.ex_bad, 'hp-3:wound san-2'] },
      { t: s => T.ex_c1.replace('{n}', elderOf(s) ? G.callName(elderOf(s)) : ''), req: s => !!elderOf(s), rq: T.ex_c1rq, res: [s => T.ex_c1res.replace('{n}', elderOf(s) ? G.callName(elderOf(s)) : ''), 'p4elixirc san-1'] },
      { t: T.ex_c2, res: [T.ex_c2res, 'salv+4'] },
      { t: T.ex_c3, res: [T.ex_c3res, 'san+1'] }
    ] });

  /* ================================================================ เติมทางเลือกให้เรื่องเดิม */
  G.onceHooks = G.onceHooks || [];
  const addCh = () => {
    const sm2 = EV.find(e => e.id === 'SM2');
    if (sm2 && !sm2.ch.some(c => c.p4)) sm2.ch.splice(sm2.ch.length - 1, 0, { p4: 1, t: T.sm2_t, req: s => s.res.med >= 1, rq: T.tend_rq, res: [T.sm2_res, 'med-1 p4tend'] });
    const sw1 = EV.find(e => e.id === 'SW1');
    if (sw1 && !sw1.ch.some(c => c.p4)) sw1.ch.splice(2, 0, { p4: 1, t: T.over_t, req: s => alive(s).some(c => G.compAdult(s, c)), rq: T.over_rq, res: [T.over_res, 'p4fullfeed trust-2 bdall-1'] });
  };
  addCh();
  G.p4ready = true;
})(typeof window !== 'undefined' ? window.G : globalThis.G);
