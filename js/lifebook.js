/* วันมหาวิปโยค : ประวัติสำคัญของตัวละคร (23 ธ.ค. 2026 ตามที่ Non สั่ง)
   เมื่อเล่นจบ กดบันทึกได้จากหน้าจบ ฉากปิด และรายการชีวิตที่ผ่านมา ได้เป็นไฟล์ข้อความหนึ่งไฟล์
   G.lifeBook(s) คืน { name, file, text } · ข้อความเป็นตัวอักษรล้วน แท็กคำเรียกอย่าง {แม่} กลายเป็นคำธรรมดา */
(function (G) {
  'use strict';

  const NTAG = /\{([^{}\u0000-\u007f][^{}]{0,40})\}/g;
  const plain = t => String(t == null ? '' : t).replace(NTAG, '$1');
  const when = t => 'ปีที่ ' + Math.floor(t / 12) + ' เดือนที่ ' + (t % 12 + 1);
  const HOW = { locked: 'ถูกขัง', left: 'ถูกทิ้งไว้', lost: 'หายไป', sick: 'ป่วยตาย', gone: 'จากไป', exiled: 'ถูกขับไล่', sacrifice: 'ตายแทนคุณ', taken: 'ถูกพาตัวไป', takenlost: 'ถูกพาตัวไปและไม่ได้กลับมา' };
  const DREAM = { done: 'สำเร็จ', lost: 'ปล่อยไป', open: 'ยังไม่สำเร็จ' };

  // ชื่อไฟล์ใช้ได้แค่ตัวอักษร ตัวเลข ช่องว่าง และ . _ - เพื่อให้เปิดได้ทุกเครื่อง
  G.lifeBookFile = (name, y) => {
    const n = String(name || '').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim() || 'ตัวละคร';
    return 'ประวัติ ' + n + (y != null ? ' ปีที่ ' + y : '') + '.txt';
  };

  G.lifeBook = function (s) {
    const pc = s.pc, e = s.end || {}, L = [];
    const sec = t => { L.push('', '', t, ''); };
    const kin = pc.blood && G.BLOOD[pc.blood] ? G.BLOOD[pc.blood].n : (G.KINS[pc.kin] ? G.KINS[pc.kin].n : '');
    const card = (G.CARDS || []).find(c => c.id === pc.card);

    L.push('ประวัติของ' + pc.name);
    if (e.title) L.push('ฉายา ' + e.title);
    L.push('');
    L.push('เผ่า' + kin + (pc.sub ? ' สาย' + pc.sub : '') + (pc.sex === 'f' ? ' · หญิง' : pc.sex === 'm' ? ' · ชาย' : '') + (card ? ' · ต้นกำเนิด ' + card.n : '') + (G.ARC && G.ARC[pc.arc] ? ' · อาคานา ' + G.ARC[pc.arc] : ''));
    L.push('เริ่มเรื่องที่' + G.realmText(s, s.spawnL || '') + (s.startPlace && !String(s.spawnL || '').includes(s.startPlace) ? ' ใน' + s.startPlace : '') + (s.gen > 1 ? ' · รุ่นที่ ' + s.gen + ' ของสายตระกูล' : ''));
    if (e.t) L.push((e.kind === 'fate' ? 'ชะตา: ' : 'จุดจบ: ') + plain(e.t) + ' · ' + (e.y != null ? e.y : Math.floor(s.t / 12)) + ' ปี ' + (s.t % 12) + ' เดือนหลังวันฟ้าดับ · ' + (e.age != null ? G.endAge(e) : G.ageWords(pc.age, false)));
    if (s.bequest && s.bequest.done && G.INH) L.push(G.INH.BQ_HEAD + ': ' + plain(s.bequest.done));
    if (s.heirloom && G.INH) L.push(G.INH.LOOM_PANEL + ': ' + plain(s.heirloom.n) + ' (' + G.INH.LOOM_TIP.replace('{n}', s.heirloom.owners.length).replace('{names}', s.heirloom.owners.join(' · ')) + ')');

    // คำบรรยายฉากจบกับบรรทัดสรุปชีวิตแบบเดียวกับหน้าจบ
    const paras = [].concat(e.story ? String(e.story).split('\n\n') : [], (e.lines || []).slice(2)).map(plain).filter(x => x.trim());
    if (paras.length) { L.push(''); for (const p of paras) L.push(p, ''); L.pop(); }

    sec('สิ่งที่ชีวิตนี้ทิ้งไว้');
    const led = G.ledOwn ? G.ledOwn(s) : (s.led || {}), all = G.ledAll ? G.ledAll(s) : led;
    L.push('• คนที่ช่วยไว้ ' + (led.saved || 0) + ' · ปากที่เลี้ยง ' + (led.fed || 0) + ' · ชีวิตที่พรากไป ' + (led.killed || 0) + ' · ครั้งที่นำคนอื่น ' + (led.led || 0));
    if (s.gen > 1 && ['saved', 'fed', 'killed', 'led'].some(k => all[k] !== led[k])) L.push('• ทั้งสายเลือด: คนที่ช่วยไว้ ' + all.saved + ' · ปากที่เลี้ยง ' + all.fed + ' · ชีวิตที่พรากไป ' + all.killed + ' · ครั้งที่นำคนอื่น ' + all.led);
    if (e.score != null) L.push('• คะแนนชีวิต ' + e.score + (e.qavg != null ? ' · คุณภาพชีวิตเฉลี่ย ' + e.qavg + ' สูงสุด ' + (e.qpeak || 0) : ''));
    const dr = e.dream || null;
    if (dr && dr.n) L.push('• ความปรารถนา: ' + plain(dr.n) + ' (' + (DREAM[dr.status] || 'ยังไม่สำเร็จ') + ')' + (dr.line ? ' ' + plain(dr.line) : ''));
    if (s.home && s.home.name) L.push('• บ้าน: ' + plain(s.home.name));

    sec('เหตุการณ์สำคัญ');
    const mem = (s.mem || []).filter(m => m && m.x);
    if (mem.length) for (const m of mem) L.push('• ' + when(m.t) + ' · ' + plain(m.x));
    else L.push('ชีวิตนี้ไม่มีเหตุการณ์ที่ถูกจดไว้');

    const comps = (s.comps || []).filter(c => c && c.name);
    if (comps.length || s.pet) {
      sec('คนข้างกาย');
      for (const c of comps) L.push('• ' + plain(G.tagName(c.rel, c.name)) + ' · ' + (c.alive ? 'ยังอยู่ อายุ ' + c.age + ' ปี' : (HOW[c.how] || 'ตาย')));
      if (s.pet) L.push('• ' + (s.pet.kind === 'wolf' ? 'หมาป่า ' : 'หมา ') + s.pet.name + ' · ' + (s.pet.alive ? 'ยังอยู่' : 'ตาย'));
    }

    const sk = (pc.sk || []).filter(x => G.SKILLS[x]).map(x => G.SKILLS[x].n);
    const ad = (pc.ad || []).filter(x => G.ADAPT && G.ADAPT[x]).map(x => G.ADAPT[x].n);
    const sp = s.mag && G.magic ? G.magic.list(s).map(id => G.magic.SPELLS[id].n) : [];
    if (sk.length || ad.length || sp.length) {
      sec('สิ่งที่รู้และทำเป็น');
      if (sk.length) L.push('• ทักษะ: ' + sk.join(' · '));
      if (ad.length) L.push('• วิธีปรับตัว: ' + ad.join(' · '));
      if (sp.length) L.push('• เวท: ' + sp.join(' · ') + (s.mag.from ? ' · ' + plain(s.mag.from) : ''));
    }

    // ภาพจำและบัญชีความดีความชั่ว (23 ธ.ค.)
    if (G.deeds && s.end && s.end.legacy) {
      const D = G.deeds, Lx = D.lists(s, 15);
      sec(D.T('h_legacy') + ' · ' + plain(s.end.ltitle));
      L.push(plain(s.end.lverdict)); L.push(''); L.push(plain(s.end.lepi));
      const ppl = D.people(s, s.end.legacy);
      if (ppl.length) { sec(D.T('h_people')); for (const x of ppl) L.push('• ' + plain(x)); }
      sec(D.T('h_good')); if (Lx.goodSum) L.push(Lx.goodSum); if (Lx.good.length) for (const x of Lx.good) L.push('• ' + plain(x)); else L.push(D.T('none_good'));
      sec(D.T('h_bad')); if (Lx.badSum) L.push(Lx.badSum); if (Lx.bad.length) for (const x of Lx.bad) L.push('• ' + plain(x)); else L.push(D.T('none_bad'));
      if (Lx.grim.length) { sec(D.T('h_grim')); if (Lx.grimSum) L.push(Lx.grimSum); for (const x of Lx.grim) L.push('• ' + plain(x)); }
    }

    if ((s.lineage || []).length > 1) {
      sec('สายตระกูลนี้');
      s.lineage.forEach((x, i) => L.push('• ' + (x.will && G.INH ? G.INH.WILL : 'รุ่นที่ ' + (i + 1)) + ' · ' + x.name + ' เผ่า' + x.kin + ' · ' + plain(x.end) + ' · ปีที่ ' + x.y + ' · ฉายา ' + x.title));
    }

    // ทางที่เลือกตลอดชีวิต แบบย่อหนึ่งบรรทัดต่อหนึ่งปี ผลเต็มอ่านได้ในเกมก่อนออกจากหน้าจบ
    const log = s.log || [];
    if (log.length) {
      sec('ทางที่เลือกตลอดชีวิต');
      const many = log.some(x => x.gen && x.gen !== log[0].gen);
      let g = null;
      for (const x of log) {
        if (x.mark || !String(x.title || '').trim()) continue; // บันทึกจุดเปลี่ยนรุ่นไม่ใช่เหตุการณ์ หัวรุ่นขึ้นจากบรรทัดถัดไปแทน
        if (many && x.gen !== g) { g = x.gen; const who = (s.lineage || [])[g - 1]; L.push('', 'รุ่นที่ ' + g + (who ? ' · ' + who.name : '')); }
        L.push('• ' + when(x.t) + ' · ' + plain(x.title) + ' → ' + plain(x.choice));
      }
    }

    let d = '';
    try { d = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (err) { d = ''; }
    L.push('', '', 'บันทึกจากเกมคีรันนา วันมหาวิปโยค' + (d ? ' เมื่อ ' + d : ''));
    return { name: pc.name, y: e.y, file: G.lifeBookFile(pc.name, e.y), text: L.join('\n').replace(/\n{3,}/g, '\n\n') };
  };
})(typeof window !== 'undefined' ? (window.G = window.G || {}) : (globalThis.G = globalThis.G || {}));
