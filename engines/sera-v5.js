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
      slot: "궁극기 · v5 백지 신작",
      slotCls: "ult",
      name: "「대천사 강림 · 천구의와 성당의 종」",
      enName: "Descent of the Archangel — Celestial Astrolabe & Sacred Bell",
      effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
      size: 128,
      frames: 12,
      duration: 3400,
      intent: "기존 궁극기 콘셉트(날개·성문·빛기둥)를 전부 백지 초기화하고 처음부터 새로 쓴 v5 오리지널 프롬프트 연출: ① 밤하늘 중앙에 3축으로 입체 회전하는 황금 천구의(Armillary Sphere)와 초승달 푸른 천체 보주 개방 → ② 천구의 정점에서 황금 성당 대종(Cathedral Bell)이 크게 흔들리며 1회 타종(2프레임 순백 종소리 임팩트!) → ③ 3겹의 거대한 종소리 성광 음파가 전장 전체를 휩쓸며 적 6칸을 빛나는 황금 성광 사슬(도발)로 묶고, 아군 6칸 위로는 성수의 비와 수면 파문(받피감 -20%)이 내림 → ④ 이중 나선 백비둘기 군무가 세라를 감싸며 종모양 다이아몬드 무적 결계 완성.",
      frameDescs: [
        "F1 [천구의 점등]: 먹남 밤하늘에 3축 황금 천구의 고리 입체 전개",
        "F2 [보주 공명]: 천구의 중심 초승달 푸른 천체 보주와 궤도 별구슬 회전 가속",
        "F3 [대종 강림]: 천구의 정점 위로 웅장한 황금 성당 대종 출현 & 스윙 예비동작",
        "F4 [타종 임팩트]: 대종 종추가 울리는 순간! 2프레임 순백·성금 고대비 임팩트 플래시",
        "F5 [종소리 파동 1]: 대종에서 1차 거대 황금·빙청 음파 충격파 링 전장 확산",
        "F6 [성광 사슬 도발]: 종소리 파동과 함께 적 6칸을 가로지르는 황금 성광 사슬 체결!",
        "F7 [비둘기 군무]: 천구의에서 쏟아져 이중 나선으로 선회하는 흰 비둘기 8마리",
        "F8 [성수의 비]: 아군 전체 6칸 위로 쏟아지는 빙청·순백 성수의 비 & 바닥 수면 파문",
        "F9 [종모양 무적]: 세라 주위에 다이아몬드 황금 종모양 무적 결계 & 2차 음파 링",
        "F10 [최대 공명]: 3축 천구의·성광 사슬·성수의 비·백비둘기가 전장에서 동시 공명",
        "F11 [승화]: 천구의 고리와 성당 대종이 Bayer 4×4 디더링으로 별빛 승화",
        "F12 [여운]: 잔잔한 수면 파문과 반짝이는 성수 물방울 여운으로 마무리",
      ],
      promptEn:
        "2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Celestial Astrolabe & Sacred Cathedral Bell' completely original angelic divine magic VFX: three interlocking tilted 3D golden armillary sphere rings (#E8C468, #FFF0B8, #B88635) rotating around a glowing crescent sapphire planet orb (#5DA9FF, #C4F0FF), ornate golden cathedral church bell swinging and tolling at the apex with a blinding 2-frame pure white (#FFFDF5) impact flash, three colossal concentric golden-cyan sonic bell-wave shockwave rings sweeping outward, crisp interlocking pixel golden sacred chains snapping horizontally to lock targets (taunt), shimmering celestial sapphire raindrops falling into glowing concentric floor water ripples below (sanctuary buff), double-helix spiral of crisp flapping pixel white doves wrapping around a diamond-shaped golden bell invincibility barrier, strict 10-color limited palette with dark navy outlines (#162E6E), Bayer 4x4 dithering, sharp 1-pixel edges, no anti-aliasing, solid dark navy background (#0A0D18), VFX only, no wings, no sword, no character",
      promptKo:
        "2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 완전 백지 신작 '천구의와 성당의 종': 중앙 초승달 푸른 천체 보주(#5DA9FF·#C4F0FF) 주위를 3축 입체로 회전하는 황금 천구의 고리(#E8C468·#FFF0B8·#B88635), 상단에서 크게 흔들리며 타종하는 황금 성당 대종과 2프레임 순백(#FFFDF5) 타종 임팩트 플래시, 전장 전체로 퍼져 나가는 3겹의 거대한 황금·빙청 종소리 음파 링, 적 진형을 가로질러 잠그는 칼각 황금 성광 사슬(도발), 아군 진형에 내리는 영롱한 사파이어 성수의 비와 바닥 수면 파문(받피감), 이중 나선으로 선회하는 흰 픽셀 비둘기 군무와 다이아몬드 종모양 무적 결계, 심청 외곽선(#162E6E), 10색 제한, Bayer 4×4 디더링, 1px 칼각, 안티앨리어싱 금지, 단색 배경(#0A0D18), 이펙트만",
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

  // ── [4] 궁극기 v5 백지 신작: 「천구의와 성당의 종」 (3축 황금 천구의 · 타종하는 대종 · 종소리 음파 · 성광 사슬 · 성수의 비 · 백비둘기 군무)

  // 기울어진 3D 타원 링 (앞/뒤 깊이 분리!)
  function drawTiltedOrbit(p, cx, cy, rx, ry, tilt, phase, drawFront, alpha) {
    const steps = Math.max(36, Math.ceil((rx + ry) * 2.2));
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== drawFront) continue;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const x = cx + lx * cosT - ly * sinT;
      const y = cy + lx * sinT + ly * cosT;
      // 뒤쪽은 고금 앰버·심청, 앞쪽은 밝은 성금·순백 하이라이트
      if (isFront) {
        p.px(x, y + 1, C.navy, alpha);
        p.rect(x, y, 2, 2, C.gold, alpha);
        if (i % 4 === 0) p.px(x, y, C.goldHi, alpha);
      } else {
        p.px(x, y, C.goldDk, alpha * 0.85);
      }
    }
    // 궤도를 따라 공전하는 천체 별구슬 2개
    [phase, phase + Math.PI].forEach((pa, idx) => {
      const isFront = Math.sin(pa) >= 0;
      if (isFront !== drawFront) return;
      const lx = Math.cos(pa) * rx;
      const ly = Math.sin(pa) * ry;
      const bx = cx + lx * cosT - ly * sinT;
      const by = cy + lx * sinT + ly * cosT;
      p.circle(bx, by, isFront ? 2.6 : 1.8, C.navy, alpha);
      p.circle(bx, by, isFront ? 1.8 : 1.2, idx === 0 ? C.cyan : C.goldHi, alpha);
      if (isFront) p.px(bx, by, C.white, alpha);
    });
  }

  // 1) 3축 회전 황금 천구의 (Armillary Sphere) + 중앙 초승달 사파이어 행성 보주
  function drawArmillarySphere(p, cx, cy, r, t, alpha) {
    if (r < 4 || alpha <= 0.02) return;
    const orbits = [
      { rx: r,        ry: r * 0.36, tilt: -0.46, ph:  t * 3.8 },
      { rx: r * 0.94, ry: r * 0.34, tilt:  0.46, ph: -t * 3.2 + 1.1 },
      { rx: r * 0.80, ry: r * 0.28, tilt:  0.00, ph:  t * 4.5 + 2.4 },
    ];
    // 뒤쪽 궤도 먼저 그리기
    orbits.forEach((o) => drawTiltedOrbit(p, cx, cy, o.rx, o.ry, o.tilt, o.ph, false, alpha));

    // 중앙 천체: 초승달 황금 받침 + 푸른 사파이어 행성 보주
    const orbR = Math.max(5, r * 0.30);
    p.circle(cx, cy, orbR + 2, C.navy, alpha);
    p.circle(cx, cy, orbR, C.cobalt, alpha);
    p.circle(cx, cy, orbR * 0.78, C.blue, alpha);
    p.circle(cx - orbR * 0.22, cy - orbR * 0.22, orbR * 0.45, C.cyan, alpha);
    p.circle(cx - orbR * 0.30, cy - orbR * 0.30, orbR * 0.22, C.white, alpha);
    // 초승달 금장 테두리
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * 0.28 + (i / 24) * Math.PI * 1.44;
      const gx = cx + Math.cos(a) * (orbR + 3.2);
      const gy = cy + Math.sin(a) * (orbR + 3.2);
      p.rect(gx - 1, gy - 1, 2, 2, i % 3 === 0 ? C.white : C.goldHi, alpha);
    }
    p.star4(cx, cy, orbR * (0.95 + Math.sin(t * 14) * 0.2), C.cyan, C.white, alpha);

    // 앞쪽 궤도 덮어 그리기 (입체 원근감!)
    orbits.forEach((o) => drawTiltedOrbit(p, cx, cy, o.rx, o.ry, o.tilt, o.ph, true, alpha));
  }

  // 2) 타종하는 황금 성당 대종 (Ornate Pixel Cathedral Bell)
  function drawCathedralBell(p, cx, pivotY, sc, swingAngle, tollGlow, alpha) {
    if (alpha <= 0.02) return;
    const bellH = Math.floor(28 * sc);
    const cosA = Math.cos(swingAngle), sinA = Math.sin(swingAngle);
    const rotPt = (lx, ly) => [cx + lx * cosA - ly * sinA, pivotY + lx * sinA + ly * cosA];

    // 상단 종고리 & 십자 장식
    p.circle(cx, pivotY - 2, Math.max(2, 3 * sc), C.gold, alpha);
    p.star4(cx, pivotY - 4 * sc, 5 * sc, C.goldHi, C.white, alpha);

    // 종 몸체 (위에서 아래로 퍼지는 전통 종 실루엣 + 칼각 심청 아웃라인)
    for (let i = 0; i <= bellH; i++) {
      const u = i / bellH; // 0(꼭대기) ~ 1(나팔 입구)
      const hw = (u < 0.22 ? 3 + u * 24 : 8 + Math.pow(u, 1.9) * 14) * sc;
      const [xL, yL] = rotPt(-hw, i);
      const [xR, yR] = rotPt(hw, i);
      const [xHL, yHL] = rotPt(-hw * 0.35, i);
      const [xHR, yHR] = rotPt(hw * 0.15, i);
      // 심청 외곽선 → 고금 섀도우 → 성금 본체 → 순백 반사광 띠
      p.line(xL - 1, yL, xR + 1, yR, C.navy, alpha, 2);
      p.line(xL, yL, xR, yR, u > 0.85 ? C.goldHi : C.goldDk, alpha, 1);
      p.line(xL + (xR - xL) * 0.18, yL + (yR - yL) * 0.18, xR - (xR - xL) * 0.12, yR - (yR - yL) * 0.12, tollGlow > 0.4 ? C.goldHi : C.gold, alpha, 1);
      p.line(xHL, yHL, xHR, yHR, C.white, alpha, 1);
    }

    // 종 하단 입구 타원 & 흔들리는 종추(Clapper)
    const [rimX, rimY] = rotPt(0, bellH);
    p.ellipseRing(rimX, rimY, 21 * sc, 5 * sc, C.navy, alpha, 2);
    p.ellipseRing(rimX, rimY, 20 * sc, 4.5 * sc, C.goldHi, alpha, 1.5);
    const [clapX, clapY] = rotPt(Math.sin(swingAngle * 2.2) * 8 * sc, bellH + 4 * sc);
    p.circle(clapX, clapY, Math.max(2.5, 3.6 * sc), C.navy, alpha);
    p.circle(clapX, clapY, Math.max(1.8, 2.6 * sc), tollGlow > 0.2 ? C.white : C.cyan, alpha);
    if (tollGlow > 0.1) {
      p.star4(clapX, clapY, (12 + tollGlow * 18) * sc, C.goldHi, C.white, tollGlow);
    }
  }

  // 3) 적 진형을 가로질러 체결되는 픽셀 성광 사슬 (도발 시각화!)
  function drawSacredChainRow(p, y, W, progress, enemyXs, alpha) {
    if (progress <= 0.02 || alpha <= 0.02) return;
    const xStart = 8;
    const xEnd = xStart + (W - 16) * progress;
    const linkStep = 9;
    // 사슬 고리 교차 렌더링 (가로 고리 ↔ 세로 고리)
    for (let x = xStart; x < xEnd; x += linkStep) {
      const idx = Math.floor((x - xStart) / linkStep);
      if (idx % 2 === 0) {
        p.rect(x - 1, y - 3, 8, 6, C.navy, alpha);
        p.rect(x, y - 2, 6, 4, C.gold, alpha);
        p.rect(x + 1, y - 1, 4, 2, C.ink, alpha);
        p.px(x + 1, y - 2, C.white, alpha);
      } else {
        p.rect(x - 1, y - 2, 7, 4, C.navy, alpha);
        p.rect(x, y - 1, 5, 2, C.cyan, alpha);
        p.px(x + 2, y - 1, C.white, alpha);
      }
    }
    // 각 적 슬롯 위치에 성광 자물쇠 십자 인장!
    enemyXs.forEach((ex) => {
      if (ex <= xEnd) {
        p.diamond(ex, y, 9, C.navy, alpha);
        p.diamond(ex, y, 8, C.gold, alpha);
        p.diamond(ex, y, 5, C.cyan, alpha);
        p.star4(ex, y, 6, C.goldHi, C.white, alpha);
      }
    });
  }

  // 4) 아군 전체 성수의 비 + 바닥 수면 파문 (받피감 -20% 시각화!)
  function drawSacredRain(p, W, H, t, topY, botY, alpha) {
    if (alpha <= 0.02) return;
    const dropCount = 26;
    for (let i = 0; i < dropCount; i++) {
      const u = ((t * 1.9 + i * 0.137) % 1);
      const rx = ((i * 53 + 17) % 92 + 4) / 100 * W;
      const ry = topY + u * (botY - topY);
      const len = 7 + (i % 3) * 3;
      const col = i % 3 === 0 ? C.goldHi : C.cyan;
      p.line(rx, ry - len, rx, ry, C.blue, alpha * 0.75, 1);
      p.line(rx, ry - len * 0.5, rx, ry, col, alpha, 1);
      p.px(rx, ry, C.white, alpha);

      // 빗방울이 아군 바닥에 닿을 때 수면 파문 링!
      if (u > 0.78) {
        const rk = (u - 0.78) / 0.22;
        const rr = 3 + rk * 12;
        const ra = (1 - rk) * alpha;
        p.ellipseRing(rx, botY - (i % 2) * 34, rr, rr * 0.34, i % 2 ? C.cyan : C.goldHi, ra, 1);
      }
    }
  }

  function renderUlt(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const sphereY = solo ? H * 0.54 : H * 0.44;
    const bellY = solo ? H * 0.14 : H * 0.11;
    const sc = solo ? W / 128 : W / 160;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 0. 깊은 밤하늘 성당 배경
    const veil = (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.32 : 0.72);
    p.rect(0, 0, W, H, C.ink, veil);

    // 반짝이는 천체 배경 별점
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 67 + 13) % 92 + 4) / 100 * W;
      const sy = ((i * 37 + 9) % 88 + 6) / 100 * H;
      if (Math.sin(t * 10 + i * 2.1) > 0.1) p.px(sx, sy, i % 3 === 0 ? C.goldHi : C.cyan, fade * 0.85);
    }

    // ── ACT 1 (0.00 ~ 0.96): 3축 황금 천구의 전개 & 회전
    const sphereIn = easeOut(clamp01(t / 0.20));
    const sphereR = (solo ? W * 0.36 : W * 0.38) * (0.35 + sphereIn * 0.65);
    drawArmillarySphere(p, cx, sphereY, sphereR, t, fade);

    // ── ACT 2 (0.14 ~ 0.94): 상단 황금 성당 대종 출현 → 스윙 → 0.34 타종!
    if (t >= 0.14) {
      const bellIn = easeOut(clamp01((t - 0.14) / 0.14));
      const curBellY = bellY - (1 - bellIn) * (solo ? 18 : 28);
      // 0.14~0.34 크게 뒤로 당겼다가 0.34에 "댕—!" 타종 후 잔여 흔들림
      let swing = 0;
      if (t < 0.34) {
        const sk = (t - 0.14) / 0.20;
        swing = Math.sin(sk * Math.PI * 1.15) * 0.38;
      } else {
        const dk = (t - 0.34) / 0.66;
        swing = Math.sin(dk * Math.PI * 5.5) * 0.26 * Math.exp(-dk * 3.5);
      }
      const tollGlow = t >= 0.33 && t <= 0.50 ? 1 - (t - 0.33) / 0.17 : 0;
      drawCathedralBell(p, cx, curBellY, sc * (solo ? 0.92 : 1.12), swing, tollGlow, fade);
    }

    // ── ACT 2-B (0.335 ~ 0.375): 타종 순간! 2프레임 순백·성금 고대비 임팩트 플래시!
    if (t >= 0.335 && t < 0.375) {
      p.rect(0, 0, W, H, t < 0.355 ? C.white : C.goldHi, 0.55);
      p.star4(cx, bellY + 24 * sc, solo ? 64 : 118, C.goldHi, C.white, 1);
    }

    // ── ACT 3-A (0.35 ~ 0.96): 3겹의 거대한 종소리 성광 음파 링 전장 전체 확산!
    [0.35, 0.48, 0.62].forEach((t0, idx) => {
      if (t >= t0 && t < t0 + 0.42) {
        const wk = (t - t0) / 0.42;
        const wy = (bellY + 24 * sc) + wk * H * 0.55;
        const wr = easeOut(wk) * W * (0.78 + idx * 0.08);
        const wa = (1 - wk) * fade;
        p.ellipseRing(cx, wy, wr, wr * 0.42, idx % 2 === 0 ? C.gold : C.blue, wa, 2);
        p.ellipseRing(cx, wy, wr * 0.88, wr * 0.36, idx % 2 === 0 ? C.goldHi : C.cyan, wa, 1.5);
        p.ellipseRing(cx, wy, wr * 0.74, wr * 0.30, C.white, wa * 0.9, 1);
      }
    });

    // ── ACT 3-B (0.44 ~ 0.94): 적 전체 6칸을 묶는 황금 성광 사슬 (도발!)
    if (t >= 0.44) {
      const ck = easeOut(clamp01((t - 0.44) / 0.20));
      const ck2 = easeOut(clamp01((t - 0.50) / 0.20));
      if (solo) {
        drawSacredChainRow(p, H * 0.74, W, ck, [W * 0.24, W * 0.50, W * 0.76], fade);
      } else {
        const exs = [W * 0.21, W * 0.50, W * 0.79];
        drawSacredChainRow(p, H * 0.35, W, ck, exs, fade);
        drawSacredChainRow(p, H * 0.16, W, ck2, exs, fade);
      }
    }

    // ── ACT 3-C (0.50 ~ 0.98): 아군 전체 성수의 비 + 바닥 수면 파문 + 세라 종모양 무적 결계!
    if (t >= 0.50) {
      const rk = clamp01((t - 0.50) / 0.48);
      drawSacredRain(p, W, H, t, solo ? H * 0.48 : H * 0.54, solo ? H * 0.94 : H * 0.92, fade * easeOut(clamp01(rk * 2.5)));

      // 세라 중앙 다이아몬드 종모양 무적 결계
      const sy = solo ? H * 0.82 : H * 0.69;
      const bw = (solo ? 18 : 28) * easeOut(clamp01(rk * 2.2));
      const bh = solo ? 20 : 32;
      p.diamond(cx, sy, bw + 2, C.navy, fade);
      p.diamond(cx, sy, bw, C.gold, fade);
      p.diamond(cx, sy, bw * 0.74, C.cyan, fade);
      p.ellipseRing(cx, sy + bh * 0.45, bw * 1.15, bw * 0.32, C.goldHi, fade, 1.5);
      p.star4(cx, sy - bw, solo ? 5 : 8, C.goldHi, C.white, fade);
    }

    // ── ACT 3~4 (0.36 ~ 0.98): 이중 나선 백비둘기 군무 (8마리)
    if (t >= 0.36) {
      const dk = clamp01((t - 0.36) / 0.62);
      const flap = Math.floor(t * 18);
      const dCount = solo ? 4 : 8;
      for (let i = 0; i < dCount; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const u = clamp01(dk * 1.25 - Math.floor(i / 2) * 0.12);
        if (u <= 0) continue;
        const ang = u * Math.PI * 2.6 * side + (i % 2) * Math.PI;
        const rad = (0.18 + Math.sin(u * Math.PI) * 0.36) * W;
        const dx = cx + Math.cos(ang) * rad;
        const dy = sphereY - 12 + u * (solo ? H * 0.40 : H * 0.44);
        p.dove(dx, dy, flap + i, fade, Math.sin(ang) * side < 0);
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
  window.SERA_VFX_VERSIONS["v5"] = {
    id: "v5",
    label: "v5 · 천구의 & 성당의 종 (NEW)",
    short: "v5 천구의·성종",
    desc: "완전 백지 새 프롬프트 신작! 3축 황금 천구의 · 타종하는 대종 · 3겹 종소리 음파 · 적 성광 사슬 · 아군 성수의 비 (240×320)",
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