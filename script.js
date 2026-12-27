/**
 * Gopala Krishnan V — Developer Portfolio Script
 * Clean ES6 interactivity: theme sync, accessible drawer, IntersectionObserver
 * scroll-spy & reveals, copy-email helper, and validated contact composer.
 */

// Optional: Paste a Formspree or Web3Forms endpoint here to send form submissions
// directly without opening the visitor's mail client.
// When empty, submitting opens a pre-filled mailto: draft to RECIPIENT_EMAIL.
const CONTACT_ENDPOINT = "";
const RECIPIENT_EMAIL = "gopal2002krishna@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle (synced with inline <head> bootstrap script)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("theme-toggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeButton(theme) {
    if (!themeToggle) return;
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#060B18" : "#F4F7FC");
    }
  }

  function applyTheme(theme, persist) {
    const next = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    syncThemeButton(next);
    if (persist) {
      try {
        localStorage.setItem("theme", next);
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }
  }

  syncThemeButton(root.getAttribute("data-theme") || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress, Header Shadow & Floating Back-to-Top (rAF throttled)
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-progress");
  const floatingTopBtn = document.getElementById("floating-top-btn");
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", scrollY > 16);
    }
    if (progressBar) {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    }
    if (floatingTopBtn) {
      floatingTopBtn.classList.toggle("is-visible", scrollY > 420);
    }
    scrollTicking = false;
  }

  updateScrollUI();
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );

  if (floatingTopBtn) {
    floatingTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("mobile-menu");
  const navList = document.getElementById("primary-nav");

  function setMenuOpen(open) {
    if (!menuToggle || !navList) return;
    navList.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    document.body.classList.toggle("menu-open", open);
  }

  if (menuToggle && navList) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navList.classList.contains("active");
      setMenuOpen(!isOpen);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navList.classList.contains("active")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navList.classList.contains("active") &&
        !navList.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780 && navList.classList.contains("active")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Smooth Anchor Navigation (supports #top properly)
     ------------------------------------------------------------------------ */
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href) return;

      if (href === "#" || href === "#top") {
        event.preventDefault();
        setMenuOpen(false);
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? "auto" : "smooth",
        });
        return;
      }

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      setMenuOpen(false);

      const offset = header ? header.offsetHeight : 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - offset + 1;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: reducedMotion ? "auto" : "smooth",
      });

      if (history.replaceState) {
        history.replaceState(null, "", href);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll-Spy + Animated Sliding Nav Indicator
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navIndicator = document.getElementById("nav-indicator");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  let currentActiveId = "";

  function positionNavIndicator(activeLink) {
    if (!navIndicator) return;
    if (!activeLink || window.innerWidth <= 780) {
      navIndicator.classList.remove("is-visible");
      return;
    }
    const parentRect = navIndicator.parentElement.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - parentRect.left}px)`;
    navIndicator.classList.add("is-visible");
  }

  function setActiveNav(id) {
    currentActiveId = id;
    let activeLink = null;
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", matches);
      if (matches) {
        link.setAttribute("aria-current", "location");
        activeLink = link;
      } else {
        link.removeAttribute("aria-current");
      }
    });
    positionNavIndicator(activeLink);
  }

  window.addEventListener("resize", () => {
    const activeLink = navLinks.find(
      (link) => link.getAttribute("href") === `#${currentActiveId}`
    );
    positionNavIndicator(activeLink);
  });

  if ("IntersectionObserver" in window && sections.length > 0) {
    const visibleRatios = new Map();

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        });

        let bestId = "";
        let bestRatio = 0;
        visibleRatios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestId && bestId !== "hero") {
          setActiveNav(bestId);
        } else if (window.scrollY < 160) {
          setActiveNav("");
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.6, 1],
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal Observer (safe low threshold + reduced-motion bypass)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll("[data-reveal]");

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. One-Click Copy Email Button
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    const labelEl = copyBtn.querySelector(".copy-label");
    let resetTimer = null;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || RECIPIENT_EMAIL;
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(temp);
      }

      if (copied && labelEl) {
        copyBtn.classList.add("copied");
        labelEl.textContent = "Copied";
        copyBtn.setAttribute("aria-label", "Email address copied");
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyBtn.classList.remove("copied");
          labelEl.textContent = "Copy";
          copyBtn.setAttribute("aria-label", "Copy email address");
        }, 2000);
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Projects Category Filtering & Accessible Detail Modal
     ------------------------------------------------------------------------ */
  const PROJECT_DATA = {
    nammacricket: {
      title: "Namma Cricket — Live Scoreboard",
      category: "Featured · React 19 App",
      description:
        "Interactive cricket match scoreboard built with React and Vite to track runs, wickets, overs, extras, and match history in real time.",
      features: [
        "Ball-by-ball run, dot ball, wide/no-ball extra, and wicket scoring controls.",
        "Batsman and bowler setup validation before each over starts.",
        "Automatic over completion after 6 legal balls with over-by-over summary history.",
        "Deployed live on Vercel from the Nammacricket GitHub repository."
      ],
      tech: ["React 19", "Vite", "JavaScript", "CSS3"],
      github: "https://github.com/Gopalakrishnan2002/Nammacricket",
      live: null,
      sourceNote:
        "Verified directly from Gopalakrishnan2002/Nammacricket (cricket_score/src/App.jsx). Live URL nammacricket.vercel.app returned HTTP 404 during QA — redeploy with Root Directory set to cricket_score."
    },
    "qr-generator": {
      title: "QR Code Generator",
      category: "React 19 Utility",
      description:
        "Converts any URL or text input into an instant SVG QR code using qrcode.react, with one-click PNG download powered by HTML5 canvas serialization.",
      features: [
        "Real-time QR code rendering as the user types URLs or plain text.",
        "One-click PNG download (qrcode.png) via SVG-to-canvas conversion.",
        "Clean React 19 + Vite setup deployed live on Vercel."
      ],
      tech: ["React 19", "qrcode.react", "Vite", "JavaScript", "CSS3"],
      github: "https://github.com/Gopalakrishnan2002/QR-Generator",
      live: null,
      sourceNote:
        "Verified directly from Gopalakrishnan2002/QR-Generator (QR_Genaretor/src/App.jsx). Live URL qrgenerator-five-sage.vercel.app returned HTTP 404 during QA — redeploy with Root Directory set to QR_Genaretor."
    },
    "todo-list": {
      title: "To-Do List Application",
      category: "Web & UI · Vanilla JS",
      description:
        "Lightweight daily task manager built with pure HTML, CSS, and JavaScript using browser localStorage for client-side persistence.",
      features: [
        "Add new tasks and render them dynamically inside the task list.",
        "Edit existing tasks and delete completed or unwanted items.",
        "Persists saved tasks across browser reloads via localStorage."
      ],
      tech: ["HTML5", "CSS3", "JavaScript", "localStorage"],
      github: "https://github.com/Gopalakrishnan2002/Do-to-list",
      live: "https://do-to-list-mu.vercel.app",
      sourceNote:
        "Verified directly from Gopalakrishnan2002/Do-to-list (index.html, input.js, style.css)."
    },
    portfolio: {
      title: "Personal Portfolio Website",
      category: "Web & UI · This Site",
      description:
        "Zero-build dark-navy Bento Grid developer portfolio featuring light/dark themes, inline Lucide icons, category filtering, and an accessible modal showcase.",
      features: [
        "Dark navy default theme with electric-blue accents and accessible light mode toggle.",
        "Real GitHub/Vercel project catalog with honest labeled wireframe placeholders.",
        "Accessible mobile drawer, keyboard-friendly project modal, and validated contact composer."
      ],
      tech: ["HTML5", "CSS3", "JavaScript"],
      github: "https://github.com/Gopalakrishnan2002/portfolio",
      live: "https://portfolio-six-lilac-th90thrx8o.vercel.app/",
      sourceNote:
        "Verified directly from Gopalakrishnan2002/portfolio."
    },
    "hotel-booking": {
      title: "Hotel Booking UI",
      category: "Web & UI · Static Frontend",
      description:
        "Static responsive events and hospitality landing page layout built with Bootstrap 5 grid components and custom CSS.",
      features: [
        "Multi-section responsive layout using Bootstrap 5 containers and columns.",
        "Static frontend UI showcase deployed on Vercel (no backend booking API)."
      ],
      tech: ["HTML5", "CSS3", "Bootstrap 5"],
      github: "https://github.com/Gopalakrishnan2002/Hotel-Booking2",
      live: "https://hotel-booking-m6to.vercel.app",
      sourceNote:
        "Verified directly from Gopalakrishnan2002/Hotel-Booking2 (index.html, style.css)."
    },
    "agri-ai-bot": {
      title: "Smart Agricultural AI Bot for Farmers",
      category: "Academic Project · Best Project Award (2024)",
      description:
        "AI-based Android application designed to assist farmers with plant disease detection, soil analysis, crop prediction, and conversational guidance.",
      features: [
        "Plant disease detection and soil analysis workflows for farmers.",
        "Machine learning models including ANN, MLP, and Random Forest for crop prediction.",
        "Integrated chatbot powered by RNN and NLP techniques.",
        "Received the Best Project Award for innovation and technical excellence."
      ],
      tech: ["Android", "ANN", "MLP", "Random Forest", "RNN", "NLP"],
      github: null,
      live: null,
      sourceNote:
        "Details verified from Gopalakrishnan.v.pdf. Source repository is not publicly hosted on GitHub yet."
    },
    "student-mgmt": {
      title: "Student Management System",
      category: "Java & SQL · Portfolio Item",
      description:
        "Desktop/web application designed to manage student records, enrollment tasks, and academic tracking via a centralized relational database.",
      features: [
        "Centralized SQL database storage for student records and enrollment.",
        "Core Java backend connectivity using JDBC."
      ],
      tech: ["Java", "SQL", "JDBC"],
      github: null,
      live: null,
      sourceNote:
        "Listed in existing portfolio; no public GitHub repository or live deployment URL is published yet."
    },
    ecommerce: {
      title: "E-commerce Website",
      category: "Web & UI · Portfolio Item",
      description:
        "Responsive e-commerce storefront showcasing product browsing and a dynamic shopping cart experience across desktop and mobile devices.",
      features: [
        "Interactive product browsing layout.",
        "Dynamic client-side shopping cart and responsive CSS styling."
      ],
      tech: ["HTML5", "CSS3", "JavaScript"],
      github: null,
      live: null,
      sourceNote:
        "Listed in existing portfolio; no public GitHub repository or live deployment URL is published yet."
    }
  };

  // Category filter buttons
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(
    document.querySelectorAll("#projects-grid .showcase-card")
  );

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      projectCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const show = filter === "all" || cat === filter;
        card.hidden = !show;
      });
    });
  });

  // Accessible project detail modal
  const modal = document.getElementById("project-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalCategory = document.getElementById("modal-category");
  const modalDesc = document.getElementById("modal-desc");
  const modalFeatures = document.getElementById("modal-features");
  const modalTech = document.getElementById("modal-tech");
  const modalSourceNote = document.getElementById("modal-source-note");
  const modalActions = document.getElementById("modal-actions");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  let lastTriggerEl = null;

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("menu-open");
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function openProjectModal(projectId, triggerEl) {
    const project = PROJECT_DATA[projectId];
    if (!project || !modal) return;

    lastTriggerEl = triggerEl || document.activeElement;

    modalTitle.textContent = project.title;
    modalCategory.textContent = project.category;
    modalDesc.textContent = project.description;
    modalSourceNote.textContent = project.sourceNote || "";

    modalFeatures.innerHTML = "";
    project.features.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalFeatures.appendChild(li);
    });

    modalTech.innerHTML = "";
    project.tech.forEach((tech) => {
      const span = document.createElement("span");
      span.className = "tech-tag";
      span.textContent = tech;
      modalTech.appendChild(span);
    });

    modalActions.innerHTML = "";
    if (project.live) {
      const liveLink = document.createElement("a");
      liveLink.href = project.live;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      liveLink.className = "btn btn-primary btn-sm";
      liveLink.textContent = "Open Live Demo";
      modalActions.appendChild(liveLink);
    }
    if (project.github) {
      const ghLink = document.createElement("a");
      ghLink.href = project.github;
      ghLink.target = "_blank";
      ghLink.rel = "noopener noreferrer";
      ghLink.className = "btn btn-secondary btn-sm";
      ghLink.textContent = "View on GitHub";
      modalActions.appendChild(ghLink);
    }
    if (!project.live && !project.github) {
      const note = document.createElement("span");
      note.className = "repo-pending";
      note.textContent = "Public repository & live demo links not published yet.";
      modalActions.appendChild(note);
    }

    modal.hidden = false;
    document.body.classList.add("menu-open");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  document.querySelectorAll("[data-open-project]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openProjectModal(trigger.getAttribute("data-open-project"), trigger);
    });
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeProjectModal);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeProjectModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Subtle Cursor Spotlight on Bento Cards (pointer devices only)
     ------------------------------------------------------------------------ */
  if (
    !reducedMotion &&
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    document.querySelectorAll(".bento-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Custom Command Palette (Ctrl+K / Cmd+K)
     ------------------------------------------------------------------------ */
  const cmdPalette = document.getElementById("cmd-palette");
  const cmdTrigger = document.getElementById("cmd-trigger");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  let cmdSelectedIdx = 0;
  let cmdVisibleItems = [];
  let lastCmdTrigger = null;

  function jumpToSection(id) {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    const offset = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - offset + 1;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion ? "auto" : "smooth",
    });
    if (history.replaceState) history.replaceState(null, "", `#${id}`);
  }

  const CMD_ITEMS = [
    { group: "Sections", label: "About Me", sub: "#about", run: () => jumpToSection("about") },
    { group: "Sections", label: "Technical Skills", sub: "#skills", run: () => jumpToSection("skills") },
    { group: "Sections", label: "Projects Showcase", sub: "#projects", run: () => jumpToSection("projects") },
    { group: "Sections", label: "Experience", sub: "#experience", run: () => jumpToSection("experience") },
    { group: "Sections", label: "Education & Training", sub: "#education", run: () => jumpToSection("education") },
    { group: "Sections", label: "Resume & Preview", sub: "#resume", run: () => jumpToSection("resume") },
    { group: "Sections", label: "Contact", sub: "#contact", run: () => jumpToSection("contact") },
    { group: "Projects", label: "Namma Cricket — Live Scoreboard", sub: "React 19", run: () => openProjectModal("nammacricket") },
    { group: "Projects", label: "QR Code Generator", sub: "React 19", run: () => openProjectModal("qr-generator") },
    { group: "Projects", label: "To-Do List Application", sub: "JavaScript", run: () => openProjectModal("todo-list") },
    { group: "Projects", label: "Personal Portfolio Website", sub: "HTML/CSS/JS", run: () => openProjectModal("portfolio") },
    { group: "Projects", label: "Hotel Booking UI", sub: "Bootstrap 5", run: () => openProjectModal("hotel-booking") },
    { group: "Projects", label: "Smart Agricultural AI Bot", sub: "Award · 2024", run: () => openProjectModal("agri-ai-bot") },
    { group: "Projects", label: "Student Management System", sub: "Java & SQL", run: () => openProjectModal("student-mgmt") },
    { group: "Projects", label: "E-commerce Website", sub: "Web & UI", run: () => openProjectModal("ecommerce") },
    {
      group: "Actions",
      label: "Toggle Light / Dark Theme",
      sub: "Appearance",
      run: () => {
        const current = root.getAttribute("data-theme") || "dark";
        applyTheme(current === "dark" ? "light" : "dark", true);
      },
    },
    {
      group: "Actions",
      label: "Download Resume PDF",
      sub: "Gopalakrishnan.v.pdf",
      run: () => window.open("Gopalakrishnan.v.pdf", "_blank", "noopener,noreferrer"),
    },
    {
      group: "Actions",
      label: "Copy Email Address",
      sub: RECIPIENT_EMAIL,
      run: () => {
        if (copyBtn) copyBtn.click();
      },
    },
    {
      group: "Actions",
      label: "Open GitHub Profile",
      sub: "github.com",
      run: () => window.open("https://github.com/Gopalakrishnan2002", "_blank", "noopener,noreferrer"),
    },
    {
      group: "Actions",
      label: "Open LinkedIn Profile",
      sub: "linkedin.com",
      run: () => window.open("https://www.linkedin.com/in/gopalakrishnan02/", "_blank", "noopener,noreferrer"),
    },
    { group: "Actions", label: "Back to Top", sub: "#top", run: () => jumpToSection("top") },
  ];

  function renderCmdList(query) {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    cmdVisibleItems = CMD_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
    cmdSelectedIdx = 0;
    cmdList.innerHTML = "";

    if (cmdVisibleItems.length === 0) {
      const empty = document.createElement("li");
      empty.className = "cmd-empty";
      empty.textContent = "No matching sections, projects, or actions.";
      cmdList.appendChild(empty);
      return;
    }

    let lastGroup = "";
    cmdVisibleItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const gLabel = document.createElement("li");
        gLabel.className = "cmd-group-label";
        gLabel.setAttribute("role", "presentation");
        gLabel.textContent = lastGroup;
        cmdList.appendChild(gLabel);
      }
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item" + (idx === 0 ? " is-selected" : "");
      btn.dataset.cmdIdx = String(idx);

      const labelSpan = document.createElement("span");
      labelSpan.textContent = item.label;
      const subSpan = document.createElement("span");
      subSpan.className = "cmd-item-sub";
      subSpan.textContent = item.sub;

      btn.appendChild(labelSpan);
      btn.appendChild(subSpan);
      btn.addEventListener("mouseenter", () => updateCmdSelection(idx));
      btn.addEventListener("click", () => executeCmd(idx));
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function updateCmdSelection(nextIdx) {
    if (!cmdList || cmdVisibleItems.length === 0) return;
    cmdSelectedIdx = (nextIdx + cmdVisibleItems.length) % cmdVisibleItems.length;
    cmdList.querySelectorAll(".cmd-item").forEach((el) => {
      const isSel = Number(el.dataset.cmdIdx) === cmdSelectedIdx;
      el.classList.toggle("is-selected", isSel);
      if (isSel) el.scrollIntoView({ block: "nearest" });
    });
  }

  function closeCmdPalette() {
    if (!cmdPalette || cmdPalette.hidden) return;
    cmdPalette.hidden = true;
    if (!modal || modal.hidden) {
      document.body.classList.remove("menu-open");
    }
    if (lastCmdTrigger && typeof lastCmdTrigger.focus === "function") {
      lastCmdTrigger.focus();
    }
  }

  function openCmdPalette(triggerEl) {
    if (!cmdPalette) return;
    if (modal && !modal.hidden) closeProjectModal();
    setMenuOpen(false);
    lastCmdTrigger = triggerEl || document.activeElement;
    cmdPalette.hidden = false;
    document.body.classList.add("menu-open");
    if (cmdInput) {
      cmdInput.value = "";
      renderCmdList("");
      cmdInput.focus();
    }
  }

  function executeCmd(idx) {
    const item = cmdVisibleItems[idx];
    if (!item) return;
    closeCmdPalette();
    item.run();
  }

  if (cmdTrigger) {
    cmdTrigger.addEventListener("click", () => openCmdPalette(cmdTrigger));
  }

  if (cmdPalette) {
    cmdPalette.querySelectorAll("[data-close-cmd]").forEach((el) => {
      el.addEventListener("click", closeCmdPalette);
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener("input", () => renderCmdList(cmdInput.value));
    cmdInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        updateCmdSelection(cmdSelectedIdx + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        updateCmdSelection(cmdSelectedIdx - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        executeCmd(cmdSelectedIdx);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (cmdPalette && cmdPalette.hidden) {
        openCmdPalette(document.activeElement);
      } else {
        closeCmdPalette();
      }
    } else if (event.key === "Escape" && cmdPalette && !cmdPalette.hidden) {
      closeCmdPalette();
    }
  });

  /* ------------------------------------------------------------------------
     12. Resume Inline Preview (Lazy-Loaded on Demand)
     ------------------------------------------------------------------------ */
  const resumeToggleBtn = document.getElementById("toggle-resume-preview");
  const resumePanel = document.getElementById("resume-preview-panel");
  const resumeIframe = document.getElementById("resume-iframe");
  const resumeBtnLabel = document.getElementById("resume-preview-btn-label");

  if (resumeToggleBtn && resumePanel && resumeIframe) {
    resumeToggleBtn.addEventListener("click", () => {
      const isHidden = resumePanel.hidden;
      if (isHidden && !resumeIframe.getAttribute("src")) {
        resumeIframe.setAttribute(
          "src",
          resumeIframe.getAttribute("data-src") || "Gopalakrishnan.v.pdf#view=FitH"
        );
      }
      resumePanel.hidden = !isHidden;
      resumeToggleBtn.setAttribute("aria-expanded", String(isHidden));
      if (resumeBtnLabel) {
        resumeBtnLabel.textContent = isHidden
          ? "Hide Preview"
          : "Preview Resume";
      }
    });
  }

  /* ------------------------------------------------------------------------
     13. Contact Form (Field-Level Validation + Real Mailto Composer)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("form-status");

  function showStatus(message, type) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.textContent = message;
    formStatus.className = "form-status";
    if (type === "success") formStatus.classList.add("is-success");
    if (type === "error") formStatus.classList.add("is-error");
  }

  function setFieldError(field, errorEl, msg) {
    if (!field) return;
    if (msg) {
      field.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.hidden = false;
      }
    } else {
      field.removeAttribute("aria-invalid");
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.hidden = true;
      }
    }
  }

  if (contactForm) {
    const fields = {
      name: document.getElementById("name"),
      email: document.getElementById("email"),
      subject: document.getElementById("subject"),
      message: document.getElementById("message"),
    };
    const errors = {
      name: document.getElementById("name-error"),
      email: document.getElementById("email-error"),
      subject: document.getElementById("subject-error"),
      message: document.getElementById("message-error"),
    };

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      if (!field) return;
      field.addEventListener("input", () => {
        setFieldError(field, errors[key], "");
      });
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const subject = fields.subject.value.trim();
      const message = fields.message.value.trim();

      let firstInvalid = null;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name) {
        setFieldError(fields.name, errors.name, "Please enter your name.");
        firstInvalid = firstInvalid || fields.name;
      } else {
        setFieldError(fields.name, errors.name, "");
      }

      if (!email) {
        setFieldError(
          fields.email,
          errors.email,
          "Please enter your email address."
        );
        firstInvalid = firstInvalid || fields.email;
      } else if (!emailRegex.test(email)) {
        setFieldError(
          fields.email,
          errors.email,
          "Please enter a valid email address (e.g. you@example.com)."
        );
        firstInvalid = firstInvalid || fields.email;
      } else {
        setFieldError(fields.email, errors.email, "");
      }

      if (!subject) {
        setFieldError(
          fields.subject,
          errors.subject,
          "Please add a brief subject."
        );
        firstInvalid = firstInvalid || fields.subject;
      } else {
        setFieldError(fields.subject, errors.subject, "");
      }

      if (!message) {
        setFieldError(
          fields.message,
          errors.message,
          "Please write a message before sending."
        );
        firstInvalid = firstInvalid || fields.message;
      } else if (message.length < 10) {
        setFieldError(
          fields.message,
          errors.message,
          "Please write at least 10 characters so I have enough context."
        );
        firstInvalid = firstInvalid || fields.message;
      } else {
        setFieldError(fields.message, errors.message, "");
      }

      if (firstInvalid) {
        showStatus(
          "Please fix the highlighted fields before continuing.",
          "error"
        );
        firstInvalid.focus();
        return;
      }

      const submitBtn = contactForm.querySelector(".submit-btn");

      if (CONTACT_ENDPOINT) {
        if (submitBtn) submitBtn.disabled = true;
        showStatus("Sending your message...", "");

        try {
          const response = await fetch(CONTACT_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ name, email, subject, message }),
          });

          if (!response.ok) {
            throw new Error("Request failed");
          }

          contactForm.reset();
          showStatus(
            "Message sent! Thank you for reaching out — I'll respond soon.",
            "success"
          );
        } catch {
          showStatus(
            `Could not send right now. Please email ${RECIPIENT_EMAIL} directly.`,
            "error"
          );
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
        return;
      }

      // Default zero-backend delivery: honest pre-filled email draft
      const bodyText = `Hi Gopala Krishnan,\n\n${message}\n\n---\nFrom: ${name}\nReply-To: ${email}`;
      const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(bodyText)}`;

      window.location.href = mailtoUrl;
      showStatus(
        `Email draft ready in your mail app for ${RECIPIENT_EMAIL}. If nothing opened automatically, click Copy next to my email address above.`,
        "success"
      );
    });
  }
});
