// Gestão de alunos (só a treinadora): lista, ficha, pagamentos, saídas e painel.
import { dados, hojeISO, traduzirErro } from './dados.js?v=28';
import { h, limpar, icone, aviso, confirmar, acao, campo, dataBR, nomeExibicao, vazio, formulario, menuPontos, semAcento } from './ui.js?v=28';
import {
  MESES_PLANO, NOMES_MES, REGRAS, diasEntre, somarDias, somarMeses, ativo, passagens, valorMensal, valorHora, mesesDeCasa,
  vencimentoSugerido, proximoDepoisDePagar, calcular, alertas, permuta
} from './metricas.js?v=28';

const OBJETIVOS = ['Emagrecimento', 'Hipertrofia', 'Força', 'Saúde e mobilidade', 'Performance esportiva', 'Reabilitação', 'Outro'];
const CANAIS = ['Indicação', 'Instagram', 'Academia', 'Google', 'Site', 'Profissional de saúde', 'Outro'];
const MOTIVOS = ['Preço', 'Conflito de horário', 'Mudou de cidade', 'Perdeu a motivação', 'Lesão ou saúde', 'Atingiu o objetivo', 'Trocou de personal', 'Motivos financeiros', 'Outro'];
const FORMAS = ['Pix', 'Cartão', 'Transferência', 'Dinheiro', 'Outro'];
const PLANOS = [['mensal', 'Mensal'], ['bimestral', 'Bimestral'], ['trimestral', 'Trimestral'], ['semestral', 'Semestral'], ['permuta', 'Permuta (não paga)']];
const NOME_PLANO = Object.fromEntries(PLANOS);
const NOME_MOD = { presencial: 'Presencial', online: 'Online' };

const num = (n, casas = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const reais = (n) => (n === null || n === undefined ? '—' : `R$ ${num(n, Math.abs(n - Math.round(n)) > 0.004 ? 2 : 0)}`);
const cheio = (n) => (n === null ? '—' : `R$ ${num(n)}`); // painel: sem centavos
const pct = (n) => (n === null ? '—' : `${num(n * 100, n && n < 0.1 ? 1 : 0)}%`);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const tempo = (m) => (m < 1 ? 'menos de 1 mês' : m < 24 ? plural(Math.floor(m), 'mês', 'meses') : `${num(m / 12, 1)} anos`);
// aceita "1440", "1.440", "1.440,50" e "1440.50"
function lerValor(t) {
  let s = String(t || '').replace(/[^\d.,]/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}
const valorCampo = (v) => (v === null || v === undefined ? '' : num(v, Number(v) % 1 ? 2 : 0));

function linkWhats(a, texto) {
  let d = String(a.telefone || '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length < 10) return null;
  if (d.length <= 11) d = '55' + d;
  return `https://wa.me/${d}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}
function botaoWhats(a, texto, rotulo) {
  const url = linkWhats(a, texto);
  return url ? h('a', { class: rotulo ? 'btn secundario pequeno' : 'btn-icone', href: url, target: '_blank', rel: 'noopener', 'aria-label': `WhatsApp de ${a.exibir}`, title: 'WhatsApp' },
    icone('chat', 18), rotulo ? ` ${rotulo}` : null) : null;
}

const opcoes = (lista, atual, vazioTxt = 'Selecione…') => {
  const l = atual && !lista.includes(atual) ? [atual, ...lista] : lista;
  return [h('option', { value: '' }, vazioTxt), l.map((o) => h('option', { value: o, selected: o === atual }, o))];
};
function segmento(ops, atual, aoMudar, rotulo) {
  let v = atual;
  const caixa = h('div', { class: 'ges-seg', role: 'group', 'aria-label': rotulo });
  const desenhar = () => limpar(caixa, ops.map(([k, r]) => h('button', { type: 'button', class: v === k ? 'ativo' : '', 'aria-pressed': v === k ? 'true' : 'false',
    onclick: () => { v = k; desenhar(); if (aoMudar) aoMudar(v); } }, r)));
  desenhar();
  return { el: caixa, get valor() { return v; } };
}

// ---------------------------------------------------------------------
// Gráficos (HTML simples, com toque/mouse/teclado e tabela)
// ---------------------------------------------------------------------
const COR = { presencial: '#338ced', online: '#e76624', entradas: '#00a888', saidas: '#d28e05' };

function tetoBonito(m) {
  if (m <= 4) return 4;
  if (m <= 10) return m <= 6 ? 6 : 10;
  const b = 10 ** Math.floor(Math.log10(m));
  return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map((x) => x * b).find((x) => x >= m);
}
function tabela(cabecalho, linhas) {
  return h('details', { class: 'graf-tabela' }, h('summary', null, 'Ver em tabela'),
    h('div', { class: 'graf-rolar' }, h('table', null, h('thead', null, h('tr', null, cabecalho.map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', null, linhas.map((l) => h('tr', null, l.map((c, i) => (i ? h('td', null, c) : h('th', { scope: 'row' }, c)))))))));
}
function cartaoGrafico(titulo, sub, ...corpo) {
  return h('section', { class: 'cartao graf' }, h('h3', null, titulo), sub ? h('p', { class: 'graf-sub' }, sub) : null, corpo);
}
// series: [{ nome, cor, valores }]
function colunas({ rotulos, longos = rotulos, series, empilhado = false, fmt = (v) => num(v), eixo = fmt, ref = null }) {
  const totais = rotulos.map((_, i) => (empilhado ? series.reduce((t, s) => t + s.valores[i], 0) : Math.max(...series.map((s) => s.valores[i]))));
  const teto = tetoBonito(Math.max(...totais, ref ? ref.valor : 0));
  const dica = h('div', { class: 'graf-dica', hidden: true });
  const cols = h('div', { class: 'graf-cols' });
  const esconder = () => { dica.hidden = true; };
  rotulos.forEach((_, i) => {
    const txt = series.map((s) => `${s.nome}: ${fmt(s.valores[i])}`);
    const mostrar = () => {
      limpar(dica, h('strong', null, longos[i]), series.map((s) => h('span', null, h('i', { style: { background: s.cor } }), `${s.nome} `, h('b', null, fmt(s.valores[i])))),
        empilhado && series.length > 1 ? h('span', null, 'Total ', h('b', null, fmt(totais[i]))) : null,
        ref ? h('span', null, `${ref.nome} `, h('b', null, fmt(ref.valor))) : null);
      dica.hidden = false;
      const x = (i + 0.5) / rotulos.length * 100;
      Object.assign(dica.style, x < 50 ? { left: `${x}%`, right: 'auto' } : { left: 'auto', right: `${100 - x}%` });
    };
    const barras = (empilhado ? series.slice().reverse() : series).filter((s) => !empilhado || s.valores[i] > 0)
      .map((s) => h('span', { class: 'graf-barra', style: { height: `${s.valores[i] / teto * 100}%`, background: s.cor } }));
    cols.append(h('div', { class: 'graf-col' + (empilhado ? ' pilha' : ''), tabindex: 0, role: 'img', 'aria-label': `${longos[i]}. ${txt.join('. ')}`,
      onmouseenter: mostrar, onmouseleave: esconder, onfocus: mostrar, onblur: esconder, onclick: mostrar }, barras));
  });
  return [
    series.length > 1 || ref ? h('div', { class: 'graf-legenda' }, series.map((s) => h('span', null, h('i', { style: { background: s.cor } }), s.nome)), ref ? h('span', null, h('i', { class: 'tracejado' }), `${ref.nome} ${fmt(ref.valor)}`) : null) : null,
    h('div', { class: 'graf-quadro' },
      h('div', { class: 'graf-eixo', 'aria-hidden': 'true' }, [1, 0.5, 0].map((f) => h('span', null, eixo(teto * f)))),
      h('div', { class: 'graf-area' }, [0, 50, 100].map((t) => h('div', { class: 'graf-linha', style: { top: `${t}%` } })), cols,
        ref ? h('div', { class: 'graf-ref', style: { bottom: `${ref.valor / teto * 100}%` } }) : null, dica)),
    h('div', { class: 'graf-rotulos', 'aria-hidden': 'true' }, rotulos.map((r) => h('span', null, r))),
    tabela(['Mês', ...series.map((s) => s.nome), ...(empilhado ? ['Total'] : [])], rotulos.map((_, i) => [longos[i], ...series.map((s) => fmt(s.valores[i])), ...(empilhado ? [fmt(totais[i])] : [])]))
  ];
}
// itens: [{ nome, n, detalhe }] — o valor fica na ponta da barra
function barras(itens, cor) {
  const max = Math.max(1, ...itens.map((i) => i.n)), total = itens.reduce((t, i) => t + i.n, 0);
  return h('div', { class: 'graf-barras' }, itens.map((i) => h('div', { class: 'graf-item', title: `${i.nome}: ${i.n} de ${total} (${pct(i.n / total)})` },
    h('span', { class: 'graf-nome' }, i.nome, i.detalhe ? h('small', null, i.detalhe) : null),
    h('span', { class: 'graf-trilho' }, h('i', { style: { width: `${i.n / max * 82}%`, background: cor } }), h('b', null, i.n)))));
}

// =====================================================================
export function criarGestao({ pagina, girando, app, primeiroNome }) {
  const oi = (a) => `Oi, ${a.exibir.split(' ')[0]}! Tudo bem?`;

  // Fichas com o nome que o aluno usa no app. Conta sem ficha entra como ficha "a completar".
  async function carregar() {
    const [perfis, fichas] = await Promise.all([dados.listarAlunos(), dados.listarFichas()]);
    const porId = new Map(perfis.map((p) => [p.id, p]));
    const lista = fichas.map((f) => {
      const p = f.perfil_id && porId.get(f.perfil_id);
      if (p) porId.delete(p.id);
      return { ...f, perfil: p || null, exibir: (p && (p.nome_social || p.nome)) || f.nome };
    });
    porId.forEach((p) => lista.push({ id: null, perfil_id: p.id, perfil: p, nome: p.nome || p.email || '', exibir: nomeExibicao(p), email: p.email,
      modalidade: 'online', plano: 'trimestral', inicio: (p.created_at || hojeISO()).slice(0, 10), historico: [] }));
    const mapa = new Map(lista.filter((a) => a.id).map((a) => [a.id, a]));
    lista.forEach((a) => {
      const par = a.dupla_pagante ? mapa.get(a.dupla_pagante) : lista.find((b) => a.id && b.dupla_pagante === a.id);
      a.par = par || null;
    });
    return lista.sort((a, b) => a.exibir.localeCompare(b.exibir, 'pt-BR'));
  }
  const linkFicha = (a) => (a.perfil_id ? `#/aluno/${a.perfil_id}/ficha` : `#/ficha/${a.id}`);
  const naoAtivada = (e) => /ainda não foi ativada no banco/.test(traduzirErro(e));
  const avisoAtivar = () => h('div', { class: 'cartao alerta-cartao' }, icone('clipboard', 22), h('span', null, h('strong', null, 'Falta ativar a gestão de alunos'),
    h('small', null, 'O banco de dados ainda não recebeu esta novidade. Peça para o Claude ativar. O resto do app continua funcionando.')));

  function situacao(a, hoje) {
    if (!ativo(a, hoje)) return h('span', { class: 'badge neutro' }, 'Ex-aluno');
    if (a.dupla_pagante) return null;
    if (permuta(a)) return h('span', { class: 'badge neutro' }, 'Permuta');
    if (!a.valor || !a.proximo_vencimento) return h('span', { class: 'badge pendente' }, 'Completar ficha');
    if (a.proximo_vencimento < hoje) return h('span', { class: 'badge atraso' }, 'Atrasado');
    return null;
  }

  // ---------- lista (tela inicial) ----------
  const filtro = { status: 'ativos', mod: 'todos' };
  async function listaAlunos(el) {
    let alunos, ativada = true;
    const resumo = await dados.resumoAlunos();
    try { alunos = await carregar(); } catch (e) {
      if (!naoAtivada(e)) throw e;
      ativada = false;
      alunos = (await dados.listarAlunos()).map((p) => ({ perfil_id: p.id, perfil: p, exibir: nomeExibicao(p), email: p.email, inicio: '2000-01-01' }))
        .sort((a, b) => a.exibir.localeCompare(b.exibir, 'pt-BR'));
    }
    const aguardando = ativada ? alunos.filter((a) => !a.id) : [];
    if (ativada) alunos = alunos.filter((a) => a.id);
    const hoje = hojeISO();
    const busca = h('input', { type: 'search', placeholder: 'Buscar por nome, e-mail ou telefone', 'aria-label': 'Buscar aluno' });
    const area = h('div', { class: 'lista ges-lista' });
    const filtros = h('div', { class: 'ges-filtros' });
    const cartao = (a) => {
      const r = resumo[a.perfil_id] || {};
      const dias = r.ultimoCheckin ? diasEntre(r.ultimoCheckin, hoje) : null;
      const treino = !a.perfil_id ? 'Sem acesso ao app' : dias === null ? 'Sem check-in ainda' : dias <= 0 ? 'Treinou hoje' : dias === 1 ? 'Treinou ontem' : `Treinou há ${dias} dias`;
      const at = ativo(a, hoje);
      return h('a', { title: treino, class: 'cartao aluno' + (at ? '' : ' arquivado'), href: a.perfil_id ? `#/aluno/${a.perfil_id}/${at ? 'treinos' : 'ficha'}` : linkFicha(a) },
        h('div', { class: 'avatar', 'aria-hidden': 'true' }, (a.exibir[0] || '?').toUpperCase()),
        h('div', { class: 'aluno-info' }, h('strong', null, a.exibir),
          h('div', { class: 'ges-linhas' }, ativada ? h('small', { class: 'ges-mod' }, h('i', { class: a.modalidade }), [NOME_MOD[a.modalidade], a.par ? `dupla com ${a.par.exibir.split(' ')[0]}` : null].filter(Boolean).join(' · ')) : null,
          at ? h('small', { class: dias > 7 ? 'alerta-texto' : '' }, treino) : h('small', null, `Saiu em ${dataBR(a.saida)}${a.motivo_saida ? ` · ${a.motivo_saida}` : ''}`))),
        h('div', { class: 'ges-badges' }, ativada ? situacao(a, hoje) : null, at && a.perfil_id && !r.temAnamnese ? h('span', { class: 'badge pendente' }, 'Sem anamnese') : null));
    };
    const desenhar = () => {
      const conta = (st) => alunos.filter((a) => ativo(a, hoje) === (st === 'ativos')).length;
      const chip = (grupo, v, rot) => h('button', { type: 'button', class: 'chip' + (filtro[grupo] === v ? ' ativo' : ''), 'aria-pressed': filtro[grupo] === v ? 'true' : 'false',
        onclick: () => { filtro[grupo] = v; desenhar(); } }, rot);
      if (ativada) {
        limpar(filtros, h('div', { class: 'chips' }, chip('status', 'ativos', `Ativos ${conta('ativos')}`), chip('status', 'ex', `Ex-alunos ${conta('ex')}`)),
          h('div', { class: 'chips' }, chip('mod', 'todos', 'Todos'), chip('mod', 'presencial', 'Presencial'), chip('mod', 'online', 'Online')));
      }
      const q = semAcento(busca.value.trim()), dig = q.replace(/\D/g, '');
      const vis = alunos.filter((a) => (!ativada || ((ativo(a, hoje) === (filtro.status === 'ativos')) && (filtro.mod === 'todos' || a.modalidade === filtro.mod)))
        && (!q || [a.exibir, a.nome, a.email, a.perfil && a.perfil.nome].some((x) => semAcento(x).includes(q)) || (dig.length > 3 && String(a.telefone || '').replace(/\D/g, '').includes(dig))));
      limpar(area, vis.length ? vis.map(cartao) : vazio(alunos.length ? 'Nenhum aluno neste filtro.' : 'Cadastre o seu primeiro aluno no botão acima.'));
    };
    busca.addEventListener('input', desenhar);
    const novo = h('button', { type: 'button', class: 'btn pequeno', onclick: async () => {
      const f = await dialogoFicha({ modalidade: 'presencial', historico: [] }, alunos);
      if (f) { aviso('Aluno cadastrado!'); location.hash = `#/ficha/${f.id}`; }
    } }, icone('plus', 16), ' Novo aluno');
    limpar(el, h('div', { class: 'ges-topo' }, h('h2', { class: 'secao' }, 'Seus alunos'), ativada ? novo : null),
      ativada ? null : avisoAtivar(), aguardando.length ? blocoAguardando(aguardando, alunos, () => listaAlunos(el)) : null,
      h('div', { class: 'ges-barra' }, filtros, alunos.length > 5 ? busca : null), area);
    desenhar();
  }

  // ---------- contas criadas com o Google que não bateram com nenhuma ficha ----------
  function blocoAguardando(contas, alunos, recarregar) {
    return h('section', { class: 'cartao contas-novas' }, h('h2', null, 'Contas novas aguardando'),
      h('p', { class: 'muted' }, 'Entraram com o Google usando um e-mail que não está em nenhuma ficha livre. Enquanto você não resolver, não veem nada.'),
      contas.map((c) => {
        const cadastrar = async () => {
          const f = await dialogoFicha({ ...c, email: c.email, historico: [] }, alunos);
          if (f) { aviso('Aluno cadastrado e acesso liberado!'); recarregar(); }
        };
        const recusar = async () => {
          if (!(await confirmar(`Recusar a conta ${c.email}? Ela é apagada. Nenhum aluno seu é afetado.`, 'Recusar'))) return;
          await acao(null, async () => { await dados.recusarConta(c.perfil_id); aviso('Conta recusada.'); recarregar(); });
        };
        return h('div', { class: 'conta-nova' }, h('div', null, h('strong', null, c.exibir), h('small', null, c.email)),
          h('div', { class: 'linha-botoes' },
            h('button', { type: 'button', class: 'btn pequeno', onclick: async () => { if (await dialogoLigar(c, alunos)) recarregar(); } }, 'Já é meu aluno'),
            h('button', { type: 'button', class: 'btn secundario pequeno', onclick: cadastrar }, 'Aluno novo'),
            h('button', { type: 'button', class: 'btn secundario pequeno', onclick: recusar }, 'Recusar')));
      }));
  }

  function dialogoLigar(c, alunos) {
    const igual = alunos.find((a) => a.email && c.email && a.email.trim().toLowerCase() === c.email.toLowerCase())
      || alunos.find((a) => semAcento(a.exibir) === semAcento(c.exibir));
    const quem = h('select', { required: true }, h('option', { value: '' }, 'Selecione…'), alunos.map((a) => h('option', { value: a.id, selected: a === igual }, a.exibir)));
    const nota = h('p', { class: 'muted' });
    const escolhido = () => alunos.find((a) => a.id === quem.value);
    const explicar = () => {
      const a = escolhido();
      nota.textContent = !a ? 'Escolha de quem é esta conta. Confirme com a pessoa antes: ela vai ver os treinos desta ficha.'
        : a.perfil_id ? `${a.exibir} já entra com ${(a.perfil && a.perfil.email) || a.email}. O acesso passa a ser ${c.email}, e esse e-mail antigo deixa de funcionar. Treinos, cargas, fotos e senha continuam iguais.`
          : `${a.exibir} passa a entrar com ${c.email} e já encontra os treinos.`;
    };
    quem.addEventListener('change', explicar);
    explicar();
    return formulario({
      titulo: `De quem é a conta ${c.email}?`, corpo: [campo('Aluno', quem), nota], textoOk: 'Ligar conta',
      validar: () => (quem.value ? '' : 'Escolha o aluno.'),
      salvar: async () => {
        const a = escolhido();
        if (a.perfil_id) await dados.criarAcesso(a.id, c.perfil_id); else await dados.ligarConta(a.id, c.perfil_id);
        aviso(a.perfil_id ? 'E-mail trocado! Peça para a pessoa entrar com o Google de novo.' : 'Conta ligada!');
      }
    });
  }

  // ---------- cadastro / edição ----------
  function dialogoFicha(a, todos) {
    const hoje = hojeISO(), novo = !a.id;
    const nome = h('input', { value: (a.perfil && a.perfil.nome) || a.nome || '', autocomplete: 'off', required: true });
    const telefone = h('input', { type: 'tel', value: a.telefone || '', placeholder: '(14) 99999-9999', autocomplete: 'off' });
    const email = h('input', { type: 'email', value: a.email || '', autocomplete: 'off', placeholder: 'nome@email.com' });
    const nasc = h('input', { type: 'date', value: a.nascimento || '', max: hoje });
    const inicio = h('input', { type: 'date', value: a.inicio || hoje, max: hoje, required: true });
    const objetivo = h('select', null, opcoes(OBJETIVOS, a.objetivo));
    const canal = h('select', null, opcoes(CANAIS, a.canal));
    const indicado = h('input', { value: a.indicado_por || '', list: 'ges-nomes', autocomplete: 'off', placeholder: 'Nome de quem indicou' });
    const nomes = h('datalist', { id: 'ges-nomes' }, todos.map((x) => h('option', { value: x.exibir })));
    const vezes = h('select', null, opcoes(['1', '2', '3', '4', '5', '6', '7'], a.vezes_semana ? String(a.vezes_semana) : ''));
    const minutos = h('input', { type: 'number', inputmode: 'numeric', min: 15, max: 300, step: 5, value: a.minutos || 60 });
    const plano = h('select', null, PLANOS.map(([v, r]) => h('option', { value: v, selected: v === (a.plano || 'mensal') }, r)));
    const valor = h('input', { inputmode: 'decimal', value: valorCampo(a.valor), placeholder: 'ex.: 900' });
    const venc = h('input', { type: 'date', value: a.proximo_vencimento || '' });
    const obs = h('textarea', { rows: 2 }, a.observacoes || '');

    const livres = todos.filter((x) => x.id && x.id !== a.id && x.modalidade === 'presencial' && ativo(x, hoje) && (!x.par || x.par.id === a.id));
    const dupla = h('select', null, h('option', { value: '' }, 'Não é dupla'), livres.map((x) => h('option', { value: x.id, selected: !!(a.par && a.par.id === x.id) }, x.exibir)));
    const pagador = segmento([['eu', 'Este aluno'], ['par', 'A outra pessoa']], a.dupla_pagante ? 'par' : 'eu', () => ajustar(), 'Quem paga pela dupla');
    const mod = segmento([['presencial', 'Presencial'], ['online', 'Online']], a.modalidade || 'presencial', (v) => {
      if (!a.valor && plano.value !== 'permuta') plano.value = v === 'online' ? 'trimestral' : 'mensal';
      ajustar();
    }, 'Modalidade');

    const cIndicado = campo('Quem indicou', indicado), cMin = campo('Minutos por aula', minutos), cDupla = campo('Aula dupla com', dupla, 'Cadastre as duas pessoas e ligue aqui.');
    const cPag = h('div', { class: 'campo' }, h('span', { class: 'rotulo' }, 'Quem paga pela dupla'), pagador.el);
    const cValor = campo('Valor do plano (R$)', valor), porMes = h('small', { class: 'dica' });
    cValor.append(porMes);
    const cVenc = campo('Próximo vencimento', venc);
    const cobranca = h('div', { class: 'grade-campos' }, campo('Plano', plano), cValor, cVenc);
    const avisoPermuta = h('p', { class: 'muted pequeno-texto' }, 'Permuta: a pessoa treina sem pagar. Não aparece como atrasada nem entra na receita.');
    const semCobranca = h('p', { class: 'muted pequeno-texto' }, 'O valor fica na ficha de quem paga, para a receita não contar duas vezes.');
    const pagaOutro = () => mod.valor === 'presencial' && dupla.value && pagador.valor === 'par';
    let vencManual = !!a.proximo_vencimento;
    venc.addEventListener('input', () => { vencManual = !!venc.value; });
    function ajustar() {
      const pres = mod.valor === 'presencial';
      cIndicado.hidden = canal.value !== 'Indicação';
      cMin.hidden = !pres; cDupla.hidden = !pres; cPag.hidden = !pres || !dupla.value;
      cobranca.hidden = pagaOutro(); semCobranca.hidden = !pagaOutro();
      const pm = plano.value === 'permuta';
      cValor.hidden = pm; cVenc.hidden = pm; avisoPermuta.hidden = !pm || pagaOutro();
      const v = lerValor(valor.value), m = MESES_PLANO[plano.value];
      porMes.textContent = (v && m > 1 ? `${reais(v / m)} por mês. ` : '') + (pres && dupla.value ? 'Total das duas pessoas.' : m > 1 ? 'Valor total do plano.' : '');
      if (!vencManual && inicio.value && !a.saida) venc.value = vencimentoSugerido(inicio.value, plano.value, hoje);
    }
    [canal, dupla, plano, inicio].forEach((x) => x.addEventListener('change', ajustar));
    valor.addEventListener('input', ajustar);
    ajustar();

    return formulario({
      titulo: novo ? 'Novo aluno' : 'Editar ficha', textoOk: novo ? 'Cadastrar' : 'Salvar',
      corpo: [mod.el, campo('Nome completo *', nome),
        h('div', { class: 'grade-campos ges-tres' }, campo('WhatsApp', telefone), campo('E-mail', email), campo('Nascimento', nasc),
          campo('Aluno desde *', inicio), campo('Como conheceu você', canal), campo('Objetivo', objetivo)), cIndicado, nomes,
        h('h3', { class: 'grupo' }, 'Treino'),
        h('div', { class: 'grade-campos' }, campo('Vezes por semana', vezes), cMin, cDupla), cPag,
        h('h3', { class: 'grupo' }, 'Cobrança'), cobranca, avisoPermuta, semCobranca,
        campo('Observações', obs)],
      validar: () => {
        if (!nome.value.trim()) return 'Preencha o nome.';
        if (!inicio.value) return 'Preencha desde quando é aluno.';
        if (a.saida && inicio.value > a.saida) return 'A entrada não pode ser depois da saída.';
        if (!pagaOutro() && plano.value !== 'permuta' && Number.isNaN(lerValor(valor.value))) return 'O valor não parece certo. Escreva só números, como 900 ou 1.440,00.';
        if (email.value && !email.checkValidity()) return 'O e-mail não parece certo.';
        return null;
      },
      salvar: async () => {
        const pres = mod.valor === 'presencial', v = lerValor(valor.value);
        const subiu = !novo && plano.value !== 'permuta' && a.valor && v && v / MESES_PLANO[plano.value] > valorMensal({ ...a, dupla_pagante: null });
        const campos = { id: a.id, perfil_id: a.perfil_id, nome: nome.value.trim(), modalidade: mod.valor, telefone: telefone.value.trim(), email: email.value.trim().toLowerCase(),
          nascimento: nasc.value, inicio: inicio.value, objetivo: objetivo.value, canal: canal.value, indicado_por: canal.value === 'Indicação' ? indicado.value.trim() : '',
          vezes_semana: vezes.value ? Number(vezes.value) : null, minutos: pres && minutos.value ? Number(minutos.value) : null, observacoes: obs.value.trim() };
        if (!pagaOutro() && plano.value === 'permuta') Object.assign(campos, { plano: 'permuta', valor: null, proximo_vencimento: null });
        else if (!pagaOutro()) Object.assign(campos, { plano: plano.value, valor: v, proximo_vencimento: venc.value }, subiu ? { ultimo_reajuste: hoje } : {});
        else Object.assign(campos, { valor: null, proximo_vencimento: null });
        const salvo = await dados.salvarFicha(campos);
        a.id = salvo.id; // se a próxima etapa falhar, salvar de novo não duplica o aluno
        const par = pres ? dupla.value || null : null;
        const antes = a.par ? a.par.id : null, pagante = par ? (pagador.valor === 'eu' ? salvo.id : par) : null;
        const pagAntes = a.par ? (a.dupla_pagante || a.id) : null;
        if (par !== antes || pagante !== pagAntes) await dados.definirDupla(salvo.id, par, pagante);
        if (a.perfil_id && campos.nome !== (a.perfil && a.perfil.nome)) await dados.atualizarPerfil(a.perfil_id, { nome: campos.nome });
        return salvo;
      }
    });
  }

  function dialogoPagamento(a) {
    const hoje = hojeISO();
    const dia = h('input', { type: 'date', value: hoje, max: hoje, required: true });
    const valor = h('input', { inputmode: 'decimal', value: valorCampo(a.valor) });
    const forma = h('select', null, opcoes(FORMAS, 'Pix'));
    const prox = h('input', { type: 'date', value: proximoDepoisDePagar(a, hoje) });
    const obs = h('input', { placeholder: 'Opcional' });
    let manual = false;
    prox.addEventListener('input', () => { manual = true; });
    dia.addEventListener('change', () => { if (!manual && dia.value) prox.value = proximoDepoisDePagar(a, dia.value); });
    return formulario({
      titulo: 'Registrar pagamento', textoOk: 'Registrar',
      corpo: [h('p', { class: 'muted' }, `${a.exibir} · plano ${NOME_PLANO[a.plano].toLowerCase()}`),
        h('div', { class: 'grade-campos' }, campo('Valor (R$)', valor), campo('Pago em', dia)),
        h('div', { class: 'grade-campos' }, campo('Forma', forma), campo('Próximo vencimento', prox)), campo('Observação', obs)],
      validar: () => (!(lerValor(valor.value) > 0) ? 'Preencha o valor.' : !dia.value ? 'Preencha o dia.' : !prox.value ? 'Preencha o próximo vencimento.' : null),
      salvar: () => dados.registrarPagamento({ aluno_id: a.id, dia: dia.value, valor: lerValor(valor.value), forma: forma.value, observacao: obs.value.trim(), proximo: prox.value })
    });
  }

  async function dialogoSaida(a) {
    const dia = h('input', { type: 'date', value: hojeISO(), min: a.inicio, max: hojeISO(), required: true });
    const motivo = h('select', null, opcoes(MOTIVOS));
    const ok = await formulario({
      titulo: 'Registrar saída', textoOk: 'Registrar saída',
      corpo: [h('p', { class: 'muted' }, `${a.exibir} vai para Ex-alunos. Treinos, fotos e pagamentos continuam guardados.`), campo('Último dia', dia), campo('Motivo', motivo),
        a.par ? h('p', { class: 'muted' }, `A dupla com ${a.par.exibir} será desfeita. Depois, confira o valor na ficha de ${a.par.exibir.split(' ')[0]}.`) : null],
      validar: () => (!dia.value || dia.value < a.inicio || dia.value > hojeISO() ? 'Confira o dia da saída.' : !motivo.value ? 'Escolha o motivo. É ele que mostra no painel por que os alunos saem.' : null),
      salvar: async () => {
        await dados.salvarFicha({ id: a.id, saida: dia.value, motivo_saida: motivo.value, reconquista: 'A contatar', ultimo_contato: null });
        if (a.par) await dados.definirDupla(a.id, null, null);
      }
    });
    if (ok) aviso('Saída registrada.');
    return ok;
  }

  async function dialogoVolta(a) {
    const hoje = hojeISO();
    const dia = h('input', { type: 'date', value: hoje, min: a.saida, max: hoje, required: true });
    const ok = await formulario({
      titulo: 'Aluno voltou', textoOk: 'Reativar', corpo: [h('p', { class: 'muted' }, 'A passagem anterior fica guardada no histórico. Confira depois o valor do plano.'), campo('Voltou em', dia)],
      validar: () => (!dia.value || dia.value < a.saida || dia.value > hoje ? 'Confira o dia da volta.' : null),
      salvar: () => dados.salvarFicha({ id: a.id, historico: [...(a.historico || []), { inicio: a.inicio, saida: a.saida, motivo: a.motivo_saida }],
        inicio: dia.value, saida: null, motivo_saida: null, reconquista: null, ultimo_contato: null, proximo_vencimento: a.dupla_pagante ? null : dia.value, ultimo_reajuste: null })
    });
    if (ok) aviso('Que bom! Aluno reativado.');
    return ok;
  }

  // ---------- acesso ao app ----------
  function blocoAcesso(a, recarregar) {
    const caixa = h('div', { class: 'cartao' });
    const gerar = h('button', { type: 'button', class: 'btn secundario pequeno' }, a.perfil_id ? 'Novo link de senha' : 'Criar acesso');
    gerar.addEventListener('click', () => acao(gerar, async () => {
      if (!a.perfil_id && !a.email) throw new Error('Preencha o e-mail na ficha antes de criar o acesso.');
      const { token, email } = await dados.criarAcesso(a.id);
      const url = `${location.origin}${location.pathname}#/convite/${token}`;
      const texto = `${oi(a)} Este é o seu acesso ao app da Consultoria Kaisen. Abra o link e crie a sua senha (seu login é ${email}): ${url}`;
      const copiar = h('button', { type: 'button', class: 'btn secundario pequeno', onclick: async () => {
        try { await navigator.clipboard.writeText(texto); aviso('Mensagem copiada!'); } catch (e) { aviso('Não consegui copiar. Use o botão do WhatsApp.', 'erro'); }
      } }, 'Copiar mensagem');
      limpar(caixa, h('h2', null, 'Acesso ao app'), h('p', null, 'Acesso pronto! Mande o link agora: ele vale por pouco tempo e só uma vez.'),
        h('p', { class: 'muted' }, 'Se vencer ou a pessoa esquecer a senha, gere outro aqui.'),
        h('div', { class: 'linha-botoes' }, botaoWhats(a, texto, 'Enviar no WhatsApp'), copiar, a.perfil_id ? null : h('button', { type: 'button', class: 'btn texto', onclick: recarregar }, 'Concluir')));
    }));
    limpar(caixa, h('h2', null, 'Acesso ao app'),
      h('p', { class: 'muted' }, a.perfil_id ? `Tem acesso com ${(a.perfil && a.perfil.email) || a.email}.` : 'Sem login. Com o acesso, o aluno vê os treinos, faz check-in e preenche a anamnese.'), gerar);
    return caixa;
  }

  // ---------- ficha ----------
  async function desenharFicha(el, acha, recarregar) {
    girando(el);
    let todos;
    try { todos = await carregar(); } catch (e) { if (naoAtivada(e)) return limpar(el, avisoAtivar()); throw e; }
    const a = todos.find(acha);
    if (!a) return limpar(el, vazio('Ficha não encontrada.'));
    const hoje = hojeISO(), at = ativo(a, hoje);
    const editar = async () => { if (await dialogoFicha(a, todos)) { aviso('Ficha salva!'); recarregar(); } };
    if (!a.id) {
      limpar(el, vazio('Este aluno já tem conta no app, mas ainda não tem ficha.', h('button', { type: 'button', class: 'btn pequeno', onclick: editar }, 'Completar ficha')));
      return a;
    }
    const [pagamentos, anam, cks, mfit] = await Promise.all([dados.listarPagamentos(a.id),
      a.perfil_id ? dados.obterAnamnese(a.perfil_id) : null, a.perfil_id ? dados.listarCheckins(a.perfil_id) : [], dados.resumoMfit(a.id)]);
    const resp = (anam && anam.respostas) || {};
    const total = pagamentos.reduce((t, p) => t + Number(p.valor), 0);
    const porHora = valorHora(a);
    const faz = (fn) => async () => { if (await fn(a)) recarregar(); };
    const linha = (r, v, cls) => (v ? [h('dt', null, r), h('dd', { class: cls || '' }, v)] : null);
    const treinosMes = cks.filter((c) => c.dia > somarDias(hoje, -28) && c.dia <= hoje).length;
    const contato = async (st) => { await dados.salvarFicha({ id: a.id, reconquista: st, ultimo_contato: hoje }); aviso('Anotado!'); recarregar(); };

    const cab = h('div', { class: 'cartao' },
      h('div', { class: 'ges-ficha-topo' }, h('div', { class: 'ges-badges linha' }, h('span', { class: 'badge ges-mod' }, h('i', { class: a.modalidade }), NOME_MOD[a.modalidade]),
        a.par ? h('span', { class: 'badge neutro' }, 'Dupla') : null, at ? h('span', { class: 'badge bom' }, 'Ativo') : null, situacao(a, hoje)),
      menuPontos([['Editar ficha', editar], at ? ['Registrar saída', faz(dialogoSaida)] : ['Reativar aluno', faz(dialogoVolta)],
        !a.perfil_id ? 'sep' : null, !a.perfil_id ? ['Excluir ficha', async () => {
          if (!(await confirmar(`Excluir a ficha de ${a.exibir}? ${pagamentos.length ? `${plural(pagamentos.length, 'pagamento também será apagado', 'pagamentos também serão apagados')} e a receita do painel muda. ` : ''}Não dá para desfazer. Se a pessoa só parou de treinar, use Registrar saída.`, 'Excluir'))) return;
          await acao(null, async () => { await dados.excluirFicha(a.id); aviso('Ficha excluída.'); location.hash = '#/alunos'; });
        }, true] : null])),
      h('dl', { class: 'ges-dados' },
        linha('Aluno desde', `${dataBR(a.inicio)} · ${tempo(mesesDeCasa(a, hoje))}${(a.historico || []).length ? ' no total' : ''}`),
        linha('WhatsApp', a.telefone), linha('E-mail', a.email || (a.perfil && a.perfil.email)), linha('Nascimento', dataBR(a.nascimento)),
        linha('Como conheceu', a.canal && `${a.canal}${a.indicado_por ? ` de ${a.indicado_por}` : ''}`),
        linha('Objetivo', a.objetivo), linha('Objetivo na anamnese', resp.objetivo),
        linha('Treino combinado', a.vezes_semana && `${a.vezes_semana}x por semana${a.modalidade === 'presencial' && a.minutos ? `, ${a.minutos} min` : ''}`),
        linha('Treino feito', a.perfil_id && at && cks.length ? `${num(treinosMes / 4, 1)}x por semana nas últimas 4 semanas` : null, a.vezes_semana && treinosMes / 4 < a.vezes_semana / 2 ? 'alerta-texto' : ''),
        linha('Dupla com', a.par && h('a', { href: linkFicha(a.par) }, a.par.exibir)),
        (a.historico || []).map((p) => linha('Passagem anterior', `${dataBR(p.inicio)} a ${dataBR(p.saida)}${p.motivo ? ` · ${p.motivo}` : ''}`)),
        linha('Observações', a.observacoes)),
      h('div', { class: 'linha-botoes' }, botaoWhats(a, '', 'WhatsApp'), h('button', { type: 'button', class: 'btn secundario pequeno', onclick: editar }, 'Editar ficha')));

    const saida = at ? null : h('div', { class: 'cartao' }, h('h2', null, 'Saída'),
      h('dl', { class: 'ges-dados' }, linha('Saiu em', dataBR(a.saida)), linha('Motivo', a.motivo_saida), linha('Reconquista', a.reconquista), linha('Último contato', dataBR(a.ultimo_contato))),
      h('div', { class: 'linha-botoes' },
        ...[['Contatado', 'Falei hoje'], ['Sem interesse', 'Sem interesse']].map(([st, r]) => { const b = h('button', { type: 'button', class: 'btn secundario pequeno' }, r); b.addEventListener('click', () => acao(b, () => contato(st))); return b; }),
        h('button', { type: 'button', class: 'btn pequeno', onclick: faz(dialogoVolta) }, 'Voltou!')));

    const historicoPag = h('div', { class: 'ges-pags' });
    const desenharPags = (limite) => limpar(historicoPag, pagamentos.slice(0, limite).map((p) => h('div', { class: 'ges-pag' },
      h('span', null, h('strong', null, reais(Number(p.valor))), h('small', null, [dataBR(p.dia), p.forma, p.observacao].filter(Boolean).join(' · '))),
      h('button', { type: 'button', class: 'btn-icone mini', 'aria-label': `Apagar pagamento de ${dataBR(p.dia)}`, onclick: async (e) => {
        if (!(await confirmar(`Apagar o pagamento de ${reais(Number(p.valor))} de ${dataBR(p.dia)}?`, 'Apagar'))) return;
        acao(null, async () => { await dados.excluirPagamento(p.id); aviso('Pagamento apagado.'); recarregar(); });
      } }, icone('trash', 16)))),
    pagamentos.length > limite ? h('button', { type: 'button', class: 'link', onclick: () => desenharPags(Infinity) }, `Ver todos (${pagamentos.length})`) : null);
    desenharPags(6);
    const pagar = h('button', { type: 'button', class: 'btn pequeno', onclick: faz(async (x) => { const ok = await dialogoPagamento(x); if (ok) aviso('Pagamento registrado!'); return ok; }) }, 'Registrar pagamento');
    const dinheiro = h('div', { class: 'cartao' }, h('h2', null, 'Pagamentos'),
      a.dupla_pagante ? h('p', { class: 'muted' }, 'Quem paga pela dupla é ', h('a', { href: linkFicha(a.par) }, a.par.exibir), '.')
        : permuta(a) ? h('p', { class: 'muted' }, h('span', { class: 'badge neutro' }, 'Permuta'), ' Esta pessoa treina sem pagar. Não entra em cobranças, atrasos nem na receita.')
        : h('dl', { class: 'ges-dados' },
          linha('Plano', a.valor ? `${NOME_PLANO[a.plano]} · ${reais(Number(a.valor))}${MESES_PLANO[a.plano] > 1 ? ` (${reais(valorMensal(a))} por mês)` : ''}${a.par ? ' pela dupla' : ''}` : 'Sem valor cadastrado', a.valor ? '' : 'alerta-texto'),
          at ? linha(a.plano === 'mensal' ? 'Próximo vencimento' : 'Plano vai até', a.proximo_vencimento && `${dataBR(a.proximo_vencimento)}${a.proximo_vencimento < hoje ? ` · atrasado há ${plural(diasEntre(a.proximo_vencimento, hoje), 'dia', 'dias')}` : ''}`, a.proximo_vencimento < hoje ? 'alerta-texto' : '') : null,
          linha('Valor por hora', porHora && reais(porHora)), linha('Último reajuste', dataBR(a.ultimo_reajuste)), linha('Total pago', total ? reais(total) : null)),
      a.dupla_pagante || permuta(a) ? null : h('div', { class: 'linha-botoes' }, pagar), pagamentos.length ? historicoPag : null);

    // histórico trazido do MFit: fica guardado até o aluno ganhar acesso ao app
    const doMfit = mfit && !mfit.aplicado_em && (mfit.n_rotinas || mfit.n_feitos) ? h('div', { class: 'cartao' }, h('h2', null, 'Treinos do MFit'),
      h('dl', { class: 'ges-dados' }, linha('Rotinas', mfit.n_rotinas ? String(mfit.n_rotinas) : null),
        linha('Treinos feitos', mfit.n_feitos ? String(mfit.n_feitos) : null), linha('Último treino', dataBR(mfit.ultimo_treino))),
      h('p', { class: 'muted' }, a.perfil_id ? 'Ainda não foram para o app.' : 'Estão guardados. Quando você criar o acesso, o aluno já encontra as rotinas, o histórico e as cargas no app.')) : null;
    limpar(el, h('div', { class: 'painel painel-ficha' }, cab, saida, dinheiro, doMfit, at ? blocoAcesso(a, recarregar) : null));
    return a;
  }

  async function abaFicha(el, aluno) {
    const recarregar = () => desenharFicha(el, (x) => x.perfil_id === aluno.id, recarregar).catch((e) => aviso(traduzirErro(e), 'erro'));
    await desenharFicha(el, (x) => x.perfil_id === aluno.id, recarregar);
  }

  async function telaFicha(id) {
    const main = pagina({ titulo: 'Aluno', voltar: '#/alunos' });
    const desenhar = async () => {
      const a = await desenharFicha(main, (x) => x.id === id, () => desenhar().catch((e) => aviso(traduzirErro(e), 'erro')));
      if (!a || !main.isConnected) return;
      if (a.perfil_id) return location.replace(`#/aluno/${a.perfil_id}/ficha`);
      app.querySelector('.titulo-topo').textContent = a.exibir;
    };
    await desenhar();
  }

  // ---------- painel ----------
  let visao = 'todos';
  async function dialogoMetas(m) {
    const rec = h('input', { inputmode: 'decimal', value: valorCampo(m.meta_receita), placeholder: 'ex.: 12.000' });
    const hora = h('input', { inputmode: 'decimal', value: valorCampo(m.meta_hora), placeholder: 'ex.: 100' });
    return formulario({ titulo: 'Suas metas', corpo: [campo('Receita por mês (R$)', rec), campo('Valor por hora no presencial (R$)', hora)],
      validar: () => ([rec, hora].some((x) => Number.isNaN(lerValor(x.value))) ? 'Escreva só números.' : null),
      salvar: () => dados.salvarMetas({ meta_receita: lerValor(rec.value), meta_hora: lerValor(hora.value) }) });
  }

  function blocoAlertas(alunos, ultimo, metas, hoje) {
    const al = alertas(alunos, ultimo, hoje);
    const atraso = (a) => plural(diasEntre(a.proximo_vencimento, hoje), 'dia', 'dias');
    const grupos = [
      ['atrasados', 'Pagamento atrasado', (a) => `${reais(Number(a.valor))} · há ${atraso(a)}`, (a) => `${oi(a)} Passando para lembrar do pagamento do seu treino, que venceu em ${dataBR(a.proximo_vencimento)}.`],
      ['vencendo', `Vence nos próximos ${REGRAS.vence} dias`, (a) => `${a.plano === 'mensal' ? 'Mensalidade' : 'Fim do plano'} em ${dataBR(a.proximo_vencimento)} · ${reais(Number(a.valor))}`,
        (a) => (a.plano === 'mensal' ? `${oi(a)} Seu pagamento vence em ${dataBR(a.proximo_vencimento)}.` : `${oi(a)} Seu plano vai até ${dataBR(a.proximo_vencimento)}. Vamos renovar e seguir evoluindo?`)],
      ['sumidos', `Sem treinar há ${REGRAS.sumiu} dias ou mais`, (a) => `Último treino há ${diasEntre(ultimo[a.perfil_id], hoje)} dias`, (a) => `${oi(a)} Senti sua falta nos treinos. Aconteceu alguma coisa? Posso ajustar o que você precisar.`],
      ['reconquista', 'Ex-alunos para chamar de volta', (a) => `Saiu em ${dataBR(a.saida)}${a.motivo_saida ? ` · ${a.motivo_saida}` : ''}`, (a) => `${oi(a)} Lembrei de você. Como estão os treinos? Se quiser voltar, vai ser um prazer.`],
      ['reajuste', 'Sem reajuste há 1 ano ou mais', (a) => { const v = valorHora(a); return `${reais(valorMensal(a))} por mês${v ? ` · ${reais(v)} por hora${metas.meta_hora ? ` (meta ${reais(Number(metas.meta_hora))})` : ''}` : ''}`; }, null],
      ['aniversario', 'Aniversários da semana', (a) => `Dia ${a.nascimento.slice(8)}/${a.nascimento.slice(5, 7)}`, (a) => `Parabéns, ${a.exibir.split(' ')[0]}! Muita saúde e muitos treinos bons no seu novo ano!`],
      ['incompletas', 'Fichas para completar', () => 'Falta o valor ou o vencimento', null]
    ].filter(([k]) => al[k].length);
    return h('section', { class: 'cartao ges-alertas' }, h('h2', null, 'Precisa da sua atenção'),
      grupos.length ? grupos.map(([k, titulo, desc, msg], i) => h('details', { open: i === 0 },
        h('summary', null, h('span', null, titulo), h('b', null, al[k].length)),
        al[k].map((a) => h('div', { class: 'ges-alerta' }, h('a', { href: linkFicha(a) }, h('strong', null, a.exibir), h('small', null, desc(a))), msg ? botaoWhats(a, msg(a)) : null))))
        : h('p', { class: 'muted' }, 'Tudo em dia por aqui.'));
  }

  async function telaPainel() {
    const main = pagina({ titulo: 'Painel', nav: 'treinadora' });
    girando(main);
    const hoje = hojeISO();
    let todos, pags, metas, resumo;
    try {
      [todos, pags, metas, resumo] = await Promise.all([carregar(), dados.listarPagamentos(), dados.obterMetas(), dados.resumoAlunos()]);
    } catch (e) { if (naoAtivada(e)) return limpar(main, avisoAtivar()); throw e; }
    const recentes = await dados.checkinsDesde(somarDias(hoje, -27));
    const ultimo = {};
    Object.entries(resumo).forEach(([k, r]) => { if (r.ultimoCheckin) ultimo[k] = r.ultimoCheckin; });
    const fichas = todos.filter((a) => a.id);
    const corpo = h('div', { class: 'painel painel-geral' });

    const desenhar = () => {
      const alunos = visao === 'todos' ? fichas : fichas.filter((a) => a.modalidade === visao);
      const c = calcular(alunos, pags, hoje);
      const rotMes = c.meses.map((x) => NOMES_MES[Number(x.m.slice(5)) - 1]), longos = c.meses.map((x, i) => `${rotMes[i]}/${x.m.slice(0, 4)}`);
      const metaRec = visao === 'todos' && Number(metas.meta_receita) ? Number(metas.meta_receita) : null;
      const metaHora = Number(metas.meta_hora) || null;
      const kpi = (rot, val, sub, cls = '') => h('div', { class: `kpi ${cls}` }, h('span', null, rot), h('b', null, val), sub ? h('small', null, sub) : null);

      // assiduidade: só quem tem login, frequência combinada e pelo menos 4 semanas de casa
      const assid = alunos.filter((a) => a.perfil_id && a.vezes_semana && ativo(a, hoje) && a.inicio <= somarDias(hoje, -28));
      const feitos = assid.reduce((t, a) => t + Math.min(a.vezes_semana * 4, recentes.filter((x) => x.aluno_id === a.perfil_id && x.dia <= hoje).length), 0);
      const combinados = assid.reduce((t, a) => t + a.vezes_semana * 4, 0);

      const pico = (campo) => { const max = Math.max(...c.sazonalidade.map((x) => x[campo])); return c.sazonalidade.filter((x) => x[campo] === max).map((x) => x.nome); };
      const lista = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]);
      const frase = c.nEntradas < 10 ? 'Ainda são poucos registros para mostrar um padrão. Cadastre também os ex-alunos para este gráfico ficar confiável.'
        : [pico('entradas').length < 4 ? `Mais gente entra em ${lista(pico('entradas'))}.` : null,
          c.nSaidas >= 5 && pico('saidas').length < 4 ? `Mais gente sai em ${lista(pico('saidas'))}.` : null].filter(Boolean).join(' ') || 'As entradas e saídas estão bem distribuídas no ano.';

      limpar(corpo,
        h('div', { class: 'kpis' },
          kpi('Receita recorrente', cheio(c.recorrente), metaRec ? `${pct(c.recorrente / metaRec)} da meta de ${reais(metaRec)}` : 'por mês, com os alunos ativos', 'heroi'),
          kpi('Alunos ativos', c.ativos, visao === 'todos' ? `${plural(c.presencial, 'presencial', 'presenciais')} · ${c.online} online` : null),
          kpi('Recebido no mês', cheio(c.recebidoMes), `mês passado: ${cheio(c.recebidoMesPassado)}`),
          kpi('Em atraso', cheio(c.valorAtrasado), c.atrasados.length ? plural(c.atrasados.length, 'aluno', 'alunos') : 'ninguém', c.atrasados.length ? 'ruim' : ''),
          kpi('Valor médio por aluno', cheio(c.ticket), 'por mês'),
          kpi('Cancelamento', pct(c.cancelamento), 'dos alunos por mês, em média'),
          kpi('Tempo como aluno', c.permanencia === null ? '—' : `${num(c.permanencia, 1)} meses`, c.permanenciaEx === null ? 'em média' : `quem saiu ficou ${num(c.permanenciaEx, 1)}`),
          visao !== 'online' ? kpi('Valor por hora', cheio(c.porHora), metaHora ? `presencial · meta ${reais(metaHora)}` : 'presencial', c.porHora && metaHora && c.porHora < metaHora * 0.9 ? 'ruim' : '') : null,
          combinados ? kpi('Assiduidade', pct(feitos / combinados), 'treinos feitos no app, 4 semanas') : null),
        blocoAlertas(alunos, ultimo, metas, hoje),
        cartaoGrafico('Receita recebida', 'Pagamentos registrados, últimos 12 meses',
          colunas({ rotulos: rotMes, longos, empilhado: true, fmt: cheio, eixo: (v) => (v >= 10000 ? `${num(v / 1000, v % 1000 ? 1 : 0)} mil` : num(v)), ref: metaRec ? { nome: 'Meta', valor: metaRec } : null,
            series: ['presencial', 'online'].filter((m) => visao === 'todos' || visao === m).map((m) => ({ nome: NOME_MOD[m], cor: COR[m], valores: c.meses.map((x) => x[m]) })) })),
        cartaoGrafico('Quem entrou e quem saiu', 'Alunos por mês, últimos 12 meses',
          colunas({ rotulos: rotMes, longos, series: [{ nome: 'Entraram', cor: COR.entradas, valores: c.meses.map((x) => x.entradas) }, { nome: 'Saíram', cor: COR.saidas, valores: c.meses.map((x) => x.saidas) }] })),
        cartaoGrafico('Sazonalidade', `Todos os anos somados por mês do ano. ${frase}`,
          colunas({ rotulos: NOMES_MES, series: [{ nome: 'Entraram', cor: COR.entradas, valores: c.sazonalidade.map((x) => x.entradas) }, { nome: 'Saíram', cor: COR.saidas, valores: c.sazonalidade.map((x) => x.saidas) }] })),
        h('div', { class: 'painel-duplo' },
          cartaoGrafico('De onde vêm os alunos', 'Todos que já entraram', barras(c.canais.map((x) => ({ ...x, detalhe: `${x.ativos} ${x.ativos === 1 ? 'ativo' : 'ativos'} · ${cheio(x.mensal)} por mês` })), COR.entradas)),
          cartaoGrafico('Por que saem', 'Todas as saídas', c.motivos.length ? barras(c.motivos, COR.saidas) : h('p', { class: 'muted' }, 'Nenhuma saída registrada.')),
          cartaoGrafico('Quanto tempo ficam antes de sair', null, c.nSaidas ? barras(c.faixas, COR.saidas) : h('p', { class: 'muted' }, 'Nenhuma saída registrada.')),
          cartaoGrafico('O que os alunos ativos buscam', null, barras(c.objetivos, '#eb6263')),
          cartaoGrafico('Frequência dos alunos ativos', null, barras(c.frequencia, '#eb6263'))),
        h('button', { type: 'button', class: 'btn secundario pequeno ges-metas', onclick: async () => {
          if (await dialogoMetas(metas)) { metas = await dados.obterMetas(); aviso('Metas salvas!'); desenhar(); }
        } }, metas.meta_receita || metas.meta_hora ? 'Editar metas' : 'Definir metas'));
    };
    if (!fichas.length) return limpar(main, vazio('Cadastre seus alunos para ver o painel.', h('a', { class: 'btn pequeno', href: '#/alunos' }, 'Ir para Alunos')));
    const seg = segmento([['todos', 'Todos'], ['presencial', 'Presencial'], ['online', 'Online']], visao, (v) => { visao = v; desenhar(); }, 'Mostrar alunos');
    limpar(main, seg.el, corpo);
    desenhar();
  }

  return { listaAlunos, abaFicha, telaFicha, telaPainel };
}
