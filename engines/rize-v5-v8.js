(function () {
  // =========================================================================
  // 🦇 #03 리제 (RIZE) — 원래 4스킬 기준 + 구도 중복 ZERO 신작 4종 (v5~v8)
  // 원래 스킬: 기본공격(단일 115%+흡혈30%) / 「피의 연회」(세로줄 160%+출혈)
  //            「박쥐 떼」(랜덤 3명 120%+흡혈30%) / 「진홍의 밤」(적 전체 230%+흡혈+보호막)
  // * 기존 바닥링·수직커튼·나선리본·대날개 틀 완전 배제! 4종 전부 100% 독창 구도!
  // * PRO ENGINE v2 (300×400 HD 픽셀 + 픽셀화 가산 블룸 + 노이즈 침식)
  // =========================================================================

  const E = window.VFX_ENGINE_V2;
  if (!E || !window.RIZE_VFX_VERSIONS) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1 } = E;

  function drawBat(p, cx, cy, scale, flap, colBody, colWing, colEye, alpha) {
    if (alpha <= 0.02) return;
    const s = Math.max(1, scale);
    const wy = Math.sin(flap) * 4 * s;
    p.rect(cx - 2 * s, cy - 2 * s, 4 * s, 4 * s, colBody, alpha, false, 0.15);
    p.px(cx - s, cy - s, colEye, alpha, true, 0.9);
    p.px(cx + s, cy - s, colEye, alpha, true, 0.9);
    [-1, 1].forEach((side) => {
      p.line(cx + side * 2 * s, cy, cx + side * 6 * s, cy - 3 * s + wy, colBody, alpha, Math.ceil(2.5 * s), false, 0.15);
      p.line(cx + side * 6 * s, cy - 3 * s + wy, cx + side * 11 * s, cy + wy * 1.2, colWing, alpha, Math.ceil(2 * s), true, 0.65);
    });
  }

  function drawDrainDrops(p, fromPts, toX, toY, prog, colMid, colHi, colCore, sc, alpha) {
    if (prog <= 0 || prog >= 1 || alpha <= 0.02) return;
    const a = Math.sin(prog * Math.PI) * alpha;
    fromPts.forEach(([fx, fy], idx) => {
      for (let i = 0; i < 4; i++) {
        const k = easeInOut(clamp01((prog - i * 0.09) / 0.64));
        if (k <= 0 || k >= 1) continue;
        const off = ((idx + i) % 2 === 0 ? 1 : -1) * (16 + i * 7) * sc * Math.sin(k * Math.PI);
        const x = lerp(fx, toX, k) + off;
        const y = lerp(fy, toY, k);
        p.disc(x, y, 2.2 * sc, colMid, a, true, 0.75);
        p.px(x, y, colCore, a, true, 0.95);
      }
    });
    if (prog > 0.6) {
      const hk = (prog - 0.6) / 0.4;
      p.starFlare(toX, toY, 18 * sc * (1 - hk), 18 * sc * (1 - hk), colHi, colCore, (1 - hk) * alpha, 0.85);
    }
  }

  // =========================================================================
  // ⚰️ VERSION 5: 고딕 흑관 봉인 & 90줄기 진홍 피의 폭우 (Coffin & Crimson Rain)
  // =========================================================================
  const PAL_V5 = [
    { key: "core",  name: "빗방울 순백", hex: "#FFF7F9", role: "섬광 · 빗물 하이라이트" },
    { key: "rose",  name: "혈광 장미", hex: "#FF7597", role: "빗줄기 · 단검 빛" },
    { key: "crim",  name: "진홍 폭우", hex: "#E61742", role: "피의 비 · 폭포 · 박쥐" },
    { key: "dark",  name: "암적 혈색", hex: "#6E081F", role: "관짝 내부 · 안개" },
    { key: "iron",  name: "흑철 관짝", hex: "#3A3348", role: "고딕 흑관 · 철창" },
    { key: "silver", name: "은십자 장식", hex: "#D6D2E8", role: "관짝 십자 · 테두리" },
    { key: "bg",    name: "폭우 칠흑", hex: "#08050D", role: "배경 암전" },
  ];
  const C5 = Object.fromEntries(PAL_V5.map((x) => [x.key, x.hex]));

  const V5_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · v5 흑관", slotCls: "basic",
      name: "「선혈 단검 투척」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 960,
      intent: "리제 원래 기본공격(단일 115% + 흡혈 30%): 짙은 망토 안개에서 빚어진 진홍·은빛 단검이 직선 고속 투척되어 적을 관통하고, 붉은 혈액 방울이 떠올라 리제로 흡수!",
      frameDescs: [
        "F1: 리제 앞에 붉은 안개가 응축되며 은빛·진홍 선혈 단검 생성",
        "F2: 단검이 강렬한 붉은 스미어 꼬리를 끌며 적을 향해 직선 발사!",
        "F3: 적 정중앙 관통! 1프레임 순백·진홍 십자 섬광 폭발",
        "F4: 관통 지점에서 붉은 핏방울 16개가 사방으로 튕겨 오름",
        "F5: 공중에 멈춘 붉은 방울들이 반짝이며 리제 쪽으로 방향 전환",
        "F6: 혈액 방울들이 유려한 곡선을 그리며 리제에게 흡수(흡혈 30%)",
        "F7: 리제 주위에 은은한 진홍 빗방울 회복 오라 점등",
        "F8: 붉은 안개가 흩어지며 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG vampire dagger-throw VFX sprite sheet, 8 horizontal frames (96x96px each), 'Blood Dagger Pierce & Levitating Drops': crimson-and-silver gothic dagger (#E61742, #D6D2E8) materialized from dark mist shooting linearly with a sharp motion smear into the target, bursting into 16 levitating glowing crimson droplets that pause mid-air then curve back to heal the caster, crisp luminous pixel art with quantized bloom on dark background (#08050D)",
      promptKo:
        "2D 픽셀 아트 RPG 흡혈귀 단검 투척 VFX 스프라이트 시트, 가로 8프레임(96×96px), '선혈 단검 투척': 어두운 안개에서 빚어진 은빛·진홍 단검(#D6D2E8·#E61742)이 직선 스미어로 적을 관통, 공중에 떠오른 16개 발광 핏방울이 멈췄다가 시전자로 곡선 흡혈 귀환, 픽셀화 가산 블룸, 배경(#08050D)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · v5 흑관", slotCls: "s1",
      name: "「피의 연회 · 철창 혈폭포」",
      effect: "같은 세로줄 160% + 출혈 1중첩(50%)",
      size: 112, frames: 10, duration: 1460,
      intent: "리제 원래 스킬 1(세로줄 160% + 출혈): 적 세로줄 양옆에서 고딕 흑철 감옥 창살이 쾅! 닫혀 가둔 뒤, 하늘에서 진홍 혈액 폭포가 수직으로 쏟아져 내리며 출혈 각인!",
      frameDescs: [
        "F1: 적 세로줄 좌우 외곽에 6가닥 고딕 흑철·은빛 철창 출현",
        "F2: 좌우 철창이 세로줄 중앙을 향해 쾅!! 빠르게 맞물려 봉쇄!",
        "F3: 2프레임 철창 충돌 임팩트! 은빛 불꽃과 진홍 안개 분출",
        "F4: 봉쇄된 세로줄 천장에서 거대한 진홍 혈액 폭포가 수직 낙하!",
        "F5: 붉은 폭포수가 적 앞줄과 보스를 동시에 덮치며 거품 폭발!",
        "F6: 폭포 바닥에서 좌우로 튀어 오르는 진홍 물보라와 36개 스파크",
        "F7: 철창 틈새로 진홍 출혈 기운이 감돌며 세로줄 전체 출혈 부여",
        "F8: 폭포수가 노이즈 침식으로 붉은 빗방울로 분해",
        "F9: 고딕 철창이 어둠 속으로 서서히 후퇴",
        "F10: 붉은 물방울 잔광만 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG gothic iron-cage waterfall VFX sprite sheet, 10 horizontal frames (112x112px each), 'Blood Banquet — Iron Bars & Crimson Waterfall': heavy gothic dark-iron prison bars (#3A3348, #D6D2E8) slamming shut from left and right to lock an entire vertical enemy column, immediately drenched by a roaring vertical crimson blood waterfall (#E61742, #FF7597) crashing top-to-bottom with white-rose foam splashes and flying sparks, crisp luminous pixel art on dark background (#08050D)",
      promptKo:
        "2D 픽셀 아트 RPG 철창 혈폭포 VFX 스프라이트 시트, 가로 10프레임(112×112px), '피의 연회 · 철창 혈폭포': 적 세로줄 좌우에서 고딕 흑철 창살(#3A3348·#D6D2E8)이 쾅! 닫혀 봉쇄한 직후, 위에서 아래로 쏟아지는 거대 진홍 혈액 폭포(#E61742·#FF7597)와 물보라·출혈 폭발, 배경(#08050D)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · v5 흑관", slotCls: "s2",
      name: "「박쥐 떼 · 삼각 급강하」",
      effect: "랜덤 3명 120%, 흡혈 30%",
      size: 112, frames: 10, duration: 1500,
      intent: "리제 원래 스킬 2(랜덤 3명 120% + 흡혈 30%): 화면 상·좌·우 3방향 끝에서 거대한 진홍 안광 박쥐 3마리가 고속 사선 급강하로 적 3명을 물어뜯고, 붉은 빗방울로 변해 리제에게 흡혈!",
      frameDescs: [
        "F1: 화면 좌상·우상·정상에 3마리 거대 실루엣 박쥐와 붉은 안광 점등",
        "F2: 1번 거대 박쥐가 사선 진홍 스미어를 끌며 적 좌열 급강하 타격!",
        "F3: 2번 거대 박쥐가 역방향 고속 급강하로 적 후열 우측 강타!",
        "F4: 3번 거대 박쥐가 수직 낙하하며 적 중앙을 강렬히 물어뜯음!",
        "F5: 3개 피격 지점에 진홍 이빨 자국 섬광과 30개 혈빛 불티 비산",
        "F6: 급강하한 3마리 박쥐가 흩어지며 진홍 혈액 방울로 변환",
        "F7: 적 3곳에서 리제로 진홍 방울들이 일제히 귀환(흡혈 30%)",
        "F8: 리제 주위에 붉은 빗방울 회복 링 점등",
        "F9: 사선 스미어 잔광이 노이즈로 사라짐",
        "F10: 작은 박쥐 실루엣 하나만 남기고 종료",
      ],
      promptEn:
        "2D pixel art RPG giant-bat dive VFX sprite sheet, 10 horizontal frames (112x112px each), 'Bat Swarm — Triple Giant Dive-Bomb': three large gothic obsidian-and-crimson vampire bats with glowing eyes diving diagonally from top, left, and right borders along sharp crimson motion streaks to bite three staggered enemy targets, erupting fang-bite flashes and crimson sparks before dissolving into blood drops returning to heal the caster, crisp pixel art on dark night sky (#08050D)",
      promptKo:
        "2D 픽셀 아트 RPG 거대 박쥐 3연 급강하 VFX 스프라이트 시트, 가로 10프레임(112×112px), '박쥐 떼 · 삼각 급강하': 상·좌·우 끝에서 3마리 거대 진홍 안광 박쥐가 사선 고속 급강하로 적 3명을 연속 물어뜯고, 핏방울로 변해 시전자로 흡혈 귀환, 배경(#08050D)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v5 흑관 폭우", slotCls: "ult",
      name: "「진홍의 밤 · 흑관 봉인과 붉은 비」",
      effect: "적 전체 230%, 흡혈 30%(초과 보호막 20%)",
      size: 128, frames: 12, duration: 3500,
      intent: "[독창 구도 · 중복 ZERO!] 바닥 링·리본·날개 완전 배제! ① 전장 중앙에 거대한 고딕 흑철 관짝(Obsidian Coffin)이 쾅! 내려앉아 문이 좌우로 열림 → ② 열린 관짝에서 붉은 빗방울이 중력 역전으로 하늘로 솟구침 → ③ 2프레임 정지 후 전 화면에 90줄기 사선 진홍 피의 폭우(Crimson Rain) 대폭격 + 바닥 빗물 파문 연쇄 → ④ 관짝 문이 쾅! 닫히며 붉은 비가 리제의 흑·진홍 보호막으로 흡수!",
      frameDescs: [
        "F1 [흑관 강림]: 칠흑 밤하늘 중앙에 거대한 고딕 십자 흑철 관짝 실루엣 출현",
        "F2 [흑관 개방]: 은빛 십자 문이 좌우로 스르륵 열리며 내부 진홍 심연 노출",
        "F3 [중력 역전]: 열린 흑관에서 수십 개의 진홍 핏방울이 하늘로 거꾸로 솟구침!",
        "F4 [2프레임 정지!]: 핏방울이 공중에 멈추며 칠흑+순백·진홍 고대비 임팩트!",
        "F5 [진홍 폭우 개시!]: 화면 우상→좌하로 90줄기 날카로운 진홍 피의 폭우 작렬!",
        "F6 [전장 폭우]: 적 6칸 전체에 붉은 빗줄기가 쏟아지며 바닥 빗물 파문 링 연쇄 폭발!",
        "F7 [폭우 절정]: 진홍 빗줄기와 은빛 번개 2줄기가 흑관 뒤 밤하늘을 가름!",
        "F8 [대흡혈 역류]: 전장에 고인 붉은 빗물이 18줄기 물방울로 리제에게 일제 흡수!",
        "F9 [흑관 봉인]: 열린 고딕 관짝 문이 쾅!! 닫히며 은빛 십자 봉인 섬광!",
        "F10 [초과 보호막]: 리제 주위에 육각형 흑철·진홍 관짝 문양 보호막 완성!",
        "F11 [노이즈 소멸]: 빗줄기와 흑관이 붉은 안개로 흩어짐",
        "F12 [여운]: 마지막 빗방울 4개만 고요히 떨어지며 여운 마무리",
      ],
      promptEn:
        "2D pixel art RPG original vampire ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Night — Obsidian Coffin & Blood Rain Downpour': monumental gothic dark-iron coffin (#3A3348) adorned with a glowing silver cross (#D6D2E8) appearing center stage and slowly swinging its double doors open, dozens of glowing crimson blood drops (#E61742) rising upward in reverse gravity, freezing in a 2-frame high-contrast flash, then unleashing a torrential diagonal downpour of 90 razor-sharp glowing crimson rain streaks slashing across the entire screen with splashing red puddle ripples on every target before the coffin doors slam shut, unique cinematic pixel art on dark night background (#08050D)",
      promptKo:
        "2D 픽셀 아트 RPG 독창적 흡혈귀 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '진홍의 밤 · 흑관 봉인과 붉은 비': 중앙에 은빛 십자가가 새겨진 거대한 고딕 흑철 관짝(#3A3348·#D6D2E8) 출현 → 문이 열리며 진홍 핏방울이 중력 역전으로 상승 → 2프레임 정지 임팩트 → 화면 전체를 찢는 90줄기 사선 진홍 피의 폭우(#E61742)와 빗물 파문 폭발 → 관짝 문이 쾅 닫히며 흡혈 보호막 완성, 배경(#08050D)",
    },
  };

  function drawGothicCoffin(p, cx, cy, w, h, openFrac, alpha) {
    if (alpha <= 0.02) return;
    // 육각 고딕 관짝 외형 (상단 넓고 위/아래 좁아짐)
    const pts = [
      [cx - w * 0.62, cy - h],
      [cx + w * 0.62, cy - h],
      [cx + w,        cy - h * 0.35],
      [cx + w * 0.70, cy + h],
      [cx - w * 0.70, cy + h],
      [cx - w,        cy - h * 0.35],
    ];
    // 내부 진홍 심연 (문이 열렸을 때 드러남!)
    if (openFrac > 0.04) {
      const iw = w * 0.72 * openFrac;
      p.rect(cx - iw, cy - h * 0.85, iw * 2, h * 1.7, C5.dark, alpha * 0.92, false, 0.25);
      p.rect(cx - iw * 0.6, cy - h * 0.75, iw * 1.2, h * 1.5, C5.crim, alpha * 0.55, true, 0.75);
    }
    // 좌·우 여닫이 관짝 문
    const doorShift = openFrac * w * 0.75;
    [-1, 1].forEach((side) => {
      const dx = side * doorShift;
      p.rect(cx + (side < 0 ? -w * 0.68 + dx : dx), cy - h * 0.88, w * 0.68, h * 1.76, C5.iron, alpha * (1 - openFrac * 0.35), false, 0.1);
      p.line(cx + dx, cy - h * 0.88, cx + dx, cy + h * 0.88, C5.silver, alpha, 2, true, 0.6);
    });
    // 관짝 외곽 은빛 테두리
    for (let i = 0; i < 6; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 6];
      p.line(x0, y0, x1, y1, C5.silver, alpha, 2.5, true, 0.65);
    }
    // 닫혀있을 때 중앙 은빛 십자가 장식
    if (openFrac < 0.35) {
      const ca = alpha * (1 - openFrac / 0.35);
      p.line(cx, cy - h * 0.65, cx, cy + h * 0.65, C5.silver, ca, 3, true, 0.8);
      p.line(cx - w * 0.45, cy - h * 0.22, cx + w * 0.45, cy - h * 0.22, C5.silver, ca, 3, true, 0.8);
      p.starFlare(cx, cy - h * 0.22, 12, 12, C5.rose, C5.core, ca, 0.85);
    }
  }

  function renderV5Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.24 : W * 0.50, sy = solo ? H * 0.80 : H * 0.68;
    const tx = solo ? W * 0.72 : W * 0.50, ty = solo ? H * 0.30 : H * 0.35;

    // 0.00~0.26: 선혈 단검 직선 고속 투척!
    if (t < 0.30) {
      const k = easeIn(clamp01((t - 0.06) / 0.16));
      const dx = lerp(sx, tx, k), dy = lerp(sy, ty, k);
      const bx = lerp(sx, tx, Math.max(0, k - 0.38)), by = lerp(sy, ty, Math.max(0, k - 0.38));
      p.line(bx, by, dx, dy, C5.crim, 0.85, 5 * sc, true, 0.75);
      p.line((bx + dx) / 2, (by + dy) / 2, dx, dy, C5.core, 1, 2 * sc, true, 0.95);
      p.starFlare(dx, dy, 10 * sc, 10 * sc, C5.silver, C5.core, 1, 0.9);
    }
    // 0.20~0.56: 관통 섬광 + 공중 부양 핏방울 16개!
    if (t >= 0.20 && t < 0.64) {
      const pk = clamp01((t - 0.20) / 0.36);
      if (t < 0.27) p.starFlare(tx, ty, 44 * sc, 22 * sc, C5.crim, C5.core, 1, 1.0);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + 0.2;
        const d = easeOut(pk) * (solo ? 34 : 52) * sc * (0.6 + hash1(i * 17) * 0.6);
        const aDrop = t < 0.48 ? 1 : 1 - (t - 0.48) / 0.16;
        p.disc(tx + Math.cos(a) * d, ty + Math.sin(a) * d - pk * 10 * sc, 2.5 * sc, i % 3 === 0 ? C5.rose : C5.crim, aDrop, true, 0.8);
      }
    }
    // 0.44~0.98: 핏방울 리제로 곡선 흡혈 귀환!
    if (t >= 0.44) {
      drawDrainDrops(p, [[tx, ty]], sx, sy, clamp01((t - 0.44) / 0.50), C5.crim, C5.rose, C5.core, sc, 1);
    }
    p.flushBloom(0.84);
  }

  function renderV5Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, yTop = solo ? H * 0.14 : H * 0.06, yBot = solo ? H * 0.84 : H * 0.46;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 1. 좌우 고딕 철창 쾅! 닫힘 (0.00~0.20)
    const shut = easeIn(clamp01(t / 0.18));
    const spread = lerp(solo ? 56 : 86, solo ? 26 : 36, shut) * sc;
    [-1, 1].forEach((side) => {
      for (let b = 0; b < 3; b++) {
        const bx = cx + side * (spread + b * 11 * sc);
        p.rect(bx - 2 * sc, yTop, 4 * sc, yBot - yTop, C5.iron, fade, false, 0.1);
        p.rect(bx - 1 * sc, yTop, 1.5 * sc, yBot - yTop, C5.silver, fade * 0.85, true, 0.5);
      }
    });
    // 가로 빗장
    p.rect(cx - spread - 24 * sc, yTop + 16 * sc, (spread + 24 * sc) * 2, 4 * sc, C5.silver, fade * 0.9, true, 0.55);
    p.rect(cx - spread - 24 * sc, yBot - 16 * sc, (spread + 24 * sc) * 2, 4 * sc, C5.silver, fade * 0.9, true, 0.55);

    if (t >= 0.18 && t < 0.23) {
      p.impactFrame(cx, (yTop + yBot) * 0.5, t < 0.205 ? 0 : 1, C5.crim, C5.core, 0.9);
      p.flushBloom(0.95);
      return;
    }
    // 2. 천장에서 쏟아지는 진홍 혈액 폭포! (0.22~0.94)
    if (t >= 0.22) {
      const fk = easeOutQuint(clamp01((t - 0.22) / 0.16));
      const dis = t < 0.72 ? 0 : (t - 0.72) / 0.24;
      const fw = (solo ? 44 : 62) * sc * (1 - dis * 0.7);
      const fh = (yBot - yTop) * fk;
      // 폭포수 세로 스트림 16줄기 (흐르는 노이즈 질감!)
      for (let i = 0; i < 16; i++) {
        const u = (i / 15) - 0.5;
        const sx0 = cx + u * fw;
        const speedOff = ((t * 280 + i * 31) % 28) * sc;
        p.rect(sx0 - 2 * sc, yTop, 4 * sc, fh, i % 3 === 0 ? C5.rose : C5.crim, 0.65 * fade, true, 0.65);
        p.rect(sx0, yTop + speedOff * 0.4, 1.5 * sc, Math.max(4, fh - speedOff), C5.core, 0.6 * fade, true, 0.85);
      }
      // 바닥 튀어 오르는 핏물 보라 스파크
      p.stretchedSparks({ cx, cy: yBot - 4 * sc, progress: clamp01((t - 0.26) / 0.65), count: solo ? 20 : 36, minSpd: 35 * sc, maxSpd: 145 * sc, gravity: 95 * sc, drag: 2.2, dirAngle: -Math.PI * 0.5, dirSpread: Math.PI * 0.85, colA: C5.crim, colB: C5.rose, colCore: C5.core, seed: 17, alpha: fade });
    }
    p.flushBloom(0.86);
  }

  function renderV5Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = W * 0.50, sy = solo ? H * 0.84 : H * 0.68;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;
    const dives = solo
      ? [
          { ox: 0, oy: H * 0.10, tx: W * 0.28, ty: H * 0.42, at: 0.24 },
          { ox: W, oy: H * 0.10, tx: W * 0.72, ty: H * 0.34, at: 0.38 },
          { ox: W * 0.5, oy: 0,  tx: W * 0.50, ty: H * 0.52, at: 0.52 },
        ]
      : [
          { ox: 0, oy: H * 0.08, tx: W * 0.21, ty: H * 0.35, at: 0.24 },
          { ox: W, oy: H * 0.06, tx: W * 0.79, ty: H * 0.16, at: 0.38 },
          { ox: W * 0.5, oy: 0,  tx: W * 0.50, ty: H * 0.35, at: 0.52 },
        ];

    dives.forEach((d, idx) => {
      const start = d.at - 0.16;
      if (t >= start && t < d.at + 0.14) {
        const k = easeIn(clamp01((t - start) / 0.16));
        const bx = lerp(d.ox, d.tx, k), by = lerp(d.oy, d.ty, k);
        p.line(d.ox, d.oy, bx, by, C5.crim, 0.8 * fade, 5 * sc, true, 0.75);
        p.line(lerp(d.ox, bx, 0.5), lerp(d.oy, by, 0.5), bx, by, C5.core, fade, 2 * sc, true, 0.9);
        drawBat(p, bx, by, 2.2 * sc, t * 28 + idx, C5.iron, C5.crim, C5.core, fade);
      }
      if (t >= d.at) {
        const pk = clamp01((t - d.at) / 0.34);
        // 이빨 물어뜯기 십자 섬광 + 스파크
        if (pk < 0.35) p.starFlare(d.tx, d.ty, 34 * sc * (1 - pk * 2.5), 18 * sc * (1 - pk * 2.5), C5.crim, C5.core, 1, 0.95);
        p.stretchedSparks({ cx: d.tx, cy: d.ty, progress: pk, count: solo ? 10 : 16, minSpd: 35 * sc, maxSpd: 130 * sc, gravity: 45 * sc, drag: 3.0, colA: C5.crim, colB: C5.rose, colCore: C5.core, seed: 30 + idx * 11, alpha: fade });
      }
    });
    if (t >= 0.56) {
      drawDrainDrops(p, dives.map((d) => [d.tx, d.ty]), sx, sy, clamp01((t - 0.56) / 0.38), C5.crim, C5.rose, C5.core, sc, fade);
    }
    p.flushBloom(0.84);
  }

  function renderV5Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, cy = solo ? H * 0.50 : H * 0.44;
    const fade = t < 0.88 ? 1 : 1 - (t - 0.88) / 0.12;

    p.rect(0, 0, W, H, C5.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.58 : 0.88), false, 0);

    // 1. 중앙 고딕 흑철 관짝 개방 (0.04~0.76 열림 → 0.76~0.84 쾅 닫힘!)
    let openFrac = 0;
    if (t >= 0.08 && t < 0.74) openFrac = easeOut(clamp01((t - 0.08) / 0.16));
    else if (t >= 0.74) openFrac = 1 - easeIn(clamp01((t - 0.74) / 0.08));
    drawGothicCoffin(p, cx, cy, (solo ? 34 : 52) * sc, (solo ? 46 : 74) * sc, openFrac, fade);

    // 2. 0.12~0.30: 열린 흑관에서 붉은 핏방울 42개 중력 역전 상승!
    if (t >= 0.12 && t < 0.32) {
      const uk = clamp01((t - 0.12) / 0.18);
      for (let i = 0; i < (solo ? 22 : 42); i++) {
        const dx = (hash1(i * 19) - 0.5) * (solo ? 70 : 120) * sc;
        const startY = cy + (hash1(i * 31) - 0.3) * 80 * sc;
        const y = startY - easeOut(uk) * (80 + hash1(i * 43) * 140) * sc;
        p.line(cx + dx, y, cx + dx, y + 7 * sc, C5.crim, 0.9, 2 * sc, true, 0.8);
        p.px(cx + dx, y, C5.core, 1, true, 0.95);
      }
    }

    // 3. 0.30~0.355: 2프레임 정지 & 고대비 임팩트!
    if (t >= 0.30 && t < 0.355) {
      p.impactFrame(cx, cy, t < 0.328 ? 0 : 1, C5.crim, C5.core, 0.96);
      p.flushBloom(1.0);
      return;
    }

    // 4. 0.35~0.88: 화면 전체 90줄기 사선 진홍 피의 폭우(Crimson Rain) + 바닥 빗물 파문 연쇄!!
    if (t >= 0.35 && t < 0.92) {
      const rk = clamp01((t - 0.35) / 0.57);
      const rAlpha = (rk < 0.1 ? rk / 0.1 : rk > 0.82 ? (1 - rk) / 0.18 : 1) * fade;
      const rainCount = solo ? 44 : 90;
      for (let i = 0; i < rainCount; i++) {
        const seedX = hash1(i * 53.7);
        const seedY = hash1(i * 29.3);
        const spd = 1.4 + hash1(i * 17.1) * 1.1;
        const py = ((seedY + rk * spd * 2.2) % 1.15 - 0.1) * H;
        const px0 = ((seedX - rk * spd * 0.55 + 2) % 1.15 - 0.05) * W;
        const len = (18 + hash1(i * 41.9) * 26) * sc;
        const col = i % 5 === 0 ? C5.core : i % 2 === 0 ? C5.crim : C5.rose;
        p.line(px0, py, px0 - len * 0.28, py + len, col, rAlpha * (i % 3 === 0 ? 0.95 : 0.68), i % 6 === 0 ? 2 : 1, true, 0.78);
      }
      // 적 6칸 빗물 파문 링 연쇄 폭발!
      const puddles = solo
        ? [[W * 0.28, H * 0.72], [W * 0.72, H * 0.74]]
        : [[W * 0.21, H * 0.18], [W * 0.50, H * 0.18], [W * 0.79, H * 0.18], [W * 0.21, H * 0.37], [W * 0.50, H * 0.37], [W * 0.79, H * 0.37]];
      puddles.forEach(([px0, py0], idx) => {
        const phase = (rk * 3.2 + idx * 0.23) % 1;
        const rr = (10 + easeOut(phase) * 24) * sc;
        const pa = (1 - phase) * rAlpha;
        for (let a = 0; a < 24; a++) {
          const ang = (a / 24) * Math.PI * 2;
          p.px(px0 + Math.cos(ang) * rr, py0 + Math.sin(ang) * rr * 0.35, C5.rose, pa, true, 0.75);
        }
      });
    }

    // 5. 0.78~0.96: 관짝 문 닫힘 섬광 + 리제 육각 흑철·진홍 보호막!
    if (t >= 0.80 && t < 0.85) {
      p.starFlare(cx, cy - 16 * sc, 52 * sc, 24 * sc, C5.silver, C5.core, 1, 0.95);
    }
    if (t >= 0.62 && !solo) {
      drawDrainDrops(p, [[W * 0.21, H * 0.26], [W * 0.50, H * 0.22], [W * 0.79, H * 0.26]], cx, H * 0.68, clamp01((t - 0.62) / 0.32), C5.crim, C5.rose, C5.core, sc, fade);
    }
    p.flushBloom(0.90);
  }

  // =========================================================================
  // 🕯️ VERSION 6: 고딕 대저택 12촛불 샹들리에 추락 & 거울 회랑 (Chandelier Drop)
  // =========================================================================
  const PAL_V6 = [
    { key: "core",  name: "촛불 순백", hex: "#FFFBF0", role: "불꽃 코어 · 거울 섬광" },
    { key: "gold",  name: "샹들리에 금빛", hex: "#FFD260", role: "샹들리에 몸체 · 사슬" },
    { key: "amber", name: "촛불 주황", hex: "#FF8533", role: "연옥 불바다 하이라이트" },
    { key: "crim",  name: "진홍 화염", hex: "#E81C44", role: "불바다 · 거울 빛" },
    { key: "wine",  name: "심홍 벨벳", hex: "#6B0A22", role: "불꽃 외곽" },
    { key: "glass", name: "수정 은빛", hex: "#D8ECFF", role: "샹들리에 수정 · 거울 파편" },
    { key: "bg",    name: "대저택 어둠", hex: "#0B070E", role: "배경 암전" },
  ];
  const C6 = Object.fromEntries(PAL_V6.map((x) => [x.key, x.hex]));

  const V6_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · v6 저택", slotCls: "basic",
      name: "「거울 균열 절단」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 960,
      intent: "리제 원래 기본공격: 적 정면에 수직 유리 거울 균열이 쩍! 갈라지며 붉은 거울빛이 적을 베어내고, 흩어진 수정 파편이 리제로 흡수!",
      frameDescs: [
        "F1: 적 앞에 고딕 은빛 사각 거울 프레임 순간 생성",
        "F2: 거울 중앙에 날카로운 순백·진홍 수직 균열 번개 쩍! 갈라짐",
        "F3: 1프레임 거울 파쇄 섬광 + 24개 수정·진홍 파편 사방 폭발!",
        "F4: 깨진 거울 틈새에서 붉은 섬광이 적을 관통",
        "F5: 수정 파편들이 붉게 물들며 공중 회전",
        "F6: 진홍 빛방울들이 리제로 곡선 귀환(흡혈 30%)",
        "F7: 리제 앞에 반짝이는 거울 회복 섬광",
        "F8: 은빛 유리 가루 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG mirror-shatter vampire attack VFX sprite sheet, 8 horizontal frames (96x96px each), 'Mirror Rift Slash & Shard Drain': ornate silver gothic mirror frame flashing before the target, splitting down the center with a jagged white-crimson crack (#FFFBF0, #E81C44) into 24 flying reflective crystal glass shards (#D8ECFF) and crimson sparks returning to heal the caster, crisp pixel art with quantized bloom on dark background (#0B070E)",
      promptKo:
        "2D 픽셀 아트 RPG 거울 파쇄 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '거울 균열 절단': 적 앞 은빛 고딕 거울에 순백·진홍 균열이 쩍 갈라지며 24개 수정 파편(#D8ECFF) 폭발 및 흡혈 귀환, 배경(#0B070E)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · v6 저택", slotCls: "s1",
      name: "「피의 연회 · 진홍 촛대 점화」",
      effect: "같은 세로줄 160% + 출혈 1중첩(50%)",
      size: 112, frames: 10, duration: 1460,
      intent: "리제 원래 스킬 1(세로줄 160% + 출혈): 세로줄 양옆에 황금 고딕 촛대 4개가 일렬 점등된 뒤, 4개 촛불이 진홍 화염 폭풍으로 합쳐져 세로줄을 수직으로 불태움!",
      frameDescs: [
        "F1: 적 세로줄 좌우에 4개의 황금 고딕 촛대 실루엣 출현",
        "F2: 4개 촛불이 순차적으로 황금·순백 불꽃 점화",
        "F3: 촛불이 순식간에 진홍 연옥 화염으로 폭주하며 중앙으로 수렴!",
        "F4: 2프레임 임팩트! 세로줄 전체를 태우는 진홍·주황 화염 회랑 폭발!",
        "F5: 비대칭 연옥 불꽃 클러스터 2연 폭발 & 40개 불티 상승",
        "F6: 세로줄 앞줄·보스에 진홍 화염 출혈 낙인 점등",
        "F7: 촛대 잔상이 붉은 불티로 타들어감",
        "F8: 화염 회랑이 노이즈 침식으로 분해",
        "F9: 따뜻한 황금·진홍 불똥이 하늘로 흩날림",
        "F10: 마지막 촛불 하나 꺼지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG gothic candelabra fire VFX sprite sheet, 10 horizontal frames (112x112px each), 'Blood Banquet — Candelabra Corridor': four golden gothic candelabras (#FFD260) lining a vertical enemy column igniting simultaneously and erupting inward into a roaring crimson-and-amber flame corridor (#E81C44, #FF8533) with asymmetrical fire bursts and 40 rising embers, crisp pixel art with quantized bloom on dark mansion background (#0B070E)",
      promptKo:
        "2D 픽셀 아트 RPG 고딕 촛대 화염 VFX 스프라이트 시트, 가로 10프레임(112×112px), '피의 연회 · 진홍 촛대 점화': 적 세로줄 좌우 4개 황금 촛대(#FFD260) 동시 점화 후 진홍·주황 화염 회랑(#E81C44·#FF8533) 폭발 및 40 불티 상승, 배경(#0B070E)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · v6 저택", slotCls: "s2",
      name: "「박쥐 떼 · 거울 회랑 습격」",
      effect: "랜덤 3명 120%, 흡혈 30%",
      size: 112, frames: 10, duration: 1520,
      intent: "리제 원래 스킬 2(랜덤 3명 120% + 흡혈 30%): 적 3명 바로 옆에 붉게 빛나는 고딕 아치 거울 포털 3개가 열리며 박쥐 무리가 쏟아져 나와 적을 덮치고 리제 거울로 귀환!",
      frameDescs: [
        "F1: 적 3곳 옆에 빛나는 은빛·진홍 고딕 아치 거울 포털 3개 개방",
        "F2: 1번 거울에서 진홍 박쥐 무리가 쏟아져 나와 적 좌열 습격!",
        "F3: 2번 거울에서 박쥐 무리 분출! 적 후열 우측 강타!",
        "F4: 3번 거울 개방! 적 중앙에 박쥐 무리 집중 폭발!",
        "F5: 3개 거울이 깨지며 수정 파편과 붉은 불티 비산",
        "F6: 흡혈 붉은 빛이 리제 옆 거울 포털로 회귀",
        "F7: 리제 거울에서 회복 빛이 쏟아져 흡혈 완료",
        "F8: 거울 프레임이 은빛 가루로 분해",
        "F9: 박쥐 3마리가 흩어짐",
        "F10: 우아하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG mirror-portal bat ambush VFX sprite sheet, 10 horizontal frames (112x112px each), 'Bat Swarm — Mirror Gallery Ambush': three glowing arched silver-and-crimson gothic mirror portals (#D8ECFF, #E81C44) opening beside three targets, unleashing bursts of crimson pixel bats and sparkling glass shards before siphoning glowing blood light back through a portal beside the caster, crisp pixel art on dark background (#0B070E)",
      promptKo:
        "2D 픽셀 아트 RPG 거울 포털 박쥐 습격 VFX 스프라이트 시트, 가로 10프레임(112×112px), '박쥐 떼 · 거울 회랑 습격': 적 3곳 옆 은빛·진홍 고딕 거울 포털(#D8ECFF·#E81C44) 3개 개방 → 박쥐 무리 연쇄 습격 및 거울 파쇄 → 시전자 거울로 흡혈 귀환, 배경(#0B070E)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v6 샹들리에", slotCls: "ult",
      name: "「진홍의 밤 · 대저택 샹들리에 추락」",
      effect: "적 전체 230%, 흡혈 30%(초과 보호막 20%)",
      size: 128, frames: 12, duration: 3500,
      intent: "[독창 구도 · 중복 ZERO!] 바닥 링·리본·날개 완전 배제! ① 천장에 12개 촛불이 켜진 초대형 황금·수정 고딕 샹들리에가 육중하게 흔들림 → ② 날카로운 진홍 칼날이 사슬을 싹둑! 절단 → ③ 초대형 샹들리에가 적 진형으로 자유낙하 쾅!! 충돌(2프레임 대파쇄!) → ④ 48개 수정 파편 비산 & 12촛불이 화면 가로 전체를 덮는 진홍 연옥 불바다로 대폭발!",
      frameDescs: [
        "F1 [샹들리에 현현]: 천장에 12촛불 초대형 황금·수정 고딕 샹들리에 출현",
        "F2 [육중한 진자]: 샹들리에가 사슬에 매달려 좌우로 육중히 흔들리며 촛불 발광",
        "F3 [사슬 절단!]: 천장 사슬을 가로지르는 초고속 진홍·순백 수평 일섬 싹둑!!",
        "F4 [자유낙하]: 사슬이 끊긴 거대 샹들리에가 12촛불 궤적을 끌며 급속 추락!",
        "F5 [2프레임 대충돌!]: 적 진형 정중앙 쾅!! 칠흑+순백·화염 고대비 대파쇄 임팩트!",
        "F6 [수정 48파편]: 부서진 샹들리에에서 48개 수정 파편과 황금 불티 사방 대폭발!",
        "F7 [진홍 불바다!]: 12촛불이 합쳐져 적 진형 가로 전체를 덮는 진홍·주황 연옥 불바다!",
        "F8 [불길 절정]: 화면 가로를 뒤덮은 불꽃 파도와 60개 상승 불티 폭풍!",
        "F9 [만찬 흡혈]: 불바다의 진홍 마력이 리제에게 일제 흡입되며 체력 완전 회복",
        "F10 [수정 보호막]: 흩어졌던 은빛 수정 파편이 리제 앞에 모여 수정 보호막 완성",
        "F11 [노이즈 침식]: 진홍 불바다가 2D 노이즈로 타들어가며 소멸",
        "F12 [여운]: 반짝이는 수정 가루와 불씨 몇 점 남기고 마무리",
      ],
      promptEn:
        "2D pixel art RPG original gothic mansion ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Night — Grand Chandelier Crash': colossal ornate golden-and-crystal gothic chandelier (#FFD260, #D8ECFF) holding 12 lit candles swinging heavily from the top ceiling, a sharp horizontal crimson slash severing its iron chain, the giant chandelier plummeting straight down into a 2-frame high-contrast shatter impact, exploding into 48 gleaming crystal shards and igniting a roaring horizontal carpet of crimson-and-amber flames (#E81C44, #FF8533) sweeping across the entire battlefield, cinematic crisp pixel art on dark hall background (#0B070E)",
      promptKo:
        "2D 픽셀 아트 RPG 독창적 대저택 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '진홍의 밤 · 대저택 샹들리에 추락': 천장에 매달린 12촛불 초대형 황금·수정 샹들리에(#FFD260·#D8ECFF) → 진홍 일섬으로 사슬 절단 → 자유낙하 2프레임 대파쇄 충돌 → 48개 수정 파편과 전장 가로 전체를 덮는 진홍·주황 연옥 불바다(#E81C44·#FF8533) 대폭발, 배경(#0B070E)",
    },
  };

  function drawChandelier(p, cx, cy, w, h, swingAng, alpha) {
    if (alpha <= 0.02) return;
    const ox = Math.sin(swingAng) * 14;
    const x0 = cx + ox;
    // 중앙 황금 축 + 2단 촛대 아치
    p.rect(x0 - 3, cy - h, 6, h * 1.4, C6.gold, alpha, false, 0.5);
    p.rect(x0 - 1, cy - h, 2, h * 1.4, C6.core, alpha, true, 0.85);
    // 2단 가로 황금 팔 & 수정 드롭
    [
      { dy: -h * 0.15, span: w * 0.65, candles: 5 },
      { dy:  h * 0.25, span: w,        candles: 7 },
    ].forEach((tier) => {
      const ty = cy + tier.dy;
      p.line(x0 - tier.span, ty, x0 + tier.span, ty, C6.gold, alpha, 3, true, 0.65);
      p.line(x0 - tier.span, ty + 3, x0, ty + 14, C6.gold, alpha * 0.85, 2, true, 0.45);
      p.line(x0 + tier.span, ty + 3, x0, ty + 14, C6.gold, alpha * 0.85, 2, true, 0.45);
      for (let i = 0; i < tier.candles; i++) {
        const u = i / (tier.candles - 1) - 0.5;
        const kx = x0 + u * tier.span * 2;
        // 양초 + 불꽃 + 아래 수정 방울
        p.rect(kx - 1.5, ty - 7, 3, 7, C6.core, alpha, false, 0.35);
        p.disc(kx, ty - 10, 2.5, C6.amber, alpha, true, 0.85);
        p.px(kx, ty - 11, C6.core, alpha, true, 1.0);
        p.line(kx, ty + 3, kx, ty + 9, C6.glass, alpha * 0.85, 1, true, 0.7);
      }
    });
  }

  function renderV6Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.26 : W * 0.50, sy = solo ? H * 0.80 : H * 0.68;
    const tx = solo ? W * 0.66 : W * 0.50, ty = solo ? H * 0.34 : H * 0.35;

    if (t < 0.26) {
      const k = easeOut(clamp01(t / 0.12));
      const rw = 24 * sc * k, rh = 34 * sc * k;
      p.rect(tx - rw, ty - rh, rw * 2, rh * 2, C6.glass, 0.22, true, 0.45);
      p.line(tx - rw, ty - rh, tx + rw, ty - rh, C6.glass, 0.9, 2 * sc, true, 0.7);
      p.line(tx - rw, ty + rh, tx + rw, ty + rh, C6.glass, 0.9, 2 * sc, true, 0.7);
      p.line(tx - rw, ty - rh, tx - rw, ty + rh, C6.glass, 0.9, 2 * sc, true, 0.7);
      p.line(tx + rw, ty - rh, tx + rw, ty + rh, C6.glass, 0.9, 2 * sc, true, 0.7);
      if (t >= 0.10) {
        p.line(tx - 6 * sc, ty - rh, tx + 6 * sc, ty + rh, C6.crim, 1, 3 * sc, true, 0.9);
        p.line(tx - 6 * sc, ty - rh, tx + 6 * sc, ty + rh, C6.core, 1, 1.5 * sc, true, 1.0);
      }
    }
    if (t >= 0.22 && t < 0.76) {
      const pk = clamp01((t - 0.22) / 0.52);
      if (t < 0.28) p.starFlare(tx, ty, 44 * sc, 44 * sc, C6.crim, C6.core, 1, 1.0);
      p.stretchedSparks({ cx: tx, cy: ty, progress: pk, count: solo ? 16 : 24, minSpd: 36 * sc, maxSpd: 145 * sc, gravity: 50 * sc, drag: 2.8, colA: C6.glass, colB: C6.crim, colCore: C6.core, seed: 13, alpha: 1 });
    }
    if (t >= 0.46) {
      drawDrainDrops(p, [[tx, ty]], sx, sy, clamp01((t - 0.46) / 0.48), C6.crim, C6.gold, C6.core, sc, 1);
    }
    p.flushBloom(0.84);
  }

  function renderV6Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, yTop = solo ? H * 0.16 : H * 0.10, yBot = solo ? H * 0.84 : H * 0.46;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 세로줄 좌우 4개 황금 촛대 점등!
    const candPts = [
      [cx - 38 * sc, yTop + 26 * sc], [cx + 38 * sc, yTop + 26 * sc],
      [cx - 38 * sc, yBot - 18 * sc], [cx + 38 * sc, yBot - 18 * sc],
    ];
    candPts.forEach(([kx, ky], idx) => {
      if (t < idx * 0.04) return;
      p.rect(kx - 2 * sc, ky, 4 * sc, 16 * sc, C6.gold, fade, false, 0.4);
      p.disc(kx, ky - 3 * sc, 4 * sc, C6.amber, fade, true, 0.85);
      p.px(kx, ky - 4 * sc, C6.core, fade, true, 1.0);
    });
    if (t >= 0.22 && t < 0.27) {
      p.impactFrame(cx, (yTop + yBot) * 0.5, t < 0.245 ? 0 : 1, C6.amber, C6.core, 0.92);
      p.flushBloom(0.95);
      return;
    }
    if (t >= 0.26) {
      const pk = clamp01((t - 0.26) / 0.64);
      p.organicBurst({ cx, cy: yTop + 28 * sc, progress: pk, scale: (solo ? 30 : 44) * sc, clusters: 12, colSmoke: C6.wine, colDark: C6.wine, colMid: C6.crim, colHi: C6.amber, colCore: C6.core, seed: 21, alpha: fade });
      p.organicBurst({ cx, cy: yBot - 16 * sc, progress: clamp01(pk * 1.15 - 0.08), scale: (solo ? 32 : 48) * sc, clusters: 12, colSmoke: C6.wine, colDark: C6.wine, colMid: C6.crim, colHi: C6.amber, colCore: C6.core, seed: 35, alpha: fade });
      p.stretchedSparks({ cx, cy: (yTop + yBot) * 0.5, progress: pk, count: solo ? 24 : 40, minSpd: 38 * sc, maxSpd: 165 * sc, gravity: -38 * sc, drag: 2.4, colA: C6.amber, colB: C6.crim, colCore: C6.core, seed: 47, alpha: fade });
    }
    p.flushBloom(0.86);
  }

  function renderV6Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = W * 0.50, sy = solo ? H * 0.84 : H * 0.68;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;
    const portals = solo
      ? [{ x: W * 0.26, y: H * 0.34, at: 0.18 }, { x: W * 0.74, y: H * 0.30, at: 0.32 }, { x: W * 0.50, y: H * 0.52, at: 0.46 }]
      : [{ x: W * 0.21, y: H * 0.35, at: 0.18 }, { x: W * 0.79, y: H * 0.16, at: 0.32 }, { x: W * 0.50, y: H * 0.35, at: 0.46 }];

    portals.forEach((pt, idx) => {
      if (t >= pt.at - 0.12 && t < pt.at + 0.38) {
        const open = easeOut(clamp01((t - (pt.at - 0.12)) / 0.12));
        const rw = 16 * sc * open, rh = 24 * sc * open;
        p.rect(pt.x - rw, pt.y - rh, rw * 2, rh * 2, C6.wine, 0.55 * fade, false, 0.2);
        p.line(pt.x - rw, pt.y - rh, pt.x + rw, pt.y - rh, C6.glass, fade, 2 * sc, true, 0.7);
        p.line(pt.x - rw, pt.y + rh, pt.x + rw, pt.y + rh, C6.glass, fade, 2 * sc, true, 0.7);
        p.line(pt.x - rw, pt.y - rh, pt.x - rw, pt.y + rh, C6.gold, fade, 2 * sc, true, 0.6);
        p.line(pt.x + rw, pt.y - rh, pt.x + rw, pt.y + rh, C6.gold, fade, 2 * sc, true, 0.6);
      }
      if (t >= pt.at) {
        const pk = clamp01((t - pt.at) / 0.36);
        for (let b = 0; b < 5; b++) {
          const a = (b / 5) * Math.PI * 2 + idx;
          const d = easeOut(pk) * 40 * sc;
          drawBat(p, pt.x + Math.cos(a) * d, pt.y + Math.sin(a) * d, 1.2 * sc, t * 26 + b, C6.wine, C6.crim, C6.core, (1 - pk) * fade);
        }
        p.stretchedSparks({ cx: pt.x, cy: pt.y, progress: pk, count: 14, minSpd: 30 * sc, maxSpd: 120 * sc, gravity: 40 * sc, drag: 2.8, colA: C6.glass, colB: C6.crim, colCore: C6.core, seed: 50 + idx * 9, alpha: fade });
      }
    });
    if (t >= 0.56) {
      drawDrainDrops(p, portals.map((pt) => [pt.x, pt.y]), sx, sy, clamp01((t - 0.56) / 0.38), C6.crim, C6.gold, C6.core, sc, fade);
    }
    p.flushBloom(0.84);
  }

  function renderV6Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, crashY = solo ? H * 0.66 : H * 0.36;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;

    p.rect(0, 0, W, H, C6.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.56 : 0.88), false, 0);

    // 1. 0.00~0.38: 천장 12촛불 거대 샹들리에 흔들림 → 0.22 사슬 절단 → 자유낙하 추락!
    if (t < 0.40) {
      const cut = t >= 0.22;
      const fallK = cut ? easeIn(clamp01((t - 0.22) / 0.16)) : 0;
      const chanY = lerp(solo ? H * 0.26 : H * 0.18, crashY, fallK);
      const swing = cut ? 0 : Math.sin(t * 14) * 0.35;
      // 천장 사슬 (끊기기 전)
      if (!cut) {
        p.line(cx, 0, cx + Math.sin(swing) * 14, chanY - 26 * sc, C6.gold, 0.9, 3 * sc, true, 0.55);
      }
      drawChandelier(p, cx, chanY, (solo ? 46 : 74) * sc, (solo ? 24 : 34) * sc, swing, 1);
      // 0.20~0.26: 사슬을 싹둑 자르는 초고속 진홍 일섬!
      if (t >= 0.20 && t < 0.27) {
        const k = easeOutQuint(clamp01((t - 0.20) / 0.05));
        const cutY = (solo ? H * 0.10 : H * 0.07);
        p.line(cx - 95 * sc * k, cutY, cx + 95 * sc * k, cutY, C6.crim, 1, 5 * sc, true, 0.9);
        p.line(cx - 95 * sc * k, cutY, cx + 95 * sc * k, cutY, C6.core, 1, 2 * sc, true, 1.0);
        p.starFlare(cx, cutY, 30 * sc, 16 * sc, C6.gold, C6.core, 1, 1.0);
      }
      p.flushBloom(0.88);
      return;
    }

    // 2. 0.38~0.44: 2프레임 대파쇄 충돌 임팩트!!
    if (t >= 0.38 && t < 0.44) {
      p.impactFrame(cx, crashY, t < 0.41 ? 0 : 1, C6.amber, C6.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    // 3. 0.43~1.00: 48개 수정 파편 대폭발 + 화면 가로 전체를 집어삼키는 진홍 연옥 불바다!!
    const ck = clamp01((t - 0.43) / 0.57);
    const spread = easeOutQuint(clamp01((t - 0.43) / 0.22));
    // 가로 전체 진홍 불바다 (14개 중첩 화염 기둥 커튼 — 원형 링이 아닌 수평 불바다!)
    const fireCols = solo ? 10 : 16;
    for (let i = 0; i < fireCols; i++) {
      const u = i / (fireCols - 1);
      const fx = lerp(cx - W * 0.48 * spread, cx + W * 0.48 * spread, u);
      const distCenter = Math.abs(u - 0.5) * 2;
      const fh = (solo ? 42 : 76) * sc * (1 - distCenter * 0.45) * (0.75 + 0.25 * Math.sin(t * 16 + i * 1.9)) * fade;
      const fw = (solo ? 14 : 20) * sc;
      p.rect(fx - fw * 0.5, crashY + 12 * sc - fh, fw, fh, C6.wine, 0.55 * fade, false, 0.2);
      p.rect(fx - fw * 0.35, crashY + 12 * sc - fh * 0.85, fw * 0.7, fh * 0.85, C6.crim, 0.78 * fade, true, 0.75);
      p.rect(fx - fw * 0.16, crashY + 12 * sc - fh * 0.60, fw * 0.32, fh * 0.60, i % 2 ? C6.amber : C6.gold, 0.85 * fade, true, 0.9);
      if (i % 3 === 0) p.starFlare(fx, crashY + 10 * sc - fh, 6 * sc, 9 * sc, C6.amber, C6.core, fade * 0.85, 0.8);
    }
    // 48개 수정 샹들리에 파편 + 60 상승 불티 폭풍!
    for (let i = 0; i < (solo ? 24 : 48); i++) {
      const a = (i / 48) * Math.PI * 2 + hash1(i * 19) * 0.2;
      const d = easeOut(ck) * (solo ? 62 : 145) * sc * (0.4 + hash1(i * 31) * 0.8);
      const gx = cx + Math.cos(a) * d, gy = crashY + Math.sin(a) * d * 0.72 + ck * ck * 34 * sc;
      p.rect(gx, gy, 3 * sc, 4 * sc, i % 3 === 0 ? C6.core : i % 2 ? C6.glass : C6.gold, (1 - ck * 0.75) * fade, true, 0.85);
    }
    p.stretchedSparks({ cx, cy: crashY, progress: ck, count: solo ? 32 : 60, minSpd: 45 * sc, maxSpd: 205 * sc, gravity: -42 * sc, drag: 2.2, colA: C6.amber, colB: C6.crim, colCore: C6.core, seed: 89, alpha: fade });
    if (t >= 0.64 && !solo) {
      drawDrainDrops(p, [[W * 0.21, crashY], [cx, crashY], [W * 0.79, crashY]], cx, H * 0.68, clamp01((t - 0.64) / 0.30), C6.crim, C6.gold, C6.core, sc, fade);
    }
    p.flushBloom(0.92);
  }

  // =========================================================================
  // 🎭 VERSION 7: 블러드 오페라 무대 커튼 & 24가닥 인형실 (Crimson Puppet Opera)
  // =========================================================================
  const PAL_V7 = [
    { key: "core",  name: "은실 순백", hex: "#FFFFFF", role: "인형실 단절 섬광" },
    { key: "silver", name: "은빛 실크", hex: "#E4D9FF", role: "교차 현 · 바늘" },
    { key: "crimHi", name: "진홍 실크", hex: "#FF265C", role: "24가닥 인형실" },
    { key: "velvet", name: "벨벳 진홍", hex: "#9E0D2E", role: "무대 커튼 주색" },
    { key: "fold",  name: "커튼 주름", hex: "#4A0618", role: "벨벳 깊은 주름" },
    { key: "gold",  name: "커튼 술 금빛", hex: "#F5C451", role: "무대 커튼 금장" },
    { key: "bg",    name: "오페라 칠흑", hex: "#09050E", role: "배경 암전" },
  ];
  const C7 = Object.fromEntries(PAL_V7.map((x) => [x.key, x.hex]));

  const V7_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · v7 오페라", slotCls: "basic",
      name: "「진홍 인형실 단절」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 960,
      intent: "리제 원래 기본공격: 화면 좌우에서 5가닥의 팽팽한 진홍·은빛 실크 실이 적 중심을 교차 관통해 팅! 튕겨져 베어내고, 붉은 실이 감겨 돌아오며 흡혈!",
      frameDescs: [
        "F1: 적 주위로 5가닥 진홍 실크 실이 사선으로 고속 전개",
        "F2: 5가닥 실이 적 중심에서 교차하며 팽팽히 긴장!",
        "F3: 팅!! 모든 실이 순백으로 번쩍이며 적을 일제 단절!",
        "F4: 절단 지점에서 은빛·진홍 불티 28개 사방 비산",
        "F5: 느슨해진 진홍 실들이 곡선을 그리며 리제 쪽으로 당겨짐",
        "F6: 실을 타고 진홍 혈광이 리제에게 흡수(흡혈 30%)",
        "F7: 리제 주위 은빛 십자 회복 섬광",
        "F8: 실크 잔광이 흩어지며 마무리",
      ],
      promptEn:
        "2D pixel art RPG crimson-thread vampire attack VFX sprite sheet, 8 horizontal frames (96x96px each), 'Crimson Puppet-Strings Sever': five razor-thin taut crimson-and-silver silk threads (#FF265C, #E4D9FF) shooting across the target in an intersecting web, snapping pure-white in a crisp cutting flash with 28 stretched sparks before reeling glowing blood light back to the caster, sharp elegant pixel art on dark stage background (#09050E)",
      promptKo:
        "2D 픽셀 아트 RPG 진홍 인형실 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '진홍 인형실 단절': 5가닥 팽팽한 진홍·은빛 실크 실(#FF265C·#E4D9FF)이 적을 교차 결박한 뒤 순백 섬광과 함께 일제 단절 및 흡혈 귀환, 배경(#09050E)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · v7 오페라", slotCls: "s1",
      name: "「피의 연회 · 진홍 봉합실」",
      effect: "같은 세로줄 160% + 출혈 1중첩(50%)",
      size: 112, frames: 10, duration: 1460,
      intent: "리제 원래 스킬 1(세로줄 160% + 출혈): 적 세로줄 2명을 은빛 바늘이 지그재그 진홍 실로 고속 봉합(Stitch)한 뒤, 한 번에 쫙!! 잡아당겨 세로줄 전체 출혈 파열!",
      frameDescs: [
        "F1: 은빛 광선 바늘이 세로줄 상단에서 고속 하강하며 진홍 실 전개",
        "F2: 세로줄 좌우를 7회 지그재그로 빠르게 꿰매 내려감!",
        "F3: 세로줄 전체가 팽팽한 진홍 지그재그 실로 완전 봉합!",
        "F4: 쫙!! 2프레임 순백 임팩트와 함께 봉합실이 중앙으로 급격 수축!",
        "F5: 적 세로줄 앞줄·보스 동시 진홍 출혈 파열 & 40개 불티 폭발!",
        "F6: 끊어진 진홍 실 가닥들이 공중에 흩날림",
        "F7: 세로줄에 은빛·진홍 출혈 바늘 문양 점등",
        "F8: 실 잔광이 노이즈로 서서히 소멸",
        "F9: 진홍 불씨 상승",
        "F10: 우아하게 마무리",
      ],
      promptEn:
        "2D pixel art RPG crimson-stitch column VFX sprite sheet, 10 horizontal frames (112x112px each), 'Blood Banquet — Crimson Zigzag Stitch': gleaming silver needle threading seven taut zigzag crimson silk stitches (#FF265C, #E4D9FF) down an entire vertical enemy column, then yanking violently tight in a 2-frame white flash causing explosive crimson bleed bursts and 40 flying sparks, sharp theatrical pixel art on dark stage background (#09050E)",
      promptKo:
        "2D 픽셀 아트 RPG 진홍 봉합실 VFX 스프라이트 시트, 가로 10프레임(112×112px), '피의 연회 · 진홍 봉합실': 은빛 바늘이 적 세로줄을 7회 지그재그 진홍 실(#FF265C)로 고속 봉합 후 한 번에 쫙 당겨 2프레임 임팩트 출혈 파열, 배경(#09050E)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · v7 오페라", slotCls: "s2",
      name: "「박쥐 떼 · 꼭두각시 박쥐극」",
      effect: "랜덤 3명 120%, 흡혈 30%",
      size: 112, frames: 10, duration: 1500,
      intent: "리제 원래 스킬 2(랜덤 3명 120% + 흡혈 30%): 천장에서 내려온 진홍 실크 줄에 매달린 9마리 박쥐 인형이 적 3명 위로 춤추듯 하강 강타하고 실을 감아올리며 흡혈!",
      frameDescs: [
        "F1: 천장에서 3갈래 은빛·진홍 꼭두각시 실이 적 3곳 위로 하강",
        "F2: 1번 줄 끝에서 진홍 박쥐 3마리가 춤추듯 급강하 타격!",
        "F3: 2번 줄 박쥐 무리 적 후열 강타 & 진홍 스파크 폭발!",
        "F4: 3번 줄 박쥐 무리 적 중앙 강타 & 은빛 섬광!",
        "F5: 3곳 피격 지점에 진홍 실크 매듭 폭발",
        "F6: 꼭두각시 실이 반짝이며 리제로 혈광을 끌어올림(흡혈 30%)",
        "F7: 리제 주위 은빛·진홍 실크 회복 오라",
        "F8: 천장 실들이 스르륵 감겨 올라감",
        "F9: 박쥐 잔상 소멸",
        "F10: 마무리",
      ],
      promptEn:
        "2D pixel art RPG marionette-bat VFX sprite sheet, 10 horizontal frames (112x112px each), 'Bat Swarm — Crimson Marionette Bats': glowing crimson puppet strings descending from top stage guiding nine dancing crimson-and-black pixel bats onto three staggered targets in crisp theatrical bursts, reeling glowing lifedrain back to the caster, unique pixel art on dark theater background (#09050E)",
      promptKo:
        "2D 픽셀 아트 RPG 꼭두각시 박쥐 VFX 스프라이트 시트, 가로 10프레임(112×112px), '박쥐 떼 · 꼭두각시 박쥐극': 천장 진홍 실크 줄에 매달린 9마리 박쥐가 적 3곳에 하강 강타 후 실을 감아올리며 흡혈, 배경(#09050E)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v7 블러드 오페라", slotCls: "ult",
      name: "「진홍의 밤 · 블러드 오페라 만가닥 단절」",
      effect: "적 전체 230%, 흡혈 30%(초과 보호막 20%)",
      size: 128, frames: 12, duration: 3500,
      intent: "[독창 구도 · 중복 ZERO!] 바닥 링·리본·날개 완전 배제! ① 화면 좌·우 끝에서 거대한 진홍 벨벳 오페라 무대 커튼이 황금 술과 함께 장엄하게 열림 → ② 사방 모서리에서 전 화면을 거미줄처럼 엮는 24가닥 초박 진홍·은빛 인형실이 찰칵! 찰칵! 순차 전개 → ③ 중앙 손가락 튕김 섬광 순간! 2프레임 흑백 반전과 함께 24가닥 실 전체가 순백으로 일제 단절 폭발!! → ④ 좌우 벨벳 커튼이 스르륵 닫히며 리제에 진홍 보호막 완성!",
      frameDescs: [
        "F1 [커튼 개막]: 화면 좌·우 끝에서 거대한 진홍 벨벳 무대 커튼이 황금 술과 함께 열림",
        "F2 [실크 전개 1]: 사방 모서리에서 12가닥 진홍·은빛 인형실이 전장을 고속 횡단!",
        "F3 [실크 전개 2]: 총 24가닥의 팽팽한 진홍 실크 거미줄이 화면 전체를 완벽 포박!",
        "F4 [핑거 스냅!]: 중앙에 눈부신 은빛 십자 섬광 — 24가닥 실 일제히 팽팽히 떨림!",
        "F5 [2프레임 만가닥 단절!]: 칠흑+순백 반전 임팩트! 24가닥 실 전체가 동시에 순백 절단!!",
        "F6 [전장 절단 폭발]: 적 6칸 전체에서 진홍·은빛 교차 절단 섬광과 64 스파크 폭발!",
        "F7 [실크 폭풍]: 끊어진 진홍 실크 가닥들이 붉은 불티와 함께 전장에 흩날림",
        "F8 [오페라 흡혈]: 흩날린 진홍 실들이 리제로 일제히 감겨 들며 체력 완전 흡혈!",
        "F9 [벨벳 보호막]: 리제 주위에 황금·진홍 오페라 문양 보호막 점등",
        "F10 [커튼 폐막 시작]: 좌우에서 진홍 벨벳 무대 커튼이 우아하게 다시 닫힘",
        "F11 [피날레 여운]: 닫히는 커튼 틈새로 마지막 은빛 별빛이 반짝임",
        "F12 [종막]: 완벽한 오페라 피날레로 마무리",
      ],
      promptEn:
        "2D pixel art RPG original opera-theater ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Night — Blood Opera 24-String Sever': heavy theatrical crimson velvet stage curtains (#9E0D2E, #4A0618) trimmed in gold (#F5C451) sweeping open from left and right edges, 24 razor-thin taut crimson-and-silver silk puppet threads (#FF265C, #E4D9FF) snapping sequentially corner-to-corner into a full-screen cutting web, culminating in a bright center finger-snap glint and a 2-frame inverted flash where all 24 strings blaze pure white simultaneously slicing every target with 64 sparks before the velvet curtains draw smoothly shut, highly original pixel art on dark stage background (#09050E)",
      promptKo:
        "2D 픽셀 아트 RPG 독창적 오페라 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '진홍의 밤 · 블러드 오페라 만가닥 단절': 좌우 황금 술 달린 거대 진홍 벨벳 무대 커튼(#9E0D2E·#F5C451) 개막 → 사방 모서리에서 24가닥 팽팽한 진홍·은빛 인형실(#FF265C·#E4D9FF) 전 화면 교차 전개 → 중앙 핑거스냅 & 2프레임 흑백 반전과 함께 24가닥 실 일제 순백 단절 폭발 → 벨벳 커튼 우아한 폐막, 배경(#09050E)",
    },
  };

  function drawStageCurtains(p, W, H, openFrac, alpha) {
    // openFrac: 0(닫힘) ~ 1(열림)
    const curW = Math.floor(W * 0.46 * (1 - openFrac * 0.82));
    if (curW < 4 || alpha <= 0.02) return;
    [-1, 1].forEach((side) => {
      const xStart = side < 0 ? 0 : W - curW;
      for (let x = 0; x < curW; x += 3) {
        const fold = Math.sin((x / Math.max(1, curW)) * Math.PI * 5);
        const col = fold > 0.25 ? C7.velvet : C7.fold;
        p.rect(xStart + x, 0, 3, H, col, alpha * 0.92, false, 0.08);
      }
      // 커튼 안쪽 황금 술 테두리
      const edgeX = side < 0 ? curW - 3 : W - curW;
      p.rect(edgeX, 0, 3, H, C7.gold, alpha, true, 0.65);
    });
  }

  function renderV7Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.24 : W * 0.50, sy = solo ? H * 0.80 : H * 0.68;
    const tx = solo ? W * 0.64 : W * 0.50, ty = solo ? H * 0.36 : H * 0.35;

    const lines = [[-55, -28, 55, 22], [-52, 26, 54, -24], [-40, -42, 42, 40], [-60, 0, 60, -4], [46, -38, -46, 36]];
    if (t < 0.60) {
      const a = t < 0.36 ? 1 : 1 - (t - 0.36) / 0.24;
      const snap = t >= 0.22 && t < 0.28;
      lines.forEach(([x0, y0, x1, y1], idx) => {
        const k = easeOutQuint(clamp01((t - idx * 0.02) / 0.12));
        if (k <= 0) return;
        const ex = lerp(tx + x0 * sc, tx + x1 * sc, k), ey = lerp(ty + y0 * sc, ty + y1 * sc, k);
        p.line(tx + x0 * sc, ty + y0 * sc, ex, ey, snap ? C7.core : (idx % 2 ? C7.crimHi : C7.silver), a, snap ? 2.5 * sc : 1.5 * sc, true, snap ? 1.0 : 0.75);
      });
      if (snap) p.starFlare(tx, ty, 38 * sc, 38 * sc, C7.crimHi, C7.core, 1, 1.0);
    }
    if (t >= 0.24 && t < 0.78) {
      p.stretchedSparks({ cx: tx, cy: ty, progress: clamp01((t - 0.24) / 0.52), count: solo ? 18 : 28, minSpd: 36 * sc, maxSpd: 145 * sc, gravity: 38 * sc, drag: 3.0, colA: C7.crimHi, colB: C7.silver, colCore: C7.core, seed: 15, alpha: 1 });
    }
    if (t >= 0.48) drawDrainDrops(p, [[tx, ty]], sx, sy, clamp01((t - 0.48) / 0.46), C7.crimHi, C7.silver, C7.core, sc, 1);
    p.flushBloom(0.84);
  }

  function renderV7Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, yTop = solo ? H * 0.14 : H * 0.08, yBot = solo ? H * 0.86 : H * 0.46;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 지그재그 7단 진홍 봉합실 → 0.34 쫙 수축 파열!
    const stitchProg = clamp01(t / 0.30);
    const pull = t < 0.34 ? 0 : easeOutQuint(clamp01((t - 0.34) / 0.12));
    const hw = lerp(solo ? 36 : 48, 4, pull) * sc;
    const segs = 7;
    const maxSeg = Math.ceil(stitchProg * segs);
    if (t >= 0.34 && t < 0.39) {
      p.impactFrame(cx, (yTop + yBot) * 0.5, t < 0.365 ? 0 : 1, C7.crimHi, C7.core, 0.94);
      p.flushBloom(0.96);
      return;
    }
    for (let i = 0; i < maxSeg; i++) {
      const y0 = lerp(yTop, yBot, i / segs), y1 = lerp(yTop, yBot, (i + 1) / segs);
      const x0 = cx + (i % 2 === 0 ? -hw : hw), x1 = cx + (i % 2 === 0 ? hw : -hw);
      p.line(x0, y0, x1, y1, pull > 0.2 ? C7.core : C7.crimHi, fade, (pull > 0.2 ? 3 : 2) * sc, true, 0.85);
    }
    if (t >= 0.38) {
      const pk = clamp01((t - 0.38) / 0.58);
      p.organicBurst({ cx, cy: lerp(yTop, yBot, 0.32), progress: pk, scale: (solo ? 26 : 38) * sc, clusters: 10, colSmoke: C7.fold, colDark: C7.velvet, colMid: C7.crimHi, colHi: C7.silver, colCore: C7.core, seed: 31, alpha: fade });
      p.organicBurst({ cx, cy: lerp(yTop, yBot, 0.72), progress: pk, scale: (solo ? 26 : 38) * sc, clusters: 10, colSmoke: C7.fold, colDark: C7.velvet, colMid: C7.crimHi, colHi: C7.silver, colCore: C7.core, seed: 41, alpha: fade });
      p.stretchedSparks({ cx, cy: (yTop + yBot) * 0.5, progress: pk, count: solo ? 24 : 40, minSpd: 40 * sc, maxSpd: 165 * sc, gravity: 40 * sc, drag: 2.8, colA: C7.crimHi, colB: C7.silver, colCore: C7.core, seed: 51, alpha: fade });
    }
    p.flushBloom(0.86);
  }

  function renderV7Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = W * 0.50, sy = solo ? H * 0.84 : H * 0.68;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;
    const targets = solo
      ? [{ x: W * 0.26, y: H * 0.38, at: 0.22 }, { x: W * 0.74, y: H * 0.32, at: 0.36 }, { x: W * 0.50, y: H * 0.52, at: 0.50 }]
      : [{ x: W * 0.21, y: H * 0.35, at: 0.22 }, { x: W * 0.79, y: H * 0.16, at: 0.36 }, { x: W * 0.50, y: H * 0.35, at: 0.50 }];

    targets.forEach((tg, idx) => {
      const drop = easeOut(clamp01((t - (tg.at - 0.16)) / 0.16));
      if (t >= tg.at - 0.16 && t < 0.82) {
        const curY = lerp(0, tg.y, drop);
        p.line(tg.x, 0, tg.x, curY, C7.silver, 0.75 * fade, 1, true, 0.65);
        for (let b = -1; b <= 1; b++) {
          drawBat(p, tg.x + b * 14 * sc, curY + Math.abs(b) * 8 * sc, 1.3 * sc, t * 24 + b + idx, C7.fold, C7.crimHi, C7.core, fade);
        }
      }
      if (t >= tg.at) {
        const pk = clamp01((t - tg.at) / 0.34);
        if (pk < 0.3) p.starFlare(tg.x, tg.y, 28 * sc * (1 - pk * 3), 28 * sc * (1 - pk * 3), C7.crimHi, C7.core, 1, 0.95);
        p.stretchedSparks({ cx: tg.x, cy: tg.y, progress: pk, count: 14, minSpd: 32 * sc, maxSpd: 120 * sc, gravity: 38 * sc, drag: 3.0, colA: C7.crimHi, colB: C7.silver, colCore: C7.core, seed: 60 + idx * 9, alpha: fade });
      }
    });
    if (t >= 0.56) drawDrainDrops(p, targets.map((tg) => [tg.x, tg.y]), sx, sy, clamp01((t - 0.56) / 0.38), C7.crimHi, C7.silver, C7.core, sc, fade);
    p.flushBloom(0.84);
  }

  function renderV7Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, cy = H * 0.44;
    const fade = t < 0.90 ? 1 : 1 - (t - 0.90) / 0.10;

    p.rect(0, 0, W, H, C7.bg, (t < 0.06 ? t / 0.06 : fade) * (solo ? 0.56 : 0.88), false, 0);

    // 1. 0.08~0.42: 사방 모서리에서 24가닥 팽팽한 진홍·은빛 인형실 순차 거미줄 전개!
    const stringCount = solo ? 14 : 24;
    const webProg = clamp01((t - 0.08) / 0.30);
    const snapTime = t >= 0.42 && t < 0.48;
    const afterSnap = t >= 0.48;

    if (snapTime) {
      // 2프레임 24가닥 일제 순백 단절 반전 임팩트!!
      p.rect(0, 0, W, H, t < 0.45 ? "#06040A" : C7.core, t < 0.45 ? 0.9 : 0.45, false, 0);
      for (let i = 0; i < stringCount; i++) {
        const p0x = i % 2 === 0 ? 0 : W * hash1(i * 19.7);
        const p0y = i % 2 === 0 ? H * hash1(i * 31.3) : 0;
        const p1x = i % 2 === 0 ? W : W * hash1(i * 47.1);
        const p1y = i % 2 === 0 ? H * hash1(i * 61.9) : H;
        p.line(p0x, p0y, p1x, p1y, C7.core, 1, 2.5 * sc, true, 1.0);
      }
      p.starFlare(cx, cy, W * 0.46, H * 0.34, C7.crimHi, C7.core, 1, 1.0);
      p.flushBloom(1.0);
      return;
    }

    if (t >= 0.08 && t < 0.80) {
      const sAlpha = afterSnap ? clamp01(1 - (t - 0.48) / 0.32) : 1;
      for (let i = 0; i < stringCount; i++) {
        const appearAt = (i / stringCount) * 0.85;
        if (webProg < appearAt) continue;
        const k = easeOutQuint(clamp01((webProg - appearAt) / 0.15));
        const p0x = i % 2 === 0 ? 0 : W * hash1(i * 19.7);
        const p0y = i % 2 === 0 ? H * hash1(i * 31.3) : 0;
        const p1x = i % 2 === 0 ? W : W * hash1(i * 47.1);
        const p1y = i % 2 === 0 ? H * hash1(i * 61.9) : H;
        const ex = lerp(p0x, p1x, k), ey = lerp(p0y, p1y, k);
        // 단절 직전 진동 떨림!
        const vib = t >= 0.36 && !afterSnap ? Math.sin(t * 95 + i) * 2.5 * sc : 0;
        p.line(p0x, p0y + vib, ex, ey - vib, i % 3 === 0 ? C7.silver : C7.crimHi, sAlpha * 0.9, (i % 4 === 0 ? 2 : 1) * sc, true, 0.8);
      }
      // 0.36~0.42: 중앙 핑거 스냅 예고 섬광!
      if (t >= 0.36 && !afterSnap) {
        p.starFlare(cx, cy, 24 * sc, 24 * sc, C7.silver, C7.core, 1, 0.95);
      }
    }

    // 2. 단절 직후 적 6칸 교차 절단 폭발 + 64 속도 스파크!
    if (afterSnap) {
      const pk = clamp01((t - 0.48) / 0.48);
      p.stretchedSparks({ cx, cy, progress: pk, count: solo ? 32 : 64, minSpd: 45 * sc, maxSpd: 210 * sc, gravity: 30 * sc, drag: 2.3, colA: C7.crimHi, colB: C7.silver, colCore: C7.core, seed: 99, alpha: fade });
      if (!solo && pk < 0.5) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => p.starFlare(ex, ey, 22 * sc * (1 - pk * 2), 14 * sc * (1 - pk * 2), C7.crimHi, C7.core, 1 - pk * 2, 0.9));
        });
      }
      if (t >= 0.62 && !solo) {
        drawDrainDrops(p, [[W * 0.21, H * 0.26], [cx, H * 0.20], [W * 0.79, H * 0.26]], cx, H * 0.68, clamp01((t - 0.62) / 0.30), C7.crimHi, C7.gold, C7.core, sc, fade);
      }
    }

    // 3. 최전경 진홍 벨벳 무대 커튼 개폐! (0~0.16 열림 → 0.78~0.98 우아히 닫힘!)
    let curOpen = 1;
    if (t < 0.16) curOpen = easeOut(t / 0.16);
    else if (t >= 0.78) curOpen = 1 - easeInOut(clamp01((t - 0.78) / 0.18));
    drawStageCurtains(p, W, H, curOpen, fade);

    p.flushBloom(0.90);
  }

  // =========================================================================
  // 🕰️ VERSION 8: 자정의 시계탑 & 12:00 정각 파쇄 타종 (Midnight Clocktower)
  // =========================================================================
  const PAL_V8 = [
    { key: "core",  name: "자정 순백", hex: "#FFFFFF", role: "12시 타종 섬광" },
    { key: "gold",  name: "시계탑 금장", hex: "#F7CA57", role: "로마 숫자 · 시침·분침" },
    { key: "crim",  name: "자정 진홍", hex: "#FF1E56", role: "12시 파쇄 · 박쥐" },
    { key: "violet", name: "자정 보라", hex: "#8B5CF6", role: "시계탑 마력" },
    { key: "gear",  name: "은철 톱니", hex: "#B8C4E0", role: "맞물린 톱니바퀴" },
    { key: "dark",  name: "탑 석재흑", hex: "#1F1A30", role: "시계판 음영" },
    { key: "bg",    name: "자정 밤하늘", hex: "#070612", role: "배경 암전" },
  ];
  const C8 = Object.fromEntries(PAL_V8.map((x) => [x.key, x.hex]));

  const V8_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · v8 시계탑", slotCls: "basic",
      name: "「분침 칼날 베기」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 960,
      intent: "리제 원래 기본공격: 은철·황금 시계 분침 칼날이 적 위에서 째깍! 120° 회전하며 예리하게 베어내고 붉은 톱니 불티 폭발 + 흡혈 귀환!",
      frameDescs: [
        "F1: 적 앞에 작은 황금 시계 눈금과 은빛 분침 출현",
        "F2: 분침 칼날이 고속 회전하며 적을 날카롭게 절단!",
        "F3: 1프레임 자정 섬광 + 28개 은철·진홍 스파크 폭발",
        "F4: 회전 궤적이 노이즈 침식으로 분해",
        "F5: 붉은 시간 입자가 리제 쪽으로 역류",
        "F6: 리제에게 흡혈 30% 회복 완료",
        "F7: 작은 톱니 회복 링 반짝임",
        "F8: 깔끔히 마무리",
      ],
      promptEn:
        "2D pixel art RPG clockwork-vampire attack VFX sprite sheet, 8 horizontal frames (96x96px each), 'Minute-Hand Razor Sweep': ornate golden-and-silver clock hand (#F7CA57, #B8C4E0) snapping 120 degrees across a glowing crimson dial arc (#FF1E56) with crisp white cutting edge and 28 flying gear sparks reeling crimson time energy back to heal the caster, crisp pixel art on midnight sky (#070612)",
      promptKo:
        "2D 픽셀 아트 RPG 시계탑 흡혈귀 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '분침 칼날 베기': 황금·은철 시계 분침(#F7CA57·#B8C4E0)이 진홍 호를 그리며 120° 고속 회전 절단, 28개 톱니 스파크와 흡혈 귀환, 배경(#070612)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · v8 시계탑", slotCls: "s1",
      name: "「피의 연회 · 거대 시계추 단두」",
      effect: "같은 세로줄 160% + 출혈 1중첩(50%)",
      size: 112, frames: 10, duration: 1480,
      intent: "리제 원래 스킬 1(세로줄 160% + 출혈): 천장에 매달린 거대한 은빛·진홍 초승달 시계추(Pendulum Blade)가 적 세로줄 위로 좌→우→좌 2회 육중하게 왕복 절단하며 핏빛 출혈 폭발!",
      frameDescs: [
        "F1: 천장 시계축에 매달린 거대 은철 초승달 시계추 좌측 상단 대기",
        "F2: 1차 스윙! 좌→우로 거대 시계추가 적 세로줄을 묵직하게 가로 베기!",
        "F3: 2프레임 중앙 절단 임팩트! 진홍·황금 스파크 폭발!",
        "F4: 우측 끝에서 멈칫한 시계추가 2차 역방향 스윙 개시!",
        "F5: 우→좌 역방향 대절단! 보라·진홍 잔상 아크가 세로줄을 두 번 찢음",
        "F6: 적 세로줄 앞줄·보스 동시 출혈 폭발 & 42 속도 스파크",
        "F7: 맞물린 소형 톱니바퀴와 출혈 표식 점등",
        "F8: 시계추 궤적이 2D 노이즈로 흩어짐",
        "F9: 시계추가 어둠 속으로 멈춤",
        "F10: 마무리",
      ],
      promptEn:
        "2D pixel art RPG gothic pendulum-blade VFX sprite sheet, 10 horizontal frames (112x112px each), 'Blood Banquet — Giant Clock Pendulum Cleave': colossal silver-and-gold crescent pendulum axe (#B8C4E0, #F7CA57) swinging heavily left-to-right then right-to-left across a vertical enemy column leaving blazing crimson-and-violet tapered arc trails (#FF1E56, #8B5CF6), a 2-frame central impact flash, and 42 stretched sparks, iconic crisp pixel art on midnight background (#070612)",
      promptKo:
        "2D 픽셀 아트 RPG 시계추 절단 VFX 스프라이트 시트, 가로 10프레임(112×112px), '피의 연회 · 거대 시계추 단두': 천장에 매달린 초대형 은철·황금 초승달 시계추(#B8C4E0·#F7CA57)가 적 세로줄을 좌↔우 2회 왕복 절단, 진홍·보라 테이퍼 궤적과 42 스파크 출혈 폭발, 배경(#070612)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · v8 시계탑", slotCls: "s2",
      name: "「박쥐 떼 · 톱니바퀴 밤의 무리」",
      effect: "랜덤 3명 120%, 흡혈 30%",
      size: 112, frames: 10, duration: 1500,
      intent: "리제 원래 스킬 2(랜덤 3명 120% + 흡혈 30%): 전장 중앙에 회전하는 3개의 은철 톱니바퀴가 맞물려 돌며 그 틈새에서 진홍 박쥐 무리가 3갈래 시계 방향으로 날아가 적 3명을 강타 & 흡혈!",
      frameDescs: [
        "F1: 전장 중앙에 3개의 빛나는 은철·황금 시계 톱니바퀴 출현",
        "F2: 톱니바퀴가 고속 역회전하며 3방향으로 진홍 박쥐 무리 사출!",
        "F3: 1번·2번 적에게 박쥐 무리 도달 & 진홍·보라 폭발!",
        "F4: 3번 적 중앙 강타 & 황금 톱니 스파크 비산!",
        "F5: 적 3곳에 시계 바늘 십자 섬광 연쇄",
        "F6: 진홍 시간 입자가 리제로 역류하며 흡혈 30% 완료",
        "F7: 리제 주위 은철 톱니 회복 링 회전",
        "F8: 톱니바퀴가 서서히 멈추며 소멸",
        "F9: 별빛 톱니 가루 흩날림",
        "F10: 마무리",
      ],
      promptEn:
        "2D pixel art RPG clockwork-bat swarm VFX sprite sheet, 10 horizontal frames (112x112px each), 'Bat Swarm — Clockwork Gear Flock': three interlocking glowing silver-and-gold clockwork gears (#B8C4E0, #F7CA57) spinning center stage and flinging three waves of glowing crimson pixel bats outward to strike three targets with violet-crimson bursts and return lifedrain, crisp pixel art on midnight background (#070612)",
      promptKo:
        "2D 픽셀 아트 RPG 톱니바퀴 박쥐 떼 VFX 스프라이트 시트, 가로 10프레임(112×112px), '박쥐 떼 · 톱니바퀴 밤의 무리': 중앙에 맞물려 도는 3개 은철·황금 톱니바퀴(#B8C4E0·#F7CA57)에서 진홍 박쥐 무리가 3갈래 사출되어 적 3곳 타격 및 흡혈 귀환, 배경(#070612)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v8 자정 시계탑", slotCls: "ult",
      name: "「진홍의 밤 · 자정 12시의 시계탑」",
      effect: "적 전체 230%, 흡혈 30%(초과 보호막 20%)",
      size: 128, frames: 12, duration: 3550,
      intent: "[독창 구도 · 중복 ZERO!] 바닥 링·리본·날개 완전 배제! ① 화면 정면을 꽉 채우는 초대형 고딕 시계탑 문자판과 맞물려 도는 3개의 은철 톱니바퀴 출현 → ② 시침과 분침이 11:55 → 11:58 → 11:59로 째깍째깍 올라가다 12:00 자정 정각에 딱!! 합체 → ③ 2프레임 자정 반전 임팩트와 함께 시계판이 산산조각 파쇄되며 12개 로마 눈금에서 진홍 충격파 & 36개 톱니·유리 파편 + 박쥐 폭풍 대폭발!",
      frameDescs: [
        "F1 [시계탑 개방]: 화면 정중앙에 거대한 고딕 시계 문자판과 3개 은철 톱니바퀴 출현",
        "F2 [11:56]: 톱니가 맞물려 돌며 황금 분침이 째깍! 12시를 향해 급속 이동",
        "F3 [11:59]: 시침과 분침이 자정 직전 맞닿으며 12시 눈금이 진홍·순백으로 백열!",
        "F4 [12:00 자정 타종!]: 정각 합체 순간 — 2프레임 칠흑+순백·진홍 고대비 임팩트!!",
        "F5 [시계판 대파쇄!]: 초대형 시계 유리가 산산조각 깨지며 12방향 진홍 광선 폭발!",
        "F6 [타종 음파]: 중심에서 화면 전체로 퍼져 나가는 3겹 거대 진홍·보라 종소리 음파!",
        "F7 [톱니 & 박쥐 폭풍]: 깨진 시계 톱니 파편 36개 · 박쥐 18마리 · 70 스파크 전장 휩쓸음!",
        "F8 [자정의 흡혈]: 적 6칸 전체에서 진홍 시간이 역류해 리제로 완전 흡혈!",
        "F9 [은철 보호막]: 리제 주위에 회전하는 황금 시계 톱니·진홍 보호막 완성!",
        "F10 [2차 타종 여진]: 12시 정각 눈금에서 마지막 순백 십자 별빛 펄스",
        "F11 [노이즈 소멸]: 부서진 시계판과 톱니가 은빛 가루로 승화",
        "F12 [여운]: 자정의 별빛 몇 점만 고요히 반짝이며 마무리",
      ],
      promptEn:
        "2D pixel art RPG original clocktower ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Night — Midnight 12:00 Clocktower Shatter': colossal front-facing ornate gothic clock face (#F7CA57, #B8C4E0) with three interlocking spinning silver clockwork gears filling the screen, golden hour and minute hands ticking dramatically to 12:00 midnight, striking dead-center into a 2-frame high-contrast flash that shatters the entire clock face into 36 flying glass-and-gear shards, blasting 12 radial crimson beams (#FF1E56), expanding violet-crimson bell shockwaves (#8B5CF6), and 18 emerging bats across all targets, totally original pixel art on midnight background (#070612)",
      promptKo:
        "2D 픽셀 아트 RPG 독창적 시계탑 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '진홍의 밤 · 자정 12시의 시계탑': 정면을 꽉 채우는 초대형 고딕 시계 문자판(#F7CA57)과 맞물려 도는 3개 은철 톱니바퀴(#B8C4E0) → 시침·분침이 12:00 자정 정각 합체 → 2프레임 고대비 타종 임팩트와 함께 시계판 전체 대파쇄, 12방향 진홍 광선(#FF1E56)·3겹 보라 종소리 음파·36 톱니파편 & 18박쥐 대폭발, 배경(#070612)",
    },
  };

  function drawGear(p, cx, cy, r, teeth, rot, colMain, colHi, alpha) {
    if (alpha <= 0.02 || r < 4) return;
    const steps = 32;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + rot;
      p.rect(cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r - 1, 2, 2, colMain, alpha, true, 0.5);
      p.px(cx + Math.cos(a) * (r * 0.55), cy + Math.sin(a) * (r * 0.55), colHi, alpha * 0.8, true, 0.4);
    }
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2 + rot;
      p.line(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), colHi, alpha, 2.5, true, 0.65);
    }
    // 4개 내부 살
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + rot;
      p.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, colMain, alpha * 0.75, 1.5, true, 0.4);
    }
  }

  function renderV8Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.24 : W * 0.50, sy = solo ? H * 0.80 : H * 0.68;
    const tx = solo ? W * 0.62 : W * 0.50, ty = solo ? H * 0.36 : H * 0.35;

    if (t < 0.62) {
      const sweep = easeOutQuint(clamp01((t - 0.06) / 0.14));
      const dis = t < 0.24 ? 0 : easeIn(clamp01((t - 0.24) / 0.36));
      p.taperedArcSlash({ cx: tx, cy: ty, rx: (solo ? 36 : 56) * sc, ry: (solo ? 36 : 56) * sc, a0: -Math.PI * 0.85, a1: -Math.PI * 0.05, maxThick: (solo ? 12 : 18) * sc, sweep, dissolve: dis, colDark: C8.dark, colMid: C8.crim, colHi: C8.gold, colCore: C8.core, seed: 11, alpha: 1 });
      // 은빛 분침 바늘 본체
      const handA = lerp(-Math.PI * 0.85, -Math.PI * 0.05, sweep);
      const a = t < 0.36 ? 1 : 1 - (t - 0.36) / 0.26;
      p.line(tx, ty, tx + Math.cos(handA) * (solo ? 38 : 58) * sc, ty + Math.sin(handA) * (solo ? 38 : 58) * sc, C8.core, a, 3 * sc, true, 0.95);
    }
    if (t >= 0.18 && t < 0.76) {
      p.stretchedSparks({ cx: tx, cy: ty, progress: clamp01((t - 0.18) / 0.56), count: solo ? 18 : 28, minSpd: 35 * sc, maxSpd: 145 * sc, gravity: 42 * sc, drag: 3.0, colA: C8.gold, colB: C8.crim, colCore: C8.core, seed: 23, alpha: 1 });
    }
    if (t >= 0.46) drawDrainDrops(p, [[tx, ty]], sx, sy, clamp01((t - 0.46) / 0.48), C8.crim, C8.gold, C8.core, sc, 1);
    p.flushBloom(0.84);
  }

  function renderV8Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, pivotY = 0, len = solo ? H * 0.64 : H * 0.36;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;

    // 2회 육중한 시계추 스윙! (0~0.38 좌→우, 0.38~0.76 우→좌)
    const swingAng = t < 0.38
      ? lerp(-0.85, 0.85, easeInOut(clamp01(t / 0.38)))
      : lerp(0.85, -0.85, easeInOut(clamp01((t - 0.38) / 0.38)));
    const bx = cx + Math.sin(swingAng) * len;
    const by = pivotY + Math.cos(swingAng) * len;

    if (t >= 0.17 && t < 0.215) {
      p.impactFrame(cx, len, t < 0.192 ? 0 : 1, C8.crim, C8.core, 0.9);
      p.flushBloom(0.95);
      return;
    }
    // 시계추 막대 + 거대 초승달 도끼날
    p.line(cx, pivotY, bx, by, C8.gold, fade, 3 * sc, true, 0.7);
    p.line(cx, pivotY, bx, by, C8.core, fade, 1, true, 0.9);
    p.taperedArcSlash({ cx: bx, cy: by - 8 * sc, rx: 28 * sc, ry: 22 * sc, a0: 0.2 + swingAng, a1: Math.PI - 0.2 + swingAng, maxThick: 14 * sc, sweep: 1, dissolve: 0, colDark: C8.dark, colMid: C8.gear, colHi: C8.gold, colCore: C8.core, seed: 31, alpha: fade });
    // 스윙 거대 잔상 아크
    const dis = t < 0.68 ? 0 : (t - 0.68) / 0.30;
    p.taperedArcSlash({ cx, cy: pivotY, rx: len, ry: len, a0: Math.PI * 0.5 - 0.82, a1: Math.PI * 0.5 + 0.82, maxThick: 22 * sc, sweep: easeOut(clamp01(t / 0.35)), dissolve: dis, colDark: C8.dark, colMid: C8.crim, colHi: C8.violet, colCore: C8.core, seed: 43, alpha: fade * 0.9 });
    if (t >= 0.20) {
      p.stretchedSparks({ cx, cy: len, progress: clamp01((t - 0.20) / 0.68), count: solo ? 24 : 42, minSpd: 40 * sc, maxSpd: 170 * sc, gravity: 48 * sc, drag: 2.6, colA: C8.crim, colB: C8.gold, colCore: C8.core, seed: 55, alpha: fade });
    }
    p.flushBloom(0.86);
  }

  function renderV8Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, cy = solo ? H * 0.48 : H * 0.40;
    const sx = W * 0.50, sy = solo ? H * 0.84 : H * 0.68;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;
    const targets = solo
      ? [{ x: W * 0.24, y: H * 0.26, at: 0.26 }, { x: W * 0.78, y: H * 0.32, at: 0.38 }, { x: W * 0.44, y: H * 0.68, at: 0.50 }]
      : [{ x: W * 0.21, y: H * 0.35, at: 0.26 }, { x: W * 0.79, y: H * 0.16, at: 0.38 }, { x: W * 0.50, y: H * 0.35, at: 0.50 }];

    // 중앙 3개 맞물린 은철·황금 톱니바퀴 회전!
    drawGear(p, cx, cy, (solo ? 22 : 30) * sc, 10, t * 4.5, C8.gear, C8.gold, fade * 0.9);
    drawGear(p, cx - 26 * sc, cy - 18 * sc, (solo ? 14 : 18) * sc, 8, -t * 6.5, C8.violet, C8.gear, fade * 0.85);
    drawGear(p, cx + 26 * sc, cy + 16 * sc, (solo ? 14 : 18) * sc, 8, -t * 6.5, C8.crim, C8.gold, fade * 0.85);

    targets.forEach((tg, idx) => {
      const k = clamp01((t - (tg.at - 0.18)) / 0.18);
      if (k > 0 && k < 1.2) {
        const u = Math.min(1, k);
        for (let b = 0; b < 4; b++) {
          const bx = lerp(cx, tg.x, u) + Math.sin(u * Math.PI + b) * 14 * sc;
          const by = lerp(cy, tg.y, u) + Math.cos(u * Math.PI + b) * 10 * sc;
          drawBat(p, bx, by, 1.2 * sc, t * 28 + b, C8.dark, C8.crim, C8.core, fade);
        }
      }
      if (t >= tg.at) {
        const pk = clamp01((t - tg.at) / 0.34);
        if (pk < 0.3) p.starFlare(tg.x, tg.y, 26 * sc * (1 - pk * 3), 26 * sc * (1 - pk * 3), C8.crim, C8.core, 1, 0.95);
        p.stretchedSparks({ cx: tg.x, cy: tg.y, progress: pk, count: 14, minSpd: 32 * sc, maxSpd: 120 * sc, gravity: 38 * sc, drag: 3.0, colA: C8.gold, colB: C8.crim, colCore: C8.core, seed: 70 + idx * 7, alpha: fade });
      }
    });
    if (t >= 0.56) drawDrainDrops(p, targets.map((tg) => [tg.x, tg.y]), sx, sy, clamp01((t - 0.56) / 0.38), C8.crim, C8.gold, C8.core, sc, fade);
    p.flushBloom(0.86);
  }

  function renderV8Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, cy = solo ? H * 0.48 : H * 0.40;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;

    p.rect(0, 0, W, H, C8.bg, (t < 0.06 ? t / 0.06 : fade) * (solo ? 0.58 : 0.90), false, 0);

    // 1. 0.00~0.36: 정면 초대형 고딕 시계 문자판 + 맞물린 3개 톱니바퀴 + 11:55→12:00 정각 합체!!
    if (t < 0.38) {
      const inK = easeOutQuint(clamp01(t / 0.14));
      const clockR = (solo ? W * 0.42 : W * 0.45) * inK;
      // 3개 맞물린 은철 톱니바퀴 (시계판 뒤)
      drawGear(p, cx - clockR * 0.42, cy - clockR * 0.35, clockR * 0.36, 12, t * 2.4, C8.dark, C8.gear, 0.78);
      drawGear(p, cx + clockR * 0.42, cy + clockR * 0.32, clockR * 0.40, 12, -t * 2.1, C8.dark, C8.violet, 0.78);
      drawGear(p, cx, cy, clockR * 0.28, 10, t * 3.2, C8.dark, C8.gold, 0.82);

      // 정면 초대형 고딕 시계 원형 테두리 (바닥 원근 아님 — 정면 시계탑!)
      const ringSteps = 64;
      for (let i = 0; i < ringSteps; i++) {
        const a = (i / ringSteps) * Math.PI * 2;
        p.rect(cx + Math.cos(a) * clockR - 1, cy + Math.sin(a) * clockR - 1, 3, 3, C8.gold, 0.95, true, 0.75);
        p.px(cx + Math.cos(a) * (clockR * 0.84), cy + Math.sin(a) * (clockR * 0.84), C8.gear, 0.8, true, 0.5);
      }
      // 12시간 로마 눈금 (12시 정각은 진홍·순백 강발광!)
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2 - Math.PI * 0.5;
        const is12 = h === 0;
        const r0 = clockR * (is12 ? 0.72 : 0.84), r1 = clockR * 0.98;
        p.line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, is12 ? C8.crim : C8.gold, 1, (is12 ? 4 : 2) * sc, true, is12 ? 1.0 : 0.7);
      }
      // 시침(11:55→12:00) & 분침(11:50→12:00) 째깍째깍 정각 합체!
      const tickK = easeInOut(clamp01((t - 0.06) / 0.28));
      const hourA = lerp(-Math.PI * 0.5 - 0.26, -Math.PI * 0.5, tickK);
      const minA = lerp(-Math.PI * 0.5 - 0.92, -Math.PI * 0.5, tickK);
      p.line(cx, cy, cx + Math.cos(hourA) * clockR * 0.56, cy + Math.sin(hourA) * clockR * 0.56, C8.gold, 1, 4 * sc, true, 0.85);
      p.line(cx, cy, cx + Math.cos(minA) * clockR * 0.86, cy + Math.sin(minA) * clockR * 0.86, C8.core, 1, 2.5 * sc, true, 0.95);
      if (t >= 0.28) {
        p.starFlare(cx, cy - clockR * 0.86, 28 * sc, 28 * sc, C8.crim, C8.core, 1, 1.0);
      }
      p.flushBloom(0.90);
      return;
    }

    // 2. 0.37~0.43: 자정 12:00 정각 타종 — 2프레임 칠흑+진홍 반전 임팩트!!
    if (t >= 0.37 && t < 0.43) {
      p.impactFrame(cx, cy, t < 0.40 ? 0 : 1, C8.crim, C8.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    // 3. 0.42~1.00: 시계판 산산조각 대파쇄 + 12방향 진홍 광선 + 3겹 타종 음파 + 36 톱니·유리 파편 & 18 박쥐!
    const ck = clamp01((t - 0.42) / 0.58);
    // 12시간 방향 진홍·순백 방사 광선
    if (ck < 0.55) {
      const ba = (1 - ck / 0.55) * fade;
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2 - Math.PI * 0.5;
        const len = W * 0.72 * easeOut(ck * 1.8);
        p.line(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, h % 3 === 0 ? C8.crim : C8.violet, ba * 0.85, (h % 3 === 0 ? 4 : 2) * sc, true, 0.85);
        p.line(cx, cy, cx + Math.cos(a) * len * 0.65, cy + Math.sin(a) * len * 0.65, C8.core, ba, 1, true, 0.95);
      }
    }
    // 3겹 정면 타종 음파 링 (완전 정면 원형 종소리 파동!)
    for (let w = 0; w < 3; w++) {
      const wk = clamp01((ck - w * 0.14) / 0.55);
      if (wk <= 0 || wk >= 1) continue;
      const rr = (18 + easeOut(wk) * W * 0.72);
      const wa = (1 - wk) * fade;
      const st = 56;
      for (let i = 0; i < st; i++) {
        const a = (i / st) * Math.PI * 2;
        p.rect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2, 2, w === 0 ? C8.crim : w === 1 ? C8.gold : C8.violet, wa, true, 0.85);
      }
    }
    // 36개 깨진 시계 유리·톱니 파편 + 18 박쥐 + 70 스파크!
    for (let i = 0; i < (solo ? 18 : 36); i++) {
      const a = (i / 36) * Math.PI * 2 + hash1(i * 23) * 0.25;
      const d = easeOut(ck) * (solo ? 66 : 152) * sc * (0.4 + hash1(i * 37) * 0.8);
      const gx = cx + Math.cos(a) * d, gy = cy + Math.sin(a) * d + ck * ck * 34 * sc;
      p.rect(gx, gy, (i % 3 === 0 ? 5 : 3) * sc, (i % 2 === 0 ? 4 : 2) * sc, i % 3 === 0 ? C8.gold : i % 2 ? C8.gear : C8.crim, (1 - ck * 0.7) * fade, true, 0.8);
    }
    for (let i = 0; i < (solo ? 10 : 18); i++) {
      const a = (i / 18) * Math.PI * 2 + ck * 1.4;
      const d = (22 + easeOut(ck) * 135) * sc;
      drawBat(p, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85, 1.2 * sc, t * 26 + i, C8.dark, C8.crim, C8.core, fade * (1 - ck * 0.6));
    }
    p.stretchedSparks({ cx, cy, progress: ck, count: solo ? 36 : 70, minSpd: 48 * sc, maxSpd: 215 * sc, gravity: 28 * sc, drag: 2.2, colA: C8.gold, colB: C8.crim, colCore: C8.core, seed: 121, alpha: fade });
    // 리제 자정 톱니 보호막 + 흡혈
    if (!solo && t >= 0.62) {
      drawDrainDrops(p, [[W * 0.21, H * 0.26], [cx, H * 0.20], [W * 0.79, H * 0.26]], cx, H * 0.68, clamp01((t - 0.62) / 0.30), C8.crim, C8.gold, C8.core, sc, fade);
      drawGear(p, cx, H * 0.68, 30 * sc, 10, t * 3.5, C8.gold, C8.crim, fade * 0.85);
    }
    p.flushBloom(0.94);
  }

  // =========================================================================
  // 리제 원래 스킬 + 중복 ZERO 신작 4종 (v5~v8) 등록
  // =========================================================================
  Object.assign(window.RIZE_VFX_VERSIONS, {
    v5: {
      id: "v5",
      label: "v5 · 고딕 흑관 & 진홍 폭우 (원스킬 · 중복ZERO)",
      short: "v5 흑관폭우",
      desc: "리제 원스킬 · 독창 구도! 선혈 단검 · 철창 혈폭포 · 거대 박쥐 3연 급강하 · 고딕 흑관 개방 & 90줄기 사선 진홍 폭우",
      canvasW: 300, canvasH: 400, bgHex: C5.bg,
      PALETTE: PAL_V5, SKILLS: V5_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV5Basic, skill1: renderV5Skill1, skill2: renderV5Skill2, ult: renderV5Ult },
    },
    v6: {
      id: "v6",
      label: "v6 · 대저택 샹들리에 추락 (원스킬 · 중복ZERO)",
      short: "v6 샹들리에",
      desc: "리제 원스킬 · 독창 구도! 거울 균열 절단 · 4촛대 화염 회랑 · 거울 포털 박쥐 · 천장 12촛불 샹들리에 추락 & 불바다",
      canvasW: 300, canvasH: 400, bgHex: C6.bg,
      PALETTE: PAL_V6, SKILLS: V6_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV6Basic, skill1: renderV6Skill1, skill2: renderV6Skill2, ult: renderV6Ult },
    },
    v7: {
      id: "v7",
      label: "v7 · 블러드 오페라 & 24가닥 인형실 (원스킬 · 중복ZERO)",
      short: "v7 오페라",
      desc: "리제 원스킬 · 독창 구도! 5가닥 인형실 · 세로줄 지그재그 봉합실 · 꼭두각시 박쥐 · 벨벳 무대 커튼 & 24가닥 실 일제 단절",
      canvasW: 300, canvasH: 400, bgHex: C7.bg,
      PALETTE: PAL_V7, SKILLS: V7_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV7Basic, skill1: renderV7Skill1, skill2: renderV7Skill2, ult: renderV7Ult },
    },
    v8: {
      id: "v8",
      label: "v8 · 자정의 시계탑 12시 타종 (원스킬 · 중복ZERO)",
      short: "v8 시계탑",
      desc: "리제 원스킬 · 독창 구도! 분침 베기 · 거대 시계추 2연 단두 · 톱니바퀴 박쥐 · 정면 초대형 시계탑 12:00 정각 대파쇄",
      canvasW: 300, canvasH: 400, bgHex: C8.bg,
      PALETTE: PAL_V8, SKILLS: V8_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV8Basic, skill1: renderV8Skill1, skill2: renderV8Skill2, ult: renderV8Ult },
    },
  });
})();
