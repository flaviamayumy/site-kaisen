// KAISEN · Área do aluno — login, área da treinadora e as abas do aluno.
import { dados, MODO_DEMO, hojeISO, traduzirErro, blocosDe, duplicarRotina, treinoAtual } from './dados.js?v=31';
import {
  h, limpar, icone, aviso, confirmar, acao, campo, dataBR, videoYoutube, idYoutube, nomeExibicao, vazio,
  videoPlayer, temVideo, miniaturaVideo, ehArquivoVideo, escolherExercicio, formulario, menuPontos, autocompletar, filtrar, fotosAmpliaveis, editarFoto, semAcento
} from './ui.js?v=31';
import { criarGestao } from './gestao.js?v=31';

const CFG = window.APP_CONFIG || {};
const app = document.getElementById('app');
let eu = null;

// ---------------------------------------------------------------------
// Conteúdo fixo
// ---------------------------------------------------------------------
const PERGUNTAS = [
  { k: 'objetivo', r: 'Qual é o seu principal objetivo com o treino?', t: 'area', obrig: true },
  { k: 'experiencia', r: 'Há quanto tempo você treina musculação?', t: 'select', ops: ['Nunca treinei', 'Menos de 6 meses', '6 meses a 2 anos', 'Mais de 2 anos'], obrig: true },
  { k: 'dias', r: 'Quantos dias por semana você pode treinar?', t: 'select', ops: ['1', '2', '3', '4', '5', '6', '7'], obrig: true },
  { k: 'tempo', r: 'Quanto tempo você tem para cada treino?', t: 'select', ops: ['Até 30 min', '30 a 45 min', '45 a 60 min', 'Mais de 60 min'] },
  { k: 'local', r: 'Onde você vai treinar?', t: 'select', ops: ['Academia', 'Em casa', 'Academia e em casa', 'Ao ar livre'] },
  { k: 'equipamentos', r: 'Se treina em casa, quais equipamentos você tem?', t: 'area' },
  { k: 'atividades', r: 'Pratica outras atividades físicas? Quais e quantas vezes por semana?', t: 'area' },
  { k: 'lesoes', r: 'Tem ou já teve lesões, dores ou limitações? Onde?', t: 'area' },
  { k: 'cirurgias', r: 'Já fez alguma cirurgia? Qual e quando?', t: 'area' },
  { k: 'saude', r: 'Tem alguma condição de saúde (pressão alta, diabetes, problemas cardíacos ou respiratórios etc.)?', t: 'area' },
  { k: 'medicamentos', r: 'Usa algum medicamento de forma contínua?', t: 'area' },
  { k: 'hormonizacao', r: 'Faz hormonização? Se sim, qual e há quanto tempo?', t: 'area', dica: 'Opcional. Ajuda a ajustar o treino à sua realidade.' },
  { k: 'liberacao', r: 'Tem liberação médica para atividade física?', t: 'select', ops: ['Sim', 'Não', 'Não sei'] },
  { k: 'sono', r: 'Quantas horas você dorme por noite, em média?', t: 'select', ops: ['Menos de 5 h', '5 a 6 h', '7 a 8 h', 'Mais de 8 h'] },
  { k: 'rotina', r: 'Como é sua rotina de trabalho ou estudo? (sentado, em pé, turnos…)', t: 'area' },
  { k: 'alimentacao', r: 'Como é a sua alimentação hoje?', t: 'area' },
  { k: 'preferencias', r: 'Exercícios que você gosta ou não gosta de fazer', t: 'area' },
  { k: 'obs', r: 'Algo mais que eu deva saber?', t: 'area' }
];
const ANGULOS = [['frente', 'Frente'], ['lado', 'Lado'], ['lado_braco', 'Lado · braço erguido'], ['costas', 'Costas'], ['costas_braco', 'Costas · braço erguido']];
const NOME_ANGULO = { ...Object.fromEntries(ANGULOS), outra: 'Outra' };
const ABAS = [['treinos', 'Treinos', 'dumbbell'], ['checkin', 'Check-in', 'calendar'], ['fotos', 'Fotos', 'camera'], ['perfil', 'Perfil', 'user']];
const ABAS_T = [...ABAS.filter(([a]) => a !== 'perfil'), ['anamnese', 'Anamnese', 'clipboard'], ['evolucao', 'Evolução', 'fire'], ['ficha', 'Ficha', 'user']];

const gestao = criarGestao({ pagina, girando, app, render: () => render(), primeiroNome });

// ---------------------------------------------------------------------
// Marca (torii em SVG, igual ao site)
// ---------------------------------------------------------------------
function torii(tam) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '4 10 56 48');
  s.setAttribute('width', tam);
  s.setAttribute('height', tam);
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'torii');
  s.innerHTML = '<g fill="currentColor"><path d="M6 14c9 3 43 3 52 0l-2 7H8z"/><rect x="12" y="23" width="40" height="4"/>' +
    '<rect x="29" y="19" width="6" height="8"/><rect x="16" y="19" width="5" height="37"/><rect x="43" y="19" width="5" height="37"/></g>';
  return s;
}
function cabeca() {
  return h('div', { class: 'cabeca' }, torii(58), h('h1', null, CFG.nome || 'KAISEN'),
    CFG.kanji ? h('p', { class: 'kanji' }, CFG.kanji) : null,
    CFG.subtitulo ? h('p', { class: 'eyebrow' }, CFG.subtitulo) : null);
}
const olho = (aberto) => {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', 22); s.setAttribute('height', 22); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = aberto
    ? '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></g>'
    : '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4.1M6.6 6.6A17 17 0 002 12s3.6 7 10 7a10 10 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2"/></g>';
  return s;
};

// ---------------------------------------------------------------------
// Login, recuperação e nova senha
// ---------------------------------------------------------------------
function telaEntrada(...conteudo) {
  document.body.className = 'login';
  limpar(app, h('div', { class: 'entrada' }, cabeca(), ...conteudo));
  window.scrollTo(0, 0);
}
function msg(caixa, texto, tipo = 'erro') {
  limpar(caixa, texto ? h('p', { class: 'mensagem ' + tipo, role: tipo === 'erro' ? 'alert' : 'status' }, texto) : null);
}
function campoSenha(rotulo, autocomplete) {
  const input = h('input', { type: 'password', autocomplete, required: true, minlength: 6 });
  const botao = h('button', { type: 'button', class: 'ver-senha', 'aria-label': 'Mostrar senha' }, olho(true));
  botao.addEventListener('click', () => {
    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    limpar(botao, olho(!mostrar));
    botao.setAttribute('aria-label', mostrar ? 'Esconder senha' : 'Mostrar senha');
  });
  return { input, el: campo(rotulo, h('div', { class: 'senha' }, input, botao)) };
}
async function carregando(botao, fn) {
  const texto = botao.textContent;
  botao.disabled = true; botao.textContent = 'Aguarde…';
  try { return await fn(); } finally { if (botao.isConnected) { botao.disabled = false; botao.textContent = texto; } }
}

function telaLogin(avisoOk) {
  const email = h('input', { type: 'email', autocomplete: 'username', inputmode: 'email', required: true, placeholder: 'seu@email.com' });
  const senha = campoSenha('Senha', 'current-password');
  const caixa = h('div', { 'aria-live': 'polite' });
  const entrar = h('button', { class: 'btn largo', type: 'submit' }, 'Entrar');
  const form = h('form', { novalidate: true, class: 'form' }, campo('E-mail', email), senha.el, caixa, entrar,
    h('button', { type: 'button', class: 'link', onclick: () => telaEsqueci(email.value.trim()) }, 'Esqueci minha senha'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!email.value.trim() || !senha.input.value) return msg(caixa, 'Preencha e-mail e senha.');
    msg(caixa, '');
    carregando(entrar, async () => {
      try {
        await dados.entrar(email.value, senha.input.value);
        eu = null;
        location.hash = '#/';
        await render();
      } catch (err) {
        console.error(err);
        msg(caixa, traduzirErro(err));
        senha.input.select();
      }
    });
  });
  const blocoGoogle = h('div', { class: 'bloco-google', hidden: true });
  telaEntrada(
    h('div', { class: 'cartao entrada-cartao' }, h('h2', null, 'Entrar'),
      h('p', { class: 'sub' }, 'Use o e-mail e a senha que você criou no convite da sua treinadora.'), form, blocoGoogle),
    MODO_DEMO ? h('p', { class: 'aviso-demo' }, 'Modo demonstração. Teste com ', h('b', null, 'aluno@demo.com'), ' ou ',
      h('b', null, 'treinadora@demo.com'), ', senha ', h('b', null, 'demo123'), '.') : null);
  if (avisoOk) msg(caixa, avisoOk, 'ok');
  if (dados.erroEntrada) { msg(caixa, traduzirErro(dados.erroEntrada)); dados.erroEntrada = null; }
  email.focus({ preventScroll: true });
  dados.googleAtivo().then((sim) => {
    if (!sim) return;
    const google = h('button', { class: 'btn-google', type: 'button' }, h('span', { class: 'logo-google', 'aria-hidden': 'true' }), 'Continuar com o Google');
    google.addEventListener('click', async () => {
      google.disabled = true; msg(caixa, '');
      try { await dados.entrarComGoogle(); } catch (err) { console.error(err); google.disabled = false; msg(caixa, traduzirErro(err)); }
    });
    limpar(blocoGoogle, h('div', { class: 'ou' }, h('span', null, 'ou')), google,
      h('small', { class: 'dica' }, 'Primeira vez aqui? O mesmo botão cria a sua conta. Se você já é aluno, escolha o e-mail que passou para a Flávia.'));
    blocoGoogle.hidden = false;
  });
}

// Voltar do Google com o botão "voltar" do celular traz a tela congelada, com o botão desligado
window.addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.btn-google').forEach((b) => { b.disabled = false; }); });

// Caso raro: o aluno com este e-mail já tem outra conta, então não criamos um aluno repetido
function telaAguardando(perfil) {
  const trocar = h('button', { class: 'btn secundario largo', type: 'button' }, 'Entrar com outra conta');
  trocar.addEventListener('click', () => carregando(trocar, async () => { await dados.sair(); eu = null; telaLogin(); }));
  const verificar = h('button', { class: 'link', type: 'button', style: 'display:block' }, 'Verificar de novo');
  verificar.addEventListener('click', () => carregando(verificar, async () => {
    eu = null; await render();
    if (verificar.isConnected || document.querySelector('.tela-aguardando')) aviso('Esta conta ainda não está ligada a um aluno.');
  }));
  telaEntrada(h('div', { class: 'cartao entrada-cartao tela-aguardando' }, h('h2', null, 'Você já tem outra conta'),
    h('p', { class: 'sub' }, 'O aluno com o e-mail ', h('b', null, perfil.email), ' já usa o app com outro e-mail. Entre com ele para ver os seus treinos.'),
    h('div', { class: 'aguardando-botoes' }, trocar), verificar));
}

// O e-mail automático do Supabase sai em inglês, então o aluno pede o link à treinadora
// O aluno pede o link por e-mail (enviado pelo Resend, em português). O WhatsApp fica de plano B.
const WHATS_TREINADORA = '5514998508571';
function telaEsqueci(emailInicial = '') {
  const email = h('input', { type: 'email', autocomplete: 'username', inputmode: 'email', required: true, placeholder: 'seu@email.com', value: emailInicial });
  const caixa = h('div', { 'aria-live': 'polite' });
  const enviar = h('button', { class: 'btn largo', type: 'submit' }, 'Enviar link');
  const texto = encodeURIComponent('Oi, Flávia! Esqueci a minha senha do app Kaisen. Pode me mandar um novo link?');
  const form = h('form', { novalidate: true, class: 'form' }, campo('E-mail da sua conta', email), caixa, enviar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!email.value.trim()) return msg(caixa, 'Digite o seu e-mail.');
    carregando(enviar, async () => {
      try {
        await dados.recuperar(email.value);
        msg(caixa, 'Pronto! Se esse e-mail tiver conta, chega em instantes uma mensagem com o link para criar a nova senha. Confira também o spam.', 'ok');
      } catch (err) { msg(caixa, traduzirErro(err)); }
    });
  });
  telaEntrada(h('div', { class: 'cartao entrada-cartao' }, h('h2', null, 'Recuperar senha'),
    h('p', { class: 'sub' }, 'Digite o seu e-mail. Vamos mandar um link para você criar uma nova senha.'), form,
    h('p', { class: 'sub ajuda-senha' }, 'Não lembra o e-mail ou a mensagem não chegou? ',
      h('a', { target: '_blank', rel: 'noopener', href: `https://wa.me/${WHATS_TREINADORA}?text=${texto}` }, 'Peça ajuda no WhatsApp'), '.'),
    h('button', { type: 'button', class: 'link', style: 'display:block', onclick: () => telaLogin() }, 'Voltar para o login')));
  email.focus({ preventScroll: true });
}

// Link da treinadora (#/convite) ou do e-mail de recuperação (#/redefinir): o token só é usado
// quando o aluno toca no botão (assim a prévia do WhatsApp ou o antivírus do e-mail não gasta o link).
function telaConvite(token, recuperacao = false) {
  const caixa = h('div', { 'aria-live': 'polite' });
  const entrar = h('button', { class: 'btn largo', type: 'button' }, recuperacao ? 'Criar nova senha' : 'Criar minha senha');
  entrar.addEventListener('click', () => carregando(entrar, async () => {
    try {
      await dados.entrarComConvite(token);
      eu = null;
      location.hash = '#/nova-senha';
    } catch (err) { msg(caixa, traduzirErro(err)); }
  }));
  telaEntrada(h('div', { class: 'cartao entrada-cartao' }, h('h2', null, recuperacao ? 'Nova senha' : 'Boas-vindas!'),
    h('p', { class: 'sub' }, recuperacao ? 'Toque no botão para criar a sua nova senha.' : 'Sua treinadora criou o seu acesso. Escolha uma senha para ver seus treinos.'), caixa, entrar,
    h('a', { class: 'link', href: '#/' }, 'Já tenho senha')));
}

function telaNovaSenha() {
  const s1 = campoSenha('Nova senha', 'new-password');
  const s2 = campoSenha('Repita a nova senha', 'new-password');
  const caixa = h('div', { 'aria-live': 'polite' });
  const salvar = h('button', { class: 'btn largo', type: 'submit' }, 'Salvar nova senha');
  const form = h('form', { novalidate: true, class: 'form' }, s1.el, s2.el, caixa, salvar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (s1.input.value.length < 6) return msg(caixa, 'A senha precisa ter pelo menos 6 caracteres.');
    if (s1.input.value !== s2.input.value) return msg(caixa, 'As senhas não são iguais.');
    carregando(salvar, async () => {
      try {
        await dados.novaSenha(s1.input.value);
        aviso('Senha alterada!');
        location.hash = '#/';
        await render();
      } catch (err) { msg(caixa, traduzirErro(err)); }
    });
  });
  telaEntrada(h('div', { class: 'cartao entrada-cartao' }, h('h2', null, 'Nova senha'),
    h('p', { class: 'sub' }, 'Crie uma senha com pelo menos 6 caracteres.'), form));
}

// ---------------------------------------------------------------------
// Estrutura das telas internas
// ---------------------------------------------------------------------
const CHAVE_MODO = 'kaisen-modo-aluna';
function modoAluna() { try { return sessionStorage.getItem(CHAVE_MODO) === '1'; } catch (e) { return false; } }
function setModoAluna(v) { try { v ? sessionStorage.setItem(CHAVE_MODO, '1') : sessionStorage.removeItem(CHAVE_MODO); } catch (e) { /* ok */ } }

function pagina({ titulo, voltar, nav = false } = {}) {
  // no computador o menu fica sempre na lateral; no celular, só nas telas principais
  const gestora = !!eu && eu.papel === 'treinadora' && !modoAluna();
  document.body.className = 'dentro' + (nav ? ' com-abas' : '') + (gestora ? ' gestora' : '');
  const conteudo = h('main', { class: 'conteudo', id: 'conteudo' });
  const sair = h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Sair da conta', title: 'Sair' }, icone('logout'));
  sair.addEventListener('click', async () => {
    if (!(await confirmar('Sair da sua conta?', 'Sair'))) return;
    await dados.sair();
    eu = null;
    telaLogin('Você saiu da sua conta.');
  });
  const topo = h('header', { class: 'topo' },
    voltar ? h('a', { href: voltar, class: 'btn-icone', 'aria-label': 'Voltar' }, icone('back'))
      : h('a', { class: 'marca', href: '#/', 'aria-label': 'Início' }, torii(24),
        h('span', { class: 'marca-nome' }, CFG.nome || 'KAISEN'),
        CFG.kanji ? h('span', { class: 'marca-kanji' }, CFG.kanji) : null),
    voltar ? h('h1', { class: 'titulo-topo' }, titulo || '') : h('span', { class: 'espaco' }),
    sair);
  limpar(app,
    MODO_DEMO ? h('div', { class: 'faixa-demo' }, 'Modo demonstração: os dados ficam só neste aparelho.') : null,
    eu && eu.papel === 'treinadora' && modoAluna() && nav === true
      ? h('div', { class: 'faixa-modo' }, h('span', null, 'Seus treinos (visão de aluna)'),
        h('button', { type: 'button', class: 'btn secundario mini-btn', onclick: () => { setModoAluna(false); location.hash = '#/'; render(); } }, icone('back', 14), ' Área da treinadora'))
      : null,
    topo,
    !voltar && titulo ? h('h1', { class: 'titulo-pagina' }, titulo) : null,
    conteudo,
    gestora ? navTreinadora() : navAluno());
  window.scrollTo(0, 0);
  return conteudo;
}

function navAluno() {
  const atual = (location.hash.slice(2).split('/')[0]) || 'treinos';
  const ativo = atual === 'treino' ? 'treinos' : atual === 'anamnese' ? 'perfil' : atual;
  return h('nav', { class: 'abas', 'aria-label': 'Abas' },
    ABAS.map(([rota, rotulo, ic]) => h('a', {
      href: '#/' + rota, class: 'aba' + (ativo === rota ? ' ativa' : ''), 'aria-current': ativo === rota ? 'page' : false
    }, icone(ic), h('span', null, rotulo))));
}

function navTreinadora() {
  let atual = (location.hash.slice(2).split('/')[0]) || 'alunos';
  if (atual === 'aluno') atual = 'alunos';
  if (atual === 'exercicio' || atual === 'videos') atual = 'exercicios';
  if (['feedbacks', 'notificacoes', 'ficha'].includes(atual)) atual = 'alunos';
  const itens = [['alunos', 'Alunos', 'users'], ['painel', 'Painel', 'chart'], ['exercicios', 'Exercícios', 'dumbbell'], ['eu', 'Meus treinos', 'fire']];
  return h('nav', { class: 'abas', 'aria-label': 'Menu' },
    itens.map(([rota, rotulo, ic]) => h('a', {
      href: '#/' + rota, class: 'aba' + (atual === rota ? ' ativa' : ''), 'aria-current': atual === rota ? 'page' : false
    }, icone(ic), h('span', null, rotulo))));
}

function girando(el) {
  limpar(el, h('div', { class: 'carregando-bloco' }, h('span', { class: 'giro', 'aria-hidden': 'true' }), 'Carregando…'));
}

// ---------------------------------------------------------------------
// Roteamento
// ---------------------------------------------------------------------
let renderAtual = 0;
async function render() {
  const meu = ++renderAtual;
  let partes = (location.hash.slice(1) || '/').split('?')[0].split('/').filter(Boolean);
  if ((partes[0] || '').includes('access_token=') || (partes[0] || '').includes('error=')) partes = [];
  const [r0, r1, r2, r3, r4] = partes;
  try {
    if (r0 === 'nova-senha') return telaNovaSenha();
    if (r0 === 'recuperar-email') return telaEsqueci();
    if (r0 === 'convite' && r1) return telaConvite(r1);
    if (r0 === 'redefinir' && r1) return telaConvite(r1, true);
    if (!eu) {
      const u = await dados.usuario();
      if (meu !== renderAtual) return;
      if (!u) return telaLogin();
      eu = await dados.meuPerfil();
      if (meu !== renderAtual) return;
      if (!eu) {
        telaEntrada(h('div', { class: 'cartao entrada-cartao' }, h('h2', null, 'Conta sem perfil'),
          h('p', { class: 'sub' }, 'Sua conta existe, mas o perfil ainda não foi criado. Fale com a sua treinadora.'),
          h('button', { class: 'btn largo', onclick: async () => { await dados.sair(); telaLogin(); } }, 'Sair')));
        return;
      }
      if (eu.papel === 'aluno' && !(await dados.temAcesso())) {
        const perfil = eu;
        eu = null; // confere de novo a cada tentativa
        if (meu === renderAtual) telaAguardando(perfil);
        return;
      }
      if (meu !== renderAtual) return;
    }

    if (eu.papel === 'treinadora' && r0 === 'eu') { setModoAluna(true); location.replace('#/treinos'); return; }
    if (eu.papel === 'treinadora' && !modoAluna()) {
      if (r0 === 'aluno' && r2 === 'treino') return telaEditorTreino(r1, r3, r4);
      if (r0 === 'aluno' && r2 === 'rotina' && r3) return telaRotina(r1, r3);
      if (r0 === 'aluno' && r2 === 'relatorio' && r3 && r4) return telaRelatorio(r1, r3, r4);
      if (r0 === 'aluno' && r1) return telaAlunoDaTreinadora(r1, r2 || 'treinos', r3);
      if (r0 === 'painel') return await gestao.telaPainel();
      if (r0 === 'ficha' && r1) return await gestao.telaFicha(r1);
      if (r0 === 'exercicios' || r0 === 'videos') return telaExercicios();
      if (r0 === 'exercicio' && r1) return telaExercicio(r1);
      if (r0 === 'feedbacks') return telaFeedbacks(r1 === 'resolvidos');
      if (r0 === 'notificacoes') return telaNotificacoes();
      return telaAlunos();
    }

    // aluno
    if (r0 === 'treino' && r1) return telaTreinoDoAluno(r1);
    if (r0 === 'anamnese') return await abrirAba(pagina({ titulo: 'Anamnese', voltar: '#/perfil' }), 'anamnese', eu, false);
    const aba = ABAS.some(([a]) => a === r0) ? r0 : 'treinos';
    const titulos = { treinos: primeiroNome(eu) ? `Olá, ${primeiroNome(eu)}!` : 'Seus treinos', checkin: 'Check-in', fotos: 'Antes e depois', perfil: 'Seu perfil' };
    const main = pagina({ titulo: titulos[aba], nav: true });
    await abrirAba(main, aba, eu, false);
  } catch (e) {
    console.error(e);
    aviso(traduzirErro(e), 'erro');
  }
}

function primeiroNome(p) {
  const n = nomeExibicao(p);
  return n.includes('@') ? '' : n.split(' ')[0];
}

async function abrirAba(el, aba, aluno, souTreinadora, sub) {
  girando(el);
  if (aba === 'treinos') return abaTreinos(el, aluno, souTreinadora, sub);
  if (aba === 'checkin') return abaCheckin(el, aluno, souTreinadora);
  if (aba === 'fotos') return abaFotos(el, aluno, souTreinadora);
  if (aba === 'perfil') return abaPerfil(el, aluno);
  if (aba === 'anamnese') return abaAnamnese(el, aluno, souTreinadora);
  if (aba === 'evolucao') return abaEvolucao(el, aluno);
  if (aba === 'ficha' && souTreinadora) return gestao.abaFicha(el, aluno);
}

// ---------------------------------------------------------------------
// TREINADORA: início
// ---------------------------------------------------------------------
// ---------- notificações (treinadora) ----------
const URL_NOTIF = () => String(CFG.supabaseUrl || '').replace(/\/$/, '') + '/functions/v1/notificar';
function b64uParaBytes(t) { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); return Uint8Array.from(s, (c) => c.charCodeAt(0)); }
const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalado = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

async function estadoNotificacoes() {
  if (MODO_DEMO) return 'demo';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return ehIOS() && !instalado() ? 'instalar' : 'sem-suporte';
  if (Notification.permission === 'denied') return 'bloqueado';
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    return sub && Notification.permission === 'granted' ? 'ativo' : 'inativo';
  } catch (e) { return 'inativo'; }
}

async function ativarNotificacoes() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Você não permitiu as notificações. Dá para liberar nos Ajustes do celular.');
  const reg = await navigator.serviceWorker.ready;
  const tok = await dados.tokenAcesso();
  const { chave } = await fetch(URL_NOTIF() + '?acao=chave', { headers: { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${tok}` } }).then((r) => r.json());
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uParaBytes(chave) });
  await dados.salvarInscricaoPush(sub);
}

async function testarNotificacao() {
  const tok = await dados.tokenAcesso();
  const r = await fetch(URL_NOTIF(), { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${tok}` }, body: JSON.stringify({ acao: 'teste' }) }).then((x) => x.json());
  if (!r.enviados) throw new Error('Não consegui enviar o teste. Tente ativar de novo.');
}

function cartaoNotificacoes() {
  const caixa = h('div', { class: 'cartao notif' });
  const desenhar = async () => {
    const st = await estadoNotificacoes();
    if (st === 'demo' || st === 'sem-suporte') { caixa.remove(); return; }
    const titulo = h('div', { class: 'notif-topo' }, icone('sino', 20), h('strong', null, 'Notificações de treino'));
    if (st === 'ativo') {
      const teste = h('button', { class: 'btn secundario mini-btn', type: 'button' }, 'Enviar teste');
      teste.addEventListener('click', () => acao(teste, async () => { await testarNotificacao(); aviso('Teste enviado! Confira a notificação.'); }));
      limpar(caixa, titulo, h('p', { class: 'sub' }, 'Ativadas neste aparelho ✓ Você recebe um aviso quando um aluno finaliza o treino, com o comentário dele.'), teste);
      caixa.classList.add('notif-ok');
    } else if (st === 'instalar') {
      limpar(caixa, titulo, h('p', { class: 'sub' }, 'No iPhone, as notificações só funcionam com o app instalado: no Safari, toque em Compartilhar → Adicionar à Tela de Início e abra pelo ícone.'));
    } else if (st === 'bloqueado') {
      limpar(caixa, titulo, h('p', { class: 'sub' }, 'As notificações estão bloqueadas. Libere em Ajustes → Notificações → Kaisen e abra o app de novo.'));
    } else {
      const ativar = h('button', { class: 'btn pequeno', type: 'button' }, icone('sino', 16), ' Ativar notificações');
      ativar.addEventListener('click', () => acao(ativar, async () => { await ativarNotificacoes(); aviso('Notificações ativadas!'); await desenhar(); }));
      limpar(caixa, titulo, h('p', { class: 'sub' }, 'Receba um aviso no celular quando um aluno finalizar o treino, igual ao MFit.'), ativar);
    }
  };
  desenhar();
  return caixa;
}

// ---------- mensagem rápida para o aluno (WhatsApp / e-mail) ----------
const LINK_APP = 'https://www.flaviamayumi.com.br/app-aluno';
function soDigitos(t) { return String(t || '').replace(/\D/g, ''); }
function telefoneBR(t) {
  const d = soDigitos(t).replace(/^55(?=\d{10,11}$)/, '');
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : String(t || '');
}
function linkWhats(tel, texto) {
  let d = soDigitos(tel);
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(texto)}`;
}
const MODELOS_MSG = [
  ['Refazer anamnese', (n) => `Oi, ${n}! Tudo bem? 😊\nDei uma olhada na sua anamnese e algumas respostas ficaram incompletas. Consegue revisar com calma para eu montar o seu treino do jeito certo?\nÉ só abrir o app e tocar no aviso "Revise sua anamnese": ${LINK_APP}\nQualquer dúvida, me chama!`, true],
  ['Fotos de avaliação', (n) => `Oi, ${n}! Chegou a hora de atualizar as fotos de avaliação 📸\nAbra o app na aba Fotos e envie frente, lado e costas: ${LINK_APP}`],
  ['Lembrete de check-in', (n) => `Oi, ${n}! Não esquece de fazer o check-in no app quando terminar o treino, e anotar as cargas 💪\nAssim eu consigo acompanhar a sua evolução de pertinho: ${LINK_APP}`],
  ['Mensagem livre', (n) => `Oi, ${n}! `]
];
async function mensagemAluno(aluno, aoMudar) {
  const nome = primeiroNome(aluno) || 'tudo bem';
  let modelo = MODELOS_MSG[0];
  const texto = h('textarea', { rows: 7 });
  texto.value = modelo[1](nome);
  const pedir = h('input', { type: 'checkbox', checked: true });
  const linhaPedir = h('label', { class: 'check-linha' }, pedir, h('span', null, 'Mostrar um aviso no app pedindo a revisão da anamnese'));
  const chips = h('div', { class: 'chips modelos-msg' }, MODELOS_MSG.map((m, i) => {
    const b = h('button', { type: 'button', class: 'chip' + (i === 0 ? ' ativo' : '') }, m[0]);
    b.addEventListener('click', () => {
      modelo = m; texto.value = m[1](nome); linhaPedir.hidden = !m[2];
      chips.querySelectorAll('.chip').forEach((x) => x.classList.toggle('ativo', x === b));
    });
    return b;
  }));
  const tel = h('input', { type: 'tel', inputmode: 'tel', value: aluno.telefone || '', placeholder: '(14) 99999-9999' });
  const anteriorTel = aluno.telefone || '';
  const fundoFechar = () => fundo.remove();
  const enviar = async (via) => {
    const msg = texto.value.trim();
    if (!msg) return aviso('Escreva a mensagem.', 'erro');
    if (via === 'whats' && soDigitos(tel.value).length < 10) return aviso('Coloque o WhatsApp do aluno com DDD.', 'erro');
    if (via === 'email' && !aluno.email) return aviso('Este aluno não tem e-mail cadastrado.', 'erro');
    // abre o app de mensagem já (precisa acontecer no toque, senão o celular bloqueia)
    const url = via === 'whats' ? linkWhats(tel.value, msg)
      : `mailto:${aluno.email}?subject=${encodeURIComponent(`${modelo[0] === 'Mensagem livre' ? 'Mensagem' : modelo[0]} — Treinadora Flávia Mayumi`)}&body=${encodeURIComponent(msg)}`;
    if (via === 'whats') window.open(url, '_blank'); else location.href = url;
    fundoFechar();
    try {
      if (tel.value.trim() !== anteriorTel) { await dados.atualizarPerfil(aluno.id, { telefone: tel.value.trim() }); aluno.telefone = tel.value.trim() || null; }
      if (modelo[2] && pedir.checked) await dados.pedirRefazerAnamnese(aluno.id);
      if (aoMudar) aoMudar();
    } catch (e) { aviso(traduzirErro(e), 'erro'); }
  };
  const fundo = h('div', { class: 'cron-fundo', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Mensagem para ${nome}`, onclick: (e) => { if (e.target === fundo) fundoFechar(); } },
    h('div', { class: 'cartao dialogo form-dialogo msg-dialogo' },
      h('div', { class: 'escolha-topo' }, h('h2', null, `Mensagem para ${primeiroNome(aluno) || nomeExibicao(aluno)}`),
        h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Fechar', onclick: fundoFechar }, '✕')),
      h('label', { class: 'rotulo' }, 'Escolha um modelo'), chips,
      campo('Mensagem (pode editar)', texto), linhaPedir,
      campo('WhatsApp do aluno', tel, aluno.telefone ? null : 'Fica salvo na ficha para as próximas vezes.'),
      h('div', { class: 'linha-botoes msg-botoes' },
        h('button', { type: 'button', class: 'btn btn-whats', onclick: () => enviar('whats') }, icone('chat', 16), ' Enviar no WhatsApp'),
        h('button', { type: 'button', class: 'btn secundario', onclick: () => enviar('email') }, 'Enviar por e-mail'))));
  document.body.append(fundo);
}

// ---------- TREINADORA: início (saudação + atalhos), feedbacks e notificações ----------
function saudacao() { const hr = new Date().getHours(); return hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite'; }

function painelInicio() {
  const badge = h('span', { class: 'atalho-badge', hidden: true });
  const statusNotif = h('small', { class: 'atalho-sub' }, '');
  const caixa = h('div', { class: 'inicio-painel' },
    h('p', { class: 'saudacao' }, `${saudacao()}, Treinadora`),
    h('div', { class: 'atalhos' },
      h('a', { class: 'atalho', href: '#/feedbacks' }, h('span', { class: 'atalho-ic' }, icone('chat', 26), badge), h('span', null, 'Feedbacks')),
      h('a', { class: 'atalho', href: '#/notificacoes' }, h('span', { class: 'atalho-ic' }, icone('sino', 26)), h('span', null, 'Notificações'), statusNotif),
      h('a', { class: 'atalho', href: '#/exercicios' }, h('span', { class: 'atalho-ic' }, icone('dumbbell', 26)), h('span', null, 'Exercícios'))));
  dados.contarFeedbacksPendentes().then((n) => { if (n > 0) { badge.textContent = n > 99 ? '99+' : n; badge.hidden = false; } }).catch(() => {});
  estadoNotificacoes().then((st) => {
    if (st === 'ativo') statusNotif.textContent = 'ativadas';
    else if (st !== 'demo' && st !== 'sem-suporte') { statusNotif.textContent = 'ativar'; statusNotif.classList.add('alerta'); }
  });
  return caixa;
}

function telaNotificacoes() {
  const main = pagina({ titulo: 'Notificações', voltar: '#/' });
  limpar(main, cartaoNotificacoes(),
    h('p', { class: 'sub' }, 'Você recebe um aviso no celular sempre que um aluno finaliza o treino, com o comentário que ele deixou.'));
}

const horaBR = (iso) => (iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '');
const dataHoraBR = (iso) => (iso ? `${new Date(iso).toLocaleDateString('pt-BR')} ${horaBR(iso)}` : '');
function duracaoTxt(ini, fim) {
  if (!ini || !fim) return '';
  const s = Math.round((new Date(fim) - new Date(ini)) / 1000);
  if (!(s > 0) || s > 6 * 3600) return '';
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  return hh ? `${hh}h ${String(mm).padStart(2, '0')}m` : `${mm}m ${String(ss).padStart(2, '0')}s`;
}

async function telaFeedbacks(resolvidos) {
  const main = pagina({ titulo: 'Feedbacks', voltar: '#/' });
  girando(main);
  let lista = await dados.listarFeedbacksTreino({ resolvidos });
  const cacheCargas = new Map();
  const busca = h('input', { type: 'search', placeholder: 'Pesquise por aluno', 'aria-label': 'Pesquisar por aluno' });
  const area = h('div', { class: 'lista fb-lista' });
  const recarregar = () => telaFeedbacks(resolvidos);

  const cartao = (c) => {
    const nome = c.aluno ? nomeExibicao(c.aluno) : 'Aluno';
    const dur = duracaoTxt(c.inicio, c.fim);
    const treinoBox = h('div', { class: 'fb-treino', hidden: true });
    const verTreino = h('button', { type: 'button', class: 'link fb-ver' }, 'Ver treino');
    verTreino.addEventListener('click', async () => {
      if (!treinoBox.hidden) { treinoBox.hidden = true; verTreino.textContent = 'Ver treino'; return; }
      verTreino.textContent = 'Carregando…';
      try {
        if (!cacheCargas.has(c.aluno_id)) cacheCargas.set(c.aluno_id, await dados.listarCargas(c.aluno_id).catch(() => []));
        const doDia = cacheCargas.get(c.aluno_id).filter((x) => x.dia === c.dia);
        limpar(treinoBox, doDia.length
          ? doDia.map((x) => h('div', { class: 'fb-ex' }, h('strong', null, x.exercicio),
            h('span', null, (Array.isArray(x.series) && x.series.length ? x.series : [{ carga: x.carga, reps: x.reps }])
              .filter((sv) => sv.carga !== null && sv.carga !== undefined)
              .map((sv) => `${kgTxt(sv.carga)} kg${sv.reps ? ` × ${sv.reps}` : ''}`).join('  ·  '))))
          : h('p', { class: 'sub' }, 'O aluno não anotou cargas neste treino.'),
          c.treino_id ? h('a', { class: 'link', href: `#/aluno/${c.aluno_id}/treino/${c.treino_id}` }, 'Abrir o treino completo') : null);
        treinoBox.hidden = false; verTreino.textContent = 'Fechar treino';
      } catch (e) { verTreino.textContent = 'Ver treino'; aviso(traduzirErro(e), 'erro'); }
    });
    const responder = h('button', { type: 'button', class: 'btn largo' }, c.resposta ? 'Editar resposta' : 'Responder');
    responder.addEventListener('click', async () => {
      const txt = h('textarea', { rows: 4, placeholder: `Escreva para ${primeiroNome(c.aluno || {}) || 'o aluno'}…` }); txt.value = c.resposta || '';
      const ok = await formulario({ titulo: `Responder ${primeiroNome(c.aluno || {}) || ''}`.trim(), corpo: [c.nota ? h('p', { class: 'fb-citacao' }, `“${c.nota}”`) : null, campo('Sua resposta', txt)],
        textoOk: 'Enviar', validar: () => (txt.value.trim() ? null : 'Escreva a resposta.'), salvar: () => dados.responderCheckin(c.id, txt.value.trim()) });
      if (ok) { aviso('Resposta enviada! O aluno vê no check-in dele.'); recarregar(); }
    });
    const resolver = h('button', { type: 'button', class: 'btn largo secundario' }, resolvidos ? 'Voltar para pendentes' : 'Resolver');
    resolver.addEventListener('click', () => acao(resolver, async () => { await dados.resolverCheckins([c.id], !resolvidos); lista = lista.filter((x) => x.id !== c.id); desenhar(); }));
    return h('div', { class: 'cartao fb' },
      h('div', { class: 'fb-topo' },
        h('div', { class: 'avatar', 'aria-hidden': 'true' }, (nome[0] || '?').toUpperCase()),
        h('a', { class: 'fb-nome', href: `#/aluno/${c.aluno_id}/checkin` }, nome),
        h('span', { class: 'fb-tag' }, c.treino_nome || 'Treino livre')),
      h('div', { class: 'fb-quando' }, h('span', null, '📅 ', dataBR(c.dia)), c.created_at ? h('span', null, '🕒 ', horaBR(c.fim || c.created_at)) : null),
      c.intensidade ? h('p', { class: 'fb-linha' }, h('strong', null, 'Intensidade: '), c.intensidade) : null,
      h('p', { class: 'fb-linha' }, h('strong', null, 'Feedback: '), c.nota ? c.nota : h('span', { class: 'muted' }, 'O aluno não deixou um comentário')),
      dur ? h('div', { class: 'fb-tempo' },
        h('span', null, 'Início:'), h('span', null, dataHoraBR(c.inicio)),
        h('span', null, 'Fim:'), h('span', null, dataHoraBR(c.fim)),
        h('strong', null, 'Tempo de treino:'), h('strong', null, dur)) : null,
      c.resposta ? h('div', { class: 'fb-resposta' }, h('strong', null, 'Sua resposta'), h('p', null, c.resposta)) : null,
      h('div', { class: 'fb-acoes' }, verTreino, treinoBox, responder, resolver));
  };

  const desenhar = () => {
    const q = semAcento(busca.value.trim().toLowerCase());
    const vis = lista.filter((c) => !q || semAcento(nomeExibicao(c.aluno || {}).toLowerCase()).includes(q));
    limpar(area, vis.length ? vis.map(cartao) : vazio(resolvidos ? 'Nenhum feedback resolvido ainda.' : 'Tudo em dia! Nenhum treino novo para ver. 🎉'));
    resolverTodos.hidden = resolvidos || !lista.length;
  };
  const resolverTodos = h('button', { type: 'button', class: 'btn largo' }, 'Resolver todos');
  resolverTodos.addEventListener('click', async () => {
    if (!(await confirmar(`Marcar os ${lista.length} feedbacks como resolvidos?`, 'Resolver todos'))) return;
    acao(resolverTodos, async () => { await dados.resolverCheckins(lista.map((c) => c.id)); lista = []; desenhar(); aviso('Tudo resolvido!'); });
  });
  busca.addEventListener('input', desenhar);
  main.classList.add('tela-fb');
  limpar(main,
    h('div', { class: 'chips fb-abas' },
      h('a', { class: 'chip' + (!resolvidos ? ' ativo' : ''), href: '#/feedbacks' }, 'Feedbacks'),
      h('a', { class: 'chip' + (resolvidos ? ' ativo' : ''), href: '#/feedbacks/resolvidos' }, 'Resolvidos')),
    resolverTodos, busca, area);
  desenhar();
}

async function telaAlunos() {
  const main = pagina({ titulo: 'Início', nav: 'treinadora' });
  girando(main);
  main.classList.add('tela-inicio');
  const lista = h('div', { class: 'lista' });
  await gestao.listaAlunos(lista);
  limpar(main, painelInicio(), lista);
}

async function telaAlunoDaTreinadora(id, aba, sub) {
  const main = pagina({ titulo: 'Aluno', voltar: '#/alunos' });
  girando(main);
  const aluno = await dados.perfil(id);
  if (!aluno) return limpar(main, vazio('Aluno não encontrado.'));
  app.querySelector('.titulo-topo').textContent = nomeExibicao(aluno);
  if (!ABAS_T.some(([a]) => a === aba)) aba = 'treinos';

  const corpo = h('div', { class: 'aba-corpo' });
  const cab = h('div', { class: 'cartao cabecalho-aluno' });
  const desenharCab = () => limpar(cab,
    h('div', { class: 'avatar grande', 'aria-hidden': 'true' }, (nomeExibicao(aluno)[0] || '?').toUpperCase()),
    h('div', { class: 'cab-info' },
      h('strong', null, aluno.nome || 'Sem nome cadastrado'),
      aluno.nome_social ? h('small', null, `Nome social: ${aluno.nome_social}`) : null,
      h('small', null, [aluno.pronomes, aluno.email, aluno.telefone ? telefoneBR(aluno.telefone) : ''].filter(Boolean).join(' · '))),
    h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Editar dados do aluno', title: 'Editar dados', onclick: editarDados }, icone('edit', 18)),
    h('button', { class: 'btn pequeno btn-contato', type: 'button', onclick: () => mensagemAluno(aluno, desenharCab) }, icone('chat', 16), ' Mensagem'));
  function editarDados() {
    const nome = h('input', { value: aluno.nome || '' });
    const social = h('input', { value: aluno.nome_social || '' });
    const pron = h('input', { value: aluno.pronomes || '', placeholder: 'ex.: ela/dela' });
    const tel = h('input', { value: aluno.telefone || '', type: 'tel', inputmode: 'tel', placeholder: '(14) 99999-9999' });
    const salvar = h('button', { class: 'btn pequeno', type: 'submit' }, 'Salvar');
    limpar(cab, h('form', { class: 'form largo', onsubmit: (e) => {
      e.preventDefault();
      acao(salvar, async () => {
        await dados.atualizarPerfil(aluno.id, { nome: nome.value.trim(), nome_social: social.value.trim(), pronomes: pron.value.trim(), telefone: tel.value.trim() });
        Object.assign(aluno, { nome: nome.value.trim(), nome_social: social.value.trim() || null, pronomes: pron.value.trim() || null, telefone: tel.value.trim() || null });
        app.querySelector('.titulo-topo').textContent = nomeExibicao(aluno);
        aviso('Dados salvos!');
        desenharCab();
      });
    } }, h('div', { class: 'grade-campos' }, campo('Nome completo', nome), campo('Nome social', social), campo('Pronomes', pron), campo('WhatsApp', tel)),
    h('div', { class: 'linha-botoes' }, salvar, h('button', { class: 'btn texto', type: 'button', onclick: desenharCab }, 'Cancelar'))));
  }
  desenharCab();

  limpar(main, cab,
    h('div', { class: 'chips chips-6', role: 'tablist' }, ABAS_T.map(([v, r]) =>
      h('a', { class: 'chip' + (aba === v ? ' ativo' : ''), href: `#/aluno/${id}/${v}`, role: 'tab', 'aria-selected': aba === v ? 'true' : 'false' }, r))),
    corpo);
  await abrirAba(corpo, aba, aluno, true, sub);
}

// ---------------------------------------------------------------------
// ABA TREINOS
// ---------------------------------------------------------------------
async function abaTreinos(el, aluno, souT, sub) {
  const [treinos, anamnese] = await Promise.all([dados.listarTreinos(aluno.id), souT ? null : dados.obterAnamnese(aluno.id)]);
  if (!souT) {
    const ativos = treinos.filter(treinoAtual);
    // agrupa por rotina (só aparece a(s) rotina(s) atual(is))
    const grupos = [];
    ativos.forEach((t) => {
      const chave = t.rotina ? t.rotina.id : '-';
      let g = grupos.find((x) => x.chave === chave);
      if (!g) grupos.push(g = { chave, rotina: t.rotina, treinos: [] });
      g.treinos.push(t);
    });
    const aero = h('div', { class: 'aero-aluno' });
    limpar(el,
      !aluno.nome || (!anamnese && !aluno.telefone) ? h('a', { class: 'cartao alerta-cartao', href: '#/perfil' }, icone('user'),
        h('span', null, h('strong', null, 'Complete seu perfil'), h('small', null, 'Confira seu nome, pronomes e WhatsApp.'))) : null,
      !anamnese ? h('a', { class: 'cartao alerta-cartao', href: '#/anamnese' }, icone('clipboard'),
        h('span', null, h('strong', null, 'Preencha sua anamnese'), h('small', null, 'Leva poucos minutos e é essencial para o seu treino.')))
        : anamnese.pedir_refazer ? h('a', { class: 'cartao alerta-cartao', href: '#/anamnese' }, icone('clipboard'),
          h('span', null, h('strong', null, 'Revise sua anamnese'), h('small', null, 'Sua treinadora pediu para você completar algumas respostas.'))) : null,
      ativos.length ? grupos.map((g) => [
        g.rotina ? h('div', { class: 'rotina-aluno' }, h('strong', null, g.rotina.nome),
          g.rotina.inicio || g.rotina.fim ? h('small', null, icone('calendar', 14), ' ', periodoRotina(g.rotina)) : null) : null,
        h('div', { class: 'lista grade-larga' }, g.treinos.map((t) => h('a', { class: 'cartao treino-aluno', href: `#/treino/${t.id}` },
          h('div', null, h('strong', null, t.nome), h('small', null, `${t.itens.length} exercício(s)`)),
          h('span', { class: 'play', 'aria-hidden': 'true' }, icone('play', 20)))))])
        : vazio('Sua treinadora ainda está montando seus treinos. Eles aparecem aqui assim que ficarem prontos.'),
      aero);
    painelAerobico(aero, aluno, false);
    return;
  }

  // ---------- treinadora: rotinas (periodização) e aeróbico ----------
  const base = `#/aluno/${aluno.id}/treinos`;
  const modo = sub || 'atuais';
  const seletor = h('div', { class: 'seg', role: 'tablist' },
    h('a', { class: 'seg-op' + (modo !== 'aerobico' ? ' ativo' : ''), href: base, role: 'tab', 'aria-selected': modo !== 'aerobico' }, 'Rotinas de treino'),
    h('a', { class: 'seg-op' + (modo === 'aerobico' ? ' ativo' : ''), href: base + '/aerobico', role: 'tab', 'aria-selected': modo === 'aerobico' }, 'Aeróbico'));
  if (modo === 'aerobico') {
    const caixa = h('div', { class: 'cartao bloco-rotinas' });
    limpar(el, seletor, caixa);
    return painelAerobico(caixa, aluno, true);
  }
  const rotinas = await dados.listarRotinas(aluno.id);
  const recarregar = () => abrirAba(el, 'treinos', aluno, true, sub);
  const simples = async (fn, msg) => { try { await fn(); aviso(msg); recarregar(); } catch (e) { aviso(traduzirErro(e), 'erro'); } };
  const atuais = rotinas.filter((r) => !r.arquivada && !r.excluida_em);
  const arquivadas = rotinas.filter((r) => r.arquivada && !r.excluida_em);
  const excluidas = rotinas.filter((r) => r.excluida_em);

  const cartaoRotina = (r) => {
    const abrir = `#/aluno/${aluno.id}/rotina/${r.id}`;
    const ops = r.excluida_em ? [
      ['Restaurar', () => simples(() => dados.marcarRotina(r.id, { excluida_em: null }), 'Rotina restaurada.')],
      'sep',
      ['Apagar de vez', async () => {
        if (!(await confirmar(`Apagar "${r.nome}" para sempre, com todos os treinos dela? Não dá para desfazer.`, 'Apagar de vez'))) return;
        simples(() => dados.apagarRotina(r.id), 'Rotina apagada.');
      }, true]
    ] : [
      ['Abrir', () => { location.hash = abrir; }],
      ['Editar dados da rotina', async () => { if (await dialogoRotina(aluno, r)) recarregar(); }],
      ['Duplicar', async () => { const n = await dialogoDuplicar(aluno, r); if (n && n.aluno_id === aluno.id) location.hash = `#/aluno/${aluno.id}/rotina/${n.id}`; else recarregar(); }],
      [r.arquivada ? 'Reativar (voltar para atuais)' : 'Arquivar', () => simples(() => dados.marcarRotina(r.id, { arquivada: !r.arquivada }),
        r.arquivada ? 'Rotina reativada. O aluno volta a ver esses treinos.' : 'Rotina arquivada. O aluno não vê mais esses treinos.')],
      'sep',
      ['Excluir', async () => {
        if (!(await confirmar(`Excluir "${r.nome}"? Ela vai para "Excluídas" e pode ser restaurada depois.`, 'Excluir'))) return;
        simples(() => dados.marcarRotina(r.id, { excluida_em: new Date().toISOString() }), 'Rotina excluída.');
      }, true]
    ];
    return h('div', { class: 'rotina-cartao' + (r.arquivada || r.excluida_em ? ' antiga' : '') },
      h('a', { class: 'rotina-link', href: abrir },
        h('span', { class: 'rotina-icone', 'aria-hidden': 'true' }, icone('dumbbell', 28)),
        h('span', { class: 'rotina-info' },
          h('strong', null, r.nome),
          h('span', { class: 'rotina-datas' }, icone('calendar', 15), ' ', periodoRotina(r)),
          h('small', null, [[r.objetivo, r.nivel].filter(Boolean).join(' | '), `${r.qtd} treino${r.qtd === 1 ? '' : 's'}`].filter(Boolean).join(' · ')))),
      menuPontos(ops, `Opções da rotina ${r.nome}`));
  };

  if (modo === 'arquivadas' || modo === 'excluidas') {
    const lista = modo === 'arquivadas' ? arquivadas : excluidas;
    limpar(el, seletor, h('div', { class: 'cartao bloco-rotinas' },
      h('div', { class: 'rotinas-topo' },
        h('a', { class: 'btn texto', href: base }, icone('back', 16), ' Voltar'),
        h('h2', null, modo === 'arquivadas' ? 'Rotinas arquivadas' : 'Rotinas excluídas')),
      modo === 'excluidas' && lista.length ? h('p', { class: 'muted' }, 'Rotinas excluídas podem ser restauradas. Para sumir de vez, use "Apagar de vez" no menu ⋮.') : null,
      lista.length ? lista.map(cartaoRotina) : vazio(modo === 'arquivadas' ? 'Nenhuma rotina arquivada ainda.' : 'Nenhuma rotina excluída.')));
    return;
  }

  const soltos = treinos.filter((t) => !t.rotina_id);
  limpar(el, seletor, h('div', { class: 'cartao bloco-rotinas' },
    h('button', { class: 'criar-rotina', type: 'button', onclick: async () => {
      const r = await dialogoRotina(aluno, null);
      if (r) location.hash = `#/aluno/${aluno.id}/rotina/${r.id}`;
    } }, icone('plus', 20), ' Criar rotina'),
    h('div', { class: 'linha-dupla' },
      h('a', { class: 'btn-claro', href: base + '/arquivadas' }, 'Arquivadas', arquivadas.length ? h('span', { class: 'conta' }, arquivadas.length) : null),
      h('a', { class: 'btn-claro', href: base + '/excluidas' }, 'Excluídas', excluidas.length ? h('span', { class: 'conta' }, excluidas.length) : null)),
    atuais.length ? atuais.map(cartaoRotina) : vazio('Nenhuma rotina atual. Crie a primeira, por exemplo "Adaptação".'),
    soltos.length ? h('div', { class: 'soltos' },
      h('p', null, h('strong', null, `${soltos.length} treino(s) sem rotina`), h('br'), h('small', { class: 'muted' }, soltos.map((t) => t.nome).join(', '))),
      h('button', { class: 'btn pequeno secundario', type: 'button', onclick: async () => {
        const r = await dialogoRotina(aluno, { nome: 'Rotina atual' }, true);
        if (!r) return;
        for (const t of soltos) await dados.moverTreino(t.id, r.id);
        aviso('Treinos organizados na rotina!'); recarregar();
      } }, 'Colocar numa rotina')) : null));
}

function periodoRotina(r) {
  if (!r.inicio && !r.fim) return 'Sem datas';
  return `${r.inicio ? dataBR(r.inicio) : '…'} – ${r.fim ? dataBR(r.fim) : '…'}`;
}

const OBJETIVOS = ['Adaptação', 'Hipertrofia', 'Emagrecimento', 'Força', 'Condicionamento', 'Resistência', 'Saúde e qualidade de vida', 'Performance'];
const NIVEIS = ['Adaptação', 'Iniciante', 'Intermediário', 'Avançado'];

function camposRotina(r = {}) {
  const nome = h('input', { value: r.nome || '', required: true, placeholder: 'ex.: Adaptação · Mesociclo I · Troca 1' });
  const inicio = h('input', { type: 'date', value: r.inicio || '' });
  const fim = h('input', { type: 'date', value: r.fim || '' });
  const objetivo = h('input', { value: r.objetivo || '', list: 'lista-objetivos', placeholder: 'ex.: Hipertrofia' });
  const nivel = h('select', null, h('option', { value: '' }, '—'), NIVEIS.map((n) => h('option', { value: n, selected: r.nivel === n }, n)));
  const corpo = h('div', { class: 'form' },
    h('datalist', { id: 'lista-objetivos' }, OBJETIVOS.map((o) => h('option', { value: o }))),
    campo('Nome da rotina', nome),
    h('div', { class: 'grade-campos' }, campo('Início', inicio), campo('Fim', fim)),
    h('div', { class: 'grade-campos' }, campo('Objetivo', objetivo), campo('Nível', nivel)));
  const valores = () => ({ nome: nome.value.trim(), inicio: inicio.value || null, fim: fim.value || null, objetivo: objetivo.value.trim() || null, nivel: nivel.value || null });
  const validar = () => {
    if (!nome.value.trim()) return 'Dê um nome para a rotina.';
    if (inicio.value && fim.value && fim.value < inicio.value) return 'A data de fim está antes do início.';
    return null;
  };
  return { corpo, valores, validar };
}

// Criar / editar rotina. Devolve a rotina salva ou null.
async function dialogoRotina(aluno, r, sempreNova = false) {
  const editar = r && r.id && !sempreNova;
  const f = camposRotina(r || { inicio: hojeISO() });
  return formulario({
    titulo: editar ? 'Editar rotina' : 'Criar rotina', corpo: f.corpo, textoOk: editar ? 'Salvar' : 'Criar rotina', validar: f.validar,
    salvar: async () => {
      const salvo = await dados.salvarRotina({ ...(editar ? { id: r.id } : {}), aluno_id: aluno.id, ...f.valores() });
      aviso(editar ? 'Rotina atualizada!' : 'Rotina criada!');
      return salvo;
    }
  });
}

function diaSeguinte(iso) {
  if (!iso) return hojeISO();
  const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + 1); return hojeISO(d);
}

// Duplicar rotina (para o mesmo aluno ou para outro). A cópia não leva nenhuma referência à original.
async function dialogoDuplicar(aluno, r) {
  const comFicha = new Set((await dados.listarFichas()).map((f) => f.perfil_id));
  const alunos = (await dados.listarAlunos()).filter((a) => comFicha.has(a.id)); // sem contas aguardando
  const destino = h('select', null, alunos.map((a) => h('option', { value: a.id, selected: a.id === aluno.id }, nomeExibicao(a) + (a.id === aluno.id ? ' (este aluno)' : ''))));
  const f = camposRotina({ ...r, inicio: diaSeguinte(r.fim), fim: '' });
  const arquivar = h('input', { type: 'checkbox', checked: !r.arquivada });
  const linhaArq = h('label', { class: 'check-linha' }, arquivar, h('span', null, `Arquivar "${r.nome}" depois de copiar (o aluno passa a ver só a nova)`));
  const dica = h('small', { class: 'muted' }, 'Para outro aluno, a cópia chega como uma rotina normal dele. Nada indica de onde veio.');
  const atualizar = () => { linhaArq.hidden = destino.value !== aluno.id || r.arquivada; dica.hidden = destino.value === aluno.id; };
  destino.addEventListener('change', atualizar); atualizar();
  return formulario({
    titulo: 'Duplicar rotina', textoOk: 'Duplicar',
    corpo: h('div', { class: 'form' }, campo('Copiar para', destino), dica, f.corpo, linhaArq),
    validar: f.validar,
    salvar: async () => {
      const nova = await duplicarRotina(dados, r.id, { aluno_id: destino.value, ...f.valores() });
      if (destino.value === aluno.id && arquivar.checked && !r.arquivada) await dados.marcarRotina(r.id, { arquivada: true });
      const outro = alunos.find((a) => a.id === destino.value);
      aviso(destino.value === aluno.id ? 'Rotina duplicada! Agora é só ajustar os treinos.' : `Rotina copiada para ${nomeExibicao(outro)}.`);
      return nova;
    }
  });
}

// Página de uma rotina: os treinos dela
async function telaRotina(alunoId, rotinaId) {
  const main = pagina({ titulo: 'Rotina', voltar: `#/aluno/${alunoId}/treinos` });
  girando(main);
  const [aluno, rot, todos] = await Promise.all([dados.perfil(alunoId), dados.obterRotina(rotinaId), dados.listarTreinos(alunoId)]);
  if (!aluno || !rot) return limpar(main, vazio('Rotina não encontrada.'));
  app.querySelector('.titulo-topo').textContent = nomeExibicao(aluno);
  const treinos = todos.filter((t) => t.rotina_id === rotinaId);
  const recarregar = () => telaRotina(alunoId, rotinaId);
  const status = rot.excluida_em ? 'Excluída' : rot.arquivada ? 'Arquivada' : 'Atual';

  const cab = h('div', { class: 'cartao rotina-cab' },
    h('div', { class: 'rotina-cab-topo' },
      h('span', { class: 'rotina-icone', 'aria-hidden': 'true' }, icone('dumbbell', 28)),
      h('div', { class: 'rotina-info' },
        h('span', { class: 'selo ' + status.toLowerCase() }, status),
        h('h2', null, rot.nome),
        h('span', { class: 'rotina-datas' }, icone('calendar', 15), ' ', periodoRotina(rot)),
        [rot.objetivo, rot.nivel].some(Boolean) ? h('small', null, [rot.objetivo, rot.nivel].filter(Boolean).join(' | ')) : null),
      menuPontos([
        ['Editar dados da rotina', async () => { if (await dialogoRotina(aluno, rot)) recarregar(); }],
        ['Duplicar', async () => { const n = await dialogoDuplicar(aluno, { ...rot, qtd: treinos.length }); if (n && n.aluno_id === alunoId) location.hash = `#/aluno/${alunoId}/rotina/${n.id}`; else if (n) recarregar(); }],
        rot.excluida_em ? null : [rot.arquivada ? 'Reativar (voltar para atuais)' : 'Arquivar', async () => {
          await dados.marcarRotina(rot.id, { arquivada: !rot.arquivada });
          aviso(rot.arquivada ? 'Rotina reativada.' : 'Rotina arquivada.'); recarregar();
        }]
      ], 'Opções da rotina')),
    rot.excluida_em || rot.arquivada ? h('p', { class: 'muted aviso-rotina' }, 'O aluno não vê os treinos desta rotina.') : null);

  const cartaoTreino = (t) => h('div', { class: 'cartao treino' },
    h('div', { class: 'treino-topo' },
      h('div', null, h('strong', null, t.nome), h('small', null, `${t.itens.length} exercício(s)`)),
      h('a', { class: 'btn pequeno', href: `#/aluno/${alunoId}/treino/${t.id}` }, icone('edit', 16), ' Editar')),
    t.itens.length ? h('ol', { class: 'mini-lista' }, t.itens.map((i) =>
      h('li', null, i.exercicio, h('span', { class: 'muted' }, ' ' + resumoSeries(i))))) : null,
    h('div', { class: 'linha-botoes fim' },
      h('button', { class: 'btn texto', type: 'button', onclick: (e) => acao(e.currentTarget, async () => {
        await dados.salvarTreino({ aluno_id: alunoId, rotina_id: rotinaId, nome: t.nome + ' (cópia)', observacoes: t.observacoes }, t.itens.map(({ id, treino_id, ...i }) => i));
        aviso('Treino duplicado!'); recarregar();
      }) }, 'Duplicar'),
      h('button', { class: 'btn texto perigo', type: 'button', onclick: async (e) => {
        const b = e.currentTarget;
        if (!(await confirmar(`Excluir "${t.nome}"? Os check-ins do aluno continuam salvos.`, 'Excluir'))) return;
        acao(b, async () => { await dados.excluirTreino(t.id); aviso('Treino excluído.'); recarregar(); });
      } }, 'Excluir')));

  limpar(main, cab,
    h('a', { class: 'btn largo', href: `#/aluno/${alunoId}/treino/novo/${rotinaId}` }, icone('plus', 18), ' Novo treino'),
    treinos.length ? h('div', { class: 'lista grade-larga' }, treinos.map(cartaoTreino)) : vazio('Esta rotina ainda não tem treinos. Crie o Treino A!'));
}

// ---------------------------------------------------------------------
// AERÓBICO
// ---------------------------------------------------------------------
const MODALIDADES = ['Esteira (caminhada)', 'Esteira (corrida)', 'Esteira inclinada', 'Bicicleta ergométrica', 'Elíptico', 'Escada', 'Remo', 'Caminhada ao ar livre',
  'Corrida ao ar livre', 'Natação', 'HIIT', 'Pular corda', 'Spinning'];
const MOMENTOS = ['Após o treino', 'Antes do treino', 'Em jejum', 'Em dias sem musculação', 'Em qualquer horário'];

async function painelAerobico(el, aluno, souT) {
  const lista = await dados.listarAerobicos(aluno.id);
  const vis = souT ? lista : lista.filter((a) => a.ativo);
  const recarregar = () => painelAerobico(el, aluno, souT);
  const cartao = (a) => h('div', { class: 'aero-cartao' + (a.ativo ? '' : ' pausado') },
    h('div', { class: 'aero-topo' },
      h('span', { class: 'rotina-icone pequeno', 'aria-hidden': 'true' }, icone('corrida', 22)),
      h('div', { class: 'aero-nome' }, h('strong', null, a.modalidade), !a.ativo ? h('span', { class: 'selo arquivada' }, 'Pausado') : null),
      souT ? menuPontos([
        ['Editar', async () => { if (await dialogoAerobico(aluno, a)) recarregar(); }],
        [a.ativo ? 'Pausar (aluno deixa de ver)' : 'Reativar', async () => { await dados.salvarAerobico({ ...a, ativo: !a.ativo }); recarregar(); }],
        'sep',
        ['Excluir', async () => { if (!(await confirmar(`Excluir o aeróbico "${a.modalidade}"?`, 'Excluir'))) return; await dados.excluirAerobico(a.id); aviso('Aeróbico excluído.'); recarregar(); }, true]
      ], `Opções do aeróbico ${a.modalidade}`) : null),
    h('div', { class: 'aero-dados' },
      a.duracao ? h('span', null, icone('timer', 14), ' ', a.duracao) : null,
      a.intensidade ? h('span', null, icone('fire', 14), ' ', a.intensidade) : null,
      a.frequencia ? h('span', null, icone('calendar', 14), ' ', a.frequencia) : null,
      a.momento ? h('span', null, icone('check', 14), ' ', a.momento) : null),
    a.observacao ? h('p', { class: 'obs' }, a.observacao) : null);
  if (!souT) {
    if (!vis.length) return limpar(el);
    return limpar(el, h('h2', { class: 'secao-titulo' }, icone('corrida', 18), ' Aeróbico'), vis.map(cartao));
  }
  limpar(el,
    h('button', { class: 'criar-rotina', type: 'button', onclick: async () => { if (await dialogoAerobico(aluno, null)) recarregar(); } }, icone('plus', 20), ' Adicionar aeróbico'),
    vis.length ? vis.map(cartao) : vazio('Nenhum aeróbico prescrito ainda.'));
}

async function dialogoAerobico(aluno, a) {
  const x = a || {};
  const modalidade = h('input', { value: x.modalidade || '', list: 'lista-modalidades', required: true, placeholder: 'ex.: Esteira inclinada' });
  const duracao = h('input', { value: x.duracao || '', placeholder: 'ex.: 30 min' });
  const intensidade = h('input', { value: x.intensidade || '', placeholder: 'ex.: Zona 2 · 6 km/h · inclinação 8%' });
  const frequencia = h('input', { value: x.frequencia || '', placeholder: 'ex.: 3x por semana' });
  const momento = h('input', { value: x.momento || '', list: 'lista-momentos', placeholder: 'ex.: Após o treino' });
  const obs = h('textarea', { rows: 2, placeholder: 'Orientações (opcional)' }, x.observacao || '');
  return formulario({
    titulo: a ? 'Editar aeróbico' : 'Adicionar aeróbico', textoOk: 'Salvar',
    corpo: h('div', { class: 'form' },
      h('datalist', { id: 'lista-modalidades' }, MODALIDADES.map((m) => h('option', { value: m }))),
      h('datalist', { id: 'lista-momentos' }, MOMENTOS.map((m) => h('option', { value: m }))),
      campo('Modalidade', modalidade),
      h('div', { class: 'grade-campos' }, campo('Duração', duracao), campo('Frequência', frequencia)),
      campo('Intensidade', intensidade),
      campo('Quando fazer', momento),
      campo('Observações', obs)),
    validar: () => (!modalidade.value.trim() ? 'Escolha a modalidade.' : null),
    salvar: async () => {
      await dados.salvarAerobico({ ...(a ? { id: a.id, ativo: a.ativo } : {}), aluno_id: aluno.id, modalidade: modalidade.value.trim(), duracao: duracao.value.trim(),
        intensidade: intensidade.value.trim(), frequencia: frequencia.value.trim(), momento: momento.value.trim(), observacao: obs.value.trim() });
      aviso('Aeróbico salvo!');
      return true;
    }
  });
}

// Editor de treino (treinadora)
async function telaEditorTreino(alunoId, treinoId, rotinaNova) {
  const novo = !treinoId || treinoId === 'novo';
  const main = pagina({ titulo: novo ? 'Novo treino' : 'Editar treino', voltar: rotinaNova ? `#/aluno/${alunoId}/rotina/${rotinaNova}` : `#/aluno/${alunoId}/treinos` });
  girando(main);
  const [treino, usados, base] = await Promise.all([novo ? null : dados.obterTreino(treinoId), dados.exerciciosConhecidos(), dados.listarExercicios().catch(() => [])]);
  if (!novo && !treino) return limpar(main, vazio('Treino não encontrado.'));
  const rotinaId = treino ? treino.rotina_id : (rotinaNova || null);
  const voltarPara = rotinaId ? `#/aluno/${alunoId}/rotina/${rotinaId}` : `#/aluno/${alunoId}/treinos`;
  const voltarEl = app.querySelector('a[aria-label="Voltar"]'); if (voltarEl) voltarEl.setAttribute('href', voltarPara);
  // a biblioteca de vídeos tem prioridade sobre exercícios já usados em outros treinos
  const porNome = new Map();
  usados.forEach((c) => porNome.set(c.exercicio.trim().toLowerCase(), { exercicio: c.exercicio, video_url: c.video_url }));
  base.forEach((x) => porNome.set(x.nome.trim().toLowerCase(), { exercicio: x.nome, video_url: x.video_url || '', base: x }));
  const conhecidos = [...porNome.values()].sort((a, b) => a.exercicio.localeCompare(b.exercicio));
  // opções do autocomplete: primeiro a sua base, depois nomes já usados em treinos
  const opcoesAuto = () => conhecidos.map((c) => ({ nome: c.exercicio, c,
    busca: c.base ? [...(c.base.grupos || []), c.base.equipamento, ...(c.base.marcacoes || [])].filter(Boolean).join(' ') : '' }));
  const linhaAuto = (o) => [
    h('span', { class: 'auto-nome' }, o.nome, o.c.video_url ? h('span', { class: 'escolha-video', title: 'Tem vídeo' }, icone('video', 14)) : null),
    o.c.base ? h('span', { class: 'auto-det' }, [(o.c.base.grupos || []).join(', '), o.c.base.equipamento].filter(Boolean).join(' · ') || 'Da sua base')
      : h('span', { class: 'auto-det' }, 'Usado em treinos (fora da base)')];
  // aplica um exercício da base no item do treino: nome, vídeo, instruções e séries padrão
  const ehPadrao = (it) => it.blocos.length === 1 && !it.blocos[0].nota && it.blocos[0].series === '3' && it.blocos[0].repeticoes === '10-12' && !it.blocos[0].carga;
  const aplicar = (it, c, { manterSeries = false } = {}) => {
    it.exercicio = c.exercicio; it.video_url = c.video_url || ''; it.videoAuto = true;
    const b = c.base;
    if (b && b.instrucoes && !(it.observacao || '').trim()) it.observacao = b.instrucoes;
    if (!manterSeries && b && b.serie_padrao && ehPadrao(it)) it.blocos = [{ tipo: '', carga: '', ...b.serie_padrao }];
  };
  const lista = null;

  const nome = h('input', { value: treino ? treino.nome : '', required: true, placeholder: 'ex.: Treino A – Inferiores' });
  const obs = h('textarea', { rows: 2, placeholder: 'Orientações gerais (aquecimento, intensidade…)' }, treino ? (treino.observacoes || '') : '');
  const itens = treino ? treino.itens.map((i) => ({ ...i })) : [];
  const caixaItens = h('div', { class: 'itens' });
  const novaLinha = (tipo = '') => ({ tipo, series: '3', repeticoes: '10-12', carga: '', descanso: '60s' });
  const vazioItem = () => ({ exercicio: '', video_url: '', observacao: '', blocos: [novaLinha()] });
  itens.forEach((i) => { i.blocos = blocosDe(i).map((b) => ({ ...b })); });
  const tipos = h('datalist', { id: 'tipos-serie' },
    ['Aquecimento', 'Reconhecimento', 'Força', 'Válida', 'Hipertrofia', 'Drop-set', 'Rest-pause', 'Back-off', 'Falha', 'Isometria'].map((t) => h('option', { value: t })));
  if (!itens.length) itens.push(vazioItem());

  const opcoesExercicio = () => conhecidos.map((c) => ({ exercicio: c.exercicio, video_url: c.video_url || '', c,
    detalhe: c.base ? [(c.base.grupos || []).join(', '), c.base.equipamento].filter(Boolean).join(' · ') : '',
    busca: c.base ? [...(c.base.grupos || []), c.base.equipamento, ...(c.base.marcacoes || [])].filter(Boolean).join(' ') : '' }));

  // Menu ⋯ de cada exercício (como no MFit)
  const menuItem = (it, n) => {
    const caixa = h('div', { class: 'menu-mais' });
    const pop = h('div', { class: 'menu-pop', role: 'menu', hidden: true });
    const fecharFora = (e) => { if (!caixa.contains(e.target)) fechar(); };
    const fechar = () => { pop.hidden = true; document.removeEventListener('pointerdown', fecharFora); };
    const opc = (rot, fn, perigo) => h('button', { type: 'button', role: 'menuitem', class: 'menu-opc' + (perigo ? ' perigo' : ''), onclick: () => { fechar(); fn(); } }, rot);
    limpar(pop,
      opc('Trocar exercício', async () => {
        const e = await escolherExercicio({ titulo: 'Substituir exercício', opcoes: opcoesExercicio(), inicial: '' });
        if (!e) return;
        const obsAntes = it.observacao;
        aplicar(it, e.c || { exercicio: e.exercicio, video_url: e.video_url }, { manterSeries: true });
        it.observacao = obsAntes;
        desenhar(); aviso(`Trocado por "${e.exercicio}". Séries e observações mantidas.`);
      }),
      opc('Adicionar exercício alternativo', async () => {
        const e = await escolherExercicio({ titulo: 'Exercício alternativo', subtitulo: 'O aluno poderá usar este no lugar, com as mesmas séries.', opcoes: opcoesExercicio() });
        if (!e) return;
        it.alternativos = [...(it.alternativos || []), { exercicio: e.exercicio, video_url: e.video_url || '' }];
        desenhar();
      }),
      h('hr'),
      opc('Excluir exercício', async () => {
        if (!(await confirmar(`Excluir "${it.exercicio || 'este exercício'}" do treino?`, 'Excluir'))) return;
        itens.splice(n, 1); desenhar();
      }, true));
    const botao = h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Mais opções do exercício', 'aria-haspopup': 'menu', onclick: () => {
      if (pop.hidden) { pop.hidden = false; setTimeout(() => document.addEventListener('pointerdown', fecharFora)); } else fechar();
    } }, icone('mais', 22));
    caixa.append(botao, pop);
    return caixa;
  };

  // Lista de alternativos dentro do cartão do exercício
  const alternativasEditor = (it) => {
    const alts = it.alternativos || [];
    if (!alts.length) return null;
    return h('div', { class: 'alternativos' },
      h('span', { class: 'alt-titulo' }, icone('troca', 14), ' Alternativos'),
      alts.map((a, k) => h('div', { class: 'alt-item' },
        h('span', { class: 'alt-nome' }, a.exercicio, temVideo(a.video_url) ? h('span', { class: 'escolha-video', title: 'Tem vídeo' }, icone('video', 13)) : null),
        h('button', { class: 'btn-texto', type: 'button', title: 'Usar como exercício principal', onclick: () => {
          const atual = { exercicio: it.exercicio, video_url: it.video_url || '' };
          it.exercicio = a.exercicio; it.video_url = a.video_url || '';
          it.alternativos[k] = atual; desenhar();
        } }, 'Tornar principal'),
        h('button', { class: 'btn-icone perigo', type: 'button', 'aria-label': `Remover alternativo ${a.exercicio}`, onclick: () => { it.alternativos.splice(k, 1); desenhar(); } }, icone('trash', 15)))));
  };

  // Uma linha de série no estilo do MFit: [≡] Série/rep | Carga | Intervalo [lixeira]
  const linhaSerie = (it, b, k) => {
    const serieRep = h('input', { value: juntarSerieRep(b), placeholder: '3/ 8-12', 'aria-label': `Série e repetições da linha ${k + 1}`,
      oninput: (e) => { Object.assign(b, separarSerieRep(e.target.value)); } });
    const inp = (c, ph, rot, extra = {}) => h('input', { value: b[c] || '', placeholder: ph, 'aria-label': `${rot} da linha ${k + 1}`, ...extra,
      oninput: (e) => { b[c] = e.target.value; } });
    const alca = h('button', { class: 'alca', type: 'button', 'aria-label': 'Arrastar para reordenar' }, icone('menu', 18));
    const ehTexto = typeof b.nota === 'string';
    const linha = ehTexto
      ? h('div', { class: 'linha-serie linha-texto', 'data-k': k },
        alca,
        h('label', { class: 'cel' }, h('span', null, 'Texto'),
          h('textarea', { rows: 1, placeholder: 'ex.: na última série, drop-set até a falha', 'aria-label': `Texto da linha ${k + 1}`,
            oninput: (e) => { b.nota = e.target.value; ajustarAltura(e.target); } }, b.nota)),
        h('button', { class: 'btn-icone perigo', type: 'button', 'aria-label': `Remover linha ${k + 1}`,
          onclick: () => { it.blocos.splice(k, 1); desenhar(); } }, icone('trash', 16)))
      : h('div', { class: 'linha-serie', 'data-k': k },
      alca,
      h('label', { class: 'cel' }, h('span', null, 'Série/rep'), serieRep),
      h('label', { class: 'cel' }, h('span', null, 'Carga'), inp('carga', '0', 'Carga')),
      h('label', { class: 'cel' }, h('span', null, 'Intervalo'), inp('descanso', '60s', 'Intervalo')),
      h('button', { class: 'btn-icone perigo', type: 'button', 'aria-label': `Remover linha ${k + 1}`, disabled: it.blocos.filter((x) => typeof x.nota !== 'string').length === 1,
        onclick: () => { it.blocos.splice(k, 1); desenhar(); } }, icone('trash', 16)));
    if (!ehTexto && b.tipo) linha.querySelector('.cel span').append(h('em', null, ` · ${b.tipo}`));
    if (ehTexto) requestAnimationFrame(() => ajustarAltura(linha.querySelector('textarea')));
    // arrastar para reordenar (mouse e toque)
    alca.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const caixa = linha.parentElement;
      linha.classList.add('arrastando');
      const mover = (e) => {
        const alvo = [...caixa.children].find((el) => el !== linha && (() => { const r = el.getBoundingClientRect(); return e.clientY > r.top && e.clientY < r.bottom; })());
        if (!alvo) return;
        const r = alvo.getBoundingClientRect();
        caixa.insertBefore(linha, e.clientY < r.top + r.height / 2 ? alvo : alvo.nextSibling);
      };
      const soltar = () => {
        window.removeEventListener('pointermove', mover);
        window.removeEventListener('pointerup', soltar);
        window.removeEventListener('pointercancel', soltar);
        linha.classList.remove('arrastando');
        const ordem = [...caixa.children].map((el) => Number(el.dataset.k));
        it.blocos = ordem.map((x) => it.blocos[x]);
        desenhar();
      };
      window.addEventListener('pointermove', mover);
      window.addEventListener('pointerup', soltar);
      window.addEventListener('pointercancel', soltar);
    });
    return linha;
  };


  const desenhar = () => {
    limpar(caixaItens, itens.map((it, n) => {
      const entrada = (k, rot, ph, extra = {}) => campo(rot, h('input', { value: it[k] || '', placeholder: ph, ...extra, oninput: (e) => { it[k] = e.target.value; } }));
      const exercicio = h('input', { value: it.exercicio || '', placeholder: 'Digite para buscar na sua base…', required: true,
        oninput: (e) => {
          it.exercicio = e.target.value;
          const c = porNome.get(e.target.value.trim().toLowerCase());
          if (c && c.video_url && (!it.video_url || it.videoAuto)) { it.video_url = c.video_url; it.videoAuto = true; video.value = c.video_url; pintarMidia(); }
        } });
      const video = h('input', { type: 'url', inputmode: 'url', value: it.video_url || '', placeholder: 'https://youtu.be/…',
        oninput: (e) => { it.video_url = e.target.value; it.videoAuto = false; } });
      const vid = temVideo(it.video_url || '');
      const midia = h('div', { class: 'item-video' });
      const pintarMidia = () => {
        const m = temVideo(it.video_url || '') ? miniaturaVideo(it.video_url, () => limpar(midia, videoPlayer(it.video_url, { autoplay: true }))) : null;
        limpar(midia, m);
      };
      pintarMidia();
      video.onchange = () => desenhar();
      const linhas = h('div', { class: 'linhas-serie' }, it.blocos.map((b, k) => linhaSerie(it, b, k)));
      return h('div', { class: 'cartao item' },
        h('div', { class: 'item-topo' },
          h('span', { class: 'num' }, n + 1),
          h('div', { class: 'item-nome' }, autocompletar(exercicio, {
            opcoes: opcoesAuto, desenhar: linhaAuto,
            escolher: (o) => { aplicar(it, o.c); desenhar(); },
            vazio: (q) => h('span', null, `"${q}" não está na sua base. `, h('a', { href: '#/exercicio/novo', target: '_blank' }, 'Cadastrar exercício'))
          })),
          h('div', { class: 'item-acoes' },
            h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Subir exercício', disabled: n === 0, onclick: () => { [itens[n - 1], itens[n]] = [itens[n], itens[n - 1]]; desenhar(); } }, icone('up', 18)),
            h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Descer exercício', disabled: n === itens.length - 1, onclick: () => { [itens[n + 1], itens[n]] = [itens[n], itens[n + 1]]; desenhar(); } }, icone('down', 18)),
            menuItem(it, n))),
        midia,
        alternativasEditor(it),
        linhas,
        campo('Observações', h('textarea', { rows: 2, placeholder: 'ex.: Progredir em todas as séries e se manter dentro das reps programadas.',
          oninput: (e) => { it.observacao = e.target.value; } }, it.observacao || '')),
        h('div', { class: 'botoes-serie' },
          h('button', { class: 'btn', type: 'button', onclick: () => {
            const ult = [...it.blocos].reverse().find((x) => typeof x.nota !== 'string');
            it.blocos.push(ult ? { ...ult, tipo: '' } : novaLinha());
            desenhar();
          } }, 'Adicionar série'),
          h('button', { class: 'btn secundario', type: 'button', onclick: () => {
            it.blocos.push({ nota: '' });
            desenhar();
            requestAnimationFrame(() => [...caixaItens.children][n]?.querySelectorAll('.linha-texto textarea')[it.blocos.filter((x) => typeof x.nota === 'string').length - 1]?.focus());
          } }, 'Adicionar texto'),
          h('button', { class: 'btn secundario', type: 'button', onclick: async () => {
            const outros = itens.filter((x) => x !== it);
            if (!outros.length) return aviso('Adicione outro exercício para replicar as séries.', 'erro');
            if (!(await confirmar(`Copiar as séries de "${it.exercicio || 'este exercício'}" (${resumoSeries(it)}) para os outros ${outros.length} exercício(s) deste treino?`, 'Replicar'))) return;
            outros.forEach((x) => { x.blocos = it.blocos.map((b) => ({ ...b })); });
            desenhar();
            aviso('Séries replicadas!');
          } }, 'Replicar séries')),
        h('details', { class: 'link-video', open: !vid && !!it.video_url },
          h('summary', null, vid ? 'Trocar vídeo' : 'Adicionar vídeo'),
          campo('Link do vídeo', video, 'Dica: cadastre o exercício na aba Exercícios com o vídeo; ao escolher pelo nome, o vídeo vem junto.')));
    }));
  };

  const salvar = h('button', { class: 'btn largo', type: 'submit' }, 'Salvar treino');
  limpar(main, h('form', { class: 'form', onsubmit: (e) => {
    e.preventDefault();
    const validos = itens.filter((i) => (i.exercicio || '').trim());
    if (!nome.value.trim()) return aviso('Dê um nome ao treino.', 'erro');
    if (!validos.length) return aviso('Adicione pelo menos um exercício.', 'erro');
    const linkRuim = validos.find((i) => i.video_url && !temVideo(i.video_url));
    if (linkRuim) return aviso(`O link de vídeo de "${linkRuim.exercicio}" não é válido. Use um link do YouTube ou um vídeo da sua biblioteca.`, 'erro');
    acao(salvar, async () => {
      await dados.salvarTreino({ id: treino ? treino.id : null, aluno_id: alunoId, rotina_id: rotinaId, nome: nome.value.trim(), observacoes: obs.value.trim() },
        validos.map((i) => {
          const blocos = i.blocos.map((b) => (typeof b.nota === 'string' ? { nota: b.nota.trim() } : { tipo: (b.tipo || '').trim(), series: (b.series || '').trim(), repeticoes: (b.repeticoes || '').trim(),
            carga: (b.carga || '').trim(), descanso: (b.descanso || '').trim() })).filter((b) => b.nota || b.tipo || b.series || b.repeticoes || b.carga || b.descanso);
          const serieRows = blocos.filter((b) => !('nota' in b));
          const p = serieRows.find((b) => !/aquec|reconh/i.test(b.tipo)) || serieRows[0] || {};
          const { videoAuto, ...limpo } = i;
          limpo.alternativos = (i.alternativos || []).filter((a) => (a.exercicio || '').trim());
          return { ...limpo, exercicio: i.exercicio.trim(), video_url: (i.video_url || '').trim(), blocos,
            series: p.series || '', repeticoes: p.repeticoes || '', carga: p.carga || '', descanso: p.descanso || '' };
        }));
      aviso('Treino salvo!');
      location.hash = voltarPara;
    });
  } },
    h('div', { class: 'cartao form treino-dados' }, campo('Nome do treino', nome), campo('Observações', obs)),
    h('h2', { class: 'secao' }, 'Exercícios'),
    caixaItens,
    h('button', { class: 'btn secundario largo', type: 'button', onclick: () => { itens.push(vazioItem()); desenhar(); caixaItens.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } },
      icone('plus', 18), ' Adicionar exercício'),
    h('div', { class: 'barra-fixa' }, salvar)));
  desenhar();
}

// Treino na visão do aluno (execução)
// horário em que o aluno abriu o treino (para calcular o tempo de treino)
const INTENSIDADES = ['Leve', 'Moderada', 'Intensa', 'Muito intensa'];
const chaveInicio = (tid) => `kaisen-inicio-${tid}-${hojeISO()}`;
function marcarInicioTreino(tid) { try { if (!localStorage.getItem(chaveInicio(tid))) localStorage.setItem(chaveInicio(tid), new Date().toISOString()); } catch (e) { /* ok */ } }
function lerInicioTreino(tid) {
  try { const v = localStorage.getItem(chaveInicio(tid)); return v && Date.now() - new Date(v) < 6 * 3600 * 1000 ? v : null; } catch (e) { return null; }
}
function limparInicioTreino(tid) { try { localStorage.removeItem(chaveInicio(tid)); } catch (e) { /* ok */ } }

async function telaTreinoDoAluno(tid) {
  const main = pagina({ titulo: 'Treino', voltar: '#/treinos' });
  girando(main);
  const [treino, checkins, historico] = await Promise.all([dados.obterTreino(tid), dados.listarCheckins(eu.id), dados.listarCargas(eu.id).catch(() => [])]);
  if (!treino) return limpar(main, vazio('Treino não encontrado.'));
  app.querySelector('.titulo-topo').textContent = treino.nome;
  const jaFezHoje = checkins.some((c) => c.dia === hojeISO());
  const feitos = new Set();
  const progresso = h('div', { class: 'progresso', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': treino.itens.length });
  const atualizar = () => {
    progresso.setAttribute('aria-valuenow', feitos.size);
    limpar(progresso, h('div', { class: 'barra', style: { width: `${(feitos.size / (treino.itens.length || 1)) * 100}%` } }),
      h('span', null, `${feitos.size} de ${treino.itens.length} feitos`));
  };

  const cartoes = treino.itens.map((it, n) => {
    const area = h('div');
    const cartao = h('div', { class: 'cartao exec' });
    const check = h('input', { type: 'checkbox', 'aria-label': `Marcar ${it.exercicio} como feito`,
      onchange: (e) => { if (e.target.checked) feitos.add(n); else feitos.delete(n); cartao.classList.toggle('feito', e.target.checked); atualizar(); } });
    const desenharCartao = () => {
    limpar(area);
    const linhas = blocosDe(it);
    limpar(cartao,
      h('div', { class: 'exec-topo' },
        h('span', { class: 'num' }, n + 1),
        h('div', { class: 'exec-nome' }, h('strong', null, it.exercicio)),
        h('label', { class: 'check-grande' }, check, h('span', null, icone('check', 20)))),
      h('div', { class: 'series-lista' }, linhas.map((b) => {
        if (typeof b.nota === 'string') return h('p', { class: 'serie-nota' }, b.nota);
        const d = segundos(b.descanso);
        return h('div', { class: 'serie-linha' + (/aquec|reconh/i.test(b.tipo || '') ? ' leve' : '') },
          b.tipo ? h('span', { class: 'serie-tipo' }, b.tipo) : null,
          h('div', { class: 'prescricao' },
            b.series || b.repeticoes ? h('span', null, h('b', null, `${b.series || '-'} x ${b.repeticoes || '-'}`)) : null,
            b.carga ? h('span', null, 'Carga: ', h('b', null, b.carga)) : null,
            d > 0 ? h('button', { class: 'btn-desc', type: 'button', 'aria-label': `Cronômetro de descanso de ${d} segundos`, onclick: () => cronometro(d) }, icone('timer', 14), ` ${d}s`) : null));
      })),
      it.observacao ? h('p', { class: 'obs' }, it.observacao) : null,
      (it.alternativos || []).length ? h('div', { class: 'alternativos aluno' },
        h('span', { class: 'alt-titulo' }, icone('troca', 14), ' Aparelho ocupado? Pode trocar por:'),
        it.alternativos.map((a, k) => h('button', { type: 'button', class: 'alt-item alt-trocar', onclick: () => {
          const atual = { exercicio: it.exercicio, video_url: it.video_url || '' };
          it.exercicio = a.exercicio; it.video_url = a.video_url || ''; it.alternativos[k] = atual;
          desenharCartao();
        } }, h('span', { class: 'alt-nome' }, a.exercicio), h('span', { class: 'escolha-sel' }, 'Trocar')))) : null,
      campoCarga(it, treino, historico),
      area,
      h('div', { class: 'linha-botoes' },
        temVideo(it.video_url) ? h('button', { class: 'btn pequeno secundario', type: 'button', onclick: (e) => {
          const b = e.currentTarget;
          if (area.firstChild) { limpar(area); b.lastChild.textContent = ' Ver vídeo'; }
          else { limpar(area, videoPlayer(it.video_url, { autoplay: true })); b.lastChild.textContent = ' Fechar vídeo'; }
        } }, icone('play', 16), h('span', null, ' Ver vídeo')) : null));
    };
    desenharCartao();
    return cartao;
  });

  const nota = h('textarea', { rows: 2, placeholder: 'Como foi o treino? (opcional)' });
  let intensidade = '';
  const intens = h('div', { class: 'chips intens', role: 'radiogroup', 'aria-label': 'Intensidade do treino' },
    INTENSIDADES.map((n) => {
      const b = h('button', { type: 'button', class: 'chip', role: 'radio', 'aria-checked': 'false' }, n);
      b.addEventListener('click', () => {
        intensidade = intensidade === n ? '' : n;
        intens.querySelectorAll('.chip').forEach((x) => { const on = x.textContent === intensidade; x.classList.toggle('ativo', on); x.setAttribute('aria-checked', String(on)); });
      });
      return b;
    }));
  const concluir = h('button', { class: 'btn largo destaque', type: 'button' }, icone('check', 18), ' Concluir e fazer check-in');
  concluir.addEventListener('click', () => acao(concluir, async () => {
    await dados.fazerCheckin({ dia: hojeISO(), treino, nota: nota.value.trim(), intensidade: intensidade || null, inicio: lerInicioTreino(tid), fim: new Date().toISOString() });
    limparInicioTreino(tid);
    aviso('Check-in feito! Mandou bem 💪');
    location.hash = '#/checkin';
  }));

  limpar(main,
    treino.observacoes ? h('div', { class: 'cartao nota' }, h('strong', null, 'Orientações'), h('p', null, treino.observacoes)) : null,
    progresso, h('div', { class: 'lista grade-larga' }, cartoes),
    jaFezHoje
      ? h('div', { class: 'cartao ok-cartao' }, icone('check'), h('span', null, 'Você já fez o check-in de hoje. Bom trabalho!'))
      : h('div', { class: 'cartao form' }, h('h2', null, 'Terminou?'), h('label', { class: 'rotulo' }, 'Como foi a intensidade?'), intens, campo('Comentário para a treinadora', nota), concluir));
  if (!jaFezHoje) marcarInicioTreino(tid);
  atualizar();
}

function cronometro(segundos) {
  let resta = segundos;
  const numero = h('div', { class: 'cron-numero', 'aria-live': 'polite' }, resta);
  const fundo = h('div', { class: 'cron-fundo', role: 'dialog', 'aria-label': 'Cronômetro de descanso' },
    h('div', { class: 'cron' }, h('p', null, 'Descanso'), numero,
      h('div', { class: 'linha-botoes centro' },
        h('button', { class: 'btn secundario', onclick: () => { resta += 15; numero.textContent = resta; } }, '+15s'),
        h('button', { class: 'btn', onclick: () => fechar() }, 'Pular'))));
  const t = setInterval(() => {
    resta -= 1;
    numero.textContent = Math.max(resta, 0);
    if (resta <= 0) { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); bip(); fechar(); }
  }, 1000);
  function fechar() { clearInterval(t); fundo.remove(); }
  document.body.append(fundo);
}
function bip() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); o.frequency.value = 880; o.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.25);
  } catch { /* sem som */ }
}

// ---------------------------------------------------------------------
// ABA CHECK-IN
// ---------------------------------------------------------------------
function inicioDaSemana(d) {
  const x = new Date(d + 'T12:00:00');
  const dow = (x.getDay() + 6) % 7; // segunda = 0
  x.setDate(x.getDate() - dow);
  return hojeISO(x);
}

async function abaCheckin(el, aluno, souT) {
  const [checkins, treinos] = await Promise.all([dados.listarCheckins(aluno.id), souT ? [] : dados.listarTreinos(aluno.id).then((l) => l.filter(treinoAtual))]);
  const hoje = hojeISO();
  const porDia = new Map(checkins.map((c) => [c.dia, c]));
  const semana = inicioDaSemana(hoje);
  const mesAtual = hoje.slice(0, 7);
  const naSemana = checkins.filter((c) => c.dia >= semana && c.dia <= hoje).length;
  const noMes = checkins.filter((c) => c.dia.startsWith(mesAtual)).length;

  let mesVisto = mesAtual;
  const calendarioEl = h('div', { class: 'cartao calendario' });
  const detalhe = h('div', { 'aria-live': 'polite' });
  const desenharCalendario = () => {
    const [ano, mes] = mesVisto.split('-').map(Number);
    const primeiro = new Date(ano, mes - 1, 1);
    const diasNoMes = new Date(ano, mes, 0).getDate();
    const deslocamento = (primeiro.getDay() + 6) % 7;
    const nomeMes = primeiro.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
    const celulas = [];
    for (let i = 0; i < deslocamento; i++) celulas.push(h('span', { class: 'dia vazio', 'aria-hidden': 'true' }));
    for (let d = 1; d <= diasNoMes; d++) {
      const iso = `${mesVisto}-${String(d).padStart(2, '0')}`;
      const c = porDia.get(iso);
      const classes = 'dia' + (c ? ' marcado' : '') + (iso === hoje ? ' hoje' : '') + (iso > hoje ? ' futuro' : '');
      celulas.push(c
        ? h('button', { class: classes, type: 'button', 'aria-label': `${d}: treinou${c.treino_nome ? ' — ' + c.treino_nome : ''}`,
          onclick: () => limpar(detalhe, cartaoCheckin(c)) }, d)
        : h('span', { class: classes }, d));
    }
    const proximoBloqueado = mesVisto >= mesAtual;
    limpar(calendarioEl,
      h('div', { class: 'cal-topo' },
        h('button', { class: 'btn-icone', type: 'button', 'aria-label': 'Mês anterior', onclick: () => { mesVisto = mudarMes(mesVisto, -1); desenharCalendario(); } }, icone('back', 18)),
        h('strong', null, nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)),
        h('button', { class: 'btn-icone girar', type: 'button', 'aria-label': 'Próximo mês', disabled: proximoBloqueado, onclick: () => { mesVisto = mudarMes(mesVisto, 1); desenharCalendario(); } }, icone('back', 18))),
      h('div', { class: 'cal-semana', 'aria-hidden': 'true' }, ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((l) => h('span', null, l))),
      h('div', { class: 'cal-grade' }, celulas));
  };
  const mudarMes = (ym, delta) => {
    const [a, m] = ym.split('-').map(Number);
    const d = new Date(a, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  function cartaoCheckin(c) {
    const podeApagar = true;
    return h('div', { class: 'cartao checkin-item' },
      h('div', { class: 'treino-topo' },
        h('div', null, h('strong', null, dataBR(c.dia)), h('small', null, c.treino_nome || 'Treino livre')),
        podeApagar ? h('button', { class: 'btn-icone perigo', type: 'button', 'aria-label': 'Apagar check-in', onclick: async (e) => {
          const b = e.currentTarget;
          if (!(await confirmar(`Apagar o check-in de ${dataBR(c.dia)}?`, 'Apagar'))) return;
          acao(b, async () => { await dados.excluirCheckin(c.id); aviso('Check-in apagado.'); abrirAba(el, 'checkin', aluno, souT); });
        } }, icone('trash', 18)) : null),
      (c.intensidade || duracaoTxt(c.inicio, c.fim)) ? h('small', { class: 'ck-info' },
        [c.intensidade ? `Intensidade: ${c.intensidade}` : '', duracaoTxt(c.inicio, c.fim) ? `Tempo de treino: ${duracaoTxt(c.inicio, c.fim)}` : ''].filter(Boolean).join('  ·  ')) : null,
      c.nota ? h('p', { class: 'feedback' }, `“${c.nota}”`) : null,
      c.resposta ? h('div', { class: 'fb-resposta' }, h('strong', null, souT ? 'Sua resposta' : 'Resposta da treinadora'), h('p', null, c.resposta)) : null);
  }

  let formulario = null;
  if (!souT) {
    if (porDia.has(hoje)) {
      formulario = h('div', { class: 'cartao ok-cartao' }, icone('check'), h('span', null, 'Check-in de hoje feito! Volte amanhã 🔥'));
    } else {
      const ativos = treinos.filter((t) => !t.arquivado);
      const dia = h('input', { type: 'date', value: hoje, max: hoje });
      const qual = h('select', null, ativos.map((t) => h('option', { value: t.id }, t.nome)), h('option', { value: '' }, 'Outro treino / atividade'));
      const nota = h('textarea', { rows: 2, placeholder: 'Como foi? (opcional)' });
      const botao = h('button', { class: 'btn largo destaque', type: 'submit' }, icone('check', 18), ' Fazer check-in');
      formulario = h('form', { class: 'cartao form', onsubmit: (e) => {
        e.preventDefault();
        if (!dia.value || dia.value > hoje) return aviso('Escolha uma data até hoje.', 'erro');
        acao(botao, async () => {
          await dados.fazerCheckin({ dia: dia.value, treino: ativos.find((t) => t.id === qual.value) || null, nota: nota.value.trim() });
          aviso('Check-in feito! 💪');
          abrirAba(el, 'checkin', aluno, souT);
        });
      } },
        h('h2', null, 'Treinou? Marque aqui'),
        h('div', { class: 'grade-campos' }, campo('Dia', dia), campo('Qual treino', qual)),
        campo('Comentário', nota), botao);
    }
  }

  limpar(el, h('div', { class: 'ck-tela' }, h('div', { class: 'ck-col' },
    formulario,
    h('div', { class: 'numeros' },
      h('div', { class: 'numero' }, h('strong', null, naSemana), h('span', null, 'nesta semana')),
      h('div', { class: 'numero' }, h('strong', null, noMes), h('span', null, 'neste mês')),
      h('div', { class: 'numero' }, h('strong', null, checkins.length), h('span', null, 'no total'))),
    calendarioEl,
    detalhe), h('div', { class: 'ck-col' },
    checkins.length ? h('h2', { class: 'secao' }, 'Últimos check-ins') : null,
    checkins.length ? h('div', { class: 'lista grade-larga' }, checkins.slice(0, 10).map(cartaoCheckin))
      : vazio(souT ? 'Este aluno ainda não fez check-in.' : 'Seus check-ins aparecem aqui. Bora começar!'))));
  desenharCalendario();
}

// ---------------------------------------------------------------------
// ABA FOTOS (antes e depois)
// ---------------------------------------------------------------------
async function abaFotos(el, aluno, souT) {
  const fotos = await dados.listarFotos(aluno.id);
  const urls = await dados.urlsFotos(fotos.map((f) => f.caminho)).catch(() => ({}));
  const datas = [...new Set(fotos.map((f) => f.dia))].sort();

  // envio
  const dia = h('input', { type: 'date', value: hojeISO(), max: hojeISO() });
  const entradas = ANGULOS.map(([k, rot]) => {
    const x = { k, original: null, final: null };
    const input = h('input', { type: 'file', accept: 'image/*', id: `foto-${k}`, class: 'arquivo-escondido' });
    const vazioSlot = () => [icone('camera', 26), h('span', null, rot)];
    const previa = h('span', { class: 'slot-previa' }, vazioSlot());
    const zerar = () => { input.value = ''; x.original = null; x.final = null; limpar(previa, vazioSlot()); tirar.hidden = true; ajustar.hidden = true; };
    const tirar = h('button', { type: 'button', class: 'slot-tirar', hidden: true, 'aria-label': `Remover a foto escolhida (${rot})`, title: 'Remover esta foto',
      onclick: (e) => { e.preventDefault(); e.stopPropagation(); zerar(); } }, '✕');
    const abrirEditor = async () => {
      const r = await editarFoto(x.original, rot);
      if (r === 'outra') { input.value = ''; input.click(); return; }
      if (!r) { if (!x.final) zerar(); return; }
      x.final = r.blob;
      limpar(previa, h('img', { src: URL.createObjectURL(r.blob), alt: `Prévia: ${rot}` }), h('span', null, rot));
      tirar.hidden = false; ajustar.hidden = false;
    };
    const ajustar = h('button', { type: 'button', class: 'slot-editar', hidden: true, 'aria-label': `Ajustar a foto (${rot})`,
      onclick: (e) => { e.preventDefault(); e.stopPropagation(); if (x.original) abrirEditor(); } }, 'Ajustar');
    input.addEventListener('change', () => {
      const f = input.files[0];
      if (!f) return;
      x.original = f; x.final = null;
      abrirEditor();
    });
    x.el = h('div', { class: 'slot-caixa' }, h('label', { class: 'slot-foto', for: `foto-${k}` }, input, previa), tirar, ajustar);
    return x;
  });
  const enviar = h('button', { class: 'btn largo', type: 'submit' }, icone('camera', 18), ' Enviar fotos');
  const formEnvio = h('form', { class: 'cartao form', onsubmit: (e) => {
    e.preventDefault();
    const lista = entradas.filter((x) => x.final).map((x) => ({ arquivo: x.final, angulo: x.k }));
    if (!lista.length) return aviso('Escolha pelo menos uma foto.', 'erro');
    if (!dia.value) return aviso('Escolha a data das fotos.', 'erro');
    acao(enviar, async () => {
      await dados.enviarFotos(aluno.id, dia.value, lista);
      aviso('Fotos enviadas!');
      abrirAba(el, 'fotos', aluno, souT);
    });
  } },
    h('h2', null, souT ? 'Adicionar fotos do aluno' : 'Novas fotos'),
    h('p', { class: 'muted pequeno-texto' }, 'Dica: mesma luz, mesma roupa e mesma distância em todas as fotos. Só você e a treinadora veem.'),
    campo('Data das fotos', dia),
    h('div', { class: 'slots' }, entradas.map((x) => x.el)),
    enviar);

  // comparação
  let comparacao = null;
  if (datas.length >= 2) {
    const antes = h('select', { 'aria-label': 'Data do antes' }, datas.map((d, i) => h('option', { value: d, selected: i === 0 }, dataBR(d))));
    const depois = h('select', { 'aria-label': 'Data do depois' }, datas.map((d, i) => h('option', { value: d, selected: i === datas.length - 1 }, dataBR(d))));
    const grade = h('div', { class: 'comparacao' });
    const desenhar = () => {
      const linhas = [...ANGULOS.map(([k]) => k), 'outra'].map((ang) => {
        const a = fotos.filter((f) => f.dia === antes.value && f.angulo === ang).pop();
        const b = fotos.filter((f) => f.dia === depois.value && f.angulo === ang).pop();
        if (!a && !b) return null;
        const quadro = (f, rot) => h('figure', null,
          f && urls[f.caminho] ? h('img', { src: urls[f.caminho], alt: `${NOME_ANGULO[ang]} — ${rot}`, loading: 'lazy' }) : h('div', { class: 'foto-vazia' }, 'sem foto'),
          h('figcaption', null, rot));
        return h('div', { class: 'comp-linha' }, h('h3', { class: 'grupo' }, NOME_ANGULO[ang]),
          h('div', { class: 'comp-par' }, quadro(a, `Antes · ${dataBR(antes.value)}`), quadro(b, `Depois · ${dataBR(depois.value)}`)));
      }).filter(Boolean);
      limpar(grade, linhas.length ? linhas : vazio('Sem fotos do mesmo ângulo nessas datas.'));
      fotosAmpliaveis(grade);
    };
    antes.addEventListener('change', desenhar);
    depois.addEventListener('change', desenhar);
    comparacao = h('div', { class: 'cartao' },
      h('h2', null, icone('compare', 18), ' Antes e depois'),
      h('div', { class: 'grade-campos' }, campo('Antes', antes), campo('Depois', depois)),
      grade);
    desenhar();
  }

  // galeria por data
  const recarregar = () => abrirAba(el, 'fotos', aluno, souT);
  const apagarUma = async (f) => { await dados.excluirFoto(f); aviso('Foto apagada.'); recarregar(); };
  const galeria = datas.slice().reverse().map((d) => {
    const doDia = fotos.filter((f) => f.dia === d);
    const fig = (f) => {
      const rot = `${NOME_ANGULO[f.angulo] || f.angulo} em ${dataBR(d)}`;
      const img = urls[f.caminho] ? h('img', { src: urls[f.caminho], alt: rot, loading: 'lazy' }) : null;
      if (img) img._apagar = () => apagarUma(f);
      return h('figure', { class: 'foto' },
        h('div', { class: 'foto-moldura' },
          img || h('div', { class: 'foto-vazia' }, 'foto'),
          h('button', { class: 'foto-apagar', type: 'button', title: 'Apagar foto', 'aria-label': `Apagar foto ${rot}`, onclick: async (e) => {
            e.stopPropagation();
            const b = e.currentTarget;
            if (!(await confirmar(`Apagar a foto "${rot}"? Não dá para desfazer.`, 'Apagar'))) return;
            acao(b, () => apagarUma(f));
          } }, icone('trash', 16))),
        h('figcaption', null, NOME_ANGULO[f.angulo] || f.angulo));
    };
    const apagarDia = h('button', { class: 'btn secundario mini-btn', type: 'button', onclick: async (e) => {
      const b = e.currentTarget;
      const n = doDia.length;
      if (!(await confirmar(`Apagar ${n === 1 ? 'a foto' : `as ${n} fotos`} de ${dataBR(d)}? Não dá para desfazer.`, 'Apagar tudo'))) return;
      acao(b, async () => {
        for (const f of doDia) await dados.excluirFoto(f);
        aviso(n === 1 ? 'Foto apagada.' : `${n} fotos apagadas.`);
        recarregar();
      });
    } }, icone('trash', 15), n_txt(doDia.length));
    return fotosAmpliaveis(h('div', { class: 'cartao' },
      h('div', { class: 'galeria-topo' }, h('h3', { class: 'grupo' }, dataBR(d)), apagarDia),
      h('div', { class: 'fotos' }, doDia.map(fig))));
  });
  function n_txt(n) { return n === 1 ? ' Apagar' : ' Apagar todas'; }

  limpar(el,
    comparacao,
    datas.length === 1 ? h('p', { class: 'muted centro' }, 'Quando houver fotos de duas datas diferentes, a comparação de antes e depois aparece aqui.') : null,
    formEnvio,
    galeria.length ? h('h2', { class: 'secao' }, 'Todas as fotos') : null,
    galeria.length ? galeria : vazio(souT ? 'Este aluno ainda não enviou fotos.' : 'Envie suas primeiras fotos para acompanhar a evolução.'));
}

// ---------------------------------------------------------------------
// ABA PERFIL (dados do aluno, que ele pode mudar quando quiser)
// ---------------------------------------------------------------------
async function abaPerfil(el, aluno) {
  const a = await dados.obterAnamnese(aluno.id);
  const nome = h('input', { value: aluno.nome || '', autocomplete: 'name', required: true });
  const social = h('input', { value: aluno.nome_social || '' });
  const pron = h('input', { value: aluno.pronomes || '', list: 'lista-pronomes', placeholder: 'ex.: ela/dela' });
  const listaPron = h('datalist', { id: 'lista-pronomes' }, ['ela/dela', 'ele/dele', 'elu/delu', 'qualquer pronome'].map((p) => h('option', { value: p })));
  const tel = h('input', { value: aluno.telefone || '', type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '(14) 99999-9999' });
  const salvar = h('button', { class: 'btn largo', type: 'submit' }, 'Salvar perfil');
  const cab = h('div', { class: 'cartao cabecalho-aluno' });
  const desenharCab = () => limpar(cab,
    h('div', { class: 'avatar grande', 'aria-hidden': 'true' }, (nomeExibicao(aluno)[0] || '?').toUpperCase()),
    h('div', { class: 'cab-info' }, h('strong', null, nomeExibicao(aluno)),
      h('small', null, [aluno.pronomes, aluno.email].filter(Boolean).join(' · '))));
  desenharCab();
  const situacao = !a ? 'Ainda não preenchida. Toque para responder.'
    : a.pedir_refazer ? 'Sua treinadora pediu uma revisão. Toque para completar.'
      : `Respondida em ${dataBR(a.updated_at, true)}. Toque para ver ou atualizar.`;
  limpar(el, cab,
    h('form', { class: 'cartao form', onsubmit: (e) => {
      e.preventDefault();
      if (!nome.value.trim()) return aviso('Preencha o seu nome.', 'erro');
      const campos = { nome: nome.value.trim(), nome_social: social.value.trim(), pronomes: pron.value.trim(), telefone: tel.value.trim() };
      acao(salvar, async () => {
        await dados.atualizarPerfil(aluno.id, campos);
        Object.assign(aluno, { nome: campos.nome, nome_social: campos.nome_social || null, pronomes: campos.pronomes || null, telefone: campos.telefone || null });
        desenharCab();
        aviso('Perfil salvo!');
      });
    } },
      h('h2', { class: 'secao' }, 'Seus dados'),
      campo('Nome completo *', nome),
      h('div', { class: 'grade-campos' },
        campo('Nome social', social, 'Se preenchido, é como você aparece no app.'),
        campo('Pronomes', pron), campo('WhatsApp', tel, 'Para a sua treinadora falar com você.')), listaPron,
      salvar),
    h('a', { class: 'cartao alerta-cartao', href: '#/anamnese' }, icone('clipboard'),
      h('span', null, h('strong', null, 'Anamnese'), h('small', null, situacao))));
}

// ---------------------------------------------------------------------
// ANAMNESE: ponto de partida do treino. Depois de enviada, abre
// para leitura, e o aluno pode atualizar e enviar de novo quando quiser.
// ---------------------------------------------------------------------
async function abaAnamnese(el, aluno, souT, editando = false) {
  const a = await dados.obterAnamnese(aluno.id);
  const resp = (a && a.respostas) || {};
  const respostasDadas = () => h('dl', { class: 'respostas' }, PERGUNTAS.map((p) => [
    h('dt', null, p.r),
    h('dd', { class: resp[p.k] ? '' : 'muted' }, resp[p.k] || (souT ? 'Não respondeu' : 'Sem resposta'))]));
  if (souT) {
    limpar(el, !a ? vazio('O aluno ainda não preencheu a anamnese.') : h('div', { class: 'cartao' },
      h('p', { class: 'muted' }, `Respondida em ${dataBR(a.updated_at, true)}` + (a.consentimento ? ' · consentimento LGPD dado' : '')),
      a.pedir_refazer ? h('p', { class: 'tag-revisao' }, '⏳ Revisão pedida — aguardando o aluno responder de novo') : null,
      respostasDadas()));
    return;
  }
  if (a && !a.pedir_refazer && !editando) {
    const atualizar = h('button', { class: 'btn largo', type: 'button' }, 'Atualizar anamnese');
    atualizar.addEventListener('click', () => acao(atualizar, async () => {
      await abaAnamnese(el, aluno, souT, true);
      window.scrollTo(0, 0);
    }));
    limpar(el, h('div', { class: 'cartao' },
      h('p', { class: 'muted' }, `Respondida em ${dataBR(a.updated_at, true)}. Mudou alguma coisa ou quer corrigir uma resposta? Atualize e envie de novo quando quiser.`),
      atualizar,
      respostasDadas()));
    return;
  }
  const entradas = {};
  const campos = PERGUNTAS.map((p) => {
    const e = p.t === 'select'
      ? h('select', { required: !!p.obrig }, h('option', { value: '' }, 'Selecione…'), p.ops.map((o) => h('option', { value: o, selected: resp[p.k] === o }, o)))
      : h('textarea', { rows: 2, required: !!p.obrig }, resp[p.k] || '');
    entradas[p.k] = e;
    return campo(p.r + (p.obrig ? ' *' : ''), e, p.dica);
  });
  const consent = h('input', { type: 'checkbox', checked: !!(a && a.consentimento), required: true });
  const salvar = h('button', { class: 'btn largo', type: 'submit' }, a ? 'Enviar anamnese atualizada' : 'Enviar anamnese');
  const cancelar = editando ? h('button', { class: 'btn secundario largo', type: 'button', onclick: () => { abaAnamnese(el, aluno, souT); window.scrollTo(0, 0); } }, 'Cancelar') : null;
  limpar(el, h('form', { class: 'cartao form form-anamnese', onsubmit: (e) => {
    e.preventDefault();
    const respostas = {};
    for (const k in entradas) respostas[k] = entradas[k].value.trim();
    acao(salvar, async () => {
      await dados.salvarAnamnese(aluno.id, respostas, consent.checked);
      aviso(a ? 'Anamnese atualizada! Obrigada 💜' : 'Anamnese enviada! Obrigada 💜');
      location.hash = '#/treinos';
    });
  } },
    a && a.pedir_refazer ? h('div', { class: 'cartao alerta-cartao' }, icone('clipboard'), h('span', null, h('strong', null, 'Sua treinadora pediu uma revisão'), h('small', null, 'Confira e complete as respostas abaixo com calma, depois envie.'))) : null,
    h('p', { class: 'muted' }, editando ? 'Mude só o que precisar: as outras respostas continuam como estão. Ao enviar, esta versão substitui a anterior.'
      : 'Responda com calma: é o ponto de partida do seu treino. Se algo mudar depois, você pode atualizar quando quiser. Só você e a sua treinadora veem estas respostas.'),
    campos,
    h('label', { class: 'consentimento' }, consent,
      h('span', null, 'Autorizo o uso destas informações, inclusive de saúde, exclusivamente para a prescrição e o acompanhamento do meu treino (LGPD).')),
    salvar, cancelar));
}

// ---------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------
async function iniciar() {
  try {
    await dados.iniciar();
  } catch (e) {
    console.error(e);
    telaEntrada(h('div', { class: 'cartao entrada-cartao' }, h('h2', null, 'Sem conexão'),
      h('p', { class: 'sub' }, 'Não foi possível carregar. Verifique a internet e tente de novo.'),
      h('button', { class: 'btn largo', onclick: () => location.reload() }, 'Tentar de novo')));
    return;
  }
  dados.aoMudar((evento) => {
    if (evento === 'PASSWORD_RECOVERY') { location.hash = '#/nova-senha'; telaNovaSenha(); }
    if (evento === 'SIGNED_OUT' && eu) { eu = null; telaLogin(); }
  });
  window.addEventListener('hashchange', render);
  render();
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
iniciar();

function resumoSeries(it) {
  return blocosDe(it).filter((b) => typeof b.nota !== 'string').map((b) => `${b.series || '-'}x${b.repeticoes || '-'}`).join(' + ');
}

function juntarSerieRep(b) {
  if (b.series && b.repeticoes) return `${b.series}/ ${b.repeticoes}`;
  return b.series || b.repeticoes || '';
}
function separarSerieRep(txt) {
  const m = String(txt).match(/^\s*(\d+)\s*[\/xX×]\s*(.*?)\s*$/);
  if (m) return { series: m[1], repeticoes: m[2] };
  const t = String(txt).trim();
  return /^\d+$/.test(t) ? { series: t, repeticoes: '' } : { series: '', repeticoes: t };
}
// "60", "60s", "90 seg", "1min", "1:30", "2 min" -> segundos
function segundos(txt) {
  const t = String(txt || '').toLowerCase().trim();
  if (!t) return 0;
  let m = t.match(/^(\d+):(\d{1,2})$/); if (m) return +m[1] * 60 + +m[2];
  m = t.match(/^(\d+(?:[.,]\d+)?)\s*(m|min|mins|minuto|minutos)$/); if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 60);
  m = t.match(/^(\d+)/); return m ? +m[1] : 0;
}

function ajustarAltura(t) {
  if (!t) return;
  t.style.height = 'auto';
  t.style.height = `${t.scrollHeight + 2}px`;
}

// ---------------------------------------------------------------------
// TREINADORA: biblioteca de vídeos
// ---------------------------------------------------------------------
const LIMITE_VIDEO = 50 * 1024 * 1024; // limite por arquivo do plano gratuito
const ESPACO_TOTAL = 1024 * 1024 * 1024; // 1 GB no plano gratuito (vídeos + fotos)
const mb = (b) => `${(b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',')} MB`;

async function telaVideos() {
  const main = pagina({ titulo: 'Biblioteca de vídeos', nav: 'treinadora' });
  girando(main);
  let videos = await dados.listarVideos();

  // ----- formulário -----
  let modo = 'arquivo';
  const nome = h('input', { placeholder: 'ex.: Puxada alta na barra', required: true, autocomplete: 'off' });
  const arquivo = h('input', { type: 'file', accept: 'video/*', class: 'oculto', id: 'arquivo-video' });
  const preview = h('div', { class: 'video-preview' });
  const infoArq = h('small', { class: 'muted' });
  const link = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://youtube.com/shorts/…' });
  const escolher = h('label', { class: 'btn secundario largo', for: 'arquivo-video' }, icone('upload', 18), ' Escolher vídeo do celular');
  const painelArquivo = h('div', { class: 'painel-modo' }, arquivo, escolher, preview, infoArq);
  const painelLink = h('div', { class: 'painel-modo' }, campo('Link do YouTube', link, 'No YouTube, publique como "Não listado" e cole o link aqui.'));
  const botoesModo = h('div', { class: 'chips modo-video', role: 'tablist' });
  const corpoModo = h('div');
  const pintarModo = () => {
    limpar(botoesModo, [['arquivo', 'Do celular'], ['link', 'Link do YouTube']].map(([m, rot]) =>
      h('button', { type: 'button', role: 'tab', class: 'chip' + (modo === m ? ' ativo' : ''), 'aria-selected': modo === m, onclick: () => { modo = m; pintarModo(); } }, rot)));
    limpar(corpoModo, modo === 'arquivo' ? painelArquivo : painelLink);
  };
  pintarModo();
  let urlPrevia = null;
  arquivo.addEventListener('change', () => {
    const f = arquivo.files[0];
    if (urlPrevia) URL.revokeObjectURL(urlPrevia);
    if (!f) { limpar(preview); infoArq.textContent = ''; return; }
    urlPrevia = URL.createObjectURL(f);
    const v = h('video', { src: urlPrevia, controls: true, playsinline: true, muted: true, preload: 'metadata', class: 'video-arquivo' });
    v.setAttribute('playsinline', '');
    limpar(preview, h('div', { class: 'video' }, v));
    infoArq.textContent = `${f.name || 'vídeo'} · ${mb(f.size)}` + (f.size > LIMITE_VIDEO ? ' · grande demais (máx. 50 MB)' : '');
    infoArq.className = f.size > LIMITE_VIDEO ? 'alerta-texto' : 'muted';
    escolher.lastChild.textContent = ' Trocar vídeo';
    if (!nome.value.trim() && f.name) nome.value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  });
  const salvar = h('button', { class: 'btn largo', type: 'submit' }, icone('plus', 18), ' Salvar na biblioteca');
  const form = h('form', { class: 'cartao form', onsubmit: (e) => {
    e.preventDefault();
    const n = nome.value.trim();
    if (!n) return aviso('Dê um nome ao exercício.', 'erro');
    if (modo === 'arquivo') {
      const f = arquivo.files[0];
      if (!f) return aviso('Escolha um vídeo do celular.', 'erro');
      if (f.size > LIMITE_VIDEO) return aviso('O vídeo passa de 50 MB. Grave mais curto ou em qualidade menor (720p).', 'erro');
      acao(salvar, async () => {
        salvar.lastChild.textContent = ' Enviando…';
        try { await dados.enviarVideo(n, f); } finally { salvar.lastChild.textContent = ' Salvar na biblioteca'; }
        aviso('Vídeo salvo!');
        telaVideos();
      });
    } else {
      if (!idYoutube(link.value)) return aviso('Cole um link válido do YouTube.', 'erro');
      acao(salvar, async () => { await dados.salvarVideo({ nome: n, url: link.value.trim() }); aviso('Vídeo salvo!'); telaVideos(); });
    }
  } },
  h('h2', null, 'Adicionar vídeo'),
  campo('Nome do exercício', nome, 'Use o mesmo nome que você vai digitar no treino.'),
  botoesModo, corpoModo, salvar);

  // ----- espaço usado -----
  const usado = videos.reduce((t, v) => t + (Number(v.tamanho) || 0), 0);
  const pct = Math.min(100, Math.round((usado / ESPACO_TOTAL) * 100));
  const espaco = h('div', { class: 'espaco-uso' },
    h('div', { class: 'espaco-texto' }, h('span', null, 'Espaço usado pelos vídeos'), h('b', null, `${mb(usado)} de 1 GB`)),
    h('div', { class: 'barra', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('span', { style: `width:${Math.max(pct, usado ? 1 : 0)}%` })),
    pct >= 70 ? h('small', { class: 'alerta-texto' }, 'Está enchendo. Para os próximos, prefira links do YouTube.') : null);

  // ----- lista -----
  const busca = h('input', { type: 'search', placeholder: 'Buscar exercício', 'aria-label': 'Buscar vídeo' });
  const lista = h('div', { class: 'lista-videos' });
  const desenhar = () => {
    const q = busca.value.trim().toLowerCase();
    const vis = videos.filter((v) => !q || v.nome.toLowerCase().includes(q));
    limpar(lista, vis.length ? vis.map((v) => {
      const midia = h('div', { class: 'item-video' });
      limpar(midia, miniaturaVideo(v.url, () => limpar(midia, videoPlayer(v.url, { autoplay: true }))));
      return h('div', { class: 'cartao video-cartao' },
        midia,
        h('div', { class: 'video-info' },
          h('strong', null, v.nome),
          h('small', { class: 'muted' }, idYoutube(v.url) ? 'YouTube' : `Do celular · ${mb(Number(v.tamanho) || 0)}`)),
        h('div', { class: 'video-acoes' },
          h('button', { class: 'btn-icone', type: 'button', 'aria-label': `Renomear ${v.nome}`, onclick: async () => {
            const novo = window.prompt('Novo nome do exercício:', v.nome);
            if (!novo || novo.trim() === v.nome) return;
            try { await dados.salvarVideo({ id: v.id, nome: novo, url: v.url }); aviso('Nome atualizado!'); videos = await dados.listarVideos(); desenhar(); }
            catch (e) { aviso(traduzirErro(e), 'erro'); }
          } }, icone('edit', 18)),
          h('button', { class: 'btn-icone perigo', type: 'button', 'aria-label': `Excluir ${v.nome}`, onclick: async () => {
            if (!(await confirmar(`Excluir o vídeo "${v.nome}"? Os treinos que já usam este vídeo vão ficar sem ele.`, 'Excluir'))) return;
            try { await dados.excluirVideo(v); aviso('Vídeo excluído.'); videos = videos.filter((x) => x.id !== v.id); desenhar(); }
            catch (e) { aviso(traduzirErro(e), 'erro'); }
          } }, icone('trash', 18))));
    }) : vazio(videos.length ? 'Nenhum vídeo com esse nome.' : 'Sua biblioteca ainda está vazia. Adicione o primeiro vídeo acima.'));
  };
  busca.addEventListener('input', desenhar);
  limpar(main, form, espaco,
    h('div', { class: 'cabecalho-lista' }, h('h2', null, `Seus vídeos (${videos.length})`)),
    videos.length > 4 ? busca : null, lista);
  desenhar();
}

// ---------------------------------------------------------------------
// TREINADORA: base de exercícios (com vídeo, características e marcações)
// ---------------------------------------------------------------------
const GRUPOS = ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Antebraço', 'Abdômen', 'Lombar', 'Glúteos', 'Quadríceps',
  'Posterior de coxa', 'Adutores', 'Abdutores', 'Panturrilha', 'Corpo inteiro', 'Cardio', 'Mobilidade'];
const EQUIPAMENTOS = ['Barra', 'Halteres', 'Máquina', 'Polia / cabo', 'Smith', 'Peso corporal', 'Kettlebell', 'Elástico', 'Anilha', 'Banco', 'Bola suíça', 'TRX'];
const MARCACOES = ['Composto', 'Isolado', 'Unilateral', 'Bilateral', 'Iniciante', 'Avançado', 'Isometria', 'Pliometria', 'Em casa', 'Sem impacto'];

async function telaExercicios() {
  const main = pagina({ titulo: 'Exercícios', nav: 'treinadora' });
  girando(main);
  const lista = await dados.listarExercicios();
  let grupo = '';
  const busca = h('input', { type: 'search', placeholder: 'Buscar por nome, grupo, equipamento ou marcação', 'aria-label': 'Buscar exercício' });
  const chips = h('div', { class: 'filtro-grupos', role: 'group', 'aria-label': 'Filtrar por grupo muscular' });
  const res = h('div', { class: 'lista-exercicios' });
  const usados = new Set(lista.flatMap((x) => x.grupos || []));
  const pintarChips = () => limpar(chips, ['', ...GRUPOS.filter((g) => usados.has(g))].map((g) =>
    h('button', { type: 'button', class: 'chip' + (grupo === g ? ' ativo' : ''), 'aria-pressed': grupo === g, onclick: () => { grupo = g; pintarChips(); desenhar(); } }, g || 'Todos')));
  const desenhar = () => {
    const base = lista.filter((x) => !grupo || (x.grupos || []).includes(grupo))
      .map((x) => ({ nome: x.nome, x, busca: [...(x.grupos || []), x.equipamento, ...(x.marcacoes || [])].filter(Boolean).join(' ') }));
    const vis = filtrar(base, busca.value, 1000);
    limpar(res, vis.length ? vis.map(({ x }) => h('a', { class: 'ex-cartao', href: `#/exercicio/${x.id}` },
      h('span', { class: 'ex-thumb' + (x.video_url ? '' : ' sem') }, x.video_url ? (miniaturaVideo(x.video_url, () => {}) || icone('dumbbell', 24)) : icone('dumbbell', 24)),
      h('span', { class: 'ex-info' },
        h('strong', null, x.nome),
        (x.grupos || []).length ? h('span', { class: 'ex-tags' }, x.grupos.map((g) => h('span', { class: 'tag' }, g))) : null,
        h('small', null, [x.equipamento, ...(x.marcacoes || [])].filter(Boolean).join(' · ') || (x.video_url ? '' : 'Sem vídeo'))))) 
      : vazio(lista.length ? 'Nenhum exercício encontrado.' : 'Sua base ainda está vazia. Cadastre o primeiro exercício!'));
    res.querySelectorAll('.ex-thumb .thumb').forEach((b) => { b.tabIndex = -1; b.removeAttribute('aria-label'); });
  };
  busca.addEventListener('input', desenhar);
  const usado = lista.reduce((t, x) => t + (Number(x.video_tamanho) || 0), 0);
  const pct = Math.min(100, Math.round((usado / ESPACO_TOTAL) * 100));
  limpar(main,
    h('a', { class: 'criar-rotina', href: '#/exercicio/novo' }, icone('plus', 20), ' Novo exercício'),
    h('div', { class: 'cartao form' }, busca, chips),
    h('div', { class: 'cabecalho-lista' }, h('h2', null, `Sua base (${lista.length})`)),
    res,
    h('div', { class: 'espaco-uso' },
      h('div', { class: 'espaco-texto' }, h('span', null, 'Espaço dos vídeos enviados do celular'), h('b', null, `${mb(usado)} de 1 GB`)),
      h('div', { class: 'barra', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('span', { style: `width:${Math.max(pct, usado ? 1 : 0)}%` })),
      h('small', { class: 'muted' }, 'Links do YouTube não ocupam espaço.')));
  pintarChips(); desenhar();
}

async function telaExercicio(id) {
  const novo = id === 'novo';
  const main = pagina({ titulo: novo ? 'Novo exercício' : 'Editar exercício', voltar: '#/exercicios', nav: 'treinadora' });
  girando(main);
  const lista = await dados.listarExercicios();
  const ex = novo ? { nome: '', grupos: [], marcacoes: [] } : lista.find((x) => x.id === id);
  if (!ex) return limpar(main, vazio('Exercício não encontrado.'));
  let grupos = [...(ex.grupos || [])], marcacoes = [...(ex.marcacoes || [])];

  const nome = h('input', { value: ex.nome, required: true, placeholder: 'ex.: Puxada alta na barra' });
  // grupos musculares
  const caixaGrupos = h('div', { class: 'chips-multi' });
  const pintarGrupos = () => limpar(caixaGrupos, GRUPOS.map((g) => h('button', { type: 'button', class: 'chip' + (grupos.includes(g) ? ' ativo' : ''), 'aria-pressed': grupos.includes(g),
    onclick: () => { grupos = grupos.includes(g) ? grupos.filter((x) => x !== g) : [...grupos, g]; pintarGrupos(); } }, g)));
  // equipamento
  const equipamento = h('input', { value: ex.equipamento || '', list: 'lista-equip', placeholder: 'ex.: Polia / cabo' });
  // marcações (tags livres)
  const caixaTags = h('div', { class: 'tags-editor' });
  const novaTag = h('input', { placeholder: 'Escreva e aperte Enter', 'aria-label': 'Nova marcação' });
  const sugestoes = h('div', { class: 'chips-multi sugestoes' });
  const addTag = (t) => { t = t.trim(); if (t && !marcacoes.some((m) => m.toLowerCase() === t.toLowerCase())) marcacoes.push(t); novaTag.value = ''; pintarTags(); };
  const pintarTags = () => {
    limpar(caixaTags, marcacoes.map((m) => h('span', { class: 'tag removivel' }, m,
      h('button', { type: 'button', 'aria-label': `Remover ${m}`, onclick: () => { marcacoes = marcacoes.filter((x) => x !== m); pintarTags(); } }, '×'))), novaTag);
    limpar(sugestoes, MARCACOES.filter((m) => !marcacoes.includes(m)).map((m) => h('button', { type: 'button', class: 'chip pequeno', onclick: () => addTag(m) }, '+ ' + m)));
  };
  novaTag.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(novaTag.value); } });
  novaTag.addEventListener('blur', () => { if (novaTag.value.trim()) addTag(novaTag.value); });

  // vídeo
  let modo = ex.video_url ? 'atual' : 'arquivo';
  let removerVideo = false;
  const arquivo = h('input', { type: 'file', accept: 'video/*', class: 'oculto', id: 'arquivo-video' });
  const link = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://youtube.com/shorts/…', value: ex.video_url && idYoutube(ex.video_url) ? ex.video_url : '' });
  const preview = h('div', { class: 'video-preview' });
  const infoArq = h('small', { class: 'muted' });
  const escolher = h('label', { class: 'btn secundario largo', for: 'arquivo-video' }, icone('upload', 18), ' Escolher vídeo do celular');
  let urlPrevia = null;
  arquivo.addEventListener('change', () => {
    const f = arquivo.files[0];
    if (urlPrevia) URL.revokeObjectURL(urlPrevia);
    if (!f) { limpar(preview); infoArq.textContent = ''; return; }
    urlPrevia = URL.createObjectURL(f);
    const v = h('video', { src: urlPrevia, controls: true, playsinline: true, muted: true, preload: 'metadata', class: 'video-arquivo' });
    v.setAttribute('playsinline', '');
    limpar(preview, h('div', { class: 'video' }, v));
    infoArq.textContent = `${f.name || 'vídeo'} · ${mb(f.size)}` + (f.size > LIMITE_VIDEO ? ' · grande demais (máx. 50 MB)' : '');
    infoArq.className = f.size > LIMITE_VIDEO ? 'alerta-texto' : 'muted';
    escolher.lastChild.textContent = ' Trocar vídeo';
    if (!nome.value.trim() && f.name) nome.value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  });
  const abasVideo = h('div', { class: 'chips modo-video' + (ex.video_url ? ' tres' : ''), role: 'tablist' });
  const corpoVideo = h('div', { class: 'painel-modo' });
  const atualMidia = h('div', { class: 'item-video' });
  const pintarVideo = () => {
    const ops = [...(ex.video_url ? [['atual', 'Vídeo atual']] : []), ['arquivo', 'Do celular'], ['link', 'Link do YouTube']];
    limpar(abasVideo, ops.map(([m, rot]) => h('button', { type: 'button', role: 'tab', class: 'chip' + (modo === m ? ' ativo' : ''), 'aria-selected': modo === m,
      onclick: () => { modo = m; pintarVideo(); } }, rot)));
    if (modo === 'atual') {
      limpar(atualMidia, removerVideo ? null : miniaturaVideo(ex.video_url, () => limpar(atualMidia, videoPlayer(ex.video_url, { autoplay: true }))));
      limpar(corpoVideo, removerVideo ? h('p', { class: 'muted' }, 'O vídeo será removido ao salvar.') : atualMidia,
        h('button', { type: 'button', class: 'btn texto ' + (removerVideo ? '' : 'perigo'), onclick: () => { removerVideo = !removerVideo; pintarVideo(); } },
          removerVideo ? 'Desfazer' : 'Remover vídeo'));
    } else if (modo === 'arquivo') limpar(corpoVideo, arquivo, escolher, preview, infoArq);
    else limpar(corpoVideo, campo('Link do YouTube', link, 'No YouTube, publique como "Não listado" e cole o link aqui.'));
  };

  // séries padrão
  const sp = ex.serie_padrao || {};
  const spSerieRep = h('input', { value: juntarSerieRep(sp), placeholder: '3/ 10-12', 'aria-label': 'Séries e repetições padrão' });
  const spDesc = h('input', { value: sp.descanso || '', placeholder: '60s', 'aria-label': 'Intervalo padrão' });
  const instrucoes = h('textarea', { rows: 3, placeholder: 'Como executar, pontos de atenção… (vai para as observações do exercício no treino)' }, ex.instrucoes || '');

  const salvar = h('button', { class: 'btn largo', type: 'submit' }, 'Salvar exercício');
  const form = h('form', { class: 'form', onsubmit: (e) => {
    e.preventDefault();
    if (novaTag.value.trim()) addTag(novaTag.value);
    const n = nome.value.trim();
    if (!n) return aviso('Dê um nome ao exercício.', 'erro');
    let f = null, url = removerVideo ? null : ex.video_url || null;
    if (modo === 'arquivo' && arquivo.files[0]) {
      f = arquivo.files[0];
      if (f.size > LIMITE_VIDEO) return aviso('O vídeo passa de 50 MB. Grave mais curto ou em 720p.', 'erro');
    } else if (modo === 'link' && link.value.trim()) {
      if (!idYoutube(link.value)) return aviso('Cole um link válido do YouTube.', 'erro');
      url = link.value.trim();
    }
    const serie = spSerieRep.value.trim() || spDesc.value.trim() ? { ...separarSerieRep(spSerieRep.value), descanso: spDesc.value.trim() } : null;
    acao(salvar, async () => {
      if (f) salvar.textContent = 'Enviando vídeo…';
      await dados.salvarExercicio({ id: novo ? undefined : ex.id, nome: n, grupos, equipamento: equipamento.value.trim(), marcacoes,
        instrucoes: instrucoes.value.trim(), serie_padrao: serie, video_url: url, video_url_original: ex.video_url || null, video_caminho: ex.video_caminho || null }, f);
      aviso('Exercício salvo!');
      location.hash = '#/exercicios';
    });
  } },
  h('datalist', { id: 'lista-equip' }, EQUIPAMENTOS.map((x) => h('option', { value: x }))),
  h('div', { class: 'cartao form' }, campo('Nome do exercício', nome)),
  h('div', { class: 'cartao form' }, h('h2', null, 'Vídeo'), abasVideo, corpoVideo),
  h('div', { class: 'cartao form' },
    h('h2', null, 'Características'),
    h('div', { class: 'campo' }, h('span', { class: 'rotulo' }, 'Grupos musculares'), caixaGrupos),
    campo('Equipamento', equipamento),
    h('div', { class: 'campo' }, h('span', { class: 'rotulo' }, 'Marcações'), caixaTags, sugestoes)),
  h('div', { class: 'cartao form' },
    h('h2', null, 'Padrão no treino'),
    h('p', { class: 'muted pequeno-texto' }, 'Opcional. Ao escolher este exercício num treino novo, já vem com isso preenchido.'),
    h('div', { class: 'grade-campos' }, campo('Série/rep', spSerieRep), campo('Intervalo', spDesc)),
    campo('Instruções de execução', instrucoes)),
  salvar,
  novo ? null : h('button', { class: 'btn texto perigo largo', type: 'button', onclick: async (e) => {
    if (!(await confirmar(`Excluir "${ex.nome}" da sua base? Os treinos que já usam continuam iguais.`, 'Excluir'))) return;
    acao(e.currentTarget, async () => { await dados.excluirExercicio(ex); aviso('Exercício excluído.'); location.hash = '#/exercicios'; });
  } }, 'Excluir exercício'));
  limpar(main, form);
  pintarGrupos(); pintarTags(); pintarVideo();
  if (novo) nome.focus();
}

// ---------------------------------------------------------------------
// Registro de carga do aluno (um valor por exercício por dia)
// ---------------------------------------------------------------------
const numero = (t) => { const n = parseFloat(String(t ?? '').replace(',', '.').replace(/[^\d.]/g, '')); return Number.isFinite(n) ? n : null; };
const kg = (n) => `${String(Math.round(n * 10) / 10).replace('.', ',')} kg`;
// Monta as linhas de série a partir das séries do exercício (reconhecimento + séries de trabalho)
function seriesDoItem(it) {
  const linhas = [];
  let k = 0;
  blocosDe(it).filter((b) => typeof b.nota !== 'string').forEach((b) => {
    const n = Math.min(10, Math.max(1, parseInt(String(b.series || '').replace(/\D.*$/, ''), 10) || 1));
    const tipo = String(b.tipo || '').trim();
    const aquec = /reconhec|aquec|prepar|ativa/i.test(tipo);
    for (let i = 0; i < n; i++) {
      const rot = tipo ? (n > 1 ? `${tipo} ${i + 1}` : tipo) : `Série ${++k}`;
      linhas.push({ rot, aquec, alvo: String(b.repeticoes || '').trim() });
    }
  });
  return linhas.length ? linhas : [{ rot: 'Série 1', aquec: false, alvo: '' }];
}
const kgTxt = (v) => (v === null || v === undefined || v === '' ? '' : String(v).replace('.', ','));
const seriesSalvas = (c) => (c && Array.isArray(c.series) && c.series.length ? c.series : c && c.carga != null ? [{ carga: Number(c.carga), reps: c.reps || '' }] : []);

function campoCarga(it, treino, historico) {
  const chave = (it.exercicio || '').trim().toLowerCase();
  const doEx = historico.filter((c) => c.chave === chave).sort((a, b) => a.dia.localeCompare(b.dia));
  const hoje = doEx.find((c) => c.dia === hojeISO());
  const ultima = doEx.filter((c) => c.dia < hojeISO()).pop();
  const linhas = seriesDoItem(it);
  // carga antiga (uma linha só) entra na primeira série de trabalho
  const alinhar = (c) => {
    const arr = seriesSalvas(c);
    if (c && !(Array.isArray(c.series) && c.series.length) && arr.length) {
      const i = Math.max(0, linhas.findIndex((l) => !l.aquec)); const o = linhas.map(() => null); o[i] = arr[0]; return o;
    }
    return linhas.map((_, i) => arr[i] || null);
  };
  const ant = alinhar(ultima), atual = alinhar(hoje);
  const status = h('span', { class: 'carga-status', 'aria-live': 'polite' });

  const campos = linhas.map((l, i) => {
    const kgIn = h('input', { type: 'text', inputmode: 'decimal', class: 'carga-input', value: kgTxt(atual[i] && atual[i].carga),
      placeholder: ant[i] && ant[i].carga != null ? kgTxt(ant[i].carga) : '–', 'aria-label': `${l.rot}: carga em kg` });
    const repIn = h('input', { type: 'text', inputmode: 'numeric', class: 'reps-input', value: (atual[i] && atual[i].reps) || '',
      placeholder: l.alvo || 'reps', 'aria-label': `${l.rot}: repetições feitas` });
    const linha = h('div', { class: 'serie-reg' + (l.aquec ? ' aquec' : '') },
      h('span', { class: 'serie-rot' }, l.rot),
      h('span', { class: 'serie-campos' }, kgIn, h('span', { class: 'carga-un' }, 'kg'), h('span', { class: 'serie-x' }, '×'), repIn, h('span', { class: 'carga-un' }, 'rep')),
      ant[i] && ant[i].carga != null ? h('small', { class: 'serie-ult' }, `antes: ${kgTxt(ant[i].carga)} kg${ant[i].reps ? ` × ${ant[i].reps}` : ''}`) : null);
    return { l, kgIn, repIn, linha };
  });

  let t = null;
  const salvar = () => {
    clearTimeout(t);
    t = setTimeout(async () => {
      const series = [];
      for (const c of campos) {
        const txt = c.kgIn.value.trim();
        const v = txt === '' ? null : numero(txt);
        if (txt !== '' && v === null) { status.textContent = `${c.l.rot}: número inválido`; status.className = 'carga-status erro'; return; }
        series.push({ rot: c.l.rot, aquec: c.l.aquec, carga: v, reps: c.repIn.value.trim() });
      }
      status.textContent = 'salvando…'; status.className = 'carga-status';
      try {
        const salvo = await dados.registrarCarga({ dia: hojeISO(), treino_id: treino.id, exercicio: it.exercicio, series });
        const i = historico.findIndex((c) => c.chave === chave && c.dia === hojeISO());
        if (i >= 0) historico.splice(i, 1);
        if (salvo) historico.push(salvo);
        if (!salvo) { status.textContent = ''; return; }
        status.textContent = '✓ salvo'; status.className = 'carga-status ok';
        if (ultima && ultima.carga != null && Number(salvo.carga) - Number(ultima.carga) > 0) status.textContent = `✓ salvo · maior carga +${kg(Number(salvo.carga) - Number(ultima.carga))} 🔥`;
      } catch (e) { status.textContent = 'não salvou'; status.className = 'carga-status erro'; aviso(traduzirErro(e), 'erro'); }
    }, 700);
  };
  campos.forEach((c, i) => {
    c.kgIn.addEventListener('input', () => {
      // facilita: a próxima série vazia mostra a carga que acabou de ser digitada
      const prox = campos[i + 1];
      if (prox && !prox.kgIn.value && !(ant[i + 1] && ant[i + 1].carga != null)) prox.kgIn.placeholder = c.kgIn.value || '–';
      salvar();
    });
    c.repIn.addEventListener('input', salvar);
  });

  return h('div', { class: 'carga-linha carga-series' },
    h('div', { class: 'carga-topo' }, h('span', { class: 'carga-rot' }, icone('dumbbell', 15), ' Cargas de hoje'), status),
    ultima ? h('small', { class: 'carga-ult' }, `Números em cinza = o que você fez em ${dataBR(ultima.dia)}`) : null,
    h('div', { class: 'series-reg' }, campos.map((c) => c.linha)));
}

// ---------------------------------------------------------------------
// TREINADORA: evolução do aluno (cargas, frequência e fotos) e relatório do ciclo
// ---------------------------------------------------------------------
const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
const somarDias = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return hojeISO(d); };
const pctTxt = (p) => `${p > 0 ? '+' : ''}${String(Math.round(p * 10) / 10).replace('.', ',')}%`;

async function montarEvolucao(aluno, ini, fim) {
  const [checkins, cargas, fotos] = await Promise.all([dados.listarCheckins(aluno.id), dados.listarCargas(aluno.id).catch(() => []), dados.listarFotos(aluno.id)]);
  const noPeriodo = (d) => d >= ini && d <= fim;
  const ck = checkins.filter((c) => noPeriodo(c.dia));
  const semanas = Math.max(1, (diasEntre(ini, fim) + 1) / 7);
  // cargas por exercício
  const porEx = new Map();
  cargas.filter((c) => noPeriodo(c.dia)).forEach((c) => {
    if (!porEx.has(c.chave)) porEx.set(c.chave, { nome: c.exercicio, pontos: [] });
    const e = porEx.get(c.chave); e.nome = c.exercicio; e.pontos.push({ dia: c.dia, carga: Number(c.carga), reps: c.reps });
  });
  const exercicios = [...porEx.values()].map((e) => {
    e.pontos.sort((a, b) => a.dia.localeCompare(b.dia));
    const p0 = e.pontos[0], p1 = e.pontos[e.pontos.length - 1];
    const dif = p1.carga - p0.carga;
    return { ...e, primeira: p0, ultima: p1, dif, pct: p0.carga > 0 ? (dif / p0.carga) * 100 : 0, max: Math.max(...e.pontos.map((x) => x.carga)) };
  }).sort((a, b) => b.pct - a.pct || a.nome.localeCompare(b.nome));
  // fotos: "antes" = data mais recente até o início do período (ou a primeira dentro); "depois" = última dentro do período
  const datas = [...new Set(fotos.map((f) => f.dia))].sort();
  const antesDia = datas.filter((d) => d <= ini).pop() || datas.find((d) => noPeriodo(d)) || null;
  const depoisDia = datas.filter((d) => noPeriodo(d) && d !== antesDia).pop() || null;
  const fotosDe = (dia) => Object.fromEntries(ANGULOS.map(([k]) => [k, fotos.filter((f) => f.dia === dia && f.angulo === k).pop()]).filter(([, f]) => f));
  const fa = antesDia ? fotosDe(antesDia) : {}, fd = depoisDia ? fotosDe(depoisDia) : {};
  const caminhos = [...Object.values(fa), ...Object.values(fd)].map((f) => f.caminho);
  const urls = caminhos.length ? await dados.urlsFotos(caminhos).catch(() => ({})) : {};
  return {
    ini, fim, checkins: ck, treinos: ck.length, porSemana: ck.length / semanas, exercicios,
    subiram: exercicios.filter((e) => e.dif > 0).length, registros: cargas.filter((c) => noPeriodo(c.dia)).length,
    antesDia, depoisDia, fotosAntes: fa, fotosDepois: fd, urls
  };
}

// mini-gráfico de linha (SVG)
function sparkline(pontos, w = 120, hgt = 34) {
  if (pontos.length < 2) return h('span', { class: 'spark vazio' }, pontos.length === 1 ? '1 registro' : '');
  const vs = pontos.map((p) => p.carga), mn = Math.min(...vs), mx = Math.max(...vs), dv = mx - mn || 1;
  const xy = pontos.map((p, i) => [4 + (i * (w - 8)) / (pontos.length - 1), hgt - 4 - ((p.carga - mn) / dv) * (hgt - 8)]);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', `0 0 ${w} ${hgt}`); svg.setAttribute('class', 'spark'); svg.setAttribute('aria-hidden', 'true');
  const sobe = vs[vs.length - 1] > vs[0], desce = vs[vs.length - 1] < vs[0];
  const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', xy.map((p) => p.join(',')).join(' '));
  pl.setAttribute('class', sobe ? 'sobe' : desce ? 'desce' : 'igual'); svg.append(pl);
  const c = document.createElementNS(ns, 'circle'); const [lx, ly] = xy[xy.length - 1]; c.setAttribute('cx', lx); c.setAttribute('cy', ly); c.setAttribute('r', 3);
  c.setAttribute('class', sobe ? 'sobe' : desce ? 'desce' : 'igual'); svg.append(c);
  return svg;
}

function blocoCargas(ev) {
  if (!ev.exercicios.length) return vazio('Nenhuma carga registrada neste período. O aluno registra a carga de cada exercício na tela do treino.');
  return h('div', { class: 'evo-lista' }, ev.exercicios.map((e) => h('div', { class: 'evo-item' },
    h('div', { class: 'evo-nome' }, h('strong', null, e.nome), h('small', { class: 'muted' }, `${e.pontos.length} registro(s)`)),
    sparkline(e.pontos),
    h('div', { class: 'evo-num' },
      h('span', { class: 'evo-de' }, `${kg(e.primeira.carga)} → `, h('b', null, kg(e.ultima.carga))),
      e.pontos.length > 1 ? h('span', { class: 'evo-pct ' + (e.dif > 0 ? 'sobe' : e.dif < 0 ? 'desce' : 'igual') },
        e.dif === 0 ? 'manteve' : `${e.dif > 0 ? '+' : '−'}${kg(Math.abs(e.dif))} (${pctTxt(e.pct)})`) : null))));
}

function blocoFotos(ev) {
  if (!ev.antesDia && !ev.depoisDia) return vazio('Sem fotos neste período.');
  const linhas = ANGULOS.map(([k, rot]) => {
    const a = ev.fotosAntes[k], d = ev.fotosDepois[k];
    if (!a && !d) return null;
    const q = (f, leg) => h('figure', null, f && ev.urls[f.caminho] ? h('img', { src: ev.urls[f.caminho], alt: `${rot} — ${leg}` }) : h('div', { class: 'foto-vazia' }, 'sem foto'), h('figcaption', null, leg));
    return h('div', { class: 'comp-linha' }, h('h3', { class: 'grupo' }, rot),
      h('div', { class: 'comp-par' }, q(a, ev.antesDia ? `Antes · ${dataBR(ev.antesDia)}` : 'Antes'), q(d, ev.depoisDia ? `Depois · ${dataBR(ev.depoisDia)}` : 'Depois')));
  }).filter(Boolean);
  return fotosAmpliaveis(h('div', { class: 'comparacao' }, linhas));
}

function resumoCards(ev) {
  const melhor = ev.exercicios.find((e) => e.dif > 0);
  return h('div', { class: 'evo-cards' },
    h('div', { class: 'evo-card' }, h('b', null, ev.treinos), h('span', null, 'treinos feitos')),
    h('div', { class: 'evo-card' }, h('b', null, String(Math.round(ev.porSemana * 10) / 10).replace('.', ',')), h('span', null, 'treinos por semana')),
    h('div', { class: 'evo-card' }, h('b', null, `${ev.subiram}/${ev.exercicios.length}`), h('span', null, 'exercícios com carga maior')),
    h('div', { class: 'evo-card' }, h('b', null, melhor ? pctTxt(melhor.pct) : '—'), h('span', null, melhor ? `maior evolução: ${melhor.nome}` : 'maior evolução')));
}

async function abaEvolucao(el, aluno) {
  const rotinas = (await dados.listarRotinas(aluno.id).catch(() => [])).filter((r) => !r.excluida_em);
  const hoje = hojeISO();
  const opcoes = [
    ...rotinas.map((r) => ({ v: 'r:' + r.id, rot: `${r.nome}${r.arquivada ? ' (arquivada)' : ''}`, ini: r.inicio || somarDias(hoje, -30), fim: (r.fim && r.fim < hoje) ? r.fim : hoje, rotina: r })),
    { v: '30', rot: 'Últimos 30 dias', ini: somarDias(hoje, -29), fim: hoje },
    { v: '90', rot: 'Últimos 90 dias', ini: somarDias(hoje, -89), fim: hoje },
    { v: 'p', rot: 'Escolher datas…' }
  ];
  const sel = h('select', { 'aria-label': 'Período' }, opcoes.map((o) => h('option', { value: o.v }, o.rot)));
  const atual = rotinas.find((r) => !r.arquivada);
  sel.value = atual ? 'r:' + atual.id : '30';
  const dIni = h('input', { type: 'date', value: somarDias(hoje, -29), max: hoje });
  const dFim = h('input', { type: 'date', value: hoje, max: hoje });
  const livres = h('div', { class: 'grade-campos', hidden: true }, campo('De', dIni), campo('Até', dFim));
  const corpo = h('div', { class: 'evo-corpo' });
  const periodo = () => {
    const o = opcoes.find((x) => x.v === sel.value);
    if (o.v === 'p') return { ini: dIni.value, fim: dFim.value, rotina: null };
    return { ini: o.ini, fim: o.fim, rotina: o.rotina || null };
  };
  const desenhar = async () => {
    livres.hidden = sel.value !== 'p';
    const p = periodo();
    if (!p.ini || !p.fim || p.fim < p.ini) return limpar(corpo, vazio('Escolha um período válido.'));
    girando(corpo);
    const [ev, feedbacks] = await Promise.all([montarEvolucao(aluno, p.ini, p.fim), dados.listarFeedbacks(aluno.id).catch(() => [])]);
    let fb = feedbacks.find((f) => (p.rotina && f.rotina_id === p.rotina.id) || (!p.rotina && f.inicio === p.ini && f.fim === p.fim)) || null;
    const texto = h('textarea', { rows: 6, placeholder: 'Ex.: Ótima evolução no agachamento! No próximo ciclo vamos aumentar o volume de posterior, incluir mais um dia de treino e ajustar a técnica do supino…' }, fb ? fb.texto : '');
    const salvarFb = async (extra = {}) => {
      fb = await dados.salvarFeedback({ id: fb && fb.id, aluno_id: aluno.id, rotina_id: p.rotina ? p.rotina.id : null, inicio: p.ini, fim: p.fim, texto: texto.value.trim(), enviado_em: fb && fb.enviado_em, ...extra });
      return fb;
    };
    const btSalvar = h('button', { class: 'btn secundario', type: 'button', onclick: () => acao(btSalvar, async () => { await salvarFb(); aviso('Feedback salvo!'); }) }, 'Salvar');
    const btRel = h('button', { class: 'btn', type: 'button', onclick: () => acao(btRel, async () => {
      await salvarFb(); location.hash = `#/aluno/${aluno.id}/relatorio/${p.ini}/${p.fim}`;
    }) }, icone('clipboard', 16), ' Ver relatório / PDF');
    const btEmail = h('button', { class: 'btn', type: 'button', onclick: () => acao(btEmail, async () => {
      await salvarFb({ enviado_em: new Date().toISOString() });
      location.href = linkEmail(aluno, ev, texto.value.trim(), p.rotina);
    }) }, icone('upload', 16), ' Enviar por e-mail');
    limpar(corpo,
      h('p', { class: 'muted evo-periodo' }, `${dataBR(p.ini)} a ${dataBR(p.fim)}`),
      resumoCards(ev),
      h('div', { class: 'cartao' }, h('h2', null, icone('dumbbell', 18), ' Evolução das cargas'), blocoCargas(ev)),
      h('div', { class: 'cartao' }, h('h2', null, icone('compare', 18), ' Fotos do período'), blocoFotos(ev)),
      h('div', { class: 'cartao form' },
        h('h2', null, icone('edit', 18), ' Feedback do ciclo'),
        h('p', { class: 'muted pequeno-texto' }, 'Escreva os pontos fortes e as melhorias para o próximo ciclo. Vai no relatório e no e-mail.'),
        campo('Melhorias e observações', texto),
        fb && fb.enviado_em ? h('small', { class: 'muted' }, `Último envio por e-mail: ${dataBR(fb.enviado_em.slice(0, 10))}`) : null,
        h('div', { class: 'linha-botoes evo-botoes' }, btSalvar, btRel, btEmail)));
  };
  sel.addEventListener('change', desenhar); dIni.addEventListener('change', desenhar); dFim.addEventListener('change', desenhar);
  limpar(el, h('div', { class: 'cartao form' }, campo('Ciclo / período', sel), livres), corpo);
  desenhar();
}

function linkEmail(aluno, ev, texto, rotina) {
  const nome = (aluno.nome_social || aluno.nome || '').split(' ')[0] || '';
  const linhas = [];
  linhas.push(`Oi${nome ? ', ' + nome : ''}! Tudo bem?`, '');
  linhas.push(`Segue o feedback do seu ${rotina ? `ciclo "${rotina.nome}"` : 'período de treino'} (${dataBR(ev.ini)} a ${dataBR(ev.fim)}):`, '');
  linhas.push(`• Treinos feitos: ${ev.treinos} (média de ${String(Math.round(ev.porSemana * 10) / 10).replace('.', ',')} por semana)`);
  if (ev.exercicios.length) {
    linhas.push(`• Exercícios com aumento de carga: ${ev.subiram} de ${ev.exercicios.length}`, '', 'EVOLUÇÃO DAS CARGAS');
    ev.exercicios.filter((e) => e.pontos.length > 1).slice(0, 15).forEach((e) => {
      linhas.push(`- ${e.nome}: ${kg(e.primeira.carga)} → ${kg(e.ultima.carga)}${e.dif !== 0 ? ` (${pctTxt(e.pct)})` : ' (manteve)'}`);
    });
  }
  if (ev.antesDia && ev.depoisDia) linhas.push('', `FOTOS: comparação de ${dataBR(ev.antesDia)} com ${dataBR(ev.depoisDia)} no relatório em anexo e no app.`);
  if (texto) linhas.push('', 'PONTOS DE MELHORIA E PRÓXIMOS PASSOS', texto);
  linhas.push('', 'O relatório completo, com gráficos e fotos, está em anexo (PDF).', '', 'Bora pro próximo ciclo! 💪', 'Flávia Mayumi · KAISEN');
  const assunto = `Feedback do ${rotina ? `ciclo ${rotina.nome}` : 'seu treino'} · KAISEN`;
  return `mailto:${encodeURIComponent(aluno.email || '')}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(linhas.join('\n'))}`;
}

// Relatório para imprimir / salvar em PDF
async function telaRelatorio(alunoId, ini, fim) {
  const main = pagina({ titulo: 'Relatório do ciclo', voltar: `#/aluno/${alunoId}/evolucao` });
  girando(main);
  const [aluno, feedbacks] = await Promise.all([dados.perfil(alunoId), dados.listarFeedbacks(alunoId).catch(() => [])]);
  if (!aluno) return limpar(main, vazio('Aluno não encontrado.'));
  const ev = await montarEvolucao(aluno, ini, fim);
  const fb = feedbacks.find((f) => f.inicio === ini && f.fim === fim);
  const rotinas = await dados.listarRotinas(alunoId).catch(() => []);
  const rot = fb && fb.rotina_id ? rotinas.find((r) => r.id === fb.rotina_id) : null;
  const imprimir = h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icone('upload', 16), ' Salvar PDF / Imprimir');
  const email = h('a', { class: 'btn secundario', href: linkEmail(aluno, ev, fb ? fb.texto : '', rot) }, 'Abrir e-mail');
  limpar(main,
    h('div', { class: 'linha-botoes nao-imprimir' }, imprimir, email),
    h('p', { class: 'muted nao-imprimir pequeno-texto' }, 'Para mandar por e-mail: salve como PDF ("Salvar como PDF" na janela de impressão) e anexe no e-mail.'),
    h('article', { class: 'relatorio' },
      h('header', { class: 'rel-topo' },
        h('img', { src: 'icons/icon-192.png?v=3', alt: '', class: 'rel-logo' }),
        h('div', null, h('p', { class: 'rel-marca' }, 'KAISEN · Treinadora Flávia Mayumi'), h('h1', null, 'Relatório de evolução'),
          h('p', null, h('b', null, nomeExibicao(aluno)), ` · ${rot ? `Ciclo ${rot.nome} · ` : ''}${dataBR(ini)} a ${dataBR(fim)}`))),
      resumoCards(ev),
      h('section', null, h('h2', null, 'Evolução das cargas'), blocoCargas(ev)),
      h('section', { class: 'rel-fotos' }, h('h2', null, 'Fotos: antes e depois'), blocoFotos(ev)),
      fb && fb.texto ? h('section', null, h('h2', null, 'Feedback e próximos passos'), h('p', { class: 'rel-texto' }, fb.texto)) : null,
      h('footer', { class: 'rel-rodape' }, `Gerado em ${dataBR(hojeISO())} · flaviamayumi.com.br`)));
}
