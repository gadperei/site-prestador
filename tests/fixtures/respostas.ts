import { NAO_SEI, type Respostas } from '../../src/lib/mensagem';

/** Respostas do exemplo da spec (seção 7.3). */
export const exemploSpec = (): Respostas => ({
  nome: 'Mariana',
  bairro: 'Km 18, Osasco',
  urgente: true,
  servicoId: 'chuveiro',
  descricao: '',
  perguntas: {
    potencia: NAO_SEI,
    disjuntor: '32 A',
    quando: 'assim que liga',
    sinais: ['chuveiro trocado há pouco'],
  },
});
