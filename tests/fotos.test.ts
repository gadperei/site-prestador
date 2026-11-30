import { describe, expect, test } from 'vitest';
import { resolverFoto } from '../src/lib/fotos';

const falsa = { src: '/x.jpg', width: 10, height: 10, format: 'jpg' } as any;

describe('resolverFoto', () => {
  test('erro claro quando a foto não existe', () => {
    expect(() => resolverFoto('nao-existe.jpg', {})).toThrow(/Foto não encontrada.*nao-existe\.jpg/);
  });
  test('acha a foto pelo nome do arquivo, vindo de import.meta.glob', () => {
    expect(resolverFoto('quadro-antes.jpg', { '/src/assets/fotos/quadro-antes.jpg': falsa })).toBe(falsa);
  });
});
