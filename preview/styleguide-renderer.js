(() => {
  const SECTION_ORDER = [
    "colors",
    "assets",
    "typeset",
    "chips",
    "lists",
    "data-rows",
    "cards",
    "deck-templates",
    "report-blocks",
  ];

  const TYPESET_ORDER = ["display", "h1", "h2", "h3", "lead", "body", "caption", "meta", "small", "link"];
  const CHIP_ORDER = ["neutral", "success", "warning", "info", "error", "disabled"];
  const COLOR_GROUPS = ["brand", "neutral", "text", "surface", "semantic"];

  const DEFAULT_CONTENT = {
    lang: "en",
    dir: "ltr",
    eyebrow: "Brand preview",
    description: "A reusable brand pack for reports, decks, and other generated artifacts.",
    typesetExamples: {
      display: "Display Title",
      h1: "Heading one",
      h2: "Heading two",
      h3: "Heading three",
      lead: "Lead text introduces a section with a slightly larger size and relaxed line height.",
      body: "Body text should be calm, readable, and suitable for long-form PDF reports as well as compact deck captions.",
      caption: "Caption text supports images, charts, and slide thumbnails.",
      meta: "Metadata uses muted text with enough contrast to stay legible.",
      small: "Small text remains readable for timestamps, labels, and compact notes.",
      link: "Text link"
    },
    chips: {
      description: "Small labels for statuses, metadata, and compact contextual signals."
    },
    lists: {
      numberedTitle: "Numbered List",
      bulletTitle: "Bullet List",
      numbered: [
        { title: "First item", note: "Short supporting detail." },
        { title: "Second item", note: "A compact list rhythm." },
        { title: "Third item", note: "Neutral sample wording." }
      ],
      bullets: [
        { title: "Primary bullet", note: "Short note for reports or slides." },
        { title: "Supporting bullet", note: "Simple, on-brand emphasis." },
        { title: "Action bullet", note: "No table structure." }
      ]
    },
    dataRows: [
      { number: "01", title: "Row title", note: "Short supporting detail", meta: "Status" },
      { number: "02", title: "Second row", note: "Compact metadata", meta: "Neutral" },
      { number: "03", title: "Third row", note: "Reusable row rhythm", meta: "Review" }
    ],
    dataColumns: ["Item", "Detail", "Status"],
    cards: [
      { title: "Card Surface", body: "Reusable surface for report callouts, deck cards, and artifact panels.", className: "white-panel" },
      { stat: "42", title: "Stat Block", body: "Large numeric emphasis with short supporting text." },
      { title: "Media Card", body: "Simple surface for images, notes, and captions." }
    ],
    report: {
      eyebrow: "Report",
      title: "Executive Summary",
      body: "This preview shows a PDF-safe report page with readable line length, clear hierarchy, and restrained brand application.",
      callout: "Use this treatment for conclusions, risks, evidence notes, or decision prompts."
    },
    deckFallback: true,
    reportFallback: true
  };

  function brandRoot() {
    return document.body.dataset.brandRoot || "..";
  }

  function pathFor(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
    return `${brandRoot()}/${path}`.replace(/\/{2,}/g, "/");
  }

  function titleCase(value) {
    return String(value || "")
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === "className") node.className = value;
      else if (key === "dataset") {
        for (const [dataKey, dataValue] of Object.entries(value)) node.dataset[dataKey] = dataValue;
      } else if (key === "style" && typeof value === "object") {
        Object.assign(node.style, value);
      } else node.setAttribute(key, value === true ? "" : String(value));
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === undefined || child === null) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  async function fetchJson(path, fallback = {}) {
    try {
      const response = await fetch(pathFor(path), { cache: "no-store" });
      if (!response.ok) return fallback;
      return await response.json();
    } catch (_) {
      return fallback;
    }
  }

  function loadOptionalScript(path) {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = pathFor(path);
      script.async = false;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.append(script);
    });
  }

  function mergeContent(data) {
    return {
      ...DEFAULT_CONTENT,
      ...data,
      typesetExamples: { ...DEFAULT_CONTENT.typesetExamples, ...(data.typesetExamples || {}) },
      chips: { ...DEFAULT_CONTENT.chips, ...(data.chips || {}) },
      lists: { ...DEFAULT_CONTENT.lists, ...(data.lists || {}) },
      report: { ...DEFAULT_CONTENT.report, ...(data.report || {}) },
    };
  }

  function section(id, title, children) {
    return el("section", { "data-brand-section": id }, [
      el("h2", {}, title),
      ...(Array.isArray(children) ? children : [children])
    ]);
  }

  function renderBrandSwitcher(brand) {
    const brands = window.BRAND_PREVIEW_BRANDS || [];
    if (!brands.length) return null;
    const currentId = brand.id || document.body.dataset.brandId || "";
    const current = brands.find((item) => item.id === currentId) || brands[0];
    const bar = el("nav", { className: "brand-switcher", "aria-label": "Brand preview switcher" }, [
      el("label", { className: "brand-switcher-label", for: "brandSwitcherSelect" }, "Brand"),
      el("select", { className: "brand-switcher-select", id: "brandSwitcherSelect" },
        brands.map((item) => el("option", { value: item.id, selected: item.id === current.id }, item.name))
      )
    ]);
    const select = bar.querySelector("select");
    select.addEventListener("change", () => {
      const target = brands.find((item) => item.id === select.value);
      if (target?.path) window.location.href = target.path;
    });
    return bar;
  }

  function renderHero(brand, content) {
    const mark = content.heroMark || brand.assets?.mark?.gold || brand.assets?.logo?.mark_gold;
    const hero = el("header", { className: `hero brand-typeset${mark ? " has-mark" : ""}` });
    if (mark) {
      hero.append(el("div", { className: "brand-mark" }, el("img", { src: pathFor(mark), alt: `${brand.name || "Brand"} mark` })));
    }
    hero.append(el("div", {}, [
      el("div", { className: "eyebrow" }, content.eyebrow),
      el("h1", {}, brand.name || brand.id || "Brand"),
      el("p", { className: "lead" }, content.description)
    ]));
    return hero;
  }

  function renderColors(brand) {
    const palette = el("div", { className: "palette-grid" });
    const colors = brand.tokens?.color || {};
    for (const group of COLOR_GROUPS) {
      const tokens = colors[group] || {};
      const card = el("div", { className: "palette-card" }, el("div", { className: "palette-title" }, titleCase(group)));
      for (const [name, value] of Object.entries(tokens)) {
        card.append(el("div", { className: "token-row" }, [
          el("span", { className: "token-swatch", style: { background: value } }),
          el("span", { className: "token-name" }, titleCase(name))
        ]));
      }
      palette.append(card);
    }
    return section("colors", "Color Tokens", palette);
  }

  function renderAssets(brand, content) {
    const assets = content.assets || [];
    if (!assets.length) {
      const candidates = [
        brand.assets?.logo?.lockup_white,
        brand.assets?.lockup?.white,
        brand.assets?.mark?.gold,
        brand.assets?.logo?.mark_gold
      ].filter(Boolean);
      candidates.forEach((src, index) => assets.push({ src, label: `${brand.name || "Brand"} asset ${index + 1}`, tone: index === 0 ? "dark" : "light" }));
    }
    if (!assets.length) return section("assets", "Brand Assets", el("div", { className: "empty-state" }, "No brand assets registered yet."));
    return section("assets", "Brand Assets", [
      el("div", { className: "asset-strip" }, assets.map((asset) =>
        el("figure", { className: `asset-tile ${asset.tone === "light" ? "light" : ""}` },
          el("img", { src: pathFor(asset.src), alt: asset.label || "Brand asset" })
        )
      )),
      content.assetsNote ? el("p", { className: "meta" }, content.assetsNote) : null
    ]);
  }

  function renderTypeset(typography, content) {
    const target = el("div", { className: "brand-card brand-typeset typeset-specimens" });
    const roles = typography.roles || {};
    for (const role of TYPESET_ORDER) {
      const token = roles[role];
      if (!token) continue;
      const sample = role === "link" ? el("a", { href: "#", className: "type-link" }) : el("div");
      sample.textContent = content.typesetExamples[role] || role;
      Object.assign(sample.style, {
        fontFamily: token.fontFamily,
        fontWeight: token.fontWeight,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
        letterSpacing: token.letterSpacing || "0",
        color: token.color,
        textTransform: token.textTransform
      });
      target.append(el("div", { className: "type-specimen", "data-type-style": role }, [
        sample,
        el("p", { className: "meta" }, `${role} - ${token.appliesTo}`)
      ]));
    }
    return section("typeset", "Typeset", target);
  }

  function componentHelpers() {
    return { el, pathFor, section, titleCase };
  }

  function renderChips(chips, typography, content, components) {
    if (components.renderChips) return section("chips", "Chips", components.renderChips({ chips, typography, content, helpers: componentHelpers() }));
    const row = el("div", { className: "chip-row" });
    const variants = chips.variants || {};
    const roles = typography.roles || {};
    for (const variant of CHIP_ORDER) {
      const token = variants[variant];
      const type = token && roles[token.typographyRole];
      if (!token || !type) continue;
      row.append(el("span", {
        className: "brand-chip",
        "data-chip-variant": variant,
        "aria-disabled": variant === "disabled" ? "true" : null,
        title: token.appliesTo,
        style: {
          background: token.background,
          color: token.color,
          borderColor: token.borderColor,
          borderRadius: token.radius,
          padding: token.padding,
          fontFamily: type.fontFamily,
          fontWeight: type.fontWeight,
          fontSize: type.fontSize,
          lineHeight: type.lineHeight
        }
      }, token.label));
    }
    return section("chips", "Chips", row);
  }

  function listItem(item) {
    return el("li", {}, [
      el("span", { className: "list-title" }, item.title),
      item.note ? el("span", { className: "list-note" }, item.note) : null
    ]);
  }

  function renderLists(content) {
    const components = window.BrandPreviewComponents || {};
    if (components.renderLists) return section("lists", "Lists", components.renderLists({ content, helpers: componentHelpers() }));
    return section("lists", "Lists", el("div", { className: "list-showcase" }, [
      el("div", { className: "list-panel" }, [
        el("h3", {}, content.lists.numberedTitle),
        el("ol", { className: "numbered-list" }, content.lists.numbered.map(listItem))
      ]),
      el("div", { className: "list-panel" }, [
        el("h3", {}, content.lists.bulletTitle),
        el("ul", { className: "bullet-list" }, content.lists.bullets.map(listItem))
      ])
    ]));
  }

  function renderDataRows(content, components) {
    if (components.renderDataRows) return section("data-rows", "Data Rows", components.renderDataRows({ content, helpers: componentHelpers() }));
    const columns = content.dataColumns || DEFAULT_CONTENT.dataColumns;
    const rows = (content.dataRows || []).map((row) => row.cells || [row.title || row.number, row.note || "", row.meta || ""]);
    return section("data-rows", "Data Rows", el("div", { className: "data-table-wrap" },
      el("table", { className: "data-table" }, [
        el("thead", {}, el("tr", {}, columns.map((column) => el("th", {}, column)))),
        el("tbody", {}, rows.map((cells) =>
          el("tr", {}, columns.map((_, index) => el("td", {}, cells[index] || "")))
        ))
      ])
    ));
  }

  function renderCards(content, components) {
    if (components.renderCards) return section("cards", "Cards And Media", components.renderCards({ content, helpers: componentHelpers() }));
    return section("cards", "Cards And Media", el("div", { className: "grid" }, content.cards.map((card) =>
      el("article", { className: `primitive-card ${card.className || ""}` }, [
        card.stat ? el("strong", {}, card.stat) : null,
        el("h3", {}, card.title),
        el("p", { className: "meta" }, card.body)
      ])
    )));
  }

  async function templateLabel(template, fallbackName) {
    const metadata = await fetchJson(template.metadata, {});
    return metadata.name || template.name || fallbackName;
  }

  function guidanceData(template) {
    const guidance = template.selection_guidance || {};
    return {
      useWhen: (guidance.use_when || []).join("|"),
      placement: guidance.placement || "",
      repeatability: guidance.repeatability || "",
      avoidWhen: (guidance.avoid_when || []).join("|")
    };
  }

  async function renderDeckTemplates(brand, content) {
    const templates = Object.entries(brand.templates?.pptx || {});
    if (templates.length) {
      const figures = [];
      let index = 1;
      for (const [key, template] of templates) {
        if (!template.render) continue;
        const label = await templateLabel(template, titleCase(key));
        figures.push(el("figure", { className: "render-card", dataset: guidanceData(template) }, [
          el("img", { src: pathFor(template.render), alt: `Rendered PPTX ${label} template` }),
          el("figcaption", { className: "render-caption" }, [
            el("span", {}, label),
            el("span", {}, String(index).padStart(2, "0"))
          ])
        ]));
        index += 1;
      }
      return section("deck-templates", "PPTX Slide Templates", el("div", { className: "render-grid" }, figures));
    }
    if (!content.deckFallback) return section("deck-templates", "PPTX Slide Templates", el("div", { className: "empty-state" }, "No deck templates registered yet."));
    return section("deck-templates", "PPTX Slide Templates", el("div", { className: "slide-grid" }, [
      el("article", { className: "slide dark" }, [
        el("div", {}, [el("div", { className: "eyebrow" }, "Cover"), el("h3", {}, "Briefing Title"), el("p", {}, "Short subtitle for audience and occasion.")]),
        el("div", { className: "slide-footer" }, [el("span", {}, "Plain"), el("span", {}, "01")])
      ]),
      el("article", { className: "slide" }, [
        el("div", {}, [
          el("div", { className: "eyebrow" }, "Summary"),
          el("h3", {}, "Three Key Points"),
          el("div", { className: "deck-card-row" }, [el("div", { className: "deck-card" }, "Point one"), el("div", { className: "deck-card" }, "Point two"), el("div", { className: "deck-card" }, "Point three")])
        ]),
        el("div", { className: "slide-footer" }, [el("span", {}, "Plain"), el("span", {}, "02")])
      ])
    ]));
  }

  function renderReport(content) {
    if (!content.reportFallback) return section("report-blocks", "PDF Report Block", el("div", { className: "empty-state" }, "No PDF report blocks registered yet."));
    return section("report-blocks", "PDF Report Block", el("article", { className: "report-page brand-typeset" }, [
      el("div", { className: "eyebrow" }, content.report.eyebrow),
      el("h1", {}, content.report.title),
      el("div", { className: "report-rule" }),
      el("p", {}, content.report.body),
      content.report.callout ? el("div", { className: "report-callout" }, content.report.callout) : null
    ]));
  }

  function createGuidance(source) {
    const formatList = (value) => value ? value.split("|").join(", ") : "Not specified";
    return el("aside", { className: "selection-guidance" }, [
      el("h3", {}, "Selection Guidance"),
      el("dl", {}, [
        el("dt", {}, "Use When"), el("dd", {}, formatList(source.dataset.useWhen)),
        el("dt", {}, "Placement"), el("dd", {}, source.dataset.placement || "Not specified"),
        el("dt", {}, "Frequency"), el("dd", {}, source.dataset.repeatability || "Not specified"),
        el("dt", {}, "Avoid For"), el("dd", {}, formatList(source.dataset.avoidWhen))
      ])
    ]);
  }

  function attachLightbox(root) {
    const lightbox = el("div", { className: "slide-lightbox", id: "slideLightbox", "aria-hidden": "true" }, [
      el("button", { className: "slide-lightbox-close", type: "button" }, "Close")
    ]);
    document.body.append(lightbox);
    const close = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      lightbox.querySelectorAll(".slide-lightbox-panel").forEach((node) => node.remove());
    };
    root.querySelectorAll(".render-grid .render-card, .slide-grid .slide").forEach((slide) => {
      slide.addEventListener("click", () => {
        close();
        const panel = el("div", { className: "slide-lightbox-panel" });
        panel.append(slide.cloneNode(true));
        if (slide.classList.contains("render-card")) panel.append(createGuidance(slide));
        lightbox.append(panel);
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
      });
    });
    lightbox.querySelector(".slide-lightbox-close").addEventListener("click", close);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
  }

  async function render() {
    const [brand, typography, chips, rawContent] = await Promise.all([
      fetchJson("brand.json", {}),
      fetchJson("components/typography.json", {}),
      fetchJson("components/chips.json", {}),
      fetchJson("preview/styleguide-data.json", {})
    ]);
    const content = mergeContent(rawContent);
    window.BrandPreviewComponents = undefined;
    if (content.componentPreviewScript !== false) {
      await loadOptionalScript(content.componentPreviewScript || "components/html/brand-preview-components.js");
    }
    const components = window.BrandPreviewComponents || {};
    document.documentElement.lang = content.lang || "en";
    document.documentElement.dir = content.dir || "ltr";
    document.body.dataset.brandId = brand.id || "";
    document.title = `${brand.name || "Brand"} Brand Preview`;

    const main = el("main", { className: "page", "data-shared-styleguide": "true", "data-styleguide-sections": SECTION_ORDER.join(",") });
    const switcher = renderBrandSwitcher(brand);
    if (switcher) main.append(switcher);
    main.append(
      renderHero(brand, content),
      renderColors(brand),
      renderAssets(brand, content),
      renderTypeset(typography, content),
      renderChips(chips, typography, content, components),
      renderLists(content),
      renderDataRows(content, components),
      renderCards(content, components),
      await renderDeckTemplates(brand, content),
      renderReport(content)
    );
    document.body.append(main);
    attachLightbox(main);
  }

  render().catch((error) => {
    document.body.append(el("pre", { className: "empty-state" }, `Brand preview failed to render:\n${error.stack || error}`));
  });
})();
