/* ==========================================================================
   泰拉攻略站 · 视图层 B（五类详情页 / 404）
   干员档案（剧情向） / 主线 / 支线 / 活动 / 玩法
   v0.3：以剧情梳理与角色介绍为核心——剧情条目首屏展示「背景故事 · 剧情解析」，
        文末列出相关干员入口；干员页展示生平、背景、性格、关系与关键出场，
        并链接回对应剧情；打法类内容折叠为「辅助信息」。
   ========================================================================== */
(function () {
  "use strict";

  var TFG = window.TFG;
  var D = TFG.data;
  var V = TFG.views = TFG.views || {};
  var esc = TFG.esc;
  var icon = TFG.icon;
  var pad2 = TFG.pad2;

  function themeStyle(theme, prefix) {
    return "--" + prefix + "-a:" + theme.a + ";--" + prefix + "-b:" + theme.b + ";--" + prefix + "-ink:" + theme.ink;
  }

  /* ==========================================================================
     主题背景图层（纯 CSS 绘制：斜切色块 / 警示斜纹 / 同心环 / 网点 / 大字 / 侧栏竖排字）
     参考各期活动 PV 与平面设计，仅依赖主题色变量，无外链图片，加载稳定。
     ========================================================================== */
  function artBackdrop(kind, item) {
    var motif = TFG.artMotif(kind, item);
    var rail = "", type = "";
    if (kind === "main") {
      rail = "MAIN STORY / " + String(item.ep || "").replace(/\s+/g, "") + " / " + (item.arc || "") + (item.en ? " / " + item.en : "");
      type = item.en || String(item.ep || "").replace("EP ", "EP ");
    } else if (kind === "story") {
      rail = "SIDE STORY / " + (item.code && item.code !== "—" ? item.code : "SS") + " / " + (item.region || "") + " / " + item.year + (item.en ? " / " + item.en : "");
      type = (item.en && String(item.en).length <= 24) ? item.en : (item.code && item.code !== "—" ? item.code : String(item.year || "SS"));
    } else {
      var t = TFG.eventType(item.type);
      rail = "EVENT FILE / " + t.en + " / " + (item.code && item.code !== "—" ? item.code + " / " : "") + item.year + (item.en ? " / " + item.en : "");
      if (item.partner) type = item.partner;
      else if (item.en && String(item.en).length <= 22 && !/×/.test(item.en)) type = item.en;
      else type = item.code && item.code !== "—" ? item.code : "EVENT";
    }
    return '<div class="hero-art" data-motif="' + motif + '" data-art-kind="' + kind + '" aria-hidden="true">' +
      '<span class="ha-glow"></span><span class="ha-grid"></span><span class="ha-dots"></span>' +
      '<span class="ha-rings"></span><span class="ha-hatch"></span><span class="ha-slash"></span>' +
      '<span class="ha-type">' + esc(type) + '</span>' +
      '<span class="ha-rail">' + esc(rail) + '</span>' +
      '<span class="ha-frame"><i></i><i></i></span>' +
      '</div>';
  }

  function crumb(items) {
    return '<nav class="breadcrumb" aria-label="面包屑">' + items.map(function (it, i) {
      var sep = i ? '<span aria-hidden="true">/</span>' : "";
      return sep + (it.href ? '<a href="' + it.href + '"' + (it.attr || "") + '>' + esc(it.label) + "</a>" : '<span aria-current="page">' + esc(it.label) + "</span>");
    }).join("") + "</nav>";
  }

  function paragraphs(arr, cls) {
    arr = arr || [];
    if (!arr.length) return "";
    return '<div class="prose-block' + (cls ? " " + cls : "") + '">' + arr.map(function (p) {
      return "<p>" + esc(p) + "</p>";
    }).join("") + "</div>";
  }

  /* 背景故事：优先使用三段式剧情概括（{t,x} 身份与背景 / 关键经历 / 关系与立场），
     旧数据或字符串条目回退为普通段落，保证兼容。 */
  function backgroundStory(background) {
    background = background || [];
    if (!background.length) return "";
    var structured = background.some(function (p) { return p && typeof p === "object"; });
    if (!structured) return paragraphs(background);
    return '<div class="story-brief">' + background.map(function (p, i) {
      if (!p || typeof p !== "object") return '<p class="story-brief-plain">' + esc(p) + "</p>";
      return '<section class="story-brief-part">' +
        '<div class="story-brief-mark" aria-hidden="true"><span>' + pad2(i + 1) + '</span><i></i></div>' +
        '<div class="story-brief-body"><h3>' + esc(p.t) + "</h3><p>" + esc(p.x) + "</p></div>" +
        "</section>";
    }).join("") + "</div>";
  }

  function tagRow(tags, limit) {
    tags = tags || [];
    return '<div class="tag-row">' + tags.slice(0, limit || tags.length).map(function (t) {
      return '<span class="tag">' + esc(t) + "</span>";
    }).join("") + "</div>";
  }

  function bullets(arr, small) {
    arr = arr || [];
    if (!arr.length) return "";
    return '<ul class="bullet-list' + (small ? " bullet-list--sm" : "") + '">' + arr.map(function (t) {
      return "<li>" + esc(t) + "</li>";
    }).join("") + "</ul>";
  }

  function guideList(arr) {
    arr = arr || [];
    if (!arr.length) return "";
    return '<ol class="guide-list">' + arr.map(function (t, i) {
      return "<li><span>" + pad2(i + 1) + "</span><p>" + esc(t) + "</p></li>";
    }).join("") + "</ol>";
  }

  function block(index, title, inner) {
    return '<section class="content-block"><div class="block-head"><span class="block-index">' + index + "</span><h2>" + esc(title) + "</h2></div>" + inner + "</section>";
  }

  /* 按顺序自动编号的内容块 */
  function blockList(items) {
    return items.filter(function (it) { return it && it[1]; }).map(function (it, i) {
      return block(pad2(i + 1), it[0], it[1]);
    }).join("");
  }

  function bookmarkAction(type, id, title, outline) {
    var saved = TFG.isSaved(type, id);
    return '<button type="button" class="btn ' + (outline ? "btn-outline" : "btn-primary") + ' bookmark-action' + (saved ? " is-saved" : "") + '" data-action="toggle-bookmark" data-type="' + type +
      '" data-id="' + id + '" data-title="' + esc(title) + '" data-bookmark-action="1" aria-pressed="' + saved + '">' + icon("bookmark") +
      "<span>" + (saved ? "已收藏 · 点击取消" : "收藏此档案") + "</span></button>";
  }

  function dataNotice(text) {
    return '<div class="sample-notice">' + icon("info") + "<span>" + esc(text) + "</span></div>";
  }

  function sideMeta(facts) {
    return '<div class="side-card"><h3>条目信息</h3><dl class="side-facts">' + facts.filter(function (f) {
      return f && f[1] !== undefined && f[1] !== null && f[1] !== "";
    }).map(function (f) {
      return '<div class="side-fact"><dt>' + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
    }).join("") + "</dl></div>";
  }

  function sideLinks(title, links) {
    if (!links.length) return "";
    return '<div class="side-card"><h3>' + esc(title) + '</h3><div class="mini-links">' + links.map(function (l) {
      return '<a class="mini-link" href="' + l.href + '"><span class="mini-tag">' + esc(l.tag) + '</span><span class="mini-title">' + esc(l.title) + "</span>" + icon("arrowRight") + "</a>";
    }).join("") + "</div></div>";
  }

  function sideNote(title, text) {
    return '<div class="side-card"><h3>' + esc(title) + '</h3><p class="side-note">' + esc(text) + "</p></div>";
  }

  function actions(bookmarkHTML, secondaryHref, secondaryLabel, extraHTML) {
    return '<div class="detail-actions">' + (extraHTML || "") + bookmarkHTML + '<a class="btn btn-outline" href="' + secondaryHref + '">' + esc(secondaryLabel) + " " + icon("arrowRight") + "</a></div>";
  }

  function dateRange(start, end, fallback) {
    if (!start) return fallback || "常驻开放";
    return end ? start + " 至 " + end : start + " 起";
  }

  function leadP(text) {
    return '<p class="block-lead">' + esc(text) + "</p>";
  }

  function typeBadge(type) {
    return type === "main" ? "主线" : type === "story" ? "支线" : type === "event" ? "活动" : type === "operator" ? "干员" : "档案";
  }

  function opById(id) {
    return id ? TFG.findById("operator", id) : null;
  }

  function opLook(name, id) {
    var op = id ? opById(id) : null;
    if (op) return { glyph: op.glyph, style: themeStyle(TFG.opTheme(op.id), "op"), op: op };
    return { glyph: String(name || "?").slice(0, 1), style: themeStyle(TFG.DEFAULT_OP_THEME, "op"), op: null };
  }

  /* ==========================================================================
     人物 / 关系 / 出场 通用组件
     ========================================================================== */
  function castCard(c) {
    var look = opLook(c.name, c.id);
    var role = c.role || (c.major ? "主要登场" : "登场干员");
    var metaParts = [];
    if (!c.npc) {
      var op = opById(c.id);
      if (op) metaParts.push(op.cls + " · " + op.branch);
    }
    if (c.lines) metaParts.push("台词 " + c.lines + " 条");
    if (c.files) metaParts.push(c.files + " 个脚本");
    if (c.key) metaParts.push("核心登场");
    var inner = '<span class="cast-glyph" style="' + look.style + '" aria-hidden="true">' + (c.npc ? "" : TFG.avatarImg({ id: c.id, name: c.name }, "cast-photo")) + esc(look.glyph) + "</span>" +
      '<span class="cast-body"><span class="cast-top"><strong>' + esc(c.name) + '</strong><span class="cast-role' + (c.npc ? " cast-role--npc" : "") + '">' + esc(role) + "</span></span>" +
      (metaParts.length ? '<span class="cast-meta">' + esc(metaParts.join(" · ")) + "</span>" : "") +
      (c.note ? '<span class="cast-note">' + esc(c.note) + "</span>" : "") +
      "</span>";
    if (c.npc) return '<div class="cast-card cast-card--npc" data-cast-npc="' + esc(c.name) + '">' + inner + "</div>";
    return '<a class="cast-card" href="#/detail/operator/' + esc(c.id) + '" data-cast-id="' + esc(c.id) + '">' + inner +
      '<span class="cast-go" aria-hidden="true">' + icon("arrowUpRight") + "</span></a>";
  }

  /* 合并「编辑整理的人物」与「脚本统计的说话人」：
     编辑列出的人物按原顺序优先，其后是其余登场干员（按台词降序）与其余剧情人物。 */
  function mergedCast(item) {
    var lore = item.lore || {};
    var cast = item.cast || [];
    var byId = {};
    cast.forEach(function (c) { byId[c.id] = c; });
    var out = [], seenOp = {}, seenNpc = {};
    (lore.curated ? (lore.characters || []) : []).forEach(function (c) {
      if (c.id && opById(c.id)) {
        var hit = byId[c.id] || {};
        out.push({ name: c.name, id: c.id, role: c.role || "登场干员", note: c.note || "", lines: hit.lines || 0, files: hit.files || 0, major: hit.major, curated: true });
        seenOp[c.id] = true;
      } else {
        var nm = c.name || (c.id || "?");
        out.push({ name: nm, npc: true, role: c.role || "剧情人物", note: c.note || "", curated: true });
        seenNpc[nm] = true;
      }
    });
    cast.slice().sort(function (a, b) { return (b.lines || 0) - (a.lines || 0); }).forEach(function (c) {
      if (seenOp[c.id]) return;
      out.push({ name: c.name, id: c.id, role: c.major ? "主要登场" : "登场干员", lines: c.lines, files: c.files, major: c.major });
      seenOp[c.id] = true;
    });
    (item.npcCast || []).forEach(function (n) {
      if (seenNpc[n.name]) return;
      out.push({ name: n.name, npc: true, role: "剧情人物", lines: n.lines });
      seenNpc[n.name] = true;
    });
    return out;
  }

  function castSummary(item) {
    var all = mergedCast(item);
    var ops = all.filter(function (c) { return !c.npc; }).length;
    var npcs = all.filter(function (c) { return c.npc; }).length;
    if (!ops && !npcs) return "";
    return (ops ? ops + " 位干员" : "") + (ops && npcs ? " · " : "") + (npcs ? npcs + " 位人物" : "");
  }

  function relatedCastLinks(item, limit) {
    var ops = mergedCast(item).filter(function (c) { return !c.npc; });
    return ops.slice(0, limit || 5).map(function (c) {
      return { href: "#/detail/operator/" + c.id, tag: "干员", title: c.name };
    });
  }

  /* ==========================================================================
     大型栏目：背景故事 · 剧情解析（不折叠，完整展开）
     ========================================================================== */
  function lorePanel(no, mod, title, en, inner, extraClass) {
    return '<article class="lore-panel lore-panel--' + mod + (extraClass ? " " + extraClass : "") + '">' +
      '<div class="lore-panel-head"><span class="lore-no">' + no + '</span><h3>' + esc(title) + '</h3><span class="lore-en">' + esc(en) + "</span></div>" +
      inner + "</article>";
  }

  /* 剧透细节面板（v0.16）：正文默认折叠隐藏（hidden），标题栏右侧提供展开 / 收起按钮；
     初始渲染即带 hidden，页面加载、切换条目或返回该页时都不会直接露出剧透内容。
     纯玩法归档活动的「补充说明」沿用同一折叠结构，按钮与提示文案改为补充说明。 */
  function loreSpoilerPanel(no, title, en, inner, opts) {
    opts = opts || {};
    var bodyId = "spoiler-body-" + String(opts.type || "lore") + "-" + String(opts.id || "").replace(/[^a-zA-Z0-9_-]/g, "-");
    var expandedLabel = opts.playOnly ? "收起补充说明" : "收起剧透细节";
    var collapsedLabel = opts.playOnly ? "展开补充说明" : "展开剧透细节";
    var hint = opts.playOnly
      ? "已折叠 " + (opts.count || 0) + " 条补充说明，点击“" + collapsedLabel + "”查看。"
      : "已折叠 " + (opts.count || 0) + " 条剧透细节（含关键结局与人物真相），点击“" + collapsedLabel + "”查看。";
    return '<article class="lore-panel lore-panel--spoilers lore-panel--wide lore-panel--fold" data-spoiler-fold="1" data-label-expanded="' + esc(expandedLabel) + '" data-label-collapsed="' + esc(collapsedLabel) + '">' +
      '<div class="lore-panel-head">' +
        '<span class="lore-no">' + no + '</span>' +
        '<h3>' + esc(title) + '</h3>' +
        '<span class="lore-en">' + esc(en) + '</span>' +
        '<button type="button" class="spoiler-toggle" data-action="toggle-spoiler" aria-expanded="false" aria-controls="' + esc(bodyId) + '">' +
          '<span class="spoiler-toggle-label">' + esc(collapsedLabel) + '</span>' +
          '<span class="spoiler-toggle-icon" aria-hidden="true">' + icon("chevronDown") + '</span>' +
        '</button>' +
      '</div>' +
      '<p class="spoiler-fold-hint">' + icon("info") + '<span>' + esc(hint) + '</span></p>' +
      '<div class="spoiler-fold-body" id="' + esc(bodyId) + '" hidden>' + inner + '</div>' +
      '</article>';
  }

  function loreSection(item, type) {
    var lore = item.lore || {};
    var curated = !!lore.curated;
    var world = lore.world || [];
    var plot = lore.plot || [];
    var spoilers = lore.spoilers || [];
    var themes = lore.themes || [];
    var all = mergedCast(item);
    var panelChars = curated ? all.filter(function (c) { return c.curated; }) : all.slice(0, 8);
    // 纯玩法归档活动：未收录独立剧情脚本、也没有可列人物
    var playOnly = curated && !all.length && !item.scriptLines;

    var intro;
    if (!curated) {
      intro = "本篇的剧情解析仍在整理中。目前已经接入官方剧情脚本的人物出场与台词统计，并保留原有剧情焦点；以下为当前可读的内容，后续会逐步补全。";
    } else if (playOnly) {
      intro = "本条目为玩法归档，未收录独立剧情脚本与角色线。以下概述活动内容、玩法与奖励结构；相关剧情线可参考同期主线与支线。";
    } else {
      intro = "以下依次呈现世界观、事件脉络、主要人物与剧透细节，含关键结局与人物真相，请按需阅读。";
    }

    var head = '<header class="lore-head">' +
      '<div class="lore-head-copy">' +
        '<p class="eyebrow">STORY ARCHIVE / 背景故事 · 剧情解析</p>' +
        '<h2 class="lore-title" id="lore-title">背景故事<span>与剧情解析</span></h2>' +
        (lore.subtitle ? '<p class="lore-subtitle">' + esc(lore.subtitle) + "</p>" : "") +
        '<p class="lore-intro">' + esc(intro) + "</p>" +
      "</div>" +
      '<div class="lore-stamp" aria-hidden="true"><span>' + (curated ? "ARCHIVE" : "PENDING") + "</span><strong>" + (type === "main" ? "MAIN" : type === "story" ? "SIDE" : "EVENT") + "</strong><em>" + esc(String(item.year || "")) + "</em></div>" +
      "</header>";

    if (!curated) head += '<p class="lore-notice">' + icon("info") + "<span>本条目尚未完成深度剧情解析。" + (item.summary ? "可先阅读下方速览与已接入的人物数据。" : "") + "</span></p>";

    var worldInner = world.length ? paragraphs(world) : '<p class="lore-empty">世界观综述整理中。' + (item.summary ? "可先参考页面速览中的故事背景。" : "") + "</p>";
    var plotInner;
    if (plot.length) {
      plotInner = '<ol class="lore-timeline">' + plot.map(function (p, i) {
        return '<li class="lore-step"><span class="lore-step-no">' + pad2(i + 1) + '</span><div class="lore-step-body"><h4>' + esc(p.t) + "</h4><p>" + esc(p.x) + "</p></div></li>";
      }).join("") + "</ol>";
    } else {
      plotInner = '<p class="lore-empty">事件脉络的逐段梳理整理中。' + (all.length ? "目前可先通过下方人物与文末“相关干员”了解谁登场、谁的台词最多。" : "") + "</p>";
    }

    var charsInner;
    if (panelChars.length) {
      charsInner = '<div class="lore-cast-grid">' + panelChars.map(castCard).join("") + "</div>" +
        '<p class="lore-cast-foot">人物按编辑整理顺序 / 台词条数排列，台词与脚本文件数来自官方剧情脚本统计；点击干员卡片可进入角色档案。</p>';
    } else {
      charsInner = '<p class="lore-empty">' + (playOnly ? "本条目未收录独立剧情脚本，故不列登场人物。" : "暂未从已收录的官方剧情脚本中检出登场人物台词。") + "</p>";
    }

    var spoilersInner;
    if (spoilers.length) {
      spoilersInner = '<div class="lore-spoilers">' + spoilers.map(function (s) {
        return '<article class="lore-spoiler"><h4><span>' + (playOnly ? "NOTE" : "SPOILER") + '</span>' + esc(s.t) + "</h4><p>" + esc(s.x) + "</p></article>";
      }).join("") + "</div>";
    } else {
      spoilersInner = '<p class="lore-empty">剧透细节整理中，完整结局与人物真相将在此展开。</p>';
    }

    var themesHTML = themes.length
      ? '<div class="lore-themes"><span class="lore-themes-label">主题关键词</span>' + themes.map(function (t) { return '<span class="tag tag--accent">' + esc(t) + "</span>"; }).join("") + "</div>"
      : "";

    var panelDefs = [
      { mod: "world", title: playOnly ? "活动概述" : "世界观", en: "WORLD", inner: worldInner, cls: "" },
      { mod: "plot", title: playOnly ? "玩法与奖励" : "事件脉络", en: "PLOT", inner: plotInner, cls: "" }
    ];
    if (panelChars.length || !playOnly) panelDefs.push({ mod: "chars", title: "主要人物", en: "CHARACTERS", inner: charsInner, cls: "lore-panel--wide" });

    var panels = '<div class="lore-grid">' + panelDefs.map(function (p, i) {
      return lorePanel(pad2(i + 1), p.mod, p.title, p.en, p.inner, p.cls || undefined);
    }).join("") +
      loreSpoilerPanel(pad2(panelDefs.length + 1), playOnly ? "补充说明" : "剧透细节", playOnly ? "NOTE" : "SPOILERS", spoilersInner, {
        type: type, id: item.id, playOnly: playOnly, count: spoilers.length
      }) +
      "</div>" + themesHTML;

    var foot = '<p class="lore-source">' + icon("info") + "<span>剧情正文与台词统计来自官方剧情脚本（CN），人物台词按说话人统计、含分支与重复台词；世界观、事件脉络、人物说明与剧透细节为编辑通读脚本后的整理，仅代表整理者观点。</span></p>";

    return '<section class="lore-hub" id="lore" data-lore="' + esc(type + ":" + item.id) + '" data-curated="' + (curated ? "1" : "0") + '" aria-labelledby="lore-title">' +
      head + panels + foot + "</section>";
  }

  /* ==========================================================================
     相关干员 / 剧情人物 入口（活动、支线、主线详情页下方）
     ========================================================================== */
  function relatedOperators(item) {
    var all = mergedCast(item);
    var ops = all.filter(function (c) { return !c.npc; });
    var npcs = all.filter(function (c) { return c.npc; });
    if (!ops.length && !npcs.length) return "";

    var opMain = ops.slice(0, 12);
    var opRest = ops.slice(12);
    var npcMain = npcs.slice(0, 8);
    var npcRest = npcs.slice(8);

    var html = '<section class="content-block related-cast" id="related-operators">' +
      '<div class="block-head"><span class="block-index">CAST</span><h2>相关干员</h2></div>' +
      '<p class="block-lead">' +
        (ops.length ? "本条目涉及的干员共 " + ops.length + " 位，按编辑整理顺序与台词条数排列。点击卡片进入角色档案，可继续查看生平、性格、阵营关系与其余剧情出场。" : "本条目暂未统计到干员台词记录。") +
      "</p>" +
      (opMain.length ? '<div class="cast-grid">' + opMain.map(castCard).join("") + "</div>" : "") +
      (opRest.length ? '<details class="fold more-fold"><summary><span>展开其余 ' + opRest.length + ' 位登场干员</span></summary><div class="cast-grid">' + opRest.map(castCard).join("") + "</div></details>" : "") +
      (npcs.length ? '<div class="related-npc"><h3 class="related-sub">剧情人物 <small>非可操作干员 · ' + npcs.length + " 位</small></h3>" +
        '<div class="cast-grid cast-grid--npc">' + npcMain.map(castCard).join("") + "</div>" +
        (npcRest.length ? '<details class="fold more-fold"><summary><span>展开其余 ' + npcRest.length + ' 位剧情人物</span></summary><div class="cast-grid cast-grid--npc">' + npcRest.map(castCard).join("") + "</div></details>" : "") +
        "</div>" : "") +
      "</section>";
    return html;
  }

  /* ==========================================================================
     折叠区：辅助信息（打法 / 关卡 / 奖励）与编辑点评
     ========================================================================== */
  function auxInfoFold(title, hint, inner) {
    if (!inner) return "";
    return '<details class="fold fold--aux"><summary><span class="fold-eyebrow">AUX / 辅助信息</span><strong>' + esc(title) + "</strong><small>" + esc(hint || "") + "</small></summary>" +
      '<div class="fold-body">' + inner + "</div></details>";
  }

  function editorialFold(o) {
    if (!o.curated) return "";
    var parts = [];
    if (o.strengths && o.strengths.length) parts.push('<div class="aux-part"><h3>核心优势</h3>' + bullets(o.strengths) + "</div>");
    if (o.usage && o.usage.length) parts.push('<div class="aux-part"><h3>使用要点</h3>' + guideList(o.usage) + "</div>");
    if (o.build && o.build.length) parts.push('<div class="aux-part"><h3>培养建议</h3>' + bullets(o.build) + "</div>");
    if (o.synergy && o.synergy.length) parts.push('<div class="aux-part"><h3>相性搭配</h3>' + bullets(o.synergy) + "</div>");
    if (!parts.length) return "";
    return '<details class="fold fold--aux fold--guide"><summary><span class="fold-eyebrow">AUX / 辅助参考</span><strong>作战与培养建议</strong><small>玩法向编辑点评，与剧情无关 · 点击展开</small></summary>' +
      '<div class="fold-body">' + parts.join("") + "</div></details>";
  }

  /* ---------- 关卡一览 ---------- */
  function stageBlock(stages, stageCount) {
    if (!stages || !stages.length) return "";
    return '<p class="block-lead">共收录 ' + (stageCount || stages.length) + " 个关卡 / 作战节点（已排除剧情与教学关）：</p>" +
      '<div class="stage-grid">' + stages.map(function (st) {
        return '<div class="stage-item"><span class="stage-code">' + esc(st.code) + '</span><span class="stage-name">' + esc(st.name || "—") + "</span></div>";
      }).join("") + "</div>";
  }

  /* ==========================================================================
     干员详情（剧情向角色档案）
     ========================================================================== */
  function statGrid(o) {
    var s = o.stats || {};
    var cells = [
      ["生命上限", s.hp != null ? s.hp : "—", ""],
      ["攻击", s.atk != null ? s.atk : "—", ""],
      ["防御", s.def != null ? s.def : "—", ""],
      ["法术抗性", s.res != null ? s.res : "—", ""],
      ["部署费用", s.cost != null ? s.cost : "—", ""],
      ["阻挡数", s.block != null ? s.block : "—", ""],
      ["攻击间隔", s.interval != null ? s.interval : "—", "s"],
      ["再部署", s.respawn != null ? s.respawn : "—", "s"],
      ["满级", s.maxLv != null ? (s.rank || "精英2") + " Lv." + s.maxLv : "—", ""],
      ["部署位置", o.position || "—", ""],
      ["职业分支", o.branch || "—", ""],
      ["定位标签", (o.tags || []).join(" / ") || "—", ""]
    ];
    return '<dl class="stat-grid">' + cells.map(function (c) {
      return '<div class="stat-cell"><dt>' + esc(c[0]) + "</dt><dd><strong>" + esc(c[1]) + "</strong>" + (c[2] ? "<small>" + esc(c[2]) + "</small>" : "") + "</dd></div>";
    }).join("") + "</dl>" +
      '<p class="stat-note">数值为精英化最高阶段、满级（专精前）面板，来自官方数据表；实际作战会受信赖、潜能与模组影响。</p>';
  }

  function talentList(talents) {
    return '<div class="talent-list">' + talents.map(function (t) {
      return '<div class="talent-item">' +
        '<div class="talent-head"><strong>' + esc(t.name) + "</strong>" + (t.unlock ? '<span class="talent-unlock">' + esc(t.unlock) + "</span>" : "") + "</div>" +
        '<p class="talent-desc">' + esc(t.desc) + "</p>" +
        (t.pot ? '<p class="talent-pot"><span>潜能提升</span>' + esc(t.pot) + "</p>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function durText(dur) {
    if (dur == null) return "—";
    if (dur < 0) return "无限";
    if (dur === 0) return "瞬发";
    return dur + "s";
  }

  function skillList(skills) {
    if (!skills || !skills.length) {
      return '<div class="notice">' + icon("info") + "<span>该干员没有可主动释放的技能（属于基础作战单位或召唤物）。</span></div>";
    }
    return '<div class="skill-list">' + skills.map(function (s, i) {
      var meta = [
        ["技力回复", s.sp || "—"],
        ["触发方式", s.trigger || "—"],
        ["消耗", s.cost != null ? s.cost : "—"],
        ["初始", s.init != null ? s.init : "—"],
        ["持续", durText(s.dur)]
      ];
      if (s.charges) meta.push(["充能", s.charges + " 次"]);
      return '<article class="skill-card">' +
        '<div class="skill-head"><span class="skill-index">S' + (i + 1) + "</span><h3>" + esc(s.name) + "</h3>" +
          '<span class="skill-badge">' + esc(s.sp || "") + (s.trigger ? " · " + esc(s.trigger) : "") + "</span></div>" +
        '<dl class="skill-meta">' + meta.map(function (m) {
          return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>";
        }).join("") + "</dl>" +
        '<p class="skill-desc">' + esc(s.desc || "—") + "</p></article>";
    }).join("") + "</div>";
  }

  function moduleList(modules) {
    if (!modules || !modules.length) return "";
    return '<div class="module-list">' + modules.map(function (m) {
      return '<div class="module-item"><span class="module-code">' + esc(m.code) + "</span><strong>" + esc(m.name) + "</strong>" +
        '<span class="module-kind">' + esc(m.kind) + "</span></div>";
    }).join("") + "</div>";
  }

  function cvText(cv) {
    if (!cv) return "";
    var parts = [];
    if (cv.cn) parts.push("中 " + cv.cn);
    if (cv.jp) parts.push("日 " + cv.jp);
    if (cv.kr) parts.push("韩 " + cv.kr);
    if (cv.en) parts.push("英 " + cv.en);
    return parts.join(" / ");
  }

  function textWithBreaks(text) {
    return '<div class="archive-text">' + String(text || "").split(/\r?\n/).map(function (line) {
      return line.trim() ? "<p>" + esc(line) + "</p>" : "";
    }).join("") + "</div>";
  }

  function lifeList(life) {
    if (!life || !life.length) return "";
    return '<ol class="life-track">' + life.map(function (t, i) {
      return '<li class="life-step"><span class="life-no">' + pad2(i + 1) + '</span><p>' + esc(t) + "</p></li>";
    }).join("") + "</ol>";
  }

  function relationCard(r) {
    var op = r.id ? opById(r.id) : null;
    if (op) {
      var look = opLook(op.name, op.id);
      return '<a class="relation-card" href="#/detail/operator/' + esc(op.id) + '" data-relation-id="' + esc(op.id) + '">' +
        '<span class="cast-glyph" style="' + look.style + '" aria-hidden="true">' + TFG.avatarImg(op, "cast-photo") + esc(look.glyph) + "</span>" +
        '<span class="cast-body"><span class="cast-top"><strong>' + esc(r.name || op.name) + '</strong><span class="cast-role">' + esc(op.cls + " · " + op.branch) + "</span></span>" +
        (r.note ? '<span class="cast-note">' + esc(r.note) + "</span>" : "") + "</span>" +
        '<span class="cast-go" aria-hidden="true">' + icon("arrowUpRight") + "</span></a>";
    }
    var look2 = opLook(r.name, null);
    return '<div class="relation-card relation-card--npc">' +
      '<span class="cast-glyph" style="' + look2.style + '" aria-hidden="true">' + esc(look2.glyph) + "</span>" +
      '<span class="cast-body"><span class="cast-top"><strong>' + esc(r.name) + '</strong><span class="cast-role cast-role--npc">剧情人物</span></span>' +
      (r.note ? '<span class="cast-note">' + esc(r.note) + "</span>" : "") + "</span></div>";
  }

  function relationCards(relations) {
    relations = relations || [];
    if (!relations.length) return "";
    return '<div class="relation-grid">' + relations.map(relationCard).join("") + "</div>";
  }

  function relationLinks(relations) {
    relations = relations || [];
    if (!relations.length) return "";
    return '<div class="side-card"><h3>阵营关系</h3><div class="mini-links">' + relations.map(function (r) {
      var op = r.id ? opById(r.id) : null;
      if (op) return '<a class="mini-link" href="#/detail/operator/' + esc(op.id) + '"><span class="mini-tag">干员</span><span class="mini-title">' + esc(r.name || op.name) + "</span>" + icon("arrowRight") + "</a>";
      return '<div class="mini-link mini-link--static"><span class="mini-tag">人物</span><span class="mini-title">' + esc(r.name) + "</span></div>";
    }).join("") + "</div></div>";
  }

  function appearanceRow(a) {
    return '<a class="appearance-row" href="#/detail/' + a.type + "/" + a.id + '" data-appearance="' + esc(a.type + ":" + a.id) + '">' +
      '<span class="ap-kind ap-kind--' + a.type + '">' + typeBadge(a.type) + "</span>" +
      '<span class="ap-main"><span class="ap-title">' + esc(a.title) +
        (a.key ? '<span class="ap-key">核心登场</span>' : (a.major ? '<span class="ap-major">主要登场</span>' : "")) + "</span>" +
        '<span class="ap-meta">' + esc(a.date || (a.year ? a.year + " 年" : "—")) +
          (a.lines ? " · 台词 " + a.lines + " 条" : "") + (a.files ? " · " + a.files + " 个脚本" : "") + "</span>" +
        (a.note ? '<span class="ap-note">' + esc(a.note) + "</span>" : "") +
      "</span>" + icon("arrowUpRight") + "</a>";
  }

  function appearanceList(apps) {
    return '<div class="appearance-list">' + apps.map(appearanceRow).join("") + "</div>";
  }

  function appearancesBlock(o, apps) {
    if (!apps || !apps.length) {
      return '<div class="notice">' + icon("info") + "<span>该干员暂未在已收录的官方剧情脚本中检出台词记录；这通常意味着其仅在文本中被提及，或登场于尚未接入脚本的剧情。官方档案与语音见下方。</span></div>";
    }
    var keyCount = apps.filter(function (a) { return a.key; }).length;
    var totalLines = apps.reduce(function (n, a) { return n + (a.lines || 0); }, 0);
    var main = apps.slice(0, 8), rest = apps.slice(8);
    var lead = '<p class="block-lead">按官方剧情脚本统计，' + esc(o.name) + "在 " + apps.length + " 段已收录剧情中出场，合计约 " + totalLines + " 条台词" +
      (keyCount ? "，其中 " + keyCount + " 段为编辑标注的核心登场" : "") + "。点击条目可跳转到对应的主线、支线或活动剧情解析。</p>";
    var html = lead + appearanceList(main);
    if (rest.length) {
      html += '<details class="fold more-fold"><summary><span>展开其余 ' + rest.length + " 段剧情出场</span></summary>" + appearanceList(rest) + "</details>";
    }
    return html;
  }

  /* v0.32：档案与语音文本改为按需载入（assets/js/data/archives.js）。
     载入完成前先渲染占位说明，就绪后由 app.js 原位补全，不阻塞详情首屏与立绘展示。 */
  function archivesNotice(status) {
    if (status === "error") {
      return '<div class="notice" data-archives-pending="error">' + icon("info") + "<span>官方档案与语音文本加载失败，请" +
        '<button type="button" class="link-btn" data-action="retry-archives">重新加载</button>，或稍后刷新页面再试。</span></div>';
    }
    return '<div class="notice" data-archives-pending="loading">' + icon("info") + "<span>官方档案与语音文本正在按需载入，完成后会自动补全本段内容。</span></div>";
  }

  function archiveLead(arch, archStatus) {
    if (archStatus && archStatus !== "ready") return archivesNotice(archStatus);
    var list = (arch && arch.archive) || [];
    if (!list.length) return '<div class="notice">' + icon("info") + "<span>尚未收录该干员的官方档案文本。</span></div>";
    var first = list[0];
    return '<div class="archive-lead"><span class="archive-seg-tag">' + esc(first.t) + "</span>" + textWithBreaks(first.x) + "</div>" +
      '<p class="block-lead">以上为官方基础档案节选。该干员暂无编辑整理的剧情档案，完整官方档案与语音见下方“官方档案”“语音记录”，已收录的剧情出场见下一节。</p>';
  }

  function archiveBlock(arch, archStatus) {
    if (archStatus && archStatus !== "ready") return archivesNotice(archStatus);
    var list = (arch && arch.archive) || [];
    if (!list.length) return '<div class="notice">' + icon("info") + "<span>尚未收录该干员的官方档案文本。</span></div>";
    return '<div class="archive-doc">' + list.map(function (a) {
      return '<section class="archive-seg"><h3>' + esc(a.t) + "</h3>" + textWithBreaks(a.x) + "</section>";
    }).join("") + "</div>";
  }

  function voiceBlock(voice, archStatus) {
    if (archStatus && archStatus !== "ready") return archivesNotice(archStatus);
    var list = (voice || []).slice();
    if (!list.length) return '<div class="notice">' + icon("info") + "<span>尚未收录该干员的语音文本。</span></div>";
    return '<p class="block-lead">收录 ' + list.length + " 条中文语音文本（报到、助理、交谈、信赖与晋升等）。文本中的 {@nickname} 等占位符为游戏内替换项，此处保留原文。</p>" +
      '<div class="voice-list">' + list.map(function (v) {
        return '<div class="voice-item"><div class="voice-head"><span class="voice-title">' + esc(v.t) + '</span><span class="voice-lang">CN</span></div><p class="voice-text">“' + esc(v.x) + "”</p></div>";
      }).join("") + "</div>";
  }

  function detailOperator(o) {
    var idx = D.operators.indexOf(o) + 1;
    var th = TFG.opTheme(o.id);
    var same = D.operators.filter(function (x) { return x.cls === o.cls && x.id !== o.id; }).slice(0, 3);
    var sameLinks = same.map(function (x) {
      return '<a class="related-op" href="#/detail/operator/' + x.id + '"><span class="related-glyph" style="' + themeStyle(TFG.opTheme(x.id), "op") + '" aria-hidden="true">' +
        TFG.avatarImg(x, "related-photo") + esc(x.glyph) + '</span><span class="related-op-text"><strong>' + esc(x.name) + "</strong><small>" + esc(x.branch) + " · " + x.rarity + "★</small></span>" + icon("arrowUpRight") + "</a>";
    }).join("");

    var lore = o.lore || null;
    var apps = o.appearances || [];
    var arch = (D.archives && D.archives[o.id]) || { archive: [], voice: [] };
    var archStatus = window.ARK_ARCHIVES ? "ready" : (window.ARK_ARCHIVES_ERROR ? "error" : "loading");
    var appLinks = apps.slice(0, 5).map(function (a) {
      return { href: "#/detail/" + a.type + "/" + a.id, tag: typeBadge(a.type), title: a.title };
    });

    // 干员详情页固定展示精英二全身立绘（仅有单一立绘的干员沿用原本立绘）
    var artImg = TFG.artImg(o, "op-art-photo", "e2", { eager: true });
    var artPick = artImg ? TFG.artPick(o.id, "e2") : null;
    var artLabel = artPick && artPick.tier === "e2" ? "精英二立绘" : "角色立绘";
    // v0.19：立绘热区按钮（透明覆盖在立绘上，点击放大查看；无立绘 / 破图时隐藏，不影响布局）
    var artZoom = artImg ? '<button type="button" class="op-art-trigger" data-action="open-art-lightbox" data-art-name="' + esc(o.name) + '" data-art-en="' + esc(o.en || "") + '" data-art-label="' + esc(artLabel) + '" aria-label="放大查看' + esc(o.name) + "的" + esc(artLabel) + '" title="点击放大查看' + esc(artLabel) + '">' +
      '<span class="op-art-zoom-hint" aria-hidden="true">' + icon("expand") + "点击放大</span></button>" : "";
    var hero = '<section class="detail-hero detail-hero--op detail-hero--opstage ' + (artImg ? "op-stage--ready" : "op-stage--empty") + '" style="' + themeStyle(th, "d") + '">' +
      '<div class="op-stage">' +
        '<span class="op-stage-grid" aria-hidden="true"></span>' +
        '<span class="op-stage-ghost" aria-hidden="true">' + esc(o.en) + "</span>" +
        '<span class="op-stage-glyph" aria-hidden="true">' + esc(o.glyph) + "</span>" +
        '<div class="op-stage-art' + (artImg ? " op-art--photo" : "") + '">' + artImg + artZoom + "</div>" +
        '<span class="op-stage-shade" aria-hidden="true"></span>' +
      "</div>" +
      '<div class="container detail-hero-top">' +
        '<div class="detail-topline">' + crumb([{ label: "首页", href: "#/home" }, { label: "干员档案", href: "#/operators", attr: ' data-op-return="1" data-return-link="1"' }, { label: o.name }]) +
          '<a class="back-link" href="#/operators" data-op-return="1" data-return-link="1">' + icon("arrowLeft") + "返回干员档案</a></div>" +
      "</div>" +
      '<div class="container detail-hero-main">' +
        '<div class="detail-op-grid">' +
          '<div class="detail-op-side">' +
          '<div class="op-stage-meta">' +
            '<div class="op-top"><span class="op-index">OPERATOR FILE ' + pad2(idx) + "</span></div>" +
            '<div class="op-bottom"><div><span class="op-rarity">' + TFG.stars(o.rarity) + '</span><span class="op-branch">' + esc(o.cls) + " / " + esc(o.branch) + "</span></div>" +
            '<span class="op-class-chip">' + TFG.classIcon(o.cls) + "<span>" + esc(o.cls) + "</span></span></div>" +
          "</div>" +
          '<div class="detail-intro">' +
          '<p class="eyebrow">' + pad2(idx) + " / CHARACTER PROFILE</p>" +
          '<h1 class="detail-title">' + esc(o.name) + "<span>" + esc(o.en) + "</span></h1>" +
          '<div class="tag-row">' + (lore ? '<span class="tag tag--accent">剧情角色档案</span>' : '<span class="tag tag--accent">官方档案</span>') +
            (o.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
          '<p class="detail-lead">' + esc(o.summary) + "</p>" +
          (o.quote ? '<p class="op-quote">“' + esc(o.quote) + "”</p>" : "") +
          '<dl class="fact-grid">' +
            '<div class="fact"><dt>稀有度</dt><dd>' + TFG.stars(o.rarity) + "</dd></div>" +
            '<div class="fact"><dt>职业 / 分支</dt><dd>' + esc(o.cls) + " · " + esc(o.branch) + "</dd></div>" +
            '<div class="fact"><dt>阵营</dt><dd>' + esc(o.faction || "未分类") + "</dd></div>" +
            '<div class="fact"><dt>实装日期</dt><dd>' + esc(o.release || (o.year + " 年")) + "</dd></div>" +
            '<div class="fact"><dt>剧情档案</dt><dd>' + (lore ? "完整解析" : "官方档案 + 出场索引") + "</dd></div>" +
            '<div class="fact"><dt>种族</dt><dd>' + esc(o.race || "—") + "</dd></div>" +
          "</dl>" +
          actions(bookmarkAction("operator", o.id, o.name), "#/operators", "浏览全部干员") +
          "</div>" +
        "</div>" +
      "</div></div></section>";

    var blocks = [];
    if (lore) {
      if (lore.life && lore.life.length) blocks.push(["生平经历", lifeList(lore.life)]);
      if (lore.background && lore.background.length) blocks.push(["背景故事", backgroundStory(lore.background)]);
      if (lore.personality && lore.personality.length) blocks.push(["性格设定", paragraphs(lore.personality, "prose-block--personality")]);
      if (lore.relations && lore.relations.length) blocks.push(["阵营关系", relationCards(lore.relations)]);
      blocks.push(["关键剧情出场", appearancesBlock(o, apps)]);
    } else {
      blocks.push(["档案履历", archiveLead(arch, archStatus)]);
      blocks.push(["剧情出场", appearancesBlock(o, apps)]);
    }

    blocks.push(["官方档案", archiveBlock(arch, archStatus)]);
    blocks.push(["语音记录", voiceBlock(arch.voice, archStatus)]);
    blocks.push(["基础资料", '<dl class="fact-grid fact-grid--wide archive-facts">' + [
      ["画师", o.illustrator || "—"],
      ["声优", cvText(o.cv) || "—"],
      ["种族", o.race || "—"],
      ["生日", o.birthday || "—"],
      ["身高", o.height || "—"],
      ["获得方式", o.obtain || "—"],
      ["所属组织", o.org || "—"],
      ["所属团队", o.team || "—"]
    ].map(function (f) {
      return '<div class="fact"><dt>' + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
    }).join("") + "</dl>"]);
    blocks.push(["基础属性", statGrid(o)]);
    blocks.push(["特性", o.trait ? leadP(o.trait) : '<div class="notice">' + icon("info") + "<span>该单位没有额外的特性说明。</span></div>"]);
    blocks.push(["天赋", (o.talents && o.talents.length) ? talentList(o.talents) : '<div class="notice">' + icon("info") + "<span>该单位没有天赋。</span></div>"]);
    blocks.push(["技能", skillList(o.skills)]);
    blocks.push(["模组", moduleList(o.modules)]);

    var main = '<div class="detail-main">' + blockList(blocks) + editorialFold(o) +
      dataNotice("角色档案：官方档案、语音与基础数据来自官方游戏数据表（" + (D.meta.gameData || "CN 服") + "）；剧情出场与台词条数来自官方剧情脚本统计；生平、背景、性格与阵营关系的编辑整理目前覆盖 " +
        D.operators.filter(function (x) { return x.lore; }).length + " 位干员，其余条目以官方档案与出场索引为准。属性面板、天赋与技能描述仅作辅助参考，具体数值与机制以游戏内为准。") +
      "</div>";

    var metaFacts = [
      ["稀有度", TFG.stars(o.rarity)],
      ["职业 / 分支", o.cls + " · " + o.branch],
      ["阵营", o.faction || "未分类"],
      ["剧情档案", lore ? "完整解析" : "官方档案"],
      ["种族", o.race || "—"],
      ["实装日期", o.release || ""],
      ["画师", o.illustrator || ""],
      ["声优", cvText(o.cv)],
      ["档案编号", "OP-" + pad2(idx)]
    ];
    if (o.obtain) metaFacts.push(["获得方式", o.obtain]);

    var side = '<aside class="detail-side" aria-label="干员相关档案">' +
      (lore ? relationLinks(lore.relations) : "") +
      sideLinks("剧情出场", appLinks) +
      (same.length ? '<div class="side-card"><h3>同职业干员</h3><div class="related-ops">' + sameLinks + "</div></div>" : "") +
      sideMeta(metaFacts) +
      sideNote("资料口径", "官方档案、语音、属性、天赋与技能为官方数据表数值（CN 服 " + (D.meta.gameData || "最新") + "），生成于 " + (D.meta.generated || "2026-12-15") + "；剧情出场按官方剧情脚本说话人统计；剧情向整理与玩法点评仅代表整理者观点。") +
      "</aside>";

    return { html: '<div class="page detail-page">' + hero + '<section class="detail-body"><div class="container detail-layout">' + main + side + "</div></section></div>", title: o.name };
  }

  /* ==========================================================================
     通用文本型详情页头
     - 命中篇章立绘映射（assets/js/data/chapter-art.js）时，在顶部铺设整幅立绘背景，
       标题与信息浮在立绘之上；宿主加 has-chapter-art，沿用 app.js 的加载状态同步
       （is-art-ready 淡入并切换蒙版与浅色文字 / is-art-error 隐藏图层退回原主题背景）。
     ========================================================================== */
  function heroArtStyle(art) {
    var f = art.focus || [50, 10];
    var s = "--art-x:" + f[0] + "%;--art-y:" + f[1] + "%;";
    if (art.zoom && art.zoom !== 1) s += "--art-zoom:" + art.zoom + ";";
    if (art.tone) s += "--art-tone:" + art.tone + ";";
    return s;
  }

  function heroArtLayer(art) {
    return '<span class="chapter-art hero-chapter-art" aria-hidden="true">' +
      '<img class="chapter-art-img" src="' + esc(art.src) + '" alt="" fetchpriority="high" decoding="async">' +
      "</span>";
  }

  function textHero(o) {
    var artHTML = o.art ? artBackdrop(o.art.kind, o.art.item) : "";
    // v0.23：玩法详情页的「最新主题」整幅图像（o.themeArt，由 detailMode 传入）与主线 / 支线 / 活动的篇章立绘共用同一套 .hero-chapter-art 图层与加载状态同步。
    var chapterArt = o.themeArt || ((o.art && o.art.item && o.art.item.id) ? TFG.chapterArt(o.art.kind, o.art.item.id) : null);
    var isThemeArt = !!o.themeArt;
    var cls = "detail-hero detail-hero--text" + (artHTML ? " detail-hero--art" : "") +
      (chapterArt ? " detail-hero--artwork has-chapter-art" : "") +
      (isThemeArt ? " detail-hero--mode-theme" : "");
    var style = themeStyle(o.theme, "d") + (chapterArt ? ";" + heroArtStyle(chapterArt) : "");
    var artRef = isThemeArt ? ("mode-theme:" + (o.themeArt.id || o.themeArt.src)) : (chapterArt ? (o.art.kind + ":" + o.art.item.id) : "");
    var artAttrs = (artHTML ? ' data-art-kind="' + o.art.kind + '"' : "") +
      (chapterArt ? ' data-chapter-art="' + esc(artRef) + '"' : "");
    return '<section class="' + cls + '"' + artAttrs + ' style="' + style + '">' +
      (chapterArt ? heroArtLayer(chapterArt) : "") +
      artHTML +
      '<div class="detail-watermark" aria-hidden="true">' + esc(o.watermark) + "</div>" +
      '<div class="container">' +
        '<div class="detail-topline">' + crumb(o.crumbs) + '<a class="back-link" href="' + o.backHref + '" data-return-link="1">' + icon("arrowLeft") + esc(o.backLabel) + "</a></div>" +
        '<div class="detail-hero-copy">' +
          '<p class="eyebrow">' + esc(o.kicker) + "</p>" +
          '<div class="detail-hero-tags"><span class="badge detail-type-badge">' + esc(o.badge) + "</span>" +
            o.extraBadges.filter(Boolean).map(function (b) { return '<span class="badge badge--outline">' + esc(b) + "</span>"; }).join("") + "</div>" +
          '<h1 class="detail-title">' + esc(o.title) + (o.en ? "<span>" + esc(o.en) + "</span>" : "") + "</h1>" +
          (o.subtitle ? '<p class="detail-subtitle">' + esc(o.subtitle) + "</p>" : "") +
          '<p class="detail-lead">' + esc(o.lead) + "</p>" +
          '<dl class="fact-grid fact-grid--wide">' + o.facts.map(function (f) {
            return '<div class="fact"><dt>' + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
          }).join("") + "</dl>" +
          actions(o.bookmark, o.secondaryHref, o.secondaryLabel, o.extraAction) +
        "</div>" +
      "</div></section>";
  }

  var LORE_READ_NOTE = "本站以剧情梳理与角色介绍为核心：正文首先是完整的世界观、事件脉络、主要人物与剧透细节。若想亲自体验原作故事，请谨慎阅读；关卡、奖励与打法要点折叠在页面下方的“辅助信息”里，仅作参考。";

  /* ==========================================================================
     主线详情
     ========================================================================== */
  function detailMain(c) {
    var arcItems = D.mainChapters.filter(function (x) { return x.arc === c.arc; });
    var related = arcItems.filter(function (x) { return x.id !== c.id; }).slice(0, 4).map(function (x) {
      return { href: "#/detail/main/" + x.id, tag: String(x.ep).replace("EP ", ""), title: x.title };
    });
    var epNo = String(c.ep).replace("EP ", "");
    var theme = TFG.artTheme("main", c);
    var curated = !!(c.lore && c.lore.curated);
    var story = fullStoryData(c, "main");
    var storyAvailable = story.available;
    var storyMeta = story.meta;
    var storyBtn = storyAvailable
      ? '<a class="btn btn-primary story-hero-btn" href="#/story/main/' + esc(c.id) + '">查看完整故事 ' + icon("arrowRight") + "</a>"
      : "";

    var hero = textHero({
      theme: theme, watermark: epNo, art: { kind: "main", item: c },
      crumbs: [{ label: "首页", href: "#/home" }, { label: "主线剧情", href: "#/main", attr: ' data-return-link="1"' }, { label: c.ep + " " + c.title }],
      backHref: "#/main", backLabel: "返回主线剧情",
      kicker: "MAIN STORY / " + c.ep + " / " + c.arc,
      badge: "主线剧情", extraBadges: (c.tags || []).concat(curated ? ["深度剧情解析"] : []),
      title: c.title, en: c.en, subtitle: c.lore && c.lore.subtitle ? c.lore.subtitle : "", lead: c.summary,
      facts: [["所属篇章", c.arc], ["章节编号", c.ep], ["上线年份", c.year + " 年"], ["上线日期", c.date || "—"],
        ["完整故事", storyAvailable ? "已收录 · " + storyMeta.chapterCount + " 章 / " + fmtNum(storyMeta.lineCount) + " 条" : "暂无剧情数据"],
        ["剧情解析", curated ? "完整解析" : "整理中"]],
      bookmark: bookmarkAction("main", c.id, c.ep + " " + c.title, storyAvailable),
      extraAction: storyBtn,
      secondaryHref: "#/main", secondaryLabel: "浏览全部章节"
    });

    var auxParts = [];
    if (c.guide && c.guide.length) auxParts.push('<h3 class="aux-sub">战术要点</h3>' + guideList(c.guide));
    if (c.stages && c.stages.length) auxParts.push('<h3 class="aux-sub">关卡一览</h3>' + stageBlock(c.stages, c.stageCount));

    var main = '<div class="detail-main">' + storyEntry(c, "main") + loreSection(c, "main") +
      blockList([
        ["章节速览", leadP(c.summary) + tagRow(c.tags)],
        ["辅助信息 · 关卡与战术", auxParts.length ? auxInfoFold("关卡与战术要点", "打法教学仅作辅助，与剧情梳理无关 · 点击展开", auxParts.join(""))
          : '<div class="notice">' + icon("info") + "<span>本章暂未收录关卡与战术要点，以剧情内容为主。</span></div>"]
      ]) +
      relatedOperators(c) +
      dataNotice("主线条目按 CN 服进度整理，章节标题、英文名与上线日期对照官方公告与 PRTS；世界观、事件脉络、主要人物与剧透细节为编辑通读官方剧情脚本后的整理，包含关键结局与人物真相；完整故事正文来自官方剧情脚本全文（按剧情顺序整理，保留对话与旁白）；关卡与战术要点仅作辅助，具体机制与出怪轴请以游戏内为准。") +
      "</div>";

    var side = '<aside class="detail-side" aria-label="章节相关档案">' +
      sideMeta([["所属篇章", c.arc], ["章节编号", c.ep], ["上线年份", c.year + " 年"], ["上线日期", c.date || ""],
        ["剧情解析", curated ? "完整解析" : "整理中"], ["登场人物", castSummary(c)],
        ["完整故事", storyAvailable ? "已收录 · " + storyMeta.chapterCount + " 章 / " + fmtNum(storyMeta.lineCount) + " 条" : "暂无剧情数据"],
        ["条目类型", "主线剧情"]]) +
      (storyAvailable ? sideLinks("完整故事", [{ href: "#/story/main/" + c.id, tag: "全文", title: c.ep + " " + c.title + " · 完整故事" }]) : "") +
      sideLinks("相关干员", relatedCastLinks(c, 5)) +
      sideLinks("同篇章章节", related) +
      sideNote("阅读提示", LORE_READ_NOTE) +
      "</aside>";

    return { html: '<div class="page detail-page art-page" data-art-kind="main" style="' + themeStyle(theme, "d") + '">' + hero + '<section class="detail-body"><div class="container detail-layout">' + main + side + "</div></section></div>", title: c.ep + " " + c.title };
  }

  /* ==========================================================================
     支线详情
     ========================================================================== */
  function detailStory(s) {
    var pal = TFG.artTheme("story", s);
    var hasCode = s.code && s.code !== "—";
    var diff = s.difficulty || "待校对";
    var curated = !!(s.lore && s.lore.curated);
    var story = fullStoryData(s, "story");
    var storyAvailable = story.available;
    var storyMeta = story.meta;
    var storyBtn = storyAvailable
      ? '<a class="btn btn-primary story-hero-btn" href="#/story/story/' + esc(s.id) + '">查看完整故事 ' + icon("arrowRight") + "</a>"
      : "";
    var related = D.sideStories.filter(function (x) { return x.region === s.region && x.id !== s.id; }).slice(0, 4).map(function (x) {
      return { href: "#/detail/story/" + x.id, tag: x.code && x.code !== "—" ? x.code : String(x.year), title: x.title };
    });

    var hero = textHero({
      theme: pal, watermark: hasCode ? s.code : "SS", art: { kind: "story", item: s },
      crumbs: [{ label: "首页", href: "#/home" }, { label: "支线剧情", href: "#/stories", attr: ' data-return-link="1"' }, { label: s.title }],
      backHref: "#/stories", backLabel: "返回支线剧情",
      kicker: "SIDE STORY / " + (hasCode ? s.code : "代号待补") + " / " + s.year,
      badge: "支线剧情", extraBadges: (s.tags || []).concat(curated ? ["深度剧情解析"] : []),
      title: s.title, en: s.en, subtitle: s.lore && s.lore.subtitle ? s.lore.subtitle : "", lead: s.summary,
      facts: [["年份", s.year + " 年"], ["地区", s.region], ["关卡代号", hasCode ? s.code : "待补"], ["开放区间", dateRange(s.start, s.end, s.date || "—")],
        ["完整故事", storyAvailable ? "已收录 · " + storyMeta.chapterCount + " 章 / " + fmtNum(storyMeta.lineCount) + " 条" : "暂无剧情数据"],
        ["剧情解析", curated ? "完整解析" : "整理中"]],
      bookmark: bookmarkAction("story", s.id, s.title, storyAvailable),
      extraAction: storyBtn,
      secondaryHref: "#/stories", secondaryLabel: "浏览全部支线"
    });

    var auxParts = [];
    if (s.guide && s.guide.length) auxParts.push('<h3 class="aux-sub">开荒攻略要点</h3>' + guideList(s.guide));
    if (s.stages && s.stages.length) auxParts.push('<h3 class="aux-sub">关卡一览</h3>' + stageBlock(s.stages, s.stageCount));

    var main = '<div class="detail-main">' + storyEntry(s, "story") + loreSection(s, "story") +
      blockList([
        ["剧情速览", leadP(s.summary) + tagRow(s.tags)],
        ["辅助信息 · 关卡与攻略", auxParts.length ? auxInfoFold("关卡与开荒攻略", "打法教学仅作辅助，与剧情梳理无关 · 点击展开", auxParts.join(""))
          : '<div class="notice">' + icon("info") + "<span>本篇暂未收录关卡与开荒要点，以剧情内容为主。</span></div>"]
      ]) +
      relatedOperators(s) +
      dataNotice("支线条目由构建脚本从官方活动表与关卡表整理：标题、关卡代号、开放区间与关卡列表来自官方数据；世界观、事件脉络、主要人物与剧透细节为编辑通读官方剧情脚本后的整理，包含关键结局与人物真相；完整故事正文来自官方剧情脚本全文（按剧情顺序整理，保留对话与旁白）；难度为编辑主观标注，仅用于筛选参考。") +
      "</div>";

    var side = '<aside class="detail-side" aria-label="支线相关档案">' +
      sideMeta([["年份", s.year + " 年"], ["地区", s.region], ["关卡代号", hasCode ? s.code : "待补"], ["难度参考", diff],
        ["开放区间", dateRange(s.start, s.end, s.date || "")], ["剧情解析", curated ? "完整解析" : "整理中"], ["登场人物", castSummary(s)],
        ["完整故事", storyAvailable ? "已收录 · " + storyMeta.chapterCount + " 章 / " + fmtNum(storyMeta.lineCount) + " 条" : "暂无剧情数据"],
        ["收录关卡", (s.stages && s.stages.length ? s.stages.length : 0) + " 关"], ["条目类型", "SideStory"]]) +
      (storyAvailable ? sideLinks("完整故事", [{ href: "#/story/story/" + s.id, tag: "全文", title: s.title + " · 完整故事" }]) : "") +
      sideLinks("相关干员", relatedCastLinks(s, 6)) +
      sideLinks("同地区支线", related) +
      sideNote("阅读提示", LORE_READ_NOTE) +
      "</aside>";

    return { html: '<div class="page detail-page art-page" data-art-kind="story" style="' + themeStyle(pal, "d") + '">' + hero + '<section class="detail-body"><div class="container detail-layout">' + main + side + "</div></section></div>", title: s.title };
  }

  /* ==========================================================================
     活动详情
     ========================================================================== */
  /* ==========================================================================
     活动 ↔ 完整故事：详情页入口卡片 / 完整故事阅读页
     ========================================================================== */
  function fmtNum(n) {
    return String(n == null ? 0 : n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fullStoryData(item, kind) {
    kind = kind || "event";
    var meta = item.fullStory || {};
    var store = window.ARK_FS_CHUNKS || {};
    var data = kind === "event" ? ((D.fullStories || {})[item.id] || null) : (store[kind + ":" + item.id] || null);
    var isMetaOk = !!(meta.available && meta.chapterCount > 0);
    /* 主线 / 支线的正文分块按需载入：详情页与入口卡以元数据判断是否收录，不依赖分块是否已加载；
       正文渲染前由 app.js 负责载入分块（失败时以 loadError 占位）。 */
    var available = kind === "event"
      ? !!(isMetaOk && data && data.chapters && data.chapters.length)
      : isMetaOk;
    var chapters = (available && data && data.chapters) ? data.chapters : [];
    return { meta: meta, data: data || null, available: available, chapters: chapters };
  }

  var FS_KINDS = {
    main: {
      unit: "本章",
      href: function (it) { return "#/story/main/" + it.id; },
      entryTitle: "完整故事 · 官方剧情全文",
      emptyTitle: "完整故事 · 暂未收录",
      emptyDesc: "本章未收录官方剧情脚本，暂时没有可阅读的完整故事正文。可先阅读下方的剧情解析与章节速览，或参考同篇章其他章节的剧情档案。"
    },
    story: {
      unit: "本篇",
      href: function (it) { return "#/story/story/" + it.id; },
      entryTitle: "完整故事 · 官方剧情全文",
      emptyTitle: "完整故事 · 暂未收录",
      emptyDesc: "本篇未收录官方剧情脚本，暂时没有可阅读的完整故事正文。可先阅读下方的剧情解析与剧情速览，或参考同地区支线的剧情档案。"
    },
    event: {
      unit: "本活动",
      href: function (it) { return "#/story/" + it.id; },
      entryTitle: "完整故事 · 官方剧情全文",
      emptyTitle: "完整故事 · 暂未收录",
      emptyDesc: "本活动未收录官方剧情脚本（多为玩法归档或轻量联动），暂时没有可阅读的完整故事正文。可先阅读下方的剧情解析与活动概述，或参考同年活动的剧情档案。"
    }
  };

  function storyEntry(e, kind) {
    kind = kind || "event";
    var cfg = FS_KINDS[kind] || FS_KINDS.event;
    var info = fullStoryData(e, kind);
    if (info.available) {
      var meta = info.meta;
      return '<a class="story-entry" id="full-story-entry" href="' + cfg.href(e) + '" aria-labelledby="story-entry-title">' +
        '<div class="story-entry-copy">' +
          '<p class="eyebrow">FULL STORY / 完整故事</p>' +
          '<h2 class="story-entry-title" id="story-entry-title">' + cfg.entryTitle + '</h2>' +
          '<p class="story-entry-desc">按剧情顺序收录' + cfg.unit + ' ' + meta.chapterCount + ' 章 / ' + meta.segmentCount + ' 段 / ' +
            fmtNum(meta.lineCount) + ' 条台词与旁白，从开场到结局完整展开；点击进入独立阅读页。</p>' +
        '</div>' +
        '<span class="story-entry-go">查看完整故事 ' + icon("arrowRight") + '</span>' +
        '</a>';
    }
    return '<section class="story-entry story-entry--empty" id="full-story-entry" aria-labelledby="story-entry-title">' +
      '<div class="story-entry-copy">' +
        '<p class="eyebrow">FULL STORY / 完整故事</p>' +
        '<h2 class="story-entry-title" id="story-entry-title">' + cfg.emptyTitle + '</h2>' +
        '<p class="story-entry-desc">' + cfg.emptyDesc + '</p>' +
      '</div>' +
      '<span class="story-entry-status" aria-hidden="true">NO SCRIPT</span>' +
      '</section>';
  }

  function detailEvent(e) {
    var pal = TFG.artTheme("event", e);
    var type = TFG.eventType(e.type);
    var hasCode = e.code && e.code !== "—";
    var curated = !!(e.lore && e.lore.curated);
    var story = fullStoryData(e, "event");
    var storyAvailable = story.available;
    var storyMeta = story.meta;
    var watermark = hasCode ? e.code : (e.type === "collab" ? "联动" : e.type === "mini" ? "短篇" : "特别");
    var related = D.events.filter(function (x) { return String(x.year) === String(e.year) && x.id !== e.id; }).slice(0, 4).map(function (x) {
      return { href: "#/detail/event/" + x.id, tag: x.date.split(".")[1] + "月", title: x.title };
    });
    var extra = [e.subtype].concat(e.partner ? [e.partner] : []).concat((e.tags || []).slice(0, 1))
      .concat(curated ? ["深度剧情解析"] : []);
    var hasRewards = e.rewards && e.rewards.length;
    var storyBtn = storyAvailable
      ? '<a class="btn btn-primary story-hero-btn" href="#/story/' + esc(e.id) + '">查看完整故事 ' + icon("arrowRight") + "</a>"
      : "";

    var hero = textHero({
      theme: pal, watermark: watermark, art: { kind: "event", item: e },
      crumbs: [{ label: "首页", href: "#/home" }, { label: "活动档案", href: "#/events", attr: ' data-return-link="1"' }, { label: e.title }],
      backHref: "#/events", backLabel: "返回活动档案",
      kicker: type.en + " / " + e.year + (hasCode ? " / " + e.code : ""),
      badge: type.label, extraBadges: extra,
      title: e.title, en: e.en, subtitle: e.lore && e.lore.subtitle ? e.lore.subtitle : "", lead: e.summary,
      facts: [
        ["上线时间", e.date], ["开放区间", dateRange(e.start, e.end, e.date)],
        ["活动类型", type.label + " · " + e.subtype], ["联动 IP", e.partner || "原创活动"],
        ["完整故事", storyAvailable ? "已收录 · " + storyMeta.chapterCount + " 章 / " + fmtNum(storyMeta.lineCount) + " 条" : "暂无剧情数据"],
        ["剧情解析", curated ? "完整解析" : "整理中"]
      ],
      bookmark: bookmarkAction("event", e.id, e.title, storyAvailable),
      extraAction: storyBtn,
      secondaryHref: "#/events", secondaryLabel: "浏览全部活动"
    });

    var auxParts = [];
    if (e.guide && e.guide.length) auxParts.push('<h3 class="aux-sub">攻略要点</h3>' + guideList(e.guide));
    if (e.stages && e.stages.length) auxParts.push('<h3 class="aux-sub">关卡一览</h3>' + stageBlock(e.stages, e.stageCount));
    if (hasRewards) auxParts.push('<h3 class="aux-sub">奖励与兑换</h3>' + bullets(e.rewards));
    auxParts.push('<h3 class="aux-sub">注意事项</h3><div class="notice">' + icon("info") + "<span>" + esc(e.notes || "具体规则与开放时间以游戏内及官方公告为准。") + "</span></div>");

    var main = '<div class="detail-main">' + storyEntry(e, "event") + loreSection(e, "event") +
      blockList([
        ["活动速览", leadP(e.summary) + tagRow(e.tags)],
        ["辅助信息 · 关卡与攻略", auxInfoFold("关卡、攻略与奖励", "打法教学与兑换清单仅作辅助，与剧情梳理无关 · 点击展开", auxParts.join(""))]
      ]) +
      relatedOperators(e) +
      dataNotice("活动条目的标题、联动对象、开放时间、关卡代号与关卡列表来自官方活动表与关卡表；世界观、事件脉络、主要人物与剧透细节为编辑通读官方剧情脚本后的整理，包含关键结局与人物真相；完整故事正文来自官方剧情脚本全文（按剧情顺序整理，保留对话与旁白）；攻略要点与注意事项仅作辅助，商店价格与复刻安排请以游戏内及官方公告为准。") +
      "</div>";

    var side = '<aside class="detail-side" aria-label="活动相关档案">' +
      sideMeta([["年份", e.year + " 年"], ["上线时间", e.date], ["开放区间", dateRange(e.start, e.end, "")],
        ["活动类型", type.label + " · " + e.subtype], ["联动 IP", e.partner || "原创活动"],
        ["关卡代号", hasCode ? e.code : "待补"], ["剧情解析", curated ? "完整解析" : "整理中"], ["登场人物", castSummary(e)],
        ["完整故事", storyAvailable ? "已收录 · " + storyMeta.chapterCount + " 章 / " + fmtNum(storyMeta.lineCount) + " 条" : "暂无剧情数据"],
        ["收录关卡", (e.stages && e.stages.length ? e.stages.length : 0) + " 关"]]) +
      (storyAvailable ? sideLinks("完整故事", [{ href: "#/story/" + e.id, tag: "全文", title: e.title + " · 完整故事" }]) : "") +
      sideLinks("相关干员", relatedCastLinks(e, 6)) +
      sideLinks("同年活动", related) +
      sideNote("阅读提示", LORE_READ_NOTE) +
      "</aside>";

    return { html: '<div class="page detail-page art-page" data-art-kind="event" style="' + themeStyle(pal, "d") + '">' + hero + '<section class="detail-body"><div class="container detail-layout">' + main + side + "</div></section></div>", title: e.title };
  }

  /* ==========================================================================
     完整故事阅读页（主线 ↔ 支线 ↔ 活动 通用）
     ========================================================================== */
  var opSpeakerIndex = null;
  function speakerLink(name) {
    if (!opSpeakerIndex) {
      opSpeakerIndex = {};
      D.operators.forEach(function (o) { opSpeakerIndex[o.name] = o; });
    }
    var op = opSpeakerIndex[name];
    if (op) {
      return '<a class="fs-speaker fs-speaker--op" href="#/detail/operator/' + esc(op.id) + '" title="查看 ' + esc(op.name) + ' 的角色档案">' + esc(name) + "</a>";
    }
    return '<span class="fs-speaker">' + esc(name) + "</span>";
  }

  function fsChapterHTML(ch, idx) {
    var lineCount = 0;
    var segs = (ch.segments || []).map(function (seg) {
      var lines = seg.lines || [];
      lineCount += lines.length;
      if (!lines.length) return "";
      var body = lines.map(function (ln) {
        if (typeof ln === "string") return '<p class="fs-narration">' + esc(ln) + "</p>";
        return '<div class="fs-line">' + speakerLink(ln[0]) + '<p class="fs-line-text">' + esc(ln[1]) + "</p></div>";
      }).join("");
      return '<div class="fs-segment">' +
        (seg.label ? '<h4 class="fs-seg-label"><span>' + esc(seg.label) + "</span></h4>" : "") +
        '<div class="fs-lines">' + body + "</div></div>";
    }).join("");
    var kindLabel = ch.kind === "story" ? "STORY NODE" : ch.kind === "tutorial" ? "TUTORIAL" : ch.kind === "stage" ? "STAGE" : "SCENE";
    return '<section class="fs-chapter" id="fs-ch-' + (idx + 1) + '" data-chapter="' + esc(ch.id || String(idx + 1)) + '" aria-label="第 ' + (idx + 1) + ' 章">' +
      '<header class="fs-ch-head">' +
        '<span class="fs-ch-no" aria-hidden="true">' + pad2(idx + 1) + "</span>" +
        '<div class="fs-ch-title">' +
          '<p class="fs-ch-kicker">' + kindLabel + " / " + pad2(idx + 1) + "</p>" +
          "<h3>" + (ch.code ? '<span class="fs-ch-code">' + esc(ch.code) + "</span>" : "") + esc(ch.title) + "</h3>" +
        "</div>" +
        '<span class="fs-ch-meta">' + (ch.segments.length > 1 ? ch.segments.length + " 段 · " : "") + lineCount + " 条</span>" +
      "</header>" + segs + "</section>";
  }

  function fsTocHTML(chapters) {
    return '<nav class="fs-toc" aria-label="章节目录">' +
      '<div class="fs-toc-head"><h2 class="fs-toc-title">章节目录</h2><span class="fs-toc-count">共 ' + chapters.length + " 章 · 点击跳转</span></div>" +
      '<div class="fs-toc-list">' + chapters.map(function (ch, i) {
        return '<button type="button" class="fs-toc-item" data-action="fs-jump" data-target="fs-ch-' + (i + 1) + '" aria-label="跳到第 ' + (i + 1) + " 章 " + esc(ch.title) + '">' +
          '<span class="fs-toc-no">' + pad2(i + 1) + "</span>" +
          '<span class="fs-toc-name">' + (ch.code ? "<small>" + esc(ch.code) + "</small>" : "") + "<span>" + esc(ch.title) + "</span></span>" +
          icon("arrowRight") + "</button>";
      }).join("") + "</div></nav>";
  }

  V.fullStory = function (kind, id, opts) {
    if (id == null) { id = kind; kind = "event"; }
    if (kind !== "main" && kind !== "story" && kind !== "event") return null;
    var item = TFG.findById(kind, id);
    if (!item) return null;
    opts = opts || {};
    var pal = TFG.artTheme(kind, item);
    var info = fullStoryData(item, kind);
    var meta = info.meta;
    var available = info.available && !opts.loadError;
    var chapters = available ? info.chapters : [];
    var chapterCount = available ? chapters.length : 0;
    var totalLines = available ? (meta.lineCount || 0) : 0;
    var totalSegs = available ? (meta.segmentCount || 0) : 0;
    var curated = !!(item.lore && item.lore.curated);
    var detailHref = "#/detail/" + kind + "/" + item.id;
    var isMain = kind === "main", isStory = kind === "story";

    var displayTitle, heroTitle, en, watermark, crumbs, kicker, extraBadges, facts, bookmarkObj, secondaryLabel, detailLinkLabel;
    var sideFacts, relatedLinks, relatedTitle, noticeText, dataNote, emptyTitle, emptyDesc, backBtn, browseHref, browseLabel, noteText;

    if (isMain) {
      var epNo = String(item.ep).replace("EP ", "");
      displayTitle = item.ep + " " + item.title;
      heroTitle = item.title; en = item.en; watermark = epNo;
      crumbs = [{ label: "首页", href: "#/home" }, { label: "主线剧情", href: "#/main", attr: ' data-return-link="1"' }, { label: displayTitle, href: detailHref, attr: ' data-return-link="1"' }, { label: "完整故事" }];
      kicker = "FULL STORY / MAIN STORY / " + item.ep + " / " + item.arc;
      extraBadges = ["主线剧情", item.arc, available ? "完整剧情全文" : (opts.loadError ? "正文加载失败" : "暂无剧情数据")];
      facts = [
        ["所属篇章", item.arc], ["章节编号", item.ep],
        ["完整故事", available ? "已收录 · " + chapterCount + " 章 / " + fmtNum(totalLines) + " 条" : (opts.loadError ? "正文加载失败" : "暂无剧情脚本")],
        ["登场人物", castSummary(item) || "—"], ["剧情解析", curated ? "完整解析" : "整理中"]
      ];
      bookmarkObj = bookmarkAction("main", item.id, displayTitle);
      secondaryLabel = "查看章节介绍";
      detailLinkLabel = "章节介绍与剧情解析";
      sideFacts = [
        ["章节名称", displayTitle], ["所属篇章", item.arc], ["章节编号", item.ep], ["上线年份", item.year + " 年"],
        ["完整故事", available ? "已收录 · " + chapterCount + " 章 / " + totalSegs + " 段" : (opts.loadError ? "正文加载失败" : "暂无剧情数据")],
        ["收录台词", available ? fmtNum(totalLines) + " 条" : "—"],
        ["发声角色", available && meta.speakerCount ? meta.speakerCount + " 位" : "—"],
        ["剧情解析", curated ? "完整解析" : "整理中"]
      ];
      relatedLinks = D.mainChapters.filter(function (x) { return x.arc === item.arc && x.id !== item.id; }).slice(0, 4).map(function (x) {
        return { href: "#/detail/main/" + x.id, tag: String(x.ep).replace("EP ", ""), title: x.title };
      });
      relatedTitle = "同篇章章节";
      noticeText = "本页为《" + displayTitle + "》的完整故事正文，按官方剧情脚本的剧情顺序整理：共 " + chapterCount +
        " 章 / " + totalSegs + " 段 / " + fmtNum(totalLines) + " 条台词与旁白。舞台指令与演出参数已省略，旁白与对话完整保留；点击角色名可进入对应干员档案。";
      dataNote = "完整故事正文来自官方剧情脚本（CN 服），按主线关卡与剧情节点顺序整理（同一关卡按战斗前 / 剧情 / 战斗后分段）；台词、旁白保持原文，仅省略舞台指令与演出参数。章节标题与关卡代号取自官方关卡表；剧情解析、人物关系与剧透细节见主线章节介绍页。";
      emptyTitle = opts.loadError ? "完整故事加载失败" : "本章暂未收录完整剧情";
      emptyDesc = opts.loadError
        ? "完整故事正文分块文件未能载入（可能是网络波动或文件缺失）。请重试加载，或先返回章节介绍页阅读剧情解析。"
        : "本章未收录官方剧情脚本，暂时无法展示完整故事正文。你可以回到章节介绍页阅读剧情解析与章节速览，或先浏览同篇章其他章节。";
      backBtn = "返回章节介绍"; browseHref = "#/main"; browseLabel = "浏览全部章节";
      noteText = available
        ? "本页为官方剧情脚本原文整理，包含全部对话与旁白，建议按章节顺序阅读。想先了解故事梗概、人物关系与剧透解析，可结合章节介绍页一起看。"
        : (opts.loadError ? "完整故事正文按需加载；若加载失败，请检查网络或资源文件后重试。" : "本章暂无独立剧情脚本。可先回到章节介绍页阅读剧情解析与章节速览。");
    } else if (isStory) {
      var hasCodeS = item.code && item.code !== "—";
      displayTitle = item.title; heroTitle = item.title; en = item.en;
      watermark = hasCodeS ? item.code : "SS";
      crumbs = [{ label: "首页", href: "#/home" }, { label: "支线剧情", href: "#/stories", attr: ' data-return-link="1"' }, { label: item.title, href: detailHref, attr: ' data-return-link="1"' }, { label: "完整故事" }];
      kicker = "FULL STORY / SIDE STORY / " + (hasCodeS ? item.code : "代号待补") + " / " + item.year;
      extraBadges = ["支线剧情", item.region, available ? "完整剧情全文" : (opts.loadError ? "正文加载失败" : "暂无剧情数据")];
      facts = [
        ["年份", item.year + " 年"], ["地区", item.region],
        ["完整故事", available ? "已收录 · " + chapterCount + " 章 / " + fmtNum(totalLines) + " 条" : (opts.loadError ? "正文加载失败" : "暂无剧情脚本")],
        ["登场人物", castSummary(item) || "—"], ["剧情解析", curated ? "完整解析" : "整理中"]
      ];
      bookmarkObj = bookmarkAction("story", item.id, item.title);
      secondaryLabel = "查看支线介绍";
      detailLinkLabel = "支线介绍与剧情解析";
      sideFacts = [
        ["支线名称", item.title], ["地区", item.region], ["关卡代号", hasCodeS ? item.code : "待补"], ["年份", item.year + " 年"],
        ["完整故事", available ? "已收录 · " + chapterCount + " 章 / " + totalSegs + " 段" : (opts.loadError ? "正文加载失败" : "暂无剧情数据")],
        ["收录台词", available ? fmtNum(totalLines) + " 条" : "—"],
        ["发声角色", available && meta.speakerCount ? meta.speakerCount + " 位" : "—"],
        ["剧情解析", curated ? "完整解析" : "整理中"]
      ];
      relatedLinks = D.sideStories.filter(function (x) { return x.region === item.region && x.id !== item.id; }).slice(0, 4).map(function (x) {
        return { href: "#/detail/story/" + x.id, tag: x.code && x.code !== "—" ? x.code : String(x.year), title: x.title };
      });
      relatedTitle = "同地区支线";
      noticeText = "本页为《" + displayTitle + "》的完整故事正文，按官方剧情脚本的剧情顺序整理：共 " + chapterCount +
        " 章 / " + totalSegs + " 段 / " + fmtNum(totalLines) + " 条台词与旁白。舞台指令与演出参数已省略，旁白与对话完整保留；点击角色名可进入对应干员档案。";
      dataNote = "完整故事正文来自官方剧情脚本（CN 服），按活动关卡与剧情节点解锁顺序整理；台词、旁白保持原文，仅省略舞台指令与演出参数。章节标题与关卡代号取自官方关卡表；剧情解析、人物关系与剧透细节见支线介绍页。";
      emptyTitle = opts.loadError ? "完整故事加载失败" : "本篇暂未收录完整剧情";
      emptyDesc = opts.loadError
        ? "完整故事正文分块文件未能载入（可能是网络波动或文件缺失）。请重试加载，或先返回支线介绍页阅读剧情解析。"
        : "本篇未收录官方剧情脚本，暂时无法展示完整故事正文。你可以回到支线介绍页阅读剧情解析与剧情速览，或先浏览同地区其他支线。";
      backBtn = "返回支线介绍"; browseHref = "#/stories"; browseLabel = "浏览全部支线";
      noteText = available
        ? "本页为官方剧情脚本原文整理，包含全部对话与旁白，建议按章节顺序阅读。想先了解故事梗概、人物关系与剧透解析，可结合支线介绍页一起看。"
        : (opts.loadError ? "完整故事正文按需加载；若加载失败，请检查网络或资源文件后重试。" : "本篇暂无独立剧情脚本。可先回到支线介绍页阅读剧情解析与剧情速览。");
    } else {
      var type = TFG.eventType(item.type);
      var hasCode = item.code && item.code !== "—";
      displayTitle = item.title; heroTitle = item.title; en = item.en;
      watermark = hasCode ? item.code : "STORY";
      crumbs = [{ label: "首页", href: "#/home" }, { label: "活动档案", href: "#/events", attr: ' data-return-link="1"' }, { label: item.title, href: detailHref, attr: ' data-return-link="1"' }, { label: "完整故事" }];
      kicker = "FULL STORY / " + type.en + " / " + item.year + (hasCode ? " / " + item.code : "");
      extraBadges = [type.label, item.year + " 年", available ? "完整剧情全文" : (opts.loadError ? "正文加载失败" : "暂无剧情数据")];
      facts = [
        ["活动类型", type.label + " · " + item.subtype],
        ["上线时间", item.date],
        ["完整故事", available ? "已收录 · " + chapterCount + " 章 / " + fmtNum(totalLines) + " 条" : (opts.loadError ? "正文加载失败" : "暂无剧情脚本")],
        ["登场人物", castSummary(item) || "—"],
        ["剧情解析", curated ? "完整解析" : "整理中"]
      ];
      bookmarkObj = bookmarkAction("event", item.id, item.title);
      secondaryLabel = "查看活动介绍";
      detailLinkLabel = "活动介绍与剧情解析";
      sideFacts = [
        ["活动名称", item.title],
        ["活动类型", type.label + " · " + item.subtype],
        ["年份", item.year + " 年"],
        ["完整故事", available ? "已收录 · " + chapterCount + " 章 / " + totalSegs + " 段" : (opts.loadError ? "正文加载失败" : "暂无剧情数据")],
        ["收录台词", available ? fmtNum(totalLines) + " 条" : "—"],
        ["发声角色", available && meta.speakerCount ? meta.speakerCount + " 位" : "—"],
        ["剧情解析", curated ? "完整解析" : "整理中"]
      ];
      relatedLinks = D.events.filter(function (x) { return String(x.year) === String(item.year) && x.id !== item.id; }).slice(0, 4).map(function (x) {
        return { href: "#/detail/event/" + x.id, tag: x.date.split(".")[1] + "月", title: x.title };
      });
      relatedTitle = "同年活动";
      noticeText = "本页为《" + displayTitle + "》的完整故事正文，按官方剧情脚本的剧情顺序整理：共 " + chapterCount +
        " 章 / " + totalSegs + " 段 / " + fmtNum(totalLines) + " 条台词与旁白。舞台指令与演出参数已省略，旁白与对话完整保留；点击角色名可进入对应干员档案。";
      dataNote = "完整故事正文来自官方剧情脚本（CN 服），按关卡节点与剧情解锁顺序整理；台词、旁白保持原文，仅省略舞台指令与演出参数。章节标题与关卡代号取自官方关卡表；剧情解析、人物关系与剧透细节见活动介绍页。";
      emptyTitle = opts.loadError ? "完整故事加载失败" : "本活动暂未收录完整剧情";
      emptyDesc = opts.loadError
        ? "完整故事正文分块文件未能载入（可能是网络波动或文件缺失）。请重试加载，或先返回活动介绍页阅读剧情解析。"
        : "本活动未收录官方剧情脚本文本（多为玩法归档或轻量联动活动），因此暂时无法展示完整故事正文。你可以回到活动介绍页阅读剧情解析、活动概述与玩法说明，或先浏览同年活动的剧情档案。";
      backBtn = "返回活动介绍"; browseHref = "#/events"; browseLabel = "浏览全部活动";
      noteText = available
        ? "本页为官方剧情脚本原文整理，包含全部对话与旁白，建议按章节顺序阅读。想先了解故事梗概、人物关系与剧透解析，可结合活动介绍页一起看。"
        : (opts.loadError ? "完整故事正文按需加载；若加载失败，请检查网络或资源文件后重试。" : "本活动暂无独立剧情脚本。可先回到活动介绍页阅读剧情解析与活动概述，或从同年活动中找到相关剧情线。");
    }

    var hero = textHero({
      theme: pal, watermark: watermark, art: { kind: kind, item: item },
      crumbs: crumbs,
      backHref: detailHref, backLabel: "返回" + (isMain ? "章节介绍" : isStory ? "支线介绍" : "活动介绍"),
      kicker: kicker,
      badge: "完整故事", extraBadges: extraBadges,
      title: heroTitle, en: en, subtitle: item.lore && item.lore.subtitle ? item.lore.subtitle : "", lead: item.summary,
      facts: facts,
      bookmark: bookmarkObj,
      secondaryHref: detailHref, secondaryLabel: secondaryLabel
    });

    var mainInner;
    if (opts.loadError) {
      mainInner = '<section class="fs-empty fs-empty--error" role="status">' +
        '<span class="fs-empty-mark" aria-hidden="true">!</span>' +
        '<p class="eyebrow">LOAD FAILED / 正文加载失败</p>' +
        "<h2>" + esc(emptyTitle) + "</h2>" +
        "<p>" + esc(emptyDesc) + "</p>" +
        '<div class="fs-empty-actions">' +
          '<button type="button" class="btn btn-primary" data-action="retry-fullstory">重新加载 ' + icon("arrowRight") + "</button>" +
          '<a class="btn btn-outline" href="' + detailHref + '" data-return-link="1">' + esc(backBtn) + "</a>" +
        "</div></section>";
    } else if (available) {
      mainInner = '<div class="notice">' + icon("info") + "<span>" + esc(noticeText) + "</span></div>" +
        fsTocHTML(chapters) +
        '<div class="fs-chapters">' + chapters.map(fsChapterHTML).join("") + "</div>" +
        dataNotice(dataNote);
    } else {
      mainInner = '<section class="fs-empty" role="status">' +
        '<span class="fs-empty-mark" aria-hidden="true">∅</span>' +
        '<p class="eyebrow">NO STORY SCRIPT / 暂无剧情数据</p>' +
        "<h2>" + esc(emptyTitle) + "</h2>" +
        "<p>" + esc(emptyDesc) + "</p>" +
        '<div class="fs-empty-actions">' +
          '<a class="btn btn-primary" href="' + detailHref + '" data-return-link="1">' + esc(backBtn) + " " + icon("arrowRight") + "</a>" +
          '<a class="btn btn-outline" href="' + browseHref + '">' + esc(browseLabel) + "</a>" +
        "</div></section>";
    }

    var navLinks = [{ href: detailHref, tag: isMain ? "章节" : isStory ? "支线" : "活动", title: detailLinkLabel }].concat(relatedCastLinks(item, 6));
    var side = '<aside class="detail-side" aria-label="完整故事相关档案">' +
      sideMeta(sideFacts) +
      sideLinks("相关档案", navLinks) +
      sideLinks(relatedTitle, relatedLinks) +
      sideNote("阅读提示", noteText) +
      "</aside>";

    return {
      html: '<div class="page detail-page fs-page art-page" data-art-kind="' + kind + '" style="' + themeStyle(pal, "d") + '">' + hero + '<section class="detail-body"><div class="container detail-layout">' +
        '<div class="detail-main">' + mainInner + "</div>" + side + "</div></section></div>",
      title: displayTitle + " · 完整故事"
    };
  };

  /* 按需加载分块时的占位画面（app.js 在分块脚本载入完成后重新渲染） */
  V.storyLoading = function (kind, id) {
    var item = TFG.findById(kind, id);
    var pal = item ? TFG.artTheme(kind, item) : TFG.ART_MAIN_DEFAULT;
    var label = item ? (kind === "main" ? item.ep + " " + item.title : item.title) : "";
    return '<div class="page detail-page fs-page art-page" data-art-kind="' + esc(kind || "") + '" style="' + themeStyle(pal, "d") + '">' +
      '<section class="story-loading" role="status" aria-live="polite"><div class="container">' +
      '<p class="eyebrow">LOADING FULL STORY / 正在载入完整故事</p>' +
      "<h1>" + esc(label) + "</h1>" +
      '<p class="story-loading-text"><span class="story-loading-bar" aria-hidden="true"></span>正在按需载入本篇官方剧情全文（对话与旁白），请稍候…</p>' +
      "</div></section></div>";
  };

  /* ==========================================================================
     玩法详情
     ========================================================================== */
  function recordList(records) {
    if (!records || !records.length) return "";
    return '<div class="record-list">' + records.map(function (r) {
      return '<div class="record-row">' +
        '<div class="record-when"><strong>' + esc(r.start || "常驻") + "</strong>" + (r.end ? "<span>至 " + esc(r.end) + "</span>" : (r.open ? "<span>常驻开放</span>" : "")) + "</div>" +
        '<div class="record-main"><div class="record-head"><h3>' + esc(r.title) + "</h3>" + (r.tag ? '<span class="record-tag">' + esc(r.tag) + "</span>" : "") + "</div>" +
          (r.note ? '<p class="record-note">' + esc(r.note) + "</p>" : "") + "</div>" +
      "</div>";
    }).join("") + "</div>";
  }

  function dataList(list) {
    var items = list.items || [];
    if (!items.length) return "";
    var rich = items.some(function (it) { return it.meta || it.text; });
    var inner;
    if (rich) {
      inner = '<div class="data-grid">' + items.map(function (it) {
        return '<article class="data-item">' +
          (it.tag ? '<span class="data-tag">' + esc(it.tag) + "</span>" : "") +
          '<h3 class="data-title">' + esc(it.title) + "</h3>" +
          (it.meta ? '<p class="data-meta">' + esc(it.meta) + "</p>" : "") +
          (it.text ? '<p class="data-text">' + esc(it.text) + "</p>" : "") +
          "</article>";
      }).join("") + "</div>";
    } else {
      inner = '<div class="data-tags">' + items.map(function (it) {
        return '<span class="data-pill">' + (it.tag ? "<small>" + esc(it.tag) + "</small>" : "") + esc(it.title) + "</span>";
      }).join("") + "</div>";
    }
    return (list.note ? '<p class="block-lead">' + esc(list.note) + "</p>" : "") + inner;
  }

  /* v0.23 · 玩法主题剧情概括（集成战略 / 生息演算）：
     数据来自 tools/curated/mode-lore.json，经 build-data.mjs 写入 m.themeLore。
     每个主题一张卡片，固定给出「剧情核心 / 关键事件 / 整体氛围」三段与依据来源。 */
  function loreList(section) {
    var items = section.items || [];
    if (!items.length) return "";
    return (section.lead ? '<p class="block-lead">' + esc(section.lead) + "</p>" : "") +
      '<div class="lore-themes">' + items.map(function (it, i) {
        return '<article class="lore-theme">' +
          '<header class="lore-theme-head">' +
            '<span class="lore-theme-no" aria-hidden="true">' + pad2(i + 1) + "</span>" +
            '<div class="lore-theme-title-wrap"><h3 class="lore-theme-title">' + esc(it.title) + "</h3>" +
              (it.meta ? '<p class="lore-theme-meta">' + esc(it.meta) + "</p>" : "") + "</div>" +
            (it.kind ? '<span class="lore-theme-kind">' + esc(it.kind) + "</span>" : "") +
          "</header>" +
          '<dl class="lore-theme-body">' +
            '<div class="lore-row"><dt>剧情核心</dt><dd><p>' + esc(it.core) + "</p></dd></div>" +
            '<div class="lore-row"><dt>关键事件</dt><dd><ul class="lore-events">' +
              it.events.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") +
            "</ul></dd></div>" +
            '<div class="lore-row"><dt>整体氛围</dt><dd><p>' + esc(it.mood) + "</p></dd></div>" +
          "</dl>" +
          (it.source ? '<p class="lore-theme-source">依据：' + esc(it.source) + "</p>" : "") +
        "</article>";
      }).join("") + "</div>";
  }

  /* v0.25 · 卫戍协议「阵营羁绊 / 特质羁绊」交互图鉴（按《卫戍协议·规程》当前版本）：
     数据来自 build-data.mjs 的 m.bondBoard（核心盟约 / 附加盟约，效果公式与干员名录取自
     官方规程版本 V3_1_1）。每个羁绊是一个按钮，点击后由 app.js 的 select-bond 切换
     下方详情面板，展示激活条件、游戏内效果与拥有该羁绊的干员列表；默认选中第一项。 */
  function bondGroup(group, board, showBoardNote) {
    var items = group.items || [];
    if (!items.length) return "";
    var gid = "bond-" + group.key;
    var activeId = items[0].id;
    var grid = '<div class="bond-grid" role="group" aria-label="' + esc(group.title) + '">' + items.map(function (b) {
      var isActive = b.id === activeId;
      var ops = b.operators || [];
      return '<button type="button" class="bond-chip' + (isActive ? " is-active" : "") + '" id="' + gid + '-btn-' + esc(b.id) + '"' +
        ' data-action="select-bond" data-bond-target="' + gid + '-' + esc(b.id) + '"' +
        ' aria-pressed="' + isActive + '" aria-controls="' + gid + "-" + esc(b.id) + '">' +
        '<span class="bond-chip-top"><span class="bond-chip-name">' + esc(b.name) + "</span>" +
        (b.icon ? '<span class="bond-chip-icon" aria-hidden="true"><img src="' + esc(b.icon) + '" alt="" loading="lazy"></span>' : '<span class="bond-chip-act">' + esc(b.activate) + ' 人</span>') +
        "</span>" +
        '<span class="bond-chip-meta">' + esc(b.kind) + " · " + (ops.length ? ops.length + " 名干员" : "通用") + "</span>" +
        "</button>";
    }).join("") + "</div>";
    var panels = items.map(function (b) {
      var isActive = b.id === activeId;
      var ops = b.operators || [];
      var opHTML = ops.length ? '<div class="bond-ops">' + ops.map(function (o) {
        return '<span class="bond-op">' + esc(o.name) + (o.tier ? "<small>" + esc(o.tier) + " 阶</small>" : "") + "</span>";
      }).join("") + "</div>" : '<p class="bond-empty">' + esc(b.operatorNote || "官方数据中未列出固定拥有该羁绊的干员。") + "</p>";
      return '<article class="bond-panel" id="' + gid + "-" + esc(b.id) + '" role="region" aria-labelledby="' + gid + "-btn-" + esc(b.id) + '"' + (isActive ? "" : " hidden") + ">" +
        '<header class="bond-panel-head">' +
          '<h3 class="bond-panel-name">' + esc(b.name) + "</h3>" +
          '<span class="bond-badge">' + esc(b.kind) + " · " + (group.key === "faction" ? "阵营" : "特质") + "</span>" +
          '<span class="bond-badge bond-badge--soft">激活所需人数 ' + esc(b.activate) + "</span>" +
        "</header>" +
        '<p class="bond-panel-note"><b>激活条件</b>' + esc(b.condition) + "</p>" +
        '<h4 class="bond-sub">游戏内效果</h4>' +
        '<ul class="bond-effects">' + (b.effects || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
        '<h4 class="bond-sub">拥有该羁绊的干员<span class="bond-sub-count">' + (ops.length ? ops.length + " 名" : "通用") + "</span></h4>" + opHTML +
        "</article>";
    }).join("");
    return '<div class="bond-board" data-bond-group="' + esc(group.key) + '">' +
      (group.note ? '<p class="block-lead">' + esc(group.note) + "</p>" : "") +
      grid + panels +
      (showBoardNote && board.note ? '<p class="bond-board-foot">' + esc(board.note) + "</p>" : "") +
    "</div>";
  }

  /* v0.26 · 卫戍协议「策略名录」交互图鉴：每项策略为带图标的按钮，点击后切换
     下方详情面板，展示策略发起人、类型、生命值与具体效果。 */
  function strategyGroup(board) {
    var items = board.items || [];
    if (!items.length) return "";
    var gid = "strategy";
    var activeId = items[0].id;
    var grid = '<div class="strategy-grid" role="group" aria-label="' + esc(board.title) + '">' + items.map(function (s) {
      var isActive = s.id === activeId;
      return '<button type="button" class="strategy-chip' + (isActive ? " is-active" : "") + '" id="' + gid + '-btn-' + esc(s.id) + '"' +
        ' data-action="select-strategy" data-strategy-target="' + gid + '-' + esc(s.id) + '"' +
        ' aria-pressed="' + isActive + '" aria-controls="' + gid + "-" + esc(s.id) + '">' +
        (s.icon ? '<span class="strategy-chip-icon" aria-hidden="true"><img src="' + esc(s.icon) + '" alt="" loading="lazy"></span>' : "") +
        '<span class="strategy-chip-name">' + esc(s.name) + "</span>" +
        "</button>";
    }).join("") + "</div>";
    var panels = items.map(function (s) {
      var isActive = s.id === activeId;
      return '<article class="strategy-panel" id="' + gid + "-" + esc(s.id) + '" role="region" aria-labelledby="' + gid + "-btn-" + esc(s.id) + '"' + (isActive ? "" : " hidden") + ">" +
        '<header class="strategy-panel-head">' +
          (s.icon ? '<span class="strategy-panel-icon" aria-hidden="true"><img src="' + esc(s.icon) + '" alt=""></span>' : "") +
          '<div class="strategy-panel-title"><h3 class="strategy-panel-name">' + esc(s.name) + "</h3>" +
            '<p class="strategy-panel-meta">' + esc(s.kind || "策略") + (s.initiator && s.initiator !== "—" ? " · 发起人 " + esc(s.initiator) : "") + (s.hp ? " · 生命值 " + esc(s.hp) : "") + "</p></div>" +
        "</header>" +
        (s.unlock ? '<p class="strategy-panel-note"><b>解锁条件</b>' + esc(s.unlock) + "</p>" : "") +
        '<h4 class="bond-sub">策略效果</h4>' +
        '<ul class="bond-effects">' + (s.effects || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
        "</article>";
    }).join("");
    return '<div class="strategy-board" data-board-group="strategy">' +
      (board.note ? '<p class="block-lead">' + esc(board.note) + "</p>" : "") +
      grid + panels +
    "</div>";
  }

  /* v0.26 · 卫戍协议「首领名录」交互图鉴：每名首领为按钮，点击后切换详情面板，
     展示首领立绘/头像图像与分组特性（基础特性 / 隐秘核心等）。 */
  function bossGroup(board) {
    var items = board.items || [];
    if (!items.length) return "";
    var gid = "boss";
    var activeId = items[0].id;
    var grid = '<div class="boss-grid" role="group" aria-label="' + esc(board.title) + '">' + items.map(function (b) {
      var isActive = b.id === activeId;
      return '<button type="button" class="boss-chip' + (isActive ? " is-active" : "") + '" id="' + gid + '-btn-' + esc(b.id) + '"' +
        ' data-action="select-boss" data-boss-target="' + gid + '-' + esc(b.id) + '"' +
        ' aria-pressed="' + isActive + '" aria-controls="' + gid + "-" + esc(b.id) + '">' +
        (b.image ? '<span class="boss-chip-thumb" aria-hidden="true"><img src="' + esc(b.image) + '" alt="" loading="lazy"></span>' : "") +
        '<span class="boss-chip-name">' + esc(b.name) + "</span>" +
        "</button>";
    }).join("") + "</div>";
    var panels = items.map(function (b) {
      var isActive = b.id === activeId;
      var traitsHTML = (b.traits || []).map(function (grp) {
        if (!grp.items || !grp.items.length) return "";
        return '<div class="boss-trait"><h4 class="bond-sub">' + esc(grp.title || "特性") + "</h4>" +
          '<ul class="bond-effects">' + grp.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";
      }).join("");
      return '<article class="boss-panel" id="' + gid + "-" + esc(b.id) + '" role="region" aria-labelledby="' + gid + "-btn-" + esc(b.id) + '"' + (isActive ? "" : " hidden") + ">" +
        '<header class="boss-panel-head">' +
          (b.image ? '<span class="boss-panel-figure" aria-hidden="true"><img src="' + esc(b.image) + '" alt="' + esc(b.name) + '"></span>' : "") +
          '<div class="boss-panel-title"><h3 class="boss-panel-name">' + esc(b.name) + "</h3>" +
            '<span class="bond-badge bond-badge--soft">首领</span></div>' +
        "</header>" +
        (b.desc ? '<p class="boss-panel-desc">' + esc(b.desc) + "</p>" : "") +
        traitsHTML +
        "</article>";
    }).join("");
    return '<div class="boss-board" data-board-group="boss">' +
      (board.note ? '<p class="block-lead">' + esc(board.note) + "</p>" : "") +
      grid + panels +
    "</div>";
  }

  function detailMode(m) {
    var pal = TFG.modeTheme(m.id);
    var idx = D.modes.indexOf(m) + 1;
    var lt = m.latestTheme;
    // 页首「最新主题」图像：取 m.latestTheme.art，沿用篇章立绘的图层与加载回退（失败时退回玩法主题背景）
    var themeArt = lt && lt.art ? {
      id: m.id,
      src: lt.art,
      focus: [parseFloat(lt.fx) || 50, parseFloat(lt.fy) || 50],
      tone: (lt.palette && lt.palette.b) || pal.b
    } : null;
    var others = D.modes.filter(function (x) { return x.id !== m.id; }).slice(0, 4).map(function (x) {
      return { href: "#/detail/mode/" + x.id, tag: x.glyph || "玩", title: x.name };
    });
    var recordTotal = (m.records || []).length;
    var bondTotal = m.bondBoard ? m.bondBoard.groups.reduce(function (n, g) { return n + (g.items || []).length; }, 0) : 0;
    var strategyTotal = m.strategyBoard ? (m.strategyBoard.items || []).length : 0;
    var bossTotal = m.bossBoard ? (m.bossBoard.items || []).length : 0;
    var itemTotal = (m.lists || []).reduce(function (n, l) { return n + (l.items || []).length; }, 0) + bondTotal + strategyTotal + bossTotal;

    var hero = textHero({
      theme: pal, watermark: m.glyph || m.name.slice(0, 1), themeArt: themeArt,
      crumbs: [{ label: "首页", href: "#/home" }, { label: "玩法分区", href: "#/modes", attr: ' data-return-link="1"' }, { label: m.name }],
      backHref: "#/modes", backLabel: "返回玩法分区",
      kicker: "GAME MODE / " + pad2(idx) + " / " + m.categoryLabel,
      badge: "玩法分区", extraBadges: [m.alias, m.categoryLabel].concat(lt ? [lt.label + " · " + lt.title] : []),
      title: m.name, en: m.en || m.alias, lead: m.tagline,
      facts: (m.facts || []).slice(0, 4).map(function (f) { return [f.label, f.value]; }),
      bookmark: bookmarkAction("mode", m.id, m.name),
      secondaryHref: "#/modes", secondaryLabel: "浏览全部玩法"
    });

    var blocks = [
      ["玩法介绍", (m.intro || []).map(leadP).join("")],
      [m.themeLore ? m.themeLore.title : "主题剧情概览", m.themeLore ? loreList(m.themeLore) : ""],
      ["玩法要点", guideList(m.howto)],
      ["实战提示", bullets(m.tips)],
      ["相关活动记录", recordList(m.records)]
    ];
    (m.bondBoard ? m.bondBoard.groups : []).forEach(function (g, gi) {
      blocks.push([g.title, bondGroup(g, m.bondBoard, gi === 0)]);
    });
    if (m.strategyBoard) blocks.push([m.strategyBoard.title, strategyGroup(m.strategyBoard)]);
    if (m.bossBoard) blocks.push([m.bossBoard.title, bossGroup(m.bossBoard)]);
    (m.lists || []).forEach(function (l) {
      blocks.push([l.title, dataList(l)]);
    });

    var main = '<div class="detail-main">' + blockList(blocks) +
      dataNotice("玩法概述整理自 PRTS Wiki；活动记录、结局、羁绊、首领与地图数据来自官方数据表（" + (D.meta.gameData || "CN 服") + "），由构建脚本生成于 " + (D.meta.generated || "2026-12-15") + "。" +
        (m.bondBoard ? "卫戍协议羁绊、干员、策略与首领数据以《" + m.bondBoard.name + "》当前版本（" + m.bondBoard.version + "，" + m.bondBoard.updated + " 更新）为准。" : "") +
        "主题剧情概括只取官方主题表与 PRTS 已写明的内容，具体规则与当期内容以游戏内为准。") +
      "</div>";

    var metaFacts = [["玩法分类", m.categoryLabel], ["别名", m.alias || "—"], ["活动记录", recordTotal + " 条"], ["数据条目", itemTotal + " 项"]];
    if (m.themeLore) metaFacts.push(["剧情主题", m.themeLore.items.length + " 个"]);
    if (m.bondBoard) metaFacts.push(["羁绊构成", m.bondBoard.groups.map(function (g) { return g.title.replace("羁绊", "") + " " + g.items.length + " 项"; }).join(" / ")]);
    if (m.strategyBoard) metaFacts.push(["策略名录", (m.strategyBoard.items || []).length + " 项"]);
    if (m.bossBoard) metaFacts.push(["首领名录", (m.bossBoard.items || []).length + " 名"]);
    var side = '<aside class="detail-side" aria-label="玩法相关档案">' +
      sideMeta(metaFacts) +
      '<div class="side-card"><h3>玩法数据</h3><dl class="side-facts">' + (m.facts || []).map(function (f) {
        return '<div class="side-fact"><dt>' + esc(f.label) + "</dt><dd>" + esc(f.value) + "</dd></div>";
      }).join("") + "</dl></div>" +
      sideLinks("其他玩法", others) +
      sideNote("分区说明", "本玩法已从普通活动与干员内容中拆出，独立归档在「玩法分区」；想找某一期的开放时间或新增内容，先看“相关活动记录”，再查对应数据列表。") +
      "</aside>";

    return { html: '<div class="page detail-page">' + hero + '<section class="detail-body"><div class="container detail-layout">' + main + side + "</div></section></div>", title: m.name };
  }

  /* ---------- 详情入口 ---------- */
  V.detail = function (type, id) {
    var item = TFG.findById(type, id);
    if (!item) return null;
    if (type === "operator") return detailOperator(item);
    if (type === "main") return detailMain(item);
    if (type === "story") return detailStory(item);
    if (type === "event") return detailEvent(item);
    if (type === "mode") return detailMode(item);
    return null;
  };

  V.notFound = function () {
    return '<div class="page"><section class="notfound container">' +
      '<div class="notfound-code" aria-hidden="true">404</div>' +
      '<p class="eyebrow">SIGNAL LOST / 索引缺失</p>' +
      "<h1>这份档案不在索引里。</h1>" +
      "<p>可能是链接写错了，或者这条资料还没有被收录。回到首页重新出发，或者直接检索全站。</p>" +
      '<div class="notfound-actions"><a class="btn btn-primary" href="#/home">返回首页 ' + icon("arrowRight") + "</a>" +
      '<button type="button" class="btn btn-outline" data-action="open-search">' + icon("search") + "检索全站</button></div>" +
      "</section></div>";
  };
})();
