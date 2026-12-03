(function () {
  // =========================================================================
  // ★ PRO v3 OVERHAUL PACK #01~#04: 세라(sera), 로아(roa), 리제(rize), 리아(ria)
  // - 기존 단타 스킬 전면 개편 (3~9연타 다단히트 · 연쇄 파동 · 효과 덕지덕지!)
  // - 같은 캐릭터 내부에서도 v1~v4 전 스킬(basic/s1/s2/ult) 중복 ZERO!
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
      const ev = {
        at,
        shake: isLast ? "lg" : "sm",
        hitEnemies: targetsFn(i),
        dmgText: dmgFn(i, isLast),
        dmgCls: isLast ? "crit" : (i % 2 === 0 ? "atk" : "gold"),
      };
      if (isLast && finalExtra) Object.assign(ev, finalExtra);
      return ev;
    });
  }

  // =========================================================================
  // #01 세라 (sera) — 빛의 성당 성직자 천사 (다단 성광 심판 개편!)
  // =========================================================================
  (function buildSera() {
    const P1 = [
      { hex: "#13224A", name: "성당 스테인드블루", role: "장미창 외곽" },
      { hex: "#3B82F6", name: "성광 코발트", role: "유리창 파편" },
      { hex: "#FFD66B", name: "대성당 골드", role: "장미창 프레임" },
      { hex: "#FF8FC8", name: "로즈 글라스", role: "프리즘 반사광" },
      { hex: "#FFFDF5", name: "천상 순백", role: "심판 코어" },
    ];
    const P2 = [
      { hex: "#12264D", name: "천공 사파이어", role: "날개 그림자" },
      { hex: "#7CE0FF", name: "세라핌 스카이", role: "6날개 광휘" },
      { hex: "#FFE484", name: "헤일로 골드", role: "황금 깃털 폭풍" },
      { hex: "#FFF4CC", name: "성녀 크림", role: "치유 빛줄기" },
      { hex: "#FFFFFF", name: "대천사 순백", role: "성광 코어" },
    ];
    const P3 = [
      { hex: "#0E1C3D", name: "심판 네이비", role: "창 궤적 음영" },
      { hex: "#2A7BFF", name: "성창 아주르", role: "12성창 궤도 포격" },
      { hex: "#FFC94A", name: "심판 금창", role: "관통 창몸" },
      { hex: "#9CE8FF", name: "천벌 시안", role: "지면 균열 광선" },
      { hex: "#FFFFFF", name: "창끝 순백", role: "관통 코어" },
    ];
    const P4 = [
      { hex: "#1B1540", name: "성야 인디고", role: "오라 배경" },
      { hex: "#5C9CFF", name: "보주 코발트", role: "초승달 보주 번개" },
      { hex: "#FFE169", name: "천뢰 골드", role: "6연쇄 성광 번개" },
      { hex: "#D6A8FF", name: "성역 라벤더", role: "오버드라이브 오라" },
      { hex: "#FFFFFF", name: "백열 순백", role: "폭발 코어" },
    ];

    function makeSeraSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "성광 삼연격", "단일 45%×3회 성광 연타 + 자신 보호막 6%", 96, 6, 820,
          `${motKo} 스타일로 단일 적에게 3연속 성광을 꽂아 넣고 세라 본체에 보호막을 두릅니다.`,
          ["F1: 성광 1타 점화", "F2: 1타·2타 연쇄 작렬", "F3: 3타 치명 성광 폭발", "F4: 프리즘·깃털 비산", "F5: 세라 보호막 전개", "F6: 신성 잔광"],
          `2D HD pixel art RPG angel knight 3-hit VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid holy gold-cobalt strikes with self-shield sparkles, heavy additive pixel bloom`,
          `2D HD 도트 RPG 천사 성기사 3연타 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 성광 연타와 자가 보호막 광휘, 가산 픽셀 블룸`,
          [...multiHitEvents([0.22, 0.42, 0.62], () => ["ef1"], (i, l) => l ? "3타 -790!" : `-540`), { at: 0.72, buffAllies: ["hero"], allyPop: "보호막 +6%", shield: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「천사의 사슬 심판」", "적 앞줄 55%×4회 연쇄 성광 + 아군 앞줄 3단 보호막", 128, 8, 1080,
          `${motKo} 연출로 적 앞줄을 4연속 성광으로 타격하고 아군 앞줄 3인에게 두꺼운 3중 보호막을 씌웁니다.`,
          ["F1: 심판 기운 응축", "F2: 앞줄 1타 강타", "F3: 2타 연쇄 관통", "F4: 3타 성광 폭발", "F5: 4타 마무리 섬광", "F6: 아군 앞줄 보호막 1~2겹", "F7: 3겹 성광 방패 완성", "F8: 성역 잔광"],
          `2D HD pixel art RPG 4-hit holy judgment VFX sprite sheet, 8 frames 128x128px, ${motEn}, 4-hit chain holy barrage across enemy front row plus triple-layered golden barrier on allies, additive pixel bloom`,
          `2D HD 도트 RPG 4연쇄 성광 심판 스프라이트 시트, 8프레임 128x128px, ${motKo}, 적 앞줄 4연속 성광과 아군 앞줄 3중 보호막, 가산 픽셀 블룸`,
          [...multiHitEvents([0.18, 0.34, 0.50, 0.66], () => FRONT_E, (i, l) => l ? "4타 -1,120!" : `-740`), { at: 0.74, buffAllies: FRONT_A, allyPop: "3단 보호막!", shield: true, allyTag: "성광방패", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「치유의 종소리」", "아군 전체 3연속 파동 회복(45%×3회) + 적 전체 40%×2회 정화 충격", 160, 8, 1140,
          `${motKo} 구도로 3번 울려 퍼지는 신성한 종소리 파동이 아군 전원을 3단 회복시키고 적 전체를 2회 정화 타격합니다.`,
          ["F1: 첫 번째 종소리 파동", "F2: 아군 1차 회복 + 적 1차 충격", "F3: 두 번째 황금 공명", "F4: 아군 2차 회복", "F5: 세 번째 대종소리 폭발", "F6: 아군 3차 대치유 + 적 2차 정화", "F7: 찬란한 성광 가루 상승", "F8: 평온한 성역"],
          `2D HD pixel art RPG 3-pulse holy sanctuary bell VFX sprite sheet, 8 frames 160x160px, ${motEn}, triple expanding golden-cobalt sanctuary waves healing all allies 3 times and blasting enemies twice, additive pixel bloom`,
          `2D HD 도트 RPG 3연속 성광 파동 회복 스프라이트 시트, 8프레임 160x160px, ${motKo}, 3단 공명 회복 파동과 적 전체 2연 정화 충격, 가산 픽셀 블룸`,
          [
            { at: 0.20, buffAllies: ALL_A, allyPop: "+620", heal: true },
            { at: 0.34, shake: "sm", hitEnemies: ALL_E, dmgText: "-580", dmgCls: "atk" },
            { at: 0.46, buffAllies: ALL_A, allyPop: "+680", heal: true },
            { at: 0.66, shake: "sm", hitEnemies: ALL_E, dmgText: "정화 -820!", dmgCls: "gold" },
            { at: 0.76, buffAllies: ALL_A, allyPop: "+740!", heal: true, allyTag: "3단치유", allyTagCls: "heal" },
          ]),
        ult: mkSkill("ult", "궁극기", "u", `「세라핌 대성당 강림」 · ${tag}`, "적 전체 50%×6회 천벌 난사 후 최종 180% 대성광 폭발 + 아군 전체 무적·보호막", 192, 12, 1700,
          `${motKo} 궁극 대서사 연출! 적 전체에 6연속 천벌을 퍼부은 뒤 2프레임 임팩트와 함께 최종 180% 대폭발을 터뜨리고 아군 전체에 무적 보호막을 세웁니다.`,
          ["F1: 천상 대성당 개문", "F2: 천벌 1~2연격 낙하", "F3: 천벌 3~4연격 폭주", "F4: 천벌 5~6연격 절정", "F5: 전 화면 성광 집속", "F6: 2프레임 흑백 임팩트!", "F7: 최종 180% 대성광 폭발!", "F8: 스테인드/날개/창/번개 최고조", "F9: 아군 전원 무적 보호막 전개", "F10: 황금 깃털·파편 대폭풍", "F11: 찬란한 천공 잔광", "F12: 성녀의 축복 완성"],
          `2D HD pixel art RPG ultimate seraphim 7-hit judgment VFX sprite sheet, 12 frames 192x192px, ${motEn}, 6 consecutive heavenly strikes climaxing in a blinding 180% golden-cobalt cathedral detonation with high-contrast impact frame and full-party invulnerability dome, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 7연타 대천사 심판 스프라이트 시트, 12프레임 192x192px, ${motKo}, 6연속 천벌 난사와 2프레임 임팩트 후 최종 180% 대성광 폭발 및 아군 전체 무적 보호막, 가산 픽셀 블룸`,
          [
            ...multiHitEvents([0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.78], () => ALL_E, (i, l) => l ? "심판 -3,480!!" : `천벌 -720`),
            { at: 0.84, buffAllies: ALL_A, allyPop: "무적 + 보호막!", shield: true, allyTag: "무적 1T", allyTagCls: "gold" },
          ]),
      };
    }

    // V1: 대성당 장미창 & 스테인드글라스 파쇄 (유리·프리즘·건축 계열)
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [0.10, 0.32, 0.54].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.44);
          if (u <= 0) return;
          H.prismShatter(p, ex + (i - 1) * 18 * sc, ey, 14, u, 48 * sc, sc, i % 2 ? c3 : c1, c2, c4, 11 + i);
          M.ringPts(p, ex, ey, 34 * sc * easeOut(u), 34 * sc * easeOut(u), c2, 1 - u, 24, 2, true, 0.9);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.44 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 3개의 스테인드글라스 장미창이 앞줄 위에서 차례로 깨지며 4연쇄 파편 폭격!
        [0.22, 0.5, 0.78].forEach((fx, i) => {
          const u = clamp01((t - i * 0.12) / 0.74);
          if (u <= 0) return;
          if (u < 0.48) H.roseWindow(p, W * fx, yF, 34 * sc * easeOut(u * 2), u * 3, c1, c3, c2, c4, 1);
          else H.prismShatter(p, W * fx, yF, 22, (u - 0.48) / 0.52, 62 * sc, sc, c1, c3, c4, 110 + i);
        });
        H.beamBarrage(p, [{ t0: 0.54, dur: 0.4, x0: 0, y0: yF, x1a: W, y1a: yF, w: 14 }], t, sc, c1, c2, c4);
        M.hexOutline(p, W * 0.5, o && o.soloSprite ? H * 0.76 : H * 0.66, 82 * sc * env, c2, env, 3);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.5 : H * 0.68;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 3중 스테인드글라스 아치 빛기둥이 차례로 내려앉으며 치유+정화
        [0.05, 0.30, 0.55].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.45);
          if (u <= 0) return;
          const a = Math.sin(u * Math.PI);
          H.roseWindow(p, cx, cy, (48 + i * 28) * sc * easeOut(u), -u * 2 + i, c1, c3, c2, c4, a);
          p.rect(cx - (18 + i * 16) * sc, 0, (36 + i * 32) * sc, H, i % 2 ? c3 : c1, a * 0.25, true, 0.8);
        });
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 대성당 장미창 개방 → 6연속 유리 프리즘 빔 → 2프레임 임팩트 → 장미창 전면 대파쇄!
        H.screenSpeedlines(p, cx, ey, 28, c1, c4, env * 0.65, "radial");
        if (t < 0.74) H.roseWindow(p, cx, ey, 118 * sc * easeOut(clamp01(t * 2.2)), t * 1.8, c1, c3, c2, c4, 1 - Math.max(0, t - 0.64) * 8);
        const beams = [0, 1, 2, 3, 4, 5].map((i) => ({
          t0: 0.10 + i * 0.09, dur: 0.24,
          x0: cx + Math.cos(i * 1.05) * 112 * sc, y0: ey + Math.sin(i * 1.05) * 90 * sc,
          x1a: W * (0.16 + (i % 3) * 0.34), y1a: ey + (i < 3 ? -12 : 24) * sc, w: 15,
        }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        if (t >= 0.71 && t < 0.77) p.impactFrame(cx, ey, t < 0.74 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.72) {
          const u = (t - 0.72) / 0.28;
          H.prismShatter(p, cx, ey, 64, u, 165 * sc, sc, c1, c3, c4, 101);
          H.crackWeb(p, cx, ey, 10, 145 * sc, u, c1, c2, c4, 102, 1 - u);
          p.organicBurst({ cx, cy: ey, progress: u, scale: 95 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 103 });
        }
        p.flushBloom(0.9);
      },
    };

    // V2: 6날개 대천사 세라핌 & 성광 깃털 폭풍 (날개·비상·깃털 계열)
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 3발 고속 성광 깃털 탄환 연속 명중
        [-45, 0, 45].forEach((ox, i) => {
          const u = clamp01((t - i * 0.16) / 0.48);
          if (u <= 0) return;
          const sx = ex + ox * sc, sy = ey + 95 * sc;
          const px = lerp(sx, ex, easeOutQuint(clamp01(u * 1.8))), py = lerp(sy, ey, easeOutQuint(clamp01(u * 1.8)));
          p.pixelFeather(px, py, Math.atan2(ey - sy, ex - sx), 20 * sc, c1, c2, c4, 1 - u * 0.7);
          if (u > 0.4) p.starFlare(ex, ey, 22 * sc * (1 - u), 22 * sc * (1 - u), c2, c4, 1 - u, 0.95);
        });
        p.flushBloom(0.84);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        H.seraphWings(p, ex, yF - 10 * sc, 96 * sc, easeOut(clamp01(t * 2)), t, c0, c1, c4, env);
        H.swirlStorm(p, ex, yF, 32, 118 * sc, t, sc, (x, y, a, al) => p.pixelFeather(x, y, a, 12 * sc, c1, c2, c4, al), 121);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 3단 날갯짓 치유 파동 + 48깃털 하늘 승천
        H.seraphWings(p, cx, ay, 115 * sc, Math.sin(clamp01(t) * Math.PI), t * 2, c0, c2, c4, Math.sin(clamp01(t) * Math.PI));
        for (let i = 0; i < 40; i++) {
          const u = (t * 1.4 + hash1(i * 17.3)) % 1;
          const x = W * (0.06 + hash1(i * 41.1) * 0.88) + Math.sin(u * 7 + i) * 14 * sc;
          const y = lerp(H * 0.94, H * 0.08, u);
          p.pixelFeather(x, y, -1.5 + Math.sin(u * 5) * 0.4, 11 * sc, c1, c2, c4, Math.sin(u * Math.PI));
        }
        p.flushBloom(0.86);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 6날개 대천사 날개 전개 + 56발 깃털 검 폭격 + 황금 헤일로 강림!
        H.seraphWings(p, cx, ey - 10 * sc, 148 * sc, easeOutQuint(clamp01(t * 2)), t, c0, c1, c4, env);
        H.barrageRain(p, 48, t, W * 0.06, W * 0.94, o && o.soloSprite ? H * 0.2 : H * 0.10, o && o.soloSprite ? H * 0.8 : H * 0.36, 40, sc,
          (x, y, sx, sy) => {
            p.line(sx, sy, x, y, c1, 0.75, 2, true, 0.8);
            p.pixelFeather(x, y, 2.2, 16 * sc, c1, c2, c4, 0.95);
          },
          (tx, ty, u) => p.starFlare(tx, ty, 20 * sc * (1 - u), 20 * sc * (1 - u), c2, c4, 1 - u, 0.95), 120);
        if (t >= 0.72 && t < 0.78) p.impactFrame(cx, ey, t < 0.75 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          H.auraPillar(p, cx, H * 0.92, 128 * sc, H * 0.88, t, sc, c1, c2, c4, 1 - u);
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 60, minSpd: 50 * sc, maxSpd: 185 * sc, colA: c1, colB: c2, colCore: c4, seed: 129 });
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 천상의 심판 창 12연 궤도 포격 (신성 무기·창병기 계열)
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 72 * sc, c1, c2, c4, 131);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 8자루 성창이 상공에 궤도 포위 후 순차 낙하 관통
        H.orbitalStrike(p, ex, yF, 8, 96 * sc, 36 * sc, t, sc, (ox, oy, a, al) => {
          M.arrow(p, ox, oy - 18 * sc, ox, oy + 6 * sc, c1, c2, c4, sc * 0.9, al);
        }, c2, c4, 132);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.72;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 지면에 꽂히는 6자루 수호 성창 울타리 + 3연속 성광 충격파
        for (let i = 0; i < 6; i++) {
          const x = W * (0.12 + i * 0.152);
          const drop = easeOutQuint(clamp01(t * 2.2 - i * 0.08));
          const topY = lerp(0, ay - 46 * sc, drop);
          p.line(x, topY, x, topY + 64 * sc, c1, env, 5 * sc, true, 0.85);
          p.line(x, topY, x, topY + 64 * sc, c4, env, 2 * sc, true, 1.0);
          p.starFlare(x, topY + 64 * sc, 12 * sc * env, 6 * sc * env, c2, c4, env, 0.95);
        }
        [0.18, 0.46, 0.72].forEach((t0) => {
          const u = clamp01((t - t0) / 0.36);
          if (u > 0) M.ringPts(p, cx, ay, 130 * sc * easeOut(u), 44 * sc * easeOut(u), c3, 1 - u, 44, 3, true, 0.9);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 12자루 궤도 성창 포위 → 6연속 고속 관통 폭격 → 최종 초대형 황금 롱기누스 성창 지면 꽂기 + 대균열!
        H.orbitalStrike(p, cx, ey, 12, 118 * sc, 52 * sc, clamp01(t / 0.75), sc, (ox, oy, a, al) => {
          M.arrow(p, ox + Math.cos(a) * 20 * sc, oy + Math.sin(a) * 20 * sc, ox, oy, c1, c2, c4, sc, al);
        }, c1, c4, 133);
        if (t >= 0.70 && t < 0.76) p.impactFrame(cx, ey, t < 0.73 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.66) {
          const u = (t - 0.66) / 0.34;
          const tipY = lerp(-40 * sc, ey + 28 * sc, easeOutQuint(clamp01(u * 2.4)));
          p.rect(cx - 14 * sc, -20, 28 * sc, tipY + 20, c1, (1 - u * 0.5) * 0.8, true, 0.9);
          p.rect(cx - 6 * sc, -20, 12 * sc, tipY + 20, c4, 1 - u * 0.4, true, 1.0);
          H.crackWeb(p, cx, ey + 22 * sc, 12, 150 * sc, u, c1, c3, c4, 139, 1 - u);
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 초승달 성보주 & 6연쇄 번개 성광 (천뢰·초승달·오버드라이브 계열)
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 46 * sc, 32 * sc, c0, c1, c2, c4, 141);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.46 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 앞줄 적을 지그재그로 4회 튕기는 성광 천뢰 체인!
        const pts = [[W * 0.5, o && o.soloSprite ? H * 0.85 : H * 0.66], [W * 0.20, yF], [W * 0.50, yF - 14 * sc], [W * 0.80, yF], [W * 0.50, yF + 14 * sc]];
        H.chainArc(p, pts, t, 3.5 * sc, c1, c2, c4, 142);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.56 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 아군 전체 천공 오라 기둥 + 상공 초승달 보주 회전
        H.auraPillar(p, cx, ay + 30 * sc, 118 * sc, 140 * sc, t, sc, c1, c3, c4, env);
        p.taperedArcSlash({ cx, cy: ay - 65 * sc, rx: 64 * sc, ry: 64 * sc, a0: -2.2 + t * 4, a1: 0.9 + t * 4, maxThick: 18 * sc, sweep: 1, dissolve: 0.1, colDark: c0, colMid: c1, colHi: c2, colCore: c4, seed: 143 });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 거대 초승달 성보주 2겹 교차 회전 + 적 6인 전원을 잇는 6연쇄 대천뢰 + 오버드라이브 대폭발!
        p.taperedArcSlash({ cx, cy: ey, rx: 108 * sc, ry: 108 * sc, a0: -2.4 + t * 5, a1: 0.8 + t * 5, maxThick: 28 * sc, sweep: 1, dissolve: clamp01((t - 0.75) * 4), colDark: c0, colMid: c1, colHi: c2, colCore: c4, seed: 144 });
        const pts = o && o.soloSprite
          ? [[W * 0.2, H * 0.26], [W * 0.8, H * 0.26], [W * 0.5, H * 0.5], [W * 0.2, H * 0.74], [W * 0.8, H * 0.74], [W * 0.5, H * 0.24]]
          : [[W * 0.2, H * 0.16], [W * 0.8, H * 0.16], [W * 0.2, H * 0.30], [W * 0.8, H * 0.30], [W * 0.5, H * 0.18], [W * 0.5, H * 0.30]];
        H.chainArc(p, pts, clamp01(t / 0.76), 4 * sc, c1, c2, c4, 145);
        if (t >= 0.72 && t < 0.78) p.impactFrame(cx, ey, t < 0.75 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          H.cascadeDetonations(p, pts, u, 42 * sc, c0, c1, c3, c2, c4, 148);
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.sera = {
      v1: mkVer("v1", "V1 · 대성당 장미창 & 스테인드글라스 대파쇄", "v1 장미창 파쇄", "거대 장미창 · 프리즘 유리 폭발", "대성당 장미창에서 6연속 성광 빔이 쏟아진 뒤 장미창이 수십 조각 프리즘으로 산산이 터지는 구도.", "#091024", P1, makeSeraSkills("장미창 파쇄", "cathedral rose stained-glass window firing 6 holy prism beams then shattering into glowing shards", "대성당 장미창과 스테인드글라스 대파쇄"), R1),
      v2: mkVer("v2", "V2 · 6날개 대천사 세라핌 & 48깃털 천벌 폭풍", "v2 6날개 세라핌", "6날개 전개 · 48성광 깃털 폭격", "거대한 6날개 대천사 실루엣이 날갯짓하며 48발의 성광 깃털 검이 쏟아지고 천공 기둥이 솟는 구도.", "#0B152B", P2, makeSeraSkills("6날개 세라핌", "colossal 6-winged seraphim silhouette unleashing 48 diving luminous feathers and a heaven aura pillar", "6날개 대천사 세라핌과 48깃털 폭격"), R2),
      v3: mkVer("v3", "V3 · 천상 성창 12연 궤도 포격 & 롱기누스 강하", "v3 12성창 포격", "12성창 포위 · 초대형 성창 균열", "12자루의 성창이 공중 궤도 포위 후 연쇄 발사되고 최후에 초대형 성창이 지면을 갈라버리는 구도.", "#08142E", P3, makeSeraSkills("12성창 궤도포격", "12 orbiting celestial spears firing sequentially before a colossal golden lance cracks the earth", "12성창 궤도 포격과 초대형 성창 균열"), R3),
      v4: mkVer("v4", "V4 · 초승달 성보주 & 6연쇄 대천뢰 오버드라이브", "v4 초승달 천뢰", "회전 초승달 · 6연쇄 성광 번개", "거대한 초승달 성보주가 회전하며 적 6인 전원을 잇는 6연쇄 성광 천뢰와 연쇄 폭발을 일으키는 구도.", "#0F1028", P4, makeSeraSkills("초승달 대천뢰", "giant spinning crescent moon orb discharging 6-chain golden-cobalt lightning and cascade explosions", "초승달 성보주와 6연쇄 대천뢰"), R4),
    };
  })();

  // =========================================================================
  // #02 로아 (roa) — 바다를 달리는 해적 선장 (다단 포격·갈고리 개편!)
  // =========================================================================
  (function buildRoa() {
    const P1 = [
      { hex: "#210B0C", name: "흑화약 연기", role: "포연 음영" },
      { hex: "#D62839", name: "선장 진홍", role: "화염 포격" },
      { hex: "#FF9F1C", name: "포화 오렌지", role: "연쇄 폭파" },
      { hex: "#FFE066", name: "금화 골드", role: "황금 불꽃" },
      { hex: "#FFFDF2", name: "화약 순백", role: "폭발 코어" },
    ];
    const P2 = [
      { hex: "#071E26", name: "심해 폭풍", role: "해저 음영" },
      { hex: "#16B8A6", name: "청록 해류", role: "폭풍 파도" },
      { hex: "#F5C451", name: "거대 닻 골드", role: "황금 닻 강하" },
      { hex: "#6BF0E0", name: "해수 시안", role: "균열 물기둥" },
      { hex: "#FFFFFF", name: "포말 순백", role: "충돌 코어" },
    ];
    const P3 = [
      { hex: "#1F0912", name: "해적 롱코트", role: "참격 외곽" },
      { hex: "#E63956", name: "진홍 훅", role: "9연 갈고리 난무" },
      { hex: "#5CE1FF", name: "삼각모 청깃털", role: "청백 깃털 회오리" },
      { hex: "#FFD166", name: "금장 갈고리", role: "칼날 하이라이트" },
      { hex: "#FFFFFF", name: "강철 순백", role: "갈고리 끝 코어" },
    ];
    const P4 = [
      { hex: "#0D152B", name: "야간 항로", role: "나침반 배경" },
      { hex: "#FFC94A", name: "항해 나침반 골드", role: "8방위 나침반 포격" },
      { hex: "#2EC4B6", name: "순풍 틸", role: "순풍 광선" },
      { hex: "#FF4D5A", name: "선장 루비", role: "반격 오라" },
      { hex: "#FFFFFF", name: "북극성 순백", role: "나침반 코어" },
    ];

    function makeRoaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "갈고리 3연참", "단일 45%×3회 고속 갈고리 난타 + 반격 태세", 96, 6, 800,
          `${motKo} 스타일로 금장 갈고리를 3연속 휘둘러 적을 찢고 반격 태세에 들어갑니다.`,
          ["F1: 갈고리 1타 올려베기", "F2: 2타 역회전 찢기", "F3: 3타 치명 후려치기", "F4: 황금·진홍 불꽃 산개", "F5: 반격 오라 점등", "F6: 포연 잔상"],
          `2D HD pixel art RPG pirate captain 3-hit hook combo VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid golden-crimson pirate hook slashes with counter-stance sparks, additive pixel bloom`,
          `2D HD 도트 RPG 해적 선장 3연참 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 갈고리 난타와 반격 오라 스파크, 가산 픽셀 블룸`,
          [...multiHitEvents([0.20, 0.40, 0.60], () => ["ef1"], (i, l) => l ? "3타 -840!" : `-560`), { at: 0.70, buffAllies: ["hero"], allyPop: "반격 태세!", allyTag: "반격", allyTagCls: "gold" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「현측 5연 포격」", "랜덤 적 55%×5회 대포 연사 + 아군 도발·방어막", 128, 8, 1080,
          `${motKo} 연출로 적 진영 곳곳에 5발의 폭발 포격을 퍼붓고 로아가 아군을 대신해 도발 보호막을 세웁니다.`,
          ["F1: 1~2포문 발화", "F2: 1~2타 연쇄 착탄", "F3: 3~4포문 연속 발사", "F4: 3~4타 대폭발", "F5: 5타 대형 작렬!", "F6: 로아 도발 오라 점등", "F7: 진홍·황금 보호막 완성", "F8: 화약 연기 소멸"],
          `2D HD pixel art RPG 5-hit pirate broadside VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 staggered fiery cannonball detonations across enemies with captain taunt aura, additive pixel bloom`,
          `2D HD 도트 RPG 해적 5연 포격 스프라이트 시트, 8프레임 128x128px, ${motKo}, 랜덤 적 5연발 폭발 포격과 선장 도발 보호막, 가산 픽셀 블룸`,
          [...multiHitEvents([0.16, 0.28, 0.40, 0.52, 0.66], (i) => [["ef0"], ["eb1"], ["ef2"], ["eb0"], ["ef1"]][i], (i, l) => l ? "5타 -1,180!" : `-760`), { at: 0.74, buffAllies: ["hero"], allyPop: "도발 + 방어막", shield: true, allyTag: "도발2T", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「폭풍 닻 4연쇄」", "적 앞줄 50%×4회 폭풍 파쇄 + 화상·감속", 160, 8, 1100,
          `${motKo} 구도로 적 앞줄 3명을 4연속 폭풍 연타로 짓밟고 화상과 감속을 동시에 부여합니다.`,
          ["F1: 폭풍 기압 급강하", "F2: 앞줄 1타 충돌", "F3: 2타 좌우 교차 강타", "F4: 3타 수압·화염 파쇄", "F5: 4타 최종 대격돌!", "F6: 화상·감속 각인", "F7: 폭풍 파편 비산", "F8: 해풍 여운"],
          `2D HD pixel art RPG 4-hit storm anchor crush VFX sprite sheet, 8 frames 160x160px, ${motEn}, 4-stage front-row pirate storm impacts inflicting burn and slow with heavy sparks, additive pixel bloom`,
          `2D HD 도트 RPG 폭풍 닻 4연쇄 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 앞줄 4연속 폭풍 파쇄와 화상·감속 부여, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.34, 0.50, 0.68], () => FRONT_E, (i, l) => l ? "파쇄 -1,240!" : `-710`, { enemyTag: "화상+감속", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「대함대 일제 사격」 · ${tag}`, "적 전체 40%×8회 일제 포격 후 최종 220% 대격돌 + 아군 전체 반격 오라", 192, 12, 1740,
          `${motKo} 궁극 해적 대함대 연출! 적 전체를 8연속 초고밀도 포격·난무로 초토화한 뒤 2프레임 임팩트와 220% 최종 일격을 꽂습니다.`,
          ["F1: 선장 출항 신호!", "F2: 1~2차 일제 사격", "F3: 3~4차 연쇄 작렬", "F4: 5~6차 전장 화염화", "F5: 7~8차 극한 난사", "F6: 2프레임 흑백 임팩트!", "F7: 최종 220% 대격돌!", "F8: 황금·진홍·청록 대폭발", "F9: 아군 전체 반격·순풍 오라", "F10: 금화·깃털·불꽃 비산", "F11: 웅장한 포연 잔광", "F12: 대양 제패 선언"],
          `2D HD pixel art RPG ultimate 9-hit pirate fleet barrage VFX sprite sheet, 12 frames 192x192px, ${motEn}, 8 rapid consecutive broadside detonations climaxing in a 220% colossal impact frame finisher with flying gold sparks and counter-aura, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 9연타 해적 대함대 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 8연속 초고밀도 사격과 2프레임 임팩트 후 최종 220% 대격돌 및 아군 반격 오라, 가산 픽셀 블룸`,
          [
            ...multiHitEvents([0.12, 0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.68, 0.80], () => ALL_E, (i, l) => l ? "대격돌 -3,920!!" : `포격 -620`),
            { at: 0.86, buffAllies: ALL_A, allyPop: "전원 반격 오라!", allyTag: "반격 2T", allyTagCls: "gold" },
          ]),
      };
    }

    // V1: 흑화약 16문 대포 일제 포격 & 연쇄 화염 폭파
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.cascadeDetonations(p, [[ex - 20 * sc, ey + 8 * sc], [ex + 22 * sc, ey - 8 * sc], [ex, ey]], t, 30 * sc, c0, c1, c2, c3, c4, 211);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const pts = o && o.soloSprite
          ? [[W * 0.24, H * 0.34], [W * 0.76, H * 0.32], [W * 0.32, H * 0.64], [W * 0.72, H * 0.66], [W * 0.5, H * 0.48]]
          : [[W * 0.2, H * 0.28], [W * 0.5, H * 0.16], [W * 0.8, H * 0.28], [W * 0.22, H * 0.18], [W * 0.5, H * 0.28]];
        H.cascadeDetonations(p, pts, t, 36 * sc, c0, c1, c2, c3, c4, 212);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 좌→우 4문 수평 포탄 사격 + 화염 융단
        for (let i = 0; i < 4; i++) {
          const u = clamp01((t - i * 0.14) / 0.50);
          if (u <= 0) continue;
          const x = lerp(W * 0.14, W * 0.86, i / 3);
          p.line(0, yF + 50 * sc, x, yF, c2, 1 - u, 4 * sc, true, 0.85);
          p.organicBurst({ cx: x, cy: yF, progress: u, scale: 38 * sc, clusters: 10, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 213 + i });
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 24발 대포 포탄 사선 폭격 + 연쇄 8지점 폭발 + 2프레임 임팩트 후 초대형 화염 버섯 폭발!
        H.barrageRain(p, 24, clamp01(t / 0.82), W * 0.08, W * 0.92, o && o.soloSprite ? H * 0.18 : H * 0.10, o && o.soloSprite ? H * 0.78 : H * 0.36, -65, sc,
          (x, y, sx, sy) => {
            p.line(sx, sy, x, y, c2, 0.8, 3 * sc, true, 0.8);
            p.disc(x, y, 5 * sc, c0, 0.95, false, 0);
            p.disc(x, y, 3 * sc, c3, 0.95, true, 0.9);
          },
          (tx, ty, u, i) => p.organicBurst({ cx: tx, cy: ty, progress: u, scale: 32 * sc, clusters: 8, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 2100 + i }), 219);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          p.organicBurst({ cx, cy: ey, progress: u, scale: 120 * sc, clusters: 16, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 2199 });
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 60, minSpd: 55 * sc, maxSpd: 195 * sc, colA: c2, colB: c3, colCore: c4, seed: 2198 });
        }
        p.flushBloom(0.92);
      },
    };

    // V2: 초대형 황금 닻 강하 & 심해 균열 파쇄
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.42);
          if (u <= 0) return;
          const oy = lerp(-45 * sc, 0, easeIn(clamp01(u * 2)));
          H.anchorDrop(p, ex + (i - 1) * 16 * sc, ey + oy, 18 * sc, c0, c2, c4, 1 - u);
          if (u > 0.35) M.ringPts(p, ex + (i - 1) * 16 * sc, ey + 10 * sc, 32 * sc * u, 14 * sc * u, c1, 1 - u, 24, 2, true, 0.85);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 5연속 해저 수압 균열이 적 5지점에서 솟구침
        const pts = o && o.soloSprite
          ? [[0.24, 0.36], [0.76, 0.36], [0.5, 0.5], [0.28, 0.66], [0.72, 0.66]]
          : [[0.2, 0.28], [0.5, 0.18], [0.8, 0.28], [0.22, 0.18], [0.5, 0.28]];
        pts.forEach(([fx, fy], i) => {
          const u = clamp01((t - i * 0.12) / 0.50);
          if (u <= 0) return;
          H.crackWeb(p, W * fx, H * fy, 6, 42 * sc, u, c1, c3, c4, 221 + i, 1 - u);
          p.rect(W * fx - 6 * sc * (1 - u), H * fy - 75 * sc * easeOut(u), 12 * sc * (1 - u), 75 * sc * easeOut(u), c1, 1 - u, true, 0.85);
        });
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 거대 황금 닻 3연속 내려찍기 + 청록 해일벽
        [0.22, 0.5, 0.78].forEach((fx, i) => {
          const u = clamp01((t - i * 0.14) / 0.60);
          if (u <= 0) return;
          const y = lerp(yF - 90 * sc, yF, easeIn(clamp01(u * 2.2)));
          H.anchorDrop(p, W * fx, y, 28 * sc, c0, c2, c4, 1 - Math.max(0, u - 0.6) * 2.5);
          if (u > 0.42) H.crackWeb(p, W * fx, yF + 14 * sc, 7, 54 * sc, (u - 0.42) / 0.58, c1, c3, c4, 224 + i, 1 - u);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 8연속 폭풍 물기둥 난사 후 하늘에서 초대형 황금 닻 강하 + 전 화면 심해 대균열!
        for (let i = 0; i < 8; i++) {
          const u = clamp01((t - i * 0.08) / 0.38);
          if (u <= 0 || u >= 1) continue;
          const gx = W * (0.12 + hash1(i * 31.7) * 0.76);
          const gy = (o && o.soloSprite ? H * 0.28 : H * 0.12) + hash1(i * 19.3) * (o && o.soloSprite ? H * 0.48 : H * 0.24);
          const w = 18 * sc * Math.sin(u * Math.PI);
          p.rect(gx - w * 0.5, gy - 95 * sc, w, 105 * sc, c1, 0.75, true, 0.85);
          p.rect(gx - w * 0.2, gy - 95 * sc, w * 0.4, 105 * sc, c4, 0.95, true, 1.0);
        }
        const drop = easeIn(clamp01((t - 0.48) / 0.26));
        if (t >= 0.48) {
          const ay = lerp(-60 * sc, ey + 14 * sc, drop);
          H.anchorDrop(p, cx, ay, 66 * sc, c0, c2, c4, 1 - Math.max(0, t - 0.85) * 6);
        }
        if (t >= 0.73 && t < 0.79) p.impactFrame(cx, ey, t < 0.76 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) {
          const u = (t - 0.75) / 0.25;
          H.crackWeb(p, cx, ey + 20 * sc, 14, 165 * sc, u, c1, c3, c4, 229, 1 - u);
          H.prismShatter(p, cx, ey, 42, u, 140 * sc, sc, c1, c2, c4, 228);
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 진홍 갈고리 9연 난무 & 해적 깃털 회오리
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 48 * sc, 36 * sc, c0, c1, c3, c4, 231);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 5, t, sc, 78 * sc, 46 * sc, c0, c1, c3, c4, 232);
        H.swirlStorm(p, ex, ey, 24, 95 * sc, t, sc, (x, y, a, al) => p.pixelFeather(x, y, a, 12 * sc, c1, c2, c4, al), 233);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.pierceCrossFlurry(p, W * 0.5, yF, 4, t, sc, 128 * sc, c1, c3, c4, 234);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 화면 전체 9연속 진홍 갈고리 초고속 난무 + 청백 삼각모 깃털 회오리 + 최후 대십자 참격!
        H.screenSpeedlines(p, cx, ey, 32, c1, c4, env * 0.72, "radial");
        H.slashFlurry(p, cx, ey, 8, clamp01(t / 0.80), sc, 118 * sc, 64 * sc, c0, c1, c3, c4, 235);
        H.swirlStorm(p, cx, ey, 44, 138 * sc, t, sc, (x, y, a, al, i) => p.pixelFeather(x, y, a, 14 * sc, i % 2 ? c1 : c2, c3, c4, al), 236);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          H.pierceCrossFlurry(p, cx, ey, 2, u, sc, 160 * sc, c1, c3, c4, 239);
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 64, minSpd: 60 * sc, maxSpd: 195 * sc, colA: c1, colB: c2, colCore: c4, seed: 238 });
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 폭풍 항해 나침반 8방위 광선 & 3중 해적 오라
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const beams = [0, 1, 2].map((i) => ({ t0: i * 0.18, dur: 0.36, x0: ex + (i - 1) * 75 * sc, y0: ey + 85 * sc, x1a: ex, y1a: ey, w: 12 }));
        H.beamBarrage(p, beams, t, sc, c2, c1, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 5, 88 * sc, 42 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 12 * sc, 12 * sc, c1, c4, al, 0.95), c2, c4, 242);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 앞줄을 좌→우→좌로 2왕복 훑는 황금·청록 순풍 광선포
        H.beamBarrage(p, [
          { t0: 0.08, dur: 0.42, x0: W * 0.5, y0: H * 0.85, x1a: W * 0.1, y1a: yF, x1b: W * 0.9, y1b: yF, w: 20 },
          { t0: 0.36, dur: 0.46, x0: W * 0.5, y0: H * 0.85, x1a: W * 0.9, y1a: yF, x1b: W * 0.1, y1b: yF, w: 24 },
        ], t, sc, c2, c1, c4);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 8방위 항해 나침반 궤도 포격 + 3중 선장 반격 오라 기둥!
        H.orbitalStrike(p, cx, ey, 8, 118 * sc, 54 * sc, clamp01(t / 0.82), sc, (ox, oy, a, al, i) => {
          p.starFlare(ox, oy, (i % 2 === 0 ? 18 : 11) * sc, (i % 2 === 0 ? 18 : 11) * sc, i % 2 ? c2 : c1, c4, al, 0.95);
        }, c1, c4, 245);
        H.auraPillar(p, cx, H * 0.90, 115 * sc, 155 * sc, t, sc, c3, c1, c4, env * 0.8);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          p.starFlare(cx, ey, 145 * sc * (1 - u), 145 * sc * (1 - u), c1, c4, 1 - u, 1.0);
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 56, minSpd: 50 * sc, maxSpd: 185 * sc, colA: c1, colB: c2, colCore: c4, seed: 249 });
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.roa = {
      v1: mkVer("v1", "V1 · 흑화약 24포문 일제 포격 & 연쇄 폭파", "v1 24문 포격", "24발 포탄 폭격 · 화염 대폭발", "24발의 흑화약 포탄이 적 진영에 빗발치며 8연쇄 화염 폭발 뒤 초대형 버섯 폭발로 마무리하는 구도.", "#1D0B0C", P1, makeRoaSkills("24문 포격", "24 raining black-powder cannonballs triggering 8 cascade fire explosions and a colossal blast", "24포문 일제 포격과 연쇄 화염 폭파"), R1),
      v2: mkVer("v2", "V2 · 초대형 황금 닻 강하 & 심해 대균열", "v2 황금 닻 균열", "8연 물기둥 · 거대 닻 지면파쇄", "8연속 청록 물기둥 포격 후 하늘에서 초대형 황금 닻이 떨어져 전장에 심해 대균열을 내는 구도.", "#081822", P2, makeRoaSkills("황금 닻 균열", "8 emerald water geysers followed by a colossal golden anchor crashing down to crack the battlefield", "초대형 황금 닻 강하와 심해 대균열"), R2),
      v3: mkVer("v3", "V3 · 진홍 갈고리 9연 난무 & 청백 깃털 회오리", "v3 9연 갈고리", "8연 고속 참격 · 44깃털 회오리", "금장 갈고리로 8연속 초고속 난무를 꽂아 넣고 삼각모 청백 깃털 회오리와 대십자 베기로 끝내는 구도.", "#1B0912", P3, makeRoaSkills("9연 갈고리 난무", "8 rapid crimson-gold pirate hook slashes swirling with 44 cyan-white hat plumes and an X-cross finale", "진홍 갈고리 9연 난무와 깃털 회오리"), R3),
      v4: mkVer("v4", "V4 · 8방위 항해 나침반 광선 & 선장 반격 오라", "v4 나침반 포격", "8방위 궤도 광선 · 반격 오라기둥", "초대형 8방위 항해 나침반이 적을 포위해 순풍 광선을 난사하며 아군 진영에 반격 오라 기둥을 세우는 구도.", "#0D1526", P4, makeRoaSkills("8방위 나침반포", "8-point golden nautical compass array firing converging gale beams above a crimson counter aura pillar", "8방위 항해 나침반 광선과 반격 오라"), R4),
    };
  })();

  // =========================================================================
  // #03 리제 (rize) — 밤을 걷는 흡혈귀 귀족 (다단 흡혈 난무 개편!)
  // =========================================================================
  (function buildRize() {
    const P1 = [
      { hex: "#14040A", name: "심야 칠흑", role: "박쥐 날개" },
      { hex: "#B80F2E", name: "진홍 선혈", role: "박쥐 군단·흡혈" },
      { hex: "#FF3B5C", name: "블러드 루비", role: "발광 눈·궤적" },
      { hex: "#D69EFF", name: "야월 라벤더", role: "흡혈 회복 오라" },
      { hex: "#FFF0F4", name: "송곳니 순백", role: "타격 코어" },
    ];
    const P2 = [
      { hex: "#1E0908", name: "고딕 철제", role: "샹들리에 틀" },
      { hex: "#E0263C", name: "촛불 진홍", role: "화염 카펫" },
      { hex: "#FF9233", name: "만찬 불꽃", role: "12촛대 낙화" },
      { hex: "#FFD97D", name: "크리스탈 골드", role: "유리 파편 광택" },
      { hex: "#FFF9EE", name: "백열 불꽃", role: "추락 폭발 코어" },
    ];
    const P3 = [
      { hex: "#13091F", name: "자정 고딕", role: "시계탑 배경" },
      { hex: "#C81D45", name: "혈월 진홍", role: "시계 톱니·균열" },
      { hex: "#E8C068", name: "자정 황동", role: "12시 시침·분침" },
      { hex: "#9E6BFF", name: "시간 침식 보라", role: "차원 파쇄" },
      { hex: "#FFFFFF", name: "자정 순백", role: "12시 교차 코어" },
    ];
    const P4 = [
      { hex: "#1B0712", name: "오페라 벨벳", role: "무대 커튼" },
      { hex: "#D91E48", name: "벨벳 크림슨", role: "24줄 실크 실" },
      { hex: "#FF6B9D", name: "인형사 로즈", role: "단두대 실선" },
      { hex: "#F2D59B", name: "금실 태슬", role: "무대 장식" },
      { hex: "#FFFFFF", name: "절단 순백", role: "교차 절단 코어" },
    ];

    function makeRizeSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "진홍 손톱 3연할퀴기", "단일 48%×3회 흡혈 난타 + 피해량 35% 회복", 96, 6, 800,
          `${motKo} 스타일로 단일 적을 3연속 진홍 발톱으로 할퀴고 핏빛 기운을 흡수해 체력을 회복합니다.`,
          ["F1: 1타 진홍 할퀴기", "F2: 2타 교차 절단", "F3: 3타 치명 흡혈 작렬", "F4: 선혈 기운 역류", "F5: 리제 체력 35% 회복", "F6: 붉은 안개 소멸"],
          `2D HD pixel art RPG vampire noble 3-hit lifesteal VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid crimson claw rips with returning blood-drain healing orbs, heavy additive pixel bloom`,
          `2D HD 도트 RPG 흡혈귀 3연 할퀴기 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 진홍 난타와 흡혈 체력 회복, 가산 픽셀 블룸`,
          [...multiHitEvents([0.20, 0.40, 0.60], () => ["ef1"], (i, l) => l ? "흡혈 -880!" : `-580`), { at: 0.72, buffAllies: ["hero"], allyPop: "+720 흡혈", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「박쥐 군단 5연습격」", "랜덤 적 55%×5회 연쇄 흡혈 + 출혈 2중첩", 128, 8, 1080,
          `${motKo} 연출로 적 진영을 5연속 습격해 출혈 2중첩을 새기고 리제의 체력을 2회 연쇄 회복합니다.`,
          ["F1: 밤의 군단 해방", "F2: 1~2연속 급습", "F3: 3~4연속 교차 타격", "F4: 5타 치명 포식!", "F5: 출혈 2중첩 각인", "F6: 핏빛 기운 리제 귀환", "F7: 2단 흡혈 회복", "F8: 어둠 속 회수"],
          `2D HD pixel art RPG 5-hit vampire swarm VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid gothic crimson ambush strikes inflicting double bleed and draining health back, additive pixel bloom`,
          `2D HD 도트 RPG 흡혈귀 5연 습격 스프라이트 시트, 8프레임 128x128px, ${motKo}, 랜덤 적 5연속 습격·출혈 2중첩 및 흡혈 회복, 가산 픽셀 블룸`,
          [...multiHitEvents([0.16, 0.28, 0.40, 0.52, 0.64], (i) => [["ef0"], ["eb1"], ["ef2"], ["eb2"], ["ef1"]][i], (i, l) => l ? "포식 -1,240!" : `-760`, { enemyTag: "출혈×2", enemyTagCls: "cc" }), { at: 0.74, buffAllies: ["hero"], allyPop: "+1,180 흡혈", heal: true }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「붉은 만찬·4연 가시」", "적 전체 45%×4회 관통 + 4단 흡혈 회복", 160, 8, 1120,
          `${motKo} 구도로 적 전체를 4연속 진홍 관통 연격으로 꿰뚫으며 리제 체력을 크게 회복합니다.`,
          ["F1: 붉은 만찬 개시", "F2: 1타 적 전체 관통", "F3: 2타 교차 폭파", "F4: 3타 선혈 폭주", "F5: 4타 만찬 절정!", "F6: 핏빛 기운 대거 흡수", "F7: 리제 대량 흡혈 회복", "F8: 루비 잔광 소멸"],
          `2D HD pixel art RPG 4-hit crimson banquet AoE VFX sprite sheet, 8 frames 160x160px, ${motEn}, 4 full-board crimson piercing waves draining blood back to the vampire caster, additive pixel bloom`,
          `2D HD 도트 RPG 붉은 만찬 4연 관통 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 전체 4연속 관통과 대량 흡혈 회복, 가산 픽셀 블룸`,
          [...multiHitEvents([0.16, 0.32, 0.48, 0.66], () => ALL_E, (i, l) => l ? "만찬 -1,080!" : `-660`), { at: 0.76, buffAllies: ["hero"], allyPop: "+1,850 대흡혈!", heal: true }]),
        ult: mkSkill("ult", "궁극기", "u", `「진홍의 여왕·혈월 9연처형」 · ${tag}`, "적 전체 42%×8회 선혈 난무 후 최종 240% 혈월 대폭발 + 대량 흡혈 회복", 192, 12, 1740,
          `${motKo} 궁극 흡혈귀 대처형! 8연속 초고밀도 진홍 연격과 2프레임 흑백 임팩트 뒤 240% 혈월 폭발을 터뜨리고 체력을 완전히 회복합니다.`,
          ["F1: 심야 혈월 점등", "F2: 1~2연격 개시", "F3: 3~4연격 가속", "F4: 5~6연격 극한 난무", "F5: 7~8연격 전장 봉쇄", "F6: 2프레임 흑백 임팩트!", "F7: 최종 240% 혈월 대폭발!", "F8: 박쥐/샹들리에/시계/실크 최고조", "F9: 리제 완전 흡혈 회복!", "F10: 진홍 파편·불꽃 대폭풍", "F11: 고딕 잔광 부유", "F12: 밤의 여왕 종결"],
          `2D HD pixel art RPG ultimate 9-hit vampire queen execution VFX sprite sheet, 12 frames 192x192px, ${motEn}, 8 rapid gothic crimson strikes leading to a high-contrast impact frame and 240% blood-moon detonation with full vampiric heal, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 9연타 혈월 처형 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 8연속 선혈 난무와 2프레임 임팩트 후 최종 240% 혈월 폭발 및 완전 흡혈, 가산 픽셀 블룸`,
          [
            ...multiHitEvents([0.12, 0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.68, 0.80], () => ALL_E, (i, l) => l ? "혈월 -4,260!!" : `흡혈 -650`),
            { at: 0.86, buffAllies: ["hero"], allyPop: "완전 흡혈 +3,200!", heal: true, allyTag: "불사흡혈", allyTagCls: "heal" },
          ]),
      };
    }

    // V1: 진홍 박쥐 대군단 & 핏빛 회오리 포식
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 44 * sc, 36 * sc, c0, c1, c2, c4, 311);
        H.swirlStorm(p, ex, ey, 8, 52 * sc, t, sc, (x, y, a, al, i) => H.pixelBat(p, x, y, 6 * sc, t * 22 + i, c0, c2, al), 312);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.swirlStorm(p, ex, ey, 34, 122 * sc, t, sc, (x, y, a, al, i) => H.pixelBat(p, x, y, 8 * sc, t * 26 + i, c0, i % 2 ? c1 : c2, al), 313);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 4연속 진홍 송곳니 위아래 턱 물기 교차!
        [0.12, 0.30, 0.48, 0.66].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.36);
          if (u <= 0) return;
          const close = Math.sin(u * Math.PI) * 34 * sc;
          for (let f = -3; f <= 3; f++) {
            const fx = ex + f * 32 * sc;
            p.line(fx, ey - 58 * sc + close, fx, ey - 16 * sc + close, c2, Math.sin(u * Math.PI), 4 * sc, true, 0.9);
            p.line(fx, ey + 58 * sc - close, fx, ey + 16 * sc - close, c1, Math.sin(u * Math.PI), 4 * sc, true, 0.9);
          }
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 거대 진홍 혈월 출현 + 64마리 박쥐 토네이도 포식 + 8연속 할퀴기 + 2프레임 임팩트 혈월 폭발!
        p.disc(cx, ey - 12 * sc, 66 * sc * env, c1, env * 0.78, true, 0.9);
        H.swirlStorm(p, cx, ey, 64, 152 * sc, t, sc, (x, y, a, al, i) => H.pixelBat(p, x, y, (6 + (i % 3) * 3) * sc, t * 28 + i, c0, i % 2 ? c2 : c1, al), 315);
        H.slashFlurry(p, cx, ey, 8, clamp01(t / 0.78), sc, 114 * sc, 58 * sc, c0, c1, c2, c4, 316);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          p.organicBurst({ cx, cy: ey, progress: u, scale: 118 * sc, clusters: 16, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 319 });
        }
        p.flushBloom(0.92);
      },
    };

    // V2: 고딕 샹들리에 추락 & 화염 유리 파편 폭발
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.cascadeDetonations(p, [[ex - 18 * sc, ey], [ex + 18 * sc, ey - 10 * sc], [ex, ey + 8 * sc]], t, 28 * sc, c0, c1, c2, c3, c4, 321);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 12개 불타는 촛대 낙하 폭격
        H.barrageRain(p, 15, t, W * 0.12, W * 0.88, o && o.soloSprite ? H * 0.25 : H * 0.12, o && o.soloSprite ? H * 0.75 : H * 0.34, 0, sc,
          (x, y) => { p.rect(x - 2 * sc, y - 14 * sc, 4 * sc, 14 * sc, c3, 0.95, true, 0.9); p.disc(x, y - 16 * sc, 4 * sc, c2, 1, true, 0.95); },
          (tx, ty, u, i) => p.organicBurst({ cx: tx, cy: ty, progress: u, scale: 26 * sc, clusters: 7, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 322 + i }), 322);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.5 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 4단계 확장 화염 유리 파편 폭발
        [0.10, 0.28, 0.46, 0.64].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.36);
          if (u <= 0) return;
          H.prismShatter(p, cx, ey, 20, u, (60 + i * 24) * sc, sc, c1, c3, c4, 324 + i);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 거대 고딕 샹들리에 추락 → 12촛대 8연쇄 폭파 → 2프레임 임팩트 → 화염 카펫 + 크리스탈 대파쇄!
        const fall = easeIn(clamp01(t / 0.40));
        const chY = lerp(-50 * sc, ey, fall);
        if (t < 0.78) {
          const fade = 1 - Math.max(0, t - 0.62) * 6;
          M.ringPts(p, cx, chY, 82 * sc, 28 * sc, c3, fade, 40, 3, true, 0.9);
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2 + t * 2;
            const kx = cx + Math.cos(a) * 80 * sc, ky = chY + Math.sin(a) * 26 * sc;
            p.rect(kx - 2 * sc, ky - 14 * sc, 4 * sc, 14 * sc, c4, fade, true, 0.9);
            p.disc(kx, ky - 18 * sc, 5 * sc, c2, fade, true, 0.95);
          }
        }
        const spots = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [W * (0.14 + (i % 4) * 0.24), ey + (i < 4 ? -14 : 20) * sc]);
        H.cascadeDetonations(p, spots, clamp01((t - 0.16) / 0.64), 38 * sc, c0, c1, c2, c3, c4, 326);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          H.prismShatter(p, cx, ey, 60, u, 165 * sc, sc, c3, c2, c4, 329);
          H.auraPillar(p, cx, ey + 55 * sc, 140 * sc, 130 * sc, t, sc, c1, c2, c4, 1 - u);
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 자정 12시 시계탑 붕괴 & 차원 시침 관통
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 68 * sc, c1, c2, c4, 331);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 5연속 차원 시침 궤도 관통
        H.orbitalStrike(p, ex, ey, 5, 92 * sc, 48 * sc, t, sc, (ox, oy, a, al) => p.line(ox, oy, ox + Math.cos(a) * 18 * sc, oy + Math.sin(a) * 18 * sc, c2, al, 3, true, 0.9), c1, c4, 332);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.5 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 4중 시계 톱니 회전 + 차원 균열
        H.roseWindow(p, cx, ey, 92 * sc * easeOut(t), t * 4, c1, c3, c2, c4, Math.sin(clamp01(t) * Math.PI));
        H.crackWeb(p, cx, ey, 8, 118 * sc, t, c3, c1, c4, 333, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 정면 자정 12시 시계탑 문자판 → 시침·분침 8연속 차원 관통 → 12:00 정각 임팩트 시계탑 대붕괴!
        const r = 114 * sc * easeOut(clamp01(t * 2));
        if (t < 0.78) {
          const fa = 1 - Math.max(0, t - 0.68) * 8;
          H.roseWindow(p, cx, ey, r, t * 0.8, c1, c3, c2, c4, fa);
          const handA = lerp(-Math.PI * 1.4, -Math.PI * 0.5, easeOutQuint(clamp01(t / 0.72)));
          p.line(cx, ey, cx + Math.cos(handA) * r * 0.92, ey + Math.sin(handA) * r * 0.92, c4, fa, 4, true, 1.0);
          p.line(cx, ey, cx, ey - r * 0.65, c2, fa, 5, true, 0.95);
        }
        H.pierceCrossFlurry(p, cx, ey, 8, clamp01(t / 0.76), sc, 138 * sc, c1, c3, c4, 335);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          H.crackWeb(p, cx, ey, 14, 165 * sc, u, c1, c2, c4, 338, 1 - u);
          H.prismShatter(p, cx, ey, 54, u, 160 * sc, sc, c2, c3, c4, 339);
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 오페라 진홍 벨벳 커튼 & 24줄 실크 인형사 절단
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const beams = [0, 1, 2].map((i) => ({ t0: i * 0.16, dur: 0.34, x0: 0, y0: ey + (i - 1) * 28 * sc, x1a: W, y1a: ey - (i - 1) * 28 * sc, w: 6 }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 적 5인에게 수직으로 내려오는 인형사 실크 줄 + 수평 절단 5연타
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 10; i++) {
          const x = W * (0.1 + i * 0.088);
          p.line(x, 0, x + Math.sin(t * 14 + i) * 6 * sc, H * 0.52, i % 2 ? c2 : c3, env * 0.85, 1.5, true, 0.85);
        }
        H.pierceCrossFlurry(p, ex, ey, 5, t, sc, 118 * sc, c1, c2, c4, 342);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.5 : H * 0.26;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 좌우 오페라 커튼 닫힘 + 4연 수평 단두대 실 절단
        const curW = 54 * sc * Math.sin(clamp01(t) * Math.PI);
        p.rect(0, 0, curW, H, c1, 0.65, false, 0.2);
        p.rect(W - curW, 0, curW, H, c1, 0.65, false, 0.2);
        const beams = [0, 1, 2, 3].map((i) => ({ t0: 0.1 + i * 0.14, dur: 0.34, x0: 0, y0: ey + (i - 1.5) * 24 * sc, x1a: W, y1a: ey + (i - 1.5) * 24 * sc, w: 10 }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 좌우 거대 오페라 벨벳 커튼 + 24줄 실크 실 교차 조임 + 8연속 단두대 절단 + 2프레임 임팩트!
        const curW = 46 * sc * env;
        p.rect(0, 0, curW, H, c1, 0.72, false, 0.25);
        p.rect(W - curW, 0, curW, H, c1, 0.72, false, 0.25);
        p.rect(curW, 0, 3 * sc, H, c3, env, true, 0.9);
        p.rect(W - curW - 3 * sc, 0, 3 * sc, H, c3, env, true, 0.9);
        for (let i = 0; i < 24; i++) {
          const sx = W * (i / 23);
          const tx = cx + (hash1(i * 19) - 0.5) * 180 * sc;
          p.line(sx, 0, tx, H * 0.75, i % 3 === 0 ? c3 : c2, env * 0.7, 1.5, true, 0.85);
        }
        const beams = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
          t0: 0.08 + i * 0.08, dur: 0.24,
          x0: i % 2 === 0 ? 0 : W, y0: ey + (hash1(i * 31) - 0.5) * 90 * sc,
          x1a: i % 2 === 0 ? W : 0, y1a: ey + (hash1(i * 17) - 0.5) * 90 * sc, w: 9,
        }));
        H.beamBarrage(p, beams, t, sc, c1, c2, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.76) {
          const u = (t - 0.76) / 0.24;
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 66, minSpd: 55 * sc, maxSpd: 195 * sc, colA: c1, colB: c3, colCore: c4, seed: 349 });
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.rize = {
      v1: mkVer("v1", "V1 · 진홍 혈월 & 64박쥐 군단 9연 포식", "v1 박쥐 대군단", "혈월 출현 · 64박쥐·8연 할퀴기", "붉은 혈월 아래 64마리 박쥐 토네이도와 8연속 진홍 발톱이 적을 포식하며 흡혈하는 구도.", "#1A060B", P1, makeRizeSkills("박쥐 대군단", "blood moon summoning a 64-bat tornado with 8 crimson claw rips and a massive vampiric detonation", "진홍 혈월과 64박쥐 군단 포식"), R1),
      v2: mkVer("v2", "V2 · 고딕 샹들리에 추락 & 12촛대 화염 파쇄", "v2 샹들리에 화염", "12촛대 추락 · 화염 유리 폭발", "거대한 고딕 샹들리에가 추락해 12촛대 8연쇄 화염 폭발과 60조각 크리스탈 대파쇄를 일으키는 구도.", "#1D0A09", P2, makeRizeSkills("샹들리에 화염", "crashing gothic 12-candle chandelier triggering 8 fire-carpet detonations and 60 shattering crystals", "고딕 샹들리에 추락과 화염 유리 파쇄"), R2),
      v3: mkVer("v3", "V3 · 자정 12시 시계탑 붕괴 & 차원 시침 관통", "v3 자정 시계탑", "12:00 정각 · 8연 차원 시침", "정면 자정 시계탑의 시침·분침이 8연속 차원을 꿰뚫고 12시 정각에 대붕괴하는 고딕 구도.", "#12081C", P3, makeRizeSkills("자정 시계탑", "midnight 12:00 gothic clocktower firing 8 dimensional clock-hand pierces before shattering completely", "자정 12시 시계탑 붕괴와 시침 관통"), R3),
      v4: mkVer("v4", "V4 · 오페라 벨벳 커튼 & 24줄 실크 인형사 절단", "v4 오페라 인형사", "좌우 벨벳 커튼 · 24줄 단두대 실", "좌우 진홍 오페라 커튼 사이로 24줄의 실크 인형사 줄이 전장을 8연속 단두대 절단하는 구도.", "#190714", P4, makeRizeSkills("오페라 인형사", "velvet opera curtains framing 24 crimson silk puppet strings executing 8 razor guillotine slices", "오페라 벨벳 커튼과 24줄 인형사 절단"), R4),
    };
  })();

  // =========================================================================
  // #04 리아 (ria) — 바다를 지키는 수영 강사 (다단 해일·수압 연사 개편!)
  // =========================================================================
  (function buildRia() {
    const P1 = [
      { hex: "#081C33", name: "심해 네이비", role: "해일 그림자" },
      { hex: "#19BFA0", name: "에메랄드 틸", role: "5층 수평 해일벽" },
      { hex: "#4CC9F0", name: "청량 아쿠아", role: "음파 파동" },
      { hex: "#F58AD9", name: "파레오 핑크", role: "수면 포말 포인트" },
      { hex: "#F5FFFF", name: "포말 순백", role: "물보라 코어" },
    ];
    const P2 = [
      { hex: "#1B1236", name: "석양 인디고", role: "파문 배경" },
      { hex: "#FF6FB5", name: "선셋 핑크", role: "구조 부표·파문" },
      { hex: "#23D5B4", name: "민트 파도", role: "보호막 수막" },
      { hex: "#FFD269", name: "구조 옐로", role: "부표 줄무늬" },
      { hex: "#FFFFFF", name: "순백 포말", role: "도탄 코어" },
    ];
    const P3 = [
      { hex: "#061A29", name: "딥 오션", role: "작살 그림자" },
      { hex: "#00B4D8", name: "수압 시안", role: "12발 수압 작살" },
      { hex: "#48F0C8", name: "아쿠아 민트", role: "수직 분수 기둥" },
      { hex: "#FF8FE0", name: "산호 핑크", role: "치유 물방울" },
      { hex: "#EFFFFF", name: "백열 물꽃", role: "관통 코어" },
    ];
    const P4 = [
      { hex: "#071326", name: "심연 블루", role: "돌고래 배경" },
      { hex: "#13D4B0", name: "수호 틸", role: "반구 수호돔" },
      { hex: "#6CE5FF", name: "돌고래 시안", role: "6연 교차 돌고래" },
      { hex: "#F7A1E3", name: "진주 핑크", role: "거품 회오리" },
      { hex: "#FFFFFF", name: "성광 포말", role: "도약 코어" },
    ];

    function makeRiaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "수압 3연타", "단일 45%×3회 물보라 연타 + 3회 자가 회복", 96, 6, 800,
          `${motKo} 스타일의 고압 물줄기 3연타로 적을 강타하며 리아 본체에 청량한 치유 거품을 띄웁니다.`,
          ["F1: 수압 1타 발사", "F2: 2타 교차 물보라", "F3: 3타 치명 포말 폭발", "F4: 분홍 수면 파문", "F5: 리아 자가 회복", "F6: 물방울 잔광"],
          `2D HD pixel art RPG water lifeguard 3-hit VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid high-pressure emerald-pink water impacts with self-heal bubbles, additive pixel bloom`,
          `2D HD 도트 RPG 수영 강사 3연타 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 수압 물보라 연타와 자가 회복 거품, 가산 픽셀 블룸`,
          [...multiHitEvents([0.20, 0.40, 0.60], () => ["ef1"], (i, l) => l ? "3타 -780!" : `-520`), { at: 0.70, buffAllies: ["hero"], allyPop: "+5% HP", heal: true }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「구조 로프·4연 방어 파동」", "최저 체력 아군 3중 보호막 + 적 앞줄 45%×3회 반사 수격", 128, 8, 1060,
          `${motKo} 연출로 체력 최저 아군에게 3중 보호막과 피해 공유 로프를 걸고 적 앞줄에 3연속 수압 반격을 꽂습니다.`,
          ["F1: 구조 신호 발신", "F2: 최저 체력 아군 3중 수막 전개", "F3: 수압 반격 1타", "F4: 2타 파동 강타", "F5: 3타 포말 작렬", "F6: 피해 공유 50% 로프 결속", "F7: 핑크 물결 맥동", "F8: 수호 완료"],
          `2D HD pixel art RPG rescue barrier & 3-hit counter splash VFX sprite sheet, 8 frames 128x128px, ${motEn}, triple-ring aqua-pink rescue barrier linked to 3 rapid counter water strikes, additive pixel bloom`,
          `2D HD 도트 RPG 구조 로프·3연 수격 스프라이트 시트, 8프레임 128x128px, ${motKo}, 최저 체력 아군 3중 보호막과 적 앞줄 3연속 수압 반격, 가산 픽셀 블룸`,
          [{ at: 0.24, buffAllies: ["ab2", "hero"], allyPop: "3중 보호막!", shield: true, allyTag: "피해공유50%", allyTagCls: "buff" }, ...multiHitEvents([0.36, 0.52, 0.68], () => FRONT_E, (i, l) => l ? "수격 -820!" : `-540`)]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「쌍해일 5연쇄 쇄도」", "적 앞줄 42%×5회 교차 해일 강타 + 속도 -25", 160, 8, 1120,
          `${motKo} 구도로 적 앞줄 3명을 5연속 교차 해일로 몰아쳐 속도를 크게 떨어뜨립니다.`,
          ["F1: 해수면 융기", "F2: 1~2차 좌우 교차 해일", "F3: 3~4차 수압 폭풍", "F4: 5차 대파도 충돌!", "F5: 감속 소용돌이 각인", "F6: 에메랄드 포말 비산", "F7: 핑크 수면 잔물결", "F8: 해수 침전"],
          `2D HD pixel art RPG 5-hit twin tidal rush VFX sprite sheet, 8 frames 160x160px, ${motEn}, 5 criss-crossing emerald-aqua tidal surges hammering enemy front row with speed-down vortexes, additive pixel bloom`,
          `2D HD 도트 RPG 쌍해일 5연쇄 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 앞줄 5연속 교차 해일 강타와 속도 감소, 가산 픽셀 블룸`,
          multiHitEvents([0.16, 0.28, 0.40, 0.54, 0.68], () => FRONT_E, (i, l) => l ? "해일 -1,140!" : `-610`, { enemyTag: "속도-25", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「대양의 수호자·8연 쓰나미 러시」 · ${tag}`, "적 전체 38%×7회 다단 수압 폭격 후 최종 190% 대쓰나미 + 아군 전체 3단 회복", 192, 12, 1740,
          `${motKo} 궁극 대양 수호 연출! 적 전체에 7연속 수압 러시를 퍼부은 뒤 2프레임 임팩트와 190% 대쓰나미를 터뜨리고 아군 전체를 3단 회복합니다.`,
          ["F1: 대양 압력 개방!", "F2: 1~2연 수압 강타", "F3: 3~4연 격류 쇄도", "F4: 5~7연 폭풍 연타", "F5: 대쓰나미 극한 융기", "F6: 2프레임 흑백 임팩트!", "F7: 최종 190% 대쓰나미 충돌!", "F8: 아군 1~2차 치유 파동", "F9: 아군 3차 대치유 완성!", "F10: 분홍·아쿠아 포말 폭풍", "F11: 수면 파문 확산", "F12: 고요한 에메랄드 바다"],
          `2D HD pixel art RPG ultimate 8-hit ocean guardian tsunami VFX sprite sheet, 12 frames 192x192px, ${motEn}, 7 rapid ocean surges culminating in an impact-frame 190% mega-tsunami and 3-pulse pink-aqua party heal, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 8연타 대양의 수호자 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 7연속 수압 폭격과 2프레임 임팩트 후 최종 190% 대쓰나미 및 아군 3단 회복, 가산 픽셀 블룸`,
          [
            ...multiHitEvents([0.12, 0.21, 0.30, 0.39, 0.48, 0.57, 0.66, 0.78], () => ALL_E, (i, l) => l ? "대쓰나미 -3,540!!" : `격류 -590`),
            { at: 0.84, buffAllies: ALL_A, allyPop: "+15% 3단치유!", heal: true, allyTag: "대양치유", allyTagCls: "heal" },
          ]),
      };
    }

    // V1: 5층 수평 대쓰나미 벽 & 음파 충격파
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u <= 0) return;
          M.ringPts(p, ex, ey, (18 + 52 * u) * sc, (8 + 22 * u) * sc, i % 2 ? c3 : c2, 1 - u, 32, 3, true, 0.9);
          p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 16, minSpd: 26 * sc, maxSpd: 96 * sc, colA: c1, colB: c3, colCore: c4, seed: 411 + i });
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.44 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 호루라기 음파 4중 확산 + 수평 물벽 3연 반사
        for (let k = 0; k < 4; k++) {
          const u = clamp01(t * 1.6 - k * 0.14);
          M.ringPts(p, W * 0.5, o && o.soloSprite ? H * 0.72 : H * 0.72, u * 124 * sc, u * 44 * sc, k % 2 ? c3 : c2, (1 - u) * 0.95, 36, 2.5, true, 0.9);
        }
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: 0.25 + i * 0.16, dur: 0.30, x0: 0, y0: yF + (i - 1) * 14 * sc, x1a: W, y1a: yF + (i - 1) * 14 * sc, w: 14 })), t, sc, c1, c2, c4);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        // 좌→우, 우→좌 번갈아 5연속 횡단 해일벽!
        for (let wv = 0; wv < 5; wv++) {
          const u = clamp01((t - wv * 0.13) / 0.42);
          if (u <= 0 || u >= 1) continue;
          const dir = wv % 2 === 0 ? 1 : -1;
          const fx = lerp(dir > 0 ? -30 * sc : W + 30 * sc, dir > 0 ? W + 30 * sc : -30 * sc, easeOut(u));
          const x0 = Math.max(0, Math.min(fx, fx - dir * 110 * sc)), x1 = Math.min(W, Math.max(fx, fx - dir * 110 * sc));
          for (let x = x0; x < x1; x += Math.max(4, 6 * sc)) {
            const wy = yF + (wv - 2) * 8 * sc + Math.sin(x * 0.08 - u * 16) * 10 * sc;
            p.rect(x, wy - 12 * sc, Math.max(3, 5 * sc), 24 * sc, wv % 2 ? c2 : c1, Math.sin(u * Math.PI), true, 0.85);
          }
          p.starFlare(clamp01(fx / W) * W, yF, 18 * sc, 10 * sc, c3, c4, Math.sin(u * Math.PI), 0.95);
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 7연속 좌우 교차 쓰나미 웨이브 + 2프레임 임팩트 후 전 화면 5층 대쓰나미!
        H.screenSpeedlines(p, cx, ey, 28, c2, c4, env * 0.65, "linear", 0);
        for (let row = 0; row < 5; row++) {
          const wy = (o && o.soloSprite ? H * 0.16 : H * 0.08) + row * 40 * sc;
          const dir = row % 2 === 0 ? 1 : -1;
          const front = lerp(dir > 0 ? -60 * sc : W + 60 * sc, dir > 0 ? W + 80 * sc : -80 * sc, easeOut(t));
          const x0 = Math.max(0, Math.min(front, front - dir * 185 * sc)), x1 = Math.min(W, Math.max(front, front - dir * 185 * sc));
          for (let x = x0; x < x1; x += Math.max(4, 6 * sc)) {
            const crest = Math.sin(x * 0.06 - t * 20 + row) * 14 * sc;
            p.rect(x, wy + crest - 16 * sc, Math.max(3, 5 * sc), 32 * sc, row % 2 ? c2 : c1, env * 0.88, true, 0.82);
            if (Math.abs(x - front) < 26 * sc) p.rect(x, wy + crest - 14 * sc, 3 * sc, 10 * sc, c4, env, true, 0.98);
          }
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx, cy: ey, progress: (t - 0.75) / 0.25, scale: 112 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 419 });
        p.flushBloom(0.92);
      },
    };

    // V2: 회전 거대 구조 부표 연타 & 핑크 수면 파쇄
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 구조 부표가 3회 튕기며 연타!
        const hop = Math.abs(Math.sin(t * Math.PI * 3));
        M.lifebuoy(p, ex + Math.sin(t * Math.PI * 3) * 32 * sc, ey - hop * 36 * sc, 18 * sc, t * 22, c1, c3, c4, Math.sin(clamp01(t) * Math.PI));
        if (hop < 0.25) M.ringPts(p, ex, ey + 8 * sc, 36 * sc, 16 * sc, c1, 0.9, 28, 2, true, 0.9);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.lifebuoy(p, o && o.soloSprite ? W * 0.5 : W * 0.78, o && o.soloSprite ? H * 0.68 : H * 0.84, 34 * sc, t * 7, c1, c3, c4, env);
        // 3개 부표가 적 앞줄 3인을 핀볼처럼 동시 강타
        [0.22, 0.5, 0.78].forEach((fx, i) => {
          const u = clamp01((t - 0.24 - i * 0.12) / 0.48);
          if (u <= 0) return;
          M.lifebuoy(p, W * fx, (o && o.soloSprite ? H * 0.34 : H * 0.30) - (1 - u) * 34 * sc, 16 * sc, u * 16, c1, c3, c4, Math.sin(u * Math.PI));
          H.prismShatter(p, W * fx, o && o.soloSprite ? H * 0.34 : H * 0.30, 12, u, 42 * sc, sc, c1, c2, c4, 421 + i);
        });
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 5연속 선셋 핑크 동심원 대파문 폭파!
        [0.14, 0.32, 0.5, 0.68, 0.86].forEach((fx, i) => {
          const u = clamp01((t - i * 0.11) / 0.50);
          if (u <= 0) return;
          M.ringPts(p, W * fx, yF, 52 * sc * easeOut(u), 24 * sc * easeOut(u), i % 2 ? c2 : c1, 1 - u, 32, 3, true, 0.9);
          M.lifebuoy(p, W * fx, yF, 22 * sc * (1 - u * 0.4), u * 14, c1, c3, c4, 1 - u);
        });
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        // 6개 회전 구조 부표가 궤도 포위 후 7연속 핀볼 연타 → 초대형 부표 중앙 낙하 + 8겹 핑크 대파문 폭발!
        H.orbitalStrike(p, cx, ey, 6, 110 * sc, 48 * sc, clamp01(t / 0.78), sc, (ox, oy, a, al) => {
          M.lifebuoy(p, ox, oy, 16 * sc, t * 14 + a, c1, c3, c4, al);
        }, c1, c4, 425);
        if (t >= 0.73 && t < 0.79) p.impactFrame(cx, ey, t < 0.76 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.72) {
          const u = (t - 0.72) / 0.28;
          M.lifebuoy(p, cx, ey, 58 * sc, u * 10, c1, c3, c4, 1 - u);
          for (let r = 0; r < 6; r++) M.ringPts(p, cx, ey, (28 + r * 22 + u * 50) * sc, (14 + r * 10 + u * 22) * sc, r % 2 ? c2 : c1, 1 - u, 44, 3, true, 0.92);
          H.prismShatter(p, cx, ey, 48, u, 150 * sc, sc, c1, c3, c4, 429);
        }
        p.flushBloom(0.92);
      },
    };

    // V3: 12발 수압 작살 포격 & 수직 분수 대폭발
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 72 * sc, c1, c2, c4, 431);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.44 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 6줄기 수직 분수 감옥 보호막 + 3발 사선 작살 반격
        const env = Math.sin(clamp01(t) * Math.PI);
        const ax = o && o.soloSprite ? W * 0.5 : W * 0.78, ay = o && o.soloSprite ? H * 0.74 : H * 0.84;
        H.auraPillar(p, ax, ay + 18 * sc, 38 * sc, 72 * sc, t, sc, c1, c2, c4, env);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: 0.26 + i * 0.14, dur: 0.32, x0: W * (0.2 + i * 0.3), y0: H * 0.82, x1a: W * (0.22 + i * 0.28), y1a: yF, w: 12 })), t, sc, c1, c2, c4);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.barrageRain(p, 15, t, W * 0.1, W * 0.9, yF - 18 * sc, yF + 18 * sc, -55, sc,
          (x, y, sx, sy) => M.arrow(p, sx, sy, x, y, c1, c2, c4, sc, 0.95),
          (tx, ty, u, i) => {
            p.rect(tx - 5 * sc * (1 - u), ty - 65 * sc * easeOut(u), 10 * sc * (1 - u), 65 * sc * easeOut(u), c2, 1 - u, true, 0.9);
            p.starFlare(tx, ty, 18 * sc * (1 - u), 10 * sc * (1 - u), c3, c4, 1 - u, 0.95);
          }, 433);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        // 32발 사선 수압 작살 일제 포격 + 6줄기 초대형 수직 분수 대폭발 + 2프레임 임팩트!
        H.barrageRain(p, 32, clamp01(t / 0.82), W * 0.06, W * 0.94, o && o.soloSprite ? H * 0.16 : H * 0.10, o && o.soloSprite ? H * 0.8 : H * 0.36, 70, sc,
          (x, y, sx, sy) => M.arrow(p, sx, sy, x, y, c1, c2, c4, sc * 1.1, 0.95),
          (tx, ty, u) => p.starFlare(tx, ty, 20 * sc * (1 - u), 12 * sc * (1 - u), c3, c4, 1 - u, 0.95), 435);
        if (t >= 0.73 && t < 0.79) p.impactFrame(cx, ey, t < 0.76 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.72) {
          const u = (t - 0.72) / 0.28;
          [0.16, 0.33, 0.5, 0.67, 0.84].forEach((fx) => {
            const bw = 26 * sc * (1 - u * 0.4);
            p.rect(W * fx - bw * 0.5, 0, bw, H, c1, (1 - u) * 0.72, true, 0.9);
            p.rect(W * fx - bw * 0.2, 0, bw * 0.4, H, c4, 1 - u, true, 1.0);
          });
        }
        p.flushBloom(0.92);
      },
    };

    // V4: 쌍둥이 발광 돌고래 6연 교차 도약 & 수막 돔
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        for (let d = 0; d < 3; d++) {
          const u = clamp01((t - d * 0.16) / 0.56);
          if (u <= 0 || u >= 1) continue;
          const dir = d % 2 === 0 ? 1 : -1;
          const dx = lerp(ex - dir * 68 * sc, ex + dir * 68 * sc, u);
          const dy = ey + 24 * sc - Math.sin(u * Math.PI) * 58 * sc;
          M.dolphin(p, dx, dy, 1.1 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.1, dir), c2, c3, c4, Math.sin(u * Math.PI));
        }
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 반구 수호돔 + 4연 돌고래 궤도 호위
        for (let i = 0; i <= 36; i++) {
          const a = -Math.PI + (i / 36) * Math.PI;
          p.disc(cx + Math.cos(a) * 96 * sc, ay + 20 * sc + Math.sin(a) * 74 * sc, 3 * sc, i % 3 ? c1 : c4, env, true, 0.85);
        }
        H.swirlStorm(p, cx, o && o.soloSprite ? H * 0.36 : H * 0.30, 12, 85 * sc, t, sc, (x, y, a, al) => M.dolphin(p, x, y, 0.85 * sc, a + 1.5, c2, c3, c4, al), 442);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, yF = o && o.soloSprite ? H * 0.5 : H * 0.30;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        // 5마리 돌고래가 8자 곡선으로 적 앞줄을 연속 휩쓸기
        for (let i = 0; i < 5; i++) {
          const u = clamp01((t - i * 0.11) / 0.56);
          if (u <= 0 || u >= 1) continue;
          const x = lerp(-15 * sc, W + 15 * sc, u);
          const y = yF + Math.sin(u * Math.PI * 2 + i) * 32 * sc;
          M.dolphin(p, x, y, 1.3 * sc, Math.atan2(Math.cos(u * Math.PI * 2 + i) * 0.8, 1), i % 2 ? c1 : c2, c3, c4, Math.sin(u * Math.PI));
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 6마리 쌍둥이 돌고래 X자 교차 대도약 + 60개 진주 거품 회오리 + 아군 전역 반구형 초대형 수호돔!
        for (let d = 0; d < 6; d++) {
          const u = clamp01((t - d * 0.10) / 0.52);
          if (u <= 0 || u >= 1) continue;
          const dir = d % 2 === 0 ? 1 : -1;
          const dx = lerp(dir > 0 ? -20 * sc : W + 20 * sc, dir > 0 ? W + 20 * sc : -20 * sc, u);
          const dy = ey + 55 * sc - Math.sin(u * Math.PI) * (95 + (d % 3) * 18) * sc;
          M.dolphin(p, dx, dy, 1.65 * sc, Math.atan2(-Math.cos(u * Math.PI) * 1.3, dir), d % 2 ? c1 : c2, c3, c4, Math.sin(u * Math.PI));
        }
        H.swirlStorm(p, cx, ey, 44, 138 * sc, t, sc, (x, y, a, al, i) => M.ringPts(p, x, y, (3 + (i % 4) * 2) * sc, (3 + (i % 4) * 2) * sc, i % 2 ? c3 : c2, al, 12, 1.5, true, 0.9), 445);
        if (t >= 0.73 && t < 0.79) p.impactFrame(cx, ey, t < 0.76 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          for (let i = 0; i <= 44; i++) {
            const a = -Math.PI + (i / 44) * Math.PI;
            p.disc(cx + Math.cos(a) * 136 * sc, (o && o.soloSprite ? H * 0.85 : H * 0.84) + Math.sin(a) * 95 * sc, 3.5 * sc, i % 2 ? c1 : c4, 1 - u * 0.4, true, 0.9);
          }
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 56, minSpd: 45 * sc, maxSpd: 175 * sc, colA: c1, colB: c3, colCore: c4, seed: 449 });
        }
        p.flushBloom(0.92);
      },
    };

    window.CHAR_VFX_REGISTRY.ria = {
      v1: mkVer("v1", "V1 · 5층 좌우 교차 대쓰나미 벽 & 음파 폭풍", "v1 5층 쓰나미", "교차 5층 해일벽 · 음파 충격파", "좌우로 교차 쇄도하는 5층 에메랄드 대쓰나미 벽과 호루라기 음파가 전장을 휩쓰는 구도.", "#071726", P1, makeRiaSkills("5층 대쓰나미", "5 counter-flowing emerald tsunami walls and sonic whistle shockwaves flooding the arena", "5층 좌우 교차 대쓰나미 벽"), R1),
      v2: mkVer("v2", "V2 · 6연 핀볼 구조 부표 & 핑크 수면 대파쇄", "v2 부표 핀볼", "6부표 포위 연타 · 6겹 핑크 파문", "6개의 회전 구조 부표가 적을 핀볼처럼 연타한 뒤 초대형 부표가 6겹 핑크 파문을 터뜨리는 구도.", "#160E26", P2, makeRiaSkills("부표 핀볼", "6 orbiting spinning lifeguard buoys pinballing enemies before a giant central buoy bursts 6 pink water rings", "6연 핀볼 구조 부표와 핑크 대파문"), R2),
      v3: mkVer("v3", "V3 · 32발 수압 작살 폭격 & 5줄기 대분수 폭발", "v3 32수압 작살", "32발 사선 작살 · 5줄기 수직 분수", "32발의 고압 시안 작살이 적 진영에 쏟아지고 5줄기 초대형 수직 분수가 하늘을 뚫는 구도.", "#051D2A", P3, makeRiaSkills("32수압 작살", "32 diagonal cyan water harpoons bombarding enemies followed by 5 towering vertical geyser pillars", "32발 수압 작살과 5줄기 대분수"), R3),
      v4: mkVer("v4", "V4 · 6연 교차 발광 돌고래 & 초대형 수호돔", "v4 6연 돌고래", "6마리 X교차 도약 · 아군 반구돔", "6마리 발광 돌고래가 X자로 연속 대도약하며 44개 거품 회오리와 아군 초대형 반구 수호돔을 펼치는 구도.", "#071224", P4, makeRiaSkills("6연 돌고래 돔", "6 glowing turquoise dolphins leaping in X-arcs with a 44-bubble vortex and giant protective dome", "6연 교차 돌고래와 초대형 수호돔"), R4),
    };
  })();
})();
