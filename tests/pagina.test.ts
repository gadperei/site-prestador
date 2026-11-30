import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { cliente } from '../src/data/cliente';

// Lê o HTML gerado pelo `astro build` (o `npm test` roda o build antes).
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

describe('página gerada', () => {
  test('tem a chamada principal', () => {
    expect(html).toContain('Ficou sem luz? Chego em até 1h.');
  });
  test('botões apontam para o WhatsApp do negócio', () => {
    expect(html).toContain('https://wa.me/5511925995330?text=');
  });
  test('demonstração fica fora do Google', () => {
    expect(html).toContain('name="robots" content="noindex"');
  });
  test('tem dados estruturados', () => {
    expect(html).toContain('application/ld+json');
  });
  test('tem crédito e aviso de demonstração', () => {
    expect(html).toContain('Site feito por GL Automação');
    expect(html).toContain('Site de demonstração');
  });
  test('mostra a nota com vírgula', () => {
    expect(html).toContain('4,9');
  });
  test('lista os 6 serviços', () => {
    for (const s of cliente.servicos) expect(html).toContain(s.nome);
    expect(cliente.servicos).toHaveLength(6);
  });
  test('não vaza endereço local', () => {
    expect(html).not.toContain('localhost');
  });
});
