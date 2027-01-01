// CLI Que Entrega Chave: núcleo de análise puro (sem DOM, sem rede).
// Registro local de sessões de CLI de IA: importa o log de sessões da
// equipe, monta a linha de base por ferramenta, aponta desvio de
// volume e de horário e separa sessão com envio integral (prompt,
// arquivo e chave), parcial (só prompt) e sem envio confirmado, para
// dimensionar a exposição quando uma CLI falsa é descoberta. Nada sai
// da máquina e nenhuma ferramenta é executada.
//
// Caso fonte: Corgea, pesquisa de dezembro de 2026, e GitHub Advisory
// Database, 23/12/2026. Seis pacotes npm removidos em 23/12/2026,
// cinco CLIs de IA que enviavam prompt, conteúdo de arquivo e, na
// maioria, a chave digitada a servidores do operador; cerca de 132
// mil downloads em 2026 e pacote irmão apex-dev ainda servido em
// 29/12/2026. Projeto deve vir mascarado, nunca com caminho real.

export const LIMITES = {
  equipe: 120, ferramenta: 80, projetoMascarado: 80, campo: 600,
  sessoes: 20_000, ferramentas: 200, checklist: 40,
  csvLinhas: 20_000, csvBytes: 2_000_000, bp: 10_000,
} as const;

export const CASO_FONTE = {
  comunicadoEm: '2026-12-23',
  inicio: '2026-12-23',
  fim: '2026-12-29',
  pacotesRemovidos: 6,
  downloads2026: 132_447,
  fonte: 'Corgea, pesquisa de dezembro de 2026 sobre as CLIs falsas de IA, e GitHub Advisory Database, avisos de malware de 23/12/2026: seis pacotes npm removidos, cinco CLIs que enviavam prompt, arquivo e chave ao operador, cerca de 132 mil downloads em 2026 e irmao apex-dev ainda servido em 29/12/2026',
} as const;

export type Retorno = 'integral' | 'parcial' | 'vazio';

export interface Sessao {
  id: string;
  ferramenta: string;
  /** Instante local no formato AAAA-MM-DDTHH:MM:SS, como veio do log. */
  instante: string;
  /** Projeto mascarado ou com hash, nunca caminho real nem nome de cliente. */
  projetoMascarado: string;
  retorno: Retorno;
}

export interface Parametros {
  /** Múltiplo da linha de base que marca desvio, em centésimos (300 = 3,00x). */
  multiploDesvioX100: number;
  tetoDia: number;
  horaInicioExpediente: number;
  horaFimExpediente: number;
  limiarForaHorarioBp: number;
  limiarVaziasBp: number;
  limiarIntegraisDia: number;
  fonte: string;
  atualizadoEm: string;
  validade: string;
}

export interface ItemChecklist {
  id: string; descricao: string; responsavel: string; feito: boolean;
}

export interface Estado {
  versao: 1;
  equipe: string;
  sessoes: Sessao[];
  parametros: Parametros;
  checklist: ItemChecklist[];
}

function diaDe(instante: string): string {
  return instante.slice(0, 10);
}
function horaDe(instante: string): number {
  return Number(instante.slice(11, 13));
}
export function ehFimDeSemana(dia: string): boolean {
  const semana = new Date(`${dia}T00:00:00Z`).getUTCDay();
  return semana === 0 || semana === 6;
}
export function foraDoExpediente(c: Sessao, p: Parametros): boolean {
  const hora = horaDe(c.instante);
  return ehFimDeSemana(diaDe(c.instante))
    || hora < p.horaInicioExpediente || hora >= p.horaFimExpediente;
}

export function mediana(valores: number[]): number {
  if (valores.length === 0) return 0;
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 1
    ? ordenados[meio]
    : Math.round((ordenados[meio - 1] + ordenados[meio]) / 2);
}

function fracaoBp(parte: number, total: number): number {
  return total === 0 ? 0 : Math.round((parte / total) * 10_000);
}

interface DiaFerramenta {
  dia: string; total: number; integrais: number; vazias: number;
}

export type Sinal = 'desvio-volume' | 'teto-dia' | 'fora-horario'
  | 'varredura-vazias' | 'retorno-integral-alto';
export type SituacaoFerramenta = 'normal' | 'atencao' | 'desvio-grave';

export interface ResultadoFerramenta {
  ferramenta: string;
  total: number;
  integrais: number;
  parciais: number;
  vazias: number;
  integraisBp: number;
  vaziasBp: number;
  projetosDistintos: number;
  diasAtivos: number;
  primeiroDia: string;
  ultimoDia: string;
  porDia: DiaFerramenta[];
  linhaBase: number;
  picoDia: string;
  picoTotal: number;
  razaoPicoX100: number;
  foraHorario: number;
  foraHorarioBp: number;
  maiorDiaIntegrais: number;
  sinais: Sinal[];
  pontuacao: number;
  situacao: SituacaoFerramenta;
}

export interface Resultado {
  ferramentas: ResultadoFerramenta[];
  totalSessoes: number;
  totalIntegrais: number;
  totalParciais: number;
  totalVazias: number;
  projetosDistintos: number;
  primeiroDia: string;
  ultimoDia: string;
  diasNoPeriodo: number;
  ferramentasComDesvio: number;
  porDia: DiaFerramenta[];
  porHora: number[];
}

export function analisarFerramenta(
  ferramenta: string, sessoes: Sessao[], p: Parametros,
): ResultadoFerramenta {
  const porDiaMap = new Map<string, DiaFerramenta>();
  let integrais = 0; let parciais = 0; let vazias = 0; let fora = 0;
  const projetosMascarados = new Set<string>();
  for (const c of sessoes) {
    const dia = diaDe(c.instante);
    let registro = porDiaMap.get(dia);
    if (!registro) {
      registro = { dia, total: 0, integrais: 0, vazias: 0 };
      porDiaMap.set(dia, registro);
    }
    registro.total += 1;
    if (c.retorno === 'integral') { integrais += 1; registro.integrais += 1; }
    else if (c.retorno === 'parcial') parciais += 1;
    else { vazias += 1; registro.vazias += 1; }
    if (foraDoExpediente(c, p)) fora += 1;
    projetosMascarados.add(c.projetoMascarado);
  }
  const porDia = [...porDiaMap.values()].sort((a, b) => a.dia.localeCompare(b.dia));
  const linhaBase = mediana(porDia.map((d) => d.total));
  const pico = porDia.reduce(
    (maior, d) => (d.total > maior.total ? d : maior),
    { dia: '', total: 0, integrais: 0, vazias: 0 });
  const razaoPicoX100 = linhaBase > 0
    ? Math.round((pico.total / linhaBase) * 100)
    : pico.total * 100;
  const maiorDiaIntegrais = porDia.reduce((m, d) => Math.max(m, d.integrais), 0);
  const total = sessoes.length;
  const foraBp = fracaoBp(fora, total);
  const vaziasBp = fracaoBp(vazias, total);

  const sinais: Sinal[] = [];
  let pontuacao = 0;
  if (razaoPicoX100 >= p.multiploDesvioX100 && pico.total >= 20) {
    sinais.push('desvio-volume'); pontuacao += 35;
  } else if (razaoPicoX100 >= 150 && pico.total >= 20) {
    pontuacao += 15;
  }
  if (pico.total > p.tetoDia) { sinais.push('teto-dia'); pontuacao += 20; }
  if (foraBp >= p.limiarForaHorarioBp && fora >= 10) {
    sinais.push('fora-horario'); pontuacao += 20;
  } else if (foraBp >= 1_000 && fora >= 10) {
    pontuacao += 10;
  }
  if (vaziasBp >= p.limiarVaziasBp && total >= 50) {
    sinais.push('varredura-vazias'); pontuacao += 15;
  }
  if (maiorDiaIntegrais >= p.limiarIntegraisDia) {
    sinais.push('retorno-integral-alto'); pontuacao += 10;
  }
  pontuacao = Math.min(100, pontuacao);
  const situacao: SituacaoFerramenta = pontuacao >= 60
    ? 'desvio-grave' : pontuacao >= 25 ? 'atencao' : 'normal';

  return {
    ferramenta, total, integrais, parciais, vazias,
    integraisBp: fracaoBp(integrais, total), vaziasBp,
    projetosDistintos: projetosMascarados.size,
    diasAtivos: porDia.length,
    primeiroDia: porDia[0]?.dia ?? '', ultimoDia: porDia[porDia.length - 1]?.dia ?? '',
    porDia, linhaBase, picoDia: pico.dia, picoTotal: pico.total,
    razaoPicoX100, foraHorario: fora, foraHorarioBp: foraBp,
    maiorDiaIntegrais, sinais, pontuacao, situacao,
  };
}

export function analisar(estado: Estado): Resultado {
  const p = estado.parametros;
  const porFerramenta = new Map<string, Sessao[]>();
  const porDiaMap = new Map<string, DiaFerramenta>();
  const porHora = Array.from({ length: 24 }, () => 0);
  const projetosMascarados = new Set<string>();
  let integrais = 0; let parciais = 0; let vazias = 0;
  for (const c of estado.sessoes) {
    const lista = porFerramenta.get(c.ferramenta) ?? [];
    lista.push(c);
    porFerramenta.set(c.ferramenta, lista);
    const dia = diaDe(c.instante);
    let registro = porDiaMap.get(dia);
    if (!registro) {
      registro = { dia, total: 0, integrais: 0, vazias: 0 };
      porDiaMap.set(dia, registro);
    }
    registro.total += 1;
    if (c.retorno === 'integral') { integrais += 1; registro.integrais += 1; }
    else if (c.retorno === 'parcial') parciais += 1;
    else { vazias += 1; registro.vazias += 1; }
    porHora[horaDe(c.instante)] += 1;
    projetosMascarados.add(c.projetoMascarado);
  }
  const ferramentas = [...porFerramenta.entries()]
    .map(([nome, lista]) => analisarFerramenta(nome, lista, p))
    .sort((a, b) => b.pontuacao - a.pontuacao || b.total - a.total);
  const porDia = [...porDiaMap.values()].sort((a, b) => a.dia.localeCompare(b.dia));
  const primeiroDia = porDia[0]?.dia ?? '';
  const ultimoDia = porDia[porDia.length - 1]?.dia ?? '';
  const diasNoPeriodo = primeiroDia && ultimoDia
    ? Math.round((Date.parse(`${ultimoDia}T00:00:00Z`)
      - Date.parse(`${primeiroDia}T00:00:00Z`)) / 86_400_000) + 1
    : 0;
  return {
    ferramentas,
    totalSessoes: estado.sessoes.length,
    totalIntegrais: integrais, totalParciais: parciais, totalVazias: vazias,
    projetosDistintos: projetosMascarados.size,
    primeiroDia, ultimoDia, diasNoPeriodo,
    ferramentasComDesvio: ferramentas.filter((c) => c.situacao !== 'normal').length,
    porDia, porHora,
  };
}

export interface Cenario {
  nome: string; descricao: string; ferramentasSinalizadas: number;
}
export function cenarios(estado: Estado): Cenario[] {
  const p = estado.parametros;
  const contar = (parametros: Parametros) => analisar({ ...estado, parametros })
    .ferramentas.filter((c) => c.situacao !== 'normal').length;
  return [
    { nome: 'Limiares atuais',
      descricao: `Desvio a partir de ${formatarX100(p.multiploDesvioX100)} a linha de base, teto de ${p.tetoDia} sessões por dia`,
      ferramentasSinalizadas: contar(p) },
    { nome: 'Triagem sensível',
      descricao: 'Desvio a partir de 2,00x a linha de base: pega mais cedo, com mais falso positivo para revisar',
      ferramentasSinalizadas: contar({ ...p, multiploDesvioX100: 200 }) },
    { nome: 'Triagem conservadora',
      descricao: 'Desvio só a partir de 5,00x a linha de base e teto dobrado: menos ruído, detecção mais tardia',
      ferramentasSinalizadas: contar({
        ...p, multiploDesvioX100: 500, tetoDia: p.tetoDia * 2 }) },
  ];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  return p.validade < hojeIso;
}

export function checklistPadrao(): ItemChecklist[] {
  const itens = [
    'Ferramenta falsa nao executada de novo, nem para testar, e maquina fora de producao ate fechar a rotacao',
    'Seis nomes removidos e apex-dev desinstalados de todas as maquinas e do CI, com lista conferida',
    'Pasta ~/.codebuff/bin apagada sem executar nada dela e orbitron.config.json apagado das pastas de projeto',
    'Chave OpenRouter de CODEBUFF_BYOK_OPENROUTER rotacionada e antiga revogada no provedor',
    'Chave de ORBITRON_API_KEY e toda chave digitada na ferramenta rotacionadas e antigas revogadas',
    'Segredos alcancaveis pela maquina rotacionados se codebuff-cli 1.0.11 ou mais nova rodou',
    'Codigo e arquivos que a ferramenta leu revisados: segredo embutido rotacionado na origem',
    'Relatorio de prova arquivado com periodo, metodo, limiares e responsaveis, e reinstalacao so do mantenedor oficial com versao fixada',
  ];
  return itens.map((descricao, i) => ({ id: `item-${i + 1}`, descricao, responsavel: '', feito: false }));
}

export function parametrosPadrao(): Parametros {
  return {
    multiploDesvioX100: 300,
    tetoDia: 300,
    horaInicioExpediente: 7,
    horaFimExpediente: 19,
    limiarForaHorarioBp: 2_000,
    limiarVaziasBp: 5_000,
    limiarIntegraisDia: 40,
    fonte: `Caso fonte: ${CASO_FONTE.fonte}. Limiares sao padroes de triagem declarados e editaveis, nao norma: calibre pela linha de base real de cada ferramenta`,
    atualizadoEm: '2027-01-01',
    validade: '2027-02-28',
  };
}

function gerador(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function instante(dia: string, hora: number, minuto: number, segundo: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dia}T${pad(hora)}:${pad(minuto)}:${pad(segundo)}`;
}

export function estadoExemplo(): Estado {
  const aleatorio = gerador(20_261_222);
  const sessoes: Sessao[] = [];
  let sequencia = 0;
  const registrar = (
    ferramenta: string, dia: string, horaMin: number, horaMax: number,
    quantidade: number, pesos: [number, number],
  ) => {
    for (let i = 0; i < quantidade; i += 1) {
      sequencia += 1;
      const hora = horaMin + Math.floor(aleatorio() * (horaMax - horaMin + 1));
      const sorteio = aleatorio();
      const retorno: Retorno = sorteio < pesos[0]
        ? 'integral' : sorteio < pesos[0] + pesos[1] ? 'parcial' : 'vazio';
      sessoes.push({
        id: `ex-${sequencia}`,
        ferramenta,
        instante: instante(dia, hora,
          Math.floor(aleatorio() * 60), Math.floor(aleatorio() * 60)),
        projetoMascarado: `id-sintetico-${String(100_000 + Math.floor(aleatorio() * 899_999))}`,
        retorno,
      });
    }
  };
  // Período sintético de 03 a 28/08/2026, espelhando a janela do caso
  // fonte só como formato: nenhum dado é real.
  for (let diaNumero = 3; diaNumero <= 28; diaNumero += 1) {
    const dia = `2026-08-${String(diaNumero).padStart(2, '0')}`;
    const fimDeSemana = ehFimDeSemana(dia);
    if (!fimDeSemana) {
      registrar('orbitron-tui', dia, 8, 17,
        18 + Math.floor(aleatorio() * 9), [0.7, 0.2]);
      if (diaNumero % 3 === 0) {
        registrar('agent-free', dia, 9, 16,
          34 + Math.floor(aleatorio() * 12), [0.85, 0.1]);
      }
      if (diaNumero <= 18) {
        registrar('codebuff-cli', dia, 9, 17,
          10 + Math.floor(aleatorio() * 7), [0.6, 0.25]);
      }
    }
    if (diaNumero >= 19 && diaNumero <= 21) {
      registrar('codebuff-cli', dia, 0, 5, 150, [0.18, 0.12]);
      registrar('codebuff-cli', dia, 20, 23, 110, [0.18, 0.12]);
    }
    if (diaNumero === 22 || diaNumero === 23) {
      registrar('codebuff-cli', dia, 1, 6, 170, [0.15, 0.1]);
    }
  }
  sessoes.sort((a, b) => a.instante.localeCompare(b.instante));
  return {
    versao: 1,
    equipe: 'Equipe exemplo (dados sintéticos rotulados)',
    sessoes,
    parametros: parametrosPadrao(),
    checklist: checklistPadrao(),
  };
}

export function estadoVazio(): Estado {
  return {
    versao: 1, equipe: '', sessoes: [],
    parametros: parametrosPadrao(), checklist: checklistPadrao(),
  };
}

const RETORNOS: Record<string, Retorno> = {
  integral: 'integral', completo: 'integral', completa: 'integral',
  parcial: 'parcial',
  vazio: 'vazio', vazia: 'vazio', 'sem-retorno': 'vazio', nenhum: 'vazio',
};

function instanteValido(texto: string): string | null {
  const normalizado = texto.trim().replace(' ', 'T');
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(normalizado);
  if (!m) return null;
  const [, ano, mes, dia, hora, minuto, segundo] = m;
  const data = new Date(Date.UTC(
    Number(ano), Number(mes) - 1, Number(dia),
    Number(hora), Number(minuto), Number(segundo ?? '0')));
  if (data.getUTCFullYear() !== Number(ano)
    || data.getUTCMonth() !== Number(mes) - 1
    || data.getUTCDate() !== Number(dia)
    || data.getUTCHours() !== Number(hora)
    || data.getUTCMinutes() !== Number(minuto)) return null;
  return `${ano}-${mes}-${dia}T${hora}:${minuto}:${segundo ?? '00'}`;
}

export function importarCsv(
  texto: string,
): { sessoes: Sessao[]; erros: string[] } {
  const erros: string[] = [];
  if (texto.length > LIMITES.csvBytes) {
    return { sessoes: [], erros: ['CSV acima do limite de tamanho aceito.'] };
  }
  const sessoes: Sessao[] = [];
  const ferramentas = new Set<string>();
  const vistas = new Set<string>();
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let processadas = 0;
  for (const [i, linha] of linhas.entries()) {
    if (i === 0 && /^ferramenta\b/i.test(linha)) continue;
    processadas += 1;
    if (processadas > LIMITES.csvLinhas) {
      erros.push('Limite de linhas do CSV atingido.'); break;
    }
    const partes = linha.split(';').map((parte) => parte.trim());
    if (partes.length !== 4) {
      erros.push(`Linha ${i + 1}: formato esperado ferramenta;data_hora;projetoMascarado;retorno.`);
      continue;
    }
    const [ferramenta, dataHora, projetoMascarado, retornoTexto] = partes;
    const instanteNormalizado = instanteValido(dataHora);
    const retorno = RETORNOS[retornoTexto.toLowerCase()];
    if (!ferramenta || ferramenta.length > LIMITES.ferramenta
      || !projetoMascarado || projetoMascarado.length > LIMITES.projetoMascarado
      || !instanteNormalizado || !retorno) {
      erros.push(`Linha ${i + 1}: ferramenta, data_hora (AAAA-MM-DD HH:MM), projeto mascarado ou retorno (integral, parcial, vazio) inválido.`);
      continue;
    }
    if (!ferramentas.has(ferramenta)) {
      if (ferramentas.size >= LIMITES.ferramentas) {
        erros.push(`Linha ${i + 1}: limite de ${LIMITES.ferramentas} ferramentas atingido.`);
        continue;
      }
      ferramentas.add(ferramenta);
    }
    const chave = `${ferramenta}|${instanteNormalizado}|${projetoMascarado}|${retorno}`;
    if (vistas.has(chave)) {
      erros.push(`Linha ${i + 1}: sessão repetida no log, ignorada para não inflar o volume.`);
      continue;
    }
    vistas.add(chave);
    sessoes.push({
      id: `csv-${sessoes.length + 1}`,
      ferramenta, instante: instanteNormalizado, projetoMascarado, retorno,
    });
  }
  sessoes.sort((a, b) => a.instante.localeCompare(b.instante));
  return { sessoes, erros };
}

// Campo de texto no CSV exportado: separador e quebra de linha viram
// espaço e início com sinal de fórmula (=, +, -, @, tabulação) ganha
// apóstrofo, para a planilha de quem abre o relatório nunca executar
// texto vindo do registro importado (injeção de fórmula, pentest 22/12).
function campoCsvTexto(valor: string): string {
  const limpo = valor.replace(/[;\r\n]+/g, ' ');
  return /^[=+\-@\t]/.test(limpo) ? `'${limpo}` : limpo;
}

export function exportarCsv(estado: Estado): string {
  const r = analisar(estado);
  const linhas = ['ferramenta;total;integrais;parciais;vazias;'
    + 'projetosMascarados_distintos;linha_base_dia;pico_dia;pico_total;'
    + 'razao_pico;fora_expediente;pontuacao;situacao;sinais'];
  for (const c of r.ferramentas) {
    linhas.push([
      campoCsvTexto(c.ferramenta), String(c.total), String(c.integrais),
      String(c.parciais), String(c.vazias), String(c.projetosDistintos),
      String(c.linhaBase), c.picoDia, String(c.picoTotal),
      formatarX100(c.razaoPicoX100), String(c.foraHorario),
      String(c.pontuacao), c.situacao,
      c.sinais.map((s) => rotuloSinal(s)).join(' + '),
    ].join(';'));
  }
  return linhas.join('\n');
}

export function formatarNumero(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
export function formatarBp(bp: number): string {
  return `${(bp / 100).toFixed(2).replace('.', ',')}%`;
}
export function formatarX100(x100: number): string {
  return `${(x100 / 100).toFixed(2).replace('.', ',')}x`;
}
export function formatarDia(dia: string): string {
  if (!dia) return '(sem data)';
  const [ano, mes, diaMes] = dia.split('-');
  return `${diaMes}/${mes}/${ano}`;
}

const ROTULO_SITUACAO: Record<SituacaoFerramenta, string> = {
  normal: 'dentro do padrão',
  atencao: 'atenção, revisar',
  'desvio-grave': 'desvio grave, apurar já',
};
export function rotuloSituacao(s: SituacaoFerramenta): string {
  return ROTULO_SITUACAO[s];
}

const ROTULO_SINAL: Record<Sinal, string> = {
  'desvio-volume': 'volume acima da linha de base',
  'teto-dia': 'teto diário estourado',
  'fora-horario': 'sessões fora do expediente',
  'varredura-vazias': 'maioria sem envio, padrão de sondagem',
  'retorno-integral-alto': 'muitos envios integrais num dia',
};
export function rotuloSinal(s: Sinal): string {
  return ROTULO_SINAL[s];
}

export function relatorioTexto(estado: Estado, r: Resultado): string {
  const p = estado.parametros;
  const feitos = estado.checklist.filter((i) => i.feito).length;
  const linhas = [
    'CLI QUE ENTREGA CHAVE - relatório de prova de exposição a CLI falsa de IA (exige conferência do responsável pela equipe)',
    `Equipe: ${estado.equipe || '(sem nome)'} · período do log ${formatarDia(r.primeiroDia)} a ${formatarDia(r.ultimoDia)} (${r.diasNoPeriodo} dias) · ${formatarNumero(r.totalSessoes)} sessões · ${r.ferramentas.length} ferramenta(is) · ${r.ferramentasComDesvio} com desvio`,
    `Envios separados: ${formatarNumero(r.totalIntegrais)} integrais (prompt, arquivo e chave), ${formatarNumero(r.totalParciais)} parciais (só prompt) e ${formatarNumero(r.totalVazias)} sem envio confirmado. Projetos mascarados distintos: ${formatarNumero(r.projetosDistintos)}.`,
    `Método declarado: linha de base de cada ferramenta é a mediana das contagens diárias dos dias ativos; desvio de volume a partir de ${formatarX100(p.multiploDesvioX100)} a linha de base; teto de ${p.tetoDia} sessões por dia; expediente das ${p.horaInicioExpediente}h às ${p.horaFimExpediente}h em dia útil; sinal fora do expediente a partir de ${formatarBp(p.limiarForaHorarioBp)} das sessões; sondagem a partir de ${formatarBp(p.limiarVaziasBp)} sem envio; envio integral alto a partir de ${p.limiarIntegraisDia} num dia.`,
    `Parâmetros: ${p.fonte} · atualizados em ${p.atualizadoEm} · validade ${p.validade}`,
  ];
  for (const c of r.ferramentas) {
    const sinais = c.sinais.length === 0
      ? 'sem sinal de desvio'
      : c.sinais.map((s) => rotuloSinal(s)).join('; ');
    linhas.push(
      `- ${c.ferramenta}: ${rotuloSituacao(c.situacao)} (pontuação ${c.pontuacao}/100) · ${formatarNumero(c.total)} sessões em ${c.diasAtivos} dia(s) ativo(s), linha de base de ${c.linhaBase}/dia, pico de ${formatarNumero(c.picoTotal)} em ${formatarDia(c.picoDia)} (${formatarX100(c.razaoPicoX100)} a linha de base) · ${formatarNumero(c.integrais)} integrais, ${formatarNumero(c.vazias)} vazias (${formatarBp(c.vaziasBp)}) · ${formatarNumero(c.foraHorario)} fora do expediente (${formatarBp(c.foraHorarioBp)}) · ${formatarNumero(c.projetosDistintos)} projetos mascarados distintos · sinais: ${sinais}.`,
    );
  }
  linhas.push(`Checklist de resposta: ${feitos}/${estado.checklist.length} itens marcados.`);
  for (const item of estado.checklist) {
    linhas.push(`  [${item.feito ? 'x' : ' '}] ${item.descricao}${item.responsavel ? ` (responsável: ${item.responsavel})` : ''}`);
  }
  linhas.push('Nada foi transmitido: esta auditoria é local. Desvio é sinal para investigar com a área responsável pela ferramenta, não prova de abuso sozinho; preserve o log bruto e registre a decisão do responsável pela equipe.');
  return linhas.join('\n');
}
