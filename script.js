const header = document.querySelector("#siteHeader");
const menuButton = document.querySelector(".menu-button");
const mobileMenu = document.querySelector("#mobileMenu");
const contactForm = document.querySelector("#contactForm");
const year = document.querySelector("#year");
const progress = document.querySelector("#scrollProgress");
const toast = document.querySelector("#toast");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const refreshIcons = () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
};

const setScrollState = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (progress) progress.style.width = `${pct}%`;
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
    { threshold: 0.12, rootMargin: "0px 0px -44px 0px" }
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 5, 4) * 70}ms`;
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

window.addEventListener("scroll", setScrollState, { passive: true });

document.addEventListener("DOMContentLoaded", () => {
  if (year) year.textContent = new Date().getFullYear();
  refreshIcons();
  setScrollState();
  initMenu();
  initReveal();
  initActiveNav();
  initCounters();
  initTilt();
  initRipples();
  initContactForm();
});
