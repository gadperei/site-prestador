// Tudo o que muda de um cliente para outro fica AQUI.
// Para um cliente novo: troque estes dados e as fotos em src/assets/fotos/.
import { validarCliente } from './schema';

const fotoQuadro = { foto: 'do quadro de luz', dica: 'Abra a tampa do quadro e fotografe todos os disjuntores.' };

export const cliente = validarCliente({
  negocio: {
    nome: 'Volt Certo',
    oficio: 'Eletricista',
    tipoSchema: 'Electrician',
    chamada: 'Ficou sem luz? Chego em até 1h.',
    subchamada: 'Atendimento 24h · Osasco, Barueri, Carapicuíba',
    cidades: ['Osasco', 'Barueri', 'Carapicuíba', 'Cotia'],
    whatsapp: '(11) 92599-5330',
    telefoneExibicao: '(11) 92599-5330',
    horario: 'Seg a dom, 24h',
    atende24h: true,
  },

  servicos: [
    {
      id: 'chuveiro',
      nome: 'Chuveiro / disjuntor desarmando',
      icone: '⚡',
      perguntas: [
        {
          id: 'potencia', texto: 'Potência do chuveiro', tipo: 'unica', icone: '⚡', rotuloNaMensagem: 'Chuveiro',
          opcoes: ['5500 W', '6800 W', '7500 W'],
          naoSei: { foto: 'da etiqueta do chuveiro', dica: 'Fica atrás ou embaixo do chuveiro.' },
        },
        {
          id: 'disjuntor', texto: 'Tamanho do disjuntor do chuveiro', tipo: 'unica', icone: '🔌', rotuloNaMensagem: 'Disjuntor',
          opcoes: ['25 A', '32 A', '40 A', '50 A'],
          naoSei: { foto: 'do disjuntor do chuveiro', dica: 'Fica no quadro de luz; o número está escrito na alavanca.' },
        },
        {
          id: 'quando', texto: 'Quando o disjuntor cai?', tipo: 'unica', icone: '⏱', rotuloNaMensagem: 'Cai',
          opcoes: ['assim que liga', 'depois de uns minutos', 'só no quente', 'sem padrão'],
        },
        {
          id: 'sinais', texto: 'Marque o que acontece', tipo: 'multipla', icone: '⚠️', rotuloNaMensagem: 'Sinais',
          opcoes: ['chuveiro trocado há pouco', 'cheiro de queimado', 'fio escurecido/derretido', 'cai outro disjuntor junto'],
        },
      ],
    },
    {
      id: 'tomada',
      nome: 'Tomada esquentando ou queimada',
      icone: '🔥',
      perguntas: [
        {
          id: 'local', texto: 'Onde fica a tomada?', tipo: 'unica', icone: '📍', rotuloNaMensagem: 'Local',
          opcoes: ['cozinha', 'banheiro', 'lavanderia', 'outro'],
        },
        { id: 'aparelho', texto: 'O que estava ligado nela?', tipo: 'texto', icone: '🔌', rotuloNaMensagem: 'Aparelho' },
        {
          id: 'sinais', texto: 'Marque o que acontece', tipo: 'multipla', icone: '⚠️', rotuloNaMensagem: 'Sinais',
          opcoes: ['escurecida', 'derreteu', 'cheiro de queimado', 'faísca'],
        },
        {
          id: 'amperagem', texto: 'A tomada é de 10 A ou 20 A?', tipo: 'unica', icone: '🔢', rotuloNaMensagem: 'Tomada',
          opcoes: ['10 A', '20 A'],
          naoSei: { foto: 'da tomada', dica: 'Tire de perto, com a tomada aparecendo inteira.' },
        },
      ],
    },
    {
      id: 'falta-energia',
      nome: 'Falta de energia',
      icone: '🔌',
      perguntas: [
        {
          id: 'alcance', texto: 'Só na sua casa ou nos vizinhos também?', tipo: 'unica', icone: '🏘', rotuloNaMensagem: 'Alcance',
          opcoes: ['só na minha casa', 'vizinhos também'],
        },
        {
          id: 'parte', texto: 'Caiu tudo ou só uma parte?', tipo: 'unica', icone: '💡', rotuloNaMensagem: 'Parte',
          opcoes: ['tudo', 'só uma parte'],
        },
        {
          id: 'geral', texto: 'O disjuntor geral está desarmado?', tipo: 'unica', icone: '🔌', rotuloNaMensagem: 'Disjuntor geral',
          opcoes: ['sim', 'não'],
          naoSei: fotoQuadro,
        },
      ],
    },
    {
      id: 'quadro',
      nome: 'Troca de quadro de distribuição',
      icone: '🧰',
      perguntas: [
        {
          id: 'motivo', texto: 'Por que quer trocar?', tipo: 'unica', icone: '❓', rotuloNaMensagem: 'Motivo',
          opcoes: ['reforma', 'disjuntores caindo', 'quadro velho', 'aumento de carga'],
        },
        {
          id: 'dr', texto: 'O quadro tem DR?', tipo: 'unica', icone: '🛡', rotuloNaMensagem: 'DR',
          opcoes: ['sim', 'não'],
          naoSei: fotoQuadro,
        },
      ],
    },
    {
      id: 'instalacao',
      nome: 'Iluminação e instalação nova',
      icone: '💡',
      perguntas: [
        {
          id: 'precisa', texto: 'O que precisa?', tipo: 'multipla', icone: '🛠', rotuloNaMensagem: 'Precisa de',
          opcoes: ['pontos de luz', 'tomadas', 'ar-condicionado', 'outro'],
        },
        {
          id: 'imovel', texto: 'O imóvel está em obra ou pronto?', tipo: 'unica', icone: '🏗', rotuloNaMensagem: 'Imóvel',
          opcoes: ['em obra', 'pronto'],
        },
      ],
    },
    {
      id: 'padrao',
      nome: 'Padrão de entrada (Enel)',
      icone: '🏠',
      perguntas: [
        {
          id: 'situacao', texto: 'Casa nova ou troca?', tipo: 'unica', icone: '🏠', rotuloNaMensagem: 'Padrão',
          opcoes: ['casa nova', 'troca'],
        },
        {
          id: 'ligacao', texto: 'Tipo de ligação', tipo: 'unica', icone: '⚡', rotuloNaMensagem: 'Ligação',
          opcoes: ['monofásica', 'bifásica', 'trifásica'],
          naoSei: { foto: 'do medidor', dica: 'Fotografe o relógio de luz de frente, com a etiqueta legível.' },
        },
      ],
    },
  ],

  trabalhos: [
    {
      fotoAntes: 'quadro-antes.jpg', fotoDepois: 'quadro-depois.jpg',
      legenda: 'Troca de quadro de distribuição', bairro: 'Jd. das Flores, Osasco', mes: 'out/2026',
    },
    {
      fotoAntes: 'padrao-antes.jpg', fotoDepois: 'padrao-depois.jpg',
      legenda: 'Padrão de entrada refeito', bairro: 'Centro, Barueri', mes: 'set/2026',
    },
  ],

  avaliacoes: [
    { nota: 5, texto: 'Chegou rápido num domingo e resolveu o curto.', nome: 'Paulo', cidade: 'Carapicuíba' },
    { nota: 5, texto: 'Trocou o quadro todo, explicou tudo e deixou limpo.', nome: 'Ana', cidade: 'Barueri' },
    { nota: 5, texto: 'Achou o problema do chuveiro na hora e cobrou o combinado.', nome: 'Márcia', cidade: 'Osasco' },
  ],
  notaGeral: { nota: 4.9, total: 120, fonte: 'Google' },

  seo: { cidadePrincipal: 'Osasco', url: 'https://site-prestador.gl-automacao.workers.dev' },

  demonstracao: true,
  credito: { mostrar: true, nome: 'GL Automação', whatsapp: '(11) 92599-5330' },
});
