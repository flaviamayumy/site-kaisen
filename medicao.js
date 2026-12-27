// Medição de visitas e cliques (Umami Cloud, sem cookies).
// O Website ID não é senha. Enquanto estiver vazio, nada é medido.
(() => {
  const WEBSITE_ID = 'e31b2ae7-6da1-48b4-ac6c-f35fa23f84e6';
  if (!WEBSITE_ID) return;

  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://cloud.umami.is/script.js';
  s.dataset.websiteId = WEBSITE_ID;
  s.dataset.domains = 'www.flaviamayumi.com.br'; // ignora testes fora do site oficial
  document.head.appendChild(s);

  const texto = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  // De onde veio o clique
  const local = (a) => {
    if (a.matches('.wa-float')) return 'Botão flutuante';
    if (a.closest('#nav')) return 'Menu';
    if (a.closest('.plan')) return 'Quadro do plano';
    if (a.closest('.escolha')) return 'Popup de escolha';
    if (a.closest('dialog')) return 'Janela de princípio';
    if (a.closest('footer')) return 'Rodapé';
    return 'Conteúdo da página';
  };

  const evento = (a) => {
    if (a.hostname === 'wa.me') return 'WhatsApp';
    if (a.hostname === 'calendar.google.com' && a.pathname.includes('/appointments/')) return 'Agendar call';
    if (!/^mpago\.(la|li)$/.test(a.hostname)) return null;
    const t = texto(a);
    if (/^Assinar/.test(t)) return 'Assinar';
    if (/^Pix ou cartão/.test(t)) return 'Pix ou cartão';
    if (/^Pix/.test(t)) return 'Pix';
    return 'Cartão';
  };

  const medir = (e) => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const a = e.target.closest && e.target.closest('a[href]');
    const nome = a && evento(a);
    if (!nome || !window.umami) return;
    if (e.defaultPrevented) return; // abriu o popup: conta como "Abriu escolha", não como WhatsApp
    const dados = { local: local(a) };
    const plano = a.closest('.plan');
    if (plano) dados.plano = plano.querySelector('.plan__name').lastChild.textContent.trim();
    const popup = a.closest('.escolha');
    if (popup) dados.origem = popup.dataset.origem; // botão que abriu o popup
    window.umami.track(nome, dados);
  };
  document.addEventListener('click', medir);
  document.addEventListener('auxclick', medir);
  document.addEventListener('escolha-aberta', (e) => { if (window.umami) window.umami.track('Abriu escolha', { origem: e.detail }); });
})();
