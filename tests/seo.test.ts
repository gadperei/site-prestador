import { describe, expect, test } from 'vitest';
import { voltCerto as cliente } from './fixtures/volt-certo';
import type { Cliente } from '../src/data/schema';
import { dadosEstruturados, descricaoPagina, tituloPagina } from '../src/lib/seo';

const variar = (f: (c: Cliente) => void): Cliente => {
  const c = structuredClone(cliente);
  f(c);
  return c;
};

describe('tituloPagina', () => {
  test('ofício, cidade e 24h', () => {
    expect(tituloPagina(cliente)).toBe('Eletricista em Osasco 24h | Volt Certo');
  });
  test('sem 24h', () => {
    expect(tituloPagina(variar((c) => (c.negocio.atende24h = false)))).toBe('Eletricista em Osasco | Volt Certo');
  });
  test('título manual tem prioridade', () => {
    expect(tituloPagina(variar((c) => (c.seo.titulo = 'X')))).toBe('X');
  });
});

describe('descricaoPagina', () => {
  test('gera a descrição padrão', () => {
    expect(descricaoPagina(cliente)).toBe(
      'Volt Certo: eletricista em Osasco, Barueri, Carapicuíba, Cotia. Peça orçamento pelo WhatsApp.',
    );
  });
  test('descrição manual tem prioridade', () => {
    expect(descricaoPagina(variar((c) => (c.seo.descricao = 'Y')))).toBe('Y');
  });
});

describe('dadosEstruturados', () => {
  test('negócio local com telefone, cidades e horário', () => {
    const d = dadosEstruturados(cliente) as any;
    expect(d['@context']).toBe('https://schema.org');
    expect(d['@type']).toBe('Electrician');
    expect(d.name).toBe('Volt Certo');
    expect(d.telephone).toBe('+5511925995330');
    expect(d.url).toBe('https://volt-certo.pages.dev');
    expect(d.areaServed).toHaveLength(4);
    expect(d.areaServed[0]).toEqual({ '@type': 'City', name: 'Osasco' });
    expect(d.openingHours).toBe('Mo-Su 00:00-23:59');
  });
  test('não marca a nota de outro site como avaliação própria (regra do Google)', () => {
    expect(dadosEstruturados(cliente)).not.toHaveProperty('aggregateRating');
  });
  test('sem 24h não declara horário', () => {
    const d = dadosEstruturados(variar((c) => (c.negocio.atende24h = false)));
    expect(d).not.toHaveProperty('openingHours');
  });
});
