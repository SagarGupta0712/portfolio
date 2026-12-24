/* ============================================================================
 * CS & DATA SCIENCE — SCROLLYTELLING MONOGRAPH ENGINE
 * Unified morphing Canvas + Timeline Scrubber + Recruiter Lens + Mini-Lab
 * ============================================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const YEARS = [...new Set(data.projects.map((p) => p.year))].sort((a, b) => a - b);
  const MIN_YEAR = YEARS[0] ?? 2024;
  const MAX_YEAR = YEARS[YEARS.length - 1] ?? 2026;

  const DOMAIN_COLORS = {
    "Data Science & ML": "#1c4ed8",
    "Data Analytics": "#0f766e",
    "Python / Streamlit": "#e04a2b",
    "Web Development": "#6d28d9",
    "C / C++": "#b45309",
    "Languages & Systems": "#111318",
    "Data Science & PyTorch": "#1c4ed8",
    "Data Analytics & Python": "#0f766e",
    "Core CS & C/C++": "#b45309"
  };

  // Recruiter Lens keyword map (aligned to Sagar's target roles & real stack)
  const ROLE_KEYWORDS = {
    "Data Analyst": ["python", "sql", "mysql", "sqlite", "pandas", "polars", "numpy", "excel", "power bi", "tableau", "matplotlib", "eda", "analytics", "dashboard", "z-test", "a/b"],
    "AI / ML Analyst": ["python", "sql", "pandas", "polars", "numpy", "pytorch", "power bi", "tableau", "excel", "eda", "statistics", "bayesian", "calibration", "z-test", "a/b", "gemini", "groq", "llm", "ai", "agent", "dashboard", "analytics"],
    "Data Scientist": ["python", "pytorch", "numpy", "pandas", "polars", "sql", "data science", "bayesian", "calibration", "z-test", "statistics", "eda", "nlp", "ml"],
    "ML / AI Engineer": ["pytorch", "python", "numpy", "gemini", "groq", "llm", "ai", "agent", "whisper", "bayesian", "nlp", "streamlit", "fastapi", "c++"],
    "Python Developer": ["python", "fastapi", "streamlit", "sql", "mysql", "sqlite", "pandas", "polars", "numpy", "pytorch", "api", "postman", "ffmpeg", "git"]
  };

  const state = {
    chapter: 0,
    skillsCategory: "All",
    projectsCategory: "All",
    certsCategory: "All",
    scrubberYear: MAX_YEAR,
    networkFocusSkill: "Python",
    recruiterLens: "All",
    hoveredNodeId: null,
    selectedAlgo: "astar",
    benchOp: "groupby",
    benchRowsIndex: 25
  };

  const CHAPTER_META = [
    { tag: "00 · Overview Constellation", hint: "Scroll to morph · Hover to inspect", caption: "Every dot represents a real skill, project, or credential from data.js" },
    { tag: "01 · Skill Galaxy", hint: "Bubble area = proficiency", caption: "Click a bubble or row to cross-reference its builds" },
    { tag: "02 · Project Timeline", hint: "Click any dot to open dossier", caption: "X = Year · Y = Depth/Benchmark score" },
    { tag: "03 · Skill → Project Links", hint: "Hover to trace architecture", caption: "Two-column bipartite graph built from live project stacks" },
    { tag: "04 · Credentials Ring", hint: "Hover arcs to highlight", caption: "Verified courses folded by specialization" },
    { tag: "05 · Profile & Horizon", hint: "Ready to collaborate", caption: "Use Recruiter Lens in the header to tailor this view" }
  ];

  /* --------------------------------------------------------------------------
     THEME PALETTE (Warm Paper ↔ Matte Editorial Slate)
     -------------------------------------------------------------------------- */
  function isDarkTheme() {
    return document.documentElement.dataset.theme === "dark";
  }

  function getPalette() {
    if (isDarkTheme()) {
      return {
        ink: "#eceae3",
        ink2: "#a5aab5",
        ink3: "#777e8d",
        surface: "#181b21",
        cobalt: "#6096ff",
        coral: "#f26c4f",
        grid: "rgba(236, 234, 227, 0.085)",
        hairline: "rgba(236, 234, 227, 0.075)",
        baseline: "rgba(236, 234, 227, 0.28)",
        nodeStroke: "#181b21",
        rocFill: "rgba(96, 150, 255, 0.14)",
        scrubLine: "rgba(96, 150, 255, 0.45)",
        futureLabel: "#454c5a"
      };
    }
    return {
      ink: "#17181c",
      ink2: "#4c505a",
      ink3: "#767a84",
      surface: "#f8f6f0",
      cobalt: "#1c4ed8",
      coral: "#d94a2b",
      grid: "rgba(23, 24, 28, 0.09)",
      hairline: "rgba(23, 24, 28, 0.07)",
      baseline: "rgba(23, 24, 28, 0.28)",
      nodeStroke: "#f8f6f0",
      rocFill: "rgba(28, 78, 216, 0.09)",
      scrubLine: "rgba(28, 78, 216, 0.35)",
      futureLabel: "#b0b6c2"
    };
  }

  function toggleTheme() {
    const next = isDarkTheme() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("cs_monograph_theme", next);
    } catch {
      // ignore storage errors
    }
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.setAttribute("aria-label", next === "dark" ? "Switch to Warm Paper theme" : "Switch to Matte Slate dark theme");
    if (thSlider) updateThresholdExplorer(thSlider.value);
  }

  document.getElementById("themeToggleBtn")?.addEventListener("click", toggleTheme);

  /* --------------------------------------------------------------------------
     HELPERS
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || "#111318").replace("#", "");
    const n = parseInt(clean, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function matchesLens(itemType, item) {
    if (state.recruiterLens === "All") return true;
    const kw = ROLE_KEYWORDS[state.recruiterLens] || [];
    if (!kw.length) return true;

    if (itemType === "skill") {
      const hay = `${item.name} ${item.category} ${item.note}`.toLowerCase();
      return kw.some((k) => hay.includes(k));
    }
    if (itemType === "project") {
      const hay = `${item.title} ${item.category} ${item.stack.join(" ")} ${item.summary}`.toLowerCase();
      return kw.some((k) => hay.includes(k));
    }
    if (itemType === "cert") {
      const hay = `${item.title} ${item.category} ${item.skills.join(" ")}`.toLowerCase();
      return kw.some((k) => hay.includes(k));
    }
    return true;
  }

  function countSkillProjects(skillName) {
    const t = skillName.toLowerCase();
    return data.projects.filter((p) => p.stack.some((s) => s.toLowerCase() === t)).length;
  }

  /* --------------------------------------------------------------------------
     1. HYDRATE CONTENT FROM data.js
     -------------------------------------------------------------------------- */
  function hydrateStatic() {
    const p = data.profile;
    document.getElementById("brandMonogram").textContent = p.monogram || "CS";
    document.getElementById("brandName").textContent =
      p.name === "Your Name" ? "Monograph" : p.name;
    document.getElementById("footerBrand").textContent =
      p.name === "Your Name" ? "CS & Data Science Monograph" : `${p.name} — Monograph`;
    document.getElementById("heroTagline").textContent = p.tagline;
    document.getElementById("heroBio").textContent = p.bio;

    document.getElementById("heroStats").innerHTML = `
      <div class="hero-stat-item">
        <span class="hero-stat-num">${data.skills.items.length}</span>
        <span class="hero-stat-lbl">Core Tools</span>
      </div>
      <div class="hero-stat-item">
        <span class="hero-stat-num">${data.projects.length}</span>
        <span class="hero-stat-lbl">Builds Mapped</span>
      </div>
      <div class="hero-stat-item">
        <span class="hero-stat-num">${data.certificates.length}</span>
        <span class="hero-stat-lbl">Credentials</span>
      </div>
    `;

    // Role chips + Recruiter Lens select (include ML / AI Engineer even if not listed in data.js)
    const lensRoles = [...new Set([...p.targetRoles, "ML / AI Engineer"])];
    const lensSelect = document.getElementById("recruiterLensSelect");
    lensSelect.innerHTML =
      `<option value="All">Lens: All Roles</option>` +
      lensRoles
        .map((r) => `<option value="${escapeHtml(r)}">Lens: ${escapeHtml(r)}</option>`)
        .join("");

    document.getElementById("roleChips").innerHTML = lensRoles
      .map(
        (r) =>
          `<button type="button" class="role-chip" data-role-pick="${escapeHtml(r)}">${escapeHtml(r)}</button>`
      )
      .join("");

    document.querySelectorAll("[data-role-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = state.recruiterLens === btn.dataset.rolePick ? "All" : btn.dataset.rolePick;
        setRecruiterLens(next);
      });
    });

    // Scrubber bounds from actual data years
    const scrubber = document.getElementById("yearScrubber");
    scrubber.min = String(MIN_YEAR);
    scrubber.max = String(MAX_YEAR);
    scrubber.value = String(MAX_YEAR);
    document.getElementById("scrubberTicks").innerHTML = YEARS.map(
      (y) => `<span>${y}</span>`
    ).join("");

    // Profile chapter
    document.getElementById("profileFullName").textContent = p.name;
    document.getElementById("profileTitle").textContent = `${p.title} · ${p.location}`;
    document.getElementById("profileEmailDisplay").textContent = p.email;
    document.getElementById("profileGithub").href = p.github;
    document.getElementById("profileLinkedin").href = p.linkedin;
    document.getElementById("profileResume").href = p.resumeUrl;
    const dlBtn = document.getElementById("profileResumeDownload");
    if (dlBtn) dlBtn.href = p.resumeUrl;

    document.getElementById("educationList").innerHTML = p.education
      .map(
        (ed) => `
        <div>
          <h3 class="edu-degree">${escapeHtml(ed.degree)}</h3>
          <div class="edu-meta">${escapeHtml(ed.institution)} &middot; ${escapeHtml(ed.period)} &middot; ${escapeHtml(ed.gpa)}</div>
          <div class="tag-row">
            ${ed.coursework.map((c) => `<span class="tag-pill">${escapeHtml(c)}</span>`).join("")}
          </div>
        </div>`
      )
      .join("");

    document.getElementById("profileHighlights").innerHTML = p.statsHighlights
      .map(
        (h) => `
        <div class="meta-tile">
          <span class="meta-tile-label">${escapeHtml(h.label)}</span>
          <span class="meta-tile-val">${escapeHtml(h.value)}</span>
        </div>`
      )
      .join("");

    // Stage progress dots
    document.getElementById("stageDots").innerHTML = CHAPTER_META.map(
      (c, idx) =>
        `<button type="button" class="stage-dot-btn ${idx === 0 ? "active" : ""}" data-jump-chapter="${idx}" aria-label="Jump to ${escapeHtml(c.tag)}"></button>`
    ).join("");

    const chapterAnchors = ["#intro", "#skills", "#timeline", "#network", "#certificates", "#contact"];
    document.querySelectorAll("[data-jump-chapter]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = document.querySelector(chapterAnchors[Number(dot.dataset.jumpChapter)]);
        if (target) target.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
      });
    });

    document.getElementById("printSummaryMeta").textContent =
      `${p.name} — ${p.title} · ${p.email} · ${p.github}`;
  }

  /* --------------------------------------------------------------------------
     2. RENDER STORY LISTS & INTERACTIVE FILTERS
     -------------------------------------------------------------------------- */
  function renderSkillsChapter() {
    const cats = ["All", ...new Set(data.skills.items.map((s) => s.category))];
    document.getElementById("skillsFilterBar").innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="filter-chip ${state.skillsCategory === c ? "active" : ""}" data-sc="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    document.querySelectorAll("[data-sc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.skillsCategory = btn.dataset.sc;
        renderSkillsChapter();
        computeNodeTargets();
      });
    });

    const filtered =
      state.skillsCategory === "All"
        ? data.skills.items
        : data.skills.items.filter((s) => s.category === state.skillsCategory);

    document.getElementById("skillsList").innerHTML = filtered
      .map((s) => {
        const used = countSkillProjects(s.name);
        const dim = !matchesLens("skill", s);
        return `
        <div class="skill-row ${dim ? "is-dimmed" : ""}" data-node-link="skill:${escapeHtml(s.name)}">
          <div class="skill-row-top">
            <div>
              <span class="skill-name">${escapeHtml(s.name)}</span>
              <span class="skill-cat-tag">${escapeHtml(s.category)}</span>
            </div>
            <span class="skill-pct">${s.proficiency}%</span>
          </div>
          <div class="skill-meter">
            <div class="skill-meter-fill" style="width:${s.proficiency}%"></div>
          </div>
          <div class="skill-note-line">
            <span>${escapeHtml(s.note)}</span>
            <span class="mono-muted">${used} build${used === 1 ? "" : "s"}</span>
          </div>
        </div>`;
      })
      .join("");

    bindRowHoverToCanvas(document.getElementById("skillsList"), ".skill-row");
  }

  function renderTimelineChapter() {
    const cats = ["All", ...new Set(data.projects.map((p) => p.category))];
    document.getElementById("projectsFilterBar").innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="filter-chip ${state.projectsCategory === c ? "active" : ""}" data-pc="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    document.querySelectorAll("[data-pc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.projectsCategory = btn.dataset.pc;
        renderTimelineChapter();
        computeNodeTargets();
      });
    });

    document.getElementById("scrubberReadout").textContent =
      state.scrubberYear === MAX_YEAR ? `All through ${MAX_YEAR}` : `Built by ${state.scrubberYear}`;

    const list = [...data.projects]
      .filter((p) => state.projectsCategory === "All" || p.category === state.projectsCategory)
      .sort((a, b) => b.year - a.year || b.score - a.score);

    document.getElementById("projectStoryList").innerHTML = list
      .map((p) => {
        const isFuture = p.year > state.scrubberYear;
        const dimLens = !matchesLens("project", p);
        return `
        <button type="button" class="proj-item ${isFuture ? "is-future" : ""} ${dimLens ? "is-dimmed" : ""}"
          data-open-proj="${escapeHtml(p.id)}" data-node-link="proj:${escapeHtml(p.id)}">
          <div class="proj-item-top">
            <span class="proj-item-title">${escapeHtml(p.title)}</span>
            <span class="proj-item-score">${p.score} pts</span>
          </div>
          <div class="proj-item-meta">
            <span>${p.year} &middot; ${escapeHtml(p.category)} &middot; ${escapeHtml(p.metricLabel)}</span>
            <span>Open dossier &rarr;</span>
          </div>
        </button>`;
      })
      .join("");

    document.querySelectorAll("[data-open-proj]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectDrawer(btn.dataset.openProj));
    });
    bindRowHoverToCanvas(document.getElementById("projectStoryList"), ".proj-item");
  }

  function renderNetworkChapter() {
    const coreSkills = [...data.skills.items]
      .sort((a, b) => b.proficiency - a.proficiency)
      .slice(0, 9);

    document.getElementById("networkFocusBar").innerHTML = coreSkills
      .map(
        (s) =>
          `<button type="button" class="filter-chip ${state.networkFocusSkill === s.name ? "active" : ""}" data-nf="${escapeHtml(s.name)}">${escapeHtml(s.name)}</button>`
      )
      .join("");

    document.querySelectorAll("[data-nf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.networkFocusSkill = btn.dataset.nf;
        renderNetworkChapter();
      });
    });

    const linkedProjects = data.projects.filter((p) =>
      p.stack.some((st) => st.toLowerCase() === state.networkFocusSkill.toLowerCase())
    );
    const linkedCerts = data.certificates.filter((c) =>
      c.skills.some((st) => st.toLowerCase() === state.networkFocusSkill.toLowerCase())
    );

    document.getElementById("connectionSummary").innerHTML = `
      <h3 class="conn-heading">${escapeHtml(state.networkFocusSkill)}</h3>
      <p class="conn-sub">Powers <strong>${linkedProjects.length}</strong> project${linkedProjects.length === 1 ? "" : "s"} and appears in <strong>${linkedCerts.length}</strong> certificate${linkedCerts.length === 1 ? "" : "s"}.</p>
      <div class="conn-list">
        ${linkedProjects
          .map(
            (p) => `
          <button type="button" class="conn-link-item" data-conn-proj="${escapeHtml(p.id)}">
            <span>${escapeHtml(p.shortLabel || p.title)}</span>
            <span class="mono-muted">${escapeHtml(p.metricLabel)} &rarr;</span>
          </button>`
          )
          .join("") || `<span class="mono-muted">No projects currently tag this skill.</span>`}
      </div>
    `;

    document.querySelectorAll("[data-conn-proj]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectDrawer(btn.dataset.connProj));
    });
  }

  function renderCertsChapter() {
    const cats = ["All", ...new Set(data.certificates.map((c) => c.category))];
    document.getElementById("certsFilterBar").innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="filter-chip ${state.certsCategory === c ? "active" : ""}" data-cc="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    document.querySelectorAll("[data-cc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.certsCategory = btn.dataset.cc;
        renderCertsChapter();
        computeNodeTargets();
      });
    });

    const filtered =
      state.certsCategory === "All"
        ? data.certificates
        : data.certificates.filter((c) => c.category === state.certsCategory);

    document.getElementById("certsList").innerHTML = filtered
      .map((c) => {
        const dim = !matchesLens("cert", c);
        return `
        <div class="cert-row ${dim ? "is-dimmed" : ""}" data-node-link="cert:${escapeHtml(c.id)}">
          <div>
            <h3 class="cert-title">${escapeHtml(c.title)}</h3>
            <div class="cert-meta">${escapeHtml(c.issuer)} &middot; ${escapeHtml(c.category)}</div>
          </div>
          <div class="cert-right">
            <span class="cert-year">${escapeHtml(c.date)}</span>
            ${c.verifyUrl && c.verifyUrl !== "#"
              ? `<a class="cert-link" href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.credentialId)} &nearr;</a>`
              : `<span class="cert-link" style="cursor:default;text-decoration:none;opacity:0.75">${escapeHtml(c.credentialId)}</span>`}
          </div>
        </div>`;
      })
      .join("");

    bindRowHoverToCanvas(document.getElementById("certsList"), ".cert-row");
  }

  function bindRowHoverToCanvas(container, selector) {
    if (!container) return;
    container.querySelectorAll(selector).forEach((row) => {
      const id = row.dataset.nodeLink;
      row.addEventListener("mouseenter", () => {
        state.hoveredNodeId = id;
        row.classList.add("is-hovered");
      });
      row.addEventListener("mouseleave", () => {
        if (state.hoveredNodeId === id) state.hoveredNodeId = null;
        row.classList.remove("is-hovered");
      });
    });
  }

  /* --------------------------------------------------------------------------
     3. RECRUITER LENS & TIMELINE SCRUBBER CONTROLS
     -------------------------------------------------------------------------- */
  function setRecruiterLens(role) {
    state.recruiterLens = role;
    document.getElementById("recruiterLensSelect").value = role;
    document.querySelector(".lens-wrap").classList.toggle("is-active", role !== "All");

    document.querySelectorAll("[data-role-pick]").forEach((btn) => {
      btn.classList.toggle("is-lens", btn.dataset.rolePick === role);
    });

    const banner = document.getElementById("lensBanner");
    if (role === "All") {
      banner.hidden = true;
    } else {
      const pCount = data.projects.filter((p) => matchesLens("project", p)).length;
      const sCount = data.skills.items.filter((s) => matchesLens("skill", s)).length;
      document.getElementById("lensBannerText").textContent =
        `Recruiter Lens: ${role} — highlighting ${sCount} skills & ${pCount} matching projects.`;
      banner.hidden = false;
    }

    renderSkillsChapter();
    renderTimelineChapter();
    renderCertsChapter();
    computeNodeTargets();
  }

  document.getElementById("recruiterLensSelect").addEventListener("change", (e) => {
    setRecruiterLens(e.target.value);
  });
  document.getElementById("lensClearBtn").addEventListener("click", () => setRecruiterLens("All"));
  document.getElementById("lensPrintBtn").addEventListener("click", () => window.print());
  document.getElementById("printBriefBtn").addEventListener("click", () => window.print());

  document.getElementById("yearScrubber").addEventListener("input", (e) => {
    state.scrubberYear = Number(e.target.value);
    renderTimelineChapter();
    computeNodeTargets();
  });

  /* --------------------------------------------------------------------------
     4. UNIFIED MORPHING MONOGRAPH CANVAS ENGINE
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById("morphCanvas");
  const canvasWrap = document.getElementById("stageCanvasWrap");
  const ctx = canvas.getContext("2d");
  const tooltipEl = document.getElementById("stageTooltip");

  let W = 640;
  let H = 520;
  let animTime = 0;

  // Persistent visual entities — the SAME nodes fly between every chapter layout!
  const nodes = [];

  data.skills.items.forEach((s, i) => {
    nodes.push({
      id: `skill:${s.name}`,
      kind: "skill",
      raw: s,
      label: s.name,
      color: DOMAIN_COLORS[s.category] || "#1c4ed8",
      index: i,
      x: 320, y: 260, r: 8, alpha: 1,
      tx: 320, ty: 260, tr: 8, tAlpha: 1,
      phase: i * 0.7
    });
  });

  data.projects.forEach((p, i) => {
    nodes.push({
      id: `proj:${p.id}`,
      kind: "project",
      raw: p,
      label: p.shortLabel || p.title,
      color: DOMAIN_COLORS[p.category] || "#e04a2b",
      index: i,
      x: 320, y: 260, r: 7, alpha: 1,
      tx: 320, ty: 260, tr: 7, tAlpha: 1,
      phase: i * 0.9 + 1.3
    });
  });

  data.certificates.forEach((c, i) => {
    nodes.push({
      id: `cert:${c.id}`,
      kind: "cert",
      raw: c,
      label: c.title.replace(" (Placeholder)", ""),
      color: DOMAIN_COLORS[c.category] || "#0f766e",
      index: i,
      x: 320, y: 260, r: 6, alpha: 1,
      tx: 320, ty: 260, tr: 6, tAlpha: 1,
      phase: i * 1.1 + 2.4
    });
  });

  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeNodeTargets(true);
  }

  function computeNodeTargets(snap = false) {
    const cx = W / 2;
    const cy = H / 2;
    const minDim = Math.min(W, H);
    const ch = state.chapter;

    const skills = nodes.filter((n) => n.kind === "skill");
    const projects = nodes.filter((n) => n.kind === "project");
    const certs = nodes.filter((n) => n.kind === "cert");

    if (ch === 0) {
      // Chapter 0: Organic constellation around the center name
      const isCompact = W < 460;
      nodes.forEach((n, i) => {
        const ring = isCompact
          ? (n.kind === "skill" ? minDim * 0.36 : n.kind === "project" ? minDim * 0.43 : minDim * 0.47)
          : (n.kind === "skill" ? minDim * 0.28 : n.kind === "project" ? minDim * 0.38 : minDim * 0.44);
        const total = n.kind === "skill" ? skills.length : n.kind === "project" ? projects.length : certs.length;
        const angle = (n.index / total) * Math.PI * 2 + (n.kind === "project" ? 0.35 : n.kind === "cert" ? -0.45 : 0);
        const lensMatch = matchesLens(n.kind, n.raw);
        const maxRx = W / 2 - 14;
        const maxRy = H / 2 - 14;
        const rx = Math.min(maxRx, ring * (isCompact ? 1.55 : (W > H ? 1.15 : 1)));
        const ry = Math.min(maxRy, ring * (isCompact ? 0.96 : 0.88));
        n.tx = cx + Math.cos(angle) * rx;
        n.ty = cy + Math.sin(angle) * ry;
        n.tr = isCompact
          ? (n.kind === "skill" ? 5 : n.kind === "project" ? 4.2 : 3)
          : (n.kind === "skill" ? 9 : n.kind === "project" ? 7.5 : 5.5);
        n.tAlpha = lensMatch ? (n.kind === "skill" ? 0.92 : n.kind === "project" ? 0.8 : 0.55) : 0.14;
      });
    } else if (ch === 1) {
      // Chapter 1: Skills Galaxy (bubble size = proficiency)
      const activeSkills = skills.filter(
        (n) => state.skillsCategory === "All" || n.raw.category === state.skillsCategory
      );
      const count = Math.max(1, activeSkills.length);
      const radiusBase = Math.min(W, H) * 0.30;

      skills.forEach((n) => {
        const activeIdx = activeSkills.indexOf(n);
        if (activeIdx === -1) {
          n.tx = cx + Math.cos(n.phase) * minDim * 0.45;
          n.ty = cy + Math.sin(n.phase) * minDim * 0.4;
          n.tr = 3;
          n.tAlpha = 0.08;
        } else if (count === 1) {
          n.tx = cx;
          n.ty = cy;
          n.tr = 38;
          n.tAlpha = matchesLens("skill", n.raw) ? 1 : 0.2;
        } else {
          const angle = (activeIdx / count) * Math.PI * 2 - Math.PI / 2;
          const dist = activeIdx === 0 && count > 6 ? 0 : radiusBase * (0.85 + (activeIdx % 2) * 0.2);
          n.tx = cx + Math.cos(angle) * dist * (W > H * 1.15 ? 1.16 : 1);
          n.ty = cy + Math.sin(angle) * dist * 0.88;
          const rawR = 11 + ((n.raw.proficiency - 60) / 40) * 19;
          n.tr = W < 460 ? Math.max(5.5, rawR * 0.52) : rawR;
          n.tAlpha = matchesLens("skill", n.raw) ? 0.96 : 0.18;
        }
      });

      projects.forEach((n) => {
        const angle = (n.index / projects.length) * Math.PI * 2;
        n.tx = cx + Math.cos(angle) * minDim * 0.44;
        n.ty = cy + Math.sin(angle) * minDim * 0.41;
        n.tr = 3.5;
        n.tAlpha = 0.14;
      });
      certs.forEach((n) => {
        n.tx = cx + Math.cos(n.phase * 1.4) * minDim * 0.46;
        n.ty = cy + Math.sin(n.phase * 1.4) * minDim * 0.42;
        n.tr = 2.5;
        n.tAlpha = 0.08;
      });
    } else if (ch === 2) {
      // Chapter 2: Chronological Project Timeline (X=Year, Y=Score)
      const padL = 56, padR = 46, padT = 46, padB = 64;
      const plotW = Math.max(120, W - padL - padR);
      const plotH = Math.max(120, H - padT - padB);
      const yearSpan = Math.max(1, MAX_YEAR - MIN_YEAR);

      // Group projects by year to spread dots horizontally cleanly
      const byYear = {};
      projects.forEach((n) => {
        byYear[n.raw.year] = byYear[n.raw.year] || [];
        byYear[n.raw.year].push(n);
      });

      projects.forEach((n) => {
        const group = byYear[n.raw.year];
        const pos = group.indexOf(n);
        const offset = (pos - (group.length - 1) / 2) * Math.min(28, plotW * 0.055);
        const xNorm = (n.raw.year - MIN_YEAR) / yearSpan;
        const yNorm = Math.max(0, Math.min(1, (n.raw.score - 70) / 30));

        const matchesCat = state.projectsCategory === "All" || n.raw.category === state.projectsCategory;
        const inTime = n.raw.year <= state.scrubberYear;
        const inLens = matchesLens("project", n.raw);

        n.tx = Math.max(padL + 10, Math.min(W - padR - 10, padL + xNorm * plotW + offset));
        n.ty = padT + (1 - yNorm) * plotH;
        n.tr = matchesCat && inTime ? 10 + (n.raw.score - 75) * 0.25 : 6;
        n.tAlpha = !matchesCat ? 0.1 : !inTime ? 0.18 : inLens ? 0.95 : 0.22;
      });

      skills.forEach((n) => {
        n.tx = padL + (n.index / Math.max(1, skills.length - 1)) * plotW;
        n.ty = H - 22;
        n.tr = 2.5;
        n.tAlpha = 0.08;
      });
      certs.forEach((n) => {
        n.tx = W - 18;
        n.ty = padT + (n.index / certs.length) * plotH;
        n.tr = 2.5;
        n.tAlpha = 0.08;
      });
    } else if (ch === 3) {
      // Chapter 3: Two-Column Bipartite Skill -> Project Flow
      const topSkills = [...skills]
        .sort((a, b) => b.raw.proficiency - a.raw.proficiency)
        .slice(0, 9);
      const padY = W < 460 ? 22 : 44;
      const usableH = Math.max(110, H - padY * 2 - 8);
      const leftX = W < 460 ? Math.max(66, W * 0.24) : Math.max(106, W * 0.22);
      const rightX = W < 460 ? Math.min(W - 86, W * 0.72) : Math.min(W - 148, W * 0.72);

      skills.forEach((n) => {
        const idx = topSkills.indexOf(n);
        if (idx === -1) {
          n.tx = leftX - 40;
          n.ty = cy;
          n.tr = 2;
          n.tAlpha = 0;
        } else {
          n.tx = leftX;
          n.ty = padY + (idx / Math.max(1, topSkills.length - 1)) * usableH;
          const isFocus = n.raw.name.toLowerCase() === state.networkFocusSkill.toLowerCase();
          n.tr = isFocus ? 9.5 : 6.5;
          n.tAlpha = isFocus ? 1 : 0.65;
        }
      });

      projects.forEach((n) => {
        const linked = n.raw.stack.some(
          (st) => st.toLowerCase() === state.networkFocusSkill.toLowerCase()
        );
        n.tx = rightX;
        n.ty = padY + (n.index / Math.max(1, projects.length - 1)) * usableH;
        n.tr = linked ? 8.5 : 5.5;
        n.tAlpha = linked ? 1 : 0.26;
      });

      certs.forEach((n) => {
        n.tx = cx;
        n.ty = H + 20;
        n.tr = 2;
        n.tAlpha = 0;
      });
    } else if (ch === 4) {
      // Chapter 4: Certificates folded onto a radial ring
      const ringR = Math.min(W, H) * 0.31;
      certs.forEach((n) => {
        const angle = (n.index / certs.length) * Math.PI * 2 - Math.PI / 2;
        const activeCat = state.certsCategory === "All" || n.raw.category === state.certsCategory;
        const lensMatch = matchesLens("cert", n.raw);
        n.tx = cx + Math.cos(angle) * ringR;
        n.ty = cy + Math.sin(angle) * ringR;
        n.tr = activeCat ? 10 : 5;
        n.tAlpha = activeCat ? (lensMatch ? 0.96 : 0.22) : 0.14;
      });

      skills.forEach((n) => {
        const a = (n.index / skills.length) * Math.PI * 2;
        n.tx = cx + Math.cos(a) * (ringR + 36);
        n.ty = cy + Math.sin(a) * (ringR + 36);
        n.tr = 2.5;
        n.tAlpha = 0.08;
      });
      projects.forEach((n) => {
        const a = (n.index / projects.length) * Math.PI * 2 + 0.2;
        n.tx = cx + Math.cos(a) * (ringR - 36);
        n.ty = cy + Math.sin(a) * (ringR - 36);
        n.tr = 2.5;
        n.tAlpha = 0.08;
      });
    } else {
      // Chapter 5: Calm minimalist horizon orbit
      const spreadX = Math.min(W * 0.82, 520);
      const baseY = cy + 68;
      nodes.forEach((n, i) => {
        n.tx = cx - spreadX / 2 + (i / Math.max(1, nodes.length - 1)) * spreadX;
        n.ty = baseY + Math.sin(i * 0.7) * 18;
        n.tr = n.kind === "project" ? 4.5 : 3.5;
        n.tAlpha = matchesLens(n.kind, n.raw) ? 0.38 : 0.1;
      });
    }

    if (snap) {
      nodes.forEach((n) => {
        n.x = n.tx;
        n.y = n.ty;
        n.r = n.tr;
        n.alpha = n.tAlpha;
      });
    }

    updateStageChrome();
  }

  function updateStageChrome() {
    const meta = CHAPTER_META[state.chapter] || CHAPTER_META[0];
    document.getElementById("stageChapterTag").textContent = meta.tag;
    document.getElementById("stageHint").textContent = meta.hint;
    document.getElementById("stageCaption").textContent = meta.caption;

    let leftMetric = "";
    if (state.chapter === 1) {
      const n = data.skills.items.filter((s) => state.skillsCategory === "All" || s.category === state.skillsCategory).length;
      leftMetric = `${n} tools visible`;
    } else if (state.chapter === 2) {
      const n = data.projects.filter((p) => p.year <= state.scrubberYear && (state.projectsCategory === "All" || p.category === state.projectsCategory)).length;
      leftMetric = `${n} / ${data.projects.length} builds through ${state.scrubberYear}`;
    } else if (state.chapter === 3) {
      const n = data.projects.filter((p) => p.stack.some((st) => st.toLowerCase() === state.networkFocusSkill.toLowerCase())).length;
      leftMetric = `${state.networkFocusSkill} → ${n} build${n === 1 ? "" : "s"}`;
    } else if (state.chapter === 4) {
      const n = data.certificates.filter((c) => state.certsCategory === "All" || c.category === state.certsCategory).length;
      leftMetric = `${n} credentials`;
    } else {
      leftMetric = `${data.skills.items.length} tools · ${data.projects.length} builds · ${data.certificates.length} creds`;
    }
    document.getElementById("stageMetricLeft").textContent = leftMetric;

    document.querySelectorAll(".stage-dot-btn").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === state.chapter);
    });

    document.querySelectorAll(".chap-link[data-nav-chapter]").forEach((link) => {
      link.classList.toggle("active", Number(link.dataset.navChapter) === state.chapter);
    });

    document.querySelectorAll(".chapter").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.chapter) === state.chapter);
    });
  }

  function drawStageFrame() {
    animTime += 0.018;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const minDim = Math.min(W, H);
    const ch = state.chapter;
    const lerp = REDUCED_MOTION ? 1 : 0.11;

    // Interpolate all nodes smoothly
    nodes.forEach((n) => {
      const drift = REDUCED_MOTION ? 0 : ch === 0 || ch === 5 ? Math.sin(animTime * 0.9 + n.phase) * 3 : Math.sin(animTime * 0.8 + n.phase) * 1.1;
      n.x += (n.tx - n.x) * lerp;
      n.y += (n.ty + drift - n.y) * lerp;
      n.r += (n.tr - n.r) * lerp;
      n.alpha += (n.tAlpha - n.alpha) * lerp;
    });

    const pal = getPalette();

    // CHAPTER-SPECIFIC BACKDROP GUIDES
    if (ch === 0) {
      // Hairline constellation rings + center monogram
      const isCompact0 = W < 460;
      ctx.save();
      ctx.strokeStyle = pal.hairline;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 6]);
      const ringBases = isCompact0 ? [minDim * 0.36, minDim * 0.43] : [minDim * 0.28, minDim * 0.38];
      ringBases.forEach((r) => {
        const rx = Math.min(W / 2 - 14, r * (isCompact0 ? 1.55 : (W > H ? 1.15 : 1)));
        const ry = Math.min(H / 2 - 14, r * (isCompact0 ? 0.96 : 0.88));
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Connect nearby nodes subtly
      const skills = nodes.filter((n) => n.kind === "skill");
      const projects = nodes.filter((n) => n.kind === "project");
      skills.forEach((sn) => {
        projects.forEach((pn) => {
          if (pn.raw.stack.some((st) => st.toLowerCase() === sn.raw.name.toLowerCase())) {
            const hl = state.hoveredNodeId === sn.id || state.hoveredNodeId === pn.id;
            ctx.beginPath();
            ctx.moveTo(sn.x, sn.y);
            ctx.lineTo(pn.x, pn.y);
            ctx.strokeStyle = hl ? pal.cobalt : pal.hairline;
            ctx.lineWidth = hl ? 1.4 : 0.7;
            ctx.stroke();
          }
        });
      });

      // Soft halo behind name so connecting hairlines never cut across letters
      const titleText = data.profile.name === "Your Name" ? "CS Index" : data.profile.name;
      const titleSize = isCompact0 ? 19 : 28;
      const subSize = isCompact0 ? 8.5 : 10;
      const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, isCompact0 ? 78 : 112);
      bgGrad.addColorStop(0, pal.surface);
      bgGrad.addColorStop(0.72, hexToRgba(pal.surface, 0.9));
      bgGrad.addColorStop(1, hexToRgba(pal.surface, 0));
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, isCompact0 ? 84 : 122, isCompact0 ? 34 : 52, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.ink;
      ctx.font = `500 ${titleSize}px "Newsreader", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(titleText, cx, cy - (isCompact0 ? 7 : 6));
      ctx.fillStyle = pal.ink3;
      ctx.font = `500 ${subSize}px "JetBrains Mono", monospace`;
      ctx.fillText("LIVE PORTFOLIO DATA", cx, cy + (isCompact0 ? 12 : 20));
      ctx.restore();
    } else if (ch === 2) {
      // Timeline Axes
      const padL = 56, padR = 46, padT = 46, padB = 64;
      const plotW = Math.max(120, W - padL - padR);
      const plotH = Math.max(120, H - padT - padB);
      const yearSpan = Math.max(1, MAX_YEAR - MIN_YEAR);

      ctx.save();
      ctx.font = `500 10px "JetBrains Mono", monospace`;
      ctx.fillStyle = pal.ink3;
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;

      // Y gridlines
      [70, 80, 90, 100].forEach((val) => {
        const y = padT + (1 - (val - 70) / 30) * plotH;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(W - padR, y);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(String(val), padL - 10, y);
      });

      // X year labels + active scrubber marker line
      YEARS.forEach((yr) => {
        const x = padL + ((yr - MIN_YEAR) / yearSpan) * plotW;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = yr <= state.scrubberYear ? pal.ink : pal.futureLabel;
        ctx.fillText(String(yr), x, padT + plotH + 14);
      });

      const scrubX = padL + ((state.scrubberYear - MIN_YEAR) / yearSpan) * plotW;
      ctx.strokeStyle = pal.scrubLine;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(scrubX, padT - 10);
      ctx.lineTo(scrubX, padT + plotH + 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (ch === 3) {
      // Bipartite Flow Ribbons
      const skills = nodes.filter((n) => n.kind === "skill" && n.tAlpha > 0.1);
      const projects = nodes.filter((n) => n.kind === "project");

      ctx.save();
      skills.forEach((sn) => {
        const isFocus = sn.raw.name.toLowerCase() === state.networkFocusSkill.toLowerCase();
        projects.forEach((pn) => {
          const linked = pn.raw.stack.some(
            (st) => st.toLowerCase() === sn.raw.name.toLowerCase()
          );
          if (!linked) return;
          const midX = (sn.x + pn.x) / 2;
          ctx.beginPath();
          ctx.moveTo(sn.x, sn.y);
          ctx.bezierCurveTo(midX, sn.y, midX, pn.y, pn.x, pn.y);
          ctx.strokeStyle = isFocus ? pal.cobalt : pal.grid;
          ctx.lineWidth = isFocus ? 2.1 : 0.85;
          ctx.globalAlpha = isFocus ? 0.88 : 0.65;
          ctx.stroke();
        });
      });
      ctx.restore();
    } else if (ch === 4) {
      // Certificate Ring Arc Segments
      const isCompact4 = W < 460;
      const ringR = Math.min(W, H) * 0.31;
      const cats = [...new Set(data.certificates.map((c) => c.category))];
      let startAngle = -Math.PI / 2;

      ctx.save();
      cats.forEach((cat) => {
        const count = data.certificates.filter((c) => c.category === cat).length;
        const sweep = (count / data.certificates.length) * Math.PI * 2;
        const active = state.certsCategory === "All" || state.certsCategory === cat;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, startAngle + 0.04, startAngle + sweep - 0.04);
        ctx.strokeStyle = hexToRgba(DOMAIN_COLORS[cat] || pal.cobalt, active ? 0.38 : 0.10);
        ctx.lineWidth = isCompact4 ? (active ? 12 : 7) : (active ? 22 : 12);
        ctx.lineCap = "round";
        ctx.stroke();
        startAngle += sweep;
      });

      const shown = data.certificates.filter(
        (c) => state.certsCategory === "All" || state.certsCategory === c.category
      ).length;
      ctx.fillStyle = pal.ink;
      ctx.font = `400 ${isCompact4 ? 26 : 44}px "Newsreader", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(shown), cx, cy - (isCompact4 ? 6 : 8));
      ctx.fillStyle = pal.ink3;
      ctx.font = `500 ${isCompact4 ? 8 : 10}px "JetBrains Mono", monospace`;
      ctx.fillText("CREDENTIALS", cx, cy + (isCompact4 ? 14 : 26));
      ctx.restore();
    } else if (ch === 5) {
      const isCompact5 = W < 460;
      ctx.save();
      ctx.fillStyle = pal.ink;
      ctx.font = `400 ${isCompact5 ? 22 : 32}px "Newsreader", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(data.profile.name === "Your Name" ? "Let's build something useful." : data.profile.name, cx, cy - (isCompact5 ? 12 : 28));
      ctx.fillStyle = pal.cobalt;
      ctx.font = `500 ${isCompact5 ? 8.5 : 11}px "JetBrains Mono", monospace`;
      ctx.fillText(data.profile.availability.toUpperCase(), cx, cy + (isCompact5 ? 12 : 4), Math.max(160, W - 32));
      ctx.restore();
    }

    // DRAW NODES
    nodes.forEach((n) => {
      if (n.alpha < 0.03) return;
      const isHovered = state.hoveredNodeId === n.id;

      ctx.save();
      ctx.globalAlpha = Math.min(1, isHovered ? 1 : n.alpha);

      if (isHovered) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = pal.coral;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, isHovered ? n.r + 2 : n.r, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? pal.coral : n.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = pal.nodeStroke;
      ctx.stroke();

      // Chapter-specific clean labels
      const isCompactLbl = W < 460;
      if (ch === 1 && n.kind === "skill" && n.tAlpha > 0.25 && (!isCompactLbl || isHovered || n.raw.proficiency >= 85)) {
        ctx.fillStyle = pal.ink;
        ctx.font = `600 ${isCompactLbl ? 8.5 : 10.5}px "DM Sans", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(n.raw.name, n.x, n.y + n.r + 3);
        if (!isCompactLbl) {
          ctx.fillStyle = pal.ink3;
          ctx.font = `500 9px "JetBrains Mono", monospace`;
          ctx.fillText(`${n.raw.proficiency}%`, n.x, n.y + n.r + 18);
        }
      } else if (ch === 2 && n.kind === "project" && (isHovered || n.tAlpha > 0.7) && !isCompactLbl) {
        ctx.fillStyle = isHovered ? pal.coral : pal.ink2;
        ctx.font = `500 9.5px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(n.label.split(" ")[0], n.x, n.y - n.r - 5);
      } else if (ch === 3 && n.tAlpha > 0.15) {
        ctx.font =
          n.kind === "skill" && n.raw.name.toLowerCase() === state.networkFocusSkill.toLowerCase()
            ? `600 ${isCompactLbl ? 8.5 : 10.5}px "JetBrains Mono", monospace`
            : `500 ${isCompactLbl ? 8 : 9.5}px "JetBrains Mono", monospace`;
        ctx.fillStyle =
          n.kind === "skill" && n.raw.name.toLowerCase() === state.networkFocusSkill.toLowerCase()
            ? pal.cobalt
            : pal.ink;
        ctx.textBaseline = "middle";
        if (n.kind === "skill") {
          ctx.textAlign = "right";
          ctx.fillText(n.raw.name, n.x - 9, n.y, isCompactLbl ? 60 : undefined);
        } else if (n.kind === "project") {
          ctx.textAlign = "left";
          ctx.fillText(n.label, n.x + 9, n.y, isCompactLbl ? 76 : undefined);
        }
      }

      ctx.restore();
    });

    requestAnimationFrame(drawStageFrame);
  }

  // Canvas hit-testing & interactions
  function findNodeAt(mx, my) {
    let best = null;
    let bestDist = Infinity;
    nodes.forEach((n) => {
      if (n.alpha < 0.15) return;
      const d = Math.hypot(mx - n.x, my - n.y);
      const hitR = Math.max(12, n.r + 6);
      if (d <= hitR && d < bestDist) {
        best = n;
        bestDist = d;
      }
    });
    return best;
  }

  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = findNodeAt(mx, my);

    if (hit) {
      state.hoveredNodeId = hit.id;
      canvas.style.cursor = "pointer";

      let title = hit.label;
      let val = "";
      let sub = "";
      if (hit.kind === "skill") {
        val = `${hit.raw.proficiency}% · ${hit.raw.level}`;
        sub = `${countSkillProjects(hit.raw.name)} projects · Click to trace`;
      } else if (hit.kind === "project") {
        val = `${hit.raw.metricLabel} (${hit.raw.score} pts)`;
        sub = `${hit.raw.year} · Click for full dossier`;
      } else if (hit.kind === "cert") {
        val = `${hit.raw.issuer}`;
        sub = `${hit.raw.date} · ${hit.raw.category}`;
      }

      tooltipEl.innerHTML = `<div class="tt-title">${escapeHtml(title)}</div><div class="tt-val">${escapeHtml(val)}</div><div class="tt-sub">${escapeHtml(sub)}</div>`;
      tooltipEl.style.left = `${Math.max(110, Math.min(window.innerWidth - 110, e.clientX))}px`;
      tooltipEl.style.top = `${Math.max(70, e.clientY)}px`;
      tooltipEl.classList.add("visible");
    } else {
      state.hoveredNodeId = null;
      canvas.style.cursor = "default";
      tooltipEl.classList.remove("visible");
    }
  });

  canvas.addEventListener("pointerleave", () => {
    state.hoveredNodeId = null;
    tooltipEl.classList.remove("visible");
  });

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (!hit) return;

    if (hit.kind === "project") {
      openProjectDrawer(hit.raw.id);
    } else if (hit.kind === "skill") {
      state.networkFocusSkill = hit.raw.name;
      renderNetworkChapter();
      if (state.chapter === 1) {
        state.skillsCategory = hit.raw.category;
        renderSkillsChapter();
        computeNodeTargets();
      }
    } else if (hit.kind === "cert") {
      state.certsCategory = hit.raw.category;
      renderCertsChapter();
      computeNodeTargets();
    }
  });

  /* --------------------------------------------------------------------------
     5. SCROLL PROGRESS & ACTIVE CHAPTER OBSERVER
     -------------------------------------------------------------------------- */
  const chapters = Array.from(document.querySelectorAll(".chapter"));

  function updateScrollState() {
    const scrollTop = window.scrollY;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.getElementById("scrollProgressFill").style.width = `${Math.min(100, (scrollTop / docH) * 100)}%`;

    // Find chapter nearest viewport middle
    const triggerY = window.innerHeight * 0.42;
    let activeIdx = state.chapter;
    let bestDist = Infinity;
    chapters.forEach((ch, idx) => {
      const r = ch.getBoundingClientRect();
      const center = r.top + r.height * 0.3;
      const dist = Math.abs(center - triggerY);
      if (r.bottom > 80 && dist < bestDist) {
        bestDist = dist;
        activeIdx = idx;
      }
    });

    if (activeIdx !== state.chapter) {
      state.chapter = activeIdx;
      computeNodeTargets();
    }

    // Highlight Mini-Lab nav link when in lab
    const labRect = document.getElementById("lab").getBoundingClientRect();
    const inLab = labRect.top < window.innerHeight * 0.5 && labRect.bottom > 100;
    document.querySelectorAll(".chap-link[data-nav-section='lab']").forEach((l) => {
      l.classList.toggle("active", inLab);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", resizeCanvas);

  /* --------------------------------------------------------------------------
     6. SLIDE-OVER PROJECT DRAWER
     -------------------------------------------------------------------------- */
  const drawer = document.getElementById("projectDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");

  // Sample starter snippets per category so every dossier shows a real Code & Result tab immediately.
  // Add `codeSnippet: { lang, filename, code, result }` to any project in data.js to override!
  function getProjectSnippet(proj) {
    if (proj.codeSnippet && proj.codeSnippet.code) return proj.codeSnippet;

    if (proj.category === "Data Science & ML") {
      return {
        lang: "PYTHON / PYTORCH",
        filename: "train_eval.py (starter)",
        code: `model.eval()\ny_probs, y_true = [], []\nwith torch.inference_mode():\n    for xb, yb in val_loader:\n        logits = model(xb.to(device))\n        y_probs.append(torch.sigmoid(logits).cpu())\n        y_true.append(yb)\n\nauc = roc_auc_score(torch.cat(y_true), torch.cat(y_probs))\nprint(f"Validation ROC-AUC: {auc:.3f}")`,
        result: `Replace this starter snippet in data.js (proj.codeSnippet) with your real training loop, baseline vs. final metric, and one error-analysis takeaway.`
      };
    }
    if (proj.category === "Data Analytics") {
      return {
        lang: "PYTHON / POLARS",
        filename: "pipeline.py (starter)",
        code: `import polars as pl\n\nresult = (\n    pl.scan_parquet("events.parquet")\n      .filter(pl.col("status") == "completed")\n      .group_by("segment")\n      .agg([\n          pl.len().alias("orders"),\n          pl.col("revenue").mean().alias("aov"),\n      ])\n      .sort("aov", descending=True)\n      .collect()\n)`,
        result: `Swap in your real Polars/Pandas or SQL query here along with row count, runtime, and the business decision it supported.`
      };
    }
    if (proj.category === "C / C++") {
      return {
        lang: "C++20",
        filename: "dijkstra.cpp (starter)",
        code: `using P = pair<int,int>; // {dist, node}\npriority_queue<P, vector<P>, greater<P>> pq;\ndist[src] = 0; pq.push({0, src});\nwhile (!pq.empty()) {\n    auto [d, u] = pq.top(); pq.pop();\n    if (d != dist[u]) continue;\n    for (auto [v, w] : adj[u])\n        if (d + w < dist[v])\n            pq.push({dist[v] = d + w, v});\n}`,
        result: `Replace with your core algorithm snippet, time/space complexity, and benchmark timing from your repository.`
      };
    }
    return {
      lang: "PYTHON / SQL",
      filename: "app.py (starter)",
      code: `import streamlit as st\nimport pandas as pd\n\n@st.cache_data\ndef load_metrics(path: str) -> pd.DataFrame:\n    return pd.read_parquet(path)\n\ndf = load_metrics("summary.parquet")\nst.metric("Active Rows", f"{len(df):,}")\nst.bar_chart(df, x="month", y="retention")`,
      result: `Replace with your real API, Streamlit, or frontend snippet and link to the live deployment.`
    };
  }

  function openProjectDrawer(projId, initialTab = "overview") {
    const proj = data.projects.find((p) => p.id === projId);
    if (!proj) return;
    const snip = getProjectSnippet(proj);
    const bodyEl = document.getElementById("drawerBody");

    function renderDrawerContent(tab) {
      const overviewHtml = `
        <div class="drawer-metric">
          <div>
            <span class="meta-tile-label">Key Highlight</span>
            <strong>${escapeHtml(proj.metricLabel)}</strong>
          </div>
          <div style="text-align:right">
            <span class="meta-tile-label">Benchmark</span>
            <strong style="color:var(--coral);font-family:var(--font-mono)">${proj.score} / 100</strong>
          </div>
        </div>
        <p style="margin:0;color:var(--ink-2)">${escapeHtml(proj.summary)}</p>
        <div>
          <span class="meta-tile-label" style="margin-bottom:0.4rem">Tech Stack</span>
          <div class="tag-row">
            ${proj.stack.map((s) => `<span class="tag-pill">${escapeHtml(s)}</span>`).join("")}
          </div>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;padding-top:0.5rem">
          ${proj.githubUrl ? `<a class="btn btn-primary" href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer">View Source &nearr;</a>` : `<span class="tag-pill">GitHub upload pending</span>`}
          ${proj.demoUrl ? `<a class="btn btn-outline" href="${escapeHtml(proj.demoUrl)}" target="_blank" rel="noopener noreferrer">Live Demo &nearr;</a>` : ""}
        </div>
      `;

      const codeHtml = `
        <div class="code-card">
          <div class="code-head">
            <span>${escapeHtml(snip.filename)} &middot; ${escapeHtml(snip.lang)}</span>
            <button type="button" class="code-copy-btn" id="drawerCopyCodeBtn">Copy</button>
          </div>
          <pre class="code-pre"><code>${escapeHtml(snip.code)}</code></pre>
        </div>
        <div class="result-callout">
          <strong>Key Result / Note:</strong> ${escapeHtml(snip.result)}
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap">
          ${proj.githubUrl ? `<a class="btn btn-primary" href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer">Full Repo &nearr;</a>` : `<span class="tag-pill">GitHub upload pending</span>`}
        </div>
      `;

      bodyEl.innerHTML = `
        <div class="tag-row">
          <span class="tag-pill">${escapeHtml(proj.category)}</span>
          <span class="tag-pill">${proj.year}</span>
        </div>
        <h2 class="drawer-title">${escapeHtml(proj.title)}</h2>
        <div class="drawer-tabs" role="tablist" aria-label="Project dossier view">
          <button type="button" class="drawer-tab ${tab === "overview" ? "active" : ""}" data-dtab="overview" role="tab">Overview</button>
          <button type="button" class="drawer-tab ${tab === "code" ? "active" : ""}" data-dtab="code" role="tab">Code &amp; Result</button>
        </div>
        ${tab === "overview" ? overviewHtml : codeHtml}
      `;

      bodyEl.querySelectorAll("[data-dtab]").forEach((btn) => {
        btn.addEventListener("click", () => renderDrawerContent(btn.dataset.dtab));
      });

      const copyBtn = document.getElementById("drawerCopyCodeBtn");
      copyBtn?.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(snip.code);
          copyBtn.textContent = "Copied";
          setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
        } catch {
          copyBtn.textContent = "Select text";
        }
      });
    }

    renderDrawerContent(initialTab);
    drawerBackdrop.hidden = false;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    history.replaceState(null, "", `#projects/${proj.id}`);
  }

  function closeProjectDrawer() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.hidden = true;
  }

  document.getElementById("drawerCloseBtn").addEventListener("click", closeProjectDrawer);
  drawerBackdrop.addEventListener("click", closeProjectDrawer);

  /* --------------------------------------------------------------------------
     7. CTRL+K COMMAND PALETTE
     -------------------------------------------------------------------------- */
  const cmdBackdrop = document.getElementById("cmdBackdrop");
  const cmdInput = document.getElementById("cmdInput");
  const cmdResults = document.getElementById("cmdResults");

  const searchIndex = [
    ...CHAPTER_META.map((c, i) => ({
      title: c.tag,
      sub: "Chapter",
      action: () => {
        const ids = ["#intro", "#skills", "#timeline", "#network", "#certificates", "#contact"];
        document.querySelector(ids[i])?.scrollIntoView({ behavior: "smooth" });
      }
    })),
    {
      title: "Interactive Mini-Lab (A* & Polars)",
      sub: "Playground",
      action: () => document.getElementById("lab")?.scrollIntoView({ behavior: "smooth" })
    },
    ...data.skills.items.map((s) => ({
      title: s.name,
      sub: `Skill · ${s.proficiency}% · ${s.category}`,
      action: () => {
        state.skillsCategory = "All";
        state.networkFocusSkill = s.name;
        renderSkillsChapter();
        renderNetworkChapter();
        document.getElementById("network")?.scrollIntoView({ behavior: "smooth" });
      }
    })),
    ...data.projects.map((p) => ({
      title: p.title,
      sub: `Project · ${p.year} · ${p.category}`,
      action: () => openProjectDrawer(p.id)
    })),
    ...data.certificates.map((c) => ({
      title: c.title,
      sub: `Certificate · ${c.issuer} · ${c.date}`,
      action: () => {
        state.certsCategory = c.category;
        renderCertsChapter();
        document.getElementById("certificates")?.scrollIntoView({ behavior: "smooth" });
      }
    }))
  ];

  function openCmdPalette() {
    cmdBackdrop.hidden = false;
    cmdInput.value = "";
    renderCmdResults("");
    requestAnimationFrame(() => cmdInput.focus());
  }

  function closeCmdPalette() {
    cmdBackdrop.hidden = true;
  }

  function renderCmdResults(q) {
    const query = q.trim().toLowerCase();
    const hits = query
      ? searchIndex.filter((item) => `${item.title} ${item.sub}`.toLowerCase().includes(query)).slice(0, 12)
      : searchIndex.slice(0, 10);

    if (!hits.length) {
      cmdResults.innerHTML = `<div class="cmd-empty">No matches for "${escapeHtml(q)}"</div>`;
      return;
    }

    cmdResults.innerHTML = hits
      .map(
        (h, i) => `
        <button type="button" class="cmd-item ${i === 0 ? "is-selected" : ""}" data-cmd-idx="${i}">
          <span class="cmd-item-title">${escapeHtml(h.title)}</span>
          <span class="cmd-item-sub">${escapeHtml(h.sub)}</span>
        </button>`
      )
      .join("");

    cmdResults.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = hits[Number(btn.dataset.cmdIdx)];
        closeCmdPalette();
        chosen?.action();
      });
    });
  }

  cmdInput.addEventListener("input", () => renderCmdResults(cmdInput.value));
  document.getElementById("cmdTriggerBtn").addEventListener("click", openCmdPalette);
  cmdBackdrop.addEventListener("click", (e) => {
    if (e.target === cmdBackdrop) closeCmdPalette();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop.hidden) openCmdPalette();
      else closeCmdPalette();
    } else if (e.key === "Escape") {
      closeCmdPalette();
      closeProjectDrawer();
    }
  });

  /* --------------------------------------------------------------------------
     8. MINI-LAB SANDBOX 1: A* vs DIJKSTRA PATHFINDING
     -------------------------------------------------------------------------- */
  const COLS = 22;
  const ROWS = 10;
  const START = [4, 2];
  const END = [5, 19];
  const walls = new Set();
  const pathGridEl = document.getElementById("pathGrid");
  let isPainting = false;
  let paintMode = true;
  let pathAnimTimer = null;

  function cellKey(r, c) {
    return `${r},${c}`;
  }

  function buildSampleMaze() {
    walls.clear();
    for (let r = 0; r < 7; r++) walls.add(cellKey(r, 7));
    for (let r = 3; r < ROWS; r++) walls.add(cellKey(r, 12));
    for (let r = 1; r < 8; r++) walls.add(cellKey(r, 16));
    walls.delete(cellKey(4, 16));
    walls.delete(cellKey(2, 7));
  }

  function renderPathGrid() {
    pathGridEl.innerHTML = "";
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const div = document.createElement("div");
        div.className = "pcell";
        div.dataset.r = String(r);
        div.dataset.c = String(c);
        if (r === START[0] && c === START[1]) div.classList.add("start");
        else if (r === END[0] && c === END[1]) div.classList.add("end");
        else if (walls.has(cellKey(r, c))) div.classList.add("wall");
        pathGridEl.appendChild(div);
      }
    }
  }

  function clearSearchMarks() {
    if (pathAnimTimer) {
      clearTimeout(pathAnimTimer);
      pathAnimTimer = null;
    }
    pathGridEl.querySelectorAll(".pcell").forEach((el) => {
      el.classList.remove("visited", "frontier", "path");
    });
    document.getElementById("pathVisited").textContent = "0";
    document.getElementById("pathLength").textContent = "—";
  }

  function toggleWallCell(el, forceState) {
    const r = Number(el.dataset.r);
    const c = Number(el.dataset.c);
    if ((r === START[0] && c === START[1]) || (r === END[0] && c === END[1])) return;
    const k = cellKey(r, c);
    if (forceState) {
      walls.add(k);
      el.classList.add("wall");
    } else {
      walls.delete(k);
      el.classList.remove("wall");
    }
  }

  pathGridEl.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".pcell");
    if (!el) return;
    clearSearchMarks();
    isPainting = true;
    paintMode = !el.classList.contains("wall");
    toggleWallCell(el, paintMode);
  });

  pathGridEl.addEventListener("pointermove", (e) => {
    if (!isPainting) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(".pcell");
    if (el) toggleWallCell(el, paintMode);
  });

  window.addEventListener("pointerup", () => {
    isPainting = false;
  });

  function runPathSolver() {
    clearSearchMarks();
    const startK = cellKey(START[0], START[1]);
    const endK = cellKey(END[0], END[1]);
    const gScore = new Map([[startK, 0]]);
    const fScore = new Map([[startK, state.selectedAlgo === "astar" ? Math.abs(START[0] - END[0]) + Math.abs(START[1] - END[1]) : 0]]);
    const cameFrom = new Map();
    const open = [startK];
    const closed = new Set();
    const visitOrder = [];

    while (open.length) {
      open.sort((a, b) => (fScore.get(a) ?? Infinity) - (fScore.get(b) ?? Infinity));
      const cur = open.shift();
      if (closed.has(cur)) continue;
      closed.add(cur);
      if (cur !== startK && cur !== endK) visitOrder.push(cur);
      if (cur === endK) break;

      const [r, c] = cur.split(",").map(Number);
      for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nk = cellKey(nr, nc);
        if (walls.has(nk) || closed.has(nk)) continue;
        const tentative = (gScore.get(cur) ?? Infinity) + 1;
        if (tentative < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, cur);
          gScore.set(nk, tentative);
          const h = state.selectedAlgo === "astar" ? Math.abs(nr - END[0]) + Math.abs(nc - END[1]) : 0;
          fScore.set(nk, tentative + h);
          if (!open.includes(nk)) open.push(nk);
        }
      }
    }

    // Reconstruct shortest path
    const shortest = [];
    let node = endK;
    if (cameFrom.has(endK)) {
      while (cameFrom.has(node)) {
        node = cameFrom.get(node);
        if (node !== startK) shortest.unshift(node);
      }
    }

    const getCellEl = (k) => {
      const [r, c] = k.split(",");
      return pathGridEl.querySelector(`.pcell[data-r="${r}"][data-c="${c}"]`);
    };

    if (REDUCED_MOTION) {
      visitOrder.forEach((k) => getCellEl(k)?.classList.add("visited"));
      shortest.forEach((k) => getCellEl(k)?.classList.add("path"));
      document.getElementById("pathVisited").textContent = String(visitOrder.length);
      document.getElementById("pathLength").textContent = shortest.length ? `${shortest.length + 1}` : "Blocked";
      return;
    }

    let vi = 0;
    function stepVisit() {
      const batch = 4;
      for (let b = 0; b < batch && vi < visitOrder.length; b++, vi++) {
        getCellEl(visitOrder[vi])?.classList.add("visited");
      }
      document.getElementById("pathVisited").textContent = String(vi);
      if (vi < visitOrder.length) {
        pathAnimTimer = setTimeout(stepVisit, 18);
      } else {
        let pi = 0;
        function stepPath() {
          if (pi < shortest.length) {
            getCellEl(shortest[pi])?.classList.add("path");
            pi++;
            pathAnimTimer = setTimeout(stepPath, 26);
          } else {
            document.getElementById("pathLength").textContent = shortest.length ? `${shortest.length + 1}` : "Blocked";
          }
        }
        stepPath();
      }
    }
    stepVisit();
  }

  document.querySelectorAll("[data-algo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedAlgo = btn.dataset.algo;
      document.querySelectorAll("[data-algo]").forEach((b) => b.classList.toggle("active", b === btn));
      runPathSolver();
    });
  });

  document.getElementById("runPathBtn").addEventListener("click", runPathSolver);
  document.getElementById("mazePathBtn").addEventListener("click", () => {
    clearSearchMarks();
    buildSampleMaze();
    renderPathGrid();
  });
  document.getElementById("clearPathBtn").addEventListener("click", () => {
    clearSearchMarks();
    walls.clear();
    renderPathGrid();
  });

  /* --------------------------------------------------------------------------
     9. MINI-LAB SANDBOX 2: POLARS vs PANDAS SCALING SIMULATOR
     -------------------------------------------------------------------------- */
  const OP_MODELS = {
    groupby: { polarsBase: 0.14, pandasBase: 0.85, expP: 1.08, expD: 1.24, ramP: 0.15, ramD: 0.52 },
    join: { polarsBase: 0.22, pandasBase: 1.42, expP: 1.12, expD: 1.32, ramP: 0.24, ramD: 0.78 },
    rolling: { polarsBase: 0.18, pandasBase: 1.15, expP: 1.06, expD: 1.22, ramP: 0.17, ramD: 0.61 }
  };

  function updateBenchSim() {
    const m = OP_MODELS[state.benchOp];
    const rowsM = state.benchRowsIndex / 10; // 0.1M .. 10.0M
    document.getElementById("rowsReadout").textContent =
      rowsM < 1 ? `${Math.round(rowsM * 1000)}K rows` : `${rowsM.toFixed(1)}M rows`;

    const polarsS = m.polarsBase * Math.pow(rowsM, m.expP);
    const pandasS = m.pandasBase * Math.pow(rowsM, m.expD);
    const maxS = Math.max(polarsS, pandasS);

    document.getElementById("polarsTime").textContent = `${polarsS.toFixed(2)}s`;
    document.getElementById("pandasTime").textContent = `${pandasS.toFixed(2)}s`;
    document.getElementById("polarsBar").style.width = `${Math.max(3, (polarsS / maxS) * 100)}%`;
    document.getElementById("pandasBar").style.width = `100%`;
    document.getElementById("benchSpeedup").textContent = `${(pandasS / polarsS).toFixed(1)}×`;
    document.getElementById("polarsRam").textContent = `${(m.ramP * rowsM + 0.08).toFixed(2)} GB`;
    document.getElementById("pandasRam").textContent = `${(m.ramD * rowsM + 0.14).toFixed(2)} GB`;
  }

  document.getElementById("rowsSlider").addEventListener("input", (e) => {
    state.benchRowsIndex = Number(e.target.value);
    updateBenchSim();
  });

  document.querySelectorAll("[data-op]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.benchOp = btn.dataset.op;
      document.querySelectorAll("[data-op]").forEach((b) => b.classList.toggle("active", b === btn));
      updateBenchSim();
    });
  });

  /* --------------------------------------------------------------------------
     9B. MINI-LAB SANDBOX 3: MODEL THRESHOLD, CONFUSION MATRIX & ROC CURVE
     -------------------------------------------------------------------------- */
  const rocCanvas = document.getElementById("rocCanvas");
  const rocCtx = rocCanvas ? rocCanvas.getContext("2d") : null;

  // Deterministic synthetic imbalanced validation scores (N=1000, 220 pos / 780 neg)
  const valSamples = (() => {
    const samples = [];
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const gauss = () => {
      const u = Math.max(1e-6, rand());
      const v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    const clamp01 = (x) => Math.max(0.01, Math.min(0.99, x));
    for (let i = 0; i < 220; i++) samples.push({ y: 1, p: clamp01(0.68 + gauss() * 0.19) });
    for (let i = 0; i < 780; i++) samples.push({ y: 0, p: clamp01(0.31 + gauss() * 0.19) });
    return samples;
  })();

  function evalThreshold(th) {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    for (const s of valSamples) {
      const pred = s.p >= th ? 1 : 0;
      if (s.y === 1 && pred === 1) tp++;
      else if (s.y === 0 && pred === 1) fp++;
      else if (s.y === 1 && pred === 0) fn++;
      else tn++;
    }
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = tp + fn ? tp / (tp + fn) : 0;
    const fpr = fp + tn ? fp / (fp + tn) : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    const cost = fn * 120 + fp * 25;
    return { tp, fp, fn, tn, precision, recall, fpr, f1, cost };
  }

  // Precompute ROC curve & exact trapezoidal AUC
  const rocPoints = (() => {
    const pts = [];
    for (let t = 1.0; t >= 0.0; t -= 0.02) {
      const e = evalThreshold(t);
      pts.push({ fpr: e.fpr, tpr: e.recall });
    }
    pts.sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
    return pts;
  })();

  const rocAuc = (() => {
    let area = 0;
    for (let i = 1; i < rocPoints.length; i++) {
      area += (rocPoints[i].fpr - rocPoints[i - 1].fpr) * ((rocPoints[i].tpr + rocPoints[i - 1].tpr) / 2);
    }
    return area;
  })();

  function drawRocCurve(activeFpr, activeTpr) {
    if (!rocCanvas || !rocCtx) return;
    const rect = rocCanvas.getBoundingClientRect();
    const w = Math.max(220, rect.width || 320);
    const h = Math.max(220, rect.height || 240);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    rocCanvas.width = Math.round(w * dpr);
    rocCanvas.height = Math.round(h * dpr);
    rocCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rocCtx.clearRect(0, 0, w, h);

    const padL = 36, padR = 16, padT = 14, padB = 30;
    const pw = w - padL - padR;
    const ph = h - padT - padB;
    const toX = (fpr) => padL + fpr * pw;
    const toY = (tpr) => padT + (1 - tpr) * ph;

    const pal = getPalette();

    // Grid & axes
    rocCtx.strokeStyle = pal.grid;
    rocCtx.lineWidth = 1;
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
      rocCtx.beginPath();
      rocCtx.moveTo(toX(v), padT);
      rocCtx.lineTo(toX(v), padT + ph);
      rocCtx.stroke();
      rocCtx.beginPath();
      rocCtx.moveTo(padL, toY(v));
      rocCtx.lineTo(padL + pw, toY(v));
      rocCtx.stroke();
    });

    // Random diagonal baseline
    rocCtx.save();
    rocCtx.setLineDash([4, 4]);
    rocCtx.strokeStyle = pal.baseline;
    rocCtx.beginPath();
    rocCtx.moveTo(toX(0), toY(0));
    rocCtx.lineTo(toX(1), toY(1));
    rocCtx.stroke();
    rocCtx.restore();

    // Area fill under ROC
    rocCtx.beginPath();
    rocCtx.moveTo(toX(0), toY(0));
    rocPoints.forEach((pt) => rocCtx.lineTo(toX(pt.fpr), toY(pt.tpr)));
    rocCtx.lineTo(toX(1), toY(0));
    rocCtx.closePath();
    rocCtx.fillStyle = pal.rocFill;
    rocCtx.fill();

    // ROC line
    rocCtx.beginPath();
    rocPoints.forEach((pt, i) => {
      if (i === 0) rocCtx.moveTo(toX(pt.fpr), toY(pt.tpr));
      else rocCtx.lineTo(toX(pt.fpr), toY(pt.tpr));
    });
    rocCtx.strokeStyle = pal.cobalt;
    rocCtx.lineWidth = 2.2;
    rocCtx.stroke();

    // Active threshold crosshairs + marker dot
    const mx = toX(activeFpr);
    const my = toY(activeTpr);
    rocCtx.save();
    rocCtx.setLineDash([3, 3]);
    rocCtx.strokeStyle = hexToRgba(pal.coral, 0.55);
    rocCtx.lineWidth = 1;
    rocCtx.beginPath();
    rocCtx.moveTo(mx, padT + ph);
    rocCtx.lineTo(mx, my);
    rocCtx.lineTo(padL, my);
    rocCtx.stroke();
    rocCtx.restore();

    rocCtx.beginPath();
    rocCtx.arc(mx, my, 6, 0, Math.PI * 2);
    rocCtx.fillStyle = pal.coral;
    rocCtx.fill();
    rocCtx.lineWidth = 2;
    rocCtx.strokeStyle = pal.nodeStroke;
    rocCtx.stroke();

    // Labels
    rocCtx.fillStyle = pal.ink3;
    rocCtx.font = `500 9.5px "JetBrains Mono", monospace`;
    rocCtx.textAlign = "center";
    rocCtx.fillText("False Positive Rate (FPR)", padL + pw / 2, h - 8);
    rocCtx.fillText("0", padL, padT + ph + 13);
    rocCtx.fillText("1.0", padL + pw - 4, padT + ph + 13);
    rocCtx.textAlign = "right";
    rocCtx.fillText("1.0", padL - 6, padT + 4);
    rocCtx.fillText("0", padL - 6, padT + ph + 3);
  }

  function updateThresholdExplorer(th) {
    const val = Number(th);
    const m = evalThreshold(val);
    document.getElementById("thReadout").textContent = val.toFixed(2);
    document.getElementById("cmTP").textContent = String(m.tp);
    document.getElementById("cmFN").textContent = String(m.fn);
    document.getElementById("cmFP").textContent = String(m.fp);
    document.getElementById("cmTN").textContent = String(m.tn);
    document.getElementById("thPrecision").textContent = `${Math.round(m.precision * 100)}%`;
    document.getElementById("thRecall").textContent = `${Math.round(m.recall * 100)}%`;
    document.getElementById("thF1").textContent = m.f1.toFixed(2);
    document.getElementById("thCost").textContent = `$${m.cost.toLocaleString()}`;
    document.getElementById("rocAucReadout").textContent = `AUC ${rocAuc.toFixed(2)}`;
    drawRocCurve(m.fpr, m.recall);
  }

  const thSlider = document.getElementById("thresholdSlider");
  thSlider?.addEventListener("input", (e) => {
    document.querySelectorAll("[data-th-preset]").forEach((b) => {
      b.classList.toggle("active", Math.abs(Number(b.dataset.thPreset) - Number(e.target.value)) < 0.015);
    });
    updateThresholdExplorer(e.target.value);
  });

  document.querySelectorAll("[data-th-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.thPreset;
      if (thSlider) thSlider.value = p;
      document.querySelectorAll("[data-th-preset]").forEach((b) => b.classList.toggle("active", b === btn));
      updateThresholdExplorer(p);
    });
  });

  window.addEventListener("resize", () => {
    if (thSlider) updateThresholdExplorer(thSlider.value);
  });

  /* --------------------------------------------------------------------------
     10. CONTACT FORM & BOOT
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const sender = new FormData(contactForm).get("senderName");
    formFeedback.textContent = `Message staged for ${sender}. Connect a backend or Formspree endpoint before publishing.`;
    contactForm.reset();
  });

  document.getElementById("copyEmailBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(data.profile.email);
      formFeedback.textContent = `Copied ${data.profile.email}`;
    } catch {
      formFeedback.textContent = `Email: ${data.profile.email}`;
    }
  });

  // Boot everything
  hydrateStatic();
  renderSkillsChapter();
  renderTimelineChapter();
  renderNetworkChapter();
  renderCertsChapter();
  buildSampleMaze();
  renderPathGrid();
  updateBenchSim();
  updateThresholdExplorer(0.5);

  requestAnimationFrame(() => {
    resizeCanvas();
    updateScrollState();
    requestAnimationFrame(drawStageFrame);

    // Handle direct deep link hash (e.g. #projects/proj-2)
    if (location.hash.startsWith("#projects/")) {
      openProjectDrawer(location.hash.replace("#projects/", ""));
    }
  });
});
