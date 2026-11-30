import type { ImageMetadata } from 'astro';

/**
 * Acha a foto pelo nome do arquivo. `disponiveis` vem de
 * import.meta.glob('/src/assets/fotos/*', { eager: true, import: 'default' }).
 */
export function resolverFoto(nome: string, disponiveis: Record<string, ImageMetadata>): ImageMetadata {
  const nomes = Object.keys(disponiveis).map((caminho) => caminho.split('/').pop()!);
  const i = nomes.findIndex((n) => n.toLowerCase() === nome.toLowerCase());
  if (i >= 0) return Object.values(disponiveis)[i];
  throw new Error(
    `Foto não encontrada em src/assets/fotos: "${nome}". Fotos que existem: ${nomes.join(', ') || '(nenhuma)'}`,
  );
}
