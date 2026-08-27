(() => {
  'use strict';

  const PHONE = '573183598302';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const whatsapp = (message) => `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;

  function initHeader() {
    const header = $('.site-header');
    const toggle = $('.menu-toggle');
    const nav = $('.main-nav');
    if (!header || !toggle || !nav) return;

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
      nav.classList.remove('open');
      document.body.classList.remove('menu-open');
    };

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Abrir menú' : 'Cerrar menú');
      nav.classList.toggle('open', !open);
      document.body.classList.toggle('menu-open', !open);
    });
    $$('a', nav).forEach(link => link.addEventListener('click', closeMenu));
    window.addEventListener('resize', () => { if (window.innerWidth > 780) closeMenu(); });
    window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 10), { passive: true });
  }

  function initReveals() {
    const items = $$('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(item => item.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px' });
    items.forEach(item => observer.observe(item));
  }

  function initCounters() {
    const counters = $$('[data-counter]');
    const run = element => {
      const target = Number(element.dataset.counter);
      if (reducedMotion) { element.textContent = target; return; }
      const start = performance.now();
      const duration = 1100;
      const tick = now => {
        const progress = Math.min((now - start) / duration, 1);
        element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (reducedMotion) { counters.forEach(run); return; }
    if (!('IntersectionObserver' in window)) { counters.forEach(run); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    }), { threshold: .65 });
    counters.forEach(counter => observer.observe(counter));
  }

  function initServiceTabs() {
    const tabs = $$('.service-tabs [role="tab"]');
    if (!tabs.length) return;

    const activate = tab => {
      tabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const offset = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
        const next = tabs[(index + offset + tabs.length) % tabs.length];
        activate(next);
        next.focus();
      });
    });
  }

  const plans = {
    persona: {
      name: 'Plan Tributario Personal',
      description: 'Organización de soportes, proyección de renta y acompañamiento tributario para tu actividad personal.',
      features: ['Diagnóstico tributario', 'Declaración de renta', 'Calendario personal']
    },
    sas: {
      name: 'Contabilidad 360 para empresas',
      description: 'Cierre mensual, impuestos, reportes gerenciales y acompañamiento permanente para tu SAS.',
      features: ['Cierre y conciliación mensual', 'Obligaciones tributarias', 'Reporte para decisiones']
    },
    comercio: {
      name: 'Operación Contable + Nómina',
      description: 'Control contable para ventas, inventario, facturación y obligaciones laborales en una sola operación.',
      features: ['Facturación y ventas', 'Nómina electrónica', 'Impuestos municipales']
    }
  };

  function calculateRecommendation(entity, volume) {
    const plan = plans[entity] || plans.sas;
    const priority = volume >= 350 ? 'Prioridad alta' : volume >= 100 ? 'Prioridad media' : 'Prioridad estándar';
    return { ...plan, priority };
  }

  function initCalculator() {
    const cards = $$('.entity-card');
    const range = $('#volume');
    const output = $('#volume-output');
    const planName = $('#plan-name');
    const description = $('#plan-description');
    const priority = $('#priority');
    const features = $('#plan-features');
    const cta = $('#calc-whatsapp');
    if (!cards.length || !range) return;
    let entity = 'sas';

    const update = () => {
      const volume = Number(range.value);
      const result = calculateRecommendation(entity, volume);
      output.textContent = volume === 500 ? '500+' : String(volume);
      planName.textContent = result.name;
      description.textContent = result.description;
      priority.textContent = result.priority;
      priority.dataset.level = result.priority;
      features.innerHTML = result.features.map(feature => `<li>${feature}</li>`).join('');
      const entityLabel = $('.entity-card.selected strong')?.textContent || entity;
      cta.href = whatsapp(`Hola ACT. Completé el simulador: soy ${entityLabel}, tengo cerca de ${volume} movimientos al mes y recibí la recomendación “${result.name}” (${result.priority}). Quiero revisar mi caso.`);
    };

    cards.forEach(card => card.addEventListener('click', () => {
      entity = card.dataset.entity;
      cards.forEach(item => item.classList.toggle('selected', item === card));
      update();
    }));
    range.addEventListener('input', update);
    $$('[data-preselect]').forEach(link => link.addEventListener('click', () => {
      const card = $(`.entity-card[data-entity="${link.dataset.preselect}"]`);
      if (card) card.click();
    }));
    update();
  }

  function initComparison() {
    const buttons = $$('[data-compare]');
    const panels = $$('[data-compare-panel]');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.classList.toggle('active', item === button));
      panels.forEach(panel => panel.classList.toggle('active', panel.dataset.comparePanel === button.dataset.compare));
    }));
  }

  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const message = [
        `Hola ACT, mi nombre es ${data.get('name')}.`,
        data.get('company') ? `Empresa o actividad: ${data.get('company')}.` : '',
        `Necesito ayuda con: ${data.get('need')}.`,
        data.get('message') ? `Contexto: ${data.get('message')}` : '',
        'Quiero agendar una conversación inicial.'
      ].filter(Boolean).join('\n');
      window.open(whatsapp(message), '_blank', 'noopener,noreferrer');
    });
  }

  function runSelfTests() {
    if (!new URLSearchParams(location.search).has('self-test')) return;
    console.assert(calculateRecommendation('persona', 40).name === 'Plan Tributario Personal', 'Plan persona incorrecto');
    console.assert(calculateRecommendation('sas', 200).priority === 'Prioridad media', 'Prioridad media incorrecta');
    console.assert(calculateRecommendation('comercio', 400).priority === 'Prioridad alta', 'Prioridad alta incorrecta');
    console.info('ACT self-tests: OK');
  }

  initHeader();
  initReveals();
  initCounters();
  initServiceTabs();
  initCalculator();
  initComparison();
  initContactForm();
  runSelfTests();
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
