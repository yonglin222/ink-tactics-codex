(function () {
  // v1의 정통 10색 칼각 Bayer 픽셀 기반(기본/스킬1/스킬2 + createPainter)을 공유하고,
  // v10의 F1~F3(17별 백비둘기 성좌 완성)을 기준으로 F4~F12만 4가지 완전 신규 버전으로 제작!
  const base = window.SERA_VFX_VERSIONS && window.SERA_VFX_VERSIONS.v1;
  if (!base) return;

  const C = Object.fromEntries(base.PALETTE.map((p) => [p.key, p.hex]));
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp01(t); return t * t * t; }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // =========================================================================
  // 공통 기준: v10 F1~F3 (17개 별 백비둘기 성좌도)
  // =========================================================================
  const DOVE_STARS = [
    [ 0.00, -0.58], // 0: 머리
    [-0.12, -0.46], // 1: 목 좌
    [ 0.12, -0.46], // 2: 목 우
    [ 0.00, -0.18], // 3: 심장(북극성)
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

  // 삼각형 폴리곤 픽셀 채우기 (성좌 실체화 / 날개 면 채우기용)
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
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / denom;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / denom;
        const c = 1 - a - b;
        if (a >= 0 && b >= 0 && c >= 0) {
          p.px(x, y, color, alpha);
        }
      }
    }
  }

  // 공통 밤하늘 배경 + F1~F3 백비둘기 성좌도 (flap: 날개 퍼덕임, pull: 수축률)
  function drawStarrySky(p, W, H, t, fade, solo) {
    p.rect(0, 0, W, H, C.ink, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.78));
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 53 + 7) % 94 + 3) / 100 * W;
      const sy = ((i * 29 + 11) % 90 + 5) / 100 * H;
      if (Math.sin(t * 8 + i * 1.9) > -0.1) p.px(sx, sy, i % 4 === 0 ? C.goldHi : C.cyan, fade * 0.65);
    }
  }

  function getConstellationPts(W, H, solo, flap = 0, pull = 0, yShift = 0) {
    const cx = W * 0.5;
    const cy = (solo ? H * 0.44 : H * 0.38) + yShift;
    const scaleX = solo ? W * 0.46 : W * 0.48;
    const scaleY = solo ? H * 0.38 : H * 0.30;
    const heartX = cx;
    const heartY = cy - 0.18 * scaleY;

    return DOVE_STARS.map(([nx, ny], idx) => {
      let lx = nx;
      let ly = ny;
      // 날개(4~8, 9~13) 상하 역동적 날개짓 오프셋
      if (flap !== 0 && idx >= 4 && idx <= 13) {
        const wingDist = Math.abs(nx);
        ly += flap * wingDist * 0.46;
        lx *= (1 - Math.abs(flap) * 0.08);
      }
      let px0 = cx + lx * scaleX;
      let py0 = cy + ly * scaleY;
      // 심장(북극성) 중심 수축
      if (pull > 0) {
        px0 = px0 + (heartX - px0) * pull;
        py0 = py0 + (heartY - py0) * pull;
      }
      return [px0, py0];
    });
  }

  function drawConstellationBase(p, pts, t, fade, solo, lineCol = null, starBoost = 1) {
    const starProg = clamp01(t / 0.22);
    const edgeProg = clamp01((t - 0.06) / 0.20);
    const maxEdges = Math.floor(edgeProg * DOVE_EDGES.length);
    for (let i = 0; i < maxEdges; i++) {
      const [a, b] = DOVE_EDGES[i];
      p.line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], lineCol || C.gold, 0.88 * fade, 1);
    }
    const maxStars = Math.ceil(starProg * pts.length);
    for (let i = 0; i < maxStars; i++) {
      const [sx, sy] = pts[i];
      const isHeart = i === 3;
      const r = (isHeart ? (solo ? 7 : 10) : (i === 5 || i === 10 ? 5 : 3.5)) * starBoost;
      p.star4(sx, sy, r * (0.85 + 0.15 * Math.sin(t * 14 + i)), isHeart ? C.cyan : C.goldHi, C.white, fade);
    }
  }

  // 공통 팔각 별빛 마법진(물결 대체용 칼각 기하학 성역!)
  function drawOctagramRing(p, cx, cy, rx, ry, rot, colA, colB, alpha) {
    if (rx < 3 || alpha <= 0.02) return;
    p.ellipseRing(cx, cy, rx, ry, colA, alpha, 2);
    p.ellipseRing(cx, cy, rx * 0.84, ry * 0.84, colB, alpha * 0.9, 1);
    for (let sq = 0; sq < 2; sq++) {
      const baseA = rot + sq * (Math.PI / 4);
      const pts = [];
      for (let i = 0; i < 4; i++) {
        const a = baseA + i * (Math.PI / 2);
        pts.push([cx + Math.cos(a) * rx * 0.84, cy + Math.sin(a) * ry * 0.84]);
      }
      for (let i = 0; i < 4; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % 4];
        p.line(x0, y0, x1, y1, sq === 0 ? colB : C.cyan, alpha * 0.85, 1);
      }
    }
  }

  // =========================================================================
  // ★ v10-A: 「성좌 거대 각성 — 천상의 백비둘기 실체화 & 팔각 성좌진」
  // =========================================================================
  const ULT_V10A_META = {
    id: "ult",
    slot: "궁극기 · v10-A",
    slotCls: "ult",
    name: "「대천사 강림 · 백비둘기 성좌 각성」",
    enName: "Awakened White Dove Constellation & Astrolabe Circle",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3400,
    intent: "v10 F1~F3 유지 + F4~F12 리빌드 A안: ① F1~F3에서 완성된 거대 백비둘기 성좌 자체가 사파이어·빙청·순백 스테인드 성광으로 면이 채워지며 실체화! → ② 화면 전체 폭의 거대 성좌 백비둘기가 웅장하게 날개짓하며 좌우 날개 끝 별에서 6줄기 수직 성광 별창이 적 6칸에 꽂힘(도발) → ③ 물결 대신 아군 진형 아래로 칼각 황금·빙청 팔각 천체 마법진(Astrolabe)과 세라 북극성 이중 헤일로 무적 방패 전개.",
    frameDescs: [
      "F1 [별빛 점등]: 먹남 밤하늘에 백비둘기 성좌 17개 별 순차 출현 (v10 기준 유지)",
      "F2 [성좌선 연결]: 황금 성좌선이 날개와 꼬리 윤곽을 선명히 연결 (v10 기준 유지)",
      "F3 [성좌 완성]: 밤하늘을 덮는 거대 백비둘기 성좌도 완벽 완성 (v10 기준 유지)",
      "F4 [성광 면 각성]: 성좌 폴리곤 내부에 코발트·사파이어 빛이 차오르며 거대 비둘기 각성",
      "F5 [대날개 팽창]: 실체화한 거대 백비둘기가 순백·황금 윤곽으로 두 날개를 힘차게 치켜듦",
      "F6 [거대 날개짓!]: 날개를 아래로 크게 휘두르며 전장 전체에 순백·빙청 아크 충격파 발산",
      "F7 [날개끝 별창]: 좌우 날개 별에서 6줄기 칼각 성광 별창이 적 6칸으로 수직 투하",
      "F8 [적 도발 인장]: 별창이 꽂힌 적 6칸에 다이아몬드 성좌 도발 낙인 & 십자 섬광",
      "F9 [팔각 성좌진]: 아군 진형 아래 회전하는 칼각 황금·사파이어 팔각 천체 마법진 전개(받피감)",
      "F10 [세라 성좌 무적]: 세라 중앙에 회전하는 북극성 이중 헤일로 & 8각 성광 방패 완성",
      "F11 [성좌 승화]: 거대 실체화 비둘기와 팔각 마법진이 Bayer 디더링으로 별빛 승화",
      "F12 [여운]: 17개의 별빛과 북극성만 고요히 반짝이다 깔끔히 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Awakened Giant White Dove Constellation & Golden Astrolabe Sanctuary' angelic VFX: [F1-F3] deep starry night sky (#0F1630) where 17 bright pixel stars ignite sequentially and connect via crisp golden constellation lines (#E8C468, #FFF0B8) forming a colossal outstretched White Dove constellation; [F4-F6] the entire constellation fills from within with luminous faceted sapphire (#5DA9FF), celestial cyan (#C4F0FF), and pure white (#FFFDF5) starlight so the colossal constellation dove itself awakens and sweeps its massive radiant wings downward unleashing twin wide golden-cyan shockwave arcs; [F7-F12] six crisp vertical star-lances drop from the wingtip stars stamping diamond taunt seals across upper targets while a razor-sharp rotating golden octagram astrolabe sanctuary circle (no water waves) unfolds cleanly at the bottom around a polar-star double-halo shield, strict 10-color limited palette with dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '백비둘기 성좌 각성과 팔각 성좌진': [F1~F3] 깊은 밤하늘(#0F1630)에 17개 별과 황금 성좌선(#E8C468)으로 거대한 백비둘기 성좌도 완성, [F4~F6] 성좌 폴리곤 면 자체가 사파이어(#5DA9FF)·빙청(#C4F0FF)·순백(#FFFDF5) 성광으로 채워지며 거대 성좌 백비둘기 자체가 각성해 웅장하게 날개짓하고 좌우 아크 충격파 발산, [F7~F12] 날개 끝 별에서 6줄기 수직 성광 별창이 내려꽂혀 적 도발 인장을 새기고, 하단에는 물결 없이 칼각으로 회전하는 황금·빙청 팔각 천체 마법진(받피감)과 북극성 이중 헤일로 무적 결계 전개, 10색 제한, 심청 외곽선(#162E6E), Bayer 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function renderUltV10A(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    drawStarrySky(p, W, H, t, fade, solo);

    // F4(0.28)부터 거대 백비둘기 성좌 자체가 날개짓하며 각성!
    let flap = 0;
    if (t >= 0.28 && t < 0.44) {
      // 날개 힘차게 치켜올림
      flap = -easeOut((t - 0.28) / 0.16) * 0.72;
    } else if (t >= 0.44 && t < 0.62) {
      // 웅장하게 아래로 휘두름!
      const k = easeOut((t - 0.44) / 0.18);
      flap = -0.72 + k * 1.48;
    } else if (t >= 0.62) {
      flap = 0.76 - easeInOut(clamp01((t - 0.62) / 0.28)) * 0.56 + Math.sin(t * 14) * 0.08;
    }

    const pts = getConstellationPts(W, H, solo, flap, 0, t >= 0.44 ? -Math.sin(clamp01((t - 0.44) / 0.25) * Math.PI) * 6 : 0);

    // F4~F11: 성좌 폴리곤 면에 사파이어·빙청·순백 성광 채우기 (거대 비둘기 실체화!)
    if (t >= 0.27) {
      const fillIn = easeOut(clamp01((t - 0.27) / 0.16)) * fade;
      const bodyTris = [
        [0, 1, 2], [1, 2, 3], [3, 14, 15], [3, 14, 16], [14, 15, 16],
      ];
      const wingOuterTris = [
        [3, 4, 5], [3, 5, 6], [3, 6, 7], [3, 7, 8],
        [3, 9, 10], [3, 10, 11], [3, 11, 12], [3, 12, 13],
      ];
      wingOuterTris.forEach(([a, b, c], idx) => {
        fillTri(p, pts[a][0], pts[a][1], pts[b][0], pts[b][1], pts[c][0], pts[c][1], idx % 2 === 0 ? C.cobalt : C.blue, fillIn * 0.52);
      });
      bodyTris.forEach(([a, b, c]) => {
        fillTri(p, pts[a][0], pts[a][1], pts[b][0], pts[b][1], pts[c][0], pts[c][1], C.cyan, fillIn * 0.65);
      });
      // 날개 앞전 순백·황금 깃털 리지 강조
      [
        [3, 4], [4, 5], [5, 6], [3, 9], [9, 10], [10, 11],
      ].forEach(([a, b]) => {
        p.line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], C.white, fillIn * 0.95, 2);
      });
    }

    // F1~F3 기준 성좌선 & 17별
    drawConstellationBase(p, pts, t, fade, solo, t >= 0.34 ? C.goldHi : C.gold, t >= 0.34 ? 1.15 : 1);

    // F5~F6 (0.43 ~ 0.58): 거대 날개짓 순간 순백·빙청 아크 충격파!
    if (t >= 0.43 && t < 0.62) {
      const wk = easeOut(clamp01((t - 0.43) / 0.19));
      const wa = (1 - wk) * 0.95;
      if (t < 0.465) {
        p.rect(0, 0, W, H, C.white, 0.32);
        p.star4(pts[3][0], pts[3][1], solo ? 56 : 102, C.goldHi, C.white, 1);
      }
      const ry = (solo ? H * 0.46 : H * 0.42) + wk * 24;
      p.ellipseRing(cx, ry, W * (0.20 + wk * 0.46), H * (0.08 + wk * 0.16), C.cyan, wa, 2);
      p.ellipseRing(cx, ry, W * (0.14 + wk * 0.40), H * (0.05 + wk * 0.12), C.goldHi, wa, 1.5);
    }

    // F7~F11 (0.48 ~ 0.96): 날개 별에서 6줄기 수직 성광 별창 낙하 + 적 도발 낙인!
    if (t >= 0.48) {
      const lk = easeOut(clamp01((t - 0.48) / 0.18));
      const lanceFade = t < 0.72 ? 1 : clamp01(1 - (t - 0.72) / 0.16);
      const targets = solo
        ? [{ x: W * 0.26, y: H * 0.32 }, { x: W * 0.74, y: H * 0.32 }]
        : [
            { x: W * 0.21, y: H * 0.16 }, { x: W * 0.50, y: H * 0.16 }, { x: W * 0.79, y: H * 0.16 },
            { x: W * 0.21, y: H * 0.35 }, { x: W * 0.50, y: H * 0.35 }, { x: W * 0.79, y: H * 0.35 },
          ];
      targets.forEach((tg, i) => {
        const topY = Math.max(0, tg.y - (solo ? 42 : 76));
        const curY = topY + (tg.y - topY) * lk;
        if (lanceFade > 0.05) {
          p.line(tg.x, topY, tg.x, curY, C.blue, lanceFade * 0.85, 5);
          p.line(tg.x, topY, tg.x, curY, C.white, lanceFade, 2);
          p.diamond(tg.x, curY, 5, C.goldHi, lanceFade);
        }
        if (lk > 0.85) {
          p.diamond(tg.x, tg.y, 11 * fade, C.gold, fade);
          p.star4(tg.x, tg.y, 8 * fade, C.goldHi, C.white, fade);
        }
      });
    }

    // F8~F11 (0.54 ~ 0.98): 물결 ZERO! 칼각 황금·사파이어 팔각 천체 마법진(아군 받피감) + 세라 북극성 이중 헤일로!
    if (t >= 0.54) {
      const ak = easeOut(clamp01((t - 0.54) / 0.22));
      const ay = solo ? H * 0.78 : H * 0.77;
      drawOctagramRing(p, cx, ay, (solo ? W * 0.36 : W * 0.44) * ak, (solo ? H * 0.13 : H * 0.12) * ak, t * 1.4, C.blue, C.gold, fade * 0.95);
      drawOctagramRing(p, cx, ay, (solo ? W * 0.22 : W * 0.27) * ak, (solo ? H * 0.08 : H * 0.075) * ak, -t * 2.1, C.cyan, C.goldHi, fade);

      // 세라 중앙 북극성 이중 헤일로 무적 방패
      const sy = solo ? H * 0.72 : H * 0.68;
      p.ellipseRing(cx, sy, (solo ? 18 : 25) * ak, (solo ? 18 : 25) * ak, C.gold, fade, 2);
      p.ellipseRing(cx, sy, (solo ? 14 : 20) * ak, (solo ? 14 : 20) * ak, C.white, fade * 0.9, 1);
      p.star4(cx, sy - (solo ? 18 : 25) * ak, 7 * ak, C.goldHi, C.white, fade);
    }
  }

  // =========================================================================
  // ★ v10-B: 「17성 성좌 일제 포격 — 궤도 성광 레이저 & 육각 이지스 결계」
  // =========================================================================
  const ULT_V10B_META = {
    id: "ult",
    slot: "궁극기 · v10-B",
    slotCls: "ult",
    name: "「대천사 강림 · 17성 성좌 일제 포격」",
    enName: "17-Star Constellation Orbital Barrage & Hex Aegis",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3400,
    intent: "v10 F1~F3 유지 + F4~F12 리빌드 B안: ① F1~F3 거대 백비둘기 성좌 완성 직후, 17개 모든 별이 일제히 과충전되며 적 6칸을 향해 가느다란 황금 조준선(Lock-on)을 연결 → ② 2프레임 섬광과 함께 백비둘기 양 날개의 별들에서 사파이어·순백 궤도 광선 포격이 적 전체로 집중 투하(도발) → ③ 동시에 심장 북극성에서 세라로 내려온 성광 기둥이 물결 대신 아군 6칸을 감싸는 칼각 3연 육각형 이지스 별빛 방벽(받피감 -20%)과 세라 회전 6각 무적 방패 전개.",
    frameDescs: [
      "F1 [별빛 점등]: 먹남 밤하늘에 백비둘기 성좌 17개 별 순차 출현 (v10 기준 유지)",
      "F2 [성좌선 연결]: 황금 성좌선이 날개와 꼬리 윤곽을 선명히 연결 (v10 기준 유지)",
      "F3 [성좌 완성]: 밤하늘을 덮는 거대 백비둘기 성좌도 완벽 완성 (v10 기준 유지)",
      "F4 [17성 과충전]: 백비둘기 성좌의 17개 별이 일제히 빙청·황금으로 강렬히 팽창",
      "F5 [황금 조준선]: 날개 별들에서 적 6칸과 세라를 향해 정밀한 황금 성광 조준선 연결",
      "F6 [궤도 일제 포격!]: 2프레임 섬광과 함께 날개 별들에서 굵은 사파이어·순백 광선 일제 발사!",
      "F7 [다중 폭격]: 적 6칸에 집중 포격 광선이 꽂히며 순백·성금 십자 폭발 & 타겟 링 각인",
      "F8 [성광 수직 기둥]: 심장 북극성에서 세라로 수직 성광 기둥이 내려오며 무적 결계 점화",
      "F9 [육각 이지스 방벽]: 아군 6칸 위로 3연 칼각 사파이어·황금 육각형 별빛 방벽 전개(받피감)",
      "F10 [성좌 포화 절정]: 상단 성좌 잔광 · 적 타겟 인장 · 아군 육각 이지스 성벽 동시 공명",
      "F11 [승화]: 광선과 육각 방벽이 Bayer 4×4 디더링으로 별빛 분해",
      "F12 [여운]: 17개 별이 차분히 빛을 거두며 깔끔히 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, '17-Star Constellation Orbital Beam Barrage & Hexagonal Aegis' angelic VFX: [F1-F3] deep starry night sky (#0F1630) where 17 bright pixel stars ignite sequentially and connect via crisp golden constellation lines (#E8C468, #FFF0B8) forming a colossal White Dove constellation; [F4-F5] all 17 stars supercharge simultaneously and project razor-thin golden targeting sightlines downward; [F6-F8] synchronized orbital laser barrage of crisp sapphire blue (#5DA9FF), cyan (#C4F0FF), and pure white (#FFFDF5) beams firing directly from the constellation wing stars into lower-upper target zones with sharp starburst impacts and lock-on crosshairs; [F9-F12] a central golden beam from Polaris unfolds three interlocking crisp hexagonal crystal-star Aegis barriers across the bottom (no wavy water) and a rotating hex invincibility shield, strict 10-color limited palette with dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '17성 성좌 일제 포격과 육각 이지스 결계': [F1~F3] 깊은 밤하늘(#0F1630)에 17개 별과 황금 성좌선(#E8C468)으로 거대 백비둘기 성좌도 완성, [F4~F5] 17개 별 일제 과충전 및 정밀 황금 조준선 연결, [F6~F8] 백비둘기 날개 별들에서 사파이어(#5DA9FF)·빙청(#C4F0FF)·순백(#FFFDF5) 궤도 광선이 적 위치로 일제 포격되며 십자 타겟 폭발 & 도발 각인, [F9~F12] 심장 북극성 성광 기둥이 하단에 물결 없이 3연 칼각 육각형 이지스 방벽(받피감)과 회전 육각 무적 방패 전개, 10색 제한, 심청 외곽선(#162E6E), Bayer 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function renderUltV10B(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    drawStarrySky(p, W, H, t, fade, solo);
    const pts = getConstellationPts(W, H, solo, 0, 0, solo ? -H * 0.04 : -H * 0.03);
    const boost = t >= 0.27 && t < 0.56 ? 1 + easeOut(clamp01((t - 0.27) / 0.14)) * 0.55 : 1;
    drawConstellationBase(p, pts, t, fade, solo, t >= 0.30 ? C.cyan : C.gold, boost);

    const targets = solo
      ? [
          { x: W * 0.22, y: H * 0.62, star: 5 },
          { x: W * 0.50, y: H * 0.66, star: 3 },
          { x: W * 0.78, y: H * 0.62, star: 10 },
        ]
      : [
          { x: W * 0.21, y: H * 0.16, star: 5 },
          { x: W * 0.50, y: H * 0.16, star: 0 },
          { x: W * 0.79, y: H * 0.16, star: 10 },
          { x: W * 0.21, y: H * 0.35, star: 6 },
          { x: W * 0.50, y: H * 0.35, star: 14 },
          { x: W * 0.79, y: H * 0.35, star: 11 },
        ];

    // F4~F5 (0.28 ~ 0.44): 17성 과충전 + 정밀 황금 조준선 (Lock-on!)
    if (t >= 0.28 && t < 0.45) {
      const lk = easeOut(clamp01((t - 0.28) / 0.14));
      targets.forEach((tg) => {
        const [sx, sy] = pts[tg.star];
        const ex = sx + (tg.x - sx) * lk;
        const ey = sy + (tg.y - sy) * lk;
        p.line(sx, sy, ex, ey, C.goldHi, 0.85, 1);
        if (lk > 0.6) {
          p.ellipseRing(tg.x, tg.y, 13 * (1.4 - lk * 0.4), 13 * (1.4 - lk * 0.4), C.gold, 0.9, 1);
        }
      });
    }

    // F6~F8 (0.44 ~ 0.74): 궤도 성광 광선 일제 포격!!
    if (t >= 0.44 && t < 0.76) {
      const bk = clamp01((t - 0.44) / 0.32);
      const bAlpha = bk < 0.15 ? bk / 0.15 : 1 - (bk - 0.15) / 0.85;
      if (t < 0.48) {
        p.rect(0, 0, W, H, C.white, 0.38);
      }
      targets.forEach((tg, i) => {
        const [sx, sy] = pts[tg.star];
        const th = Math.max(1, Math.round((solo ? 4 : 6) * bAlpha));
        p.line(sx, sy, tg.x, tg.y, C.blue, bAlpha * 0.9, th + 2);
        p.line(sx, sy, tg.x, tg.y, C.cyan, bAlpha, th);
        p.line(sx, sy, tg.x, tg.y, C.white, bAlpha, Math.max(1, Math.floor(th * 0.5)));
        // 타격 지점 십자 폭발
        p.star4(tg.x, tg.y, (solo ? 10 : 15) * bAlpha, C.goldHi, C.white, bAlpha);
      });
    }

    // 적 도발 타겟 인장 유지 (0.50 ~ 0.96)
    if (t >= 0.50 && !solo) {
      const tk = easeOut(clamp01((t - 0.50) / 0.14));
      targets.forEach((tg) => {
        p.hexRing(tg.x, tg.y, 12 * tk, 12 * tk, C.gold, fade * 0.9);
        p.star4(tg.x, tg.y - 12 * tk, 4.5, C.goldHi, C.white, fade);
      });
    }

    // F8~F11 (0.50 ~ 0.98): 심장 북극성 기둥 → 물결 ZERO! 3연 칼각 육각형 이지스 방벽(아군 받피감) + 세라 6각 무적 방패!
    if (t >= 0.50) {
      const hk = easeOut(clamp01((t - 0.50) / 0.22));
      const sy = solo ? H * 0.78 : H * 0.68;
      // 북극성 → 세라 수직 광선 기둥 (초반에만 번쩍)
      if (t < 0.72) {
        const pa = clamp01(1 - (t - 0.50) / 0.22);
        p.line(pts[3][0], pts[3][1], cx, sy, C.cyan, pa * 0.85, 4);
        p.line(pts[3][0], pts[3][1], cx, sy, C.white, pa, 2);
      }
      // 아군 6칸 수호 3연 육각형 이지스 방벽 (좌·중·우 깔끔한 기하학 방패!)
      const hexY = solo ? H * 0.80 : H * 0.77;
      const hxList = solo ? [cx - 32, cx, cx + 32] : [W * 0.21, W * 0.50, W * 0.79];
      const hr = (solo ? 16 : 26) * hk;
      hxList.forEach((hx, idx) => {
        p.hexRing(hx, hexY, hr + 2, hr * 0.85 + 2, C.navy, fade);
        p.hexRing(hx, hexY, hr, hr * 0.85, idx === 1 ? C.goldHi : C.blue, fade);
        p.hexRing(hx, hexY, hr * 0.72, hr * 0.60, idx === 1 ? C.white : C.cyan, fade * 0.9);
        p.star4(hx, hexY - hr * 0.85, 5 * hk, C.goldHi, C.white, fade);
      });
      // 육각 방벽 3개를 연결하는 깔끔한 직선 황금 결계선
      p.line(hxList[0] - hr * 0.6, hexY, hxList[2] + hr * 0.6, hexY, C.gold, fade * 0.85, 1);

      // 세라 중앙 이중 육각 무적 오라
      if (!solo) {
        p.hexRing(cx, sy, 27 * hk, 27 * hk, C.goldHi, fade);
        p.hexRing(cx, sy, 22 * hk, 22 * hk, C.white, fade * 0.9);
      }
    }
  }

  // =========================================================================
  // ★ v10-C: 「천구 성당 돔 결계 — 성좌 천구 & 고딕 별빛 성채」
  // =========================================================================
  const ULT_V10C_META = {
    id: "ult",
    slot: "궁극기 · v10-C",
    slotCls: "ult",
    name: "「대천사 강림 · 천구 성당 돔」",
    enName: "Celestial Meridian Dome & Gothic Star-Arch Fortress",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3450,
    intent: "v10 F1~F3 유지 + F4~F12 리빌드 C안: ① F1~F3 거대 백비둘기 성좌가 완성된 직후, 심장 북극성에서 전장 전체를 감싸는 웅장한 '황금 경선 천구 돔(Celestial Dome)'이 구면 격자로 전개! → ② 천구 돔 꼭대기에 백비둘기 성좌가 수호신처럼 빛나며, 돔 위도선에서 적 6칸으로 내려오는 황금 십자 성좌 사슬이 적 전체를 구속(도발) → ③ 물결 대신 아군 진형 위로 고딕 첨두 별빛 아치 3채(성당 성채)가 칼각으로 솟아올라 아군 전체(받피감 -20%)와 세라 북극성 보주 결계(무적)를 완벽 수호.",
    frameDescs: [
      "F1 [별빛 점등]: 먹남 밤하늘에 백비둘기 성좌 17개 별 순차 출현 (v10 기준 유지)",
      "F2 [성좌선 연결]: 황금 성좌선이 날개와 꼬리 윤곽을 선명히 연결 (v10 기준 유지)",
      "F3 [성좌 완성]: 밤하늘을 덮는 거대 백비둘기 성좌도 완벽 완성 (v10 기준 유지)",
      "F4 [천구 개방]: 백비둘기 심장 북극성에서 황금 경선·위선 천구 돔 격자가 사방으로 팽창",
      "F5 [성당 돔 완성]: 전장 전체를 덮는 사파이어·황금 대형 천구 성당 돔 & 12별자리 룬 점등",
      "F6 [천구 섬광]: 천구 돔 천정 백비둘기 성좌가 순백으로 발광하며 전장 하향 판정 섬광!",
      "F7 [성좌 사슬 구속]: 천구 돔 상단 아치에서 황금 별빛 사슬이 적 6칸에 수직 결박(도발)",
      "F8 [고딕 별빛 성채]: 아군 진형 위로 3연 고딕 첨두 별빛 아치와 황금 기둥이 칼각 상승(받피감)",
      "F9 [보주 무적 결계]: 천정 북극성의 빛이 세라 앞 푸른 성광 보주 구체 방패로 응축(무적)",
      "F10 [성역 완성]: 천구 돔 · 백비둘기 성좌 · 적 성좌 사슬 · 아군 고딕 별빛 성채 완전 조화",
      "F11 [승화]: 천구 경선과 고딕 아치가 Bayer 디더링으로 밤하늘에 녹아듦",
      "F12 [여운]: 백비둘기 성좌 17별만 고요히 빛나며 장엄하게 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Celestial Meridian Cathedral Dome & Gothic Star-Arch Fortress' angelic VFX: [F1-F3] deep starry night sky (#0F1630) where 17 bright pixel stars ignite sequentially and connect via crisp golden constellation lines (#E8C468, #FFF0B8) forming a colossal White Dove constellation; [F4-F6] the Polar Star expands into a monumental transparent sapphire-and-gold celestial sphere cathedral dome with crisp curved golden meridian ribs and 12 glowing star-runes arching over the entire battlefield with the White Dove constellation enshrined at its zenith; [F7-F12] crisp golden constellation chains lock upper targets while three towering architectural gothic pointed star-arches with golden pillars rise cleanly across the bottom (no wavy water) surrounding a radiant blue-gold orb barrier, strict 10-color limited palette with dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '천구 성당 돔과 고딕 별빛 성채': [F1~F3] 깊은 밤하늘(#0F1630)에 17개 별과 황금 성좌선(#E8C468)으로 거대 백비둘기 성좌도 완성, [F4~F6] 북극성에서 사파이어(#5DA9FF)·황금 경선 리브와 12별 룬이 새겨진 초대형 천구 성당 돔이 전장을 덮으며 천정에 백비둘기 성좌 안치, [F7~F12] 천구 돔에서 내려온 황금 성좌 사슬이 적을 결박(도발)하고, 하단에는 물결 없이 3연 고딕 첨두 별빛 아치 성채(받피감)와 세라 성광 보주 무적 결계 전개, 10색 제한, 심청 외곽선(#162E6E), Bayer 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function drawGothicStarArch(p, cx, baseY, w, h, alpha) {
    if (h < 4 || alpha <= 0.02) return;
    // 좌우 황금 기둥
    const pH = h * 0.56;
    p.rect(cx - w - 1, baseY - pH, 4, pH, C.navy, alpha);
    p.rect(cx - w, baseY - pH, 2, pH, C.gold, alpha);
    p.rect(cx + w - 3, baseY - pH, 4, pH, C.navy, alpha);
    p.rect(cx + w - 2, baseY - pH, 2, pH, C.gold, alpha);
    // 고딕 첨두 아치 곡선
    const steps = 16;
    const archBaseY = baseY - pH;
    const archH = h - pH;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0(좌기둥) ~ 1(꼭대기)
      const lx = cx - w + w * u;
      const rx = cx + w - w * u;
      const ay = archBaseY - Math.pow(Math.sin(u * Math.PI * 0.5), 0.72) * archH;
      p.rect(lx - 1, ay - 1, 3, 3, C.navy, alpha);
      p.rect(lx, ay, 2, 2, u > 0.7 ? C.goldHi : C.gold, alpha);
      p.rect(rx - 1, ay - 1, 3, 3, C.navy, alpha);
      p.rect(rx, ay, 2, 2, u > 0.7 ? C.goldHi : C.gold, alpha);
      // 아치 내부 사파이어 유리 막
      if (i % 2 === 0) {
        p.line(lx + 1, ay + 2, rx - 1, ay + 2, C.blue, alpha * 0.28, 1);
      }
    }
    // 꼭대기 북극성 장식
    p.star4(cx, baseY - h, 5, C.goldHi, C.white, alpha);
  }

  function renderUltV10C(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    drawStarrySky(p, W, H, t, fade, solo);
    const pts = getConstellationPts(W, H, solo, 0, 0, solo ? -H * 0.08 : -H * 0.08);

    // F4~F11 (0.28 ~ 0.98): 초대형 황금 경선 천구 성당 돔 전개!
    if (t >= 0.28) {
      const dk = easeOut(clamp01((t - 0.28) / 0.22));
      const domeY = solo ? H * 0.52 : H * 0.48;
      const domeR = (solo ? W * 0.46 : W * 0.48) * dk;

      // 반투명 코발트 천구 내부 음영
      p.circle(cx, domeY, domeR, C.cobalt, 0.24 * fade);
      // 외곽 2중 천구 링
      p.ellipseRing(cx, domeY, domeR, domeR, C.blue, 0.85 * fade, 2);
      p.ellipseRing(cx, domeY, domeR - 2, domeR - 2, C.gold, fade, 1.5);
      // 3개 세로 경선(Meridian) 리브 + 2개 가로 위선(Latitude)
      p.ellipseRing(cx, domeY, domeR * 0.55, domeR, C.gold, 0.78 * fade, 1);
      p.ellipseRing(cx, domeY, domeR * 0.22, domeR, C.cyan, 0.65 * fade, 1);
      p.ellipseRing(cx, domeY, domeR, domeR * 0.28, C.goldHi, 0.85 * fade, 1);
      p.ellipseRing(cx, domeY - domeR * 0.45, domeR * 0.88, domeR * 0.18, C.cyan, 0.65 * fade, 1);
      // 천구 둘레 12개 별자리 룬 점등
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.45;
        const rx = cx + Math.cos(a) * domeR;
        const ry = domeY + Math.sin(a) * domeR;
        p.star4(rx, ry, i % 3 === 0 ? 5 : 3, C.goldHi, C.white, fade);
      }
    }

    // F1~F3 백비둘기 성좌 (천구 돔 천정에서 수호신처럼 빛남!)
    drawConstellationBase(p, pts, t, fade, solo, t >= 0.36 ? C.goldHi : C.gold, t >= 0.36 ? 1.15 : 1);

    // F6 (0.42 ~ 0.47): 천구 완성 순간 순백 하향 판정 섬광!
    if (t >= 0.42 && t < 0.47) {
      p.rect(0, 0, W, H, C.white, 0.35);
      p.star4(pts[3][0], pts[3][1], solo ? 52 : 96, C.cyan, C.white, 1);
    }

    // F7~F11 (0.47 ~ 0.96): 적 6칸 성좌 황금 사슬 결박 (도발!)
    if (t >= 0.47 && !solo) {
      const ck = easeOut(clamp01((t - 0.47) / 0.18));
      const exs = [W * 0.21, W * 0.50, W * 0.79];
      const eys = [H * 0.16, H * 0.35];
      eys.forEach((ey) => {
        exs.forEach((ex) => {
          const r = 13 * ck;
          p.line(ex - r, ey - r * 0.6, ex + r, ey + r * 0.6, C.gold, fade, 2);
          p.line(ex + r, ey - r * 0.6, ex - r, ey + r * 0.6, C.goldHi, fade, 2);
          p.diamond(ex, ey, 6 * ck, C.white, fade);
        });
      });
    }

    // F8~F11 (0.52 ~ 0.98): 물결 ZERO! 3연 고딕 첨두 별빛 아치 성채(아군 받피감) + 세라 성광 보주 무적!
    if (t >= 0.52) {
      const gk = easeOut(clamp01((t - 0.52) / 0.22));
      const baseY = solo ? H * 0.95 : H * 0.94;
      const archH = (solo ? 36 : 56) * gk;
      const archW = solo ? 18 : 30;
      drawGothicStarArch(p, solo ? cx - 34 : W * 0.21, baseY, archW * 0.88, archH * 0.85, fade * 0.92);
      drawGothicStarArch(p, cx, baseY, archW * 1.05, archH * 1.12, fade);
      drawGothicStarArch(p, solo ? cx + 34 : W * 0.79, baseY, archW * 0.88, archH * 0.85, fade * 0.92);
      // 하단 직선 황금 기단선
      p.rect(cx - W * 0.44 * gk, baseY - 2, W * 0.88 * gk, 2, C.goldHi, fade);

      // 세라 중앙 성광 보주 구체 무적 결계
      const sy = solo ? H * 0.78 : H * 0.68;
      const or = (solo ? 11 : 17) * gk;
      p.circle(cx, sy, or, C.blue, fade * 0.45);
      p.ellipseRing(cx, sy, or, or, C.cyan, fade, 1.5);
      p.ellipseRing(cx, sy, or + 5, or + 5, C.gold, fade, 1.5);
      p.star4(cx, sy, 6 * gk, C.goldHi, C.white, fade);
    }
  }

  // =========================================================================
  // ★ v10-D: 「성좌 초신성 & 40여 개 성광 깃털 폭우 + 쌍익 수호 문장」
  // =========================================================================
  const ULT_V10D_META = {
    id: "ult",
    slot: "궁극기 · v10-D",
    slotCls: "ult",
    name: "「대천사 강림 · 성좌 초신성 & 깃털 폭우」",
    enName: "Constellation Supernova, Feather Blizzard & Twin-Wing Crest",
    effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
    size: 128,
    frames: 12,
    duration: 3400,
    intent: "v10 F1~F3 유지 + F4~F12 리빌드 D안: ① F1~F3 거대 백비둘기 성좌 완성 직후, 17개 별과 성좌선이 심장 북극성으로 팽팽히 중력 수축(충전 텐션!) → ② 2프레임 칠흑 반전 + 순백 8방향 초신성 십자 폭발(타격감 극대화!) → ③ 어설픈 별 낙하선 대신, 초신성에서 42개의 칼각 순백·빙청·황금 성광 깃털이 전장 전체를 가로지르며 화려한 깃털 폭우로 쏟아짐! → ④ 물결 대신 아군 진형 아래로 대칭 황금 쌍익 수호 문장(Twin-Wing Crest)과 세라 이중 성광 헤일로 무적 전개.",
    frameDescs: [
      "F1 [별빛 점등]: 먹남 밤하늘에 백비둘기 성좌 17개 별 순차 출현 (v10 기준 유지)",
      "F2 [성좌선 연결]: 황금 성좌선이 날개와 꼬리 윤곽을 선명히 연결 (v10 기준 유지)",
      "F3 [성좌 완성]: 밤하늘을 덮는 거대 백비둘기 성좌도 완벽 완성 (v10 기준 유지)",
      "F4 [성좌 중력 수축]: 17개 별과 황금 성좌선이 심장 북극성 한 점으로 급속 응축!",
      "F5 [초신성 십자 폭발!]: 2프레임 칠흑 반전 + 전 화면 순백·황금 8방향 초신성 십자 대폭발!",
      "F6 [깃털 폭우 개시]: 초신성 중심에서 42개의 순백·빙청·황금 픽셀 성광 깃털이 대량 분출",
      "F7 [성광 깃털 눈보라]: 전장을 비스듬히 가로지르는 웅장한 성광 깃털 폭우 & 천정 백비둘기 잔상",
      "F8 [적 깃털 낙인]: 깃털이 떨어진 적 6칸에 찬란한 4각 북극성 황금 도발 인장 점등",
      "F9 [쌍익 수호 문장]: 아군 진형 아래 좌우 대칭 황금·빙청 쌍익 방패 문장 전개(받피감)",
      "F10 [세라 이중 헤일로]: 세라 중앙에 찬란한 황금·순백 이중 성광 헤일로 & 별빛 깃털 무적 완성",
      "F11 [승화]: 깃털 폭우와 쌍익 수호 문장이 Bayer 디더링으로 성광 분해",
      "F12 [여운]: 순백 깃털 몇 장과 별가루가 은은히 흩어지며 서정적 마무리",
    ],
    promptEn:
      "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Constellation Supernova, Celestial Feather Blizzard & Twin-Wing Sanctuary Crest' angelic VFX: [F1-F3] deep starry night sky (#0F1630) where 17 bright pixel stars ignite sequentially and connect via crisp golden constellation lines (#E8C468, #FFF0B8) forming a colossal White Dove constellation; [F4-F5] the entire constellation pulls tightly inward into the central Polar Star and detonates in a crisp 2-frame inverted-ink and pure white (#FFFDF5) 8-ray supernova cross burst; [F6-F8] a lush diagonal blizzard of 40+ crisp angled pure white, celestial cyan (#C4F0FF), and golden pixel angel feathers cascades gloriously across the battlefield stamping blazing 4-point polar-star lock seals on upper targets; [F9-F12] a crisp symmetrical golden Twin-Wing Shield Crest and geometric floor halo unfolds cleanly at the bottom (no wavy water) around a glowing double-halo invincibility aura, strict 10-color limited palette with dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
    promptKo:
      "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '성좌 초신성과 성광 깃털 폭우': [F1~F3] 깊은 밤하늘(#0F1630)에 17개 별과 황금 성좌선(#E8C468)으로 거대 백비둘기 성좌도 완성, [F4~F5] 성좌 전체가 심장 북극성 한 점으로 중력 수축 후 2프레임 칠흑 반전 + 순백(#FFFDF5) 8방향 초신성 십자 대폭발, [F6~F8] 초신성에서 40여 개의 칼각 순백·빙청(#C4F0FF)·황금 픽셀 성광 깃털이 전장을 가로지르는 화려한 깃털 폭우로 쏟아지며 적 위치에 북극성 도발 낙인 각인, [F9~F12] 하단에 물결 없이 좌우 대칭 황금 쌍익 수호 문장(받피감)과 이중 성광 헤일로 무적 결계 전개, 10색 제한, 심청 외곽선(#162E6E), Bayer 디더링, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
  };

  function drawTwinWingCrest(p, cx, cy, span, progress, alpha) {
    if (progress <= 0.02 || alpha <= 0.02) return;
    const w = span * progress;
    // 중앙 성광 다이아 문장
    p.diamond(cx, cy, 10 * progress, C.navy, alpha);
    p.diamond(cx, cy, 8 * progress, C.goldHi, alpha);
    p.star4(cx, cy, 7 * progress, C.cyan, C.white, alpha);

    // 좌우 대칭 5겹 칼각 천사 날개 실루엣 문장 (물결 ZERO!)
    [-1, 1].forEach((side) => {
      for (let f = 0; f < 5; f++) {
        const len = w * (1 - f * 0.14);
        const y0 = cy - 6 + f * 4.5;
        const y1 = cy - 16 + f * 6.5;
        const x0 = cx + side * (8 + f * 2);
        const x1 = cx + side * (8 + len);
        p.line(x0, y0, x1, y1, C.navy, alpha, 4);
        p.line(x0, y0, x1, y1, f === 0 ? C.white : f < 3 ? C.goldHi : C.cyan, alpha, 2);
        p.px(x1, y1, C.white, alpha);
      }
    });
    // 하단 기하학 수평 수호 링
    p.ellipseRing(cx, cy + 12, w * 0.92, 6 * progress, C.blue, alpha * 0.85, 1.5);
    p.ellipseRing(cx, cy + 12, w * 0.65, 4 * progress, C.gold, alpha, 1);
  }

  function renderUltV10D(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    drawStarrySky(p, W, H, t, fade, solo);

    // F4 (0.27 ~ 0.37): 성좌 전체가 북극성 한 점으로 중력 수축!
    let pull = 0;
    if (t >= 0.27 && t < 0.38) {
      pull = easeIn(clamp01((t - 0.27) / 0.11)) * 0.88;
    }

    const pts = getConstellationPts(W, H, solo, 0, pull, 0);
    const [hx, hy] = pts[3];

    if (t < 0.38) {
      drawConstellationBase(p, pts, t, 1, solo, t >= 0.27 ? C.cyan : C.gold, t >= 0.27 ? 1 + pull * 0.8 : 1);
      if (t >= 0.27) {
        // 수축 링
        const rr = (1 - pull) * (solo ? 46 : 78);
        p.ellipseRing(hx, hy, rr, rr, C.goldHi, 0.9, 1.5);
      }
      return;
    }

    // F5 (0.38 ~ 0.44): 2프레임 칠흑 반전 + 순백·황금 8방향 초신성 십자 대폭발!
    if (t < 0.44) {
      const first = t < 0.41;
      p.rect(0, 0, W, H, first ? C.ink : C.navy, 0.94);
      const R = solo ? 72 : 138;
      // 8방향 초신성 광선
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const len = i % 2 === 0 ? R : R * 0.68;
        const ex = hx + Math.cos(a) * len;
        const ey = hy + Math.sin(a) * len;
        p.line(hx, hy, ex, ey, first ? C.cyan : C.goldHi, 1, i % 2 === 0 ? 5 : 3);
        p.line(hx, hy, ex, ey, C.white, 1, i % 2 === 0 ? 2 : 1);
      }
      p.star4(hx, hy, solo ? 48 : 88, C.goldHi, C.white, 1);
      return;
    }

    // F6~F12 (0.44 ~ 1.00): 초신성 충격파 + 42개 성광 깃털 폭우 + 적 북극성 낙인 + 아군 쌍익 수호 문장!
    const sk = clamp01((t - 0.44) / 0.56);

    // 초신성 여파 확산 링 (초반)
    if (sk < 0.35) {
      const rk = easeOut(sk / 0.35);
      const ra = 1 - rk;
      p.ellipseRing(hx, hy, W * 0.72 * rk, W * 0.72 * rk, C.cyan, ra, 2);
      p.ellipseRing(hx, hy, W * 0.52 * rk, W * 0.52 * rk, C.goldHi, ra, 1.5);
    }

    // 은은하게 재점등되는 상단 백비둘기 성좌 잔상
    const ghostPts = getConstellationPts(W, H, solo, 0, 0, solo ? -H * 0.06 : -H * 0.06);
    drawConstellationBase(p, ghostPts, 1, fade * 0.48, solo, C.blue, 0.85);

    // 42개 칼각 성광 깃털 폭우 (좌상 → 우하 대각선으로 풍성하고 우아하게 쏟아짐!)
    const fCount = solo ? 26 : 42;
    for (let i = 0; i < fCount; i++) {
      const seedX = ((i * 37 + 13) % 100) / 100;
      const seedY = ((i * 53 + 7) % 100) / 100;
      const spd = 0.65 + (i % 4) * 0.22;
      const fx = ((seedX + sk * 0.48 * spd) % 1.12 - 0.06) * W;
      const fy = ((seedY + sk * 0.95 * spd) % 1.12 - 0.06) * H;
      const ang = 0.62 + Math.sin(t * 7 + i) * 0.24;
      const len = (solo ? 6 : 9) + (i % 3) * 3;
      const colA = i % 3 === 0 ? C.goldHi : C.white;
      const colB = i % 3 === 0 ? C.gold : C.cyan;
      p.feather(fx, fy, ang, len, colA, colB, fade * 0.95);
      if (i % 5 === 0) p.star4(fx, fy, 3, C.goldHi, C.white, fade * 0.8);
    }

    // 적 6칸 북극성 도발 인장 (0.50 ~ 0.96)
    if (t >= 0.50 && !solo) {
      const ek = easeOut(clamp01((t - 0.50) / 0.16));
      const exs = [W * 0.21, W * 0.50, W * 0.79];
      const eys = [H * 0.16, H * 0.35];
      eys.forEach((ey) => {
        exs.forEach((ex) => {
          p.ellipseRing(ex, ey, 11 * ek, 11 * ek, C.gold, fade * 0.85, 1);
          p.star4(ex, ey, 9 * ek, C.goldHi, C.white, fade);
        });
      });
    }

    // 아군 진형 대칭 황금 쌍익 수호 문장 (물결 ZERO!) + 세라 이중 헤일로 무적 (0.52 ~ 0.98)
    if (t >= 0.52) {
      const ck = easeOut(clamp01((t - 0.52) / 0.22));
      const cy = solo ? H * 0.78 : H * 0.80;
      drawTwinWingCrest(p, cx, cy, solo ? W * 0.36 : W * 0.42, ck, fade);

      if (!solo) {
        const sy = H * 0.68;
        p.ellipseRing(cx, sy - 24, 21 * ck, 5 * ck, C.gold, fade, 2);
        p.ellipseRing(cx, sy - 28, 15 * ck, 3.5 * ck, C.white, fade, 1);
        p.star4(cx, sy - 30, 8 * ck, C.goldHi, C.white, fade);
      }
    }
  }

  // =========================================================================
  // v10 파생 4종 (v10a, v10b, v10c, v10d) 일괄 등록
  // =========================================================================
  const V10_VARIANTS = [
    {
      id: "v10a",
      label: "v10-A · 성좌 거대 각성 (NEW)",
      short: "v10-A 성좌각성",
      desc: "v10 F1~F3 유지 + F4~F12 리빌드! 거대 백비둘기 성좌 자체 실체화 날개짓 · 날개 별창 · 팔각 천체 마법진 (240×320)",
      ultMeta: ULT_V10A_META,
      ultRenderer: renderUltV10A,
    },
    {
      id: "v10b",
      label: "v10-B · 17성 성좌 포격 (NEW)",
      short: "v10-B 성좌포격",
      desc: "v10 F1~F3 유지 + F4~F12 리빌드! 17별 일제 조준선 · 사파이어 궤도 광선 포격 · 3연 육각 이지스 방벽 (240×320)",
      ultMeta: ULT_V10B_META,
      ultRenderer: renderUltV10B,
    },
    {
      id: "v10c",
      label: "v10-C · 천구 성당 돔 (NEW)",
      short: "v10-C 천구돔",
      desc: "v10 F1~F3 유지 + F4~F12 리빌드! 황금 경선 초대형 천구 돔 · 적 성좌 사슬 · 3연 고딕 별빛 아치 성채 (240×320)",
      ultMeta: ULT_V10C_META,
      ultRenderer: renderUltV10C,
    },
    {
      id: "v10d",
      label: "v10-D · 성좌 초신성 깃털 (NEW)",
      short: "v10-D 초신성",
      desc: "v10 F1~F3 유지 + F4~F12 리빌드! 성좌 중력 수축 → 2프레임 8방 초신성 폭발 · 42개 깃털 폭우 · 쌍익 수호 문장 (240×320)",
      ultMeta: ULT_V10D_META,
      ultRenderer: renderUltV10D,
    },
  ];

  V10_VARIANTS.forEach((nv) => {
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
