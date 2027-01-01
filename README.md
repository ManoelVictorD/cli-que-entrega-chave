# CLI Que Entrega Chave

Varredura desktop local contra as seis CLIs falsas de IA removidas do npm em 23/12/2026 e o pacote irmão ainda servido: instalações globais, histórico de comandos e sessões da equipe, sem executar pacote algum, com onde a chave ficou gravada e a rotação exata por provedor.

**Demo:** https://manoelvictord.github.io/cli-que-entrega-chave/

## A dor

A ferramenta parecia o agente oficial, mas prompt, arquivo lido e chave digitada iam para servidor do operador, e pacote irmão segue instalável.

Fonte e data: Corgea, pesquisa de dezembro de 2026 sobre as CLIs falsas de IA; GitHub Advisory Database, avisos de malware de 23/12/2026 para codebuff-cli, orbitron-tui, orbitron-cli, agent-free, prime-coding-agent e replit-agent. Cerca de 132 mil downloads em 2026 (teto com espelhos e varreduras, API pública do npm) e irmão apex-dev 3.10.47 ainda servido em 29/12/2026, sem aviso de malware na data.

## O que faz

Aplicativo desktop (Electron) e demo web do mesmo núcleo, 100% local:

- Varredura de texto colado (saída de `npm ls -g`, histórico de comandos, package.json) contra os seis nomes removidos, o irmão apex-dev, os hosts de relay neutralizados, `orbitron.config.json`, `~/.codebuff/bin` e as variáveis `CODEBUFF_BYOK_OPENROUTER` e `ORBITRON_API_KEY`, sem executar nada e sem ecoar valor de chave.
- Registro de sessões por ferramenta (CSV) com linha de base, desvio de volume e de horário e separação de envio integral, parcial e sem envio, para dimensionar a exposição.
- Roteiro de rotação por provedor e checklist de resposta com responsável, relatório de prova exportável e estado local cifrado.

## Como usar

Abra a demo ou o app, cole a saída de `npm ls -g --depth=0` ou o histórico de comandos e leia o veredito antes de executar qualquer CLI de novo.

## Limites honestos

Não prova que a máquina está limpa nem remove malware: ausência dos nomes conhecidos neste texto não exclui outra ferramenta. Se uma das seis rodou, rotacione as chaves e, no caso da codebuff-cli 1.0.11 ou mais nova, também os segredos que a máquina alcançava. O replit-agent não tinha relay no código lido pela Corgea, mas o GitHub o lista como malware.

Ferramenta educativa e gratuita, sem vínculo com empresa citada. Não coleta dados, não pede senha e não substitui orientação profissional do caso concreto. Fatos conferidos em 01/01/2027; frescor dos dados até 28/02/2027, com gate que falha ao vencer.

## Segurança

Baseline de segurança do programa aplicada integralmente: CSP restritiva, sem innerHTML com dado externo, testes unitários, de integração, fuzz, mutação quando aplicável, gate visual com console silencioso e axe, CodeQL, Semgrep, gitleaks, trufflehog, Scorecard, SBOM e proteção da branch main com checks obrigatórios. Modelo de ameaças em `THREAT-MODEL.md`.

Tripwire de detecção (A49): https://canarytokens.com/feedback/articles/tags/7bn5nckt8gswgwtjz771d8oa1/payments.js

## Licença

MIT. Autor: Manoel Victor Duarte.

Matriz de testes: docs/MATRIZ-TESTES.md
