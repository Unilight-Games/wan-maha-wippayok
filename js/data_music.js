/* วันมหาวิปโยค : ดนตรีจากไฟล์ (23 ธ.ค. 2026 Non อนุญาตให้หาเพลงจากเว็บ)
   ทุกเพลงเป็น CC0 (สาธารณสมบัติ) จาก OpenGameArt.org ใช้ แก้ และแจกต่อได้โดยไม่ต้องให้เครดิต แต่เกมใส่เครดิตไว้ในวิธีเล่น
   แปลงเป็น MP3 96 kbps และปรับความดังให้เท่ากัน (loudnorm -20 LUFS) · อารมณ์ที่มีหลายเพลงเล่นต่อกันโดยเริ่มจากเพลงที่สุ่ม
   อารมณ์ไหนไม่มีไฟล์ หรือไฟล์โหลดไม่ได้ เกมกลับไปใช้ดนตรีที่สร้างสดใน audio.js */
(function (G) {
  'use strict';
  const A = n => 'assets/audio/' + n + '.mp3';
  G.AUDIO_FILES = {
    title: [A('title_cathedral_in_the_forest')],
    birth: [A('birth_dreaming_of_leaves')],
    melancholy: [A('requiem_vampires_piano'), A('melancholy_mysterious_ambience'), A('title_cathedral_in_the_forest')],
    calm: [A('calm_another_august')],
    warm: [A('warm_a_small_fire_will_do')],
    dread: [A('dread_dungeon_ambience')],
    tension: [A('tension_war_theme')],
    hope: [A('hope_first_light_particles')],
    sea: [A('sea_frozen_ocean_trip')],
    elegy: [A('hope_first_light_particles')],
    requiem: [A('requiem_vampires_piano')]
  };
  // เครดิต (แสดงในวิธีเล่น)
  G.MUSIC_CREDITS = [
    ['Cathedral in the Forest', 'congusbongus'],
    ['Dreaming of Leaves และ Frozen Ocean Trip', 'tricksntraps'],
    ["Vampire's Piano", 'TAD'],
    ['Mysterious Ambience และ Another August', 'cynicmusic (pixelsphere.org)'],
    ['A Small Fire Will Do', 'Trex0n'],
    ['Dungeon Ambience', 'yd'],
    ['War Theme', 'Spring Spring'],
    ['First Light Particles', 'Yoiyami']
  ];
})(typeof window !== 'undefined' ? (window.G = window.G || {}) : (globalThis.G = globalThis.G || {}));
