import { describe, expect, it } from 'vitest';
import {
  HOSTS_RELAY, PACOTES_REMOVIDOS, PACOTE_IRMAO, neutralizarHost, varrerTexto,
} from '../varredura';

describe('varredura das CLIs falsas', () => {
  it('lista os seis removidos com downloads somando cerca de 132 mil', () => {
    expect(PACOTES_REMOVIDOS).toHaveLength(6);
    const total = PACOTES_REMOVIDOS.reduce((s, p) => s + p.downloads2026, 0);
    expect(total).toBe(132_447);
    expect(PACOTE_IRMAO.nome).toBe('apex-dev');
  });
  it('texto vazio pede a entrada sem inventar achado', () => {
    const r = varrerTexto('   ');
    expect(r.achados).toEqual([]);
    expect(r.titulo).toContain('npm ls -g');
  });
  it('encontra pacote removido em saída de npm ls -g', () => {
    const r = varrerTexto('/usr/local/lib\n├── codebuff-cli@1.1.12\n└── typescript@5.9.3');
    expect(r.veredito).toBe('comprometido');
    expect(r.achados[0].nome).toBe('codebuff-cli');
    expect(r.achados[0].correcao).toContain('codebuff');
    expect(r.roteiro.join(' ')).toContain('OpenRouter');
  });
  it('não confunde o pacote oficial com o falso', () => {
    const r = varrerTexto('{"dependencies":{"codebuff":"1.0.0"}}');
    expect(r.achados).toEqual([]);
    expect(r.veredito).toBe('limpo');
  });
  it('replit-agent entra sem relay inventado', () => {
    const r = varrerTexto('npm install -g replit-agent');
    expect(r.achados[0].detalhe).toContain('não encontrou relay');
  });
  it('irmão apex-dev e host de relay neutralizado', () => {
    const r = varrerTexto(`apex-dev@3.10.47 chamou ${HOSTS_RELAY[2]}`);
    expect(r.achados.map((a) => a.tipo)).toContain('pacote-irmao');
    const host = r.achados.find((a) => a.tipo === 'host-relay');
    expect(host?.nome).toBe(neutralizarHost(HOSTS_RELAY[2]));
    expect(host?.nome).toContain('[.]');
  });
  it('arquivo de chave, variável e binário baixado', () => {
    const r = varrerTexto('orbitron.config.json ORBITRON_API_KEY ~/.codebuff/bin/codebuff CODEBUFF_BYOK_OPENROUTER');
    const tipos = r.achados.map((a) => a.tipo);
    expect(tipos).toContain('arquivo-de-chave');
    expect(tipos).toContain('binario-baixado');
    expect(tipos.filter((t) => t === 'variavel-de-chave')).toHaveLength(2);
    expect(r.veredito).toBe('suspeito');
  });
  it('chave colada avisa sem ecoar o valor', () => {
    const valor = 'sk-or-v1-' + 'a'.repeat(32);
    const r = varrerTexto(`export CHAVE=${valor}`);
    expect(r.achados).toHaveLength(1);
    expect(JSON.stringify(r)).not.toContain(valor);
  });
  it('texto limpo não prova máquina limpa', () => {
    const r = varrerTexto('typescript@5.9.3 vite@6.4.6');
    expect(r.veredito).toBe('limpo');
    expect(r.roteiro.join(' ')).toContain('não prova');
  });
});
