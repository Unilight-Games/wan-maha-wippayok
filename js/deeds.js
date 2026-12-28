/* วันมหาวิปโยค : บัญชีความดีความชั่ว และภาพจำตอนจบ (23 ธ.ค. 2026 Non สั่ง)
   ทุกทางเลือกที่ตัวละครกดถูกบันทึกเป็นการกระทำ ตอนจบเกมอ่านบัญชีทั้งชีวิตแล้วเลือกภาพจำ (ฉากจบดี ก้ำกึ่ง หรือร้าย)
   ไม่มีทางเลือกข้อเดียวที่ล็อกฉากจบร้าย: ทุกฉากจบร้ายต้องมีการกระทำร้ายหลายครั้งสะสมกัน
   ที่มาของการกระทำ: (1) คำตัดสินรายข้อ D.MAP ที่ตรวจด้วยตาจากป้ายทางเลือก (2) คำสั่งผลที่ผู้เขียนอีเวนต์ใส่ไว้ (led:saved led:fed led:killed ธง)
   ข้อความทั้งหมดอยู่ใน js/data_legacy.js (แท็บ "ภาพจำและความดีความชั่ว") */
(function (G) {
  'use strict';
  const D = G.deeds = {};
  // v: 1 ดี · -1 ร้าย · 0 หนักใจ (ยุคบังคับ) · w น้ำหนัก
  D.KIND = {
    save: { v: 1, w: 3 }, share: { v: 1, w: 1 }, shelter: { v: 1, w: 2 }, heal: { v: 1, w: 2 }, protect: { v: 1, w: 2 }, mercy: { v: 1, w: 2 },
    honest: { v: 1, w: 1 }, bury: { v: 1, w: 1 }, slay: { v: 1, w: 2 }, oathkeep: { v: 1, w: 2 }, teach: { v: 1, w: 1 },
    kill: { v: -1, w: 4 }, rob: { v: -1, w: 3 }, betray: { v: -1, w: 4 }, deceive: { v: -1, w: 1 }, cruel: { v: -1, w: 3 }, abandon: { v: -1, w: 3 },
    turnaway: { v: -1, w: 1 }, flesh: { v: -1, w: 3 }, oathbreak: { v: -1, w: 2 },
    mercykill: { v: 0, w: 2 }, fight: { v: 0, w: 1 }
  };
  D.MAP = {"F2:2":["kill"],"G3:1":["kill"],"U11:2":["kill"],"A20n:1":["kill"],"DR_revenge3:0":["kill"],"T_kind2:2":["kill"],"B2:0":["rob"],"D5:1":["rob"],"B41:2":["rob"],"B42:3":["rob"],"K6b:1":["rob"],"K7c:0":["rob"],"K12b:0":["rob"],"R12:1":["rob"],"MG13:2":["rob"],"SC25:2":["rob"],"C22:1":["rob"],"O25:2":["cruel","rob"],"A4:1":["betray"],"K1d:0":["betray"],"K2b:2":["betray"],"MG3:2":["betray"],"B7:2":["deceive"],"G1:1":["deceive"],"B30:2":["cruel"],"K8b:1":["cruel"],"K3b:2":["abandon"],"K3c:2":["abandon"],"W3:0":["abandon"],"A4:2":["turnaway"],"B42:2":["turnaway"],"U5:2":["turnaway"],"U36:2":["turnaway"],"O1b:2":["turnaway"],"LX_on:2":["turnaway"],"DR_no_hunger2:2":["turnaway"],"T_kind1:2":["turnaway"],"P2:1":["turnaway"],"P2:3":["turnaway"],"P21:2":["turnaway"],"J3:2":["turnaway"],"J5:3":["turnaway"],"SC17:0":["flesh"],"A3:3":["mercykill"],"G6:0":["mercykill"],"K6d:0":["mercykill"],"U18:0":["mercykill"],"SC28:2":["mercykill"],"W7:0":["mercykill"],"U58:0":["mercykill"],"S4:1":["fight"],"W4:1":["fight"],"K7d:0":["fight"],"A13:0":["fight"],"P_wronged:2":["fight"],"SC13b:1":["fight"],"SC13b:4":["fight"],"SC31:2":["fight"],"SC32:0":["fight"],"DR_revenge1:1":["fight"],"C1:1":["slay"],"G2:0":["slay"],"MG2:2":["slay"],"MG4:3":["slay"],"MG5:1":["slay"],"MG5:2":["slay"],"MG6:2":["slay"],"MG6:3":["slay"],"MG7:0":["slay"],"MG7:1":["slay"],"MG7:3":["slay"],"MG8:0":["slay"],"MG8:1":["slay"],"MG9:0":["slay"],"MG9:1":["slay"],"MG9:2":["slay"],"MG12:1":["slay"],"SC11:1":["slay"],"SC24b:0":["slay"],"SC24b:1":["slay"],"D8:1":["protect"],"E4:0":["protect"],"K1d:2":["protect"],"K2b:0":["protect"],"K2x:1":["protect"],"V12:0":["protect"],"D5:0":["protect"],"D5:2":["protect"],"W0:1":["protect"],"B47:2":["protect"],"LHm_m3:0":["protect"],"LOm_b1:0":["protect"],"J7:1":["protect"],"MG14:2":["protect"],"MG14:3":["protect"],"B12:2":["shelter"],"DR_new_hearth2:0":["shelter"],"V3:0":["shelter"],"O10b:0":["shelter"],"O20:0":["shelter"],"LHf_m4:0":["shelter"],"LNf_m3:0":["shelter"],"SC26:0":["shelter"],"P17:0":["shelter"],"P21:0":["shelter"],"J3:0":["shelter"],"J5:0":["shelter"],"J5:2":["shelter"],"LNm_m3:2":["share"],"LNm_m5:1":["share"],"DR_no_hunger3:0":["share"],"DR_atone1:1":["share"],"SC29:2":["share"],"S3:0":["share"],"U2:2":["share"],"K8c:2":["share"],"U12:0":["share"],"U13:1":["share"],"O11b:0":["share"],"LHm_m1:1":["share"],"LHm_m3:1":["share"],"LHm_c2:0":["share"],"LHm_l1:1":["share"],"LNm_m1:1":["share"],"LX_no:0":["share"],"LX_ob:1":["share"],"LX_bn:1":["share"],"P_kin:1":["share"],"P7:0":["share"],"P15:0":["share"],"P15:2":["share"],"P29:1":["share"],"PL_n1:0":["share"],"SC33:2":["heal"],"B45:1":["heal"],"S17:0":["heal"],"V6:2":["heal"],"O17b:2":["heal"],"LHm_c3:0":["heal"],"LHf_m2:0":["heal"],"LOm_m1:1":["heal"],"LOm_l1:0":["heal"],"LOf_c1:1":["heal"],"LX_hb:0":["heal"],"T_healer1:0":["heal"],"SM4:0":["heal"],"U6:1":["mercy"],"K10c:2":["mercy"],"LBm_m1:2":["mercy"],"LBf_m1:2":["mercy"],"DR_kin_peace2:1":["mercy"],"SM2:0":["mercy"],"P4:2":["mercy"],"G1:0":["honest"],"U48:0":["honest"],"U59:0":["honest"],"Z2:0":["honest"],"LNm_c4:1":["honest"],"LNm_d2:0":["honest"],"SM7:0":["honest"],"B27:1":["bury"],"U1:0":["bury"],"B46:2":["bury"],"U9:1":["bury"],"U10:0":["bury"],"U10:2":["bury"],"R4:1":["bury"],"DR_bury2:1":["bury"],"J6:2":["bury"],"P12:0":["save"]};
  Object.assign(D.MAP, G.DEEDS_EXTRA || {}); // ทางเลือกของเรื่องที่เพิ่มทีหลัง (events_home2.js)
  const KILLKIND = ['kill', 'slay', 'mercykill', 'fight', 'rob', 'betray', 'cruel', 'abandon', 'protect'];
  const hs = str => { let x = 2166136261; for (let i = 0; i < str.length; i++) x = Math.imul(x ^ str.charCodeAt(i), 16777619) >>> 0; return x; };
  // ข้อความ: รหัสที่มีแบบ _2 _3 สุ่มแบบคงที่ตาม seed
  const T = (k, v, seed) => {
    const X = G.LEGACY_TXT || {}, alts = [k, k + '_2', k + '_3', k + '_4', k + '_5', k + '_6'].filter(x => X[x]);
    if (!alts.length) return '';
    const raw = alts[seed == null ? 0 : seed % alts.length];
    return String(X[raw]).replace(/\{(who|deed|good|bad|n|title)\}/g, (m, x) => v && v[x] != null ? v[x] : '');
  };
  D.T = T;
  /* ไม่ให้คำปิดท้ายซ้ำ (24 ธ.ค. Non แจ้งว่าคำพูดปิดท้ายซ้ำเยอะเกินไป): ทุกรหัสมีได้หลายแบบ (_2 ถึง _6)
     แบบที่ใช้นานที่สุดมาก่อน จำไว้ใน s.legUsed ข้ามชีวิตผ่าน META.legUsed (ui.js) ในหน้าจบเดียวกันไม่ใช้แบบเดิมซ้ำ */
  const variants = k => { const X = G.LEGACY_TXT || {}; return [k, k + '_2', k + '_3', k + '_4', k + '_5', k + '_6'].filter(x => X[x]); };
  const pickVar = (s, k, used, salt) => {
    const U = s.legUsed || {};
    const L = variants(k).filter(x => !(used && used.has(x)));
    if (!L.length) return null;
    L.sort((a, b) => (U[a] || 0) - (U[b] || 0) || hs(String(s.seed) + salt + a) - hs(String(s.seed) + salt + b));
    return L[0];
  };
  const markUsed = (s, keys) => { s.legUsed = s.legUsed || {}; let t = Date.now(); for (const k of keys) s.legUsed[k] = ++t; };
  D.pickVar = pickVar;
  // ชีวิตที่จบแบบตัวละครยังไม่ตาย ใช้แถว _alive ถ้ามี (Non แก้บางแถวให้บอกว่าตัวละครตาย 23 ธ.ค.)
  const ALIVE = new Set(['unity', 'returned', 'floating', 'north', 'ship', 'smile']);
  const TK = (s, k) => s && s.end && s.end.kind === 'fate' && ALIVE.has(s.end.id) && (G.LEGACY_TXT || {})[k + '_alive'] ? k + '_alive' : k;
  D.TK = TK;

  // บันทึกการกระทำหลังกดเลือก (เรียกจาก G.choose)
  D.record = function (s, e, i, res, fx) {
    const ks = new Set((D.MAP[e.id + ':' + i] || []).slice());
    const f = ' ' + (fx || '') + ' ';
    let m;
    if ((m = f.match(/ led:saved\+(\d+)/))) ks.add('save');
    if ((m = f.match(/ led:fed\+(\d+)/))) ks.add('share');
    if (/ led:killed\+\d+/.test(f) && !KILLKIND.some(k => ks.has(k))) ks.add('fight');
    if (/ f:abandonedsomeone /.test(f)) ks.add('abandon');
    if (/ f:(unasked|atemage) /.test(f)) ks.add('flesh');
    if (/ f:oathbroken /.test(f)) ks.add('oathbreak');
    if (/ f:oathkept /.test(f)) ks.add('oathkeep');
    if (!ks.size) return;
    // ทางเลือกที่ตรวจด้วยตาว่าช่วยชีวิตหรือพรากชีวิต แต่ผลไม่มีคำสั่งนับ ให้ตัวเลขในหน้าจบตรงกับบัญชี เมื่อทำได้สำเร็จ (24 ธ.ค.)
    if (res && res.tier !== 'bad' && s.led) {
      if (ks.has('save') && !/ led:saved\+/.test(f)) s.led.saved = (s.led.saved || 0) + 1;
      if ((ks.has('kill') || ks.has('mercykill')) && !/ led:killed\+/.test(f)) s.led.killed = (s.led.killed || 0) + 1;
    }
    const saved = (f.match(/ led:saved\+(\d+)/) || [])[1];
    D.add(s, [...ks], res.title, res.choice, saved ? Math.min(3, +saved) : 1);
  };
  D.add = function (s, ks, title, choice, n) {
    s.deeds = s.deeds || [];
    // ป้ายทางเลือกเขียนตอนที่เรื่องกำลังเกิด จึงเปลี่ยนคำบอกเวลาให้เป็นอดีตเมื่อเล่าย้อน (คืนนี้ เป็น คืนนั้น)
    const ch = String(choice || '').replace(/ โดยใช้เวท.*$/, '').replace(/(คืน|วัน|ตอน|ปี|เดือน|ฤดู|หน้าหนาว|เช้า)นี้/g, '$1นั้น').replace(/เดี๋ยวนี้/g, 'ทันที');
    s.deeds.push({ t: s.t, k: ks, title: String(title || ''), ch, n: n || 1 });
    if (s.deeds.length > 400) s.deeds.shift();
  };

  // สรุปบัญชี: จำนวนครั้งต่อชนิด ความดี ความชั่ว และเรื่องหนักใจ
  D.sum = function (s) {
    const c = {}; let good = 0, bad = 0, grim = 0;
    for (const d of s.deeds || []) for (const k of d.k) {
      const K = D.KIND[k]; if (!K) continue;
      const n = k === 'save' ? d.n : 1;
      c[k] = (c[k] || 0) + n;
      if (K.v > 0) good += K.w * n; else if (K.v < 0) bad += K.w * n; else grim += K.w * n;
    }
    return { c, good, bad, grim };
  };
  // ภาพจำของชีวิต: อ่านจากบัญชีทั้งชีวิต ฉากจบร้ายทุกแบบต้องมีการกระทำร้ายหลายครั้ง
  D.TONE = { eater: 'bad', tyrant: 'bad', butcher: 'bad', traitor: 'bad', raider: 'bad', forsaken: 'bad', cursed: 'bad', grey: 'grey', feared: 'grey',
    saint: 'good', guardian: 'good', beloved: 'good', decent: 'good', survivor: 'plain' };
  D.ART = { eater: 'cellar', tyrant: 'council', butcher: 'burning_city', traitor: 'jammer', raider: 'warlord_raid', forsaken: 'village_empty', cursed: 'graveyard',
    grey: 'ruin_street', feared: 'sickbed', saint: 'first_light', guardian: 'night_watch', beloved: 'hearth_home', decent: 'village', survivor: 'snow_camp' };
  D.legacy = function (s) {
    const { c, good, bad, grim } = D.sum(s), n = k => c[k] || 0;
    const near = G.compsAlive(s).filter(x => (x.bd || 0) >= 1).length + (s.group && !s.col ? s.group.size : 0) + (s.col ? 10 : 0);
    if (n('flesh') >= 2 && bad >= 8) return 'eater';
    if (n('kill') >= 2 && bad >= 8) return 'butcher';
    if (n('betray') >= 1 && n('betray') + n('deceive') + n('oathbreak') >= 2 && bad >= 7) return 'traitor';
    if (n('rob') >= 2 && bad >= 8) return 'raider';
    if ((s.leader || s.home) && bad >= 12 && bad > good && n('cruel') + n('turnaway') + n('kill') + n('abandon') + n('rob') >= 4) return 'tyrant';
    if (n('abandon') >= 2 && n('abandon') + n('turnaway') >= 4 && bad > good && near <= 2) return 'forsaken';
    if (bad >= 12 && bad >= good * 1.5) return 'cursed';
    if (bad >= 8 && good >= 8) return 'grey';
    if (grim >= 6 && bad < 8) return 'feared';
    if (good >= 25 && bad <= 4) return 'saint';
    if (n('protect') + n('slay') >= 4 && good >= 12 && bad * 3 <= good) return 'guardian';
    if (good >= 12 && bad * 3 <= good) return 'beloved';
    if (good > bad && good >= 5) return 'decent';
    return 'survivor';
  };
  const homeName = s => s.home ? s.home.name : 'ค่าย';
  D.title = (s, id) => G.fmt(s, T(TK(s, id + '_t')).replace(/\{home\}/g, homeName(s)));
  D.verdict = (s, id) => { const k = pickVar(s, TK(s, id + '_v'), null, 'v') || TK(s, id + '_v'); (s._lkeys = s._lkeys || []).push(k); return G.fmt(s, T(k).replace(/\{home\}/g, homeName(s))); };
  D.epi = (s, id) => { const k = pickVar(s, TK(s, id + '_e'), null, 'e') || TK(s, id + '_e'); (s._lkeys = s._lkeys || []).push(k); return G.fmt(s, T(k).replace(/\{home\}/g, homeName(s))); };

  // รายการความดี ความชั่ว และเรื่องหนักใจ เรียงจากเรื่องหนักที่สุด
  D.lists = function (s, max) {
    max = max || 10;
    const out = { good: [], bad: [], grim: [], count: { good: {}, bad: {}, grim: {} } };
    for (const d of s.deeds || []) {
      for (const v of [1, -1, 0]) {
        const ks = d.k.filter(k => D.KIND[k] && D.KIND[k].v === v); if (!ks.length) continue;
        const side = v > 0 ? 'good' : v < 0 ? 'bad' : 'grim', w = ks.reduce((a, k) => a + D.KIND[k].w, 0);
        out[side].push({ d, w, ks });
        for (const k of ks) out.count[side][k] = (out.count[side][k] || 0) + (k === 'save' ? d.n : 1);
      }
    }
    const fmtL = x => T('deed_line', { n: Math.floor(x.d.t / 12), title: x.d.title, deed: x.d.ch }) + ' (' + x.ks.map(k => T('k_' + k)).join(' · ') + ')';
    for (const side of ['good', 'bad', 'grim']) {
      const all = out[side];
      out[side + 'N'] = all.length;
      out[side] = all.slice().sort((a, b) => b.w - a.w || a.d.t - b.d.t).slice(0, max).sort((a, b) => a.d.t - b.d.t).map(fmtL);
      out[side + 'Sum'] = Object.entries(out.count[side]).sort((a, b) => b[1] - a[1]).map(([k, n]) => T('k_' + k) + ' ' + n + ' ครั้ง').join(' · ');
    }
    return out;
  };
  // การกระทำที่หนักที่สุดของแต่ละด้าน ใช้อ้างในภาพจำของคน
  const top = (s, v, salt) => {
    const L = (s.deeds || []).filter(d => d.k.some(k => D.KIND[k] && D.KIND[k].v === v) && d.ch);
    if (!L.length) return '';
    const w = d => d.k.reduce((a, k) => a + (D.KIND[k] && D.KIND[k].v === v ? D.KIND[k].w : 0), 0);
    const best = Math.max(...L.map(w)), pool = L.filter(d => w(d) === best);
    return pool[hs(String(salt)) % pool.length].ch;
  };
  // ภาพจำของคนรอบตัว: ทุกคนที่เคยอยู่ข้างกาย ทั้งที่ยังอยู่และจากไปก่อน แล้วตามด้วยกลุ่ม คนที่คุณช่วย และคนที่คุณทำร้าย
  // การกระทำของด้านหนึ่ง เรียงจากหนักไปเบา ไม่ซ้ำป้าย คนแต่ละคนในหน้าจบได้เรื่องคนละเรื่อง
  const ranked = (s, v) => {
    const w = d => d.k.reduce((a, k) => a + (D.KIND[k] && D.KIND[k].v === v ? D.KIND[k].w : 0), 0);
    const L = (s.deeds || []).filter(d => d.ch && w(d) > 0).sort((a, b) => w(b) - w(a) || a.t - b.t).map(d => d.ch);
    return L.filter((x, i) => L.indexOf(x) === i);
  };
  D.people = function (s, id) {
    if (s.end && s.end._ppl && s.end._ppl.id === id) return s.end._ppl.L.slice();
    const tone = D.TONE[id] || 'plain', out = [], used = new Set(), rest = [];
    const GD = ranked(s, 1), BD = ranked(s, -1); let gi = 0, bi = 0;
    const nG = () => GD.length ? GD[gi++ % GD.length] : '', nB = () => BD.length ? BD[bi++ % BD.length] : '';
    // ลองรหัสตามลำดับ ใช้แบบที่ยังไม่ขึ้นในหน้านี้ ถ้าหมดทุกแบบ ชื่อนั้นไปรวมในบรรทัดท้าย
    const say = (keys, v) => { for (const k of keys) { const x = pickVar(s, k, used, v.who); if (x) { used.add(x); return T(x, v); } } return ''; };
    const order = { partner: 0, kid: 1, mother: 2, father: 2, grand: 2, clan: 2, sibling: 3 };
    const comps = s.comps.slice().sort((a, b) => (order[a.kind] ?? 4) - (order[b.kind] ?? 4) || (b.alive ? 1 : 0) - (a.alive ? 1 : 0));
    for (const c of comps.filter(c => c.alive || G.deadComp(c)).slice(0, 10)) {
      const who = G.tagName(c.rel, c.name), bd = c.bd || 0;
      let line = '';
      if (!c.alive) {
        if (tone === 'good' && GD.length) line = say(['memd_good', 'memd_plain'], { who, deed: nG() });
        else if (tone === 'bad' && BD.length) line = say(['memd_bad', 'memd_plain'], { who, deed: nB() });
        else if (tone === 'grey' && GD.length && BD.length) line = say(['memd_grey', 'memd_plain'], { who, good: nG(), bad: nB() });
        else line = say(['memd_plain'], { who });
      } else if (c.mine && c.kind === 'kid' && c.age >= 8 && (tone === 'good' || tone === 'bad')) {
        line = tone === 'good' && GD.length ? say(['kid_good', 'mem_good', 'mem_plain'], { who, deed: nG() }) : BD.length ? say(['kid_bad', 'mem_bad', 'mem_plain'], { who, deed: nB() }) : say(['mem_plain'], { who });
      } else if (tone === 'bad' && bd >= 2 && BD.length) line = say(['mem_love_bad', 'mem_bad', 'mem_plain'], { who, deed: nB() });
      else if (tone === 'good' && bd <= -1 && GD.length) line = say(['mem_cold_good', 'mem_good', 'mem_plain'], { who, deed: nG() });
      else if (tone === 'good' && GD.length) line = say(['mem_good', 'mem_plain'], { who, deed: nG() });
      else if (tone === 'bad' && BD.length) line = say(['mem_bad', 'mem_plain'], { who, deed: nB() });
      else if (tone === 'grey' && GD.length && BD.length) line = say(['mem_grey', 'mem_plain'], { who, good: nG(), bad: nB() });
      else line = say(['mem_plain'], { who });
      if (line) out.push(G.fmt(s, line)); else rest.push(who);
    }
    if (rest.length) out.push(G.fmt(s, say(['mem_rest_' + (['good', 'bad', 'grey'].includes(tone) ? tone : 'plain')], { who: G.andList ? G.andList(rest) : rest.join(' ') })));
    const gn = s.col && G.pop ? G.pop(s) : s.group ? s.group.size : 0;
    if (gn > 0) out.push(say([TK(s, 'grp_' + tone), 'grp_plain'], { n: gn }));
    if ((s.led && s.led.saved) > 0) out.push(say(['saved_line'], { n: s.led.saved }));
    const L = D.lists(s, 1);
    if (L.badN >= 3) out.push(say(['wronged_line'], { n: L.badN }));
    const res = out.filter(Boolean);
    if (s.end) { s.end._ppl = { id, L: res.slice() }; s._lkeys = (s._lkeys || []).concat([...used]); }
    return res;
  };
  // เรียกจาก buildEnd: เติมภาพจำลงใน s.end
  D.finish = function (s) {
    if (!s.end) return;
    const id = D.legacy(s), sm = D.sum(s);
    s.end.legacy = id; s.end.ltone = D.TONE[id];
    s._lkeys = []; if (s.end) delete s.end._ppl;
    s.end.ltitle = D.title(s, id); s.end.lverdict = D.verdict(s, id); s.end.lepi = D.epi(s, id);
    D.people(s, id); markUsed(s, s._lkeys); s.end.lkeys = s._lkeys; delete s._lkeys;
    s.end.lgood = sm.good; s.end.lbad = sm.bad;
    if (D.TONE[id] === 'bad' || D.TONE[id] === 'grey') s.end.art = G.artFor(s, D.ART[id]);
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
