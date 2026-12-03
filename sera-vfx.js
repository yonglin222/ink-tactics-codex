(function () {
  const VERSIONS = window.SERA_VFX_VERSIONS || {};
  const VERSION_ORDER = ["v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8", "v9", "v10", "v10a", "v10b", "v10c", "v10d"].filter((k) => VERSIONS[k]);
  if (!VERSION_ORDER.length) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("vfx-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const stageFrame = $("stage-frame");
  const bannerEl = $("stage-banner");
  const floatLayer = $("float-layer");
  const cutinEl = $("ult-cutin");
  const sheetStrip = $("sheet-strip");
  const sheetTitle = $("sheet-title");
  const sheetMeta = $("sheet-meta");
  const frameCaption = $("frame-caption");
  const verDescEl = $("ver-desc");
  const toastEl = $("toast");

  const state = {
    version: "v10a", // v10 기준 F4~F12 리빌드 4종 중 v10-A부터 시작!
    skill: "ult",
    mode: "battle",
    speed: 1,
    loop: false,
    grid: false,
    cutin: true, // 궁극기 일러스트 컷인 ON 기본!
    raf: 0,
    cutinTimer: 0,
    playing: false,
    playQueue: [], // [{ ver, skill }]
  };

  function curVer() {
    return VERSIONS[state.version] || VERSIONS[VERSION_ORDER[0]];
  }

  function clamp01(t) { return Math.max(0, Math.min(1, t)); }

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

  function showBanner(verShort, slotText, nameText) {
    bannerEl.textContent = `[${verShort} · ${slotText}] ${nameText}`;
    bannerEl.classList.remove("hidden");
  }

  function syncVersionUI() {
    const v = curVer();
    if (canvas.width !== v.canvasW || canvas.height !== v.canvasH) {
      canvas.width = v.canvasW;
      canvas.height = v.canvasH;
      ctx.imageSmoothingEnabled = false;
    }
    if (verDescEl) verDescEl.textContent = `${v.label} — ${v.desc}`;
    document.querySelectorAll(".ver-btn").forEach((b) => b.classList.toggle("active", b.dataset.ver === v.id));

    // 스킬 버튼 타이틀을 선택된 버전에 맞게 갱신
    Object.values(v.SKILLS).forEach((sk) => {
      const btn = document.querySelector(`.sk-btn[data-skill="${sk.id}"]`);
      if (!btn) return;
      const b = btn.querySelector("b");
      if (b) b.textContent = sk.name.replace(/[「」]/g, "");
    });

    renderStudio();
  }

  function hideCutin() {
    clearTimeout(state.cutinTimer);
    if (cutinEl) cutinEl.classList.add("hidden");
  }

  function runUltCutin(onDone) {
    hideCutin();
    if (!cutinEl || !state.cutin) {
      onDone();
      return;
    }
    const durMs = Math.round(1180 / Math.min(1.5, Math.max(0.5, state.speed)));
    cutinEl.style.setProperty("--ci-dur", `${durMs}ms`);
    cutinEl.classList.remove("hidden");
    // CSS 애니메이션 처음부터 깔끔히 재시작
    cutinEl.querySelectorAll(".ci-bg,.ci-rays,.ci-band,.ci-halo-ring,.ci-art,.ci-sheen,.ci-sparks i,.ci-text,.ci-flash").forEach((node) => {
      node.style.animation = "none";
      void node.offsetWidth;
      node.style.animation = "";
    });

    // 컷인 피크 직전(88% 지점) 순백 플래시와 함께 이펙트 즉시 폭발 전환!
    state.cutinTimer = setTimeout(() => {
      onDone();
      setTimeout(() => hideCutin(), Math.round(durMs * 0.14));
    }, Math.round(durMs * 0.87));
  }

  function playSkill(skillId, versionId = state.version) {
    cancelAnimationFrame(state.raf);
    hideCutin();
    if (versionId !== state.version && VERSIONS[versionId]) {
      state.version = versionId;
      syncVersionUI();
    }
    state.skill = skillId;

    const v = curVer();
    const sk = v.SKILLS[skillId];
    if (!sk) return;

    document.querySelectorAll(".sk-btn").forEach((b) => b.classList.toggle("active", b.dataset.skill === skillId));
    renderSpriteStrip(skillId);

    resetSlots();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const startFx = () => {
      showBanner(v.short, sk.slot, sk.name);
      const seraEl = slotEl("sera");
      if (seraEl) seraEl.classList.add("cast-pop");
      startCanvasLoop(v, sk, skillId, seraEl);
    };

    if (skillId === "ult" && state.cutin) {
      bannerEl.classList.add("hidden");
      state.playing = true;
      runUltCutin(startFx);
    } else {
      startFx();
    }
  }

  function startCanvasLoop(v, sk, skillId, seraEl) {
    const t0 = performance.now();
    const dur = sk.duration / state.speed;
    let triggeredMid = false;
    let triggeredLate = false;
    let ultStep1 = false;
    let ultStep2 = false;
    const v2EnemyHits = [
      { id: "ef1", at: 0.50, done: false },
      { id: "ef0", at: 0.54, done: false },
      { id: "ef2", at: 0.58, done: false },
      { id: "eb1", at: 0.62, done: false },
      { id: "eb0", at: 0.65, done: false },
      { id: "eb2", at: 0.68, done: false },
    ];
    state.playing = true;

    function loop(now) {
      const t = clamp01((now - t0) / dur);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const painter = v.createPainter(ctx, canvas.width, canvas.height);
      v.RENDERERS[skillId](painter, canvas.width, canvas.height, t, { soloSprite: false });

      // 궁극기 버전별 피드백
      if (skillId === "ult") {
        const NEW4_FEEDBACK = {
          v7:   { t1: 0.30, p1: "오르간 공명 · 무적!", t2: 0.48, pe: "음표 인장 · 도발!", pa: "성가대 결계 -20%" },
          v8:   { t1: 0.31, p1: "개기월식 · 무적!",    t2: 0.44, pe: "월식 낙인 · 도발!", pa: "달빛 수호 -20%" },
          v9:   { t1: 0.31, p1: "유리 대파쇄 · 무적!", t2: 0.50, pe: "수정 감옥 · 도발!", pa: "크리스탈 벽 -20%" },
          v10:  { t1: 0.31, p1: "북극성 강림 · 무적!", t2: 0.50, pe: "성좌 낙인 · 도발!", pa: "은하수 다리 -20%" },
          v10a: { t1: 0.44, p1: "성좌 각성 · 무적!",   t2: 0.54, pe: "별창 낙인 · 도발!", pa: "팔각 성좌진 -20%" },
          v10b: { t1: 0.44, p1: "17성 포격 · 무적!",   t2: 0.52, pe: "궤도 타겟 · 도발!", pa: "육각 이지스 -20%" },
          v10c: { t1: 0.42, p1: "천구 돔 · 무적!",     t2: 0.52, pe: "성좌 사슬 · 도발!", pa: "고딕 성채 -20%" },
          v10d: { t1: 0.39, p1: "초신성 폭발 · 무적!", t2: 0.52, pe: "깃털 낙인 · 도발!", pa: "쌍익 문장 -20%" },
        };
        if (NEW4_FEEDBACK[v.id]) {
          const fb = NEW4_FEEDBACK[v.id];
          if (!ultStep1 && t >= fb.t1) {
            ultStep1 = true;
            triggerShake(true);
            if (seraEl) { seraEl.classList.add("invul-glow"); setTag("sera", "무적 1턴", "invul"); addPop("sera", fb.p1, "gold"); }
          }
          if (!ultStep2 && t >= fb.t2) {
            ultStep2 = true;
            triggerShake(false);
            ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
              setTag(id, "도발", "taunt");
              addPop(id, fb.pe, "gold");
            });
            ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
              const u = slotEl(id);
              if (u) u.classList.add("shield-glow");
              setTag(id, "받피감-20%", "dr");
              if (id !== "sera") addPop(id, fb.pa, "buff");
            });
          }
        } else if (v.id === "v6") {
          if (!ultStep1 && t >= 0.28) {
            ultStep1 = true;
            triggerShake(true);
            if (seraEl) { seraEl.classList.add("invul-glow"); setTag("sera", "무적 1턴", "invul"); addPop("sera", "성배 폭포 · 무적!", "gold"); }
          }
          if (!ultStep2 && t >= 0.54) {
            ultStep2 = true;
            triggerShake(false);
            ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
              setTag(id, "도발", "taunt");
              addPop(id, "천칭 낙인 · 도발!", "gold");
            });
            ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
              const u = slotEl(id);
              if (u) u.classList.add("shield-glow");
              setTag(id, "받피감-20%", "dr");
              if (id !== "sera") addPop(id, "성광 호수 -20%", "buff");
            });
          }
        } else if (v.id === "v5") {
          if (!ultStep1 && t >= 0.34) {
            ultStep1 = true;
            triggerShake(true);
            if (seraEl) { seraEl.classList.add("invul-glow"); setTag("sera", "무적 1턴", "invul"); addPop("sera", "성종 타종 · 무적!", "gold"); }
          }
          if (!ultStep2 && t >= 0.48) {
            ultStep2 = true;
            triggerShake(false);
            ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
              setTag(id, "도발", "taunt");
              addPop(id, "성광 사슬 · 도발!", "gold");
            });
            ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
              const u = slotEl(id);
              if (u) u.classList.add("shield-glow");
              setTag(id, "받피감-20%", "dr");
              if (id !== "sera") addPop(id, "성수의 비 -20%", "buff");
            });
          }
        } else if (v.id === "v2" || v.id === "v4") {
          const hitShift = v.id === "v4" ? -0.04 : 0;
          if (!ultStep1 && t >= 0.24) {
            ultStep1 = true;
            triggerShake(true);
            if (seraEl) { seraEl.classList.add("invul-glow"); setTag("sera", "무적 1턴", "invul"); addPop("sera", v.id === "v4" ? "천상의 성문 · 무적!" : "대천사 강림 · 무적!", "gold"); }
          }
          v2EnemyHits.forEach((h) => {
            if (!h.done && t >= h.at + hitShift) {
              h.done = true;
              const u = slotEl(h.id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
              triggerShake(false);
              setTag(h.id, "도발", "taunt");
              addPop(h.id, "심판 · 도발!", "gold");
            }
          });
          if (!ultStep2 && t >= (v.id === "v4" ? 0.58 : 0.62)) {
            ultStep2 = true;
            triggerShake(true);
            ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
              const u = slotEl(id);
              if (u) u.classList.add("shield-glow");
              setTag(id, "받피감-20%", "dr");
              if (id !== "sera") addPop(id, "성당 방벽 받피감-20%", "buff");
            });
          }
        } else if (v.id === "v3") {
          if (!ultStep1 && t >= 0.22) {
            ultStep1 = true;
            triggerShake(true);
            if (seraEl) { seraEl.classList.add("invul-glow"); setTag("sera", "무적 1턴", "invul"); addPop("sera", "대천사 강림 · 무적!", "gold"); }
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
            });
          }
        } else {
          // v1 기본 궁극기 피드백
          if (!ultStep1 && t >= 0.45) {
            ultStep1 = true;
            triggerShake(true);
            if (seraEl) { seraEl.classList.add("invul-glow"); setTag("sera", "무적 1턴", "invul"); addPop("sera", "무적 강림!", "gold"); }
            ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => { setTag(id, "도발", "taunt"); addPop(id, "도발!", "gold"); });
            ["af0", "sera", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
              const u = slotEl(id);
              if (u) u.classList.add("shield-glow");
              setTag(id, "받피감-20%", "dr");
            });
          }
        }
      }

      // 기본공격 / 스킬1 / 스킬2 공통 전장 피드백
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
        if (state.playQueue.length) {
          const next = state.playQueue.shift();
          setTimeout(() => playSkill(next.skill, next.ver), 420 / state.speed);
        } else if (state.loop) {
          setTimeout(() => { if (state.loop) playSkill(skillId, state.version); }, 420 / state.speed);
        } else {
          setTimeout(() => bannerEl.classList.add("hidden"), 700);
        }
      }
    }

    state.raf = requestAnimationFrame(loop);
  }

  function renderSpriteStrip(skillId) {
    const v = curVer();
    const sk = v.SKILLS[skillId];
    sheetTitle.textContent = `스프라이트 시트 프레임 분해 — [${v.short}] ${sk.slot} ${sk.name} (${sk.frames}프레임)`;
    sheetMeta.textContent = `${sk.size}×${sk.size}px · 가로 ${sk.frames}컷 · ${v.canvasW}×${v.canvasH} 엔진`;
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
      fctx.fillStyle = v.bgHex;
      fctx.fillRect(0, 0, sk.size, sk.size);
      const t = (i + 0.5) / sk.frames;
      v.RENDERERS[skillId](v.createPainter(fctx, sk.size, sk.size), sk.size, sk.size, t, { soloSprite: true });

      const label = document.createElement("span");
      label.textContent = `F${i + 1}`;
      tile.appendChild(cv);
      tile.appendChild(label);

      tile.addEventListener("click", () => {
        cancelAnimationFrame(state.raf);
        hideCutin();
        state.loop = false;
        state.playQueue = [];
        $("btn-loop").textContent = "🔁 반복: OFF";
        $("btn-loop").classList.remove("active");
        document.querySelectorAll(".frame-tile").forEach((x) => x.classList.remove("selected"));
        tile.classList.add("selected");
        frameCaption.textContent = sk.frameDescs[i] || `F${i + 1} 프레임`;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        v.RENDERERS[skillId](v.createPainter(ctx, canvas.width, canvas.height), canvas.width, canvas.height, t, { soloSprite: false });
        showBanner(v.short, `${sk.slot} · F${i + 1}/${sk.frames}`, sk.name);
      });

      sheetStrip.appendChild(tile);
    }
  }

  function downloadSpriteSheet() {
    const v = curVer();
    const sk = v.SKILLS[state.skill];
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
      v.RENDERERS[state.skill](v.createPainter(tctx, sk.size, sk.size), sk.size, sk.size, t, { soloSprite: true });
      octx.drawImage(tmp, i * sk.size, 0);
    }
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sera_${v.id}_${sk.id}_${sk.size}x${sk.size}_${sk.frames}f.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`[${v.short}] ${sk.name} 스프라이트 시트 PNG 저장됨`);
    }, "image/png");
  }

  function renderStudio() {
    const v = curVer();
    $("palette-grid").innerHTML = v.PALETTE.map(
      (p) => `
      <button class="pal-chip" type="button" data-copy="${p.hex}" data-label="${p.name} (${p.hex})">
        <span class="pal-sw" style="background:${p.hex}"></span>
        <span class="pal-info"><b>${p.name}</b><small>${p.hex} · ${p.role}</small></span>
      </button>`
    ).join("");

    $("neg-text").textContent = v.NEGATIVE_PROMPT;

    $("prompt-cards").innerHTML = Object.values(v.SKILLS)
      .map(
        (sk) => `
      <article class="p-card">
        <div class="p-card-top">
          <div class="p-card-title">
            <span class="sk-tag ${sk.slotCls}">${v.short} · ${sk.slot}</span>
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

  // 이벤트 바인딩
  document.addEventListener("click", (e) => {
    const verBtn = e.target.closest(".ver-btn");
    if (verBtn) {
      state.playQueue = [];
      playSkill(state.skill, verBtn.dataset.ver);
      return;
    }

    const skBtn = e.target.closest(".sk-btn");
    if (skBtn) {
      state.playQueue = [];
      playSkill(skBtn.dataset.skill, state.version);
      return;
    }

    const jumpBtn = e.target.closest("[data-play-jump]");
    if (jumpBtn) {
      state.playQueue = [];
      stageFrame.scrollIntoView({ behavior: "smooth", block: "center" });
      playSkill(jumpBtn.dataset.playJump, state.version);
      return;
    }

    const spBtn = e.target.closest(".sp-btn");
    if (spBtn) {
      state.speed = parseFloat(spBtn.dataset.sp) || 1;
      document.querySelectorAll(".sp-btn").forEach((b) => b.classList.toggle("active", b === spBtn));
      playSkill(state.skill, state.version);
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
      const sk = curVer().SKILLS[id];
      if (!sk) return;
      copyText(lang === "en" ? sk.promptEn : sk.promptKo, `[${curVer().short}] ${sk.name} ${lang === "en" ? "영문" : "한글"} 프롬프트`);
    }
  });

  $("btn-play").addEventListener("click", () => {
    state.playQueue = [];
    playSkill(state.skill, state.version);
  });

  $("btn-showcase").addEventListener("click", () => {
    state.loop = false;
    $("btn-loop").textContent = "🔁 반복: OFF";
    $("btn-loop").classList.remove("active");
    state.playQueue = [
      { ver: state.version, skill: "skill1" },
      { ver: state.version, skill: "skill2" },
      { ver: state.version, skill: "ult" },
    ];
    playSkill("basic", state.version);
  });

  $("btn-compare-new4").addEventListener("click", () => {
    state.loop = false;
    $("btn-loop").textContent = "🔁 반복: OFF";
    $("btn-loop").classList.remove("active");
    const batch = ["v10a", "v10b", "v10c", "v10d"].filter((k) => VERSIONS[k]);
    if (!batch.length) return;
    state.playQueue = batch.slice(1).map((ver) => ({ ver, skill: "ult" }));
    playSkill("ult", batch[0]);
  });

  $("btn-compare-ver").addEventListener("click", () => {
    state.loop = false;
    $("btn-loop").textContent = "🔁 반복: OFF";
    $("btn-loop").classList.remove("active");
    const targetSkill = state.skill;
    state.playQueue = VERSION_ORDER.slice(1).map((ver) => ({ ver, skill: targetSkill }));
    playSkill(targetSkill, VERSION_ORDER[0]);
  });

  $("btn-loop").addEventListener("click", () => {
    state.loop = !state.loop;
    $("btn-loop").textContent = `🔁 반복: ${state.loop ? "ON" : "OFF"}`;
    $("btn-loop").classList.toggle("active", state.loop);
    if (state.loop && !state.playing) playSkill(state.skill, state.version);
  });

  $("btn-cutin").addEventListener("click", () => {
    state.cutin = !state.cutin;
    $("btn-cutin").textContent = `🌟 궁 컷인: ${state.cutin ? "ON" : "OFF"}`;
    $("btn-cutin").classList.toggle("active", state.cutin);
    if (!state.cutin) hideCutin();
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
  $("btn-copy-neg").addEventListener("click", () => copyText(curVer().NEGATIVE_PROMPT, "공통 네거티브 프롬프트"));

  // 초기 시작: v10 기준 F4~F12 리빌드 4종 중 v10-A(성좌 거대 각성) 바로 시연!
  syncVersionUI();
  playSkill("ult", "v10a");
})();
