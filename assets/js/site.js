(() => {
  const q = (selector, scope = document) => scope.querySelector(selector);
  const qa = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const toggle = q('.menu-toggle');
  const menu = q('#mobile-menu');
  const backdrop = q('.mobile-backdrop');
  const close = q('.mobile-menu-top button', menu || document);
  const setMenu = (open) => {
    if (!toggle || !menu || !backdrop) return;
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    backdrop.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  close?.addEventListener('click', () => setMenu(false));
  backdrop?.addEventListener('click', () => setMenu(false));
  qa('#mobile-menu a').forEach((link) => link.addEventListener('click', () => setMenu(false)));

  qa('.faq-item button').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const answer = q('.faq-answer', item);
      const icon = q('.faq-icon', button);
      const open = !item.classList.contains('is-open');
      qa('.faq-item').forEach((other) => {
        other.classList.remove('is-open');
        q('button', other)?.setAttribute('aria-expanded', 'false');
        const otherAnswer = q('.faq-answer', other);
        if (otherAnswer) otherAnswer.hidden = true;
        const otherIcon = q('.faq-icon', other);
        if (otherIcon) otherIcon.textContent = '+';
      });
      if (open) {
        item.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        if (answer) answer.hidden = false;
        if (icon) icon.textContent = '−';
      }
    });
  });

  const form = q('.lead-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    form.outerHTML = '<div class="form-success" role="status"><span aria-hidden="true">✓</span><p class="soft-kicker">Tudo certo por aqui</p><h3>Sua solicitação ficou pronta.</h3><p>Esta é uma prévia local. Nenhum dado foi enviado ou armazenado.</p><button class="text-link" type="button" onclick="location.reload()">Voltar ao formulário</button></div>';
  });

  const toast = document.createElement('div');
  toast.className = 'offline-toast';
  toast.textContent = 'Esta página faz parte da versão completa do site. A prévia baixada mostra a Home.';
  document.body.appendChild(toast);
  let toastTimer;
  qa('a[data-offline-page]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }));

  const note = document.createElement('div');
  note.className = 'offline-note';
  note.textContent = 'Prévia autônoma: funciona sem ChatGPT e sem conexão para carregar o visual.';
  q('.review-note')?.insertAdjacentElement('afterend', note);
})();

(() => {
  const pageNames = {"inicio":"APSS Corretora de Seguros","plano-de-saude-empresarial":"Plano de saúde empresarial | APSS","plano-de-saude-senior":"Plano de saúde 50+ | APSS","plano-odontologico":"Plano odontológico | APSS","seguro-de-vida-em-grupo":"Seguro de vida em grupo | APSS","beneficios-corporativos":"Benefícios corporativos | APSS","seguros":"Seguros | APSS","consorcio":"Consórcio | APSS","operadoras":"Operadoras | APSS","a-apss":"A APSS | APSS","politica-de-privacidade":"Política de Privacidade | APSS"};
  const home = document.querySelector('.apss-home-page');
  const routePages = [...document.querySelectorAll('.apss-route-page')];
  const known = new Set(routePages.map((page) => page.dataset.route));
  const homeTargets = new Set(['inicio','solucoes','como-funciona','analise']);
  const solutionRoutes = new Set([
    'plano-de-saude-empresarial',
    'plano-de-saude-senior',
    'plano-odontologico',
    'seguro-de-vida-em-grupo',
    'beneficios-corporativos',
    'seguros',
    'consorcio'
  ]);
  const normalizeSlug = (value) => String(value || '')
    .replace(/^#/, '')
    .replace(/^\//, '');

  const logoTrack = document.querySelector('.operator-logo-track');
  const originalLogoSet = logoTrack?.querySelector('.operator-logo-set');
  if(logoTrack && originalLogoSet && logoTrack.children.length === 1){
    const duplicate = originalLogoSet.cloneNode(true);
    duplicate.setAttribute('aria-hidden','true');
    duplicate.querySelectorAll('a').forEach((link) => { link.tabIndex = -1; link.removeAttribute('aria-label'); });
    duplicate.querySelectorAll('img').forEach((image) => image.alt = '');
    logoTrack.appendChild(duplicate);
  }

  document.querySelectorAll('.offline-note,.offline-toast').forEach((element) => element.remove());

  function closeMenu(){
    document.querySelector('.menu-toggle')?.classList.remove('is-open');
    document.querySelector('.menu-toggle')?.setAttribute('aria-expanded','false');
    document.querySelector('#mobile-menu')?.classList.remove('is-open');
    document.querySelector('#mobile-menu')?.setAttribute('aria-hidden','true');
    document.querySelector('.mobile-backdrop')?.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }
  function show(route, target){
    const slug = normalizeSlug(route);
    const isHome = !known.has(slug);
    home.classList.toggle('is-hidden', !isHome);
    routePages.forEach((page) => page.classList.toggle('is-active', page.dataset.route === slug));
    document.title = pageNames[isHome ? 'inicio' : slug] || pageNames.inicio;
    const desktopLinks = [...document.querySelectorAll('.desktop-nav a')];
    desktopLinks.forEach((link) => link.classList.remove('is-current'));
    const current = isHome
      ? desktopLinks.find((link) => link.getAttribute('href') === `#${target || ''}`)
      : solutionRoutes.has(slug)
        ? document.querySelector('.desktop-nav a[href="#solucoes"]')
        : document.querySelector(`.desktop-nav a[data-offline-page="/${slug}"]`);
    current?.classList.add('is-current');
    closeMenu();
    requestAnimationFrame(() => {
      if(isHome && target){ document.getElementById(target)?.scrollIntoView({behavior:'smooth',block:'start'}); }
      else window.scrollTo({top:0,behavior:'smooth'});
    });
  }
  function navigate(route){
    const slug = normalizeSlug(route);
    history.pushState({apssRoute:slug},'',slug === 'inicio' ? '#inicio' : '#'+slug);
    show(slug);
  }

  document.querySelectorAll('[data-offline-page]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      navigate(link.dataset.offlinePage);
    }, { capture: true });
  });

  document.addEventListener('click',(event) => {
    const contact = event.target.closest('[data-contact]');
    if(contact){
      event.preventDefault();
      contact.closest('.apss-route-page')?.querySelector('.apss-page-analysis')?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    const inner = event.target.closest('[data-inner-anchor]');
    if(inner){
      event.preventDefault();
      inner.closest('.apss-route-page')?.querySelector(inner.getAttribute('href'))?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    const anchor = event.target.closest('a[href^="#"]');
    if(anchor){
      const id = anchor.getAttribute('href').slice(1);
      if(homeTargets.has(id) && home.classList.contains('is-hidden')){
        event.preventDefault(); history.pushState({apssRoute:'inicio'},'', '#'+id); show('inicio',id);
      }
    }
  }, true);

  document.addEventListener('submit',(event) => {
    const form = event.target.closest('.lead-form');
    if(!form) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const data = new FormData(form);
    const message = ['Olá, quero solicitar uma análise gratuita com a APSS.','Nome: '+data.get('nome'),'Interesse: '+data.get('servico'),'Cidade/UF: '+data.get('cidade'),'WhatsApp: '+data.get('whatsapp')].join('\n');
    window.open('https://wa.me/5521965869437?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  }, true);

  function fromHash(){
    const hash = normalizeSlug(decodeURIComponent(location.hash.slice(1)));
    if(known.has(hash)) show(hash);
    else show('inicio',homeTargets.has(hash) ? hash : 'inicio');
  }
  addEventListener('popstate',fromHash);
  addEventListener('hashchange',fromHash);
  fromHash();
})();

/* Três passos: bolinhas que se conectam e reagem ao mouse/teclado. */
(() => {
  document.querySelectorAll('[data-flow-steps]').forEach((flow) => {
  if (!flow) return;
  const steps = [...flow.querySelectorAll('.flow-step')];
  if (!steps.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timers = [];
  flow.classList.add('is-armed');

  const light = () => {
    flow.classList.add('is-live');
    if (reduced) { steps.forEach((step) => step.classList.add('is-live')); return; }
    steps.forEach((step, index) => {
      timers.push(setTimeout(() => step.classList.add('is-live'), 240 + index * 250));
    });
  };

  if (!('IntersectionObserver' in window)) light();
  else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        light();
        observer.disconnect();
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -8% 0px' });
    observer.observe(flow);
  }

  const activate = (target) => steps.forEach((step) => step.classList.toggle('is-active', step === target));
  steps.forEach((step) => {
    step.addEventListener('mouseenter', () => activate(step));
  });
  flow.addEventListener('mouseleave', () => activate(null));
  addEventListener('pagehide', () => timers.forEach(clearTimeout));
  });
})();

/* Comportamento de página: revelação no scroll, header reativo e
   indicação da seção atual no menu. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsIO = 'IntersectionObserver' in window;

  /* 1. Revelação progressiva ------------------------------------
     Os atributos são adicionados aqui e não no HTML: sem JS a
     página continua inteira visível. */
  const home = document.querySelector('.apss-home');
  const scopes = [...document.querySelectorAll('.apss-home, .apss-route-page .page-main')];
  if (home && !reduced && supportsIO) {
    const groups = [
      '.operator-cloud-title',
      '.home-section-head',
      '.solution-bento .solution-card',
      '.brand-flow-grid > div',
      '.relief-grid > article',
      '.human-tech-copy',
      '.conversation-card',
      '.faq-care-intro',
      '.faq-list .faq-item',
      '.analysis-lounge-copy',
      '.analysis-lounge-grid .lead-form'
    ];
    const targets = new Set();
    groups.forEach((selector) => {
      scopes.flatMap((scope) => [...scope.querySelectorAll(selector)]).forEach((element, index) => {
        // os três passos já têm animação própria
        if (targets.has(element) || element.closest('[data-flow-steps]')) return;
        targets.add(element);
        element.setAttribute('data-reveal', '');
        element.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 70}ms`);
      });
    });

    const revealer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((element) => revealer.observe(element));
  }

  /* 2. Header reage ao scroll ---------------------------------- */
  const header = document.querySelector('.site-header');
  if (header) {
    let queued = false;
    const sync = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      queued = false;
    };
    addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(sync);
    }, { passive: true });
    sync();
  }

  /* 3. Menu indica a seção atual ------------------------------- */
  const allNavLinks = [...document.querySelectorAll('.desktop-nav a')];
  const navLinks = allNavLinks.filter((link) => link.matches('a[href^="#"]:not([href="#"])'));
  allNavLinks.forEach((link) => link.addEventListener('click', () => {
    allNavLinks.forEach((item) => item.classList.remove('is-current'));
    link.classList.add('is-current');
  }));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if (sections.length && supportsIO) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        allNavLinks.forEach((link) => link.classList.remove('is-current'));
        navLinks.find((link) => link.getAttribute('href') === `#${entry.target.id}`)?.classList.add('is-current');
      });
    }, { threshold: 0, rootMargin: '-28% 0px -58% 0px' });
    sections.forEach((section) => spy.observe(section));
  }
})();
