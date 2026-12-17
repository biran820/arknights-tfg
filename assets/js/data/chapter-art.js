/* ==========================================================================
   泰拉攻略站 · 剧情篇章专属立绘映射（主线 / 支线 / 活动）
   --------------------------------------------------------------------------
   键为条目 id（与明细数据文件 / 详情路由一致）：
     main   主线章节 → assets/js/data/main.js 的 id（如 ep01）
     story  支线篇章 → assets/js/data/stories.js 的 id（如 act42side）
     event  活动档案 → assets/js/data/events.js 的 id（如 act1dp）

   每项字段：
     src    立绘路径（统一规范：assets/img/chapter-art/<kind>-<id>.jpg，1054×730）
     focus  裁切焦点 [x%, y%]，对应 CSS object-position
     zoom   取景放大倍数（默认 1）
     tone   立绘主色调（加载成功后的底衬混色；加载失败不参与，仍用原主题色）
     card   可选，主线卡片「含人物立绘」的上半身取景（仅主线卡片生效；未配置时卡片保持原整卡 cover 构图）：
              height  图片显示高度（% 卡片高度，宽度按 1054:730 原比例自适应；160 ≈ 头肩至胸口占满卡高）
              right   图片右边缘相对卡片右边缘的偏移（% 卡片宽度，负值向右出血，人物留在右侧）
              top     图片顶边相对卡片顶边的偏移（% 卡片高度，微调头顶留白）
            配置后卡片追加 .chapter-card--figure：桌面 / 平板将人物上半身置于卡片右侧、文字区左侧
            以暗色渐变与立绘左缘融合；≤540px 切回整幅 cover 并聚焦上半身。无人物立绘（ep04 / ep10 /
            ep16 / ep17）不配置 card，卡片样式与改动前完全一致。

   当前收录：主线 17 / 支线 50 / 活动 40 全部条目（主线含人物立绘 13 章配置 card 取上半身）；
   新增篇章立绘：把图片按 <kind>-<id>.jpg 放入 assets/img/chapter-art/，在本表加一行即可。
   校验映射完整性 / 文件缺失 / 重复引用 / 命名规范：node tools/check-chapter-art.mjs
   样式与失败兜底见 assets/css/chapter-art.css，无需改动任何剧情文本或卡片结构。
   ========================================================================== */
window.ARK_CHAPTER_ART = {
  main: {
    "ep01": { src: "assets/img/chapter-art/main-ep01.jpg", focus: [50, 10], zoom: 1, tone: "#5fa0b8",
      card: { height: 160, right: -4.8, top: 0 } },
    "ep02": { src: "assets/img/chapter-art/main-ep02.jpg", focus: [50, 10], zoom: 1, tone: "#b88e6c",
      card: { height: 160, right: -4.1, top: 2 } },
    "ep03": { src: "assets/img/chapter-art/main-ep03.jpg", focus: [50, 10], zoom: 1, tone: "#b8832d",
      card: { height: 160, right: -15.0, top: 5 } },
    "ep04": { src: "assets/img/chapter-art/main-ep04.jpg", focus: [50, 10], zoom: 1, tone: "#a8abb8" },
    "ep05": { src: "assets/img/chapter-art/main-ep05.jpg", focus: [50, 10], zoom: 1, tone: "#599db8",
      card: { height: 160, right: -8.2, top: 0 } },
    "ep06": { src: "assets/img/chapter-art/main-ep06.jpg", focus: [50, 10], zoom: 1, tone: "#76abb8",
      card: { height: 160, right: -8.2, top: 0 } },
    "ep07": { src: "assets/img/chapter-art/main-ep07.jpg", focus: [50, 10], zoom: 1, tone: "#b8984a",
      card: { height: 160, right: -19.8, top: 2 } },
    "ep08": { src: "assets/img/chapter-art/main-ep08.jpg", focus: [50, 10], zoom: 1, tone: "#b85d1b",
      card: { height: 160, right: -9.6, top: 6 } },
    "ep09": { src: "assets/img/chapter-art/main-ep09.jpg", focus: [50, 10], zoom: 1, tone: "#b8b799",
      card: { height: 160, right: -0.2, top: 2 } },
    "ep10": { src: "assets/img/chapter-art/main-ep10.jpg", focus: [50, 10], zoom: 1, tone: "#b89b99" },
    "ep11": { src: "assets/img/chapter-art/main-ep11.jpg", focus: [50, 10], zoom: 1, tone: "#b84e34",
      card: { height: 160, right: -10.3, top: 4 } },
    "ep12": { src: "assets/img/chapter-art/main-ep12.jpg", focus: [50, 10], zoom: 1, tone: "#b86d50",
      card: { height: 160, right: -8.2, top: 0 } },
    "ep13": { src: "assets/img/chapter-art/main-ep13.jpg", focus: [50, 10], zoom: 1, tone: "#b87e88",
      card: { height: 160, right: -16.4, top: 2 } },
    "ep14": { src: "assets/img/chapter-art/main-ep14.jpg", focus: [50, 10], zoom: 1, tone: "#b86558",
      card: { height: 160, right: -20.5, top: 2 } },
    "ep15": { src: "assets/img/chapter-art/main-ep15.jpg", focus: [50, 10], zoom: 1, tone: "#b8241e",
      card: { height: 160, right: -7.5, top: 4 } },
    "ep16": { src: "assets/img/chapter-art/main-ep16.jpg", focus: [50, 10], zoom: 1, tone: "#b8b8b8" },
    "ep17": { src: "assets/img/chapter-art/main-ep17.jpg", focus: [50, 10], zoom: 1, tone: "#a1b82c" },
  },
  story: {
    "act56side": { src: "assets/img/chapter-art/story-act56side.jpg", focus: [50, 10], zoom: 1, tone: "#b8a97c" },
    "act55side": { src: "assets/img/chapter-art/story-act55side.jpg", focus: [50, 10], zoom: 1, tone: "#b87554" },
    "act52side": { src: "assets/img/chapter-art/story-act52side.jpg", focus: [50, 10], zoom: 1, tone: "#a9b0b8" },
    "act53side": { src: "assets/img/chapter-art/story-act53side.jpg", focus: [50, 10], zoom: 1, tone: "#b86f49" },
    "act51side": { src: "assets/img/chapter-art/story-act51side.jpg", focus: [50, 10], zoom: 1, tone: "#b89680" },
    "ci-sui-xing": { src: "assets/img/chapter-art/story-ci-sui-xing.jpg", focus: [50, 10], zoom: 1, tone: "#b83f3a" },
    "yasainus-revenge": { src: "assets/img/chapter-art/story-yasainus-revenge.jpg", focus: [50, 10], zoom: 1, tone: "#b8906a" },
    "unpromised-land": { src: "assets/img/chapter-art/story-unpromised-land.jpg", focus: [50, 10], zoom: 1, tone: "#b4b8a1" },
    "act46side": { src: "assets/img/chapter-art/story-act46side.jpg", focus: [50, 10], zoom: 1, tone: "#344cb8" },
    "act44side": { src: "assets/img/chapter-art/story-act44side.jpg", focus: [50, 10], zoom: 1, tone: "#b8a387" },
    "act43side": { src: "assets/img/chapter-art/story-act43side.jpg", focus: [50, 10], zoom: 1, tone: "#b88295" },
    "act42side": { src: "assets/img/chapter-art/story-act42side.jpg", focus: [50, 10], zoom: 1, tone: "#4f9ec4" },
    "act41side": { src: "assets/img/chapter-art/story-act41side.jpg", focus: [50, 10], zoom: 1, tone: "#b8988c" },
    "xiang-jian-huan": { src: "assets/img/chapter-art/story-xiang-jian-huan.jpg", focus: [50, 10], zoom: 1, tone: "#b85854" },
    "act39side": { src: "assets/img/chapter-art/story-act39side.jpg", focus: [50, 10], zoom: 1, tone: "#b89f8a" },
    "act38side": { src: "assets/img/chapter-art/story-act38side.jpg", focus: [50, 10], zoom: 1, tone: "#b87994" },
    "act37side": { src: "assets/img/chapter-art/story-act37side.jpg", focus: [50, 10], zoom: 1, tone: "#b89973" },
    "act35side": { src: "assets/img/chapter-art/story-act35side.jpg", focus: [50, 10], zoom: 1, tone: "#b88064" },
    "path-of-life": { src: "assets/img/chapter-art/story-path-of-life.jpg", focus: [50, 10], zoom: 1, tone: "#69a9b8" },
    "babel": { src: "assets/img/chapter-art/story-babel.jpg", focus: [50, 10], zoom: 1, tone: "#b8a9aa" },
    "here-a-people-sows": { src: "assets/img/chapter-art/story-here-a-people-sows.jpg", focus: [50, 10], zoom: 1, tone: "#b1aeb8" },
    "silverheart-train": { src: "assets/img/chapter-art/story-silverheart-train.jpg", focus: [50, 10], zoom: 1, tone: "#b8aca2" },
    "zwillingsturme-im-herbst": { src: "assets/img/chapter-art/story-zwillingsturme-im-herbst.jpg", focus: [50, 10], zoom: 1, tone: "#b87d59" },
    "act28side": { src: "assets/img/chapter-art/story-act28side.jpg", focus: [50, 10], zoom: 1, tone: "#b8b52e" },
    "act27side": { src: "assets/img/chapter-art/story-act27side.jpg", focus: [50, 10], zoom: 1, tone: "#b8868e" },
    "act26side": { src: "assets/img/chapter-art/story-act26side.jpg", focus: [50, 10], zoom: 1, tone: "#b8b6b5" },
    "lone-trail": { src: "assets/img/chapter-art/story-lone-trail.jpg", focus: [50, 10], zoom: 1, tone: "#b8a8a6" },
    "deng-lin-yi": { src: "assets/img/chapter-art/story-deng-lin-yi.jpg", focus: [50, 10], zoom: 1, tone: "#b89284" },
    "what-the-firelight-casts": { src: "assets/img/chapter-art/story-what-the-firelight-casts.jpg", focus: [50, 10], zoom: 1, tone: "#9d89b8" },
    "il-siracusano": { src: "assets/img/chapter-art/story-il-siracusano.jpg", focus: [50, 10], zoom: 1, tone: "#a3a9b8" },
    "act20side": { src: "assets/img/chapter-art/story-act20side.jpg", focus: [50, 10], zoom: 1, tone: "#7693b8" },
    "act19side": { src: "assets/img/chapter-art/story-act19side.jpg", focus: [50, 10], zoom: 1, tone: "#b4b8ad" },
    "act18side": { src: "assets/img/chapter-art/story-act18side.jpg", focus: [50, 10], zoom: 1, tone: "#b87a6c" },
    "stultifera-navis": { src: "assets/img/chapter-art/story-stultifera-navis.jpg", focus: [50, 10], zoom: 1, tone: "#b8b7a7" },
    "act16side": { src: "assets/img/chapter-art/story-act16side.jpg", focus: [50, 10], zoom: 1, tone: "#b88c76" },
    "invitation-to-wine": { src: "assets/img/chapter-art/story-invitation-to-wine.jpg", focus: [50, 10], zoom: 1, tone: "#b8b1a8" },
    "break-the-ice": { src: "assets/img/chapter-art/story-break-the-ice.jpg", focus: [50, 10], zoom: 1, tone: "#b8b4ac" },
    "near-light": { src: "assets/img/chapter-art/story-near-light.jpg", focus: [50, 10], zoom: 1, tone: "#b88b7b" },
    "dossoles-holiday": { src: "assets/img/chapter-art/story-dossoles-holiday.jpg", focus: [50, 10], zoom: 1, tone: "#b0b5b8" },
    "under-tides": { src: "assets/img/chapter-art/story-under-tides.jpg", focus: [50, 10], zoom: 1, tone: "#afb7b8" },
    "act18d0": { src: "assets/img/chapter-art/story-act18d0.jpg", focus: [50, 10], zoom: 1, tone: "#b8a88f" },
    "who-is-real": { src: "assets/img/chapter-art/story-who-is-real.jpg", focus: [50, 10], zoom: 1, tone: "#b1b8a7" },
    "mansfield-break": { src: "assets/img/chapter-art/story-mansfield-break.jpg", focus: [50, 10], zoom: 1, tone: "#b85238" },
    "maria-nearl": { src: "assets/img/chapter-art/story-maria-nearl.jpg", focus: [50, 10], zoom: 1, tone: "#b8957b" },
    "act12d0": { src: "assets/img/chapter-art/story-act12d0.jpg", focus: [50, 10], zoom: 1, tone: "#b89c84" },
    "twilight-of-wolumonde": { src: "assets/img/chapter-art/story-twilight-of-wolumonde.jpg", focus: [50, 10], zoom: 1, tone: "#b8a39b" },
    "darknights-memoir": { src: "assets/img/chapter-art/story-darknights-memoir.jpg", focus: [50, 10], zoom: 1, tone: "#a7aeb8" },
    "code-of-brawl": { src: "assets/img/chapter-art/story-code-of-brawl.jpg", focus: [50, 10], zoom: 1, tone: "#b87e99" },
    "heart-of-surging-flame": { src: "assets/img/chapter-art/story-heart-of-surging-flame.jpg", focus: [50, 10], zoom: 1, tone: "#b8a1a0" },
    "grani": { src: "assets/img/chapter-art/story-grani.jpg", focus: [50, 10], zoom: 1, tone: "#b8aead" }
  },
  event: {
    "act1dp": { src: "assets/img/chapter-art/event-act1dp.jpg", focus: [50, 10], zoom: 1, tone: "#b85a87" },
    "p3r": { src: "assets/img/chapter-art/event-p3r.jpg", focus: [50, 10], zoom: 1, tone: "#0a74b8" },
    "act1arkhub": { src: "assets/img/chapter-art/event-act1arkhub.jpg", focus: [50, 10], zoom: 1, tone: "#b8ac93" },
    "act21mini": { src: "assets/img/chapter-art/event-act21mini.jpg", focus: [50, 10], zoom: 1, tone: "#9fb0b8" },
    "act9switch": { src: "assets/img/chapter-art/event-act9switch.jpg", focus: [50, 10], zoom: 1, tone: "#b88892" },
    "act1football": { src: "assets/img/chapter-art/event-act1football.jpg", focus: [50, 10], zoom: 1, tone: "#231fb8" },
    "mh-second": { src: "assets/img/chapter-art/event-mh-second.jpg", focus: [50, 10], zoom: 1, tone: "#93acb8" },
    "crossroads": { src: "assets/img/chapter-art/event-crossroads.jpg", focus: [50, 10], zoom: 1, tone: "#b88671" },
    "rilakkuma": { src: "assets/img/chapter-art/event-rilakkuma.jpg", focus: [50, 10], zoom: 1, tone: "#b89a30" },
    "act5switch": { src: "assets/img/chapter-art/event-act5switch.jpg", focus: [50, 10], zoom: 1, tone: "#b6b8b3" },
    "secondary-plan": { src: "assets/img/chapter-art/event-secondary-plan.jpg", focus: [50, 10], zoom: 1, tone: "#7179b8" },
    "ave-mujica": { src: "assets/img/chapter-art/event-ave-mujica.jpg", focus: [50, 10], zoom: 1, tone: "#b88964" },
    "act19mini": { src: "assets/img/chapter-art/event-act19mini.jpg", focus: [50, 10], zoom: 1, tone: "#b88173" },
    "act18mini": { src: "assets/img/chapter-art/event-act18mini.jpg", focus: [50, 10], zoom: 1, tone: "#b8321f" },
    "dungeon-meshi": { src: "assets/img/chapter-art/event-dungeon-meshi.jpg", focus: [50, 10], zoom: 1, tone: "#b87453" },
    "act17mini": { src: "assets/img/chapter-art/event-act17mini.jpg", focus: [50, 10], zoom: 1, tone: "#b86b5e" },
    "act3switch": { src: "assets/img/chapter-art/event-act3switch.jpg", focus: [50, 10], zoom: 1, tone: "#b89ca7" },
    "r6s-lucent": { src: "assets/img/chapter-art/event-r6s-lucent.jpg", focus: [50, 10], zoom: 1, tone: "#b88765" },
    "act16mini": { src: "assets/img/chapter-art/event-act16mini.jpg", focus: [50, 10], zoom: 1, tone: "#b88a71" },
    "act42d0": { src: "assets/img/chapter-art/event-act42d0.jpg", focus: [50, 10], zoom: 1, tone: "#b89778" },
    "act2switch": { src: "assets/img/chapter-art/event-act2switch.jpg", focus: [50, 10], zoom: 1, tone: "#b8aa9d" },
    "act15mini": { src: "assets/img/chapter-art/event-act15mini.jpg", focus: [50, 10], zoom: 1, tone: "#8c97b8" },
    "act1switch": { src: "assets/img/chapter-art/event-act1switch.jpg", focus: [50, 10], zoom: 1, tone: "#768cb8" },
    "mh-flame": { src: "assets/img/chapter-art/event-mh-flame.jpg", focus: [50, 10], zoom: 1, tone: "#b8563d" },
    "spring-equinox": { src: "assets/img/chapter-art/event-spring-equinox.jpg", focus: [50, 10], zoom: 1, tone: "#b8a079" },
    "luoxiaohei": { src: "assets/img/chapter-art/event-luoxiaohei.jpg", focus: [50, 10], zoom: 1, tone: "#b8b386" },
    "sunset-path": { src: "assets/img/chapter-art/event-sunset-path.jpg", focus: [50, 10], zoom: 1, tone: "#b89874" },
    "act11mini": { src: "assets/img/chapter-art/event-act11mini.jpg", focus: [50, 10], zoom: 1, tone: "#b8ac9b" },
    "sparks-in-the-clouds": { src: "assets/img/chapter-art/event-sparks-in-the-clouds.jpg", focus: [50, 10], zoom: 1, tone: "#b89a8e" },
    "act9mini": { src: "assets/img/chapter-art/event-act9mini.jpg", focus: [50, 10], zoom: 1, tone: "#b89974" },
    "act8mini": { src: "assets/img/chapter-art/event-act8mini.jpg", focus: [50, 10], zoom: 1, tone: "#b88e87" },
    "act1lock": { src: "assets/img/chapter-art/event-act1lock.jpg", focus: [50, 10], zoom: 1, tone: "#a6a4b8" },
    "lamplight-overture": { src: "assets/img/chapter-art/event-lamplight-overture.jpg", focus: [50, 10], zoom: 1, tone: "#a9b6b8" },
    "r6s-originium": { src: "assets/img/chapter-art/event-r6s-originium.jpg", focus: [50, 10], zoom: 1, tone: "#b8801e" },
    "act15d5": { src: "assets/img/chapter-art/event-act15d5.jpg", focus: [50, 10], zoom: 1, tone: "#b87641" },
    "following-the-wind": { src: "assets/img/chapter-art/event-following-the-wind.jpg", focus: [50, 10], zoom: 1, tone: "#b8755d" },
    "act10d5": { src: "assets/img/chapter-art/event-act10d5.jpg", focus: [50, 10], zoom: 1, tone: "#b86c03" },
    "midday-chat": { src: "assets/img/chapter-art/event-midday-chat.jpg", focus: [50, 10], zoom: 1, tone: "#b8b2af" },
    "act6d5": { src: "assets/img/chapter-art/event-act6d5.jpg", focus: [50, 10], zoom: 1, tone: "#b85334" },
    "battlefield-secrets": { src: "assets/img/chapter-art/event-battlefield-secrets.jpg", focus: [50, 10], zoom: 1, tone: "#8cb1b8" }
  }
};
