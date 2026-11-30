import type { Cliente } from '../data/schema';

export function tituloPagina(c: Cliente): string {
  if (c.seo.titulo) return c.seo.titulo;
  const { oficio, nome, atende24h } = c.negocio;
  return `${oficio} em ${c.seo.cidadePrincipal}${atende24h ? ' 24h' : ''} | ${nome}`;
}

export function descricaoPagina(c: Cliente): string {
  if (c.seo.descricao) return c.seo.descricao;
  const { nome, oficio, cidades } = c.negocio;
  return `${nome}: ${oficio.toLowerCase()} em ${cidades.join(', ')}. Peça orçamento pelo WhatsApp.`;
}

/** JSON-LD de negócio local (schema.org) para o Google. */
export function dadosEstruturados(c: Cliente): Record<string, unknown> {
  const n = c.negocio;
  return {
    '@context': 'https://schema.org',
    '@type': n.tipoSchema,
    name: n.nome,
    telephone: '+' + n.whatsapp,
    url: c.seo.url,
    areaServed: n.cidades.map((nome) => ({ '@type': 'City', name: nome })),
    ...(n.atende24h ? { openingHours: 'Mo-Su 00:00-23:59' } : {}),
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: c.notaGeral.nota,
      reviewCount: c.notaGeral.total,
    },
  };
}
