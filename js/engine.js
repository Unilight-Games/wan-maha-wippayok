/* วันมหาวิปโยค : เครื่องเกม (ไม่มี AI ทุกการสุ่มใช้ seed เดียว เล่นซ้ำได้ผลเดิม) */
(function (G) {
  'use strict';

  /* ---------------------------------------------------------------- สุ่ม */
  function R(s) {
    let a = s.rs | 0; a = (a + 0x6D2B79F5) | 0; s.rs = a >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (s, n) => Math.floor(R(s) * n);
  const pick = (s, a) => a[ri(s, a.length)];
  const d6 = s => 1 + ri(s, 6);
  function wpick(s, items, wf) {
    let tot = 0; const ws = items.map(x => { const w = Math.max(0, wf(x)); tot += w; return w; });
    if (tot <= 0) return null;
    let r = R(s) * tot;
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r < 0) return items[i]; }
    return items[items.length - 1];
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function pickN(s, arr, n) { const a = arr.slice(), out = []; while (a.length && out.length < n) out.push(a.splice(ri(s, a.length), 1)[0]); return out; }
  const has = (s, id) => (s.pc.sk || []).includes(id);
  G.hasSkill = has;
  /* ทักษะการต่อสู้ (24 ธ.ค. Non สั่งให้มีผลมากกว่านี้) ผลเต็มเริ่มที่อายุ 16 ปีตามกติกาอายุขั้นต่ำของการสู้
     ใช้อาวุธเป็น: ได้เปรียบเมื่อต้องสู้ · แผลจากการต่อสู้ลดลงหนึ่ง (hurt) · ยืนขวางผู้บุก (acts.js) · ค่ายป้องกันแน่นขึ้น (G.safety)
     เจนศึก: ทอยเมื่อต้องสู้ +1 ยืนขวางมั่นขึ้น ค่ายแน่นขึ้นอีก · ได้เมื่อผ่านศึกมาตั้งแต่หกครั้งขึ้นไป (s.battles) */
  G.fighter = s => (has(s, 'fight') || (s.pc.adv || []).includes('fight')) && s.pc.age >= G.adultAt(s.pc.kin);
  G.veteran = s => has(s, 'veteran') && G.fighter(s);
  G.VET_AT = 6;
  const ad = (s, id) => !!(s.pc && s.pc.ad && s.pc.ad.includes(id));
  G.hasAd = ad;
  G.setFocus = (s, f) => { if (G.FOCUS[f]) s.focus = f; };
  const warmth = s => (s.pc.ad || []).reduce((n, id) => n + ((G.ADAPT[id] && G.ADAPT[id].warm) || 0), 0);
  G.npcAlive = (s, k) => s.comps.some(c => c.npc === k && c.alive);
  const cu = (s, ax, o) => !!(s.cult && s.cult[ax] === o);
  const bld = (s, id) => !!(s.home && s.home.b && s.home.b[id]);
  G.cu = cu; G.bld = bld;
  /* ระดับชุมชน (22 ธ.ค. ตามที่ Non สั่ง): ต้องผ่านทั้งจำนวนคน สิ่งปลูกสร้าง และความไว้ใจ ข้อไหนไม่ถึงก็หยุดที่ขั้นนั้น */
  G.pop = s => 1 + G.compsAlive(s).length + s.group.size;
  // ตัวเลขในหน้าจบ: s.led สะสมทั้งสายเลือด s.ledBase คือค่าตอนที่ทายาทรับช่วง (24 ธ.ค.)
  G.ledAll = s => { const L = s.led || {}; return { saved: L.saved || 0, fed: (L.fed || 0) + (L.ate || 0), killed: L.killed || 0, led: L.led || 0 }; };
  G.ledOwn = s => { const A = G.ledAll(s), B = s.ledBase ? G.ledAll({ led: s.ledBase }) : null; if (!B) return A; const o = {}; for (const k in A) o[k] = Math.max(0, A[k] - B[k]); return o; };
  // อยู่ฝั่งตะวันออกใกล้แกรนด์ฟอลไหม ดูจากป้าย east ของสถานที่หรือจุดเริ่ม (23 ธ.ค. เลิกใช้พิกัดแผนที่ ตามที่ Non สั่งให้ตัดระบบแผนที่ออก
  // สถานที่ใหม่จึงต้องมีแค่ชื่อกับจุดเริ่ม ไม่ต้องมีพิกัด)
  G.nearEast = s => { const P = G.PLACES[s.place]; if (!P) return false; if (P.east) return true; const sp = (P.spawns || []).find(x => x.l === s.spawnL); return !!(sp && sp.east); };
  G.homeTier = s => {
    if (!s.home) return -1;
    const pop = G.pop(s), b = Object.keys(s.home.b).length, tr = s.group.trust;
    if (s.col) return pop >= G.TIER_REQ[4].pop && b >= G.TIER_REQ[4].b && s.col.order >= 60 ? 4 : 3;
    let T = 0; for (let i = 1; i < G.TIER_REQ.length; i++) { const r = G.TIER_REQ[i]; if (pop >= r.pop && b >= r.b && tr >= r.trust) T = i; else break; }
    return T;
  };
  // สิ่งที่ยังขาดก่อนจะขึ้นขั้นถัดไป
  G.tierGap = s => {
    if (!s.home) return null; const T = G.homeTier(s), r = G.TIER_REQ[T + 1]; if (!r) return null;
    const pop = G.pop(s), b = Object.keys(s.home.b).length, tr = s.group.trust, miss = [];
    if (pop < r.pop) miss.push('คน ' + r.pop + ' (มี ' + pop + ')');
    if (b < r.b) miss.push('สิ่งปลูกสร้าง ' + r.b + ' (มี ' + b + ')');
    if (tr < r.trust) miss.push('ความไว้ใจ ' + (r.trust > 0 ? '+' : '') + r.trust + ' (มี ' + (tr > 0 ? '+' : '') + tr + ')');
    return { next: G.HOME_TIER[T + 1], miss };
  };
  G.caravanTier = s => { const p = G.pop(s); return p < 6 ? 0 : p < 16 ? 1 : 2; };
  /* ที่เก็บของ: ของเกินจากนี้เน่า ถูกสัตว์คุ้ยกิน หรือแบกไปไม่ไหว */
  // ข้อความผลของสิ่งปลูกสร้าง วิธีปรับตัว และขั้นของชุมชน เมื่ออยู่ในนิคมใช้ข้อความของนิคม (23 ธ.ค.)
  G.bfx = (s, id) => (s && s.col && G.BFX_COL && G.BFX_COL[id]) || G.BUILDINGS[id].fx;
  G.afx = (s, id) => (s && s.col && G.ADAPT_COL && G.ADAPT_COL[id]) || G.ADAPT[id].fx;
  G.tierFx = (s, T) => { const t = G.TIER_FX[T] || ''; return s && s.col && G.COL_STORE_FX ? t.replace(/^ที่เก็บของมากขึ้น/, G.COL_STORE_FX) : t; };
  G.cap = s => {
    const comps = G.compsAlive(s), carriers = 1 + comps.filter(c => c.age >= 10).length + s.group.size;
    const mouths = G.mouths(s);
    let food, fuel;
    if (s.col) {
      // ในนิคม ที่เก็บของคือของครัวเรือน ยุ้งฉางกับกองฟืนเป็นของนิคม
      const hm = 1 + comps.length;
      // ฝากยุ้ง (23 ธ.ค. ตามที่ Non เคาะ): บ้านในนิคมเก็บเสบียงกับฟืนได้พอใช้สองฤดู ส่วนที่เกินเข้ายุ้งกับกองฟืนของนิคม (ดู upkeep)
      // เดิมเก็บได้ 6 + 3 ต่อคน ครัวเรือนเต็มที่เก็บสามในสี่ของเวลา ถือเสบียงแปดถึงสิบสองฤดู และของที่ล้นเน่าทิ้ง
      const nn = G.needs(s);
      return { food: Math.max(2, Math.round(2 * nn.food)) + (ad(s, 'smoke') ? 2 : 0) + (ad(s, 'freeze') && s.t < 408 ? 2 : 0), fuel: Math.max(2, Math.round(2 * nn.fuel)), candle: 6 + 2 * hm };
    }
    if (s.home) {
      const T = Math.max(0, G.homeTier(s));
      food = 8 + 2 * mouths + 2 * T + (bld(s, 'store') ? 12 : 0) + (bld(s, 'smokehouse') ? 10 : 0);
      fuel = 8 + 2 * mouths + 2 * T + (bld(s, 'shelter') ? 4 : 0) + (bld(s, 'woodshed') ? 12 : 0);
    } else {
      food = 4 + 2 * carriers; fuel = 3 + 2 * carriers;
      if (s.caravan) { food += 10 * s.caravan.carts; fuel += 6 * s.caravan.carts; if (ad(s, 'herd')) food += 6; }
      if (ad(s, 'sledge')) { food += 6; fuel += 6; }
    }
    if (ad(s, 'freeze') && s.t < 408) food += 8;
    if (ad(s, 'smoke')) food += 6;
    const candle = s.home ? 10 + 2 * mouths : 6 + carriers;
    return { food, fuel, candle };
  };
  G.homeName = s => s.home ? s.home.name : '';
  // แท็กได้เปรียบทั้งหมดของตัวละคร มาจากทักษะที่รู้
  G.advTags = s => { const o = new Set(s.pc.adv || []); for (const id of s.pc.sk || []) for (const g of G.SKILLS[id].tags) o.add(g); for (const id of s.pc.ad || []) for (const g of (G.ADAPT[id] && G.ADAPT[id].tags) || []) o.add(g); if (G.magic) G.magic.tags(s, o); return o; };
  G.tagSource = (s, tag) => { if (G.magic) { const ms = G.magic.tagSrc(s, tag); if (ms) return ms; } for (const id of s.pc.sk || []) if (G.SKILLS[id].tags.includes(tag)) return 'ได้เปรียบเพราะคุณ' + G.SKILLS[id].k; for (const id of s.pc.ad || []) if (G.ADAPT[id] && (G.ADAPT[id].tags || []).includes(tag)) return 'ได้เปรียบเพราะคุณ' + G.ADAPT[id].k; if (s.pc.blood && G.BLOOD[s.pc.blood] && G.BLOOD[s.pc.blood].adv === tag) return 'ได้เปรียบจากเลือด' + G.BLOOD[s.pc.blood].n + 'ในตัวคุณ'; return 'ได้เปรียบจากพื้นเพของคุณ'; };
  /* ภาษา: ทักษะมีสามรูป n ชื่อหัวข้อ · k ประโยคที่บอกว่ารู้วิธีทำอะไร (รู้วิธีก่อไฟในหิมะ) · l สิ่งที่เรียน (วิธีก่อไฟในหิมะ) ใช้ต่อท้ายเรียน สอน ฝึก
     เรียกคน: ญาติใช้คำเรียกนำหน้าชื่อ (แม่เอเลม) คนอื่นใช้ชื่อเปล่า */
  G.skK = id => (G.SKILLS[id] && G.SKILLS[id].k) || G.SKILLS[id].n;
  G.skL = id => (G.SKILLS[id] && G.SKILLS[id].l) || G.SKILLS[id].n;
  G.andList = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(' ') + ' และ' + a[a.length - 1];
  G.KINREL = ['แม่', 'พ่อ', 'น้อง', 'พี่', 'ยาย', 'ตา', 'ปู่', 'ย่า', 'ลุง', 'ป้า', 'น้า', 'อา', 'พี่สาว', 'พี่ชาย', 'น้องสาว', 'น้องชาย', 'ลูก', 'ลูกสาว', 'ลูกชาย', 'หลาน'];
  /* ชื่อคนที่มีคำเรียกนำหน้า (แม่ ลุง ยาร์ล) ใส่คำเรียกเป็นแท็ก {แม่} ฟาเอลา หน้าเว็บแปลง {…} เป็นป้ายเล็กหน้าชื่อ (Non สั่ง 22 ธ.ค.) */
  G.tagName = (rel, name) => name ? (rel ? '{' + rel + '} ' + name : name) : (rel || '');
  G.petName = p => !p ? '' : G.tagName(p.kind === 'wolf' ? 'หมาป่า' : 'หมา', p.name);
  G.callName = c => !c ? '' : G.KINREL.includes(c.rel) ? G.tagName(c.rel, c.name) : c.name;
  /* ใจกลับมาได้อย่างไรหลังเสียสติเล็กน้อย เลือกตามสิ่งที่ตัวละครมีอยู่จริงตอนนั้น (Core V.2: ฟื้นสติจากเวลาที่อยู่กับคนที่ไว้ใจ) */
  G.cope = s => {
    const ppl = G.compsAlive(s).filter(c => c.age >= 6), o = [];
    for (const c of ppl.slice(0, 3)) {
      const n = G.callName(c);
      o.push('คืนนั้น' + n + 'นั่งเฝ้าอยู่ข้างกายคุณเงียบ ๆ โดยไม่เอ่ยถามสักคำ จนคุณผล็อยหลับไปได้เอง', n + 'ยื่นถ้วยน้ำอุ่นใส่มือคุณแล้วเอนกายนั่งพิงไหล่เอาไว้ ไออุ่นจากร่างนั้นค่อย ๆ ดึงสติของคุณให้กลับคืนมา', 'คุณเล่าให้' + n + 'ฟังจนหมดเปลือก เขานิ่งรับฟังอย่างเงียบงันโดยไม่เอ่ยขัดสักคำ และเพียงเท่านั้นก็มากพอจะยื้อใจคุณไว้ได้');
    }
    if (s.pet && s.pet.alive) o.push(G.petName(s.pet) + 'เดินมานอนขดทับปลายเท้าคุณตลอดทั้งคืน น้ำหนักและไออุ่นจากตัวมันช่วยกล่อมให้คุณหลับตาลงได้');
    if (has(s, 'music')) o.push('คุณฮัมบทเพลงเก่าแผ่วเบาในลำคอจนหัวใจค่อย ๆ สงบลง เป็นท่วงทำนองที่ไม่มีใครในยุคนี้ขับขานอีกแล้ว');
    if (has(s, 'calm')) o.push('คุณฝืนคุมจังหวะลมหายใจตามที่เคยฝึกฝน เข้าสี่ ค้างสี่ ออกสี่ กระทั่งปลายนิ้วที่สั่นระริกค่อย ๆ นิ่งลง');
    if (s.home && s.group.size > 0) o.push('เสียงพูดคุยแผ่วเบาของผู้คนใน{home}รอบกองไฟค่อย ๆ ดึงจิตใจของคุณให้กลับมาอยู่กับโลกความจริงทีละนิด');
    if (s.res.candle > 0 && s.t < 408) o.push('คุณจุดเทียนไขเล่มหนึ่งขึ้นแล้วนั่งจ้องเปลวไฟจนมันตั้งตรงนิ่งสนิท และหัวใจที่ว้าวุ่นของคุณก็พลันสงบนิ่งตามไปด้วย');
    if (!o.length) o.push('ไม่มีใครสักคนอยู่เคียงข้าง คุณนั่งกอดเข่าจ้องความมืดข้างกองไฟจนฟ้าสาง ก่อนจะฝืนลุกขึ้นออกไปทำงานต่อ เพราะความอดอยากไม่เคยรอให้ใครหายเศร้า', 'คุณพูดคุยกับตัวเองเสียงดังราวกับมีคนอื่นนั่งอยู่ด้วย จนน้ำเสียงของตัวเองกลับมาฟังคุ้นหูอีกครั้ง', 'คุณเดินย่ำวนรอบที่พักจนแข้งขาอ่อนล้า ปล่อยให้ความเหน็ดเหนื่อยทางกายกดทับความคลุ้มคลั่งในหัวให้สงบลงไปได้อีกหนึ่งคืน');
    return pick(s, o);
  };

  /* ---------------------------------------------------------------- คนข้างกาย */
  G.compsAlive = s => s.comps.filter(c => c.alive);
  // คนที่ตายจริง (28 ธ.ค.): ไม่นับคนที่ถูกพาตัวไป คนที่หายไปกับคู่อริ และคนที่หนีออกจากกลุ่มเอง
  G.deadComp = c => !c.alive && !c.taken && !['takenlost', 'gone'].includes(c.how);
  /* ปากที่ต้องเลี้ยง (23 ธ.ค. ปรับสมดุลหลังวัดว่าต้นกำเนิดที่มีเด็กติดตัว เช่น เด็กกำพร้า อดตายในองก์ 1 ราวครึ่งหนึ่ง):
     คนข้างกายอายุต่ำกว่าสิบสองกินครึ่งปาก คนในกลุ่มกินครึ่งปากตามเดิม */
  G.mouths = s => 1 + G.compsAlive(s).reduce((a, c) => a + ((c.age || 0) < 12 ? .5 : 1), 0) + Math.ceil((s.col ? 0 : s.group.size) / 2);
  /* รอดจากหิว หนาว และมืดในปีนั้นมาได้อย่างไร: เลือกตามสิ่งที่มีอยู่จริง และคงที่ตลอดปีเพื่อให้บันทึกซ้ำรวมเป็นบรรทัดเดียว */
  G.endure = (s, kind) => {
    const c = G.compsAlive(s).find(x => x.age >= 6), n = c ? G.callName(c) : '', pet = s.pet && s.pet.alive ? G.petName(s.pet) : '';
    const y = Math.floor(s.t / 12), sea = G.pk(s) === 'sea';
    const pool = kind === 'starve' ? [
      c ? 'คุณกับ' + n + 'แบ่งอาหารคำสุดท้ายกันคนละครึ่ง ก่อนจำใจเคี่ยวเปลือกต้นสนกับเศษหนังรองเท้าเก่ากินประทังชีวิตจนผ่านช่วงนรกนั้นมาได้' : 'คุณจำใจเคี่ยวเปลือกต้นสนกับเศษหนังรองเท้าเก่ากินประทังความหิวโหยจนผ่านช่วงนรกนั้นมาได้',
      sea ? 'คุณฝืนกลืนสาหร่ายคาว ๆ ที่ติดอวนกับเกล็ดปลาตากแห้งประทังชีพ จนเรือประคองตัวผ่านช่วงที่ท้องทะเลไร้ฝูงปลาไปได้' : 'คุณคุ้ยขุดรากหญ้าใต้ผืนหิมะมาต้มจนเปื่อยยุ่ย รสชาติทั้งขมปร่าและไม่อิ่มท้อง แต่อย่างน้อยก็พอต่อลมหายใจให้คุณลืมตาตื่นขึ้นมาในวันถัดไป',
      s.group.size > 0 ? 'ทุกคนในกลุ่มจำใจตกลงกินอาหารวันเว้นวันโดยสละสิทธิ์ให้เด็กกินก่อน ร่างกายทุกคนซูบผอมจนแก้มตอบ แต่คนส่วนใหญ่ยังคงตื่นขึ้นมาหายใจต่อได้' : 'คุณนอนนิ่งขดตัวให้มากที่สุดเพื่อสงวนเรี่ยวแรงและพลังงานอันน้อยนิด จนกัดฟันผ่านช่วงเวลาที่หาอาหารไม่ได้ไปอีกมื้อ'
    ] : kind === 'cold' ? [
      c ? 'คุณกับ' + n + 'นอนกอดรัดกันแน่นใต้ผ้าห่มทุกผืนที่มี แบ่งปันไออุ่นจากเนื้อหนังเพื่อยื้อลมหายใจผ่านคืนที่หนาวเหน็บที่สุด' : 'คุณขุดโพรงลึกเข้าไปในกองหิมะแล้วมุดตัวลงไปนอนขด ผนังหิมะช่วยกำบังลมกรีดเนื้อได้ดีกว่าที่ใครเคยคิด',
      pet ? 'คุณกอด' + pet + 'แนบอกไว้ตลอดทั้งคืน ไออุ่นจากร่างของมันช่วยยื้อชีวิตคุณให้ผ่านพ้นคืนที่หนาวจับกระดูกไปได้' : 'คุณยอมหักเผาไม้ทุกชิ้นที่ยังพอหยิบฉวยได้ทีละชิ้น ทั้งขาเก้าอี้และด้ามเครื่องมือ เพื่อให้เปลวไฟยื้อชีวิตผ่านคืนที่โหดร้ายที่สุด',
      s.group.size > 0 ? 'ทุกคนเบียดเสียดกันมานอนกองรวมอยู่ในห้องแคบห้องเดียว อุดปิดทุกรอยรั่วด้วยเศษผ้าและหญ้าแห้ง ไออุ่นจากลมหายใจของคนทั้งห้องช่วยยื้อชีวิตทุกคนไว้ได้' : 'คุณยัดหญ้าแห้งและเศษกระดาษบุเข้าใต้สาบเสื้อทุกชั้น แล้วกัดฟันเดินย่ำวนอยู่ในที่พักไม่ยอมหยุดพักจนฟ้าสางเพื่อไม่ให้เลือดแข็งตัว'
    ] : [
      c ? 'คุณกับ' + n + 'ผลัดกันเอ่ยเล่าเรื่องราวในความมืดจนผล็อยหลับไปทีละคน น้ำเสียงของอีกฝ่ายช่วยให้รัตติกาลอันไร้ที่สิ้นสุดพอมีขอบเขตให้ยึดเกาะ' : 'คุณนอนลืมตาโพลงนับจังหวะลมหายใจตัวเองกลางความมืดมิดจนสติค่อย ๆ วูบหลับไป',
      has(s, 'music') ? 'คุณเปล่งเสียงร้องบทเพลงเก่ากลางความมืดจนลำคอแหบแห้ง ปล่อยให้ท่วงทำนองฉุดลากเวลาให้เคลื่อนผ่านความหวาดผวาไป' : 'คุณวางฝ่ามือแนบผนังไว้ตลอดเวลาเพื่อยืนยันกับตัวเองว่ายังมีตัวตนอยู่ที่เดิม และรอคอยจนดวงตาค่อย ๆ ชินกับความมืดมิด',
      s.group.size > 0 ? 'คนในกลุ่มกุมมือต่อกันเป็นวงกลมกลางความมืด หากนิ้วของใครคลายหลุด คนข้างกายจะรีบเอ่ยเรียกชื่อดึงสติไว้ทันที' : 'คุณพูดคุยกับตัวเองเสียงดังก้องกลางความมืด ไล่เล่าความทรงจำที่ยังหลงเหลือทีละเรื่องจนกระทั่งรุ่งสาง'
    ];
    return pool[y % pool.length];
  };
  G.comp = s => s.comps.find(c => c.alive) || null;
  G.parentComp = s => s.comps.find(c => c.alive && (c.kind === 'mother' || c.kind === 'father')) || null;
  G.placeName = s => G.PLACES[s.place].n;

  function makeComp(s, kind, pcAge) {
    const d = G.COMP[kind];
    const sex = d.sex === '?' ? (R(s) < .5 ? 'm' : 'f') : d.sex;
    let age = d.age[0] + ri(s, d.age[1] - d.age[0] + 1);
    if (kind === 'sibling' || kind === 'kid') age = Math.max(3, pcAge + age);
    let rel = d.rel;
    if (kind === 'sibling') rel = sex === 'm' ? 'น้องชาย' : 'น้องสาว';
    if (kind === 'grand') rel = 'ยาย';
    if (kind === 'clan') rel = s.pc.kin === 'orc' ? 'ผู้เฒ่าของเผ่า' : s.pc.kin === 'swalan' ? 'ผู้นำตระกูล' : 'หัวหน้าฝูง';
    if (kind === 'kid' && s.pc.age < 4) rel = 'เด็กที่คุณรับไว้';
    const names = G.NAMES[s.pc.kin][sex];
    let name = pick(s, names), guard = 0;
    while ((name === s.pc.name || s.comps.some(c => c.name === name)) && guard++ < 20) name = pick(s, names);
    // สิ่งที่คนนี้รู้และสอนได้ ผู้ใหญ่ในบ้านรู้อาชีพของบ้าน เด็กยังไม่รู้อะไร จนกว่าคุณจะสอน
    const card = G.CARDS.find(x => x.id === s.pc.card);
    const trade = card ? card.teach : [];
    let sk = [];
    if (['mother', 'father', 'stranger', 'clan'].includes(kind)) sk = pickN(s, trade, kind === 'clan' ? 3 : 2);
    else if (kind === 'grand') sk = pickN(s, G.GRAND_TEACH, 1).concat(pickN(s, trade, 1));
    return { kind, rel, sex, age, name, kin: s.pc.kin, alive: true, sk: [...new Set(sk)] };
  }

  /* ---------------------------------------------------------------- ชีวิตใหม่ */
  G.newLife = function (seed, meta, opt) {
    if (!G._onceDone) { G.onceAll(); G._onceDone = 1; }
    opt = opt || {};
    const s = {
      v: 1, seed: seed >>> 0, rs: seed >>> 0, t: 0, act: 1, act3: 1, phase: 'birth', gen: 1, lineage: [],
      flags: {}, led: { fed: 0, saved: 0, killed: 0, led: 0, unasked: 0 }, noto: 0,
      res: {}, group: { size: 0, trust: 0 }, comps: [], pet: null, mem: [], used: {}, seen: [], log: [],
      sched: [], verbsAct: {}, lastUp: 0, notes: [], recent: (meta && meta.recent) || [],
      legUsed: Object.assign({}, meta && meta.legUsed) // แบบของคำปิดท้ายที่ใช้ไปแล้ว (deeds.js pickVar)
    };
    G.rollRealms(s);
    const unlocked = (meta && meta.unlocked) || {};
    const kinId = opt.kin || wpick(s, Object.keys(G.KIN_W), k => G.KIN_W[k]);
    const cards = G.CARDS.filter(c => c.kin === kinId);
    const cd = (opt.card && G.CARDS.find(c => c.id === opt.card)) || wpick(s, cards, c => c.w);
    const K = G.KINS[kinId];
    const sex = R(s) < .5 ? 'm' : 'f';
    const pc = s.pc = {
      kin: kinId, card: cd.id, sex, name: pick(s, G.NAMES[kinId][sex]), born: 0,
      age: cd.age[0] + ri(s, cd.age[1] - cd.age[0] + 1), st: {}, adv: cd.adv.slice(), fever: 0,
      arc: wpick(s, [0, 1, 2, 3, 4], i => cd.arc[i]), sub: kinId === 'beast' ? pick(s, G.BEAST_SUB) : null, ad: []
    };
    s.focus = 'mix'; s.yh = {}; s.caravan = null;
    for (const k of ['STR', 'AGI', 'VIT', 'PER', 'INF', 'INT']) pc.st[k] = (K.st[k] || 0) + (cd.st[k] || 0);
    if (pc.age <= 10 && kinId !== 'beast') pc.st.STR -= 1;
    s.res = Object.assign({ food: 0, fuel: 0, med: 0, candle: 0, salv: 0 }, cd.res);
    s.res.food = Math.max(2, s.res.food); s.res.fuel = Math.max(1, s.res.fuel); s.res.candle = Math.max(1, s.res.candle);
    for (const f of cd.flags || []) s.flags[f] = 1;
    pc.sk = [...new Set(cd.adv.map(a => G.TAG_SKILL[a]).filter(Boolean))];
    s.lessons = 0; s.use = {}; s.downs = G.DOWNTIMES.slice(); s.grown = [];
    s.home = null; s.cult = {}; s.leader = false; s.qh = []; s.homes = 0;
    s.place = cd.places ? pick(s, cd.places) : cd.place; // การ์ดที่เกิดได้หลายถิ่น (23 ธ.ค.)
    const sp = G.PLACES[s.place].spawns.filter(p => cd.tag ? p.tag === cd.tag : !p.tag);
    const spot = pick(s, sp); s.spawnL = spot.l; s.spawnX = spot.x; s.spawnY = spot.y; s.startPlace = G.PLACES[s.place].n;
    // คนข้างกาย
    const ck = pick(s, cd.comp);
    if (ck === 'both') { s.comps.push(makeComp(s, 'mother', pc.age)); s.comps.push(makeComp(s, 'father', pc.age)); }
    else if (ck === 'dog') s.pet = { name: pick(s, G.DOGNAMES), alive: true };
    else if (ck !== 'none') s.comps.push(makeComp(s, ck, pc.age));
    if (ck === 'kid') s.comps.push(makeComp(s, 'kid', pc.age));
    // ปมลับ
    const hasParent = !!G.parentComp(s);
    const sec = pick(s, G.SECRETS.filter(x => (!x.need || (x.need === 'parent' && hasParent)) && (!x.kin || x.kin.includes(kinId)) &&
      (!x.not || !x.not.includes(cd.id)) && (!x.only || x.only.includes(cd.id)) && (!x.place || x.place.includes(s.place)) &&
      (!x.age || pc.age >= x.age) && (!x.arc || pc.arc >= x.arc)));
    s.secret = sec.id; s.secretT = sec.t;
    if (sec.arcUp) pc.arc = Math.min(4, pc.arc + sec.arcUp);
    if (sec.id === 2) pc.arc = Math.min(4, pc.arc + 1);
    if (sec.id === 5) s.res.food += 3;
    if (sec.id === 11) pc.arc = 0;
    if (sec.id === 15) s.flags.feardark = 1;
    if (sec.id === 17) pc.arc = Math.min(4, pc.arc + 1);
    if (sec.id === 18) pc.st.PER += 1;
    // ปม 1 (23 ธ.ค. Non สั่งให้แก้): ไข้ของพ่อหรือแม่เดินจริง คนนั้นขึ้นเป็นคนข้างกายคนแรก และเหตุการณ์ "คนข้างเตียงติดโรค" ถูกนัดให้มาถึงภายในปีแรก
    if (sec.id === 1) { const p = G.parentComp(s); p.fever = 1; s.comps.splice(s.comps.indexOf(p), 1); s.comps.unshift(p); s.sched.push({ id: 'B1', t: 2 + ri(s, 8), sp: 1 }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); }
    pc.hpMax = Math.max(4, 8 + pc.st.VIT + (pc.st.STR > 0 ? 1 : 0) + (pc.age <= 10 ? -2 : 0));
    pc.hp = pc.hpMax;
    pc.sanMax = Math.max(3, 5 + pc.st.INF); pc.san = pc.sanMax;
    // จุดเริ่มต้น (22 ธ.ค. ตามที่ Non สั่ง): วันฟ้าดับของแต่ละชีวิตเริ่มคนละที่ หมุดโลกปีแรกที่ไม่ได้เจอกับตัวมาถึงเป็นข่าว
    const op = G.pickOpening(s, meta);
    // หมุดโลก
    for (const e of G.EVENTS.filter(e => e.L === 'A')) if (!(op && e.id === 'A1')) s.sched.push({ id: e.id, t: e.at[0] + ri(s, e.at[1] - e.at[0] + 1) });
    if (s.flags.sagesfleet) s.sched.push({ id: 'W0', t: 44 + ri(s, 12), from: 'ครอบครัวของคุณอยู่ในกลุ่มนักปราชญ์' });
    setEnd(s);
    s.unlockedAtBirth = unlocked;
    if (G.magic) G.magic.init(s);
    if (G.psi) G.psi.init(s); if (G.swalan) G.swalan.init(s);
    // ปมลับย้อนกลับมา: ผลตอนเกิดที่ต้องรอระบบเวท และนัดเหตุการณ์ของปมไว้ตั้งแต่เกิด (22 ธ.ค.)
    if (sec.fx) applyFx(s, sec.fx, null);
    if (sec.pay) { s.sched.push({ id: sec.pay[0], t: sec.pay[1] + ri(s, sec.pay[2] - sec.pay[1] + 1), sp: 1 }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); }
    if (G.sys && G.sys.born) G.sys.born(s, meta);
    return s;
  };

  /* จุดเริ่มต้น: อีเวนต์ชั้น O มี op = { kin, cards, pl, need, w, hit, next, nt, start, spawn, where }
     hit คือหมุดโลกปีแรกที่ชีวิตนี้เจอกับตัว ที่เหลือมาถึงเป็นข่าว และสุ่มเจอกับตัวเพิ่มอีกหนึ่งข้อครึ่งต่อครึ่ง
     วันฟ้าดับแบบเดิม (A1) ยังอยู่ในกองด้วยน้ำหนักน้อย · จุดเริ่มต้นที่เพิ่งเล่นในชีวิตก่อน ๆ ออกยากขึ้น */
  /* ลูกต่างเผ่า (22 ธ.ค. ตาม Astral Sea §การผสมข้ามเผ่าพันธุ์ ที่ Non สั่งให้ยึด)
     ออร์คแสดงลักษณะเด่น ลูกที่มีพ่อหรือแม่เป็นออร์คเป็นออร์คเสมอ · มนุษย์กับไนท์เอลฟ์ และมนุษย์สัตว์กับเผ่าอื่น เป็นลูกผสมแท้ที่สืบสายต่อได้
     Non เคาะ: มนุษย์+มนุษย์สัตว์ = เฟรัลบลัด · ลูกผสมแท้เป็นเผ่าของตัวเอง ได้จุดเด่นของทั้งสองฝ่ายและเจออีเวนต์ของทั้งสองเผ่า · หาคู่ต่างเผ่าได้ทุกคู่แต่มีราคาทางสังคม
     ชื่อเวลบอร์นของลูกมนุษย์กับไนท์เอลฟ์เป็นชื่อที่ผมเสนอ รอ Non เคาะ */
  G.HYBRID = { veilborn: ['rimmen', 'nightelf'], feral: ['rimmen', 'beast'], stalker: ['nightelf', 'beast'] };
  G.BLOOD = { shadow: { n: 'ชาโดว์ออร์ค', adv: 'dark' }, berserk: { n: 'เบอร์เซอร์กัน', adv: 'fight' }, rimmenorc: { n: 'ออร์คเลือดมนุษย์', adv: null } };
  (function () {
    const def = { veilborn: { n: 'เวลบอร์น', life: 185, lifeMax: 210, oldAt: 110 }, feral: { n: 'เฟรัลบลัด', life: 70, lifeMax: 85, oldAt: 45 }, stalker: { n: 'สตอล์กเกอร์', life: 135, lifeMax: 160, oldAt: 85, st: { INF: -1 } } };
    const av = (a, b) => Math.round((a + b) / 2);
    for (const [id, ps] of Object.entries(G.HYBRID)) {
      const A = G.KINS[ps[0]], B = G.KINS[ps[1]], st = {};
      for (const k of ['STR', 'AGI', 'VIT', 'PER', 'INF', 'INT']) st[k] = Math.max(A.st[k] || 0, B.st[k] || 0);
      Object.assign(st, def[id].st || {});
      G.KINS[id] = { n: def[id].n, st, life: def[id].life, lifeMax: def[id].lifeMax, adultAt: av(A.adultAt, B.adultAt), mateAt: av(A.mateAt, B.mateAt), fertileTo: av(A.fertileTo, B.fertileTo), oldAt: def[id].oldAt, parents: ps.slice() };
      G.NAMES[id] = { m: G.NAMES[ps[0]].m.concat(G.NAMES[ps[1]].m), f: G.NAMES[ps[0]].f.concat(G.NAMES[ps[1]].f) };
    }
  })();
  G.kinsOf = s => (G.KINS[s.pc.kin] && G.KINS[s.pc.kin].parents) || [s.pc.kin];
  // วัยของเผ่า (ข้อ 24): ตัดสินใจเอง หาคู่ และมีลูก · คนข้างกายใช้เผ่าของตัวเอง
  const KN = k => G.KINS[k] || G.KINS.rimmen;
  G.adultAt = k => KN(k).adultAt || 16;
  G.adultAge = s => G.adultAt(s.pc.kin);
  G.isAdult = s => s.pc.age >= G.adultAge(s);
  G.compAdult = (s, c) => c.age == null || c.age >= G.adultAt(c.kin || s.pc.kin);
  G.mateAge = s => KN(s.pc.kin).mateAt || 18;
  G.fertileTo = k => KN(k).fertileTo || 46;
  // อายุขัยของคนหนึ่งคน (ข้อ 26): เผ่ากำหนดช่วง บาดแผลฉกรรจ์และการป่วยหนักหักออกครั้งละหนึ่งปี
  // วัยชรา (29 ธ.ค. Non สั่ง): เรียนทักษะใหม่ไม่ได้ และไม่ออกไปทำงานกับคนอื่น · บาดแผลที่หักอายุขัยทำให้แก่เร็วขึ้นด้วย · สวาลานไม่แก่
  G.oldAt = (kin, mod) => { const K = KN(kin); if (K.ageless) return Infinity; return (K.oldAt || Math.round(K.life * .6)) + (mod || 0); };
  G.pcOld = s => s.pc.age >= G.oldAt(s.pc.kin, s.pc.lifeMod);
  G.compOld = (s, c) => c.age != null && c.age >= G.oldAt(c.kin || s.pc.kin, c.lifeMod);
  // สอนและเรียนกับคนข้างกายได้เมื่อผูกพันกันแล้วขึ้นไป (29 ธ.ค. Non สั่ง)
  // 30 ธ.ค. Non เคาะตามคำแนะนำ: คนในครอบครัว (พ่อแม่ ปู่ย่าตายาย พี่น้อง คู่ครอง ลูก) นับว่าผูกพันไว้ก่อน เว้นแต่ความสัมพันธ์ติดลบ · คนนอกต้องผูกพันจริง
  G.isFamily = c => ['mother', 'father', 'grand', 'sibling', 'partner'].includes(c.kind) || (G.myKid && G.myKid(c));
  G.bonded = c => (c.bd || 0) >= 1 || (G.isFamily(c) && (c.bd || 0) >= 0);
  G.lifeSpan = (kin, mod) => { const K = KN(kin); if (K.ageless) return null; return { from: K.life + (mod || 0), to: K.lifeMax + (mod || 0) }; };
  G.isKin = (s, k) => s.pc.kin === k || G.kinsOf(s).includes(k);
  const pureOf = k => (G.KINS[k] && G.KINS[k].parents) || [k];
  G.childKin = (mother, father) => {
    const u = [...new Set(pureOf(mother).concat(pureOf(father)))];
    if (u.includes('orc')) return 'orc';
    if (u.length === 1) return u[0];
    if (u.length === 2) for (const [id, ps] of Object.entries(G.HYBRID)) if (ps.every(x => u.includes(x))) return id;
    return mother;
  };
  G.bloodOf = (mother, father) => {
    const u = [...new Set(pureOf(mother).concat(pureOf(father)))];
    if (!u.includes('orc') || u.length === 1) return null;
    return u.includes('nightelf') ? 'shadow' : u.includes('beast') ? 'berserk' : 'rimmenorc';
  };
  G.carrierKin = s => s.pc.sex === 'f' ? s.pc.kin : (G.partner(s) ? G.partner(s).kin : s.pc.kin);
  G.renameComp = (s, name, to) => {
    const c = s.comps.find(x => x.name === name && x.mine); to = String(to || '').replace(/[{}<>]/g, '').trim().slice(0, 24);
    if (!c || !to || s.comps.some(x => x !== c && x.name === to) || to === s.pc.name) return false;
    // แก้เฉพาะบรรทัดในบันทึกชีวิตที่รู้แน่ว่าพูดถึงเด็กคนนี้ (วันที่ได้อุ้ม และการสอน) ชื่อที่ผู้เล่นตั้งอาจเป็นคำธรรมดาอย่างฟ้าหรือหิมะ จึงไม่ไล่แทนคำทั้งบันทึก
    const was = c.name;
    for (const m of s.mem) {
      if (m.x === 'ได้อุ้ม' + was + 'เป็นครั้งแรก') m.x = 'ได้อุ้ม' + to + 'เป็นครั้งแรก';
      else if (m.x.startsWith('สอน') && m.x.endsWith('ให้' + was)) m.x = m.x.slice(0, -was.length) + to;
    }
    if (c.bornT !== s.t) {
      const last = s.mem[s.mem.length - 1];
      if (last && last.t === s.t && last.rnTo === was) { last.rnTo = to; last.x = 'เปลี่ยนชื่อ' + c.rel + 'จาก' + last.rnFrom + 'เป็น' + to; }
      else s.mem.push({ t: s.t, x: 'เปลี่ยนชื่อ' + c.rel + 'จาก' + was + 'เป็น' + to, rnFrom: was, rnTo: to });
    }
    c.name = to; return true;
  };

  /* คู่ครองและลูก (22 ธ.ค. ตามที่ Non สั่ง): อีเวนต์ชั้น L มี fam = meet court wed child birth life kid · sex · kin
     ทุกเรื่องต้องอายุ 18 ปีขึ้นไป · ผู้เล่นเลือกเองในแถบข้างว่าจะมองหาคู่ไหม และเมื่อมีคู่แล้วจะมีลูกไหม */
  G.REL_MATE = { rimmen: { m: 'ภรรยา', f: 'สามี' }, nightelf: { m: 'คู่ชีวิต', f: 'คู่ชีวิต' }, orc: { m: 'คู่เคียงไฟ', f: 'คู่เคียงไฟ' }, beast: { m: 'คู่ในฝูง', f: 'คู่ในฝูง' } };
  G.FAM = {
    none: { n: 'ยังไม่คิดเรื่องคู่', d: 'เรื่องหัวใจยังมาหาคุณได้ แต่นาน ๆ ครั้ง' },
    seek: { n: 'มองหาคู่ครอง', d: 'เรื่องที่พาไปพบใครสักคนจะมาถึงบ่อยขึ้น' },
    wait: { n: 'ยังไม่อยากมีลูก', d: 'อยู่ด้วยกันสองคนไปก่อน' },
    child: { n: 'อยากมีลูก', d: 'เรื่องที่อาจได้ลูกจะมาถึง ลูกคือปากที่ต้องเลี้ยงเพิ่ม' }
  };
  /* ความเป็นอยู่ดีพอให้คู่ครองอยากมีลูก (28 ธ.ค. Non สั่ง): แต้มความเป็นอยู่เกิน 50 ทุกด้าน และอาหารกับฟืนในคลังไม่ขาด
     มีนิคม ใช้ความปลอดภัย สุขภาพ ระเบียบ ข้าวในยุ้ง และความอุ่น · ไม่มีนิคม ใช้เลือด สติ ความไว้ใจ และของในบ้าน */
  G.wellbeing = s => {
    const c = s.col, pct = (a, b) => Math.round(100 * a / Math.max(1, b)), LK = s.lack || {}, L = ['food', 'fuel'].filter(k => LK[k] != null && s.t - LK[k] <= 6); // ไม่ขาดในหกเดือนที่ผ่านมา (28 ธ.ค.)
    const o = { 'เลือด': pct(s.pc.hp, s.pc.hpMax), 'สติ': pct(s.pc.san, s.pc.sanMax) };
    if (c) Object.assign(o, { 'ความปลอดภัย': c.safe, 'สุขภาพ': c.health, 'ระเบียบ': c.order });
    else o['ความไว้ใจในกลุ่ม'] = s.group ? Math.max(0, Math.min(100, 50 + (s.group.trust || 0) * 10)) : 60;
    o['อาหารในคลัง'] = L.includes('food') ? 0 : Math.min(100, 30 + (c ? (c.grain || 0) * 4 : s.res.food * 8));
    o['ฟืนในคลัง'] = L.includes('fuel') ? 0 : Math.min(100, 30 + (c ? (c.heat || 0) * 4 : s.res.fuel * 8));
    return o;
  };
  G.goodLife = s => { const w = G.wellbeing(s); return Object.values(w).every(v => v > 50); };
  G.partner = s => s.comps.find(c => c.kind === 'partner' && c.alive) || null;
  G.mateName = s => { const P = G.partner(s); if (P) return P.name; const n = s.court && s.npc && s.npc[s.court]; return n ? n.name : 'คนคนนั้น'; };
  G.myKids = s => G.compsAlive(s).filter(c => c.kind === 'kid' && c.mine);
  // ลูกของตัวละคร: ลูกที่เกิดเองกับเด็กที่รับมาเลี้ยง (29 ธ.ค. ตรวจพบ: เพื่อนในบ้านเลี้ยงเด็ก หลาน และพี่น้องของทายาทเคยถูกนับเป็นลูก)
  G.myKid = c => c.kind === 'kid' && (!!c.mine || c.rel === 'เด็กที่คุณรับไว้');
  G.setFam = (s, v) => { if (G.FAM[v]) s.fam = v; };
  // เรื่องหัวใจของแต่ละเผ่า (29 ธ.ค. Non แจ้งว่าเผ่าอื่นหาคู่ยาก): สวาลานไม่มีเรื่องหัวใจของตัวเอง จึงใช้ของมนุษย์ เพราะสืบเชื้อสายมาจากมนุษย์ที่ถูกทดลอง
  G.loveKins = s => s.pc.kin === 'swalan' ? ['swalan', 'rimmen'] : G.kinsOf(s);
  // เผ่าที่อายุขัยสั้นมีเวลาเป็นหนุ่มสาวน้อยกว่า เรื่องพบกันจึงมาถี่ขึ้นตามความเร็วของชีวิต (มนุษย์สัตว์ราว 1.8 เท่า ออร์คาริมราว 1.4 เท่าของมนุษย์)
  G.lovePace = s => { const K = G.KINS[s.pc.kin] || {}; return K.ageless ? 1 : Math.max(1, Math.min(2, 100 / (K.life || 100))); };
  G.famOk = (s, e) => {
    if (e.sex && e.sex !== s.pc.sex) return false;
    if (e.kin && !G.loveKins(s).some(k => e.kin.includes(k))) return false;
    if (s.pc.age < G.mateAge(s) || G.pk(s) === 'sea') return false;
    const P = G.partner(s), M = s.court && s.npc && s.npc[s.court];
    switch (e.fam) {
      case 'meet': return !P && !s.court && (!e.mateKin || !G.loveKins(s).includes(e.mateKin));
      case 'court': return !P && !!M && !!e.cross === !!s.courtX;
      case 'wed': return !P && !!M && (s.courtN || 0) >= 2 && !!e.cross === !!s.courtX;
      case 'child': return !!P && s.fam === 'child' && G.goodLife(s) && !s.preg && G.myKids(s).length < 6 && (s.pc.sex === 'f' ? s.pc.age <= G.fertileTo(s.pc.kin) : P.age <= G.fertileTo(P.kin || s.pc.kin));
      case 'birth': return false;
      case 'life': return !!P;
      case 'kid': return G.myKids(s).some(c => c.age >= 4);
    }
    return true;
  };
  // เรื่องหัวใจมาตามเวลา (29 ธ.ค.): ปีหนึ่งมีเรื่องให้เล่นไม่กี่เรื่อง ถ้าปล่อยให้สุ่มอย่างเดียว คนโสดอาจรอนานหลายสิบปี
  // ยังไม่มีใคร: ราวทุก 2 ปีครึ่งมีเรื่องพบกันหนึ่งครั้ง · กำลังคบหา: ราวทุก 10 เดือนเรื่องเดินหน้า · เผ่าอายุสั้นถี่ขึ้นตาม G.lovePace
  G.loveDue = s => {
    if (s.pc.age < G.mateAge(s) || G.pk(s) === 'sea' || s.t < 12 || G.partner(s)) return false;
    const gap = Math.round((s.court ? 10 : 30) / G.lovePace(s) * (!s.court && G.pcOld(s) ? 3 : 1)); // วัยชรา: เรื่องพบคนใหม่ห่างขึ้นสามเท่า (30 ธ.ค.)
    return s.t - (s.loveT == null ? -999 : s.loveT) >= gap;
  };
  function famBeat(s) {
    if (s.pc.age < G.mateAge(s) || G.pk(s) === 'sea' || s.t < 12) return null;
    const P = G.partner(s); let stage = null, p = 0;
    if (!P && s.court) { stage = (s.courtN || 0) >= 2 ? ['wed', 'court'] : ['court']; p = .7; }
    else if (!P && !s.court) { stage = ['meet']; p = Math.min(.6, (s.fam === 'seek' ? .45 : .22) * G.lovePace(s)) * (G.pcOld(s) ? .35 : 1); } // ไม่มีปุ่มมองหาคู่แล้ว (28 ธ.ค.) เรื่องพบกันมาเองเป็นระยะ
    else if (P && s.fam === 'child' && !s.preg && G.goodLife(s)) { stage = ['child']; p = .6; }
    else if (P && s.fam !== 'child' && !s.preg && G.goodLife(s) && (s.wantAskT == null || s.t - s.wantAskT >= (s.fam === 'nochild' ? 36 : 12))) { s.wantAskT = s.t; return G.EVENTS.find(e => e.id === 'FW1') || null; }
    if (stage && stage[0] !== 'child' && G.loveDue(s)) p = 1;
    if (!stage || R(s) >= p) return null;
    const pool = G.EVENTS.filter(e => e.fam && stage.includes(e.fam) && eligible(s, e));
    if (!pool.length) return null;
    if (stage[0] !== 'child') s.loveT = s.t;
    const wed = pool.filter(e => e.fam === 'wed');
    if (wed.length && R(s) < .6) return pick(s, wed);
    const same = pool.filter(e => !e.cross), cross = pool.filter(e => e.cross);
    return cross.length && (!same.length || R(s) < .2) ? pick(s, cross) : pick(s, same.length ? same : pool);
  }
  // เรื่องพบกัน คบหา ผูกชีวิต และเลี้ยงลูกเกิดซ้ำได้เมื่อเวลาผ่านไป เพราะชีวิตหนึ่งอาจรักมากกว่าหนึ่งครั้ง และมีลูกมากกว่าหนึ่งคน
  for (const e of G.EVENTS) if (e.fam && !e.rep) { const r = { meet: 60, court: 24, wed: 60, kid: 36 }[e.fam]; if (r) e.rep = r; }
  // Astral: ออร์คตั้งครรภ์แต่ละครั้งใช้พลังมาก มีลูกไม่ถี่ · มนุษย์สัตว์เพิ่มประชากรเร็วที่สุดเมื่อมีทรัพยากรพอ
  for (const e of G.EVENTS) if (e.fam === 'child' && e.kin) e.rep = e.kin.includes('orc') ? 36 : e.kin.includes('beast') ? 12 : e.rep;
  G.famW = (s, e) => (e.cross ? .25 : 1) * ({ meet: s.fam === 'seek' ? 4 : .3, court: s.fam === 'seek' ? 3 : 1.6, wed: 3, child: 3.5, life: 1.1, kid: 1.3 }[e.fam] || 1);
  G.BEATS0 = ['A2', 'A3', 'A4', 'A5', 'A6', 'A7'];
  G.opFits = (s, e) => { const o = e.op; try { return (!o.kin || G.kinsOf(s).some(k => o.kin.includes(k))) && (!o.cards || o.cards.includes(s.pc.card)) && (!o.pl || o.pl.includes(G.pk(s))) && (!o.need || !!o.need(s)); } catch (err) { return false; } };
  G.pickOpening = function (s, meta) {
    const ops = (meta && meta.ops) || [], rec = (meta && meta.recent) || [];
    const pool = G.EVENTS.filter(e => e.op && G.opFits(s, e));
    const a1 = { id: 'A1', op: { w: .45, hit: ['A2', 'A3'] } };
    const e = wpick(s, pool.concat([a1]), e => (e.op.w || 1) * (e.op.cards ? 1 + 2.5 / e.op.cards.length : 1) * (ops.includes(e.id) ? .12 : rec.some(r => r.includes(e.id)) ? .3 : 1));
    const o = e.op, lived = new Set(o.hit || []);
    const rest = G.BEATS0.filter(b => !lived.has(b));
    if (rest.length && R(s) < .5) lived.add(pick(s, rest));
    s.news = {}; for (const b of G.BEATS0) if (!lived.has(b)) s.news[b] = 1;
    s.newsq = [];
    if (e.id === 'A1') { s.opening = 'A1'; return null; }
    s.opening = e.id;
    if (o.spawn) s.spawnL = typeof o.spawn === 'function' ? o.spawn(s) : o.spawn;
    if (o.start) applyFx(s, o.start, null);
    if (o.hp) s.pc.hp = Math.max(1, s.pc.hp - o.hp);
    s.sched.push({ id: e.id, t: -1 });
    if (o.next) s.sched.push({ id: o.next, t: o.nt[0] + ri(s, o.nt[1] - o.nt[0] + 1), from: val(s, e.title) });
    return e;
  };
  G.opWhere = s => { const e = s.opening && s.opening !== 'A1' && G.EVENTS.find(x => x.id === s.opening); return e ? G.fmt(s, val(s, e.op.where)) : null; };

  // เซฟจากรุ่นก่อนมีทักษะ ยังไม่มีบทเรียน เติมค่าให้ครบ
  G.migrate = function (s) {
    if (!s || !s.pc) return s;
    if (!s.pc.sk) { const cd = G.CARDS.find(c => c.id === s.pc.card); s.pc.sk = [...new Set(((cd && cd.adv) || s.pc.adv || []).map(a => G.TAG_SKILL[a]).filter(Boolean))]; }
    if (s.lessons == null) s.lessons = 0;
    if (!s.mag && G.magic) G.magic.init(s);
    if (!s.psi && G.psi) G.psi.init(s);
    if (!s.use) s.use = {};
    if (!s.grown) s.grown = [];
    if (!s.downs) s.downs = G.DOWNTIMES.filter(x => x > s.t);
    if (s.endY && s.endY > 62) setEnd(s);
    if (!s.endY) { setEnd(s); s.downs = G.DOWNTIMES.filter(x => x > s.t); for (const e of G.EVENTS.filter(e => e.L === 'A' && e.at[0] > 60)) if (!s.used[e.id] && !s.sched.some(x => x.id === e.id)) s.sched.push({ id: e.id, t: e.at[0] + ri(s, e.at[1] - e.at[0] + 1) }); s.sched.sort((a, b) => a.t - b.t); }
    for (const c of s.comps) if (!c.sk) c.sk = [];
    const REN = { 'ย่านตลาดล่าง': 'ย่านตลาดริมท่าน้ำ', 'นาข้าวใต้ทะเลสาบโอเรซอล': 'ทุ่งนาทางใต้ของทะเลสาบโอเรซอล', 'ท่าปลาของสันนิบาตเทรฟคิธ': 'ท่าเรือประมงของสันนิบาตเทรฟคิธ' };
    if (REN[s.spawnL]) s.spawnL = REN[s.spawnL];
    if (s.home && s.home.name) for (const k in REN) s.home.name = s.home.name.replace(k, REN[k]);
    if (s.cult == null) s.cult = {}; if (s.qh == null) s.qh = []; if (s.home === undefined) s.home = null; if (s.homes == null) s.homes = 0;
    if (!s.focus) s.focus = 'mix'; if (!s.pc.ad) s.pc.ad = []; if (!s.yh) s.yh = {}; if (s.caravan === undefined) s.caravan = null;
    return s;
  };

  G.begin = function (s) { s.phase = 'event'; G.next(s); return s; };

  /* ---------------------------------------------------------------- ข้อความ */
  /* ชื่ออาณาจักรของแต่ละชีวิต (24 ธ.ค. Non สั่งให้สุ่มใหม่ทุกรอบ): ข้อความเขียนด้วยชื่อเดิมใน G.STATES
     ทุกชีวิตจับชื่อแปดชื่อจาก G.REALM_POOL รวมชื่อเดิม ด้วยตัวสุ่มของตัวเองจาก seed จึงไม่กระทบลำดับสุ่มของเรื่อง
     ทายาทอยู่ในโลกเดียวกันจึงใช้ชื่อชุดเดิมต่อ ชีวิตใหม่ได้ชุดใหม่ */
  G.REALM_CORE = { hendorn: 'เฮนดอร์น', urvaldan: 'อูร์วาลดัน', fiorkan: 'ฟิออร์คาน', gorcang: 'กอร์ชาง', borrhek: 'บอร์เร็ค', paktkan: 'พัคท์คาน', trevkith: 'เทรฟคิธ', prathkan: 'พราธคาน' };
  G.rollRealms = function (s) {
    let x = (s.seed ^ 0x5bd1e995) >>> 0 || 1;
    const rnd = n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; };
    const pool = [...new Set((G.REALM_POOL || []).concat(Object.values(G.REALM_CORE)))];
    const out = {};
    for (const k of Object.keys(G.REALM_CORE)) { const i = rnd(pool.length); out[k] = pool.splice(i, 1)[0]; }
    s.realm = out;
  };
  let realmRe = null;
  G.realmText = function (s, str) {
    if (!s || !s.realm || typeof str !== 'string') return str;
    if (!realmRe) realmRe = new RegExp(Object.values(G.REALM_CORE).join('|'), 'g');
    const back = {}; for (const k in G.REALM_CORE) back[G.REALM_CORE[k]] = s.realm[k] || G.REALM_CORE[k];
    return str.replace(realmRe, m => back[m] || m);
  };
  G.fmt = function (s, str) {
    if (!str) return '';
    const c = G.comp(s), p = G.parentComp(s);
    return G.realmText(s, String(str).replace(/\{p\}/g, s.pc.name).replace(/\{c\}/g, c ? c.name : 'คนข้างกาย').replace(/\{cr\}/g, c ? (G.KINREL.includes(c.rel) ? c.rel : c.name) : 'คนข้างกาย').replace(/\{cc\}/g, c ? G.callName(c) : 'คนข้างกาย')
      .replace(/\{pr\}/g, p ? p.rel : 'พ่อแม่').replace(/\{lk\}/g, s.lockedName || 'คนที่ถูกขัง')
      .replace(/\{pet\}/g, s.pet ? s.pet.name : 'มัน').replace(/\{home\}/g, s.home ? s.home.name : 'ที่หลบ')
      .replace(/\{n:(\w+)\}/g, (m, k) => (s.npc && s.npc[k] ? s.npc[k].name : 'เขา'))
      .replace(/\{place\}/g, G.placeName(s)).replace(/\{spawn\}/g, s.spawnL)
      .replace(/\{mate\}/g, G.mateName(s)).replace(/\{matekin\}/g, () => { const P = G.partner(s), n = P || (s.court && s.npc && s.npc[s.court]); return n && G.KINS[n.kin] ? G.KINS[n.kin].n : 'อีกฝ่าย'; }).replace(/\{kid\}/g, () => { const k = G.myKids(s).sort((a, b) => a.age - b.age)[0]; return k ? k.name : 'ลูก'; }));
  };
  const val = (s, x) => typeof x === 'function' ? x(s) : x;

  /* ---------------------------------------------------------------- เลือกอีเวนต์ */
  const LAYER_W = { L: 1, B: 1, C: 1.25, D: 1, E: .8, F: .9, G: 1.6, S: 1.3, U: 1.8, W: 1.2, V: 1.4, I: 2.2, J: 1.8 };
  /* อีเวนต์ไม่ซ้ำในเส้นทางการเล่น (27 ธ.ค. Non สั่ง ข้อ 3 และ 16): เรื่องเล่าทุกเรื่องเกิดได้ครั้งเดียวต่อเส้นทาง รวมทายาท
     ยกเว้นจังหวะของระบบ (beatOnly) ที่ต้องกลับมาตามอาการ เช่น ไข้มานา ผู้แสยะยิ้มในบ้าน และคืนที่ถามความปรารถนา
     ซึ่งเปลี่ยนเนื้อเรื่องตามครั้งที่เจอแทน (G.nth) */
  G.onceAll = function () { for (const e of G.EVENTS) if (e.rep && !e.beatOnly && !e.keepRep) { e._rep = e.rep; delete e.rep; } };
  G.nth = (s, id) => ((s.nth || {})[id] || 0); // ครั้งที่เท่าไรที่เรื่องนี้ขึ้น นับจาก 1 หลังเริ่มฉาก
  // เรื่องที่เนื้อเรื่องต้องมีหิมะ (30 ธ.ค.): เกิดเฉพาะหน้าหนาวหรือก่อนแสงแรก · ตรวจจากชื่อเรื่องและเนื้อเรื่องครั้งแรกที่เจอแล้วจำไว้
  const SNOWY = /พายุหิมะ|หิมะตก|หิมะโปรย|หิมะโหม|หิมะสาด|หิมะที่ตกค้าง|นับคืนหิมะ|น้ำแข็งบาง|ผิวน้ำแข็ง|แผ่นน้ำแข็ง|ใต้น้ำแข็ง|หลุมหิมะ|ถ้ำหิมะ|ลมหนาวพัด|ลมหนาวกรรโชก|ลมหนาวกรีด|หนาวจัด|ทุ่งหิมะ|กองหิมะ|ผืนหิมะ|หิมะทับถม|หิมะท่วม|หิมะหนา|โกยหิมะ|ขุดหิมะ|ม่านหิมะ|หิมะเก่า|หิมะใหม่|เกล็ดหิมะ|หล่มหิมะ/;
  G.snowBound = e => {
    if (e._snow != null) return e._snow;
    if (/^(A\d|Y$|W|H0)/.test(e.id) || ['meet', 'court', 'wed', 'child', 'birth'].includes(e.fam)) return (e._snow = false);
    const o = []; const w = x => { if (x == null) return; if (typeof x === 'string') o.push(x); else if (typeof x === 'function') o.push(x.toString()); else if (Array.isArray(x)) x.forEach(w); };
    w([e.title, e.text]); return (e._snow = SNOWY.test(o.join(' ')));
  };
  function eligible(s, e) {
    if (e.L === 'A' || e.L === 'K' || e.L === 'Z' || e.L === 'O') return false;
    if (G.snowing && !G.snowing(s) && G.snowBound(e)) return false;
    if (e.fam && !G.famOk(s, e)) return false;
    if (e.rep) { if (s.usedAt && s.usedAt[e.id] != null && s.t - s.usedAt[e.id] < e.rep) return false; } else if (s.used[e.id]) return false;
    if (G.pk(s) === 'sea' ? !(e.pl && e.pl.includes('sea')) : (e.pl && e.pl.includes('sea') && e.pl.length === 1)) return false;
    if (e.home && !s.home) return false;
    if (e.car && !s.caravan) return false;
    if (e.nocar && s.caravan) return false;
    if (e.leader && !s.leader) return false;
    if (G.AGE_EV && s.pc.age < G.adultAge(s) && G.AGE_EV.has(e.id)) return false; // ต่อสู้ นำกลุ่ม หรือปกป้องคนอื่นได้ตั้งแต่อายุ 16 ปี (data_age.js)
    if (e.a && !e.a.includes(s.act)) return false;
    if (!e.a && e.L === 'C' && s.act >= 4) return false;
    if (e.pl && !G.plOk(e, s)) return false;
    if (e.kin && !(e.fam ? G.loveKins(s) : G.kinsOf(s)).some(k => e.kin.includes(k))) return false;
    try { if (e.need && !e.need(s)) return false; } catch (err) { return false; }
    return true;
  }
  // ของที่ขาดภายในหนึ่งปีที่ผ่านมา
  function lackNow(s) { const L = s.lack || {}, out = []; for (const k of ['food', 'fuel', 'candle']) if (L[k] != null && s.t - L[k] <= 12) out.push(k); return out; }
  G.lackNow = lackNow;
  // ทรัพยากรที่อีเวนต์หนึ่งมีทางให้ได้ (คิดจากผลของทุกตัวเลือก)
  function gives(e) {
    if (e._gives) return e._gives;
    const o = new Set();
    for (const c of e.ch || []) for (const k of ['ok', 'mix', 'res']) { const fx = c[k] && c[k][1]; if (typeof fx === 'string') for (const m of fx.matchAll(/(food|fuel|candle)\+\d/g)) o.add(m[1]); }
    for (const k of e.gives || []) o.add(k);
    return (e._gives = o);
  }
  G.QUIET = G.QUIET_ERA || { id: 'Q', L: 'Q', title: 'หลายสัปดาห์ที่เงียบงัน', art: s => G.pk(s) === 'sea' ? 'k04_frozen_sea' : s.act === 1 ? 'g01_ruined_street' : 'g04_snow_camp', v: [],
    text: s => G.pk(s) === 'sea'
      ? 'หนึ่งปีกลางทะเลบนแพเหล็กเคลื่อนผ่านไปเหมือนเกลียวคลื่นที่ไม่เคยหยุดซัด ปลาเค็ม เสียงโซ่กระทบกัน ม่านหมอก และเสียงผู้คนตะโกนเรียกชื่อกันกลางความมืด ไม่มีภัยพิบัติใดเกิดซ้ำ ซึ่งบนท้องทะเลนี้ถือเป็นความเมตตาอย่างที่สุดแล้ว'
      : 'หลายสัปดาห์เคลื่อนผ่านไปท่ามกลางความมืดมิดโดยไร้เหตุนองเลือด ซึ่งในยุคทมิฬนี้ก็นับเป็นโชคดีอย่างเหลือเชื่อ ' + (s.group.size ? 'คนในกลุ่มนั่งรอบกองไฟ' : 'คุณนั่งอยู่ข้างกองไฟ') + ' และหิมะยังตก',
    ch: [
      { t: 'ออกไปหาของในซากรอบ ๆ', s: 'PER', ok: ['คุณพบของที่คนอื่นมองข้าม', 'food+2 salv+1'], mix: ['ได้มานิดหน่อย', 'food+1'], bad: ['คุณกลับมามือเปล่าพร้อมนิ้วที่ชา', 'hp-1:cold'] },
      { t: 'พักฟื้น', res: ['ร่างกายกับใจได้หายใจ', 'hp+1 san+1'] },
      { t: 'ซ่อมที่พักให้แน่นหนา', s: 'STR', ok: ['ลมหนาวเข้าไม่ถึงที่นอนอีก', 'fuel+1'], mix: ['ดีขึ้นนิดหน่อย', ''], bad: ['หลังคาที่ซ่อมพังลงมาตอนกลางคืน', 'hp-1:cold'] }
    ] };

  // ซ่อมการตั้งครรภ์ที่ค้าง: เรื่องคลอดหลุดจากคิว (รุ่นก่อน 29 ธ.ค. ทิ้งเรื่องคลอดของท้องที่สองเป็นต้นไป และท้องที่อยู่บนแพ) ให้คลอดทันทีเมื่อครบกำหนด
  G.birthId = s => { const ks = G.loveKins(s); const e = G.EVENTS.find(x => x.fam === 'birth' && x.sex === s.pc.sex && (x.kin || []).some(k => ks.includes(k))) || G.EVENTS.find(x => x.fam === 'birth' && x.sex === s.pc.sex); return e ? e.id : null; };
  G.fixPreg = s => {
    if (!s.preg || s.sched.some(x => { const e = G.EVENTS.find(y => y.id === x.id); return e && e.fam === 'birth'; })) return;
    const id = G.birthId(s); if (!id) { s.preg = null; return; }
    if (s.used) delete s.used[id];
    s.sched.push({ id, t: Math.max(s.t, s.preg.t + 9) }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
  };
  G.next = function (s) {
    s.notes = s.notes || [];
    // หมุดโลกกับเรื่องต่อเนื่องที่ถึงเวลา เรื่องต่อเนื่องที่เงื่อนไขไม่ครบแล้ว (คนตาย ย้ายถิ่น) จะหลุดไปเงียบ ๆ
    G.fixPreg(s); if (G.fixChains) G.fixChains(s);
    while (s.sched.length && s.sched[0].t <= s.t) {
      const it = s.sched.shift(), e = G.event(it.id, s);
      // เรื่องคลอด (29 ธ.ค. Non แจ้งว่าตั้งครรภ์ 13 ปีไม่คลอด): คลอดได้ทุกที่ทุกครั้ง ไม่ถูกตัดเพราะเคยคลอดมาแล้วหรือเพราะอยู่บนแพ
      if (e && e.fam === 'birth') { if (!s.preg) continue; s.cur = it.id; s.chainFrom = null; s.fromSched = true; s.phase = 'event'; return; }
      if (!e) continue;
      if (G.pk(s) === 'sea' && e.L === 'A' && e.id !== 'A10') continue;
      // เหตุการณ์ของปมลับที่ยังเกิดไม่ได้ (อยู่บนแพ หรือเงื่อนไขยังไม่ครบ) เลื่อนออกไปทีละปี ไม่ทิ้งไป
      // เรื่องที่มีสถานะรอมันอยู่ (e.hold เช่นเส้นทางชดใช้) เลื่อนออกไปแทนการทิ้ง เหมือนเรื่องของปมลับ (29 ธ.ค.)
      const later = () => { if ((it.sp || e.hold) && (it.n || 0) < 10) { s.sched.push(Object.assign({}, it, { t: s.t + 12, sp: 1, n: (it.n || 0) + 1 })); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); } };
      if (G.pk(s) === 'sea' && e.L !== 'A' && e.id[0] !== 'W') { it.sp = 1; later(); continue; } // เรื่องบนฝั่งไม่ตามขึ้นแพ แต่รอไว้จนกลับขึ้นฝั่ง (29 ธ.ค. เดิมเรื่องต่อเนื่องที่ไม่ใช่ปมลับถูกทิ้ง)
      if (e.L === 'A' && s.news && s.news[e.id]) { s.used[e.id] = 1; s.lessons += 1; if (G.NEWS[e.id]) s.newsq = (s.newsq || []).concat(G.fmt(s, val(s, G.NEWS[e.id]))); continue; }
      if (e.L === 'A' && e.need) { let ok = true; try { ok = !!e.need(s); } catch (err) { ok = false; } if (!ok) continue; }
      if (e.L !== 'A') {
        if (s.used[e.id] && !it.again) continue; // again: เรื่องที่นัดตัวเองซ้ำ (เช่นขอเวลาก่อน) เกิดได้แม้เคยเกิดแล้ว
        if (e.pl && !G.plOk(e, s)) { later(); continue; }
        let okNeed = true; try { okNeed = !e.need || !!e.need(s); } catch (err) { okNeed = false; }
        if (!okNeed) { later(); continue; }
        if (G.AGE_HOLD && s.pc.age < G.adultAge(s) && G.AGE_HOLD.has(e.id)) { s.sched.push(Object.assign({}, it, { t: s.t + 6 })); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); continue; } // รอจนอายุ 16 (data_age.js)
      }
      s.cur = it.id; s.chainFrom = it.from || null; s.fromSched = true; s.phase = 'event'; return;
    }
    s.chainFrom = null; s.fromSched = false;
    if (s.ynext) { s.ynext = false; s.cur = 'Y'; s.phase = 'event'; return; }
    if (s.downs && s.downs.length && s.t >= s.downs[0] && s.t < G.horizon(s)) {
      while (s.downs.length && s.t >= s.downs[0]) s.downs.shift();
      s.yBought = 0; s.yTrades = 0;
      if (has(s, 'learned')) s.lessons += 1;
      if (cu(s, 'teach', 'letters')) s.lessons += 1;
      if (bld(s, 'school')) s.lessons += 1;
      if (bld(s, 'archive')) s.lessons += 1;
      if (G.homeTier(s) >= 3) s.lessons += 1;
      if (offers(s).some(o => s.lessons >= o.cost)) { s.cur = 'Y'; s.phase = 'event'; return; }
    }
    if (s.t >= G.horizon(s)) { endWith(s, { fate: G.pk(s) === 'sea' ? 'celestia' : 'unity' }); return; }
    // จังหวะของเรื่องคู่ครอง: เมื่อผู้เล่นเลือกมองหาคู่ กำลังคบหา หรืออยากมีลูก เรื่องนั้นมาถึงทุกปีหรือปีเว้นปี ไม่ต้องรอสุ่มจากกองใหญ่
    if (G.loveDue(s)) { const lb = famBeat(s); if (lb) { s.cur = lb.id; s.phase = 'event'; return; } }
    const sb = G.sys && G.sys.beat ? G.sys.beat(s) : null; if (sb) { s.cur = sb.id; s.phase = 'event'; return; }
    const fb = famBeat(s); if (fb) { s.cur = fb.id; s.phase = 'event'; return; }
    const pool = G.EVENTS.filter(e => !e.beatOnly && eligible(s, e));
    const seenAct = s.verbsAct[s.act] || {};
    const e = wpick(s, pool, e => {
      let w = (e.w || 1) * (LAYER_W[e.L] || 1) * (s.caravan && e.car ? 3 : 1);
      // ขาดอะไรในปีที่ผ่านมา อีเวนต์ที่มีทางได้ของนั้นมาเจอบ่อยขึ้น
      for (const k of lackNow(s)) if (gives(e).has(k)) w *= [0, 3, 2.5, 2][G.act3(s.t)]; // องก์หลังโลกช่วยน้อยลง
      if (e.fam) w *= G.famW(s, e);
      try { if (e.wm) w *= e.wm(s); } catch (err) { }
      if (s.recent.some(r => r.includes(e.id))) w *= .3;
      if ((e.v || []).some(v => !seenAct[v])) w *= 1.6;
      return w;
    });
    s.cur = e ? e.id : 'Q'; s.phase = 'event';
  };

  // รุ่นทดลองจบที่ปีที่ 5 บนแผ่นดิน ขบวนเรือเดินเวลาไวกว่าจนถึงวันม่านแหวก
  /* เวลา (แก้ 21 ธ.ค. ตามที่ Non สั่ง): ปีที่ 0 เดินทีละเดือน ตั้งแต่ปีที่ 1 หนึ่งอีเวนต์ต่อหนึ่งปี
     หมุดโลกกับเรื่องต่อเนื่องที่ถึงเวลาเกิดภายในปีเดียวกัน ไม่กินเวลา · เรื่องจบของยุคมาถึงในปีที่ 70 ถึง 80 สุ่มต่อชีวิต
     องก์ 1 ปีที่ 0 · องก์ 2 ปีที่ 1-4 · องก์ 3 ปีที่ 5-29 · องก์ 4 ปีที่ 30-58 · องก์ 5 ปีที่ 59-61 · องก์ 6 จันทรศักราช ปีที่ 62 ขึ้นไป */
  G.actAt = t => t < 12 ? 1 : t < 60 ? 2 : t < 360 ? 3 : t < 708 ? 4 : t < 744 ? 5 : 6;
  // สามองก์ของการเล่น (22 ธ.ค. ตามที่ Non สั่ง) ช่วงย่อยใน G.actAt ยังคุมอีเวนต์อยู่ องก์ใหญ่คุมความยากและบอกผู้เล่นว่าอยู่ตรงไหนของเรื่อง
  // องก์ 3 เริ่มตอนสงครามจบ (Astral: มนุษย์กลายเป็นแพะรับบาป หลายเผ่ายังไล่ล่าต่อ) และหนักขึ้นหลังคืนที่ทั้งทวีประเบิด (เดือนที่ 624)
  G.act3 = t => t < 60 ? 1 : t < 360 ? 2 : 3;
  G.ACT3_N = { 1: 'การล่มสลาย', 2: 'สงครามแห่งความอดอยาก', 3: 'การไล่ล่ามนุษย์' };
  G.ACT3_SUB = { 1: 'วันที่ฟ้าดับ', 2: 'หน้าหนาวสี่ปี', 3: '', 4: 'ยุคมืด', 5: 'ศาสดาสีชาด', 6: 'จันทรศักราช' };
  // แรงกดของยุค: องก์หลังผลิตได้มากขึ้น ของที่เสียไปจากเรื่องร้ายและบาดแผลจึงหนักขึ้นตาม
  /* ความยาก (23 ธ.ค. Non สั่งให้เกมยากขึ้น) ปรับที่ตารางนี้ที่เดียว
     press แรงกดของผลร้ายตามองก์ [องก์1 องก์2 องก์3 มนุษย์หลังเดือน624] (เดิม 1 1.25 1.45 1.6)
     scav ค่าที่ต้องทอยเพิ่มจึงจะหาของได้มากเป็นพิเศษตามองก์ (เดิม 0 ทุกองก์) · raid ตัวคูณโอกาสถูกบุกตามองก์ (เดิม 1)
     lack ขาดเสบียงหรือเชื้อเพลิงติดกันหลายฤดู แผลลึกขึ้นฤดูละหนึ่ง สูงสุดเท่านี้ตามองก์ (เดิมเสียเลือดหนึ่งเสมอ)
     (24 ธ.ค. Non เคาะ: ช่วงการล่มสลายไม่หนักเป็นสองเท่า มนุษย์อดตายในห้าปีแรกลดจากราว 20% เป็น 16% เมื่อเลือกตามโอกาสผ่าน ความถี่ของฤดูที่หิวเท่าเดิม) */
  G.HARD = { press: [1.15, 1.8, 1.85, 2], scav: [0, 1, 1], raid: [1.3, 1.8, 1.8], lack: [1, 2, 2] };
  G.lackCap = s => { const L = G.HARD.lack; return Array.isArray(L) ? (L[G.act3(s.t) - 1] || L[L.length - 1]) : L; };
  G.press = s => { const a = G.act3(s.t), P = G.HARD.press; return a === 1 ? P[0] : a === 2 ? P[1] : (s.t >= 624 && G.isKin(s, 'rimmen') ? P[3] : P[2]); };
  G.ACT_N = { 1: 'วันที่ฟ้าดับ', 2: 'หน้าหนาวสี่ปี', 3: 'สงครามแห่งความอดอยาก', 4: 'ยุคมืด', 5: 'ศาสดาสีชาด', 6: 'จันทรศักราช' };
  G.horizon = s => G.pk(s) === 'sea' ? 12 * 37 : 12 * (s.endY || 75) + 12;
  G.ENDS = ['Z1', 'Z2', 'Z3', 'Z4'];
  /* จุดจบจริงของเกม (22 ธ.ค. ตามที่ Non สั่ง): เกมจบคืนที่เนเมสไซอาร์รวมมนุษย์เป็นปึกแผ่น คือคืนเริ่มนับจันทรศักราชปีที่หนึ่ง (ปีที่ 62 หลังวันฟ้าดับ)
     เรื่องจบของยุค Z1 ถึง Z4 ที่เคยสุ่มปีที่ 70 ถึง 80 เลิกใช้ */
  G.UNITY_T = 744;
  function setEnd(s) { s.endY = 62; s.sched = s.sched.filter(x => !G.ENDS.includes(x.id)); if (!s.sched.some(x => x.id === 'A30')) s.sched.push({ id: 'A30', t: G.UNITY_T }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); }
  G.setEnd = setEnd;
  G.event = (id, s) => id === 'Q' ? G.QUIET : id === 'Y' ? buildY(s) : G.EVENTS.find(e => e.id === id);

  /* ---------------------------------------------------------------- พักทบทวน: ใช้บทเรียน (บทที่ 13 ของ Core V.2 แบบย่อ)
     บทเรียนได้จากการทอยที่ไม่ผ่านสะอาด คือสำเร็จแต่มีราคาหรือล้มเหลว (+1) และทุกหมุดโลกที่รอดมา (+1) ใช้ได้เฉพาะตอนพักทบทวน
     ค่าสถานะ: ต้องเคยทอยค่านั้นอย่างน้อย 3 ครั้งนับจากครั้งล่าสุดที่ฝึก ราคา 3 ถ้ายังติดลบ ราคา 4 + ค่าปัจจุบันถ้าไม่ติดลบ เพดาน +4
     ทักษะ: ขั้นหนึ่งราคา 4 เรียนเองได้ ขั้นสองราคา 6 ต้องมีครู (คนข้างกายที่รู้) หรือรู้หนังสือ ครูลดราคา 1 (ราคาเดียวกับระดับความรู้ 4/6 ในบทที่ 13) */
  const STAT_GROW = { STR: 'กล้ามเนื้อและร่างกายของคุณแกร่งกร้าวขึ้นจากการแบกหามของหนักมานานหลายเดือน', AGI: 'ฝีเท้าและปฏิกิริยาของคุณว่องไวขึ้น เพราะในโลกนี้คนที่ช้ากว่าหนึ่งก้าวล้วนกลายเป็นศพไปแล้ว', VIT: 'ร่างกายของคุณเริ่มด้านชาและทนทานต่อความหนาวเหน็บกับความหิวโหยได้มากขึ้น', PER: 'หูและสายตาของคุณเฉียบคมขึ้นจนจับเสียงฝีเท้าและความเคลื่อนไหวในความมืดได้จากระยะไกล', INF: 'คนเริ่มฟังคุณมากขึ้น', INT: 'ความตายรอบตัวสอนให้คุณจดจำขึ้นใจว่าสิ่งใดที่ปลิดชีพคนได้ และสิ่งใดที่พอจะรอดผ่านไป' };
  function offers(s) {
    const out = [];
    for (const k of Object.keys(s.use || {}).filter(k => s.use[k] >= 3 && s.pc.st[k] < 4).sort((a, b) => s.use[b] - s.use[a]).slice(0, 2)) {
      const m = s.pc.st[k]; out.push({ kind: 'stat', id: k, cost: m < 0 ? 3 : 4 + m });
    }
    const teachers = {}, old = G.pcOld(s);
    for (const c of G.compsAlive(s).filter(G.bonded)) for (const x of c.sk || []) if (!teachers[x]) teachers[x] = c;
    const card = G.CARDS.find(x => x.id === s.pc.card);
    const cand = [...new Set(Object.keys(teachers).concat(G.PLACE_SKILL[s.place] || G.PLACE_SKILL[G.pk(s)] || ['sea', 'learned'], card ? card.teach : []))].filter(id => G.SKILLS[id] && !has(s, id));
    if (!s.home && !s.caravan && G.pk(s) !== 'sea' && s.t >= 3) out.push({ kind: 'found', id: 'home', cost: 0 });
    // คาราวาน: ตั้งรกรากใหม่ หรือเปลี่ยนทาง
    if (s.caravan) {
      if (s.t - s.caravan.since >= 6) out.push({ kind: 'settle', id: s.place, cost: 0 });
      const alt = (G.ROUTES[s.place] || []).filter(d => d !== s.place);
      if (alt.length) out.push({ kind: 'route', id: alt[Math.floor(s.t / 12) % alt.length], cost: 0 });
    }
    // ย้ายทั้งชุมชน
    if (s.home && !s.col && G.pk(s) !== 'sea' && (s.leader || s.group.size >= 2)) {
      const carts = Math.min(3, 1 + Math.floor(Object.keys(s.home.b).length / 3)), alt = G.ROUTES[s.place] || [];
      if (alt.length) out.push({ kind: 'caravan', id: alt[Math.floor(s.t / 12) % alt.length], carts, cost: 0 });
      out.push({ kind: 'caravan', id: 'here', carts, cost: 0 });
    }
    // แลกของ: ต้องมีคนให้แลก
    // แลกได้ครั้งเดียวต่อการพัก และนับเป็นหนึ่งในสามอย่าง (23 ธ.ค. Non แจ้งว่าแลกบ่อยไปและกดซ้ำได้)
    if (!s.yTrades && G.pk(s) !== 'sea' && (G.homeTier(s) >= 1 || s.caravan || G.town(s) || s.group.size >= 4)) for (const tr of tradeOffers(s)) out.push(tr);
    if (s.home) {
      let b = 0;
      for (const id of Object.keys(G.BUILDINGS)) {
        const B = G.BUILDINGS[id];
        if (B.col || s.home.b[id] || (B.land && G.pk(s) === 'sea')) continue; // สิ่งปลูกสร้างของนิคมมีทางของตัวเองด้านล่าง
        let okNeed = true; try { okNeed = !B.need || B.need(s); } catch (e) { okNeed = false; }
        if (!okNeed || !canPay(s, B.cost)) continue;
        out.push({ kind: 'build', id, cost: 0, rcost: B.cost }); if (++b >= (G.TREE_ALL ? 99 : 2)) break;
      }
      // ผู้นำนิคมสั่งสร้างสิ่งปลูกสร้างของนิคมตามลำดับขั้น จ่ายจากยุ้งกับกองฟืนของนิคม (23 ธ.ค.)
      if (s.col && s.col.role === 'leader' && G.colony) { let cb = 0; for (const id of G.colony.avail(s)) { if (!G.colony.canAfford(s, id, false, 1)) continue; out.push({ kind: 'colbuild', id, cost: 0 }); if (++cb >= (G.TREE_ALL ? 99 : 2)) break; } }
    }
    // สอนคนข้างกาย: ไม่ใช้บทเรียน แต่นับเป็นหนึ่งในสามอย่างของการพัก · เด็กอายุ 5 ปีขึ้นไปหรือผู้ใหญ่ที่ยังไม่รู้
    let tn = 0;
    for (const c of G.compsAlive(s).filter(c => c.age >= 5 && G.bonded(c) && !G.compOld(s, c)).sort((a, b) => (a.kind === 'kid' ? 0 : 1) - (b.kind === 'kid' ? 0 : 1) || (a.sk || []).length - (b.sk || []).length)) {
      const can = (s.pc.sk || []).filter(x => !(c.sk || []).includes(x) && !(G.SKILLS[x] && G.SKILLS[x].exp));
      if (!can.length) continue;
      out.push({ kind: 'teach', id: can[(Math.floor(s.t / 12) + tn) % can.length], who: c.name, cost: 0 }); if (++tn >= 3) break;
    }
    let n = 0;
    // เจนศึก: ศึกที่รอดมาเป็นครู ไม่ต้องมีคนสอน (24 ธ.ค.)
    if (!old && G.fighter(s) && !has(s, 'veteran') && (s.battles || 0) >= G.VET_AT) { out.push({ kind: 'skill', id: 'veteran', cost: 5, vet: 1, tname: '' }); n++; }
    for (const id of old ? [] : cand.filter(x => !G.SKILLS[x].exp)) {
      const sk = G.SKILLS[id], tc = teachers[id];
      if (sk.tier === 2 && !tc && !has(s, 'learned')) continue;
      out.push({ kind: 'skill', id, cost: (sk.tier === 2 ? 6 : 4) - (tc ? 1 : 0), tname: tc ? G.tagName(tc.rel, tc.name) : '' });
      if (++n >= 3) break;
    }
    if (G.magic && !old) for (const o of G.magic.offers(s)) out.push(o);
    return out;
  }
  G.offers = offers;
  function tradeOffers(s) {
    const mouths = G.mouths(s), need = 1 + Math.floor((mouths - 1) / 2);
    const lightNeed = s.act >= 2 && s.t < 408;
    const spare = { food: s.res.food - 2 * need, fuel: s.res.fuel - 4, candle: s.res.candle - 4, salv: s.res.salv, med: s.res.med - 2 };
    const want = { candle: lightNeed ? 4 - s.res.candle : -9, fuel: 6 - s.res.fuel, food: 3 * need - s.res.food, med: 2 - s.res.med, salv: -1 };
    const good = ad(s, 'tradetongue') || !!s.caravan || bld(s, 'market');
    // ภาษาการค้าหรือพ่อค้าในคาราวานให้ราคาดีขึ้นได้เฉพาะเมื่อยังขาดทุนเล็กน้อยตามค่าของ G.TRADE_V ทุกการแลกจึงได้ค่าน้อยกว่าที่ให้ไป แลกวนกลับมาไม่มีทางได้กำไร
    // (เดิมแลกเสบียง 3 เป็นของแลก 1 เป็นเทียน 2 เป็นเสบียง 6 ได้)
    const V = G.TRADE_V, fair = (n, m, give, get) => m * V[get] <= .95 * n * V[give];
    const L = G.TRADES.map(tr => { let n = tr.n, m = tr.m; if (good) { if (fair(n, m + 1, tr.give, tr.get)) m += 1; else if (n > 1 && fair(n - 1, m, tr.give, tr.get)) n -= 1; } return { kind: 'trade', give: tr.give, n, get: tr.get, m, cost: 0, rcost: tr.give + '-' + n, sc: want[tr.get] }; })
      .filter(o => spare[o.give] >= o.n && o.sc > 0).sort((a, b) => b.sc - a.sc);
    const out = [], got = {};
    for (const o of L) { if (got[o.get]) continue; got[o.get] = 1; out.push(o); if (out.length >= 2) break; }
    return out;
  }
  G.Y_MAX = 3;
  function buildY(s) {
    const of = G.offers(s), old = G.pcOld(s), tc = old ? [] : G.compsAlive(s).filter(c => G.bonded(c) && (c.sk || []).some(x => !has(s, x)));
    const cold = G.compsAlive(s).filter(c => c.age >= 5 && !G.bonded(c) && ((c.sk || []).some(x => !has(s, x)) || (s.pc.sk || []).some(x => !(c.sk || []).includes(x))));
    return { id: 'Y', L: 'Y', title: 'พักทบทวน', art: s.act === 1 ? 'g03_cave_shelter' : 'g04_snow_camp', v: [], dt: 0,
      text: 'คุณได้หยุดพักและทบทวนว่าอะไรพาคุณรอดมาได้ ตอนนี้มีบทเรียน ' + s.lessons + ' แต้ม จากทุกครั้งที่ต้องเสี่ยงและทุกเหตุการณ์ใหญ่ที่ผ่านมาได้' +
        (tc.length ? ' ' + G.andList(tc.map(G.callName)) + ' ยังมีเรื่องที่สอนคุณได้' : '') +
        (old ? ' คุณเข้าสู่วัยชราแล้ว มือและความจำไม่รับสิ่งใหม่อีก จึงเรียนทักษะใหม่ไม่ได้ แต่ยังสอนสิ่งที่รู้ให้คนที่ผูกพันกันได้' : '') +
        (cold.length ? ' ส่วน' + G.andList(cold.slice(0, 3).map(G.callName)) + 'ยังไม่สนิทพอจะสอนหรือเรียนอะไรกับคุณ' : ''),
      ch: of.map(o => {
        if (G.offerExt && G.offerExt[o.kind]) return Object.assign({ buy: o }, G.offerExt[o.kind].label(s, o));
        if (o.kind === 'found') return { t: 'ตั้งรกรากที่' + s.spawnL + ' · ทำให้สร้างบ้านและตั้งธรรมเนียมได้ แต่ถ้าย้ายไปที่อื่น บ้านจะถูกทิ้ง', buy: o };
        if (o.kind === 'settle') return { t: 'ตั้งรกรากใหม่ใน' + G.PLACES[s.place].n + (s.caravan.carts ? ' · รื้อเกวียน ' + s.caravan.carts + ' เล่มเป็นของแลก ' + 2 * s.caravan.carts : ''), buy: o };
        if (o.kind === 'route') return { t: 'พาคาราวานเปลี่ยนทางไป' + G.PLACES[o.id].n, buy: o };
        if (o.kind === 'caravan') return { t: (o.id === 'here' ? 'ย้ายทั้งชุมชนไปตั้งถิ่นใหม่ใน' + G.PLACES[s.place].n : 'ย้ายทั้งชุมชนไป' + G.PLACES[o.id].n) + ' · รื้อสิ่งปลูกสร้างเป็นเกวียน ' + o.carts + ' เล่ม และทิ้งบ้านนี้ไว้', buy: o };
        if (o.kind === 'teach') { const c = G.compsAlive(s).find(x => x.name === o.who); return { t: 'สอน' + G.skL(o.id) + 'ให้' + (c ? G.callName(c) : o.who) + ' · ' + G.SKILLS[o.id].fx, buy: o }; }
        if (o.kind === 'trade') return { t: 'แลก' + G.RES_TH[o.give] + ' ' + o.n + ' กับ' + G.RES_TH[o.get] + ' ' + o.m + (s.caravan ? ' กับพ่อค้าที่สวนทางมา' : s.home && G.homeTier(s) >= 1 ? ' กับค่ายข้างเคียง' : ' กับคนในละแวก'), cost: o.rcost, buy: o };
        if (o.kind === 'colbuild') return { t: 'สั่งสร้าง' + G.BUILDINGS[o.id].n + ' (ใช้' + G.colony.costText(G.BUILDINGS[o.id].cost) + ') · ' + G.bfx(s, o.id), buy: o };
        if (o.kind === 'build') return { t: 'สร้าง' + G.BUILDINGS[o.id].n + ' (ใช้' + o.rcost.split(' ').map(x => { const mm = x.match(/^(\w+)-(\d+)$/); return G.RES_TH[mm[1]] + ' ' + mm[2]; }).join(' ') + ') · ' + G.bfx(s, o.id), cost: o.rcost, buy: o };
        if (o.kind === 'spell') { const SP = G.magic.SPELLS[o.id]; if (o.noteach) return { t: G.magic.offerLabel(s, o) + ' · ' + SP.fx, req: () => false, rq: G.magic.T('rest_lock'), buy: o }; return { t: G.magic.offerLabel(s, o) + ' (บทเรียน ' + o.cost + ') · ' + SP.fx, req: s2 => s2.lessons >= o.cost, rq: 'บทเรียนไม่พอ ต้องมี ' + o.cost, buy: o }; }
        const label = o.kind === 'stat'
          ? 'ฝึก' + G.STAT_TH[o.id] + ' จาก ' + (s.pc.st[o.id] >= 0 ? '+' : '') + s.pc.st[o.id] + ' เป็น ' + (s.pc.st[o.id] + 1 >= 0 ? '+' : '') + (s.pc.st[o.id] + 1) + ' (บทเรียน ' + o.cost + ') · คุณใช้ค่านี้มาแล้ว ' + s.use[o.id] + ' ครั้ง'
          : (o.vet && G.FIGHT_T ? G.FIGHT_T.vetOffer : 'เรียน' + G.skL(o.id) + (o.tname ? 'จาก' + o.tname : 'ด้วยตัวเอง')) + ' (บทเรียน ' + o.cost + ') · ' + G.SKILLS[o.id].fx;
        return { t: label, req: s2 => s2.lessons >= o.cost, rq: 'บทเรียนไม่พอ ต้องมี ' + o.cost, buy: o };
      }).concat([{ t: 'เก็บบทเรียนไว้ใช้ครั้งหน้า', buy: { kind: 'keep' } }]) };
  }
  function applyBuy(s, o) {
    if (G.offerExt && G.offerExt[o.kind]) { const r = G.offerExt[o.kind].buy(s, o); if (r[2]) s.yBought = G.Y_MAX; return [r[0], r[1]]; } // ทางเลือกของระบบนอกไฟล์นี้ (wander.js)
    if (o.kind === 'keep') return ['คุณเก็บงำบทเรียนราคาแพงทั้งหมดไว้ในใจ ก่อนจะหันหลังก้าวเดินหน้าต่อไป', ''];
    if (o.kind === 'found') return ['คุณตัดสินใจปักหลักลงตรงนี้ ทุกคนในกลุ่มต่างช่วยกันโกยหิมะ ขนหินตั้งแนว และขึงผ้าใบผืนแรกต้านลมหนาว', 'home:found'];
    if (o.kind === 'settle') return ['ขบวนอพยพหยุดลง ณ ที่แห่งนี้เป็นครั้งสุดท้าย ทุกคนช่วยกันรื้อเกวียน ขุดเกลี่ยหิมะ และขึงผ้าใบผืนแรกเพื่อก่อร่างบ้านหลังใหม่', 'settle'];
    if (o.kind === 'route') { s.yBought = G.Y_MAX; return ['คุณออกคำสั่งให้ทั้งขบวนเปลี่ยนทิศมุ่งหน้าไปอีกเส้นทาง', 'route:' + o.id]; }
    if (o.kind === 'caravan') { s.yBought = G.Y_MAX; return ['ทุกคนต่างรีบรื้อข้าวของเท่าที่พอขนไปได้ขึ้นเกวียน ก่อนจะเคลื่อนแถวยาวออกจากบ้านเดิมกลืนหายเข้าไปในความมืด', 'caravan:' + o.id]; }
    if (o.kind === 'trade') return ['คุณแลกของกันจนทั้งสองฝ่ายพอใจ', o.get + '+' + o.m];
    if (o.kind === 'teach') {
      const c = G.compsAlive(s).find(x => x.name === o.who);
      if (!c || (c.sk || []).includes(o.id)) return ['ไม่มีใครให้สอนแล้ว', ''];
      c.sk = (c.sk || []).concat(o.id); c.touchT = s.t; // การสอนนับว่าได้อยู่ด้วยกัน (wander.js) s.grown.push({ t: s.t, kind: 'teach', id: o.id });
      if (G.deeds) G.deeds.add(s, ['teach'], 'พักทบทวน', 'สอน' + G.skL(o.id) + 'ให้' + G.callName(c));
      s.mem.push({ t: s.t, x: 'สอน' + G.skL(o.id) + 'ให้' + c.name });
      return ['คุณสอน' + G.skL(o.id) + 'ให้' + G.callName(c) + 'ข้างกองไฟหลายคืน จนวันหนึ่ง' + c.name + 'ทำได้เองโดยไม่ต้องหันมามองคุณ · ตอนนี้' + c.name + G.skK(o.id) + 'แล้ว', ''];
    }
    if (o.kind === 'colbuild') { if (!s.col || !G.colony.canAfford(s, o.id, false, 0)) return ['เสบียงในยุ้งฉางและกองฟืนของนิคมร่อยหรอจนไม่เพียงพออีกต่อไป', '']; return [G.colony.build(s, o.id, null, false), '']; }
    if (o.kind === 'build') { s.home.b[o.id] = s.t; s.grown.push({ t: s.t, kind: 'build', id: o.id }); return ['ทุกคนลงแรงจนเสร็จ ' + s.home.name + 'มี' + G.BUILDINGS[o.id].n + 'แล้ว · ' + G.bfx(s, o.id), '']; }
    if (o.kind === 'spell') {
      s.lessons -= o.cost;
      G.magic.learn(s, o.id, null);
      return [G.magic.learnText(s, o), ''];
    }
    s.lessons -= o.cost; s.grown.push({ t: s.t, kind: o.kind, id: o.id });
    if (o.kind === 'stat') {
      s.pc.st[o.id] += 1; s.use[o.id] = 0;
      if (o.id === 'VIT') { s.pc.hpMax += 1; s.pc.hp += 1; }
      if (o.id === 'INF') { s.pc.sanMax += 1; s.pc.san += 1; }
      return [STAT_GROW[o.id] + ' ' + G.STAT_TH[o.id] + ' ' + (s.pc.st[o.id] >= 0 ? '+' : '') + s.pc.st[o.id], ''];
    }
    s.pc.sk.push(o.id);
    if (o.tname) s.mem.push({ t: s.t, x: 'เรียน' + G.skL(o.id) + 'จาก' + o.tname });
    return [(o.vet && G.FIGHT_T ? G.FIGHT_T.vetLearn : o.tname ? o.tname + 'สอน' + G.skL(o.id) + 'ให้คุณข้างกองไฟหลายคืน' : 'คุณฝึก' + G.SKILLS[o.id].n + 'เองจากความผิดพลาดซ้ำแล้วซ้ำเล่า') + ' จากนี้: ' + G.SKILLS[o.id].fx, ''];
  }

  /* ---------------------------------------------------------------- ค่าใช้จ่าย */
  function parseCost(str) {
    const out = {};
    for (const tok of (str || '').split(/\s+/).filter(Boolean)) {
      const m = tok.match(/^(food|fuel|med|candle|salv)([+-]\d+)$/); if (m) out[m[1]] = +m[2];
    }
    return out;
  }
  function canPay(s, cost) { const c = parseCost(cost); return Object.keys(c).every(k => s.res[k] + c[k] >= 0); }

  /* ---------------------------------------------------------------- สภาพร่างกายและใจ
     ตาม Core V.2: ทอยใช้ Advantage/Disadvantage (3d6 เก็บสูง 2 / เก็บต่ำ 2) สองอย่างมาพร้อมกันหักล้างกัน */
  const PHYS = ['STR', 'AGI', 'VIT'], MENT = ['PER', 'INF', 'INT'];
  G.wound = s => s.pc.hp <= Math.max(1, Math.floor(s.pc.hpMax / 4)) ? 2 : s.pc.hp * 2 <= s.pc.hpMax ? 1 : 0;
  G.shaken = s => s.pc.san <= Math.max(1, Math.floor(s.pc.sanMax / 3)) ? 1 : 0;
  G.WOUND_TH = ['', 'บาดเจ็บ', 'บาดเจ็บหนัก'];
  G.rollInfo = function (s, stat, tagAdv) {
    const w = G.wound(s), why = [];
    let dis = false, mod = s.pc.st[stat] || 0;
    if (w && PHYS.includes(stat)) { dis = true; why.push(G.WOUND_TH[w]); }
    if (w === 2 && MENT.includes(stat)) { dis = true; why.push(G.WOUND_TH[2]); }
    if (G.shaken(s) && MENT.includes(stat)) { dis = true; why.push('ใจสั่น'); }
    if (s.preg && s.pc.sex === 'f' && (stat === 'STR' || stat === 'AGI') && s.t - s.preg.t >= 3) { dis = true; why.push('ท้องใกล้คลอด'); }
    if (s.flags.d_paranoia && stat === 'INF') { dis = true; why.push('หวาดระแวง'); }
    if (s.flags.d_crack && stat === 'PER') { mod -= 1; }
    const adv = !!tagAdv && !dis, d = dis && !tagAdv;
    return { mod, adv, dis: d, cancel: !!tagAdv && dis, why: [...new Set(why)] };
  };

  /* ฉากเปิดหลายแบบ (23 ธ.ค.): อีเวนต์ที่มี textAlt สุ่มหนึ่งแบบจาก text กับ textAlt ต่อชีวิต แบบที่ได้คงที่ตลอดชีวิตนั้น
     ใช้กับหมุดที่ทุกบ้านต้องผ่าน เพื่อให้ชีวิตถัดไปเห็นฉากต่างไป ทางเลือกและผลยังเหมือนเดิม */
  function altText(s, e) {
    if (!e.textAlt || !e.textAlt.length) return e.text;
    let h = (s.seed ^ (s.gen * 2654435761)) >>> 0; for (const ch of e.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const L = [e.text].concat(e.textAlt); return L[h % L.length];
  }
  G.altText = altText;
  G.view = function (s) {
    const e = G.event(s.cur, s);
    if (e.pre) { s.preDone = s.preDone || {}; if (!s.preDone[e.id]) { s.preDone[e.id] = 1; applyFx(s, e.pre, null); } }
    const choices = e.ch.flatMap((c, i) => {
      let locked = false, why = '';
      try { if (c.req && !c.req(s)) { locked = true; why = c.rq === 'ต้องอายุ 16 ปีขึ้นไป' ? 'ต้องอายุ ' + G.adultAge(s) + ' ปีขึ้นไป' : (c.rq || 'ยังทำไม่ได้'); } } catch (err) { locked = true; }
      if (!locked && c.cost && !canPay(s, c.cost)) {
        locked = true;
        why = 'ต้องมี ' + Object.entries(parseCost(c.cost)).map(([k, v]) => G.RES_TH[k] + ' ' + (-v)).join(' ');
      }
      // เวท: ทางเลือกที่ต้องร่ายเอง (c.spell) ล็อกเมื่อร่ายไม่ได้
      if (!locked && c.spell && G.magic) { const w = G.magic.lockWhy(s, c.spell); if (w) { locked = true; why = w; } }
      const al = G.AGE_CH && s.pc.age < G.adultAge(s) ? G.AGE_CH[e.id + ':' + i] : null, ageOnly = !!al && !locked;
      if (al) { locked = true; why = 'ต้องอายุ ' + G.adultAge(s) + ' ปีขึ้นไป'; }
      const t = G.fmt(s, val(s, c.t)), base = !!(c.tag && G.advTags(s).has(c.tag));
      const mk = (tagOn, spell, viaSpell, m) => {
        const ri = c.s ? G.rollInfo(s, c.s, tagOn) : { mod: 0, adv: false, dis: false, cancel: false, why: [] };
        if (c.s && c.tag === 'fight' && G.veteran(s)) ri.mod += 1; // เจนศึก
        if (c.s && c.tag === 'sea' && G.isKin(s, 'swalan') && !tagOn && !ri.dis) { ri.dis = true; ri.adv = false; ri.why = ri.why.concat('ร่างสวาลานลอยน้ำไม่ได้'); } // Astral §สวาลาน
        return { i, m, t: m ? t + ' โดยใช้เวท' + G.magic.SPELLS[spell].n : t, locked, why, age: ageOnly ? al : null, stat: c.s || null, mod: ri.mod, adv: ri.adv, dis: ri.dis, cancel: ri.cancel, disWhy: ri.why, advBy: tagOn ? (viaSpell ? G.magic.adv(s, spell) : G.tagSource(s, c.tag)) : '', cost: parseCost(c.cost), spell, viaSpell, risk: spell && G.magic ? G.magic.risk(s, spell) : null };
      };
      if (c.spell) { const via = !!(!locked && c.s && G.magic); return [mk(base || via, c.spell, via, false)]; } // ทางที่ร่ายเวทเองได้เปรียบจากเวทนั้น
      // ป้ายที่ไม่มีทักษะช่วย แต่มีเวทที่ตรงกัน: แยกเป็นอีกทางเลือกหนึ่งต่อท้าย ผู้เล่นเลือกทางเดิมโดยไม่ใช้เวทได้ (Non สั่ง 22 ธ.ค.)
      const out = [mk(base, null, false, false)];
      let viaMag = false;
      if (!locked && !base && c.tag && c.s && G.magic) { const sp = G.magic.spellFor(s, c.tag); if (sp) { out.push(mk(true, sp, true, true)); viaMag = true; } }
      // พลังจิต (ช่วงที่ 4): แยกเป็นอีกทางเลือกเหมือนเวท ใช้กับทางที่ทอยจูงใจได้ด้วย
      if (!locked && !base && !viaMag && c.s && G.psi && !c.spell) { const pp = G.psi.forChoice(s, c.tag, c.s); if (pp) { const x = mk(true, null, false, false); x.m = true; x.psi = pp; x.t = t + ' โดยใช้พลังจิต' + G.psi.LIST[pp].n + G.psi.costLine(s, pp); x.advBy = G.psi.adv(s, pp); out.push(x); } }
      return out;
    }).filter(x => !(x.locked && (e.ch[x.i].hide || (e.ch[x.i].spell && !(s.mag && s.mag.sp.length))))); // ทางร่ายเวทซ่อนไว้สำหรับคนที่ไม่รู้เวทเลย // ทางเลือกที่ซ่อนเมื่อยังใช้ไม่ได้ (ไม่รบกวนผู้เล่นที่ไม่มีทางได้ใช้)
    // ทางเลือกที่ล็อกเพราะอายุไม่ทำให้ไม่มีทางเลือกเหลือ: ปลดแบบนำกลุ่มก่อน แล้วจึงแบบปกป้อง แบบต่อสู้ไม่ปลด
    if (choices.length && choices.every(x => x.locked)) for (const ty of ['L', 'P']) { const k = choices.filter(x => x.age === ty); if (k.length) { for (const x of k) { x.locked = false; x.why = ''; } G._ageFallback = (G._ageFallback || 0) + 1; break; } }
    let tx; try { tx = val(s, altText(s, e)); } catch (err) { tx = e.title; }
    if (G.warmText) { tx = G.warmText(s, tx); for (const x of choices) x.t = G.warmText(s, x.t); }
    return { id: e.id, title: G.fmt(s, val(s, e.title)), text: G.fmt(s, tx), art: G.artFor(s, (G.ART_MAP && G.ART_MAP[e.id]) || val(s, e.art) || G.PLACES[s.place].art), choices, from: s.chainFrom || null, chain: e.L === 'K' || e.L === 'O', news: s.newsq && s.newsq.length ? s.newsq.slice() : null };
  };

  /* ---------------------------------------------------------------- ผลของการเลือก */
  function rollDice(s, adv, dis) {
    const d = [d6(s), d6(s)];
    if (adv) { d.push(d6(s)); d.sort((a, b) => b - a); }
    else if (dis) { d.push(d6(s)); d.sort((a, b) => a - b); }
    return d;
  }

  // โอกาสของการทอยหนึ่งครั้ง นับทุกหน้าลูกเต๋าตามกฎเดียวกับ G.choose (หกคู่สำเร็จเสมอ หนึ่งคู่ล้มเหลวเสมอ)
  G.odds = function (mod, adv, dis) {
    const n = adv || dis ? 3 : 2, o = { ok: 0, mix: 0, bad: 0 };
    let all = 0;
    const walk = (d) => {
      if (d.length < n) { for (let f = 1; f <= 6; f++) walk(d.concat(f)); return; }
      const k = d.slice().sort((a, b) => adv ? b - a : a - b).slice(0, 2);
      const tot = k[0] + k[1] + mod;
      let t = tot >= 10 ? 'ok' : tot >= 7 ? 'mix' : 'bad';
      if (k[0] === 6 && k[1] === 6) t = 'ok'; if (k[0] === 1 && k[1] === 1) t = 'bad';
      o[t]++; all++;
    };
    walk([]);
    const ok = Math.round(100 * o.ok / all), mix = Math.round(100 * o.mix / all);
    return { ok, mix, bad: 100 - ok - mix };
  };

  G.choose = function (s, i, m) {
    const e = G.event(s.cur, s), c = e.ch[i];
    const v = G.view(s).choices.find(x => x.i === i && !!x.m === !!m);
    if (!v || v.locked) return null;
    const res = { title: G.fmt(s, val(s, e.title)), choice: v.t, chips: [], roll: null, tier: null };
    s.newsq = [];
    const alive0 = s.comps.map(x => x.alive); if (G.sys) G.sys.curRes = res;
    s._curTitle = res.title;
    const w0 = G.wound(s), m0 = G.shaken(s);
    s._ev = 1; s._evRes = res; s._evFloor = 0;
    if (c.cost) applyFx(s, c.cost, res);
    let out;
    if (c.buy) {
      out = applyBuy(s, c.buy); res.tier = 'res';
      if (!['keep', 'route', 'caravan'].includes(c.buy.kind)) s.yBought = (s.yBought || 0) + 1;
      if (c.buy.kind === 'trade') s.yTrades = 1;
      // พักครั้งหนึ่งเรียนหรือสร้างได้ไม่เกิน 3 อย่าง
      if (c.buy.kind !== 'keep' && !['settle', 'caravan', 'route'].includes(c.buy.kind) && s.yBought < G.Y_MAX && offers(s).some(o => s.lessons >= o.cost && (!o.rcost || canPay(s, o.rcost)))) s.ynext = true;
      else if (c.buy.kind !== 'keep' && !['caravan', 'route', 'settle'].includes(c.buy.kind) && s.yBought >= G.Y_MAX) res.notes = (res.notes || []).concat('การพักครั้งนี้ใช้เวลาไปมากพอแล้ว ได้เวลาออกเดินต่อ'); // ไม่บอกจำนวนที่ทำได้ต่อการพัก (Non สั่ง 23 ธ.ค.)
    }
    else if (c.s) {
      s.use[c.s] = (s.use[c.s] || 0) + 1;
      const dice = rollDice(s, v.adv, v.dis), keep = dice.slice(0, 2);
      const mod = v.mod; let total = keep[0] + keep[1] + mod;
      let tier = total >= 10 ? 'ok' : total >= 7 ? 'mix' : 'bad', crit = '';
      if (keep[0] === 6 && keep[1] === 6) { tier = 'ok'; crit = 'hi'; }
      if (keep[0] === 1 && keep[1] === 1) { tier = 'bad'; crit = 'lo'; }
      // เขียนทับชะตา (พลังจิตขั้นสูง): ปีละครั้ง ทอยล้มเหลวแล้วย้อนจิตกลับไปทอยใหม่
      if (tier === 'bad' && G.psi && G.psi.canRedo(s)) {
        G.psi.markRedo(s); mind(s, -1, res);
        const d2 = rollDice(s, v.adv, v.dis), k2 = d2.slice(0, 2), t2 = k2[0] + k2[1] + mod;
        res.notes = (res.notes || []).concat('ความผิดพลาดเกิดขึ้นตรงหน้า คุณดึงจิตย้อนกลับไปก่อนหน้านั้นชั่วอึดใจ แล้วลองใหม่อีกครั้ง');
        dice.splice(0, dice.length, ...d2); keep.splice(0, 2, ...k2);
        total = t2; tier = t2 >= 10 ? 'ok' : t2 >= 7 ? 'mix' : 'bad'; crit = '';
        if (k2[0] === 6 && k2[1] === 6) { tier = 'ok'; crit = 'hi'; }
        if (k2[0] === 1 && k2[1] === 1) { tier = 'bad'; crit = 'lo'; }
      }
      res.roll = { dice, keep, mod, total, stat: c.s, adv: v.adv, dis: v.dis, disWhy: v.disWhy, crit };
      if (c.tag === 'fight' && G.fighter(s)) s.battles = (s.battles || 0) + 1;
      if (tier !== 'ok') s.lessons += 1; // คนเรียนจากราคาที่ต้องจ่าย ทางที่ราบรื่นไม่สอนอะไร
      res.tier = tier; out = c[tier];
      if (crit === 'lo') out = [out[0], (out[1] || '') + ' san-1', out[2]];
    } else { out = c.res; res.tier = 'res'; }
    res.text = G.fmt(s, val(s, out[0]));
    if (c.mem && res.tier !== 'bad') s.mem.push({ t: s.t, x: G.fmt(s, c.mem) });
    s._out = 1; applyFx(s, out[1] || '', res); s._out = 0;
    // ร่ายเวท: ค่าผ่านทางจ่ายหลังเห็นผล ไม่ว่าทางนั้นจะสำเร็จหรือไม่
    if (v.spell && G.magic && !s.pendingEnd) { res.spell = v.spell; G.magic.cast(s, v.spell, res, e.id); }
    if (v.psi && G.psi && !s.pendingEnd) G.psi.use(s, v.psi, res);
    // รอดมาได้อย่างไร: ผลที่เสียเลือดหรือสติ ถ้ายังมีชีวิตอยู่ เล่าต่อว่ารอดมาอย่างไร (บรรทัดเฉพาะของผลนั้น หรือบรรทัดตามคนที่อยู่ข้างตัวเมื่อเสียสติเล็กน้อย)
    if (!s.pendingEnd) {
      const fx = (out[1] || '') + (res.roll && res.roll.crit === 'lo' ? ' san-1' : '');
      if (out[2]) res.text += '\n\n' + G.fmt(s, out[2]);
      else if (/san-\d/.test(fx) && !/hp-\d/.test(fx)) res.text += '\n\n' + G.fmt(s, G.cope(s));
    }
    if (G.sys && G.sys.after) G.sys.after(s, e, c, res, out, alive0);
    if (G.deeds && !c.buy) G.deeds.record(s, e, i, res, typeof out[1] === 'string' ? out[1] : ''); // บัญชีความดีความชั่ว (23 ธ.ค.)
    // ชิปจากทางเลือกนี้แยกจากชิปของทั้งปี (ออกหาของ กิน เผาฟืน) เพื่อให้ผู้เล่นเห็นว่าของมาจากไหน
    const evN = res.chips.length;
    // บันทึก
    if (e.L === 'A') s.lessons += 1;
    if (s.preDone) delete s.preDone[e.id]; // ให้ pre ทำงานใหม่ทุกครั้งที่อีเวนต์ซ้ำกลับมา
    if (e.id !== 'Y') { s.nth = s.nth || {}; s.nth[e.id] = (s.nth[e.id] || 0) + 1; if (e.rep) { s.usedAt = s.usedAt || {}; s.usedAt[e.id] = s.t; } else { s.used[e.id] = 1; if (s.sched && s.sched.some(x => x.id === e.id && !x.again)) s.sched = s.sched.filter(x => x.id !== e.id || x.again); } if (e.id !== 'Q' && !s.seen.includes(e.id)) s.seen.push(e.id); }
    const va = s.verbsAct[s.act] = s.verbsAct[s.act] || {}; for (const x of e.v || []) va[x] = 1;
    s.log.push({ t: s.t, title: res.title, choice: v.t, text: res.text, tier: res.tier, gen: s.gen, id: e.id });
    s._ev = 0; s._evRes = null;
    // เวลา
    if (!s.pendingEnd) {
      const dt = e.dt != null ? e.dt : G.pk(s) === 'sea' ? (s.t - s.seaFrom < 24 ? 6 : 12) : s.t < 12 ? 1 : s.fromSched ? 0 : G.choiceMonths(s, e, v);
      passTime(s, dt, res);
    }
    // บอกผู้เล่นเมื่อสภาพเปลี่ยนขั้น
    if (!s.pendingEnd) {
      const w1 = G.wound(s), m1 = G.shaken(s);
      if (w1 > w0) res.notes.push(w1 === 2 ? 'คุณบาดเจ็บหนัก ทุกการทอยเสียเปรียบจนกว่าเลือดจะกลับมาเกินหนึ่งในสี่' : 'คุณบาดเจ็บ การทอยกำลัง คล่องแคล่ว และทนทานเสียเปรียบจนกว่าเลือดจะกลับมาเกินครึ่ง');
      else if (w1 < w0) res.notes.push(w1 === 0 ? 'แผลของคุณหายพอจะใช้ร่างกายได้เต็มแรงอีกครั้ง' : 'แผลหนักทุเลาลง เหลือแค่ร่างกายที่ยังไม่เต็มแรง');
      if (m1 > m0) res.notes.push('ใจคุณสั่น การทอยประสาทสัมผัส จูงใจ และความรู้เสียเปรียบ ถ้าสติหมด ใจจะแตก');
      else if (m1 < m0) res.notes.push('ใจคุณนิ่งลงอีกครั้ง');
    }
    if (res.fg && (res.fg.g + res.fg.o + res.fg.p) >= 2) res.forage = { tasks: res.fgf || {}, g: res.fg.g, o: res.fg.o, p: res.fg.p, conv: res.fgc || 0, got: res.fgy || {}, used: res.use || {} };
    const merge = L => { const m = {}, order = []; for (const c of L) { if (!(c.k in m)) order.push(c.k); m[c.k] = (m[c.k] || 0) + c.d; } return order.filter(k => m[k]).map(k => ({ k, d: m[k] })); };
    res.yearChips = merge(res.chips.slice(evN)); res.chips = merge(res.chips.slice(0, evN));
    { const cnt = {}, order = []; for (const n of res.notes || []) { if (!(n in cnt)) order.push(n); cnt[n] = (cnt[n] || 0) + 1; } res.notes = order.map(n => cnt[n] > 1 ? n + ' (' + cnt[n] + ' ครั้งในปีนี้)' : n); }
    res.notes = (res.notes || []).map(n => G.fmt(s, n));
    if (G.warmText) { res.text = G.warmText(s, res.text); res.notes = (res.notes || []).map(n => G.warmText(s, n)); }
    s.lastResult = res; s.phase = 'result';
    return res;
  };

  /* ข้อ 35 (28 ธ.ค. Non สั่งให้ทำ): แต่ละทางเลือกกินเวลาชีวิตไม่เท่ากัน
     เรื่องที่จบเร็ว (ปะทะ หลบซ่อน ลอบเข้าเมือง) ราวครึ่งปี เจรจาหรือหาของในป่าราวสามไตรมาส
     งานที่ต้องอาศัยเวลา (รักษาคน เรียนวิชา ทำไร่ สร้างบ้าน ฝึกเวท) เกินหนึ่งปี การเดินทางไกลราวปีครึ่ง
     ระหว่างนั้นโลกเดินต่อทุกเดือน: รอบดูแลบ้านทุกไตรมาส งานก่อสร้างของนิคม ฐานเก็บเกี่ยว การตั้งท้อง และอายุ
     จึงขนานกันไปในเส้นเวลาเดียวกัน · ค่าเฉลี่ยทั้งเกมยังอยู่ราวปีละหนึ่งเรื่องเท่าเดิม · ทางเลือกกำหนดเองได้ด้วย dt */
  G.choiceMonths = function (s, e, v) {
    if (!v) return 12;
    if (v.dt != null) return v.dt;
    const V = e.v || [], tg = v.tag;
    let m = 12;
    if (tg === 'sea' || V.includes('way')) m = 15;
    else if (['fight', 'hide', 'street', 'dark', 'tunnel'].includes(tg)) m = 7;
    else if (['medic', 'learned', 'music', 'mana', 'farm', 'house', 'silver'].includes(tg)) m = 14;
    else if (['hunt', 'wild', 'herbs'].includes(tg)) m = 10;
    else if (v.s === 'INF') m = 10;
    else if (v.s === 'AGI') m = 9;
    else if (v.s === 'INT') m = 13;
    return Math.max(4, m + ri(s, 3) - 1);
  };

  G.proceed = function (s) {
    if (s.pendingEnd) { buildEnd(s); s.phase = 'ending'; return; }
    G.next(s);
  };

  /* ---------------------------------------------------------------- คำสั่งผล */
  function chip(res, k, d) { if (res && d) res.chips.push({ k, d }); }
  const RAID = ['bandit', 'beastraid', 'wolves', 'army', 'eaten'], SMILE = ['smiler', 'bedside'];
  // บาดแผลทางกาย กับแผลจากความหนาว ทิ้งแผลสดไว้ ระหว่างที่แผลยังสด ร่างกายไม่ฟื้นเลือดเอง
  const BODYC = RAID.concat(SMILE, ['wound', 'hunted', 'lastarmy', 'mage', 'executed', 'purge', 'sea', 'gate']), COLDC = ['cold', 'burnsnow', 'ice'];
  const FIGHTC = RAID.concat(SMILE, ['wound', 'hunted', 'lastarmy', 'purge']); // แผลที่คนใช้อาวุธเป็นปัดให้เบาลงได้
  // บาดแผลฉกรรจ์ (เลือดเหลือหนึ่ง หรือแผลลึกระดับสี่ขึ้นไป) และการป่วยหนัก หักอายุขัยครั้งละหนึ่งปี (ข้อ 26)
  // ผู้เล่นไม่เห็นตัวเลข ฉากปิดเล่าว่าแผลเหล่านั้นพรากปีไปจากชีวิต
  G.shortenLife = function (s, n, why) { if (s._lifeHitT === s.t) return; s._lifeHitT = s.t; s.pc.lifeMod = (s.pc.lifeMod || 0) - n; s.pc.lifeHits = (s.pc.lifeHits || 0) + 1; };
  function freshWound(s, n, res) {
    if (n >= 4) G.shortenLife(s, 1, 'wound');
    const mo = 3 * (n - 1) + (n >= 4 ? 3 : 0); if (mo <= 0) return;
    const was = s.pc.fw || 0; s.pc.fw = Math.max(was, mo);
    if (s.pc.fw > was && res) res.notes.push('แผลครั้งนี้ต้องใช้เวลาอีกราว ' + s.pc.fw + ' เดือนกว่าจะเริ่มสมาน ระหว่างนั้นร่างกายของคุณไม่ฟื้นเลือดเอง ยาช่วยได้');
  }
  function hurt(s, n, cause, res) {
    if (s.pendingEnd) return;
    if (G.INH && G.INH.FOE[cause]) { s.lastFoe = cause; s.lastFoeT = s.t; } // ความแค้นในคำสั่งเสีย (js/inherit.js)
    // องก์หลังบาดแผลลึกขึ้น: องก์ 2 แผลหนักลึกขึ้นอีกหนึ่ง องก์ 3 แผลตั้งแต่ระดับกลางลึกขึ้นอีกหนึ่ง
    const A3 = G.act3(s.t);
    if (BODYC.includes(cause) && ((A3 === 2 && n >= 3) || (A3 === 3 && n >= 2))) n += 1;
    if (n > 1 && ad(s, 'watchsleep') && (cause === 'bandit' || cause === 'eaten')) n -= 1;
    if (s.home && n > 1 && ((bld(s, 'wall') && RAID.includes(cause)) || (bld(s, 'watch') && SMILE.includes(cause)) || (bld(s, 'filter') && cause === 'mercury'))) n -= 1;
    if (cu(s, 'time', 'snow') && cause === 'burnsnow' && n > 1) n -= 1;
    if (s.flags.stormglass && COLDC.includes(cause) && n > 1) n -= 1; // แก้วพายุ (ข้อ 11)
    if (n > 1 && FIGHTC.includes(cause) && G.fighter(s)) { n -= 1; if (res && res.notes && !res._parry && G.FIGHT_T) { res._parry = 1; res.notes.push(G.FIGHT_T.parry); } }
    if ((BODYC.includes(cause) || COLDC.includes(cause)) && n >= 2) freshWound(s, n, res);
    else if (['plague', 'bedside', 'mist', 'mercury', 'starve', 'nursing'].includes(cause) && n >= 3) G.shortenLife(s, 1, 'sick'); // ป่วยหนัก
    // ผลของทางเลือกในเรื่องหนึ่ง ทำให้บาดเจ็บหนักได้มากสุดจนเหลือเลือดหนึ่ง (ตามที่ Non สั่ง ห้ามมีคำตอบที่ตายแน่)
    if (s._ev) { const cap = Math.max(0, s.pc.hp - 1); if (n > cap) { n = cap; floorNote(s, res); } }
    if (n <= 0) { if (cause) s.lastCause = cause; return; }
    const raw = s.pc.hp - n;
    s.pc.hp = clamp(raw, 0, s.pc.hpMax); chip(res, 'hp', -n);
    if (cause) s.lastCause = cause;
    if (s.pc.hp > 0) return;
    // Core V.2: เลือดติดลบถึงค่าเต็ม ตายทันที
    if (raw <= -s.pc.hpMax) { endWith(s, { cause: s.lastCause || 'wound' }); return; }
    brink(s, res);
  }

  /* ขอบเหวแห่งความตาย (Core V.2 ย่อเป็นการทอยครั้งเดียว)
     มีคนช่วย: ใช้ยา 1 ขวดรอดแน่ ไม่มียาให้คนช่วยทอย 2d6 ถึง 8 (Medical DC 8) · อยู่ลำพัง: รอดเมื่อทอยได้ [6,6] เท่านั้น
     รอดแล้วฟื้นที่ 1 เลือด และเลือดสูงสุดลดถาวร 1 (แผลเป็น) */
  function brink(s, res) {
    const helpers = G.compsAlive(s).filter(c => c.age >= 10);
    const helper = helpers[0] ? G.callName(helpers[0]) : s.group.size > 0 ? 'คนในกลุ่ม' : null;
    let saved = false, how = '';
    if (helper) {
      if (s.res.med > 0) { s.res.med -= 1; chip(res, 'med', -1); saved = true; how = helper + 'ตัดสินใจใช้ยาขวดสุดท้ายที่มีอยู่กรอกยื้อชีวิตคุณเอาไว้จากเงื้อมมือความตาย'; }
      else if (d6(s) + d6(s) + (s.pc.card === 'healer' ? 1 : 0) >= 8) { saved = true; how = helper + 'กัดฟันกดปากแผลห้ามเลือดให้คุณตลอดทั้งคืนจนลมหายใจของคุณกลับมาสม่ำเสมออีกครั้ง'; }
    }
    if (!saved && G.magic) { const b = G.magic.brink(s, res); if (b) { saved = true; how = b; } }
    if (!saved && d6(s) === 6 && d6(s) === 6) { saved = true; how = 'ไม่มีใครสักคนยื่นมือเข้ามาช่วย ทว่าสัญชาตญาณดิบในร่างกายกลับฉุดวิญญาณคุณกลับมาเองอย่างไม่อาจอธิบายได้'; }
    if (!saved) { endWith(s, { cause: s.lastCause || 'wound' }); return; }
    s.pc.hp = 1; s.pc.hpMax = Math.max(3, s.pc.hpMax - 1); s.scars = (s.scars || 0) + 1;
    res && res.notes.push('คุณทรุดฮวบล้มลงตรงปากเหวแห่งความตาย ' + how + ' คุณยื้อลมหายใจรอดกลับมาได้ ทว่าบาดแผลฉกรรจ์ได้ทิ้งร่องรอยที่ทำให้ร่างกายไม่แข็งแกร่งเท่าเดิมอีกต่อไป (เลือดสูงสุด −1)');
    if (helpers[0]) s.mem.push({ t: s.t, x: 'รอดจากขอบเหวแห่งความตายได้เพราะ' + G.callName(helpers[0]) });
  }

  function mind(s, n, res) {
    if (s.pendingEnd) return;
    if (n > 0 && G.swalan && G.swalan.hungry(s)) { if (res && res.notes && !res._hungerNote) { res._hungerNote = 1; res.notes.push(G.swalan.T.noheal); } return; } // สวาลานที่อดมานาฟื้นสติไม่ได้
    if (n >= 0) { s.pc.san = clamp(s.pc.san + n, 0, s.pc.sanMax); chip(res, 'san', n); return; }
    s.pc.san = clamp(s.pc.san + n, 0, s.pc.sanMax); chip(res, 'san', n);
    if (s.pc.fever >= 1 && !(s.fevCalm > s.t) && (s._noFev ? ri(s, 12) === 0 : ri(s, 6) < 2)) feverUp(s, res); // เรื่องที่เจอดันไข้หนึ่งในสาม ความลำบากประจำฤดู (upkeep) หนึ่งในสิบสอง · ช่วงที่ไข้สงบ (events_fever.js fvcalm) ไม่ดันเลย
    if (s.pc.san <= 0 && !s.pendingEnd) breakMind(s, res);
  }

  /* ใจแตก: Core V.2 ไม่ใช้ Corruption แล้ว (คำตัดสินข้อ 10 ให้ย้ายผลไปเล่นกับ Sanity)
     จึงเอาขั้นอาการวิปลาสมาผูกกับจำนวนครั้งที่ใจแตก · ครั้ง 1 และ 2 อาการเล็กน้อย · ครั้ง 3 อาการรุนแรง · ครั้ง 4 สูญเสียตัวตน */
  function breakMind(s, res) {
    s.breaks = (s.breaks || 0) + 1;
    if (s.breaks >= 4) { endWith(s, { cause: 'lostself' }); if (!s.pendingEnd) { s.pc.san = Math.max(1, s.pc.san); } return; }
    const pool = (s.breaks <= 2 ? G.DERANG_MINOR : G.DERANG_MAJOR).filter(id => !s.flags['d_' + id] && !(id === 'phobia' && s.flags.feardark));
    const id = pool.length ? pick(s, pool) : null;
    s.der = s.der || [];
    if (id) { s.flags['d_' + id] = 1; s.der.push(id); if (id === 'phobia') s.flags.feardark = 1; }
    s.pc.san = s.pc.sanMax;
    s.group.trust = clamp(s.group.trust - 1, -5, 5); chip(res, 'trust', -1);
    if (res) res.notes.push('ใจคุณแตก (ครั้งที่ ' + s.breaks + ' จาก 4) ' + (id ? G.DERANG[id].t + ' ได้อาการ "' + G.DERANG[id].n + '": ' + G.DERANG[id].fx : 'คุณตะเกียกตะกายดึงสติกลับมาได้ แต่จิตใจไม่เหลือชิ้นดีให้แตกสลายได้อีกแล้ว') + (s.breaks === 3 ? ' หากสติแตกสลายลงอีกเพียงครั้งเดียว คุณจะไม่มีวันหวนกลับมาได้อีก' : ''));
    if (s.pc.fever >= 1) feverUp(s, res);
  }
  /* ใครติดไข้มานาไม่ได้ (28 ธ.ค. ข้อ 10 กับ 27): คนที่ไม่มีอาคานา (รหัสไร้) เพราะไข้มานาเกาะพันธะวิญญาณผ่านอาคานา
     สวาลาน ซึ่งใช้ความกระหายมานาแทน · และทุกคนในกลุ่มหลังทำความปรารถนาหายารักษาไข้มานาสำเร็จ (flags.feverproof)
     คนข้างกายไม่มีรหัสอาคานาในเกม จึงสุ่มจากชื่อให้ราวหนึ่งในสิบเป็นคนไร้อาคานา ตรงกับสัดส่วนของทายาท */
  const hname = t => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  G.feverImmune = s => !s.pc.arc || G.isKin(s, 'swalan') || !!s.flags.feverproof;
  G.compFeverImmune = (s, c) => c.kin === 'swalan' || !!s.flags.feverproof || (c.arc != null ? !c.arc : hname(c.name) % 10 === 0);
  function feverUp(s, res) {
    if (!s.pc.fever && G.feverImmune(s)) return;
    if (s._ev && s.pc.fever >= 2) { res && res.notes.push('พิษไข้มานาในร่างกายคุณพุ่งแตะขอบเหวสุดท้ายแล้ว เพียงอีกก้าวเดียวตัวตนของคุณจะถูกกลืนกินไปตลอดกาล'); return; } // ผลของทางเลือกไม่พาไข้ข้ามขั้นสุดท้าย
    s.pc.fever = Math.min(3, s.pc.fever + 1);
    res && res.notes.push(s.pc.fever === 1 ? 'หัวใจของคุณเริ่มเย็นชาไร้ความรู้สึกโดยไม่ทันรู้ตัว ไข้มานาเข้าสู่ระยะฟักตัวแล้ว' : s.pc.fever === 2 ? 'มือของคุณไม่แม้แต่จะสั่นอีกต่อไปยามจ้องมองเลือดสด ๆ ไข้มานาเข้าสู่ระยะสำแดงอาการแล้ว' : 'รอยยิ้มวิปริตฉีกกว้างขึ้นบนใบหน้าของคุณโดยไม่อาจควบคุม ไข้มานาเข้าสู่ระยะสุดท้ายแล้ว');
    if (s.pc.fever >= 2) s.pc.sanMax = Math.max(2, s.pc.sanMax - 1);
    if (s.pc.fever >= 3 && !s.pendingEnd) endWith(s, { fate: 'smile' });
  }
  function expose(s, res) {
    if (s.pc.fever) return;
    const th = G.FEVER_EXPOSE[s.pc.arc] - (s.flags.feverward ? 1 : 0) - (has(s, 'mana') ? 1 : 0) - (cu(s, 'smiler', 'kin') ? 1 : 0) - (s.flags.smellfever ? 1 : 0); // ปม 28 ได้กลิ่นไข้ก่อนเข้าใกล้
    if (d6(s) + d6(s) <= th) feverUp(s, res);
  }
  G.primaryFever = function (s, res) {
    const th = G.FEVER_PRIMARY[s.pc.arc];
    if (!th || s.pc.fever) return;
    if (d6(s) + d6(s) <= th) feverUp(s, res);
  };
  function killComp(s, which, how, res) {
    let c = null;
    if (which === 'parent') c = G.parentComp(s);
    else if (which === 'pet') { if (s.pet && s.pet.alive) { s.pet.alive = false; res && res.notes.push('คุณเสีย' + G.petName(s.pet) + 'ไป'); } return; }
    else c = s.comps.find(x => x.alive);
    if (!c) return;
    c.alive = false; c.how = how || 'dead';
    if (how === 'locked') { s.lockedName = c.name; s.lockedRel = c.rel; }
    if ((c.kind === 'mother' || c.kind === 'father') && how !== 'left') s.flags.lostparent = 1;
    const word = { locked: 'ถูกขังไว้', left: 'ถูกทิ้งไว้ข้างหลัง', lost: 'หายไปในความมืด', sick: 'ตายด้วยไข้' }[how] || 'ตาย';
    res && res.notes.push(G.tagName(c.rel, c.name) + ' ' + word);
    s.mem.push({ t: s.t, x: 'เสีย' + G.callName(c) + 'ไป', person: c.name });
    if (how !== 'left' && how !== 'locked') onDeath(s, res);
  }
  function moveTo(s, where) {
    const dest = where === 'away' ? pick(s, G.ROUTES[s.place] || ['plain']) : where;
    if (dest === s.place || G.pk(s) === 'sea' || !dest) return;
    // ในนิคม เรื่องที่บอกให้หนีหรือย้ายเป็นเรื่องของครัวเรือน ไม่ได้พาทั้งนิคมย้ายตาม
    if (s.col) { s.flags.colhide = 1; return; }
    if (s.home && s.home.place !== dest && s.group.size >= 2) { startCaravan(s, dest, 0, null, true); return; }
    if (s.home && s.home.place !== dest) leaveHome(s, null);
    s.place = dest;
    const sp = pick(s, G.PLACES[dest].spawns.filter(p => !p.tag));
    s.spawnL = sp.l; s.spawnX = sp.x; s.spawnY = sp.y;
  }

  function applyFx(s, str, res) {
    if (res && !res.notes) res.notes = [];
    for (const tok of (str || '').split(/\s+/).filter(Boolean)) {
      let m;
      if ((m = tok.match(/^(food|fuel|med|candle|salv)([+-]\d+)$/))) {
        const k = m[1], before = s.res[k]; let d = +m[2];
        // ผลร้ายของเรื่อง (ไม่ใช่ค่าที่ผู้เล่นเลือกจ่าย): ยิ่งมีมาก ยิ่งเสียมาก และองก์หลังเสียหนักขึ้น ของที่มีอยู่น้อยก็เสียได้ไม่เกินที่มี
        if (d < 0 && s._out) { const P = G.press(s), b = -d, bulk = k === 'food' || k === 'fuel' || k === 'candle'; d = -Math.max(b, Math.round(b * P + (bulk ? before * Math.min(.45, .03 * b * P) : 0))); }
        s.res[k] = Math.max(0, s.res[k] + d); chip(res, k, s.res[k] - before);
      } else if ((m = tok.match(/^hp([+-]\d+)(?::(\w+))?$/))) {
        const d = +m[1]; if (d < 0) hurt(s, -d, m[2], res); else { s.pc.hp = clamp(s.pc.hp + d, 0, s.pc.hpMax); chip(res, 'hp', d); }
      } else if ((m = tok.match(/^san([+-]\d+)$/))) mind(s, +m[1], res);
      else if ((m = tok.match(/^trust([+-]\d+)$/))) { s.group.trust = clamp(s.group.trust + +m[1], -5, 5); chip(res, 'trust', +m[1]); }
      else if ((m = tok.match(/^size([+-]\d+)$/))) { const b = s.group.size; s.group.size = Math.max(0, b + +m[1]); chip(res, 'size', s.group.size - b); }
      else if ((m = tok.match(/^noto([+-]\d+)$/))) s.noto += +m[1];
      else if ((m = tok.match(/^f:(\w+)$/))) s.flags[m[1]] = 1;
      else if ((m = tok.match(/^u:(\w+)$/))) delete s.flags[m[1]];
      else if ((m = tok.match(/^kill:(\w+)(?::(\w+))?$/))) killComp(s, m[1], m[2], res);
      else if ((m = tok.match(/^add:(\w+)$/))) {
        if (G.compsAlive(s).length < 4) { const c = makeComp(s, m[1], s.pc.age); if (m[1] === 'kid') { c.age = 4 + ri(s, 6); c.rel = 'เด็กที่คุณรับไว้'; } s.comps.push(c); res && res.notes.push(c.name + ' มาอยู่กับคุณ'); }
        else s.group.size += 1;
      }
      else if (tok === 'expose') expose(s, res);
      else if (tok === 'cure') { if (s.pc.fever) { s.flags.hadfever = 1; G.shortenLife(s, 1, 'fever'); s.pc.fever = 0; res && res.notes.push('พิษไข้มานาในกระแสเลือดคุณสลายหายไปจนสิ้น เงามัจจุราชของผู้แสยะยิ้มที่รอคอยอยู่เบื้องหน้าจะไม่อาจพรากตัวตนคุณไปได้อีก'); } s.flags.cured = 1; }
      else if ((m = tok.match(/^fev\+(\d+)$/))) for (let k = 0; k < +m[1]; k++) feverUp(s, res);
      else if ((m = tok.match(/^arc\+(\d+)$/))) { s.pc.arc = Math.min(4, s.pc.arc + +m[1]); chip(res, 'arc', +m[1]); }
      else if ((m = tok.match(/^move:(\w+)$/))) moveTo(s, m[1]);
      else if ((m = tok.match(/^caravan:(\w+)$/))) startCaravan(s, m[1], s.home ? Math.min(3, 1 + Math.floor(Object.keys(s.home.b).length / 3)) : 0, res, false);
      else if (tok === 'settle') settleCaravan(s, res);
      else if ((m = tok.match(/^route:(\w+)$/))) caravanOn(s, m[1], res);
      else if ((m = tok.match(/^carts([+-]\d+)$/))) { if (s.caravan) { s.caravan.carts = Math.max(0, s.caravan.carts + +m[1]); res && res.notes.push(+m[1] > 0 ? 'คาราวานได้เกวียนเพิ่ม ' + m[1].slice(1) + ' เล่ม' : 'คาราวานเสียเกวียนไป ' + m[1].slice(1) + ' เล่ม'); } }
      else if ((m = tok.match(/^adapt:(\w+)$/))) giveAdapt(s, m[1], res, '');
      else if ((m = tok.match(/^t\+(\d+)$/))) s.t += +m[1];
      else if ((m = tok.match(/^nearly:(\w+)$/))) nearly(s, m[1], res);
      else if ((m = tok.match(/^die:(\w+)$/))) { if (!s.pendingEnd) endWith(s, { cause: m[1] }); }
      else if (tok === 'fate:floating' || tok === 'sea:join') { if (!s.pendingEnd && G.pk(s) !== 'sea') goSea(s, res); }
      else if ((m = tok.match(/^fate:(\w+)$/))) { if (!s.pendingEnd) endWith(s, { fate: m[1] }); }
      // บ้านและชุมชน: home:found · home:leave · build:อาคาร · cult:แกน:ทางเลือก · lead:on
      else if (tok === 'home:found') { if (s.caravan) settleCaravan(s, res); else foundHome(s, res); }
      else if (tok === 'home:leave') leaveHome(s, res);
      else if ((m = tok.match(/^build:(\w+)$/))) { if (s.home && G.BUILDINGS[m[1]] && !s.home.b[m[1]]) { s.home.b[m[1]] = s.t; res && res.notes.push('{home}มี' + G.BUILDINGS[m[1]].n + 'แล้ว'); } }
      else if ((m = tok.match(/^cult:(\w+):(\w+)$/))) setCult(s, m[1], m[2], res);
      else if ((m = tok.match(/^cultchg:(\w+):(\w+)$/))) { if (s.cult && G.CULTURE[m[1]] && G.CULTURE[m[1]].o[m[2]] && s.cult[m[1]] !== m[2]) { delete s.cult[m[1]]; setCult(s, m[1], m[2], res); if (m[1] === 'time' && m[2] !== 'candle') delete s.flags.candleclock; } }
      else if (tok === 'killoldest') { const o = G.compsAlive(s).filter(c => c.age >= 55).sort((a, b) => b.age - a.age)[0]; if (o) { o.alive = false; o.how = 'left'; res && res.notes.push(G.tagName(o.rel, o.name) + ' เดินออกไปในหิมะ'); s.mem.push({ t: s.t, x: 'ปล่อยให้' + G.callName(o) + 'เดินออกไปในหิมะ', person: o.name }); } }
      else if (tok === 'lead:on') makeLeader(s, res);
      else if ((m = tok.match(/^hname:(.+)$/))) { if (s.home) { s.home.name = m[1] === '@pc' ? 'บ้านของ' + s.pc.name : m[1]; res && res.notes.push('จากนี้ทุกคนเรียกที่นี่ว่า' + s.home.name); } }
      // คนในเรื่องเรียนจากคุณ: teachall · teachone · teachkid:ทักษะ · killk:ชนิดคน
      else if ((m = tok.match(/^teach(all|one):(\w+)$/))) {
        const c = s.comps.find(c => c.npc === m[2] && c.alive);
        if (c && G.bonded(c) && !G.compOld(s, c)) { const can = (s.pc.sk || []).filter(x => !(c.sk || []).includes(x)); const got = m[1] === 'all' ? can : can.length ? [pick(s, can)] : []; if (got.length) { c.sk = (c.sk || []).concat(got); res && res.notes.push(c.name + 'เรียน' + G.andList(got.map(G.skL)) + 'จากคุณ'); } }
      }
      else if (tok === 'teachkids') { for (const c of G.compsAlive(s).filter(c => c.age <= 16 && G.bonded(c))) { const can = (s.pc.sk || []).filter(x => !(c.sk || []).includes(x)); if (can.length) { const x = pick(s, can); c.sk = (c.sk || []).concat(x); res && res.notes.push(c.name + 'เรียน' + G.skL(x) + 'จากคุณ'); } } }
      else if ((m = tok.match(/^teachkid:(\w+)$/))) { const c = G.compsAlive(s).find(c => c.age <= 14 && G.bonded(c)); if (c && G.SKILLS[m[1]] && !(c.sk || []).includes(m[1])) { c.sk = (c.sk || []).concat(m[1]); res && res.notes.push(c.name + 'เรียน' + G.skL(m[1]) + 'จากคุณ'); } }
      else if ((m = tok.match(/^killk:(\w+)(?::(\w+))?$/))) { const c = s.comps.find(c => c.alive && c.kind === m[1]); if (c) { c.alive = false; c.how = m[2] || 'dead'; res && res.notes.push(G.tagName(c.rel, c.name) + (c.how === 'left' ? ' จากไป' : ' ตาย')); if (c.how !== 'left') { s.mem.push({ t: s.t, x: 'เสีย' + G.tagName(c.rel, c.name) + 'ไป', person: c.name }); onDeath(s, res); } } }
      else if ((m = tok.match(/^led:(\w+)([+-]\d+)$/))) s.led[m[1]] = (s.led[m[1]] || 0) + +m[2];
      // เรื่องต่อเนื่อง: q:อีเวนต์:+เดือน
      else if ((m = tok.match(/^q:(\w+):\+(\d+)$/))) { if (!s.sched.some(x => x.id === m[1])) s.sched.push({ id: m[1], t: s.t + (+m[2]), from: s._curTitle || '' }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); } // ไม่นัดเรื่องเดียวกันซ้ำ (29 ธ.ค.)
      // คนในเรื่อง: npc:กุญแจ:เผ่า:ฐานะ · join:กุญแจ:kid|adult[:ทักษะ+ทักษะ] · sk:กุญแจ:ทักษะ · killn:กุญแจ[:วิธี]
      // เผ่าเว้นว่างได้ (npc:กุญแจ::ฐานะ) ใช้เผ่าของตัวละคร (24 ธ.ค. ตรวจบัค: อีเวนต์เปิดเรื่อง 15 เรื่องเขียนแบบนี้ เดิมไม่สร้างคนในเรื่อง ข้อความจึงขึ้นว่า เขา แทนชื่อ)
      else if ((m = tok.match(/^npc:(\w+)(?::(\w*))?(?::([^:\s]+))?$/))) {
        s.npc = s.npc || {};
        if (!s.npc[m[1]]) {
          const k = m[2] && G.NAMES[m[2]] ? m[2] : s.pc.kin, sex = R(s) < .5 ? 'm' : 'f';
          let name = pick(s, G.NAMES[k][sex]), g = 0;
          while ((name === s.pc.name || s.comps.some(c => c.name === name) || Object.values(s.npc).some(n => n.name === name)) && g++ < 20) name = pick(s, G.NAMES[k][sex]);
          s.npc[m[1]] = { name, sex, kin: k, rel: m[3] || 'คนที่ร่วมทาง' };
        }
      }
      // คู่ครองและลูก: mate:กุญแจ · courtup · courtend · wed · preg:อีเวนต์:+เดือน · born[:2] · nobirth · widow[:สาเหตุ] · split · ksk:ทักษะ|any
      else if ((m = tok.match(/^mate:(\w+)$/))) {
        s.npc = s.npc || {};
        const ev0 = G.event(s.cur, s), sex = s.pc.sex === 'm' ? 'f' : 'm';
        const k = (ev0 && ev0.mateKin) || (ev0 && ev0.kin && G.kinsOf(s).find(x => ev0.kin.includes(x))) || G.kinsOf(s)[0];
        let name = pick(s, G.NAMES[k][sex]), g = 0;
        while ((name === s.pc.name || s.comps.some(c => c.name === name) || Object.values(s.npc).some(n => n.name === name)) && g++ < 20) name = pick(s, G.NAMES[k][sex]);
        s.npc[m[1]] = { name, sex, kin: k, rel: 'คนที่คุณสนใจ', age: Math.max(18, s.pc.age - 3 + ri(s, 8)) };
        s.court = m[1]; s.courtN = 0; s.courtX = !G.kinsOf(s).includes(k);
      }
      else if (tok === 'courtup') { if (s.court) { s.courtN = (s.courtN || 0) + 1; res && res.notes.push('คุณกับ' + G.mateName(s) + 'ใกล้กันขึ้นอีกก้าว'); } }
      else if (tok === 'courtend') { if (s.court) { res && res.notes.push('เรื่องของคุณกับ' + G.mateName(s) + 'จบลงตรงนี้'); s.court = null; s.courtN = 0; s.courtX = false; } }
      else if (tok === 'wed') {
        const n = s.court && s.npc && s.npc[s.court];
        if (n && !G.partner(s)) {
          const rel = (G.REL_MATE[s.pc.kin] || G.REL_MATE[G.kinsOf(s)[0]] || G.REL_MATE.rimmen)[s.pc.sex];
          s.comps.push({ kind: 'partner', rel, sex: n.sex, age: n.age || Math.max(18, s.pc.age), name: n.name, kin: n.kin, alive: true, npc: s.court, sk: [] });
          s.partnerKey = s.court; s.court = null; s.courtN = 0; s.courtX = false; s.wedT = s.t; s.fam = 'wait';
          s.mem.push({ t: s.t, x: 'ผูกชีวิตไว้กับ' + n.name });
          res && res.notes.push(n.name + ' เป็น' + rel + 'ของคุณแล้ว');
        }
      }
      else if ((m = tok.match(/^preg:(\w+):\+(\d+)$/))) { if (!s.preg) { s.preg = { t: s.t, kin: G.carrierKin(s) }; s.sched.push({ id: m[1], t: s.t + (+m[2]) + (G.carrierKin(s) === 'nightelf' ? 1 : 0) }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); res && res.notes.push(s.pc.sex === 'f' ? 'คุณตั้งครรภ์' : G.partner(s) ? G.partner(s).name + 'ตั้งครรภ์' : ''); } }
      else if ((m = tok.match(/^born(?::(\d))?$/))) {
        const n = +(m[1] || 1), P = G.partner(s);
        const mk = s.pc.sex === 'f' ? s.pc.kin : (P ? P.kin : s.pc.kin), fk = s.pc.sex === 'f' ? (P ? P.kin : s.pc.kin) : s.pc.kin;
        const ck = G.childKin(mk, fk), blood = G.bloodOf(mk, fk);
        if (res) res.newborn = [];
        for (let i = 0; i < n; i++) {
          const sex = R(s) < .5 ? 'm' : 'f'; let name = pick(s, G.NAMES[ck][sex]), g = 0;
          while ((name === s.pc.name || s.comps.some(c => c.name === name)) && g++ < 20) name = pick(s, G.NAMES[ck][sex]);
          s.comps.push({ kind: 'kid', rel: sex === 'm' ? 'ลูกชาย' : 'ลูกสาว', sex, age: 0, name, kin: ck, blood, alive: true, sk: [], mine: true, bornT: s.t });
          if (res) res.newborn.push(name);
          if (ck !== s.pc.kin || blood) res && res.notes.push('ลูกเกิดมาเป็น' + (blood ? G.BLOOD[blood].n : G.KINS[ck].n));
          s.mem.push({ t: s.t, x: 'ได้อุ้ม' + name + 'เป็นครั้งแรก' }); res && res.notes.push((sex === 'm' ? 'ลูกชาย' : 'ลูกสาว') + 'ของคุณชื่อ' + name);
        }
        s.preg = null; s.kidsBorn = (s.kidsBorn || 0) + n;
      }
      else if (tok === 'nobirth') s.preg = null;
      else if ((m = tok.match(/^widow(?::(\w+))?$/))) { const P = G.partner(s); if (P) { P.alive = false; P.how = m[1] || 'dead'; s.mem.push({ t: s.t, x: 'เสีย' + P.name + 'ไป' }); res && res.notes.push(G.tagName(P.rel, P.name) + ' ตาย'); } }
      else if (tok === 'split') { const P = G.partner(s); if (P) { P.alive = false; P.how = 'left'; res && res.notes.push(P.name + 'จากไป'); } }
      else if ((m = tok.match(/^ksk:(\w+)$/))) {
        const kids = G.compsAlive(s).filter(c => c.kind === 'kid' && c.age >= 4).sort((a, b) => (a.sk || []).length - (b.sk || []).length);
        const pool = m[1] === 'any' ? Object.keys(G.SKILLS).filter(x => G.SKILLS[x].tier !== 2) : [m[1]];
        for (const c of kids) { const can = pool.filter(x => G.SKILLS[x] && !(c.sk || []).includes(x)); if (!can.length) continue; const x = pick(s, can); c.sk = (c.sk || []).concat(x); res && res.notes.push(c.name + 'เรียน' + G.skL(x) + 'จากเรื่องที่เกิดขึ้น'); break; }
      }
      else if ((m = tok.match(/^join:(\w+):(kid|adult)(?::([\w+]+))?$/))) {
        const n = s.npc && s.npc[m[1]];
        if (n && !s.comps.some(c => c.npc === m[1])) {
          const kid = m[2] === 'kid';
          const c = { kind: kid ? 'kid' : 'stranger', rel: n.rel, sex: n.sex, age: kid ? 6 + ri(s, 5) : 20 + ri(s, 20), name: n.name, kin: n.kin, alive: true, npc: m[1], sk: m[3] ? m[3].split('+').filter(x => G.SKILLS[x]) : [] };
          if (G.compsAlive(s).length >= 4) { s.group.size += 1; res && res.notes.push(n.name + ' เข้ามาอยู่ในกลุ่ม'); }
          else { s.comps.push(c); res && res.notes.push(G.tagName(n.rel, n.name) + ' มาอยู่กับคุณ'); }
        }
      }
      else if ((m = tok.match(/^sk:(\w+):(\w+)$/))) { const c = s.comps.find(c => c.npc === m[1] && c.alive); if (c && G.SKILLS[m[2]] && !(c.sk || []).includes(m[2])) { c.sk = (c.sk || []).concat(m[2]); res && res.notes.push('ตอนนี้' + c.name + G.skK(m[2]) + 'แล้ว'); } }
      else if ((m = tok.match(/^killn:(\w+)(?::(\w+))?$/))) {
        const c = s.comps.find(c => c.npc === m[1] && c.alive);
        if (c) { c.alive = false; c.how = m[2] || 'dead'; const word = { locked: 'ถูกขังไว้', left: 'จากไป', lost: 'หายไปในความมืด', sick: 'ตายด้วยไข้' }[c.how] || 'ตาย'; res && res.notes.push(G.tagName(c.rel, c.name) + ' ' + word); if (c.how !== 'left') { s.mem.push({ t: s.t, x: 'เสีย' + G.tagName(c.rel, c.name) + 'ไป', person: c.name }); onDeath(s, res); } }
      }
      // รางวัลจากเรื่อง: learn:ทักษะ (ได้ทักษะทันที) · les+N (บทเรียน) · pet:wolf|none
      else if ((m = tok.match(/^learn:(\w+)$/))) { if (G.SKILLS[m[1]] && !has(s, m[1]) && G.pcOld(s)) { res && res.notes.push('ในวัยชรา คุณจดจำวิธีนั้นไว้ได้ แต่มือไม่ยอมทำตามอีกแล้ว จึงไม่ได้ทักษะใหม่'); } else if (G.SKILLS[m[1]] && !has(s, m[1])) { s.pc.sk.push(m[1]); s.grown = (s.grown || []).concat({ t: s.t, kind: 'skill', id: m[1] }); res && res.notes.push('ตอนนี้คุณ' + G.skK(m[1]) + 'แล้ว · ' + G.SKILLS[m[1]].fx); } }
      else if ((m = tok.match(/^les\+(\d+)$/))) { s.lessons = (s.lessons || 0) + (+m[1]); res && res.notes.push('บทเรียน +' + m[1]); }
      else if (G.magic && G.magic.fx(s, tok, res)) { }
      else if (G.colony && G.colony.fx(s, tok, res)) { }
      else if (G.sys && G.sys.fx && G.sys.fx(s, tok, res)) { }
      else if ((m = tok.match(/^pet:(\w+)$/))) {
        if (m[1] === 'none') { if (s.pet && s.pet.alive) { s.pet.alive = false; s.pet.how = 'left'; } }
        else { s.pet = { name: pick(s, m[1] === 'wolf' ? ['เขี้ยวเงา', 'หิมะดำ', 'ขี้เถ้า', 'ราตรี'] : G.DOGNAMES), alive: true, kind: m[1] }; res && res.notes.push((m[1] === 'wolf' ? 'ลูกหมาป่าชื่อ' : 'หมาชื่อ') + s.pet.name + 'มาอยู่กับคุณ'); }
      }
    }
  }
  G.applyFx = applyFx;

  /* ---------------------------------------------------------------- เวลาและการกินอยู่ */
  /* ---------------------------------------------------------------- บ้าน ชุมชน และวัฒนธรรม */
  function foundHome(s, res) {
    if (s.home) return;
    s.home = { name: (G.pk(s) === 'sea' ? 'แพเหล็กของขบวนนักปราชญ์' : 'บ้านที่' + s.spawnL), place: s.place, b: {}, founded: s.t };
    s.homes = (s.homes || 0) + 1;
    res && res.notes.push('คุณตั้งรกรากที่' + s.spawnL + ' จากนี้ที่นี่คือบ้าน สร้างสิ่งต่าง ๆ และตั้งธรรมเนียมได้ตอนพักทบทวน');
    s.mem.push({ t: s.t, x: 'ตั้งรกรากที่' + s.spawnL });
  }
  function leaveHome(s, res) {
    if (!s.home) return;
    res && res.notes.push('คุณทิ้ง' + s.home.name + 'ไว้ข้างหลัง ทุกอย่างที่สร้างไว้ตรงนั้นไม่ได้ตามมาด้วย');
    s.home = null; mind(s, -1, res);
    // ทิ้งบ้านที่เป็นนิคม: คนส่วนใหญ่ของนิคมไม่ได้ตามมา ตามมาแค่ไม่กี่คนที่ไว้ใจคุณ
    if (s.col) { s.col = null; s.leader = false; s.colAsk = s.t; s.group.size = Math.min(s.group.size, 2 + ri(s, 3)); }
  }
  /* คาราวาน (22 ธ.ค. ตามที่ Non สั่ง): ทั้งชุมชนออกเดินไปด้วยกัน ธรรมเนียม คน และความไว้ใจตามมาครบ
     สิ่งปลูกสร้างรื้อเป็นเกวียนได้ส่วนหนึ่ง ระหว่างทางเจออีเวนต์ของการเดินทาง และตั้งรกรากใหม่ได้ตอนพักทบทวนหรือเมื่อเจอที่ที่ดี */
  function startCaravan(s, dest, carts, res, hasty) {
    if (G.pk(s) === 'sea') return;
    const from = s.home ? s.home.name : null, built = s.home ? Object.keys(s.home.b) : [];
    if (!dest || dest === 'away') dest = pick(s, G.ROUTES[s.place] || [s.place]);
    if (dest === 'here') dest = s.place;
    s.home = null;
    // คนที่ไม่ไว้ใจคุณไม่ยอมทิ้งบ้านตามไป
    if (s.group.trust < 0 && s.group.size >= 2) { const n = Math.ceil(s.group.size / 4); s.group.size -= n; chip(res, 'size', -n); res && res.notes.push('มีคน ' + n + ' คนไม่ยอมออกเดินตามคุณ และอยู่ต่อที่เดิม'); }
    s.caravan = { since: s.t, carts: Math.max(0, carts | 0), from, y: 0, built, hasty: !!hasty };
    s.place = dest;
    const sp = pick(s, G.PLACES[dest].spawns.filter(p => !p.tag)); s.spawnX = sp.x; s.spawnY = sp.y;
    s.spawnL = 'ทางเกวียนสู่' + G.PLACES[dest].n;
    res && res.notes.push((hasty ? 'ทั้งกลุ่มหนีออกมาด้วยกันโดยไม่ทันเตรียม' : 'ทั้งชุมชนออกเดินเป็นคาราวาน') + ' มีเกวียน ' + s.caravan.carts + ' เล่ม มุ่งหน้าไป' + G.PLACES[dest].n + ' · ธรรมเนียมและคนในกลุ่มตามมาครบ');
    s.mem.push({ t: s.t, x: 'พาทุกคนออกเดินทางจาก' + (from || 'ที่เดิม') + 'ไป' + G.PLACES[dest].n });
  }
  function settleCaravan(s, res) {
    if (!s.caravan) return;
    const cv = s.caravan, sp = pick(s, G.PLACES[s.place].spawns.filter(p => !p.tag));
    s.spawnL = sp.l; s.spawnX = sp.x; s.spawnY = sp.y; s.caravan = null;
    foundHome(s, res);
    if (cv.carts) { const v = 2 * cv.carts; s.res.salv += v; chip(res, 'salv', v); res && res.notes.push('เกวียน ' + cv.carts + ' เล่มถูกรื้อเป็นไม้และเหล็กสำหรับบ้านใหม่'); }
    const portable = ['shelter', 'hearth', 'healer'].filter(id => cv.built.includes(id));
    if (cv.carts >= 2 && portable.length) { const id = portable[0]; s.home.b[id] = s.t; res && res.notes.push('ของที่ขนมาด้วยพอให้ตั้ง' + G.BUILDINGS[id].n + 'ได้ทันที'); }
    s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1);
    s.mem.push({ t: s.t, x: 'พาทุกคนมาตั้งรกรากใหม่ที่' + s.spawnL });
  }
  function caravanOn(s, dest, res) {
    if (!s.caravan || !dest) return;
    s.place = dest; const sp = pick(s, G.PLACES[dest].spawns.filter(p => !p.tag)); s.spawnX = sp.x; s.spawnY = sp.y;
    s.spawnL = 'ทางเกวียนสู่' + G.PLACES[dest].n;
    res && res.notes.push('คาราวานเปลี่ยนทางไป' + G.PLACES[dest].n);
  }
  G.startCaravan = startCaravan; G.settleCaravan = settleCaravan; G.caravanOn = caravanOn;
  function setCult(s, ax, o, res) {
    if (!G.CULTURE[ax] || !G.CULTURE[ax].o[o] || (s.cult && s.cult[ax])) return;
    s.cult = s.cult || {}; s.cult[ax] = o;
    if (ax === 'time' && o === 'candle') s.flags.candleclock = 1;
    if (ax === 'time' && o === 'snow') s.flags.threenights = 1;
    res && res.notes.push((s.home ? s.home.name : 'กลุ่มของคุณ') + 'มีธรรมเนียมใหม่เรื่อง' + G.CULTURE[ax].n + ': ' + G.CULTURE[ax].o[o].n + ' (' + G.CULTURE[ax].o[o].fx + ')');
  }
  function makeLeader(s, res) {
    if (s.leader) return;
    s.leader = true; s.led.led = (s.led.led || 0) + 1;
    res && res.notes.push('ผู้คนในกลุ่มต่างยอมรับและเริ่มเรียกขานคุณว่าผู้นำ นับจากนี้คุณมีอำนาจวางธรรมเนียมของชุมชนได้');
  }
  // ความตายของคนข้างกาย กับธรรมเนียมเรื่องร่างของคนตาย
  function onDeath(s, res) {
    if (cu(s, 'death', 'name')) { s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1); return; }
    if (cu(s, 'death', 'burn')) { s.res.fuel += 2; chip(res, 'fuel', 2); }
    if (cu(s, 'death', 'eat')) { s.res.food += 3; chip(res, 'food', 3); mind(s, -2, res); return; }
    if (!bld(s, 'graves') && !ad(s, 'graceword')) mind(s, -1, res);
  }
  function goSea(s, res) {
    if (s.home && s.home.place !== 'sea') leaveHome(s, res);
    s.place = 'sea'; const sp = G.PLACES.sea.spawns[0]; s.spawnL = sp.l; s.spawnX = sp.x; s.spawnY = sp.y;
    s.seaFrom = s.t; s.seaGen = s.gen; s.home = null; foundHome(s, res);
    s.sched.push({ id: 'WR1', t: Math.max(s.t + 36, 12 * 34), from: 'ปีบนแพ' }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    s.downs = []; for (let y = s.t + 12; y < 12 * 37; y += 12) s.downs.push(y);
    res && res.notes.push('แพเหล็กแล่นพ้นปากอ่าวออกไปสู่ความเวิ้งว้าง คุณได้ละทิ้งผืนแผ่นดินเกรสแลนด์ไว้เบื้องหลังแล้ว และบนท้องทะเลแห่งนี้กาลเวลาเคลื่อนผ่านไปเร็วกว่าบนฝั่ง');
    s.mem.push({ t: s.t, x: 'ออกทะเลไปกับขบวนแพของนักปราชญ์' });
  }

  /* คุณภาพชีวิต 0 ถึง 100 จากหกด้าน */
  G.qol = function (s) {
    const mouths = G.mouths(s);
    const need = 1 + Math.floor((mouths - 1) / 2);
    // 30 ธ.ค. Non แจ้งว่าทรัพยากรในนิคมกับคุณภาพชีวิตเฟ้อ: ปรับเกณฑ์ทุกด้านให้เต็มยากขึ้น ยุคมืดดึงจิตใจลง และในนิคมวัดจากยุ้งกับกองฟืนของนิคมแทนครัวของบ้าน
    const Col = s.col && G.colony, dark = s.t < 408, warmM = !dark && s.t % 12 >= 3 && s.t % 12 < 9;
    // อาหาร: เต็มเมื่อมีกินได้หกรอบ (เดิมสามรอบ) · ในนิคม ยุ้งของนิคมกับการปันส่วนเป็นตัวตั้ง ความหลากหลายจากคอกสัตว์ โรงรมควัน และไร่ทำให้เต็มได้
    const food = Col ? clamp(Math.round(Math.min(55, 15 + 6 * G.colony.seasons(s)) - ({ full: 0, lean: 15, strict: 30 })[s.col.ration || 'full'] + (bld(s, 'pens') ? 8 : 0) + (bld(s, 'smokehouse') ? 4 : 0) + (bld(s, 'innerfields') || bld(s, 'field') ? 6 : 0) + (bld(s, 'market') ? 4 : 0)), 0, 100)
      : clamp(Math.round(100 * s.res.food / (need * 6)) - (ad(s, 'onemeal') ? 10 : 0), 0, 100);
    // ความอบอุ่น: ฟืนเต็มที่สี่หน่วย (เดิมสอง) · หน้าร้อนหลังแสงแรกอุ่นขึ้นเอง · ในนิคมวัดจากกองฟืนของนิคม
    const warm = Col ? clamp(Math.round(Math.min(45, 12 * G.colony.heatSeasons(s)) + (bld(s, 'shelter') ? 8 : 0) + (bld(s, 'hearth') ? 8 : 0) + (bld(s, 'longhouse') ? 8 : 0) + (warmM ? 15 : 0)), 0, 100)
      : clamp(Math.round(50 * Math.min(1, s.res.fuel / 4) + (bld(s, 'shelter') ? 15 : 0) + (bld(s, 'hearth') ? 15 : 0) + (G.pk(s) === 'sea' ? 5 : 0) + (warmM ? 20 : 0)), 0, 100);
    const T = Math.max(0, G.homeTier(s));
    const safe = clamp(40 + (G.magic && G.magic.dailyOn(s, 'ward') ? 15 : 0) + (s.home ? 10 : 0) + 4 * T + (ad(s, 'watchsleep') ? 10 : 0) - (s.caravan ? 10 : 0) + (bld(s, 'wall') ? 20 : 0) + (bld(s, 'watch') ? 15 : 0) + Math.min(15, s.group.size * 2) + (cu(s, 'stranger', 'closed') ? 10 : 0) + (cu(s, 'law', 'exile') ? 5 : 0)
      - (s.flags.marked ? 15 : 0) - (s.flags.traderenemy ? 15 : 0) - (s.flags.huntedbykin ? 20 : 0) - (cu(s, 'smiler', 'exile') ? 10 : 0)
      + (cu(s, 'mark', 'fang') ? 8 : 0) + (cu(s, 'mark', 'hands') ? 4 : 0) + (cu(s, 'oath', 'nosmile') ? 6 : 0), 0, 100);
    const health = clamp(Math.round(65 * s.pc.hp / s.pc.hpMax + (s.res.med > 0 ? 10 : 0) + (bld(s, 'healer') ? 10 : 0) + (dark ? 0 : 5) - 15 * (s.pc.fever || 0)), 0, 100);
    const mindq = clamp(Math.round(60 * s.pc.san / s.pc.sanMax + (dark ? 0 : 10) - 12 * (s.der || []).length + (bld(s, 'graves') ? 10 : 0) + (ad(s, 'storyfire') ? 5 : 0) + (cu(s, 'rite', 'names') ? 10 : 0) + (cu(s, 'smiler', 'lock') ? 5 : 0)
      + (cu(s, 'name', 'dead') || cu(s, 'name', 'light') ? 5 : 0) + (cu(s, 'mark', 'flute') ? 6 : 0) - (cu(s, 'oath', 'noask') ? 5 : 0)), 0, 100);
    const belong = clamp(Math.min(40, G.compsAlive(s).length * 10) + s.group.trust * 5 + (s.home ? 15 : s.caravan ? 10 : 0) + 3 * T + Object.keys(s.cult || {}).length * 5 + (s.pet && s.pet.alive ? 8 : 0) + (s.leader ? 10 : 0) + (cu(s, 'name', 'new') ? 5 : 0) + (cu(s, 'mark', 'candle') ? 6 : 0), 0, 100);
    // ในนิคม ความปลอดภัยมาจากนิคมเป็นหลัก สุขภาพผสมกับสุขภาพของนิคม และบทบาทในนิคมทำให้รู้สึกมีที่ทาง
    // ความปลอดภัยใช้ค่าเดียวกับที่ตัดสินโอกาสถูกบุก (G.safety ใน acts.js ตั้งแต่ 23 ธ.ค.) ค่าเดิมเหลือไว้เมื่อโหลดไม่ครบ
    const C = s.col, safeV = G.safety ? G.safety(s).v : C ? clamp(C.safe - (s.flags.marked ? 15 : 0) - (s.flags.huntedbykin ? 20 : 0) + (G.magic && G.magic.dailyOn(s, 'ward') ? 10 : 0), 0, 100) : safe;
    const healthV = C ? Math.round(.6 * health + .4 * C.health) : health, belongV = C ? clamp(Math.min(85, belong) + (C.role !== 'folk' ? 5 : 0) + Math.round((C.order - 60) / 5), 0, 100) : belong;
    const safeP = Math.round(safeV * .8); // ความปลอดภัยเต็มร้อยไม่มีในยุคนี้
    const parts = { food, warm, safe: safeP, health: healthV, mind: mindq, belong: belongV };
    const total = Math.round((food * 1.2 + warm * 1.1 + safeP + healthV + mindq + belongV * 0.9) / 6.2);
    const label = total < 20 ? 'ทุกข์แสนสาหัส' : total < 40 ? 'ประทังชีวิต' : total < 60 ? 'พอมีพอกิน' : total < 80 ? 'มั่นคง' : 'ดีที่สุดเท่าที่ยุคนี้ให้ได้';
    return { total, parts, label };
  };

  // ทุกฤดู: คุณภาพชีวิตส่งผลกลับ บ้านทำงาน คนใหม่มาหรือคนเก่าไป หัวหน้าเกิดขึ้นเอง
  function seasonOfHome(s, res) {
    const q = G.qol(s);
    s.qh = s.qh || []; s.qh.push({ t: s.t, v: q.total });
    // ข้อ 3 (Non 28 ธ.ค. 14:39): แปลงที่บ้านได้ผลตามจำนวนคนที่ช่วยดูแล เดิมได้ 1 เสมอ บ้านขั้นหมู่บ้านขึ้นไปขาดเสบียงเกือบครึ่งของฤดู มากกว่าคาราวาน
    if (bld(s, 'field')) { const f = 1 + Math.floor(Math.min(G.pop(s), 30) / 6) + (ad(s, 'mushroom') && s.t % 6 < 3 ? 1 : 0); s.res.food += f; chip(res, 'food', f); }
    // ข้อ 3 (Non 28 ธ.ค. 14:39): บ้านตั้งแต่ขั้นค่ายมีคนแบ่งเวรเลี้ยงสัตว์ เก็บผัก และตัดฟืนรอบบ้านเสมอ ได้ตามจำนวนคน (นิคมมีระบบของตัวเองแยกไว้)
    if (s.home && !s.col && G.homeTier(s) >= 1) { const p = G.pop(s), big = Math.max(0, p - 24), f = Math.floor(p / 8) + Math.floor(big / 6), u = Math.floor(p / 10) + Math.floor(big / 6); if (f) { s.res.food += f; chip(res, 'food', f); } if (u) { s.res.fuel += u; chip(res, 'fuel', u); } }
    // งานประจำของบ้านทุกหกเดือน
    if (s.t % 6 < 3) {
      if (s.home && ad(s, 'coal') && s.home.place === 'plain') { s.res.fuel += 1; chip(res, 'fuel', 1); }
      if (s.home && ad(s, 'herd')) { s.res.food += 1; chip(res, 'food', 1); }
      if (s.home && ad(s, 'seedsave') && s.t >= 408) { s.res.food += 1; chip(res, 'food', 1); }
      if (ad(s, 'kidwork') && G.compsAlive(s).some(c => c.age >= 5 && c.age <= 12)) { s.res.fuel += 1; chip(res, 'fuel', 1); }
    }
    // ระดับชุมชนขยับขึ้นหรือลง
    if (s.home) {
      const T = G.homeTier(s), was = s.home.tier;
      if (was != null && T !== was) {
        if (T > was) res.notes.push(s.home.name + 'ขยายจาก' + G.HOME_TIER[was] + 'เป็น' + G.HOME_TIER[T] + ' · ' + G.tierFx(s, T));
        else { const r = G.TIER_REQ[was], why = G.pop(s) < r.pop ? 'คนน้อยลง' : Object.keys(s.home.b).length < r.b ? 'สิ่งปลูกสร้างไม่พอ' : 'คนในชุมชนไม่ไว้ใจกัน'; res.notes.push(s.home.name + 'ถอยจาก' + G.HOME_TIER[was] + 'เป็น' + G.HOME_TIER[T] + ' เพราะ' + why); }
      }
      s.home.tier = T;
    }
    if (q.total < 25 && ri(s, 3) === 0) { res.notes.push('ความอดอยากและแร้นแค้นเช่นนี้ค่อย ๆ กัดกร่อนจิตใจให้ผุพังลงทีละน้อย'); mind(s, -1, res); if (s.pendingEnd) return; }
    // ชุมชนขึ้นขั้นนิคม: ถามครั้งเดียวว่าตัวละครจะอยู่ในนิคมด้วยบทบาทไหน (ถ้าเคยเลือกไม่เป็นนิคม ถามใหม่อีกครั้งหลังห้าปี)
    if (s.home && !s.col && G.colony && G.homeTier(s) >= 3 && G.pk(s) !== 'sea' && (!s.colAsk || s.t - s.colAsk >= 60) && !s.sched.some(x => x.id === 'NK0')) {
      s.colAsk = s.t; s.sched.push({ id: 'NK0', t: s.t + 1, from: s.home.name }); s.sched.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    }
    if (s.home && !s.col) {
      const rate = cu(s, 'stranger', 'closed') || s.group.trust < 0 ? 0 : (cu(s, 'stranger', 'open') ? 2 : 1) + (ad(s, 'sharefire') ? 1 : 0) + (G.homeTier(s) >= 4 ? 1 : 0);
      // คนย้ายเข้า (22 ธ.ค. Non สั่งให้มากขึ้น): บ้านที่น่าอยู่ ข่าวลือไปไกล ยิ่งชุมชนใหญ่และเสบียงเหลือ ยิ่งมีคนมาขออยู่
      const full = s.res.food >= .6 * G.cap(s).food, T = G.homeTier(s);
      if (rate && cu(s, 'oath', 'nosmile') && ri(s, 2)) { /* คนแปลกหน้าไม่ค่อยกล้าเข้ามา */ } else
      if (rate && q.total >= 45 && ri(s, 3) < rate) {
        const n = 1 + ri(s, 2) + (T >= 2 ? ri(s, 2) : 0) + (T >= 3 ? 1 : 0) + (full ? 1 : 0);
        s.group.size += n; chip(res, 'size', n); res.notes.push('มีคนแปลกหน้า ' + n + ' คนขอเข้ามาอยู่ใน' + s.home.name);
        if (cu(s, 'stranger', 'open') && ri(s, 6) === 0) { if (s.flags.smellfever) res.notes.push('จมูกของคุณได้กลิ่นหวานเอียนคล้ายเหล็กเผาโชยมาจากตัวสมาชิกใหม่ตั้งแต่คืนแรก จึงสั่งขับให้เขาไปนอนแยกอยู่นอกแนวรั้วจนกว่าจะพิสูจน์ได้แน่ชัด'); else { res.notes.push('หนึ่งในสมาชิกหน้าใหม่หลุดหัวเราะผิดที่ผิดทางขึ้นมาตั้งแต่คืนแรกที่เข้าค่าย'); expose(s, res); } }
      }
      if (q.total < 30 && s.group.size > 0 && ri(s, 2) === 0) { s.group.size -= 1; chip(res, 'size', -1); s.group.trust = clamp(s.group.trust - 1, -5, 5); res.notes.push('มีคนเก็บของแล้วออกจาก' + s.home.name + 'ไปกลางดึก'); }
    }
    if (!s.leader && !s.col && s.group.size >= 4 && s.group.trust >= 2) makeLeader(s, res);
  }
  function yearOfCulture(s, res) {
    if (cu(s, 'food', 'equal') || cu(s, 'law', 'voice')) { s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1); }
    if (cu(s, 'food', 'ledger') || cu(s, 'law', 'word')) { s.group.trust = clamp(s.group.trust - 1, -5, 5); chip(res, 'trust', -1); }
    if (cu(s, 'law', 'word')) s.led.led += 1;
    if (cu(s, 'rite', 'candles') && s.res.candle > 0) { s.res.candle -= 1; chip(res, 'candle', -1); s.group.trust = clamp(s.group.trust + 2, -5, 5); chip(res, 'trust', 2); }
    if (cu(s, 'smiler', 'kin')) mind(s, -1, res);
    if (cu(s, 'oath', 'noleave')) { s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1); }
    if (cu(s, 'oath', 'noask')) { s.res.food += 1; chip(res, 'food', 1); }
    if (ad(s, 'snare') && G.pk(s) !== 'sea') { s.res.food += 2; chip(res, 'food', 2); }
    if (ad(s, 'nowaste')) { s.res.food += 1; s.res.candle += 1; chip(res, 'food', 1); chip(res, 'candle', 1); }
    if (ad(s, 'sharefire') && s.group.size >= 1) { s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1); if (s.res.fuel > 0) { s.res.fuel -= 1; chip(res, 'fuel', -1); } }
    if (ad(s, 'sharepot') && s.group.size >= 2 && !(s.yh && s.yh.starve)) { s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1); }
    // กลุ่มที่ไม่ไว้ใจกันแตกออก
    if (s.group.trust <= -2 && s.group.size >= 4 && ri(s, 3) === 0) {
      const n = Math.ceil(s.group.size / 3); s.group.size -= n; chip(res, 'size', -n); s.group.trust = clamp(s.group.trust + 1, -5, 5); chip(res, 'trust', 1);
      res.notes.push('คนที่ไม่ไว้ใจคุณ ' + n + ' คนแยกตัวออกไปตั้งค่ายของตัวเอง');
    }
    if (s.caravan) {
      s.caravan.y += 1;
      if (s.group.trust < 0 && s.group.size >= 2 && ri(s, 2) === 0) { const n = 1 + ri(s, 2); s.group.size = Math.max(0, s.group.size - n); chip(res, 'size', -n); res.notes.push('มีคนในขบวน ' + n + ' คนแยกทางไปเอง เพราะไม่เชื่อว่าคุณจะพาไปถึง'); }
    }
  }

  /* ออกหาของทุกสามเดือน (ปรับ 22 ธ.ค. ตามที่ Non สั่ง): งานหลักของปีเลือกว่าจะทุ่มแรงไปกับอะไร
     ทอย 2d6 + ประสาทสัมผัสหรือกำลัง · 10 ขึ้นไปได้ดี · 7 ถึง 9 พอได้ · ต่ำกว่านั้นมือเปล่า
     หกคู่ หรือได้ดีแล้วโชคเข้าข้าง เจอของหายาก · หนึ่งคู่ อาจเจอเรื่องร้ายระหว่างทาง */
  function forage(s, res) {
    // วัยชรา (29 ธ.ค. Non สั่ง): ถ้ามีคนอื่นอยู่ด้วย คนแก่อยู่เฝ้าที่พัก ผู้ใหญ่ที่ยังแข็งแรงออกไปหาของแทน ใช้ทักษะของคนที่ออกไป · อยู่ลำพังยังต้องออกไปเอง
    const able = G.pcOld(s) ? G.compsAlive(s).filter(c => G.compAdult(s, c) && !G.compOld(s, c)) : [];
    const stay = G.pcOld(s) && (able.length > 0 || s.group.size > 0 || !!s.col);
    const hs = id => stay ? able.some(c => (c.sk || []).includes(id)) : has(s, id);
    if (G.pcOld(s) && s.oldNote !== (stay ? 1 : 2)) { s.oldNote = stay ? 1 : 2; res.notes.push(stay ? 'คุณเข้าสู่วัยชราแล้ว จึงอยู่เฝ้าที่พักขณะที่' + (able.length ? G.andList(able.slice(0, 3).map(G.callName)) : 'คนในกลุ่ม') + 'ออกไปหาของแทน' : 'คุณเข้าสู่วัยชราแล้ว แต่ไม่มีใครออกไปหาของแทน จึงยังต้องพาร่างชราออกไปเอง'); }
    // งานของฤดูนี้ (23 ธ.ค. ตามที่ Non สั่ง): ไม่มีให้กดเลือกแล้ว ตัวละครสุ่มงานเองตามโอกาสจาก G.workOdds ซึ่งให้ของที่ขาดมาก่อน
    const odds = G.workOdds(s), F = pickOdds(s, odds), fk = F === 'light' ? 'candle' : F;
    s.focus = F; res.fgf = res.fgf || {}; res.fgf[F] = (res.fgf[F] || 0) + 1;
    const st = s.pc.st, winter = s.t < 408 && G.pk(s) !== 'sea';
    const dd = [d6(s), d6(s)]; if (G.wound(s)) { dd.push(d6(s)); dd.sort((a, b) => a - b); }
    const nat = dd[0] === 6 && dd[1] === 6 ? 'hi' : dd[0] === 1 && dd[1] === 1 ? 'lo' : '';
    // ในซากเมือง คนที่รู้ทางในซากเมืองปีนป่ายมุดลอดหาของได้ด้วยความคล่องแคล่ว และนับความรู้ทางแทนทักษะหาของป่า
    // (23 ธ.ค. ปรับสมดุล: เด็กกำพร้าและเด็กคณะเร่ไม่มีทั้ง PER STR และทักษะหาของ จึงอดตายในองก์ 1 เกินครึ่ง)
    const streetwise = hs('street') && G.town(s);
    // ข้อ 31 สมดุล (28 ธ.ค.): ความรู้ว่าควรหาที่ไหนก็ใช้ได้ (INT) และค่าจากตัวเองนับได้ไม่เกิน +2 เดิมไนท์เอลฟ์ได้ +3 มนุษย์ได้ +0.6 มนุษย์ตายในสงครามแห่งความอดอยากราว 70% ขณะที่เผ่าอื่น 17%
    const roll = dd[0] + dd[1] + (stay ? 0 : Math.min(2, Math.max(st.PER, st.STR, st.INT, streetwise ? st.AGI : -9))) + (hs('forage') || streetwise ? 1 : 0) + (cu(s, 'food', 'work') ? 1 : 0)
      + (ad(s, 'snowread') && winter ? 1 : 0) - (s.caravan && !ad(s, 'cairn') && !(G.WANDER && G.WANDER.tier(s) >= 1) ? 1 : 0) + (G.WANDER ? G.WANDER.forageBonus(s) : 0) + (G.p4 ? G.p4.forageMod(s) : 0);
    const sc = G.HARD.scav[G.act3(s.t) - 1] || 0; // หลังการล่มสลาย ของที่หาง่ายถูกเก็บไปหมดแล้ว (G.HARD)
    let g = roll >= 10 + sc ? 2 : roll >= 7 ? 1 : 0;
    // องก์ 3: มนุษย์ออกหาของได้ไม่ไกล เพราะคนล่ามนุษย์เดินอยู่ทั่ว ผลของการออกหาของจึงตกลงหนึ่งขั้นบ่อย ๆ
    const hunted = G.acts && G.acts.huntForage(s);
    if (hunted && g > 0) { g -= 1; s.yh = s.yh || {}; if (!s.yh.hf) { s.yh.hf = 1; res.notes.push('ฝูงนักล่ามนุษย์ตระเวนเพ่นพ่านอยู่ทั่วแถบนั้น ทุกครั้งที่ออกหาของ คุณจำต้องรีบถอนตัวกลับก่อนจะได้เสบียงครบมือ'); } }
    const y = { food: 0, fuel: 0, candle: 0, salv: 0, med: 0 };
    const town = G.town(s), T = Math.max(0, G.homeTier(s));
    const freeLight = ad(s, 'tallow') || (ad(s, 'lampoil') && (G.pk(s) === 'port' || G.pk(s) === 'sea'));
    // งานหลักเอนผลไปทางเดียว แต่ยังได้อย่างอื่นติดมือเมื่อออกไปได้ดี
    // ล่าได้ดีในยุคหิมะ ไขสัตว์ทำเทียนได้หนึ่งเล่มครึ่งหนึ่งของครั้ง (แทนแหล่งเทียนของงานทำทุกอย่างพอประมาณที่เลิกไป 23 ธ.ค.)
    if (F === 'food') { y.food = [0, 2, 3][g]; y.fuel = g === 2 ? 1 : 0; if (g === 2 && s.t < 408 && ri(s, 2) === 0) y.candle += 1; }
    else if (F === 'fuel') { y.fuel = [0, 2, 3][g]; y.food = g === 2 ? 1 : 0; }
    else if (F === 'light') { y.candle = [0, 1, 2][g]; y.food = g === 2 ? 1 : 0; }
    else if (F === 'salv') { y.salv = [0, 1, 2][g]; y.fuel = g >= 1 ? 1 : 0; }
    else if (F === 'med') { y.med = g === 2 ? 1 : g === 1 && ri(s, 2) === 0 ? 1 : 0; y.food = g >= 1 ? 1 : 0; if (hs('herbs') && g >= 1) y.med += 1; }
    else { y.food = g >= 1 ? 1 : 0; y.fuel = g >= 1 ? 1 : 0; if (g === 2) { if (s.t < 408 && ri(s, 2) === 0) y.candle = 1; else y.food += 1; } }
    const fFood = F === 'food' || F === 'mix', fFuel = F === 'fuel' || F === 'mix' || F === 'salv', fWood = F === 'fuel' || F === 'salv';
    if (g >= 1) {
      if (hs('hunt') && fFood) y.food += 1;
      if (s.pet && s.pet.alive && s.pet.kind === 'wolf') y.food += 1; // หมาป่าล่าเองได้
      if (hs('fire') && fFuel) y.fuel += 1;
      if (bld(s, 'store') && fFood) y.food += 1;
      if (hs('street') && town) y.salv += 1;
      if (ad(s, 'icefish') && fFood && winter && ['plain', 'blackforest', 'port'].includes(G.pk(s))) y.food += 1;
      if (ad(s, 'peat') && fFuel && G.pk(s) === 'plain') y.fuel += 1;
      if (ad(s, 'ruinwood') && fFuel && town) y.fuel += 1;
      if (ad(s, 'sunlore') && s.t >= 408 && s.t % 12 >= 3 && s.t % 12 < 9) y.food += 1;
      if (T >= 2) y[fk] += 1; // หมู่บ้านขึ้นไปแบ่งงานกันทำ
    }
    if (g === 2) {
      if (hs('herbs') && F !== 'med') y.med += 1;
      if (ad(s, 'track') && fFood) y.food += 1;
      if (ad(s, 'snowshoe') && F === 'fuel' && winter) y.fuel += 1;
      if (ad(s, 'sealhunt') && (G.pk(s) === 'port' || G.pk(s) === 'sea')) y.food += 1;
      if (ad(s, 'lampoil') && (G.pk(s) === 'port' || G.pk(s) === 'sea')) y.candle += 1;
      if (ad(s, 'tallow') && (hs('hunt') || ad(s, 'track'))) y.candle += 1;
      if ((ad(s, 'smoke') || bld(s, 'smokehouse')) && hs('hunt')) y.food += 1;
    }
    if (g === 0 && ad(s, 'lichen') && winter) y.food += 1;
    G.applyPlaceYield(s, y, () => R(s)); // ของที่หาได้ขึ้นกับถิ่น (23 ธ.ค.) ตัวเลขไม่แสดงให้ผู้เล่นเห็น
    // สงครามแห่งความอดอยาก: สัตว์ถูกล่าจนเกลี้ยง ทุกค่ายแย่งของกิน วันที่ออกไปได้ดีก็ได้ไม่มากกว่าวันธรรมดา
    if (s.act === 3 && g === 2 && y.food >= 2) y.food -= 1;
    if (G.pk(s) === 'sea') { y.food += 1; y.fuel = Math.max(0, y.fuel - 1); } // ปลามีทุกเดือน ไม้หายาก
    if (hs('sea') && G.pk(s) === 'port') y.food += 1;
    if (G.pk(s) === 'blackforest' && fFuel) y.fuel += 1;
    if (town && s.t < 240 && g >= 1 && fWood) y.fuel += 1; // ซากเมืองยังมีไม้ให้รื้อในยี่สิบปีแรก
    if (s.t >= 408 && G.pk(s) !== 'sea' && fFood && !hunted) y.food += 1; // ฤดูกาลกลับมา ดินให้ผลอีกครั้ง (ฤดูที่ต้องหลบคนล่า ออกไปเก็บไม่ได้)
    if (G.pk(s) === 'port' && s.flags.knowssea && fFood) y.food += 1;
    // คนในกลุ่มช่วยกันหา ผลไปที่งานหลัก · กลุ่มที่ไม่ไว้ใจกันต่างคนต่างเก็บเข้าตัว
    // ปรับ 22 ธ.ค.: แรงงานของคนในกลุ่มเพิ่มช้าลงเรื่อย ๆ แทนการตันที่ยี่สิบคน · ในนิคม แรงงานของคนอื่นเข้ายุ้งของนิคม
    const gsz = s.col ? 0 : s.group.size;
    let gb = Math.floor(Math.sqrt(gsz * .7)) + (s.group.trust >= 3 && gsz >= 2 ? 1 : 0);
    if (G.p4 && G.p4.forageYield) G.p4.forageYield(s, y, g, F, res);
    if (G.colony) G.colony.forage(s, y, g, F);
    if (s.group.trust <= -2) gb = Math.floor(gb / 2);
    // แรงของคนในกลุ่มกระจายไปตามโอกาสเดียวกันทีละคน ของที่ขาดจึงได้แรงมากกว่า · คนที่ไปหาสมุนไพรเจอยาครึ่งหนึ่งของครั้ง
    let tallow = F === 'light' ? y.candle : 0;
    for (let i = 0; i < gb; i++) {
      const k = pickOdds(s, odds);
      if (k === 'light') { y.candle += 1; tallow += 1; }
      else if (k === 'med') { if (ri(s, 2) === 0) y.med += 1; }
      else y[k] += 1;
    }
    // ป่ารอบบ้านบางลงทุกหกปีที่อยู่ที่เดิม (สูงสุดสองขั้น) เว้นป่าดำ หรือรู้วิธีหาเชื้อเพลิงอย่างอื่น
    if (s.home && G.pk(s) !== 'blackforest' && !ad(s, 'coal') && !ad(s, 'peat') && y.fuel > 0) {
      const dep = Math.min(2, Math.floor((s.t - (s.home.founded || s.t)) / 72));
      if (dep) { y.fuel = Math.max(0, y.fuel - dep); if (!s.home.thin) { s.home.thin = 1; res.notes.push('ผืนป่ารอบ{home}ถูกตัดโค่นจนร่อยหรอลงทุกปี จนต้องเดินฝ่าอันตรายออกไปไกลขึ้นกว่าจะได้ฟืนแต่ละมัด'); } }
    }
    // เทียนจากไขสัตว์ใช้เสบียง 1 ต่อเทียน 1 เว้นแต่รู้วิธีที่ไม่ต้องใช้
    // แก้ 23 ธ.ค. (Non แจ้งว่าเปลี่ยนงานแล้วเสียของที่ไม่ได้อยู่ในงานหลัก): เดิมหลอมจากเสบียงในคลังได้จนหมด รวมเทียนที่คนในกลุ่มทำด้วย
    // ทำให้ราวหนึ่งในสิบสองของฤดูที่ทำเทียนกินเสบียงจนไม่เหลือให้ทุกคนกินในรอบเดียวกัน ตอนนี้กันเสบียงที่ต้องกินในรอบนี้ไว้ก่อนเสมอ
    if (tallow > 0 && !freeLight) {
      const keep = G.needs(s).food, can = Math.max(0, Math.min(tallow, s.res.food + y.food - keep));
      if (can < tallow && !s.yh.lc) { s.yh.lc = 1; res.notes.push('เสบียงเหลือน้อยเกินกว่าจะแบ่งไขสัตว์มาหลอมทำเทียนได้ทั้งหมด คุณจึงจำต้องกันส่วนอาหารเอาไว้เลี้ยงปากท้องทุกคนก่อน'); }
      y.candle -= tallow - can; y.food -= can; res.fgc = (res.fgc || 0) + can;
    }
    for (const k of Object.keys(y)) if (y[k]) { const b0 = s.res[k] || 0; s.res[k] = Math.max(0, b0 + y[k]); chip(res, k, y[k]); res.fgy = res.fgy || {}; res.fgy[k] = (res.fgy[k] || 0) + (s.res[k] - b0); }
    res.fg = res.fg || { g: 0, o: 0, p: 0 }; res.fg[['p', 'o', 'g'][g]] += 1;
    if (nat === 'hi' || (g === 2 && ri(s, 12) === 0)) {
      const L = G.FINDS.filter(f => { try { return f.w(s); } catch (e) { return false; } });
      if (L.length) { const f = pick(s, L); res.notes.push('ของที่หาเจอ: ' + f.t); applyFx(s, f.fx, res); }
    } else if (nat === 'lo' && ri(s, 2) === 0) {
      // เรื่องร้ายที่ทำของหลุดมือ (haul) เอาไปจากของที่หามาได้ในฤดูนี้ ไม่แตะของในคลังที่ไม่ได้เกี่ยวกับงานหลัก (แก้ 23 ธ.ค.)
      const top = Object.keys(y).filter(k => y[k] > 0).sort((a, b) => y[b] - y[a] || (b === fk) - (a === fk))[0];
      const haulOf = f => f.haul === 'top' ? top : f.haul;
      const L = G.MISHAPS.filter(f => { try { if (f.haul) { const k = haulOf(f); if (!k || !(y[k] > 0)) return false; } return f.w(s); } catch (e) { return false; } });
      if (L.length) {
        const f = pick(s, L); res.notes.push('ระหว่างออกหาของ: ' + f.t);
        if (f.haul) { const k = haulOf(f), n = Math.min(s.res[k], f.half ? Math.ceil(y[k] / 2) : y[k]); if (n > 0) { s.res[k] -= n; chip(res, k, -n); } }
        else applyFx(s, f.fx, res);
      }
    }
  }

  // ของที่กลุ่มต้องใช้ในรอบดูแลหนึ่งรอบ (ทุกสามเดือน) ใช้ทั้งในรอบดูแลจริงและในแถบข้างที่บอกล่วงหน้า
  G.needs = function (s, t) {
    const t0 = s.t; if (t != null) s.t = t;
    try {
      // ปรับ 22 ธ.ค.: คนในกลุ่มกินครึ่งปาก (เดิมหนึ่งในสาม ทำให้กลุ่มใหญ่กินแทบไม่ใช้อะไร) · ในนิคม ครัวเรือนนับแค่ตัวเองกับคนข้างกาย
      const gsz = s.col ? 0 : s.group.size;
      const mouths = G.mouths(s), half = s.t % 6 < 3;
      let need = Math.max(1, 1 + Math.floor((mouths - 1) / 2) - (has(s, 'farm') && mouths >= 3 && half ? 1 : 0) + (s.pet && s.pet.alive && s.pet.kind === 'wolf' && half ? 1 : 0) - (cu(s, 'food', 'ledger') && half ? 1 : 0));
      if (ad(s, 'onemeal') && half && need >= 2) need -= 1;
      if (s.preg && ['nightelf', 'orc'].includes(G.carrierKin(s))) need += 1; // Astral: ไนท์เอลฟ์ต้องกินโปรตีนสองเท่า ออร์คใช้พลังมากตอนตั้งครรภ์
      if (ad(s, 'ration') && need >= 2 && s.res.food < need * 2) need -= 1; // ปันส่วนตั้งแต่ยังไม่ขาด
      const w = warmth(s);
      let fneed = 1 + Math.floor(gsz / 6) - (bld(s, 'hearth') && gsz >= 8 && !s.col ? 1 : 0) - (s.flags.nordblood ? 1 : 0) - (bld(s, 'shelter') && half ? 1 : 0) + (s.t >= 24 && s.t < 54 && G.pk(s) !== 'sea' ? 1 : 0) - (s.t >= 408 && s.t % 12 >= 3 && s.t % 12 < 9 ? 1 : 0); // ปีที่สามถึงสี่ของหน้าหนาวหนาวกว่าเดิม · หลังม่านแหวก ครึ่งปีที่อุ่นไม่ต้องใช้ฟืน
      if ((w >= 1 && !half) || (w >= 3 && half)) fneed -= 1; // ห่มเป็นชั้น ร่างกายชินหนาว หินเก็บความร้อน ไฟหลุม
      if (fneed > 0 && G.magic && G.magic.dailyOn(s, 'ringfire')) fneed -= 1; // วงแหวนจุดไฟประจำฤดู
      const act = t != null ? G.actAt(s.t) : s.act;
      // ข้อ 31 สมดุล (28 ธ.ค.): ตั้งแต่ปีที่ 5 ผู้คนจุดเทียนเฉพาะคืนนับวัน ใช้เทียนทุกครึ่งปี (คนที่นับวันด้วยวิธีอื่นใช้ปีละครั้ง) งานทำเทียนกินเสบียงจนมนุษย์อดตายในสงครามเกินสองในสาม
      const cneed = act >= 2 && s.t < 408 && !(G.p4 && G.p4.noCandle(s)) && !(s.t >= 60 ? (s.flags.candleclock ? s.t % 12 >= 3 : s.t % 6 >= 3) : (s.flags.candleclock && s.t % 6 >= 3)) && !(G.magic && G.magic.dailyOn(s, 'ringlight')) ? 1 + Math.floor(gsz / 10) : 0;
      // ความต้องการฟืนไม่ติดลบ (24 ธ.ค. ตรวจบัค): หน้าร้อนหลังม่านแหวกที่มีหลายอย่างช่วยให้อุ่น เคยได้ค่าติดลบ แล้วส่วนแบ่งฟืนจากนิคมกลายเป็นหักฟืนในบ้านจนติดลบ
      return { food: need, fuel: Math.max(0, fneed), candle: cneed, mouths };
    } finally { s.t = t0; }
  };

  /* โอกาสของงานแต่ละอย่างเมื่อออกหาของ (23 ธ.ค. ตามที่ Non สั่ง แทนการกดเลือกงานหลัก)
     อาหารกับเชื้อเพลิงมาก่อน ยิ่งเหลือใช้ได้น้อยฤดู ยิ่งมีโอกาสสูง เมื่อทั้งสองอย่างเหลือพอใช้เกินฤดูครึ่ง โอกาสของเทียน ยา และของแลกค่อย ๆ เพิ่มขึ้น
     ของชนิดไหนเต็มที่เก็บแล้ว หรือมีมากแล้ว โอกาสจะลดลง ของในคลังจึงไม่พอกพูนไปทางเดียว · คืนค่าเป็นสัดส่วนที่รวมกันได้ 1 */
  const WORK = ['food', 'fuel', 'light', 'salv', 'med'];
  G.WORK = WORK;
  G.workOdds = function (s) {
    const N = G.needs(s), N3 = G.needs(s, s.t + 3), cap = G.cap(s);
    const nf = Math.max(1, N.food), nu = Math.max(1, N.fuel, N3.fuel);
    const cf = s.res.food / nf, cu = s.res.fuel / nu, FULL = 4, SAFE = 1.5;
    const lack = c => Math.max(0, Math.min(1, (FULL - c) / FULL));
    const w = { food: .25 + 3 * lack(cf), fuel: .25 + 3 * lack(cu) };
    if (cap.food && s.res.food >= cap.food) w.food = .05;
    if (cap.fuel && s.res.fuel >= cap.fuel) w.fuel = .05;
    const comfort = Math.max(0, Math.min(1, (Math.min(cf, cu) - SAFE) / (FULL - SAFE)));
    const nc = Math.max(N.candle || 0, N3.candle || 0), town = G.town(s);
    const o = {
      light: (nc ? 1 + 2 * lack(s.res.candle / nc) : .15) * (cap.candle && s.res.candle >= cap.candle ? .1 : 1),
      salv: (.5 + (town ? .3 : 0)) * Math.max(0, 1 - s.res.salv / 6),
      med: (.4 + (s.pc.hp <= s.pc.hpMax / 2 || G.wound(s) ? 1.5 : 0)) * Math.max(0, 1 - s.res.med / 4)
    };
    const os = o.light + o.salv + o.med, sc = .05 + 1.3 * comfort;
    for (const k in o) w[k] = os > 0 ? sc * o[k] / os : 0;
    // ยุคมืดที่เทียนเหลือไม่พอรอบหน้า ได้แรงส่วนหนึ่งแม้อาหารกับเชื้อเพลิงยังไม่พอ (23 ธ.ค. หลังพบว่าขาดเทียนครึ่งหนึ่งของฤดู)
    if (nc && !(cap.candle && s.res.candle >= cap.candle)) w.light += .3 * Math.max(0, Math.min(1, 1 - s.res.candle / nc));
    const pyw = G.placeYield && G.placeYield(s), PK = { food: 'food', fuel: 'fuel', light: 'candle', salv: 'salv', med: 'med' };
    if (pyw) for (const k of WORK) w[k] *= Math.sqrt(pyw[PK[k]] || 1);
    let t = 0; for (const k of WORK) t += w[k];
    const r = {}; for (const k of WORK) r[k] = w[k] / t;
    return r;
  };
  function pickOdds(s, odds) { let x = R(s), last = 'food'; for (const k of WORK) { if (!(odds[k] > 0)) continue; last = k; x -= odds[k]; if (x < 0) return k; } return last; }

  // ความลำบากประจำฤดู (มืด หิว แร้นแค้น ภาพหลอน) ดันไข้มานาได้น้อยกว่าความสยองในเรื่องที่เจอ (24 ธ.ค.) เพราะไข้ขึ้นจากเวท มานาในบรรยากาศ และการเผชิญหน้ากับความวิปลาสเป็นหลัก
  function upkeep(s, res) { s._noFev = 1; try { return upkeep0(s, res); } finally { s._noFev = 0; } }
  function upkeep0(s, res) {
    s.yh = s.yh || {};
    if (s.col && G.colony) { G.colony.season(s, res); if (s.pendingEnd) return; }
    forage(s, res); if (s.pendingEnd) return;
    if (G.acts) { G.acts.season(s, res); if (s.pendingEnd) return; }
    const N = G.needs(s), need = N.food, half = s.t % 6 < 3;
    const ok = { food: true, fuel: true };
    const used = (k, n) => { if (n > 0) { res.use = res.use || {}; res.use[k] = (res.use[k] || 0) + n; } };
    if (s.res.food >= need) { s.res.food -= need; chip(res, 'food', -need); used('food', need); }
    else {
      const miss = need - s.res.food; chip(res, 'food', -s.res.food); used('food', s.res.food); s.res.food = 0; ok.food = false; s.yh.starve = 1; s.lack = s.lack || {};
      s.lackRun = s.lackRun || {}; s.lackRun.food = s.lack.food === s.t - 3 ? (s.lackRun.food || 1) + 1 : 1; s.lack.food = s.t;
      res.notes.push('เสบียงร่อยหรอไม่พอประทังท้อง ความหิวโหยแผ่ซ่านไปทั่วทุกคน');
      if (s.group.size > 0 && !s.col) { const lost = Math.min(s.group.size, miss * 2); s.group.size -= lost; if (lost) res.notes.push('มีคน ' + lost + ' คนทนอดอยากไม่ไหวจนหนีหายไปหรือไม่ตื่นขึ้นมาเห็นเช้าอีกเลย'); }
      if (ad(s, 'hungerbody') && !s.yh.hb) { s.yh.hb = 1; res.notes.push('กระเพาะที่ด้านชาและคุ้นชินกับความอดอยากช่วยให้คุณกัดฟันผ่านช่วงเวลาไร้ข้าวตกถึงท้องไปได้โดยไม่ทรุดล้มลง'); }
      else if (ad(s, 'barkbread') && ri(s, 2) === 0) res.notes.push('ขนมปังเปลือกสนหยาบกระด้างช่วยประทังท้องไม่ให้บิดเกร็งจนพอฝืนผ่านช่วงแร้นแค้นไปได้');
      else { const n = Math.min(G.lackCap(s), s.lackRun.food); if (n >= 2) res.notes.push('นี่เป็นฤดูที่ ' + n + ' ติดต่อกันแล้วที่ไม่มีอาหารตกถึงท้องพอประทังชีวิต ร่างกายของคุณไม่เหลือเนื้อหนังหรือเรี่ยวแรงใดให้เผาผลาญอีกแล้ว'); hurt(s, n, 'starve', res); if (s.pendingEnd) return; res.notes.push(G.endure(s, 'starve')); }
    }
    // ปากที่เลี้ยง (24 ธ.ค. Non แจ้งว่ายังไม่รวมคนในนิคม): คนที่กินจากเสบียงของคุณหรือยุ้งของนิคม นับคนละครั้งตั้งแต่ตัวละครอายุ 16 ปี
    // ทุกฤดูบวกส่วนที่คนเพิ่มขึ้นจากฤดูก่อน คนที่จากไปแล้วมีคนใหม่มาแทนจึงนับคนใหม่ด้วย
    if ((s.pc.age || 0) >= G.adultAge(s)) { const now = G.pop(s) - 1; if (now > (s.fedPrev || 0)) s.led.ate = (s.led.ate || 0) + now - (s.fedPrev || 0); s.fedPrev = now; }
    const fneed = G.needs(s).fuel; // คิดหลังคนที่หิวจากไปแล้ว จำนวนคนมีผลกับฟืน
    if (fneed > 0) {
      if (s.res.fuel >= fneed) { s.res.fuel -= fneed; chip(res, 'fuel', -fneed); used('fuel', fneed); }
      else {
        chip(res, 'fuel', -s.res.fuel); used('fuel', s.res.fuel); s.res.fuel = 0; ok.fuel = false; s.yh.cold = 1; s.lack = s.lack || {};
        s.lackRun = s.lackRun || {}; s.lackRun.fuel = s.lack.fuel === s.t - 3 ? (s.lackRun.fuel || 1) + 1 : 1; s.lack.fuel = s.t; res.notes.push('เชื้อเพลิงมอดหมดเกลี้ยง ความหนาวเหน็บอันโหดร้ายแทรกซึมกัดกร่อนลึกเข้าไปถึงกระดูก');
        if (ad(s, 'snowcave') && !s.yh.sc && G.pk(s) !== 'sea') { s.yh.sc = 1; res.notes.push('คุณลงมือขุดโพรงถ้ำหิมะให้ทุกคนมุดเบียดเข้าไปหลบลม ไออุ่นจากร่างของผู้คนค้างอวลอยู่ในโพรงช่วยยื้อชีวิตไปได้จนรุ่งสาง'); ok.fuel = true; }
        else { const n = Math.min(G.lackCap(s), s.lackRun.fuel); if (n >= 2) res.notes.push('ไฟดับมา ' + n + ' ฤดูติดต่อกันแล้ว ความหนาวเย็นยะเยือกกัดกินลึกเข้าไปจนแทบแช่แข็งไขกระดูก'); hurt(s, n, 'cold', res); if (s.pendingEnd) return; res.notes.push(G.endure(s, 'cold')); }
      }
    }
    // แสง: ไม่มีเทียนให้ใช้ไต้ยางสนหรือเติมฟืนให้ไฟสว่างแทน ถ้าไม่มีทั้งสองอย่าง ความมืดจะกินใจ
    if (s.act >= 2 && s.t < 408) {
      const cneed = N.candle;
      if (cneed) {
        if (s.res.candle >= 1) { s.res.candle -= 1; chip(res, 'candle', -1); used('candle', 1); }
        else if (ad(s, 'resin') && (G.pk(s) === 'blackforest' || G.pk(s) === 'plain')) res.notes.push('ไม่มีเทียนไขหลงเหลืออยู่ คุณจึงจุดคบไต้ยางสนขึ้นส่องความมืดแทน');
        else {
          // ขาดเทียน: มีไฟก็ได้แค่แสงสลัวจากกองไฟ ไม่มีไฟเลยคือความมืดทั้งหมด
          s.yh.dark = 1; s.lack = s.lack || {}; s.lack.candle = s.t;
          const k = (has(s, 'dark') ? 1 : 0) + (ad(s, 'nightsight') ? 1 : 0) + (ad(s, 'knotcount') ? 1 : 0), fire = ok.fuel;
          if (R(s) < (fire ? .5 : 1) * Math.pow(.5, k)) {
            res.notes.push(fire ? 'ไม่มีเทียนไขหลงเหลือ แสงสลัวจากกองฟืนไม่อาจใช้นับวันเวลาได้ และความมืดมิดที่โอบล้อมรอบวงไฟก็ค่อย ๆ กัดกินสติของผู้คน' : 'ไร้ทั้งเปลวเทียนและกองไฟ รัตติกาลอันเยือกเย็นโถมเข้ากลืนกินทั้งเวลาและจิตใจไปจนหมดสิ้น');
            mind(s, s.flags.feardark || !fire ? -2 : -1, res); if (!s.pendingEnd) res.notes.push(G.endure(s, 'dark'));
          } else res.notes.push('ไม่มีเทียนไขเหลือแล้ว ทุกคนจำต้องนั่งขดตัวจ้องมองกันอยู่ใต้แสงสลัวริบหรี่ของกองไฟ');
        }
      }
    }
    // เวทประจำฤดู: จ่ายค่าผ่านทางหนึ่งครั้งต่อรอบดูแล
    if (G.magic) { G.magic.season(s, res); if (s.pendingEnd) return; }
    if (G.swalan) { G.swalan.season(s, res); if (s.pendingEnd) return; }
    if (G.p4) { G.p4.season(s, res); if (s.pendingEnd) return; }
    // โรงหลอมไข: เสบียงเหลือเกินหนึ่งปี หลอมเป็นเทียนให้เอง
    if (bld(s, 'chandlery') && s.t < 408 && s.col && G.colony && G.colony.seasons(s) > 3) { s.col.grain -= 1; s.res.candle += 1; chip(res, 'candle', 1); }
    else if (bld(s, 'chandlery') && s.t < 408 && s.res.food > need * 4) { s.res.food -= 1; s.res.candle += 1; chip(res, 'food', -1); chip(res, 'candle', 1); }
    // ที่เก็บของ
    const cap = G.cap(s);
    // ในนิคม ของที่เกินที่เก็บของบ้านเข้ายุ้งกับกองฟืนของนิคม ไม่เน่าทิ้ง
    if (s.col) {
      const df = Math.max(0, s.res.food - cap.food), dw = Math.max(0, s.res.fuel - cap.fuel);
      if (df) { s.col.grain += df; s.res.food = cap.food; chip(res, 'food', -df); }
      if (dw) { s.col.heat += dw; s.res.fuel = cap.fuel; chip(res, 'fuel', -dw); }
      if ((df || dw) && !s.col.depSeen) { s.col.depSeen = 1; res.notes.push('เสบียงและฟืนส่วนที่เกินความจุในบ้านของคุณถูกนำไปฝากรวมไว้ในยุ้งฉางและกองฟืนของนิคมแล้ว'); }
    }
    if (s.res.food > cap.food) { chip(res, 'food', cap.food - s.res.food); s.res.food = cap.food; res.notes.push(s.home ? 'เสบียงล้นเกินกว่าที่เก็บจะรองรับได้ ส่วนที่กองเกินออกมาจึงเน่าเสียและถูกฝูงสัตว์คุ้ยทึ้งกินไป' : 'เสบียงมีมากเกินกำลังที่ทุกคนจะแบกหามไหว จำต้องตัดใจทิ้งส่วนที่เกินไว้เบื้องหลัง'); }
    if (s.res.candle > cap.candle) { chip(res, 'candle', cap.candle - s.res.candle); s.res.candle = cap.candle; }
    if (s.res.fuel > cap.fuel) { chip(res, 'fuel', cap.fuel - s.res.fuel); s.res.fuel = cap.fuel; res.notes.push(s.home ? 'ท่อนฟืนกองสูงเกินพื้นที่กำบัง ส่วนที่โผล่พ้นหลังคาเปียกชื้นหิมะจนจุดไฟไม่ติดอีกต่อไป' : 'กองฟืนหนักเกินกว่าแรงคนในกลุ่มจะขนย้ายไหว จำต้องจำใจทิ้งส่วนที่เกินไว้กลางทาง'); }
    // ของแลกที่กองไว้เกินแปดชิ้นสึกหรอ ผุ หรือถูกใช้ซ่อมที่พักไปทีละน้อย ของแลกจึงไม่พอกพูน (23 ธ.ค.)
    if (s.res.salv > 8) { const d = Math.ceil((s.res.salv - 8) / 5); s.res.salv -= d; chip(res, 'salv', -d); if (!s.yh.sw) { s.yh.sw = 1; res.notes.push('ข้าวของแลกเปลี่ยนที่กองหมักหมมไว้นานเริ่มผุพังเสียหายไปบางส่วน และอีกบางชิ้นก็ถูกหยิบไปใช้ซ่อมแซมที่พัก'); } }
    // ยาที่เก็บไว้เกินสิบขวดเสื่อมฤทธิ์ไปทีละน้อย (23 ธ.ค. ปรับสมดุล: หมอประจำนิคมกับคนที่รู้สมุนไพรเคยสะสมยาได้ถึงร้อยกว่าขวดโดยไม่มีที่ใช้)
    if (s.res.med > 10) { const d = Math.ceil((s.res.med - 10) / 5); s.res.med -= d; chip(res, 'med', -d); if (!s.yh.mw) { s.yh.mw = 1; res.notes.push('ขวดยาที่เก็บค้างไว้นานเกินไปเริ่มตกตะกอนเสื่อมฤทธิ์ใช้การไม่ได้ไปบางขวด'); } }
    const fresh = (s.pc.fw || 0) > 0;
    if (fresh) s.pc.fw = Math.max(0, s.pc.fw - (has(s, 'medic') || bld(s, 'healer') ? 6 : 3)); // คนที่ปฐมพยาบาลเป็นหรือมีเรือนหมอ แผลสมานเร็วเป็นสองเท่า
    if (s.pc.hp <= s.pc.hpMax / 2 && s.res.med > 0) { s.res.med -= 1; s.pc.hp = Math.min(s.pc.hpMax, s.pc.hp + 2); s.pc.fw = Math.max(0, (s.pc.fw || 0) - 3); chip(res, 'med', -1); chip(res, 'hp', 2); }
    else if (fresh) { if (s.pc.fw === 0) res.notes.push('บาดแผลฉกรรจ์ของคุณเริ่มตกสะเก็ดสมานตัว ร่างกายกลับมาฟื้นฟูเรี่ยวแรงได้ด้วยตัวเองอีกครั้ง'); }
    else if (ok.food && ok.fuel && s.pc.hp < s.pc.hpMax) { const hg = Math.min(s.pc.hpMax - s.pc.hp, 1 + (has(s, 'medic') ? 1 : 0) + (bld(s, 'healer') ? 1 : 0)); s.pc.hp += hg; chip(res, 'hp', hg); }
    // สติฟื้นได้จากเวลาที่อยู่กับคนที่ไว้ใจ (Core V.2: ช่วงพักกับคนที่ Trust +2 ขึ้นไป ทอย Sanity เพื่อฟื้น) อยู่ลำพังไม่ฟื้น
    const near = G.compsAlive(s).filter(c => c.age >= 6).length + (s.pet && s.pet.alive ? 1 : 0);
    if (s.pc.san < s.pc.sanMax) {
      const r = d6(s) + d6(s) + s.pc.st.INF;
      let g = 0;
      const rb = (bld(s, 'hearth') ? 1 : 0) + (cu(s, 'rite', 'song') ? 1 : 0) + (G.qol(s).total >= 60 ? 1 : 0) + (ad(s, 'storyfire') ? 1 : 0);
      if (!s.flags.d_apathy && (near > 0 || s.group.trust >= 2)) g = 1 + (r + rb + (near >= 2 ? 1 : 0) + (has(s, 'music') ? 2 : 0) >= 10 ? 1 : 0);
      else if (r >= (has(s, 'calm') ? 8 : 10)) g = 1; // อยู่ลำพัง ต้องข่มใจเอง (Brave DC 10)
      if (g) mind(s, Math.min(g, s.pc.sanMax - s.pc.san), res);
    }
    if (s.flags.d_halluc && ri(s, 3) === 0) { res.notes.push('ภาพหลอนเล่นงานจนคุณเห็นซากคนที่ตายไปแล้วมานั่งจ้องหน้าคุณนิ่ง ๆ อยู่ข้างกองไฟ'); mind(s, -1, res); if (s.pendingEnd) return; }
    if (s.flags.d_outburst && ri(s, 5) === 0) {
      res.notes.push('โทสะวิปริตปะทุจนคุณอาละวาดคลุ้มคลั่งกลางค่ายและลงมือทำร้ายคนที่พุ่งเข้ามาห้ามปราม'); s.group.trust = clamp(s.group.trust - 2, -5, 5); chip(res, 'trust', -2);
      if (s.group.size > 0) { s.group.size -= 1; chip(res, 'size', -1); }
    }
    // คนข้างกายก็หิวและหนาว
    if (!ok.food || !ok.fuel) {
      for (const c of G.compsAlive(s)) {
        const kid = c.age <= 6, d = (has(s, 'medic') || bld(s, 'healer') ? 6 : 3) * (kid && cu(s, 'food', 'kids') ? 2 : 1) * (ad(s, 'pilesleep') ? 2 : 1) / (kid && cu(s, 'food', 'work') ? 1.5 : 1);
        if ((kid || c.age >= 60) && ri(s, Math.max(2, Math.round(d))) === 0) { c.alive = false; c.how = 'sick'; res.notes.push(G.tagName(c.rel, c.name) + (ok.food ? ' ทนความหนาวไม่ไหว' : ' ทนความหิวไม่ไหว') + ' และจากไปแล้ว'); s.mem.push({ t: s.t, x: 'เสีย' + G.callName(c) + 'ไป', person: c.name }); onDeath(s, res); }
      }
    }
    if (s.pet && s.pet.alive && !ok.food && ri(s, 2) === 0) killComp(s, 'pet', '', res);
    // ทักษะของคนข้างกาย (22 ธ.ค. ตามที่ Non สั่ง): ไม่มีใครเรียนจากคุณเองโดยอัตโนมัติ ต้องสอนตอนพักทบทวน หรือเรียนจากเหตุการณ์
    // ธรรมเนียมสอนเด็กกับโรงเรียนที่คุณตั้งไว้ยังสอนเด็กในกลุ่มแทนคุณ · วิถีกับวิธีปรับตัวยังซึมจากการอยู่ด้วยกัน
    for (const c of G.compsAlive(s)) {
      if (!['sibling', 'kid'].includes(c.kind) || c.age < 5 || G.compOld(s, c) || ri(s, 4)) continue;
      const canA = (s.pc.ad || []).filter(x => !(c.ad || []).includes(x));
      const can = [].concat(cu(s, 'teach', 'hunt') ? ['forage', 'hunt'] : [], bld(s, 'school') ? ['learned'] : []).filter(x => G.SKILLS[x] && !(c.sk || []).includes(x));
      if (can.length && ri(s, 2) === 0) { const x = pick(s, can); c.sk = (c.sk || []).concat(x); res.notes.push(c.name + 'เรียน' + G.skL(x) + (bld(s, 'school') && x === 'learned' ? 'ที่โรงเรียนของชุมชน' : 'ตามธรรมเนียมของกลุ่ม')); break; }
      if (canA.length) { const x = pick(s, canA); c.ad = (c.ad || []).concat(x); res.notes.push(c.name + (G.ADAPT[x].kind === 'way' ? 'เริ่ม' : 'เรียนวิธี') + G.ADAPT[x].n + 'จากการอยู่กับคุณ'); break; }
    }
    seasonOfHome(s, res);
  }

  function passTime(s, dt, res) {
    if (!res.notes) res.notes = [];
    const t0 = s.t, t1 = t0 + dt;
    if (s.act3 == null) s.act3 = G.act3(t0);
    for (let m = t0 + 1; m <= t1; m++) {
      s.t = m; // ค่าอื่นในรอบดูแลบ้านอ่านเดือนที่กำลังผ่าน ไม่ใช่ปลายทาง
      if (m === 408) res.notes.push('ม่านเมฆดำเริ่มแหวกออกแล้ว นับจากนี้ไม่จำเป็นต้องจุดเทียนเพื่อนับวันเวลา ครึ่งปีที่อบอุ่นขึ้นไม่ต้องผลาญฟืน และผืนดินที่ตายซากก็เริ่มผลิดอกออกผลอีกครั้ง');
      const a = G.actAt(m); if (a !== s.act) { s.act = a; if (a === 3) { res.notes.push('ห้าปีอันโหดร้ายผ่านพ้นไป หิมะเริ่มมีวันที่หยุดโปรยปราย ทว่าม่านมืดยังคงปิดตายท้องฟ้า และสงครามนองเลือดเพื่อแย่งชิงอาหารก็เพิ่งเริ่มต้นขึ้น'); G.primaryFever(s, res); if (s.pendingEnd) return; } }
      const a3 = G.act3(m);
      if (a3 !== s.act3) {
        s.act3 = a3; res.act = a3;
        res.notes.push(a3 === 2 ? 'ห้าปีหลังวันฟ้าดับ ทุกเผ่าพันธุ์ต่างห้ำหั่นกันเพื่อแย่งชิงเศษข้าว เหล่าขุนศึกยกทัพขูดรีดส่วยจากทุกค่ายที่มีควันไฟ และฝูงผู้แสยะยิ้มออกล่าเหยื่อกันเป็นฝูง ยิ่งคุณกักตุนเสบียงไว้มากเท่าไร ก็ยิ่งล่อคมดาบของคนอื่นให้หันมาหามากขึ้นเท่านั้น'
          : G.isKin(s, 'rimmen') ? 'สงครามแห่งความอดอยากปิดฉากลงหลังผ่านไปสามสิบปี ทว่าทุกเผ่าพันธุ์ยังคงกระหายหาแพะรับบาป มนุษย์ถูกตราหน้าว่าเป็นต้นเหตุแห่งความพินาศของโลก หลายเผ่าจึงยังคงออกไล่ล่าฆ่าล้างมนุษย์ไม่ลดละ แม้ผืนดินจะเริ่มคืนความอุดมสมบูรณ์ในอีกไม่กี่ปี แต่นักล่าที่หมายหัวคุณก็จะยิ่งทวีจำนวนขึ้นตาม'
          : 'สงครามแห่งความอดอยากปิดฉากลงหลังผ่านไปสามสิบปี ทว่าทุกเผ่าพันธุ์ยังคงกระหายหาแพะรับบาป มนุษย์ถูกตราหน้าว่าเป็นต้นเหตุแห่งความพินาศของโลก เลือดเนื้อเชื้อไขร่วมเผ่าพันธุ์ของคุณจำนวนมากออกตระเวนไล่ล่าสังหารมนุษย์ และไม่ช้าพวกเขาจะบุกมาเค้นถามว่าคุณเลือกยืนอยู่ฝั่งไหน');
        if (s.mem) s.mem.push({ t: m, x: a3 === 2 ? 'มีชีวิตรอดมาจนถึงสงครามแห่งความอดอยาก' : 'มีชีวิตรอดมาจนถึงวันที่เผ่าอื่นเริ่มไล่ล่ามนุษย์' }); // ไม่ใช้คำว่าองก์กับผู้เล่น
      }
      if (m % 3 === 0 && m > s.lastUp) { s.lastUp = m; upkeep(s, res); if (s.pendingEnd) return; }
      if (m % 12 === 0) {
        s.pc.age += 1; for (const c of G.compsAlive(s)) c.age += 1;
        yearOfCulture(s, res); if (s.pendingEnd) return;
        if (m === 12) { res.notes.push('หนึ่งปีเต็มผ่านพ้นไป ท่ามกลางฤดูหนาววิปริตที่ไร้จุดสิ้นสุด'); G.primaryFever(s, res); if (s.pendingEnd) return; }
        aging(s, res); if (s.pendingEnd) return;
        learnAdapt(s, res);
        if (G.sys && G.sys.year) { G.sys.year(s, res); if (s.pendingEnd) return; }
        s.yh = {};
      }
    }
    s.t = t1;
  }

  /* การปรับตัว (22 ธ.ค. ตามที่ Non สั่ง): ทุกปีมีโอกาสเรียนรู้วิธีเอาตัวรอดจากธรรมชาติรอบตัว หรือยึดวิถีใหม่ติดตัว
     ปีที่ลำบาก (หิว หนาว มืด) เรียนเร็วขึ้น และเรียนเรื่องที่ตรงกับความลำบากนั้นก่อน · มีคนโตกว่าอยู่ด้วยอาจได้เรียนจากเขา
     ยิ่งรู้มาก ยิ่งเจอเรื่องใหม่ยาก */
  function giveAdapt(s, id, res, teacher) {
    const A = G.ADAPT[id]; if (!A || ad(s, id)) return;
    s.pc.ad = (s.pc.ad || []).concat(id);
    if (id === 'stonetest') s.flags.stonetest = 1;
    s.grown = s.grown || []; s.grown.push({ t: s.t, kind: 'adapt', id });
    let story = ''; try { story = A.st(s, teacher || ''); } catch (e) { story = ''; }
    res && (res.adapt = (res.adapt || []).concat({ id, n: A.n, kind: A.kind, story: G.fmt(s, story), fx: G.afx(s, id) }));
    if (teacher) s.mem.push({ t: s.t, x: 'เรียนวิธี' + A.n + 'จาก' + teacher });
  }
  G.giveAdapt = giveAdapt;
  function learnAdapt(s, res) {
    if (s.place === undefined) return;
    const yh = s.yh || {}, hard = !!(yh.starve || yh.cold || yh.dark);
    const n = (s.pc.ad || []).length;
    const elders = G.compsAlive(s).filter(c => c.age >= Math.max(16, s.pc.age + 8));
    const p = (.25 + (hard ? .15 : 0) + (elders.length ? .08 : 0)) * Math.max(.25, 1 - n / 24);
    if (R(s) >= p) return;
    const cand = Object.keys(G.ADAPT).filter(id => { if (ad(s, id)) return false; try { return G.ADAPT[id].c(s); } catch (e) { return false; } });
    if (!cand.length) return;
    // ไพ่ทาโรต์ (28 ธ.ค. ข้อ 7): เปิดสามใบจากกองให้ผู้เล่นเลือกหนึ่ง น้ำหนักของแต่ละใบมาจากชุดไพ่ที่ชีวิตที่ผ่านมาเอนไปหา (js/tarot.js)
    if (G.tarot) { G.tarot.deal(s, cand, yh, elders, res); return; }
    const id = wpick(s, cand, id => (G.ADAPT[id].hard && yh[G.ADAPT[id].hard] ? 4 : 1));
    const A = G.ADAPT[id];
    // วิธีจากธรรมชาติเรียนจากคนโตกว่าได้ครึ่งหนึ่งของครั้ง วิถีที่ยึดไว้ส่วนใหญ่เกิดจากตัวเอง
    const teacher = elders.length && ri(s, A.kind === 'nature' ? 2 : 4) === 0 ? G.callName(pick(s, elders)) : '';
    giveAdapt(s, id, res, teacher);
  }

  /* ชราภาพ: เริ่มเสี่ยงเมื่ออายุเหลือ 15 ปีก่อนอายุขัยของเผ่า โอกาสโตตามกำลังสอง และไม่เกินอายุขัย + 10
     ร่างกายเริ่มช้าลงเมื่อเหลือ 10 ปี · หมอหรือเรือนหมอลดความเสี่ยงหนึ่งในสี่ */
  function oldRisk(s, kin, age, mod) {
    const sp = G.lifeSpan(kin, mod); if (!sp) return 0;
    if (age < sp.from) return 0; if (age >= sp.to) return 1;
    const x = (age - sp.from) / (sp.to - sp.from); return Math.min(.9, .5 * x * x) * (has(s, 'medic') || bld(s, 'healer') ? .75 : 1);
  }
  function aging(s, res) {
    const sp = G.lifeSpan(s.pc.kin, s.pc.lifeMod), L = sp ? sp.from + 5 : Infinity;
    if (s.pc.age >= L && !s.flags.oldbody) { s.flags.oldbody = 1; s.pc.st.STR -= 1; s.pc.st.AGI -= 1; res.notes.push('สังขารของคุณเริ่มร่วงโรยและเชื่องช้าลงตามวัย กำลังกับความคล่องแคล่วถดถอยลงอย่างละ 1'); }
    for (const c of G.compsAlive(s)) {
      if (ri(s, 1000) < oldRisk(s, c.kin || s.pc.kin, c.age, c.lifeMod) * 1000) { c.alive = false; c.how = 'old'; res.notes.push(G.tagName(c.rel, c.name) + ' จากไปอย่างสงบในวัย ' + c.age + ' ปี'); s.mem.push({ t: s.t, x: 'อยู่ข้าง' + G.callName(c) + 'จนวันสุดท้าย', person: c.name }); onDeath(s, res); onDeath(s, res); } // ธรรมเนียมเมื่อมีคนตายใช้กับคนที่แก่ตายด้วย (24 ธ.ค.)
    }
    if (ri(s, 1000) < oldRisk(s, s.pc.kin, s.pc.age, s.pc.lifeMod) * 1000) endWith(s, { cause: 'oldage' });
  }

  /* ---------------------------------------------------------------- จุดจบ */
  function endWith(s, o) {
    // ความตายที่มาจากผลของทางเลือก กลายเป็นบาดเจ็บหนักจนเหลือเลือดหนึ่ง จุดจบที่ไม่ใช่ความตาย (fate) ยังจบเรื่องได้ตามเดิม
    if (s._ev && o.cause) { nearly(s, o.cause, s._evRes); return; }
    if (!o.fate && G.sys && G.sys.intercept && G.sys.intercept(s, o)) return; s.pendingEnd = o;
  }
  function floorNote(s, res) {
    if (s._evFloor) return; s._evFloor = 1;
    res && res.notes.push('บาดแผลครั้งนี้สาหัสจนลมหายใจของคุณแขวนอยู่บนเส้นด้ายด้วยเลือดเพียงหน่วยเดียว คุณยังรอดอยู่ แต่หากต้องเผชิญความหิวหรือความหนาวในสภาพนี้ ร่างกายของคุณจะพังทลายลงทันที');
  }
  // บาดเจ็บหนักจนเหลือเลือดหนึ่ง: คำสั่ง nearly:สาเหตุ และสิ่งที่เคยทำให้ตายทันทีในผลของทางเลือก
  function nearly(s, cause, res) {
    if (cause === 'lostself') { s.breaks = Math.min(s.breaks || 0, 3); s.pc.san = Math.max(1, s.pc.san); res && res.notes.push('สติสัมปชัญญะของคุณเกือบจะหลุดลอยแตกดับไปทั้งหมด เหลือเพียงเส้นใยบาง ๆ ที่ยังเหนี่ยวรั้งตัวตนของคุณไว้กับคนรอบข้าง'); return; }
    if (cause === 'overarc' && s.mag) s.mag.mut = Math.min(s.mag.mut || 0, 2);
    const b = s.pc.hp; s.pc.hp = 1; s.lastCause = cause; if (b !== 1) chip(res, 'hp', 1 - b);
    G.shortenLife(s, 1, cause);
    freshWound(s, 4, res); floorNote(s, res);
  }

  function memPick(s) {
    const m = s.mem.filter(x => !x.person);
    return m.length ? m[m.length - 1 - ri(s, Math.min(3, m.length))].x : null;
  }

  /* อายุที่คนในโลกรู้ (24 ธ.ค. Non สั่ง): หลังวันฟ้าดับไม่มีใครนับปีได้แม่น ฟ้ามืดถึงเดือน 408 และปฏิทินกลับมาตอนจันทรศักราช (เดือน 744)
     ปีที่นับไม่ได้ = ปีที่มีชีวิตก่อนเดือน 408 บวกครึ่งหนึ่งของปีระหว่างเดือน 408 ถึง 744 (นับจากปีเกิดถ้าเกิดหลังวันฟ้าดับ)
     k = ปีที่นับไม่ได้หาร 4 หรืออายุจริงหาร 8 ค่าที่น้อยกว่า ปัดลง · ผู้จดบันทึกหรือนิคมที่มีหอบันทึกรู้อายุตรง · พ่อแม่หรือปู่ย่าตายายที่ฝังลด k ครึ่ง
     คลาด = ทอย k+1 หน้าสองลูกลบกัน · ผู้เฒ่าอายุ 60 ขึ้นไปที่ k ถึง 4 ถูกเล่าเกินจริง ทอยหกหน้า 4 5 6 บวกหนึ่ง สอง สามในสิบของอายุ
     k ตั้งแต่ 3 ปัดเป็นเลขลงท้าย 0 หรือ 5 · ไม่เกิน 100 · สุ่มครั้งเดียวตอนจบ ทุกหน้าจอใช้เลขเดียวกัน (s.end.ageN) */
  G.AGE_SAID = { dark: 408, cal: 744, perU: 4, perA: 8, round: 3, elder: 60, cap: 100 };
  function ageSaid(s, witness) {
    const A = s.pc.age, K = G.AGE_SAID, b = Math.max(0, (s.pc.born || 0) * 12), t = s.t;
    const U = Math.max(0, Math.min(t, K.dark) - b) / 12 + Math.max(0, Math.min(t, K.cal) - Math.max(b, K.dark)) / 24;
    let k = Math.min(Math.floor(U / K.perU), Math.floor(A / K.perA));
    if (has(s, 'learned') || (s.flags && s.flags.chronicle) || bld(s, 'archive')) k = 0;
    else if (witness && ['mother', 'father', 'grand'].includes(witness.kind)) k = Math.floor(k / 2);
    if (k <= 0) return { n: A, approx: false };
    const d = m => 1 + ri(s, m);
    let n = A + d(k + 1) - d(k + 1);
    if (A >= K.elder && k >= 4) n += Math.max(0, d(6) - 3) * Math.round(A / 10);
    if (k >= K.round) n = Math.round(n / 5) * 5;
    return { n: Math.max(1, Math.min(K.cap, n)), approx: true };
  }
  // อายุตอนจบแบบที่คนในโลกเล่า: "อายุราว 70 ปี" เมื่อไม่มีใครรู้แน่ "อายุ 21 ปี" เมื่อรู้ · ชีวิตที่จบก่อนมีกติกานี้ใช้อายุจริง
  G.ageWords = (n, approx) => 'อายุ' + (approx ? 'ราว ' : ' ') + n + ' ปี';
  G.endAge = e => e ? (e.ageN != null ? G.ageWords(e.ageN, e.ageApprox) : G.ageWords(e.age, false)) : '';

  function buildEnd(s) {
    const o = s.pendingEnd;
    const isFate = !!o.fate;
    const D = isFate ? G.FATES[o.fate] : G.CAUSES[o.cause] || G.CAUSES.wound;
    const alive = G.compsAlive(s);
    const witness = !isFate && alive.length ? alive[0] : null;
    const frame = isFate ? 'fate' : witness ? 'buried' : s.noto >= 3 ? 'legend' : 'none';
    const y = Math.floor(s.t / 12), mem = o.fate === 'eraend' && s.mem.length ? s.mem[s.mem.length - 1].x : memPick(s);
    const said = ageSaid(s, witness);
    const lines = [];
    lines.push(s.pc.name + ' เผ่า' + G.KINS[s.pc.kin].n + (s.pc.sub ? ' สาย' + s.pc.sub : '') + (isFate ? ' ' : ' จากไปเมื่อ') + G.ageWords(said.n, said.approx));
    lines.push(D.t + ' · ปีที่ ' + y + ' หลังวันฟ้าดับ' + (isFate ? '' : ' · ' + G.placeName(s)));
    if (frame === 'buried') {
      lines.push(G.callName(witness) + 'เป็นคนฝังคุณ' + (mem ? ' และเล่าให้ทุกคนที่ถามฟังว่าคุณคือคนที่' + mem : ' และไม่เคยเล่าให้ใครฟังว่าคืนนั้นเกิดอะไรขึ้น'));
    } else if (frame === 'legend') {
      const wrong = Math.max(said.n, s.pc.age) + 7 + ri(s, 15); // ตำนานเล่าเกินกว่าอายุที่คนทั่วไปเชื่ออีกขั้น
      lines.push('ร่างของคุณไม่มีหลุมฝัง ส่วนเรื่องของคุณถูกเล่ารอบกองไฟ คนเล่าบอกว่าคุณ' + (mem || 'รอดมาได้นานกว่าใคร') + ' และบอกว่าตอนนั้นคุณอายุ ' + wrong + ' ปี ซึ่งไม่จริง');
    } else if (frame === 'none') {
      lines.push(D.w + (mem ? ' ไม่มีใครรู้ว่าคุณเคย' + mem : ''));
    } else {
      lines.push(D.w + (mem ? (o.fate === 'eraend' ? ' ในปีสุดท้าย คุณ' : ' ก่อนหน้านั้น คุณเคย') + mem : ''));
    }
    const lostPeople = s.comps.filter(c => !c.alive).map(c => G.tagName(c.rel, c.name));
    if (lostPeople.length) lines.push('คนที่คุณเสียไประหว่างทาง: ' + lostPeople.join(' · '));
    // คำบรรยายฉากจบ (22 ธ.ค. ตามที่ Non จะเขียนเองในแท็บ "เขียนฉากจบ") แสดงในหน้าจบและเปิดบทส่งท้าย
    let story = isFate && D.story ? G.fmt(s, typeof D.story === 'function' ? D.story(s) : D.story) : '';
    // คำบรรยายเขียนจากชีวิตที่ตั้งธรรมเนียมไว้ ชีวิตที่ไม่เคยตั้งธรรมเนียมเลยจึงข้ามย่อหน้าที่พูดถึงธรรมเนียม
    if (story && !Object.keys(s.cult || {}).length) story = story.split(/\n\n+/).filter(x => !/^ธรรมเนียม/.test(x.trim())).join('\n\n');
    // คำบรรยายของ Non เขียนบรรทัดปิดใหม่แล้ว จึงตัดบรรทัดปิดเดิมออก เหลือแค่ท่อนที่เล่าเรื่องเฉพาะตัวของชีวิตนั้น (ก่อนหน้านั้น คุณเคย...)
    if (story && lines[2] && D.w && lines[2].startsWith(D.w)) { const rest = lines[2].slice(D.w.length).trim(); if (rest) lines[2] = rest; else lines.splice(2, 1); }
    s.end = { kind: isFate ? 'fate' : 'death', id: isFate ? o.fate : o.cause, t: D.t, art: G.artFor(s, (G.ART_END && G.ART_END[isFate ? o.fate : o.cause]) || D.art), frame, lines, y, age: s.pc.age, ageN: said.n, ageApprox: said.approx, story };
 const qh = (s.qh || []).map(x => x.v); s.end.qavg = qh.length ? Math.round(qh.reduce((a, b) => a + b, 0) / qh.length) : 0; s.end.qpeak = qh.length ? Math.max(...qh) : 0; s.end.qh = qh.slice(-40);
    if (s.home) s.end.lines.push((s.leader ? 'คุณเป็นหัวหน้าของ' : 'คุณอยู่ที่') + s.home.name + (Object.keys(s.cult || {}).length ? ' · ธรรมเนียมที่คุณทิ้งไว้: ' + Object.keys(s.cult).map(a => G.CULTURE[a].o[s.cult[a]].n).join(' · ') : ''));
    // คำสัญญาที่รักษาไว้และที่ผิดไป (สมุดบัญชีชีวิต §4.7 ของร่างเตรียมงาน)
    if (s.flags.oathkept && s.flags.oathbroken) s.end.lines.push('คุณรักษาคำสัตย์ไว้ได้หนึ่งข้อ แต่กลับตระบัดสัตย์ไปอีกหนึ่งข้อ ทั้งสองเรื่องต่างสลักติดวิญญาณคุณไปจนลมหายใจสุดท้าย');
    else if (s.flags.oathkept) s.end.lines.push('คำสัตย์สาบานที่คุณเคยลั่นวาจาไว้ คุณกัดฟันยึดมั่นรักษาเอาไว้ได้จวบจนวาระสุดท้าย');
    else if (s.flags.oathbroken) s.end.lines.push('มีคำสัญญาหนึ่งข้อที่คุณทำลายทิ้งไป และตราบาปนั้นยังคงติดตัวคุณไปจนวันตาย');
    const L = s.led;
    s.end.score = s.end.qavg * 2 + s.t * 2 + L.fed * 3 + L.saved * 6 + L.killed * 3 + L.led * 5 + s.noto * 5 + L.unasked * 2;
    s.end.title = G.TITLES.find(x => { try { return x.f(s); } catch (e) { return false; } }).n;
    if (G.deeds) G.deeds.finish(s); // ภาพจำตามบัญชีความดีความชั่วทั้งชีวิต (23 ธ.ค.)
    // ทายาท (ไม่มีในจุดจบที่ออกจากเกรสแลนด์หรือเมื่อรุ่นทดลองจบ)
    s.end.heirs = (o.fate === 'ship' || o.fate === 'floating' || o.fate === 'north' || o.fate === 'alive' || o.fate === 'eraend' || o.fate === 'unity') ? [] :
      s.comps.map((c, i) => ({ c, i })).filter(x => x.c.alive && !x.c.locked && ((['sibling', 'kid'].includes(x.c.kind) && x.c.age >= 5) || (x.c.age >= 14 && (x.c.bd || 0) >= 1 && (x.c.inf || 0) < 3)))
        .map(x => ({ i: x.i, name: x.c.name, rel: x.c.rel, age: x.c.age, will: !['sibling', 'kid'].includes(x.c.kind) })).sort((a, b) => (a.will ? 1 : 0) - (b.will ? 1 : 0)); // ผู้สืบเจตนา (24 ธ.ค. Non สั่ง): ผู้ใหญ่ข้างกายที่ผูกพันเล่นต่อได้ด้วย
    s.lineage.push({ name: s.pc.name, kin: G.KINS[s.pc.kin].n, age: s.pc.age, end: D.t, title: s.end.title, y, will: !!s.pc.will });
    if (G.sys && G.sys.end) G.sys.end(s);
  }

  /* ---------------------------------------------------------------- สายตระกูล */
  const KEEP = ['stonetest', 'threenights', 'candleclock', 'knowssmile', 'books', 'knowsway', 'jarlfriend', 'orcfriend', 'nightelffriend',
    'alliedhumans', 'huntedbykin', 'lockedsmiler', 'knowsfortress', 'informed', 'atebread'];
  /* ปุ่มสุ่มชื่อใหม่ที่หน้าเกิด (24 ธ.ค. Non สั่ง): สุ่มจากคลังชื่อของเผ่าและเพศเดียวกัน ไม่ซ้ำชื่อเดิมและคนข้างกาย */
  G.rerollName = function (s) {
    if (!s || s.phase !== 'birth') return false;
    const pool = (G.NAMES[s.pc.kin] || G.NAMES.rimmen)[s.pc.sex] || [];
    const taken = new Set([s.pc.name].concat(s.comps.map(c => c.name)).concat(Object.values(s.npc || {}).map(n => n.name)));
    const L = pool.filter(n => !taken.has(n)); if (!L.length) return false;
    const was = s.pc.name, to = L[Math.floor(Math.random() * L.length)];
    s.pc.name = to;
    for (const m of s.mem || []) if (m && typeof m.x === 'string') m.x = m.x.split(was).join(to);
    return true;
  };
  G.continueAs = function (s, compIdx) {
    const inhInfo = G.inherit ? G.inherit.capture(s, compIdx) : null; // สิ่งที่ค้างไว้ (js/inherit.js)
    const c = s.comps[compIdx], prev = s.pc, smiled = s.end && s.end.id === 'smile';
    const heirC = Object.assign({}, c), prevEnd = s.end;
    const flags = {}; for (const k of KEEP) if (s.flags[k]) flags[k] = 1;
    if (smiled) { flags.huntedbykin = 1; flags.lockedsmiler = 1; s.lockedName = prev.name; }
    s.flags = flags;
    if (inhInfo) for (const f of inhInfo.keepFlags) flags[f] = 1; // เรื่องต่อเนื่องที่คนก่อนเริ่มไว้ ทายาทรับช่วงต่อ (24 ธ.ค.)
    // ปมลับเป็นของคนก่อน ทายาทไม่รับช่วงปมและเหตุการณ์ที่นัดไว้ของปมนั้น
    // 24 ธ.ค. Non สั่งให้ส่งต่อเรื่องค้าง: ปมแบบงานให้ทายาทเลือกรับ ปมแบบภัยตามมาเอง ปมเฉพาะตัวกลับมาเป็นเรื่องที่ทายาทได้รู้ทีหลัง
    if (G.inherit && inhInfo) G.inherit.secrets(s, inhInfo); else { s.secret = 0; s.sched = s.sched.filter(x => !x.sp); }
    if (s.col) { s.col.role = 'folk'; s.leader = false; } // ทายาทเป็นชาวบ้านคนหนึ่งในนิคม
    s.ledBase = Object.assign({}, s.led); // หน้าจบของทายาทนับเฉพาะของทายาท ฉากปิดสายเลือดนับรวม
    const K = G.KINS[c.kin] || G.KINS.rimmen;
    const st = {}; for (const k of ['STR', 'AGI', 'VIT', 'PER', 'INF', 'INT']) st[k] = K.st[k] || 0;
    st[pick(s, ['STR', 'AGI', 'VIT', 'PER', 'INF', 'INT'])] += 1;
    if (c.age <= 10 && c.kin !== 'beast') st.STR -= 1;
    s.pc = { kin: G.KINS[c.kin] ? c.kin : 'rimmen', blood: c.blood || null, card: 'heir', sex: c.sex, name: c.name, born: Math.max(0, -Math.floor((c.age - s.t / 12))), age: c.age, st, adv: c.blood && G.BLOOD[c.blood] && G.BLOOD[c.blood].adv ? [G.BLOOD[c.blood].adv] : [],
      fever: 0, arc: wpick(s, [0, 1, 2, 3], i => [1, 7, 2, 0][i]), sub: prev.sub };
    s.pc.born = Math.round(s.t / 12) - c.age;
    s.pc.hpMax = Math.max(4, 8 + st.VIT + (st.STR > 0 ? 1 : 0) + (c.age <= 10 ? -2 : 0)); s.pc.hp = s.pc.hpMax;
    s.pc.sanMax = Math.max(3, 5 + st.INF); s.pc.san = Math.max(2, s.pc.sanMax - 1);
    s.comps.splice(compIdx, 1);
    for (const x of s.comps) if (x.alive && x.kind === 'kid' && x.rel === 'เด็กที่คุณรับไว้') x.rel = 'เด็กในกลุ่ม';
    // ครอบครัวของคนก่อน (22 ธ.ค.): คู่ครองของคนก่อนกลายเป็นพ่อหรือแม่ของทายาท ลูกคนอื่นเป็นพี่น้องหรือหลาน เรื่องหัวใจของทายาทเริ่มใหม่ทั้งหมด
    if (G.inherit && !['kid', 'sibling'].includes(c.kind)) G.inherit.remap(s, prev, c);
    else for (const x of s.comps) {
      if ((x.kind === 'father' || x.kind === 'mother') && c.kind === 'kid' && c.mine) { x.kind = 'grand'; x.rel = prev.sex === 'm' ? (x.sex === 'm' ? 'ปู่' : 'ย่า') : (x.sex === 'm' ? 'ตา' : 'ยาย'); continue; }
      if (x.kind === 'partner') {
        if (c.mine) { x.kind = x.sex === 'm' ? 'father' : 'mother'; x.rel = x.sex === 'm' ? 'พ่อ' : 'แม่'; }
        else { x.kind = 'stranger'; x.rel = x.sex === 'm' ? 'พี่เขย' : 'พี่สะใภ้'; }
      } else if (x.mine) {
        x.mine = false;
        if (c.mine) { x.kind = 'sibling'; x.rel = x.age > c.age ? (x.sex === 'm' ? 'พี่ชาย' : 'พี่สาว') : (x.sex === 'm' ? 'น้องชาย' : 'น้องสาว'); }
        else x.rel = x.sex === 'm' ? 'หลานชาย' : 'หลานสาว';
      }
    }
    s.court = null; s.courtN = 0; s.preg = null; s.partnerKey = null; s.fam = 'none';
    for (const id of Object.keys(s.used || {})) if (/^L[HNOB][mf]_/.test(id)) delete s.used[id];
    for (const id of Object.keys(s.usedAt || {})) if (/^L[HNOB][mf]_/.test(id)) delete s.usedAt[id];
    s.group.trust = Math.floor(s.group.trust / 2);
    s.noto = Math.floor(s.noto / 2);
    s.mem = [{ t: s.t, x: smiled ? 'ต้องทิ้งความทรงจำของ' + prev.name + 'ไว้ข้างหลัง' : 'ฝัง' + prev.name + 'ด้วยมือของตัวเอง' }];
    s.breaks = 0; s.der = []; s.scars = 0; s.deeds = []; // บัญชีความดีความชั่วเป็นของแต่ละคน ทายาทเริ่มบัญชีใหม่
    if (G.magic) G.magic.init(s, true, prev);
    if (G.psi) G.psi.init(s); if (G.swalan) G.swalan.init(s); // ทายาทมีอาคานาของตัวเอง เผ่ามนุษย์รู้เวทเท่าที่คนก่อนหรือพ่อแม่สอนไว้ (23 ธ.ค.) เผ่าอื่นสุ่มตามรหัสใหม่
    // ทายาทโตมากับยุคล่มสลาย ทักษะที่ผู้ปกครองสอนไว้ติดตัวมาทั้งหมด ถ้ายังไม่เคยเรียนอะไร อย่างน้อยได้ทักษะแรกของคนก่อน
    const inh = (c.sk || []).slice();
    s.pc.sk = [...new Set(inh)];
    // วิถีกับวิธีปรับตัวที่อยู่ด้วยกันมา ทายาทติดมาเองบ้าง และที่เคยเรียนจากคนก่อนติดมาทั้งหมด
    s.pc.ad = [...new Set((c.ad || []).concat((prev.ad || []).filter(x => ri(s, 10) < (G.ADAPT[x] && G.ADAPT[x].kind === 'way' ? 6 : 4))))];
    s.lessons = 0; s.use = {}; s.grown = []; s.downs = G.DOWNTIMES.filter(x => x > s.t); s.ynext = false;
    s.gen += 1; s.pendingEnd = null; s.end = null; s.phase = 'event';
    const taughtL = s.pc.sk.map(x => G.SKILLS[x].n).concat(s.pc.ad.map(x => G.ADAPT[x].n)).concat(s.mag && s.mag.fromKind === 'heir' ? s.mag.sp.map(id => 'เวท' + G.magic.SPELLS[id].n) : []);
    const taught = taughtL.length ? '\n\nสิ่งที่' + prev.name + 'สอนไว้ติดตัวคุณมา: ' + taughtL.join(' · ') : '';
    s.heirIntro = (smiled ? prev.name + 'ถูกไข้มานากลืนกินจนไม่หลงเหลือความเป็นมนุษย์แล้ว ร่างวิปริตนั้นยังคงเดินเพ่นพ่านอยู่ในความมืดและยังจดจำชื่อของคุณได้แม่นยำ' : 'คุณคือคนที่ต้องเดินต่อหลังจาก' + prev.name + 'จากไป') + taught;
    if (G.inherit) G.inherit.apply(s, inhInfo);
    if (G.sys && G.sys.heir) G.sys.heir(s, prev, heirC, prevEnd);
    G.next(s);
  };
  // ตัวช่วยให้ระบบที่อยู่นอกไฟล์นี้ (systems.js) ใช้สุ่มและเงื่อนไขชุดเดียวกับเครื่องเกม
  G._h = { R, ri, pick, d6, wpick, pickN, clamp, has, ad, cu, bld, val, eligible, applyFx: (s, fx, res) => applyFx(s, fx, res), endWith: (s, o) => endWith(s, o), killComp: (s, w, how, res) => killComp(s, w, how, res) };
  G._eng = { d6, has, chip, mind: (s, n, res) => mind(s, n, res), feverUp: (s, res) => feverUp(s, res), endWith: (s, o) => endWith(s, o) };
})(typeof window !== 'undefined' ? (window.G = window.G || {}) : (globalThis.G = globalThis.G || {}));
