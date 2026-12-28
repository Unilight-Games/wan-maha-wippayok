/* วันมหาวิปโยค : ห้องภาวนาแสงเทียนบนหน้าแรก (23 ธ.ค. 2026 Non สั่ง)
   วาดบนแคนวาส 320 x 180 แล้วขยายแบบพิกเซล: ชั้นห้องมืด ชั้นห้องสว่างที่โชว์เฉพาะตรงที่เทียนยังส่องถึง แล้ววาดเปลวทีละเล่ม
   เปลววูบไหวแบบพิกเซล (เปลี่ยนรูปราวสิบสองครั้งต่อวินาที) · กดเกิดใหม่แล้วเทียนดับไล่จากขอบเข้ามาหาแท่นกลาง
   มีควันลอยขึ้นจากไส้ที่เพิ่งดับ และเสียงเทียนดับ ก่อนเข้าหน้าตัวละครราวสามวินาที (กดอีกครั้งเพื่อข้าม)
   ตำแหน่งเทียนอยู่ใน js/data_chapel.js */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  /* ห้องหนึ่งห้องคือแคนวาสหนึ่งใบ หน้าแรกใช้ห้องหนึ่ง ฉากเทียนตอนจบเกมใช้อีกห้อง (28 ธ.ค. Non สั่งให้เทียนตอนจบเป็นแบบเดียวกับหน้าแรก) */
  function Room() {
  const T = {};
  let cv = null, cx = null, lm = null, lmx = null, comp = null, compx = null, imgL = null, imgD = null, ready = 0;
  let cand = [], smoke = [], raf = 0, last = 0, tick = 0, mode = 'idle', t0 = 0, done = null, skipFn = null, timers = [];
  const W = 320, H = 180;
  const R = Math.random;

  function make(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function build() {
    const D = G.CHAPEL; if (!D) return;
    cand = D.c.map(([x, y, w, h, r, k, g], i) => ({ x, y, w, h, r, k, g, i, ph: R() * 6.28, sp: 4 + R() * 5, f: 1, lvl: 1, out: null, sway: 0, hgt: 0 }));
  }
  T.mount = function (host, dark) {
    if (cv || !host || !G.CHAPEL) return;
    build(); if (dark) { mode = 'dark'; for (const c of cand) c.lvl = 0; }
    cv = make(W, H); cv.className = 'chapel px'; cv.setAttribute('aria-hidden', 'true'); cx = cv.getContext('2d');
    lm = make(W, H); lmx = lm.getContext('2d'); comp = make(W, H); compx = comp.getContext('2d');
    imgL = new Image(); imgD = new Image();
    const ok = () => { if (++ready === 2) { host.classList.add('chapel-on'); start(); } };
    imgL.onload = ok; imgD.onload = ok;
    imgL.src = 'assets/scenes/n_chapel_lit.png'; imgD.src = 'assets/scenes/n_chapel_dark.png';
    host.insertBefore(cv, host.firstChild);
    vis = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener('visibilitychange', vis);
  };
  let vis = null;

  // ค่าวูบไหวของแต่ละเล่ม เปลี่ยนเป็นจังหวะเหมือนภาพพิกเซล
  function flick(c, t) {
    const a = Math.sin(t * c.sp + c.ph) * .5 + Math.sin(t * c.sp * 2.3 + c.ph * 1.7) * .3 + (R() - .5) * .35;
    return Math.max(.55, Math.min(1.1, .86 + a * .16));
  }
  function frame(ts) {
    if (T.gone && cv && !cv.isConnected) { raf = 0; T.destroy(); return; }
    raf = requestAnimationFrame(frame);
    if (!last) last = ts;
    const dt = Math.min(.1, (ts - last) / 1000); last = ts;
    const t = ts / 1000;
    tick += dt;
    const step = tick >= 1 / 12; if (step) tick = 0;
    // เทียนที่กำลังดับหรือกำลังจุดใหม่
    const now = mode === 'idle' ? 0 : (performance.now() - t0) / 1000;
    for (const c of cand) {
      if (step && !RM.matches) { c.f = flick(c, t); c.sway = R() < .08 ? (R() < .5 ? -1 : 1) : 0; c.hgt = R() < .15 ? 1 : 0; }
      if (mode === 'out' && c.out != null && now >= c.out && c.lvl > 0) {
        const was = c.lvl; c.lvl = Math.max(0, 1 - (now - c.out) / .14);
        if (was > 0 && c.lvl === 0) puff(c);
      }
      if (mode === 'in' && c.out != null && now >= c.out && c.lvl < 1) c.lvl = Math.min(1, (now - c.out) / .35);
      if (c.go != null) { const k = (performance.now() - c.go) / 1000; if (c.to > 0 && c.lvl < 1) c.lvl = Math.min(1, k / .5); else if (c.to === 0 && c.lvl > 0) { const q = Math.max(0, 1 - k / (c.dur || 2.6)); c.lvl = c.dur > 3 ? q * q : q; if (c.lvl < .35 && c.dur > 3 && !c.wisp) c.wisp = performance.now() + 6500; if (c.lvl === 0) { puff(c); c.go = null; } } else c.go = null; }
    }
    // สายควันจากไส้เทียนที่ค่อย ๆ ดับ (ฉากเทียนตอนจบ) ลอยขึ้นช้า ๆ เป็นเส้นบาง แล้วจางหายไปเอง
    if (!RM.matches) for (const c of cand) if (c.wisp) {
      const left = (c.wisp - performance.now()) / 1000;
      if (left <= 0) { c.wisp = 0; continue; }
      if (R() < .05 + left * .012) { const L = 2.2 + R() * 1.6; smoke.push({ x: c.x + (R() - .5) * .6, y: c.y - 1 - (c.lvl > 0 ? 2 : 0), vy: 4 + R() * 3.5, life: L, max: L, ph: R() * 6, age: 0, curl: .4 + R() * .5, a: .28 + R() * .14 }); }
    }
    if (!step && (mode === 'idle' || mode === 'dark' || mode === 'end') && !smoke.length) return; // ภาพนิ่งระหว่างจังหวะ ไม่ต้องวาดซ้ำ
    draw(dt);
  }
  function draw(dt) {
    // แผนที่แสง: วงแสงของเทียนทุกเล่มที่ยังติด รวมกันแบบบวก
    lmx.globalCompositeOperation = 'source-over'; lmx.clearRect(0, 0, W, H); lmx.globalCompositeOperation = 'lighter';
    for (const c of cand) {
      if (c.lvl <= 0) continue;
      const rr = c.r * 1.9 * (.92 + c.f * .08), a = Math.min(1, (.35 + c.k * 2.2) * c.lvl * (.8 + c.f * .2));
      const g = lmx.createRadialGradient(c.x, c.y - 1, 0, c.x, c.y - 1, rr);
      g.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(3) + ')'); g.addColorStop(.45, 'rgba(255,255,255,' + (a * .45).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      lmx.fillStyle = g; lmx.fillRect(c.x - rr, c.y - 1 - rr, rr * 2, rr * 2);
    }
    compx.globalCompositeOperation = 'source-over'; compx.clearRect(0, 0, W, H); compx.drawImage(imgL, 0, 0);
    compx.globalCompositeOperation = 'destination-in'; compx.drawImage(lm, 0, 0); compx.globalCompositeOperation = 'source-over';
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
    cx.drawImage(imgD, 0, 0); cx.drawImage(comp, 0, 0);
    // เปลวเทียน
    for (const c of cand) {
      if (c.lvl <= 0) continue;
      const big = c.w > 1, x0 = Math.round(c.x - c.w / 2) + c.sway, y = c.y;
      const hgt = Math.max(1, Math.round(((big ? 3 : 2) + c.hgt) * Math.min(1, c.lvl * 1.4) * (c.f > .7 ? 1 : .7)));
      for (let j = 0; j < hgt; j++) {
        cx.fillStyle = j === hgt - 1 && hgt > 1 ? (c.f > 1 ? '#fff6d0' : '#ffe08a') : j === 0 ? '#f08a2a' : '#ffc350';
        cx.fillRect(x0, y - 1 - j, c.w, 1);
      }
      // แสงจาง ๆ รอบเปลว
      cx.globalAlpha = .22 * c.lvl * c.f; cx.fillStyle = '#ffb04a'; cx.fillRect(x0 - 1, y - 1 - hgt, c.w + 2, hgt + 1); cx.globalAlpha = 1;
    }
    // ควันจากไส้ที่เพิ่งดับ
    for (let i = smoke.length - 1; i >= 0; i--) {
      const p = smoke[i]; p.life -= dt; if (p.life <= 0) { smoke.splice(i, 1); continue; }
      p.age += dt; p.y -= p.vy * dt; p.x += p.curl ? Math.sin(p.age * 1.3 + p.ph) * (1.2 + p.age * 1.1 * p.curl) * dt : Math.sin(p.age * 3 + p.ph) * .25;
      cx.globalAlpha = Math.max(0, p.life / p.max) * (p.a || .55); cx.fillStyle = '#8a8694'; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    cx.globalAlpha = 1;
  }
  function puff(c) {
    if (RM.matches) return;
    const n = c.w > 1 ? 7 : 3 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) { const L = .9 + R() * .9; smoke.push({ x: c.x + (R() - .5), y: c.y - 1 - k * .7, vy: 5 + R() * 6, life: L, max: L, ph: R() * 6, age: 0 }); }
  }
  function start() { if (!raf && cv && ready === 2) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  T.pause = stop; T.resume = start;
  T.busy = () => mode === 'out';

  /* เทียนดับทั้งห้อง: ไล่จากขอบซ้ายขวาเข้าหาแท่นกลาง เล่มใหญ่บนแท่นดับเป็นเล่มสุดท้าย แล้วเรียก cb
     คืนค่า false ถ้ายังไม่พร้อม (เช่นภาพยังโหลดไม่เสร็จ) ให้ผู้เรียกไปต่อทันที */
  T.blowOut = function (cb, sfx) {
    if (!cv || ready !== 2 || mode === 'out') return false;
    mode = 'out'; t0 = performance.now(); done = cb; start();
    const quick = RM.matches, span = quick ? .5 : 1.45;
    const bigs = cand.filter(c => c.g === 'altar' && c.w > 1).sort((a, b) => Math.abs(b.x - 160) - Math.abs(a.x - 160));
    for (const c of cand) {
      if (bigs.includes(c)) continue;
      const d = Math.min(1, Math.abs(c.x - 160) / 160 + (c.g === 'hang' || c.g === 'niche' ? .15 : 0));
      c.out = .12 + (1 - d) * span + R() * (quick ? .1 : .3);
    }
    const endSmall = Math.max(...cand.filter(c => !bigs.includes(c)).map(c => c.out));
    bigs.forEach((c, i) => { c.out = endSmall + (quick ? .15 : .45) + i * (quick ? .08 : .32); });
    const endAll = Math.max(...bigs.map(c => c.out), endSmall) + .14;
    // เสียง: ลมหายใจหนึ่งครั้ง เสียงเทียนดับเป็นระลอก และเล่มใหญ่ทีละเล่ม
    if (sfx) {
      sfx('blow');
      const waves = quick ? 3 : 9;
      for (let k = 0; k < waves; k++) timers.push(setTimeout(() => sfx('snuff'), (0.18 + k * (endSmall - .2) / waves + R() * .08) * 1000));
      bigs.forEach(c => timers.push(setTimeout(() => sfx('snuffbig'), c.out * 1000)));
    }
    const finish = () => { timers.forEach(clearTimeout); timers = []; if (mode !== 'out') return; mode = 'dark'; const f = done; done = null; skipFn = null; setTimeout(stop, 50); if (f) f(); };
    timers.push(setTimeout(finish, (endAll + (quick ? .3 : .8)) * 1000));
    skipFn = () => { for (const c of cand) c.lvl = 0; smoke = []; draw(0); finish(); };
    return true;
  };
  T.skip = () => { if (skipFn) skipFn(); };
  // กลับมาหน้าแรกอีกครั้ง: จุดเทียนใหม่ทีละเล่มจากแท่นกลางออกไปหาขอบ
  T.relight = function () {
    if (!cv) return;
    timers.forEach(clearTimeout); timers = []; done = null; skipFn = null;
    if (mode === 'idle') { start(); return; }
    mode = 'in'; t0 = performance.now(); smoke = [];
    for (const c of cand) { c.lvl = 0; c.out = RM.matches ? 0 : Math.min(1, Math.abs(c.x - 160) / 160) * 1.1 + R() * .35; }
    timers.push(setTimeout(() => { if (mode === 'in') { mode = 'idle'; for (const c of cand) { c.lvl = 1; c.out = null; } } }, 1800));
    start();
  };

  /* ฉากเทียนตอนจบ: ห้องมืดทั้งห้อง เทียนเล่มใหญ่กลางแท่นคือเทียนของคุณ
     เทียนของคนที่คุณช่วยไว้ติดไล่จากแท่นออกไปหาขอบห้อง แล้วเทียนของคุณค่อย ๆ ดับเหลือแค่ควัน */
  const order = () => cand.map(c => c).sort((a, b) => (a === me() ? -1 : b === me() ? 1 : (Math.hypot(a.x - 160, (a.y - 92) * 1.6) - Math.hypot(b.x - 160, (b.y - 92) * 1.6))));
  let ME = null; const me = () => ME || (ME = cand.reduce((m, c) => (c.w > 1 && c.g === 'altar' && (!m || c.h > m.h) ? c : m), null));
  T.total = () => cand.length - 1;
  T.lightMe = () => { const c = me(); if (!c) return; mode = 'end'; c.to = 1; c.go = performance.now(); start(); };
  T.lightOthers = (n, ms, each) => {
    const L = order().slice(1, 1 + n); if (!L.length) return 0;
    const gap = RM.matches ? 0 : ms / L.length;
    L.forEach((c, i) => timers.push(setTimeout(() => { c.to = 1; c.go = performance.now(); start(); if (each) each(i); }, i * gap)));
    return L.length;
  };
  T.outMe = (dur) => { const c = me(); if (!c) return; c.to = 0; c.dur = dur || 2.6; c.go = performance.now(); start(); };
  T.destroy = () => { timers.forEach(clearTimeout); timers = []; stop(); if (vis) document.removeEventListener('visibilitychange', vis); if (cv && cv.parentNode) cv.parentNode.removeChild(cv); cv = null; };
  return T;
  }
  const main = G.chapel = Room();
  main.room = (host) => { const r = Room(); r.gone = true; r.mount(host, true); return r; };
})(typeof window !== 'undefined' ? (window.G = window.G || {}) : (globalThis.G = globalThis.G || {}));
