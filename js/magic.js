/* วันมหาวิปโยค : อาคานาและเวท (22 ธ.ค. 2026 ตามที่ Non สั่ง)
   แคนอนที่ใช้ (Astral Sea §อาคานา §กระบวนการเคลื่อนผ่านวิถีของอาคานา §ศาสตร์เวท):
   · รหัสขาวกับเขียวต้องวาดวงแหวนเวทและร่ายคาถา รหัสเหลืองขึ้นไปเปลี่ยนธาตุได้โดยไม่ต้องพึ่งวงแหวน
   · ทุกด่านที่ผ่านต้องจ่ายค่าผ่านทาง ผู้ไม่รู้ตัวถูกหักจากวิญญาณ ไข้มานาคือพันธะวิญญาณหลุดจากร่าง
   · การวนหาทางที่วิญญาณจ่ายไหว แยกนักเวทที่ตายด้วยวัยชราออกจากนักเวทที่ตายด้วยไข้มานา
   · ใช้อาคานามากเกินไปทำให้กลายพันธุ์และเสียสติ · เงินเป็นของแสลงของเวท (คำตัดสินแคนอนข้อ 31)
   กติกาในเกม:
   · ร่ายได้ต่อฤดู (สามเดือน) เท่ากับรหัส ขาว 1 เขียว 2 เหลือง 3 ส้ม 4 เกินจากนั้นเสียสติ 1 ต่อครั้ง
   · ทุกครั้งที่ร่าย ทอย 2d6 ถ้าได้ไม่เกิน แรงของเวท + ครั้งที่เกิน + 1 (ยังไม่ชำนาญ) ไข้มานาขึ้นหนึ่งระยะ
   · ชำนาญ = มีทักษะทฤษฎีมานา หรือความรู้ +2 ขึ้นไป หรือเคยฝึกกดอาคานาจนควบคุมได้ (f:controlled)
   · ร่ายเกินและทอยได้หนึ่งคู่ ร่างผิดรูปไปหนึ่งส่วน เลือดสูงสุดลดหนึ่ง ครบสามครั้งคือจุดจบ "ใช้อาคานาเกินกำลัง"
   · ในบ้านที่มีเครื่องรบกวนมานา (f:jammer) เวทใช้ไม่ได้ทั้งของคุณและของคนอื่น */
(function (G) {
  'use strict';
  const M = G.magic = {};

  // arc รหัสต่ำสุด · pw แรงของเวท · tags ป้ายในอีเวนต์ที่ช่วยให้ได้เปรียบ · daily ใช้เป็นเวทประจำฤดูได้
  M.SPELLS = {
    ringfire: { n: 'วงแหวนจุดไฟ', sc: 'เวทพื้นฐานของรหัสขาว', arc: 1, pw: 1, tags: [], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: เชื้อเพลิงที่ต้องใช้ลดลงหนึ่งหน่วย', d: 'ลากเส้นวาดวงแหวนอาคมลงบนพื้นแล้วร่ายคาถาบังคับให้ฟืนเปียกชื้นลุกโชนและเผาไหม้ได้ยาวนานกว่าปกติ' },
    ringlight: { n: 'วงแหวนแสง', sc: 'เวทพื้นฐานของรหัสขาว', arc: 1, pw: 1, tags: ['dark'], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: ไม่ต้องใช้เทียน · ได้เปรียบในที่มืด', d: 'วงแหวนอาคมที่เปล่งแสงเรืองรองสลัว พอให้คุณพอมองเห็นเส้นทางและนับวันคืนท่ามกลางความมืดมิดได้' },
    sense: { n: 'คลื่นตรวจปฐพี', sc: 'ศาสตร์แห่งปฐพีและโลหะ', arc: 2, pw: 1, tags: ['wild', 'hunt'], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: ได้เสบียงเพิ่มหนึ่งหน่วย · ได้เปรียบในป่า ทุ่งหิมะ และตอนล่าสัตว์', d: 'แผ่คลื่นสั่นสะเทือนลงไปใต้ฝ่าเท้าเพื่อจับจังหวะชีพจรและตำแหน่งของทุกสิ่งมีชีวิตที่ซ่อนอยู่บนดินหรือใต้ชั้นหิมะ' },
    shard: { n: 'เศษเสี้ยวโลหิต', sc: 'ศาสตร์แห่งเวทโลหิต', arc: 2, pw: 2, tags: ['medic'],
      fx: 'ได้เปรียบเมื่อรักษาแผล · ปิดแผลตัวเองได้เมื่อคุณล้มลงที่ขอบเหว', d: 'บังคับแปรสภาพหยาดเลือดที่ไหลทะลักให้แข็งตัวกลายเป็นผลึกคมกริบอุดปิดปากแผลฉกรรจ์ได้ในพริบตา' },
    ward: { n: 'พิธีกรรมอาคมปกปักษ์', sc: 'เวทพิธีกรรม', arc: 2, pw: 2, tags: [], daily: true,
      fx: 'เมื่อใช้เป็นเวทประจำฤดู: ความปลอดภัยเพิ่ม 15 · ต้องมีคนร่วมพิธีอย่างน้อยหนึ่งคน', d: 'พิธีกรรมอาคมที่ต้องอาศัยผู้ร่วมร่าย เพื่อกางเขตแดนตรวจจับรอบที่พักและปลุกเตือนทุกคนก่อนความตายจะประชิดตัว' },
    mist: { n: 'สร้างสายหมอก', sc: 'ศาสตร์แห่งของเหลวและการสลาย', arc: 3, pw: 1, tags: ['hide'],
      fx: 'ได้เปรียบเมื่อซ่อนตัวหรือหนี', d: 'กลั่นหมอกสีขาวหนาทึบที่ไร้พิษเข้าปกคลุมพื้นที่ เพื่ออำพรางร่องรอยและหลบหนีเงื้อมมือผู้ไล่ล่า' },
    flash: { n: 'ประกายแสง', sc: 'ศาสตร์แห่งแสง', arc: 3, pw: 1, tags: ['fight'],
      fx: 'ได้เปรียบเมื่อต้องสู้', d: 'ระเบิดลำแสงเจิดจ้าออกจากฝ่ามือในเสี้ยวพริบตา เพื่อแผดเผาสายตาศัตรูให้พร่ามัวก่อนที่คุณจะชิงลงมือปลิดชีพ' },
    ice: { n: 'ปืนพกน้ำแข็ง', sc: 'ศาสตร์แห่งของเหลวและการสลาย', arc: 3, pw: 2, tags: ['hunt', 'fight'],
      fx: 'ได้เปรียบเมื่อล่าสัตว์หรือสู้', d: 'ควบแน่นไอความชื้นเย็นจัดในอากาศให้จับตัวเป็นลิ่มน้ำแข็งแหลมคมแล้วยิงพุ่งทะลวงเป้าหมายออกไป' },
    wall: { n: 'กำแพงปฐพี', sc: 'ศาสตร์แห่งปฐพีและโลหะ', arc: 4, pw: 2, tags: ['hide', 'house'],
      fx: 'ได้เปรียบเมื่อซ่อนตัว หนี หรือป้องกันที่พัก', d: 'ปลุกผืนดินและแผ่นหินให้ผุดทะยานขึ้นเป็นกำแพงศิลาหนาทึบเพื่อใช้เป็นโล่กำบังภัยตรงหน้า' },
    blaze: { n: 'เพลิงโหม', sc: 'ศาสตร์แห่งไฟและการเผาไหม้', arc: 4, pw: 3, tags: ['fight'],
      fx: 'ได้เปรียบเมื่อต้องสู้ แต่เป็นเวทที่หนักที่สุดที่คุณรู้', d: 'รีดเค้นเปลวความร้อนมหาศาลมาอัดแน่นไว้ในฝ่ามือ ก่อนปลดปล่อยพุ่งออกไปเป็นคลื่นเพลิงผลาญทุกสิ่งที่ขวางหน้า' },
    // เพิ่ม 28 ธ.ค. (ข้อ 11): เวทจาก Skill & Sorceries ที่ช่วยเรื่องเอาชีวิตรอดในยุคล่มสลาย
    featherfall: { n: 'ขนนกวิหคร่วงหล่น', sc: 'ศาสตร์แห่งวายุ', arc: 1, pw: 1, tags: ['tunnel'],
      fx: 'ได้เปรียบเมื่อปีนป่ายในซากตึกหรือในอุโมงค์ เพราะตกจากที่สูงแล้วร่างจะลอยลงช้า ๆ', d: 'ห่อหุ้มร่างด้วยกระแสลมบางเบารองรับน้ำหนัก ไม่ว่าตกลงมาจากที่สูงเพียงใดก็ร่อนลงแตะพื้นได้โดยไม่กระดูกหัก' },
    bubble: { n: 'ฟองน้ำ', sc: 'ศาสตร์แห่งของเหลวชีวะ', arc: 2, pw: 1, tags: ['sea'],
      fx: 'ได้เปรียบเมื่อต้องลงน้ำ ดำน้ำ หรือข้ามแม่น้ำ เพราะหายใจในฟองอากาศได้', d: 'กักมวลอากาศไว้ในฟองน้ำใสครอบศีรษะ ช่วยให้หายใจใต้น้ำได้นานพอจะเดินข้ามแม่น้ำหรือดำลงไปงมหาของ' },
    roots: { n: 'พันธนาการรากไม้', sc: 'ศาสตร์แห่งพงไพร', arc: 2, pw: 1, tags: ['hunt', 'wild'],
      fx: 'ได้เปรียบเมื่อล่าสัตว์หรือเดินป่า เพราะรากไม้รั้งขาเหยื่อไว้ให้', d: 'ปลุกรากไม้ใต้ชั้นหิมะให้พุ่งขึ้นตวัดรัดข้อเท้าของเป้าหมาย สัตว์หรือศัตรูที่ถูกตรึงจะหนีไปไหนไม่ได้จนกว่าอาคมจะคลาย' },
    zephyr: { n: 'ประกายแห่งสายลม', sc: 'ศาสตร์แห่งวายุ', arc: 2, pw: 1, tags: ['hide', 'street'],
      fx: 'ได้เปรียบเมื่อซ่อนตัว หนี หรือลัดเลาะในซากเมือง เพราะฝีเท้าเบาและเร็วขึ้น', d: 'อาศัยกระแสลมพยุงฝ่าเท้าทุกก้าว ฝีเท้าเบาหวิวจนไม่ทิ้งรอยบนหิมะ และพุ่งวิ่งได้เร็วเกินขีดจำกัดของร่างกาย' },
    barrier: { n: 'ม่านแสงป้องกัน', sc: 'ศาสตร์แห่งแสง', arc: 3, pw: 2, tags: ['house'], daily: true,
      fx: 'ได้เปรียบเมื่อป้องกันที่พัก · เมื่อใช้เป็นเวทประจำฤดู: ความปลอดภัยเพิ่ม 10', d: 'กางม่านแสงบางเฉียบล้อมรอบที่พัก หากมีสิ่งใดก้าวล้ำข้ามเข้ามา ม่านจะสั่นเตือนให้ทุกคนข้างในรู้ตัวก่อนถึงตัว' },
    frostshroud: { n: 'เกราะเยือกแข็ง', sc: 'ศาสตร์แห่งน้ำแข็ง', arc: 3, pw: 2, tags: ['fight', 'cold'],
      fx: 'ได้เปรียบเมื่อต้องสู้หรือฝ่าความหนาว เพราะน้ำแข็งหุ้มร่างไว้เป็นเกราะ', d: 'ควบแน่นไอเย็นรอบกายให้จับตัวเป็นเกราะน้ำแข็งบางเคลือบผิว ช่วยรับคมอาวุธและกันลมหนาวไม่ให้กัดถึงเนื้อ' },
    bolt: { n: 'ศรสายฟ้า', sc: 'ศาสตร์แห่งพลังงาน', arc: 3, pw: 2, tags: ['fight', 'hunt'],
      fx: 'ได้เปรียบเมื่อต้องสู้หรือล่าสัตว์ใหญ่', d: 'อัดประจุพลังงานไว้ตรงปลายนิ้วแล้วยิงพุ่งออกไปเป็นศรสายฟ้าเส้นเดียว เสียงเปรี้ยงดังสนั่นยิ่งกว่าแสงที่วาบผ่าน' },
    quicksand: { n: 'หล่มทรายดูด', sc: 'ศาสตร์แห่งปฐพี', arc: 3, pw: 2, tags: ['hide', 'fight'],
      fx: 'ได้เปรียบเมื่อหนีหรือต้องสู้กับคนที่ไล่ตามมา', d: 'แปรพื้นดินใต้เท้าศัตรูให้ยุบเหลวกลายเป็นหล่มดูด ยิ่งดิ้นรนยิ่งจมดิ่งลงไปจนกว่าผู้ร่ายจะคลายอาคม' }
  };
  M.DAILY = { barrier: 'ขึงม่านแสงรอบที่พักทุกคืน', ringfire: 'ใช้วงแหวนจุดไฟทุกคืน', ringlight: 'ใช้วงแหวนแสงนับวัน', sense: 'ใช้คลื่นตรวจปฐพีหาของ', ward: 'ทำพิธีอาคมปกปักษ์รอบที่พัก' };
  M.CAP = [0, 1, 2, 3, 4];

  // สุ่มแยกจากลำดับสุ่มของเกม เพื่อให้เวทที่รู้ตอนเกิดไม่ไปเลื่อนเหตุการณ์อื่น
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const E = () => G._eng;
  const arc = s => (s.pc && s.pc.arc) || 0;
  M.cap = s => M.CAP[Math.min(4, arc(s))] || 0;
  M.knows = (s, id) => !!(s.mag && s.mag.sp.includes(id));
  M.list = s => (s.mag ? s.mag.sp : []).filter(id => M.SPELLS[id]);
  M.mastery = s => !!(E().has(s, 'mana') || s.flags.focusstone || s.flags.controlled || (s.pc.st.INT || 0) >= 2);
  M.jammed = s => !!(s.flags.jammer && s.home && s.place === s.home.place);
  M.banned = s => !!(s.mag && s.mag.ban && s.t < s.mag.ban);
  M.can = s => arc(s) >= 1 && !M.jammed(s) && !M.banned(s);
  const season = s => Math.floor(s.t / 3);
  M.used = s => (s.mag && s.mag.q === season(s)) ? s.mag.n : 0;

  /* ---------------------------------------------------------------- ที่มาของเวท
     23 ธ.ค. Non สั่งให้ทำตามข้อเสนอ: Astral §อาคานา บอกว่าเวทเป็นงานฝีมือที่ต้องรู้ส่วนประกอบของธาตุและวิธีผสาน รหัสขาวยังต้องวาดวงแหวนและร่ายคาถา
     ทุกคนจึงต้องมีคนสอน · เผ่ามนุษย์รู้เวทตอนเกิดเฉพาะบ้านที่สอนเวท หรือมีพ่อ แม่ ปู่ย่าตายายร่วมทางที่วาดวงแหวนเป็น
     พักทบทวนเรียนเวทพื้นฐานได้เมื่อมีคนสอน · เผ่าอื่นใช้กติกาเดิมจนกว่า Non จะเคาะวิธีใช้เวทของแต่ละเผ่า (ข้อเสนอข้อ 3) */
  const lst = a => G.andList(a.map(id => M.SPELLS[id].n));
  // ข้อความอยู่ใน js/data_magic_text.js (แท็บ "ครูสอนเวท" ใน Google Sheet)
  const T = (k, v) => String((G.MAGIC_TXT || {})[k] || '').replace(/\{(spell|more|who|age|also)\}/g, (m, x) => v && v[x] !== undefined ? v[x] : '');
  M.T = T;
  M.TEACH_HOME = {};
  for (const id of ['noble', 'scholar', 'separatist', 'sagesfleet', 'healer']) M.TEACH_HOME[id] = (b, hi) => T('home_' + id, { spell: b }) + (hi.length ? T('home_' + id + '_more', { more: lst(hi) }) : '');
  M.TEACH_KIND = ['mother', 'father', 'grand', 'clan']; // คนในบ้านหรือในเผ่าที่สอนเด็กตอนเกิดได้
  // โอกาสที่ผู้ใหญ่วาดวงแหวนเป็น ตามเผ่าของคนสอน (23 ธ.ค. Non เคาะข้อเสนอข้อ 3: ทุกเผ่าใช้กติกาครูเดียวกัน)
  // มนุษย์และออร์คราวหนึ่งในสาม (ออร์คเรียนจากผู้อาวุโสพร้อมเสียงสวด Astral §ออร์คาริม) · ไนท์เอลฟ์เรียนด้วยการเลียนแบบ มนุษย์สัตว์เรียนจากชาวนอร์ท จึงน้อยกว่า
  M.RING_P = { rimmen: .3, orc: .3, nightelf: .15, beast: .15, veilborn: .3, feral: .3, stalker: .15 };
  const hs = str => { let x = 2166136261; for (let i = 0; i < str.length; i++) x = Math.imul(x ^ str.charCodeAt(i), 16777619) >>> 0; return x; };
  // คนข้างกายวาดวงแหวนเป็นหรือไม่: รู้ทฤษฎีมานา หรือสุ่มแบบคงที่ต่อคน (ไม่ใช้ลำดับสุ่มของเกม) แล้วจำไว้
  M.ring = function (s, c) {
    if (!c || !c.alive || c.age < 12) return false;
    if (c.ring === undefined) c.ring = (c.sk || []).includes('mana') || (hs(s.seed + ':' + c.name + ':' + c.sex) % 1000) < (M.RING_P[c.kin || s.pc.kin] || .3) * 1000 ? 1 : 0;
    return !!c.ring;
  };
  M.newRule = s => !!s.pc; // ทุกเผ่าใช้กติกาครู (23 ธ.ค.)
  // ชื่อคนสอน: ญาติใช้คำเรียกญาติ คนในเผ่าใช้ฐานะในเผ่าเป็นป้ายหน้าชื่อ
  const whoOf = c => G.KINREL.includes(c.rel) ? G.callName(c) : G.tagName(c.rel, c.name);
  // ใครสอนเวทพื้นฐานได้ตอนพักทบทวน: ความรู้ของคุณเอง คนข้างกายที่เป็นผู้ใหญ่และวาดวงแหวนเป็น หรือคนในกลุ่มที่ใหญ่พอ
  M.teacher = function (s) {
    if (M.src(s)) return { kind: 'src' };
    const c = G.compsAlive(s).find(c => c.age >= 16 && M.ring(s, c));
    if (c) return { kind: 'comp', who: c.name };
    if ((s.group && s.group.size >= 4) || s.col) return { kind: 'group' };
    return null;
  };
  M.src = s => !!(E().has(s, 'mana') || s.flags.books || s.flags.k6deal || s.flags.magteach || s.flags.grimoire);

  /* ---------------------------------------------------------------- เกิดและทายาท */
  M.init = function (s, heir, prev) {
    const r = rng((s.seed ^ 0x9E3779B9 ^ ((s.gen || 1) * 7919)) >>> 0);
    const a = arc(s), sp = [], old = s.mag;
    const pk = L => { const c = L.filter(x => !sp.includes(x)); if (c.length) sp.push(c[Math.floor(r() * c.length)]); };
    const card = G.CARDS ? G.CARDS.find(c => c.id === s.pc.card) : null;
    const study = !!(card && (card.teach || []).some(t => t === 'mana' || t === 'learned')) || (s.pc.sk || []).includes('mana');
    const BASIC = ['ringfire', 'ringlight'];
    let from = '', fromKind = '';
    if (!M.newRule(s)) { // เผ่าอื่น: กติกาเดิม
      if (a === 1 && r() < .65) pk(BASIC);
      if (a >= 2) { pk(BASIC); if (study || r() < .5) pk(['sense', 'shard', 'ward']); }
      if (a >= 3) { pk(BASIC); pk(['sense', 'shard', 'ward']); pk(['mist', 'flash', 'ice']); }
      if (a >= 4) { pk(['sense', 'shard', 'ward']); pk(['wall', 'blaze']); }
    } else if (heir) {
      // ทายาทเรียนจากคนก่อน: เวทพื้นฐานที่คนก่อนรู้ และเวทขั้นสูงหนึ่งบทที่อาคานาของทายาทแบกไหว
      const known = old ? old.sp.filter(id => M.SPELLS[id]) : [];
      if (a >= 1 && known.length && prev) {
        const b = known.find(id => BASIC.includes(id)); if (b) sp.push(b); else pk(BASIC);
        const hi = known.filter(id => !BASIC.includes(id) && M.SPELLS[id].arc <= a);
        if (hi.length) sp.push(hi[Math.floor(r() * hi.length)]);
        from = T('heir', { who: prev.name, spell: M.SPELLS[sp[0]].n, also: sp[1] ? T('heir_more', { more: M.SPELLS[sp[1]].n }) : '' }); fromKind = 'heir';
      } else if (a >= 1) {
        const t = s.comps.find(c => M.TEACH_KIND.includes(c.kind) && M.ring(s, c));
        if (t) { pk(BASIC); from = T('heir_parent', { who: whoOf(t), spell: M.SPELLS[sp[0]].n }); fromKind = 'parent'; }
      }
    } else if (a >= 1) {
      const home = card && M.TEACH_HOME[card.id];
      if (home) {
        // บ้านที่สอนเวท: ครูมีจริง เด็กรหัสขาวรู้เวทพื้นฐานแน่นอน รหัสสูงกว่าได้เวทขั้นสูงตามเดิม (บ้านหมอยาสอนเวทโลหิต)
        for (const c of s.comps) if (M.TEACH_KIND.includes(c.kind) && c.age >= 12) c.ring = 1;
        pk(BASIC);
        const sci = card.id === 'healer' ? ['shard'] : ['sense', 'shard', 'ward'];
        if (a >= 2 && (study || card.id === 'healer' || r() < .5)) pk(sci);
        if (a >= 3) { pk(['mist', 'flash', 'ice']); if (card.id !== 'healer') pk(['sense', 'shard', 'ward']); }
        if (a >= 4) pk(['wall', 'blaze']);
        from = home(M.SPELLS[sp[0]].n, sp.slice(1)); fromKind = 'home';
      } else {
        const t = s.comps.find(c => M.TEACH_KIND.includes(c.kind) && M.ring(s, c));
        if (t) { const key = (G.MAGIC_TXT || {})['parent_' + s.pc.kin] ? 'parent_' + s.pc.kin : 'parent'; pk(BASIC); from = T(key, { who: whoOf(t), spell: M.SPELLS[sp[0]].n, age: Math.max(4, Math.min(s.pc.age - 1, 5 + Math.floor(r() * 3))) }); fromKind = 'parent'; }
      }
    }
    s.mag = { sp, daily: null, use: true, q: -1, n: 0, total: 0, over: 0, mut: 0, ban: 0, log: [], from, fromKind };
    if (heir) s.mag.inherited = 1;
    return s.mag;
  };
  // บรรทัดในหน้าเกิดเมื่อยังไม่รู้เวท
  M.noneLine = s => T(arc(s) >= 2 ? 'none_high' : 'none_white');
  M.ensure = s => { if (!s.mag) M.init(s); return s.mag; };

  /* ---------------------------------------------------------------- ค่าผ่านทาง */
  // ความเสี่ยงของการร่ายครั้งถัดไป: th คือเกณฑ์ของ 2d6 · p เป็นเปอร์เซ็นต์
  // เกณฑ์ th แปลงเป็นเปอร์เซ็นต์ · เวทที่ร่ายกลางเหตุการณ์คิดเต็ม · เวทประจำฤดูเตรียมทางไว้ล่วงหน้าจึงเบากว่าหนึ่งขั้น (Astral: ผู้ที่ทำสามขั้นแรกไว้ล่วงหน้า)
  // ร่ายเกินกำลังหนักขึ้นสองขั้นต่อครั้งที่เกิน
  const PCT = [0, 1, 3, 8, 17, 28, 42, 58, 72, 83, 92, 97, 100];
  M.risk = function (s, id, extra, daily) {
    const S = M.SPELLS[id]; if (!S) return { th: 0, p: 0, over: 0 };
    const n = M.used(s) + 1 + (extra || 0), over = Math.max(0, n - M.cap(s));
    const th = Math.max(0, S.pw - 1 + 2 * over + (M.mastery(s) ? 0 : 1) - (daily ? 1 : 0));
    return { th, p: PCT[Math.min(12, th)], over };
  };
  M.cast = function (s, id, res, why) {
    const S = M.SPELLS[id]; if (!S || !res) return;
    M.ensure(s);
    const q = season(s); if (s.mag.q !== q) { s.mag.q = q; s.mag.n = 0; }
    const rk = M.risk(s, id, 0, why === 'daily');
    s.mag.n += 1; s.mag.total += 1;
    s.mag.log.push({ t: s.t, id, why: why || '' }); if (s.mag.log.length > 40) s.mag.log.shift();
    res.notes = res.notes || [];
    const e = E(), r = e.d6(s) + e.d6(s), roll = G._h.R(s) * 100;
    if (rk.over) {
      s.mag.over += 1;
      res.notes.push('คุณใช้เวท' + S.n + 'เกินขีดจำกัดที่สังขารของคุณจะแบกรับไหวในฤดูนี้ ' + (rk.over > 1 ? 'หัวคุณปวดจนตาพร่า' : 'มือทั้งสองข้างของคุณยังคงสั่นระริกหยุดไม่ได้อีกนานหลังจากนั้น'));
      e.mind(s, -1, res); if (s.pendingEnd) return;
      if (r === 2) {
        s.mag.mut += 1; s.pc.hpMax = Math.max(3, s.pc.hpMax - 1); s.pc.hp = Math.min(s.pc.hp, s.pc.hpMax);
        res.notes.push(['ผิวหนังบนฝ่ามือข้างที่ใช้ร่ายเวทแปรเปลี่ยนแข็งกระด้างเป็นเกล็ดสีเทาหม่น และไม่เคยหายกลับเป็นปกติอีกเลย', 'นิ้วมือสองนิ้วของคุณบิดเกร็งงอเข้าหากันเองจนไม่อาจเหยียดตรงออกได้อีกตลอดชีวิต', 'เส้นเลือดใต้ผิวหนังบนท่อนแขนข้างนั้นเปล่งแสงเรืองรองน่าขนลุกขึ้นมาทุกครั้งที่ความโกรธปะทุ'][Math.min(2, s.mag.mut - 1)] + ' (เลือดสูงสุดลดลงหนึ่ง)');
        if (s.mag.mut >= 3) { e.endWith(s, { cause: 'overarc' }); return; }
      }
    }
    if (roll < rk.p) {
      res.notes.push('ค่าผ่านทางของ' + S.n + 'ถูกสูบกลืนไปจากวิญญาณของคุณอย่างเงียบเชียบโดยที่คุณไม่ทันรู้ตัว');
      e.feverUp(s, res);
    }
  };

  /* ---------------------------------------------------------------- เวทในอีเวนต์ */
  // เวทที่ให้ป้ายนั้นได้ เลือกเวทที่เบาที่สุดก่อน
  M.spellFor = function (s, tag) {
    if (!tag || !s.mag || !M.can(s)) return null;
    let best = null;
    for (const id of M.list(s)) { const S = M.SPELLS[id]; if (S.arc <= arc(s) && S.tags.includes(tag) && (!best || S.pw < M.SPELLS[best].pw)) best = id; }
    return best;
  };
  // ทางเลือกที่ต้องร่ายเวทเอง (ch.spell)
  M.lockWhy = function (s, id) {
    const S = M.SPELLS[id];
    if (arc(s) < 1) return 'ต้องมีอาคานาจึงจะใช้เวทได้';
    if (M.jammed(s)) return 'เครื่องรบกวนมานาในบ้านทำให้เวทเงียบ';
    if (M.banned(s)) return 'คุณสาบานว่าจะไม่ร่ายเวทจนกว่าจะครบปี';
    if (!M.knows(s, id)) return 'ต้องรู้เวท' + S.n;
    if (S.arc > arc(s)) return 'อาคานาของคุณต่ำเกินกว่าจะใช้เวท' + S.n;
    return '';
  };
  M.adv = (s, id) => 'ได้เปรียบเพราะคุณใช้เวท' + M.SPELLS[id].n;

  /* ---------------------------------------------------------------- เวทประจำฤดู */
  M.dailyOn = (s, id) => !!(s.mag && s.mag.daily === id && M.knows(s, id) && M.can(s) && M.SPELLS[id].arc <= arc(s) && (id !== 'ward' || G.compsAlive(s).some(c => c.age >= 10) || s.group.size > 0));
  // เรียกจากรอบดูแลกลุ่มหลังคิดของที่ต้องใช้แล้ว
  M.season = function (s, res) {
    const id = s.mag && s.mag.daily;
    if (!id || !M.dailyOn(s, id)) return;
    // ไม่ร่ายในฤดูที่เวทนั้นไม่ได้ช่วยอะไร (ไม่ต้องใช้ฟืนหรือไม่ต้องนับวัน)
    if (id === 'ringfire' || id === 'ringlight') { s.mag.daily = null; const base = G.needs(s); s.mag.daily = id; if ((id === 'ringfire' ? base.fuel : base.candle) <= 0) return; }
    if (id === 'sense') { s.res.food += 1; E().chip(res, 'food', 1); }
    res.notes.push({ ringfire: 'คุณวาดวงแหวนจุดไฟทุกค่ำคืน บังคับให้ท่อนฟืนเปียกชื้นลุกติดไฟง่ายและเผาไหม้ได้ยาวนานขึ้น', ringlight: 'วงแหวนแสงที่คุณวาดไว้เปล่งประกายสลัวพอให้ทุกคนใช้นับวันเวลาได้โดยไม่ต้องเปลืองเทียนไข',
      sense: 'คลื่นตรวจปฐพีเผยตำแหน่งโพรงสัตว์และรากไม้ใต้ชั้นหิมะ ช่วยให้คุณหาเสบียงกลับมาได้มากขึ้น', ward: 'คุณและคนในกลุ่มร่วมกันร่ายพิธีอาคมปกปักษ์กางเขตแดนรอบที่พักทุกค่ำคืน' }[id]);
    M.cast(s, id, res, 'daily');
  };

  /* ---------------------------------------------------------------- ขอบเหว */
  M.brink = function (s, res) {
    if (!M.knows(s, 'shard') || arc(s) < 2 || !M.can(s)) return '';
    M.cast(s, 'shard', res, 'brink');
    return 'คุณกดฝ่ามือแนบลงบนปากแผลเหวอะหวะแล้วร่ายเวทเศษเสี้ยวโลหิต บังคับให้เลือดที่กำลังทะลักแข็งตัวเป็นผลึกสีแดงคล้ำอุดปิดแผลไว้ได้ทันเสี้ยววินาทีก่อนสติจะดับวูบ';
  };

  /* ---------------------------------------------------------------- ป้ายและโทเคน */
  M.tags = function (s, set) { if (s.flags && s.flags.silver) set.add('silver'); };
  M.tagSrc = function (s, tag) { if (tag === 'silver' && s.flags.silver) return 'ได้เปรียบเพราะคุณมีมีดเงิน'; return ''; };
  // spell:id เรียนเวท · spellany:รหัส เรียนเวทที่ยังไม่รู้ตามระดับ · cast:id จ่ายค่าผ่านทาง · magban:+เดือน · magdaily:off
  M.fx = function (s, tok, res) {
    let m;
    if ((m = tok.match(/^spell:(\w+)$/))) { learn(s, m[1], res); return true; }
    if ((m = tok.match(/^spellany:(\d)$/))) {
      if (arc(s) < 1) { if (res) res.notes.push('คุณเพ่งมองจนจบกระบวนท่าแต่ไม่เห็นเส้นอาคมใดเปล่งแสงเลย เพราะคนไร้อาคานาไม่อาจรับรู้กระแสมานาได้'); return true; }
      const a = Math.min(arc(s), +m[1]), cand = Object.keys(M.SPELLS).filter(id => M.SPELLS[id].arc <= a && !M.knows(s, id));
      if (cand.length) learn(s, cand[(s.t + (s.mag ? s.mag.total : 0)) % cand.length], res); else if (res) res.notes.push('ไม่มีเวทอะไรในนั้นที่คุณยังไม่รู้');
      return true;
    }
    // infn:กุญแจ:เปอร์เซ็นต์ คนข้างกายคนนั้นติดไข้มานา (เข้าระบบผู้ติดโรคในกลุ่มของ systems.js)
    if ((m = tok.match(/^infn:(\w+):(\d+)$/))) {
      const c = s.comps.find(c => c.npc === m[1] && c.alive);
      if (c && !c.inf && !(G.compFeverImmune && G.compFeverImmune(s, c)) && G._h.R(s) * 100 < +m[2]) { c.inf = 1; c.infT = s.t; }
      return true;
    }
    if ((m = tok.match(/^cast:(\w+)$/))) { M.cast(s, m[1], res, 'event'); return true; }
    if ((m = tok.match(/^magban:\+(\d+)$/))) { M.ensure(s).ban = s.t + +m[1]; return true; }
    if (tok === 'magdaily:off') { M.ensure(s).daily = null; return true; }
    return false;
  };
  function learn(s, id, res) {
    const S = M.SPELLS[id]; if (!S) return;
    M.ensure(s);
    if (M.knows(s, id)) return;
    if (S.arc > arc(s)) { if (res) res.notes.push('คุณเข้าใจวิธีของ' + S.n + ' ทว่าร่างกายและอาคานาของคุณยังไม่แกร่งพอจะแบกรับมันไหว'); return; }
    s.mag.sp.push(id);
    s.grown = s.grown || []; s.grown.push({ t: s.t, kind: 'spell', id });
    s.mem = s.mem || []; s.mem.push({ t: s.t, x: 'เรียนเวท' + S.n });
    if (res) res.notes.push('คุณรู้เวท' + S.n + 'แล้ว · ' + S.fx);
  }
  M.learn = learn;

  /* ---------------------------------------------------------------- พักทบทวน */
  // ฝึกเวทด้วยบทเรียน: ต้องมีอาคานาถึง และมีทางเรียน (ทักษะทฤษฎีมานา ตำรา ครู หรือเวทพื้นฐานที่ฝึกเองได้)
  // เผ่ามนุษย์ (23 ธ.ค.): เวทพื้นฐานต้องมีคนสอน ไม่มีคนสอนขึ้นเป็นทางเลือกที่ล็อกพร้อมเหตุผล · เผ่าอื่นฝึกเวทพื้นฐานเองได้ตามเดิม
  M.offers = function (s) {
    if (arc(s) < 1 || !s.mag) return [];
    const src = M.src(s), nr = M.newRule(s), tc = nr ? M.teacher(s) : null;
    const out = [];
    const ids = Object.keys(M.SPELLS), st = Math.floor(s.t / 12) % ids.length; // เริ่มจากคนละที่ทุกปี เวทใหม่จึงได้ขึ้นบ้าง
    for (const id of ids.slice(st).concat(ids.slice(0, st))) {
      const S = M.SPELLS[id];
      if (M.knows(s, id) || S.arc > arc(s)) continue;
      if (S.arc >= 2 && !src) continue;
      if (nr && S.arc === 1 && !tc) { if (!out.some(o => o.noteach)) out.push({ kind: 'spell', id, cost: 3, noteach: 1 }); continue; }
      out.push({ kind: 'spell', id, cost: 2 + S.arc + (src || tc ? 0 : 1), tc: tc && S.arc === 1 ? tc.kind : '', who: tc && tc.who || '' });
      if (out.length >= 2) break;
    }
    return out;
  };
  // ป้ายทางเลือกและผลของการเรียนเวทตอนพัก
  M.offerLabel = function (s, o) {
    const S = M.SPELLS[o.id], c = o.who ? G.compsAlive(s).find(x => x.name === o.who) : null;
    if (o.noteach) return T('rest_noteach', { spell: S.n });
    if (o.tc === 'comp' && c) return T('rest_comp', { who: G.callName(c), spell: S.n });
    if (o.tc === 'group') return T('rest_group', { spell: S.n });
    return T('rest_self', { spell: S.n });
  };
  M.learnText = function (s, o) {
    const S = M.SPELLS[o.id], c = o.who ? G.compsAlive(s).find(x => x.name === o.who) : null;
    if (o.tc === 'comp' && c) { s.mem.push({ t: s.t, x: 'เรียนวาด' + S.n + 'จาก' + c.name }); return T('learn_comp', { who: G.callName(c), spell: S.n }) + ' · ' + S.fx; }
    if (o.tc === 'group') return T('learn_group', { spell: S.n }) + ' · ' + S.fx;
    return T('learn_self', { spell: S.n }) + ' · ' + S.fx;
  };
})(typeof window !== 'undefined' ? window.G : globalThis.G);
