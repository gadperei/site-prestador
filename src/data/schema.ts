import { z } from 'zod';

/** Deixa só os dígitos e garante o código do Brasil (55) na frente. */
export function normalizarWhatsapp(entrada: string): string {
  let digitos = entrada.replace(/\D/g, '');
  if (digitos.length === 10 || digitos.length === 11) digitos = '55' + digitos;
  if (!/^55\d{10,11}$/.test(digitos)) {
    throw new Error(`WhatsApp inválido: "${entrada}"`);
  }
  return digitos;
}

const whatsapp = z.string().transform((valor, ctx) => {
  try {
    return normalizarWhatsapp(valor);
  } catch (e) {
    ctx.addIssue({ code: 'custom', message: (e as Error).message });
    return z.NEVER;
  }
});

const texto = z.string().trim().min(1, 'não pode ficar vazio');

const pergunta = z
  .strictObject({
    id: texto,
    texto: texto,
    tipo: z.enum(['unica', 'multipla', 'texto']),
    opcoes: z.array(texto).optional(),
    rotuloNaMensagem: texto,
    icone: texto,
    naoSei: z.strictObject({ foto: texto, dica: texto }).optional(),
  })
  .superRefine((p, ctx) => {
    if (p.tipo === 'texto') {
      if (p.opcoes) ctx.addIssue({ code: 'custom', path: ['opcoes'], message: 'pergunta de texto não tem opções' });
    } else if (!p.opcoes || p.opcoes.length < 2) {
      ctx.addIssue({ code: 'custom', path: ['opcoes'], message: 'pergunta de escolha precisa de pelo menos 2 opções' });
    }
    if (p.naoSei && p.tipo !== 'unica') {
      ctx.addIssue({ code: 'custom', path: ['naoSei'], message: '"não sei" só vale em pergunta de escolha única' });
    }
  });

const servico = z
  .strictObject({
    id: texto,
    nome: texto,
    icone: texto,
    perguntas: z.array(pergunta),
  })
  .superRefine((s, ctx) => {
    const vistos = new Set<string>();
    s.perguntas.forEach((p, i) => {
      if (vistos.has(p.id)) {
        ctx.addIssue({ code: 'custom', path: ['perguntas', i, 'id'], message: `id de pergunta repetido: "${p.id}"` });
      }
      vistos.add(p.id);
    });
  });

const schemaCliente = z.strictObject({
  negocio: z.strictObject({
    nome: texto,
    oficio: texto,
    tipoSchema: texto,
    chamada: texto,
    subchamada: texto,
    cidades: z.array(texto).min(1, 'informe pelo menos uma cidade'),
    whatsapp,
    telefoneExibicao: texto,
    horario: texto,
    atende24h: z.boolean(),
    cores: z.strictObject({ fundo: texto, destaque: texto }).default({ fundo: '#111', destaque: '#ffd400' }),
  }),
  servicos: z
    .array(servico)
    .min(1, 'informe pelo menos um serviço')
    .superRefine((lista, ctx) => {
      const vistos = new Set<string>();
      lista.forEach((s, i) => {
        if (vistos.has(s.id)) {
          ctx.addIssue({ code: 'custom', path: [i, 'id'], message: `id de serviço repetido: "${s.id}"` });
        }
        vistos.add(s.id);
      });
    }),
  trabalhos: z.array(
    z.strictObject({ fotoAntes: texto, fotoDepois: texto, legenda: texto, bairro: texto, mes: texto }),
  ),
  avaliacoes: z.array(
    z.strictObject({ nota: z.number().min(1).max(5), texto: texto, nome: texto, cidade: texto }),
  ),
  notaGeral: z.strictObject({ nota: z.number().min(1).max(5), total: z.number().int().min(0), fonte: texto }),
  seo: z.strictObject({
    titulo: texto.optional(),
    descricao: texto.optional(),
    cidadePrincipal: texto,
    url: z.url(),
  }),
  demonstracao: z.boolean(),
  credito: z.strictObject({ mostrar: z.boolean(), nome: texto, whatsapp }),
});

export type Cliente = z.output<typeof schemaCliente>;
export type Servico = Cliente['servicos'][number];
export type Pergunta = Servico['perguntas'][number];
export type TipoPergunta = Pergunta['tipo'];
export type Trabalho = Cliente['trabalhos'][number];
export type Avaliacao = Cliente['avaliacoes'][number];

/** Confere o arquivo de dados e explica o erro com o caminho do campo. */
export type DadosCliente = z.input<typeof schemaCliente>;

export function validarCliente(dados: DadosCliente): Cliente {
  const r = schemaCliente.safeParse(dados);
  if (r.success) return r.data;
  const linhas = r.error.issues.map((i) => `- ${caminho(i.path)}: ${i.message}`);
  throw new Error(`Erro no arquivo de dados do cliente (src/data/cliente.ts):\n${linhas.join('\n')}`);
}

function caminho(path: PropertyKey[]): string {
  return path
    .map((p, i) => (typeof p === 'number' ? `[${p}]` : (i === 0 ? '' : '.') + String(p)))
    .join('');
}
