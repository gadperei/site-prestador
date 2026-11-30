import { describe, expect, test } from 'vitest';
import { voltCerto as cliente } from './fixtures/volt-certo';
import {
  NAO_SEI,
  fotosPendentes,
  linkWhatsApp,
  montarMensagem,
  validarRespostas,
} from '../src/lib/mensagem';
import { exemploSpec } from './fixtures/respostas';

describe('montarMensagem', () => {
  test('gera exatamente o exemplo da spec', () => {
    expect(montarMensagem(exemploSpec(), cliente)).toBe(
      [
        'Olá! Vim pelo site e quero um orçamento.',
        '',
        '👤 Nome: Mariana · 📍 Km 18, Osasco · 🚨 Urgente',
        '🔧 Serviço: Chuveiro / disjuntor desarmando',
        '⚡ Chuveiro: não sei (vou mandar foto da etiqueta do chuveiro)',
        '🔌 Disjuntor: 32 A',
        '⏱ Cai: assim que liga',
        '⚠️ Sinais: chuveiro trocado há pouco',
      ].join('\n'),
    );
  });

  test('omite perguntas sem resposta e mostra Sem urgência', () => {
    const r = exemploSpec();
    r.urgente = false;
    r.perguntas = { disjuntor: '40 A', sinais: [] };
    const m = montarMensagem(r, cliente);
    expect(m).toContain('🕒 Sem urgência');
    expect(m).toContain('🔌 Disjuntor: 40 A');
    expect(m).not.toContain('Chuveiro:');
    expect(m).not.toContain('Cai:');
    expect(m).not.toContain('Sinais:');
  });

  test('junta várias respostas da múltipla com vírgula', () => {
    const r = exemploSpec();
    r.perguntas.sinais = ['cheiro de queimado', 'cai outro disjuntor junto'];
    expect(montarMensagem(r, cliente)).toContain('⚠️ Sinais: cheiro de queimado, cai outro disjuntor junto');
  });

  test('inclui Detalhes quando há descrição', () => {
    const r = exemploSpec();
    r.descricao = '  Cai à noite  ';
    expect(montarMensagem(r, cliente).split('\n').at(-1)).toBe('📝 Detalhes: Cai à noite');
  });

  test('ignora respostas de ids de outro serviço', () => {
    const r = exemploSpec();
    r.perguntas.local = 'cozinha';
    expect(montarMensagem(r, cliente)).not.toContain('cozinha');
  });

  test('apara nome e bairro', () => {
    const r = exemploSpec();
    r.nome = '  Mariana ';
    r.bairro = ' Km 18, Osasco  ';
    expect(montarMensagem(r, cliente)).toContain('👤 Nome: Mariana · 📍 Km 18, Osasco ·');
  });
});

describe('urgência', () => {
  test('não respondida não aparece na mensagem', () => {
    const r = exemploSpec();
    r.urgente = undefined;
    const linha = montarMensagem(r, cliente).split('\n')[2];
    expect(linha).toBe('👤 Nome: Mariana · 📍 Km 18, Osasco');
  });
});

describe('artigo da foto', () => {
  test('usa "do" em palavra masculina', () => {
    const r = { ...exemploSpec(), servicoId: 'falta-energia', perguntas: { geral: NAO_SEI } };
    expect(montarMensagem(r, cliente)).toContain('🔌 Disjuntor geral: não sei (vou mandar foto do quadro de luz)');
  });
});

describe('fotosPendentes', () => {
  test('lista a foto de cada "não sei"', () => {
    expect(fotosPendentes(exemploSpec(), cliente)).toEqual(['da etiqueta do chuveiro']);
  });
  test('mantém a ordem das perguntas', () => {
    const r = exemploSpec();
    r.perguntas.disjuntor = NAO_SEI;
    expect(fotosPendentes(r, cliente)).toEqual(['da etiqueta do chuveiro', 'do disjuntor do chuveiro']);
  });
});

describe('validarRespostas', () => {
  test('aponta nome, bairro e serviço faltando, nessa ordem', () => {
    const r = exemploSpec();
    r.nome = '  ';
    r.bairro = '';
    r.servicoId = 'x';
    expect(validarRespostas(r, cliente)).toEqual([
      'Informe seu nome.',
      'Informe seu bairro ou cidade.',
      'Escolha o serviço.',
    ]);
  });
  test('respostas completas não têm erro', () => {
    expect(validarRespostas(exemploSpec(), cliente)).toEqual([]);
  });
});

describe('linkWhatsApp', () => {
  test('linkWhatsApp codifica caracteres especiais', () => {
    const texto = 'Rua A & B #2 + 50% ? ção 🚿\nlinha 2';
    const link = linkWhatsApp('5511925995330', texto);
    expect(link.startsWith('https://wa.me/5511925995330?text=')).toBe(true);
    expect(new URL(link).searchParams.get('text')).toBe(texto);
  });
});
