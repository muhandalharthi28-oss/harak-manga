/* =========================================================================
   مانجا حَرَك — منطق التطبيق وإدارة الحالة وقارئ المانجا التفاعلي
   ========================================================================= */

(function () {
  const { GENRES, MANGA_LIBRARY, makeCoverSVG, searchMangaDex } = window.HARAK_DATA;

  const STORAGE_KEY = "harak_manga_state_v1";
  const defaultState = {
    theme: "dark",
    readerMode: "webtoon",
    readerCanvas: "dark",
    dimmer: 0,
    savedIds: ["desert-blade"],
    offlineChapters: { "desert-blade": [1] },
    progress: {}, // { [mangaId]: { chapter: number, page: number, updatedAt: number } }
    readChapters: {}, // { [mangaId]: [1, 2, ...] }
    reactions: {}, // { [`${mangaId}-${ch}`]: emoji }
    streak: 1
  };

  let state = loadState();
  let activeTab = "home";
  let homeGenre = "all";
  let discoverSort = "rating";
  let libraryFilter = "saved";
  let openMangaId = null;
  let readerCtx = { mangaId: null, chapterNum: 1, pageIndex: 0 };
  let deferredInstallPrompt = null;
  let pageObserver = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultState, ...JSON.parse(raw) } : structuredClone(defaultState);
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function getManga(id) {
    return MANGA_LIBRARY.find((m) => m.id === id);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = state.theme === "dark" ? "#0F0F12" : "#FAF8F5";
    syncSegmented("#appThemeSeg", "data-theme", state.theme);
    syncSegmented("#defaultModeSeg", "data-mode", state.readerMode);
  }

  function syncSegmented(selector, attr, val) {
    document.querySelectorAll(`${selector} button`).forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute(attr) === val);
    });
  }

  /* Navigation */
  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${tab}`).classList.add("active");
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    if (tab === "library") renderLibrary();
    if (tab === "profile") renderProfile();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* Cards renderer */
  function renderMangaCard(m) {
    const saved = state.savedIds.includes(m.id);
    return `
      <article class="manga-card" data-open-manga="${m.id}">
        <div class="manga-cover-wrap">
          ${makeCoverSVG(m.id)}
          <span class="card-badge">★ ${m.rating}</span>
          ${saved ? `<span class="card-saved-dot" title="في مكتبتي">♥</span>` : ""}
          <span class="card-ch-badge">${m.chapters.length} فصول</span>
        </div>
        <h3>${m.title}</h3>
        <div class="card-sub">
          <span>${m.tags[0]}</span>
          <span>${m.status}</span>
        </div>
      </article>
    `;
  }

  /* Home View */
  function renderHero() {
    const hero = MANGA_LIBRARY[0];
    const saved = state.savedIds.includes(hero.id);
    const prog = state.progress[hero.id];
    const readLabel = prog ? `أكمل الفصل ${prog.chapter}` : "اقرأ الفصل 1";
    document.getElementById("heroContainer").innerHTML = `
      <div class="hero-card">
        <div class="hero-backdrop">${makeCoverSVG(hero.id)}</div>
        <div class="hero-info">
          <div>
            <div class="hero-meta">★ ${hero.rating} • ${hero.tags.join(" / ")}</div>
            <h2 class="hero-title">${hero.title}</h2>
            <p class="hero-desc">${hero.synopsis}</p>
          </div>
          <div class="hero-actions">
            <button class="btn-primary" data-quick-read="${hero.id}">${readLabel}</button>
            <button class="btn-ghost" data-toggle-save="${hero.id}">${saved ? "في مكتبتي ✓" : "+ مكتبتي"}</button>
          </div>
        </div>
        <div class="hero-cover" data-open-manga="${hero.id}" style="cursor:pointer">${makeCoverSVG(hero.id)}</div>
      </div>
    `;
  }

  function renderContinue() {
    const entries = Object.entries(state.progress).sort((a, b) => b[1].updatedAt - a[1].updatedAt);
    const sec = document.getElementById("continueSection");
    if (!entries.length) {
      sec.style.display = "none";
      return;
    }
    sec.style.display = "block";
    document.getElementById("continueList").innerHTML = entries
      .slice(0, 3)
      .map(([id, p]) => {
        const m = getManga(id);
        if (!m) return "";
        const ch = m.chapters.find((c) => c.number === p.chapter) || m.chapters[0];
        const pct = Math.min(100, Math.round(((p.page + 1) / ch.pagesCount) * 100));
        return `
          <div class="continue-card" data-resume="${m.id}:${ch.number}:${p.page}">
            <div class="continue-thumb">${makeCoverSVG(m.id)}</div>
            <div class="continue-body">
              <strong>${m.title}</strong>
              <span>الفصل ${ch.number}: ${ch.title} • ص ${p.page + 1}/${ch.pagesCount}</span>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>
            <span class="resume-pill">أكمل</span>
          </div>
        `;
      })
      .join("");
  }

  function renderHomeGenres() {
    document.getElementById("homeGenreChips").innerHTML = GENRES.map(
      (g) => `<button class="chip ${homeGenre === g.id ? "active" : ""}" data-genre="${g.id}">${g.label}</button>`
    ).join("");
  }

  function renderHomeGrid() {
    const list = homeGenre === "all" ? MANGA_LIBRARY : MANGA_LIBRARY.filter((m) => m.genre === homeGenre);
    document.getElementById("homeGridTitle").textContent =
      homeGenre === "all" ? "مختارات حَرَك" : GENRES.find((g) => g.id === homeGenre)?.label || "القائمة";
    document.getElementById("homeGridCount").textContent = `${list.length} أعمال`;
    document.getElementById("homeGrid").innerHTML = list.map(renderMangaCard).join("");
  }

  /* Discover View */
  function renderDiscoverGrid() {
    const q = document.getElementById("searchInput").value.trim().toLowerCase();
    let list = MANGA_LIBRARY.filter(
      (m) =>
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.enTitle.toLowerCase().includes(q) ||
        m.author.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
    );
    if (discoverSort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (discoverSort === "chapters") list.sort((a, b) => b.chapters.length - a.chapters.length);
    else list.sort((a, b) => a.title.localeCompare(b.title, "ar"));

    const grid = document.getElementById("discoverGrid");
    grid.innerHTML = list.length
      ? list.map(renderMangaCard).join("")
      : `<div class="empty-state" style="grid-column:1/-1"><strong>ما لقينا نتائج مطابقة</strong>جرّب كلمة ثانية أو افتح وضع MangaDex أونلاين.</div>`;
  }

  async function runOnlineSearch() {
    const out = document.getElementById("onlineResults");
    const q = document.getElementById("searchInput").value.trim() || "naruto";
    out.innerHTML = `<div class="empty-state"><strong>جاري البحث في MangaDex...</strong>لحظة وتطلع النتائج</div>`;
    try {
      const items = await searchMangaDex(q);
      if (!items.length) {
        out.innerHTML = `<div class="empty-state"><strong>لا توجد نتائج لـ "${q}"</strong></div>`;
        return;
      }
      out.innerHTML = items
        .map(
          (item) => `
        <a class="online-card" href="${item.url}" target="_blank" rel="noopener noreferrer">
          ${item.coverUrl ? `<img src="${item.coverUrl}" alt="${item.title}" loading="lazy"/>` : `<div style="width:60px;height:84px;border-radius:9px;background:var(--surface)"></div>`}
          <div style="flex:1;min-width:0">
            <strong style="display:block;font-size:14px;font-weight:800">${item.title}</strong>
            <span style="font-size:11.5px;color:var(--accent);font-weight:700">${item.status} • ${item.year}</span>
            <p style="margin:4px 0 0;font-size:12px;color:var(--text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${item.desc}</p>
          </div>
        </a>
      `
        )
        .join("");
    } catch {
      out.innerHTML = `
        <div class="empty-state">
          <strong>تعذّر الاتصال بـ MangaDex الآن</strong>
          هذي الميزة تشتغل مباشرة لما تفتح التطبيق بالإنترنت على تلفونك. حالياً تقدر تقرأ كل فصول مكتبة حَرَك أوفلاين!
        </div>
      `;
    }
  }

  /* Library View */
  function renderLibrary() {
    document.querySelectorAll("#libraryFilterChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.lib === libraryFilter);
    });
    const el = document.getElementById("libraryContent");
    if (libraryFilter === "saved") {
      const list = MANGA_LIBRARY.filter((m) => state.savedIds.includes(m.id));
      el.innerHTML = list.length
        ? `<div class="manga-grid">${list.map(renderMangaCard).join("")}</div>`
        : `<div class="empty-state"><strong>مكتبتك فاضية حالياً</strong>اضغط زر الحفظ على أي مانجا عشان ترجع لها بسرعة.</div>`;
    } else if (libraryFilter === "reading") {
      const ids = Object.keys(state.progress);
      el.innerHTML = ids.length
        ? ids
            .map((id) => {
              const m = getManga(id);
              const p = state.progress[id];
              if (!m || !p) return "";
              const ch = m.chapters.find((c) => c.number === p.chapter) || m.chapters[0];
              const pct = Math.round(((p.page + 1) / ch.pagesCount) * 100);
              return `
              <div class="continue-card" data-resume="${m.id}:${ch.number}:${p.page}">
                <div class="continue-thumb">${makeCoverSVG(m.id)}</div>
                <div class="continue-body">
                  <strong>${m.title}</strong>
                  <span>الفصل ${ch.number} • صفحة ${p.page + 1}/${ch.pagesCount}</span>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                </div>
                <span class="resume-pill">أكمل</span>
              </div>`;
            })
            .join("")
        : `<div class="empty-state"><strong>لسه ما بدأت تقرأ</strong>افتح أي فصل وبنحفظ مكانك تلقائياً.</div>`;
    } else {
      const rows = [];
      for (const [id, chs] of Object.entries(state.offlineChapters)) {
        const m = getManga(id);
        if (!m || !chs.length) continue;
        chs.forEach((n) => {
          const ch = m.chapters.find((c) => c.number === n);
          if (!ch) return;
          rows.push(`
            <div class="continue-card" data-resume="${m.id}:${ch.number}:0">
              <div class="continue-thumb">${makeCoverSVG(m.id)}</div>
              <div class="continue-body">
                <strong>${m.title}</strong>
                <span>الفصل ${ch.number}: ${ch.title} • جاهز بدون نت</span>
              </div>
              <span class="resume-pill" style="background:hsla(142 71% 45% / .16);color:hsl(142 71% 45%)">محمّل ✓</span>
            </div>
          `);
        });
      }
      el.innerHTML = rows.length
        ? rows.join("")
        : `<div class="empty-state"><strong>ما حمّلت أي فصل بعد</strong>اضغط أيقونة التنزيل بجانب أي فصل لحفظه أوفلاين.</div>`;
    }
  }

  /* Profile View */
  function renderProfile() {
    const totalRead = Object.values(state.readChapters).reduce((acc, arr) => acc + arr.length, 0);
    document.getElementById("statChapters").textContent = totalRead;
    document.getElementById("statSaved").textContent = state.savedIds.length;
    document.getElementById("statStreak").textContent = state.streak;
    applyTheme();
  }

  /* Detail Sheet */
  function openDetail(id) {
    const m = getManga(id);
    if (!m) return;
    openMangaId = id;
    const saved = state.savedIds.includes(id);
    const prog = state.progress[id];
    const readArr = state.readChapters[id] || [];
    const offlineArr = state.offlineChapters[id] || [];
    const ctaText = prog ? `أكمل الفصل ${prog.chapter} (ص ${prog.page + 1})` : "ابدأ القراءة — الفصل 1";
    const startCh = prog ? prog.chapter : 1;
    const startPg = prog ? prog.page : 0;

    document.getElementById("detailContent").innerHTML = `
      <div class="detail-hero">
        <div class="detail-bg">${makeCoverSVG(m.id)}</div>
        <div class="detail-topbar">
          <button id="detailCloseBtn" class="icon-btn" aria-label="رجوع">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button class="icon-btn" data-toggle-save="${m.id}" aria-label="حفظ في مكتبتي">
            <span style="font-size:18px;color:${saved ? "var(--accent)" : "inherit"}">${saved ? "♥" : "♡"}</span>
          </button>
        </div>
        <div class="detail-header">
          <div class="detail-cover">${makeCoverSVG(m.id)}</div>
          <div>
            <h2 class="detail-title">${m.title}</h2>
            <div class="detail-en">${m.enTitle} • ${m.author}</div>
            <div class="tag-row">${m.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
            <div class="detail-stats">
              <span>★ ${m.rating}</span>
              <span>${m.views} مشاهدة</span>
              <span>${m.status}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="detail-body">
        <div class="detail-cta">
          <button class="btn-primary" data-resume="${m.id}:${startCh}:${startPg}">${ctaText}</button>
          <button class="btn-ghost subtle" data-toggle-save="${m.id}">${saved ? "محفوظة ✓" : "حفظ"}</button>
        </div>
        <p class="synopsis">${m.synopsis}</p>
        <div class="section-head" style="margin-top:6px">
          <h2>الفصول (${m.chapters.length})</h2>
        </div>
        <div class="chapter-list">
          ${m.chapters
            .slice()
            .reverse()
            .map((ch) => {
              const isRead = readArr.includes(ch.number);
              const isOffline = offlineArr.includes(ch.number);
              return `
              <div class="chapter-row ${isRead ? "read" : ""}">
                <button class="chapter-main" data-resume="${m.id}:${ch.number}:0">
                  <strong>الفصل ${ch.number}: ${ch.title} ${isRead ? "✓" : ""}</strong>
                  <span>${ch.pagesCount} صفحات • ${ch.date}</span>
                </button>
                <button class="dl-btn ${isOffline ? "saved" : ""}" data-dl="${m.id}:${ch.number}" aria-label="حفظ أوفلاين">
                  ${isOffline ? "✓" : "↓"}
                </button>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>
    `;
    document.getElementById("detailSheet").classList.add("open");
    document.getElementById("detailSheet").scrollTop = 0;
  }

  function closeDetail() {
    document.getElementById("detailSheet").classList.remove("open");
    openMangaId = null;
  }

  /* Save toggle */
  function toggleSave(id) {
    const idx = state.savedIds.indexOf(id);
    if (idx >= 0) {
      state.savedIds.splice(idx, 1);
      showToast("تمت الإزالة من مكتبتك");
    } else {
      state.savedIds.push(id);
      showToast("انحفظت في مكتبتك ♥");
    }
    saveState();
    renderHero();
    renderHomeGrid();
    renderDiscoverGrid();
    if (activeTab === "library") renderLibrary();
    if (openMangaId === id) openDetail(id);
  }

  function toggleOfflineChapter(id, chNum) {
    state.offlineChapters[id] = state.offlineChapters[id] || [];
    const arr = state.offlineChapters[id];
    const idx = arr.indexOf(chNum);
    if (idx >= 0) {
      arr.splice(idx, 1);
      showToast(`انحذف الفصل ${chNum} من الأوفلاين`);
    } else {
      arr.push(chNum);
      showToast(`تم تنزيل الفصل ${chNum} أوفلاين ✓`);
    }
    saveState();
    if (openMangaId === id) openDetail(id);
  }

  /* =========================================================================
     Full-Screen Manga Reader Engine
     ========================================================================= */
  function openReader(mangaId, chapterNum, pageIndex = 0) {
    const m = getManga(mangaId);
    if (!m) return;
    const ch = m.chapters.find((c) => c.number === Number(chapterNum)) || m.chapters[0];
    readerCtx = { mangaId, chapterNum: ch.number, pageIndex: Math.min(pageIndex, ch.pagesCount - 1) };

    const overlay = document.getElementById("readerOverlay");
    overlay.classList.add("open");
    overlay.classList.remove("hud-hidden");
    overlay.setAttribute("data-canvas", state.readerCanvas);
    document.getElementById("readerDimmer").style.opacity = state.dimmer / 100;
    document.getElementById("dimmerSlider").value = state.dimmer;
    document.getElementById("readerTitle").textContent = m.title;
    document.getElementById("readerSub").textContent = `الفصل ${ch.number}: ${ch.title}`;

    syncReaderControls(m, ch);
    renderReaderPages(m, ch);
    recordProgress(mangaId, ch.number, readerCtx.pageIndex);
  }

  function closeReader() {
    document.getElementById("readerOverlay").classList.remove("open");
    document.getElementById("readerPopover").classList.remove("open");
    if (pageObserver) {
      pageObserver.disconnect();
      pageObserver = null;
    }
    renderContinue();
    if (openMangaId) openDetail(openMangaId);
    if (activeTab === "library") renderLibrary();
  }

  function recordProgress(mangaId, chapterNum, pageIndex) {
    state.progress[mangaId] = {
      chapter: chapterNum,
      page: pageIndex,
      updatedAt: Date.now()
    };
    const m = getManga(mangaId);
    const ch = m?.chapters.find((c) => c.number === chapterNum);
    if (ch && pageIndex >= ch.pagesCount - 1) {
      state.readChapters[mangaId] = state.readChapters[mangaId] || [];
      if (!state.readChapters[mangaId].includes(chapterNum)) {
        state.readChapters[mangaId].push(chapterNum);
      }
    }
    saveState();
  }

  function syncReaderControls(m, ch) {
    const scrub = document.getElementById("pageScrubber");
    scrub.max = ch.pagesCount;
    scrub.value = readerCtx.pageIndex + 1;
    document.getElementById("pageCounter").textContent = `${readerCtx.pageIndex + 1} / ${ch.pagesCount}`;
    document.getElementById("prevChBtn").disabled = ch.number <= 1;
    document.getElementById("nextChBtn").disabled = ch.number >= m.chapters.length;
    document.getElementById("toggleModeQuick").textContent =
      state.readerMode === "webtoon" ? "عمودي ↕" : "صفحات ↔";
    syncSegmented("#readerModeSeg", "data-mode", state.readerMode);
    document.querySelectorAll("#readerCanvasSwatches .swatch").forEach((s) => {
      s.classList.toggle("active", s.dataset.canvas === state.readerCanvas);
    });
  }

  function renderEndCard(m, ch) {
    const nextCh = m.chapters.find((c) => c.number === ch.number + 1);
    const reactKey = `${m.id}-${ch.number}`;
    const chosen = state.reactions[reactKey] || "";
    const reacts = [
      { id: "fire", label: "🔥 نار" },
      { id: "epic", label: "⚔️ أسطوري" },
      { id: "laugh", label: "😂 ضحك" },
      { id: "cry", label: "😭 مؤثر" }
    ];
    return `
      <div class="chapter-end-card">
        <h3>خلصت الفصل ${ch.number}!</h3>
        <div class="reactions-row">
          ${reacts
            .map(
              (r) =>
                `<button class="react-btn ${chosen === r.id ? "active" : ""}" data-react="${reactKey}:${r.id}">${r.label}</button>`
            )
            .join("")}
        </div>
        ${
          nextCh
            ? `<button class="btn-primary" data-jump-ch="${nextCh.number}">اقرأ الفصل ${nextCh.number}: ${nextCh.title}</button>`
            : `<button class="btn-primary" id="finishMangaBtn">وصلت لآخر فصل متاح ✓</button>`
        }
      </div>
    `;
  }

  function renderReaderPages(m, ch) {
    const stage = document.getElementById("readerStage");
    stage.className = `reader-stage mode-${state.readerMode}`;
    if (pageObserver) {
      pageObserver.disconnect();
      pageObserver = null;
    }

    if (state.readerMode === "webtoon") {
      stage.innerHTML =
        ch.pages
          .map(
            (p) => `<div class="reader-page-item" data-page-idx="${p.index}">${p.render()}</div>`
          )
          .join("") + renderEndCard(m, ch);

      stage.scrollTop = 0;
      if (readerCtx.pageIndex > 0) {
        requestAnimationFrame(() => {
          const target = stage.querySelector(`[data-page-idx="${readerCtx.pageIndex}"]`);
          target?.scrollIntoView({ behavior: "instant" });
        });
      }

      pageObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((ent) => {
            if (ent.isIntersecting) {
              const idx = Number(ent.target.dataset.pageIdx);
              readerCtx.pageIndex = idx;
              recordProgress(m.id, ch.number, idx);
              syncReaderControls(m, ch);
            }
          });
        },
        { root: stage, threshold: 0.45 }
      );
      stage.querySelectorAll("[data-page-idx]").forEach((el) => pageObserver.observe(el));
    } else {
      /* Authentic RTL Paged Mode */
      const p = ch.pages[readerCtx.pageIndex] || ch.pages[0];
      stage.innerHTML = `
        <div class="reader-page-item">${p.render()}</div>
        <div class="tap-hint">اسحب يمين/يسار أو اضغط الجوانب للتقليب</div>
      `;
    }
  }

  function flipPaged(delta) {
    const m = getManga(readerCtx.mangaId);
    const ch = m?.chapters.find((c) => c.number === readerCtx.chapterNum);
    if (!m || !ch) return;
    const next = readerCtx.pageIndex + delta;
    if (next < 0) {
      if (ch.number > 1) openReader(m.id, ch.number - 1, 0);
      return;
    }
    if (next >= ch.pagesCount) {
      if (ch.number < m.chapters.length) {
        showToast(`انتقلت للفصل ${ch.number + 1}`);
        openReader(m.id, ch.number + 1, 0);
      } else {
        showToast("وصلت لآخر صفحة في آخر فصل!");
      }
      return;
    }
    readerCtx.pageIndex = next;
    recordProgress(m.id, ch.number, next);
    syncReaderControls(m, ch);
    renderReaderPages(m, ch);
  }

  /* Touch swipe gesture for RTL Paged Reader */
  let touchStartX = 0;
  let touchStartY = 0;
  const stageEl = document.getElementById("readerStage");
  stageEl.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );
  stageEl.addEventListener(
    "touchend",
    (e) => {
      if (state.readerMode !== "paged") return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        // In RTL manga: swipe RIGHT (dx > 0) = next page! Swipe LEFT (dx < 0) = prev page!
        flipPaged(dx > 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  /* Tap zones inside Reader Stage */
  stageEl.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    if (document.getElementById("readerPopover").classList.contains("open")) {
      document.getElementById("readerPopover").classList.remove("open");
      return;
    }
    if (state.readerMode === "paged") {
      const rect = stageEl.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.3) flipPaged(1); // Left side = Next page (RTL manga!)
      else if (relX > 0.7) flipPaged(-1); // Right side = Prev page
      else document.getElementById("readerOverlay").classList.toggle("hud-hidden");
    } else {
      document.getElementById("readerOverlay").classList.toggle("hud-hidden");
    }
  });

  /* Keyboard support */
  document.addEventListener("keydown", (e) => {
    if (!document.getElementById("readerOverlay").classList.contains("open")) return;
    if (e.key === "Escape") closeReader();
    else if (state.readerMode === "paged") {
      if (e.key === "ArrowLeft") flipPaged(1);
      if (e.key === "ArrowRight") flipPaged(-1);
    }
  });

  /* Delegated clicks across app */
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest(".nav-item");
    if (navBtn) return switchTab(navBtn.dataset.tab);

    const openEl = e.target.closest("[data-open-manga]");
    if (openEl) return openDetail(openEl.dataset.openManga);

    const quickRead = e.target.closest("[data-quick-read]");
    if (quickRead) {
      const id = quickRead.dataset.quickRead;
      const p = state.progress[id];
      return openReader(id, p?.chapter || 1, p?.page || 0);
    }

    const resumeEl = e.target.closest("[data-resume]");
    if (resumeEl) {
      const [id, ch, pg] = resumeEl.dataset.resume.split(":");
      return openReader(id, Number(ch), Number(pg));
    }

    const saveBtn = e.target.closest("[data-toggle-save]");
    if (saveBtn) return toggleSave(saveBtn.dataset.toggleSave);

    const dlBtn = e.target.closest("[data-dl]");
    if (dlBtn) {
      const [id, ch] = dlBtn.dataset.dl.split(":");
      return toggleOfflineChapter(id, Number(ch));
    }

    const genreBtn = e.target.closest("#homeGenreChips .chip");
    if (genreBtn) {
      homeGenre = genreBtn.dataset.genre;
      renderHomeGenres();
      renderHomeGrid();
      return;
    }

    const sortBtn = e.target.closest("#sortChips .chip");
    if (sortBtn) {
      discoverSort = sortBtn.dataset.sort;
      document.querySelectorAll("#sortChips .chip").forEach((c) => c.classList.toggle("active", c === sortBtn));
      renderDiscoverGrid();
      return;
    }

    const libBtn = e.target.closest("#libraryFilterChips .chip");
    if (libBtn) {
      libraryFilter = libBtn.dataset.lib;
      renderLibrary();
      return;
    }

    const reactBtn = e.target.closest("[data-react]");
    if (reactBtn) {
      const [key, val] = reactBtn.dataset.react.split(":");
      state.reactions[key] = state.reactions[key] === val ? "" : val;
      saveState();
      const parent = reactBtn.parentElement;
      parent.querySelectorAll(".react-btn").forEach((b) =>
        b.classList.toggle("active", b.dataset.react === `${key}:${state.reactions[key]}`)
      );
      showToast("تم تسجيل تفاعلك!");
      return;
    }

    const jumpCh = e.target.closest("[data-jump-ch]");
    if (jumpCh) return openReader(readerCtx.mangaId, Number(jumpCh.dataset.jumpCh), 0);

    if (e.target.id === "detailCloseBtn") return closeDetail();
    if (e.target.id === "finishMangaBtn") return closeReader();
  });

  /* Header & Controls */
  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.getElementById("quickSearchBtn").addEventListener("click", () => {
    switchTab("discover");
    setTimeout(() => document.getElementById("searchInput").focus(), 160);
  });

  document.getElementById("clearContinueBtn").addEventListener("click", () => {
    state.progress = {};
    saveState();
    renderContinue();
    showToast("تم مسح سجل المتابعة");
  });

  document.getElementById("searchInput").addEventListener("input", () => {
    if (document.getElementById("localDiscoverWrap").style.display !== "none") {
      renderDiscoverGrid();
    }
  });

  document.getElementById("srcLocalBtn").addEventListener("click", () => {
    document.getElementById("srcLocalBtn").classList.add("active");
    document.getElementById("srcOnlineBtn").classList.remove("active");
    document.getElementById("localDiscoverWrap").style.display = "block";
    document.getElementById("onlineDiscoverWrap").style.display = "none";
  });

  document.getElementById("srcOnlineBtn").addEventListener("click", () => {
    document.getElementById("srcOnlineBtn").classList.add("active");
    document.getElementById("srcLocalBtn").classList.remove("active");
    document.getElementById("localDiscoverWrap").style.display = "none";
    document.getElementById("onlineDiscoverWrap").style.display = "block";
  });

  document.getElementById("onlineSearchGo").addEventListener("click", runOnlineSearch);

  /* Profile segmented controls */
  document.querySelectorAll("#defaultModeSeg button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.readerMode = btn.dataset.mode;
      saveState();
      applyTheme();
      showToast(state.readerMode === "webtoon" ? "النمط العمودي مفعّل" : "نمط الصفحات (يمين ← يسار) مفعّل");
    });
  });

  document.querySelectorAll("#appThemeSeg button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme = btn.dataset.theme;
      saveState();
      applyTheme();
    });
  });

  document.getElementById("resetDataBtn").addEventListener("click", () => {
    state = structuredClone(defaultState);
    saveState();
    applyTheme();
    renderAll();
    showToast("تمت إعادة ضبط التطبيق");
  });

  /* Reader controls */
  document.getElementById("readerBackBtn").addEventListener("click", closeReader);
  document.getElementById("readerSettingsBtn").addEventListener("click", () => {
    document.getElementById("readerPopover").classList.toggle("open");
  });

  document.getElementById("toggleModeQuick").addEventListener("click", () => {
    state.readerMode = state.readerMode === "webtoon" ? "paged" : "webtoon";
    saveState();
    const m = getManga(readerCtx.mangaId);
    const ch = m.chapters.find((c) => c.number === readerCtx.chapterNum);
    syncReaderControls(m, ch);
    renderReaderPages(m, ch);
  });

  document.querySelectorAll("#readerModeSeg button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.readerMode = btn.dataset.mode;
      saveState();
      const m = getManga(readerCtx.mangaId);
      const ch = m.chapters.find((c) => c.number === readerCtx.chapterNum);
      syncReaderControls(m, ch);
      renderReaderPages(m, ch);
    });
  });

  document.querySelectorAll("#readerCanvasSwatches .swatch").forEach((s) => {
    s.addEventListener("click", () => {
      state.readerCanvas = s.dataset.canvas;
      saveState();
      document.getElementById("readerOverlay").setAttribute("data-canvas", state.readerCanvas);
      document.querySelectorAll("#readerCanvasSwatches .swatch").forEach((el) => el.classList.toggle("active", el === s));
    });
  });

  document.getElementById("dimmerSlider").addEventListener("input", (e) => {
    state.dimmer = Number(e.target.value);
    saveState();
    document.getElementById("readerDimmer").style.opacity = state.dimmer / 100;
  });

  document.getElementById("pageScrubber").addEventListener("input", (e) => {
    const idx = Number(e.target.value) - 1;
    const m = getManga(readerCtx.mangaId);
    const ch = m.chapters.find((c) => c.number === readerCtx.chapterNum);
    readerCtx.pageIndex = idx;
    document.getElementById("pageCounter").textContent = `${idx + 1} / ${ch.pagesCount}`;
    recordProgress(m.id, ch.number, idx);
    if (state.readerMode === "webtoon") {
      const target = document.querySelector(`#readerStage [data-page-idx="${idx}"]`);
      target?.scrollIntoView({ behavior: "smooth" });
    } else {
      renderReaderPages(m, ch);
    }
  });

  document.getElementById("prevChBtn").addEventListener("click", () => {
    if (readerCtx.chapterNum > 1) openReader(readerCtx.mangaId, readerCtx.chapterNum - 1, 0);
  });

  document.getElementById("nextChBtn").addEventListener("click", () => {
    const m = getManga(readerCtx.mangaId);
    if (readerCtx.chapterNum < m.chapters.length) openReader(readerCtx.mangaId, readerCtx.chapterNum + 1, 0);
  });

  /* PWA Install Prompt & Service Worker */
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.getElementById("installPwaBtn").textContent = "تثبيت التطبيق على الشاشة الرئيسية";
  });

  document.getElementById("installPwaBtn").addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
    } else {
      showToast("من متصفح الجوال اختر «إضافة إلى الشاشة الرئيسية»");
    }
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  /* Initial Render */
  function renderAll() {
    renderHero();
    renderContinue();
    renderHomeGenres();
    renderHomeGrid();
    renderDiscoverGrid();
    renderLibrary();
    renderProfile();
  }

  applyTheme();
  renderAll();
})();
