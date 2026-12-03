(function () {
  // =========================================================================
  // 1. 세라 전용 10색 성광 픽셀 팔레트 (Style Lock)
  // =========================================================================
  const PALETTE = [
    { key: "white",  name: "순백 코어",     hex: "#FFFDF5", role: "중심 섬광·날개 코어" },
    { key: "goldHi", name: "성광 연금",     hex: "#FFF0B8", role: "헤일로 하이라이트" },
    { key: "gold",   name: "성금 골드",     hex: "#E8C468", role: "헤일로·성당 문양" },
    { key: "goldDk", name: "고금 섀도우",   hex: "#B88635", role: "금장 명암" },
    { key: "cyan",   name: "천상 하늘빛",   hex: "#C4F0FF", role: "보주 빛 외곽" },
    { key: "blue",   name: "사파이어 블루", hex: "#5DA9FF", role: "세라 시그니처 블루" },
    { key: "cobalt", name: "로열 코발트",   hex: "#2B62CC", role: "성광 중간 명암" },
    { key: "navy",   name: "심청 아웃라인", hex: "#162E6E", role: "픽셀 외곽선" },
    { key: "ink",    name: "먹남 그림자",   hex: "#0F1630", role: "수묵 대비 그림자" },
    { key: "pearl",  name: "비둘기 펄",     hex: "#F2D5E8", role: "날개·깃털 미세 강조" },
  ];
  const C = Object.fromEntries(PALETTE.map((p) => [p.key, p.hex]));

  const NEGATIVE_PROMPT =
    "blurry, anti-aliasing, smooth gradient, soft airbrush, 3D render, realistic photo, character body, anime girl, face, hands, text, letters, numbers, watermark, panel border lines, messy noise, neon rainbow, inconsistent pixel size, mixels";

  // =========================================================================
  // 2. 스킬별 데이터 & 전용 도트 제작 프롬프트 (4종)
  // =========================================================================
  const SKILLS = {
    basic: {
      id: "basic",
      slot: "기본공격",
      slotCls: "basic",
      name: "보주의 성광탄 & 수호 고리",
      enName: "Holy Orb Bolt & Mini Ward",
      effect: "단일 100% + 자신 보호막(최대 체력 4%, 2행동)",
      size: 64,
      frames: 6,
      duration: 1250,
      intent: "왼손의 초승달 금장 푸른 보주 지팡이에서 응축한 사파이어·순백 성광탄을 단일 적에게 발사하고, 타격 십자 섬광과 흰 깃털 2장이 흩어지는 동시에 세라 자신 주위에 작은 성금 육각 보호막 고리가 맺힙니다.",
      frameDescs: [
        "F1: 초승달 보주 끝에서 사파이어·순백 4각 별빛 응축",
        "F2: 사파이어 꼬리와 별가루를 끌며 성광 탄환 직선 비행",
        "F3: 임팩트! 순백 십자 성광 플래시 + 사파이어 다이아 링",
        "F4: 십자 빛줄기 확장 + 작은 흰 픽셀 깃털 2~3장 비산",
        "F5: 성금·사파이어 육각 미니 보호막 링 전개",
        "F6: Bayer 디더링으로 깔끔하게 픽셀 잔광 소멸",
      ],
      promptEn:
        "2D pixel art game VFX sprite sheet, 6 horizontal frames evenly spaced, 64x64 pixels per frame, holy sapphire light bolt impact and mini hexagonal ward ring, angelic cleric theme inspired by crescent gold sapphire orb staff and white dove, bright pure white core (#FFFDF5) with celestial cyan (#C4F0FF), sapphire blue (#5DA9FF) and cathedral gold (#E8C468) outer pixels, crisp 4-point cross star flash, tiny white angel feathers scattering on hit, Bayer dithering fade, Octopath Traveler high-craft pixel RPG VFX style, strict 10-color palette, sharp 1-pixel edges, no anti-aliasing, isolated on solid dark navy background (#0A0D18), VFX only, no character",
      promptKo:
        "2D 픽셀 아트 게임 VFX 스프라이트 시트, 가로 6프레임 균등 배치(64×64px), 초승달 금장 푸른 보주 지팡이·흰 비둘기 콘셉트의 성직자 천사 기본공격, 순백 코어(#FFFDF5)·하늘빛(#C4F0FF)·사파이어(#5DA9FF)·성금(#E8C468) 10색 팔레트, 날렵한 성광 탄환 → 선명한 4각 십자 섬광 & 작은 흰 깃털 비산 → 시전자 주위 소형 성금 육각 보호막 링, Bayer 디더링 소멸, 1px 칼각, 안티앨리어싱 금지, 단색 먹남 배경(#0A0D18), 이펙트만",
    },
    skill1: {
      id: "skill1",
      slot: "스킬 1",
      slotCls: "s1",
      name: "「성역의 방패」",
      enName: "Sanctuary Aegis Dome",
      effect: "아군 전체 보호막(세라 최대 체력 6%, 대상 기준 2행동)",
      size: 96,
      frames: 8,
      duration: 1650,
      intent: "아군 전체 발밑에 8각 성당 마법진이 켜진 뒤, 사파이어·코발트 스테인드글라스 격자가 비치는 반구형 아치 결계가 아래에서 위로 솟아오르고, 픽셀 흰 비둘기 2마리와 순백 깃털이 결계를 스치며 보호막을 완성합니다.",
      frameDescs: [
        "F1: 발밑에 황금 8각 성당 원진 점등 (예비 동작)",
        "F2: 사파이어·코발트 아치 결계 하단에서 상승 전개",
        "F3: 돔 절반 형성 + 스테인드글라스 마름모 격자 점등",
        "F4: 최대 발광! 상단 순백·성금 헤일로 크라운 완성",
        "F5: 흰 픽셀 비둘기 실루엣이 돔 주위를 호선 비행",
        "F6: 순백·금빛 깃털 4장이 결계 표면을 따라 상승",
        "F7: 아치 테두리가 잔잔한 사파이어 보호막 빛으로 안정화",
        "F8: Bayer 디더링으로 상단부터 투명하게 소멸",
      ],
      promptEn:
        "2D pixel art game VFX sprite sheet, 8 horizontal frames evenly spaced, 96x96 pixels per frame, 'Sanctuary Aegis' party-wide holy shield dome effect, golden octagonal cathedral magic circle (#E8C468) lighting underneath, translucent arched sapphire blue (#5DA9FF) and royal cobalt (#2B62CC) stained-glass lattice barrier rising upward, radiant pure white (#FFFDF5) top halo crown, two tiny white pixel doves and pure white feathers gliding upward around the dome, Bayer ordered dithering dissolve, refined Japanese tactical RPG pixel VFX style, strict 10-color palette, crisp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
      promptKo:
        "2D 픽셀 아트 게임 VFX 스프라이트 시트, 가로 8프레임(96×96px), 스킬1 '성역의 방패' 아군 전체 보호막 연출, 하단 황금 8각 성당 원진(#E8C468) 점등 → 사파이어(#5DA9FF)·코발트(#2B62CC) 스테인드글라스 격자 아치 돔 상승 → 상단 순백(#FFFDF5) 헤일로 크라운 완성 + 흰 픽셀 비둘기와 순백 깃털 상승, Bayer 디더링 소멸, 고급 JRPG 도트 스타일, 10색 제한, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
    },
    skill2: {
      id: "skill2",
      slot: "스킬 2",
      slotCls: "s2",
      name: "「심판의 빛」",
      enName: "Pillar of Holy Judgment",
      effect: "적 앞줄 130% + 도발 1행동(35%, 표식 대상 +20%p)",
      size: 96,
      frames: 8,
      duration: 1650,
      intent: "적 앞줄 상공에 황금 천사 헤일로와 도발 조준 인장이 회전 전개된 뒤, 가느다란 조준 광선에 이어 굵은 순백·사파이어 심판의 빛기둥이 수직 낙하해 지면에 성금 십자 충격파를 터뜨립니다.",
      frameDescs: [
        "F1: 상공에 황금 천사 헤일로 링 출현 (도발 인장 전개)",
        "F2: 헤일로 중심에서 가느다란 순백 조준선 수직 하강",
        "F3: 임팩트! 굵은 순백 코어 + 사파이어 외곽 빛기둥 강타",
        "F4: 최대 폭발 — 바닥 성금 십자 균열 & 사파이어 충격파 링",
        "F5: 나선형 성금 룬 빛줄기가 빛기둥을 감싸며 상승",
        "F6: 충격파 2차 확산 + 금빛 불티·작은 흰 깃털 비산",
        "F7: 빛기둥이 중앙부터 가늘어지며 픽셀 파티클 분해",
        "F8: 바닥 성금 도발 표식 잔광과 마지막 별빛 소멸",
      ],
      promptEn:
        "2D pixel art game VFX sprite sheet, 8 horizontal frames evenly spaced, 96x96 pixels per frame, 'Light of Judgment' vertical holy beam strike with taunt halo seal, rotating cathedral gold angel halo (#E8C468) opening at top, thin pure white targeting ray dropping first then erupting into a massive pure white (#FFFDF5) and celestial cyan (#C4F0FF) central pillar wrapped in sapphire blue (#5DA9FF) and gold spiral runes, slamming into a golden cross shockwave ring on the ground, rising sacred embers and tiny white feathers, crisp 2-frame high-contrast impact, strict 10-color palette, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
      promptKo:
        "2D 픽셀 아트 게임 VFX 스프라이트 시트, 가로 8프레임(96×96px), 스킬2 '심판의 빛' 수직 성광 기둥 및 도발 인장, 상단 황금 천사 헤일로(#E8C468) 전개 → 가느다란 순백 조준선 → 굵은 순백 코어(#FFFDF5)·하늘빛(#C4F0FF)·사파이어(#5DA9FF) 빛기둥 수직 강타 → 지면 성금 십자 충격파 확산 및 금빛 불티·깃털 상승, 2프레임 고대비 임팩트, 10색 제한, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
    },
    ult: {
      id: "ult",
      slot: "궁극기 · v6 백지 신작",
      slotCls: "ult",
      name: "「대천사 강림 · 황금 대천칭과 성배의 폭포」",
      enName: "Descent of the Archangel — Scales of Judgment & Holy Grail Cascade",
      effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
      size: 128,
      frames: 12,
      duration: 3450,
      intent: "v1~v5의 요소(날개·성문·빛기둥·천구의·대종)를 0% 재활용하고 백지에서 새로 설계한 v6 오리지널 프롬프트 연출: ① 밤하늘 상단에 거대한 '황금 대천칭'이 내려와 좌(사파이어 수호구슬)·우(황금 태양십자) 접시가 좌우로 크게 기울어졌다가 정중앙 수평으로 찰칵 잠김 → ② 2프레임 임팩트 후 천칭 중심에 거대한 '황금 성배'가 출현해 쏟아내는 사파이어·순백 '성광의 대폭포'가 전장 중앙을 수직 관통 → ③ 양쪽 천칭 접시에서 뻗어 나온 황금 혜성 궤적이 적 6칸에 심판 낙인(도발)을 찍고, 성배 폭포는 아군 전체를 감싸는 '성광의 호수 결계'(받피감 -20%)와 세라 원통 수호 기둥(무적)으로 확산.",
      frameDescs: [
        "F1 [대천칭 강림]: 먹남 성당 밤하늘 상단에 거대한 황금 대천칭 출현",
        "F2 [심판의 저울질]: 좌(푸른 보주)·우(황금 십자) 천칭 접시가 크게 좌우로 기울어짐",
        "F3 [수평 고정]: 천칭 막대가 완벽한 수평(0°)으로 잠기며 중심 십자 섬광 '찰칵!'",
        "F4 [성배 임팩트]: 2프레임 흑백·성금 임팩트! 중심에 거대 황금 성배 개방",
        "F5 [폭포 분출]: 황금 성배가 앞으로 기울어지며 사파이어·순백 성광 폭포 낙하 시작",
        "F6 [대폭포 관통]: 중앙을 수직 관통하는 성광 폭포 & 세라 발밑 거대한 순백 물보라",
        "F7 [천칭 혜성]: 좌우 천칭 접시에서 적 진형을 가로지르는 황금 혜성 아크 발사",
        "F8 [적 전체 낙인]: 적 6칸 전원에게 심판의 소형 천칭 도발 인장 각인!",
        "F9 [성광의 호수]: 폭포수가 아군 6칸 전체로 퍼지며 물결치는 성광 호수 결계 형성",
        "F10 [세라 무적]: 폭포 중심 원통 빛막과 부유하는 황금 성배 문양으로 세라 무적 전개",
        "F11 [승화]: 황금 대천칭과 성배가 Bayer 4×4 디더링으로 빛방울 승화",
        "F12 [여운]: 떠오르는 순백·하늘빛 성광 거품과 잔잔한 호수 물결로 마무리",
      ],
      promptEn:
        "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Golden Scales of Judgment & Holy Grail Liquid-Light Waterfall' completely original angelic divine magic VFX: colossal ornate golden pixel-art balance scales (#E8C468, #FFF0B8, #B88635) descending in the upper sky with a glowing sapphire orb on the left pan and golden sun-cross on the right pan tilting then snapping level with a blinding glint, ornate giant golden holy chalice overflowing at center pouring a massive animated vertical waterfall of liquid sapphire blue (#5DA9FF, #C4F0FF) and pure white (#FFFDF5) starlight splashing into billowing pixel foam and droplets below, twin sweeping golden comet arcs launching from the scale pans to stamp mini cross-scale taunt seals, shimmering horizontal celestial mirror water pool with animated cyan pixel wave crests spreading across the bottom, strict 10-color limited palette with crisp dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no wings, no gates, no bell, no sword, no character",
      promptKo:
        "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 완전 백지 신작 '황금 대천칭과 성배의 폭포': 밤하늘 상단에 강림한 거대한 황금 대천칭(#E8C468·#FFF0B8·#B88635)의 좌측 푸른 보주 접시와 우측 황금 십자 접시가 기울어졌다 수평으로 찰칵 고정, 중심에서 출현한 거대 황금 성배가 넘쳐흐르며 사파이어(#5DA9FF)·빙청(#C4F0FF)·순백(#FFFDF5) 액체 성광의 대폭포가 수직 낙하해 하단에 풍성한 픽셀 물보라 분출, 양쪽 천칭 접시에서 뻗어 나가는 황금 혜성 궤적과 심판 낙인(도발), 하단 전체로 번지는 물결치는 성광 호수 결계(받피감), 심청 외곽선(#162E6E), 10색 제한, Bayer 4×4 디더링, 1px 칼각, 안티앨리어싱 금지, 단색 배경(#0A0D18), 이펙트만",
    },
  };

  // =========================================================================
  // 3. 정수 픽셀 아트 드로잉 엔진 (Anti-Aliasing 0% + Bayer 4x4 디더링)
  // =========================================================================
  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  // 핸드 픽셀 스프라이트 스탬프: 흰 비둘기 (2프레임 날갯짓)
  const DOVE_FRAMES = [
    [
      "..11......11..",
      ".1001....1001.",
      "100001..100001",
      ".100001100001.",
      "..1000000001..",
      "...12000021...",
      "....110011....",
      ".....1001.....",
    ],
    [
      "..............",
      "..............",
      "..111....111..",
      ".100011110001.",
      "10000000000001",
      ".120000000021.",
      "...11000011...",
      "....100001....",
    ],
  ];

  // 핸드 픽셀 스탬프: 초승달 푸른 보주 지팡이 헤드
  const CRESCENT_ORB = [
    ".....2222.....",
    "...2111222....",
    "..211...442...",
    ".211..43334...",
    ".21..4300334..",
    ".21..4303354..",
    ".21..4335554..",
    ".211..45554...",
    "..211...442...",
    "...2111222....",
    ".....2222.....",
    "......23......",
    "......23......",
  ];

  function createPainter(ctx, W, H) {
    function px(x, y, color, alpha = 1) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
      if (alpha <= 0) return;
      if (alpha < 1) {
        const thresh = (BAYER4[iy & 3][ix & 3] + 0.5) / 16;
        if (alpha < thresh) return;
      }
      ctx.fillStyle = color;
      ctx.fillRect(ix, iy, 1, 1);
    }

    function rect(x, y, w, h, color, alpha = 1) {
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const x1 = Math.floor(x + w), y1 = Math.floor(y + h);
      if (alpha >= 1) {
        ctx.fillStyle = color;
        ctx.fillRect(x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0));
        return;
      }
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) px(xx, yy, color, alpha);
      }
    }

    function line(x0, y0, x1, y1, color, alpha = 1, thick = 1) {
      let ix0 = Math.floor(x0), iy0 = Math.floor(y0);
      const ix1 = Math.floor(x1), iy1 = Math.floor(y1);
      const dx = Math.abs(ix1 - ix0), dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1, sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;
      const r = Math.floor(thick / 2);
      while (true) {
        if (thick <= 1) px(ix0, iy0, color, alpha);
        else rect(ix0 - r, iy0 - r, thick, thick, color, alpha);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; ix0 += sx; }
        if (e2 < dx) { err += dx; iy0 += sy; }
      }
    }

    function circle(cx, cy, r, color, alpha = 1) {
      const r2 = r * r;
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
      const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r2) px(x, y, color, alpha);
        }
      }
    }

    function ellipseRing(cx, cy, rx, ry, color, alpha = 1, thick = 1.2) {
      if (rx < 1 || ry < 1) return;
      const steps = Math.max(24, Math.ceil(Math.PI * (rx + ry) * 1.4));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        if (thick <= 1.2) px(x, y, color, alpha);
        else {
          px(x, y, color, alpha);
          px(x + 1, y, color, alpha);
          px(x, y + 1, color, alpha);
        }
      }
    }

    function star4(cx, cy, r, color, coreColor = C.white, alpha = 1) {
      const ir = Math.floor(r);
      for (let i = -ir; i <= ir; i++) {
        const w = Math.max(1, Math.floor((1 - Math.abs(i) / (ir + 1)) * (ir * 0.28 + 1)));
        rect(cx + i, cy - Math.floor(w / 2), 1, w, color, alpha);
        rect(cx - Math.floor(w / 2), cy + i, w, 1, color, alpha);
      }
      if (coreColor && ir >= 3) {
        const cr = Math.max(1, Math.floor(ir * 0.45));
        line(cx - cr, cy, cx + cr, cy, coreColor, alpha);
        line(cx, cy - cr, cx, cy + cr, coreColor, alpha);
      }
    }

    function diamond(cx, cy, r, color, alpha = 1) {
      const ir = Math.floor(r);
      line(cx, cy - ir, cx + ir, cy, color, alpha);
      line(cx + ir, cy, cx, cy + ir, color, alpha);
      line(cx, cy + ir, cx - ir, cy, color, alpha);
      line(cx - ir, cy, cx, cy - ir, color, alpha);
    }

    function hexRing(cx, cy, rx, ry, color, alpha = 1) {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      }
      for (let i = 0; i < 6; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % 6];
        line(x0, y0, x1, y1, color, alpha);
      }
    }

    function feather(cx, cy, angle, len, colA = C.white, colB = C.cyan, alpha = 1) {
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const half = Math.max(2, Math.floor(len / 2));
      for (let i = -half; i <= half; i++) {
        const x = cx + cos * i;
        const y = cy + sin * i;
        const t = 1 - Math.abs(i) / (half + 1);
        px(x, y, colA, alpha);
        if (t > 0.35) {
          px(x - sin, y + cos, colB, alpha);
          px(x + sin, y - cos, colA, alpha);
        }
      }
    }

    function stamp(grid, cx, cy, map, alpha = 1, flipX = false) {
      const gh = grid.length, gw = grid[0].length;
      const ox = Math.floor(cx - gw / 2), oy = Math.floor(cy - gh / 2);
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          const ch = grid[y][flipX ? gw - 1 - x : x];
          if (ch !== "." && map[ch]) px(ox + x, oy + y, map[ch], alpha);
        }
      }
    }

    function dove(cx, cy, flapIdx, alpha = 1, flipX = false) {
      stamp(
        DOVE_FRAMES[flapIdx & 1],
        cx, cy,
        { "0": C.white, "1": C.cyan, "2": C.pearl },
        alpha,
        flipX
      );
    }

    function crescentOrb(cx, cy, alpha = 1) {
      stamp(
        CRESCENT_ORB,
        cx, cy,
        { "0": C.white, "1": C.goldHi, "2": C.gold, "3": C.cyan, "4": C.blue, "5": C.cobalt },
        alpha
      );
    }

    // 웅장한 대칭형 대천사 6익 픽셀 날개 (좌우 3쌍, open: 0~1 전개도)
    function archangelWings(cx, cy, scale, open, alpha = 1) {
      const spread = 0.25 + open * 0.75;
      const pairs = [
        // 상단 주익 (가장 크고 높게)
        { dy: -8 * scale, len: 54 * scale * spread, lift: -26 * scale * spread, plumes: 9, thick: 4.5 * scale, colEdge: C.blue, colMid: C.cyan, colCore: C.white },
        // 중단 날개 (수평 활짝)
        { dy: 2 * scale, len: 46 * scale * spread, lift: -4 * scale * spread, plumes: 7, thick: 3.8 * scale, colEdge: C.cobalt, colMid: C.cyan, colCore: C.white },
        // 하단 우아한 미익
        { dy: 12 * scale, len: 34 * scale * spread, lift: 18 * scale * spread, plumes: 6, thick: 3.0 * scale, colEdge: C.blue, colMid: C.pearl, colCore: C.goldHi },
      ];

      pairs.forEach((p) => {
        for (let side of [-1, 1]) {
          // 깃털 층을 바깥쪽→안쪽 순서로 그려 칼각 실루엣 형성
          for (let k = p.plumes; k >= 0; k--) {
            const frac = k / p.plumes; // 0(근원) ~ 1(날개 끝)
            const x0 = cx + side * (5 * scale + frac * p.len * 0.22);
            const y0 = cy + p.dy + frac * 4 * scale;
            const curveY = Math.sin(frac * Math.PI) * (p.lift * 0.45);
            const x1 = cx + side * (8 * scale + (0.35 + frac * 0.65) * p.len);
            const y1 = cy + p.dy + p.lift * (0.35 + frac * 0.75) - curveY + (1 - frac) * 14 * scale;

            // 외곽선(심청/사파이어) → 중간(하늘빛) → 코어(순백)
            line(x0, y0 + 1, x1, y1 + 1, p.colEdge, alpha, Math.max(2, Math.round(p.thick * 0.75)));
            line(x0, y0, x1, y1, p.colMid, alpha, Math.max(1, Math.round(p.thick * 0.55)));
            line(x0, y0 - 0.5, x1 - side * 2, y1 - 0.5, p.colCore, alpha, Math.max(1, Math.round(p.thick * 0.35)));
            // 깃털 끝 하이라이트 점
            px(x1, y1, C.white, alpha);
          }
          // 상단 날개 뼈대 황금 장식선
          line(
            cx + side * 4 * scale, cy + p.dy,
            cx + side * (6 * scale + p.len * 0.75), cy + p.dy + p.lift * 0.72,
            C.goldHi, alpha, 1
          );
        }
      });
    }

    return { px, rect, line, circle, ellipseRing, star4, diamond, hexRing, feather, dove, crescentOrb, archangelWings };
  }

  // =========================================================================
  // 4. 4종 스킬 픽셀 렌더러 (무대 전체 & 정사각 스프라이트 시트 공용!)
  // =========================================================================
  function easeOut(t) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3); }
  function easeInOut(t) { t = Math.max(0, Math.min(1, t)); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }

  // ── [1] 기본공격: 보주의 성광탄 & 수호 고리
  function renderBasic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.24 : W * 0.5;
    const sy = solo ? H * 0.76 : H * 0.70;
    const tx = solo ? W * 0.72 : W * 0.5;
    const ty = solo ? H * 0.28 : H * 0.35;
    const sc = W / 240;

    // F1: 보주 지팡이 성광 응축 (0 ~ 0.32)
    if (t < 0.35) {
      const k = t / 0.35;
      const a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      if (!solo) p.crescentOrb(sx, sy - 10, a);
      const r = (1 - k) * (solo ? 14 : 22) * sc + 2;
      p.ellipseRing(sx, sy - (solo ? 0 : 12), r, r, C.blue, a * 0.9);
      p.star4(sx, sy - (solo ? 0 : 12), (4 + k * 7) * (solo ? 0.7 : 1), C.cyan, C.white, a);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + k * 2.5;
        p.px(sx + Math.cos(ang) * r, sy - (solo ? 0 : 12) + Math.sin(ang) * r, i % 2 ? C.goldHi : C.white, a);
      }
    }

    // F2: 성광 탄환 비행 (0.18 ~ 0.48)
    if (t >= 0.18 && t <= 0.50) {
      const k = clamp01((t - 0.18) / 0.30);
      const e = easeInOut(k);
      const bx = sx + (tx - sx) * e;
      const by = (sy - (solo ? 0 : 12)) + (ty - (sy - (solo ? 0 : 12))) * e;
      const tailX = sx + (tx - sx) * Math.max(0, e - 0.28);
      const tailY = (sy - (solo ? 0 : 12)) + (ty - (sy - (solo ? 0 : 12))) * Math.max(0, e - 0.28);

      p.line(tailX, tailY, bx, by, C.cobalt, 0.75, solo ? 3 : 5);
      p.line((tailX + bx) / 2, (tailY + by) / 2, bx, by, C.blue, 0.95, solo ? 2 : 3);
      p.line(bx, by, (tailX + bx * 2) / 3, (tailY + by * 2) / 3, C.white, 1, solo ? 1 : 2);
      p.circle(bx, by, solo ? 3.2 : 4.8, C.cyan, 1);
      p.circle(bx, by, solo ? 2 : 3, C.white, 1);
      // 궤적 별가루
      for (let i = 0; i < 5; i++) {
        const f = i / 5;
        const px0 = tailX + (bx - tailX) * f + Math.sin(t * 40 + i * 2) * (solo ? 3 : 5);
        const py0 = tailY + (by - tailY) * f + Math.cos(t * 35 + i * 3) * (solo ? 3 : 5);
        p.px(px0, py0, i % 2 ? C.goldHi : C.cyan, 0.9);
      }
    }

    // F3~F4: 타격 십자 성광 임팩트 + 깃털 3장 비산 (0.44 ~ 0.92)
    if (t >= 0.44) {
      const k = clamp01((t - 0.44) / 0.48);
      const fade = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
      const rMax = solo ? W * 0.34 : 36;

      // 2프레임 임팩트 고대비 플래시
      if (k < 0.14) {
        p.circle(tx, ty, solo ? 11 : 18, C.ink, 0.9);
        p.star4(tx, ty, solo ? 22 : 34, C.white, C.white, 1);
      } else {
        const ringR = (0.25 + easeOut(k) * 0.75) * rMax;
        p.diamond(tx, ty, ringR, C.blue, fade);
        p.diamond(tx, ty, ringR * 0.72, C.gold, fade * 0.95);
        p.star4(tx, ty, rMax * (1.1 - k * 0.55), C.cyan, C.white, fade);
        // 대각 보조 십자
        const diag = rMax * 0.45 * (1 - k * 0.4);
        p.line(tx - diag, ty - diag, tx + diag, ty + diag, C.goldHi, fade * 0.9);
        p.line(tx + diag, ty - diag, tx - diag, ty + diag, C.goldHi, fade * 0.9);
      }

      // 흰 픽셀 깃털 3장 비산
      const fAngles = [-2.3, -0.7, 0.65];
      fAngles.forEach((ang, idx) => {
        const dist = (0.2 + easeOut(k) * 0.85) * (solo ? 20 : 32);
        const fx = tx + Math.cos(ang) * dist;
        const fy = ty + Math.sin(ang) * dist + k * k * (solo ? 6 : 10);
        p.feather(fx, fy, ang + k * 1.4, solo ? 5 : 8, idx === 1 ? C.goldHi : C.white, C.cyan, fade);
      });
    }

    // F5~F6: 시전자(세라) 자신 주위 육각 미니 보호막 링 (0.50 ~ 1.0)
    if (t >= 0.50) {
      const k = clamp01((t - 0.50) / 0.50);
      const fade = k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5;
      const hx = solo ? W * 0.34 : sx;
      const hy = solo ? H * 0.68 : sy;
      const rx = (solo ? 13 : 26) * (0.7 + easeOut(k) * 0.38);
      const ry = (solo ? 13 : 28) * (0.7 + easeOut(k) * 0.38);
      p.hexRing(hx, hy, rx + 1, ry + 1, C.cobalt, fade * 0.85);
      p.hexRing(hx, hy, rx, ry, C.blue, fade);
      p.hexRing(hx, hy, rx * 0.82, ry * 0.82, C.gold, fade * 0.9);
      p.star4(hx, hy - ry, solo ? 4 : 6, C.goldHi, C.white, fade);
    }
  }

  // ── [2] 스킬 1: 「성역의 방패」 아군 전체 보호막
  function renderSkill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const baseY = solo ? H * 0.78 : H * 0.88;
    const domeW = solo ? W * 0.40 : W * 0.45;
    const domeH = solo ? H * 0.56 : H * 0.34;
    const fade = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;

    // 1. 하단 황금 8각 성당 마법진 (0 ~ 0.92)
    const circIn = easeOut(clamp01(t / 0.24));
    const rx = domeW * (0.4 + circIn * 0.62);
    const ry = rx * (solo ? 0.26 : 0.20);
    p.ellipseRing(cx, baseY, rx, ry, C.gold, fade, 1.5);
    p.ellipseRing(cx, baseY, rx * 0.76, ry * 0.76, C.goldHi, fade * 0.9);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 1.6;
      const x1 = cx + Math.cos(a) * rx;
      const y1 = baseY + Math.sin(a) * ry;
      const a2 = a + (Math.PI * 3) / 4;
      const x2 = cx + Math.cos(a2) * rx;
      const y2 = baseY + Math.sin(a2) * ry;
      p.line(x1, y1, x2, y2, i % 2 ? C.goldDk : C.gold, fade * 0.75);
      p.px(x1, y1, C.white, fade);
    }

    // 2. 상승하는 사파이어·성금 성당 아치 돔 (0.14 ~ 1.0)
    if (t >= 0.14) {
      const rise = easeOut(clamp01((t - 0.14) / 0.36));
      const curH = domeH * rise;
      const archSteps = 36;

      // 반투명 Bayer 디더링 내부 성광 채움
      const yTop = Math.floor(baseY - curH);
      for (let y = yTop; y <= Math.floor(baseY); y++) {
        const ny = (baseY - y) / Math.max(1, curH); // 0(바닥) ~ 1(정점)
        const halfW = domeW * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xL = Math.floor(cx - halfW);
        const xR = Math.floor(cx + halfW);
        // 스테인드글라스 격자 패턴
        const isLattice = ((Math.abs(y) % 8 === 0) || (Math.floor(ny * 10) % 3 === 0));
        const fillAlpha = (0.16 + ny * 0.22) * fade;
        p.rect(xL, y, xR - xL, 1, ny > 0.65 ? C.cyan : C.blue, fillAlpha);
        if (isLattice) {
          for (let x = xL; x <= xR; x += 6) p.px(x, y, C.goldHi, 0.45 * fade);
        }
        // 좌우 선명한 2px 아치 테두리
        p.px(xL, y, C.cobalt, fade);
        p.px(xL + 1, y, C.cyan, fade);
        p.px(xR, y, C.cobalt, fade);
        p.px(xR - 1, y, C.cyan, fade);
      }

      // 아치 내부 수직 성당 리브 3줄
      [-0.55, 0, 0.55].forEach((f) => {
        for (let i = 0; i <= archSteps; i++) {
          const ang = Math.PI + (i / archSteps) * Math.PI;
          const ax = cx + Math.cos(ang) * domeW * f;
          const ay = baseY + Math.sin(ang) * curH;
          if (ay <= baseY) p.px(ax, ay, f === 0 ? C.goldHi : C.gold, 0.8 * fade);
        }
      });

      // 정점 황금 헤일로 크라운 (t >= 0.38)
      if (t >= 0.38) {
        const hk = easeOut(clamp01((t - 0.38) / 0.22));
        const topY = baseY - curH - (solo ? 4 : 6);
        p.ellipseRing(cx, topY, (solo ? 13 : 22) * hk, (solo ? 4 : 6) * hk, C.gold, fade, 1.5);
        p.ellipseRing(cx, topY, (solo ? 9 : 16) * hk, (solo ? 2.5 : 4) * hk, C.white, fade);
        p.star4(cx, topY, (solo ? 7 : 12) * (0.6 + hk * 0.4), C.goldHi, C.white, fade);
      }
    }

    // 3. 흰 픽셀 비둘기 2마리 비행 + 상승 깃털 (0.34 ~ 0.96)
    if (t >= 0.34) {
      const dk = clamp01((t - 0.34) / 0.62);
      const flap = Math.floor(t * 14);
      const d1x = cx - domeW * 0.85 + dk * domeW * 1.7;
      const d1y = baseY - domeH * (0.35 + Math.sin(dk * Math.PI) * 0.68);
      const d2x = cx + domeW * 0.85 - dk * domeW * 1.7;
      const d2y = baseY - domeH * (0.20 + Math.sin(dk * Math.PI) * 0.58);
      p.dove(d1x, d1y, flap, fade, false);
      p.dove(d2x, d2y, flap + 1, fade, true);

      // 깃털 6장 부드럽게 상승
      for (let i = 0; i < 6; i++) {
        const fx = cx + Math.sin(i * 1.9 + dk * 3.5) * domeW * 0.78;
        const fy = baseY - ((dk * 1.2 + i * 0.16) % 1) * domeH * 1.15;
        p.feather(fx, fy, Math.sin(t * 6 + i) * 0.7, solo ? 5 : 7, i % 2 ? C.white : C.goldHi, C.cyan, fade * 0.9);
      }
    }
  }

  // ── [3] 스킬 2: 「심판의 빛」 적 앞줄 수직 빛기둥 + 도발 헤일로
  function renderSkill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const pillars = solo
      ? [{ x: W * 0.5, marked: true }]
      : [
          { x: W * 0.21, marked: false },
          { x: W * 0.50, marked: true },
          { x: W * 0.79, marked: false },
        ];
    const topY = solo ? H * 0.16 : H * 0.08;
    const groundY = solo ? H * 0.82 : H * 0.44;
    const fade = t < 0.74 ? 1 : 1 - (t - 0.74) / 0.26;

    pillars.forEach((pl, idx) => {
      const px0 = pl.x;
      const delay = idx === 1 ? 0 : 0.05;
      const lt = clamp01((t - delay) / (1 - delay));
      if (lt <= 0) return;

      // 1. 상공 회전 황금 천사 헤일로 (0 ~ 0.9)
      const hk = easeOut(clamp01(lt / 0.22));
      const hRx = (solo ? 18 : pl.marked ? 22 : 17) * hk;
      const hRy = hRx * 0.34;
      p.ellipseRing(px0, topY, hRx, hRy, C.gold, fade, 1.5);
      p.ellipseRing(px0, topY, hRx * 0.65, hRy * 0.65, C.goldHi, fade);
      if (pl.marked) {
        // 표식 적 강조 도발 조준 별
        p.star4(px0, topY, (solo ? 8 : 11) * hk, C.goldHi, C.white, fade);
      }

      // 2. 가느다란 순백 조준선 (0.14 ~ 0.34)
      if (lt >= 0.14 && lt < 0.36) {
        const drop = easeOut(clamp01((lt - 0.14) / 0.18));
        const curY = topY + (groundY - topY) * drop;
        p.line(px0, topY, px0, curY, C.white, 1, 2);
        p.line(px0 - 1, topY, px0 - 1, curY, C.cyan, 0.7, 1);
        p.line(px0 + 1, topY, px0 + 1, curY, C.cyan, 0.7, 1);
      }

      // 3. 수직 심판의 빛기둥 강타! (0.32 ~ 0.96)
      if (lt >= 0.32) {
        const bk = clamp01((lt - 0.32) / 0.68);
        const impactFlash = bk < 0.10;
        const widthFactor = bk < 0.16 ? 1.15 : Math.max(0.12, 1 - (bk - 0.16) * 1.1);
        const bw = (solo ? 22 : pl.marked ? 26 : 19) * widthFactor;

        if (impactFlash) {
          // 고대비 임팩트 프레임
          p.rect(px0 - bw * 0.72, topY, bw * 1.44, groundY - topY, C.navy, 0.95);
          p.rect(px0 - bw * 0.45, topY, bw * 0.90, groundY - topY, C.white, 1);
        } else {
          p.rect(px0 - bw * 0.52, topY, bw * 1.04, groundY - topY, C.cobalt, 0.75 * fade);
          p.rect(px0 - bw * 0.36, topY, bw * 0.72, groundY - topY, C.blue, 0.92 * fade);
          p.rect(px0 - bw * 0.22, topY, bw * 0.44, groundY - topY, C.cyan, fade);
          p.rect(px0 - bw * 0.10, topY, Math.max(2, bw * 0.20), groundY - topY, C.white, fade);

          // 빛기둥을 감고 올라가는 성금 나선 룬
          const segs = 16;
          for (let s = 0; s < segs; s++) {
            const frac = s / segs;
            const sy = groundY - frac * (groundY - topY);
            const sx = px0 + Math.sin(frac * 9 - lt * 16) * (bw * 0.56);
            p.rect(sx - 1, sy, 2, 2, s % 2 ? C.goldHi : C.gold, fade);
          }
        }

        // 4. 지면 성금 십자 충격파 + 사파이어 링 + 상승 불티/깃털
        const shockR = (0.2 + easeOut(bk) * 0.85) * (solo ? 32 : pl.marked ? 30 : 23);
        p.ellipseRing(px0, groundY, shockR, shockR * 0.36, C.blue, fade, 1.5);
        p.ellipseRing(px0, groundY, shockR * 0.68, shockR * 0.24, C.gold, fade);
        p.star4(px0, groundY, shockR * 0.72 * (1 - bk * 0.4), C.goldHi, C.white, fade);

        for (let e = 0; e < 5; e++) {
          const ex = px0 + Math.sin(e * 2.4 + idx) * shockR * 0.7;
          const ey = groundY - bk * (solo ? 38 : 54) * (0.4 + (e % 3) * 0.3);
          if (e % 2 === 0) p.feather(ex, ey, Math.sin(lt * 8 + e), solo ? 4 : 6, C.white, C.goldHi, fade);
          else p.rect(ex, ey, 2, 2, C.goldHi, fade);
        }
      }
    });
  }

  // ── [4] 궁극기 v6 백지 신작: 「황금 대천칭과 성배의 폭포」 (대천칭 기울어짐·수평 잠금 → 황금 성배 개방 → 액체 성광 대폭포 → 성광 호수 결계 & 혜성 낙인)

  // 1) 거대 황금 대천칭 (Golden Scales of Judgment)
  function drawGoldenScales(p, cx, topY, spanW, tiltAngle, lockGlint, alpha) {
    if (alpha <= 0.02) return;
    const beamY = topY + 18;
    const cosT = Math.cos(tiltAngle), sinT = Math.sin(tiltAngle);

    // 중앙 수직 황금 기둥 & 상단 십자 첨탑
    p.rect(cx - 3, topY, 6, 36, C.navy, alpha);
    p.rect(cx - 2, topY + 1, 4, 34, C.goldDk, alpha);
    p.rect(cx - 1, topY + 1, 2, 34, C.gold, alpha);
    p.px(cx, topY + 1, C.white, alpha);
    // 상단 십자  finial
    p.line(cx - 8, topY + 5, cx + 8, topY + 5, C.navy, alpha, 3);
    p.line(cx - 7, topY + 5, cx + 7, topY + 5, C.goldHi, alpha, 1);
    p.star4(cx, topY - 2, 5 + lockGlint * 6, C.goldHi, C.white, alpha);

    // 좌우로 기울어지는 황금 대천칭 막대
    const lx = cx - cosT * spanW, ly = beamY - sinT * spanW;
    const rx = cx + cosT * spanW, ry = beamY + sinT * spanW;
    p.line(lx, ly + 1, rx, ry + 1, C.navy, alpha, 4);
    p.line(lx, ly, rx, ry, C.gold, alpha, 2);
    p.line(lx, ly - 1, rx, ry - 1, C.goldHi, alpha, 1);

    // 중앙 받침점(Fulcrum) 다이아몬드 & 수평 잠금 섬광
    p.diamond(cx, beamY, 6, C.navy, alpha);
    p.diamond(cx, beamY, 5, C.goldHi, alpha);
    p.circle(cx, beamY, 2.5, C.white, alpha);
    if (lockGlint > 0.05) {
      p.star4(cx, beamY, 10 + lockGlint * 28, C.goldHi, C.white, lockGlint);
    }

    // 좌/우 천칭 접시 & 사슬 + 상징물 (좌: 사파이어 수호구슬, 우: 황금 태양십자)
    const chainLen = Math.max(20, spanW * 0.42);
    const panRx = Math.max(12, spanW * 0.28);
    const pans = [
      { x: lx, y: ly, isLeft: true },
      { x: rx, y: ry, isLeft: false },
    ];
    pans.forEach((pn) => {
      const py = pn.y + chainLen;
      // 3가닥 금사슬
      p.line(pn.x, pn.y, pn.x - panRx * 0.85, py, C.goldDk, alpha, 1);
      p.line(pn.x, pn.y, pn.x + panRx * 0.85, py, C.goldDk, alpha, 1);
      p.line(pn.x, pn.y, pn.x, py + 2, C.gold, alpha, 1);
      p.circle(pn.x, pn.y, 2.5, C.goldHi, alpha);

      // 접시 본체 (반원형 황금 그릇 + 심청 외곽선)
      for (let i = 0; i <= 7; i++) {
        const hw = panRx * Math.sqrt(Math.max(0, 1 - (i / 8) * (i / 8)));
        p.rect(pn.x - hw - 1, py + i, hw * 2 + 2, 1, C.navy, alpha);
        p.rect(pn.x - hw, py + i, hw * 2, 1, i < 2 ? C.goldHi : i < 5 ? C.gold : C.goldDk, alpha);
      }
      p.ellipseRing(pn.x, py, panRx, 3, C.white, alpha * 0.9, 1);

      // 접시 위 상징물
      if (pn.isLeft) {
        // 좌측: 영롱한 사파이어 수호구슬
        p.circle(pn.x, py - 5, 6, C.navy, alpha);
        p.circle(pn.x, py - 5, 5, C.blue, alpha);
        p.circle(pn.x - 1, py - 6, 3, C.cyan, alpha);
        p.px(pn.x - 2, py - 7, C.white, alpha);
        p.star4(pn.x, py - 6, 6, C.cyan, C.white, alpha * 0.85);
      } else {
        // 우측: 빛나는 황금 심판 태양십자
        p.star4(pn.x, py - 7, 9, C.gold, C.white, alpha);
        p.diamond(pn.x, py - 7, 5, C.goldHi, alpha);
      }
    });

    return { lx, ly: ly + chainLen, rx, ry: ry + chainLen };
  }

  // 2) 넘쳐흐르는 거대 황금 성배 (Ornate Pixel Holy Grail)
  function drawHolyGrail(p, cx, cy, sc, overflow, alpha) {
    if (alpha <= 0.02) return;
    const cupW = Math.floor(18 * sc);
    const cupH = Math.floor(16 * sc);

    // 성배 컵 본체 (위 넓고 아래 좁아지는 우아한 곡선)
    for (let i = 0; i <= cupH; i++) {
      const u = i / cupH; // 0(입구) ~ 1(밑둥)
      const hw = cupW * (0.32 + Math.pow(1 - u, 0.72) * 0.68);
      const y = cy - cupH * 0.5 + i;
      p.rect(cx - hw - 1, y, hw * 2 + 2, 1, C.navy, alpha);
      p.rect(cx - hw, y, hw * 2, 1, u < 0.2 ? C.goldHi : u < 0.75 ? C.gold : C.goldDk, alpha);
      p.rect(cx - hw * 0.45, y, Math.max(2, hw * 0.35), 1, C.white, alpha * 0.85);
    }
    // 성배 중앙 사파이어 보석
    p.diamond(cx, cy + 1, Math.max(3, 4 * sc), C.navy, alpha);
    p.diamond(cx, cy + 1, Math.max(2, 3 * sc), C.blue, alpha);
    p.px(cx, cy + 1, C.white, alpha);

    // 성배 다리 & 받침대
    const stemTop = cy + cupH * 0.5;
    p.rect(cx - 3, stemTop, 6, 8 * sc, C.navy, alpha);
    p.rect(cx - 2, stemTop, 4, 8 * sc, C.gold, alpha);
    p.rect(cx - 10 * sc, stemTop + 7 * sc, 20 * sc, 4 * sc, C.navy, alpha);
    p.rect(cx - 9 * sc, stemTop + 8 * sc, 18 * sc, 2 * sc, C.goldHi, alpha);

    // 성배 입구 넘쳐흐르는 액체 성광
    const rimY = cy - cupH * 0.5;
    p.ellipseRing(cx, rimY, cupW, 4 * sc, C.goldHi, alpha, 2);
    if (overflow > 0) {
      p.ellipseRing(cx, rimY, cupW * 0.88, 3 * sc, C.cyan, alpha, 2);
      p.rect(cx - cupW * 0.75, rimY - 1, cupW * 1.5, 3, C.white, alpha);
      p.star4(cx, rimY - 2, (10 + overflow * 8) * sc, C.cyan, C.white, alpha);
    }
  }

  // 3) 사파이어·순백 액체 성광 대폭포 (Animated Liquid-Light Waterfall!)
  function drawLiquidLightWaterfall(p, cx, topY, botY, maxW, flowK, t, alpha) {
    if (flowK <= 0.02 || alpha <= 0.02) return;
    const curBot = topY + (botY - topY) * flowK;
    const h = curBot - topY;
    const scroll = Math.floor(t * 140);

    // 폭포 본체 4겹 (심청 → 사파이어 → 빙청 → 순백 코어)
    p.rect(cx - maxW * 0.58, topY, maxW * 1.16, h, C.cobalt, 0.72 * alpha);
    p.rect(cx - maxW * 0.44, topY, maxW * 0.88, h, C.blue, 0.90 * alpha);
    p.rect(cx - maxW * 0.26, topY, maxW * 0.52, h, C.cyan, 0.95 * alpha);
    p.rect(cx - maxW * 0.11, topY, Math.max(2, maxW * 0.22), h, C.white, alpha);

    // 빠르게 수직 스크롤되는 픽셀 물줄기 하이라이트 줄무늬!
    for (let col = -4; col <= 4; col++) {
      const sx = cx + col * (maxW * 0.11);
      const phase = (col * 17 + 100) % 24;
      for (let y = Math.floor(topY); y < Math.floor(curBot); y += 16) {
        const sy = topY + ((y - topY + scroll + phase) % Math.max(16, Math.floor(h)));
        const segLen = 5 + (Math.abs(col) % 3) * 3;
        if (sy + segLen <= curBot) {
          p.line(sx, sy, sx, sy + segLen, Math.abs(col) <= 1 ? C.white : C.goldHi, alpha * 0.9, 1);
        }
      }
    }

    // 폭포 바닥 착수점: 거대한 픽셀 물보라 거품 & 튀어 오르는 빛방울!
    if (flowK > 0.72) {
      const spK = clamp01((flowK - 0.72) / 0.28);
      for (let i = -3; i <= 3; i++) {
        const bx = cx + i * (maxW * 0.24) + Math.sin(t * 18 + i * 2) * 3;
        const br = (6 + (3 - Math.abs(i)) * 2.5) * spK;
        const by = botY - Math.abs(Math.sin(t * 14 + i)) * 5;
        p.circle(bx, by, br + 1, C.blue, 0.7 * alpha);
        p.circle(bx, by - 1, br * 0.75, C.cyan, 0.9 * alpha);
        p.circle(bx, by - 2, br * 0.45, C.white, alpha);
      }
      // 튀어 오르는 성광 물방울 12개
      for (let d = 0; d < 12; d++) {
        const u = ((t * 2.2 + d * 0.19) % 1);
        const side = d % 2 === 0 ? 1 : -1;
        const vx = (12 + (d % 4) * 10) * side;
        const dx = cx + vx * u;
        const dy = botY - Math.sin(u * Math.PI) * (20 + (d % 3) * 10);
        p.rect(dx, dy, 2, 2, d % 3 === 0 ? C.goldHi : C.white, (1 - u * 0.6) * alpha);
      }
    }
  }

  // 4) 아군 전체를 감싸는 물결치는 성광의 호수 결계 (Celestial Mirror Wave Pool!)
  function drawCelestialWavePool(p, cx, poolY, maxW, spreadK, t, alpha) {
    if (spreadK <= 0.02 || alpha <= 0.02) return;
    const hw = maxW * spreadK;
    const poolH = 44;
    const topY = poolY - poolH * 0.45;

    // 반투명 코발트·사파이어 호수 수면 (Bayer 디더링)
    p.rect(cx - hw, topY, hw * 2, poolH, C.cobalt, 0.30 * alpha);
    p.rect(cx - hw * 0.85, topY + 6, hw * 1.7, poolH * 0.6, C.blue, 0.28 * alpha);

    // 애니메이션으로 일렁이는 픽셀 사인파 물결 능선 4줄!
    for (let row = 0; row < 4; row++) {
      const ry = topY + row * 12;
      const col = row === 0 ? C.white : row === 1 ? C.cyan : row === 2 ? C.goldHi : C.blue;
      for (let x = Math.floor(cx - hw); x <= Math.floor(cx + hw); x += 2) {
        const wy = ry + Math.sin(x * 0.08 + t * 9 + row * 1.6) * 2.4;
        p.rect(x, wy, 2, 1, col, alpha * (0.95 - row * 0.15));
      }
    }

    // 아군 6칸 위치에 피어나는 황금·빙청 성광 수련 파문
    [-0.68, 0, 0.68].forEach((f, idx) => {
      const lx = cx + f * hw * 0.95;
      p.ellipseRing(lx, poolY + 4, 18 * spreadK, 5 * spreadK, C.gold, alpha * 0.9, 1.5);
      p.ellipseRing(lx, poolY + 4, 12 * spreadK, 3.5 * spreadK, C.white, alpha * 0.85, 1);
      p.star4(lx, poolY - 2, 5 + Math.sin(t * 10 + idx) * 2, C.goldHi, C.white, alpha);
    });
  }

  function renderUlt(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const scaleTopY = solo ? H * 0.08 : H * 0.05;
    const scaleSpan = solo ? W * 0.34 : W * 0.36;
    const grailY = solo ? H * 0.36 : H * 0.34;
    const poolY = solo ? H * 0.84 : H * 0.82;
    const sc = solo ? W / 128 : W / 155;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 0. 먹남 성당 밤하늘 암전
    const veil = (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.34 : 0.74);
    p.rect(0, 0, W, H, C.ink, veil);

    // ── ACT 1 (0.00 ~ 0.96): 황금 대천칭 강림 → 좌우 저울질 → 0.28 수평 잠금!
    const scaleIn = easeOut(clamp01(t / 0.14));
    const curScaleY = scaleTopY - (1 - scaleIn) * (solo ? 18 : 26);
    let tilt = 0;
    if (t < 0.28) {
      const k = t / 0.28;
      // 크게 왼쪽 → 오른쪽 → 0도 수평으로 찰칵 잠김!
      tilt = Math.sin(k * Math.PI * 2.5) * 0.30 * (1 - k);
    }
    const lockGlint = t >= 0.24 && t <= 0.36 ? 1 - Math.abs(t - 0.28) / 0.08 : 0;
    const panPts = drawGoldenScales(p, cx, curScaleY, scaleSpan, tilt, lockGlint, fade);

    // ── ACT 2-A (0.275 ~ 0.315): 성배 개방 2프레임 고대비 임팩트 플래시!
    if (t >= 0.275 && t < 0.315) {
      p.rect(0, 0, W, H, t < 0.295 ? C.ink : C.navy, 0.94);
      p.rect(cx - (solo ? 12 : 20), grailY - 12, solo ? 24 : 40, H - grailY + 12, C.white, 1);
      p.star4(cx, grailY, solo ? 56 : 108, C.goldHi, C.white, 1);
    }

    // ── ACT 2-B (0.29 ~ 0.98): 황금 성배 개방 & 액체 성광 대폭포 낙하!
    if (t >= 0.29) {
      const gk = clamp01((t - 0.29) / 0.16);
      const wfK = easeOut(clamp01((t - 0.32) / 0.22));
      const wfW = solo ? 22 : 34;

      // 대폭포 먼저 그리고 성배를 위에 얹어 성배 입구에서 쏟아지는 입체감 구현!
      drawLiquidLightWaterfall(p, cx, grailY - 4 * sc, poolY, wfW, wfK, t, fade);
      drawHolyGrail(p, cx, grailY, sc * (0.65 + easeOut(gk) * 0.42), wfK, fade);
    }

    // ── ACT 3-A (0.48 ~ 0.92): 양쪽 천칭 접시에서 뻗는 황금 혜성 아크 → 적 6칸 심판 낙인(도발!)
    if (t >= 0.48 && panPts) {
      const ck = clamp01((t - 0.48) / 0.28);
      const targets = solo
        ? [
            { x: W * 0.20, y: H * 0.62, left: true },
            { x: W * 0.80, y: H * 0.62, left: false },
          ]
        : [
            { x: W * 0.21, y: H * 0.35, left: true },
            { x: W * 0.50, y: H * 0.35, left: true },
            { x: W * 0.79, y: H * 0.35, left: false },
            { x: W * 0.21, y: H * 0.16, left: true },
            { x: W * 0.50, y: H * 0.16, left: false },
            { x: W * 0.79, y: H * 0.16, left: false },
          ];

      targets.forEach((tg, i) => {
        const ox = tg.left ? panPts.lx : panPts.rx;
        const oy = tg.left ? panPts.ly : panPts.ry;
        const lk = easeOut(clamp01(ck * 1.4 - (i % 3) * 0.12));
        if (lk <= 0) return;

        // 비행 중인 황금 혜성 꼬리
        if (lk < 0.95) {
          const mx = ox + (tg.x - ox) * lk;
          const my = oy + (tg.y - oy) * lk - Math.sin(lk * Math.PI) * 14;
          const bx = ox + (tg.x - ox) * Math.max(0, lk - 0.35);
          const by = oy + (tg.y - oy) * Math.max(0, lk - 0.35) - Math.sin(Math.max(0, lk - 0.35) * Math.PI) * 14;
          p.line(bx, by, mx, my, C.gold, 0.9, 3);
          p.line(bx, by, mx, my, C.white, 1, 1);
          p.star4(mx, my, 5, C.goldHi, C.white, 1);
        }

        // 착탄 후 적 위에 각인되는 심판의 소형 천칭 십자 낙인!
        if (lk >= 0.75) {
          const sA = fade;
          p.line(tg.x - 9, tg.y - 10, tg.x + 9, tg.y - 10, C.gold, sA, 2);
          p.line(tg.x, tg.y - 15, tg.x, tg.y - 4, C.goldHi, sA, 1);
          p.px(tg.x - 8, tg.y - 7, C.cyan, sA);
          p.px(tg.x + 8, tg.y - 7, C.goldHi, sA);
          p.star4(tg.x, tg.y - 10, 4.5, C.goldHi, C.white, sA);
        }
      });
    }

    // ── ACT 3-B (0.50 ~ 0.98): 성광의 호수 결계 확산(받피감 -20%) + 세라 원통 수호 빛막(무적!)
    if (t >= 0.50) {
      const pk = easeOut(clamp01((t - 0.50) / 0.24));
      drawCelestialWavePool(p, cx, poolY, solo ? W * 0.44 : W * 0.47, pk, t, fade);

      // 세라 중앙 원통 액체성광 무적 빛막
      if (!solo) {
        const sy = H * 0.69;
        const r = 27 * pk;
        p.ellipseRing(cx, sy - 24, r, 6, C.goldHi, fade, 1.5);
        p.ellipseRing(cx, sy + 24, r, 6, C.cyan, fade, 1.5);
        p.line(cx - r, sy - 24, cx - r, sy + 24, C.cyan, fade * 0.85, 1);
        p.line(cx + r, sy - 24, cx + r, sy + 24, C.cyan, fade * 0.85, 1);
        p.star4(cx, sy - 26, 7, C.goldHi, C.white, fade);
      }
    }

    // ── ACT 4 (0.45 ~ 1.00): 위로 솟아오르는 영롱한 성광 거품 & 별빛 여운
    if (t >= 0.45) {
      const bk = clamp01((t - 0.45) / 0.55);
      const bCount = solo ? 14 : 24;
      for (let i = 0; i < bCount; i++) {
        const bx = ((i * 59 + 11) % 88 + 6) / 100 * W + Math.sin(t * 6 + i) * 4;
        const by = poolY - ((bk * 1.3 + i * 0.11) % 1) * (H * 0.72);
        const br = i % 3 === 0 ? 3 : 2;
        if (i % 4 === 0) p.star4(bx, by, 4, C.goldHi, C.white, fade);
        else {
          p.ellipseRing(bx, by, br, br, i % 2 ? C.cyan : C.white, fade * 0.9, 1);
          p.px(bx - 1, by - 1, C.white, fade);
        }
      }
    }
  }

  const RENDERERS = {
    basic: renderBasic,
    skill1: renderSkill1,
    skill2: renderSkill2,
    ult: renderUlt,
  };

  window.SERA_VFX_VERSIONS = window.SERA_VFX_VERSIONS || {};
  window.SERA_VFX_VERSIONS["v6"] = {
    id: "v6",
    label: "v6 · 황금 대천칭 & 성배 폭포 (NEW)",
    short: "v6 대천칭·성배",
    desc: "완전 백지 새 프롬프트 신작! 기울어지다 수평 잠기는 황금 대천칭 · 넘쳐흐르는 성배 · 액체 성광 대폭포 · 성광 호수 결계 (240×320)",
    canvasW: 240,
    canvasH: 320,
    bgHex: "#0A0D18",
    PALETTE,
    NEGATIVE_PROMPT,
    SKILLS,
    createPainter,
    RENDERERS,
  };
})();