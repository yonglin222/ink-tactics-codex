(function () {
  // =========================================================================
  // ★ PRO v3 OVERHAUL PACK #09~#12: 유나(yuna), 카린(karin), 소라(sora), 이브(eve)
  // - 기존 단타 스킬 전면 개편 (10연 영멸 · 10연 파이널랩 · 빅뱅 10연 · 8연 사건종결!)
  // - 같은 캐릭터 내부에서도 v1~v4 × 4스킬 (16종) 중복 ZERO!
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  const H = window.VFX_HYPER;
  if (!E || !M || !H) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, hash1 } = E;
  window.CHAR_VFX_REGISTRY = window.CHAR_VFX_REGISTRY || {};

  const ALL_E = ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"];
  const BACK_E = ["eb0", "eb1", "eb2"];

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
  // #09 유나 (yuna) — 그림자 속의 쿠노이치 (10연 영멸 개편!)
  // =========================================================================
  (function buildYuna() {
    const P1 = [
      { hex: "#191B40", name: "쿠노이치 남색", role: "그림자 음영" },
      { hex: "#FF5C9E", name: "선명 머플러 핑크", role: "지그재그 머플러" },
      { hex: "#8A3FFC", name: "자수정 보라", role: "인술 오라" },
      { hex: "#DCE2F0", name: "강철 쿠나이", role: "40발 쿠나이 폭우" },
      { hex: "#FFF4FA", name: "섬광 순백", role: "급소 코어" },
    ];
    const P2 = [
      { hex: "#1A0A2B", name: "심야 연막", role: "짙은 자색 연막" },
      { hex: "#A84BFF", name: "맹독 바이올렛", role: "독기 구름" },
      { hex: "#38E88C", name: "독침 에메랄드", role: "12방위 독침 암습" },
      { hex: "#FF75B5", name: "암습 로즈", role: "급소 섬광" },
      { hex: "#F5FFF8", name: "맹독 순백", role: "독침 코어" },
    ];
    const P3 = [
      { hex: "#0B0E24", name: "영멸 심흑", role: "4분신 실루엣" },
      { hex: "#7C3AED", name: "그림자 자색", role: "분신 궤적" },
      { hex: "#FF428E", name: "영멸 마젠타", role: "9연 교차 참수" },
      { hex: "#6CE8FF", name: "추가턴 시안", role: "처치 추가행동 섬광" },
      { hex: "#FFFFFF", name: "처형 순백", role: "중앙 교차 코어" },
    ];
    const P4 = [
      { hex: "#12122E", name: "강철 심청", role: "수리검 틀" },
      { hex: "#EBF0FA", name: "광채 스틸", role: "이중 거대 수리검" },
      { hex: "#FF5FA2", name: "회전 핑크", role: "고속 회전 잔상" },
      { hex: "#A855F7", name: "공간절단 보라", role: "차원 대균열" },
      { hex: "#FFFFFF", name: "백열 칼날", role: "절단 코어" },
    ];

    function makeYunaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "쿠나이 3연투척", "뒷줄 44%×3회 초고속 쿠나이 연사", 96, 6, 740,
          `${motKo} 스타일로 적 뒷줄 급소에 3발의 강철 쿠나이를 연속 꽂아 넣습니다.`,
          ["F1: 그림자 도약", "F2: 1~2발 뒷줄 관통", "F3: 3발 치명 급소 작렬", "F4: 분홍·보라 스파크", "F5: 머플러 잔상", "F6: 그림자 회수"],
          `2D HD pixel art RPG kunoichi 3-hit kunai combo VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 hyper-fast steel kunai strikes with vivid pink scarf trail on backline enemy, additive pixel bloom`,
          `2D HD 도트 RPG 쿠노이치 쿠나이 3연투척 스프라이트 시트, 6프레임 96x96px, ${motKo}, 뒷줄 단일 3연속 쿠나이 급소 관통, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["eb2"], (i, l) => l ? "3연 -860!" : `-550`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「그림자 꿰기·5연 봉인」", "최저 체력 적 56%×5회 그림자 말뚝 관통 + 침묵 2턴", 128, 8, 980,
          `${motKo} 연출로 체력 최저 적의 그림자를 5연속 관통 봉인해 2턴 침묵을 겁니다.`,
          ["F1: 최저 체력 그림자 포착", "F2: 1~2연 말뚝 꿰뚫기", "F3: 3~4연 사방 결박", "F4: 5타 치명 침묵 봉인!", "F5: 자색·분홍 X봉인 각인", "F6: 침묵 2턴 확정", "F7: 잔상 침식", "F8: 어둠 속 소실"],
          `2D HD pixel art RPG 5-hit shadow bind VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid purple-pink shadow stakes pinning lowest-HP enemy with a 2-turn silence seal, additive pixel bloom`,
          `2D HD 도트 RPG 그림자 꿰기 5연 봉인 스프라이트 시트, 8프레임 128x128px, ${motKo}, 체력 최저 적 5연속 관통과 침묵 2턴 봉인, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.64], () => ["eb2"], (i, l) => l ? "봉인 -1,420!" : `-760`, { enemyTag: "침묵2T", enemyTagCls: "cc" })),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「맹독 연막·6연 수리검」", "자신 회피 +30% + 랜덤 적 42%×6회 독 수리검 + 중독 2중첩", 160, 8, 1080,
          `${motKo} 구도로 유나 본체에 회피 연막을 두르고 적 6지점에 맹독 수리검을 난사합니다.`,
          ["F1: 자색 연막탄 전개", "F2: 유나 회피 +30% 은신", "F3: 1~3연 독 수리검 암습", "F4: 4~6연 맹독 연쇄 폭발!", "F5: 중독 2중첩 각인", "F6: 초록·자색 독안개 확산", "F7: 분홍 잔상 교차", "F8: 무음 귀환"],
          `2D HD pixel art RPG 6-hit ninja smoke & toxic shuriken VFX sprite sheet, 8 frames 160x160px, ${motEn}, purple evasion smoke cloud releasing 6 toxic emerald-pink shuriken hits across enemies, additive pixel bloom`,
          `2D HD 도트 RPG 맹독 연막 6연 수리검 스프라이트 시트, 8프레임 160x160px, ${motKo}, 자가 회피 은신과 랜덤 6회 맹독 수리검 암습, 가산 픽셀 블룸`,
          [{ at: 0.16, buffAllies: ["hero"], allyPop: "회피 +30%", allyTag: "회피↑", allyTagCls: "buff" }, ...multiHitEvents([0.22, 0.32, 0.42, 0.52, 0.62, 0.72], (i) => [ALL_E[i % 6]], (i, l) => l ? "맹독 -980!" : `-580`, { enemyTag: "중독×2", enemyTagCls: "cc" })]),
        ult: mkSkill("ult", "궁극기", "u", `「인법·영멸 십연살(十連殺)」 · ${tag}`, "최저 체력 적 42%×9회 초고속 암살 난무 후 최종 260% 영멸 참수 + 처치 시 추가 행동!", 192, 12, 1740,
          `${motKo} 궁극 10연살 쿠노이치 처형! 9연속 초고속 암살 난무와 2프레임 흑백 임팩트 뒤 260% 영멸로 처형하고 즉시 추가 행동 섬광을 발동합니다.`,
          ["F1: 인법 영멸 개방!", "F2: 1~3연살 초고속 돌파", "F3: 4~6연살 사방 포위", "F4: 7~9연살 극한 난무!", "F5: 암살 표적 완전 봉쇄", "F6: 2프레임 흑백 임팩트!", "F7: 최종 10살 260% 영멸 참수!!", "F8: 공간 절단 대폭발", "F9: 대상 처치 · 추가 행동 발동!", "F10: 시안 추가턴 오라 점화", "F11: 머플러·그림자 파편", "F12: 무음 종결"],
          `2D HD pixel art RPG ultimate 10-hit kunoichi assassination VFX sprite sheet, 12 frames 192x192px, ${motEn}, 9 blinding shadow assassin hits climaxing in an impact-frame 260% execution burst and cyan extra-turn aura, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 10연살 영멸 스프라이트 시트, 12프레임 192x192px, ${motKo}, 9연속 초고속 암살 난무와 2프레임 임팩트 후 최종 260% 영멸 및 처치 추가 행동, 가산 픽셀 블룸`,
          [...multiHitEvents([0.10, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.59, 0.66, 0.78], () => ["eb2"], (i, l) => l ? "영멸 -5,480!!" : `${i + 1}살 -640`), { at: 0.86, buffAllies: ["hero"], allyPop: "처치! 추가 행동!", allyTag: "추가턴!", allyTagCls: "gold" }]),
      };
    }

    // V1: 선명 핑크 머플러 지그재그 & 40발 강철 쿠나이 폭우
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.34 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-22, 0, 22].forEach((ox, i) => {
          const u = clamp01((t - i * 0.15) / 0.46);
          if (u <= 0) return;
          const k = easeOutQuint(clamp01(u * 2));
          p.line(ex + ox * sc, ey + 95 * sc, lerp(ex + ox * sc, ex, k), lerp(ey + 95 * sc, ey, k), c1, 1 - u * 0.5, 4 * sc, true, 0.88);
          M.shuriken(p, lerp(ex + ox * sc, ex, k), lerp(ey + 95 * sc, ey, k), 11 * sc, u * 22, c3, c4, 1 - u * 0.6);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.48 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 지그재그 핑크 머플러 5회 휘감기 + 쿠나이 5연 관통
        for (let i = 0; i <= 42; i++) {
          const u = i / 42;
          if (u > clamp01(t * 2)) break;
          const x = ex + Math.sin(u * Math.PI * 5) * 65 * sc;
          const y = lerp(ey + 85 * sc, ey - 28 * sc, u);
          p.rect(x - 5 * sc, y - 3 * sc, 10 * sc, 6 * sc, c1, Math.sin(clamp01(t) * Math.PI), true, 0.9);
        }
        H.pierceCrossFlurry(p, ex, ey, 5, t, sc, 72 * sc, c2, c1, c4, 912);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.barrageRain(p, 24, t, W * 0.08, W * 0.92, o && o.soloSprite ? H * 0.2 : H * 0.10, o && o.soloSprite ? H * 0.8 : H * 0.34, 48, sc,
          (x, y, sx, sy) => { p.line(sx, sy, x, y, c1, 0.85, 2.5, true, 0.88); M.shuriken(p, x, y, 9 * sc, t * 26, c3, c4, 0.95); },
          (tx, ty, u) => p.starFlare(tx, ty, 16 * sc * (1 - u), 16 * sc * (1 - u), c1, c4, 1 - u, 0.95), 913);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.72, ey = o && o.soloSprite ? H * 0.48 : H * 0.20;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 화면 전체 지그재그 핑크 머플러 궤적 + 40발 강철 쿠나이 포위 폭우 + 2프레임 임팩트 후 대폭발!
        for (let i = 0; i <= 64; i++) {
          const u = i / 64;
          if (u > clamp01(t * 1.9)) break;
          const x = W * (0.08 + 0.84 * ((Math.sin(u * Math.PI * 4.5) + 1) * 0.5));
          const y = lerp(H * 0.90, ey - 28 * sc, u);
          const w = (10 + Math.sin(u * Math.PI) * 16) * sc;
          p.rect(x - w * 0.5, y - 4 * sc, w, 8 * sc, c1, env * 0.92, true, 0.9);
          p.rect(x - w * 0.2, y - 1 * sc, w * 0.4, 2 * sc, c4, env, true, 1.0);
        }
        H.barrageRain(p, 40, clamp01(t / 0.80), ex - 85 * sc, ex + 85 * sc, ey - 55 * sc, ey + 55 * sc, -65, sc,
          (x, y, sx, sy) => p.line(sx, sy, x, y, c3, 0.9, 2.5, true, 0.92),
          (tx, ty, u) => p.starFlare(tx, ty, 15 * sc * (1 - u), 15 * sc * (1 - u), c1, c4, 1 - u, 0.95), 915);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.74) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.74) / 0.26, scale: 108 * sc, clusters: 14, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 919 });
        p.flushBloom(0.92);
      },
    };

    // V2: 심야 자색 맹독 연막 & 12방위 독침 연쇄 암습
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.42 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.cascadeDetonations(p, [[ex - 16 * sc, ey], [ex + 16 * sc, ey - 8 * sc], [ex, ey + 10 * sc]], t, 26 * sc, c0, c1, c2, c3, c4, 921);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.48 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const pts = [[ex - 60 * sc, ey - 40 * sc], [ex + 60 * sc, ey - 40 * sc], [ex - 60 * sc, ey + 40 * sc], [ex + 60 * sc, ey + 40 * sc], [ex, ey]];
        H.chainArc(p, pts, t, 3 * sc, c1, c2, c4, 922);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const spots = o && o.soloSprite
          ? [[W * 0.2, H * 0.3], [W * 0.8, H * 0.3], [W * 0.5, H * 0.5], [W * 0.22, H * 0.72], [W * 0.78, H * 0.72], [W * 0.5, H * 0.24]]
          : [[W * 0.2, H * 0.18], [W * 0.5, H * 0.18], [W * 0.8, H * 0.18], [W * 0.2, H * 0.30], [W * 0.5, H * 0.30], [W * 0.8, H * 0.30]];
        H.cascadeDetonations(p, spots, t, 34 * sc, c0, c1, c2, c3, c4, 923);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.72, ey = o && o.soloSprite ? H * 0.48 : H * 0.20;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 16개 자색 맹독 연막 구름 포위 + 12방위 초고속 에메랄드 독침 9연 관통 + 맹독 대폭발!
        for (let i = 0; i < 16; i++) p.disc(ex + Math.cos(i * 1.2) * 86 * sc, ey + Math.sin(i * 1.4) * 60 * sc, (24 + (i % 3) * 12) * sc * env, i % 2 ? c0 : c1, env * 0.65, false, 0.25);
        H.orbitalStrike(p, ex, ey, 12, 118 * sc, 72 * sc, clamp01(t / 0.80), sc, (ox, oy, a, al) => M.arrow(p, ox, oy, lerp(ox, ex, 0.22), lerp(oy, ey, 0.22), c1, c2, c4, sc * 0.9, al), c2, c4, 925);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.74) / 0.26, scale: 112 * sc, clusters: 15, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 929 });
        p.flushBloom(0.92);
      },
    };

    // V3: 4분신 그림자 포위 & 9연 교차 영멸 참수
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.44 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 46 * sc, 34 * sc, c0, c1, c2, c4, 931);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.48 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 5, t, sc, 68 * sc, 48 * sc, c0, c1, c2, c4, 932);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.slashFlurry(p, cx, ey, 6, t, sc, 108 * sc, 54 * sc, c0, c1, c2, c4, 933);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.72, ey = o && o.soloSprite ? H * 0.48 : H * 0.20;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 4분신 그림자 사각 포위 → 9연속 분신 교차 영멸 참수 → 2프레임 임팩트 → 대십자 처형 + 추가턴 시안 광휘!
        H.screenSpeedlines(p, ex, ey, 32, c2, c4, env * 0.7, "radial");
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
          const px = ex + dx * lerp(115, 42, easeOut(clamp01(t * 2))) * sc;
          const py = ey + dy * lerp(115, 42, easeOut(clamp01(t * 2))) * sc;
          p.disc(px, py, 14 * sc, c1, env, true, 0.85);
          p.starFlare(px, py, 20 * sc, 8 * sc, c2, c4, env, 0.95);
        });
        H.pierceCrossFlurry(p, ex, ey, 9, clamp01(t / 0.76), sc, 155 * sc, c1, c2, c4, 935);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          p.starFlare(ex, ey, 140 * sc * (1 - u), 140 * sc * (1 - u), c2, c4, 1 - u, 1.0);
          M.ringPts(p, W * 0.5, o && o.soloSprite ? H * 0.8 : H * 0.66, 62 * sc * easeOut(u), 24 * sc * easeOut(u), c3, 1 - u, 36, 3, true, 0.95);
        }
        p.flushBloom(0.94);
      },
    };

    // V4: 초대형 이중 회전 수리검 & 암흑 공간 대균열
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.44 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        M.shuriken(p, ex, ey, 28 * sc, t * 30, c1, c4, Math.sin(clamp01(t) * Math.PI));
        M.ringPts(p, ex, ey, 34 * sc, 34 * sc, c2, Math.sin(clamp01(t) * Math.PI), 28, 3, true, 0.9);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.78, ey = o && o.soloSprite ? H * 0.48 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 5연속 거대 수리검 왕복 절단 + 공간 균열
        for (let i = 0; i < 5; i++) {
          const u = clamp01((t - i * 0.11) / 0.42);
          if (u <= 0) continue;
          const x = lerp(ex - 95 * sc, ex + 95 * sc, i % 2 === 0 ? u : 1 - u);
          M.shuriken(p, x, ey + (i - 2) * 14 * sc, 24 * sc, u * 26, c1, c4, Math.sin(u * Math.PI));
        }
        if (t > 0.55) H.crackWeb(p, ex, ey, 8, 86 * sc, (t - 0.55) / 0.45, c3, c2, c4, 942, 1 - (t - 0.55) / 0.45);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, cx, ey, 6, 108 * sc, 46 * sc, t, sc, (ox, oy, a, al) => M.shuriken(p, ox, oy, 16 * sc, t * 26 + a, c1, c4, al), c2, c4, 943);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.72, ey = o && o.soloSprite ? H * 0.48 : H * 0.20;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 초대형 강철·보라 이중 회전 수리검 팽창 절단 + 2프레임 임팩트 후 암흑 공간 대균열 + 64강철 파편 폭발!
        const r = (22 + 96 * easeOutQuint(clamp01(t / 0.65))) * sc;
        const fa = 1 - Math.max(0, t - 0.76) * 5;
        M.ringPts(p, ex, ey, r * 1.1, r * 1.1, c2, fa * 0.9, 48, 5, true, 0.92);
        M.shuriken(p, ex, ey, r, t * 34, c1, c4, fa);
        M.shuriken(p, ex, ey, r * 0.74, -t * 28 + 0.78, c3, c4, fa * 0.9);
        if (t >= 0.73 && t < 0.79) p.impactFrame(ex, ey, t < 0.76 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          H.crackWeb(p, ex, ey, 14, 170 * sc, u, c3, c2, c4, 948, 1 - u);
          H.prismShatter(p, ex, ey, 64, u, 165 * sc, sc, c1, c2, c4, 949);
        }
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.yuna = {
      v1: mkVer("v1", "V1 · 핑크 머플러 지그재그 & 40쿠나이 폭우", "v1 머플러 40쿠나이", "지그재그 머플러 · 40쿠나이 폭격", "화면을 지그재그로 가르는 선명 핑크 머플러 궤적과 40발 강철 쿠나이 포위 폭우 구도.", "#140F2A", P1, makeYunaSkills("머플러 40쿠나이", "zigzag vivid pink kunoichi scarf trail unleashing 40 converging steel kunai", "핑크 머플러 지그재그와 40쿠나이 폭우"), R1),
      v2: mkVer("v2", "V2 · 심야 맹독 연막 & 12방위 독침 연쇄 암습", "v2 12방위 독침", "16자색 연막 · 12방위 독침 포위", "16겹 자색 연막 구름 속에서 12방위 에메랄드 맹독 독침이 표적을 연쇄 암습하는 구도.", "#180B24", P2, makeYunaSkills("12방위 맹독침", "16 violet ninja smoke clouds firing 12-direction toxic emerald needles into a venom blast", "자색 연막과 12방위 맹독 독침"), R2),
      v3: mkVer("v3", "V3 · 4분신 그림자 포위 & 9연 교차 영멸 참수", "v3 4분신 10연살", "4분신 포위 · 9연 초고속 교차참", "4명의 그림자 분신이 사방에서 표적을 포위한 뒤 9연속 초고속 교차 참수로 처형하는 구도.", "#0B0E24", P3, makeYunaSkills("4분신 10연살", "4 shadow clones executing 9 hyper-fast crossing crimson-violet assassination cuts and extra-turn flash", "4분신 포위와 9연 교차 영멸"), R3),
      v4: mkVer("v4", "V4 · 초대형 이중 회전 수리검 & 암흑 공간 균열", "v4 거대 수리검", "이중 초고속 수리검 · 64강철파쇄", "초대형 강철·자색 이중 회전 수리검이 대상을 갈라내며 14갈래 공간 대균열을 일으키는 구도.", "#111128", P4, makeYunaSkills("거대 수리검 균열", "colossal dual counter-spinning razor shurikens tearing 14 spatial cracks and 64 steel shards", "초대형 이중 수리검과 공간 대균열"), R4),
    };
  })();

  // =========================================================================
  // #10 카린 (karin) — 서킷의 레이서 (10연 마하 오버드라이브 개편!)
  // =========================================================================
  (function buildKarin() {
    const P1 = [
      { hex: "#1B1B22", name: "아스팔트 블랙", role: "체커기 음영" },
      { hex: "#FF7A1A", name: "니트로 오렌지", role: "스피드 터널" },
      { hex: "#FFC845", name: "서킷 골드", role: "배기 불꽃" },
      { hex: "#4AE8FF", name: "터보 시안", role: "니트로 링" },
      { hex: "#FFFFFF", name: "체커 순백", role: "결승선 코어" },
    ];
    const P2 = [
      { hex: "#1F1216", name: "카본 다크", role: "타코미터 배경" },
      { hex: "#FF3B30", name: "레드존 크림슨", role: "RPM 레드존" },
      { hex: "#FF8C1A", name: "드리프트 오렌지", role: "9연 화염 드리프트" },
      { hex: "#FFD95E", name: "스파크 옐로", role: "노면 마찰 불꽃" },
      { hex: "#FFFFFF", name: "계기판 순백", role: "바늘 코어" },
    ];
    const P3 = [
      { hex: "#141226", name: "나이트 서킷", role: "야간 서킷" },
      { hex: "#FF821F", name: "랩 오렌지", role: "9랩 순간이동 궤적" },
      { hex: "#52EAFF", name: "잔상 시안", role: "번개 잔상 체인" },
      { hex: "#FFE066", name: "부스트 옐로", role: "코너링 섬광" },
      { hex: "#FFFFFF", name: "피니시 순백", role: "연타 코어" },
    ];
    const P4 = [
      { hex: "#071B2C", name: "마하 딥블루", role: "충격파 배경" },
      { hex: "#2EE8FF", name: "플라즈마 시안", role: "6단 마하 콘" },
      { hex: "#FF7B1C", name: "애프터버너 오렌지", role: "추진 불꽃" },
      { hex: "#A6FFFF", name: "소닉붐 아쿠아", role: "음속 유리 파쇄" },
      { hex: "#FFFFFF", name: "초음속 순백", role: "마하 코어" },
    ];

    function makeKarinSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "드리프트 3연타", "속도 최저 적 44%×3회 초고속 추월 연타", 96, 6, 720,
          `${motKo} 스타일로 속도 최저 적을 3연속 오렌지 드리프트로 들이받습니다.`,
          ["F1: 스타트 부스트", "F2: 1~2타 고속 추월", "F3: 3타 드리프트 작렬", "F4: 노면 불꽃 스파크", "F5: 시안 배기 잔상", "F6: 코너 탈출"],
          `2D HD pixel art RPG street racer 3-hit drift VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid nitro-orange drift impacts hitting slowest enemy with cyan exhaust sparks, additive pixel bloom`,
          `2D HD 도트 RPG 레이서 드리프트 3연타 스프라이트 시트, 6프레임 96x96px, ${motKo}, 속도 최저 적 3연속 초고속 드리프트 추월 타격, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef0"], (i, l) => l ? "3타 -840!" : `-540`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「슬립스트림 5연 돌파」", "적 뒷줄 45%×5회 기류 횡단 연타", 128, 8, 980,
          `${motKo} 연출로 적 뒷줄 3인을 5번 왕복 횡단하며 고속 기류 충격을 쏟아붓습니다.`,
          ["F1: 기류 띠 전개", "F2: 1~2회 뒷줄 횡단", "F3: 3~4회 역방향 돌파", "F4: 5회 초음속 관통!", "F5: 와류 충격파 폭발", "F6: 오렌지·시안 풍동 궤적", "F7: 불꽃 비산", "F8: 고속 이탈"],
          `2D HD pixel art RPG 5-pass slipstream VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid back-and-forth orange-cyan aerodynamic wind-tunnel sweeps across enemy back row, additive pixel bloom`,
          `2D HD 도트 RPG 슬립스트림 5연 돌파 스프라이트 시트, 8프레임 128x128px, ${motKo}, 적 뒷줄 5회 왕복 초고속 기류 돌파, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.64], () => BACK_E, (i, l) => l ? "5돌파 -1,140!" : `-620`)),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「니트로 오버드라이브·4연 로켓」", "자신 속도 +45 + 단일 62%×4회 니트로 연쇄 돌격", 160, 8, 1060,
          `${motKo} 구도로 카린에게 속도 +45 니트로를 점화한 직후 4연속 로켓 돌격을 꽂아 넣습니다.`,
          ["F1: 니트로 밸브 개방", "F2: 카린 속도 +45 시안 점화", "F3: 1~2타 로켓 연쇄 돌진", "F4: 3타 화염 가속", "F5: 4타 200%급 대충돌!", "F6: 소닉 링 확산", "F7: 잔상 불꽃", "F8: 부스트 유지"],
          `2D HD pixel art RPG 4-hit nitro rocket rush VFX sprite sheet, 8 frames 160x160px, ${motEn}, cyan afterburner speed buff launching into 4 consecutive fiery rocket collisions on one target, additive pixel bloom`,
          `2D HD 도트 RPG 니트로 4연 로켓 돌격 스프라이트 시트, 8프레임 160x160px, ${motKo}, 속도 +45 점화 후 4연속 니트로 로켓 연쇄 돌격, 가산 픽셀 블룸`,
          [{ at: 0.14, buffAllies: ["hero"], allyPop: "속도 +45!", allyTag: "니트로+45", allyTagCls: "gold" }, ...multiHitEvents([0.24, 0.38, 0.52, 0.68], () => ["ef1"], (i, l) => l ? "로켓 -1,520!" : `-820`)]),
        ult: mkSkill("ult", "궁극기", "u", `「파이널 랩·10연 마하 오버드라이브」 · ${tag}`, "단일 대상 46%×9회 초음속 서킷 연타 후 최종 240% 소닉붐 피니시!", 192, 12, 1740,
          `${motKo} 궁극 10연타 파이널 랩! 9연속 초음속 랩 돌파로 콤보를 폭주시키고 2프레임 임팩트 후 240% 소닉붐 결승선을 뚫어버립니다.`,
          ["F1: 파이널 랩 스타트!", "F2: LAP 1~3 초고속 돌파", "F3: LAP 4~6 레드존 폭주", "F4: LAP 7~9 초음속 연타!", "F5: 니트로 임계점 돌파", "F6: 2프레임 흑백 임팩트!", "F7: FINAL LAP 240% 대충돌!!", "F8: 체커기·소닉붐 대폭발", "F9: 음속 충격파 확산", "F10: 노면 불꽃 산개", "F11: 배기 잔광", "F12: 결승선 1위 통과"],
          `2D HD pixel art RPG ultimate 10-hit hyper-speed racing finisher VFX sprite sheet, 12 frames 192x192px, ${motEn}, 9 consecutive Mach-speed nitro laps climaxing in an impact-frame 240% sonic boom detonation, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 10연타 파이널 랩 스프라이트 시트, 12프레임 192x192px, ${motKo}, 9연속 초음속 랩 돌파와 2프레임 임팩트 후 최종 240% 소닉붐 피니시, 가산 픽셀 블룸`,
          multiHitEvents([0.10, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.59, 0.66, 0.79], () => ["ef1"], (i, l) => l ? "FINAL -4,680!!" : `LAP${i + 1} -660`)),
      };
    }

    // V1: 체커기 결승선 & 원근 니트로 스피드 터널
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.24, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: i * 0.16, dur: 0.32, x0: 0, y0: ey + (i - 1) * 20 * sc, x1a: ex + 50 * sc, y1a: ey - (i - 1) * 16 * sc, w: 12 })), t, sc, c1, c3, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const beams = [0, 1, 2, 3, 4].map((i) => ({ t0: 0.08 + i * 0.11, dur: 0.28, x0: i % 2 === 0 ? 0 : W, y0: yB + (i - 2) * 8 * sc, x1a: i % 2 === 0 ? W : 0, y1a: yB + (i - 2) * 8 * sc, w: 14 }));
        H.beamBarrage(p, beams, t, sc, c1, c3, c4);
        M.checkerBand(p, 0, yB - 28 * sc, W, 12 * sc, Math.max(4, Math.floor(7 * sc)), c4, c0, Math.sin(clamp01(t) * Math.PI) * 0.8);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        for (let r = 0; r < 6; r++) {
          const u = (t * 3.5 + r / 6) % 1;
          M.ringPts(p, ex, ey, (14 + u * 110) * sc, (14 + u * 110) * sc, r % 2 ? c1 : c3, 1 - u, 32, 3, true, 0.9);
        }
        H.beamBarrage(p, [0, 1, 2, 3].map((i) => ({ t0: 0.16 + i * 0.14, dur: 0.28, x0: W * 0.5, y0: H * 0.88, x1a: ex, y1a: ey, w: 16 + i * 3 })), t, sc, c1, c3, c4);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 상하 체커기 결승선 + 고속 원근 스피드 터널 8겹 + 9연 돌파선 + 2프레임 임팩트 결승선 대폭파!
        M.checkerBand(p, 0, 0, W, 20 * sc, Math.max(5, Math.floor(10 * sc)), c4, c0, env * 0.92);
        M.checkerBand(p, 0, H - 20 * sc, W, 20 * sc, Math.max(5, Math.floor(10 * sc)), c4, c0, env * 0.92);
        H.screenSpeedlines(p, ex, ey, 34, c1, c4, env * 0.72, "radial");
        for (let r = 0; r < 8; r++) {
          const u = (t * 5.2 + r / 8) % 1;
          M.ringPts(p, ex, ey, (12 + u * 165) * sc, (12 + u * 165) * sc, r % 2 ? c1 : c3, (1 - u) * env, 36, 3.5, true, 0.9);
        }
        H.pierceCrossFlurry(p, ex, ey, 9, clamp01(t / 0.76), sc, 155 * sc, c1, c3, c4, 1015);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.76) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.76) / 0.24, scale: 115 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 1019 });
        p.flushBloom(0.94);
      },
    };

    // V2: 타코미터 레드존 폭주 & 9연 화염 드리프트 아크
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.24, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 48 * sc, 32 * sc, c0, c1, c2, c4, 1021);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, W * 0.5, yB, 5, t, sc, 118 * sc, 42 * sc, c0, c1, c2, c4, 1022);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 4, t, sc, 78 * sc, 54 * sc, c0, c1, c2, c4, 1023);
        p.stretchedSparks({ cx: ex, cy: ey, progress: t, count: 40, minSpd: 40 * sc, maxSpd: 145 * sc, colA: c2, colB: c3, colCore: c4, seed: 1024 });
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 RPM 타코미터 레드존 폭주 + 9연 화염 타이어 드리프트 초승달 아크 + 레드존 대폭발!
        const gR = 96 * sc;
        for (let i = 0; i <= 32; i++) {
          const u = i / 32, a = Math.PI * 0.78 + u * Math.PI * 1.44;
          p.disc(ex + Math.cos(a) * gR, ey + Math.sin(a) * gR, u > 0.7 ? 4.5 * sc : 2.5 * sc, u > 0.7 ? c1 : c2, env * 0.92, true, 0.88);
        }
        const rpmA = lerp(Math.PI * 0.78, Math.PI * 2.22, easeOutQuint(clamp01(t / 0.74))) + Math.sin(t * 70) * 0.06;
        p.line(ex, ey, ex + Math.cos(rpmA) * gR * 0.94, ey + Math.sin(rpmA) * gR * 0.94, c4, env, 3.5, true, 1.0);
        H.slashFlurry(p, ex, ey, 9, clamp01(t / 0.78), sc, 114 * sc, 68 * sc, c0, c1, c2, c4, 1025);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.75) / 0.25, count: 68, minSpd: 60 * sc, maxSpd: 205 * sc, colA: c1, colB: c3, colCore: c4, seed: 1029 });
        p.flushBloom(0.94);
      },
    };

    // V3: 4각 서킷 순간이동 9랩 잔상 체인
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.24, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.chainArc(p, [[W * 0.5, H * 0.7], [ex - 35 * sc, ey + 20 * sc], [ex + 35 * sc, ey - 20 * sc], [ex, ey]], t, 3 * sc, c1, c2, c4, 1031);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const pts = [[W * 0.12, yB], [W * 0.88, yB - 14 * sc], [W * 0.12, yB + 14 * sc], [W * 0.88, yB], [W * 0.5, yB]];
        H.chainArc(p, pts, t, 3.5 * sc, c1, c2, c4, 1032);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const pts = [[ex, H * 0.82], [ex - 85 * sc, ey + 40 * sc], [ex + 85 * sc, ey - 30 * sc], [ex - 65 * sc, ey - 40 * sc], [ex, ey]];
        H.chainArc(p, pts, t, 4 * sc, c2, c1, c4, 1033);
        H.cascadeDetonations(p, pts.slice(1), t, 28 * sc, c0, c1, c2, c3, c4, 1034);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 표적 주위 9연속 순간이동 랩 번개 체인 + 코너 잔상 폭파 + 최종 중앙 대충돌!
        const pts = [];
        for (let i = 0; i <= 9; i++) {
          const a = i * 2.1;
          pts.push([ex + Math.cos(a) * (i === 9 ? 0 : 112 * sc), ey + Math.sin(a) * (i === 9 ? 0 : 66 * sc)]);
        }
        H.chainArc(p, pts, clamp01(t / 0.78), 4 * sc, c1, c2, c4, 1035);
        H.cascadeDetonations(p, pts.slice(0, 8), clamp01(t / 0.82), 26 * sc, c0, c1, c2, c3, c4, 1036);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.75) / 0.25, scale: 112 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 1039 });
        p.flushBloom(0.94);
      },
    };

    // V4: 플라즈마 애프터버너 & 6단 마하 콘 소닉붐
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = o && o.soloSprite ? W * 0.5 : W * 0.24, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u > 0) M.ringPts(p, ex, ey, (18 + 56 * u) * sc, (8 + 22 * u) * sc, i % 2 ? c2 : c1, 1 - u, 32, 3, true, 0.92);
        });
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        [0.14, 0.32, 0.5, 0.68, 0.86].forEach((fx, i) => {
          const u = clamp01((t - i * 0.10) / 0.44);
          if (u > 0) {
            M.ringPts(p, W * fx, yB, 42 * sc * easeOut(u), 16 * sc * easeOut(u), c1, 1 - u, 28, 3, true, 0.9);
            H.prismShatter(p, W * fx, yB, 14, u, 44 * sc, sc, c1, c2, c4, 1041 + i);
          }
        });
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        [0.14, 0.30, 0.46, 0.62].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.36);
          if (u <= 0) return;
          const cr = (24 + 86 * easeOut(u)) * sc;
          M.ringPts(p, ex, ey + (1 - u) * 32 * sc, cr, cr * 0.36, i % 2 ? c2 : c1, 1 - u, 36, 3.5, true, 0.92);
          p.starFlare(ex, ey, 34 * sc * (1 - u), 14 * sc * (1 - u), c1, c4, 1 - u, 0.95);
        });
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 6단 초음속 플라즈마 마하 콘 중첩 폭발 + 애프터버너 광선 + 2프레임 임팩트 후 음속 유리 대파쇄!
        H.screenSpeedlines(p, ex, ey, 36, c1, c4, env * 0.72, "radial");
        [0.08, 0.19, 0.30, 0.41, 0.52, 0.63].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u <= 0) return;
          const cr = (24 + 118 * easeOut(u)) * sc;
          M.ringPts(p, ex, ey + (1 - u) * 44 * sc, cr, cr * 0.35, i % 2 ? c2 : c1, 1 - u, 40, 4, true, 0.95);
          p.line(ex, ey - 38 * sc, ex - cr * 0.85, ey + 64 * sc, c1, (1 - u) * 0.85, 3, true, 0.9);
          p.line(ex, ey - 38 * sc, ex + cr * 0.85, ey + 64 * sc, c1, (1 - u) * 0.85, 3, true, 0.9);
        });
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          H.prismShatter(p, ex, ey, 72, u, 175 * sc, sc, c1, c2, c4, 1049);
          H.crackWeb(p, ex, ey, 12, 165 * sc, u, c1, c3, c4, 1048, 1 - u);
        }
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.karin = {
      v1: mkVer("v1", "V1 · 체커기 결승선 & 8겹 니트로 스피드 터널", "v1 스피드 터널", "체커기 · 8겹 원근 터널 9연타", "상하 체커기 결승선 사이로 8겹 니트로 원근 터널과 9연 고속 돌파가 작렬하는 구도.", "#1B0E07", P1, makeKarinSkills("스피드 터널", "top-bottom checkered flags with 8 perspective nitro tunnel rings and 9 hyper-speed strikes", "체커기 결승선과 니트로 스피드 터널"), R1),
      v2: mkVer("v2", "V2 · 타코미터 레드존 폭주 & 9연 화염 드리프트", "v2 레드존 9연타", "RPM 레드존 · 9연 화염 드리프트", "초대형 타코미터 바늘이 레드존 끝까지 치솟으며 9연속 화염 타이어 드리프트 아크가 터지는 구도.", "#17090B", P2, makeKarinSkills("레드존 9연 드리프트", "giant redzone tachometer unleashing 9 flaming drift arcs and a massive spark eruption", "타코미터 레드존과 9연 화염 드리프트"), R2),
      v3: mkVer("v3", "V3 · 9랩 순간이동 서킷 잔상 번개 체인", "v3 서킷 9랩 체인", "9코너 순간이동 · 번개 잔상 연폭", "표적 주위를 9연속 순간이동 랩으로 훑으며 번개 잔상 체인과 연쇄 폭파를 꽂는 구도.", "#12101E", P3, makeKarinSkills("서킷 9랩 체인", "9 hyper-speed teleporting circuit corners connected by orange-cyan lightning afterimages and explosions", "9랩 순간이동 서킷 잔상 체인"), R3),
      v4: mkVer("v4", "V4 · 6단 플라즈마 마하 콘 & 음속 유리 대파쇄", "v4 6단 소닉붐", "6단 마하 콘 · 72음속 파편 폭파", "6단 중첩 시안 플라즈마 마하 콘 충격파 뒤 72조각 음속 유리가 산산조각나는 초음속 구도.", "#061724", P4, makeKarinSkills("6단 마하 소닉붐", "6 stacked cyan plasma Mach cones shattering the sound barrier into 72 crystal shards", "6단 마하 콘과 음속 대파쇄"), R4),
    };
  })();

  // =========================================================================
  // #11 소라 (sora) — 별을 읽는 별 마법사 (빅뱅 10연 대폭발 개편!)
  // =========================================================================
  (function buildSora() {
    const P1 = [
      { hex: "#0B1333", name: "심야 성운", role: "우주 음영" },
      { hex: "#2E6AE6", name: "코발트 성광", role: "48유성 외곽" },
      { hex: "#7FD4FF", name: "아이스 스타", role: "유성 꼬리" },
      { hex: "#F7D774", name: "샴페인 골드", role: "화상 별핵" },
      { hex: "#FFFFFF", name: "백열 유성", role: "유성 코어" },
    ];
    const P2 = [
      { hex: "#0F153B", name: "성좌 남색", role: "밤하늘" },
      { hex: "#FFE082", name: "12성좌 골드", role: "성좌 연결망" },
      { hex: "#62C2FF", name: "파쇄 스타블루", role: "70별조각 파쇄" },
      { hex: "#B088FF", name: "방깎 아메시스트", role: "방어력 감소" },
      { hex: "#FFFFFF", name: "성핵 순백", role: "교차 별빛" },
    ];
    const P3 = [
      { hex: "#0A0E2B", name: "특이점 블랙", role: "수축 코어" },
      { hex: "#FFCE5C", name: "천구의 골드", role: "3축 천구의" },
      { hex: "#FF6B3D", name: "초신성 코랄", role: "열폭풍 화상 추뎀" },
      { hex: "#7CE0FF", name: "성간 시안", role: "차원 균열" },
      { hex: "#FFFFFF", name: "백열 빅뱅", role: "초신성 코어" },
    ];
    const P4 = [
      { hex: "#081230", name: "은하 심연", role: "나선 성운" },
      { hex: "#3878FF", name: "나선 코발트", role: "2팔 은하수" },
      { hex: "#8BE4FF", name: "은하수 시안", role: "8연 성광 광선포" },
      { hex: "#FFE38A", name: "은하 금사", role: "별가루 띠" },
      { hex: "#FFFFFF", name: "성광 순백", role: "광선 코어" },
    ];

    function makeSoraSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "사중 쌍성탄", "랜덤 적 38%×4회 별빛 탄막 연사", 96, 6, 780,
          `${motKo} 스타일의 4연발 별빛 탄환이 적 진영 곳곳에 쏟아집니다.`,
          ["F1: 지팡이 별보석 점등", "F2: 1~2탄 발사 명중", "F3: 3~4탄 연쇄 폭발", "F4: 코발트·금빛 성광", "F5: 별가루 산개", "F6: 밤하늘 잔광"],
          `2D HD pixel art RPG star mage 4-hit starlight volley VFX sprite sheet, 6 frames 96x96px, ${motEn}, 4 rapid cobalt-gold star projectiles striking random enemies, additive pixel bloom`,
          `2D HD 도트 RPG 별 마법사 4연 쌍성탄 스프라이트 시트, 6프레임 96x96px, ${motKo}, 랜덤 적 4연발 별빛 탄막, 가산 픽셀 블룸`,
          multiHitEvents([0.16, 0.30, 0.44, 0.60], (i) => [ALL_E[i % 6]], (i, l) => l ? "4성탄 -760!" : `-490`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「유성군·6연 낙하」", "랜덤 적 50%×6회 불타는 유성 폭격 + 화상 2중첩", 128, 8, 1080,
          `${motKo} 연출로 6발의 불타는 별빛 유성이 연달아 추락해 화상 2중첩을 남깁니다.`,
          ["F1: 밤하늘 균열", "F2: 1~2발 유성 낙하", "F3: 3~4발 연쇄 충돌", "F4: 5~6발 대유성 작렬!", "F5: 화상 2중첩 점화", "F6: 꼬리 별가루 확산", "F7: 불씨 상승", "F8: 성운 잔향"],
          `2D HD pixel art RPG 6-meteor shower VFX sprite sheet, 8 frames 128x128px, ${motEn}, 6 blazing gold-cobalt meteors crashing sequentially across enemies leaving double burn embers, additive pixel bloom`,
          `2D HD 도트 RPG 유성군 6연 낙하 스프라이트 시트, 8프레임 128x128px, ${motKo}, 랜덤 적 6연발 유성 폭격과 화상 2중첩, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.24, 0.34, 0.44, 0.54, 0.66], (i) => [ALL_E[i % 6]], (i, l) => l ? "유성 -1,240!" : `-680`, { enemyTag: "화상×2", enemyTagCls: "cc" })),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「12성좌 연쇄 붕괴」", "적 전체 38%×4회 성좌 파쇄 + 방어력 -25%", 160, 8, 1120,
          `${motKo} 구도로 적 진영에 12성좌를 연결한 뒤 4단계 연쇄 붕괴시켜 방어력을 대폭 깎습니다.`,
          ["F1: 12성핵 점등", "F2: 1차 성좌선 과부하", "F3: 2~3차 연쇄 파쇄!", "F4: 4차 전체 붕괴 폭발!", "F5: 방어력 -25% 균열 각인", "F6: 은하수 파편 비산", "F7: 별빛 잔상", "F8: 성운 소멸"],
          `2D HD pixel art RPG 4-wave constellation shatter VFX sprite sheet, 8 frames 160x160px, ${motEn}, golden zodiac web shattering in 4 cascading shockwaves across all enemies with defense-down cracks, additive pixel bloom`,
          `2D HD 도트 RPG 12성좌 4연 붕괴 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 전체 4연쇄 성좌 파쇄와 방어력 -25%, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.34, 0.50, 0.68], () => ALL_E, (i, l) => l ? "붕괴 -1,180!" : `-580`, { enemyTag: "방깎25%", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「초신성·빅뱅 10연 대폭발」 · ${tag}`, "적 전체 35%×9회 우주 천체 연쇄 폭격 후 최종 220% 백열 초신성 (화상 +30%)", 192, 12, 1740,
          `${motKo} 궁극 우주 대재앙! 9연속 우주 천체 폭격과 2프레임 흑백 임팩트 뒤 최종 220% 백열 초신성 빅뱅으로 전장을 초토화합니다.`,
          ["F1: 우주 성좌 정렬!", "F2: 1~3연 우주 폭격 개시", "F3: 4~6연 천체 연쇄 충돌", "F4: 7~9연 임계 폭주!", "F5: 특이점 극한 수축", "F6: 2프레임 흑백 빅뱅 임팩트!", "F7: 최종 10타 220% 초신성 대폭발!!", "F8: 화상 대상 +30% 열폭풍!", "F9: 70별조각·은하 폭풍", "F10: 2차 성운 충격파", "F11: 샴페인골드 잔광", "F12: 고요한 심우주 복귀"],
          `2D HD pixel art RPG ultimate 10-hit cosmic supernova VFX sprite sheet, 12 frames 192x192px, ${motEn}, 9 cosmic waves culminating in an impact-frame 220% blinding supernova big-bang detonation across all enemies, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 10연타 초신성 빅뱅 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 9연속 천체 폭격과 2프레임 임팩트 후 최종 220% 백열 초신성 폭발, 가산 픽셀 블룸`,
          multiHitEvents([0.10, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.59, 0.66, 0.79], () => ALL_E, (i, l) => l ? "초신성 -4,840!!" : `성광 -560`, { enemyTag: "화상+30%", enemyTagCls: "gold" })),
      };
    }

    // V1: 48발 사선 유성우 대융단폭격
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.barrageRain(p, 8, t, W * 0.14, W * 0.86, o && o.soloSprite ? H * 0.24 : H * 0.12, o && o.soloSprite ? H * 0.76 : H * 0.32, 65, sc,
          (x, y, sx, sy) => { p.line(sx, sy, x, y, c1, 0.9, 5 * sc, true, 0.88); p.starFlare(x, y, 10 * sc, 10 * sc, c3, c4, 1, 0.95); },
          (tx, ty, u) => p.starFlare(tx, ty, 20 * sc * (1 - u), 20 * sc * (1 - u), c2, c4, 1 - u, 0.95), 1111);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.barrageRain(p, 16, t, W * 0.1, W * 0.9, o && o.soloSprite ? H * 0.2 : H * 0.10, o && o.soloSprite ? H * 0.78 : H * 0.34, 80, sc,
          (x, y, sx, sy) => { p.line(sx, sy, x, y, c1, 0.9, 7 * sc, true, 0.88); p.disc(x, y, 6 * sc, c3, 1, true, 0.95); },
          (tx, ty, u, i) => p.organicBurst({ cx: tx, cy: ty, progress: u, scale: 28 * sc, clusters: 8, colSmoke: c0, colDark: c1, colMid: c3, colHi: c2, colCore: c4, seed: 1112 + i }), 1112);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const pts = o && o.soloSprite
          ? [[W * 0.2, H * 0.3], [W * 0.8, H * 0.3], [W * 0.2, H * 0.7], [W * 0.8, H * 0.7], [W * 0.5, H * 0.5]]
          : [[W * 0.2, H * 0.18], [W * 0.8, H * 0.18], [W * 0.2, H * 0.30], [W * 0.8, H * 0.30], [W * 0.5, H * 0.24]];
        H.cascadeDetonations(p, pts, t, 40 * sc, c0, c1, c3, c2, c4, 1113);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 48발 사선 유성우 대융단폭격 + 2프레임 임팩트 후 초대형 혜성 직격!
        H.barrageRain(p, 48, clamp01(t / 0.82), W * 0.05, W * 0.95, o && o.soloSprite ? H * 0.16 : H * 0.08, o && o.soloSprite ? H * 0.82 : H * 0.36, 90, sc,
          (x, y, sx, sy, k, i) => {
            p.line(sx, sy, x, y, i % 2 ? c1 : c2, 0.9, 6 * sc, true, 0.9);
            p.starFlare(x, y, 10 * sc, 10 * sc, c3, c4, 1, 0.95);
          },
          (tx, ty, u, i) => p.organicBurst({ cx: tx, cy: ty, progress: u, scale: 26 * sc, clusters: 7, colSmoke: c0, colDark: c1, colMid: c3, colHi: c2, colCore: c4, seed: 1115 + i }), 1115);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c3, c4, 1.0);
        if (t >= 0.74) p.organicBurst({ cx, cy: ey, progress: (t - 0.74) / 0.26, scale: 125 * sc, clusters: 16, colSmoke: c0, colDark: c1, colMid: c3, colHi: c2, colCore: c4, seed: 1119 });
        p.flushBloom(0.94);
      },
    };

    // V2: 12성좌 연결망 과부하 & 70별조각 대파쇄
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const pts = o && o.soloSprite
          ? [[W * 0.22, H * 0.32], [W * 0.78, H * 0.32], [W * 0.5, H * 0.68], [W * 0.22, H * 0.32]]
          : [[W * 0.2, H * 0.18], [W * 0.8, H * 0.18], [W * 0.5, H * 0.30], [W * 0.2, H * 0.18]];
        H.chainArc(p, pts, t, 2.5 * sc, c1, c2, c4, 1121);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.orbitalStrike(p, cx, ey, 6, 108 * sc, 48 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 14 * sc, 14 * sc, c1, c4, al, 0.95), c2, c4, 1122);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.roseWindow(p, cx, ey, 105 * sc * easeOut(t), t * 1.5, c2, c3, c1, c4, Math.sin(clamp01(t) * Math.PI));
        if (t > 0.45) H.prismShatter(p, cx, ey, 42, (t - 0.45) / 0.55, 138 * sc, sc, c1, c2, c4, 1123);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 12성좌 황금 연결망 전개 + 성좌 간 9연쇄 방전 → 2프레임 임팩트 → 72조각 별자리 전면 대파쇄!
        const pts = [];
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + t * 0.6;
          const r = (i % 2 === 0 ? 115 : 68) * sc;
          pts.push([cx + Math.cos(a) * r, ey + Math.sin(a) * r * 0.72]);
        }
        if (t < 0.78) {
          const fa = 1 - Math.max(0, t - 0.68) * 8;
          for (let i = 0; i < 12; i++) {
            p.line(pts[i][0], pts[i][1], pts[(i + 1) % 12][0], pts[(i + 1) % 12][1], c1, fa, 2.5, true, 0.9);
            p.line(pts[i][0], pts[i][1], pts[(i + 5) % 12][0], pts[(i + 5) % 12][1], c2, fa * 0.7, 1.5, true, 0.85);
            p.starFlare(pts[i][0], pts[i][1], 12 * sc, 12 * sc, i % 2 ? c1 : c2, c4, fa, 0.95);
          }
        }
        H.chainArc(p, pts.slice(0, 10), clamp01(t / 0.76), 3.5 * sc, c1, c3, c4, 1125);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) H.prismShatter(p, cx, ey, 72, (t - 0.75) / 0.25, 175 * sc, sc, c1, c2, c4, 1129);
        p.flushBloom(0.94);
      },
    };

    // V3: 3축 황금 천구의 특이점 수축 & 백열 초신성
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        [0.08, 0.28, 0.48, 0.66].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u > 0) M.ringPts(p, cx + (i - 1.5) * 26 * sc, ey, 28 * sc * easeOut(u), 28 * sc * easeOut(u), i % 2 ? c2 : c1, 1 - u, 24, 2.5, true, 0.92);
        });
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 3축 천구의 압축 폭발 3연동
        [0.08, 0.34, 0.60].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u <= 0) return;
          const r = lerp(74, 10, easeIn(clamp01(u * 2))) * sc;
          M.ringPts(p, cx, ey, r, r * 0.4, c1, 1 - u, 32, 3, true, 0.9);
          M.ringPts(p, cx, ey, r * 0.4, r, c3, 1 - u, 32, 3, true, 0.9);
          if (u > 0.45) p.organicBurst({ cx, cy: ey, progress: (u - 0.45) / 0.55, scale: 52 * sc, clusters: 10, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 1131 + i });
        });
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.crackWeb(p, cx, ey, 12, 145 * sc, t, c2, c1, c4, 1133, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 3축 황금 천구의 팽창→극한 특이점 수축 + 9연 중력 펄스 → 2프레임 임팩트 → 빅뱅 초신성 대폭발 + 시공간 대균열!
        if (t < 0.74) {
          const pulse = Math.abs(Math.sin(t * Math.PI * 6));
          const r = lerp(124, 14, easeIn(clamp01(t / 0.72))) * sc + pulse * 10 * sc;
          M.ringPts(p, cx, ey, r, r, c1, 0.95, 48, 3.5, true, 0.92);
          M.ringPts(p, cx, ey, r, r * 0.36, c2, 0.92, 40, 3, true, 0.9);
          M.ringPts(p, cx, ey, r * 0.36, r, c3, 0.92, 40, 3, true, 0.9);
          p.disc(cx, ey, (10 + t * 24) * sc, c4, 1, true, 1.0);
          H.screenSpeedlines(p, cx, ey, 28, c3, c4, 0.6, "radial");
        }
        if (t >= 0.73 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          p.organicBurst({ cx, cy: ey, progress: u, scale: 138 * sc, clusters: 18, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 1138 });
          H.crackWeb(p, cx, ey, 14, 175 * sc, u, c2, c3, c4, 1139, 1 - u);
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 72, minSpd: 65 * sc, maxSpd: 215 * sc, colA: c1, colB: c2, colCore: c4, seed: 1137 });
        }
        p.flushBloom(0.95);
      },
    };

    // V4: 2팔 나선 은하 성운 & 8연 코발트 성광 광선포
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2, 3].map((i) => ({ t0: i * 0.14, dur: 0.30, x0: W * (0.14 + i * 0.24), y0: 0, x1a: W * (0.2 + (i % 3) * 0.3), y1a: ey, w: 10 })), t, sc, c1, c2, c4);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2, 3, 4, 5].map((i) => ({ t0: i * 0.10, dur: 0.28, x0: W * (0.1 + i * 0.16), y0: 0, x1a: W * (0.15 + (i % 4) * 0.23), y1a: ey + (i % 2 ? 16 : -12) * sc, w: 14 })), t, sc, c1, c3, c4);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let arm = 0; arm < 3; arm++) {
          for (let i = 0; i < 36; i++) {
            const u = i / 35, a = arm * 2.09 + u * Math.PI * 3 - t * 8, r = u * 124 * sc;
            p.disc(cx + Math.cos(a) * r, ey + Math.sin(a) * r * 0.56, (5 - u * 3) * sc, i % 2 ? c2 : c1, env * 0.9, true, 0.88);
          }
        }
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 2팔 나선 은하 회전 + 8연속 코발트 성광 광선포 난사 + 2프레임 임팩트 후 전 화면 은하수 오라 빔!
        for (let arm = 0; arm < 2; arm++) {
          for (let i = 0; i < 52; i++) {
            const u = i / 51, a = arm * Math.PI + u * Math.PI * 3.8 - t * 7.5, r = u * 138 * sc;
            p.disc(cx + Math.cos(a) * r, ey + Math.sin(a) * r * 0.62, Math.max(1.5, (6 - u * 3.5) * sc), i % 3 === 0 ? c3 : i % 2 ? c2 : c1, env * 0.92, true, 0.88);
          }
        }
        const beams = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t0: 0.08 + i * 0.08, dur: 0.24, x0: cx + Math.cos(i * 0.8) * 110 * sc, y0: 0, x1a: W * (0.14 + (i % 4) * 0.24), y1a: ey + (i % 2 ? 22 : -12) * sc, w: 14 }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) H.auraPillar(p, cx, H * 0.95, 130 * sc, H * 0.95, t, sc, c1, c2, c4, 1 - (t - 0.75) / 0.25);
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.sora = {
      v1: mkVer("v1", "V1 · 48발 사선 유성우 융단폭격 & 대혜성", "v1 48유성우", "48사선 유성 · 대혜성 직격", "48발의 불타는 코발트·샴페인골드 유성우가 쏟아진 뒤 초대형 혜성이 전장을 직격하는 구도.", "#080F26", P1, makeSoraSkills("48유성우", "48 blazing cobalt-gold diagonal meteors carpeting enemies before a colossal comet impact", "48발 유성우 융단폭격과 대혜성"), R1),
      v2: mkVer("v2", "V2 · 12성좌 연결망 9연 방전 & 72별조각 파쇄", "v2 12성좌 파쇄", "12성좌 방전 · 72별조각 폭발", "하늘에 그려진 12성좌 황금 연결망이 9연쇄 방전 뒤 72개의 별조각으로 전면 파쇄되는 구도.", "#0B1432", P2, makeSoraSkills("12성좌 72파쇄", "12-star golden zodiac web discharging 9 chains before shattering into 72 starlight shards", "12성좌 9연 방전과 72별조각 파쇄"), R2),
      v3: mkVer("v3", "V3 · 3축 황금 천구의 특이점 수축 & 백열 빅뱅", "v3 천구의 빅뱅", "3축 천구의 수축 · 백열 초신성", "3축 황금 천구의가 극한 특이점으로 수축한 뒤 백열 빅뱅 초신성과 시공간 대균열을 터뜨리는 구도.", "#090C24", P3, makeSoraSkills("천구의 빅뱅", "3-axis golden armillary sphere collapsing into a singularity and exploding as a blinding big-bang supernova", "3축 천구의 특이점과 백열 빅뱅"), R3),
      v4: mkVer("v4", "V4 · 2팔 나선 은하 성운 & 8연 성광 광선포", "v4 은하 8광선포", "2팔 회전 은하 · 8연 코발트 광선", "거대한 2팔 나선 은하 성운이 회전하며 8연속 코발트 성광 광선포와 전 화면 은하 기둥을 쏘는 구도.", "#07122D", P4, makeSoraSkills("은하 8연 광선포", "giant 2-arm spiral galaxy firing 8 orbital cobalt starlight cannons into a full-screen beam", "나선 은하 성운과 8연 성광 광선포"), R4),
    };
  })();

  // =========================================================================
  // #12 이브 (eve) — 안개 도시의 탐정 마녀 (8연 사건 종결 개편!)
  // =========================================================================
  (function buildEve() {
    const P1 = [
      { hex: "#20103B", name: "안개 딥바이올렛", role: "코트 음영" },
      { hex: "#C78BFF", name: "탐정 라벤더", role: "마법 렌즈" },
      { hex: "#D8A855", name: "황동 브라스", role: "돋보기 테두리" },
      { hex: "#E02648", name: "봉랍 진홍", role: "사건 종결 스탬프" },
      { hex: "#FFF5FF", name: "진실 순백", role: "초점 코어" },
    ];
    const P2 = [
      { hex: "#160D26", name: "런던 밤안개", role: "안개 배경" },
      { hex: "#E82C4A", name: "수사실 진홍", role: "12가닥 붉은 실" },
      { hex: "#B578FF", name: "마녀 안개", role: "디버프 미스트" },
      { hex: "#F5C86B", name: "가로등 골드", role: "수사 핀 광휘" },
      { hex: "#FFFFFF", name: "결론 순백", role: "교차 코어" },
    ];
    const P3 = [
      { hex: "#240F2E", name: "금서 가죽", role: "고서 표지" },
      { hex: "#9E52FF", name: "저주 퍼플", role: "6중 육각 저주 룬" },
      { hex: "#F0C878", name: "고서 양피지", role: "금서 페이지" },
      { hex: "#E63956", name: "금기 루비", role: "저주 폭파" },
      { hex: "#FFFFFF", name: "룬 순백", role: "룬 코어" },
    ];
    const P4 = [
      { hex: "#180B2E", name: "타로 뒷면", role: "증거 카드" },
      { hex: "#D094FF", name: "진실 바이올렛", role: "7연 관통탄" },
      { hex: "#FFE082", name: "증거 금박", role: "5장 타로 카드" },
      { hex: "#FF4268", name: "범인 지목 루비", role: "최후의 일격" },
      { hex: "#FFFFFF", name: "진실 순백", role: "명중 코어" },
    ];

    function makeEveSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "단서 3연추적", "단일 44%×3회 마법탄 + 표식 2턴", 96, 6, 760,
          `${motKo} 스타일로 대상에게 3연속 단서 마법탄을 쏘아 약점 표식을 각인합니다.`,
          ["F1: 단서 포착", "F2: 1~2탄 추적 명중", "F3: 3탄 표식 각인 폭발", "F4: 황동 초점 링", "F5: 보라 스파크", "F6: 안개 여운"],
          `2D HD pixel art RPG detective witch 3-hit clue bolt VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid violet-brass clue bolts marking a single enemy, additive pixel bloom`,
          `2D HD 도트 RPG 탐정 마녀 3연추적 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 단서 마법탄과 표식 각인, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "표식 -780!" : `-510`, { enemyTag: "표식2T", enemyTagCls: "gold" })),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「연쇄 추리·5연 간파」", "표식 대상 62%×5회 약점 집중 간파", 128, 8, 980,
          `${motKo} 연출로 표식이 새겨진 범인의 약점을 5연속 정밀 간파해 큰 피해를 입힙니다.`,
          ["F1: 표식 줌인 록온", "F2: 1~2차 약점 간파", "F3: 3~4차 증거 직격", "F4: 5차 진실 간파 작렬!", "F5: 진홍·보라 충격파", "F6: 파편 비산", "F7: 마녀 안개 침식", "F8: 추리 완료"],
          `2D HD pixel art RPG 5-hit deduction strike VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid violet-crimson deduction beams pinpointing a marked enemy's weak spot, additive pixel bloom`,
          `2D HD 도트 RPG 연쇄 추리 5연 간파 스프라이트 시트, 8프레임 128x128px, ${motKo}, 표식 대상 5연속 약점 간파 폭발, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.64], () => ["ef1"], (i, l) => l ? "간파 -1,480!" : `-790`)),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「저주받은 증거·4연 안개 폭파」", "적 뒷줄 45%×4회 저주 폭발 + 공깎·저항↓", 160, 8, 1080,
          `${motKo} 구도로 적 뒷줄 3명을 4연속 저주 안개 폭발로 몰아치며 공깎과 저항 감소를 겁니다.`,
          ["F1: 안개 도시 미스트 전개", "F2: 1~2연 저주 증거 폭발", "F3: 3연 보라 화염 작렬", "F4: 4연 최종 저주 폭파!", "F5: 공깎·저항↓ 각인", "F6: 황동·진홍 스파크", "F7: 안개 잔류", "F8: 저주 안착"],
          `2D HD pixel art RPG 4-wave cursed evidence VFX sprite sheet, 8 frames 160x160px, ${motEn}, 4 cascading purple-crimson cursed evidence detonations across enemy back row inflicting debuffs, additive pixel bloom`,
          `2D HD 도트 RPG 저주받은 증거 4연 폭파 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 뒷줄 4연속 저주 폭파와 공깎·저항↓, 가산 픽셀 블룸`,
          multiHitEvents([0.16, 0.32, 0.48, 0.66], () => BACK_E, (i, l) => l ? "저주 -1,140!" : `-620`, { enemyTag: "공깎+저항↓", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「사건 종결·진실의 8연 선고」 · ${tag}`, "디버프 최다 적 52%×7회 증거 연쇄 선고 후 최종 280% 사건 종결 처형 (디버프당 +20%)", 192, 12, 1740,
          `${motKo} 궁극 8연타 사건 종결 처형! 7연속 증거 선고로 범인을 완벽히 압박한 뒤 2프레임 임팩트와 최종 280% 진실의 선고로 사건을 종결합니다.`,
          ["F1: " + `"진실은 언제나 하나!"`, "F2: 1~2차 증거 선고", "F3: 3~5차 약점 연쇄 폭파", "F4: 6~7차 범인 완전 포위", "F5: 최종 판결 집중", "F6: 2프레임 흑백 임팩트!", "F7: 최종 8타 280% 사건 종결!!", "F8: 디버프 중첩 +80% 연쇄 폭파!", "F9: 진홍 봉랍·카드·룬 대폭발", "F10: 황동 성광 충격파", "F11: 안개 걷힘", "F12: CASE CLOSED"],
          `2D HD pixel art RPG ultimate 8-hit detective execution VFX sprite sheet, 12 frames 192x192px, ${motEn}, 7 evidence strikes climaxing in an impact-frame 280% crimson Case Closed execution detonation, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 8연타 사건 종결 스프라이트 시트, 12프레임 192x192px, ${motKo}, 7연속 증거 선고와 2프레임 임팩트 후 최종 280% 사건 종결 처형 폭발, 가산 픽셀 블룸`,
          multiHitEvents([0.12, 0.21, 0.30, 0.39, 0.48, 0.57, 0.66, 0.79], () => ["ef1"], (i, l) => l ? "종결 -5,640!!" : `증거${i + 1} -760`, { enemyTag: "디버프+80%", enemyTagCls: "gold" })),
      };
    }

    // V1: 황동 돋보기 줌인 & 진홍 봉랍 인장 대폭발
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.magnifier(p, ex, ey, lerp(36, 18, easeOut(t)) * sc, c2, c1, c4, env);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: 0.14 + i * 0.16, dur: 0.28, x0: ex + (i - 1) * 55 * sc, y0: ey + 65 * sc, x1a: ex, y1a: ey, w: 8 })), t, sc, c1, c3, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.magnifier(p, ex, ey, 44 * sc, c2, c1, c4, env);
        H.pierceCrossFlurry(p, ex, ey, 5, t, sc, 78 * sc, c1, c3, c4, 1212);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [0.2, 0.5, 0.8].forEach((fx, i) => {
          const u = clamp01((t - i * 0.12) / 0.62);
          if (u <= 0) return;
          p.disc(W * fx, yB, 28 * sc * (1 - u * 0.4), c3, (1 - u) * 0.85, true, 0.9);
          M.ringPts(p, W * fx, yB, 34 * sc * easeOut(u), 34 * sc * easeOut(u), c2, 1 - u, 28, 3, true, 0.9);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 초대형 황동 돋보기 줌인 + 7연속 초점 광선 집중 → 2프레임 임팩트 → 초대형 진홍 봉랍 `사건 종결` 스탬프 + 대균열!
        if (t < 0.76) M.magnifier(p, ex, ey, lerp(104, 48, easeOut(clamp01(t / 0.72))) * sc, c2, c1, c4, 1 - Math.max(0, t - 0.68) * 8);
        const beams = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ t0: 0.08 + i * 0.09, dur: 0.24, x0: ex + Math.cos(i * 0.9) * 124 * sc, y0: ey + Math.sin(i * 0.9) * 95 * sc, x1a: ex, y1a: ey, w: 12 }));
        H.beamBarrage(p, beams, t, sc, c1, c3, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c3, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          const sr = 72 * sc * (1.3 - 0.3 * easeOutQuint(clamp01(u * 2.5)));
          p.disc(ex, ey, sr, c3, 1 - u * 0.65, true, 0.95);
          M.ringPts(p, ex, ey, sr * 0.8, sr * 0.8, c2, 1 - u * 0.6, 40, 4, true, 0.95);
          p.line(ex - sr * 0.55, ey - sr * 0.55, ex + sr * 0.55, ey + sr * 0.55, c4, 1 - u * 0.5, 5, true, 1.0);
          p.line(ex + sr * 0.55, ey - sr * 0.55, ex - sr * 0.55, ey + sr * 0.55, c4, 1 - u * 0.5, 5, true, 1.0);
          H.crackWeb(p, ex, ey, 12, 165 * sc, u, c3, c1, c4, 1219, 1 - u);
        }
        p.flushBloom(0.94);
      },
    };

    // V2: 안개 도시 12핀 붉은 수사 실(Red Yarn) & 연쇄 폭파
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.chainArc(p, [[W * 0.14, ey - 30 * sc], [ex, ey], [W * 0.86, ey + 26 * sc], [ex, ey]], t, 2.5 * sc, c1, c3, c4, 1221);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const pts = [[0.1, 0.14], [0.9, 0.14], [0.1, 0.42], [0.9, 0.42], [0.5, 0.08]].map(([fx, fy]) => [W * fx, o && o.soloSprite ? H * (fy + 0.22) : H * fy]);
        pts.forEach(([px, py], i) => {
          const u = easeOut(clamp01((t - i * 0.08) * 2.2));
          p.line(px, py, lerp(px, ex, u), lerp(py, ey, u), c1, Math.sin(clamp01(t) * Math.PI), 2.5, true, 0.9);
          p.disc(px, py, 5 * sc, c3, Math.sin(clamp01(t) * Math.PI), true, 0.95);
        });
        H.cascadeDetonations(p, [[ex, ey], [ex - 16 * sc, ey + 12 * sc], [ex + 16 * sc, ey - 10 * sc]], t, 30 * sc, c0, c1, c2, c3, c4, 1222);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const pts = [[W * 0.16, yB], [W * 0.5, yB - 14 * sc], [W * 0.84, yB], [W * 0.5, yB + 16 * sc]];
        H.chainArc(p, pts, t, 3 * sc, c1, c2, c4, 1223);
        H.cascadeDetonations(p, pts, t, 34 * sc, c0, c1, c2, c3, c4, 1224);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 12개 수사 핀에서 뻗은 붉은 실 거미줄 결박 + 7연쇄 증거 폭파 → 2프레임 임팩트 → 안개 도시 대폭발!
        const pins = [];
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const px = ex + Math.cos(a) * 135 * sc, py = ey + Math.sin(a) * 105 * sc;
          pins.push([px, py]);
          const u = easeOut(clamp01((t - i * 0.04) * 2.2));
          p.line(px, py, lerp(px, ex, u), lerp(py, ey, u), c1, env, 2.5, true, 0.9);
          p.disc(px, py, 5 * sc, c3, env, true, 0.95);
        }
        H.cascadeDetonations(p, pins.slice(0, 7).map(([px, py]) => [lerp(px, ex, 0.65), lerp(py, ey, 0.65)]), clamp01(t / 0.80), 30 * sc, c0, c1, c2, c3, c4, 1225);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.75) / 0.25, scale: 120 * sc, clusters: 16, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 1229 });
        p.flushBloom(0.94);
      },
    };

    // V3: 금서 페이지 전개 & 6중 육각 저주 룬 폭격
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.38);
          if (u > 0) M.hexOutline(p, ex, ey, (16 + 38 * u) * sc, i % 2 ? c3 : c1, 1 - u, 3);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 5, 82 * sc, 44 * sc, t, sc, (ox, oy, a, al) => M.hexOutline(p, ox, oy, 14 * sc, c1, al, 2.5), c3, c4, 1232);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.swirlStorm(p, W * 0.5, yB, 34, 124 * sc, t, sc, (x, y, a, al, i) => M.flyingPage(p, x, y, a, 11 * sc, i % 2 ? c2 : c1, c3, al), 1233);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 금서 개방 + 7겹 육각 저주 룬 연쇄 폭격 + 44장 저주 페이지 소용돌이 + 2프레임 임팩트!
        M.openBook(p, ex, ey + 48 * sc, 66 * sc * easeOut(clamp01(t * 2)), 48 * sc, c0, c2, c3, env);
        for (let k = 0; k < 7; k++) {
          const ku = clamp01((t - k * 0.09) / 0.44);
          if (ku > 0) M.hexOutline(p, ex, ey - k * 8 * sc, (26 + k * 16) * sc * easeOut(ku), k % 2 ? c3 : c1, Math.sin(ku * Math.PI), 3.5);
        }
        H.swirlStorm(p, ex, ey, 44, 140 * sc, t, sc, (x, y, a, al, i) => M.flyingPage(p, x, y, a, 12 * sc, i % 2 ? c2 : c3, c1, al), 1235);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) H.auraPillar(p, ex, ey + 60 * sc, 118 * sc, 185 * sc, t, sc, c1, c3, c4, 1 - (t - 0.75) / 0.25);
        p.flushBloom(0.94);
      },
    };

    // V4: 5장 황금 증거 타로 정렬 & 진실의 7연 관통포
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u > 0) H.prismShatter(p, ex, ey, 14, u, 48 * sc, sc, i % 2 ? c2 : c1, c3, c4, 1241 + i);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 5; i++) {
          const ang = -1.1 + i * 0.55;
          const cx = ex + Math.sin(ang) * 78 * sc, cy = ey + 52 * sc - Math.cos(ang) * 40 * sc;
          M.flyingPage(p, cx, cy, ang, 16 * sc, c2, c3, env);
        }
        H.beamBarrage(p, [0, 1, 2, 3, 4].map((i) => ({ t0: 0.1 + i * 0.11, dur: 0.26, x0: ex + Math.sin(-1.1 + i * 0.55) * 78 * sc, y0: ey + 52 * sc - Math.cos(-1.1 + i * 0.55) * 40 * sc, x1a: ex, y1a: ey, w: 10 })), t, sc, c1, c3, c4);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yB = o && o.soloSprite ? H * 0.5 : H * 0.18;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.barrageRain(p, 20, t, W * 0.1, W * 0.9, yB - 18 * sc, yB + 18 * sc, 0, sc,
          (x, y) => M.flyingPage(p, x, y, 0.3, 14 * sc, c2, c3, 0.95),
          (tx, ty, u, i) => H.prismShatter(p, tx, ty, 12, u, 36 * sc, sc, c1, c2, c4, 1243 + i), 1243);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 공중 부채꼴 7장 황금 증거 타로 카드 정렬 → 7연속 진실의 관통포 집중 사격 → 2프레임 임팩트 → 타로 카드 대파쇄!
        const cards = [];
        for (let i = 0; i < 7; i++) {
          const ang = -1.35 + i * 0.45;
          const cx = ex + Math.sin(ang) * 105 * sc, cy = ey + 68 * sc - Math.cos(ang) * 56 * sc;
          cards.push([cx, cy]);
          M.flyingPage(p, cx, cy, ang, 20 * sc, i === 3 ? c3 : c2, c1, env);
        }
        H.beamBarrage(p, cards.map(([cx, cy], i) => ({ t0: 0.08 + i * 0.09, dur: 0.24, x0: cx, y0: cy, x1a: ex, y1a: ey, w: 13 })), t, sc, c1, c3, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(ex, ey, t < 0.77 ? 0 : 1, c3, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          H.prismShatter(p, ex, ey, 68, u, 170 * sc, sc, c2, c3, c4, 1249);
          p.starFlare(ex, ey, 145 * sc * (1 - u), 48 * sc * (1 - u), c3, c4, 1 - u, 1.0);
        }
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.eve = {
      v1: mkVer("v1", "V1 · 황동 돋보기 7연 초점 & 진홍 봉랍 종결", "v1 봉랍 스탬프", "돋보기 7연 광선 · 진홍 봉랍", "초대형 황동 돋보기에서 7연속 초점 광선이 범인을 관통한 뒤 진홍 봉랍 `사건 종결`이 쾅 찍히는 구도.", "#160C2A", P1, makeEveSkills("봉랍 종결", "giant brass magnifying glass focusing 7 beams before slamming a crimson Case Closed wax seal", "황동 돋보기 7연 초점과 진홍 봉랍"), R1),
      v2: mkVer("v2", "V2 · 12핀 붉은 수사 실 거미줄 & 연쇄 폭파", "v2 12핀 수사실", "12핀 붉은 실 · 7연쇄 증거폭파", "안개 도시 사방 12개 핀의 붉은 수사 실이 범인을 결박하고 7연쇄 증거 폭파를 일으키는 구도.", "#140D22", P2, makeEveSkills("12핀 붉은 수사실", "12 pinned crimson detective yarn threads tying the culprit into 7 cascading blasts", "12핀 붉은 수사 실과 연쇄 폭파"), R2),
      v3: mkVer("v3", "V3 · 금서 개방 7중 육각 저주 룬 & 44페이지 폭풍", "v3 금서 7중룬", "금서 7중 육각룬 · 44페이지", "초대형 탐정 금서 위로 7겹 육각 저주 룬과 44장 저주 페이지가 휘몰아치며 처형하는 구도.", "#1B0C26", P3, makeEveSkills("금서 7중 저주룬", "giant opened forbidden book stacking 7 violet-crimson hexagonal curse runes amid 44 pages", "금서 7중 육각 룬과 44페이지 폭풍"), R3),
      v4: mkVer("v4", "V4 · 7장 황금 증거 타로 & 진실의 7연 관통포", "v4 타로 7연포", "부채꼴 7타로 · 7연 진실 관통포", "부채꼴로 정렬된 7장의 황금 증거 타로 카드가 7연속 진실의 관통포를 쏘고 산산조각나는 구도.", "#110A28", P4, makeEveSkills("7타로 진실 관통포", "7 fanned golden evidence tarot cards firing 7 converging truth beams then shattering", "7장 증거 타로와 진실의 관통포"), R4),
    };
  })();
})();
