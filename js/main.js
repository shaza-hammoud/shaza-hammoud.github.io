(function () {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");
  const scrollProgress = document.getElementById("scroll-progress");
  const yearEl = document.getElementById("current-year");
  const toastEl = document.getElementById("toast");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------------------------------
  // 1. Toast Helper
  // --------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("visible");
    }, 2400);
  }

  const cfg = window.PORTFOLIO_CONFIG || {};
  const fullName = (cfg.fullName || "Shaza Hammoud").trim();
  const contactEmail = (
    cfg.email ||
    ((cfg.emailUser && cfg.emailDomain) ? (cfg.emailUser + "@" + cfg.emailDomain) : "")
  ).trim();
  const username = (cfg.githubUsername || "").trim();
  const isConfigured = Boolean(username && username !== "YOUR_GITHUB_USERNAME");
  const githubOrigin = "https://" + "github.com";

  const contactEmailLink = document.getElementById("contact-email-link");
  const contactEmailCopy = document.getElementById("contact-email-copy");
  if (contactEmailLink) {
    contactEmailLink.href = "mailto:" + contactEmail;
    contactEmailLink.textContent = contactEmail;
  }
  if (contactEmailCopy) {
    contactEmailCopy.setAttribute("data-copy", contactEmail);
  }

  function scrollToTarget(hash) {
    if (!hash || hash === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.querySelectorAll('a[href="#top"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      scrollToTarget("#top");
    });
  });

  function safeGetStorage(key, fallback) {
    try {
      return window.localStorage.getItem(key) || fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Storage unavailable in restricted browser contexts
    }
  }

  // --------------------------------------------------------------------------
  // 2. Theme Toggle (Obsidian Dark Default / Blueprint Light)
  // --------------------------------------------------------------------------
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      const icon = themeToggle.querySelector(".theme-icon");
      if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
    }
  }

  const savedTheme = safeGetStorage("shaza_arch_theme", "dark");
  applyTheme(savedTheme);

  let redrawStaticCanvas = null;

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    safeSetStorage("shaza_arch_theme", next);
    applyTheme(next);
    if (typeof redrawStaticCanvas === "function") {
      redrawStaticCanvas();
    }
    showToast(next === "dark" ? "THEME // OBSIDIAN DARK" : "THEME // BLUEPRINT LIGHT");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // --------------------------------------------------------------------------
  // 3. Mobile Nav & Scroll Progress
  // --------------------------------------------------------------------------
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  window.addEventListener("scroll", function () {
    if (!scrollProgress) return;
    const h = document.documentElement;
    const maxScroll = h.scrollHeight - h.clientHeight;
    const pct = maxScroll > 0 ? (h.scrollTop / maxScroll) * 100 : 0;
    scrollProgress.style.width = pct.toFixed(2) + "%";
  }, { passive: true });

  // --------------------------------------------------------------------------
  // 4. Geometric Node Mesh Canvas Background
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("blueprint-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: -9999, y: -9999 };

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(54, Math.max(22, Math.floor((width * height) / 28000)));
      nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: Math.random() * 1.4 + 1.1
        });
      }
    }

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    resizeCanvas();
    window.addEventListener("resize", function () {
      resizeCanvas();
      if (reducedMotion) {
        drawMesh(false);
      }
    });
    window.addEventListener("mousemove", function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    function drawMesh(animate) {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute("data-theme") === "light";
      const nodeColor = isLight ? "rgba(2, 132, 199, 0.35)" : "rgba(56, 189, 248, 0.45)";
      const maxDist = 148;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (animate) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.14 : 0.18);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = isLight
              ? "rgba(2, 132, 199, " + alpha.toFixed(3) + ")"
              : "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        if (animate) {
          const mdx = n.x - mouse.x;
          const mdy = n.y - mouse.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < 170) {
            const mAlpha = (1 - mdist / 170) * 0.3;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = "rgba(129, 140, 248, " + mAlpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      if (animate) {
        requestAnimationFrame(function () { drawMesh(true); });
      }
    }

    if (reducedMotion) {
      redrawStaticCanvas = function () { drawMesh(false); };
    }
    drawMesh(!reducedMotion);
  }

  // --------------------------------------------------------------------------
  // 5. Cursor-Tracking Spotlight on Bento Cards
  // --------------------------------------------------------------------------
  document.querySelectorAll(".spotlight-card").forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
  });

  // --------------------------------------------------------------------------
  // 6. Scroll Reveal Observer
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  // --------------------------------------------------------------------------
  // 7. Hero Interactive Architecture Inspector (Tabs + SVG Topology + Console)
  // --------------------------------------------------------------------------
  const archTabs = document.querySelectorAll(".arch-tab");
  const archViews = document.querySelectorAll(".arch-view");

  function switchArchTab(panelName) {
    archTabs.forEach(function (t) {
      const isMatch = t.getAttribute("data-panel") === panelName;
      t.classList.toggle("active", isMatch);
      t.setAttribute("aria-selected", String(isMatch));
    });
    archViews.forEach(function (v) {
      v.classList.toggle("active", v.id === "panel-" + panelName);
    });
  }

  archTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      switchArchTab(tab.getAttribute("data-panel"));
    });
  });

  const heroConsoleBtn = document.getElementById("hero-console-btn");
  if (heroConsoleBtn) {
    heroConsoleBtn.addEventListener("click", function () {
      switchArchTab("console");
      const inp = document.getElementById("console-input");
      if (inp) inp.focus();
    });
  }

  // Interactive SVG Nodes
  const LAYER_DETAILS = {
    analysis: {
      badge: "01 // ANALYSIS",
      edge: "edge-1",
      desc: "Translates business objectives into formal IEEE-830 SRS specifications, unambiguous business rules, UML behavioral & structural diagrams, and traceable process flows."
    },
    backend: {
      badge: "02 // LOGIC",
      edge: "edge-2",
      desc: "Engineers clean PHP/Laravel MVC workflows, thin controllers, dedicated domain service layers, and object-oriented structures in C++, Java, and Python."
    },
    database: {
      badge: "03 // DATA",
      edge: "edge-3",
      desc: "Architects normalized 3NF relational schemas across SQL Server, MySQL, and SQLite with enforced foreign-key constraints, ERDs, and analytical reporting SQL."
    },
    qa: {
      badge: "04 // VERIFY",
      edge: "edge-4",
      desc: "Validates software reliability through structured QA Test Plans, boundary-value test suites, Requirements Traceability Matrices (RTM), defect reports, and automated Python/Linux checks."
    },
    core: {
      badge: "CORE // SDLC",
      edge: null,
      desc: "Operates cleanly inside Agile/Scrum and structured SDLC workflows—aligning technical documentation, database integrity, implementation, and functional verification."
    }
  };

  const topoNodes = document.querySelectorAll(".topo-node");
  const topoBadge = document.getElementById("topo-badge");
  const topoDesc = document.getElementById("topo-desc");

  function selectTopoLayer(layerKey) {
    const info = LAYER_DETAILS[layerKey];
    if (!info) return;
    topoNodes.forEach(function (n) {
      n.classList.toggle("active", n.getAttribute("data-layer") === layerKey);
    });
    document.querySelectorAll(".topo-edge").forEach(function (e) {
      e.classList.toggle("active-edge", info.edge ? e.id === info.edge : true);
    });
    if (topoBadge) topoBadge.textContent = info.badge;
    if (topoDesc) topoDesc.textContent = info.desc;
  }

  topoNodes.forEach(function (node) {
    node.addEventListener("click", function () {
      selectTopoLayer(node.getAttribute("data-layer"));
    });
    node.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectTopoLayer(node.getAttribute("data-layer"));
      }
    });
  });

  // Interactive Console Shell
  const consoleOutput = document.getElementById("console-output");
  const consoleForm = document.getElementById("console-form");
  const consoleInput = document.getElementById("console-input");

  function appendConsole(text, cls) {
    if (!consoleOutput) return;
    const div = document.createElement("div");
    div.className = "console-line" + (cls ? " " + cls : "");
    div.textContent = text;
    consoleOutput.appendChild(div);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
  }

  function runConsoleCommand(raw) {
    const cmd = (raw || "").trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      if (consoleOutput) consoleOutput.innerHTML = "";
      appendConsole("// Console cleared. Type 'help' for available commands.", "muted");
      return;
    }

    appendConsole("shaza@arch:~$ " + cmd);

    if (cmd === "help") {
      appendConsole("Commands: whoami | stack | systems | contact | theme | clear", "accent");
    } else if (cmd === "whoami") {
      appendConsole(fullName + " — Software Engineer & System Analyst", "accent");
      appendConsole("Role History: GlobeTechnologyProviders | Bachelor's Degree in Software Engineering & Information Systems");
    } else if (cmd === "stack") {
      appendConsole("Web: PHP, Laravel, MVC, HTML5, CSS3, JavaScript", "ok");
      appendConsole("Data: SQL, MySQL, SQL Server, SQLite, ERD (3NF)", "ok");
      appendConsole("Analysis & QA: SRS, UML, DFD, Functional Testing, Python, Linux, C++/Java", "ok");
    } else if (cmd === "systems") {
      appendConsole("[SYS-01] land-trip-booking-laravel (PHP / Laravel / MySQL)", "accent");
      appendConsole("[SYS-02] library-system-srs-uml (IEEE-830 SRS / UML / DFD)", "accent");
      appendConsole("[SYS-03] hospital-db-architecture-sql (10-Table 3NF SQL)", "accent");
      appendConsole("[SYS-04] qa-functional-testing-suite (Test Plan / 25 Cases / unittest)", "accent");
      appendConsole("[SYS-05] linux-data-transfer-service (Python / SHA-256 / systemd)", "accent");
      appendConsole("[SYS-06] cs-oop-algorithms-cpp-java (C++17 / Java OOP)", "accent");
    } else if (cmd === "contact") {
      appendConsole("Email: " + contactEmail, "ok");
      appendConsole("Location: Phnom Penh, Cambodia (On-Site / Hybrid / Remote)");
    } else if (cmd === "theme") {
      toggleTheme();
      appendConsole("Switched display theme.", "ok");
    } else {
      appendConsole("Unknown command '" + cmd + "'. Type 'help' to see available commands.", "muted");
    }
  }

  document.querySelectorAll(".cmd-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      runConsoleCommand(chip.getAttribute("data-cmd"));
    });
  });

  if (consoleForm && consoleInput) {
    consoleForm.addEventListener("submit", function (e) {
      e.preventDefault();
      runConsoleCommand(consoleInput.value);
      consoleInput.value = "";
    });
  }

  // --------------------------------------------------------------------------
  // 8. Category Filter
  // --------------------------------------------------------------------------
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const cat = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      projectCards.forEach(function (card) {
        const match = cat === "all" || card.getAttribute("data-category") === cat;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // --------------------------------------------------------------------------
  // 9. Wire GitHub Links from PORTFOLIO_CONFIG
  // --------------------------------------------------------------------------
  function buildRepoUrl(repo) {
    return isConfigured
      ? githubOrigin + "/" + encodeURIComponent(username) + "/" + encodeURIComponent(repo)
      : "#contact";
  }

  document.querySelectorAll("a[data-repo]").forEach(function (anchor) {
    const repo = anchor.getAttribute("data-repo");
    if (isConfigured && repo) {
      anchor.href = buildRepoUrl(repo);
    } else {
      anchor.href = "#contact";
      anchor.removeAttribute("target");
      anchor.title = "GitHub repository URL activates once githubUsername is configured.";
    }
  });

  const profileLink = document.getElementById("github-profile-link");
  const handleLabel = document.getElementById("github-handle-label");
  if (profileLink && handleLabel) {
    if (isConfigured) {
      profileLink.href = githubOrigin + "/" + encodeURIComponent(username);
      handleLabel.textContent = "github.com/" + username;
    } else {
      profileLink.href = "#systems";
      profileLink.removeAttribute("target");
      handleLabel.textContent = "Pending GitHub Username Link";
    }
  }

  // --------------------------------------------------------------------------
  // 10. Interactive Project Architecture Blueprint Modal
  // --------------------------------------------------------------------------
  const BLUEPRINTS = {
    "land-trip": {
      code: "SYS-01 // LARAVEL MVC ARCHITECTURE",
      title: "Land Trip Booking System",
      repo: "land-trip-booking-laravel",
      diagram:
        "[Client / Blade UI (+ Add Seat Form)]\n" +
        "       │  HTTP Request (trip_id, passengers[])\n" +
        "       ▼\n" +
        "[Thin Laravel Controllers]  (TripController / ReservationController)\n" +
        "       │  Delegates domain rules\n" +
        "       ▼\n" +
        "[BookingService Domain Layer (DB::transaction + lockForUpdate)]\n" +
        "   ├─ Customer Deduplication  (find-or-create by full_name + phone)\n" +
        "   ├─ Per-Seat Identity Lock  (same person cannot hold 2 seats on 1 trip)\n" +
        "   ├─ Schedule Conflict Guard (no customer on 2 trips at same departure_at)\n" +
        "   ├─ Overbooking & Seat Lock (confirmed_count <= total_seats)\n" +
        "   └─ Evaluation Gate         (trip=completed && attendance=present)\n" +
        "       │\n" +
        "       ▼\n" +
        "[MySQL 5-Table Core]  customers ─< reservations >─ trips\n" +
        "                      reservations ─o| attendances  |  (trips, customers) ─< evaluations",
      decisions: [
        "Modeled each reservation row as one seat assigned to one identified customer—eliminating redundant passenger tables while supporting multi-seat atomic family bookings from the UI.",
        "Implemented find-or-create customer deduplication keyed by composite UNIQUE(full_name, phone) with nullable non-unique email so returning travelers are reused across trips while family members/minors can share a guardian's phone or email.",
        "Protected concurrent seat allocation, same-trip duplicate booking, and departure-time conflicts across trips inside DB::transaction() with lockForUpdate()."
      ],
      tags: ["PHP 8", "Laravel", "MySQL", "MVC", "Eloquent ORM", "DB Transactions"]
    },
    "library-srs": {
      code: "SYS-02 // REQUIREMENTS & UML ARCHITECTURE",
      title: "Library System Analysis",
      repo: "library-system-srs-uml",
      diagram:
        "[Stakeholder Goals]\n" +
        "       │\n" +
        "       ▼\n" +
        "[IEEE-830 SRS Document]\n" +
        "   ├─ 20 Functional Requirements (FR-01..FR-20)\n" +
        "   ├─ 10 Business Rules          (Max 5 books, Fine Policy, Eligibility)\n" +
        "   └─ 08 Non-Functional Targets  (Performance, Integrity, Security)\n" +
        "       │\n" +
        "       ▼\n" +
        "[Multi-View Visual Models]\n" +
        "   ├─ Structural : Class Diagram (Book 1 ──< * BookCopy)\n" +
        "   ├─ Behavioral : Use Case, Sequence, Activity, State Lifecycle\n" +
        "   └─ Data Flow  : Context DFD (Level-0) & Process DFD (Level-1)",
      decisions: [
        "Separated conceptual Book metadata from physical BookCopy inventory so individual barcodes track Available, Borrowed, Reserved, Overdue, and Maintenance states cleanly.",
        "Traced core circulation, catalog, and return requirements to Agile User Stories with Given/When/Then acceptance criteria.",
        "Provided 5 complementary UML viewpoints alongside Level-0 and Level-1 Data-Flow Diagrams."
      ],
      tags: ["IEEE-830 SRS", "UML", "DFD", "State Machine", "Business Rules", "User Stories"]
    },
    "hospital-db": {
      code: "SYS-03 // 3NF RELATIONAL DATA CORE",
      title: "Hospital Database Architecture",
      repo: "hospital-db-architecture-sql",
      diagram:
        "[departments] ──< [doctors] ──< [appointments] >─────────────── [patients]\n" +
        "      │               │                                              │\n" +
        "      │               ├──< [medical_records] >───────────────────────┤\n" +
        "      │               │      └──< [prescriptions] >── [medications]  │\n" +
        "      │               └───▼                                          │\n" +
        "      ├──< [rooms] ──< [admissions] >────────────────────────────────┤\n" +
        "      │                                                              │\n" +
        "      └──────────────────────────< [invoices] >──────────────────────┘\n" +
        "\n" +
        "Portable DDL: 01_schema_sqlserver.sql | 02_schema_mysql.sql | 03_schema_sqlite.sql\n" +
        "Verification: scripts/verify_schema.py (PRAGMA foreign_keys = ON)",
      decisions: [
        "Normalized clinical and administrative entities into 10 Third-Normal-Form (3NF) tables to eliminate update and insertion anomalies.",
        "Authored portable DDL schemas across SQL Server (T-SQL), MySQL 8, and SQLite with CHECK and FOREIGN KEY constraints.",
        "Paired the schema with 12 analytical SQL queries (occupancy rates, repeat admissions, above-average billing subqueries) and automated Python integrity tests."
      ],
      tags: ["SQL Server", "MySQL 8", "SQLite", "3NF / ERD", "Analytical SQL", "Python Verification"]
    },
    "qa-suite": {
      code: "SYS-04 // QUALITY VERIFICATION ARCHITECTURE",
      title: "QA Functional Testing Suite",
      repo: "qa-functional-testing-suite",
      diagram:
        "[Requirements Spec] ──► [Requirements Traceability Matrix (100% Coverage)]\n" +
        "                                    │\n" +
        "         ┌──────────────────────────┴──────────────────────────┐\n" +
        "         ▼                                                     ▼\n" +
        "[Manual Verification Artifacts]                   [Automated Python Suite]\n" +
        " ├─ Structured QA Test Plan                        ├─ booking_validator.py\n" +
        " ├─ 25 Functional & Boundary Test Cases (CSV/MD)   └─ 22 unittest Checks\n" +
        " └─ 6 Structured Defect Reports (Severity/Root Cause)",
      decisions: [
        "Applied Boundary Value Analysis (0, 1, max, max+1 seats; 24-hour cancellation threshold) and Equivalence Partitioning to prioritize high-risk paths.",
        "Built a full Requirements Traceability Matrix linking every requirement ID directly to test case IDs.",
        "Automated business-rule regression checks in Python unittest to complement manual functional testing."
      ],
      tags: ["QA Test Plan", "25 Test Cases", "RTM", "Defect Reports", "Boundary Testing", "Python unittest"]
    },
    "linux-transfer": {
      code: "SYS-05 // ATOMIC LINUX TRANSFER PIPELINE",
      title: "Linux Data Transfer Service",
      repo: "linux-data-transfer-service",
      diagram:
        "[systemd Timer (15m)] ──► [run_transfer.sh] ──► [transfer_service.py]\n" +
        "                                                       │\n" +
        "  1. Filter & Plan (--dry-run / --config JSON)         ▼\n" +
        "  2. Compute Source SHA-256 Digest               [Staging: .file.tmp]\n" +
        "  3. Re-hash Destination & Compare 100%                │\n" +
        "  4. Atomic Rename -> Final Path + Archive Source      ▼\n" +
        "  5. Emit Timestamped + Latest Atomic JSON Manifests + journald logs",
      decisions: [
        "Prevented partial or corrupted writes by transferring into hidden .<filename>.tmp files inside a guarded cleanup block and executing atomic renames only after SHA-256 verification matches 100%.",
        "Preserved batch history with immutable timestamped manifests under manifests/ alongside the latest transfer_manifest.json pointer, skipping writes on idle polls.",
        "Packaged systemd service and timer units alongside automated Python unittest checks covering SHA-256 mismatch recovery, --config JSON loading, and --dry-run safety."
      ],
      tags: ["Linux", "Python", "SHA-256", "Atomic IO", "systemd", "Bash"]
    },
    "cs-oop": {
      code: "SYS-06 // OOP & ALGORITHMIC FOUNDATIONS",
      title: "CS OOP & Algorithms Toolkit",
      repo: "cs-oop-algorithms-cpp-java",
      diagram:
        "[C++17 Module]                               [Java Module]\n" +
        " ├─ student_records_manager.cpp               ├─ taskmanager/\n" +
        " │   └─ Encapsulation, GPA [0..4] Guards      │   └─ State-Guarded Status Model\n" +
        " └─ algorithms_toolkit.cpp                    └─ librarydemo/\n" +
        "     ├─ Merge Sort      O(n log n)                └─ HashMap ISBN Lookup & Search\n" +
        "     ├─ Binary Search   O(log n)\n" +
        "     └─ Stack (Brackets) & Queue (FIFO)",
      decisions: [
        "Enforced strict encapsulation with private fields and constructor/setter invariant guards (GPA bounds in C++, immutable DONE state transitions in Java).",
        "Implemented clean classic algorithms and STL data structures (Merge Sort, Binary Search, std::stack, std::queue).",
        "Structured modular Java packages leveraging enums, LinkedHashMap/HashMap indexing, and Comparator sorting."
      ],
      tags: ["C++17", "Java", "OOP", "Merge Sort", "Binary Search", "Stack & Queue"]
    }
  };

  const modal = document.getElementById("blueprint-modal");
  const modalCode = document.getElementById("modal-code");
  const modalTitle = document.getElementById("modal-title");
  const modalDiagram = document.getElementById("modal-diagram");
  const modalDecisions = document.getElementById("modal-decisions");
  const modalTags = document.getElementById("modal-tags");
  const modalRepoName = document.getElementById("modal-repo-name");
  const modalRepoLink = document.getElementById("modal-repo-link");
  const modalClose = document.getElementById("modal-close");
  let lastModalTrigger = null;

  function openBlueprint(id, triggerOverride) {
    const bp = BLUEPRINTS[id];
    if (!bp || !modal) return;
    if (cmdPalette && cmdPalette.classList.contains("open")) {
      closeCmdPalette(true);
    }
    const active = document.activeElement;
    if (triggerOverride && typeof triggerOverride.focus === "function") {
      lastModalTrigger = triggerOverride;
    } else if (active && (!cmdPalette || !cmdPalette.contains(active))) {
      lastModalTrigger = active;
    } else {
      lastModalTrigger = null;
    }
    modalCode.textContent = bp.code;
    modalTitle.textContent = bp.title;
    modalDiagram.textContent = bp.diagram;
    modalDecisions.innerHTML = "";
    bp.decisions.forEach(function (d) {
      const li = document.createElement("li");
      li.textContent = d;
      modalDecisions.appendChild(li);
    });
    modalTags.innerHTML = "";
    bp.tags.forEach(function (t) {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = t;
      modalTags.appendChild(span);
    });
    modalRepoName.textContent = "REPO // " + bp.repo;
    modalRepoLink.href = buildRepoUrl(bp.repo);
    if (!isConfigured) {
      modalRepoLink.removeAttribute("target");
      modalRepoLink.textContent = "Connect GitHub in js/config.js";
    } else {
      modalRepoLink.setAttribute("target", "_blank");
      modalRepoLink.textContent = "Open Repository on GitHub ↗";
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeBlueprint() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
      lastModalTrigger.focus();
    }
    lastModalTrigger = null;
  }

  document.querySelectorAll(".inspect-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openBlueprint(btn.getAttribute("data-inspect"));
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeBlueprint);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeBlueprint();
    });
  }

  // --------------------------------------------------------------------------
  // 11. Command Palette (Ctrl+K)
  // --------------------------------------------------------------------------
  const cmdPalette = document.getElementById("cmd-palette");
  const cmdOpenBtn = document.getElementById("cmd-open-btn");
  const cmdSearch = document.getElementById("cmd-search");
  const cmdList = document.getElementById("cmd-list");

  const COMMANDS = [
    { label: "Jump to 01 // Engineering Philosophy", cat: "NAV", run: function () { scrollToTarget("#architecture"); } },
    { label: "Jump to 02 // Selected Systems", cat: "NAV", run: function () { scrollToTarget("#systems"); } },
    { label: "Jump to 03 // Technical Matrix", cat: "NAV", run: function () { scrollToTarget("#capabilities"); } },
    { label: "Jump to 04 // Engineering Profile", cat: "NAV", run: function () { scrollToTarget("#background"); } },
    { label: "Jump to 05 // Direct Channel", cat: "NAV", run: function () { scrollToTarget("#contact"); } },
    { label: "Inspect Blueprint: Land Trip Booking System", cat: "BLUEPRINT", run: function (trigger) { openBlueprint("land-trip", trigger); } },
    { label: "Inspect Blueprint: Library System Analysis", cat: "BLUEPRINT", run: function (trigger) { openBlueprint("library-srs", trigger); } },
    { label: "Inspect Blueprint: Hospital Database Architecture", cat: "BLUEPRINT", run: function (trigger) { openBlueprint("hospital-db", trigger); } },
    { label: "Inspect Blueprint: QA Functional Testing Suite", cat: "BLUEPRINT", run: function (trigger) { openBlueprint("qa-suite", trigger); } },
    { label: "Inspect Blueprint: Linux Data Transfer Service", cat: "BLUEPRINT", run: function (trigger) { openBlueprint("linux-transfer", trigger); } },
    { label: "Inspect Blueprint: CS OOP & Algorithms Toolkit", cat: "BLUEPRINT", run: function (trigger) { openBlueprint("cs-oop", trigger); } },
    { label: "Open Interactive Hero Console", cat: "TOOL", run: function () { scrollToTarget("#top"); switchArchTab("console"); if (consoleInput) consoleInput.focus(); } },
    { label: "Switch Obsidian Dark / Blueprint Light Theme", cat: "THEME", run: toggleTheme },
    { label: "Copy Email (" + contactEmail + ")", cat: "COPY", run: function () { copyText(contactEmail); } }
  ];

  let filteredCommands = [];
  let activeCmdIndex = 0;
  let lastCmdTrigger = null;

  function highlightActiveCommand() {
    if (!cmdList) return;
    const items = cmdList.querySelectorAll(".cmd-item");
    items.forEach(function (item, idx) {
      const isSelected = idx === activeCmdIndex;
      item.classList.toggle("active", isSelected);
      item.setAttribute("aria-selected", isSelected ? "true" : "false");
      if (isSelected) {
        item.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderCommands(filter) {
    if (!cmdList) return;
    const q = (filter || "").trim().toLowerCase();
    cmdList.innerHTML = "";
    filteredCommands = COMMANDS.filter(function (c) {
      return !q || c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q);
    });
    activeCmdIndex = 0;

    if (filteredCommands.length === 0) {
      const empty = document.createElement("li");
      empty.className = "cmd-empty";
      empty.textContent = "No matching commands found.";
      cmdList.appendChild(empty);
      return;
    }

    filteredCommands.forEach(function (c, idx) {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.setAttribute("tabindex", "-1");
      li.className = "cmd-item" + (idx === 0 ? " active" : "");
      li.setAttribute("aria-selected", idx === 0 ? "true" : "false");

      const labelSpan = document.createElement("span");
      labelSpan.textContent = c.label;
      const catSpan = document.createElement("span");
      catSpan.className = "cmd-item-cat";
      catSpan.textContent = c.cat;
      li.appendChild(labelSpan);
      li.appendChild(catSpan);

      li.addEventListener("mouseenter", function () {
        activeCmdIndex = idx;
        highlightActiveCommand();
      });
      li.addEventListener("click", function () {
        const prevTrigger = lastCmdTrigger;
        closeCmdPalette(c.cat === "BLUEPRINT" || c.cat === "TOOL");
        c.run(prevTrigger);
      });
      cmdList.appendChild(li);
    });
  }

  function openCmdPalette() {
    if (!cmdPalette) return;
    if (modal && modal.classList.contains("open")) {
      closeBlueprint();
    }
    lastCmdTrigger = document.activeElement;
    renderCommands("");
    cmdPalette.classList.add("open");
    cmdPalette.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (cmdSearch) {
      cmdSearch.value = "";
      cmdSearch.focus();
    }
  }

  function closeCmdPalette(skipFocusRestore) {
    if (!cmdPalette || !cmdPalette.classList.contains("open")) return;
    cmdPalette.classList.remove("open");
    cmdPalette.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    const trigger = lastCmdTrigger;
    lastCmdTrigger = null;
    if (!skipFocusRestore && trigger && typeof trigger.focus === "function") {
      trigger.focus();
    }
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener("click", openCmdPalette);
  if (cmdSearch) {
    cmdSearch.addEventListener("input", function () {
      renderCommands(cmdSearch.value);
    });
    cmdSearch.addEventListener("keydown", function (e) {
      if (filteredCommands.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeCmdIndex = (activeCmdIndex + 1) % filteredCommands.length;
        highlightActiveCommand();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeCmdIndex = (activeCmdIndex - 1 + filteredCommands.length) % filteredCommands.length;
        highlightActiveCommand();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = filteredCommands[activeCmdIndex];
        if (selected) {
          const prevTrigger = lastCmdTrigger;
          closeCmdPalette(selected.cat === "BLUEPRINT" || selected.cat === "TOOL");
          selected.run(prevTrigger);
        }
      }
    });
  }
  if (cmdPalette) {
    cmdPalette.addEventListener("click", function (e) {
      if (e.target === cmdPalette) closeCmdPalette();
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdPalette && cmdPalette.classList.contains("open")) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
    } else if (e.key === "Escape") {
      closeBlueprint();
      closeCmdPalette();
    }
  });

  // --------------------------------------------------------------------------
  // 12. Click-to-Copy Contact Actions
  // --------------------------------------------------------------------------
  function fallbackCopy(value) {
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(ok ? "COPIED // " + value : "VALUE // " + value);
    } catch (_) {
      showToast("VALUE // " + value);
    }
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () {
        showToast("COPIED // " + value);
      }).catch(function () {
        fallbackCopy(value);
      });
    } else {
      fallbackCopy(value);
    }
  }

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy") || "");
    });
  });
})();
