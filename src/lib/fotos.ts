import type { ImageMetadata } from 'astro';

/**
 * Acha a foto pelo nome do arquivo. `disponiveis` vem de
 * import.meta.glob('/src/assets/fotos/*', { eager: true, import: 'default' }).
 */
export function resolverFoto(nome: string, disponiveis: Record<string, ImageMetadata>): ImageMetadata {
  for (const [caminho, foto] of Object.entries(disponiveis)) {
    if (caminho.split('/').pop() === nome) return foto;
  }
  throw new Error(`Foto não encontrada em src/assets/fotos: "${nome}"`);
}
