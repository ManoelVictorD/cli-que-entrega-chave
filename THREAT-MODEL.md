# Modelo de ameaças: CLI Que Entrega Chave

## Ativos
Código público, integridade da demo, confiança de quem usa a ferramenta e dados que a pessoa cola no próprio aparelho (nunca enviados, nunca executados).

## Ameaças e prevenções
- Injeção e XSS: sem innerHTML com dado externo, saída sempre via textContent, CSP `default-src 'self'` sem unsafe-inline, testes adversários no CI.
- Vazamento de dado pessoal: processamento local, sem rede para terceiros, sem analytics, privacidade documentada em PRIVACY.md. Valor com formato de chave colado gera aviso sem ecoar o valor.
- Dependência comprometida: lockfile, Dependabot, Socket, secret scanning com push protection, Actions fixadas por SHA. A própria dor do produto é dependência falsa: nenhum pacote varrido é executado, instalado ou buscado.
- Host de relay do operador: exibido neutralizado com [.] e nunca acessado, resolvido ou linkado.
- Conteúdo falso ou vencido: fonte e data em cada fato, frescor até 28/02/2027 com gate que falha ao vencer, recorte declarado e valor não publicado como null, nunca zero inventado.
- Cópia ou clone malicioso do repo: tripwire A49 abaixo, plantado idêntico no README, nunca acessado pela equipe.

## Catálogo A57 a A64

- A57, cobertura por catálogo: as ameaças e prevenções acima são a matriz
  viva deste repo; ameaça nova entra com controle e evidência na mesma
  passada, sem declarar cobertura absoluta.
- A58, ASVS por risco: aplicativo local sem conta; o risco tratado é
  vazamento do material colado, com CSP restritiva e saída só por texto.
- A59, LLM e agente: sem LLM próprio; o ativo exposto é a chave usada em
  CLIs de IA falsas, e nenhum valor com formato de chave é ecoado.
- A60, KEV e inventário: Dependabot, Socket, Scorecard e varredura de
  segredos no CI; a base das CLIs falsas tem gate de frescor com data.
- A61, SLSA e proveniência: Actions fixadas por SHA com `actions.lock`,
  SBOM no CI e release pelo workflow `release.yml`.
- A62, superfícies: desktop Electron com trilha própria em
  `docs/DESKTOP.md` (IPC validado, fuses conferidos) e demo web do mesmo
  núcleo; sem cloud, Kubernetes ou IoT.
- A63, humano: host de relay exibido neutralizado e nunca acessado,
  rotação de chave feita pela pessoa dona no provedor, sem promessa de
  remoção automática de malware.
- A64, detecção e resposta exercitada: runbook em `docs/RUNBOOK.md`,
  drill em `docs/DRILL-ROLLBACK.md` e testes adversários de varredura,
  IPC e protocolo em `src/lib/__tests__/`.

Tripwire de detecção (A49): https://canarytokens.com/feedback/articles/tags/7bn5nckt8gswgwtjz771d8oa1/payments.js

## Fora de escopo
Não prova máquina limpa, não remove malware e não rotaciona chave por você: a rotação é feita no provedor, pela pessoa dona da chave.
