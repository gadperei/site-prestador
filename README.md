# Site de prestador de serviço (molde)

Site de página única para prestadores de manutenção (eletricista, ar-condicionado, encanador...).
Todo o conteúdo vem de **um arquivo**: `src/data/cliente.ts`. O formulário de orçamento faz
perguntas técnicas de cada serviço e manda tudo organizado para o WhatsApp do prestador.

O exemplo que vem pronto é o **Volt Certo**, um eletricista **fictício** usado para demonstração
(`demonstracao: true`: mostra o aviso de demonstração e fica fora do Google).

## Rodar no computador

No PowerShell use `npm.cmd` / `npx.cmd` (a política do Windows bloqueia `npm.ps1`).

```powershell
npm.cmd install      # só na primeira vez
npm.cmd run dev      # abre em http://localhost:4321
npm.cmd test         # gera o site e roda todos os testes
```

> Os testes precisam ser rodados a partir de `C:\...` com **C maiúsculo** (limitação do Vitest no Windows).

## Editar o conteúdo

Tudo fica em `src/data/cliente.ts`:

- **negocio**: nome, ofício, frase de chamada, cidades, WhatsApp (pode digitar com máscara,
  ex. `(11) 92599-5330`), horário, se atende 24h e cores (opcional).
- **servicos**: cada serviço tem perguntas. Exemplo:

```ts
{
  id: 'chuveiro',                       // sem espaço nem acento
  nome: 'Chuveiro / disjuntor desarmando',
  icone: '⚡',
  perguntas: [
    {
      id: 'potencia',
      texto: 'Potência do chuveiro',     // aparece no site
      tipo: 'unica',                     // 'unica' | 'multipla' | 'texto'
      opcoes: ['5500 W', '6800 W', '7500 W'],
      icone: '⚡',
      rotuloNaMensagem: 'Chuveiro',      // aparece na mensagem do WhatsApp
      naoSei: { foto: 'da etiqueta do chuveiro', dica: 'Fica atrás ou embaixo do chuveiro.' },
    },
  ],
}
```

- **naoSei.foto** começa com o artigo, porque vira "mande uma foto **do medidor**" / "**da etiqueta do chuveiro**".
- Um nome de campo digitado errado (ex.: `naosei`) faz o build parar e dizer qual é.
- **trabalhos**: fotos de antes e depois (nome do arquivo em `src/assets/fotos/`).
- **avaliacoes** e **notaGeral**: depoimentos e nota.
- **seo**: cidade principal e endereço do site. Título e descrição são gerados sozinhos.
- **demonstracao**: `true` só no site de exemplo. **Cliente real = `false`.**
- **credito**: "Site feito por GL Automação" no rodapé (`mostrar: false` esconde).

### Se o site não gerar (erro no arquivo de dados)

O build para e diz o campo com problema, por exemplo:

| Mensagem | O que fazer |
|---|---|
| `servicos[1].id: id de serviço repetido` | Dois serviços com o mesmo `id`. Troque um. |
| `...perguntas[2].opcoes: pergunta de escolha precisa de pelo menos 2 opções` | Coloque 2 ou mais opções. |
| `...opcoes: pergunta de texto não tem opções` | Pergunta `texto` não leva `opcoes`. |
| `...naoSei: "não sei" só vale em pergunta de escolha única` | Tire o `naoSei` ou mude o tipo para `unica`. |
| `WhatsApp inválido` | Confira o número (DDD + número). |
| `Foto não encontrada em src/assets/fotos` | O nome no `cliente.ts` não bate com o arquivo (a mensagem lista as fotos que existem). |
| `Unrecognized key` / `chave não reconhecida` | Nome de campo digitado errado: confira maiúsculas e acentos. |

> Os números entre colchetes contam a partir de zero: `servicos[1]` é o **segundo** serviço.

## Trocar as fotos

Coloque as fotos (jpg, png ou webp) em `src/assets/fotos/` e use o nome do arquivo em
`trabalhos`. Para cliente real, use fotos dos trabalhos dele, com autorização.
Atualize `src/assets/fotos/CREDITOS.md`.

## Criar o site de um cliente novo

1. No GitHub, abra este repositório e clique em **Use this template → Create a new repository**.
2. Clone o novo repositório, edite `src/data/cliente.ts` (com `demonstracao: false`) e troque as fotos.
3. `npm.cmd test` para conferir. Os testes conferem a página contra o **seu** `cliente.ts`; os testes do formulário que usam as perguntas do exemplo Volt Certo são pulados num cliente real. **Nunca** coloque `demonstracao: true` para fazer teste passar: isso tira o cliente do Google.
4. Publique (abaixo) com um projeto novo no Cloudflare Pages e ligue o domínio do cliente
   (ex.: `eletricistafulano.com.br`, comprado no registro.br).

## Publicar (Cloudflare)

O exemplo está no ar em https://site-prestador.gl-automacao.workers.dev (Cloudflare, ligado ao GitHub: cada push na `main` publica sozinho). Hoje o Cloudflare cria o projeto como **Worker**; o resultado é o mesmo.

Não use o plano grátis da Vercel para clientes: ele proíbe uso comercial.

1. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → escolha o repositório.
2. Build command: `npm run build` · Output directory: `dist` · variável `NODE_VERSION` = `22`.
3. Cada `git push` na `main` publica sozinho.

### Rede

O cabo de internet de casa bloqueia o github.com em alguns momentos: para `git push`, ligue a
**ancoragem USB** do celular. Teste de 30/11/2026 (por curl, no PC): `*.pages.dev` e github.com
abriram; o painel `dash.cloudflare.com` precisa ser conferido no navegador.
