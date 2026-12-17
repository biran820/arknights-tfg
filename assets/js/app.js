/* ==========================================================================
   泰拉攻略站 · 应用层（路由 / 交互 / 检索浮层 / 收藏同步）
   ========================================================================== */
(function () {
  "use strict";

  var TFG = window.TFG;
  var V = TFG.views;
  var D = TFG.data;
  var app = document.getElementById("app");
  var searchModal = document.getElementById("search-modal");
  var searchInput = document.getElementById("global-search-input");
  var searchResults = document.getElementById("search-results");
  var searchPanel = TFG.qs(".search-panel", searchModal);
  // v0.19：干员详情页精英二立绘放大查看浮层
  var artLightbox = document.getElementById("art-lightbox");
  var artLightboxPanel = document.getElementById("art-lightbox-panel");
  var artLightboxImg = document.getElementById("art-lightbox-img");
  var artLightboxTitle = document.getElementById("art-lightbox-title");
  var artLightboxKicker = document.getElementById("art-lightbox-kicker");
  var artLightboxClose = artLightbox ? TFG.qs(".art-lightbox-close", artLightbox) : null;
  var artLightboxTrigger = null;

  var heroTimer = null;
  var entryBgTimer = null;
  var entryBgPaused = false;
  var lastFocus = null;
  var searchState = { q: "", type: "all", active: 0, results: [] };

  // 干员列表 ⇄ 干员详情 的返回上下文：记录离开列表时的 URL、滚动位置与筛选状态
  var currentRoute = null;
  var opListReturn = null;
  var pendingOpExit = null;
  var scrollRestoreSeq = 0;
  // 通用返回定位（v0.30.2）：记录每个页面离开时的滚动位置与所点击卡片的位置，供「返回上一页」与浏览器后退恢复
  var returnSnapshots = {};
  var pendingNavLink = false;
  var returnViaButton = false;
  var lastRenderedHash = "";
  var returnHighlightTimer = 0;
  // v0.30.3：本次会话内的页面访问链（列表 → 详情 → 完整故事 …），供页内「返回XX」判断快照是否仍属于当前来路
  var navChain = [];
  // v0.30.5：返回快照与访问链同时写入 sessionStorage，详情页被刷新 / 从缓存恢复后仍能还原列表滚动位置
  var RETURN_STORE_KEY = "tfg.return.v1";

  function saveReturnStore() {
    try {
      window.sessionStorage.setItem(RETURN_STORE_KEY, JSON.stringify({ snapshots: returnSnapshots, chain: navChain }));
    } catch (err) { /* 隐私模式或存储被禁用时忽略 */ }
  }

  function loadReturnStore() {
    try {
      var raw = window.sessionStorage.getItem(RETURN_STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data && data.snapshots && typeof data.snapshots === "object") returnSnapshots = data.snapshots;
      if (data && Object.prototype.toString.call(data.chain) === "[object Array]") navChain = data.chain.slice(-40);
    } catch (err) { /* 数据损坏时按空记录处理 */ }
  }

  var PAGE_TITLES = {
    home: "首页", operators: "干员档案", main: "主线剧情", stories: "支线剧情",
    events: "活动档案", modes: "玩法分区", bookmarks: "我的收藏", detail: "档案详情", story: "完整故事", notfound: "未找到档案"
  };
  var PAGE_FOR_SCOPE = { op: "operators", story: "stories", event: "events", mode: "modes", main: "main", saved: "bookmarks" };
  var LISTING = {
    op: { filters: "operator-filters", meta: "operator-meta", body: "operator-body", input: "operator-search" },
    story: { filters: "story-filters", meta: "story-meta", body: "story-body", input: "story-search" },
    event: { years: "event-years", types: "event-types", meta: "event-meta", body: "event-body", input: "event-search" },
    mode: { filters: "mode-filters", meta: "mode-meta", body: "mode-body", input: "mode-search" }
  };
  var DEFAULTS = {
    op: function () { return { q: "", cls: "全部", rarity: "全部", sort: "default" }; },
    story: function () { return { q: "", region: "全部", difficulty: "全部", sort: "newest" }; },
    event: function () { return { q: "", year: "全部", type: "all", sort: "newest" }; },
    mode: function () { return { q: "", cat: "全部" }; },
    main: function () { return { arc: "全部" }; },
    saved: function () { return { type: "all" }; }
  };

  /* ==========================================================================
     路由
     ========================================================================== */
  function parseRoute() {
    var raw = String(window.location.hash || "").replace(/^#\/?/, "");
    if (!raw) return { page: "home", query: new URLSearchParams("") };
    var qi = raw.indexOf("?");
    var pathPart = qi >= 0 ? raw.slice(0, qi) : raw;
    var queryPart = qi >= 0 ? raw.slice(qi + 1) : "";
    var segs = pathPart.split("/").filter(Boolean).map(function (s) {
      try { return decodeURIComponent(s); } catch (err) { return s; }
    });
    var page = segs[0] || "home";
    var query = new URLSearchParams(queryPart);
    if (page === "detail") return { page: "detail", type: segs[1] || "", id: segs.slice(2).join("/") || "", query: query };
    if (page === "story") {
      var rest = segs.slice(1);
      if (rest[0] === "main" || rest[0] === "story" || rest[0] === "event") {
        return { page: "story", kind: rest[0], id: rest.slice(1).join("/") || "", query: query };
      }
      // 兼容旧链接 #/story/<eventId> 与 #/story/event/<eventId>
      return { page: "story", kind: "event", id: rest.join("/") || "", query: query };
    }
    return { page: page, query: query };
  }

  /* 完整故事分块按需加载：主线 / 支线进入阅读页时动态插入 <script>，加载完成后重新渲染 */
  var pendingStoryLoad = "";
  function fullStoryChunkReady(kind, id) {
    return !!(window.ARK_FS_CHUNKS && window.ARK_FS_CHUNKS[kind + ":" + id]);
  }
  function storyNeedsLoad(kind, id) {
    if (kind === "event") {
      // v0.32：活动完整故事全量数据（fullstories.js）按需载入，仅在进入已收录脚本的活动阅读页时加载
      if (window.ARK_FULL_STORIES) return false;
      var ev = TFG.findById("event", id);
      var em = (ev && ev.fullStory) || {};
      return !!em.available;
    }
    var item = TFG.findById(kind, id);
    if (!item) return false;
    var meta = item.fullStory || {};
    if (!meta.available) return false;
    return !fullStoryChunkReady(kind, id);
  }
  function loadFullStoryChunk(kind, id, done) {
    var safe = String(id).replace(/[^a-zA-Z0-9_-]/g, "_");
    var s = document.createElement("script");
    s.src = "assets/js/data/fs/" + kind + "-" + safe + ".js";
    s.async = true;
    s.setAttribute("data-fs-chunk", kind + ":" + id);
    s.onload = function () { done(!!fullStoryChunkReady(kind, id)); };
    s.onerror = function () { done(false); };
    document.head.appendChild(s);
  }

  /* ==========================================================================
     v0.32 大数据按需加载（首屏不再同步载入 archives.js / fullstories.js）
     · archives.js（约 4.7MB）：干员详情页的官方档案与语音；进入干员档案列表后空闲时预载，
       直达干员详情页时立即载入，载入完成前详情页先渲染占位说明，完成后原位补全。
     · fullstories.js（约 4.5MB）：活动完整故事全文；进入活动阅读页时按需载入。
     ========================================================================== */
  var archivesState = "idle"; // idle | loading | ready | error
  var archiveWaiters = [];
  var fullStoriesState = "idle";
  var fullStoriesWaiters = [];
  var DATA_VERSION = "0.32.0";

  function runWhenIdle(fn, timeout) {
    if (window.requestIdleCallback) window.requestIdleCallback(function () { fn(); }, { timeout: timeout || 1200 });
    else setTimeout(fn, 200);
  }

  function loadArchives(done) {
    if (window.ARK_ARCHIVES) {
      D.archives = window.ARK_ARCHIVES;
      archivesState = "ready";
      if (done) done(true);
      return;
    }
    if (done) archiveWaiters.push(done);
    if (archivesState === "loading") return;
    archivesState = "loading";
    window.ARK_ARCHIVES_ERROR = false;
    var s = document.createElement("script");
    s.src = "assets/js/data/archives.js?v=" + DATA_VERSION;
    s.async = true;
    s.setAttribute("data-data-chunk", "archives");
    function settle(ok) {
      if (ok) {
        D.archives = window.ARK_ARCHIVES;
        archivesState = "ready";
        try { TFG.rebuildSearch(); } catch (err) { /* 索引重建失败不影响正文 */ }
      } else {
        archivesState = "error";
        window.ARK_ARCHIVES_ERROR = true;
      }
      var q = archiveWaiters;
      archiveWaiters = [];
      q.forEach(function (fn) { try { fn(ok); } catch (err) { /* 忽略回调异常 */ } });
      if (currentRoute && currentRoute.page === "detail" && currentRoute.type === "operator") refreshOperatorDetailInPlace();
    }
    s.onload = function () { settle(!!window.ARK_ARCHIVES); };
    s.onerror = function () { settle(false); };
    document.head.appendChild(s);
  }

  function maybePreloadArchives(route) {
    if (window.ARK_ARCHIVES || archivesState === "loading" || archivesState === "ready" || archivesState === "error") return;
    if (route.page === "detail" && route.type === "operator") {
      loadArchives();
      return;
    }
    if (route.page === "operators") {
      runWhenIdle(function () {
        if (!window.ARK_ARCHIVES && archivesState === "idle") loadArchives();
      }, 900);
    }
  }

  function loadFullStories(done) {
    if (window.ARK_FULL_STORIES) {
      D.fullStories = window.ARK_FULL_STORIES;
      fullStoriesState = "ready";
      if (done) done(true);
      return;
    }
    if (done) fullStoriesWaiters.push(done);
    if (fullStoriesState === "loading") return;
    fullStoriesState = "loading";
    var s = document.createElement("script");
    s.src = "assets/js/data/fullstories.js?v=" + DATA_VERSION;
    s.async = true;
    s.setAttribute("data-data-chunk", "fullstories");
    function settle(ok) {
      if (ok) {
        D.fullStories = window.ARK_FULL_STORIES;
        fullStoriesState = "ready";
      } else {
        fullStoriesState = "error";
      }
      var q = fullStoriesWaiters;
      fullStoriesWaiters = [];
      q.forEach(function (fn) { try { fn(ok); } catch (err) { /* 忽略回调异常 */ } });
    }
    s.onload = function () { settle(!!window.ARK_FULL_STORIES); };
    s.onerror = function () { settle(false); };
    document.head.appendChild(s);
  }

  /* 官方档案文本到位后，原位补全当前干员详情页（不重新入场、不跳回页首） */
  function refreshOperatorDetailInPlace() {
    if (!currentRoute || currentRoute.page !== "detail" || currentRoute.type !== "operator") return;
    var res = V.detail("operator", currentRoute.id);
    if (!res) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var seq = ++scrollRestoreSeq;
    app.innerHTML = res.html;
    app.setAttribute("data-page", "detail");
    var page = app.querySelector(".page");
    if (page) page.style.animation = "none";
    var arts = app.querySelectorAll(".op-stage-art .op-art-photo");
    for (var i = 0; i < arts.length; i++) arts[i].style.animation = "none";
    syncChapterArts();
    updateBookmarkCount();
    if (Math.abs(window.scrollY - y) > 1) instantScrollTo(y);
    window.requestAnimationFrame(function () {
      if (seq !== scrollRestoreSeq) return;
      if (Math.abs(window.scrollY - y) > 1) instantScrollTo(y);
      syncBackToTop();
    });
  }
  function storyNavKey(kind) {
    return kind === "main" ? "main" : kind === "story" ? "stories" : "events";
  }

  function updateNav(key) {
    TFG.qsa("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === key) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  // 瞬时滚动到指定位置：站点 html 开启了 scroll-behavior: smooth，路由切换必须绕开平滑动画
  function instantScrollTo(y) {
    try {
      window.scrollTo({ top: y, left: 0, behavior: "instant" });
    } catch (err) { /* 旧浏览器不支持 instant，走下方兜底 */ }
    if (Math.abs(window.scrollY - y) <= 1) return;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    if (window.getComputedStyle) window.getComputedStyle(root).scrollBehavior; // 强制刷新样式后再滚动
    window.scrollTo(0, y);
    root.style.scrollBehavior = prev;
  }

  /* ==========================================================================
     回到顶部悬浮按钮（可收起 / 展开）
     ========================================================================== */
  var toTopDock = document.getElementById("to-top-dock");
  var toTopToggle = document.getElementById("to-top-toggle");
  var toBackBtn = document.getElementById("to-back");
  var toTopTick = 0;
  var TO_TOP_THRESHOLD = 360;
  var TO_TOP_COLLAPSE_KEY = "tfg.toTopCollapsed";

  function syncBackToTop() {
    if (!toTopDock) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    toTopDock.classList.toggle("is-visible", y > TO_TOP_THRESHOLD);
  }

  function readToTopCollapsed() {
    try { return window.localStorage.getItem(TO_TOP_COLLAPSE_KEY) === "1"; } catch (err) { return false; }
  }

  function setToTopCollapsed(collapsed, persist) {
    if (!toTopDock) return;
    toTopDock.classList.toggle("is-collapsed", !!collapsed);
    toTopDock.setAttribute("data-collapsed", collapsed ? "true" : "false");
    if (toTopToggle) {
      var label = collapsed ? "展开回到顶部按钮" : "收起回到顶部按钮";
      toTopToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      toTopToggle.setAttribute("aria-label", label);
      toTopToggle.setAttribute("title", label);
    }
    if (persist) {
      try { window.localStorage.setItem(TO_TOP_COLLAPSE_KEY, collapsed ? "1" : "0"); } catch (err) { /* 隐私模式等写入失败时仅当前页面生效 */ }
    }
  }

  function queueBackToTop() {
    if (toTopTick) return;
    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 80); };
    toTopTick = raf(function () { toTopTick = 0; syncBackToTop(); });
  }

  function scrollPageToTop() {
    scrollRestoreSeq++;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { jumpToTop(); return; }
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    } catch (err) {
      window.scrollTo(0, 0);
    }
  }

  function jumpToTop() {
    scrollRestoreSeq++;
    instantScrollTo(0);
  }

  // v0.30.2：首页不渲染「返回上一页」按钮；其余页面保留并插回悬浮栏最左侧
  function syncBackControl(page) {
    if (!toTopDock || !toBackBtn) return;
    if (page === "home") {
      if (toBackBtn.parentNode) toBackBtn.parentNode.removeChild(toBackBtn);
    } else if (!toBackBtn.parentNode) {
      toTopDock.insertBefore(toBackBtn, toTopDock.firstChild);
    }
  }

  function normalizeHash(hash) {
    var h = String(hash || "");
    if (!h || h === "#" || h === "#/") return "#/home";
    return h;
  }

  // 筛选 / 搜索词变化只改写当前 URL（replaceState），不触发路由渲染：
  // 同步更新访问链末项，保证详情页点「返回」时能找回带筛选参数的地址并还原筛选状态
  function replaceHashKeepTrail(hash) {
    TFG.replaceHash(hash);
    var norm = normalizeHash(hash);
    if (navChain.length) {
      var last = navChain[navChain.length - 1];
      if (last === norm || last.split("?")[0] === norm.split("?")[0]) {
        if (last !== norm) { navChain[navChain.length - 1] = norm; saveReturnStore(); }
      }
    }
  }

  // 找到链接所属的卡片（列表卡片为 article / 整卡链接，详情页为人物、出场、关系等条目）
  function findReturnCard(link) {
    if (!link || !link.closest) return link || null;
    return link.closest("article, a.chapter-card, a.tl-card, a.lore-pick, a.mode-mini, a.editorial-row, a.entry-card, a.cast-card, a.relation-card, a.appearance-row, a.related-op, a.mini-link, a.fs-speaker") || link;
  }

  // 相对文档顶部的静态坐标（忽略 .page 入场动画的 transform 位移）
  function returnDocTop(el) {
    var y = 0, node = el;
    while (node) {
      y += node.offsetTop || 0;
      node = node.offsetParent;
    }
    return y;
  }

  // 离开页面前记录：页面滚动位置 + 被点击卡片在视口中的位置与文档坐标
  function captureReturnSnapshot(link, sourceHash) {
    var href = link.getAttribute("href") || "";
    if (href.indexOf("#/") !== 0) return;
    var card = findReturnCard(link);
    var y = window.scrollY || window.pageYOffset || 0;
    var docTop = card ? returnDocTop(card) : null;
    returnSnapshots[sourceHash] = {
      hash: sourceHash,
      scrollY: y,
      cardHref: href,
      cardViewportTop: docTop != null ? Math.round(docTop - y) : null,
      cardDocTop: docTop
    };
    saveReturnStore();
  }

  // 返回链接通常只写列表页基础地址（如 #/main），而离开列表时若带筛选状态（#/main?arc=…），
  // 快照按完整地址保存：从访问链末尾向前找同一列表页、带筛选参数且存有快照的地址
  function findReturnSnapshotHash(targetHash) {
    if (!targetHash) return "";
    if (returnSnapshots[targetHash] && navChain.indexOf(targetHash) !== -1) return targetHash;
    for (var i = navChain.length - 1; i >= 0; i--) {
      var h = navChain[i];
      if (h === targetHash) continue;
      if (h.indexOf(targetHash + "?") === 0 && returnSnapshots[h]) return h;
    }
    return "";
  }

  function pickReturnCard(snap) {
    if (!snap || !snap.cardHref || !app) return null;
    var anchors = app.querySelectorAll("a[href]");
    var cards = [];
    for (var i = 0; i < anchors.length; i++) {
      if (anchors[i].getAttribute("href") !== snap.cardHref) continue;
      var c = findReturnCard(anchors[i]);
      if (c && cards.indexOf(c) === -1) cards.push(c);
    }
    if (!cards.length) return null;
    if (cards.length === 1 || snap.cardDocTop == null) return cards[0];
    var best = cards[0], bestDist = Infinity;
    for (var j = 0; j < cards.length; j++) {
      var d = Math.abs(returnDocTop(cards[j]) - snap.cardDocTop);
      if (d < bestDist) { bestDist = d; best = cards[j]; }
    }
    return best;
  }

  function highlightReturnCard(card) {
    if (!card || !card.classList) return;
    var prev = app.querySelectorAll(".is-return-target");
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove("is-return-target");
    card.classList.add("is-return-target");
    if (returnHighlightTimer) window.clearTimeout(returnHighlightTimer);
    returnHighlightTimer = window.setTimeout(function () {
      if (card.classList) card.classList.remove("is-return-target");
      returnHighlightTimer = 0;
    }, 1900);
  }

  // 返回定位：优先把被点击的卡片还原到点击时的视口位置；找不到卡片时退回离开前的滚动位置
  function alignReturnPosition(snap, targetY, card) {
    var y = window.scrollY || window.pageYOffset || 0;
    if (card && document.documentElement.contains(card)) {
      var topOffset = snap && snap.cardViewportTop != null ? snap.cardViewportTop : 0;
      var want = Math.max(0, Math.round(returnDocTop(card) - topOffset));
      if (Math.abs(y - want) > 1) instantScrollTo(want);
      return want;
    }
    if (Math.abs(y - targetY) > 1) instantScrollTo(targetY);
    return targetY;
  }

  function restoreReturnPosition(snap, fallbackY) {
    var card = pickReturnCard(snap);
    var baseY = fallbackY != null ? fallbackY : (snap && snap.scrollY != null ? snap.scrollY : 0);
    var targetY = baseY;
    if (card) {
      var topOffset = snap && snap.cardViewportTop != null ? snap.cardViewportTop : 0;
      targetY = Math.max(0, Math.round(returnDocTop(card) - topOffset));
      highlightReturnCard(card);
    }
    instantScrollTo(targetY);
    var seq = ++scrollRestoreSeq;
    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 80); };
    // v0.30.5：入场动画、字体或封面图加载都可能改变文档高度，分三拍重新校准到目标位置
    var realign = function () {
      if (seq !== scrollRestoreSeq) return;
      alignReturnPosition(snap, targetY, card && document.documentElement.contains(card) ? card : null);
    };
    raf(realign);
    window.setTimeout(realign, 140);
    window.setTimeout(realign, 420);
  }

  // 返回上一页：优先使用浏览器历史；直接打开（无历史）时退回首页
  function goBackPage() {
    if (window.history && window.history.length > 1) {
      returnViaButton = true;
      window.history.back();
      window.setTimeout(function () { returnViaButton = false; }, 800);
      return;
    }
    if (location.hash && location.hash !== "#/" && location.hash !== "#/home") {
      pendingNavLink = false;
      location.hash = "#/home";
      return;
    }
    scrollPageToTop();
  }

  // 恢复到列表离开前的滚动位置：同步跳转一次，下一帧再校准一次（避免布局抖动）
  function restoreScroll(y) {
    instantScrollTo(y);
    var seq = ++scrollRestoreSeq;
    if (!window.requestAnimationFrame) return;
    window.requestAnimationFrame(function () {
      if (seq !== scrollRestoreSeq || !currentRoute || currentRoute.page !== "operators") return;
      if (Math.abs(window.scrollY - y) > 1) instantScrollTo(y);
    });
  }

  function cloneOpState() {
    var s = TFG.state.op;
    return { q: s.q, cls: s.cls, rarity: s.rarity, sort: s.sort };
  }

  function sameOpState(a, b) {
    return a.q === b.q && a.cls === b.cls && a.rarity === b.rarity && a.sort === b.sort;
  }

  function isDefaultOpState(s) {
    return !s.q && s.cls === "全部" && s.rarity === "全部" && s.sort === "default";
  }

  /* --------------------------------------------------------------------------
     v0.19：干员精英二立绘放大查看
     · 打开：读取详情 hero 立绘自身地址与主题变量，全屏浮层展示完整立绘；
     · 关闭：右上角关闭按钮 / 点击背景 / Esc 均可，关闭后焦点回到原立绘热区；
     · 打开期间锁定页面滚动、焦点限制在关闭按钮，路由切换时自动收起。
     -------------------------------------------------------------------------- */
  function openArtLightbox(trigger) {
    if (!artLightbox || !trigger) return;
    var holder = trigger.closest ? trigger.closest(".op-stage-art") : null;
    var img = holder ? holder.querySelector(".op-art-photo") : null;
    var src = img ? img.getAttribute("src") : "";
    if (!img || !src || holder.classList.contains("avatar-broken") || img.classList.contains("is-broken")) return;
    var name = trigger.getAttribute("data-art-name") || "";
    var en = trigger.getAttribute("data-art-en") || "";
    var label = trigger.getAttribute("data-art-label") || "精英二立绘";
    artLightboxTrigger = trigger;
    stopHeroRotation();
    closeMobileNav();
    artLightboxImg.setAttribute("src", src);
    artLightboxImg.setAttribute("alt", (name ? name + "的" : "") + label);
    artLightboxTitle.innerHTML = TFG.esc(name) + (en ? "<span>" + TFG.esc(en) + "</span>" : "");
    if (artLightboxKicker) artLightboxKicker.textContent = (label === "精英二立绘" ? "ELITE II PORTRAIT" : "OPERATOR PORTRAIT") + " / " + label;
    var hero = trigger.closest ? trigger.closest(".detail-hero--opstage") : null;
    artLightboxPanel.setAttribute("style", (hero && hero.getAttribute("style")) || "");
    artLightbox.hidden = false;
    document.body.classList.add("art-lightbox-open");
    // 立即把焦点移到关闭按钮（键盘打开后可直接 Enter / Esc 关闭），并保持焦点在浮层内
    if (artLightboxClose) artLightboxClose.focus({ preventScroll: true });
    window.requestAnimationFrame(function () {
      if (artLightboxClose && !artLightbox.hidden && document.activeElement !== artLightboxClose) artLightboxClose.focus({ preventScroll: true });
    });
  }

  function closeArtLightbox(restoreFocus) {
    if (!artLightbox || artLightbox.hidden) return;
    artLightbox.hidden = true;
    document.body.classList.remove("art-lightbox-open");
    artLightboxImg.removeAttribute("src");
    artLightboxImg.setAttribute("alt", "");
    var back = artLightboxTrigger;
    artLightboxTrigger = null;
    if (restoreFocus !== false && back && document.contains(back) && typeof back.focus === "function") {
      back.focus({ preventScroll: true });
    }
  }

  function handleRoute() {
    closeArtLightbox(false);
    closeSearch(false, true);
    closeMobileNav();
    stopHeroRotation();
    stopEntryBgRotation();
    pendingStoryLoad = "";

    var route = parseRoute();
    var prevRoute = currentRoute;
    var fromLinkNav = pendingNavLink;
    pendingNavLink = false;
    var viaBackButton = returnViaButton;
    returnViaButton = false;
    var restoreCtx = null;
    var html = "", title = "泰拉攻略站 · 明日方舟剧情与人物档案站", navKey = "";

    // 从干员列表进入干员详情：记下列表离开时的快照；离开详情进入其他板块时丢弃
    if (prevRoute && prevRoute.page === "operators" && route.page === "detail" && route.type === "operator") {
      opListReturn = pendingOpExit || { hash: TFG.buildHash("operators"), scrollY: window.scrollY, state: cloneOpState() };
    }
    pendingOpExit = null;
    if (route.page !== "detail" && route.page !== "operators") opListReturn = null;
    else if (route.page === "detail" && route.type !== "operator") opListReturn = null;

    if (route.page === "home") {
      html = V.home();
      title = "首页 · 泰拉攻略站";
      navKey = "home";
    } else if (route.page === "operators") {
      var fromOpDetail = prevRoute && prevRoute.page === "detail" && prevRoute.type === "operator";
      if (fromOpDetail && opListReturn) {
        var saved = opListReturn;
        opListReturn = null;
        TFG.applyRouteFilters(route);
        var routeState = TFG.state.op;
        // 目标 URL 无筛选参数（返回链接 / 面包屑）或与离开时筛选一致（浏览器后退）时恢复列表状态与滚动位置；
        // 明确指向另一组筛选条件时按目标 URL 正常渲染并回到顶部，避免覆盖历史记录里的其他列表状态
        if (isDefaultOpState(routeState) || sameOpState(routeState, saved.state)) {
          TFG.state.op = { q: saved.state.q, cls: saved.state.cls, rarity: saved.state.rarity, sort: saved.state.sort };
          if (window.location.hash !== saved.hash) replaceHashKeepTrail(saved.hash);
          restoreCtx = saved;
        }
      } else {
        TFG.applyRouteFilters(route);
      }
      html = V.operators();
      title = "干员档案 · 泰拉攻略站";
      navKey = "operators";
    } else if (route.page === "main") {
      TFG.applyRouteFilters(route);
      html = V.main();
      title = "主线剧情 · 泰拉攻略站";
      navKey = "main";
    } else if (route.page === "stories") {
      TFG.applyRouteFilters(route);
      html = V.stories();
      title = "支线剧情 · 泰拉攻略站";
      navKey = "stories";
    } else if (route.page === "events") {
      TFG.applyRouteFilters(route);
      html = V.events();
      title = "活动档案 · 泰拉攻略站";
      navKey = "events";
    } else if (route.page === "modes") {
      TFG.applyRouteFilters(route);
      html = V.modes();
      title = "玩法分区 · 泰拉攻略站";
      navKey = "modes";
    } else if (route.page === "bookmarks") {
      TFG.applyRouteFilters(route);
      html = V.bookmarks();
      title = "我的收藏 · 泰拉攻略站";
      navKey = "bookmarks";
    } else if (route.page === "detail") {
      var res = V.detail(route.type, route.id);
      if (res) {
        html = res.html;
        var kind = TFG.KINDS[route.type];
        title = res.title + " · " + kind.label + " · 泰拉攻略站";
        navKey = kind.section;
      } else {
        html = V.notFound();
        title = "未找到档案 · 泰拉攻略站";
      }
    } else if (route.page === "story") {
      var fsKind = route.kind || "event";
      var fsId = route.id || "";
      var fsItem = TFG.findById(fsKind, fsId);
      if (!fsItem) {
        html = V.notFound();
        title = "未找到档案 · 泰拉攻略站";
      } else if (storyNeedsLoad(fsKind, fsId)) {
        html = V.storyLoading(fsKind, fsId);
        title = (fsKind === "main" ? fsItem.ep + " " + fsItem.title : fsItem.title) + " · 完整故事 · 泰拉攻略站";
        navKey = storyNavKey(fsKind);
        var token = fsKind + ":" + fsId + "#" + Date.now();
        pendingStoryLoad = token;
        if (fsKind === "event") {
          loadFullStories(function (ok) {
            if (pendingStoryLoad !== token) return;
            if (ok) { handleRoute(); return; }
            var failRes = V.fullStory(fsKind, fsId, { loadError: true });
            if (!failRes) { handleRoute(); return; }
            app.innerHTML = failRes.html;
            app.setAttribute("data-page", "story");
            updateNav(storyNavKey(fsKind));
            document.title = failRes.title + " · 泰拉攻略站";
            jumpToTop();
            app.focus({ preventScroll: true });
            updateBookmarkCount();
            syncBackToTop();
          });
          return;
        }
        loadFullStoryChunk(fsKind, fsId, function (ok) {
          if (pendingStoryLoad !== token) return;
          if (ok) { handleRoute(); return; }
          var failRes = V.fullStory(fsKind, fsId, { loadError: true });
          if (!failRes) { handleRoute(); return; }
          app.innerHTML = failRes.html;
          app.setAttribute("data-page", "story");
          updateNav(storyNavKey(fsKind));
          document.title = failRes.title + " · 泰拉攻略站";
          jumpToTop();
          app.focus({ preventScroll: true });
          updateBookmarkCount();
          syncBackToTop();
        });
      } else {
        var fullRes = V.fullStory(fsKind, fsId);
        if (fullRes) {
          html = fullRes.html;
          title = fullRes.title + " · 泰拉攻略站";
          navKey = storyNavKey(fsKind);
        } else {
          html = V.notFound();
          title = "未找到档案 · 泰拉攻略站";
        }
      }
    } else {
      html = V.notFound();
      title = "未找到页面 · 泰拉攻略站";
    }

    var currentHashKey = normalizeHash(window.location.hash);
    var isSameRenderedHash = !!lastRenderedHash && lastRenderedHash === currentHashKey;
    var returnSnap = null;
    if ((viaBackButton || (!fromLinkNav && prevRoute && !isSameRenderedHash)) && returnSnapshots[currentHashKey]) {
      returnSnap = returnSnapshots[currentHashKey];
    }

    app.innerHTML = html;
    app.setAttribute("data-page", route.page);
    updateNav(navKey);
    document.title = title;
    syncChapterArts();
    if (restoreCtx || returnSnap) {
      app.focus({ preventScroll: true });
      restoreReturnPosition(returnSnap, restoreCtx ? restoreCtx.scrollY : null);
    } else {
      jumpToTop();
      app.focus({ preventScroll: true });
    }
    currentRoute = route;
    lastRenderedHash = normalizeHash(window.location.hash);
    if (!isSameRenderedHash) {
      var chainIdx = navChain.indexOf(currentHashKey);
      if (chainIdx !== -1) {
        navChain = navChain.slice(0, chainIdx + 1);
      } else {
        navChain.push(currentHashKey);
        if (navChain.length > 40) navChain.shift();
      }
      saveReturnStore();
    }
    syncBackControl(route.page);
    updateBookmarkCount();
    syncBackToTop();

    if (route.page === "home") {
      initHeroHover();
      startHeroRotation();
      initEntryBgHover();
      startEntryBgRotation();
    }
    maybePreloadArchives(route);
  }

  function rerenderStatic(html) {
    app.innerHTML = html;
    syncChapterArts();
    var page = app.querySelector(".page");
    if (page) page.style.animation = "none";
    updateBookmarkCount();
  }

  // 剧情篇章立绘加载状态：成功 → 宿主加 is-art-ready（淡入并切换浅色文字蒙版）；
  // 失败或未加载 → 保持原主题渐变 + 大字代号占位，不出现破图
  function syncChapterArt(img) {
    if (!img || !img.classList || !img.classList.contains("chapter-art-img")) return;
    var host = img.closest ? img.closest(".has-chapter-art") : null;
    if (!host) return;
    if (!img.complete) {
      if (img.classList.contains("is-error")) {
        host.classList.add("is-art-error");
        host.classList.remove("is-art-ready");
      }
      return;
    }
    var ok = img.naturalWidth > 0 && !img.classList.contains("is-error");
    img.classList.toggle("is-loaded", ok);
    img.classList.toggle("is-error", !ok);
    host.classList.toggle("is-art-ready", ok);
    host.classList.toggle("is-art-error", !ok);
  }

  function syncChapterArts() {
    TFG.qsa(".chapter-art-img", app).forEach(syncChapterArt);
  }

  /* ==========================================================================
     列表筛选局部刷新
     ========================================================================== */
  function refreshListing(scope) {
    var cfg = LISTING[scope];
    if (!cfg) return;
    var parts;
    if (scope === "op") parts = V.operatorParts();
    else if (scope === "story") parts = V.storyParts();
    else if (scope === "event") parts = V.eventParts();
    else if (scope === "mode") parts = V.modeParts();

    if (scope === "event") {
      var yearsEl = document.getElementById(cfg.years);
      var typesEl = document.getElementById(cfg.types);
      if (yearsEl) yearsEl.innerHTML = parts.years;
      if (typesEl) typesEl.innerHTML = parts.types;
    } else {
      var filtersEl = document.getElementById(cfg.filters);
      if (filtersEl) filtersEl.innerHTML = parts.filters;
    }
    var metaEl = document.getElementById(cfg.meta);
    var bodyEl = document.getElementById(cfg.body);
    if (metaEl) metaEl.innerHTML = parts.meta;
    if (bodyEl) bodyEl.innerHTML = parts.body;

    var input = document.getElementById(cfg.input);
    if (input) {
      var field = input.closest(".search-field");
      if (field) field.classList.toggle("has-value", !!input.value);
    }
  }

  function restoreChipFocus(scope, key, value) {
    var match = null;
    TFG.qsa('[data-action="set-filter"][data-scope="' + scope + '"][data-key="' + key + '"]').forEach(function (el) {
      if (el.getAttribute("data-value") === value) match = el;
    });
    if (match) match.focus({ preventScroll: true });
  }

  function setFilter(scope, key, value) {
    var st = TFG.state[scope];
    if (!st || !(key in st)) return;
    st[key] = value;
    replaceHashKeepTrail(TFG.buildHash(PAGE_FOR_SCOPE[scope]));

    if (scope === "op" || scope === "story" || scope === "event" || scope === "mode") {
      refreshListing(scope);
      restoreChipFocus(scope, key, value);
    } else if (scope === "main") {
      rerenderStatic(V.main());
      restoreChipFocus(scope, key, value);
    } else if (scope === "saved") {
      rerenderStatic(V.bookmarks());
      restoreChipFocus(scope, key, value);
    }
  }

  function resetFilters(scope) {
    if (!DEFAULTS[scope]) return;
    TFG.state[scope] = DEFAULTS[scope]();
    replaceHashKeepTrail(TFG.buildHash(PAGE_FOR_SCOPE[scope]));

    if (scope === "op" || scope === "story" || scope === "event" || scope === "mode") {
      var cfg = LISTING[scope];
      var input = document.getElementById(cfg.input);
      if (input) {
        input.value = "";
        var field = input.closest(".search-field");
        if (field) field.classList.remove("has-value");
      }
      refreshListing(scope);
      if (input) input.focus({ preventScroll: true });
    } else if (scope === "main") {
      rerenderStatic(V.main());
      restoreChipFocus("main", "arc", "全部");
    } else if (scope === "saved") {
      rerenderStatic(V.bookmarks());
      restoreChipFocus("saved", "type", "all");
    }
  }

  function clearFilterSearch(scope) {
    var cfg = LISTING[scope];
    if (!cfg) return;
    TFG.state[scope].q = "";
    replaceHashKeepTrail(TFG.buildHash(PAGE_FOR_SCOPE[scope]));
    var input = document.getElementById(cfg.input);
    if (input) {
      input.value = "";
      var field = input.closest(".search-field");
      if (field) field.classList.remove("has-value");
      refreshListing(scope);
      input.focus({ preventScroll: true });
    }
  }

  /* ==========================================================================
     收藏
     ========================================================================== */
  function updateBookmarkCount() {
    var el = document.getElementById("bookmark-count");
    if (!el) return;
    var count = TFG.bookmarks.length;
    el.textContent = count > 99 ? "99+" : String(count);
    el.setAttribute("data-count", count === 0 ? "0" : "1");
  }

  function syncBookmarkButtons(type, id, saved) {
    TFG.qsa('[data-action="toggle-bookmark"]').forEach(function (btn) {
      if (btn.getAttribute("data-type") !== type || btn.getAttribute("data-id") !== id) return;
      var title = btn.getAttribute("data-title") || "";
      btn.classList.toggle("is-saved", saved);
      btn.setAttribute("aria-pressed", String(saved));
      if (btn.hasAttribute("data-bookmark-action")) {
        var span = btn.querySelector("span");
        if (span) span.textContent = saved ? "已收藏 · 点击取消" : "收藏此档案";
      } else {
        btn.setAttribute("aria-label", (saved ? "取消收藏：" : "收藏：") + title);
      }
    });
  }

  function handleBookmark(btn) {
    var type = btn.getAttribute("data-type");
    var id = btn.getAttribute("data-id");
    var title = btn.getAttribute("data-title") || "";
    if (!type || !id) return;
    var saved = TFG.toggleBookmark(type, id);
    updateBookmarkCount();
    TFG.toast((saved ? "已收藏：" : "已移除收藏：") + title);

    var route = parseRoute();
    if (route.page === "bookmarks") {
      rerenderStatic(V.bookmarks());
    } else {
      syncBookmarkButtons(type, id, saved);
    }
  }

  /* ==========================================================================
     剧透折叠 / 首页年份 / 英雄面板轮播
     ========================================================================== */
  function toggleSpoiler(btn) {
    var fold = btn.closest("[data-spoiler-fold]");
    var box = fold || btn.closest(".spoiler");
    if (!box) return;
    var body = box.querySelector(fold ? ".spoiler-fold-body" : ".spoiler-body");
    if (!body) return;
    var willShow = body.hidden;
    body.hidden = !willShow;
    btn.setAttribute("aria-expanded", String(willShow));
    if (fold) {
      var label = btn.querySelector(".spoiler-toggle-label");
      var text = willShow
        ? (box.getAttribute("data-label-expanded") || "收起剧透")
        : (box.getAttribute("data-label-collapsed") || "展开剧透");
      if (label) label.textContent = text;
      else btn.textContent = text;
      box.classList.toggle("is-open", willShow);
    } else {
      btn.textContent = willShow ? "收起剧透" : "显示剧透";
      box.classList.toggle("is-open", willShow);
    }
  }

  function setHomeYear(year) {
    TFG.state.homeYear = Number(year) || year;
    var rail = TFG.qs(".year-rail");
    var activeBtn = null;
    if (rail) {
      TFG.qsa(".year-btn", rail).forEach(function (btn) {
        var active = btn.getAttribute("data-year") === String(year);
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        if (active) activeBtn = btn;
      });
    }
    var panel = document.getElementById("home-timeline-panel");
    if (panel) {
      panel.innerHTML = V.homeTimelinePanel();
      syncChapterArts();
    }
    if (activeBtn && rail && rail.scrollWidth > rail.clientWidth + 4) {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      activeBtn.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }

  function setHero(index) {
    var slides = V.heroSlides();
    if (!slides.length) return;
    var idx = ((index % slides.length) + slides.length) % slides.length;
    TFG.state.heroIndex = idx;
    var ev = slides[idx];
    var pal = ev.theme || TFG.eventTheme("mini");
    var term = document.getElementById("hero-terminal");
    if (term) {
      term.style.setProperty("--t-a", pal.a);
      term.style.setProperty("--t-b", pal.b);
      term.style.setProperty("--t-ink", pal.ink);
      TFG.qsa('[data-action="hero-go"]', term).forEach(function (dot, i) {
        var active = i === idx;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });
    }
    var feature = document.getElementById("hero-feature");
    if (feature) feature.innerHTML = V.heroFeature(ev);
  }

  function stepHero(delta) { setHero(TFG.state.heroIndex + (delta || 1)); }

  function stopHeroRotation() {
    if (heroTimer) {
      window.clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function startHeroRotation() {
    stopHeroRotation();
    if (!document.getElementById("hero-feature")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    heroTimer = window.setInterval(function () {
      if (document.body.classList.contains("search-open") || document.body.classList.contains("nav-open")) return;
      stepHero(1);
    }, 6500);
  }

  function restartHeroTimer() {
    if (heroTimer) startHeroRotation();
  }

  function initHeroHover() {
    var term = document.getElementById("hero-terminal");
    if (!term) return;
    // 预载其余展示项的主题立绘，切换展示时背景可立即交叉淡入
    V.heroSlides().forEach(function (s) {
      if (s.art && s.art.src) { var pre = new Image(); pre.src = s.art.src; }
    });
    term.addEventListener("mouseenter", stopHeroRotation);
    term.addEventListener("mouseleave", function () {
      if (parseRoute().page === "home" && !heroTimer) startHeroRotation();
    });
  }

  /* ==========================================================================
     资料分区五卡背景轮播（v0.31）
     · 卡片 .entry-bg 内的 .entry-bg-slide 由 is-active 切换，CSS 负责 1.15s 透明度交叉淡入；
     · 每 4.2s 推进一张，悬停 / 键盘聚焦卡片区、搜索或导航浮层打开、页面不可见时暂停；
     · 遵循 prefers-reduced-motion：减少动效偏好下不启动轮播，仅保留首张背景。
     ========================================================================== */
  function advanceEntryBg() {
    var cards = app ? TFG.qsa("[data-entry-bg]", app) : [];
    for (var i = 0; i < cards.length; i++) {
      var slides = TFG.qsa(".entry-bg-slide", cards[i]);
      if (slides.length < 2) continue;
      var cur = 0;
      for (var j = 0; j < slides.length; j++) {
        if (slides[j].classList.contains("is-active")) { cur = j; break; }
      }
      var next = slides[(cur + 1) % slides.length];
      slides[cur].classList.remove("is-active");
      next.classList.add("is-active");
    }
  }

  function stopEntryBgRotation() {
    if (entryBgTimer) {
      window.clearInterval(entryBgTimer);
      entryBgTimer = null;
    }
  }

  function preloadEntryBg() {
    if (!app) return;
    TFG.qsa("[data-entry-bg] img", app).forEach(function (img) {
      if (img.decode) { try { img.decode().catch(function () {}); } catch (err) { /* 忽略 */ } }
    });
  }

  function startEntryBgRotation() {
    stopEntryBgRotation();
    entryBgPaused = false;
    if (!app || !app.querySelector("[data-entry-bg]")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    preloadEntryBg();
    entryBgTimer = window.setInterval(function () {
      if (document.hidden || entryBgPaused) return;
      if (document.body.classList.contains("search-open") || document.body.classList.contains("nav-open")) return;
      if (parseRoute().page !== "home") return;
      advanceEntryBg();
    }, 4200);
  }

  function initEntryBgHover() {
    var grid = app ? app.querySelector(".entry-grid") : null;
    if (!grid || grid.getAttribute("data-entry-hover") === "1") return;
    grid.setAttribute("data-entry-hover", "1");
    grid.addEventListener("mouseenter", function () { entryBgPaused = true; });
    grid.addEventListener("mouseleave", function () { entryBgPaused = false; });
    grid.addEventListener("focusin", function () { entryBgPaused = true; });
    grid.addEventListener("focusout", function () { entryBgPaused = false; });
  }

  /* ==========================================================================
     移动端导航
     ========================================================================== */
  function toggleMobileNav(force) {
    var open = typeof force === "boolean" ? force : !document.body.classList.contains("nav-open");
    if (open) closeSearch(false, true);
    document.body.classList.toggle("nav-open", open);
    var btn = TFG.qs('[data-action="toggle-mobile-nav"]');
    if (btn) {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    }
  }

  function closeMobileNav() {
    if (document.body.classList.contains("nav-open")) toggleMobileNav(false);
  }

  /* ==========================================================================
     全站检索浮层
     ========================================================================== */
  function syncSearchTabs() {
    TFG.qsa("#search-tabs .search-tab").forEach(function (tab) {
      var active = tab.getAttribute("data-type") === searchState.type;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
  }

  function renderSearch() {
    var q = searchState.q.trim();
    var type = searchState.type;

    if (!q) {
      searchState.results = [];
      searchResults.innerHTML = '<div class="search-suggest"><h4>POPULAR / 热门检索</h4><div class="suggest-chips">' +
        TFG.popularSearches.map(function (k) {
          return '<button type="button" class="suggest-chip" data-action="suggest-search" data-q="' + TFG.esc(k) + '">' + TFG.esc(k) + "</button>";
        }).join("") + '</div><p class="search-suggest-tip">试试直接输入干员或剧情人物（塔露拉、冻河、不死的黑蛇）、章节标题（巴别塔）、活动名（时间啊，向前！）、玩法名（集成战略）或年份（2026）。<br>检索范围覆盖干员档案、主线剧情、支线剧情、活动档案与玩法分区，并包括剧情解析中的人物与世界观文本，结果按相关度排序。</p></div>';
      return;
    }

    var results = TFG.searchAll(q, type);
    searchState.results = results.slice(0, 40);
    if (searchState.active >= searchState.results.length) searchState.active = 0;

    if (!results.length) {
      searchResults.innerHTML = '<div class="search-empty"><strong>没有找到“' + TFG.esc(q) + '”</strong><span>换一个更短的关键词，或切换到“全部”范围再试试。</span></div>';
      return;
    }

    var html = '<div class="search-count">FOUND ' + results.length + " ENTRIES" + (results.length > 40 ? " · 显示前 40 条" : "") + "</div>";
    html += searchState.results.map(function (item, i) {
      var kind = TFG.KINDS[item.kind];
      var active = i === searchState.active;
      return '<button type="button" class="search-result' + (active ? " is-active" : "") + '" data-action="open-search-result" data-index="' + i + '">' +
        '<span class="sr-badge" data-kind="' + item.kind + '">' + kind.badge + "</span>" +
        '<span class="sr-main"><span class="sr-title">' + TFG.highlight(item.title, q) + '</span><span class="sr-sub">' + TFG.esc(item.subtitle) + "</span></span>" +
        '<span class="sr-arrow">' + TFG.icon("arrowUpRight") + "</span></button>";
    }).join("");
    searchResults.innerHTML = html;
    searchResults.scrollTop = 0;
  }

  function updateSearchActive(scroll) {
    TFG.qsa(".search-result", searchResults).forEach(function (btn) {
      var active = Number(btn.getAttribute("data-index")) === searchState.active;
      btn.classList.toggle("is-active", active);
      if (active && scroll) btn.scrollIntoView({ block: "nearest" });
    });
  }

  function openSearch(prefill) {
    lastFocus = document.activeElement;
    stopHeroRotation();
    closeMobileNav();
    searchState = { q: typeof prefill === "string" ? prefill : "", type: "all", active: 0, results: [] };
    searchInput.value = searchState.q;
    syncSearchTabs();
    searchModal.hidden = false;
    document.body.classList.add("search-open");
    renderSearch();
    window.requestAnimationFrame(function () {
      searchInput.focus({ preventScroll: true });
      if (searchInput.value) searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
    });
  }

  function closeSearch(restoreFocus, skipResume) {
    if (searchModal.hidden) return;
    searchModal.hidden = true;
    document.body.classList.remove("search-open");
    var back = lastFocus;
    lastFocus = null;
    if (restoreFocus !== false && back && document.contains(back) && typeof back.focus === "function") {
      back.focus({ preventScroll: true });
    }
    if (!skipResume && parseRoute().page === "home") startHeroRotation();
  }

  function setSearchType(type) {
    searchState.type = type || "all";
    searchState.active = 0;
    syncSearchTabs();
    renderSearch();
    if (!searchModal.hidden) searchInput.focus({ preventScroll: true });
  }

  function setSearchQuery(q) {
    searchState.q = q || "";
    searchState.active = 0;
    searchInput.value = searchState.q;
    renderSearch();
    searchInput.focus({ preventScroll: true });
    searchInput.setSelectionRange(searchState.q.length, searchState.q.length);
  }

  function openSearchResult(index) {
    var item = searchState.results[index];
    if (!item) return;
    closeSearch(false, true);
    if (window.location.hash === item.href) {
      pendingNavLink = true;
      handleRoute();
    } else {
      pendingNavLink = true;
      window.location.hash = item.href;
    }
  }

  function trapSearchFocus(ev) {
    var focusables = TFG.qsa('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', searchPanel).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (ev.shiftKey && (document.activeElement === first || !searchPanel.contains(document.activeElement))) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  /* ==========================================================================
     事件委托
     ========================================================================== */
  // 离开任意页面时记录当前滚动位置与点击的卡片，供「返回上一页」/ 浏览器后退还原定位；
  // 普通链接点击会置 pendingNavLink，让目标页按原行为回到页首，不误用旧快照
  document.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var link = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var route = parseRoute();
    if (route.page === "operators") {
      if (href.indexOf("#/detail/operator/") === 0) {
        pendingOpExit = { hash: TFG.buildHash("operators"), scrollY: window.scrollY, state: cloneOpState() };
      }
    }
    if (opListReturn && route.page === "detail" && route.type === "operator" && !link.hasAttribute("data-op-return")) {
      if (href === "#/operators" || href.indexOf("#/operators?") === 0) opListReturn = null;
    }
    if (href.indexOf("#/") === 0 && link.target !== "_blank" && !link.hasAttribute("download")) {
      var sourceHash = normalizeHash(window.location.hash);
      var targetHash = normalizeHash(href);
      if (targetHash !== sourceHash) {
        // 页内「返回XX」等返回链接与悬浮栏「返回上一页」同逻辑：按离开时的快照还原卡片位置与高亮；
        // 列表离开时带筛选参数的情况，跳回带参数的地址（applyRouteFilters 会还原筛选状态）；
        // 没有对应快照（如直接打开该页）时仍按普通导航回到页首
        if (link.hasAttribute("data-return-link")) {
          var snapHash = findReturnSnapshotHash(targetHash);
          if (snapHash) {
            pendingNavLink = false;
            returnViaButton = true;
            if (snapHash !== targetHash) {
              ev.preventDefault();
              window.location.hash = snapHash;
            }
            return;
          }
        }
        captureReturnSnapshot(link, sourceHash);
        pendingNavLink = true;
      }
    }
  });

  // v0.25：卫戍协议羁绊图鉴——点击羁绊按钮切换当前分组下的详情面板
  function selectBond(btn) {
    var board = btn.closest ? btn.closest(".bond-board") : null;
    if (!board) return;
    var targetId = btn.getAttribute("data-bond-target");
    var chips = board.querySelectorAll(".bond-chip");
    for (var i = 0; i < chips.length; i++) {
      var active = chips[i] === btn;
      chips[i].classList.toggle("is-active", active);
      chips[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
    var panels = board.querySelectorAll(".bond-panel");
    for (var j = 0; j < panels.length; j++) {
      if (panels[j].id === targetId) panels[j].removeAttribute("hidden");
      else panels[j].setAttribute("hidden", "");
    }
  }

  function selectBoard(btn, boardSel, chipSel, panelSel, attr) {
    var board = btn.closest ? btn.closest(boardSel) : null;
    if (!board) return;
    var targetId = btn.getAttribute(attr);
    var chips = board.querySelectorAll(chipSel);
    for (var i = 0; i < chips.length; i++) {
      var active = chips[i] === btn;
      chips[i].classList.toggle("is-active", active);
      chips[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
    var panels = board.querySelectorAll(panelSel);
    for (var j = 0; j < panels.length; j++) {
      if (panels[j].id === targetId) panels[j].removeAttribute("hidden");
      else panels[j].setAttribute("hidden", "");
    }
  }

  document.addEventListener("click", function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest("[data-action]") : null;
    if (!target) return;
    var action = target.getAttribute("data-action");

    switch (action) {
      case "select-bond":
        ev.preventDefault();
        selectBond(target);
        break;
      case "select-strategy":
        ev.preventDefault();
        selectBoard(target, ".strategy-board", ".strategy-chip", ".strategy-panel", "data-strategy-target");
        break;
      case "select-boss":
        ev.preventDefault();
        selectBoard(target, ".boss-board", ".boss-chip", ".boss-panel", "data-boss-target");
        break;
      case "open-search":
        ev.preventDefault();
        openSearch();
        break;
      case "open-art-lightbox":
        ev.preventDefault();
        openArtLightbox(target);
        break;
      case "close-art-lightbox":
        ev.preventDefault();
        closeArtLightbox();
        break;
      case "close-search":
        ev.preventDefault();
        closeSearch();
        break;
      case "skip-to-main":
        ev.preventDefault();
        app.focus({ preventScroll: true });
        jumpToTop();
        break;
      case "go-back":
        ev.preventDefault();
        goBackPage();
        break;
      case "scroll-to-top":
        ev.preventDefault();
        scrollPageToTop();
        break;
      case "toggle-to-top":
        ev.preventDefault();
        setToTopCollapsed(!(toTopDock && toTopDock.classList.contains("is-collapsed")), true);
        break;
      case "toggle-mobile-nav":
        toggleMobileNav();
        break;
      case "close-mobile-nav":
        closeMobileNav();
        break;
      case "set-filter":
        setFilter(target.getAttribute("data-scope"), target.getAttribute("data-key"), target.getAttribute("data-value"));
        break;
      case "reset-filters":
        resetFilters(target.getAttribute("data-scope"));
        break;
      case "clear-filter-search":
        clearFilterSearch(target.getAttribute("data-scope"));
        break;
      case "toggle-bookmark":
        handleBookmark(target);
        break;
      case "toggle-spoiler":
        toggleSpoiler(target);
        break;
      case "fs-jump":
        ev.preventDefault();
        var fsTargetId = target.getAttribute("data-target");
        var fsTarget = fsTargetId ? document.getElementById(fsTargetId) : null;
        if (fsTarget) {
          var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          fsTarget.setAttribute("tabindex", "-1");
          fsTarget.focus({ preventScroll: true });
          fsTarget.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        }
        break;
      case "retry-archives":
        ev.preventDefault();
        archivesState = "idle";
        window.ARK_ARCHIVES_ERROR = false;
        if (currentRoute && currentRoute.page === "detail" && currentRoute.type === "operator") refreshOperatorDetailInPlace();
        loadArchives();
        break;
      case "retry-fullstory":
        ev.preventDefault();
        handleRoute();
        break;
      case "set-home-year":
        setHomeYear(target.getAttribute("data-year"));
        break;
      case "hero-step":
        stepHero(parseInt(target.getAttribute("data-step"), 10) || 1);
        restartHeroTimer();
        break;
      case "hero-go":
        setHero(parseInt(target.getAttribute("data-index"), 10) || 0);
        restartHeroTimer();
        break;
      case "set-search-type":
        setSearchType(target.getAttribute("data-type"));
        break;
      case "suggest-search":
        setSearchQuery(target.getAttribute("data-q") || "");
        break;
      case "open-search-result":
        openSearchResult(parseInt(target.getAttribute("data-index"), 10) || 0);
        break;
      default:
        break;
    }
  });

  document.addEventListener("input", function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.matches && t.matches("[data-filter-search]")) {
      var scope = t.getAttribute("data-filter-search");
      if (!TFG.state[scope]) return;
      TFG.state[scope].q = t.value;
      replaceHashKeepTrail(TFG.buildHash(PAGE_FOR_SCOPE[scope]));
      var field = t.closest(".search-field");
      if (field) field.classList.toggle("has-value", !!t.value);
      refreshListing(scope);
    } else if (t.id === "global-search-input") {
      searchState.q = t.value;
      searchState.active = 0;
      renderSearch();
    }
  });

  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (!t || !t.matches || !t.matches("[data-filter-select]")) return;
    var parts = t.getAttribute("data-filter-select").split(":");
    var scope = parts[0], key = parts[1];
    if (!TFG.state[scope] || !(key in TFG.state[scope])) return;
    TFG.state[scope][key] = t.value;
    replaceHashKeepTrail(TFG.buildHash(PAGE_FOR_SCOPE[scope]));
    refreshListing(scope);
  });

  document.addEventListener("keydown", function (ev) {
    if (artLightbox && !artLightbox.hidden) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeArtLightbox();
        return;
      }
      if (ev.key === "Tab") {
        ev.preventDefault();
        if (artLightboxClose) artLightboxClose.focus({ preventScroll: true });
        return;
      }
      return;
    }
    if (!searchModal.hidden) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeSearch();
        return;
      }
      if (ev.key === "Tab") {
        trapSearchFocus(ev);
        return;
      }
      if (ev.target === searchInput) {
        if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
          if (!searchState.results.length) return;
          ev.preventDefault();
          var len = searchState.results.length;
          searchState.active = (searchState.active + (ev.key === "ArrowDown" ? 1 : -1) + len) % len;
          updateSearchActive(true);
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          openSearchResult(searchState.active);
        }
      }
      return;
    }

    var t = ev.target || {};
    var tag = String(t.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable;
    if ((ev.key === "/" && !typing && !ev.ctrlKey && !ev.metaKey && !ev.altKey) || ((ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === "k")) {
      ev.preventDefault();
      openSearch();
      return;
    }
    if (ev.key === "Escape" && document.body.classList.contains("nav-open")) {
      closeMobileNav();
    }
  });

  /* v0.32：悬停 / 聚焦干员入口时预载精英二立绘，进入详情页即可直接命中缓存 */
  function operatorIdFromEvent(ev) {
    var t = ev.target;
    if (!t || !t.closest) return "";
    var link = t.closest('a[href^="#/detail/operator/"]');
    if (!link) {
      var card = t.closest(".op-card, .related-op");
      if (card) link = card.matches && card.matches('a[href^="#/detail/operator/"]') ? card : (card.querySelector ? card.querySelector('a[href^="#/detail/operator/"]') : null);
    }
    if (!link) return "";
    var m = String(link.getAttribute("href") || "").match(/^#\/detail\/operator\/([^/?#]+)/);
    if (!m) return "";
    try { return decodeURIComponent(m[1]); } catch (err) { return m[1]; }
  }
  function prefetchOperatorPortrait(ev) {
    var id = operatorIdFromEvent(ev);
    if (id) TFG.preloadPortrait(id, "e2");
  }
  document.addEventListener("pointerover", prefetchOperatorPortrait, { passive: true });
  document.addEventListener("focusin", prefetchOperatorPortrait);
  document.addEventListener("touchstart", prefetchOperatorPortrait, { passive: true });

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("scroll", queueBackToTop, { passive: true });
  window.addEventListener("resize", queueBackToTop);

  // 干员头像 / 立绘与篇章立绘加载状态（捕获阶段监听，覆盖懒加载图片）
  document.addEventListener("load", function (ev) {
    var t = ev.target;
    if (!t || t.tagName !== "IMG" || !t.classList) return;
    if (t.classList.contains("avatar-img")) t.classList.add("is-loaded");
    else if (t.classList.contains("chapter-art-img")) {
      t.classList.remove("is-error");
      t.classList.add("is-loaded");
      syncChapterArt(t);
    }
  }, true);
  document.addEventListener("error", function (ev) {
    var t = ev.target;
    if (!t || t.tagName !== "IMG" || !t.classList) return;
    if (t.classList.contains("avatar-img")) {
      // v0.32：本地 WebP 加载失败时先回退远程原图，远程也失败才判定破图并交给字形兜底
      var remote = t.getAttribute("data-remote-src");
      if (remote && t.getAttribute("src") !== remote) {
        t.removeAttribute("data-remote-src");
        t.classList.remove("is-error");
        t.src = remote;
        return;
      }
      t.classList.add("is-broken");
      var brokenHost = t.closest ? t.closest(".op-stage-art, .op-visual") : null;
      if (brokenHost) brokenHost.classList.add("avatar-broken");
      else if (t.parentElement) t.parentElement.classList.add("avatar-broken");
    } else if (t.classList.contains("chapter-art-img")) {
      t.classList.add("is-error");
      t.classList.remove("is-loaded");
      syncChapterArt(t);
    }
  }, true);

  window.addEventListener("resize", function () {
    if (window.innerWidth > 980 && document.body.classList.contains("nav-open")) closeMobileNav();
  });

  var mainNav = document.getElementById("main-nav");
  if (mainNav) {
    mainNav.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("a")) closeMobileNav();
    });
  }

  // 点击导航菜单外部时收起移动端菜单
  document.addEventListener("click", function (ev) {
    if (!document.body.classList.contains("nav-open")) return;
    var t = ev.target;
    if (mainNav && (mainNav.contains(t) || (t.closest && t.closest(".menu-toggle")))) return;
    closeMobileNav();
  });

  /* ==========================================================================
     启动
     ========================================================================== */
  // 列表滚动位置由路由层显式恢复，关闭浏览器的自动滚动恢复以免与 rAF 校准互相竞争
  if ("scrollRestoration" in window.history) {
    try { window.history.scrollRestoration = "manual"; } catch (err) { /* 忽略只读环境 */ }
  }

  if (!window.location.hash || window.location.hash === "#" || window.location.hash === "#/") {
    try {
      window.history.replaceState(null, "", "#/home");
    } catch (err) {
      window.location.hash = "#/home";
    }
  }

  setToTopCollapsed(readToTopCollapsed(), false);
  updateBookmarkCount();
  loadReturnStore();
  handleRoute();
  syncBackToTop();
})();
