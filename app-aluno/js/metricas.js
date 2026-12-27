// Contas da gestão de alunos (sem tela e sem banco): receita, vencimentos, entradas e saídas.
export const MESES_PLANO = { mensal: 1, bimestral: 2, trimestral: 3, semestral: 6, permuta: 1 };
// Permuta: a pessoa treina sem pagar (troca de serviços). Não entra em cobrança, atraso nem receita.
export const permuta = (a) => a && a.plano === 'permuta';
export const NOMES_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS_MES = 365.25 / 12;
const SEMANAS_MES = 52 / 12;

const dt = (iso) => new Date(iso + 'T12:00:00Z');
const isoDe = (d) => d.toISOString().slice(0, 10);
export const diasEntre = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
export const somarDias = (iso, n) => { const d = dt(iso); d.setUTCDate(d.getUTCDate() + n); return isoDe(d); };
// 31/jan + 1 mês = 28/fev (nunca pula para março)
export function somarMeses(iso, n) {
  const [a, m, d] = iso.split('-').map(Number);
  const ultimo = new Date(Date.UTC(a, m - 1 + n + 1, 0)).getUTCDate();
  return isoDe(new Date(Date.UTC(a, m - 1 + n, Math.min(d, ultimo), 12)));
}

// ---------- aluno ----------
export const ativo = (a, hoje) => !a.saida || a.saida > hoje;
export const passagens = (a) => [...(a.historico || []), { inicio: a.inicio, saida: a.saida, motivo: a.motivo_saida }];
export const valorMensal = (a) => (a.dupla_pagante || permuta(a) ? 0 : Number(a.valor || 0) / (MESES_PLANO[a.plano] || 1));
export const mesesDeCasa = (a, hoje) => passagens(a).reduce((t, p) => t + Math.max(0, diasEntre(p.inicio, p.saida && p.saida < hoje ? p.saida : hoje)) / DIAS_MES, 0);
// null quando falta algum dado; na dupla, o valor total é da mesma hora de aula
export function valorHora(a) {
  if (a.modalidade !== 'presencial' || a.dupla_pagante || !a.valor || !a.vezes_semana || !a.minutos) return null;
  return valorMensal(a) / (a.vezes_semana * a.minutos / 60 * SEMANAS_MES);
}
// Primeiro vencimento a partir de hoje, contando do dia em que o aluno entrou
export function vencimentoSugerido(inicio, plano, hoje) {
  const passo = MESES_PLANO[plano] || 1;
  let n = 0;
  while (somarMeses(inicio, n) < hoje && n < 1200) n += passo;
  return somarMeses(inicio, n);
}
// Depois de um pagamento: avança um período. Pagamento antigo (histórico) não mexe no vencimento,
// e plano renovado muito depois do fim conta a partir do dia em que pagou.
export function proximoDepoisDePagar(a, dia) {
  const passo = MESES_PLANO[a.plano] || 1;
  const v = a.proximo_vencimento;
  if (!v) return somarMeses(dia, passo);
  if (diasEntre(dia, v) > 20) return v;
  if (a.plano !== 'mensal' && diasEntre(v, dia) > 15) return somarMeses(dia, passo);
  return somarMeses(v, passo);
}

// ---------- painel ----------
export function ultimosMeses(hoje, n = 12) {
  return Array.from({ length: n }, (_, i) => somarMeses(hoje.slice(0, 7) + '-01', i - n + 1).slice(0, 7));
}
const contarPor = (lista, chave) => {
  const m = new Map();
  lista.forEach((x) => { const k = chave(x) || 'Não informado'; if (!m.has(k)) m.set(k, []); m.get(k).push(x); });
  return [...m].map(([nome, itens]) => ({ nome, itens, n: itens.length })).sort((a, b) => b.n - a.n);
};
const media = (l) => (l.length ? l.reduce((t, x) => t + x, 0) / l.length : null);

export function calcular(alunos, pagamentos, hoje) {
  const ativos = alunos.filter((a) => ativo(a, hoje));
  const ids = new Map(alunos.map((a) => [a.id, a]));
  const pags = pagamentos.filter((p) => ids.has(p.aluno_id) && p.dia <= hoje);
  const todas = alunos.flatMap((a) => passagens(a).map((p) => ({ ...p, aluno: a })));
  const entradas = todas.filter((p) => p.inicio <= hoje);
  const saidas = todas.filter((p) => p.saida && p.saida <= hoje);
  const noMes = (lista, campo, m) => lista.filter((x) => x[campo].slice(0, 7) === m);
  const soma = (l) => l.reduce((t, p) => t + Number(p.valor), 0);

  const mesAtual = hoje.slice(0, 7);
  const mesPassado = somarMeses(mesAtual + '-01', -1).slice(0, 7);
  const meses = ultimosMeses(hoje).map((m) => {
    const ini = m + '-01';
    const noInicio = todas.filter((p) => p.inicio < ini && (!p.saida || p.saida >= ini)).length;
    const sai = noMes(saidas, 'saida', m).length;
    const doMes = noMes(pags, 'dia', m);
    return { m, noInicio, entradas: noMes(entradas, 'inicio', m).length, saidas: sai, cancelamento: noInicio ? sai / noInicio : null,
      presencial: soma(doMes.filter((p) => ids.get(p.aluno_id).modalidade === 'presencial')),
      online: soma(doMes.filter((p) => ids.get(p.aluno_id).modalidade === 'online')) };
  });

  const recorrente = ativos.reduce((t, a) => t + valorMensal(a), 0);
  const comHora = ativos.filter((a) => valorHora(a) !== null);
  const horas = comHora.reduce((t, a) => t + a.vezes_semana * a.minutos / 60 * SEMANAS_MES, 0);
  const atrasados = ativos.filter((a) => !a.dupla_pagante && !permuta(a) && a.valor && a.proximo_vencimento && a.proximo_vencimento < hoje);
  const duracoes = saidas.map((p) => Math.max(0, diasEntre(p.inicio, p.saida)) / DIAS_MES);

  const faixas = [['Até 3 meses', 0, 3], ['3 a 6 meses', 3, 6], ['6 a 12 meses', 6, 12], ['Mais de 1 ano', 12, Infinity]]
    .map(([nome, de, ate]) => ({ nome, n: duracoes.filter((d) => d >= de && d < ate).length }));
  const sazonalidade = NOMES_MES.map((nome, i) => {
    const mm = String(i + 1).padStart(2, '0');
    return { nome, entradas: entradas.filter((p) => p.inicio.slice(5, 7) === mm).length, saidas: saidas.filter((p) => p.saida.slice(5, 7) === mm).length };
  });

  return {
    total: alunos.length, ativos: ativos.length,
    presencial: ativos.filter((a) => a.modalidade === 'presencial').length,
    online: ativos.filter((a) => a.modalidade === 'online').length,
    recorrente, ticket: ativos.length ? recorrente / ativos.length : null,
    recebidoMes: soma(noMes(pags, 'dia', mesAtual)), recebidoMesPassado: soma(noMes(pags, 'dia', mesPassado)),
    atrasados, valorAtrasado: atrasados.reduce((t, a) => t + Number(a.valor), 0),
    cancelamento: media(meses.map((x) => x.cancelamento).filter((x) => x !== null)),
    permanencia: media(alunos.filter((a) => a.inicio <= hoje).map((a) => mesesDeCasa(a, hoje))), permanenciaEx: media(duracoes),
    porHora: horas ? comHora.reduce((t, a) => t + valorMensal(a), 0) / horas : null,
    meses, faixas, sazonalidade, nEntradas: entradas.length, nSaidas: saidas.length,
    canais: contarPor(alunos, (a) => a.canal).map((c) => {
      const at = c.itens.filter((a) => ativo(a, hoje));
      return { nome: c.nome, n: c.n, ativos: at.length, mensal: at.reduce((t, a) => t + valorMensal(a), 0) };
    }),
    motivos: contarPor(saidas, (p) => p.motivo).map(({ nome, n }) => ({ nome, n })),
    objetivos: contarPor(ativos, (a) => a.objetivo).map(({ nome, n }) => ({ nome, n })),
    frequencia: contarPor(ativos, (a) => (a.vezes_semana ? `${a.vezes_semana}x por semana` : null)).map(({ nome, n }) => ({ nome, n }))
      .sort((a, b) => (a.nome === 'Não informado') - (b.nome === 'Não informado') || a.nome.localeCompare(b.nome))
  };
}

// Quem precisa de atenção hoje. ultimoCheckin: { perfil_id: 'AAAA-MM-DD' }
export const REGRAS = { vence: 7, sumiu: 10, reajusteMeses: 12, reconquista: 90, rotina: 7 };
// rotinas: { perfil_id: 'AAAA-MM-DD' (última data de fim) | '' (sem data de fim) } só das rotinas atuais; null = não carregadas
export function alertas(alunos, ultimoCheckin, hoje, rotinas = null) {
  const at = alunos.filter((a) => ativo(a, hoje));
  const paga = at.filter((a) => !a.dupla_pagante && !permuta(a));
  const ate = somarDias(hoje, REGRAS.vence);
  const proximoContato = (a) => somarDias([a.saida, a.ultimo_contato].filter(Boolean).sort().pop(), REGRAS.reconquista);
  const porData = (campo) => (a, b) => a[campo].localeCompare(b[campo]);
  return {
    atrasados: paga.filter((a) => a.valor && a.proximo_vencimento && a.proximo_vencimento < hoje).sort(porData('proximo_vencimento')),
    vencendo: paga.filter((a) => a.valor && a.proximo_vencimento && a.proximo_vencimento >= hoje && a.proximo_vencimento <= ate).sort(porData('proximo_vencimento')),
    sumidos: at.filter((a) => { const u = a.perfil_id && ultimoCheckin[a.perfil_id]; return u && diasEntre(u, hoje) >= REGRAS.sumiu; })
      .sort((a, b) => ultimoCheckin[a.perfil_id].localeCompare(ultimoCheckin[b.perfil_id])),
    reajuste: paga.filter((a) => a.valor && somarMeses(a.ultimo_reajuste || a.inicio, REGRAS.reajusteMeses) <= hoje)
      .sort((a, b) => (a.ultimo_reajuste || a.inicio).localeCompare(b.ultimo_reajuste || b.inicio)),
    reconquista: alunos.filter((a) => !ativo(a, hoje) && a.reconquista !== 'Sem interesse' && proximoContato(a) <= hoje)
      .sort((a, b) => proximoContato(a).localeCompare(proximoContato(b))),
    aniversario: at.filter((a) => a.nascimento && Array.from({ length: 7 }, (_, i) => somarDias(hoje, i).slice(5)).includes(a.nascimento.slice(5))),
    rotinas: rotinas ? at.filter((a) => { const f = a.perfil_id && rotinas[a.perfil_id]; return f && f <= somarDias(hoje, REGRAS.rotina); })
      .sort((a, b) => rotinas[a.perfil_id].localeCompare(rotinas[b.perfil_id])) : [],
    semRotina: rotinas ? at.filter((a) => a.perfil_id && rotinas[a.perfil_id] === undefined) : [],
    // tem login há uma semana ou mais e nunca marcou treino
    nuncaTreinou: at.filter((a) => a.perfil_id && !ultimoCheckin[a.perfil_id] && a.perfil && a.perfil.created_at && diasEntre(a.perfil.created_at.slice(0, 10), hoje) >= 7),
    incompletas: paga.filter((a) => !a.valor || !a.proximo_vencimento)
  };
}
