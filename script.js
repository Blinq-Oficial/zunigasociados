"use strict";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const initHeader = () => {
  const header = $("#siteHeader");
  if (!header) return;

  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  update();
  window.addEventListener("scroll", update, { passive: true });
};

const initMobileNav = () => {
  const toggle = $("#menuToggle");
  const nav = $("#mobileNav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    nav.setAttribute("aria-hidden", String(!open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a, button", nav).forEach((item) => item.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 980) setOpen(false);
  }, { passive: true });
};

const initReveal = () => {
  const targets = $$(".reveal");
  if (!targets.length) return;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6%" });

  targets.forEach((target, index) => {
    target.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
    observer.observe(target);
  });
};

const initScrollSpy = () => {
  const links = $$(".desktop-nav a");
  if (!links.length || !("IntersectionObserver" in window)) return;

  const sections = links.map((link) => $(link.getAttribute("href"))).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-35% 0px -55%", threshold: 0 });

  sections.forEach((section) => observer.observe(section));
};

const consoleData = {
  corporativo: {
    score: 86,
    metric: "Índice de blindaje estructural",
    front: "Gobierno corporativo",
    status: "Prevención activa",
    line: "M0 132 C80 126 95 90 165 102 S265 68 330 74 S430 32 500 20",
    area: "M0 132 C80 126 95 90 165 102 S265 68 330 74 S430 32 500 20 L500 150 L0 150Z"
  },
  litigio: {
    score: 72,
    metric: "Índice de control procesal",
    front: "Acto de autoridad",
    status: "Defensa prioritaria",
    line: "M0 138 C70 120 110 136 170 92 S280 110 340 62 S430 58 500 34",
    area: "M0 138 C70 120 110 136 170 92 S280 110 340 62 S430 58 500 34 L500 150 L0 150Z"
  },
  marcas: {
    score: 91,
    metric: "Índice de protección intangible",
    front: "Disponibilidad registral",
    status: "Vigilancia preventiva",
    line: "M0 142 C75 130 110 106 168 110 S258 76 328 82 S414 46 500 18",
    area: "M0 142 C75 130 110 106 168 110 S258 76 328 82 S414 46 500 18 L500 150 L0 150Z"
  }
};

const initLegalConsole = () => {
  const consoleElement = $("[data-legal-console]");
  if (!consoleElement) return;

  const tabs = $$("[data-area]", consoleElement);
  const update = (area) => {
    const data = consoleData[area];
    if (!data) return;

    $("#consoleScore").textContent = `${data.score}%`;
    $("#consoleMetric").textContent = data.metric;
    $("#consoleFront").textContent = data.front;
    $("#consoleStatus").textContent = data.status;
    $("#shieldMeter").style.width = `${data.score}%`;
    $("#chartLine").setAttribute("d", data.line);
    $("#chartArea").setAttribute("d", data.area);

    tabs.forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.area === area)));
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => update(tab.dataset.area)));
};

const initPractices = () => {
  const list = $("[data-practice-list]");
  if (!list) return;

  $$(".practice-item", list).forEach((item) => {
    const open = item.classList.contains("is-open");
    $(".practice-trigger", item).setAttribute("aria-expanded", String(open));
    const panel = $(".practice-panel", item);
    panel.setAttribute("aria-hidden", String(!open));
    panel.inert = !open;
  });

  $$(".practice-trigger", list).forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".practice-item");
      const willOpen = !item.classList.contains("is-open");

      $$(".practice-item", list).forEach((candidate) => {
        candidate.classList.remove("is-open");
        $(".practice-trigger", candidate).setAttribute("aria-expanded", "false");
        const panel = $(".practice-panel", candidate);
        panel.setAttribute("aria-hidden", "true");
        panel.inert = true;
      });

      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        const panel = $(".practice-panel", item);
        panel.setAttribute("aria-hidden", "false");
        panel.inert = false;
      }
    });
  });
};

const needLabels = {
  corporativa: "necesidad corporativa",
  litigio: "litigio o acto de autoridad",
  contratos: "contratos o negociación",
  amparo: "protección constitucional"
};

const urgencyLabels = {
  preventiva: "sin plazo inmediato",
  mes: "decisión durante este mes",
  semana: "plazo dentro de 7 días",
  horas: "plazo menor a 48 horas"
};

const impactLabels = {
  operativo: "continuidad operativa",
  patrimonial: "patrimonio o liquidez",
  reputacional: "reputación y relaciones",
  preventivo: "prevención documental"
};

const calculatePriority = ({ need, urgency, impact }) => {
  const score = {
    need: { corporativa: 2, litigio: 4, contratos: 2, amparo: 5 },
    urgency: { preventiva: 1, mes: 2, semana: 4, horas: 5 },
    impact: { preventivo: 1, reputacional: 3, patrimonial: 4, operativo: 5 }
  };

  const total = score.need[need] + score.urgency[urgency] + score.impact[impact];
  if (total >= 11) {
    return {
      total,
      level: "Crítica",
      explanation: "La combinación de plazo, materia e impacto sugiere una revisión inmediata para preservar opciones procesales y evidencia."
    };
  }
  if (total >= 7) {
    return {
      total,
      level: "Preferente",
      explanation: "El asunto merece una revisión prioritaria y una ruta documentada antes de ejecutar la siguiente decisión."
    };
  }
  return {
    total,
    level: "Programable",
    explanation: "El escenario parece preventivo. Es un buen momento para estructurar documentos y reducir exposición futura."
  };
};

const initRiskWizard = () => {
  const form = $("#riskWizard");
  if (!form) return;

  const steps = $$(".wizard-step", form);
  const progressItems = $$(".wizard-progress li", form);
  const progressBar = $("#wizardProgressBar");
  const controls = $(".wizard-controls", form);
  const back = $("#wizardBack");
  const next = $("#wizardNext");
  const error = $("#wizardError");
  const result = $("#wizardResult");
  const restart = $("#wizardRestart");
  let currentStep = 1;

  const showStep = (step) => {
    currentStep = step;
    steps.forEach((fieldset, index) => {
      const active = index + 1 === step;
      fieldset.hidden = !active;
      fieldset.classList.toggle("is-active", active);
    });
    progressItems.forEach((item, index) => item.classList.toggle("is-active", index < step));
    progressBar.style.width = `${(step / 3) * 100}%`;
    back.disabled = step === 1;
    next.innerHTML = step === 3 ? 'Ver prioridad <span aria-hidden="true">→</span>' : 'Continuar <span aria-hidden="true">→</span>';
    error.textContent = "";
  };

  const selectedValue = (name) => form.elements[name].value;

  const showResult = () => {
    const answers = {
      need: selectedValue("need"),
      urgency: selectedValue("urgency"),
      impact: selectedValue("impact")
    };
    const priority = calculatePriority(answers);
    const summary = `${needLabels[answers.need]}, ${urgencyLabels[answers.urgency]} e impacto en ${impactLabels[answers.impact]}.`;

    steps.forEach((step) => { step.hidden = true; });
    controls.hidden = true;
    error.textContent = "";
    result.hidden = false;
    progressBar.style.width = "100%";
    $("#riskLevel").textContent = priority.level;
    $("#riskScore").textContent = `${String(priority.total).padStart(2, "0")} / 15`;
    $("#priorityMeter").style.width = `${Math.round((priority.total / 15) * 100)}%`;
    $("#riskExplanation").textContent = priority.explanation;
    $("#caseSummary").textContent = summary;
    $("#riskCta").dataset.context = `Diagnóstico ${priority.level}: ${summary}`;
    result.focus?.();
  };

  next.addEventListener("click", () => {
    const names = ["need", "urgency", "impact"];
    if (!selectedValue(names[currentStep - 1])) {
      error.textContent = "Seleccione una opción para continuar.";
      return;
    }
    if (currentStep < 3) showStep(currentStep + 1);
    else showResult();
  });

  back.addEventListener("click", () => {
    if (currentStep > 1) showStep(currentStep - 1);
  });

  restart.addEventListener("click", () => {
    form.reset();
    result.hidden = true;
    controls.hidden = false;
    showStep(1);
  });

  if (new URLSearchParams(window.location.search).has("self-test")) {
    console.assert(calculatePriority({ need: "amparo", urgency: "horas", impact: "operativo" }).level === "Crítica", "Risk priority self-check failed");
  }
};

const initDemoDialog = () => {
  const dialog = $("#demoDialog");
  const contextText = $("#demoDialogContext");
  if (!dialog || !contextText) return;

  const open = (context = "Esta interacción") => {
    contextText.textContent = `${context}. El flujo original quedaría preclasificado, pero esta demostración no transmite información al despacho.`;
    if (!dialog.open) dialog.showModal();
  };

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-demo-contact]");
    if (!trigger) return;
    event.preventDefault();

    const context = trigger.dataset.context || "Solicitud de contacto";
    const service = $("#contactService");
    const matchingOption = service ? [...service.options].find((option) => context.includes(option.textContent)) : null;
    if (matchingOption) service.value = matchingOption.value;
    open(context);
  });

  $$('[data-dialog-close]', dialog).forEach((button) => button.addEventListener("click", () => dialog.close()));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
};

const initContactForm = () => {
  const form = $("#contactForm");
  const dialog = $("#demoDialog");
  const contextText = $("#demoDialogContext");
  if (!form || !dialog || !contextText) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    contextText.textContent = `Solicitud preclasificada: ${data.get("service")} · ${data.get("urgency")}. La demostración no almacena ni transmite los datos ingresados.`;
    if (!dialog.open) dialog.showModal();
  });
};

document.addEventListener("DOMContentLoaded", () => {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  initHeader();
  initMobileNav();
  initReveal();
  initScrollSpy();
  initLegalConsole();
  initPractices();
  initRiskWizard();
  initDemoDialog();
  initContactForm();
});
