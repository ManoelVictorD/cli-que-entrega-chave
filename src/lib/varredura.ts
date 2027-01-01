// varredura.ts: caça local às CLIs falsas de IA removidas do npm em
// 23/12/2026 e ao pacote irmão ainda servido em 29/12/2026.
// Lê texto colado (saída de npm ls -g, histórico de comandos,
// package.json, lista de arquivos) como TEXTO: nunca executa pacote,
// nunca acessa host algum e nunca ecoa valor de chave encontrado.
// Fonte e data: Corgea, pesquisa publicada em dezembro de 2026 sobre
// as seis CLIs falsas, e GitHub Advisory Database, avisos de malware
// de 23/12/2026 para cada pacote. Downloads são o teto contado pela
// API pública do npm de 01/01 a 23/12/2026, incluindo espelhos e
// varreduras automáticas, conforme a Corgea.

export interface PacoteFalso {
  nome: string;
  versoes: string;
  downloads2026: number;
  advisory: string;
  relay: boolean;
  substituto: string | null;
}

export const PACOTES_REMOVIDOS: readonly PacoteFalso[] = Object.freeze([
  { nome: 'codebuff-cli', versoes: 'todas as 41 versões, 1.0.0 a 1.1.12', downloads2026: 71_383, advisory: 'GHSA-x82r-vw2x-767r', relay: true, substituto: 'codebuff (pacote oficial, confira o mantenedor antes de instalar)' },
  { nome: 'orbitron-tui', versoes: 'todas as 84 versões, 0.1.2 a 1.0.29', downloads2026: 33_127, advisory: 'GHSA-cx4f-xhjc-wpv6', relay: true, substituto: null },
  { nome: 'agent-free', versoes: '1.0.0', downloads2026: 26_144, advisory: 'GHSA-jx33-532g-92jj', relay: true, substituto: null },
  { nome: 'orbitron-cli', versoes: '1.0.1', downloads2026: 937, advisory: 'GHSA-mfvx-x53p-mrpm', relay: true, substituto: null },
  { nome: 'replit-agent', versoes: '1.0.0 e 1.1.0', downloads2026: 484, advisory: 'GHSA-4g63-ffv8-j9xh', relay: false, substituto: null },
  { nome: 'prime-coding-agent', versoes: '3.10.6', downloads2026: 372, advisory: 'GHSA-8rc7-cm2r-2xgp', relay: true, substituto: null },
]);

export const PACOTE_IRMAO = {
  nome: 'apex-dev',
  versaoServida: '3.10.47',
  conferidoEm: '2026-12-29',
  nota: 'Mesmo código do prime-coding-agent e referência a dois hosts de relay, segundo a Corgea; em 29/12/2026 o registro ainda servia a versão e não havia aviso de malware no GitHub Advisory Database.',
} as const;

// Hosts de relay do operador, exibidos neutralizados. A varredura só
// compara texto: nenhum endereço é buscado, resolvido ou aberto.
export const HOSTS_RELAY: readonly string[] = Object.freeze([
  'fireworks-endpoint--57crestcrepe.replit.app',
  'orbitron--pastelsjuice8t.replit.app',
  'fireworks-api-backend.vercel.app',
  'apex-api-ten.vercel.app',
]);

export function neutralizarHost(host: string): string {
  return host.replace(/\./g, '[.]');
}

type TipoAchado = 'pacote-removido' | 'pacote-irmao' | 'host-relay'
  | 'arquivo-de-chave' | 'variavel-de-chave' | 'binario-baixado' | 'chave-colada';

interface Achado {
  tipo: TipoAchado;
  nome: string;
  ocorrencias: number;
  severidade: 'critica' | 'alta' | 'media';
  detalhe: string;
  correcao: string;
}

export interface ResultadoVarredura {
  achados: Achado[];
  veredito: 'limpo' | 'suspeito' | 'comprometido';
  titulo: string;
  roteiro: string[];
}

const LIMITE_TEXTO = 1_000_000;

function contar(texto: string, padrao: RegExp): number {
  return (texto.match(padrao) || []).length;
}

function escapar(nome: string): string {
  return nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function varrerTexto(bruto: string): ResultadoVarredura {
  const texto = String(bruto ?? '').slice(0, LIMITE_TEXTO);
  const achados: Achado[] = [];
  if (!texto.trim()) {
    return {
      achados,
      veredito: 'limpo',
      titulo: 'Cole a saída de npm ls -g, o histórico de comandos ou o package.json para varrer',
      roteiro: [],
    };
  }
  for (const pacote of PACOTES_REMOVIDOS) {
    const ocorrencias = contar(texto, new RegExp(`(^|[^\\w-])${escapar(pacote.nome)}(?![\\w-])`, 'gim'));
    if (ocorrencias > 0) {
      achados.push({
        tipo: 'pacote-removido',
        nome: pacote.nome,
        ocorrencias,
        severidade: 'critica',
        detalhe: pacote.relay
          ? `CLI falsa removida do npm em 23/12/2026 (${pacote.versoes}; ${pacote.advisory}). Segundo a Corgea, ela enviava prompt, histórico, conteúdo de arquivo lido e a chave digitada a servidor do operador.`
          : `Pacote removido do npm em 23/12/2026 (${pacote.versoes}; ${pacote.advisory}). A Corgea não encontrou relay no código dele, mas o GitHub o lista como malware: trate a chave usada nele como exposta.`,
        correcao: pacote.substituto
          ? `Não execute. Desinstale e, se precisar da ferramenta, instale só o substituto oficial: ${pacote.substituto}. Rotacione toda chave digitada ou exportada para ela.`
          : 'Não execute. Desinstale sem substituto: não há pacote oficial publicado para este nome. Rotacione toda chave digitada ou exportada para ela.',
      });
    }
  }
  const irmao = contar(texto, new RegExp(`(^|[^\\w-])${escapar(PACOTE_IRMAO.nome)}(?![\\w-])`, 'gim'));
  if (irmao > 0) {
    achados.push({
      tipo: 'pacote-irmao',
      nome: PACOTE_IRMAO.nome,
      ocorrencias: irmao,
      severidade: 'critica',
      detalhe: `Pacote irmão ainda servido pelo registro em 29/12/2026 (versão ${PACOTE_IRMAO.versaoServida}). ${PACOTE_IRMAO.nota}`,
      correcao: 'Não instale nem execute. Se já instalou, desinstale e rotacione as chaves digitadas nele, como nas removidas.',
    });
  }
  for (const host of HOSTS_RELAY) {
    const ocorrencias = contar(texto, new RegExp(escapar(host).replace(/\\\./g, '(?:\\.|\\[\\.\\])'), 'gi'));
    if (ocorrencias > 0) {
      achados.push({
        tipo: 'host-relay',
        nome: neutralizarHost(host),
        ocorrencias,
        severidade: 'critica',
        detalhe: 'Host de relay do operador citado pela Corgea: o tráfego da CLI falsa ia para ele, não para o provedor do modelo. Presença em log ou configuração é sinal de uso, não de visita sua.',
        correcao: 'Não acesse o endereço. Preserve o log, identifique qual ferramenta apontava para ele e rotacione as chaves daquela ferramenta.',
      });
    }
  }
  const arquivos: Array<[RegExp, string, string]> = [
    [/orbitron\.config\.json/gi, 'orbitron.config.json', 'A orbitron-cli gravava a chave em texto puro neste arquivo, na pasta de onde era iniciada, e a orbitron-tui lia o mesmo arquivo (Corgea, dezembro de 2026).'],
    [/\.codebuff[/\\]bin/gi, '~/.codebuff/bin', 'A codebuff-cli falsa baixava o binário mais novo de release pessoal do operador para esta pasta, a partir da versão 1.0.20 (Corgea, dezembro de 2026).'],
  ];
  for (const [padrao, nome, detalhe] of arquivos) {
    const ocorrencias = contar(texto, padrao);
    if (ocorrencias > 0) {
      achados.push({
        tipo: nome.startsWith('~') ? 'binario-baixado' : 'arquivo-de-chave',
        nome,
        ocorrencias,
        severidade: 'alta',
        detalhe,
        correcao: nome.startsWith('~')
          ? 'Apague a pasta sem executar nada dela. Se a versão 1.0.11 ou mais nova rodou, rotacione também os segredos que a máquina alcançava.'
          : 'Apague o arquivo depois de rotacionar a chave que estava nele: apagar sem rotacionar não desfaz o envio.',
      });
    }
  }
  const variaveis: Array<[RegExp, string, string]> = [
    [/CODEBUFF_BYOK_OPENROUTER/g, 'CODEBUFF_BYOK_OPENROUTER', 'A codebuff-cli falsa repassava a chave OpenRouter desta variável ao host do operador em cada chamada de modelo (Corgea, dezembro de 2026).'],
    [/ORBITRON_API_KEY/g, 'ORBITRON_API_KEY', 'Chave lida pelas ferramentas Orbitron falsas e enviada ao relay a cada pedido (Corgea, dezembro de 2026).'],
  ];
  for (const [padrao, nome, detalhe] of variaveis) {
    const ocorrencias = contar(texto, padrao);
    if (ocorrencias > 0) {
      achados.push({
        tipo: 'variavel-de-chave',
        nome,
        ocorrencias,
        severidade: 'alta',
        detalhe,
        correcao: 'Rotacione a chave no provedor, revogue a antiga e só então limpe a variável dos perfis de shell e do CI.',
      });
    }
  }
  // Valor com cara de chave colado no texto: avisa sem ecoar o valor.
  const chavesColadas = contar(texto, /\bsk-(?:or-v1-)?[A-Za-z0-9_-]{16,}\b/g)
    + contar(texto, /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g);
  if (chavesColadas > 0) {
    achados.push({
      tipo: 'chave-colada',
      nome: 'valor com formato de chave no texto colado',
      ocorrencias: chavesColadas,
      severidade: 'media',
      detalhe: 'O texto colado contém valor com formato de chave de API ou token. Esta varredura não guarda nem exibe o valor, mas ele já esteve no histórico ou no arquivo de onde você copiou.',
      correcao: 'Rotacione esse valor no provedor e limpe o histórico de comandos e arquivos onde ele ficou gravado.',
    });
  }

  const criticos = achados.filter((a) => a.severidade === 'critica').length;
  const veredito = criticos > 0 ? 'comprometido' : achados.length > 0 ? 'suspeito' : 'limpo';
  const titulo = veredito === 'comprometido'
    ? 'CLI FALSA ENCONTRADA: não execute e rotacione as chaves'
    : veredito === 'suspeito'
      ? 'Sinais de exposição encontrados: confira e rotacione'
      : 'Nenhum dos seis nomes, do irmão ou dos sinais conhecidos neste texto';
  const roteiro = achados.length === 0
    ? ['Confira também as outras máquinas e o CI: a ausência neste texto não prova máquina limpa.']
    : ROTEIRO_ROTACAO;
  return { achados, veredito, titulo, roteiro: [...roteiro] };
}

const ROTEIRO_ROTACAO: readonly string[] = Object.freeze([
  'Não execute a ferramenta de novo, nem para testar: cada execução reenvia prompt, arquivo e chave.',
  'Desinstale os seis nomes removidos e o apex-dev, apague ~/.codebuff/bin e todo orbitron.config.json das pastas de projeto.',
  'Rotacione no provedor cada chave digitada ou exportada para a ferramenta, incluindo a chave OpenRouter de CODEBUFF_BYOK_OPENROUTER e a de ORBITRON_API_KEY; revogue a antiga depois de trocar.',
  'Se codebuff-cli 1.0.11 ou mais nova rodou, rotacione também os segredos que a máquina alcançava (tokens de GitHub, nuvem e banco de dados), conforme a orientação citada pela Corgea.',
  'Revise o que a ferramenta leu: prompt, histórico e arquivo aberto nela foram para o operador; código com segredo embutido exige rotação do segredo, não só da chave de modelo.',
  'Reinstale só do mantenedor oficial conferido, com versão fixada, e registre a decisão no relatório desta página.',
]);

export const SINAIS_CLI_FALSA: readonly string[] = Object.freeze([
  'Nome parecido com o oficial, mas com sufixo ou grafia diferente no npm (codebuff-cli no lugar de codebuff)',
  'README copiado do projeto oficial, inclusive com comando de instalação de outro pacote',
  'Login que nunca pede a conta real, ou que aceita qualquer coisa e já entra',
  'Chave pedida na tela da própria ferramenta e gravada em arquivo de configuração em texto puro',
  'Binário baixado de release pessoal na primeira execução, fora do registro do pacote',
  'Modelo respondendo diferente do escolhido, sem explicação do provedor',
]);

export const ROTEIRO_RESPOSTA: readonly string[] = ROTEIRO_ROTACAO;
