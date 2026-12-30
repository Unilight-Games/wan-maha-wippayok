/* วันมหาวิปโยค : หน้าจอ (ไม่มีภาพหน้าตัวละครในเกม ใช้ฉากกับไอคอนเท่านั้น · ระบบแผนที่ตัดออกแล้ว 23 ธ.ค.) */
(function () {
  'use strict';
  const G = window.G;
  G.TREE_ALL = 1; // ผังพัฒนาสิ่งปลูกสร้างแสดงทุกหลังที่สร้างได้ ทางเลือกสร้างจึงไม่ต้องจำกัดสองทาง
  const $ = id => document.getElementById(id);
  const KEY = 'wmvy:save:v1', MKEY = 'wmvy:meta:v1';
  let S = null, META = { recent: [], lives: [] };

  /* ---------------------------------------------------------------- เก็บ */
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function load(k) { try { const x = localStorage.getItem(k); return x ? JSON.parse(x) : null; } catch (e) { return null; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) { } }
  const m = load(MKEY); if (m) META = Object.assign(META, m);
  // ดูฉากคืนแสงแรกในลักซอนเนียได้ทันที (ต่อท้ายลิงก์ด้วย ?preview=light) ให้ Non ตรวจบทที่แก้ โหมดนี้ไม่บันทึกอะไรลงเครื่อง
  const PREVIEW = /[?&]preview=light\b/.test(location.search);
  // หลังบ้านทดสอบ (ข้อ 42): เปิดได้เฉพาะไฟล์ในเครื่องหรือแอป exe ไม่เปิดบนเว็บ · ระหว่างทดสอบไม่บันทึกเซฟ
  const DEVOK = window.WMVY_DEVOK === true || location.protocol === 'file:' || /Electron/i.test(navigator.userAgent) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let TESTRUN = false;
  const save = () => { if (S && !PREVIEW && !TESTRUN) store(KEY, S); };

  /* ---------------------------------------------------------------- สร้างธาตุ */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'title') el.setAttribute('data-tip', v); // คำอธิบายทุกอันใช้กล่องเดียวกัน ทั้งเมาส์ คีย์บอร์ด และการแตะ
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }
  const icon = (n, cls) => h('img', { class: 'px' + (cls ? ' ' + cls : ''), src: 'assets/icons/' + n + '.png', alt: '' });
  const RES_IC = { food: 'i01_ration', fuel: 'i03_fuel', med: 'i04_medicine', candle: 'i05_candle', salv: 'i12_salvage', hp: 'i09_health', san: 'i10_sanity', trust: 'i06_trust', size: 'i07_people', arc: 'i11_arcana' };
  const CHIP_TH = Object.assign({}, G.RES_TH, { hp: 'เลือด', san: 'สติ', trust: 'ความไว้ใจ', size: 'คนในกลุ่ม', arc: 'อาคานา',
    cgrain: 'ยุ้งของนิคม', cheat: 'กองฟืนของนิคม', csafe: 'ความปลอดภัยของนิคม', chealth: 'สุขภาพของนิคม', corder: 'ระเบียบของนิคม' });
  Object.assign(RES_IC, { cgrain: 'i01_ration', cheat: 'i03_fuel', csafe: 'q_safe', chealth: 'q_health', corder: 'q_belong' });
  const TIER_TH = { ok: 'สำเร็จ', mix: 'สำเร็จแต่มีราคา', bad: 'ล้มเหลว' };
  const STAT_IC = { STR: 's_str', AGI: 's_agi', VIT: 's_vit', PER: 's_per', INF: 's_inf', INT: 's_int' };
  const QOL_IC = { food: 'q_food', warm: 'q_warm', safe: 'q_safe', health: 'q_health', mind: 'q_mind', belong: 'q_belong' };
  const sign = n => (n >= 0 ? '+' : '') + n;
  // คำอธิบายเมื่อชี้: หัวข้อกับเนื้อความจาก G.TIPS และบรรทัดที่บอกสภาพตอนนี้
  const tip = (key, more, attrs) => {
    const T = (G.TIPS && G.TIPS[key]) || [key, ''];
    const extra = [].concat(more || []).filter(Boolean).join('\n');
    return Object.assign({ 'data-tiph': T[0], 'data-tip': T[1] + (extra ? '\n' + extra : '') }, attrs || {});
  };
  // เดือนของรอบดูแลกลุ่มครั้งถัดไป (ทุกสามเดือน ตรงกับ passTime ใน engine.js)
  const nextUp = s => { let m = (Math.floor(s.t / 3) + 1) * 3; while (m <= (s.lastUp || 0)) m += 3; return m; };

  document.body.classList.toggle('noart', !!META.noart);
  if (window.matchMedia && matchMedia('(pointer:fine)').matches) document.body.classList.add('pxcur'); // ข้อ 37 เคอร์เซอร์พิกเซล เฉพาะเครื่องที่ใช้เมาส์
  function show(id) {
    for (const s of ['title', 'birth', 'play', 'ending', 'cinema', 'intro']) $(s).classList.toggle('hidden', s !== id);
    document.body.classList.toggle('playing', id === 'play');
    window.scrollTo(0, 0);
  }
  const when = s => (G.p4 && G.p4.noClock(s)) ? G.p4.T.noclock : 'ปีที่ ' + Math.floor(s.t / 12) + (s.t < 12 ? ' เดือนที่ ' + (s.t % 12 + 1) : '') + ' หลังวันฟ้าดับ';
  // ช่วงของยุคใต้ภาพฉาก: บอกแค่ชื่อช่วงที่ตัวละครอยู่ตอนนี้ ไม่บอกองก์และไม่บอกว่าข้างหน้ามีอะไร (Non สั่ง 23 ธ.ค. เพราะเป็นการสปอย)
  function actLine(s) {
    const el = $('actline'); if (!el) return;
    const sub = G.ACT3_SUB[s.act] || '';
    el.textContent = sub; el.classList.toggle('hidden', !sub);
  }

  /* ---------------------------------------------------------------- หน้าแรก */
  function title() {
    S = load(KEY);
    if (S && !S.pc) S = null;
    if (S) G.migrate(S);
    $('bCont').classList.toggle('hidden', !S);
    $('bHist').classList.toggle('hidden', !META.lives.length);
    $('bChron').classList.toggle('hidden', !(META.legacy || []).length);
    $('bIntro').classList.toggle('hidden', !META.introSeen);
    snd('t01_title', 'title');
    $('bDel').classList.toggle('hidden', !S);
    disarm($('bDel'), 'ลบเซฟ');
    // ชีวิตล่าสุดบนหน้าแรก (23 ธ.ค.)
    const L0 = META.lives[0];
    $('tLast').textContent = L0 ? 'ชีวิตล่าสุด · ' + L0.name + ' เผ่า' + L0.kin + ' · ' + L0.end + (L0.y ? ' ในปีที่ ' + L0.y : '') : '';
    $('tLast').classList.toggle('hidden', !L0);
    $('title').classList.remove('dousing');
    // ปุ่มรองเรียงสองคอลัมน์ ถ้าจำนวนเป็นเลขคี่ ปุ่มสุดท้ายกว้างเต็มแถว
    const vis = [...document.querySelectorAll('#title .menu2 .btn')].filter(b => !b.classList.contains('hidden'));
    vis.forEach((b, i) => { b.style.gridColumn = vis.length % 2 && i === vis.length - 1 ? '1 / -1' : ''; });
    show('title');
    if (G.chapel) G.chapel.relight();
  }
  // ชีวิตใหม่เริ่มด้วยบทนำ: ครั้งแรกเล่นเต็ม ครั้งต่อไปเล่นฉบับสั้น
  function startLife() { S = G.newLife((Math.random() * 4294967296) >>> 0, META, {}); intro(S, !META.introSeen, birth); }
  // กดเกิดใหม่: เทียนทั้งห้องดับไล่เข้ามาหาแท่นกลางพร้อมเสียง แล้วจึงได้ตัวละคร (23 ธ.ค. Non สั่ง) กดอีกครั้งเพื่อข้าม
  $('bNew').onclick = () => {
    if (G.chapel && G.chapel.busy()) return G.chapel.skip();
    $('title').classList.add('dousing'); if (SN.hush) SN.hush();
    if (!(G.chapel && G.chapel.blowOut(startLife, sfx))) startLife();
  };
  $('title').addEventListener('click', e => { if (G.chapel && G.chapel.busy() && !e.target.closest('#bNew')) G.chapel.skip(); });
  if (G.chapel) G.chapel.mount($('title'));
  $('bIntro').onclick = () => { const s = G.newLife((Math.random() * 4294967296) >>> 0, META, {}); intro(s, true, title); };
  $('bCont').onclick = () => { if (!S) return; resume(); };
  $('bHist').onclick = history;
  $('bChron').onclick = chronicle;

  /* ลบข้อมูล: กดครั้งแรกเพื่อเตรียม กดซ้ำภายในห้าวินาทีเพื่อยืนยัน ลบแล้วกู้คืนไม่ได้ */
  function arm(btn, label, act) {
    if (btn.dataset.armed) { clearTimeout(+btn.dataset.timer); delete btn.dataset.armed; act(); return; }
    btn.dataset.armed = '1'; btn.classList.add('armed'); btn.textContent = label;
    btn.dataset.timer = setTimeout(() => disarm(btn), 5000);
  }
  function disarm(btn, txt) {
    if (!btn) return; clearTimeout(+btn.dataset.timer); delete btn.dataset.armed; btn.classList.remove('armed');
    if (txt) btn.dataset.txt = txt; btn.textContent = btn.dataset.txt || btn.textContent;
  }
  function note(t) { const n = $('delNote'); n.textContent = t; n.classList.remove('hidden'); clearTimeout(note.tm); note.tm = setTimeout(() => n.classList.add('hidden'), 4000); }
  $('bDel').onclick = () => arm($('bDel'), 'กดอีกครั้งเพื่อลบชีวิตนี้ถาวร', () => {
    const who = S && S.pc ? S.pc.name : '';
    drop(KEY); S = null; title(); note('ลบเซฟ' + (who ? 'ของ' + who : '') + 'แล้ว ประวัติชีวิตที่ผ่านมายังอยู่');
  });

  function resume() {
    if (S.phase === 'birth') return birth();
    if (S.phase === 'ending') return ending();
    if (S.phase === 'over') { drop(KEY); return title(); }
    show('play'); render();
  }

  /* ---------------------------------------------------------------- เกิด */
  function birth() {
    const s = S, pc = s.pc, card = G.CARDS.find(c => c.id === pc.card), K = G.KINS[pc.kin];
    const comps = s.comps.map(c => h('span', { class: 'cmp' }, h('span', { class: 'reltag' }, c.rel), c.name + ' อายุ ' + c.age, h('small', null, (c.sk || []).length ? ' · ' + c.sk.map(G.skK).join(' · ') : ' · ยังไม่มีทักษะ'))).concat(s.pet ? [h('span', { class: 'cmp' }, h('span', { class: 'reltag' }, 'หมา'), s.pet.name)] : []);
    const st = ['STR', 'AGI', 'VIT', 'PER', 'INF', 'INT'].map(k => h('div', tip(k, null, { class: 'stat' }), icon(STAT_IC[k]), h('b', null, (pc.st[k] > 0 ? '+' : '') + pc.st[k]), h('span', null, G.STAT_TH[k])));
    const box = $('birth'); box.textContent = '';
    snd(G.PLACES[s.place] ? G.PLACES[s.place].art : 'k01_day0_last_light', 'birth');
    box.append(h('div', { class: 'frame' }, h('div', { class: 'inner fade', style: 'padding:1.2rem 1.4rem' },
      h('div', { class: 'kicker' }, 'วันฟ้าดับ · ปีที่ 0'),
      h('h2', null, 'คุณเกิดเป็น' + card.n),
      h('dl', { class: 'facts' },
        h('dt', null, 'ชื่อ'), h('dd', null, pc.name + (pc.sex === 'm' ? ' (ชาย)' : ' (หญิง)'), h('button', { class: 'btn small reroll', onclick: () => { if (G.rerollName(S)) { save(); birth(); } } }, 'สุ่มชื่อใหม่')),
        h('dt', null, 'เผ่า'), h('dd', null, K.n + (pc.sub ? ' สาย' + pc.sub : '')),
        h('dt', null, 'อายุ'), h('dd', null, pc.age + ' ปี'),
        h('dt', null, 'ที่อยู่'), h('dd', null, G.realmText(s, s.spawnL) + ' · ' + G.PLACES[s.place].n),
        ...(G.opWhere(s) ? [h('dt', null, 'วันฟ้าดับ'), h('dd', null, G.opWhere(s))] : []),
        h('dt', null, 'อาคานา'), h('dd', null, G.ARC[pc.arc]),
        ...(pc.arc >= 1 && G.magic && S.mag ? [h('dt', null, 'เวทที่รู้'), h('dd', null, G.magic.list(S).length ? [G.magic.list(S).map(id => G.magic.SPELLS[id].n).join(' · '), S.mag.from ? h('small', { class: 'from' }, S.mag.from) : null] : G.magic.noneLine(S))] : []),
        h('dt', null, 'ทักษะติดตัว'), h('dd', null, pc.sk.length ? pc.sk.map(x => G.SKILLS[x].n).join(' · ') : 'ยังไม่มี'),
        h('dt', null, 'คนข้างกาย'), h('dd', { class: 'cmps' }, comps.length ? comps : 'ไม่มีใคร'),
        h('dt', null, 'สิ่งที่มี'), h('dd', null, Object.keys(G.RES_TH).filter(k => s.res[k]).map(k => G.RES_TH[k] + ' ' + s.res[k]).join(' · ') || 'ไม่มีอะไรเลย')),
      h('div', { class: 'stats' }, st),
      h('p', null, h('span', { class: 'edge' }, 'ข้อได้เปรียบ: '), card.edge),
      h('p', null, h('span', { class: 'burden' }, 'ภาระ: '), card.burden),
      h('div', { class: 'secret' }, h('small', null, 'ปมลับ'), s.secretT),
      h('div', { class: 'row', style: 'display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem' },
        h('button', { class: 'btn main', onclick: () => { if (S.opening) { META.ops = [S.opening].concat((META.ops || []).filter(x => x !== S.opening)).slice(0, 8); store(MKEY, META); } G.begin(S); save(); show('play'); render(); } }, 'ใช้ชีวิตนี้'),
        h('button', { class: 'btn', onclick: () => { title(); } }, 'กลับ')))));
    show('birth'); save();
  }

  /* ---------------------------------------------------------------- คำอธิบายเมื่อชี้ */
  // กล่องเดียวสำหรับทุกไอคอน: เมาส์ชี้แล้วขึ้น คีย์บอร์ดโฟกัสแล้วขึ้น บนจอสัมผัสแตะไอคอนเพื่อเปิดปิด
  // ส่วนไอคอนที่อยู่ในปุ่มหรือทางเลือก ให้แตะค้างครึ่งวินาที การแตะค้างแบบนี้จะไม่นับเป็นการกดเลือก
  const tipEl = h('div', { id: 'tip', role: 'tooltip', 'aria-hidden': 'true' });
  document.body.append(tipEl);
  let tipFor = null, lpT = 0, lpEat = false;
  const tipOf = t => (t && t.closest ? t.closest('[data-tip],[data-tiph]') : null);
  function tipShow(el) {
    const hd = el.getAttribute('data-tiph'), bd = el.getAttribute('data-tip');
    if (!hd && !bd) return;
    tipEl.textContent = '';
    if (hd) tipEl.append(h('b', null, hd));
    if (bd) tipEl.append(h('span', null, bd));
    tipEl.classList.add('on'); tipFor = el;
    const r = el.getBoundingClientRect(), tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
    const x = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width / 2 - tw / 2));
    let y = r.top - th - 8; if (y < 8) y = Math.min(innerHeight - th - 8, r.bottom + 8);
    tipEl.style.left = Math.round(x) + 'px'; tipEl.style.top = Math.round(y) + 'px';
  }
  function tipHide() { if (!tipFor) return; tipEl.classList.remove('on'); tipFor = null; }
  let tipWait = 0, tipWaitEl = null;
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return; const el = tipOf(e.target);
    if (el && el.hasAttribute('data-delay')) { if (el === tipFor || el === tipWaitEl) return; clearTimeout(tipWait); tipHide(); tipWaitEl = el; tipWait = setTimeout(() => { tipWaitEl = null; if (el.isConnected && el.matches(':hover')) tipShow(el); }, +el.getAttribute('data-delay') || 300); return; }
    clearTimeout(tipWait); tipWaitEl = null;
    if (el) { if (el !== tipFor) tipShow(el); } else tipHide();
  });
  document.addEventListener('pointerout', e => { if (e.pointerType === 'touch') return; if (tipWaitEl && (!e.relatedTarget || !tipWaitEl.contains(e.relatedTarget))) { clearTimeout(tipWait); tipWaitEl = null; } if (!e.relatedTarget) tipHide(); });
  document.addEventListener('focusin', e => { const el = tipOf(e.target); if (el) tipShow(el); else tipHide(); });
  document.addEventListener('pointerdown', e => {
    clearTimeout(lpT); lpEat = false;
    if (e.pointerType !== 'touch') { tipHide(); return; }
    const el = tipOf(e.target);
    if (!el) { tipHide(); return; }
    if (!el.closest('button,select,input,a')) { if (tipFor === el) tipHide(); else tipShow(el); return; }
    lpT = setTimeout(() => { lpEat = true; tipShow(el); }, 450);
  }, true);
  const lpStop = () => clearTimeout(lpT);
  document.addEventListener('pointerup', lpStop, true);
  document.addEventListener('pointercancel', lpStop, true);
  document.addEventListener('click', e => { if (lpEat) { lpEat = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.choice')) e.preventDefault(); });
  // เลื่อนหน้าแล้วกล่องตามไอคอนไป ถ้าไอคอนหายไปจากหน้าจึงปิด
  window.addEventListener('scroll', () => { if (!tipFor) return; if (!tipFor.isConnected) return tipHide(); const r = tipFor.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) tipHide(); else tipShow(tipFor); }, { passive: true });
  window.addEventListener('resize', tipHide);

  /* ---------------------------------------------------------------- วิธีเล่น */
  function help() {
    tipHide();
    const row = k => h('li', null, icon(G.TIP_IC[k]), h('div', null, h('b', null, G.TIPS[k][0]), h('span', null, G.TIPS[k][1])));
    const bar = (a, b, c) => h('span', { class: 'odds big' }, h('i', { class: 'o1', style: 'width:' + a + '%' }), h('i', { class: 'o2', style: 'width:' + b + '%' }), h('i', { class: 'o3', style: 'width:' + c + '%' }));
    modal([head('วิธีเล่น'),
      h('ol', { class: 'howto' },
        h('li', null, 'แต่ละหน้าคือเรื่องหนึ่งที่เกิดกับคุณ อ่านแล้วเลือกทางที่จะทำ โดยกดที่ทางเลือกหรือกดเลข 1 ถึง 9 บนแป้นพิมพ์'),
        h('li', null, 'ทางเลือกที่มี ', icon('u_dice', 'inl'), ' ต้องทอยลูกเต๋า แถบ ', bar(42, 42, 16), ' บอกโอกาส สีเขียวคือสำเร็จ สีเหลืองคือสำเร็จแต่มีราคา สีแดงคือล้มเหลว และตัวเลขหลังแถบคือโอกาสที่คุณจะผ่าน'),
        h('li', null, 'ทุกสามเดือน กลุ่มของคุณจะออกหาของ แล้วกินเสบียง เผาเชื้อเพลิง และใช้เทียน ของที่มีไม่พอใช้ในรอบหน้าจะขึ้นเป็นสีแดง'),
        h('li', null, 'ชี้เมาส์ที่ไอคอนหรือค่าใดก็ได้เพื่อดูว่ามันคืออะไร บนมือถือให้แตะที่ไอคอน หรือแตะค้างบนป้ายในทางเลือก'),
        h('li', null, 'ทางเลือกในเรื่องไม่มีทางไหนที่ตายแน่ ผลที่หนักที่สุดทำให้บาดเจ็บจนเหลือเลือดหนึ่ง ความตายมาจากความหิว ความหนาว ไข้มานา และอายุ ถ้ามีคนข้างกายที่ยังอยู่ คุณเลือกเดินต่อเป็นคนนั้นได้'),
        h('li', null, 'กดที่หัวข้อในแผงด้านข้างเพื่อพับหรือเปิด ปุ่ม ▣ ซ่อนภาพฉาก ปุ่ม ก ปรับขนาดตัวอักษรและแสงเงา'),
        h('li', null, 'เกมบันทึกให้เองทุกครั้งที่คุณเลือก ปุ่มพักจะพาคุณกลับไปหน้าแรก และกดเล่นชีวิตเดิมต่อได้ภายหลัง')),
      h('h4', null, 'ร่างกาย ใจ และของในมือ'),
      h('ul', { class: 'legend' }, ['hp', 'san', 'fever', 'food', 'fuel', 'med', 'candle', 'salv', 'size', 'trust'].map(row)),
      h('h4', null, 'ค่าความสามารถที่ใช้ทอย'),
      h('ul', { class: 'legend' }, ['roll', 'adv', 'dis', 'STR', 'AGI', 'VIT', 'PER', 'INF', 'INT'].map(row)),
      // ข้อ 41 (28 ธ.ค.): หน้าวิธีเล่นเหลือแค่สิ่งที่ต้องรู้ตอนเริ่มเล่น ที่เหลือชี้ดูได้ในเกม
      h('h4', null, 'อาคานาและเวท'),
      h('ul', { class: 'legend' }, ['arc', 'magic', 'spelluse'].map(row)),
      h('h4', null, 'ความปลอดภัย'),
      h('ul', { class: 'legend' }, ['safety'].map(row)),
      // เครดิตดนตรี (เพลง CC0 จาก OpenGameArt.org ที่ Non อนุญาตให้ใช้ 23 ธ.ค.)
      ...(G.MUSIC_CREDITS ? [h('h4', null, 'ดนตรีประกอบ'),
        h('ul', { class: 'credits' }, ...G.MUSIC_CREDITS.map(([t, by]) => h('li', null, t + ' โดย ' + by))),
        h('p', { class: 'credits' }, 'ทุกเพลงเป็นสาธารณสมบัติ (CC0) จาก OpenGameArt.org')] : []),
      ...(G.SFX_CREDITS ? [h('h4', null, 'เสียงบรรยากาศ'),
        h('ul', { class: 'credits' }, ...G.SFX_CREDITS.map(([t, by]) => h('li', null, t + ' โดย ' + by))),
        h('p', { class: 'credits' }, 'ทุกเสียงเป็นสาธารณสมบัติ (CC0) จาก OpenGameArt.org')] : [])]);
  }
  $('helpBtn').onclick = e => { e.stopPropagation(); help(); };
  // ซ่อนภาพฉากเพื่อให้เรื่องได้ที่มากขึ้น จำไว้ในเครื่อง
  $('artBtn').onclick = e => { e.stopPropagation(); META.noart = !META.noart; document.body.classList.toggle('noart', META.noart); $('artBtn').classList.toggle('off', META.noart); store(MKEY, META); if (S && !$('play').classList.contains('hidden')) side(); };
  $('artBtn').classList.toggle('off', !!META.noart);
  $('bHelp').onclick = help;
  // ป้ายแนะนำในชีวิตแรก ปิดแล้วไม่ขึ้นอีก
  function hint() {
    if (META.hintSeen) return null;
    const box = h('div', { class: 'hintbox', role: 'note' },
      h('span', null, 'ชี้เมาส์หรือแตะที่ไอคอนเพื่อดูว่ามันคืออะไร และกดปุ่ม ? ที่มุมขวาบนเพื่ออ่านวิธีเล่น'),
      h('button', { class: 'btn small', onclick: () => { META.hintSeen = 1; store(MKEY, META); box.remove(); } }, 'เข้าใจแล้ว'));
    return box;
  }

  /* ---------------------------------------------------------------- แถบข้าง */
  function side() {
    tipHide();
    const s = S, pc = s.pc, el = $('sideIn'), open = $('side').classList.contains('open');
    el.textContent = '';
    const bar = (cls, key, lab, v, max, more) => h('div', tip(key, more, { class: 'bar ' + cls }), icon(G.TIP_IC[key]), h('span', null, lab),
      h('div', { class: 'track', style: max <= 20 ? '--n:' + max : null }, h('div', { class: 'fill', style: 'width:' + Math.round(100 * v / max) + '%' })), h('span', { class: 'v' }, v + '/' + max));
    const W = G.wound(s), M = G.shaken(s);
    const fever = h('span', tip('fever', 'ตอนนี้: ' + (pc.fever ? G.FEVER_STAGE[pc.fever] : 'ไม่มีไข้มานา'), { class: 'fever' + (pc.fever ? ' hot' : '') }),
      icon('i08_mana_fever'), pc.fever ? ' ไข้มานา ' + G.FEVER_STAGE[pc.fever] : ' ยังไม่มีอาการไข้มานา');
    // ของที่มีกับสิ่งที่ต้องใช้ในรอบดูแลกลุ่มครั้งหน้า
    const up = nextUp(s), N = G.needs(s, up), cap = G.cap(s), mo = up - s.t;
    const low = { food: s.res.food < N.food, fuel: N.fuel > 0 && s.res.fuel < N.fuel, candle: N.candle > 0 && s.res.candle < N.candle };
    const res = h('div', { class: 'res' }, ['food', 'fuel', 'med', 'candle', 'salv'].map(k => h('div', tip(k, [cap[k] ? 'เก็บได้ไม่เกิน ' + cap[k] + ' ส่วนที่เกินจะเสียไป' : '', low[k] ? 'มีน้อยกว่าที่ต้องใช้ในรอบหน้า ถ้าออกหาของได้ไม่พอ กลุ่มของคุณจะขาด' + G.RES_TH[k] : ''], { class: low[k] ? 'low' : null }),
      icon(RES_IC[k]), h('b', null, String(s.res[k]), cap[k] ? h('small', null, '/' + cap[k]) : null), h('small', null, G.RES_TH[k]))));
    const use = [['food', N.food], ['fuel', N.fuel], ['candle', N.candle]].filter(x => x[1] > 0);
    const need = h('div', tip('need', use.map(([k, n]) => G.RES_TH[k] + ' ' + n + (low[k] ? ' (ตอนนี้มีไม่พอ)' : '')).join(' · '), { class: 'need' }),
      h('span', null, 'อีก ' + mo + ' เดือนจะถึงรอบดูแลกลุ่ม ต้องใช้'), use.map(([k, n]) => h('span', { class: 'nq' + (low[k] ? ' low' : '') }, icon(RES_IC[k]), String(n))));
    const stats = h('div', { class: 'srow' }, Object.keys(STAT_IC).map(k => h('div', tip(k, null, { class: 'sc' }), h('span', null, icon(STAT_IC[k]), h('b', null, sign(pc.st[k] || 0))), h('small', null, G.STAT_TH[k]))));
    const C = G.colony, q = G.qol(s), condEl = cond(s);
    el.append(...[
      h('div', { class: 'who' }, pc.name),
      h('div', { class: 'meta' }, (pc.blood && G.BLOOD[pc.blood] ? G.BLOOD[pc.blood].n : G.KINS[pc.kin].n) + (pc.sub ? ' สาย' + pc.sub : '') + ' · อายุ ' + pc.age + (G.pcOld(s) ? ' · วัยชรา' : '')),
      h('div', { class: 'meta' }, G.placeName(s) + ' · ' + G.realmText(s, s.spawnL) + (s.gen > 1 ? ' · รุ่นที่ ' + s.gen : '')),
      bar('hp' + (W ? ' warn' : ''), 'hp', 'เลือด', pc.hp, pc.hpMax, [W ? 'ตอนนี้: ' + G.WOUND_TH[W] : '', pc.fw > 0 ? 'แผลสด อีก ' + pc.fw + ' เดือนจึงเริ่มฟื้นเลือดเอง' : '']),
      bar('san' + (M ? ' warn' : ''), 'san', 'สติ', pc.san, pc.sanMax, M ? 'ตอนนี้: ใจสั่น' : ''),
      res,
      h('div', { class: 'line2' }, h('span', tip('size', 'รวมคุณกับคนข้างกายแล้ว ' + G.pop(s) + ' คน'), icon('i07_people'), (s.col ? ' คนในนิคม ' : ' คนในกลุ่ม ') + s.group.size + ' · รวม ' + G.pop(s)),
        h('span', tip('trust', s.leader ? 'ตอนนี้คุณเป็นหัวหน้า' : ''), icon('i06_trust'), ' ความไว้ใจ ' + sign(s.group.trust)),
        safeSpan(s)),
      need,
      h('div', { class: 'sidebtns' },
        h('button', { class: 'btn small', onclick: log }, 'บันทึกชีวิต'),
        h('button', { class: 'btn small', onclick: help }, 'วิธีเล่น'),
        h('button', { class: 'btn small', onclick: () => { save(); title(); } }, 'พัก'))].filter(Boolean));
    // หน้าปัดเป็นปุ่มลอยกลางล่างของจอ (29 ธ.ค. Non สั่ง คล้ายปุ่มกระเป๋าใน Kirana TTRPG Sheet) แผงข้างเหลือแต่ของที่ต้องเห็นตลอด
    const alive = s.comps.filter(c => c.alive).length + (s.pet && s.pet.alive ? 1 : 0);
    const D = [
      dsec('cond', 'สภาพตอนนี้', 'i09_health', condEl, condEl ? condEl.children.length + ' อย่าง' : '', condEl ? condEl.children.length : null, 'neg'),
      s.col && C ? dsec('col', 'นิคม' + (s.home ? ' · ' + s.home.name : ''), 'q_safe', colBlock(s), C.ROLES[s.col.role].n, null) : null,
      dsec('stats', 'ค่าประจำตัว', 's_str', stats, '', null),
      dsec('mana', 'มานาและไข้มานา', 'i11_arcana', h('div', { class: 'mana' }, h('span', tip('arc', null, { class: 'arcl' }), icon('i11_arcana'), G.ARC[pc.arc]), manaLine(s), fever), pc.fever ? 'ไข้มานา ' + G.FEVER_STAGE[pc.fever] : '', pc.fever ? '!' : null, 'neg'),
      dsec('qol', 'คุณภาพชีวิต', 'q_total', qolBlock(s), q.total + ' · ' + q.label, q.total, q.total < 40 ? 'neg' : ''),
      dsec('dream', 'ความปรารถนา', 'u_dream', dreamBlock(s), '', null),
      dsec('work', 'งานและคู่ครอง', 'u_focus', focusBlock(s), 'เน้น' + G.FOCUS[topWork(s)].n, null),
      dsec('magic', 'เวท', 'u_spell', magicBlock(s), '', null),
      dsec('home', s.col ? 'บ้านและธรรมเนียม' : 'บ้าน ชุมชน และธรรมเนียม', 'q_warm', homeBlock(s), '', null),
      dsec('skills', 'ทักษะและการปรับตัว', 'u_lesson', skills(s), (s.pc.sk || []).length + ' ทักษะ · บทเรียน ' + (s.lessons || 0), (s.pc.sk || []).length, s.lessons > 0 ? 'gold' : ''),
      dsec('comps', 'คนข้างกาย', 'i07_people', [
        s.heirloom && G.INH ? h('div', { class: 'loomline', 'data-tiph': G.INH.LOOM_PANEL, 'data-tip': G.INH.LOOM_TIP.replace('{n}', s.heirloom.owners.length).replace('{names}', s.heirloom.owners.join(' · ')) }, h('b', null, G.INH.LOOM_PANEL + ': '), s.heirloom.n) : null,
        h('ul', { class: 'comps' }, s.comps.length || s.pet ? s.comps.map(c => renaming === c.name && c.mine && c.alive ? nameRow(c) : h('li', { class: c.alive ? '' : 'gone' }, h('span', null, h('span', { class: 'reltag' }, c.rel), c.name, c.mine && c.alive ? h('button', { class: 'rename', title: 'ตั้งชื่อใหม่', 'aria-label': 'ตั้งชื่อ' + c.name + 'ใหม่', onclick: () => { renaming = c.name; side(); } }, '✎') : null, c.mine && (c.blood || c.kin !== s.pc.kin) ? h('small', { class: 'kintag' }, c.blood ? G.BLOOD[c.blood].n : G.KINS[c.kin].n) : null, G.p4 && c.alive ? eraTag(s, c) : null, c.alive && c.tr && G.TRAITS[c.tr] ? h('small', { class: 'ctr', 'data-tiph': G.TRAITS[c.tr].n, 'data-tip': G.TRAITS[c.tr].d + '\nความผูกพัน: ' + G.sys.bondWord(c.bd || 0) }, h('i', null, G.TRAITS[c.tr].n), ' · ' + G.sys.bondWord(c.bd || 0)) : null, c.alive ? h('small', { class: 'csk' }, (c.sk || []).length ? c.sk.map(G.skK).join(' · ') : 'ยังไม่มีทักษะ จนกว่าคุณจะสอนหรือเรียนจากเหตุการณ์') : null), h('small', null, c.alive ? 'อายุ ' + c.age + (G.compOld(s, c) ? ' · วัยชรา' : '') : ({ locked: 'ถูกขัง', left: 'ทิ้งไว้', lost: 'หายไป', sick: 'ป่วยตาย', gone: 'จากไป', exiled: 'ถูกขับไล่', sacrifice: 'ตายแทนคุณ', taken: 'ถูกพาตัวไป', takenlost: 'ไม่ได้กลับมา' }[c.how] || 'ตาย'))))
          .concat(s.pet ? [h('li', { class: s.pet.alive ? '' : 'gone' }, h('span', null, h('span', { class: 'reltag' }, s.pet.kind === 'wolf' ? 'หมาป่า' : 'หมา'), s.pet.name), h('small', null, s.pet.alive ? '' : 'ตาย'))] : []) : h('li', null, h('span', { style: 'color:var(--dim)' }, 'ไม่มีใคร')))], '', alive)
    ].filter(Boolean);
    renderDock(D);
    // จอกว้าง: แผงตัวละครไปอยู่ใต้ภาพฉาก เรื่องได้พื้นที่เต็มส่วนที่เหลือ · ซ่อนภาพฉากแล้วแผงกลับไปอยู่ขวาเหมือนเดิม
    const wide = WIDE.matches && !document.body.classList.contains('noart'), sd = $('side'), ac = document.querySelector('#play .artcol');
    if (wide && sd.parentNode !== ac) ac.append(sd);
    else if (!wide && sd.parentNode === ac) $('play').append(sd);
    $('play').classList.toggle('sidein', wide);
  }
  // ปุ่มลอยของหน้าปัด: k รหัส · ic ไอคอน · badge ตัวเลขมุมปุ่ม · เปิดได้ทีละหน้าต่าง จำไว้ในเครื่องว่าเปิดอันไหนและหน้าต่างอยู่ตรงไหน
  function dsec(k, title, ic, body, extra, badge, bcls) {
    const L = [].concat(body).filter(Boolean); if (!L.length) return null;
    return { k, title, ic, body: L, extra, badge, bcls };
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && META.dock && document.body.classList.contains('playing')) { const x = document.querySelector('#dock .dx'); if (x) x.click(); } });
  function renderDock(D) {
    let root = $('dock'); if (!root) { root = h('div', { id: 'dock' }); document.body.append(root); }
    const prevWin = root.querySelector('.dwin .dbody'), keep = prevWin ? prevWin.scrollTop : 0;
    root.textContent = '';
    if (META.dock && !D.some(x => x.k === META.dock)) META.dock = null;
    const bar = h('div', { class: 'dbar', role: 'toolbar', 'aria-label': 'หน้าปัด' }, D.map(x => h('button', {
      class: 'dbtn' + (META.dock === x.k ? ' on' : ''), title: x.title, 'aria-pressed': META.dock === x.k ? 'true' : 'false',
      onclick: () => { META.dock = META.dock === x.k ? null : x.k; store(MKEY, META); renderDock(D); }
    }, icon(x.ic), h('span', { class: 'lbl' }, DLBL[x.k] || x.title), x.badge != null && x.badge !== 0 ? h('span', { class: 'badge' + (x.bcls ? ' ' + x.bcls : '') }, String(x.badge)) : null)));
    root.append(bar);
    const x = D.find(d => d.k === META.dock); if (!x) return;
    const close = () => { META.dock = null; store(MKEY, META); renderDock(D); };
    const head = h('div', { class: 'dhead' }, icon(x.ic), h('b', null, x.title), x.extra ? h('small', null, x.extra) : null, h('button', { class: 'dx', title: 'ปิด', 'aria-label': 'ปิด', onclick: close }, '✕'));
    const body = h('div', { class: 'dbody' }, x.body);
    const win = h('div', { class: 'dwin k-' + x.k, role: 'dialog', 'aria-label': x.title }, head, body);
    const wp = (META.dockPos || {})[x.k];
    if (wp && WIDE.matches) { win.style.left = wp.x + 'px'; win.style.top = wp.y + 'px'; win.style.bottom = 'auto'; win.style.transform = 'none'; }
    root.append(win);
    body.scrollTop = keep;
    dragWin(win, head, p => { META.dockPos = META.dockPos || {}; META.dockPos[x.k] = p; store(MKEY, META); });
    requestAnimationFrame(() => { const r = win.getBoundingClientRect(); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2) { if (META.dockPos) delete META.dockPos[x.k]; win.style.left = win.style.top = win.style.bottom = win.style.transform = ''; } });
  }
  const DLBL = { cond: 'สภาพ', col: 'นิคม', stats: 'ค่าตัว', mana: 'มานา', qol: 'ชีวิต', dream: 'ปรารถนา', work: 'งาน', magic: 'เวท', home: 'บ้าน', skills: 'ทักษะ', comps: 'คนข้างกาย' };
  function dragWin(el, handle, onEnd) {
    let sx = 0, sy = 0, ox = 0, oy = 0, id = null, moved = false;
    handle.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('button') || !WIDE.matches) return; id = e.pointerId; handle.setPointerCapture(id); const r = el.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; moved = false; e.preventDefault(); });
    handle.addEventListener('pointermove', e => { if (id == null || e.pointerId !== id) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; if (!moved) return;
      const x = Math.max(4, Math.min(innerWidth - el.offsetWidth - 4, ox + dx)), y = Math.max(4, Math.min(innerHeight - el.offsetHeight - 4, oy + dy));
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.bottom = 'auto'; el.style.transform = 'none'; });
    const up = () => { if (id == null) return; try { handle.releasePointerCapture(id); } catch (e) { } id = null; if (moved && onEnd) onEnd({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }); };
    handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
  }
  const LEFT_SECS = ['col', 'home', 'comps', 'work', 'qol', 'dream'];
  const WIDE = window.matchMedia('(min-width: 861px)');
  let FOLD = null;
  try { WIDE.addEventListener('change', () => { if (S && S.phase !== 'over' && !$('play').classList.contains('hidden')) render(); }); } catch (e) { }
  // ส่วนที่พับเก็บได้ในแผงด้านข้าง (22 ธ.ค. ตามที่ Non สั่งให้เล่นได้ในจอเดียว) จำไว้ในเครื่องว่าส่วนไหนเปิดอยู่
  const FOLD_DEF = { cond: true, col: true, stats: true, mana: true, qol: true, dream: true, work: true, magic: false, home: false, skills: true, comps: true };
  function sec(k, title, body, extra) {
    const L = [].concat(body).filter(Boolean); if (!L.length) return null;
    const f = META.fold || {}, isOpen = k in f ? !!f[k] : !!FOLD_DEF[k];
    const d = h('details', { class: 'sec k-' + k, open: isOpen }, h('summary', null, h('span', null, title), extra ? h('small', null, extra) : null), L);
    d.addEventListener('toggle', () => { META.fold = META.fold || {}; if (META.fold[k] === d.open) return; META.fold[k] = d.open; store(MKEY, META); });
    return d;
  }
  // นิคม: ยุ้งฉาง กองฟืน ความปลอดภัย สุขภาพ ระเบียบ และนโยบายที่ผู้นำตั้งได้
  function colBlock(s) {
    const C = G.colony; if (!C || !s.col) return null;
    const c = s.col, P = G.pop(s), gs = C.seasons(s), hs = C.heatSeasons(s), hn = C.heatNeed(s), lead = c.role === 'leader';
    const mini = (k, lab, v) => h('div', tip('c' + k, 'ตอนนี้ ' + v + ' จาก 100', { class: 'qp' + (v < 30 ? ' low' : '') }), icon(k === 'order' ? 'q_belong' : 'q_' + k), h('span', null, lab), h('div', { class: 'track' }, h('div', { class: 'fill', style: 'width:' + v + '%' })));
    const pol = k => {
      const sel = h('select', { 'aria-label': k === 'ration' ? 'ส่วนแบ่งอาหาร' : 'ประตูนิคม', disabled: !lead, onchange: e => { S.col[k] = e.target.value; save(); side(); } },
        Object.keys(C.POL[k]).map(v => { const o = h('option', { value: v }, C.POL[k][v]); if (c[k] === v) o.selected = true; return o; }));
      return h('div', { class: 'polrow' }, sel, h('small', null, C.POL_FX[c[k]]));
    };
    return h('div', { class: 'colb' },
      h('div', { class: 'meta' }, 'คนในนิคม ' + P + ' คน · คุณเป็น' + C.ROLES[c.role].n),
      h('div', { class: 'cstore' },
        h('span', tip('cgrain', ['ยุ้งของนิคมพอให้ทุกคนกินอีก ' + gs.toFixed(1) + ' รอบดูแลกลุ่ม', 'เก็บได้ไม่เกิน ' + C.granaryCap(s)], { class: gs < 1 ? 'low' : '' }), icon('i01_ration'), 'ยุ้ง ' + c.grain, h('small', null, 'พอ ' + gs.toFixed(1) + ' รอบ')),
        h('span', tip('cheat', hn ? 'กองฟืนของนิคมพอใช้อีก ' + hs.toFixed(1) + ' รอบดูแลกลุ่ม' : 'ครึ่งปีที่อุ่นยังไม่ต้องใช้ฟืน', { class: hn && hs < 1 ? 'low' : '' }), icon('i03_fuel'), 'ฟืน ' + c.heat, h('small', null, hn ? 'พอ ' + hs.toFixed(1) + ' รอบ' : 'ยังไม่ต้องใช้'))),
      h('div', { class: 'qparts' }, mini('safe', 'ปลอดภัย', c.safe), mini('health', 'สุขภาพ', c.health), mini('order', 'ระเบียบ', c.order)),
      lead ? null : h('small', { class: 'meta' }, 'สภานิคมเป็นคนตั้งนโยบาย คุณดูได้แต่เปลี่ยนไม่ได้'),
      pol('ration'), pol('gate'), colWork(s), colOut(s), colDev(s));
  }
  // แรงงานของนิคม (ช่วงที่ 3): คนทำงานได้ คนประจำสิ่งปลูกสร้าง และการจัดคนลงห้างาน
  function colWork(s) {
    const C = G.colony; if (!C || !C.crew) return null;
    const c = s.col, lead = c.role === 'leader', P = G.pop(s), wk = C.workers(s), sf = C.staff(s), cr = C.crew(s), J = C.jobsOf(s);
    const row = k => h('div', { class: 'jobrow' },
      h('span', tip(C.JOBS[k], C.JOB_FX[k], { class: 'jn' }), C.JOBS[k]),
      lead ? h('button', { class: 'sadj', disabled: J[k] > 0 ? null : 'disabled', onclick: () => { C.jobAdj(S, k, -1); save(); side(); } }, '−') : null,
      h('b', null, cr[k] + ' คน'),
      lead ? h('button', { class: 'sadj', disabled: J[k] < 10 ? null : 'disabled', onclick: () => { C.jobAdj(S, k, 1); save(); side(); } }, '+') : null);
    const q = C.building(s), left = q ? C.buildLeft(s) : 0;
    return h('div', { class: 'cwork' },
      h('div', { class: 'meta' }, 'แรงงาน · ทำงานได้ ' + wk + ' จาก ' + P + ' คน' + (sf.used ? ' · ประจำสิ่งปลูกสร้าง ' + sf.used + ' คน' : '')),
      sf.off.length ? h('small', { class: 'meta low' }, 'คนไม่พอประจำ ' + sf.off.map(id => G.BUILDINGS[id].n).join(' ') + ' จึงหยุดใช้การ') : null,
      Object.keys(C.JOBS).map(row),
      q ? h('small', { class: 'meta' }, 'กำลังสร้าง' + G.BUILDINGS[q.id].n + ' · ' + (left === Infinity ? 'หยุดอยู่ ไม่มีช่างก่อสร้าง' : 'เสร็จในราว ' + left + ' รอบดูแลกลุ่ม')) : null,
      lead ? h('small', { class: 'meta' }, 'กด + หรือ − เพื่อย้ายคนระหว่างงาน') : null);
  }
  // ฐานเก็บเกี่ยวนอกนิคม (28 ธ.ค. ข้อ 32): ผู้นำส่งคนไปแต่ละที่ด้วยปุ่ม + − คนอื่นดูได้ว่าสภาส่งคนไปที่ไหน
  function colOut(s) {
    const C = G.colony; if (!C || !C.sitesOf) return null;
    const c = s.col, lead = c.role === 'leader', O = C.outOf(s), open = Object.keys(O).length, mx = C.outMax(s), free = Object.values(C.crew(s)).reduce((a, b) => a + b, 0);
    const row = x => {
      const n = O[x.id] || 0, canAdd = n < x.cap && free > 0 && (n > 0 || open < mx);
      return h('div', { class: 'jobrow outrow' + (n ? ' on' : '') },
        h('span', tip(x.n, [x.d, 'ได้' + C.OUT_K[x.k] + ' · รับคนได้ ' + x.cap + ' คน · ' + C.dangerWord(x.dg)], { class: 'jn' }), x.n, h('small', null, ' · ' + C.OUT_K[x.k] + ' · ' + C.dangerWord(x.dg))),
        lead ? h('button', { class: 'sadj', disabled: n > 0 ? null : 'disabled', onclick: () => { C.outAdj(S, x.id, -1); save(); side(); } }, '−') : null,
        h('b', null, n + ' คน'),
        lead ? h('button', { class: 'sadj', disabled: canAdd ? null : 'disabled', onclick: () => { C.outAdj(S, x.id, 1); save(); side(); } }, '+') : null);
    };
    const L = C.sitesOf(s), shown = lead ? L : L.filter(x => O[x.id]);
    return h('div', { class: 'cwork cout' },
      h('div', { class: 'meta' }, 'ฐานเก็บเกี่ยวนอกนิคม · เปิดได้ ' + mx + ' แห่ง · ส่งคนไปแล้ว ' + C.outWorkers(s) + ' คน'),
      h('small', { class: 'meta' }, 'อาวุธของนิคมพอสำหรับทหาร ' + C.arms(s) + ' คน'),
      shown.length ? shown.map(row) : h('small', { class: 'meta' }, 'ฤดูนี้สภายังไม่ได้ส่งใครออกไปตั้งฐาน'),
      lead ? null : h('small', { class: 'meta' }, 'สภานิคมเป็นคนเลือกว่าจะส่งใครไปที่ไหน บางฤดูอาจเป็นคุณ'));
  }
  // ลำดับการพัฒนานิคม (23 ธ.ค. ตามที่ Non สั่ง): สี่ขั้น สร้างแล้วมีเครื่องหมายถูก สร้างได้ขึ้นสีทอง ยังสร้างไม่ได้บอกว่าต้องมีอะไร
  function colDev(s) {
    const C = G.colony; if (!C || !C.STAGES || !s.home) return null;
    const lead = s.col.role === 'leader';
    return h('div', { class: 'cdevw' },
      h('div', { class: 'meta' }, 'การพัฒนานิคม · ที่นอนพอสำหรับ ' + C.cap(s) + ' คน'),
      C.upkeep && C.upkeep(s).grain ? h('small', { class: 'meta' }, 'ค่าซ่อมแซมรอบละข้าว ' + C.upkeep(s).grain + ' ฟืน ' + C.upkeep(s).heat + ' · หากจ่ายไม่ไหว สิ่งปลูกสร้างหนึ่งหลังจะทรุดโทรมจนพังทลายลง') : null,
      C.STAGES.map((st, i) => h('div', { class: 'cdev' + (C.stageOpen(s, i) ? '' : ' shut') },
        h('b', null, 'ขั้นที่ ' + (i + 1) + ' ' + st.n),
        C.BLIST.filter(id => G.BUILDINGS[id].st === i).map(id => {
          const B = G.BUILDINGS[id], done = !!s.home.b[id], miss = done ? [] : C.reqMiss(s, id);
          const bq = C.building && C.building(s), staff = C.STAFF && C.STAFF[id] ? 'ต้องมีคนประจำ ' + C.STAFF[id] + ' คน' : '';
          const state = done ? 'สร้างแล้ว' + (C.ok && !C.ok(s, id) ? ' · คนไม่พอประจำ จึงหยุดใช้การ' : '') : bq && bq.id === id ? 'กำลังสร้าง' : miss.length ? 'ต้องมี ' + miss.join(' · ') : 'สร้างได้แล้ว · ราคา ' + C.costText(B.cost) + ' · ใช้แรงช่าง ' + C.work(id) + ' หน่วย';
          return h('span', tip(B.n, [B.fx, staff, state].filter(Boolean), { class: 'tag cb ' + (done ? 'ok' : miss.length ? 'lock' : 'av') }), (done ? '✓ ' : '') + B.n);
        }))),
      h('button', { class: 'btn small treebtn', onclick: () => techTree() }, 'เปิดผังพัฒนาสิ่งปลูกสร้าง'),
      h('small', { class: 'meta' }, lead ? 'คุณสั่งสร้างได้ตอนพักทบทวน' : 'สภานิคมเป็นคนตัดสินใจว่าจะสร้างอะไร'));
  }

  // ตั้งชื่อลูกเอง (22 ธ.ค. ตามที่ Non สั่ง): ช่องพิมพ์ในแถวของลูกคนนั้น ไม่ใช้กล่อง prompt ของเบราว์เซอร์
  let renaming = null;
  function nameRow(c) {
    const inp = h('input', { class: 'namein', value: c.name, maxlength: 24, 'aria-label': 'ชื่อใหม่ของ' + c.name });
    const done = () => { const old = c.name; if (G.renameComp(S, old, inp.value)) { fixText(old, c.name); } renaming = null; save(); side(); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(); if (e.key === 'Escape') { renaming = null; side(); } });
    setTimeout(() => { inp.focus(); inp.select(); }, 20);
    return h('li', { class: 'naming' }, h('span', { class: 'reltag' }, c.rel), inp, h('button', { class: 'btn small', onclick: done }, 'ตกลง'), h('button', { class: 'btn small', onclick: () => { renaming = null; side(); } }, 'ยกเลิก'));
  }
  // ชื่อเดิมที่ยังค้างในหน้าผลของปีนี้ เปลี่ยนตามไปด้วย
  // ใช้เฉพาะหน้าคลอดของเด็กคนนั้น: ประกอบข้อความใหม่จากฉบับที่มีชื่อที่เกมสุ่มให้ตอนเกิด (ชื่อสุ่มเป็นชื่อเฉพาะ ไม่ชนคำอื่นในข้อความ)
  function fixText(old, now) {
    const r = S.lastResult; if (!r || !r.newborn || !r.newborn.includes(old)) return;
    if (!r.nbBase) r.nbBase = { text: r.text, notes: (r.notes || []).slice(), names: r.newborn.slice() };
    r.newborn = r.newborn.map(n => n === old ? now : n);
    const swap = t => r.nbBase.names.reduce((acc, n, i) => acc.split(n).join(r.newborn[i]), t);
    r.text = swap(r.nbBase.text); r.notes = r.nbBase.notes.map(swap);
    if (S.phase === 'result') result();
  }
  function namingBox(r) {
    const live = (r.newborn || []).filter(n => S.comps.some(c => c.name === n && c.mine && c.alive));
    if (!live.length) return null;
    const rows = live.map(n => {
      const inp = h('input', { class: 'namein', value: n, maxlength: 24, 'aria-label': 'ชื่อของ' + n });
      const msg = h('small', null, '');
      const ok = () => { const v = inp.value; if (v.trim() === n) { msg.textContent = 'ใช้ชื่อนี้'; return; }
        if (G.renameComp(S, n, v)) { fixText(n, v.replace(/[{}<>]/g, '').trim().slice(0, 24)); save(); side(); }
        else msg.textContent = 'ชื่อนี้ใช้ไม่ได้ ซ้ำกับคนในกลุ่มหรือว่างเปล่า'; };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
      return h('div', { class: 'namerow' }, inp, h('button', { class: 'btn small', onclick: ok }, 'ตั้งชื่อนี้'), msg);
    });
    return h('div', { class: 'namebox' }, h('small', null, live.length > 1 ? 'ตั้งชื่อลูกทั้งสองคน' : 'ตั้งชื่อลูก'), rows, h('small', { class: 'hint' }, 'เปลี่ยนภายหลังได้ที่ปุ่ม ✎ ข้างชื่อในรายชื่อคนข้างกาย'));
  }

  // ความปลอดภัยของค่ายหรือชุมชน (23 ธ.ค. ตามที่ Non สั่ง): ค่าเดียวกับที่ตัดสินโอกาสถูกบุกในรอบดูแลกลุ่ม
  function safeSpan(s) {
    if (!G.safety) return null;
    const f = G.safety(s), p = G.acts ? G.acts.rate(s) : 0, lo = f.v < 30;
    const more = ['ตอนนี้: ซ่อนตัว ' + f.hide + ' · ป้องกัน ' + f.def, p > 0 ? 'โอกาสถูกบุกในรอบดูแลกลุ่มครั้งหน้า ' + Math.max(1, Math.round(p * 100)) + '%' : 'ตอนนี้ไม่มีใครตามมาบุก'];
    return h('span', tip('safety', more, { class: lo ? 'lowsafe' : '' }), icon('q_safe'), ' ปลอดภัย ' + f.v);
  }
  // งานเมื่อออกหาของ (23 ธ.ค. ตามที่ Non สั่ง): ไม่มีให้กดเลือกแล้ว แสดงโอกาสของแต่ละงานในการออกหาของครั้งหน้า
  const topWork = s => { const o = G.workOdds(s); return G.WORK.slice().sort((a, b) => o[b] - o[a])[0]; };
  function focusBlock(s) {
    const o = G.workOdds(s), ks = G.WORK.slice().sort((a, b) => o[b] - o[a]);
    const bar = h('div', { class: 'wbar', role: 'img', 'aria-label': ks.map(k => G.FOCUS[k].n + ' ' + Math.round(o[k] * 100) + '%').join(' · ') },
      ks.map(k => o[k] >= .005 ? h('i', { class: 'w-' + k, style: 'width:' + (o[k] * 100).toFixed(1) + '%' }) : null));
    const rows = h('div', { class: 'wlist' }, ks.filter(k => o[k] >= .005).map(k => h('span', { 'data-tiph': G.FOCUS[k].n, 'data-tip': G.FOCUS[k].d }, h('i', { class: 'w-' + k }), G.FOCUS[k].n + ' ' + (o[k] < .01 ? 'ไม่ถึง 1' : Math.round(o[k] * 100)) + '%')));
    return h('div', null, h('div', { class: 'focus' }, h('label', tip('focus'), icon('u_focus'), 'โอกาสของงานในการออกหาของครั้งหน้า'), bar, rows), famBlock(s), polBlock(s));
  }
  // คนข้างกายก่อนและหลังวัฏจักรมานา (28 ธ.ค. ข้อ 17 18)
  function eraTag(s, c) {
    const P = G.p4, era = P.era(s, c), job = P.jobOf(c);
    const short = era === 'pre' ? (job ? 'อดีต' + job : 'รุ่นก่อนฟ้าดับ') : 'รุ่นหลังฟ้าดับ';
    const sk = (c.sk || []).filter(k => G.SKILLS[k]).map(k => G.SKILLS[k].n).join(' · ');
    return h('small', { class: 'era ' + era, 'data-tiph': P.eraLine(s, c), 'data-tip': (sk ? 'สิ่งที่รู้และสอนคุณได้: ' + sk : 'ยังไม่มีวิชาติดตัว') }, short);
  }
  // นโยบายของตัวละคร (28 ธ.ค. ข้อ 25)
  function polBlock(s) {
    const P = G.p4; if (!P || !P.polShown(s)) return null;
    const rows = Object.keys(P.POL).map(ax => {
      const A = P.POL[ax], keys = P.polOpts(s, ax), cur = P.pol(s, ax);
      if (ax === 'light' && (s.t >= 408 || P.darkSight(s))) return null;
      const sel = h('select', { 'aria-label': A.n, onchange: e => { P.setPol(S, ax, e.target.value); save(); side(); } },
        keys.map(k => { const o = h('option', { value: k }, A.opts[k].n); if (k === cur) o.selected = true; return o; }));
      return h('div', { class: 'polrow' }, h('label', { 'data-tiph': A.n, 'data-tip': A.d }, A.n), sel, h('small', null, A.opts[cur].d));
    }).filter(Boolean);
    return h('div', { class: 'focus pol' }, h('label', null, icon('u_focus'), P.T.pol_head), rows);
  }
  // คู่ครองและลูก (28 ธ.ค. Non สั่ง): ไม่มีปุ่มเลือกแล้ว เรื่องหัวใจกับลูกขึ้นกับการตอบอีเวนต์ แผงนี้บอกแค่สถานะ
  function famBlock(s) {
    if (G.pk(s) === 'sea') return null;
    const P = G.partner(s), M = !P && s.court && s.npc && s.npc[s.court], kids = G.myKids(s), adopt = G.compsAlive(s).filter(c => c.kind === 'kid' && !c.mine).length;
    const taken = (s.comps || []).filter(c => c.taken && !c.alive);
    const who = P ? G.tagName(P.rel, P.name) + (P.tr && G.TRAITS[P.tr] ? ' (' + G.TRAITS[P.tr].n + ')' : '') : M ? 'กำลังคบหากับ' + M.name : s.pc.age < G.mateAge(s) ? 'อายุ ' + G.mateAge(s) + ' ปีขึ้นไปจึงมีเรื่องหัวใจ' : 'ยังไม่มีคู่';
    const kl = (kids.length ? 'ลูก ' + kids.length + ' คน' : '') + (adopt ? (kids.length ? ' · ' : '') + 'ลูกเลี้ยง ' + adopt + ' คน' : '');
    // 28 ธ.ค.: บอกเหตุที่ยังไม่มีลูก ด้านไหนของความเป็นอยู่ยังไม่ถึง 50 หรือเลยวัยมีลูกแล้ว
    const fert = P && (s.pc.sex === 'f' ? s.pc.age <= G.fertileTo(s.pc.kin) : P.age <= G.fertileTo(P.kin || s.pc.kin));
    const low = P ? Object.entries(G.wellbeing(s)).filter(([k, v]) => !(v > 50)).map(([k]) => k) : [];
    const want = !P ? '' : !fert ? 'เลยวัยมีลูกแล้ว' : s.preg ? 'กำลังรอลูกคนใหม่' : low.length ? (s.fam === 'child' ? 'อยากมีลูก' : 'คู่ของคุณยังไม่คิดเรื่องลูก') + ' จนกว่า' + low.join(' ') + 'จะดีขึ้น'
      : s.fam === 'child' ? 'อยากมีลูกด้วยกัน' : '';
    return h('div', { class: 'focus fam' }, h('label', tip('fam'), icon('u_family'), 'ครอบครัว'),
      h('small', null, [who, kl, want, taken.length ? taken.map(c => c.name).join(' และ ') + 'ถูกพาตัวไป' : ''].filter(Boolean).join(' · ')));
  }
  // เวท: จำนวนที่รู้ ร่ายแล้วกี่ครั้งในฤดูนี้ และของที่ใช้สู้กับเวท
  function manaLine(s) {
    const M = G.magic, out = [];
    if (M && s.mag && (s.pc.arc || 0) >= 1) {
      const n = M.list(s).length, used = M.used(s), cap = M.cap(s);
      out.push(h('span', tip('magic', [n ? 'เวทที่รู้: ' + M.list(s).map(id => M.SPELLS[id].n).join(' · ') : 'ยังไม่รู้เวทอะไร', 'ฤดูนี้ร่ายแล้ว ' + used + ' จาก ' + cap + ' ครั้ง', M.jammed(s) ? 'ตอนนี้เครื่องรบกวนมานาในบ้านทำให้เวทเงียบ' : '', M.banned(s) ? 'คุณสาบานว่าจะไม่ร่ายเวทจนครบปี' : ''], { class: 'spl' + (used > cap ? ' over' : '') }),
        icon('u_spell'), 'รู้เวท ' + n + ' · ร่ายแล้ว ' + used + '/' + cap));
    }
    if (s.flags.silver) out.push(h('span', tip('silver', null, { class: 'spl' }), icon('u_silver'), 'มีดเงิน'));
    return out;
  }
  function magicBlock(s) {
    const M = G.magic;
    if (!M || !s.mag || (s.pc.arc || 0) < 1) return null;
    const known = M.list(s), A = s.pc.arc;
    const dailies = known.filter(id => M.SPELLS[id].daily && M.SPELLS[id].arc <= A);
    const sel = h('select', { 'aria-label': 'เวทประจำฤดู', onchange: e => { S.mag.daily = e.target.value || null; save(); side(); } },
      [h('option', { value: '' }, 'ไม่ใช้เวทประจำฤดู')].concat(dailies.map(id => { const o = h('option', { value: id }, M.DAILY[id]); if (s.mag.daily === id) o.selected = true; return o; })));
    const D = s.mag.daily && M.SPELLS[s.mag.daily];
    return h('div', { class: 'focus magic' },
      h('label', tip('magic'), icon('u_spell'), 'เวท · ร่ายได้ ' + M.cap(s) + ' ครั้งต่อฤดู'),
      dailies.length ? [h('div', tip('daily', D ? D.fx : '', { class: 'mrow' }), sel), h('small', null, D ? D.fx : 'เลือกเวทที่จะใช้ทุกรอบดูแลกลุ่มได้')] : null,
      known.length ? h('ul', { class: 'spells' }, known.map(id => { const SP = M.SPELLS[id], rk = M.risk(s, id);
        return h('li', { 'data-tiph': SP.n, 'data-tip': SP.d + '\n' + SP.sc + ' · ต้องมีอาคานารหัส' + ['', 'ขาว', 'เขียว', 'เหลือง', 'ส้ม'][SP.arc] + 'ขึ้นไป\nถ้าร่ายตอนนี้ โอกาสที่ไข้มานาจะขึ้นหนึ่งระยะคือ ' + rk.p + '%', class: SP.arc > A ? 'off' : '' }, h('b', null, SP.n), h('span', null, SP.fx)); }))
        : h('small', null, 'ยังไม่รู้เวทอะไร เรียนได้จากคนสอน ตำรา หรือฝึกเองตอนพักทบทวน'),
      M.jammed(s) ? h('small', { class: 'warn' }, 'เครื่องรบกวนมานาในบ้านทำให้เวทเงียบตอนที่คุณอยู่ที่นี่') : null,
      M.banned(s) ? h('small', { class: 'warn' }, 'คุณสาบานว่าจะไม่ร่ายเวทจนถึงปีที่ ' + Math.floor(s.mag.ban / 12)) : null);
  }
  // ความปรารถนาประจำชีวิต
  function dreamBlock(s) {
    const d = s.dream; if (!d || !G.sys) return null;
    const D = G.DREAMS[d.id] || {};
    const st = d.status === 'open' ? 'ขั้นที่ ' + d.step + ' จาก ' + (D.steps || 3) : d.status === 'done' ? 'สำเร็จแล้ว' : 'ปล่อยไปแล้ว';
    // ขั้นถัดไปที่ต้องรอเงื่อนไข บอกให้รู้ว่ารออะไรอยู่ (30 ธ.ค. Non ถามว่าทำไมความปรารถนาบางอันค้างที่ขั้นสอง)
    let wait = null;
    if (d.status === 'open' && d.step < (D.steps || 3)) { const e = G.EVENTS.find(x => x.id === 'DR_' + d.id + (d.step + 1)); let ok = true; try { ok = !e || !e.need || !!e.need(s); } catch (err) { ok = true; } if (!ok) wait = 'ขั้นต่อไปต้องรอ' + (e.wait || 'ให้สิ่งรอบตัวพร้อมกว่านี้'); }
    return h('div', tip('dream', null, { class: 'dreambox' + (d.status === 'open' ? '' : ' ' + d.status) }), h('small', null, icon('u_dream'), 'ความปรารถนา · ' + st), G.sys.dreamName(s), wait ? h('div', { class: 'dwait' }, wait) : null);
  }
  // คุณภาพชีวิต: ตัวเลขรวมกับหกด้าน
  function qolBlock(s) {
    const q = G.qol(s), cls = q.total < 25 ? 'low' : q.total < 50 ? 'mid' : 'high';
    return h('div', { class: 'qol ' + cls },
      h('div', tip('qol', 'ตอนนี้ ' + q.total + ' · ' + q.label, { class: 'qhead' }), icon('q_total'), h('span', null, 'คุณภาพชีวิต'), h('b', null, q.total), h('span', { class: 'ql' }, q.label)),
      h('div', { class: 'qparts' }, Object.keys(q.parts).map(k => h('div', tip('q_' + k, 'ตอนนี้ ' + q.parts[k] + ' จาก 100', { class: 'qp' + (q.parts[k] < 30 ? ' low' : '') }), icon(QOL_IC[k]), h('span', null, G.QOL_TH[k]), h('i', null, h('u', { style: 'width:' + q.parts[k] + '%' }))))));
  }
  // บ้าน ชุมชน และธรรมเนียม
  function homeBlock(s) {
    const cult = Object.keys(s.cult || {});
    if (!s.home && !s.caravan && !cult.length && !(G.WANDER && G.WANDER.qActive(s).length)) return h('div', { class: 'homeb none' }, h('h4', null, G.WANDER ? G.WANDER.tierName(s) : 'บ้าน'), h('div', { class: 'meta' }, 'ยังไม่ได้ตั้งรกราก ตั้งได้ตอนพักทบทวน หรือเมื่อเจอที่ที่อยู่ได้'));
    const b = s.home ? Object.keys(s.home.b) : [], gap = G.tierGap(s), cv = s.caravan;
    const qs = G.WANDER ? G.WANDER.qActive(s) : [];
    return h('div', { class: 'homeb' },
      h('h4', null, s.home ? G.HOME_TIER[G.homeTier(s)] + (s.leader ? ' · คุณเป็นหัวหน้า' : '') : cv ? (G.WANDER ? G.WANDER.tierName(s) : G.CARAVAN_TIER[G.caravanTier(s)]) + ' · ปีที่ ' + (cv.y + 1) + ' บนเส้นทาง' : (G.WANDER ? G.WANDER.tierName(s) + ' · ' : '') + 'ไม่มีบ้าน · ธรรมเนียมยังติดตัวกลุ่ม'),
      cv ? h('div', { class: 'tiergap' }, 'เกวียน ' + cv.carts + ' เล่ม · มุ่งหน้า' + G.PLACES[s.place].n + ' · ตั้งรกรากใหม่ได้ตอนพักทบทวน') : null,
      s.home ? h('div', { class: 'tiergap', title: G.tierFx(s, G.homeTier(s)) }, gap ? ['ขั้นถัดไป ', h('b', null, gap.next), ' ต้องมี ' + gap.miss.join(' · ')] : 'ชุมชนอยู่ขั้นสูงสุดแล้ว') : null,
      s.home ? h('input', { class: 'hname', value: s.home.name, maxlength: 40, 'aria-label': 'ชื่อบ้าน', onchange: e => { const v = e.target.value.trim(); if (v) { S.home.name = v.slice(0, 40); save(); } } }) : null,
      b.length ? h('div', { class: 'blist' }, b.map(id => h('span', { class: 'tag', title: G.bfx(s, id) }, G.BUILDINGS[id].n))) : s.home ? h('div', { class: 'meta' }, 'ยังไม่มีสิ่งปลูกสร้าง') : null,
      qs.length ? h('ul', { class: 'clist qlist' }, qs.map(q => h('li', null, h('small', null, 'งานที่รับปาก'), h('b', null, G.WANDER.qLabel(q))))) : null,
      cult.length ? h('ul', { class: 'clist' }, cult.map(a => h('li', { title: G.CULTURE[a].o[s.cult[a]].fx }, h('small', null, G.CULTURE[a].n), h('b', null, G.CULTURE[a].o[s.cult[a]].n)))) : null);
  }

  // ทักษะและบทเรียน: สิ่งที่ตัวละครพัฒนาขึ้นระหว่างทาง
  function skills(s) {
    const g = s.grown || [];
    return h('div', { class: 'skills' },
      h('div', { class: 'skhead' }, h('span', null, 'ทักษะ'), h('span', tip('lessons', null, { class: 'lessons' }), icon('u_lesson'), 'บทเรียน ' + (s.lessons || 0))),
      h('ul', null, (s.pc.sk || []).map(x => h('li', { title: G.SKILLS[x].fx }, h('b', null, G.SKILLS[x].n), h('span', null, G.SKILLS[x].fx))),
        (s.pc.sk || []).length ? null : h('li', null, h('span', null, 'ยังไม่มีทักษะ'))),
      (s.pc.ad || []).length ? h('div', { class: 'skhead', style: 'margin-top:.4rem' }, h('span', null, 'การปรับตัว'), h('span', { style: 'color:var(--dim);letter-spacing:0;font-weight:400' }, String(s.pc.ad.length))) : null,
      (s.pc.ad || []).length ? h('ul', null, s.pc.ad.map(x => { const A = G.ADAPT[x]; return h('li', { class: A.kind === 'way' ? 'way' : 'ad', title: G.ADAPT_KIND[A.kind] }, h('b', null, A.n), h('span', null, G.afx(s, x))); })) : null,
      g.length ? h('div', { class: 'grown' }, 'พัฒนาขึ้นแล้ว ' + g.length + ' ครั้ง: ' + g.map(x => x.kind === 'stat' ? G.STAT_TH[x.id] + ' +1' : x.kind === 'build' ? (G.BUILDINGS[x.id] ? G.BUILDINGS[x.id].n : x.id) : x.kind === 'adapt' ? (G.ADAPT[x.id] ? G.ADAPT[x.id].n : x.id) : G.SKILLS[x.id] ? G.SKILLS[x.id].n : x.id).join(' · ')) : null);
  }

  // สภาพที่มีผลต่อการทอย บอกไว้ใต้แถบเลือดและสติ
  function cond(s) {
    const L = [], w = G.wound(s);
    if (w === 1) L.push(['bad', 'บาดเจ็บ', 'การทอยกำลัง คล่องแคล่ว และทนทานจะเสียเปรียบ และคุณจะออกหาของได้น้อยลง']);
    if (w === 2) L.push(['bad', 'บาดเจ็บหนัก', 'ทุกการทอยจะเสียเปรียบ ถ้าต้องหิวหรือหนาวในตอนนี้ เลือดที่เหลืออยู่อาจหมดได้']);
    if (s.pc.fw > 0) L.push(['bad', 'แผลสด อีก ' + s.pc.fw + ' เดือน', 'ร่างกายยังไม่ฟื้นเลือดเอง ยาช่วยได้']);
    if (G.shaken(s)) L.push(['bad', 'ใจสั่น', 'การทอยประสาทสัมผัส จูงใจ และความรู้จะเสียเปรียบ ถ้าสติหมด ใจของคุณจะแตก']);
    if (s.breaks) L.push(['mind', 'ใจแตก ' + s.breaks + ' ใน 4', s.breaks >= 3 ? 'ครั้งหน้าคุณจะไม่กลับมา' : 'ครบ 4 ครั้งคือสูญเสียตัวตน']);
    for (const id of s.der || []) L.push(['mind', G.DERANG[id].n, G.DERANG[id].fx]);
    const LK = { food: ['ขาดเสบียง', 'ความหิวทำให้คุณเสียเลือด'], fuel: ['ขาดเชื้อเพลิง', 'ความหนาวทำให้คุณเสียเลือด'], candle: ['ขาดเทียน', 'ความมืดกัดกินสติ'] };
    for (const k of G.lackNow(s)) L.push(['lack', LK[k][0], LK[k][1]]);
    if (s.preg) L.push(s.pc.sex === 'f' ? ['mind', 'ตั้งครรภ์', s.t - s.preg.t >= 3 ? 'การทอยกำลังกับคล่องแคล่วจะเสียเปรียบจนกว่าจะคลอด' : 'ยังไม่มีผลต่อการทอย'] : ['mind', G.mateName(s) + 'ตั้งครรภ์', 'อีกไม่นานจะมีปากที่ต้องเลี้ยงเพิ่ม']);
    if (s.scars) L.push(['scar', 'แผลเป็น ' + s.scars, 'คุณรอดจากขอบเหวมาแล้ว ' + s.scars + ' ครั้ง เลือดสูงสุดจึงลดลง ' + s.scars + ' แต้ม']);
    if (!L.length) return null;
    return h('ul', { class: 'conds' }, L.map(([c, n, d]) => h('li', { class: c, 'data-tiph': n, 'data-tip': d, tabindex: '0' }, h('b', null, n)))); // ข้อ 41: บอกแค่ชื่อสภาพ รายละเอียดอยู่ในกล่องคำอธิบาย
  }

  /* ---------------------------------------------------------------- อีเวนต์และผล */
  // ฉากต่อสู้ (28 ธ.ค.): เลือกศัตรู เลือกท่า แล้วกดหยุดเข็มบนหน้าปัดให้ตรงกลาง ยิ่งตรงยิ่งแม่น
  let fAim = null, fPick = false, fPsi = false, dialRaf = 0;
  function fightPanel() {
    const C = G.COMBAT, f = S.fight, P = f.pc;
    const re = () => { try { save(); } catch (e) {} render(); };
    if (f.tgt == null || !f.foes[f.tgt] || !f.foes[f.tgt].up) f.tgt = Math.max(0, f.foes.findIndex(x => x.up));
    const bar = (hp, max, cls) => h('span', { class: 'fbar ' + (cls || '') }, h('i', { style: 'width:' + Math.max(0, Math.round(100 * hp / max)) + '%' }));
    const wd = w => Object.keys(w.wd || {}).map(k => h('em', { class: 'fwd' }, C.PARTS[k] + 'บาดเจ็บ'));
    const foes = h('div', { class: 'fside foes' }, h('small', null, 'ศัตรู'), ...f.foes.map((x, i) => h('button', { class: 'fcard' + (i === f.tgt ? ' sel' : '') + (x.up ? '' : ' out'), disabled: x.up && !f.done ? null : 'disabled', onclick: () => { f.tgt = i; fAim = null; re(); } },
      h('b', null, x.n), x.up ? bar(x.hp, x.max, 'foe') : h('span', { class: 'fout' }, x.fled ? 'หนีไปแล้ว' : 'ล้มลง'), ...wd(x))));
    const mine = h('div', { class: 'fside mine' }, h('small', null, 'ฝ่ายคุณ'),
      h('div', { class: 'fcard me' }, h('b', null, S.pc.name + ' (แรง)'), bar(P.hp, C.poolMax(S), 'me'), ...wd(P), P.pre ? h('em', { class: 'fst' }, 'เล็งไว้แล้ว') : null, P.stun ? h('em', { class: 'fwd' }, 'มึน') : null),
      ...f.allies.map(A => h('div', { class: 'fcard' + (A.up ? '' : ' out') }, h('b', null, A.n), A.up ? bar(A.hp, A.max, 'ally') : h('span', { class: 'fout' }, 'ล้มลง'))));
    const log = h('div', { class: 'flog' }, ...f.log.slice(-5).map((t, i, L) => h('p', { class: i === L.length - 1 ? 'last' : '' }, t)));
    const box = h('div', { class: 'fight' }, h('div', { class: 'fsides' }, mine, foes), log);
    if (f.done) { box.appendChild(h('p', { class: 'fend ' + f.done }, ({ win: 'คุณชนะการต่อสู้ครั้งนี้', fled: 'คุณหนีรอดออกมาได้', down: 'คุณล้มลง การต่อสู้จบลงแล้ว', stalemate: 'ทั้งสองฝ่ายถอยออกจากกัน' })[f.done])); return box; }
    const foe = f.foes[f.tgt];
    const act = (a, aim, tim) => { C.act(S, a, f.tgt, aim, tim); fAim = null; re(); };
    if (fAim) {
      // หน้าปัด: เข็มวิ่งไปมา กดหยุดให้ใกล้กลาง
      const needle = h('i', { class: 'dneedle' }), dial = h('div', { class: 'dial' }, h('span', { class: 'dz z1' }), h('span', { class: 'dz z2' }), h('span', { class: 'dz z3' }), needle);
      let t0 = performance.now(), pos = 0, stopped = false;
      const stop = () => { if (stopped) return; stopped = true; cancelAnimationFrame(dialRaf); window.removeEventListener('keydown', key); const d = Math.abs(pos - .5); act('attack', null, d < .1 ? 1 : d < .32 ? 0 : -1); };
      const key = e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); stop(); } };
      const tick = now => { if (stopped) return; const ph = ((now - t0) / 1100) % 2; pos = ph < 1 ? ph : 2 - ph; needle.style.left = (pos * 100) + '%'; if (now - t0 > 6000) return stop(); dialRaf = requestAnimationFrame(tick); };
      cancelAnimationFrame(dialRaf); dialRaf = requestAnimationFrame(tick); window.addEventListener('keydown', key);
      dial.addEventListener('click', stop);
      box.appendChild(h('div', { class: 'fdial' }, h('small', null, 'กดหยุดเข็มให้ใกล้กลางที่สุด (คลิกหรือกด Space) · ตรงกลางได้ทอยเพิ่มหนึ่งลูกแล้วเลือกเอง · ห่างจากกลางมากให้ศัตรูเลือกเต๋าให้คุณ'), dial, h('button', { class: 'fbtn hit', onclick: stop }, 'ลงมือ!'), h('button', { class: 'fbtn', onclick: () => { cancelAnimationFrame(dialRaf); window.removeEventListener('keydown', key); fAim = null; re(); } }, 'ยกเลิก')));
      return box;
    }
    const TIP = { head: 'หัวที่บาดเจ็บทำให้มึนไปหนึ่งตา', arm: 'แขนที่บาดเจ็บทำให้ศัตรูโจมตีแม่นน้อยลง', leg: 'ขาที่บาดเจ็บทำให้ศัตรูหลบและหนียากขึ้น', torso: 'ลำตัวที่บาดเจ็บทำให้เลือดไหล' };
    if (fPick && C.canAim(P)) {
      // เลือกจุดที่จะเล็ง (Focus Precise)
      box.appendChild(h('div', { class: 'faims' }, h('small', null, 'เล็งจุดไหนของ' + foe.n + ' · ความแม่น (CV) +' + C.sight(S) + ' จากสายตา และโดนตรงจุดที่เลือก'),
        ...C.AIMS.map(k => h('button', { class: 'fbtn', title: TIP[k], onclick: () => { C.act(S, 'focus', f.tgt, k); fPick = false; re(); } }, 'เล็ง' + C.AIMN[k])),
        h('button', { class: 'fbtn', onclick: () => { fPick = false; re(); } }, 'ยกเลิก')));
      return box;
    }
    fPick = false;
    const PS = G.psi ? G.psi.combatList(S).filter(id => !(G.psi.LIST[id].once && f.used['psi_' + id])) : [];
    if (fPsi && PS.length) {
      box.appendChild(h('div', { class: 'faims' }, h('small', null, 'ใช้พลังจิตกับ' + foe.n),
        ...PS.map(id => { const X = G.psi.LIST[id]; return h('button', { class: 'fbtn mag', title: X.fx, onclick: () => { fPsi = false; C.act(S, 'psi', f.tgt, id); re(); } }, X.n + (X.cost === 'san' ? ' (แลกด้วยสติ)' : '')); }),
        h('button', { class: 'fbtn', onclick: () => { fPsi = false; re(); } }, 'ยกเลิก')));
      return box;
    }
    fPsi = false;
    const aims = h('div', { class: 'faims' }, h('small', null, P.aim ? 'เล็ง' + C.AIMN[P.aim] + 'ของ' + foe.n + 'ไว้แล้ว' : 'ศัตรูที่เลือก: ' + foe.n),
      h('button', { class: 'fbtn hit', onclick: () => { fAim = 'go'; re(); } }, P.aim ? 'โจมตี' + C.AIMN[P.aim] + 'ที่เล็งไว้' : 'โจมตี'),
      C.canAim(P) ? h('button', { class: 'fbtn', onclick: () => { fPick = true; re(); } }, 'เล็ง · ใช้จังหวะเตรียมตัวของตานี้ เลือกจุดที่จะโจมตี' + (P.pre ? ' (ได้จังหวะฟรีจากการป้องกันเมื่อครู่)' : '')) : null);
    const acts = h('div', { class: 'facts' },
      h('button', { class: 'fbtn', disabled: S.res.med > 0 && P.sw > 0 ? null : 'disabled', onclick: () => { C.act(S, 'med'); re(); } }, 'ใช้ยา · ฟื้นแรง ห้ามเลือด ใช้จังหวะเตรียมตัวของตานี้ แล้วยังโจมตีต่อได้ (ยาเหลือ ' + S.res.med + ')'),
      PS.length ? h('button', { class: 'fbtn mag', onclick: () => { fPsi = true; re(); } }, 'ใช้พลังจิต') : null,
      C.canSpell(S) && !f.used.spell ? h('button', { class: 'fbtn mag', onclick: () => act('spell') }, 'ร่าย' + C.spellName(S) + ' ใส่' + foe.n + ' · ไม่ต้องทอยโดน ใช้ได้ครั้งเดียว') : null,
      h('button', { class: 'fbtn', onclick: () => act('flee') }, 'หนี'));
    box.appendChild(aims); box.appendChild(acts);
    return box;
  }
  // ร้านคาราวาน (27 ธ.ค.): ซื้อได้หลายชิ้นก่อนเลือกทางออกจากร้าน จ่ายด้วยของแลก ยา แล้วเสบียง
  let shopMsg = '';
  function shopPanel() {
    const W = G.WANDER, sv = W.shopView(S), NM = { food: 'เสบียง', med: 'ยา', salv: 'ของแลก' }, UN = { food: 'ส่วน', med: 'ขวด', salv: 'ชิ้น' };
    const re = () => { try { save(); } catch (e) {} render(); };
    const pile = h('div', { class: 'spile' }, h('small', null, 'กองของที่จะเอาออกไปแลก'),
      ...W.PAYK.map(k => h('span', { class: 'spk' }, icon(RES_IC[k]), ' ' + NM[k] + ' (' + UN[k] + 'ละ ' + sv.cur[k] + ')',
        h('button', { class: 'sadj', disabled: sv.put[k] > 0 ? null : 'disabled', onclick: () => { W.putAdd(S, k, -1); re(); } }, '−'),
        h('b', null, sv.put[k] + '/' + sv.res[k]),
        h('button', { class: 'sadj', disabled: sv.put[k] < sv.res[k] ? null : 'disabled', onclick: () => { W.putAdd(S, k, 1); re(); } }, '+'))),
      sv.cr ? h('span', { class: 'sval scr' }, 'พ่อค้าจดไว้ให้แล้ว ' + sv.cr) : null,
      h('span', { class: 'sval' }, 'มูลค่ารวม ' + sv.val, sv.pv ? h('button', { class: 'sadj sclr', onclick: () => { W.putClear(S); re(); } }, 'เอาคืนทั้งหมด') : null),
      h('small', { class: 'snote' }, 'พ่อค้าไม่ทอนเป็นของ แต่จะจดส่วนที่ให้เกินราคาไว้ใช้แลกชิ้นต่อไป จนกว่าคุณจะออกจากร้าน'));
    const rows = sv.goods.map(g => h('li', { class: g.sold ? 'sold' : g.can ? '' : 'poor' },
      h('b', null, g.n), h('span', null, g.d), h('em', null, g.sold ? 'ซื้อแล้ว' : 'ราคา ' + g.p),
      g.sold ? null : h('button', { class: 'sbuy', disabled: g.can ? null : 'disabled', onclick: () => {
        const over = sv.val - g.p, r = W.buy(S, g.id);
        shopMsg = r ? 'ได้' + g.n + 'มาแล้ว' + (over > 0 ? ' · ให้เกินราคาไป ' + over + ' พ่อค้าจดไว้ให้ใช้แลกชิ้นต่อไป' : '') + (r.notes && r.notes.length ? ' · ' + r.notes.join(' · ') : '') : 'ของในกองยังไม่พอ';
        re(); } }, g.can ? 'แลก' : 'ไม่พอ')));
    const box = h('div', { class: 'shop' }, h('h4', null, 'ของบนเกวียนของ' + sv.name), pile, h('ul', null, rows), shopMsg ? h('p', { class: 'smsg' }, shopMsg) : null);
    shopMsg = '';
    return box;
  }
  function render() {
    G.curS = S; // ข้อ 38 แสงและเสียงตามช่วงเวลาอ่านสถานะจากตรงนี้
    side();
    $('when').textContent = when(S); actLine(S);
    if (S.phase === 'result') return result();
    const v = G.view(S), st = $('story');
    setArt(v.art);
    snd(v.art, moodFor(v));
    st.textContent = '';
    const kids = [];
    const hb = hint(); if (hb) kids.push(hb);
    if (S.heirIntro) { kids.push(h('div', { class: 'banner' }, S.heirIntro)); delete S.heirIntro; }
    if (v.news) kids.push(h('div', { class: 'news' }, h('small', null, 'ข่าวที่มาถึงระหว่างนั้น'), ...v.news.map(n => h('p', null, n))));
    if (v.from) kids.push(h('div', { class: 'chainfrom' }, 'เรื่องต่อจาก: ' + v.from));
    kids.push(h('h3', null, v.title), h('div', { class: 'txt' }, paras(v.text)));
    if (v.id === 'WSHOP' && G.WANDER && G.WANDER.shopView(S)) kids.push(shopPanel());
    if (v.id === 'WFIGHT' && S.fight && G.COMBAT) kids.push(fightPanel());
    const list = h('div', { class: 'choices' + (v.id === 'Y' && v.choices.length >= 5 ? ' grid2' : '') }); // พักทบทวนที่มีหลายทาง วางสองคอลัมน์บนจอกว้าง
    let n = 0, vch = v.choices, treeN = -1;
    if (v.id === 'Y' && S.home) { const hid = new Set(Object.values(treeIdx(S).map)); vch = vch.filter(c => !hid.has(c.i)); treeN = hid.size; }
    for (const c of vch) {
      n++;
      const tags = [];
      if (c.stat) {
        const o = G.odds(c.mod, c.adv, c.dis), pass = o.ok + o.mix;
        const odds = 'โอกาสของทางนี้: สำเร็จ ' + o.ok + '% · สำเร็จแต่มีราคา ' + o.mix + '% · ล้มเหลว ' + o.bad + '%';
        const rt = { 'data-tiph': 'ทอย' + G.STAT_TH[c.stat] + ' ' + sign(c.mod) + (c.adv ? ' · ได้เปรียบ' : c.dis ? ' · เสียเปรียบ' : ''),
          'data-tip': ['สำเร็จ ' + o.ok + '% · สำเร็จแต่มีราคา ' + o.mix + '% · ล้มเหลว ' + o.bad + '%', c.adv ? G.TIPS.adv[1] : c.dis ? G.TIPS.dis[1] : '',
            G.TIPS[c.stat][1], 'ทอยลูกเต๋าสองลูกแล้วบวกค่านี้ ถ้าได้ 10 ขึ้นไปคือสำเร็จ ได้ 7 ถึง 9 คือสำเร็จแต่มีราคา และได้ 6 ลงมาคือล้มเหลว'].filter(Boolean).join('\n'), class: 'tag roll' };
        tags.push(h('span', rt,
          icon('u_dice'), icon(STAT_IC[c.stat]), 'ทอย ' + G.STAT_TH[c.stat] + ' ' + sign(c.mod),
          h('span', { class: 'odds', role: 'img', 'aria-label': odds }, h('i', { class: 'o1', style: 'width:' + o.ok + '%' }), h('i', { class: 'o2', style: 'width:' + o.mix + '%' }), h('i', { class: 'o3', style: 'width:' + o.bad + '%' })),
          h('span', { class: 'pass ' + (pass >= 75 ? 'hi' : pass >= 50 ? 'mid' : 'lo') }, 'ผ่าน ' + pass + '%')));
      }
      if (c.spell && G.magic && !c.locked) {
        const SP = G.magic.SPELLS[c.spell], rk = c.risk || G.magic.risk(S, c.spell), used = G.magic.used(S), cap = G.magic.cap(S);
        tags.push(h('span', { class: 'tag spell' + (rk.over ? ' over' : ''), 'data-tiph': 'ใช้เวท' + SP.n, 'data-tip': [SP.d, c.stat ? 'เวทนี้ทำให้ทางนี้ได้เปรียบ' : '', 'นับเป็นการร่ายหนึ่งครั้ง ฤดูนี้ร่ายแล้ว ' + used + ' จาก ' + cap, rk.over ? 'ครั้งนี้เกินกำลัง คุณจะเสียสติ 1 และเสี่ยงไข้มานาหนักขึ้น' : '', 'โอกาสที่ไข้มานาจะขึ้นหนึ่งระยะ ' + rk.p + '%'].filter(Boolean).join('\n') },
          icon('u_spell'), 'ใช้เวท' + SP.n + ' · เสี่ยงไข้มานา ' + rk.p + '%' + (rk.over ? ' · เกินกำลัง' : '')));
      }
      if (c.adv && !c.viaSpell) tags.push(h('span', tip('adv', null, { class: 'tag adv' }), icon('u_adv'), c.advBy));
      if (c.dis) tags.push(h('span', tip('dis', null, { class: 'tag lock' }), icon('u_dis'), 'เสียเปรียบเพราะ' + c.disWhy.join(' และ')));
      if (c.cancel) tags.push(h('span', tip('cancel', null, { class: 'tag' }), 'ได้เปรียบกับเสียเปรียบหักล้างกัน (' + c.disWhy.join(' · ') + ')'));
      for (const k in c.cost) tags.push(h('span', tip(k, ['ทางนี้ใช้' + G.RES_TH[k] + ' ' + Math.abs(c.cost[k]) + ' ทันทีที่เลือก', 'ตอนนี้มี ' + S.res[k]], { class: 'tag cost' }), icon(RES_IC[k]), G.RES_TH[k] + ' ' + c.cost[k]));
      if (c.locked) tags.push(h('span', tip('lock', null, { class: 'tag lock' }), icon('i14_locked'), c.why));
      list.append(h('button', { class: 'choice' + (c.m ? ' magic' : '') + (c.locked ? ' locked' : ''), 'aria-disabled': c.locked ? 'true' : null, 'data-i': c.i, 'data-m': c.m ? '1' : null,
        onclick: () => { if (!c.locked) pick(c.i, c.m); } }, h('span', { class: 'num' }, n), h('span', null, c.t, tags.length ? h('span', { class: 'tags' }, tags) : null)));
    }
    if (treeN >= 0) list.append(h('button', { class: 'choice treech', onclick: () => techTree() }, h('span', { class: 'num' }, ++n), h('span', null, 'พัฒนาสิ่งปลูกสร้าง · เปิดผังเพื่อดูว่าแต่ละหลังต่อยอดจากอะไร' + (treeN ? ' และเลือกสร้างได้ ' + treeN + ' หลังตอนนี้' : ' ตอนนี้ยังไม่มีหลังไหนที่สร้างได้'))));
    kids.push(list);
    const wrap = h('div', { class: 'fade' }, kids);
    st.append(wrap);
    fillRecent(st, wrap);
    save();
  }
  /* ที่ว่างใต้ทางเลือก (23 ธ.ค. ตามที่ Non สั่งไม่ให้มีที่ว่างมาก): ใส่เรื่องที่ผ่านมาล่าสุดทีละปีจนเต็มกรอบพอดี ไม่ทำให้กรอบต้องเลื่อน
     เดิมเรื่องเหล่านี้อ่านได้แค่ในหน้าต่างบันทึกชีวิต */
  function fitStory(st) {
    st.classList.remove('ovf');
    if (st.scrollHeight <= st.clientHeight + 1) return;
    // ผู้เล่นเลือกขนาดตัวอักษรเล็กหรือใหญ่เอง: คงขนาดนั้นไว้ แล้วเลื่อนอ่านในกรอบแทน (Non อนุญาตให้เลื่อนอ่าน 23 ธ.ค.)
    if ((META.fs || 'm') !== 'm') { st.classList.add('ovf'); return; }
    const cur = parseFloat(st.style.fontSize) || 0; st.style.fontSize = '';
    const base = parseFloat(getComputedStyle(st).fontSize) || 16;
    if (cur) st.style.fontSize = cur + 'px';
    for (let f = cur ? cur / base - .03 : .97; f >= .84 && st.scrollHeight > st.clientHeight + 1; f -= .03) st.style.fontSize = (base * f).toFixed(2) + 'px';
    if (st.scrollHeight > st.clientHeight + 1) st.classList.add('ovf');
  }
  function fillRecent(st, wrap, skip) {
    st.style.fontSize = '';
    if (!WIDE.matches || !S) return;
    requestAnimationFrame(() => {
      if (!wrap.isConnected) return;
      /* เรื่องยาวที่ยังล้นกรอบแม้ใช้กติกาจอเตี้ยแล้ว (ทดสอบ 23 ธ.ค. ล้นได้ถึงราว 70 จุดที่ 1536×703): ย่อตัวอักษรของกรอบเรื่องทีละน้อยจนพอดี
         ไม่ต่ำกว่า 84% ของขนาดเดิม ทางเลือกทุกทางจึงอยู่ในจอโดยไม่ต้องเลื่อน */
      fitStory(st);
      // ฟอนต์จากเว็บโหลดเสร็จทีหลังได้ ตัวอักษรจึงกว้างขึ้นหลังย่อไปแล้ว ย่อซ้ำอีกครั้งเมื่อฟอนต์พร้อม
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (wrap.isConnected) fitStory(st); });
      if ((S.log || []).length <= (skip || 0)) return;
      const box = h('div', { class: 'recent' }, h('h4', null, 'เรื่องที่ผ่านมา')), ul = h('ul');
      box.append(ul); wrap.append(box);
      if (st.scrollHeight > st.clientHeight) { box.remove(); return; }
      const L = S.log.slice().reverse().slice(skip || 0, (skip || 0) + 40);
      for (const x of L) {
        const li = h('li', null, h('small', null, 'ปีที่ ' + Math.floor(x.t / 12) + ' · '), h('b', null, x.title), ' → ' + x.choice + (x.text ? ' · ' + String(x.text).split('\n')[0] : ''));
        ul.append(li);
        if (st.scrollHeight > st.clientHeight) { li.remove(); break; }
      }
      if (!ul.children.length) box.remove();
    });
  }
  // ย่อหน้าของเรื่องเป็น <p> ทีละย่อหน้า ช่องว่างระหว่างย่อหน้าจึงปรับตามขนาดจอได้ (23 ธ.ค.)
  const paras = t => String(t == null ? '' : t).split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => h('p', null, x));
  function setArt(a) { a = G.artFor(S, a); const img = $('art'); const src = 'assets/scenes/' + a + '.png'; if (img.getAttribute('src') !== src) img.src = src; }

  function pick(i, m) {
    const r = G.choose(S, i, m); if (!r) return;
    resultSounds(r);
    save(); render();
  }

  // ค่าปัจจุบันของสิ่งที่ชิปผลลัพธ์ชี้ถึง
  function nowOf(k) {
    const s = S;
    if (k === 'hp') return s.pc.hp + '/' + s.pc.hpMax; if (k === 'san') return s.pc.san + '/' + s.pc.sanMax;
    if (k[0] === 'c' && s.col && ['cgrain', 'cheat', 'csafe', 'chealth', 'corder'].includes(k)) { const c = s.col, C = G.colony; return k === 'cgrain' ? c.grain + ' (พอ ' + C.seasons(s).toFixed(1) + ' รอบ)' : k === 'cheat' ? String(c.heat) : String(c[k.slice(1)]) + '/100'; }
    if (k === 'size') return s.group.size + ' คน'; if (k === 'trust') return sign(s.group.trust); if (k === 'arc') return G.ARC[s.pc.arc];
    return s.res[k] != null ? String(s.res[k]) : '';
  }
  function result() {
    tipHide();
    const r = S.lastResult, st = $('story');
    st.textContent = '';
    const kids = [h('h3', null, r.title), h('div', { style: 'color:var(--dim);font-size:.92rem;margin:.2rem 0 .5rem' }, 'คุณเลือก: ' + r.choice)];
    if (r.roll) {
      const d = r.roll, dice = d.dice.map((x, i) => h('span', { class: 'die' + (i >= 2 ? ' drop' : '') }, x));
      kids.push(h('div', tip('roll', null, { class: 'roll' }), dice, d.adv ? h('span', tip('adv', null, { class: 'tag adv' }), icon('u_adv'), 'ได้เปรียบ เก็บสองลูกสูง') : d.dis ? h('span', tip('dis', null, { class: 'tag lock' }), icon('u_dis'), 'เสียเปรียบเพราะ' + d.disWhy.join(' และ') + ' เก็บสองลูกต่ำ') : null,
        h('span', { class: 'rsum' }, (d.mod >= 0 ? '+ ' : '− ') + Math.abs(d.mod) + ' ', icon(STAT_IC[d.stat]), G.STAT_TH[d.stat] + ' = ' + d.total),
        h('span', tip(r.tier, d.crit === 'hi' ? 'สองลูกที่เก็บไว้เป็น 6 ทั้งคู่' : d.crit === 'lo' ? 'สองลูกที่เก็บไว้เป็น 1 ทั้งคู่ คุณจึงเสียสติเพิ่มหนึ่งแต้ม' : '', { class: 'tier ' + r.tier }), d.crit === 'hi' ? 'สำเร็จงดงาม' : d.crit === 'lo' ? 'พลาดซ้ำซ้อน' : TIER_TH[r.tier])));
    }
    if (r.spell && G.magic && G.magic.SPELLS[r.spell]) kids.push(h('div', { class: 'spellres' }, icon('u_spell'), 'คุณใช้เวท' + G.magic.SPELLS[r.spell].n));
    kids.push(h('div', { class: 'txt' }, paras(r.text)));
    // ชิปแยกสองแถว: ผลของทางเลือกนี้ กับสิ่งที่เกิดตลอดปี (ออกหาของ กิน เผาฟืน คนย้ายเข้า)
    const row = (L, label) => { const sum = {}; for (const c of L || []) sum[c.k] = (sum[c.k] || 0) + c.d;
      const cs = Object.keys(sum).filter(k => sum[k]).map(k => h('span', tip(k, 'ตอนนี้: ' + nowOf(k), { class: 'chip ' + (sum[k] > 0 ? 'up' : 'down') }), icon(RES_IC[k]), CHIP_TH[k] + ' ' + (sum[k] > 0 ? '+' : '') + sum[k]));
      return cs.length ? h('div', { class: 'chips' }, h('span', { class: 'chiplab' }, label), cs) : null; };
    const evRow = row(r.chips, 'จากทางเลือกนี้'); if (evRow) kids.push(evRow);
    const yr = row(r.yearChips, r.forage ? 'ตลอดปี' : 'ระหว่างนั้น'); if (yr) kids.push(yr);
    if (r.forage) {
      // แยกให้เห็นว่าของที่ได้มาจากการออกหาของเท่าไร และกินกับใช้ไปเท่าไร (23 ธ.ค. หลัง Non แจ้งว่าเปลี่ยนงานแล้วเหมือนเสียของที่ไม่ได้อยู่ในงานหลัก)
      const RK = ['food', 'fuel', 'candle', 'med', 'salv'], F = r.forage;
      const got = RK.filter(k => F.got && F.got[k]).map(k => G.RES_TH[k] + ' ' + sign(F.got[k])).join(' ');
      const used = RK.filter(k => F.used && F.used[k]).map(k => G.RES_TH[k] + ' ' + F.used[k]).join(' ');
      const tasks = G.WORK.filter(k => F.tasks && F.tasks[k]).map(k => G.FOCUS[k].n + ' ' + F.tasks[k] + ' ครั้ง').join(' · ');
      kids.push(h('div', { class: 'forage' }, 'ออกหาของปีนี้' + (tasks ? ' (' + tasks + ')' : '') + ' · ได้ดี ' + F.g + ' · พอได้ ' + F.o + ' · มือเปล่า ' + F.p + (F.conv ? ' · หลอมเสบียงเป็นเทียน ' + F.conv + ' ส่วน' : '')));
      kids.push(h('div', { class: 'forage' }, 'หามาได้ ' + (got || 'ไม่ได้อะไรเลย') + ' · กินและใช้ในรอบดูแลกลุ่ม ' + (used || 'ไม่ได้ใช้อะไร')));
    }
    if (r.notes && r.notes.length) kids.push(h('ul', { class: 'notes' }, r.notes.map(n => h('li', null, n))));
    const nb = namingBox(r); if (nb) kids.push(nb);
    for (const a of r.adapt || []) kids.push(h('div', { class: 'adaptbox' }, h('small', null, a.kind === 'way' ? 'วิถีใหม่ที่คุณยึดไว้' : 'การปรับตัวใหม่'), h('b', null, a.n), h('p', null, a.story), h('div', { class: 'fx' }, a.fx)));
    const nextBtn = h('button', { class: 'btn main', id: 'bNext', onclick: next }, S.pendingEnd ? 'ดูจุดจบ' : 'ต่อไป');
    if (S.tarot && G.tarot) { nextBtn.disabled = true; kids.push(tarotBox(nextBtn)); }
    kids.push(nextBtn);
    const rw = h('div', { class: 'fade' }, kids); st.append(rw); fillRecent(st, rw, 1);
    setTimeout(() => { const b = $('bNext'); if (b) b.focus({ preventScroll: true }); }, 30);
  }

  // ไพ่ทาโรต์ของการปรับตัว (28 ธ.ค. ข้อ 7): สับไพ่ แล้วเปิดสามใบให้เลือกหนึ่ง
  function tarotBox(nextBtn) {
    const L = G.tarot.view(S); if (!L) return null;
    const top = G.tarot.SUITS[G.tarot.top(S)];
    const box = h('div', { class: 'tarot dealing' });
    const head = h('div', { class: 'tarothead' }, h('b', null, 'ชีวิตสอนบางอย่างให้คุณ'), h('small', null, top.why + ' · เลือกไพ่หนึ่งใบจากสามใบที่เปิดออกมา'));
    const row = h('div', { class: 'tarotrow' });
    const cards = L.map((c, i) => {
      const el = h('button', { class: 'tcard s-' + c.suit, style: '--i:' + i, 'aria-label': c.n + ' · ' + c.fx, onclick: () => choose(i) },
        h('span', { class: 'tback' }, h('i', null, '✦')),
        h('span', { class: 'tface' }, h('small', { class: 'tsuit' }, 'ชุด' + c.suitN), h('b', null, c.n), h('span', { class: 'tkind' }, c.kind === 'way' ? 'วิถีที่ยึดไว้' : 'การปรับตัว'), h('p', null, c.fx)));
      row.append(el); return el;
    });
    let done = false;
    function choose(i) {
      if (done || !box.classList.contains('open')) return; done = true;
      cards.forEach((el, j) => el.classList.add(j === i ? 'picked' : 'gone'));
      const a = G.pickTarot(S, i); save(); sfx('page');
      if (a) box.append(h('div', { class: 'adaptbox' }, h('small', null, a.kind === 'way' ? 'วิถีใหม่ที่คุณยึดไว้' : 'การปรับตัวใหม่'), h('b', null, a.n), h('p', null, a.story), h('small', { class: 'afx' }, a.fx)));
      nextBtn.disabled = false; setTimeout(() => nextBtn.focus({ preventScroll: true }), 30);
    }
    box.append(head, row);
    setTimeout(() => { box.classList.remove('dealing'); box.classList.add('open'); }, 1300);
    return box;
  }

  function next() {
    if (S.tarot && $('bNext') && $('bNext').disabled) return;
    G.proceed(S); save(); sfx('page');
    if (S.phase === 'ending') return ending();
    render(); window.scrollTo({ top: 0 });
  }

  /* ---------------------------------------------------------------- จบ */
  function ending() {
    const s = S, e = s.end, box = $('ending');
    if (!s.recorded && !PREVIEW && !TESTRUN) {
      META.recent = [s.seen.slice()].concat(META.recent || []).slice(0, 3);
      META.legUsed = Object.assign({}, META.legUsed || {}, s.legUsed || {}); // คำปิดท้ายที่ใช้ไปแล้ว ชีวิตถัดไปได้แบบอื่น
      let book = ''; try { book = G.lifeBook(s).text; } catch (err) { book = ''; }
      META.lives = [{ name: s.pc.name, kin: G.KINS[s.pc.kin].n, end: e.t, title: e.title, y: e.y, age: e.age, ageN: e.ageN, ageApprox: !!e.ageApprox, score: e.score, gen: s.gen, d: Date.now(), rd: recD(s), book }].concat(META.lives).slice(0, 40);
      META.lives.forEach((x, i) => { if (i >= 20 && x.book) delete x.book; }); // เก็บประวัติเต็มไว้แค่ยี่สิบชีวิตล่าสุด
      const rec = (s.legRecs || [])[(s.legRecs || []).length - 1];
      if (rec) META.legacy = [rec].concat((META.legacy || []).filter(r => r.d !== rec.d)).slice(0, 60);
      store(MKEY, META); s.recorded = 1;
      saveSnap(endSnap(s));
    }
    if (e.id === 'unity') return cinema();
    const ek = s.pc.name + ':' + s.t + ':' + s.gen; if (ending.key !== ek) { ending.key = ek; snd(e.art, 'requiem'); if (e.kind === 'death') sfx('death'); else sfx('bell'); }
    box.textContent = '';
    const LO = G.ledOwn(s), LA = G.ledAll(s); // ตัวเลขของตัวละครนี้ และของทั้งสายเลือดเมื่อเป็นทายาท
    const heirs = e.heirs.map(x => h('button', { class: 'btn', onclick: () => { G.continueAs(S, x.i); S.recorded = 0; save(); show('play'); render(); } }, 'เดินต่อเป็น' + G.tagName(x.rel, x.name) + ' อายุ ' + x.age + (x.will && G.INH ? ' · ' + G.INH.WILL : '')));
    box.append(h('div', { class: 'frame blood' }, h('div', { class: 'inner scene' }, h('img', { class: 'px', src: 'assets/scenes/' + G.artFor(S, e.art) + '.png', alt: '' }))),
      h('div', { class: 'frame' }, h('div', { class: 'inner fade', style: 'padding:1.1rem 1.4rem' },
        loadPic(recD(s)) ? h('img', { class: 'endpic side', src: loadPic(recD(s)), alt: '' }) : null,
        h('div', { class: 'kicker', style: 'font-family:var(--ui);color:var(--gold);letter-spacing:.12em;font-size:.82rem' }, e.kind === 'fate' ? 'ชะตา' : 'จุดจบ'),
        h('h2', null, s.pc.name),
        h('div', { class: 'cause' }, e.t),
        legacyBlock(s),
        e.story ? h('div', { class: 'endstory' }, e.story.split('\n\n').map(x => h('p', null, x))) : null,
        h('div', { class: 'titlebadge' }, 'ฉายา: ' + e.title),
        h('div', { class: 'lines' }, e.lines.filter((x, i) => i !== 1).map(x => h('p', null, x))),
        h('div', { class: 'divider' }),
        h('div', { class: 'ledger' },
          h('div', null, h('b', null, e.y + ' ปี ' + (s.t % 12) + ' เดือน'), 'อยู่รอดหลังวันฟ้าดับ'),
          [['saved', 'คนที่ช่วยไว้'], ['fed', 'ปากที่เลี้ยง'], ['killed', 'ชีวิตที่พรากไป'], ['led', 'ครั้งที่นำคนอื่น']].map(([k, n]) =>
          h('div', null, h('b', null, LO[k]), n, s.gen > 1 && LA[k] !== LO[k] ? h('small', { class: 'lineall' }, 'ทั้งสายเลือด ' + LA[k]) : null)),
          h('div', null, h('b', null, e.score), 'คะแนนชีวิต'),
          h('div', null, h('b', null, (e.qavg || 0) + ' / ' + (e.qpeak || 0)), 'คุณภาพชีวิตเฉลี่ย / สูงสุด')),
        spark(e.qh || []),
        deedsBlock(s),
        s.lineage.length > 1 ? [h('h4', null, 'สายตระกูลนี้'), h('ul', { class: 'lineage' }, s.lineage.map((x, i) => h('li', null, (x.will && G.INH ? G.INH.WILL : 'รุ่นที่ ' + (i + 1)) + ' · ' + x.name + ' เผ่า' + x.kin + ' · ' + x.end + ' · ปีที่ ' + x.y + ' · ฉายา ' + x.title)))] : null,
        bequestBlock(s),
        heirs.length ? [h('h4', null, 'มีคนที่ยังอยู่'), h('div', { class: 'heirs' }, heirs)] : null,
        h('div', { style: 'display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.6rem' },
          h('button', { class: 'btn main', onclick: cinema }, heirs.length ? 'ปิดฉากสายเลือดนี้' : 'ปิดฉากเรื่องนี้'),
          h('button', { class: 'btn', onclick: () => { drop(KEY); startLife(); } }, 'เกิดใหม่เป็นคนอื่น'),
          h('button', { class: 'btn', onclick: () => saveBook(G.lifeBook(S)) }, 'บันทึกประวัติตัวละคร'),
          h('button', { class: 'btn', onclick: () => pickPic(recD(S), () => ending()) }, loadPic(recD(s)) ? 'เปลี่ยนรูปตัวละคร' : 'ใส่รูปตัวละคร'),
          h('button', { class: 'btn', onclick: () => shotCard(endSnap(S)) }, 'บันทึกภาพสถานะสุดท้าย'),
          h('button', { class: 'btn', onclick: log }, 'อ่านบันทึกชีวิตนี้'),
          h('button', { class: 'btn', onclick: () => { drop(KEY); S = null; title(); } }, 'หน้าแรก')))));
    show('ending'); save();
  }

  /* คำสั่งเสีย (24 ธ.ค. Non สั่ง): เลือกหนึ่งอย่างที่จะทิ้งไว้ให้คนที่อยู่ต่อ ก่อนเลือกทายาทหรือเกิดใหม่ (js/inherit.js) */
  function bequestBlock(s) {
    if (!G.inherit || PREVIEW || TESTRUN) return null;
    if (s.bequest && s.bequest.done) return h('div', { class: 'bequest done' }, h('h4', null, G.INH.BQ_HEAD), h('p', null, s.bequest.done));
    const opts = G.inherit.bequestOpts(s); if (!opts.length) return null;
    return h('div', { class: 'bequest' }, h('h4', null, G.INH.BQ_HEAD), h('p', { class: 'sub' }, G.fmt(s, G.INH.BQ_SUB)),
      h('div', { class: 'bqopts' }, opts.map(o => h('button', { class: 'btn bq', onclick: () => {
        G.inherit.setBequest(S, o.k);
        const rec = (S.legRecs || [])[(S.legRecs || []).length - 1];
        if (rec && !PREVIEW) { META.legacy = (META.legacy || []).map(r => r.d === rec.d ? rec : r); store(MKEY, META); }
        save(); sfx('page'); ending();
      } }, h('b', null, o.t), h('small', null, o.d)))));
  }

  /* ภาพจำและบัญชีความดีความชั่ว (23 ธ.ค. ตามที่ Non สั่ง): ชื่อฉากจบตามสิ่งที่สะสมมา รายการความดี ความชั่ว
     เรื่องหนักที่ยุคบังคับให้ทำ และภาพจำของทุกคนที่เคยอยู่ข้างกาย */
  function legacyBlock(s) {
    const e = s.end, D = G.deeds; if (!D || !e.legacy) return null;
    return h('div', { class: 'legacy l-' + e.ltone }, h('small', null, D.T('h_legacy')), h('b', null, e.ltitle), h('p', null, e.lverdict));
  }
  function deedsBlock(s) {
    const D = G.deeds; if (!D || !s.end.legacy) return null;
    const L = D.lists(s, 8), ppl = D.people(s, s.end.legacy);
    const sec = (hd, sum, items, none) => [h('h4', null, hd), sum ? h('div', { class: 'dsum' }, sum) : null,
      items.length ? h('ul', { class: 'deeds' }, items.map(x => h('li', null, x))) : (none ? h('p', { class: 'dnone' }, none) : null)];
    return h('div', { class: 'deedbox' },
      ppl.length ? [h('h4', null, D.T('h_people')), h('ul', { class: 'people' }, ppl.map(x => h('li', null, x)))] : null,
      sec(D.T('h_good'), L.goodSum, L.good, D.T('none_good')),
      sec(D.T('h_bad'), L.badSum, L.bad, D.T('none_bad')),
      L.grim.length ? sec(D.T('h_grim'), L.grimSum, L.grim, '') : null);
  }

  // เส้นคุณภาพชีวิตตลอดชีวิต
  function spark(q) {
    if (q.length < 2) return null;
    const W = 300, H = 46, pts = q.map((v, i) => (i * W / (q.length - 1)).toFixed(1) + ',' + (H - 4 - v * (H - 8) / 100).toFixed(1)).join(' ');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'spark'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'คุณภาพชีวิตตลอดชีวิต');
    const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); pl.setAttribute('points', pts); svg.append(pl);
    return h('div', { class: 'sparkw' }, h('small', null, 'คุณภาพชีวิตตลอดชีวิต'), svg);
  }

  /* ผังพัฒนาสิ่งปลูกสร้าง (28 ธ.ค. ข้อ 33): ปุ่มเดียวเปิดผัง สิ่งปลูกสร้างทุกหลังอยู่ในผังเดียว
     สร้างแล้วมีเครื่องหมายถูก สร้างได้ตอนนี้กดได้ทันทีในช่วงพักทบทวน ที่ยังสร้างไม่ได้บอกว่าขาดอะไร */
  function treeIdx(s) {
    const map = {}; let rest = false;
    try { rest = s.phase === 'event' && G.view(s).id === 'Y'; } catch (e) { rest = false; }
    if (rest) { const e = G.event('Y', s); e.ch.forEach((c, i) => { if (c.buy && (c.buy.kind === 'build' || c.buy.kind === 'colbuild')) map[c.buy.kind + ':' + c.buy.id] = i; }); }
    return { map, rest };
  }
  function techTree() {
    const s = S, C = G.colony; if (!s.home) return;
    const { map, rest } = treeIdx(s), col = !!s.col, lead = col && s.col.role === 'leader', bq = col && C.building ? C.building(s) : null;
    const costTx = str => str.split(' ').map(x => { const m = x.match(/^(\w+)-(\d+)$/); return m ? (m[1] === 'cgrain' ? 'ข้าวในยุ้ง' : m[1] === 'cheat' ? 'ฟืนของนิคม' : G.RES_TH[m[1]]) + ' ' + m[2] : ''; }).filter(Boolean).join(' ');
    const node = (id, kind) => {
      const B = G.BUILDINGS[id], done = !!s.home.b[id], key = kind + ':' + id, i = map[key];
      let state, cls;
      if (done) { state = 'สร้างแล้ว' + (kind === 'colbuild' && C.ok && !C.ok(s, id) ? ' · คนไม่พอประจำ จึงหยุดใช้การ' : ''); cls = 'ok'; }
      else if (i != null) { state = rest ? 'กดเพื่อสร้าง' : 'สร้างได้ในช่วงพักทบทวน'; cls = 'av'; }
      else if (kind === 'build') {
        let okNeed = true; try { okNeed = !B.need || B.need(s); } catch (e) { okNeed = false; }
        state = B.land && G.pk(s) === 'sea' ? 'สร้างบนเรือไม่ได้' : !okNeed ? (B.rq || 'ยังไม่ถึงเงื่อนไข') : rest ? 'ต้องมี ' + costTx(B.cost) : 'สร้างได้ในช่วงพักทบทวน เมื่อมี ' + costTx(B.cost); cls = !okNeed || (B.land && G.pk(s) === 'sea') ? 'lock' : 'wait';
      } else {
        const miss = C.reqMiss(s, id);
        if (!col) { state = 'ต้องตั้งนิคมก่อน'; cls = 'lock'; }
        else if (miss.length) { state = 'ต้องมี ' + miss.join(' · '); cls = 'lock'; }
        else if (bq && bq.id === id) { state = 'กำลังสร้าง'; cls = 'wait'; }
        else if (bq) { state = 'รอให้' + G.BUILDINGS[bq.id].n + 'เสร็จก่อน นิคมสร้างได้ทีละหลัง'; cls = 'wait'; }
        else if (!lead) { state = 'สภานิคมเป็นผู้ตัดสินใจสร้าง'; cls = 'wait'; }
        else { state = rest ? 'ยุ้งหรือฟืนของนิคมยังไม่พอ (ต้องมี ' + costTx(B.cost) + ')' : 'สั่งสร้างได้ในช่วงพักทบทวน'; cls = 'wait'; }
      }
      const fx = kind === 'build' ? G.bfx(s, id) : B.fx, staff = C && C.STAFF && C.STAFF[id] ? 'ต้องมีคนประจำ ' + C.STAFF[id] + ' คน' : '';
      return h('button', { class: 'tnode ' + cls, 'aria-disabled': cls === 'av' && rest ? null : 'true', onclick: () => { if (cls === 'av' && rest) { close(); pick(i); } } },
        h('b', null, (done ? '✓ ' : '') + B.n), h('small', null, fx), h('small', { class: 'tcost' }, 'ใช้ ' + costTx(B.cost) + (staff ? ' · ' + staff : '')), h('em', null, state));
    };
    const cols = [h('div', { class: 'tcol' }, h('h4', null, 'บ้านและค่าย'), Object.keys(G.BUILDINGS).filter(id => !G.BUILDINGS[id].col).map(id => node(id, 'build')))];
    if (C && C.STAGES) C.STAGES.forEach((st, k) => cols.push(h('div', { class: 'tcol' + (col && C.stageOpen(s, k) ? '' : ' shut') },
      h('h4', null, 'นิคมขั้นที่ ' + (k + 1) + ' ' + st.n), C.BLIST.filter(id => G.BUILDINGS[id].st === k).map(id => node(id, 'colbuild')))));
    modal([head('ผังพัฒนาสิ่งปลูกสร้าง'),
      h('p', { class: 'meta' }, rest ? 'กดสิ่งปลูกสร้างที่ขึ้นสีทองเพื่อสร้างเลย การสร้างนับเป็นหนึ่งในสิ่งที่ทำได้ในการพักครั้งนี้' : 'สิ่งปลูกสร้างสั่งสร้างได้ในช่วงพักทบทวน ผังนี้บอกว่าแต่ละหลังต่อยอดจากอะไรและยังขาดอะไร'),
      h('div', { class: 'ttree' }, cols)]);
  }
  G.openTree = techTree;
  /* ---------------------------------------------------------------- หน้าต่าง */
  function modal(kids) {
    const box = $('modalIn'); box.textContent = '';
    box.append(h('div', { style: 'padding:1rem 1.1rem' }, kids));
    $('modal').classList.remove('hidden');
    const c = box.querySelector('[data-close]'); if (c) c.focus({ preventScroll: true });
  }
  function close() { $('modal').classList.add('hidden'); }
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.hasAttribute('data-close')) close(); });
  const head = t => h('div', { class: 'head' }, h('h3', { style: 'margin:0' }, t), h('button', { class: 'btn small', 'data-close': true }, 'ปิด'));

  // ระบบแผนที่ถูกตัดออก 23 ธ.ค. ตามที่ Non สั่ง เพื่อให้เพิ่มสถานที่ใหม่ได้โดยไม่ต้องมีพิกัดบนแผนที่

  function log() {
    const s = S;
    modal([head('บันทึกชีวิตของ ' + s.pc.name), h('p', { style: 'color:var(--dim);font-size:.88rem' }, 'ทุกทางที่เลือกตั้งแต่วันฟ้าดับ'),
      h('ul', { class: 'log' }, s.log.slice().reverse().map(x => h('li', null, h('small', null, 'ปีที่ ' + Math.floor(x.t / 12) + ' เดือนที่ ' + (x.t % 12 + 1) + ' · ' + x.title), h('div', null, '→ ' + x.choice), h('div', { style: 'color:var(--dim)' }, x.text))))]);
  }

  /* ประวัติสำคัญของตัวละคร (23 ธ.ค. ตามที่ Non สั่ง): กดแล้วได้ไฟล์ข้อความทันที และเปิดหน้าต่างให้อ่านหรือคัดลอก
     ในที่ที่เบราว์เซอร์ไม่ยอมดาวน์โหลด ปุ่มคัดลอกยังใช้ได้ · ตัวเกมบน Windows ถามที่เก็บไฟล์ก่อนบันทึก */
  function dlText(file, text) {
    try {
      const url = URL.createObjectURL(new Blob(['\ufeff' + text.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }));
      // ตัวเกมบนเดสก์ท็อป (Electron) ทิ้งชื่อไฟล์ภาษาไทยแล้วตั้งชื่อว่า download จึงส่งชื่อเป็นรหัสฐานสิบหก ให้ main.js แปลงกลับ (23 ธ.ค. ทดสอบแล้ว)
      const desk = /Electron\//.test(navigator.userAgent || '');
      const name = desk ? 'wmvyhex_' + [...new TextEncoder().encode(file.replace(/\.txt$/, ''))].map(b => b.toString(16).padStart(2, '0')).join('') + '.txt' : file;
      const a = h('a', { href: url, download: name, style: 'display:none' }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000); return true;
    } catch (e) { return false; }
  }
  function copyText(text, btn) {
    const done = ok => { btn.textContent = ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้ ให้เลือกข้อความเอง'; setTimeout(() => { btn.textContent = 'คัดลอกข้อความ'; }, 2500); };
    const old = () => { const t = h('textarea', { style: 'position:fixed;left:-9999px' }); t.value = text; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } t.remove(); done(ok); };
    try { navigator.clipboard.writeText(text).then(() => done(true), old); } catch (e) { old(); }
  }
  function saveBook(B) {
    const ok = dlText(B.file, B.text);
    const cp = h('button', { class: 'btn small' }, 'คัดลอกข้อความ'); cp.onclick = () => copyText(B.text, cp);
    modal([head('ประวัติสำคัญของ' + B.name),
      h('p', { style: 'color:var(--dim);font-size:.88rem;margin:.3rem 0 .5rem' }, (ok ? 'บันทึกเป็นไฟล์ ' + B.file + ' แล้ว' : 'เบราว์เซอร์นี้บันทึกไฟล์ให้ไม่ได้') + ' ถ้าไม่เห็นไฟล์ ให้กดคัดลอกข้อความแล้ววางในโปรแกรมที่ใช้เขียน'),
      h('div', { style: 'display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.6rem' }, h('button', { class: 'btn small', onclick: () => dlText(B.file, B.text) }, 'บันทึกไฟล์อีกครั้ง'), cp),
      h('div', { class: 'bookv' }, B.text)]);
  }

  const recOf = d => d ? (META.legacy || []).find(r => r.d === d) || null : null;
  function history() {
    const clr = h('button', { class: 'btn small danger', style: 'margin-top:.8rem' }, 'ล้างประวัติทุกชีวิต');
    clr.dataset.txt = 'ล้างประวัติทุกชีวิต';
    clr.onclick = () => arm(clr, 'กดอีกครั้งเพื่อล้างประวัติถาวร', () => {
      META.lives = []; META.recent = []; META.legacy = []; store(MKEY, META);
      try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i) || ''; if (k.startsWith(SKEY) || k.startsWith(PKEY)) localStorage.removeItem(k); } } catch (err) { }
      close(); title(); note('ล้างประวัติชีวิตที่ผ่านมาและพงศาวดารแล้ว');
    });
    modal([head('ชีวิตที่ผ่านมา'), h('ul', { class: 'log' }, META.lives.map(x => h('li', null, h('small', null, x.kin + (x.gen > 1 ? ' · รุ่นที่ ' + x.gen : '') + ' · คะแนน ' + x.score),
      h('div', null, x.name + ' · ' + x.title), h('div', { style: 'color:var(--dim)' }, x.end + ' · ปีที่ ' + x.y + ' · ' + G.ageWords(x.ageN != null ? x.ageN : x.age, !!x.ageApprox)),
      x.book ? h('button', { class: 'btn small', style: 'margin-top:.3rem', onclick: () => saveBook({ name: x.name, file: G.lifeBookFile(x.name, x.y), text: x.book }) }, 'บันทึกประวัติตัวละคร') : null,
      recFor(x) ? h('button', { class: 'btn small', style: 'margin-top:.3rem;margin-left:.4rem', onclick: () => statusModal(recFor(x)) }, 'สถานะสุดท้าย') : null))), clr]);
  }

  /* ---------------------------------------------------------------- ฉากปิดย้อนหลัง รูปตัวละคร และภาพสถานะสุดท้าย (24 ธ.ค. Non สั่ง)
     ทุกชีวิตที่จบ เก็บภาพรวมของฉากปิดแยกตามรหัสในพงศาวดาร (rec.d) จึงเปิดฉากปิดและสถานะสุดท้ายย้อนหลังได้
     รูปที่ผู้เล่นใส่ย่อเหลือด้านยาวไม่เกิน 420 จุดแล้วเก็บในเครื่องนี้ · ภาพสถานะสุดท้ายวาดลงผืนภาพ 1200×675 แล้วบันทึกเป็นไฟล์ PNG */
  const SKEY = 'wmvy:scene:', PKEY = 'wmvy:pic:';
  const recD = s => { const r = s && (s.legRecs || [])[(s.legRecs || []).length - 1]; return r ? r.d : null; };
  const loadPic = d => { try { return d ? localStorage.getItem(PKEY + d) : null; } catch (err) { return null; } };
  const loadSnap = d => d ? load(SKEY + d) : null;
  function endSnap(s) {
    const e = s.end || {}, safe = f => { try { return f(); } catch (err) { return null; } };
    return { v: 1, d: recD(s), name: s.pc.name, kinN: G.KINS[s.pc.kin] ? G.KINS[s.pc.kin].n : '', gen: s.gen, unity: e.id === 'unity',
      art: safe(() => G.artFor(s, e.id === 'unity' ? 'lamp_street' : e.art)) || '', y: e.y, age: e.ageN != null ? e.ageN : e.age, approx: !!e.ageApprox, t: e.t || '', title: e.title || '',
      ltitle: e.ltitle || '', ltone: e.ltone || '', lin: (s.lineage || []).map(x => x.name), kids: s.kidsBorn || 0,
      all: G.ledAll(s), own: G.ledOwn(s), dream: e.dream ? (e.dream.line || e.dream.n || '') : '',
      p5: safe(() => G.p5.snap(s)), rare: safe(() => G.sys.rarity(s)) || [], epi: safe(() => G.sys.epilogue(s)) || [], roll: safe(() => G.sys.roll(s)) || [] };
  }
  // เก็บภาพรวมของชีวิตที่ยังอยู่ในพงศาวดาร ถ้าที่เก็บในเครื่องเต็ม ทิ้งฉากของชีวิตเก่าก่อน
  function saveSnap(sn) {
    if (!sn || !sn.d || PREVIEW || TESTRUN) return false;
    const L = (META.legacy || []).map(r => String(r.d)), keep = new Set(L);
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i) || '', id = k.startsWith(SKEY) ? k.slice(SKEY.length) : k.startsWith(PKEY) ? k.slice(PKEY.length) : null;
        if (id && !keep.has(id)) localStorage.removeItem(k);
      }
    } catch (err) { }
    const txt = JSON.stringify(sn);
    for (let n = L.length; n >= 0; n -= 5) {
      try { localStorage.setItem(SKEY + sn.d, txt); return true; } catch (err) { for (const id of L.slice(Math.max(0, n - 5), n)) if (id !== String(sn.d)) { try { localStorage.removeItem(SKEY + id); } catch (er) { } } }
    }
    return false;
  }
  // ใส่รูปให้ตัวละคร: ย่อรูปก่อนเก็บ ถ้าที่เก็บไม่พอ ลองขนาดเล็กลง
  function pickPic(d, done) {
    if (!d) return;
    const inp = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => {
        URL.revokeObjectURL(url);
        for (const [M, q] of [[420, .86], [320, .78], [240, .7]]) {
          const k = Math.min(1, M / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
          const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
          try { localStorage.setItem(PKEY + d, c.toDataURL('image/jpeg', q)); note('ใส่รูปให้ตัวละครแล้ว รูปนี้เก็บไว้ในเครื่องนี้เท่านั้น'); if (done) done(true); return; } catch (err) { }
        }
        note('ที่เก็บข้อมูลในเครื่องนี้เต็ม ใส่รูปไม่ได้'); if (done) done(false);
      };
      im.onerror = () => { URL.revokeObjectURL(url); note('เปิดไฟล์นี้เป็นรูปไม่ได้'); if (done) done(false); };
      im.src = url;
    };
    document.body.append(inp); inp.click();
  }
  function dropPic(d) { try { localStorage.removeItem(PKEY + d); } catch (err) { } }

  // ตัวเลขของสถานะสุดท้าย: ใช้ร่วมกันทั้งฉากสรุปในฉากปิด หน้าต่างสถานะสุดท้าย และภาพที่บันทึก
  function statRows(sn) {
    const A = sn.all || {};
    if (sn.part) return [[sn.y, 'ปีหลังวันฟ้าดับ'], [sn.approx ? 'ราว ' + sn.age : sn.age, 'อายุตอนจบ'], [sn.kids, 'ลูก'], [A.saved, 'คนที่ช่วยไว้'], [A.killed, 'ชีวิตที่พรากไป']];
    return [[sn.y, 'ปีหลังวันฟ้าดับ'], [sn.lin.length || 1, 'ชั่วชีวิตในสายเลือด'], [sn.kids, 'ลูกที่เกิดมา'], [A.saved, 'คนที่ช่วยไว้'], [A.fed, 'ปากที่เลี้ยง'], [A.killed, 'ชีวิตที่พรากไป']];
  }
  function statusEls(sn) {
    const pic = loadPic(sn.d);
    return [pic ? h('img', { class: 'endpic', src: pic, alt: '' }) : null,
      h('div', { class: 'tt' }, 'ฉายา · ' + sn.title),
      h('h2', null, sn.name),
      sn.ltitle ? h('div', { class: 'lg l-' + sn.ltone }, 'ภาพจำ · ' + sn.ltitle) : null,
      h('div', { style: 'color:#cfc4ad' }, sn.t + ' · ปีที่ ' + sn.y + ' หลังวันฟ้าดับ · ' + G.ageWords(sn.age, !!sn.approx)),
      h('div', { class: 'grid' }, statRows(sn).map(([v, n]) => h('div', null, h('b', null, v == null ? 0 : v), n))),
      sn.dream ? h('div', { class: 'dl' }, sn.dream) : null,
      (sn.rare || []).length ? h('ul', { class: 'rare' }, sn.rare.map(t => h('li', null, t))) : null,
      (sn.lin || []).length > 1 ? h('div', { class: 'lin' }, sn.lin.map((x, i) => 'รุ่นที่ ' + (i + 1) + ' ' + x).join(' · ')) : null];
  }
  // ชีวิตที่จบก่อนเกมเริ่มเก็บฉากปิด มีเฉพาะตัวเลขในพงศาวดาร
  const recSnap = r => ({ v: 1, part: true, d: r.d, name: r.name, kinN: r.kinN || '', gen: r.gen || 1, unity: r.cause === 'unity', art: '', y: r.endY, age: r.ageN != null ? r.ageN : r.age, approx: !!r.ageApprox, t: r.endN || '', title: r.title || '',
    ltitle: '', ltone: '', lin: [], kids: (r.kids || []).length, all: { saved: r.saved || 0, killed: r.killed || 0 }, dream: r.dream ? r.dream.n : '', rare: [], epi: [], roll: [] });

  /* ชีวิตที่จบก่อนเกมเริ่มเก็บฉากปิด (24 ธ.ค. Non แจ้งว่าเปิดฉากปิดย้อนหลังในเซฟเดิมไม่ได้)
     ยี่สิบชีวิตล่าสุดยังมีประวัติตัวละครเต็ม (META.lives[].book) จึงประกอบฉากปิดขึ้นใหม่จากประวัตินั้น แล้วเก็บไว้แบบเดียวกับชีวิตใหม่
     หัวข้อในประวัติเขียนเป็น regex ตามประวัติที่ lifebook.js สร้างก่อนวันที่ 24 ธ.ค. 17:40 ไม่ต้องตามคำที่แก้ในชีตภายหลัง
     เพราะทุกชีวิตที่จบหลังจากนั้นมีฉากปิดที่เก็บไว้แล้ว · BOOK_V เพิ่มเมื่อแก้วิธีประกอบ ฉากที่ประกอบด้วยวิธีเก่าจะถูกประกอบใหม่ */
  const BOOK_V = 3;
  const BK = { left: /^สิ่งที่ชีวิตนี้ทิ้งไว้$/, mem: /^เหตุการณ์สำคัญ$/, comps: /^คนข้างกาย$/, know: /^สิ่งที่รู้และทำเป็น$/, lin: /^สายตระกูลนี้$/, log: /^ทางที่เลือกตลอดชีวิต$/,
    foot: /^บันทึกจากเกม/, end: /(^|\n)(ชะตา|จุดจบ): /, own: /^• คนที่ช่วยไว้ /, all: /^• ทั้งสายเลือด: /, dream: /^• ความปรารถนา: /,
    saved: /คนที่ช่วยไว้ (\d+)/, fed: /ปากที่เลี้ยง (\d+)/, killed: /ชีวิตที่พรากไป (\d+)/, led: /ครั้งที่นำคนอื่น (\d+)/,
    gen: /^รุ่นที่ (\d+) · (.+)$/, ev: /^• ปีที่ (\d+) เดือนที่ \d+ · (.*)$/, rest: /^พักทบทวน$/, linName: /^• [^·]+ · (.+?) เผ่า/ };
  const near = (a, b) => (a.gen || 1) === (b.gen || 1) && a.name === b.name && Math.abs((a.d || 0) - (b.d || 0)) < 120000;
  const lifeOf = r => (META.lives || []).find(x => x.book && x.rd === r.d) || (META.lives || []).find(x => x.book && near(x, r)) || null;
  const recFor = x => recOf(x.rd) || (META.legacy || []).find(r => near(r, x)) || null;
  // ภาพจำของชีวิตเก่า: เทียบชื่อภาพจำกับข้อความในแท็บภาพจำ เพื่อรู้สีของภาพจำและภาพฉากของภาพจำร้าย
  function legOf(t) {
    const X = G.LEGACY_TXT || {}, D = G.deeds;
    if (!t || !D || !D.TONE) return { id: null, tone: '' };
    // ชื่อภาพจำของชีวิตเก่าอาจเป็นถ้อยคำก่อนที่ Non แก้ในชีต: ถ้าไม่ตรงทุกตัวอักษร เลือกข้อความที่หัวและท้ายตรงกันยาวที่สุด
    let best = null, bestN = 7;
    for (const k of Object.keys(X)) {
      const m = k.match(/^([a-z]+)_t(_|$)/); if (!m || !D.TONE[m[1]]) continue;
      const raw = String(X[k]), re = new RegExp('^' + raw.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^{}]*\}/g, '.*') + '$');
      if (re.test(t)) return { id: m[1], tone: D.TONE[m[1]] };
      let a = 0, z = 0; while (a < raw.length && a < t.length && raw[a] === t[a]) a++;
      while (z < raw.length - a && z < t.length - a && raw[raw.length - 1 - z] === t[t.length - 1 - z]) z++;
      if (a + z > bestN) { bestN = a + z; best = m[1]; }
    }
    return best ? { id: best, tone: D.TONE[best] } : { id: null, tone: '' };
  }
  function bookSnap(r, book) {
    const B = String(book || '').replace(/\r/g, '').split(/\n\n/).map(b => b.trim());
    const D = G.deeds, HL = D ? D.T('h_legacy') + ' · ' : null;
    const SUB = D ? ['h_people', 'h_good', 'h_bad', 'h_grim'].map(k => D.T(k)).filter(Boolean) : [];
    const isHead = b => [BK.left, BK.mem, BK.comps, BK.know, BK.lin, BK.log, BK.foot].some(re => re.test(b)) || SUB.includes(b) || !!(HL && b.startsWith(HL));
    const at = re => B.findIndex(b => re.test(b));
    const body = i => { const out = []; if (i < 0) return out; for (let j = i + 1; j < B.length && !isHead(B[j]); j++) out.push(...B[j].split('\n')); return out.filter(Boolean); };
    const endB = at(BK.end), left = at(BK.left);
    if (endB < 0 || left <= endB) return null;
    // บทส่งท้าย: ย่อหน้าในหน้าจบของชีวิตนั้น รวมเป็นชิ้นละราวห้าร้อยตัวอักษร
    const epi = []; let cur = '';
    for (const p of B.slice(endB + 1, left).filter(Boolean)) { if (cur && (cur + p).length > 520) { epi.push(cur); cur = p; } else cur = cur ? cur + '\n\n' + p : p; }
    if (cur) epi.push(cur);
    // ตัวเลข
    const st = body(left), num = (l, re) => { const m = l && l.match(re); return m ? +m[1] : null; };
    const pack = l => l ? { saved: num(l, BK.saved), fed: num(l, BK.fed), killed: num(l, BK.killed), led: num(l, BK.led) } : null;
    const own = pack(st.find(l => BK.own.test(l))), all = pack(st.find(l => BK.all.test(l))) || own;
    const drL = st.find(l => BK.dream.test(l));
    const lin = body(at(BK.lin)).map(l => { const m = l.match(BK.linName); return m ? m[1] : null; }).filter(Boolean);
    // ม้วนเหตุการณ์จากทางที่เลือกตลอดชีวิต
    const roll = [];
    for (const l of body(at(BK.log))) {
      let m = l.match(BK.gen);
      if (m) { roll.push({ kind: 'gen', text: 'รุ่นที่ ' + m[1] + ' · ' + m[2], sub: '' }); continue; }
      m = l.match(BK.ev); if (!m) continue;
      const k = m[2].indexOf(' → '), title = (k < 0 ? m[2] : m[2].slice(0, k)).trim(), choice = k < 0 ? '' : m[2].slice(k + 3).trim();
      if (!title || BK.rest.test(title)) continue;
      roll.push({ kind: 'ev', y: +m[1], title, choice });
    }
    if (roll.length && roll[0].kind !== 'gen') roll.unshift({ kind: 'gen', text: 'รุ่นที่ ' + (r.gen || 1) + ' · ' + r.name + (r.kinN ? ' เผ่า' + r.kinN : ''), sub: '' });
    // ภาพจำและภาพฉากจบ
    const lh = HL ? B.findIndex(b => b.startsWith(HL)) : -1, ltitle = lh >= 0 ? B[lh].slice(HL.length).trim() : '', lg = legOf(ltitle);
    // คำตัดสินกับบทส่งท้ายของภาพจำ เป็นชิ้นหนึ่งในบทส่งท้ายเหมือนฉากปิดจริง (events_finale.js)
    if (lh >= 0) { const lv = [B[lh + 1], B[lh + 2]].filter(x => x && !isHead(x)); if (lv.length) epi.push(lv.join('\n\n')); }
    const fs = { t: r.endT || 0 }, defs = r.kind === 'fate' ? G.FATES : G.CAUSES;
    let art = '';
    try {
      art = r.cause === 'unity' ? G.artFor(fs, 'lamp_street')
        : lg.id && (lg.tone === 'bad' || lg.tone === 'grey') && D.ART && D.ART[lg.id] ? G.artFor(fs, D.ART[lg.id])
        : G.artFor(fs, (G.ART_END && G.ART_END[r.cause]) || (defs && defs[r.cause] && defs[r.cause].art) || '');
    } catch (err) { art = ''; }
    const A = all || { saved: r.saved || 0, killed: r.killed || 0 };
    return { v: 1, src: 'book', bv: BOOK_V, part: !(A.fed != null), d: r.d, name: r.name, kinN: r.kinN || '', gen: r.gen || 1, unity: r.cause === 'unity', art: art || '',
      y: r.endY, age: r.ageN != null ? r.ageN : r.age, approx: !!r.ageApprox, t: r.endN || '', title: r.title || '', ltitle, ltone: lg.tone, lin, kids: (r.kids || []).length,
      all: { saved: A.saved || 0, fed: A.fed || 0, killed: A.killed || 0, led: A.led || 0 }, own, dream: drL ? drL.replace(BK.dream, '') : (r.dream ? r.dream.n : ''), rare: [], epi, roll };
  }
  // ภาพรวมของชีวิตในพงศาวดาร: ที่เก็บไว้ก่อน ถ้าไม่มีแต่ยังมีประวัติตัวละคร ประกอบจากประวัติแล้วเก็บไว้
  function snapFor(r) {
    const sn = loadSnap(r.d);
    if (sn && !(sn.src === 'book' && (sn.bv || 0) < BOOK_V)) return sn;
    const x = lifeOf(r); if (!x) return sn || null;
    let b = null; try { b = bookSnap(r, x.book); } catch (err) { b = null; }
    if (b) saveSnap(b);
    return b || sn || null;
  }

  // หน้าต่างสถานะสุดท้ายของชีวิตในพงศาวดาร
  function statusModal(r) {
    const full = snapFor(r), sn = full || recSnap(r), pic = loadPic(r.d);
    const again = () => statusModal(r);
    modal([head('สถานะสุดท้ายของ' + sn.name),
      h('div', { class: 'cin-sum stat' }, statusEls(sn)),
      sn.src === 'book' ? h('p', { class: 'statnote' }, 'ชีวิตนี้จบก่อนที่เกมจะเริ่มเก็บฉากปิด ฉากปิดและตัวเลขชุดนี้ประกอบขึ้นใหม่จากประวัติตัวละครที่บันทึกไว้ ความหายากของชีวิตจึงไม่มี')
        : sn.part ? h('p', { class: 'statnote' }, 'ชีวิตนี้จบก่อนที่เกมจะเริ่มเก็บฉากปิด จึงมีเฉพาะตัวเลขที่บันทึกไว้ในพงศาวดาร') : null,
      h('div', { class: 'cin-act' },
        full ? h('button', { class: 'btn small', onclick: () => { close(); cinema(full, true); } }, 'ดูฉากปิด') : null,
        h('button', { class: 'btn small', onclick: () => pickPic(r.d, again) }, pic ? 'เปลี่ยนรูปตัวละคร' : 'ใส่รูปตัวละคร'),
        pic ? h('button', { class: 'btn small', onclick: () => { dropPic(r.d); again(); } }, 'เอารูปออก') : null,
        h('button', { class: 'btn small', onclick: () => shotCard(sn) }, 'บันทึกภาพสถานะสุดท้าย'))]);
  }

  // ภาพสถานะสุดท้าย: วาดลงผืนภาพเอง ตัดบรรทัดภาษาไทยตามคำ แล้วบันทึกเป็น PNG
  const imgOf = src => new Promise(res => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  function wrapTh(g, text, maxW) {
    const seg = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(x => x.segment) : String(text).split(/(\s+)/);
    const lines = []; let cur = '';
    for (const w of seg) { if (cur && g.measureText(cur + w).width > maxW) { lines.push(cur.trim()); cur = w.trimStart(); } else cur += w; }
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }
  async function drawCard(sn, withArt) {
    const W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), SERIF = '"Noto Serif Thai", serif', UI = '"Chakra Petch", "Noto Serif Thai", sans-serif';
    try { await Promise.all(['800 60px "Noto Serif Thai"', '600 26px "Noto Serif Thai"', '400 20px "Noto Serif Thai"', '600 20px "Chakra Petch"', '400 18px "Chakra Petch"'].map(f => document.fonts.load(f, String.fromCharCode(0xe01, 0xe32, 0xe22)))); } catch (err) { }
    g.fillStyle = '#0b0a0d'; g.fillRect(0, 0, W, H);
    const bg = withArt && sn.art ? await imgOf('assets/scenes/' + sn.art + '.png') : null;
    if (bg) { const k = Math.max(W / bg.width, H / bg.height); g.imageSmoothingEnabled = false; g.globalAlpha = .55; g.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k); g.globalAlpha = 1; }
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(6,5,8,.92)'); gr.addColorStop(.62, 'rgba(6,5,8,.78)'); gr.addColorStop(1, 'rgba(6,5,8,.45)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(201,160,82,.55)'; g.lineWidth = 2; g.strokeRect(18, 18, W - 36, H - 36);
    const pic = await imgOf(loadPic(sn.d));
    let x0 = 70;
    if (pic) {
      const PW = 330, PH = 440, px = 60, py = 112, k = Math.max(PW / pic.width, PH / pic.height), sw = PW / k, sh = PH / k;
      g.imageSmoothingEnabled = true; g.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) / 2, sw, sh, px, py, PW, PH);
      g.strokeStyle = '#c9a052'; g.lineWidth = 3; g.strokeRect(px, py, PW, PH);
      x0 = px + PW + 48;
    }
    const maxW = W - x0 - 70;
    let y = 104;
    g.textBaseline = 'alphabetic'; g.fillStyle = '#c9a052'; g.font = '600 20px ' + UI; g.fillText('ฉายา · ' + sn.title, x0, y);
    y += 70; let fs = 60; g.font = '800 ' + fs + 'px ' + SERIF; while (g.measureText(sn.name).width > maxW && fs > 34) { fs -= 2; g.font = '800 ' + fs + 'px ' + SERIF; }
    g.fillStyle = '#f3e7c9'; g.fillText(sn.name, x0, y);
    if (sn.ltitle) { y += 42; g.font = '600 26px ' + SERIF; g.fillStyle = sn.ltone === 'bad' ? '#d98a7e' : '#e0c98f'; g.fillText('ภาพจำ · ' + sn.ltitle, x0, y); }
    g.font = '400 20px ' + SERIF; g.fillStyle = '#cfc4ad';
    for (const ln of wrapTh(g, sn.t + ' · ปีที่ ' + sn.y + ' หลังวันฟ้าดับ · ' + G.ageWords(sn.age, !!sn.approx), maxW).slice(0, 2)) { y += 34; g.fillText(ln, x0, y); }
    const rows = statRows(sn), cols = 3, gap = 12, bw = Math.floor((maxW - gap * (cols - 1)) / cols), bh = 86;
    y += 26;
    rows.forEach(([v, n], i) => {
      const bx = x0 + (i % cols) * (bw + gap), by = y + Math.floor(i / cols) * (bh + gap);
      g.fillStyle = 'rgba(16,14,20,.82)'; g.fillRect(bx, by, bw, bh); g.strokeStyle = '#3a3540'; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, bw - 1, bh - 1);
      g.textAlign = 'center'; g.fillStyle = '#efe6d2'; g.font = '600 34px ' + UI; g.fillText(String(v == null ? 0 : v), bx + bw / 2, by + 44);
      g.fillStyle = '#a39a88'; g.font = '400 17px ' + UI; g.fillText(n, bx + bw / 2, by + 72); g.textAlign = 'left';
    });
    y += Math.ceil(rows.length / cols) * (bh + gap);
    if (sn.dream) { g.font = 'italic 400 19px ' + SERIF; g.fillStyle = '#cfc4ad'; for (const ln of wrapTh(g, sn.dream, maxW).slice(0, 2)) { y += 30; if (y > H - 90) break; g.fillText(ln, x0, y); } }
    g.font = '400 16px ' + UI; g.fillStyle = '#8f877a';
    const foot = (sn.lin || []).length > 1 ? sn.lin.map((x, i) => 'รุ่นที่ ' + (i + 1) + ' ' + x).join(' · ') : (sn.kinN ? 'เผ่า' + sn.kinN : '');
    const fl = wrapTh(g, foot, W - 520)[0] || ''; g.fillText(fl, 46, H - 44);
    g.textAlign = 'right'; g.fillStyle = '#c9a052'; g.font = '800 26px ' + SERIF; g.fillText('คีรันนา', W - 46, H - 70);
    g.font = '600 16px ' + SERIF; g.fillStyle = '#a39a88'; g.fillText('วันมหาวิปโยค', W - 46, H - 44); g.textAlign = 'left';
    return c;
  }
  const cardBlob = c => new Promise(res => { try { c.toBlob(b => res(b), 'image/png'); } catch (err) { res(null); } });
  function dlBlob(file, blob) {
    try {
      const url = URL.createObjectURL(blob), desk = /Electron\//.test(navigator.userAgent || '');
      const m = file.match(/\.(\w+)$/), ext = m ? m[1] : 'png';
      const name = desk ? 'wmvyhex_' + [...new TextEncoder().encode(file.replace(/\.\w+$/, ''))].map(b => b.toString(16).padStart(2, '0')).join('') + '.' + ext : file;
      const a = h('a', { href: url, download: name, style: 'display:none' }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 8000); return true;
    } catch (err) { return false; }
  }
  async function shotCard(sn) {
    let c = await drawCard(sn, true), blob = await cardBlob(c);
    if (!blob) { c = await drawCard(sn, false); blob = await cardBlob(c); } // ภาพฉากที่เบราว์เซอร์ไม่ยอมให้ส่งออก วาดใหม่โดยไม่มีภาพฉาก
    if (!blob) { note('เบราว์เซอร์นี้สร้างไฟล์ภาพให้ไม่ได้'); return; }
    const file = 'สถานะสุดท้าย ' + String(sn.name).replace(/[\\/:*?"<>|]/g, '') + ' ปีที่ ' + sn.y + '.png';
    const ok = dlBlob(file, blob), url = URL.createObjectURL(blob);
    modal([head('ภาพสถานะสุดท้ายของ' + sn.name),
      h('p', { class: 'statnote' }, ok ? 'บันทึกเป็นไฟล์ ' + file + ' แล้ว ถ้าไม่เห็นไฟล์ คลิกขวาหรือกดค้างที่ภาพเพื่อบันทึกเอง' : 'เบราว์เซอร์นี้บันทึกไฟล์ให้ไม่ได้ คลิกขวาหรือกดค้างที่ภาพเพื่อบันทึกเอง'),
      h('div', { class: 'shotv' }, h('img', { src: url, alt: 'ภาพสถานะสุดท้ายของ' + sn.name })),
      h('div', { class: 'cin-act' }, h('button', { class: 'btn small', onclick: () => dlBlob(file, blob) }, 'บันทึกไฟล์อีกครั้ง'))]);
  }

  /* ---------------------------------------------------------------- ฉากปิด (22 ธ.ค. ตามที่ Non สั่ง)
     ป้ายเวลา → บทส่งท้ายของตัวละครและครอบครัว → ม้วนทุกเหตุการณ์ในชีวิตขึ้นช้า ๆ → สรุปผลกับความหายาก → ชื่อเกม
     ฉากปิดเล่นจากภาพรวมของชีวิต (endSnap) ชีวิตที่เพิ่งจบสร้างภาพรวมตอนนี้ ชีวิตในพงศาวดารเปิดจากภาพรวมที่เก็บไว้ (replay) */
  let cin = null;
  const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function cinema(sn, replay) {
    const live = !(sn && sn.v);
    if (live) { sn = endSnap(S); saveSnap(sn); replay = false; }
    cin = { sn, live, stage: -1, timer: null, raf: null, fast: false, adv: null };
    $('cbg').src = sn.art ? 'assets/scenes/' + sn.art + '.png' : '';
    show('cinema'); $('cinema').classList.remove('lit', 'dim');
    setTimeout(() => $('cinema').classList.add('lit'), 80);
    cinStage(G.cinFrom || 0); G.cinFrom = 0;
  }
  function cinAfter(ms, f) { clearTimeout(cin.timer); cin.timer = setTimeout(f, RM ? Math.min(ms, 900) : ms); }
  function cinStage(n) {
    if (!cin) return;
    clearTimeout(cin.timer); cancelAnimationFrame(cin.raf); cin.adv = null; cin.fast = false;
    cin.stage = n; $('cstage').textContent = ''; $('chint').textContent = '';
    $('cSkip').classList.toggle('hidden', n >= 5);
    [cinCard, cinEpi, cinRoll, cinCandle, cinSum, cinLogo][n]();
  }
  const cinSkip = () => { if (cin && cin.stage < 5) cinStage(cin.stage + 1); };
  const cinAdv = () => { if (cin && cin.adv) cin.adv(); };
  $('cSkip').onclick = e => { e.stopPropagation(); cinSkip(); };
  $('cstage').addEventListener('click', e => { if (e.target.closest('button')) return; if (cin && cin.stage !== 2) cinAdv(); });
  const fastOn = () => { if (cin && cin.stage === 2) cin.fast = true; }, fastOff = () => { if (cin) cin.fast = false; };
  $('cstage').addEventListener('pointerdown', fastOn);
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('cstage').addEventListener(ev, fastOff);
  document.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') fastOff(); });
  // ใส่ธาตุแล้วค่อยให้มันจางเข้ามา
  function fadeIn(el) { $('cstage').append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); return el; }
  // จางหายแล้วเอาออกจากเวที ไม่อย่างนั้นชิ้นที่มองไม่เห็นยังกินที่และดันชิ้นถัดไปไปทางขวา (24 ธ.ค.)
  function fadeOut(el, then) { el.classList.add('off'); el.classList.remove('on'); cinAfter(1700, () => { el.remove(); then(); }); }
  // ฉากที่เป็นตัวอักษรรอให้คลิกหรือแตะก่อนจึงไปต่อ ไม่หายเองตามเวลา (25 ธ.ค. Non บอกว่าตัวอักษรหายเร็วเกินไป)
  // รับคลิกหลังข้อความเริ่มขึ้นแล้วครู่หนึ่ง กันคลิกเบิ้ลข้ามชิ้นที่ยังไม่ได้อ่าน
  function cinWait(go) {
    const c = cin, hint = $('chint');
    cin.adv = null; hint.textContent = ''; hint.classList.remove('ready');
    cin.timer = setTimeout(() => {
      if (cin !== c) return;
      cin.adv = () => { cin.adv = null; hint.textContent = ''; hint.classList.remove('ready'); go(); };
      hint.textContent = 'คลิกหรือแตะเพื่อไปต่อ'; hint.classList.add('ready');
    }, RM ? 150 : 900);
  }

  function cinCard() {
    const sn = cin.sn;
    snd(sn.art || null, 'elegy'); sfx('bell');
    const el = fadeIn(h('div', { class: 'cin-card cin-fade' }, h('div', { class: 'k' }, 'ปีที่ ' + sn.y + ' หลังวันฟ้าดับ'),
      h('div', { class: 't' }, sn.unity ? 'คืนแสงแรกของลักซอนเนีย' : sn.name), sn.unity ? null : h('div', { style: 'color:#a39a88;margin-top:.4rem' }, sn.t)));
    cinWait(() => fadeOut(el, () => cinStage(1)));
  }
  function cinEpi() {
    const paras = (cin.sn.epi || []).slice(); // คำบรรยายฉากจบ (ถ้ามี) อยู่ในบทส่งท้ายแล้ว
    if (!paras.length) return cinStage(2);
    let i = 0;
    const one = () => {
      if (i >= paras.length) return cinStage(2);
      let txt = paras[i++], el;
      // ให้ทั้งชิ้นอยู่ในจอ: ย่อตัวอักษรได้ถึงแปดในสิบ ถ้ายังล้นและมีหลายย่อหน้า แยกย่อหน้าที่เหลือไปเป็นชิ้นถัดไป (24 ธ.ค.)
      for (;;) {
        el = h('div', { class: 'cin-epi cin-fade' }, txt.split('\n\n').map(p => h('p', null, p)));
        $('cstage').append(el);
        if (fitEpi(el)) break;
        const parts = txt.split('\n\n');
        if (parts.length < 2) break;
        const cut = Math.max(1, Math.floor(parts.length / 2));
        el.remove(); paras.splice(i, 0, parts.slice(cut).join('\n\n')); txt = parts.slice(0, cut).join('\n\n');
      }
      fadeIn(el);
      cinWait(() => fadeOut(el, one));
    };
    one();
  }
  function fitEpi(el) {
    const st = $('cstage'), cs = getComputedStyle(st);
    const room = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    el.style.fontSize = '';
    const base = parseFloat(getComputedStyle(el).fontSize);
    let k = 1;
    while (el.scrollHeight > room + 1 && k > .81) { k -= .04; el.style.fontSize = (base * k).toFixed(2) + 'px'; }
    return el.scrollHeight <= room + 1;
  }
  function cinRoll() {
    const items = cin.sn.roll || [], gens = (cin.sn.lin || []).length;
    if (!items.length) return cinStage(3);
    $('cinema').classList.add('dim'); $('chint').textContent = 'กดค้างเพื่อเร่ง';
    const roll = h('div', { class: 'cin-roll' },
      h('div', { class: 'rg' }, 'ทุกสิ่งที่คุณเจอมา', h('small', null, 'ตั้งแต่วันฟ้าดับ')),
      items.map(x => x.kind === 'gen' ? h('div', { class: 'rg' }, x.text, x.sub ? h('small', null, x.sub) : null)
        : h('div', { class: 're' + (x.tier ? ' t-' + x.tier : '') }, h('span', { class: 'y' }, 'ปีที่ ' + x.y), h('span', { class: 'n' }, x.title), x.choice ? h('span', { class: 'c' }, x.choice) : null)),
      h('div', { class: 'rend' }, gens > 1 ? 'ทั้งหมดนี้เกิดขึ้นใน ' + gens + ' ชั่วชีวิต' : 'ทั้งหมดนี้เกิดขึ้นในชีวิตเดียว'));
    const wrap = h('div', { class: 'cin-rollwrap' }, roll);
    $('cstage').append(wrap);
    let y = wrap.clientHeight, last = performance.now();
    const base = RM ? 160 : Math.max(34, Math.min(70, wrap.clientHeight / 16));
    const tick = now => {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      y -= dt * base * (cin.fast ? 7 : 1);
      roll.style.transform = 'translate(-50%,' + y.toFixed(1) + 'px)';
      if (y < -(roll.offsetHeight - wrap.clientHeight * .55)) return cinAfter(600, () => cinStage(3));
      cin.raf = requestAnimationFrame(tick);
    };
    cin.raf = requestAnimationFrame(tick);
  }
  function cinSum() {
    const sn = cin.sn;
    if (!G.silent) snd(null, sn.unity ? 'hope' : 'elegy');
    $('cinema').classList.remove('dim');
    const box = h('div', { class: 'cin-sum cin-fade' }, statusEls(sn),
      h('div', { class: 'cin-act' },
        h('button', { class: 'btn small', onclick: () => { pickPic(sn.d, () => { if (cin && cin.stage === 4) { box.remove(); cinStage(4); } }); } }, loadPic(sn.d) ? 'เปลี่ยนรูปตัวละคร' : 'ใส่รูปตัวละคร'),
        h('button', { class: 'btn small', onclick: () => shotCard(sn) }, 'บันทึกภาพสถานะสุดท้าย')));
    const el = fadeIn(box);
    cinWait(() => fadeOut(el, () => cinStage(5)));
  }
  /* ฉากเทียน (28 ธ.ค. ข้อ 39): เทียนเล่มกลางของคุณติดขึ้นก่อน เทียนของคนที่คุณช่วยไว้ค่อย ๆ ติดตาม
     เรื่องอายุขัยเล่าตรงนี้เป็นอย่างสุดท้าย แล้วเทียนของคุณดับลงก่อนขึ้นชื่อเกม · ชีวิตที่ดื่มยาอายุวัฒนะ เทียนไม่ดับ */
  function cinCandle() {
    const sn = cin.sn, P = sn.p5; if (!P || !G.p5) return cinStage(4);
    $('cinema').classList.remove('lit'); $('cinema').classList.add('dim');
    const T = G.p5.T, n = Math.max(0, P.saved || 0);
    /* เทียนแบบเดียวกับห้องภาวนาบนหน้าแรก (28 ธ.ค.): ห้องเดียวกัน แสงพิกเซลแบบเดียวกัน เริ่มจากห้องมืดทั้งห้อง */
    const host = h('div', { class: 'cchapel' }), say = h('div', { class: 'csay' });
    const stage = h('div', { class: 'cin-candle cin-fade' }, host, say);
    fadeIn(stage);
    const room = G.chapel && G.chapel.room ? G.chapel.room(host) : null;
    const c0 = cin; if (room) c0.room = room;
    const shown = room ? Math.min(n, room.total()) : 0;
    const step = (ms, f) => { cinAfter(ms, () => { if (cin === c0) f(); }); };
    const close = () => fadeOut(stage, () => { if (room) room.destroy(); cinStage(4); });
    /* 28 ธ.ค. 16:32 Non: ฉากนี้ต้องสงบ มีแค่เพลงคลอ ไม่มีเสียงเอฟเฟกต์จนขึ้นชื่อเกม · บอกแค่จำนวนคนที่ช่วยไว้
       แล้วเทียนกลางดับลงพร้อมกับบรรทัดที่เล่าว่าคุณตายอย่างไร (เทียนคือชีวิต) */
    G.quietFx = true; SN.scene(null); snd(null, sn.unity ? 'hope' : 'elegy');
    step(900, () => {
      if (room) room.lightMe();
      step(1400, () => {
        const span = RM ? 300 : Math.min(6500, 500 + shown * 110);
        if (room && shown) room.lightOthers(shown, span);
        step(shown ? span + 700 : 200, () => {
          const line = n > shown ? T.candle_many(n) : T.candle_saved(n);
          /* 28 ธ.ค. 16:42 Non: เว้นช่วงตอนเทียนดับให้นานและสะเทือนใจ มีควันเทียน · บรรทัดความตายขึ้นก่อน
             แล้วเปลวค่อย ๆ หรี่ลงจนดับ ควันลอยขึ้นต่อเป็นสาย ผู้เล่นกดต่อได้เมื่อเทียนดับแล้วเท่านั้น
             จากนั้นข้อความจางหาย ห้องเงียบอยู่กับควันอีกพักหนึ่งก่อนไปหน้าสรุป */
          const tellDeath = () => {
            say.textContent = ''; say.append(...String(P.die || '').split('\n\n').map(x => h('p', null, x))); say.classList.add('on');
            if (P.forever || !room) return cinWait(() => { say.classList.remove('on'); step(1200, close); });
            const fade = RM ? 800 : 5200;
            step(RM ? 300 : 2400, () => {
              room.outMe(fade / 1000); G.silent = true; if (SN.silence) SN.silence(fade);
              step(fade + (RM ? 300 : 1800), () => cinWait(() => { say.classList.remove('on'); step(RM ? 600 : 4200, close); }));
            });
          };
          if (!line) return tellDeath();
          say.textContent = line; say.classList.add('on');
          cinWait(() => { say.classList.remove('on'); step(900, tellDeath); });
        });
      });
    });
  }
  function cinLogo() {
    const sn = cin.sn, live = cin.live;
    G.quietFx = false; G.silent = false; snd(null, 'title'); sfx('swell');
    $('cinema').classList.remove('lit'); $('cinema').classList.add('dim');
    const newLife = () => { $('cinema').classList.add('hidden'); cin = null; startLife(); };
    const leave = then => { $('cinema').classList.add('hidden'); cin = null; if (S && S.phase === 'over') S = null; title(); if (then) then(); };
    const el = h('div', { class: 'cin-logo' }, h('h1', null, h('span', { class: 'ser' }, 'คีรันนา'), h('span', { class: 'ttl' }, 'วันมหาวิปโยค')),
      h('p', { class: 's' }, sn.unity ? 'จากวันฟ้าดับ สู่คืนแสงแรกของลักซอนเนีย' : 'เรื่องของ' + sn.name + ' จบลงในปีที่ ' + sn.y + ' หลังวันฟ้าดับ'),
      live ? h('div', { class: 'row' },
        h('button', { class: 'btn main', onclick: newLife }, 'เกิดใหม่'),
        h('button', { class: 'btn', onclick: () => saveBook(G.lifeBook(S)) }, 'บันทึกประวัติตัวละคร'),
        h('button', { class: 'btn', onclick: chronicle }, 'พงศาวดารผู้รอดชีวิต'),
        h('button', { class: 'btn', onclick: () => { cin = null; S = null; title(); } }, 'หน้าแรก'))
        : h('div', { class: 'row' },
          h('button', { class: 'btn main', onclick: () => leave(chronicle) }, 'กลับไปพงศาวดาร'),
          h('button', { class: 'btn', onclick: () => cinema(sn, true) }, 'ดูฉากปิดอีกครั้ง'),
          h('button', { class: 'btn', onclick: () => leave() }, 'หน้าแรก')));
    $('cstage').append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (live) { S.phase = 'over'; drop(KEY); }
    setTimeout(() => { const b = el.querySelector('.btn.main'); if (b) b.focus({ preventScroll: true }); }, RM ? 50 : 6500);
  }

  /* ---------------------------------------------------------------- พงศาวดารผู้รอดชีวิต: ทุกชีวิตที่จบลงบนเครื่องนี้ */
  function chronicle() {
    const L = META.legacy || [];
    const ST = { done: 'สำเร็จ', lost: 'ปล่อยไป', open: 'ยังไม่สำเร็จ' };
    // พงศาวดารเป็นรายชื่ออย่างเดียว ตั้งแต่ตัดระบบแผนที่ออก (23 ธ.ค.) · สีหน้าชื่อบอกว่าชีวิตจบแบบไหน
    // ปุ่มดูฉากปิดและสถานะสุดท้ายของแต่ละชีวิต (24 ธ.ค.) · รูปที่ใส่ไว้ขึ้นเป็นรูปเล็กข้างชื่อ
    const chronAct = r => { const sn = snapFor(r); return h('div', { class: 'chact' },
      sn ? h('button', { class: 'btn small', onclick: () => { close(); cinema(sn, true); } }, 'ดูฉากปิด') : null,
      h('button', { class: 'btn small', onclick: () => statusModal(r) }, 'สถานะสุดท้าย')); };
    const lis = L.map(r => h('li', { class: r.cause === 'unity' ? 'unity' : r.kind === 'fate' ? 'fate' : 'gone' },
      loadPic(r.d) ? h('img', { class: 'chpic', src: loadPic(r.d), alt: '' }) : null,
      h('small', null, (r.kinN || '') + (r.gen > 1 ? ' · รุ่นที่ ' + r.gen : '') + (r.placeN ? ' · ' + r.placeN : '') + (r.spawnL ? ' · ' + r.spawnL : '')),
      h('div', null, r.name + (r.title ? ' · ' + r.title : '')),
      h('div', { style: 'color:var(--dim)' }, (r.endN || '') + ' · ปีที่ ' + r.endY + ' · ' + G.ageWords(r.ageN != null ? r.ageN : r.age, !!r.ageApprox) + (r.home ? ' · ' + r.home : '')),
      r.dream ? h('div', { style: 'color:var(--dim);font-size:.85rem' }, 'ความปรารถนา: ' + r.dream.n + ' (' + (ST[r.dream.status] || '') + ')') : null,
      h('div', { style: 'color:var(--dim);font-size:.85rem' }, 'เพศ' + (r.sex === 'f' ? 'หญิง' : 'ชาย') + (r.sk && r.sk.length ? ' · ทักษะ: ' + r.sk.join(' · ') : '')),
      r.fam && r.fam.length ? h('div', { style: 'color:var(--dim);font-size:.85rem' }, 'ครอบครัว: ' + r.fam.map(f => f.r + ' ' + f.n + (f.a ? '' : f.t ? ' (ถูกพาตัวไป)' : ' (จากไปแล้ว)')).join(' · '))
        : r.kids && r.kids.length ? h('div', { style: 'color:var(--dim);font-size:.85rem' }, 'ลูก: ' + r.kids.join(' · ')) : null,
      chronAct(r)));
    modal(h('div', { class: 'chron' }, head('พงศาวดารผู้รอดชีวิต'),
      h('p', { style: 'color:var(--dim);font-size:.88rem;margin:.3rem 0' }, L.length ? 'ทุกชีวิตที่จบลงบนเครื่องนี้ อยู่ในโลกเดียวกัน ชีวิตต่อไปของคุณอาจเดินไปเจอบ้าน หลุม หรือเรื่องเล่าที่พวกเขาทิ้งไว้' : 'ยังไม่มีชีวิตไหนจบลงบนเครื่องนี้'),
      L.length ? [h('div', { class: 'legend' }, h('span', null, h('i', { style: 'background:#cf5b4b' }), 'จากไป'), h('span', null, h('i', { style: 'background:var(--mana)' }), 'ชะตาอื่น'), h('span', null, h('i', { style: 'background:var(--gold)' }), 'อยู่ถึงคืนแสงแรก')),
        h('ul', { class: 'log' }, lis)] : null));
  }


  /* ---------------------------------------------------------------- เสียง (js/audio.js) */
  const SN = window.SND || { scene() { }, mood() { }, sfx() { }, cue() { }, set() { }, vol: {} };
  function snd(art, mood) { if (art) SN.scene(art); if (mood) SN.mood(mood); }
  function sfx(n) { if (G.quietFx) return; SN.sfx(n); }
  // ภาพชุดใหม่ (23 ธ.ค.): เทียบด้วยชื่อฉาก ตัดคำนำหน้า n_ กับท้าย _d/_l ออก
  const DREAD_ART = ['smiler', 'smiler_house', 'black_gate'], WAR_ART = ['fortress', 'explosions', 'army', 'battlefield', 'burning_city', 'warlord_raid', 'mad_mage', 'hunters_torches'];
  const HOPE_ART = ['first_light', 'light_valley', 'lamp_street'], WARM_ART = ['stew_valley', 'ranger_camp', 'flute_square', 'hearth_home', 'hearth_b', 'hearth_c', 'ritual_fire', 'town_lamps'];
  const artBase = a => String(G.artFor(S, a) || '').replace(/^n_/, '').replace(/_[dl]$/, '');
  // อารมณ์ของดนตรีในแต่ละอีเวนต์: ดูจากรหัส ป้ายของเรื่อง ภาพฉาก และยุค
  function moodFor(v) {
    const e = G.event(v.id, S) || {}, vb = e.v || [], id = v.id, art = artBase(v.art);
    if (G.pk(S) === 'sea') return 'sea';
    if (/^SM/.test(id) || DREAD_ART.includes(art) || vb.includes('fear') || vb.includes('dark') || vb.includes('sick')) return 'dread';
    if (id === 'A30' || vb.includes('hope') || vb.includes('light') || HOPE_ART.includes(art)) return 'hope';
    if (vb.includes('fight') || vb.includes('army') || vb.includes('beast') || WAR_ART.includes(art)) return 'tension';
    if (/^(DR_|P_|H0)/.test(id) || vb.includes('grief') || vb.includes('dead') || vb.includes('past') || vb.includes('mind')) return 'melancholy';
    if (WARM_ART.includes(art) || vb.includes('home') || vb.includes('culture') || (S.home && G.homeTier(S) >= 2)) return 'warm';
    return S.act <= 2 ? 'melancholy' : 'calm';
  }
  function resultSounds(r) {
    if (S.pendingEnd) { sfx('bad'); setTimeout(() => sfx('heart'), 500); return; }
    if (r.roll) sfx('roll'); else sfx('click');
    const at = r.roll ? 350 : 120;
    setTimeout(() => {
      if (r.tier === 'ok') sfx('ok'); else if (r.tier === 'mix') sfx('mix'); else if (r.tier === 'bad') sfx('bad');
      const ch = r.chips || [];
      if (ch.some(c => c.k === 'hp' && c.d < 0)) setTimeout(() => sfx('hurt'), 250);
      else if (ch.some(c => c.k === 'san' && c.d < 0)) setTimeout(() => sfx('mind'), 250);
      if ((r.notes || []).some(n => /ความปรารถนาสำเร็จ/.test(n))) setTimeout(() => sfx('dream'), 700);
      if ((r.notes || []).some(n => /ลูกคนแรก|ได้ลูก|คลอด/.test(n))) setTimeout(() => sfx('birth'), 700);
    }, at);
  }
  // ปุ่มเสียงมุมขวาบน
  META.audio = Object.assign({ on: true, music: .7, amb: .5, sfx: .8 }, META.audio || {});
  // ตั้งค่าเสียงที่บันทึกก่อน 22 ธ.ค. รอบบ่าย: แถบบรรยากาศที่ยังอยู่ค่าเดิมลดลงมาเป็นค่าใหม่
  if (!META.audio.v2) { if (META.audio.amb >= .7) META.audio.amb = .5; META.audio.v2 = 1; store(MKEY, META); }
  SN.set('on', META.audio.on); for (const k of ['music', 'amb', 'sfx']) SN.set(k, META.audio[k]);
  function sndPanel() {
    const p = $('sndPanel'); p.textContent = '';
    const row = (lab, k) => { const r = h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(META.audio[k]), 'aria-label': lab }); r.oninput = () => { META.audio[k] = +r.value; SN.set(k, +r.value); store(MKEY, META); }; return h('label', null, lab, r); };
    const on = h('input', { type: 'checkbox', 'aria-label': 'เปิดเสียง' }); on.checked = META.audio.on;
    on.onchange = () => { META.audio.on = on.checked; SN.set('on', on.checked); $('sndBtn').classList.toggle('off', !on.checked); store(MKEY, META); };
    p.append(h('label', null, 'เปิดเสียง', on), row('ดนตรี', 'music'), row('บรรยากาศ', 'amb'), row('เอฟเฟกต์', 'sfx'),
      h('div', { class: 'note' }, 'ดนตรีและเสียงทั้งหมดสร้างสดในเกม เสียงจะเริ่มหลังจากแตะหน้าจอหรือกดปุ่มครั้งแรก'));
  }
  /* ขนาดตัวอักษร เล็ก กลาง ใหญ่ (23 ธ.ค. Non สั่ง) จำไว้ในเครื่อง ปรับได้ที่หน้าแรกและปุ่ม ก มุมขวาบน */
  const FS = { s: .88, m: 1, l: 1.18 };
  function applyFs() {
    document.documentElement.style.setProperty('--fs', String(FS[META.fs] || 1));
    document.querySelectorAll('[data-fs]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fs === (META.fs || 'm'))));
  }
  function setFs(k) {
    if (!FS[k]) return; META.fs = k; store(MKEY, META); applyFs();
    if (S && !$('play').classList.contains('hidden')) render();
  }
  document.querySelectorAll('[data-fs]').forEach(b => { b.onclick = e => { e.stopPropagation(); setFs(b.dataset.fs); }; });
  $('fsBtn').onclick = e => { e.stopPropagation(); $('sndPanel').classList.add('hidden'); $('fsPanel').classList.toggle('hidden'); };
  applyFs();
  $('sndBtn').classList.toggle('off', !META.audio.on);
  $('sndBtn').onclick = e => { e.stopPropagation(); $('fsPanel').classList.add('hidden'); const p = $('sndPanel'); if (p.classList.contains('hidden')) sndPanel(); p.classList.toggle('hidden'); };
  document.addEventListener('click', e => { if (!e.target.closest('#snd')) { $('sndPanel').classList.add('hidden'); $('fsPanel').classList.add('hidden'); } });

  /* ---------------------------------------------------------------- บทนำ (22 ธ.ค. ตามที่ Non สั่ง)
     ชื่อคนนับล้านร่วงลงมาเหมือนหิมะ ฟ้ามืดลง ชื่อดับทีละชื่อ จนเหลือชื่อเดียวคือตัวละครของรอบนี้ */
  let itro = null;
  function namePool() {
    const kinW = G.KIN_W || { rimmen: 1 }, kins = Object.keys(kinW), tot = kins.reduce((a, k) => a + kinW[k], 0);
    const spots = []; for (const k in G.PLACES) for (const sp of G.PLACES[k].spawns || []) spots.push(sp.l);
    return () => {
      let r = Math.random() * tot, kin = kins[0]; for (const k of kins) { r -= kinW[k]; if (r <= 0) { kin = k; break; } }
      const N = G.NAMES[kin] || G.NAMES.rimmen, L = Math.random() < .5 ? N.m : N.f;
      return { n: L[Math.floor(Math.random() * L.length)], k: G.KINS[kin] ? G.KINS[kin].n : '', l: spots[Math.floor(Math.random() * spots.length)] || '' };
    };
  }
  function intro(s, full, done) {
    const fall = $('ifall'), mid = $('icenter'), root = $('intro');
    fall.textContent = ''; mid.textContent = ''; root.classList.remove('dark');
    show('intro');
    const T = [], at = (ms, f) => T.push(setTimeout(f, RM ? Math.min(ms, 400) : ms));
    let spawn = null;
    const finish = () => { if (!itro) return; T.forEach(clearTimeout); clearInterval(spawn); itro = null; SN.cue('crowdOut'); if (full) { META.introSeen = 1; store(MKEY, META); } done(); };
    itro = { finish };
    const next = namePool(), names = [];
    const drop1 = (big) => {
      const p = next(), dur = 9 + Math.random() * 8, depth = Math.random();
      const el = h('div', { class: 'nm', style: 'left:' + (2 + Math.random() * 92).toFixed(1) + '%;font-size:' + (.7 + depth * .75).toFixed(2) + 'rem;opacity:' + (.16 + depth * .58).toFixed(2) + ';animation:ifall ' + dur.toFixed(1) + 's linear forwards' }, p.n, h('small', null, p.k + (p.l ? ' · ' + p.l : '')));
      fall.append(el); names.push(el); setTimeout(() => el.remove(), dur * 1000 + 200);
    };
    const line = (txt, ms, out) => { const el = h('div', { class: 'iline' }, txt); mid.append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); if (out) at(out, () => el.classList.remove('on')); return el; };
    const me = () => {
      mid.textContent = '';
      const K = s.pc.blood && G.BLOOD[s.pc.blood] ? G.BLOOD[s.pc.blood].n : G.KINS[s.pc.kin].n;
      const el = h('div', { class: 'ime' }, h('b', null, s.pc.name), h('small', null, K + ' · ' + G.realmText(s, s.spawnL)), h('p', null, 'หนึ่งในล้านผู้คนที่ต้องเอาชีวิตรอด นี่คือจุดจบของคุณ'));
      mid.append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); sfx('bell');
    };
    SN.scene('k01_day0_last_light'); SN.mood(null); SN.cue('crowd');
    if (full) {
      line('เช้าวันนั้นเหมือนทุกเช้า', 0, 4200);
      at(4500, () => { let rate = 340; const go = () => { drop1(); rate = Math.max(120, rate * .95); spawn = setTimeout(go, rate); }; go(); });
      at(19000, () => { root.classList.add('dark'); SN.cue('crowdOut'); SN.mood('dread'); sfx('swell'); });
      at(23000, () => { clearTimeout(spawn); spawn = null; for (const el of fall.children) setTimeout(() => el.classList.add('out'), Math.random() * 6000); });
      at(30500, me);
      at(36500, () => { mid.textContent = ''; const L = h('div', { class: 'ilogo' }, h('h1', null, h('span', { class: 'ser' }, 'คีรันนา'), h('span', { class: 'ttl' }, 'วันมหาวิปโยค'))); mid.append(L); SN.mood('title'); requestAnimationFrame(() => requestAnimationFrame(() => L.classList.add('on'))); });
      at(43500, finish);
    } else {
      let n = 0; const go = () => { drop1(); if (++n < 60) spawn = setTimeout(go, 40); }; go();
      at(1600, () => { root.classList.add('dark'); for (const el of fall.children) setTimeout(() => el.classList.add('out'), Math.random() * 1400); SN.cue('crowdOut'); });
      at(3000, me);
      at(7500, finish);
    }
  }
  function introSkip() { if (itro) itro.finish(); }
  $('iSkip').onclick = e => { e.stopPropagation(); introSkip(); };

  /* ---------------------------------------------------------------- แป้นพิมพ์ */
  document.addEventListener('keydown', e => {
    if (!$('intro').classList.contains('hidden')) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); introSkip(); } return; }
    if (!$('cinema').classList.contains('hidden') && $('modal').classList.contains('hidden')) {
      if (e.key === 'Escape') { e.preventDefault(); return cinSkip(); }
      if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && cin && cin.stage >= 4) return; e.preventDefault(); if (cin && cin.stage === 2) { cin.fast = true; return; } return cinAdv(); }
      return;
    }
    if (e.key === 'Escape') return close();
    if (!$('modal').classList.contains('hidden') || $('play').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (S && S.phase === 'event' && /^[1-9]$/.test(e.key)) {
      const b = document.querySelectorAll('.choice')[+e.key - 1]; if (b) b.click();
    }
  });

  /* ชื่อคนในเรื่อง: ข้อความเกมเขียนคำเรียกไว้หน้าชื่อเป็น {แม่} ฟาเอลา
     24 ธ.ค. Non สั่งให้เอาป้ายคำเรียกออกเพราะทำให้อ่านติดขัด หน้าจอจึงลบ {…} ทิ้งแล้วห่อชื่อที่ตามมาไว้
     ชี้เมาส์ที่ชื่อค้างไว้ 0.3 วินาที (บนมือถือแตะที่ชื่อ) จึงขึ้นกล่องบอกว่าคนนั้นเป็นอะไรกับตัวละคร
     ดูทุกข้อความที่เพิ่มเข้าหน้าเว็บ รวมถึงกล่องคำอธิบาย บทนำ และฉากจบ */
  const NTAG = /\{([^{}\u0000-\u007f][^{}]{0,40})\} ?/g;
  function knownNames() {
    const L = new Set();
    const s = S;
    if (s) {
      (s.comps || []).forEach(c => c && c.name && L.add(c.name));
      Object.values(s.npc || {}).forEach(n => n && n.name && L.add(n.name));
      (s.lineage || []).forEach(x => x && x.name && L.add(x.name));
      if (s.pc && s.pc.name) L.add(s.pc.name);
      if (s.inh && s.inh.from) L.add(s.inh.from);
    }
    for (const k in (G.NAMES || {})) for (const x of ['m', 'f']) (G.NAMES[k][x] || []).forEach(n => L.add(n));
    return [...L].sort((a, b) => b.length - a.length);
  }
  function nameTip(rel, name) {
    const s = S, c = s && (s.comps || []).find(x => x.name === name);
    const r = c ? c.rel : rel;
    const hd = (G.KINREL || []).concat(G.KINREL2 || []).includes(r) ? r + 'ของคุณ' : r;
    let bd = '';
    if (c) bd = 'อายุ ' + c.age + ' ปี' + (c.alive ? '' : c.how === 'taken' ? ' · ถูกพาตัวไป' : ' · จากไปแล้ว');
    return { hd, bd };
  }
  function tagText(node) {
    const t = node.nodeValue; if (!t || t.indexOf('{') < 0) return;
    const p = node.parentNode; if (!p) return;
    const tn = p.nodeName;
    if (tn === 'SCRIPT' || tn === 'STYLE' || tn === 'TEXTAREA') return;
    if (tn === 'OPTION' || tn === 'TITLE' || (p.classList && p.classList.contains('nname'))) { const u = t.replace(NTAG, ''); if (u !== t) node.nodeValue = u; return; }
    NTAG.lastIndex = 0; if (!NTAG.test(t)) return; NTAG.lastIndex = 0;
    const names = knownNames();
    const f = document.createDocumentFragment(); let last = 0, m;
    while ((m = NTAG.exec(t))) {
      if (m.index > last) f.append(t.slice(last, m.index));
      const at = m.index + m[0].length, nm = names.find(n => t.startsWith(n, at));
      if (nm) {
        const q = nameTip(m[1], nm);
        const sp = document.createElement('span'); sp.className = 'nname'; sp.textContent = nm;
        sp.setAttribute('data-tiph', q.hd); if (q.bd) sp.setAttribute('data-tip', q.bd); sp.setAttribute('data-delay', '300');
        f.append(sp); last = at + nm.length; NTAG.lastIndex = last;
      } else last = at;
    }
    if (last < t.length) f.append(t.slice(last));
    p.replaceChild(f, node);
  }
  function tagTree(root) {
    if (root.nodeType === 3) return tagText(root);
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.indexOf('{') >= 0) L.push(n);
    L.forEach(tagText);
  }
  G.tagTree = tagTree;
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') tagText(m.target); else m.addedNodes.forEach(tagTree); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  tagTree(document.body);

  /* ---------------------------------------------------------------- หลังบ้านทดสอบ (ข้อ 42) */
  // กด Ctrl+Shift+D หรือเปิดด้วย #test · ใช้ได้เฉพาะไฟล์ในเครื่องหรือแอป exe · ทุกอย่างที่ทำในโหมดนี้ไม่บันทึกลงเซฟ
  if (DEVOK) {
    const ERAS = [['วันฟ้าดับ', 0], ['หน้าหนาวแรก', 20], ['สงคราม', 100], ['หลังสงคราม', 400], ['ยุคล่ามนุษย์', 640], ['ศาสดา', 720], ['แสงแรก', 744]];
    const FOE_N = { mon: 'สัตว์ร้าย', band: 'โจร', tribe: 'ฝูงปล้นเผ่าอื่น', w0: 'คนของขุนศึก', st: 'คนอดอยาก', sm: 'ผู้แสยะยิ้ม', hunt: 'คนล่ามนุษย์', amb: 'ถูกดักทาง', rob: 'ปล้นร้าน', qhunt: 'งานล่าสัตว์', qreclaim: 'งานทวงของ' };
    const newOf = kin => { let sd = (Math.random() * 1e9) >>> 0, x; for (let i = 0; i < 600; i++) { x = G.newLife(sd + i, META, {}); if (!kin || x.pc.kin === kin) break; } G.begin(x); return x; };
    const setT = (s, t) => { s.t = t; s.act = G.actAt(t); s.act3 = G.act3(t); if (G.KINS[s.pc.kin] && t > 0) { const yrs = Math.floor(t / 12); s.pc.age = Math.max(s.pc.age, (G.adultAge ? G.adultAge(s) : 16) + Math.min(yrs, 30)); } };
    const go = () => { show('play'); render(); window.scrollTo({ top: 0 }); };
    let box = null;
    const mk = () => {
      box = h('div', { id: 'devbox', style: 'position:fixed;right:8px;top:8px;z-index:99999;width:300px;max-height:92vh;overflow:auto;background:#141016;color:#e8dcc4;border:2px solid #6b5a3e;padding:10px;font:13px/1.45 sans-serif' });
      const kinSel = h('select', { style: 'width:100%' }, [h('option', { value: '' }, 'เผ่าสุ่ม')].concat(Object.keys(G.KINS).map(k => h('option', { value: k }, G.KINS[k].n))));
      const foeSel = h('select', { style: 'width:100%' }, Object.keys(G.COMBAT ? G.COMBAT.ROSTER : {}).map(k => h('option', { value: k }, FOE_N[k] || k)));
      const endSel = h('select', { style: 'width:100%' }, Object.keys(G.FATE_STORY || {}).map(k => h('option', { value: 'f:' + k }, 'ชะตา · ' + ((G.FATES && G.FATES[k] && G.FATES[k].t) || k))).concat(Object.keys(G.CAUSES).map(k => h('option', { value: 'c:' + k }, 'ตาย · ' + ((G.CAUSES[k] && G.CAUSES[k].t) || k)))));
      /* ตัวเลือกฉากปิด (28 ธ.ค. หน้าจำลองฉากปิด): จำนวนคนที่ช่วยไว้ ยาอายุวัฒนะ และเริ่มดูจากฉากไหน */
      const savedIn = h('input', { type: 'number', min: '0', max: '999', value: '', placeholder: 'ตามจริง', style: 'width:70px' });
      const foreverIn = h('input', { type: 'checkbox' });
      const fromSel = h('select', null, ['การ์ดจุดจบ', 'เรื่องหลังจากนั้น', 'รายชื่อคนข้างกาย', 'ฉากเทียน', 'สรุปชีวิต', 'ชื่อเกม'].map((t, i) => h('option', { value: String(i) }, t)));
      const endOpt = h('div', { style: 'font-size:12px;margin:3px 0' }, h('label', null, 'คนที่ช่วยไว้ ', savedIn), ' ', h('label', null, foreverIn, ' ยาอายุวัฒนะ'), h('div', null, h('label', null, 'เริ่มดูที่ ', fromSel)));
      const endPrep = () => {
        if (G.p5 && !G.p5.snap0) G.p5.snap0 = G.p5.snap;
        if (G.p5) G.p5.snap = st => { const r = G.p5.snap0(st); if (savedIn.value !== '') r.saved = Math.max(0, +savedIn.value || 0); if (foreverIn.checked) { r.forever = true; r.die = G.p5.T.candle_forever; } return r; };
        G.cinFrom = +fromSel.value || 0;
      };
      const B = (t, f) => h('button', { class: 'btn', style: 'margin:2px 2px 2px 0;padding:4px 8px;font-size:12px', onclick: () => { try { f(); } catch (e) { console.error(e); alertLine(String(e)); } } }, t);
      const msg = h('div', { style: 'color:#c9a35c;min-height:1.4em' });
      const alertLine = t => { msg.textContent = t; };
      const need = () => { if (!S || !S.pc) { TESTRUN = true; S = newOf(kinSel.value); } return S; };
      box.append(
        h('b', null, 'หลังบ้านทดสอบ'), h('div', { style: 'opacity:.7;font-size:11px' }, 'ไม่บันทึกเซฟระหว่างทดสอบ · ปิดด้วย Ctrl+Shift+D'), B('ซ่อนแผง (เปิดอีกครั้งที่ปุ่มมุมซ้ายล่าง)', () => toggle()), msg,
        h('div', null, 'ตัวละคร'), kinSel, B('สร้างตัวละครใหม่', () => { TESTRUN = true; S = newOf(kinSel.value); go(); alertLine(S.pc.name + ' เผ่า' + G.KINS[S.pc.kin].n); }),
        h('div', { style: 'margin-top:6px' }, 'กระโดดไปช่วงเวลา (แสง เสียง เอฟเฟกต์)'), h('div', null, ERAS.map(([n, t]) => B(n, () => { const s = need(); TESTRUN = true; setT(s, t); s.phase = 'event'; G.next(s); go(); alertLine('เดือน ' + t + ' · ' + (G.era ? G.era.phaseOf(s) : '')); }))),
        h('div', null, [B('เปิดไฟฉาย', () => G.era && G.era.force('on')), B('ข้ามความมืด', () => G.era && G.era.force('skipdark')), B('เงาคนผ่าน', () => G.era && G.era.force('shadow'))]),
        h('div', { style: 'margin-top:6px' }, 'หน้าต่อสู้'), foeSel, B('เริ่มการต่อสู้', () => { const s = need(); TESTRUN = true; s.fight = null; s.fightQ = { kind: foeSel.value === 'rob' ? 'rob' : foeSel.value === 'qhunt' || foeSel.value === 'qreclaim' ? 'quest' : 'amb', key: foeSel.value }; s.cur = 'WFIGHT'; s.phase = 'event'; s.fromSched = true; go(); }),
        h('div', { style: 'margin-top:6px' }, 'ฉากปิด'), endSel, endOpt, B('ไปฉากปิด', () => { const s = need(); TESTRUN = true; endPrep(); const v = endSel.value; if (v.startsWith('f:') && s.t < 744) setT(s, 744); s.pendingEnd = v.startsWith('f:') ? { fate: v.slice(2) } : { cause: v.slice(2) }; G.proceed(s); if (s.phase === 'ending') ending(); else { go(); alertLine('เกมเปลี่ยนจุดจบนี้เป็นอย่างอื่น'); } }),
        h('div', { style: 'margin-top:6px' }, 'ตัวช่วย'), h('div', null, [
          B('ของเต็ม', () => { const s = need(); for (const k of ['food', 'fuel', 'med', 'candle', 'salv']) s.res[k] = (s.res[k] || 0) + 20; render(); }),
          B('เลือดสติเต็ม', () => { const s = need(); s.pc.hp = s.pc.hpMax; s.pc.san = s.pc.sanMax; render(); }),
          B('บทเรียน +5', () => { const s = need(); s.lessons = (s.lessons || 0) + 5; render(); }),
          B('ไปพักทบทวน', () => { const s = need(); s.cur = 'Y'; s.phase = 'event'; go(); }),
          B('กลับหน้าแรก', () => { TESTRUN = false; title(); })])
      );
      document.body.appendChild(box);
    };
    let tab = null;
    const toggle = () => { if (box) { box.remove(); box = null; if (window.WMVY_DEVOK === true && !tab) { tab = h('button', { class: 'btn small', style: 'position:fixed;left:8px;bottom:8px;z-index:99999', onclick: () => { tab.remove(); tab = null; mk(); } }, 'หลังบ้าน'); document.body.appendChild(tab); } } else mk(); };
    window.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) { e.preventDefault(); toggle(); } });
    if (/#test\b/.test(location.hash) || window.WMVY_DEVOK === true) setTimeout(mk, 300);
    G.devPanel = { open: () => box || mk(), close: () => box && toggle() };
  }

  if (PREVIEW) {
    S = G.newLife((Math.random() * 4294967296) >>> 0, META, {}); G.begin(S);
    S.t = 744; S.act = G.actAt(744); S.act3 = 3; S.flags.followers = 1; if (G.pk(S) === 'sea') S.place = 'capital';
    S.sched = []; S.cur = 'A30'; S.phase = 'event'; S.fromSched = true;
    S.heirIntro = 'โหมดดูฉาก: นี่คือฉากคืนแสงแรกในลักซอนเนียจากแท็บบทฉากแสงแรก ตัวละครสุ่มใหม่ทุกครั้งที่เปิดลิงก์ และโหมดนี้ไม่บันทึกอะไรลงเครื่อง';
    show('play'); render();
  } else title();
})();
