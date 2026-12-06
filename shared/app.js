/* ==========================================================================
   GOKE AGRI Studio · Interactive Engine (Catalog, Detail Viewer, 4K Compare)
   ========================================================================== */
(function () {
  "use strict";

  // 1. Hero Showcase Stage Carousel (Homepage)
  function initHeroStage() {
    const stage = document.querySelector("[data-hero-stage]");
    if (!stage) return;
    const slides = JSON.parse(stage.dataset.slides || "[]");
    if (!slides.length) return;

    const imgEl = stage.querySelector("[data-stage-img]");
    const titleEl = stage.querySelector("[data-stage-title]");
    const metaEl = stage.querySelector("[data-stage-meta]");
    const linkEl = stage.querySelector("[data-stage-link]");
    const dotsWrap = stage.querySelector("[data-stage-dots]");
    let idx = 0;
    let timer = null;

    function render(nextIdx) {
      idx = (nextIdx + slides.length) % slides.length;
      const s = slides[idx];
      if (imgEl) {
        imgEl.style.opacity = "0.25";
        setTimeout(() => {
          imgEl.src = s.img;
          imgEl.alt = s.title;
          imgEl.style.opacity = "1";
        }, 120);
      }
      if (titleEl) titleEl.textContent = s.title;
      if (metaEl) metaEl.textContent = s.meta;
      if (linkEl) linkEl.href = s.href;
      if (dotsWrap) {
        dotsWrap.querySelectorAll(".stage-dot").forEach((b, i) => {
          b.classList.toggle("active", i === idx);
        });
      }
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      slides.forEach((_, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stage-dot" + (i === 0 ? " active" : "");
        btn.setAttribute("aria-label", "Slide " + (i + 1));
        btn.addEventListener("click", () => {
          render(i);
          restart();
        });
        dotsWrap.appendChild(btn);
      });
    }

    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => render(idx + 1), 4600);
    }

    stage.addEventListener("mouseenter", () => { if (timer) clearInterval(timer); });
    stage.addEventListener("mouseleave", restart);
    render(0);
    restart();
  }

  // 2. Full Product Matrix Filtering & Cross-Lingual Search (Homepage)
  function initCatalogFilter() {
    const grid = document.querySelector("[data-catalog-grid]");
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll(".product-card"));
    const searchInput = document.querySelector("[data-catalog-search]");
    const catTabs = Array.from(document.querySelectorAll("[data-cat-tab]"));
    const chipBtns = Array.from(document.querySelectorAll("[data-filter-chip]"));
    const countEl = document.querySelector("[data-result-count]");
    const emptyEl = document.querySelector("[data-empty-state]");
    const resetBtn = document.querySelector("[data-reset-filter]");

    let activeCat = "all";
    const activeChips = new Set();

    // 支持从 URL hash 定位分类，如 #cat=robots
    const hashParams = new URLSearchParams((location.hash || "").replace(/^#/, ""));
    if (hashParams.get("cat")) {
      const target = hashParams.get("cat");
      if (catTabs.some((t) => t.dataset.catTab === target)) {
        activeCat = target;
      }
    }

    function applyFilter() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      let visible = 0;

      cards.forEach((card) => {
        const cat = card.dataset.cat || "";
        const haystack = (card.dataset.search || "").toLowerCase();
        const isAi = card.dataset.ai === "1";
        const hasTable = card.dataset.table === "1";
        const isAcc = card.dataset.acc === "1";

        let ok = true;
        if (activeCat !== "all" && cat !== activeCat) ok = false;
        if (ok && q && !haystack.includes(q)) ok = false;
        if (ok && activeChips.has("ai") && !isAi) ok = false;
        if (ok && activeChips.has("table") && !hasTable) ok = false;
        if (ok && activeChips.has("noacc") && isAcc) ok = false;

        card.style.display = ok ? "" : "none";
        if (ok) visible++;
      });

      catTabs.forEach((t) => t.classList.toggle("active", t.dataset.catTab === activeCat));
      chipBtns.forEach((b) => b.classList.toggle("active", activeChips.has(b.dataset.filterChip)));

      if (countEl) {
        const tpl = countEl.dataset.tpl || "{n} / {total}";
        countEl.textContent = tpl.replace("{n}", String(visible)).replace("{total}", String(cards.length));
      }
      if (emptyEl) {
        emptyEl.style.display = visible === 0 ? "" : "none";
      }
    }

    catTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCat = tab.dataset.catTab || "all";
        applyFilter();
      });
    });

    chipBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.filterChip;
        if (activeChips.has(key)) activeChips.delete(key);
        else activeChips.add(key);
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeCat = "all";
        activeChips.clear();
        if (searchInput) searchInput.value = "";
        applyFilter();
      });
    }

    applyFilter();
  }

  // 3. Independent Product Detail Interactive Studio Viewer
  function initDetailViewer() {
    const viewer = document.querySelector("[data-detail-viewer]");
    if (!viewer) return;

    const items = JSON.parse(viewer.dataset.media || "[]");
    if (!items.length) return;

    const mainImg = viewer.querySelector("[data-viewer-img]");
    const specTag = viewer.querySelector("[data-viewer-spec]");
    const modeBtns = Array.from(viewer.querySelectorAll("[data-view-mode]"));
    const thumbBtns = Array.from(viewer.querySelectorAll("[data-thumb-idx]"));
    const dlBtn = document.querySelector("[data-download-4k]");

    let activeIdx = 0;
    let activeMode = viewer.dataset.defaultMode || "white4k";

    function resolveAsset(item, mode) {
      if (mode === "ai4k" && item.aiWeb) {
        return { preview: item.aiWeb, full: item.aiFull || item.aiWeb, label: item.aiLabel, dlName: item.aiDlName || "" };
      }
      if (mode === "orig" && item.origWeb) {
        return { preview: item.origWeb, full: item.origFull || item.origWeb, label: item.origLabel, dlName: "" };
      }
      if (item.whiteWeb) {
        return { preview: item.whiteWeb, full: item.whiteFull || item.whiteWeb, label: item.whiteLabel, dlName: item.whiteDlName || "" };
      }
      return { preview: item.origWeb, full: item.origFull || item.origWeb, label: item.origLabel, dlName: "" };
    }

    function update() {
      const item = items[activeIdx] || items[0];
      // 如果当前缩略图不支持 ai4k，自动切到 white4k 或 orig
      let effectiveMode = activeMode;
      if (effectiveMode === "ai4k" && !item.aiWeb) effectiveMode = item.whiteWeb ? "white4k" : "orig";
      if (effectiveMode === "white4k" && !item.whiteWeb) effectiveMode = "orig";

      const resolved = resolveAsset(item, effectiveMode);
      if (mainImg && resolved.preview) {
        mainImg.src = resolved.preview;
        mainImg.dataset.fullSrc = resolved.full;
      }
      if (specTag) specTag.textContent = resolved.label || "";

      modeBtns.forEach((b) => {
        const m = b.dataset.viewMode;
        const available =
          (m === "ai4k" && Boolean(item.aiWeb)) ||
          (m === "white4k" && Boolean(item.whiteWeb)) ||
          (m === "orig" && Boolean(item.origWeb));
        b.style.display = available ? "" : "none";
        b.classList.toggle("active", m === effectiveMode);
      });

      thumbBtns.forEach((tb, i) => tb.classList.toggle("active", i === activeIdx));

      if (dlBtn && resolved.full) {
        dlBtn.href = resolved.full;
        if (resolved.dlName) dlBtn.setAttribute("download", resolved.dlName);
        else dlBtn.setAttribute("download", "");
      }
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.dataset.viewMode;
        update();
      });
    });

    thumbBtns.forEach((tb) => {
      tb.addEventListener("click", () => {
        activeIdx = parseInt(tb.dataset.thumbIdx || "0", 10);
        update();
      });
    });

    // 键盘左右切图
    document.addEventListener("keydown", (e) => {
      if (document.querySelector(".lightbox.open")) return;
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (items.length > 1) {
        if (e.key === "ArrowRight") { activeIdx = (activeIdx + 1) % items.length; update(); }
        if (e.key === "ArrowLeft") { activeIdx = (activeIdx - 1 + items.length) % items.length; update(); }
      }
    });

    update();
  }

  // 4. Before / After Interactive Comparison Slider (4K Asset Studio)
  function initCompareSliders() {
    document.querySelectorAll("[data-compare]").forEach((stage) => {
      const range = stage.querySelector(".compare-range");
      const beforeWrap = stage.querySelector(".compare-before-wrap");
      const handle = stage.querySelector(".compare-handle");
      if (!range || !beforeWrap || !handle) return;

      function setPos(val) {
        const pct = Math.max(0, Math.min(100, Number(val)));
        beforeWrap.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
        handle.style.left = `${pct}%`;
      }

      range.addEventListener("input", () => setPos(range.value));
      setPos(range.value || 50);
    });
  }

  // 5. Lightbox Fullscreen Inspector
  function initLightbox() {
    const lb = document.querySelector("[data-lightbox]");
    if (!lb) return;
    const lbImg = lb.querySelector("[data-lightbox-img]");
    const lbTitle = lb.querySelector("[data-lightbox-title]");
    const lbDl = lb.querySelector("[data-lightbox-dl]");
    const closeBtn = lb.querySelector("[data-lightbox-close]");

    function open(src, title, dlHref) {
      if (!src) return;
      lbImg.src = src;
      lbImg.alt = title || "";
      if (lbTitle) lbTitle.textContent = title || "";
      if (lbDl) lbDl.href = dlHref || src;
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }

    document.addEventListener("click", (e) => {
      const zoomTrigger = e.target.closest("[data-zoom-trigger]");
      if (zoomTrigger) {
        const img = zoomTrigger.querySelector("img") || zoomTrigger;
        const src = img.dataset.fullSrc || img.getAttribute("src");
        const title = zoomTrigger.dataset.zoomTitle || img.alt || "";
        open(src, title, src);
      }
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.classList.contains("lightbox-canvas")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lb.classList.contains("open")) close();
    });
  }

  // 6. Gallery 4K Asset Filter
  function initGallery4kFilter() {
    const grid = document.querySelector("[data-gallery4k-grid]");
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll("[data-asset-card]"));
    const search = document.querySelector("[data-gallery4k-search]");
    const tabs = Array.from(document.querySelectorAll("[data-g4k-tab]"));
    const countEl = document.querySelector("[data-g4k-count]");
    let cat = "all";

    function run() {
      const q = (search ? search.value : "").trim().toLowerCase();
      let n = 0;
      cards.forEach((c) => {
        const okCat = cat === "all" || (cat === "ai" ? c.dataset.ai === "1" : c.dataset.cat === cat);
        const okQ = !q || (c.dataset.search || "").toLowerCase().includes(q);
        const show = okCat && okQ;
        c.style.display = show ? "" : "none";
        if (show) n++;
      });
      tabs.forEach((t) => t.classList.toggle("active", t.dataset.g4kTab === cat));
      if (countEl) {
        const tpl = countEl.dataset.tpl || "{n} / {total}";
        countEl.textContent = tpl.replace("{n}", String(n)).replace("{total}", String(cards.length));
      }
    }

    tabs.forEach((t) => t.addEventListener("click", () => { cat = t.dataset.g4kTab; run(); }));
    if (search) search.addEventListener("input", run);
    run();
  }

  // 7. Print / Export PDF button
  function initPrintButtons() {
    document.querySelectorAll("[data-print-pdf]").forEach((btn) => {
      btn.addEventListener("click", () => window.print());
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeroStage();
    initCatalogFilter();
    initDetailViewer();
    initCompareSliders();
    initLightbox();
    initGallery4kFilter();
    initPrintButtons();
  });
})();

/* ==========================================================================
   V2.0 Interactive Helpers: 5-Language Dropdown, News Filter & Video Modal
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    // 1. 5-Language dropdown menu
    document.querySelectorAll("[data-lang-dropdown]").forEach((dd) => {
      const btn = dd.querySelector("[data-lang-toggle]");
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        dd.classList.toggle("open");
      });
    });
    document.addEventListener("click", () => {
      document.querySelectorAll("[data-lang-dropdown].open").forEach((dd) => dd.classList.remove("open"));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll("[data-lang-dropdown].open").forEach((dd) => dd.classList.remove("open"));
      }
    });

    // 2. News & Global Expo Center filtering
    const newsGrid = document.querySelector("[data-news-grid]");
    if (newsGrid) {
      const cards = Array.from(newsGrid.querySelectorAll("[data-news-card]"));
      const tabs = Array.from(document.querySelectorAll("[data-news-tab]"));
      const search = document.querySelector("[data-news-search]");
      const countEl = document.querySelector("[data-news-count]");
      const onlyBodyBtn = document.querySelector("[data-news-onlybody]");
      let activeTag = "all";
      let onlyBody = false;

      const hp = new URLSearchParams((location.hash || "").replace(/^#/, ""));
      if (hp.get("tag") && tabs.some((t) => t.dataset.newsTab === hp.get("tag"))) {
        activeTag = hp.get("tag");
      }

      function applyNews() {
        const q = (search ? search.value : "").trim().toLowerCase();
        let vis = 0;
        cards.forEach((c) => {
          const tags = (c.dataset.tags || "").split(",");
          const okTag = activeTag === "all" || tags.includes(activeTag);
          const okBody = !onlyBody || c.dataset.hasbody === "1";
          const okQ = !q || (c.dataset.search || "").toLowerCase().includes(q);
          const show = okTag && okBody && okQ;
          c.style.display = show ? "" : "none";
          if (show) vis++;
        });
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.newsTab === activeTag));
        if (onlyBodyBtn) onlyBodyBtn.classList.toggle("active", onlyBody);
        if (countEl) {
          const tpl = countEl.dataset.tpl || "{n} / {total}";
          countEl.textContent = tpl.replace("{n}", String(vis)).replace("{total}", String(cards.length));
        }
      }

      tabs.forEach((t) => t.addEventListener("click", () => { activeTag = t.dataset.newsTab; applyNews(); }));
      if (search) search.addEventListener("input", applyNews);
      if (onlyBodyBtn) onlyBodyBtn.addEventListener("click", () => { onlyBody = !onlyBody; applyNews(); });
      applyNews();
    }

    // 3. Scenario Video Hub filter & modal player
    const vGrid = document.querySelector("[data-video-grid]");
    if (vGrid) {
      const cards = Array.from(vGrid.querySelectorAll("[data-video-card]"));
      const tabs = Array.from(document.querySelectorAll("[data-vscene-tab]"));
      let activeScene = "all";
      function applyVid() {
        cards.forEach((c) => {
          c.style.display = activeScene === "all" || c.dataset.scene === activeScene ? "" : "none";
        });
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.vsceneTab === activeScene));
      }
      tabs.forEach((t) => t.addEventListener("click", () => { activeScene = t.dataset.vsceneTab; applyVid(); }));
      applyVid();
    }

    const vModal = document.querySelector("[data-video-modal]");
    if (vModal) {
      const player = vModal.querySelector("video");
      const titleEl = vModal.querySelector("[data-vm-title]");
      const extEl = vModal.querySelector("[data-vm-ext]");
      const closeBtn = vModal.querySelector("[data-vm-close]");

      function closeV() {
        vModal.classList.remove("open");
        if (player) { player.pause(); player.removeAttribute("src"); player.load(); }
        document.body.style.overflow = "";
      }

      document.addEventListener("click", (e) => {
        const trig = e.target.closest("[data-play-video]");
        if (!trig) return;
        const url = trig.dataset.playVideo;
        if (!url) return;
        if (titleEl) titleEl.textContent = trig.dataset.videoTitle || "";
        if (extEl) extEl.href = url;
        if (player) {
          player.src = url;
          player.play().catch(() => {});
        }
        vModal.classList.add("open");
        document.body.style.overflow = "hidden";
      });

      if (closeBtn) closeBtn.addEventListener("click", closeV);
      vModal.addEventListener("click", (e) => { if (e.target === vModal) closeV(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && vModal.classList.contains("open")) closeV(); });
    }

    // 4. One-click copy helper (WeChat ID, etc.)
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy-text]");
      if (!btn) return;
      const text = btn.dataset.copyText || "";
      if (!text) return;
      const done = () => {
        const label = btn.querySelector("[data-copy-label]") || btn;
        const orig = btn.dataset.origLabel || label.textContent;
        btn.dataset.origLabel = orig;
        label.textContent = btn.dataset.copiedText || "Copied!";
        btn.classList.add("copied");
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          label.textContent = orig;
          btn.classList.remove("copied");
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (_) {}
          document.body.removeChild(ta);
          done();
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (_) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });
})();
