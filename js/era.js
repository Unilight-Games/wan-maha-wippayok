/* คีรันนา วันมหาวิปโยค : แสง เงา และเสียงตามช่วงเวลาของเรื่อง (ข้อ 38 ใน 43 ข้อ ที่ Non สั่ง 27 ธ.ค. 2026 · ทำ 28 ธ.ค.)
   ช่วงของแสงอิงเดือนหลังวันฟ้าดับ (s.t) ตาม G.actAt และคืนที่ทั้งทวีประเบิด (เดือน 624)
   dark    เดือน 0-11   วันที่ฟ้าดับ: ขอบจอมืดลงจนสนิทใน 20 วินาที แล้วต้องเขย่าเมาส์หรือโทรศัพท์จึงเปิดไฟฉายได้ ไฟฉายตามเมาส์
   winter  เดือน 12-59  หน้าหนาวสี่ปี: ฟ้าสว่างขึ้นเล็กน้อยเป็นสีฟ้าหม่น หิมะโปรย แสงเปลี่ยนเป็นเชิงเทียน
   war     เดือน 60-359 สงครามแห่งความอดอยาก: หิมะหยุด ทุกห้าถึงสิบนาทีมีเสียงปืน เสียงต่อสู้ หรือเงาคนผ่านแสง
           ติดไข้มานา: เสียงย่ำเท้าไกล ๆ เสียงกระซิบข้างหู เสียงหัวใจ (ไม่เกิดกับคนที่สู้เป็น คนที่ไข้มานาไม่จับ หรือคนใจกล้า)
   quiet   เดือน 360-623 หลังสงคราม: ฟ้าสว่างขึ้นอีก เงียบ มีแต่ลมกับใบไม้ จิ้งหรีดริมบึง หรือเสียงทะเล ตามถิ่น
   hunt    เดือน 624-707 หลังคืนที่ทั้งทวีประเบิด (ผมเสนอ): ขอบล่างของจอมีแสงถ่านแดงเรื่อ เสียงครืนไกล ๆ มนุษย์ได้ยินเขาสัตว์ของพวกที่ไล่ล่า
   prophet เดือน 708-743 ศาสดาสีชาด (ผมเสนอ): ขอบจออุ่นเป็นสีชาด ความมืดเหลือน้อย
   light   เดือน 744 ขึ้นไป จันทรศักราช (ผมเสนอ): ไม่มีม่านมืดแล้ว
   ตัวละครที่ตามองในที่มืดได้ (G.p4.darkSight) ไม่ต้องใช้แสง ม่านมืดจางลงและออกสีเทาอมเขียว · ช่วงที่ไม่มีเทียน (G.p4.dark) แสงเทียนแคบลงและสั่น
   ความสว่างทุกช่วงไม่มีดวงตะวันให้เห็น (ก่อนเดือน 408 ฟ้ายังปิด และหลังจากนั้นก็ใช้แค่ความสว่างของฟ้าโดยรวม)
   กล่องเรื่องกับทางเลือกมืดได้ไม่เกินค่า story ของแต่ละช่วง ตัวหนังสือจึงอ่านได้เสมอ ส่วนแผงข้างต้องส่องแสงไปหาจึงจะเห็นชัด
   ตั้งค่าได้ที่ปุ่ม ก: เต็ม เบา (มืดน้อยลง ไม่ต้องเขย่า ไม่มีเงาคน) ปิด · เครื่องที่ตั้งลดการเคลื่อนไหวเริ่มที่แบบเบา
   เสียงทั้งหมดสร้างสดด้วย Web Audio ผ่านชั้นเสียงของ audio.js (SND._x) จึงเล่นได้ทั้งเว็บและโปรแกรม Windows โดยไม่ต้องมีไฟล์ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  const G = window.G, E = G.era = {};
  const R = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
  const KEY = 'wmvy:fx', mq = q => window.matchMedia && matchMedia(q).matches;
  const T = E.T = {
    hintMouse: 'เขย่าเมาส์ไปมาเพื่อเปิดไฟฉาย',
    hintTouch: 'เขย่าโทรศัพท์ หรือแตะหน้าจอสามครั้งติดกัน เพื่อเปิดไฟฉาย',
    hintKey: 'หรือกด F'
  };

  /* ---------------------------------------------------------------- ค่าของแต่ละช่วง
     amb ความมืดนอกแสง · story ความมืดสูงสุดบนกล่องเรื่อง · light ชนิดแสง · tint สีของม่าน · glow สีขอบจอ */
  const PH = E.PH = {
    dark: { amb: 1, story: 1, pre: 1, light: 'torch', tint: [0, 0, 0] }, // 28 ธ.ค. 18:44 Non: วันฟ้าดับมืดสนิท ไม่เว้นกล่องเรื่องไว้ อ่านได้เฉพาะตรงที่ส่องไฟฉาย
    winter: { amb: .8, story: .16, light: 'candle', tint: [10, 16, 28], snow: 1 },
    war: { amb: .78, story: .16, light: 'candle', tint: [8, 7, 10] },
    quiet: { amb: .5, story: .06, light: 'candle', tint: [8, 9, 12] },
    hunt: { amb: .6, story: .1, light: 'candle', tint: [12, 6, 6], glow: [150, 40, 18] },
    prophet: { amb: .42, story: .05, light: 'candle', tint: [14, 6, 8], glow: [140, 24, 30] },
    light: { amb: 0, story: 0, light: 'none', tint: [0, 0, 0] }
  };
  E.phaseOf = s => { if (!s) return null; const t = s.t || 0; return t < 12 ? 'dark' : t < 60 ? 'winter' : t < 360 ? 'war' : t < 624 ? 'quiet' : t < 708 ? 'hunt' : t < 744 ? 'prophet' : 'light'; };
  const darkSight = s => !!(G.p4 && G.p4.darkSight && G.p4.darkSight(s));
  const noCandle = s => !!(G.p4 && G.p4.dark && G.p4.dark(s));
  // คนที่ไม่หวั่นต่อเสียงหลอนของไข้: สู้เป็น ไข้มานาไม่จับ หรือเป็นวีรชนทหาร
  const steady = s => (G.fighter && G.fighter(s)) || (G.feverImmune && G.feverImmune(s)) || !!(s.flags && (s.flags.soldierHero || s.flags.brave || s.flags.feverproof));
  const PLACE_AMB = { blackforest: 'leaves', jungle: 'leaves', grandfall: 'crickets', plain: 'crickets', port: 'sea', sea: 'sea', northice: 'sea' };
  E.quietKind = s => PLACE_AMB[s.place] || PLACE_AMB[G.pk ? G.pk(s) : ''] || 'wind';

  let mode = 'full';
  try { mode = localStorage.getItem(KEY) || (mq('(prefers-reduced-motion: reduce)') ? 'lite' : 'full'); } catch (e) { }
  E.mode = () => mode;
  E.setMode = m => { mode = m; try { localStorage.setItem(KEY, m); } catch (e) { } syncBtns(); if (m === 'off') stopAmb(); want = null; };
  function syncBtns() { document.querySelectorAll('[data-fx]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fx === mode))); }

  /* ---------------------------------------------------------------- ผืนวาด */
  const cv = document.createElement('canvas');
  cv.id = 'eraFx'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60;display:none';
  const hint = document.createElement('div');
  hint.id = 'eraHint'; hint.setAttribute('role', 'status');
  hint.style.cssText = 'position:fixed;left:50%;bottom:1.1rem;transform:translateX(-50%);z-index:61;pointer-events:none;font-family:var(--ui);font-size:.82rem;color:#bdb3a2;background:rgba(8,7,10,.7);padding:.3rem .8rem;border:1px solid #3b3542;opacity:0;transition:opacity 1.2s;text-align:center;max-width:92vw';
  const ready = () => { document.body.appendChild(cv); document.body.appendChild(hint); syncBtns(); document.querySelectorAll('[data-fx]').forEach(b => { b.onclick = e => { e.stopPropagation(); E.setMode(b.dataset.fx); }; }); };
  if (document.body) ready(); else document.addEventListener('DOMContentLoaded', ready);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  function size() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  size(); addEventListener('resize', size);

  /* ---------------------------------------------------------------- ตัวชี้และการเขย่า */
  const touchy = mq('(pointer: coarse)');
  let mx = innerWidth / 2, my = innerHeight * .45, seenMouse = false, lightOn = false, onAt = 0, flick = null;
  let shake = { last: 0, dir: 0, n: 0, t0: 0 }, taps = []; let fingerLast = false;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY; if (e.pointerType === 'mouse') { seenMouse = true; fingerLast = false; } else if (e.pointerType === 'touch') fingerLast = true;
    if (lightOn || !armed()) return;
    const now = performance.now(), dx = e.movementX || 0;
    if (Math.abs(dx) < 6) return;
    const d = Math.sign(dx);
    if (d !== shake.dir) { if (now - shake.t0 > 1300) { shake.n = 0; shake.t0 = now; } shake.dir = d; shake.n++; if (shake.n >= 5) turnOn(); }
  }, { passive: true });
  addEventListener('pointerdown', e => {
    mx = e.clientX; my = e.clientY; fingerLast = e.pointerType === 'touch' || (fingerLast && e.pointerType !== 'mouse');
    if (lightOn || !armed() || e.pointerType === 'mouse') return;
    const now = performance.now(); taps = taps.filter(t => now - t < 900); taps.push(now); if (taps.length >= 3) turnOn();
  }, { passive: true, capture: true });
  addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F' || e.key === 'ด') && armed() && !lightOn && !e.target.closest('input,textarea,select')) turnOn(); });
  // โทรศัพท์ (28 ธ.ค.): ไฟส่องตามนิ้วระหว่างลากเลื่อนหน้าด้วย ไม่ใช่แค่ตอนแตะ ปล่อยนิ้วแล้วไฟค้างอยู่ตรงที่ยกนิ้ว
  addEventListener('touchmove', e => { const t = e.touches && e.touches[0]; if (t) { mx = t.clientX; my = t.clientY; fingerLast = true; } }, { passive: true });
  let motionAsked = false;
  addEventListener('touchstart', () => {
    if (motionAsked || !window.DeviceMotionEvent || typeof DeviceMotionEvent.requestPermission !== 'function') return;
    motionAsked = true; DeviceMotionEvent.requestPermission().catch(() => { });
  }, { passive: true });
  let jolt = 0;
  addEventListener('devicemotion', e => {
    const a = e.acceleration || e.accelerationIncludingGravity; if (!a || lightOn || !armed()) return;
    const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0) - (e.acceleration ? 0 : 9.8);
    const now = performance.now();
    if (Math.abs(g) > 14) { if (now - jolt < 700) turnOn(); jolt = now; }
  });

  /* ---------------------------------------------------------------- สถานะ */
  let cur = null, want = null, k = 1, P = null, Pfrom = null, darkT0 = 0, darkDone = false, lastS = null;
  const dkKey = s => 'wmvy:fxdk:' + (s.seed || 0) + ':' + (s.gen || 1);
  const armed = () => cur === 'dark' && darkDone && mode === 'full' && !darkSight(lastS);
  const visible = () => document.body.classList.contains('playing') && !document.querySelector('.modal:not(.hidden)') && !(document.getElementById('cinema') && !document.getElementById('cinema').classList.contains('hidden'));
  function params(s, ph) {
    const b = Object.assign({}, PH[ph]);
    if (darkSight(s)) { b.amb *= .5; b.story = Math.min(b.story, .1); b.light = 'none'; b.tint = [14, 22, 16]; }
    if (mode === 'lite') { b.amb *= .6; b.story *= .5; }
    b.weak = b.light === 'candle' && noCandle(s);
    return b;
  }
  function turnOn() {
    if (lightOn) return; lightOn = true; hint.style.opacity = 0;
    snd('knock'); setTimeout(() => snd('knock'), 260); setTimeout(() => snd('fclick'), 620);
    const t = performance.now() + 640; onAt = t;
    flick = [[t, 1], [t + 70, 0], [t + 190, 1], [t + 250, 0], [t + 470, 1]];
  }
  function lightLevel(now) {
    if (P.light === 'none') return 0;
    if (P.light === 'torch' && !lightOn) return 0;
    if (flick) { let v = 0; for (const [t, x] of flick) if (now >= t) v = x; if (now > flick[flick.length - 1][0]) flick = null; return v; }
    return 1;
  }

  /* ---------------------------------------------------------------- หิมะ ถ่านแดง และเงาคน */
  let snow = [];
  function snowFill() { const n = Math.round(clamp(W * H / 9000, 50, 180)); while (snow.length < n) snow.push({ x: R() * W, y: R() * H, v: 14 + R() * 26, s: R() < .7 ? 2 : 3, w: R() * 6.28, a: .35 + R() * .45 }); snow.length = n; }
  let shadow = null; // { t0, dur, y, dir, h }
  const MAN = ['..XX..', '..XX..', '.XXXX.', 'X.XX.X', 'X.XX.X', '..XX..', '..XX..', '.X..X.', '.X..X.', 'X....X'];
  function drawMan(x, y, sc, a) {
    ctx.fillStyle = 'rgba(3,2,4,' + a + ')';
    for (let r = 0; r < MAN.length; r++) for (let c = 0; c < MAN[r].length; c++) if (MAN[r][c] === 'X') ctx.fillRect(Math.round(x + c * sc), Math.round(y + r * sc), Math.ceil(sc), Math.ceil(sc));
  }
  // เชิงเทียนพิกเซลข้างเคอร์เซอร์ (ผมวางไว้มุมล่างขวาของแสง ไม่บังตัวหนังสือใต้เมาส์)
  function drawStick(x, y, fl) {
    const p = 3, put = (c, r, col) => { ctx.fillStyle = col; ctx.fillRect(x + c * p, y + r * p, p, p); };
    const fh = fl > .5 ? '#ffe7a0' : '#ffd27a';
    put(2, 0, fh); put(2, 1, '#ff9a3c'); put(1, 1, fl > .7 ? '#ffb24f' : 'rgba(0,0,0,0)');
    for (let r = 2; r < 5; r++) put(2, r, '#e9dcc0');
    for (let c = 0; c < 5; c++) put(c, 5, '#8c6a2c'); put(0, 6, '#5a4518'); put(4, 6, '#5a4518'); put(5, 4, '#8c6a2c'); put(5, 5, '#8c6a2c');
  }

  /* ---------------------------------------------------------------- วาด */
  let raf = 0, lastF = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - lastF < 33) return; const dt = Math.min(.1, (now - lastF) / 1000); lastF = now;
    const s = G.curS; lastS = s;
    if (!s || mode === 'off' || !visible()) { document.body.classList.remove('era-blind'); if (cv.style.display !== 'none') { cv.style.display = 'none'; hint.style.opacity = 0; } return; }
    const ph = E.phaseOf(s);
    if (ph !== cur) enterPhase(s, ph, now);
    const target = params(s, ph);
    if (!P) P = target;
    k = Math.min(1, k + dt / 6); // เปลี่ยนช่วงค่อย ๆ จางไปในหกวินาที
    const A = Pfrom ? mixP(Pfrom, target, k) : target; P = target;
    if (A.amb <= .01) { cv.style.display = 'none'; return; }
    cv.style.display = 'block';
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    // ม่านมืด: ช่วงวันฟ้าดับมืดจากขอบเข้ามาในยี่สิบวินาที
    let amb = A.amb, vig = 0;
    // 28 ธ.ค. Non สั่ง: แสงค่อย ๆ หรี่ลงทั้งจอจนมืดสนิทในแปดวินาที (ขอบจอมืดก่อนเล็กน้อย)
    if (ph === 'dark' && !darkDone) { const p = clamp((now - darkT0) / 8000, 0, 1), e = p * p * (3 - 2 * p); amb = lerp(.35, 1, e) * A.amb; vig = (1 - e) * .5; if (p >= 1) { darkDone = true; try { localStorage.setItem(dkKey(s), '1'); } catch (e2) { } } }
    // พอเปิดไฟฉาย รอบข้างยังมืดสนิท แล้วสายตาค่อย ๆ ปรับในสิบวินาที จนเห็นหน้าปัดรอบ ๆ ลาง ๆ
    if (ph === 'dark' && lightOn && onAt && mode === 'full' && !darkSight(s) && P.light === 'torch') { const q = clamp((now - onAt) / 10000, 0, 1); amb *= 1 - .16 * q * q * (3 - 2 * q); }
    const tc = A.tint;
    ctx.fillStyle = 'rgba(' + tc[0] + ',' + tc[1] + ',' + tc[2] + ',' + amb + ')'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out';
    if (vig > 0) { const rr = Math.hypot(W, H) * .5, g = ctx.createRadialGradient(W / 2, H / 2, rr * vig * .55, W / 2, H / 2, rr * (.35 + vig * .75)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    // กล่องเรื่องมืดได้ไม่เกินค่า story ตัวหนังสือจึงอ่านได้เสมอ
    const st = document.querySelector('.storyf'), lv = lightLevel(now);
    const blind = ph === 'dark' && mode === 'full' && !darkSight(s) && !lightOn; if (document.body.classList.contains('era-blind') !== blind) document.body.classList.toggle('era-blind', blind);
    const capA = ph === 'dark' && mode === 'full' && !darkSight(s) ? 1 : ph === 'dark' && !lightOn && P.light === 'torch' ? A.pre : A.story;
    if (st && amb > capA) { const b = st.getBoundingClientRect(); ctx.fillStyle = 'rgba(0,0,0,' + (1 - capA / amb) + ')'; ctx.fillRect(b.left, b.top, b.width, b.height); }
    // แสงที่ตัวชี้
    // จอสัมผัส (28 ธ.ค.): วงไฟลอยเหนือนิ้วราวหนึ่งข้อนิ้ว นิ้วจะได้ไม่บังกลางวง เหมือนแว่นขยายบนมือถือ
    const lift = (fingerLast || (touchy && !seenMouse)) ? Math.min(78, H * .1) : 0;
    const lx = mx, ly = Math.max(0, my - lift);
    if (lv > 0) {
      const base = clamp(Math.min(W, H) * .38, 210, 360);
      let r = base, core = .42, fl = 1;
      if (A.light === 'candle') { fl = .94 + .06 * Math.sin(now / 90) * Math.sin(now / 37) + (R() - .5) * .04; r = base * .86 * fl; core = .3; if (A.weak) { r *= .58; fl = .8 + R() * .25; } }
      else if (now - onAt > 30000 && R() < .002) flick = [[now, .35], [now + 90, 1]];
      const g = ctx.createRadialGradient(lx, ly, r * core * .4, lx, ly, r);
      g.addColorStop(0, 'rgba(0,0,0,' + lv + ')'); g.addColorStop(core, 'rgba(0,0,0,' + (lv * .92) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 6.2832); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // สีของแสง: ไฟฉายขาวอมเหลือง เทียนส้มอุ่น
      const warm = A.light === 'candle' ? [255, 150, 60, .1 * fl] : [255, 236, 190, .05];
      const g2 = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
      g2.addColorStop(0, 'rgba(' + warm.slice(0, 3).join(',') + ',' + (warm[3] * lv) + ')'); g2.addColorStop(1, 'rgba(' + warm.slice(0, 3).join(',') + ',0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 6.2832); ctx.fill();
      if (A.light === 'candle' && (seenMouse || touchy)) drawStick(lx + 16, ly + 14, fl);
    }
    ctx.globalCompositeOperation = 'source-over';
    // แสงขอบจอของช่วงหลัง
    if (A.glow) { const gc = A.glow, g = ctx.createLinearGradient(0, H, 0, H * .55); g.addColorStop(0, 'rgba(' + gc.join(',') + ',.22)'); g.addColorStop(1, 'rgba(' + gc.join(',') + ',0)'); ctx.fillStyle = g; ctx.fillRect(0, H * .55, W, H * .45); }
    // หิมะ
    if (A.snow && mode !== 'off') {
      snowFill(); const wind = Math.sin(now / 4000) * 10, still = mode === 'lite' && mq('(prefers-reduced-motion: reduce)');
      for (const f of snow) {
        if (!still) { f.y += f.v * dt; f.w += dt; f.x += (wind + Math.sin(f.w) * 8) * dt; if (f.y > H + 4) { f.y = -4; f.x = R() * W; } if (f.x < -4) f.x = W + 2; if (f.x > W + 4) f.x = -2; }
        const near = lv > 0 && Math.hypot(f.x - lx, f.y - ly) < 260;
        ctx.fillStyle = 'rgba(207,224,245,' + (f.a * (near ? 1 : .55)) + ')'; ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
      }
    }
    // เงาคนเดินผ่านแสง
    if (shadow) { const p = (now - shadow.t0) / shadow.dur; if (p >= 1) shadow = null; else { const x = shadow.dir > 0 ? lerp(-60, W + 60, p) : lerp(W + 60, -60, p); drawMan(x, shadow.y + Math.sin(p * 40) * 2, shadow.h / 10, .85); } }
    // ป้ายบอกให้เขย่า
    const showHint = armed() && !lightOn;
    const want = showHint ? 1 : 0; if (+hint.style.opacity !== want) { hint.textContent = (touchy && !seenMouse) ? T.hintTouch : T.hintMouse + ' · ' + T.hintKey; hint.style.opacity = want; }
    events(s, ph, now);
  }
  const mixP = (a, b, t) => ({ amb: lerp(a.amb, b.amb, t), story: lerp(a.story, b.story, t), pre: b.pre, light: t < .5 ? a.light : b.light, tint: a.tint.map((v, i) => Math.round(lerp(v, b.tint[i], t))), glow: b.glow, snow: t < .5 ? a.snow : b.snow, weak: b.weak });
  function enterPhase(s, ph, now) {
    const first = cur == null;
    Pfrom = first ? null : (P || null); k = first ? 1 : 0; cur = ph; nextEv = now + (90 + R() * 120) * 1000; nextFev = now + (40 + R() * 80) * 1000;
    if (ph === 'dark') { let seen = false; try { seen = !!localStorage.getItem(dkKey(s)); } catch (e) { } darkDone = seen || mode !== 'full'; darkT0 = now; if (mode !== 'full' || darkSight(s)) lightOn = true; }
    else lightOn = true; // พ้นวันฟ้าดับแล้วใช้เทียน ไม่ต้องเปิดอีก
    ambFor(s, ph);
  }

  /* ---------------------------------------------------------------- เรื่องสุ่มระหว่างเล่น */
  let nextEv = 0, nextFev = 0;
  function events(s, ph, now) {
    if (ph === 'war' && now > nextEv) {
      nextEv = now + (300 + R() * 300) * 1000; // ทุกห้าถึงสิบนาที
      const r = R();
      if (r < .4) snd('gun'); else if (r < .7) snd('fight');
      else if (mode === 'full') { shadow = { t0: now, dur: 1700 + R() * 900, y: clamp(my - 50, 20, H - 90), dir: R() < .5 ? 1 : -1, h: 64 + R() * 20 }; snd('rush'); }
      else snd('gun');
    }
    if ((ph === 'war' || ph === 'hunt') && s.pc && s.pc.fever >= 1 && !steady(s) && now > nextFev) {
      nextFev = now + (60 + R() * 90) * 1000;
      const r = R(); snd(r < .35 ? 'steps' : r < .7 ? 'whisper' : 'heart4');
    }
    if (ph === 'hunt' && now > nextEv) { nextEv = now + (180 + R() * 180) * 1000; snd(G.isKin && G.isKin(s, 'rimmen') && R() < .5 ? 'horn' : 'rumble'); }
  }

  /* ---------------------------------------------------------------- เสียง */
  const X = () => window.SND && SND._x && SND._x();
  function out(x, pan) { const g = x.ctx.createGain(); let n = g; if (pan != null && x.ctx.createStereoPanner) { const p = x.ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; } n.connect(x.bus.sfx); return g; }
  function nz(x, buf, t, dur, type, f, q, amp, dst, att) { const s = x.ctx.createBufferSource(); s.buffer = buf; const fl = x.ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = x.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(amp, t + (att || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(dst); s.start(t, R() * 3); s.stop(t + dur + .05); return fl; }
  function tone(x, t, f0, f1, dur, amp, dst, type) { const o = x.ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .6); const g = x.ctx.createGain(); g.gain.setValueAtTime(amp, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + .05); }
  const SFX = {
    // เคาะไฟฉายกับฝ่ามือ แล้วกดสวิตช์
    knock: (x, t) => { const d = out(x); tone(x, t, 220, 120, .12, .25, d); nz(x, x.noiseW, t, .05, 'bandpass', 1400, 1.2, .12, d); },
    fclick: (x, t) => { const d = out(x); nz(x, x.noiseW, t, .025, 'highpass', 2500, .7, .3, d); nz(x, x.noiseW, t + .05, .02, 'bandpass', 4200, 2, .18, d); },
    // ปืนไกล ๆ หนึ่งถึงสามนัด และเสียงสะท้อนจากเนินเขา
    gun: (x, t) => { if (realGun(x, t)) return; const d = out(x, (R() - .5) * 1.2), n = 1 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const ti = t + i * (.35 + R() * .5); nz(x, x.noiseW, ti, .5, 'lowpass', 900, .7, .5, d, .002); nz(x, x.noiseB, ti, 1.6, 'lowpass', 160, .6, .35, d, .01); nz(x, x.noiseP, ti + .45, 1.2, 'lowpass', 500, .5, .08, d, .05); } },
    // ปะทะกันไกล ๆ: เหล็กกระทบกันกับเสียงทุบ
    fight: (x, t) => { if (realClash(x, t)) return; const d = out(x, (R() - .5) * 1.4); for (let i = 0; i < 6; i++) { const ti = t + i * (.18 + R() * .35); if (R() < .6) nz(x, x.noiseW, ti, .35, 'bandpass', 2200 + R() * 1500, 14, .09, d, .002); else tone(x, ti, 140, 70, .2, .12, d); } },
    // ฝีเท้าวิ่งผ่านพร้อมเงาคน
    rush: (x, t) => { if (realSteps(x, t, 7, .19, .18, 1800)) return; const d = out(x, (R() - .5)); for (let i = 0; i < 7; i++) nz(x, x.noiseB, t + i * .19, .14, 'lowpass', 380, .7, .22, d, .004); },
    // ไข้มานา: ฝีเท้าย่ำไกล ๆ กระซิบข้างหู หัวใจเต้น
    steps: (x, t) => { if (realSteps(x, t, 10, .64, .14, 700)) return; const d = out(x, (R() - .5) * 1.6); for (let i = 0; i < 10; i++) nz(x, x.noiseB, t + i * (.62 + R() * .12), .22, 'lowpass', 240, .7, .12 * (1 - i / 14), d, .01); },
    whisper: (x, t) => { const d = out(x, R() < .5 ? -.95 : .95); for (let i = 0; i < 4; i++) { const f = nz(x, x.noiseP, t + i * .32, .45 + R() * .3, 'bandpass', 1800 + R() * 900, 3, .05, d, .08); f.frequency.linearRampToValueAtTime(1100 + R() * 900, t + i * .32 + .4); } },
    heart4: (x, t) => { const d = out(x); for (let i = 0; i < 4; i++) { tone(x, t + i * .85, 70, 45, .3, .32, d); tone(x, t + i * .85 + .27, 62, 40, .3, .24, d); } },
    // หลังคืนที่ทั้งทวีประเบิด
    rumble: (x, t) => { const d = out(x); nz(x, x.noiseB, t, 4.5, 'lowpass', 70, .6, .45, d, 1.2); },
    horn: (x, t) => { const d = out(x, (R() - .5) * 1.4), o = x.ctx.createOscillator(), f = x.ctx.createBiquadFilter(), g = x.ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(176, t + .4); o.frequency.setValueAtTime(176, t + 2); o.frequency.linearRampToValueAtTime(160, t + 2.6); f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.06, t + .35); g.gain.setValueAtTime(.06, t + 2.2); g.gain.exponentialRampToValueAtTime(.0001, t + 3); o.connect(f); f.connect(g); g.connect(d); const send = x.ctx.createGain(); send.gain.value = .9; g.connect(send); send.connect(x.rev); o.start(t); o.stop(t + 3.1); }
  };
  // เสียงอัดจริง (28 ธ.ค.): ปืนไกล ๆ หนึ่งถึงสามนัด ดาบปะทะ และฝีเท้าบนหิมะ · ไม่มีบัฟเฟอร์ก็ใช้เสียงสังเคราะห์เดิม
  function realGun(x, t) { if (!window.SND || !SND.buf || !SND.buf('gun')) return false; const d = out(x, (R() - .5) * 1.2), n = 1 + Math.floor(R() * 3); for (let i = 0; i < n; i++) SND.hit('gun', t + i * (.35 + R() * .5), d, .28 + R() * .14, { cut: 1200 + R() * 1400, wet: true }); return true; }
  function realClash(x, t) { if (!window.SND || !SND.buf || !SND.buf('clash')) return false; const d = out(x, (R() - .5) * 1.4); for (let i = 0, n = 3 + Math.floor(R() * 4); i < n; i++) SND.hit('clash', t + i * (.2 + R() * .35), d, .16 + R() * .08, { cut: 2600, wet: true }); return true; }
  function realSteps(x, t, n, gap, vol, cut) { if (!window.SND || !SND.buf || !SND.buf('step')) return false; const d = out(x, (R() - .5) * 1.4); for (let i = 0; i < n; i++) SND.hit('step', t + i * gap * (.9 + R() * .2), d, vol * (1 - i / (n * 1.6)), { cut, rate: .85 + R() * .3 }); return true; }
  function snd(name) { const x = X(); if (!x || mode === 'off' || G.quietFx || x.ctx.state !== 'running') return; try { SFX[name](x, x.ctx.currentTime + .02); } catch (e) { } }
  E.snd = snd;

  // เสียงบรรยากาศของช่วงที่เงียบหลังสงคราม: เบามาก วางใต้เสียงบรรยากาศของภาพฉาก
  let amb = null;
  function stopAmb() { if (!amb) return; const a = amb; amb = null; try { a.g.gain.setTargetAtTime(.0001, a.x.ctx.currentTime, 1.2); } catch (e) { } clearInterval(a.timer); setTimeout(() => a.nodes.forEach(n => { try { n.stop(); } catch (e) { } }), 5000); }
  function ambFor(s, ph) {
    const kind = ph === 'quiet' ? E.quietKind(s) : null;
    if (amb && amb.kind === kind) return; stopAmb(); if (!kind || mode === 'off') return;
    const x = X(); if (!x) { want = [s, ph]; return; }
    const c = x.ctx, g = c.createGain(); g.gain.value = .0001; g.connect(x.bus.amb); g.gain.setTargetAtTime(.22, c.currentTime, 2);
    const nodes = [], A = { x, g, nodes, kind };
    const loop = (buf, type, f, q, v) => { const sr = c.createBufferSource(); sr.buffer = buf; sr.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const lg = c.createGain(); lg.gain.value = v; sr.connect(fl); fl.connect(lg); lg.connect(g); sr.start(c.currentTime, R() * 3); nodes.push(sr); return { fl, lg }; };
    const wind = loop(x.noiseP, 'bandpass', 420, .6, .5);
    const L = kind === 'leaves' ? loop(x.noiseW, 'bandpass', 1600, .9, 0) : kind === 'sea' ? loop(x.noiseP, 'lowpass', 500, .5, .2) : null;
    A.timer = setInterval(() => {
      if (c.state !== 'running') return; const t = c.currentTime;
      wind.fl.frequency.setTargetAtTime(280 + R() * 320, t, 2); wind.lg.gain.setTargetAtTime(kind === 'wind' ? .35 + R() * .35 : .12 + R() * .2, t, 2.5);
      if (kind === 'leaves' && L) L.lg.gain.setTargetAtTime(R() < .5 ? .02 + R() * .05 : .005, t, .6);
      if (kind === 'sea' && L) { L.lg.gain.setTargetAtTime(.1 + R() * .55, t, 2.2); L.fl.frequency.setTargetAtTime(300 + R() * 600, t, 2.2); }
      if (kind === 'crickets') for (let i = 0; i < 3; i++) if (R() < .75) chirp(c, g, t + R() * 2);
    }, 2000);
    amb = A;
  }
  function chirp(c, dst, t) { const f = 3000 + R() * 600; for (let i = 0; i < 3; i++) { const o = c.createOscillator(), e = c.createGain(); o.type = 'sine'; o.frequency.value = f; const ti = t + i * .07; e.gain.setValueAtTime(.0001, ti); e.gain.linearRampToValueAtTime(.025, ti + .01); e.gain.exponentialRampToValueAtTime(.0001, ti + .05); o.connect(e); e.connect(dst); o.start(ti); o.stop(ti + .06); } }
  // เบราว์เซอร์เปิดเสียงได้หลังผู้เล่นแตะจอ ถ้าเข้าช่วงที่มีเสียงก่อนหน้านั้น ให้เริ่มตอนเสียงพร้อม
  setInterval(() => { if (want && X()) { const [s, ph] = want; want = null; ambFor(s, ph); } if (cur && amb == null && cur === 'quiet' && X() && mode !== 'off' && !G.quietFx && G.curS) ambFor(G.curS, cur); if (amb && (mode === 'off' || cur !== 'quiet' || G.quietFx)) stopAmb(); }, 1500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { lastF = 0; raf = requestAnimationFrame(frame); } });
  raf = requestAnimationFrame(frame);
  // สำหรับทดสอบ
  E.state = () => ({ cur, lightOn, darkDone, mode, amb: amb ? amb.kind : null, shown: cv.style.display });
  E.force = (what) => { if (what === 'on') turnOn(); if (what === 'shadow') shadow = { t0: performance.now(), dur: 2000, y: my - 50, dir: 1, h: 72 }; if (what === 'skipdark') { darkT0 = -1e9; } };
})();
