import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): mesa de inspeção em terminal,
// fundo #f6f1e7, ferrugem #7a2e1d, marcador #b91c1c, trilha de
// dias e relógio de 24 horas; nunca Armadaine, nunca a identidade do
// modelo (quadro de escala verde).
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: mesa de inspeção em terminal', () => {
  it('tokens ferrugem, marcador, fundo e trilha presentes', () => {
    expect(css).toContain('--fundo: #f6f1e7');
    expect(css).toContain('--quadro: #7a2e1d');
    expect(css).toContain('--marcador: #b91c1c');
    expect(css).toContain('.trilha-dias');
    expect(css).toContain('.hora-preenchimento.fora');
    expect(css).toContain('.retorno-barra');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#17452f');
    expect(baixo).not.toContain('#edf1ec');
    expect(baixo).not.toContain('#2f5d8a');
  });
});
