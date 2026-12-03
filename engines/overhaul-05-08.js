(function () {
  // =========================================================================
  // ★ PRO v3 OVERHAUL PACK #05~#08: 루미(rumi), 연화(yeonhwa), 린(rin), 세아(sea)
  // - 기존 단타 스킬 전면 개편 (다단히트·릴레이 치유·9연섬·60연 화살 폭풍!)
  // - 같은 캐릭터 내부에서도 v1~v4 × 4스킬 (16종) 중복 ZERO!
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  const H = window.VFX_HYPER;
  if (!E || !M || !H) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, hash1 } = E;
  window.CHAR_VFX_REGISTRY = window.CHAR_VFX_REGISTRY || {};

  const ALL_E = ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"];
  const FRONT_E = ["ef0", "ef1", "ef2"];
  const ALL_A = ["af0", "hero", "af2", "ab0", "ab1", "ab2"];
  const FRONT_A = ["af0", "hero", "af2"];

  function mkSkill(id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events) {
    return { id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events };
  }
  function mkVer(id, label, short, sub, desc, bgHex, PALETTE, SKILLS, RENDERERS) {
    return { id, label, short, sub, desc, canvasW: 300, canvasH: 400, bgHex, PALETTE, SKILLS, createPainter: E.createProPainter, RENDERERS };
  }
  function multiHitEvents(times, targetsFn, dmgFn, finalExtra) {
    return times.map((at, i) => {
      const isLast = i === times.length - 1;
      const ev = { at, shake: isLast ? "lg" : "sm", hitEnemies: targetsFn(i), dmgText: dmgFn(i, isLast), dmgCls: isLast ? "crit" : (i % 2 === 0 ? "atk" : "gold") };
      if (isLast && finalExtra) Object.assign(ev, finalExtra);
      return ev;
    });
  }

  // =========================================================================
  // #05 루미 (rumi) — 달빛 찻집의 고양이 점장 (다단 릴레이 치유 개편!)
  // =========================================================================
  (function buildRumi() {
    const P1 = [
      { hex: "#231B3E", name: "달빛 인디고", role: "찻집 밤하늘" },
      { hex: "#C3A6FF", name: "라벤더 캣", role: "나선 스팀" },
      { hex: "#F2B86B", name: "홍차금빛", role: "특제 홍차 폭포" },
      { hex: "#89B8F8", name: "메이드 스카이", role: "백자 찻잔" },
      { hex: "#FFF9EE", name: "밀크폼 순백", role: "광휘 코어" },
    ];
    const P2 = [
      { hex: "#28143B", name: "베리 퍼플", role: "젤리 그림자" },
      { hex: "#FF7FC0", name: "젤리 핑크", role: "고양이 발바닥 연타" },
      { hex: "#C8A6FF", name: "마카롱 라벤더", role: "리본 폭죽" },
      { hex: "#8AE8FF", name: "리본 민트", role: "정화 별가루" },
      { hex: "#FFFDF8", name: "생크림 순백", role: "젤리 하이라이트" },
    ];
    const P3 = [
      { hex: "#111633", name: "자정 블루", role: "찻집 창틀" },
      { hex: "#FFE49E", name: "만월 크림골드", role: "만월 스테인드창" },
      { hex: "#B89BFF", name: "달빛 라벤더", role: "72줄기 달빛 비" },
      { hex: "#7ED2FF", name: "유리창 시안", role: "유리 파편 광택" },
      { hex: "#FFFFFF", name: "만월 순백", role: "달빛 코어" },
    ];
    const P4 = [
      { hex: "#1B1630", name: "실버 슬레이트", role: "은쟁반 테두리" },
      { hex: "#E4ECFF", name: "실버 트레이", role: "8찻잔 성좌 궤도" },
      { hex: "#F7C576", name: "골든 티", role: "성좌 광선" },
      { hex: "#FF9EE0", name: "별사탕 핑크", role: "별사탕 대폭발" },
      { hex: "#FFFFFF", name: "슈가 순백", role: "코어 별빛" },
    ];

    function makeRumiSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "달빛 찻잔 3연 시음", "최저 체력 아군 45%×3회 연속 회복 + 스팀 오라", 96, 6, 820,
          `${motKo} 모티브로 체력이 가장 낮은 아군에게 3연속 따뜻한 회복 파동을 전합니다.`,
          ["F1: 1차 달빛 치유", "F2: 2차 향기 확산", "F3: 3차 치유 극대화", "F4: 스팀 별빛 상승", "F5: 온기 링", "F6: 포근한 잔광"],
          `2D HD pixel art RPG cat maid 3-pulse heal VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 consecutive warm lavender-gold healing pulses on lowest-HP ally, additive pixel bloom`,
          `2D HD 도트 RPG 달빛 찻집 3연 치유 스프라이트 시트, 6프레임 96x96px, ${motKo}, 체력 최저 아군 3연속 치유 파동, 가산 픽셀 블룸`,
          [{ at: 0.20, buffAllies: ["ab2"], allyPop: "+520", heal: true }, { at: 0.42, buffAllies: ["ab2"], allyPop: "+560", heal: true }, { at: 0.64, buffAllies: ["ab2"], allyPop: "+620!", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「특제 홍차 4연 추출」", "최저 체력 아군 65%×4회 연쇄 대회복 + 지속 회복 3턴", 128, 8, 1080,
          `${motKo} 연출로 특제 홍차를 4번 겹쳐 추출해 체력을 단숨에 가득 채우고 3턴 지속 회복을 겁니다.`,
          ["F1: 1차 추출 개시", "F2: 2차 황금 광휘", "F3: 3차 집중 대회복", "F4: 4차 만땅 치유 폭발!", "F5: 3턴 지속 회복 각인", "F6: 라벤더 향기 회오리", "F7: 찻잎 별빛 상승", "F8: 잔향 유지"],
          `2D HD pixel art RPG 4-pulse golden tea mega-heal VFX sprite sheet, 8 frames 128x128px, ${motEn}, 4 layered golden tea healing infusions with 3-turn regeneration sparkles, additive pixel bloom`,
          `2D HD 도트 RPG 특제 홍차 4연 추출 스프라이트 시트, 8프레임 128x128px, ${motKo}, 4연쇄 대회복과 3턴 지속 회복, 가산 픽셀 블룸`,
          [{ at: 0.18, buffAllies: ["ab2"], allyPop: "+740", heal: true }, { at: 0.34, buffAllies: ["ab2"], allyPop: "+790", heal: true }, { at: 0.50, buffAllies: ["ab2"], allyPop: "+840", heal: true }, { at: 0.66, buffAllies: ["ab2"], allyPop: "+980!", heal: true, allyTag: "지속회복3T", allyTagCls: "heal" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「고양이 손 5연 디저트」", "아군 전체 32%×5회 릴레이 회복 + 디버프 정화 + 적 앞줄 35%×2회 견제", 160, 8, 1140,
          `${motKo} 구도로 아군 전체에 5연속 릴레이 치유·정화를 돌리며 적 앞줄에도 달콤한 2연 견제탄을 튕깁니다.`,
          ["F1: 1~2차 릴레이 치유", "F2: 적 앞줄 1타 견제", "F3: 3~4차 전체 정화 폭발", "F4: 적 앞줄 2타 견제", "F5: 5차 전체 대치유 마무리", "F6: 디버프 전원 해제!", "F7: 별사탕 가루 상승", "F8: 달콤한 마무리"],
          `2D HD pixel art RPG 5-pulse party dessert heal & cleanse VFX sprite sheet, 8 frames 160x160px, ${motEn}, 5 bouncing pastel healing waves cleansing all allies while tossing 2 star-candy hits at enemies, additive pixel bloom`,
          `2D HD 도트 RPG 5연 디저트 치유·정화 스프라이트 시트, 8프레임 160x160px, ${motKo}, 아군 전체 5연 릴레이 치유·정화와 적 앞줄 2연 견제, 가산 픽셀 블룸`,
          [
            { at: 0.16, buffAllies: ALL_A, allyPop: "+420", heal: true },
            { at: 0.30, shake: "sm", hitEnemies: FRONT_E, dmgText: "-460", dmgCls: "atk" },
            { at: 0.44, buffAllies: ALL_A, allyPop: "+460 정화", heal: true },
            { at: 0.58, shake: "sm", hitEnemies: FRONT_E, dmgText: "-520", dmgCls: "gold" },
            { at: 0.72, buffAllies: ALL_A, allyPop: "+540!", heal: true, allyTag: "전원정화", allyTagCls: "buff" },
          ]),
        ult: mkSkill("ult", "궁극기", "u", `「만월의 대다과회·7연 치유의 기적」 · ${tag}`, "치유 불가 파쇄 + 아군 전체 35%×6회 릴레이 치유 후 최종 120% 만월 폭발 + 3턴 지속 회복", 192, 12, 1700,
          `${motKo} 궁극 만월 다과회! 치유 불가 저주를 산산이 깨부수고 6연속 릴레이 치유 뒤 눈부신 최종 120% 만월 대성광으로 아군을 완치합니다.`,
          ["F1: 달빛 찻집 특별 개점!", "F2: 치유 불가 저주 사슬 파쇄!", "F3: 1~2차 릴레이 치유", "F4: 3~4차 대치유 파동", "F5: 5~6차 만월 공명", "F6: 만월 클라이맥스 섬광!", "F7: 최종 120% 대성광 완치!", "F8: 3턴 지속 회복 각인", "F9: 홍차금빛·라벤더 대폭풍", "F10: 6인 동시 성광 링", "F11: 스팀·별사탕 승천", "F12: 평온한 만월 여운"],
          `2D HD pixel art RPG ultimate 7-pulse full-moon tea party VFX sprite sheet, 12 frames 192x192px, ${motEn}, shattering anti-heal chains then unleashing 6 rapid healing waves and a final 120% radiant full-moon sanctuary burst across all allies, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 7연 치유 만월 다과회 스프라이트 시트, 12프레임 192x192px, ${motKo}, 치유 불가 파쇄 후 6연속 릴레이 치유와 최종 120% 만월 대성광 폭발, 가산 픽셀 블룸`,
          [
            { at: 0.14, shake: "sm", buffAllies: ALL_A, allyPop: "치유불가 파쇄!", allyTag: "저주해제", allyTagCls: "gold" },
            { at: 0.26, buffAllies: ALL_A, allyPop: "+480", heal: true },
            { at: 0.38, buffAllies: ALL_A, allyPop: "+520", heal: true },
            { at: 0.50, buffAllies: ALL_A, allyPop: "+560", heal: true },
            { at: 0.62, buffAllies: ALL_A, allyPop: "+610", heal: true },
            { at: 0.78, shake: "sm", buffAllies: ALL_A, allyPop: "완치 +1,680!!", heal: true, allyTag: "지속회복3T", allyTagCls: "heal" },
          ]),
      };
    }

    // V1: 거대 백자 찻잔 & 홍차금빛 대폭포
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.teacup(p, tx, ty - 26 * sc, 18 * sc, 16 * sc, c3, c2, c1, c4, t, env);
        [0.14, 0.38, 0.62].forEach((t0) => {
          const u = clamp01((t - t0) / 0.36);
          if (u > 0) M.ringPts(p, tx, ty + 6 * sc, (10 + 38 * u) * sc, (5 + 16 * u) * sc, c2, 1 - u, 28, 2, true, 0.9);
        });
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.56 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.teacup(p, tx - 24 * sc, ty - 52 * sc, 24 * sc, 22 * sc, c3, c2, c1, c4, t, env);
        // 4줄기 나선 홍차금빛 폭포 주입
        for (let i = 0; i < 28; i++) {
          const u = i / 27;
          const x = tx - 4 * sc + Math.sin(u * 8 - t * 18) * 6 * sc;
          const y = lerp(ty - 36 * sc, ty + 14 * sc, u);
          p.disc(x, y, (5 - u * 2) * sc, i % 3 === 0 ? c4 : c2, env, true, 0.9);
        }
        H.auraPillar(p, tx, ty + 18 * sc, 36 * sc, 78 * sc, t, sc, c1, c2, c4, env * 0.85);
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        [0.18, 0.5, 0.82].forEach((fx, i) => M.teacup(p, W * fx, ay - 16 * sc, 18 * sc, 16 * sc, c3, c2, c1, c4, t + i, env));
        // 적 앞줄 2연 스팀 탄환
        H.beamBarrage(p, [{ t0: 0.24, dur: 0.28, x0: W * 0.3, y0: ay, x1a: W * 0.5, y1a: o && o.soloSprite ? H * 0.2 : H * 0.30, w: 10 }, { t0: 0.52, dur: 0.28, x0: W * 0.7, y0: ay, x1a: W * 0.5, y1a: o && o.soloSprite ? H * 0.2 : H * 0.30, w: 12 }], t, sc, c1, c2, c4);
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.54 : H * 0.72;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 백자 찻잔 + 5줄기 홍차금빛 대폭포 + 6겹 릴레이 찻잔 파문 + 최종 만월 치유 기둥!
        M.teacup(p, cx, o && o.soloSprite ? H * 0.22 : H * 0.32, 54 * sc, 42 * sc, c3, c2, c1, c4, t, env);
        for (let s = -2; s <= 2; s++) {
          for (let i = 0; i < 36; i++) {
            const u = i / 35;
            const x = cx + s * 16 * sc + Math.sin(u * 8 - t * 20 + s) * 6 * sc;
            const y = lerp(o && o.soloSprite ? H * 0.30 : H * 0.42, cy + 44 * sc, u);
            p.disc(x, y, (4.5 - Math.abs(s) * 0.7) * sc, i % 3 === 0 ? c4 : s % 2 ? c1 : c2, env * 0.9, true, 0.88);
          }
        }
        [0.20, 0.34, 0.48, 0.62, 0.76].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.32);
          if (u > 0) M.ringPts(p, cx, cy + 36 * sc, (30 + 125 * u) * sc, (12 + 44 * u) * sc, i % 2 ? c1 : c2, 1 - u, 44, 3, true, 0.92);
        });
        if (t >= 0.74) H.auraPillar(p, cx, cy + 44 * sc, 132 * sc, 190 * sc, t, sc, c1, c2, c4, 1 - (t - 0.74) / 0.26);
        p.flushBloom(0.9);
      },
    };

    // V2: 네온 핑크 고양이 발바닥 젤리 스탬프 연타 & 리본 폭죽
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        [0.10, 0.34, 0.58].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.38);
          if (u > 0) M.catPaw(p, tx + (i - 1) * 14 * sc, ty - i * 8 * sc, 24 * sc * easeOutQuint(u), c1, c2, c4, 1 - u);
        });
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        [0.08, 0.26, 0.44, 0.62].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u <= 0) return;
          const ox = (i % 2 === 0 ? -18 : 18) * sc, oy = (i < 2 ? -18 : 12) * sc;
          M.catPaw(p, tx + ox, ty + oy, 28 * sc * easeOutQuint(u), i % 2 ? c1 : c2, c3, c4, 1 - u);
          p.stretchedSparks({ cx: tx + ox, cy: ty + oy, progress: u, count: 14, minSpd: 20 * sc, maxSpd: 72 * sc, gravity: -30, colA: c1, colB: c3, colCore: c4, seed: 521 + i });
        });
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.52 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 5연속 젤리 스탬프가 아군 전역에 팡팡 찍히며 리본 폭죽!
        [[0.18, -16], [0.5, -24], [0.82, -16], [0.32, 18], [0.68, 18]].forEach(([fx, dy], i) => {
          const u = clamp01((t - i * 0.11) / 0.46);
          if (u <= 0) return;
          M.catPaw(p, W * fx, ay + dy * sc, 28 * sc * easeOutQuint(u), i % 2 ? c1 : c2, c3, c4, Math.sin(u * Math.PI));
        });
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.70;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 치유불가 파쇄 6연 젤리 스탬프 난타 → 초대형 중앙 고양이 젤리 스탬프 쾅! + 리본·하트 60폭죽!
        const pts = [[0.2, 0.56], [0.8, 0.56], [0.22, 0.80], [0.78, 0.80], [0.5, 0.52], [0.5, 0.84]];
        pts.forEach(([fx, fy], i) => {
          const u = clamp01((t - 0.10 - i * 0.09) / 0.40);
          if (u <= 0) return;
          const py = o && o.soloSprite ? H * (0.25 + (fy - 0.5) * 1.4) : H * fy;
          M.catPaw(p, W * fx, py, 32 * sc * easeOutQuint(u), i % 2 ? c1 : c2, c3, c4, Math.sin(u * Math.PI));
        });
        if (t >= 0.72) {
          const u = (t - 0.72) / 0.28;
          M.catPaw(p, cx, cy, (40 + 65 * easeOutQuint(u)) * sc, c1, c2, c4, 1 - u);
          H.prismShatter(p, cx, cy, 48, u, 160 * sc, sc, c1, c3, c4, 529);
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 만월 스테인드글라스 찻집 창문 & 72줄기 달빛 비
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.52 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        p.disc(tx, ty - 42 * sc, 18 * sc * env, c1, env, true, 0.95);
        for (let i = -3; i <= 3; i++) p.line(tx + i * 6 * sc, ty - 34 * sc, tx + i * 6 * sc, ty + 20 * sc, i % 2 ? c2 : c3, env * 0.85, 2, true, 0.85);
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        H.roseWindow(p, tx, ty - 34 * sc, 32 * sc, t * 2, c2, c3, c1, c4, env);
        H.beamBarrage(p, [0, 1, 2, 3].map((i) => ({ t0: 0.1 + i * 0.14, dur: 0.34, x0: tx + (i - 1.5) * 14 * sc, y0: ty - 48 * sc, x1a: tx + (i - 1.5) * 10 * sc, y1a: ty + 16 * sc, w: 8 })), t, sc, c2, c1, c4);
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.barrageRain(p, 36, t, W * 0.06, W * 0.94, o && o.soloSprite ? H * 0.2 : H * 0.52, o && o.soloSprite ? H * 0.85 : H * 0.94, 0, sc,
          (x, y) => p.line(x, y - 22 * sc, x, y, c2, 0.9, 2, true, 0.88),
          (tx, ty, u) => M.ringPts(p, tx, ty, 16 * sc * u, 6 * sc * u, c1, 1 - u, 14, 1.5, true, 0.9), 533);
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, winY = o && o.soloSprite ? H * 0.38 : H * 0.34;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 아치 스테인드글라스 창문 너머 만월 개방 + 72줄기 달빛 폭우 + 최종 달빛 유리 프리즘 폭발!
        p.disc(cx, winY, 68 * sc * easeOut(clamp01(t * 2)), c1, env * 0.9, true, 0.95);
        H.roseWindow(p, cx, winY, 74 * sc * easeOut(clamp01(t * 2)), t * 0.9, c2, c3, c1, c4, env * 0.85);
        for (let i = 0; i < 72; i++) {
          const rx = W * (0.04 + hash1(i * 41.3) * 0.92);
          const ph = (t * 2.0 + hash1(i * 19.7)) % 1;
          const ry = lerp(winY - 25 * sc, H * 0.96, ph);
          p.line(rx, ry - 28 * sc, rx, ry, i % 3 === 0 ? c4 : i % 2 ? c2 : c1, env * 0.88, i % 4 === 0 ? 2 : 1, true, 0.88);
        }
        if (t >= 0.72) H.prismShatter(p, cx, o && o.soloSprite ? H * 0.55 : H * 0.72, 54, (t - 0.72) / 0.28, 160 * sc, sc, c1, c2, c4, 539);
        p.flushBloom(0.92);
      },
    };

    // V4: 8찻잔 은쟁반 궤도 성좌 & 별사탕 대폭발
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.52 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, tx, ty, 3, 36 * sc, 18 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 9 * sc, 9 * sc, c3, c4, al, 0.95), c2, c4, 541);
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, tx = o && o.soloSprite ? W * 0.5 : W * 0.78, ty = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, tx, ty, 4, 48 * sc, 24 * sc, t, sc, (ox, oy, a, al) => M.teacup(p, ox, oy, 10 * sc, 9 * sc, c1, c2, c3, c4, t, al), c3, c4, 542);
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.52 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 아군 6인을 별사탕 성좌 체인으로 연결하며 5연 정화
        const pts = o && o.soloSprite
          ? [[W * 0.2, H * 0.3], [W * 0.8, H * 0.3], [W * 0.5, H * 0.5], [W * 0.2, H * 0.75], [W * 0.8, H * 0.75]]
          : [[W * 0.2, H * 0.66], [W * 0.5, H * 0.66], [W * 0.8, H * 0.66], [W * 0.8, H * 0.84], [W * 0.5, H * 0.84], [W * 0.2, H * 0.84]];
        H.chainArc(p, pts, t, 3 * sc, c3, c2, c4, 543);
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.72;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 8개 공전 찻잔 은쟁반 궤도에서 아군 중앙으로 릴레이 성좌 광선 집중 + 50개 별사탕 대폭발!
        H.orbitalStrike(p, cx, cy, 8, 122 * sc, 48 * sc, clamp01(t / 0.80), sc, (ox, oy, a, al) => {
          M.teacup(p, ox, oy, 13 * sc, 12 * sc, c1, c2, c3, c4, t, al);
        }, c2, c4, 545);
        H.swirlStorm(p, cx, cy, 42, 140 * sc, t, sc, (x, y, a, al, i) => p.starFlare(x, y, 8 * sc, 8 * sc, i % 2 ? c3 : c2, c4, al, 0.95), 546);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          p.starFlare(cx, cy, 135 * sc * (1 - u), 135 * sc * (1 - u), c3, c4, 1 - u, 1.0);
          p.stretchedSparks({ cx, cy, progress: u, count: 56, minSpd: 45 * sc, maxSpd: 170 * sc, colA: c3, colB: c2, colCore: c4, seed: 549 });
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.rumi = {
      v1: mkVer("v1", "V1 · 거대 백자 찻잔 & 5줄기 홍차금빛 대폭포", "v1 홍차 폭포", "5줄기 홍차 폭포 · 릴레이 파문", "초대형 백자 찻잔에서 5줄기 홍차금빛 대폭포가 쏟아지며 6겹 릴레이 치유 파문을 일으키는 구도.", "#120F24", P1, makeRumiSkills("홍차 폭포", "giant porcelain teacup pouring 5 golden black tea waterfalls with 6 healing ripples", "거대 백자 찻잔과 5줄기 홍차금빛 폭포"), R1),
      v2: mkVer("v2", "V2 · 고양이 젤리 6연 스탬프 & 마카롱 폭죽", "v2 젤리 6연타", "6연 발바닥 스탬프 · 초대형 젤리", "아군 전역에 분홍 고양이 발바닥 젤리가 6연속 팡팡 찍힌 뒤 초대형 중앙 스탬프 폭죽이 터지는 구도.", "#1A0F2C", P2, makeRumiSkills("젤리 6연스탬프", "6 rhythmic glowing pink cat-paw stamps culminating in a giant central paw firework burst", "6연 고양이 젤리 스탬프와 마카롱 폭죽"), R2),
      v3: mkVer("v3", "V3 · 만월 스테인드글라스 창문 & 72줄기 달빛 비", "v3 만월 창문", "스테인드 만월창 · 72줄기 달빛비", "화려한 스테인드글라스 만월 창문에서 72줄기 라벤더 달빛 비와 유리 프리즘 치유가 쏟아지는 구도.", "#0B122B", P3, makeRumiSkills("만월 창문 비", "stained-glass full moon window pouring 72 lavender moonlight rain streaks and crystal sparkles", "만월 스테인드창과 72줄기 달빛 비"), R3),
      v4: mkVer("v4", "V4 · 8찻잔 은쟁반 성좌 궤도 & 별사탕 대폭발", "v4 은쟁반 성좌", "8찻잔 공전 성좌 · 42별사탕 폭발", "은쟁반 위를 공전하는 8개 찻잔이 릴레이 성좌 광선을 쏘아 올리고 42개 별사탕이 폭발하는 구도.", "#151226", P4, makeRumiSkills("은쟁반 8찻잔 성좌", "8 orbiting silver-tray teacups firing relay starlight healing beams with 42 pastel star-candies", "8찻잔 은쟁반 성좌와 별사탕 대폭발"), R4),
    };
  })();

  // =========================================================================
  // #06 연화 (yeonhwa) — 구름 위의 선녀 (다단 선계 치유·부활 개편!)
  // =========================================================================
  (function buildYeonhwa() {
    const P1 = [
      { hex: "#125246", name: "심비취", role: "구름 하단 음영" },
      { hex: "#2CB696", name: "선계 비취", role: "S자 천의 비단" },
      { hex: "#F9B4C4", name: "도화 핑크", role: "복숭아 천의 아치" },
      { hex: "#8CF0D2", name: "옥빛 청광", role: "구름 이불" },
      { hex: "#FFF9F0", name: "운무 순백", role: "성광 코어" },
    ];
    const P2 = [
      { hex: "#144B42", name: "연잎 녹음", role: "연꽃 받침" },
      { hex: "#38D6AE", name: "비취 연꽃", role: "3단 연꽃 만개" },
      { hex: "#FF9EB8", name: "연홍 도화", role: "60장 꽃잎 회오리" },
      { hex: "#FFE6A8", name: "선계 금사", role: "꽃술 광휘" },
      { hex: "#FFFFFF", name: "옥로 순백", role: "꽃심 코어" },
    ];
    const P3 = [
      { hex: "#0E3F4A", name: "선계 심청", role: "운해 구름" },
      { hex: "#4AE3C2", name: "옥피리 청광", role: "70줄기 단비" },
      { hex: "#C8FFF0", name: "영롱 옥로", role: "수면 파문" },
      { hex: "#FBB6CC", name: "홍매 음파", role: "옥피리 공명 링" },
      { hex: "#FFFFFF", name: "순백 천로", role: "부활 빗방울 코어" },
    ];
    const P4 = [
      { hex: "#24182E", name: "자운 심야", role: "운해 커튼 음영" },
      { hex: "#F7A8BE", name: "연꽃등 분홍", role: "16연꽃등 승천" },
      { hex: "#44D9B6", name: "운해 비취", role: "갈라지는 운해" },
      { hex: "#FFE08A", name: "부활 선광", role: "황금 부활 기둥" },
      { hex: "#FFFDF5", name: "천상 순백", role: "등불 심지 코어" },
    ];

    function makeYeonhwaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "옥빛 숨결 3연 정화", "체력 최저 아군 2명 35%×3회 동시 연속 회복", 96, 6, 820,
          `${motKo} 모티브로 체력 최저 아군 2명을 동시에 3연속 부드럽게 치유합니다.`,
          ["F1: 1차 옥빛 숨결", "F2: 2인 동시 2차 치유", "F3: 3차 영롱한 개화", "F4: 도화·비취 파문", "F5: 꽃잎 상승", "F6: 맑은 잔광"],
          `2D HD pixel art RPG celestial fairy dual 3-pulse heal VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 synchronized jade-peach healing waves restoring two allies, additive pixel bloom`,
          `2D HD 도트 RPG 선녀 2인 3연 치유 스프라이트 시트, 6프레임 96x96px, ${motKo}, 최저 체력 아군 2명 동시 3연속 회복, 가산 픽셀 블룸`,
          [{ at: 0.20, buffAllies: ["af0", "ab2"], allyPop: "+420", heal: true }, { at: 0.42, buffAllies: ["af0", "ab2"], allyPop: "+460", heal: true }, { at: 0.64, buffAllies: ["af0", "ab2"], allyPop: "+510!", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「구름 이불 4연 파동」", "아군 전체 32%×4회 구름 파동 회복 + 저항 +15%", 128, 8, 1080,
          `${motKo} 연출로 4차례 연속으로 밀려오는 포근한 선계 파동이 아군 전원을 치유하고 저항을 올립니다.`,
          ["F1: 1차 선계 파동", "F2: 2차 전체 회복", "F3: 3차 운무 확산", "F4: 4차 대치유 마무리", "F5: 저항 +15% 각인", "F6: 복숭아빛 이슬 상승", "F7: 구름 흩어짐", "F8: 평온 복귀"],
          `2D HD pixel art RPG 4-wave cloud blanket heal VFX sprite sheet, 8 frames 128x128px, ${motEn}, 4 rolling jade-and-peach celestial healing waves enveloping the party, additive pixel bloom`,
          `2D HD 도트 RPG 구름 이불 4연 파동 스프라이트 시트, 8프레임 128x128px, ${motKo}, 아군 전체 4연속 회복 파동과 저항 상승, 가산 픽셀 블룸`,
          [{ at: 0.18, buffAllies: ALL_A, allyPop: "+410", heal: true }, { at: 0.34, buffAllies: ALL_A, allyPop: "+440", heal: true }, { at: 0.50, buffAllies: ALL_A, allyPop: "+480", heal: true }, { at: 0.68, buffAllies: ALL_A, allyPop: "+540 저항↑", heal: true, allyTag: "저항+15%", allyTagCls: "buff" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「천의무봉 5겹 비단 방벽」", "아군 앞줄 5연 직조 보호막 + 적 앞줄 40%×2회 비단 반사", 160, 8, 1100,
          `${motKo} 구도로 아군 앞줄 3인에게 5겹 빈틈없는 천의 보호막을 직조하며 적 앞줄을 2회 밀어냅니다.`,
          ["F1: 천의 비단 1~2겹 직조", "F2: 적 앞줄 1차 비단 반사", "F3: 3~4겹 보호막 강화", "F4: 적 앞줄 2차 반사 충격", "F5: 5겹 천의무봉 완성!", "F6: 3인 앞줄 광택 펄스", "F7: 비단 실타래 정리", "F8: 투명 결계 유지"],
          `2D HD pixel art RPG 5-layer celestial silk shield VFX sprite sheet, 8 frames 160x160px, ${motEn}, 5 woven jade-peach silk barrier arcs wrapping front-row allies while deflecting 2 waves at enemies, additive pixel bloom`,
          `2D HD 도트 RPG 천의무봉 5겹 방벽 스프라이트 시트, 8프레임 160x160px, ${motKo}, 아군 앞줄 5겹 보호막 직조와 적 앞줄 2연 반사, 가산 픽셀 블룸`,
          [{ at: 0.24, buffAllies: FRONT_A, allyPop: "천의 3겹", shield: true }, { at: 0.38, shake: "sm", hitEnemies: FRONT_E, dmgText: "-520", dmgCls: "atk" }, { at: 0.58, shake: "sm", hitEnemies: FRONT_E, dmgText: "-580", dmgCls: "gold" }, { at: 0.70, buffAllies: FRONT_A, allyPop: "5겹 완성!", shield: true, allyTag: "천의무봉", allyTagCls: "gold" }]),
        ult: mkSkill("ult", "궁극기", "u", `「선계의 기적·구천 부활 대우」 · ${tag}`, "쓰러진 아군 전원 45% 부활 + 아군 전체 40%×6회 단비 치유 후 최종 150% 천상 개화 + 저항 +30%", 192, 12, 1720,
          `${motKo} 궁극 선계 부활 연출! 쓰러진 아군을 빛기둥으로 되살리고 6연속 천상의 단비 치유 뒤 최종 150% 선계 대개화를 펼칩니다.`,
          ["F1: 천상 운해 개방!", "F2: 쓰러진 아군 부활 45%!", "F3: 1~2차 선계 단비 치유", "F4: 3~4차 전체 대치유", "F5: 5~6차 저항 공명", "F6: 눈부신 천상 개화 섬광!", "F7: 최종 150% 천상 완치!", "F8: 아군 전체 저항 +30% 각인", "F9: 비취·도화·금빛 대폭풍", "F10: 16연꽃등·꽃잎 승천", "F11: 영롱한 운무 부유", "F12: 선계의 축복 완성"],
          `2D HD pixel art RPG ultimate immortal revival 7-wave VFX sprite sheet, 12 frames 192x192px, ${motEn}, heavenly resurrection beam reviving fallen allies followed by 6 healing waves and a final 150% radiant jade-gold celestial bloom, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 7연 선계 부활 스프라이트 시트, 12프레임 192x192px, ${motKo}, 전원 45% 부활과 6연속 단비 치유 후 최종 150% 천상 대개화, 가산 픽셀 블룸`,
          [
            { at: 0.16, shake: "sm", buffAllies: ["ab2"], allyPop: "부활 45%!!", heal: true, allyTag: "부활", allyTagCls: "gold" },
            { at: 0.28, buffAllies: ALL_A, allyPop: "+540", heal: true },
            { at: 0.40, buffAllies: ALL_A, allyPop: "+580", heal: true },
            { at: 0.52, buffAllies: ALL_A, allyPop: "+620", heal: true },
            { at: 0.64, buffAllies: ALL_A, allyPop: "+680", heal: true },
            { at: 0.78, shake: "sm", buffAllies: ALL_A, allyPop: "천상개화 +1,940!", heal: true, allyTag: "저항+30%", allyTagCls: "gold" },
          ]),
      };
    }

    // V1: S자 비취·도화 천의 비단 아치 & 운해 이불
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        const pts = o && o.soloSprite ? [[W * 0.34, H * 0.54], [W * 0.66, H * 0.54]] : [[W * 0.22, H * 0.66], [W * 0.78, H * 0.84]];
        pts.forEach(([x, y]) => M.cloudPuff(p, x, y, 36 * sc, c1, c2, c4, env));
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 8; i++) M.cloudPuff(p, W * (0.08 + i * 0.12) + Math.sin(t * 9 + i) * 8 * sc, ay + (i % 2 ? 18 : -16) * sc, 48 * sc, c1, i % 2 ? c2 : c3, c4, env);
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.52 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let r = 0; r < 5; r++) {
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            const x = lerp(W * 0.05, W * 0.95, u);
            const y = yF + (r - 2) * 10 * sc + Math.sin(u * Math.PI * 3.5 - t * 14 + r) * 16 * sc;
            p.rect(x - 2, y - 2, 4 * sc, 5 * sc, r % 2 ? c2 : c1, env * 0.9, true, 0.85);
          }
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.72;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 4줄기 거대 S자 비취·도화 천의 비단 아치 + 전 화면 구름 이불 + 최종 천상 광파!
        for (let s = 0; s < 4; s++) {
          for (let i = 0; i <= 68; i++) {
            const u = i / 68;
            const x = cx + Math.sin(u * Math.PI * 2.6 + t * 6 + s * 1.57) * 124 * sc;
            const y = lerp(H * 0.08, H * 0.94, u);
            const w = (8 + Math.sin(u * Math.PI) * 14) * sc;
            p.rect(x - w * 0.5, y - 3 * sc, w, 6 * sc, s % 2 ? c2 : c1, env * 0.9, true, 0.85);
            p.rect(x - w * 0.2, y - 1 * sc, w * 0.4, 2 * sc, c4, env, true, 0.95);
          }
        }
        for (let i = 0; i < 10; i++) M.cloudPuff(p, W * (0.06 + i * 0.10), cy + 32 * sc + Math.sin(i + t * 5) * 12 * sc, 52 * sc, c1, c2, c4, env * 0.92);
        if (t >= 0.72) H.auraPillar(p, cx, cy + 40 * sc, 134 * sc, 210 * sc, t, sc, c1, c2, c4, 1 - (t - 0.72) / 0.28);
        p.flushBloom(0.92);
      },
    };

    // V2: 초대형 3단 비취 연꽃 만개 & 60장 도화 꽃잎 회오리
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        const pts = o && o.soloSprite ? [[W * 0.34, H * 0.56], [W * 0.66, H * 0.56]] : [[W * 0.22, H * 0.66], [W * 0.78, H * 0.84]];
        pts.forEach(([x, y]) => M.lotusBloom(p, x, y + 6 * sc, 30 * sc, easeOut(t), c0, c1, c2, c4, env));
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        [0.18, 0.40, 0.62, 0.84].forEach((fx, i) => {
          const u = clamp01((t - i * 0.12) / 0.68);
          if (u > 0) M.lotusBloom(p, W * fx, ay + (i % 2 ? 14 : -10) * sc, 36 * sc, easeOut(u), c0, c1, c2, c4, Math.sin(u * Math.PI));
        });
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, yF = o && o.soloSprite ? H * 0.52 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.swirlStorm(p, cx, yF, 48, 128 * sc, t, sc, (x, y, a, al, i) => M.petal(p, x, y, a, 6 * sc, i % 2 ? c2 : c1, c4, al), 623);
        M.lotusBloom(p, cx, yF + 14 * sc, 56 * sc, easeOut(t), c0, c1, c2, c4, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.56 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 3단 초대형 비취·도화·황금 연꽃 연쇄 만개 + 64장 꽃잎 토네이도 승천!
        M.lotusBloom(p, cx, cy + 28 * sc, 134 * sc, easeOutQuint(clamp01(t * 1.5)), c0, c1, c2, c4, env);
        M.lotusBloom(p, cx, cy + 16 * sc, 88 * sc, easeOutQuint(clamp01((t - 0.16) * 1.6)), c1, c2, c3, c4, env);
        M.lotusBloom(p, cx, cy + 4 * sc, 48 * sc, easeOutQuint(clamp01((t - 0.34) * 1.8)), c2, c3, c4, c4, env);
        H.swirlStorm(p, cx, cy - 20 * sc, 64, 152 * sc, t, sc, (x, y, a, al, i) => M.petal(p, x, y, a * 2, (4 + (i % 3) * 2) * sc, i % 3 === 0 ? c3 : i % 2 ? c2 : c1, c4, al), 629);
        p.flushBloom(0.92);
      },
    };

    // V3: 천공 옥피리 음파 & 70줄기 천상의 단비
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        const pts = o && o.soloSprite ? [[W * 0.34, H * 0.54], [W * 0.66, H * 0.54]] : [[W * 0.22, H * 0.66], [W * 0.78, H * 0.84]];
        pts.forEach(([x, y]) => {
          for (let i = -2; i <= 2; i++) p.line(x + i * 6 * sc, y - 55 * sc, x + i * 6 * sc, y + 18 * sc, i % 2 ? c1 : c2, env, 2, true, 0.88);
        });
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.barrageRain(p, 40, t, W * 0.05, W * 0.95, o && o.soloSprite ? H * 0.22 : H * 0.55, o && o.soloSprite ? H * 0.84 : H * 0.94, 0, sc,
          (x, y) => p.line(x, y - 24 * sc, x, y, c1, 0.9, 2, true, 0.88),
          (tx, ty, u) => M.ringPts(p, tx, ty, 18 * sc * u, 7 * sc * u, c2, 1 - u, 14, 1.5, true, 0.9), 632);
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, yF = o && o.soloSprite ? H * 0.52 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 5연속 옥피리 음파 공명 링 확산
        [0.06, 0.20, 0.34, 0.48, 0.62].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.38);
          if (u > 0) M.ringPts(p, cx, yF, (20 + 120 * easeOut(u)) * sc, (10 + 48 * easeOut(u)) * sc, i % 2 ? c3 : c1, 1 - u, 44, 3, true, 0.9);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.54 : H * 0.72;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 상단 운해에서 72줄기 천상의 단비 폭포 + 6겹 옥피리 음파 공명 + 부활 백청 빛기둥!
        for (let i = 0; i < 6; i++) M.cloudPuff(p, W * (0.08 + i * 0.168), o && o.soloSprite ? H * 0.14 : H * 0.20, 58 * sc, c0, c1, c2, env);
        for (let i = 0; i < 72; i++) {
          const rx = W * (0.04 + hash1(i * 29.3) * 0.92);
          const ph = (t * 2.1 + hash1(i * 13.7)) % 1;
          const ry = lerp(o && o.soloSprite ? H * 0.16 : H * 0.24, H * 0.96, ph);
          p.line(rx, ry - 26 * sc, rx, ry, i % 4 === 0 ? c4 : i % 2 ? c1 : c2, env * 0.9, i % 4 === 0 ? 2 : 1, true, 0.88);
        }
        [0.14, 0.28, 0.42, 0.56, 0.70].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u > 0) M.ringPts(p, cx, cy, 145 * sc * easeOut(u), 52 * sc * easeOut(u), i % 2 ? c3 : c1, 1 - u, 44, 3, true, 0.92);
        });
        p.flushBloom(0.92);
      },
    };

    // V4: 운해 커튼 개방 & 16연꽃등 황금 부활 성역
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        const pts = o && o.soloSprite ? [[W * 0.34, H * 0.54], [W * 0.66, H * 0.54]] : [[W * 0.22, H * 0.66], [W * 0.78, H * 0.84]];
        pts.forEach(([x, y]) => {
          p.disc(x, y - t * 24 * sc, 11 * sc, c1, env, true, 0.9);
          p.starFlare(x, y - t * 24 * sc, 14 * sc, 14 * sc, c3, c4, env, 0.95);
        });
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.56 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 12; i++) {
          const x = W * (0.08 + (i / 11) * 0.84);
          const y = ay + Math.sin(i * 1.5 + t * 6) * 20 * sc - t * 44 * sc;
          p.disc(x, y, 8 * sc, i % 2 ? c1 : c3, env, true, 0.9);
          p.starFlare(x, y, 10 * sc, 10 * sc, c3, c4, env, 0.95);
        }
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, yF = o && o.soloSprite ? H * 0.52 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, cx, yF, 6, 112 * sc, 36 * sc, t, sc, (ox, oy, a, al) => {
          p.disc(ox, oy, 9 * sc, c1, al, true, 0.9);
          p.starFlare(ox, oy, 12 * sc, 12 * sc, c3, c4, al, 0.95);
        }, c2, c4, 643);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.54 : H * 0.72;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 좌우 운해 커튼 개방 + 3줄기 초대형 황금 부활 성광 기둥 + 16개 연꽃등 대승천!
        const sp = easeOut(clamp01(t * 1.9)) * 96 * sc;
        for (let i = 0; i < 5; i++) {
          M.cloudPuff(p, cx - 32 * sc - sp, H * (0.16 + i * 0.17), 64 * sc, c0, c2, c4, env * 0.86);
          M.cloudPuff(p, cx + 32 * sc + sp, H * (0.16 + i * 0.17), 64 * sc, c0, c2, c4, env * 0.86);
        }
        [0.24, 0.5, 0.76].forEach((fx) => H.auraPillar(p, W * fx, H * 0.92, 34 * sc, H * 0.86, t, sc, c2, c3, c4, env * 0.88));
        for (let i = 0; i < 16; i++) {
          const u = (t * 1.3 + i / 16) % 1;
          const lx = cx + Math.cos(u * Math.PI * 2 + i) * 108 * sc;
          const ly = lerp(H * 0.94, H * 0.10, u);
          p.disc(lx, ly, 8 * sc, i % 2 ? c1 : c3, Math.sin(u * Math.PI) * env, true, 0.92);
          p.starFlare(lx, ly, 12 * sc, 12 * sc, c3, c4, Math.sin(u * Math.PI) * env, 0.95);
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.yeonhwa = {
      v1: mkVer("v1", "V1 · 4줄기 S자 천의 비단 & 운해 이불 대개방", "v1 4줄기 천의", "4중 S자 비단 · 운해 이불 성역", "화면을 S자로 수놓는 4줄기 비취·도화 천의 비단과 10겹 구름 이불이 아군을 되살리는 구도.", "#0A1C1B", P1, makeYeonhwaSkills("4줄기 천의", "4 S-curved jade and peach heavenly silk ribbons with 10 glowing cloud blankets", "4줄기 S자 천의 비단과 운해 이불"), R1),
      v2: mkVer("v2", "V2 · 3단 초대형 비취 연꽃 & 64장 도화 토네이도", "v2 3단 연꽃", "3단 초대형 연꽃 · 64꽃잎 회오리", "3단으로 연쇄 만개하는 초대형 비취·도화·황금 연꽃과 64장의 꽃잎 토네이도가 승천하는 구도.", "#0B181A", P2, makeYeonhwaSkills("3단 연꽃 토네이도", "colossal 3-tier blooming jade-gold lotus surrounded by a 64-petal ascending tornado", "3단 초대형 연꽃과 64꽃잎 토네이도"), R2),
      v3: mkVer("v3", "V3 · 천공 옥피리 6겹 음파 & 72줄기 천상의 단비", "v3 72단비 음파", "72줄기 천상 단비 · 6겹 옥피리", "상단 운해에서 72줄기 영롱한 옥빛 단비가 쏟아지며 6겹 옥피리 음파가 아군을 완치하는 구도.", "#081A22", P3, makeYeonhwaSkills("72단비 옥피리", "72 vertical luminous jade rain streaks falling from clouds with 6 flute resonance rings", "72줄기 천상의 단비와 6겹 옥피리 음파"), R3),
      v4: mkVer("v4", "V4 · 운해 커튼 개방 & 16연꽃등 3중 부활 기둥", "v4 16연꽃등 부활", "운해 개방 · 3중 황금 부활기둥", "좌우 운해 커튼이 열리며 3줄기 황금 부활 성광 기둥과 16개의 연꽃등이 하늘로 승천하는 구도.", "#17101C", P4, makeYeonhwaSkills("16연꽃등 부활", "parting sea of clouds unveiling 3 towering golden revival pillars and 16 rising lotus lanterns", "운해 개방과 16연꽃등 3중 부활기둥"), R4),
    };
  })();

  // =========================================================================
  // #07 린 (rin) — 달빛 아래의 사무라이 (초고속 구연섬 처형 개편! 효과 덕지덕지!)
  // =========================================================================
  (function buildRin() {
    const P1 = [
      { hex: "#06080F", name: "흑요 암전", role: "0프레임 암전" },
      { hex: "#D62839", name: "진홍 선혈", role: "지연 폭발·출혈" },
      { hex: "#A8C6FF", name: "은월 강철", role: "거합 칼날 잔상" },
      { hex: "#FF6B81", name: "처형 루비", role: "균열 섬광" },
      { hex: "#FFFFFF", name: "일섬 순백", role: "공간 절단선" },
    ];
    const P2 = [
      { hex: "#160A21", name: "야월 자흑", role: "밤벚꽃 배경" },
      { hex: "#FF9EBE", name: "만개 벚꽃", role: "80장 벚꽃 대폭풍" },
      { hex: "#E62E4D", name: "적월 진홍", role: "두 동강 적월" },
      { hex: "#DCEBFF", name: "은백 검기", role: "초승달 연참" },
      { hex: "#FFFFFF", name: "백열 월광", role: "칼끝 코어" },
    ];
    const P3 = [
      { hex: "#08080A", name: "농묵 먹물", role: "수묵 붓터치 검기" },
      { hex: "#505666", name: "담묵 회색", role: "먹번짐 여운" },
      { hex: "#E02438", name: "주홍 낙관", role: "거대 낙관 도장" },
      { hex: "#F4F0E6", name: "한지 아이보리", role: "수묵 고대비 배경" },
      { hex: "#FFFFFF", name: "비백 순백", role: "붓끝 백선" },
    ];
    const P4 = [
      { hex: "#060F20", name: "호수 심청", role: "거울 수면" },
      { hex: "#7AC6FF", name: "빙월 시안", role: "상단 실제 은월" },
      { hex: "#FF3D5A", name: "수면 적월", role: "하단 반사 적월" },
      { hex: "#C8F0FF", name: "거울 프리즘", role: "빙월 파편 산산조각" },
      { hex: "#FFFFFF", name: "쌍월 순백", role: "X자 교차 코어" },
    ];

    function makeRinSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "발도 3연섬", "단일 45%×3회 초고속 발도 연참", 96, 6, 760,
          `${motKo} 스타일의 눈 깜짝할 새 3연속 발도 연참으로 적을 가릅니다.`,
          ["F1: 칼집 점등", "F2: 1타·2타 초고속 교차", "F3: 3타 치명 발도 작렬", "F4: 진홍·은백 스파크", "F5: 검기 침식", "F6: 찰칵 납도"],
          `2D HD pixel art RPG samurai 3-hit iaido combo VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 razor-fast silver-white katana cuts with crimson sparks, heavy additive pixel bloom`,
          `2D HD 도트 RPG 사무라이 3연섬 스프라이트 시트, 6프레임 96x96px, ${motKo}, 초고속 3연속 발도 참격과 진홍 스파크, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "3섬 -940!" : `-620`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「일섬 연무·5연 거합」", "단일 62%×5회 사방 교차 일섬 + 출혈 2중첩", 128, 8, 980,
          `${motKo} 연출로 적을 5방향에서 초고속으로 꿰뚫는 5연 거합과 붉은 출혈 2중첩을 남깁니다.`,
          ["F1: 거합 정적 응축", "F2: 1~2섬 사선 관통", "F3: 3~4섬 역교차 절단", "F4: 5섬 수평 일섬 작렬!", "F5: 진홍 출혈 2중첩 폭발", "F6: 잔상 검선 침식", "F7: 스파크 비산", "F8: 납도 종결"],
          `2D HD pixel art RPG 5-hit samurai flash-cut VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid criss-crossing white-silver iaijutsu dash cuts erupting in crimson bleed sparks, heavy additive pixel bloom`,
          `2D HD 도트 RPG 사무라이 5연 일섬 스프라이트 시트, 8프레임 128x128px, ${motKo}, 5방향 고속 교차 일섬과 출혈 2중첩 폭발, 가산 픽셀 블룸`,
          multiHitEvents([0.16, 0.28, 0.40, 0.52, 0.66], () => ["ef1"], (i, l) => l ? "5섬 -1,620!" : `-860`, { enemyTag: "출혈×2", enemyTagCls: "cc" })),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「만월 4연 발도참」", "적 앞줄 55%×4회 거대 초승달 연참 + 4타 방어 관통", 160, 8, 1080,
          `${motKo} 구도로 적 앞줄 3명을 4연속 거대 월광 발도참으로 갈라내고 4타에 방어 관통을 꽂습니다.`,
          ["F1: 달빛 검기 전개", "F2: 1타 좌→우 대호 참격", "F3: 2타 우→좌 역회전 베기", "F4: 3타 상하 교차 절단", "F5: 4타 방어 관통 일격!", "F6: 파편·꽃잎 대폭풍", "F7: 노이즈 침식 꼬리", "F8: 달빛 여운"],
          `2D HD pixel art RPG 4-hit wide moonlight katana sweep VFX sprite sheet, 8 frames 160x160px, ${motEn}, 4 sweeping front-row moonlight blade waves culminating in an armor-piercing cleave, heavy additive pixel bloom`,
          `2D HD 도트 RPG 만월 4연 발도참 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 앞줄 4연속 초승달 참격과 4타 방어 관통, 가산 픽셀 블룸`,
          multiHitEvents([0.16, 0.32, 0.48, 0.66], () => FRONT_E, (i, l) => l ? "관통 -1,580!" : `-820`, { enemyTag: "방관타격", enemyTagCls: "gold" })),
        ult: mkSkill("ult", "궁극기", "u", `「월하참·구연섬(九連閃)」 · ${tag}`, "단일 52%×8회 초고속 사방 난무 후 최종 280% 일도양단 (체력 30%↓ 처형 +50%)", 192, 12, 1740,
          `${motKo} 궁극 9연타 사무라이 처형! 8연속 초고속 검무가 표적을 갈기갈기 찢은 뒤 2프레임 흑백 암전 히트스톱과 최종 280% 일도양단으로 완벽 처형합니다.`,
          ["F1: 칠흑 암전 · 월광 각성", "F2: 1~2연섬 초고속 돌파", "F3: 3~4연섬 사방 포위", "F4: 5~6연섬 검기 폭주", "F5: 7~8연섬 극한 난무", "F6: 2프레임 흑백 암전 히트스톱!", "F7: 최종 9섬 280% 일도양단!!", "F8: 화면·달·공간 완전 절단!", "F9: 진홍·벚꽃·수묵·빙월 대폭발", "F10: 차원 균열 확산", "F11: 고요한 파편 낙하", "F12: 찰칵 납도 종결"],
          `2D HD pixel art RPG ultimate 9-hit samurai execution VFX sprite sheet, 12 frames 192x192px, ${motEn}, 8 hyper-fast omnidirectional katana slashes climaxing in a 2-frame black-and-white hitstop screen-splitting 280% execution blast, ultra-crisp additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 9연섬 월하참 처형 스프라이트 시트, 12프레임 192x192px, ${motKo}, 8연속 사방 초고속 검무와 2프레임 흑백 암전 일도양단 280% 처형 폭발, 가산 픽셀 블룸`,
          multiHitEvents([0.12, 0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.68, 0.80], () => ["ef1"], (i, l) => l ? "구연섬 -5,840!!" : `${i + 1}섬 -790`, { enemyTag: "처형+50%", enemyTagCls: "gold" })),
      };
    }

    // V1: 0프레임 흑백 암전 거합 & 공간 일도양단 (직선 거합·공간 균열 계열)
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 78 * sc, c1, c2, c4, 711);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        p.rect(0, 0, W, H, c0, 0.55 * Math.sin(clamp01(t) * Math.PI), false, 0);
        H.pierceCrossFlurry(p, ex, ey, 5, t, sc, 125 * sc, c1, c3, c4, 712);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 4줄기 화면 전폭 횡단 직선 일섬 + 진홍 균열
        const beams = [0, 1, 2, 3].map((i) => ({ t0: 0.08 + i * 0.14, dur: 0.32, x0: i % 2 === 0 ? 0 : W, y0: yF + (i - 1.5) * 16 * sc, x1a: i % 2 === 0 ? W : 0, y1a: yF - (i - 1.5) * 16 * sc, w: 12 + i * 2 }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        if (t > 0.55) H.crackWeb(p, W * 0.5, yF, 8, 120 * sc, (t - 0.55) / 0.45, c1, c3, c4, 713, 1 - (t - 0.55) / 0.45);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 칠흑 암전 → 8연속 초고속 1px 공간 직선 거합 → 2프레임 흑백 임팩트 → 대각 화면 완전 양단 + 진홍 대균열 폭발!
        if (t < 0.78) p.rect(0, 0, W, H, "#04050A", 0.78 * Math.sin(clamp01(t / 0.78) * Math.PI), false, 0);
        H.pierceCrossFlurry(p, ex, ey, 8, clamp01(t / 0.74), sc, 165 * sc, c1, c2, c4, 715);
        if (t >= 0.72 && t < 0.80) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          p.line(0, H * 0.86, W, H * 0.06, c1, 1 - u, 26 * sc, true, 0.92);
          p.line(0, H * 0.86, W, H * 0.06, c4, 1 - u, 6 * sc, true, 1.0);
          H.crackWeb(p, ex, ey, 14, 170 * sc, u, c1, c3, c4, 719, 1 - u);
          p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 68, minSpd: 60 * sc, maxSpd: 210 * sc, colA: c1, colB: c2, colCore: c4, seed: 718 });
        }
        p.flushBloom(0.94);
      },
    };

    // V2: 두 동강 적월 & 80장 벚꽃잎 대폭풍 검무 (호형 초승달·벚꽃 폭풍 계열)
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 50 * sc, 36 * sc, c0, c2, c1, c4, 721);
        H.swirlStorm(p, ex, ey, 18, 65 * sc, t, sc, (x, y, a, al) => M.petal(p, x, y, a, 5 * sc, c1, c4, al), 722);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 5, t, sc, 72 * sc, 52 * sc, c0, c2, c1, c4, 723);
        H.swirlStorm(p, ex, ey, 36, 108 * sc, t, sc, (x, y, a, al, i) => M.petal(p, x, y, a * 2, 6 * sc, i % 3 === 0 ? c2 : c1, c4, al), 724);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 앞줄 4연속 거대 초승달 월광 베기 + 벚꽃 산개
        [0.08, 0.24, 0.40, 0.58].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u <= 0) return;
          const dir = i % 2 === 0 ? 1 : -1;
          p.taperedArcSlash({ cx: W * 0.5, cy: yF + (dir > 0 ? 22 : -22) * sc, rx: 128 * sc, ry: 54 * sc, a0: dir > 0 ? -2.95 : 2.95, a1: dir > 0 ? -0.18 : 0.18, maxThick: (22 + i * 4) * sc, sweep: easeOutQuint(clamp01(u * 2.4)), dissolve: clamp01((u - 0.36) / 0.64), colDark: c0, colMid: i === 3 ? c2 : c3, colHi: c1, colCore: c4, seed: 725 + i });
        });
        H.swirlStorm(p, W * 0.5, yF, 36, 130 * sc, t, sc, (x, y, a, al) => M.petal(p, x, y, a, 5 * sc, c1, c4, al), 726);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 거대 보름달이 8연속 벚꽃 검무에 붉게 물든 뒤 9타에 두 동강 나며 80장 벚꽃 대폭풍!
        const split = t >= 0.74 ? easeOut((t - 0.74) / 0.26) * 38 * sc : 0;
        const moonA = 1 - Math.max(0, t - 0.86) * 7;
        p.disc(ex - split * 0.8, ey - split * 0.5, 68 * sc, t > 0.45 ? c2 : c3, moonA * 0.85, true, 0.9);
        p.disc(ex + split * 0.8, ey + split * 0.5, 54 * sc, c4, moonA * 0.55, true, 0.95);
        H.slashFlurry(p, ex, ey, 8, clamp01(t / 0.76), sc, 118 * sc, 68 * sc, c0, c2, c1, c4, 727);
        H.swirlStorm(p, ex, ey, 80, 165 * sc, t, sc, (x, y, a, al, i) => M.petal(p, x, y, a * 2, (4 + (i % 3) * 2) * sc, i % 3 === 0 ? c2 : c1, c4, al), 728);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          p.line(ex - 150 * sc, ey + 100 * sc, ex + 150 * sc, ey - 100 * sc, c4, 1 - u, 10 * sc, true, 1.0);
        }
        p.flushBloom(0.94);
      },
    };

    // V3: 농묵 수묵화 붓터치 검기 & 주홍 낙관 대폭발 (서예·수묵화 계열)
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        p.rect(0, 0, W, H, c3, 0.22 * Math.sin(clamp01(t) * Math.PI), false, 0);
        H.slashFlurry(p, ex, ey, 3, t, sc, 54 * sc, 36 * sc, c0, c1, c3, c4, 731);
        if (t > 0.48) p.rect(ex + 22 * sc, ey + 14 * sc, 14 * sc, 14 * sc, c2, 1 - (t - 0.48) / 0.52, true, 0.85);
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        p.rect(0, 0, W, H, c3, 0.28 * Math.sin(clamp01(t) * Math.PI), false, 0);
        // 5연속 굵은 농묵 붓글씨 획 + 붉은 먹물 비산
        for (let i = 0; i < 5; i++) {
          const u = clamp01((t - i * 0.11) / 0.42);
          if (u <= 0) continue;
          const a = (i * 0.65) - 1.2;
          const x0 = ex - Math.cos(a) * 95 * sc, y0 = ey - Math.sin(a) * 65 * sc;
          const x1 = lerp(x0, ex + Math.cos(a) * 95 * sc, easeOutQuint(clamp01(u * 2.2)));
          const y1 = lerp(y0, ey + Math.sin(a) * 65 * sc, easeOutQuint(clamp01(u * 2.2)));
          p.line(x0, y0, x1, y1, c0, 1 - u * 0.5, Math.max(8, 16 * sc * (1 - u * 0.4)), false, 0);
          p.line(x0, y0, x1, y1, c4, 1 - u, 2, true, 0.9);
          if (u > 0.35) p.disc(x1, y1, 7 * sc * (1 - u), c2, 1 - u, true, 0.85);
        }
        p.flushBloom(0.86);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        p.rect(0, 0, W, H, c3, 0.25 * Math.sin(clamp01(t) * Math.PI), false, 0);
        // 4연속 수묵 먹물 폭포 붓터치 + 주홍 도장 3연타
        [0.2, 0.5, 0.8].forEach((fx, i) => {
          const u = clamp01((t - i * 0.14) / 0.58);
          if (u <= 0) return;
          p.organicBurst({ cx: W * fx, cy: yF, progress: u, scale: 42 * sc, clusters: 10, colSmoke: c0, colDark: c1, colMid: c0, colHi: c2, colCore: c4, seed: 733 + i });
          p.rect(W * fx - 12 * sc, yF - 12 * sc, 24 * sc, 24 * sc, c2, (1 - u) * 0.9, true, 0.9);
        });
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 한지 배경 전개 → 8연속 거친 농묵 서예 붓터치 검무 → 2프레임 임팩트 → 초대형 주홍 사각 낙관 쾅! + 먹물 대폭발!
        p.rect(0, 0, W, H, c3, 0.34 * Math.sin(clamp01(t) * Math.PI), false, 0);
        H.slashFlurry(p, ex, ey, 8, clamp01(t / 0.76), sc, 125 * sc, 72 * sc, c0, c1, c3, c4, 735);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          const sz = 68 * sc * (1.35 - 0.35 * easeOutQuint(clamp01(u * 3)));
          p.rect(ex - sz * 0.5, ey - sz * 0.5, sz, sz, c2, 1 - u * 0.6, true, 0.95);
          p.rect(ex - sz * 0.38, ey - sz * 0.38, sz * 0.76, sz * 0.76, c0, (1 - u * 0.6) * 0.85, false, 0);
          p.line(ex - sz * 0.28, ey, ex + sz * 0.28, ey, c2, 1 - u * 0.5, 4, true, 0.9);
          p.line(ex, ey - sz * 0.28, ex, ey + sz * 0.28, c2, 1 - u * 0.5, 4, true, 0.9);
          p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 60, minSpd: 50 * sc, maxSpd: 190 * sc, colA: c2, colB: c0, colCore: c4, seed: 739 });
        }
        p.flushBloom(0.9);
      },
    };

    // V4: 거울 호수 쌍월 반사 & 빙월 프리즘 X자 월하참 (거울·프리즘·쌍월 계열)
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u > 0) H.prismShatter(p, ex, ey, 16, u, 54 * sc, sc, i % 2 ? c2 : c1, c3, c4, 741 + i);
        });
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 5연속 거울 반사 대칭 검기 (위·아래 동시 교차!)
        H.orbitalStrike(p, ex, ey, 5, 84 * sc, 54 * sc, t, sc, (ox, oy, a, al, i) => p.starFlare(ox, oy, 12 * sc, 12 * sc, i % 2 ? c2 : c1, c4, al, 0.95), c1, c4, 742);
        H.prismShatter(p, ex, ey, 28, t, 88 * sc, sc, c1, c2, c4, 743);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 호수 수면선 위아래 대칭 빙월·적월 4연 교차
        p.line(0, yF, W, yF, c3, env, 2, true, 0.9);
        [0.10, 0.30, 0.50, 0.68].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u <= 0) return;
          const s = 128 * sc * easeOutQuint(u);
          p.line(W * 0.5 - s, yF - 34 * sc, W * 0.5 + s, yF + 34 * sc, c1, 1 - u, 8 * sc, true, 0.9);
          p.line(W * 0.5 - s, yF + 34 * sc, W * 0.5 + s, yF - 34 * sc, c2, 1 - u, 8 * sc, true, 0.9);
        });
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 수평 거울 수면선 + 상단 빙월 / 하단 반사 적월 + 8연속 상하 대칭 검기 → 2프레임 임팩트 → 거울 세계 전면 대파쇄!
        p.line(0, ey + 28 * sc, W, ey + 28 * sc, c3, env, 2.5, true, 0.9);
        p.disc(ex, ey - 28 * sc, 42 * sc, c1, env * 0.85, true, 0.9);
        p.disc(ex, ey + 84 * sc, 42 * sc, c2, env * 0.85, true, 0.9);
        H.beamBarrage(p, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
          t0: 0.08 + i * 0.08, dur: 0.26,
          x0: i % 2 === 0 ? ex - 135 * sc : ex + 135 * sc, y0: i % 2 === 0 ? ey - 60 * sc : ey + 90 * sc,
          x1a: i % 2 === 0 ? ex + 135 * sc : ex - 135 * sc, y1a: i % 2 === 0 ? ey + 90 * sc : ey - 60 * sc, w: 12,
        })), t, sc, c1, c2, c4);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          H.prismShatter(p, ex, ey, 72, u, 175 * sc, sc, c1, c2, c4, 749);
          H.crackWeb(p, ex, ey, 12, 165 * sc, u, c1, c3, c4, 748, 1 - u);
        }
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.rin = {
      v1: mkVer("v1", "V1 · 0프레임 흑백 암전 거합 & 공간 일도양단", "v1 흑백 일도양단", "암전 8연 거합 · 대각 공간양단", "칠흑 암전 속 8연속 초고속 공간 직선 거합 뒤 2프레임 히트스톱으로 화면을 완벽 양단하는 구도.", "#080A12", P1, makeRinSkills("흑백 일도양단", "pitch-black 8-hit omnidirectional flash cuts climaxing in a 2-frame impact screen-splitting crimson execution", "흑백 암전 8연 거합과 공간 일도양단"), R1),
      v2: mkVer("v2", "V2 · 두 동강 적월 & 80장 벚꽃 대폭풍 검무", "v2 적월 80벚꽃", "붉은 달 양단 · 80장 벚꽃폭풍", "8연속 월광 검무에 붉게 물든 보름달이 9타에 두 동강 나며 80장의 벚꽃 폭풍이 휘몰아치는 구도.", "#140B1C", P2, makeRinSkills("적월 80벚꽃", "giant crimson moon cleaved in two after 8 crescent slashes amid an 80-petal sakura storm", "두 동강 적월과 80장 벚꽃 대폭풍"), R2),
      v3: mkVer("v3", "V3 · 농묵 수묵화 8연 붓터치 & 주홍 낙관 대폭발", "v3 수묵 낙관", "한지 농묵 8연참 · 주홍 도장", "한지빛 화선지 위를 찢는 8연속 거친 농묵 서예 검기와 최후에 쾅 찍히는 거대 주홍 낙관 스탬프.", "#101116", P3, makeRinSkills("수묵 8연참 낙관", "8 aggressive black sumi-e ink brush slashes on hanji paper finished by a giant glowing crimson hanko seal", "수묵화 8연 붓터치와 주홍 낙관"), R3),
      v4: mkVer("v4", "V4 · 거울 호수 쌍월 반사 & 빙월 프리즘 대파쇄", "v4 거울 쌍월", "빙월·적월 반사 · 72프리즘 파쇄", "거울 호수 위 빙월과 아래 반사 적월 사이 8연 대칭 검기 후 72조각 거울 세계가 산산조각나는 구도.", "#070F1E", P4, makeRinSkills("거울 쌍월 파쇄", "mirrored ice-moon and crimson-moon lake horizon sliced 8 times before shattering into 72 crystal shards", "거울 호수 쌍월과 72프리즘 파쇄"), R4),
    };
  })();

  // =========================================================================
  // #08 세아 (sea) — 숲을 지키는 엘프 궁수 (10연 화살 폭풍 개편!)
  // =========================================================================
  (function buildSea() {
    const P1 = [
      { hex: "#0E3D29", name: "고목 딥그린", role: "장궁 음영" },
      { hex: "#249E6B", name: "엘프 에메랄드", role: "대장궁·화살줄기" },
      { hex: "#9BF07F", name: "신록 라임", role: "60연 별빛 화살" },
      { hex: "#F7E38B", name: "별빛 골드", role: "화살촉 성광" },
      { hex: "#F6FFF2", name: "햇살 순백", role: "관통 코어" },
    ];
    const P2 = [
      { hex: "#0B3324", name: "심림 녹음", role: "회오리 외곽" },
      { hex: "#2FD48B", name: "정령 바람", role: "수직 돌풍 기둥" },
      { hex: "#B5FF8C", name: "잎새 라임", role: "64잎새 칼날" },
      { hex: "#62F2D2", name: "바람 베일", role: "풍압 기류" },
      { hex: "#FFFFFF", name: "돌풍 순백", role: "중심 코어" },
    ];
    const P3 = [
      { hex: "#092B33", name: "저격 심청", role: "레이저 그림자" },
      { hex: "#20E09A", name: "록온 에메랄드", role: "다연장 레이저포" },
      { hex: "#FFE270", name: "표식 골드", role: "6인 표식 조준경" },
      { hex: "#8CFCD0", name: "정밀 민트", role: "반사 성광" },
      { hex: "#FFFFFF", name: "스나이프 순백", role: "저격 코어" },
    ];
    const P4 = [
      { hex: "#2E2012", name: "세계수 우드", role: "7줄기 거목 가지" },
      { hex: "#38C276", name: "거목 에메랄드", role: "정령수 잎관" },
      { hex: "#FFE066", name: "심판 꽃가루", role: "황금 천벌 광선" },
      { hex: "#B4FF7A", name: "생명 라임", role: "정령 씨앗 궤도" },
      { hex: "#FFFDF0", name: "성수 순백", role: "심판 코어" },
    ];

    function makeSeaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "속사 3연시", "뒷줄 우선 45%×3회 초고속 바람 화살 연사", 96, 6, 760,
          `${motKo} 스타일로 적 뒷줄을 향해 눈 깜짝할 새 3연속 바람 화살을 꽂아 넣습니다.`,
          ["F1: 시위 고속 장전", "F2: 1~2시 뒷줄 관통", "F3: 3시 치명 별빛 폭발", "F4: 라임 풍압 스파크", "F5: 나뭇잎 비산", "F6: 잔광"],
          `2D HD pixel art RPG elf archer 3-shot rapid fire VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid emerald-gold starlight arrows piercing backline enemy, additive pixel bloom`,
          `2D HD 도트 RPG 엘프 궁수 속사 3연시 스프라이트 시트, 6프레임 96x96px, ${motKo}, 뒷줄 우선 3연속 바람 화살 관통, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["eb1"], (i, l) => l ? "3연시 -840!" : `-540`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「오연성사(五連星射)」", "단일 대상 58%×5회 별빛 화살 집중 관통 + 표식", 128, 8, 980,
          `${motKo} 연출로 한 명의 표적에게 5발의 별빛 화살을 연속 집중 사격해 표식을 각인합니다.`,
          ["F1: 별빛 시위 극한 당김", "F2: 1~2연시 명중", "F3: 3~4연시 각도 변주 관통", "F4: 5연시 치명 성광 작렬!", "F5: 황금 표식 각인", "F6: 라임 스파크 폭주", "F7: 잎새 회오리", "F8: 잔향 소멸"],
          `2D HD pixel art RPG 5-arrow starlight barrage VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid consecutive starlight-emerald arrows piercing one enemy leaving a golden mark, additive pixel bloom`,
          `2D HD 도트 RPG 오연성사 5연발 스프라이트 시트, 8프레임 128x128px, ${motKo}, 단일 대상 5연속 별빛 화살 집중 관통과 표식 각인, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.64], () => ["ef1"], (i, l) => l ? "5성사 -1,460!" : `-780`, { enemyTag: "표식3T", enemyTagCls: "gold" })),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「폭풍 화살비·8연 사격」", "랜덤 적 42%×8회 바람 화살 폭격", 160, 8, 1140,
          `${motKo} 구도로 적 진영 전역에 8발의 바람 화살비가 무자비하게 쏟아집니다.`,
          ["F1: 상공 풍압 개방", "F2: 1~2발 사선 폭격", "F3: 3~4발 교차 강타", "F4: 5~6발 연쇄 착탄", "F5: 7~8발 치명 마무리!", "F6: 전장 잎새 산개", "F7: 별빛 잔상", "F8: 산들바람 복귀"],
          `2D HD pixel art RPG 8-hit storm arrow rain VFX sprite sheet, 8 frames 160x160px, ${motEn}, 8 staggered emerald wind arrows raining down across random enemies with leaf shockwaves, additive pixel bloom`,
          `2D HD 도트 RPG 폭풍 8연 화살비 스프라이트 시트, 8프레임 160x160px, ${motKo}, 랜덤 8회 바람 화살 폭격과 잎새 충격파, 가산 픽셀 블룸`,
          multiHitEvents([0.12, 0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.70], (i) => [ALL_E[i % 6]], (i, l) => l ? "8연사 -1,080!" : `-580`)),
        ult: mkSkill("ult", "궁극기", "u", `「숲의 심판·성수 10연 화살 폭풍」 · ${tag}`, "적 전체 32%×9회 초고밀도 폭격 후 최종 180% 성수 광선 화살 + 표식 3턴", 192, 12, 1740,
          `${motKo} 궁극 10연타 엘프 궁수 대심판! 9연속 초고밀도 화살 폭격과 2프레임 임팩트 뒤 최종 180% 거대 세계수 광선 화살로 전장을 관통합니다.`,
          ["F1: 숲의 성력 극한 각성!", "F2: 1~3연 화살 폭풍 개시", "F3: 4~6연 전장 융단폭격", "F4: 7~9연 극한 연사!", "F5: 최종 거대 성수 화살 장전", "F6: 2프레임 흑백 임팩트!", "F7: 최종 10타 180% 성수 광선 관통!!", "F8: 적 전체 표식 3턴 각인", "F9: 60화살·잎새·꽃가루 대폭주", "F10: 바람 충격파 확산", "F11: 별빛 잔광 부유", "F12: 숲의 정적 복귀"],
          `2D HD pixel art RPG ultimate 10-hit forest judgment VFX sprite sheet, 12 frames 192x192px, ${motEn}, 9-wave starlight arrow storm followed by an impact-frame 180% colossal world-tree beam arrow marking all foes, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 10연타 숲의 심판 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 9연속 화살 폭풍과 2프레임 임팩트 후 최종 180% 성수 광선 화살, 가산 픽셀 블룸`,
          multiHitEvents([0.10, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.59, 0.66, 0.79], () => ALL_E, (i, l) => l ? "성수심판 -4,120!!" : `화살 -520`, { enemyTag: "표식3T", enemyTagCls: "gold" })),
      };
    }

    // V1: 세계수 대장궁 & 60연 사선 별빛 화살비
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.32 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-24, 0, 24].forEach((ox, i) => {
          const u = clamp01((t - i * 0.15) / 0.48);
          if (u <= 0) return;
          const k = easeOutQuint(clamp01(u * 1.9));
          M.arrow(p, ex + ox * sc, lerp(ey + 115 * sc, ey, Math.max(0, k - 0.4)), ex, lerp(ey + 115 * sc, ey, k), c1, i === 2 ? c3 : c2, c4, sc, 1 - u * 0.6);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-48, -24, 0, 24, 48].forEach((ox, i) => {
          const u = clamp01((t - i * 0.10) / 0.46);
          if (u <= 0) return;
          const k = easeOutQuint(clamp01(u * 1.9));
          M.arrow(p, ex + ox * sc, lerp(ey + 125 * sc, ey, Math.max(0, k - 0.38)), ex, lerp(ey + 125 * sc, ey, k), c1, i % 2 ? c3 : c2, c4, sc * 1.1, 1 - u * 0.6);
          if (u > 0.35) p.starFlare(ex, ey, 26 * sc * (1 - u), 26 * sc * (1 - u), c3, c4, 1 - u, 0.95);
        });
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.barrageRain(p, 24, t, W * 0.08, W * 0.92, o && o.soloSprite ? H * 0.2 : H * 0.10, o && o.soloSprite ? H * 0.8 : H * 0.34, -56, sc,
          (x, y, sx, sy) => M.arrow(p, sx, sy, x, y, c1, c2, c4, sc, 0.95),
          (tx, ty, u) => M.ringPts(p, tx, ty, 24 * sc * u, 10 * sc * u, c3, 1 - u, 18, 2, true, 0.9), 813);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 거대 세계수 대장궁 + 60발 사선 별빛 화살 융단폭격 + 2프레임 임팩트 후 초대형 성수 거대화살 관통!
        H.barrageRain(p, 60, clamp01(t / 0.82), W * 0.05, W * 0.95, o && o.soloSprite ? H * 0.16 : H * 0.08, o && o.soloSprite ? H * 0.82 : H * 0.36, -64, sc,
          (x, y, sx, sy, k, i) => M.arrow(p, sx, sy, x, y, c1, i % 2 ? c3 : c2, c4, sc * 0.95, 0.95),
          (tx, ty, u) => p.starFlare(tx, ty, 18 * sc * (1 - u), 18 * sc * (1 - u), c3, c4, 1 - u, 0.95), 815);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          H.beamBarrage(p, [{ t0: 0, dur: 1, x0: cx - 80 * sc, y0: -20, x1a: cx + 40 * sc, y1a: H * 0.95, w: 34 }], u, sc, c1, c3, c4);
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 64, minSpd: 55 * sc, maxSpd: 195 * sc, colA: c2, colB: c3, colCore: c4, seed: 819 });
        }
        p.flushBloom(0.92);
      },
    };

    // V2: 초대형 정령 바람 토네이도 & 64장 잎새 칼날 회오리
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 42 * sc, 28 * sc, c0, c1, c2, c4, 821);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.swirlStorm(p, ex, ey, 36, 86 * sc, t, sc, (x, y, a, al, i) => M.petal(p, x, y, a, 6 * sc, i % 2 ? c2 : c3, c4, al), 822);
        H.slashFlurry(p, ex, ey, 5, t, sc, 64 * sc, 42 * sc, c0, c1, c2, c4, 823);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.5 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 좌·중·우 3개의 미니 회오리 이동 타격
        [0.2, 0.5, 0.8].forEach((fx, i) => {
          const cx = W * fx + Math.sin(t * 10 + i) * 24 * sc;
          for (let r = 0; r < 14; r++) {
            const u = r / 13;
            M.ringPts(p, cx, ey + 36 * sc - u * 72 * sc, (10 + u * 28) * sc, (4 + u * 10) * sc, r % 2 ? c2 : c1, Math.sin(clamp01(t) * Math.PI), 16, 2, true, 0.85);
          }
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 수직 정령 바람 토네이도 + 64장 잎새 칼날 회오리 + 2프레임 임팩트 후 전 화면 풍압 대폭발!
        H.screenSpeedlines(p, cx, ey, 32, c3, c4, env * 0.7, "radial");
        for (let row = 0; row < 32; row++) {
          const u = row / 31;
          const y = lerp(ey + 80 * sc, ey - 115 * sc, u);
          const rx = (22 + u * 114) * sc * env;
          M.ringPts(p, cx + Math.sin(u * 8 - t * 22) * 18 * sc, y, rx, rx * 0.24, row % 3 === 0 ? c3 : row % 2 ? c1 : c2, env * 0.88, 28, 2.5, true, 0.85);
        }
        H.swirlStorm(p, cx, ey, 64, 152 * sc, t, sc, (x, y, a, al, i) => M.petal(p, x, y, a * 2, (5 + (i % 3) * 2) * sc, i % 2 ? c2 : c3, c4, al), 825);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx, cy: ey, progress: (t - 0.75) / 0.25, scale: 118 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 829 });
        p.flushBloom(0.92);
      },
    };

    // V3: 6인 표식 위성 록온 & 에메랄드 레이저 다연장 저격
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.36 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: i * 0.18, dur: 0.34, x0: W * (0.25 + i * 0.25), y0: H * 0.88, x1a: ex, y1a: ey, w: 9 })), t, sc, c1, c3, c4);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.ringPts(p, ex, ey, 34 * sc, 34 * sc, c2, env, 28, 2.5, true, 0.9);
        p.line(ex - 44 * sc, ey, ex + 44 * sc, ey, c2, env, 1.5, true, 0.9);
        p.line(ex, ey - 44 * sc, ex, ey + 44 * sc, c2, env, 1.5, true, 0.9);
        H.beamBarrage(p, [0, 1, 2, 3, 4].map((i) => ({ t0: 0.08 + i * 0.11, dur: 0.30, x0: W * (0.1 + i * 0.2), y0: H * 0.92, x1a: ex, y1a: ey, w: 10 })), t, sc, c1, c2, c4);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const pts = o && o.soloSprite
          ? [[0.2, 0.26], [0.8, 0.26], [0.5, 0.48], [0.2, 0.72], [0.8, 0.72], [0.34, 0.38], [0.66, 0.62], [0.5, 0.22]]
          : [[0.2, 0.18], [0.8, 0.18], [0.5, 0.28], [0.2, 0.30], [0.8, 0.30], [0.5, 0.18], [0.22, 0.24], [0.78, 0.24]];
        H.beamBarrage(p, pts.map(([fx, fy], i) => ({ t0: i * 0.08, dur: 0.28, x0: W * 0.5, y0: H * 0.92, x1a: W * fx, y1a: H * fy, w: 9 })), t, sc, c1, c3, c4);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        const spots = o && o.soloSprite
          ? [[0.22, 0.32], [0.5, 0.28], [0.78, 0.32], [0.22, 0.68], [0.5, 0.72], [0.78, 0.68]]
          : [[0.2, 0.16], [0.5, 0.16], [0.8, 0.16], [0.2, 0.30], [0.5, 0.30], [0.8, 0.30]];
        // 6인 전원 위성 십자 록온 → 9연속 정밀 레이저 폭격 → 2프레임 임팩트 → 6인 동시 표식 프리즘 폭파!
        spots.forEach(([fx, fy]) => {
          const tx = W * fx, ty = H * fy, lr = lerp(34, 16, easeOut(clamp01(t * 2))) * sc;
          M.ringPts(p, tx, ty, lr, lr, c2, env, 24, 2, true, 0.9);
          p.line(tx - lr * 1.3, ty, tx + lr * 1.3, ty, c2, env, 1, true, 0.85);
          p.line(tx, ty - lr * 1.3, tx, ty + lr * 1.3, c2, env, 1, true, 0.85);
        });
        const beams = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const [fx, fy] = spots[i % 6];
          return { t0: 0.08 + i * 0.07, dur: 0.24, x0: W * (0.1 + (i % 5) * 0.2), y0: H * 0.94, x1a: W * fx, y1a: H * fy, w: 12 };
        });
        H.beamBarrage(p, beams, t, sc, c1, c3, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) spots.forEach(([fx, fy], i) => H.prismShatter(p, W * fx, H * fy, 16, (t - 0.75) / 0.25, 62 * sc, sc, c1, c2, c4, 839 + i));
        p.flushBloom(0.94);
      },
    };

    // V4: 세계수 거목 개화 & 황금 꽃가루 천벌 광선
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.42 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 3, 44 * sc, 24 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 9 * sc, 9 * sc, c2, c4, al, 0.95), c1, c4, 841);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 5, 76 * sc, 36 * sc, t, sc, (ox, oy, a, al) => { p.disc(ox, oy, 7 * sc, c1, al, true, 0.9); p.starFlare(ox, oy, 11 * sc, 11 * sc, c2, c4, al, 0.95); }, c2, c4, 842);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.5 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 8개의 정령 씨앗 연쇄 폭파 + 덩굴 체인
        const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [W * (0.14 + (i % 4) * 0.24), ey + (i < 4 ? -16 : 20) * sc]);
        H.chainArc(p, pts, t, 3 * sc, c1, c2, c4, 843);
        H.cascadeDetonations(p, pts, t, 26 * sc, c0, c1, c3, c2, c4, 844);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        const grow = easeOut(clamp01(t / 0.50));
        // 7줄기 세계수 거목 가지 개화 + 72개 황금 꽃가루 천벌 비 + 2프레임 임팩트 후 초대형 황금 성수 빛기둥!
        for (let b = 0; b < 7; b++) {
          const x0 = W * (0.08 + b * 0.14), x1 = W * (0.14 + b * 0.12) + Math.sin(b * 2.2) * 28 * sc;
          const y1 = lerp(ey + 74 * sc, ey - 84 * sc, grow);
          p.line(x0, ey + 78 * sc, x1, y1, c0, env * 0.95, 7 * sc, false, 0);
          p.line(x0, ey + 78 * sc, x1, y1, c1, env * 0.9, 3.5 * sc, true, 0.85);
          if (grow > 0.35) p.disc(x1, y1, 22 * sc * grow, c1, env * 0.72, true, 0.8);
        }
        for (let i = 0; i < 72; i++) {
          const pu = (t * 1.6 + hash1(i * 13.7)) % 1;
          const px = W * (0.04 + hash1(i * 31.3) * 0.92) + Math.sin(pu * 9 + i) * 14 * sc;
          const py = lerp(ey - 95 * sc, ey + 82 * sc, pu);
          p.starFlare(px, py, (3 + hash1(i * 7.7) * 5) * sc, (3 + hash1(i * 7.7) * 5) * sc, i % 2 ? c2 : c3, c4, env, 0.95);
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) H.auraPillar(p, cx, ey + 75 * sc, 134 * sc, 210 * sc, t, sc, c1, c2, c4, 1 - (t - 0.74) / 0.26);
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.sea = {
      v1: mkVer("v1", "V1 · 세계수 대장궁 & 60연 별빛 화살비 폭풍", "v1 60연 화살비", "60발 사선 화살 · 성수 거대화살", "60발의 사선 별빛 화살이 적 진영을 융단폭격한 뒤 초대형 성수 광선 화살이 전장을 꿰뚫는 구도.", "#071A14", P1, makeSeaSkills("60연 화살비", "60 diagonal starlight arrows carpeting enemies before a giant world-tree beam arrow pierces through", "60연 별빛 화살비와 성수 거대화살"), R1),
      v2: mkVer("v2", "V2 · 초대형 정령 바람 토네이도 & 64잎새 칼날", "v2 64잎새 돌풍", "수직 대토네이도 · 64잎새 회오리", "적 진영을 집어삼키는 초대형 수직 정령 토네이도와 64장의 발광 잎새 칼날이 폭발하는 구도.", "#0A1F18", P2, makeSeaSkills("64잎새 토네이도", "towering emerald spirit tornado whipping 64 glowing leaf blades before detonating", "초대형 정령 토네이도와 64잎새 칼날"), R2),
      v3: mkVer("v3", "V3 · 6인 표식 위성 록온 & 9연 에메랄드 레이저", "v3 9연 레이저저격", "6인 십자 록온 · 9연 레이저포", "적 6인 전원에게 황금 위성 조준경을 록온한 뒤 9연속 에메랄드 레이저 저격과 프리즘 폭파를 꽂는 구도.", "#06181E", P3, makeSeaSkills("9연 레이저 저격", "6 glowing target reticles bombarded by 9 precision emerald sniper lasers and crystal detonations", "6인 록온과 9연 에메랄드 레이저"), R3),
      v4: mkVer("v4", "V4 · 7줄기 세계수 거목 개화 & 황금 꽃가루 천벌", "v4 세계수 천벌", "7줄기 거목 개화 · 72꽃가루 기둥", "전장을 덮는 7줄기 세계수 거목 가지가 개화하며 72개 황금 꽃가루와 성수 오라 기둥이 솟구치는 구도.", "#121B0D", P4, makeSeaSkills("세계수 천벌", "7 towering world-tree branches blooming overhead raining 72 golden pollen flares into a pillar", "7줄기 세계수 거목과 황금 꽃가루 천벌"), R4),
    };
  })();
})();
