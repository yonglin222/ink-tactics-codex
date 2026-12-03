(function () {
  const chars = window.CHARACTERS || [];
  const decks = window.DECK_LIST || [];
  const deckMap = Object.fromEntries(decks.map((d) => [d.id, d]));

  const JOBS = ["전체", "광휘", "연옥", "낙원", "여명", "월영", "침식", "공명", "몽환", "왜곡", "윤회"];
  const ATTRS = ["전체", "신화", "서사", "금서", "동화", "비극", "희극"];
  const VFX_STUDIO_MAP = {
    sera: "vfx.html?c=sera",
    roa: "vfx.html?c=roa",
    rize: "vfx.html?c=rize",
    ria: "vfx.html?c=ria",
    rumi: "vfx.html?c=rumi",
    yeonhwa: "vfx.html?c=yeonhwa",
    rin: "vfx.html?c=rin",
    sea: "vfx.html?c=sea",
    yuna: "vfx.html?c=yuna",
    karin: "vfx.html?c=karin",
    sora: "vfx.html?c=sora",
    eve: "vfx.html?c=eve",
    hana: "vfx.html?c=hana",
    miyu: "vfx.html?c=miyu",
    mari: "vfx.html?c=mari",
    jiwoo: "vfx.html?c=jiwoo",
    noah: "vfx.html?c=noah",
    harin: "vfx.html?c=harin",
    haru: "vfx.html?c=haru",
    doa: "vfx.html?c=doa",
  };

  const state = {
    query: "",
    job: "전체",
    attr: "전체",
    deck: "전체",
    modalIndex: -1,
  };

  const $ = (id) => document.getElementById(id);
  const gridEl = $("char-grid");
  const searchInput = $("search-input");
  const searchClear = $("search-clear");
  const countEl = $("result-count");
  const resetBtn = $("reset-filters");
  const overviewBtn = $("toggle-overview");
  const overviewPanel = $("overview-panel");
  const modal = $("detail-modal");
  const modalBody = $("modal-body");
  const modalCounter = $("modal-counter");
  const toastEl = $("toast");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 1800);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`${label || text} 복사됨`));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`${label || text} 복사됨`);
    }
  }

  function fullImgOf(c) {
    return c.img.replace(/^img\//, "img/full/");
  }

  function triggerBlobDownload(blob, filename, label) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`${label} 다운로드 시작`);
  }

  async function downloadIllustration(id, asPng = false) {
    const c = chars.find((x) => x.id === id);
    if (!c) return;
    const noStr = String(c.no).padStart(2, "0");
    const src = fullImgOf(c);
    const ext = src.split(".").pop() || "webp";
    const baseName = `${noStr}_${c.name}_${c.id}`;
    try {
      if (!asPng) {
        const res = await fetch(src);
        if (!res.ok) throw new Error("fetch failed");
        const blob = await res.blob();
        triggerBlobDownload(blob, `${baseName}.${ext}`, `${c.name} 원본 일러스트`);
        return;
      }
      // PNG 변환 다운로드
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = src;
      });
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      cv.getContext("2d").drawImage(img, 0, 0);
      cv.toBlob((blob) => {
        if (blob) triggerBlobDownload(blob, `${baseName}.png`, `${c.name} PNG 일러스트`);
        else showToast("PNG 변환에 실패했습니다");
      }, "image/png");
    } catch (_) {
      // 폴백: 직접 링크 다운로드
      const a = document.createElement("a");
      a.href = src;
      a.download = `${baseName}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`${c.name} 일러스트 다운로드`);
    }
  }

  function renderChips() {
    $("job-chips").innerHTML = JOBS.map(
      (j) => `<button class="chip ${state.job === j ? "active" : ""}" data-type="job" data-val="${j}">${j}</button>`
    ).join("");

    $("attr-chips").innerHTML = ATTRS.map(
      (a) => `<button class="chip ${state.attr === a ? "active" : ""}" data-type="attr" data-val="${a}">${a}</button>`
    ).join("");

    const deckOptions = [{ id: "전체", name: "전체" }, ...decks];
    $("deck-chips").innerHTML = deckOptions
      .map(
        (d) => `<button class="chip ${state.deck === d.id ? "active" : ""}" data-type="deck" data-val="${d.id}">${d.name}</button>`
      )
      .join("");
  }

  function renderOverview() {
    const el = $("deck-overview");
    if (!el) return;
    el.innerHTML = decks
      .map(
        (d) => `
      <div class="ov-card" data-deck-jump="${d.id}">
        <div class="ov-title"><span class="ov-dot" style="background:${d.color}"></span>${d.name}</div>
        <div class="ov-desc">${d.desc}</div>
      </div>`
      )
      .join("");
  }

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    return chars.filter((c) => {
      if (state.job !== "전체" && c.job !== state.job) return false;
      if (state.attr !== "전체" && c.attr !== state.attr) return false;
      if (state.deck !== "전체" && !c.decks.includes(state.deck)) return false;
      if (!q) return true;
      const hay = [
        c.name, c.id, c.concept, c.tagline, c.job, c.role, c.attr, c.deckRole,
        c.visual, c.personality,
        ...Object.values(c.skills), ...c.passives, ...c.weapons,
        ...c.decks.map((id) => (deckMap[id] ? deckMap[id].name : "")),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function renderGrid() {
    const list = getFiltered();
    const isFiltered = state.query || state.job !== "전체" || state.attr !== "전체" || state.deck !== "전체";
    countEl.textContent = isFiltered ? `검색 결과 ${list.length}명 / 전체 ${chars.length}명` : `전체 ${chars.length}명 (10직업 × 2명)`;
    resetBtn.classList.toggle("hidden", !isFiltered);

    if (!list.length) {
      gridEl.innerHTML = `<div class="empty-state">조건에 맞는 캐릭터가 없습니다. 필터를 초기화해 보세요.</div>`;
      return;
    }

    gridEl.innerHTML = list
      .map((c) => {
        const noStr = String(c.no).padStart(2, "0");
        const swatches = c.colors
          .slice(0, 3)
          .map((cl) => `<span class="swatch-dot" style="background:${cl.hex}" title="${cl.name}"></span>`)
          .join("");
        const deckBadges = c.decks.length
          ? c.decks.map((id) => `<span class="mini-tag">${deckMap[id]?.name || id}</span>`).join("")
          : `<span class="mini-tag">범용 힐러</span>`;
        const warnBadge = c.note && c.note.includes("⚠️") ? `<span class="mini-tag warn">확인 필요</span>` : "";
        const vfxUrl = VFX_STUDIO_MAP[c.id];
        const vfxBtn = vfxUrl
          ? `<a class="card-vfx-btn" href="${vfxUrl}" title="${c.name} 도트 스킬 이펙트 라이브 시연">✨ VFX</a>`
          : "";

        return `
        <article class="char-card" data-id="${c.id}" tabindex="0">
          <div class="card-art-wrap">
            <img class="card-art" src="${c.img}" alt="${c.name}" loading="lazy" />
            <div class="card-art-grad"></div>
            <span class="card-no">#${noStr}</span>
            <span class="card-attr-badge attr-${c.attr}">${c.attr}</span>
            <div class="card-art-bottom">
              <div>
                <div class="card-name">${c.name}</div>
                <div class="card-job">${c.job} · ${c.role}</div>
              </div>
              <div class="card-swatches">${swatches}</div>
            </div>
          </div>
          <div class="card-body">
            <div class="card-concept">${c.concept}</div>
            <div class="card-tagline">"${c.tagline}"</div>
            <div class="card-tags">${deckBadges}${warnBadge}<span class="card-actions-right">${vfxBtn}<button class="card-dl-btn" type="button" data-dl="${c.id}" title="${c.name} 원본 일러스트 다운로드">⬇ 저장</button></span></div>
          </div>
        </article>`;
      })
      .join("");
  }

  function openModalById(id, pushHash = true) {
    const idx = chars.findIndex((c) => c.id === id);
    if (idx < 0) return;
    state.modalIndex = idx;
    const c = chars[idx];
    const noStr = String(c.no).padStart(2, "0");
    modalCounter.textContent = `${noStr} / ${chars.length}`;

    const colorPills = c.colors
      .map(
        (cl) => `
      <button class="color-pill" type="button" data-copy="${cl.hex}" data-label="${cl.name} (${cl.hex})">
        <span class="color-dot" style="background:${cl.hex}"></span>
        <span>${cl.name}</span>
        <span style="opacity:.65">${cl.hex}</span>
      </button>`
      )
      .join("");

    const summonRow = c.summon
      ? `<div class="skill-row"><span class="sk-badge sk-sum">소환물</span><div class="sk-desc">${c.summon}</div></div>`
      : "";

    const passiveRows = c.passives
      .map((p, i) => `<div class="skill-row"><span class="sk-badge sk-pas">패시브 ${i + 1}</span><div class="sk-desc">${p}</div></div>`)
      .join("");

    const weaponLis = c.weapons.map((w) => `<li>${w}</li>`).join("");
    const noteHtml = c.note ? `<div class="sec-note">${c.note}</div>` : "";
    const vfxUrl = VFX_STUDIO_MAP[c.id];
    const vfxModalBtn = vfxUrl
      ? `<a class="btn-vfx-live" href="${vfxUrl}">✨ ${c.name} 도트 스킬 이펙트 라이브 시연 →</a>`
      : "";

    modalBody.innerHTML = `
      <div class="detail-hero">
        <div class="detail-art-box">
          <img src="${fullImgOf(c)}" alt="${c.name}" />
          <div class="detail-img-id">대표 일러스트: ${c.imgId}</div>
          <div class="detail-dl-row">
            <button class="btn-dl-primary" type="button" data-dl="${c.id}">⬇ 일러스트 다운로드</button>
            <button class="btn-dl-sub" type="button" data-dl-png="${c.id}" title="PNG 파일로 변환 저장">PNG</button>
          </div>
          ${vfxModalBtn}
        </div>
        <div>
          <div class="detail-head-meta">
            <span class="card-attr-badge attr-${c.attr}" style="position:static">${c.attr}</span>
            <span class="mini-tag">${c.job} (${c.role})</span>
          </div>
          <h2 id="modal-title" class="detail-name">#${noStr} ${c.name}</h2>
          <div class="detail-concept">${c.concept} · "${c.tagline}"</div>

          <div class="meta-grid">
            <div class="meta-item"><span class="meta-k">약점 속성 (v1.15)</span><span class="meta-v">${c.weaknesses.join(" · ")}</span></div>
            <div class="meta-item"><span class="meta-k">궁극기 에너지</span><span class="meta-v">${c.ultEnergy}</span></div>
            <div class="meta-item" style="grid-column:1/-1"><span class="meta-k">소속 덱 역할 (v1.16)</span><span class="meta-v">${c.deckRole}</span></div>
          </div>

          <div style="margin-bottom:6px;font-size:11px;color:var(--text-muted);font-weight:700">시그니처 컬러 (클릭하면 HEX 복사)</div>
          <div class="color-row">${colorPills}</div>
        </div>
      </div>

      <section class="sec-card">
        <h3 class="sec-title">🎨 대표 일러스트 외형 &amp; 성격</h3>
        <p class="sec-text"><b>외형:</b> ${c.visual}</p>
        <p class="sec-text" style="margin-top:6px"><b>성격:</b> ${c.personality}</p>
        ${noteHtml}
      </section>

      <section class="sec-card">
        <h3 class="sec-title">⚔ v1.16 전투 키트</h3>
        <div class="skill-list">
          ${summonRow}
          <div class="skill-row"><span class="sk-badge sk-basic">기본공격</span><div class="sk-desc">${c.skills.basic}</div></div>
          <div class="skill-row"><span class="sk-badge sk-s1">스킬 1</span><div class="sk-desc">${c.skills.skill1}</div></div>
          <div class="skill-row"><span class="sk-badge sk-s2">스킬 2</span><div class="sk-desc">${c.skills.skill2}</div></div>
          <div class="skill-row"><span class="sk-badge sk-ult">궁극기</span><div class="sk-desc">${c.skills.ult}</div></div>
          ${passiveRows}
        </div>
      </section>

      <section class="sec-card">
        <h3 class="sec-title">🗡 전용무기 3종 &amp; 서포터 효과</h3>
        <ul class="sub-list">
          ${weaponLis}
          <li><b>서포터 편성 효과:</b> ${c.supporter}</li>
        </ul>
      </section>

      <section class="sec-card">
        <h3 class="sec-title">💬 대표 대사 &amp; 짝꿍 상호작용</h3>
        <div class="quote-grid">
          <div class="quote-item"><span class="quote-label">로비 인사</span>"${c.lines.lobby}"</div>
          <div class="quote-item"><span class="quote-label">전투 시작</span>"${c.lines.start}"</div>
          <div class="quote-item"><span class="quote-label">궁극기 외침</span>"${c.lines.ult}"</div>
          <div class="quote-item"><span class="quote-label">전투 승리</span>"${c.lines.win}"</div>
          <div class="quote-item" style="grid-column:1/-1"><span class="quote-label">팀 상호작용 짝꿍</span>${c.lines.pair}</div>
        </div>
      </section>
    `;

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    modalBody.scrollTop = 0;
    if (pushHash) history.replaceState(null, "", `#${c.id}`);
  }

  function closeModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
    state.modalIndex = -1;
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  }

  function stepModal(delta) {
    if (state.modalIndex < 0) return;
    const nextIdx = (state.modalIndex + delta + chars.length) % chars.length;
    openModalById(chars[nextIdx].id);
  }

  // 이벤트 바인딩
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (chip) {
      const { type, val } = chip.dataset;
      state[type] = val;
      renderChips();
      renderGrid();
      return;
    }

    const deckJump = e.target.closest("[data-deck-jump]");
    if (deckJump) {
      state.deck = deckJump.dataset.deckJump;
      renderChips();
      renderGrid();
      overviewPanel.classList.add("hidden");
      overviewBtn.classList.remove("active");
      return;
    }

    const dlBtn = e.target.closest("[data-dl]");
    if (dlBtn) {
      e.stopPropagation();
      downloadIllustration(dlBtn.dataset.dl, false);
      return;
    }

    const dlPngBtn = e.target.closest("[data-dl-png]");
    if (dlPngBtn) {
      e.stopPropagation();
      downloadIllustration(dlPngBtn.dataset.dlPng, true);
      return;
    }

    if (e.target.closest("a")) return;

    const card = e.target.closest(".char-card");
    if (card) {
      openModalById(card.dataset.id);
      return;
    }

    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      copyText(copyBtn.dataset.copy, copyBtn.dataset.label);
      return;
    }
  });

  gridEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      if (e.target.closest("button")) return;
      if (e.target.closest("a")) return;

    const card = e.target.closest(".char-card");
      if (card) {
        e.preventDefault();
        openModalById(card.dataset.id);
      }
    }
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    searchClear.classList.toggle("hidden", !state.query);
    renderGrid();
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    searchClear.classList.add("hidden");
    renderGrid();
    searchInput.focus();
  });

  resetBtn.addEventListener("click", () => {
    state.query = "";
    state.job = "전체";
    state.attr = "전체";
    state.deck = "전체";
    searchInput.value = "";
    searchClear.classList.add("hidden");
    renderChips();
    renderGrid();
  });

  overviewBtn.addEventListener("click", () => {
    const isHidden = overviewPanel.classList.toggle("hidden");
    overviewBtn.classList.toggle("active", !isHidden);
  });

  $("close-modal").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", closeModal);
  $("prev-char").addEventListener("click", () => stepModal(-1));
  $("next-char").addEventListener("click", () => stepModal(1));

  document.addEventListener("keydown", (e) => {
    if (modal.classList.contains("hidden")) return;
    if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowLeft") stepModal(-1);
    else if (e.key === "ArrowRight") stepModal(1);
  });

  // 초기 렌더 + 해시 딥링크(#sera 등) 지원
  renderChips();
  renderOverview();
  renderGrid();
  if (location.hash) {
    const id = location.hash.slice(1);
    if (chars.some((c) => c.id === id)) openModalById(id, false);
  }
})();
