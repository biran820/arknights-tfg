/* ==========================================================================
   泰拉攻略站 · 视图层 A（首页 / 列表页 / 收藏夹）
   ========================================================================== */
(function () {
  "use strict";

  var TFG = window.TFG;
  var D = TFG.data;
  var V = TFG.views = TFG.views || {};
  var esc = TFG.esc;
  var icon = TFG.icon;

  /* ---------- 通用片段 ---------- */
  function themeStyle(theme, prefix) {
    return "--" + prefix + "-a:" + theme.a + ";--" + prefix + "-b:" + theme.b + ";--" + prefix + "-ink:" + theme.ink;
  }

  /* 封面取景焦点（v0.18 全量统一表 assets/js/data/bust-focus.js）：
     441 位干员均注入 --bust-k / --bust-fx / --bust-fy（面部焦点对齐图像区中心），
     未命中数据时返回空串，回退到 CSS 默认 2.65× 顶部居中。 */
  function bustStyle(id) {
    var f = window.ARK_BUST_FOCUS && window.ARK_BUST_FOCUS[id];
    if (!f) return "";
    return "--bust-k:" + f[0] + ";--bust-fx:" + f[1] + ";--bust-fy:" + f[2] + ";";
  }

  /* 干员卡片纯色主题背景（assets/js/data/card-bg.js）：每位干员专属色板 c[0..4]
     （深底 / 中调 / 主强调 / 背光 / 点缀），v0.16 起档案卡片只取主强调色 c[2] 输出为
     --card-bg 纯色底（无渐变 / 纹样 / 母题；样式见 assets/css/card-bg.css）。
     未命中配色时返回空，卡片回退到主题色 --op-b。 */
  function cardBg(id) {
    return window.ARK_CARD_BG && window.ARK_CARD_BG[id];
  }
  function cardBgStyle(id) {
    var bg = cardBg(id);
    if (!bg || !bg.c || bg.c.length < 3) return "";
    return "--card-bg:" + bg.c[2] + ";";
  }

  /* 剧情篇章专属立绘（assets/js/data/chapter-art.js）：按「类型 + 条目 id」查找；
     未收录时卡片保持原主题渐变 + 大字代号占位。命中时输出：
       - 宿主类名 has-chapter-art（图片加载成功后由脚本加 is-art-ready，失败加 is-art-error）
       - 内联变量 --art-x / --art-y（裁切焦点）、--art-zoom（取景放大）、--art-tone（底衬混色）
     图片为装饰图层（alt=""），卡片链接本身已有 aria-label。 */
  function chapterArt(kind, id) {
    return TFG.chapterArt(kind, id);
  }
  function artStyle(art) {
    if (!art) return "";
    var f = art.focus || [50, 30];
    var s = "--art-x:" + f[0] + "%;--art-y:" + f[1] + "%;";
    if (art.zoom && art.zoom !== 1) s += "--art-zoom:" + art.zoom + ";";
    if (art.tone) s += "--art-tone:" + art.tone + ";";
    return s;
  }
  /* 主线卡片「含人物立绘」上半身取景（映射项可选 card 字段）：输出 --art-fig-h / -r / -t，
     仅追加在 chapter-card 宿主上，详情页 / 完整故事页仍沿用基础 focus / zoom。 */
  function cardArtStyle(art) {
    var c = art && art.card;
    if (!c) return "";
    var s = "";
    if (c.height != null) s += "--art-fig-h:" + c.height + ";";
    if (c.right != null) s += "--art-fig-r:" + c.right + ";";
    if (c.top != null) s += "--art-fig-t:" + c.top + ";";
    return s;
  }
  function artLayer(art) {
    if (!art) return "";
    return '<span class="chapter-art" aria-hidden="true">' +
      '<img class="chapter-art-img" src="' + esc(art.src) + '" alt="" loading="lazy" decoding="async">' +
      "</span>";
  }
  function artClass(base, art) {
    return base + (art ? " " + base + "--art has-chapter-art" : "");
  }

  function tagRow(tags, limit) {
    return '<div class="tag-row">' + (tags || []).slice(0, limit || tags.length).map(function (t) {
      return '<span class="tag">' + esc(t) + "</span>";
    }).join("") + "</div>";
  }

  function bookmarkBtn(type, id, extraClass, title) {
    var saved = TFG.isSaved(type, id);
    return '<button type="button" class="bookmark-btn ' + (extraClass || "") + (saved ? " is-saved" : "") +
      '" data-action="toggle-bookmark" data-type="' + type + '" data-id="' + id + '" data-title="' + esc(title) +
      '" aria-pressed="' + saved + '" aria-label="' + (saved ? "取消收藏：" : "收藏：") + esc(title) + '">' + icon("bookmark") + "</button>";
  }

  // 整卡点击热区：透明覆盖整张卡片，点击卡片任意位置都走原生链接跳转（支持中键 / Ctrl 新标签打开）；
  // 收藏按钮（z-index 5）与玩法「进入玩法」链接等交互控件位于其上方，不受影响
  function cardHit(href) {
    return '<a class="card-hit" href="' + href + '" tabindex="-1" aria-hidden="true" data-card-hit="1"></a>';
  }

  function searchField(id, scope, value, placeholder) {
    return '<div class="search-field' + (value ? " has-value" : "") + '">' + icon("search") +
      '<input id="' + id + '" type="search" data-filter-search="' + scope + '" value="' + esc(value) +
      '" placeholder="' + esc(placeholder) + '" aria-label="' + esc(placeholder) + '" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="search-clear" data-action="clear-filter-search" data-scope="' + scope + '" aria-label="清空搜索词">×</button></div>';
  }

  function selectOptions(options, current) {
    return options.map(function (o) {
      return '<option value="' + esc(o.value) + '"' + (o.value === current ? " selected" : "") + ">" + esc(o.label) + "</option>";
    }).join("");
  }

  function sortSelect(scopeKey, current, options, label) {
    return '<label class="select-field"><span>' + esc(label || "排序") + '</span><span class="select-wrap"><select data-filter-select="' + scopeKey +
      '" aria-label="' + esc(label || "排序") + '">' + selectOptions(options, current) + "</select>" + icon("chevronDown") + "</span></label>";
  }

  function filterChips(scope, key, current, options) {
    return options.map(function (opt) {
      var active = current === opt.value;
      return '<button type="button" class="chip' + (active ? " is-active" : "") + '" data-action="set-filter" data-scope="' + scope +
        '" data-key="' + key + '" data-value="' + esc(opt.value) + '" aria-pressed="' + active + '">' + esc(opt.label) + "</button>";
    }).join("");
  }

  function metaLine(count, unit, desc, scope, hasActive) {
    return "<span>共 <strong>" + count + "</strong> " + unit + (desc ? " · " + esc(desc) : "") + "</span>" +
      (hasActive ? '<div class="meta-actions"><button type="button" class="link-btn" data-action="reset-filters" data-scope="' + scope + '">清除筛选</button></div>' : "");
  }

  function emptyState(title, text, scope) {
    return '<div class="empty-state"><span class="empty-mark" aria-hidden="true">∅</span><h3>' + esc(title) + "</h3><p>" + esc(text) +
      '</p><button type="button" class="btn btn-outline btn-sm" data-action="reset-filters" data-scope="' + scope + '">重置筛选</button></div>';
  }

  function pageHead(o) {
    return '<section class="page-head"><div class="container">' +
      '<nav class="breadcrumb" aria-label="面包屑"><a href="#/home">首页</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(o.crumb) + "</span></nav>" +
      '<div class="page-head-grid"><div class="page-head-copy"><p class="eyebrow">' + esc(o.eyebrow) + '</p><h1 class="page-title">' + esc(o.title) +
      '</h1><p class="page-desc">' + esc(o.desc) + '</p></div><div class="page-head-stat"><strong>' + esc(o.stat) + "</strong><span>" + esc(o.statMain) +
      "<small>" + esc(o.statSub) + "</small></span></div></div></div></section>";
  }

  /* ==========================================================================
     首页
     ========================================================================== */
  /* 首页右侧展示框：五类最新一期内容（主线剧情 / 支线剧情 / 联动活动 / 集成战略 / 卫戍协议）
     顺序固定；每类都从现有数据表按开放时间取最新一条，标题、期数与活动名称均取自数据字段，不写死文案。 */
  function latestItem(list) {
    if (!list || !list.length) return null;
    return list.slice().sort(function (a, b) {
      return String(b.start || b.date || "").localeCompare(String(a.start || a.date || ""));
    })[0];
  }

  function modeSlide(id, label, motif) {
    var m = TFG.findById("mode", id);
    var lt = m && m.latestTheme;
    if (!m || !lt) return null;
    return {
      key: id,
      label: label,
      badge: lt.kind || "",
      date: lt.date || "",
      title: lt.title,
      desc: String(lt.note || m.tagline || "").split("；")[0],
      href: "#/detail/mode/" + id,
      linkText: "查看玩法档案",
      motif: motif,
      art: lt.art ? { src: lt.art, focus: [parseFloat(lt.fx) || 50, parseFloat(lt.fy) || 50] } : null,
      type: m.glyph || String(m.name || "").slice(0, 1),
      theme: TFG.modeTheme(id)
    };
  }

  V.heroSlides = function () {
    var slides = [];

    var main = latestItem(D.mainChapters);
    if (main) {
      slides.push({
        key: "main", label: "主线剧情", badge: main.ep, date: main.date || "",
        title: main.title, desc: main.summary,
        href: "#/detail/main/" + main.id, linkText: "阅读剧情解析",
        motif: "hazard", type: main.ep || "MAIN STORY",
        art: chapterArt("main", main.id),
        theme: TFG.artTheme("main", main)
      });
    }

    var story = latestItem(D.sideStories);
    if (story) {
      slides.push({
        key: "story", label: "支线剧情", badge: "SideStory", date: story.start || story.date || "",
        title: story.title, desc: story.summary,
        href: "#/detail/story/" + story.id, linkText: "阅读剧情解析",
        motif: "stars", type: "SideStory",
        art: chapterArt("story", story.id),
        theme: TFG.artTheme("story", story)
      });
    }

    var collab = latestItem(D.events.filter(function (e) { return e.type === "collab"; }));
    if (collab) {
      slides.push({
        key: "collab", label: "联动活动", badge: collab.partner || collab.subtype, date: collab.start || collab.date || "",
        title: collab.title, desc: collab.summary,
        href: "#/detail/event/" + collab.id, linkText: "阅读剧情解析",
        motif: "moonwater", type: TFG.eventType(collab.type).en,
        art: chapterArt("event", collab.id),
        theme: TFG.artTheme("event", collab)
      });
    }

    var isSlide = modeSlide("is", "集成战略", "nodes");
    if (isSlide) slides.push(isSlide);

    var shSlide = modeSlide("stronghold", "卫戍协议", "grid");
    if (shSlide) slides.push(shSlide);

    return slides;
  };

  V.heroFeature = function (s) {
    if (!s) return "";
    var art = s.art && s.art.src ? s.art : null;
    var artFocus = art && art.focus ? art.focus : [50, 50];
    var backdrop = '<span class="tf-backdrop' + (art ? " tf-backdrop--art" : "") + '" data-motif="' + esc(s.motif || "") + '" aria-hidden="true">' +
      (art ? '<span class="tf-bg-art"><img src="' + esc(art.src) + '" alt="" loading="eager" decoding="async" style="object-position:' + artFocus[0] + "% " + artFocus[1] + '%"></span>' : "") +
      '<span class="tf-bg-glow"></span><span class="tf-bg-pattern"></span>' +
      '<span class="tf-bg-type" data-type="' + esc(s.type || "") + '"></span></span>';
    return backdrop + '<div class="tf-top"><span class="tf-year">' + esc(s.date) + '</span><span class="tf-type">' + esc(s.label) + (s.badge ? " · " + esc(s.badge) : "") + "</span></div>" +
      '<h2 class="tf-title"><a href="' + s.href + '">' + esc(s.title) + "</a></h2>" +
      '<p class="tf-desc">' + esc(s.desc || "") + "</p>" +
      '<a class="tf-link" href="' + s.href + '">' + esc(s.linkText) + " " + icon("arrowUpRight") + "</a>";
  };

  function yearRailHTML() {
    var selected = TFG.state.homeYear;
    return D.meta.years.map(function (y) {
      var count = D.events.filter(function (e) { return String(e.year) === String(y); }).length;
      var active = String(selected) === String(y);
      return '<button type="button" class="year-btn' + (active ? " is-active" : "") + '" data-action="set-home-year" data-year="' + y +
        '" aria-pressed="' + active + '"><strong>' + y + "</strong><small>" + count + " 项活动</small></button>";
    }).join("");
  }

  V.homeTimelinePanel = function () {
    var year = TFG.state.homeYear;
    var events = D.events.filter(function (e) { return String(e.year) === String(year); }).sort(function (a, b) {
      return b.date.localeCompare(a.date);
    });
    if (!events.length) {
      return '<div class="timeline-panel-head"><div class="tp-title-wrap"><span class="tp-year">' + year + '</span><span class="tp-count">该年度暂无收录条目</span></div></div>';
    }
    var shown = events.slice(0, 3);
    var cards = shown.map(function (e) {
      var pal = TFG.eventTheme(e.type);
      var type = TFG.eventType(e.type);
      var art = chapterArt("event", e.id);
      return '<a class="' + artClass("tl-card", art) + '" href="#/detail/event/' + e.id + '"' +
        ' data-chapter-art="event:' + esc(e.id) + '" style="' + themeStyle(pal, "t") + artStyle(art) + '">' +
        artLayer(art) +
        '<div class="tl-top"><span class="tl-badge">' + esc(type.label) + '</span><span class="tl-code">' + esc(type.en) + "</span></div>" +
        '<h3 class="tl-title">' + esc(e.title) + '</h3><p class="tl-desc">' + esc(e.summary) + "</p>" +
        '<div class="tl-foot"><span class="tl-partner">' + esc(e.partner || e.subtype) + '</span><span class="tl-arrow">' + icon("arrowUpRight") + "</span></div></a>";
    }).join("");
    return '<div class="timeline-panel-head"><div class="tp-title-wrap"><span class="tp-year">' + year + '</span><span class="tp-count">' + events.length +
      " 项活动记录" + (events.length > shown.length ? " · 先看最近 " + shown.length + " 项" : "") + '</span></div><a class="text-link" href="#/events?year=' + year + '">查看该年全部 ' + icon("arrowRight") + "</a></div>" +
      '<div class="timeline-grid">' + cards + "</div>";
  };

  /* ---------- 资料分区五卡背景轮播（v0.31） ----------
     每张入口卡片在原有底色之上叠加本地立绘图层，由 app.js 定时切换并交叉淡入：
       operators  干员档案 · 10 位热门干员精英二立绘（assets/img/entry-art/*.webp）
       main       主线剧情 · 5 张经典主线篇章立绘（chapter-art 映射）
       stories    支线剧情 · 5 张经典支线篇章立绘
       events     活动档案 · 5 张联动活动立绘
       modes      玩法分区 · 8 个玩法最新一期主题立绘（assets/img/mode-art/*.jpg） */
  var ENTRY_ART = {
    operators: ["amiya", "chen", "silverash", "exusiai", "hsguma", "surtr", "mudrock", "skadi2", "wisdel", "oblvns"],
    main: ["ep17", "ep14", "ep08", "ep06", "ep01"],
    stories: ["act55side", "babel", "lone-trail", "il-siracusano", "act42side"],
    events: ["p3r", "r6s-originium", "mh-flame", "dungeon-meshi", "ave-mujica"]
  };
  var ENTRY_ART_KIND = { main: "main", stories: "story", events: "event" };

  function entryArtSlides(key) {
    var slides = [];
    if (key === "operators") {
      ENTRY_ART.operators.forEach(function (id) {
        slides.push({ src: "assets/img/entry-art/" + id + ".webp", focus: [50, 24] });
      });
    } else if (key === "modes") {
      D.modes.forEach(function (m) {
        var lt = m.latestTheme;
        if (lt && lt.art) slides.push({ src: lt.art, focus: [parseFloat(lt.fx) || 50, parseFloat(lt.fy) || 50] });
      });
    } else if (ENTRY_ART[key]) {
      ENTRY_ART[key].forEach(function (id) {
        var art = chapterArt(ENTRY_ART_KIND[key], id);
        if (art) slides.push({ src: art.src, focus: art.focus || [50, 30] });
      });
    }
    return slides;
  }

  V.entryBackdrop = function (key) {
    var slides = entryArtSlides(key);
    if (!slides.length) return "";
    return '<span class="entry-bg" aria-hidden="true" data-entry-bg="' + esc(key) + '">' +
      slides.map(function (s, i) {
        return '<span class="entry-bg-slide' + (i === 0 ? " is-active" : "") + '" style="--art-x:' + s.focus[0] + "%;--art-y:" + s.focus[1] + '%">' +
          '<img src="' + esc(s.src) + '" alt="" loading="lazy" decoding="async"></span>';
      }).join("") + "</span>";
  };

  V.home = function () {
    var years = D.meta.years;
    if (years.indexOf(TFG.state.homeYear) === -1) TFG.state.homeYear = years[years.length - 1];

    var heroSlides = V.heroSlides();
    var heroIdx = heroSlides.length ? TFG.state.heroIndex % heroSlides.length : 0;
    if (heroIdx < 0) heroIdx = 0;
    TFG.state.heroIndex = heroIdx;
    var heroEv = heroSlides[heroIdx];
    var heroTheme = heroEv ? heroEv.theme : { a: "#f2e33b", b: "#5c5512", ink: "#14150a" };

    var eventCounts = { collab: 0, mini: 0, special: 0 };
    D.events.forEach(function (e) { if (eventCounts[e.type] != null) eventCounts[e.type] += 1; });
    var loreEntries = D.mainChapters.concat(D.sideStories, D.events).filter(function (x) { return x.lore && x.lore.curated; });
    var loreOps = D.operators.filter(function (o) { return o.lore; });

    var hero = '<section class="hero"><div class="container hero-grid">' +
      '<div class="hero-copy">' +
        '<p class="eyebrow">ARKNIGHTS FIELD GUIDE · ' + esc(D.meta.span) + "</p>" +
        '<h1 class="hero-title">欢迎来到泰拉，<br><span class="hero-em">这片大地<br>已等候多时<em>。</em></span></h1>' +
        '<p class="hero-lead">从 ' + D.operators.length + ' 位干员的生平、性格与阵营关系，到主线、支线与活动里的世界观、事件脉络、主要人物与剧透细节——把七年的泰拉故事，整理成一份能按<strong>人物与事件互相跳转</strong>的剧情档案。</p>' +
        '<div class="hero-cta">' +
          '<button type="button" class="btn btn-primary" data-action="open-search">' + icon("search") + "检索全站资料</button>" +
          '<a class="btn btn-outline" href="#/detail/story/act55side">从《时间啊，向前！》读起 ' + icon("arrowRight") + "</a>" +
        "</div>" +
        '<dl class="hero-metrics">' +
          '<div class="hero-metric"><dt>资料跨度</dt><dd><strong>07</strong><span>年 · 2019—2026</span></dd></div>' +
          '<div class="hero-metric"><dt>收录干员</dt><dd><strong>' + D.operators.length + "</strong><span>位 · 8 大职业</span></dd></div>" +
          '<div class="hero-metric"><dt>剧情解析</dt><dd><strong>' + TFG.pad2(loreEntries.length) + "</strong><span>篇剧情解析 · " + loreOps.length + " 位角色档案</span></dd></div>" +
        "</dl>" +
      "</div>" +
      '<div class="hero-visual">' +
        '<div class="terminal-wrap">' +
          '<div class="terminal" id="hero-terminal" style="' + themeStyle(heroTheme, "t") + '">' +
            '<div class="terminal-top"><span class="terminal-status"><i></i> PRTS // FIELD TERMINAL</span><span class="terminal-id">FILE 007</span></div>' +
            '<div class="terminal-stage">' +
              '<div class="terminal-rings" aria-hidden="true"><span></span><span></span><span></span></div>' +
              '<div class="terminal-year"><strong>07</strong><span>YEARS OF TERRA</span></div>' +
              '<div class="terminal-caption">2019 — 2026 / DATA ARCHIVE</div>' +
              '<div class="terminal-scan" aria-hidden="true"></div>' +
            "</div>" +
            '<div class="terminal-feature" id="hero-feature" aria-live="polite">' + V.heroFeature(heroEv) + "</div>" +
            '<div class="terminal-foot">' +
              '<div class="terminal-dots" role="group" aria-label="最新内容切换">' +
                heroSlides.map(function (e, i) {
                  return '<button type="button" class="terminal-dot' + (i === heroIdx ? " is-active" : "") + '" data-action="hero-go" data-index="' + i +
                    '" aria-label="查看第 ' + (i + 1) + " 项：" + esc(e.label) + " · " + esc(e.title) + '" aria-pressed="' + (i === heroIdx) + '"></button>';
                }).join("") +
              "</div>" +
              '<div class="terminal-arrows"><button type="button" data-action="hero-step" data-step="-1" aria-label="上一项最新内容">' + icon("arrowLeft") +
                '</button><button type="button" data-action="hero-step" data-step="1" aria-label="下一项最新内容">' + icon("arrowRight") + "</button></div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div></section>";

    var firstEp = D.mainChapters.length ? D.mainChapters[0].ep : "EP 01";
    var lastEp = D.mainChapters.length ? D.mainChapters[D.mainChapters.length - 1].ep : "EP 17";
    var arcCount = TFG.unique(D.mainChapters.map(function (c) { return c.arc; })).length;
    var modeCount = D.modes.length;

    var entries = [
      {
        href: "#/operators", cls: "entry-card--accent", key: "operators", index: "01 / OPERATORS", title: "干员档案", en: "CHARACTER FILES",
        desc: "从官方档案与语音，到生平经历、背景故事、性格设定、阵营关系与关键剧情出场——完整了解每一位干员。",
        count: D.operators.length, unit: "位可获得干员", tags: "生平 · 性格 · 阵营关系 · 剧情出场"
      },
      {
        href: "#/main", cls: "entry-card--paper", key: "main", index: "02 / MAIN STORY", title: "主线剧情", en: "MAIN STORY",
        desc: "从切尔诺伯格到相变临界：每章的世界观、事件脉络、主要人物与剧透细节，另附关卡与作战要点作为辅助。",
        count: D.mainChapters.length, unit: "章主线剧情", tags: firstEp + " — " + lastEp + " · " + arcCount + " 个篇章"
      },
      {
        href: "#/stories", cls: "", key: "stories", index: "03 / SIDE STORIES", title: "支线剧情", en: "SIDE STORIES",
        desc: "SideStory 里的城市、阵营与人物群像：背景故事、剧情解析与登场干员入口，关键剧透直接完整呈现。",
        count: D.sideStories.length, unit: "篇支线档案", tags: "卡西米尔 · 炎 · 深海 · 叙拉古…"
      },
      {
        href: "#/events", cls: "entry-card--line", key: "events", index: "04 / EVENT ARCHIVE", title: "活动档案", en: "EVENT ARCHIVE",
        desc: "2019—2026 的微型故事集、特别行动与全部联动：按年份和类型归档，读故事，也看它牵出了哪些干员。",
        count: D.events.length, unit: "项活动记录", tags: "联动 " + eventCounts.collab + " · 小型 " + eventCounts.mini + " · 特别 " + eventCounts.special
      },
      {
        href: "#/modes", cls: "", key: "modes", index: "05 / GAME MODES", title: "玩法分区", en: "GAME MODES",
        desc: "集成战略、卫戍协议、生息演算、危机合约等独立玩法单独成区，玩法介绍、活动记录与数据列表分开整理。",
        count: modeCount, unit: "个独立玩法", tags: "集成战略 · 卫戍协议 · 危机合约…"
      }
    ];

    var entryHTML = entries.map(function (e) {
      return '<a class="entry-card ' + e.cls + '" href="' + e.href + '"' + (e.key ? ' data-entry="' + e.key + '"' : "") + ">" +
        (e.key ? V.entryBackdrop(e.key) : "") +
        '<div class="entry-top"><span class="entry-index">' + e.index + '</span><span class="entry-arrow">' + icon("arrowUpRight") + "</span></div>" +
        '<div class="entry-main"><h3 class="entry-title">' + e.title + '</h3><p class="entry-en">' + e.en + '</p><p class="entry-desc">' + e.desc + "</p></div>" +
        '<div class="entry-foot"><span class="entry-count"><strong>' + e.count + "</strong>" + e.unit + '</span><span class="entry-tags">' + e.tags + "</span></div></a>";
    }).join("");

    var sections = '<section class="section" id="sections"><div class="container">' +
      '<div class="section-head"><div><p class="eyebrow">INDEX / 资料分区</p><h2 class="section-title">推开五扇门，在泰拉的地图上相逢</h2>' +
      '<p class="section-desc">每一块资料都有自己的筛选、检索与详情页；剧情条目与干员条目互相链接——读完一段故事可以直接点进人物档案，看到一位干员也能跳回他/她登场的剧情。</p></div>' +
      '<span class="section-note">' + esc(D.meta.version) + " · UPDATED " + esc(D.meta.updated) + "</span></div>" +
      '<div class="entry-grid">' + entryHTML + "</div></div></section>";

    var loreShowcase = V.loreShowcase();

    var modePreview = '<section class="section section-alt" id="modes-preview"><div class="container">' +
      '<div class="section-head"><div><p class="eyebrow">GAME MODES / 玩法分区</p><h2 class="section-title">每一处战场，都另有一章自己的传说</h2>' +
      '<p class="section-desc">集成战略、卫戍协议、生息演算等玩法已从普通活动与干员内容中拆出：每个玩法都有自己的介绍、相关活动记录与数据列表。</p></div>' +
      '<a class="section-link" href="#/modes">进入玩法分区 ' + icon("arrowRight") + "</a></div>" +
      '<div class="mode-grid mode-grid--home">' + D.modes.map(homeModeCard).join("") + "</div></div></section>";

    var timeline = '<section class="section" id="timeline"><div class="container">' +
      '<div class="section-head"><div><p class="eyebrow">TIMELINE / 2019—2026</p><h2 class="section-title">七年光阴，在泰拉大地上留下回声</h2>' +
      '<p class="section-desc">从 2019 年的骑兵与猎人到 2026 年的新篇章，点选年份，快速回看那一年的小型活动、特别行动与联动。</p></div>' +
      '<a class="section-link" href="#/events">进入活动档案 ' + icon("arrowRight") + "</a></div>" +
      '<div class="timeline-shell"><div class="year-rail" role="group" aria-label="按年份切换活动">' + yearRailHTML() + "</div>" +
      '<div class="timeline-panel" id="home-timeline-panel">' + V.homeTimelinePanel() + "</div></div></div></section>";

    var picks = [
      { href: "#/detail/story/act55side", kind: "剧情解析", meta: "乌萨斯 · 2026", title: "时间啊，向前！：早春、雪原与圣骏堡", text: "塔露拉率整合运动残部重返乌萨斯，失踪的皇位继承人化名“冻河”归来；革命、皇女幻象与不死的黑蛇，在琥珀宫一夜收束。" },
      { href: "#/detail/operator/oxi", kind: "角色档案", meta: "干员 · 塔露拉", title: "塔露拉：从整合运动领袖到走向森林", text: "生平经历、性格设定、阵营关系与关键剧情出场一页读完，再顺着出场列表跳回她登场的每一段故事。" },
      { href: "#/detail/story/babel", kind: "剧情解析", meta: "巴别塔 · 2024", title: "巴别塔：罗德岛之前的罗德岛", text: "特蕾西娅、博士与凯尔希的旧事，一座塔的建立与倾覆，也是理解阿米娅与凯尔希的钥匙。" },
      { href: "#/detail/operator/tocka", kind: "角色档案", meta: "干员 · 冻河", title: "冻河：皇位继承人为何选择流浪", text: "费奥多尔·弗拉基米罗维奇曾以“圣愚”之名行走大地，最终射落幻象、放下权杖，以冻河之名加入罗德岛。" }
    ];

    var editorial = '<section class="section" id="editorial"><div class="container editorial-grid">' +
      '<div class="editorial-intro"><p class="eyebrow">START HERE / 编辑推荐</p><h2 class="section-title">不知从何读起？<br>让四篇故事为你引路。</h2>' +
      '<p class="section-desc">第一次来，不用按顺序啃完整个资料库。先用四篇最能体现“剧情 + 人物”互相跳转的条目，找到这个站点打开故事的方式。</p>' +
      '<a class="btn btn-outline" href="#/operators">从干员档案开始 ' + icon("arrowRight") + "</a></div>" +
      '<div class="editorial-list">' + picks.map(function (p, i) {
        return '<a class="editorial-row" href="' + p.href + '"><span class="ed-index">' + TFG.pad2(i + 1) + "</span>" +
          '<div class="ed-main"><div class="ed-meta"><span class="badge badge--soft">' + p.kind + "</span><span>" + p.meta + "</span></div>" +
          "<h3>" + p.title + "</h3><p>" + p.text + '</p></div><span class="ed-arrow">' + icon("arrowUpRight") + "</span></a>";
      }).join("") + "</div></div></section>";

    return '<div class="page home-page">' + hero + sections + loreShowcase + modePreview + timeline + editorial + "</div>";
  };

  /* ---------- 首页 · 剧情解析展示 ---------- */
  var LORE_SHOWCASE_ORDER = [
    "main:ep17", "story:act55side", "story:act56side", "story:xiang-jian-huan",
    "main:ep14", "story:babel", "story:lone-trail", "story:il-siracusano",
    "story:near-light", "main:ep08", "story:under-tides", "event:p3r"
  ];

  V.loreShowcase = function () {
    var map = {}, all = [];
    D.mainChapters.forEach(function (c) { if (c.lore && c.lore.curated) { var x = { type: "main", kind: "主线", item: c, href: "#/detail/main/" + c.id }; map["main:" + c.id] = x; all.push(x); } });
    D.sideStories.forEach(function (s) { if (s.lore && s.lore.curated) { var x = { type: "story", kind: "支线", item: s, href: "#/detail/story/" + s.id }; map["story:" + s.id] = x; all.push(x); } });
    D.events.forEach(function (e) { if (e.lore && e.lore.curated) { var x = { type: "event", kind: "活动", item: e, href: "#/detail/event/" + e.id }; map["event:" + e.id] = x; all.push(x); } });
    if (!all.length) return "";
    var picks = [];
    LORE_SHOWCASE_ORDER.forEach(function (k) { if (map[k]) picks.push(map[k]); });
    if (picks.length < 12) {
      all.slice().sort(function (a, b) { return (b.item.year || 0) - (a.item.year || 0); }).forEach(function (x) {
        if (picks.length >= 12 || picks.indexOf(x) !== -1) return;
        picks.push(x);
      });
    }
    var cards = picks.map(function (x) {
      var it = x.item, lore = it.lore;
      var art = chapterArt(x.type, it.id);
      var cast = (lore.characters || []).slice(0, 4).map(function (c) { return esc(c.name); }).join(" · ");
      return '<a class="' + artClass("lore-pick", art) + '" href="' + x.href + '"' +
        (art ? ' data-chapter-art="' + esc(x.type) + ':' + esc(it.id) + '" style="' + artStyle(art) + '"' : "") + ">" +
        artLayer(art) +
        '<div class="lore-pick-top"><span class="lore-pick-kind">' + esc(x.kind) + '</span><span class="lore-pick-year">' + esc(it.year) + '</span></div>' +
        '<h3 class="lore-pick-title">' + esc(it.title) + '</h3>' +
        '<p class="lore-pick-sub">' + esc(lore.subtitle || it.summary) + '</p>' +
        (cast ? '<p class="lore-pick-cast"><span>主要人物</span>' + cast + '</p>' : '') +
        '<span class="lore-pick-more">进入剧情解析 ' + icon("arrowRight") + '</span></a>';
    }).join("");
    return '<section class="section section--lore" id="lore-preview"><div class="container">' +
      '<div class="section-head"><div><p class="eyebrow">STORY ANALYSIS / 剧情解析</p><h2 class="section-title">先听一段故事，再记住一个人的名字</h2>' +
      '<p class="section-desc">全站 ' + all.length + ' 篇主线、支线与活动的世界观、事件脉络、主要人物与剧透细节都已完整展开，这里先挑出 12 篇；每篇末尾可直接跳进相关干员的角色档案，每位干员的档案页也会列回这里。</p></div>' +
      '<a class="section-link" href="#/stories">浏览全部支线 ' + icon("arrowRight") + "</a></div>" +
      '<div class="lore-pick-grid">' + cards + "</div></div></section>";
  };

  /* ---------- 首页玩法预览卡片 ---------- */
  function homeModeCard(m) {
    var pal = TFG.modeTheme(m.id);
    return '<a class="mode-mini" href="#/detail/mode/' + m.id + '" style="' + themeStyle(pal, "m") + '">' +
      '<span class="mode-mini-glyph" aria-hidden="true">' + esc(m.glyph) + "</span>" +
      '<span class="mode-mini-body"><span class="mode-mini-kicker">' + esc(m.categoryLabel) + "</span>" +
      '<strong class="mode-mini-name">' + esc(m.name) + "</strong>" +
      '<span class="mode-mini-desc">' + esc(m.tagline) + "</span>" +
      '<span class="mode-mini-foot">' + (m.records || []).length + " 条记录 · " + (m.lists || []).reduce(function (n, l) { return n + (l.items || []).length; }, 0) + " 项数据 " + icon("arrowUpRight") + "</span></span></a>";
  }

  /* ==========================================================================
     干员档案
     ========================================================================== */
  function operatorHay(o) {
    var cv = o.cv || {};
    return [o.name, o.en, o.cls, o.branch, o.faction, o.org, o.team, o.race, o.illustrator, o.obtain,
      o.position, cv.cn, cv.jp, cv.kr, cv.en, (o.tags || []).join(" "), o.summary, o.quote,
      o.rarity + "星", TFG.operatorLoreText(o)].join(" ");
  }

  function operatorList() {
    var s = TFG.state.op;
    var list = D.operators.filter(function (o) {
      if (s.cls !== "全部" && o.cls !== s.cls) return false;
      if (s.rarity !== "全部" && String(o.rarity) !== s.rarity) return false;
      return TFG.matches(operatorHay(o), s.q);
    }).slice();
    var order = function (o) { return D.operators.indexOf(o); };
    if (s.sort === "rarity-desc") list.sort(function (a, b) { return b.rarity - a.rarity || order(a) - order(b); });
    else if (s.sort === "rarity-asc") list.sort(function (a, b) { return a.rarity - b.rarity || order(a) - order(b); });
    else if (s.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, "zh-CN"); });
    return list;
  }

  function opCard(o, i) {
    var th = TFG.opTheme(o.id);
    var idx = D.operators.indexOf(o) + 1;
    // 档案列表固定展示精英一（默认）全身立绘；仅有单一立绘的干员两处共用同一张
    // 首屏前 8 张以 eager + 高优先级加载，其余保持懒加载，避免一次抢占全部带宽
    var artImg = TFG.artImg(o, "op-photo", "e1", { eager: i < 8 });
    return '<article class="op-card">' +
      cardHit("#/detail/operator/" + o.id) +
      '<a class="op-visual' + (artImg ? " op-visual--photo op-visual--art" : "") + '" href="#/detail/operator/' + o.id + '" style="' + themeStyle(th, "op") + ";" + bustStyle(o.id) + cardBgStyle(o.id) + '" aria-label="查看干员 ' + esc(o.name) + ' 的角色档案">' +
        artImg + (artImg ? '<span class="op-scrim" aria-hidden="true"></span>' : "") +
        '<div class="op-top"><span class="op-index">FILE ' + TFG.pad2(idx) + "</span></div>" +
        '<span class="op-glyph" aria-hidden="true">' + esc(o.glyph) + "</span>" +
        '<span class="op-en-ghost" aria-hidden="true">' + esc(o.en) + "</span>" +
        '<div class="op-bottom"><div><span class="op-rarity" aria-label="' + o.rarity + ' 星">' + TFG.stars(o.rarity) + '</span><span class="op-branch">' + esc(o.cls) + " / " + esc(o.branch) + "</span></div>" +
        '<span class="op-class-chip">' + TFG.classIcon(o.cls) + "<span>" + esc(o.cls) + "</span></span></div>" +
      "</a>" + bookmarkBtn("operator", o.id, "bookmark-btn--float", o.name) +
      '<div class="op-body">' +
        '<div class="op-head"><h3 class="op-name"><a href="#/detail/operator/' + o.id + '">' + esc(o.name) + '</a></h3><span class="op-en">' + esc(o.en) + "</span></div>" +
        '<p class="op-meta">' + esc(o.faction || "阵营未分类") + " · " + (o.release ? esc(o.release.slice(0, 4)) : o.year) +
          (o.lore ? '<span class="op-lore-badge">剧情档案</span>' : (o.appearances && o.appearances.length ? '<span class="op-lore-badge op-lore-badge--soft">出场 ' + o.appearances.length + " 处</span>" : "")) + "</p>" +
        '<p class="op-summary">' + esc(o.summary) + "</p>" +
        '<div class="op-foot">' + tagRow(o.tags, 2) + '<span class="op-more">查看档案 ' + icon("arrowUpRight") + "</span></div>" +
      "</div></article>";
  }

  V.operatorParts = function () {
    var s = TFG.state.op;
    var list = operatorList();
    var hasActive = !!(s.q.trim() || s.cls !== "全部" || s.rarity !== "全部");
    var desc = [];
    if (s.cls !== "全部") desc.push("职业：" + s.cls);
    if (s.rarity !== "全部") desc.push("稀有度：" + s.rarity + "★");
    if (s.q.trim()) desc.push("关键词：“" + s.q.trim() + "”");

    var filters = '<div class="filter-lines">' +
      '<div class="filter-line"><span class="filter-label">职业</span><div class="chip-row" role="group" aria-label="按职业筛选">' +
        filterChips("op", "cls", s.cls, [{ value: "全部", label: "全部" }].concat(TFG.CLASSES.map(function (c) { return { value: c, label: c }; }))) +
      "</div></div>" +
      '<div class="filter-line"><span class="filter-label">稀有度</span><div class="chip-row" role="group" aria-label="按稀有度筛选">' +
        filterChips("op", "rarity", s.rarity, TFG.RARITIES.map(function (r) { return { value: r, label: r === "全部" ? "全部" : r + "★" }; })) +
      "</div></div></div>";

    var body = list.length
      ? '<div class="op-grid">' + list.map(opCard).join("") + "</div>"
      : emptyState("没有符合条件的干员", "换一个职业或稀有度，或者把关键词缩短一些再试试。", "op");

    return { filters: filters, meta: metaLine(list.length, "位干员", desc.join(" · "), "op", hasActive), body: body, count: list.length };
  };

  V.operators = function () {
    var s = TFG.state.op;
    var parts = V.operatorParts();
    var classCount = TFG.unique(D.operators.map(function (o) { return o.cls; })).length;
    var branchCount = TFG.unique(D.operators.map(function (o) { return o.branch; })).length;
    var lowStar = D.operators.filter(function (o) { return o.rarity <= 3; }).length;
    return '<div class="page">' +
      pageHead({
        crumb: "干员档案", eyebrow: "01 / CHARACTER FILES", title: "干员档案",
        desc: "以角色介绍为核心：深度整理的干员收录生平经历、背景故事、性格设定、阵营关系与关键剧情出场，并链接到其登场的每一条剧情；全部干员均附官方档案与语音，属性、天赋与技能数据作为辅助保留。",
        stat: D.operators.length, statMain: "位可获得干员", statSub: "覆盖 " + classCount + " 大职业 · " + branchCount + " 个分支 · 含 " + lowStar + " 位低星干员"
      }) +
      '<section class="listing-section"><div class="container">' +
        '<div class="listing-toolbar">' + searchField("operator-search", "op", s.q, "搜索干员名、剧情人物、事迹、阵营、画师或声优…") +
          '<div class="toolbar-controls">' + sortSelect("op:sort", s.sort, [
            { value: "default", label: "默认顺序" }, { value: "rarity-desc", label: "稀有度从高到低" },
            { value: "rarity-asc", label: "稀有度从低到高" }, { value: "name", label: "按名称排序" }
          ], "排序") + "</div></div>" +
        '<div id="operator-filters">' + parts.filters + "</div>" +
        '<div class="results-meta" id="operator-meta">' + parts.meta + "</div>" +
        '<div id="operator-body" class="listing-body">' + parts.body + "</div>" +
      "</div></section></div>";
  };

  /* ==========================================================================
     支线剧情
     ========================================================================== */
  function storyList() {
    var s = TFG.state.story;
    var list = D.sideStories.filter(function (it) {
      if (s.region !== "全部" && it.region !== s.region) return false;
      if (s.difficulty !== "全部" && it.difficulty !== s.difficulty) return false;
      return TFG.matches([it.title, it.en, it.code, it.region, it.difficulty, it.tags.join(" "), it.summary, it.spoiler || "", TFG.loreText(it)].join(" "), s.q);
    }).slice();
    var order = function (it) { return D.sideStories.indexOf(it); };
    if (s.sort === "oldest") list.sort(function (a, b) { return a.year - b.year || order(a) - order(b); });
    else if (s.sort === "name") list.sort(function (a, b) { return a.title.localeCompare(b.title, "zh-CN"); });
    else list.sort(function (a, b) { return b.year - a.year || order(a) - order(b); });
    return list;
  }

  function cardCast(names, max) {
    names = (names || []).filter(Boolean).slice(0, max || 3);
    if (!names.length) return "";
    return '<p class="card-cast"><span>主要人物</span>' + names.map(esc).join(" · ") + "</p>";
  }

  function storyCard(s) {
    var pal = TFG.regionTheme(s.region);
    var art = chapterArt("story", s.id);
    var codeDisp = s.code && s.code !== "—" ? s.code : "SS";
    var castNames = (s.cast || []).slice(0, 3).map(function (c) { return c.name; });
    return '<article class="' + artClass("story-card", art) + '"' +
      (art ? ' data-chapter-art="story:' + esc(s.id) + '" style="' + artStyle(art) + '"' : "") + ">" +
      cardHit("#/detail/story/" + s.id) +
      artLayer(art) +
      '<a class="story-visual" href="#/detail/story/' + s.id + '" style="' + themeStyle(pal, "d") + '" aria-label="查看支线 ' + esc(s.title) + '">' +
        '<span class="story-year">' + s.year + '</span><span class="story-code" aria-hidden="true">' + esc(codeDisp) + '</span><span class="story-region">' + esc(s.region) + "</span>" +
      "</a>" + bookmarkBtn("story", s.id, "bookmark-btn--float", s.title) +
      '<div class="story-body">' +
        '<div class="story-kicker"><span>SIDE STORY' + (s.code && s.code !== "—" ? " / " + esc(s.code) : " / 代号待补") + "</span></div>" +
        '<h3 class="story-title"><a href="#/detail/story/' + s.id + '">' + esc(s.title) + "</a></h3>" +
        '<p class="story-summary">' + esc(s.summary) + "</p>" +
        cardCast(castNames, 3) +
        '<div class="story-foot">' + tagRow(s.tags, 2) + '<span class="story-diff" data-level="' + esc(s.difficulty) + '">' + esc(s.difficulty) + "</span></div>" +
      "</div></article>";
  }

  V.storyParts = function () {
    var s = TFG.state.story;
    var list = storyList();
    var hasActive = !!(s.q.trim() || s.region !== "全部" || s.difficulty !== "全部");
    var desc = [];
    if (s.region !== "全部") desc.push("地区：" + s.region);
    if (s.difficulty !== "全部") desc.push("难度：" + s.difficulty);
    if (s.q.trim()) desc.push("关键词：“" + s.q.trim() + "”");

    var regions = ["全部"].concat(TFG.unique(D.sideStories.map(function (it) { return it.region; })));
    var filters = '<div class="filter-lines">' +
      '<div class="filter-line"><span class="filter-label">地区</span><div class="chip-row" role="group" aria-label="按地区筛选">' +
        filterChips("story", "region", s.region, regions.map(function (r) { return { value: r, label: r }; })) +
      "</div></div>" +
      '<div class="filter-line"><span class="filter-label">难度</span><div class="chip-row" role="group" aria-label="按难度筛选">' +
        filterChips("story", "difficulty", s.difficulty, TFG.STORY_DIFFICULTIES.map(function (d) { return { value: d, label: d }; })) +
      "</div></div></div>";

    var body = list.length
      ? '<div class="story-grid">' + list.map(storyCard).join("") + "</div>"
      : emptyState("没有符合条件的支线", "换一个地区或难度，或者把关键词缩短一些再试试。", "story");

    return { filters: filters, meta: metaLine(list.length, "篇支线", desc.join(" · "), "story", hasActive), body: body, count: list.length };
  };

  V.stories = function () {
    var s = TFG.state.story;
    var parts = V.storyParts();
    var regionCount = TFG.unique(D.sideStories.map(function (it) { return it.region; })).length;
    var firstYear = D.sideStories.reduce(function (min, it) { return Math.min(min, it.year); }, 9999);
    var lastYear = D.sideStories.reduce(function (max, it) { return Math.max(max, it.year); }, 0);
    return '<div class="page">' +
      pageHead({
        crumb: "支线剧情", eyebrow: "03 / SIDE STORIES", title: "支线剧情",
        desc: "SideStory 是泰拉世界里一座座独立的城。这里按地区与难度归档每篇支线的世界观、事件脉络、主要人物与剧透细节，并在文末直接连到登场干员的角色档案；每篇支线介绍都设有「查看完整故事」入口，可进入按剧情顺序整理的官方脚本全文；开荒要点仅作辅助。",
        stat: D.sideStories.length, statMain: "篇支线档案", statSub: firstYear + "—" + lastYear + " · " + regionCount + " 个地区标签"
      }) +
      '<section class="listing-section"><div class="container">' +
        '<div class="listing-toolbar">' + searchField("story-search", "story", s.q, "搜索支线名、剧情人物、事件、关卡代号或地区…") +
          '<div class="toolbar-controls">' + sortSelect("story:sort", s.sort, [
            { value: "newest", label: "最新优先" }, { value: "oldest", label: "最早优先" }, { value: "name", label: "按名称排序" }
          ], "排序") + "</div></div>" +
        '<div id="story-filters">' + parts.filters + "</div>" +
        '<div class="results-meta" id="story-meta">' + parts.meta + "</div>" +
        '<div id="story-body" class="listing-body">' + parts.body + "</div>" +
      "</div></section></div>";
  };

  /* ==========================================================================
     主线剧情
     ========================================================================== */
  var ARC_DESC = {
    "切尔诺伯格与龙门": "从石棺苏醒到龙门篇收束：一座城市的陷落、整合运动的崛起，以及罗德岛第一次真正出手。",
    "乌萨斯寒潮": "核心城、游击队与乌萨斯旧事：霜星、爱国者与整合运动背后的乌萨斯寒潮。",
    "伦蒂尼姆风暴": "维多利亚的风暴从风暴瞭望一路推进到慈悲灯塔，王庭、公爵与罗德岛多线并行。",
    "新章": "EP15 起的源石与裂变新篇，从离解复合、反常光谱一路推进到相变临界。"
  };

  function arcMeta() {
    var names = TFG.unique(D.mainChapters.map(function (c) { return c.arc; }));
    return names.map(function (name) {
      var items = D.mainChapters.filter(function (c) { return c.arc === name; });
      return {
        name: name, items: items, range: items[0].ep + " — " + items[items.length - 1].ep,
        desc: ARC_DESC[name] || "主线篇章。"
      };
    });
  }

  function chapterCard(c) {
    var castNames = (c.cast || []).slice(0, 4).map(function (x) { return x.name; });
    var art = chapterArt("main", c.id);
    var cls = artClass("chapter-card", art) + (art && art.card ? " chapter-card--figure" : "");
    return '<a class="' + cls + '" href="#/detail/main/' + c.id + '"' +
      (art ? ' data-chapter-art="main:' + esc(c.id) + '" style="' + artStyle(art) + cardArtStyle(art) + '"' : "") + ">" +
      artLayer(art) +
      '<div class="chapter-ep"><span>EP</span><strong>' + esc(String(c.ep).replace("EP ", "")) + "</strong></div>" +
      '<div class="chapter-main"><div class="chapter-meta"><span>' + c.year + "</span>" +
        c.tags.slice(0, 2).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") +
      '</div><h3 class="chapter-title">' + esc(c.title) + '</h3><span class="chapter-en">' + esc(c.en) + "</span>" +
      '<p class="chapter-summary">' + esc(c.summary) + "</p>" +
      cardCast(castNames, 4) + "</div></a>";
  }

  V.main = function () {
    var s = TFG.state.main;
    var arcs = arcMeta();
    var current = s.arc === "全部" ? arcs : arcs.filter(function (a) { return a.name === s.arc; });
    var count = current.reduce(function (sum, a) { return sum + a.items.length; }, 0);

    var chips = filterChips("main", "arc", s.arc, [{ value: "全部", label: "全部篇章" }].concat(arcs.map(function (a) { return { value: a.name, label: a.name }; })));
    var body = current.map(function (a) {
      return '<div class="chapter-group"><div class="group-head"><h2>' + esc(a.name) + '</h2><span class="group-range">' + esc(a.range) +
        '</span><span class="group-count">' + a.items.length + ' 章</span><p class="group-desc">' + esc(a.desc) + "</p></div>" +
        '<div class="chapter-grid">' + a.items.map(chapterCard).join("") + "</div></div>";
    }).join("");

    var firstEp = D.mainChapters.length ? D.mainChapters[0].ep : "EP 01";
    var lastEp = D.mainChapters.length ? D.mainChapters[D.mainChapters.length - 1].ep : "EP 16";

    return '<div class="page">' +
      pageHead({
        crumb: "主线剧情", eyebrow: "02 / MAIN STORY", title: "主线剧情",
        desc: "按" + arcs.length + " 个篇章整理 " + firstEp + "—" + lastEp + " 的故事线：每章详情以世界观、事件脉络、主要人物与剧透细节为主，打法与关卡要点退居辅助，并附相关干员入口；每章介绍都设有「查看完整故事」入口，可进入按剧情顺序整理的官方脚本全文。",
        stat: D.mainChapters.length, statMain: "章主线剧情", statSub: firstEp + "—" + lastEp + " · " + arcs.length + " 个篇章"
      }) +
      '<section class="listing-section"><div class="container">' +
        '<div class="filter-lines"><div class="filter-line"><span class="filter-label">篇章</span><div class="chip-row" role="group" aria-label="按篇章筛选">' + chips + "</div></div></div>" +
        '<div class="results-meta">' + metaLine(count, "章主线", s.arc === "全部" ? "当前显示全部篇章" : "篇章：" + s.arc, "main", s.arc !== "全部") + "</div>" +
        '<div class="notice">' + icon("info") + "<span>主线按 CN 服进度整理至 " + lastEp + "（相变临界，2026 年 5 月）。剧情解析由编辑通读官方剧情脚本后撰写，包含关键结局与人物真相；关卡与作战要点为辅助参考，具体机制以游戏内为准。</span></div>" +
        '<div class="listing-body">' + body + "</div>" +
      "</div></section></div>";
  };

  /* ==========================================================================
     活动档案
     ========================================================================== */
  function eventCard(e) {
    var pal = TFG.eventTheme(e.type);
    var type = TFG.eventType(e.type);
    var art = chapterArt("event", e.id);
    var hasDiff = e.difficulty && e.difficulty !== "待校对";
    var castCount = (e.cast || []).length;
    var footLeft = hasDiff ? "难度 · " + esc(e.difficulty) : (e.stageCount ? "收录 " + e.stageCount + " 个关卡" : "官方记录");
    var castNames = (e.cast || []).slice(0, 3).map(function (c) { return c.name; });
    var kickerThird = castCount ? castCount + " 位干员登场" : e.guide.length + " 条辅助要点";
    return '<article class="' + artClass("event-card", art) + '"' +
      (art ? ' data-chapter-art="event:' + esc(e.id) + '" style="' + artStyle(art) + '"' : "") + ">" +
      cardHit("#/detail/event/" + e.id) +
      artLayer(art) +
      '<a class="event-visual" href="#/detail/event/' + e.id + '" style="' + themeStyle(pal, "d") + '" aria-label="查看活动 ' + esc(e.title) + ' 的剧情档案">' +
        '<span class="event-badge">' + esc(type.label) + "</span>" +
        '<span class="event-partner">' + esc(e.partner || e.subtype) + "</span>" +
        '<span class="event-year" aria-hidden="true">' + e.year + "</span>" +
        '<span class="event-code">' + esc(e.code || "—") + "</span>" +
      "</a>" + bookmarkBtn("event", e.id, "bookmark-btn--float", e.title) +
      '<div class="event-body">' +
        '<div class="event-kicker"><span>' + esc(e.date) + '</span><span class="sep"></span><span>' + esc(e.subtype) + '</span><span class="sep"></span><span>' + kickerThird + "</span></div>" +
        '<h3 class="event-title"><a href="#/detail/event/' + e.id + '">' + esc(e.title) + "</a></h3>" +
        '<p class="event-summary">' + esc(e.summary) + "</p>" +
        cardCast(castNames, 3) +
        '<div class="event-foot"><span class="event-foot-left">' + footLeft + '</span><span class="card-arrow">' + icon("arrowUpRight") + "</span></div>" +
      "</div></article>";
  }

  function yearPill(value, count, active) {
    return '<button type="button" class="year-pill' + (value === "全部" ? " year-pill--all" : "") + (active ? " is-active" : "") +
      '" data-action="set-filter" data-scope="event" data-key="year" data-value="' + value + '" aria-pressed="' + active + '"><strong>' + esc(value) +
      "</strong><small>" + count + " 项</small></button>";
  }

  V.eventParts = function () {
    var s = TFG.state.event;
    var q = s.q.trim();
    var match = function (e) {
      return TFG.matches([e.title, e.en, e.partner, e.subtype, TFG.eventType(e.type).label, e.code, e.tags.join(" "), e.summary, e.year, TFG.loreText(e)].join(" "), q);
    };
    var noYear = D.events.filter(function (e) { return (s.type === "all" || e.type === s.type) && match(e); });
    var noType = D.events.filter(function (e) { return (s.year === "全部" || String(e.year) === s.year) && match(e); });
    var list = noYear.filter(function (e) { return s.year === "全部" || String(e.year) === s.year; }).slice();
    list.sort(function (a, b) {
      var d = s.sort === "oldest" ? (a.year - b.year || a.date.localeCompare(b.date)) : (b.year - a.year || b.date.localeCompare(a.date));
      return d || D.events.indexOf(a) - D.events.indexOf(b);
    });

    var yearsHTML = yearPill("全部", noYear.length, s.year === "全部") + D.meta.years.map(function (y) {
      var count = noYear.filter(function (e) { return String(e.year) === String(y); }).length;
      return yearPill(String(y), count, s.year === String(y));
    }).join("");

    var typeOptions = [{ value: "all", label: "全部" }, { value: "collab", label: "联动活动" }, { value: "mini", label: "小型活动" }, { value: "special", label: "特别行动" }];
    var typesHTML = typeOptions.map(function (t) {
      var count = t.value === "all" ? noType.length : noType.filter(function (e) { return e.type === t.value; }).length;
      var active = s.type === t.value;
      return '<button type="button" class="type-tab' + (active ? " is-active" : "") + '" data-action="set-filter" data-scope="event" data-key="type" data-value="' + t.value +
        '" aria-pressed="' + active + '">' + t.label + " <span>" + count + "</span></button>";
    }).join("");

    var hasActive = !!(q || s.year !== "全部" || s.type !== "all");
    var desc = [];
    if (s.year !== "全部") desc.push(s.year + " 年");
    if (s.type !== "all") desc.push(TFG.eventType(s.type).label);
    if (q) desc.push("关键词：“" + q + "”");

    var body;
    if (!list.length) {
      body = emptyState("没有符合条件的活动", "试试切换年份或活动类型，或者把关键词换成一个更短的名字。", "event");
    } else {
      var groups = [], map = {};
      list.forEach(function (e) {
        var y = String(e.year);
        if (!map[y]) { map[y] = { year: y, items: [] }; groups.push(map[y]); }
        map[y].items.push(e);
      });
      body = groups.map(function (g) {
        return '<div class="event-group"><div class="group-head"><h2>' + g.year + '</h2><span class="group-count">' + g.items.length +
          ' 项记录</span></div><div class="event-grid">' + g.items.map(eventCard).join("") + "</div></div>";
      }).join("");
    }

    return {
      years: yearsHTML, types: typesHTML, meta: metaLine(list.length, "项活动", desc.join(" · "), "event", hasActive), body: body, count: list.length
    };
  };

  V.events = function () {
    var s = TFG.state.event;
    var parts = V.eventParts();
    var counts = { collab: 0, mini: 0, special: 0 };
    D.events.forEach(function (e) { if (counts[e.type] != null) counts[e.type] += 1; });

    return '<div class="page">' +
      pageHead({
        crumb: "活动档案", eyebrow: "04 / EVENT ARCHIVE", title: "七年活动档案",
        desc: "2019—2026，微型故事集、特别行动与 " + counts.collab + " 场联动活动全部归档。按年份或类型筛选，点开即可读到活动的世界观、事件脉络、主要人物与剧透细节，并跳转到登场干员的角色档案；每篇活动介绍都设有「查看完整故事」入口，可进入按剧情顺序整理的官方脚本全文；攻略要点仅作辅助。",
        stat: D.events.length, statMain: "项活动记录", statSub: "联动 " + counts.collab + " · 小型 " + counts.mini + " · 特别 " + counts.special
      }) +
      '<section class="listing-section"><div class="container">' +
        '<div class="year-strip" id="event-years" role="group" aria-label="按年份筛选活动">' + parts.years + "</div>" +
        '<div class="listing-toolbar">' +
          '<div class="type-tabs" id="event-types" role="group" aria-label="按活动类型筛选">' + parts.types + "</div>" +
          '<div class="toolbar-right">' + searchField("event-search", "event", s.q, "搜索活动名、联动 IP、剧情人物、事件或标签…") +
            sortSelect("event:sort", s.sort, [{ value: "newest", label: "最新优先" }, { value: "oldest", label: "最早优先" }], "排序") + "</div>" +
        "</div>" +
        '<div class="results-meta" id="event-meta">' + parts.meta + "</div>" +
        '<div id="event-body" class="listing-body">' + parts.body + "</div>" +
      "</div></section></div>";
  };

  /* ==========================================================================
     玩法分区
     ========================================================================== */
  /* 玩法最新主题（v0.21）：m.latestTheme 来自 tools/curated/mode-themes.json，
     经 build-data.mjs 写入 modes.js。卡片背景取该玩法最新一期活动的主题主视觉，
     以 CSS 变量（--mt-a/b/ink/alt、--mt-art/fx/fy）驱动；无数据时回退旧渐变。 */
  function modeThemeVars(lt) {
    if (!lt) return "";
    var pal = lt.palette || {};
    var css = "--mt-a:" + (pal.a || "#D5DDD2") + ";--mt-b:" + (pal.b || "#4B5B52") + ";--mt-ink:" + (pal.ink || "#101713") +
      ";--mt-alt:" + (pal.alt || pal.a || "#D5DDD2") + ";--mt-fx:" + (lt.fx || "50%") + ";--mt-fy:" + (lt.fy || "50%") + ";";
    if (lt.art) {
      // CSS 变量里的相对 url() 会按 content.css 的位置解析，这里转为基于文档的绝对地址，
      // 保证 file:// 直开与任意静态服务器路径下都能命中本地主题图。
      var artHref = lt.art;
      try { artHref = new URL(lt.art, document.baseURI).href; } catch (e) { artHref = lt.art; }
      css += "--mt-art:url('" + String(artHref).replace(/['\\\n\r]/g, encodeURIComponent) + "');";
    }
    return css;
  }

  function modeThemeLabel(lt) {
    var tip = lt.label + "：" + lt.title + "（" + lt.date + " 开放）" + (lt.note ? " " + lt.note : "");
    return '<span class="mode-theme' + (lt.status === "fallback" ? " mode-theme--fallback" : "") + '" title="' + esc(tip) + '">' +
      '<i aria-hidden="true"></i><b>' + esc(lt.label) + '</b> <span class="mode-theme-name">' + esc(lt.title) + "</span></span>";
  }

  function modeHay(m) {
    var lt = m.latestTheme;
    return [m.name, m.en, m.alias, m.categoryLabel, m.tagline, (m.intro || []).join(" "),
      (lt ? [lt.title, lt.kind, lt.label, lt.date, lt.note].join(" ") : ""),
      (m.themeLore ? [m.themeLore.title].concat((m.themeLore.items || []).map(function (it) {
        return [it.title, it.core, it.mood, (it.events || []).join(" ")].join(" ");
      })).join(" ") : ""),
      (m.facts || []).map(function (f) { return f.label + " " + f.value; }).join(" "),
      (m.bondBoard ? m.bondBoard.note + " " + m.bondBoard.groups.map(function (g) {
        return g.title + " " + (g.items || []).map(function (b) {
          return [b.name, b.kind, (b.effects || []).join(" "), (b.operators || []).map(function (o) { return o.name; }).join(" ")].join(" ");
        }).join(" ");
      }).join(" ") : ""),
      (m.strategyBoard ? (m.strategyBoard.items || []).map(function (s) {
        return [s.name, s.initiator, s.kind, (s.effects || []).join(" ")].join(" ");
      }).join(" ") : ""),
      (m.bossBoard ? (m.bossBoard.items || []).map(function (b) {
        return [b.name, (b.traits || []).map(function (g) { return g.title + " " + (g.items || []).join(" "); }).join(" ")].join(" ");
      }).join(" ") : ""),
      (m.records || []).map(function (r) { return r.title + " " + r.tag + " " + r.note; }).join(" "),
      (m.lists || []).map(function (l) { return l.title + " " + (l.items || []).map(function (it) { return it.title; }).join(" "); }).join(" ")
    ].join(" ");
  }

  function modeCard(m) {
    var pal = TFG.modeTheme(m.id);
    var lt = m.latestTheme;
    var glyph = esc(m.glyph || m.name.slice(0, 1));
    var idx = D.modes.indexOf(m) + 1;
    var aria = lt ? "查看玩法 " + m.name + " · " + lt.label + "：" + lt.title + "（" + lt.date + " 开放）" : "查看玩法 " + m.name;
    return '<article class="mode-card' + (lt ? " mode-card--theme" : "") + '"' + (lt ? ' style="' + modeThemeVars(lt) + '"' : "") + '>' +
      cardHit("#/detail/mode/" + m.id) +
      '<a class="mode-visual' + (lt ? " mode-visual--theme" : "") + '" href="#/detail/mode/' + m.id + '"' +
        (lt ? "" : ' style="' + themeStyle(pal, "d") + '"') + ' aria-label="' + esc(aria) + '">' +
        '<span class="mode-index">MODE ' + TFG.pad2(idx) + "</span>" +
        (lt ? modeThemeLabel(lt) : "") +
        '<span class="mode-glyph" aria-hidden="true">' + glyph + "</span>" +
        '<span class="mode-cat">' + esc(m.categoryLabel) + "</span>" +
      "</a>" +
      '<div class="mode-body">' +
        '<div class="mode-head"><h3 class="mode-title"><a href="#/detail/mode/' + m.id + '">' + esc(m.name) + "</a></h3>" +
          '<span class="mode-alias">' + esc(m.alias || m.categoryLabel) + "</span></div>" +
        '<p class="mode-tagline">' + esc(m.tagline) + "</p>" +
        '<dl class="mode-facts">' + (m.facts || []).slice(0, 4).map(function (f) {
          return '<div><dt>' + esc(f.label) + "</dt><dd>" + esc(f.value) + "</dd></div>";
        }).join("") + "</dl>" +
        '<div class="mode-foot"><span class="mode-record-count">' + (m.records || []).length + " 条活动记录 · " +
          (m.lists || []).reduce(function (n, l) { return n + (l.items || []).length; }, 0) + ' 项数据</span>' +
          '<a class="mode-more" href="#/detail/mode/' + m.id + '">进入玩法 ' + icon("arrowRight") + "</a></div>" +
      "</div></article>";
  }

  function modeList() {
    var s = TFG.state.mode;
    return D.modes.filter(function (m) {
      if (s.cat !== "全部" && m.categoryLabel !== s.cat) return false;
      return TFG.matches(modeHay(m), s.q);
    });
  }

  V.modeParts = function () {
    var s = TFG.state.mode;
    var list = modeList();
    var hasActive = !!(s.q.trim() || s.cat !== "全部");
    var desc = [];
    if (s.cat !== "全部") desc.push("类型：" + s.cat);
    if (s.q.trim()) desc.push("关键词：“" + s.q.trim() + "”");

    var cats = ["全部"].concat(TFG.unique(D.modes.map(function (m) { return m.categoryLabel; })));
    var filters = '<div class="filter-lines"><div class="filter-line"><span class="filter-label">分类</span><div class="chip-row" role="group" aria-label="按玩法分类筛选">' +
      filterChips("mode", "cat", s.cat, cats.map(function (c) { return { value: c, label: c }; })) +
      "</div></div></div>";

    var fallbacks = list.filter(function (m) { return m.latestTheme && m.latestTheme.status === "fallback"; });
    var themeNote = fallbacks.length
      ? '<p class="mode-theme-note"><strong>主题标注</strong>' + fallbacks.map(function (m) {
          var lt = m.latestTheme;
          return "「" + esc(m.name) + "」最新一期「" + esc(lt.title) + "」（" + esc(lt.date) + " 开放）未发布独立主题主视觉，卡片采用可确认的最近一期主题配色并标注为「" + esc(lt.label) + "」";
        }).join("；") + "；其余玩法卡片背景均取自各玩法最新一期开放活动的主题主视觉。</p>"
      : "";
    var body = list.length
      ? '<div class="mode-grid">' + list.map(modeCard).join("") + "</div>" + themeNote
      : emptyState("没有符合条件的玩法", "换一个分类，或者把关键词缩短一些再试试。", "mode");

    return { filters: filters, meta: metaLine(list.length, "个玩法", desc.join(" · "), "mode", hasActive), body: body, count: list.length };
  };

  V.modes = function () {
    var s = TFG.state.mode;
    var parts = V.modeParts();
    var recordTotal = D.modes.reduce(function (n, m) { return n + (m.records || []).length; }, 0);
    var itemTotal = D.modes.reduce(function (n, m) { return n + (m.lists || []).reduce(function (k, l) { return k + (l.items || []).length; }, 0); }, 0);
    return '<div class="page">' +
      pageHead({
        crumb: "玩法分区", eyebrow: "05 / GAME MODES", title: "玩法分区",
        desc: "集成战略、卫戍协议、生息演算、危机合约、保全派驻、促融共竞、引航者试炼与矢量突破单独成区。每个玩法都包含玩法介绍、活动记录与数据列表，不再和普通活动或干员条目混在一起。",
        stat: D.modes.length, statMain: "个独立玩法", statSub: "收录 " + recordTotal + " 条活动记录 · " + itemTotal + " 项数据条目"
      }) +
      '<section class="listing-section"><div class="container">' +
        '<div class="listing-toolbar">' + searchField("mode-search", "mode", s.q, "搜索玩法名、别名、主题、赛季或数据条目…") + "</div>" +
        '<div id="mode-filters">' + parts.filters + "</div>" +
        '<div class="results-meta" id="mode-meta">' + parts.meta + "</div>" +
        '<div id="mode-body" class="listing-body">' + parts.body + "</div>" +
      "</div></section></div>";
  };

  /* ==========================================================================
     我的收藏
     ========================================================================== */
  function savedDisplay(entry) {
    var type = entry.type, it = entry.item;
    var m = { href: "#/detail/" + type + "/" + it.id, kind: TFG.KINDS[type] };
    if (type === "operator") {
      m.kicker = it.rarity + "★ " + it.cls + " · " + it.branch + " · " + it.faction;
      m.title = it.name; m.summary = it.summary; m.glyph = it.glyph; m.theme = TFG.opTheme(it.id);
    } else if (type === "main") {
      m.kicker = it.ep + " · " + it.arc + " · " + it.year;
      m.title = it.title; m.summary = it.summary; m.glyph = String(it.ep).replace("EP ", ""); m.theme = { a: "#ecece2", b: "#9d9d8c", ink: "#101310" };
    } else if (type === "story") {
      m.kicker = (it.code && it.code !== "—" ? it.code + " · " : "") + it.region + " · " + it.year + " · " + (it.difficulty || "待校对");
      m.title = it.title; m.summary = it.summary; m.glyph = it.code && it.code !== "—" ? it.code : "支"; m.theme = TFG.regionTheme(it.region);
    } else if (type === "mode") {
      m.kicker = it.categoryLabel + " · " + (it.records || []).length + " 条记录";
      m.title = it.name; m.summary = it.tagline; m.glyph = it.glyph || "玩"; m.theme = TFG.modeTheme(it.id);
    } else {
      var typeInfo = TFG.eventType(it.type);
      m.kicker = it.year + " · " + typeInfo.label + " · " + it.subtype;
      m.title = it.title; m.summary = it.summary;
      m.glyph = it.code && it.code !== "—" ? it.code : (it.type === "collab" ? "联" : it.type === "mini" ? "短" : "特");
      m.theme = TFG.eventTheme(it.type);
    }
    return m;
  }

  V.bookmarks = function () {
    var entries = TFG.savedEntries();
    var current = TFG.state.saved.type;
    var counts = { all: entries.length, operator: 0, main: 0, story: 0, event: 0, mode: 0 };
    entries.forEach(function (e) { counts[e.type] += 1; });
    var filtered = current === "all" ? entries : entries.filter(function (e) { return e.type === current; });

    var tabs = ["all", "operator", "main", "story", "event", "mode"].map(function (t) {
      var label = t === "all" ? "全部" : TFG.KINDS[t].label;
      var active = current === t;
      return '<button type="button" class="type-tab' + (active ? " is-active" : "") + '" data-action="set-filter" data-scope="saved" data-key="type" data-value="' + t +
        '" aria-pressed="' + active + '">' + label + " <span>" + counts[t] + "</span></button>";
    }).join("");

    var body;
    if (!entries.length) {
      body = '<div class="empty-state"><span class="empty-mark" aria-hidden="true">00</span><h3>收藏夹还是空的</h3>' +
        "<p>在干员、主线、支线、活动或玩法卡片上点一下书签，或者在详情页收藏，常看的条目就会出现在这里。收藏只保存在当前浏览器。</p>" +
        '<div class="empty-actions"><a class="btn btn-primary btn-sm" href="#/operators">去逛干员</a><a class="btn btn-outline btn-sm" href="#/events">看看活动</a></div></div>';
    } else if (!filtered.length) {
      body = '<div class="empty-state"><span class="empty-mark" aria-hidden="true">∅</span><h3>这个分类下还没有收藏</h3><p>切换到“全部”，或者去对应板块收藏几条常看的资料。</p>' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="set-filter" data-scope="saved" data-key="type" data-value="all">查看全部收藏</button></div>';
    } else {
      body = '<div class="saved-list">' + filtered.map(function (entry) {
        var m = savedDisplay(entry);
        return '<article class="saved-card">' +
          '<div class="saved-tile" style="' + themeStyle(m.theme, "t") + '" aria-hidden="true">' + esc(m.glyph) + "</div>" +
          '<div class="saved-main"><div class="saved-kicker"><span class="saved-kind">' + m.kind.label + "</span><span>" + esc(m.kicker) + "</span></div>" +
          '<a class="saved-title" href="' + m.href + '">' + esc(m.title) + '</a><p class="saved-summary">' + esc(m.summary) + "</p></div>" +
          '<div class="saved-actions">' + bookmarkBtn(entry.type, entry.id, "", m.title) +
          '<a class="saved-open" href="' + m.href + '">打开档案 ' + icon("arrowRight") + "</a></div></article>";
      }).join("") + "</div>";
    }

    var desc = current === "all" ? "浏览器本地保存" : "当前：" + (current === "all" ? "全部" : TFG.KINDS[current].label);
    var meta = filtered.length
      ? metaLine(filtered.length, "条收藏", desc, "saved", current !== "all")
      : "";

    return '<div class="page">' +
      pageHead({
        crumb: "我的收藏", eyebrow: "06 / SAVED FILES", title: "我的收藏",
        desc: "把常看的干员档案、主线章节、支线与活动剧情收进自己的档案夹。数据只保存在当前浏览器的本地存储里，不会上传到任何服务器。",
        stat: entries.length, statMain: "条已收藏", statSub: "浏览器本地存储 · 清除站点数据会丢失"
      }) +
      '<section class="listing-section"><div class="container">' +
        '<div class="saved-tabs-row"><div class="type-tabs" role="group" aria-label="按资料类型筛选收藏">' + tabs + "</div>" +
          (entries.length ? '<span class="section-note">点击书签图标即可移除收藏</span>' : "") + "</div>" +
        '<div class="results-meta">' + meta + "</div>" +
        '<div class="listing-body">' + body + "</div>" +
      "</div></section></div>";
  };
})();
