(function () {
  // =========================================================================
  // ★ PRO v3 HYPER-LAYERED VFX TOOLKIT (중복 ZERO · 고밀도 다단히트·덕지덕지 연출!)
  // - 모든 캐릭터의 v1~v4가 서로 다른 기하·카메라·연출 문법을 쓰도록 16종 독립 모듈 제공
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  if (!E || !M) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1, fbm } = E;

  // 1. 화면 외곽 고속 액션 스피드라인 (집중선 / 방향선)
  function screenSpeedlines(p, cx, cy, count, colA, colCore, alpha, mode = "radial", angle = 0) {
    if (alpha <= 0.02) return;
    const { W, H } = p;
    const maxR = Math.hypot(W, H);
    if (mode === "radial") {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + hash1(i * 19.3) * 0.14;
        const r0 = (42 + hash1(i * 31.7) * 65) * (W / 300);
        const col = i % 3 === 0 ? colCore : colA;
        p.line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR, col, alpha * 0.72, i % 4 === 0 ? 2 : 1, true, 0.8);
      }
    } else {
      const cos = Math.cos(angle), sin = Math.sin(angle);
      for (let i = 0; i < count; i++) {
        const off = (hash1(i * 41.7) - 0.5) * Math.max(W, H) * 1.4;
        const sx = cx - sin * off - cos * maxR * 0.6;
        const sy = cy + cos * off - sin * maxR * 0.6;
        const len = (50 + hash1(i * 13.1) * 140) * (W / 300);
        p.line(sx, sy, sx + cos * len, sy + sin * len, i % 3 === 0 ? colCore : colA, alpha * 0.68, i % 5 === 0 ? 2 : 1, true, 0.75);
      }
    }
  }

  // 2. 차원/지면/얼음 균열 크랙 (Screen/Ground Crack)
  function crackWeb(p, cx, cy, branches, maxR, progress, colOuter, colMid, colCore, seed, alpha) {
    if (alpha <= 0.02 || progress <= 0.01) return;
    const reach = easeOutQuint(progress) * maxR;
    for (let b = 0; b < branches; b++) {
      let a = (b / branches) * Math.PI * 2 + hash1(seed * 17 + b * 7.3) * 0.35;
      let x = cx, y = cy;
      const segs = 5;
      for (let s = 0; s < segs; s++) {
        const segLen = (reach / segs) * (0.75 + hash1(seed * 31 + b * 11 + s * 5) * 0.5);
        a += (hash1(seed * 13 + b * 29 + s * 17) - 0.5) * 0.65;
        const nx = x + Math.cos(a) * segLen;
        const ny = y + Math.sin(a) * segLen;
        const th = Math.max(1, (segs - s) * 1.1);
        p.line(x, y, nx, ny, colOuter, alpha * 0.85, th + 2, true, 0.75);
        p.line(x, y, nx, ny, colMid, alpha * 0.9, th, true, 0.85);
        p.line(x, y, nx, ny, colCore, alpha, Math.max(1, th * 0.45), true, 1.0);
        if (s === 2 && b % 2 === 0) {
          const sa = a + (b % 4 === 0 ? 0.6 : -0.6);
          p.line(nx, ny, nx + Math.cos(sa) * segLen * 0.8, ny + Math.sin(sa) * segLen * 0.8, colMid, alpha * 0.75, 1.5, true, 0.7);
        }
        x = nx; y = ny;
      }
    }
    p.starFlare(cx, cy, reach * 0.4, reach * 0.4, colMid, colCore, alpha, 0.95);
  }

  // 3. 다단히트 난무 참격 (Multi-Hit Slash Flurry — 각 타격별 독립 각도·시간·스파크!)
  function slashFlurry(p, cx, cy, count, t, sc, rx, ry, colDark, colMid, colHi, colCore, seed) {
    for (let i = 0; i < count; i++) {
      const start = (i / Math.max(1, count)) * 0.62;
      const u = clamp01((t - start) / 0.38);
      if (u <= 0 || u >= 1) continue;
      const angOff = hash1(seed * 19 + i * 23.7) * Math.PI * 2;
      const ox = (hash1(seed * 7 + i * 11.3) - 0.5) * 34 * sc;
      const oy = (hash1(seed * 13 + i * 17.9) - 0.5) * 26 * sc;
      const dir = i % 2 === 0 ? 1 : -1;
      const a0 = angOff - dir * 1.45;
      const a1 = angOff + dir * 1.45;
      p.taperedArcSlash({
        cx: cx + ox, cy: cy + oy,
        rx: rx * (0.78 + hash1(i * 41 + seed) * 0.42),
        ry: ry * (0.75 + hash1(i * 29 + seed) * 0.45),
        a0, a1,
        maxThick: (14 + (i % 3) * 5) * sc,
        sweep: easeOutQuint(clamp01(u * 2.5)),
        dissolve: clamp01((u - 0.34) / 0.66),
        colDark, colMid, colHi, colCore,
        seed: seed + i * 7,
      });
      if (u < 0.55) {
        p.starFlare(cx + ox, cy + oy, 22 * sc * (1 - u * 1.6), 8 * sc * (1 - u * 1.6), colHi, colCore, 1 - u * 1.6, 0.95);
      }
      if (u > 0.15) {
        p.stretchedSparks({ cx: cx + ox, cy: cy + oy, progress: (u - 0.15) / 0.85, count: 10, minSpd: 26 * sc, maxSpd: 96 * sc, colA: colHi, colB: colMid, colCore, seed: seed * 10 + i });
      }
    }
  }

  // 4. 다단히트 직선 관통 연무 (Piercing Dash Cuts — X·별·지그재그 고속 궤적!)
  function pierceCrossFlurry(p, cx, cy, count, t, sc, len, colOuter, colMid, colCore, seed) {
    for (let i = 0; i < count; i++) {
      const t0 = (i / Math.max(1, count)) * 0.58;
      const u = clamp01((t - t0) / 0.42);
      if (u <= 0 || u >= 1) continue;
      const ang = (i / count) * Math.PI + hash1(seed * 17 + i * 13) * 0.4;
      const ox = (hash1(seed + i * 31) - 0.5) * 32 * sc;
      const oy = (hash1(seed + i * 19) - 0.5) * 24 * sc;
      const k = easeOutQuint(clamp01(u * 2.4));
      const a = 1 - Math.pow(u, 1.4);
      const sx = cx + ox - Math.cos(ang) * len;
      const sy = cy + oy - Math.sin(ang) * len;
      const ex = lerp(sx, cx + ox + Math.cos(ang) * len, k);
      const ey = lerp(sy, cy + oy + Math.sin(ang) * len, k);
      p.line(sx, sy, ex, ey, colOuter, a * 0.82, Math.max(4, 10 * sc * a), true, 0.88);
      p.line(sx, sy, ex, ey, colMid, a * 0.95, Math.max(2, 5 * sc * a), true, 0.92);
      p.line(sx, sy, ex, ey, colCore, a, Math.max(1, 2 * sc), true, 1.0);
      p.starFlare(cx + ox, cy + oy, 24 * sc * a, 24 * sc * a, colMid, colCore, a, 0.95);
    }
  }

  // 5. 연쇄 번개 / 에너지 체인 (다수 타겟 사이를 튕기는 체인)
  function chainArc(p, pts, t, thick, colOuter, colMid, colCore, seed) {
    const env = Math.sin(clamp01(t) * Math.PI);
    if (env <= 0.02 || pts.length < 2) return;
    const total = pts.length - 1;
    const prog = clamp01(t * 2.4) * total;
    for (let i = 0; i < total; i++) {
      const segU = clamp01(prog - i);
      if (segU <= 0) break;
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const tx = lerp(x0, x1, segU), ty = lerp(y0, y1, segU);
      M.bolt(p, x0, y0, tx, ty, thick, colOuter, colCore, seed + i * 5 + Math.floor(t * 16), env);
      p.line(x0, y0, tx, ty, colMid, env * 0.55, thick + 3, true, 0.8);
      if (segU > 0.7) p.starFlare(x1, y1, 16 * env, 16 * env, colMid, colCore, env, 0.95);
    }
  }

  // 6. 다단 폭격 / 낙하 탄막 (화살·검·유성·포탄·부적·음표·장미 등 커스텀 드로우 콜백!)
  function barrageRain(p, count, t, xMin, xMax, yTop, yBot, angleDx, sc, drawProjectile, drawImpact, seed) {
    for (let i = 0; i < count; i++) {
      const t0 = hash1(seed * 19 + i * 17.3) * 0.54;
      const u = clamp01((t - t0) / 0.46);
      if (u <= 0 || u >= 1) continue;
      const tx = lerp(xMin, xMax, hash1(seed * 41 + i * 29.7));
      const ty = lerp(yTop, yBot, hash1(seed * 13 + i * 37.1));
      const sx = tx + angleDx * sc;
      const sy = ty - 130 * sc;
      if (u < 0.52) {
        const k = easeIn(u / 0.52);
        drawProjectile(lerp(sx, tx, k), lerp(sy, ty, k), sx, sy, k, i);
      } else {
        drawImpact(tx, ty, (u - 0.52) / 0.48, i);
      }
    }
  }

  // 7. 궤도 포위 무기/부유체 배열 → 순차 발사 (Orbital Array)
  function orbitalStrike(p, cx, cy, count, rx, ry, t, sc, drawOrb, colBeam, colCore, seed) {
    const env = Math.sin(clamp01(t) * Math.PI);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + t * 2.8;
      const ox = cx + Math.cos(a) * rx;
      const oy = cy + Math.sin(a) * ry;
      drawOrb(ox, oy, a, env, i);
      const fireT0 = 0.22 + (i / count) * 0.36;
      const fu = clamp01((t - fireT0) / 0.28);
      if (fu > 0 && fu < 1) {
        const fa = Math.sin(fu * Math.PI);
        p.line(ox, oy, cx, cy, colBeam, fa * 0.9, Math.max(3, 7 * sc * fa), true, 0.9);
        p.line(ox, oy, cx, cy, colCore, fa, Math.max(1.5, 2.5 * sc), true, 1.0);
        p.starFlare(cx, cy, 24 * sc * fa, 24 * sc * fa, colBeam, colCore, fa, 0.95);
      }
    }
  }

  // 8. 스테인드글라스 / 크리스탈 / 거울 파편 산산조각 (Prism Shatter)
  function prismShatter(p, cx, cy, count, progress, maxR, sc, colA, colB, colCore, seed) {
    if (progress <= 0 || progress >= 1) return;
    const k = easeOutQuint(progress);
    const a = 1 - Math.pow(progress, 1.5);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + hash1(seed + i * 17) * 0.4;
      const d = (10 + maxR * (0.35 + hash1(seed + i * 31) * 0.65) * k);
      const x = cx + Math.cos(ang) * d;
      const y = cy + Math.sin(ang) * d * 0.85 + progress * progress * 34 * sc;
      const sz = (4 + hash1(seed + i * 9) * 8) * sc;
      const col = i % 3 === 0 ? colCore : i % 2 === 0 ? colA : colB;
      // 날카로운 마름모 파편
      p.line(x - sz * 0.6, y, x + sz * 0.6, y, col, a, Math.max(2, sz * 0.45), true, 0.85);
      p.line(x, y - sz * 0.8, x, y + sz * 0.8, colCore, a * 0.85, Math.max(1, sz * 0.2), true, 0.95);
    }
  }

  // 9. 연쇄 다지점 폭발 (Cascade Detonations — 4~8지점 연속 폭파!)
  function cascadeDetonations(p, spots, t, scale, colSmoke, colDark, colMid, colHi, colCore, seed) {
    spots.forEach(([sx, sy], idx) => {
      const t0 = (idx / Math.max(1, spots.length)) * 0.52;
      const u = clamp01((t - t0) / 0.48);
      if (u <= 0 || u >= 1) return;
      p.organicBurst({ cx: sx, cy: sy, progress: u, scale: scale * (0.82 + (idx % 3) * 0.16), clusters: 10, colSmoke, colDark, colMid, colHi, colCore, seed: seed + idx * 13 });
      p.stretchedSparks({ cx: sx, cy: sy, progress: u, count: 14, minSpd: scale * 0.8, maxSpd: scale * 2.6, colA: colHi, colB: colMid, colCore, seed: seed * 10 + idx });
    });
  }

  // 10. 다층 빔 스윕 / 교차 광선포 (Multi-Beam Barrage)
  function beamBarrage(p, beams, t, sc, colOuter, colMid, colCore) {
    beams.forEach((b, idx) => {
      const u = clamp01((t - b.t0) / b.dur);
      if (u <= 0 || u >= 1) return;
      const env = Math.sin(u * Math.PI);
      const x1 = lerp(b.x1a, b.x1b !== undefined ? b.x1b : b.x1a, easeOut(u));
      const y1 = lerp(b.y1a, b.y1b !== undefined ? b.y1b : b.y1a, easeOut(u));
      const w = (b.w || 18) * sc * env;
      p.line(b.x0, b.y0, x1, y1, colOuter, env * 0.65, Math.max(4, w * 1.5), true, 0.88);
      p.line(b.x0, b.y0, x1, y1, colMid, env * 0.9, Math.max(2, w * 0.85), true, 0.95);
      p.line(b.x0, b.y0, x1, y1, colCore, env, Math.max(1, w * 0.34), true, 1.0);
      p.starFlare(x1, y1, w * 1.4, w * 1.4, colMid, colCore, env, 0.95);
    });
  }

  // 11. 애니메이션 파워업 불꽃 오라 기둥 (Anime Rising Aura Flames)
  function auraPillar(p, cx, baseY, rx, h, t, sc, colOuter, colMid, colCore, alpha) {
    if (alpha <= 0.02) return;
    const cols = 22;
    for (let i = 0; i < cols; i++) {
      const u = (i / (cols - 1)) * 2 - 1;
      const x = cx + u * rx;
      const ch = h * (1 - u * u * 0.55) * (0.65 + 0.35 * Math.sin(t * 18 + i * 1.7));
      const col = Math.abs(u) < 0.28 ? colCore : Math.abs(u) < 0.65 ? colMid : colOuter;
      p.rect(x - 2 * sc, baseY - ch, Math.max(2, 4 * sc), ch, col, alpha * (0.45 + (1 - Math.abs(u)) * 0.45), true, 0.85);
    }
    M.ringPts(p, cx, baseY, rx * 1.15, rx * 0.36, colMid, alpha * 0.9, 36, 3, true, 0.9);
  }

  // 12. 6날개 대천사 날개 실루엣 (세라 · 신성 연출)
  function seraphWings(p, cx, cy, span, open, t, colOuter, colMid, colCore, alpha) {
    if (alpha <= 0.02) return;
    const flap = Math.sin(t * 10) * 0.14;
    for (let side of [-1, 1]) {
      for (let tier = 0; tier < 3; tier++) {
        const feathers = 7;
        for (let f = 0; f < feathers; f++) {
          const u = f / (feathers - 1);
          const ang = (side === 1 ? -0.95 : Math.PI + 0.95) + side * (u * 1.1 + tier * 0.25 + flap);
          const len = span * open * (1.0 - tier * 0.18) * (0.55 + Math.sin(u * Math.PI) * 0.55);
          const x1 = cx + Math.cos(ang) * len;
          const y1 = cy + tier * 14 - 16 + Math.sin(ang) * len * 0.65;
          p.line(cx + side * 8, cy + tier * 12, x1, y1, tier === 0 ? colCore : colMid, alpha * 0.88, Math.max(2, (5 - tier) * open), true, 0.85);
          p.pixelFeather(x1, y1, ang, Math.max(6, len * 0.22), colOuter, colMid, colCore, alpha * 0.9);
        }
      }
    }
  }

  // 13. 거대 박쥐 떼 / 깃털 / 꽃잎 / 음표 / 별빛 소용돌이 (Themed Swarm Storm)
  function swirlStorm(p, cx, cy, count, maxR, t, sc, drawItem, seed) {
    const env = Math.sin(clamp01(t) * Math.PI);
    for (let i = 0; i < count; i++) {
      const u = (t * 1.35 + hash1(seed + i * 19.3)) % 1;
      const a = u * Math.PI * 4.2 + (i / count) * Math.PI * 2;
      const r = (14 + u * maxR) * (0.55 + hash1(seed + i * 31.1) * 0.55);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.68 - u * 45 * sc;
      drawItem(x, y, a, Math.sin(u * Math.PI) * env, i);
    }
  }

  // 14. 픽셀 박쥐 실루엣 (리제)
  function pixelBat(p, cx, cy, sz, flap, colBody, colGlow, alpha) {
    if (alpha <= 0.02) return;
    const wy = Math.sin(flap) * sz * 0.55;
    p.disc(cx, cy, sz * 0.28, colBody, alpha, false, 0.2);
    p.line(cx, cy, cx - sz, cy + wy, colGlow, alpha, Math.max(2, sz * 0.35), true, 0.8);
    p.line(cx, cy, cx + sz, cy + wy, colGlow, alpha, Math.max(2, sz * 0.35), true, 0.8);
    p.px(cx - 1, cy, "#FFFFFF", alpha, true, 0.95);
    p.px(cx + 1, cy, "#FFFFFF", alpha, true, 0.95);
  }

  // 15. 해적 대포 포격 / 닻 / 나침반 (로아)
  function anchorDrop(p, cx, cy, sz, colDark, colGold, colCore, alpha) {
    if (alpha <= 0.02) return;
    p.line(cx, cy - sz, cx, cy + sz * 0.7, colGold, alpha, Math.max(4, sz * 0.22), true, 0.85);
    p.line(cx - sz * 0.55, cy - sz * 0.55, cx + sz * 0.55, cy - sz * 0.55, colGold, alpha, Math.max(3, sz * 0.16), true, 0.85);
    for (let i = 0; i <= 20; i++) {
      const a = 0.25 + (i / 20) * (Math.PI - 0.5);
      const x = cx + Math.cos(a) * sz * 0.85;
      const y = cy + sz * 0.12 + Math.sin(a) * sz * 0.65;
      p.disc(x, y, Math.max(2, sz * 0.14), i % 3 === 0 ? colCore : colGold, alpha, true, 0.9);
    }
    M.ringPts(p, cx, cy - sz * 1.1, sz * 0.24, sz * 0.24, colCore, alpha, 16, 2, true, 0.95);
  }

  // 16. 스테인드글라스 장미창 (세라 · 리제 · 지우)
  function roseWindow(p, cx, cy, r, rot, colA, colB, colGold, colCore, alpha) {
    if (alpha <= 0.02 || r < 6) return;
    M.ringPts(p, cx, cy, r, r, colGold, alpha, 48, 3, true, 0.9);
    M.ringPts(p, cx, cy, r * 0.64, r * 0.64, colCore, alpha * 0.9, 36, 2, true, 0.85);
    for (let i = 0; i < 12; i++) {
      const a = rot + (i / 12) * Math.PI * 2;
      p.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, colGold, alpha * 0.85, 2, true, 0.8);
      const px = cx + Math.cos(a + 0.26) * r * 0.78;
      const py = cy + Math.sin(a + 0.26) * r * 0.78;
      p.disc(px, py, r * 0.13, i % 2 === 0 ? colA : colB, alpha * 0.82, true, 0.85);
    }
    p.starFlare(cx, cy, r * 0.42, r * 0.42, colGold, colCore, alpha, 0.98);
  }

  window.VFX_HYPER = {
    screenSpeedlines, crackWeb, slashFlurry, pierceCrossFlurry,
    chainArc, barrageRain, orbitalStrike, prismShatter,
    cascadeDetonations, beamBarrage, auraPillar, seraphWings,
    swirlStorm, pixelBat, anchorDrop, roseWindow,
  };
})();
