const REPO_URL = "https://github.com/down1982/phobia-safe-gaming-hub";

const state = {
  lang: detectInitialLang(),
  activeCategory: "all",
  search: "",
  categories: [],
  games: [],
  locales: { "en-US": {}, "zh-CN": {} }
};

function detectInitialLang() {
  try {
    const saved = localStorage.getItem("psgh-lang");
    if (saved === "en-US" || saved === "zh-CN") return saved;
  } catch (_) {}
  return (navigator.language || "en").toLowerCase().startsWith("zh") ? "zh-CN" : "en-US";
}

function t(key) {
  const dict = state.locales[state.lang] || {};
  return dict[key] || (state.locales["en-US"] || {})[key] || key;
}

async function fetchJsonWithFallback(relPath) {
  for (const url of [`./${relPath}`, `../${relPath}`]) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch (_) {}
  }
  throw new Error(`Unable to load: ${relPath}`);
}

function categoryIconSvg(iconName, size = 14) {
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

  bar.innerHTML = "";
  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = `cat-chip${state.activeCategory === "all" ? " active" : ""}`;
  allChip.textContent = t("portal.categories.all");
  allChip.addEventListener("click", () => {
    state.activeCategory = "all";
    renderCategories();
    renderGames();
  });
  bar.appendChild(allChip);

  const prevVal = select.value;
  select.innerHTML = "";

  for (const cat of state.categories) {
    const shortCode = cat.shortCode || cat.code;
    const label = isZh ? cat.labelZh : cat.labelEn;

    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `cat-chip${state.activeCategory === cat.code ? " active" : ""}`;
    chip.title = `${cat.code} · ${label}`;
    chip.innerHTML = `${categoryIconSvg(cat.icon, 13)}<span>${escapeHtml(shortCode)} · ${escapeHtml(label)}</span>`;
    chip.addEventListener("click", () => {
      state.activeCategory = cat.code;
      renderCategories();
      renderGames();
    });
    bar.appendChild(chip);

    const opt = document.createElement("option");
    opt.value = cat.code;
    opt.textContent = `${shortCode} — ${label}`;
    select.appendChild(opt);
  }

  if (prevVal && [...select.options].some((o) => o.value === prevVal)) {
    select.value = prevVal;
  }
}

function renderGames() {
  const grid = document.getElementById("gamesGrid");
  const empty = document.getElementById("gamesEmpty");
  const isZh = state.lang === "zh-CN";
  const q = state.search.trim().toLowerCase();

  const filtered = state.games.filter((g) => {
    if (state.activeCategory !== "all" && !(g.categories || []).includes(state.activeCategory)) return false;
    if (q) {
      const hay = `${g.id} ${g.titleEn} ${g.titleZh} ${g.engineShort || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  grid.innerHTML = "";
  empty.hidden = filtered.length > 0;

  const catMap = Object.fromEntries(state.categories.map((c) => [c.code, c]));

  for (const g of filtered) {
    const card = document.createElement("article");
    card.className = "game-card";

    const title = isZh ? g.titleZh : g.titleEn;
    const catTags = (g.categories || [])
      .map((code) => {
        const c = catMap[code];
        const shortCode = c ? (c.shortCode || c.code) : code;
        const icon = c ? categoryIconSvg(c.icon, 13) : "";
        return `<span class="pill">${icon}${escapeHtml(shortCode)}</span>`;
      })
      .join("");

    const modeTags = (g.modes || [])
      .map((m) => `<span class="pill">${escapeHtml(t(`portal.games.mode.${m}`))}</span>`)
      .join("");

    let actions = "";
    if (g.fomodUrl) {
      actions += `<a class="btn btn-primary btn-sm" href="${escapeHtml(g.fomodUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnFomod"))}</a>`;
    }
    if (g.standaloneUrl) {
      actions += `<a class="btn btn-secondary btn-sm" href="${escapeHtml(g.standaloneUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnZip"))}</a>`;
    }
    if (g.repoUrl) {
      actions += `<a class="btn btn-ghost btn-sm" href="${escapeHtml(g.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("portal.games.btnRepo"))}</a>`;
    }

    card.innerHTML = `
      <div class="card-row-top">
        <h2>${escapeHtml(title)}</h2>
        <div class="badges-inline">
          <span class="pill pill-verified">${escapeHtml(t("portal.games.verified"))}${g.version ? ` v${escapeHtml(g.version)}` : ""}</span>
          ${g.engineShort ? `<span class="pill">${escapeHtml(g.engineShort)}</span>` : ""}
        </div>
      </div>
      <div class="card-tags">${catTags}${modeTags}</div>
      <div class="card-actions">${actions}</div>
    `;
    grid.appendChild(card);
  }
}

function openWishDialog(preferredCategory) {
  const dialog = document.getElementById("wishDialog");
  const select = document.getElementById("wishCategory");
  const err = document.getElementById("wishError");
  err.hidden = true;

  if (preferredCategory && preferredCategory !== "all" && [...select.options].some((o) => o.value === preferredCategory)) {
    select.value = preferredCategory;
  }

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
  document.getElementById("wishGame").focus();
}

function closeWishDialog() {
  const dialog = document.getElementById("wishDialog");
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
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

  document.getElementById("openWishBtn").addEventListener("click", () => openWishDialog(state.activeCategory));
  document.getElementById("emptyWishBtn").addEventListener("click", () => openWishDialog(state.activeCategory));
  document.getElementById("closeWishBtn").addEventListener("click", closeWishDialog);
  document.getElementById("cancelWishBtn").addEventListener("click", closeWishDialog);

  const dialog = document.getElementById("wishDialog");
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) closeWishDialog();
  });

  document.getElementById("wishForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const game = document.getElementById("wishGame").value.trim();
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
      `- **Game**: ${game}`,
      `- **Category**: ${category}`,
      notes ? `- **Notes**: ${notes}` : "- **Notes**: (none)"
    ].join("\n");

    const url = `${REPO_URL}/issues/new?template=game_wish.yml&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    document.getElementById("wishForm").reset();
    closeWishDialog();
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
  console.error("Failed to initialize Phobia-Safe Hub:", err);
});
