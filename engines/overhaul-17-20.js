(function () {
  // =========================================================================
  // ★ PRO v3 OVERHAUL PACK #17~#20: 노아(noah), 하린(harin), 하루(haru), 도아(doa)
  // - 기존 단타 스킬 전면 개편 (10연 시스템다운 · 9연 빙결결계 · 7연 대부활 · 7연 바리스타!)
  // - 같은 캐릭터 내부에서도 v1~v4 × 4스킬 (16종) 중복 ZERO!
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  const H = window.VFX_HYPER;
  if (!E || !M || !H) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, hash1 } = E;
  window.CHAR_VFX_REGISTRY = window.CHAR_VFX_REGISTRY || {};

  const ALL_E = ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"];
  const ALL_A = ["af0", "hero", "af2", "ab0", "ab1", "ab2"];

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
  // #17 노아 (noah) — 도시를 지키는 사이버 요원 (10연 시스템 다운 개편!)
  // =========================================================================
  (function buildNoah() {
    const P1 = [
      { hex: "#080F20", name: "사이버 옵시디언", role: "야간 도시 음영" },
      { hex: "#1D5BFF", name: "코발트 펄스", role: "EMP 파동" },
      { hex: "#2EE6FF", name: "홀로그램 시안", role: "6각 그리드·번개" },
      { hex: "#A8F6FF", name: "아크 아쿠아", role: "감전 스파크" },
      { hex: "#FFFFFF", name: "전격 순백", role: "번개 코어" },
    ];
    const P2 = [
      { hex: "#06111C", name: "터미널 블랙", role: "글리치 배경" },
      { hex: "#00F0FF", name: "매트릭스 시안", role: "56줄기 코드 비" },
      { hex: "#2979FF", name: "패킷 블루", role: "스캔라인 해킹" },
      { hex: "#FF3888", name: "글리치 마젠타", role: "RGB 색수차 오류" },
      { hex: "#E8FFFF", name: "커서 순백", role: "코드 헤드 코어" },
    ];
    const P3 = [
      { hex: "#081029", name: "궤도 심청", role: "정팔면체 그림자" },
      { hex: "#24D8FF", name: "옥타헤드론 시안", role: "쌍둥이 정팔면체" },
      { hex: "#3D6BFF", name: "오비탈 코발트", role: "9연 교차 레이저" },
      { hex: "#8DF5FF", name: "프리즘 아쿠아", role: "교차 스캔" },
      { hex: "#FFFFFF", name: "레이저 순백", role: "집속 코어" },
    ];
    const P4 = [
      { hex: "#090D18", name: "시스템 셧다운", role: "경고 창 배경" },
      { hex: "#FF3556", name: "오버로드 레드", role: "SYSTEM DOWN 경고" },
      { hex: "#2EE6FF", name: "과부하 시안", role: "전화면 전기 아크" },
      { hex: "#FFE066", name: "에너지 드레인 옐로", role: "궁 에너지 -25" },
      { hex: "#FFFFFF", name: "단락 순백", role: "과부하 코어" },
    ];

    function makeNoahSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "아크 펄스 3연사", "단일 42%×3회 시안 전격탄 + 감전 3회", 96, 6, 740,
          `${motKo} 스타일의 3연발 사이버 전격탄이 적을 뚫고 3회 감전을 점화합니다.`,
          ["F1: 홀로그램 조준", "F2: 1~2연 전격 명중", "F3: 3연 감전 아크 폭발", "F4: 지그재그 전류", "F5: 시안 스파크", "F6: 홀로 잔광"],
          `2D HD pixel art RPG cyber agent 3-hit electric VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid neon cyan electric bolts inflicting crackling shock arcs, additive pixel bloom`,
          `2D HD 도트 RPG 사이버 요원 3연사 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 시안 전격탄과 감전 아크, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "감전 -760!" : `-490`, { enemyTag: "감전×3", enemyTagCls: "cc" })),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「EMP 5연 방전」", "단일 52%×5회 고전압 연쇄 방전 + 기절 1턴", 128, 8, 980,
          `${motKo} 연출로 표적에게 5연속 고전압 EMP 방전을 쏟아부어 1턴 기절시킵니다.`,
          ["F1: EMP 코어 투하", "F2: 1~2연 고전압 방전", "F3: 3~4연 회로 과부하", "F4: 5연 EMP 대폭발·기절!", "F5: 지그재그 번개 확산", "F6: 청백 전자기 링", "F7: 글리치 잔류", "F8: 회로 마비"],
          `2D HD pixel art RPG 5-hit EMP stun VFX sprite sheet, 8 frames 128x128px, ${motEn}, 5 rapid high-voltage cobalt-cyan EMP discharges stunning one target, additive pixel bloom`,
          `2D HD 도트 RPG EMP 5연 방전 스프라이트 시트, 8프레임 128x128px, ${motKo}, 단일 대상 5연속 고전압 EMP 방전과 기절 1턴, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.64], () => ["ef1"], (i, l) => l ? "EMP기절 -1,280!" : `-680`, { enemyTag: "기절1T", enemyTagCls: "cc" })),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「사이버 해킹·6연 패킷 크랙」", "적 전체 34%×6회 속도·저항 크랙 + 랜덤 침묵", 160, 8, 1080,
          `${motKo} 구도로 적 진영 전체의 방화벽을 6연속 패킷 크랙으로 뚫어 속도·저항을 깎고 침묵을 겁니다.`,
          ["F1: 해킹 터미널 전개", "F2: 1~2차 방화벽 크랙", "F3: 3~4차 데이터 침투", "F4: 5~6차 전 시스템 마비!", "F5: 속도↓·저항↓·침묵 각인", "F6: RGB 글리치 스캔", "F7: 6각 그리드 붕괴", "F8: 오버라이드 완료"],
          `2D HD pixel art RPG 6-hit cyber hacking AoE VFX sprite sheet, 8 frames 160x160px, ${motEn}, 6 cascading neon cyan-magenta digital hack glitches debuffing all enemies, additive pixel bloom`,
          `2D HD 도트 RPG 사이버 해킹 6연 크랙 스프라이트 시트, 8프레임 160x160px, ${motKo}, 적 전체 6연속 해킹 크랙과 속도·저항 감소, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.24, 0.34, 0.44, 0.54, 0.66], () => ALL_E, (i, l) => l ? "HACKED -920!" : `-440`, { enemyTag: "속↓저항↓", enemyTagCls: "cc" })),
        ult: mkSkill("ult", "궁극기", "u", `「시스템 다운·오버라이드 10연 과부하」 · ${tag}`, "적 전체 32%×9회 전격 폭격 후 최종 180% 시스템 셧다운 + 감전×3 + 에너지 -25", 192, 12, 1740,
          `${motKo} 궁극 사이버 셧다운! 적 전체에 9연속 초고속 전격·해킹 폭격을 퍼부은 뒤 2프레임 임팩트와 최종 180% 시스템 셧다운으로 전력을 완전 차단합니다.`,
          ["F1: " + `"시스템 오버라이드!"`, "F2: 1~3연 방화벽 붕괴", "F3: 4~6연 고전압 전격 폭주", "F4: 7~9연 임계 과부하!", "F5: SYSTEM DOWN 100% 도달", "F6: 2프레임 흑백 임팩트!", "F7: 최종 10타 180% 시스템 셧다운!!", "F8: 적 전체 감전×3 · 에너지 -25!", "F9: 14줄기 청백 번개 폭주", "F10: 6각 그리드·글리치 대파쇄", "F11: 스캔라인 잔상", "F12: POWER OFF"],
          `2D HD pixel art RPG ultimate 10-hit cyber system-down VFX sprite sheet, 12 frames 192x192px, ${motEn}, 9 cyberpunk shockwaves culminating in an impact-frame 180% System Down EMP blackout draining ultimate energy, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 10연타 시스템 다운 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 9연속 전격 폭격과 2프레임 임팩트 후 최종 180% 시스템 셧다운 및 에너지 -25, 가산 픽셀 블룸`,
          multiHitEvents([0.10, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.59, 0.66, 0.79], () => ALL_E, (i, l) => l ? "SHUTDOWN -3,840!!" : `전격 -510`, { enemyTag: "감전+에너지-25", enemyTagCls: "cc" })),
      };
    }

    // V1: 6각 사이버 방화벽 그리드 & 14줄기 청백 EMP 번개
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.38);
          if (u > 0) M.bolt(p, W * 0.5, H * 0.72, ex + (i - 1) * 14 * sc, ey, 3 * sc, c2, c4, i + Math.floor(t * 18), 1 - u);
        });
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        for (let r = 0; r < 4; r++) M.hexOutline(p, ex, ey, (16 + r * 20) * sc * easeOut(t), r === 0 ? c4 : c2, Math.sin(clamp01(t) * Math.PI), 3);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + t * 4;
          M.bolt(p, ex, ey, ex + Math.cos(a) * 70 * sc, ey + Math.sin(a) * 70 * sc, 2.5, c1, c4, i + Math.floor(t * 16), Math.sin(clamp01(t) * Math.PI));
        }
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const pts = [[W * 0.16, ey - 16 * sc], [W * 0.5, ey - 16 * sc], [W * 0.84, ey - 16 * sc], [W * 0.84, ey + 18 * sc], [W * 0.5, ey + 18 * sc], [W * 0.16, ey + 18 * sc]];
        H.chainArc(p, pts, t, 3.5 * sc, c1, c2, c4, 1713);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 전면 6각 벌집 방화벽 그리드 + 14줄기 청백 EMP 번개 폭주 + 2프레임 임팩트 후 대균열!
        const step = 36 * sc;
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 7; c++) {
            const hx = c * step * 1.15 + (r % 2 ? step * 0.57 : 0), hy = H * 0.06 + r * step * 0.92;
            if (hash1(r * 17 + c * 31) > 0.24) M.hexOutline(p, hx, hy, step * 0.48, (r + c) % 2 ? c2 : c1, env * 0.72, 1.5);
          }
        }
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + 0.15;
          M.bolt(p, cx, ey, cx + Math.cos(a) * 165 * sc, ey + Math.sin(a) * 145 * sc, 3, c2, c4, i * 3 + Math.floor(t * 20), env);
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) H.crackWeb(p, cx, ey, 14, 170 * sc, (t - 0.75) / 0.25, c1, c2, c4, 1719, 1 - (t - 0.75) / 0.25);
        p.flushBloom(0.94);
      },
    };

    // V2: 56줄기 매트릭스 코드 비 & RGB 색수차 글리치 폭파
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 10; i++) {
          const gy = ey + (hash1(i * 19 + Math.floor(t * 16)) - 0.5) * 60 * sc;
          p.rect(ex - 45 * sc, gy, 90 * sc, 3 * sc, i % 3 === 0 ? c3 : c1, env, true, 0.9);
        }
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 5, t, sc, 85 * sc, c3, c1, c4, 1722);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 24; i++) {
          const gy = hash1(i * 23 + Math.floor(t * 16)) * (o && o.soloSprite ? H : H * 0.46);
          p.rect(0, gy, W, (2 + (i % 3)) * sc, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, env * 0.85, true, 0.9);
        }
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 56줄기 수직 매트릭스 코드 비 + RGB 마젠타/시안 글리치 스캔라인 + 2프레임 임팩트 후 데이터 파쇄!
        for (let i = 0; i < 56; i++) {
          const x = W * ((i + 0.5) / 56), ph = (t * 2.4 + hash1(i * 19.7)) % 1;
          const y = lerp(0, H * 0.96, ph), len = (28 + hash1(i * 41.3) * 48) * sc;
          p.rect(x, y - len, 2 * sc, len, i % 5 === 0 ? c3 : i % 2 ? c1 : c2, env * 0.88, true, 0.85);
          p.rect(x, y, 3 * sc, 3 * sc, c4, env, true, 1.0);
        }
        for (let g = 0; g < 14; g++) p.rect(0, hash1(g * 31.1 + Math.floor(t * 20)) * H, W, 3.5 * sc, g % 2 ? c3 : c1, env * 0.72, true, 0.92);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c3, c4, 1.0);
        if (t >= 0.75) H.prismShatter(p, cx, ey, 68, (t - 0.75) / 0.25, 170 * sc, sc, c1, c3, c4, 1729);
        p.flushBloom(0.94);
      },
    };

    // V3: 쌍둥이 정팔면체 궤도 레이저 9연 교차 폭격
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: i * 0.16, dur: 0.30, x0: W * (0.2 + i * 0.3), y0: H * 0.65, x1a: ex, y1a: ey, w: 10 })), t, sc, c2, c1, c4);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 5, 86 * sc, 42 * sc, t, sc, (ox, oy, a, al) => {
          p.line(ox, oy - 12 * sc, ox + 10 * sc, oy, c1, al, 2, true, 0.9);
          p.line(ox + 10 * sc, oy, ox, oy + 12 * sc, c1, al, 2, true, 0.9);
          p.line(ox, oy + 12 * sc, ox - 10 * sc, oy, c1, al, 2, true, 0.9);
          p.line(ox - 10 * sc, oy, ox, oy - 12 * sc, c1, al, 2, true, 0.9);
        }, c2, c4, 1732);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2, 3, 4, 5].map((i) => ({ t0: i * 0.10, dur: 0.26, x0: i % 2 === 0 ? W * 0.12 : W * 0.88, y0: ey - 55 * sc, x1a: W * (0.15 + (i % 3) * 0.35), y1a: ey + 24 * sc, w: 12 })), t, sc, c2, c1, c4);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 노아 쌍둥이 부유 정팔면체 초고속 공전 + 9연 교차 궤도 레이저 폭격 + 2프레임 임팩트 후 코어 폭발!
        const a1 = t * Math.PI * 4.5, a2 = a1 + Math.PI;
        [[cx + Math.cos(a1) * 102 * sc, ey - 36 * sc + Math.sin(a1) * 32 * sc], [cx + Math.cos(a2) * 102 * sc, ey - 36 * sc + Math.sin(a2) * 32 * sc]].forEach(([ox, oy]) => {
          p.line(ox, oy - 22 * sc, ox + 16 * sc, oy, c1, env, 2.5, true, 0.92);
          p.line(ox + 16 * sc, oy, ox, oy + 22 * sc, c1, env, 2.5, true, 0.92);
          p.line(ox, oy + 22 * sc, ox - 16 * sc, oy, c1, env, 2.5, true, 0.92);
          p.line(ox - 16 * sc, oy, ox, oy - 22 * sc, c1, env, 2.5, true, 0.92);
          p.line(ox - 16 * sc, oy, ox + 16 * sc, oy, c4, env, 2, true, 1.0);
        });
        const beams = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ t0: 0.08 + i * 0.07, dur: 0.24, x0: cx + Math.cos(a1 + (i % 2 ? Math.PI : 0)) * 102 * sc, y0: ey - 36 * sc, x1a: W * (0.14 + (i % 4) * 0.24), y1a: ey + (i % 2 ? 22 : -8) * sc, w: 14 }));
        H.beamBarrage(p, beams, t, sc, c2, c1, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx, cy: ey, progress: (t - 0.75) / 0.25, scale: 118 * sc, clusters: 15, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 1739 });
        p.flushBloom(0.94);
      },
    };

    // V4: 전 화면 SYSTEM DOWN 과부하 HUD & 전기 아크 대폭발
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.cascadeDetonations(p, [[ex - 16 * sc, ey], [ex + 16 * sc, ey - 10 * sc], [ex, ey + 10 * sc]], t, 28 * sc, c0, c1, c2, c3, c4, 1741);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        p.rect(ex - 48 * sc, ey - 22 * sc, 96 * sc, 44 * sc, c0, env * 0.8, false, 0);
        p.rect(ex - 48 * sc, ey - 22 * sc, 96 * sc, 3 * sc, c1, env, true, 0.95);
        p.rect(ex - 48 * sc, ey + 19 * sc, 96 * sc, 3 * sc, c1, env, true, 0.95);
        p.rect(ex - 42 * sc, ey - 8 * sc, 84 * sc * easeOut(t), 16 * sc, c1, env, true, 0.95);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.cascadeDetonations(p, [[W * 0.2, ey], [W * 0.5, ey - 14 * sc], [W * 0.8, ey], [W * 0.2, ey + 16 * sc], [W * 0.5, ey + 16 * sc], [W * 0.8, ey + 16 * sc]], t, 30 * sc, c0, c1, c2, c3, c4, 1743);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 SYSTEM DOWN 경고 HUD + 100% 과부하 프로그레스바 급상승 → 2프레임 임팩트 → 전 화면 12줄기 단락 아크 폭발!
        const fw = 240 * sc, fh = 74 * sc, prog = easeOut(clamp01(t / 0.72));
        if (t < 0.78) {
          p.rect(cx - fw * 0.5, ey - fh * 0.5, fw, fh, c0, env * 0.85, false, 0);
          p.rect(cx - fw * 0.5, ey - fh * 0.5, fw, 3.5 * sc, c1, env, true, 0.95);
          p.rect(cx - fw * 0.5, ey + fh * 0.5 - 3.5 * sc, fw, 3.5 * sc, c1, env, true, 0.95);
          p.rect(cx - fw * 0.44, ey - 12 * sc, fw * 0.88 * prog, 24 * sc, prog > 0.72 ? c1 : c2, env, true, 0.95);
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.74) {
          const u = (t - 0.74) / 0.26;
          for (let i = 0; i < 12; i++) M.bolt(p, cx, ey, cx + Math.cos(i * 0.52) * 165 * sc, ey + Math.sin(i * 0.52) * 155 * sc, 3.5, i % 2 ? c1 : c2, c4, i + Math.floor(t * 20), 1 - u);
          p.stretchedSparks({ cx, cy: ey, progress: u, count: 66, minSpd: 55 * sc, maxSpd: 195 * sc, colA: c2, colB: c3, colCore: c4, seed: 1749 });
        }
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.noah = {
      v1: mkVer("v1", "V1 · 6각 사이버 방화벽 & 14줄기 EMP 번개 폭주", "v1 6각 14번개", "벌집 방화벽 · 14줄기 청백번개", "화면을 덮는 6각 벌집 방화벽 그리드 위로 14줄기 EMP 번개와 대균열이 폭주하는 구도.", "#060D1A", P1, makeNoahSkills("6각 14번개", "neon cyan hexagonal firewall exploding with 14 jagged EMP lightning bolts and cracks", "6각 방화벽과 14줄기 EMP 번개"), R1),
      v2: mkVer("v2", "V2 · 56줄기 매트릭스 코드 비 & RGB 색수차 폭파", "v2 매트릭스 해킹", "56줄기 코드 비 · RGB 색수차", "56줄기 수직 시안 코드 비와 마젠타 RGB 글리치 스캔라인이 데이터 파편으로 터지는 구도.", "#06111E", P2, makeNoahSkills("매트릭스 RGB 해킹", "56 vertical neon cyan data streams with magenta RGB glitch scanlines and prism shatter", "56줄기 코드 비와 RGB 글리치"), R2),
      v3: mkVer("v3", "V3 · 쌍둥이 정팔면체 9연 교차 궤도 레이저", "v3 정팔면체 9연포", "쌍둥이 정팔면체 · 9연 궤도포", "노아의 쌍둥이 부유 정팔면체가 초고속 공전하며 9연속 교차 궤도 레이저를 퍼붓는 구도.", "#080F24", P3, makeNoahSkills("정팔면체 9연포", "twin orbiting cyan octahedrons firing 9 crossing orbital lasers into a plasma detonation", "쌍둥이 정팔면체 9연 궤도 레이저"), R3),
      v4: mkVer("v4", "V4 · SYSTEM DOWN 과부하 HUD & 12줄기 단락 아크", "v4 셧다운 과부하", "경고 프로그레스바 · 12단락 아크", "전 화면 SYSTEM DOWN 과부하 게이지가 100%에 도달하며 12줄기 적·청 전기 아크로 터지는 구도.", "#090C16", P4, makeNoahSkills("셧다운 과부하", "System Down warning HUD progress bar hitting 100% and exploding in 12 crimson-cyan arcs", "SYSTEM DOWN 경고창과 12단락 아크"), R4),
    };
  })();

  // =========================================================================
  // #18 하린 (harin) — 신사를 지키는 무녀 (9연 신역 빙결 결계 개편!)
  // =========================================================================
  (function buildHarin() {
    const P1 = [
      { hex: "#240B10", name: "신사 칠흑", role: "도리이 그림자" },
      { hex: "#E02E2E", name: "신사 선홍", role: "초대형 도리이" },
      { hex: "#F5C242", name: "봉인 금황", role: "36장 부적 폭풍" },
      { hex: "#B8EEFF", name: "빙결 백청", role: "최고공 적 빙결" },
      { hex: "#FFFDF5", name: "정화 순백", role: "도리이 코어" },
    ];
    const P2 = [
      { hex: "#1F0B14", name: "야간 신사", role: "결계 배경" },
      { hex: "#FF3B48", name: "비단 선홍", role: "6줄기 속박 비단" },
      { hex: "#FFD25A", name: "신락 방울골드", role: "6겹 정화 음파" },
      { hex: "#FFF2C4", name: "신령 광휘", role: "버프 제거 스파크" },
      { hex: "#FFFFFF", name: "방울 순백", role: "음파 코어" },
    ];
    const P3 = [
      { hex: "#0A192E", name: "빙역 심청", role: "결빙 배경" },
      { hex: "#7CE0FF", name: "수정 빙청", role: "6각 빙결 수정꽃" },
      { hex: "#E63548", name: "무녀 주홍", role: "속박 포인트" },
      { hex: "#D9F7FF", name: "서리 백청", role: "72얼음 프리즘" },
      { hex: "#FFFFFF", name: "결빙 순백", role: "수정 코어" },
    ];
    const P4 = [
      { hex: "#1C0A12", name: "신역 밤하늘", role: "결계 외곽" },
      { hex: "#E83535", name: "결계 선홍", role: "4방위 신역 기둥" },
      { hex: "#FFCA45", name: "정화 금염", role: "사각 정화 불꽃" },
      { hex: "#B5EEFF", name: "수호 백청", role: "아군 받피감 -20%" },
      { hex: "#FFFFFF", name: "신성 순백", role: "결계 코어" },
    ];

    function makeHarinSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "봉인 부적 3연투척", "단일 42%×3회 금황 부적 + 속박 1턴", 96, 6, 760,
          `${motKo} 스타일의 금황 부적 3연속 투척으로 적을 붉은 신사 매듭으로 속박합니다.`,
          ["F1: 부적 3장 날림", "F2: 1~2장 명중", "F3: 3장 속박 결박 작렬", "F4: 선홍 비단 매듭", "F5: 금빛 스파크", "F6: 부적 점멸"],
          `2D HD pixel art RPG shrine maiden 3-ofuda VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid golden shrine talismans binding a single enemy with crimson threads, additive pixel bloom`,
          `2D HD 도트 RPG 무녀 부적 3연투척 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 금황 부적 타격과 선홍 속박, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "속박 -760!" : `-490`, { enemyTag: "속박1T", enemyTagCls: "cc" })),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「육합 봉인 부적·5연 결박」", "단일 52%×5회 부적 포위 작렬 + 침묵 2턴", 128, 8, 980,
          `${motKo} 연출로 표적을 포위한 부적이 5연속 폭발하며 2턴 침묵을 봉인합니다.`,
          ["F1: 6장 부적 포위", "F2: 1~2연 부적 폭발", "F3: 3~4연 선홍 결박", "F4: 5연 침묵 2턴 대봉인!", "F5: 황금 봉인 문양", "F6: 비단 매듭 조임", "F7: 부적 재 비산", "F8: 엄숙한 침묵"],
          `2D HD pixel art RPG 5-hit ofuda silence seal VFX sprite sheet, 8 frames 128x128px, ${motEn}, circling golden talismans detonating 5 times around one enemy to inflict 2-turn silence, additive pixel bloom`,
          `2D HD 도트 RPG 육합 봉인 5연 결박 스프라이트 시트, 8프레임 128x128px, ${motKo}, 포위 부적 5연속 폭발과 침묵 2턴 봉인, 가산 픽셀 블룸`,
          multiHitEvents([0.14, 0.26, 0.38, 0.50, 0.64], () => ["ef1"], (i, l) => l ? "침묵 -1,320!" : `-680`, { enemyTag: "침묵2T", enemyTagCls: "cc" })),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「정화의 방울·4연 음파」", "적 버프 제거 + 랜덤 적 48%×4회 정화 음파", 160, 8, 1080,
          `${motKo} 구도로 맑은 황금 신락 방울이 4연속 울려 적 버프를 뜯어내고 정화 타격을 내립니다.`,
          ["F1: 신락 방울 흔듦", "F2: 1~2연 정화 음파", "F3: 3~4연 버프 파쇄!", "F4: 선홍·금황 정화 폭발", "F5: 부정 기운 소멸", "F6: 맑은 백청 파문", "F7: 방울 잔광", "F8: 정화 완료"],
          `2D HD pixel art RPG 4-wave purification bell VFX sprite sheet, 8 frames 160x160px, ${motEn}, 4 golden kagura bell shockwaves stripping buffs and striking random enemies, additive pixel bloom`,
          `2D HD 도트 RPG 정화의 방울 4연 음파 스프라이트 시트, 8프레임 160x160px, ${motKo}, 4연속 방울 음파로 버프 제거와 정화 타격, 가산 픽셀 블룸`,
          multiHitEvents([0.16, 0.32, 0.48, 0.66], (i) => [ALL_E[i % 6]], (i, l) => l ? "정화 -1,040!" : `-620`, { enemyTag: "버프해제", enemyTagCls: "gold" })),
        ult: mkSkill("ult", "궁극기", "u", `「신역 결계·구천 빙결 9연 봉인」 · ${tag}`, "적 전체 35%×8회 속박·정화 연타 후 최종 180% 최고공 적 빙결 + 아군 받피감 -20%", 192, 12, 1740,
          `${motKo} 궁극 신역 대결계! 적 전체를 8연속 속박·정화 연타로 봉인한 뒤 2프레임 임팩트와 최종 180% 빙결 결계로 최고공 적을 얼리고 아군 받피감 -20%를 두릅니다.`,
          ["F1: " + `"봉인의 방울이여, 울려라!"`, "F2: 1~3연 신역 결계 전개", "F3: 4~6연 부적·비단 폭주", "F4: 7~8연 적 전체 속박 결박!", "F5: 백청 냉기 극한 집중", "F6: 2프레임 흑백 임팩트!", "F7: 최종 9타 180% 신역 대빙결!!", "F8: 최고공 적 완전 빙결!", "F9: 아군 전체 받피감 -20% 수호", "F10: 36부적·수정꽃 대폭풍", "F11: 백청 서리 잔광", "F12: 신역 봉인 완성"],
          `2D HD pixel art RPG ultimate 9-hit shrine barrier & ice freeze VFX sprite sheet, 12 frames 192x192px, ${motEn}, 8 sacred scarlet-gold sealing waves climaxing in an impact-frame 180% crystal ice freeze and team damage-reduction barrier, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 9연타 신역 빙결 결계 스프라이트 시트, 12프레임 192x192px, ${motKo}, 적 전체 8연속 속박·정화와 2프레임 임팩트 후 최종 180% 대빙결 및 아군 받피감 -20%, 가산 픽셀 블룸`,
          [
            ...multiHitEvents([0.12, 0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.68, 0.79], () => ALL_E, (i, l) => l ? "신역빙결 -3,620!!" : `봉인 -540`, { enemyTag: "속박+빙결", enemyTagCls: "cc" }),
            { at: 0.85, buffAllies: ALL_A, allyPop: "받피감 -20%!", shield: true, allyTag: "받피감20%", allyTagCls: "buff" },
          ]),
      };
    }

    // V1: 초대형 선홍 신사 도리이 강림 & 36장 금황 부적 폭풍
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-20, 0, 20].forEach((ox, i) => {
          const u = clamp01((t - i * 0.14) / 0.44);
          if (u > 0) M.ofuda(p, ex + ox * sc, lerp(ey + 85 * sc, ey, easeOutQuint(u)), 12 * sc, 20 * sc, c2, c1, c4, 1 - u * 0.7);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 6, 78 * sc, 42 * sc, t, sc, (ox, oy, a, al) => M.ofuda(p, ox, oy, 11 * sc, 19 * sc, c2, c1, c4, al), c1, c4, 1812);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.barrageRain(p, 24, t, W * 0.08, W * 0.92, o && o.soloSprite ? H * 0.2 : H * 0.10, o && o.soloSprite ? H * 0.8 : H * 0.34, 0, sc,
          (x, y) => M.ofuda(p, x, y, 10 * sc, 18 * sc, c2, c1, c4, 0.95),
          (tx, ty, u) => p.starFlare(tx, ty, 18 * sc * (1 - u), 18 * sc * (1 - u), c2, c4, 1 - u, 0.95), 1813);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 선홍 신사 도리이 강림 + 36장 금황 부적 회오리 폭풍 + 2프레임 임팩트 후 신역 대결계!
        const drop = easeOutQuint(clamp01(t / 0.42));
        M.toriiGate(p, cx, lerp(ey - 65 * sc, ey + 68 * sc, drop), 118 * sc, 126 * sc, c1, c2, c4, env);
        H.swirlStorm(p, cx, ey, 36, 148 * sc, t, sc, (x, y, a, al) => M.ofuda(p, x, y, 10 * sc, 18 * sc, c2, c1, c4, al), 1815);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) H.crackWeb(p, cx, ey + 24 * sc, 12, 165 * sc, (t - 0.75) / 0.25, c3, c1, c4, 1819, 1 - (t - 0.75) / 0.25);
        p.flushBloom(0.94);
      },
    };

    // V2: 황금 신락 방울 6겹 정화 음파 & 6줄기 선홍 비단 속박
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        [0.08, 0.32, 0.56].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.40);
          if (u > 0) M.ringPts(p, ex, ey, (16 + 44 * u) * sc, (16 + 44 * u) * sc, i % 2 ? c2 : c1, 1 - u, 28, 3, true, 0.92);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 5, t, sc, 92 * sc, c1, c2, c4, 1822);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        [0.10, 0.28, 0.46, 0.64].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.36);
          if (u > 0) M.ringPts(p, W * 0.5, ey, 140 * sc * easeOut(u), 56 * sc * easeOut(u), i % 2 ? c2 : c1, 1 - u, 40, 3.5, true, 0.92);
        });
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 6겹 황금 신락 방울 음파 + 6줄기 선홍 비단 띠 속박 + 2프레임 임팩트 후 정화 대폭발!
        [0.08, 0.20, 0.32, 0.44, 0.56, 0.68].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u > 0) M.ringPts(p, cx, ey, 152 * sc * easeOut(u), 74 * sc * easeOut(u), i % 2 ? c2 : c1, 1 - u, 44, 3.5, true, 0.92);
        });
        for (let s = 0; s < 6; s++) {
          for (let i = 0; i <= 50; i++) {
            const u = i / 50, x = lerp(0, W, u);
            const y = ey + (s - 2.5) * 24 * sc + Math.sin(u * Math.PI * 4 - t * 14 + s) * 14 * sc;
            p.rect(x - 2, y - 2, 5 * sc, 5 * sc, s % 2 ? c1 : c2, env * 0.9, true, 0.88);
          }
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) p.stretchedSparks({ cx, cy: ey, progress: (t - 0.75) / 0.25, count: 64, minSpd: 50 * sc, maxSpd: 190 * sc, colA: c1, colB: c2, colCore: c4, seed: 1829 });
        p.flushBloom(0.94);
      },
    };

    // V3: 초대형 6각 수정 빙결꽃 만개 & 72얼음 프리즘 폭발
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.prismShatter(p, ex, ey, 20, t, 58 * sc, sc, c1, c3, c4, 1831);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.crackWeb(p, ex, ey, 8, 88 * sc, t, c1, c3, c4, 1832, Math.sin(clamp01(t) * Math.PI));
        H.prismShatter(p, ex, ey, 32, t, 88 * sc, sc, c1, c2, c4, 1833);
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        [0.18, 0.40, 0.62, 0.84].forEach((fx, i) => {
          const u = clamp01((t - i * 0.12) / 0.48);
          if (u > 0) H.prismShatter(p, W * fx, ey, 16, u, 52 * sc, sc, c1, c3, c4, 1834 + i);
        });
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 6각 수정 빙결꽃 만개 + 6방위 얼음 가지 확장 → 2프레임 임팩트 → 72조각 수정 얼음 대파쇄!
        const r = 116 * sc * easeOutQuint(clamp01(t / 0.65));
        if (t < 0.78) {
          const fa = 1 - Math.max(0, t - 0.68) * 8;
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6 + t * 0.5;
            const x1 = cx + Math.cos(a) * r, y1 = ey + Math.sin(a) * r;
            p.line(cx, ey, x1, y1, c1, fa, 7 * sc, true, 0.92);
            p.line(cx, ey, x1, y1, c4, fa, 2.5 * sc, true, 1.0);
            const mx = lerp(cx, x1, 0.6), my = lerp(ey, y1, 0.6);
            p.line(mx, my, mx + Math.cos(a + 0.6) * r * 0.36, my + Math.sin(a + 0.6) * r * 0.36, c3, fa, 3, true, 0.9);
            p.line(mx, my, mx + Math.cos(a - 0.6) * r * 0.36, my + Math.sin(a - 0.6) * r * 0.36, c3, fa, 3, true, 0.9);
          }
          M.hexOutline(p, cx, ey, r * 0.62, c4, fa, 3.5);
          M.hexOutline(p, cx, ey, r * 0.96, c1, fa * 0.9, 2.5);
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.75) H.prismShatter(p, cx, ey, 72, (t - 0.75) / 0.25, 178 * sc, sc, c1, c3, c4, 1839);
        p.flushBloom(0.94);
      },
    };

    // V4: 4방위 신역 결계 기둥 & 사각 정화 금염 대결계
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.cascadeDetonations(p, [[ex - 18 * sc, ey], [ex + 18 * sc, ey - 8 * sc], [ex, ey + 10 * sc]], t, 28 * sc, c0, c1, c2, c3, c4, 1841);
        p.flushBloom(0.88);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.auraPillar(p, ex, ey + 34 * sc, 54 * sc, 118 * sc, t, sc, c1, c2, c4, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.9);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2, 3].map((i) => ({ t0: i * 0.13, dur: 0.30, x0: W * (0.14 + i * 0.24), y0: 0, x1a: W * (0.14 + i * 0.24), y1a: ey + 45 * sc, w: 16 })), t, sc, c1, c2, c4);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.24;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 4방위 초대형 신역 결계 기둥 강림 + 사각 금염 결계벽 + 8연 교차 정화 번개 → 2프레임 임팩트!
        const pts = [[0.12, 0.10], [0.88, 0.10], [0.88, 0.40], [0.12, 0.40]].map(([fx, fy]) => [W * fx, o && o.soloSprite ? H * (fy + 0.24) : H * fy]);
        const drop = easeOutQuint(clamp01(t / 0.40));
        pts.forEach(([px, py], i) => {
          p.rect(px - 8 * sc, py - 110 * sc * drop, 16 * sc, 120 * sc * drop, c1, env * 0.92, true, 0.9);
          p.starFlare(px, py - 110 * sc * drop, 20 * sc, 20 * sc, c2, c4, env, 0.98);
          const [nx, ny] = pts[(i + 1) % 4];
          p.line(px, py, nx, ny, c2, env * 0.95, 4, true, 0.92);
        });
        H.chainArc(p, [...pts, pts[0], [cx, ey]], clamp01(t / 0.78), 4 * sc, c1, c2, c4, 1845);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c1, c4, 1.0);
        if (t >= 0.74) H.auraPillar(p, cx, ey + 52 * sc, 134 * sc, 190 * sc, t, sc, c1, c2, c4, 1 - (t - 0.74) / 0.26);
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.harin = {
      v1: mkVer("v1", "V1 · 초대형 선홍 도리이 & 36장 금황 부적 폭풍", "v1 신사 도리이", "초대형 도리이 · 36부적 회오리", "초대형 선홍 신사 도리이가 강림하며 36장의 금황 부적 폭풍과 백청 빙결 균열을 일으키는 구도.", "#1B0C10", P1, makeHarinSkills("도리이 36부적", "colossal scarlet torii gate descending amid a 36-ofuda talisman tornado and ice cracks", "초대형 도리이와 36장 부적 폭풍"), R1),
      v2: mkVer("v2", "V2 · 신락 방울 6겹 음파 & 6줄기 선홍 비단 속박", "v2 방울 6비단", "6겹 방울 음파 · 6줄기 비단속박", "황금 신락 방울의 6겹 정화 음파와 6줄기 선홍 비단 띠가 적 진영을 칭칭 속박하는 구도.", "#1A0D14", P2, makeHarinSkills("방울 6비단 속박", "6 golden kagura bell shockwaves woven with 6 crimson silk binding sashes", "신락 방울 6겹 음파와 선홍 비단"), R2),
      v3: mkVer("v3", "V3 · 초대형 6각 수정 빙결꽃 & 72얼음 프리즘", "v3 72얼음 수정꽃", "6각 빙결 수정꽃 · 72프리즘 폭파", "거대한 6각 백청 수정 얼음꽃이 만개한 뒤 72조각 얼음 프리즘으로 산산이 폭발하는 구도.", "#091726", P3, makeHarinSkills("6각 72빙결꽃", "colossal 6-pointed ice crystal snowflake exploding into 72 freezing prism shards", "초대형 6각 수정 빙결꽃과 72파쇄"), R3),
      v4: mkVer("v4", "V4 · 4방위 신역 결계 기둥 & 사각 정화 금염", "v4 4방위 대결계", "4방위 선홍 기둥 · 사각 금염결계", "적 진영 4귀퉁이에 초대형 선홍 기둥이 꽂히며 사각 금염 결계벽과 번개 체인이 봉인하는 구도.", "#180B12", P4, makeHarinSkills("4방위 금염결계", "4 scarlet sanctuary pillars linked by golden flame walls and sealing lightning chains", "4방위 신역 기둥과 사각 금염 결계"), R4),
    };
  })();

  // =========================================================================
  // #19 하루 (haru) — 시간을 되감는 노트 (7연 시간 역행 대부활 개편!)
  // =========================================================================
  (function buildHaru() {
    const P1 = [
      { hex: "#20244A", name: "시간 밤하늘", role: "노트 표지" },
      { hex: "#C8A8FF", name: "되감기 라벤더", role: "48역방향 페이지" },
      { hex: "#88B8F7", name: "기억 스카이", role: "시간 나선" },
      { hex: "#E8C87A", name: "불가사리 골드", role: "시간 축·별빛" },
      { hex: "#FFFDF9", name: "원고지 순백", role: "부활 코어" },
    ];
    const P2 = [
      { hex: "#1A1336", name: "잉크 심야", role: "만년필 배경" },
      { hex: "#B994FF", name: "역류 라벤더", role: "64방울 역류 잉크" },
      { hex: "#7CE0FF", name: "시간 시안", role: "체력 복원 파동" },
      { hex: "#FFE08A", name: "펜촉 골드", role: "만년필 촉 섬광" },
      { hex: "#FFFFFF", name: "기억 순백", role: "잉크 코어" },
    ];
    const P3 = [
      { hex: "#121738", name: "시계판 남색", role: "문자판 배경" },
      { hex: "#F2CE74", name: "역회전 골드", role: "반시계 시계판" },
      { hex: "#C2A0FF", name: "윤회 라벤더", role: "역행 바늘 잔상" },
      { hex: "#82C8FF", name: "별빛 하늘", role: "톱니 프리즘" },
      { hex: "#FFFFFF", name: "초침 순백", role: "시계축 코어" },
    ];
    const P4 = [
      { hex: "#1C183B", name: "원고 밤빛", role: "원고지 외곽" },
      { hex: "#D6C4FF", name: "원고지 라벤더", role: "공중 원고지 격자" },
      { hex: "#FFE085", name: "재작성 골드", role: "다시 쓰이는 문장" },
      { hex: "#94D6FF", name: "부활 하늘빛", role: "아군 6인 부활기둥" },
      { hex: "#FFFFFF", name: "기적 순백", role: "부활 빛 코어" },
    ];

    function makeHaruSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "만년필 3연 필기", "단일 44%×3회 연보라 잉크 연참", 96, 6, 760,
          `${motKo} 스타일의 연보라·금빛 만년필 3연속 필기 참격으로 적을 베어냅니다.`,
          ["F1: 펜촉 점등", "F2: 1~2획 잉크 연참", "F3: 3획 불가사리 스파크", "F4: 종이 파편", "F5: 하늘빛 잔상", "F6: 잉크 소멸"],
          `2D HD pixel art RPG time-notebook 3-hit pen slash VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 pastel lavender-gold fountain pen slashes with starfish sparkles, additive pixel bloom`,
          `2D HD 도트 RPG 시간 노트 3연 필기 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 연보라 만년필 잉크 참격, 가산 픽셀 블룸`,
          multiHitEvents([0.18, 0.38, 0.58], () => ["ef1"], (i, l) => l ? "3획 -790!" : `-510`)),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「복습 노트·4연 기록」", "아군 전체 공+18%(2R) + 단일 45%×4회 복습 잉크 연타", 128, 8, 1020,
          `${motKo} 연출로 아군 전체에게 공+18% 복습 노트를 펼치고 단일 적에게 4연속 잉크 연타를 꽂습니다.`,
          ["F1: 복습 노트 개방", "F2: 아군 전체 공+18% 각인", "F3: 단일 적 1~2연 잉크타", "F4: 3~4연 금빛 필기 작렬!", "F5: 연보라 별빛 상승", "F6: 2R 버프 확정", "F7: 페이지 닫힘", "F8: 깔끔 마무리"],
          `2D HD pixel art RPG review buff & 4-hit ink VFX sprite sheet, 8 frames 128x128px, ${motEn}, team +18% lavender-gold notebook aura launching 4 rapid ink strikes at one enemy, additive pixel bloom`,
          `2D HD 도트 RPG 복습 노트 4연 기록 스프라이트 시트, 8프레임 128x128px, ${motKo}, 아군 전체 공+18%와 적 단일 4연속 잉크 타격, 가산 픽셀 블룸`,
          [{ at: 0.18, buffAllies: ALL_A, allyPop: "공격 +18%!", allyTag: "복습 2R", allyTagCls: "buff" }, ...multiHitEvents([0.28, 0.42, 0.56, 0.70], () => ["ef1"], (i, l) => l ? "복습 -940!" : `-580`)]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「되감기 노트·5연 시간 복원」", "최저 체력 아군 5연속 체력 역행 복원(최대 +50%)", 160, 8, 1080,
          `${motKo} 구도로 상처 입은 아군의 시간을 반시계로 5단계 되감아 2행동 전 체력으로 완벽 복원합니다.`,
          ["F1: 최저 체력 아군 시간 정지", "F2: 반시계 1~2차 체력 복원", "F3: 3~4차 상처 역행 소멸", "F4: 5차 체력 +50% 완전 복원!", "F5: 역류 잉크 상승", "F6: 황금 시계 링", "F7: 불가사리 별빛", "F8: 시간 정상화"],
          `2D HD pixel art RPG 5-step time rewind heal VFX sprite sheet, 8 frames 160x160px, ${motEn}, counter-clockwise spinning golden clock arc rewinding one ally's HP in 5 glowing pulses, additive pixel bloom`,
          `2D HD 도트 RPG 되감기 노트 5연 복원 스프라이트 시트, 8프레임 160x160px, ${motKo}, 최저 체력 아군 5단계 시간 역행 체력 복원, 가산 픽셀 블룸`,
          [{ at: 0.20, buffAllies: ["ab2"], allyPop: "+15% 역행", heal: true }, { at: 0.42, buffAllies: ["ab2"], allyPop: "+30% 역행", heal: true }, { at: 0.66, buffAllies: ["ab2"], allyPop: "+50% 복원!", heal: true, allyTag: "시간역행", allyTagCls: "heal" }]),
        ult: mkSkill("ult", "궁극기", "u", `「다시 쓰는 하루·7연 시간 역행 대부활」 · ${tag}`, "쓰러진 아군 전원 40% 부활 + 아군 전체 5연 치유 & 에너지 +30 + 적 전체 38%×3회 시간 침식", 192, 12, 1740,
          `${motKo} 궁극 시간 역행 대부활! 쓰러진 아군 전원을 되살리고 아군 전체 치유·에너지 +30을 채우며 적 전체에 3연속 시간 침식 충격을 가합니다.`,
          ["F1: " + `"시간이여, 되감겨라."`, "F2: 쓰러진 아군 전원 40% 부활!", "F3: 적 전체 1~2연 시간 침식", "F4: 아군 전체 릴레이 치유", "F5: 적 전체 3연 시간 파쇄!", "F6: 눈부신 백광 기적 섬광!", "F7: 아군 전원 에너지 +30 & 완치!", "F8: 48역페이지·64잉크역류 최고조", "F9: 6인 부활 황금 기둥", "F10: 불가사리 성광 확산", "F11: 새 페이지 안착", "F12: 다시 시작되는 하루"],
          `2D HD pixel art RPG ultimate mass-revive time-rewind VFX sprite sheet, 12 frames 192x192px, ${motEn}, breathtaking counter-clockwise time rewind resurrecting all fallen allies, recharging +30 energy, and blasting enemies 3 times with temporal waves, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 다시 쓰는 하루 대부활 스프라이트 시트, 12프레임 192x192px, ${motKo}, 쓰러진 아군 전원 40% 부활·전체 치유·에너지 +30과 적 전체 3연 시간 침식, 가산 픽셀 블룸`,
          [
            { at: 0.16, shake: "sm", buffAllies: ["af0", "ab2"], allyPop: "전원 부활 40%!", heal: true, allyTag: "재탄생", allyTagCls: "gold" },
            ...multiHitEvents([0.28, 0.44, 0.62], () => ALL_E, (i, l) => l ? "침식 -1,040!" : `-560`),
            { at: 0.78, shake: "sm", buffAllies: ALL_A, allyPop: "+30% · 에너지+30!", heal: true, allyTag: "다시쓰는하루", allyTagCls: "heal" },
          ]),
      };
    }

    // V1: 거대 시간 노트 & 48페이지 오른쪽→왼쪽 역방향 넘김
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        [-20, 0, 20].forEach((ox, i) => {
          const u = clamp01((t - i * 0.14) / 0.44);
          if (u > 0) M.flyingPage(p, lerp(ex + 65 * sc, ex - 65 * sc, u), ey + ox * sc, -u * 8, 14 * sc, c1, c3, Math.sin(u * Math.PI));
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        M.openBook(p, W * 0.5, o && o.soloSprite ? H * 0.72 : H * 0.74, 52 * sc, 34 * sc, c0, c2, c3, Math.sin(clamp01(t) * Math.PI));
        H.barrageRain(p, 14, t, ex - 45 * sc, ex + 45 * sc, ey - 25 * sc, ey + 25 * sc, 55, sc, (x, y) => M.flyingPage(p, x, y, -t * 10, 11 * sc, c1, c3, 0.95), (tx, ty, u) => p.starFlare(tx, ty, 16 * sc * (1 - u), 16 * sc * (1 - u), c3, c4, 1 - u, 0.95), 1912);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.78, ay = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.swirlStorm(p, ax, ay, 24, 65 * sc, t, sc, (x, y, a, al) => M.flyingPage(p, x, y, -a, 10 * sc, c2, c3, al), 1913);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.68;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 시간 노트 개방 + 48페이지 오른쪽→왼쪽 역방향 대넘김 + 최종 역행 백광 폭발!
        M.openBook(p, cx, cy + 16 * sc, 78 * sc * easeOut(clamp01(t * 2)), 54 * sc, c0, c2, c3, env);
        for (let i = 0; i < 48; i++) {
          const pu = (t * 1.65 + i / 48) % 1;
          const px = lerp(W * 0.95, W * 0.05, pu);
          const py = cy + 16 * sc - Math.sin(pu * Math.PI) * 145 * sc + (hash1(i * 19) - 0.5) * 60 * sc;
          M.flyingPage(p, px, py, -pu * 5, (9 + (i % 4) * 2) * sc, i % 2 ? c1 : c2, c3, Math.sin(pu * Math.PI) * env);
        }
        if (t >= 0.72) H.auraPillar(p, cx, H * 0.92, 134 * sc, H * 0.88, t, sc, c1, c3, c4, 1 - (t - 0.72) / 0.28);
        p.flushBloom(0.92);
      },
    };

    // V2: 64방울 만년필 잉크 중력 역류 & 연보라 성광 승천
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 3, t, sc, 48 * sc, 34 * sc, c0, c1, c2, c4, 1921);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        H.slashFlurry(p, ex, ey, 4, t, sc, 72 * sc, 48 * sc, c0, c1, c2, c4, 1922);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.78, ay = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        for (let i = 0; i < 28; i++) {
          const u = (t * 1.6 + hash1(i * 19.1)) % 1;
          const x = ax + (hash1(i * 31.3) - 0.5) * 65 * sc, y = lerp(ay + 36 * sc, ay - 65 * sc, easeIn(u));
          p.disc(x, y, 4 * sc, i % 2 ? c1 : c2, Math.sin(u * Math.PI) * env, true, 0.9);
        }
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 64방울 만년필 잉크 중력 역류 (바닥→하늘) + 3연 시간 침식 별빛 폭발!
        for (let i = 0; i < 64; i++) {
          const u = (t * 1.65 + hash1(i * 23.1)) % 1;
          const ix = W * (0.04 + hash1(i * 41.7) * 0.92) + Math.sin(u * 9 + i) * 12 * sc;
          const iy = lerp(H * 0.96, H * 0.08, easeIn(u));
          p.disc(ix, iy, (2.5 + (i % 4) * 1.4) * sc, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, Math.sin(u * Math.PI) * env, true, 0.9);
          p.line(ix, iy, ix, iy + 18 * sc, c4, Math.sin(u * Math.PI) * env * 0.65, 1.5, true, 0.88);
        }
        [0.24, 0.44, 0.66].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u > 0) p.starFlare(cx, o && o.soloSprite ? H * 0.48 : H * 0.24, 110 * sc * (1 - u), 36 * sc * (1 - u), i % 2 ? c2 : c3, c4, 1 - u, 1.0);
        });
        p.flushBloom(0.92);
      },
    };

    // V3: 초대형 반시계 고속 역회전 황금 시계판 & 톱니 붕괴
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 64 * sc, c1, c2, c4, 1931);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.orbitalStrike(p, ex, ey, 4, 72 * sc, 42 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 11 * sc, 11 * sc, c1, c4, al, 0.95), c2, c4, 1932);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.78, ay = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.ringPts(p, ax, ay, 42 * sc, 42 * sc, c1, env, 36, 3, true, 0.92);
        const a = -t * Math.PI * 7;
        p.line(ax, ay, ax + Math.cos(a) * 36 * sc, ay + Math.sin(a) * 36 * sc, c4, env, 3, true, 1.0);
        p.line(ax, ay, ax + Math.cos(a * 0.3) * 24 * sc, ay + Math.sin(a * 0.3) * 24 * sc, c2, env, 3.5, true, 0.92);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.5 : H * 0.52;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 12눈금 황금 시계판 고속 반시계 역회전 + 톱니 장미창 + 최종 시계 프리즘 폭발!
        const r = 114 * sc * easeOut(clamp01(t * 2));
        H.roseWindow(p, cx, cy, r, -t * 3.2, c2, c3, c1, c4, env * 0.9);
        const fA = -t * Math.PI * 9, sA = -t * Math.PI * 2.5;
        p.line(cx, cy, cx + Math.cos(fA) * r * 0.92, cy + Math.sin(fA) * r * 0.92, c4, env, 3.5, true, 1.0);
        p.line(cx, cy, cx + Math.cos(sA) * r * 0.60, cy + Math.sin(sA) * r * 0.60, c1, env, 4.5, true, 0.95);
        if (t >= 0.72) H.prismShatter(p, cx, cy, 60, (t - 0.72) / 0.28, 168 * sc, sc, c1, c2, c4, 1939);
        p.flushBloom(0.94);
      },
    };

    // V4: 공중 원고지 황금 재작성 & 아군 6인 전원 부활 빛기둥
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: i * 0.16, dur: 0.30, x0: ex - 60 * sc, y0: ey + (i - 1) * 16 * sc, x1a: ex + 60 * sc, y1a: ey + (i - 1) * 16 * sc, w: 8 })), t, sc, c1, c2, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.chainArc(p, [[W * 0.14, H * 0.74], [W * 0.5, H * 0.74], [W * 0.86, H * 0.74], [ex, ey]], t, 3 * sc, c1, c2, c4, 1942);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.78, ay = o && o.soloSprite ? H * 0.54 : H * 0.84;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.auraPillar(p, ax, ay + 24 * sc, 42 * sc, 118 * sc, t, sc, c1, c3, c4, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cy = o && o.soloSprite ? H * 0.52 : H * 0.64;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 공중 원고지 6줄 황금 문장 재작성 + 아군 3중 초대형 부활 빛기둥!
        for (let row = 0; row < 6; row++) {
          const ry = cy - 78 * sc + row * 28 * sc;
          p.line(W * 0.06, ry, W * 0.94, ry, c1, env * 0.58, 1.5, true, 0.75);
          const ww = W * 0.82 * easeOut(clamp01(t * 2.2 - row * 0.12));
          if (ww > 2) p.rect(W * 0.09, ry - 6 * sc, ww, 4.5 * sc, c2, env * 0.92, true, 0.92);
        }
        [0.18, 0.5, 0.82].forEach((fx) => H.auraPillar(p, W * fx, H * 0.94, 34 * sc, H * 0.88, t, sc, c1, c3, c4, env * 0.9));
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.haru = {
      v1: mkVer("v1", "V1 · 거대 시간 노트 & 48페이지 역방향 대넘김", "v1 48역페이지", "대형 노트 · 48페이지 역행 넘김", "거대한 시간 노트의 48장 페이지가 오른쪽에서 왼쪽으로 맹렬히 역방향 넘겨지며 부활시키는 구도.", "#111126", P1, makeHaruSkills("48역페이지", "giant open time notebook flipping 48 luminous pages backwards from right to left", "거대 시간 노트 48역방향 페이지"), R1),
      v2: mkVer("v2", "V2 · 64방울 만년필 잉크 중력 역류 & 기적 승천", "v2 64잉크 역류", "중력 역행 64잉크 · 성광 승천", "바닥에서 하늘로 거꾸로 솟구치는 64방울 만년필 잉크가 쓰러진 아군 전원을 되살리는 구도.", "#15102A", P2, makeHaruSkills("64잉크 중력역류", "64 pastel lavender-cyan fountain-pen ink droplets rising upwards in reverse gravity", "64방울 만년필 잉크 중력 역류"), R2),
      v3: mkVer("v3", "V3 · 반시계 고속 역회전 황금 시계 & 톱니 붕괴", "v3 반시계 시계판", "12눈금 황금 시계 · 60톱니 파쇄", "초대형 황금 시계판과 톱니가 반시계로 고속 역회전하다 60조각 프리즘으로 폭발하는 구도.", "#0F142C", P3, makeHaruSkills("반시계 톱니시계", "giant golden clockwork rose-window spinning counter-clockwise before shattering into 60 shards", "반시계 역회전 황금 시계와 톱니"), R3),
      v4: mkVer("v4", "V4 · 6줄 원고지 황금 재작성 & 3중 부활 빛기둥", "v4 원고지 대부활", "황금 문장 재작성 · 3중 부활기둥", "공중의 6줄 원고지에 황금 문장이 다시 쓰이며 아군 전역에 3중 부활 빛기둥이 강림하는 구도.", "#16152E", P4, makeHaruSkills("원고지 3중 부활", "6 floating manuscript lines rewritten in golden ink above 3 towering team resurrection pillars", "6줄 원고지 재작성과 3중 부활기둥"), R4),
    };
  })();

  // =========================================================================
  // #20 도아 (doa) — 골목 카페의 바리스타 (7연 바리스타 오버드라이브 개편!)
  // =========================================================================
  (function buildDoa() {
    const P1 = [
      { hex: "#2A160E", name: "로스팅 에스프레소", role: "커피잔 음영" },
      { hex: "#643B24", name: "딥 모카", role: "에스프레소 크레마" },
      { hex: "#EDAC52", name: "카라멜 골드", role: "황금 크레마 폭발" },
      { hex: "#FFE6C2", name: "스팀 밀크", role: "8줄기 향긋한 스팀" },
      { hex: "#FFFDF8", name: "라떼 순백", role: "스팀 코어" },
    ];
    const P2 = [
      { hex: "#2E1810", name: "카페 브라운", role: "라떼 컵 배경" },
      { hex: "#DB9246", name: "크레마 골드", role: "라떼 수면 링" },
      { hex: "#FFF6E8", name: "밀크폼 크림", role: "하트 라떼 아트" },
      { hex: "#FFA8BE", name: "온기 로즈", role: "회복 하트 파동" },
      { hex: "#FFFFFF", name: "거품 순백", role: "라떼 아트 코어" },
    ];
    const P3 = [
      { hex: "#241108", name: "다크 로스트", role: "56알 원두 본체" },
      { hex: "#A8602E", name: "미디엄 로스트", role: "원두 하이라이트" },
      { hex: "#F7BE5A", name: "포타필터 골드", role: "추출 황금 샷" },
      { hex: "#E6F6FF", name: "고압 스팀", role: "좌우 스팀 노즐" },
      { hex: "#FFFFFF", name: "스팀 순백", role: "노즐 코어" },
    ];
    const P4 = [
      { hex: "#29160C", name: "골목 카페 우드", role: "창가 배경" },
      { hex: "#FCC260", name: "햇살 골드", role: "7가닥 창가 햇살" },
      { hex: "#FFE2A6", name: "블렌드 크림", role: "3중 블렌드 오라" },
      { hex: "#A46234", name: "시그니처 모카", role: "바닥 커피 링" },
      { hex: "#FFFDF5", name: "오전 햇살 순백", role: "햇살 코어" },
    ];

    function makeDoaSkills(tag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "스팀 샷 3연 추출", "단일 42%×3회 크레마 샷 + 자신 에너지 +8", 96, 6, 760,
          `${motKo} 스타일의 뜨거운 3연발 에스프레소 크레마 샷과 도아 궁극기 에너지 +8을 채웁니다.`,
          ["F1: 포타필터 가압", "F2: 1~2연 크레마 샷", "F3: 3연 스팀 폭발", "F4: 커피 향 확산", "F5: 도아 에너지 +8", "F6: 따뜻한 잔광"],
          `2D HD pixel art RPG barista 3-shot espresso VFX sprite sheet, 6 frames 96x96px, ${motEn}, 3 rapid hot golden crema steam blasts hitting enemy while recharging barista energy, additive pixel bloom`,
          `2D HD 도트 RPG 바리스타 스팀 샷 3연 추출 스프라이트 시트, 6프레임 96x96px, ${motKo}, 3연속 크레마 스팀 샷과 자신 궁극기 에너지 +8, 가산 픽셀 블룸`,
          [...multiHitEvents([0.18, 0.36, 0.54], () => ["ef1"], (i, l) => l ? "크레마 -740!" : `-480`), { at: 0.68, buffAllies: ["hero"], allyPop: "에너지 +8", allyTag: "에너지+8", allyTagCls: "gold" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「더블 에스프레소·4연 가속」", "최고공 아군 즉시 추가 행동 1회 + 적 단일 40%×2회 스팀 견제", 128, 8, 980,
          `${motKo} 연출로 에이스 아군에게 진한 더블 에스프레소를 건네 즉시 추가 행동을 부여하고 적을 2회 스팀 견제합니다.`,
          ["F1: 더블 샷 추출", "F2: 에이스 아군 카페인 점화!", "F3: 즉시 추가 행동 1회 확정!", "F4: 적 단일 1~2연 스팀 견제", "F5: 카라멜 번개 가속 링", "F6: 원두 스파크 상승", "F7: 향기 스팀 확산", "F8: 추가 턴 돌입"],
          `2D HD pixel art RPG espresso extra-turn & 2-steam VFX sprite sheet, 8 frames 128x128px, ${motEn}, steaming golden espresso cup granting an ally immediate extra turn while blasting 2 hot steam jets at an enemy, additive pixel bloom`,
          `2D HD 도트 RPG 더블 에스프레소 4연 가속 스프라이트 시트, 8프레임 128x128px, ${motKo}, 최고공 아군 즉시 추가 행동 1회와 적 2연 스팀 견제, 가산 픽셀 블룸`,
          [{ at: 0.22, buffAllies: ["af0"], allyPop: "즉시 추가 행동!", allyTag: "추가턴!", allyTagCls: "gold" }, ...multiHitEvents([0.42, 0.64], () => ["ef1"], (i, l) => l ? "스팀 -680!" : `-480`)]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「라떼 아트·5연 온기 회복」", "아군 전체 5연속 회복(총 130%) + 랜덤 공/방/속 +25%", 160, 8, 1080,
          `${motKo} 구도로 아군 진영에 부드러운 우유 거품 하트 라떼 아트를 5단계로 그려 전체 회복과 +25% 버프를 선사합니다.`,
          ["F1: 스팀 밀크 주입", "F2: 1~2차 온기 회복", "F3: 순백 하트 라떼 아트 개화!", "F4: 3~4차 전체 회복", "F5: 5차 완치 + 랜덤 버프 +25%!", "F6: 포근한 우유 거품 상승", "F7: 카라멜 파문", "F8: 따뜻한 여운"],
          `2D HD pixel art RPG 5-pulse heart latte art heal VFX sprite sheet, 8 frames 160x160px, ${motEn}, creamy milk foam forming a glowing heart latte art healing all allies in 5 warm pulses with +25% buff, additive pixel bloom`,
          `2D HD 도트 RPG 라떼 아트 5연 회복 스프라이트 시트, 8프레임 160x160px, ${motKo}, 우유 거품 하트 라떼 아트로 아군 전체 5연 회복과 +25% 버프, 가산 픽셀 블룸`,
          [{ at: 0.20, buffAllies: ALL_A, allyPop: "+480", heal: true }, { at: 0.44, buffAllies: ALL_A, allyPop: "+540", heal: true }, { at: 0.68, buffAllies: ALL_A, allyPop: "+620 버프+25%!", heal: true, allyTag: "라떼버프2T", allyTagCls: "heal" }]),
        ult: mkSkill("ult", "궁극기", "u", `「시그니처 블렌드·7연 바리스타 오버드라이브」 · ${tag}`, "3라운드 바리스타 모드(아군 전체 공+15%) + 적 전체 36%×6회 스팀 연사 후 최종 150% 블렌드 폭발", 192, 12, 1720,
          `${motKo} 궁극 바리스타 오버드라이브! 3라운드 바리스타 모드를 켜며 적 전체에 6연속 고압 스팀·원두 연사와 최종 150% 시그니처 블렌드 폭발을 선사합니다.`,
          ["F1: " + `"바리스타 모드, 온!"`, "F2: 3R 바리스타 모드·공+15% 개방!", "F3: 적 전체 1~2연 스팀 연사", "F4: 적 전체 3~4연 크레마 폭주", "F5: 적 전체 5~6연 원두 회오리!", "F6: 2프레임 황금 스팀 임팩트!", "F7: 최종 7타 150% 시그니처 폭발!!", "F8: 56원두·8스팀·7햇살 최고조", "F9: 황금 커피 링 3중 확산", "F10: 하트 거품·원두 스파크", "F11: 포근한 카페 햇살", "F12: 3R 바리스타 모드 유지"],
          `2D HD pixel art RPG ultimate 7-hit barista overdrive VFX sprite sheet, 12 frames 192x192px, ${motEn}, entering 3-round Barista Mode with +15% team attack while blasting all enemies 6 times with golden espresso steam into a 150% signature blend explosion, heavy additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 7연타 바리스타 오버드라이브 스프라이트 시트, 12프레임 192x192px, ${motKo}, 3라운드 바리스타 모드 개방과 적 전체 6연속 스팀 연사 후 최종 150% 시그니처 블렌드 폭발, 가산 픽셀 블룸`,
          [
            { at: 0.14, buffAllies: ALL_A, allyPop: "바리스타 모드 ON!", allyTag: "공+15% 3R", allyTagCls: "gold" },
            ...multiHitEvents([0.22, 0.32, 0.42, 0.52, 0.62, 0.70, 0.80], () => ALL_E, (i, l) => l ? "블렌드 -2,980!!" : `스팀 -540`),
          ]),
      };
    }

    // V1: 초대형 에스프레소 잔 & 8줄기 황금 크레마 스팀 폭발
    const R1 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        H.cascadeDetonations(p, [[ex - 16 * sc, ey], [ex + 16 * sc, ey - 8 * sc], [ex, ey + 8 * sc]], t, 28 * sc, c0, c1, c2, c3, c4, 2011);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.teacup(p, ax, ay - 22 * sc, 20 * sc, 18 * sc, c1, c2, c3, c4, t, env);
        H.beamBarrage(p, [{ t0: 0.36, dur: 0.26, x0: ax, y0: ay, x1a: W * 0.5, y1a: o && o.soloSprite ? H * 0.2 : H * 0.28, w: 12 }, { t0: 0.58, dur: 0.26, x0: ax, y0: ay, x1a: W * 0.5, y1a: o && o.soloSprite ? H * 0.2 : H * 0.28, w: 14 }], t, sc, c2, c3, c4);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        [0.2, 0.5, 0.8].forEach((fx, i) => M.teacup(p, W * fx, ay, 18 * sc, 16 * sc, c1, c2, c3, c4, t + i, env));
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.56 : H * 0.62;
        const [c0, c1, c2, c3, c4] = P1.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 에스프레소 잔 + 8줄기 황금 크레마 스팀 기둥 대분출 + 2프레임 임팩트 후 크레마 폭발!
        M.teacup(p, cx, cy + 20 * sc, 62 * sc * easeOut(clamp01(t * 2)), 48 * sc, c1, c2, c3, c4, t, env);
        for (let s = 0; s < 8; s++) {
          const bx = cx + (s - 3.5) * 24 * sc;
          for (let i = 0; i < 24; i++) {
            const u = i / 23;
            p.disc(bx + Math.sin(u * 7 - t * 16 + s) * 11 * sc, cy - 14 * sc - u * 165 * sc * easeOut(t), Math.max(1.5, (5.5 - u * 3) * sc), i % 3 === 0 ? c4 : i % 2 ? c3 : c2, (1 - u * 0.65) * env, true, 0.88);
          }
        }
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, o && o.soloSprite ? H * 0.44 : H * 0.24, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) p.organicBurst({ cx, cy: o && o.soloSprite ? H * 0.44 : H * 0.24, progress: (t - 0.75) / 0.25, scale: 112 * sc, clusters: 14, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 2019 });
        p.flushBloom(0.92);
      },
    };

    // V2: 초대형 커피 수면 우유 거품 하트 라떼 아트 개화
    const R2 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        [0.10, 0.34, 0.58].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.38);
          if (u > 0) M.pixelHeart(p, ex + (i - 1) * 18 * sc, ey - u * 18 * sc, 16 * sc, i % 2 ? c3 : c2, c4, 1 - u);
        });
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.pixelHeart(p, ax, ay, 34 * sc * easeOut(t), c3, c4, env);
        p.stretchedSparks({ cx: ax, cy: ay, progress: t, count: 32, minSpd: 26 * sc, maxSpd: 95 * sc, colA: c1, colB: c3, colCore: c4, seed: 2022 });
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.52 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        M.ringPts(p, cx, ay, 118 * sc * easeOut(t), 46 * sc * easeOut(t), c1, env, 48, 3.5, true, 0.9);
        M.pixelHeart(p, cx, ay - 6 * sc, 42 * sc * easeOut(clamp01(t * 1.8)), c2, c4, env);
        p.flushBloom(0.9);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.5 : H * 0.48;
        const [c0, c1, c2, c3, c4] = P2.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 초대형 라떼 수면 원반 + 3중 우유 거품 하트 라떼 아트 개화 + 6겹 크레마 파문!
        const r = 114 * sc * easeOut(clamp01(t * 1.9));
        p.disc(cx, cy, r * 0.95, c0, env * 0.72, false, 0.1);
        M.ringPts(p, cx, cy, r, r, c1, env, 52, 4.5, true, 0.92);
        M.ringPts(p, cx, cy, r * 0.76, r * 0.76, c2, env * 0.88, 44, 2.5, true, 0.88);
        M.pixelHeart(p, cx, cy - 8 * sc, 62 * sc * easeOutQuint(clamp01(t * 1.6)), c2, c4, env);
        M.pixelHeart(p, cx, cy - 8 * sc, 36 * sc * easeOutQuint(clamp01(t * 1.6)), c3, c4, env);
        [0.18, 0.36, 0.54, 0.72].forEach((t0, i) => {
          const u = clamp01((t - t0) / 0.34);
          if (u > 0) M.ringPts(p, cx, cy, (40 + 115 * easeOut(u)) * sc, (40 + 115 * easeOut(u)) * sc, i % 2 ? c3 : c1, 1 - u, 40, 3, true, 0.92);
        });
        p.flushBloom(0.92);
      },
    };

    // V3: 56알 볶은 원두 회오리 & 고압 스팀 노즐 교차 분사
    const R3 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.pierceCrossFlurry(p, ex, ey, 3, t, sc, 64 * sc, c2, c3, c4, 2031);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.swirlStorm(p, ax, ay, 24, 68 * sc, t, sc, (x, y, a, al) => { p.disc(x, y, 4 * sc, c0, al, false, 0); p.rect(x - 1, y - 3 * sc, 2, 6 * sc, c2, al, true, 0.9); }, 2032);
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        H.beamBarrage(p, [{ t0: 0.08, dur: 0.42, x0: 0, y0: ay + 30 * sc, x1a: W, y1a: ay - 26 * sc, w: 18 }, { t0: 0.36, dur: 0.44, x0: W, y0: ay + 30 * sc, x1a: 0, y1a: ay - 26 * sc, w: 18 }], t, sc, c2, c3, c4);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ey = o && o.soloSprite ? H * 0.48 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P3.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 56알 볶은 원두 초고속 회오리 + 6연 좌우 고압 스팀 노즐 교차 분사 + 2프레임 임팩트!
        for (let i = 0; i < 56; i++) {
          const a = (i / 56) * Math.PI * 2 + t * 8, r = (24 + (i % 6) * 20) * sc * easeOut(t);
          const bx = cx + Math.cos(a) * r, by = ey + Math.sin(a) * r * 0.58;
          p.disc(bx, by, 4.5 * sc, c0, env * 0.95, false, 0.1);
          p.rect(bx - 1, by - 3 * sc, 2, 6 * sc, c2, env, true, 0.9);
        }
        H.beamBarrage(p, [0, 1, 2, 3, 4, 5].map((i) => ({ t0: 0.10 + i * 0.10, dur: 0.26, x0: i % 2 === 0 ? 0 : W, y0: ey + 60 * sc, x1a: i % 2 === 0 ? W : 0, y1a: ey - 45 * sc + (i % 3) * 18 * sc, w: 18 })), t, sc, c2, c3, c4);
        if (t >= 0.74 && t < 0.80) p.impactFrame(cx, ey, t < 0.77 ? 0 : 1, c2, c4, 1.0);
        if (t >= 0.75) p.stretchedSparks({ cx, cy: ey, progress: (t - 0.75) / 0.25, count: 64, minSpd: 50 * sc, maxSpd: 190 * sc, colA: c2, colB: c3, colCore: c4, seed: 2039 });
        p.flushBloom(0.94);
      },
    };

    // V4: 골목 카페 창가 7줄기 오전 햇살 & 3중 시그니처 오라
    const R4 = {
      basic(p, W, H, t, o) {
        const sc = W / 300, ex = W * 0.5, ey = o && o.soloSprite ? H * 0.44 : H * 0.28;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.beamBarrage(p, [0, 1, 2].map((i) => ({ t0: i * 0.16, dur: 0.30, x0: W * (0.1 + i * 0.25), y0: 0, x1a: ex, y1a: ey, w: 12 })), t, sc, c1, c2, c4);
        p.flushBloom(0.86);
      },
      skill1(p, W, H, t, o) {
        const sc = W / 300, ax = o && o.soloSprite ? W * 0.5 : W * 0.22, ay = o && o.soloSprite ? H * 0.54 : H * 0.66;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.auraPillar(p, ax, ay + 24 * sc, 44 * sc, 125 * sc, t, sc, c1, c2, c4, Math.sin(clamp01(t) * Math.PI));
        p.flushBloom(0.88);
      },
      skill2(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, ay = o && o.soloSprite ? H * 0.54 : H * 0.74;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        H.orbitalStrike(p, cx, ay, 5, 108 * sc, 38 * sc, t, sc, (ox, oy, a, al) => p.starFlare(ox, oy, 12 * sc, 12 * sc, c1, c4, al, 0.95), c2, c4, 2043);
        p.flushBloom(0.88);
      },
      ult(p, W, H, t, o) {
        const sc = W / 300, cx = W * 0.5, cy = o && o.soloSprite ? H * 0.52 : H * 0.56;
        const [c0, c1, c2, c3, c4] = P4.map((x) => x.hex);
        const env = Math.sin(clamp01(t) * Math.PI);
        // 7줄기 따뜻한 골목 카페 창가 햇살 대각선 + 3중 시그니처 블렌드 황금 링 + 최종 황금 햇살 오라 기둥!
        for (let i = 0; i < 7; i++) {
          const sx = W * (0.02 + i * 0.13);
          p.line(sx, 0, sx + 145 * sc, H * 0.94, i % 2 ? c1 : c2, env * 0.44, 22 * sc, true, 0.88);
        }
        for (let k = 0; k < 3; k++) {
          const rad = (54 + k * 36) * sc * easeOut(clamp01(t * 1.9 - k * 0.1));
          M.ringPts(p, cx, cy, rad, rad * 0.38, k === 0 ? c4 : k === 1 ? c1 : c2, env, 48, 3.5, true, 0.92);
        }
        if (t >= 0.72) H.auraPillar(p, cx, H * 0.92, 134 * sc, H * 0.88, t, sc, c1, c2, c4, 1 - (t - 0.72) / 0.28);
        p.flushBloom(0.94);
      },
    };

    window.CHAR_VFX_REGISTRY.doa = {
      v1: mkVer("v1", "V1 · 초대형 에스프레소 잔 & 8줄기 크레마 스팀 폭발", "v1 8스팀 폭발", "거대 커피잔 · 8줄기 황금 스팀", "초대형 에스프레소 잔에서 8줄기 황금 크레마 스팀 기둥이 분출하며 바리스타 모드를 켜는 구도.", "#1C100B", P1, makeDoaSkills("8줄기 크레마 스팀", "giant steaming espresso cup erupting with 8 winding golden crema steam columns", "초대형 커피잔과 8줄기 크레마 스팀"), R1),
      v2: mkVer("v2", "V2 · 초대형 라떼 수면 하트 아트 & 6겹 크레마 파문", "v2 하트 라떼아트", "거대 라떼 수면 · 순백 2중 하트", "거대한 커피잔 수면 위로 순백·로즈 2중 우유 거품 하트 라떼 아트와 6겹 파문이 피어나는 구도.", "#20130E", P2, makeDoaSkills("하트 라떼아트", "giant latte cup blooming with a luminous double milk-foam heart and 6 crema ripples", "거대 하트 라떼 아트와 6겹 파문"), R2),
      v3: mkVer("v3", "V3 · 56알 볶은 원두 회오리 & 6연 고압 스팀 노즐", "v3 56원두 스팀샷", "56원두 회오리 · 6연 교차 스팀포", "56알의 볶은 원두가 초고속 회오리를 그리며 좌우 6연 고압 스팀 노즐이 교차 분사되는 구도.", "#1A0E0A", P3, makeDoaSkills("56원두 6연 스팀샷", "56 swirling roasted coffee beans hit by 6 criss-crossing high-pressure white steam jets", "56알 원두 회오리와 6연 스팀 노즐"), R3),
      v4: mkVer("v4", "V4 · 골목 카페 창가 7줄기 오전 햇살 & 3중 블렌드 오라", "v4 카페 7햇살", "7줄기 창가 햇살 · 3중 블렌드링", "따뜻한 골목 카페 창가 햇살 7줄기가 대각선으로 쏟아지며 3중 시그니처 블렌드 오라가 켜지는 구도.", "#24160E", P4, makeDoaSkills("카페 7햇살 오라", "7 warm diagonal cafe window sunbeams illuminating 3 golden Signature Blend mode rings", "골목 카페 창가 7햇살과 3중 오라"), R4),
    };
  })();
})();
