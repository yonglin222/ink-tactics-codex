(function () {
  // =========================================================================
  // ★ PRO v2 VFX PACK #04~#07: 리아(ria), 루미(rumi), 연화(yeonhwa), 린(rin)
  // - 각 캐릭터 현재 공식 4스킬 기준 × 중복 ZERO 4버전 (v1~v4)
  // - 300×400 PRO 엔진 v2 (가산 픽셀 블룸 · 노이즈 침식 · 속도 스파크 · 임팩트 프레임)
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  if (!E || !M) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1 } = E;
  window.CHAR_VFX_REGISTRY = window.CHAR_VFX_REGISTRY || {};

  function mkSkill(id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events) {
    return { id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events };
  }

  function mkVer(id, label, short, sub, desc, bgHex, PALETTE, SKILLS, RENDERERS) {
    return {
      id, label, short, sub, desc,
      canvasW: 300, canvasH: 400, bgHex, PALETTE, SKILLS,
      createPainter: E.createProPainter,
      RENDERERS,
    };
  }

  // =========================================================================
  // #04 리아 (ria) — 바다를 지키는 수영 강사 (연옥 · 딜탱)
  // =========================================================================
  (function buildRia() {
    const P = [
      { hex: "#0B1E36", name: "심해 네이비", role: "수영복·외곽 음영" },
      { hex: "#19BFA0", name: "에메랄드 틸", role: "주력 파도·수압" },
      { hex: "#4CC9F0", name: "청량 아쿠아", role: "물보라 하이라이트" },
      { hex: "#F58AD9", name: "파레오 핑크", role: "수면 파문·포인트" },
      { hex: "#F2FFFF", name: "포말 순백", role: "물거품 코어" },
    ];
    const P2 = [
      { hex: "#1B1638", name: "석양 인디고", role: "파문 외곽" },
      { hex: "#FF6FB5", name: "선셋 핑크", role: "구조 부표·파문" },
      { hex: "#23D5B4", name: "민트 파도", role: "보호막 수막" },
      { hex: "#FFD269", name: "구조 옐로", role: "부표 줄무늬" },
      { hex: "#FFFFFF", name: "순백 포말", role: "충격 코어" },
    ];
    const P3 = [
      { hex: "#061A29", name: "딥 오션", role: "작살 그림자" },
      { hex: "#00B4D8", name: "수압 시안", role: "작살 광선" },
      { hex: "#48F0C8", name: "아쿠아 민트", role: "물기둥 커튼" },
      { hex: "#FF8FE0", name: "산호 핑크", role: "치유 물방울" },
      { hex: "#EFFFFF", name: "백열 물꽃", role: "관통 코어" },
    ];
    const P4 = [
      { hex: "#071326", name: "심연 블루", role: "와류 배경" },
      { hex: "#13D4B0", name: "수호 틸", role: "반구형 수호돔" },
      { hex: "#6CE5FF", name: "돌고래 시안", role: "쌍둥이 물결 돌고래" },
      { hex: "#F7A1E3", name: "진주 핑크", role: "치유 거품" },
      { hex: "#FFFFFF", name: "성광 포말", role: "교차 코어" },
    ];

    function makeRiaSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "파도 강타", "단일 100% + 자신 최대 체력 3% 회복", 96, 6, 760,
          `${motKo} 스타일의 물보라 타격과 동시에 리아 본체에 청량한 에메랄드 치유 거품이 피어오릅니다.`,
          ["F1: 수압 응축", "F2: 고속 수격 투사", "F3: 에메랄드 물보라 작렬", "F4: 분홍 수면 파문 확산", "F5: 리아 자가 회복 거품", "F6: 포말 잔광 소멸"],
          `2D HD pixel art RPG VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, emerald teal and translucent pink water splash strike with self-heal bubbles, crisp additive pixel bloom, transparent background`,
          `2D HD 도트 RPG 스킬 이펙트 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 에메랄드 틸과 분홍 파레오 물보라 단일 타격 및 자가 회복 거품, 가산 픽셀 블룸, 투명 배경`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,180", dmgCls: "atk" }, { at: 0.56, buffAllies: ["hero"], allyPop: "+3% HP", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「구조 신호」", "체력 최저 아군 보호막(리아 최대 체력 15%) + 피해 공유 50%(2행동)", 128, 8, 980,
          `${motKo} 연출로 체력 최저 아군에게 수막 보호막을 전개하고 리아와 피해 공유 연결선을 잇습니다.`,
          ["F1: 구조 신호 발신", "F2: 호루라기 음파·부표 전개", "F3: 최저 체력 아군 록온", "F4: 리아↔아군 수압 링크 연결", "F5: 15% 보호막 돔 확정", "F6: 피해 공유 50% 각인", "F7: 분홍 물결 맥동", "F8: 투명 수막 유지"],
          `2D HD pixel art RPG VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, lifeguard rescue barrier shield and glowing aqua-pink tether link connecting two allies, additive pixel bloom`,
          `2D HD 도트 RPG 스킬 이펙트 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 체력 최저 아군 구조 보호막과 피해 공유 아쿠아-핑크 연결선, 가산 픽셀 블룸`,
          [{ at: 0.42, buffAllies: ["ab2", "hero"], allyPop: "보호막 + 공유", shield: true, allyTag: "피해공유50%", allyTagCls: "buff" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「해일」", "적 앞줄 140% + 속도 감소 -20(2행동, 45%)", 160, 8, 1060,
          `${motKo} 구도로 적 앞줄 3칸을 가로지르며 거센 해일을 덮쳐 속도 감소 디버프를 겁니다.`,
          ["F1: 해수면 융기", "F2: 앞줄 횡단 수벽 형성", "F3: 거대 물보라 쇄도", "F4: 앞줄 3인 동시 타격", "F5: 감속 소용돌이 발동", "F6: 포말 비산", "F7: 핑크 수면 잔물결", "F8: 해수 침전"],
          `2D HD pixel art RPG VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, wide front-row sweeping emerald tidal wave crashing with speed-down water vortexes, crisp pixel art bloom`,
          `2D HD 도트 RPG 스킬 이펙트 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 적 앞줄을 휩쓰는 에메랄드 해일과 속도 감소 물결 소용돌이, 도트 블룸`,
          [{ at: 0.40, shake: "sm", hitEnemies: ["ef0", "ef1", "ef2"], dmgText: "-1,890", dmgCls: "crit", enemyTag: "속도-20", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「바다의 수호자」 · ${verTag}`, "적 전체 190% + 아군 전체 최대 체력 12% 회복", 192, 12, 1520,
          `${motKo} 궁극 구도! 적 진영 전체를 바다의 격류로 쓸어버리고 아군 전원에게 12% 치유의 물보라를 뿌립니다.`,
          ["F1: 심해 압력 응축", "F2: 호루라기/수호 문양 개방", "F3: 대양 격류 발진", "F4: 2프레임 임팩트 히트스톱", "F5: 적 전체 190% 대격돌", "F6: 포말 폭풍 최고조", "F7: 아군 진영 치유 물결 전환", "F8: 아군 전체 +12% 회복", "F9: 분홍·아쿠아 거품 승천", "F10: 수면 파문 확산", "F11: 반짝이는 물방울 잔광", "F12: 고요한 바다 복귀"],
          `2D HD pixel art RPG ultimate VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, massive full-screen ocean guardian surge hitting all enemies followed by luminous pink-aqua healing sea foam across allies, high-contrast impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 이펙트 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 적 전체를 휩쓰는 바다의 수호자 대격류와 아군 전체 치유 물보라, 고대비 임팩트 프레임, 가산 픽셀 블룸`,
          [
            { at: 0.36, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "-3,420", dmgCls: "crit" },
            { at: 0.64, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "+12% HP", heal: true, allyTag: "수호치유", allyTagCls: "heal" },
          ]),
      };
    }

    // 공통 보조: 수평 해일벽(v1), 부표 파문(v2), 작살 커튼(v3), 와류 돌고래(v4)
    function makeRiaRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.42 : H * 0.28;
          const ax = W * 0.5, ay = solo ? H * 0.72 : H * 0.66;
          if (mode === 1) {
            // 호루라기 음파 링 + 직진 물보라 펀치
            if (t < 0.45) {
              const u = easeOut(t / 0.45);
              M.ringPts(p, lerp(ax, ex, u), lerp(ay, ey, u), 14 * sc * u + 4, 8 * sc * u + 3, c3, 1 - u * 0.4, 28, 2, true, 0.8);
              p.line(ax, ay, lerp(ax, ex, u), lerp(ay, ey, u), c2, 0.9, Math.max(2, 6 * sc), true, 0.85);
            }
            if (t >= 0.32) {
              const u = clamp01((t - 0.32) / 0.68);
              p.organicBurst({ cx: ex, cy: ey, progress: u, scale: 36 * sc, clusters: 10, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 41 });
              p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 24, minSpd: 26 * sc, maxSpd: 92 * sc, colA: c2, colB: c3, colCore: c4, seed: 42 });
            }
          } else if (mode === 2) {
            // 회전 구조 부표 투척 타격
            const u = easeOut(clamp01(t / 0.5));
            const bx = lerp(ax - 30 * sc, ex, u), by = lerp(ay, ey, u) - Math.sin(u * Math.PI) * 26 * sc;
            if (t < 0.72) M.lifebuoy(p, bx, by, 18 * sc, t * 14, c1, c3, c4, clamp01(1 - Math.max(0, t - 0.48) * 3.5));
            if (t >= 0.36) M.ringPts(p, ex, ey, 48 * sc * easeOut((t - 0.36) / 0.64), 22 * sc * easeOut((t - 0.36) / 0.64), c1, 1 - (t - 0.36) / 0.64, 36, 2, true, 0.85);
          } else if (mode === 3) {
            // 수압 작살 사선 찌르기
            const u = easeOutQuint(clamp01(t / 0.42));
            const sx = ex - 65 * sc, sy = ey + 55 * sc;
            const hx = lerp(sx, ex + 18 * sc, u), hy = lerp(sy, ey - 14 * sc, u);
            const a = clamp01(1 - Math.max(0, t - 0.45) * 2.2);
            p.line(sx, sy, hx, hy, c1, a * 0.8, Math.max(3, 7 * sc), true, 0.8);
            p.line(sx, sy, hx, hy, c4, a, Math.max(1, 2 * sc), true, 1.0);
            if (t >= 0.32) p.starFlare(ex, ey, 28 * sc * a, 12 * sc * a, c2, c4, a, 0.9);
          } else {
            // 점프 돌고래 단일 어택
            const u = clamp01(t / 0.72);
            const dx = lerp(ex - 55 * sc, ex + 55 * sc, u);
            const dy = ey + 28 * sc - Math.sin(u * Math.PI) * 58 * sc;
            M.dolphin(p, dx, dy, 1.15 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.1, 1), c2, c3, c4, Math.sin(u * Math.PI));
            if (t >= 0.34) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.34) / 0.66, count: 22, minSpd: 20 * sc, maxSpd: 75 * sc, colA: c1, colB: c2, colCore: c4, seed: 44 });
          }
          // 공통 자가 회복 3% 거품
          if (t >= 0.45) {
            const hu = (t - 0.45) / 0.55;
            for (let i = 0; i < 8; i++) {
              const bx = ax + (hash1(i * 17.3) - 0.5) * 44 * sc;
              const by = ay + 18 * sc - hu * 44 * sc - hash1(i * 9.1) * 16 * sc;
              M.ringPts(p, bx, by, 4 * sc, 4 * sc, i % 2 ? c3 : c2, 1 - hu, 14, 1, true, 0.8);
            }
          }
          p.flushBloom(0.75);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const hx = solo ? W * 0.34 : W * 0.5, hy = solo ? H * 0.54 : H * 0.66;
          const tx = solo ? W * 0.66 : W * 0.78, ty = solo ? H * 0.54 : H * 0.84;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 리아↔최저체력 아군 피해 공유 연결선
          for (let i = 0; i <= 24; i++) {
            const u = i / 24;
            const lx = lerp(hx, tx, u);
            const ly = lerp(hy, ty, u) + Math.sin(u * Math.PI * 3 - t * 14) * 7 * sc;
            p.rect(lx - 1, ly - 1, Math.max(2, 3 * sc), Math.max(2, 3 * sc), i % 3 === 0 ? c4 : c3, env, true, 0.85);
          }
          if (mode === 1) {
            // 호루라기 음파 3중 확산 + 육각 수막 보호막
            for (let k = 0; k < 3; k++) {
              const u = clamp01(t * 1.4 - k * 0.16);
              M.ringPts(p, tx, ty, (12 + 44 * u) * sc, (10 + 36 * u) * sc, k % 2 ? c3 : c2, (1 - u) * 0.95, 36, 2, true, 0.85);
            }
            M.hexOutline(p, tx, ty, 32 * sc * easeOut(clamp01(t * 2)), c1, env, Math.max(2, 3 * sc));
          } else if (mode === 2) {
            // 거대 회전 구조 부표가 최저 체력 아군을 감쌈
            M.lifebuoy(p, tx, ty, 30 * sc * easeOut(clamp01(t * 2.2)), t * 5, c1, c3, c4, env);
            M.ringPts(p, tx, ty, 44 * sc * easeOut(t), 20 * sc * easeOut(t), c2, env * 0.9, 36, 2, true, 0.8);
          } else if (mode === 3) {
            // 6줄기 수직 물기둥 감옥(수호 배리어)
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * Math.PI * 2 + t * 2.5;
              const px = tx + Math.cos(a) * 30 * sc, py = ty + Math.sin(a) * 14 * sc;
              p.rect(px - 2 * sc, py - 46 * sc * env, Math.max(2, 4 * sc), 52 * sc * env, i % 2 ? c1 : c2, env * 0.85, true, 0.8);
              p.starFlare(px, py - 46 * sc * env, 5 * sc, 5 * sc, c3, c4, env, 0.9);
            }
          } else {
            // 반구형 수호돔 + 빙글 도는 미니 돌고래
            for (let i = 0; i <= 28; i++) {
              const a = -Math.PI + (i / 28) * Math.PI;
              const x = tx + Math.cos(a) * 38 * sc, y = ty + 14 * sc + Math.sin(a) * 38 * sc;
              p.disc(x, y, Math.max(2, 3 * sc), i % 3 === 0 ? c4 : c1, env * 0.85, true, 0.8);
            }
            const da = t * Math.PI * 3;
            M.dolphin(p, tx + Math.cos(da) * 34 * sc, ty + Math.sin(da) * 18 * sc, 0.85 * sc, da + Math.PI * 0.5, c2, c3, c4, env);
          }
          p.flushBloom(0.75);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yRow = solo ? H * 0.5 : H * 0.30;
          const env = Math.sin(clamp01(t) * Math.PI);
          if (mode === 1) {
            // 좌→우 횡단 3층 수평 해일벽
            const frontX = lerp(-40 * sc, W + 40 * sc, easeOut(t));
            for (let layer = 0; layer < 3; layer++) {
              const ly = yRow + (layer - 1) * 18 * sc;
              const x0 = Math.max(0, frontX - (130 - layer * 22) * sc);
              for (let x = x0; x < Math.min(W, frontX); x += Math.max(3, 5 * sc)) {
                const waveY = ly + Math.sin(x * 0.08 - t * 18 + layer) * 10 * sc;
                const h = (26 - layer * 5) * sc * env;
                p.rect(x, waveY - h * 0.5, Math.max(2, 4 * sc), h, layer === 0 ? c1 : layer === 1 ? c2 : c3, 0.85 * env, true, 0.7);
              }
              p.starFlare(Math.min(W - 8, Math.max(8, frontX)), ly, 16 * sc, 10 * sc, c2, c4, env, 0.9);
            }
          } else if (mode === 2) {
            // 앞줄 3지점 동시 분홍·민트 대파문 충돌 + 부표 3연타
            [0.24, 0.5, 0.76].forEach((fx, idx) => {
              const u = clamp01((t - idx * 0.08) / 0.82);
              if (u <= 0) return;
              const cx = W * fx, cy = yRow;
              M.ringPts(p, cx, cy, 46 * sc * easeOut(u), 20 * sc * easeOut(u), c1, 1 - u, 32, 2, true, 0.85);
              M.ringPts(p, cx, cy, 30 * sc * easeOut(u), 13 * sc * easeOut(u), c2, 1 - u, 24, 2, true, 0.8);
              M.lifebuoy(p, cx, cy - (1 - u) * 40 * sc, 15 * sc, u * 9 + idx, c1, c3, c4, Math.sin(u * Math.PI));
            });
          } else if (mode === 3) {
            // 앞줄을 관통하는 5발 수압 작살 일제 사격
            for (let i = 0; i < 5; i++) {
              const u = clamp01((t - i * 0.06) / 0.72);
              if (u <= 0) continue;
              const tx = W * (0.16 + i * 0.17);
              const sx = tx - 45 * sc, sy = yRow + 68 * sc;
              const hx = lerp(sx, tx + 10 * sc, easeOutQuint(u));
              const hy = lerp(sy, yRow - 16 * sc, easeOutQuint(u));
              p.line(sx, sy, hx, hy, c1, 1 - u * 0.7, Math.max(3, 6 * sc), true, 0.85);
              p.line(sx, sy, hx, hy, c4, 1 - u * 0.6, Math.max(1, 2 * sc), true, 1.0);
              if (u > 0.35) p.organicBurst({ cx: tx, cy: yRow, progress: (u - 0.35) / 0.65, scale: 22 * sc, clusters: 7, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 10 + i });
            }
          } else {
            // 앞줄을 감싸 돌며 감속시키는 거대 와류 2개 + 쌍돌고래 휩쓸기
            [0.32, 0.68].forEach((fx, idx) => {
              const cx = W * fx;
              for (let r = 0; r < 3; r++) {
                const rad = (16 + r * 14) * sc;
                M.ringPts(p, cx, yRow, rad, rad * 0.45, r === 0 ? c4 : r === 1 ? c2 : c1, env * 0.9, 28, 2, true, 0.75);
              }
              const ang = t * Math.PI * 3.5 * (idx === 0 ? 1 : -1);
              M.dolphin(p, cx + Math.cos(ang) * 38 * sc, yRow + Math.sin(ang) * 18 * sc, 0.95 * sc, ang + Math.PI * 0.5, c2, c3, c4, env);
            });
          }
          p.flushBloom(0.78);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.44 : H * 0.24;
          const ax = W * 0.5, ay = solo ? H * 0.74 : H * 0.76;

          if (mode === 1) {
            // v1: 호루라기 초대형 음파 3연동 + 화면 전폭을 가로지르는 5층 대쓰나미 해일벽!
            if (t < 0.34) {
              const u = t / 0.34;
              for (let k = 0; k < 3; k++) {
                const rk = clamp01(u * 1.4 - k * 0.22);
                M.ringPts(p, ax, ay - 20 * sc, rk * 120 * sc, rk * 42 * sc, k % 2 ? c3 : c2, (1 - rk) * 0.95, 44, 3, true, 0.85);
              }
            }
            if (t >= 0.31 && t < 0.37) {
              p.impactFrame(ex, ey, t < 0.34 ? 0 : 1, c1, c4, 0.9);
            }
            if (t >= 0.24 && t < 0.88) {
              const u = (t - 0.24) / 0.64;
              const wallX = lerp(-60 * sc, W + 90 * sc, easeOut(u));
              for (let row = 0; row < 5; row++) {
                const wy = (solo ? H * 0.22 : H * 0.10) + row * 36 * sc;
                const xStart = Math.max(0, wallX - (190 - row * 16) * sc);
                for (let x = xStart; x < Math.min(W, wallX); x += Math.max(4, 6 * sc)) {
                  const crest = Math.sin(x * 0.06 - u * 18 + row) * 14 * sc;
                  const h = (32 - row * 3) * sc * Math.sin(u * Math.PI);
                  p.rect(x, wy + crest - h * 0.5, Math.max(3, 5 * sc), h, row % 2 === 0 ? c1 : c2, 0.88, true, 0.72);
                  if (x > wallX - 24 * sc) p.rect(x, wy + crest - h * 0.5, Math.max(2, 3 * sc), h * 0.35, c4, 0.95, true, 0.95);
                }
              }
              p.stretchedSparks({ cx: Math.min(W, Math.max(0, wallX)), cy: ey, progress: u, count: 44, minSpd: 35 * sc, maxSpd: 130 * sc, colA: c2, colB: c3, colCore: c4, seed: 101 });
            }
          } else if (mode === 2) {
            // v2: 공중에서 낙하하는 초대형 구조 부표 + 6겹 분홍·황금 수면 대파문 폭발!
            const drop = easeIn(clamp01(t / 0.34));
            if (t < 0.42) {
              const by = lerp(-40 * sc, ey, drop);
              M.lifebuoy(p, ex, by, (28 + 26 * drop) * sc, t * 14, c1, c3, c4, 1);
            }
            if (t >= 0.33 && t < 0.39) p.impactFrame(ex, ey, t < 0.36 ? 0 : 1, c1, c4, 0.92);
            if (t >= 0.34) {
              const u = (t - 0.34) / 0.66;
              for (let r = 0; r < 6; r++) {
                const ru = clamp01(u * 1.35 - r * 0.11);
                if (ru <= 0) continue;
                const rad = (18 + 148 * easeOut(ru)) * sc;
                M.ringPts(p, ex, ey, rad, rad * 0.52, r % 2 === 0 ? c1 : c2, (1 - ru) * 0.95, 48, r === 0 ? 4 : 2, true, 0.85);
              }
              p.organicBurst({ cx: ex, cy: ey, progress: u, scale: 68 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 202 });
              M.lifebuoy(p, ex, ey, 46 * sc * (1 - u * 0.3), u * 6, c1, c3, c4, 1 - u);
            }
          } else if (mode === 3) {
            // v3: 화면 4귀퉁이에서 교차 꽂히는 초대형 아쿠아 수압 작살 6연발 + 수직 물기둥 분수!
            if (t >= 0.36 && t < 0.42) p.impactFrame(ex, ey, t < 0.39 ? 0 : 1, c1, c4, 0.92);
            for (let i = 0; i < 6; i++) {
              const u = clamp01((t - i * 0.05) / 0.58);
              if (u <= 0) continue;
              const left = i % 2 === 0;
              const sx = left ? -10 * sc : W + 10 * sc;
              const sy = H * (0.04 + (i % 3) * 0.16);
              const tx = W * (0.22 + (i % 3) * 0.28);
              const ty = ey + (i < 3 ? -16 : 22) * sc;
              const hx = lerp(sx, tx, easeOutQuint(clamp01(u * 1.6)));
              const hy = lerp(sy, ty, easeOutQuint(clamp01(u * 1.6)));
              const a = 1 - Math.max(0, u - 0.55) / 0.45;
              p.line(sx, sy, hx, hy, c1, a * 0.85, Math.max(4, 9 * sc), true, 0.85);
              p.line(sx, sy, hx, hy, c4, a, Math.max(2, 3 * sc), true, 1.0);
              if (u > 0.35) {
                const gu = (u - 0.35) / 0.65;
                p.rect(tx - 8 * sc * (1 - gu * 0.5), ty - 95 * sc * easeOut(gu), 16 * sc * (1 - gu * 0.5), 95 * sc * easeOut(gu), c2, (1 - gu) * 0.85, true, 0.85);
                p.starFlare(tx, ty, 24 * sc * (1 - gu), 12 * sc * (1 - gu), c3, c4, 1 - gu, 0.9);
              }
            }
          } else {
            // v4: 심해 쌍둥이 에메랄드 돌고래 X자 교차 대도약 + 아군 전역 반구형 수호돔 전개!
            if (t >= 0.34 && t < 0.40) p.impactFrame(ex, ey, t < 0.37 ? 0 : 1, c2, c4, 0.9);
            const u = clamp01(t / 0.78);
            const x1 = lerp(-20 * sc, W + 20 * sc, u);
            const y1 = ey + 55 * sc - Math.sin(u * Math.PI) * 115 * sc;
            const x2 = lerp(W + 20 * sc, -20 * sc, u);
            const y2 = ey + 55 * sc - Math.sin(u * Math.PI) * 115 * sc;
            // 두 돌고래 물결 궤적
            for (let k = 0; k < 24; k++) {
              const ku = clamp01(u - k * 0.018);
              const px1 = lerp(-20 * sc, W + 20 * sc, ku), py1 = ey + 55 * sc - Math.sin(ku * Math.PI) * 115 * sc;
              const px2 = lerp(W + 20 * sc, -20 * sc, ku), py2 = ey + 55 * sc - Math.sin(ku * Math.PI) * 115 * sc;
              p.disc(px1, py1, Math.max(1.5, (10 - k * 0.35) * sc), k % 2 ? c1 : c2, (1 - k / 24) * 0.8, true, 0.75);
              p.disc(px2, py2, Math.max(1.5, (10 - k * 0.35) * sc), k % 2 ? c3 : c2, (1 - k / 24) * 0.8, true, 0.75);
            }
            M.dolphin(p, x1, y1, 1.8 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.4, 1.1), c1, c4, c4, Math.sin(u * Math.PI));
            M.dolphin(p, x2, y2, 1.8 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.4, -1.1), c2, c3, c4, Math.sin(u * Math.PI));
            if (t > 0.38) p.organicBurst({ cx: ex, cy: ey - 10 * sc, progress: (t - 0.38) / 0.62, scale: 62 * sc, clusters: 12, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 404 });
          }

          // 아군 전체 12% 치유 물보라 (0.56~1.0)
          if (t >= 0.52) {
            const hu = (t - 0.52) / 0.48;
            const env = Math.sin(hu * Math.PI);
            for (let i = 0; i < 36; i++) {
              const bx = W * (0.1 + hash1(i * 31.7) * 0.8);
              const by = ay + 45 * sc - hu * 95 * sc - hash1(i * 17.3) * 35 * sc;
              const rad = (2.5 + hash1(i * 9.3) * 4.5) * sc;
              M.ringPts(p, bx, by, rad, rad, i % 2 ? c3 : c2, env, 14, 1.5, true, 0.85);
            }
            if (mode === 4) {
              for (let i = 0; i <= 40; i++) {
                const a = -Math.PI + (i / 40) * Math.PI;
                p.disc(ax + Math.cos(a) * 124 * sc, ay + 30 * sc + Math.sin(a) * 86 * sc, 2.5 * sc, i % 3 ? c1 : c4, env * 0.85, true, 0.8);
              }
            }
          }
          p.flushBloom(0.82);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.ria = {
      v1: mkVer("v1", "V1 · 호루라기 음파 & 수평 해일벽", "v1 해일벽", "호루라기 음파 · 5층 대쓰나미", "호루라기 고주파 음파와 함께 화면을 좌→우로 통째로 휩쓰는 5층 에메랄드 해일벽 구도.", "#081726", P, makeRiaSkills("해일벽", "whistle sonic rings and horizontal 5-layer tsunami wall", "호루라기 음파와 5층 수평 해일벽"), makeRiaRenderers(1, P)),
      v2: mkVer("v2", "V2 · 거대 구조 부표 & 분홍 수면 파문", "v2 부표 파문", "회전 부표 낙하 · 6겹 핑크 파문", "공중에서 회전 낙하하는 거대 구조 부표가 선셋 분홍 6겹 동심 수면 파문을 터뜨리는 구도.", "#141028", P2, makeRiaSkills("구조 부표", "giant spinning lifeguard lifebuoy drop with 6-layer pink water ripples", "거대 회전 구조 부표와 6겹 분홍 파문"), makeRiaRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 수압 작살 6연사 & 분수 물기둥", "v3 수압 작살", "사선 작살 교차 · 수직 물기둥", "화면 4귀퉁이에서 교차 사격되는 6발 아쿠아 수압 작살과 적 진영을 뚫는 수직 분수 구도.", "#061E2B", P3, makeRiaSkills("수압 작살", "6 criss-crossing high-pressure aqua water harpoons and vertical geysers", "6연발 수압 작살과 수직 물기둥 분수"), makeRiaRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 쌍둥이 물결 돌고래 & 반구 수호돔", "v4 쌍돌고래 돔", "X자 돌고래 도약 · 아군 수호돔", "적 진영 위를 X자로 교차 도약하는 쌍둥이 에메랄드 돌고래와 아군 전체를 감싸는 반구형 수호돔.", "#071222", P4, makeRiaSkills("쌍돌고래 수호돔", "twin emerald water dolphins leaping in X-arc above a dome shield", "쌍둥이 물결 돌고래 도약과 반구 수호돔"), makeRiaRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #05 루미 (rumi) — 달빛 찻집의 고양이 점장 (낙원 · 힐러)
  // =========================================================================
  (function buildRumi() {
    const P1 = [
      { hex: "#231B3E", name: "달빛 인디고", role: "찻집 밤하늘" },
      { hex: "#C3A6FF", name: "라벤더 캣", role: "달빛 오라" },
      { hex: "#F2B86B", name: "홍차금빛", role: "특제 홍차 물줄기" },
      { hex: "#89B8F8", name: "메이드 스카이", role: "찻잔 스팀" },
      { hex: "#FFF9EE", name: "밀크폼 순백", role: "찻잔·별빛 코어" },
    ];
    const P2 = [
      { hex: "#28173B", name: "베리 퍼플", role: "발바닥 그림자" },
      { hex: "#FF92C2", name: "젤리 핑크", role: "고양이 발바닥 패드" },
      { hex: "#C8A6FF", name: "파스텔 라벤더", role: "마카롱 광휘" },
      { hex: "#9BE5FF", name: "리본 민트", role: "정화 별가루" },
      { hex: "#FFFDF8", name: "생크림 순백", role: "젤리 하이라이트" },
    ];
    const P3 = [
      { hex: "#131733", name: "자정 블루", role: "찻집 창틀" },
      { hex: "#FFE49E", name: "만월 크림골드", role: "보름달 원반" },
      { hex: "#B89BFF", name: "달빛 라벤더", role: "수직 달빛 비" },
      { hex: "#8AD0FF", name: "유리창 시안", role: "창살 반사광" },
      { hex: "#FFFFFF", name: "만월 순백", role: "성광 코어" },
    ];
    const P4 = [
      { hex: "#1E1930", name: "실버 슬레이트", role: "은쟁반 테두리" },
      { hex: "#E4ECFF", name: "실버 트레이", role: "회전 은쟁반" },
      { hex: "#F7C576", name: "골든 티", role: "다과회 찻잔" },
      { hex: "#FFA8E2", name: "별사탕 핑크", role: "치유불가 해제 폭발" },
      { hex: "#FFFFFF", name: "슈가 순백", role: "별사탕 코어" },
    ];

    function makeRumiSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "따뜻한 한 모금", "체력 최저 아군 회복 공×110%", 96, 6, 760,
          `${motKo} 모티브로 체력이 가장 낮은 아군에게 따뜻한 달빛 홍차 회복 광휘를 전합니다.`,
          ["F1: 달빛 향기 응축", "F2: 회복 방울 도약", "F3: 최저 체력 아군 착지", "F4: 110% 치유 파동", "F5: 별빛 스팀 상승", "F6: 포근한 잔광"],
          `2D HD pixel art RPG healing VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, single-target gentle lavender and golden tea heal glow with rising steam sparkles, additive pixel bloom`,
          `2D HD 도트 RPG 회복 이펙트 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 체력 최저 아군 단일 회복 라벤더·홍차금빛 스팀 광휘, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["ab2"], allyPop: "+1,420", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「오늘의 특제 홍차」", "체력 최저 아군 회복 공×200% + 지속 회복 공×60%(3행동)", 128, 8, 980,
          `${motKo} 연출로 특제 홍차를 따라주어 대량 회복과 3행동 지속 회복 오라를 부여합니다.`,
          ["F1: 특제 티포트/찻잔 출현", "F2: 홍차금빛 줄기 주입", "F3: 200% 대량 회복 폭발", "F4: 3중 향기 링 전개", "F5: 지속 회복 별빛 각인", "F6: 라벤더 스팀 회오리", "F7: 따뜻한 찻잎 반짝임", "F8: 지속 회복 잔광"],
          `2D HD pixel art RPG healing VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, pouring golden black tea healing stream with 3-turn regeneration aura rings, crisp pixel art bloom`,
          `2D HD 도트 RPG 회복 이펙트 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 홍차금빛 주입 200% 회복과 3행동 지속 회복 링, 가산 픽셀 블룸`,
          [{ at: 0.42, buffAllies: ["ab2"], allyPop: "+2,580", heal: true, allyTag: "지속회복3T", allyTagCls: "heal" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「고양이 손 디저트」", "아군 전체 회복 공×100% + 디버프 1개씩 해제", 160, 8, 1060,
          `${motKo} 스타일로 아군 전체에 달콤한 치유와 디버프 정화 스파크를 선사합니다.`,
          ["F1: 고양이 귀/젤리 문양 점등", "F2: 아군 전역 디저트 전개", "F3: 동시 100% 회복 파동", "F4: 어두운 디버프 기포 분쇄", "F5: 파스텔 별빛 정화", "F6: 하늘색 리본 광휘", "F7: 솜사탕 구름 상승", "F8: 깔끔한 정화 완료"],
          `2D HD pixel art RPG support VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, party-wide pastel cat-paw dessert heal and debuff cleanse sparkles, crisp pixel bloom`,
          `2D HD 도트 RPG 서포트 이펙트 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 아군 전체 고양이 손 디저트 회복과 디버프 1개 해제 정화 스파크, 픽셀 블룸`,
          [{ at: 0.45, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "+1,290 정화", heal: true, allyTag: "디버프해제", allyTagCls: "buff" }]),
        ult: mkSkill("ult", "궁극기", "u", `「만월의 다과회」 · ${verTag}`, "아군 전체 회복 공×180% + 지속 회복 공×50%(3행동) + 치유 불가 해제", 192, 12, 1520,
          `${motKo} 궁극 구도! 아군 진영에 걸린 치유 불가 저주를 산산이 깨뜨리고 만월의 다과회 대치유를 엽니다.`,
          ["F1: 달빛 찻집 개점", "F2: 치유 불가 사슬 포착", "F3: 다과회 메인 모티브 강림", "F4: 치유 불가 저주 완전 파쇄", "F5: 아군 전역 180% 대치유", "F6: 만월 별빛 최고조", "F7: 홍차금빛·라벤더 폭포", "F8: 지속 회복 3행동 각인", "F9: 6인 동시 성광 링", "F10: 파스텔 별사탕 산개", "F11: 스팀 잔광 상승", "F12: 평온한 달빛 마무리"],
          `2D HD pixel art RPG ultimate heal VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, grand full-moon tea party healing sanctuary shattering anti-heal curse and restoring all allies with golden tea and lavender moonlight, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 회복 이펙트 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 치유 불가 해제를 동반한 만월의 다과회 아군 전체 180% 대치유와 3행동 지속 회복, 가산 픽셀 블룸`,
          [
            { at: 0.34, shake: "sm", buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "치유불가 해제!", allyTag: "정화완료", allyTagCls: "buff" },
            { at: 0.56, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "+2,340", heal: true, allyTag: "지속회복3T", allyTagCls: "heal" },
          ]),
      };
    }

    function makeRumiRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const tx = solo ? W * 0.5 : W * 0.78, ty = solo ? H * 0.52 : H * 0.84;
          const env = Math.sin(clamp01(t) * Math.PI);
          if (mode === 1) {
            M.teacup(p, tx, ty - 24 * sc, 16 * sc, 16 * sc, c3, c2, c1, c4, t, env);
            p.rect(tx - 2 * sc, ty - 14 * sc, 4 * sc, 26 * sc * env, c2, env, true, 0.85);
          } else if (mode === 2) {
            M.catPaw(p, tx, ty, 26 * sc * easeOut(clamp01(t * 2)), c1, c2, c4, env);
          } else if (mode === 3) {
            p.disc(tx, ty - 34 * sc, 14 * sc * env, c1, env, true, 0.9);
            for (let i = -2; i <= 2; i++) p.rect(tx + i * 7 * sc, ty - 26 * sc, 2, 46 * sc * easeOut(t), i % 2 ? c2 : c3, env * 0.8, true, 0.75);
          } else {
            M.ringPts(p, tx, ty + 8 * sc, 28 * sc, 11 * sc, c1, env, 32, 2, true, 0.85);
            for (let i = 0; i < 6; i++) {
              const a = t * 8 + (i / 6) * Math.PI * 2;
              p.starFlare(tx + Math.cos(a) * 22 * sc, ty + Math.sin(a) * 14 * sc - t * 18 * sc, 5 * sc, 5 * sc, c3, c4, env, 0.9);
            }
          }
          p.flushBloom(0.75);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const tx = solo ? W * 0.5 : W * 0.78, ty = solo ? H * 0.54 : H * 0.84;
          const env = Math.sin(clamp01(t) * Math.PI);
          if (mode === 1) {
            // 기울어진 찻잔에서 황금 홍차가 붓는 연출 + 나선 스팀
            M.teacup(p, tx - 20 * sc, ty - 44 * sc, 22 * sc, 20 * sc, c3, c2, c1, c4, t, env);
            for (let i = 0; i < 18; i++) {
              const u = i / 17;
              const px = tx - 4 * sc + Math.sin(u * 3 - t * 12) * 3 * sc;
              const py = lerp(ty - 32 * sc, ty + 8 * sc, u);
              p.disc(px, py, (4 - u * 1.5) * sc, i % 3 === 0 ? c4 : c2, env, true, 0.85);
            }
            M.ringPts(p, tx, ty + 10 * sc, 34 * sc * easeOut(t), 14 * sc * easeOut(t), c1, env, 36, 2, true, 0.85);
          } else if (mode === 2) {
            // 3단 젤리 발바닥 스탬프 연타 + 리본 정화
            for (let k = 0; k < 3; k++) {
              const u = clamp01((t - k * 0.14) / 0.72);
              if (u <= 0) continue;
              M.catPaw(p, tx + (k - 1) * 20 * sc, ty - k * 14 * sc, 22 * sc * easeOut(u), c1, c2, c4, Math.sin(u * Math.PI));
            }
          } else if (mode === 3) {
            // 미니 아치 창문 + 보름달 빛기둥
            p.rect(tx - 24 * sc, ty - 54 * sc, 48 * sc, 64 * sc, c0, env * 0.55, false, 0);
            p.disc(tx, ty - 30 * sc, 16 * sc, c1, env, true, 0.9);
            p.line(tx, ty - 54 * sc, tx, ty + 10 * sc, c3, env, 2, true, 0.7);
            p.line(tx - 24 * sc, ty - 26 * sc, tx + 24 * sc, ty - 26 * sc, c3, env, 2, true, 0.7);
            p.stretchedSparks({ cx: tx, cy: ty, progress: t, count: 22, minSpd: 18 * sc, maxSpd: 60 * sc, gravity: -32, colA: c1, colB: c2, colCore: c4, seed: 53 });
          } else {
            // 회전 은쟁반 위 3찻잔 + 별사탕 오라
            M.ringPts(p, tx, ty + 12 * sc, 40 * sc, 15 * sc, c1, env, 40, 3, true, 0.85);
            for (let i = 0; i < 3; i++) {
              const a = t * 5 + (i * Math.PI * 2) / 3;
              M.teacup(p, tx + Math.cos(a) * 28 * sc, ty - 8 * sc + Math.sin(a) * 10 * sc, 10 * sc, 10 * sc, c1, c2, c3, c4, t, env);
            }
          }
          p.flushBloom(0.78);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ay = solo ? H * 0.52 : H * 0.74;
          const env = Math.sin(clamp01(t) * Math.PI);
          if (mode === 1) {
            // 3개의 찻잔이 아군 전역에 스팀 안개 확산
            [0.24, 0.5, 0.76].forEach((fx, idx) => {
              M.teacup(p, W * fx, ay - 12 * sc - Math.sin(t * Math.PI + idx) * 10 * sc, 18 * sc, 16 * sc, c3, c2, c1, c4, t + idx, env);
            });
            p.stretchedSparks({ cx: W * 0.5, cy: ay, progress: t, count: 34, minSpd: 24 * sc, maxSpd: 95 * sc, gravity: -28, colA: c1, colB: c2, colCore: c4, seed: 521 });
          } else if (mode === 2) {
            // 아군 진영에 5개 젤리 발바닥 스탬프가 팡팡 찍히며 디버프 정화
            [[0.22, -16], [0.5, -24], [0.78, -16], [0.34, 18], [0.66, 18]].forEach(([fx, dy], idx) => {
              const u = clamp01((t - idx * 0.08) / 0.65);
              if (u <= 0) return;
              M.catPaw(p, W * fx, ay + dy * sc, 24 * sc * easeOutQuint(u), c1, c2, c4, Math.sin(u * Math.PI));
            });
          } else if (mode === 3) {
            // 라벤더 달빛 빗줄기 32가닥이 아군 전체를 씻어냄
            for (let i = 0; i < 32; i++) {
              const rx = W * (0.08 + hash1(i * 23.1) * 0.84);
              const ry = lerp(ay - 85 * sc, ay + 55 * sc, (t * 1.4 + hash1(i * 11.7)) % 1);
              p.line(rx, ry - 18 * sc, rx, ry, i % 2 ? c2 : c1, env * 0.85, 2, true, 0.8);
              p.px(rx, ry, c4, env, true, 0.95);
            }
          } else {
            // 빙글 도는 대형 은쟁반 + 18개 파스텔 별사탕 폭발
            M.ringPts(p, W * 0.5, ay + 12 * sc, 110 * sc * easeOut(t), 34 * sc * easeOut(t), c1, env, 48, 3, true, 0.85);
            for (let i = 0; i < 18; i++) {
              const a = (i / 18) * Math.PI * 2 + t * 2.5;
              const r = (25 + 80 * easeOut(t)) * sc;
              p.starFlare(W * 0.5 + Math.cos(a) * r, ay + Math.sin(a) * r * 0.48 - t * 24 * sc, 8 * sc, 8 * sc, i % 2 ? c3 : c2, c4, env, 0.9);
            }
          }
          p.flushBloom(0.78);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.5 : H * 0.72;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 화면 상단 거대 백자 찻잔에서 쏟아지는 홍차금빛 대폭포 + 라벤더 스팀 회오리
            const pour = easeOut(clamp01(t / 0.55));
            M.teacup(p, cx, (solo ? H * 0.24 : H * 0.34), 46 * sc, 36 * sc, c3, c2, c1, c4, t, env);
            const streamTop = solo ? H * 0.32 : H * 0.42;
            const streamBot = cy + 36 * sc;
            for (let i = 0; i < 42; i++) {
              const u = i / 41;
              if (u > pour) break;
              const y = lerp(streamTop, streamBot, u);
              const w = (16 + Math.sin(u * 9 - t * 18) * 5 + u * 26) * sc;
              p.rect(cx - w * 0.5, y, w, Math.max(3, 5 * sc), i % 3 === 0 ? c4 : c2, env * 0.9, true, 0.85);
            }
            if (t > 0.35) {
              const su = (t - 0.35) / 0.65;
              for (let r = 0; r < 4; r++) M.ringPts(p, cx, streamBot, (36 + r * 28 + su * 44) * sc, (14 + r * 10 + su * 14) * sc, r % 2 ? c1 : c2, (1 - su) * 0.95, 44, 2, true, 0.85);
              p.stretchedSparks({ cx, cy: streamBot, progress: su, count: 40, minSpd: 30 * sc, maxSpd: 115 * sc, gravity: -38, colA: c1, colB: c2, colCore: c4, seed: 501 });
            }
          } else if (mode === 2) {
            // v2: 거대 고양이 발바닥 젤리 스탬프 중앙 낙하 + 치유불가 파쇄 + 6개 미니 젤리 확산!
            if (t >= 0.30 && t < 0.36) p.impactFrame(cx, cy, t < 0.33 ? 0 : 1, c1, c4, 0.88);
            const stamp = easeOutQuint(clamp01(t / 0.42));
            M.catPaw(p, cx, cy - 10 * sc, (18 + 64 * stamp) * sc, c1, c2, c4, 1 - Math.max(0, t - 0.65) / 0.35);
            if (t >= 0.32) {
              const u = (t - 0.32) / 0.68;
              for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2 + u * 0.8;
                const d = (24 + 92 * easeOut(u)) * sc;
                M.catPaw(p, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.62, 20 * sc, c2, c3, c4, 1 - u);
              }
              p.stretchedSparks({ cx, cy, progress: u, count: 42, minSpd: 35 * sc, maxSpd: 120 * sc, gravity: -20, colA: c1, colB: c3, colCore: c4, seed: 502 });
            }
          } else if (mode === 3) {
            // v3: 초대형 찻집 아치 창문 개방 + 창 너머 만월 출현 + 64줄기 달빛 비 샤워!
            const winY = solo ? H * 0.42 : H * 0.36;
            const winW = 165 * sc * easeOut(clamp01(t * 2.4));
            const winH = 190 * sc;
            p.disc(cx, winY - 22 * sc, 58 * sc * easeOut(clamp01(t * 1.8)), c1, env * 0.92, true, 0.92);
            p.disc(cx, winY - 22 * sc, 38 * sc * easeOut(clamp01(t * 1.8)), c4, env * 0.75, true, 0.95);
            // 격자 창틀 실루엣
            p.rect(cx - winW * 0.5, winY - winH * 0.5, winW, 5 * sc, c3, env, true, 0.8);
            p.rect(cx - winW * 0.5, winY + winH * 0.5, winW, 5 * sc, c3, env, true, 0.8);
            p.rect(cx - 2 * sc, winY - winH * 0.5, 4 * sc, winH, c3, env * 0.9, true, 0.8);
            p.rect(cx - winW * 0.5, winY, winW, 4 * sc, c3, env * 0.9, true, 0.8);
            // 아래로 쏟아지는 64줄기 달빛 비
            for (let i = 0; i < 64; i++) {
              const rx = W * (0.06 + hash1(i * 41.3) * 0.88);
              const phase = (t * 1.7 + hash1(i * 19.7)) % 1;
              const ry = lerp(winY - 20 * sc, H * 0.96, phase);
              p.line(rx, ry - 26 * sc, rx, ry, i % 3 === 0 ? c4 : i % 2 ? c2 : c1, env * 0.85, i % 5 === 0 ? 2 : 1, true, 0.85);
            }
          } else {
            // v4: 공전하는 초대형 은쟁반 궤도 6찻잔 + 치유 불가 해제 별사탕 대폭발!
            const rx = 118 * sc * easeOut(clamp01(t * 1.9));
            const ry = 42 * sc * easeOut(clamp01(t * 1.9));
            M.ringPts(p, cx, cy + 16 * sc, rx, ry, c1, env, 56, 4, true, 0.9);
            M.ringPts(p, cx, cy + 16 * sc, rx * 0.72, ry * 0.72, c2, env * 0.85, 44, 2, true, 0.8);
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * Math.PI * 2 + t * 4.2;
              const tx = cx + Math.cos(a) * rx * 0.86;
              const ty = cy + 6 * sc + Math.sin(a) * ry * 0.86;
              M.teacup(p, tx, ty, 14 * sc, 13 * sc, c1, c2, c3, c4, t + i, env);
            }
            if (t >= 0.34) {
              const u = (t - 0.34) / 0.66;
              for (let i = 0; i < 28; i++) {
                const a = (i / 28) * Math.PI * 2 + u;
                const d = (15 + 115 * easeOut(u)) * sc;
                p.starFlare(cx + Math.cos(a) * d, cy - 10 * sc + Math.sin(a) * d * 0.65 - u * 35 * sc, 9 * sc, 9 * sc, i % 2 ? c3 : c2, c4, 1 - u, 0.92);
              }
            }
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.rumi = {
      v1: mkVer("v1", "V1 · 달빛 찻잔 스팀 & 홍차금빛 폭포", "v1 홍차 폭포", "거대 백자 찻잔 · 홍차금빛 폭포", "공중에 떠오른 대형 백자 찻잔에서 따뜻한 홍차금빛 폭포와 라벤더 스팀이 아군 전역에 쏟아지는 구도.", "#120F24", P1, makeRumiSkills("홍차 폭포", "giant porcelain teacup pouring a luminous golden black tea waterfall with lavender steam", "거대 찻잔과 홍차금빛 폭포"), makeRumiRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 고양이 젤리 스탬프 & 마카롱 별빛", "v2 젤리 스탬프", "대형 발바닥 스탬프 · 6연 젤리", "화면 중앙에 꾹 찍히는 초대형 분홍 고양이 발바닥 젤리 스탬프와 6연 정화 파동 구도.", "#19112B", P2, makeRumiSkills("젤리 스탬프", "giant glowing pink cat paw jelly stamp bursting into 6 pastel healing paws", "초대형 고양이 발바닥 젤리 스탬프"), makeRumiRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 보름달 찻집 창문 & 라벤더 달빛 비", "v3 만월 창문", "아치형 찻집 창문 · 64줄기 달빛 비", "아치형 찻집 격자 창문 너머로 거대한 만월이 떠오르며 64줄기 달빛 비가 아군을 감싸는 구도.", "#0D132B", P3, makeRumiSkills("만월 창문", "arched tea-house window revealing a giant full moon pouring 64 lavender moonlight rain streaks", "만월 찻집 창문과 64줄기 달빛 비"), makeRumiRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 은쟁반 회전 다과회 & 별사탕 폭발", "v4 은쟁반 다과회", "6찻잔 공전 은쟁반 · 별사탕 정화", "거대한 은쟁반 궤도 위를 공전하는 6개의 찻잔과 치유 불가 저주를 깨뜨리는 별사탕 성광 폭발 구도.", "#161426", P4, makeRumiSkills("은쟁반 다과회", "orbiting silver tray carrying 6 glowing teacups and exploding pastel star-candy cleanse flares", "은쟁반 6찻잔 공전과 별사탕 폭발"), makeRumiRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #06 연화 (yeonhwa) — 구름 위의 선녀 (낙원 · 힐러)
  // =========================================================================
  (function buildYeonhwa() {
    const P1 = [
      { hex: "#125246", name: "심비취", role: "구름 하단 음영" },
      { hex: "#2CB696", name: "선계 비취", role: "천의 비단·구름" },
      { hex: "#F9B4C4", name: "도화 핑크", role: "복숭아 천의 아치" },
      { hex: "#8CF0D2", name: "옥빛 청광", role: "구름 하이라이트" },
      { hex: "#FFF9F0", name: "운무 순백", role: "구름·성광 코어" },
    ];
    const P2 = [
      { hex: "#144B42", name: "연잎 녹음", role: "연꽃 받침" },
      { hex: "#38D6AE", name: "비취 연꽃", role: "만개하는 꽃잎" },
      { hex: "#FF9EB8", name: "연홍 도화", role: "꽃잎 끝 물듦" },
      { hex: "#FFE6A8", name: "선계 금사", role: "꽃술 광휘" },
      { hex: "#FFFFFF", name: "옥로 순백", role: "꽃심 코어" },
    ];
    const P3 = [
      { hex: "#0E3F4A", name: "선계 심청", role: "운해 구름" },
      { hex: "#4AE3C2", name: "옥피리 청광", role: "천상의 단비" },
      { hex: "#C8FFF0", name: "영롱 옥로", role: "빗방울 반사" },
      { hex: "#FBB6CC", name: "홍매 음파", role: "옥피리 파동" },
      { hex: "#FFFFFF", name: "순백 천로", role: "부활 낙수 코어" },
    ];
    const P4 = [
      { hex: "#24182E", name: "자운 심야", role: "구름 커튼 음영" },
      { hex: "#F7A8BE", name: "연꽃등 분홍", role: "12연꽃등 본체" },
      { hex: "#44D9B6", name: "운해 비취", role: "개방되는 운해" },
      { hex: "#FFE08A", name: "부활 선광", role: "황금 부활 기둥" },
      { hex: "#FFFDF5", name: "천상 순백", role: "등불 심지 코어" },
    ];

    function makeYeonhwaSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "선계의 숨결", "체력 비율 최저 아군 2명 회복 공×70%", 96, 6, 780,
          `${motKo} 모티브로 체력 비율이 가장 낮은 아군 2명에게 동시에 비취·도화 치유 광휘를 내립니다.`,
          ["F1: 옥빛 기운 2갈래 분리", "F2: 아군 2인 동시 비상", "F3: 도화·비취 치유 개화", "F4: 70% 동시 회복", "F5: 꽃잎·구름 상승", "F6: 영롱한 잔광"],
          `2D HD pixel art RPG dual-target heal VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, jade teal and peach blossom healing wisps restoring two allies simultaneously, additive pixel bloom`,
          `2D HD 도트 RPG 2인 회복 이펙트 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 체력 최저 아군 2명 동시 비취·도화 치유 광휘, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["af0", "ab2"], allyPop: "+920", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「구름 이불」", "아군 전체 회복 공×90%", 128, 8, 980,
          `${motKo} 연출로 아군 진영 전체를 포근한 구름 이불과 옥빛 기운으로 감싸 90% 회복합니다.`,
          ["F1: 선계 구름 소환", "F2: 좌우 구름 이불 전개", "F3: 아군 전역 포근히 피복", "F4: 90% 전체 회복 파동", "F5: 복숭아빛 이슬 반짝임", "F6: 비취 운무 상승", "F7: 잔구름 흩어짐", "F8: 맑은 하늘 복귀"],
          `2D HD pixel art RPG party heal VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, fluffy celestial jade-and-peach cloud blanket enveloping all allies with gentle healing dew, crisp pixel bloom`,
          `2D HD 도트 RPG 전체 회복 이펙트 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 아군 전체를 감싸는 포근한 구름 이불 90% 회복, 가산 픽셀 블룸`,
          [{ at: 0.45, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "+1,180", heal: true }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「천의무봉」", "아군 앞줄 보호막 공×120%(2행동)", 160, 8, 1020,
          `${motKo} 스타일의 빈틈없는 비단 천의가 아군 앞줄 3명을 감싸 120% 보호막을 두릅니다.`,
          ["F1: 천의 비단 끝 비상", "F2: 앞줄 3인 횡단 직조", "F3: 빈틈없는 옥빛 결계 완성", "F4: 120% 보호막 확정", "F5: 도화 비단 리본 펄럭임", "F6: 3인 앞줄 광택 펄스", "F7: 비단 실타래 정리", "F8: 투명 결계 안착"],
          `2D HD pixel art RPG shield VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, seamless celestial jade-peach silk ribbon barrier wrapping the front-row allies, additive pixel bloom`,
          `2D HD 도트 RPG 보호막 이펙트 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 아군 앞줄 3명을 빈틈없이 감싸는 천의무봉 비단 보호막, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["af0", "hero", "af2"], allyPop: "천의 보호막", shield: true, allyTag: "보호막120%", allyTagCls: "buff" }]),
        ult: mkSkill("ult", "궁극기", "u", `「선계의 비」 · ${verTag}`, "쓰러진 아군 1명 체력 40% 부활(없으면 전체 회복 200%) + 전체 저항 +20%p", 192, 12, 1560,
          `${motKo} 궁극 구도! 선계의 기적이 내려 쓰러진 아군을 부활(또는 200% 대치유)시키고 아군 전체의 저항을 크게 높입니다.`,
          ["F1: 천상 운해 개방", "F2: 선계의 기적 문양 강림", "F3: 메인 선계 모티브 만개", "F4: 쓰러진 아군 자리 부활 성광", "F5: 40% 부활 / 200% 대치유 발동", "F6: 선계의 단비 최고조", "F7: 아군 전역 저항 +20%p 각인", "F8: 비취·도화 꽃잎 승천", "F9: 옥빛 수면 파동 확산", "F10: 12줄기 천광 잔류", "F11: 은은한 운무 부유", "F12: 선계 여운 소멸"],
          `2D HD pixel art RPG ultimate revive VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, heavenly immortal rain reviving a fallen ally with a radiant jade-gold resurrection beam and peach-blossom sanctuary across the whole team, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 부활 이펙트 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 쓰러진 아군 부활과 아군 전체 대치유·저항 상승을 선사하는 선계의 비, 가산 픽셀 블룸`,
          [
            { at: 0.42, shake: "sm", buffAllies: ["ab2"], allyPop: "부활 40%!", heal: true, allyTag: "부활", allyTagCls: "gold" },
            { at: 0.62, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "저항 +20%p", heal: true, allyTag: "저항+20%", allyTagCls: "buff" },
          ]),
      };
    }

    function makeYeonhwaRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const pts = solo ? [[W * 0.34, H * 0.54], [W * 0.66, H * 0.54]] : [[W * 0.22, H * 0.66], [W * 0.78, H * 0.84]];
          const env = Math.sin(clamp01(t) * Math.PI);
          pts.forEach(([tx, ty], idx) => {
            if (mode === 1) M.cloudPuff(p, tx, ty, 32 * sc, c1, c2, c4, env);
            else if (mode === 2) M.lotusBloom(p, tx, ty + 8 * sc, 26 * sc, easeOut(clamp01(t * 1.8)), c0, c1, c2, c4, env);
            else if (mode === 3) {
              for (let i = -2; i <= 2; i++) p.line(tx + i * 6 * sc, ty - 42 * sc, tx + i * 6 * sc, ty + 14 * sc, i % 2 ? c1 : c2, env, 2, true, 0.8);
            } else {
              p.disc(tx, ty - 14 * sc * t, 12 * sc, c1, env, true, 0.85);
              p.starFlare(tx, ty - 14 * sc * t, 14 * sc, 14 * sc, c3, c4, env, 0.9);
            }
          });
          p.flushBloom(0.75);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ay = solo ? H * 0.54 : H * 0.75;
          const env = Math.sin(clamp01(t) * Math.PI);
          if (mode === 1) {
            for (let i = 0; i < 7; i++) {
              const cx = W * (0.12 + i * 0.125) + Math.sin(t * 6 + i) * 6 * sc;
              const cy = ay + (i % 2 === 0 ? -14 : 14) * sc;
              M.cloudPuff(p, cx, cy, 44 * sc, c1, i % 2 ? c2 : c3, c4, env);
            }
          } else if (mode === 2) {
            [0.24, 0.5, 0.76].forEach((fx, i) => M.lotusBloom(p, W * fx, ay + (i === 1 ? -10 : 12) * sc, 34 * sc, easeOut(t), c0, c1, c2, c4, env));
          } else if (mode === 3) {
            for (let i = 0; i < 30; i++) {
              const rx = W * (0.08 + hash1(i * 19.1) * 0.84);
              const ry = lerp(ay - 70 * sc, ay + 48 * sc, (t * 1.4 + hash1(i * 31.3)) % 1);
              p.line(rx, ry - 16 * sc, rx, ry, i % 2 ? c1 : c2, env, 2, true, 0.8);
            }
          } else {
            for (let i = 0; i < 8; i++) {
              const lx = W * (0.12 + (i / 7) * 0.76);
              const ly = ay + Math.sin(i * 1.4 + t * 5) * 16 * sc - t * 24 * sc;
              p.disc(lx, ly, 7 * sc, c1, env, true, 0.85);
              p.starFlare(lx, ly, 9 * sc, 9 * sc, c3, c4, env, 0.9);
            }
          }
          p.flushBloom(0.76);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yF = solo ? H * 0.52 : H * 0.66;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 앞줄 횡단 천의무봉 실크 아치
          const span = easeOut(clamp01(t * 1.8));
          for (let ribbon = 0; ribbon < 2; ribbon++) {
            for (let i = 0; i <= 40; i++) {
              const u = (i / 40) * span;
              const x = lerp(W * 0.08, W * 0.92, u);
              const y = yF + Math.sin(u * Math.PI * 3 - t * 10 + ribbon * Math.PI) * 18 * sc;
              p.rect(x - 2, y - 3 * sc, Math.max(3, 5 * sc), Math.max(4, 7 * sc), ribbon === 0 ? c1 : c2, env, true, 0.85);
              if (i % 4 === 0) p.px(x, y, c4, env, true, 0.95);
            }
          }
          if (mode === 2) M.lotusBloom(p, W * 0.5, yF + 12 * sc, 36 * sc, env, c0, c1, c2, c4, env);
          if (mode === 4) M.cloudPuff(p, W * 0.5, yF - 16 * sc, 56 * sc, c2, c1, c4, env * 0.9);
          p.flushBloom(0.78);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.54 : H * 0.72;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 화면을 S자로 가로지르는 초대형 2줄기 비취·도화 천의 비단 아치 + 구름 이불 대개방!
            for (let s = 0; s < 2; s++) {
              for (let i = 0; i <= 64; i++) {
                const u = i / 64;
                const x = cx + Math.sin(u * Math.PI * 2.4 + t * 5 + s * Math.PI) * 112 * sc;
                const y = lerp(H * 0.14, H * 0.90, u);
                const w = (7 + Math.sin(u * Math.PI) * 12) * sc;
                p.rect(x - w * 0.5, y - 3 * sc, w, 6 * sc, s === 0 ? c1 : c2, env * 0.9, true, 0.82);
                p.rect(x - w * 0.2, y - 1 * sc, w * 0.4, 2 * sc, c4, env, true, 0.95);
              }
            }
            for (let i = 0; i < 9; i++) {
              const bx = W * (0.08 + i * 0.105);
              const by = cy + 28 * sc + Math.sin(i * 1.3 + t * 4) * 14 * sc;
              M.cloudPuff(p, bx, by, 48 * sc, c1, c2, c4, env * 0.92);
            }
          } else if (mode === 2) {
            // v2: 초대형 3단 비취 연꽃 만개 + 50장 복숭아 꽃잎 승천!
            const open = easeOutQuint(clamp01(t / 0.62));
            M.lotusBloom(p, cx, cy + 24 * sc, 118 * sc, open, c0, c1, c2, c4, env);
            M.lotusBloom(p, cx, cy + 16 * sc, 72 * sc, clamp01(open * 1.2 - 0.15), c1, c2, c3, c4, env);
            for (let i = 0; i < 42; i++) {
              const pu = (t * 1.2 + hash1(i * 17.3)) % 1;
              const px = cx + (hash1(i * 41.7) - 0.5) * 230 * sc + Math.sin(pu * 7 + i) * 18 * sc;
              const py = lerp(cy + 45 * sc, H * 0.08, pu);
              M.petal(p, px, py, pu * 5 + i, (4 + hash1(i * 9.3) * 4) * sc, i % 2 ? c2 : c1, c4, Math.sin(pu * Math.PI) * env);
            }
          } else if (mode === 3) {
            // v3: 상단 운해 틈에서 수직으로 쏟아지는 54줄기 선계의 단비 + 옥피리 음파 링!
            for (let i = 0; i < 6; i++) M.cloudPuff(p, W * (0.1 + i * 0.16), (solo ? H * 0.16 : H * 0.24), 56 * sc, c0, c1, c2, env);
            for (let i = 0; i < 54; i++) {
              const rx = W * (0.06 + hash1(i * 29.3) * 0.88);
              const ru = (t * 1.85 + hash1(i * 13.7)) % 1;
              const ry = lerp(solo ? H * 0.18 : H * 0.26, H * 0.94, ru);
              p.line(rx, ry - 24 * sc, rx, ry, i % 4 === 0 ? c4 : i % 2 ? c1 : c2, env * 0.9, i % 5 === 0 ? 2 : 1, true, 0.85);
              if (ru > 0.88) M.ringPts(p, rx, H * 0.92, 10 * sc, 4 * sc, c2, (1 - ru) * 8, 12, 1, true, 0.8);
            }
            for (let k = 0; k < 3; k++) {
              const ku = clamp01(t * 1.3 - k * 0.18);
              M.ringPts(p, cx, cy, ku * 124 * sc, ku * 42 * sc, c3, (1 - ku) * 0.9, 44, 2, true, 0.85);
            }
          } else {
            // v4: 좌우로 갈라지는 운해 커튼 + 공중에 뜨는 12개 연꽃등 + 부활 황금빛 기둥!
            const split = easeOut(clamp01(t * 1.8)) * 92 * sc;
            for (let i = 0; i < 5; i++) {
              M.cloudPuff(p, cx - 32 * sc - split, H * (0.2 + i * 0.15), 62 * sc, c0, c2, c4, env * 0.85);
              M.cloudPuff(p, cx + 32 * sc + split, H * (0.2 + i * 0.15), 62 * sc, c0, c2, c4, env * 0.85);
            }
            // 중앙 부활 황금 빛기둥
            const beamW = (24 + Math.sin(t * 18) * 6) * sc * env;
            p.rect(cx - beamW * 0.5, H * 0.06, beamW, H * 0.86, c3, env * 0.55, true, 0.9);
            p.rect(cx - beamW * 0.22, H * 0.06, beamW * 0.44, H * 0.86, c4, env * 0.92, true, 1.0);
            // 12개 연꽃등 승천
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2 + t * 1.6;
              const lx = cx + Math.cos(a) * 98 * sc;
              const ly = cy + Math.sin(a) * 52 * sc - t * 38 * sc;
              p.disc(lx, ly, 8 * sc, c1, env, true, 0.85);
              p.starFlare(lx, ly, 10 * sc, 10 * sc, c3, c4, env, 0.95);
            }
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.yeonhwa = {
      v1: mkVer("v1", "V1 · 비취·도화 천의 비단 & 구름 이불", "v1 구름 천의", "S자 2중 천의 · 포근한 구름 이불", "화면을 S자로 수놓는 비취·도화 2줄기 천의 비단과 아군을 감싸는 구름 이불 구도.", "#0B1D1B", P1, makeYeonhwaSkills("구름 천의", "S-curved flowing jade and peach heavenly silk ribbons with fluffy cloud blanket", "S자 천의 비단과 구름 이불"), makeYeonhwaRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 초대형 비취 연꽃 만개 & 꽃잎 승천", "v2 연꽃 만개", "3단 초대형 연꽃 · 42장 꽃잎", "아군 중앙에서 3단으로 웅장하게 만개하는 초대형 비취 연꽃과 하늘로 승천하는 복숭아 꽃잎 구도.", "#0C181B", P2, makeYeonhwaSkills("비취 연꽃", "colossal 3-tier blooming jade lotus with 42 ascending peach blossom petals", "초대형 비취 연꽃과 꽃잎 승천"), makeYeonhwaRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 옥피리 음파 & 54줄기 천상의 단비", "v3 선계의 단비", "운해 54줄기 단비 · 옥피리 파동", "상단 구름 틈에서 수직으로 쏟아지는 54줄기 영롱한 옥빛 단비와 옥피리 음파 링 구도.", "#091B20", P3, makeYeonhwaSkills("선계의 단비", "54 vertical luminous jade immortal rain streaks falling from clouds with flute ripples", "54줄기 천상의 단비와 옥피리 음파"), makeYeonhwaRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 운해 커튼 개방 & 12연꽃등 부활 성역", "v4 12연꽃등", "좌우 운해 개방 · 부활 황금기둥", "좌우로 갈라지는 운해 커튼 사이로 12개의 연꽃등과 황금 부활 빛기둥이 강림하는 구도.", "#16111B", P4, makeYeonhwaSkills("12연꽃등 부활", "parting sea of clouds revealing 12 floating lotus lanterns and a golden resurrection beam", "운해 개방과 12연꽃등 부활 성역"), makeYeonhwaRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #07 린 (rin) — 달빛 아래의 사무라이 (여명 · 딜러)
  // =========================================================================
  (function buildRin() {
    const P1 = [
      { hex: "#090B12", name: "흑요 칠흑", role: "암전·검집" },
      { hex: "#D62839", name: "진홍 선혈", role: "출혈·리본 섬광" },
      { hex: "#B8D0FF", name: "은월 강철", role: "거합 잔광" },
      { hex: "#F7B2C4", name: "벚꽃 분홍", role: "흩날리는 꽃잎" },
      { hex: "#FFFFFF", name: "일섬 순백", role: "0프레임 절단선" },
    ];
    const P2 = [
      { hex: "#160D21", name: "밤벚꽃 자흑", role: "야월 배경" },
      { hex: "#F7A6C1", name: "만개 벚꽃", role: "60장 벚꽃 폭풍" },
      { hex: "#E63956", name: "적월 진홍", role: "붉게 물든 달" },
      { hex: "#E2EEFF", name: "은백 검기", role: "달을 가르는 검선" },
      { hex: "#FFFFFF", name: "백열 월광", role: "절단 코어" },
    ];
    const P3 = [
      { hex: "#0B0B0D", name: "농묵 먹물", role: "수묵 붓터치 검기" },
      { hex: "#474B57", name: "담묵 회색", role: "먹번짐 여운" },
      { hex: "#D92638", name: "주홍 낙관", role: "최후의 인장 스탬프" },
      { hex: "#F2EFE9", name: "한지 아이보리", role: "수묵 고대비 섬광" },
      { hex: "#FFFFFF", name: "비백 순백", role: "붓끝 날카로운 백선" },
    ];
    const P4 = [
      { hex: "#07101E", name: "호수 심청", role: "수면 거울" },
      { hex: "#8FC8FF", name: "수면 은월", role: "상단 실제 달" },
      { hex: "#E8384F", name: "반사 적월", role: "하단 수면 반사 달" },
      { hex: "#FFBFD0", name: "수면 벚꽃", role: "교차 파편" },
      { hex: "#FFFFFF", name: "쌍월 순백", role: "X자 교차 코어" },
    ];

    function makeRinSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "발도 베기", "단일 110%", 96, 6, 700,
          `${motKo} 스타일의 군더더기 없는 초고속 발도 1섬!`,
          ["F1: 칼집 쥐기 섬광", "F2: 초승달 발도 가속", "F3: 단일 대상 절단", "F4: 은백·진홍 스파크", "F5: 노이즈 침식 검기", "F6: 납도 잔광"],
          `2D HD pixel art RPG samurai slash VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, razor-sharp silver-white iaido crescent slash with crimson accent sparks, additive pixel bloom`,
          `2D HD 도트 RPG 사무라이 참격 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 날카로운 은백 발도 초승달 베기와 진홍 스파크, 가산 픽셀 블룸`,
          [{ at: 0.34, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,480", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「일섬」", "단일 240%, 치명타 시 출혈 1중첩(75%)", 128, 8, 880,
          `${motKo} 연출로 적을 단숨에 관통하는 수평 일섬과 치명타 출혈 궤적을 남깁니다.`,
          ["F1: 검집 금빛 점등", "F2: 0.05초 정적 응축", "F3: 화면 횡단 순백 일섬", "F4: 240% 치명 절단 작렬", "F5: 진홍 출혈 비산", "F6: 벚꽃잎 후행", "F7: 붉은 잔상 침식", "F8: 찰칵 납도"],
          `2D HD pixel art RPG samurai iaijutsu VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, blinding horizontal white-silver flash cut followed by crimson bleed spray and cherry blossom petals, crisp pixel bloom`,
          `2D HD 도트 RPG 사무라이 일섬 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 화면을 가르는 은백 일섬과 진홍 출혈 스파크, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "lg", hitEnemies: ["ef1"], dmgText: "CRIT -3,620!", dmgCls: "crit", enemyTag: "출혈", enemyTagCls: "cc" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「달빛 베기」", "적 앞줄 175%", 160, 8, 960,
          `${motKo} 구도로 적 앞줄 3명을 한 번에 휩쓰는 초대형 초승달 월광 참격을 펼칩니다.`,
          ["F1: 달빛 검기 축적", "F2: 좌측에서 우측 대호 전개", "F3: 앞줄 3인 동시 양단", "F4: 순백 칼날 임팩트", "F5: 진홍·은월 스파크 폭발", "F6: 벚꽃잎 횡단 흩날림", "F7: 노이즈 침식 꼬리", "F8: 달빛 여운 소멸"],
          `2D HD pixel art RPG wide slash VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, wide front-row tapered crescent moonlight katana sweep cutting 3 enemies with eroded dark-silver trail, additive pixel bloom`,
          `2D HD 도트 RPG 광역 참격 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 적 앞줄 3인을 양단하는 가변 두께 달빛 초승달 베기, 가산 픽셀 블룸`,
          [{ at: 0.38, shake: "sm", hitEnemies: ["ef0", "ef1", "ef2"], dmgText: "-2,390", dmgCls: "crit" }]),
        ult: mkSkill("ult", "궁극기", "u", `「월하참」 · ${verTag}`, "단일 580%, 대상 체력 30% 이하면 피해 +30%", 192, 12, 1500,
          `${motKo} 궁극 처형 구도! 체력 30% 이하 적에게는 추가 +30% 처형 피해로 일격에 양단하는 580% 필살 월하참.`,
          ["F1: 칠흑 암전 · 달 점등", "F2: 처형 대상 록온", "F3: 거합 자세 극한 응축", "F4: 흑백 반전 임팩트 프레임", "F5: 하늘과 달을 가르는 일격", "F6: 0.12초 히트스톱 정적", "F7: 580% 대절단 지연 폭발!", "F8: 진홍·벚꽃 대폭풍", "F9: 절단면 균열 확장", "F10: 붉은 낙관/달조각 붕괴", "F11: 고요한 꽃잎 낙하", "F12: 납도 종결"],
          `2D HD pixel art RPG ultimate samurai execution VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, dramatic black-and-white impact frame splitting a giant moon in half with a delayed crimson-silver 580% execution detonation, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 사무라이 처형 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 고대비 흑백 임팩트 프레임과 지연 폭발이 압도적인 단일 580% 월하참, 가산 픽셀 블룸`,
          [
            { at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "일섬—!", dmgCls: "gold" },
            { at: 0.56, shake: "lg", hitEnemies: ["ef1"], dmgText: "처형 -9,840!", dmgCls: "crit", enemyTag: "체력30%↓+30%", enemyTagCls: "cc" },
          ]),
      };
    }

    function makeRinRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const sweep = easeOutQuint(clamp01(t / 0.42));
          const diss = clamp01((t - 0.34) / 0.66);
          if (mode === 3) {
            // 수묵 먹물 붓터치 베기
            p.taperedArcSlash({ cx: ex, cy: ey, rx: 56 * sc, ry: 44 * sc, a0: -2.4, a1: 0.6, maxThick: 20 * sc, sweep, dissolve: diss, colDark: c0, colMid: c1, colHi: c3, colCore: c4, seed: 73 });
            if (t > 0.35) p.rect(ex + 22 * sc, ey + 14 * sc, 10 * sc, 10 * sc, c2, 1 - diss, true, 0.7);
          } else {
            p.taperedArcSlash({ cx: ex, cy: ey, rx: 54 * sc, ry: 38 * sc, a0: -2.5, a1: 0.55, maxThick: 18 * sc, sweep, dissolve: diss, colDark: c0, colMid: c1, colHi: c2, colCore: c4, seed: 70 + mode });
            if (t > 0.32) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.32) / 0.68, count: 20, minSpd: 30 * sc, maxSpd: 96 * sc, colA: c1, colB: c3, colCore: c4, seed: 71 + mode });
          }
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          if (t < 0.28) {
            const u = t / 0.28;
            p.starFlare(ex - 50 * sc, ey, 16 * sc * u, 6 * sc * u, c1, c4, 1, 0.95);
          }
          if (t >= 0.26) {
            const u = (t - 0.26) / 0.74;
            const a = 1 - Math.pow(u, 1.5);
            // 화면을 가로지르는 초고속 직선 일섬
            const x1 = lerp(0, W, easeOutQuint(clamp01(u * 2.6)));
            p.line(0, ey + 16 * sc, x1, ey - 16 * sc, c1, a * 0.8, Math.max(4, 9 * sc), true, 0.85);
            p.line(0, ey + 16 * sc, x1, ey - 16 * sc, c4, a, Math.max(2, 3 * sc), true, 1.0);
            p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 32, minSpd: 40 * sc, maxSpd: 135 * sc, dirAngle: -0.25, dirSpread: 0.6, colA: c1, colB: c3, colCore: c4, seed: 710 + mode });
            if (mode === 2) {
              for (let i = 0; i < 16; i++) M.petal(p, ex + (hash1(i * 19) - 0.5) * 140 * sc, ey + (hash1(i * 31) - 0.5) * 60 * sc, i + u * 6, 5 * sc, c1, c4, a);
            }
          }
          p.flushBloom(0.82);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yRow = solo ? H * 0.52 : H * 0.30;
          const sweep = easeOutQuint(clamp01(t / 0.45));
          const diss = clamp01((t - 0.36) / 0.64);
          p.taperedArcSlash({ cx: W * 0.5, cy: yRow + 24 * sc, rx: 126 * sc, ry: 52 * sc, a0: -2.95, a1: -0.18, maxThick: 28 * sc, sweep, dissolve: diss, colDark: c0, colMid: c1, colHi: c2, colCore: c4, seed: 720 + mode });
          if (mode === 4) {
            // 반사 하단 역호 참격 추가
            p.taperedArcSlash({ cx: W * 0.5, cy: yRow - 24 * sc, rx: 120 * sc, ry: 48 * sc, a0: 0.2, a1: 2.95, maxThick: 20 * sc, sweep, dissolve: diss, colDark: c0, colMid: c2, colHi: c1, colCore: c4, seed: 729 });
          }
          if (t >= 0.32) {
            const u = (t - 0.32) / 0.68;
            p.stretchedSparks({ cx: W * 0.5, cy: yRow, progress: u, count: 34, minSpd: 35 * sc, maxSpd: 125 * sc, colA: c2, colB: c3, colCore: c4, seed: 725 + mode });
          }
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;

          if (mode === 1) {
            // v1: 0프레임 흑백 화면 일도양단 + 0.12초 정적 히트스톱 후 진홍 대폭발!
            if (t < 0.50) {
              p.rect(0, 0, W, H, "#05060B", 0.72 * Math.sin(clamp01(t / 0.50) * Math.PI), false, 0);
            }
            if (t >= 0.32 && t < 0.40) p.impactFrame(ex, ey, t < 0.36 ? 0 : 1, c1, c4, 1.0);
            // 화면을 대각으로 완벽히 2등분하는 거합선
            if (t >= 0.28 && t < 0.85) {
              const u = (t - 0.28) / 0.57;
              const cutA = t < 0.52 ? 1 : 1 - (t - 0.52) / 0.33;
              p.line(0, H * 0.82, W, H * 0.08, c4, cutA, t < 0.52 ? Math.max(2, 3 * sc) : Math.max(6, 14 * sc), true, 1.0);
              if (t >= 0.52) {
                const bu = (t - 0.52) / 0.48;
                p.line(0, H * 0.82, W, H * 0.08, c1, 1 - bu, Math.max(10, 24 * sc), true, 0.9);
                p.organicBurst({ cx: ex, cy: ey, progress: bu, scale: 82 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c1, colHi: c3, colCore: c4, seed: 701 });
                p.stretchedSparks({ cx: ex, cy: ey, progress: bu, count: 52, minSpd: 50 * sc, maxSpd: 165 * sc, colA: c1, colB: c2, colCore: c4, seed: 702 });
              }
            }
          } else if (mode === 2) {
            // v2: 초대형 은월이 붉게 물들며 두 동강 나고 60장의 벚꽃잎 대폭풍이 관통!
            const split = t > 0.48 ? easeOut((t - 0.48) / 0.52) * 28 * sc : 0;
            const moonA = 1 - Math.max(0, t - 0.76) / 0.24;
            const moonCol = t > 0.38 ? c2 : c3;
            // 두 동강 난 반월 2조각 (상좌·하우로 어긋남)
            p.disc(ex - split * 0.7, ey - split * 0.5, 58 * sc, moonCol, moonA * 0.85, true, 0.85);
            p.disc(ex + split * 0.7, ey + split * 0.5, 48 * sc, c4, moonA * 0.55, true, 0.9);
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c2, c4, 0.95);
            if (t >= 0.40) {
              const u = (t - 0.40) / 0.60;
              p.line(ex - 135 * sc, ey + 95 * sc, ex + 135 * sc, ey - 95 * sc, c4, 1 - u, Math.max(3, 7 * sc), true, 1.0);
              for (let i = 0; i < 60; i++) {
                const a = (i / 60) * Math.PI * 2 + u * 4.5;
                const r = (12 + 138 * easeOut(u) * (0.4 + hash1(i * 17.3) * 0.6)) * sc;
                M.petal(p, ex + Math.cos(a) * r, ey + Math.sin(a) * r * 0.85, a * 2, (4 + hash1(i * 7.1) * 4) * sc, i % 3 === 0 ? c2 : c1, c4, 1 - u);
              }
            }
          } else if (mode === 3) {
            // v3: 수묵화 먹물 붓터치 3연 참격 + 최후에 쾅 찍히는 진홍 사각 낙관 스탬프!
            if (t < 0.75) p.rect(0, 0, W, H, c3, 0.18 * Math.sin(clamp01(t / 0.75) * Math.PI), false, 0);
            const cuts = [
              { t0: 0.08, a0: -2.6, a1: 0.4, rx: 105, ry: 48 },
              { t0: 0.24, a0: 2.7, a1: -0.3, rx: 112, ry: 54 },
              { t0: 0.40, a0: -2.9, a1: 0.2, rx: 128, ry: 68 },
            ];
            cuts.forEach((c, idx) => {
              const u = clamp01((t - c.t0) / 0.55);
              if (u <= 0) return;
              p.taperedArcSlash({ cx: ex, cy: ey, rx: c.rx * sc, ry: c.ry * sc, a0: c.a0, a1: c.a1, maxThick: (26 + idx * 6) * sc, sweep: easeOutQuint(clamp01(u * 2.4)), dissolve: clamp01((u - 0.4) / 0.6), colDark: c0, colMid: c1, colHi: c3, colCore: c4, seed: 730 + idx });
            });
            // 진홍 사각 낙관 도장 (0.52~1.0)
            if (t >= 0.52) {
              const su = (t - 0.52) / 0.48;
              const sz = 44 * sc * (1.35 - 0.35 * easeOutQuint(clamp01(su * 3)));
              const sa = 1 - Math.max(0, su - 0.65) / 0.35;
              const sx = ex + 44 * sc, sy = ey + 28 * sc;
              p.rect(sx - sz * 0.5, sy - sz * 0.5, sz, sz, c2, sa * 0.92, true, 0.85);
              p.rect(sx - sz * 0.36, sy - sz * 0.36, sz * 0.72, sz * 0.72, c0, sa * 0.8, false, 0);
              p.line(sx - sz * 0.24, sy, sx + sz * 0.24, sy, c2, sa, 3, true, 0.85);
              p.line(sx, sy - sz * 0.24, sx, sy + sz * 0.24, c2, sa, 3, true, 0.85);
              p.stretchedSparks({ cx: ex, cy: ey, progress: su, count: 38, minSpd: 40 * sc, maxSpd: 145 * sc, colA: c2, colB: c3, colCore: c4, seed: 739 });
            }
          } else {
            // v4: 상단 은월 + 하단 수면 반사 적월 사이에서 X자 쌍월 교차 대월하참!
            const waterY = ey + 34 * sc;
            const env = Math.sin(clamp01(t) * Math.PI);
            // 수평 수면선 + 상단 은월 / 하단 반사 적월
            p.line(0, waterY, W, waterY, c1, env * 0.7, 2, true, 0.75);
            p.disc(ex, waterY - 46 * sc, 36 * sc, c1, env * 0.85, true, 0.85);
            p.disc(ex, waterY + 46 * sc, 36 * sc, c2, env * 0.85, true, 0.85);
            if (t >= 0.38 && t < 0.44) p.impactFrame(ex, ey, t < 0.41 ? 0 : 1, c2, c4, 0.95);
            if (t >= 0.34) {
              const u = (t - 0.34) / 0.66;
              const sw = easeOutQuint(clamp01(u * 2.2));
              const ds = clamp01((u - 0.35) / 0.65);
              p.taperedArcSlash({ cx: ex, cy: ey, rx: 122 * sc, ry: 74 * sc, a0: -2.8, a1: 0.35, maxThick: 32 * sc, sweep: sw, dissolve: ds, colDark: c0, colMid: c1, colHi: c3, colCore: c4, seed: 741 });
              p.taperedArcSlash({ cx: ex, cy: ey, rx: 122 * sc, ry: 74 * sc, a0: 2.8, a1: -0.35, maxThick: 32 * sc, sweep: sw, dissolve: ds, colDark: c0, colMid: c2, colHi: c3, colCore: c4, seed: 742 });
              p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 44, minSpd: 45 * sc, maxSpd: 150 * sc, colA: c1, colB: c2, colCore: c4, seed: 743 });
            }
          }
          p.flushBloom(0.86);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.rin = {
      v1: mkVer("v1", "V1 · 0프레임 흑백 일도양단 (거합 일섬)", "v1 흑백 일도양단", "암전 1px 절단 · 0.12초 지연 폭발", "칠흑 암전 속 화면을 대각으로 2등분하는 순백 거합선과 0.12초 히트스톱 뒤 터지는 진홍 처형 폭발.", "#0B0D14", P1, makeRinSkills("흑백 일도양단", "black-and-white zero-frame diagonal screen-splitting iaido flash cut with delayed crimson execution blast", "0프레임 흑백 화면 일도양단과 지연 폭발"), makeRinRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 두 동강 은월 & 60장 벚꽃 대폭풍", "v2 은월 벚꽃", "달 양단 · 60장 벚꽃 소용돌이", "붉게 물든 초대형 보름달이 칼날에 두 동강 나며 60장의 벚꽃잎 대폭풍이 적을 집어삼키는 구도.", "#120D1A", P2, makeRinSkills("은월 벚꽃폭풍", "giant crimson-stained moon cleaved cleanly in two with a 60-petal sakura storm", "두 동강 은월과 60장 벚꽃 대폭풍"), makeRinRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 수묵 먹물 3연참 & 진홍 낙관 스탬프", "v3 수묵 낙관", "농묵 3연 붓터치 · 주홍 도장", "한지빛 잔상 위를 찢는 거친 농묵 붓터치 3연 참격과 최후에 쾅 찍히는 진홍 사각 낙관 스탬프 구도.", "#111216", P3, makeRinSkills("수묵 낙관참", "triple aggressive sumi-e ink brush katana slashes finished by a glowing crimson hanko seal stamp", "수묵 먹물 3연참과 진홍 낙관 스탬프"), makeRinRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 수면 거울 반사 쌍월 교차 월하참", "v4 수면 쌍월", "은월·적월 반사 · X자 대교차", "상단 실제 은월과 하단 수면 반사 적월 사이에서 위·아래가 동시에 교차하는 X자 쌍월 월하참 구도.", "#080E18", P4, makeRinSkills("수면 쌍월참", "mirrored lake horizon reflecting a silver moon above and crimson moon below intersected by a massive X-slash", "수면 거울 반사 쌍월 X자 월하참"), makeRinRenderers(4, P4)),
    };
  })();
})();
