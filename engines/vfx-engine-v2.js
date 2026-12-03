(function () {
  // =========================================================================
  // ★ PRO 2D PIXEL VFX ENGINE v2 (Ink Tactics: Maiden Spire)
  // - Pixel-Quantized Additive Bloom (크리스프 도트 + 눈부신 발광 하이브리드)
  // - Value-Noise 2D & Alpha Erosion Dissolve (노이즈 침식 소멸)
  // - Variable-Width Tapered Crescent Slash (바늘 끝 가변 두께 참격)
  // - 3D Perspective Ground Ring + Rising Vertical Light Curtain
  // - 3D Z-Sorted Helical Swirling Energy Ribbons
  // - Organic Hollow-Out Explosion Clusters (비대칭 폭발 & 중심 침식)
  // - Velocity-Stretched Physics Sparks & Plume Feathers
  // - High-Contrast Arcade Impact Frames (스피드라인 + 흑백/섬광 히트스톱)
  // =========================================================================

  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutQuint(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 5); }
  function easeIn(t) { t = clamp01(t); return t * t * t; }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // 결정론적 고속 해시 & 2D Value Noise (노이즈 침식·유기적 흔들림용)
  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function hash2(ix, iy) {
    const x = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function noise2(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }
  function fbm(x, y) {
    return noise2(x, y) * 0.65 + noise2(x * 2.07 + 13.1, y * 2.07 + 7.4) * 0.35;
  }

  // 오프스크린 픽셀 블룸 버퍼 캐시
  let bloomCanvas = null;
  let bloomCtx = null;
  function getBloomBuffer(W, H) {
    const bw = Math.max(32, Math.floor(W / 2));
    const bh = Math.max(32, Math.floor(H / 2));
    if (!bloomCanvas) {
      bloomCanvas = document.createElement("canvas");
      bloomCtx = bloomCanvas.getContext("2d");
    }
    if (bloomCanvas.width !== bw || bloomCanvas.height !== bh) {
      bloomCanvas.width = bw;
      bloomCanvas.height = bh;
    }
    bloomCtx.imageSmoothingEnabled = false;
    bloomCtx.globalCompositeOperation = "source-over";
    bloomCtx.globalAlpha = 1;
    bloomCtx.clearRect(0, 0, bw, bh);
    return { canvas: bloomCanvas, ctx: bloomCtx, bw, bh };
  }

  function createProPainter(ctx, W, H) {
    ctx.imageSmoothingEnabled = false;
    const bloom = getBloomBuffer(W, H);
    const bctx = bloom.ctx;

    // ── 기본 픽셀 스냅 헬퍼 (메인 + 선택적 발광 블룸 동시 기록!) ──
    function setBlend(target, additive) {
      target.globalCompositeOperation = additive ? "lighter" : "source-over";
    }

    function px(x, y, color, alpha = 1, additive = false, glow = 0) {
      if (alpha <= 0.01) return;
      const ix = Math.floor(x), iy = Math.floor(y);
      if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
      setBlend(ctx, additive);
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = color;
      ctx.fillRect(ix, iy, 1, 1);
      if (glow > 0) {
        setBlend(bctx, true);
        bctx.globalAlpha = clamp01(alpha * glow);
        bctx.fillStyle = color;
        bctx.fillRect(ix >> 1, iy >> 1, 1, 1);
      }
    }

    function rect(x, y, w, h, color, alpha = 1, additive = false, glow = 0) {
      if (alpha <= 0.01 || w <= 0 || h <= 0) return;
      const ix = Math.floor(x), iy = Math.floor(y);
      const iw = Math.max(1, Math.floor(w)), ih = Math.max(1, Math.floor(h));
      setBlend(ctx, additive);
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = color;
      ctx.fillRect(ix, iy, iw, ih);
      if (glow > 0) {
        setBlend(bctx, true);
        bctx.globalAlpha = clamp01(alpha * glow);
        bctx.fillStyle = color;
        bctx.fillRect(ix >> 1, iy >> 1, Math.max(1, (iw + 1) >> 1), Math.max(1, (ih + 1) >> 1));
      }
    }

    function disc(cx, cy, r, color, alpha = 1, additive = false, glow = 0) {
      if (alpha <= 0.01 || r < 0.5) return;
      const ir = Math.ceil(r);
      const r2 = r * r;
      setBlend(ctx, additive);
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = color;
      const ix0 = Math.floor(cx), iy0 = Math.floor(cy);
      // 스캔라인 단위로 깔끔한 픽셀 원 고속 렌더
      for (let dy = -ir; dy <= ir; dy++) {
        const dxMax = Math.floor(Math.sqrt(Math.max(0, r2 - dy * dy)));
        ctx.fillRect(ix0 - dxMax, iy0 + dy, dxMax * 2 + 1, 1);
      }
      if (glow > 0) {
        setBlend(bctx, true);
        bctx.globalAlpha = clamp01(alpha * glow);
        bctx.fillStyle = color;
        const br = Math.max(1, Math.ceil(r * 0.55));
        const bx = ix0 >> 1, by = iy0 >> 1;
        for (let dy = -br; dy <= br; dy++) {
          const dxMax = Math.floor(Math.sqrt(Math.max(0, br * br - dy * dy)));
          bctx.fillRect(bx - dxMax, by + dy, dxMax * 2 + 1, 1);
        }
      }
    }

    function line(x0, y0, x1, y1, color, alpha = 1, thick = 1, additive = false, glow = 0) {
      if (alpha <= 0.01) return;
      let ix0 = Math.floor(x0), iy0 = Math.floor(y0);
      const ix1 = Math.floor(x1), iy1 = Math.floor(y1);
      const dx = Math.abs(ix1 - ix0), dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1, sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;
      const half = Math.floor(thick / 2);
      setBlend(ctx, additive);
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = color;
      if (glow > 0) {
        setBlend(bctx, true);
        bctx.globalAlpha = clamp01(alpha * glow);
        bctx.fillStyle = color;
      }
      const bt = Math.max(1, Math.ceil(thick * 0.55));
      while (true) {
        ctx.fillRect(ix0 - half, iy0 - half, thick, thick);
        if (glow > 0) bctx.fillRect((ix0 >> 1) - (bt >> 1), (iy0 >> 1) - (bt >> 1), bt, bt);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; ix0 += sx; }
        if (e2 < dx) { err += dx; iy0 += sy; }
      }
    }

    // 날카로운 4각 픽셀 성광 별빛 (레퍼런스 아트 특유의 가로/세로 길쭉한 광휘!)
    function starFlare(cx, cy, rx, ry, colGlow, colCore, alpha = 1, glow = 0.75) {
      if (alpha <= 0.02 || rx < 1) return;
      const irx = Math.floor(rx), iry = Math.floor(ry || rx);
      // 가로 날개 (끝으로 갈수록 1px로 날카롭게 테이퍼)
      for (let i = -irx; i <= irx; i++) {
        const u = 1 - Math.abs(i) / (irx + 1);
        const h = Math.max(1, Math.floor(Math.pow(u, 1.8) * Math.max(2, iry * 0.24)));
        rect(cx + i, cy - (h >> 1), 1, h, colGlow, alpha * (0.35 + u * 0.65), true, glow);
      }
      // 세로 날개
      for (let i = -iry; i <= iry; i++) {
        const u = 1 - Math.abs(i) / (iry + 1);
        const w = Math.max(1, Math.floor(Math.pow(u, 1.8) * Math.max(2, irx * 0.24)));
        rect(cx - (w >> 1), cy + i, w, 1, colGlow, alpha * (0.35 + u * 0.65), true, glow);
      }
      // 순백 코어 십자
      const crx = Math.max(1, Math.floor(irx * 0.48));
      const cry = Math.max(1, Math.floor(iry * 0.48));
      rect(cx - crx, cy, crx * 2 + 1, 1, colCore, alpha, true, glow);
      rect(cx, cy - cry, 1, cry * 2 + 1, colCore, alpha, true, glow);
      disc(cx, cy, Math.max(1, Math.min(irx, iry) * 0.16), colCore, alpha, true, glow);
    }

    // ── ① 가변 두께 테이퍼 초승달 참격 + 노이즈 침식 (Tapered Eroded Arc Slash!) ──
    function taperedArcSlash(opts) {
      const {
        cx, cy, rx, ry,
        a0, a1,
        maxThick = 24,
        sweep = 1,       // 0~1: 앞날 전개도
        dissolve = 0,    // 0~1: 노이즈 침식 소멸도 (0=완전, 1=완전 분해)
        colDark, colMid, colHi, colCore,
        seed = 1,
        alpha = 1,
      } = opts;
      if (alpha <= 0.02 || dissolve >= 0.99 || sweep <= 0.01) return;

      const curA1 = lerp(a0, a1, sweep);
      const arcLen = Math.abs(curA1 - a0) * Math.max(rx, ry);
      const uSteps = Math.max(24, Math.ceil(arcLen * 0.62));

      for (let iu = 0; iu <= uSteps; iu++) {
        const u = iu / uSteps; // 0(꼬리) ~ 1(칼끝)
        const ang = lerp(a0, curA1, u);
        const cos = Math.cos(ang), sin = Math.sin(ang);

        // 끝이 바늘처럼 뾰족하고 중앙~앞쪽이 묵직한 액션 초승달 두께 곡선!
        const taper = Math.pow(Math.sin(u * Math.PI), 0.72) * (0.28 + 0.72 * Math.pow(u, 0.55));
        const thick = maxThick * taper;
        if (thick < 0.8) continue;

        const vSteps = Math.max(3, Math.ceil(thick * 0.58));
        for (let iv = 0; iv <= vSteps; iv++) {
          const v = iv / vSteps; // 0(뒷꼬리/안쪽) ~ 1(앞날/바깥쪽)
          // 뒷꼬리일수록 노이즈 침식이 강하게 뜯어먹음!
          const n = fbm(u * 6.5 - dissolve * 3.5 + seed * 4.1, v * 3.8 + seed * 1.7);
          const edgeMask = Math.pow(v, 0.65) * 0.72 + Math.sin(u * Math.PI) * 0.35;
          const remain = edgeMask - dissolve * 1.18 + (n - 0.5) * 0.55;
          if (remain <= 0) continue;

          const rrX = rx - (1 - v) * thick;
          const rrY = ry - (1 - v) * thick * (ry / Math.max(1, rx));
          const x = cx + cos * rrX;
          const y = cy + sin * rrY;

          // 명도 위계: 앞날(v>0.82) 순백 코어, 침식 경계(remain<0.14) 타오르는 하이라이트, 중간 초고채도, 꼬리 어두운 음영!
          let col = colMid;
          let add = true;
          let glow = 0.45;
          let a = alpha;
          if (v > 0.82 && remain > 0.16) {
            col = colCore; glow = 0.95; a = alpha;
          } else if (v > 0.56 || remain < 0.14) {
            col = colHi; glow = 0.75; a = alpha * 0.95;
          } else if (v < 0.24) {
            col = colDark; add = false; glow = 0.15; a = alpha * 0.75;
          }
          rect(x, y, 2, 2, col, a, add, glow);
        }
      }
    }

    // ── ② 3D 원근 바닥 마법진 + 방사형 지면 스파이크 + 수직 빛 커튼 (레퍼런스 아트 핵심!) ──
    function perspectiveGroundArena(opts) {
      const {
        cx, cy, rx,
        persp = 0.28,
        t = 0,
        colOuter, colMid, colHi, colCore,
        curtainH = 0,
        curtainCount = 48,
        spikes = 16,
        alpha = 1,
      } = opts;
      if (alpha <= 0.02 || rx < 4) return;
      const ry = rx * persp;

      // 1) 바닥 내부 은은한 발광 원판
      const steps = Math.max(48, Math.ceil(rx * 2.4));
      for (let ringIdx = 0; ringIdx < 4; ringIdx++) {
        const sc = [1.0, 0.84, 0.64, 0.36][ringIdx];
        const col = [colOuter, colHi, colMid, colCore][ringIdx];
        const th = ringIdx === 0 ? 2 : ringIdx === 1 ? 2 : 1;
        const rot = t * (ringIdx % 2 === 0 ? 1.1 : -1.6);
        for (let i = 0; i < steps; i++) {
          const u = i / steps;
          // 2번 링은 룬/나침반 눈금처럼 듬성듬성 끊어서 디테일 극대화!
          if (ringIdx === 2 && ((i + Math.floor(t * 20)) % 5 >= 3)) continue;
          const a = u * Math.PI * 2 + rot;
          const x = cx + Math.cos(a) * rx * sc;
          const y = cy + Math.sin(a) * ry * sc;
          rect(x, y, th, th, col, alpha * (ringIdx === 0 ? 0.9 : 0.85), true, ringIdx <= 1 ? 0.7 : 0.5);
        }
      }

      // 2) 바닥 8방위 항해/성당 교차선 (3D 원근)
      for (let i = 0; i < 8; i++) {
        const a = t * 0.7 + (i * Math.PI) / 4;
        const len = i % 2 === 0 ? 1.04 : 0.78;
        const x1 = cx + Math.cos(a) * rx * len;
        const y1 = cy + Math.sin(a) * ry * len;
        line(cx, cy, x1, y1, i % 2 === 0 ? colHi : colMid, alpha * 0.7, 1, true, 0.45);
        if (i % 2 === 0) starFlare(x1, y1, 5, 5, colHi, colCore, alpha * 0.9, 0.6);
      }

      // 3) 지면 방사형 충격 스파이크 (레퍼런스 3번·4번 패널 바닥!)
      if (spikes > 0) {
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2 + 0.15;
          const r0 = rx * (0.45 + hash1(i * 17.3) * 0.25);
          const r1 = rx * (0.95 + hash1(i * 31.7) * 0.35);
          line(
            cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * persp,
            cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * persp,
            i % 2 === 0 ? colCore : colHi, alpha * 0.8, 1, true, 0.6
          );
        }
      }

      // 4) 바닥 둘레에서 수직으로 솟구치는 고밀도 빛 커튼 (Light Curtain!)
      if (curtainH > 2) {
        for (let i = 0; i < curtainCount; i++) {
          const a = (i / curtainCount) * Math.PI * 2 + t * 0.25;
          const rFrac = 0.68 + hash1(i * 19.7) * 0.34;
          const bx = cx + Math.cos(a) * rx * rFrac;
          const by = cy + Math.sin(a) * ry * rFrac;
          const pulse = 0.55 + 0.45 * Math.sin(t * 11 + i * 2.3);
          const h = curtainH * (0.32 + hash1(i * 41.3) * 0.72) * pulse;
          const w = i % 5 === 0 ? 2 : 1;
          const col = i % 7 === 0 ? colCore : i % 2 === 0 ? colMid : colOuter;
          // 위로 갈수록 가늘어지며 소멸하는 수직 빛줄기
          rect(bx, by - h * 0.55, w, h * 0.55, col, alpha * 0.55, true, 0.55);
          rect(bx, by - h, 1, h * 0.45, colHi, alpha * 0.30, true, 0.4);
          if (i % 6 === 0) starFlare(bx, by - h * 0.75, 3, 5, colHi, colCore, alpha * 0.75, 0.6);
        }
      }
    }

    // ── ③ 3D 입체 감김 테이퍼 에너지 리본 (앞/뒤 Z-depth 구분!) ──
    function helicalRibbon3D(opts) {
      const {
        cx, baseY, rx, height,
        turns = 1.6,
        phase = 0,
        maxW = 4,
        frontPass = true, // false=뒤쪽 통과, true=앞쪽 통과
        colMid, colHi, colCore,
        alpha = 1,
      } = opts;
      if (alpha <= 0.02) return;
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps; // 0(아래) ~ 1(위)
        const ang = phase + u * Math.PI * 2 * turns;
        const z = Math.sin(ang); // <0: 뒤쪽, >=0: 앞쪽
        if (frontPass ? z < 0 : z >= 0) continue;
        const taper = Math.sin(u * Math.PI);
        const w = Math.max(1, Math.round(maxW * taper));
        const x = cx + Math.cos(ang) * rx * (0.85 + (1 - u) * 0.22);
        const y = baseY - u * height + z * (rx * 0.16);
        const depthA = frontPass ? alpha : alpha * 0.38;
        rect(x - (w >> 1), y - (w >> 1), w + 1, w + 1, frontPass ? colHi : colMid, depthA, true, frontPass ? 0.65 : 0.25);
        if (frontPass && w >= 2) px(x, y, colCore, depthA, true, 0.85);
      }
    }

    // ── ④ 유기적 비대칭 폭발 / 물보라 / 화염 클러스터 (중심 침식 구멍!) ──
    function organicBurst(opts) {
      const {
        cx, cy,
        progress = 0, // 0~1
        scale = 32,
        clusters = 12,
        colSmoke, colDark, colMid, colHi, colCore,
        seed = 1,
        alpha = 1,
      } = opts;
      if (progress <= 0 || progress >= 1 || alpha <= 0.02) return;
      const k = easeOutQuint(progress);
      const decay = 1 - Math.pow(progress, 1.6);

      // 1) 어두운 외곽 연기/물보라 클러스터 (비대칭 배치)
      for (let i = 0; i < clusters; i++) {
        const a = (i / clusters) * Math.PI * 2 + hash1(seed * 13 + i * 7.1) * 0.45;
        const d = scale * (0.28 + hash1(seed * 29 + i * 11.3) * 0.58) * k;
        const r = scale * (0.18 + hash1(seed * 41 + i * 5.7) * 0.22) * (1 - progress * 0.55);
        const bx = cx + Math.cos(a) * d;
        const by = cy + Math.sin(a) * d * 0.82 - progress * 8;
        disc(bx, by, r, colSmoke, decay * 0.72 * alpha, false, 0);
        disc(bx, by, r * 0.72, colDark, decay * 0.85 * alpha, false, 0.15);
        if (progress < 0.65) {
          disc(bx, by, r * 0.52, colMid, (1 - progress / 0.65) * alpha, true, 0.55);
        }
      }
      // 2) 중심 백열 폭발 코어 (초반 0~0.42만 강렬히, 이후 중심이 텅 비어 침식!)
      if (progress < 0.48) {
        const ck = 1 - progress / 0.48;
        disc(cx, cy, scale * 0.46 * ck, colHi, ck * alpha, true, 0.85);
        disc(cx, cy, scale * 0.24 * ck, colCore, ck * alpha, true, 1.0);
        starFlare(cx, cy, scale * 1.15 * ck, scale * 0.85 * ck, colHi, colCore, ck * alpha, 0.9);
      }
      // 3) 외곽 날카로운 충격파 링 2겹
      const ringR = scale * (0.4 + easeOut(progress) * 1.25);
      const rSteps = Math.max(36, Math.ceil(ringR * 2.2));
      for (let i = 0; i < rSteps; i++) {
        const a = (i / rSteps) * Math.PI * 2;
        if (progress > 0.35 && hash1(i * 19 + seed) < (progress - 0.35) * 1.2) continue; // 링도 노이즈로 끊어지며 소멸!
        px(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR * 0.72, colHi, decay * 0.9 * alpha, true, 0.6);
        px(cx + Math.cos(a) * ringR * 0.84, cy + Math.sin(a) * ringR * 0.60, colCore, decay * 0.7 * alpha, true, 0.7);
      }
    }

    // ── ⑤ 물리 기반 속도 스트레치 스파크 파티클 (항력 + 중력 + 속도비례 늘림!) ──
    function stretchedSparks(opts) {
      const {
        cx, cy,
        progress = 0,
        count = 36,
        minSpd = 24, maxSpd = 95,
        gravity = 42,
        drag = 3.2,
        dirAngle = null, // null이면 360° 방사, 각도 주면 부채꼴 집중!
        dirSpread = Math.PI * 2,
        colA, colB, colCore,
        seed = 1,
        alpha = 1,
      } = opts;
      if (progress <= 0 || progress >= 1 || alpha <= 0.02) return;
      const a = (1 - Math.pow(progress, 1.8)) * alpha;
      const eDrag = 1 - Math.exp(-drag * progress);
      const instDecay = Math.exp(-drag * progress);

      for (let i = 0; i < count; i++) {
        const r1 = hash1(seed * 73.1 + i * 19.3);
        const r2 = hash1(seed * 41.7 + i * 37.9);
        const r3 = hash1(seed * 97.3 + i * 11.1);
        const ang = dirAngle === null
          ? (i / count) * Math.PI * 2 + (r1 - 0.5) * 0.35
          : dirAngle + (r1 - 0.5) * dirSpread;
        const spd = lerp(minSpd, maxSpd, r2);
        const vx = Math.cos(ang) * spd;
        const vy = Math.sin(ang) * spd;

        const x = cx + (vx / drag) * eDrag;
        const y = cy + (vy / drag) * eDrag + 0.5 * gravity * progress * progress;
        // 순간 속도에 비례해 꼬리를 길게 늘임! (스미어 스파크)
        const curVx = vx * instDecay;
        const curVy = vy * instDecay + gravity * progress;
        const tailScale = 0.075 * (0.6 + r3 * 0.8);
        const tx = x - curVx * tailScale;
        const ty = y - curVy * tailScale;

        const col = i % 4 === 0 ? colCore : i % 2 === 0 ? colA : colB;
        line(tx, ty, x, y, col, a, i % 7 === 0 ? 2 : 1, true, 0.75);
        if (i % 5 === 0) starFlare(x, y, 2 + r3 * 3, 2 + r3 * 3, colA, colCore, a * 0.85, 0.65);
      }
    }

    // ── ⑥ 선명한 픽셀 깃털 (로아 삼각모 청·백 깃털 & 성광 깃털 공용) ──
    function pixelFeather(cx, cy, ang, len, colEdge, colMid, colCore, alpha = 1) {
      if (alpha <= 0.02) return;
      const cos = Math.cos(ang), sin = Math.sin(ang);
      const half = Math.max(3, Math.floor(len / 2));
      for (let i = -half; i <= half; i++) {
        const u = (i + half) / (half * 2); // 0~1
        const w = Math.sin(u * Math.PI) * (len * 0.24);
        const x = cx + cos * i;
        const y = cy + sin * i;
        px(x, y, colCore, alpha, true, 0.5);
        for (let k = 1; k <= Math.ceil(w); k++) {
          const col = k >= w * 0.7 ? colEdge : colMid;
          px(x - sin * k, y + cos * k, col, alpha * 0.9, false, 0.25);
          px(x + sin * k, y - cos * k, col, alpha * 0.9, false, 0.25);
        }
      }
    }

    // ── ⑦ 고대비 아케이드 임팩트 프레임 (Hit-Stop + 방사형 스피드라인!) ──
    function impactFrame(cx, cy, mode, colAccent, colCore, intensity = 1) {
      // mode: 0 = 칠흑 반전 + 순백 폭발선, 1 = 눈부신 순백·강조 플래시
      setBlend(ctx, false);
      ctx.globalAlpha = mode === 0 ? 0.88 * intensity : 0.45 * intensity;
      ctx.fillStyle = mode === 0 ? "#05070E" : colCore;
      ctx.fillRect(0, 0, W, H);

      // 방사형 아케이드/애니메이션 스피드라인 28가닥!
      const maxR = Math.hypot(W, H);
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + (mode * 0.08);
        const r0 = 18 + hash1(i * 23.1) * 34;
        const col = i % 3 === 0 ? colAccent : colCore;
        line(
          cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
          cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR,
          col, 0.9 * intensity, i % 4 === 0 ? 2 : 1, true, 0.85
        );
      }
      starFlare(cx, cy, W * 0.42, H * 0.32, colAccent, colCore, intensity, 1.0);
    }

    // ── 최종 픽셀-퀀타이즈드 블룸 합성 (렌더러 끝에서 1회 호출!) ──
    function flushBloom(strength = 0.72) {
      if (strength <= 0.01) return;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = "lighter";
      // 4방향 1px 스텝 픽셀 글로우로 흐리지 않고 보석 같은 도트 발광 생성!
      ctx.globalAlpha = clamp01(strength * 0.45);
      ctx.drawImage(bloom.canvas, 0, 0, bloom.bw, bloom.bh, 0, 0, W, H);
      ctx.globalAlpha = clamp01(strength * 0.22);
      ctx.drawImage(bloom.canvas, 0, 0, bloom.bw, bloom.bh, -2, 0, W, H);
      ctx.drawImage(bloom.canvas, 0, 0, bloom.bw, bloom.bh, 2, 0, W, H);
      ctx.drawImage(bloom.canvas, 0, 0, bloom.bw, bloom.bh, 0, -2, W, H);
      ctx.drawImage(bloom.canvas, 0, 0, bloom.bw, bloom.bh, 0, 2, W, H);
      ctx.restore();
    }

    return {
      W, H,
      px, rect, disc, line,
      starFlare, taperedArcSlash, perspectiveGroundArena,
      helicalRibbon3D, organicBurst, stretchedSparks,
      pixelFeather, impactFrame, flushBloom,
      clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1, fbm,
    };
  }

  window.VFX_ENGINE_V2 = {
    createProPainter,
    clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1, fbm,
  };
})();
