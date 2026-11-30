import type { Cliente, Pergunta, Servico } from '../data/schema';

/** Valor da opção "Não sei" no formulário. */
export const NAO_SEI = '__nao_sei__';

export type Respostas = {
  nome: string;
  bairro: string;
  /** undefined = a pessoa não respondeu. */
  urgente?: boolean;
  servicoId: string;
  descricao: string;
  /** Chave = id da pergunta do serviço escolhido. */
  perguntas: Record<string, string | string[]>;
};

function servicoEscolhido(r: Respostas, c: Cliente): Servico | undefined {
  return c.servicos.find((s) => s.id === r.servicoId);
}

export function validarRespostas(r: Respostas, c: Cliente): string[] {
  const erros: string[] = [];
  if (!r.nome.trim()) erros.push('Informe seu nome.');
  if (!r.bairro.trim()) erros.push('Informe seu bairro ou cidade.');
  if (!servicoEscolhido(r, c)) erros.push('Escolha o serviço.');
  return erros;
}

function valorNaMensagem(p: Pergunta, resposta: string | string[] | undefined): string {
  if (resposta === undefined) return '';
  if (Array.isArray(resposta)) return resposta.map((x) => x.trim()).filter(Boolean).join(', ');
  if (resposta === NAO_SEI) return p.naoSei ? `não sei (vou mandar foto ${p.naoSei.foto})` : 'não sei';
  return resposta.trim();
}

export function montarMensagem(r: Respostas, c: Cliente): string {
  const servico = servicoEscolhido(r, c);
  const cabecalho = [`👤 Nome: ${r.nome.trim()}`, `📍 ${r.bairro.trim()}`];
  if (r.urgente !== undefined) cabecalho.push(r.urgente ? '🚨 Urgente' : '🕒 Sem urgência');
  const linhas = [
    'Olá! Vim pelo site e quero um orçamento.',
    '',
    cabecalho.join(' · '),
    `🔧 Serviço: ${servico?.nome ?? ''}`,
  ];
  for (const p of servico?.perguntas ?? []) {
    const valor = valorNaMensagem(p, r.perguntas[p.id]);
    if (valor) linhas.push(`${p.icone} ${p.rotuloNaMensagem}: ${valor}`);
  }
  const detalhes = r.descricao.trim();
  if (detalhes) linhas.push(`📝 Detalhes: ${detalhes}`);
  return linhas.join('\n');
}

export function fotosPendentes(r: Respostas, c: Cliente): string[] {
  return (servicoEscolhido(r, c)?.perguntas ?? [])
    .filter((p) => p.naoSei && r.perguntas[p.id] === NAO_SEI)
    .map((p) => p.naoSei!.foto);
}

export function linkWhatsApp(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
