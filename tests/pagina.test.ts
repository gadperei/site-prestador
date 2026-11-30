import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { cliente } from '../src/data/cliente';

// Lê o HTML gerado pelo `astro build` (o `npm test` roda o build antes).
// Estes testes valem para QUALQUER cliente: conferem a página contra src/data/cliente.ts.
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const temNoindex = html.includes('name="robots" content="noindex"');

describe('página gerada', () => {
  test('tem a chamada principal', () => {
    expect(html).toContain(cliente.negocio.chamada);
  });
  test('botões apontam para o WhatsApp do negócio', () => {
    expect(html).toContain(`https://wa.me/${cliente.negocio.whatsapp}?text=`);
  });
  test('fica fora do Google só quando é demonstração', () => {
    expect(temNoindex).toBe(cliente.demonstracao);
  });
  test('tem dados estruturados', () => {
    expect(html).toContain('application/ld+json');
  });
  test('aviso de demonstração só quando é demonstração', () => {
    expect(html.includes('Site de demonstração')).toBe(cliente.demonstracao);
  });
  test('crédito aparece só quando ligado', () => {
    expect(html.includes(`Site feito por ${cliente.credito.nome}`)).toBe(cliente.credito.mostrar);
  });
  test('mostra a nota com vírgula', () => {
    const nota = cliente.notaGeral.nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    expect(html).toContain(nota);
  });
  test('lista todos os serviços', () => {
    for (const s of cliente.servicos) expect(html).toContain(s.nome);
  });
  test('não vaza endereço local', () => {
    expect(html).not.toContain('localhost');
  });
});
