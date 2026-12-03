(function () {
  // =========================================================================
  // 1. 세라 전용 HD 픽셀 성광 팔레트 (레퍼런스 기반 10색 Style Lock)
  // =========================================================================
  const PALETTE = [
    { key: "white",  name: "순백 코어",     hex: "#FFFDF5", role: "중심 섬광·날개 코어·십자검 날" },
    { key: "goldHi", name: "샴페인 골드",   hex: "#FFE8A3", role: "날개 내측·성광 하이라이트" },
    { key: "gold",   name: "성당 황금",     hex: "#E8AE4A", role: "헤일로·마법진·빛기둥 메인" },
    { key: "goldDk", name: "고금 앰버",     hex: "#B57426", role: "금장 명암·깃털 음영" },
    { key: "ice",    name: "천상 빙청",     hex: "#C8F1FF", role: "유리 돔 반사·리본 하이라이트" },
    { key: "cyan",   name: "세룰리안",      hex: "#6CC6FF", role: "성광 리본·보주 외곽광" },
    { key: "blue",   name: "사파이어 블루", hex: "#3B7CF5", role: "유리 돔·불꽃 왕관·오라" },
    { key: "cobalt", name: "로열 코발트",   hex: "#1E46B8", role: "깊은 청색 발광·바닥 반사" },
    { key: "navy",   name: "성당 야청",     hex: "#0D1530", role: "깊은 밤하늘 대비" },
    { key: "pearl",  name: "깃털 펄",       hex: "#EAF2FF", role: "순백 깃털 외곽 음영" },
  ];
  const C = Object.fromEntries(PALETTE.map((p) => [p.key, p.hex]));

  const NEGATIVE_PROMPT =
    "blurry, muddy dithering, heavy black crosshatch, smooth 3D render, realistic photo, soft airbrush, character body, anime girl, face, hands, text, letters, numbers, watermark, panel border lines, neon rainbow, inconsistent pixel size, mixels";

  // =========================================================================
  // 2. 4종 스킬 리마스터 데이터 & 전용 도트 제작 프롬프트
  // =========================================================================
  const SKILLS = {
    basic: {
      id: "basic",
      slot: "기본공격",
      slotCls: "basic",
      name: "성광 화살 & 수호 고리",
      enName: "Holy Light Arrow & Double Halo Ward",
      effect: "단일 100% + 자신 보호막(최대 체력 4%, 2행동)",
      size: 96,
      frames: 6,
      duration: 1300,
      intent: "기울어진 황금 마법진 게이트에서 순백·황금 성광 화살이 푸른 잔선과 깃털을 이끌며 날아가 8방향 날카로운 별빛 폭발을 일으키고, 동시에 시전자(세라) 주위에 겹쳐진 황금·청색 이중 수호 고리가 맺힙니다.",
      frameDescs: [
        "F1: 기울어진 황금 타원 마법진 게이트 & 중심 십자 별빛 점화",
        "F2: 끝이 뾰족한 황금·순백 성광 화살이 청백 잔선·별가루를 끌며 발사",
        "F3: 깃털과 별빛 궤적을 남기며 목표를 향해 고속 직선 비행",
        "F4: 임팩트! 8방향 예리한 황금·순백 별빛 폭발 + 사파이어 광환",
        "F5: 곡선형 순백 픽셀 깃털 6장 사방 비산 + 이중 황금 수호 링 전개",
        "F6: 수호 링 내부 십자 별빛 반짝이며 깔끔하게 성광 여운 소멸",
      ],
      promptEn:
        "HD 2D pixel art game VFX sprite sheet, 6 horizontal frames evenly spaced, 96x96 pixels per frame, angelic holy light arrow projectile and starburst impact with double golden ward halo, tilted elliptical golden magic ring launch gate with sharp 4-point cross star, blazing tapered champagne gold (#FFE8A3) and pure white (#FFFDF5) holy arrow trailing cerulean blue (#6CC6FF) speed threads, tiny pixel sparkles and curved white angel feathers, asymmetric razor-sharp 8-point golden starburst explosion with sapphire blue (#3B7CF5) glow aura, overlapping concentric golden-blue double shield rings with cross star core, luminous stained-glass glow on deep midnight navy background (#0B1024), crisp fine-grain HD pixel art like Octopath Traveler and Granblue Fantasy, no blurry anti-aliasing, VFX only, no character",
      promptKo:
        "HD 2D 픽셀 아트 게임 VFX 스프라이트 시트, 가로 6프레임(96×96px), 기본공격 성광 화살 & 이중 수호 고리, 기울어진 황금 타원 마법진과 십자 별빛에서 끝이 뾰족한 순백(#FFFDF5)·황금(#FFE8A3) 성광 화살 발사, 청색(#6CC6FF) 잔선·별가루·곡선형 흰 깃털 궤적, 타격 시 예리한 8방향 황금 별빛 폭발과 사파이어(#3B7CF5) 광환, 겹쳐진 황금·청색 이중 수호 링과 내부 십자 별빛, 깊은 밤하늘(#0B1024) 위 영롱한 발광 도트, 캐릭터 없이 이펙트만",
    },
    skill1: {
      id: "skill1",
      slot: "스킬 1",
      slotCls: "s1",
      name: "「성역의 방패」",
      enName: "Crystalline Sanctuary Dome",
      effect: "아군 전체 보호막(세라 최대 체력 6%, 대상 기준 2행동)",
      size: 112,
      frames: 8,
      duration: 1750,
      intent: "화려한 황금·청색 동심원 성당 마법진 위로 수정처럼 영롱한 반투명 사파이어 유리 반구 돔이 솟아오릅니다. 돔 표면의 곡선 유리 하이라이트, 내부를 타고 오르는 수직 빛줄기와 별빛, 정점 황금 헤일로·좌우 위성 헤일로·우아한 곡선 깃털이 어우러진 보호막 연출입니다.",
      frameDescs: [
        "F1: 바닥에 다중 동심원 황금·청색 성당 마법진 & 중앙 십자 별 점등",
        "F2: 마법진 테두리에서 수직 청백 빛줄기와 반구형 사파이어 유리 돔 상승",
        "F3: 돔 표면에 영롱한 순백·빙청 곡선 유리 반사광(하이라이트) 형성",
        "F4: 정점 황금 천사 헤일로와 이를 관통하는 긴 십자 성광 점화",
        "F5: 좌우 측면에 위성 황금 헤일로 2개 부유 + 내부 별빛 밀도 절정",
        "F6: 크고 선명한 곡선형 순백 픽셀 깃털들이 돔 주위를 우아하게 비행",
        "F7: 돔 내부 수직 광채 스트림이 아군 전체 보호막 오라로 안정화",
        "F8: 별가루와 깃털 여운을 남기며 투명하게 승화",
      ],
      promptEn:
        "HD 2D pixel art game VFX sprite sheet, 8 horizontal frames evenly spaced, 112x112 pixels per frame, 'Sanctuary Aegis' crystalline sapphire glass hemisphere shield dome, elaborate concentric golden (#E8AE4A) and royal cobalt (#1E46B8) cathedral floor magic circle with inscribed star geometry and blazing central cross star, luminous translucent sapphire blue (#3B7CF5) spherical glass barrier with bright curved ice-white (#C8F1FF, #FFFDF5) specular glass reflections along the dome rim, fine vertical rising light streaks and dozens of twinkling 4-point pixel stars inside the dome, glowing golden angel halo hovering at the apex pierced by a vertical cross star, smaller flanking satellite golden halos on left and right, graceful curved white pixel feathers drifting around, deep midnight navy background (#0B1024), jewel-like luminous HD pixel art RPG buff VFX, VFX only, no character",
      promptKo:
        "HD 2D 픽셀 아트 게임 VFX 스프라이트 시트, 가로 8프레임(112×112px), 스킬1 '성역의 방패' 수정 유리 반구 결계, 화려한 동심원 황금(#E8AE4A)·코발트(#1E46B8) 성당 바닥 마법진과 중앙 십자 별, 영롱한 반투명 사파이어(#3B7CF5) 유리 반구 돔과 빙청·순백(#C8F1FF·#FFFDF5) 곡선 유리 반사광, 돔 내부로 솟구치는 수직 빛줄기와 수많은 십자 별빛, 정점 황금 헤일로와 수직 십자 광채 + 좌우 위성 황금 헤일로 + 곡선형 흰 깃털, 보석처럼 빛나는 HD 도트 연출, 단색 밤하늘 배경(#0B1024), 이펙트만",
    },
    skill2: {
      id: "skill2",
      slot: "스킬 2",
      slotCls: "s2",
      name: "「심판의 빛」",
      enName: "Fivefold Pillars & Holy Cross Swords",
      effect: "적 앞줄 130% + 도발 1행동(35%, 표식 대상 +20%p)",
      size: 112,
      frames: 8,
      duration: 1750,
      intent: "적 앞줄 전체를 잇는 거대 황금 바닥 마법진 위로 5자루의 빛나는 십자검이 황금 헤일로 고리를 관통하며 수직 빛기둥과 함께 강타합니다. 착탄 지점마다 눈부신 황금 별빛 폭발과 뾰족한 사파이어 불꽃 왕관이 솟구치고, 푸른 궤도 바람 리본이 전열 전체를 휘감습니다.",
      frameDescs: [
        "F1: 적 앞줄 바닥에 거대 황금 타원 마법진 전개 + 5개 황금 헤일로 출현",
        "F2: 하늘에서 5줄기 황금·순백 수직 빛기둥과 빛의 십자검 강하 시작",
        "F3: 임팩트! 5자루 십자검이 헤일로를 꿰뚫고 지면에 일제히 꽂힘",
        "F4: 각 착탄점에 강렬한 황금 방사형 별빛 폭발 + 뾰족한 사파이어 에너지 왕관",
        "F5: 전체 기둥을 휘감는 청백·사파이어 3D 궤도 바람 리본 고속 회전",
        "F6: 중앙(표식 적) 십자검이 최대 발광하며 도발 인장 강조",
        "F7: 수직 빛기둥이 가늘어지며 흰 깃털과 금빛 불티 상승",
        "F8: 바닥 마법진과 궤도 리본이 별빛으로 흩어지며 종료",
      ],
      promptEn:
        "HD 2D pixel art game VFX sprite sheet, 8 horizontal frames evenly spaced, 112x112 pixels per frame, 'Light of Judgment' five vertical golden-white pillars of heaven with glowing cross-hilt holy swords slamming down onto a grand golden floor magic circle, each luminous pure white (#FFFDF5) and champagne gold (#FFE8A3) light sword piercing through a floating golden angel halo ring, blazing radial golden starburst flares and spiky royal sapphire blue (#3B7CF5, #1E46B8) energy flame crowns erupting at every impact point, sweeping cerulean blue and white (#6CC6FF, #FFFDF5) 3D orbital wind ribbons spiraling around all five pillars, tiny white feathers and twinkling cross stars, deep midnight navy background (#0B1024), radiant HD pixel RPG spell VFX, VFX only, no character",
      promptKo:
        "HD 2D 픽셀 아트 게임 VFX 스프라이트 시트, 가로 8프레임(112×112px), 스킬2 '심판의 빛' 5중 천상 빛기둥과 빛의 십자검, 적 앞줄 바닥의 거대 황금 마법진 위로 5줄기 황금·순백(#FFE8A3·#FFFDF5) 빛기둥과 십자검이 각각 황금 헤일로 고리를 관통해 강타, 착탄점마다 방사형 황금 별빛 폭발과 뾰족한 사파이어(#3B7CF5) 불꽃 왕관 분출, 5개 기둥 전체를 휘감는 3D 청백 궤도 바람 리본과 깃털·별빛, 영롱한 HD 도트, 단색 밤하늘 배경(#0B1024), 이펙트만",
    },
    ult: {
      id: "ult",
      slot: "궁극기 · 리마스터",
      slotCls: "ult",
      name: "「대천사 강림」",
      enName: "Descent of the Archangel (Remastered)",
      effect: "자신 무적(1행동) + 적 전체 도발(45%) + 아군 전체 받피감 -20%(2라운드)",
      size: 128,
      frames: 12,
      duration: 3200,
      intent: "기존 궁극기를 완전히 백지 초기화하고 새로 리마스터한 세라의 정점 연출: 다층 성당 바닥 마법진 개방 → 수직 성광 커튼 상승 → 중앙 황금 헤일로와 거대한 '성광의 대십자검' 수직 강림 → 순백·샴페인 골드 대천사 쌍익이 하늘을 향해 우아하고 웅장하게 활짝 펼쳐지며, 3D 청백 궤도 리본·수직 빛줄기·곡선 깃털 눈보라가 전장을 감쌉니다.",
      frameDescs: [
        "F1: 밤하늘 정적 속 바닥에 다층 황금·사파이어 성당 마법진 개방",
        "F2: 마법진에서 수직 청백 성광 스트림과 3D 궤도 리본이 나선 상승",
        "F3: 상단 황금 천사 헤일로 점등 + 중앙 대십자검 강림 예고 섬광",
        "F4: 임팩트! 거대한 순백·황금 대십자검이 마법진 정중앙을 수직 관통",
        "F5: 대십자검 배후에서 순백·샴페인 골드 대천사 날개 1차 폭발 전개",
        "F6: 대천사 날개가 하늘을 향해 우아한 곡선으로 좌우 끝까지 완전 개방!",
        "F7: 날개 깃털 하나하나 황금·순백 발광 + 3겹 청백 궤도 리본 고속 선회",
        "F8: 성당 수직 빛줄기 커튼 최대치 + 적 전체 황금 헤일로 도발 각인",
        "F9: 아군 전체 성역 빛파동 확산 & 세라 무적 황금 십자 오라 점등",
        "F10: 날개 주위로 크고 정교한 곡선형 순백 깃털과 별빛 대량 비산",
        "F11: 대십자검과 대천사 날개가 수많은 십자 별빛으로 우아하게 승화",
        "F12: 바닥 마법진 잔광과 낙하하는 깃털·별가루 여운으로 마무리",
      ],
      promptEn:
        "HD 2D pixel art game ultimate skill VFX sprite sheet, 12 horizontal frames evenly spaced, 128x128 pixels per frame, 'Descent of the Archangel' remastered cinematic divine magic animation: elaborate multi-layered golden (#E8AE4A) and glowing cobalt-sapphire (#3B7CF5, #1E46B8) cathedral floor magic circle with blazing cross star core, colossal vertical pure white (#FFFDF5) and champagne gold (#FFE8A3) Holy Cross Sword descending straight into the circle center topped by a glowing tilted golden angel halo, two majestic organically curved seraph wings arching gracefully upward and outward with individually sculpted pure white, warm champagne gold, and amber-gold (#B57426) layered pixel feathers, dynamic 3D spiraling cerulean and white (#6CC6FF, #C8F1FF) orbital light ribbons wrapping around the wings and sword, dense curtain of fine vertical rising sapphire and gold light streaks, detailed curved white pixel feathers and hundreds of crisp 4-point twinkling pixel stars, jewel-bright luminous HD pixel art on deep midnight navy background (#0B1024), VFX only, no character",
      promptKo:
        "HD 2D 픽셀 아트 게임 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), 리마스터 궁극기 '대천사 강림', 바닥의 화려한 다층 황금(#E8AE4A)·사파이어(#3B7CF5) 성당 마법진 정중앙을 수직 관통하는 거대한 순백(#FFFDF5)·샴페인 골드(#FFE8A3) 성광 대십자검과 상단 황금 헤일로, 대십자검 배후에서 하늘을 향해 우아하고 웅장하게 활짝 뻗어 오르는 대천사 날개(한 올씩 조각된 순백·샴페인 골드·고금 앰버 #B57426 깃털 층), 날개와 검 주위를 3D 입체로 감아 도는 청백(#6CC6FF·#C8F1FF) 궤도 빛 리본, 바닥에서 하늘로 솟구치는 무수한 수직 성광 줄기와 곡선 흰 깃털·십자 별빛, 보석처럼 영롱한 HD 픽셀 궁극기, 단색 밤하늘 배경(#0B1024), 이펙트만",
    },
  };

  // =========================================================================
  // 3. HD 픽셀 성광 렌더링 엔진 (정수 픽셀 스냅 + 가산 발광 레이어 + 유기적 깃털/날개)
  // =========================================================================
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOutBack(t) { t = clamp01(t); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

  function createPainter(ctx, W, H) {
    function setMode(add) {
      ctx.globalCompositeOperation = add ? "lighter" : "source-over";
    }

    function px(x, y, color, alpha = 1) {
      const ix = Math.floor(x), iy = Math.floor(y);
      if (ix < 0 || iy < 0 || ix >= W || iy >= H || alpha <= 0.01) return;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      ctx.fillRect(ix, iy, 1, 1);
    }

    function rect(x, y, w, h, color, alpha = 1) {
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const rw = Math.floor(w), rh = Math.floor(h);
      if (rw <= 0 || rh <= 0 || alpha <= 0.01) return;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      ctx.fillRect(x0, y0, rw, rh);
    }

    // 브레젠험 정수 픽셀 선분
    function line(x0, y0, x1, y1, color, alpha = 1, thick = 1) {
      if (alpha <= 0.01) return;
      let ix0 = Math.floor(x0), iy0 = Math.floor(y0);
      const ix1 = Math.floor(x1), iy1 = Math.floor(y1);
      const dx = Math.abs(ix1 - ix0), dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1, sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;
      const r = Math.floor(thick / 2);
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      while (true) {
        if (thick <= 1) {
          if (ix0 >= 0 && iy0 >= 0 && ix0 < W && iy0 < H) ctx.fillRect(ix0, iy0, 1, 1);
        } else {
          ctx.fillRect(ix0 - r, iy0 - r, thick, thick);
        }
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; ix0 += sx; }
        if (e2 < dx) { err += dx; iy0 += sy; }
      }
    }

    // 픽셀 원 (단색 채움)
    function disc(cx, cy, r, color, alpha = 1) {
      if (r < 0.5 || alpha <= 0.01) return;
      const ir = Math.ceil(r), r2 = r * r;
      const icx = Math.floor(cx), icy = Math.floor(cy);
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      for (let dy = -ir; dy <= ir; dy++) {
        const span = Math.floor(Math.sqrt(Math.max(0, r2 - dy * dy)));
        if (span >= 0) ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
      }
    }

    // 픽셀 발광 글로우 (3단 양자화 동심원, 가산 합성!)
    function glow(cx, cy, r, colOuter, colInner, alpha = 1) {
      if (r < 1 || alpha <= 0.01) return;
      setMode(true);
      disc(cx, cy, r, colOuter, alpha * 0.22);
      disc(cx, cy, r * 0.62, colOuter, alpha * 0.36);
      if (colInner) disc(cx, cy, r * 0.32, colInner, alpha * 0.65);
    }

    // 픽셀 타원 링 (호 범위 지원 → 3D 앞/뒤 구분!)
    function ellipseArc(cx, cy, rx, ry, aStart, aEnd, color, alpha = 1, thick = 1, tilt = 0) {
      if (rx < 1 || ry < 1 || alpha <= 0.01) return;
      const span = Math.abs(aEnd - aStart);
      const steps = Math.max(18, Math.ceil((rx + ry) * span * 0.95));
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      const r = Math.floor(thick / 2);
      for (let i = 0; i <= steps; i++) {
        const a = aStart + (i / steps) * (aEnd - aStart);
        const lx = Math.cos(a) * rx;
        const ly = Math.sin(a) * ry;
        const x = Math.floor(cx + lx * cosT - ly * sinT);
        const y = Math.floor(cy + lx * sinT + ly * cosT);
        if (x >= 0 && y >= 0 && x < W && y < H) {
          ctx.fillRect(x - r, y - r, thick, thick);
        }
      }
    }

    // 날카로운 십자 별빛 (레퍼런스의 시그니처 반짝임!)
    function star4(cx, cy, r, colGlow, colCore = C.white, alpha = 1, ratio = 1) {
      if (r < 1 || alpha <= 0.01) return;
      setMode(true);
      const rx = Math.floor(r), ry = Math.floor(r * ratio);
      if (r >= 4) disc(cx, cy, Math.max(2, r * 0.28), colGlow, alpha * 0.45);
      // 가로/세로 테이퍼링 광선
      for (let i = -rx; i <= rx; i++) {
        const f = 1 - Math.abs(i) / (rx + 1);
        const w = f > 0.65 ? 3 : f > 0.25 ? 2 : 1;
        rect(cx + i, cy - Math.floor(w / 2), 1, w, f > 0.45 ? colCore : colGlow, alpha * (0.35 + f * 0.65));
      }
      for (let i = -ry; i <= ry; i++) {
        const f = 1 - Math.abs(i) / (ry + 1);
        const w = f > 0.65 ? 3 : f > 0.25 ? 2 : 1;
        rect(cx - Math.floor(w / 2), cy + i, w, 1, f > 0.45 ? colCore : colGlow, alpha * (0.35 + f * 0.65));
      }
      disc(cx, cy, Math.max(1, r * 0.16), C.white, alpha);
    }

    // 8방향 예리한 별빛 폭발 (Panel 1, 3 임팩트용!)
    function starburst(cx, cy, r, colA = C.gold, colB = C.blue, alpha = 1, seed = 0) {
      if (r < 2 || alpha <= 0.01) return;
      setMode(true);
      glow(cx, cy, r * 0.85, colB, colA, alpha * 0.75);
      const rays = 12;
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + seed;
        const len = r * (i % 3 === 0 ? 1.15 : i % 2 === 0 ? 0.78 : 0.48);
        const x1 = cx + Math.cos(a) * len;
        const y1 = cy + Math.sin(a) * len;
        line(cx, cy, x1, y1, i % 2 ? colA : C.goldHi, alpha * 0.85, i % 3 === 0 ? 2 : 1);
        line(cx, cy, cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.55, C.white, alpha, 1);
      }
      star4(cx, cy, r * 0.92, C.goldHi, C.white, alpha, 1.15);
    }

    // 정교한 곡선형 흰 픽셀 깃털 (레퍼런스 4패널 공통 깃털 퀄리티!)
    function detailedFeather(cx, cy, angle, size, alpha = 1, tint = C.ice) {
      if (alpha <= 0.01) return;
      setMode(false);
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const len = Math.max(6, Math.floor(size));
      for (let i = -len; i <= len; i++) {
        const u = i / len; // -1 ~ 1
        // 부드러운 초승달 휨(곡률)
        const bend = u * u * len * 0.22;
        const halfW = Math.sin(((u + 1) / 2) * Math.PI) * (len * 0.34);
        // 깃털 끝부분 자연스러운 갈라짐(노치)
        const notch = (Math.abs(u - 0.38) < 0.10 || Math.abs(u + 0.25) < 0.08) ? 0.65 : 1;
        const wMax = Math.max(0.6, halfW * notch);
        const bx = cx + cos * i - sin * bend;
        const by = cy + sin * i + cos * bend;

        for (let w = -Math.ceil(wMax); w <= Math.ceil(wMax); w++) {
          const dist = Math.abs(w) / Math.max(1, wMax);
          if (dist > 1) continue;
          const x = bx - sin * w;
          const y = by + cos * w;
          const col = dist > 0.72 ? tint : dist > 0.35 ? C.pearl : C.white;
          px(x, y, col, alpha * (dist > 0.82 ? 0.75 : 1));
        }
        // 중앙 깃대 하이라이트
        px(bx, by, C.white, alpha);
      }
      // 깃털 은은한 발광
      setMode(true);
      disc(cx, cy, Math.max(1.5, size * 0.25), tint, alpha * 0.25);
    }

    // 다층 동심원 성당 바닥 마법진 (Panel 2, 3, 4 핵심!)
    function cathedralCircle(cx, cy, rx, ry, rot, alpha = 1, rich = true) {
      if (rx < 4 || alpha <= 0.01) return;
      setMode(true);
      // 바닥 푸른 반사광 풀
      const steps = Math.max(12, Math.floor(ry));
      for (let dy = -steps; dy <= steps; dy++) {
        const ny = dy / steps;
        const hw = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const inner = 1 - Math.abs(ny);
        rect(cx - hw, cy + dy, hw * 2, 1, C.cobalt, alpha * 0.20 * inner);
        rect(cx - hw * 0.7, cy + dy, hw * 1.4, 1, C.blue, alpha * 0.16 * inner);
      }

      // 외곽 이중 황금 링 + 청색 글로우 링
      ellipseArc(cx, cy, rx + 2, ry + 1.5, 0, Math.PI * 2, C.blue, alpha * 0.55, 2);
      ellipseArc(cx, cy, rx, ry, 0, Math.PI * 2, C.gold, alpha * 0.95, 2);
      ellipseArc(cx, cy, rx * 0.94, ry * 0.94, 0, Math.PI * 2, C.goldHi, alpha * 0.85, 1);
      ellipseArc(cx, cy, rx * 0.78, ry * 0.78, 0, Math.PI * 2, C.cyan, alpha * 0.75, 1);
      ellipseArc(cx, cy, rx * 0.62, ry * 0.62, 0, Math.PI * 2, C.gold, alpha * 0.9, 1);
      ellipseArc(cx, cy, rx * 0.36, ry * 0.36, 0, Math.PI * 2, C.goldHi, alpha * 0.9, 1);

      // 내접 8각 별 & 룬 눈금
      const pts = 8;
      for (let i = 0; i < pts; i++) {
        const a1 = rot + (i / pts) * Math.PI * 2;
        const a2 = rot + (((i + 3) % pts) / pts) * Math.PI * 2;
        line(
          cx + Math.cos(a1) * rx * 0.78, cy + Math.sin(a1) * ry * 0.78,
          cx + Math.cos(a2) * rx * 0.78, cy + Math.sin(a2) * ry * 0.78,
          i % 2 ? C.cyan : C.gold, alpha * 0.65, 1
        );
        // 외곽 룬 마디 별빛
        const ox = cx + Math.cos(a1) * rx;
        const oy = cy + Math.sin(a1) * ry;
        if (rich) star4(ox, oy, i % 2 === 0 ? 4.5 : 2.5, C.goldHi, C.white, alpha * 0.9);
      }

      // 중심 십자 성광 코어
      star4(cx, cy, rx * 0.28, C.goldHi, C.white, alpha, 0.55);
      // 하단(앞쪽) 황금 십자 하이라이트
      if (rich) star4(cx, cy + ry, rx * 0.16, C.goldHi, C.white, alpha * 0.9, 1.3);
    }

    // 3D 입체 궤도 빛 리본 (Panel 3, 4 핵심!)
    function orbitalRibbon(cx, cy, rx, ry, phase, tilt, colMain, colCore, alpha = 1, thick = 2) {
      if (rx < 4 || alpha <= 0.01) return;
      setMode(true);
      const segs = 48;
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const arcLen = Math.PI * 1.45;
      let prevX = null, prevY = null;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs; // 0(꼬리) ~ 1(선두)
        const a = phase + u * arcLen;
        const lx = Math.cos(a) * rx;
        const ly = Math.sin(a) * ry;
        const x = cx + lx * cosT - ly * sinT;
        const y = cy + lx * sinT + ly * cosT;
        const front = Math.sin(a) > -0.15;
        const taper = Math.sin(u * Math.PI);
        const segAlpha = alpha * taper * (front ? 1 : 0.42);
        if (prevX !== null && segAlpha > 0.04) {
          line(prevX, prevY, x, y, colMain, segAlpha * 0.85, Math.max(1, Math.round(thick * taper + 0.6)));
          if (front && taper > 0.45) line(prevX, prevY, x, y, colCore, segAlpha, 1);
        }
        prevX = x;
        prevY = y;
      }
    }

    // 빛나는 십자검 (Panel 3 & 4 핵심!)
    function holySword(cx, tipY, len, width, alpha = 1, withHalo = true) {
      if (len < 6 || alpha <= 0.01) return;
      setMode(true);
      const hiltY = tipY - len;
      const guardY = hiltY + len * 0.24;
      const guardW = Math.max(6, width * 2.4);

      // 칼날 외부 발광 (황금 + 청백)
      rect(cx - width * 1.1, guardY, width * 2.2, tipY - guardY, C.gold, alpha * 0.32);
      // 테이퍼링 순백 칼날
      for (let y = Math.floor(hiltY); y <= Math.floor(tipY); y++) {
        const u = (y - hiltY) / Math.max(1, len);
        const w = u > 0.82 ? Math.max(1, width * (1 - (u - 0.82) / 0.18)) : width;
        rect(cx - w / 2, y, Math.max(1, w), 1, u < 0.24 ? C.goldHi : C.white, alpha);
        px(cx - w / 2 - 1, y, C.gold, alpha * 0.8);
        px(cx + w / 2 + 1, y, C.gold, alpha * 0.8);
      }

      // 십자 가드 (Crossguard)
      rect(cx - guardW, guardY - 1, guardW * 2, 3, C.gold, alpha * 0.8);
      rect(cx - guardW * 0.85, guardY, guardW * 1.7, 1, C.white, alpha);
      star4(cx, guardY, guardW * 0.85, C.goldHi, C.white, alpha, 0.9);

      // 검 손잡이 주위 부유 황금 헤일로
      if (withHalo) {
        ellipseArc(cx, guardY + 3, guardW * 1.05, guardW * 0.34, 0, Math.PI * 2, C.gold, alpha * 0.9, 1.5);
        ellipseArc(cx, guardY + 3, guardW * 0.95, guardW * 0.28, 0, Math.PI * 2, C.white, alpha * 0.75, 1);
      }
    }

    // 뾰족한 사파이어 에너지 불꽃 왕관 (Panel 3 착탄점 핵심!)
    function sapphireCrown(cx, cy, r, alpha = 1) {
      if (r < 3 || alpha <= 0.01) return;
      setMode(true);
      const spikes = 9;
      for (let i = 0; i < spikes; i++) {
        const f = (i / (spikes - 1)) * 2 - 1; // -1 ~ 1
        const sx = cx + f * r * 0.85;
        const h = r * (1 - Math.abs(f) * 0.45) * (i % 2 === 0 ? 1.15 : 0.75);
        const ang = -Math.PI / 2 + f * 0.55;
        const tx = sx + Math.cos(ang) * h;
        const ty = cy + Math.sin(ang) * h;
        line(sx, cy, tx, ty, C.cobalt, alpha * 0.65, 3);
        line(sx, cy, tx, ty, C.blue, alpha * 0.9, 2);
        line(sx, cy, (sx + tx) / 2, (cy + ty) / 2, C.cyan, alpha * 0.85, 1);
      }
    }

    // ★ 리마스터 대천사 날개: Panel 4처럼 하늘을 향해 우아하고 웅장하게 뻗어 오르는 유기적 깃털 쌍익!
    function seraphWingsRemastered(cx, cy, scale, open, breath = 0, alpha = 1) {
      if (open <= 0.02 || alpha <= 0.01) return;
      const spread = 0.22 + open * 0.78;

      // 3겹 유기적 깃털 층: 뒤쪽 긴 주익(Primaries) → 중단 부익(Secondaries) → 앞쪽 덮깃(Coverts)
      const tiers = [
        {
          // 1층: 가장 크고 하늘로 높게 치솟는 주익 깃털 15올
          count: 15,
          reachX: 112 * scale * spread,
          archY: -62 * scale * spread - breath * 6 * scale,
          baseY: 4 * scale,
          featherLen: 38 * scale,
          thick: 4 * scale,
          colShadow: C.goldDk,
          colMid: C.goldHi,
          colCore: C.white,
          colRim: C.cyan,
        },
        {
          // 2층: 중간 풍성한 깃털 12올
          count: 12,
          reachX: 84 * scale * spread,
          archY: -36 * scale * spread - breath * 4 * scale,
          baseY: 12 * scale,
          featherLen: 28 * scale,
          thick: 3.5 * scale,
          colShadow: C.gold,
          colMid: C.goldHi,
          colCore: C.white,
          colRim: C.pearl,
        },
        {
          // 3층: 안쪽 따뜻한 샴페인 골드 덮깃 9올
          count: 9,
          reachX: 54 * scale * spread,
          archY: -16 * scale * spread - breath * 2 * scale,
          baseY: 16 * scale,
          featherLen: 20 * scale,
          thick: 3 * scale,
          colShadow: C.gold,
          colMid: C.white,
          colCore: C.white,
          colRim: C.goldHi,
        },
      ];

      // 날개 배후 따뜻한 금빛+사파이어 후광
      setMode(true);
      for (let side of [-1, 1]) {
        glow(cx + side * 48 * scale * spread, cy - 18 * scale * spread, 48 * scale * spread, C.blue, C.gold, alpha * 0.42);
      }

      tiers.forEach((tier, ti) => {
        for (let side of [-1, 1]) {
          for (let i = tier.count - 1; i >= 0; i--) {
            const u = i / (tier.count - 1); // 0(안쪽 어깨) ~ 1(날개 맨 끝 최상단!)
            // 2차 베지어 곡선으로 우아한 S-곡선 날개 뼈대 생성
            const p0x = cx + side * (7 * scale);
            const p0y = cy + tier.baseY;
            const p1x = cx + side * (tier.reachX * 0.46);
            const p1y = cy + tier.baseY - 12 * scale + tier.archY * 0.25;
            const p2x = cx + side * tier.reachX;
            const p2y = cy + tier.archY;

            const inv = 1 - u;
            const bx = inv * inv * p0x + 2 * inv * u * p1x + u * u * p2x;
            const by = inv * inv * p0y + 2 * inv * u * p1y + u * u * p2y;

            // 각 깃털이 바깥·아래로 부채꼴처럼 자연스럽게 펼쳐지는 각도
            const fAngle = side > 0
              ? (-0.68 * u + 0.55 * (1 - u))
              : (Math.PI + 0.68 * u - 0.55 * (1 - u));
            const fLen = tier.featherLen * (0.55 + 0.55 * Math.sin(u * Math.PI * 0.82 + 0.2));
            const tx = bx + Math.cos(fAngle) * fLen;
            const ty = by + Math.sin(fAngle) * fLen;
            const th = Math.max(2, Math.round(tier.thick * (0.65 + u * 0.45)));

            // 1) 사파이어/앰버 외곽광 (가산)
            setMode(true);
            line(bx, by + 1, tx, ty + 1, ti === 0 ? tier.colRim : tier.colShadow, alpha * 0.45, th + 2);
            // 2) 불투명 깃털 몸체 (선명한 깃털 실루엣!)
            setMode(false);
            line(bx, by + 1, tx, ty + 1, tier.colShadow, alpha * 0.9, th);
            line(bx, by, tx, ty, tier.colMid, alpha, Math.max(1, th - 1));
            // 3) 순백 코어 하이라이트
            setMode(true);
            line(bx, by - 0.5, (bx + tx * 2) / 3, (by + ty * 2) / 3, tier.colCore, alpha * 0.95, Math.max(1, th - 2));
            // 깃털 끝 반짝임 점
            px(tx, ty, C.white, alpha);
          }

          // 날개 상단 능선 순백·황금 림라이트
          setMode(true);
          let lx = null, ly = null;
          for (let s = 0; s <= 18; s++) {
            const u = s / 18, inv = 1 - u;
            const x = inv * inv * (cx + side * 7 * scale) + 2 * inv * u * (cx + side * tier.reachX * 0.46) + u * u * (cx + side * tier.reachX);
            const y = inv * inv * (cy + tier.baseY) + 2 * inv * u * (cy + tier.baseY - 12 * scale + tier.archY * 0.25) + u * u * (cy + tier.archY);
            if (lx !== null) line(lx, ly, x, y, ti === 0 ? C.white : C.goldHi, alpha * 0.85, ti === 0 ? 2 : 1);
            lx = x; ly = y;
          }
        }
      });
    }

    return {
      setMode, px, rect, line, disc, glow, ellipseArc, star4, starburst,
      detailedFeather, cathedralCircle, orbitalRibbon, holySword, sapphireCrown, seraphWingsRemastered,
    };
  }

  // =========================================================================
  // 4. 4종 스킬 리마스터 렌더러 (레퍼런스 4패널 퀄리티 완벽 반영!)
  // =========================================================================

  // ── [1] 기본공격: 성광 화살 & 이중 수호 고리 (Panel 1)
  function renderBasic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.17 : W * 0.50;
    const sy = solo ? H * 0.50 : H * 0.72;
    const tx = solo ? W * 0.74 : W * 0.50;
    const ty = solo ? H * 0.50 : H * 0.34;
    const sc = solo ? W / 128 : W / 260;

    // 1. 발사 게이트: 기울어진 황금 타원 마법진 + 예리한 십자 별빛 (0 ~ 0.46)
    if (t < 0.48) {
      const a = t < 0.12 ? t / 0.12 : t > 0.32 ? 1 - (t - 0.32) / 0.16 : 1;
      const rx = (solo ? 9 : 16) * (0.7 + easeOut(clamp01(t / 0.15)) * 0.35);
      const ry = solo ? 20 : 28;
      const tilt = solo ? 0.12 : Math.PI / 2;
      p.setMode(true);
      p.glow(sx, sy, ry * 0.9, C.blue, C.gold, a * 0.6);
      p.ellipseArc(sx, sy, rx, ry, 0, Math.PI * 2, C.gold, a, 2, tilt);
      p.ellipseArc(sx, sy, rx * 0.72, ry * 0.78, 0, Math.PI * 2, C.cyan, a * 0.85, 1, tilt);
      p.star4(sx, sy, (solo ? 16 : 22) * a, C.goldHi, C.white, a, solo ? 1.2 : 0.85);
    }

    // 2. 황금·순백 성광 화살 고속 비행 + 청백 잔선 & 깃털 (0.12 ~ 0.54)
    if (t >= 0.12 && t <= 0.56) {
      const k = clamp01((t - 0.12) / 0.36);
      const e = easeInOut(k);
      const bx = sx + (tx - sx) * e;
      const by = sy + (ty - sy) * e;
      const tailLen = 0.36;
      const tailX = sx + (tx - sx) * Math.max(0, e - tailLen);
      const tailY = sy + (ty - sy) * Math.max(0, e - tailLen);
      const ang = Math.atan2(ty - sy, tx - sx);
      const perpX = -Math.sin(ang), perpY = Math.cos(ang);

      p.setMode(true);
      // 외부 청색 스피드 광선 3줄
      [-4 * sc, 0, 4 * sc].forEach((off, idx) => {
        p.line(tailX + perpX * off, tailY + perpY * off, bx, by, idx === 1 ? C.cyan : C.blue, 0.75, idx === 1 ? 3 : 1);
      });
      // 황금·순백 테이퍼링 화살 몸통
      p.line((tailX + bx) * 0.5, (tailY + by) * 0.5, bx, by, C.gold, 0.95, Math.max(3, Math.round(5 * sc)));
      p.line((tailX + bx * 2) / 3, (tailY + by * 2) / 3, bx, by, C.goldHi, 1, Math.max(2, Math.round(3 * sc)));
      p.line(bx - Math.cos(ang) * 14 * sc, by - Math.sin(ang) * 14 * sc, bx, by, C.white, 1, 2);
      // 화살촉 뾰족한 순백 섬광
      p.star4(bx, by, 9 * sc, C.goldHi, C.white, 1);

      // 궤적 주변 작은 별빛 & 곡선 깃털 2장
      for (let i = 0; i < 6; i++) {
        const u = i / 6;
        const px0 = tailX + (bx - tailX) * u + perpX * Math.sin(i * 2.5 + t * 22) * 10 * sc;
        const py0 = tailY + (by - tailY) * u + perpY * Math.sin(i * 2.5 + t * 22) * 10 * sc;
        p.star4(px0, py0, (i % 2 ? 3.5 : 2) * sc, C.cyan, C.white, 0.9);
      }
      p.detailedFeather((tailX + bx) * 0.5 + perpX * 10 * sc, (tailY + by) * 0.5 + perpY * 10 * sc, ang - 0.5, 6 * sc, 0.9);
      p.detailedFeather((tailX + bx) * 0.5 - perpX * 11 * sc, (tailY + by) * 0.5 - perpY * 11 * sc, ang + 0.6, 5.5 * sc, 0.85);
    }

    // 3. 타격: 8방향 예리한 황금 별빛 폭발 + 사파이어 오라 + 6장 곡선 깃털 (0.44 ~ 0.96)
    if (t >= 0.44) {
      const k = clamp01((t - 0.44) / 0.52);
      const fade = k < 0.58 ? 1 : 1 - (k - 0.58) / 0.42;
      const rMax = solo ? W * 0.28 : 48;

      if (k < 0.10) {
        p.setMode(true);
        p.starburst(tx, ty, rMax * 1.15, C.white, C.cyan, 1, 0.2);
      } else {
        p.starburst(tx, ty, rMax * (0.45 + easeOut(k) * 0.65), C.gold, C.blue, fade, k * 0.5);
        // 충격파 링 2겹
        const rr = easeOut(k) * rMax * 1.08;
        p.ellipseArc(tx, ty, rr, rr, 0, Math.PI * 2, C.goldHi, fade * 0.8, 1);
        p.ellipseArc(tx, ty, rr * 0.74, rr * 0.74, 0, Math.PI * 2, C.blue, fade * 0.75, 2);
      }

      // 6장 곡선형 순백 픽셀 깃털 비산
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - 0.4 + k * 0.35;
        const dist = (0.35 + easeOut(k) * 0.85) * (solo ? 26 : 44);
        const fx = tx + Math.cos(a) * dist;
        const fy = ty + Math.sin(a) * dist + k * k * 8;
        p.detailedFeather(fx, fy, a + 0.8, (solo ? 6 : 8) * (0.85 + (i % 2) * 0.25), fade);
      }
    }

    // 4. 세라 자신 보호막: 겹쳐진 황금·청색 이중 수호 링 + 십자 별 코어 (0.50 ~ 1.0)
    if (t >= 0.50) {
      const k = clamp01((t - 0.50) / 0.50);
      const fade = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
      const hx = solo ? tx + 5 : sx;
      const hy = solo ? ty - 14 : sy;
      const r1 = (solo ? 18 : 34) * (0.65 + easeOut(k) * 0.4);

      p.setMode(true);
      p.glow(hx, hy, r1 * 0.9, C.blue, C.gold, fade * 0.55);
      p.ellipseArc(hx, hy, r1, r1, 0, Math.PI * 2, C.gold, fade * 0.95, 2);
      p.ellipseArc(hx, hy, r1 * 0.72, r1 * 0.72, 0, Math.PI * 2, C.goldHi, fade * 0.9, 1);
      p.ellipseArc(hx - r1 * 0.16, hy + r1 * 0.12, r1 * 0.82, r1 * 0.82, 0, Math.PI * 2, C.cyan, fade * 0.65, 1);
      p.star4(hx, hy, r1 * 0.55, C.goldHi, C.white, fade);
    }
  }

  // ── [2] 스킬 1: 「성역의 방패」 수정 사파이어 유리 반구 돔 (Panel 2)
  function renderSkill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.50;
    const baseY = solo ? H * 0.76 : H * 0.88;
    const domeR = solo ? W * 0.37 : W * 0.44;
    const domeH = solo ? H * 0.52 : H * 0.36;
    const fade = t < 0.76 ? 1 : 1 - (t - 0.76) / 0.24;

    // 1. 화려한 다층 황금·청색 성당 바닥 마법진 (0 ~ 1.0)
    const mIn = easeOut(clamp01(t / 0.22));
    p.cathedralCircle(cx, baseY, domeR * (0.45 + mIn * 0.62), domeR * 0.25 * (0.45 + mIn * 0.62), t * 1.1, fade, true);

    // 2. 수정처럼 투명한 사파이어 유리 반구 돔 (0.12 ~ 1.0)
    if (t >= 0.12) {
      const rise = easeOut(clamp01((t - 0.12) / 0.34));
      const curH = domeH * rise;
      const yTop = Math.floor(baseY - curH);

      p.setMode(true);
      // 2-1) 반구 내부 부드러운 사파이어/코발트 발광 채움 (가장자리가 밝은 프레넬 유리 효과!)
      for (let y = yTop; y <= Math.floor(baseY); y++) {
        const ny = (baseY - y) / Math.max(1, curH); // 0(바닥) ~ 1(정점)
        const halfW = domeR * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xL = Math.floor(cx - halfW);
        const xR = Math.floor(cx + halfW);

        // 내부 깊은 코발트 유리 틴트
        p.rect(xL, y, xR - xL, 1, C.cobalt, (0.24 + ny * 0.12) * fade);
        // 좌우 가장자리 프레넬 사파이어 글로우
        const rimW = Math.max(3, Math.floor(halfW * 0.26));
        p.rect(xL, y, rimW, 1, C.blue, (0.34 + ny * 0.22) * fade);
        p.rect(xR - rimW, y, rimW, 1, C.blue, (0.34 + ny * 0.22) * fade);
        // 최외곽 2px 순백·빙청 유리 림
        p.rect(xL, y, 2, 1, C.ice, 0.85 * fade);
        p.rect(xR - 2, y, 2, 1, C.ice, 0.85 * fade);
        if (ny > 0.88) p.rect(xL, y, xR - xL, 1, C.white, 0.55 * fade);
      }

      // 2-2) 유리 돔 특유의 곡선 반사광 (좌상단 초승달 하이라이트 + 우상단 금빛 반사)
      p.ellipseArc(cx, baseY, domeR * 0.86, curH * 0.88, Math.PI * 1.12, Math.PI * 1.46, C.white, 0.92 * fade, 2);
      p.ellipseArc(cx, baseY, domeR * 0.80, curH * 0.82, Math.PI * 1.15, Math.PI * 1.42, C.ice, 0.65 * fade, 2);
      p.ellipseArc(cx, baseY, domeR * 0.88, curH * 0.88, Math.PI * 1.56, Math.PI * 1.88, C.goldHi, 0.75 * fade, 2);
      // 돔 최외곽 순백·하늘빛 아치 라인
      p.ellipseArc(cx, baseY, domeR, curH, Math.PI, Math.PI * 2, C.ice, 0.95 * fade, 2);

      // 2-3) 돔 내부를 타고 수직 상승하는 가느다란 성광 줄기 & 반짝이는 별빛들
      const streamCount = solo ? 10 : 14;
      for (let i = 0; i < streamCount; i++) {
        const u = ((i + 0.5) / streamCount) * 2 - 1; // -1 ~ 1
        const sx = cx + u * domeR * 0.84;
        const maxH = curH * Math.sqrt(Math.max(0.05, 1 - u * u * 0.92));
        const len = maxH * (0.45 + (i % 3) * 0.18);
        const off = ((t * 1.1 + i * 0.19) % 1) * maxH * 0.45;
        const yBot = baseY - off;
        const yEnd = Math.max(baseY - maxH, yBot - len);
        p.line(sx, yBot, sx, yEnd, i % 3 === 0 ? C.goldHi : C.cyan, 0.55 * fade, 1);
        p.star4(sx, yEnd, (i % 2 ? 4.5 : 3) * (solo ? 0.85 : 1), i % 3 === 0 ? C.goldHi : C.ice, C.white, 0.95 * fade);
      }

      // 2-4) 정점 황금 천사 헤일로 + 관통 십자 성광 + 좌우 위성 헤일로 (0.30 ~ 1.0)
      if (t >= 0.30) {
        const hk = easeOut(clamp01((t - 0.30) / 0.20));
        const apexY = baseY - curH - (solo ? 4 : 6);
        const hRx = (solo ? 18 : 28) * hk;
        const hRy = hRx * 0.30;
        p.glow(cx, apexY, hRx * 0.9, C.gold, C.white, 0.7 * fade);
        p.ellipseArc(cx, apexY, hRx, hRy, 0, Math.PI * 2, C.gold, fade, 2);
        p.ellipseArc(cx, apexY, hRx * 0.88, hRy * 0.82, 0, Math.PI * 2, C.white, fade * 0.9, 1);
        // 정점을 관통하는 긴 십자 성광
        p.star4(cx, apexY + 2, (solo ? 16 : 24) * hk, C.goldHi, C.white, fade, 1.5);
        p.star4(cx, apexY + (solo ? 16 : 22), (solo ? 9 : 13) * hk, C.goldHi, C.white, fade, 1.2);

        // 좌우 위성 헤일로 + 내부 보조 헤일로
        const satY = baseY - curH * 0.48;
        [-0.86, 0.86].forEach((side) => {
          const lx = cx + side * domeR;
          p.ellipseArc(lx, satY, (solo ? 12 : 18) * hk, (solo ? 4 : 6) * hk, 0, Math.PI * 2, C.goldHi, 0.9 * fade, 1.5);
        });
        p.ellipseArc(cx, baseY - curH * 0.38, (solo ? 14 : 22) * hk, (solo ? 4 : 6) * hk, 0, Math.PI * 2, C.cyan, 0.8 * fade, 1);
      }
    }

    // 3. 우아한 곡선형 순백 픽셀 깃털 7장 부유 (0.28 ~ 1.0)
    if (t >= 0.28) {
      const fk = clamp01((t - 0.28) / 0.72);
      const feats = [
        { ax: -0.78, ay: 0.72, sz: 9,  ang: -0.6 },
        { ax: -0.32, ay: 0.62, sz: 11, ang:  0.5 },
        { ax:  0.65, ay: 0.78, sz: 8.5, ang: -0.8 },
        { ax:  0.84, ay: 0.36, sz: 8,  ang:  0.7 },
        { ax: -0.85, ay: 0.25, sz: 7.5, ang: -0.4 },
        { ax:  0.42, ay: 0.14, sz: 9,  ang:  0.3 },
        { ax:  0.10, ay: 0.86, sz: 7,  ang: -0.9 },
      ];
      feats.forEach((f, i) => {
        const fx = cx + f.ax * domeR + Math.sin(t * 4 + i) * 5;
        const fy = baseY - f.ay * domeH - fk * 14;
        p.detailedFeather(fx, fy, f.ang + Math.sin(t * 3 + i) * 0.25, f.sz * (solo ? 0.78 : 1), fade);
      });
    }
  }

  // ── [3] 스킬 2: 「심판의 빛」 5중 빛기둥·빛의 십자검·사파이어 왕관·궤도 리본 (Panel 3)
  function renderSkill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.50;
    const groundY = solo ? H * 0.78 : H * 0.44;
    const topY = 0;
    const spanW = solo ? W * 0.40 : W * 0.42;
    const fade = t < 0.76 ? 1 : 1 - (t - 0.76) / 0.24;

    // 5개 심판의 십자검 위치 (중앙이 가장 크고 강렬 — 표식 대상 강조!)
    const swords = [
      { x: cx - spanW * 0.92, y: groundY - 4,  s: 0.78, st: 0.14 },
      { x: cx - spanW * 0.48, y: groundY + 2,  s: 0.92, st: 0.08 },
      { x: cx,                y: groundY + 6,  s: 1.15, st: 0.02 },
      { x: cx + spanW * 0.48, y: groundY + 2,  s: 0.92, st: 0.08 },
      { x: cx + spanW * 0.92, y: groundY - 4,  s: 0.78, st: 0.14 },
    ];

    // 1. 적 앞줄 전체를 잇는 거대 황금 바닥 마법진 (0 ~ 1.0)
    const mIn = easeOut(clamp01(t / 0.20));
    p.cathedralCircle(cx, groundY + 4, spanW * 1.15 * (0.4 + mIn * 0.6), spanW * 0.28 * (0.4 + mIn * 0.6), -t * 1.4, fade, false);

    // 2. 5줄기 수직 황금·순백 빛기둥 + 빛의 십자검 강타 + 사파이어 불꽃 왕관
    swords.forEach((sw, idx) => {
      const lt = clamp01((t - sw.st) / (1 - sw.st));
      if (lt <= 0) return;

      const drop = easeOut(clamp01(lt / 0.22));
      const bw = (solo ? 10 : 18) * sw.s * (lt < 0.30 ? 1.15 : Math.max(0.35, 1 - (lt - 0.30) * 0.75));
      const curTipY = topY + (sw.y - topY) * drop;

      p.setMode(true);
      // 2-1) 수직 황금·순백 빛기둥
      p.rect(sw.x - bw * 0.85, topY, bw * 1.7, curTipY - topY, C.goldDk, 0.35 * fade);
      p.rect(sw.x - bw * 0.52, topY, bw * 1.04, curTipY - topY, C.gold, 0.62 * fade);
      p.rect(sw.x - bw * 0.26, topY, bw * 0.52, curTipY - topY, C.goldHi, 0.85 * fade);
      p.rect(sw.x - bw * 0.10, topY, Math.max(2, bw * 0.20), curTipY - topY, C.white, 0.95 * fade);

      // 2-2) 빛의 십자검 + 관통 황금 헤일로 고리
      const swordLen = (solo ? 34 : 58) * sw.s;
      p.holySword(sw.x, curTipY, swordLen, Math.max(2, Math.round(3.5 * sw.s)), fade, true);

      // 2-3) 지면 착탄 이후: 뾰족한 사파이어 불꽃 왕관 + 눈부신 황금 별빛 폭발!
      if (lt >= 0.20) {
        const ik = clamp01((lt - 0.20) / 0.80);
        const burstScale = ik < 0.15 ? (0.7 + (ik / 0.15) * 0.45) : (1.15 - ik * 0.25);
        p.sapphireCrown(sw.x, sw.y, (solo ? 17 : 28) * sw.s * burstScale, fade * 0.92);
        p.starburst(sw.x, sw.y, (solo ? 15 : 24) * sw.s * burstScale, C.goldHi, C.blue, fade, idx * 0.4);
      }
    });

    // 3. 5개 기둥 전체를 휘감는 3D 청백 궤도 바람 리본 (0.22 ~ 0.98)
    if (t >= 0.22) {
      const rk = clamp01((t - 0.22) / 0.78);
      const rY = groundY - (solo ? 24 : 38);
      p.orbitalRibbon(cx, rY, spanW * 1.18, (solo ? 18 : 26), t * 5.2, -0.08, C.blue, C.ice, fade * 0.9, 2);
      p.orbitalRibbon(cx, rY + 10, spanW * 1.05, (solo ? 14 : 20), t * 5.2 + Math.PI, 0.10, C.cyan, C.white, fade * 0.95, 2);

      // 흩날리는 깃털 & 별빛
      for (let i = 0; i < 6; i++) {
        const fx = cx + Math.sin(i * 2.1 + rk * 2.5) * spanW * 1.15;
        const fy = groundY - (i % 3) * (solo ? 18 : 30) - rk * 18;
        if (i % 2 === 0) p.detailedFeather(fx, fy, i * 0.8 + rk, solo ? 6 : 8, fade);
        else p.star4(fx, fy, solo ? 4 : 6, C.goldHi, C.white, fade);
      }
    }
  }

  // ── [4] 궁극기 (초기화 후 리마스터!): 「대천사 강림」 (Panel 4 완벽 리마스터!)
  function renderUlt(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.50;
    const floorY = solo ? H * 0.82 : H * 0.84;
    const wingY = solo ? H * 0.44 : H * 0.44;
    const haloY = solo ? H * 0.21 : H * 0.17;
    const sc = solo ? W / 230 : W / 245;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 0. 깊은 성당 밤하늘 대비 암전 (전장 합성 모드에서 보석처럼 빛나게!)
    if (!solo) {
      const dim = (t < 0.12 ? t / 0.12 : fade) * 0.68;
      p.setMode(false);
      p.rect(0, 0, W, H, C.navy, dim);
    }

    // ── PHASE 1 (0.00 ~ 1.0): 바닥 다층 성당 마법진 개방 + 수직 성광 커튼
    const mIn = easeOut(clamp01(t / 0.22));
    const circleRx = (solo ? W * 0.43 : W * 0.46) * (0.35 + mIn * 0.65);
    const circleRy = circleRx * 0.27;
    p.cathedralCircle(cx, floorY, circleRx, circleRy, t * 1.05, fade, true);

    // 바닥 마법진에서 하늘로 치솟는 무수한 수직 사파이어·황금 성광 스트림 (Panel 4 하단→상단 빛의 커튼!)
    if (t >= 0.08) {
      const sk = easeOut(clamp01((t - 0.08) / 0.28));
      const streams = solo ? 18 : 26;
      p.setMode(true);
      for (let i = 0; i < streams; i++) {
        const u = ((i + 0.5) / streams) * 2 - 1;
        const sx = cx + u * circleRx * 0.95;
        const baseOff = Math.sqrt(Math.max(0, 1 - u * u)) * circleRy;
        const yBot = floorY + baseOff * 0.55;
        const height = (solo ? H * 0.68 : H * 0.76) * sk * (0.45 + ((i * 7) % 5) * 0.14);
        const col = i % 4 === 0 ? C.goldHi : i % 2 === 0 ? C.blue : C.cyan;
        p.line(sx, yBot, sx, yBot - height, col, (0.32 + (i % 3) * 0.14) * fade, i % 5 === 0 ? 2 : 1);
      }
    }

    // ── PHASE 2-A (0.20 ~ 0.25): 강림 직전 눈부신 순백·황금 2프레임 임팩트!
    if (t >= 0.20 && t < 0.25) {
      p.setMode(true);
      p.rect(0, 0, W, H, C.white, t < 0.225 ? 0.42 : 0.22);
      p.starburst(cx, wingY, solo ? 56 : 110, C.goldHi, C.cyan, 1, 0.3);
    }

    // ── PHASE 2-B (0.22 ~ 1.0): 대천사 쌍익(우아한 황금·순백 곡선 날개) + 중앙 대십자검 + 상단 황금 헤일로!
    if (t >= 0.22) {
      const wk = clamp01((t - 0.22) / 0.28);
      const open = easeOutBack(wk);
      const breath = wk >= 1 ? Math.sin((t - 0.50) * 10) * 0.6 : 0;

      // 1) 뒤쪽 궤도 빛 리본 (날개 배후 깊숙한 청색 아크)
      p.orbitalRibbon(cx, wingY + 12 * sc, circleRx * 0.96, 34 * sc, t * 3.4 + Math.PI, -0.18, C.cobalt, C.blue, fade * 0.75, 2);

      // 2) 대천사 날개 리마스터 (하늘을 향해 웅장하게 뻗어 오르는 유기적 깃털 쌍익!)
      p.seraphWingsRemastered(cx, wingY, sc * (solo ? 0.92 : 1.08), Math.min(1.06, open), breath, fade);

      // 3) 중앙 거대 '성광의 대십자검' 수직 강림 (마법진 중심을 꿰뚫음!)
      const swDrop = easeOut(clamp01((t - 0.20) / 0.20));
      const swordTop = haloY + (solo ? 6 : 10);
      const curTipY = swordTop + (floorY - swordTop) * swDrop;
      const swordLen = Math.max(12, curTipY - swordTop);

      p.setMode(true);
      // 대십자검 배후 수직 성광 기둥
      const colW = (solo ? 10 : 18) * (t < 0.42 ? 1.25 : 0.85);
      p.rect(cx - colW, haloY, colW * 2, floorY - haloY, C.gold, 0.28 * fade);
      p.rect(cx - colW * 0.45, haloY, colW * 0.9, floorY - haloY, C.goldHi, 0.55 * fade);
      p.holySword(cx, curTipY, swordLen, solo ? 4 : 6, fade, false);

      // 대십자검 가드(중심 십자) 강렬한 십자 별빛
      const guardY = swordTop + swordLen * 0.26;
      p.star4(cx, guardY, (solo ? 24 : 42) * easeOut(wk), C.goldHi, C.white, fade, 1.0);
      // 바닥 관통점 눈부신 폭발 성광
      if (swDrop > 0.85) {
        p.starburst(cx, floorY, (solo ? 22 : 38), C.goldHi, C.blue, fade * 0.9, t * 0.6);
      }

      // 4) 상단 기울어진 황금 천사 헤일로 + 청색 이중 광환
      const hk = easeOut(clamp01((t - 0.22) / 0.18));
      const hRx = (solo ? 20 : 34) * hk;
      const hRy = hRx * 0.30;
      p.setMode(true);
      p.glow(cx, haloY, hRx * 1.1, C.blue, C.goldHi, 0.65 * fade);
      p.ellipseArc(cx, haloY, hRx * 1.45, hRy * 1.45, 0, Math.PI * 2, C.cyan, 0.65 * fade, 1.5, -0.06);
      p.ellipseArc(cx, haloY, hRx, hRy, 0, Math.PI * 2, C.gold, fade, 2.5);
      p.ellipseArc(cx, haloY, hRx * 0.90, hRy * 0.84, 0, Math.PI * 2, C.white, fade * 0.95, 1);

      // 5) 앞쪽 3D 입체 청백·황금 궤도 리본 3겹 고속 선회 (Panel 4의 핵심 생동감!)
      p.orbitalRibbon(cx, wingY + 26 * sc, circleRx * 0.88, 28 * sc, t * 4.4, 0.14, C.blue, C.ice, fade * 0.95, 2.5);
      p.orbitalRibbon(cx, wingY + 52 * sc, circleRx * 0.76, 22 * sc, t * 4.8 + 2.1, -0.12, C.gold, C.white, fade * 0.9, 2);
      p.orbitalRibbon(cx, wingY - 8 * sc,  circleRx * 0.62, 18 * sc, -t * 3.8 + 1.0, 0.10, C.cyan, C.white, fade * 0.85, 1.5);
    }

    // ── PHASE 3 (0.48 ~ 0.98): 전장 모드 전용 — 적 전체 6칸 도발 헤일로 + 세라 무적 성광 링
    if (!solo && t >= 0.48) {
      const pk = easeOut(clamp01((t - 0.48) / 0.20));
      const exs = [W * 0.21, W * 0.50, W * 0.79];
      const eys = [H * 0.16, H * 0.34];
      p.setMode(true);
      eys.forEach((ey) => {
        exs.forEach((ex) => {
          p.ellipseArc(ex, ey - 10, 14 * pk, 4.5 * pk, 0, Math.PI * 2, C.goldHi, fade * 0.95, 1.5);
          p.star4(ex, ey - 10, 6 * pk, C.goldHi, C.white, fade * 0.95);
        });
      });
    }

    // ── PHASE 2~4 (0.28 ~ 1.0): 정교한 곡선 흰 픽셀 깃털 + 수많은 반짝이는 십자 별빛!
    if (t >= 0.28) {
      const fk = clamp01((t - 0.28) / 0.72);
      const fCount = solo ? 10 : 16;
      for (let i = 0; i < fCount; i++) {
        const a = (i / fCount) * Math.PI * 2 + fk * 0.55;
        const rad = (0.35 + easeOut(fk) * (0.52 + (i % 3) * 0.16)) * (solo ? W * 0.46 : W * 0.52);
        const fx = cx + Math.cos(a) * rad;
        const fy = wingY + Math.sin(a) * rad * 0.75 + fk * fk * 22;
        p.detailedFeather(fx, fy, a + 0.9 + Math.sin(t * 4 + i) * 0.3, (solo ? 7 : 9.5) * (0.78 + (i % 3) * 0.15), fade, i % 3 === 0 ? C.goldHi : C.ice);
      }

      // 반짝이는 4각 픽셀 별빛 36개 (Panel 4 별빛 밀도!)
      const sCount = solo ? 24 : 36;
      for (let i = 0; i < sCount; i++) {
        const sx = ((i * 73 + 19) % 94 + 3) / 100 * W;
        const sy = ((i * 41 + 11) % 86 + 6) / 100 * H - fk * 12;
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 9 + i * 1.7));
        const sz = (i % 4 === 0 ? 6.5 : i % 2 === 0 ? 4 : 2.2) * (solo ? 0.72 : 1) * twinkle;
        p.star4(sx, sy, sz, i % 3 === 0 ? C.goldHi : C.cyan, C.white, fade * twinkle);
      }
    }
  }

  const RENDERERS = {
    basic: renderBasic,
    skill1: renderSkill1,
    skill2: renderSkill2,
    ult: renderUlt,
  };

  // =========================================================================
  // 5. 인터랙티브 무대 컨트롤러 & 스프라이트 시트 생성기
  // =========================================================================
  const $ = (id) => document.getElementById(id);
  const canvas = $("vfx-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const stageFrame = $("stage-frame");
  const bannerEl = $("stage-banner");
  const floatLayer = $("float-layer");
  const sheetStrip = $("sheet-strip");
  const sheetTitle = $("sheet-title");
  const sheetMeta = $("sheet-meta");
  const frameCaption = $("frame-caption");
  const toastEl = $("toast");

  const state = {
    skill: "ult",
    mode: "battle",
    speed: 1,
    loop: false,
    grid: false,
    raf: 0,
    playing: false,
    showcaseQueue: [],
  };

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 1800);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`${label} 복사 완료`));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`${label} 복사 완료`);
    }
  }

  function resetSlots() {
    document.querySelectorAll(".unit-slot").forEach((el) => {
      el.classList.remove("hit-flash", "cast-pop", "shield-glow", "invul-glow");
      const sh = el.querySelector(".u-sh");
      if (sh) sh.style.width = "0%";
      const tags = el.querySelector(".u-tags");
      if (tags) tags.innerHTML = "";
    });
    floatLayer.innerHTML = "";
  }

  function slotEl(name) {
    return document.querySelector(`.unit-slot[data-slot="${name}"]`);
  }

  function addPop(slotName, text, cls = "atk", dy = 0) {
    if (state.mode !== "battle") return;
    const el = slotEl(slotName);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const fr = stageFrame.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = `dmg-pop ${cls}`;
    d.textContent = text;
    d.style.left = `${((r.left - fr.left + r.width / 2) / fr.width) * 100}%`;
    d.style.top = `${((r.top - fr.top + r.height * 0.45 + dy) / fr.height) * 100}%`;
    floatLayer.appendChild(d);
    setTimeout(() => d.remove(), 950);
  }

  function setTag(slotName, text, cls) {
    const el = slotEl(slotName);
    if (!el) return;
    const box = el.querySelector(".u-tags");
    if (!box) return;
    const s = document.createElement("span");
    s.className = `u-tag ${cls}`;
    s.textContent = text;
    box.appendChild(s);
  }

  function triggerShake(big) {
    stageFrame.classList.remove("shake-sm", "shake-lg");
    void stageFrame.offsetWidth;
    stageFrame.classList.add(big ? "shake-lg" : "shake-sm");
  }

  function showBanner(sk) {
    bannerEl.textContent = `[${sk.slot}] ${sk.name}`;
    bannerEl.classList.remove("hidden");
  }

  function playSkill(skillId) {
    cancelAnimationFrame(state.raf);
    state.skill = skillId;
    const sk = SKILLS[skillId];
    if (!sk) return;

    document.querySelectorAll(".sk-btn").forEach((b) => b.classList.toggle("active", b.dataset.skill === skillId));
    renderSpriteStrip(skillId);

    resetSlots();
    showBanner(sk);
    const seraEl = slotEl("sera");
    if (seraEl) seraEl.classList.add("cast-pop");

    const t0 = performance.now();
    const dur = sk.duration / state.speed;
    let triggeredMid = false;
    let triggeredLate = false;
    let ultStep1 = false;
    let ultStep2 = false;
    state.playing = true;

    function loop(now) {
      const t = clamp01((now - t0) / dur);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const painter = createPainter(ctx, canvas.width, canvas.height);
      RENDERERS[skillId](painter, canvas.width, canvas.height, t, { soloSprite: false });

      // 궁극기 리마스터 리듬 피드백
      if (skillId === "ult") {
        if (!ultStep1 && t >= 0.22) {
          ultStep1 = true;
          triggerShake(true);
          if (seraEl) {
            seraEl.classList.add("invul-glow");
            setTag("sera", "무적 1턴", "invul");
            addPop("sera", "대천사 강림 · 무적!", "gold");
          }
        }
        if (!ultStep2 && t >= 0.50) {
          ultStep2 = true;
          triggerShake(false);
          ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => {
            const u = slotEl(id);
            if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
            setTag(id, "도발", "taunt");
            addPop(id, "도발!", "gold");
          });
          ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
            const u = slotEl(id);
            if (u) u.classList.add("shield-glow");
            setTag(id, "받피감-20%", "dr");
            if (id !== "sera") addPop(id, "받피감-20%", "buff");
          });
        }
      }

      if (skillId !== "ult" && !triggeredMid && t >= 0.45) {
        triggeredMid = true;
        if (skillId === "basic") {
          const ef1 = slotEl("ef1");
          if (ef1) { ef1.classList.add("hit-flash"); setTimeout(() => ef1.classList.remove("hit-flash"), 220); }
          triggerShake(false);
          addPop("ef1", "-1,420", "atk");
        } else if (skillId === "skill1") {
          ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
            const u = slotEl(id);
            if (!u) return;
            u.classList.add("shield-glow");
            const sh = u.querySelector(".u-sh");
            if (sh) sh.style.width = "34%";
            setTag(id, "보호막", "shield");
            addPop(id, "보호막 +6%", "buff");
          });
        } else if (skillId === "skill2") {
          triggerShake(true);
          ["ef0", "ef1", "ef2"].forEach((id) => {
            const u = slotEl(id);
            if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 260); }
            addPop(id, id === "ef1" ? "-2,180" : "-1,860", id === "ef1" ? "crit" : "atk");
            setTag(id, "도발", "taunt");
            if (id === "ef1") addPop(id, "표식 도발+20%p!", "gold", 16);
          });
        }
      }

      if (!triggeredLate && t >= 0.56 && skillId === "basic") {
        triggeredLate = true;
        if (seraEl) {
          seraEl.classList.add("shield-glow");
          const sh = seraEl.querySelector(".u-sh");
          if (sh) sh.style.width = "22%";
          setTag("sera", "보호막", "shield");
          addPop("sera", "보호막 +4%", "buff");
        }
      }

      if (t < 1) {
        state.raf = requestAnimationFrame(loop);
      } else {
        state.playing = false;
        if (seraEl) seraEl.classList.remove("cast-pop");
        if (state.showcaseQueue.length) {
          const next = state.showcaseQueue.shift();
          setTimeout(() => playSkill(next), 380 / state.speed);
        } else if (state.loop) {
          setTimeout(() => { if (state.loop) playSkill(skillId); }, 420 / state.speed);
        } else {
          setTimeout(() => bannerEl.classList.add("hidden"), 700);
        }
      }
    }

    state.raf = requestAnimationFrame(loop);
  }

  function renderSpriteStrip(skillId) {
    const sk = SKILLS[skillId];
    sheetTitle.textContent = `스프라이트 시트 프레임 분해 — ${sk.slot} ${sk.name} (${sk.frames}프레임)`;
    sheetMeta.textContent = `${sk.size}×${sk.size}px · 가로 ${sk.frames}컷 · HD 성광 도트`;
    sheetStrip.innerHTML = "";
    frameCaption.textContent = `각 프레임을 클릭하면 무대에서 해당 컷의 동작 설명과 정지 화면을 자세히 볼 수 있습니다.`;

    for (let i = 0; i < sk.frames; i++) {
      const tile = document.createElement("div");
      tile.className = "frame-tile";
      const cv = document.createElement("canvas");
      cv.width = sk.size;
      cv.height = sk.size;
      const fctx = cv.getContext("2d");
      fctx.imageSmoothingEnabled = false;
      fctx.fillStyle = "#0B1024";
      fctx.fillRect(0, 0, sk.size, sk.size);
      const t = (i + 0.5) / sk.frames;
      RENDERERS[skillId](createPainter(fctx, sk.size, sk.size), sk.size, sk.size, t, { soloSprite: true });

      const label = document.createElement("span");
      label.textContent = `F${i + 1}`;
      tile.appendChild(cv);
      tile.appendChild(label);

      tile.addEventListener("click", () => {
        cancelAnimationFrame(state.raf);
        state.loop = false;
        state.showcaseQueue = [];
        $("btn-loop").textContent = "🔁 반복: OFF";
        $("btn-loop").classList.remove("active");
        document.querySelectorAll(".frame-tile").forEach((x) => x.classList.remove("selected"));
        tile.classList.add("selected");
        frameCaption.textContent = sk.frameDescs[i] || `F${i + 1} 프레임`;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        RENDERERS[skillId](createPainter(ctx, canvas.width, canvas.height), canvas.width, canvas.height, t, { soloSprite: false });
        showBanner({ slot: `${sk.slot} · F${i + 1}/${sk.frames}`, name: sk.name });
      });

      sheetStrip.appendChild(tile);
    }
  }

  function downloadSpriteSheet() {
    const sk = SKILLS[state.skill];
    const out = document.createElement("canvas");
    out.width = sk.size * sk.frames;
    out.height = sk.size;
    const octx = out.getContext("2d");
    octx.imageSmoothingEnabled = false;
    for (let i = 0; i < sk.frames; i++) {
      const tmp = document.createElement("canvas");
      tmp.width = sk.size;
      tmp.height = sk.size;
      const tctx = tmp.getContext("2d");
      tctx.imageSmoothingEnabled = false;
      const t = (i + 0.5) / sk.frames;
      RENDERERS[state.skill](createPainter(tctx, sk.size, sk.size), sk.size, sk.size, t, { soloSprite: true });
      octx.drawImage(tmp, i * sk.size, 0);
    }
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sera_${sk.id}_${sk.size}x${sk.size}_${sk.frames}f.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`${sk.name} 스프라이트 시트 PNG 저장됨`);
    }, "image/png");
  }

  // =========================================================================
  // 6. 팔레트 · 프롬프트 스튜디오 렌더링
  // =========================================================================
  function renderStudio() {
    $("palette-grid").innerHTML = PALETTE.map(
      (p) => `
      <button class="pal-chip" type="button" data-copy="${p.hex}" data-label="${p.name} (${p.hex})">
        <span class="pal-sw" style="background:${p.hex}"></span>
        <span class="pal-info"><b>${p.name}</b><small>${p.hex} · ${p.role}</small></span>
      </button>`
    ).join("");

    $("neg-text").textContent = NEGATIVE_PROMPT;

    $("prompt-cards").innerHTML = Object.values(SKILLS)
      .map(
        (sk) => `
      <article class="p-card">
        <div class="p-card-top">
          <div class="p-card-title">
            <span class="sk-tag ${sk.slotCls}">${sk.slot}</span>
            <h3>${sk.name}</h3>
            <span class="p-size">${sk.size}×${sk.size}px · ${sk.frames}F</span>
          </div>
          <button class="btn-outline-sm" type="button" data-play-jump="${sk.id}">▶ 무대에서 시연</button>
        </div>

        <div class="p-effect"><b>스킬 효과:</b> ${sk.effect}</div>
        <p class="p-intent">${sk.intent}</p>

        <ul class="frame-list">
          ${sk.frameDescs.map((d) => `<li>${d}</li>`).join("")}
        </ul>

        <div class="prompt-block">
          <div class="prompt-head">
            <span class="p-label">영문 AI 도트 스프라이트 시트 프롬프트 (추천)</span>
            <button class="btn-copy" type="button" data-copy-prompt="${sk.id}:en">📋 영문 복사</button>
          </div>
          <pre class="prompt-code">${sk.promptEn}</pre>
        </div>

        <div class="prompt-block">
          <div class="prompt-head">
            <span class="p-label ko">한글 프롬프트</span>
            <button class="btn-copy" type="button" data-copy-prompt="${sk.id}:ko">📋 한글 복사</button>
          </div>
          <pre class="prompt-code">${sk.promptKo}</pre>
        </div>
      </article>`
      )
      .join("");
  }

  // =========================================================================
  // 7. 이벤트 바인딩 & 리마스터 궁극기 첫 화면 자동 시연
  // =========================================================================
  document.addEventListener("click", (e) => {
    const skBtn = e.target.closest(".sk-btn");
    if (skBtn) {
      state.showcaseQueue = [];
      playSkill(skBtn.dataset.skill);
      return;
    }

    const jumpBtn = e.target.closest("[data-play-jump]");
    if (jumpBtn) {
      state.showcaseQueue = [];
      stageFrame.scrollIntoView({ behavior: "smooth", block: "center" });
      playSkill(jumpBtn.dataset.playJump);
      return;
    }

    const spBtn = e.target.closest(".sp-btn");
    if (spBtn) {
      state.speed = parseFloat(spBtn.dataset.sp) || 1;
      document.querySelectorAll(".sp-btn").forEach((b) => b.classList.toggle("active", b === spBtn));
      playSkill(state.skill);
      return;
    }

    const copyEl = e.target.closest("[data-copy]");
    if (copyEl) {
      copyText(copyEl.dataset.copy, copyEl.dataset.label);
      return;
    }

    const cpPrompt = e.target.closest("[data-copy-prompt]");
    if (cpPrompt) {
      const [id, lang] = cpPrompt.dataset.copyPrompt.split(":");
      const sk = SKILLS[id];
      if (!sk) return;
      copyText(lang === "en" ? sk.promptEn : sk.promptKo, `${sk.name} ${lang === "en" ? "영문" : "한글"} 프롬프트`);
    }
  });

  $("btn-play").addEventListener("click", () => {
    state.showcaseQueue = [];
    playSkill(state.skill);
  });

  $("btn-showcase").addEventListener("click", () => {
    state.loop = false;
    $("btn-loop").textContent = "🔁 반복: OFF";
    $("btn-loop").classList.remove("active");
    state.showcaseQueue = ["skill1", "skill2", "ult"];
    playSkill("basic");
  });

  $("btn-loop").addEventListener("click", () => {
    state.loop = !state.loop;
    $("btn-loop").textContent = `🔁 반복: ${state.loop ? "ON" : "OFF"}`;
    $("btn-loop").classList.toggle("active", state.loop);
    if (state.loop && !state.playing) playSkill(state.skill);
  });

  $("btn-grid").addEventListener("click", () => {
    state.grid = !state.grid;
    $("grid-overlay").classList.toggle("hidden", !state.grid);
    $("btn-grid").classList.toggle("active", state.grid);
  });

  $("mode-battle").addEventListener("click", () => {
    state.mode = "battle";
    stageFrame.classList.remove("solo-mode");
    stageFrame.classList.add("battle-mode");
    $("mode-battle").classList.add("active");
    $("mode-solo").classList.remove("active");
  });

  $("mode-solo").addEventListener("click", () => {
    state.mode = "solo";
    stageFrame.classList.remove("battle-mode");
    stageFrame.classList.add("solo-mode");
    $("mode-solo").classList.add("active");
    $("mode-battle").classList.remove("active");
    floatLayer.innerHTML = "";
  });

  $("btn-dl-sheet").addEventListener("click", downloadSpriteSheet);
  $("btn-copy-neg").addEventListener("click", () => copyText(NEGATIVE_PROMPT, "공통 네거티브 프롬프트"));

  renderStudio();
  playSkill("ult");
})();
