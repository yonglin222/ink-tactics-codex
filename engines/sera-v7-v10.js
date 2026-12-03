(function () {
  // v1의 정통 10색 칼각 Bayer 픽셀 기반(기본/스킬1/스킬2 + createPainter)을 공유하고,
  // 궁극기만 4종(v7·v8·v9·v10) 완전 백지 새 프롬프트로 오리지널 제작!
  const base = window.SERA_VFX_VERSIONS && window.SERA_VFX_VERSIONS.v1;
  if (!base) return;

  const C = Object.fromEntries(base.PALETTE.map((p) => [p.key, p.hex]));
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // =========================================================================
  // ★ v7: 「천상의 오르간과 성가대 악보」 (Pipe Organ & Sacred Hymn Scroll)
  // =========================================================================
  const ULT_V7_META = {
    id: "ult",
    slot: "궁극기 · v7 백지 신작",
    slotCls: "ult",
    name: "「대천사 강림 · 천상의 파이프 오르간」",
    enName: "Cathedral Pipe Organ & Sacred Hymn Scroll",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3400,
    intent: "완전 백지 신작 v7: ① 먹남 밤하늘 상단에 9관 황금·사파이어 대형 성당 파이프 오르간이 솟아오름 → ② 각 오르간 관에서 음계 순서대로 수직 화음 빛기둥이 터지며 2프레임 공명 임팩트 → ③ 전장 전체를 S자로 가로지르는 황금 오선지 악보 리본과 다이아 음표들이 적 6칸을 공명 인장(도발)으로 묶고, 아군 6칸 위로는 황금 하프 성가대 결계(받피감 -20%)와 세라 리라 무적 방패 전개.",
    frameDescs: [
      "F1 [오르간 상승]: 밤하늘 상단에 9관 황금 성당 파이프 오르간 웅장 출현",
      "F2 [저음관 점화]: 좌우 외곽 파이프에서 사파이어 화음 빛줄기 순차 점화",
      "F3 [고음관 연쇄]: 중앙 초대형 주파이프까지 9관 전체 음계 연쇄 발사",
      "F4 [공명 임팩트]: 9관 대합주 절정! 2프레임 순백·성금 화음 임팩트 플래시",
      "F5 [악보 전개]: 오르간에서 S자 곡선으로 펼쳐지는 빛나는 황금 오선지 리본",
      "F6 [성가 음표]: 오선지 위를 질주하는 다이아몬드 성광 음표 & 별빛 화음",
      "F7 [적 도발 인장]: 공명 음파가 적 6칸에 도달해 황금 음표 도발 인장 각인",
      "F8 [화음 파동]: 9관 파이프 상단에서 리드미컬하게 춤추는 픽셀 이퀄라이저 광파",
      "F9 [아군 성가 결계]: 아군 6칸 위로 펼쳐지는 황금 오선지 수호 띠(받피감 -20%)",
      "F10 [세라 리라 무적]: 세라 주위에 천상의 황금 하프(리라) 무적 오라 완성",
      "F11 [승화]: 파이프 오르간과 오선지 리본이 Bayer 디더링으로 별빛 승화",
      "F12 [여운]: 마지막 성광 음표와 별가루가 하늘로 흩어지며 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Celestial Cathedral Pipe Organ & Golden Hymn Scroll' original angelic divine magic VFX: towering symmetrical 9-pipe golden gothic cathedral organ (#E8C468, #FFF0B8, #B88635) rising at top with each organ pipe firing staggered vertical sapphire blue (#5DA9FF, #C4F0FF) harmonic light columns like a sacred equalizer, 2-frame pure white (#FFFDF5) resonance flash, sweeping S-curved golden five-line musical staff ribbons unfurling across the scene carrying glowing diamond pixel musical notes and chime rings, golden harp lyre invincibility emblem at bottom center, strict 10-color limited palette with crisp dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no wings, no sword, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 완전 백지 신작 '천상의 파이프 오르간과 성가대 악보': 상단에 솟아오른 9관 황금 성당 파이프 오르간(#E8C468·#FFF0B8·#B88635)에서 각 관이 음계 순으로 사파이어(#5DA9FF·#C4F0FF) 화음 빛기둥을 분출, 2프레임 순백(#FFFDF5) 공명 임팩트, 전장을 S자로 휘감으며 펼쳐지는 황금 5선지 악보 리본과 빛나는 다이아몬드 픽셀 음표, 하단 황금 하프(리라) 무적 방패와 성가 수호 띠, 심청 외곽선(#162E6E), 10색 제한, Bayer 4×4 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function drawPipeOrgan(p, cx, baseY, maxW, maxH, rise, t, alpha) {
    const heights = [0.46, 0.62, 0.78, 0.90, 1.0, 0.90, 0.78, 0.62, 0.46];
    const n = heights.length;
    const step = (maxW * 2) / n;
    const pipeW = Math.max(4, Math.floor(step * 0.72));

    // 하단 오르간 성당 받침대
    const deckY = baseY;
    p.rect(cx - maxW - 3, deckY - 3, maxW * 2 + 6, 6, C.navy, alpha);
    p.rect(cx - maxW - 2, deckY - 2, maxW * 2 + 4, 4, C.goldDk, alpha);
    p.rect(cx - maxW - 1, deckY - 2, maxW * 2 + 2, 1, C.goldHi, alpha);

    heights.forEach((hf, i) => {
      const px0 = cx - maxW + step * (i + 0.5);
      const distCenter = Math.abs(i - 4);
      const pipeH = maxH * hf * rise;
      const topY = deckY - 3 - pipeH;

      // 파이프 음계 공명 발광 (외곽 → 중앙으로 0.08~0.34 순차 점화 후 리듬 펄스)
      const fireAt = 0.08 + (4 - distCenter) * 0.045;
      const active = t >= fireAt;
      const pulse = active ? 0.55 + 0.45 * Math.sin(t * 22 - distCenter * 1.1) : 0;

      // 파이프 본체 (심청 외곽 + 고금/성금/순백 금속 원통)
      p.rect(px0 - pipeW / 2 - 1, topY, pipeW + 2, pipeH, C.navy, alpha);
      p.rect(px0 - pipeW / 2, topY + 1, pipeW, Math.max(1, pipeH - 1), active && pulse > 0.65 ? C.goldHi : C.gold, alpha);
      p.rect(px0 - pipeW / 2 + 1, topY + 1, Math.max(1, Math.floor(pipeW * 0.35)), Math.max(1, pipeH - 1), C.white, alpha * 0.85);
      // 파이프 입술구 (사파이어 음공)
      const mouthY = deckY - 6 - pipeH * 0.16;
      p.rect(px0 - pipeW / 2 + 1, mouthY, Math.max(2, pipeW - 2), 3, active ? C.cyan : C.cobalt, alpha);

      // 파이프 상단에서 뿜어지는 수직 화음 빛기둥!
      if (active) {
        const beamH = (12 + pulse * 26) * (1 - distCenter * 0.08);
        p.rect(px0 - pipeW * 0.36, topY - beamH, Math.max(2, pipeW * 0.72), beamH, C.blue, 0.75 * alpha);
        p.rect(px0 - 1, topY - beamH, 2, beamH, pulse > 0.7 ? C.white : C.cyan, alpha);
        p.star4(px0, topY - beamH, 3 + pulse * 3, C.goldHi, C.white, alpha);
      }
    });
  }

  function drawStaffRibbon(p, W, yCenter, amp, progress, t, alpha) {
    if (progress <= 0.02 || alpha <= 0.02) return;
    const xEnd = Math.floor(W * progress);
    // 황금 5선지 악보 리본 (5줄 평행 사인파)
    for (let x = 4; x < xEnd; x += 2) {
      const u = x / W;
      const baseY = yCenter + Math.sin(u * Math.PI * 2.2 - t * 4.5) * amp;
      p.rect(x, baseY - 7, 2, 15, C.cobalt, 0.25 * alpha);
      for (let ln = -2; ln <= 2; ln++) {
        p.px(x, baseY + ln * 3, ln === 0 ? C.goldHi : C.gold, alpha * (ln === 0 ? 1 : 0.82));
      }
    }
    // 악보 위를 흐르는 픽셀 다이아 음표 7개 (기둥+깃발)
    for (let n = 0; n < 7; n++) {
      const u = ((n / 7 + t * 0.55) % 1);
      const nx = u * W;
      if (nx > xEnd) continue;
      const ny = yCenter + Math.sin(u * Math.PI * 2.2 - t * 4.5) * amp + ((n % 5) - 2) * 3;
      p.diamond(nx, ny, 3.5, C.navy, alpha);
      p.diamond(nx, ny, 2.5, n % 2 ? C.cyan : C.goldHi, alpha);
      p.px(nx, ny, C.white, alpha);
      // 음표 기둥 & 깃발
      p.line(nx + 2, ny, nx + 2, ny - 10, C.white, alpha, 1);
      p.line(nx + 2, ny - 10, nx + 6, ny - 7, C.goldHi, alpha, 1);
    }
  }

  function renderUltV7(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const organY = solo ? H * 0.44 : H * 0.34;
    const organW = solo ? W * 0.40 : W * 0.42;
    const organH = solo ? H * 0.30 : H * 0.22;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C.ink, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.34 : 0.74));

    // 1. 9관 황금 성당 파이프 오르간 출현 & 음계 연쇄 점화
    const orgRise = easeOut(clamp01(t / 0.18));
    drawPipeOrgan(p, cx, organY, organW, organH, orgRise, t, fade);

    // 2. 0.29~0.335: 대합주 2프레임 순백·성금 공명 임팩트!
    if (t >= 0.29 && t < 0.335) {
      p.rect(0, 0, W, H, t < 0.312 ? C.white : C.goldHi, 0.55);
      p.star4(cx, organY - organH * 0.5, solo ? 56 : 108, C.goldHi, C.white, 1);
    }

    // 3. 0.32~0.98: 전장을 S자로 휘감는 2줄기 황금 5선지 악보 리본!
    if (t >= 0.32) {
      const sk = easeOut(clamp01((t - 0.32) / 0.24));
      drawStaffRibbon(p, W, solo ? H * 0.64 : H * 0.50, solo ? 12 : 18, sk, t, fade);
      drawStaffRibbon(p, W, solo ? H * 0.82 : H * 0.78, solo ? 9 : 14, clamp01(sk * 1.15 - 0.1), t + 0.4, fade * 0.95);
    }

    // 4. 0.46~0.96: 적 전체 공명 음표 도발 인장 + 세라 황금 하프(리라) 무적 오라!
    if (t >= 0.46) {
      const pk = easeOut(clamp01((t - 0.46) / 0.20));
      if (!solo) {
        const exs = [W * 0.21, W * 0.50, W * 0.79];
        const eys = [H * 0.16, H * 0.35];
        eys.forEach((ey) => {
          exs.forEach((ex) => {
            p.ellipseRing(ex, ey, 14 * pk, 14 * pk, C.cyan, fade * 0.85, 1);
            p.diamond(ex, ey - 10, 4.5 * pk, C.goldHi, fade);
            p.line(ex + 3, ey - 10, ex + 3, ey - 19, C.white, fade, 1);
          });
        });
      }
      // 세라 중앙 황금 하프(리라) 무적 방패
      const hy = solo ? H * 0.74 : H * 0.68;
      const hw = (solo ? 15 : 22) * pk;
      // U자형 황금 하프 프레임 + 5개 순백 현(String)
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * Math.PI;
        const x = cx + Math.cos(a) * hw;
        const y = hy + Math.sin(a) * (hw * 0.9);
        p.rect(x - 1, y - 1, 3, 3, C.navy, fade);
        p.rect(x, y, 2, 2, C.gold, fade);
      }
      p.line(cx - hw, hy - hw * 0.55, cx - hw, hy, C.goldHi, fade, 2);
      p.line(cx + hw, hy - hw * 0.55, cx + hw, hy, C.goldHi, fade, 2);
      p.line(cx - hw, hy - hw * 0.55, cx + hw, hy - hw * 0.55, C.gold, fade, 2);
      for (let s = -2; s <= 2; s++) {
        const sx = cx + s * (hw * 0.34);
        p.line(sx, hy - hw * 0.52, sx, hy + hw * 0.72, s === 0 ? C.white : C.cyan, fade * 0.9, 1);
      }
      p.star4(cx, hy - hw * 0.65, solo ? 6 : 9, C.goldHi, C.white, fade);
    }
  }

  // =========================================================================
  // ★ v8: 「월식의 성당 — 사파이어 개기월식과 초승달 코로나」 (Lunar Eclipse)
  // =========================================================================
  const ULT_V8_META = {
    id: "ult",
    slot: "궁극기 · v8 백지 신작",
    slotCls: "ult",
    name: "「대천사 강림 · 푸른 월식의 성당」",
    enName: "Sapphire Lunar Eclipse & Diamond-Ring Corona",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3400,
    intent: "완전 백지 신작 v8 (세라의 초승달 푸른 보주 콘셉트 극대화): ① 밤하늘 중앙에 거대한 '사파이어 만월'이 떠오름 → ② 칠흑 그림자 구체가 만월을 서서히 덮어 들어가며 황금 초승달 테두리를 조각 → ③ 완벽한 개기월식 순간! 눈부신 '황금 다이아몬드 링 코로나'와 360° 사파이어 홍염 폭발! → ④ 거대한 쌍둥이 황금 초승달 아크가 아군 전체를 감싸고(받피감 -20%), 월식 그림자·황금 인장이 적 6칸을 봉인(도발)하며, 세라 주위에 회전하는 미니 월식 결계(무적) 전개.",
    frameDescs: [
      "F1 [만월 상승]: 먹남 성당 밤하늘 중앙에 거대한 사파이어 보름달 출현",
      "F2 [식 진입]: 좌측에서 칠흑 월식 그림자가 사파이어 달을 서서히 잠식",
      "F3 [초승달]: 가느다란 황금·사파이어 초승달만 남으며 긴장감 극대화",
      "F4 [개기월식!]: 완벽한 중첩 순간 — 2프레임 칠흑+순백 다이아몬드 링 폭발!",
      "F5 [코로나 분출]: 월식 링 360°에서 사파이어·성금 홍염(코로나) 격렬히 분출",
      "F6 [초승달 확산]: 월식에서 분리된 거대 쌍둥이 황금 초승달 아크 좌우 전개",
      "F7 [적 월식 낙인]: 적 6칸 위로 작은 황금 초승달·일식 도발 링 일제히 점등",
      "F8 [아군 달빛 수호]: 거대 초승달 호가 아군 진형 아래를 감싸며 달빛 방벽 형성",
      "F9 [세라 월식 무적]: 세라 중앙에 회전하는 소형 개기월식 다이아몬드 링 결계",
      "F10 [달빛 은하]: 전장 전체에 사파이어 달빛 파편과 황금 별빛 36개 반짝임",
      "F11 [개기 종료]: 월식 그림자가 물러나며 거대 달이 Bayer 디더링 승화",
      "F12 [여운]: 가느다란 황금 초승달 잔상 하나 반짝이고 깔끔히 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Sapphire Lunar Eclipse & Golden Diamond-Ring Corona' completely original angelic celestial VFX: giant glowing sapphire blue full moon (#5DA9FF, #C4F0FF, #2B62CC) centered in deep midnight sky, jet-black shadow sphere (#0F1630) gliding smoothly across to form a razor-sharp golden crescent (#E8C468) then snapping into total eclipse with a blinding pure white (#FFFDF5) diamond-ring flare on the upper-right rim and jagged 360-degree sapphire & gold corona prominences erupting outward, giant twin symmetrical golden crescent moon barrier arcs sweeping outward below, tiny crescent eclipse lock seals, strict 10-color limited palette with sharp dark navy outlines (#162E6E), Bayer 4x4 dithering, crisp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no wings, no sword, no bell, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 완전 백지 신작 '푸른 월식의 성당': 밤하늘 중앙의 거대한 사파이어 만월(#5DA9FF·#C4F0FF)을 칠흑 그림자(#0F1630)가 서서히 덮으며 날카로운 황금 초승달(#E8C468)을 거쳐 개기월식 완성, 우상단 테두리에서 눈부신 순백(#FFFDF5) 다이아몬드 링 섬광과 360° 사파이어·황금 코로나 홍염 폭발, 하단을 감싸는 거대한 쌍둥이 황금 초승달 수호 아크와 미니 초승달 도발 인장, 심청 외곽선(#162E6E), 10색 제한, Bayer 4×4 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function renderUltV8(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const moonY = solo ? H * 0.44 : H * 0.40;
    const moonR = solo ? W * 0.25 : W * 0.26;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C.ink, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.78));

    // 1. 거대 사파이어 만월 + 크레이터 명암 + 월식 그림자 이동 (0 ~ 0.98)
    const moonIn = easeOut(clamp01(t / 0.14));
    const curR = moonR * (0.4 + moonIn * 0.6);

    // 개기월식 이후 360° 코로나 홍염 (t >= 0.30)
    if (t >= 0.30) {
      const ck = clamp01((t - 0.30) / 0.65);
      const flareCount = 24;
      for (let i = 0; i < flareCount; i++) {
        const a = (i / flareCount) * Math.PI * 2 + t * 0.65;
        const jitter = (i % 3 === 0 ? 1.55 : i % 2 === 0 ? 1.28 : 1.08);
        const len = curR * (0.35 + easeOut(clamp01(ck * 2.2)) * 0.65) * jitter;
        const x0 = cx + Math.cos(a) * (curR - 1);
        const y0 = moonY + Math.sin(a) * (curR - 1);
        const x1 = cx + Math.cos(a) * (curR + len);
        const y1 = moonY + Math.sin(a) * (curR + len);
        p.line(x0, y0, x1, y1, i % 2 === 0 ? C.blue : C.gold, 0.85 * fade, i % 3 === 0 ? 3 : 2);
        p.line(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, i % 2 === 0 ? C.cyan : C.goldHi, fade, 1);
      }
      // 코로나 외곽 사파이어·황금 후광 링
      p.ellipseRing(cx, moonY, curR + 5, curR + 5, C.blue, 0.7 * fade, 2);
      p.ellipseRing(cx, moonY, curR + 2, curR + 2, C.gold, fade, 2);
    }

    // 사파이어 만월 본체
    p.circle(cx, moonY, curR + 1, C.navy, fade);
    p.circle(cx, moonY, curR, C.cobalt, fade);
    p.circle(cx - curR * 0.08, moonY - curR * 0.08, curR * 0.86, C.blue, fade);
    p.circle(cx - curR * 0.22, moonY - curR * 0.22, curR * 0.50, C.cyan, fade);
    p.circle(cx - curR * 0.32, moonY - curR * 0.32, curR * 0.20, C.white, fade);

    // 월식 그림자 구체 (좌측에서 중앙으로 미끄러져 t=0.31에 완벽 중첩!)
    const eclipseSlide = easeInOut(clamp01((t - 0.04) / 0.27));
    const shadowOffX = -curR * 2.1 * (1 - eclipseSlide);
    const shadowX = cx + shadowOffX;
    if (t >= 0.04) {
      p.circle(shadowX, moonY, curR * 0.94, C.ink, fade);
      // 월식 경계에 맺히는 황금 테두리
      p.ellipseRing(cx, moonY, curR, curR, t >= 0.30 ? C.goldHi : C.gold, fade, 1.5);
    }

    // 2. 개기월식 다이아몬드 링 임팩트 (0.30 ~ 0.355) & 지속 다이아몬드 링 글린트!
    const diaX = cx + curR * 0.72;
    const diaY = moonY - curR * 0.68;
    if (t >= 0.30 && t < 0.35) {
      p.rect(0, 0, W, H, t < 0.325 ? C.ink : C.navy, 0.9);
      p.ellipseRing(cx, moonY, curR + 2, curR + 2, C.white, 1, 2);
      p.star4(diaX, diaY, solo ? 52 : 96, C.goldHi, C.white, 1);
    } else if (t >= 0.35) {
      const pulse = 0.75 + 0.25 * Math.sin(t * 18);
      p.star4(diaX, diaY, (solo ? 18 : 28) * pulse, C.goldHi, C.white, fade);
    }

    // 3. 거대 쌍둥이 황금 초승달 수호 아크 (0.38 ~ 0.98) — 좌우 괄호처럼 전장 수호!
    if (t >= 0.38) {
      const ck = easeOut(clamp01((t - 0.38) / 0.24));
      const arcR = (solo ? W * 0.44 : W * 0.48) * ck;
      const arcY = solo ? H * 0.58 : H * 0.62;
      [-1, 1].forEach((side) => {
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const ang = side > 0 ? (-Math.PI * 0.42 + u * Math.PI * 0.84) : (Math.PI * 0.58 + u * Math.PI * 0.84);
          const ax = cx + Math.cos(ang) * arcR;
          const ay = arcY + Math.sin(ang) * (arcR * 0.68);
          const th = Math.max(1, Math.round(Math.sin(u * Math.PI) * 5));
          p.rect(ax - th / 2, ay - th / 2, th + 1, th + 1, C.navy, fade);
          p.rect(ax - th / 2 + 1, ay - th / 2, Math.max(1, th - 1), Math.max(1, th - 1), th > 3 ? C.goldHi : C.gold, fade);
          if (th >= 4) p.px(ax, ay, C.white, fade);
        }
      });

      // 하단 아군 진형 달빛 보호 호
      const botY = solo ? H * 0.86 : H * 0.84;
      p.ellipseRing(cx, botY, W * 0.44 * ck, 16 * ck, C.blue, fade * 0.85, 2);
      p.ellipseRing(cx, botY, W * 0.36 * ck, 12 * ck, C.cyan, fade, 1.5);
      p.ellipseRing(cx, botY, W * 0.28 * ck, 9 * ck, C.goldHi, fade, 1);

      // 적 전체 소형 초승달 도발 낙인 + 세라 미니 월식 무적 링
      if (!solo) {
        const exs = [W * 0.21, W * 0.50, W * 0.79];
        const eys = [H * 0.16, H * 0.35];
        eys.forEach((ey) => {
          exs.forEach((ex) => {
            p.circle(ex, ey - 10, 6 * ck, C.gold, fade);
            p.circle(ex - 2, ey - 11, 5 * ck, C.ink, fade);
            p.star4(ex + 3, ey - 12, 4 * ck, C.goldHi, C.white, fade);
          });
        });
        // 세라 카드 위 소형 개기월식 무적 링
        const sy = H * 0.68;
        p.ellipseRing(cx, sy, 26 * ck, 26 * ck, C.gold, fade, 2);
        p.ellipseRing(cx, sy, 23 * ck, 23 * ck, C.white, fade, 1);
        const rx = cx + Math.cos(t * 6) * 26 * ck;
        const ry = sy + Math.sin(t * 6) * 26 * ck;
        p.star4(rx, ry, 7, C.goldHi, C.white, fade);
      }
    }
  }

  // =========================================================================
  // ★ v9: 「스테인드글라스 대파쇄와 크리스탈 성역」 (Shattered Stained-Glass Prism)
  // =========================================================================
  const ULT_V9_META = {
    id: "ult",
    slot: "궁극기 · v9 백지 신작",
    slotCls: "ult",
    name: "「대천사 강림 · 스테인드글라스 대파쇄」",
    enName: "Shattered Stained-Glass Prism & Crystal Cathedral",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3350,
    intent: "완전 백지 신작 v9: ① 전장 전체가 사파이어·코발트·황금 다각형 스테인드글라스 모자이크 유리창으로 얼어붙음 → ② 중앙에서 순백·황금 균열 번개가 거미줄처럼 전 화면을 찢음 → ③ 쨍그랑! 2프레임 대파쇄 임팩트와 함께 유리창이 36개의 회전하는 픽셀 크리스탈 파편으로 폭발 비산! → ④ 흩어진 크리스탈 파편들이 적 6칸을 마름모 수정 감옥(도발)에 가두고, 아군 6칸 앞에는 각면 다이아 크리스탈 성벽(받피감 -20%)과 세라 회전 정팔면체 무적 수정 완성.",
    frameDescs: [
      "F1 [모자이크 결빙]: 화면 전체에 사파이어·황금 스테인드글라스 격자 패널 출현",
      "F2 [유리 점등]: 스테인드글라스 조각들이 보석처럼 번쩍이며 중앙에 빛 집중",
      "F3 [거미줄 균열]: 중앙에서 사방으로 뻗어 나가는 순백·황금 유리 균열선 12가닥",
      "F4 [대파쇄!]: 2프레임 눈부신 순백 파쇄 임팩트! 유리창 전면 폭발",
      "F5 [파편 폭발]: 36개의 사파이어·황금 삼각/마름모 픽셀 유리 파편 원근 비산",
      "F6 [회전 프리즘]: 파편들이 공중에서 반짝이며 회전하고 눈부신 프리즘 광선 발산",
      "F7 [적 수정 감옥]: 날아간 파편들이 적 6칸에 모여 마름모 크리스탈 감옥 형성(도발)",
      "F8 [아군 수정 성벽]: 아군 진형 아래에서 뾰족한 다면체 크리스탈 결정 7개 솟구침",
      "F9 [세라 정팔면체]: 세라 중앙에 회전하는 황금·빙청 정팔면체 크리스탈 무적 결계",
      "F10 [프리즘 절정]: 적 수정 감옥·아군 크리스탈 벽·공중 프리즘 가루 동시 공명",
      "F11 [승화]: 유리 파편과 수정 결정이 Bayer 4×4 디더링으로 빛가루 분해",
      "F12 [여운]: 반짝이는 작은 다이아 유리 가루 몇 점 남기고 깔끔히 종료",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Shattered Stained-Glass Cathedral & Crystal Prism Sanctuary' completely original angelic VFX: full-frame geometric stained-glass mosaic window panes in royal cobalt (#2B62CC), sapphire (#5DA9FF), and cathedral gold (#E8C468) with dark lead framing (#162E6E), blinding pure white (#FFFDF5) spiderweb lightning cracks radiating from center, dramatic 2-frame shatter impact bursting the entire window into 36 spinning triangular and diamond pixel crystal glass shards flying outward in parallax, crystal prism cages locking targets and faceted sapphire-gold crystal spire wall rising at the bottom around a rotating crystal octahedron shield, strict 10-color limited palette, Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no wings, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 완전 백지 신작 '스테인드글라스 대파쇄와 크리스탈 성역': 화면 전체를 뒤덮은 사파이어(#5DA9FF)·코발트(#2B62CC)·황금(#E8C468) 스테인드글라스 모자이크 창문과 심청 납선(#162E6E), 중앙에서 사방으로 갈라지는 순백(#FFFDF5) 거미줄 균열선, 2프레임 대파쇄 폭발과 함께 36개의 삼각/마름모 픽셀 크리스탈 파편이 입체 회전 비산, 파편들이 재결합해 적을 가두는 수정 감옥(도발)과 하단에 솟아오르는 다면체 크리스탈 성벽(받피감)·정팔면체 무적 결계, 10색 제한, Bayer 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function drawShard(p, cx, cy, r, ang, colA, colB, alpha) {
    const x1 = cx + Math.cos(ang) * r;
    const y1 = cy + Math.sin(ang) * r;
    const x2 = cx + Math.cos(ang + 2.2) * (r * 0.72);
    const y2 = cy + Math.sin(ang + 2.2) * (r * 0.72);
    const x3 = cx + Math.cos(ang - 2.1) * (r * 0.65);
    const y3 = cy + Math.sin(ang - 2.1) * (r * 0.65);
    p.line(x1, y1, x2, y2, C.navy, alpha, 2);
    p.line(x2, y2, x3, y3, C.navy, alpha, 2);
    p.line(x3, y3, x1, y1, C.navy, alpha, 2);
    p.line(cx, cy, x1, y1, colA, alpha, 2);
    p.line(cx, cy, x2, y2, colB, alpha, 2);
    p.line(cx, cy, x3, y3, C.white, alpha, 1);
    p.px(x1, y1, C.white, alpha);
  }

  function drawCrystalSpire(p, cx, baseY, w, h, colA, colB, alpha) {
    if (h < 3 || alpha <= 0.02) return;
    const tipY = baseY - h;
    for (let i = 0; i <= Math.floor(h); i++) {
      const u = i / h; // 0(꼭대기) ~ 1(바닥)
      const hw = u < 0.35 ? (u / 0.35) * w : w * (1 - (u - 0.35) * 0.25);
      const y = tipY + i;
      p.rect(cx - hw - 1, y, hw * 2 + 2, 1, C.navy, alpha);
      p.rect(cx - hw, y, hw, 1, colA, alpha);
      p.rect(cx, y, hw, 1, colB, alpha);
      if (hw >= 2) p.px(cx - Math.floor(hw * 0.4), y, C.white, alpha);
    }
    p.star4(cx, tipY, 4, C.goldHi, C.white, alpha);
  }

  function renderUltV9(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const cy = H * 0.46;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // ── PHASE 1 (0.00 ~ 0.31): 스테인드글라스 모자이크 창문 결빙 + 거미줄 균열!
    if (t < 0.31) {
      const mIn = easeOut(clamp01(t / 0.14));
      const cell = solo ? 18 : 26;
      const cols = Math.ceil(W / cell);
      const rows = Math.ceil(H / cell);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cell, y = r * cell;
          const idx = (r * 7 + c * 3) % 5;
          const col = idx === 0 ? C.cobalt : idx === 1 ? C.blue : idx === 2 ? C.navy : idx === 3 ? C.goldDk : C.cyan;
          const a = (idx === 4 ? 0.32 : 0.46) * mIn;
          p.rect(x + 1, y + 1, cell - 2, cell - 2, col, a);
          // 대각선 유리 분할 납선
          p.line(x, y, x + cell, y, C.navy, 0.85 * mIn, 1);
          p.line(x, y, x, y + cell, C.navy, 0.85 * mIn, 1);
          if ((r + c) % 2 === 0) p.line(x, y, x + cell, y + cell, C.gold, 0.55 * mIn, 1);
        }
      }
      // 0.14~0.31: 중앙에서 뻗어 나가는 거미줄 순백 균열 12가닥!
      if (t >= 0.14) {
        const ck = easeOut(clamp01((t - 0.14) / 0.16));
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + (i % 3) * 0.12;
          const len = ck * Math.max(W, H) * 0.72;
          const mx = cx + Math.cos(a + 0.08) * len * 0.45;
          const my = cy + Math.sin(a + 0.08) * len * 0.45;
          const ex = cx + Math.cos(a) * len;
          const ey = cy + Math.sin(a) * len;
          p.line(cx, cy, mx, my, C.white, 1, 2);
          p.line(mx, my, ex, ey, C.goldHi, 1, 1);
        }
        p.star4(cx, cy, 12 + ck * 26, C.goldHi, C.white, 1);
      }
      return;
    }

    // ── PHASE 2-A (0.31 ~ 0.355): 대파쇄 2프레임 눈부신 순백 임팩트!
    if (t < 0.355) {
      p.rect(0, 0, W, H, t < 0.332 ? C.white : C.cyan, 0.85);
      p.star4(cx, cy, solo ? 64 : 120, C.goldHi, C.white, 1);
      return;
    }

    // ── PHASE 2-B ~ 4 (0.355 ~ 1.0): 36개 스테인드글라스 파편 폭발 비산 + 수정 감옥 + 크리스탈 성벽!
    p.rect(0, 0, W, H, C.ink, 0.68 * fade);
    const sk = clamp01((t - 0.355) / 0.645);

    // 36개 회전하는 스테인드글라스 크리스탈 파편 폭발
    const sCount = solo ? 22 : 36;
    for (let i = 0; i < sCount; i++) {
      const a = (i / sCount) * Math.PI * 2 + (i % 5) * 0.17;
      const spd = 0.35 + (i % 4) * 0.22;
      const dist = easeOut(sk) * W * 0.85 * spd;
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist * 0.88 + sk * sk * 28;
      const rot = a + sk * (4 + (i % 3) * 2.5);
      const sz = (solo ? 5 : 8) + (i % 3) * 2;
      const colA = i % 3 === 0 ? C.gold : i % 2 === 0 ? C.blue : C.cyan;
      const colB = i % 3 === 0 ? C.goldHi : C.cobalt;
      drawShard(p, sx, sy, sz, rot, colA, colB, fade);
    }

    // 적 6칸 크리스탈 프리즘 감옥 (도발!)
    if (t >= 0.48) {
      const pk = easeOut(clamp01((t - 0.48) / 0.20));
      const targets = solo
        ? [{ x: W * 0.26, y: H * 0.28 }, { x: W * 0.74, y: H * 0.28 }]
        : [
            { x: W * 0.21, y: H * 0.16 }, { x: W * 0.50, y: H * 0.16 }, { x: W * 0.79, y: H * 0.16 },
            { x: W * 0.21, y: H * 0.35 }, { x: W * 0.50, y: H * 0.35 }, { x: W * 0.79, y: H * 0.35 },
          ];
      targets.forEach((tg) => {
        const pr = (solo ? 13 : 16) * pk;
        p.diamond(tg.x, tg.y, pr + 1, C.navy, fade);
        p.diamond(tg.x, tg.y, pr, C.cyan, fade);
        p.diamond(tg.x, tg.y, pr * 0.65, C.gold, fade);
        p.line(tg.x - pr, tg.y, tg.x + pr, tg.y, C.white, fade * 0.8, 1);
        p.star4(tg.x, tg.y - pr, 5 * pk, C.goldHi, C.white, fade);
      });
    }

    // 아군 전체 다면체 크리스탈 성벽 (받피감 -20%) + 세라 회전 정팔면체 무적 수정!
    if (t >= 0.52) {
      const wk = easeOut(clamp01((t - 0.52) / 0.24));
      const baseY = solo ? H * 0.94 : H * 0.94;
      const spires = [
        { dx: -0.40, w: 8,  h: 34, cA: C.blue,  cB: C.cobalt },
        { dx: -0.27, w: 10, h: 46, cA: C.cyan,  cB: C.blue },
        { dx: -0.14, w: 9,  h: 38, cA: C.gold,  cB: C.goldDk },
        { dx:  0.00, w: 12, h: 52, cA: C.cyan,  cB: C.blue },
        { dx:  0.14, w: 9,  h: 38, cA: C.gold,  cB: C.goldDk },
        { dx:  0.27, w: 10, h: 46, cA: C.cyan,  cB: C.blue },
        { dx:  0.40, w: 8,  h: 34, cA: C.blue,  cB: C.cobalt },
      ];
      spires.forEach((sp) => {
        drawCrystalSpire(p, cx + sp.dx * W, baseY, sp.w * (solo ? 0.72 : 1), sp.h * (solo ? 0.62 : 1) * wk, sp.cA, sp.cB, fade * 0.92);
      });

      // 세라 중앙 회전 정팔면체 무적 결계
      const oy = solo ? H * 0.58 : H * 0.68;
      const or = (solo ? 18 : 26) * wk;
      const spinX = Math.cos(t * 7) * or * 0.55;
      p.diamond(cx, oy, or + 1, C.navy, fade);
      p.diamond(cx, oy, or, C.goldHi, fade);
      p.line(cx, oy - or, cx + spinX, oy, C.white, fade, 1);
      p.line(cx, oy + or, cx + spinX, oy, C.cyan, fade, 1);
      p.line(cx - or, oy, cx + or, oy, C.gold, fade, 1);
      p.star4(cx, oy, 7 * wk, C.cyan, C.white, fade);
    }
  }

  // =========================================================================
  // ★ v10: 「순백의 백비둘기 성좌와 은하수 강림」 (White Dove Constellation & Star-Bridge)
  // =========================================================================
  const ULT_V10_META = {
    id: "ult",
    slot: "궁극기 · v10 백지 신작",
    slotCls: "ult",
    name: "「대천사 강림 · 백비둘기 성좌의 은하수」",
    enName: "White Dove Constellation & Milky Way Star-Bridge",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3450,
    intent: "완전 백지 신작 v10 (세라의 오른손 흰 비둘기 + 신화 별빛 극대화): ① 깊은 성당 밤하늘에 17개의 별이 차례로 점등되며 황금 성좌선으로 이어져 하늘을 덮는 '거대한 백비둘기 성좌(Constellation)'를 그림 → ② 성좌가 완성되는 순간 2프레임 북극성 임팩트와 함께 거대 백비둘기 성좌가 살아 움직이는 '유성 백비둘기'로 실체화! → ③ 유성 백비둘기가 전장을 대각선으로 화려하게 활강하며 적 6칸에 북극성 십자 성좌 낙인(도발)을 찍고, 아군 6칸 위로는 반짝이는 '은하수 성광 다리'(받피감 -20%)와 세라 북극성 왕관(무적)을 펼쳐 놓음.",
    frameDescs: [
      "F1 [별빛 점등]: 먹남 밤하늘에 백비둘기 성좌의 17개 별이 차례로 반짝이며 출현",
      "F2 [성좌선 연결]: 별과 별을 잇는 가느다란 황금 성좌선이 날개 윤곽을 그려나감",
      "F3 [성좌 완성]: 밤하늘 전체를 덮는 거대한 '백비둘기 성좌도' 완벽 완성!",
      "F4 [북극성 임팩트]: 성좌 심장부 북극성 폭발! 2프레임 순백·사파이어 섬광",
      "F5 [유성 실체화]: 거대 성좌가 순백·빙청 유성 백비둘기로 실체화해 날개짓",
      "F6 [성광 활강]: 유성 백비둘기가 별빛 꼬리를 길게 끌며 전장을 대각선 급강하",
      "F7 [적 성좌 낙인]: 활강 충격파로 적 6칸에 빛나는 북극성 십자 도발 표식 각인",
      "F8 [은하수 개방]: 활강 궤적이 아군 6칸 전체를 잇는 '은하수 성광 다리'로 전개",
      "F9 [별빛 성역]: 은하수 다리 위에서 수십 개의 사파이어·황금 별빛이 춤추며 수호",
      "F10 [세라 북극성 무적]: 세라 머리 위에 찬란한 북극성 황금 왕관 & 별빛 오라 완성",
      "F11 [성좌 승화]: 백비둘기 성좌와 은하수가 Bayer 디더링으로 밤하늘에 녹아듦",
      "F12 [여운]: 17개의 별빛만 은은히 반짝이다 사라지며 서정적 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Giant White Dove Constellation & Milky Way Star-Bridge' completely original celestial angelic VFX: deep starry night sky (#0F1630) where 17 bright pixel stars ignite sequentially and connect via crisp golden constellation lines (#E8C468, #FFF0B8) forming a colossal outstretched White Dove constellation across the heavens, blinding polar-star impact flash transforming the constellation into a blazing pure white (#FFFDF5) and celestial cyan (#C4F0FF) star-comet dove diving diagonally across the battlefield leaving a shimmering sapphire-gold Milky Way star-bridge river across the bottom, crisp 4-point polar star lock marks and golden polar star crown, strict 10-color limited palette with dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 완전 백지 신작 '백비둘기 성좌의 은하수': 깊은 밤하늘(#0F1630)에 17개 별이 순차 점등되며 황금 성좌선(#E8C468·#FFF0B8)으로 이어져 하늘을 덮는 거대한 백비둘기 성좌 완성, 심장부 북극성 2프레임 임팩트 후 성좌가 순백(#FFFDF5)·빙청(#C4F0FF) 유성 백비둘기로 실체화해 전장을 대각선 활강, 적 위치에 북극성 십자 도발 표식 각인, 하단에 반짝이는 사파이어·황금 은하수 성광 다리(받피감)와 북극성 왕관 무적 오라 전개, 10색 제한, Bayer 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  // 백비둘기 성좌 별 좌표 (정규화 -1 ~ +1) & 연결 간선
  const DOVE_STARS = [
    [ 0.00, -0.58], // 0: 머리
    [-0.12, -0.46], // 1: 부리/목 좌
    [ 0.12, -0.46], // 2: 목 우
    [ 0.00, -0.18], // 3: 심장(북극성!)
    [-0.30, -0.32], // 4: 왼날개 어깨
    [-0.64, -0.50], // 5: 왼날개 상단 끝
    [-0.86, -0.26], // 6: 왼날개 외곽
    [-0.68,  0.02], // 7: 왼날개 하단
    [-0.32, -0.02], // 8: 왼날개 뿌리
    [ 0.30, -0.32], // 9: 오른날개 어깨
    [ 0.64, -0.50], // 10: 오른날개 상단 끝
    [ 0.86, -0.26], // 11: 오른날개 외곽
    [ 0.68,  0.02], // 12: 오른날개 하단
    [ 0.32, -0.02], // 13: 오른날개 뿌리
    [ 0.00,  0.18], // 14: 허리
    [-0.22,  0.46], // 15: 꼬리 좌
    [ 0.22,  0.46], // 16: 꼬리 우
  ];
  const DOVE_EDGES = [
    [0,1],[0,2],[1,3],[2,3],
    [3,4],[4,5],[5,6],[6,7],[7,8],[8,3],
    [3,9],[9,10],[10,11],[11,12],[12,13],[13,3],
    [3,14],[14,15],[14,16],[15,16],
  ];

  function renderUltV10(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const cy = solo ? H * 0.44 : H * 0.38;
    const scaleX = solo ? W * 0.46 : W * 0.48;
    const scaleY = solo ? H * 0.38 : H * 0.30;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 0. 깊은 성좌 밤하늘 암전 + 배경 은은한 별점 28개
    p.rect(0, 0, W, H, C.ink, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.78));
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 53 + 7) % 94 + 3) / 100 * W;
      const sy = ((i * 29 + 11) % 90 + 5) / 100 * H;
      if (Math.sin(t * 8 + i * 1.9) > -0.1) p.px(sx, sy, i % 4 === 0 ? C.goldHi : C.cyan, fade * 0.65);
    }

    // ── ACT 1 (0.00 ~ 0.96): 백비둘기 성좌 17개 별 순차 점등 & 황금 성좌선 연결!
    const starProg = clamp01(t / 0.22);
    const edgeProg = clamp01((t - 0.06) / 0.24);
    const pts = DOVE_STARS.map(([nx, ny]) => [cx + nx * scaleX, cy + ny * scaleY]);

    // 성좌선 순차 드로잉
    const maxEdges = Math.floor(edgeProg * DOVE_EDGES.length);
    for (let i = 0; i < maxEdges; i++) {
      const [a, b] = DOVE_EDGES[i];
      p.line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], t >= 0.34 ? C.cyan : C.gold, 0.85 * fade, 1);
    }
    // 17개 별 점등
    const maxStars = Math.ceil(starProg * pts.length);
    for (let i = 0; i < maxStars; i++) {
      const [sx, sy] = pts[i];
      const isHeart = i === 3;
      const r = isHeart ? (solo ? 7 : 10) : (i === 5 || i === 10 ? 5 : 3.5);
      p.star4(sx, sy, r * (0.85 + 0.15 * Math.sin(t * 14 + i)), isHeart ? C.cyan : C.goldHi, C.white, fade);
    }

    // ── ACT 2-A (0.31 ~ 0.355): 심장부 북극성 2프레임 폭발 임팩트!
    if (t >= 0.31 && t < 0.355) {
      const [hx, hy] = pts[3];
      p.rect(0, 0, W, H, t < 0.332 ? C.ink : C.navy, 0.92);
      p.star4(hx, hy, solo ? 62 : 118, C.cyan, C.white, 1);
      // 성좌 전체 순백 플래시
      DOVE_EDGES.forEach(([a, b]) => p.line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], C.white, 1, 2));
    }

    // ── ACT 2-B (0.35 ~ 0.68): 실체화한 유성 백비둘기 전장 대각선 급강하!
    if (t >= 0.35 && t <= 0.72) {
      const dk = easeInOut(clamp01((t - 0.35) / 0.33));
      const sx0 = W * 0.14, sy0 = H * 0.16;
      const sx1 = W * 0.86, sy1 = H * 0.72;
      const dx = sx0 + (sx1 - sx0) * dk;
      const dy = sy0 + (sy1 - sy0) * dk - Math.sin(dk * Math.PI) * (solo ? 18 : 28);
      const bx = sx0 + (sx1 - sx0) * Math.max(0, dk - 0.38);
      const by = sy0 + (sy1 - sy0) * Math.max(0, dk - 0.38) - Math.sin(Math.max(0, dk - 0.38) * Math.PI) * (solo ? 18 : 28);

      // 유성 꼬리 3겹 (사파이어 → 빙청 → 순백 + 황금 별가루)
      p.line(bx, by, dx, dy, C.blue, 0.85 * fade, 7);
      p.line(bx, by, dx, dy, C.cyan, 0.95 * fade, 4);
      p.line((bx + dx) / 2, (by + dy) / 2, dx, dy, C.white, fade, 2);
      for (let i = 0; i < 8; i++) {
        const u = i / 8;
        const px0 = bx + (dx - bx) * u + Math.sin(i * 3 + t * 20) * 7;
        const py0 = by + (dy - by) * u + Math.cos(i * 2 + t * 18) * 7;
        p.star4(px0, py0, i % 2 ? 4 : 2.5, C.goldHi, C.white, fade);
      }
      // 유성 선두 대형 빛나는 픽셀 백비둘기!
      p.dove(dx, dy, Math.floor(t * 20), 1, false);
      p.star4(dx, dy, solo ? 10 : 14, C.goldHi, C.white, 1);
    }

    // ── ACT 3 (0.48 ~ 0.98): 은하수 성광 다리(아군 받피감) + 적 6칸 북극성 낙인(도발) + 세라 북극성 왕관(무적)!
    if (t >= 0.48) {
      const mk = easeOut(clamp01((t - 0.48) / 0.24));
      const bridgeY = solo ? H * 0.80 : H * 0.78;
      const bw = W * 0.46 * mk;

      // 반짝이는 사파이어·황금 은하수 강물 다리 (아군 진형 전체 횡단)
      for (let x = Math.floor(cx - bw); x <= Math.floor(cx + bw); x += 2) {
        const u = (x - (cx - bw)) / Math.max(1, bw * 2);
        const wy = bridgeY + Math.sin(u * Math.PI * 2 + t * 3.5) * 9;
        p.rect(x, wy - 8, 2, 16, C.cobalt, 0.42 * fade);
        p.rect(x, wy - 5, 2, 10, C.blue, 0.58 * fade);
        p.rect(x, wy - 2, 2, 4, C.cyan, 0.82 * fade);
        if (x % 8 === 0) p.px(x, wy + ((x % 16) - 8) * 0.6, C.white, fade);
        if (x % 14 === 0) p.px(x, wy - 6, C.goldHi, fade);
      }

      // 적 전체 6칸 북극성 십자 도발 낙인
      if (!solo) {
        const exs = [W * 0.21, W * 0.50, W * 0.79];
        const eys = [H * 0.16, H * 0.35];
        eys.forEach((ey) => {
          exs.forEach((ex) => {
            p.diamond(ex, ey - 8, 7 * mk, C.gold, fade);
            p.star4(ex, ey - 8, 9 * mk, C.goldHi, C.white, fade);
          });
        });
        // 세라 머리 위 북극성 황금 왕관(무적 1턴!)
        const sy = H * 0.68;
        p.ellipseRing(cx, sy - 24, 20 * mk, 5 * mk, C.gold, fade, 2);
        p.star4(cx, sy - 28, 10 * mk, C.goldHi, C.white, fade);
        p.star4(cx - 14 * mk, sy - 24, 5 * mk, C.cyan, C.white, fade);
        p.star4(cx + 14 * mk, sy - 24, 5 * mk, C.cyan, C.white, fade);
      }
    }
  }

  // =========================================================================
  // 4개 버전(v7, v8, v9, v10) 일괄 등록
  // =========================================================================
  const NEW_VERSIONS = [
    {
      id: "v7",
      label: "v7 · 천상의 파이프 오르간 (NEW)",
      short: "v7 오르간",
      desc: "백지 신작! 9관 황금 파이프 오르간 음계 점화 · S자 황금 5선지 악보 리본 · 다이아 음표 · 하프 무적 (240×320)",
      ultMeta: ULT_V7_META,
      ultRenderer: renderUltV7,
    },
    {
      id: "v8",
      label: "v8 · 푸른 월식의 성당 (NEW)",
      short: "v8 푸른 월식",
      desc: "백지 신작! 거대 사파이어 만월 → 개기월식 다이아몬드 링 코로나 폭발 · 쌍둥이 황금 초승달 수호 아크 (240×320)",
      ultMeta: ULT_V8_META,
      ultRenderer: renderUltV8,
    },
    {
      id: "v9",
      label: "v9 · 스테인드글라스 대파쇄 (NEW)",
      short: "v9 유리 파쇄",
      desc: "백지 신작! 전면 스테인드글라스 결빙 → 거미줄 균열 → 36개 파편 대파쇄 · 적 수정 감옥 · 크리스탈 성벽 (240×320)",
      ultMeta: ULT_V9_META,
      ultRenderer: renderUltV9,
    },
    {
      id: "v10",
      label: "v10 · 백비둘기 성좌 은하수 (NEW)",
      short: "v10 성좌 은하",
      desc: "백지 신작! 17개 별 백비둘기 성좌도 완성 → 유성 백비둘기 급강하 · 아군 은하수 다리 · 북극성 왕관 (240×320)",
      ultMeta: ULT_V10_META,
      ultRenderer: renderUltV10,
    },
  ];

  NEW_VERSIONS.forEach((nv) => {
    window.SERA_VFX_VERSIONS[nv.id] = {
      id: nv.id,
      label: nv.label,
      short: nv.short,
      desc: nv.desc,
      canvasW: base.canvasW,
      canvasH: base.canvasH,
      bgHex: base.bgHex,
      PALETTE: base.PALETTE,
      NEGATIVE_PROMPT: base.NEGATIVE_PROMPT,
      SKILLS: {
        basic: base.SKILLS.basic,
        skill1: base.SKILLS.skill1,
        skill2: base.SKILLS.skill2,
        ult: nv.ultMeta,
      },
      createPainter: base.createPainter,
      RENDERERS: {
        basic: base.RENDERERS.basic,
        skill1: base.RENDERERS.skill1,
        skill2: base.RENDERERS.skill2,
        ult: nv.ultRenderer,
      },
    };
  });
})();
