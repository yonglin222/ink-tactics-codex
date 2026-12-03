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
      slot: "궁극기",
      slotCls: "ult",
      name: "「대천사 강림」",
      enName: "Descent of the Archangel",
      effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
      size: 128,
      frames: 12,
      duration: 3350,
      intent: "4막 구성 시네마틱 도트 궁극기: ① 성당 먹남 암전·거대 장미창 회전·초승달 보주 빛 수축 → ② 2프레임 흑백 임팩트 후 하늘을 가르는 천상 기둥과 펄럭이는 대천사 6익·삼중 헤일로 강림 → ③ 적 전체 6칸 순차 심판 창 폭격(도발 각인) + 아군 전체 성당 요새 성역 파동(무적·받피감) → ④ 비둘기 8마리 비상 및 대량의 깃털·별빛 여운 소멸.",
      frameDescs: [
        "F1 [1막]: 먹남 성당 암전 + 시네마 레터박스 + 거대 스테인드글라스 장미창 점등",
        "F2 [1막]: 초승달 푸른 보주 출현 & 32개 빛방울 중심으로 급속 수축",
        "F3 [2막]: 2프레임 흑백 고대비 임팩트! 하늘을 가르는 순백 번개 십자 섬광",
        "F4 [2막]: 초대형 천상 기둥 낙하 + 삼중 황금 헤일로 회전 전개",
        "F5 [2막]: 대천사 6익 날개 좌우 끝까지 폭발 전개 + 성광 충격파 링",
        "F6 [2막]: 6익 날갯짓 펄스 + 흰 비둘기 8마리 사방 비상 + 대각선 성광 샤프트",
        "F7 [3막]: 적 6칸에 순차 낙하하는 심판의 빛창 연쇄 폭격 (전열 타격)",
        "F8 [3막]: 후열 연쇄 심판 폭격 + 적 전체 황금 왕관 도발 인장 각인",
        "F9 [3막]: 아군 6칸 성당 요새 성역 결계 전개 & 세라 무적 성배 오라 점등",
        "F10 [4막]: 전장 전체 42장 순백·성금 픽셀 깃털 회오리 확산",
        "F11 [4막]: 장미창과 대천사 6익이 Bayer 디더링으로 빛가루 승화",
        "F12 [4막]: 레터박스 해제 + 성광 비와 반짝이는 십자 별빛 여운으로 마무리",
      ],
      promptEn:
        "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Descent of the Archangel' 4-act cinematic divine magic animation: Act 1 giant rotating gothic stained-glass rose window in cobalt (#2B62CC) and cathedral gold (#E8C468) with converging sapphire orb singularity; Act 2 high-contrast 2-frame pure white & midnight ink (#0F1630) impact flash, colossal descending heaven beam, triple rotating golden halos (#FFF0B8), massive symmetrical six pixel-art angel wings unfolding edge-to-edge in pure white (#FFFDF5) and pearl (#F2D5E8) with glowing cyan (#C4F0FF) and sapphire (#5DA9FF) feather rims; Act 3 cascading vertical holy judgment spears raining down with golden taunt seals and sweeping hexagonal sanctuary fortress dome below; Act 4 flock of tiny white pixel doves and swirling blizzard of 40+ white and gold feathers dissolving via Bayer ordered dithering, masterpiece Octopath Traveler / MapleStory 2D pixel RPG ultimate VFX, strict 10-color palette, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no character",
      promptKo:
        "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 4막 시네마틱 '대천사 강림': [1막] 코발트(#2B62CC)·성금(#E8C468) 거대 고딕 성당 장미창 회전 + 초승달 사파이어 보주 빛 급속 수축 → [2막] 2프레임 흑백 고대비 임팩트 플래시, 하늘을 가르는 초대형 천상 기둥, 삼중 황금 헤일로(#FFF0B8), 좌우 끝까지 폭발 전개되는 대천사 6익 날개(순백 #FFFDF5·펄 #F2D5E8 코어, 하늘빛 #C4F0FF·사파이어 #5DA9FF 외곽) → [3막] 연쇄 낙하하는 심판의 빛창과 도발 인장 + 하단 성당 요새 성역 돔 → [4막] 흰 비둘기 무리와 40장 이상의 순백·성금 깃털 회오리 Bayer 디더링 승화, 옥토패스/메이플 최상위급 도트 궁극기, 10색 제한, 1px 칼각, 단색 배경(#0A0D18), 이펙트만",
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

  // ── [4] 궁극기: 「대천사 강림」 4막 시네마틱 연출 (장미창·보주 수축 → 흑백 임팩트·6익 강림 → 적 6칸 심판 폭격 & 아군 성역 요새 → 깃털 비)
  function drawRoseWindow(p, cx, cy, r, rot, alpha) {
    if (r < 4 || alpha <= 0) return;
    // 외곽 성당 고딕 링 (코발트 + 성금)
    p.ellipseRing(cx, cy, r, r, C.cobalt, alpha * 0.85, 2);
    p.ellipseRing(cx, cy, r * 0.91, r * 0.91, C.gold, alpha * 0.9, 1.5);
    p.ellipseRing(cx, cy, r * 0.62, r * 0.62, C.blue, alpha * 0.75, 1.2);
    p.ellipseRing(cx, cy, r * 0.34, r * 0.34, C.goldHi, alpha * 0.9);
    // 12방향 스테인드글라스 꽃잎 & 기하학 살
    for (let i = 0; i < 12; i++) {
      const a = rot + (i / 12) * Math.PI * 2;
      const aNext = rot + ((i + 1) / 12) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * r * 0.34;
      const y1 = cy + Math.sin(a) * r * 0.34;
      const x2 = cx + Math.cos(a) * r * 0.91;
      const y2 = cy + Math.sin(a) * r * 0.91;
      p.line(x1, y1, x2, y2, i % 2 ? C.blue : C.gold, alpha * 0.8);
      // 외곽 아치 꽃잎 연결
      const xm = cx + Math.cos((a + aNext) / 2) * r * 0.78;
      const ym = cy + Math.sin((a + aNext) / 2) * r * 0.78;
      p.circle(xm, ym, Math.max(1.5, r * 0.08), i % 3 === 0 ? C.gold : C.cobalt, alpha * 0.65);
      p.px(xm, ym, i % 2 ? C.cyan : C.goldHi, alpha);
    }
  }

  function renderUlt(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const wingBaseY = solo ? H * 0.46 : H * 0.40;
    const haloY = solo ? H * 0.14 : H * 0.13;
    const sc = solo ? W / 128 : W / 150;
    const fade = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;

    // 0. 먹남 성당 암전 + 시네마 레터박스 (상하 금선 띠)
    const veilAlpha = (t < 0.10 ? t / 0.10 : fade) * (solo ? 0.35 : 0.74);
    p.rect(0, 0, W, H, C.ink, veilAlpha);

    // ── ACT 1 (0.00 ~ 0.26): 거대 성당 장미창 회전 + 초승달 보주 빛 수축
    const roseIn = easeOut(clamp01(t / 0.20));
    const roseR = (solo ? W * 0.44 : W * 0.46) * (0.45 + roseIn * 0.55);
    const roseAlpha = (t < 0.25 ? 0.75 : 0.65) * fade;
    drawRoseWindow(p, cx, wingBaseY, roseR, t * 1.15, roseAlpha);

    if (t < 0.26) {
      const k = clamp01(t / 0.25);
      // 초승달 보주가 중앙에서 빛을 격렬히 빨아들임
      p.crescentOrb(cx, wingBaseY, 1);
      const orbR = (1 - easeInOut(k)) * (solo ? 44 : 76) + 3;
      p.ellipseRing(cx, wingBaseY, orbR, orbR, C.blue, 0.9);
      p.ellipseRing(cx, wingBaseY, orbR * 0.65, orbR * 0.65, C.gold, 0.95);

      // 32개 빛방울 중심으로 급속 수축 (에너지 응집!)
      const moteCount = solo ? 20 : 32;
      for (let i = 0; i < moteCount; i++) {
        const ang = (i / moteCount) * Math.PI * 2 + k * 2.8;
        const dist = (1 - easeInOut(k)) * (solo ? 54 : 96) * (0.5 + (i % 3) * 0.28);
        const mx = cx + Math.cos(ang) * dist;
        const my = wingBaseY + Math.sin(ang) * dist;
        const tail = dist + (solo ? 5 : 9);
        p.line(cx + Math.cos(ang) * tail, wingBaseY + Math.sin(ang) * tail, mx, my, i % 2 ? C.cyan : C.goldHi, 0.95);
        p.px(mx, my, C.white, 1);
      }

      // 0.19~0.25: 터지기 직전 십자 광채 "탁!"
      if (k > 0.72) {
        const gk = (k - 0.72) / 0.28;
        p.circle(cx, wingBaseY, (solo ? 4 : 7) + gk * 6, C.white, 1);
        p.star4(cx, wingBaseY, (solo ? 14 : 26) + gk * (solo ? 26 : 48), C.goldHi, C.white, 1);
      }
    }

    // ── ACT 2-A (0.25 ~ 0.295): 2프레임 사쿠가 흑백 고대비 임팩트 플래시!
    if (t >= 0.25 && t < 0.295) {
      const flashWhite = t < 0.272;
      p.rect(0, 0, W, H, flashWhite ? C.ink : C.navy, 0.96);
      // 하늘을 가르는 수직 순백 천상 기둥 + 대각 성광 번개 균열
      const bw = solo ? 30 : 54;
      p.rect(cx - bw / 2, 0, bw, H, C.white, 1);
      p.star4(cx, wingBaseY, solo ? 62 : 118, C.white, C.white, 1);
      p.line(0, H * 0.18, W, H * 0.68, C.cyan, 1, 2);
      p.line(W, H * 0.18, 0, H * 0.68, C.goldHi, 1, 2);
      p.archangelWings(cx, wingBaseY, sc * (solo ? 1.05 : 1.55), 0.75, 1);
    }

    // ── ACT 2-B (0.285 ~ 1.0): 대각선 성광 샤프트 + 중앙 천상 기둥 + 삼중 헤일로 + 펄럭이는 대천사 6익!
    if (t >= 0.285) {
      const ak = clamp01((t - 0.285) / 0.26);
      const wingDropY = wingBaseY - (1 - easeOut(ak)) * (solo ? 18 : 34);
      // 날개가 웅장하게 펄럭이는 동적 호흡 모션
      const flapPulse = Math.sin((t - 0.30) * 16) * 0.10;
      const wingOpen = Math.min(1.12, easeOut(ak) * 1.08 + (ak >= 0.8 ? flapPulse : 0));

      // 대각선 스테인드글라스 성광 샤프트 7줄기
      const shafts = [-0.75, -0.48, -0.24, 0, 0.24, 0.48, 0.75];
      shafts.forEach((s, i) => {
        const topX = cx + s * W * 0.30;
        const botX = cx + s * W * 1.02;
        const w = (i === 3 ? 16 : i % 2 ? 9 : 6) * sc;
        const col = i === 3 ? C.cyan : i % 2 === 0 ? C.blue : C.gold;
        for (let y = 0; y < H; y += 2) {
          const f = y / H;
          const x = topX + (botX - topX) * f;
          p.rect(x - w / 2, y, w, 2, col, (0.28 - f * 0.14) * fade);
          if (i === 3) p.rect(x - w * 0.22, y, Math.max(2, w * 0.44), 2, C.white, 0.42 * fade);
        }
      });

      // 중앙 초대형 천상 강림 기둥 (초반 폭발 → 서서히 가늘어짐)
      const beamShrink = t < 0.56 ? 1 : Math.max(0.15, 1 - (t - 0.56) * 2.2);
      const beamW = (solo ? 26 : 44) * beamShrink;
      p.rect(cx - beamW * 0.55, 0, beamW * 1.1, H * 0.82, C.blue, 0.55 * fade);
      p.rect(cx - beamW * 0.30, 0, beamW * 0.60, H * 0.82, C.cyan, 0.8 * fade);
      p.rect(cx - beamW * 0.14, 0, Math.max(2, beamW * 0.28), H * 0.82, C.white, 0.95 * fade);

      // 상단 삼중 회전 황금 세라핌 헤일로
      const hR1 = (solo ? 40 : 68) * easeOut(clamp01((t - 0.285) / 0.16));
      p.ellipseRing(cx, haloY, hR1, hR1 * 0.27, C.gold, fade, 2);
      p.ellipseRing(cx, haloY, hR1 * 0.82, hR1 * 0.22, C.goldHi, fade, 1.5);
      p.ellipseRing(cx, haloY, hR1 * 0.54, hR1 * 0.18, C.white, fade);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 3.0;
        const ox = cx + Math.cos(a) * hR1;
        const oy = haloY + Math.sin(a) * hR1 * 0.27;
        p.star4(ox, oy, i % 2 ? (solo ? 4 : 6) : (solo ? 2.5 : 3.5), C.goldHi, C.white, fade);
      }

      // 날개 폭발 전개 시 2연속 원형 성광 충격파 링 (0.30 ~ 0.68)
      [0.29, 0.42].forEach((tStart, idx) => {
        if (t >= tStart && t < tStart + 0.32) {
          const sk = (t - tStart) / 0.32;
          const sr = easeOut(sk) * W * (idx === 0 ? 0.62 : 0.52);
          const sa = (1 - sk) * fade;
          p.ellipseRing(cx, wingDropY, sr, sr * 0.72, idx === 0 ? C.white : C.goldHi, sa, 2);
          p.ellipseRing(cx, wingDropY, sr * 0.88, sr * 0.62, C.cyan, sa * 0.9);
        }
      });

      // 거대 대천사 6익 날개 (화면 좌우 끝까지 웅장하게!)
      p.archangelWings(cx, wingDropY, sc * (solo ? 1.06 : 1.62), wingOpen, fade);
      // 중앙 성광 보주 코어
      p.circle(cx, wingDropY, (solo ? 5 : 8) * (0.85 + Math.sin(t * 20) * 0.15), C.cyan, fade);
      p.star4(cx, wingDropY, (solo ? 22 : 38) * (0.8 + Math.sin(t * 14) * 0.2), C.goldHi, C.white, fade);
    }

    // ── ACT 3-A (0.50 ~ 0.86): 적 6칸 순차 심판의 빛창 연쇄 폭격 + 도발 왕관 각인!
    if (t >= 0.50) {
      const targets = solo
        ? [
            { x: W * 0.24, y: H * 0.72, st: 0.50 },
            { x: W * 0.50, y: H * 0.76, st: 0.54 },
            { x: W * 0.76, y: H * 0.72, st: 0.58 },
          ]
        : [
            { x: W * 0.50, y: H * 0.35, st: 0.50 }, // ef1 (표식 중앙)
            { x: W * 0.21, y: H * 0.35, st: 0.54 }, // ef0
            { x: W * 0.79, y: H * 0.35, st: 0.58 }, // ef2
            { x: W * 0.50, y: H * 0.16, st: 0.62 }, // eb1 (보스)
            { x: W * 0.21, y: H * 0.16, st: 0.65 }, // eb0
            { x: W * 0.79, y: H * 0.16, st: 0.68 }, // eb2
          ];

      targets.forEach((tg) => {
        if (t < tg.st) return;
        const bk = clamp01((t - tg.st) / 0.26);
        const bFade = bk < 0.6 ? 1 : 1 - (bk - 0.6) / 0.4;
        const beamH = solo ? H * 0.62 : tg.y + 8;

        // 빛창 수직 강타
        if (bk < 0.75) {
          const bw = (solo ? 8 : 13) * (bk < 0.2 ? 1.3 : Math.max(0.15, 1 - bk));
          p.rect(tg.x - bw * 0.5, tg.y - beamH, bw, beamH, C.blue, 0.85 * bFade);
          p.rect(tg.x - bw * 0.24, tg.y - beamH, Math.max(2, bw * 0.48), beamH, C.white, bFade);
        }
        // 착탄 폭발 다이아 & 스파크
        const er = (0.2 + easeOut(bk) * 0.85) * (solo ? 16 : 22);
        p.diamond(tg.x, tg.y, er, C.goldHi, bFade);
        p.ellipseRing(tg.x, tg.y, er, er * 0.36, C.cyan, bFade);
        p.star4(tg.x, tg.y, er * 0.75 * (1 - bk * 0.4), C.goldHi, C.white, bFade);

        // 착탄 이후 남는 황금 도발 헤일로 인장 (지속!)
        if (bk >= 0.18) {
          p.ellipseRing(tg.x, tg.y - (solo ? 10 : 12), solo ? 9 : 13, solo ? 3 : 4.5, C.gold, fade, 1.5);
          p.star4(tg.x, tg.y - (solo ? 10 : 12), solo ? 3 : 4.5, C.goldHi, C.white, fade);
        }
      });
    }

    // ── ACT 3-B (0.58 ~ 0.96): 아군 전체 성당 요새 성역 파동 + 세라 무적 성배 이중 결계
    if (t >= 0.58) {
      const wk = clamp01((t - 0.58) / 0.38);
      const baseY = solo ? H * 0.86 : H * 0.84;
      const waveR = easeOut(wk) * (solo ? W * 0.48 : W * 0.56);

      // 전장 횡단 3겹 성역 수호 파동
      p.ellipseRing(cx, baseY, waveR, waveR * 0.26, C.gold, fade, 2);
      p.ellipseRing(cx, baseY, waveR * 0.82, waveR * 0.21, C.blue, fade, 1.5);
      p.ellipseRing(cx, baseY, waveR * 0.62, waveR * 0.16, C.white, fade * 0.95);

      // 아군 진형을 감싸며 솟구치는 성당 요새 빛벽
      if (!solo) {
        const fortH = easeOut(clamp01(wk * 1.4)) * 78;
        const fortW = W * 0.46;
        p.rect(cx - fortW, baseY - fortH, fortW * 2, fortH, C.blue, 0.18 * fade);
        p.line(cx - fortW, baseY - fortH, cx + fortW, baseY - fortH, C.goldHi, 0.9 * fade, 2);
        // 상승하는 성금 십자 룬 6개
        [-0.36, -0.22, -0.08, 0.08, 0.22, 0.36].forEach((f, idx) => {
          const rx = cx + f * W;
          const ry = baseY - ((wk * 1.2 + idx * 0.14) % 1) * fortH;
          p.star4(rx, ry, 4.5, C.goldHi, C.white, fade);
        });
        // 세라 카드 무적 삼중 방패 결계
        const sy = H * 0.68;
        p.hexRing(cx, sy, 31, 33, C.gold, fade);
        p.hexRing(cx, sy, 27, 29, C.goldHi, fade);
        p.hexRing(cx, sy, 23, 25, C.white, fade);
        p.ellipseRing(cx, sy - 26, 18, 5, C.goldHi, fade, 1.5);
      }
    }

    // ── ACT 2~4 (0.30 ~ 1.0): 흰 비둘기 8마리 비상 + 42장 순백/성금 픽셀 깃털 눈보라!
    if (t >= 0.30) {
      const fk = clamp01((t - 0.30) / 0.70);
      const flap = Math.floor(t * 18);
      const doves = [
        { sx: cx - 10, sy: wingBaseY - 6,  dx: -W * 0.48, dy: -H * 0.36, flip: true,  d: 0.00 },
        { sx: cx + 10, sy: wingBaseY - 6,  dx:  W * 0.48, dy: -H * 0.36, flip: false, d: 0.00 },
        { sx: cx - 14, sy: wingBaseY + 4,  dx: -W * 0.50, dy: -H * 0.12, flip: true,  d: 0.06 },
        { sx: cx + 14, sy: wingBaseY + 4,  dx:  W * 0.50, dy: -H * 0.12, flip: false, d: 0.06 },
        { sx: cx - 8,  sy: wingBaseY + 14, dx: -W * 0.46, dy:  H * 0.22, flip: true,  d: 0.12 },
        { sx: cx + 8,  sy: wingBaseY + 14, dx:  W * 0.46, dy:  H * 0.22, flip: false, d: 0.12 },
        { sx: cx - 6,  sy: wingBaseY - 14, dx: -W * 0.32, dy: -H * 0.42, flip: true,  d: 0.18 },
        { sx: cx + 6,  sy: wingBaseY - 14, dx:  W * 0.32, dy: -H * 0.42, flip: false, d: 0.18 },
      ];
      doves.forEach((d, i) => {
        if (solo && i >= 4) return;
        const dk = easeOut(clamp01((fk - d.d) * 1.3));
        if (dk > 0) p.dove(d.sx + d.dx * dk, d.sy + d.dy * dk, flap + i, fade, d.flip);
      });

      const count = solo ? 26 : 42;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + fk * 1.35 + (i % 3) * 0.2;
        const rad = (0.08 + easeOut(fk) * (0.48 + (i % 5) * 0.15)) * W * 0.62;
        const fx = cx + Math.cos(ang) * rad;
        const fy = wingBaseY + Math.sin(ang) * rad * 0.78 + fk * fk * (solo ? 18 : 34);
        const colA = i % 3 === 0 ? C.goldHi : C.white;
        const colB = i % 2 === 0 ? C.cyan : C.pearl;
        p.feather(fx, fy, ang + fk * 2.8, solo ? 5 : 7, colA, colB, fade);
      }
    }

    // 시네마 레터박스 (상하단 검정 + 황금 1px 라인, 1막 진입 → 4막 퇴장)
    if (!solo) {
      const barRatio = t < 0.10 ? easeOut(t / 0.10) : t > 0.84 ? 1 - easeInOut((t - 0.84) / 0.16) : 1;
      const barH = Math.floor(14 * barRatio);
      if (barH > 0) {
        p.rect(0, 0, W, barH, "#060812", 1);
        p.rect(0, H - barH, W, barH, "#060812", 1);
        p.rect(0, barH, W, 1, C.gold, 0.9);
        p.rect(0, H - barH - 1, W, 1, C.gold, 0.9);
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
  window.SERA_VFX_VERSIONS["v2"] = {
    id: "v2",
    label: "v2 · 궁극기 4막 확장",
    short: "v2 궁 4막 확장",
    desc: "v1 기본/스킬1/스킬2 유지 + 궁극기 4막 시네마틱(레터박스·장미창·6연쇄 심판) (240×320)",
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