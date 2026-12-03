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
      slot: "궁극기 · v4 신버전",
      slotCls: "ult",
      name: "「대천사 강림 · 천상의 성문」",
      enName: "Descent of the Archangel — Gates of Heaven",
      effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
      size: 128,
      frames: 12,
      duration: 3300,
      intent: "v1의 정통 10색 칼각 Bayer 도트 질감(240×320)을 그대로 유지하면서 완전히 새롭게 설계한 궁극기 신버전: ① 구름을 가르고 열리는 천상의 황금 성문과 흰 비둘기 6마리 비상 → ② 2프레임 흑백 임팩트 후 성문 너머로 강림하는 대천사 실루엣·6익 날개·거대 초승달 푸른 보주 노바 폭발 → ③ 대천사 날개에서 적 전체 6칸으로 꽂히는 사선 심판의 빛창 6연쇄(도발 각인) → ④ 아군 전체를 감싸는 고딕 성당 아치 방벽(받피감 -20%) & 세라 8각 무적 결계.",
      frameDescs: [
        "F1 [성문 출현]: 먹남 밤하늘 구름이 갈라지며 거대 황금 고딕 성문 출현",
        "F2 [성문 개방]: 양쪽 황금 성문이 활짝 열리며 눈부신 순백 성광 쐐기 분출",
        "F3 [비둘기 비상]: 열린 성문 틈으로 흰 픽셀 비둘기 6마리 사방 비상",
        "F4 [임팩트]: 2프레임 고대비 흑백 번개 십자 임팩트 플래시!",
        "F5 [강림]: 성문 너머에서 대천사 실루엣·베일·6익 날개 강림 전개",
        "F6 [보주 노바]: 중앙 거대 초승달 푸른 보주 점화 & 사파이어·황금 노바 충격파",
        "F7 [창비 발사]: 대천사 날개에서 적 전열을 향한 사선 심판의 빛창 3연발 투창",
        "F8 [후열 창비]: 적 후열까지 6칸 전원 심판 빛창 착탄 & 황금 도발 왕관 각인",
        "F9 [성당 방벽]: 아군 진형 위로 황금 기둥 4개와 사파이어 고딕 아치 성벽 상승",
        "F10 [세라 무적]: 세라 중앙에 8각 황금 무적 방패 오라 & 32장 깃털 눈보라",
        "F11 [승화]: 천상의 성문과 대천사 실루엣이 Bayer 디더링으로 빛가루 승화",
        "F12 [여운]: 낙하하는 순백·금빛 깃털과 잔잔한 별빛으로 마무리",
      ],
      promptEn:
        "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Gates of Heaven — Descent of the Archangel' epic retro-modern pixel art animation: giant ornate golden gothic cathedral double gates (#E8C468, #FFF0B8) swinging wide open amidst Bayer-dithered midnight clouds (#0F1630), flock of crisp pixel white doves bursting out, 2-frame high-contrast impact flash, radiant descending pixel archangel silhouette with flowing veil, six dark-navy-outlined (#162E6E) pure white (#FFFDF5) & sapphire (#5DA9FF) seraph wings holding a giant glowing crescent sapphire orb staff unleashing concentric nova rings, six angled golden-sapphire light spears lancing diagonally downward into diamond impact bursts, pixel gothic cathedral arch fortress wall rising across the bottom, crisp 10-color limited palette, Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no anime face",
      promptKo:
        "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), v4 신버전 '대천사 강림 · 천상의 성문': 먹남 구름(#0F1630) 사이로 거대한 황금 고딕 성당 양여닫이 성문(#E8C468·#FFF0B8)이 활짝 열리며 흰 픽셀 비둘기 무리 비상 → 2프레임 흑백 임팩트 → 심청 외곽선(#162E6E)이 뚜렷한 대천사 실루엣·베일·6익 날개와 거대 초승달 푸른 보주(#5DA9FF) 강림 및 노바 충격파 → 사선 심판의 빛창 6연발 투창과 하단 고딕 아치 성당 방벽 상승, 10색 제한, Bayer 4×4 디더링, 1px 칼각, 안티앨리어싱 금지, 단색 배경(#0A0D18), 이펙트만",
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

  // ── [4] 궁극기 v4 신버전: 「대천사 강림 · 천상의 성문」 (정통 10색 칼각 Bayer 도트!)
  function drawCathedralGates(p, cx, topY, gateW, gateH, open, alpha) {
    if (alpha <= 0.02) return;
    const archH = gateH * 0.34;
    const bodyTop = topY + archH;
    const botY = topY + gateH;

    // 성문 내부에서 뿜어져 나오는 순백·성금 천상 빛 쐐기
    if (open > 0.05) {
      const gapW = gateW * open * 0.92;
      for (let y = Math.floor(topY + 4); y <= Math.floor(botY + gateH * 0.95); y += 2) {
        const u = Math.max(0, (y - topY) / (gateH * 1.9));
        const hw = gapW * (0.45 + u * 1.15);
        p.rect(cx - hw, y, hw * 2, 2, C.blue, (0.28 - u * 0.14) * alpha * open);
        p.rect(cx - hw * 0.62, y, hw * 1.24, 2, C.goldHi, (0.42 - u * 0.22) * alpha * open);
        p.rect(cx - hw * 0.28, y, hw * 0.56, 2, C.white, (0.72 - u * 0.36) * alpha * open);
      }
    }

    // 외곽 고딕 성문 프레임 (황금 아치 + 좌우 석주 기둥)
    const pilW = Math.max(4, Math.floor(gateW * 0.11));
    [-1, 1].forEach((side) => {
      const px0 = side < 0 ? cx - gateW - pilW : cx + gateW;
      p.rect(px0, bodyTop, pilW, gateH - archH, C.navy, alpha);
      p.rect(px0 + 1, bodyTop, Math.max(2, pilW - 2), gateH - archH, C.goldDk, alpha);
      p.rect(px0 + (side < 0 ? pilW - 2 : 1), bodyTop, 1, gateH - archH, C.goldHi, alpha);
      p.line(px0 + pilW / 2, bodyTop - 10, px0 + pilW / 2, bodyTop, C.gold, alpha, 2);
      p.line(px0 + pilW / 2 - 4, bodyTop - 6, px0 + pilW / 2 + 4, bodyTop - 6, C.goldHi, alpha, 1);
    });

    // 상단 뾰족한 고딕 아치 지붕
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const ang = Math.PI + u * Math.PI;
      const ax = cx + Math.cos(ang) * (gateW + pilW * 0.5);
      const ay = bodyTop + Math.sin(ang) * archH - Math.sin(u * Math.PI) * 5;
      p.rect(ax - 1, ay - 2, 3, 4, C.navy, alpha);
      p.rect(ax, ay - 1, 2, 2, C.gold, alpha);
      p.px(ax, ay - 1, C.goldHi, alpha);
    }
    p.star4(cx, topY - 4, 6, C.goldHi, C.white, alpha);

    // 양쪽 여닫이 문짝 (open: 0 닫힘 → 1 바깥으로 활짝 열림!)
    const doorW = Math.max(3, Math.floor(gateW * (1 - open * 0.72)));
    [-1, 1].forEach((side) => {
      const hingeX = side < 0 ? cx - gateW : cx + gateW;
      const x0 = side < 0 ? hingeX : hingeX - doorW;
      const shiftY = Math.floor(open * 4);
      p.rect(x0, bodyTop - 2 + shiftY, doorW, gateH - archH + 2, C.navy, alpha);
      if (doorW > 4) {
        p.rect(x0 + 2, bodyTop + 2 + shiftY, doorW - 4, gateH - archH - 4, C.cobalt, alpha * 0.9);
        p.rect(x0 + 3, bodyTop + 4 + shiftY, Math.max(1, doorW - 6), Math.floor((gateH - archH) * 0.45), C.blue, alpha * 0.85);
        p.line(x0, bodyTop - 2 + shiftY, x0 + doorW, bodyTop - 2 + shiftY, C.gold, alpha, 2);
        p.line(x0, botY + shiftY, x0 + doorW, botY + shiftY, C.gold, alpha, 2);
        p.line(x0 + doorW / 2, bodyTop + shiftY, x0 + doorW / 2, botY + shiftY, C.goldHi, alpha, 1);
        const midY = bodyTop + (gateH - archH) * 0.42 + shiftY;
        p.line(x0 + 1, midY, x0 + doorW - 1, midY, C.goldHi, alpha, 1);
      }
    });
  }

  function drawArchangelFigure(p, cx, cy, sc, open, pulse, alpha) {
    if (alpha <= 0.02) return;
    p.archangelWings(cx, cy - 2 * sc, sc * 1.18, Math.min(1.08, open + pulse * 0.08), alpha);

    // 대천사 베일 & 성의 실루엣 (순백 + 하늘빛 + 심청 1px 아웃라인)
    const bodyH = Math.floor(34 * sc);
    const topY = cy - Math.floor(15 * sc);
    for (let i = 0; i < bodyH; i++) {
      const u = i / bodyH;
      const hw = u < 0.22
        ? Math.max(2, (3.5 + u * 8) * sc)
        : (5 + u * 11 + Math.sin(u * 6 + pulse * 4) * 1.5) * sc;
      const y = topY + i;
      p.rect(cx - hw - 1, y, hw * 2 + 2, 1, C.navy, alpha);
      p.rect(cx - hw, y, hw * 2, 1, u < 0.35 ? C.white : u < 0.72 ? C.cyan : C.blue, alpha);
      p.rect(cx - hw * 0.5, y, hw, 1, C.white, alpha);
      if (u > 0.24) p.rect(cx - 1, y, 2, 1, C.goldHi, alpha);
    }

    // 머리 위 황금 헤일로
    const headY = topY - Math.floor(5 * sc);
    p.circle(cx, topY + 2 * sc, Math.max(3, 4.2 * sc), C.white, alpha);
    p.ellipseRing(cx, headY, 15 * sc, 4.5 * sc, C.navy, alpha, 2);
    p.ellipseRing(cx, headY, 14 * sc, 4 * sc, C.gold, alpha, 1.5);
    p.ellipseRing(cx, headY, 11 * sc, 3 * sc, C.goldHi, alpha, 1);

    // 거대 초승달 푸른 보주 (세라 대표 일러스트의 핵심 상징!)
    const orbX = cx;
    const orbY = cy + Math.floor(2 * sc);
    const orbR = Math.max(5, 7.5 * sc);
    p.circle(orbX, orbY, orbR + 1.5, C.navy, alpha);
    p.circle(orbX, orbY, orbR, C.cobalt, alpha);
    p.circle(orbX, orbY, orbR * 0.76, C.blue, alpha);
    p.circle(orbX - 1, orbY - 1, orbR * 0.45, C.cyan, alpha);
    p.circle(orbX - 2, orbY - 2, orbR * 0.22, C.white, alpha);
    for (let i = 0; i <= 22; i++) {
      const a = Math.PI * 0.35 + (i / 22) * Math.PI * 1.3;
      const rx = orbX + Math.cos(a) * (orbR + 3.2);
      const ry = orbY + Math.sin(a) * (orbR + 3.2);
      p.rect(rx - 1, ry - 1, 2, 2, i % 3 === 0 ? C.goldHi : C.gold, alpha);
    }
    p.star4(orbX, orbY, (9 + pulse * 5) * sc, C.cyan, C.white, alpha);
  }

  function drawCathedralFortressWall(p, cx, baseY, wallW, wallH, rise, alpha) {
    if (rise <= 0.02 || alpha <= 0.02) return;
    const curH = wallH * rise;
    const topY = baseY - curH;
    const bays = 3;
    const bayW = (wallW * 2) / bays;

    p.rect(cx - wallW, topY + 8, wallW * 2, Math.max(0, curH - 8), C.cobalt, 0.28 * alpha);
    p.rect(cx - wallW, topY + 8, wallW * 2, Math.max(0, curH * 0.45), C.blue, 0.22 * alpha);

    for (let b = 0; b < bays; b++) {
      const ax = cx - wallW + bayW * (b + 0.5);
      const archR = bayW * 0.44;
      for (let i = 0; i <= 16; i++) {
        const ang = Math.PI + (i / 16) * Math.PI;
        const x = ax + Math.cos(ang) * archR;
        const y = topY + 12 + Math.sin(ang) * Math.min(12, curH * 0.35);
        p.rect(x, y, 2, 2, C.gold, alpha);
        p.px(x, y, C.goldHi, alpha);
      }
      if (curH > 16) p.star4(ax, topY + curH * 0.48, 5, C.cyan, C.white, alpha * 0.9);
    }

    for (let b = 0; b <= bays; b++) {
      const px0 = cx - wallW + bayW * b;
      p.rect(px0 - 2, topY, 5, curH, C.navy, alpha);
      p.rect(px0 - 1, topY + 1, 3, Math.max(1, curH - 2), C.gold, alpha);
      p.rect(px0, topY + 1, 1, Math.max(1, curH - 2), C.goldHi, alpha);
      p.star4(px0, topY - 2, 4, C.goldHi, C.white, alpha);
    }
    p.rect(cx - wallW - 3, baseY - 2, wallW * 2 + 6, 3, C.gold, alpha);
    p.rect(cx - wallW - 2, baseY - 1, wallW * 2 + 4, 1, C.white, alpha);
  }

  function renderUlt(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const gateTopY = solo ? H * 0.08 : H * 0.06;
    const gateW = solo ? W * 0.25 : W * 0.28;
    const gateH = solo ? H * 0.42 : H * 0.30;
    const angelY = solo ? H * 0.46 : H * 0.42;
    const sc = solo ? W / 128 : W / 155;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 0. 먹남 밤하늘 암전 + 좌우로 갈라지는 Bayer 구름
    const veilAlpha = (t < 0.10 ? t / 0.10 : fade) * (solo ? 0.34 : 0.72);
    p.rect(0, 0, W, H, C.ink, veilAlpha);
    const cloudPart = easeOut(clamp01(t / 0.26));
    const cShift = cloudPart * W * 0.42;
    for (let i = 0; i < 4; i++) {
      const cy0 = gateTopY + 14 + i * (solo ? 10 : 14);
      const cr = (solo ? 16 : 26) - i * 2;
      p.circle(cx - 18 - cShift - i * 8, cy0, cr, C.navy, 0.72 * fade);
      p.circle(cx + 18 + cShift + i * 8, cy0, cr, C.navy, 0.72 * fade);
    }

    // SCENE 1: 천상의 황금 성문 개방!
    const gateOpen = easeInOut(clamp01((t - 0.03) / 0.22));
    drawCathedralGates(p, cx, gateTopY, gateW, gateH, gateOpen, fade);

    // 성문 개방과 동시에 흰 비둘기 6마리 비상!
    if (t >= 0.10) {
      const dk = clamp01((t - 0.10) / 0.74);
      const flap = Math.floor(t * 18);
      const doves = [
        { dx: -W * 0.48, dy: -H * 0.16, flip: true,  st: 0.00 },
        { dx:  W * 0.48, dy: -H * 0.16, flip: false, st: 0.00 },
        { dx: -W * 0.50, dy:  H * 0.06, flip: true,  st: 0.06 },
        { dx:  W * 0.50, dy:  H * 0.06, flip: false, st: 0.06 },
        { dx: -W * 0.44, dy:  H * 0.26, flip: true,  st: 0.12 },
        { dx:  W * 0.44, dy:  H * 0.26, flip: false, st: 0.12 },
      ];
      doves.forEach((d, i) => {
        if (solo && i >= 4) return;
        const k = easeOut(clamp01((dk - d.st) * 1.25));
        if (k > 0) p.dove(cx + d.dx * k, gateTopY + gateH * 0.65 + d.dy * k, flap + i, fade, d.flip);
      });
    }

    // SCENE 2-A: 2프레임 고대비 흑백 번개 임팩트!
    if (t >= 0.23 && t < 0.275) {
      p.rect(0, 0, W, H, t < 0.252 ? C.ink : C.navy, 0.96);
      p.rect(cx - (solo ? 14 : 24), 0, solo ? 28 : 48, H, C.white, 1);
      p.star4(cx, angelY, solo ? 60 : 112, C.white, C.white, 1);
      p.line(0, angelY - 40, W, angelY + 40, C.goldHi, 1, 2);
      p.line(W, angelY - 40, 0, angelY + 40, C.cyan, 1, 2);
    }

    // SCENE 2-B: 대천사 실루엣 강림 & 초승달 보주 노바 폭발!
    if (t >= 0.26) {
      const ak = clamp01((t - 0.26) / 0.24);
      const curY = angelY - (1 - easeOut(ak)) * (solo ? 18 : 34);
      const open = easeOut(ak);
      const pulse = ak >= 0.8 ? Math.sin((t - 0.45) * 14) : 0;

      [0.27, 0.40].forEach((t0, idx) => {
        if (t >= t0 && t < t0 + 0.34) {
          const nk = (t - t0) / 0.34;
          const nr = easeOut(nk) * W * (idx === 0 ? 0.64 : 0.50);
          const na = (1 - nk) * fade;
          p.ellipseRing(cx, curY, nr, nr * 0.65, idx === 0 ? C.blue : C.gold, na, 2);
          p.ellipseRing(cx, curY, nr * 0.85, nr * 0.54, idx === 0 ? C.cyan : C.white, na, 1);
        }
      });

      drawArchangelFigure(p, cx, curY, sc, open, pulse, fade);
    }

    // SCENE 3-A: 적 6칸 사선 심판의 빛창 6연쇄 투창 + 도발 왕관!
    if (t >= 0.46) {
      const spears = solo
        ? [
            { ox: cx - 34, oy: angelY - 4, tx: W * 0.22, ty: H * 0.78, st: 0.46 },
            { ox: cx,      oy: angelY,     tx: W * 0.50, ty: H * 0.82, st: 0.50 },
            { ox: cx + 34, oy: angelY - 4, tx: W * 0.78, ty: H * 0.78, st: 0.54 },
          ]
        : [
            { ox: cx,      oy: angelY - 8,  tx: W * 0.50, ty: H * 0.35, st: 0.46 },
            { ox: cx - 44, oy: angelY - 6,  tx: W * 0.21, ty: H * 0.35, st: 0.50 },
            { ox: cx + 44, oy: angelY - 6,  tx: W * 0.79, ty: H * 0.35, st: 0.54 },
            { ox: cx,      oy: angelY - 12, tx: W * 0.50, ty: H * 0.16, st: 0.58 },
            { ox: cx - 40, oy: angelY - 10, tx: W * 0.21, ty: H * 0.16, st: 0.61 },
            { ox: cx + 40, oy: angelY - 10, tx: W * 0.79, ty: H * 0.16, st: 0.64 },
          ];

      spears.forEach((sp) => {
        if (t < sp.st) return;
        const sk = clamp01((t - sp.st) / 0.26);
        if (sk < 0.55) {
          const fk = easeOut(clamp01(sk / 0.40));
          const sx = sp.ox + (sp.tx - sp.ox) * fk;
          const sy = sp.oy + (sp.ty - sp.oy) * fk;
          const bx = sp.ox + (sp.tx - sp.ox) * Math.max(0, fk - 0.45);
          const by = sp.oy + (sp.ty - sp.oy) * Math.max(0, fk - 0.45);
          p.line(bx, by, sx, sy, C.blue, 0.9, 4);
          p.line(bx, by, sx, sy, C.goldHi, 1, 2);
          p.line((bx + sx) / 2, (by + sy) / 2, sx, sy, C.white, 1, 1);
          p.star4(sx, sy, 5, C.goldHi, C.white, 1);
        }
        if (sk >= 0.36) {
          const ik = clamp01((sk - 0.36) / 0.64);
          const iFade = 1 - ik;
          const er = (0.3 + easeOut(ik) * 0.8) * (solo ? 15 : 22);
          p.diamond(sp.tx, sp.ty, er, C.gold, iFade);
          p.ellipseRing(sp.tx, sp.ty, er, er * 0.38, C.cyan, iFade);
          p.star4(sp.tx, sp.ty, er * 0.85, C.goldHi, C.white, iFade);

          p.ellipseRing(sp.tx, sp.ty - (solo ? 9 : 12), solo ? 9 : 13, solo ? 3 : 4.5, C.navy, fade, 2);
          p.ellipseRing(sp.tx, sp.ty - (solo ? 9 : 12), solo ? 8 : 12, solo ? 2.5 : 4, C.gold, fade, 1.5);
          p.star4(sp.tx, sp.ty - (solo ? 9 : 12), solo ? 3 : 4.5, C.goldHi, C.white, fade);
        }
      });
    }

    // SCENE 3-B: 아군 전체 고딕 성당 아치 방벽 + 세라 8각 무적 방패!
    if (t >= 0.56) {
      const wk = clamp01((t - 0.56) / 0.24);
      const wallBaseY = solo ? H * 0.94 : H * 0.93;
      const wallW = solo ? W * 0.42 : W * 0.45;
      const wallH = solo ? H * 0.22 : H * 0.24;
      drawCathedralFortressWall(p, cx, wallBaseY, wallW, wallH, easeOut(wk), fade);

      if (!solo) {
        const sy = H * 0.68;
        const r = 28 * easeOut(wk);
        p.hexRing(cx, sy, r + 2, r + 4, C.navy, fade);
        p.hexRing(cx, sy, r, r + 2, C.gold, fade);
        p.hexRing(cx, sy, r - 4, r - 2, C.white, fade);
        p.star4(cx, sy - r - 2, 7, C.goldHi, C.white, fade);
      }
    }

    // SCENE 4: 32장 순백·성금 픽셀 깃털 눈보라 & 십자 별빛
    if (t >= 0.28) {
      const fk = clamp01((t - 0.28) / 0.72);
      const count = solo ? 18 : 32;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + fk * 0.9;
        const rad = (0.14 + easeOut(fk) * (0.46 + (i % 4) * 0.14)) * W * 0.58;
        const fx = cx + Math.cos(ang) * rad;
        const fy = angelY + Math.sin(ang) * rad * 0.75 + fk * fk * (solo ? 16 : 30);
        if (i % 4 === 0) p.star4(fx, fy, solo ? 3 : 4.5, C.goldHi, C.white, fade);
        else p.feather(fx, fy, ang + fk * 2.2, solo ? 5 : 7, i % 3 === 0 ? C.goldHi : C.white, C.cyan, fade);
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
  window.SERA_VFX_VERSIONS["v4"] = {
    id: "v4",
    label: "v4 · 궁 신버전 (천상의 성문)",
    short: "v4 천상의 성문",
    desc: "v1 기본/스킬1/스킬2 그대로 + 신규 궁극기(황금 성문 개방·대천사 실루엣·초승달 보주 노바·사선 창비·성당 방벽) (240×320)",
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