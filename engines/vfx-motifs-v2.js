(function () {
  // =========================================================================
  // ★ PRO v2 BESPOKE MOTIF & COMPOSITION LIBRARY (중복 ZERO 전용 픽셀 오브젝트 모음)
  // 각 캐릭터의 소품·무기·고유 구도를 300×400 PRO 엔진 v2(가산블룸·노이즈침식)로 구현
  // =========================================================================

  const E = window.VFX_ENGINE_V2;
  if (!E) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1 } = E;

  function ringPts(p, cx, cy, rx, ry, col, alpha, steps = 36, thick = 2, add = true, glow = 0.7) {
    if (alpha <= 0.02 || rx < 2 || ry < 2) return;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      p.rect(cx + Math.cos(a) * rx - (thick >> 1), cy + Math.sin(a) * ry - (thick >> 1), thick, thick, col, alpha, add, glow);
    }
  }

  // 1. 구조 부표 (리아)
  function lifebuoy(p, cx, cy, r, rot, colA, colB, colCore, alpha) {
    if (alpha <= 0.02) return;
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + rot;
      const seg = Math.floor((i / steps) * 8) % 2;
      const col = seg === 0 ? colA : colB;
      p.disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.28, col, alpha, true, 0.7);
      p.px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, colCore, alpha * 0.85, true, 0.85);
    }
  }

  // 2. 고양이 발바닥 젤리 스탬프 (루미)
  function catPaw(p, cx, cy, r, colPad, colGlow, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.disc(cx, cy + r * 0.22, r * 0.52, colPad, alpha, true, 0.75);
    p.disc(cx, cy + r * 0.18, r * 0.25, colCore, alpha * 0.7, true, 0.9);
    [[-0.58, -0.32], [-0.20, -0.58], [0.20, -0.58], [0.58, -0.32]].forEach(([dx, dy]) => {
      p.disc(cx + dx * r, cy + dy * r, r * 0.24, colGlow, alpha, true, 0.8);
      p.px(cx + dx * r, cy + dy * r - 1, colCore, alpha, true, 0.95);
    });
  }

  // 3. 찻잔 / 커피잔 + 스팀 (루미 · 도아)
  function teacup(p, cx, cy, w, h, colCup, colTea, colSteam, colCore, t, alpha) {
    if (alpha <= 0.02) return;
    // 쟁반/받침
    p.rect(cx - w * 1.1, cy + h * 0.5, w * 2.2, 4, colCore, alpha, true, 0.75);
    // 컵 몸체
    p.rect(cx - w * 0.78, cy - h * 0.4, w * 1.56, h * 0.9, colCup, alpha * 0.9, false, 0.35);
    p.rect(cx - w * 0.65, cy - h * 0.34, w * 1.3, h * 0.28, colTea, alpha, true, 0.85);
    // 손잡이
    ringPts(p, cx + w * 0.88, cy + h * 0.02, w * 0.32, h * 0.32, colCore, alpha, 16, 2, true, 0.7);
    // 피어오르는 스팀 3줄기
    for (let s = -1; s <= 1; s++) {
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        const sx = cx + s * (w * 0.42) + Math.sin(u * 5 - t * 9 + s) * 4;
        const sy = cy - h * 0.5 - u * (h * 1.3);
        p.rect(sx, sy, 2, 2, i > 8 ? colCore : colSteam, alpha * (1 - u * 0.7), true, 0.7);
      }
    }
  }

  // 4. 동양 구름 문양 & 연꽃 (연화)
  function cloudPuff(p, cx, cy, w, colOuter, colMid, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.disc(cx - w * 0.45, cy + 2, w * 0.32, colOuter, alpha * 0.8, true, 0.55);
    p.disc(cx + w * 0.45, cy + 2, w * 0.32, colOuter, alpha * 0.8, true, 0.55);
    p.disc(cx, cy - w * 0.14, w * 0.42, colMid, alpha * 0.9, true, 0.75);
    p.rect(cx - w * 0.62, cy + 2, w * 1.24, w * 0.24, colCore, alpha * 0.85, true, 0.8);
  }

  function lotusBloom(p, cx, cy, r, open, colOuter, colMid, colHi, colCore, alpha) {
    if (alpha <= 0.02 || open <= 0.02) return;
    const petals = 8;
    for (let i = 0; i < petals; i++) {
      const a = -Math.PI + (i / (petals - 1)) * Math.PI;
      const len = r * open * (0.72 + Math.sin((i / (petals - 1)) * Math.PI) * 0.42);
      const px1 = cx + Math.cos(a) * len, py1 = cy + Math.sin(a) * len * 0.78;
      p.line(cx, cy, px1, py1, i % 2 ? colMid : colOuter, alpha * 0.9, Math.max(3, r * 0.16), true, 0.7);
      p.line(cx, cy, px1, py1, colHi, alpha, Math.max(1, r * 0.06), true, 0.85);
      p.starFlare(px1, py1, 4, 4, colHi, colCore, alpha * 0.8, 0.7);
    }
    p.starFlare(cx, cy, r * 0.35 * open, r * 0.35 * open, colHi, colCore, alpha, 0.95);
  }

  // 5. 벚꽃잎 (린 · 하나)
  function petal(p, cx, cy, ang, sz, colA, colB, alpha) {
    if (alpha <= 0.02) return;
    const c = Math.cos(ang), s = Math.sin(ang);
    p.rect(cx - sz * 0.5, cy - sz * 0.4, sz, sz * 0.8, colA, alpha, true, 0.65);
    p.px(cx + c * sz * 0.35, cy + s * sz * 0.35, colB, alpha, true, 0.9);
  }

  // 6. 화살 & 나뭇잎 (세아)
  function arrow(p, x0, y0, x1, y1, colTail, colShaft, colCore, sc, alpha) {
    if (alpha <= 0.02) return;
    p.line(x0, y0, x1, y1, colTail, alpha * 0.75, 4 * sc, true, 0.65);
    p.line(x0, y0, x1, y1, colShaft, alpha, 2 * sc, true, 0.85);
    p.line(lerp(x0, x1, 0.45), lerp(y0, y1, 0.45), x1, y1, colCore, alpha, 1, true, 1.0);
    p.starFlare(x1, y1, 7 * sc, 7 * sc, colShaft, colCore, alpha, 0.9);
  }

  // 7. 쿠나이 & 수리검 (유나)
  function shuriken(p, cx, cy, r, rot, colA, colCore, alpha) {
    if (alpha <= 0.02) return;
    for (let i = 0; i < 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      p.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, colA, alpha, 3, true, 0.75);
      p.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, colCore, alpha, 1, true, 0.95);
    }
    p.disc(cx, cy, r * 0.22, colCore, alpha, true, 0.9);
  }

  // 8. 체커기 / 레이싱 스피드라인 (카린)
  function checkerBand(p, x0, y0, w, h, cell, colA, colB, alpha) {
    if (alpha <= 0.02) return;
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        p.rect(x0 + c * cell, y0 + r * cell, cell, cell, (r + c) % 2 === 0 ? colA : colB, alpha, false, (r + c) % 2 === 0 ? 0.5 : 0);
      }
    }
  }

  // 9. 돋보기 & 봉랍 인장 (이브)
  function magnifier(p, cx, cy, r, colRim, colLens, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.disc(cx, cy, r, colLens, alpha * 0.25, true, 0.55);
    ringPts(p, cx, cy, r, r, colRim, alpha, 40, 3, true, 0.85);
    p.line(cx + r * 0.7, cy + r * 0.7, cx + r * 1.65, cy + r * 1.65, colRim, alpha, 5, true, 0.75);
    p.line(cx - r * 0.4, cy - r * 0.35, cx - r * 0.1, cy - r * 0.55, colCore, alpha, 2, true, 0.9);
  }

  // 10. 하트 & 음표 (하나 · 마리 · 도아)
  function pixelHeart(p, cx, cy, r, colA, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.disc(cx - r * 0.42, cy - r * 0.2, r * 0.52, colA, alpha, true, 0.8);
    p.disc(cx + r * 0.42, cy - r * 0.2, r * 0.52, colA, alpha, true, 0.8);
    for (let y = 0; y < r * 1.1; y += 2) {
      const hw = Math.max(1, r * 0.92 * (1 - y / (r * 1.1)));
      p.rect(cx - hw, cy + y, hw * 2, 2, colA, alpha, true, 0.75);
    }
    p.px(cx - r * 0.4, cy - r * 0.3, colCore, alpha, true, 0.95);
  }

  function musicNote(p, cx, cy, s, colA, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.disc(cx, cy, 3.5 * s, colA, alpha, true, 0.8);
    p.px(cx, cy, colCore, alpha, true, 0.95);
    p.line(cx + 3 * s, cy, cx + 3 * s, cy - 13 * s, colCore, alpha, 1.5 * s, true, 0.85);
    p.line(cx + 3 * s, cy - 13 * s, cx + 9 * s, cy - 9 * s, colA, alpha, 2 * s, true, 0.8);
  }

  // 11. 해변 파라솔 (미유)
  function parasol(p, cx, cy, r, rot, colA, colB, colCore, alpha) {
    if (alpha <= 0.02) return;
    for (let i = 0; i < 8; i++) {
      const a0 = rot + (i / 8) * Math.PI * 2;
      const a1 = rot + ((i + 1) / 8) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;
      const col = i % 2 === 0 ? colA : colB;
      p.line(cx, cy, cx + Math.cos(midA) * r, cy + Math.sin(midA) * r * 0.62, col, alpha * 0.9, Math.max(4, r * 0.24), true, 0.7);
      p.line(cx, cy, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r * 0.62, colCore, alpha * 0.8, 1, true, 0.8);
    }
    p.starFlare(cx, cy, 8, 8, colA, colCore, alpha, 0.9);
  }

  // 12. 점프하는 돌고래 실루엣 (마리)
  function dolphin(p, cx, cy, s, ang, colBody, colBelly, colCore, alpha) {
    if (alpha <= 0.02) return;
    const c = Math.cos(ang), sn = Math.sin(ang);
    for (let i = -5; i <= 5; i++) {
      const u = (i + 5) / 10;
      const w = Math.sin(u * Math.PI) * 5 * s;
      const x = cx + c * i * 2.5 * s, y = cy + sn * i * 2.5 * s;
      p.disc(x, y, Math.max(1.5, w), colBody, alpha, true, 0.75);
      if (w > 2) p.px(x - sn * w * 0.4, y + c * w * 0.4, colBelly, alpha, true, 0.9);
    }
    p.px(cx + c * 11 * s, cy + sn * 11 * s, colCore, alpha, true, 0.95);
  }

  // 13. 펼쳐진 고서 & 날아다니는 페이지 (지우 · 하루)
  function openBook(p, cx, cy, w, h, colCover, colPage, colGold, alpha) {
    if (alpha <= 0.02) return;
    p.rect(cx - w, cy - h * 0.5, w * 2, h, colCover, alpha * 0.9, false, 0.2);
    p.rect(cx - w * 0.88, cy - h * 0.42, w * 0.82, h * 0.84, colPage, alpha, true, 0.65);
    p.rect(cx + w * 0.06, cy - h * 0.42, w * 0.82, h * 0.84, colPage, alpha, true, 0.65);
    p.line(cx, cy - h * 0.48, cx, cy + h * 0.48, colGold, alpha, 2, true, 0.85);
    for (let ln = -2; ln <= 2; ln++) {
      p.line(cx - w * 0.72, cy + ln * (h * 0.14), cx - w * 0.18, cy + ln * (h * 0.14), colGold, alpha * 0.7, 1, true, 0.5);
      p.line(cx + w * 0.18, cy + ln * (h * 0.14), cx + w * 0.72, cy + ln * (h * 0.14), colGold, alpha * 0.7, 1, true, 0.5);
    }
  }

  function flyingPage(p, cx, cy, ang, sz, colPage, colEdge, alpha) {
    if (alpha <= 0.02) return;
    p.rect(cx - sz * 0.5, cy - sz * 0.65, sz, sz * 1.3, colPage, alpha * 0.9, true, 0.65);
    p.line(cx - sz * 0.4, cy - sz * 0.2, cx + sz * 0.4, cy - sz * 0.2, colEdge, alpha, 1, true, 0.8);
    p.line(cx - sz * 0.4, cy + sz * 0.2, cx + sz * 0.3, cy + sz * 0.2, colEdge, alpha, 1, true, 0.8);
  }

  // 14. 사이버 6각 그리드 & 지그재그 번개 (노아)
  function hexOutline(p, cx, cy, r, col, alpha, thick = 1.5) {
    if (alpha <= 0.02 || r < 3) return;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let i = 0; i < 6; i++) {
      p.line(pts[i][0], pts[i][1], pts[(i + 1) % 6][0], pts[(i + 1) % 6][1], col, alpha, thick, true, 0.75);
    }
  }

  function bolt(p, x0, y0, x1, y1, thick, colOuter, colCore, seed, alpha) {
    if (alpha <= 0.02) return;
    const segs = 7;
    let px0 = x0, py0 = y0;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const jit = i === segs ? 0 : Math.sin(seed * 9.7 + i * 4.3) * 14;
      const nx = lerp(x0, x1, u) + jit, ny = lerp(y0, y1, u);
      p.line(px0, py0, nx, ny, colOuter, alpha * 0.85, thick + 2, true, 0.8);
      p.line(px0, py0, nx, ny, colCore, alpha, Math.max(1, thick - 1), true, 1.0);
      px0 = nx; py0 = ny;
    }
  }

  // 15. 신사 도리이 & 봉인 부적 (하린)
  function toriiGate(p, cx, baseY, w, h, colRed, colGold, colCore, alpha) {
    if (alpha <= 0.02) return;
    const pW = Math.max(4, w * 0.11);
    // 좌우 기둥
    p.rect(cx - w * 0.65, baseY - h, pW, h, colRed, alpha, true, 0.65);
    p.rect(cx + w * 0.65 - pW, baseY - h, pW, h, colRed, alpha, true, 0.65);
    // 상단 2중 가사기(휘어진 지붕보)
    p.rect(cx - w, baseY - h, w * 2, pW * 1.2, colRed, alpha, true, 0.8);
    p.rect(cx - w * 1.04, baseY - h - 3, w * 2.08, 3, colGold, alpha, true, 0.9);
    p.rect(cx - w * 0.82, baseY - h * 0.78, w * 1.64, pW * 0.8, colRed, alpha * 0.9, true, 0.7);
    // 중앙 현판
    p.rect(cx - pW * 0.8, baseY - h, pW * 1.6, h * 0.22, colGold, alpha, true, 0.9);
    p.starFlare(cx, baseY - h * 0.88, 10, 10, colGold, colCore, alpha, 0.95);
  }

  function ofuda(p, cx, cy, w, h, colPaper, colRed, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.rect(cx - w * 0.5, cy - h * 0.5, w, h, colPaper, alpha, true, 0.75);
    p.line(cx, cy - h * 0.36, cx, cy + h * 0.36, colRed, alpha, 2, true, 0.8);
    p.line(cx - w * 0.3, cy - h * 0.12, cx + w * 0.3, cy - h * 0.12, colRed, alpha, 1.5, true, 0.8);
    p.px(cx, cy - h * 0.36, colCore, alpha, true, 0.95);
  }

  window.VFX_MOTIFS = {
    ringPts, lifebuoy, catPaw, teacup, cloudPuff, lotusBloom,
    petal, arrow, shuriken, checkerBand, magnifier, pixelHeart,
    musicNote, parasol, dolphin, openBook, flyingPage, hexOutline,
    bolt, toriiGate, ofuda,
  };
})();
