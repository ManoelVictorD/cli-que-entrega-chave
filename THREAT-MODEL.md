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

Tripwire de detecção (A49): https://canarytokens.com/feedback/articles/tags/7bn5nckt8gswgwtjz771d8oa1/payments.js

## Fora de escopo
Não prova máquina limpa, não remove malware e não rotaciona chave por você: a rotação é feita no provedor, pela pessoa dona da chave.
