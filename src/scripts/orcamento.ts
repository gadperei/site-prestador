import type { Cliente } from '../data/schema';
import {
  fotosPendentes,
  linkWhatsApp,
  montarMensagem,
  validarRespostas,
  type Respostas,
} from '../lib/mensagem';

/** Nome do campo HTML de uma pergunta. Usado pelo componente e pelo script. */
export function nomeCampo(servicoId: string, perguntaId: string): string {
  return `p:${servicoId}:${perguntaId}`;
}

const texto = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v : '');

export function respostasDoFormulario(form: HTMLFormElement, c: Cliente): Respostas {
  const dados = new FormData(form);
  const servicoId = texto(dados.get('servico'));
  const perguntas: Respostas['perguntas'] = {};
  const servico = c.servicos.find((s) => s.id === servicoId);
  for (const p of servico?.perguntas ?? []) {
    const nome = nomeCampo(servicoId, p.id);
    if (p.tipo === 'multipla') {
      const marcadas = dados.getAll(nome).map(texto).filter(Boolean);
      if (marcadas.length) perguntas[p.id] = marcadas;
    } else {
      const valor = texto(dados.get(nome)).trim();
      if (valor) perguntas[p.id] = valor;
    }
  }
  return {
    nome: texto(dados.get('nome')),
    bairro: texto(dados.get('bairro')),
    urgente: { sim: true, nao: false }[texto(dados.get('urgente'))],
    servicoId,
    descricao: texto(dados.get('descricao')),
    perguntas,
  };
}

export function iniciarOrcamento(
  form: HTMLFormElement,
  c: Cliente,
  navegar: (url: string) => void = (url) => {
    window.location.href = url;
  },
): void {
  const erros = form.querySelector<HTMLElement>('[data-erros]')!;
  const enviado = form.parentElement!.querySelector<HTMLElement>('[data-enviado]')!;
  form.hidden = false; // sem JS o formulário fica escondido (sobra o botão do <noscript>)

  form.addEventListener('change', (e) => {
    const alvo = e.target as HTMLInputElement;
    if (alvo.name === 'servico') {
      form.querySelectorAll<HTMLElement>('[data-servico]').forEach((g) => {
        g.hidden = g.dataset.servico !== alvo.value;
      });
    }
    const dica = form.querySelector<HTMLElement>(`[data-dica="${CSS.escape(alvo.name)}"]`);
    if (dica && alvo.type === 'radio') dica.hidden = alvo.value !== '__nao_sei__';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = respostasDoFormulario(form, c);
    const problemas = validarRespostas(r, c);
    if (problemas.length) {
      erros.replaceChildren(...problemas.map((p) => Object.assign(document.createElement('p'), { textContent: p })));
      erros.hidden = false;
      erros.focus();
      return;
    }
    erros.hidden = true;
    const link = linkWhatsApp(c.negocio.whatsapp, montarMensagem(r, c));
    const fotos = fotosPendentes(r, c);
    enviado.querySelector('[data-fotos]')!.textContent = fotos.length
      ? `Agora mande no WhatsApp: ${fotos.map((f) => `foto ${f}`).join(', ')}.`
      : '';
    enviado.querySelector('a[data-reabrir]')!.setAttribute('href', link);
    form.hidden = true;
    enviado.hidden = false;
    navegar(link);
  });
}
