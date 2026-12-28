(() => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('toggle');
  const menu = document.getElementById('menu');
  const wa = document.querySelector('.wa-float');

  // Nav background + floating button on scroll
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    wa.classList.toggle('is-visible', y > window.innerHeight * 0.6);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  // Reveal on scroll
  document.querySelectorAll('.compound__bars span').forEach((s, i) => s.style.setProperty('--i', i));
  const targets = document.querySelectorAll('.reveal, .compound');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target;
          el.classList.add('is-in');
          io.unobserve(el);
          // drop stagger delay once revealed so hover effects stay snappy
          setTimeout(() => { el.style.transitionDelay = ''; }, 1400);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }

  // Stagger siblings
  document.querySelectorAll('.steps, .plans').forEach((group) => {
    [...group.children].forEach((c, i) => { c.style.transitionDelay = `${i * 110}ms`; });
  });

  // Active nav link
  const links = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sections = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  const so = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${e.target.id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => so.observe(s));

  document.getElementById('year').textContent = new Date().getFullYear();
})();

// Princípios: janelas de detalhe
(() => {
  const openDlg = (dlg) => {
    if (typeof dlg.showModal !== 'function') return;
    dlg.showModal();
    document.body.classList.add('dlg-open');
    const panel = dlg.querySelector('.pdlg__panel');
    if (panel) panel.scrollTop = 0;
  };
  document.querySelectorAll('[data-dialog]').forEach((btn) => {
    const dlg = document.getElementById(btn.dataset.dialog);
    if (!dlg) return;
    btn.addEventListener('click', () => openDlg(dlg));
  });

  // "Quero começar" e "Começar jornada": a pessoa escolhe WhatsApp ou call.
  // O link do botão continua sendo o do WhatsApp, então funciona mesmo sem o popup.
  const AGENDA = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1Zt7Yp1gvCqCTFnmwGPuAed2Khl7eUm5nJ_TJlgj2Ro9smjOmzYj1G4XFvqy9kQxw9m-5RlBDr';
  const botoes = document.querySelectorAll('a[data-escolha]');
  if (botoes.length && typeof HTMLDialogElement === 'function') {
    const pop = document.createElement('dialog');
    pop.className = 'pdlg escolha';
    pop.id = 'dlg-escolha';
    pop.setAttribute('aria-labelledby', 'dlg-escolha-title');
    pop.innerHTML = `
      <div class="pdlg__panel">
        <button type="button" class="pdlg__close" data-close aria-label="Fechar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
        <div class="escolha__body">
          <h3 class="pdlg__title" id="dlg-escolha-title">Como você prefere começar?</h3>
          <a class="escolha__op" data-op="whatsapp" target="_blank" rel="noopener" href="#">
            <svg class="i" aria-hidden="true"><use href="#whatsapp"/></svg>
            <span><strong>Falar no WhatsApp</strong><small>Me mande uma mensagem e tire suas dúvidas.</small></span>
          </a>
          <a class="escolha__op" data-op="agenda" target="_blank" rel="noopener" href="${AGENDA}">
            <svg class="i" aria-hidden="true"><use href="#agenda"/></svg>
            <span><strong>Agendar call de 15 min</strong><small>Converse comigo por vídeo, no horário que você escolher.</small></span>
          </a>
        </div>
      </div>`;
    document.body.appendChild(pop);
    pop.querySelectorAll('.escolha__op').forEach((a) => a.addEventListener('click', () => pop.close()));
    botoes.forEach((b) => {
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; // abrir em outra aba: segue o link
        e.preventDefault();
        pop.dataset.origem = b.dataset.escolha;
        pop.querySelector('[data-op="whatsapp"]').href = b.href;
        openDlg(pop);
        document.dispatchEvent(new CustomEvent('escolha-aberta', { detail: b.dataset.escolha }));
      });
    });
  }

  document.querySelectorAll('dialog.pdlg').forEach((dlg) => {
    // o popup pode abrir por cima de uma janela de princípio: só libera a rolagem quando todas fecharem
    dlg.addEventListener('close', () => document.body.classList.toggle('dlg-open', !!document.querySelector('dialog[open]')));
    dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));
    // fechar ao clicar fora do painel
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });
})();

// Links para uma pergunta frequente (ex.: #cancelamento): abre a resposta e rola até ela
(() => {
  const abrir = (hash) => {
    const alvo = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!alvo || alvo.tagName !== 'DETAILS') return;
    alvo.open = true;
    alvo.scrollIntoView();
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', () => abrir(a.getAttribute('href'))));
  window.addEventListener('hashchange', () => abrir(location.hash));
  abrir(location.hash);
})();
