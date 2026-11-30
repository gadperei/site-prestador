import { describe, expect, test } from 'vitest';
import { normalizarWhatsapp, validarCliente } from '../src/data/schema';
import { cliente } from '../src/data/cliente';

const copia = () => structuredClone(cliente) as any;

describe('normalizarWhatsapp', () => {
  test('aceita número com máscara', () => {
    expect(normalizarWhatsapp('(11) 92599-5330')).toBe('5511925995330');
  });
  test('aceita número com +55 e espaços', () => {
    expect(normalizarWhatsapp('+55 11 92599-5330')).toBe('5511925995330');
  });
  test('mantém número já normalizado', () => {
    expect(normalizarWhatsapp('5511925995330')).toBe('5511925995330');
  });
  test('rejeita número curto', () => {
    expect(() => normalizarWhatsapp('1234')).toThrow(/WhatsApp inválido/);
  });
});

describe('validarCliente', () => {
  test('aceita o arquivo de dados real', () => {
    expect(validarCliente(copia()).negocio.nome).toBe('Volt Certo');
  });

  test('normaliza os números de WhatsApp', () => {
    const c = copia();
    c.negocio.whatsapp = '(11) 92599-5330';
    c.credito.whatsapp = '+55 11 92599-5330';
    const v = validarCliente(c);
    expect(v.negocio.whatsapp).toBe('5511925995330');
    expect(v.credito.whatsapp).toBe('5511925995330');
  });

  test('aplica cores padrão quando ausentes', () => {
    const c = copia();
    delete c.negocio.cores;
    expect(validarCliente(c).negocio.cores).toEqual({ fundo: '#111', destaque: '#ffd400' });
  });

  test('rejeita serviços com id repetido', () => {
    const c = copia();
    c.servicos[1].id = c.servicos[0].id;
    expect(() => validarCliente(c)).toThrow(/servicos/);
  });

  test('rejeita pergunta de texto com opções', () => {
    const c = copia();
    const p = c.servicos[1].perguntas.find((x: any) => x.tipo === 'texto');
    p.opcoes = ['a', 'b'];
    expect(() => validarCliente(c)).toThrow(/servicos/);
  });

  test('rejeita naoSei em pergunta múltipla', () => {
    const c = copia();
    const p = c.servicos[0].perguntas.find((x: any) => x.tipo === 'multipla');
    p.naoSei = { foto: 'x', dica: 'y' };
    expect(() => validarCliente(c)).toThrow(/servicos/);
  });

  test('rejeita pergunta única com uma opção só', () => {
    const c = copia();
    c.servicos[0].perguntas[0].opcoes = ['5500 W'];
    expect(() => validarCliente(c)).toThrow(/servicos/);
  });

  test('rejeita perguntas com id repetido no mesmo serviço', () => {
    const c = copia();
    c.servicos[0].perguntas[1].id = c.servicos[0].perguntas[0].id;
    expect(() => validarCliente(c)).toThrow(/servicos/);
  });
});
