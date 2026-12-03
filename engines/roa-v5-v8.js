(function () {
  // #02 로아 (ROA) — 바다를 달리는 해적 선장 (진홍 롱코트 · 청백 깃털 삼각모 · 금장 갈고리 · 황금 순풍 · 청록 파도)
  // 어택류 스킬(기본공격 · 스킬 2)을 스킬 컨셉·이름·액션부터 백지 초기화해 새로 만든 4버전(v5~v8, 총 16종 이펙트)
  // * "호박" 단어 완전 제거 / 고정 부정 프롬프트 없음

  const baseV1 = window.ROA_VFX_VERSIONS && window.ROA_VFX_VERSIONS.v1;
  if (!baseV1) return;
  const createPainter = baseV1.createPainter;

  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp01(t); return t * t * t; }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // 4연타 타겟 좌표 (스킬 2 공용)
  function getFourTargets(W, H, solo) {
    if (solo) {
      return [
        { x: W * 0.26, y: H * 0.34, slot: "ef0", at: 0.24 },
        { x: W * 0.74, y: H * 0.28, slot: "eb2", at: 0.40 },
        { x: W * 0.34, y: H * 0.64, slot: "ef1", at: 0.56 },
        { x: W * 0.70, y: H * 0.62, slot: "eb1", at: 0.72 },
      ];
    }
    return [
      { x: W * 0.21, y: H * 0.35, slot: "ef0", at: 0.24 },
      { x: W * 0.79, y: H * 0.16, slot: "eb2", at: 0.40 },
      { x: W * 0.50, y: H * 0.35, slot: "ef1", at: 0.56 },
      { x: W * 0.50, y: H * 0.16, slot: "eb1", at: 0.72 },
    ];
  }

  // 공용 픽셀 오브젝트: 깃털 (로아 삼각모 청·백 깃털!)
  function drawPlume(p, cx, cy, angle, len, colA, colB, alpha) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const half = Math.max(2, Math.floor(len / 2));
    for (let i = -half; i <= half; i++) {
      const x = cx + cos * i;
      const y = cy + sin * i;
      const w = 1 - Math.abs(i) / (half + 1);
      p.px(x, y, colA, alpha);
      if (w > 0.3) {
        p.px(x - sin, y + cos, colB, alpha);
        p.px(x + sin, y - cos, colA, alpha);
      }
    }
  }

  // 공용 픽셀 오브젝트: 해골 문장
  function drawSkullMark(p, cx, cy, r, colOut, colBone, colEye, alpha) {
    if (alpha <= 0.02) return;
    p.circle(cx, cy - r * 0.15, r + 1, colOut, alpha);
    p.circle(cx, cy - r * 0.15, r, colBone, alpha);
    p.rect(cx - r * 0.55, cy + r * 0.35, r * 1.1, r * 0.55, colBone, alpha);
    // 눈구멍
    p.rect(cx - r * 0.48, cy - r * 0.25, Math.max(2, r * 0.32), Math.max(2, r * 0.32), colEye, alpha);
    p.rect(cx + r * 0.18, cy - r * 0.25, Math.max(2, r * 0.32), Math.max(2, r * 0.32), colEye, alpha);
  }

  // =========================================================================
  // ⚔️ VERSION 5: 쌍검 & 갈고리 난무 선장 (Corsair Blade-Dancer)
  // =========================================================================
  const PAL_V5 = [
    { key: "core",  name: "백금 섬광", hex: "#FFFDF5", role: "일섬 코어 · 반짝임" },
    { key: "gold",  name: "선장 황금", hex: "#F5C04C", role: "갈고리 · 검기 하이라이트" },
    { key: "sun",   name: "노을 금빛", hex: "#FF8C3B", role: "난무 잔광 · 불꽃" },
    { key: "crim",  name: "선장 진홍", hex: "#D92B3A", role: "진홍 일섬 · 해적 군기" },
    { key: "wine",  name: "심홍 코트", hex: "#7A1224", role: "검기 그림자" },
    { key: "teal",  name: "깃털 청록", hex: "#28B8B0", role: "물보라 · 삼각모 깃털" },
    { key: "steel", name: "사브르 강철", hex: "#B9C9DC", role: "칼날 · 사슬" },
    { key: "out",   name: "심해 먹흑", hex: "#14131E", role: "칼각 윤곽선" },
    { key: "bg",    name: "밤갑판 암흑", hex: "#0B0C14", role: "배경 암전" },
  ];
  const C5 = Object.fromEntries(PAL_V5.map((x) => [x.key, x.hex]));

  const V5_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 리빌드", slotCls: "basic",
      name: "「갈고리 낚아채기 & 선장 발도」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 960,
      intent: "[어택 스킬 리빌드] 로아 오른손의 금장 갈고리를 사슬째 적에게 꽂아 낚아챈 뒤, 진홍 코트를 휘날리며 초고속 수평 일섬으로 베어 넘기고 갈고리를 겨누는 반격 태세!",
      frameDescs: [
        "F1: 로아에서 금장 갈고리 사슬이 적을 향해 직선 고속 사출",
        "F2: 갈고리가 적을 낚아채며 황금 번쩍임 + 강철 사슬 팽팽히 긴장",
        "F3: 진홍·백금 초고속 수평 발도 일섬이 적을 좌우로 완전히 가름!",
        "F4: 참격선 위에서 순백·노을금 불꽃과 청록 깃털 4장 비산",
        "F5: 로아 앞에 황금 갈고리 & 강철 사브르 교차 반격 가드 점등",
        "F6: 반격 십자 가드가 번쩍이며 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG pirate captain melee attack VFX sprite sheet, 6 horizontal frames (64x64px each), 'Hook Snatch & Crimson Iaido Slash': golden pirate hook on a taut steel chain shooting straight into the target with a crisp lock flash, immediately followed by a razor-sharp horizontal crimson (#D92B3A) and blazing gold (#F5C04C) sword draw slash cutting wide across the frame with pure-white core flash and scattering teal feathers (#28B8B0), finishing with a crossed-cutlass golden parry stance emblem, high-impact retro pixel art on dark deck background (#0B0C14)",
      promptKo:
        "2D 픽셀 아트 RPG 해적 선장 근접 어택 VFX 스프라이트 시트, 가로 6프레임(64×64px), '갈고리 낚아채기 & 선장 발도': 강철 사슬에 매달린 금장 해적 갈고리가 적을 직선으로 낚아채 번쩍인 직후, 화면을 가로지르는 초고속 진홍(#D92B3A)·황금(#F5C04C)·순백 수평 발도 일섬과 청록 깃털(#28B8B0) 비산, 시전자 앞에 교차 검기 반격 가드 전개, 배경(#0B0C14)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 쇠사슬 결투장」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1380,
      intent: "거대한 쌍날 해적 닻이 꽂히며 사방으로 황금 쇠사슬 결투장 울타리가 전개되어 적 전체를 도발하고, 로아 주위에 강철·황금 원형 사브르 방패(+25%) 전개.",
      frameDescs: [
        "F1: 상공에서 빛나는 쇠사슬과 거대 강철·황금 닻 출현",
        "F2: 닻이 전장 중앙에 쾅! 착지하며 백금 충격파 폭발",
        "F3: 닻을 중심으로 사방 6개 적 칸을 잇는 황금 쇠사슬 결투장 전개",
        "F4: 적 전체 위로 진홍 해골 도발 마크 동시 점등",
        "F5: 청록 물보라와 불꽃 스파크가 결투장 외곽에서 솟구침",
        "F6: 로아 주위에 강철 사브르 방어 링(+25%) 2중 전개",
        "F7: 쇠사슬과 닻이 디더링으로 서서히 승화",
        "F8: 황금 방어 오라만 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG pirate tank taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Drop Anchor! Iron-Chain Duel Ring': heavy steel-and-gold ship anchor slamming center stage with a bright shockwave, snapping out taut golden duel chains connecting enemy positions with crimson skull taunt marks, and raising a gleaming steel-and-gold cutlass guard barrier around the captain, crisp action pixel art on dark background (#0B0C14)",
      promptKo:
        "2D 픽셀 아트 RPG 해적 탱커 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '닻 내려! 쇠사슬 결투장': 거대 강철·황금 닻이 중앙에 꽂히며 적 진형 전체를 둘러싸는 황금 쇠사슬 결투장과 진홍 해골 도발 마크 전개, 선장 주위에 강철·황금 방어 링 점등, 배경(#0B0C14)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 어택 리빌드", slotCls: "s2",
      name: "「데드맨즈 4연참 · 해골 십자 난무」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1480,
      intent: "[어택 스킬 전면 초기화 & 재설계!] 평범한 대포 대신, 로아가 황금 순풍을 타고 전장을 4회 지그재그 순간이동 돌진하며 적 4명을 연속 고속 참격하고 마지막 4타째에 초대형 진홍·백금 X자 대참격으로 마무리하는 초고속 해적 난무기!",
      frameDescs: [
        "F1: 로아에서 1번 적을 향해 황금 순풍 고속 돌진선 & 1타 초승달 참격!",
        "F2: 1번→2번 적을 번개처럼 지그재그 가로지르는 2타 진홍 대각선 베기!",
        "F3: 2번→3번 적을 역방향으로 베어 가르는 3타 백금·황금 고속 난무!",
        "F4: 3번→4번 적 보스에게 최속 돌진하며 진홍·황금 검기 폭주!",
        "F5: 4타 피니시! 초대형 순백·진홍 X자 교차 대참격 & 해골 섬광 폭발!",
        "F6: 전장을 수놓은 Z자 황금 잔상 궤적 전체가 동시에 번쩍이며 여진!",
        "F7: 4개 피격 지점에서 진홍 불티와 청록 깃털 폭풍 비산",
        "F8: 고속 난무 잔상이 날카롭게 사라지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG high-speed multi-hit sword dance VFX sprite sheet, 8 horizontal frames (96x96px each), 'Deadman's Four-Fold Corsair Blitz': blazing golden tailwind dash streaks zigzagging rapidly across four staggered enemy targets, unleashing four consecutive razor-sharp crimson (#D92B3A), gold (#F5C04C), and pure-white crescent cutlass slashes, culminating in a gigantic glowing X-shaped crimson-gold cross-slash finisher with a brief flashing skull flare and flying teal plume feathers, dynamic anime-action pixel art on dark background (#0B0C14)",
      promptKo:
        "2D 픽셀 아트 RPG 초고속 4연타 검무 VFX 스프라이트 시트, 가로 8프레임(96×96px), '데드맨즈 4연참 · 해골 십자 난무': 황금 순풍 잔상을 남기며 전장 4곳을 지그재그로 순간이동 돌진, 진홍(#D92B3A)·황금(#F5C04C)·순백 초승달 커틀러스 4연속 참격 후 마지막 4타에 초대형 X자 대참격과 해골 섬광 피니시, 청록 깃털 비산, 배경(#0B0C14)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v5 쌍검 함대", slotCls: "ult",
      name: "「해적 깃발 · 무적 선단의 군기」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3250,
      intent: "3개의 진홍·황금 해적 군기가 전장에 부채꼴로 꽂히고, 상공에 거대한 황금 해골 & 쌍검 엠블럼이 타오르며 아군 전체에 돌격 검기 오라 + 로아 3개의 고속 회전 사브르 반격진 전개!",
      frameDescs: [
        "F1: 밤갑판 암전 속 중앙 주깃대가 황금 빛줄기와 함께 강하",
        "F2: 좌우 보조 군기 2개가 부채꼴로 연달아 꽂히며 3군기 진형 완성",
        "F3: 2프레임 백금·진홍 임팩트! 3개 진홍 해적 군기 일제 전개",
        "F4: 상공 중앙에 거대한 황금 해골 & 교차 쌍검 엠블럼 출현",
        "F5: 황금 순풍과 진홍 불꽃 리본이 3개 깃발 사이를 역동적으로 휘감음",
        "F6: 아군 6칸에 돌격 검기 빛기둥과 황금 쉐브론(공·방 +15%) 상승",
        "F7: 로아 주위에 3자루의 빛나는 회전 사브르 반격진(반격 3회) 점화",
        "F8: 청록 깃털과 황금 불티 28개가 전장을 화려하게 수놓음",
        "F9: 3군기 · 거대 해골 쌍검 문장 · 아군 돌격 버프 절정 합주",
        "F10: 펄럭이는 3군기에서 진홍 검기 파동이 한 번 더 확산",
        "F11: 군기와 문장이 Bayer 디더링으로 밤하늘에 승화",
        "F12: 로아의 3반격 칼날 잔광만 남기고 호쾌하게 종료",
      ],
      promptEn:
        "2D pixel art RPG ultimate buff VFX sprite sheet, 12 horizontal frames (128x128px each), 'Grand Armada Three War-Banners': three crimson-and-gold pirate flags (#D92B3A, #F5C04C) slamming down in a triumphant fan formation with a 2-frame white-gold flash, summoning a colossal glowing golden skull-and-crossed-sabers emblem overhead while golden wind ribbons and teal feathers surge across allies with upward attack-defense buff pillars and three orbiting glowing sabers around the captain, heroic action pixel art on dark background (#0B0C14)",
      promptKo:
        "2D 픽셀 아트 RPG 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '해적 깃발 · 무적 선단의 군기': 3개의 진홍·황금 해적 군기(#D92B3A·#F5C04C)가 부채꼴로 꽂히며 2프레임 백금 섬광, 상공에 거대한 황금 해골 & 쌍검 문장 출현, 황금 순풍과 청록 깃털이 아군 전체에 공·방 상승 버프 기둥 전개, 선장 주위 3자루 회전 사브르 반격진, 배경(#0B0C14)",
    },
  };

  function renderV5Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.22 : W * 0.50;
    const sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.72 : W * 0.50;
    const ty = solo ? H * 0.32 : H * 0.35;

    // F1~F2: 사슬 갈고리 직선 사출 & 낚아채기!
    if (t < 0.36) {
      const k = easeOut(clamp01(t / 0.22));
      const a = t < 0.26 ? 1 : 1 - (t - 0.26) / 0.10;
      const hx = sx + (tx - sx) * k;
      const hy = sy + (ty - sy) * k;
      p.line(sx, sy, hx, hy, C5.steel, a, 2);
      p.line(sx, sy, hx, hy, C5.gold, a * 0.7, 1);
      // 갈고리 U자 훅 헤드
      p.arc(hx, hy, 6, 6, -Math.PI * 0.2, Math.PI * 1.1, C5.gold, a, 2);
      if (k > 0.85) p.star4(tx, ty, 9, C5.gold, C5.core, a);
    }
    // F3~F4: 초고속 진홍·백금 수평 발도 일섬!
    if (t >= 0.26 && t < 0.68) {
      const k = easeOut(clamp01((t - 0.26) / 0.18));
      const a = t < 0.46 ? 1 : 1 - (t - 0.46) / 0.22;
      const span = (solo ? W * 0.44 : W * 0.44) * k;
      p.line(tx - span, ty + 6, tx + span, ty - 6, C5.wine, a, 7);
      p.line(tx - span, ty + 6, tx + span, ty - 6, C5.crim, a, 5);
      p.line(tx - span, ty + 6, tx + span, ty - 6, C5.gold, a, 2);
      p.line(tx - span * 0.7, ty + 4, tx + span * 0.9, ty - 5, C5.core, a, 1);
      p.star4(tx, ty, (solo ? 13 : 20) * a, C5.gold, C5.core, a);
      // 청록 깃털 4장 비산
      const fk = clamp01((t - 0.30) / 0.36);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.5;
        drawPlume(p, tx + Math.cos(ang) * (8 + fk * 24), ty + Math.sin(ang) * (6 + fk * 18), ang, 7, C5.teal, C5.core, a);
      }
    }
    // F5~F6: 로아 교차 쌍검 반격 가드
    if (t >= 0.48) {
      const k = easeOut(clamp01((t - 0.48) / 0.28));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      const r = (solo ? 15 : 22) * k;
      p.line(sx - r, sy - r * 0.7, sx + r, sy + r * 0.7, C5.steel, a, 3);
      p.line(sx + r, sy - r * 0.7, sx - r, sy + r * 0.7, C5.gold, a, 3);
      p.ring(sx, sy, r * 1.05, r * 0.72, C5.crim, a * 0.85, 1.5);
    }
  }

  function renderV5Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.48 : H * 0.30;
    const sy = solo ? H * 0.80 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    const dropK = easeIn(clamp01(t / 0.30));
    p.anchor(cx, -20 + (hitY + 20) * dropK, solo ? 0.9 : 1.25, C5.out, C5.steel, C5.gold, fade);

    if (t >= 0.30) {
      const ck = easeOut(clamp01((t - 0.30) / 0.24));
      if (t < 0.36) p.star4(cx, hitY + 10, solo ? 32 : 58, C5.gold, C5.core, 1);
      // 쇠사슬 결투장 사각 프레임 전개
      const rw = (solo ? W * 0.42 : W * 0.44) * ck;
      const rh = (solo ? H * 0.22 : H * 0.19) * ck;
      const pts = [
        [cx - rw, hitY - rh], [cx + rw, hitY - rh],
        [cx + rw, hitY + rh], [cx - rw, hitY + rh],
      ];
      for (let i = 0; i < 4; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 4];
        p.line(x0, y0, x1, y1, C5.out, fade, 4);
        p.line(x0, y0, x1, y1, C5.gold, fade, 2);
      }
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            drawSkullMark(p, ex, ey - 10, 5 * ck, C5.out, C5.crim, C5.core, fade);
          });
        });
      }
      if (t >= 0.44) {
        const dk = easeOut(clamp01((t - 0.44) / 0.24));
        const r = (solo ? 18 : 26) * dk;
        p.ring(cx, sy, r, r * 0.7, C5.steel, fade, 2);
        p.ring(cx, sy, r - 3, r * 0.7 - 2, C5.gold, fade, 1.5);
      }
    }
  }

  function renderV5Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getFourTargets(W, H, solo);
    const startPt = { x: W * 0.50, y: solo ? H * 0.88 : H * 0.68 };
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 4회 초고속 지그재그 돌진 궤적 & 연속 참격!
    for (let i = 0; i < targets.length; i++) {
      const prev = i === 0 ? startPt : targets[i - 1];
      const cur = targets[i];
      const dashStart = cur.at - 0.14;
      if (t >= dashStart) {
        const dk = easeOut(clamp01((t - dashStart) / 0.14));
        const ex = prev.x + (cur.x - prev.x) * dk;
        const ey = prev.y + (cur.y - prev.y) * dk;
        const trailA = (t < cur.at + 0.35 ? 1 : Math.max(0.25, 1 - (t - cur.at - 0.35) / 0.35)) * fade;
        // 고속 지그재그 황금·진홍 잔상선
        p.line(prev.x, prev.y, ex, ey, C5.crim, trailA * 0.8, 4);
        p.line(prev.x, prev.y, ex, ey, C5.gold, trailA, 2);
        p.line(prev.x, prev.y, ex, ey, C5.core, trailA * 0.9, 1);
      }
      // 각 타격 순간 초승달 참격 (4타째는 초대형 X자 해골 피니시!)
      if (t >= cur.at) {
        const sk = clamp01((t - cur.at) / 0.28);
        const sa = (1 - sk * 0.82) * fade;
        const isLast = i === 3;
        const r = (solo ? (isLast ? 26 : 16) : (isLast ? 38 : 24)) * easeOut(Math.min(1, sk * 2.2));
        if (isLast) {
          // 4타 초대형 X자 교차 대참격 + 해골 섬광!
          if (sk < 0.22) p.rect(0, 0, W, H, C5.core, 0.28);
          p.line(cur.x - r, cur.y - r * 0.8, cur.x + r, cur.y + r * 0.8, C5.crim, sa, 6);
          p.line(cur.x + r, cur.y - r * 0.8, cur.x - r, cur.y + r * 0.8, C5.crim, sa, 6);
          p.line(cur.x - r, cur.y - r * 0.8, cur.x + r, cur.y + r * 0.8, C5.gold, sa, 3);
          p.line(cur.x + r, cur.y - r * 0.8, cur.x - r, cur.y + r * 0.8, C5.core, sa, 2);
          if (sk < 0.65) drawSkullMark(p, cur.x, cur.y, solo ? 8 : 11, C5.out, C5.core, C5.crim, sa);
        } else {
          const dir = i % 2 === 0 ? 1 : -1;
          p.arc(cur.x, cur.y, r, r * 0.72, dir > 0 ? -2.4 : -0.6, dir > 0 ? 0.5 : 2.5, C5.crim, sa, 5);
          p.arc(cur.x, cur.y, r - 2, r * 0.72 - 2, dir > 0 ? -2.2 : -0.4, dir > 0 ? 0.4 : 2.3, C5.gold, sa, 2);
          p.star4(cur.x, cur.y, (solo ? 10 : 15) * sa, C5.gold, C5.core, sa);
        }
        // 청록 깃털 비산
        drawPlume(p, cur.x + (i % 2 ? 12 : -12) * sk, cur.y - 10 * sk, i * 1.1, 6, C5.teal, C5.core, sa);
      }
    }
  }

  function renderV5Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C5.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.40 : 0.76));

    // 1. 3개의 진홍 해적 군기 부채꼴 강림
    const flags = [
      { dx: -W * 0.24, dy: 8,  at: 0.10, scale: 0.76 },
      { dx:  W * 0.22, dy: 8,  at: 0.16, scale: 0.76 },
      { dx: -W * 0.04, dy: 0,  at: 0.02, scale: 1.00 },
    ];
    flags.forEach((f) => {
      if (t < f.at) return;
      const fk = easeOut(clamp01((t - f.at) / 0.18));
      const baseY = (solo ? H * 0.82 : H * 0.64) + f.dy;
      const poleH = (solo ? H * 0.56 : H * 0.44) * f.scale;
      const topY = baseY - poleH - (1 - fk) * 60;
      p.pirateFlag(cx + f.dx, topY, poleH, (solo ? W * 0.36 : W * 0.34) * f.scale * fk, (solo ? H * 0.24 : H * 0.18) * f.scale, t, C5.out, C5.crim, C5.gold, C5.core, C5.core, fade);
    });

    // 2. 0.26~0.31: 2프레임 임팩트 + 상공 거대 해골 쌍검 문장
    if (t >= 0.26 && t < 0.31) {
      p.rect(0, 0, W, H, t < 0.285 ? C5.core : C5.gold, 0.5);
    }
    if (t >= 0.28) {
      const ek = easeOut(clamp01((t - 0.28) / 0.20));
      const ey = solo ? H * 0.26 : H * 0.22;
      const er = (solo ? 16 : 22) * ek;
      p.line(cx - er * 1.4, ey - er, cx + er * 1.4, ey + er, C5.gold, fade, 3);
      p.line(cx + er * 1.4, ey - er, cx - er * 1.4, ey + er, C5.steel, fade, 3);
      drawSkullMark(p, cx, ey, er * 0.65, C5.out, C5.gold, C5.crim, fade);
      p.star4(cx, ey - er * 0.9, 8 * ek, C5.gold, C5.core, fade);
    }

    // 3. 아군 돌격 버프 + 로아 3사브르 반격진 (0.46 ~ 0.98)
    if (t >= 0.46) {
      const bk = easeOut(clamp01((t - 0.46) / 0.22));
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
          [H * 0.68, H * 0.87].forEach((ay) => {
            p.ring(ax, ay + 6, 17 * bk, 5.5 * bk, C5.gold, fade, 1.5);
            p.line(ax - 5, ay - 6, ax, ay - 12, C5.crim, fade, 2);
            p.line(ax + 5, ay - 6, ax, ay - 12, C5.crim, fade, 2);
          });
        });
      }
      const ry = solo ? H * 0.76 : H * 0.68;
      const rad = (solo ? 20 : 30) * bk;
      p.ring(cx, ry, rad, rad * 0.68, C5.gold, fade, 1.5);
      for (let i = 0; i < 3; i++) {
        const a = t * 6.0 + (i * Math.PI * 2) / 3;
        const bx = cx + Math.cos(a) * rad;
        const by = ry + Math.sin(a) * rad * 0.68;
        p.line(bx - 6, by - 4, bx + 6, by + 4, C5.steel, fade, 3);
        p.star4(bx, by, 5, C5.gold, C5.core, fade);
      }
    }
  }

  // =========================================================================
  // 🌊 VERSION 6: 파도 가르기 대해적 (Tidal Wave Corsair)
  // =========================================================================
  const PAL_V6 = [
    { key: "core",  name: "파도 포말", hex: "#F7FFFF", role: "물거품 코어 · 섬광" },
    { key: "aqua",  name: "청록 물결", hex: "#7EF2EA", role: "파도 칼날 · 물보라" },
    { key: "teal",  name: "대해 청록", hex: "#1EB5B0", role: "해일 · 깃털" },
    { key: "blue",  name: "심해 코발트", hex: "#1C62B8", role: "파도 그림자" },
    { key: "gold",  name: "순풍 황금", hex: "#F7C548", role: "황금 순풍 · 깃발 금장" },
    { key: "crim",  name: "선장 진홍", hex: "#D63447", role: "해적 깃발 · 도발" },
    { key: "out",   name: "심해 외곽", hex: "#0B1E30", role: "선명한 외곽선" },
    { key: "bg",    name: "밤바다 남청", hex: "#08121E", role: "배경 암전" },
  ];
  const C6 = Object.fromEntries(PAL_V6.map((x) => [x.key, x.hex]));

  const V6_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 리빌드", slotCls: "basic",
      name: "「파도 가르기 · 훅 어퍼컷」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 960,
      intent: "[어택 스킬 리빌드] 금장 갈고리로 수면을 퍼 올리듯 아래에서 위로 쳐올리는 청록·황금 해수 어퍼컷! 솟구치는 물기둥과 함께 로아 주위에 파도 반격 장막 형성.",
      frameDescs: [
        "F1: 로아 발밑에서 청록 해수와 황금 순풍이 갈고리로 응축",
        "F2: 적 아래→위로 거대한 청록·순백 초승달 파도 어퍼컷 작렬!",
        "F3: 타격 지점에서 순백 물기둥과 황금 포말 방울 8개 분출",
        "F4: 물기둥이 부채꼴 물보라로 흩어지며 시전자 쪽으로 순환",
        "F5: 로아 주위에 회전하는 청록·황금 파도 장막(반격 1회) 전개",
        "F6: 물거품 반짝임을 남기며 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG ocean pirate uppercut VFX sprite sheet, 6 horizontal frames (64x64px each), 'Tide-Splitter Hook Uppercut': sweeping upward crescent tidal wave slash in turquoise (#1EB5B0), bright aqua (#7EF2EA), and golden tailwind (#F7C548), bursting an upward seafoam geyser with crisp sparkling droplets, followed by a swirling aqua-gold counter-wave ring around the caster, dynamic crisp pixel art on midnight sea background (#08121E)",
      promptKo:
        "2D 픽셀 아트 RPG 바다 해적 어퍼컷 VFX 스프라이트 시트, 가로 6프레임(64×64px), '파도 가르기 · 훅 어퍼컷': 아래에서 위로 강렬히 쳐올리는 청록(#1EB5B0)·아쿠아(#7EF2EA)·황금 순풍(#F7C548) 초승달 파도 참격과 수직 물기둥 폭발, 시전자 주위 회전 파도 반격 장막 전개, 배경(#08121E)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 해일 닻 투하」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1400,
      intent: "청록 해일을 뚫고 거대 황금·심해 닻이 낙하해 전장을 가로지르는 대파도 충격파를 일으키며 적 전체 도발 + 로아 파도 방패 갑옷(+25%).",
      frameDescs: [
        "F1: 상공 물보라 속에서 거대 황금·심해 닻 급강하",
        "F2: 닻 착지! 좌우로 갈라지는 거대한 청록 대파도 폭발",
        "F3: 전장 적 6칸 전체를 휩쓰는 아쿠아·순백 해일 충격파",
        "F4: 적 전체 위로 진홍·황금 해적 도발 표식 동시 점등",
        "F5: 닻 주변으로 황금 순풍과 청록 물방울 솟구침",
        "F6: 로아 주위에 단단한 청록·황금 파도 아치 방벽(+25%) 전개",
        "F7: 파도와 닻이 포말 디더링으로 흩어짐",
        "F8: 물거품 잔광과 함께 깔끔히 종료",
      ],
      promptEn:
        "2D pixel art RPG tidal taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Tidal Anchor Crash': giant gleaming gold-and-navy ship anchor plunging into the battlefield, splitting open twin roaring turquoise ocean waves (#1EB5B0, #7EF2EA) across enemies with crimson taunt crests and raising a solid arched aqua-gold wave shield around the captain, bold pixel art on midnight sea background (#08121E)",
      promptKo:
        "2D 픽셀 아트 RPG 해일 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '닻 내려! 해일 닻 투하': 황금·심해 닻이 중앙에 꽂히며 좌우로 갈라지는 거대 청록 대파도(#1EB5B0·#7EF2EA)와 적 도발 마크 전개, 선장 주위에 아치형 파도 방벽 전개, 배경(#08121E)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 어택 리빌드", slotCls: "s2",
      name: "「쌍룡 해일 · 4연속 파도 칼날」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1500,
      intent: "[어택 스킬 전면 초기화 & 재설계!] 대포 대신, 로아가 바다를 가르는 4줄기 거대 청록·황금 파도 칼날(Wave Blade)을 하늘에서 대각선으로 연속 내려찍어 적 4곳에 거대한 물보라 폭발과 해류 참격을 퍼붓는 장쾌한 바다 연타기!",
      frameDescs: [
        "F1: 상공에서 1번 거대 청록·황금 파도 칼날이 대각선 급강하!",
        "F2: 1번 착탄 물보라 대폭발과 동시에 2번 파도 칼날 역대각선 낙하!",
        "F3: 2번 착탄 해수 스프레이 폭발! 3번 황금·아쿠아 파도 칼날 하강!",
        "F4: 3번 적 중앙 직격! 순백 포말 십자 파열 & 4번 대파도 칼날 투하!",
        "F5: 4번 보스 직격! 가장 거대한 청록·진홍·황금 쌍룡 파도 피니시!",
        "F6: 4개 타격 지점에서 부채꼴 해수 물보라와 포말 링 동시 확산",
        "F7: 황금 순풍과 청록 물방울이 전장 전체를 시원하게 훑고 지나감",
        "F8: 반짝이는 물거품만 남기고 상쾌하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG multi-hit water-blade VFX sprite sheet, 8 horizontal frames (96x96px each), 'Twin-Tide Four Wave-Blades': four colossal curved turquoise-and-gold tidal wave blades (#1EB5B0, #7EF2EA, #F7C548) cleaving diagonally down from the sky onto four staggered enemy targets in rapid succession, each strike erupting fan-shaped pure-white seafoam sprays, concentric splash rings, and crisp crimson-gold impact stars, exhilarating anime pixel art on dark sea background (#08121E)",
      promptKo:
        "2D 픽셀 아트 RPG 4연타 파도 칼날 VFX 스프라이트 시트, 가로 8프레임(96×96px), '쌍룡 해일 · 4연속 파도 칼날': 하늘에서 대각선으로 내리꽂히는 4줄기 거대 청록·아쿠아·황금 파도 칼날(#1EB5B0·#7EF2EA·#F7C548)이 4곳을 연속 강타, 착탄마다 부채꼴 순백 물보라 폭발과 동심원 파문·진홍 황금 임팩트 별빛 연쇄, 배경(#08121E)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v6 대해일 선장", slotCls: "ult",
      name: "「해적 깃발 · 대해일의 대선장」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3300,
      intent: "거대한 청록·순백 대파도(Tsunami Crest)가 전장 중앙에서 솟구치며 그 정상에 진홍·황금 해적 깃발이 꽂히고, 황금 순풍과 바다 거품이 아군 전체를 감싸 공·방 +15% + 로아 3개의 회전 파도 칼날 반격진!",
      frameDescs: [
        "F1: 전장 좌우에서 거대한 청록 해일이 중앙으로 밀려듦",
        "F2: 좌우 파도가 부딪히며 중앙에 거대한 순백·아쿠아 대파도 봉우리 형성",
        "F3: 2프레임 포말·황금 임팩트! 대파도 정상에 진홍·황금 해적 깃발 꽂힘!",
        "F4: 진홍 해적 깃발이 황금 순풍을 받아 웅장하게 펼쳐짐",
        "F5: 깃발 좌우로 황금 바람 리본과 청록 파도 스프레이가 크게 아치를 그림",
        "F6: 아군 6칸 위로 청록·황금 순풍 버프 링(공·방 +15%) 일제 점등",
        "F7: 로아 주위에 3개의 회전 초승달 파도 칼날(반격 3회) 전개",
        "F8: 대파도 정상·진홍 깃발·황금 순풍·3파도 칼날 완벽 합주",
        "F9: 청록 물방울과 황금 불티 30개가 전장 전체에 반짝이며 비상",
        "F10: 깃발에서 아군을 향한 황금 순풍 파동 2차 확산",
        "F11: 대파도와 깃발이 Bayer 디더링으로 포말 승화",
        "F12: 물거품 별빛 몇 점 남기고 청량하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG tsunami pirate ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Grand Tsunami & Crimson Captain Flag': towering turquoise-and-white curling ocean wave crest (#1EB5B0, #7EF2EA, #F7FFFF) rising dramatically center stage with a 2-frame seafoam flash as a majestic crimson-and-gold pirate banner (#D63447, #F7C548) plants atop the wave peak, sweeping golden tailwind arcs across allies for attack-defense buff while three crescent water-blades orbit the captain, exhilarating pixel art on midnight sea background (#08121E)",
      promptKo:
        "2D 픽셀 아트 RPG 대파도 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '해적 깃발 · 대해일의 대선장': 중앙에서 솟구치는 거대한 청록·순백 대파도(#1EB5B0·#7EF2EA) 정상에 2프레임 포말 섬광과 함께 진홍·황금 해적 깃발(#D63447·#F7C548) 강림, 황금 순풍 아치가 아군 전체 공·방 상승 버프, 선장 주위 3개의 초승달 파도 칼날 반격진, 배경(#08121E)",
    },
  };

  function renderV6Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.34 : W * 0.50;
    const sy = solo ? H * 0.76 : H * 0.68;
    const tx = solo ? W * 0.56 : W * 0.50;
    const ty = solo ? H * 0.42 : H * 0.35;

    // 아래→위 파도 어퍼컷!
    if (t < 0.62) {
      const k = easeOut(clamp01(t / 0.36));
      const a = t < 0.40 ? 1 : 1 - (t - 0.40) / 0.22;
      const r = solo ? 22 : 30;
      const a0 = Math.PI * 0.65;
      const a1 = a0 - k * Math.PI * 1.25;
      p.arc(tx, ty + 6, r, r * 1.15, a1, a0, C6.blue, a, 7);
      p.arc(tx, ty + 6, r, r * 1.15, a1, a0, C6.teal, a, 5);
      p.arc(tx, ty + 6, r - 2, r * 1.15 - 2, a1, a0 - 0.2, C6.aqua, a, 3);
      p.arc(tx, ty + 6, r - 4, r * 1.15 - 4, a1, Math.min(a0, a1 + 0.55), C6.core, a, 2);
      if (t >= 0.20) {
        const sk = clamp01((t - 0.20) / 0.40);
        // 수직 물기둥 + 황금 포말
        p.rect(tx - 4, ty - 18 * sk, 8, 22 * sk, C6.aqua, a * 0.65);
        p.star4(tx, ty - 6, (solo ? 10 : 16) * a, C6.gold, C6.core, a);
        for (let i = 0; i < 6; i++) {
          const dx = ((i - 2.5) * 8) * sk;
          const dy = -12 - sk * 16 + (i % 2) * 6;
          p.circle(tx + dx, ty + dy, 2, i % 2 ? C6.core : C6.gold, a);
        }
      }
    }
    if (t >= 0.46) {
      const k = easeOut(clamp01((t - 0.46) / 0.30));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      const r = (solo ? 16 : 24) * k;
      p.ring(sx, sy, r, r * 0.66, C6.teal, a, 2);
      p.ring(sx, sy, r * 0.76, r * 0.48, C6.gold, a, 1.5);
    }
  }

  function renderV6Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.52 : H * 0.32;
    const sy = solo ? H * 0.80 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    const dropK = easeIn(clamp01(t / 0.30));
    p.anchor(cx, -20 + (hitY + 20) * dropK, solo ? 0.90 : 1.25, C6.out, C6.blue, C6.gold, fade);

    if (t >= 0.30) {
      const wk = easeOut(clamp01((t - 0.30) / 0.34));
      // 좌우로 쫙 갈라지는 쌍룡 대파도!
      [-1, 1].forEach((side) => {
        const rx = (solo ? 18 : 28) + wk * (solo ? 26 : 54);
        const cxW = cx + side * rx * 0.48;
        p.arc(cxW, hitY + 14, rx * 0.52, (solo ? 16 : 26) * wk, Math.PI, Math.PI * 2, C6.teal, fade * 0.9, 5);
        p.arc(cxW, hitY + 12, rx * 0.48, (solo ? 14 : 23) * wk, Math.PI, Math.PI * 2, C6.aqua, fade, 2);
      });
      if (!solo && t >= 0.40) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            p.diamond(ex, ey - 10, 6, C6.crim, fade);
            p.star4(ex, ey - 10, 5, C6.gold, C6.core, fade);
          });
        });
      }
      if (t >= 0.44) {
        const dk = easeOut(clamp01((t - 0.44) / 0.24));
        const r = (solo ? 19 : 28) * dk;
        p.arc(cx, sy + 6, r, r * 0.9, Math.PI, Math.PI * 2, C6.teal, fade, 4);
        p.arc(cx, sy + 6, r - 2, r * 0.9 - 2, Math.PI, Math.PI * 2, C6.gold, fade, 2);
      }
    }
  }

  function renderV6Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getFourTargets(W, H, solo);
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    targets.forEach((tg, i) => {
      const start = tg.at - 0.14;
      const side = i % 2 === 0 ? -1 : 1;
      const isLast = i === 3;
      // 1. 하늘에서 대각선으로 내리꽂히는 거대 파도 칼날!
      if (t >= start && t < tg.at + 0.18) {
        const k = easeIn(clamp01((t - start) / 0.14));
        const a = (t < tg.at ? 1 : 1 - (t - tg.at) / 0.18) * fade;
        const sx = tg.x + side * (solo ? 34 : 52);
        const sy = Math.max(0, tg.y - (solo ? 42 : 68));
        const ex = sx + (tg.x - sx) * k;
        const ey = sy + (tg.y - sy) * k;
        const th = isLast ? 9 : 6;
        p.line(sx, sy, ex, ey, C6.blue, a * 0.85, th + 2);
        p.line(sx, sy, ex, ey, C6.teal, a, th);
        p.line(sx, sy, ex, ey, C6.aqua, a, Math.max(2, th - 3));
        p.line((sx + ex) / 2, (sy + ey) / 2, ex, ey, isLast ? C6.gold : C6.core, a, 2);
      }
      // 2. 착탄 부채꼴 해수 물보라 대폭발!
      if (t >= tg.at) {
        const bk = clamp01((t - tg.at) / 0.30);
        const ba = (1 - bk * 0.85) * fade;
        const R = (solo ? (isLast ? 24 : 16) : (isLast ? 36 : 24)) * easeOut(bk);
        p.ring(tg.x, tg.y + 4, R, R * 0.42, C6.teal, ba, 2);
        p.ring(tg.x, tg.y + 4, R * 0.72, R * 0.30, C6.aqua, ba, 1.5);
        // 부채꼴 물기둥 스프레이 5줄기
        for (let f = -2; f <= 2; f++) {
          const ang = -Math.PI * 0.5 + f * 0.32;
          const len = R * (1.0 - Math.abs(f) * 0.16);
          p.line(tg.x, tg.y, tg.x + Math.cos(ang) * len, tg.y + Math.sin(ang) * len, f === 0 ? C6.core : C6.aqua, ba, isLast ? 3 : 2);
        }
        p.star4(tg.x, tg.y, (isLast ? (solo ? 16 : 24) : (solo ? 10 : 15)) * ba, isLast ? C6.crim : C6.gold, C6.core, ba);
      }
    });
  }

  function renderV6Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C6.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.76));

    // 1. 중앙 거대 청록 대파도 봉우리 솟구침
    const wk = easeOut(clamp01(t / 0.28));
    const waveBaseY = solo ? H * 0.82 : H * 0.68;
    const waveH = (solo ? H * 0.44 : H * 0.34) * wk;
    for (let y = 0; y < waveH; y += 2) {
      const u = y / Math.max(1, waveH); // 0(정상) ~ 1(바닥)
      const hw = (solo ? W * 0.46 : W * 0.48) * Math.pow(u, 0.58) * wk;
      const yy = waveBaseY - waveH + y;
      p.rect(cx - hw, yy, hw * 2, 2, u < 0.18 ? C6.core : u < 0.48 ? C6.aqua : u < 0.78 ? C6.teal : C6.blue, 0.82 * fade);
    }

    // 2. 0.26~0.31: 대파도 정상 임팩트 + 진홍·황금 해적 깃발 꽂힘!
    if (t >= 0.26 && t < 0.31) {
      p.rect(0, 0, W, H, t < 0.285 ? C6.core : C6.aqua, 0.48);
      p.star4(cx, waveBaseY - waveH, solo ? 48 : 90, C6.gold, C6.core, 1);
    }
    if (t >= 0.24) {
      const fk = easeOut(clamp01((t - 0.24) / 0.20));
      const poleH = (solo ? H * 0.52 : H * 0.40) * fk;
      const topY = waveBaseY - waveH * 0.65 - poleH * 0.6;
      p.pirateFlag(cx - 8, topY, poleH, (solo ? W * 0.42 : W * 0.40) * fk, solo ? H * 0.26 : H * 0.20, t, C6.out, C6.crim, C6.gold, C6.core, C6.core, fade);
    }

    // 3. 황금 순풍 아치 + 아군 버프 + 로아 3파도 칼날 반격진
    if (t >= 0.42) {
      const bk = easeOut(clamp01((t - 0.42) / 0.24));
      p.arc(cx, waveBaseY - 12, W * 0.46 * bk, (solo ? 26 : 38) * bk, Math.PI * 1.05, Math.PI * 1.95, C6.gold, fade * 0.9, 3);
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
          [H * 0.68, H * 0.87].forEach((ay) => {
            p.ring(ax, ay + 6, 17 * bk, 5.5 * bk, C6.aqua, fade, 1.5);
            p.star4(ax, ay - 12 * bk, 5 * bk, C6.gold, C6.core, fade);
          });
        });
      }
      const ry = solo ? H * 0.76 : H * 0.68;
      const rad = (solo ? 20 : 30) * bk;
      p.ring(cx, ry, rad, rad * 0.68, C6.aqua, fade, 1.5);
      for (let i = 0; i < 3; i++) {
        const a = t * 5.6 + (i * Math.PI * 2) / 3;
        const bx = cx + Math.cos(a) * rad;
        const by = ry + Math.sin(a) * rad * 0.68;
        p.arc(bx, by, 7, 7, a, a + 1.8, C6.core, fade, 3);
        p.star4(bx, by, 5, C6.gold, C6.core, fade);
      }
    }
  }

  // =========================================================================
  // 🔫 VERSION 7: 플린트락 건슬링어 선장 (Twin Flintlock Dead-Eye Captain)
  // =========================================================================
  const PAL_V7 = [
    { key: "core",  name: "화약 순백", hex: "#FFFDF0", role: "총구 섬광 · 관통 코어" },
    { key: "gold",  name: "탄피 황금", hex: "#FFD252", role: "관통 탄환 · 조준경" },
    { key: "fire",  name: "화약 주황", hex: "#FF7B2E", role: "화약 폭발 · 불티" },
    { key: "crim",  name: "데드아이 진홍", hex: "#E63244", role: "해골 조준경 · 깃발" },
    { key: "smoke", name: "포연 회청", hex: "#687899", role: "총구 화약 연기" },
    { key: "teal",  name: "깃털 청록", hex: "#3CC8BE", role: "청록 스파크" },
    { key: "out",   name: "총신 먹흑", hex: "#14141F", role: "선명한 외곽선" },
    { key: "bg",    name: "결투 밤하늘", hex: "#0B0C16", role: "배경 암전" },
  ];
  const C7 = Object.fromEntries(PAL_V7.map((x) => [x.key, x.hex]));

  const V7_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 리빌드", slotCls: "basic",
      name: "「플린트락 퀵드로우」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 920,
      intent: "[어택 스킬 리빌드] 해적 선장의 로망 플린트락 권총을 번개처럼 뽑아 영거리 발포! 별빛 총구 섬광과 황금 관통탄이 적을 꿰뚫고 탄피가 튕기며 로아 주위 황금 조준경 반격 태세!",
      frameDescs: [
        "F1: 로아 위치에서 별빛 머즐 플래시(총구 화염) 번쩍 폭발!",
        "F2: 황금·순백 초고속 플린트락 관통탄이 적을 일직선으로 꿰뚫음",
        "F3: 적 피격 지점에 화약 주황 폭발 & 진홍 스파크 사방 비산",
        "F4: 총구에서 피어오르는 화약 연기와 튕겨 나가는 황금 탄피 3개",
        "F5: 로아 주위에 정밀한 황금 십자 조준선(반격 1회) 회전 점등",
        "F6: 화약 불씨가 흩어지며 스타일리시하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG pirate gunslinger attack VFX sprite sheet, 6 horizontal frames (64x64px each), 'Flintlock Quickdraw Shot': explosive star-shaped muzzle flash (#FFFDF0, #FFD252) firing a razor-fast golden bullet tracer straight into the target, bursting fiery gunpowder sparks (#FF7B2E, #E63244) with swirling grey-blue gunsmoke puffs (#687899), followed by a crisp spinning golden crosshair counter-ready ring around the shooter, stylish crisp pixel art on dark duel background (#0B0C16)",
      promptKo:
        "2D 픽셀 아트 RPG 해적 건슬링어 기본공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), '플린트락 퀵드로우': 별빛 총구 화염(#FFFDF0·#FFD252)과 함께 황금 관통 탄환이 적을 직선 관통, 화약 폭발(#FF7B2E·#E63244)과 총구 연기 구름(#687899), 시전자 주위에 회전하는 황금 조준경 반격 태세 전개, 배경(#0B0C16)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 화약통 폭발 도발」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1400,
      intent: "거대 닻이 전장 중앙 화약통을 내리찍어 강력한 화약 폭풍으로 적 전체의 시선을 끌고(도발), 로아 주위에 강철·황금 포대 장갑 방패(+25%) 전개.",
      frameDescs: [
        "F1: 전장 중앙으로 거대 흑철·황금 닻 수직 낙하",
        "F2: 닻 착지와 동시에 화약 폭풍 대폭발! 순백·주황 충격파",
        "F3: 화약 연기와 진홍 불꽃 링이 적 6칸 전체로 급속 확산",
        "F4: 적 전체 위로 진홍 조준경 도발 마크 일제히 점등",
        "F5: 화약 불티 16개가 전장을 뜨겁게 가로지름",
        "F6: 로아 앞에 6각 장갑 포대 방패(+25%) 칼각 전개",
        "F7: 화약 연기와 닻이 디더링으로 걷힘",
        "F8: 황금 방어 오라만 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG gunpowder pirate taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Powder-Keg Anchor Blast': giant ship anchor slamming onto gunpowder kegs center stage, triggering a punchy orange-crimson blast wave (#FF7B2E, #E63244) with billowy pixel smoke clouds that stamps crimson crosshair taunt marks across all enemies, and raising a reinforced golden-steel bulwark shield around the captain, crisp action pixel art on dark background (#0B0C14)",
      promptKo:
        "2D 픽셀 아트 RPG 화약 해적 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '닻 내려! 화약통 폭발 도발': 거대 닻이 화약통을 내리찍어 화약 주황·진홍 폭발 충격파(#FF7B2E·#E63244)와 포연 확산, 적 전체에 진홍 조준경 도발 마크, 선장 앞에 황금·강철 포대 장갑 방패 전개, 배경(#0B0C14)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 어택 리빌드", slotCls: "s2",
      name: "「선장의 룰렛 · 4연 데드아이 속사」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1520,
      intent: "[어택 스킬 전면 초기화 & 재설계!] 적 4곳에 진홍·황금 해골 조준경(Dead-Eye Lock-on)이 틱-틱-틱-틱 순차 록온된 뒤, 로아의 쌍 플린트락에서 4발의 초고속 황금 관통탄이 연달아 꽂히며 연쇄 화약 폭발을 터뜨리는 극강의 건슬링어 속사기!",
      frameDescs: [
        "F1: [록온 1·2] 적 1·2번 위치에 진홍 원형 조준경이 딱! 딱! 수축 고정",
        "F2: [록온 3·4] 적 3·4번 위치까지 총 4개 데드아이 조준경 전원 록온 완료!",
        "F3: [발포 1] 로아 머즐 플래시! 1번 조준경 정중앙 황금 관통탄 직격 폭발!",
        "F4: [발포 2] 2번 조준경 직격! 화약 주황 스타버스트 & 총구 연기",
        "F5: [발포 3] 3번 조준경 직격! 순백 관통선 & 진홍 화염 폭발",
        "F6: [발포 4] 4번 보스 조준경 피니시 직격! 초대형 십자 화약 폭발!",
        "F7: 4개의 관통 탄도 잔광과 화약 연기 구름이 전장을 가득 채움",
        "F8: 붉은 불티와 탄피가 떨어지며 쿨하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG gunslinger Dead-Eye 4-hit rapid-fire VFX sprite sheet, 8 horizontal frames (96x96px each), 'Captain's Roulette 4-Shot Dead-Eye': [F1-F2] four shrinking crimson-and-gold circular sniper reticles locking sequentially onto four staggered targets with sharp crisp glint; [F3-F6] rapid-fire blazing twin-flintlock muzzle flashes launching four piercing golden-white bullet beams straight through every locked reticle, triggering four explosive orange-crimson gunpowder bursts with smoke puffs and sparks, stylish high-contrast pixel art on dark duel background (#0B0C16)",
      promptKo:
        "2D 픽셀 아트 RPG 건슬링어 데드아이 4연타 VFX 스프라이트 시트, 가로 8프레임(96×96px), '선장의 룰렛 · 4연 데드아이 속사': [F1~F2] 적 4곳에 진홍·황금 원형 조준경이 순차 수축 록온, [F3~F6] 쌍 플린트락 머즐 플래시에서 4발의 초고속 황금·순백 관통탄이 모든 조준경을 정밀 관통하며 4연속 화약 주황·진홍 폭발과 포연 구름을 터뜨리는 스타일리시 건액션 도트, 배경(#0B0C16)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v7 올 파이어", slotCls: "ult",
      name: "「해적 깃발 · 전 포문 예포 개방」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3300,
      intent: "거대한 진홍·황금 해적 깃발이 꽂히는 순간, 화면 하단 6개의 황금 포문이 하늘로 축포(예포)를 일제 발사! 밤하늘에서 터진 황금 불꽃 비가 아군 전체(공·방 +15%)를 감싸고, 로아 주위에 3발 장전 황금 리볼버 반격 링 회전!",
      frameDescs: [
        "F1: 밤하늘 중앙에 진홍·황금 대깃발 깃대가 힘차게 꽂힘",
        "F2: 깃발이 펼쳐지며 화면 하단 좌우 6개 황금 포문 점등",
        "F3: 6개 포문에서 하늘을 향해 황금 예포 6발 일제 발사!",
        "F4: 2프레임 화약 순백·황금 임팩트! 밤하늘에서 예포 동시 대폭발!",
        "F5: 하늘에서 쏟아지는 화려한 황금·진홍·청록 불꽃 비와 포연",
        "F6: 불꽃 축복이 아군 6칸으로 쏟아지며 공·방 +15% 버프 링 점등",
        "F7: 로아 주위에 3발의 황금 탄환이 장전된 회전 반격 리볼버 실린더 전개",
        "F8: 펄럭이는 해적 깃발 · 밤하늘 불꽃 비 · 3발 장전 반격 링 절정!",
        "F9: 하단 포문에서 2차 소형 불꽃 스파크가 솟아오름",
        "F10: 전장 전체에 황금 불티 28개와 청록 깃털이 흩날림",
        "F11: 깃발과 불꽃이 Bayer 디더링으로 밤하늘에 승화",
        "F12: 로아의 3발 반격 링만 반짝이며 쿨하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG pirate salute ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Hoist the Flag! Full Broadside Salute': grand crimson-and-gold pirate banner planting center stage while six golden cannon muzzles along the bottom fire a synchronized volley skyward, detonating in a 2-frame white-gold flash into celebratory golden, crimson, and teal firework showers raining buff energy onto allies, plus a spinning triple-loaded golden revolver-chamber counter aura around the captain, festive bold pixel art on dark night background (#0B0C16)",
      promptKo:
        "2D 픽셀 아트 RPG 예포 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '해적 깃발 · 전 포문 예포 개방': 중앙에 진홍·황금 해적 깃발이 꽂히며 하단 6개 황금 포문이 하늘로 축포 일제 발사, 2프레임 순백·황금 임팩트 후 밤하늘에서 황금·진홍·청록 불꽃 비가 아군 전체에 공·방 버프로 쏟아지고, 선장 주위에 3발 장전 황금 리볼버 반격 링 회전, 배경(#0B0C16)",
    },
  };

  function renderV7Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.24 : W * 0.50;
    const sy = solo ? H * 0.76 : H * 0.68;
    const tx = solo ? W * 0.74 : W * 0.50;
    const ty = solo ? H * 0.28 : H * 0.35;

    // F1~F3: 플린트락 머즐 플래시 + 초고속 관통탄 + 화약 폭발
    if (t < 0.56) {
      const k = easeOut(clamp01(t / 0.18));
      const a = t < 0.34 ? 1 : 1 - (t - 0.34) / 0.22;
      // 총구 섬광
      if (t < 0.26) p.star4(sx, sy - 6, solo ? 12 : 18, C7.gold, C7.core, 1 - t / 0.26);
      const ex = sx + (tx - sx) * k;
      const ey = (sy - 6) + (ty - (sy - 6)) * k;
      p.line(sx, sy - 6, ex, ey, C7.fire, a * 0.85, 4);
      p.line(sx, sy - 6, ex, ey, C7.gold, a, 2);
      p.line((sx + ex) / 2, (sy - 6 + ey) / 2, ex, ey, C7.core, a, 1);
      if (k > 0.8) {
        const bk = clamp01((t - 0.16) / 0.38);
        p.cannonBoom(tx, ty, bk, solo ? 13 : 20, C7.smoke, C7.crim, C7.fire, C7.core, 1);
      }
    }
    // F4~F6: 로아 황금 십자 조준경 반격 태세
    if (t >= 0.45) {
      const k = easeOut(clamp01((t - 0.45) / 0.28));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      const r = (solo ? 15 : 22) * k;
      p.ring(sx, sy, r, r, C7.gold, a, 1.5);
      p.line(sx - r - 4, sy, sx - r + 4, sy, C7.crim, a, 2);
      p.line(sx + r - 4, sy, sx + r + 4, sy, C7.crim, a, 2);
      p.line(sx, sy - r - 4, sx, sy - r + 4, C7.crim, a, 2);
      p.line(sx, sy + r - 4, sx, sy + r + 4, C7.crim, a, 2);
    }
  }

  function renderV7Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.50 : H * 0.32;
    const sy = solo ? H * 0.80 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    const dropK = easeIn(clamp01(t / 0.30));
    p.anchor(cx, -20 + (hitY + 20) * dropK, solo ? 0.90 : 1.25, C7.out, C7.smoke, C7.gold, fade);

    if (t >= 0.30) {
      const bk = clamp01((t - 0.30) / 0.42);
      p.cannonBoom(cx, hitY + 10, bk, solo ? 26 : 42, C7.smoke, C7.crim, C7.fire, C7.core, fade);
      if (!solo && t >= 0.40) {
        const rk = easeOut(clamp01((t - 0.40) / 0.16));
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            p.ring(ex, ey, 11 * rk, 11 * rk, C7.crim, fade, 1.5);
            p.line(ex - 14 * rk, ey, ex + 14 * rk, ey, C7.gold, fade * 0.7, 1);
            p.line(ex, ey - 14 * rk, ex, ey + 14 * rk, C7.gold, fade * 0.7, 1);
          });
        });
      }
      if (t >= 0.44) {
        const dk = easeOut(clamp01((t - 0.44) / 0.22));
        const r = (solo ? 18 : 26) * dk;
        p.diamond(cx, sy, r + 2, C7.out, fade);
        p.diamond(cx, sy, r, C7.gold, fade);
        p.ring(cx, sy, r * 0.78, r * 0.78, C7.smoke, fade, 1.5);
      }
    }
  }

  function renderV7Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getFourTargets(W, H, solo);
    const sx = W * 0.50;
    const sy = solo ? H * 0.88 : H * 0.68;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;

    // [전반 0.00 ~ 각 발사 시점]: 적 4곳에 진홍 데드아이 조준경 순차 수축 록온!
    targets.forEach((tg, i) => {
      const lockAt = i * 0.06;
      const fireAt = 0.32 + i * 0.13; // 0.32, 0.45, 0.58, 0.71
      if (t >= lockAt && t < fireAt + 0.08) {
        const lk = easeOut(clamp01((t - lockAt) / 0.12));
        const rr = (solo ? 16 : 24) * (1.7 - lk * 0.7);
        const col = t >= fireAt - 0.05 ? C7.core : C7.crim;
        p.ring(tg.x, tg.y, rr, rr, col, fade, 1.5);
        p.line(tg.x - rr - 3, tg.y, tg.x - rr + 4, tg.y, C7.gold, fade, 2);
        p.line(tg.x + rr - 4, tg.y, tg.x + rr + 3, tg.y, C7.gold, fade, 2);
        p.line(tg.x, tg.y - rr - 3, tg.x, tg.y - rr + 4, C7.gold, fade, 2);
        p.line(tg.x, tg.y + rr - 4, tg.x, tg.y + rr + 3, C7.gold, fade, 2);
      }
      // [후반]: 쌍 플린트락 초고속 관통탄 직격 + 연쇄 화약 폭발!
      if (t >= fireAt && t < fireAt + 0.16) {
        const ba = 1 - (t - fireAt) / 0.16;
        const ox = sx + (i % 2 === 0 ? -12 : 12);
        p.star4(ox, sy - 6, solo ? 10 : 16, C7.gold, C7.core, ba);
        p.line(ox, sy - 6, tg.x, tg.y, C7.fire, ba * 0.85, 4);
        p.line(ox, sy - 6, tg.x, tg.y, C7.gold, ba, 2);
        p.line(ox, sy - 6, tg.x, tg.y, C7.core, ba, 1);
      }
      if (t >= fireAt) {
        const bk = clamp01((t - fireAt) / 0.26);
        const isLast = i === 3;
        p.cannonBoom(tg.x, tg.y, bk, solo ? (isLast ? 19 : 13) : (isLast ? 28 : 20), C7.smoke, C7.crim, C7.fire, C7.core, fade);
        if (isLast && bk < 0.45) {
          const cr = (solo ? 18 : 28) * easeOut(bk * 2.2);
          p.line(tg.x - cr, tg.y, tg.x + cr, tg.y, C7.core, 1 - bk * 2, 2);
          p.line(tg.x, tg.y - cr, tg.x, tg.y + cr, C7.gold, 1 - bk * 2, 2);
        }
      }
    });
  }

  function renderV7Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C7.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.76));

    // 1. 중앙 대깃발 꽂힘
    const fk = easeOut(clamp01(t / 0.22));
    const baseY = solo ? H * 0.80 : H * 0.64;
    const poleH = (solo ? H * 0.56 : H * 0.44) * fk;
    p.pirateFlag(cx - 8, baseY - poleH, poleH, (solo ? W * 0.42 : W * 0.40) * fk, solo ? H * 0.26 : H * 0.20, t, C7.out, C7.crim, C7.gold, C7.core, C7.core, fade);

    // 2. 하단 6개 포문에서 하늘로 예포 6발 일제 발사! (0.14 ~ 0.34)
    const muzzles = [0.14, 0.28, 0.42, 0.58, 0.72, 0.86].map((u) => W * u);
    if (t >= 0.14 && t < 0.36) {
      const sk = easeOut(clamp01((t - 0.14) / 0.18));
      const sa = t < 0.28 ? 1 : 1 - (t - 0.28) / 0.08;
      muzzles.forEach((mx) => {
        const my = H * 0.94;
        const ey = my - (H * 0.72) * sk;
        p.star4(mx, my - 4, 8, C7.fire, C7.core, sa);
        p.line(mx, my, mx, ey, C7.gold, sa, 3);
        p.line(mx, my, mx, ey, C7.core, sa, 1);
      });
    }

    // 3. 0.30~0.35: 하늘 예포 대폭발 2프레임 임팩트!
    if (t >= 0.30 && t < 0.35) {
      p.rect(0, 0, W, H, t < 0.325 ? C7.core : C7.gold, 0.5);
    }

    // 4. 하늘 불꽃 비 + 아군 버프 + 로아 3발 리볼버 반격 링 (0.34 ~ 0.98)
    if (t >= 0.34) {
      const rk = clamp01((t - 0.34) / 0.66);
      // 상단 3개 불꽃 스타버스트
      if (rk < 0.45) {
        const bk = rk / 0.45;
        const ba = 1 - bk;
        [[W * 0.24, H * 0.22], [W * 0.50, H * 0.14], [W * 0.76, H * 0.22]].forEach(([bx, by], idx) => {
          const R = (solo ? 18 : 28) * easeOut(bk);
          for (let j = 0; j < 8; j++) {
            const ang = (j / 8) * Math.PI * 2;
            p.line(bx, by, bx + Math.cos(ang) * R, by + Math.sin(ang) * R, idx === 1 ? C7.gold : j % 2 ? C7.crim : C7.teal, ba, 2);
          }
        });
      }
      // 떨어지는 황금 불꽃 비 28개
      for (let i = 0; i < (solo ? 18 : 28); i++) {
        const px0 = ((i * 37 + 9) % 94 + 3) / 100 * W;
        const py0 = (((i * 23 + 5) % 100) / 100 + rk * (0.75 + (i % 3) * 0.2)) % 1.05 * H;
        p.px(px0, py0, i % 4 === 0 ? C7.teal : i % 2 === 0 ? C7.gold : C7.core, fade);
        p.px(px0, py0 - 2, C7.fire, fade * 0.6);
      }
      if (t >= 0.46) {
        const bk = easeOut(clamp01((t - 0.46) / 0.22));
        if (!solo) {
          [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
            [H * 0.68, H * 0.87].forEach((ay) => {
              p.ring(ax, ay + 6, 17 * bk, 5.5 * bk, C7.gold, fade, 1.5);
              p.star4(ax, ay - 12 * bk, 5 * bk, C7.fire, C7.core, fade);
            });
          });
        }
        // 로아 3발 장전 리볼버 반격 실린더 링
        const ry = solo ? H * 0.76 : H * 0.68;
        const rad = (solo ? 20 : 29) * bk;
        p.ring(cx, ry, rad, rad * 0.72, C7.gold, fade, 2);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.8 + (i * Math.PI * 2) / 3;
          const bx = cx + Math.cos(a) * rad;
          const by = ry + Math.sin(a) * rad * 0.72;
          p.circle(bx, by, 4, C7.crim, fade);
          p.circle(bx, by, 2.2, C7.core, fade);
        }
      }
    }
  }

  // =========================================================================
  // 🧭 VERSION 8: 대항해 보물지도 & 천공 선단 (Grand Chart & X-Marks Bombard)
  // =========================================================================
  const PAL_V8 = [
    { key: "core",  name: "항성 순백", hex: "#FFFDF5", role: "코어 광선 · 별빛" },
    { key: "gold",  name: "대항해 황금", hex: "#F7C948", role: "항해도 · 나침반 · 포격" },
    { key: "sun",   name: "태양 주황", hex: "#F58231", role: "폭격 화염" },
    { key: "crim",  name: "X마크 진홍", hex: "#E02F47", role: "보물지도 X표식 · 깃발" },
    { key: "aqua",  name: "깃털 아쿠아", hex: "#7AECE6", role: "청백 깃털 · 하늘바다" },
    { key: "navy",  name: "항해도 남청", hex: "#284B8C", role: "항로 · 바다 위도선" },
    { key: "out",   name: "심해 먹흑", hex: "#121424", role: "선명한 외곽선" },
    { key: "bg",    name: "별바다 밤하늘", hex: "#0A0D1A", role: "배경 암전" },
  ];
  const C8 = Object.fromEntries(PAL_V8.map((x) => [x.key, x.hex]));

  const V8_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · 리빌드", slotCls: "basic",
      name: "「트리콘 깃털 일섬」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 960,
      intent: "[어택 스킬 리빌드] 로아의 삼각모에 꽂힌 청·백 깃털이 바람에 흩날리며 황금·진홍 V자 트윈 슬래시로 적을 베고, 로아 앞에 미니 황금 항해 나침반(반격 1회) 전개!",
      frameDescs: [
        "F1: 로아 주위에서 청·백 삼각모 깃털 6장이 황금 순풍을 타고 비상",
        "F2: 적을 향해 진홍·황금 V자 트윈 갈고리 일섬 동시 작렬!",
        "F3: V자 교차점에 순백 별빛 섬광과 청백 깃털 폭풍 비산",
        "F4: 황금 순풍이 원호를 그리며 로아 앞으로 회귀",
        "F5: 로아 앞에 회전하는 4방위 황금 나침반 반격 방패 점등",
        "F6: 마지막 깃털 2장이 사뿐히 흩어지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG pirate captain wind-feather slash VFX sprite sheet, 6 horizontal frames (64x64px each), 'Tricorne Plume Twin-Slash': fluttering turquoise and white pirate hat feathers (#7AECE6, #FFFDF5) swirling into a sharp V-shaped crimson (#E02F47) and gold (#F7C948) twin slash with bright starburst flash, followed by a spinning 4-point golden nautical compass counter emblem over the caster, stylish crisp pixel art on starry navy background (#0A0D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 해적 선장 깃털 검기 VFX 스프라이트 시트, 가로 6프레임(64×64px), '트리콘 깃털 일섬': 삼각모의 청·백 깃털(#7AECE6·#FFFDF5)이 흩날리며 진홍(#E02F47)·황금(#F7C948) V자 트윈 일섬과 별빛 폭발, 시전자 앞에 회전 4방위 황금 나침반 반격 방패 점등, 배경(#0A0D1A)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 천공 함대 대닻」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1420,
      intent: "황금 항해 광선을 두른 초대형 대닻이 하늘에서 수직 강림해 항해도 원형 결계를 펼치며 적 전체 도발 + 로아 황금 조타륜 방패(+25%) 전개.",
      frameDescs: [
        "F1: 하늘에서 황금 광선 기둥이 내려오며 초대형 대닻 실루엣 출현",
        "F2: 대닻이 중앙에 쾅! 착지하며 순백·황금 십자 충격파",
        "F3: 바닥에 거대한 남청·황금 항해도 위도·경도 원형 격자 전개",
        "F4: 적 6칸 위로 붉은 보물지도 X 도발 표식 동시 각인",
        "F5: 청·백 깃털과 황금 별빛이 전장 전체로 확산",
        "F6: 로아 앞에 8살 황금 조타륜 방패(+25%) 전개",
        "F7: 항해도와 대닻이 디더링으로 승화",
        "F8: 황금 나침반 빛만 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG grand-voyage pirate taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Sky-Fleet Grand Anchor': towering radiant golden ship anchor descending inside a vertical sunbeam, unfolding a crisp navy-and-gold nautical chart circle across the battlefield that stamps crimson X-marks across all enemies, and raising a gleaming golden ship-wheel defense aura around the captain, epic pixel art on starry navy background (#0A0D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 대항해 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '닻 내려! 천공 함대 대닻': 수직 황금 광선을 타고 초대형 대닻 강림, 전장에 남청·황금 항해도 원형 격자와 적 붉은 X 도발 표식 각인, 선장 앞에 황금 조타륜 방패 전개, 배경(#0A0D1A)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · 어택 리빌드", slotCls: "s2",
      name: "「항해도의 심판 · X마크 보물 폭격」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1560,
      intent: "[어택 스킬 전면 초기화 & 재설계!] 적 4명 발밑에 보물지도의 거대한 붉은 'X' 표식(X Marks the Spot!) 4개가 점선 항로로 연결되며 각인된 뒤, 하늘 위 로아의 대항해 함선에서 4줄기 초대형 황금·진홍 수직 폭격 기둥이 X 표식을 정밀 강타하는 독창적 해적 폭격기!",
      frameDescs: [
        "F1: [항로 개시] 적 1·2번 위치에 보물지도의 선명한 붉은 'X' 마크와 점선 항로 각인",
        "F2: [4X 완성] 적 3·4번까지 총 4개의 진홍 'X' 보물 표식이 전장에 완벽 점등!",
        "F3: [폭격 1] 하늘에서 1번 X마크 위로 굵은 황금·진홍 수직 폭격 기둥 직격!",
        "F4: [폭격 2] 2번 X마크 정밀 수직 강타! 순백 코어 화염 기둥 폭발!",
        "F5: [폭격 3] 3번 X마크 직격! 진홍·황금 충격 링과 불꽃 분출!",
        "F6: [폭격 4] 4번 보스 X마크 최대 화력 수직 폭격 피니시! 하늘이 번쩍임!",
        "F7: 4개의 X마크 위에서 황금 불티와 청백 깃털이 화려하게 흩날림",
        "F8: 점선 항로와 X마크가 별빛으로 사라지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG creative pirate bombard VFX sprite sheet, 8 horizontal frames (96x96px each), 'X Marks the Spot! Four-Point Chart Bombardment': [F1-F2] four bold crimson treasure-map X marks (#E02F47) connected by crisp golden dotted voyage trails stamping sequentially onto four staggered enemy zones; [F3-F6] four towering vertical golden-and-crimson orbital fleet cannon pillars slamming straight down from the sky onto each X mark with blinding white-gold impact rings, upward flame columns, and flying sparks, original iconic pixel art on starry navy background (#0A0D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 독창적 해적 폭격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '항해도의 심판 · X마크 보물 폭격': [F1~F2] 적 4곳에 보물지도의 선명한 붉은 X 표식(#E02F47)과 황금 점선 항로가 순차 각인, [F3~F6] 하늘에서 4줄기 초대형 황금·진홍 수직 폭격 기둥이 각 X 표식을 정밀 강타하며 순백 충격 링과 화염 기둥 연쇄 대폭발, 배경(#0A0D1A)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v8 대항해 깃발", slotCls: "ult",
      name: "「해적 깃발 · 별바다 대항해」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3350,
      intent: "별바다 위 항해도와 8방위 황금 나침반이 전장을 감싸고, 그 중심에 진홍·황금 대항해 깃발이 웅장하게 펼쳐지며 청·백 깃털 폭풍과 황금 순풍이 아군 전체(공·방 +15%) + 로아 3개의 나침반 검기 반격진을 완성!",
      frameDescs: [
        "F1: 밤하늘 전장 전체에 남청·황금 항해도 위도·경도선 전개",
        "F2: 중앙에 찬란한 8방위 황금 대항해 나침반 회전 출현",
        "F3: 나침반 중심에 거대한 진홍·황금 해적 깃발이 웅장히 강림!",
        "F4: 2프레임 순백·황금 임팩트! 청·백 삼각모 깃털 24장 전장 비상!",
        "F5: 펄럭이는 해적 깃발 뒤로 황금 순풍 광선이 사방으로 뻗어 나감",
        "F6: 아군 6칸 위로 황금 항해 나침반 버프 링(공·방 +15%) 일제 점등",
        "F7: 로아 주위에 3개의 회전 황금 나침반 바늘 칼날(반격 3회) 전개",
        "F8: 항해도 · 8방위 나침반 · 진홍 대깃발 · 청백 깃털 폭풍 절정 합주",
        "F9: 전장 전체를 가로지르는 황금 순풍과 아쿠아 별빛 반짝임",
        "F10: 깃발 정상 북극성에서 순백 빛파동 2차 확산",
        "F11: 항해도와 깃발이 Bayer 디더링으로 별바다에 승화",
        "F12: 청·백 깃털 몇 장만 남기고 웅장하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG grand-voyage pirate ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Star-Sea Grand Voyage Flag': luminous navy-and-gold nautical latitude grid and colossal rotating 8-point golden compass (#F7C948, #284B8C) framing a towering billowing crimson-and-gold pirate banner (#E02F47) with a 2-frame white-gold flash, swirling 24 turquoise-and-white tricorne feathers (#7AECE6, #FFFDF5) across allies with golden buff rings and three orbiting golden compass-needle counter blades around the captain, majestic crisp pixel art on starry night background (#0A0D1A)",
      promptKo:
        "2D 픽셀 아트 RPG 대항해 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '해적 깃발 · 별바다 대항해': 남청·황금 항해도 격자와 거대한 8방위 황금 나침반(#F7C948·#284B8C) 중심에 진홍·황금 대깃발(#E02F47) 강림, 2프레임 순백 섬광과 함께 24장의 청·백 삼각모 깃털(#7AECE6·#FFFDF5)이 아군 전체에 공·방 버프와 선장 주위 3개의 나침반 바늘 반격진 전개, 배경(#0A0D1A)",
    },
  };

  function renderV8Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.30 : W * 0.50;
    const sy = solo ? H * 0.76 : H * 0.68;
    const tx = solo ? W * 0.60 : W * 0.50;
    const ty = solo ? H * 0.38 : H * 0.35;

    // V자 트윈 슬래시 + 청백 깃털 비산
    if (t < 0.62) {
      const k = easeOut(clamp01(t / 0.34));
      const a = t < 0.40 ? 1 : 1 - (t - 0.40) / 0.22;
      const r = (solo ? 22 : 30) * k;
      // 좌→중앙, 우→중앙 V자 쌍검기
      p.line(tx - r, ty - r * 0.8, tx, ty + r * 0.4, C8.crim, a, 5);
      p.line(tx + r, ty - r * 0.8, tx, ty + r * 0.4, C8.crim, a, 5);
      p.line(tx - r, ty - r * 0.8, tx, ty + r * 0.4, C8.gold, a, 2);
      p.line(tx + r, ty - r * 0.8, tx, ty + r * 0.4, C8.core, a, 2);
      if (k > 0.6) {
        const fk = clamp01((t - 0.20) / 0.40);
        p.star4(tx, ty + r * 0.2, (solo ? 11 : 17) * a, C8.gold, C8.core, a);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          drawPlume(p, tx + Math.cos(ang) * (6 + fk * 24), ty + Math.sin(ang) * (6 + fk * 20), ang, 7, i % 2 ? C8.aqua : C8.core, C8.gold, a);
        }
      }
    }
    if (t >= 0.46) {
      const k = easeOut(clamp01((t - 0.46) / 0.28));
      const a = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      p.compassRose(sx, sy, (solo ? 15 : 22) * k, t * 2.4, C8.out, C8.navy, C8.gold, C8.core, a);
    }
  }

  function renderV8Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.50 : H * 0.32;
    const sy = solo ? H * 0.80 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    // 수직 황금 광선 + 대닻
    if (t < 0.45) {
      const ba = t < 0.30 ? 0.65 : (1 - (t - 0.30) / 0.15) * 0.65;
      p.rect(cx - 10, 0, 20, hitY + 14, C8.gold, ba * 0.45);
      p.rect(cx - 3, 0, 6, hitY + 14, C8.core, ba);
    }
    const dropK = easeIn(clamp01(t / 0.30));
    p.anchor(cx, -22 + (hitY + 22) * dropK, solo ? 0.92 : 1.28, C8.out, C8.gold, C8.core, fade);

    if (t >= 0.30) {
      const rk = easeOut(clamp01((t - 0.30) / 0.28));
      p.ring(cx, hitY + 8, W * 0.45 * rk, H * 0.14 * rk, C8.navy, fade * 0.85, 2);
      p.ring(cx, hitY + 8, W * 0.32 * rk, H * 0.10 * rk, C8.gold, fade, 1.5);
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            const r = 8 * rk;
            p.line(ex - r, ey - r, ex + r, ey + r, C8.crim, fade, 2);
            p.line(ex + r, ey - r, ex - r, ey + r, C8.crim, fade, 2);
          });
        });
      }
      if (t >= 0.44) {
        const dk = easeOut(clamp01((t - 0.44) / 0.24));
        p.compassRose(cx, sy, (solo ? 18 : 26) * dk, -t * 1.8, C8.out, C8.aqua, C8.gold, C8.core, fade);
      }
    }
  }

  function renderV8Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getFourTargets(W, H, solo);
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;

    // 1. 점선 보물지도 항로 연결 + 적 4곳 붉은 X마크 순차 각인!
    for (let i = 0; i < targets.length; i++) {
      const tg = targets[i];
      const markAt = i * 0.065;
      const hitAt = 0.34 + i * 0.13; // 0.34, 0.47, 0.60, 0.73
      if (i > 0 && t >= markAt) {
        const prev = targets[i - 1];
        for (let d = 1; d < 7; d++) {
          const u = d / 7;
          p.rect(prev.x + (tg.x - prev.x) * u - 1, prev.y + (tg.y - prev.y) * u - 1, 2, 2, C8.gold, fade * 0.75);
        }
      }
      if (t >= markAt) {
        const mk = easeOut(clamp01((t - markAt) / 0.10));
        const xr = (solo ? 9 : 13) * mk;
        p.line(tg.x - xr, tg.y - xr, tg.x + xr, tg.y + xr, C8.out, fade, 5);
        p.line(tg.x + xr, tg.y - xr, tg.x - xr, tg.y + xr, C8.out, fade, 5);
        p.line(tg.x - xr, tg.y - xr, tg.x + xr, tg.y + xr, C8.crim, fade, 3);
        p.line(tg.x + xr, tg.y - xr, tg.x - xr, tg.y + xr, C8.crim, fade, 3);
        if (t >= hitAt - 0.04 && t < hitAt) p.star4(tg.x, tg.y, 10, C8.gold, C8.core, 1);
      }

      // 2. 하늘 함선에서 X마크 위로 초대형 황금·진홍 수직 폭격 기둥 직격!
      if (t >= hitAt) {
        const bk = clamp01((t - hitAt) / 0.28);
        const ba = (1 - bk * 0.88) * fade;
        const isLast = i === 3;
        const bw = (isLast ? (solo ? 18 : 26) : (solo ? 12 : 18)) * (1 - bk * 0.55);
        if (bk < 0.72) {
          p.rect(tg.x - bw * 0.5, 0, bw, tg.y + 6, C8.crim, ba * 0.65);
          p.rect(tg.x - bw * 0.32, 0, bw * 0.64, tg.y + 6, C8.gold, ba * 0.92);
          p.rect(tg.x - bw * 0.14, 0, Math.max(2, bw * 0.28), tg.y + 6, C8.core, ba);
        }
        const R = (solo ? (isLast ? 22 : 15) : (isLast ? 34 : 22)) * easeOut(bk);
        p.ring(tg.x, tg.y + 4, R, R * 0.45, C8.gold, ba, 2);
        p.star4(tg.x, tg.y, (isLast ? (solo ? 18 : 26) : (solo ? 11 : 16)) * ba, C8.sun, C8.core, ba);
        drawPlume(p, tg.x + (i % 2 ? 14 : -14) * bk, tg.y - 14 * bk, i, 7, C8.aqua, C8.core, ba);
      }
    }
  }

  function renderV8Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const compY = solo ? H * 0.48 : H * 0.44;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C8.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.78));

    // 1. 항해도 위도·경도 격자 + 8방위 황금 대항해 나침반
    const gk = easeOut(clamp01(t / 0.24));
    for (let i = 1; i <= 3; i++) {
      p.line(0, H * (i * 0.25), W * gk, H * (i * 0.25), C8.navy, 0.45 * fade, 1);
      p.line(W * (i * 0.25), 0, W * (i * 0.25), H * gk, C8.navy, 0.45 * fade, 1);
    }
    p.compassRose(cx, compY, (solo ? W * 0.38 : W * 0.42) * gk, t * 0.45, C8.navy, C8.gold, C8.sun, C8.core, fade * 0.9);

    // 2. 중앙 진홍·황금 대항해 해적 깃발 강림
    if (t >= 0.14) {
      const fk = easeOut(clamp01((t - 0.14) / 0.20));
      const baseY = solo ? H * 0.82 : H * 0.64;
      const poleH = (solo ? H * 0.58 : H * 0.46) * fk;
      p.pirateFlag(cx - 10, baseY - poleH, poleH, (solo ? W * 0.44 : W * 0.42) * fk, solo ? H * 0.26 : H * 0.20, t, C8.out, C8.crim, C8.gold, C8.core, C8.core, fade);
    }

    // 3. 0.30~0.35: 순백·황금 2프레임 임팩트!
    if (t >= 0.30 && t < 0.35) {
      p.rect(0, 0, W, H, t < 0.325 ? C8.core : C8.gold, 0.5);
      p.star4(cx, compY, solo ? 52 : 98, C8.gold, C8.core, 1);
    }

    // 4. 24장의 청·백 삼각모 깃털 비상 + 아군 항해 버프 + 로아 3나침반 바늘 반격진
    if (t >= 0.34) {
      const pk = clamp01((t - 0.34) / 0.66);
      for (let i = 0; i < (solo ? 14 : 24); i++) {
        const fx = (((i * 37 + 11) % 100) / 100 + pk * 0.45) % 1.08 * W;
        const fy = (((i * 29 + 17) % 100) / 100 - pk * 0.55 + 1.08) % 1.08 * H;
        drawPlume(p, fx, fy, 0.5 + Math.sin(t * 6 + i) * 0.4, 7, i % 2 ? C8.aqua : C8.core, C8.gold, fade * 0.9);
      }
      if (t >= 0.46) {
        const bk = easeOut(clamp01((t - 0.46) / 0.22));
        if (!solo) {
          [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
            [H * 0.68, H * 0.87].forEach((ay) => {
              p.ring(ax, ay + 6, 17 * bk, 5.5 * bk, C8.gold, fade, 1.5);
              p.star4(ax, ay - 12 * bk, 5 * bk, C8.aqua, C8.core, fade);
            });
          });
        }
        const ry = solo ? H * 0.76 : H * 0.68;
        const rad = (solo ? 20 : 30) * bk;
        p.ring(cx, ry, rad, rad * 0.68, C8.gold, fade, 1.5);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.6 + (i * Math.PI * 2) / 3;
          const bx = cx + Math.cos(a) * rad;
          const by = ry + Math.sin(a) * rad * 0.68;
          p.diamond(bx, by, 5, C8.crim, fade);
          p.star4(bx, by, 6, C8.gold, C8.core, fade);
        }
      }
    }
  }

  // =========================================================================
  // 로아 어택 리빌드 신작 4종 (v5~v8) 등록
  // =========================================================================
  Object.assign(window.ROA_VFX_VERSIONS, {
    v5: {
      id: "v5",
      label: "v5 · 쌍검 & 갈고리 난무 선장 (NEW)",
      short: "v5 쌍검난무",
      desc: "어택 스킬 리빌드! 갈고리 낚아채기 & 선장 발도 · 데드맨즈 지그재그 4연참(X자 해골 피니시) · 3군기 대선단",
      canvasW: 240, canvasH: 320, bgHex: C5.bg,
      PALETTE: PAL_V5,
      SKILLS: V5_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV5Basic, skill1: renderV5Skill1, skill2: renderV5Skill2, ult: renderV5Ult },
    },
    v6: {
      id: "v6",
      label: "v6 · 파도 가르기 대해적 (NEW)",
      short: "v6 파도칼날",
      desc: "어택 스킬 리빌드! 파도 가르기 훅 어퍼컷 · 쌍룡 해일 4연속 파도 칼날 · 대파도 정상 해적 깃발",
      canvasW: 240, canvasH: 320, bgHex: C6.bg,
      PALETTE: PAL_V6,
      SKILLS: V6_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV6Basic, skill1: renderV6Skill1, skill2: renderV6Skill2, ult: renderV6Ult },
    },
    v7: {
      id: "v7",
      label: "v7 · 플린트락 건슬링어 선장 (NEW)",
      short: "v7 데드아이",
      desc: "어택 스킬 리빌드! 플린트락 퀵드로우 · 선장의 룰렛 4연 데드아이 록온 속사 · 전 포문 예포 개방",
      canvasW: 240, canvasH: 320, bgHex: C7.bg,
      PALETTE: PAL_V7,
      SKILLS: V7_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV7Basic, skill1: renderV7Skill1, skill2: renderV7Skill2, ult: renderV7Ult },
    },
    v8: {
      id: "v8",
      label: "v8 · 대항해 보물지도 선장 (NEW)",
      short: "v8 X마크폭격",
      desc: "어택 스킬 리빌드! 트리콘 깃털 일섬 · 항해도의 심판(적 4곳 붉은 X마크 → 하늘 수직 폭격) · 별바다 대항해",
      canvasW: 240, canvasH: 320, bgHex: C8.bg,
      PALETTE: PAL_V8,
      SKILLS: V8_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV8Basic, skill1: renderV8Skill1, skill2: renderV8Skill2, ult: renderV8Ult },
    },
  });
})();
