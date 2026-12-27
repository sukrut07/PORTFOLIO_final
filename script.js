const githubUser = "sukrut07";
const featuredProjectContainer = document.querySelector("#featured-projects-container");
const moreProjectList = document.querySelector("#more-project-list") || document.querySelector("#project-list");

const projectModal = document.querySelector("#project-modal");
const certLightboxModal = document.querySelector("#cert-lightbox-modal");
const experienceModal = document.querySelector("#experience-modal");
let lastFocusedElement = null;

// Use projectsData if loaded from projects-data.js
const portfolioProjects = typeof projectsData !== "undefined" ? projectsData : [];

let activeCategory = "all";

function createFeaturedCard(project) {
  const card = document.createElement("article");
  card.className = "featured-card reveal visible";
  card.dataset.category = project.category;

  const badgeHtml = project.achievementBadge
    ? `<span class="achievement-tag" style="background: ${project.badgeColor || 'var(--lime)'};">${project.achievementBadge}</span>`
    : "";

  const categoryHtml = project.categoryLabel
    ? `<span class="category-tag">${project.categoryLabel}</span>`
    : "";

  const techPillsHtml = (project.technologies || [])
    .slice(0, 6)
    .map((tech) => `<span class="tech-pill">${tech}</span>`)
    .join("");

  // Only render actions that actually exist
  let actionButtonsHtml = `
    <button type="button" class="btn-action btn-primary" data-open-casestudy="${project.id}">
      <span>Case Study</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
    </button>
  `;

  if (project.githubUrl) {
    actionButtonsHtml += `
      <a href="${project.githubUrl}" target="_blank" rel="noreferrer" class="btn-action btn-secondary" aria-label="GitHub Repository for ${project.title}">
        <span>GitHub Repository</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
      </a>
    `;
  }

  if (project.liveUrl) {
    actionButtonsHtml += `
      <a href="${project.liveUrl}" target="_blank" rel="noreferrer" class="btn-action btn-dark" aria-label="Live Demo for ${project.title}">
        <span>Live Demo</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      </a>
    `;
  }

  const pipelineSteps = getPipelineForProject(project.id);
  const visualFlowHtml = `
    <div class="card-visual-flow" aria-hidden="true">
      <span class="flow-label">Architecture Pipeline</span>
      <div class="flow-tags">
        ${pipelineSteps.map((s, idx) => `<span class="flow-tag">${s.title}</span>${idx < pipelineSteps.length - 1 ? '<span class="flow-sep">➔</span>' : ''}`).join("")}
      </div>
    </div>
  `;

  card.innerHTML = `
    <div>
      <div class="badge-row">
        ${badgeHtml}
        ${categoryHtml}
      </div>
      <h3>${project.title}</h3>
      <p class="tagline">${project.tagline}</p>
      <p class="summary">${project.shortDescription}</p>
      ${visualFlowHtml}
      <div class="tech-pills">${techPillsHtml}</div>
    </div>
    <div class="project-actions">
      ${actionButtonsHtml}
    </div>
  `;

  card.querySelector("[data-open-casestudy]")?.addEventListener("click", () => {
    openCaseStudyModal(project);
  });

  return card;
}

function createMoreProjectCard(project) {
  const item = document.createElement("article");
  item.className = "project-item";
  item.dataset.category = project.category;

  const button = document.createElement("button");
  button.className = "project-toggle";
  button.type = "button";
  button.setAttribute("aria-expanded", "false");
  button.innerHTML = `<span>${project.title}</span><span class="toggle-icon">+</span>`;

  const body = document.createElement("div");
  body.className = "project-body";

  const techPills = (project.technologies || [])
    .slice(0, 5)
    .map((t) => `<span class="tech-pill">${t}</span>`)
    .join(" ");

  const badgeSpan = project.achievementBadge
    ? `<span class="achievement-tag-small" style="background: ${project.badgeColor || 'var(--lime)'};">${project.achievementBadge}</span>`
    : "";

  let linksHtml = "";
  if (project.githubUrl) {
    linksHtml += `<a href="${project.githubUrl}" target="_blank" rel="noreferrer" class="project-compact-link">GitHub Repository</a>`;
  }
  if (project.liveUrl) {
    linksHtml += `<a href="${project.liveUrl}" target="_blank" rel="noreferrer" class="project-compact-link live-link">Live Demo</a>`;
  }

  body.innerHTML = `
    <div class="project-inner">
      <p class="project-inner-tagline">${project.tagline || ""}</p>
      <p class="project-inner-desc">${project.shortDescription || project.problem || "Engineered software system."}</p>
      <div class="project-inner-tech">${techPills}</div>
      <div class="project-meta">
        ${badgeSpan}
        ${project.categoryLabel ? `<span class="project-category-name">${project.categoryLabel}</span>` : ""}
        ${linksHtml}
      </div>
    </div>
  `;

  button.addEventListener("click", () => {
    const isOpen = item.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
    button.querySelector(".toggle-icon").textContent = isOpen ? "−" : "+";
  });

  item.append(button, body);
  return item;
}

function openCaseStudyModal(project) {
  if (!projectModal) return;
  lastFocusedElement = document.activeElement;

  const titleEl = projectModal.querySelector("#case-study-title");
  const taglineEl = projectModal.querySelector("#case-study-tagline");
  const badgeEl = projectModal.querySelector("#case-study-badge");
  const problemEl = projectModal.querySelector("#case-study-problem");
  const solutionEl = projectModal.querySelector("#case-study-solution");
  const architectureListEl = projectModal.querySelector("#case-study-architecture");
  const pipelineEl = projectModal.querySelector("#case-study-pipeline");
  const stackListEl = projectModal.querySelector("#case-study-stack");
  const actionsEl = projectModal.querySelector("#case-study-actions");

  if (titleEl) titleEl.textContent = project.title;
  if (taglineEl) taglineEl.textContent = project.tagline;

  if (badgeEl) {
    badgeEl.innerHTML = `
      ${project.achievementBadge ? `<span class="achievement-tag" style="background: ${project.badgeColor || 'var(--lime)'};">${project.achievementBadge}</span>` : ""}
      ${project.categoryLabel ? `<span class="category-tag">${project.categoryLabel}</span>` : ""}
    `;
  }

  if (problemEl) problemEl.textContent = project.problem || project.shortDescription;
  if (solutionEl) solutionEl.textContent = project.solution || project.shortDescription;

  if (architectureListEl) {
    architectureListEl.innerHTML = "";
    const steps = project.architecture && project.architecture.length
      ? project.architecture
      : [
          "Data Ingestion & Verification: Pre-processing input parameters and streaming data.",
          "Core Computational Pipeline: High-performance inference and logic execution.",
          "Output Visualization: Responsive user feedback and telemetry presentation."
        ];
    steps.forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      architectureListEl.appendChild(li);
    });
  }

  // Visual Pipeline Diagram
  if (pipelineEl) {
    const pipelineSteps = getPipelineForProject(project.id);
    pipelineEl.innerHTML = pipelineSteps.map((step, idx) => `
      <div class="pipeline-node">
        <span class="node-step">0${idx + 1}</span>
        <strong class="node-title">${step.title}</strong>
        <span class="node-desc">${step.desc}</span>
      </div>
      ${idx < pipelineSteps.length - 1 ? '<div class="pipeline-arrow">➔</div>' : ''}
    `).join("");
  }

  if (stackListEl) {
    stackListEl.innerHTML = (project.technologies || [])
      .map((tech) => `<span class="tech-pill">${tech}</span>`)
      .join("");
  }

  if (actionsEl) {
    let actionButtons = "";
    if (project.githubUrl) {
      actionButtons += `
        <a href="${project.githubUrl}" target="_blank" rel="noreferrer" class="btn-action btn-secondary" style="font-size: 0.95rem; padding: 10px 18px;">
          <span>GitHub Repository</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
        </a>
      `;
    }
    if (project.liveUrl) {
      actionButtons += `
        <a href="${project.liveUrl}" target="_blank" rel="noreferrer" class="btn-action btn-primary" style="font-size: 0.95rem; padding: 10px 18px;">
          <span>Live Demo</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>
      `;
    }
    if (!project.githubUrl && !project.liveUrl) {
      actionButtons += `
        <span class="project-notice">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block; vertical-align:-2px; margin-right:6px;"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>Institutional Research Prototype • Team Agastya
        </span>
      `;
    }
    actionsEl.innerHTML = actionButtons;
  }

  projectModal.hidden = false;
  document.body.classList.add("modal-open");
  const modalPanel = projectModal.querySelector(".modal-panel");
  modalPanel.scrollTop = 0;
  modalPanel?.focus();
}

function getPipelineForProject(id) {
  const pipelines = {
    "sml-code-optimiser": [
      { title: "Code AST", desc: "Structural syntax tree parsing" },
      { title: "Complexity", desc: "Cyclomatic depth profiling" },
      { title: "LLM Inference", desc: "Structured refactoring patch" },
      { title: "Visual Diff", desc: "Side-by-side Monaco diff" }
    ],
    "gravity": [
      { title: "OpenCV Stream", desc: "30 FPS webcam frame capture" },
      { title: "MediaPipe", desc: "21 3D hand landmarks" },
      { title: "UDP Sockets", desc: "Sub-15ms IPC bridge" },
      { title: "Godot Engine", desc: "Kinematics & game physics" }
    ],
    "paperloop": [
      { title: "Dispatch Order", desc: "Campus waste batch schedule" },
      { title: "Role Auth", desc: "Firebase verified roles" },
      { title: "State Machine", desc: "Pickup milestone tracking" },
      { title: "Impact Report", desc: "NGO certified metrics" }
    ]
  };
  return pipelines[id] || [
    { title: "Input", desc: "Data ingestion & validation" },
    { title: "Processing", desc: "Core computational logic" },
    { title: "Inference", desc: "Machine learning or API pipeline" },
    { title: "Output", desc: "User interface & reporting" }
  ];
}

function closeProjectModal() {
  if (!projectModal) return;
  projectModal.hidden = true;
  document.body.classList.remove("modal-open");
  lastFocusedElement?.focus?.();
}

function filterAndRenderProjects() {
  // Legacy containers (home page, other pages — ignored if not present)
  if (featuredProjectContainer) {
    const featured = portfolioProjects.filter((p) => p.featured);
    const filteredFeatured = activeCategory === "all"
      ? featured
      : featured.filter((p) => p.category === activeCategory);
    featuredProjectContainer.replaceChildren(...filteredFeatured.map(createFeaturedCard));
    const featuredSection = featuredProjectContainer.closest(".featured-section");
    if (featuredSection) featuredSection.style.display = filteredFeatured.length ? "block" : "none";
  }
  if (moreProjectList) {
    const more = portfolioProjects.filter((p) => !p.featured);
    const filteredMore = activeCategory === "all" ? more : more.filter((p) => p.category === activeCategory);
    moreProjectList.replaceChildren(...filteredMore.map(createMoreProjectCard));
  }
}

function setupCategoryFilters() {
  const filterButtons = document.querySelectorAll("[data-category-filter]");
  if (!filterButtons.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", String(b === btn));
      });
      btn.classList.add("active");
      activeCategory = btn.dataset.categoryFilter;
      filterAndRenderProjects();
    });
  });
}

function setupAccordions() {
  document.querySelectorAll("[data-accordion] .accordion-item").forEach((item) => {
    const button = item.querySelector("button");
    button.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      button.setAttribute("aria-expanded", String(isOpen));
      button.lastElementChild.textContent = isOpen ? "−" : "+";
    });
  });

  document.querySelectorAll(".cert-collapsible").forEach((item) => {
    const button = item.querySelector(".cert-toggle");
    if (!button) return;

    button.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      button.setAttribute("aria-expanded", String(isOpen));
      const icon = button.querySelector(".cert-icon");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });
}

function openModal() {
  import('./assets/contact-stack.js?v=2').then(module => module.openContact());
}

function openCertModal(title, category, meta, certSrc, docSrc) {
  if (!certLightboxModal) return;
  lastFocusedElement = document.activeElement;
  const titleEl = certLightboxModal.querySelector("#cert-modal-title");
  const categoryEl = certLightboxModal.querySelector("#cert-modal-category");
  const metaEl = certLightboxModal.querySelector("#cert-modal-meta");
  const imgEl = certLightboxModal.querySelector("#cert-modal-img");
  const linkEl = certLightboxModal.querySelector("#cert-modal-link");

  if (titleEl) titleEl.textContent = title;
  if (categoryEl) categoryEl.textContent = category || "Certificate";
  if (metaEl) metaEl.textContent = meta || "";
  if (imgEl) {
    imgEl.src = certSrc;
    imgEl.alt = `${title} Certificate`;
  }
  if (linkEl) {
    linkEl.href = docSrc || certSrc;
    linkEl.textContent = (docSrc && docSrc.endsWith(".pdf")) ? "Open Original PDF" : "Open Original Asset";
  }

  certLightboxModal.hidden = false;
  document.body.classList.add("modal-open");
  certLightboxModal.querySelector(".modal-panel")?.focus();
}

function closeCertModal() {
  if (!certLightboxModal) return;
  certLightboxModal.hidden = true;
  document.body.classList.remove("modal-open");
  lastFocusedElement?.focus?.();
}

// Experience Icon SVGs matching Neo-Brutalist vector style
const expSvgs = {
  robot: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="2"></rect><path d="M12 8V4"></path><circle cx="12" cy="3" r="1" fill="currentColor"></circle><path d="M2 14h2"></path><path d="M20 14h2"></path><circle cx="9" cy="13" r="1" fill="currentColor"></circle><circle cx="15" cy="13" r="1" fill="currentColor"></circle><path d="M9 17h6"></path></svg>`,
  globe: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
  rocket: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 9V4s3.03.55 4 2c1.08 1.62 0 5 0 5"></path></svg>`,
  terminal: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`,
  film: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect><line x1="7" y1="2" x2="7" y2="22"></line><line x1="17" y1="2" x2="17" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="2" y1="7" x2="7" y2="7"></line><line x1="2" y1="17" x2="7" y2="17"></line><line x1="17" y1="17" x2="22" y2="17"></line><line x1="17" y1="7" x2="22" y2="7"></line></svg>`,
  chart: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
  branch: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>`,
  users: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
  zap: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`
};

// Experience Data Dictionary — Synchronized directly with LinkedIn
const experienceData = {
  "founding-engineer": {
    id: "founding-engineer",
    role: "Founding Engineer",
    org: "OBLIQ-in · Internship",
    program: "Startup Engineering & Open-Source Ecosystems",
    typeBadge: "Founding Role",
    badgeColor: "var(--lime)",
    iconEmoji: "⚡",
    iconSvg: expSvgs.terminal,
    iconBg: "var(--lime)",
    period: "Sep 2026 – Present · 2 mos",
    mode: "Remote • Internship",
    overview: "Spearheading early-stage technical engineering, architecture design, and open-source software workflows at OBLIQ-in under an internship engagement. Directing project management processes, scoping core feature backlogs, and collaborating across distributed engineering contributors to establish rigorous code review standards.",
    deliverables: [
      "Directed project management schedules, sprint milestones, and engineering deliverables across distributed developers.",
      "Architected modular full-stack application modules and established open-source Git contribution standards.",
      "Led code walkthroughs, pull request audits, and automated continuous integration checks for new feature sets.",
      "Bridged product requirement definitions with concrete technical implementation plans and milestone goals."
    ],
    technologies: ["Project Management", "Open-Source Development", "System Architecture", "Full-Stack Development", "Git", "Agile Execution"],
    keyCompetencies: ["Founding Engineering & Scoping", "Open-Source Workflow Design", "Agile Project Delivery", "Full-Stack Architecture"]
  },
  "junior-animator": {
    id: "junior-animator",
    role: "Junior Animator",
    org: "Vertex GDNA",
    program: "Digital Media Production & Computer Animation",
    typeBadge: "Full-time",
    badgeColor: "var(--purple)",
    iconEmoji: "🎬",
    iconSvg: expSvgs.film,
    iconBg: "var(--purple)",
    period: "Sep 2025 – Present · 1 yr 2 mos",
    mode: "On-site • Full-time",
    overview: "Working as a full-time Junior Animator at Vertex GDNA, crafting compelling 2D and computer animation sequences, stylized visual assets, and high-fidelity motion graphics. Collaborating on-site with creative leads to translate conceptual storyboards into dynamic visual narratives.",
    deliverables: [
      "Engineered 2D animation keyframes, in-betweens, and smooth motion timing curves for digital media productions.",
      "Constructed complex computer animation sequences, asset rigs, and digital illustrations matching strict visual guidelines.",
      "Collaborated on-site with creative directors and technical artists to iterate on animation polish and rendering output.",
      "Applied dynamic motion graphics techniques to produce high-impact, engaging visual storytelling."
    ],
    technologies: ["2D Animation", "Computer Animation", "Motion Graphics", "Visual Storytelling", "Keyframing", "Digital Art", "Creative Direction"],
    keyCompetencies: ["2D & Computer Animation", "Motion Aesthetics & Timing", "On-site Team Collaboration", "Visual Asset Production"]
  },
  "analyst-vankadel": {
    id: "analyst-vankadel",
    role: "Analyst",
    org: "VANKADEL",
    program: "Strategic Data Analytics & Systems Evaluation",
    typeBadge: "Analyst",
    badgeColor: "var(--cyan)",
    iconEmoji: "📊",
    iconSvg: expSvgs.chart,
    iconBg: "var(--cyan)",
    period: "Sep 2026 – Present · 2 mos",
    mode: "Remote",
    overview: "Conducting data analytics, technical research, and system evaluation at VANKADEL. Assessing operational workflows, modeling performance indicators, and formulating data-backed recommendations to guide strategic engineering and product decisions.",
    deliverables: [
      "Extracted, cleaned, and evaluated complex datasets to discover operational patterns and performance bottlenecks.",
      "Developed Python data exploration routines and statistical models for predictive systems evaluation.",
      "Synthesized analytical findings into actionable technical reports and executive summary dashboards.",
      "Recommended data-driven workflow optimizations to streamline platform and system efficiencies."
    ],
    technologies: ["Data Analytics", "Systems Evaluation", "Quantitative Modeling", "Python", "Process Optimization", "Research & Reporting"],
    keyCompetencies: ["Quantitative Data Analysis", "Platform Systems Evaluation", "Predictive Modeling", "Strategic Technical Reporting"]
  },
  "contributor-osci": {
    id: "contributor-osci",
    role: "Contributor - OSCI '26",
    org: "Open Source Connect",
    program: "Open Source Connect India (OSCI '26)",
    typeBadge: "Open Source",
    badgeColor: "var(--pink)",
    iconEmoji: "🚀",
    iconSvg: expSvgs.branch,
    iconBg: "var(--pink)",
    period: "Sep 2026 – Present · 2 mos",
    mode: "Remote • Open Source",
    overview: "Active open-source contributor participating in Open Source Connect India (OSCI '26) initiatives. Triaging repository issues, debugging software utilities, authoring documentation, and collaborating with developer teams to advance student developer tooling across the open-source ecosystem.",
    deliverables: [
      "Triaged community repository issues, resolved bugs, and submitted reviewed pull requests adhering to upstream coding conventions.",
      "Collaborated asynchronously with maintainers and student engineers across India to enhance developer toolkits.",
      "Authored clean setup documentation, architectural guides, and unit tests to simplify onboarding for new contributors.",
      "Championed atomic git commit hygiene, thorough code reviews, and reproducible bug reports."
    ],
    technologies: ["Open-Source Development", "Git & GitHub", "Code Reviews", "Issue Triage", "Technical Documentation", "CI/CD Workflows"],
    keyCompetencies: ["Open-Source Engineering", "Asynchronous Code Collaboration", "Technical Documentation", "GitHub Flow & CI/CD"]
  },
  "management-ecell": {
    id: "management-ecell",
    role: "Management Team",
    org: "E-Cell MITAOE",
    program: "Entrepreneurship & Innovation Cell",
    typeBadge: "Management",
    badgeColor: "var(--neon-orange)",
    iconEmoji: "👥",
    iconSvg: expSvgs.users,
    iconBg: "var(--neon-orange)",
    period: "Sep 2025 – Present · 1 yr 2 mos",
    mode: "On-site • Leadership",
    overview: "Serving in the core Management Team at the Entrepreneurship Cell (E-Cell) of MIT Academy of Engineering, Pune. Spearheading entrepreneurship development programs, startup pitch summits, venture incubators, and campus-wide innovation hackathons.",
    deliverables: [
      "Coordinated campus entrepreneurship initiatives, business plan competitions, and student founder masterclasses.",
      "Managed end-to-end event logistics, corporate sponsor outreach, and cross-functional student operations teams.",
      "Facilitated networking between early-stage student ventures and regional mentors, investors, and startup incubators.",
      "Fostered an active collegiate entrepreneurship culture driving interdisciplinary venture ideas on campus."
    ],
    technologies: ["Entrepreneurship", "Entrepreneurship Development", "Event Operations", "Team Leadership", "Stakeholder Management", "Strategic Planning"],
    keyCompetencies: ["Entrepreneurial Leadership", "Event Logistics & Operations", "Stakeholder & Sponsor Relations", "Ecosystem Building"]
  },
  "intern-vled-labs": {
    id: "intern-vled-labs",
    role: "Summer Intern @VLED Labs",
    org: "Vicharanashala (Lab for Education Design)",
    program: "Applied AI & Open-Source Education Systems",
    typeBadge: "Research Intern",
    badgeColor: "var(--electric-blue)",
    iconEmoji: "🤖",
    iconSvg: expSvgs.robot,
    iconBg: "var(--electric-blue)",
    period: "May 2026 – Jul 2026 · 3 mos",
    mode: "Remote • Internship",
    overview: "Completed summer research and technical development internship at Vicharanashala (Lab for Education Design / VLED Labs). Developed AI-driven learning tools and open-source simulation modules in collaboration with technical mentors, focusing on interactive education design.",
    deliverables: [
      "Implemented exploratory data analysis scripts and dataset preprocessing routines in Python with Pandas and NumPy.",
      "Built and tested RESTful API integrations for interactive education design modules using Node.js and Express.",
      "Integrated foundational machine learning algorithms to support personalized learning simulations.",
      "Collaborated on open-source educational repositories with clean commits and thorough technical documentation."
    ],
    technologies: ["Artificial Intelligence (AI)", "Open-Source Development", "Python", "Machine Learning", "Data Preprocessing", "REST APIs", "Git"],
    keyCompetencies: ["Applied AI & Data Preprocessing", "REST API Integration", "Open-Source Contribution", "Technical Research"]
  },
  "cisco-academy": {
    id: "cisco-academy",
    role: "Virtual Technical Trainee",
    org: "Cisco Networking Academy & MIT Academy of Engineering",
    program: "Systems Networking & Applied AI Training",
    typeBadge: "Technical Training",
    badgeColor: "var(--cyan)",
    iconEmoji: "🌐",
    iconSvg: expSvgs.globe,
    iconBg: "var(--cyan)",
    period: "2025 – 2026",
    mode: "Hybrid / Lab Training • MIT AOE",
    overview: "Completed extensive hands-on technical training through Cisco Networking Academy in partnership with MIT Academy of Engineering. Focused on deep architectural understanding of network topologies, packet analysis, socket communication, automated scripting, and modern artificial intelligence foundations.",
    deliverables: [
      "Analyzed IP routing protocols, packet flows, subnet topologies, and client-server socket communication architectures in simulated network environments.",
      "Developed Python automation scripts for data parsing, network configuration validation, and system telemetry modeling.",
      "Earned verified credentials in Introduction to Modern AI, Python Essentials 1, and Python Essentials 2.",
      "Conducted practical packet inspection labs using protocol analyzers to verify reliable, secure transmission workflows."
    ],
    technologies: ["Computer Networks", "Python Scripting", "Modern AI", "Socket Programming", "Network Protocols", "TCP/IP", "Wireshark", "Automation"],
    keyCompetencies: ["Network Architecture & Protocols", "Python Systems Automation", "Socket Communication", "Verified Industry Certifications"]
  }
};

// Aliases for legacy IDs and routes
experienceData["vicharanashala"] = experienceData["intern-vled-labs"];
experienceData["internship-vicharanashala"] = experienceData["intern-vled-labs"];
experienceData["training-cisco"] = experienceData["cisco-academy"];
experienceData["open-source"] = experienceData["contributor-osci"];
experienceData["opensource-contributor"] = experienceData["contributor-osci"];

function openExperienceModal(expId) {
  if (!experienceModal) return;
  const data = experienceData[expId];
  if (!data) return;

  lastFocusedElement = document.activeElement;

  const iconEl = experienceModal.querySelector("#exp-modal-icon");
  const badgeEl = experienceModal.querySelector("#exp-modal-badge");
  const periodEl = experienceModal.querySelector("#exp-modal-period");
  const titleEl = experienceModal.querySelector("#exp-modal-title");
  const orgEl = experienceModal.querySelector("#exp-modal-org");
  const modeEl = experienceModal.querySelector("#exp-modal-mode");
  const overviewEl = experienceModal.querySelector("#exp-modal-overview");
  const deliverablesEl = experienceModal.querySelector("#exp-modal-deliverables");
  const tagsEl = experienceModal.querySelector("#exp-modal-tags");
  const competenciesEl = experienceModal.querySelector("#exp-modal-competencies");

  if (iconEl) {
    iconEl.innerHTML = data.iconSvg || data.iconEmoji || "";
    iconEl.style.background = data.iconBg;
  }
  if (badgeEl) {
    badgeEl.textContent = data.typeBadge;
    badgeEl.style.background = data.badgeColor;
  }
  if (periodEl) periodEl.textContent = data.period;
  if (titleEl) titleEl.textContent = data.role;
  if (orgEl) orgEl.textContent = data.org;
  if (modeEl) modeEl.textContent = data.mode;
  if (overviewEl) overviewEl.textContent = data.overview;

  if (deliverablesEl) {
    deliverablesEl.innerHTML = data.deliverables
      .map((item) => `<li>${item}</li>`)
      .join("");
  }

  if (tagsEl) {
    tagsEl.innerHTML = data.technologies
      .map((tech) => `<span class="tech-pill">${tech}</span>`)
      .join("");
  }

  if (competenciesEl) {
    competenciesEl.innerHTML = data.keyCompetencies
      .map((comp) => `<span class="competency-pill">${expSvgs.zap}<span>${comp}</span></span>`)
      .join("");
  }

  experienceModal.hidden = false;
  document.body.classList.add("modal-open");
  experienceModal.querySelector(".modal-panel")?.focus();
}

function closeExperienceModal() {
  if (!experienceModal) return;
  experienceModal.hidden = true;
  document.body.classList.remove("modal-open");
  lastFocusedElement?.focus?.();
}

let lastFocusedSkillTile = null;

function openSkillModal(skillId, sourceElement) {
  const modal = document.querySelector("#skill-detail-modal");
  if (!modal || typeof skillsData === "undefined") return;

  const skill = skillsData.find((s) => s.id === skillId);
  if (!skill) return;

  lastFocusedSkillTile = sourceElement || document.activeElement;

  const titleEl = modal.querySelector("#skill-modal-title");
  const catEl = modal.querySelector("#skill-modal-category");
  const evidenceEl = modal.querySelector("#skill-modal-evidence");
  const explanationEl = modal.querySelector("#skill-modal-explanation");
  const applicationEl = modal.querySelector("#skill-modal-application");
  const exampleWrap = modal.querySelector("#skill-modal-example-wrap");
  const exampleEl = modal.querySelector("#skill-modal-example");
  const tagsEl = modal.querySelector("#skill-modal-tags");
  const repoWrap = modal.querySelector("#skill-modal-repo-wrap");

  if (titleEl) titleEl.textContent = skill.name;

  if (catEl) {
    catEl.textContent = skill.categoryLabel;
    const catMeta = typeof skillsCategories !== "undefined" ? skillsCategories.find((c) => c.id === skill.category) : null;
    catEl.style.background = catMeta ? catMeta.badgeColor : "var(--lime)";
  }

  if (evidenceEl) {
    evidenceEl.textContent = skill.evidence;
    evidenceEl.className = `evidence-tag evidence-${skill.evidence.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
  }

  if (explanationEl) {
    explanationEl.textContent = skill.explanation || skill.description || "";
  }

  if (applicationEl) {
    applicationEl.textContent = skill.application || "Applied across scalable software workflows, data pipelines, or algorithmic implementations.";
  }

  if (exampleWrap && exampleEl) {
    if (skill.example) {
      exampleWrap.hidden = false;
      exampleEl.textContent = skill.example;
    } else {
      exampleWrap.hidden = true;
    }
  }

  if (tagsEl) {
    tagsEl.innerHTML = (skill.tags || []).map((t) => `<span class="tech-pill">${t}</span>`).join("");
  }

  if (repoWrap) {
    if (skill.repoUrl) {
      repoWrap.innerHTML = `
        <a href="${skill.repoUrl}" target="_blank" rel="noopener noreferrer" class="skill-modal-repo-btn">
          <span>Demonstrated in ${skill.repoName}</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </a>
      `;
    } else {
      repoWrap.innerHTML = "";
    }
  }

  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".modal-panel")?.focus();
}

function closeSkillModal() {
  const modal = document.querySelector("#skill-detail-modal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocusedSkillTile && typeof lastFocusedSkillTile.focus === "function") {
    lastFocusedSkillTile.focus();
  }
}

// Grow the stems behind the label without changing the dock's layout.
function setupOvergrow(button) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let garden = null;
  let items = [];
  let cleanupTimer = 0;

  function stopAll() {
    clearTimeout(cleanupTimer);
    cleanupTimer = 0;
    for (const item of items) item.anim?.cancel();
  }

  function currentProgress(item) {
    const cs = getComputedStyle(item.el);
    if (item.kind === 'vine') {
      const off = parseFloat(cs.strokeDashoffset);
      return Number.isFinite(off) ? Math.max(0, Math.min(1, 1 - off)) : 0;
    }
    const m = cs.transform;
    if (!m || m === 'none') return 1;
    const match = m.match(/matrix\(([^)]+)\)/);
    if (!match) return 0;
    const [a, b] = match[1].split(',').map(Number);
    return Math.max(0, Math.min(1, Math.hypot(a, b)));
  }

  function buildGarden(seed) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 134 44');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const stem = (path, delay) => `<path class="vine" data-delay="${delay}" data-dur="480" d="${path}" pathLength="1"/>`;
    const leaf = (x, y, angle, delay) => `<g transform="translate(${x} ${y}) rotate(${angle})">
      <path class="bud" data-delay="${delay}" data-dur="260" fill="#309652" stroke="#18532d" stroke-width=".5" d="M0 0Q-6 -4 0 -9Q5 -4 0 0"/></g>`;
    const bloom = (x, y, delay) => `<g transform="translate(${x} ${y})"><g class="bud" data-delay="${delay}" data-dur="260">
      ${[0, 72, 144, 216, 288].map(a => `<ellipse transform="rotate(${a})" cy="-3.2" rx="2" ry="3" fill="#fff5dc"/>`).join('')}
      <circle r="1.9" fill="#ffba27"/></g></g>`;
    svg.innerHTML = [0, 1].map(side => {
      const start = side ? 134 - seed : seed;
      const delay = side * 65;
      return `<g transform="${side ? 'translate(134 0) scale(-1 1)' : 'translate(0 0)'}">
        ${stem(`M${start} 44 Q54 34 33 38 C12 42 19 25 8 20`, delay)}
        ${stem('M16 30 Q10 13 23 9 T45 7', delay + 310)}
        ${stem('M34 38 Q27 30 22 33', delay + 205)}
        ${leaf(45, 37, -55, delay + 195)}${leaf(30, 38, 68, delay + 275)}
        ${leaf(16, 30, -78, delay + 370)}${leaf(15, 17, 65, delay + 510)}
        ${leaf(26, 8, -65, delay + 610)}${leaf(35, 6, 120, delay + 680)}
        ${bloom(8, 20, delay + 475)}${bloom(22, 33, delay + 635)}${bloom(45, 7, delay + 790)}
      </g>`;
    }).join('');
    return svg;
  }

  function grow(event) {
    if (reduced.matches) return;
    if (garden && !cleanupTimer && event.type !== 'pointerdown') return;

    if (garden && cleanupTimer && event.type !== 'pointerdown') {
      const states = items.map(it => ({ ...it, p: currentProgress(it) }));
      stopAll();
      items = states.map(it => {
        const { el, delay, dur, kind, p } = it;
        const from = kind === 'vine' ? { strokeDashoffset: 1 - p } : { transform: `scale(${p})`, transformOrigin: '0 0' };
        const to = kind === 'vine' ? { strokeDashoffset: 0 } : { transform: 'scale(1)', transformOrigin: '0 0' };
        const rem = Math.max(80, Math.round((1 - p) * dur));
        const wait = p > 0.01 ? 0 : Math.max(0, Math.round(delay * 0.45));
        const anim = el.animate([from, to], {
          duration: rem,
          delay: wait,
          fill: 'both',
          easing: kind === 'vine' ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.2, 1.5, 0.5, 1)'
        });
        return { el, delay, dur, end: delay + dur, kind, anim };
      });
      return;
    }

    stopAll();
    garden?.remove();
    const rect = button.getBoundingClientRect();
    const seed = event.type === 'pointerdown'
      ? Math.max(12, Math.min(122, (event.clientX - rect.left) * 134 / rect.width)) : 67;
    garden = buildGarden(seed);
    button.append(garden);
    items = [...garden.querySelectorAll('.vine, .bud')].map(el => {
      const kind = el.classList.contains('vine') ? 'vine' : 'bud';
      const delay = Number(el.dataset.delay || 0);
      const dur = Number(el.dataset.dur || 300);
      const frames = kind === 'vine'
        ? [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]
        : [{ transform: 'scale(0)', transformOrigin: '0 0' }, { transform: 'scale(1)', transformOrigin: '0 0' }];
      const anim = el.animate(frames, {
        duration: dur,
        delay,
        fill: 'both',
        easing: kind === 'vine' ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.2, 1.5, 0.5, 1)'
      });
      return { el, delay, dur, end: delay + dur, kind, anim };
    });
  }

  function clear() {
    if (!garden || cleanupTimer) return;
    const activeGarden = garden;
    const states = items.map(it => ({ ...it, p: currentProgress(it) }));
    stopAll();
    const maxEnd = Math.max(0, ...states.filter(s => s.p > 0.005).map(s => s.end));
    let finishAt = 0;

    items = states.map(it => {
      const { el, delay, dur, end, kind, p } = it;
      if (p <= 0.005) {
        if (kind === 'vine') el.style.strokeDashoffset = '1';
        else el.style.transform = 'scale(0)';
        return { el, delay, dur, end, kind, anim: null };
      }
      const backDelay = Math.max(0, Math.round((maxEnd - end) * 0.72));
      const backDur = Math.max(85, Math.round(p * dur * 0.72));
      finishAt = Math.max(finishAt, backDelay + backDur);
      const from = kind === 'vine' ? { strokeDashoffset: 1 - p } : { transform: `scale(${p})`, transformOrigin: '0 0' };
      const to = kind === 'vine' ? { strokeDashoffset: 1 } : { transform: 'scale(0)', transformOrigin: '0 0' };
      const anim = el.animate([from, to], {
        duration: backDur,
        delay: backDelay,
        fill: 'both',
        easing: 'cubic-bezier(0.4, 0, 0.6, 1)'
      });
      return { el, delay, dur, end, kind, anim };
    });

    cleanupTimer = setTimeout(() => {
      cleanupTimer = 0;
      if (garden === activeGarden) {
        activeGarden.remove();
        garden = null;
        items = [];
      }
    }, finishAt + 40);
  }

  button.addEventListener('pointerenter', grow);
  button.addEventListener('pointerdown', grow);
  button.addEventListener('focus', grow);
  button.addEventListener('pointerleave', clear);
  button.addEventListener('blur', clear);
}

// Complete modal setup with keyboard focus trap
function setupModals() {
  document.querySelectorAll('.navbar .touch-button').forEach(setupOvergrow);
  const triggers = '[data-open-modal], a[href="contact.html"], a[href="#contact"]';
  document.querySelectorAll(triggers).forEach(el=>el.setAttribute('aria-haspopup','dialog'));
  document.addEventListener('click', event=>{
    if(!event.target.closest(triggers))return;
    event.preventDefault();
    openModal();
  },true);
  if(location.hash==='#contact'){
    history.replaceState(null,'',location.pathname+location.search);
    openModal();
  }

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => {

      closeProjectModal();
      closeExperienceModal();
      closeSkillModal();
    });
  });

  document.querySelectorAll("[data-close-skill-modal]").forEach((button) => {
    button.addEventListener("click", closeSkillModal);
  });

  // Certificate lightbox trigger for both Competitions and Certifications cards
  document.querySelectorAll(".comp-card[data-cert-src], .compact-cert-card[data-cert-src]").forEach((card) => {
    card.addEventListener("click", (e) => {
      // If clicking directly on a child external link, don't intercept unless wanted
      if (e.target.closest("a") && !e.target.closest(".comp-cert-overlay")) {
        return;
      }
      const title = card.getAttribute("data-cert-title") || card.querySelector(".comp-title, .compact-cert-title")?.textContent?.trim() || "Certificate";
      const category = card.getAttribute("data-cert-category") || card.querySelector(".cert-issuer-badge")?.textContent?.trim() || "Credential";
      const meta = card.getAttribute("data-cert-meta") || card.querySelector(".comp-organizer, .compact-cert-meta")?.textContent?.trim() || "";
      const src = card.getAttribute("data-cert-src");
      const doc = card.getAttribute("data-cert-doc") || src;
      if (src) {
        openCertModal(title, category, meta, src, doc);
      }
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (!e.target.closest("a")) {
          e.preventDefault();
          card.click();
        }
      }
    });
  });

  document.querySelectorAll("[data-close-cert-modal]").forEach((button) => {
    button.addEventListener("click", closeCertModal);
  });

  // Experience / Internship cards trigger
  document.querySelectorAll(".experience-card[data-exp-id]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const expId = card.getAttribute("data-exp-id");
      if (expId) {
        openExperienceModal(expId);
      }
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (!e.target.closest("a")) {
          e.preventDefault();
          card.click();
        }
      }
    });
  });

  document.querySelectorAll("[data-close-exp-modal]").forEach((button) => {
    button.addEventListener("click", closeExperienceModal);
  });

  document.addEventListener("keydown", (event) => {

    const isProjectOpen = projectModal && !projectModal.hidden;
    const isCertOpen = certLightboxModal && !certLightboxModal.hidden;
    const isExpOpen = experienceModal && !experienceModal.hidden;
    const skillModal = document.querySelector("#skill-detail-modal");
    const isSkillOpen = skillModal && !skillModal.hidden;

    if (event.key === "Escape") {

      if (isProjectOpen) closeProjectModal();
      if (isCertOpen) closeCertModal();
      if (isExpOpen) closeExperienceModal();
      if (isSkillOpen) closeSkillModal();
      return;
    }

    // Modal Focus Trap
    if (event.key === "Tab" && (isProjectOpen || isCertOpen || isExpOpen || isSkillOpen)) {
      const activeModal = isProjectOpen ? projectModal : isCertOpen ? certLightboxModal : isExpOpen ? experienceModal : skillModal;
      const focusables = activeModal.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;

      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === firstFocusable) {
          lastFocusable.focus();
          event.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          firstFocusable.focus();
          event.preventDefault();
        }
      }
    }
  });
}

function setupAboutJump() {
  document.querySelector("[data-open-about]")?.addEventListener("click", () => {
    document.querySelector("#about")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function setupActiveNavigation() {
  const currentPage = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

// Dynamic profile role shuffling: cycles through distinct roles with neo-brutalist placard flip
function setupDynamicProfile() {
  const status = document.querySelector("#profile-status");
  const score = document.querySelector("#profile-score");
  const rolePlacard = document.querySelector("#role-placard");
  const rolePrefix = document.querySelector("#role-prefix");
  const tagline = document.querySelector("#profile-tagline");

  if (!rolePlacard || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const states = [
    {
      role: "AI/ML Engineer",
      prefix: "I build as an",
      status: "Focus: AI/ML & Deep Learning",
      score: "Active",
      tagline: "Applied Machine Learning · Computer Vision · Full-Stack Systems"
    },
    {
      role: "Full-Stack Developer",
      prefix: "I build as a",
      status: "Focus: Full-Stack Web & APIs",
      score: "Active",
      tagline: "Scalable Web Systems · Distributed APIs · Clean Architectures"
    },
    {
      role: "Computer Vision Engineer",
      prefix: "I build as a",
      status: "Focus: Real-Time CV & Tracking",
      score: "Active",
      tagline: "OpenCV · MediaPipe · Gesture Physics · PyTorch"
    },
    {
      role: "Agentic Systems Builder",
      prefix: "I build as an",
      status: "Focus: Autonomous AI Workflows",
      score: "Active",
      tagline: "LangGraph · Multi-Agent Orchestration · RAG Pipelines"
    }
  ];

  let index = 0;

  window.setInterval(() => {
    index = (index + 1) % states.length;
    const elementsToAnimate = [rolePlacard, rolePrefix, status, tagline].filter(Boolean);
    elementsToAnimate.forEach((element) => element.classList.add("changing"));

    window.setTimeout(() => {
      const state = states[index];
      if (rolePlacard) rolePlacard.textContent = state.role;
      if (rolePrefix) rolePrefix.textContent = state.prefix;
      if (status) status.textContent = state.status;
      if (score) score.textContent = state.score;
      if (tagline) tagline.textContent = state.tagline;
    }, 160);

    window.setTimeout(() => {
      elementsToAnimate.forEach((element) => element.classList.remove("changing"));
    }, 380);
  }, 2400);
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function setupImagePerformance() {
  document.querySelectorAll("img").forEach((image) => {
    image.decoding = "async";
    if (!image.hasAttribute("loading")) {
      image.loading = "lazy";
    }
  });
}

function setupRevealAnimations() {
  const cards = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.02, rootMargin: "20px" }
  );

  cards.forEach((card, index) => {
    card.style.transitionDelay = `${Math.min((index % 6) * 50, 250)}ms`;
    observer.observe(card);
  });
}

function setupImageFallback() {
  const profileImage = document.querySelector(".profile-frame img");
  profileImage?.addEventListener("error", () => {
    profileImage.style.display = "none";
  });
}

// Simultaneous count-up animation for hero stat numbers (15+, 10+, 30+)
function setupHeroStatCounters() {
  const statElements = document.querySelectorAll(".hero-stat-number[data-target]");
  if (!statElements.length) return;

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const duration = 1000;

  function animateSimultaneously() {
    let startTimestamp = null;
    function step(timestamp) {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);

      statElements.forEach((el) => {
        const target = parseInt(el.getAttribute("data-target"), 10);
        const current = Math.floor(easeOut * target);
        el.textContent = `${current}+`;
      });

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        statElements.forEach((el) => {
          const target = el.getAttribute("data-target");
          el.textContent = `${target}+`;
        });
      }
    }
    requestAnimationFrame(step);
  }

  const statsGrid = document.querySelector(".hero-stats-grid");
  if (!statsGrid || !("IntersectionObserver" in window)) {
    animateSimultaneously();
    return;
  }

  let animated = false;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          window.setTimeout(animateSimultaneously, 120);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  observer.observe(statsGrid);
}

// ==========================================================================
// Categorized Skills Dashboard Logic
// ==========================================================================
function setupSkillsDashboard() {
  const skillsContainer = document.querySelector("#skills-container");
  if (!skillsContainer || typeof skillsData === "undefined" || typeof skillsCategories === "undefined") return;

  // Calculate dynamic category overview counts
  const aiMlCount = skillsData.filter(s => s.category === "ai-ml").length;
  const devCount = skillsData.filter(s => s.category === "programming" || s.category === "full-stack").length;
  const dataCount = skillsData.filter(s => s.category === "data-science" || s.category === "computer-vision").length;
  const systemsCount = skillsData.filter(s => s.category === "tools" || s.category === "advanced-ai" || s.category === "networking" || s.category === "game-dev" || s.category === "cs-fundamentals" || s.category === "practices").length;
  const totalCount = skillsData.length;

  const countAiEl = document.querySelector("#count-ai-ml");
  const countDevEl = document.querySelector("#count-dev");
  const countDataEl = document.querySelector("#count-data");
  const countSysEl = document.querySelector("#count-systems");
  const totalCountEl = document.querySelector("#total-skills-count");
  const visibleCountEl = document.querySelector("#visible-skills-count");

  if (countAiEl) countAiEl.textContent = `${aiMlCount} Skills`;
  if (countDevEl) countDevEl.textContent = `${devCount} Skills`;
  if (countDataEl) countDataEl.textContent = `${dataCount} Skills`;
  if (countSysEl) countSysEl.textContent = `${systemsCount} Skills`;
  if (totalCountEl) totalCountEl.textContent = totalCount;

  // Render category filter pills dynamically with computed counts
  const filterBar = document.querySelector("#skills-filter-bar");
  if (filterBar) {
    let pillsHtml = `
      <button type="button" class="skill-filter-pill active" data-skill-filter="all">
        All <span class="pill-count">${totalCount}</span>
      </button>
    `;

    skillsCategories.forEach(cat => {
      const catCount = skillsData.filter(s => s.category === cat.id).length;
      pillsHtml += `
        <button type="button" class="skill-filter-pill" data-skill-filter="${cat.id}">
          ${cat.title} <span class="pill-count">${catCount}</span>
        </button>
      `;
    });

    filterBar.innerHTML = pillsHtml;
  }

  // Interactive Filter & Search state
  let activeCategory = "all";
  let searchQuery = "";

  const searchInput = document.querySelector("#skills-search-input");
  const clearSearchBtn = document.querySelector("#skills-clear-search");

  // Colorful neo-brutalist KPI tile palette: Lime, Pink, Cyan, Purple, Orange, Blue
  const colorPalette = [
    "tile-color-lime",
    "tile-color-pink",
    "tile-color-cyan",
    "tile-color-purple",
    "tile-color-orange",
    "tile-color-blue"
  ];

  function renderSkills() {
    const q = searchQuery.trim().toLowerCase();
    let totalVisible = 0;
    let html = "";

    skillsCategories.forEach((cat, catIdx) => {
      // Check if category matches active filter
      if (activeCategory !== "all" && activeCategory !== cat.id) {
        return;
      }

      // Filter skills within category
      const matchedSkills = skillsData.filter((skill) => {
        if (skill.category !== cat.id) return false;
        if (!q) return true;

        const nameMatch = skill.name.toLowerCase().includes(q);
        const descMatch = (skill.explanation || skill.description || "").toLowerCase().includes(q);
        const appMatch = (skill.application || "").toLowerCase().includes(q);
        const exampleMatch = (skill.example || "").toLowerCase().includes(q);
        const tagMatch = (skill.tags || []).some((t) => t.toLowerCase().includes(q));
        const evidenceMatch = (skill.evidence || "").toLowerCase().includes(q);
        const catMatch = (skill.categoryLabel || "").toLowerCase().includes(q);
        return nameMatch || descMatch || appMatch || exampleMatch || tagMatch || evidenceMatch || catMatch;
      });

      if (matchedSkills.length > 0) {
        totalVisible += matchedSkills.length;

        html += `
          <section class="skills-category-block reveal visible" aria-labelledby="cat-${cat.id}">
            <div class="skills-category-header">
              <div class="skills-category-title-wrap">
                <span class="skills-category-icon-badge" style="background: ${cat.badgeColor};" aria-hidden="true">
                  ${cat.iconSvg}
                </span>
                <h2 id="cat-${cat.id}" class="skills-category-title">${cat.title}</h2>
              </div>
              <span class="skills-category-pill" style="background: ${cat.badgeColor};">${cat.badgeLabel}</span>
            </div>
            <p class="skills-category-desc">${cat.description}</p>

            <div class="skills-kpi-grid">
              ${matchedSkills.map((skill, idx) => {
                const colorClass = colorPalette[(catIdx + idx) % colorPalette.length];
                return `
                  <button 
                    type="button" 
                    class="skill-kpi-tile ${colorClass}" 
                    data-skill-id="${skill.id}" 
                    aria-haspopup="dialog" 
                    aria-label="View details for ${skill.name}">
                    <span class="skill-tile-name">${skill.name}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }
    });

    if (visibleCountEl) visibleCountEl.textContent = totalVisible;

    if (totalVisible === 0) {
      skillsContainer.innerHTML = "";
    } else {
      skillsContainer.innerHTML = html;
    }
  }

  // Click delegation for skill tiles
  skillsContainer.addEventListener("click", (e) => {
    const tile = e.target.closest(".skill-kpi-tile");
    if (!tile) return;
    const skillId = tile.getAttribute("data-skill-id");
    if (skillId) {
      openSkillModal(skillId, tile);
    }
  });

  // Filter pill click listener
  filterBar?.addEventListener("click", (e) => {
    const pill = e.target.closest(".skill-filter-pill");
    if (!pill) return;

    filterBar.querySelectorAll(".skill-filter-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeCategory = pill.dataset.skillFilter || "all";
    renderSkills();
  });

  // Search input listener
  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    if (clearSearchBtn) {
      clearSearchBtn.hidden = !searchQuery;
    }
    renderSkills();
  });

  // Clear search button
  clearSearchBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.hidden = true;
    searchInput?.focus();
    renderSkills();
  });

  // Initial render
  renderSkills();
}

document.addEventListener("DOMContentLoaded", () => {
  setupHeader();
  setupShowcase();
  setupActiveNavigation();
  setupAccordions();
  setupModals();
  setupAboutJump();
  setupDynamicProfile();
  setupHeroStatCounters();
  setupImagePerformance();
  setupRevealAnimations();
  setupImageFallback();
  setupCategoryFilters();
  filterAndRenderProjects();
  setupSkillsDashboard();
});

function setupHeader() {
  const menu = document.querySelector(".more");
  const trigger = menu.querySelector("summary");
  const panel = menu.querySelector("div");
  const mobile = matchMedia("(max-width: 860px)");
  const primary = document.querySelectorAll(".primary > a");
  function arrangeLinks() {
    menu.open = false;
    if (mobile.matches) panel.prepend(...primary);
    else menu.before(...primary);
  }
  arrangeLinks();
  mobile.addEventListener("change", arrangeLinks);
  // Adapted from Vanilla UI Kit Menu's trigger and outside-pointer handlers.
  document.addEventListener("pointerdown", e => {
    if (!e.composedPath().includes(menu)) menu.open = false;
  });
  menu.addEventListener("focusout", e => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
  menu.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      menu.open = false;
      trigger.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      menu.open = true;
      const links = [...panel.children];
      const i = links.indexOf(e.target);
      links[e.key === "ArrowDown" ? (i + 1) % links.length : (i <= 0 ? links.length : i) - 1].focus();
    }
  });
}

function setupShowcase() {
  const previews = document.querySelector(".previews");
  if (!previews) return;
  for (const project of portfolioProjects.slice(0, 2)) {
    const button = document.createElement("button");
    button.className = "preview reveal";
    button.setAttribute("aria-label", "Open case study for " + project.title);
    button.innerHTML = `<span class="cover ${project.id}">
      <img src="assets/${project.id}.svg" alt="">
      <strong>${project.title}</strong><i aria-hidden="true">↗</i></span>
      <small>${project.categoryLabel}</small>${project.tagline}`;
    button.onclick = () => openCaseStudyModal(project);
    previews.append(button);
  }

  const canvas = document.querySelector(".terrain canvas");
  const ctx = canvas.getContext("2d");
  const {sin, cos, exp} = Math;
  let scene = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f04b24";
    ctx.beginPath();
    ctx.arc(970, 342, 244, 0, Math.PI * 2);
    ctx.fill();
    // Project successive ridges back to front, clearing hidden points per column.
    ctx.fillStyle = "#161615";
    for (let x = 0; x < 1600; x += 6) {
      const u = x / 1600;
      const edge = Math.min(1, u * 6, (1 - u) * 8);
      for (let j = 0; j < 165; j++) {
        const z = j / 165;
        const t = 10*u + scene*2;
        const peak = (c, w) => exp(-(((u-c)/w)**2));
        const h = 380*peak(.65+.14*sin(z*9+scene),.18) + 218*peak(.29+.13*cos(z*8),.14)
          + 148*peak(.92,.1) + 53*sin(t*2+z*10) + 27*cos(t*4-z*16) + 15*sin(t*7+z*26);
        const y = 730 + 338*z - h*(1-z**2) + 52*sin(z*13+t);
        const fade = edge * Math.min(1, (165-j)/27);
        if (j === 0) ctx.clearRect(x-3,y,6,1120-y);
        const r = (.9 + 1.55*z + .65*cos(t+z*14)) * fade;
        ctx.beginPath();
        ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fill();
      }
    }
  }
  draw();
  document.querySelector(".terrain button").onclick = () => {
    scene = (scene + 1) % 3;
    draw();
    document.querySelector(".terrain figcaption span").textContent =
      "Fig. 0" + (scene + 1) + " — " + ["Neural Terrain","Signal Ridge","Latent Valley"][scene];
  };
}

// Decorative loops only. The name reel and user-controlled players manage their own playback.
(() => {
  const selector = '.masked-heading video[autoplay], .skills-wordmark video[autoplay], .cert-garden, .badge-heading video[autoplay]';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new WeakSet();
  function sync(video) {
    if (document.hidden || reduced.matches || !visible.has(video)) video.pause();
    else if (video.paused) video.play().catch(() => {});
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting) visible.add(video);
      else visible.delete(video);
      sync(video);
      if (!video.isConnected) observer.unobserve(video);
    }
  });
  document.querySelectorAll(selector).forEach(video => observer.observe(video));
  document.addEventListener('loadedmetadata', ({target}) => {
    if (target.matches?.(selector)) observer.observe(target);
  }, true);
  const update = () => document.querySelectorAll(selector).forEach(sync);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
})();
