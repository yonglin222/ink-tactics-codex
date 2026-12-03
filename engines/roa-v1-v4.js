(function () {
  // #02 로아 (ROA) — 바다를 달리는 해적 선장 (광휘 · 탱커 · 서사)
  // 4종 모든 스킬(기본공격 · 닻 내려! · 대포 일제사격 · 해적 깃발) × 4버전(v1~v4) = 16종 오리지널 도트 VFX
  // * 고정 부정 프롬프트(Negative Lock) 없음 — 버전별 자유 팔레트 & 개방형 프롬프트 구성

  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp01(t); return t * t * t; }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // 공통 픽셀 페인터 (버전별 팔레트를 주입해 자유롭게 색·스타일 변주!)
  function createPainter(ctx, W, H) {
    function px(x, y, color, alpha = 1) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      if (ix < 0 || iy < 0 || ix >= W || iy >= H || alpha <= 0) return;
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

    function ring(cx, cy, rx, ry, color, alpha = 1, thick = 1.2) {
      if (rx < 1 || ry < 1 || alpha <= 0.02) return;
      const steps = Math.max(24, Math.ceil(Math.PI * (rx + ry) * 1.4));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        px(x, y, color, alpha);
        if (thick > 1.2) {
          px(x + 1, y, color, alpha);
          px(x, y + 1, color, alpha);
        }
      }
    }

    function star4(cx, cy, r, color, coreColor, alpha = 1) {
      const ir = Math.floor(r);
      if (ir < 1 || alpha <= 0.02) return;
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
      if (ir < 1) return;
      line(cx, cy - ir, cx + ir, cy, color, alpha);
      line(cx + ir, cy, cx, cy + ir, color, alpha);
      line(cx, cy + ir, cx - ir, cy, color, alpha);
      line(cx - ir, cy, cx, cy - ir, color, alpha);
    }

    function arc(cx, cy, rx, ry, a0, a1, color, alpha = 1, thick = 2) {
      const steps = Math.max(16, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 0.9));
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * (i / steps);
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        if (thick <= 1) px(x, y, color, alpha);
        else rect(x - Math.floor(thick / 2), y - Math.floor(thick / 2), thick, thick, color, alpha);
      }
    }

    // 공용 픽셀 오브젝트: 거대 해적 닻
    function anchor(cx, cy, s, colOut, colBody, colHi, alpha = 1) {
      if (alpha <= 0.02) return;
      // 상단 고리
      ring(cx, cy - 22 * s, 5 * s, 5 * s, colOut, alpha, 2);
      ring(cx, cy - 22 * s, 4 * s, 4 * s, colHi, alpha, 1);
      // 중앙 기둥
      rect(cx - 3.5 * s, cy - 17 * s, 7 * s, 32 * s, colOut, alpha);
      rect(cx - 2 * s, cy - 16 * s, 4 * s, 30 * s, colBody, alpha);
      rect(cx - 1 * s, cy - 16 * s, 1.5 * s, 30 * s, colHi, alpha);
      // 가로 횡봉
      rect(cx - 13 * s, cy - 11 * s, 26 * s, 5 * s, colOut, alpha);
      rect(cx - 12 * s, cy - 10 * s, 24 * s, 3 * s, colHi, alpha);
      // 하단 반원 닻날(U자 곡선 + 양쪽 갈고리 화살촉)
      arc(cx, cy + 4 * s, 16 * s, 14 * s, 0.15, Math.PI - 0.15, colOut, alpha, Math.max(3, Math.round(5 * s)));
      arc(cx, cy + 4 * s, 16 * s, 14 * s, 0.18, Math.PI - 0.18, colBody, alpha, Math.max(2, Math.round(3 * s)));
      arc(cx, cy + 3 * s, 15 * s, 13 * s, 0.3, Math.PI - 0.3, colHi, alpha * 0.85, 1);
      // 좌우 닻날 삼각 촉
      [-1, 1].forEach((side) => {
        const tx = cx + side * 16 * s;
        const ty = cy + 6 * s;
        diamond(tx, ty, 5 * s, colOut, alpha);
        diamond(tx, ty, 3.5 * s, colHi, alpha);
      });
    }

    // 공용 픽셀 오브젝트: 펄럭이는 해적 깃발 (해골/나침반 문장 포함)
    function pirateFlag(poleX, topY, poleH, flagW, flagH, t, colOut, colFlag, colTrim, colEmblem, colCore, alpha = 1) {
      if (alpha <= 0.02) return;
      // 깃대
      rect(poleX - 2, topY, 5, poleH, colOut, alpha);
      rect(poleX - 1, topY, 3, poleH, colTrim, alpha);
      rect(poleX, topY, 1, poleH, colCore, alpha);
      star4(poleX, topY - 2, 5, colTrim, colCore, alpha);

      // 펄럭이는 깃발 천 (사인 파형)
      for (let x = 2; x < flagW; x++) {
        const u = x / flagW;
        const wave = Math.sin(u * 5.2 - t * 13) * (2.5 + u * 4.5);
        const y0 = topY + 3 + wave;
        // 끝단 제비꼬리(V컷)
        const vCut = u > 0.82 ? ((u - 0.82) / 0.18) * (flagH * 0.38) : 0;
        for (let y = 0; y < flagH; y++) {
          if (vCut > 0 && Math.abs(y - flagH * 0.5) < vCut) continue;
          const isEdge = y <= 1 || y >= flagH - 2 || x === 2 || x >= flagW - 2;
          const col = isEdge ? colTrim : ((x + Math.floor(wave)) % 7 === 0 ? colOut : colFlag);
          px(poleX + x, y0 + y, col, alpha);
        }
      }
      // 깃발 중앙 문장 (해골 + 교차 커틀러스 심볼)
      const ex = poleX + flagW * 0.44;
      const ey = topY + 3 + flagH * 0.48 + Math.sin(0.44 * 5.2 - t * 13) * 4.5;
      line(ex - 9, ey - 6, ex + 9, ey + 6, colTrim, alpha, 2);
      line(ex + 9, ey - 6, ex - 9, ey + 6, colTrim, alpha, 2);
      circle(ex, ey - 1, 5, colEmblem, alpha);
      rect(ex - 3, ey + 2, 6, 3, colEmblem, alpha);
      px(ex - 2, ey - 1, colOut, alpha);
      px(ex + 2, ey - 1, colOut, alpha);
      px(ex, ey + 1, colOut, alpha);
    }

    // 공용 픽셀 오브젝트: 8방위 항해 나침반
    function compassRose(cx, cy, r, rot, colOut, colMain, colHi, colCore, alpha = 1) {
      if (r < 4 || alpha <= 0.02) return;
      ring(cx, cy, r, r, colOut, alpha, 2);
      ring(cx, cy, r * 0.88, r * 0.88, colMain, alpha, 1.5);
      for (let i = 0; i < 8; i++) {
        const a = rot + (i * Math.PI) / 4;
        const len = i % 2 === 0 ? r * 1.18 : r * 0.72;
        const x1 = cx + Math.cos(a) * len;
        const y1 = cy + Math.sin(a) * len;
        line(cx, cy, x1, y1, i % 2 === 0 ? colHi : colMain, alpha, i % 2 === 0 ? 2 : 1);
      }
      star4(cx, cy, r * 0.35, colHi, colCore, alpha);
    }

    // 공용 픽셀 오브젝트: 대포 폭발 (화염 + 연기 + 불티)
    function cannonBoom(cx, cy, progress, scale, colDark, colMid, colHi, colCore, alpha = 1) {
      if (progress <= 0 || progress >= 1) return;
      const k = easeOut(progress);
      const a = (1 - progress * 0.85) * alpha;
      const R = scale * (0.4 + k * 1.1);
      // 외곽 연기 구름 5개
      for (let i = 0; i < 5; i++) {
        const ang = i * 1.26 + 0.3;
        circle(cx + Math.cos(ang) * R * 0.55, cy + Math.sin(ang) * R * 0.55, R * 0.45, colDark, a * 0.75);
      }
      circle(cx, cy, R * 0.75, colMid, a);
      circle(cx, cy, R * 0.46, colHi, a);
      if (progress < 0.45) circle(cx, cy, R * 0.25, colCore, 1);
      ring(cx, cy, R * 1.15, R * 1.15, colHi, a * 0.85, 1.5);
      // 사방 불티 스파크 8개
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.2;
        const d = R * (0.85 + k * 0.85);
        px(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, i % 2 ? colCore : colHi, a);
        px(cx + Math.cos(ang) * d + 1, cy + Math.sin(ang) * d, colHi, a);
      }
    }

    return { px, rect, line, circle, ring, star4, diamond, arc, anchor, pirateFlag, compassRose, cannonBoom };
  }

  // 랜덤 4회 대포 타겟 슬롯 (로아 스킬2 공용 좌표)
  function getCannonTargets(W, H, solo) {
    if (solo) {
      return [
        { x: W * 0.28, y: H * 0.36, slot: "ef0", at: 0.18 },
        { x: W * 0.72, y: H * 0.28, slot: "eb2", at: 0.34 },
        { x: W * 0.46, y: H * 0.58, slot: "ef1", at: 0.50 },
        { x: W * 0.68, y: H * 0.64, slot: "eb1", at: 0.66 },
      ];
    }
    return [
      { x: W * 0.21, y: H * 0.35, slot: "ef0", at: 0.22 },
      { x: W * 0.79, y: H * 0.16, slot: "eb2", at: 0.38 },
      { x: W * 0.50, y: H * 0.35, slot: "ef1", at: 0.54 },
      { x: W * 0.50, y: H * 0.16, slot: "eb1", at: 0.70 },
    ];
  }

  // =========================================================================
  // 🏴‍☠️ VERSION 1: 호박풍 & 해수 정통 해적 (일러스트 원색 직결 정통판)
  // =========================================================================
  const PAL_V1 = [
    { key: "core",  name: "해수 포말 순백", hex: "#FFFDF2", role: "코어 섬광 · 물보라" },
    { key: "hi",    name: "호박금 하이라이트", hex: "#FFE28A", role: "바람 리본 · 깃발 금장" },
    { key: "gold",  name: "호박금", hex: "#F2A93B", role: "코트 안감 · 반격 나침반" },
    { key: "crim",  name: "선장 진홍", hex: "#C93838", role: "해적 깃발 · 참격 궤적" },
    { key: "dkRed", name: "심홍 음영", hex: "#7A1922", role: "깃발 주름 · 화염 외곽" },
    { key: "aqua",  name: "청록 물보라", hex: "#7AE8DF", role: "파도 물보라 · 깃털" },
    { key: "teal",  name: "해수 청록", hex: "#2EA6A6", role: "바다 충격파 · 해수" },
    { key: "iron",  name: "흑철 닻", hex: "#4D566B", role: "닻 · 포탄 · 사슬" },
    { key: "out",   name: "선체 외곽흑", hex: "#1B1A26", role: "칼각 윤곽선" },
    { key: "bg",    name: "밤바다 먹색", hex: "#0C0D16", role: "배경 암전" },
  ];
  const C1 = Object.fromEntries(PAL_V1.map((x) => [x.key, x.hex]));

  const V1_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격", slotCls: "basic",
      name: "「갈고리 호박 참격」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 960,
      intent: "로아 오른손의 금장 갈고리가 진홍·호박금 바람 궤적을 그리며 적을 대각선으로 베고, 로아 주위에 황금 반격 나침반 고리(반격 1회)가 감기는 경쾌한 정통 해적 연출.",
      frameDescs: [
        "F1: 로아 갈고리에 호박금 바람과 청록 물보라 응축",
        "F2: 적 전열을 향해 날카로운 진홍·호박금 갈고리 대각선 참격 발동",
        "F3: 타격 지점에 순백·호박금 십자 섬광과 청록 물방울 6개 비산",
        "F4: 참격 잔광이 흩어지며 로아 쪽으로 황금 바람 회귀",
        "F5: 로아 주위에 회전하는 황금 반격 고리 & 4방향 갈고리 마크 점등",
        "F6: 반격 자세 고리가 은은히 남으며 마무리",
      ],
      promptEn:
        "2D pixel art RPG basic attack VFX sprite sheet, 6 horizontal frames (64x64px each), pirate captain amber-gold wind & crimson hook slash: sweeping diagonal crimson (#C93838) and amber-gold (#F2A93B) crescent hook slash trailed by turquoise sea-spray droplets (#7AE8DF), crisp starburst impact flash, followed by a spinning golden counter-stance ring around the caster, vibrant crisp pixel art with Bayer dithering on dark sea background (#0C0D16)",
      promptKo:
        "2D 픽셀 아트 RPG 기본공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), 해적 선장의 호박금 바람 & 진홍 갈고리 참격: 진홍(#C93838)과 호박금(#F2A93B) 대각선 갈고리 참격에 청록 물보라(#7AE8DF)가 흩날리고, 타격 십자 섬광 직후 시전자 주위에 회전하는 황금 반격 고리 전개, 선명한 도트 질감과 Bayer 디더링, 밤바다 배경(#0C0D16)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려!」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1380,
      intent: "거대한 흑철·호박금 해적 닻이 쇠사슬을 끌며 전장 중앙에 묵직하게 떨어지고, 청록 해수 충격파가 적 6칸에 도발 닻 낙인을 새기며 로아에 흑철 사슬 방어막 전개.",
      frameDescs: [
        "F1: 상공에서 황금빛 쇠사슬과 거대 흑철 닻 출현",
        "F2: 닻이 수직 급강하하며 호박금 속도선 형성",
        "F3: 전장 중앙에 닻 충돌! 순백·청록 2프레임 충격 임팩트",
        "F4: 충돌 지점에서 거대한 청록 해수 물보라 충격파 확산",
        "F5: 적 6칸 위로 붉은·황금 도발 닻 표식 일제히 점등",
        "F6: 로아 주위에 흑철 쇠사슬 & 호박금 방어 결계(+25%) 완성",
        "F7: 물보라와 닻 잔광이 Bayer 디더링으로 흩어짐",
        "F8: 거대 닻이 바다 물거품으로 승화하며 종료",
      ],
      promptEn:
        "2D pixel art RPG tank taunt skill VFX sprite sheet, 8 horizontal frames (96x96px each), 'Drop Anchor!' pirate captain skill: colossal dark-iron and amber-gold ship anchor (#4D566B, #F2A93B) dropping vertically on a rattling iron chain, explosive splash of turquoise sea-spray (#2EA6A6, #7AE8DF) and concentric shockwave rings across enemies, miniature crimson-gold taunt anchor marks, and a reinforced iron-chain defense ring around the caster, crisp pixel art on dark sea background (#0C0D16)",
      promptKo:
        "2D 픽셀 아트 RPG 탱커 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '닻 내려!' 해적 선장 스킬: 쇠사슬에 매달린 거대한 흑철·호박금 닻(#4D566B·#F2A93B)이 수직 낙하해 충돌하며 청록 해수 물보라(#2EA6A6·#7AE8DF)와 충격파 확산, 적 위치에 진홍·황금 도발 닻 마크, 시전자 주위에 쇠사슬 방어 링 전개, 선명한 도트 연출, 배경(#0C0D16)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2", slotCls: "s2",
      name: "「대포 일제사격」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1520,
      intent: "전장 하단 좌우에서 4발의 적열 대포알이 포물선 불꽃 꼬리를 그리며 엇갈려 날아가 랜덤 적 4곳에 연속 화염·화약연기 폭발을 일으키는 호쾌한 포격 연출.",
      frameDescs: [
        "F1: 하단 좌우에서 화약 섬광과 함께 1·2번 대포알 발사",
        "F2: 1번 포탄이 적 전열에 명중하며 호박금·진홍 화염 폭발",
        "F3: 2번 포탄이 적 후열 우측에 명중하며 연쇄 폭발 & 불티 비산",
        "F4: 3·4번 포탄이 포물선 연기 궤적을 그리며 교차 비행",
        "F5: 3번 포탄 적 중앙 명중! 강렬한 순백 코어 폭발",
        "F6: 4번 포탄 적 보스 명중! 최대 크기 화염·연기 4연타 피니시",
        "F7: 4개 피격 지점에 화약 연기와 호박금 불똥이 퍼짐",
        "F8: 포연이 디더링으로 걷히며 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG multi-hit barrage VFX sprite sheet, 8 horizontal frames (96x96px each), 'Broadside Cannon Volley' pirate artillery skill: four glowing iron cannonballs trailing fiery amber-gold (#F2A93B) and crimson (#C93838) smoke arcs, striking four staggered positions with punchy cartoon-crisp pixel fireballs, expanding shock rings, dark gunpowder smoke puffs, and flying embers, dynamic action pixel art on dark background (#0C0D16)",
      promptKo:
        "2D 픽셀 아트 RPG 다단 히트 포격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '대포 일제사격' 해적 포격 스킬: 호박금(#F2A93B)·진홍(#C93838) 화염과 연기 포물선을 그리며 날아가는 4발의 적열 포탄이 시차를 두고 4곳에 연쇄 화염구 폭발, 충격 링, 화약 연기 구름, 사방 불티 스파크를 일으키는 역동적 도트 이펙트, 배경(#0C0D16)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v1 정통", slotCls: "ult",
      name: "「해적 깃발 · 대항해의 순풍」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3150,
      intent: "v1 정통 해적 시안: 거대한 진홍·호박금 해적 깃발이 돛대와 함께 전장 중앙에 쾅! 꽂히며 호박금 순풍 리본과 청록 물보라 소용돌이가 아군 전체(공·방 +15%)를 감싸고, 로아 주위에 3개의 회전 반격 갈고리 칼날 전개.",
      frameDescs: [
        "F1: 밤바다 암전 속 상공에서 황금 깃대 빛줄기 급강하",
        "F2: 거대한 진홍 해골 해적 깃발이 전장 중앙에 쾅! 꽂힘",
        "F3: 깃발 착지 충격파! 순백·호박금 2프레임 섬광 임팩트",
        "F4: 진홍 해적 깃발이 강풍을 맞으며 역동적으로 펼쳐져 펄럭임",
        "F5: 깃발 뒤로 로아의 상징인 호박금 바람 리본 & 청록 물보라 소용돌이 확산",
        "F6: 아군 6칸 위로 황금 순풍 기류와 공·방 상승 화살표 빛기둥 상승",
        "F7: 아군 전체에 진홍·호박금 해적 선단 오라 링 점등",
        "F8: 로아 주위에 3개의 빛나는 황금 반격 칼날(반격 3회) 궤도 전개",
        "F9: 해적 깃발·호박금 바람·청록 물보라·3반격 칼날 절정 합주",
        "F10: 펄럭이는 깃발 주변으로 황금 불꽃과 청록 물방울 24개 비상",
        "F11: 깃발과 순풍이 Bayer 디더링으로 서서히 승화",
        "F12: 로아의 3반격 칼날 잔상만 반짝이며 마무리",
      ],
      promptEn:
        "2D pixel art RPG ultimate skill VFX sprite sheet, 12 horizontal frames (128x128px each), 'Hoist the Pirate Flag!' pirate captain buff ultimate: colossal crimson-and-gold skull-and-cutlass pirate flag (#C93838, #F2A93B, #FFFDF2) slamming down center stage on a gleaming golden mast with a 2-frame impact flash, billowing dramatically in swirling amber-gold tailwind ribbons and turquoise sea-spray splashes (#2EA6A6, #7AE8DF), rising golden attack-and-defense buff pillars across allies, and three orbiting golden counter-blades glowing around the captain, crisp pixel art with Bayer dithering on dark sea background (#0C0D16)",
      promptKo:
        "2D 픽셀 아트 RPG 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '해적 깃발 · 대항해의 순풍': 황금 깃대에 달린 거대한 진홍·호박금 해골 해적 깃발(#C93838·#F2A93B)이 중앙에 꽂히며 2프레임 섬광 임팩트, 로아의 상징인 호박금 순풍 리본과 청록 해수 물보라(#2EA6A6·#7AE8DF)가 휘감아 돌며 아군 전체에 공·방 상승 빛기둥 전개, 선장 주위에 회전하는 3개의 황금 반격 칼날(반격 3회), 선명한 도트와 Bayer 디더링, 배경(#0C0D16)",
    },
  };

  function renderV1Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const tx = solo ? W * 0.56 : W * 0.50;
    const ty = solo ? H * 0.42 : H * 0.35;
    const sx = solo ? W * 0.34 : W * 0.50;
    const sy = solo ? H * 0.72 : H * 0.68;

    // F1~F3: 대각선 진홍·호박금 갈고리 참격 + 청록 물보라
    if (t < 0.62) {
      const k = easeOut(clamp01(t / 0.42));
      const a = t < 0.42 ? 1 : 1 - (t - 0.42) / 0.20;
      const r = solo ? W * 0.34 : W * 0.26;
      const a0 = -Math.PI * 0.85;
      const a1 = a0 + k * Math.PI * 1.15;
      p.arc(tx, ty, r, r * 0.82, a0, a1, C1.out, a, 6);
      p.arc(tx, ty, r, r * 0.82, a0, a1, C1.crim, a, 4);
      p.arc(tx, ty, r - 2, r * 0.82 - 2, a0 + 0.12, a1, C1.gold, a, 2);
      p.arc(tx, ty, r - 3, r * 0.82 - 3, Math.max(a0, a1 - 0.5), a1, C1.core, a, 2);
      // 청록 물보라 비산
      if (t >= 0.22) {
        const sk = clamp01((t - 0.22) / 0.38);
        p.star4(tx + 4, ty - 4, (solo ? 10 : 16) * (1 - sk * 0.7), C1.hi, C1.core, a);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.4;
          const d = (6 + sk * (solo ? 18 : 26));
          p.circle(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d, 2, i % 2 ? C1.aqua : C1.hi, a);
        }
      }
    }
    // F4~F6: 로아 주위 황금 반격 나침반 고리 (반격 1회)
    if (t >= 0.46) {
      const k = easeOut(clamp01((t - 0.46) / 0.34));
      const a = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;
      const rr = (solo ? 16 : 24) * k;
      p.ring(sx, sy, rr, rr * 0.65, C1.gold, a, 2);
      p.ring(sx, sy, rr * 0.72, rr * 0.46, C1.hi, a * 0.9, 1);
      for (let i = 0; i < 4; i++) {
        const ang = t * 5 + (i * Math.PI) / 2;
        p.diamond(sx + Math.cos(ang) * rr, sy + Math.sin(ang) * rr * 0.65, 3, C1.core, a);
      }
    }
  }

  function renderV1Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.56 : H * 0.34;
    const sy = solo ? H * 0.82 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    // 닻 낙하 (0~0.34) → 충돌 & 유지 (0.34~1.0)
    const dropK = easeIn(clamp01(t / 0.34));
    const ay = -24 + (hitY + 24) * dropK;
    // 쇠사슬
    for (let y = 0; y < ay - 16; y += 6) {
      p.rect(cx - 2, y, 4, 4, C1.out, fade);
      p.rect(cx - 1, y + 1, 2, 2, y % 12 === 0 ? C1.gold : C1.iron, fade);
    }
    p.anchor(cx, ay, solo ? 0.95 : 1.35, C1.out, C1.iron, C1.gold, fade);

    // 충돌 순간 청록 해수 충격파 + 도발 마크
    if (t >= 0.34) {
      const sk = easeOut(clamp01((t - 0.34) / 0.36));
      const sa = (1 - sk * 0.75) * fade;
      if (t < 0.40) p.star4(cx, hitY + 12, solo ? 30 : 54, C1.aqua, C1.core, 1);
      p.ring(cx, hitY + 14, W * (0.14 + sk * 0.42), H * (0.04 + sk * 0.14), C1.teal, sa, 2);
      p.ring(cx, hitY + 14, W * (0.09 + sk * 0.34), H * (0.03 + sk * 0.10), C1.aqua, sa, 1.5);
      // 좌우 물기둥 스플래시
      [-1, 1].forEach((side) => {
        for (let i = 0; i < 5; i++) {
          const dx = side * (10 + sk * (solo ? 26 : 44) + i * 5);
          const dy = -Math.sin(sk * Math.PI) * (14 + (i % 3) * 8);
          p.circle(cx + dx, hitY + 10 + dy, 2.5, i % 2 ? C1.aqua : C1.core, sa);
        }
      });
      // 적 6칸 도발 닻 표식
      if (!solo && t >= 0.44) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            p.diamond(ex, ey - 10, 6, C1.crim, fade);
            p.star4(ex, ey - 10, 5, C1.hi, C1.core, fade);
          });
        });
      }
      // 로아 쇠사슬 방어 링 (+25%)
      if (t >= 0.46) {
        const dk = easeOut(clamp01((t - 0.46) / 0.24));
        const rx = (solo ? 18 : 28) * dk;
        p.ring(cx, sy, rx, rx * 0.62, C1.iron, fade, 2);
        p.ring(cx, sy, rx - 3, rx * 0.62 - 2, C1.gold, fade, 1.5);
      }
    }
  }

  function renderV1Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getCannonTargets(W, H, solo);
    const origins = [
      { x: W * 0.14, y: H * 0.88 },
      { x: W * 0.86, y: H * 0.88 },
      { x: W * 0.24, y: H * 0.90 },
      { x: W * 0.76, y: H * 0.90 },
    ];
    targets.forEach((tg, i) => {
      const o = origins[i];
      const launch = tg.at - 0.18;
      if (t >= launch && t < tg.at) {
        const fk = clamp01((t - launch) / 0.18);
        const cx = o.x + (tg.x - o.x) * fk;
        const cy = o.y + (tg.y - o.y) * fk - Math.sin(fk * Math.PI) * (solo ? 16 : 28);
        // 연기·화염 꼬리
        for (let tr = 1; tr <= 4; tr++) {
          const u = Math.max(0, fk - tr * 0.06);
          const tx = o.x + (tg.x - o.x) * u;
          const ty = o.y + (tg.y - o.y) * u - Math.sin(u * Math.PI) * (solo ? 16 : 28);
          p.circle(tx, ty, 3 - tr * 0.4, tr < 3 ? C1.gold : C1.iron, 0.85);
        }
        p.circle(cx, cy, solo ? 3.5 : 4.5, C1.out, 1);
        p.circle(cx, cy, solo ? 2.5 : 3.2, C1.crim, 1);
        p.px(cx - 1, cy - 1, C1.core, 1);
      } else if (t >= tg.at) {
        const bk = clamp01((t - tg.at) / 0.28);
        p.cannonBoom(tg.x, tg.y, bk, solo ? 15 : 23, C1.out, C1.crim, C1.gold, C1.core, 1);
      }
    });
  }

  function renderV1Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const baseY = solo ? H * 0.80 : H * 0.66;
    const poleH = solo ? H * 0.62 : H * 0.48;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C1.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.36 : 0.72));

    // 1. 깃대 낙하 & 거대 해적 깃발 꽂힘 (0 ~ 0.22)
    const dropK = easeOut(clamp01(t / 0.22));
    const poleTop = baseY - poleH - (1 - dropK) * (solo ? 60 : 110);
    const flagW = solo ? W * 0.46 : W * 0.44;
    const flagH = solo ? H * 0.30 : H * 0.22;
    p.pirateFlag(cx - flagW * 0.18, poleTop, poleH, flagW * easeOut(clamp01((t - 0.14) / 0.20)), flagH, t, C1.out, C1.crim, C1.gold, C1.core, C1.core, fade);

    // 2. 0.21~0.26: 깃발 착지 2프레임 임팩트!
    if (t >= 0.21 && t < 0.26) {
      p.rect(0, 0, W, H, t < 0.235 ? C1.core : C1.hi, 0.48);
      p.star4(cx, baseY, solo ? 42 : 84, C1.gold, C1.core, 1);
    }

    // 3. 0.26~0.98: 호박금 순풍 리본 + 청록 물보라 소용돌이 (로아 일러스트 시그니처!)
    if (t >= 0.26) {
      const wk = easeOut(clamp01((t - 0.26) / 0.26));
      for (let r = 0; r < 3; r++) {
        const y0 = (solo ? H * 0.35 : H * 0.38) + r * (solo ? 18 : 34);
        const col = r === 1 ? C1.teal : C1.gold;
        const colHi = r === 1 ? C1.aqua : C1.hi;
        for (let x = 0; x < W * wk; x += 2) {
          const u = x / W;
          const wy = y0 + Math.sin(u * 7 - t * 9 + r * 1.6) * (solo ? 7 : 12);
          p.rect(x, wy - 2, 2, 4, col, 0.72 * fade);
          p.px(x, wy - 1, colHi, fade);
        }
      }
      // 아군 전체 공·방 +15% 황금 순풍 기둥
      if (!solo && t >= 0.44) {
        const bk = easeOut(clamp01((t - 0.44) / 0.22));
        [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
          [H * 0.68, H * 0.87].forEach((ay) => {
            p.ring(ax, ay + 6, 18 * bk, 6 * bk, C1.gold, fade * 0.9, 1.5);
            p.line(ax, ay + 6, ax, ay - 14 * bk, C1.hi, fade * 0.75, 2);
            p.star4(ax, ay - 14 * bk, 4 * bk, C1.gold, C1.core, fade);
          });
        });
      }
      // 로아 주위 3개의 회전 반격 칼날 (반격 3회!)
      if (t >= 0.48) {
        const rk = easeOut(clamp01((t - 0.48) / 0.20));
        const ry = solo ? H * 0.74 : H * 0.68;
        const rad = (solo ? 22 : 30) * rk;
        p.ring(cx, ry, rad, rad * 0.68, C1.aqua, fade * 0.75, 1);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.2 + (i * Math.PI * 2) / 3;
          const bx = cx + Math.cos(a) * rad;
          const by = ry + Math.sin(a) * rad * 0.68;
          p.diamond(bx, by, 5, C1.crim, fade);
          p.star4(bx, by, 6, C1.hi, C1.core, fade);
        }
      }
    }
  }

  // =========================================================================
  // 🏴‍☠️ VERSION 2: 황혼의 유령선 & 폭풍 해전 (묵직한 진홍 노을·낙뢰 극장판)
  // =========================================================================
  const PAL_V2 = [
    { key: "core",  name: "낙뢰 순백", hex: "#FFF9E6", role: "번개 코어 · 칼날 빛" },
    { key: "hi",    name: "번개 황금", hex: "#FFE382", role: "낙뢰 · 조타륜 금장" },
    { key: "amber", name: "황혼 주황", hex: "#FF8A3D", role: "노을 화염 · 포격" },
    { key: "crim",  name: "폭풍 진홍", hex: "#E84545", role: "유령선 돛 · 커틀러스" },
    { key: "wine",  name: "심홍 적운", hex: "#82172A", role: "폭풍 구름 · 깃발 음영" },
    { key: "storm", name: "폭풍 남청", hex: "#39528F", role: "먹구름 · 폭풍 파도" },
    { key: "steel", name: "강철 쇠사슬", hex: "#7682A3", role: "사슬 · 닻 · 포신" },
    { key: "out",   name: "심해 먹흑", hex: "#141626", role: "강한 윤곽선" },
    { key: "bg",    name: "폭풍 밤하늘", hex: "#0B0D18", role: "배경 암전" },
  ];
  const C2 = Object.fromEntries(PAL_V2.map((x) => [x.key, x.hex]));

  const V2_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격", slotCls: "basic",
      name: "「커틀러스 X자 패링」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 940,
      intent: "황혼의 선장 커틀러스가 고속 X자 진홍·황금 교차 참격을 적에게 꽂고, 로아 앞에 불타는 교차 쌍검 패링 태세(반격 1회)를 세우는 묵직한 검기 시안.",
      frameDescs: [
        "F1: 우상→좌하 1타 진홍·황금 커틀러스 참격 고속 전개",
        "F2: 좌상→우하 2타 교차 참격으로 선명한 X자 검흔 완성",
        "F3: X자 교차점에서 낙뢰 순백 섬광과 주황 불티 폭발",
        "F4: 검기가 번개처럼 수렴하며 로아 앞으로 이동",
        "F5: 로아 앞에 X자로 교차된 황금·진홍 반격 검기 방패 점등",
        "F6: 반격 검기 링이 은은히 타오르며 종료",
      ],
      promptEn:
        "2D pixel art RPG sword slash VFX sprite sheet, 6 horizontal frames (64x64px each), sunset pirate cutlass cross-slash & parry: razor-sharp crimson (#E84545) and lightning-gold (#FFE382) X-shaped dual sword slash with blazing sparks, followed by a crossed-blade crimson-gold parry emblem hovering over the caster, dramatic dark storm sky background (#0B0D18), crisp retro pixel art",
      promptKo:
        "2D 픽셀 아트 RPG 검기 VFX 스프라이트 시트, 가로 6프레임(64×64px), 황혼 해적 선장의 커틀러스 X자 참격 & 패링: 날카로운 진홍(#E84545)과 번개 황금(#FFE382) X자 교차 검격과 화염 스파크, 이어서 시전자 앞에 교차 쌍검 반격 문장 점등, 폭풍 밤하늘 배경(#0B0D18), 선명한 도트 연출",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 폭풍 쇠사슬」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1420,
      intent: "낙뢰가 내리꽂히며 쌍날 강철 닻이 떨어지고, 전장을 대각선으로 가로지르는 2줄기 거대 쇠사슬이 적 6칸을 강하게 결박(도발)하며 로아 앞에 황금 조타륜(배의 키) 방패 전개!",
      frameDescs: [
        "F1: 폭풍 구름에서 황금 낙뢰가 수직으로 내리꽂힘",
        "F2: 낙뢰를 타고 거대 강철 닻 낙하 & 대각선 쇠사슬 2줄기 사출",
        "F3: 닻 착지 & X자 거대 쇠사슬이 적 전열·후열 전체를 강하게 결박",
        "F4: 쇠사슬 마디마다 번개 황금 스파크가 튀며 적 6칸 도발 록온",
        "F5: 로아 중앙에 8살 거대 황금 선박 조타륜(Ship Wheel) 방패 전개(+25%)",
        "F6: 조타륜이 묵직하게 회전하며 황혼 방어 오라 방출",
        "F7: 쇠사슬과 낙뢰 잔광이 Bayer 디더링으로 흩어짐",
        "F8: 황금 조타륜 잔상만 남고 마무리",
      ],
      promptEn:
        "2D pixel art RPG storm pirate taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Storm-Chain Anchor & Ship Wheel Guard': crackling golden lightning bolt (#FFE382) striking down with a heavy steel anchor (#7682A3), two giant diagonal iron chains snapping across the enemy formation with crimson taunt sparks, and a majestic rotating golden wooden ship-wheel shield unfolding before the caster, dramatic crimson-storm pixel art on dark background (#0B0D18)",
      promptKo:
        "2D 픽셀 아트 RPG 폭풍 해적 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '폭풍 쇠사슬 닻 & 조타륜 방패': 번개 황금 낙뢰(#FFE382)와 함께 강철 닻(#7682A3) 낙하, 적 진형 전체를 대각선으로 결박하는 2줄기 거대 쇠사슬과 도발 스파크, 시전자 앞에 회전하는 웅장한 황금 선박 조타륜 방패 전개, 진홍 폭풍 도트 스타일, 배경(#0B0D18)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2", slotCls: "s2",
      name: "「대포 일제사격 · 현측 포문」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1460,
      intent: "전장 좌우 외곽에서 유령선의 진홍·강철 현측 포문 4개가 불을 뿜으며 초고속 직선 예광탄 4연사가 적을 관통·십자 폭염 타격하는 압도적 속도감의 포격 시안.",
      frameDescs: [
        "F1: 화면 좌우 가장자리에 4개의 해적선 포구 점등 & 화염 예비",
        "F2: 좌측 1번 포구 발포! 고속 황금 예광선 & 적 전열 직격 폭발",
        "F3: 우측 2번 포구 발포! 적 후열 우측 관통 & 십자 화염 폭발",
        "F4: 좌측 3번 포구 발포! 적 중앙 직선 예광탄 & 화약 폭풍",
        "F5: 우측 4번 포구 발포! 적 보스 직격 4연발 피니시 폭염",
        "F6: 4개의 십자 폭발 흔적과 직선 예광 잔광 교차",
        "F7: 붉은 화염 불티와 폭풍 포연이 전장을 가로지름",
        "F8: 포구 섬광이 사그라들며 종료",
      ],
      promptEn:
        "2D pixel art RPG broadside barrage VFX sprite sheet, 8 horizontal frames (96x96px each), 'Ghost Galleon Broadside Rail-Volley': four ship cannon muzzle flashes erupting from left and right screen edges firing razor-fast horizontal tracer beams (#FFE382, #FF8A3D) into four staggered enemy targets, creating sharp crimson-gold cross-shaped explosions and drifting gunpowder embers, high-impact retro pixel art on dark background (#0B0D18)",
      promptKo:
        "2D 픽셀 아트 RPG 현측 포격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '유령선 현측 포문 일제사격': 화면 좌우 끝 4개 포구에서 불을 뿜으며 초고속 직선 황금·주황 예광 포탄(#FFE382·#FF8A3D)이 4곳을 연속 관통해 날카로운 진홍·황금 십자 폭발을 일으키는 고속 포격 도트 이펙트, 배경(#0B0D18)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v2 폭풍 유령선", slotCls: "ult",
      name: "「해적 깃발 · 황혼 유령선 돌격」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3350,
      intent: "v2 폭풍 극장판 시안: 먹구름 번개가 전장을 가른 뒤, 거대한 진홍 돛을 펼친 픽셀 해적 갈레온 선박 실루엣이 파도를 가르고 웅장하게 출현! 3개의 진홍 군기가 펄럭이며 아군 전체에 황금 조타륜 돌격 버프 + 로아 3중 화염 반격륜 전개.",
      frameDescs: [
        "F1: 폭풍 밤하늘에 거대한 번개 황금 낙뢰 2줄기 내리꽂힘",
        "F2: 폭풍 파도 너머로 거대한 진홍 3단 돛 해적 갈레온 선박 출현",
        "F3: 유령선이 파도를 가르며 전장 중앙으로 웅장하게 전진",
        "F4: 번개 2프레임 임팩트! 3개의 돛대 꼭대기에 진홍 해적 군기 일제 게양",
        "F5: 진홍 대돛과 해적 군기가 황혼 폭풍 속에 웅장히 펄럭임",
        "F6: 선박 뱃머리에서 황금 돌격 파동이 아군 진형 전체로 확산",
        "F7: 아군 6칸 아래로 황혼 진홍·황금 돌격 화살표 버프(공·방 +15%) 전개",
        "F8: 로아 주위에 불타는 3중 황금 커틀러스 반격 궤도(반격 3회) 완성",
        "F9: 폭풍 낙뢰·유령선·진홍 군기·3반격 검기가 어우러진 극장판 절정",
        "F10: 노을 불티와 폭풍 물보라가 전장 전체에 비산",
        "F11: 유령선과 번개가 Bayer 디더링으로 밤안개 속으로 승화",
        "F12: 진홍 깃발의 황금 불씨 몇 점만 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG epic ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Sunset Ghost-Galleon Charge & War Banners': forked golden lightning bolts (#FFE382) splitting a storm sky as a grand pixel-art pirate galleon silhouette with billowing crimson sails (#E84545, #82172A) surges forward across stormy waves, hoisting three blazing pirate war banners with a 2-frame lightning flash, radiating golden ship-wheel battle aura across allies and three fiery orbiting cutlass blades for triple counter-stance, dramatic theatrical pixel art on dark storm background (#0B0D18)",
      promptKo:
        "2D 픽셀 아트 RPG 극장판 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '황혼 유령선 돌격과 진홍 군기': 폭풍 밤하늘을 가르는 황금 낙뢰(#FFE382) 속에서 거대한 진홍 돛(#E84545·#82172A)을 단 픽셀 해적 갈레온 선박이 파도를 가르고 돌진, 2프레임 번개 임팩트와 함께 3개의 진홍 해적 군기 게양, 아군 전체에 황금 돌격 버프와 선장 주위 3중 화염 커틀러스 반격진 전개, 묵직한 극장판 도트 스타일, 배경(#0B0D18)",
    },
  };

  function drawGalleon(p, cx, baseY, s, t, alpha) {
    if (alpha <= 0.02) return;
    // 선체 (묵직한 갈레온 선형)
    for (let i = 0; i < Math.floor(18 * s); i++) {
      const u = i / (18 * s);
      const hw = (52 - u * 16) * s;
      const y = baseY - (18 * s) + i;
      p.rect(cx - hw - 1, y, hw * 2 + 2, 1, C2.out, alpha);
      p.rect(cx - hw, y, hw * 2, 1, i < 3 ? C2.hi : i % 4 === 0 ? C2.wine : C2.storm, alpha);
    }
    // 3개의 돛대 & 부풀어 오른 진홍 대돛
    const masts = [
      { dx: -26 * s, h: 48 * s, w: 18 * s },
      { dx:   0 * s, h: 66 * s, w: 26 * s },
      { dx:  26 * s, h: 46 * s, w: 17 * s },
    ];
    masts.forEach((m, idx) => {
      const mx = cx + m.dx;
      const topY = baseY - 18 * s - m.h;
      p.rect(mx - 1, topY, 3, m.h, C2.out, alpha);
      p.rect(mx, topY, 1, m.h, C2.hi, alpha);
      // 부푼 진홍 돛 (곡선)
      const sailTop = topY + 10 * s;
      const sailH = m.h * 0.64;
      for (let y = 0; y < sailH; y++) {
        const u = y / sailH;
        const bulge = Math.sin(u * Math.PI) * 7 * s + Math.sin(t * 9 + idx) * 1.5;
        const sw = m.w * (0.7 + Math.sin(u * Math.PI) * 0.3);
        p.rect(mx - sw * 0.5 + bulge - 1, sailTop + y, sw + 2, 1, C2.out, alpha);
        p.rect(mx - sw * 0.5 + bulge, sailTop + y, sw, 1, y < 2 || y > sailH - 3 ? C2.hi : u < 0.45 ? C2.crim : C2.wine, alpha);
      }
      // 돛대 꼭대기 펄럭이는 소형 군기
      const fx = mx + 1;
      for (let x = 0; x < 14 * s; x++) {
        const wy = Math.sin(x * 0.45 - t * 14 + idx) * 2;
        p.rect(fx + x, topY + wy, 1, 5 * s, x > 10 * s ? C2.hi : C2.crim, alpha);
      }
    });
  }

  function renderV2Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const tx = solo ? W * 0.54 : W * 0.50;
    const ty = solo ? H * 0.42 : H * 0.35;
    const sx = solo ? W * 0.36 : W * 0.50;
    const sy = solo ? H * 0.72 : H * 0.68;

    // X자 2연속 고속 커틀러스 참격
    if (t < 0.58) {
      const k1 = easeOut(clamp01(t / 0.24));
      const k2 = easeOut(clamp01((t - 0.14) / 0.24));
      const a = t < 0.38 ? 1 : 1 - (t - 0.38) / 0.20;
      const r = solo ? 20 : 28;
      // 1타 (우상 → 좌하)
      p.line(tx + r, ty - r, tx + r - r * 2 * k1, ty - r + r * 2 * k1, C2.crim, a, 5);
      p.line(tx + r, ty - r, tx + r - r * 2 * k1, ty - r + r * 2 * k1, C2.hi, a, 2);
      // 2타 (좌상 → 우하)
      if (k2 > 0) {
        p.line(tx - r, ty - r, tx - r + r * 2 * k2, ty - r + r * 2 * k2, C2.crim, a, 5);
        p.line(tx - r, ty - r, tx - r + r * 2 * k2, ty - r + r * 2 * k2, C2.core, a, 2);
        if (k2 > 0.45) p.star4(tx, ty, (solo ? 12 : 18) * a, C2.hi, C2.core, a);
      }
    }
    // 로아 교차 쌍검 반격 문장
    if (t >= 0.45) {
      const k = easeOut(clamp01((t - 0.45) / 0.32));
      const a = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;
      const r = (solo ? 14 : 20) * k;
      p.line(sx - r, sy - r * 0.7, sx + r, sy + r * 0.7, C2.crim, a, 3);
      p.line(sx + r, sy - r * 0.7, sx - r, sy + r * 0.7, C2.hi, a, 3);
      p.ring(sx, sy, r * 1.1, r * 1.1, C2.amber, a * 0.85, 1.5);
    }
  }

  function renderV2Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.48 : H * 0.30;
    const sy = solo ? H * 0.76 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    // 1. 초반 낙뢰
    if (t < 0.34) {
      const a = t < 0.20 ? 1 : 1 - (t - 0.20) / 0.14;
      p.line(cx - 4, 0, cx + 6, hitY * 0.5, C2.hi, a, 4);
      p.line(cx + 6, hitY * 0.5, cx, hitY, C2.core, a, 3);
    }
    // 2. 거대 대각선 쇠사슬 2줄기 + 닻
    const ck = easeOut(clamp01((t - 0.10) / 0.28));
    if (ck > 0) {
      const xSpan = W * 0.46 * ck;
      const ySpan = (solo ? H * 0.24 : H * 0.18) * ck;
      [[-1, -1], [-1, 1]].forEach(([dx, dy]) => {
        const x0 = cx + dx * xSpan, y0 = hitY + dy * ySpan;
        const x1 = cx - dx * xSpan, y1 = hitY - dy * ySpan;
        p.line(x0, y0, x1, y1, C2.out, fade, 5);
        p.line(x0, y0, x1, y1, C2.steel, fade, 3);
        for (let i = 0; i <= 8; i++) {
          const u = i / 8;
          p.px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, i % 2 ? C2.hi : C2.core, fade);
        }
      });
      p.anchor(cx, hitY, solo ? 0.85 : 1.15, C2.out, C2.steel, C2.hi, fade);
    }
    // 3. 로아 8살 황금 조타륜 방패 (+25%)
    if (t >= 0.42) {
      const wk = easeOut(clamp01((t - 0.42) / 0.24));
      const R = (solo ? 18 : 26) * wk;
      p.ring(cx, sy, R, R, C2.out, fade, 3);
      p.ring(cx, sy, R - 1, R - 1, C2.hi, fade, 2);
      p.ring(cx, sy, R * 0.42, R * 0.42, C2.amber, fade, 1.5);
      for (let i = 0; i < 8; i++) {
        const a = t * 2.2 + (i * Math.PI) / 4;
        p.line(cx, sy, cx + Math.cos(a) * (R + 4), sy + Math.sin(a) * (R + 4), C2.hi, fade, 2);
      }
      p.star4(cx, sy, 6 * wk, C2.crim, C2.core, fade);
    }
  }

  function renderV2Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getCannonTargets(W, H, solo);
    targets.forEach((tg, i) => {
      const fromLeft = i % 2 === 0;
      const ox = fromLeft ? 2 : W - 2;
      const oy = tg.y + (solo ? 10 : 18);
      const fireAt = tg.at - 0.14;
      if (t >= fireAt && t < tg.at + 0.12) {
        const fk = clamp01((t - fireAt) / 0.14);
        const a = t < tg.at ? 1 : 1 - (t - tg.at) / 0.12;
        const ex = ox + (tg.x - ox) * fk;
        const ey = oy + (tg.y - oy) * fk;
        // 포구 섬광
        p.star4(ox + (fromLeft ? 5 : -5), oy, solo ? 9 : 14, C2.amber, C2.core, a);
        // 고속 직선 예광탄
        p.line(ox, oy, ex, ey, C2.crim, a * 0.85, 5);
        p.line(ox, oy, ex, ey, C2.hi, a, 2);
        p.line((ox + ex) / 2, (oy + ey) / 2, ex, ey, C2.core, a, 1);
      }
      if (t >= tg.at) {
        const bk = clamp01((t - tg.at) / 0.26);
        const ba = 1 - bk;
        p.cannonBoom(tg.x, tg.y, bk, solo ? 14 : 22, C2.wine, C2.crim, C2.amber, C2.core, 1);
        // 날카로운 십자 폭발선
        const cr = (solo ? 14 : 22) * easeOut(bk);
        p.line(tg.x - cr, tg.y, tg.x + cr, tg.y, C2.hi, ba, 2);
        p.line(tg.x, tg.y - cr, tg.x, tg.y + cr, C2.core, ba, 2);
      }
    });
  }

  function renderV2Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const shipY = solo ? H * 0.64 : H * 0.52;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C2.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.42 : 0.78));

    // 1. 초반 & 임팩트 낙뢰
    if (t < 0.22 || (t >= 0.31 && t < 0.37)) {
      const a = t >= 0.31 ? 1 : 1 - t / 0.22;
      [W * 0.24, W * 0.76].forEach((lx) => {
        p.line(lx, 0, lx + 8, H * 0.22, C2.hi, a, 3);
        p.line(lx + 8, H * 0.22, lx - 6, H * 0.42, C2.core, a, 2);
      });
    }

    // 2. 거대한 진홍 3단 돛 해적 갈레온 선박 돌진 출현!
    const inK = easeOut(clamp01((t - 0.06) / 0.28));
    const shipX = cx - (1 - inK) * (solo ? 36 : 64);
    drawGalleon(p, shipX, shipY, (solo ? 0.72 : 1.05) * (0.65 + inK * 0.35), t, fade);

    // 선박 아래 폭풍 파도 거품
    for (let x = 8; x < W - 8; x += 4) {
      const wy = shipY + 2 + Math.sin(x * 0.18 - t * 12) * 3;
      p.rect(x, wy, 4, 3, C2.storm, 0.8 * fade);
      if (x % 8 === 0) p.px(x, wy - 1, C2.core, fade);
    }

    // 3. 0.32~0.365: 번개 2프레임 임팩트!
    if (t >= 0.32 && t < 0.365) {
      p.rect(0, 0, W, H, t < 0.342 ? C2.core : C2.hi, 0.52);
      p.star4(cx, shipY - 30, solo ? 52 : 96, C2.crim, C2.core, 1);
    }

    // 4. 아군 전체 돌격 오라 + 로아 3중 화염 반격륜 (0.44 ~ 0.98)
    if (t >= 0.44) {
      const bk = easeOut(clamp01((t - 0.44) / 0.24));
      const ry = solo ? H * 0.82 : H * 0.68;
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
          [H * 0.68, H * 0.87].forEach((ay) => {
            p.ring(ax, ay + 4, 17 * bk, 5 * bk, C2.crim, fade, 1.5);
            // 상승 쉐브론(공·방 +15%)
            const vy = ay - 6 - ((t * 28) % 14);
            p.line(ax - 5, vy + 4, ax, vy, C2.hi, fade, 2);
            p.line(ax + 5, vy + 4, ax, vy, C2.hi, fade, 2);
          });
        });
      }
      // 로아 3중 화염 커틀러스 반격진
      const rad = (solo ? 18 : 29) * bk;
      p.ring(cx, ry, rad, rad * 0.7, C2.amber, fade * 0.9, 1.5);
      for (let i = 0; i < 3; i++) {
        const a = t * 5.8 + (i * Math.PI * 2) / 3;
        const bx = cx + Math.cos(a) * rad;
        const by = ry + Math.sin(a) * rad * 0.7;
        p.line(bx - 5, by - 5, bx + 5, by + 5, C2.crim, fade, 3);
        p.star4(bx, by, 5, C2.hi, C2.core, fade);
      }
    }
  }

  // =========================================================================
  // 🏴‍☠️ VERSION 3: 심해 에메랄드 와류 & 천해 나침반 (발광 청록 바다 특화)
  // =========================================================================
  const PAL_V3 = [
    { key: "core",  name: "발광 물거품", hex: "#F2FFFF", role: "코어 섬광 · 포말" },
    { key: "mint",  name: "발광 민트", hex: "#8BF5E6", role: "해류 소용돌이 · 빛" },
    { key: "teal",  name: "심해 에메랄드", hex: "#1FC7B8", role: "와류 · 깃발 주색" },
    { key: "cyan",  name: "폭풍 시안", hex: "#3FA2F6", role: "수압 광파 · 물기둥" },
    { key: "coral", name: "산호 진홍", hex: "#F05264", role: "해적기 포인트 · 도발" },
    { key: "gold",  name: "심해 황금", hex: "#F5C95D", role: "나침반 · 닻 장식" },
    { key: "deep",  name: "해구 심청", hex: "#134B6B", role: "바다 그림자" },
    { key: "out",   name: "심해 외곽", hex: "#0A2030", role: "선명한 외곽선" },
    { key: "bg",    name: "해구 먹청", hex: "#07141E", role: "배경 암전" },
  ];
  const C3 = Object.fromEntries(PAL_V3.map((x) => [x.key, x.hex]));

  const V3_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격", slotCls: "basic",
      name: "「해류 와류 훅」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 960,
      intent: "발광 민트·에메랄드 해류가 소용돌이치며 갈고리 참격을 날리고, 로아 주위에 산호·청록 수막 소용돌이 반격 고리를 감는 청량한 바다 시안.",
      frameDescs: [
        "F1: 로아 주위에서 발광 민트 해류 가닥이 응축",
        "F2: 적 단일 대상에 나선형 에메랄드·시안 와류 참격 회전 타격",
        "F3: 타격 지점에 물거품 순백 섬광 & 청록 물방울 원형 확산",
        "F4: 해류가 로아 쪽으로 되감기며 수막 형성",
        "F5: 로아 주위에 회전하는 에메랄드·황금 수막 반격 링 점등",
        "F6: 물방울 잔광이 반짝이며 마무리",
      ],
      promptEn:
        "2D pixel art RPG hydro-pirate attack VFX sprite sheet, 6 horizontal frames (64x64px each), bioluminescent emerald sea-vortex hook slash: spiraling mint (#8BF5E6) and emerald-teal (#1FC7B8) water-vortex slash with glowing seafoam burst, followed by a swirling turquoise-and-gold counter-current barrier ring around the caster, deep ocean pixel art on abyssal teal background (#07141E)",
      promptKo:
        "2D 픽셀 아트 RPG 바다 해적 기본공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), 발광 에메랄드 해류 와류 훅: 발광 민트(#8BF5E6)와 에메랄드(#1FC7B8) 나선 해류 참격과 물거품 폭발, 직후 시전자 주위에 회전하는 청록·황금 수막 반격 링 전개, 심해 청록 도트 스타일, 배경(#07141E)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 해구 소용돌이」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1420,
      intent: "적 진형 중앙에 거대한 발광 청록 해구 소용돌이(Maelstrom)가 열리고 황금·산호 닻이 꽂히며 적 6칸에 수직 물기둥이 솟구치는(도발) 장쾌한 심해 시안.",
      frameDescs: [
        "F1: 적 진형 아래 거대한 에메랄드·시안 해구 소용돌이 개방",
        "F2: 황금 장식 해적 닻이 소용돌이 한가운데로 수직 급강하",
        "F3: 닻 착지! 거대한 순백·민트 해수 물기둥 중앙 폭발",
        "F4: 적 6칸 위치에서 6줄기 수직 청록 물기둥 & 산호 도발 링 분출",
        "F5: 소용돌이 파동이 전장 전체를 휘감으며 도발 유지",
        "F6: 로아 주위에 발광 민트·황금 2중 수압 방어 돔(+25%) 전개",
        "F7: 물기둥과 해구 소용돌이가 포말로 흩어짐",
        "F8: 은은한 발광 물방울이 떠다니며 종료",
      ],
      promptEn:
        "2D pixel art RPG ocean maelstrom taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Abyssal Maelstrom Anchor': glowing turquoise sea whirlpool (#1FC7B8, #3FA2F6) opening beneath enemies as a golden-coral anchor plunges into the center, erupting six vertical bioluminescent geysers with coral-red taunt rings, and raising a crisp mint-gold hydro defense dome around the caster, vibrant pixel art on deep sea background (#07141E)",
      promptKo:
        "2D 픽셀 아트 RPG 심해 소용돌이 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '해구 소용돌이 닻': 적 아래 거대한 발광 청록 해구 소용돌이(#1FC7B8·#3FA2F6)가 열리며 황금·산호 닻이 중앙에 꽂히고, 6줄기 수직 물기둥과 산호 도발 링 분출, 시전자 주위에 민트·황금 수압 방어 돔 전개, 배경(#07141E)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2", slotCls: "s2",
      name: "「대포 일제사격 · 심해 수뢰 4연쇄」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1500,
      intent: "4발의 발광 청록·산호 심해 수뢰가 물거품 궤적을 그리며 날아가 적 4곳에 순차적으로 수압 폭발과 에메랄드 파문 링을 터뜨리는 시원한 수압 포격 시안.",
      frameDescs: [
        "F1: 발광 민트 물거품을 뿜으며 1·2번 심해 수뢰 사출",
        "F2: 1번 수뢰 명중! 에메랄드·산호 수압 폭발 & 물보라 링",
        "F3: 2번 수뢰 적 후열 명중! 순백 코어 물기둥 폭발",
        "F4: 3·4번 수뢰가 푸른 거품 호를 그리며 연속 낙하",
        "F5: 3번 수뢰 중앙 명중! 강렬한 민트·시안 수압 충격파",
        "F6: 4번 수뢰 보스 명중! 산호·민트 대형 수압 폭발 피니시",
        "F7: 4곳에 퍼진 동심원 해수 파문 링과 물방울 비산",
        "F8: 거품이 수면 위로 떠오르며 마무리",
      ],
      promptEn:
        "2D pixel art RPG hydro-mine barrage VFX sprite sheet, 8 horizontal frames (96x96px each), 'Abyssal Depth-Charge 4-Hit Volley': four glowing turquoise-and-coral naval depth charges trailing bubble arcs, detonating in four staggered hydro-pressure explosions (#8BF5E6, #1FC7B8, #F05264) with crisp concentric water rings and upward splash plumes, crisp pixel art on deep sea background (#07141E)",
      promptKo:
        "2D 픽셀 아트 RPG 수압 포격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '심해 수뢰 4연쇄': 물거품 호를 그리며 날아가는 4발의 청록·산호 심해 수뢰가 시차를 두고 4곳에 수압 폭발(#8BF5E6·#1FC7B8·#F05264), 동심원 물보라 링, 수직 포말 기둥을 터뜨리는 시원한 도트 이펙트, 배경(#07141E)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v3 심해 천해", slotCls: "ult",
      name: "「해적 깃발 · 8방위 천해 나침반」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3300,
      intent: "v3 심해 에메랄드 시안: 전장 전체에 거대한 발광 에메랄드·황금 8방위 항해 나침반이 회전 전개되고, 중심에서 폭포수처럼 솟구치는 청록 해류와 함께 산호·청록 해적 깃발이 펄럭이며 아군 전체 순풍 버프 + 로아 3개의 회전 수류 반격날 전개!",
      frameDescs: [
        "F1: 밤바다 중앙에서 황금·민트 8방위 나침반 바늘 회전 개방",
        "F2: 전장을 덮는 초대형 발광 에메랄드 항해 나침반 마법진 완성",
        "F3: 나침반 8개 방위 끝에서 시안 해류 광선이 중심으로 수렴",
        "F4: 2프레임 발광 민트·순백 임팩트! 중심에서 거대 해수 기둥 분출",
        "F5: 해수 기둥 정상에 산호·에메랄드·황금 대항해 해적 깃발 게양!",
        "F6: 나침반이 힘차게 회전하며 8방향 순풍 해류가 아군 전체로 확산",
        "F7: 아군 6칸 위로 발광 민트 순풍 오라 & 황금 방위 버프(공·방 +15%)",
        "F8: 로아 주위에 3개의 회전 발광 수류 반격날(반격 3회) 궤도 전개",
        "F9: 8방위 천해 나침반·펄럭이는 해적기·3수류 반격날 동시 공명",
        "F10: 전장 전체에 반짝이는 발광 해수 방울 30개 상승",
        "F11: 나침반과 해적 깃발이 Bayer 디더링으로 바다빛 승화",
        "F12: 북극 방위 별빛 하나만 반짝이며 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG oceanic ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Eight-Point Celestial Sea Compass & Coral Pirate Flag': monumental rotating golden-and-emerald 8-point nautical compass rose (#F5C95D, #1FC7B8, #8BF5E6) illuminating the ocean floor, erupting a central bioluminescent water pillar with a 2-frame mint-white flash that hoists a billowing coral-and-teal pirate flag (#F05264, #1FC7B8), bathing allies in upward sea-breeze buff rings while three luminous hydro counter-blades orbit the captain, crisp pixel art on abyssal teal background (#07141E)",
      promptKo:
        "2D 픽셀 아트 RPG 바다 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '8방위 천해 나침반과 산호 해적기': 밤바다 위에 거대한 황금·에메랄드 8방위 항해 나침반(#F5C95D·#1FC7B8·#8BF5E6)이 회전 전개되고, 2프레임 민트·순백 임팩트와 함께 중심 해수 기둥 위에 산호·청록 해적 깃발(#F05264) 게양, 아군 전체에 순풍 해류 버프와 선장 주위 3개의 발광 수류 반격날 전개, 배경(#07141E)",
    },
  };

  function renderV3Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const tx = solo ? W * 0.56 : W * 0.50;
    const ty = solo ? H * 0.42 : H * 0.35;
    const sx = solo ? W * 0.34 : W * 0.50;
    const sy = solo ? H * 0.72 : H * 0.68;

    if (t < 0.60) {
      const k = easeOut(clamp01(t / 0.42));
      const a = t < 0.42 ? 1 : 1 - (t - 0.42) / 0.18;
      // 나선 해류 와류 훅
      for (let i = 0; i < 28; i++) {
        const u = i / 28;
        if (u > k) break;
        const ang = u * Math.PI * 2.4 + t * 6;
        const rad = (solo ? 20 : 28) * (1 - u * 0.65);
        const x = tx + Math.cos(ang) * rad;
        const y = ty + Math.sin(ang) * rad;
        p.circle(x, y, u > 0.7 ? 2.5 : 1.8, i % 2 ? C3.mint : C3.teal, a);
      }
      if (t >= 0.24) p.star4(tx, ty, (solo ? 10 : 15) * a, C3.mint, C3.core, a);
    }
    if (t >= 0.45) {
      const k = easeOut(clamp01((t - 0.45) / 0.32));
      const a = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;
      const r = (solo ? 15 : 23) * k;
      p.ring(sx, sy, r, r * 0.68, C3.teal, a, 2);
      p.ring(sx, sy, r * 0.72, r * 0.48, C3.mint, a, 1);
      p.star4(sx + Math.cos(t * 7) * r, sy + Math.sin(t * 7) * r * 0.68, 4, C3.gold, C3.core, a);
    }
  }

  function renderV3Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.50 : H * 0.28;
    const sy = solo ? H * 0.80 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    // 해구 소용돌이
    const wk = easeOut(clamp01(t / 0.30));
    for (let ringIdx = 0; ringIdx < 3; ringIdx++) {
      const rx = (solo ? W * 0.38 : W * 0.44) * wk * (1 - ringIdx * 0.26);
      const ry = (solo ? H * 0.14 : H * 0.12) * wk * (1 - ringIdx * 0.26);
      p.ring(cx, hitY + 10, rx, ry, ringIdx === 0 ? C3.cyan : ringIdx === 1 ? C3.teal : C3.mint, fade * 0.9, 1.5);
    }
    // 황금·산호 닻 투하
    const dropK = easeIn(clamp01(t / 0.32));
    p.anchor(cx, -20 + (hitY + 20) * dropK, solo ? 0.85 : 1.2, C3.out, C3.teal, C3.gold, fade);

    // 6줄기 수직 물기둥 + 산호 도발 링
    if (t >= 0.32) {
      const gk = easeOut(clamp01((t - 0.32) / 0.26));
      const cols = solo ? [W * 0.26, W * 0.74] : [W * 0.21, W * 0.50, W * 0.79];
      const rows = solo ? [H * 0.42] : [H * 0.16, H * 0.35];
      rows.forEach((ey) => {
        cols.forEach((ex) => {
          const h = (solo ? 26 : 34) * gk * fade;
          p.rect(ex - 4, ey + 10 - h, 8, h, C3.cyan, fade * 0.65);
          p.rect(ex - 2, ey + 10 - h, 4, h, C3.mint, fade * 0.9);
          p.ring(ex, ey + 8, 12 * gk, 4 * gk, C3.coral, fade, 1.5);
        });
      });
      // 로아 수압 방어 돔
      if (t >= 0.45) {
        const dk = easeOut(clamp01((t - 0.45) / 0.22));
        const r = (solo ? 18 : 26) * dk;
        p.circle(cx, sy, r, C3.teal, fade * 0.28);
        p.ring(cx, sy, r, r, C3.mint, fade, 1.5);
        p.ring(cx, sy, r + 3, r + 3, C3.gold, fade * 0.85, 1);
      }
    }
  }

  function renderV3Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getCannonTargets(W, H, solo);
    const origins = [
      { x: W * 0.18, y: H * 0.88 },
      { x: W * 0.82, y: H * 0.88 },
      { x: W * 0.32, y: H * 0.90 },
      { x: W * 0.68, y: H * 0.90 },
    ];
    targets.forEach((tg, i) => {
      const o = origins[i];
      const launch = tg.at - 0.18;
      if (t >= launch && t < tg.at) {
        const fk = clamp01((t - launch) / 0.18);
        const cx = o.x + (tg.x - o.x) * fk;
        const cy = o.y + (tg.y - o.y) * fk - Math.sin(fk * Math.PI) * (solo ? 14 : 24);
        for (let b = 1; b <= 4; b++) {
          const u = Math.max(0, fk - b * 0.06);
          p.ring(o.x + (tg.x - o.x) * u, o.y + (tg.y - o.y) * u - Math.sin(u * Math.PI) * (solo ? 14 : 24), 2.5, 2.5, C3.mint, 0.8, 1);
        }
        p.circle(cx, cy, solo ? 3.5 : 4.5, C3.out, 1);
        p.circle(cx, cy, solo ? 2.5 : 3.2, C3.coral, 1);
        p.px(cx, cy, C3.core, 1);
      } else if (t >= tg.at) {
        const bk = clamp01((t - tg.at) / 0.28);
        p.cannonBoom(tg.x, tg.y, bk, solo ? 15 : 23, C3.deep, C3.teal, C3.mint, C3.core, 1);
        p.ring(tg.x, tg.y, (solo ? 16 : 26) * easeOut(bk), (solo ? 8 : 13) * easeOut(bk), C3.coral, 1 - bk, 1.5);
      }
    });
  }

  function renderV3Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const compY = solo ? H * 0.56 : H * 0.50;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C3.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.40 : 0.78));

    // 1. 초대형 8방위 발광 에메랄드·황금 천해 나침반 전개 (0 ~ 0.98)
    const ck = easeOut(clamp01(t / 0.28));
    const compR = (solo ? W * 0.40 : W * 0.44) * ck;
    p.compassRose(cx, compY, compR, t * 0.6, C3.deep, C3.teal, C3.gold, C3.core, fade * 0.92);
    p.ring(cx, compY, compR * 0.62, compR * 0.62, C3.mint, fade * 0.8, 1);

    // 2. 0.29~0.34: 민트·순백 2프레임 임팩트!
    if (t >= 0.29 && t < 0.34) {
      p.rect(0, 0, W, H, t < 0.315 ? C3.core : C3.mint, 0.5);
      p.star4(cx, compY, solo ? 50 : 96, C3.mint, C3.core, 1);
    }

    // 3. 중심 해수 기둥 + 산호·에메랄드 해적 깃발 게양 (0.32 ~ 0.98)
    if (t >= 0.32) {
      const fk = easeOut(clamp01((t - 0.32) / 0.22));
      const poleH = (solo ? H * 0.58 : H * 0.45) * fk;
      const baseY = solo ? H * 0.76 : H * 0.58;
      // 중앙 발광 물기둥
      p.rect(cx - 8 * fk, baseY - poleH, 16 * fk, poleH, C3.cyan, 0.38 * fade);
      p.rect(cx - 3 * fk, baseY - poleH, 6 * fk, poleH, C3.mint, 0.62 * fade);
      // 깃발
      p.pirateFlag(cx - 6, baseY - poleH, poleH, (solo ? W * 0.42 : W * 0.40) * fk, solo ? H * 0.26 : H * 0.20, t, C3.out, C3.coral, C3.gold, C3.core, C3.core, fade);

      // 아군 전체 순풍 버프 + 로아 3수류 반격날 (0.46 ~ 0.98)
      if (t >= 0.46) {
        const bk = easeOut(clamp01((t - 0.46) / 0.22));
        if (!solo) {
          [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
            [H * 0.68, H * 0.87].forEach((ay) => {
              p.ring(ax, ay + 5, 17 * bk, 5.5 * bk, C3.mint, fade, 1.5);
              p.star4(ax, ay - 12 * bk, 5 * bk, C3.gold, C3.core, fade);
            });
          });
        }
        const ry = solo ? H * 0.76 : H * 0.68;
        const rad = (solo ? 20 : 30) * bk;
        p.ring(cx, ry, rad, rad * 0.68, C3.teal, fade * 0.85, 1.5);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.6 + (i * Math.PI * 2) / 3;
          const bx = cx + Math.cos(a) * rad;
          const by = ry + Math.sin(a) * rad * 0.68;
          p.diamond(bx, by, 5, C3.mint, fade);
          p.star4(bx, by, 6, C3.gold, C3.core, fade);
        }
      }
    }
  }

  // =========================================================================
  // 🏴‍☠️ VERSION 4: 황금 보물선 & 태양 항해 (화려한 황금·루비 축제 스타일)
  // =========================================================================
  const PAL_V4 = [
    { key: "core",  name: "태양 순백", hex: "#FFFCE8", role: "태양 섬광 · 코어" },
    { key: "gold",  name: "보물 황금", hex: "#FFD04D", role: "금화 · 나침반 · 왕관" },
    { key: "amber", name: "호박 오렌지", hex: "#F77F2E", role: "화약 불꽃 · 테두리" },
    { key: "ruby",  name: "루비 진홍", hex: "#D92B4B", role: "왕관 해적기 · 포탄" },
    { key: "plum",  name: "심홍 자색", hex: "#6E1838", role: "깃발 그림자" },
    { key: "sky",   name: "보석 아쿠아", hex: "#6CE0FF", role: "보석 스파크" },
    { key: "bronze", name: "고동 황동", hex: "#9E6324", role: "보물 닻 음영" },
    { key: "out",   name: "밤하늘 먹자", hex: "#1C1329", role: "선명한 외곽선" },
    { key: "bg",    name: "축제 밤하늘", hex: "#110C1A", role: "배경 암전" },
  ];
  const C4 = Object.fromEntries(PAL_V4.map((x) => [x.key, x.hex]));

  const V4_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격", slotCls: "basic",
      name: "「황금 나침반 침 관통」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 64, frames: 6, duration: 940,
      intent: "눈부신 황금 나침반 바늘 빛살이 적을 직선으로 관통하며 보물 금화 스파크가 튀고, 로아 주위에 황금 8각 보물 방패(반격 1회)가 점등되는 화려한 황금 시안.",
      frameDescs: [
        "F1: 로아 앞에서 황금 나침반 바늘 빛살 응축",
        "F2: 적 전열을 향해 날카로운 황금·순백 직선 빛살 관통!",
        "F3: 타격 지점에 루비·황금 십자 폭발 & 보물 금화 8개 비산",
        "F4: 황금 빛살 잔광이 다이아 별빛으로 흩어짐",
        "F5: 로아 주위에 황금 다이아 반격 문장 & 루비 오라 점등",
        "F6: 반짝이는 금화 불티를 남기며 마무리",
      ],
      promptEn:
        "2D pixel art RPG gilded pirate attack VFX sprite sheet, 6 horizontal frames (64x64px each), golden compass-needle piercing lance & treasure counter: blazing gold-and-white linear needle beam (#FFD04D, #FFFCE8) piercing forward with ruby starburst impact (#D92B4B) and scattering sparkling golden coins, followed by a radiant golden diamond counter emblem around the caster, festive luminous pixel art on dark twilight background (#110C1A)",
      promptKo:
        "2D 픽셀 아트 RPG 황금 해적 기본공격 VFX 스프라이트 시트, 가로 6프레임(64×64px), 황금 나침반 침 관통 & 보물 반격: 눈부신 황금·순백 직선 나침반 침 광선(#FFD04D·#FFFCE8)이 적을 관통하며 루비 십자 폭발(#D92B4B)과 반짝이는 금화 비산, 시전자 주위 황금 다이아 반격 문장 점등, 배경(#110C1A)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1", slotCls: "s1",
      name: "「닻 내려! · 12방위 보물 닻」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 96, frames: 8, duration: 1420,
      intent: "황금으로 주조된 거대 보물 닻이 떨어지며 전장 전체에 화려한 12방위 황금·루비 항해성(Compass Star) 도발진이 펼쳐지고, 로아 주위에 황금 보물 갑판 방패(+25%) 전개.",
      frameDescs: [
        "F1: 황금빛 보석 가루를 뿌리며 거대 황금 보물 닻 하강",
        "F2: 닻이 전장 중앙에 꽂히며 순백·황금 태양 섬광 폭발",
        "F3: 12방위 황금·호박 오렌지 방사형 항해성 도발진 확장",
        "F4: 적 6칸 위로 루비·황금 보물 표식(도발) 동시 점등",
        "F5: 황금 금화와 보석 아쿠아 스파크 16개 사방 비산",
        "F6: 로아 앞에 2중 황금·루비 보물 방패(+25%) 칼각 전개",
        "F7: 12방위 항해성과 닻이 황금빛으로 승화",
        "F8: 별빛 금화 몇 점만 반짝이며 종료",
      ],
      promptEn:
        "2D pixel art RPG gilded pirate taunt VFX sprite sheet, 8 horizontal frames (96x96px each), 'Golden Treasure Anchor & 12-Ray Compass Rose': gleaming solid-gold ornate pirate anchor (#FFD04D, #F77F2E) slamming center stage, unleashing a 12-ray golden-and-ruby sunburst compass seal across enemies with scattering gold coins and aqua gem sparkles, and a royal gold-ruby defense crest around the caster, festive crisp pixel art on dark background (#110C1A)",
      promptKo:
        "2D 픽셀 아트 RPG 황금 해적 도발 스킬 VFX 스프라이트 시트, 가로 8프레임(96×96px), '12방위 황금 보물 닻': 화려한 순금 보물 닻(#FFD04D·#F77F2E)이 중앙에 꽂히며 12방위 황금·루비 태양 항해성 도발진 전개, 금화와 아쿠아 보석 스파크 비산, 시전자 주위 황금·루비 보물 방패 전개, 배경(#110C1A)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2", slotCls: "s2",
      name: "「대포 일제사격 · 화약꽃 4연폭」",
      effect: "랜덤 4회 공격 각 90%",
      size: 96, frames: 8, duration: 1520,
      intent: "4발의 황금·루비 축제 화약 포탄이 하늘로 치솟았다가 불꽃놀이처럼 화려한 8방향 스타버스트와 금화 스파크를 뿌리며 랜덤 4회 연속 폭발하는 통쾌한 축제 포격 시안!",
      frameDescs: [
        "F1: 황금 불꽃 꼬리를 끌며 1·2번 루비 화약 포탄 발사",
        "F2: 1번 포탄 명중! 황금·루비 8방향 불꽃놀이 스타버스트 폭발",
        "F3: 2번 포탄 적 후열 명중! 아쿠아·황금 보석 불꽃 폭발",
        "F4: 3·4번 포탄이 황금 별빛 호를 그리며 연속 낙하",
        "F5: 3번 포탄 중앙 명중! 강렬한 태양 순백 화약꽃 폭발",
        "F6: 4번 포탄 보스 명중! 초대형 황금·루비 축제 불꽃 피니시",
        "F7: 4곳에서 반짝이는 금화 불꽃과 별가루 비산",
        "F8: 황금 불씨가 밤하늘에 사라지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG firework cannon barrage VFX sprite sheet, 8 horizontal frames (96x96px each), 'Gilded Firework Cannon 4-Hit Volley': four ruby-and-gold festive cannonballs trailing sparkling trails and bursting at four staggered points into dazzling 8-ray golden-ruby firework starbursts (#FFD04D, #D92B4B, #6CE0FF) with showers of gleaming coins and stars, joyful high-energy pixel art on dark night sky (#110C1A)",
      promptKo:
        "2D 픽셀 아트 RPG 불꽃놀이 포격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '화약꽃 4연폭': 황금·루비 화약 포탄 4발이 별빛 궤적을 그리며 4곳에 8방향 황금·루비·아쿠아 불꽃놀이 스타버스트(#FFD04D·#D92B4B·#6CE0FF)와 금화 스파크를 연속 폭발시키는 축제 포격 도트 이펙트, 배경(#110C1A)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v4 황금 보물", slotCls: "ult",
      name: "「해적 깃발 · 황금 보물 대항해」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3350,
      intent: "v4 황금 축제 시안: 밤하늘 상단에 거대한 황금 태양 항해 나침반이 뜨고, 그 아래 루비·황금 왕관 해적기가 펄럭이며 전장 전체에 반짝이는 보물 금화와 보석 스파크 폭우가 쏟아짐! 아군 전체 황금 승리 깃발(공·방 +15%) + 로아 3개의 회전 황금 커틀러스 반격진!",
      frameDescs: [
        "F1: 밤하늘 상단에 찬란한 황금 태양 항해 나침반 출현",
        "F2: 나침반에서 12줄기 호박·황금 태양 광선이 전장으로 뻗음",
        "F3: 전장 중앙에 황금 왕관 장식 루비 해적 깃발 웅장 강림!",
        "F4: 2프레임 태양 순백·황금 임팩트! 보물 금화 폭우 폭발 개시",
        "F5: 루비·황금 대깃발이 펄럭이며 반짝이는 금화와 보석 32개 비산",
        "F6: 보물 빛줄기가 아군 6칸으로 쏟아지며 공·방 +15% 황금 왕관 점등",
        "F7: 아군 전체 발밑에 화려한 황금·루비 승리 원형 오라 전개",
        "F8: 로아 주위에 3개의 회전 순금 커틀러스 반격진(반격 3회) 완성",
        "F9: 태양 나침반·왕관 해적기·보물 금화 폭우·3반격진 축제 절정!",
        "F10: 아쿠아 보석과 황금 별빛이 전장을 가득 메우며 반짝임",
        "F11: 나침반과 해적 깃발이 Bayer 디더링으로 황금빛 승화",
        "F12: 마지막 보물 금화 몇 점이 반짝이며 호쾌하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG treasure-pirate ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Golden Sun-Compass & Royal Treasure Pirate Flag': radiant giant golden sun-compass (#FFD04D, #F77F2E) blazing at top center casting 12 sunbeams as a crowned ruby-and-gold pirate banner (#D92B4B, #FFD04D) unfurls with a 2-frame solar flash, unleashing a celebratory shower of 32 sparkling golden coins and aqua gem sparkles across the battlefield, crowning allies with golden buff rings while three gleaming gold cutlasses orbit the captain, opulent pixel art on twilight background (#110C1A)",
      promptKo:
        "2D 픽셀 아트 RPG 보물 해적 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '황금 보물 대항해와 태양 해적기': 상단에 거대한 황금 태양 항해 나침반(#FFD04D·#F77F2E)과 12줄기 광선이 펼쳐지고, 2프레임 태양 섬광과 함께 왕관 장식 루비·황금 해적 깃발(#D92B4B) 게양, 전장에 32개의 반짝이는 보물 금화와 아쿠아 보석 폭우, 아군 전체 황금 버프와 선장 주위 3개의 순금 커틀러스 반격진 전개, 배경(#110C1A)",
    },
  };

  function renderV4Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const tx = solo ? W * 0.62 : W * 0.50;
    const ty = solo ? H * 0.36 : H * 0.35;
    const sx = solo ? W * 0.30 : W * 0.50;
    const sy = solo ? H * 0.74 : H * 0.68;

    // 직선 황금 나침반 침 관통 광선
    if (t < 0.58) {
      const k = easeOut(clamp01(t / 0.28));
      const a = t < 0.36 ? 1 : 1 - (t - 0.36) / 0.22;
      const ex = sx + (tx - sx) * k;
      const ey = sy + (ty - sy) * k;
      p.line(sx, sy, ex, ey, C4.amber, a * 0.85, 5);
      p.line(sx, sy, ex, ey, C4.gold, a, 3);
      p.line(sx, sy, ex, ey, C4.core, a, 1);
      if (k > 0.75) {
        const sk = clamp01((t - 0.22) / 0.34);
        p.star4(tx, ty, (solo ? 13 : 20) * a, C4.ruby, C4.core, a);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const d = 5 + sk * (solo ? 18 : 26);
          p.circle(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d, 2, i % 3 === 0 ? C4.sky : C4.gold, a);
        }
      }
    }
    // 로아 황금 다이아 반격 문장
    if (t >= 0.45) {
      const k = easeOut(clamp01((t - 0.45) / 0.30));
      const a = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;
      const r = (solo ? 15 : 22) * k;
      p.diamond(sx, sy, r + 2, C4.ruby, a);
      p.diamond(sx, sy, r, C4.gold, a);
      p.star4(sx, sy, 6 * k, C4.gold, C4.core, a);
    }
  }

  function renderV4Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.50 : H * 0.32;
    const sy = solo ? H * 0.80 : H * 0.68;
    const fade = t < 0.80 ? 1 : 1 - (t - 0.80) / 0.20;

    // 순금 보물 닻 낙하
    const dropK = easeIn(clamp01(t / 0.30));
    p.anchor(cx, -22 + (hitY + 22) * dropK, solo ? 0.90 : 1.25, C4.out, C4.gold, C4.core, fade);

    if (t >= 0.30) {
      const rk = easeOut(clamp01((t - 0.30) / 0.32));
      // 12방위 황금·루비 항해성
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.4;
        const len = (solo ? W * 0.42 : W * 0.46) * rk * (i % 2 === 0 ? 1 : 0.65);
        p.line(cx, hitY + 6, cx + Math.cos(a) * len, hitY + 6 + Math.sin(a) * len * 0.55, i % 2 === 0 ? C4.gold : C4.ruby, fade * 0.85, i % 2 === 0 ? 2 : 1);
      }
      // 보물 금화 & 보석 스파크 14개
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const d = rk * (solo ? 36 : 62) * (0.6 + (i % 3) * 0.2);
        p.circle(cx + Math.cos(a) * d, hitY + 6 + Math.sin(a) * d * 0.6, 2, i % 4 === 0 ? C4.sky : C4.gold, fade);
      }
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            p.diamond(ex, ey - 8, 7 * rk, C4.ruby, fade);
            p.star4(ex, ey - 8, 6 * rk, C4.gold, C4.core, fade);
          });
        });
      }
      // 로아 황금·루비 보물 방패
      if (t >= 0.44) {
        const dk = easeOut(clamp01((t - 0.44) / 0.24));
        const r = (solo ? 18 : 26) * dk;
        p.diamond(cx, sy, r + 2, C4.ruby, fade);
        p.diamond(cx, sy, r, C4.gold, fade);
        p.ring(cx, sy, r * 0.85, r * 0.85, C4.core, fade * 0.85, 1);
      }
    }
  }

  function renderV4Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const targets = getCannonTargets(W, H, solo);
    const origins = [
      { x: W * 0.16, y: H * 0.88 },
      { x: W * 0.84, y: H * 0.88 },
      { x: W * 0.28, y: H * 0.90 },
      { x: W * 0.72, y: H * 0.90 },
    ];
    targets.forEach((tg, i) => {
      const o = origins[i];
      const launch = tg.at - 0.18;
      if (t >= launch && t < tg.at) {
        const fk = clamp01((t - launch) / 0.18);
        const cx = o.x + (tg.x - o.x) * fk;
        const cy = o.y + (tg.y - o.y) * fk - Math.sin(fk * Math.PI) * (solo ? 18 : 30);
        p.star4(cx, cy, solo ? 5 : 7, C4.gold, C4.core, 1);
        for (let s = 1; s <= 4; s++) {
          const u = Math.max(0, fk - s * 0.05);
          p.px(o.x + (tg.x - o.x) * u, o.y + (tg.y - o.y) * u - Math.sin(u * Math.PI) * (solo ? 18 : 30), s % 2 ? C4.gold : C4.ruby, 0.9);
        }
      } else if (t >= tg.at) {
        const bk = clamp01((t - tg.at) / 0.30);
        const a = 1 - bk;
        const R = (solo ? 18 : 28) * easeOut(bk);
        // 8방향 불꽃놀이 스타버스트!
        for (let r = 0; r < 8; r++) {
          const ang = (r / 8) * Math.PI * 2 + i * 0.3;
          const ex = tg.x + Math.cos(ang) * R;
          const ey = tg.y + Math.sin(ang) * R;
          p.line(tg.x, tg.y, ex, ey, r % 2 === 0 ? C4.gold : C4.ruby, a, 2);
          p.circle(ex, ey, 2, r % 3 === 0 ? C4.sky : C4.core, a);
        }
        p.star4(tg.x, tg.y, (solo ? 12 : 18) * a, C4.amber, C4.core, a);
      }
    });
  }

  function renderV4Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const sunY = solo ? H * 0.30 : H * 0.24;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    p.rect(0, 0, W, H, C4.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.38 : 0.76));

    // 1. 상단 거대 황금 태양 항해 나침반 & 12줄기 광선 (0 ~ 0.98)
    const sk = easeOut(clamp01(t / 0.24));
    const sunR = (solo ? W * 0.26 : W * 0.28) * sk;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.35;
      const len = (solo ? W * 0.55 : W * 0.65) * sk;
      p.line(cx, sunY, cx + Math.cos(a) * len, sunY + Math.sin(a) * len, i % 2 === 0 ? C4.gold : C4.amber, 0.32 * fade, i % 2 === 0 ? 3 : 1);
    }
    p.compassRose(cx, sunY, sunR, -t * 0.5, C4.out, C4.amber, C4.gold, C4.core, fade);

    // 2. 중앙 루비·황금 왕관 해적 깃발 강림 (0.16 ~ 0.98)
    if (t >= 0.16) {
      const fk = easeOut(clamp01((t - 0.16) / 0.20));
      const baseY = solo ? H * 0.80 : H * 0.64;
      const poleH = (solo ? H * 0.56 : H * 0.44) * fk;
      p.pirateFlag(cx - (solo ? 10 : 14), baseY - poleH, poleH, (solo ? W * 0.44 : W * 0.42) * fk, solo ? H * 0.26 : H * 0.20, t, C4.out, C4.ruby, C4.gold, C4.core, C4.core, fade);
    }

    // 3. 0.30~0.35: 태양 순백·황금 2프레임 임팩트!
    if (t >= 0.30 && t < 0.35) {
      p.rect(0, 0, W, H, t < 0.325 ? C4.core : C4.gold, 0.52);
      p.star4(cx, sunY, solo ? 54 : 102, C4.gold, C4.core, 1);
    }

    // 4. 보물 금화 & 보석 스파크 32개 폭우 + 아군 승리 버프 + 로아 3순금 반격진 (0.34 ~ 0.98)
    if (t >= 0.34) {
      const ck = clamp01((t - 0.34) / 0.66);
      const count = solo ? 20 : 32;
      for (let i = 0; i < count; i++) {
        const rx = ((i * 41 + 11) % 94 + 3) / 100 * W;
        const ry = (((i * 29 + 7) % 100) / 100 + ck * (0.7 + (i % 3) * 0.25)) % 1.05 * H;
        if (i % 4 === 0) {
          p.star4(rx, ry, 3.5, C4.sky, C4.core, fade);
        } else {
          p.circle(rx, ry, 2.2, C4.gold, fade);
          p.px(rx - 1, ry - 1, C4.core, fade);
        }
      }
      if (t >= 0.48) {
        const bk = easeOut(clamp01((t - 0.48) / 0.22));
        if (!solo) {
          [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
            [H * 0.68, H * 0.87].forEach((ay) => {
              p.ring(ax, ay + 6, 17 * bk, 5.5 * bk, C4.gold, fade, 1.5);
              p.diamond(ax, ay - 12 * bk, 5 * bk, C4.ruby, fade);
              p.star4(ax, ay - 12 * bk, 5 * bk, C4.gold, C4.core, fade);
            });
          });
        }
        const ry = solo ? H * 0.76 : H * 0.68;
        const rad = (solo ? 20 : 30) * bk;
        p.ring(cx, ry, rad, rad * 0.68, C4.gold, fade, 2);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.8 + (i * Math.PI * 2) / 3;
          const bx = cx + Math.cos(a) * rad;
          const by = ry + Math.sin(a) * rad * 0.68;
          p.diamond(bx, by, 5, C4.ruby, fade);
          p.star4(bx, by, 6, C4.gold, C4.core, fade);
        }
      }
    }
  }

  // =========================================================================
  // #02 로아 4개 버전(v1~v4) 전역 등록
  // =========================================================================
  window.ROA_VFX_VERSIONS = {
    v1: {
      id: "v1",
      label: "v1 · 호박풍 & 해수 정통 해적",
      short: "v1 호박풍 정통",
      desc: "일러스트 원색 직결! 진홍·호박금 갈고리 참격 · 흑철 닻 & 청록 해수 · 포물선 4포격 · 진홍 해적 깃발",
      canvasW: 240, canvasH: 320, bgHex: C1.bg,
      PALETTE: PAL_V1,
      SKILLS: V1_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV1Basic, skill1: renderV1Skill1, skill2: renderV1Skill2, ult: renderV1Ult },
    },
    v2: {
      id: "v2",
      label: "v2 · 황혼 유령선 & 폭풍 해전",
      short: "v2 폭풍 유령선",
      desc: "묵직한 진홍 노을·낙뢰 극장판! 커틀러스 X참격 · 폭풍 쇠사슬 닻 & 조타륜 · 좌우 현측 포문 4연사 · 유령선 돌격",
      canvasW: 240, canvasH: 320, bgHex: C2.bg,
      PALETTE: PAL_V2,
      SKILLS: V2_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV2Basic, skill1: renderV2Skill1, skill2: renderV2Skill2, ult: renderV2Ult },
    },
    v3: {
      id: "v3",
      label: "v3 · 심해 에메랄드 와류",
      short: "v3 심해 와류",
      desc: "발광 청록 바다 특화! 해류 와류 훅 · 해구 소용돌이 닻 & 6물기둥 · 심해 수뢰 4연쇄 · 8방위 천해 나침반",
      canvasW: 240, canvasH: 320, bgHex: C3.bg,
      PALETTE: PAL_V3,
      SKILLS: V3_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV3Basic, skill1: renderV3Skill1, skill2: renderV3Skill2, ult: renderV3Ult },
    },
    v4: {
      id: "v4",
      label: "v4 · 황금 보물선 & 태양 항해",
      short: "v4 황금 보물",
      desc: "화려한 황금·루비 축제! 나침반 침 관통 · 12방위 보물 닻 · 불꽃놀이 화약꽃 4연폭 · 태양 나침반 & 보물 폭우",
      canvasW: 240, canvasH: 320, bgHex: C4.bg,
      PALETTE: PAL_V4,
      SKILLS: V4_SKILLS,
      createPainter,
      RENDERERS: { basic: renderV4Basic, skill1: renderV4Skill1, skill2: renderV4Skill2, ult: renderV4Ult },
    },
  };
})();
