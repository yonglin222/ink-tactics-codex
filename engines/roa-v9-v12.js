(function () {
  // #02 로아 (ROA) — 기존 스킬 틀(닻/대포/깃발) 완전 탈피!
  // 해적 선장 컨셉은 유지하되 스킬 설계·액션·이펙트를 100% 처음부터 새로 만든 4가지 완전 신작 키트 (v9~v12, 16종)
  // * 고정 부정 프롬프트 없음 / "호박" 단어 없음

  const baseV1 = window.ROA_VFX_VERSIONS && window.ROA_VFX_VERSIONS.v1;
  if (!baseV1) return;
  const createPainter = baseV1.createPainter;

  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp01(t); return t * t * t; }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function fillTri(p, x0, y0, x1, y1, x2, y2, color, alpha) {
    if (alpha <= 0.02) return;
    const minY = Math.floor(Math.min(y0, y1, y2));
    const maxY = Math.ceil(Math.max(y0, y1, y2));
    const minX = Math.floor(Math.min(x0, x1, x2));
    const maxX = Math.ceil(Math.max(x0, x1, x2));
    const denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y0 - y2)) / denom;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y0 - y2)) / denom;
        const c = 1 - a - b;
        if (a >= 0 && b >= 0 && c >= 0) p.px(x, y, color, alpha);
      }
    }
  }

  // 공용: 상어 이빨 줄 (위/아래 아가리용)
  function drawSharkJaw(p, cx, yBase, halfW, dir, count, toothH, colOut, colGum, colTooth, colCore, alpha) {
    if (alpha <= 0.02) return;
    // 잇몸 곡선 아치
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0~1
      const x = cx - halfW + halfW * 2 * u;
      const arch = Math.sin(u * Math.PI) * (toothH * 0.7);
      const y = yBase - dir * arch;
      p.rect(x - 1, y - (dir > 0 ? 5 : 0), 4, 6, colOut, alpha);
      p.rect(x, y - (dir > 0 ? 4 : 0), 3, 4, colGum, alpha);
    }
    // 뾰족한 삼각 상어 이빨들
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const tx = cx - halfW * 0.88 + halfW * 1.76 * u;
      const arch = Math.sin(u * Math.PI) * (toothH * 0.65);
      const baseY = yBase - dir * arch;
      const w = (halfW * 1.4) / count;
      const h = toothH * (0.65 + Math.sin(u * Math.PI) * 0.5);
      const tipY = baseY + dir * h;
      fillTri(p, tx - w * 0.55, baseY, tx + w * 0.55, baseY, tx, tipY + dir * 1, colOut, alpha);
      fillTri(p, tx - w * 0.42, baseY, tx + w * 0.42, baseY, tx, tipY, colTooth, alpha);
      p.line(tx, baseY, tx, tipY, colCore, alpha, 1);
    }
  }

  // =========================================================================
  // 🦈 VERSION 9: 메갈로돈 백상아리 선장 (Megalodon Shark Corsair)
  // =========================================================================
  const PAL_V9 = [
    { key: "core",  name: "상어이빨 순백", hex: "#F7FFFF", role: "이빨 · 포말 섬광" },
    { key: "aqua",  name: "백상아리 아쿠아", hex: "#74F0EC", role: "등지느러미 빛 · 물보라" },
    { key: "teal",  name: "포식 청록", hex: "#1AA3B0", role: "상어 외피 · 해류" },
    { key: "deep",  name: "심해 블루", hex: "#174B7A", role: "상어 등 · 그림자" },
    { key: "crim",  name: "피의 진홍", hex: "#E02840", role: "잇몸 · 출혈 소용돌이" },
    { key: "gold",  name: "선장 황금", hex: "#F5C249", role: "갈고리 섬광 · 이빨빛" },
    { key: "out",   name: "심해 먹흑", hex: "#091522", role: "선명한 외곽선" },
    { key: "bg",    name: "심해 암흑", hex: "#070E18", role: "배경 암전" },
  ];
  const C9 = Object.fromEntries(PAL_V9.map((x) => [x.key, x.hex]));

  const V9_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 신설계", slotCls: "basic",
      name: "「상어이빨 물어뜯기」",
      effect: "단일 115% + 출혈 1중첩 + 자신 반격 1회",
      size: 64, frames: 6, duration: 920,
      intent: "[새 스킬 설계] 적 위·아래에서 날카로운 청록·순백 백상아리 턱 이빨이 쩍! 벌어졌다가 쾅! 맞물려 물어뜯는 강렬한 포식 타격!",
      frameDescs: [
        "F1: 적 위·아래로 거대한 백상아리 이빨 턱 실루엣이 쩍 벌어짐",
        "F2: 상하 상어 턱이 맹렬한 속도로 적을 향해 맞물려 내려옴!",
        "F3: 쾅!! 이빨이 완전히 맞물리며 순백·진홍 포식 섬광 폭발!",
        "F4: 물린 지점에서 진홍·아쿠아 물보라와 출혈 스파크 비산",
        "F5: 턱 자국이 사라지며 로아 주위에 청록 포식자 반격 링 점등",
        "F6: 물방울 잔광만 남기고 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG shark-pirate bite attack VFX sprite sheet, 6 horizontal frames (64x64px each), 'Great White Shark Jaw Crunch': jagged luminous aqua-and-white spectral shark jaws (#74F0EC, #F7FFFF) with crimson gums (#E02840) opening wide above and below the target then snapping shut violently in a blinding crunch flash with crimson-aqua spray droplets, bold arcade pixel art on deep sea background (#070E18)",
      promptKo:
        "2D 픽셀 아트 RPG 상어 해적 물기 공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), '상어이빨 물어뜯기': 적 위아래로 벌어진 아쿠아·순백(#74F0EC·#F7FFFF) 상어 턱 이빨과 진홍 잇몸(#E02840)이 맹렬히 맞물려 쾅! 물어뜯는 임팩트 섬광과 물보라 비산, 배경(#070E18)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · 신설계", slotCls: "s1",
      name: "「등지느러미 급습」",
      effect: "적 앞줄 전체 135% + 도발 1행동 + 방어 +20%",
      size: 96, frames: 8, duration: 1320,
      intent: "[새 스킬 설계] 닻 대신, 전장 가로를 찢으며 돌진하는 3개의 거대 청록 상어 등지느러미(Shark Fin)가 적 앞줄 전체를 고속 횡단 절단하고 포말 장벽을 세움!",
      frameDescs: [
        "F1: 화면 좌측 끝에서 수면을 가르는 3개의 상어 등지느러미 출현",
        "F2: 3개 등지느러미가 흰 파도 거품을 일으키며 고속 횡단 돌진!",
        "F3: 적 앞줄 1번→2번→3번을 차례로 베고 지나가며 진홍·순백 절단 섬광",
        "F4: 지나간 자리에 거대한 청록 수직 물보라 커튼 3줄기 치솟음",
        "F5: 적 앞줄 전체에 진홍 상어 이빨 도발 표식 각인",
        "F6: 로아 주위에 회전하는 상어 지느러미 수막 방패(+20%) 전개",
        "F7: 물보라와 횡단 궤적이 포말 디더링으로 흩어짐",
        "F8: 수면 물방울 잔광과 함께 마무리",
      ],
      promptEn:
        "2D pixel art RPG shark-fin rush VFX sprite sheet, 8 horizontal frames (96x96px each), 'Triple Shark-Fin Frontline Slice': three razor-sharp glowing turquoise shark dorsal fins (#1AA3B0, #74F0EC) cutting rapidly left-to-right across the enemy frontline leaving frothy white wakes, tall upward water-slash plumes, and crimson bite-mark taunt seals, dynamic pixel art on deep sea background (#070E18)",
      promptKo:
        "2D 픽셀 아트 RPG 상어 지느러미 돌진 VFX 스프라이트 시트, 가로 8프레임(96×96px), '등지느러미 급습': 수면을 찢으며 좌→우로 고속 횡단하는 3개의 날카로운 청록 상어 등지느러미(#1AA3B0·#74F0EC)와 순백 물보라 절단, 적 앞줄 진홍 도발 표식, 배경(#070E18)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 신설계", slotCls: "s2",
      name: "「피의 바다 소용돌이」",
      effect: "적 전체 125% + 방어력 감소 -20%(2행동)",
      size: 96, frames: 8, duration: 1460,
      intent: "[새 스킬 설계] 적 진형 전체를 거대한 진홍·청록 '피의 바다 소용돌이(Blood-Sea Maelstrom)'로 빨아들이며, 회전하는 6개의 상어 지느러미가 중앙을 향해 쥐어짜는 광역 포식기!",
      frameDescs: [
        "F1: 적 진형 한가운데 검붉은 심해 소용돌이 중심 개방",
        "F2: 진홍·청록 해류가 소용돌이치며 외곽에서 중앙으로 급속 회전",
        "F3: 소용돌이 둘레를 따라 6개의 빛나는 상어 등지느러미가 고속 선회!",
        "F4: 회전 반경이 중앙으로 확 조여들며 적 전체를 압착!",
        "F5: 중앙 압축 대폭발! 순백·진홍·아쿠아 원형 충격파 & 출혈 스파크",
        "F6: 적 전체에 방어 파괴 진홍 균열 & 포말 파동 확산",
        "F7: 소용돌이가 서서히 풀리며 바다 거품으로 흩어짐",
        "F8: 붉은 물방울 몇 점 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG blood-sea whirlpool VFX sprite sheet, 8 horizontal frames (96x96px each), 'Blood-Sea Shark Maelstrom': swirling crimson and deep-teal ocean vortex (#E02840, #1AA3B0) pulling inward across the enemy formation with six circling glowing shark fins tightening toward the center before erupting in a sharp white-crimson pressure burst, dramatic pixel art on deep sea background (#070E18)",
      promptKo:
        "2D 픽셀 아트 RPG 소용돌이 광역기 VFX 스프라이트 시트, 가로 8프레임(96×96px), '피의 바다 소용돌이': 진홍(#E02840)과 청록(#1AA3B0) 심해 소용돌이 둘레를 6개의 상어 등지느러미가 고속 선회하며 중앙으로 급속 압착 후 순백·진홍 대폭발, 배경(#070E18)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v9 메갈로돈", slotCls: "ult",
      name: "「메갈로돈 강림 · 대해의 포식자」",
      effect: "적 전체 210% + 출혈 2중첩 + 자신 반격 3회 & 공격 +25%",
      size: 128, frames: 12, duration: 3300,
      intent: "[완전 신작 궁극기!] 깃발 대신, 심해가 열리며 화면 전체를 집어삼키는 초대형 픽셀 백상아리(메갈로돈)의 거대 아가리가 위·아래로 쩍! 벌어졌다가 2프레임 칠흑+순백 충격과 함께 쾅!! 물어 닫으며 전장을 뒤흔드는 압도적 괴수 궁극기!",
      frameDescs: [
        "F1: 심해 밤바다 암전 속 거대한 청록 수압 파동이 중앙에서 울림",
        "F2: 전장 상단과 하단에서 초대형 메갈로돈의 위·아래 거대 아가리 출현!",
        "F3: 16개의 거대한 순백 상어 이빨과 진홍 잇몸이 화면 끝까지 쩍 벌어짐",
        "F4: 메갈로돈 눈빛(황금 섬광) 번쩍! 상하 아가리가 적 전장을 덮치며 급강하!",
        "F5: 쾅!! 2프레임 칠흑+순백·진홍 대충돌 임팩트! 화면 전체를 물어 닫음!",
        "F6: 물린 중앙선에서 좌우로 터져 나가는 초대형 아쿠아·진홍 해수 대폭발!",
        "F7: 36개의 순백 포말과 진홍 핏빛 스파크가 전장 사방으로 폭발 비산",
        "F8: 상어 이빨 자국 잔상이 전장 중앙에 거대한 X자 흉터처럼 타오름",
        "F9: 아군 진형 위로 황금·청록 포식자 광폭화 오라 상승",
        "F10: 로아 주위에 3개의 회전 상어 이빨 반격륜(반격 3회) 점화",
        "F11: 메갈로돈 아가리 잔상과 해수가 Bayer 디더링으로 심해 승화",
        "F12: 차가운 아쿠아 물거품 몇 점 남기고 압도적으로 마무리",
      ],
      promptEn:
        "2D pixel art RPG colossal shark ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Megalodon Abyssal Devour': deep midnight ocean darkening as colossal upper and lower spectral Megalodon shark jaws with 16 razor-sharp pure-white teeth (#F7FFFF), crimson gums (#E02840), and glowing aqua-teal silhouette (#1AA3B0, #74F0EC) open across the entire vertical frame, snapping shut with a blinding 2-frame inverted black-and-white crunch flash, blasting massive horizontal seafoam and crimson shockwaves outward, heroic ferocious pixel art on dark sea background (#070E18)",
      promptKo:
        "2D 픽셀 아트 RPG 초대형 백상아리 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '메갈로돈 강림 · 대해의 포식자': 심해 암전 속 화면 상하 끝까지 쩍 벌어지는 초대형 메갈로돈 백상아리 아가리(16개 순백 이빨·진홍 잇몸·청록 윤곽), 황금 안광 번쩍임 직후 2프레임 칠흑+순백 대충돌 임팩트로 전장 전체를 쾅 물어 닫으며 초대형 해수·진홍 충격파 폭발, 배경(#070E18)",
    },
  };

  function renderV9Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const tx = solo ? W * 0.52 : W * 0.50;
    const ty = solo ? H * 0.44 : H * 0.35;
    const sy = solo ? H * 0.78 : H * 0.68;

    if (t < 0.68) {
      const openK = t < 0.24 ? easeOut(t / 0.24) : 1;
      const snapK = t < 0.28 ? 0 : easeIn(clamp01((t - 0.28) / 0.14));
      const a = t < 0.48 ? 1 : 1 - (t - 0.48) / 0.20;
      const gap = (solo ? 18 : 26) * (0.3 + openK * 0.7) * (1 - snapK * 0.88);
      const hw = (solo ? 22 : 30) * openK;
      drawSharkJaw(p, tx, ty - gap, hw, 1, 5, solo ? 9 : 13, C9.out, C9.crim, C9.aqua, C9.core, a);
      drawSharkJaw(p, tx, ty + gap, hw, -1, 5, solo ? 9 : 13, C9.out, C9.crim, C9.aqua, C9.core, a);
      if (t >= 0.40) {
        const bk = clamp01((t - 0.40) / 0.28);
        p.star4(tx, ty, (solo ? 16 : 24) * (1 - bk), C9.crim, C9.core, 1 - bk);
        p.line(tx - hw, ty, tx + hw, ty, C9.core, 1 - bk, 2);
      }
    }
    if (t >= 0.50) {
      const rk = easeOut(clamp01((t - 0.50) / 0.28));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      p.ring(W * 0.50, sy, (solo ? 15 : 22) * rk, (solo ? 10 : 15) * rk, C9.aqua, a, 2);
    }
  }

  function renderV9Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const yBase = solo ? H * 0.48 : H * 0.35;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    // 3개의 상어 등지느러미 좌 → 우 고속 횡단!
    const fins = [
      { dy: -10, delay: 0.00, s: 1.0 },
      { dy:   4, delay: 0.08, s: 1.15 },
      { dy:  14, delay: 0.16, s: 0.9 },
    ];
    fins.forEach((f) => {
      const fk = clamp01((t - f.delay) / 0.46);
      if (fk <= 0 || fk >= 1) return;
      const fx = -16 + (W + 32) * easeInOut(fk);
      const fy = yBase + f.dy;
      const sz = (solo ? 12 : 17) * f.s;
      // 등지느러미 삼각 실루엣
      fillTri(p, fx - sz, fy, fx + sz * 0.4, fy, fx - sz * 0.3, fy - sz * 1.1, C9.out, fade);
      fillTri(p, fx - sz * 0.8, fy, fx + sz * 0.25, fy, fx - sz * 0.25, fy - sz * 0.95, C9.teal, fade);
      p.line(fx + sz * 0.25, fy, fx - sz * 0.25, fy - sz * 0.95, C9.core, fade, 2);
      // 뒤따르는 거품 항적
      p.line(Math.max(0, fx - sz * 3.2), fy, fx - sz * 0.5, fy, C9.aqua, fade * 0.85, 3);
      p.line(Math.max(0, fx - sz * 2.2), fy - 1, fx - sz * 0.5, fy - 1, C9.core, fade, 1);
    });
    // 지나간 적 앞줄 물보라 커튼 + 진홍 이빨 표식
    if (t >= 0.26) {
      const sk = easeOut(clamp01((t - 0.26) / 0.28));
      const xs = solo ? [W * 0.25, W * 0.50, W * 0.75] : [W * 0.21, W * 0.50, W * 0.79];
      xs.forEach((ex, i) => {
        if (t < 0.26 + i * 0.08) return;
        const h = (solo ? 24 : 36) * sk * fade;
        p.rect(ex - 4, yBase - h, 8, h, C9.aqua, fade * 0.55);
        p.star4(ex, yBase - 4, 8 * fade, C9.crim, C9.core, fade);
      });
    }
  }

  function renderV9Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const cy = solo ? H * 0.50 : H * 0.26;
    const fade = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;

    // 0 ~ 0.62: 피의 바다 소용돌이 + 6개 등지느러미 수축 선회
    const shrink = t < 0.58 ? 1 - easeIn(t / 0.58) * 0.72 : 0.28;
    const maxR = (solo ? W * 0.44 : W * 0.46) * shrink;
    if (t < 0.66) {
      for (let r = 0; r < 3; r++) {
        p.ring(cx, cy, maxR * (1 - r * 0.28), maxR * 0.52 * (1 - r * 0.28), r === 1 ? C9.crim : C9.teal, fade * 0.85, 2);
      }
      for (let i = 0; i < 6; i++) {
        const a = t * 8.5 + (i * Math.PI * 2) / 6;
        const fx = cx + Math.cos(a) * maxR;
        const fy = cy + Math.sin(a) * maxR * 0.52;
        fillTri(p, fx - 5, fy, fx + 5, fy, fx, fy - 9, i % 2 ? C9.aqua : C9.crim, fade);
      }
    }
    // 0.56 ~ 1.0: 중앙 압축 대폭발!
    if (t >= 0.56) {
      const bk = clamp01((t - 0.56) / 0.44);
      const ba = 1 - bk;
      const R = (solo ? W * 0.46 : W * 0.50) * easeOut(bk);
      p.ring(cx, cy, R, R * 0.56, C9.crim, ba, 3);
      p.ring(cx, cy, R * 0.75, R * 0.42, C9.aqua, ba, 2);
      p.star4(cx, cy, (solo ? 26 : 42) * ba, C9.crim, C9.core, ba);
    }
  }

  function renderV9Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const cy = solo ? H * 0.48 : H * 0.40;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C9.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.44 : 0.82));

    // 1. 0.04 ~ 0.36: 초대형 메갈로돈 상하 거대 아가리 쩍 벌어짐 → 0.36~0.44 급강하 물어 닫기!
    const openK = easeOut(clamp01((t - 0.04) / 0.24));
    const snapK = t < 0.34 ? 0 : easeIn(clamp01((t - 0.34) / 0.10));
    const jawAlpha = t < 0.58 ? 1 : clamp01(1 - (t - 0.58) / 0.24);
    if (jawAlpha > 0.02) {
      const gap = (solo ? H * 0.34 : H * 0.30) * (0.25 + openK * 0.75) * (1 - snapK * 0.94);
      const hw = (solo ? W * 0.46 : W * 0.48) * openK;
      // 등쪽 심해 상어 그림자 아치
      p.arc(cx, cy - gap - 6, hw, solo ? 18 : 28, Math.PI, Math.PI * 2, C9.deep, jawAlpha * 0.6, 8);
      p.arc(cx, cy + gap + 6, hw, solo ? 18 : 28, 0, Math.PI, C9.deep, jawAlpha * 0.6, 8);
      // 8+8 = 16개 거대 상어 이빨 아가리!
      drawSharkJaw(p, cx, cy - gap, hw, 1, 8, solo ? 16 : 24, C9.out, C9.crim, C9.aqua, C9.core, jawAlpha);
      drawSharkJaw(p, cx, cy + gap, hw, -1, 8, solo ? 16 : 24, C9.out, C9.crim, C9.aqua, C9.core, jawAlpha);
      // 황금 포식자 눈빛 (물기 직전 번쩍!)
      if (t >= 0.24 && t < 0.42) {
        p.star4(cx - hw * 0.52, cy - gap - (solo ? 12 : 18), solo ? 8 : 13, C9.gold, C9.core, 1);
        p.star4(cx + hw * 0.52, cy - gap - (solo ? 12 : 18), solo ? 8 : 13, C9.gold, C9.core, 1);
      }
    }

    // 2. 0.43 ~ 0.48: 2프레임 칠흑+순백·진홍 대충돌 물어뜯기 임팩트!!
    if (t >= 0.43 && t < 0.48) {
      p.rect(0, 0, W, H, t < 0.455 ? C9.out : C9.core, 0.85);
      p.line(0, cy, W, cy, C9.crim, 1, 8);
      p.line(0, cy, W, cy, C9.core, 1, 3);
      p.star4(cx, cy, solo ? 56 : 110, C9.crim, C9.core, 1);
    }

    // 3. 0.47 ~ 0.98: 초대형 좌우 해수·진홍 대폭발 + 36 포말 비산 + 로아 3이빨 반격륜!
    if (t >= 0.47) {
      const bk = clamp01((t - 0.47) / 0.53);
      const waveR = W * 0.68 * easeOut(Math.min(1, bk * 1.8));
      p.ring(cx, cy, waveR, waveR * 0.42, C9.aqua, fade * (1 - bk * 0.7), 3);
      p.ring(cx, cy, waveR * 0.78, waveR * 0.30, C9.crim, fade * (1 - bk * 0.7), 2);
      // 32개 물보라 & 진홍 스파크 폭발 비산
      for (let i = 0; i < (solo ? 20 : 32); i++) {
        const a = (i / 32) * Math.PI * 2 + (i % 3) * 0.15;
        const d = easeOut(bk) * W * (0.35 + (i % 4) * 0.18);
        p.circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.78, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? C9.crim : i % 2 ? C9.aqua : C9.core, fade);
      }
      // 로아 3상어이빨 반격륜
      const ry = solo ? H * 0.78 : H * 0.68;
      const rad = (solo ? 20 : 30) * easeOut(Math.min(1, bk * 2.5));
      p.ring(cx, ry, rad, rad * 0.68, C9.aqua, fade, 1.5);
      for (let i = 0; i < 3; i++) {
        const a = t * 6.0 + (i * Math.PI * 2) / 3;
        const bx = cx + Math.cos(a) * rad;
        const by = ry + Math.sin(a) * rad * 0.68;
        p.diamond(bx, by, 5, C9.crim, fade);
        p.star4(bx, by, 6, C9.gold, C9.core, fade);
      }
    }
  }

  // =========================================================================
  // 🐙 VERSION 10: 크라켄 심해 여제 (Kraken Sovereign Captain)
  // =========================================================================
  const PAL_V10 = [
    { key: "core",  name: "심해 발광백", hex: "#FFF9E8", role: "눈동자 섬광 · 흡반" },
    { key: "gold",  name: "크라켄 금안", hex: "#FFD048", role: "거대 크라켄 눈동자" },
    { key: "crim",  name: "촉수 진홍", hex: "#D62D58", role: "촉수 본체 · 마력" },
    { key: "plum",  name: "심해 자주", hex: "#7A216E", role: "촉수 외피 · 먹물" },
    { key: "ink",   name: "먹물 남보라", hex: "#2A1845", role: "먹물 장막 · 그림자" },
    { key: "aqua",  name: "발광 청록", hex: "#4AE8DC", role: "심해 발광 점 · 흡반" },
    { key: "out",   name: "심연 칠흑", hex: "#0F091A", role: "강한 윤곽선" },
    { key: "bg",    name: "심해 해구", hex: "#090612", role: "배경 암전" },
  ];
  const C10 = Object.fromEntries(PAL_V10.map((x) => [x.key, x.hex]));

  const V10_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 신설계", slotCls: "basic",
      name: "「먹물 촉수 채찍」",
      effect: "단일 110% + 명중 -15%(1행동) + 반격 1회",
      size: 64, frames: 6, duration: 940,
      intent: "[새 스킬 설계] 심해에서 튀어나온 굵은 진홍·자주 크라켄 촉수 1줄기가 S자로 휘어져 적을 찰싹! 후려치고 먹물 스플래시와 발광 흡반을 터뜨림!",
      frameDescs: [
        "F1: 로아 발밑 심해 균열에서 진홍·자주 크라켄 촉수 출현",
        "F2: 촉수가 S자 채찍처럼 휘어지며 적을 향해 고속 신장!",
        "F3: 찰싹!! 적 정중앙 후려치기! 황금 섬광과 먹물 방울 사방 비산",
        "F4: 타격 지점에 진보라 먹물 스플래시와 발광 청록 흡반 흔적",
        "F5: 촉수가 되감기며 로아 주위 발광 청록·자주 반격 링 점등",
        "F6: 먹물 안개가 흩어지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG kraken-pirate whip attack VFX sprite sheet, 6 horizontal frames (64x64px each), 'Kraken Tentacle Lash & Ink Splash': sinuous crimson-and-plum pixel kraken tentacle (#D62D58, #7A216E) studded with glowing turquoise suckers (#4AE8DC) whipping in an S-curve to strike the target with a sharp golden flash and splattering dark purple ink droplets, crisp pixel art on abyssal purple background (#090612)",
      promptKo:
        "2D 픽셀 아트 RPG 크라켄 촉수 기본공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), '먹물 촉수 채찍': 발광 청록 흡반(#4AE8DC)이 달린 진홍·자주 크라켄 촉수(#D62D58·#7A216E)가 S자로 휘둘러져 적을 강타하며 황금 섬광과 심해 먹물 스플래시 비산, 배경(#090612)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · 신설계", slotCls: "s1",
      name: "「심해의 포옹 · 먹물 장막」",
      effect: "아군 전체 회피 +20% & 방어 +20%(2행동) + 도발",
      size: 96, frames: 8, duration: 1380,
      intent: "[새 스킬 설계] 아군 전방에서 2개의 거대 크라켄 촉수가 좌우로 둥글게 감싸 올라오며 발광 청록 반점이 빛나는 심해 먹물 보호 장막 전개!",
      frameDescs: [
        "F1: 아군 진형 아래에서 심해 먹물 안개가 넓게 피어오름",
        "F2: 좌우에서 2개의 거대 진홍·자주 크라켄 촉수가 아치형으로 상승",
        "F3: 두 촉수가 아군 앞을 감싸며 발광 청록 먹물 장막 커튼 완성!",
        "F4: 장막 위로 20개의 발광 청록 심해 반점이 반짝이며 회피 버프 점등",
        "F5: 중앙에 작은 황금 크라켄 눈동자가 떠지며 적 시선을 끌어모음(도발)",
        "F6: 아군 전체에 자주·청록 보호 링 확산",
        "F7: 먹물 장막과 촉수가 안개처럼 서서히 스며듦",
        "F8: 발광 심해 입자 몇 점 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG abyssal guard VFX sprite sheet, 8 horizontal frames (96x96px each), 'Kraken Embrace & Ink Veil': twin curved crimson-plum kraken tentacles rising symmetrically like protective gates around allies, unfurling a shimmering dark-violet ink veil studded with glowing turquoise bioluminescent dots (#4AE8DC) and a glowing golden eye emblem at center, atmospheric pixel art on abyssal background (#090612)",
      promptKo:
        "2D 픽셀 아트 RPG 심해 수호 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '심해의 포옹 · 먹물 장막': 아군 좌우에서 2개의 진홍·자주 크라켄 촉수가 대칭 아치로 올라와 발광 청록 반점(#4AE8DC)이 빛나는 심해 먹물 보호 장막과 중앙 황금 눈동자 도발 문장 전개, 배경(#090612)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 신설계", slotCls: "s2",
      name: "「쌍촉수 교차 짓밟기」",
      effect: "적 세로줄 185% + 속박 1행동(50%)",
      size: 96, frames: 8, duration: 1440,
      intent: "[새 스킬 설계] 화면 좌우 끝에서 거대한 2개의 크라켄 촉수가 X자로 교차해 튀어나와 적 중앙 세로줄(앞줄+보스)을 묵직하게 짓이겨 속박하는 압도적 괴력기!",
      frameDescs: [
        "F1: 화면 좌·우 외곽에 2개의 초대형 크라켄 촉수 끝자락 출현",
        "F2: 좌측 촉수가 대각선 우상향, 우측 촉수가 대각선 좌상향으로 고속 돌진!",
        "F3: 쾅!! 두 거대 촉수가 적 세로줄 중앙에서 X자로 강렬히 교차 충돌!",
        "F4: 교차점에서 황금·진홍 충격파 폭발과 발광 흡반 스파크 분출",
        "F5: 촉수가 적 앞줄과 보스를 꽉 휘감아 먹물 속박 링 각인",
        "F6: X자 촉수 전체가 보랏빛 마력으로 강렬히 진동",
        "F7: 촉수가 심해 그림자 속으로 스르륵 후퇴",
        "F8: 먹물 잔흔만 남기고 묵직하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG kraken cross-crush VFX sprite sheet, 8 horizontal frames (96x96px each), 'Twin Kraken Cross-Crush': two massive crimson-and-violet kraken tentacles erupting from opposite left and right edges to slam in a giant X-cross over the central enemy column, detonating a sharp gold-and-crimson shock burst with dark ink splashes and glowing turquoise binding rings, heavy impact pixel art on abyssal background (#090612)",
      promptKo:
        "2D 픽셀 아트 RPG 쌍촉수 강타 VFX 스프라이트 시트, 가로 8프레임(96×96px), '쌍촉수 교차 짓밟기': 좌우 끝에서 튀어나온 2개의 초대형 진홍·자주 크라켄 촉수가 적 세로줄을 X자로 쾅! 교차 짓밟으며 황금·진홍 충격파와 발광 청록 속박 링 각인, 배경(#090612)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v10 크라켄 각성", slotCls: "ult",
      name: "「크라켄 각성 · 8촉수 대침몰」",
      effect: "적 전체 200% + 속박(45%) + 아군 공·방 +15% + 반격 3회",
      size: 128, frames: 12, duration: 3400,
      intent: "[완전 신작 궁극기!] 심해 암전 중앙에 거대한 황금 세로동공 크라켄 눈동자가 빡!! 떠지고, 화면 사방 외곽에서 8개의 거대한 진홍·자주 크라켄 촉수가 솟구쳐 전장 전체를 휘감아 대침몰시키는 보스급 궁극기!",
      frameDescs: [
        "F1: 심해 해구 암전 — 정중앙에 가느다란 황금 눈꺼풀 선 출현",
        "F2: 거대한 황금 세로동공 크라켄 눈동자가 빡!! 크게 떠지며 전장 압도!",
        "F3: 2프레임 칠흑+황금 안광 임팩트! 심해 마력 파동 사방 확산",
        "F4: 화면 상하좌우 사방에서 8개의 거대한 크라켄 촉수가 일제히 솟구침!",
        "F5: 8개 촉수가 발광 청록 흡반을 빛내며 적 전장 전체를 휘감아 들어감",
        "F6: 8촉수 동시 내리찍기! 진홍·황금 대침몰 충격파 폭발!",
        "F7: 적 6칸 전체에 먹물·청록 크라켄 속박 링 동시 각인",
        "F8: 거대 황금 크라켄 눈동자와 8촉수가 어우러진 압도적 절정 프레임",
        "F9: 아군 진형 위로 심해 여제의 진홍·황금 가호 버프 상승",
        "F10: 로아 주위에 3개의 회전 발광 촉수 반격 링(반격 3회) 점등",
        "F11: 8촉수가 심해 속으로 가라앉고 눈동자가 서서히 감김",
        "F12: 발광 청록 심해 입자만 고요히 떠다니며 마무리",
      ],
      promptEn:
        "2D pixel art RPG eldritch-pirate ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Kraken Awakening — Eight-Tentacle Abyssal Sinking': pitch-dark deep sea where a colossal glowing golden slit-pupil Kraken eye (#FFD048, #FFF9E8) snaps wide open at center with a 2-frame golden flash, unleashing eight massive undulating crimson-and-plum pixel tentacles (#D62D58, #7A216E) studded with glowing turquoise suckers (#4AE8DC) surging inward from all four borders to slam and bind the entire battlefield, epic boss-tier pixel art on abyssal background (#090612)",
      promptKo:
        "2D 픽셀 아트 RPG 보스급 크라켄 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '크라켄 각성 · 8촉수 대침몰': 심해 암전 중앙에 거대한 황금 세로동공 크라켄 눈동자(#FFD048)가 빡 떠지며 2프레임 안광 임팩트, 화면 사방에서 8개의 초대형 진홍·자주·청록흡반 촉수가 솟구쳐 전장 전체를 휘감고 내리찍는 압도적 도트 연출, 배경(#090612)",
    },
  };

  function drawTentacle(p, x0, y0, x1, y1, thick, waveAmp, t, phase, alpha) {
    const steps = 22;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const w = Math.max(2, Math.round(thick * (1 - u * 0.72)));
      const sway = Math.sin(u * 4.5 - t * 9 + phase) * waveAmp * u;
      const x = x0 + dx * u + nx * sway;
      const y = y0 + dy * u + ny * sway;
      p.circle(x, y, w * 0.5 + 1, C10.out, alpha);
      p.circle(x, y, w * 0.5, u < 0.5 ? C10.plum : C10.crim, alpha);
      if (i % 3 === 1 && w >= 4) p.px(x + nx * (w * 0.3), y + ny * (w * 0.3), C10.aqua, alpha);
    }
  }

  function renderV10Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.18 : W * 0.25;
    const sy = solo ? H * 0.86 : H * 0.72;
    const tx = solo ? W * 0.68 : W * 0.50;
    const ty = solo ? H * 0.34 : H * 0.35;

    if (t < 0.66) {
      const k = t < 0.32 ? easeOut(t / 0.32) : 1 - clamp01((t - 0.36) / 0.30);
      const ex = sx + (tx - sx) * k;
      const ey = sy + (ty - sy) * k;
      drawTentacle(p, sx, sy, ex, ey, solo ? 9 : 12, 10, t, 0, 1);
      if (t >= 0.28) {
        const bk = clamp01((t - 0.28) / 0.36);
        const ba = 1 - bk;
        p.star4(tx, ty, (solo ? 13 : 20) * ba, C10.gold, C10.core, ba);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          p.circle(tx + Math.cos(ang) * (6 + bk * 22), ty + Math.sin(ang) * (6 + bk * 22), 2.5, i % 2 ? C10.plum : C10.aqua, ba);
        }
      }
    }
    if (t >= 0.48) {
      const rk = easeOut(clamp01((t - 0.48) / 0.28));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      p.ring(W * 0.50, solo ? H * 0.78 : H * 0.68, (solo ? 15 : 22) * rk, (solo ? 10 : 15) * rk, C10.aqua, a, 1.5);
    }
  }

  function renderV10Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const baseY = solo ? H * 0.88 : H * 0.82;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;
    const k = easeOut(clamp01(t / 0.34));

    // 먹물 안개 장막
    p.circle(cx, baseY - 12, (solo ? W * 0.42 : W * 0.46) * k, C10.ink, 0.65 * fade);
    // 좌우 대칭 2개 수호 촉수 아치
    drawTentacle(p, cx - W * 0.42, baseY, cx - W * 0.08 * k, baseY - (solo ? 50 : 72) * k, solo ? 10 : 14, 8, t, 0, fade);
    drawTentacle(p, cx + W * 0.42, baseY, cx + W * 0.08 * k, baseY - (solo ? 50 : 72) * k, solo ? 10 : 14, 8, t, 2.2, fade);
    // 발광 청록 심해 반점 18개
    for (let i = 0; i < 18; i++) {
      const rx = cx + (((i * 37) % 80) - 40) / 100 * W * k;
      const ry = baseY - 8 - ((i * 23) % 45) / 100 * H * 0.55 * k;
      p.px(rx, ry, i % 3 === 0 ? C10.core : C10.aqua, fade);
    }
    // 중앙 작은 황금 크라켄 눈동자 (도발)
    if (t >= 0.30) {
      const ey = solo ? H * 0.44 : H * 0.52;
      p.circle(cx, ey, 8 * k, C10.gold, fade);
      p.rect(cx - 1, ey - 6 * k, 2, 12 * k, C10.out, fade);
    }
  }

  function renderV10Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const cy = solo ? H * 0.48 : H * 0.26;
    const fade = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;

    const k = t < 0.34 ? easeOut(t / 0.34) : 1;
    // 좌·우에서 X자로 교차 짓밟는 초대형 쌍촉수!
    drawTentacle(p, 0, cy + 44, (W * 0.88) * k, cy - 36 + (1 - k) * 40, solo ? 12 : 16, 7, t, 0, fade);
    drawTentacle(p, W, cy + 44, W - (W * 0.88) * k, cy - 36 + (1 - k) * 40, solo ? 12 : 16, 7, t, 1.8, fade);

    if (t >= 0.32) {
      const bk = clamp01((t - 0.32) / 0.45);
      const ba = (1 - bk * 0.8) * fade;
      p.star4(cx, cy, (solo ? 22 : 34) * ba, C10.gold, C10.core, ba);
      p.ring(cx, cy, (solo ? 24 : 36) * easeOut(bk), (solo ? 14 : 22) * easeOut(bk), C10.aqua, ba, 2);
      if (!solo) {
        [H * 0.16, H * 0.35].forEach((ey) => p.ring(cx, ey, 16 * fade, 16 * fade, C10.crim, fade, 2));
      }
    }
  }

  function renderV10Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const eyeY = solo ? H * 0.46 : H * 0.36;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C10.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.48 : 0.86));

    // 1. 중앙 초대형 황금 세로동공 크라켄 눈동자 빡!! 떠짐 (0.04 ~ 0.96)
    const openK = easeOut(clamp01((t - 0.04) / 0.20));
    const rx = solo ? W * 0.28 : W * 0.30;
    const ry = (solo ? H * 0.14 : H * 0.11) * openK;
    if (ry >= 1.5) {
      // 아몬드형 눈 흰자/황금 홍채
      for (let x = -Math.floor(rx); x <= Math.floor(rx); x++) {
        const u = x / rx;
        const h = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        p.rect(cx + x, eyeY - h - 1, 1, h * 2 + 2, C10.out, fade);
        p.rect(cx + x, eyeY - h, 1, h * 2, Math.abs(u) < 0.45 ? C10.gold : C10.crim, fade);
      }
      // 날카로운 세로 동공 + 안광 반사
      p.rect(cx - 2, eyeY - ry * 0.85, 4, ry * 1.7, C10.out, fade);
      p.px(cx - 4, eyeY - ry * 0.3, C10.core, fade);
      p.px(cx - 3, eyeY - ry * 0.3, C10.core, fade);
    }

    // 2. 0.24 ~ 0.29: 2프레임 황금 안광 임팩트!
    if (t >= 0.24 && t < 0.29) {
      p.rect(0, 0, W, H, t < 0.265 ? C10.out : C10.gold, 0.55);
      p.star4(cx, eyeY, solo ? 52 : 100, C10.gold, C10.core, 1);
    }

    // 3. 0.28 ~ 0.98: 화면 사방에서 8개의 거대 크라켄 촉수 대침몰!!
    if (t >= 0.28) {
      const tk = easeOut(clamp01((t - 0.28) / 0.28));
      const origins = [
        [0, H * 0.15, W * 0.36, H * 0.26],
        [W, H * 0.15, W * 0.64, H * 0.26],
        [0, H * 0.42, W * 0.38, H * 0.38],
        [W, H * 0.42, W * 0.62, H * 0.38],
        [0, H * 0.70, W * 0.34, H * 0.52],
        [W, H * 0.70, W * 0.66, H * 0.52],
        [W * 0.22, H, W * 0.36, H * 0.58],
        [W * 0.78, H, W * 0.64, H * 0.58],
      ];
      origins.forEach(([x0, y0, x1, y1], idx) => {
        const ex = x0 + (x1 - x0) * tk;
        const ey = y0 + (y1 - y0) * tk;
        drawTentacle(p, x0, y0, ex, ey, solo ? 10 : 14, 9, t, idx * 0.85, fade);
      });
      if (!solo && t >= 0.50) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => p.ring(ex, ey, 13 * fade, 13 * fade, C10.aqua, fade, 1.5));
        });
      }
      // 로아 3발광 반격 링
      if (t >= 0.48) {
        const rk = easeOut(clamp01((t - 0.48) / 0.22));
        const ry0 = solo ? H * 0.80 : H * 0.68;
        const rad = (solo ? 18 : 28) * rk;
        p.ring(cx, ry0, rad, rad * 0.68, C10.aqua, fade, 1.5);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.6 + (i * Math.PI * 2) / 3;
          p.circle(cx + Math.cos(a) * rad, ry0 + Math.sin(a) * rad * 0.68, 3.5, C10.gold, fade);
        }
      }
    }
  }

  // =========================================================================
  // ⏳ VERSION 11: 저주받은 황금 & 모래시계 선장 (Cursed Gold & Time-Sands)
  // =========================================================================
  const PAL_V11 = [
    { key: "core",  name: "유령 순백", hex: "#F7FFF8", role: "코어 섬광 · 반짝임" },
    { key: "jade",  name: "유령 에메랄드", hex: "#54F2B5", role: "유령선 · 시간 모래" },
    { key: "teal",  name: "저주 청록", hex: "#169E82", role: "유령 안개 · 파동" },
    { key: "gold",  name: "저주 황금", hex: "#FFD24A", role: "모래시계 · 해골 금화" },
    { key: "bronze", name: "고금 청동", hex: "#B07A28", role: "모래시계 테두리" },
    { key: "crim",  name: "루비 인장", hex: "#D63458", role: "선장 포인트" },
    { key: "out",   name: "유령 먹흑", hex: "#0C141A", role: "선명한 외곽선" },
    { key: "bg",    name: "심야 안개", hex: "#080E12", role: "배경 암전" },
  ];
  const C11 = Object.fromEntries(PAL_V11.map((x) => [x.key, x.hex]));

  const V11_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 신설계", slotCls: "basic",
      name: "「저주받은 금화 튕기기」",
      effect: "단일 2연타(각 55%, 치명률↑) + 반격 1회",
      size: 64, frames: 6, duration: 960,
      intent: "[새 스킬 설계] 로아가 엄지로 튕긴 거대 황금 해골 금화가 공중 회전하며 적 위로 날아가 쨍! 반사되어 2연속 황금·에메랄드 섬광 절단을 날리는 스타일리시 트릭샷!",
      frameDescs: [
        "F1: 로아 위치에서 황금 해골 동전이 반짝이며 포물선으로 튕겨 오름",
        "F2: 동전이 적 정면에 도달해 쨍!! 1차 황금 대각선 섬광 절단!",
        "F3: 튕겨 오른 동전이 에메랄드 유령 불꽃을 두르며 재낙하",
        "F4: 2차 에메랄드·순백 역방향 교차 절단 + 금화 스파크 비산!",
        "F5: 동전이 로아 앞으로 돌아오며 황금 회전 반격 코인 링 점등",
        "F6: 에메랄드 유령 불씨가 사라지며 쿨하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG cursed-gold pirate trick-shot VFX sprite sheet, 6 horizontal frames (64x64px each), 'Cursed Gold Coin Flip Dual-Strike': gleaming spinning golden skull doubloon (#FFD24A) flicked upward in a sparkling arc, flashing brightly to unleash two intersecting golden and ghost-emerald (#54F2B5) slash beams upon the target before returning as a spinning golden counter coin ring, stylish crisp pixel art on midnight mist background (#080E12)",
      promptKo:
        "2D 픽셀 아트 RPG 저주받은 금화 트릭샷 VFX 스프라이트 시트, 가로 6프레임(64×64px), '저주받은 금화 튕기기': 회전하는 황금 해골 동전(#FFD24A)이 튕겨 올라 적 앞에서 쨍! 반사되며 황금·유령 에메랄드(#54F2B5) 2연속 교차 섬광 절단을 터뜨리고 반격 코인 링으로 귀환, 배경(#080E12)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · 신설계", slotCls: "s1",
      name: "「불사의 금화 갑옷」",
      effect: "자신 최대 체력 20% 보호막 + 반격 피해 +40%(2행동) + 도발",
      size: 96, frames: 8, duration: 1380,
      intent: "[새 스킬 설계] 로아 주위를 3D 궤도로 감싸 회전하는 12개의 황금 해골 동전과 에메랄드 유령 불꽃 고리가 불사의 저주 갑옷을 형성하고, 유령 파동으로 적 전체 도발!",
      frameDescs: [
        "F1: 로아 발밑에서 에메랄드 유령 불꽃 원형 진이 점화",
        "F2: 12개의 빛나는 황금 해골 금화가 3D 타원 궤도로 상승 회전!",
        "F3: 2개의 교차 황금 코인 궤도가 로아를 입체적으로 완벽 방호",
        "F4: 중앙에서 에메랄드 유령 파동이 적 전장까지 쫙 퍼지며 도발!",
        "F5: 적 6칸 위로 에메랄드 해골 금화 표식(도발) 점등",
        "F6: 로아의 불사 금화 갑옷이 순백 섬광으로 최대 강화",
        "F7: 회전 코인과 유령 불꽃이 디더링으로 잔광 유지",
        "F8: 황금 불씨 몇 점 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG cursed-pirate armor VFX sprite sheet, 8 horizontal frames (96x96px each), 'Immortal Doubloon Armor': twelve gleaming golden pirate coins (#FFD24A) orbiting on two intersecting 3D rings wrapped in flickering ghost-emerald flames (#54F2B5) around the captain, sending out a ghostly emerald taunt wave across the arena, atmospheric crisp pixel art on dark mist background (#080E12)",
      promptKo:
        "2D 픽셀 아트 RPG 저주 갑옷 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '불사의 금화 갑옷': 12개의 황금 해골 동전(#FFD24A)이 에메랄드 유령 불꽃(#54F2B5)과 함께 2개 교차 3D 궤도로 선장을 입체 방호하며 에메랄드 유령 도발 파동 확산, 배경(#080E12)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 신설계", slotCls: "s2",
      name: "「유령선 대파선 · 선수 돌격」",
      effect: "적 전체 140% + 공격력 감소 -15%(2행동)",
      size: 96, frames: 8, duration: 1460,
      intent: "[새 스킬 설계] 에메랄드 유령 불꽃을 두른 거대한 해적선 뱃머리(유령선 선수)가 화면 왼쪽에서 오른쪽으로 적 진형 전체를 그대로 밀고 뚫어 버리는 시원한 횡단 돌격기!",
      frameDescs: [
        "F1: 화면 좌측 안개 속에서 빛나는 에메랄드·황금 유령선 뱃머리 출현",
        "F2: 유령선 선수가 파도와 불꽃을 가르며 적 진형으로 고속 돌진!",
        "F3: 적 좌→중앙을 그대로 뚫고 지나가며 황금·에메랄드 파쇄 충격파!",
        "F4: 적 우측 끝까지 완전 관통! 유령 돛 잔상과 해골 불꽃 폭발!",
        "F5: 유령선이 지나간 전장 횡단선 전체에서 2차 에메랄드 화염 분출",
        "F6: 적 전체에 저주 안개와 황금 파편 비산",
        "F7: 유령선 잔상이 안개 디더링으로 서서히 소멸",
        "F8: 에메랄드 불씨 몇 점만 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG ghost-ship ramming VFX sprite sheet, 8 horizontal frames (96x96px each), 'Phantom Galleon Bow Ram': glowing spectral emerald-and-gold pirate ship prow (#54F2B5, #FFD24A) surging violently from left to right straight through the enemy formation, ripping open phantom fire trails, splintering gold sparks, and emerald mist explosions across the entire horizontal lane, epic pixel art on midnight background (#080E12)",
      promptKo:
        "2D 픽셀 아트 RPG 유령선 횡단 돌격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '유령선 대파선 · 선수 돌격': 에메랄드·황금 유령선 뱃머리(#54F2B5·#FFD24A)가 좌→우로 적 진형 전체를 고속 관통 돌격하며 유령 화염 궤적과 황금 파편 폭발을 일으키는 도트 이펙트, 배경(#080E12)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v11 모래시계", slotCls: "ult",
      name: "「선장의 모래시계 · 저주받은 황금 역전」",
      effect: "적 전체 180% + 아군 전체 체력 15% 회복 & 공·방 +20% + 반격 3회",
      size: 128, frames: 12, duration: 3450,
      intent: "[완전 신작 궁극기!] 전장 한가운데 초대형 황금 해적 모래시계가 출현해 에메랄드 시간 모래가 쏟아지다, 모래시계가 180° 확!! 뒤집히는 순간 2프레임 칠흑 반전과 함께 전장을 역전시키는 에메랄드·황금 초신성 폭발!",
      frameDescs: [
        "F1: 밤안개 중앙에 웅장한 초대형 황금 해적 모래시계 프레임 출현",
        "F2: 상단 유리구에서 빛나는 에메랄드·황금 시간 모래가 아래로 낙하",
        "F3: 모래시계 주위에 12시간 로마 눈금 시계 링이 회전 전개",
        "F4: 모래시계가 역동적으로 90° → 180° 쾅!! 수직 반전 회전 시작!",
        "F5: 180° 반전 완료 순간! 2프레임 칠흑+에메랄드·순백 시간 역전 임팩트!",
        "F6: 뒤집힌 모래시계에서 에메랄드 시간 파동과 황금 금화 폭풍이 전장 폭발!",
        "F7: 적 전체에 시간 균열 에메랄드 십자 타격 & 황금 모래 폭발",
        "F8: 아군 전체 위로 역류하는 황금·에메랄드 회복 & 공방 +20% 모래 기둥 상승",
        "F9: 로아 주위에 3개의 회전 황금 시간 금화 반격 링(반격 3회) 완성",
        "F10: 초대형 모래시계 · 12시 시계 링 · 반짝이는 시간 모래 32개 절정!",
        "F11: 모래시계와 시계 링이 Bayer 디더링으로 황금 모래가 되어 승화",
        "F12: 에메랄드 모래알 몇 점 반짝이며 신비롭게 마무리",
      ],
      promptEn:
        "2D pixel art RPG time-pirate ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Captain's Cursed Hourglass Reversal': monumental ornate golden pirate hourglass (#FFD24A, #B07A28) materializing center stage with glowing ghost-emerald time-sands (#54F2B5) pouring down inside a rotating 12-hour clock halo, dramatically flipping 180 degrees upside down to trigger a blinding 2-frame inverted flash, unleashing concentric emerald-gold time shockwaves, upward healing sand streams, and showering golden doubloons across the battlefield, iconic crisp pixel art on dark mist background (#080E12)",
      promptKo:
        "2D 픽셀 아트 RPG 시간 해적 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '선장의 모래시계 · 저주받은 황금 역전': 중앙에 웅장한 초대형 황금 해적 모래시계(#FFD24A)와 12시간 시계 링 출현, 에메랄드 시간 모래(#54F2B5)가 쏟아지다 180° 쾅! 반전 회전하는 순간 2프레임 반전 임팩트와 함께 에메랄드·황금 시간 충격파, 회복 모래 기둥, 보물 금화 폭풍 폭발, 배경(#080E12)",
    },
  };

  function drawHourglass(p, cx, cy, w, h, rotAngle, sandFrac, alpha) {
    if (alpha <= 0.02) return;
    const cos = Math.cos(rotAngle), sin = Math.sin(rotAngle);
    const rotPt = (lx, ly) => [cx + lx * cos - ly * sin, cy + lx * sin + ly * cos];
    const tl = rotPt(-w, -h), tr = rotPt(w, -h);
    const bl = rotPt(-w,  h), br = rotPt(w,  h);
    const mid = rotPt(0, 0);
    // 모래 채우기 (상/하 삼각형)
    const topFill = 1 - sandFrac;
    if (topFill > 0.08) {
      const a = rotPt(-w * 0.72 * topFill, -h * (0.2 + topFill * 0.7));
      const b = rotPt( w * 0.72 * topFill, -h * (0.2 + topFill * 0.7));
      fillTri(p, mid[0], mid[1], a[0], a[1], b[0], b[1], C11.jade, alpha * 0.78);
    }
    if (sandFrac > 0.08) {
      const a = rotPt(-w * 0.76 * sandFrac, h * 0.88);
      const b = rotPt( w * 0.76 * sandFrac, h * 0.88);
      const peak = rotPt(0, h * (0.88 - sandFrac * 0.75));
      fillTri(p, peak[0], peak[1], a[0], a[1], b[0], b[1], C11.jade, alpha * 0.85);
    }
    // 유리 X자 윤곽 + 황금 상하 받침대
    p.line(tl[0], tl[1], br[0], br[1], C11.core, alpha, 2);
    p.line(tr[0], tr[1], bl[0], bl[1], C11.core, alpha, 2);
    p.line(tl[0], tl[1], tr[0], tr[1], C11.out, alpha, 6);
    p.line(tl[0], tl[1], tr[0], tr[1], C11.gold, alpha, 4);
    p.line(bl[0], bl[1], br[0], br[1], C11.out, alpha, 6);
    p.line(bl[0], bl[1], br[0], br[1], C11.gold, alpha, 4);
    // 좌우 황금 기둥
    p.line(tl[0], tl[1], bl[0], bl[1], C11.bronze, alpha, 2);
    p.line(tr[0], tr[1], br[0], br[1], C11.bronze, alpha, 2);
    p.star4(mid[0], mid[1], 5, C11.jade, C11.core, alpha);
  }

  function renderV11Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.24 : W * 0.50;
    const sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.70 : W * 0.50;
    const ty = solo ? H * 0.34 : H * 0.35;

    // 동전 포물선 튕기기 → 2연속 교차 섬광 절단!
    const fk = clamp01(t / 0.26);
    if (t < 0.56) {
      const cx = sx + (tx - sx) * fk;
      const cy = sy + (ty - sy) * fk - Math.sin(fk * Math.PI) * 20;
      const coinW = Math.max(1.5, Math.abs(Math.cos(t * 28)) * 5);
      p.rect(cx - coinW, cy - 5, coinW * 2, 10, C11.gold, 1);
      p.px(cx, cy, C11.core, 1);
    }
    if (t >= 0.24 && t < 0.62) {
      const a1 = 1 - clamp01((t - 0.24) / 0.34);
      p.line(tx - 24, ty - 18, tx + 24, ty + 18, C11.gold, a1, 4);
      p.line(tx - 24, ty - 18, tx + 24, ty + 18, C11.core, a1, 1);
    }
    if (t >= 0.38 && t < 0.76) {
      const a2 = 1 - clamp01((t - 0.38) / 0.34);
      p.line(tx + 24, ty - 18, tx - 24, ty + 18, C11.jade, a2, 4);
      p.line(tx + 24, ty - 18, tx - 24, ty + 18, C11.core, a2, 1);
      p.star4(tx, ty, (solo ? 12 : 18) * a2, C11.jade, C11.core, a2);
    }
    if (t >= 0.54) {
      const rk = easeOut(clamp01((t - 0.54) / 0.26));
      const a = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
      p.ring(sx, sy, (solo ? 15 : 22) * rk, (solo ? 10 : 15) * rk, C11.gold, a, 1.5);
    }
  }

  function renderV11Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const sy = solo ? H * 0.56 : H * 0.68;
    const fade = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;
    const k = easeOut(clamp01(t / 0.30));

    // 2개 교차 3D 궤도 회전 황금 금화 12개 + 유령 에메랄드 불꽃
    const rx = (solo ? 30 : 36) * k;
    const ry = (solo ? 14 : 16) * k;
    p.ring(cx, sy, rx, ry, C11.jade, fade * 0.85, 1.5);
    p.ring(cx, sy, ry, rx * 0.85, C11.gold, fade * 0.85, 1.5);
    for (let i = 0; i < 12; i++) {
      const a = t * 5.2 + (i * Math.PI * 2) / 12;
      const x = i % 2 === 0 ? cx + Math.cos(a) * rx : cx + Math.cos(a) * ry;
      const y = i % 2 === 0 ? sy + Math.sin(a) * ry : sy + Math.sin(a) * rx * 0.85;
      p.circle(x, y, 3, C11.gold, fade);
      p.px(x - 1, y - 1, C11.core, fade);
    }
    // 에메랄드 유령 도발 파동
    if (t >= 0.32) {
      const wk = easeOut(clamp01((t - 0.32) / 0.42));
      const wa = (1 - wk) * fade;
      p.ring(cx, solo ? H * 0.42 : H * 0.32, W * 0.48 * wk, H * 0.22 * wk, C11.jade, wa, 2);
    }
  }

  function renderV11Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cy = solo ? H * 0.48 : H * 0.26;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 좌 → 우 전장 관통 유령선 선수(뱃머리) 돌격!
    const dk = easeInOut(clamp01(t / 0.66));
    const prowX = -30 + (W + 70) * dk;
    const s = solo ? 0.72 : 1.05;
    if (t < 0.74) {
      // 뾰족한 유령선 뱃머리 & 돛 실루엣
      fillTri(p, prowX - 46 * s, cy - 16 * s, prowX - 46 * s, cy + 16 * s, prowX + 18 * s, cy, C11.teal, 0.75 * fade);
      fillTri(p, prowX - 38 * s, cy - 10 * s, prowX - 38 * s, cy + 10 * s, prowX + 14 * s, cy, C11.jade, 0.85 * fade);
      p.line(prowX - 46 * s, cy - 16 * s, prowX + 18 * s, cy, C11.gold, fade, 2);
      p.line(prowX - 46 * s, cy + 16 * s, prowX + 18 * s, cy, C11.gold, fade, 2);
      // 뱃머리 충격파 V자
      p.line(prowX + 16 * s, cy, prowX - 18 * s, cy - 28 * s, C11.core, fade, 2);
      p.line(prowX + 16 * s, cy, prowX - 18 * s, cy + 28 * s, C11.core, fade, 2);
    }
    // 횡단 화염 잔상 & 적 폭발
    const hitEnd = Math.min(W, Math.max(0, prowX));
    p.line(0, cy, hitEnd, cy, C11.jade, fade * 0.75, 6);
    p.line(0, cy, hitEnd, cy, C11.gold, fade * 0.9, 2);
    [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
      if (prowX >= ex) p.star4(ex, cy, (solo ? 10 : 16) * fade, C11.gold, C11.core, fade);
    });
  }

  function renderV11Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const cy = solo ? H * 0.48 : H * 0.42;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C11.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.44 : 0.82));

    // 1. 12시간 시계 링 + 초대형 황금 모래시계 출현 & 180° 반전!!
    const inK = easeOut(clamp01(t / 0.18));
    const clockR = (solo ? W * 0.42 : W * 0.44) * inK;
    p.ring(cx, cy, clockR, clockR, C11.teal, 0.7 * fade, 1.5);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.5;
      p.line(cx + Math.cos(a) * (clockR - 5), cy + Math.sin(a) * (clockR - 5), cx + Math.cos(a) * clockR, cy + Math.sin(a) * clockR, C11.gold, fade, i % 3 === 0 ? 2 : 1);
    }

    // 0.28 ~ 0.42: 모래시계 180도 확!! 뒤집힘!
    const flipK = t < 0.28 ? 0 : easeInOut(clamp01((t - 0.28) / 0.14));
    const rotAngle = flipK * Math.PI;
    const sandFrac = t < 0.28 ? 0.2 + (t / 0.28) * 0.7 : 0.9 - clamp01((t - 0.42) / 0.45) * 0.7;
    drawHourglass(p, cx, cy, (solo ? 20 : 28) * inK, (solo ? 30 : 42) * inK, rotAngle, sandFrac, fade);

    // 2. 0.41 ~ 0.46: 180° 반전 완료 2프레임 시간 역전 임팩트!
    if (t >= 0.41 && t < 0.46) {
      p.rect(0, 0, W, H, t < 0.435 ? C11.out : C11.jade, 0.78);
      p.star4(cx, cy, solo ? 56 : 110, C11.gold, C11.core, 1);
    }

    // 3. 0.45 ~ 0.98: 에메랄드 시간 충격파 + 32 금화·모래 폭풍 + 아군 회복 기둥 + 로아 3금화 반격!
    if (t >= 0.45) {
      const bk = clamp01((t - 0.45) / 0.55);
      const R = W * 0.65 * easeOut(Math.min(1, bk * 1.9));
      p.ring(cx, cy, R, R, C11.jade, fade * (1 - bk * 0.7), 2.5);
      p.ring(cx, cy, R * 0.72, R * 0.72, C11.gold, fade * (1 - bk * 0.7), 1.5);
      for (let i = 0; i < (solo ? 20 : 32); i++) {
        const px0 = ((i * 43 + 7) % 94 + 3) / 100 * W;
        const py0 = (((i * 31 + 11) % 100) / 100 - bk * (0.65 + (i % 3) * 0.2) + 1.1) % 1.05 * H;
        p.circle(px0, py0, i % 3 === 0 ? 2.2 : 1.4, i % 2 ? C11.jade : C11.gold, fade);
      }
      if (!solo && t >= 0.52) {
        const ak = easeOut(clamp01((t - 0.52) / 0.22));
        [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
          [H * 0.68, H * 0.87].forEach((ay) => {
            p.ring(ax, ay + 6, 17 * ak, 5.5 * ak, C11.jade, fade, 1.5);
            p.line(ax, ay + 6, ax, ay - 14 * ak, C11.gold, fade * 0.8, 2);
          });
        });
      }
      const ry = solo ? H * 0.80 : H * 0.68;
      const rad = (solo ? 18 : 28) * easeOut(Math.min(1, bk * 2.5));
      p.ring(cx, ry, rad, rad * 0.68, C11.gold, fade, 1.5);
      for (let i = 0; i < 3; i++) {
        const a = t * 5.8 + (i * Math.PI * 2) / 3;
        p.circle(cx + Math.cos(a) * rad, ry + Math.sin(a) * rad * 0.68, 3.5, C11.gold, fade);
      }
    }
  }

  // =========================================================================
  // 🌪️ VERSION 12: 태풍의 눈 & 벼락 선장 (Eye of the Typhoon Stormbringer)
  // =========================================================================
  const PAL_V12 = [
    { key: "core",  name: "번개 순백", hex: "#FFFFFF", role: "벼락 코어 · 태풍 섬광" },
    { key: "bolt",  name: "뇌전 황금", hex: "#FFE566", role: "5연 낙뢰 · 순풍" },
    { key: "wind",  name: "태풍 청록", hex: "#6BF0E8", role: "용오름 · 바람 장벽" },
    { key: "storm", name: "폭풍 시안", hex: "#2A9DF4", role: "태풍 구름벽" },
    { key: "deep",  name: "폭풍 남청", hex: "#1B3B78", role: "태풍 외곽 소용돌이" },
    { key: "crim",  name: "선장 진홍", hex: "#E63946", role: "선장 포인트 · 크리티컬" },
    { key: "out",   name: "폭풍 먹흑", hex: "#0D1324", role: "선명한 외곽선" },
    { key: "bg",    name: "태풍 밤하늘", hex: "#080D1A", role: "배경 암전" },
  ];
  const C12 = Object.fromEntries(PAL_V12.map((x) => [x.key, x.hex]));

  const V12_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 신설계", slotCls: "basic",
      name: "「진공 회오리 칼날」",
      effect: "단일 110% + 자신 속도 +15 + 반격 1회",
      size: 64, frames: 6, duration: 900,
      intent: "[새 스킬 설계] 황금·청록 바람이 압축된 초고속 진공 회오리 칼날이 적을 베고 꿰뚫으며, 바람 잔상이 로아를 가속·반격 태세로 끌어올림!",
      frameDescs: [
        "F1: 로아 앞에서 청록·황금 압축 바람 회오리 형성",
        "F2: 초고속 진공 초승달 칼날이 바람 꼬리를 끌며 적을 직선 관통!",
        "F3: 타격 지점에 순백·뇌전 황금 진공 파열 & 바람 링 확산",
        "F4: 바람 줄기가 로아 발밑으로 감기며 속도 상승 기류 형성",
        "F5: 로아 주위에 고속 회전하는 청록·황금 폭풍 반격 링 점등",
        "F6: 바람 스파크를 남기며 상쾌하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG wind-pirate slash VFX sprite sheet, 6 horizontal frames (64x64px each), 'Vacuum Cyclone Blade': razor-sharp spinning turquoise-and-lightning-gold wind crescent (#6BF0E8, #FFE566) slicing rapidly through the target with compressed spiral air rings and white lightning sparks, followed by a speeding wind-vortex counter ring around the caster, crisp high-speed pixel art on storm navy background (#080D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 태풍 해적 기본공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), '진공 회오리 칼날': 청록(#6BF0E8)·뇌전 황금(#FFE566) 압축 바람 초승달 칼날이 고속 관통하며 진공 링과 번개 스파크 폭발, 시전자 주위 고속 회전 바람 반격 링 전개, 배경(#080D1A)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · 신설계", slotCls: "s1",
      name: "「태풍 방벽 · 윈드월」",
      effect: "아군 전체 받피감 -20% & 속도 +20(2행동) + 도발",
      size: 96, frames: 8, duration: 1360,
      intent: "[새 스킬 설계] 아군 전방 전체를 가로막는 고속 상승 수직 태풍 바람 장벽(Typhoon Wall)이 솟구쳐 적의 공격을 튕겨내고 아군 전체에 순풍 가속 부여!",
      frameDescs: [
        "F1: 아군 전방 바닥을 따라 청록·황금 기류선이 좌우로 점화",
        "F2: 전장 폭 전체에 걸쳐 7줄기 고속 상승 수직 태풍 바람 장벽 출현!",
        "F3: 황금 번개 아크가 바람 장벽 상단을 따라 좌우로 찌릿! 연결",
        "F4: 바람 장벽이 앞으로 밀어내며 적 전방에 폭풍 충격파 발산(도발)",
        "F5: 아군 6칸 위로 상승하는 청록 순풍 화살표(속도 +20) 전개",
        "F6: 수직 바람 커튼이 순백 하이라이트로 빛나며 방벽 절정",
        "F7: 태풍 장벽이 바람 입자로 흩어지며 상승 승화",
        "F8: 황금 번개 스파크 몇 점 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG typhoon barrier VFX sprite sheet, 8 horizontal frames (96x96px each), 'Typhoon Wind-Wall': towering horizontal curtain of seven rushing upward turquoise-and-cyan wind columns (#6BF0E8, #2A9DF4) crowned with crackling golden lightning arcs (#FFE566) shielding allies across the full width while lifting upward tailwind speed streaks, crisp energetic pixel art on storm navy background (#080D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 태풍 방벽 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '태풍 방벽 · 윈드월': 전장 폭을 가로막는 7줄기 고속 상승 청록·시안 바람 장벽(#6BF0E8·#2A9DF4)과 상단 황금 번개 아크(#FFE566), 아군 순풍 가속 기류 전개, 배경(#080D1A)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 신설계", slotCls: "s2",
      name: "「쌍둥이 용오름 · 토네이도 프레스」",
      effect: "적 전체 155% + 감전 1중첩(45%)",
      size: 96, frames: 8, duration: 1500,
      intent: "[새 스킬 설계] 화면 좌·우 끝에서 2개의 거대한 청록·황금 해상 용오름(Waterspout Tornado)이 회전하며 중앙으로 돌진해 적 진형 한가운데서 쾅!! 충돌 대폭발하는 압도적 광역기!",
      frameDescs: [
        "F1: 화면 좌·우 양 끝에 2개의 거대한 청록 해상 용오름 형성!",
        "F2: 쌍둥이 용오름이 번개 불꽃을 튀기며 전장 중앙을 향해 돌진!",
        "F3: 적 좌·우 열을 휩쓸며 두 거대 회오리가 중앙으로 맹렬히 접근!",
        "F4: 쾅!! 쌍둥이 용오름 정면 충돌! 순백·뇌전 황금 대폭발 임팩트!",
        "F5: 충돌점에서 6줄기 황금 번개와 청록 폭풍 링이 전장 전체로 파열!",
        "F6: 적 6칸 전체에 감전 번개 스파크 찌릿찌릿 연쇄",
        "F7: 회오리 잔류 바람이 하늘로 흩어지며 디더링 소멸",
        "F8: 번개 불티 몇 점 남기고 강렬하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG twin-tornado collision VFX sprite sheet, 8 horizontal frames (96x96px each), 'Twin Waterspout Tornado Press': two massive spinning turquoise-and-cyan ocean tornadoes (#6BF0E8, #2A9DF4) wrapped in crackling gold lightning rushing inward from left and right edges to collide explosively dead-center, unleashing a blinding white-gold thunder shockwave and jagged lightning arcs across the arena, high-energy pixel art on storm navy background (#080D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 쌍둥이 용오름 광역기 VFX 스프라이트 시트, 가로 8프레임(96×96px), '쌍둥이 용오름 · 토네이도 프레스': 화면 좌우 끝에서 회전 돌진하는 2개의 거대 청록·시안 해상 용오름(#6BF0E8·#2A9DF4)이 중앙에서 쾅! 정면 충돌하며 순백·황금 벼락 대폭발과 감전 아크 연쇄, 배경(#080D1A)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v12 태풍의 눈", slotCls: "ult",
      name: "「태풍의 눈 · 천둥바다 대소용돌이」",
      effect: "적 전체 195% + 감전 2중첩 + 아군 속도 +30 & 공 +20% + 반격 3회",
      size: 128, frames: 12, duration: 3400,
      intent: "[완전 신작 궁극기!] 화면 전체가 초대형 회전 태풍 구름벽(Eye of the Typhoon)으로 소용돌이치며 빨려 들어가다, 고요한 태풍의 눈이 열리는 순간 하늘에서 5줄기 초대형 황금·순백 벼락이 전장을 동시에 내리꽂는 압도적 자연재해 궁극기!",
      frameDescs: [
        "F1: 화면 외곽 전체에서 거대한 남청·시안 태풍 구름벽 소용돌이 형성",
        "F2: 6가닥 초대형 태풍 나선 팔이 화면 전체를 휘감으며 고속 회전!",
        "F3: 중심부 '태풍의 눈'이 선명한 청록·황금 원형으로 개방되며 압력 극대화",
        "F4: 2프레임 칠흑+순백 번개 반전 임팩트! 태풍의 눈에서 벼락 개방!",
        "F5: 하늘에서 5줄기 초대형 황금·순백 지그재그 벼락이 전장에 동시 낙뢰!!",
        "F6: 5개 낙뢰 착탄 지점에서 초대형 원형 뇌전 폭발 & 감전 파동 연쇄",
        "F7: 태풍 구름벽이 황금·청록 번개빛으로 환하게 타오르며 절정!",
        "F8: 아군 전체 위로 순풍 가속 & 공격 폭증 황금·청록 기류 상승",
        "F9: 로아 주위에 3개의 회전 번개 칼날 반격륜(반격 3회) 점화",
        "F10: 30개의 번개 스파크와 바람 입자가 나선 궤도로 전장을 수놓음",
        "F11: 거대 태풍 구름벽과 벼락이 Bayer 디더링으로 밤하늘에 승화",
        "F12: 마지막 번개 불꽃 몇 점 찌릿! 반짝이며 장렬히 마무리",
      ],
      promptEn:
        "2D pixel art RPG storm-pirate ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Eye of the Typhoon — Five-Bolt Thunder Maelstrom': massive top-down swirling hurricane cloud spiral (#1B3B78, #2A9DF4, #6BF0E8) rotating across the entire screen around a glowing golden Eye of the Storm, snapping with a 2-frame black-and-white flash as five colossal jagged golden-white lightning bolts (#FFE566, #FFFFFF) strike simultaneously from above, detonating electric shock rings and swirling wind sparks across allies and enemies, epic natural-disaster pixel art on storm navy background (#080D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 태풍·뇌전 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '태풍의 눈 · 천둥바다 대소용돌이': 화면 전체를 뒤덮는 거대한 남청·시안·청록 6가닥 태풍 나선 소용돌이와 중앙 '태풍의 눈' 개방, 2프레임 번개 반전 임팩트와 함께 5줄기 초대형 황금·순백 지그재그 낙뢰(#FFE566·#FFFFFF) 동시 강타 및 뇌전 충격파 폭발, 배경(#080D1A)",
    },
  };

  function drawTornado(p, cx, baseY, h, topW, t, phase, alpha) {
    const layers = 11;
    for (let i = 0; i < layers; i++) {
      const u = i / (layers - 1); // 0(바닥) ~ 1(꼭대기)
      const y = baseY - u * h;
      const rw = (4 + u * topW) * (0.88 + 0.12 * Math.sin(t * 16 + i + phase));
      const ox = Math.sin(u * 5 - t * 14 + phase) * 5;
      p.ring(cx + ox, y, rw, Math.max(2, rw * 0.28), i % 3 === 0 ? C12.core : i % 2 ? C12.wind : C12.storm, alpha * 0.9, 2);
    }
  }

  function drawBolt(p, x0, y0, x1, y1, thick, colOuter, colCore, seed, alpha) {
    const segs = 7;
    let px0 = x0, py0 = y0;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const jitter = i === segs ? 0 : Math.sin(seed * 7.3 + i * 3.9) * 11;
      const nx = x0 + (x1 - x0) * u + jitter;
      const ny = y0 + (y1 - y0) * u;
      p.line(px0, py0, nx, ny, colOuter, alpha, thick + 2);
      p.line(px0, py0, nx, ny, colCore, alpha, Math.max(1, thick - 1));
      px0 = nx; py0 = ny;
    }
  }

  function renderV12Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.24 : W * 0.50;
    const sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.72 : W * 0.50;
    const ty = solo ? H * 0.32 : H * 0.35;

    if (t < 0.58) {
      const k = easeOut(clamp01(t / 0.28));
      const a = t < 0.36 ? 1 : 1 - (t - 0.36) / 0.22;
      const cx = sx + (tx - sx) * k;
      const cy = sy + (ty - sy) * k;
      const r = solo ? 14 : 20;
      p.arc(cx, cy, r, r * 0.65, -Math.PI * 0.9, Math.PI * 0.2, C12.storm, a, 5);
      p.arc(cx, cy, r - 2, r * 0.65 - 2, -Math.PI * 0.85, Math.PI * 0.15, C12.wind, a, 3);
      p.arc(cx, cy, r - 3, r * 0.65 - 3, -Math.PI * 0.6, 0, C12.core, a, 1);
      if (k > 0.75) {
        p.star4(tx, ty, (solo ? 13 : 20) * a, C12.bolt, C12.core, a);
        p.ring(tx, ty, (solo ? 16 : 24) * clamp01((t - 0.20) / 0.34), (solo ? 9 : 14) * clamp01((t - 0.20) / 0.34), C12.wind, a, 1.5);
      }
    }
    if (t >= 0.46) {
      const rk = easeOut(clamp01((t - 0.46) / 0.28));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      p.ring(sx, sy, (solo ? 15 : 22) * rk, (solo ? 10 : 15) * rk, C12.wind, a, 2);
      p.star4(sx + Math.cos(t * 9) * 18 * rk, sy + Math.sin(t * 9) * 12 * rk, 4, C12.bolt, C12.core, a);
    }
  }

  function renderV12Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const baseY = solo ? H * 0.78 : H * 0.60;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;
    const k = easeOut(clamp01(t / 0.28));

    // 전장 폭 전체 7줄기 고속 상승 수직 태풍 장벽!
    for (let i = 0; i < 7; i++) {
      const x = W * (0.11 + i * 0.13);
      const h = (solo ? 44 : 62) * k * (0.85 + 0.15 * Math.sin(t * 14 + i));
      p.rect(x - 5, baseY - h, 10, h, C12.storm, 0.42 * fade);
      p.rect(x - 2, baseY - h, 4, h, C12.wind, 0.82 * fade);
      // 상승 바람 화살표
      const ay = baseY - ((t * 90 + i * 18) % Math.max(10, h));
      p.line(x - 4, ay + 4, x, ay, C12.core, fade, 1.5);
      p.line(x + 4, ay + 4, x, ay, C12.core, fade, 1.5);
    }
    // 상단 좌우 찌릿 황금 번개 아크
    if (t >= 0.22) {
      drawBolt(p, W * 0.08, baseY - (solo ? 42 : 58) * k, W * 0.92, baseY - (solo ? 42 : 58) * k, 2, C12.bolt, C12.core, Math.floor(t * 16), fade);
    }
  }

  function renderV12Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const baseY = solo ? H * 0.72 : H * 0.42;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 0 ~ 0.50: 좌우 끝에서 쌍둥이 해상 용오름 중앙으로 돌진!
    if (t < 0.56) {
      const mk = easeIn(clamp01(t / 0.50));
      const lx = W * 0.12 + (cx - W * 0.12) * mk;
      const rx = W * 0.88 - (W * 0.88 - cx) * mk;
      const th = solo ? 48 : 66;
      const tw = solo ? 18 : 26;
      drawTornado(p, lx, baseY, th, tw, t, 0, fade);
      drawTornado(p, rx, baseY, th, tw, t, 2.5, fade);
    }
    // 0.48 ~ 1.0: 중앙 정면 충돌 벼락 대폭발!
    if (t >= 0.48) {
      const bk = clamp01((t - 0.48) / 0.52);
      const ba = (1 - bk * 0.8) * fade;
      if (t < 0.54) p.rect(0, 0, W, H, C12.core, 0.36);
      const R = (solo ? W * 0.46 : W * 0.50) * easeOut(bk);
      p.ring(cx, baseY - 22, R, R * 0.62, C12.wind, ba, 3);
      p.ring(cx, baseY - 22, R * 0.72, R * 0.44, C12.bolt, ba, 2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.2;
        drawBolt(p, cx, baseY - 22, cx + Math.cos(a) * R, baseY - 22 + Math.sin(a) * R * 0.7, 2, C12.bolt, C12.core, i + Math.floor(t * 12), ba);
      }
      p.star4(cx, baseY - 22, (solo ? 26 : 42) * ba, C12.bolt, C12.core, ba);
    }
  }

  function renderV12Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const eyeY = solo ? H * 0.46 : H * 0.38;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C12.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.44 : 0.84));

    // 1. 화면 전체를 뒤덮는 6가닥 태풍 나선 구름벽 고속 회전! (0 ~ 0.98)
    const sk = easeOut(clamp01(t / 0.26));
    const eyeR = (solo ? 14 : 22) * sk;
    for (let arm = 0; arm < 6; arm++) {
      const baseA = (arm / 6) * Math.PI * 2 - t * 4.2;
      for (let step = 0; step < 18; step++) {
        const u = step / 17;
        const r = eyeR + u * (solo ? W * 0.56 : W * 0.66) * sk;
        const a = baseA + u * 2.1;
        const x = cx + Math.cos(a) * r;
        const y = eyeY + Math.sin(a) * r * 0.82;
        const col = u < 0.32 ? C12.wind : u < 0.68 ? C12.storm : C12.deep;
        p.circle(x, y, (solo ? 3.5 : 5) * (0.6 + u * 0.6), col, 0.78 * fade);
      }
    }
    // 중앙 태풍의 눈 링
    p.ring(cx, eyeY, eyeR, eyeR * 0.82, C12.bolt, fade, 2);
    p.ring(cx, eyeY, eyeR + 4, (eyeR + 4) * 0.82, C12.wind, fade * 0.8, 1.5);

    // 2. 0.32 ~ 0.37: 2프레임 칠흑+순백 번개 반전 임팩트!
    if (t >= 0.32 && t < 0.37) {
      p.rect(0, 0, W, H, t < 0.345 ? C12.out : C12.core, 0.82);
      p.star4(cx, eyeY, solo ? 56 : 112, C12.bolt, C12.core, 1);
    }

    // 3. 0.36 ~ 0.96: 5줄기 초대형 황금·순백 낙뢰 동시 강타 + 뇌전 충격파 + 로아 3번개 반격륜!
    if (t >= 0.36) {
      const bk = clamp01((t - 0.36) / 0.44);
      const boltA = bk < 0.75 ? 1 - bk * 0.6 : (1 - bk) * 1.6;
      const strikeXs = [W * 0.16, W * 0.33, W * 0.50, W * 0.67, W * 0.84];
      const strikeYs = solo
        ? [H * 0.52, H * 0.66, H * 0.48, H * 0.66, H * 0.52]
        : [H * 0.35, H * 0.18, H * 0.36, H * 0.18, H * 0.35];
      if (boltA > 0.05) {
        strikeXs.forEach((sx0, i) => {
          const sy0 = strikeYs[i];
          drawBolt(p, sx0, 0, sx0, sy0, i === 2 ? 4 : 3, C12.bolt, C12.core, i * 3 + Math.floor(t * 18), boltA * fade);
          p.ring(sx0, sy0, (solo ? 12 : 18) * easeOut(bk), (solo ? 6 : 9) * easeOut(bk), C12.wind, boltA * fade, 1.5);
          p.star4(sx0, sy0, (i === 2 ? 16 : 11) * boltA, C12.bolt, C12.core, boltA * fade);
        });
      }
      // 아군 순풍 가속 + 로아 3번개 칼날 반격륜
      if (t >= 0.50) {
        const ak = easeOut(clamp01((t - 0.50) / 0.22));
        if (!solo) {
          [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
            [H * 0.68, H * 0.87].forEach((ay) => {
              p.ring(ax, ay + 6, 17 * ak, 5.5 * ak, C12.wind, fade, 1.5);
              p.star4(ax, ay - 12 * ak, 5 * ak, C12.bolt, C12.core, fade);
            });
          });
        }
        const ry = solo ? H * 0.80 : H * 0.68;
        const rad = (solo ? 18 : 28) * ak;
        p.ring(cx, ry, rad, rad * 0.68, C12.bolt, fade, 1.5);
        for (let i = 0; i < 3; i++) {
          const a = t * 6.4 + (i * Math.PI * 2) / 3;
          p.star4(cx + Math.cos(a) * rad, ry + Math.sin(a) * rad * 0.68, 6, C12.bolt, C12.core, fade);
        }
      }
    }
  }

  // =========================================================================
  // 로아 완전 신작 키트 4종 (v9~v12) 등록
  // =========================================================================
  Object.assign(window.ROA_VFX_VERSIONS, {
    v9: {
      id: "v9",
      label: "v9 · 메갈로돈 백상아리 선장 (NEW)",
      short: "v9 메갈로돈",
      desc: "완전 신작 키트! 상어이빨 물기 · 3등지느러미 급습 · 피의 바다 소용돌이 · 초대형 메갈로돈 거대 아가리 강림",
      canvasW: 240, canvasH: 320, bgHex: C9.bg,
      PALETTE: PAL_V9,
      SKILLS: V9_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV9Basic, skill1: renderV9Skill1, skill2: renderV9Skill2, ult: renderV9Ult },
    },
    v10: {
      id: "v10",
      label: "v10 · 크라켄 심해 여제 (NEW)",
      short: "v10 크라켄",
      desc: "완전 신작 키트! 먹물 촉수 채찍 · 심해 먹물 장막 · 쌍촉수 X자 짓밟기 · 거대 황금 크라켄 눈동자 & 8촉수 대침몰",
      canvasW: 240, canvasH: 320, bgHex: C10.bg,
      PALETTE: PAL_V10,
      SKILLS: V10_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV10Basic, skill1: renderV10Skill1, skill2: renderV10Skill2, ult: renderV10Ult },
    },
    v11: {
      id: "v11",
      label: "v11 · 저주받은 황금 & 모래시계 (NEW)",
      short: "v11 모래시계",
      desc: "완전 신작 키트! 저주 금화 튕기기 · 불사의 금화 갑옷 · 유령선 뱃머리 횡단 돌격 · 초대형 모래시계 180° 시간 역전",
      canvasW: 240, canvasH: 320, bgHex: C11.bg,
      PALETTE: PAL_V11,
      SKILLS: V11_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV11Basic, skill1: renderV11Skill1, skill2: renderV11Skill2, ult: renderV11Ult },
    },
    v12: {
      id: "v12",
      label: "v12 · 태풍의 눈 스톰브링거 (NEW)",
      short: "v12 태풍의눈",
      desc: "완전 신작 키트! 진공 회오리 칼날 · 7줄기 태풍 바람장벽 · 쌍둥이 용오름 충돌 폭발 · 태풍의 눈 & 5연 낙뢰",
      canvasW: 240, canvasH: 320, bgHex: C12.bg,
      PALETTE: PAL_V12,
      SKILLS: V12_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV12Basic, skill1: renderV12Skill1, skill2: renderV12Skill2, ult: renderV12Ult },
    },
  });
})();
