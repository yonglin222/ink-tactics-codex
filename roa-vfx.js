(function () {
  const VERSIONS = window.ROA_VFX_VERSIONS || {};
  const VERSION_ORDER = ["pro", "v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8", "v9", "v10", "v11", "v12"].filter((k) => VERSIONS[k]);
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
    version: "pro",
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

    Object.values(v.SKILLS).forEach((sk) => {
      const btn = document.querySelector(`.sk-btn[data-skill="${sk.id}"]`);
      if (!btn) return;
      const b = btn.querySelector("b");
      if (b) b.textContent = sk.name.replace(/[「」]/g, "");
      const sm = btn.querySelector("small");
      if (sm) sm.textContent = sk.effect;
    });
    const ciTitle = cutinEl && cutinEl.querySelector(".ci-title");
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
    if (!cutinEl || !state.cutin) {
      onDone();
      return;
    }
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
      const roaEl = slotEl("roa");
      if (roaEl) roaEl.classList.add("cast-pop");
      startCanvasLoop(v, sk, skillId, roaEl);
    };

    if (skillId === "ult" && state.cutin) {
      bannerEl.classList.add("hidden");
      state.playing = true;
      runUltCutin(startFx);
    } else {
      startFx();
    }
  }

  function startCanvasLoop(v, sk, skillId, roaEl) {
    const t0 = performance.now();
    const dur = sk.duration / state.speed;
    let step1 = false;
    let step2 = false;
    const hitTimes =
      v.id === "pro" ? [0.22, 0.35, 0.48, 0.62] :
      v.id === "v7" ? [0.32, 0.45, 0.58, 0.71] :
      v.id === "v8" ? [0.34, 0.47, 0.60, 0.73] :
      (v.id === "v5" || v.id === "v6") ? [0.24, 0.40, 0.56, 0.72] :
      [0.22, 0.38, 0.54, 0.70];
    const cannonHits = [
      { id: "ef0", at: hitTimes[0], dmg: "-1,280", done: false },
      { id: "eb2", at: hitTimes[1], dmg: "-1,410", done: false },
      { id: "ef1", at: hitTimes[2], dmg: "-1,360", done: false },
      { id: "eb1", at: hitTimes[3], dmg: "-1,740", crit: true, done: false },
    ];
    state.playing = true;

    function loop(now) {
      const t = clamp01((now - t0) / dur);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const painter = v.createPainter(ctx, canvas.width, canvas.height);
      v.RENDERERS[skillId](painter, canvas.width, canvas.height, t, { soloSprite: false });

      const isFreeKit = ["v9", "v10", "v11", "v12"].includes(v.id);

      if (skillId === "basic") {
        const bHit = v.id === "pro" ? 0.14 : 0.30;
        if (!step1 && t >= bHit) {
          step1 = true;
          const ef1 = slotEl("ef1");
          if (ef1) { ef1.classList.add("hit-flash"); setTimeout(() => ef1.classList.remove("hit-flash"), 210); }
          triggerShake(v.id === "pro");
          addPop("ef1", v.id === "v9" ? "-1,640 출혈!" : v.id === "v11" ? "-920 ×2!" : "-1,580", v.id === "pro" ? "crit" : "atk");
        }
        if (!step2 && t >= 0.46) {
          step2 = true;
          if (roaEl) {
            roaEl.classList.add("invul-glow");
            setTag("roa", "반격 1회", "counter");
            addPop("roa", v.id === "v12" ? "속도↑ · 반격 +1" : "반격 태세 +1", "gold");
          }
        }
      } else if (skillId === "skill1") {
        const s1Hit = v.id === "pro" ? 0.17 : 0.34;
        if (!step1 && t >= s1Hit) {
          step1 = true;
          triggerShake(true);
          if (v.id === "v9") {
            ["ef0", "ef1", "ef2"].forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 220); }
              setTag(id, "도발", "taunt");
              addPop(id, "-1,820 도발!", "crit");
            });
          } else if (v.id === "v10" || v.id === "v12") {
            ["af0", "roa", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
              const u = slotEl(id);
              if (u) u.classList.add("shield-glow");
              setTag(id, v.id === "v10" ? "회피+20%" : "속도+20", "def");
              addPop(id, v.id === "v10" ? "먹물 장막!" : "태풍 가속!", "buff");
            });
          } else {
            ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 220); }
              setTag(id, "도발", "taunt");
              addPop(id, "도발!", "gold");
            });
          }
        }
        if (!step2 && t >= 0.46) {
          step2 = true;
          if (roaEl) {
            roaEl.classList.add("shield-glow");
            setTag("roa", v.id === "v11" ? "금화 보호막" : "방어 +25%", "def");
            addPop("roa", v.id === "v11" ? "불사 금화 갑옷!" : "방어 강화!", "buff");
          }
        }
      } else if (skillId === "skill2") {
        if (isFreeKit) {
          const hitAt = v.id === "v9" ? 0.56 : v.id === "v10" ? 0.34 : v.id === "v11" ? 0.38 : 0.48;
          if (!step1 && t >= hitAt) {
            step1 = true;
            triggerShake(true);
            const list = v.id === "v10" ? ["ef1", "eb1"] : ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"];
            list.forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 240); }
              const popTxt = v.id === "v9" ? "-1,860 방깎!" : v.id === "v10" ? "-2,480 속박!" : v.id === "v11" ? "-1,950 공깎!" : "-2,140 감전!";
              addPop(id, popTxt, "crit");
              if (v.id === "v10") setTag(id, "속박", "taunt");
            });
          }
        } else {
          cannonHits.forEach((h) => {
            if (!h.done && t >= h.at) {
              h.done = true;
              const u = slotEl(h.id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 200); }
              triggerShake(!!h.crit);
              addPop(h.id, h.dmg, h.crit ? "crit" : "atk");
            }
          });
        }
      } else if (skillId === "ult") {
        const hitT = v.id === "pro" ? 0.26 : v.id === "v1" ? 0.22 : v.id === "v9" ? 0.43 : v.id === "v11" ? 0.41 : v.id === "v10" ? 0.25 : 0.32;
        if (!step1 && t >= hitT) {
          step1 = true;
          triggerShake(true);
          if (isFreeKit) {
            ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"].forEach((id) => {
              const u = slotEl(id);
              if (u) { u.classList.add("hit-flash"); setTimeout(() => u.classList.remove("hit-flash"), 260); }
              const uDmg = v.id === "v9" ? "-3,120 출혈!" : v.id === "v10" ? "-2,940 속박!" : v.id === "v11" ? "-2,680 역전!" : "-2,890 감전!";
              addPop(id, uDmg, "crit");
            });
          }
          if (roaEl) {
            roaEl.classList.add("invul-glow");
            setTag("roa", "반격 3회", "counter");
            addPop("roa", "반격 3회 각성!", "gold");
          }
        }
        if (!step2 && t >= 0.52) {
          step2 = true;
          ["af0", "roa", "af2", "ab0", "ab1", "ab2"].forEach((id) => {
            const u = slotEl(id);
            if (u) u.classList.add("shield-glow");
            setTag(id, v.id === "v12" ? "속도+30" : v.id === "v11" ? "회복+버프" : "공·방+15%", "buff");
            if (id !== "roa") addPop(id, v.id === "v11" ? "시간 역전 회복!" : v.id === "v12" ? "태풍 가속!" : "공·방 +15%", "gold");
          });
        }
      }

      if (t < 1) {
        state.raf = requestAnimationFrame(loop);
      } else {
        state.playing = false;
        if (roaEl) roaEl.classList.remove("cast-pop");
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
    sheetMeta.textContent = `${sk.size}×${sk.size}px · 가로 ${sk.frames}컷 · 자유 팔레트`;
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
      a.download = `roa_${v.id}_${sk.id}_${sk.size}x${sk.size}_${sk.frames}f.png`;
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
    const targetSkill = state.skill;
    const batch = ["v9", "v10", "v11", "v12"].filter((k) => VERSIONS[k]);
    if (!batch.length) return;
    state.playQueue = batch.slice(1).map((ver) => ({ ver, skill: targetSkill }));
    playSkill(targetSkill, batch[0]);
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

  syncVersionUI();
  playSkill("ult", "pro");
})();
