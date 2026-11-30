# Site de prestador (molde) + exemplo "Volt Certo" — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um molde Astro de página única, 100% guiado por um arquivo de dados por cliente, publicado como o site de demonstração do eletricista fictício "Volt Certo", com formulário de orçamento que monta uma mensagem técnica no WhatsApp.

**Architecture:** Astro gera HTML estático. Todo conteúdo vem de `src/data/cliente.ts`, validado por um schema Zod no build (erro claro se algo estiver errado). A lógica da mensagem é TypeScript puro em `src/lib/` (testada com Vitest); o único JS no navegador é o do formulário de orçamento. Publicação no Cloudflare Pages a partir do GitHub.

**Tech Stack:** Astro (versão atual), TypeScript strict, Zod, Vitest (+ happy-dom só no teste do formulário), Cloudflare Pages, GitHub.

**Spec:** `docs/superpowers/specs/2026-11-30-site-eletricista-design.md`

## Global Constraints

- Todo texto visível, README e mensagens de erro em **português do Brasil**.
- Visual "Urgência": fundo `#111`, destaque `#ffd400`, títulos fortes, botões grandes; mobile-first. Referência: `.superpowers/brainstorm/1932-1796058672/content/site-combinado.html` e `orcamento-tecnico.html`.
- Nada específico de cliente fora de `src/data/cliente.ts` e `src/assets/fotos/`. Os componentes nunca mencionam "Volt Certo", "eletricista" ou números de telefone.
- WhatsApp do negócio (exemplo e crédito): exibir `(11) 92599-5330`, link `wa.me/5511925995330`. O número pessoal do autor nunca aparece.
- Crédito do rodapé: "Site feito por GL Automação" + link para o WhatsApp do negócio.
- `demonstracao: true` ⇒ aviso de demonstração visível + `<meta name="robots" content="noindex">`.
- Fotos só com licença de uso comercial (Unsplash/Pexels), registradas em `src/assets/fotos/CREDITOS.md`; nunca fotos de empresas reais.
- Página funciona sem JS (todas as seções e o botão "Chamar no WhatsApp"); só o formulário precisa de JS.
- Hospedagem: Cloudflare Pages (nunca Vercel Hobby: uso comercial).
- Ambiente do autor: Windows. No PowerShell usar `npm.cmd`/`npx.cmd` (política bloqueia `.ps1`). Vitest só roda com o caminho começando em `C:/` maiúsculo. `git push` e acesso a github.com/Cloudflare exigem a ancoragem USB do celular (o cabo bloqueia).
- Git: identidade já configurada (`Gabriel L`, e-mail noreply do GitHub). Mensagens de commit em português, curtas.

## Review Focus

1. **Texto digitado com `&`, `#`, `+`, `?`, acentos, emoji ou quebra de linha** — a mensagem chega inteira no WhatsApp, sem cortar. Teste na Task 3 (`linkWhatsApp codifica caracteres especiais`).
2. **Cliente troca de serviço depois de responder perguntas de outro** — a mensagem só contém as respostas do serviço escolhido. Teste na Task 6 (`ignora respostas de serviço não escolhido`).
3. **Envio sem nome, bairro ou serviço** — o formulário não abre o WhatsApp e mostra o que falta. Testes nas Tasks 3 (`validarRespostas`) e 6.
4. **Número no arquivo de dados digitado com máscara** (`(11) 92599-5330`, `+55 11 ...`) — vira `5511925995330`; número inválido quebra o build com mensagem clara. Teste na Task 2.
5. **Arquivo de dados com erro do autor** (id repetido, pergunta "texto" com opções, foto inexistente) — o build falha dizendo o quê e onde. Testes nas Tasks 2 e 5.

---

### Task 1: Projeto Astro, testes e repositório

**Files:**
- Create: projeto Astro (template minimal, TS strict) em `c:\Users\win\Projetos\sites-prestadores` (pasta já tem `docs/` e `.superpowers/`: aceitar continuar em pasta não vazia)
- Create: `vitest.config.ts`, `tests/sanidade.test.ts`, `.gitignore`
- Modify: `package.json`

- [ ] **Step 1:** Criar o projeto: `npm.cmd create astro@latest . -- --template minimal --typescript strict --install --no-git`. Instalar `zod`; dev: `vitest`, `happy-dom`.
- [ ] **Step 2:** `vitest.config.ts` usando `getViteConfig` de `astro/config`, `test.include: ['tests/**/*.test.ts']`. Scripts em `package.json`: `"test": "astro build && vitest run"`, `"engines": { "node": ">=22" }`. `.gitignore` inclui `node_modules/`, `dist/`, `.astro/`, `.superpowers/`.
- [ ] **Step 3:** `tests/sanidade.test.ts` com `expect(1 + 1).toBe(2)`. Rodar `npm.cmd test` a partir de `C:/Users/win/Projetos/sites-prestadores`. Esperado: build ok, 1 teste passando.
- [ ] **Step 4 (autor, manual):** com o cabo e depois com a ancoragem USB, abrir `https://dash.cloudflare.com` e `https://example.pages.dev` (qualquer site `.pages.dev`). Anotar no README o que abre em cada conexão. Se o Cloudflare não abrir em nenhuma, parar e avisar antes da Task 7.
- [ ] **Step 5:** `git init -b main`, commit `projeto Astro com Vitest`.

---

### Task 2: Schema e arquivo de dados do cliente

**Files:**
- Create: `src/data/schema.ts`, `src/data/cliente.ts`
- Test: `tests/schema.test.ts`

**Interfaces:**
- Produces (em `src/data/schema.ts`):
  - `type TipoPergunta = 'unica' | 'multipla' | 'texto'`
  - `type Pergunta = { id: string; texto: string; tipo: TipoPergunta; opcoes?: string[]; rotuloNaMensagem: string; icone: string; naoSei?: { foto: string; dica: string } }`
  - `type Servico = { id: string; nome: string; icone: string; perguntas: Pergunta[] }`
  - `type Trabalho = { fotoAntes: string; fotoDepois: string; legenda: string; bairro: string; mes: string }` (fotos = nome do arquivo em `src/assets/fotos/`)
  - `type Avaliacao = { nota: number; texto: string; nome: string; cidade: string }`
  - `type Cliente = { negocio: { nome: string; oficio: string; tipoSchema: string; chamada: string; subchamada: string; cidades: string[]; whatsapp: string; telefoneExibicao: string; horario: string; atende24h: boolean; cores: { fundo: string; destaque: string } }; servicos: Servico[]; trabalhos: Trabalho[]; avaliacoes: Avaliacao[]; notaGeral: { nota: number; total: number; fonte: string }; seo: { titulo?: string; descricao?: string; cidadePrincipal: string; url: string }; demonstracao: boolean; credito: { mostrar: boolean; nome: string; whatsapp: string } }`
  - `function normalizarWhatsapp(entrada: string): string` — tira tudo que não é dígito; com 10 ou 11 dígitos, prefixa `55`; resultado precisa ter 12 ou 13 dígitos começando com `55`, senão lança `Error('WhatsApp inválido: "<entrada>"')`.
  - `function validarCliente(dados: unknown): Cliente` — Zod; aplica `normalizarWhatsapp` em `negocio.whatsapp` e `credito.whatsapp`; lança erro com o caminho do campo (ex.: `servicos[0].perguntas[2]: ...`).
- Produces (em `src/data/cliente.ts`): `export const cliente: Cliente = validarCliente({...})`

Regras do schema (além dos tipos): `negocio.cores` é opcional na entrada e o padrão é `{ fundo: '#111', destaque: '#ffd400' }`; ids de serviço únicos; ids de pergunta únicos dentro do serviço; `unica`/`multipla` exigem ≥ 2 `opcoes`; `texto` não pode ter `opcoes` nem `naoSei`; `naoSei` só em `unica`; `nota` de 1 a 5; listas `cidades` e `servicos` não vazias.

- [ ] **Step 1: Testes que falham** em `tests/schema.test.ts`:
  - `normalizarWhatsapp('(11) 92599-5330') === '5511925995330'`; `('+55 11 92599-5330') === '5511925995330'`; `('5511925995330') === '5511925995330'`; `('1234')` lança `/WhatsApp inválido/`.
  - `validarCliente` aceita o `cliente` do arquivo real (importar e revalidar `cliente`).
  - Rejeita (com `toThrow(/servicos/)`) cópia com dois serviços de mesmo id; com pergunta `texto` contendo `opcoes`; com `naoSei` numa pergunta `multipla`; com pergunta `unica` de 1 opção.
- [ ] **Step 2:** `npx.cmd vitest run tests/schema.test.ts` → FAIL (módulo não existe).
- [ ] **Step 3:** Implementar `schema.ts` e escrever `cliente.ts` com o conteúdo abaixo (cópia exata).
- [ ] **Step 4:** Rodar de novo → PASS.
- [ ] **Step 5:** Commit `schema e dados do Volt Certo`.

**Conteúdo de `cliente.ts`** (ids em kebab-case à escolha do implementador):

- negocio: nome `Volt Certo`; oficio `Eletricista`; tipoSchema `Electrician`; chamada `Ficou sem luz? Chego em até 1h.`; subchamada `Atendimento 24h · Osasco, Barueri, Carapicuíba`; cidades `Osasco, Barueri, Carapicuíba, Cotia`; whatsapp `(11) 92599-5330`; telefoneExibicao `(11) 92599-5330`; horario `Seg a dom, 24h`; atende24h `true`.
- seo: cidadePrincipal `Osasco`; url `https://volt-certo.pages.dev` (ajustar na Task 7 se o nome mudar).
- demonstracao `true`; credito `{ mostrar: true, nome: 'GL Automação', whatsapp: '(11) 92599-5330' }`.
- notaGeral `{ nota: 4.9, total: 120, fonte: 'Google' }`.
- avaliacoes (todas nota 5): "Chegou rápido num domingo e resolveu o curto." — Paulo, Carapicuíba · "Trocou o quadro todo, explicou tudo e deixou limpo." — Ana, Barueri · "Achou o problema do chuveiro na hora e cobrou o combinado." — Márcia, Osasco.
- trabalhos: `quadro-antes`/`quadro-depois` "Troca de quadro de distribuição", Jd. das Flores, Osasco, out/2026 · `fiacao-antes`/`fiacao-depois` "Fiação exposta embutida", Centro, Barueri, set/2026 (extensões conforme as fotos baixadas na Task 5).
- servicos (formato: **pergunta** [tipo] (ícone · rótulo na mensagem): opções · naoSei):
  1. **⚡ Chuveiro / disjuntor desarmando**
     - Potência do chuveiro [unica] (⚡ · Chuveiro): `5500 W`, `6800 W`, `7500 W` · naoSei: foto `etiqueta do chuveiro`, dica `Fica atrás ou embaixo do chuveiro.`
     - Tamanho do disjuntor do chuveiro [unica] (🔌 · Disjuntor): `25 A`, `32 A`, `40 A`, `50 A` · naoSei: foto `disjuntor do chuveiro`, dica `Fica no quadro de luz; o número está escrito na alavanca.`
     - Quando o disjuntor cai? [unica] (⏱ · Cai): `assim que liga`, `depois de uns minutos`, `só no quente`, `sem padrão`
     - Marque o que acontece [multipla] (⚠️ · Sinais): `chuveiro trocado há pouco`, `cheiro de queimado`, `fio escurecido/derretido`, `cai outro disjuntor junto`
  2. **🔥 Tomada esquentando ou queimada**
     - Onde fica a tomada? [unica] (📍 · Local): `cozinha`, `banheiro`, `lavanderia`, `outro`
     - O que estava ligado nela? [texto] (🔌 · Aparelho)
     - Marque o que acontece [multipla] (⚠️ · Sinais): `escurecida`, `derreteu`, `cheiro de queimado`, `faísca`
     - A tomada é de 10 A ou 20 A? [unica] (🔢 · Tomada): `10 A`, `20 A` · naoSei: foto `tomada`, dica `Tire de perto, com a tomada aparecendo inteira.`
  3. **🔌 Falta de energia**
     - Só na sua casa ou nos vizinhos também? [unica] (🏘 · Alcance): `só na minha casa`, `vizinhos também`
     - Caiu tudo ou só uma parte? [unica] (💡 · Parte): `tudo`, `só uma parte`
     - O disjuntor geral está desarmado? [unica] (🔌 · Disjuntor geral): `sim`, `não` · naoSei: foto `quadro de luz`, dica `Abra a tampa do quadro e fotografe todos os disjuntores.`
  4. **🧰 Troca de quadro de distribuição**
     - Por que quer trocar? [unica] (❓ · Motivo): `reforma`, `disjuntores caindo`, `quadro velho`, `aumento de carga`
     - O quadro tem DR? [unica] (🛡 · DR): `sim`, `não` · naoSei: foto `quadro de luz`, dica `Abra a tampa do quadro e fotografe todos os disjuntores.`
  5. **💡 Iluminação e instalação nova**
     - O que precisa? [multipla] (🛠 · Precisa de): `pontos de luz`, `tomadas`, `ar-condicionado`, `outro`
     - O imóvel está em obra ou pronto? [unica] (🏗 · Imóvel): `em obra`, `pronto`
  6. **🏠 Padrão de entrada (Enel)**
     - Casa nova ou troca? [unica] (🏠 · Padrão): `casa nova`, `troca`
     - Tipo de ligação [unica] (⚡ · Ligação): `monofásica`, `bifásica`, `trifásica` · naoSei: foto `medidor`, dica `Fotografe o relógio de luz de frente, com a etiqueta legível.`

---

### Task 3: Montagem da mensagem do WhatsApp

**Files:**
- Create: `src/lib/mensagem.ts`
- Test: `tests/mensagem.test.ts`

**Interfaces:**
- Consumes: `Cliente`, `Servico`, `Pergunta` (Task 2).
- Produces:
  - `const NAO_SEI = '__nao_sei__'`
  - `type Respostas = { nome: string; bairro: string; urgente: boolean; servicoId: string; descricao: string; perguntas: Record<string, string | string[]> }`
  - `function validarRespostas(r: Respostas, c: Cliente): string[]` — mensagens: `Informe seu nome.`, `Informe seu bairro ou cidade.`, `Escolha o serviço.` (espaços em branco contam como vazio; serviço inexistente conta como não escolhido).
  - `function montarMensagem(r: Respostas, c: Cliente): string`
  - `function fotosPendentes(r: Respostas, c: Cliente): string[]` — `naoSei.foto` de cada pergunta do serviço escolhido respondida com `NAO_SEI`, na ordem das perguntas.
  - `function linkWhatsApp(numero: string, texto: string): string` → `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`

**Formato exato da mensagem** (linhas unidas por `\n`):

```
Olá! Vim pelo site e quero um orçamento.

👤 Nome: {nome} · 📍 {bairro} · {urgente ? '🚨 Urgente' : '🕒 Sem urgência'}
🔧 Serviço: {servico.nome}
{para cada pergunta do serviço, na ordem, com resposta não vazia: "{icone} {rotuloNaMensagem}: {valor}"}
{se descricao não vazia: "📝 Detalhes: {descricao}"}
```

`valor`: `NAO_SEI` → `não sei (vou mandar foto da {naoSei.foto})`; array → itens unidos por `, `; texto → aparado. Respostas de ids que não pertencem ao serviço escolhido são ignoradas. Nome, bairro e descrição aparados.

- [ ] **Step 1: Testes que falham:**
  - `montarMensagem` do exemplo da spec: nome `Mariana`, bairro `Km 18, Osasco`, urgente, serviço chuveiro, potência `NAO_SEI`, disjuntor `32 A`, cai `assim que liga`, sinais `['chuveiro trocado há pouco']` ⇒ igual (`toBe`) a:
    ```
    Olá! Vim pelo site e quero um orçamento.

    👤 Nome: Mariana · 📍 Km 18, Osasco · 🚨 Urgente
    🔧 Serviço: Chuveiro / disjuntor desarmando
    ⚡ Chuveiro: não sei (vou mandar foto da etiqueta do chuveiro)
    🔌 Disjuntor: 32 A
    ⏱ Cai: assim que liga
    ⚠️ Sinais: chuveiro trocado há pouco
    ```
  - `omite perguntas sem resposta e mostra Sem urgência` (urgente false, só disjuntor respondido ⇒ sem linhas de Chuveiro/Cai/Sinais; contém `🕒 Sem urgência`).
  - `inclui Detalhes quando há descrição` (`'  Cai à noite  '` ⇒ linha `📝 Detalhes: Cai à noite`).
  - `ignora respostas de ids de outro serviço` (perguntas inclui id da tomada ⇒ não aparece).
  - `fotosPendentes` do exemplo ⇒ `['etiqueta do chuveiro']`; com disjuntor também `NAO_SEI` ⇒ `['etiqueta do chuveiro', 'disjuntor do chuveiro']`.
  - `validarRespostas` com nome `'  '`, bairro vazio, servicoId `'x'` ⇒ as três mensagens, nessa ordem; respostas completas ⇒ `[]`.
  - `linkWhatsApp codifica caracteres especiais`: com o texto `'Rua A & B #2 + 50% ? ção 🚿\nlinha 2'`, `new URL(link).searchParams.get('text')` é igual ao texto original, e `link.startsWith('https://wa.me/5511925995330?text=')`.
- [ ] **Step 2:** `npx.cmd vitest run tests/mensagem.test.ts` → FAIL.
- [ ] **Step 3:** Implementar `src/lib/mensagem.ts`.
- [ ] **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `montagem da mensagem do WhatsApp`.

---

### Task 4: SEO e layout base

**Files:**
- Create: `src/lib/seo.ts`, `src/layouts/Base.astro`
- Test: `tests/seo.test.ts`

**Interfaces:**
- Consumes: `Cliente` (Task 2).
- Produces:
  - `function tituloPagina(c: Cliente): string` — `seo.titulo` se houver; senão `${oficio} em ${cidadePrincipal}${atende24h ? ' 24h' : ''} | ${nome}`.
  - `function descricaoPagina(c: Cliente): string` — `seo.descricao` se houver; senão `${nome}: ${oficio.toLowerCase()} em ${cidades.join(', ')}. Peça orçamento pelo WhatsApp.`
  - `function dadosEstruturados(c: Cliente): Record<string, unknown>` — `{ '@context': 'https://schema.org', '@type': tipoSchema, name, telephone: '+' + whatsapp, url: seo.url, areaServed: cidades.map(n => ({ '@type': 'City', name: n })), ...(atende24h ? { openingHours: 'Mo-Su 00:00-23:59' } : {}), aggregateRating: { '@type': 'AggregateRating', ratingValue: nota, reviewCount: total } }`
  - `Base.astro` props `{ cliente: Cliente }`: `<html lang="pt-BR">`, viewport, `<title>`, meta description, `theme-color #111`, `robots noindex` quando `demonstracao`, JSON-LD em `<script type="application/ld+json">`, estilos globais com `--fundo`/`--destaque` vindos de `negocio.cores` (os componentes usam só essas variáveis, nunca as cores fixas), `<slot />`.

- [ ] **Step 1: Testes que falham:** `tituloPagina(cliente) === 'Eletricista em Osasco 24h | Volt Certo'`; com `atende24h: false` ⇒ `'Eletricista em Osasco | Volt Certo'`; com `seo.titulo: 'X'` ⇒ `'X'`. `descricaoPagina(cliente) === 'Volt Certo: eletricista em Osasco, Barueri, Carapicuíba, Cotia. Peça orçamento pelo WhatsApp.'`. `dadosEstruturados(cliente)['@type'] === 'Electrician'`, `telephone === '+5511925995330'`, `areaServed` com 4 cidades, `openingHours` presente; sem 24h ⇒ ausente.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar `seo.ts` e `Base.astro`. **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `SEO e layout base`.

---

### Task 5: Seções estáticas da página

**Files:**
- Create: `src/components/Topo.astro`, `Chamada.astro`, `Servicos.astro`, `Trabalhos.astro`, `Avaliacoes.astro`, `Rodape.astro`, `src/lib/fotos.ts`, `src/assets/fotos/*` + `CREDITOS.md`
- Modify: `src/pages/index.astro`
- Test: `tests/fotos.test.ts`, `tests/pagina.test.ts`

**Interfaces:**
- Consumes: `cliente`, `Base.astro`, `linkWhatsApp` (Task 3).
- Produces:
  - `function resolverFoto(nome: string, disponiveis: Record<string, ImageMetadata>): ImageMetadata` em `src/lib/fotos.ts` — procura por nome de arquivo (com extensão); se não achar, lança `Error('Foto não encontrada em src/assets/fotos: "<nome>"')`. Os componentes passam `import.meta.glob('/src/assets/fotos/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' })` (chaves normalizadas para só o nome do arquivo) e renderizam com `<Image>` de `astro:assets`.
  - `index.astro` monta, nesta ordem: Topo, Chamada, Servicos, Trabalhos, `<section id="orcamento">` (vazia até a Task 6), Avaliacoes, Rodape.

Conteúdo das seções (seguir `site-combinado.html`):
- **Topo:** nome com ⚡ + `${oficio} em ${cidadePrincipal} e região`.
- **Chamada** (fundo amarelo): `chamada`, `subchamada`, botão **📲 CHAMAR NO WHATSAPP** (`linkWhatsApp(whatsapp, 'Olá! Vim pelo site.')`), botão **📋 Pedir orçamento** (`href="#orcamento"`).
- **Serviços:** ícone + nome de cada serviço.
- **Trabalhos recentes** (fundo preto): pares antes/depois com selo ANTES/DEPOIS, legenda, `📍 bairro · mes`.
- **Avaliações:** estrelas + `${nota} no ${fonte} · ${total} avaliações` (nota com vírgula: `4,9`) + depoimentos `"texto" — nome, cidade`.
- **Rodapé:** `Regiões: ...`, telefone e horário; se `demonstracao`: `Site de demonstração: a empresa ${nome} e as avaliações são fictícias. Quer um site assim? Fale com a ${credito.nome}.` com link para o WhatsApp do crédito; se `credito.mostrar`: `Site feito por ${credito.nome}` com o mesmo link.

- [ ] **Step 1:** Baixar 4 fotos (quadro antigo, quadro novo, fiação exposta, fiação embutida) de Unsplash ou Pexels, salvar em `src/assets/fotos/` com os nomes do `cliente.ts`, registrar autor + link de cada uma em `CREDITOS.md`.
- [ ] **Step 2: Testes que falham:**
  - `tests/fotos.test.ts`: `resolverFoto('nao-existe.jpg', {})` lança `/Foto não encontrada.*nao-existe\.jpg/`; resolve um nome presente.
  - `tests/pagina.test.ts` (lê `dist/index.html` gerado pelo build do `npm test`): contém `Ficou sem luz? Chego em até 1h.`; contém `https://wa.me/5511925995330?text=`; contém `name="robots" content="noindex"`; contém `application/ld+json`; contém `Site feito por GL Automação`; contém `Site de demonstração`; contém `4,9`; contém os 6 nomes de serviço; não contém `localhost`.
- [ ] **Step 3:** `npm.cmd test` → FAIL.
- [ ] **Step 4:** Implementar os componentes e `index.astro`.
- [ ] **Step 5:** `npm.cmd test` → PASS. `npm.cmd run dev` e conferir no navegador em largura de celular (375 px) contra `site-combinado.html`; sem rolagem horizontal.
- [ ] **Step 6:** Commit `seções da página`.

---

### Task 6: Formulário de orçamento inteligente

**Files:**
- Create: `src/components/Orcamento.astro`, `src/scripts/orcamento.ts`
- Modify: `src/pages/index.astro` (trocar a seção vazia por `<Orcamento cliente={cliente} />`)
- Test: `tests/orcamento.test.ts` (ambiente happy-dom: `// @vitest-environment happy-dom` no topo)

**Interfaces:**
- Consumes: `NAO_SEI`, `Respostas`, `validarRespostas`, `montarMensagem`, `fotosPendentes`, `linkWhatsApp` (Task 3); `cliente`.
- Produces:
  - `function respostasDoFormulario(form: HTMLFormElement, c: Cliente): Respostas` em `src/scripts/orcamento.ts`. Nomes dos campos no HTML: `nome`, `bairro`, `urgente` (rádio `sim`/`nao`; ausente = false), `servico` (rádio com o id), `descricao`, e por pergunta `p:<servicoId>:<perguntaId>` (rádio para `unica`, checkbox para `multipla`, input para `texto`; "Não sei" é a opção de valor `__nao_sei__`). Só lê campos `p:<servicoEscolhido>:*`.
  - `function iniciarOrcamento(form: HTMLFormElement, c: Cliente): void` — liga os eventos.

Comportamento (seguir `orcamento-tecnico.html`):
- HTML gerado no build: campos comuns + um grupo de perguntas por serviço (`hidden` exceto o do serviço escolhido). Opções como "botões" de toque (rádio/checkbox estilizados, área de toque ≥ 44 px). Toda `unica` com `naoSei` ganha a opção **Não sei**; ao marcá-la, mostra a dica `📷 Sem problema: depois mande uma foto da <b>{foto}</b>. {dica}`.
- Os dados do cliente chegam ao script por `<script type="application/json" id="dados-orcamento">`.
- **Enviar pelo WhatsApp:** se `validarRespostas` retornar erros, mostra a lista acima do botão (`role="alert"`) e não sai da página. Senão, navega para `linkWhatsApp(cliente.negocio.whatsapp, montarMensagem(...))` via `location.href` (evita bloqueio de pop-up) e, antes, mostra no lugar do formulário: `Agora mande no WhatsApp: foto da {f1}, foto da {f2}.` (só se `fotosPendentes` não vazio) + botão "Abrir o WhatsApp de novo".
- Sem JS: `<noscript>` com o botão "Chamar no WhatsApp".

- [ ] **Step 1: Testes que falham** (montar no `document` um formulário com os mesmos `name`s que o componente gera — a função auxiliar do teste cria os inputs para o serviço chuveiro e tomada):
  - `lê respostas do serviço escolhido` ⇒ `respostasDoFormulario` do exemplo da spec dá o mesmo objeto `Respostas` usado na Task 3.
  - `ignora respostas de serviço não escolhido`: marcar `p:tomada:local=cozinha`, escolher chuveiro ⇒ `perguntas` não tem `local`.
  - `multipla vira array`: duas checkboxes de sinais ⇒ array com as duas, na ordem do HTML.
  - `urgente ausente vira false`.
  - `envio inválido não navega`: `iniciarOrcamento` + submit sem nome ⇒ `location.href` inalterado e elemento `[role=alert]` contém `Informe seu nome.`.
- [ ] **Step 2:** `npx.cmd vitest run tests/orcamento.test.ts` → FAIL.
- [ ] **Step 3:** Implementar `orcamento.ts` e `Orcamento.astro`; em `index.astro`, `<script>` que chama `iniciarOrcamento`.
- [ ] **Step 4:** `npm.cmd test` → PASS (todos).
- [ ] **Step 5:** Manual no `npm.cmd run dev` (375 px): trocar de serviço mostra só as perguntas dele; "Não sei" mostra a dica; enviar sem nome mostra erro; envio completo abre `wa.me` com a mensagem no formato da Task 3.
- [ ] **Step 6:** Commit `formulário de orçamento`.

---

### Task 7: README, publicação e teste no celular

**Files:**
- Create: `README.md`
- Modify: `src/data/cliente.ts` (`seo.url` final, se mudar)

- [ ] **Step 1:** README em português: o que é; rodar (`npm.cmd install`, `npm.cmd run dev`, `npm.cmd test`); editar `src/data/cliente.ts` (com exemplo de serviço e pergunta, e o que cada erro do build significa); trocar fotos (+ `CREDITOS.md`); **criar site de cliente novo**: no GitHub, "Use this template" → novo repositório → editar `cliente.ts` (`demonstracao: false`) e fotos → novo projeto no Cloudflare Pages; publicar; lembrar da ancoragem USB; resultado do teste de rede da Task 1.
- [ ] **Step 2 (autor + Claude):** criar repositório **público** `gadperei/site-prestador` com `gh repo create`, push da `main`, marcar como *Template repository* (`gh repo edit --template`).
- [ ] **Step 3 (autor, no painel do Cloudflare):** Workers & Pages → criar projeto Pages ligado ao repositório; nome `volt-certo` (se ocupado, `volt-certo-demo` e atualizar `seo.url`); build `npm run build`; saída `dist`; variável `NODE_VERSION=22`. Cada push na `main` publica.
- [ ] **Step 4:** Conferir no ar: `https://<projeto>.pages.dev` abre, tem `noindex`, botões apontam para `wa.me/5511925995330`.
- [ ] **Step 5:** PageSpeed Insights (pagespeed.web.dev), aba celular: Desempenho ≥ 90. Se não, otimizar (tamanho das fotos, fontes) e repetir.
- [ ] **Step 6 (autor, celular real):** pelo celular pessoal, abrir o site, pedir orçamento de "Chuveiro / disjuntor desarmando" com potência "Não sei"; a mensagem chega no WhatsApp Business do chip do negócio no formato da spec; o lembrete de foto aparece. Repetir em um segundo serviço.
- [ ] **Step 7:** Commit `README e publicação`, tag `v1.0.0`, push.
