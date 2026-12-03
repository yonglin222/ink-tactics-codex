(function () {
  const ALL_CHARS = window.CHARACTERS || [];
  const REGISTRY = window.CHAR_VFX_REGISTRY || {};

  const params = new URLSearchParams(location.search);
  let charId = params.get("c") || "sera";
  if (!REGISTRY[charId]) {
    charId = Object.keys(REGISTRY)[0] || "sera";
  }

  const charInfo = ALL_CHARS.find((c) => c.id === charId) || ALL_CHARS[0];
  const VERSIONS = REGISTRY[charId] || {};
  const VERSION_ORDER = ["v1", "v2", "v3", "v4"].filter((k) => VERSIONS[k]);
  if (!VERSION_ORDER.length || !charInfo) return;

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

  // 캐릭터별 동적 테마 색상 적용
  const acc1 = (charInfo.colors && charInfo.colors[0] && charInfo.colors[0].hex) || "#4cc9f0";
  const acc2 = (charInfo.colors && charInfo.colors[1] && charInfo.colors[1].hex) || "#f58ad9";
  document.body.style.setProperty("--acc-1", acc1);
  document.body.style.setProperty("--acc-2", acc2);
  document.body.style.setProperty("--acc-bg", `color-mix(in srgb, ${acc1} 24%, #090b14)`);

  // 헤더 & 카드 & 컷인 정보 세팅
  const noStr = String(charInfo.no).padStart(2, "0");
  const fullImg = charInfo.img.replace(/^img\//, "img/full/");
  document.title = `#${noStr} ${charInfo.name} — 전용 도트 스킬 이펙트 스튜디오 (PRO v2)`;
  $("hdr-avatar").src = fullImg;
  $("hdr-avatar").alt = charInfo.name;
  $("hdr-no-name").textContent = `#${noStr} ${charInfo.name}`;
  $("hdr-job-attr").textContent = `${charInfo.job}(${charInfo.role}) · ${charInfo.attr}`;
  $("hdr-title").textContent = `${charInfo.concept} — 전용 도트 스킬 이펙트`;
  $("hdr-concept").textContent = charInfo.visual;
  $("hero-card-img").src = charInfo.img;
  $("hero-card-img").alt = charInfo.name;
  $("hero-card-name").textContent = charInfo.name;
  $("ally-label").textContent = `ALLY FORMATION (${charInfo.name} · ${charInfo.job} ${charInfo.role})`;
  $("ci-art").src = fullImg;
  $("ci-sub").textContent = `ULTIMATE · ${charInfo.attr} · ${charInfo.job}`;
  $("ci-quote").textContent = `"${charInfo.lines.ult}"`;
  $("prompt-sec-title").textContent = `📜 ${charInfo.name} 스킬별 전용 도트 이펙트 프롬프트 (선택된 버전 4종)`;

  // 20인 빠른 전환 스트립 & 이전/다음 버튼 (전원 PRO v3 통합 스튜디오!)
  const charUrl = (id) => `vfx.html?c=${id}`;
  $("char-strip").innerHTML = ALL_CHARS.map((c) => {
    const n = String(c.no).padStart(2, "0");
    return `<a class="cs-pill ${c.id === charId ? "active" : ""}" href="${charUrl(c.id)}"><img src="${c.img}" alt="${c.name}" />#${n} ${c.name}</a>`;
  }).join("");
  const curIdx = ALL_CHARS.findIndex((c) => c.id === charId);
  const prevC = ALL_CHARS[(curIdx - 1 + ALL_CHARS.length) % ALL_CHARS.length];
  const nextC = ALL_CHARS[(curIdx + 1) % ALL_CHARS.length];
  $("btn-prev-char").href = charUrl(prevC.id);
  $("btn-prev-char").textContent = `◀ #${String(prevC.no).padStart(2, "0")} ${prevC.name}`;
  $("btn-next-char").href = charUrl(nextC.id);
  $("btn-next-char").textContent = `#${String(nextC.no).padStart(2, "0")} ${nextC.name} ▶`;

  // 버전 선택 바 동적 생성
  $("version-bar").innerHTML = VERSION_ORDER.map((vid, idx) => {
    const v = VERSIONS[vid];
    return `
      <button class="ver-btn ${idx === 0 ? "active" : ""}" data-ver="${vid}" type="button">
        <span class="ver-badge dv${idx + 1}">PRO ${vid}</span>
        <b>${v.short}</b>
        <small>${v.sub || v.desc.slice(0, 22)}</small>
      </button>`;
  }).join("");

  const state = {
    version: VERSION_ORDER[0],
    skill: "ult",
    mode: "battle",
    speed: 1,
    loop: false,
    grid: false,
    cutin: true,
    raf: 0,
    cutinTimer: 0,
    playing: false,
    playQueue: [],
  };

  function curVer() { return VERSIONS[state.version] || VERSIONS[VERSION_ORDER[0]]; }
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

  const comboBadge = $("combo-badge");
  let comboCount = 0;
  let popSeq = 0;

  function resetSlots() {
    comboCount = 0;
    popSeq = 0;
    if (comboBadge) comboBadge.classList.add("hidden");
    document.querySelectorAll(".unit-slot").forEach((el) => {
      el.classList.remove("hit-flash", "cast-pop", "shield-glow", "invul-glow");
      const sh = el.querySelector(".u-sh");
      if (sh) sh.style.width = "0%";
      const tags = el.querySelector(".u-tags");
      if (tags) tags.innerHTML = "";
    });
    const hpMap = { af0: "48%", hero: "74%", af2: "62%", ab0: "72%", ab1: "84%", ab2: "35%" };
    Object.entries(hpMap).forEach(([slot, w]) => {
      const el = slotEl(slot);
      const bar = el && el.querySelector(".u-hp i");
      if (bar) bar.style.width = w;
    });
    floatLayer.innerHTML = "";
  }

  function bumpCombo(n) {
    if (!comboBadge || state.mode !== "battle") return;
    comboCount += n;
    if (comboCount < 2) return;
    comboBadge.querySelector("b").textContent = `${comboCount}`;
    comboBadge.querySelector("span").textContent = comboCount >= 6 ? "MAX COMBO!" : "HITS!";
    comboBadge.classList.remove("hidden");
    comboBadge.style.animation = "none";
    void comboBadge.offsetWidth;
    comboBadge.style.animation = "";
  }

  function slotEl(name) { return document.querySelector(`.unit-slot[data-slot="${name}"]`); }

  function addPop(slotName, text, cls = "atk", dy = 0) {
    if (state.mode !== "battle") return;
    const el = slotEl(slotName);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const fr = stageFrame.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = `dmg-pop ${cls}`;
    d.textContent = text;
    popSeq += 1;
    const jx = ((popSeq % 5) - 2) * 8;
    const jy = ((popSeq % 3) - 1) * 9;
    d.style.left = `${((r.left - fr.left + r.width / 2 + jx) / fr.width) * 100}%`;
    d.style.top = `${((r.top - fr.top + r.height * 0.42 + dy + jy) / fr.height) * 100}%`;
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

    Object.values(v.SKILLS).forEach((sk) => {
      const btn = document.querySelector(`.sk-btn[data-skill="${sk.id}"]`);
      if (!btn) return;
      const b = btn.querySelector("b");
      if (b) b.textContent = sk.name.replace(/[「」]/g, "");
      const sm = btn.querySelector("small");
      if (sm) sm.textContent = sk.effect;
    });
    const ciTitle = $("ci-title");
    if (ciTitle && v.SKILLS.ult) {
      ciTitle.textContent = v.SKILLS.ult.name.replace(/[「」]/g, "").split("·")[0].trim();
    }
    renderStudio();
  }

  function hideCutin() {
    clearTimeout(state.cutinTimer);
    if (cutinEl) cutinEl.classList.add("hidden");
  }

  function runUltCutin(onDone) {
    hideCutin();
    if (!cutinEl || !state.cutin) { onDone(); return; }
    const durMs = Math.round(1150 / Math.min(1.5, Math.max(0.5, state.speed)));
    cutinEl.style.setProperty("--ci-dur", `${durMs}ms`);
    cutinEl.classList.remove("hidden");
    cutinEl.querySelectorAll(".ci-bg,.ci-rays,.ci-band,.ci-halo-ring,.ci-art,.ci-sheen,.ci-sparks i,.ci-text,.ci-flash").forEach((node) => {
      node.style.animation = "none";
      void node.offsetWidth;
      node.style.animation = "";
    });
    state.cutinTimer = setTimeout(() => {
      onDone();
      setTimeout(() => hideCutin(), Math.round(durMs * 0.14));
    }, Math.round(durMs * 0.87));
  }

  function applyFeedback(fb, heroEl) {
    if (!fb) return;
    if (fb.shake) triggerShake(fb.shake === "lg");
    if (fb.hitEnemies && fb.hitEnemies.length) {
      bumpCombo(fb.comboAdd || 1);
      fb.hitEnemies.forEach((id) => {
        const u = slotEl(id);
        if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
        if (fb.dmgText) addPop(id, fb.dmgText, fb.dmgCls || "crit");
        if (fb.enemyTag) setTag(id, fb.enemyTag, fb.enemyTagCls || "cc");
      });
    }
    if (fb.buffAllies && fb.buffAllies.length) {
      fb.buffAllies.forEach((id) => {
        const u = slotEl(id);
        if (u) {
          u.classList.add(fb.shield ? "shield-glow" : "invul-glow");
          if (fb.heal) {
            const bar = u.querySelector(".u-hp i");
            if (bar) bar.style.width = "100%";
          }
          if (fb.shield) {
            const sh = u.querySelector(".u-sh");
            if (sh) sh.style.width = "38%";
          }
        }
        if (fb.allyPop) addPop(id, fb.allyPop, fb.heal ? "heal" : "gold");
        if (fb.allyTag) setTag(id, fb.allyTag, fb.allyTagCls || (fb.heal ? "heal" : "buff"));
      });
    }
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
      const heroEl = slotEl("hero");
      if (heroEl) heroEl.classList.add("cast-pop");
      startCanvasLoop(v, sk, skillId, heroEl);
    };

    if (skillId === "ult" && state.cutin) {
      bannerEl.classList.add("hidden");
      state.playing = true;
      runUltCutin(startFx);
    } else {
      startFx();
    }
  }

  function startCanvasLoop(v, sk, skillId, heroEl) {
    const t0 = performance.now();
    const dur = sk.duration / state.speed;
    const events = (sk.events || []).map((ev) => ({ ...ev, done: false }));
    state.playing = true;

    function loop(now) {
      const t = clamp01((now - t0) / dur);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const painter = v.createPainter(ctx, canvas.width, canvas.height);
      v.RENDERERS[skillId](painter, canvas.width, canvas.height, t, { soloSprite: false });

      events.forEach((ev) => {
        if (!ev.done && t >= ev.at) {
          ev.done = true;
          applyFeedback(ev, heroEl);
        }
      });

      if (t < 1) {
        state.raf = requestAnimationFrame(loop);
      } else {
        state.playing = false;
        if (heroEl) heroEl.classList.remove("cast-pop");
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
    sheetMeta.textContent = `${sk.size}×${sk.size}px · 가로 ${sk.frames}컷 · PRO 엔진 v2`;
    sheetStrip.innerHTML = "";
    frameCaption.textContent = `각 프레임을 클릭하면 무대에서 해당 컷의 정지 화면과 동작 설명을 자세히 볼 수 있습니다.`;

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
      a.download = `${charId}_${v.id}_${sk.id}_${sk.size}x${sk.size}_${sk.frames}f.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`[${charInfo.name} · ${v.short}] 스프라이트 시트 PNG 저장됨`);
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
        <div class="p-effect"><b>개편 스킬 (다단히트·콤보):</b> ${sk.effect}</div>
        <p class="p-intent">${sk.intent}</p>
        <ul class="frame-list">${sk.frameDescs.map((d) => `<li>${d}</li>`).join("")}</ul>
        <div class="prompt-block">
          <div class="prompt-head">
            <span class="p-label">영문 도트 스프라이트 시트 자유 프롬프트</span>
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

  document.addEventListener("click", (e) => {
    const verBtn = e.target.closest(".ver-btn");
    if (verBtn) { state.playQueue = []; playSkill(state.skill, verBtn.dataset.ver); return; }
    const skBtn = e.target.closest(".sk-btn");
    if (skBtn) { state.playQueue = []; playSkill(skBtn.dataset.skill, state.version); return; }
    const jumpBtn = e.target.closest("[data-play-jump]");
    if (jumpBtn) { state.playQueue = []; stageFrame.scrollIntoView({ behavior: "smooth", block: "center" }); playSkill(jumpBtn.dataset.playJump, state.version); return; }
    const spBtn = e.target.closest(".sp-btn");
    if (spBtn) { state.speed = parseFloat(spBtn.dataset.sp) || 1; document.querySelectorAll(".sp-btn").forEach((b) => b.classList.toggle("active", b === spBtn)); playSkill(state.skill, state.version); return; }
    const copyEl = e.target.closest("[data-copy]");
    if (copyEl) { copyText(copyEl.dataset.copy, copyEl.dataset.label); return; }
    const cpPrompt = e.target.closest("[data-copy-prompt]");
    if (cpPrompt) {
      const [id, lang] = cpPrompt.dataset.copyPrompt.split(":");
      const sk = curVer().SKILLS[id];
      if (!sk) return;
      copyText(lang === "en" ? sk.promptEn : sk.promptKo, `[${charInfo.name} · ${curVer().short}] ${sk.name} ${lang === "en" ? "영문" : "한글"} 프롬프트`);
    }
  });

  $("btn-play").addEventListener("click", () => { state.playQueue = []; playSkill(state.skill, state.version); });
  $("btn-showcase").addEventListener("click", () => {
    state.loop = false; $("btn-loop").textContent = "🔁 반복: OFF"; $("btn-loop").classList.remove("active");
    state.playQueue = [{ ver: state.version, skill: "skill1" }, { ver: state.version, skill: "skill2" }, { ver: state.version, skill: "ult" }];
    playSkill("basic", state.version);
  });
  $("btn-compare-ver").addEventListener("click", () => {
    state.loop = false; $("btn-loop").textContent = "🔁 반복: OFF"; $("btn-loop").classList.remove("active");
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
    state.mode = "battle"; stageFrame.classList.remove("solo-mode"); stageFrame.classList.add("battle-mode");
    $("mode-battle").classList.add("active"); $("mode-solo").classList.remove("active");
  });
  $("mode-solo").addEventListener("click", () => {
    state.mode = "solo"; stageFrame.classList.remove("battle-mode"); stageFrame.classList.add("solo-mode");
    $("mode-solo").classList.add("active"); $("mode-battle").classList.remove("active"); floatLayer.innerHTML = "";
  });
  $("btn-dl-sheet").addEventListener("click", downloadSpriteSheet);

  syncVersionUI();
  playSkill("ult", VERSION_ORDER[0]);
})();
