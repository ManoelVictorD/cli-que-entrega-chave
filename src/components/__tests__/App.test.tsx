import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { estadoExemplo } from '../../lib/core';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App CLI Que Entrega Chave', () => {
  it('varredura acusa CLI falsa colada e mostra roteiro de rotação', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const campo = screen.getByLabelText(/Texto para varrer/);
    fireEvent.change(campo, { target: { value: 'codebuff-cli@1.1.12 orbitron.config.json' } });
    expect(screen.getByText(/CLI FALSA ENCONTRADA/)).toBeInTheDocument();
    expect(screen.getByText(/Roteiro de rotação/)).toBeInTheDocument();
    expect(screen.getAllByText(/orbitron\.config\.json/).length).toBeGreaterThan(0);
    fireEvent.change(campo, { target: { value: 'typescript@5.9.3' } });
    expect(screen.getByText(/Nenhum dos seis nomes/)).toBeInTheDocument();
  });
  it('mostra título, caso fonte e exemplo sintético rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('CLI Que');
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    expect(screen.getByLabelText('Equipe'))
      .toHaveValue('Equipe exemplo (dados sintéticos rotulados)');
    expect(screen.getAllByText(/6 pacotes removidos/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/132.447 downloads/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Trilha do período/)).toBeInTheDocument();
  });
  it('mostra veredito, ferramenta em desvio e checklist de resposta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Ferramentas sob registro')).toBeInTheDocument());
    expect(screen.getByText(/1 ferramenta\(is\) com desvio/)).toBeInTheDocument();
    expect(screen.getByText(/codebuff-cli · desvio grave, apurar já/)).toBeInTheDocument();
    expect(screen.getByText(/Checklist de resposta \(0\/8\)/)).toBeInTheDocument();
    expect(screen.getByText(/volume acima da linha de base/)).toBeInTheDocument();
  });
  it('trilha troca o dia em foco e detalhe troca a ferramenta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /03\/08\/2026:/ }));
    expect(screen.getByText(/Dia em foco:/)).toHaveTextContent('03/08/2026');
    fireEvent.click(screen.getByRole('button', { name: 'Detalhar orbitron-tui' }));
    expect(screen.getByText(/orbitron-tui: dentro do padrão/)).toBeInTheDocument();
  });
  it('importa CSV do log e exporta resumo', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByText(/Log importado: 1 sessões/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exportar resumo CSV' }));
    expect(screen.getByText(/Resumo por ferramenta exportado em CSV/)).toBeInTheDocument();
  });
  it('CSV inválido mostra erro sem quebrar a tela', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const csv = screen.getByLabelText(/CSV \(ferramenta/);
    fireEvent.change(csv, { target: { value: 'lixo;sem;formato' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Ferramentas sob registro')).toBeInTheDocument();
  });
  it('relatório de prova abre e fecha', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Relatório de prova' }));
    expect(screen.getByText(/relatório de prova de exposição/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar relatório' }));
    expect(screen.queryByText(/relatório de prova de exposição/)).not.toBeInTheDocument();
  });
  it('começar do zero mostra vazio e exemplo volta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Começar do zero' }));
    expect(screen.getByText(/Auditoria em branco/)).toBeInTheDocument();
    expect(screen.getByText(/Sem log para auditar/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo sintético' }));
    expect(screen.getByText(/Exemplo sintético rotulado carregado/)).toBeInTheDocument();
  });
  it('JSON inválido é recusado', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: '{"versao":9}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/JSON inválido/);
  });
  it('limiares editáveis: múltiplo, teto, expediente, sinais, fonte e datas', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const campos: Array<[RegExp, string]> = [
      [/Múltiplo de desvio/, '250'], [/Teto de sessões por dia/, '400'],
      [/Expediente começa/, '8'], [/Expediente termina/, '18'],
      [/Sinal fora do expediente/, '1500'], [/Sinal de sondagem/, '6000'],
      [/Envios integrais num dia/, '60'],
    ];
    for (const [rotulo, valor] of campos) {
      const campo = screen.getByLabelText(rotulo);
      fireEvent.change(campo, { target: { value: valor } });
      fireEvent.blur(campo);
    }
    await waitFor(() => expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveValue('250'));
    fireEvent.change(screen.getByLabelText('Fonte dos parâmetros'),
      { target: { value: 'Fonte conferida pelo responsável pela equipe' } });
    expect(screen.getByLabelText('Fonte dos parâmetros')).toHaveValue('Fonte conferida pelo responsável pela equipe');
    fireEvent.change(screen.getByLabelText('Atualizados em'), { target: { value: '2026-12-22' } });
    fireEvent.change(screen.getByLabelText('Validade'), { target: { value: '2027-02-28' } });
    expect(screen.getByLabelText('Validade')).toHaveValue('2027-02-28');
    fireEvent.change(screen.getByLabelText('Equipe'), { target: { value: 'Equipe real' } });
    expect(screen.getByLabelText('Equipe')).toHaveValue('Equipe real');
  });
  it('exportar e importar JSON válido, responsável do checklist', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Exportar JSON' }));
    expect(screen.getByText(/Estado exportado em JSON/)).toBeInTheDocument();
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: JSON.stringify(estadoExemplo()) } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByText(/Estado importado do JSON/)).toBeInTheDocument();
    const responsaveis = screen.getAllByPlaceholderText('Responsável');
    fireEvent.change(responsaveis[0], { target: { value: 'responsável pela equipe' } });
    expect(screen.getAllByPlaceholderText('Responsável')[0]).toHaveValue('responsável pela equipe');
  });
  it('campo inválido sugere correção sem aplicar e parâmetros vencidos avisam', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const multiplo = screen.getByLabelText(/Múltiplo de desvio/);
    fireEvent.change(multiplo, { target: { value: '99999' } });
    fireEvent.blur(multiplo);
    // WCAG 3.3.3: o texto inválido fica visível com sugestão de correção
    // conhecida e o valor anterior (300) continua valendo, sem aplicar 99999.
    expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveValue('99999');
    expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Valor inválido: informe um número inteiro de 100 a 5000, por exemplo 300\. O valor anterior continua valendo\./)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Múltiplo de desvio/), { target: { value: '250' } });
    fireEvent.blur(screen.getByLabelText(/Múltiplo de desvio/));
    await waitFor(() => expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveValue('250'));
    expect(screen.queryByText(/Valor inválido/)).not.toBeInTheDocument();
    const vencido = estadoExemplo();
    vencido.parametros.validade = '2020-01-01';
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: JSON.stringify(vencido) } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    await waitFor(() => expect(screen.getByText(/PARÂMETROS VENCIDOS/)).toBeInTheDocument());
  });
  it('checklist marca item e conta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const caixas = screen.getAllByRole('checkbox');
    fireEvent.click(caixas[0]);
    expect(screen.getByText(/Checklist de resposta \(1\/8\)/)).toBeInTheDocument();
  });
});

describe('estados de UI (carregando, vazio, erro, sucesso, desabilitado)', () => {
  it('carregando: skeleton com role=status e aria-busy até o estado salvo abrir', async () => {
    let liberar: (valor: unknown) => void = () => undefined;
    window.cliQueEntregaChave = {
      carregarEstado: () => new Promise((resolve) => { liberar = resolve; }),
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    const { container } = render(<App />);
    expect(screen.getByRole('status', { name: 'Carregando a auditoria salva' })).toBeInTheDocument();
    expect(screen.getByText(/Carregando a auditoria salva/)).toHaveClass('carregando');
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByLabelText('Equipe ou equipe')).not.toBeInTheDocument();
    liberar(null);
    delete window.cliQueEntregaChave;
    await waitFor(() =>
      expect(screen.queryByRole('status', { name: 'Carregando a auditoria salva' })).not.toBeInTheDocument());
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByLabelText('Equipe')).toBeInTheDocument();
  });
  it('vazio: sem log nomeia o vazio e a próxima ação, exemplo preenche', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    expect(screen.queryByText(/Nenhum registro importado ainda/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Começar do zero' }));
    const vazio = screen.getByText(/A auditoria fica vazia/);
    expect(vazio).toHaveClass('vazio');
    expect(vazio).toHaveTextContent(/importar o CSV do log/);
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo sintético' }));
    expect(screen.queryByText(/Nenhum registro importado ainda/)).not.toBeInTheDocument();
  });
  it('erro com recuperação: CSV inválido alerta e o válido limpa o erro', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const csv = screen.getByLabelText(/CSV \(ferramenta/);
    fireEvent.change(csv, { target: { value: 'lixo;sem;formato' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toHaveClass('erro');
    fireEvent.change(csv, {
      target: { value: 'ferramenta;data_hora;projetoMascarado;retorno\norbitron-tui;2026-12-03 09:14;id-1;integral' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/Log importado: 1 sessões/)).toHaveClass('sucesso');
  });
  it('sucesso: confirmação em role=status após importar', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    const sucesso = screen.getByText(/Log importado: 1 sessões/);
    expect(sucesso).toHaveClass('sucesso');
    expect(sucesso).toHaveAttribute('role', 'status');
  });
  it('desabilitado: importar sem entrada fica desabilitado e libera ao digitar', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Equipe')).toBeInTheDocument());
    const importarJson = screen.getByRole('button', { name: 'Importar JSON' });
    expect(importarJson).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Estado em JSON'), { target: { value: '{}' } });
    expect(importarJson).toBeEnabled();
    const importarCsv = screen.getByRole('button', { name: 'Importar CSV' });
    expect(importarCsv).toBeEnabled();
    fireEvent.change(screen.getByLabelText(/CSV \(ferramenta/), { target: { value: '   ' } });
    expect(importarCsv).toBeDisabled();
  });
});
