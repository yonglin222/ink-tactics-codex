(function () {
  // =========================================================================
  // ★ PRO v3 OVERHAUL PACK #13~#16: 하나(hana), 미유(miyu), 마리(mari), 지우(jiwoo)
  // - 기존 단타 스킬 전면 개편 (다단 콘서트·바캉스 파동·9연 돌고래·8연 대도서관!)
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
  // #13 하나 (hana) — 무대 위의 아이돌 (7연 앙코르 대축포 개편!)
  // =========================================================================
  (function buildHana() {
    const P1 = [
      { hex: "#261024", name: "스테이지 암전", role: "무대 배경" },
      { hex: "#FF5E9F", name: "아이돌 핑크", role: "스포트라이트·하트" },
      { hex: "#FFE07A", name: "센터 골드", role: "피날레 별빛" },
      { hex: "#FFA8E2", name: "트윈테일 로즈", role: "하이라이트" },
      { hex: "#FFF8FB", name: "스포트 순백", role: "조명 코어" },
    ];
    const P2 = [
      { hex: "#200E2B", name: "객석 퍼플", role: "공연장 어둠" },
      { hex: "#FF4F9A", name: "응원봉 핑크", role: "36개 파도타기 응원봉" },
      { hex: "#FFD966", name: "앙코르 옐로", role: "행동 게이지 +450" },
      { hex: "#6CE8FF", name: "에너지 시안", role: "궁극기 에너지 +35" },
      { hex: "#FFFFFF", name: "라이트 순백", role: "응원봉 코어" },
    ];
    const P3 = [
      { hex: "#240E1C", name: "사운드 다크", role: "이퀄라이저 바닥" },
      { hex: "#FF4296", name: "네온 핑크", role: "16밴드 이퀄라이저" },
      { hex: "#FFE270", name: "하모닉 골드", role: "20음표 충격파" },
      { hex: "#C89EFF", name: "코러스 라벤더", role: "음파 파동" },
      { hex: "#FFFFFF", name: "보컬 순백", role: "마이크 코어" },
    ];
    const P4 = [
      { hex: "#260E20", name: "리본 다크", role: "드레스 음영" },
      { hex: "#FF66A6", name: "빅리본 핑크", role: "초대형 리본 매듭" },
      { hex: "#FFE17A", name: "콘페티 골드", role: "72조각 축포" },
      { hex: "#8CE8FF", name: "콘페티 민트", role: "축포 파편" },
      { hex: "#FFFFFF", name: "피날레 순백", role: "축포 코어" },
    ];

    function makeHanaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "윙크 하트 3연샷", "단일 36%×3회 하트 샷 + 최고공 아군 공+12%", 96, 6, 780,
          `${motKo} 스타일의 3연속 핑크 하트 샷으로 적을 때리고 에이스 아군에게 공+12% 버프를 띄웁니다.`,
          ["F1: 마이크 윙크 스파크", "F2: 1~2하트 연사 명중", "F3: 3하트 폭발 작렬", "F4: 에이스 아군 공+12% 점등", "F5: 별빛 파편", "F6: 반짝이 마무리"],
          `2D HD pixel art RPG pop idol 3-hit heart VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid pink heart shots hitting enemy while boosting ace ally attack, additive pixel bloom`,
          `2D HD 도트 RPG 아이돌 윙크 하트 3연샷 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 하트 샷 타격과 최고공 아군 공격 버프, 가산 픽셀 블룸`,
          [...multiHitEvents([0.18, 0.36, 0.54], () => ["ef1"], (i, l) => l ? "3하트 -640!" : `-420`), { at: 0.68, buffAllies: ["af0"], allyPop: "공격 +12%", allyTag: "공+12%", allyTagCls: "buff" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「앙코르 4연 스포트라이트」", "최고공 아군 4연속 가속(행게 +450) + 공+15%", 128, 8, 980,
          `${motKo} 연출로 에이스 아군에게 4연속 스포트라이트 가속을 꽂아 행동 게이지 +450을 당깁니다.`,
          ["F1: 1차 스포트 점등", "F2: 2차 가속 화살표", "F3: 3차 행게 폭주", "F4: 4차 행게 +450 완성!", "F5: 공격 +15% 각인", "F6: 음표 회전 오라", "F7: 핑크·골드 별빛", "F8: 즉시 행동 돌입"],
          `2D HD pixel art RPG 4-pulse idol encore spotlight VFX sprite sheet, 8 frames 128x128px, ${motEn}, 4 cascading pink-gold concert spotlights granting +450 action gauge and +15% attack, additive pixel bloom`,
          `2D HD 도트 RPG 앙코르 4연 스포트라이트 스프라이트 시트, 8프레임 128x128px, ${motKo}, 최고공 아군 4연속 가속 행게 +450과 공+15%, 가산 픽셀 블룸`,
          [{ at: 0.18, buffAllies: ["af0"], allyPop: "행게 +150" }, { at: 0.38, buffAllies: ["af0"], allyPop: "행게 +300" }, { at: 0.60, buffAllies: ["af0"], allyPop: "행게 +450! 공↑", allyTag: "앙코르+450", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「응원봉 5연 파도타기」", "아군 전체 공+25% + 적 앞줄 35%×4회 음파 파동", 160, 8, 1080,
          `${motKo} 구도로 아군 전체에 공+25% 응원 물결을 일으키고 적 앞줄에 4연속 음파 충격을 날립니다.`,
          ["F1: 응원봉 일제 점등", "F2: 아군 전체 공+25% 파도", "F3: 적 앞줄 1~2연 음파 충격", "F4: 적 앞줄 3~4연 피날레 음파!", "F5: 하트·별빛 상승", "F6: 황금 음파 확산", "F7: 콘페티 반짝임", "F8: 환호 잔광"],
          `2D HD pixel art RPG glowstick party wave & 4-hit sonic VFX sprite sheet, 8 frames 160x160px, ${motEn}, pink-gold glowstick wave buffing allies +25% attack while blasting front enemies with 4 sonic waves, additive pixel bloom`,
          `2D HD 도트 RPG 응원봉 5연 파도타기 스프라이트 시트, 8프레임 160x160px, ${motKo}, 아군 전체 공+25%와 적 앞줄 4연속 음파 타격, 가산 픽셀 블룸`,
          [{ at: 0.18, buffAllies: ALL_A, allyPop: "공격 +25%!", allyTag: "공+25% 2T", allyTagCls: "buff" }, ...multiHitEvents([0.28, 0.42, 0.56, 0.70], () => FRONT_E, (i, l) => l ? "음파 -740!" : `-480`)]),
        ult: mkSkill("ult", "궁극기", "u", `「라이브 피날레·7연 앙코르 대축포」 · ${tag}`, "아군 전체 5연속 에너지 충전(총 +35) + 공+20%(3R) + 적 전체 38%×4회 축포 타격", 192, 12, 1700,
          `${motKo} 궁극 라이브 대피날레! 아군 전원에게 5연속 궁극기 에너지(+35)와 공+20%를 주입하며 적 전체에 4연속 무대 대축포를 터뜨립니다.`,
          ["F1: 라이브 피날레 카운트!", "F2: 아군 에너지 1~2차 충전", "F3: 적 전체 1~2연 축포 작렬", "F4: 아군 에너지 3~4차 폭주", "F5: 적 전체 3~4연 대축포!", "F6: 피날레 클라이맥스 섬광!", "F7: 아군 전체 에너지 +35 · 공+20%!", "F8: 핑크·골드 하트·콘페티 대폭풍", "F9: 전 무대 음표·별빛 파동", "F10: 황금 링 확산", "F11: 반짝이는 무대 가루", "F12: 센터 피날레 완성"],
          `2D HD pixel art RPG ultimate concert finale 7-stage VFX sprite sheet, 12 frames 192x192px, ${motEn}, dazzling pink-gold concert finale firing 4 stage firework bursts at all enemies while pumping +35 energy and +20% attack across allies, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 라이브 피날레 대축포 스프라이트 시트, 12프레임 192x192px, ${motKo}, 아군 전체 에너지 +35·공+20%와 적 전체 4연속 피날레 대축포, 가산 픽셀 블룸`,
          [
            { at: 0.16, buffAllies: ALL_A, allyPop: "에너지 +10" },
            ...multiHitEvents([0.24, 0.38, 0.52, 0.68], () => ALL_E, (i, l) => l ? "축포 -1,240!" : `-580`),
            { at: 0.78, shake: "sm", buffAllies: ALL_A, allyPop: "에너지+35 공+20%!", allyTag: "피날레 3R", allyTagCls: "gold" },
          ]),
      };
    }

    // V1: 6줄기 무대 스포트라이트 & 초대형 핑크 하트 폭죽
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.42 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-22, 0, 22].forEach((ox, i) => {
          const u = clamp01((t - i * 0.14) / 0.44);
          if (u > 0) M.pixelHeart(p, ex + ox * sc, lerp(ey + 80 * sc, ey, easeOutQuint(u)), 14 * sc, i === 2 ? c2 : c1, c4, 1 - u * 0.7);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        H.beamBarrage(p, [0, 1, 2, 3].map((i) => ({ t0: i * 0.14, dur: 0.40, x0: ax + (i - 1.5) * 45 * sc, y0: 0, x1a: ax, y1a: ay, w: 18 })), t, sc, c1, c2, c4);
        M.pixelHeart(p, ax, ay - 22 * sc, 24 * sc * env, c1, c4, env);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.cascadeDetonations(p, [[W * 0.2, yF], [W * 0.5, yF], [W * 0.8, yF], [W * 0.5, yF - 14 * sc]], t, 34 * sc, c0, c1, c3, c2, c4, 1313);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.5 : H * 0.48;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 6줄기 콘서트 스포트라이트 횡단 스윕 + 4연 핑크 하트 폭죽 + 초대형 중앙 하트 대폭발!
        for (let i = 0; i < 6; i++) {
          const sx = W * (0.04 + i * 0.184);
          p.line(sx, 0, cx + Math.sin(t * 8 + i * 1.1) * 105 * sc, H * 0.92, i % 2 ? c1 : c2, env * 0.45, 22 * sc, true, 0.85);
        }
        [[0.22, 0.24], [0.78, 0.24], [0.24, 0.72], [0.76, 0.72]].forEach(([fx, fy], i) => {
          const u = clamp01((t - 0.12 - i * 0.12) / 0.42);
          if (u > 0) M.pixelHeart(p, W * fx, H * fy, (16 + 26 * easeOut(u)) * sc, i % 2 ? c2 : c1, c4, 1 - u);
        });
        if (t >= 0.66) {
          const u = (t - 0.66) / 0.34;
          M.pixelHeart(p, cx, cy, (24 + 68 * easeOutQuint(u)) * sc, c1, c4, 1 - u);
          p.stretchedSparks({ cx, cy, progress: u, count: 60, minSpd: 45 * sc, maxSpd: 185 * sc, colA: c1, colB: c2, colCore: c4, seed: 1319 });
        }
        p.flushBloom(0.92);
      },
    };

    // V2: 객석 36개 응원봉 파도타기 & 시안 에너지 별빛 샤워
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 56 * sc, c1, c2, c4, 1321);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.56 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        H.auraPillar(p, ax, ay + 24 * sc, 42 * sc, 115 * sc, t, sc, c1, c2, c4, env);
        for (let k = 0; k < 4; k++) {
          const y = ay + 24 * sc - ((t * 2.8 + k * 0.25) % 1) * 90 * sc;
          p.line(ax - 22 * sc, y + 12 * sc, ax, y, c2, env, 3.5, true, 0.95);
          p.line(ax + 22 * sc, y + 12 * sc, ax, y, c2, env, 3.5, true, 0.95);
        }
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.56 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 18; i++) {
          const x = W * (0.06 + (i / 17) * 0.88), sw = Math.sin(t * 16 - i * 0.55) * 16 * sc;
          p.line(x, ay + 36 * sc, x + sw, ay - 12 * sc, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, env, 4.5 * sc, true, 0.92);
          p.starFlare(x + sw, ay - 12 * sc, 7 * sc, 7 * sc, c2, c4, env, 0.95);
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 36개 객석 응원봉 대파도 + 40개 시안 궁극기 에너지 별빛 상승 + 적 진영 4연 별빛 축포!
        for (let i = 0; i < 36; i++) {
          const x = W * (0.03 + (i / 35) * 0.94), wv = Math.sin(t * 18 - i * 0.4);
          const by = H * (0.88 + (i % 2) * 0.06), ty = by - (44 + wv * 16) * sc;
          p.line(x, by, x + wv * 12 * sc, ty, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, env * 0.92, 4 * sc, true, 0.92);
          p.px(x + wv * 12 * sc, ty, c4, env, true, 1.0);
        }
        for (let i = 0; i < 40; i++) {
          const u = (t * 1.6 + hash1(i * 19.3)) % 1;
          p.starFlare(W * (0.05 + hash1(i * 37.1) * 0.9), lerp(H * 0.92, H * 0.14, u), 9 * sc, 9 * sc, i % 2 ? c3 : c2, c4, Math.sin(u * Math.PI) * env, 0.95);
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 16밴드 네온 오디오 이퀄라이저 & 20음표 하모닉 쇼크
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        [0.10, 0.34, 0.58].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.38);
          if (u > 0) { M.ringPts(p, ex, ey, 38 * sc * easeOut(u), 38 * sc * easeOut(u), i % 2 ? c2 : c1, 1 - u, 28, 2.5, true, 0.9); M.musicNote(p, ex + (i - 1) * 20 * sc, ey - u * 24 * sc, sc, c2, c4, 1 - u); }
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.orbitalStrike(p, ax, ay, 4, 48 * sc, 26 * sc, t, sc, (ox, oy, a, al) => M.musicNote(p, ox, oy, sc, c2, c4, al), c1, c4, 1332);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 12; i++) {
          const x = W * (0.08 + (i / 11) * 0.84), h = (24 + Math.abs(Math.sin(t * 18 + i)) * 56) * sc * env;
          p.rect(x - 4 * sc, yF + 26 * sc - h, 8 * sc, h, i % 2 ? c1 : c2, env * 0.88, true, 0.88);
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.62;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 16밴드 네온 오디오 이퀄라이저 스테이지 + 24음표 하모닉 회오리 + 5겹 음파 링!
        const bw = W / 18;
        for (let i = 0; i < 16; i++) {
          const bx = bw * (i + 1), bh = (32 + Math.abs(Math.sin(t * 18 + i * 0.7)) * 124) * sc * env;
          p.rect(bx - bw * 0.36, cy + 68 * sc - bh, bw * 0.72, bh, i % 2 ? c1 : c2, env * 0.88, true, 0.88);
          p.rect(bx - bw * 0.36, cy + 68 * sc - bh - 4 * sc, bw * 0.72, 3 * sc, c4, env, true, 1.0);
        }
        H.swirlStorm(p, cx, cy - 30 * sc, 24, 140 * sc, t, sc, (x, y, a, al, i) => M.musicNote(p, x, y, sc * 1.15, i % 2 ? c2 : c3, c4, al), 1335);
        [0.14, 0.32, 0.50, 0.68].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u > 0) M.ringPts(p, cx, o && o.soloSprite ? H * 0.45 : H * 0.24, 140 * sc * easeOut(u), 54 * sc * easeOut(u), i % 2 ? c1 : c2, 1 - u, 40, 3, true, 0.92);
        });
        p.flushBloom(0.92);
      },
    };

    // V4: 초대형 무대 핑크 리본 & 72조각 콘페티 축포
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.prismShatter(p, ex, ey, 24, t, 64 * sc, sc, c1, c2, c4, 1341);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.ringPts(p, ax - 24 * sc, ay, 24 * sc, 14 * sc, c1, env, 24, 3.5, true, 0.9);
        M.ringPts(p, ax + 24 * sc, ay, 24 * sc, 14 * sc, c1, env, 24, 3.5, true, 0.9);
        H.prismShatter(p, ax, ay, 30, t, 76 * sc, sc, c2, c3, c4, 1342);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.prismShatter(p, W * 0.24, H * 0.45, 24, t, 88 * sc, sc, c1, c2, c4, 1343);
        H.prismShatter(p, W * 0.76, H * 0.45, 24, t, 88 * sc, sc, c2, c3, c4, 1344);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.5 : H * 0.54;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 무대 핑크 리본 매듭 전개 + 좌우 대축포 + 72조각 골드·민트·핑크 콘페티 샤워!
        const w = 124 * sc * easeOut(clamp01(t * 2));
        M.ringPts(p, cx - w * 0.52, cy, w * 0.52, 38 * sc, c1, env, 40, 5.5, true, 0.92);
        M.ringPts(p, cx + w * 0.52, cy, w * 0.52, 38 * sc, c1, env, 40, 5.5, true, 0.92);
        p.disc(cx, cy, 18 * sc, c2, env, true, 0.95);
        p.starFlare(cx, cy, 34 * sc, 34 * sc, c1, c4, env, 1.0);
        for (let i = 0; i < 72; i++) {
          const cu = (t * 1.65 + hash1(i * 13.7)) % 1;
          const px = W * (0.03 + hash1(i * 41.3) * 0.94) + Math.sin(cu * 10 + i) * 16 * sc;
          const py = lerp(H * 0.04, H * 0.96, cu);
          p.rect(px, py, (3 + (i % 4)) * sc, (3 + ((i + 1) % 4)) * sc, i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : c3, env, true, 0.88);
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.hana = {
      v1: mkVer("v1", "V1 · 6줄기 무대 스포트라이트 & 5연 하트 폭죽", "v1 스포트 하트", "6스포트 스윕 · 5연 하트 대폭죽", "6줄기 무대 스포트라이트가 교차 스윕하며 5연속 핑크 하트 폭죽이 터지는 아이돌 피날레 구도.", "#1E0C1B", P1, makeHanaSkills("스포트 하트", "6 sweeping concert spotlights bursting 5 pink heart fireworks across the arena", "6줄기 스포트라이트와 5연 하트 폭죽"), R1),
      v2: mkVer("v2", "V2 · 36개 객석 응원봉 파도 & 40에너지 별빛", "v2 36응원봉 파도", "36응원봉 파도 · 40시안 별빛", "36개의 객석 응원봉이 대파도를 그리며 40개의 시안 궁극기 에너지 별빛이 쏟아져 오르는 구도.", "#1A0D22", P2, makeHanaSkills("36응원봉 파도", "36 cheering concert glowsticks doing a giant wave launching 40 cyan energy stars", "36응원봉 파도와 40에너지 별빛"), R2),
      v3: mkVer("v3", "V3 · 16밴드 네온 이퀄라이저 & 24음표 회오리", "v3 16밴드 음파", "16밴드 오디오바 · 24음표 회오리", "16밴드 네온 이퀄라이저 막대가 춤추며 24개의 발광 음표 회오리와 음파 충격파가 퍼지는 구도.", "#1B0C18", P3, makeHanaSkills("네온 이퀄라이저", "16-band neon pink-gold audio equalizer pulsing with a 24-note harmonic swirl", "16밴드 이퀄라이저와 24음표 회오리"), R3),
      v4: mkVer("v4", "V4 · 초대형 무대 핑크 리본 & 72콘페티 대축포", "v4 빅리본 축포", "초대형 리본 매듭 · 72색종이 샤워", "무대 전폭을 장식하는 초대형 핑크 리본 매듭과 72조각 골드·민트 콘페티가 쏟아지는 구도.", "#200E1E", P4, makeHanaSkills("빅리본 72콘페티", "colossal glowing pink stage ribbon knot unleashing a 72-piece gold and mint confetti shower", "초대형 핑크 리본과 72콘페티 축포"), R4),
    };
  })();

  // =========================================================================
  // #14 미유 (miyu) — 여름 해변의 밝은 휴양객 (6연 바캉스 파라다이스 개편!)
  // =========================================================================
  (function buildMiyu() {
    const P1 = [
      { hex: "#0E2B42", name: "여름 심해", role: "파라솔 그림자" },
      { hex: "#FF8C5A", name: "코랄 비치", role: "파라솔 줄무늬" },
      { hex: "#67C7FF", name: "여름 스카이", role: "청량 하늘 줄무늬" },
      { hex: "#FFE47A", name: "한낮 태양", role: "16줄기 햇살" },
      { hex: "#FFFDF2", name: "선샤인 순백", role: "태양 코어" },
    ];
    const P2 = [
      { hex: "#0A2A3D", name: "풀사이드 블루", role: "물방울 배경" },
      { hex: "#FF7052", name: "비치볼 코랄", role: "5연 도탄 비치볼" },
      { hex: "#6AE0FF", name: "비눗방울 시안", role: "48개 무지개 거품" },
      { hex: "#FFF099", name: "무지개 레몬", role: "거품 반사광" },
      { hex: "#FFFFFF", name: "거품 순백", role: "하이라이트" },
    ];
    const P3 = [
      { hex: "#2A1420", name: "야자수 실루엣", role: "좌우 야자수 잎" },
      { hex: "#FF723B", name: "선셋 오렌지", role: "5겹 석양 파도" },
      { hex: "#FFD269", name: "노을 골드", role: "수평선 석양" },
      { hex: "#FF9EC4", name: "트로피컬 핑크", role: "속도 +25 바람" },
      { hex: "#FFF8EB", name: "석양 순백", role: "수면 반짝임" },
    ];
    const P4 = [
      { hex: "#122938", name: "바닷바람 블루", role: "배경" },
      { hex: "#F2D29B", name: "밀짚 베이지", role: "밀짚모자 궤적" },
      { hex: "#62C8FF", name: "하늘 리본", role: "휘날리는 3중 리본" },
      { hex: "#FFFFFF", name: "선크림 순백", role: "UV 프리즘 버블" },
      { hex: "#FFF8D6", name: "햇살 아이보리", role: "보호막 광택" },
    ];

    function makeMiyuSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "비치 물총 3연사", "단일 36%×3회 물방울 연사 + 최저 체력 아군 보호막", 96, 6, 760,
          `${motKo} 스타일의 청량한 3연발 물총 사격과 동시에 최저 체력 아군에게 투명 보호막을 씌웁니다.`,
          ["F1: 물총 1~2연사 명중", "F2: 3연사 코랄 물보라", "F3: 거품 파편 산개", "F4: 아군 보호막 이동", "F5: 보호막 확정", "F6: 햇살 반짝임"],
          `2D HD pixel art RPG summer beach 3-shot water-gun VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 playful coral-sky water splashes paired with a glowing bubble shield on an ally, additive pixel bloom`,
          `2D HD 도트 RPG 해변 물총 3연사 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 물총 타격과 최저 체력 아군 보호막, 가산 픽셀 블룸`,
          [...multiHitEvents([0.18, 0.36, 0.54], () => ["ef1"], (i, l) => l ? "3연사 -620!" : `-410`), { at: 0.68, buffAllies: ["ab2"], allyPop: "보호막!", shield: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「선크림 4연 UV 정화」", "아군 전체 4연속 디버프 정화 + 저항 +25%", 128, 8, 980,
          `${motKo} 연출로 아군 전원에게 4연속 상쾌한 UV 차단 정화 버블을 씌워 디버프를 벗겨냅니다.`,
          ["F1: 1차 UV 버블 전개", "F2: 2차 디버프 톡톡 해제", "F3: 3차 저항 광택 코팅", "F4: 4차 저항 +25% 완성!", "F5: 햇살 반사 링", "F6: 스카이블루 거품 상승", "F7: 뽀송한 광택", "F8: 상쾌 완료"],
          `2D HD pixel art RPG 4-pulse sunscreen cleanse VFX sprite sheet, 8 frames 128x128px, ${motEn}, 4 waves of sparkling white-sky UV-shield bubbles cleansing debuffs across all allies, additive pixel bloom`,
          `2D HD 도트 RPG 선크림 4연 정화 스프라이트 시트, 8프레임 128x128px, ${motKo}, 아군 전체 4연속 UV 정화와 저항 +25%, 가산 픽셀 블룸`,
          [{ at: 0.22, buffAllies: ALL_A, allyPop: "정화 1차" }, { at: 0.44, buffAllies: ALL_A, allyPop: "정화 2차" }, { at: 0.66, buffAllies: ALL_A, allyPop: "저항 +25%!", allyTag: "UV저항+25%", allyTagCls: "buff" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「파라솔 4겹 그늘 방벽」", "아군 앞줄 받피감 -25% + 적 앞줄 38%×3회 햇빛 반사", 160, 8, 1080,
          `${motKo} 구도로 아군 앞줄에 시원한 파라솔 그늘 방벽을 펼치고 눈부신 햇빛을 적 앞줄에 3회 반사합니다.`,
          ["F1: 해변 파라솔 전개", "F2: 아군 앞줄 받피감 -25%", "F3: 1~2연 햇빛 반사 광선", "F4: 3연 눈부신 섬광 반사!", "F5: 코랄·하늘 방벽 강화", "F6: 바닷바람 리본", "F7: 수면 반짝임", "F8: 그늘 방벽 유지"],
          `2D HD pixel art RPG beach parasol barrier & 3-hit sun-reflect VFX sprite sheet, 8 frames 160x160px, ${motEn}, spinning coral-sky parasol shielding front allies while bouncing 3 bright sunbeams at enemies, additive pixel bloom`,
          `2D HD 도트 RPG 파라솔 그늘 방벽 스프라이트 시트, 8프레임 160x160px, ${motKo}, 아군 앞줄 받피감 -25%와 적 앞줄 3연 햇빛 반사, 가산 픽셀 블룸`,
          [{ at: 0.20, buffAllies: FRONT_A, allyPop: "받피감 -25%", shield: true, allyTag: "받피감25%", allyTagCls: "buff" }, ...multiHitEvents([0.34, 0.50, 0.66], () => FRONT_E, (i, l) => l ? "반사 -780!" : `-510`)]),
        ult: mkSkill("ult", "궁극기", "u", `「여름 휴가·6연 바캉스 파라다이스」 · ${tag}`, "아군 전체 속도 +25 & 120% 보호막 돔 + 적 전체 35%×4회 트로피컬 파도 강타", 192, 12, 1700,
          `${motKo} 궁극 한여름 파라다이스! 아군 전체에 속도 +25와 120% 보호막 돔을 씌우며 적 전체를 4연속 청량한 트로피컬 파도로 쓸어버립니다.`,
          ["F1: 한여름 파라다이스 개방!", "F2: 아군 전체 속도 +25 점화", "F3: 적 전체 1~2연 파도 강타", "F4: 아군 120% 보호막 돔 전개", "F5: 적 전체 3~4연 바캉스 대파도!", "F6: 한낮 태양 클라이맥스!", "F7: 아군 전체 바캉스 풀버프 확정", "F8: 코랄·하늘·노을 최고조", "F9: 48비눗방울·햇살 폭풍", "F10: 바닷바람 리본 궤적", "F11: 반짝이는 수면 빛", "F12: 기분 좋은 바캉스 완료"],
          `2D HD pixel art RPG ultimate summer paradise 6-stage VFX sprite sheet, 12 frames 192x192px, ${motEn}, radiant beach paradise granting +25 speed and 120% bubble shields to allies while crashing 4 tropical waves across enemies, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 여름 휴가 파라다이스 스프라이트 시트, 12프레임 192x192px, ${motKo}, 아군 전체 속도 +25·120% 보호막과 적 전체 4연속 트로피컬 파도 강타, 가산 픽셀 블룸`,
          [
            { at: 0.16, buffAllies: ALL_A, allyPop: "속도 +25!", allyTag: "속도+25", allyTagCls: "gold" },
            ...multiHitEvents([0.26, 0.40, 0.54, 0.68], () => ALL_E, (i, l) => l ? "파도 -1,180!" : `-560`),
            { at: 0.78, buffAllies: ALL_A, allyPop: "보호막 120%!", shield: true, allyTag: "휴가 2R", allyTagCls: "buff" },
          ]),
      };
    }

    // V1: 초대형 회전 해변 파라솔 & 16줄기 한낮 태양광선
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.42 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: i * 0.16, dur: 0.30, x0: W * (0.3 + i * 0.2), y0: H * 0.72, x1a: ex, y1a: ey, w: 9 })), t, sc, c2, c3, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + t * 2;
          p.line(cx, ay, cx + Math.cos(a) * 124 * sc, ay + Math.sin(a) * 58 * sc, i % 2 ? c3 : c2, env * 0.8, 3, true, 0.9);
        }
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.parasol(p, W * 0.5, yF - 12 * sc, 78 * sc * easeOut(clamp01(t * 2)), t * 6, c1, c2, c4, env);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: 0.28 + i * 0.14, dur: 0.28, x0: W * 0.5, y0: yF - 12 * sc, x1a: W * (0.2 + i * 0.3), y1a: o && o.soloSprite ? H * 0.18 : H * 0.30, w: 10 })), t, sc, c3, c1, c4);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.52;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 16줄기 한낮 태양광선 회전 + 초대형 회전 해변 파라솔 + 4연 햇살 충격파!
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + t * 1.8;
          p.line(cx, cy, cx + Math.cos(a) * 185 * sc, cy + Math.sin(a) * 185 * sc, i % 2 ? c3 : c2, env * 0.65, 3.5, true, 0.88);
        }
        M.parasol(p, cx, cy, 108 * sc * easeOutQuint(clamp01(t * 1.9)), t * 6.5, c1, c2, c4, env);
        [0.20, 0.38, 0.56, 0.72].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.32);
          if (u > 0) M.ringPts(p, cx, cy, 148 * sc * easeOut(u), 90 * sc * easeOut(u), i % 2 ? c1 : c3, 1 - u, 44, 3.5, true, 0.92);
        });
        p.flushBloom(0.92);
      },
    };

    // V2: 바운스 비치볼 5연 도탄 & 48개 무지개 비눗방울 돔
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const bx = ex + Math.sin(t * Math.PI * 3) * 34 * sc, by = ey - Math.abs(Math.sin(t * Math.PI * 3)) * 38 * sc;
        p.disc(bx, by, 14 * sc, c1, Math.sin(clamp01(t) * Math.PI), true, 0.9);
        p.disc(bx - 4 * sc, by - 4 * sc, 5 * sc, c4, Math.sin(clamp01(t) * Math.PI), true, 0.95);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 32; i++) {
          const u = (t * 1.4 + hash1(i * 17.3)) % 1;
          const r = (4 + (i % 4) * 2.5) * sc;
          M.ringPts(p, W * (0.06 + hash1(i * 41.1) * 0.88), lerp(ay + 45 * sc, ay - 65 * sc, u), r, r, i % 3 === 0 ? c3 : i % 2 ? c2 : c1, Math.sin(u * Math.PI) * env, 16, 2, true, 0.9);
        }
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 3개 대형 비치볼이 앞줄 3인을 핀볼 강타
        [0.2, 0.5, 0.8].forEach((fx, i) => {
          const u = clamp01((t - 0.22 - i * 0.14) / 0.46);
          if (u <= 0) return;
          p.disc(W * fx, yF - Math.sin(u * Math.PI) * 32 * sc, 18 * sc, i % 2 ? c2 : c1, Math.sin(u * Math.PI), true, 0.9);
          M.ringPts(p, W * fx, yF, 36 * sc * easeOut(u), 16 * sc * easeOut(u), c3, 1 - u, 24, 2, true, 0.9);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 대형 비치볼 5연 바운스 전장 횡단 + 48개 무지개 비눗방울 대승천!
        const bx = lerp(W * 0.08, W * 0.92, t), by = H * 0.55 - Math.abs(Math.sin(t * Math.PI * 5)) * 124 * sc;
        p.disc(bx, by, 26 * sc, c1, env, true, 0.92);
        p.disc(bx - 7 * sc, by - 7 * sc, 9 * sc, c4, env, true, 1.0);
        for (let i = 0; i < 48; i++) {
          const u = (t * 1.45 + hash1(i * 19.3)) % 1;
          const r = (5 + (i % 5) * 3) * sc;
          M.ringPts(p, W * (0.04 + hash1(i * 41.7) * 0.92), lerp(H * 0.95, H * 0.08, u), r, r, i % 3 === 0 ? c3 : i % 2 ? c2 : c1, Math.sin(u * Math.PI) * env, 18, 2, true, 0.9);
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 야자수 실루엣 & 5겹 선셋 트로피컬 파도 쇄도
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 46 * sc, 28 * sc, c0, c1, c2, c4, 1431);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        p.disc(W * 0.5, ay - 22 * sc, 48 * sc * env, c2, env * 0.82, true, 0.92);
        for (let row = 0; row < 3; row++) {
          for (let x = 0; x < W; x += Math.max(4, 6 * sc)) p.rect(x, ay + row * 16 * sc + Math.sin(x * 0.06 - t * 14 + row) * 8 * sc, 5 * sc, 9 * sc, row % 2 ? c3 : c1, env * 0.85, true, 0.85);
        }
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.cascadeDetonations(p, [[W * 0.2, yF], [W * 0.5, yF], [W * 0.8, yF]], t, 36 * sc, c0, c1, c2, c3, c4, 1433);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.52;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 노을 태양 + 좌우 야자수 6잎 실루엣 + 5겹 트로피컬 선셋 파도 쇄도!
        p.disc(cx, cy - 48 * sc, 68 * sc * env, c2, env * 0.88, true, 0.95);
        for (let k = 0; k < 6; k++) {
          const aL = -0.8 + k * 0.32, aR = Math.PI + 0.8 - k * 0.32;
          p.line(0, cy - 82 * sc, Math.cos(aL) * 88 * sc, cy - 82 * sc + Math.sin(aL) * 58 * sc, c0, env * 0.95, 6, false, 0);
          p.line(W, cy - 82 * sc, W + Math.cos(aR) * 88 * sc, cy - 82 * sc + Math.sin(aR) * 58 * sc, c0, env * 0.95, 6, false, 0);
        }
        for (let row = 0; row < 5; row++) {
          for (let x = 0; x < W; x += Math.max(4, 6 * sc)) {
            const wy = cy - 10 * sc + row * 24 * sc + Math.sin(x * 0.055 - t * 16 + row) * 12 * sc;
            p.rect(x, wy, 5 * sc, 13 * sc, row % 3 === 0 ? c1 : row % 3 === 1 ? c3 : c2, env * 0.88, true, 0.85);
          }
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 밀짚모자 하늘 리본 바람 & UV 프리즘 버블 성역
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.prismShatter(p, ex, ey, 20, t, 56 * sc, sc, c2, c1, c4, 1441);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        H.auraPillar(p, cx, ay + 30 * sc, 118 * sc, 130 * sc, t, sc, c2, c3, c4, env);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, yF = o && o.soloSprite ? H * 0.52 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, cx, yF, 6, 108 * sc, 36 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 11 * sc, 11 * sc, c2, c4, al, 0.95), c3, c4, 1443);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.54;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 3줄기 바닷바람 하늘 리본 물결 + 순백 UV 프리즘 성역 돔 + 60프리즘 버블 폭발!
        for (let r = 0; r < 3; r++) {
          for (let i = 0; i <= 54; i++) {
            const u = i / 54, x = lerp(W * 0.04, W * 0.96, u);
            const y = cy - 42 * sc + r * 38 * sc + Math.sin(u * Math.PI * 3.5 - t * 14 + r * 2) * 28 * sc;
            p.rect(x - 2, y - 3 * sc, 6 * sc, 7 * sc, r === 1 ? c1 : c2, env * 0.92, true, 0.88);
          }
        }
        M.ringPts(p, cx, cy + 28 * sc, 132 * sc * easeOut(t), 48 * sc * easeOut(t), c3, env, 48, 3.5, true, 0.95);
        H.prismShatter(p, cx, cy, 56, t, 155 * sc, sc, c2, c1, c4, 1449);
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.miyu = {
      v1: mkVer("v1", "V1 · 초대형 회전 파라솔 & 16줄기 한낮 태양광선", "v1 파라솔 16햇살", "회전 파라솔 · 16태양광선 충격파", "초대형 코랄·하늘 해변 파라솔이 활짝 회전하며 16줄기 한낮 태양광선과 4연 충격파가 퍼지는 구도.", "#0D1D2E", P1, makeMiyuSkills("파라솔 16햇살", "giant spinning striped beach parasol radiating 16 golden sunbeams and 4 shockwaves", "초대형 회전 파라솔과 16줄기 태양광선"), R1),
      v2: mkVer("v2", "V2 · 5연 바운스 비치볼 & 48무지개 비눗방울", "v2 비치볼 48거품", "5연 도탄 비치볼 · 48무지개 거품", "대형 코랄 비치볼이 전장을 5연속 통통 튀며 48개의 무지개 비눗방울 보호막이 솟구치는 구도.", "#092233", P2, makeMiyuSkills("비치볼 48거품", "bouncing coral beach ball launching 48 iridescent cyan-lemon protective bubbles", "5연 바운스 비치볼과 48비눗방울"), R2),
      v3: mkVer("v3", "V3 · 야자수 실루엣 & 5겹 선셋 트로피컬 파도", "v3 선셋 5겹파도", "야자수 6잎 · 5겹 노을 대파도", "좌우 야자수 잎 실루엣 사이로 거대한 석양 태양과 5겹 선셋 트로피컬 파도가 밀려오는 구도.", "#241316", P3, makeMiyuSkills("선셋 5겹파도", "palm-tree silhouettes framing a giant golden sunset and 5 rolling coral ocean waves", "야자수 실루엣과 5겹 선셋 파도"), R3),
      v4: mkVer("v4", "V4 · 3줄기 하늘 리본 바람 & UV 프리즘 성역", "v4 3중 리본성역", "3줄기 해풍 리본 · 56프리즘 버블", "바닷바람에 휘날리는 3줄기 하늘색 리본과 순백 UV 프리즘 성역 버블이 폭발하는 구도.", "#0E212B", P4, makeMiyuSkills("3중 리본 성역", "3 streaming sky-blue ocean wind ribbons bursting 56 pure-white UV prism bubbles", "3줄기 하늘 리본과 UV 프리즘 성역"), R4),
    };
  })();

  // =========================================================================
  // #15 마리 (mari) — 깊은 바다의 인어 공주 (9연 돌고래 대합창 개편!)
  // =========================================================================
  (function buildMari() {
    const P1 = [
      { hex: "#0B1E42", name: "심해 코발트", role: "깊은 바다 배경" },
      { hex: "#1A9CB7", name: "인어 터콰이즈", role: "8연 도약 돌고래" },
      { hex: "#D5C3F7", name: "진주 라벤더", role: "5줄기 진주 물기둥" },
      { hex: "#F4B8D8", name: "산호 핑크", role: "진주 거품" },
      { hex: "#F5FFFF", name: "진주 순백", role: "도약 코어" },
    ];
    const P2 = [
      { hex: "#09183B", name: "해구 심청", role: "소용돌이 외곽" },
      { hex: "#28C2D6", name: "삼지창 시안", role: "6연 해류 레이저" },
      { hex: "#F7A8D4", name: "산호 로즈", role: "산호 삼지창" },
      { hex: "#C8B8FF", name: "심해 라벤더", role: "소용돌이 와류" },
      { hex: "#FFFFFF", name: "진주 코어", role: "삼지창 끝 섬광" },
    ];
    const P3 = [
      { hex: "#14123B", name: "몽환 심해", role: "5선지 배경" },
      { hex: "#C8A8FF", name: "세이렌 라벤더", role: "5선지 악보" },
      { hex: "#52D8E8", name: "수면 아쿠아", role: "수면 2턴 거품" },
      { hex: "#FFA8DC", name: "자장가 핑크", role: "28발광 음표" },
      { hex: "#FFF8FF", name: "성가 순백", role: "음표 코어" },
    ];
    const P4 = [
      { hex: "#0A1836", name: "왕국 심해", role: "산호 궁전 기둥" },
      { hex: "#22B8CF", name: "왕국 터콰이즈", role: "궁전 아치" },
      { hex: "#F5C2E2", name: "진주조개 핑크", role: "대조개 껍질" },
      { hex: "#FFE8A8", name: "심해 진주골드", role: "대진주 프리즘 폭발" },
      { hex: "#FFFFFF", name: "왕국 순백", role: "진주 코어" },
    ];

    function makeMariSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "삼지창·돌고래 3연 협공", "단일 42%×3회 물살·돌고래 합동 연타", 96, 6, 800,
          `${motKo} 스타일의 삼지창 타격과 발광 돌고래 2연 도약이 합동으로 3연타를 꽂습니다.`,
          ["F1: 삼지창 1타 물살", "F2: 돌고래 1호 2타 도약", "F3: 돌고래 2호 3타 합동 강타!", "F4: 진주 거품 확산", "F5: 라벤더 스파크", "F6: 심해 잔광"],
          `2D HD pixel art RPG mermaid & dolphin 3-hit combo VFX sprite sheet, 6 frames 96x96px, ${motEn}, pearl trident strike followed by 2 leaping luminous turquoise dolphin assist hits, additive pixel bloom`,
          `2D HD 도트 RPG 인어·돌고래 3연 협공 스프라이트 시트, 6프레임 96x96px, ${motKo}, 삼지창과 돌고래의 3연속 합동 공격, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "협공 -840!" : `-520`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「바다 친구들·쌍돌고래 소환」", "돌고래 소환 + 적 앞줄 40%×3회 소환 돌격", 128, 8, 1020,
          `${motKo} 연출로 발광 돌고래를 소환함과 동시에 적 앞줄을 3연속 물보라 돌격으로 쓸어버립니다.`,
          ["F1: 심해 물결 원반 개방", "F2: 발광 돌고래 소환!", "F3: 적 앞줄 1~2연 소환 돌격", "F4: 3연 진주 물보라 작렬!", "F5: 아군 소환수 버프 링", "F6: 진주 거품 상승", "F7: 터콰이즈 파문", "F8: 소환 유지"],
          `2D HD pixel art RPG dolphin summon & 3-hit charge VFX sprite sheet, 8 frames 128x128px, ${motEn}, summoning a luminous turquoise dolphin that immediately charges enemy front row 3 times, additive pixel bloom`,
          `2D HD 도트 RPG 돌고래 소환·3연 돌격 스프라이트 시트, 8프레임 128x128px, ${motKo}, 돌고래 소환과 동시 적 앞줄 3연속 돌격, 가산 픽셀 블룸`,
          [{ at: 0.20, buffAllies: ["hero"], allyPop: "돌고래 소환!", allyTag: "돌고래×1", allyTagCls: "gold" }, ...multiHitEvents([0.32, 0.48, 0.66], () => FRONT_E, (i, l) => l ? "돌격 -820!" : `-540`)]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「세이렌의 5연 자장가」", "랜덤 적 45%×5회 음표 파동 + 수면 2턴", 160, 8, 1100,
          `${motKo} 구도로 매혹적인 5연속 라벤더 음표 파동이 적을 훑으며 2턴 수면에 빠뜨립니다.`,
          ["F1: 세이렌 첫 음정 울림", "F2: 1~2연 음표 파동 명중", "F3: 3~4연 자장가 공명", "F4: 5연 수면 거품 봉인!", "F5: 수면 2턴 각인", "F6: 라벤더 음표 부유", "F7: 진주 별빛", "F8: 고요한 잠듦"],
          `2D HD pixel art RPG 5-hit siren lullaby VFX sprite sheet, 8 frames 160x160px, ${motEn}, 5 enchanting lavender-aqua musical waves inflicting 2-turn sleep across random enemies, additive pixel bloom`,
          `2D HD 도트 RPG 세이렌 5연 자장가 스프라이트 시트, 8프레임 160x160px, ${motKo}, 랜덤 적 5연속 음표 파동과 수면 2턴, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.66], (i) => [ALL_E[i % 6]], (i, l) => l ? "수면 -1,040!" : `-610`, { enemyTag: "수면2T", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「심해의 왕국·9연 돌고래 대합창」 · ${tag}`, "돌고래 2마리 즉시 소환·공+35% + 적 전체 35%×8회 심해 협공 후 최종 190% 대진주 폭발", 192, 12, 1740,
          `${motKo} 궁극 심해 왕국 대합창! 돌고래 2마리를 소환·강화하고 8연속 심해 협공과 2프레임 임팩트 뒤 최종 190% 대진주 왕국 폭발을 터뜨립니다.`,
          ["F1: 심해 왕국 개문!", "F2: 돌고래 2마리 소환·공+35%!", "F3: 1~3연 심해 협공 돌진", "F4: 4~6연 해류·음표 폭주", "F5: 7~8연 극한 난타!", "F6: 2프레임 흑백 임팩트!", "F7: 최종 9타 190% 대진주 폭발!!", "F8: 터콰이즈·라벤더 대격류", "F9: 60진주 프리즘 비산", "F10: 심해 음표·거품 확산", "F11: 신비로운 왕국 잔광", "F12: 심해의 여왕 종결"],
          `2D HD pixel art RPG ultimate 9-hit abyssal mermaid kingdom VFX sprite sheet, 12 frames 192x192px, ${motEn}, summoning 2 powered-up dolphins launching 8 deep-sea waves into an impact-frame 190% giant pearl detonation, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 9연타 심해의 왕국 스프라이트 시트, 12프레임 192x192px, ${motKo}, 돌고래 2마리 소환·강화와 적 전체 8연속 심해 협공 후 최종 190% 대진주 폭발, 가산 픽셀 블룸`,
          [
            { at: 0.14, buffAllies: ["hero"], allyPop: "돌고래×2 공+35%!", allyTag: "소환강화3T", allyTagCls: "gold" },
            ...multiHitEvents([0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.68, 0.79], () => ALL_E, (i, l) => l ? "대진주 -3,780!!" : `심해 -560`),
          ]),
      };
    }

    // V1: 쌍둥이 발광 돌고래 8연 도약 & 5줄기 진주 물기둥
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        for (let d = 0; d < 3; d++) {
          const u = clamp01((t - d * 0.16) / 0.54);
          if (u <= 0 || u >= 1) continue;
          const dir = d % 2 === 0 ? 1 : -1;
          M.dolphin(p, lerp(ex - dir * 70 * sc, ex + dir * 70 * sc, u), ey + 24 * sc - Math.sin(u * Math.PI) * 58 * sc, 1.15 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.1, dir), c1, c2, c4, Math.sin(u * Math.PI));
        }
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        for (let d = 0; d < 4; d++) {
          const u = clamp01((t - d * 0.13) / 0.52);
          if (u <= 0 || u >= 1) continue;
          const x = lerp(-20 * sc, W + 20 * sc, d % 2 === 0 ? u : 1 - u);
          M.dolphin(p, x, yF + 26 * sc - Math.sin(u * Math.PI) * 68 * sc, 1.35 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.1, d % 2 === 0 ? 1 : -1), d % 2 ? c2 : c1, c3, c4, Math.sin(u * Math.PI));
        }
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [0.14, 0.32, 0.5, 0.68, 0.86].forEach((fx, i) => {
          const u = clamp01((t - i * 0.10) / 0.44);
          if (u <= 0) return;
          const w = 18 * sc * Math.sin(u * Math.PI);
          p.rect(W * fx - w * 0.5, ey - 75 * sc, w, 130 * sc, i % 2 ? c2 : c1, 0.78, true, 0.9);
          p.rect(W * fx - w * 0.2, ey - 75 * sc, w * 0.4, 130 * sc, c4, 0.95, true, 1.0);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 8연속 쌍둥이 돌고래 교차 도약 + 5줄기 초대형 진주 물기둥 + 2프레임 임팩트!
        for (let d = 0; d < 8; d++) {
          const u = clamp01((t - d * 0.08) / 0.46);
          if (u <= 0 || u >= 1) continue;
          const dir = d % 2 === 0 ? 1 : -1;
          M.dolphin(p, lerp(dir > 0 ? -20 * sc : W + 20 * sc, dir > 0 ? W + 20 * sc : -20 * sc, u), ey + 55 * sc - Math.sin(u * Math.PI) * (92 + (d % 3) * 18) * sc, 1.65 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.2, dir), d % 2 ? c2 : c1, c3, c4, Math.sin(u * Math.PI));
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.72) {
          const u = (t - 0.72) / 0.28;
          [0.14, 0.32, 0.5, 0.68, 0.86].forEach((fx) => {
            const w = 26 * sc * (1 - u * 0.4);
            p.rect(W * fx - w * 0.5, 0, w, H, c1, (1 - u) * 0.72, true, 0.9);
            p.rect(W * fx - w * 0.2, 0, w * 0.4, H, c4, 1 - u, true, 1.0);
          });
        }
        p.flushBloom(0.92);
      },
    };

    // V2: 진주 산호 삼지창 6연 해류 레이저 & 심해 소용돌이
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.beamBarrage(p, [-28, 0, 28].map((ox, i) => ({ t0: i * 0.14, dur: 0.34, x0: ex + ox * sc, y0: H * 0.76, x1a: ex, y1a: ey, w: 10 })), t, sc, c1, c2, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.beamBarrage(p, [0.2, 0.5, 0.8].map((fx, i) => ({ t0: 0.18 + i * 0.12, dur: 0.38, x0: W * 0.5, y0: H * 0.78, x1a: W * fx, y1a: yF, w: 16 })), t, sc, c1, c2, c4);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.orbitalStrike(p, cx, ey, 5, 108 * sc, 48 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 13 * sc, 13 * sc, c2, c4, al, 0.95), c1, c4, 1523);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 산호 삼지창 9연 해류 광선 일제 발사 + 심해 소용돌이 대폭발!
        const beams = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ t0: 0.10 + i * 0.07, dur: 0.26, x0: W * (0.14 + (i % 3) * 0.36), y0: H * 0.88, x1a: W * (0.14 + ((i + 1) % 3) * 0.36), y1a: ey + (i % 2 ? 20 : -16) * sc, w: 15 }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          p.organicBurst({ cx, cy: ey, progress: u, scale: 118 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 1529 });
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 세이렌 5선지 악보 물결 & 28발광 음표 대합창
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        [0.10, 0.34, 0.58].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u > 0) M.musicNote(p, ex + (i - 1) * 24 * sc, ey - u * 28 * sc, sc * 1.15, i % 2 ? c3 : c1, c4, 1 - u);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.swirlStorm(p, W * 0.5, yF, 24, 118 * sc, t, sc, (x, y, a, al, i) => M.musicNote(p, x, y, sc, i % 2 ? c1 : c3, c4, al), 1532);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let ln = -2; ln <= 2; ln++) {
          for (let x = 0; x < W; x += 6 * sc) p.rect(x, ey + ln * 10 * sc + Math.sin(x * 0.05 - t * 14) * 14 * sc, 4 * sc, 1.5, c1, env * 0.85, true, 0.8);
        }
        for (let i = 0; i < 14; i++) M.musicNote(p, lerp(0, W, (t * 1.4 + i / 14) % 1), ey + Math.sin(i + t * 8) * 32 * sc, sc, i % 2 ? c2 : c3, c4, env);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 5선지 2중 물결 악보 + 28개 발광 음표 대합창 + 2프레임 임팩트 후 수면 음파 대폭발!
        for (let ln = -2; ln <= 2; ln++) {
          for (let x = 0; x < W; x += Math.max(4, 6 * sc)) p.rect(x, ey + ln * 13 * sc + Math.sin(x * 0.045 - t * 12) * 18 * sc, 5 * sc, 2, c1, env * 0.85, true, 0.82);
        }
        for (let i = 0; i < 28; i++) {
          const u = (t * 1.35 + i / 28) % 1;
          M.musicNote(p, lerp(-15 * sc, W + 15 * sc, u), ey + Math.sin(u * Math.PI * 5 + i) * 52 * sc, sc * 1.2, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, c4, env);
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          for (let r = 0; r < 4; r++) M.ringPts(p, cx, ey, (34 + r * 32 + u * 60) * sc, (18 + r * 16 + u * 30) * sc, r % 2 ? c2 : c3, 1 - u, 44, 3, true, 0.95);
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 심해 산호 궁전 아치 & 초대형 진주조개 프리즘 폭발
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.prismShatter(p, ex, ey, 20, t, 56 * sc, sc, c1, c3, c4, 1541);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        H.roseWindow(p, cx, yF, 64 * sc * easeOut(t), t * 2, c1, c2, c3, c4, env);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const pts = [[W * 0.16, ey], [W * 0.38, ey - 14 * sc], [W * 0.62, ey + 14 * sc], [W * 0.84, ey], [W * 0.5, ey]];
        H.cascadeDetonations(p, pts, t, 32 * sc, c0, c1, c2, c3, c4, 1543);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 심해 산호 궁전 아치 개문 + 중앙 대진주 8연 맥동 → 2프레임 임팩트 → 68조각 진주 프리즘 대폭발!
        for (let i = 0; i <= 36; i++) {
          const a = -Math.PI + (i / 36) * Math.PI;
          p.disc(cx + Math.cos(a) * 118 * sc, ey + 24 * sc + Math.sin(a) * 90 * sc, 4.5 * sc, i % 2 ? c1 : c2, env, true, 0.88);
        }
        p.rect(cx - 120 * sc, ey + 24 * sc, 12 * sc, 92 * sc, c1, env * 0.85, true, 0.8);
        p.rect(cx + 108 * sc, ey + 24 * sc, 12 * sc, 92 * sc, c1, env * 0.85, true, 0.8);
        const pR = (16 + 32 * easeOut(clamp01(t / 0.72)) + Math.sin(t * 28) * 5) * sc;
        p.disc(cx, ey + 16 * sc, pR, c3, env, true, 0.95);
        p.disc(cx, ey + 16 * sc, pR * 0.55, c4, env, true, 1.0);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c3, c4, 1.0);
        if (t >= 0.75) H.prismShatter(p, cx, ey + 16 * sc, 68, (t - 0.75) / 0.25, 175 * sc, sc, c1, c3, c4, 1549);
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.mari = {
      v1: mkVer("v1", "V1 · 8연 교차 발광 돌고래 & 5줄기 진주 물기둥", "v1 8연 돌고래", "8연 아치 도약 · 5줄기 진주물기둥", "발광 돌고래 8연속 교차 대도약 후 5줄기 초대형 진주 물기둥이 전장을 뚫는 구도.", "#071B2C", P1, makeMariSkills("8연 돌고래 물기둥", "8 leaping luminous dolphins triggering 5 towering pearl water pillars", "8연 발광 돌고래와 5줄기 물기둥"), R1),
      v2: mkVer("v2", "V2 · 산호 삼지창 9연 해류 레이저 & 심해 와류", "v2 삼지창 9연포", "9연 해류 광선 · 심해 소용돌이", "진주 산호 삼지창이 9연속 청록·로즈 해류 광선을 쏟아붓고 심해 와류 폭발을 일으키는 구도.", "#081732", P2, makeMariSkills("삼지창 9연 레이저", "coral trident firing 9 criss-crossing turquoise-rose current beams into an abyssal blast", "산호 삼지창 9연 해류 레이저"), R2),
      v3: mkVer("v3", "V3 · 세이렌 5선지 악보 & 28발광 음표 대합창", "v3 28음표 대합창", "물결 5선지 · 28음표 수면합창", "화면을 가로지르는 5선지 물결 악보 위를 28개의 발광 음표가 흘러넘치며 수면 파동을 터뜨리는 구도.", "#131333", P3, makeMariSkills("28음표 대합창", "waving 5-line musical staff flooding enemies with 28 luminous lavender siren notes", "세이렌 5선지와 28음표 대합창"), R3),
      v4: mkVer("v4", "V4 · 심해 산호 궁전 아치 & 68진주 프리즘 폭발", "v4 심해 대진주", "산호 궁전 개문 · 68진주 파쇄", "심해 산호 궁전 아치가 열리며 중앙 대진주가 맥동하다 68조각 진주 프리즘으로 대폭발하는 구도.", "#0A162C", P4, makeMariSkills("산호 궁전 대진주", "abyssal coral palace archway unveiling a pulsing giant pearl exploding into 68 prism shards", "심해 산호 궁전과 68진주 폭발"), R4),
    };
  })();

  // =========================================================================
  // #16 지우 (jiwoo) — 조용한 도서관의 사서 (8연 대도서관 봉인 개편!)
  // =========================================================================
  (function buildJiwoo() {
    const P1 = [
      { hex: "#2A131A", name: "금서 버건디", role: "양장 표지 음영" },
      { hex: "#942C3D", name: "와인 리본", role: "금서 봉인" },
      { hex: "#EAD8B8", name: "양피지 베이지", role: "60페이지 폭풍" },
      { hex: "#D4AF6A", name: "금박 활자", role: "보호막·활자" },
      { hex: "#FFFDF5", name: "종이 순백", role: "성광 코어" },
    ];
    const P2 = [
      { hex: "#11121F", name: "잉크 칠흑", role: "기사 실루엣" },
      { hex: "#B03248", name: "기사 버건디", role: "대검 오라" },
      { hex: "#EAC478", name: "기사 금박", role: "8연 쌍대검 난무" },
      { hex: "#F2E4C9", name: "양피지 광휘", role: "140% 보호막" },
      { hex: "#FFFFFF", name: "강철 순백", role: "참격 코어" },
    ];
    const P3 = [
      { hex: "#211510", name: "서재 월넛", role: "거대 책장 회랑" },
      { hex: "#DFAF5E", name: "도서관 금박", role: "침묵 인장" },
      { hex: "#A82A3C", name: "봉인 루비", role: "침묵 각인" },
      { hex: "#F2E2C4", name: "고서 아이보리", role: "책장 빛줄기" },
      { hex: "#FFFFFF", name: "정숙 순백", role: "인장 코어" },
    ];
    const P4 = [
      { hex: "#240E1C", name: "만년필 잉크", role: "봉인 배경" },
      { hex: "#F2CC76", name: "캘리그라피 골드", role: "깃펜 필기체 결계" },
      { hex: "#B83048", name: "버건디 봉인", role: "봉인 체인" },
      { hex: "#F5E6CC", name: "종이 크림", role: "보호막 광채" },
      { hex: "#FFFFFF", name: "깃펜 순백", role: "펜촉 섬광" },
    ];

    function makeJiwooSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "금박 활자 3연절단", "단일 44%×3회 양피지 칼날 연참", 96, 6, 760,
          `${motKo} 스타일의 면도날 같은 양피지 3연참으로 단일 적을 베어냅니다.`,
          ["F1: 고서 3장 분리", "F2: 1~2장 고속 절단", "F3: 3장 금박 활자 작렬", "F4: 버건디 스파크", "F5: 종이 파편", "F6: 침강"],
          `2D HD pixel art RPG librarian 3-hit parchment blade VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 razor-sharp flying parchment pages and gold glyphs slicing one target, additive pixel bloom`,
          `2D HD 도트 RPG 도서관 사서 3연절단 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 양피지 칼날과 금박 활자 절단, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "3절단 -780!" : `-510`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「펼쳐진 이야기·기사 4연참 소환」", "책의 기사 소환 + 단일 48%×4회 잉크 대검 난무", 128, 8, 1020,
          `${motKo} 연출로 잉크·금박 책의 기사를 소환하며 즉시 4연속 대검 난무를 꽂습니다.`,
          ["F1: 버건디 고서 개방", "F2: 책의 기사 1마리 소환!", "F3: 1~2연 대검 난무", "F4: 3~4연 금박 대절단!", "F5: 기사 수호 링 전개", "F6: 양피지 흩날림", "F7: 금박 활자 잔상", "F8: 기사 대기 완료"],
          `2D HD pixel art RPG book knight summon & 4-slash VFX sprite sheet, 8 frames 128x128px, ${motEn}, opening burgundy grimoire summoning an ink-gold Book Knight executing 4 greatsword slashes, additive pixel bloom`,
          `2D HD 도트 RPG 책의 기사 소환·4연참 스프라이트 시트, 8프레임 128x128px, ${motKo}, 책의 기사 소환과 즉시 4연속 잉크 대검 난무, 가산 픽셀 블룸`,
          [{ at: 0.18, buffAllies: ["hero"], allyPop: "책의 기사 소환!", allyTag: "기사×1", allyTagCls: "gold" }, ...multiHitEvents([0.28, 0.42, 0.56, 0.70], () => ["ef1"], (i, l) => l ? "대검 -1,080!" : `-620`)]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「금지된 페이지·6연 봉인」", "랜덤 적 48%×6회 금기 활자 폭격 + 치유 불가 2턴", 160, 8, 1100,
          `${motKo} 구도로 금지된 버건디 페이지가 적 진영을 6연속 폭격하며 치유 불가 2턴을 봉인합니다.`,
          ["F1: 금서 봉인 해제", "F2: 1~2연 금기 페이지 폭격", "F3: 3~4연 버건디 폭발", "F4: 5~6연 치유 불가 X봉인!", "F5: 종이 파편 폭풍", "F6: 2턴 금기 문양 각인", "F7: 먹물·금박 침식", "F8: 서책 닫힘"],
          `2D HD pixel art RPG 6-hit forbidden pages VFX sprite sheet, 8 frames 160x160px, ${motEn}, 6 forbidden burgundy grimoire blasts inflicting 2-turn anti-heal X-seals across enemies, additive pixel bloom`,
          `2D HD 도트 RPG 금지된 페이지 6연 봉인 스프라이트 시트, 8프레임 160x160px, ${motKo}, 랜덤 적 6연속 금기 활자 폭격과 치유 불가 2턴, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.24, 0.34, 0.44, 0.54, 0.66], (i) => [ALL_E[i % 6]], (i, l) => l ? "금기 -1,140!" : `-640`, { enemyTag: "치유불가2T", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「대도서관·금서 개방 8연 침묵」 · ${tag}`, "책의 기사 2마리 소환 + 아군 전체 140% 금박 보호막 + 적 전체 38%×7회 난무 후 최종 180% 침묵 봉인", 192, 12, 1740,
          `${motKo} 궁극 대도서관 개방! 책의 기사 2마리 소환과 아군 전체 140% 보호막을 세우며 적 전체를 7연속 금서 난무와 2프레임 임팩트 최종 180% 침묵으로 봉인합니다.`,
          ["F1: " + `"금서 개방—모두 침묵하라."`, "F2: 책의 기사 2마리 소환!", "F3: 아군 전체 140% 금박 보호막", "F4: 적 전체 1~4연 금서 난무", "F5: 적 전체 5~7연 극한 폭주", "F6: 2프레임 흑백 임팩트!", "F7: 최종 8타 180% 침묵 대봉인!!", "F8: 60양피지·쌍대검·책장 최고조", "F9: 적 전체 침묵 봉인 확정", "F10: 금박 활자 대폭풍", "F11: 고요한 종이 낙하", "F12: 대도서관 폐관"],
          `2D HD pixel art RPG ultimate 8-hit grand library VFX sprite sheet, 12 frames 192x192px, ${motEn}, opening a colossal forbidden library summoning 2 Book Knights, shielding allies, and battering all enemies 7 times before an impact-frame 180% silence seal, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 8연타 대도서관 침묵 스프라이트 시트, 12프레임 192x192px, ${motKo}, 책의 기사 2마리 소환·아군 전체 140% 보호막·적 전체 7연 난무 후 최종 180% 침묵 대봉인, 가산 픽셀 블룸`,
          [
            { at: 0.14, buffAllies: ALL_A, allyPop: "기사×2 보호막140%!", shield: true, allyTag: "보호막140%", allyTagCls: "gold" },
            ...multiHitEvents([0.22, 0.30, 0.38, 0.46, 0.54, 0.62, 0.70, 0.80], () => ALL_E, (i, l) => l ? "침묵 -3,520!!" : `금서 -580`, { enemyTag: "침묵1T", enemyTagCls: "cc" }),
          ]),
      };
    }

    // V1: 거대 버건디 고서 & 60장 양피지 페이지 폭풍
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-20, 0, 20].forEach((ox, i) => {
          const u = clamp01((t - i * 0.14) / 0.44);
          if (u > 0) M.flyingPage(p, ex + ox * sc, lerp(ey + 85 * sc, ey, easeOutQuint(u)), u * 14, 15 * sc, c2, c3, 1 - u * 0.7);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        M.openBook(p, ex, ey + 55 * sc, 42 * sc, 30 * sc, c0, c2, c3, Math.sin(clamp01(t) * Math.PI));
        H.swirlStorm(p, ex, ey, 32, 92 * sc, t, sc, (x, y, a, al) => M.flyingPage(p, x, y, a, 12 * sc, c2, c1, al), 1612);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.barrageRain(p, 28, t, W * 0.08, W * 0.92, o && o.soloSprite ? H * 0.2 : H * 0.10, o && o.soloSprite ? H * 0.8 : H * 0.34, -40, sc,
          (x, y) => M.flyingPage(p, x, y, t * 10, 12 * sc, c2, c1, 0.95),
          (tx, ty, u) => { p.line(tx - 14 * sc, ty - 14 * sc, tx + 14 * sc, ty + 14 * sc, c1, 1 - u, 3, true, 0.9); p.line(tx + 14 * sc, ty - 14 * sc, tx - 14 * sc, ty + 14 * sc, c1, 1 - u, 3, true, 0.9); }, 1613);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 버건디 고서 개방 + 60장 양피지 토네이도 폭풍 + 2프레임 임팩트 후 금박 폭발!
        M.openBook(p, cx, o && o.soloSprite ? H * 0.62 : H * 0.52, 82 * sc * easeOut(clamp01(t * 2)), 58 * sc, c0, c2, c3, env);
        H.swirlStorm(p, cx, ey + 20 * sc, 60, 152 * sc, t, sc, (x, y, a, al, i) => M.flyingPage(p, x, y, a * 2, (9 + (i % 3) * 3) * sc, i % 3 === 0 ? c3 : c2, c1, al), 1615);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c3, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx, cy: ey, progress: (t - 0.75) / 0.25, scale: 112 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c3, colHi: c2, colCore: c4, seed: 1619 });
        p.flushBloom(0.92);
      },
    };

    // V2: 잉크·금박 책의 기사 쌍대검 8연 난무 & 보호막
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 48 * sc, 34 * sc, c0, c1, c2, c4, 1621);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 4, t, sc, 78 * sc, 52 * sc, c0, c1, c2, c4, 1622);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.pierceCrossFlurry(p, cx, ey, 6, t, sc, 134 * sc, c1, c2, c4, 1623);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 책의 기사 7연속 잉크·금박 대검 난무 + 최종 초대형 쌍대검 X자 지면 강림 + 대균열!
        H.slashFlurry(p, cx, ey, 7, clamp01(t / 0.76), sc, 124 * sc, 64 * sc, c0, c1, c2, c4, 1625);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.68) {
          const u = (t - 0.68) / 0.32, k = easeOutQuint(clamp01(u * 2.4));
          p.line(cx - 125 * sc, ey - 115 * sc, lerp(cx - 125 * sc, cx + 80 * sc, k), lerp(ey - 115 * sc, ey + 75 * sc, k), c2, 1 - u * 0.5, 18 * sc, true, 0.92);
          p.line(cx - 125 * sc, ey - 115 * sc, lerp(cx - 125 * sc, cx + 80 * sc, k), lerp(ey - 115 * sc, ey + 75 * sc, k), c4, 1 - u * 0.4, 4 * sc, true, 1.0);
          p.line(cx + 125 * sc, ey - 115 * sc, lerp(cx + 125 * sc, cx - 80 * sc, k), lerp(ey - 115 * sc, ey + 75 * sc, k), c1, 1 - u * 0.5, 18 * sc, true, 0.92);
          p.line(cx + 125 * sc, ey - 115 * sc, lerp(cx + 125 * sc, cx - 80 * sc, k), lerp(ey - 115 * sc, ey + 75 * sc, k), c4, 1 - u * 0.4, 4 * sc, true, 1.0);
          if (u > 0.25) H.crackWeb(p, cx, ey + 14 * sc, 12, 160 * sc, (u - 0.25) / 0.75, c1, c2, c4, 1629, 1 - u);
        }
        p.flushBloom(0.94);
      },
    };

    // V3: 대도서관 거대 책장 회랑 & 황금 침묵 인장 붕괴
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.prismShatter(p, ex, ey, 18, t, 54 * sc, sc, c1, c2, c4, 1631);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.roseWindow(p, ex, ey, 58 * sc * easeOut(t), t * 2, c2, c3, c1, c4, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.cascadeDetonations(p, [[W * 0.2, ey], [W * 0.5, ey - 14 * sc], [W * 0.8, ey], [W * 0.35, ey + 16 * sc], [W * 0.65, ey + 16 * sc], [W * 0.5, ey]], t, 30 * sc, c0, c2, c1, c3, c4, 1633);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 좌우 원근 대도서관 거대 책장 회랑 + 7연 황금 책장 광선 + 2프레임 임팩트 후 초대형 황금 침묵 인장!
        for (let s = 0; s < 4; s++) {
          const bx = s * 18 * sc;
          p.rect(bx, H * 0.06, 14 * sc, H * 0.88, c0, env * 0.88, false, 0);
          p.rect(W - bx - 14 * sc, H * 0.06, 14 * sc, H * 0.88, c0, env * 0.88, false, 0);
          for (let row = 0; row < 7; row++) {
            p.rect(bx + 2, H * (0.12 + row * 0.11), 10 * sc, 4 * sc, row % 2 ? c1 : c2, env * 0.8, true, 0.72);
            p.rect(W - bx - 12 * sc, H * (0.12 + row * 0.11), 10 * sc, 4 * sc, row % 2 ? c2 : c1, env * 0.8, true, 0.72);
          }
        }
        H.beamBarrage(p, [0, 1, 2, 3, 4, 5, 6].map((i) => ({ t0: 0.10 + i * 0.08, dur: 0.24, x0: i % 2 === 0 ? 55 * sc : W - 55 * sc, y0: H * (0.16 + i * 0.08), x1a: cx, y1a: ey, w: 12 })), t, sc, c2, c1, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.72) {
          const u = (t - 0.72) / 0.28;
          H.roseWindow(p, cx, ey, 84 * sc * easeOutQuint(u), u * 2, c2, c3, c1, c4, 1 - u * 0.6);
          p.line(cx - 64 * sc, ey - 64 * sc, cx + 64 * sc, ey + 64 * sc, c2, 1 - u * 0.5, 6, true, 1.0);
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 만년 깃펜 황금 캘리그라피 결계 & 버건디 봉인 체인
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.chainArc(p, [[ex - 52 * sc, ey + 36 * sc], [ex + 46 * sc, ey - 24 * sc], [ex - 36 * sc, ey - 30 * sc], [ex, ey]], t, 3 * sc, c1, c2, c4, 1641);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 4, 78 * sc, 42 * sc, t, sc, (ox, oy, a, al) => p.pixelFeather(ox, oy, a, 14 * sc, c2, c1, c4, al), c1, c4, 1642);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const pts = [[W * 0.14, ey - 16 * sc], [W * 0.86, ey - 16 * sc], [W * 0.14, ey + 16 * sc], [W * 0.86, ey + 16 * sc], [W * 0.5, ey - 24 * sc], [W * 0.5, ey + 24 * sc]];
        H.chainArc(p, pts, t, 3.5 * sc, c2, c1, c4, 1643);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 만년 깃펜 황금 캘리그라피 거대 리본 필기 + 적 6인 버건디 봉인 체인 + 이중 육각 결계!
        const prog = easeOut(clamp01(t / 0.76));
        for (let i = 0; i <= 84; i++) {
          const u = (i / 84) * prog;
          const x = cx + Math.sin(u * Math.PI * 5) * 118 * sc * (1 - u * 0.2);
          const y = lerp(H * 0.88, ey - 32 * sc, u);
          p.disc(x, y, (3.5 + Math.sin(u * Math.PI) * 3.5) * sc, i % 4 === 0 ? c4 : c1, env, true, 0.92);
        }
        const pts = o && o.soloSprite
          ? [[W * 0.2, H * 0.24], [W * 0.8, H * 0.24], [W * 0.5, H * 0.5], [W * 0.2, H * 0.76], [W * 0.8, H * 0.76]]
          : [[W * 0.2, H * 0.16], [W * 0.8, H * 0.16], [W * 0.2, H * 0.30], [W * 0.8, H * 0.30], [W * 0.5, H * 0.22]];
        H.chainArc(p, pts, clamp01(t / 0.80), 4 * sc, c2, c1, c4, 1645);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.74) {
          M.hexOutline(p, cx, ey, 84 * sc * easeOut((t - 0.74) / 0.26), c2, 1 - (t - 0.74) / 0.26, 4);
          M.hexOutline(p, cx, H * 0.74, 108 * sc * easeOut((t - 0.74) / 0.26), c1, 1 - (t - 0.74) / 0.26, 4);
        }
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.jiwoo = {
      v1: mkVer("v1", "V1 · 초대형 버건디 고서 & 60장 양피지 폭풍", "v1 60양피지 폭풍", "대형 고서 개방 · 60페이지 회오리", "중앙에 거대한 버건디 고서가 펼쳐지며 60장의 양피지 토네이도가 적 전체를 침묵시키는 구도.", "#1A1318", P1, makeJiwooSkills("60양피지 폭풍", "colossal opened burgundy grimoire unleashing a 60-page parchment tornado", "거대 버건디 고서와 60양피지 폭풍"), R1),
      v2: mkVer("v2", "V2 · 책의 기사 7연 대검 난무 & 쌍대검 X자 강림", "v2 기사 쌍대검", "7연 대검 난무 · 쌍대검 대균열", "잉크·금박 책의 기사가 7연속 대검 난무 후 초대형 쌍대검을 X자로 꽂아 대균열을 내는 구도.", "#131422", P2, makeJiwooSkills("기사 쌍대검 난무", "ink-gold Book Knight executing 7 greatsword slashes before plunging twin greatswords in an X-cross", "책의 기사 7연 난무와 쌍대검 강림"), R2),
      v3: mkVer("v3", "V3 · 대도서관 책장 회랑 & 황금 침묵 인장", "v3 책장 회랑", "원근 책장 회랑 · 7연 광선 인장", "좌우 대도서관 책장 회랑에서 7연 황금 광선이 쏟아지고 초대형 침묵 인장이 찍히는 구도.", "#1B1412", P3, makeJiwooSkills("책장 회랑 침묵", "towering library bookshelves firing 7 golden beams into a giant rose-window silence seal", "대도서관 책장 회랑과 침묵 인장"), R3),
      v4: mkVer("v4", "V4 · 깃펜 황금 캘리그라피 결계 & 버건디 봉인 체인", "v4 캘리그라피", "황금 필기체 · 버건디 봉인체인", "만년 깃펜이 황금 캘리그라피 결계를 써 내려가며 적을 버건디 봉인 체인으로 묶는 구도.", "#1D1019", P4, makeJiwooSkills("캘리그라피 체인", "golden calligraphic script sweeping up the arena binding foes in burgundy seal chains", "황금 캘리그라피 결계와 봉인 체인"), R4),
    };
  })();
})();
