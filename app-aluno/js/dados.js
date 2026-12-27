// Camada de dados: Supabase (de verdade) ou demonstração (dados no próprio aparelho).
// As telas usam apenas o objeto `dados` exportado aqui.

import { somarMeses, somarDias } from './metricas.js?v=34';

const CFG = window.APP_CONFIG || {};
export const MODO_DEMO = !(CFG.supabaseUrl && CFG.supabaseAnonKey);

const novoId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const agora = () => new Date().toISOString();

export function hojeISO(d = new Date()) {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
}

// Reduz a foto antes de enviar (economiza o espaço grátis)
export async function reduzirFoto(arquivo, maxLado = 1400, qualidade = 0.82) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => erro(new Error('Não foi possível ler esta imagem. Tente uma foto em JPG ou PNG.'));
      i.src = url;
    });
    const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * escala);
    c.height = Math.round(img.height * escala);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', qualidade));
  } finally {
    URL.revokeObjectURL(url);
  }
}

const blobParaDataUrl = (blob) => new Promise((ok) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.readAsDataURL(blob);
});

const ordenarItens = (t) => ({ ...t, itens: (t.itens || []).slice().sort((a, b) => a.ordem - b.ordem) });

export function traduzirErro(e) {
  const msg = (e && e.message) || String(e || '');
  if (/Invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos. Se você criou a conta com o Google, use o botão do Google.';
  if (/access_denied|consent|cancel+ed/i.test(`${(e && e.code) || ''} ${msg}`)) return 'A entrada com o Google foi cancelada. Tente de novo quando quiser.';
  if (/signups? not allowed|signup_disabled/i.test(`${(e && e.code) || ''} ${msg}`)) return 'Ainda não existe conta com este e-mail. Peça o seu acesso à treinadora.';
  if (/multiple accounts with the same email/i.test(msg)) return 'Há mais de uma conta com este e-mail. Entre com e-mail e senha ou fale com a sua treinadora.';
  if (/email.*external provider|unverified email|provider_email_needs_verification/i.test(`${(e && e.code) || ''} ${msg}`)) return 'O Google não confirmou o seu e-mail. Tente outra conta do Google ou entre com e-mail e senha.';
  if (/external provider|bad_oauth|oauth|exchange/i.test(`${(e && e.code) || ''} ${msg}`)) return 'Não foi possível entrar com o Google agora. Tente de novo ou use e-mail e senha.';
  if (/Email not confirmed/i.test(msg)) return 'Esta conta ainda não foi confirmada. Fale com a sua treinadora.';
  if (/(PGRST20[25])|relation .*(alunos|pagamentos|gestao_config).* does not exist|Could not find the (table|function)/i.test(`${(e && e.code) || ''} ${msg}`)) return 'A gestão de alunos ainda não foi ativada no banco de dados.';
  if (/has expired|otp_expired|link is invalid|invalid.*token/i.test(`${(e && e.code) || ''} ${msg}`)) return 'Este link já foi usado ou venceu. Peça um novo em "Esqueci minha senha".';
  if (/JWT|session.*missing|refresh token|session_not_found/i.test(msg)) return 'Sua sessão terminou. Saia e entre de novo.';
  if (/validate email|invalid format|email.*invalid/i.test(msg)) return 'Confira o e-mail digitado.';
  if (/weak|pwned|leaked/i.test(msg)) return 'Esta senha é fácil de adivinhar. Escolha outra.';
  if (/only request this after|security purposes/i.test(msg)) return 'Espere um minuto antes de pedir outro link.';
  if (/rate limit|too many/i.test(msg)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
  if (/Password should be at least/i.test(msg)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (/same password|should be different/i.test(msg)) return 'A nova senha precisa ser diferente da anterior.';
  if (/Failed to fetch|NetworkError|Load failed|sem rede/i.test(msg)) return 'Sem conexão com a internet. Verifique e tente de novo.';
  if (/row-level security|permission denied/i.test(msg)) return 'Você não tem permissão para fazer isso.';
  if (/duplicate key.*checkins/i.test(msg)) return 'Você já fez check-in neste dia.';
  if (/duplicate key.*medidas/i.test(msg)) return 'Já existe um registro neste dia.';
  if (/check constraint.*medidas|medidas.*check/i.test(msg)) return 'Confira os números: algum valor parece fora do normal.';
  if (/mime type.*not supported|invalid_mime_type/i.test(msg)) return 'O arquivo precisa ser um PDF.';
  if (/duplicate key.*videos/i.test(msg)) return 'Já existe um vídeo com esse nome na biblioteca.';
  if (/duplicate key.*exercicios/i.test(msg)) return 'Já existe um exercício com esse nome na sua base.';
  if (/exceeded the maximum allowed size|Payload too large|413/i.test(msg)) return 'O vídeo é grande demais (máximo de 50 MB). Grave mais curto ou em qualidade menor.';
  if (/payload too large|exceeded the maximum/i.test(msg)) return 'A foto é grande demais. Tente outra.';
  if (/duplicate key/i.test(msg)) return 'Já existe um cadastro igual a este.';
  // Só passam textos escritos por nós (Error simples ou aviso das funções do banco).
  // Erros do Supabase e do navegador vêm em inglês: ficam no console e viram uma mensagem em português.
  const nosso = e && ((e.constructor === Error && !e.code && !e.status) || e.code === 'P0001');
  if (nosso && msg) return msg;
  console.error('erro não traduzido:', e);
  return 'Não foi possível concluir. Tente de novo em instantes.';
}

// Só os campos que a tela mandou (undefined = não mexe); texto vazio vira nulo
function camposFicha(f) {
  const ok = {};
  ['nome', 'modalidade', 'telefone', 'email', 'nascimento', 'objetivo', 'canal', 'indicado_por', 'vezes_semana', 'minutos', 'plano', 'valor',
    'proximo_vencimento', 'ultimo_reajuste', 'inicio', 'saida', 'motivo_saida', 'reconquista', 'ultimo_contato', 'historico', 'observacoes', 'situacao']
    .forEach((k) => { if (f[k] !== undefined) ok[k] = f[k] === '' ? null : f[k]; });
  return ok;
}

// =====================================================================
// MODO DEMONSTRAÇÃO
// =====================================================================
function criarDemo() {
  const CHAVE = 'kaisen-demo-v2';
  let memoria = null;
  const ouvintes = new Set();

  function semente() {
    const tId = 'demo-treinadora', aId = 'demo-aluno', a2 = 'demo-aluno-2';
    const rot = { id: novoId(), aluno_id: aId, nome: 'Adaptação', inicio: hojeISO(), fim: null, objetivo: 'Hipertrofia', nivel: 'Iniciante', arquivada: false, excluida_em: null, created_at: agora() };
    const tA = { id: novoId(), rotina_id: rot.id, aluno_id: aId, nome: 'Treino A – Inferiores', observacoes: 'Aquecer 5 min na bike antes.', ordem: 0, arquivado: false, created_at: agora(), updated_at: agora() };
    const tB = { id: novoId(), rotina_id: rot.id, aluno_id: aId, nome: 'Treino B – Superiores', observacoes: '', ordem: 1, arquivado: false, created_at: agora(), updated_at: agora() };
    const item = (treino, ordem, exercicio, series, repeticoes, carga, descanso, observacao = '', video_url = '') =>
      ({ id: novoId(), treino_id: treino.id, exercicio, video_url, series, repeticoes, carga, descanso, observacao, ordem });
    const hoje = new Date();
    const dia = (n) => { const d = new Date(hoje); d.setDate(d.getDate() - n); return hojeISO(d); };
    return {
      sessao: null,
      contas: { 'treinadora@demo.com': tId, 'aluno@demo.com': aId },
      profiles: [
        { id: tId, email: 'treinadora@demo.com', nome: 'Flávia Mayumi', nome_social: null, pronomes: 'ela/dela', papel: 'treinadora', created_at: agora() },
        { id: aId, email: 'aluno@demo.com', nome: 'Alex Souza', nome_social: 'Alex', pronomes: 'elu/delu', papel: 'aluno', created_at: agora() },
        { id: a2, email: 'rafa@demo.com', nome: '', nome_social: null, pronomes: null, papel: 'aluno', created_at: agora() }
      ],
      anamneses: [],
      rotinas: [rot],
      treinos: [tA, tB],
      treino_itens: [
        item(tA, 0, 'Agachamento livre', '4', '10-12', '20 kg', '90', 'Desça até a coxa ficar paralela ao chão'),
        item(tA, 1, 'Elevação pélvica', '3', '12', '30 kg', '60', 'Pausa de 1 s no topo'),
        item(tA, 2, 'Prancha', '3', '30 s', '', '45'),
        item(tB, 0, 'Supino reto com halteres', '4', '8-10', '12 kg', '90'),
        item(tB, 1, 'Remada curvada', '4', '10', '25 kg', '90'),
        item(tB, 2, 'Desenvolvimento com halteres', '3', '12', '8 kg', '60')
      ],
      checkins: [
        { id: novoId(), aluno_id: aId, dia: dia(1), treino_id: tB.id, treino_nome: tB.nome, nota: 'Ombro um pouco cansado', created_at: agora() },
        { id: novoId(), aluno_id: aId, dia: dia(2), treino_id: tA.id, treino_nome: tA.nome, nota: '', created_at: agora() },
        { id: novoId(), aluno_id: aId, dia: dia(4), treino_id: tB.id, treino_nome: tB.nome, nota: '', created_at: agora() }
      ],
      fotos: [],
      arquivos: {}
    };
  }

  // Alunos fictícios para testar a gestão (só no modo demonstração)
  function semearGestao(d) {
    if (d.fichas) return d;
    const hoje = hojeISO();
    const L = (nome, modalidade, entrou, plano, valor, vezes, objetivo, canal, extra = {}) => ({
      id: novoId(), perfil_id: null, nome, modalidade, telefone: '(11) 90000-0000', email: null, nascimento: null, objetivo, canal, indicado_por: null,
      vezes_semana: vezes, minutos: modalidade === 'presencial' ? 60 : null, plano, valor, proximo_vencimento: null, ultimo_reajuste: null, dupla_pagante: null,
      inicio: somarMeses(hoje, -entrou), saida: null, motivo_saida: null, reconquista: null, ultimo_contato: null, historico: [], observacoes: null, created_at: agora(), ...extra });
    const fora = (meses, motivo, reconquista = 'A contatar') => ({ saida: somarMeses(hoje, -meses), motivo_saida: motivo, reconquista });
    const f = [
      L('Alex Souza', 'online', 5, 'trimestral', 1440, 4, 'Hipertrofia', 'Instagram', { perfil_id: 'demo-aluno', email: 'aluno@demo.com' }),
      L('Rafa Dias', 'online', 2, 'bimestral', 1060, 3, 'Emagrecimento', 'Site', { perfil_id: 'demo-aluno-2', email: 'rafa@demo.com' }),
      L('Ana Exemplo', 'presencial', 26, 'mensal', 1100, 3, 'Emagrecimento', 'Indicação'),
      L('Bruno Exemplo', 'presencial', 11, 'mensal', 900, 2, 'Força', 'Instagram', { nascimento: '1990' + somarDias(hoje, 2).slice(4) }),
      L('Carla Exemplo', 'presencial', 14, 'mensal', 1500, 3, 'Saúde e mobilidade', 'Indicação'),
      L('Dani Exemplo', 'presencial', 14, 'mensal', null, 3, 'Saúde e mobilidade', 'Indicação'),
      L('Elisa Exemplo', 'presencial', 8, 'mensal', 1800, 4, 'Performance esportiva', 'Google'),
      L('Felipe Exemplo', 'online', 10, 'semestral', 2550, 5, 'Hipertrofia', 'Instagram'),
      L('Gabi Exemplo', 'online', 1, 'trimestral', 1440, 4, 'Emagrecimento', 'Instagram'),
      L('Hugo Exemplo', 'presencial', 20, 'mensal', 800, 2, 'Emagrecimento', 'Instagram', fora(9, 'Preço')),
      L('Iara Exemplo', 'online', 16, 'trimestral', 1440, 3, 'Hipertrofia', 'Instagram', fora(10, 'Perdeu a motivação')),
      L('João Exemplo', 'presencial', 22, 'mensal', 1000, 3, 'Força', 'Academia', fora(4, 'Conflito de horário')),
      L('Kátia Exemplo', 'online', 9, 'bimestral', 1060, 3, 'Emagrecimento', 'Google', fora(5, 'Preço')),
      L('Léo Exemplo', 'presencial', 13, 'mensal', 900, 2, 'Reabilitação', 'Profissional de saúde', fora(1, 'Atingiu o objetivo')),
      L('Mari Exemplo', 'online', 7, 'trimestral', 1440, 4, 'Hipertrofia', 'Instagram', fora(1, 'Motivos financeiros'))
    ];
    f[5].dupla_pagante = f[4].id;
    const passo = { mensal: 1, bimestral: 2, trimestral: 3, semestral: 6 };
    d.pagamentos = [];
    f.forEach((a, i) => {
      if (!a.valor) return;
      const fim = a.saida || hoje; let n = 0;
      while (somarMeses(a.inicio, n) <= fim && !(i === 3 && somarMeses(a.inicio, n + 1) > fim)) {
        d.pagamentos.push({ id: novoId(), aluno_id: a.id, dia: somarMeses(a.inicio, n), valor: a.valor, forma: i % 3 ? 'Pix' : 'Cartão', observacao: null, vencimento_anterior: null, vencimento_novo: null, created_at: agora() });
        n += passo[a.plano];
      }
      a.proximo_vencimento = somarMeses(a.inicio, n);
    });
    f[3].proximo_vencimento = somarDias(hoje, -6); f[6].proximo_vencimento = somarDias(hoje, 3);
    d.fichas = f; d.gestao_config = { meta_receita: 8000, meta_hora: 100 };
    return d;
  }

  function ler() {
    if (memoria) return JSON.parse(memoria);
    try {
      const s = localStorage.getItem(CHAVE);
      if (s) return semearGestao(JSON.parse(s));
    } catch { /* sem armazenamento */ }
    const d = semearGestao(semente());
    gravar(d);
    return d;
  }
  function gravar(d) {
    const txt = JSON.stringify(d);
    try { localStorage.setItem(CHAVE, txt); memoria = null; }
    catch (e) {
      if (e && e.name === 'QuotaExceededError') throw new Error('O espaço do modo demonstração acabou. Apague algumas fotos.');
      memoria = txt;
    }
  }
  const eu = (d) => d.profiles.find((p) => p.id === d.sessao);
  const exigirTreinadora = (d) => { if (!eu(d) || eu(d).papel !== 'treinadora') throw new Error('Apenas a treinadora pode fazer isso.'); };
  const podeVer = (d, alunoId) => eu(d) && (eu(d).papel === 'treinadora' || eu(d).id === alunoId);
  const montar = (d, t) => ordenarItens({ ...t, itens: d.treino_itens.filter((i) => i.treino_id === t.id), rotina: (d.rotinas || []).find((r) => r.id === t.rotina_id) || null });

  return {
    modo: 'demo',
    async iniciar() {},
    aoMudar(cb) { ouvintes.add(cb); },
    async usuario() { const d = ler(); return d.sessao ? { id: d.sessao } : null; },
    async entrar(email, senha) {
      const d = ler();
      const id = d.contas[email.trim().toLowerCase()];
      if (!id || senha !== 'demo123') throw new Error('Invalid login credentials');
      d.sessao = id; gravar(d);
    },
    async sair() { const d = ler(); d.sessao = null; gravar(d); ouvintes.forEach((cb) => cb('SIGNED_OUT')); },
    async recuperar() {},
    async googleAtivo() { return false; },
    async temAcesso() { return true; },
    async novaSenha() {},
    pendentes() { return 0; },
    async enviarPendentes() {},
    async avisar() { return { enviados: 0 }; },
    async meuPlano() {
      const d = ler(); const a = d.fichas.find((x) => x.perfil_id === d.sessao);
      return a ? { situacao: a.situacao || 'aluno', modalidade: a.modalidade, plano: a.plano, vencimento: a.proximo_vencimento, saida: a.saida } : null;
    },
    async rotinasAtuais() { const d = ler(); exigirTreinadora(d); return (d.rotinas || []).filter((x) => !x.arquivada && !x.excluida_em).map(({ aluno_id, nome, fim }) => ({ aluno_id, nome, fim })); },
    async listarConvites() { return []; },
    async abrirConvite(t) { return t; },
    async listarMedidas(alunoId) { const d = ler(); return podeVer(d, alunoId) ? (d.medidas || []).filter((m) => m.aluno_id === alunoId).sort((a, b) => a.dia.localeCompare(b.dia)) : []; },
    async salvarMedida(m) {
      const d = ler(); if (!podeVer(d, m.aluno_id)) throw new Error('Você não tem permissão para fazer isso.');
      d.medidas = d.medidas || []; const x = d.medidas.find((y) => y.aluno_id === m.aluno_id && y.dia === m.dia);
      if (x) Object.assign(x, m); else d.medidas.push({ id: novoId(), ...m }); gravar(d);
    },
    async excluirMedida(id) { const d = ler(); d.medidas = (d.medidas || []).filter((m) => m.id !== id); gravar(d); },
    async listarPlanosAlimentares(alunoId) { const d = ler(); return podeVer(d, alunoId) ? (d.planosAlim || []).filter((x) => x.aluno_id === alunoId).sort((a, b) => b.created_at.localeCompare(a.created_at)) : []; },
    async enviarPlanoAlimentar(alunoId, nome, arquivo) {
      const d = ler(); exigirTreinadora(d); const caminho = `${alunoId}/${novoId()}.pdf`; d.arquivos[caminho] = await blobParaDataUrl(arquivo);
      (d.planosAlim = d.planosAlim || []).push({ id: novoId(), aluno_id: alunoId, nome, caminho, tamanho: arquivo.size, created_at: agora() }); gravar(d);
    },
    async excluirPlanoAlimentar(x) { const d = ler(); exigirTreinadora(d); d.planosAlim = (d.planosAlim || []).filter((y) => y.id !== x.id); delete d.arquivos[x.caminho]; gravar(d); },
    async urlPlanoAlimentar(x) { return ler().arquivos[x.caminho]; },
    async listarModelos() { const d = ler(); exigirTreinadora(d); return (d.modelos || []).slice().sort((a, b) => a.nome.localeCompare(b.nome)); },
    async salvarModelo(m) { const d = ler(); exigirTreinadora(d); (d.modelos = d.modelos || []).push({ id: novoId(), ...m, created_at: agora() }); gravar(d); },
    async excluirModelo(id) { const d = ler(); exigirTreinadora(d); d.modelos = (d.modelos || []).filter((m) => m.id !== id); gravar(d); },

    async meuPerfil() { const d = ler(); return d.sessao ? { ...eu(d) } : null; },
    async salvarInscricaoPush() { throw new Error('Notificações não funcionam no modo demonstração.'); },
    async tokenAcesso() { return ''; },
    async perfil(id) { const d = ler(); return podeVer(d, id) ? d.profiles.find((p) => p.id === id) || null : null; },
    async atualizarPerfil(id, campos) {
      const d = ler();
      if (!podeVer(d, id)) throw new Error('Você não tem permissão para fazer isso.');
      const p = d.profiles.find((x) => x.id === id);
      ['nome', 'nome_social', 'pronomes', 'telefone'].forEach((k) => { if (k in campos) p[k] = campos[k] || (k === 'nome' ? '' : null); });
      gravar(d);
    },
    async listarAlunos() {
      const d = ler(); exigirTreinadora(d);
      return d.profiles.filter((p) => p.papel === 'aluno');
    },
    // ---------- gestão de alunos ----------
    async listarFichas() { const d = ler(); exigirTreinadora(d); gravar(d); return d.fichas.map((a) => ({ ...a })); },
    async resumoMfit() { return null; },
    async salvarFicha(f) {
      const d = ler(); exigirTreinadora(d);
      const campos = camposFicha(f);
      let a = f.id && d.fichas.find((x) => x.id === f.id);
      if (a) Object.assign(a, campos);
      else d.fichas.push(a = { id: novoId(), perfil_id: f.perfil_id || null, dupla_pagante: null, inicio: hojeISO(), historico: [], saida: null, motivo_saida: null, reconquista: null, ultimo_contato: null, created_at: agora(), ...campos });
      gravar(d); return { ...a };
    },
    async definirDupla(id, parceiro, pagante) {
      const d = ler(); exigirTreinadora(d);
      const dois = [id, parceiro].filter(Boolean);
      d.fichas.forEach((a) => { if (dois.includes(a.id) || dois.includes(a.dupla_pagante)) a.dupla_pagante = null; });
      if (parceiro) d.fichas.find((a) => a.id === (pagante === id ? parceiro : id)).dupla_pagante = pagante;
      gravar(d);
    },
    async excluirFicha(id) {
      const d = ler(); exigirTreinadora(d);
      d.fichas = d.fichas.filter((a) => a.id !== id); d.pagamentos = d.pagamentos.filter((p) => p.aluno_id !== id);
      d.fichas.forEach((a) => { if (a.dupla_pagante === id) a.dupla_pagante = null; }); gravar(d);
    },
    async listarPagamentos(alunoId) {
      const d = ler(); exigirTreinadora(d);
      return d.pagamentos.filter((p) => !alunoId || p.aluno_id === alunoId).sort((a, b) => b.dia.localeCompare(a.dia));
    },
    async registrarPagamento({ aluno_id, dia, valor, forma, observacao, proximo }) {
      const d = ler(); exigirTreinadora(d);
      const a = d.fichas.find((x) => x.id === aluno_id);
      d.pagamentos.push({ id: novoId(), aluno_id, dia, valor, forma, observacao: observacao || null, vencimento_anterior: a.proximo_vencimento, vencimento_novo: proximo, created_at: agora() });
      a.proximo_vencimento = proximo; gravar(d);
    },
    async excluirPagamento(id) {
      const d = ler(); exigirTreinadora(d);
      const p = d.pagamentos.find((x) => x.id === id); if (!p) return;
      const a = d.fichas.find((x) => x.id === p.aluno_id);
      if (a.proximo_vencimento === p.vencimento_novo) a.proximo_vencimento = p.vencimento_anterior;
      d.pagamentos = d.pagamentos.filter((x) => x !== p); gravar(d);
    },
    async obterMetas() { const d = ler(); exigirTreinadora(d); return { ...d.gestao_config }; },
    async salvarMetas(m) { const d = ler(); exigirTreinadora(d); Object.assign(d.gestao_config, m); gravar(d); },
    async checkinsDesde(dia) { const d = ler(); exigirTreinadora(d); return d.checkins.filter((c) => c.dia >= dia).map(({ aluno_id, dia: x }) => ({ aluno_id, dia: x })); },
    async criarAcesso() { throw new Error('No modo demonstração não dá para criar acessos de verdade.'); },
    async entrarComConvite() { throw new Error('Convites não funcionam no modo demonstração.'); },
    async resumoAlunos() {
      const d = ler(); exigirTreinadora(d);
      const r = {};
      d.profiles.filter((p) => p.papel === 'aluno').forEach((p) => {
        const cks = d.checkins.filter((c) => c.aluno_id === p.id).map((c) => c.dia).sort();
        r[p.id] = { ultimoCheckin: cks[cks.length - 1] || null, temAnamnese: d.anamneses.some((a) => a.aluno_id === p.id) };
      });
      return r;
    },

    async situacaoAnamnese(alunoId) { const a = await this.obterAnamnese(alunoId); return a && { pedir_refazer: a.pedir_refazer }; },
    async obterAnamnese(alunoId) { const d = ler(); return podeVer(d, alunoId) ? d.anamneses.find((a) => a.aluno_id === alunoId) || null : null; },
    async salvarAnamnese(alunoId, respostas, consentimento) {
      const d = ler();
      if (!podeVer(d, alunoId)) throw new Error('Você não tem permissão para fazer isso.');
      const reg = { aluno_id: alunoId, respostas, consentimento, pedir_refazer: false, updated_at: agora() };
      const i = d.anamneses.findIndex((a) => a.aluno_id === alunoId);
      if (i >= 0) d.anamneses[i] = reg; else d.anamneses.push(reg);
      gravar(d);
    },
    async pedirRefazerAnamnese(alunoId) {
      const d = ler(); exigirTreinadora(d);
      const a = d.anamneses.find((x) => x.aluno_id === alunoId); if (a) { a.pedir_refazer = true; gravar(d); }
    },

    async listarTreinos(alunoId) {
      const d = ler();
      return d.treinos.filter((t) => t.aluno_id === alunoId && podeVer(d, alunoId))
        .sort((a, b) => a.ordem - b.ordem || a.created_at.localeCompare(b.created_at))
        .map((t) => montar(d, t));
    },
    async obterTreino(id) {
      const d = ler();
      const t = d.treinos.find((x) => x.id === id);
      return t && podeVer(d, t.aluno_id) ? montar(d, t) : null;
    },
    async salvarTreino(treino, itens) {
      const d = ler(); exigirTreinadora(d);
      let t = treino.id && d.treinos.find((x) => x.id === treino.id);
      if (t) Object.assign(t, { nome: treino.nome, observacoes: treino.observacoes, updated_at: agora() });
      else {
        t = { id: novoId(), rotina_id: treino.rotina_id || null, aluno_id: treino.aluno_id, nome: treino.nome, observacoes: treino.observacoes,
          ordem: d.treinos.filter((x) => x.aluno_id === treino.aluno_id).length, arquivado: false, created_at: agora(), updated_at: agora() };
        d.treinos.push(t);
      }
      d.treino_itens = d.treino_itens.filter((i) => i.treino_id !== t.id);
      itens.forEach((i, n) => d.treino_itens.push({
        id: novoId(), treino_id: t.id, exercicio: i.exercicio, video_url: i.video_url || '', series: i.series || '',
        repeticoes: i.repeticoes || '', carga: i.carga || '', descanso: i.descanso || '', observacao: i.observacao || '', ordem: n,
        blocos: Array.isArray(i.blocos) && i.blocos.length ? i.blocos.map((b) => ({ ...b })) : null,
        alternativos: Array.isArray(i.alternativos) && i.alternativos.length ? i.alternativos.map((x) => ({ ...x })) : null
      }));
      gravar(d);
      return t;
    },
    async arquivarTreino(id, arquivado) {
      const d = ler(); exigirTreinadora(d);
      const t = d.treinos.find((x) => x.id === id); if (t) t.arquivado = arquivado; gravar(d);
    },
    async excluirTreino(id) {
      const d = ler(); exigirTreinadora(d);
      d.treinos = d.treinos.filter((t) => t.id !== id);
      d.treino_itens = d.treino_itens.filter((i) => i.treino_id !== id);
      d.checkins.forEach((c) => { if (c.treino_id === id) c.treino_id = null; });
      gravar(d);
    },
    async exerciciosConhecidos() {
      const d = ler(); exigirTreinadora(d);
      const m = new Map();
      d.treino_itens.forEach((i) => { const k = i.exercicio.trim().toLowerCase(); if (!m.has(k) || (i.video_url && !m.get(k).video_url)) m.set(k, { exercicio: i.exercicio, video_url: i.video_url }); });
      return [...m.values()].sort((a, b) => a.exercicio.localeCompare(b.exercicio));
    },

    async listarAerobicos(alunoId) {
      const d = ler(); d.aerobicos = d.aerobicos || [];
      if (!podeVer(d, alunoId)) return [];
      return d.aerobicos.filter((a) => a.aluno_id === alunoId).sort((a, b) => a.ordem - b.ordem || a.created_at.localeCompare(b.created_at));
    },
    async salvarAerobico(a) {
      const d = ler(); exigirTreinadora(d); d.aerobicos = d.aerobicos || [];
      const campos = { modalidade: a.modalidade, duracao: a.duracao || null, intensidade: a.intensidade || null, frequencia: a.frequencia || null,
        momento: a.momento || null, observacao: a.observacao || null, ativo: a.ativo !== false };
      const x = a.id && d.aerobicos.find((y) => y.id === a.id);
      if (x) Object.assign(x, campos);
      else d.aerobicos.push({ id: novoId(), aluno_id: a.aluno_id, ...campos, ordem: d.aerobicos.filter((y) => y.aluno_id === a.aluno_id).length, created_at: agora() });
      gravar(d);
    },
    async excluirAerobico(id) {
      const d = ler(); exigirTreinadora(d);
      d.aerobicos = (d.aerobicos || []).filter((a) => a.id !== id); gravar(d);
    },
    async moverTreino(id, rotinaId) {
      const d = ler(); exigirTreinadora(d);
      const t = d.treinos.find((x) => x.id === id); if (t) t.rotina_id = rotinaId; gravar(d);
    },
    async listarRotinas(alunoId) {
      const d = ler(); d.rotinas = d.rotinas || [];
      if (!podeVer(d, alunoId)) return [];
      return d.rotinas.filter((r) => r.aluno_id === alunoId).map((r) => ({ ...r, qtd: d.treinos.filter((t) => t.rotina_id === r.id).length }))
        .sort((a, b) => (b.inicio || '').localeCompare(a.inicio || '') || b.created_at.localeCompare(a.created_at));
    },
    async obterRotina(id) {
      const d = ler(); const r = (d.rotinas || []).find((x) => x.id === id);
      return r && podeVer(d, r.aluno_id) ? { ...r } : null;
    },
    async salvarRotina(rot) {
      const d = ler(); exigirTreinadora(d); d.rotinas = d.rotinas || [];
      const campos = { nome: rot.nome, inicio: rot.inicio || null, fim: rot.fim || null, objetivo: rot.objetivo || null, nivel: rot.nivel || null };
      let r = rot.id && d.rotinas.find((x) => x.id === rot.id);
      if (r) Object.assign(r, campos);
      else { r = { id: novoId(), aluno_id: rot.aluno_id, ...campos, arquivada: false, excluida_em: null, created_at: agora() }; d.rotinas.push(r); }
      gravar(d); return { ...r };
    },
    async marcarRotina(id, campos) {
      const d = ler(); exigirTreinadora(d);
      const r = (d.rotinas || []).find((x) => x.id === id); if (r) Object.assign(r, campos); gravar(d);
    },
    async apagarRotina(id) {
      const d = ler(); exigirTreinadora(d);
      const ids = d.treinos.filter((t) => t.rotina_id === id).map((t) => t.id);
      d.treinos = d.treinos.filter((t) => t.rotina_id !== id);
      d.treino_itens = d.treino_itens.filter((i) => !ids.includes(i.treino_id));
      d.checkins.forEach((c) => { if (ids.includes(c.treino_id)) c.treino_id = null; });
      d.rotinas = d.rotinas.filter((r) => r.id !== id);
      gravar(d);
    },
    async listarCargas(alunoId) {
      const d = ler(); d.cargas = d.cargas || [];
      if (!podeVer(d, alunoId)) return [];
      return d.cargas.filter((c) => c.aluno_id === alunoId).sort((a, b) => a.dia.localeCompare(b.dia));
    },
    async registrarCarga(r0) {
      const d = ler(); d.cargas = d.cargas || [];
      const me = d.sessao; const chave = r0.exercicio.trim().toLowerCase();
      let c = d.cargas.find((x) => x.aluno_id === me && x.dia === r0.dia && x.chave === chave);
      const res = r0.series ? resumoSeries(r0.series) : (r0.carga === null || r0.carga === '' || Number.isNaN(r0.carga) ? null : { carga: r0.carga, reps: r0.reps || null, series: null });
      if (!res) { d.cargas = d.cargas.filter((x) => x !== c); gravar(d); return null; }
      if (c) Object.assign(c, { ...res, treino_id: r0.treino_id || null });
      else d.cargas.push(c = { id: novoId(), aluno_id: me, dia: r0.dia, treino_id: r0.treino_id || null, exercicio: r0.exercicio.trim(), chave, ...res, created_at: agora() });
      gravar(d); return { ...c };
    },
    async listarFeedbacks(alunoId) {
      const d = ler(); const t = eu(d) && eu(d).papel === 'treinadora';
      return (d.feedbacks || []).filter((f) => f.aluno_id === alunoId && (t || (podeVer(d, alunoId) && f.enviado_em))).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async salvarFeedback(f) {
      const d = ler(); exigirTreinadora(d); d.feedbacks = d.feedbacks || [];
      let x = f.id && d.feedbacks.find((y) => y.id === f.id);
      const campos = { inicio: f.inicio, fim: f.fim, rotina_id: f.rotina_id || null, texto: f.texto || '', enviado_em: f.enviado_em || null };
      if (x) Object.assign(x, campos); else d.feedbacks.push(x = { id: novoId(), aluno_id: f.aluno_id, ...campos, created_at: agora() });
      gravar(d); return { ...x };
    },
    async listarExercicios() {
      const d = ler(); exigirTreinadora(d);
      return (d.exercicios || []).slice().sort((a, b) => a.nome.localeCompare(b.nome));
    },
    async salvarExercicio(ex, arquivo) {
      const d = ler(); exigirTreinadora(d); d.exercicios = d.exercicios || [];
      const nome = ex.nome.trim();
      if (d.exercicios.some((x) => x.id !== ex.id && x.nome.trim().toLowerCase() === nome.toLowerCase())) throw new Error('duplicate key value violates unique constraint "exercicios_nome_key"');
      const campos = { nome, grupos: ex.grupos || [], equipamento: ex.equipamento || null, marcacoes: ex.marcacoes || [], instrucoes: ex.instrucoes || null,
        serie_padrao: ex.serie_padrao || null, video_url: ex.video_url || null };
      if (arquivo) Object.assign(campos, { video_url: URL.createObjectURL(arquivo), video_caminho: 'demo', video_tamanho: arquivo.size });
      else if (campos.video_url !== (ex.video_url_original ?? campos.video_url)) Object.assign(campos, { video_caminho: null, video_tamanho: 0 });
      let x = ex.id && d.exercicios.find((y) => y.id === ex.id);
      if (x) Object.assign(x, campos); else { x = { id: novoId(), video_caminho: null, video_tamanho: 0, ...campos, created_at: agora() }; d.exercicios.push(x); }
      gravar(d); return { ...x };
    },
    async excluirExercicio(ex) {
      const d = ler(); exigirTreinadora(d);
      d.exercicios = (d.exercicios || []).filter((x) => x.id !== ex.id); gravar(d);
    },
    async listarVideos() {
      const d = ler(); exigirTreinadora(d);
      return (d.videos || []).slice().sort((a, b) => a.nome.localeCompare(b.nome));
    },
    async salvarVideo(v) {
      const d = ler(); exigirTreinadora(d);
      d.videos = d.videos || [];
      const nome = v.nome.trim();
      if (d.videos.some((x) => x.id !== v.id && x.nome.trim().toLowerCase() === nome.toLowerCase())) throw new Error('duplicate key value violates unique constraint "videos_nome_key"');
      if (v.id) Object.assign(d.videos.find((x) => x.id === v.id), { nome, url: v.url });
      else d.videos.push({ id: novoId(), nome, url: v.url, caminho: null, tamanho: 0, created_at: agora() });
      gravar(d);
    },
    async enviarVideo(nome, arquivo) {
      const d = ler(); exigirTreinadora(d);
      d.videos = d.videos || [];
      if (d.videos.some((x) => x.nome.trim().toLowerCase() === nome.trim().toLowerCase())) throw new Error('duplicate key value violates unique constraint "videos_nome_key"');
      d.videos.push({ id: novoId(), nome: nome.trim(), url: URL.createObjectURL(arquivo), caminho: 'demo', tamanho: arquivo.size, created_at: agora() });
      gravar(d);
    },
    async excluirVideo(v) {
      const d = ler(); exigirTreinadora(d);
      d.videos = (d.videos || []).filter((x) => x.id !== v.id);
      gravar(d);
    },

    async listarCheckins(alunoId) {
      const d = ler();
      return podeVer(d, alunoId) ? d.checkins.filter((c) => c.aluno_id === alunoId).sort((a, b) => b.dia.localeCompare(a.dia)) : [];
    },
    async fazerCheckin({ dia, treino, nota, intensidade, inicio, fim }) {
      const d = ler();
      const me = eu(d);
      if (d.checkins.some((c) => c.aluno_id === me.id && c.dia === dia)) throw new Error('duplicate key value violates unique constraint "checkins_aluno_id_dia_key"');
      d.checkins.push({ id: novoId(), aluno_id: me.id, dia, treino_id: treino ? treino.id : null, treino_nome: treino ? treino.nome : null, nota: nota || null,
        intensidade: intensidade || null, inicio: inicio || null, fim: fim || null, resolvido_em: null, resposta: null, respondido_em: null, created_at: agora() });
      gravar(d);
    },
    async listarFeedbacksTreino({ resolvidos = false } = {}) {
      const d = ler(); exigirTreinadora(d);
      return d.checkins.filter((c) => !!c.resolvido_em === resolvidos)
        .map((c) => ({ ...c, aluno: d.profiles.find((p) => p.id === c.aluno_id) || null }))
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')).slice(0, 200);
    },
    async contarFeedbacksPendentes() { const d = ler(); return d.checkins.filter((c) => !c.resolvido_em).length; },
    async resolverCheckins(ids, resolver = true) {
      const d = ler(); exigirTreinadora(d);
      d.checkins.forEach((c) => { if (ids.includes(c.id)) c.resolvido_em = resolver ? agora() : null; }); gravar(d);
    },
    async responderCheckin(id, texto) {
      const d = ler(); exigirTreinadora(d);
      const c = d.checkins.find((x) => x.id === id); Object.assign(c, { resposta: texto, respondido_em: agora(), resolvido_em: agora() }); gravar(d);
    },
    async excluirCheckin(id) {
      const d = ler();
      const c = d.checkins.find((x) => x.id === id);
      if (!c || !podeVer(d, c.aluno_id)) throw new Error('Você não tem permissão para fazer isso.');
      d.checkins = d.checkins.filter((x) => x.id !== id);
      gravar(d);
    },

    async listarFotos(alunoId) {
      const d = ler();
      return podeVer(d, alunoId) ? d.fotos.filter((f) => f.aluno_id === alunoId).sort((a, b) => a.dia.localeCompare(b.dia)) : [];
    },
    async enviarFotos(alunoId, dia, lista) {
      const d = ler();
      if (!podeVer(d, alunoId)) throw new Error('Você não tem permissão para fazer isso.');
      for (const { arquivo, angulo } of lista) {
        const blob = await reduzirFoto(arquivo, 700, 0.7);
        const caminho = `${alunoId}/${novoId()}.jpg`;
        d.arquivos[caminho] = await blobParaDataUrl(blob);
        d.fotos.push({ id: novoId(), aluno_id: alunoId, dia, angulo, caminho, created_at: agora() });
      }
      gravar(d);
    },
    async excluirFoto(foto) {
      const d = ler();
      if (!podeVer(d, foto.aluno_id)) throw new Error('Você não tem permissão para fazer isso.');
      delete d.arquivos[foto.caminho];
      d.fotos = d.fotos.filter((f) => f.id !== foto.id);
      gravar(d);
    },
    async urlsFotos(caminhos) {
      const d = ler(); const m = {};
      caminhos.forEach((c) => { m[c] = d.arquivos[c] || ''; });
      return m;
    },
    resetarDemo() { memoria = null; try { localStorage.removeItem(CHAVE); } catch { /* ignora */ } }
  };
}

// =====================================================================
// SUPABASE
// =====================================================================
function criarSupabase() {
  let sb = null;
  const ouvintes = new Set();
  const r = async (consulta) => {
    const { data, error } = await consulta;
    if (error) throw error;
    return data;
  };
  // o banco devolve no máximo 1000 linhas por vez: busca página por página
  const todas = async (consulta) => {
    const l = [];
    for (;;) {
      const p = await r(consulta().range(l.length, l.length + 999));
      l.push(...p);
      if (p.length < 1000) return l;
    }
  };
  // ---------- uso sem internet (academia com sinal ruim) ----------
  // Guarda no aparelho uma cópia do que é do próprio aluno e uma fila do que ele registrou sem sinal.
  const COPIA = 'kaisen-copia-', FILA = 'kaisen-fila', UID = 'kaisen-uid';
  let uid = null, enviando = false;
  const lerLS = (k, padrao = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch { return padrao; } };
  const gravarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const chavesLS = () => { try { return Object.keys(localStorage); } catch { return []; } };
  const semRede = (e) => !navigator.onLine || /Failed to fetch|NetworkError|Load failed|sem rede/i.test((e && e.message) || '') || (e && e.name === 'AuthRetryableFetchError');
  // Sinal ruim: com uma cópia no aparelho, espera no máximo 4 s; depois disso, usa a cópia direto por 20 s.
  let ruimAte = 0;
  const redeRuim = () => !navigator.onLine || Date.now() < ruimAte;
  window.addEventListener('online', () => { ruimAte = 0; });
  const comPrazo = (pedido) => { let t; return Promise.race([pedido, new Promise((_, erro) => { t = setTimeout(() => erro(new Error('sem rede')), 4000); })]).finally(() => clearTimeout(t)); };
  const comCopia = async (chave, fn, reduzir = (x) => x) => {
    const k = `${COPIA}${uid}-${chave}`, copia = lerLS(k);
    if (copia && redeRuim()) return copia.v;
    try {
      const pedido = fn();
      const v = await (copia ? comPrazo(pedido) : pedido);
      gravarLS(k, { v: reduzir(v) });
      return v;
    } catch (e) {
      if (copia && semRede(e)) { ruimAte = Date.now() + 20000; return copia.v; }
      throw e;
    }
  };
  const mudarCopia = (chave, fn) => { const k = `${COPIA}${uid}-${chave}`, c = lerLS(k); if (c && Array.isArray(c.v)) gravarLS(k, { v: fn(c.v) }); };
  const fila = () => lerLS(FILA, []);
  const mudouFila = () => window.dispatchEvent(new Event('kaisen-fila'));
  const guardarFila = (l) => { const ok = gravarLS(FILA, l); mudouFila(); return ok; };
  const tirarDaFila = (tipo, chave) => { const l = fila(), n = l.filter((x) => !(x.uid === uid && x.tipo === tipo && x.chave === chave)); if (n.length !== l.length) guardarFila(n); };
  const enfileirar = (tipo, chave, d) => {
    if (!guardarFila([...fila().filter((x) => !(x.uid === uid && x.tipo === tipo && x.chave === chave)), { uid, tipo, chave, d }])) throw new Error('Sem internet e sem espaço no celular para guardar. Tente de novo com sinal.');
  };
  const daFila = (tipo) => fila().filter((x) => x.uid === uid && x.tipo === tipo);
  const gravarCarga = async (d) => {
    if (d.apagar) { await r(sb.from('cargas').delete().eq('aluno_id', d.aluno_id).eq('dia', d.dia).eq('chave', d.chave)); return null; }
    return r(sb.from('cargas').upsert(d, { onConflict: 'aluno_id,dia,chave' }).select().single());
  };
  const gravarCheckin = async (d) => {
    const novo = await r(sb.from('checkins').insert(d).select().single());
    avisar(null, { checkin_id: novo.id }).catch(() => {}); // se o aviso falhar, o check-in continua salvo
    return novo;
  };
  const ordemCarga = (a, b) => a.dia.localeCompare(b.dia);
  const avisar = async (acao, corpo = {}) => {
    const { data } = await sb.auth.getSession();
    const resp = await fetch(String(CFG.supabaseUrl).replace(/\/$/, '') + '/functions/v1/notificar', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify(acao ? { acao, ...corpo } : corpo)
    });
    return resp.ok ? resp.json() : { enviados: 0 };
  };
  const SELECT_TREINO = '*, itens:treino_itens(*), rotina:rotinas(id, nome, inicio, fim, arquivada, excluida_em)';

  return {
    modo: 'supabase',
    erroEntrada: null,
    async iniciar() {
      // volta do Google com problema: o motivo vem no endereço (depois de # ou de ?)
      const volta = [location.hash.slice(1), location.search.slice(1)].map((t) => new URLSearchParams(t)).find((p) => p.get('error'));
      if (volta) {
        this.erroEntrada = Object.assign(new Error(volta.get('error_description') || volta.get('error')), { code: volta.get('error_code') || volta.get('error') });
        history.replaceState(null, '', location.pathname);
      }
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      sb = createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      sb.auth.onAuthStateChange((evento) => ouvintes.forEach((cb) => cb(evento)));
    },
    aoMudar(cb) { ouvintes.add(cb); },
    async usuario() {
      if (navigator.onLine) {
        const { data, error } = await sb.auth.getSession();
        if (data.session) { uid = data.session.user.id; gravarLS(UID, uid); return data.session.user; }
        if (!error || !semRede(error)) return null;
      }
      // sem internet: continua com quem já estava conectado neste aparelho
      const guardado = lerLS(UID);
      if (!guardado || !chavesLS().some((k) => /^sb-.*-auth-token$/.test(k))) return null;
      uid = guardado;
      return { id: uid };
    },
    avisar,
    pendentes() { return fila().filter((x) => x.uid === uid).length; },
    async enviarPendentes() {
      if (enviando || !uid || !navigator.onLine) return;
      enviando = true;
      try {
        for (const x of fila().filter((y) => y.uid === uid)) {
          const enviar = (d) => (x.tipo === 'carga' ? gravarCarga(d) : gravarCheckin(d));
          try {
            await enviar(x.d);
          } catch (e) {
            if (semRede(e)) return;
            if (e.code === '23503' && x.d.treino_id) { try { await enviar({ ...x.d, treino_id: null }); } catch (e2) { if (semRede(e2)) return; console.error(e2); } }
            else if (e.code !== '23505') { // repetido = já estava salvo
              console.error('não enviado', e);
              const n = (x.tentativas || 0) + 1;
              if (n < 5) { guardarFila(fila().map((y) => (y.uid === x.uid && y.tipo === x.tipo && y.chave === x.chave ? { ...y, tentativas: n } : y))); continue; }
            }
          }
          // só tira da fila se não mudou enquanto era enviado
          guardarFila(fila().filter((y) => !(y.uid === x.uid && y.tipo === x.tipo && y.chave === x.chave && JSON.stringify(y.d) === JSON.stringify(x.d))));
        }
      } finally { enviando = false; }
    },
    async entrar(email, senha) { await r(sb.auth.signInWithPassword({ email: email.trim(), password: senha })); },
    // O botão só aparece quando o Google está ligado no servidor
    async googleAtivo() {
      try {
        const resp = await fetch(String(CFG.supabaseUrl).replace(/\/$/, '') + '/auth/v1/settings', { headers: { apikey: CFG.supabaseAnonKey } });
        return !!(await resp.json()).external.google;
      } catch (e) { return false; }
    },
    // Serve para entrar e para criar conta. Mesmo e-mail = mesma conta (o Supabase junta sozinho).
    async entrarComGoogle() {
      await r(sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }));
    },
    async temAcesso() { return comCopia('acesso', () => r(sb.rpc('tem_acesso'))); },
    async meuPlano() { return comCopia('plano', async () => (await r(sb.rpc('meu_plano')))[0] || null); },
    async rotinasAtuais() { return todas(() => sb.from('rotinas').select('aluno_id, nome, fim').eq('arquivada', false).is('excluida_em', null).order('id')); },
    async listarConvites() { return r(sb.from('convites').select('ficha_id, expira_em, aberto_em, created_at')); },
    // troca o convite de 7 dias pelo código que o login aceita
    async abrirConvite(token) {
      if (!token.startsWith('k_')) return token;
      const resp = await fetch(String(CFG.supabaseUrl).replace(/\/$/, '') + '/functions/v1/criar-acesso', {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}` }, body: JSON.stringify({ abrir: token }) });
      const j = await resp.json().catch(() => ({}));
      if (!resp.ok || !j.token) throw new Error(j.erro || 'Não foi possível abrir o convite. Tente de novo.');
      return j.token;
    },
    async listarMedidas(alunoId) { const f = () => todas(() => sb.from('medidas').select('*').eq('aluno_id', alunoId).order('dia')); return alunoId === uid ? comCopia('medidas', f) : f(); },
    async salvarMedida(m) { await r(sb.from('medidas').upsert(m, { onConflict: 'aluno_id,dia' })); },
    async excluirMedida(id) { await r(sb.from('medidas').delete().eq('id', id)); },
    async listarPlanosAlimentares(alunoId) { const f = () => r(sb.from('planos_alimentares').select('*').eq('aluno_id', alunoId).order('created_at', { ascending: false })); return alunoId === uid ? comCopia('alimentar', f) : f(); },
    async enviarPlanoAlimentar(alunoId, nome, arquivo) {
      const caminho = `${alunoId}/${novoId()}.pdf`;
      await r(sb.storage.from('planos').upload(caminho, arquivo, { contentType: 'application/pdf' }));
      try { await r(sb.from('planos_alimentares').insert({ aluno_id: alunoId, nome, caminho, tamanho: arquivo.size })); }
      catch (e) { await sb.storage.from('planos').remove([caminho]); throw e; }
    },
    async excluirPlanoAlimentar(x) { await r(sb.storage.from('planos').remove([x.caminho])); await r(sb.from('planos_alimentares').delete().eq('id', x.id)); },
    async urlPlanoAlimentar(x) { return (await r(sb.storage.from('planos').createSignedUrl(x.caminho, 3600))).signedUrl; },
    async listarModelos() { return r(sb.from('modelos_rotina').select('*').order('nome')); },
    async salvarModelo(m) { await r(sb.from('modelos_rotina').insert(m)); },
    async excluirModelo(id) { await r(sb.from('modelos_rotina').delete().eq('id', id)); },
    async ligarConta(fichaId, perfilId) { await r(sb.rpc('ligar_conta', { p_ficha: fichaId, p_perfil: perfilId })); },
    async recusarConta(perfilId) { await r(sb.rpc('recusar_conta', { p_perfil: perfilId })); },
    async sair() {
      await this.enviarPendentes().catch(() => {});
      await sb.auth.signOut();
      // as cópias saem do aparelho; o que ainda não foi enviado fica guardado para esta mesma conta
      chavesLS().filter((k) => k.startsWith(COPIA) || k === UID || k.startsWith('kaisen-feitos-') || /^sb-.*-auth-token$/.test(k)).forEach((k) => { try { localStorage.removeItem(k); } catch { /* ok */ } });
      uid = null;
    },
    async recuperar(email) { await r(sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + location.pathname })); },
    async novaSenha(senha) { await r(sb.auth.updateUser({ password: senha })); },

    async meuPerfil() {
      const u = await this.usuario();
      return u ? comCopia('perfil', () => r(sb.from('profiles').select('*').eq('id', u.id).maybeSingle())) : null;
    },
    async perfil(id) { return r(sb.from('profiles').select('*').eq('id', id).maybeSingle()); },
    async atualizarPerfil(id, campos) {
      const ok = {};
      ['nome', 'nome_social', 'pronomes', 'telefone'].forEach((k) => { if (k in campos) ok[k] = campos[k] || (k === 'nome' ? '' : null); });
      await r(sb.from('profiles').update(ok).eq('id', id));
    },
    async listarAlunos() { return r(sb.from('profiles').select('*').eq('papel', 'aluno')); },
    async salvarInscricaoPush(sub) {
      const j = sub.toJSON();
      const { data: { user } } = await sb.auth.getUser();
      await r(sb.from('push_inscricoes').upsert({ user_id: user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' }));
    },
    async tokenAcesso() { const { data } = await sb.auth.getSession(); return data.session ? data.session.access_token : ''; },
    // ---------- gestão de alunos ----------
    async listarFichas() { return todas(() => sb.from('alunos').select('*').order('id')); },
    async salvarFicha(f) {
      const campos = camposFicha(f);
      if (f.id) return r(sb.from('alunos').update(campos).eq('id', f.id).select().single());
      return r(sb.from('alunos').insert({ ...campos, ...(f.perfil_id ? { perfil_id: f.perfil_id } : {}) }).select().single());
    },
    async definirDupla(id, parceiro, pagante) { await r(sb.rpc('definir_dupla', { p_aluno: id, p_parceiro: parceiro || null, p_pagante: pagante || null })); },
    async excluirFicha(id) { await r(sb.from('alunos').delete().eq('id', id)); },
    async resumoMfit(fichaId) {
      const { data, error } = await sb.from('alunos_mfit').select('n_rotinas,n_feitos,ultimo_treino,aplicado_em').eq('ficha_id', fichaId).maybeSingle();
      return error ? null : data; // sem a tabela (ainda não ativada) a ficha abre normalmente
    },
    async listarPagamentos(alunoId) {
      const l = await todas(() => { const q = sb.from('pagamentos').select('*').order('dia', { ascending: false }).order('id'); return alunoId ? q.eq('aluno_id', alunoId) : q; });
      return l;
    },
    async registrarPagamento({ aluno_id, dia, valor, forma, observacao, proximo }) {
      await r(sb.rpc('registrar_pagamento', { p_aluno: aluno_id, p_dia: dia, p_valor: valor, p_forma: forma || null, p_observacao: observacao || null, p_proximo: proximo || null }));
    },
    async excluirPagamento(id) { await r(sb.rpc('excluir_pagamento', { p_id: id })); },
    async obterMetas() { return (await r(sb.from('gestao_config').select('meta_receita, meta_hora').eq('id', 1).maybeSingle())) || {}; },
    async salvarMetas(m) { await r(sb.from('gestao_config').update(m).eq('id', 1)); },
    async checkinsDesde(dia) { return todas(() => sb.from('checkins').select('aluno_id, dia').gte('dia', dia).order('id')); },
    async criarAcesso(alunoId, trocarPor) {
      const resp = await fetch(String(CFG.supabaseUrl).replace(/\/$/, '') + '/functions/v1/criar-acesso', {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${await this.tokenAcesso()}` },
        body: JSON.stringify({ aluno_id: alunoId, trocar_por: trocarPor, convite: true })
      });
      const j = await resp.json().catch(() => ({}));
      if (!resp.ok || !(j.token || trocarPor)) throw new Error(j.erro || 'A criação de acessos ainda não foi ativada no Supabase.');
      return j;
    },
    async entrarComConvite(token) { await r(sb.auth.verifyOtp({ token_hash: token, type: 'recovery' })); },
    async resumoAlunos() {
      const [cks, ans] = await Promise.all([
        r(sb.rpc('ultimos_checkins')),
        todas(() => sb.from('anamneses').select('aluno_id').order('aluno_id'))
      ]);
      const res = {};
      (cks || []).forEach((c) => { if (!res[c.aluno_id]) res[c.aluno_id] = { ultimoCheckin: c.dia, temAnamnese: false }; });
      (ans || []).forEach((a) => { res[a.aluno_id] = res[a.aluno_id] || { ultimoCheckin: null }; res[a.aluno_id].temAnamnese = true; });
      return res;
    },

    // só diz se foi respondida: as respostas (saúde) nunca ficam guardadas no aparelho
    async situacaoAnamnese(alunoId) { return comCopia('anamnese', () => r(sb.from('anamneses').select('pedir_refazer').eq('aluno_id', alunoId).maybeSingle())); },
    async obterAnamnese(alunoId) { return r(sb.from('anamneses').select('*').eq('aluno_id', alunoId).maybeSingle()); },
    async salvarAnamnese(alunoId, respostas, consentimento) {
      await r(sb.from('anamneses').upsert({ aluno_id: alunoId, respostas, consentimento, pedir_refazer: false, updated_at: agora() }));
    },
    async pedirRefazerAnamnese(alunoId) {
      await r(sb.from('anamneses').update({ pedir_refazer: true }).eq('aluno_id', alunoId));
    },

    async listarTreinos(alunoId) {
      const f = async () => (await r(sb.from('treinos').select(SELECT_TREINO).eq('aluno_id', alunoId).order('ordem').order('created_at')) || []).map(ordenarItens);
      return alunoId === uid ? comCopia('treinos', f, (l) => l.filter(treinoAtual)) : f();
    },
    async obterTreino(id) {
      const guardado = ((lerLS(`${COPIA}${uid}-treinos`) || {}).v || []).find((t) => t.id === id);
      if (guardado && redeRuim()) return guardado;
      try {
        const pedido = r(sb.from('treinos').select(SELECT_TREINO).eq('id', id).maybeSingle());
        const t = await (guardado ? comPrazo(pedido) : pedido);
        return t ? ordenarItens(t) : null;
      } catch (e) { if (guardado && semRede(e)) { ruimAte = Date.now() + 20000; return guardado; } throw e; }
    },
    async salvarTreino(treino, itens) {
      // tudo numa operação só no banco: se falhar no meio, o treino antigo continua inteiro
      return r(sb.rpc('salvar_treino', { p_treino: { id: treino.id || null, aluno_id: treino.aluno_id, rotina_id: treino.rotina_id || null, nome: treino.nome, observacoes: treino.observacoes || null },
        p_itens: itens.map((i) => ({ exercicio: i.exercicio, video_url: i.video_url, series: i.series, repeticoes: i.repeticoes, carga: i.carga, descanso: i.descanso,
          observacao: i.observacao, blocos: i.blocos || [], alternativos: i.alternativos || [] })) }));
    },
    async arquivarTreino(id, arquivado) { await r(sb.from('treinos').update({ arquivado }).eq('id', id)); },
    async excluirTreino(id) { await r(sb.from('treinos').delete().eq('id', id)); },
    async exerciciosConhecidos() {
      const l = await todas(() => sb.from('treino_itens').select('exercicio, video_url').order('id'));
      const m = new Map();
      (l || []).forEach((i) => { const k = i.exercicio.trim().toLowerCase(); if (!m.has(k) || (i.video_url && !m.get(k).video_url)) m.set(k, i); });
      return [...m.values()].sort((a, b) => a.exercicio.localeCompare(b.exercicio));
    },

    async listarAerobicos(alunoId) {
      const f = () => r(sb.from('aerobicos').select('*').eq('aluno_id', alunoId).order('ordem').order('created_at'));
      return alunoId === uid ? comCopia('aerobicos', f) : f();
    },
    async salvarAerobico(a) {
      const campos = { modalidade: a.modalidade, duracao: a.duracao || null, intensidade: a.intensidade || null, frequencia: a.frequencia || null,
        momento: a.momento || null, observacao: a.observacao || null, ativo: a.ativo !== false };
      if (a.id) await r(sb.from('aerobicos').update(campos).eq('id', a.id));
      else {
        const { count } = await sb.from('aerobicos').select('id', { count: 'exact', head: true }).eq('aluno_id', a.aluno_id);
        await r(sb.from('aerobicos').insert({ aluno_id: a.aluno_id, ...campos, ordem: count || 0 }));
      }
    },
    async excluirAerobico(id) { await r(sb.from('aerobicos').delete().eq('id', id)); },
    async moverTreino(id, rotinaId) { await r(sb.from('treinos').update({ rotina_id: rotinaId }).eq('id', id)); },
    async listarRotinas(alunoId) {
      const l = await r(sb.from('rotinas').select('*, treinos(count)').eq('aluno_id', alunoId)
        .order('inicio', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }));
      return (l || []).map((x) => ({ ...x, qtd: (x.treinos && x.treinos[0] && x.treinos[0].count) || 0 }));
    },
    async obterRotina(id) {
      return r(sb.from('rotinas').select('*').eq('id', id).maybeSingle());
    },
    async salvarRotina(rot) {
      const campos = { nome: rot.nome, inicio: rot.inicio || null, fim: rot.fim || null, objetivo: rot.objetivo || null, nivel: rot.nivel || null };
      if (rot.id) return r(sb.from('rotinas').update(campos).eq('id', rot.id).select().single());
      return r(sb.from('rotinas').insert({ aluno_id: rot.aluno_id, ...campos }).select().single());
    },
    async marcarRotina(id, campos) { await r(sb.from('rotinas').update(campos).eq('id', id)); },
    async apagarRotina(id) { await r(sb.from('rotinas').delete().eq('id', id)); },
    async listarCargas(alunoId) {
      const f = () => todas(() => sb.from('cargas').select('*').eq('aluno_id', alunoId).order('dia').order('id'));
      if (alunoId !== uid) return f();
      const l = await comCopia('cargas', f, (x) => x.slice(-400));
      const pend = daFila('carga').map((x) => x.d);
      if (!pend.length) return l;
      return [...l.filter((c) => !pend.some((p) => p.dia === c.dia && p.chave === c.chave)), ...pend.filter((p) => !p.apagar)].sort(ordemCarga);
    },
    async registrarCarga(r0) {
      if (!uid) await this.usuario();
      const chave = r0.exercicio.trim().toLowerCase();
      const res = r0.series ? resumoSeries(r0.series) : (r0.carga === null || r0.carga === '' || Number.isNaN(r0.carga) ? null : { carga: r0.carga, reps: r0.reps || null, series: null });
      const base = { aluno_id: uid, dia: r0.dia, chave };
      const d = res ? { ...base, treino_id: r0.treino_id || null, exercicio: r0.exercicio.trim(), ...res } : { ...base, apagar: true };
      const k = `${r0.dia}|${chave}`;
      try {
        if (!navigator.onLine) throw new Error('sem rede');
        const salvo = await gravarCarga(d);
        tirarDaFila('carga', k);
        mudarCopia('cargas', (l) => [...l.filter((c) => !(c.dia === d.dia && c.chave === chave)), ...(salvo ? [salvo] : [])].sort(ordemCarga));
        return salvo;
      } catch (e) {
        if (!semRede(e)) throw e;
        enfileirar('carga', k, d);
        return res ? { ...d, pendente: true } : null;
      }
    },
    async listarFeedbacks(alunoId) {
      return r(sb.from('feedbacks').select('*').eq('aluno_id', alunoId).order('created_at', { ascending: false }));
    },
    async salvarFeedback(f) {
      const campos = { inicio: f.inicio, fim: f.fim, rotina_id: f.rotina_id || null, texto: f.texto || '', enviado_em: f.enviado_em || null };
      if (f.id) return r(sb.from('feedbacks').update(campos).eq('id', f.id).select().single());
      return r(sb.from('feedbacks').insert({ aluno_id: f.aluno_id, ...campos }).select().single());
    },
    async listarExercicios() {
      return r(sb.from('exercicios').select('*').order('nome'));
    },
    async salvarExercicio(ex, arquivo) {
      const campos = { nome: ex.nome.trim(), grupos: ex.grupos || [], equipamento: ex.equipamento || null, marcacoes: ex.marcacoes || [],
        instrucoes: ex.instrucoes || null, serie_padrao: ex.serie_padrao || null, video_url: ex.video_url || null };
      let novoCaminho = null;
      if (arquivo) {
        const ext = ((arquivo.name || '').match(/\.([a-z0-9]{2,4})$/i) || [, 'mp4'])[1].toLowerCase();
        novoCaminho = `${novoId()}.${ext}`;
        await r(sb.storage.from('videos').upload(novoCaminho, arquivo, { contentType: arquivo.type || 'video/mp4', cacheControl: '31536000' }));
        Object.assign(campos, { video_url: sb.storage.from('videos').getPublicUrl(novoCaminho).data.publicUrl, video_caminho: novoCaminho, video_tamanho: arquivo.size });
      } else if (campos.video_url !== (ex.video_url_original ?? campos.video_url)) {
        Object.assign(campos, { video_caminho: null, video_tamanho: 0 });
      }
      try {
        const salvo = ex.id ? await r(sb.from('exercicios').update(campos).eq('id', ex.id).select().single())
          : await r(sb.from('exercicios').insert(campos).select().single());
        // vídeo antigo enviado do celular que foi trocado: apaga o arquivo
        if (ex.video_caminho && (novoCaminho || campos.video_caminho === null)) await sb.storage.from('videos').remove([ex.video_caminho]);
        return salvo;
      } catch (e) {
        if (novoCaminho) await sb.storage.from('videos').remove([novoCaminho]);
        throw e;
      }
    },
    async excluirExercicio(ex) {
      if (ex.video_caminho) await sb.storage.from('videos').remove([ex.video_caminho]);
      await r(sb.from('exercicios').delete().eq('id', ex.id));
    },
    async listarVideos() {
      return r(sb.from('videos').select('*').order('nome'));
    },
    async salvarVideo(v) {
      if (v.id) await r(sb.from('videos').update({ nome: v.nome.trim(), url: v.url }).eq('id', v.id));
      else await r(sb.from('videos').insert({ nome: v.nome.trim(), url: v.url }));
    },
    async enviarVideo(nome, arquivo) {
      const ext = ((arquivo.name || '').match(/\.([a-z0-9]{2,4})$/i) || [, 'mp4'])[1].toLowerCase();
      const caminho = `${novoId()}.${ext}`;
      await r(sb.storage.from('videos').upload(caminho, arquivo, { contentType: arquivo.type || 'video/mp4', cacheControl: '31536000' }));
      const url = sb.storage.from('videos').getPublicUrl(caminho).data.publicUrl;
      try {
        await r(sb.from('videos').insert({ nome: nome.trim(), url, caminho, tamanho: arquivo.size }));
      } catch (e) {
        await sb.storage.from('videos').remove([caminho]);
        throw e;
      }
    },
    async excluirVideo(v) {
      if (v.caminho) await sb.storage.from('videos').remove([v.caminho]);
      await r(sb.from('videos').delete().eq('id', v.id));
    },

    async listarCheckins(alunoId) {
      const f = () => todas(() => sb.from('checkins').select('*').eq('aluno_id', alunoId).order('dia', { ascending: false }).order('id'));
      if (alunoId !== uid) return f();
      const l = await comCopia('checkins', f, (x) => x.slice(0, 400));
      const pend = daFila('checkin').map((x) => ({ ...x.d, id: `fila-${x.chave}`, pendente: true })).filter((p) => !l.some((c) => c.dia === p.dia));
      return pend.length ? [...pend, ...l].sort((a, b) => b.dia.localeCompare(a.dia)) : l;
    },
    async fazerCheckin({ dia, treino, nota, intensidade, inicio, fim }) {
      if (!uid) await this.usuario();
      const d = { aluno_id: uid, dia, treino_id: treino ? treino.id : null, treino_nome: treino ? treino.nome : null, nota: nota || null,
        intensidade: intensidade || null, inicio: inicio || null, fim: fim || null };
      try {
        if (!navigator.onLine) throw new Error('sem rede');
        const novo = await gravarCheckin(d);
        mudarCopia('checkins', (l) => [novo, ...l].sort((a, b) => b.dia.localeCompare(a.dia)));
        return novo;
      } catch (e) {
        if (!semRede(e)) throw e;
        enfileirar('checkin', dia, d);
        return { ...d, pendente: true };
      }
    },
    async excluirCheckin(id) {
      if (String(id).startsWith('fila-')) return tirarDaFila('checkin', id.slice(5));
      await r(sb.from('checkins').delete().eq('id', id));
      mudarCopia('checkins', (l) => l.filter((c) => c.id !== id));
    },
    async listarFeedbacksTreino({ resolvidos = false } = {}) {
      let q = sb.from('checkins').select('*, aluno:profiles(id, nome, nome_social, email)');
      q = resolvidos ? q.not('resolvido_em', 'is', null) : q.is('resolvido_em', null);
      return r(q.order('created_at', { ascending: false }).limit(200));
    },
    async contarFeedbacksPendentes() {
      const { count, error } = await sb.from('checkins').select('id', { count: 'exact', head: true }).is('resolvido_em', null);
      if (error) throw error; return count || 0;
    },
    async resolverCheckins(ids, resolver = true) {
      if (!ids.length) return;
      await r(sb.from('checkins').update({ resolvido_em: resolver ? new Date().toISOString() : null }).in('id', ids));
    },
    async responderCheckin(id, texto) {
      const agora = new Date().toISOString();
      await r(sb.from('checkins').update({ resposta: texto, respondido_em: agora, resolvido_em: agora }).eq('id', id));
    },

    async listarFotos(alunoId) {
      return r(sb.from('fotos').select('*').eq('aluno_id', alunoId).order('dia').order('created_at'));
    },
    async enviarFotos(alunoId, dia, lista) {
      for (const { arquivo, angulo } of lista) {
        const blob = await reduzirFoto(arquivo, 2000, 0.85);
        const caminho = `${alunoId}/${novoId()}.jpg`;
        await r(sb.storage.from('fotos').upload(caminho, blob, { contentType: 'image/jpeg' }));
        await r(sb.from('fotos').insert({ aluno_id: alunoId, dia, angulo, caminho }));
      }
    },
    async excluirFoto(foto) {
      await sb.storage.from('fotos').remove([foto.caminho]);
      await r(sb.from('fotos').delete().eq('id', foto.id));
    },
    async urlsFotos(caminhos) {
      if (!caminhos.length) return {};
      const l = await r(sb.storage.from('fotos').createSignedUrls(caminhos, 3600));
      const m = {};
      (l || []).forEach((x) => { if (x.path && x.signedUrl) m[x.path] = x.signedUrl; });
      return m;
    }
  };
}

export const dados = MODO_DEMO ? criarDemo() : criarSupabase();

// Linhas de séries de um exercício (ex.: 1x20 aquecimento + 3x8-10 força).
// Exercícios antigos, sem linhas, viram uma linha só com os campos de sempre.
// Resume as séries anotadas: a carga principal é a maior das séries de trabalho (usada na Evolução)
export function resumoSeries(series) {
  const ok = (series || []).filter((x) => x && x.carga !== null && x.carga !== '' && !Number.isNaN(Number(x.carga)));
  if (!ok.length) return null;
  const trab = ok.filter((x) => !x.aquec);
  const base = trab.length ? trab : ok;
  const top = base.reduce((m, x) => (Number(x.carga) > Number(m.carga) ? x : m), base[0]);
  return { carga: Number(top.carga), reps: top.reps || null, series: (series || []).map(({ rot, aquec, carga, reps }) => ({ rot, aquec: !!aquec, carga: carga === null || carga === '' ? null : Number(carga), reps: reps || '' })) };
}

export function blocosDe(it) {
  if (Array.isArray(it.blocos) && it.blocos.length) return it.blocos;
  return [{ tipo: '', series: it.series || '', repeticoes: it.repeticoes || '', carga: it.carga || '', descanso: it.descanso || '' }];
}

// Copia uma rotina inteira (com treinos e exercícios) para o mesmo aluno ou para outro.
export async function duplicarRotina(api, rotinaId, destino) {
  const origem = await api.obterRotina(rotinaId);
  const treinos = (await api.listarTreinos(origem.aluno_id)).filter((t) => t.rotina_id === rotinaId);
  const nova = await api.salvarRotina({ aluno_id: destino.aluno_id, nome: destino.nome, inicio: destino.inicio, fim: destino.fim,
    objetivo: destino.objetivo ?? origem.objetivo, nivel: destino.nivel ?? origem.nivel });
  for (const t of treinos) {
    await api.salvarTreino({ aluno_id: destino.aluno_id, rotina_id: nova.id, nome: t.nome, observacoes: t.observacoes },
      t.itens.map(({ id, treino_id, ...i }) => i));
  }
  return nova;
}

// O treino está valendo para o aluno agora? (não arquivado e rotina atual)
export function treinoAtual(t) {
  if (t.arquivado) return false;
  const r = t.rotina;
  return !r || (!r.arquivada && !r.excluida_em);
}
