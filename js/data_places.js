/* วันมหาวิปโยค : กติกาของถิ่น (23 ธ.ค. ตามที่ Non สั่งให้เพิ่มถิ่น และให้ของที่หาได้ขึ้นกับถิ่นที่ตัวละครอยู่)
   G.pk(s): ถิ่นแม่แบบของที่ที่อยู่ตอนนี้ อีเวนต์และกติกาเดิมที่เขียนไว้กับห้าถิ่นแรกใช้ค่านี้
   G.town(s): อยู่ในเมือง (มหานครหลวง เมืองท่า สแตนเทอร์) ขอบน้ำแข็งทางเหนือไม่นับ
   G.plOk(e, s): อีเวนต์ที่ระบุถิ่นเกิดได้ที่นี่ไหม ถ้ารายการระบุชื่อถิ่นตรงก็ได้ ถ้าระบุถิ่นแม่แบบก็ได้
     ยกเว้นอีเวนต์ใน G.PLACE_ONLY ที่ผูกกับสถานที่จริงในถิ่นเดิม (คลองหลวง ท่าของเทรฟคิธ ตระกูลนอร์ทในป่าดำ)
   G.PLACE_YIELD: ตัวคูณของที่ได้จากการออกหาของในแต่ละถิ่น ค่าในหน้าจอไม่บอกผู้เล่น ให้ผู้เล่นสังเกตเอาเอง (Non สั่ง)
     light คือค่าหลังม่านแหวก (เดือน 408) · ghost คือค่าของแกรนด์ฟอลหลังประตูเพลิงสีดำ (เดือน 48)
     เหตุผลของแต่ละถิ่น: เมืองผลิตอาหารเองยากแต่มีซากบ้านเมืองให้ค้น · ป่ามีฟืนกับสมุนไพร แต่ไม่มีของจากโลกเก่า
     เชิงเขามีถ่านหินกับเครื่องมือในเหมือง · ขอบน้ำแข็งมีแมวน้ำกับไขมันแต่ไม่มีฟืน · ที่ราบสูงแห้งและโล่ง */
(function (G) {
  'use strict';
  G.pk = s => { const P = s && G.PLACES[s.place]; return P ? P.kind || s.place : s && s.place; };
  G.town = s => { const k = G.pk(s); return (k === 'capital' || k === 'port') && !(G.PLACES[s.place] || {}).wild; };
  G.PLACE_ONLY = {
    B8: ['port'], B33: ['port'], B11: ['capital'], C1: ['capital'], C2: ['capital'], C20: ['capital'],
    C3: ['port', 'northice'], C4: ['port'], C22: ['port'], C5: ['plain', 'grandfall'], C6: ['plain'], C7: ['blackforest'], C8: ['blackforest']
  };
  G.plOk = (e, s) => {
    if (!e.pl) return true;
    if (!(e.pl.includes(s.place) || e.pl.includes(G.pk(s)))) return false;
    const only = G.PLACE_ONLY[e.id];
    return !only || only.includes(s.place);
  };
  const Y = (food, fuel, candle, salv, med) => ({ food, fuel, candle, salv, med });
  G.PLACE_YIELD = {
    capital: { dark: Y(.6, .9, 1.2, 1.7, 1.1) },
    stanter: { dark: Y(.5, .6, 1, 1.4, 1.3) },
    port: { dark: Y(1, .8, 1.3, 1.3, .9) },
    northice: { dark: Y(1.1, .5, 1.3, .6, .6) },
    plain: { dark: Y(1.1, 1, .9, .8, 1), light: Y(1.35, 1, .9, .8, 1) },
    handelaw: { dark: Y(.85, 1.5, 1, 1.2, .8) }, // ข้อ 31 (28 ธ.ค.): เดิม .7 ชีวิตที่เกิดเชิงเขาฮันเดอลอวจบดีแค่ 10% ต่ำสุดทุกถิ่น
    livingspine: { dark: Y(.9, .6, .8, .6, .7), light: Y(1.1, .6, .8, .6, .8) },
    grandfall: { dark: Y(1.1, .9, .9, .8, 1), ghost: Y(.4, .6, 1, 1.4, 1.2) },
    blackforest: { dark: Y(1.1, 1.6, .9, .4, 1.2) },
    jungle: { dark: Y(.95, 1.1, .6, .3, 1.3), light: Y(1.2, 1.1, .6, .3, 1.3) },
    sea: { dark: Y(1, .6, 1, .7, .7) }
  };
  G.placeYield = s => {
    const P = G.PLACE_YIELD[s.place]; if (!P) return null;
    if (P.ghost && s.t >= 48) return P.ghost;
    if (P.light && s.t >= 408) return P.light;
    return P.dark;
  };
  // ปัดเศษแบบสุ่ม: ได้ 1.4 หมายถึงได้ 1 แน่ ๆ และมีโอกาสสี่ในสิบที่จะได้อีกหนึ่ง
  G.applyPlaceYield = (s, y, rnd) => {
    const m = G.placeYield(s); if (!m) return y;
    for (const k in y) { if (!y[k] || m[k] == null || m[k] === 1) continue; const v = y[k] * m[k]; y[k] = Math.floor(v) + (rnd() < v - Math.floor(v) ? 1 : 0); }
    return y;
  };
  G.ROUTES_PLACES = {
    capital: ['plain', 'stanter', 'handelaw'], stanter: ['capital', 'plain'],
    port: ['plain', 'grandfall', 'northice'], northice: ['port', 'blackforest'],
    plain: ['capital', 'blackforest', 'port', 'handelaw', 'grandfall', 'livingspine', 'jungle'],
    handelaw: ['plain', 'capital', 'blackforest'], livingspine: ['plain', 'jungle'], grandfall: ['plain', 'port'],
    blackforest: ['plain', 'handelaw', 'northice'], jungle: ['plain', 'livingspine']
  };
})(typeof window !== 'undefined' ? (window.G = window.G || {}) : (globalThis.G = globalThis.G || {}));
