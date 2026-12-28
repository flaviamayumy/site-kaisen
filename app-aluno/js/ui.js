// Pequenas ferramentas de interface (sem bibliotecas externas).
import { traduzirErro } from './dados.js?v=35';

// h('div', {class:'x', onclick: fn}, 'texto', outroElemento)
// Textos sempre viram textContent — protege contra código malicioso.
export function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v === null || v === undefined) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  adicionar(el, filhos);
  return el;
}

function adicionar(el, filhos) {
  for (const f of filhos.flat(Infinity)) {
    if (f === null || f === undefined || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
}

export function limpar(el, ...filhos) {
  el.replaceChildren();
  adicionar(el, filhos);
  return el;
}

// Ícones simples em SVG (traço)
const ICONES = {
  cadeado: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  users: 'M16 19v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9 10a4 4 0 100-8 4 4 0 000 8M22 19v-1a4 4 0 00-3-3.9M16 2.1a4 4 0 010 7.8',
  dumbbell: 'M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  clipboard: 'M9 4h6v3H9zM9 5H6a1 1 0 00-1 1v14a1 1 0 001 1h12a1 1 0 001-1V6a1 1 0 00-1-1h-3M8 12h8M8 16h5',
  user: 'M20 21v-1a5 5 0 00-5-5H9a5 5 0 00-5 5v1M12 11a4 4 0 100-8 4 4 0 000 8',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 18l-6-6 6-6',
  play: 'M8 5l11 7-11 7z',
  check: 'M5 12l5 5L20 7',
  timer: 'M12 8v5l3 2M9 2h6M12 22a8 8 0 100-16 8 8 0 000 16',
  up: 'M18 15l-6-6-6 6',
  down: 'M6 9l6 6 6-6',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  edit: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4',
  logout: 'M15 17l5-5-5-5M20 12H9M12 21H5a1 1 0 01-1-1V4a1 1 0 011-1h7',
  chat: 'M21 12a8 8 0 01-11.6 7.1L4 21l1.9-5.4A8 8 0 1121 12z',
  download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  camera: 'M3 8a2 2 0 012-2h2l2-3h6l2 3h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM12 17a4 4 0 100-8 4 4 0 000 8',
  fire: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 10-1-1-2-2-2-4-2 2-1 5-1 6 0 4 3 7 7 7z',
  compare: 'M12 3v18M4 6h5v12H4zM15 6h5v12h-5z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  mais: 'M5 12h.01M12 12h.01M19 12h.01',
  pontos: 'M12 5h.01M12 12h.01M12 19h.01',
  corrida: 'M13 4a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM6 22l3-7 3 2v6M9 15l1-5 4 2 3-1M10 10l-3 1-2 4',
  troca: 'M7 7h13l-4-4M17 17H4l4 4',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  upload: 'M12 21V9M7 14l5-5 5 5M5 3h14',
  sino: 'M18 16v-5a6 6 0 10-12 0v5l-2 2h16l-2-2zM10 21h4',
  zap: 'M3 21l1.7-5A8.5 8.5 0 118 19.3zM9 8.5c0 3.5 3 6.5 6.5 6.5',
  dinheiro: 'M12 2v20M17 6H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5'
};
export function icone(nome, tam = 22) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', tam);
  svg.setAttribute('height', tam);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', ICONES[nome] || '');
  svg.append(p);
  return svg;
}

let toastTimer;
export function aviso(msg, tipo = 'ok') {
  let t = document.getElementById('toast');
  if (!t) {
    t = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' });
    document.body.append(t);
  }
  t.textContent = msg;
  t.className = 'toast mostrar ' + tipo;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast ' + tipo; }, 3200);
}

// ---------------------------------------------------------------------
// Janelas por cima da página e o botão "voltar" do navegador/celular.
// Cada janela aberta ganha uma entrada no histórico: o "voltar" fecha a janela
// (em vez de trocar a página por baixo e deixá-la flutuando por cima).
// janela(desmontar, resolver, cancelado) devolve fechar(v, imediato):
//   desmontar() tira a janela da tela · resolver(v) avisa quem abriu · cancelado = valor do "voltar"
//   imediato: avisa já (ex.: abrir o seletor de arquivos, que exige o toque ainda "fresco")
// ---------------------------------------------------------------------
const janelas = [];
let aposVoltar = null; // fechamento pelo app esperando o history.back() terminar
function idJanela() { return history.state && history.state.janela; }
export function janela(desmontar, resolver = () => {}, cancelado = null) {
  const j = { id: Math.random().toString(36).slice(2), desmontar, resolver, cancelado, fechada: false };
  history.pushState({ ...(history.state || {}), janela: j.id }, '');
  janelas.push(j);
  return (v, imediato = false) => {
    if (j.fechada) return;
    j.fechada = true;
    desmontar();
    const k = janelas.indexOf(j); if (k >= 0) janelas.splice(k, 1);
    if (idJanela() !== j.id) return resolver(v);
    if (imediato) { history.back(); return resolver(v); }
    // tira a entrada do histórico antes de avisar quem abriu (que pode navegar em seguida)
    let feito = false;
    const fim = () => { if (feito) return; feito = true; aposVoltar = null; resolver(v); };
    aposVoltar = fim;
    history.back();
    setTimeout(fim, 600); // garantia, caso o navegador não avise
  };
}
function fecharJanelasAte(id) {
  while (janelas.length && janelas[janelas.length - 1].id !== id) {
    const j = janelas.pop();
    j.fechada = true; j.desmontar(); j.resolver(j.cancelado);
  }
}
window.addEventListener('popstate', () => {
  if (aposVoltar) return aposVoltar();
  // "voltar" com janela aberta: fecha as que ficaram acima da entrada atual
  const atual = idJanela();
  fecharJanelasAte(janelas.some((j) => j.id === atual) ? atual : undefined);
});
// mudou de página com janela aberta: fecha todas
window.addEventListener('hashchange', () => fecharJanelasAte(undefined));

// Janela de confirmação no estilo do app (substitui o confirm() do navegador)
export function confirmar(msg, textoSim = 'Confirmar') {
  return new Promise((ok) => {
    const anterior = document.activeElement;
    const fechar = janela(() => { fundo.remove(); document.removeEventListener('keydown', tecla); if (anterior && anterior.focus) anterior.focus(); }, ok, false);
    const tecla = (e) => { if (e.key === 'Escape') fechar(false); };
    const sim = h('button', { class: 'btn', onclick: () => fechar(true) }, textoSim);
    const fundo = h('div', { class: 'cron-fundo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Confirmação',
      onclick: (e) => { if (e.target === fundo) fechar(false); } },
      h('div', { class: 'cartao dialogo' },
        h('p', null, msg),
        h('div', { class: 'linha-botoes fim' },
          h('button', { class: 'btn secundario', onclick: () => fechar(false) }, 'Cancelar'),
          sim)));
    document.addEventListener('keydown', tecla);
    document.body.append(fundo);
    sim.focus();
  });
}

// Executa uma ação com botão em estado "carregando" e mostra erro amigável
export async function acao(botao, fn) {
  const texto = botao ? botao.textContent : '';
  if (botao) { botao.disabled = true; botao.textContent = 'Aguarde…'; }
  try {
    return await fn();
  } catch (e) {
    console.error(e);
    aviso(traduzirErro(e), 'erro');
    return undefined;
  } finally {
    if (botao && botao.isConnected) { botao.disabled = false; botao.textContent = texto; }
  }
}

export function campo(rotulo, input, dica) {
  const id = input.id || 'c-' + Math.random().toString(36).slice(2, 9);
  input.id = id;
  return h('div', { class: 'campo' },
    h('label', { for: id }, rotulo),
    input,
    dica ? h('small', { class: 'dica' }, dica) : null
  );
}

export function dataBR(iso, comHora = false) {
  if (!iso) return '';
  const d = iso.length === 10 ? new Date(iso + 'T12:00:00') : new Date(iso);
  const op = { day: '2-digit', month: '2-digit', year: 'numeric' };
  if (comHora) Object.assign(op, { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleString('pt-BR', op);
}

export function hojeISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// Aceita links youtube.com/watch?v=, youtu.be/, /shorts/, /embed/
export function idYoutube(url) {
  if (!url) return null;
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

export function videoYoutube(url) {
  const id = idYoutube(url);
  if (!id) return null;
  return h('div', { class: 'video' },
    h('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`,
      title: 'Vídeo do exercício',
      allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen',
      allowfullscreen: true,
      loading: 'lazy'
    })
  );
}

export function nomeExibicao(p) {
  if (!p) return '';
  return p.nome_social || p.nome || p.email || '';
}

export function vazio(texto, ...extra) {
  return h('div', { class: 'vazio' }, h('p', null, texto), ...extra);
}

// Gráfico de linha simples (SVG) para evolução de peso/medidas
export function graficoLinha(pontos, unidade = '') {
  if (pontos.length < 2) return null;
  const ns = 'http://www.w3.org/2000/svg';
  const L = 320, A = 120, m = { e: 36, d: 12, t: 14, b: 24 };
  const xs = pontos.map((p) => new Date(p.data + 'T12:00:00').getTime());
  const ys = pontos.map((p) => p.valor);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (y0 === y1) { y0 -= 1; y1 += 1; }
  const pad = (y1 - y0) * 0.15; y0 -= pad; y1 += pad;
  const px = (x) => m.e + ((x - x0) / (x1 - x0 || 1)) * (L - m.e - m.d);
  const py = (y) => m.t + (1 - (y - y0) / (y1 - y0)) * (A - m.t - m.b);
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${L} ${A}`);
  svg.setAttribute('class', 'grafico');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Evolução: de ${ys[0]}${unidade} para ${ys[ys.length - 1]}${unidade}`);
  const add = (tag, at, txt) => {
    const e = document.createElementNS(ns, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    if (txt !== undefined) e.textContent = txt;
    svg.append(e);
    return e;
  };
  [y0 + pad, y1 - pad].forEach((v) => {
    add('line', { x1: m.e, x2: L - m.d, y1: py(v), y2: py(v), class: 'grade' });
    add('text', { x: m.e - 6, y: py(v) + 4, 'text-anchor': 'end', class: 'eixo' }, (Math.round(v * 10) / 10).toString().replace('.', ','));
  });
  add('polyline', { points: pontos.map((p, i) => `${px(xs[i])},${py(ys[i])}`).join(' '), class: 'linha' });
  pontos.forEach((p, i) => add('circle', { cx: px(xs[i]), cy: py(ys[i]), r: 3.5, class: 'ponto' }));
  add('text', { x: m.e, y: A - 6, class: 'eixo' }, dataBR(pontos[0].data));
  add('text', { x: L - m.d, y: A - 6, 'text-anchor': 'end', class: 'eixo' }, dataBR(pontos[pontos.length - 1].data));
  return svg;
}

// Vídeo enviado direto para o app (arquivo no Storage) ou outro link direto de vídeo
export function ehArquivoVideo(url) {
  if (!url || idYoutube(url)) return false;
  return (url.startsWith('blob:') || /^https?:\/\//i.test(url)) && (/\/storage\/v1\/object\/public\//.test(url) || /\.(mp4|mov|m4v|webm)(\?|#|$)/i.test(url) || url.startsWith('blob:'));
}
export function temVideo(url) { return !!(idYoutube(url) || ehArquivoVideo(url)); }

// Player para qualquer tipo de vídeo do app
export function videoPlayer(url, { autoplay = false } = {}) {
  if (idYoutube(url)) return videoYoutube(url);
  if (!ehArquivoVideo(url)) return null;
  const v = h('video', { src: url, controls: true, playsinline: true, preload: 'metadata', class: 'video-arquivo' });
  v.setAttribute('playsinline', '');
  if (autoplay) { v.autoplay = true; v.muted = false; }
  return h('div', { class: 'video' }, v);
}

// Miniatura clicável (YouTube: imagem; arquivo: primeiro quadro)
export function miniaturaVideo(url, aoAbrir) {
  const id = idYoutube(url);
  let imagem;
  if (id) imagem = h('img', { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '', loading: 'lazy' });
  else if (ehArquivoVideo(url)) {
    imagem = h('video', { src: url + (url.includes('#') ? '' : '#t=0.5'), preload: 'metadata', muted: true, playsinline: true, tabindex: -1, 'aria-hidden': 'true' });
    imagem.setAttribute('playsinline', ''); imagem.muted = true;
  } else return null;
  return h('button', { class: 'thumb', type: 'button', 'aria-label': 'Ver vídeo', onclick: aoAbrir }, imagem, h('span', { class: 'thumb-play' }, icone('play', 26)));
}

// Janela "Substituir exercício" / "Exercício alternativo": busca na biblioteca e nos exercícios já usados.
// opcoes: [{ exercicio, video_url }] · devolve a opção escolhida ou null
export function escolherExercicio({ titulo, subtitulo = 'Escolha um exercício ou procure pelo nome', opcoes, inicial = '' }) {
  return new Promise((ok) => {
    const anterior = document.activeElement;
    const fechar = janela(() => { fundo.remove(); document.removeEventListener('keydown', tecla); if (anterior && anterior.focus) anterior.focus(); }, ok, null);
    const tecla = (e) => { if (e.key === 'Escape') fechar(null); };
    const busca = h('input', { type: 'search', value: inicial, placeholder: 'Procurar exercício', 'aria-label': 'Procurar exercício', autocomplete: 'off' });
    const lista = h('div', { class: 'escolha-lista' });
    const sem = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const desenhar = () => {
      const q = sem(busca.value.trim());
      const vis = filtrar(opcoes.map((o) => ({ ...o, nome: o.exercicio, busca: o.busca || '' })), busca.value, 60);
      const exato = opcoes.some((o) => sem(o.exercicio) === q);
      limpar(lista,
        vis.map((o) => h('button', { type: 'button', class: 'escolha-item', onclick: () => fechar(o) },
          h('span', { class: 'escolha-txt' },
            h('span', { class: 'escolha-nome' }, o.exercicio, o.video_url ? h('span', { class: 'escolha-video', title: 'Tem vídeo' }, icone('video', 14)) : null),
            o.detalhe ? h('small', { class: 'muted' }, o.detalhe) : null),
          h('span', { class: 'escolha-sel' }, 'Selecionar'))),
        busca.value.trim() && !exato ? h('button', { type: 'button', class: 'escolha-item novo', onclick: () => fechar({ exercicio: busca.value.trim(), video_url: '' }) },
          h('span', { class: 'escolha-nome' }, `Usar "${busca.value.trim()}"`), h('span', { class: 'escolha-sel' }, 'Selecionar')) : null,
        !vis.length && !busca.value.trim() ? h('p', { class: 'muted' }, 'Nenhum exercício cadastrado ainda.') : null);
    };
    busca.addEventListener('input', desenhar);
    const fundo = h('div', { class: 'cron-fundo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo,
      onclick: (e) => { if (e.target === fundo) fechar(null); } },
      h('div', { class: 'cartao dialogo escolha' },
        h('div', { class: 'escolha-topo' },
          h('div', null, h('h2', null, titulo), h('p', { class: 'muted' }, subtitulo)),
          h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Fechar', onclick: () => fechar(null) }, '✕')),
        busca, lista));
    document.addEventListener('keydown', tecla);
    document.body.append(fundo);
    desenhar();
    busca.focus();
  });
}

// Janela com formulário. validar() devolve uma mensagem de erro ou nada; salvar() pode ser async.
export function formulario({ titulo, corpo, textoOk = 'Salvar', validar, salvar }) {
  return new Promise((ok) => {
    const anterior = document.activeElement;
    const fechar = janela(() => { fundo.remove(); document.removeEventListener('keydown', tecla); if (anterior && anterior.focus) anterior.focus(); }, ok, null);
    const tecla = (e) => { if (e.key === 'Escape') fechar(null); };
    const botao = h('button', { class: 'btn', type: 'submit' }, textoOk);
    const form = h('form', { class: 'cartao dialogo form-dialogo', onsubmit: async (e) => {
      e.preventDefault();
      const erro = validar && validar();
      if (erro) return aviso(erro, 'erro');
      const r = await acao(botao, async () => { const x = salvar ? await salvar() : true; return x ?? true; });
      if (r !== undefined) fechar(r);
    } },
    h('div', { class: 'escolha-topo' }, h('h2', null, titulo),
      h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Fechar', onclick: () => fechar(null) }, '✕')),
    corpo,
    h('div', { class: 'linha-botoes fim' }, h('button', { class: 'btn secundario', type: 'button', onclick: () => fechar(null) }, 'Cancelar'), botao));
    const fundo = h('div', { class: 'cron-fundo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo,
      onclick: (e) => { if (e.target === fundo) fechar(null); } }, form);
    document.addEventListener('keydown', tecla);
    document.body.append(fundo);
    const primeiro = form.querySelector('input, select, textarea'); if (primeiro) primeiro.focus();
  });
}

// Menu ⋮ simples: opcoes = [[rótulo, fn, perigo?] | 'sep']
export function menuPontos(opcoes, rotulo = 'Mais opções') {
  const caixa = h('div', { class: 'menu-mais' });
  const pop = h('div', { class: 'menu-pop', role: 'menu', hidden: true });
  const fora = (e) => { if (!caixa.contains(e.target)) fechar(); };
  const fechar = () => { pop.hidden = true; document.removeEventListener('pointerdown', fora); };
  limpar(pop, opcoes.filter(Boolean).map((o) => o === 'sep' ? h('hr') :
    h('button', { type: 'button', role: 'menuitem', class: 'menu-opc' + (o[2] ? ' perigo' : ''), onclick: (e) => { e.stopPropagation(); fechar(); o[1](); } }, o[0])));
  caixa.append(h('button', { class: 'btn-icone', type: 'button', 'aria-label': rotulo, 'aria-haspopup': 'menu', onclick: (e) => {
    e.preventDefault(); e.stopPropagation();
    if (pop.hidden) { pop.hidden = false; setTimeout(() => document.addEventListener('pointerdown', fora)); } else fechar();
  } }, icone('pontos', 22)), pop);
  return caixa;
}

// ---------------------------------------------------------------------
// Busca sem acento em vários campos (nome, grupos, marcações…)
// ---------------------------------------------------------------------
export const semAcento = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// itens: [{ nome, busca }] · devolve ordenado por relevância
export function filtrar(itens, q, limite = 30) {
  const termo = semAcento(q).trim();
  if (!termo) return itens.slice(0, limite);
  const palavras = termo.split(/\s+/);
  return itens.map((o) => {
    const n = semAcento(o.nome), b = n + ' ' + semAcento(o.busca);
    if (!palavras.every((w) => b.includes(w))) return null;
    const nota = n.startsWith(termo) ? 0 : n.includes(termo) ? 1 : palavras.every((w) => n.includes(w)) ? 2 : 3;
    return { o, nota };
  }).filter(Boolean).sort((a, b) => a.nota - b.nota || a.o.nome.localeCompare(b.o.nome)).slice(0, limite).map((x) => x.o);
}

// Autocomplete: lista que abre embaixo do campo enquanto digita.
// opcoes() devolve [{ nome, busca, ... }]; desenhar(o) devolve o conteúdo de cada linha; escolher(o) é chamado ao selecionar.
export function autocompletar(input, { opcoes, desenhar, escolher, vazio = null }) {
  const caixa = h('div', { class: 'auto' });
  const lista = h('div', { class: 'auto-lista', role: 'listbox', hidden: true });
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  let vis = [], ativo = -1;
  const fechar = () => { lista.hidden = true; input.setAttribute('aria-expanded', 'false'); ativo = -1; };
  const marcar = (i) => {
    ativo = i;
    [...lista.children].forEach((el, k) => el.classList.toggle('ativo', k === i));
    if (lista.children[i]) lista.children[i].scrollIntoView({ block: 'nearest' });
  };
  const abrir = () => {
    vis = filtrar(opcoes(), input.value, 40);
    if (!input.value.trim() && !vis.length) return fechar();
    limpar(lista, vis.length ? vis.map((o, k) => h('div', { class: 'auto-item', role: 'option',
      onpointerdown: (e) => { e.preventDefault(); fechar(); escolher(o); },
      onmouseenter: () => marcar(k) }, desenhar(o))) : (vazio ? h('div', { class: 'auto-vazio' }, vazio(input.value)) : null));
    if (!lista.children.length) return fechar();
    lista.hidden = false; input.setAttribute('aria-expanded', 'true'); ativo = -1;
  };
  input.addEventListener('input', abrir);
  input.addEventListener('focus', () => { if (input.value.trim()) abrir(); });
  input.addEventListener('blur', () => setTimeout(fechar, 120));
  input.addEventListener('keydown', (e) => {
    if (lista.hidden) { if (e.key === 'ArrowDown') { abrir(); e.preventDefault(); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(Math.min(ativo + 1, vis.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(Math.max(ativo - 1, 0)); }
    else if (e.key === 'Enter' && ativo >= 0 && vis[ativo]) { e.preventDefault(); const o = vis[ativo]; fechar(); escolher(o); }
    else if (e.key === 'Escape') { fechar(); }
  });
  if (input.parentNode) input.replaceWith(caixa);
  caixa.append(input, lista);
  return caixa;
}

// ---------------------------------------------------------------------
// Foto ampliada por cima da página (a página continua visível atrás)
// lista: [{ src, legenda }] · i: qual abrir
// ---------------------------------------------------------------------
export function ampliarFoto(lista, i = 0) {
  if (!lista.length) return;
  const anterior = document.activeElement;
  const img = h('img', { class: 'zoom-img', alt: '', draggable: false });
  const area = h('div', { class: 'zoom-area' }, img);
  const leg = h('p', { class: 'zoom-leg' });
  const cont = h('span', { class: 'zoom-cont' });
  const btnApagar = h('button', { type: 'button', class: 'zoom-apagar', onclick: async (e) => {
    e.stopPropagation();
    const item = lista[i];
    if (!item || !item.apagar) return;
    if (!(await confirmar('Apagar esta foto? Não dá para desfazer.', 'Apagar'))) return;
    btnApagar.disabled = true;
    try { await item.apagar(); fechar(); } catch (err) { btnApagar.disabled = false; aviso(traduzirErro(err), 'erro'); }
  } }, icone('trash', 16), ' Apagar foto');
  const dica = h('span', { class: 'zoom-dica' });
  const nivel = h('span', { class: 'zoom-nivel' });
  const MAX = 6;
  let s = 1, tx = 0, ty = 0;
  const limitar = () => {
    const w = img.offsetWidth, hh = img.offsetHeight;
    const mx = Math.max(0, (w * s - w) / 2), my = Math.max(0, (hh * s - hh) / 2);
    tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
  };
  const aplicar = (anim) => {
    limitar();
    img.style.transition = anim ? 'transform .18s ease-out' : 'none';
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    area.classList.toggle('ampliada', s > 1.01);
    nivel.textContent = s > 1.01 ? `${Math.round(s * 100)}%` : '';
  };
  // amplia para a escala n mantendo parado o ponto (cx, cy) da tela
  const zoomEm = (n, cx, cy, anim) => {
    n = Math.min(MAX, Math.max(1, n));
    const r = area.getBoundingClientRect();
    const px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
    tx = px - (px - tx) * (n / s); ty = py - (py - ty) * (n / s); s = n;
    if (s === 1) { tx = 0; ty = 0; }
    aplicar(anim);
  };
  const resetar = () => { s = 1; tx = 0; ty = 0; aplicar(false); };
  const mostrar = (k) => {
    i = (k + lista.length) % lista.length;
    resetar();
    img.src = lista[i].src; img.alt = lista[i].legenda || 'Foto ampliada';
    leg.textContent = lista[i].legenda || '';
    cont.textContent = lista.length > 1 ? `${i + 1} / ${lista.length}` : '';
    btnApagar.hidden = !lista[i].apagar;
  };
  const fechar = janela(() => {
    fundo.classList.remove('aberto');
    document.removeEventListener('keydown', tecla);
    setTimeout(() => fundo.remove(), 180);
    if (anterior && anterior.focus) anterior.focus();
  });
  const tecla = (e) => {
    if (document.querySelector('.zoom-fundo ~ .cron-fundo')) return; // confirmação aberta por cima
    if (e.key === 'Escape') { if (s > 1.01) { resetar(); } else fechar(); }
    else if (e.key === 'ArrowRight' && lista.length > 1) mostrar(i + 1);
    else if (e.key === 'ArrowLeft' && lista.length > 1) mostrar(i - 1);
    else if (e.key === '+' || e.key === '=') { const r = area.getBoundingClientRect(); zoomEm(s * 1.4, r.left + r.width / 2, r.top + r.height / 2, true); }
    else if (e.key === '-') { const r = area.getBoundingClientRect(); zoomEm(s / 1.4, r.left + r.width / 2, r.top + r.height / 2, true); }
    else if (e.key === '0') resetar();
  };

  // rodinha do mouse / gesto de pinça do trackpad
  area.addEventListener('wheel', (e) => {
    e.preventDefault();
    const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022));
    zoomEm(s * f, e.clientX, e.clientY, false);
  }, { passive: false });
  // duplo clique: alterna 2,5x no ponto clicado
  area.addEventListener('dblclick', (e) => { e.preventDefault(); if (s > 1.01) resetar(); else zoomEm(2.5, e.clientX, e.clientY, true); });

  // arrastar (mouse e dedo) e pinça com dois dedos
  const toques = new Map();
  let arrasto = null, pinca = null, moveu = false, xSwipe = null;
  area.addEventListener('pointerdown', (e) => {
    area.setPointerCapture(e.pointerId);
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moveu = false;
    if (toques.size === 2) {
      const [a, b] = [...toques.values()];
      pinca = { d: Math.hypot(a.x - b.x, a.y - b.y), s0: s }; arrasto = null; xSwipe = null;
    } else if (toques.size === 1) {
      arrasto = { x: e.clientX, y: e.clientY, tx, ty };
      xSwipe = s <= 1.01 ? e.clientX : null;
    }
  });
  area.addEventListener('pointermove', (e) => {
    if (!toques.has(e.pointerId)) return;
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinca && toques.size === 2) {
      const [a, b] = [...toques.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomEm(pinca.s0 * (d / pinca.d), (a.x + b.x) / 2, (a.y + b.y) / 2, false);
      moveu = true;
    } else if (arrasto && s > 1.01) {
      tx = arrasto.tx + (e.clientX - arrasto.x); ty = arrasto.ty + (e.clientY - arrasto.y);
      if (Math.abs(e.clientX - arrasto.x) + Math.abs(e.clientY - arrasto.y) > 4) moveu = true;
      aplicar(false);
    }
  });
  const soltar = (e) => {
    if (!toques.has(e.pointerId)) return;
    toques.delete(e.pointerId);
    if (toques.size < 2) pinca = null;
    if (toques.size === 0) {
      // deslizar para o lado (sem zoom) troca de foto
      if (xSwipe !== null && lista.length > 1 && s <= 1.01) {
        const dx = e.clientX - xSwipe;
        if (Math.abs(dx) > 60) { mostrar(i + (dx < 0 ? 1 : -1)); moveu = true; }
      }
      arrasto = null; xSwipe = null;
    }
  };
  area.addEventListener('pointerup', soltar);
  area.addEventListener('pointercancel', soltar);
  area.addEventListener('click', (e) => e.stopPropagation());

  const seta = (dir) => lista.length > 1 ? h('button', { class: 'zoom-seta ' + (dir < 0 ? 'esq' : 'dir'), type: 'button', 'aria-label': dir < 0 ? 'Foto anterior' : 'Próxima foto',
    onclick: (e) => { e.stopPropagation(); mostrar(i + dir); } }, dir < 0 ? '‹' : '›') : null;
  const btnZoom = (rot, f, txt) => h('button', { type: 'button', class: 'zoom-btn', 'aria-label': rot, onclick: (e) => {
    e.stopPropagation(); const r = area.getBoundingClientRect(); if (f === 0) resetar(); else zoomEm(s * f, r.left + r.width / 2, r.top + r.height / 2, true);
  } }, txt);
  const fechar_btn = h('button', { class: 'zoom-fechar', type: 'button', 'aria-label': 'Fechar foto', onclick: (e) => { e.stopPropagation(); fechar(); } }, '✕');
  const controles = h('div', { class: 'zoom-ctrl', onclick: (e) => e.stopPropagation() },
    btnZoom('Diminuir zoom', 1 / 1.4, '−'), nivel, btnZoom('Aumentar zoom', 1.4, '+'), btnZoom('Tamanho original', 0, '⟲'));
  dica.textContent = matchMedia('(pointer: coarse)').matches ? 'Use dois dedos para ampliar' : 'Use a rodinha do mouse para ampliar · arraste para mover';
  const caixa = h('div', { class: 'zoom-caixa', onclick: (e) => e.stopPropagation() }, area,
    h('div', { class: 'zoom-rodape' }, leg, cont, btnApagar), dica);
  const fundo = h('div', { class: 'zoom-fundo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Foto ampliada', onclick: fechar },
    fechar_btn, controles, seta(-1), caixa, seta(1));
  document.addEventListener('keydown', tecla);
  document.body.append(fundo);
  mostrar(i);
  requestAnimationFrame(() => fundo.classList.add('aberto'));
  fechar_btn.focus();
}

// Deixa todas as fotos de um bloco clicáveis; abre ampliada com as outras do mesmo bloco
export function fotosAmpliaveis(bloco) {
  const imgs = [...bloco.querySelectorAll('img')];
  const lista = imgs.map((im) => ({ src: im.src, legenda: im.alt, apagar: im._apagar || null }));
  imgs.forEach((im, k) => {
    im.classList.add('ampliavel');
    im.tabIndex = 0;
    im.setAttribute('role', 'button');
    im.setAttribute('aria-label', 'Ampliar: ' + (im.alt || 'foto'));
    im.addEventListener('click', () => ampliarFoto(lista, k));
    im.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ampliarFoto(lista, k); } });
  });
  return bloco;
}

// ---------- Editor de foto (enquadrar, espelhar, girar, grade postural) ----------
const GRADE_COLS = 12, GRADE_LINS = 16; // quadrados perfeitos em 3:4 (A–L × 1–16)

function desenharGrade(ctx, W, H) {
  const cw = W / GRADE_COLS, ch = H / GRADE_LINS;
  const fino = Math.max(1, W / 600);
  ctx.save();
  // contorno escuro + linha clara para aparecer em qualquer fundo
  for (const [cor, larg] of [['rgba(0,0,0,.35)', fino * 2.2], ['rgba(255,255,255,.55)', fino]]) {
    ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath();
    for (let c = 1; c < GRADE_COLS; c++) { const x = Math.round(c * cw) + .5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let l = 1; l < GRADE_LINS; l++) { const y = Math.round(l * ch) + .5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  }
  // linha de prumo (centro) em vermelho
  ctx.strokeStyle = 'rgba(212,32,44,.85)'; ctx.lineWidth = fino * 1.6;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
  // letras e números
  const fs = Math.max(9, Math.round(cw * 0.32));
  ctx.font = `600 ${fs}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, fs / 4); ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.fillStyle = '#fff';
  for (let c = 0; c < GRADE_COLS; c++) { const t = String.fromCharCode(65 + c), x = (c + .5) * cw, y = fs * .9; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); }
  for (let l = 1; l < GRADE_LINS; l++) { const t = String(l + 1), x = fs * .9, y = (l + .5) * ch; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); }
  ctx.restore();
}

// Abre o editor. Resolve com { blob, grade } ao continuar, 'outra' para escolher outra foto, ou null ao cancelar.
export function editarFoto(arquivo, titulo = 'Ajustar foto') {
  return new Promise((resolver) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    let pronto = false;
    let s = 1, tx = 0, ty = 0, rot = 0, esp = false; // tx/ty em fração da largura/altura do quadro
    let grade = false;
    try { grade = localStorage.getItem('kaisen-grade') === '1'; } catch (e) { /* sem armazenamento */ }

    const canvas = h('canvas', { class: 'ed-canvas', 'aria-label': 'Prévia da foto — arraste para mover' });
    const quadro = h('div', { class: 'ed-quadro' }, canvas);
    const zoom = h('input', { type: 'range', min: 50, max: 400, value: 100, step: 1, class: 'ed-zoom', 'aria-label': 'Zoom' });
    const btnGrade = h('button', { type: 'button', class: 'ed-tog', 'aria-pressed': String(grade) }, icone('menu', 18), ' Grade postural');

    const desenhar = (ctx, W, H, comGrade) => {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      if (!pronto) return;
      const girado = rot % 180 !== 0;
      const iw = girado ? img.naturalHeight : img.naturalWidth, ih = girado ? img.naturalWidth : img.naturalHeight;
      const base = Math.max(W / iw, H / ih);
      ctx.save();
      ctx.translate(W / 2 + tx * W, H / 2 + ty * H);
      if (esp) ctx.scale(-1, 1);
      ctx.rotate(rot * Math.PI / 180);
      ctx.scale(base * s, base * s);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
      if (comGrade) desenharGrade(ctx, W, H);
    };
    const atualizar = () => {
      const r = quadro.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (!W || !H) return;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      desenhar(canvas.getContext('2d'), W, H, grade);
      zoom.value = Math.round(s * 100);
    };
    const setZoom = (n) => { s = Math.min(4, Math.max(0.5, n)); atualizar(); };

    zoom.addEventListener('input', () => setZoom(zoom.value / 100));
    quadro.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(s * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    const toques = new Map(); let arr = null, pin = null;
    quadro.addEventListener('pointerdown', (e) => {
      quadro.setPointerCapture(e.pointerId); toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (toques.size === 2) { const [a, b] = [...toques.values()]; pin = { d: Math.hypot(a.x - b.x, a.y - b.y), s0: s }; arr = null; }
      else arr = { x: e.clientX, y: e.clientY, tx, ty };
    });
    quadro.addEventListener('pointermove', (e) => {
      if (!toques.has(e.pointerId)) return;
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pin && toques.size === 2) { const [a, b] = [...toques.values()]; setZoom(pin.s0 * Math.hypot(a.x - b.x, a.y - b.y) / pin.d); }
      else if (arr) { const r = quadro.getBoundingClientRect(); tx = arr.tx + (e.clientX - arr.x) / r.width; ty = arr.ty + (e.clientY - arr.y) / r.height; atualizar(); }
    });
    const soltar = (e) => { toques.delete(e.pointerId); if (toques.size < 2) pin = null; if (!toques.size) arr = null; };
    quadro.addEventListener('pointerup', soltar); quadro.addEventListener('pointercancel', soltar);

    btnGrade.addEventListener('click', () => {
      grade = !grade; btnGrade.setAttribute('aria-pressed', String(grade));
      try { localStorage.setItem('kaisen-grade', grade ? '1' : '0'); } catch (e) { /* ok */ }
      atualizar();
    });
    const fim = janela(() => {
      document.removeEventListener('keydown', tecla); window.removeEventListener('resize', atualizar);
      fundo.remove(); URL.revokeObjectURL(url);
    }, resolver, null);
    const tecla = (e) => { if (e.key === 'Escape') fim(null); };
    const continuar = h('button', { type: 'button', class: 'btn largo', onclick: () => {
      const c = document.createElement('canvas'); c.width = 1500; c.height = 2000;
      desenhar(c.getContext('2d'), c.width, c.height, grade);
      continuar.disabled = true;
      c.toBlob((blob) => fim(blob ? { blob, grade } : null), 'image/jpeg', 0.9);
    } }, 'Continuar');

    const fundo = h('div', { class: 'ed-fundo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo },
      h('div', { class: 'ed-caixa' },
        h('div', { class: 'ed-topo' }, h('strong', null, titulo),
          h('button', { type: 'button', class: 'btn-icone', 'aria-label': 'Cancelar', onclick: () => fim(null) }, '✕')),
        quadro,
        h('div', { class: 'ed-linha-zoom' },
          h('button', { type: 'button', class: 'btn-icone', 'aria-label': 'Diminuir zoom', onclick: () => setZoom(s / 1.15) }, '−'),
          zoom,
          h('button', { type: 'button', class: 'btn-icone', 'aria-label': 'Aumentar zoom', onclick: () => setZoom(s * 1.15) }, '+')),
        h('div', { class: 'ed-ferr' },
          h('button', { type: 'button', class: 'ed-tog', onclick: () => { esp = !esp; atualizar(); } }, '⇋ Espelhar'),
          h('button', { type: 'button', class: 'ed-tog', onclick: () => { rot = (rot + 270) % 360; atualizar(); } }, '⟲ Girar'),
          h('button', { type: 'button', class: 'ed-tog', onclick: () => { s = 1; tx = 0; ty = 0; atualizar(); } }, 'Centralizar'),
          btnGrade),
        h('p', { class: 'ed-dica muted' }, 'Arraste a foto para enquadrar. Use o zoom (ou dois dedos) para aproximar.'),
        continuar,
        h('button', { type: 'button', class: 'btn secundario largo', onclick: () => fim('outra', true) }, icone('camera', 16), ' Escolher outra foto')));

    img.onload = () => { pronto = true; atualizar(); };
    img.onerror = () => { fim(null); aviso('Não foi possível abrir esta imagem. Tente uma foto em JPG ou PNG.', 'erro'); };
    img.src = url;
    document.addEventListener('keydown', tecla);
    window.addEventListener('resize', atualizar);
    document.body.append(fundo);
    requestAnimationFrame(atualizar);
  });
}
