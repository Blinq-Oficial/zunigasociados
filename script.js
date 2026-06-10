const header = document.querySelector("#siteHeader");
const menuButton = document.querySelector(".menu-button");
const mobileMenu = document.querySelector("#mobileMenu");
const contactForm = document.querySelector("#contactForm");
const year = document.querySelector("#year");
const toast = document.querySelector("#toast");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const refreshIcons = () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
};

const setScrollState = () => {
  if (header) header.classList.toggle("scrolled", window.scrollY > 18);
};

const closeMobileMenu = () => {
  if (!menuButton || !mobileMenu) return;
  mobileMenu.classList.remove("open");
  document.body.classList.remove("menu-open");
  menuButton.setAttribute("aria-expanded", "false");
  const icon = menuButton.querySelector("svg");
  if (icon) icon.outerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
  refreshIcons();
};

const initMenu = () => {
  if (!menuButton || !mobileMenu) return;

  menuButton.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    document.body.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    const iconName = isOpen ? "x" : "menu";
    const icon = menuButton.querySelector("svg");
    if (icon) icon.outerHTML = `<i data-lucide="${iconName}" aria-hidden="true"></i>`;
    refreshIcons();
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });
};

const initSplitWords = () => {
  document.querySelectorAll("[data-split-words]").forEach((element) => {
    const text = element.textContent?.trim();
    if (!text || element.dataset.wordsReady === "true") return;

    element.textContent = "";
    text.split(/\s+/).forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "word";
      span.style.setProperty("--word-index", index);
      span.textContent = word;
      element.appendChild(span);
      if (index < text.split(/\s+/).length - 1) {
        element.append(" ");
      }
    });
    element.dataset.wordsReady = "true";
  });
};

const initEtherealCanvas = () => {
  const canvas = document.querySelector("#etherealCanvas");
  const hero = document.querySelector(".hero");
  if (!canvas || !hero || reduceMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const particles = [];
  const beams = [];
  const particleCount = 130;
  const beamCount = 9;
  let width = 0;
  let height = 0;
  let frameId;

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const resetParticle = (particle) => {
    particle.x = Math.random() * width;
    particle.y = Math.random() * height;
    particle.radius = Math.random() * 1.8 + 0.25;
    particle.vx = (Math.random() - 0.5) * 0.18;
    particle.vy = -(Math.random() * 0.28 + 0.04);
    particle.alpha = Math.random() * 0.42 + 0.08;
    particle.phase = Math.random() * Math.PI * 2;
  };

  const resetBeam = (beam, index) => {
    beam.x = -width * 0.45 + index * (width / Math.max(1, beamCount - 2));
    beam.y = height * (Math.random() * 0.8 + 0.05);
    beam.speed = Math.random() * 0.38 + 0.18;
    beam.width = Math.random() * 72 + 42;
    beam.alpha = Math.random() * 0.13 + 0.06;
    beam.phase = Math.random() * Math.PI * 2;
  };

  resize();

  for (let i = 0; i < particleCount; i++) {
    const particle = {};
    resetParticle(particle);
    particles.push(particle);
  }

  for (let i = 0; i < beamCount; i++) {
    const beam = {};
    resetBeam(beam, i);
    beams.push(beam);
  }

  const draw = (time) => {
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "rgba(243, 193, 120, 0.08)");
    gradient.addColorStop(0.42, "rgba(255, 255, 255, 0.03)");
    gradient.addColorStop(1, "rgba(127, 146, 125, 0.09)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width * 0.52, height * 0.5);
    ctx.rotate((-27 * Math.PI) / 180);
    ctx.translate(-width * 0.52, -height * 0.5);

    beams.forEach((beam, index) => {
      beam.x += beam.speed;
      beam.y += Math.sin(time * 0.001 + beam.phase) * 0.18;
      if (beam.x > width * 1.28) resetBeam(beam, index);

      const beamGradient = ctx.createLinearGradient(beam.x - beam.width, 0, beam.x + beam.width, 0);
      beamGradient.addColorStop(0, "rgba(255,255,255,0)");
      beamGradient.addColorStop(0.5, `rgba(255, 241, 214, ${beam.alpha})`);
      beamGradient.addColorStop(1, "rgba(255,255,255,0)");

      ctx.fillStyle = beamGradient;
      ctx.fillRect(beam.x - beam.width, -height * 0.25, beam.width * 2, height * 1.5);
    });
    ctx.restore();

    particles.forEach((particle) => {
      particle.phase += 0.018;
      particle.x += particle.vx + Math.sin(particle.phase) * 0.04;
      particle.y += particle.vy;
      if (particle.y < -12 || particle.x < -24 || particle.x > width + 24) resetParticle(particle);

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 244, 226, ${particle.alpha * (0.65 + Math.sin(particle.phase) * 0.25)})`;
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    frameId = requestAnimationFrame(draw);
  };

  frameId = requestAnimationFrame(draw);
  window.addEventListener("resize", resize, { passive: true });

  return () => {
    window.removeEventListener("resize", resize);
    cancelAnimationFrame(frameId);
  };
};

const initReveal = () => {
  const items = document.querySelectorAll(".reveal");
  if (!items.length || reduceMotion) {
    items.forEach((item) => item.classList.add("visible"));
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
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 5, 4) * 48}ms`;
    observer.observe(item);
  });
};

const initActiveNav = () => {
  const navLinks = document.querySelectorAll(".desktop-nav a");
  const sections = [...navLinks]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { threshold: 0.28 }
  );

  sections.forEach((section) => observer.observe(section));
};

const initCounters = () => {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const animate = (counter) => {
    const target = Number(counter.dataset.count);
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const progressValue = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      const value = Math.round(target * eased);
      counter.textContent = target === 100 && progressValue === 1 ? "100%" : value;
      if (progressValue < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.42 }
  );

  counters.forEach((counter) => observer.observe(counter));
};

const initTilt = () => {
  if (reduceMotion) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      card.classList.add("tilting");
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;
      card.style.setProperty("--rx", `${py * -5}deg`);
      card.style.setProperty("--ry", `${px * 5}deg`);
      card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
      card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--mx", "35%");
      card.style.setProperty("--my", "15%");
    });
  });
};

const initRipples = () => {
  if (reduceMotion) return;

  document.querySelectorAll(".button, .header-action").forEach((button) => {
    button.addEventListener("click", (event) => {
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 720);
    });
  });
};

const showToast = () => {
  if (!toast) return;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2800);
};

const initContactForm = () => {
  if (!contactForm) return;

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = formData.get("name");
    const service = formData.get("service");
    const message = formData.get("message");
    const text = `Hola, soy ${name}. Me interesa una consulta sobre ${service}. ${message}`;
    const url = `https://wa.me/524273777643?text=${encodeURIComponent(text)}`;
    showToast();
    window.open(url, "_blank", "noopener,noreferrer");
  });
};

let scrollHighlightTargets = [];

const updateScrollEffects = () => {
  const viewHeight = window.innerHeight;
  const scrollY = window.scrollY;

  // 1. Header scroll state
  if (header) {
    header.classList.toggle("scrolled", scrollY > 18);
  }

  // 2. Scroll Highlight Elements
  if (scrollHighlightTargets.length && !reduceMotion) {
    const triggerPoint = viewHeight * 0.85;
    const endPoint = viewHeight * 0.35;

    scrollHighlightTargets.forEach((target) => {
      // Vertical scroll text highlighting
      const rect = target.getBoundingClientRect();
      let pct = (triggerPoint - rect.top) / (triggerPoint - endPoint);
      pct = Math.max(0, Math.min(1, pct));
      target.style.setProperty("--highlight-pct", pct);
    });
  }

  // 3. Timeline SVG Progress Line
  const timelineContainer = document.querySelector(".timeline-container");
  const pathFill = document.querySelector("#timelinePathFill");
  if (timelineContainer && pathFill) {
    const rect = timelineContainer.getBoundingClientRect();
    const triggerY = viewHeight * 0.8;
    let pct = (triggerY - rect.top) / rect.height;
    pct = Math.max(0, Math.min(1, pct));
    const offset = 100 - pct * 100;
    pathFill.style.strokeDashoffset = offset;
  }
};

const initScrollEffects = () => {
  scrollHighlightTargets = document.querySelectorAll(".scroll-highlight");

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener("resize", updateScrollEffects, { passive: true });
  updateScrollEffects();
};

const initPhilosophyTabs = () => {
  const container = document.querySelector("#nosotros");
  if (!container) return;

  const tabButtons = container.querySelectorAll(".tab-btn");
  const tabPanels = container.querySelectorAll(".tab-panel");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");

      // Deactivate all buttons
      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });

      // Deactivate all panels
      tabPanels.forEach((panel) => {
        panel.classList.remove("active");
      });

      // Activate clicked button
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      // Activate corresponding panel
      const targetPanel = container.querySelector(`#${targetId}`);
      if (targetPanel) {
        targetPanel.classList.add("active");
      }
    });
  });
};

const initServicesAccordion = () => {
  const accordions = document.querySelectorAll(".service-accordion");
  if (!accordions.length) return;

  accordions.forEach((accordion) => {
    const trigger = accordion.querySelector(".service-trigger");
    const content = accordion.querySelector(".svc-content");

    trigger.addEventListener("click", () => {
      const isActive = accordion.classList.contains("active");

      // Close all accordions first
      accordions.forEach((acc) => {
        acc.classList.remove("active");
        acc.querySelector(".service-trigger").setAttribute("aria-expanded", "false");
        const accContent = acc.querySelector(".svc-content");
        accContent.style.height = "0px";
        accContent.setAttribute("aria-hidden", "true");
      });

      // If it wasn't active, open it
      if (!isActive) {
        accordion.classList.add("active");
        trigger.setAttribute("aria-expanded", "true");
        content.style.height = `${content.scrollHeight}px`;
        content.setAttribute("aria-hidden", "false");
      }
    });
  });

  // Handle window resize to adjust heights of open accordions dynamically
  window.addEventListener("resize", () => {
    accordions.forEach((acc) => {
      if (acc.classList.contains("active")) {
        const content = acc.querySelector(".svc-content");
        content.style.height = `${content.scrollHeight}px`;
      }
    });
  }, { passive: true });
};

const initDashboard = () => {
  const dashboard = document.querySelector("#legalDashboard");
  if (!dashboard) return;

  const tabButtons = dashboard.querySelectorAll(".console-tab-btn");
  const metricValue = dashboard.querySelector("#dashboardMetricValue");
  const statContracts = dashboard.querySelector("#statContracts");
  const statAudits = dashboard.querySelector("#statAudits");
  const chartLine = dashboard.querySelector("#chartLinePath");
  const chartArea = dashboard.querySelector("#chartAreaPath");
  
  const point1 = dashboard.querySelector("#chartPoint1");
  const point2 = dashboard.querySelector("#chartPoint2");
  const point3 = dashboard.querySelector("#chartPoint3");

  const tabData = {
    corp: {
      value: "98.4%",
      contracts: "142",
      audits: "100%",
      lineD: "M 0 70 Q 75 40 150 50 T 300 20",
      areaD: "M 0 100 L 0 70 Q 75 40 150 50 T 300 20 L 300 100 Z",
      p1: "30%", p2: "50%", p3: "80%"
    },
    litig: {
      value: "92.8%",
      contracts: "58",
      audits: "99.2%",
      lineD: "M 0 85 Q 75 80 150 40 T 300 10",
      areaD: "M 0 100 L 0 85 Q 75 80 150 40 T 300 10 L 300 100 Z",
      p1: "15%", p2: "60%", p3: "90%"
    },
    marcas: {
      value: "100%",
      contracts: "216",
      audits: "100%",
      lineD: "M 0 95 Q 75 60 150 30 T 300 5",
      areaD: "M 0 100 L 0 95 Q 75 60 150 30 T 300 5 L 300 100 Z",
      p1: "5%", p2: "70%", p3: "95%"
    }
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      const data = tabData[tab];
      if (!data) return;

      // Update active button state
      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      // Animate text changes smoothly
      [metricValue, statContracts, statAudits].forEach((el) => {
        el.style.opacity = "0.3";
      });

      setTimeout(() => {
        metricValue.textContent = data.value;
        statContracts.textContent = data.contracts;
        statAudits.textContent = data.audits;
        
        [metricValue, statContracts, statAudits].forEach((el) => {
          el.style.opacity = "1";
        });
      }, 150);

      // Update SVG path for chart
      if (chartLine) chartLine.setAttribute("d", data.lineD);
      if (chartArea) chartArea.setAttribute("d", data.areaD);

      // Update points bottom offsets
      if (point1) point1.style.bottom = data.p1;
      if (point2) point2.style.bottom = data.p2;
      if (point3) point3.style.bottom = data.p3;
    });
  });
};

const initHeroParallax = () => {
  const hero = document.querySelector(".hero");
  if (!hero || reduceMotion) return;

  const heroPanel = hero.querySelector(".hero-panel");
  const consoleWrapper = hero.querySelector(".hero-console-wrapper");
  const glassLines = hero.querySelector(".glass-lines");
  const canvas = hero.querySelector("#etherealCanvas");
  const glow = hero.querySelector("#heroCursorGlow");

  if (heroPanel) {
    heroPanel.addEventListener("animationend", () => {
      heroPanel.style.animation = "none";
    }, { once: true });
  }
  if (consoleWrapper) {
    consoleWrapper.addEventListener("animationend", () => {
      consoleWrapper.style.animation = "none";
    }, { once: true });
  }

  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalized position from -0.5 to 0.5
    const px = (x / rect.width) - 0.5;
    const py = (y / rect.height) - 0.5;

    // Apply inline style transitions on pointer move
    if (heroPanel) {
      heroPanel.style.transform = `translate3d(${px * 24}px, ${py * 18}px, 0)`;
    }
    if (consoleWrapper) {
      consoleWrapper.style.transform = `translate3d(${px * -16}px, ${py * -12}px, 0)`;
    }
    if (glassLines) {
      glassLines.style.transform = `translate3d(${px * -40}px, ${py * -30}px, 0) scale(1.06)`;
    }
    if (canvas) {
      canvas.style.transform = `translate3d(${px * -30}px, ${py * -22}px, 0)`;
    }

    // Glow positions
    if (glow) {
      glow.style.left = `${x}px`;
      glow.style.top = `${y}px`;
      glow.style.opacity = "1";
    }
  });

  hero.addEventListener("pointerleave", () => {
    // Smoothly return to center
    const transition = "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)";
    if (heroPanel) {
      heroPanel.style.transition = transition;
      heroPanel.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (consoleWrapper) {
      consoleWrapper.style.transition = transition;
      consoleWrapper.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (glassLines) {
      glassLines.style.transition = transition;
      glassLines.style.transform = "translate3d(0px, 0px, 0) scale(1.06)";
    }
    if (canvas) {
      canvas.style.transition = transition;
      canvas.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (glow) {
      glow.style.opacity = "0";
    }

    // Clean up temporary transition override after it finishes
    setTimeout(() => {
      if (heroPanel) heroPanel.style.transition = "";
      if (consoleWrapper) consoleWrapper.style.transition = "";
      if (glassLines) glassLines.style.transition = "";
      if (canvas) canvas.style.transition = "";
    }, 500);
  });
};

const initCustomCursor = () => {
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouchDevice) return;

  const container = document.querySelector("#customCursorContainer");
  const dot = document.querySelector("#customCursorDot");
  const ring = document.querySelector("#customCursorRing");
  const trailDots = document.querySelectorAll(".cursor-trail-dot");

  if (!container || !dot || !ring) return;

  document.body.classList.add("has-custom-cursor");

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;

  const trailPoints = Array.from({ length: trailDots.length }, () => ({ x: -100, y: -100 }));

  window.addEventListener("pointermove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!container.classList.contains("active")) {
      container.classList.add("active");
    }
  });

  document.addEventListener("pointerleave", () => {
    container.classList.remove("active");
  });

  document.addEventListener("pointerenter", () => {
    container.classList.add("active");
  });

  const tick = () => {
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

    if (trailDots.length) {
      trailPoints[0].x += (mouseX - trailPoints[0].x) * 0.35;
      trailPoints[0].y += (mouseY - trailPoints[0].y) * 0.35;
      trailDots[0].style.transform = `translate3d(${trailPoints[0].x}px, ${trailPoints[0].y}px, 0)`;

      for (let i = 1; i < trailPoints.length; i++) {
        trailPoints[i].x += (trailPoints[i - 1].x - trailPoints[i].x) * 0.35;
        trailPoints[i].y += (trailPoints[i - 1].y - trailPoints[i].y) * 0.35;
        trailDots[i].style.transform = `translate3d(${trailPoints[i].x}px, ${trailPoints[i].y}px, 0)`;
      }
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const interactiveSelectors = "a, button, [role='button'], .console-tab-btn, .service-trigger, .tab-btn, input, textarea, select";
  
  const addHoverClass = () => document.body.classList.add("cursor-hover");
  const removeHoverClass = () => document.body.classList.remove("cursor-hover");

  document.querySelectorAll(interactiveSelectors).forEach((el) => {
    el.addEventListener("pointerenter", addHoverClass);
    el.addEventListener("pointerleave", removeHoverClass);
  });

  document.addEventListener("pointerover", (e) => {
    const target = e.target;
    if (target && target.closest(interactiveSelectors)) {
      addHoverClass();
    }
  });

  document.addEventListener("pointerout", (e) => {
    const target = e.target;
    if (target && target.closest(interactiveSelectors)) {
      removeHoverClass();
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  if (year) year.textContent = new Date().getFullYear();
  initSplitWords();
  refreshIcons();
  initEtherealCanvas();
  initMenu();
  initReveal();
  initActiveNav();
  initCounters();
  initTilt();
  initRipples();
  initContactForm();
  initScrollEffects();
  initPhilosophyTabs();
  initServicesAccordion();
  initDashboard();
  initHeroParallax();
  initCustomCursor();
});

