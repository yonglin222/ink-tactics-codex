(function () {
  // =========================================================================
  // ★ PRO v2 VFX PACK #12~#15: 이브(eve), 하나(hana), 미유(miyu), 마리(mari)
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
  // #12 이브 (eve) — 안개 도시의 탐정 마녀 (침식 · 마법사)
  // =========================================================================
  (function buildEve() {
    const P1 = [
      { hex: "#21113B", name: "안개 딥바이올렛", role: "코트·안개 음영" },
      { hex: "#C78BFF", name: "탐정 라벤더", role: "마법 렌즈·광선" },
      { hex: "#D8A855", name: "황동 브라스", role: "돋보기 테두리" },
      { hex: "#D62849", name: "봉랍 진홍", role: "사건 종결 스탬프" },
      { hex: "#FFF5FF", name: "진실 순백", role: "초점 코어" },
    ];
    const P2 = [
      { hex: "#170F26", name: "런던 밤안개", role: "안개 도시 배경" },
      { hex: "#E0314B", name: "수사실 진홍", role: "8가닥 수사 실" },
      { hex: "#B578FF", name: "마녀 안개", role: "디버프 미스트" },
      { hex: "#F2C66D", name: "가로등 골드", role: "가스등 광휘" },
      { hex: "#FFFFFF", name: "결론 순백", role: "교차 핀 코어" },
    ];
    const P3 = [
      { hex: "#24102E", name: "금서 가죽", role: "금서 표지" },
      { hex: "#9E52FF", name: "저주 퍼플", role: "5중 저주 룬" },
      { hex: "#F0C878", name: "고서 양피지", role: "펼쳐진 페이지" },
      { hex: "#E63956", name: "금기 루비", role: "저주 폭발" },
      { hex: "#FFFFFF", name: "룬 순백", role: "룬 핵 코어" },
    ];
    const P4 = [
      { hex: "#180C2E", name: "카드 뒷면", role: "증거 카드" },
      { hex: "#D094FF", name: "진실 바이올렛", role: "관통탄 궤적" },
      { hex: "#FFE082", name: "증거 금박", role: "5장 증거 카드" },
      { hex: "#FF4D6D", name: "범인 지목 붉은빛", role: "최후의 한 발" },
      { hex: "#FFFFFF", name: "진실 순백", role: "명중 코어" },
    ];

    function makeEveSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "단서 포착", "단일 100% + 표식(2행동, 30%)", 96, 6, 740,
          `${motKo} 스타일로 대상에게 보랏빛 탐정 마법탄을 쏘아 단서 표식을 남깁니다.`,
          ["F1: 돋보기/단서 점등", "F2: 보라 안개탄 발사", "F3: 단일 대상 타격", "F4: 황동 표식 링 각인", "F5: 자색 스파크 확산", "F6: 안개 여운"],
          `2D HD pixel art RPG detective witch VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, violet-brass magical clue bolt marking a single target with a detective reticle, additive pixel bloom`,
          `2D HD 도트 RPG 탐정 마녀 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 보라·황동 단서 마법탄과 표식 각인, 가산 픽셀 블룸`,
          [{ at: 0.38, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,240", dmgCls: "atk", enemyTag: "표식2T", enemyTagCls: "cc" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「추리」", "표식 대상 단일 260% (없으면 190% + 표식)", 128, 8, 920,
          `${motKo} 연출로 표식이 새겨진 대상의 약점을 꿰뚫어 260% 고화력 추리 마법을 적중시킵니다.`,
          ["F1: 표식 대상 집중 줌인", "F2: 황동 초점 수렴", "F3: 진실의 광선/실 연결", "F4: 260% 약점 폭발!", "F5: 진홍·보라 충격파", "F6: 증거 파편 비산", "F7: 마녀 안개 침식", "F8: 추리 완료"],
          `2D HD pixel art RPG deduction strike VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, brass magnifying glass focus beam detonating a marked enemy for 260% violet-crimson damage, crisp pixel bloom`,
          `2D HD 도트 RPG 탐정 추리 스킬 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 표식 대상 초점 수렴 후 260% 약점 관통 폭발, 가산 픽셀 블룸`,
          [{ at: 0.42, shake: "lg", hitEnemies: ["ef1"], dmgText: "추리 -3,780!", dmgCls: "crit" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「저주받은 증거」", "적 뒷줄 130% + 공깎 20% + 저항 -10%p(2행동, 45%)", 160, 8, 1020,
          `${motKo} 구도로 적 뒷줄 3명에게 저주받은 보라 안개와 증거 문양을 펼쳐 공격력과 저항을 약화합니다.`,
          ["F1: 안개 도시 미스트 전개", "F2: 뒷줄 3인 저주 증거 투하", "F3: 130% 보라 화염 작렬", "F4: 공격력 -20% 쇠사슬 각인", "F5: 저항 -10%p 균열", "F6: 황동·진홍 스파크", "F7: 짙은 안개 잔류", "F8: 저주 안착"],
          `2D HD pixel art RPG cursed evidence VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, violet cursed mist and glowing brass evidence seals striking the enemy back row with attack-down debuffs, additive pixel bloom`,
          `2D HD 도트 RPG 저주받은 증거 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 적 뒷줄 3인 타격과 공깎·저항 감소 저주 안개, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "sm", hitEnemies: ["eb0", "eb1", "eb2"], dmgText: "-1,740", dmgCls: "atk", enemyTag: "공깎+저항↓", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「사건 종결」 · ${verTag}`, "디버프 최다 적 단일 550% + 디버프 1개당 +15%(최대 +60%)", 192, 12, 1520,
          `${motKo} 궁극 추리 처형 구도! 디버프가 가장 많이 쌓인 범인에게 최대 +60% 추가 피해로 550% 「사건 종결」을 선고합니다.`,
          ["F1: 안개 도시 암전", "F2: 디버프 최다 범인 지목", "F3: 궁극 증거 전개", "F4: 고대비 임팩트 프레임!", "F5: 진실의 한 방 550% 작렬!", "F6: 디버프 중첩 +60% 연쇄 폭파!", "F7: 진홍 봉랍/카드 대폭발", "F8: 보랏빛 성광 충격파", "F9: 흩어지는 양피지·실타래", "F10: 황동 광휘 확산", "F11: 안개 걷힘", "F12: 사건 종결 선언"],
          `2D HD pixel art RPG ultimate detective execution VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, dramatic 550% single-target case-closed execution with brass magnifier, crimson wax seal detonation, and violet magic storm, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 사건 종결 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 디버프 최다 적 550%(최대 +60%) 사건 종결 처형 폭발, 임팩트 프레임, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "lg", hitEnemies: ["ef1"], dmgText: "종결 -9,420!", dmgCls: "crit", enemyTag: "디버프+60%", enemyTagCls: "gold" }]),
      };
    }

    function makeEveRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.magnifier(p, ex, ey, (28 - 10 * easeOut(t)) * sc, c2, c1, c4, env);
          if (t > 0.34) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.34) / 0.66, count: 20, minSpd: 25 * sc, maxSpd: 88 * sc, colA: c1, colB: c3, colCore: c4, seed: 120 + mode });
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.magnifier(p, ex, ey, 36 * sc * (1.2 - 0.3 * easeOut(t)), c2, c1, c4, env);
          if (t >= 0.36) {
            const u = (t - 0.36) / 0.64;
            p.organicBurst({ cx: ex, cy: ey, progress: u, scale: 52 * sc, clusters: 11, colSmoke: c0, colDark: c3, colMid: c1, colHi: c2, colCore: c4, seed: 121 + mode });
          }
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yB = solo ? H * 0.5 : H * 0.18;
          const env = Math.sin(clamp01(t) * Math.PI);
          [0.22, 0.5, 0.78].forEach((fx, i) => {
            const cx = W * fx;
            p.disc(cx, yB, 28 * sc * env, c0, env * 0.7, false, 0.2);
            M.ringPts(p, cx, yB, 30 * sc * easeOut(t), 16 * sc * easeOut(t), i % 2 ? c2 : c1, env, 24, 2, true, 0.85);
            if (mode === 3) M.flyingPage(p, cx, yB - 14 * sc * t, i, 12 * sc, c2, c3, env);
          });
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.26;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 초대형 황동 돋보기 줌인 록온 → 진홍 봉랍 인장 `사건 종결` 스탬프 대폭발!
            const magR = lerp(88, 46, easeOut(clamp01(t / 0.44))) * sc;
            if (t < 0.75) M.magnifier(p, ex, ey, magR, c2, c1, c4, 1 - Math.max(0, t - 0.5) * 4);
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c3, c4, 0.96);
            if (t >= 0.44) {
              const u = (t - 0.44) / 0.56;
              // 진홍 봉랍 원형 스탬프 + 십자/X 봉인 문양
              const sr = 58 * sc * (1.28 - 0.28 * easeOutQuint(clamp01(u * 2.5)));
              p.disc(ex, ey, sr, c3, (1 - u) * 0.88, true, 0.9);
              M.ringPts(p, ex, ey, sr * 0.78, sr * 0.78, c2, 1 - u, 36, 3, true, 0.95);
              p.line(ex - sr * 0.55, ey - sr * 0.55, ex + sr * 0.55, ey + sr * 0.55, c4, 1 - u, 4, true, 1.0);
              p.line(ex + sr * 0.55, ey - sr * 0.55, ex - sr * 0.55, ey + sr * 0.55, c4, 1 - u, 4, true, 1.0);
              p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 50, minSpd: 45 * sc, maxSpd: 160 * sc, colA: c3, colB: c1, colCore: c4, seed: 1201 });
            }
          } else if (mode === 2) {
            // v2: 보라 안개 도시 속 8가닥 붉은 수사 실(Red Yarn) 포위 결박 → 일제 조임 폭발!
            const pins = [[0.1, 0.08], [0.9, 0.08], [0.06, 0.36], [0.94, 0.36], [0.12, 0.68], [0.88, 0.68], [0.5, 0.04], [0.5, 0.78]];
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c1, c4, 0.95);
            pins.forEach(([fx, fy], i) => {
              const px = W * fx, py = H * fy;
              const u = easeOut(clamp01((t - i * 0.03) / 0.35));
              p.line(px, py, lerp(px, ex, u), lerp(py, ey, u), c1, env, 2, true, 0.85);
              p.disc(px, py, 5 * sc, c3, env, true, 0.9);
            });
            if (t >= 0.44) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.44) / 0.56, scale: 82 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 1202 });
          } else if (mode === 3) {
            // v3: 초대형 금서 개방 + 5중 저주 룬 폭발!
            M.openBook(p, ex, ey + 42 * sc, 54 * sc * easeOut(clamp01(t * 2.2)), 42 * sc, c0, c2, c3, env);
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c1, c4, 0.95);
            for (let k = 0; k < 5; k++) {
              const ku = clamp01(t * 1.4 - k * 0.1);
              M.hexOutline(p, ex, ey - k * 10 * sc, (24 + k * 16) * sc * easeOut(ku), k % 2 ? c1 : c3, (1 - ku * 0.6) * env, 2.5);
            }
            if (t >= 0.44) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.44) / 0.56, count: 48, minSpd: 40 * sc, maxSpd: 150 * sc, colA: c1, colB: c3, colCore: c4, seed: 1203 });
          } else {
            // v4: 부채꼴 5장 증거 카드 정렬 → 중앙에서 진실의 관통탄 일격!
            for (let i = 0; i < 5; i++) {
              const ang = -1.1 + i * 0.55;
              const cx = ex + Math.sin(ang) * 86 * sc;
              const cy = ey + 56 * sc - Math.cos(ang) * 44 * sc;
              M.flyingPage(p, cx, cy, ang, 20 * sc, i === 2 ? c3 : c2, c1, env);
              if (t > 0.30) p.line(cx, cy, ex, ey, c1, env * 0.85, 2, true, 0.85);
            }
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c3, c4, 0.96);
            if (t >= 0.42) {
              const u = (t - 0.42) / 0.58;
              p.starFlare(ex, ey, 110 * sc * (1 - u), 32 * sc * (1 - u), c3, c4, 1 - u, 1.0);
              p.organicBurst({ cx: ex, cy: ey, progress: u, scale: 72 * sc, clusters: 12, colSmoke: c0, colDark: c3, colMid: c1, colHi: c2, colCore: c4, seed: 1204 });
            }
          }
          p.flushBloom(0.85);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.eve = {
      v1: mkVer("v1", "V1 · 황동 돋보기 줌인 & 진홍 봉랍 사건종결", "v1 봉랍 스탬프", "황동 돋보기 록온 · 진홍 봉랍", "초대형 황동 돋보기가 범인에게 줌인 록온한 뒤 진홍 봉랍 `사건 종결` 인장이 쾅 찍히는 구도.", "#160D29", P1, makeEveSkills("봉랍 사건종결", "giant brass magnifying glass zooming in followed by a crimson wax seal Case Closed stamp blast", "황동 돋보기 줌인과 진홍 봉랍 스탬프"), makeEveRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 보라 안개 도시 & 8가닥 붉은 수사 실", "v2 붉은 수사실", "안개 도시 · 8가닥 붉은 실 결박", "안개 도시 사방 8개 핀에서 뻗어 나온 붉은 수사 실이 범인을 거미줄처럼 묶어 일제 폭파하는 구도.", "#140E21", P2, makeEveSkills("붉은 수사실", "8 crimson detective investigation yarn threads converging from pins in purple fog to detonate the culprit", "안개 도시 8가닥 붉은 수사 실"), makeEveRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 금서 페이지 개방 & 5중 저주 룬 폭발", "v3 금서 5중룬", "금서 전개 · 5겹 육각 저주 룬", "펼쳐진 금지된 탐정 고서 위로 5겹 육각 저주 룬이 겹쳐지며 디버프 폭발을 일으키는 구도.", "#1A0D24", P3, makeEveSkills("금서 저주룬", "opened forbidden detective grimoire stacking 5 violet-ruby hexagonal curse runes", "금서 개방과 5중 저주 룬"), makeEveRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 5장 증거 카드 정렬 & 진실의 한 발", "v4 증거 카드", "부채꼴 5카드 · 진실의 관통탄", "공중에 부채꼴로 정렬된 5장의 황금 증거 카드가 진실의 한 발로 수렴해 범인을 꿰뚫는 구도.", "#120B26", P4, makeEveSkills("증거 카드 일격", "5 golden evidence cards fanned out channeling a single blinding violet-crimson shot of truth", "5장 증거 카드와 진실의 한 발"), makeEveRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #13 하나 (hana) — 무대 위의 아이돌 (공명 · 서포터)
  // =========================================================================
  (function buildHana() {
    const P1 = [
      { hex: "#261224", name: "스테이지 암전", role: "무대 배경" },
      { hex: "#FF6FA5", name: "아이돌 핑크", role: "스포트라이트·하트" },
      { hex: "#FFE082", name: "센터 골드", role: "피날레 별빛" },
      { hex: "#FFACE0", name: "트윈테일 로즈", role: "하이라이트" },
      { hex: "#FFF8FB", name: "스포트 순백", role: "조명 코어" },
    ];
    const P2 = [
      { hex: "#21102B", name: "객석 퍼플", role: "공연장 어둠" },
      { hex: "#FF5E9F", name: "응원봉 핑크", role: "32개 파도타기 응원봉" },
      { hex: "#FFD966", name: "앙코르 옐로", role: "행동 게이지 +400" },
      { hex: "#7CE8FF", name: "에너지 시안", role: "궁극기 에너지 +30" },
      { hex: "#FFFFFF", name: "라이트 순백", role: "응원봉 끝 코어" },
    ];
    const P3 = [
      { hex: "#24101C", name: "사운드 다크", role: "이퀄라이저 바닥" },
      { hex: "#FF4F9A", name: "네온 핑크", role: "16밴드 이퀄라이저" },
      { hex: "#FFE270", name: "하모닉 골드", role: "음표 충격파" },
      { hex: "#C89EFF", name: "코러스 라벤더", role: "음파 파동" },
      { hex: "#FFFFFF", name: "보컬 순백", role: "마이크 코어" },
    ];
    const P4 = [
      { hex: "#261020", name: "리본 다크", role: "드레스 음영" },
      { hex: "#FF6EA8", name: "빅리본 핑크", role: "초대형 리본 매듭" },
      { hex: "#FFE17A", name: "콘페티 골드", role: "60조각 색종이 샤워" },
      { hex: "#9BE8FF", name: "콘페티 민트", role: "축포 파편" },
      { hex: "#FFFFFF", name: "피날레 순백", role: "축포 코어" },
    ];

    function makeHanaSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "윙크 하트 샷", "단일 80% + 공격력 최고 아군 공격 +10%(1행동)", 96, 6, 740,
          `${motKo} 스타일의 핑크 음표·하트 샷으로 적을 때리고 최고 공격력 아군에게 공벞 +10%를 띄웁니다.`,
          ["F1: 마이크 윙크 스파크", "F2: 핑크 하트탄 비행", "F3: 적 단일 80% 타격", "F4: 하트 파편 산개", "F5: 에이스 아군 공격 +10% 점등", "F6: 반짝이 마무리"],
          `2D HD pixel art RPG pop idol VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, bright pink heart-note projectile hitting an enemy while giving an ally a golden attack-up sparkle, additive pixel bloom`,
          `2D HD 도트 RPG 아이돌 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 핑크 하트 샷 단일 타격과 최고공 아군 공격 +10% 광휘, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "-980", dmgCls: "atk" }, { at: 0.56, buffAllies: ["af0"], allyPop: "공격 +10%", allyTag: "공+10%", allyTagCls: "buff" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「앙코르」", "공격력 최고 아군 행동 게이지 +400", 128, 8, 920,
          `${motKo} 연출로 공격력이 가장 높은 아군에게 스포트라이트를 집중해 행동 게이지 +400을 즉시 당겨옵니다.`,
          ["F1: 앙코르 함성 점등", "F2: 에이스 아군 핑크 스포트", "F3: 고속 가속 화살표 상승", "F4: 행동 게이지 +400 점화!", "F5: 골드·핑크 별빛 폭발", "F6: 음표 회전 오라", "F7: 2차 스포트라이트", "F8: 즉시 행동 준비"],
          `2D HD pixel art RPG idol encore buff VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, golden-pink concert spotlight with upward speed-boost chevrons granting +400 action gauge to an ally, crisp pixel bloom`,
          `2D HD 도트 RPG 아이돌 앙코르 버프 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 최고공 아군 스포트라이트와 행동 게이지 +400 가속 화살표, 가산 픽셀 블룸`,
          [{ at: 0.42, buffAllies: ["af0"], allyPop: "행게 +400!", allyTag: "앙코르+400", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「응원봉」", "아군 전체 공격 +20%(2행동)", 160, 8, 980,
          `${motKo} 구도로 아군 진영 전체에 응원봉의 물결을 일으켜 2행동 동안 공격력 +20%를 부여합니다.`,
          ["F1: 응원봉 일제 점등", "F2: 좌→우 핑크 물결 파도", "F3: 아군 6인 동시 공벞 +20%", "F4: 하트·별빛 상승", "F5: 황금 음파 확산", "F6: 2차 응원 파동", "F7: 콘페티 반짝임", "F8: 환호 잔광"],
          `2D HD pixel art RPG glowstick party buff VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, synchronized pink and gold concert glowstick wave granting +20% attack buff to all allies, additive pixel bloom`,
          `2D HD 도트 RPG 아이돌 응원봉 버프 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 아군 전체 공격력 +20% 응원봉 물결 파동, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "공격 +20%", allyTag: "공+20% 2T", allyTagCls: "buff" }]),
        ult: mkSkill("ult", "궁극기", "u", `「라이브 피날레」 · ${verTag}`, "아군 전체 궁극기 에너지 +30 + 공격 +15%(3라운드)", 192, 12, 1500,
          `${motKo} 궁극 라이브 피날레! 아군 전원에게 궁극기 에너지 +30과 3라운드 공격력 +15%를 폭발적으로 주입합니다.`,
          ["F1: 라이브 피날레 카운트!", "F2: 무대 전면 조명 점화", "F3: 궁극 무대 모티브 전개", "F4: 피날레 클라이맥스 섬광!", "F5: 아군 전원 에너지 +30 폭발!", "F6: 3라운드 공격 +15% 각인", "F7: 핑크·골드 하트 폭죽", "F8: 60조각 콘페티 샤워", "F9: 전 무대 음표·별빛 파동", "F10: 황금 링 확산", "F11: 반짝이는 무대 가루", "F12: 앙코르 여운"],
          `2D HD pixel art RPG ultimate idol concert finale VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, dazzling pink-gold concert finale recharging +30 ultimate energy and +15% attack across the whole team with hearts and confetti, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 아이돌 라이브 피날레 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 아군 전체 궁극기 에너지 +30과 3라운드 공격 +15% 피날레 대축포, 가산 픽셀 블룸`,
          [{ at: 0.46, shake: "sm", buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "에너지+30 공+15%", allyTag: "피날레3R", allyTagCls: "gold" }]),
      };
    }

    function makeHanaRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.34 : H * 0.28;
          const u = easeOutQuint(clamp01(t / 0.45));
          const px = lerp(W * 0.5, ex, u), py = lerp(solo ? H * 0.8 : H * 0.66, ey, u);
          M.pixelHeart(p, px, py, 14 * sc, c1, c4, 1 - Math.max(0, t - 0.45) * 3);
          if (t >= 0.34) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.34) / 0.66, count: 22, minSpd: 26 * sc, maxSpd: 90 * sc, colA: c1, colB: c2, colCore: c4, seed: 130 + mode });
          if (t >= 0.48) {
            const ax = solo ? W * 0.5 : W * 0.22, ay = solo ? H * 0.72 : H * 0.66;
            M.musicNote(p, ax, ay - (t - 0.48) * 38 * sc, sc, c2, c4, 1 - (t - 0.48) / 0.52);
          }
          p.flushBloom(0.8);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ax = solo ? W * 0.5 : W * 0.22, ay = solo ? H * 0.54 : H * 0.66;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 스포트라이트 기둥 + 상승 가속 화살표 3단
          p.rect(ax - 28 * sc, 0, 56 * sc, ay + 24 * sc, c1, env * 0.32, true, 0.8);
          for (let k = 0; k < 3; k++) {
            const y = ay + 20 * sc - ((t * 2.2 + k * 0.33) % 1) * 78 * sc;
            p.line(ax - 18 * sc, y + 10 * sc, ax, y, c2, env, 3, true, 0.9);
            p.line(ax + 18 * sc, y + 10 * sc, ax, y, c2, env, 3, true, 0.9);
          }
          p.starFlare(ax, ay, 28 * sc * env, 28 * sc * env, c1, c4, env, 0.95);
          p.flushBloom(0.82);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ay = solo ? H * 0.54 : H * 0.76;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 응원봉 14개 좌→우 파도타기
          for (let i = 0; i < 14; i++) {
            const x = W * (0.08 + (i / 13) * 0.84);
            const sway = Math.sin(t * 14 - i * 0.65) * 14 * sc;
            p.line(x, ay + 34 * sc, x + sway, ay - 6 * sc, i % 2 ? c1 : c2, env, Math.max(3, 5 * sc), true, 0.9);
            p.starFlare(x + sway, ay - 6 * sc, 7 * sc, 7 * sc, i % 2 ? c1 : c2, c4, env, 0.9);
          }
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.5 : H * 0.72;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 6줄기 무대 스포트라이트 교차 + 초대형 핑크 하트 폭죽!
            for (let i = 0; i < 6; i++) {
              const sx = W * (0.05 + i * 0.18);
              const sweepX = cx + Math.sin(t * 7 + i * 1.1) * 95 * sc;
              p.line(sx, 0, sweepX, cy + 45 * sc, i % 2 ? c1 : c2, env * 0.42, Math.max(10, 22 * sc), true, 0.8);
            }
            if (t >= 0.36) {
              const u = (t - 0.36) / 0.64;
              M.pixelHeart(p, cx, cy - 18 * sc, (22 + 56 * easeOutQuint(u)) * sc, c1, c4, 1 - u * 0.8);
              p.stretchedSparks({ cx, cy: cy - 18 * sc, progress: u, count: 48, minSpd: 40 * sc, maxSpd: 150 * sc, colA: c1, colB: c2, colCore: c4, seed: 1301 });
            }
          } else if (mode === 2) {
            // v2: 하단 객석 32개 응원봉 파도타기 + 에너지 +30 시안 별빛 상승!
            for (let i = 0; i < 32; i++) {
              const x = W * (0.04 + (i / 31) * 0.92);
              const wave = Math.sin(t * 16 - i * 0.45);
              const baseY = H * (0.88 + (i % 2) * 0.06);
              const topY = baseY - (38 + wave * 14) * sc;
              p.line(x, baseY, x + wave * 10 * sc, topY, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, env * 0.92, Math.max(2, 4 * sc), true, 0.9);
              p.px(x + wave * 10 * sc, topY, c4, env, true, 1.0);
            }
            for (let i = 0; i < 24; i++) {
              const u = (t * 1.4 + hash1(i * 19.3)) % 1;
              const sx = W * (0.08 + hash1(i * 37.1) * 0.84);
              const sy = lerp(H * 0.88, H * 0.25, u);
              p.starFlare(sx, sy, 8 * sc, 8 * sc, i % 2 ? c3 : c2, c4, Math.sin(u * Math.PI) * env, 0.95);
            }
          } else if (mode === 3) {
            // v3: 16밴드 네온 오디오 이퀄라이저 스테이지 + 16음표 하모닉 쇼크!
            const barW = W / 18;
            for (let i = 0; i < 16; i++) {
              const bx = barW * (i + 1);
              const bh = (26 + Math.abs(Math.sin(t * 15 + i * 0.72)) * 105) * sc * env;
              p.rect(bx - barW * 0.35, cy + 52 * sc - bh, barW * 0.7, bh, i % 2 ? c1 : c2, env * 0.85, true, 0.85);
              p.rect(bx - barW * 0.35, cy + 52 * sc - bh - 4 * sc, barW * 0.7, 3 * sc, c4, env, true, 1.0);
            }
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * Math.PI * 2 + t * 2;
              const d = (25 + 95 * easeOut(t)) * sc;
              M.musicNote(p, cx + Math.cos(a) * d, cy - 12 * sc + Math.sin(a) * d * 0.6, sc * 1.05, i % 2 ? c2 : c3, c4, env);
            }
          } else {
            // v4: 무대 전폭 초대형 핑크 리본 + 60조각 골드·민트 콘페티 샤워!
            const w = 115 * sc * easeOut(clamp01(t * 2));
            // 좌우 리본 루프 + 중앙 매듭
            M.ringPts(p, cx - w * 0.52, cy - 14 * sc, w * 0.52, 34 * sc, c1, env, 36, 5, true, 0.9);
            M.ringPts(p, cx + w * 0.52, cy - 14 * sc, w * 0.52, 34 * sc, c1, env, 36, 5, true, 0.9);
            p.disc(cx, cy - 14 * sc, 16 * sc, c2, env, true, 0.95);
            p.starFlare(cx, cy - 14 * sc, 28 * sc, 28 * sc, c1, c4, env, 1.0);
            for (let i = 0; i < 60; i++) {
              const cu = (t * 1.5 + hash1(i * 13.7)) % 1;
              const px = W * (0.04 + hash1(i * 41.3) * 0.92) + Math.sin(cu * 9 + i) * 14 * sc;
              const py = lerp(H * 0.05, H * 0.96, cu);
              const col = i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : c3;
              p.rect(px, py, (3 + hash1(i * 7) * 4) * sc, (3 + hash1(i * 11) * 4) * sc, col, env, true, 0.85);
            }
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.hana = {
      v1: mkVer("v1", "V1 · 6줄기 스포트라이트 & 핑크 하트 폭죽", "v1 스포트 하트", "6줄기 무대조명 · 초대형 하트 폭죽", "무대 상단 6줄기 스포트라이트가 교차 비추며 초대형 핑크 하트 폭죽이 터지는 아이돌 피날레 구도.", "#1E0D1B", P1, makeHanaSkills("스포트라이트 하트", "6 crossing concert spotlights bursting into a giant pink pixel heart firework", "6줄기 스포트라이트와 핑크 하트 폭죽"), makeHanaRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 객석 32응원봉 파도타기 & 에너지 별빛", "v2 응원봉 파도", "32개 응원봉 물결 · 에너지 +30", "객석 32개의 응원봉이 리듬에 맞춰 파도타기하며 아군 전원에게 궁극기 에너지 +30 별빛을 올리는 구도.", "#1A0E22", P2, makeHanaSkills("32응원봉 파도", "32 cheering concert glowsticks doing a wave while cyan energy stars rise", "32개 응원봉 파도타기와 에너지 별빛"), makeHanaRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 16밴드 네온 이퀄라이저 & 음표 쇼크", "v3 이퀄라이저", "16밴드 오디오 바 · 14음표 파동", "16밴드 네온 핑크·골드 오디오 이퀄라이저 막대가 춤추며 14개의 발광 음표 충격파가 퍼지는 구도.", "#1B0D18", P3, makeHanaSkills("네온 이퀄라이저", "16-band neon pink-gold audio equalizer bars pulsing with 14 glowing musical notes", "16밴드 이퀄라이저와 음표 파동"), makeHanaRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 초대형 핑크 리본 & 60콘페티 샤워", "v4 리본 콘페티", "빅리본 매듭 · 60조각 색종이 축포", "무대 전폭을 장식하는 초대형 핑크 리본과 60조각의 골드·민트 콘페티가 쏟아지는 피날레 축포 구도.", "#200F1E", P4, makeHanaSkills("리본 콘페티", "giant glowing pink stage ribbon knot unleashing a 60-piece gold and mint confetti shower", "초대형 핑크 리본과 60콘페티 샤워"), makeHanaRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #14 미유 (miyu) — 여름 해변의 밝은 휴양객 (공명 · 서포터)
  // =========================================================================
  (function buildMiyu() {
    const P1 = [
      { hex: "#0E2B42", name: "여름 심해", role: "파라솔 그림자" },
      { hex: "#FF8C5A", name: "코랄 비치", role: "파라솔 줄무늬" },
      { hex: "#67C7FF", name: "여름 스카이", role: "청량 하늘 줄무늬" },
      { hex: "#FFE47A", name: "한낮 태양", role: "12줄기 햇살" },
      { hex: "#FFFDF2", name: "선샤인 순백", role: "태양 코어" },
    ];
    const P2 = [
      { hex: "#0B2C3D", name: "풀사이드 블루", role: "물방울 배경" },
      { hex: "#FF785A", name: "비치볼 코랄", role: "바운스 비치볼" },
      { hex: "#6AE0FF", name: "비눗방울 시안", role: "36개 보호막 거품" },
      { hex: "#FFF099", name: "무지개 레몬", role: "비눗방울 반사광" },
      { hex: "#FFFFFF", name: "거품 순백", role: "하이라이트" },
    ];
    const P3 = [
      { hex: "#2A1520", name: "야자수 실루엣", role: "좌우 야자수 잎" },
      { hex: "#FF7A45", name: "선셋 오렌지", role: "석양 파도" },
      { hex: "#FFD269", name: "노을 골드", role: "수평선 석양" },
      { hex: "#FF9EC4", name: "트로피컬 핑크", role: "속도 +20 바람" },
      { hex: "#FFF8EB", name: "석양 순백", role: "수면 반짝임" },
    ];
    const P4 = [
      { hex: "#142938", name: "바닷바람 블루", role: "배경" },
      { hex: "#F2D29B", name: "밀짚 베이지", role: "밀짚모자 궤적" },
      { hex: "#69C9FF", name: "하늘 리본", role: "휘날리는 모자 리본" },
      { hex: "#FFFFFF", name: "선크림 순백", role: "정화 밀크 버블" },
      { hex: "#FFF8D6", name: "햇살 아이보리", role: "보호막 광택" },
    ];

    function makeMiyuSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "비치 물보라", "단일 80% + 체력 최저 아군 보호막 공×50%(1행동)", 96, 6, 740,
          `${motKo} 스타일의 상큼한 코랄·하늘 물방울 타격과 최저 체력 아군 50% 보호막을 동시에 겁니다.`,
          ["F1: 해변 물방울 발사", "F2: 단일 적 80% 명중", "F3: 코랄 물보라 산개", "F4: 최저 체력 아군 거품 이동", "F5: 50% 투명 보호막 확정", "F6: 햇살 반짝임"],
          `2D HD pixel art RPG summer beach VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, playful coral-sky water splash strike paired with a glowing bubble shield on an ally, additive pixel bloom`,
          `2D HD 도트 RPG 해변 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 코랄·하늘 물보라 타격과 체력 최저 아군 50% 보호막 거품, 가산 픽셀 블룸`,
          [{ at: 0.34, shake: "sm", hitEnemies: ["ef1"], dmgText: "-960", dmgCls: "atk" }, { at: 0.56, buffAllies: ["ab2"], allyPop: "보호막 50%", shield: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「선크림」", "아군 전체 디버프 1개씩 해제 + 저항 +20%p(2행동)", 128, 8, 960,
          `${motKo} 연출로 아군 전원에게 산뜻한 순백 선크림 보호 버블을 발라 디버프 해제와 저항 +20%p를 부여합니다.`,
          ["F1: 선크림 광택 버블 전개", "F2: 아군 6인 순백 코팅", "F3: 디버프 1개씩 톡 터져 해제", "F4: 저항 +20%p 반짝임", "F5: 햇살 차단 링 확산", "F6: 스카이블루 물방울 상승", "F7: 뽀송한 광택 유지", "F8: 상쾌한 완료"],
          `2D HD pixel art RPG sunscreen cleanse VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, radiant white-sky UV-shield bubbles cleansing debuffs and boosting resistance across all allies, crisp pixel bloom`,
          `2D HD 도트 RPG 선크림 정화 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 아군 전체 디버프 해제와 저항 +20%p 선크림 광택 버블, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "정화 + 저항20%", allyTag: "저항+20%", allyTagCls: "buff" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「파라솔」", "아군 앞줄 받는 피해 -20%(2라운드)", 160, 8, 1000,
          `${motKo} 구도로 아군 앞줄 3명 위에 시원한 해변 파라솔 그늘 방패를 펼쳐 받는 피해를 -20% 줄여줍니다.`,
          ["F1: 해변 파라솔 활짝 개방", "F2: 앞줄 3인 위 고속 회전", "F3: 코랄·하늘 그늘 방패 전개", "F4: 받는 피해 -20% 각인", "F5: 태양광 반사 스파크", "F6: 2라운드 수호 아치", "F7: 바닷바람 리본 펄럭임", "F8: 든든한 그늘 유지"],
          `2D HD pixel art RPG beach parasol shield VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, spinning coral-and-sky striped beach parasol casting a -20% damage reduction shade over front-row allies, additive pixel bloom`,
          `2D HD 도트 RPG 해변 파라솔 방어 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 아군 앞줄 3명 받는 피해 -20% 해변 파라솔 그늘 방패, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["af0", "hero", "af2"], allyPop: "받피감 -20%", shield: true, allyTag: "받피감20% 2R", allyTagCls: "buff" }]),
        ult: mkSkill("ult", "궁극기", "u", `「여름 휴가」 · ${verTag}`, "아군 전체 속도 +20(2라운드) + 보호막 공×100%", 192, 12, 1500,
          `${motKo} 궁극 여름 휴가 구도! 전장을 청량한 한여름 바캉스로 물들이며 아군 전체에 속도 +20과 100% 보호막을 씌웁니다.`,
          ["F1: 한여름 햇살 개방!", "F2: 바캉스 모티브 전개", "F3: 청량한 해풍 가속", "F4: 눈부신 한낮 섬광", "F5: 아군 전원 속도 +20 점화!", "F6: 아군 전체 100% 보호막 돔", "F7: 코랄·하늘 파도 확산", "F8: 비눗방울·햇살 최고조", "F9: 6인 동시 휴가 오라", "F10: 바닷바람 리본 궤적", "F11: 반짝이는 수면 빛", "F12: 기분 좋은 바캉스 여운"],
          `2D HD pixel art RPG ultimate summer vacation buff VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, joyful sunny beach paradise granting +20 speed and 100% bubble shields to the entire party, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 여름 휴가 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 아군 전체 속도 +20과 100% 보호막을 선사하는 청량한 한여름 휴가, 가산 픽셀 블룸`,
          [{ at: 0.46, shake: "sm", buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "속도+20 보호막!", shield: true, allyTag: "속도+20 2R", allyTagCls: "gold" }]),
      };
    }

    function makeMiyuRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.36 : H * 0.28;
          if (t >= 0.25) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.25) / 0.75, scale: 32 * sc, clusters: 8, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 140 + mode });
          if (t >= 0.45) {
            const ax = solo ? W * 0.5 : W * 0.78, ay = solo ? H * 0.72 : H * 0.84;
            const u = (t - 0.45) / 0.55;
            M.ringPts(p, ax, ay, 28 * sc * easeOut(u), 28 * sc * easeOut(u), c2, 1 - u, 28, 2, true, 0.9);
          }
          p.flushBloom(0.76);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ay = solo ? H * 0.54 : H * 0.75;
          const env = Math.sin(clamp01(t) * Math.PI);
          for (let i = 0; i < 24; i++) {
            const bx = W * (0.08 + hash1(i * 23.1) * 0.84);
            const by = ay + 40 * sc - t * 84 * sc - hash1(i * 11.7) * 32 * sc;
            M.ringPts(p, bx, by, (4 + hash1(i * 7) * 6) * sc, (4 + hash1(i * 7) * 6) * sc, i % 2 ? c4 : c2, env, 16, 1.5, true, 0.9);
          }
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yF = solo ? H * 0.52 : H * 0.66;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.parasol(p, W * 0.5, yF - 14 * sc, 72 * sc * easeOut(clamp01(t * 2)), t * 4.5, c1, c2, c4, env);
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.5 : H * 0.72;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 초대형 회전 해변 파라솔 + 12줄기 한낮 태양광선!
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2 + t * 1.4;
              p.line(cx, cy - 12 * sc, cx + Math.cos(a) * 160 * sc, cy - 12 * sc + Math.sin(a) * 160 * sc, i % 2 ? c3 : c2, env * 0.65, 3, true, 0.85);
            }
            M.parasol(p, cx, cy - 12 * sc, 96 * sc * easeOutQuint(clamp01(t * 1.8)), t * 5.2, c1, c2, c4, env);
          } else if (mode === 2) {
            // v2: 바운스 비치볼 + 아군 전역 36개 무지개 비눗방울 보호막!
            const bx = lerp(W * 0.14, W * 0.86, t);
            const by = cy - Math.abs(Math.sin(t * Math.PI * 3)) * 88 * sc;
            p.disc(bx, by, 22 * sc, c1, env, true, 0.85);
            p.disc(bx - 6 * sc, by - 6 * sc, 8 * sc, c4, env, true, 0.95);
            for (let i = 0; i < 36; i++) {
              const bu = (t * 1.2 + hash1(i * 19.3)) % 1;
              const rx = W * (0.06 + hash1(i * 41.7) * 0.88);
              const ry = lerp(H * 0.94, cy - 82 * sc, bu);
              const rad = (5 + hash1(i * 7.3) * 9) * sc;
              M.ringPts(p, rx, ry, rad, rad, i % 3 === 0 ? c3 : i % 2 ? c2 : c1, Math.sin(bu * Math.PI) * env, 18, 2, true, 0.88);
            }
          } else if (mode === 3) {
            // v3: 좌우 야자수 잎 실루엣 + 노을빛 선셋 파도 3겹!
            // 석양 태양 반원
            p.disc(cx, cy - 36 * sc, 54 * sc * env, c2, env * 0.85, true, 0.9);
            // 좌우 야자수 잎 5가닥씩
            for (let k = 0; k < 5; k++) {
              const aL = -0.7 + k * 0.35, aR = Math.PI + 0.7 - k * 0.35;
              p.line(0, cy - 75 * sc, Math.cos(aL) * 78 * sc, cy - 75 * sc + Math.sin(aL) * 52 * sc, c0, env * 0.95, 5, false, 0);
              p.line(W, cy - 75 * sc, W + Math.cos(aR) * 78 * sc, cy - 75 * sc + Math.sin(aR) * 52 * sc, c0, env * 0.95, 5, false, 0);
            }
            for (let row = 0; row < 3; row++) {
              for (let x = 0; x < W; x += Math.max(4, 6 * sc)) {
                const wy = cy + row * 22 * sc + Math.sin(x * 0.05 - t * 14 + row) * 10 * sc;
                p.rect(x, wy, Math.max(3, 5 * sc), 12 * sc, row === 0 ? c1 : row === 1 ? c3 : c2, env * 0.85, true, 0.8);
              }
            }
          } else {
            // v4: 밀짚모자 궤적 & 휘날리는 하늘 리본 2가닥 + 선크림 정화 버블 돔!
            for (let r = 0; r < 2; r++) {
              for (let i = 0; i <= 50; i++) {
                const u = i / 50;
                const x = lerp(W * 0.06, W * 0.94, u);
                const y = cy - 28 * sc + Math.sin(u * Math.PI * 3.5 - t * 12 + r * 2) * 26 * sc;
                p.rect(x - 2, y - 3 * sc, 5 * sc, 6 * sc, r === 0 ? c2 : c1, env * 0.9, true, 0.85);
              }
            }
            M.ringPts(p, cx, cy + 12 * sc, 118 * sc * easeOut(t), 44 * sc * easeOut(t), c3, env, 48, 3, true, 0.92);
            p.stretchedSparks({ cx, cy, progress: t, count: 40, minSpd: 30 * sc, maxSpd: 120 * sc, gravity: -28, colA: c2, colB: c3, colCore: c4, seed: 1404 });
          }
          p.flushBloom(0.82);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.miyu = {
      v1: mkVer("v1", "V1 · 초대형 회전 파라솔 & 12줄기 태양광선", "v1 해변 파라솔", "회전 스트라이프 파라솔 · 12햇살", "화면 중앙에 초대형 코랄·하늘 해변 파라솔이 활짝 회전하며 12줄기 한낮 햇살이 퍼지는 구도.", "#0D1D2E", P1, makeMiyuSkills("해변 파라솔", "giant spinning coral-sky striped beach parasol radiating 12 golden midday sunbeams", "초대형 회전 파라솔과 12줄기 태양광선"), makeMiyuRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 바운스 비치볼 & 36무지개 비눗방울", "v2 비치볼 거품", "통통 비치볼 · 36개 비눗방울 돔", "통통 튀어 오르는 비치볼과 함께 아군 전역에 36개의 무지개 비눗방울 보호막이 떠오르는 구도.", "#0A2233", P2, makeMiyuSkills("비치볼 비눗방울", "bouncing coral beach ball launching 36 iridescent cyan-lemon protective soap bubbles", "바운스 비치볼과 36개 비눗방울 보호막"), makeMiyuRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 야자수 실루엣 & 선셋 트로피컬 파도", "v3 선셋 바캉스", "야자수 실루엣 · 노을 파도 3겹", "좌우 야자수 잎 실루엣 사이로 코랄·골드 노을 파도가 밀려오며 아군 속도를 올리는 구도.", "#241416", P3, makeMiyuSkills("선셋 바캉스", "palm-tree silhouettes framing a glowing golden sunset and 3 rolling coral ocean waves", "야자수 실루엣과 선셋 트로피컬 파도"), makeMiyuRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 밀짚모자 하늘 리본 & 선크림 버블 돔", "v4 모자 리본", "2중 해풍 리본 · 순백 UV 버블", "바닷바람에 길게 휘날리는 2줄기 하늘색 리본과 순백 선크림 정화 버블 돔이 아군을 감싸는 구도.", "#0F212B", P4, makeMiyuSkills("밀짚모자 리본", "twin sky-blue straw-hat ribbons streaming in ocean wind over a pure white UV-shield dome", "밀짚모자 하늘 리본과 선크림 버블 돔"), makeMiyuRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #15 마리 (mari) — 깊은 바다의 인어 공주 (몽환 · 소환사)
  // =========================================================================
  (function buildMari() {
    const P1 = [
      { hex: "#0C2147", name: "심해 코발트", role: "깊은 바다 배경" },
      { hex: "#1A9CB7", name: "인어 터콰이즈", role: "쌍둥이 돌고래" },
      { hex: "#D5C3F7", name: "진주 라벤더", role: "물기둥 광휘" },
      { hex: "#F4B8D8", name: "산호 핑크", role: "진주 거품" },
      { hex: "#F5FFFF", name: "진주 순백", role: "도약 코어" },
    ];
    const P2 = [
      { hex: "#0A1B3D", name: "해구 심청", role: "소용돌이 외곽" },
      { hex: "#28C2D6", name: "삼지창 시안", role: "3갈래 해류 광선" },
      { hex: "#F7A8D4", name: "산호 로즈", role: "산호 삼지창 몸체" },
      { hex: "#C8B8FF", name: "심해 라벤더", role: "해류 소용돌이" },
      { hex: "#FFFFFF", name: "진주 코어", role: "삼지창 끝 섬광" },
    ];
    const P3 = [
      { hex: "#15143B", name: "몽환 심해", role: "세이렌 악보 배경" },
      { hex: "#C8A8FF", name: "세이렌 라벤더", role: "5선지 악보·음표" },
      { hex: "#52D8E8", name: "수면 아쿠아", role: "수면 2행동 거품" },
      { hex: "#FFA8DC", name: "자장가 핑크", role: "음표 하이라이트" },
      { hex: "#FFF8FF", name: "성가 순백", role: "음표 코어" },
    ];
    const P4 = [
      { hex: "#0B1936", name: "왕국 심해", role: "산호 궁전 기둥" },
      { hex: "#22B8CF", name: "왕국 터콰이즈", role: "궁전 아치" },
      { hex: "#F5C2E2", name: "진주조개 핑크", role: "거대 조개껍질" },
      { hex: "#FFE8A8", name: "심해 진주골드", role: "개방되는 대진주" },
      { hex: "#FFFFFF", name: "왕국 순백", role: "진주 광파 코어" },
    ];

    function makeMariSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "진주 물살 협공", "단일 90% + 소환물 있으면 소환물 1마리 추가 공격", 96, 6, 780,
          `${motKo} 스타일의 삼지창 물살 타격 직후, 소환된 돌고래 1마리가 연이어 도약 협공합니다.`,
          ["F1: 진주 물살 발사", "F2: 단일 90% 명중", "F3: 돌고래 협공 출현!", "F4: 돌고래 2타 도약 강타", "F5: 진주 거품 확산", "F6: 터콰이즈 잔광"],
          `2D HD pixel art RPG mermaid summoner VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, turquoise pearl trident splash followed immediately by a glowing dolphin summon assist strike, additive pixel bloom`,
          `2D HD 도트 RPG 인어 소환사 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 진주 물살 타격 후 돌고래 1마리 추가 협공, 가산 픽셀 블룸`,
          [{ at: 0.34, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,080", dmgCls: "atk" }, { at: 0.62, shake: "sm", hitEnemies: ["ef1"], dmgText: "돌고래 -760!", dmgCls: "gold" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「바다 친구들」", "돌고래 1마리 소환", 128, 8, 960,
          `${motKo} 연출로 반짝이는 심해 거품 속에서 청량한 발광 돌고래 1마리를 아군 전장에 소환합니다.`,
          ["F1: 심해 물결 원반 생성", "F2: 진주 거품 솟구침", "F3: 돌고래 1마리 도약 소환!", "F4: 터콰이즈·라벤더 물보라", "F5: 소환 완료 별빛 링", "F6: 돌고래 착수 대기", "F7: 진주 광채 확산", "F8: 소환 유지"],
          `2D HD pixel art RPG dolphin summon VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, luminous turquoise-lavender dolphin leaping out of a swirling pearl water ring onto the field, crisp pixel bloom`,
          `2D HD 도트 RPG 돌고래 소환 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 진주 물결 링에서 도약해 나타나는 발광 돌고래 1마리 소환, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["hero"], allyPop: "돌고래 소환!", allyTag: "돌고래×1", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「세이렌의 노래」", "랜덤 2명 120% + 수면 2행동(40%, 속도 감소 대상 +25%p)", 160, 8, 1060,
          `${motKo} 구도로 매혹적인 라벤더 음표 파동이 랜덤 적 2명을 감싸 120% 피해와 2행동 수면에 빠뜨립니다.`,
          ["F1: 세이렌 첫 음정 울림", "F2: 라벤더 음표 파동 전개", "F3: 랜덤 2인 음파 포위", "F4: 120% 음파 진동 타격", "F5: 영롱한 수면 거품 봉인", "F6: 수면 2행동 각인", "F7: 자장가 별빛 부유", "F8: 고요한 잠듦"],
          `2D HD pixel art RPG siren lullaby VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, enchanting lavender musical notes and dreamy aqua sleep bubbles wrapping two random enemies, additive pixel bloom`,
          `2D HD 도트 RPG 세이렌의 노래 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 랜덤 2명 120% 음표 파동과 2행동 수면 거품, 가산 픽셀 블룸`,
          [{ at: 0.46, shake: "sm", hitEnemies: ["ef0", "eb2"], dmgText: "-1,620", dmgCls: "atk", enemyTag: "수면2T", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「심해의 왕국」 · ${verTag}`, "돌고래 2마리 즉시 채움 + 적 전체 170% + 소환물 공격 +30%(3행동)", 192, 12, 1540,
          `${motKo} 궁극 심해 왕국 구도! 돌고래 2마리를 즉시 소환·강화(+30%)하고 심해의 해류로 적 전체에 170% 피해를 퍼붓습니다.`,
          ["F1: 심해 왕국 개문", "F2: 돌고래 2마리 동시 소환!", "F3: 소환물 공격 +30% 진주 광휘", "F4: 고대비 임팩트 프레임!", "F5: 적 전체 170% 심해 격류!", "F6: 쌍둥이 돌고래/궁전 최고조", "F7: 진주·산호 거품 대폭발", "F8: 터콰이즈·라벤더 해류", "F9: 6인 적 동시 수압 타격", "F10: 반짝이는 진주알 확산", "F11: 심해 음표 잔광", "F12: 신비로운 왕국 폐문"],
          `2D HD pixel art RPG ultimate abyssal mermaid kingdom VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, summoning 2 glowing dolphins while unleashing a 170% turquoise-lavender deep-sea kingdom surge across all enemies, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 심해의 왕국 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 돌고래 2마리 즉시 소환·강화와 적 전체 170% 심해 왕국 격류, 임팩트 프레임, 가산 픽셀 블룸`,
          [
            { at: 0.28, buffAllies: ["hero"], allyPop: "돌고래×2 공+30%", allyTag: "소환강화3T", allyTagCls: "gold" },
            { at: 0.48, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "-2,980!", dmgCls: "crit" },
          ]),
      };
    }

    function makeMariRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.44 : H * 0.28;
          if (t < 0.55) {
            const u = t / 0.55;
            p.line(W * 0.5, solo ? H * 0.85 : H * 0.66, ex, lerp(solo ? H * 0.85 : H * 0.66, ey, easeOutQuint(u)), c1, 1 - u * 0.5, 5 * sc, true, 0.85);
          }
          if (t >= 0.42) {
            const du = (t - 0.42) / 0.58;
            const dx = lerp(ex - 58 * sc, ex + 58 * sc, du);
            const dy = ey + 20 * sc - Math.sin(du * Math.PI) * 52 * sc;
            M.dolphin(p, dx, dy, 1.15 * sc, Math.atan2(-Math.cos(du * Math.PI) * 1.1, 1), c1, c2, c4, Math.sin(du * Math.PI));
          }
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.54 : H * 0.66;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.ringPts(p, cx, cy + 16 * sc, 52 * sc * easeOut(t), 20 * sc * easeOut(t), c1, env, 36, 3, true, 0.85);
          const dx = lerp(cx - 42 * sc, cx + 42 * sc, t);
          const dy = cy + 14 * sc - Math.sin(t * Math.PI) * 68 * sc;
          M.dolphin(p, dx, dy, 1.35 * sc, Math.atan2(-Math.cos(t * Math.PI) * 1.4, 1), c1, c2, c4, env);
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const pts = solo ? [[0.32, 0.44], [0.68, 0.54]] : [[0.22, 0.28], [0.78, 0.18]];
          const env = Math.sin(clamp01(t) * Math.PI);
          pts.forEach(([fx, fy], idx) => {
            const tx = W * fx, ty = H * fy;
            M.ringPts(p, tx, ty, 32 * sc * easeOut(t), 32 * sc * easeOut(t), c2, env, 28, 2, true, 0.85);
            for (let k = 0; k < 4; k++) {
              const a = t * 5 + k * 1.57 + idx;
              M.musicNote(p, tx + Math.cos(a) * 26 * sc, ty + Math.sin(a) * 22 * sc, sc * 0.9, k % 2 ? c2 : c3, c4, env);
            }
          });
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.48 : H * 0.24;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 쌍둥이 발광 돌고래 2연속 아치 도약 + 3줄기 진주 물기둥!
            if (t >= 0.44 && t < 0.50) p.impactFrame(ex, ey, t < 0.47 ? 0 : 1, c1, c4, 0.92);
            for (let d = 0; d < 2; d++) {
              const du = clamp01((t - d * 0.14) / 0.78);
              if (du <= 0) continue;
              const dir = d === 0 ? 1 : -1;
              const dx = lerp(dir > 0 ? -15 * sc : W + 15 * sc, dir > 0 ? W + 15 * sc : -15 * sc, du);
              const dy = ey + 52 * sc - Math.sin(du * Math.PI) * 110 * sc;
              M.dolphin(p, dx, dy, 1.75 * sc, Math.atan2(-Math.cos(du * Math.PI) * 1.3, dir), c1, c2, c4, Math.sin(du * Math.PI));
            }
            if (t >= 0.42) {
              const pu = (t - 0.42) / 0.58;
              [0.24, 0.5, 0.76].forEach((fx) => {
                const pw = 24 * sc * Math.sin(pu * Math.PI);
                p.rect(W * fx - pw * 0.5, ey - 85 * sc, pw, 155 * sc, c1, 0.65, true, 0.85);
                p.rect(W * fx - pw * 0.2, ey - 85 * sc, pw * 0.4, 155 * sc, c4, 0.9, true, 1.0);
              });
            }
          } else if (mode === 2) {
            // v2: 산호 삼지창 3갈래 해류 광선 동시 발사 + 해류 소용돌이!
            if (t >= 0.44 && t < 0.50) p.impactFrame(ex, ey, t < 0.47 ? 0 : 1, c1, c4, 0.92);
            const baseY = solo ? H * 0.86 : H * 0.72;
            [-75, 0, 75].forEach((ox, idx) => {
              const tx = ex + ox * sc;
              const k = easeOutQuint(clamp01(t / 0.5));
              const tipY = lerp(baseY, ey - 45 * sc, k);
              p.line(ex + ox * 0.35 * sc, baseY, tx, tipY, idx === 1 ? c1 : c2, env * 0.9, Math.max(5, 11 * sc), true, 0.9);
              p.line(ex + ox * 0.35 * sc, baseY, tx, tipY, c4, env, Math.max(2, 3 * sc), true, 1.0);
              p.starFlare(tx, tipY, 22 * sc * env, 22 * sc * env, c3, c4, env, 0.95);
            });
            p.stretchedSparks({ cx: ex, cy: ey, progress: clamp01((t - 0.35) / 0.65), count: 44, minSpd: 35 * sc, maxSpd: 140 * sc, colA: c1, colB: c3, colCore: c4, seed: 1502 });
          } else if (mode === 3) {
            // v3: 화면을 가로지르는 5선지 세이렌 악보 + 18발광 음표 대합창!
            for (let ln = -2; ln <= 2; ln++) {
              for (let x = 0; x < W; x += Math.max(4, 6 * sc)) {
                const y = ey + ln * 12 * sc + Math.sin(x * 0.045 - t * 10) * 14 * sc;
                p.rect(x, y, Math.max(3, 5 * sc), 1.5, c1, env * 0.8, true, 0.75);
              }
            }
            for (let i = 0; i < 18; i++) {
              const u = (t * 1.15 + i / 18) % 1;
              const nx = lerp(-15 * sc, W + 15 * sc, u);
              const ny = ey + Math.sin(u * Math.PI * 4 + i) * 42 * sc;
              M.musicNote(p, nx, ny, sc * 1.1, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, c4, env);
            }
            if (t >= 0.44 && t < 0.50) p.impactFrame(ex, ey, t < 0.47 ? 0 : 1, c1, c4, 0.9);
          } else {
            // v4: 심해 산호 궁전 아치 개문 + 초대형 진주 조개 개방 & 황금 진주 광파!
            const open = easeOut(clamp01(t / 0.52));
            // 궁전 아치 반원 + 좌우 산호 기둥
            for (let i = 0; i <= 32; i++) {
              const a = -Math.PI + (i / 32) * Math.PI;
              p.disc(ex + Math.cos(a) * 108 * sc, ey + 20 * sc + Math.sin(a) * 84 * sc, 4 * sc, i % 2 ? c1 : c2, env, true, 0.85);
            }
            p.rect(ex - 110 * sc, ey + 20 * sc, 10 * sc, 85 * sc, c1, env * 0.85, true, 0.75);
            p.rect(ex + 100 * sc, ey + 20 * sc, 10 * sc, 85 * sc, c1, env * 0.85, true, 0.75);
            // 중앙 대진주 개방 + 충격 광파
            p.disc(ex, ey + 14 * sc, (14 + 26 * open) * sc, c3, env, true, 0.95);
            p.disc(ex, ey + 14 * sc, (8 + 14 * open) * sc, c4, env, true, 1.0);
            if (t >= 0.44 && t < 0.50) p.impactFrame(ex, ey, t < 0.47 ? 0 : 1, c3, c4, 0.95);
            if (t >= 0.44) {
              const u = (t - 0.44) / 0.56;
              M.ringPts(p, ex, ey + 14 * sc, 155 * sc * easeOut(u), 92 * sc * easeOut(u), c3, 1 - u, 48, 4, true, 0.95);
              p.stretchedSparks({ cx: ex, cy: ey + 14 * sc, progress: u, count: 48, minSpd: 40 * sc, maxSpd: 155 * sc, colA: c1, colB: c3, colCore: c4, seed: 1504 });
            }
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.mari = {
      v1: mkVer("v1", "V1 · 쌍둥이 발광 돌고래 & 3줄기 진주 물기둥", "v1 쌍돌고래 물기둥", "2마리 아치 도약 · 3연 진주 물기둥", "쌍둥이 발광 돌고래가 아치형으로 2연속 도약하며 3줄기 진주 물기둥이 적 전체를 강타하는 구도.", "#081B2C", P1, makeMariSkills("쌍돌고래 물기둥", "twin glowing dolphins leaping in arcs triggering 3 towering pearl water pillars", "쌍둥이 발광 돌고래와 3줄기 진주 물기둥"), makeMariRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 산호 삼지창 3갈래 해류 광선", "v2 삼지창 해류", "3갈래 동시 발사 · 심해 해류", "진주 산호 삼지창이 3갈래 청록·로즈 심해 해류 광선을 동시에 쏘아 적 전체를 관통하는 구도.", "#091832", P2, makeMariSkills("삼지창 해류광선", "coral trident firing 3 parallel turquoise-rose deep-sea current beams simultaneously", "산호 삼지창 3갈래 해류 광선"), makeMariRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 세이렌 5선지 악보 & 18음표 대합창", "v3 세이렌 악보", "물결 5선지 · 18발광 음표 파도", "화면을 가로지르는 물결 5선지 악보 위를 18개의 라벤더·아쿠아 발광 음표가 흘러넘치는 구도.", "#131433", P3, makeMariSkills("세이렌 5선지", "waving 5-line glowing musical staff carrying 18 luminous lavender siren notes", "세이렌 5선지 악보와 18음표 대합창"), makeMariRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 심해 산호 궁전 아치 & 대진주 개방", "v4 심해 궁전", "산호 아치 개문 · 대진주 광파", "심해 산호 궁전 아치가 열리며 중앙의 초대형 진주에서 눈부신 왕국 광파가 퍼져나가는 구도.", "#0B162C", P4, makeMariSkills("심해 궁전 대진주", "abyssal coral palace archway opening around a giant radiant pearl unleashing a royal shockwave", "심해 산호 궁전과 대진주 개방"), makeMariRenderers(4, P4)),
    };
  })();
})();
