(function () {
  // =========================================================================
  // ★ PRO v2 VFX PACK #08~#11: 세아(sea), 유나(yuna), 카린(karin), 소라(sora)
  // - 각 캐릭터 현재 공식 4스킬 기준 × 중복 ZERO 4버전 (v1~v4)
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  if (!E || !M) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, hash1 } = E;
  window.CHAR_VFX_REGISTRY = window.CHAR_VFX_REGISTRY || {};

  function mkSkill(id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events) {
    return { id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events };
  }
  function mkVer(id, label, short, sub, desc, bgHex, PALETTE, SKILLS, RENDERERS) {
    return { id, label, short, sub, desc, canvasW: 300, canvasH: 400, bgHex, PALETTE, SKILLS, createPainter: E.createProPainter, RENDERERS };
  }

  // =========================================================================
  // #08 세아 (sea) — 숲을 지키는 엘프 궁수 (여명 · 딜러)
  // =========================================================================
  (function buildSea() {
    const P1 = [
      { hex: "#0E3D29", name: "고목 딥그린", role: "장궁 음영" },
      { hex: "#249E6B", name: "엘프 에메랄드", role: "활몸·화살 줄기" },
      { hex: "#9BF07F", name: "신록 라임", role: "바람 화살깃" },
      { hex: "#F7E38B", name: "별빛 골드", role: "화살촉 성광" },
      { hex: "#F6FFF2", name: "햇살 순백", role: "관통 코어" },
    ];
    const P2 = [
      { hex: "#0B3324", name: "심림 녹음", role: "회오리 외곽" },
      { hex: "#2FD48B", name: "정령 바람", role: "회오리 본체" },
      { hex: "#B5FF8C", name: "잎새 라임", role: "50장 나뭇잎" },
      { hex: "#62F2D2", name: "바람 베일", role: "풍압 기류" },
      { hex: "#FFFFFF", name: "돌풍 순백", role: "중심 기류 코어" },
    ];
    const P3 = [
      { hex: "#092B33", name: "저격 심청", role: "레이저 그림자" },
      { hex: "#20E09A", name: "록온 에메랄드", role: "조준선·광선" },
      { hex: "#FFE270", name: "표식 골드", role: "6인 표식 록온" },
      { hex: "#8CFCD0", name: "정밀 민트", role: "반사 성광" },
      { hex: "#FFFFFF", name: "스나이프 순백", role: "저격 코어" },
    ];
    const P4 = [
      { hex: "#2E2012", name: "세계수 우드", role: "거목 줄기·가지" },
      { hex: "#38C276", name: "거목 에메랄드", role: "잎관 개화" },
      { hex: "#FFE066", name: "심판 꽃가루", role: "황금 꽃가루 비" },
      { hex: "#B4FF7A", name: "생명 라임", role: "표식 잎새" },
      { hex: "#FFFDF0", name: "성수 순백", role: "심판 코어" },
    ];

    function makeSeaSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "정밀 사격", "뒷줄 우선 단일 100%", 96, 6, 720,
          `${motKo} 스타일의 바람을 가르는 정밀 화살이 적 뒷줄을 우선 관통합니다.`,
          ["F1: 시위 당김 섬광", "F2: 뒷줄 고속 비행", "F3: 뒷줄 대상 명중", "F4: 라임·금빛 성광 폭발", "F5: 나뭇잎 비산", "F6: 풍압 잔광"],
          `2D HD pixel art RPG elf archer VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, single emerald-gold starlight arrow piercing backline enemy with lime wind trails, additive pixel bloom`,
          `2D HD 도트 RPG 엘프 궁수 사격 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 뒷줄 우선 관통 에메랄드·별빛 화살과 바람 잔광, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["eb1"], dmgText: "-1,320", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「삼연사」", "같은 대상 연속 3회 85%", 128, 8, 920,
          `${motKo} 연출로 한 대상에게 3발의 에메랄드 빛 화살을 빈틈없이 연속 꽂아 넣습니다.`,
          ["F1: 3연속 시위 장전", "F2: 1타 화살 관통", "F3: 2타 각도 변주 명중", "F4: 3타 치명 성광 작렬", "F5: 3연 충격파 중첩", "F6: 라임 스파크 폭주", "F7: 잎새 소용돌이", "F8: 잔향 소멸"],
          `2D HD pixel art RPG archer triple-shot VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, rapid 3-arrow emerald and starlight gold volley piercing one target consecutively, crisp pixel bloom`,
          `2D HD 도트 RPG 궁수 3연사 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 단일 대상 3연속 에메랄드·별빛 화살 관통, 가산 픽셀 블룸`,
          [
            { at: 0.24, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,090", dmgCls: "atk" },
            { at: 0.42, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,140", dmgCls: "atk" },
            { at: 0.60, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,210!", dmgCls: "crit" },
          ]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「바람의 화살비」", "랜덤 5회 75%", 160, 8, 1020,
          `${motKo} 구도로 적 진영 곳곳에 5연발 바람 화살비가 무작위로 꽂혀 폭발합니다.`,
          ["F1: 상공 풍압 개방", "F2: 1~2발 사선 낙하", "F3: 3~4발 교차 강타", "F4: 5발 최종 착탄", "F5: 5지점 동시 바람 파동", "F6: 나뭇잎 산개", "F7: 별빛 잔상", "F8: 맑은 산들바람"],
          `2D HD pixel art RPG arrow rain VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, 5 diagonal emerald wind arrows raining down on random enemy spots with leaf bursts, additive pixel bloom`,
          `2D HD 도트 RPG 화살비 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 랜덤 5지점에 쏟아지는 바람의 화살비와 잎새 폭발, 가산 픽셀 블룸`,
          [
            { at: 0.26, shake: "sm", hitEnemies: ["ef0", "eb2"], dmgText: "-980", dmgCls: "atk" },
            { at: 0.50, shake: "sm", hitEnemies: ["ef2", "eb0", "ef1"], dmgText: "-1,040", dmgCls: "crit" },
          ]),
        ult: mkSkill("ult", "궁극기", "u", `「숲의 심판」 · ${verTag}`, "적 전체 230% + 표식(3행동, 55%)", 192, 12, 1520,
          `${motKo} 궁극 구도! 숲의 정령과 별빛의 심판이 적 전체에 230% 광역 피해를 내리고 3행동 표식을 새깁니다.`,
          ["F1: 숲의 성력 각성", "F2: 궁극 모티브 전개", "F3: 적 전체 표식 록온", "F4: 고대비 임팩트 프레임", "F5: 숲의 심판 일제 낙하!", "F6: 적 전체 230% 대격돌", "F7: 에메랄드·황금 폭풍 최고조", "F8: 표식(3행동) 문양 각인", "F9: 잎새·꽃가루 대폭주", "F10: 바람 충격파 확산", "F11: 별빛 잔광 부유", "F12: 숲의 정적 복귀"],
          `2D HD pixel art RPG ultimate forest archer VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, massive full-screen forest judgment striking all enemies with 230% emerald-gold light and glowing target marks, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 엘프 궁수 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 적 전체 230% 광역 타격과 3행동 표식 각인을 동반한 숲의 심판, 임팩트 프레임, 가산 픽셀 블룸`,
          [{ at: 0.42, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "-4,180!", dmgCls: "crit", enemyTag: "표식3T", enemyTagCls: "cc" }]),
      };
    }

    function makeSeaRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const sx = W * 0.5, sy = solo ? H * 0.85 : H * 0.66;
          const ex = W * 0.5, ey = solo ? H * 0.25 : H * 0.18;
          const u = easeOutQuint(clamp01(t / 0.45));
          if (t < 0.68) M.arrow(p, lerp(sx, ex, Math.max(0, u - 0.35)), lerp(sy, ey, Math.max(0, u - 0.35)), lerp(sx, ex, u), lerp(sy, ey, u), c1, c2, c4, sc, 1 - Math.max(0, t - 0.42) * 3);
          if (t >= 0.34) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.34) / 0.66, count: 22, minSpd: 26 * sc, maxSpd: 90 * sc, colA: c2, colB: c3, colCore: c4, seed: 80 + mode });
          p.flushBloom(0.76);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.42 : H * 0.28;
          [-26, 0, 26].forEach((ox, idx) => {
            const u = clamp01((t - idx * 0.14) / 0.56);
            if (u <= 0) return;
            const sx = ex + ox * sc, sy = ey + 115 * sc;
            const k = easeOutQuint(clamp01(u * 1.8));
            M.arrow(p, lerp(sx, ex, Math.max(0, k - 0.42)), lerp(sy, ey, Math.max(0, k - 0.42)), lerp(sx, ex, k), lerp(sy, ey, k), c1, idx === 2 ? c3 : c2, c4, sc * (1 + idx * 0.12), 1 - Math.max(0, u - 0.55) / 0.45);
            if (u > 0.38) p.starFlare(ex, ey, 26 * sc * (1 - u), 26 * sc * (1 - u), c2, c4, 1 - u, 0.9);
          });
          p.flushBloom(0.78);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const targets = solo
            ? [[0.24, 0.36], [0.74, 0.32], [0.48, 0.52], [0.28, 0.68], [0.72, 0.66]]
            : [[0.22, 0.28], [0.78, 0.18], [0.50, 0.26], [0.22, 0.18], [0.76, 0.30]];
          targets.forEach(([fx, fy], idx) => {
            const u = clamp01((t - idx * 0.08) / 0.62);
            if (u <= 0) return;
            const tx = W * fx, ty = H * fy;
            const sx = tx - 48 * sc, sy = ty - 95 * sc;
            const k = easeOutQuint(clamp01(u * 1.9));
            M.arrow(p, lerp(sx, tx, Math.max(0, k - 0.4)), lerp(sy, ty, Math.max(0, k - 0.4)), lerp(sx, tx, k), lerp(sy, ty, k), c1, c2, c4, sc, 1 - Math.max(0, u - 0.55) / 0.45);
            if (u > 0.38) M.ringPts(p, tx, ty, 24 * sc * (u - 0.38) * 1.6, 10 * sc * (u - 0.38) * 1.6, c3, 1 - u, 20, 2, true, 0.85);
          });
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.24;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 상공 거대 세계수 대장궁 + 40연 별빛 화살비 융단폭격!
            const bowY = solo ? H * 0.20 : H * 0.52;
            const pull = Math.sin(clamp01(t / 0.40) * Math.PI);
            if (t < 0.48) {
              for (let i = -24; i <= 24; i++) {
                const u = i / 24;
                const bx = ex + u * 96 * sc;
                const by = bowY - Math.cos(u * Math.PI * 0.5) * 36 * sc;
                p.disc(bx, by, 3 * sc, Math.abs(i) % 3 === 0 ? c3 : c1, 1 - Math.max(0, t - 0.36) * 8, true, 0.85);
              }
              p.line(ex - 96 * sc, bowY, ex, bowY + pull * 34 * sc, c4, 0.9, 1.5, true, 0.95);
              p.line(ex + 96 * sc, bowY, ex, bowY + pull * 34 * sc, c4, 0.9, 1.5, true, 0.95);
            }
            if (t >= 0.36 && t < 0.42) p.impactFrame(ex, ey, t < 0.39 ? 0 : 1, c2, c4, 0.92);
            if (t >= 0.28) {
              const u = (t - 0.28) / 0.72;
              for (let i = 0; i < 40; i++) {
                const au = clamp01(u * 1.65 - hash1(i * 19.3) * 0.55);
                if (au <= 0 || au >= 1) continue;
                const tx = W * (0.08 + hash1(i * 41.7) * 0.84);
                const ty = (solo ? H * 0.32 : H * 0.12) + hash1(i * 23.1) * (solo ? H * 0.58 : H * 0.26);
                const sx = tx - 56 * sc, sy = ty - 110 * sc;
                const k = easeOutQuint(clamp01(au * 1.9));
                M.arrow(p, lerp(sx, tx, Math.max(0, k - 0.38)), lerp(sy, ty, Math.max(0, k - 0.38)), lerp(sx, tx, k), lerp(sy, ty, k), c1, i % 2 ? c2 : c3, c4, sc * 0.9, 1 - au * 0.7);
              }
            }
          } else if (mode === 2) {
            // v2: 수직 거대 정령 바람 토네이도 + 52장 발광 나뭇잎 폭풍!
            if (t >= 0.38 && t < 0.44) p.impactFrame(ex, ey, t < 0.41 ? 0 : 1, c1, c4, 0.88);
            for (let row = 0; row < 28; row++) {
              const u = row / 27;
              const y = lerp(ey + 65 * sc, ey - 105 * sc, u);
              const rx = (22 + u * 96) * sc * env;
              const sway = Math.sin(u * 7 - t * 18) * 16 * sc;
              M.ringPts(p, ex + sway, y, rx, rx * 0.24, row % 3 === 0 ? c3 : row % 2 ? c1 : c2, env * 0.85, 24, 2, true, 0.78);
            }
            for (let i = 0; i < 52; i++) {
              const a = t * 8 + i * 0.6;
              const h = ((t * 1.4 + hash1(i * 17.1)) % 1);
              const r = (24 + h * 105) * sc;
              const lx = ex + Math.cos(a) * r;
              const ly = lerp(ey + 60 * sc, ey - 100 * sc, h);
              M.petal(p, lx, ly, a, (4 + hash1(i * 9.3) * 4) * sc, i % 2 ? c2 : c3, c4, env);
            }
          } else if (mode === 3) {
            // v3: 적 6인 전원 십자 조준 록온 → 동시 에메랄드 레이저 저격!
            const spots = solo
              ? [[0.24, 0.34], [0.5, 0.30], [0.76, 0.34], [0.24, 0.66], [0.5, 0.70], [0.76, 0.66]]
              : [[0.22, 0.18], [0.5, 0.18], [0.78, 0.18], [0.22, 0.30], [0.5, 0.30], [0.78, 0.30]];
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c1, c4, 0.92);
            spots.forEach(([fx, fy], idx) => {
              const tx = W * fx, ty = H * fy;
              const lockR = lerp(34, 14, easeOut(clamp01(t / 0.40))) * sc;
              M.ringPts(p, tx, ty, lockR, lockR, c2, env, 24, 2, true, 0.85);
              p.line(tx - lockR * 1.3, ty, tx + lockR * 1.3, ty, c2, env, 1, true, 0.8);
              p.line(tx, ty - lockR * 1.3, tx, ty + lockR * 1.3, c2, env, 1, true, 0.8);
              if (t >= 0.40) {
                const bu = (t - 0.40) / 0.60;
                const ba = 1 - bu;
                p.line(ex, H * 0.86, tx, ty, c1, ba * 0.9, Math.max(3, 8 * sc * ba), true, 0.9);
                p.line(ex, H * 0.86, tx, ty, c4, ba, Math.max(1, 2.5 * sc), true, 1.0);
                p.starFlare(tx, ty, 24 * sc * ba, 24 * sc * ba, c2, c4, ba, 0.95);
              }
            });
          } else {
            // v4: 화면을 뒤덮는 세계수 거목 가지 개화 + 황금 꽃가루 심판 비!
            const grow = easeOut(clamp01(t / 0.48));
            // 좌우 하단에서 뻗어 올라오는 5줄기 세계수 가지
            for (let b = 0; b < 5; b++) {
              const bx0 = W * (0.12 + b * 0.19);
              const bx1 = W * (0.18 + b * 0.16) + Math.sin(b * 2.1) * 28 * sc;
              const by1 = lerp(ey + 68 * sc, ey - 80 * sc, grow);
              p.line(bx0, ey + 72 * sc, bx1, by1, c0, env * 0.95, Math.max(4, 8 * sc), false, 0.1);
              p.line(bx0, ey + 72 * sc, bx1, by1, c1, env * 0.85, Math.max(2, 4 * sc), true, 0.75);
              if (grow > 0.4) p.disc(bx1, by1, 22 * sc * grow, c1, env * 0.72, true, 0.7);
            }
            if (t >= 0.38 && t < 0.44) p.impactFrame(ex, ey, t < 0.41 ? 0 : 1, c2, c4, 0.9);
            for (let i = 0; i < 64; i++) {
              const pu = (t * 1.45 + hash1(i * 13.7)) % 1;
              const px = W * (0.05 + hash1(i * 31.3) * 0.9) + Math.sin(pu * 8 + i) * 14 * sc;
              const py = lerp(ey - 88 * sc, ey + 76 * sc, pu);
              p.starFlare(px, py, (3 + hash1(i * 7.7) * 5) * sc, (3 + hash1(i * 7.7) * 5) * sc, i % 2 ? c2 : c3, c4, env, 0.9);
            }
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.sea = {
      v1: mkVer("v1", "V1 · 세계수 대장궁 & 40연 별빛 화살비", "v1 40연 화살비", "대장궁 장전 · 40발 별빛 폭격", "거대한 에메랄드 대장궁 활시위가 당겨지고 40발의 사선 별빛 화살비가 적 진영을 융단폭격하는 구도.", "#071A14", P1, makeSeaSkills("40연 화살비", "giant emerald spirit longbow unleashing 40 diagonal starlight arrows", "세계수 대장궁과 40연 별빛 화살비"), makeSeaRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 정령 바람 토네이도 & 나뭇잎 폭풍", "v2 바람 회오리", "수직 돌풍 기둥 · 52장 나뭇잎", "적 진영 중앙을 뚫고 솟구치는 거대 정령 바람 토네이도와 52장의 발광 나뭇잎 폭풍 구도.", "#0B1E18", P2, makeSeaSkills("바람 회오리", "towering vertical emerald spirit tornado swirling with 52 luminous leaves", "정령 바람 토네이도와 52장 나뭇잎 폭풍"), makeSeaRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 6인 표식 록온 & 에메랄드 레이저 저격", "v3 표식 저격", "전원 십자 록온 · 동시 광선 저격", "적 6명 전원에게 황금 십자 표식을 록온한 뒤 에메랄드 광선 화살로 동시 저격하는 구도.", "#06181A", P3, makeSeaSkills("표식 레이저 저격", "6 glowing golden crosshair target locks pierced simultaneously by emerald laser arrows", "6인 표식 록온과 에메랄드 레이저 저격"), makeSeaRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 세계수 거목 개화 & 황금 꽃가루 심판", "v4 세계수 심판", "5줄기 거목 가지 · 64별빛 꽃가루", "전장을 뒤덮는 빛나는 세계수 거목 가지가 개화하며 64개의 황금 꽃가루 심판이 내리는 구도.", "#131A0E", P4, makeSeaSkills("세계수 심판", "radiant world-tree branches blooming overhead raining 64 golden judgment pollen flares", "세계수 거목 개화와 황금 꽃가루 심판"), makeSeaRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #09 유나 (yuna) — 그림자 속의 쿠노이치 (월영 · 암살자)
  // =========================================================================
  (function buildYuna() {
    const P1 = [
      { hex: "#1B1E42", name: "쿠노이치 남색", role: "그림자 음영" },
      { hex: "#F26B9E", name: "선명 머플러 핑크", role: "고속 머플러 궤적" },
      { hex: "#8A3FFC", name: "자수정 보라", role: "인술 오라" },
      { hex: "#D6DCE8", name: "쿠나이 강철", role: "강철 칼날" },
      { hex: "#FFF4FA", name: "섬광 순백", role: "암살 코어" },
    ];
    const P2 = [
      { hex: "#1A0D2B", name: "암야 연막", role: "짙은 연막 구름" },
      { hex: "#9E47FF", name: "맹독 바이올렛", role: "연막·독기" },
      { hex: "#4AE38A", name: "독침 에메랄드", role: "중독 1중첩 독침" },
      { hex: "#FF75B5", name: "암습 핑크", role: "사방 암습 선" },
      { hex: "#F5F0FF", name: "섬광 순백", role: "급소 코어" },
    ];
    const P3 = [
      { hex: "#0F122B", name: "영멸 심흑", role: "4분신 실루엣" },
      { hex: "#7C3AED", name: "그림자 자색", role: "분신 궤적" },
      { hex: "#FF5C9E", name: "영멸 마젠타", role: "4방향 교차 참수" },
      { hex: "#7CE8FF", name: "추가턴 시안", role: "처치 추가행동 섬광" },
      { hex: "#FFFFFF", name: "처형 순백", role: "중앙 교차 코어" },
    ];
    const P4 = [
      { hex: "#14142E", name: "강철 심청", role: "수리검 몸체" },
      { hex: "#E6EBF5", name: "광채 스틸", role: "초대형 회전 4날" },
      { hex: "#F26B9E", name: "회전 핑크", role: "초고속 회전 잔상" },
      { hex: "#A855F7", name: "공간절단 보라", role: "균열 스파크" },
      { hex: "#FFFFFF", name: "백열 칼날", role: "절단 코어" },
    ];

    function makeYunaSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "쿠나이 투척", "뒷줄 단일 100%", 96, 6, 700,
          `${motKo} 스타일로 적 뒷줄을 향해 번개같이 강철 쿠나이를 투척합니다.`,
          ["F1: 그림자 손짓", "F2: 뒷줄 고속 투척", "F3: 쿠나이 급소 관통", "F4: 분홍·자색 스파크", "F5: 머플러 잔상", "F6: 그림자 회수"],
          `2D HD pixel art RPG kunoichi kunai VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, high-speed steel kunai dart with vivid pink scarf trail striking backline enemy, additive pixel bloom`,
          `2D HD 도트 RPG 쿠노이치 쿠나이 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 뒷줄 단일 급소를 꿰뚫는 강철 쿠나이와 분홍 머플러 잔상, 가산 픽셀 블룸`,
          [{ at: 0.34, shake: "sm", hitEnemies: ["eb2"], dmgText: "-1,350", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「그림자 꿰기」", "체력 최저 적 220% + 침묵 1행동(60%, 중독 대상 +20%p)", 128, 8, 880,
          `${motKo} 연출로 체력 최저 적의 그림자를 쿠나이로 꿰뚫어 220% 피해와 침묵 봉인을 겁니다.`,
          ["F1: 최저 체력 적 그림자 포착", "F2: 바닥 그림자 쇠말뚝 투하", "F3: 220% 급소 꿰뚫기", "F4: 자색 침묵 봉인 X자 결박", "F5: 분홍 머플러 고속 회전", "F6: 침묵 문양 점등", "F7: 그림자 잔광 침식", "F8: 어둠 속 소실"],
          `2D HD pixel art RPG shadow bind VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, purple-pink shadow kunai impaling the lowest-HP enemy with a glowing silence seal X-lock, crisp pixel bloom`,
          `2D HD 도트 RPG 암살자 그림자 꿰기 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 체력 최저 적 급소를 꿰뚫고 침묵 봉인을 거는 인술, 가산 픽셀 블룸`,
          [{ at: 0.38, shake: "lg", hitEnemies: ["eb2"], dmgText: "-3,120!", dmgCls: "crit", enemyTag: "침묵1T", enemyTagCls: "cc" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「연막」", "자신 회피 +25%p(2행동) + 랜덤 3명 100% + 중독 1중첩(50%)", 160, 8, 1020,
          `${motKo} 구도로 유나 본체에 회피 연막을 씌우고 적 3명에게 독기 수리검 암습을 날립니다.`,
          ["F1: 연막탄 투척", "F2: 유나 회피 연막 은신", "F3: 랜덤 3인 동시 독 수리검", "F4: 자색·초록 중독 폭발", "F5: 독안개 확산", "F6: 회피 +25%p 잔상 각인", "F7: 보랏빛 연기 침식", "F8: 소리 없는 복귀"],
          `2D HD pixel art RPG ninja smoke bomb VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, deep violet evasion smoke cloud and 3 toxic emerald-pink shuriken ambushes, additive pixel bloom`,
          `2D HD 도트 RPG 쿠노이치 연막 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 자가 회피 은신 연막과 랜덤 3인 중독 수리검 암습, 가산 픽셀 블룸`,
          [
            { at: 0.28, buffAllies: ["hero"], allyPop: "회피 +25%p", allyTag: "회피↑", allyTagCls: "buff" },
            { at: 0.44, shake: "sm", hitEnemies: ["ef0", "eb1", "ef2"], dmgText: "-1,380", dmgCls: "atk", enemyTag: "중독", enemyTagCls: "cc" },
          ]),
        ult: mkSkill("ult", "궁극기", "u", `「영멸」 · ${verTag}`, "체력 최저 적 520%, 처치 시 즉시 추가 행동 1회", 192, 12, 1480,
          `${motKo} 궁극 암살 구도! 체력 최저 적에게 520% 영멸 처형을 꽂아 넣고 처치 시 즉시 추가 행동 섬광을 발동합니다.`,
          ["F1: 칠흑 암살 선언", "F2: 체력 최저 적 표적 고정", "F3: 궁극 인법 전개", "F4: 2프레임 흑백 임팩트", "F5: 520% 영멸 일격 작렬!", "F6: 분홍·자색 절단 폭풍", "F7: 암흑 공간 균열", "F8: 대상 처치 판정 섬광", "F9: 즉시 추가 행동 시안 오라!", "F10: 머플러 잔상 회수", "F11: 흩어지는 그림자 파편", "F12: 무음 종결"],
          `2D HD pixel art RPG ultimate ninja assassination VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, lethal 520% single-target shadow execution with vivid pink scarf trails, high-contrast impact frame, and extra-turn cyan flash, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 암살자 영멸 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 체력 최저 적 520% 처형과 처치 시 즉시 추가 행동 섬광, 임팩트 프레임, 가산 픽셀 블룸`,
          [
            { at: 0.40, shake: "lg", hitEnemies: ["eb2"], dmgText: "영멸 -8,940!", dmgCls: "crit" },
            { at: 0.72, buffAllies: ["hero"], allyPop: "처치! 추가 행동!", allyTag: "추가턴!", allyTagCls: "gold" },
          ]),
      };
    }

    function makeYunaRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const sx = W * 0.5, sy = solo ? H * 0.84 : H * 0.66;
          const ex = solo ? W * 0.5 : W * 0.78, ey = solo ? H * 0.24 : H * 0.18;
          const u = easeOutQuint(clamp01(t / 0.44));
          const kx = lerp(sx, ex, u), ky = lerp(sy, ey, u);
          if (t < 0.65) {
            p.line(sx, sy, kx, ky, c1, 1 - t, Math.max(2, 4 * sc), true, 0.85);
            M.shuriken(p, kx, ky, 12 * sc, t * 22, c3, c4, 1 - Math.max(0, t - 0.4) * 3);
          }
          if (t >= 0.34) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.34) / 0.66, count: 20, minSpd: 28 * sc, maxSpd: 92 * sc, colA: c1, colB: c2, colCore: c4, seed: 90 + mode });
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = solo ? W * 0.5 : W * 0.78, ey = solo ? H * 0.5 : H * 0.18;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 위에서 꽂히는 그림자 말뚝 + X자 침묵 봉인
          const drop = easeOutQuint(clamp01(t / 0.38));
          p.line(ex, ey - 95 * sc, ex, lerp(ey - 95 * sc, ey + 18 * sc, drop), c2, env, Math.max(4, 9 * sc), true, 0.85);
          p.line(ex, ey - 95 * sc, ex, lerp(ey - 95 * sc, ey + 18 * sc, drop), c4, env, Math.max(2, 3 * sc), true, 1.0);
          if (t >= 0.30) {
            const u = (t - 0.30) / 0.70;
            const s = 38 * sc * easeOut(u);
            p.line(ex - s, ey - s, ex + s, ey + s, c1, 1 - u, Math.max(3, 5 * sc), true, 0.85);
            p.line(ex + s, ey - s, ex - s, ey + s, c1, 1 - u, Math.max(3, 5 * sc), true, 0.85);
            p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 28, minSpd: 32 * sc, maxSpd: 108 * sc, colA: c1, colB: c2, colCore: c4, seed: 91 + mode });
          }
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ax = W * 0.5, ay = solo ? H * 0.68 : H * 0.66;
          // 유나 자가 회피 연막 구름
          p.organicBurst({ cx: ax, cy: ay, progress: clamp01(t / 0.85), scale: 42 * sc, clusters: 10, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 920 });
          const hits = solo ? [[0.24, 0.30], [0.5, 0.24], [0.76, 0.30]] : [[0.22, 0.28], [0.5, 0.18], [0.78, 0.28]];
          hits.forEach(([fx, fy], idx) => {
            const u = clamp01((t - 0.14 - idx * 0.08) / 0.68);
            if (u <= 0) return;
            const tx = W * fx, ty = H * fy;
            M.shuriken(p, tx, ty, 18 * sc, u * 18, c2, c4, 1 - u);
            M.ringPts(p, tx, ty, 28 * sc * easeOut(u), 16 * sc * easeOut(u), c3, 1 - u, 24, 2, true, 0.85);
          });
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = solo ? W * 0.5 : W * 0.72, ey = solo ? H * 0.48 : H * 0.22;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 화면을 지그재그로 가로지르는 초대형 선명 분홍 머플러 궤적 + 28발 강철 쿠나이 폭우!
            for (let i = 0; i <= 54; i++) {
              const u = i / 54;
              if (u > clamp01(t * 2.1)) break;
              const x = W * (0.1 + 0.8 * ((Math.sin(u * Math.PI * 3.5) + 1) * 0.5));
              const y = lerp(H * 0.86, ey - 32 * sc, u);
              const w = (10 + Math.sin(u * Math.PI) * 14) * sc;
              p.rect(x - w * 0.5, y - 4 * sc, w, 8 * sc, c1, env * 0.92, true, 0.88);
              p.rect(x - w * 0.2, y - 1 * sc, w * 0.4, 2 * sc, c4, env, true, 0.95);
            }
            if (t >= 0.36 && t < 0.42) p.impactFrame(ex, ey, t < 0.39 ? 0 : 1, c1, c4, 0.95);
            if (t >= 0.32) {
              const u = (t - 0.32) / 0.68;
              for (let i = 0; i < 28; i++) {
                const a = (i / 28) * Math.PI * 2 + 0.3;
                const dist = lerp(135 * sc, 6 * sc, easeOutQuint(clamp01(u * 1.8)));
                const kx = ex + Math.cos(a) * dist, ky = ey + Math.sin(a) * dist;
                p.line(kx + Math.cos(a) * 18 * sc, ky + Math.sin(a) * 18 * sc, kx, ky, c3, 1 - u * 0.7, 2.5, true, 0.9);
              }
              p.organicBurst({ cx: ex, cy: ey, progress: u, scale: 68 * sc, clusters: 12, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 901 });
            }
          } else if (mode === 2) {
            // v2: 전장을 뒤덮는 짙은 자색 연막 + 사방 8방향 맹독 독침 중앙 암습!
            for (let i = 0; i < 12; i++) {
              const sx = ex + Math.cos(i * 1.1) * 78 * sc;
              const sy = ey + Math.sin(i * 1.3) * 56 * sc;
              p.disc(sx, sy, (26 + hash1(i * 17) * 20) * sc * env, i % 2 ? c0 : c1, env * 0.68, false, 0.25);
            }
            if (t >= 0.36 && t < 0.42) p.impactFrame(ex, ey, t < 0.39 ? 0 : 1, c2, c4, 0.95);
            if (t >= 0.30) {
              const u = (t - 0.30) / 0.70;
              for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2 + 0.2;
                const d0 = 140 * sc, d1 = lerp(d0, -40 * sc, easeOutQuint(clamp01(u * 2.1)));
                p.line(ex + Math.cos(a) * d0, ey + Math.sin(a) * d0, ex + Math.cos(a) * d1, ey + Math.sin(a) * d1, i % 2 ? c2 : c3, 1 - u, Math.max(3, 6 * sc), true, 0.9);
                p.line(ex + Math.cos(a) * d0, ey + Math.sin(a) * d0, ex + Math.cos(a) * d1, ey + Math.sin(a) * d1, c4, 1 - u, 1.5, true, 1.0);
              }
              p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 44, minSpd: 40 * sc, maxSpd: 145 * sc, colA: c2, colB: c1, colCore: c4, seed: 902 });
            }
          } else if (mode === 3) {
            // v3: 4분신 사각 포위 → 4방향 동시 중앙 X+십자 영멸 참수!
            const dirs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            if (t < 0.44) {
              const u = easeOut(t / 0.44);
              dirs.forEach(([dx, dy]) => {
                const px = ex + dx * lerp(110, 48, u) * sc, py = ey + dy * lerp(110, 48, u) * sc;
                p.disc(px, py, 12 * sc, c1, 0.9, true, 0.8);
                p.starFlare(px, py, 16 * sc, 6 * sc, c2, c4, 0.95, 0.9);
              });
            }
            if (t >= 0.38 && t < 0.44) p.impactFrame(ex, ey, t < 0.41 ? 0 : 1, c2, c4, 1.0);
            if (t >= 0.38) {
              const u = (t - 0.38) / 0.62;
              const a = 1 - u;
              dirs.forEach(([dx, dy]) => {
                p.line(ex - dx * 130 * sc, ey - dy * 130 * sc, ex + dx * 130 * sc, ey + dy * 130 * sc, c2, a, Math.max(5, 11 * sc * a), true, 0.92);
                p.line(ex - dx * 130 * sc, ey - dy * 130 * sc, ex + dx * 130 * sc, ey + dy * 130 * sc, c4, a, Math.max(2, 3 * sc), true, 1.0);
              });
              p.starFlare(ex, ey, 95 * sc * a, 95 * sc * a, c3, c4, a, 1.0);
            }
          } else {
            // v4: 초대형 4날 회전 광채 수리검 돌진 & 암흑 공간 절단!
            if (t >= 0.38 && t < 0.44) p.impactFrame(ex, ey, t < 0.41 ? 0 : 1, c2, c4, 0.95);
            const r = (18 + 86 * easeOutQuint(clamp01(t / 0.46))) * sc;
            const fade = 1 - Math.max(0, t - 0.65) / 0.35;
            M.ringPts(p, ex, ey, r * 1.08, r * 1.08, c2, fade * 0.9, 44, 4, true, 0.85);
            M.shuriken(p, ex, ey, r, t * 28, c1, c4, fade);
            M.shuriken(p, ex, ey, r * 0.72, -t * 22 + 0.78, c3, c4, fade * 0.85);
            if (t >= 0.40) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.40) / 0.60, count: 48, minSpd: 45 * sc, maxSpd: 160 * sc, colA: c2, colB: c3, colCore: c4, seed: 904 });
          }

          // 처치 시 즉시 추가 행동 시안 섬광 (유나 위치)
          if (t >= 0.70) {
            const tu = (t - 0.70) / 0.30;
            const hx = W * 0.5, hy = solo ? H * 0.78 : H * 0.66;
            M.ringPts(p, hx, hy, 48 * sc * easeOut(tu), 20 * sc * easeOut(tu), "#7CE8FF", 1 - tu, 32, 3, true, 0.95);
            p.starFlare(hx, hy, 34 * sc * (1 - tu), 14 * sc * (1 - tu), "#7CE8FF", "#FFFFFF", 1 - tu, 0.95);
          }
          p.flushBloom(0.86);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.yuna = {
      v1: mkVer("v1", "V1 · 선명 분홍 머플러 궤적 & 28쿠나이 폭우", "v1 머플러 폭우", "지그재그 분홍 머플러 · 28쿠나이", "화면을 지그재그로 가르는 유나의 선명한 핑크 머플러 궤적과 28발 강철 쿠나이 포위 사격 구도.", "#141029", P1, makeYunaSkills("머플러 폭우", "zigzag vivid pink kunoichi scarf ribbon trail with 28 steel kunai converging", "분홍 머플러 궤적과 28쿠나이 폭우"), makeYunaRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 짙은 자색 연막 & 8방위 맹독 독침", "v2 연막 독침", "암야 자색 연막 · 8방위 암습", "전장을 가리는 짙은 보랏빛 연막 속에서 사방 8방향 맹독 독침이 표적을 꿰뚫는 암습 구도.", "#180D24", P2, makeYunaSkills("연막 독침", "dense purple ninja smoke cloud pierced from 8 directions by toxic emerald needles", "자색 연막과 8방위 독침 암습"), makeYunaRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 4분신 그림자 포위 & X자 영멸 참수", "v3 4분신 영멸", "4분신 포위 · 동시 교차 처형", "4개의 그림자 분신이 사방에서 표적을 포위한 뒤 동시 교차 참수로 520% 영멸을 꽂는 구도.", "#0D0F24", P3, makeYunaSkills("4분신 영멸", "4 shadow clones converging in a square formation into a synchronized X-cross execution slash", "4분신 포위와 동시 교차 영멸"), makeYunaRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 초대형 회전 광채 수리검 & 공간 절단", "v4 거대 수리검", "초고속 4날 수리검 · 공간 파쇄", "화면을 채우는 초대형 강철·자색 이중 회전 수리검이 대상을 갈라버리는 고속 절단 구도.", "#121226", P4, makeYunaSkills("거대 수리검", "colossal dual-spinning razor steel-violet giant shuriken shredding space", "초대형 회전 수리검과 공간 절단"), makeYunaRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #10 카린 (karin) — 서킷의 레이서 (월영 · 암살자)
  // =========================================================================
  (function buildKarin() {
    const P1 = [
      { hex: "#1B1B22", name: "아스팔트 블랙", role: "체커기·타이어 음영" },
      { hex: "#FF7A1A", name: "니트로 오렌지", role: "스피드 터널·화염" },
      { hex: "#FFC845", name: "서킷 골드", role: "배기 불꽃" },
      { hex: "#4AE8FF", name: "터보 시안", role: "니트로 코어 링" },
      { hex: "#FFFFFF", name: "체커 순백", role: "결승선·섬광 코어" },
    ];
    const P2 = [
      { hex: "#1F1418", name: "카본 다크", role: "타코미터 배경" },
      { hex: "#FF3B30", name: "레드존 크림슨", role: "RPM 레드존 폭발" },
      { hex: "#FF8C1A", name: "드리프트 오렌지", role: "타이어 불꽃 아크" },
      { hex: "#FFD95E", name: "스파크 옐로", role: "노면 마찰 불꽃" },
      { hex: "#FFFFFF", name: "계기판 순백", role: "바늘·코어" },
    ];
    const P3 = [
      { hex: "#161426", name: "나이트 서킷", role: "코너 그림자" },
      { hex: "#FF821F", name: "랩 오렌지", role: "4바퀴 궤적" },
      { hex: "#52EAFF", name: "잔상 시안", role: "순간이동 잔상" },
      { hex: "#FFE066", name: "부스트 옐로", role: "코너링 섬광" },
      { hex: "#FFFFFF", name: "피니시 순백", role: "4연타 코어" },
    ];
    const P4 = [
      { hex: "#081C2C", name: "마하 딥블루", role: "충격파 배경" },
      { hex: "#2EE8FF", name: "플라즈마 시안", role: "초음속 마하 콘" },
      { hex: "#FF7B1C", name: "애프터버너 오렌지", role: "추진 불꽃" },
      { hex: "#9EFFFF", name: "소닉붐 아쿠아", role: "음속 링" },
      { hex: "#FFFFFF", name: "초음속 순백", role: "마하 코어" },
    ];

    function makeKarinSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "스피드 대시", "속도 최저 적 단일 100%", 96, 6, 680,
          `${motKo} 스타일로 속도가 가장 느린 적을 초고속 오렌지 드리프트로 추월 타격합니다.`,
          ["F1: 스타트 부스트", "F2: 고속 오렌지 대시", "F3: 속도 최저 적 충돌", "F4: 노면 불꽃 스파크", "F5: 시안 배기 잔상", "F6: 코너 탈출"],
          `2D HD pixel art RPG street racer dash VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, high-speed nitro orange drift impact hitting slowest enemy with cyan sparks, additive pixel bloom`,
          `2D HD 도트 RPG 레이서 대시 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 속도 최저 적 추월 니트로 오렌지 타격과 시안 불꽃, 가산 픽셀 블룸`,
          [{ at: 0.34, shake: "sm", hitEnemies: ["ef0"], dmgText: "-1,390", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「슬립스트림」", "적 뒷줄 140%", 128, 8, 920,
          `${motKo} 연출로 공기 저항을 가르는 기류 띠를 끌며 적 뒷줄 3인을 통째로 휩씁니다.`,
          ["F1: 기류 띠 생성", "F2: 뒷줄 고속 진입", "F3: 뒷줄 3인 횡단 돌파", "F4: 와류 충격파 폭발", "F5: 오렌지·시안 풍동 궤적", "F6: 노면 불꽃 비산", "F7: 체커 잔상", "F8: 고속 이탈"],
          `2D HD pixel art RPG slipstream VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, aerodynamic orange-cyan wind tunnel sweeping across the entire enemy back row, crisp pixel bloom`,
          `2D HD 도트 RPG 슬립스트림 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 적 뒷줄 3인을 가로지르는 초고속 공기역학 기류 띠, 가산 픽셀 블룸`,
          [{ at: 0.38, shake: "sm", hitEnemies: ["eb0", "eb1", "eb2"], dmgText: "-1,940", dmgCls: "crit" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「니트로」", "자신 속도 +40(2행동) + 단일 200%", 160, 8, 980,
          `${motKo} 구도로 카린에게 시안·오렌지 니트로 부스터(속도 +40)를 점화한 직후 단일 200% 직선 돌격!`,
          ["F1: 니트로 밸브 개방", "F2: 카린 속도 +40 시안 점화", "F3: 초고속 직선 로켓 돌진", "F4: 단일 대상 200% 강타", "F5: 오렌지 화염 폭풍", "F6: 소닉 링 확산", "F7: 잔상 불꽃", "F8: 부스트 유지"],
          `2D HD pixel art RPG nitro boost strike VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, cyan-orange nitro afterburner self-speed boost launching into a 200% rocket ramming hit, additive pixel bloom`,
          `2D HD 도트 RPG 니트로 돌격 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 속도 +40 니트로 점화 후 단일 200% 직선 로켓 강타, 가산 픽셀 블룸`,
          [
            { at: 0.22, buffAllies: ["hero"], allyPop: "속도 +40!", allyTag: "니트로+40", allyTagCls: "gold" },
            { at: 0.44, shake: "lg", hitEnemies: ["ef1"], dmgText: "-2,860!", dmgCls: "crit" },
          ]),
        ult: mkSkill("ult", "궁극기", "u", `「파이널 랩」 · ${verTag}`, "같은 대상 연속 4회 125%", 192, 12, 1520,
          `${motKo} 궁극 4연타 구도! 단 한 명의 표적을 향해 초고속 4연속 랩(125%×4 = 500%) 피니시를 꽂아 넣습니다.`,
          ["F1: 파이널 랩 스타트!", "F2: 1랩 돌파 (-125%)", "F3: 코너링 불꽃 가속", "F4: 2랩 교차 강타 (-125%)", "F5: 니트로 오버드라이브", "F6: 3랩 초음속 돌파 (-125%)", "F7: 2프레임 레드존 임팩트!", "F8: 4랩 피니시 대충돌! (-125%)", "F9: 체커기·소닉붐 대폭발", "F10: 노면 불꽃 산개", "F11: 배기 잔광", "F12: 결승선 통과"],
          `2D HD pixel art RPG ultimate 4-hit racing finisher VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, 4 consecutive hyper-speed nitro racing strikes hammering one target with checkered flag and sonic boom finale, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 파이널 랩 4연타 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 단일 대상 125% 4연속 초고속 니트로 돌파와 피니시 대충돌, 임팩트 프레임, 가산 픽셀 블룸`,
          [
            { at: 0.20, shake: "sm", hitEnemies: ["ef1"], dmgText: "LAP 1 -1,780", dmgCls: "atk" },
            { at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "LAP 2 -1,840", dmgCls: "atk" },
            { at: 0.52, shake: "sm", hitEnemies: ["ef1"], dmgText: "LAP 3 -1,920", dmgCls: "crit" },
            { at: 0.70, shake: "lg", hitEnemies: ["ef1"], dmgText: "FINAL -2,450!", dmgCls: "crit" },
          ]),
      };
    }

    function makeKarinRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = solo ? W * 0.5 : W * 0.24, ey = solo ? H * 0.5 : H * 0.28;
          const u = easeOutQuint(clamp01(t / 0.44));
          const x1 = lerp(ex - 90 * sc, ex + 40 * sc, u);
          p.line(ex - 90 * sc, ey + 30 * sc, x1, ey - 10 * sc, c1, 1 - t * 0.8, Math.max(4, 9 * sc), true, 0.85);
          p.line(ex - 90 * sc, ey + 30 * sc, x1, ey - 10 * sc, c4, 1 - t * 0.8, Math.max(1, 2.5 * sc), true, 1.0);
          if (t >= 0.32) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.32) / 0.68, count: 24, minSpd: 35 * sc, maxSpd: 110 * sc, colA: c1, colB: c3, colCore: c4, seed: 100 + mode });
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yBack = solo ? H * 0.5 : H * 0.18;
          const front = lerp(-30 * sc, W + 40 * sc, easeOut(t));
          const env = Math.sin(clamp01(t) * Math.PI);
          for (let s = -2; s <= 2; s++) {
            const ly = yBack + s * 9 * sc;
            p.line(Math.max(0, front - 140 * sc), ly, Math.min(W, front), ly, s === 0 ? c4 : s % 2 ? c1 : c3, env, s === 0 ? 4 : 3, true, 0.85);
          }
          if (mode === 1) M.checkerBand(p, Math.max(0, front - 48 * sc), yBack - 16 * sc, 36 * sc, 32 * sc, Math.max(4, Math.floor(8 * sc)), c4, c0, env * 0.75);
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ax = W * 0.5, ay = solo ? H * 0.78 : H * 0.66;
          const ex = W * 0.5, ey = solo ? H * 0.24 : H * 0.28;
          // 니트로 자가 속도 +40 점화 링
          if (t < 0.45) {
            const u = t / 0.45;
            M.ringPts(p, ax, ay, (18 + 42 * u) * sc, (10 + 18 * u) * sc, c3, 1 - u, 32, 3, true, 0.9);
            p.starFlare(ax, ay, 24 * sc * (1 - u), 12 * sc * (1 - u), c1, c4, 1 - u, 0.95);
          }
          if (t >= 0.22) {
            const u = clamp01((t - 0.22) / 0.78);
            const k = easeOutQuint(clamp01(u * 2.2));
            const cy = lerp(ay, ey, k);
            p.line(ax, ay, ex, cy, c1, 1 - u, Math.max(6, 14 * sc), true, 0.9);
            p.line(ax, ay, ex, cy, c3, 1 - u, Math.max(3, 6 * sc), true, 0.95);
            p.line(ax, ay, ex, cy, c4, 1 - u, 2, true, 1.0);
            if (u > 0.30) p.organicBurst({ cx: ex, cy: ey, progress: (u - 0.30) / 0.70, scale: 52 * sc, clusters: 12, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 102 + mode });
          }
          p.flushBloom(0.82);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 상하 체커기 결승선 + 원근 니트로 오렌지 스피드 터널 4연속 돌파!
            M.checkerBand(p, 0, 0, W, 18 * sc, Math.max(5, Math.floor(9 * sc)), c4, c0, env * 0.9);
            M.checkerBand(p, 0, H - 18 * sc, W, 18 * sc, Math.max(5, Math.floor(9 * sc)), c4, c0, env * 0.9);
            // 원근 스피드 터널 링 6겹 고속 확대
            for (let r = 0; r < 6; r++) {
              const ru = (t * 4.5 + r / 6) % 1;
              M.ringPts(p, ex, ey, (14 + ru * 145) * sc, (14 + ru * 145) * sc, r % 2 ? c1 : c3, (1 - ru) * env, 36, 3, true, 0.85);
            }
            if (t >= 0.66 && t < 0.72) p.impactFrame(ex, ey, t < 0.69 ? 0 : 1, c1, c4, 0.95);
            // 4회 교차 돌파선
            [0.16, 0.34, 0.52, 0.68].forEach((t0, idx) => {
              const u = clamp01((t - t0) / 0.26);
              if (u <= 0) return;
              const ang = -0.6 + idx * 0.85;
              const a = 1 - u;
              p.line(ex - Math.cos(ang) * 150 * sc, ey - Math.sin(ang) * 150 * sc, ex + Math.cos(ang) * 150 * sc, ey + Math.sin(ang) * 150 * sc, idx === 3 ? c3 : c1, a, Math.max(4, (8 + idx * 3) * sc * a), true, 0.92);
              p.line(ex - Math.cos(ang) * 150 * sc, ey - Math.sin(ang) * 150 * sc, ex + Math.cos(ang) * 150 * sc, ey + Math.sin(ang) * 150 * sc, c4, a, 2, true, 1.0);
            });
          } else if (mode === 2) {
            // v2: 초대형 타코미터 RPM 게이지 레드존 급상승 + 4연 드리프트 화염 아크!
            const gaugeR = 86 * sc;
            for (let i = 0; i <= 30; i++) {
              const u = i / 30;
              const a = Math.PI * 0.78 + u * Math.PI * 1.44;
              p.disc(ex + Math.cos(a) * gaugeR, ey + Math.sin(a) * gaugeR, u > 0.72 ? 4 * sc : 2.5 * sc, u > 0.72 ? c1 : c2, env * 0.9, true, 0.85);
            }
            // 급가속 RPM 바늘
            const rpmA = lerp(Math.PI * 0.78, Math.PI * 2.22, easeOutQuint(clamp01(t / 0.72))) + Math.sin(t * 60) * 0.05;
            p.line(ex, ey, ex + Math.cos(rpmA) * gaugeR * 0.92, ey + Math.sin(rpmA) * gaugeR * 0.92, c4, env, 3, true, 1.0);
            if (t >= 0.66 && t < 0.72) p.impactFrame(ex, ey, t < 0.69 ? 0 : 1, c1, c4, 0.95);
            [0.18, 0.34, 0.50, 0.68].forEach((t0, idx) => {
              const u = clamp01((t - t0) / 0.34);
              if (u <= 0) return;
              p.taperedArcSlash({ cx: ex, cy: ey, rx: (55 + idx * 14) * sc, ry: (42 + idx * 10) * sc, a0: idx * 1.5 - 2.2, a1: idx * 1.5 + 0.9, maxThick: (18 + idx * 5) * sc, sweep: easeOutQuint(clamp01(u * 2.4)), dissolve: clamp01((u - 0.35) / 0.65), colDark: c0, colMid: c1, colHi: c2, colCore: c4, seed: 1020 + idx });
            });
          } else if (mode === 3) {
            // v3: 표적 주위 4각 서킷 순간이동 4바퀴 잔상 연타!
            const corners = [[-95, -55], [95, -55], [95, 55], [-95, 55]];
            const lapPos = t * 4;
            const cur = Math.min(3, Math.floor(lapPos));
            const frac = lapPos - cur;
            for (let i = 0; i <= cur; i++) {
              const [x0, y0] = corners[i];
              const [x1, y1] = corners[(i + 1) % 4];
              const segU = i === cur ? frac : 1;
              const col = i % 2 === 0 ? c1 : c2;
              p.line(ex + x0 * sc, ey + y0 * sc, ex + lerp(x0, x1, segU) * sc, ey + lerp(y0, y1, segU) * sc, col, env, Math.max(3, 6 * sc), true, 0.88);
              p.line(ex + x0 * sc, ey + y0 * sc, ex, ey, c3, env * 0.75, 2, true, 0.8);
              p.starFlare(ex + x0 * sc, ey + y0 * sc, 14 * sc, 14 * sc, col, c4, env, 0.9);
            }
            if (t >= 0.68 && t < 0.74) p.impactFrame(ex, ey, t < 0.71 ? 0 : 1, c2, c4, 0.95);
            if (t >= 0.68) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.68) / 0.32, scale: 76 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 1039 });
          } else {
            // v4: 4단 중첩 초음속 시안 플라즈마 마하 콘 소닉붐!
            if (t >= 0.66 && t < 0.72) p.impactFrame(ex, ey, t < 0.69 ? 0 : 1, c1, c4, 0.95);
            [0.14, 0.32, 0.50, 0.68].forEach((t0, idx) => {
              const u = clamp01((t - t0) / 0.38);
              if (u <= 0) return;
              const a = 1 - u;
              const coneR = (28 + 95 * easeOut(u)) * sc;
              // 마하 콘 타원 충격파 + 후방 애프터버너 불꽃
              M.ringPts(p, ex, ey + (1 - u) * 35 * sc, coneR, coneR * 0.36, idx % 2 === 0 ? c1 : c2, a, 36, idx === 3 ? 4 : 2.5, true, 0.9);
              p.line(ex, ey - 32 * sc, ex - coneR * 0.85, ey + 52 * sc, c1, a * 0.85, 3, true, 0.85);
              p.line(ex, ey - 32 * sc, ex + coneR * 0.85, ey + 52 * sc, c1, a * 0.85, 3, true, 0.85);
              p.starFlare(ex, ey, 34 * sc * a, 16 * sc * a, c2, c4, a, 0.95);
            });
          }
          p.flushBloom(0.86);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.karin = {
      v1: mkVer("v1", "V1 · 체커기 결승선 & 니트로 스피드 터널", "v1 스피드 터널", "상하 체커기 · 4연 돌파 터널", "상하 흑백 체커기 밴드 사이로 원근 니트로 오렌지 스피드 터널을 4연속 돌파하는 구도.", "#1A0F08", P1, makeKarinSkills("스피드 터널", "top-bottom checkered racing flags with perspective nitro orange speed tunnel and 4-hit slash", "체커기 결승선과 니트로 스피드 터널"), makeKarinRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 타코미터 레드존 & 드리프트 불꽃 4연격", "v2 레드존 드리프트", "RPM 레드존 · 4연 화염 아크", "초대형 계기판 타코미터 바늘이 레드존 끝까지 치솟으며 4연속 드리프트 불꽃 아크가 터지는 구도.", "#160B0B", P2, makeKarinSkills("레드존 드리프트", "giant tachometer needle slamming into redzone triggering 4 flaming drift slash arcs", "타코미터 레드존과 4연 드리프트 불꽃"), makeKarinRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 4각 서킷 순간이동 4랩 잔상 연타", "v3 서킷 4랩", "4코너 고속 선회 · 잔상 집중타", "표적 주위를 4각 서킷 코스로 4바퀴 초고속 선회하며 시안·오렌지 잔상으로 연타하는 구도.", "#14121C", P3, makeKarinSkills("서킷 4랩", "4-corner hyper-speed rectangular circuit laps leaving orange-cyan afterimages converging on target", "4각 서킷 순간이동 4랩 연타"), makeKarinRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 플라즈마 부스터 & 4단 초음속 소닉붐", "v4 초음속 소닉붐", "4단 마하 콘 · 플라즈마 부스터", "시안 플라즈마 마하 콘 충격파가 4단계로 중첩 폭발하는 초음속 소닉붐 4연격 구도.", "#071722", P4, makeKarinSkills("초음속 소닉붐", "4 stacked cyan plasma Mach-cone sonic booms with orange afterburner flares", "4단 플라즈마 마하 콘 소닉붐"), makeKarinRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #11 소라 (sora) — 별을 읽는 별 마법사 (침식 · 마법사)
  // =========================================================================
  (function buildSora() {
    const P1 = [
      { hex: "#0C1536", name: "심야 성운", role: "우주 음영" },
      { hex: "#2E6AE6", name: "코발트 성광", role: "유성 외곽" },
      { hex: "#7FD4FF", name: "아이스 스타", role: "유성 꼬리" },
      { hex: "#F7D774", name: "샴페인 골드", role: "화상 불꽃·별핵" },
      { hex: "#FFFFFF", name: "백열 유성", role: "유성 코어" },
    ];
    const P2 = [
      { hex: "#10163B", name: "성좌 남색", role: "밤하늘" },
      { hex: "#FFE082", name: "12성좌 골드", role: "별자리 연결선" },
      { hex: "#62C2FF", name: "파쇄 스타블루", role: "붕괴하는 별조각" },
      { hex: "#B088FF", name: "방깎 아메시스트", role: "방어력 감소 균열" },
      { hex: "#FFFFFF", name: "성핵 순백", role: "교차 별빛" },
    ];
    const P3 = [
      { hex: "#0D112E", name: "특이점 블랙", role: "초신성 직전 수축" },
      { hex: "#FFCE5C", name: "천구의 골드", role: "3축 회전 천구의" },
      { hex: "#FF7847", name: "초신성 코랄", role: "화상 추뎀 열폭풍" },
      { hex: "#7CE0FF", name: "성간 시안", role: "폭발 충격파" },
      { hex: "#FFFFFF", name: "백열 초신성", role: "임계 폭발 코어" },
    ];
    const P4 = [
      { hex: "#091330", name: "은하 심연", role: "성운 외곽" },
      { hex: "#3878FF", name: "나선 코발트", role: "2팔 나선 성운" },
      { hex: "#8BE4FF", name: "은하수 시안", role: "성광 광선" },
      { hex: "#FFE38A", name: "은하 금사", role: "별가루 띠" },
      { hex: "#FFFFFF", name: "성광 순백", role: "광선 코어" },
    ];

    function makeSoraSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "쌍성탄", "랜덤 2명 80%", 96, 6, 760,
          `${motKo} 스타일의 쌍둥이 별빛 탄환이 랜덤 적 2명에게 동시에 쏟아집니다.`,
          ["F1: 지팡이 별보석 점등", "F2: 쌍성탄 2갈래 발사", "F3: 랜덤 2인 동시 명중", "F4: 코발트·금빛 성광", "F5: 별가루 산개", "F6: 밤하늘 잔광"],
          `2D HD pixel art RPG star mage VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, twin cobalt-gold starlight projectiles striking two random enemies simultaneously, additive pixel bloom`,
          `2D HD 도트 RPG 별 마법사 쌍성탄 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 랜덤 2명 동시 타격 코발트·샴페인골드 쌍성탄, 가산 픽셀 블룸`,
          [{ at: 0.38, shake: "sm", hitEnemies: ["ef0", "eb2"], dmgText: "-1,040", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「유성」", "랜덤 3명 140% + 화상(50%, 감전 대상 +15%p)", 128, 8, 980,
          `${motKo} 연출로 3발의 불타는 별빛 유성이 랜덤 3명에게 떨어져 140% 피해와 화상을 남깁니다.`,
          ["F1: 밤하늘 균열", "F2: 3발 유성 사선 낙하", "F3: 3지점 연쇄 충돌", "F4: 140% 성광 폭발", "F5: 황금 화상 불꽃 점화", "F6: 꼬리 별가루 확산", "F7: 불씨 상승", "F8: 성운 잔향"],
          `2D HD pixel art RPG meteor VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, 3 flaming champagne-gold and cobalt meteors crashing on 3 targets leaving burn embers, crisp pixel bloom`,
          `2D HD 도트 RPG 유성 마법 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 랜덤 3인 낙하 140% 유성 폭격과 화상 불씨, 가산 픽셀 블룸`,
          [{ at: 0.42, shake: "sm", hitEnemies: ["ef1", "eb0", "ef2"], dmgText: "-1,980", dmgCls: "crit", enemyTag: "화상", enemyTagCls: "cc" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「별자리 붕괴」", "적 전체 110% + 방어력 감소 20%(2행동, 45%)", 160, 8, 1080,
          `${motKo} 구도로 적 진영 전체에 거대한 별자리 연결망을 그린 뒤 단숨에 붕괴시켜 방어력을 깎습니다.`,
          ["F1: 6개 별핵 점등", "F2: 황금 별자리 선분 연결", "F3: 별자리 과부하 점멸", "F4: 전체 연결망 동시 붕괴!", "F5: 적 전체 110% 별조각 강타", "F6: 방어력 -20% 균열 각인", "F7: 은하수 파편 비산", "F8: 어두운 성운 소멸"],
          `2D HD pixel art RPG constellation collapse VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, glowing golden zodiac constellation grid shattering across all enemies with defense-down cracks, additive pixel bloom`,
          `2D HD 도트 RPG 별자리 붕괴 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 적 전체를 잇는 별자리 연결망 붕괴와 방어력 감소 균열, 가산 픽셀 블룸`,
          [{ at: 0.46, shake: "sm", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "-1,520", dmgCls: "atk", enemyTag: "방깎20%", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「초신성」 · ${verTag}`, "적 전체 260%, 화상 상태인 적에게 피해 +20%", 192, 12, 1560,
          `${motKo} 궁극 초신성 구도! 적 진영 전체를 태우는 260%(화상 대상 +20%) 대우주 초신성 폭발을 일으킵니다.`,
          ["F1: 우주 성좌 정렬", "F2: 궁극 천체 구도 전개", "F3: 별핵 임계 수축", "F4: 고대비 흑백 임팩트!", "F5: 초신성 260% 백열 대폭발!", "F6: 화상 대상 +20% 열폭풍!", "F7: 전 화면 성광 충격파", "F8: 샴페인골드·코발트 파편", "F9: 2차 성운 링 확산", "F10: 수십 개 별빛 반짝임", "F11: 은하 리본 잔광", "F12: 고요한 밤하늘 복귀"],
          `2D HD pixel art RPG ultimate supernova VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, cosmic supernova detonation blasting all enemies for 260% radiant cobalt-gold starlight with intense burn shockwaves, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 초신성 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 적 전체 260%와 화상 추가 피해를 태우는 대우주 초신성 폭발, 임팩트 프레임, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "초신성 -4,960!", dmgCls: "crit", enemyTag: "화상+20%", enemyTagCls: "gold" }]),
      };
    }

    function makeSoraRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const pts = solo ? [[0.32, 0.34], [0.68, 0.62]] : [[0.22, 0.28], [0.78, 0.18]];
          pts.forEach(([fx, fy], idx) => {
            const tx = W * fx, ty = H * fy;
            const u = easeOutQuint(clamp01((t - idx * 0.08) / 0.56));
            if (u <= 0) return;
            const sx = tx - 40 * sc, sy = ty - 65 * sc;
            const px = lerp(sx, tx, u), py = lerp(sy, ty, u);
            if (u < 0.82) {
              p.line(sx, sy, px, py, c1, 1 - u * 0.5, 3 * sc, true, 0.8);
              p.starFlare(px, py, 10 * sc, 10 * sc, c3, c4, 1, 0.95);
            }
            if (u >= 0.6) p.starFlare(tx, ty, 20 * sc * (1 - u) * 2.5, 20 * sc * (1 - u) * 2.5, c2, c4, (1 - u) * 2.5, 0.9);
          });
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const pts = solo ? [[0.26, 0.42], [0.52, 0.52], [0.76, 0.40]] : [[0.5, 0.28], [0.22, 0.18], [0.78, 0.28]];
          pts.forEach(([fx, fy], idx) => {
            const u = clamp01((t - idx * 0.10) / 0.68);
            if (u <= 0) return;
            const tx = W * fx, ty = H * fy;
            const sx = tx + 65 * sc, sy = ty - 110 * sc;
            const k = easeIn(clamp01(u * 1.9));
            if (u < 0.58) {
              const mx = lerp(sx, tx, k), my = lerp(sy, ty, k);
              p.line(lerp(sx, tx, Math.max(0, k - 0.5)), lerp(sy, ty, Math.max(0, k - 0.5)), mx, my, c1, 0.9, Math.max(4, 8 * sc), true, 0.85);
              p.disc(mx, my, 7 * sc, c3, 1, true, 0.95);
              p.starFlare(mx, my, 12 * sc, 12 * sc, c3, c4, 1, 1.0);
            } else {
              p.organicBurst({ cx: tx, cy: ty, progress: (u - 0.52) / 0.48, scale: 34 * sc, clusters: 9, colSmoke: c0, colDark: c1, colMid: c3, colHi: c2, colCore: c4, seed: 111 + idx });
            }
          });
          p.flushBloom(0.82);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const stars = solo
            ? [[0.2, 0.3], [0.46, 0.22], [0.8, 0.32], [0.72, 0.66], [0.42, 0.74], [0.18, 0.62]]
            : [[0.18, 0.16], [0.48, 0.12], [0.82, 0.18], [0.78, 0.32], [0.46, 0.34], [0.2, 0.30]];
          const shatter = clamp01((t - 0.45) / 0.55);
          const env = Math.sin(clamp01(t) * Math.PI);
          for (let i = 0; i < stars.length; i++) {
            const [x0, y0] = stars[i], [x1, y1] = stars[(i + 1) % stars.length];
            const ox = shatter * (hash1(i * 19) - 0.5) * 45 * sc;
            const oy = shatter * 32 * sc;
            p.line(W * x0 + ox, H * y0 + oy, W * x1 + ox, H * y1 + oy, i % 2 ? c1 : c3, (1 - shatter) * env, 2, true, 0.85);
            p.starFlare(W * x0 + ox, H * y0 + oy, (10 - shatter * 5) * sc, (10 - shatter * 5) * sc, c2, c4, env, 0.9);
          }
          if (shatter > 0) p.stretchedSparks({ cx: W * 0.5, cy: solo ? H * 0.5 : H * 0.24, progress: shatter, count: 36, minSpd: 30 * sc, maxSpd: 120 * sc, colA: c2, colB: c3, colCore: c4, seed: 112 });
          p.flushBloom(0.82);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.24;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 30발 사선 유성우 융단폭격!
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c3, c4, 0.95);
            for (let i = 0; i < 30; i++) {
              const u = clamp01(t * 1.65 - hash1(i * 17.3) * 0.58);
              if (u <= 0 || u >= 1) continue;
              const tx = W * (0.08 + hash1(i * 41.1) * 0.84);
              const ty = (solo ? H * 0.22 : H * 0.10) + hash1(i * 29.7) * (solo ? H * 0.58 : H * 0.26);
              const sx = tx + 85 * sc, sy = ty - 130 * sc;
              const k = easeIn(clamp01(u * 1.8));
              if (u < 0.56) {
                const mx = lerp(sx, tx, k), my = lerp(sy, ty, k);
                p.line(lerp(sx, tx, Math.max(0, k - 0.45)), lerp(sy, ty, Math.max(0, k - 0.45)), mx, my, i % 2 ? c1 : c2, 0.9, Math.max(3, 7 * sc), true, 0.85);
                p.starFlare(mx, my, 10 * sc, 10 * sc, c3, c4, 1, 0.95);
              } else {
                p.organicBurst({ cx: tx, cy: ty, progress: (u - 0.52) / 0.48, scale: 26 * sc, clusters: 7, colSmoke: c0, colDark: c1, colMid: c3, colHi: c2, colCore: c4, seed: 1100 + i });
              }
            }
          } else if (mode === 2) {
            // v2: 12성좌 연결망 전개 → 과부하 대붕괴 & 수백 별조각 파쇄!
            const shatter = clamp01((t - 0.42) / 0.58);
            const pts = [];
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2 + t * 0.5;
              const r = (i % 2 === 0 ? 105 : 62) * sc * (1 + shatter * 0.35);
              pts.push([ex + Math.cos(a) * r, ey + Math.sin(a) * r * 0.72 + shatter * 26 * sc]);
            }
            for (let i = 0; i < 12; i++) {
              const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 12], [x2, y2] = pts[(i + 5) % 12];
              p.line(x0, y0, x1, y1, c1, (1 - shatter) * env, 2, true, 0.85);
              if (i % 2 === 0) p.line(x0, y0, x2, y2, c2, (1 - shatter) * env * 0.75, 1, true, 0.75);
              p.starFlare(x0, y0, (12 - shatter * 6) * sc, (12 - shatter * 6) * sc, i % 2 ? c1 : c2, c4, env, 0.95);
            }
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c1, c4, 0.95);
            if (shatter > 0) p.stretchedSparks({ cx: ex, cy: ey, progress: shatter, count: 56, minSpd: 45 * sc, maxSpd: 165 * sc, colA: c1, colB: c2, colCore: c4, seed: 1120 });
          } else if (mode === 3) {
            // v3: 3축 회전 황금 천구의 임계 수축 → 백열 초신성 대폭발!
            if (t < 0.42) {
              const u = t / 0.42;
              const r = lerp(108, 12, easeIn(u)) * sc;
              M.ringPts(p, ex, ey, r, r, c1, 0.95, 44, 3, true, 0.9);
              M.ringPts(p, ex, ey, r, r * 0.36, c2, 0.9, 36, 2, true, 0.85);
              M.ringPts(p, ex, ey, r * 0.36, r, c3, 0.9, 36, 2, true, 0.85);
              p.disc(ex, ey, (6 + 18 * u) * sc, c4, 1, true, 1.0);
            }
            if (t >= 0.40 && t < 0.48) p.impactFrame(ex, ey, t < 0.44 ? 0 : 1, c2, c4, 1.0);
            if (t >= 0.44) {
              const u = (t - 0.44) / 0.56;
              p.organicBurst({ cx: ex, cy: ey, progress: u, scale: 115 * sc, clusters: 16, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 1130 });
              M.ringPts(p, ex, ey, 165 * sc * easeOut(u), 165 * sc * easeOut(u), c3, 1 - u, 48, 4, true, 0.95);
              p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 58, minSpd: 55 * sc, maxSpd: 185 * sc, colA: c1, colB: c2, colCore: c4, seed: 1131 });
            }
          } else {
            // v4: 2팔 나선 은하 성운 대선회 + 중심 코발트 성광 광선 관통!
            for (let arm = 0; arm < 2; arm++) {
              for (let i = 0; i < 44; i++) {
                const u = i / 43;
                const a = arm * Math.PI + u * Math.PI * 3.4 - t * 6;
                const r = u * 124 * sc;
                const x = ex + Math.cos(a) * r, y = ey + Math.sin(a) * r * 0.62;
                p.disc(x, y, Math.max(1.5, (5.5 - u * 3) * sc), i % 3 === 0 ? c3 : i % 2 ? c2 : c1, env * 0.9, true, 0.82);
              }
            }
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c1, c4, 0.95);
            if (t >= 0.36) {
              const u = (t - 0.36) / 0.64;
              const bw = 46 * sc * Math.sin(u * Math.PI);
              p.rect(ex - bw * 0.5, 0, bw, H, c1, 0.65, true, 0.9);
              p.rect(ex - bw * 0.22, 0, bw * 0.44, H, c4, 0.95, true, 1.0);
              p.starFlare(ex, ey, 90 * sc * (1 - u), 34 * sc * (1 - u), c2, c4, 1 - u, 1.0);
            }
          }
          p.flushBloom(0.86);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.sora = {
      v1: mkVer("v1", "V1 · 30발 사선 유성우 대폭격", "v1 30유성우", "30발 사선 유성 · 연쇄 폭발", "코발트와 샴페인골드 꼬리를 끄는 30발의 사선 유성우가 적 진영을 융단폭격하는 구도.", "#091026", P1, makeSoraSkills("30유성우", "30 diagonal blazing cobalt and champagne-gold meteors carpet-bombing enemies", "30발 사선 유성우 대폭격"), makeSoraRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 12성좌 연결망 붕괴 & 별조각 파쇄", "v2 성좌 붕괴", "12각 성좌망 · 일괄 별조각 파쇄", "하늘에 그려진 12성좌 황금 연결망이 임계 과부하로 깨지며 수십 개의 별조각이 쏟아지는 구도.", "#0C1430", P2, makeSoraSkills("성좌 붕괴", "12-star golden zodiac web shattering in midair into cascading starlight shards", "12성좌 연결망 붕괴와 별조각 파쇄"), makeSoraRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 3축 황금 천구의 수축 & 백열 초신성", "v3 천구의 초신성", "3축 천구의 수축 · 백열 대폭발", "3축으로 회전하는 황금 천구의가 중심 특이점으로 수축한 직후 백열 초신성으로 대폭발하는 구도.", "#0A0E24", P3, makeSoraSkills("천구의 초신성", "3-axis golden armillary sphere collapsing into a singularity and exploding as a blinding supernova", "황금 천구의 수축과 백열 초신성"), makeSoraRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 2팔 나선 은하 성운 & 성광 광선", "v4 나선 은하", "2팔 회전 은하 · 수직 성광 광선", "거대한 2팔 나선 은하 성운이 소용돌이치며 중심에서 수직 코발트 성광 광선이 관통하는 구도.", "#08132B", P4, makeSoraSkills("나선 은하 광선", "giant 2-arm spiral galaxy nebula firing a vertical cobalt-gold starlight beam", "나선 은하 성운과 수직 성광 광선"), makeSoraRenderers(4, P4)),
    };
  })();
})();
