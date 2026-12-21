const REPO_URL = "https://github.com/down1982/phobia-safe-gaming-hub";

const state = {
  lang: detectInitialLang(),
  activeCategory: "all",
  search: "",
  engine: "all",
  status: "all",
  categories: [],
  games: [],
  locales: { "en-US": {}, "zh-CN": {} }
};

function detectInitialLang() {
  try {
    const saved = localStorage.getItem("psgh-lang");
    if (saved === "en-US" || saved === "zh-CN") return saved;
  } catch (_) {}
  const nav = (navigator.language || "en").toLowerCase();
  return nav.startsWith("zh") ? "zh-CN" : "en-US";
}

function t(key) {
  const dict = state.locales[state.lang] || {};
  return dict[key] || (state.locales["en-US"] || {})[key] || key;
}

async function fetchJsonWithFallback(relPath) {
  const candidates = [`./${relPath}`, `../${relPath}`];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch (_) {}
  }
  throw new Error(`Unable to load resource: ${relPath}`);
}

function categoryIconSvg(iconName, size = 16) {
  switch (iconName) {
    case "wave":
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true"><path d="M3 12c3-5 6 5 9 0s6 5 9 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    case "hex":
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true"><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke="currentColor" stroke-width="2"/></svg>`;
    case "diamond":
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true"><polygon points="12,3 21,12 12,21 3,12" stroke="currentColor" stroke-width="2"/></svg>`;
    case "ring":
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/></svg>`;
    case "grid":
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="2"/><rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="2"/><rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" stroke-width="2"/><rect x="14" y="14" width="6" height="6" rx="1" stroke="currentColor" stroke-width="2"/></svg>`;
    default:
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2"/></svg>`;
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyTranslations() {
  document.documentElement.lang = state.lang === "zh-CN" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  });
}

function renderCategories() {
  const bar = document.getElementById("categoryBar");
  const select = document.getElementById("wishCategory");
  const isZh = state.lang === "zh-CN";

  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = `cat-chip${state.activeCategory === "all" ? " active" : ""}`;
  allChip.textContent = t("portal.categories.all");
  allChip.addEventListener("click", () => {
    state.activeCategory = "all";
    renderCategories();
    renderGames();
  });

  bar.innerHTML = "";
  bar.appendChild(allChip);

  const prevWishVal = select.value;
  select.innerHTML = "";

  for (const cat of state.categories) {
    const label = isZh ? cat.labelZh : cat.labelEn;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `cat-chip${state.activeCategory === cat.code ? " active" : ""}`;
    chip.title = isZh ? cat.summaryZh : cat.summaryEn;
    chip.innerHTML = `${categoryIconSvg(cat.icon, 16)}<span>${escapeHtml(cat.code)} · ${escapeHtml(label)}</span>`;
    chip.addEventListener("click", () => {
      state.activeCategory = cat.code;
      renderCategories();
      renderGames();
    });
    bar.appendChild(chip);

    const opt = document.createElement("option");
    opt.value = cat.code;
    opt.textContent = `${cat.code} — ${label}`;
    select.appendChild(opt);
  }

  if (prevWishVal && [...select.options].some((o) => o.value === prevWishVal)) {
    select.value = prevWishVal;
  }
}

function renderGames() {
  const grid = document.getElementById("gamesGrid");
  const empty = document.getElementById("gamesEmpty");
  const isZh = state.lang === "zh-CN";
  const q = state.search.trim().toLowerCase();

  const filtered = state.games.filter((g) => {
    if (state.activeCategory !== "all" && !(g.categories || []).includes(state.activeCategory)) return false;
    if (state.engine !== "all" && g.engine !== state.engine) return false;
    if (state.status !== "all" && g.status !== state.status) return false;
    if (q) {
      const hay = `${g.id} ${g.titleEn} ${g.titleZh} ${g.summaryEn} ${g.summaryZh}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  grid.innerHTML = "";
  empty.hidden = filtered.length > 0;

  const catMap = Object.fromEntries(state.categories.map((c) => [c.code, c]));

  for (const g of filtered) {
    const card = document.createElement("article");
    card.className = "card game-card";

    const isVerified = g.status === "verified";
    const statusText = isVerified ? t("portal.games.statusVerified") : t("portal.games.statusSeeking");
    const statusClass = isVerified ? "status-verified" : "status-seeking";
    const title = isZh ? g.titleZh : g.titleEn;
    const engineLabel = isZh ? g.engineLabelZh : g.engineLabelEn;
    const summary = isZh ? g.summaryZh : g.summaryEn;

    const catTags = (g.categories || [])
      .map((code) => {
        const c = catMap[code];
        const icon = c ? categoryIconSvg(c.icon, 14) : "";
        return `<span class="tag">${icon}${escapeHtml(code)}</span>`;
      })
      .join("");

    const modeTags = (g.modes || [])
      .map((m) => `<span class="tag">${escapeHtml(t(`portal.games.mode.${m}`))}</span>`)
      .join("");

    let actions = "";
    if (isVerified) {
      if (g.fomodUrl) {
        actions += `<a class="btn btn-primary btn-sm" href="${escapeHtml(g.fomodUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnFomod"))}</a>`;
      }
      if (g.standaloneUrl) {
        actions += `<a class="btn btn-secondary btn-sm" href="${escapeHtml(g.standaloneUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnStandalone"))}</a>`;
      }
      if (g.releaseUrl) {
        actions += `<a class="btn btn-outline btn-sm" href="${escapeHtml(g.releaseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnRelease"))}</a>`;
      }
      if (g.repoUrl) {
        actions += `<a class="btn btn-ghost btn-sm" href="${escapeHtml(g.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnRepo"))}</a>`;
      }
    } else if (g.volunteerIssueUrl) {
      actions += `<a class="btn btn-secondary btn-sm" href="${escapeHtml(g.volunteerIssueUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnVolunteer"))}</a>`;
    }

    card.innerHTML = `
      <div class="game-meta">
        <span class="status-badge ${statusClass}">${escapeHtml(statusText)}${g.version ? ` · v${escapeHtml(g.version)}` : ""}</span>
        <span class="engine-label">${escapeHtml(engineLabel)}</span>
      </div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(summary)}</p>
      <div class="tag-row">${catTags}${modeTags}</div>
      <div class="game-actions">${actions}</div>
    `;

    grid.appendChild(card);
  }
}

function wireEvents() {
  document.getElementById("langToggle").addEventListener("click", () => {
    state.lang = state.lang === "en-US" ? "zh-CN" : "en-US";
    try { localStorage.setItem("psgh-lang", state.lang); } catch (_) {}
    applyTranslations();
    renderCategories();
    renderGames();
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderGames();
  });

  document.getElementById("engineFilter").addEventListener("change", (e) => {
    state.engine = e.target.value;
    renderGames();
  });

  document.getElementById("statusFilter").addEventListener("change", (e) => {
    state.status = e.target.value;
    renderGames();
  });

  document.getElementById("wishForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const game = document.getElementById("wishGame").value.trim();
    const engine = document.getElementById("wishEngine").value;
    const category = document.getElementById("wishCategory").value;
    const notes = document.getElementById("wishNotes").value.trim();
    const err = document.getElementById("wishError");

    if (!game) {
      err.textContent = t("portal.wish.validation");
      err.hidden = false;
      return;
    }
    err.hidden = true;

    const title = `[Game Wish] ${game} (${category})`;
    const body = [
      "### Zero-Contact Game Wish",
      `- **Game Title**: ${game}`,
      `- **Engine**: ${engine}`,
      `- **Abstract Category**: ${category}`,
      notes ? `- **Optional Notes**: ${notes}` : "- **Optional Notes**: (none)"
    ].join("\n");

    const issueUrl = `${REPO_URL}/issues/new?template=game_wish.yml&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
    window.open(issueUrl, "_blank", "noopener,noreferrer");
  });
}

async function init() {
  const [en, zh, catsData, gamesData] = await Promise.all([
    fetchJsonWithFallback("locales/en-US.json"),
    fetchJsonWithFallback("locales/zh-CN.json"),
    fetchJsonWithFallback("catalog/categories.json"),
    fetchJsonWithFallback("catalog/games.json")
  ]);

  state.locales["en-US"] = en;
  state.locales["zh-CN"] = zh;
  state.categories = catsData.categories || [];
  state.games = gamesData.games || [];

  applyTranslations();
  renderCategories();
  renderGames();
  wireEvents();
}

init().catch((err) => {
  console.error("Failed to initialize Phobia-Safe Gaming Hub portal:", err);
});
