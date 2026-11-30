// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { cliente } from '../src/data/cliente';
import { NAO_SEI, linkWhatsApp, montarMensagem } from '../src/lib/mensagem';
import { iniciarOrcamento, nomeCampo, respostasDoFormulario } from '../src/scripts/orcamento';
import { exemploSpec } from './fixtures/respostas';

// Usa o HTML real gerado pelo `astro build` (o `npm test` roda o build antes).
const html = readFileSync('dist/index.html', 'utf8'); // caminho a partir da raiz do projeto
const secao = html.match(/<section id="orcamento"[\s\S]*?<\/section>/)![0];

// Estes testes usam as perguntas do exemplo Volt Certo; num cliente real eles são pulados
// (a lógica continua coberta por tests/mensagem.test.ts com a cópia congelada do exemplo).
const ehExemplo = cliente.negocio.nome === 'Volt Certo';

let form: HTMLFormElement;

beforeEach(() => {
  document.body.innerHTML = secao;
  form = document.querySelector('form[data-orcamento]')!;
});

const marcar = (name: string, value: string) => {
  const el = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
  if (!el) throw new Error(`campo não encontrado: ${name}=${value}`);
  el.checked = true;
  el.dispatchEvent(new Event('change', { bubbles: true }));
};
const escrever = (name: string, value: string) => {
  form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!.value = value;
};
const preencherExemplo = () => {
  escrever('nome', 'Mariana');
  escrever('bairro', 'Km 18, Osasco');
  marcar('urgente', 'sim');
  marcar('servico', 'chuveiro');
  marcar(nomeCampo('chuveiro', 'potencia'), NAO_SEI);
  marcar(nomeCampo('chuveiro', 'disjuntor'), '32 A');
  marcar(nomeCampo('chuveiro', 'quando'), 'assim que liga');
  marcar(nomeCampo('chuveiro', 'sinais'), 'chuveiro trocado há pouco');
};
const enviar = () => form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

describe.runIf(ehExemplo)('respostasDoFormulario', () => {
  test('lê respostas do serviço escolhido', () => {
    preencherExemplo();
    expect(respostasDoFormulario(form, cliente)).toEqual(exemploSpec());
  });

  test('ignora respostas de serviço não escolhido', () => {
    marcar(nomeCampo('tomada', 'local'), 'cozinha');
    preencherExemplo();
    expect(respostasDoFormulario(form, cliente).perguntas).not.toHaveProperty('local');
  });

  test('multipla vira array', () => {
    preencherExemplo();
    marcar(nomeCampo('chuveiro', 'sinais'), 'cai outro disjuntor junto');
    expect(respostasDoFormulario(form, cliente).perguntas.sinais).toEqual([
      'chuveiro trocado há pouco',
      'cai outro disjuntor junto',
    ]);
  });

  test('urgente não respondido fica indefinido', () => {
    expect(respostasDoFormulario(form, cliente).urgente).toBeUndefined();
  });

  test('urgente "Não" vira false', () => {
    marcar('urgente', 'nao');
    expect(respostasDoFormulario(form, cliente).urgente).toBe(false);
  });
});

describe('sem JavaScript', () => {
  test('o formulário vem escondido no HTML e o botão do WhatsApp fica no <noscript>', () => {
    expect(form.hidden).toBe(true);
    expect(secao).toMatch(/<noscript>[\s\S]*wa\.me[\s\S]*<\/noscript>/);
  });
  test.runIf(ehExemplo)('o script mostra o formulário', () => {
    iniciarOrcamento(form, cliente, vi.fn());
    expect(form.hidden).toBe(false);
  });
});

describe.runIf(ehExemplo)('iniciarOrcamento', () => {
  test('mostra só as perguntas do serviço escolhido', () => {
    iniciarOrcamento(form, cliente, vi.fn());
    marcar('servico', 'tomada');
    expect(form.querySelector<HTMLElement>('[data-servico="tomada"]')!.hidden).toBe(false);
    expect(form.querySelector<HTMLElement>('[data-servico="chuveiro"]')!.hidden).toBe(true);
  });

  test('"Não sei" mostra a dica da foto', () => {
    iniciarOrcamento(form, cliente, vi.fn());
    marcar('servico', 'chuveiro');
    const dica = form.querySelector<HTMLElement>(`[data-dica="${nomeCampo('chuveiro', 'potencia')}"]`)!;
    expect(dica.hidden).toBe(true);
    marcar(nomeCampo('chuveiro', 'potencia'), NAO_SEI);
    expect(dica.hidden).toBe(false);
    expect(dica.textContent).toContain('etiqueta do chuveiro');
    marcar(nomeCampo('chuveiro', 'potencia'), '5500 W');
    expect(dica.hidden).toBe(true);
  });

  test('envio inválido não navega', () => {
    const navegar = vi.fn();
    iniciarOrcamento(form, cliente, navegar);
    enviar();
    expect(navegar).not.toHaveBeenCalled();
    expect(document.querySelector('[role=alert]')!.textContent).toContain('Informe seu nome.');
  });

  test('envio válido abre o WhatsApp com a mensagem e lembra das fotos', () => {
    const navegar = vi.fn();
    iniciarOrcamento(form, cliente, navegar);
    preencherExemplo();
    enviar();
    const esperado = linkWhatsApp('5511925995330', montarMensagem(exemploSpec(), cliente));
    expect(navegar).toHaveBeenCalledWith(esperado);
    const enviado = document.querySelector<HTMLElement>('[data-enviado]')!;
    expect(enviado.hidden).toBe(false);
    expect(enviado.textContent).toContain('Agora mande no WhatsApp: foto da etiqueta do chuveiro.');
    expect(enviado.querySelector('a[data-reabrir]')!.getAttribute('href')).toBe(esperado);
  });
});
