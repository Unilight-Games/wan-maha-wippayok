/* คีรันนา วันมหาวิปโยค : ส่งต่อเรื่องค้างให้คนที่เล่นต่อ (24 ธ.ค. 2026 Non สั่ง ทำตามลำดับที่ Claude แนะนำ)
   1 คำสั่งเสีย: ตอนตาย ผู้เล่นเลือกทิ้งของตกทอด ฝากเรื่องค้าง สาบานแก้แค้น หรือบอกให้ทุกคนมีชีวิตอยู่ต่อ
   2 ทายาทรับช่วง: ปมลับแบบงานเลือกรับหรือปล่อย ปมแบบภัยตามครอบครัวมาเอง ปมเฉพาะตัวกลับมาเป็นเรื่องที่ทายาทได้รู้ทีหลัง
     เรื่องต่อเนื่อง K1 ถึง K6 เก็บความคืบหน้าไว้ และขึ้นบรรทัดว่าคนก่อนเป็นคนเริ่มเรื่อง
   3 ผู้สืบเจตนา: ผู้ใหญ่ข้างกายอายุ 14 ปีขึ้นไปที่ผูกพันกับตัวละครเล่นต่อได้ด้วย
   ข้อความทั้งหมดอยู่ใน js/data_inherit.js (G.INH) */
(function (G) {
  'use strict';
  const I = G.INH, S = G.sys;
  const IN = G.inherit = {};
  const E = G.EVENTS;
  const CHAIN_FLAGS = { k1cold: 1, k1left: 1, k2hid: 2, k3: 3, k5: 5, k6: 6, k6deal: 6, wolfkin: 4 };
  const NOBQ = ['smile', 'lostself', 'gate'];
  const KINX = ['สามี', 'ภรรยา', 'ลูกเขย', 'ลูกสะใภ้', 'พ่อตา', 'แม่ยาย', 'พ่อสามี', 'แม่สามี', 'หลานชาย', 'หลานสาว', 'เหลน', 'พี่สามี', 'น้องสามี', 'พี่ภรรยา', 'น้องภรรยา', 'หลานเขย', 'หลานสะใภ้', 'พี่เขย', 'พี่สะใภ้'];
  G.KINREL2 = KINX;
  const ri = (s, n) => G._h.ri(s, n);
  const payEv = id => { const x = G.SECRETS.find(y => y.id === id); return x && x.pay ? x.pay[0] : null; };
  const call = (name, rel) => name ? (rel ? G.tagName(rel, name) : name) : '';
  // แทนตัวแทนของระบบนี้ด้วยข้อมูลจากบันทึกหนึ่งชุด (คนก่อน ความแค้น หรือความลับ)
  const fw = (rec, str, extra) => {
    if (typeof str !== 'string') return str;
    rec = rec || {}; extra = extra || {};
    return str.replace(/\{prev\}/g, call(rec.from, rec.prel)).replace(/\{prevn\}/g, rec.from || '')
      .replace(/\{task\}/g, extra.task || rec.taskN || '').replace(/\{foe\}/g, extra.foe || rec.foeN || '')
      .replace(/\{loom\}/g, extra.loom || rec.loomN || '').replace(/\{loomi\}/g, extra.loomi || extra.loom || '').replace(/\{who\}/g, extra.who || '').replace(/\{n\}/g, extra.n != null ? extra.n : '');
  };
  IN.fw = fw;

  /* ---------------------------------------------------------------- ช่วยดูว่าคนที่กำลังจะตายมีอะไรค้าง */
  const pendingSec = s => (s.sched || []).filter(x => x.sp);
  const openTask = s => {
    const id = s.secret, cls = I.CLASS[id];
    if (cls !== 'task' || !I.SEC[id]) return null;
    if (id === 20) return s.used && s.used.B8 ? null : id;
    return pendingSec(s).length ? id : null;
  };
  const chainsOf = s => {
    const out = new Set();
    for (const f in CHAIN_FLAGS) if (s.flags && s.flags[f]) out.add(CHAIN_FLAGS[f]);
    for (let k = 1; k <= 6; k++) if (G.npcAlive && G.npcAlive(s, 'k' + k)) out.add(k);
    return [...out];
  };
  const loomItem = s => {
    if (s.mag && G.magic && G.magic.list(s).length) return I.LOOM.mana;
    const sk = (s.pc && s.pc.sk) || [];
    for (const k of Object.keys(I.LOOM)) if (sk.includes(k)) return I.LOOM[k];
    return I.LOOM_DEF;
  };
  // ผู้ที่ทำร้ายตัวละคร: สาเหตุของความตาย หรือผู้ที่ฝากแผลครั้งล่าสุดภายในห้าปี (s.lastFoe บันทึกใน hurt ของ engine.js)
  const foeCause = s => I.FOE[s.end && s.end.id] ? s.end.id : (s.lastFoe && I.FOE[s.lastFoe] && s.t - (s.lastFoeT || 0) <= 60 ? s.lastFoe : null);
  const bestBond = s => (s.comps || []).filter(c => c.alive && !c.locked).sort((a, b) => (b.bd || 0) - (a.bd || 0) || b.age - a.age)[0] || null;

  /* ---------------------------------------------------------------- คำสั่งเสีย */
  IN.bequestOpts = function (s) {
    const e = s.end;
    if (!e || e.kind !== 'death' || NOBQ.includes(e.id)) return [];
    const who = bestBond(s), whoT = who ? G.callName(who) : I.WHO_NONE;
    const out = [];
    const ctx = { from: s.pc.name };
    if (!s.heirloom) out.push({ k: 'loom', x: { loom: fw(ctx, I.LOOM_OF.replace('{item}', loomItem(s))), loomi: loomItem(s), who: whoT } });
    const tk = openTask(s), ch = chainsOf(s), wish = s.dream && s.dream.status === 'open';
    const taskN = tk ? I.SEC[tk].n : wish ? (S.dreamName ? 'ความปรารถนา' + (S.dreamName(s) ? 'ที่จะ' + S.dreamName(s) : '') : I.TASK_WISH) : ch.length ? I.TASK_CHAIN : '';
    if (taskN) out.push({ k: 'task', x: { task: taskN, who: whoT } });
    const fc = foeCause(s);
    if (fc) out.push({ k: 'grudge', x: { foe: fw(ctx, I.FOE[fc]), who: whoT, cause: fc } });
    if (who) out.push({ k: 'live', x: { who: whoT } });
    return out.map(o => ({ k: o.k, t: G.fmt(s, fw(ctx, I.BQ[o.k].t, o.x)), d: I.BQ[o.k].d, x: o.x }));
  };
  IN.setBequest = function (s, k) {
    const o = IN.bequestOpts(s).find(x => x.k === k); if (!o) return null;
    s.bequest = { k, x: o.x, cause: o.x.cause || s.end.id };
    const done = G.fmt(s, fw({ from: s.pc.name }, I.BQ[k].done, o.x));
    s.bequest.done = done;
    const rec = (s.legRecs || [])[(s.legRecs || []).length - 1];
    if (rec) rec.bequest = { k, task: o.x.task || null, loom: o.x.loom || (s.heirloom ? s.heirloom.n : null), foe: o.x.foe || null, cause: o.x.cause || s.end.id, sec: k === 'task' ? openTask(s) : null };
    return done;
  };

  /* ---------------------------------------------------------------- ตอนส่งต่อ: เก็บข้อมูลก่อนเครื่องเกมล้างของคนก่อน */
  IN.relOfPrev = function (prev, c) {
    const m = prev.sex === 'm';
    if (c.kind === 'kid') return (c.mine || /รับไว้/.test(c.rel)) ? (m ? 'พ่อ' : 'แม่') : '';
    if (c.kind === 'sibling') return c.age < prev.age ? (m ? 'พี่ชาย' : 'พี่สาว') : (m ? 'น้องชาย' : 'น้องสาว');
    if (c.kind === 'partner') return m ? 'สามี' : 'ภรรยา';
    if (c.kind === 'father' || c.kind === 'mother') return m ? 'ลูกชาย' : 'ลูกสาว';
    if (c.kind === 'grand') return m ? 'หลานชาย' : 'หลานสาว';
    return '';
  };
  IN.capture = function (s, idx) {
    const c = s.comps[idx], prev = s.pc;
    const info = { from: prev.name, sex: prev.sex, prel: IN.relOfPrev(prev, c), ckind: c.kind, cmine: !!c.mine,
      sec: s.secret, cls: I.CLASS[s.secret] || 'reveal', pending: pendingSec(s).map(x => Object.assign({}, x)),
      task: openTask(s), chains: chainsOf(s), bequest: s.bequest || null, cause: s.end ? s.end.id : null,
      heirloom: s.heirloom ? { n: s.heirloom.n, owners: (s.heirloom.owners || []).slice() } : null, pistol: !!(s.flags && s.flags.pistol) };
    if (info.sec === 22 && !(c.kind === 'kid' && c.mine)) info.cls = 'reveal';
    info.keepFlags = Object.keys(CHAIN_FLAGS).filter(f => s.flags && s.flags[f]);
    return info;
  };
  // ปมลับตอนส่งต่อ (แทนบรรทัดเดิมที่ล้างปมทิ้งทั้งหมด)
  IN.secrets = function (s, info) {
    s.secret = 0; s.sched = s.sched.filter(x => !x.sp);
    s.inh = { from: info.from, prel: info.prel, sec: 0, items: [], chains: info.chains, taskN: '', pledged: false };
    if (!info.sec) return;
    if (info.cls === 'task' && info.task) {
      s.inh.sec = info.sec; s.inh.items = info.pending; s.inh.taskN = I.SEC[info.sec].n; s.inh.state = 'offer';
      s.inh.pledged = !!(info.bequest && info.bequest.k === 'task');
    } else if (info.cls === 'threat' && info.pending.length && I.SEC[info.sec]) {
      s.secret = info.sec; s.inh.sec = info.sec; s.inh.taskN = I.SEC[info.sec].n; s.inh.state = 'threat';
      for (const it of info.pending) s.sched.push(Object.assign({}, it, { t: Math.max(it.t, s.t + 6) }));
      s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    } else if (info.pending.length && I.REV[info.sec]) {
      s.reveal = { sec: info.sec, from: info.from, prel: info.prel };
      s.sched.push({ id: 'RV1', t: s.t + 18 + ri(s, 31) });
      s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    }
  };

  /* ---------------------------------------------------------------- ความสัมพันธ์ใหม่เมื่อผู้สืบเจตนาเป็นผู้ใหญ่ข้างกาย */
  IN.remap = function (s, prev, c) {
    const pm = prev.sex === 'm', pn = prev.name;
    const sib = x => (x.age > c.age ? (x.sex === 'm' ? 'พี่ชาย' : 'พี่สาว') : (x.sex === 'm' ? 'น้องชาย' : 'น้องสาว'));
    const kidRel = x => x.sex === 'm' ? 'ลูกชาย' : 'ลูกสาว';
    const grandKid = x => x.sex === 'm' ? 'หลานชาย' : 'หลานสาว';
    for (const x of s.comps) {
      const was = x.kind;
      if (c.kind === 'partner') {
        if (was === 'father' || was === 'mother') { x.kind = 'stranger'; x.rel = pm ? (x.sex === 'm' ? 'พ่อสามี' : 'แม่สามี') : (x.sex === 'm' ? 'พ่อตา' : 'แม่ยาย'); }
        else if (was === 'sibling') { x.kind = 'stranger'; x.rel = (x.age > prev.age ? 'พี่' : 'น้อง') + (pm ? 'สามี' : 'ภรรยา'); }
        else if (was === 'grand') { x.kind = 'stranger'; x.rel = 'ญาติของ' + pn; }
      } else if (c.kind === 'father' || c.kind === 'mother') {
        if (was === 'sibling') { x.kind = 'kid'; x.mine = true; x.rel = kidRel(x); }
        else if (x.mine) { x.kind = 'kid'; x.mine = false; x.rel = grandKid(x); }
        else if (was === 'partner') { x.kind = 'stranger'; x.rel = x.sex === 'm' ? 'ลูกเขย' : 'ลูกสะใภ้'; }
        else if ((was === 'father' || was === 'mother') && was !== c.kind) { x.kind = 'partner'; x.rel = x.sex === 'm' ? 'สามี' : 'ภรรยา'; }
        else if (was === 'grand') { x.kind = c.kind === 'mother' ? 'mother' : 'stranger'; x.rel = c.kind === 'mother' ? 'แม่' : 'แม่ยาย'; }
      } else if (c.kind === 'grand') {
        if (was === 'mother') { x.kind = 'kid'; x.mine = true; x.rel = 'ลูกสาว'; }
        else if (was === 'father') { x.kind = 'stranger'; x.rel = 'ลูกเขย'; }
        else if (was === 'sibling') { x.kind = 'kid'; x.mine = false; x.rel = grandKid(x); }
        else if (x.mine) { x.kind = 'kid'; x.mine = false; x.rel = 'เหลน'; }
        else if (was === 'partner') { x.kind = 'stranger'; x.rel = x.sex === 'm' ? 'หลานเขย' : 'หลานสะใภ้'; }
      } else {
        if (was === 'father' || was === 'mother') { x.kind = 'stranger'; x.rel = (was === 'father' ? 'พ่อ' : 'แม่') + 'ของ' + pn; }
        else if (was === 'sibling') { x.kind = 'stranger'; x.rel = sib(x).replace(/ชาย|สาว/, '') + 'ของ' + pn; }
        else if (was === 'grand') { x.kind = 'stranger'; x.rel = 'ยายของ' + pn; }
        else if (x.mine) { x.kind = 'kid'; x.mine = false; x.rel = 'ลูกของ' + pn; }
        else if (was === 'partner') { x.kind = 'stranger'; x.rel = 'คู่ชีวิตของ' + pn; }
      }
    }
  };

  /* ---------------------------------------------------------------- หลังส่งต่อ: ของตกทอด คำสั่งเสีย เรื่องรับช่วง */
  // ทายาทที่ยังเด็กรับงานที่ค้างไว้ได้เมื่อโตพอจะตัดสินใจเอง (28 ธ.ค. Non สั่ง รับเควสได้ก็ต่อเมื่อโตแล้ว)
  const adultT = s => s.t + Math.max(0, Math.ceil((G.adultAge(s) - s.pc.age) * 12));
  IN.apply = function (s, info) {
    if (!info) return;
    const bq = info.bequest;
    s.pc.will = !['kid', 'sibling'].includes(info.ckind);
    // ของตกทอด
    let loom = info.heirloom;
    if (!loom && bq && bq.k === 'loom') loom = { n: bq.x.loom, owners: [] };
    if (loom) {
      loom.owners = loom.owners.concat(info.from);
      s.heirloom = loom; s.pc.sanMax += 1; s.pc.san = Math.min(s.pc.sanMax, s.pc.san + 1);
    } else s.heirloom = null;
    if (bq && bq.k === 'live') { s.pc.san = s.pc.sanMax; s.mem.push({ t: s.t, x: fw(info, 'จดจำคำสั่งเสียสุดท้ายของ{prevn}ได้ขึ้นใจทุกถ้อยคำ') }); }
    if (bq && bq.k === 'grudge' && I.FOE[bq.cause]) {
      s.grudge = { from: info.from, prel: info.prel, cause: bq.cause, foeN: fw(info, I.FOE[bq.cause]) };
      s.sched.push({ id: 'GR1', t: Math.max(s.t + 18 + ri(s, 37), adultT(s)) });
      s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    }
    if (s.inh) {
      s.inh.loom = !!loom; s.inh.loomN = loom ? loom.n : ''; s.inh.loomC = loom ? loom.owners.length : 0;
      s.inh.live = !!(bq && bq.k === 'live'); s.inh.foeN = s.grudge && s.grudge.from === info.from ? s.grudge.foeN : '';
      if (bq && bq.k === 'task' && !s.inh.sec && s.dreamPrev) s.inh.wish = true;
      if (info.pistol && s.inh.sec === 32) s.flags.pistol = 1;
      const any = s.inh.sec || s.inh.chains.length || s.inh.loom || s.inh.live || s.inh.foeN || s.inh.wish;
      if (any) { const at = adultT(s); if (at > s.t) { s.sched.push({ id: 'INH1', t: at }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); } else s.sched.unshift({ id: 'INH1', t: s.t }); }
    }
    s.bequest = null;
  };

  /* ---------------------------------------------------------------- คำสั่งเพิ่มในผลของทางเลือก */
  const fx0 = S.fx;
  S.fx = function (s, tok, res) {
    if (tok === 'inh:take') {
      const n = s.inh; if (!n || !n.sec) return true;
      s.secret = n.sec; n.state = 'taken';
      for (const it of n.items) s.sched.push(Object.assign({}, it, { t: n.pledged ? s.t + 6 + ri(s, 13) : Math.max(it.t, s.t + 6) }));
      s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
      if (n.sec === 32) s.flags.pistol = 1;
      if (n.pledged) G._h.applyFx(s, 'san+1', res);
      s.mem.push({ t: s.t, x: fw(n, 'รับช่วงต่อ{task}ที่{prevn}ฝากฝังไว้ให้ลุล่วง') });
      return true;
    }
    if (tok === 'inh:drop') { const n = s.inh; if (n) { n.items = []; n.state = 'dropped'; if (n.sec === 32) delete s.flags.pistol; n.sec = 0; } return true; }
    if (tok === 'inh:ok') return true;
    if (tok === 'rv:keep' || tok === 'rv:tell' || tok === 'rv:grave') { if (s.reveal) { s.mem.push({ t: s.t, x: fw(s.reveal, 'ล่วงรู้ความลับดำมืดที่{prevn}ไม่เคยปริปากบอกผู้ใด') }); s.reveal.done = 1; } return true; }
    if (tok === 'gr:done') { if (s.grudge) { s.grudge.done = 1; s.mem.push({ t: s.t, x: fw(s.grudge, 'สะสางหนี้แค้นแทน{prevn}จนหมดสิ้น') }); } return true; }
    if (tok === 'gr:let') { if (s.grudge) { s.grudge.done = 1; s.mem.push({ t: s.t, x: fw(s.grudge, 'ยอมปล่อยวางความแค้นของ{prevn}ให้จบสิ้นลง') }); } return true; }
    return fx0 ? fx0(s, tok, res) : false;
  };

  /* ---------------------------------------------------------------- อีเวนต์ของระบบนี้ */
  const ev = o => E.push(Object.assign({ L: 'K', once: true }, o));
  const N = s => s.inh || {};
  ev({ id: 'INH1', title: s => fw(N(s), I.INH_T), art: 'g04_snow_camp', v: ['people', 'mind'], need: s => !!s.inh,
    text: s => {
      const n = N(s), P = [fw(n, I.INH_OPEN)];
      if (n.sec && I.SEC[n.sec]) P.push(fw(n, I.SEC[n.sec].line) + (n.pledged ? ' ' + fw(n, I.INH_PLEDGE) : ''));
      for (const k of n.chains || []) if (I.INH_CHAIN[k]) P.push(fw(n, I.INH_CHAIN[k]));
      if (n.loom) P.push(fw(n, I.INH_LOOM) + (n.loomC > 1 ? ' ' + fw(n, I.INH_LOOMN, { n: n.loomC }) : ''));
      if (n.wish) P.push(fw(n, I.INH_PLEDGE));
      if (n.live) P.push(fw(n, I.INH_LIVE));
      if (n.foeN) P.push(fw(n, I.INH_GRUDGE));
      return P.join('\n\n');
    },
    ch: [
      { t: s => fw(N(s), I.INH_CH[0]), req: s => N(s).state === 'offer', hide: true, res: [s => fw(N(s), I.INH_RES[0]), 'inh:take'] },
      { t: s => fw(N(s), I.INH_CH[1]), req: s => N(s).state === 'offer', hide: true, res: [s => fw(N(s), I.INH_RES[1]), 'inh:drop'] },
      { t: s => fw(N(s), I.INH_CH[2]), req: s => N(s).state !== 'offer' && !!N(s).wish && !!s.dreamPrev, hide: true, res: [s => fw(N(s), I.INH_RES[2]), 'dream:carry'] },
      { t: s => fw(N(s), I.INH_CH[3]), req: s => N(s).state !== 'offer', hide: true, res: [s => fw(N(s), I.INH_RES[3]), 'inh:ok'] }
    ] });
  const RV = s => s.reveal || {};
  const dark = s => I.DARK.includes(RV(s).sec);
  ev({ id: 'RV1', title: s => fw(RV(s), I.REV_T), art: 'g04_snow_camp', v: ['mind', 'people'], need: s => !!(s.reveal && I.REV[s.reveal.sec] && !s.reveal.done),
    text: s => fw(RV(s), I.REV[RV(s).sec] || ''),
    ch: [
      { t: s => fw(RV(s), I.REV_CH[0]), res: [s => fw(RV(s), I.REV_RES[0]), 'rv:keep'] },
      { t: s => fw(RV(s), I.REV_CH[1]), req: s => dark(s), hide: true, res: [s => fw(RV(s), I.REV_RES[1]), 'trust-1 rv:tell'] },
      { t: s => fw(RV(s), I.REV_CH[2]), req: s => !dark(s), hide: true, res: [s => fw(RV(s), I.REV_RES[2]), 'trust+1 rv:tell'] },
      { t: s => fw(RV(s), I.REV_CH[3]), res: [s => fw(RV(s), I.REV_RES[3]), 'san+1 rv:grave'] }
    ] });
  const GR = s => s.grudge || {};
  const people = s => I.FOE_G[GR(s).cause] === 'people';
  ev({ id: 'GR1', title: s => fw(GR(s), I.GR_T), art: s => ({ people: 'g06_abandoned_village', beast: 'x_forest_veil', smiler: 'k03_the_smiler', mage: 'k10_explosions_scattering' })[I.FOE_G[GR(s).cause]] || 'g05_snowfield_wind',
    v: ['body', 'moral'], need: s => !!(s.grudge && !s.grudge.done && I.FOE_G[s.grudge.cause]),
    text: s => fw(GR(s), I.GR_TXT[I.FOE_G[GR(s).cause]] || ''),
    ch: [
      { t: s => fw(GR(s), I.GR_CH[0]), s: 'STR', tag: 'fight', req: s => people(s), hide: true, ok: [s => fw(GR(s), I.GR_OK), 'san+1 gr:done'], mix: [s => fw(GR(s), I.GR_MIX), 'hp-2:wound gr:done'], bad: [s => fw(GR(s), I.GR_BAD), 'hp-3:wound san-1'] },
      { t: s => fw(GR(s), I.GR_CH[0]), s: 'STR', tag: 'fight', req: s => !people(s), hide: true, ok: [s => fw(GR(s), I.GR_OK), 'san+1 gr:done'], mix: [s => fw(GR(s), I.GR_MIX), 'hp-2:wound gr:done'], bad: [s => fw(GR(s), I.GR_BAD), 'hp-3:wound san-1'] },
      { t: s => fw(GR(s), I.GR_CH[1]), req: s => people(s), hide: true, res: [s => fw(GR(s), I.GR_LET), 'san+1 gr:let'] },
      { t: s => fw(GR(s), I.GR_CH[1]), req: s => !people(s), hide: true, res: [s => fw(GR(s), I.GR_LET), 'san+1 gr:let'] },
      { t: s => fw(GR(s), I.GR_CH[2]), res: [s => fw(GR(s), I.GR_WARN), 'trust+1 gr:let'] }
    ] });
  if (G.deeds && G.deeds.MAP) Object.assign(G.deeds.MAP, { 'GR1:0': ['fight'], 'GR1:1': ['slay'], 'GR1:2': ['mercy'], 'GR1:4': ['protect'] });
  if (G.AGE_CH) { G.AGE_CH['GR1:0'] = 'F'; G.AGE_CH['GR1:1'] = 'F'; }

  /* ---------------------------------------------------------------- เรื่องเดิมของปมลับที่ทายาทรับช่วง: เขียนย่อหน้าที่อ้างความทรงจำของคนก่อนใหม่ */
  const v0 = G.view;
  G.view = function (s) {
    const v = v0(s);
    const n = s.inh;
    if (n && n.sec && s.secret === n.sec && I.SEC[n.sec] && payEv(n.sec) === v.id && (n.state === 'taken' || n.state === 'threat')) {
      const X = I.SEC[n.sec], P = String(v.text).split('\n\n');
      for (const k in X.rep || {}) if (P[+k] != null) P[+k] = G.fmt(s, fw(n, X.rep[k]));
      if (X.pre) P.unshift(G.fmt(s, fw(n, X.pre)));
      v.text = P.join('\n\n');
    }
    const m = /^K(\d)/.exec(v.id);
    if (n && m && (n.chains || []).includes(+m[1]) && !v.from) v.from = fw(n, I.CHAIN_FROM);
    return v;
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
