/* วันมหาวิปโยค : เสียงประกอบและดนตรีคลอ (22 ธ.ค. 2026 ตามที่ Non สั่ง "อยากให้มีเสียงซาวด์และดนตรีคลอประกอบในทุก ๆ ฉาก")
   สร้างเสียงสดด้วย Web Audio ทั้งหมด ไม่ต้องโหลดไฟล์ จึงเล่นได้ทั้งในเว็บและในโปรแกรม Windows
   ชั้นเสียง: ดนตรี (ตามอารมณ์ของฉาก) · บรรยากาศ (ตามภาพฉาก) · เอฟเฟกต์ (กดเลือก ผลทอย เจ็บ เสียสติ ระฆัง)
   ถ้ามีไฟล์ดนตรีจริงใน G.AUDIO_FILES = { อารมณ์: 'assets/audio/xxx.mp3' } เกมจะเล่นไฟล์นั้นแทนดนตรีที่สร้างสด */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  const AC = window.AudioContext || window.webkitAudioContext;
  const SND = window.SND = { ready: false, on: true, vol: { music: .7, amb: .5, sfx: .8 } };
  if (!AC) { SND.unlock = SND.scene = SND.mood = SND.sfx = SND.cue = SND.hush = SND.silence = () => {}; return; }
  let ctx = null, master, comp, bus = {}, rev, noiseW, noiseP, noiseB;
  let curMood = null, curScene = null, wantMood = 'title', wantScene = 't01_title';
  const R = Math.random, now = () => ctx.currentTime;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------------------------------------------------------------- โครงเสียง */
  function build() {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = SND.on ? 1.6 : 0;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    SND.meter = ctx.createAnalyser(); SND.meter.fftSize = 2048; comp.connect(SND.meter);
    rev = ctx.createConvolver(); rev.buffer = impulse(4.2, 2.6);
    const revOut = ctx.createGain(); revOut.gain.value = .55; rev.connect(revOut); revOut.connect(master);
    for (const k of ['music', 'amb', 'sfx']) {
      const g = ctx.createGain(); g.gain.value = SND.vol[k]; g.connect(master); bus[k] = g;
      const send = ctx.createGain(); send.gain.value = k === 'amb' ? .12 : .5; g.connect(send); send.connect(rev); bus[k + 'Send'] = send;
    }
    noiseW = noise('white'); noiseP = noise('pink'); noiseB = noise('brown');
    loadSamples();
    SND.ready = true;
  }
  function impulse(sec, decay) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function noise(kind) {
    const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = R() * 2 - 1;
      if (kind === 'white') d[i] = w * .5;
      else if (kind === 'pink') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
      else { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
    }
    return b;
  }
  const loopNoise = buf => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = R() * 3; s.start(now(), R() * 3); return s; };
  const env = (g, t, a, peak, hold, rel) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel); };

  /* ---------------------------------------------------------------- เครื่องดนตรี */
  // แพดเสียงหนาจากออสซิลเลเตอร์สองตัวที่ตั้งเพี้ยนกันเล็กน้อย ผ่านตัวกรองเสียงทุ้ม
  function pad(notes, t, dur, o) {
    const out = ctx.createGain(); out.gain.value = 0.0001;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .6;
    f.frequency.setValueAtTime(o.cut * .6, t); f.frequency.linearRampToValueAtTime(o.cut, t + dur * .5); f.frequency.linearRampToValueAtTime(o.cut * .7, t + dur);
    f.connect(out); out.connect(bus.music);
    const oscs = [];
    for (const m of notes) for (const det of [-7, 6]) {
      const osc = ctx.createOscillator(); osc.type = o.wave || 'sawtooth'; osc.frequency.value = mtof(m); osc.detune.value = det + (R() * 4 - 2);
      const g = ctx.createGain(); g.gain.value = .045 / notes.length * 2.4; osc.connect(g); g.connect(f); osc.start(t); osc.stop(t + dur + o.rel + .2); oscs.push(osc);
    }
    env(out, t, o.att, o.amp, Math.max(.1, dur - o.att), o.rel);
  }
  // เปียโนหรือกล่องดนตรี: เสียงดีดแล้วจางลง
  function pluck(m, t, o) {
    const f0 = mtof(m), g = ctx.createGain(); g.connect(bus.music);
    const parts = o.box ? [[1, 1], [3, .18], [5.4, .06]] : [[1, 1], [2, .35], [3, .14], [4.1, .05]];
    for (const [r, a] of parts) {
      const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = f0 * r; osc.detune.value = R() * 6 - 3;
      const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(a * o.amp, t + .008); og.gain.exponentialRampToValueAtTime(0.0001, t + (o.box ? 1.8 : 3.2) / Math.sqrt(r));
      osc.connect(og); og.connect(g); osc.start(t); osc.stop(t + 4);
    }
  }
  // เสียงทุ้มต่ำค้างอยู่ใต้เพลง
  function drone(m, t, dur, amp) {
    const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = mtof(m);
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = mtof(m) * 1.003;
    const g = ctx.createGain(); osc.connect(g); o2.connect(g); g.connect(bus.music);
    env(g, t, 3, amp, Math.max(.1, dur - 3), 3.5); osc.start(t); o2.start(t); osc.stop(t + dur + 4); o2.stop(t + dur + 4);
  }
  function tom(t, m, amp) {
    const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.setValueAtTime(mtof(m) * 2, t); osc.frequency.exponentialRampToValueAtTime(mtof(m), t + .12);
    const g = ctx.createGain(); g.gain.setValueAtTime(amp, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .6);
    osc.connect(g); g.connect(bus.music); osc.start(t); osc.stop(t + .7);
  }
  function heart(t, amp) { for (const [dt, m] of [[0, 33], [.28, 31]]) tom(t + dt, m, amp); }
  function glass(t, m, amp) { // เสียงแก้วบาง ๆ ที่เพี้ยนจากกัน ใช้ในฉากน่ากลัว
    for (const d of [0, 23]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m); o.detune.value = d; const g = ctx.createGain(); env(g, t, 1.5, amp, 1, 3); o.connect(g); g.connect(bus.music); o.start(t); o.stop(t + 6); }
  }

  /* ---------------------------------------------------------------- อารมณ์ของดนตรี */
  // root คือโน้ตฐาน · prog คอร์ดเป็นขั้นในสเกล · sec วินาทีต่อคอร์ด · mel จำนวนโน้ตทำนองต่อคอร์ด
  const MIN = [0, 2, 3, 5, 7, 8, 10], MAJ = [0, 2, 4, 5, 7, 9, 11];
  const MOODS = {
    title: { root: 50, sc: MIN, prog: [0, 5, 2, 6], sec: 9, cut: 900, amp: .5, att: 3, rel: 4, mel: 2, reg: 74, drone: 26 },
    birth: { root: 53, sc: MAJ, prog: [5, 3, 0, 4], sec: 10, cut: 750, amp: .4, att: 3.5, rel: 4, mel: 2, reg: 79, box: true },
    calm: { root: 57, sc: MIN, prog: [0, 5, 2, 6], sec: 11, cut: 700, amp: .38, att: 4, rel: 5, mel: 1.2, reg: 72 },
    warm: { root: 55, sc: MAJ, prog: [0, 5, 3, 4], sec: 10, cut: 850, amp: .4, att: 3, rel: 4, mel: 1.6, reg: 74 },
    melancholy: { root: 52, sc: MIN, prog: [0, 3, 5, 4], sec: 11, cut: 650, amp: .42, att: 4, rel: 5, mel: 1.4, reg: 64 },
    dread: { root: 48, sc: MIN, prog: [0, 0, 1, 0], sec: 12, cut: 420, amp: .36, att: 5, rel: 6, mel: 0, reg: 0, cluster: true, heart: true },
    tension: { root: 50, sc: MIN, prog: [0, 0, 5, 6], sec: 6, cut: 600, amp: .34, att: 1.5, rel: 2.5, mel: 0, reg: 0, drum: true, drone: 26 },
    hope: { root: 60, sc: MAJ, prog: [0, 4, 5, 3], sec: 9, cut: 1600, amp: .38, att: 3, rel: 4, mel: 2.4, reg: 79 },
    sea: { root: 55, sc: MIN, prog: [0, 6, 5, 6], sec: 12, cut: 600, amp: .38, att: 5, rel: 5, mel: .8, reg: 67 },
    elegy: { root: 50, sc: MIN, prog: [0, 3, 5, 4], sec: 8, cut: 800, amp: .44, att: 3, rel: 5, mel: 2.6, reg: 70, drone: 26 },
    requiem: { root: 45, sc: MIN, prog: [0, 5, 0, 4], sec: 12, cut: 500, amp: .36, att: 4, rel: 6, mel: .5, reg: 64, bell: true }
  };
  const chord = (M, deg) => { const s = M.sc, r = M.root; const n = i => r + s[(deg + i) % 7] + 12 * Math.floor((deg + i) / 7); return M.cluster ? [r - 12, r + 1 - 12, r + 7 - 12] : [n(0) - 12, n(2) - 12, n(4) - 12, n(0)]; };
  let seq = null;
  function startMood(name) {
    stopSeq();
    if (!name || !MOODS[name]) { fileMood(null); curMood = name; return; }
    if (fileMood(name)) { curMood = name; return; }
    const M = MOODS[name]; let i = 0, nextT = now() + .3;
    curMood = name;
    seq = { M, timer: setInterval(() => {
      if (!ctx || ctx.state !== 'running') return;
      while (nextT < now() + 1.5) {
        const deg = M.prog[i++ % M.prog.length], notes = chord(M, deg), t = nextT;
        pad(notes, t, M.sec + 1, { cut: M.cut, amp: M.amp, att: M.att, rel: M.rel });
        if (M.drone && i % 2 === 1) drone(M.drone, t, M.sec * 2, .07);
        if (M.mel) { const k = Math.floor(M.mel + R()); for (let j = 0; j < k; j++) { const m = M.reg + M.sc[Math.floor(R() * 7)] - (R() < .3 ? 12 : 0); pluck(m, t + 1 + R() * (M.sec - 2), { amp: .09, box: M.box }); } }
        if (M.cluster && R() < .5) glass(t + R() * M.sec, 84 + Math.floor(R() * 5), .015);
        if (M.heart) for (let b = 0; b < M.sec; b += 1.1) if (R() < .5) heart(t + b, .22);
        if (M.drum) for (let b = 0; b < M.sec; b += .6) tom(t + b, b % 1.2 < .1 ? 31 : 36, b % 1.2 < .1 ? .3 : .12);
        if (M.bell && i % 2 === 1) bell(t + 1, .1, 45);
        nextT += M.sec;
      }
    }, 400) };
  }
  function stopSeq() { if (seq) { clearInterval(seq.timer); seq = null; } }

  // ดนตรีจากไฟล์จริง (Non อนุญาตให้หาเพลงจากเว็บ 23 ธ.ค.): G.AUDIO_FILES = { อารมณ์: [ไฟล์, ...] }
  // อารมณ์ที่มีหลายเพลงเล่นต่อกันโดยเริ่มจากเพลงที่สุ่ม · ไฟล์ที่โหลดไม่ได้ถูกจดไว้ แล้วกลับไปใช้ดนตรีที่สร้างสด
  let fileEl = null; const bad = {};
  function fileMood(name) {
    const F = window.G && window.G.AUDIO_FILES; let list = name && F && F[name];
    if (typeof list === 'string') list = [list];
    list = (list || []).filter(x => !bad[x]);
    if (fileEl && name && fileEl.dataset.mood === name) return true;
    if (fileEl) { const old = fileEl; old.onended = old.onerror = null; fade(old, 0, 2500, () => old.pause()); fileEl = null; }
    if (!list.length) return false;
    let k = Math.floor(R() * list.length);
    const play = src => {
      const a = new Audio(src); a.loop = list.length === 1; a.volume = 0; a.dataset.mood = name; a.preload = 'auto';
      a.onended = () => { if (fileEl !== a) return; k = (k + 1) % list.length; fileEl = play(list[k]); };
      a.onerror = () => { if (fileEl !== a) return; bad[src] = 1; fileEl = null; if (curMood === name) { curMood = null; startMood(name); } };
      a.play().then(() => fade(a, SND.on ? SND.vol.music : 0, 3000)).catch(() => { });
      return a;
    };
    fileEl = play(list[k]); return true;
  }
  function fade(a, to, ms, done) { const from = a.volume, t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * k; if (k < 1) requestAnimationFrame(step); else if (done) done(); }; step(); }

  /* ---------------------------------------------------------------- เสียงอัดจริง (28 ธ.ค.)
     ไฟล์อยู่ใน js/data_sfx.js เป็น data URI · ถอดเป็นบัฟเฟอร์ครั้งเดียวหลังเปิดเสียง
     ถ้ายังถอดไม่เสร็จหรือถอดไม่ได้ บรรยากาศใช้เสียงสังเคราะห์แบบเดิมไปก่อน */
  const SB = {}; let sbDone = false;
  function loadSamples() {
    const D = window.G && window.G.SFX_DATA; if (!D) return;
    const keys = Object.keys(D); let left = keys.length;
    const fin = () => { if (--left > 0) return; sbDone = true; if (amb) startAmb(amb.kind, amb.base); };
    for (const k of keys) {
      fetch(D[k]).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then(buf => { SB[k] = buf; fin(); }).catch(fin);
    }
  }
  const pick = pre => { const ks = Object.keys(SB).filter(k => k.indexOf(pre) === 0); return ks.length ? SB[ks[Math.floor(R() * ks.length)]] : null; };
  // วงวนเสียงอัดจริง เริ่มที่ตำแหน่งสุ่มให้แต่ละฉากไม่ขึ้นต้นเหมือนกัน
  function sampLoop(name, dst, vol, rate) {
    const b = SB[name]; if (!b) return null;
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .03; s.loopEnd = b.duration - .03; if (rate) s.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = vol; s.connect(g); g.connect(dst); s.start(now(), .03 + R() * (b.duration - .1));
    return { s, g };
  }
  // เสียงสั้นหนึ่งครั้ง กรองเสียงแหลมออกตามระยะ (ยิ่งไกลยิ่งทึบ)
  function sampHit(buf, t, dst, vol, opt) {
    if (!buf) return false; opt = opt || {};
    const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = opt.rate || (.92 + R() * .16);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.cut || 6000;
    const g = ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g);
    if (opt.pan != null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = opt.pan; g.connect(p); p.connect(dst); } else g.connect(dst);
    if (opt.wet) g.connect(bus.sfxSend);
    s.start(t); return true;
  }
  SND.buf = pick; SND.hit = (pre, t, dst, vol, opt) => sampHit(pick(pre), t, dst, vol, opt);
  // ฉากที่มีคนอยู่กันมาก ได้เสียงผู้คนคลอ · ฉากที่มีกองไฟกลางแจ้ง ได้เสียงไฟปะทุ
  const CROWD_ART = { refugees: .5, settlement: .4, market: .55, flute_square: .5, orc_camp: .45, orc_camp_b: .45, council: .3, caravan: .3, ranger_camp: .3, town_lamps: .35, lamp_street: .35, army: .55 };
  const FIRE_ART = { snow_camp: .55, snow_camp_b: .55, snow_camp_c: .55, ritual_fire: .7, orc_camp: .5, orc_camp_b: .5, hunters_torches: .4, night_watch: .6, caravan: .35, burning_city: .9 };

  /* ---------------------------------------------------------------- บรรยากาศตามภาพฉาก */
  const SCENE = {
    snow: ['g04_snow_camp', 'g05_snowfield_wind', 'g07_mountain_pass'],
    chapel: ['t01_title'],
    ice: ['k04_frozen_sea'],
    forest: ['g02_forest_under_veil', 'x_forest_veil', 'x_forest_soft_light'],
    ruin: ['g01_ruined_street', 'g06_abandoned_village', 'g11_orphanage_night', 'k06_separatist_fortress', 'g12_desert_veil', 'g10_green_fog'],
    cave: ['g03_cave_shelter', 'g09_ranger_dig'],
    fire: ['k11_stew_in_the_valley', 'k12_first_lamp_street', 'k09_ranger_settlement', 'k07_flute_square'],
    river: ['k02_mercury_river'],
    sea: ['g08_dead_port'],
    fear: ['k03_the_smiler', 'k05_black_fire_gate'],
    war: ['k10_explosions_scattering', 'e_blast_kitten'],
    light: ['k08_first_light', 'x_valley_soft_light', 'x_valley_veil', 'k01_day0_last_light']
  };
  const SC_OF = {}; for (const k in SCENE) for (const a of SCENE[k]) SC_OF[a] = k;
  let amb = null;
  const AMB_LEVEL = .32;
  function stopAmb() { if (!amb) return; const a = amb; amb = null; a.g.gain.setTargetAtTime(0.0001, now(), .8); if (a.sg) a.sg.gain.setTargetAtTime(0.0001, now(), .8); clearInterval(a.timer); setTimeout(() => a.nodes.forEach(n => { try { n.stop(); } catch (e) { } }), 4000); }
  function startAmb(kind, base) {
    stopAmb(); if (!kind) return;
    // บรรยากาศเป็นเสียงคลอ (22 ธ.ค. Non บอกว่าดังและแสบหู): เบาลงราวหนึ่งในสาม และตัดย่านแหลมเหนือ 1.1 kHz ทิ้ง
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = .5; lp.connect(bus.amb);
    const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(lp); g.gain.setTargetAtTime(AMB_LEVEL, now(), 1.2);
    const nodes = [], A = { g, nodes, kind, base };
    // ชั้นเสียงอัดจริงผ่านตัวกรองที่เปิดกว้างกว่า (ไม่ต้องตัดถึง 1.1 kHz เพราะเสียงจริงไม่แสบหูแบบเสียงซ่า)
    const lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 5200; lp2.Q.value = .4; lp2.connect(bus.amb);
    const sg = ctx.createGain(); sg.gain.value = 0.0001; sg.connect(lp2); sg.gain.setTargetAtTime(.17, now(), 1.4); A.sg = sg; A.sgLp = lp2;
    const real = sbDone && Object.keys(SB).length > 0, keepS = n => { if (n) nodes.push(n.s); return n; };
    if (real) {
      if (kind === 'snow' || kind === 'ice') keepS(sampLoop('wind', sg, kind === 'ice' ? 1.1 : .95));
      if (kind === 'ruin' || kind === 'fear' || kind === 'war' || kind === 'light') keepS(sampLoop('wind', sg, kind === 'light' ? .25 : .45, .9));
      if (kind === 'forest') keepS(sampLoop('wind', sg, .3, .8));
      if (kind === 'fire') keepS(sampLoop('fire', sg, .85));
      if (base && FIRE_ART[base]) keepS(sampLoop('fire', sg, FIRE_ART[base]));
      if (base && CROWD_ART[base]) { const c = keepS(sampLoop('crowd', sg, CROWD_ART[base] * .55)); if (c) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; c.g.disconnect(); c.g.connect(f); f.connect(sg); } }
    }
    const SYN = real ? .45 : 1; // มีเสียงจริงแล้ว เสียงสังเคราะห์ลดลงเหลือเป็นพื้น
    const layer = (buf, type, freq, q, vol) => { vol *= SYN; const s = loopNoise(buf), f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const lg = ctx.createGain(); lg.gain.value = vol; s.connect(f); f.connect(lg); lg.connect(g); nodes.push(s); return { f, lg }; };
    const wind = (vol, lo, hi) => { const w = layer(noiseP, 'bandpass', (lo + hi) / 2, .7, vol); A.winds = (A.winds || []).concat({ w, lo, hi, vol: vol * SYN }); };
    if (kind === 'snow') { wind(.5, 220, 800); wind(.14, 600, 1100); }
    if (kind === 'ice') { wind(.45, 200, 700); }
    if (kind === 'forest') { wind(.24, 300, 1000); layer(noiseB, 'lowpass', 300, .5, .25); }
    if (kind === 'ruin') { wind(.3, 200, 700); layer(noiseB, 'lowpass', 180, .5, .3); }
    if (kind === 'cave') { layer(noiseB, 'lowpass', 140, .5, .35); }
    if (kind === 'chapel') { layer(noiseB, 'lowpass', 150, .5, .2); } // ห้องภาวนาบนหน้าแรก: เสียงห้องเงียบ ๆ กับเสียงไส้เทียนปะทุเบา ๆ
    if (kind === 'fire') { layer(noiseB, 'lowpass', 220, .5, .35); }
    if (kind === 'river') { layer(noiseP, 'bandpass', 700, .5, .1); layer(noiseB, 'lowpass', 400, .5, .35); }
    if (kind === 'sea') { const s = layer(noiseP, 'lowpass', 600, .5, .5); A.swell = s; }
    if (kind === 'fear') { wind(.22, 150, 500); }
    if (kind === 'war') { wind(.25, 200, 600); layer(noiseB, 'lowpass', 120, .5, .45); }
    if (kind === 'light') { wind(.14, 400, 1000); }
    A.timer = setInterval(() => {
      if (!ctx || ctx.state !== 'running') return;
      const t = now();
      for (const x of A.winds || []) { x.w.f.frequency.setTargetAtTime(x.lo + R() * (x.hi - x.lo), t, 1.6); x.w.lg.gain.setTargetAtTime(x.vol * (.5 + R() * .4), t, 2.2); }
      if (A.swell) { A.swell.lg.gain.setTargetAtTime((.15 + R() * .55) * SYN, t, 2); A.swell.f.frequency.setTargetAtTime(300 + R() * 700, t, 2); }
      if (real && (kind === 'sea' || (kind === 'ice' && R() < .3)) && R() < .7) sampHit(SB.wave, t + R() * 1.2, sg, kind === 'sea' ? 1.3 : .6, { rate: .8 + R() * .3, cut: 3500 });
      if (real && kind === 'river' && R() < .35) sampHit(SB.wave, t + R(), sg, .5, { rate: 1.3 + R() * .3, cut: 2500 });
      if (real && kind === 'war') { if (R() < .3) sampHit(pick('gun'), t + R() * 1.4, sg, .35 + R() * .3, { cut: 1500 + R() * 1500, pan: R() * 1.6 - .8, wet: true }); if (R() < .15) for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) sampHit(pick('clash'), t + R() * .3 + i * (.25 + R() * .3), sg, .18, { cut: 2200, pan: R() * 1.4 - .7, wet: true }); }
      if (kind === 'fire' && !real) for (let i = 0; i < 4; i++) if (R() < .6) crackle(t + R() * 1.5, .03 + R() * .06);
      if (kind === 'cave' && R() < .45) drip(t + R() * 1.5);
      if (kind === 'forest' && R() < .08) creak(t + R());
      if (kind === 'ruin' && R() < .05) clank(t + R());
      if (kind === 'chapel' && R() < .35) crackle(t + R(), .012);
      if (kind === 'war' && R() < .12) boom(t + R() * 1.5, .3 + R() * .4);
      if (kind === 'fear' && R() < .1) whisper(t + R());
      if (kind === 'light' && R() < .07) pluck(84 + [0, 3, 7, 10][Math.floor(R() * 4)], t + R(), { amp: .03, box: true });
    }, 1500);
    amb = A;
  }
  const burst = (t, dur, type, freq, q, amp, buf) => { const s = ctx.createBufferSource(); s.buffer = buf || noiseW; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp, t + Math.min(.01, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(amb ? amb.g : bus.sfx); s.start(t, R() * 3); s.stop(t + dur + .05); };
  const crackle = (t, a) => burst(t, .03 + R() * .05, 'bandpass', 700 + R() * 500, 1.2, a, noiseP);
  const drip = t => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(900 + R() * 400, t); o.frequency.exponentialRampToValueAtTime(520, t + .08); const g = ctx.createGain(); g.gain.setValueAtTime(.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .25); o.connect(g); g.connect(amb ? amb.g : bus.sfx); o.start(t); o.stop(t + .3); };
  const creak = t => burst(t, 1.2, 'bandpass', 300 + R() * 200, 12, .08);
  const clank = t => burst(t, .6, 'bandpass', 800 + R() * 500, 14, .04);
  const boom = (t, a) => burst(t, 2.5, 'lowpass', 90, .7, a, noiseB);
  const whisper = t => burst(t, .8 + R() * .8, 'bandpass', 700 + R() * 400, 2.5, .04, noiseP);

  /* ---------------------------------------------------------------- เอฟเฟกต์ */
  function bell(t, amp, m) {
    const f0 = mtof(m || 50), g = ctx.createGain(); g.connect(bus.sfx);
    for (const [r, a, d] of [[.5, .7, 7], [1, 1, 6], [1.19, .45, 4.5], [1.5, .35, 4], [2, .3, 3.2], [2.74, .18, 2.4], [3.76, .1, 1.8]]) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f0 * r; const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(a * amp, t + .01); og.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(og); og.connect(g); o.start(t); o.stop(t + d + .1);
    }
  }
  function sfxOut(t, fn) { const g = ctx.createGain(); g.connect(bus.sfx); fn(g, t); }
  const FX = {
    click: t => sfxOut(t, (g) => { const s = ctx.createBufferSource(); s.buffer = noiseW; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 1.4; const e = ctx.createGain(); e.gain.setValueAtTime(.22, t); e.gain.exponentialRampToValueAtTime(0.0001, t + .05); s.connect(f); f.connect(e); e.connect(g); s.start(t, R()); s.stop(t + .06); tomTo(g, t, 45, .12); }),
    roll: t => { for (let i = 0; i < 5; i++) FX.click(t + i * .055 + R() * .02); },
    ok: t => { pluckTo(69, t, .16); pluckTo(76, t + .14, .14); },
    mix: t => { pluckTo(62, t, .13); pluckTo(62.3, t + .01, .06); },
    bad: t => sfxOut(t, g => { for (const m of [36, 37]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(.18, t + .02); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(e); e.connect(g); o.start(t); o.stop(t + 1.7); } }),
    hurt: t => sfxOut(t, g => { tomTo(g, t, 30, .45); const s = ctx.createBufferSource(); s.buffer = noiseW; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const e = ctx.createGain(); e.gain.setValueAtTime(.25, t); e.gain.exponentialRampToValueAtTime(0.0001, t + .25); s.connect(f); f.connect(e); e.connect(g); s.start(t); s.stop(t + .3); }),
    mind: t => sfxOut(t, g => { for (const d of [0, 17]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(mtof(79), t); o.frequency.exponentialRampToValueAtTime(mtof(70), t + 1.8); o.detune.value = d; const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.05, t + .5); e.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); o.connect(e); e.connect(g); o.start(t); o.stop(t + 2.3); } }),
    death: t => { bell(t, .26, 45); bell(t + 3.2, .2, 45); },
    bell: t => bell(t, .2, 50),
    page: t => sfxOut(t, g => { const s = ctx.createBufferSource(); s.buffer = noiseP; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(3500, t + .35); const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.18, t + .12); e.gain.exponentialRampToValueAtTime(0.0001, t + .45); s.connect(f); f.connect(e); e.connect(g); s.start(t, R()); s.stop(t + .5); }),
    birth: t => { [72, 76, 79, 84].forEach((m, i) => pluckTo(m, t + i * .18, .08, true)); },
    dream: t => { [67, 71, 74, 79, 83].forEach((m, i) => pluckTo(m, t + i * .12, .09, true)); },
    heart: t => heartTo(t, .35),
    // เทียนดับ (23 ธ.ค.): ลมหายใจเป่า เสียงไส้ดับเบา ๆ และเล่มใหญ่บนแท่น
    blow: t => sfxOut(t, g => { const s = ctx.createBufferSource(); s.buffer = noiseP; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(1300, t + .35); f.frequency.exponentialRampToValueAtTime(500, t + 1.1); const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.2, t + .22); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.25); s.connect(f); f.connect(e); e.connect(g); s.start(t); s.stop(t + 1.4); }),
    snuff: t => sfxOut(t, g => { const s = ctx.createBufferSource(); s.buffer = noiseW; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .9; f.frequency.value = 900 + R() * 900; const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.09 + R() * .04, t + .012); e.gain.exponentialRampToValueAtTime(0.0001, t + .16); s.connect(f); f.connect(e); e.connect(g); s.start(t); s.stop(t + .2); }),
    snuffbig: t => sfxOut(t, g => { const s = ctx.createBufferSource(); s.buffer = noiseP; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(300, t + .35); const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.2, t + .015); e.gain.exponentialRampToValueAtTime(0.0001, t + .45); s.connect(f); f.connect(e); e.connect(g); s.start(t); s.stop(t + .5); tomTo(g, t, 26, .06); }),
    swell: t => sfxOut(t, g => { const s = ctx.createBufferSource(); s.buffer = noiseP; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(2400, t + 5); const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.22, t + 4.5); e.gain.exponentialRampToValueAtTime(0.0001, t + 6.5); s.connect(f); f.connect(e); e.connect(g); s.start(t); s.stop(t + 7); })
  };
  function tomTo(g, t, m, amp) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(mtof(m) * 2, t); o.frequency.exponentialRampToValueAtTime(mtof(m), t + .1); const e = ctx.createGain(); e.gain.setValueAtTime(amp, t); e.gain.exponentialRampToValueAtTime(0.0001, t + .4); o.connect(e); e.connect(g); o.start(t); o.stop(t + .5); }
  function heartTo(t, amp) { sfxOut(t, g => { tomTo(g, t, 33, amp); tomTo(g, t + .28, 31, amp * .8); }); }
  function pluckTo(m, t, amp, box) { const keep = bus.music; bus.music = bus.sfx; pluck(m, t, { amp, box }); bus.music = keep; }

  // เสียงคนพลุกพล่านในตลาด สำหรับบทนำ
  let crowd = null;
  function startCrowd() {
    stopCrowd(); const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(bus.amb); g.gain.setTargetAtTime(.5, now(), 1.5);
    const nodes = [], lfo = [];
    if (SB.crowd) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g); const c = sampLoop('crowd', f, .9); nodes.push(c.s); crowd = { g, nodes, timer: 0 }; return; }
    for (const [fr, q, v] of [[300, 3, .45], [600, 4, .3], [1000, 5, .16]]) { const s = loopNoise(noiseP), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = q; const lg = ctx.createGain(); lg.gain.value = v; s.connect(f); f.connect(lg); lg.connect(g); nodes.push(s); lfo.push(lg); }
    const timer = setInterval(() => { const t = now(); for (const lg of lfo) lg.gain.setTargetAtTime(.15 + R() * .5, t, .25); }, 300);
    crowd = { g, nodes, timer };
  }
  function stopCrowd(sec) { if (!crowd) return; const c = crowd; crowd = null; c.g.gain.setTargetAtTime(0.0001, now(), (sec || 2) / 3); setTimeout(() => { clearInterval(c.timer); c.nodes.forEach(n => { try { n.stop(); } catch (e) { } }); }, (sec || 2) * 1000 + 1500); }

  /* ---------------------------------------------------------------- ทางเข้าจากหน้าจอ */
  function apply() { if (!ctx) return; if (wantScene !== curScene) { curScene = wantScene; const art = wantScene && wantScene.slice(0, 2) === 'n_' ? wantScene : (G.artFor && wantScene ? G.artFor(null, wantScene) : wantScene); startAmb(SC_OF[wantScene] || (G.artAmb && G.artAmb(wantScene)) || (G.artAmb && G.artFor && G.artAmb(G.artFor(null, wantScene))) || null, art && art.slice(0, 2) === 'n_' ? art.slice(2, -2) : null); } if (wantMood !== curMood) startMood(wantMood); }
  SND.unlock = () => {
    try { if (!ctx) build(); if (ctx.state === 'suspended') ctx.resume(); apply(); } catch (e) { }
  };
  SND.scene = art => { wantScene = art; if (ctx) apply(); };
  SND.mood = m => { wantMood = m; if (ctx) apply(); };
  // เงียบทั้งดนตรีและบรรยากาศ (ตอนเทียนดับบนหน้าแรก) หน้าถัดไปเรียก scene กับ mood ใหม่เอง
  SND.hush = () => { if (!ctx) return; wantMood = null; wantScene = null; curMood = null; curScene = null; stopSeq(); fileMood(null); stopAmb(); };
  // เพลงค่อย ๆ จางจนเงียบสนิทไปพร้อมเทียนที่ดับในฉากปิด (28 ธ.ค. 17:12 Non: หลังเทียนดับต้องเงียบ)
  SND.silence = ms => { if (!ctx) return; wantMood = null; wantScene = null; curMood = null; curScene = null; stopSeq(); stopAmb(); if (fileEl) { const old = fileEl; old.onended = old.onerror = null; fade(old, 0, ms || 2500, () => old.pause()); fileEl = null; } };
  SND.sfx = name => { if (!ctx || !SND.on || !FX[name]) return; try { FX[name](now() + .02); } catch (e) { } };
  SND.cue = name => {
    if (!ctx) return;
    if (name === 'crowd') startCrowd();
    if (name === 'crowdOut') stopCrowd(6);
  };
  // ข้อ 38 (28 ธ.ค.): ให้ js/era.js สร้างเสียงของแต่ละช่วงเวลาบนชั้นเสียงเดียวกัน
  SND._x = () => (ctx && SND.on) ? { ctx, bus, rev, noiseW, noiseP, noiseB } : null;
  // ความดังรวมตอนนี้ (ใช้ตรวจว่ามีเสียงออกจริง)
  SND.level = () => { if (!SND.meter) return 0; const d = new Float32Array(SND.meter.fftSize); SND.meter.getFloatTimeDomainData(d); let x = 0; for (const v of d) x += v * v; return Math.sqrt(x / d.length); };
  SND.state = () => ({ ctx: ctx ? ctx.state : 'none', mood: curMood, scene: curScene, amb: amb ? amb.kind : null, file: !!fileEl });
  SND.set = (k, v) => {
    if (k === 'on') { SND.on = !!v; if (ctx) master.gain.setTargetAtTime(SND.on ? 1.6 : 0, now(), .15); if (fileEl) fileEl.volume = SND.on ? SND.vol.music : 0; }
    else { SND.vol[k] = v; if (ctx && bus[k]) bus[k].gain.setTargetAtTime(v, now(), .1); if (k === 'music' && fileEl) fileEl.volume = SND.on ? v : 0; }
  };
  // เบราว์เซอร์ให้เริ่มเสียงได้หลังผู้เล่นแตะหรือกดปุ่มครั้งแรกเท่านั้น
  const first = () => { SND.unlock(); };
  window.addEventListener('pointerdown', first, { capture: true });
  window.addEventListener('keydown', first, { capture: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (SND.on) ctx.resume(); });
})();
