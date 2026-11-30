# Site de prestador de manutenção: molde + exemplo "Volt Certo" (eletricista)

Data: 2026-11-30 · Status: aprovado pelo autor em 2026-11-30

## 1. Intenção e porquê

O autor (técnico de manutenção, programa com IA, ~20h/semana livres) quer renda extra vendendo **sites para prestadores de serviço de manutenção** em Osasco e região (Barueri/Alphaville, Carapicuíba, Cotia) que ainda não têm site. Ele mesmo vai prospectar: ligar, mandar mensagem, visitar.

O diferencial dele é **entender o ofício por dentro**. O produto traduz isso num site que (a) faz o prestador ser encontrado por quem pesquisa "eletricista em Osasco" e (b) entrega um **pedido de orçamento que já chega no WhatsApp com pistas da causa do problema**. Nenhum site genérico faz isso, e é o argumento de venda.

Este projeto constrói duas coisas:

1. **Um molde reaproveitável:** um site de página única cujo conteúdo inteiro (nome, cidades, serviços, perguntas de cada serviço, fotos, avaliações) vem de **um arquivo de dados por cliente**.
2. **O site de exemplo** de um eletricista **fictício**, "Volt Certo", publicado online, para o autor mostrar no celular durante as ligações e visitas: "fiz isso para eletricistas como você".

Os primeiros clientes reais serão eletricistas, criados a partir do molde. Outros ofícios (ar-condicionado, encanador) virão depois, trocando só o arquivo de dados.

## 2. Objetivos

- Site de exemplo no ar, com endereço próprio, abrindo rápido no celular.
- Formulário de orçamento com **perguntas específicas por serviço**, opção "não sei" que **pede a foto certa**, e envio por WhatsApp com mensagem pronta e organizada.
- Bom para o Google local: HTML gerado no build, título e descrição com ofício + cidade, dados estruturados de negócio local, carregamento rápido.
- Criar o site de um cliente novo = copiar o molde, editar o arquivo de dados e trocar as fotos. Sem mexer no código.
- Hospedagem gratuita **que permita uso comercial**.

## 3. Não objetivos (v1)

- Banco de dados, login, painel com a lista de orçamentos recebidos (é a v2 candidata, com Supabase, que o autor já conhece; justifica mensalidade maior).
- Upload de fotos pelo site (o link do WhatsApp só leva texto; a foto vai na conversa).
- O próprio cliente editar o site (sem CMS na v1; quem edita é o autor).
- Páginas separadas por cidade, blog, pagamento online, outros idiomas.
- Criar ou otimizar o Perfil da Empresa no Google (Google Maps): faz parte do serviço vendido, mas é trabalho manual, fora do código.

## 4. Anti-objetivos (seria fracasso mesmo funcionando)

- Parecer um template genérico de construtor de sites.
- O exemplo se passar por uma empresa real: "Volt Certo" e os dados de exemplo (pessoas, avaliações) são inventados, e o site deixa claro que é demonstração. A única exceção é o contato, que é o WhatsApp de negócio do autor (ver 7.5).
- Formulário longo a ponto de o cliente desistir: as perguntas técnicas são toques rápidos, com "não sei" sempre disponível.
- Lento ou quebrado no celular, que é onde quase toda busca por eletricista acontece.

## 5. Restrições

- **Autor iniciante:** gera 100% do código com IA. O código e o arquivo de dados devem ser simples de ler e editar, com instruções no README.
- **Ambiente:** Windows + PowerShell (usar `npx.cmd`, porque a política de scripts bloqueia `npx.ps1`). O cabo de internet dele bloqueia github.com e vercel.com; ele usa ancoragem USB do celular para publicar. O acesso ao Cloudflare ainda não foi testado.
- **Vercel Hobby proíbe uso comercial.** Sites de clientes pagantes não podem ficar lá.
- **Custo zero** para o exemplo; para clientes, custo previsível e baixo (o domínio .com.br no registro.br sai cerca de R$40/ano).
- **Antes de cobrar o primeiro cliente:** conferir a política de atividades externas da Amazon (empregador do autor). Não bloqueia a construção do exemplo.

## 6. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **Astro, molde próprio (ESCOLHIDA)** | Gera HTML puro: leve e fácil de o Google ler, que é o que se vende. Conteúdo num arquivo de dados. Hospedagem estática grátis. | Ferramenta nova para o autor (curva pequena com IA). |
| React + Vite | O autor já usou em dois apps. | A página é montada no navegador; o Google lê pior. Compete mal exatamente no que se vende. |
| WordPress / Wix / Hostinger | O cliente edita sozinho. | Custo mensal por cliente, ferramenta que ele não domina, resultado igual ao de milhares de concorrentes. |

**Escolhida pelo autor:** Astro, por ser a melhor para o Google e permitir o molde orientado a dados.

## 7. O que o autor decidiu

### 7.1 Visual

Direção **"Urgência"**: preto + amarelo (#111 / #ffd400 nos rascunhos), títulos fortes, botões grandes. Pensado primeiro para o celular. Combinado com a **utilidade da direção "Vitrine"**: fotos de antes e depois + formulário de orçamento.

Os rascunhos aprovados ficam em `.superpowers/brainstorm/1932-1796058672/content/`: `site-combinado.html` (a página) e `orcamento-tecnico.html` (o formulário).

### 7.2 Seções da página (de cima para baixo)

1. **Topo:** logo/nome + "Eletricista em Osasco e região".
2. **Chamada:** "Ficou sem luz? Chego em até 1h." + "Atendimento 24h · Osasco, Barueri, Carapicuíba" + botão **Chamar no WhatsApp** (conversa simples) + botão **Pedir orçamento** (rola até o formulário).
3. **Serviços:** lista com ícone.
4. **Trabalhos recentes:** pares antes/depois, com legenda, bairro e mês.
5. **Pedir orçamento:** o formulário inteligente (7.3).
6. **Avaliações:** nota + depoimentos.
7. **Rodapé:** cidades atendidas, telefone, horário, aviso de demonstração (no exemplo) e crédito de quem fez o site.

### 7.3 Formulário de orçamento inteligente

- **Campos comuns:** nome, serviço (escolha), bairro/cidade, "é urgente?" (sim/não), descrição livre opcional.
- Ao escolher o serviço, aparecem **as perguntas daquele serviço**, como botões de toque (escolha única ou múltipla). Toda pergunta técnica que o cliente pode não saber tem a opção **"Não sei"**. Ao marcar, aparece uma dica dizendo **qual foto mandar e onde achar** ("foto da etiqueta do chuveiro, fica atrás ou embaixo dele").
- **Enviar pelo WhatsApp** abre `https://wa.me/<número>?text=<mensagem>` com a mensagem pronta. Formato:

```
Olá! Vim pelo site e quero um orçamento.

👤 Nome: Mariana · 📍 Km 18, Osasco · 🚨 Urgente
🔧 Serviço: Chuveiro / disjuntor desarmando
⚡ Chuveiro: não sei (vou mandar foto da etiqueta)
🔌 Disjuntor: 32 A
⏱ Cai: assim que liga
⚠️ Sinais: chuveiro trocado há pouco
```

  As respostas "não sei" viram "(vou mandar foto de X)". Depois de enviar, o site mostra um lembrete de quais fotos mandar na conversa.

- **Perguntas aprovadas pelo autor** para **Chuveiro / disjuntor desarmando**. O objetivo é que o eletricista chegue à causa raiz antes de sair, sabendo a potência do chuveiro e o tamanho do disjuntor:
  - Potência do chuveiro: 5500 W · 6800 W · 7500 W · Não sei → foto da etiqueta do chuveiro
  - Tamanho do disjuntor do chuveiro: 25 A · 32 A · 40 A · 50 A · Não sei → foto do disjuntor
  - Quando o disjuntor cai: assim que liga · depois de uns minutos · só no quente · sem padrão
  - Marque o que acontece (múltipla): chuveiro trocado há pouco · cheiro de queimado · fio escurecido/derretido · cai outro disjuntor junto

### 7.4 Arquivo de dados por cliente

Tudo o que muda de um cliente para outro mora num único arquivo (formato e local: decisão do construtor, desde que tenha checagem de tipos e mensagens de erro claras). Conteúdo:

- Negócio: nome, ofício, slogan/chamada, cidades atendidas, WhatsApp, telefone, horário, se atende 24h, cores (opcional, padrão preto/amarelo).
- Serviços: lista de `{ id, nome, ícone, perguntas[] }`. Cada pergunta: `{ id, texto, tipo: única | múltipla | texto, opções[], rótuloNaMensagem, naoSei?: { foto: "etiqueta do chuveiro", dica: "fica atrás ou embaixo dele" } }`.
- Trabalhos: `{ fotoAntes, fotoDepois, legenda, bairro, mês }`.
- Avaliações: `{ nota, texto, nome, cidade }` + nota geral.
- SEO: título, descrição, cidade principal (o padrão pode ser gerado dos campos acima).
- `demonstracao: true/false` controla o aviso de demonstração e o `noindex`.
- Crédito do rodapé: `credito: { mostrar, nome, whatsapp }`, que pode ser desligado por cliente.

### 7.5 Contato no site de exemplo (decidido pelo autor)

- O autor terá um **chip pré-pago separado, com WhatsApp Business**, só para o negócio. No exemplo, os botões de WhatsApp, o formulário de orçamento e o telefone do rodapé apontam para **esse número**, para que a demonstração funcione ao vivo (o eletricista preenche e vê a mensagem chegar no celular do autor). O número pessoal dele nunca aparece.
- Número do negócio (fornecido em 2026-11-30): **(11) 92599-5330**, que no formato do `wa.me` fica `5511925995330`.
- Crédito no rodapé: **"Site feito por GL Automação"** (nome provisório) + link para o WhatsApp do negócio. Sem nome pessoal ou outros dados que identifiquem o autor.
- Pessoas, bairros específicos e avaliações do exemplo continuam fictícios; o aviso de demonstração continua visível.

## 8. Decisões minhas (Claude), para o autor conferir

- **Perguntas dos outros serviços do exemplo.** Rascunho meu, para o autor (que conhece o ofício) corrigir durante a construção:
  - **Tomada esquentando ou queimada:** onde fica (cozinha · banheiro · lavanderia · outro) · o que estava ligado (texto curto) · sinais (escurecida · derreteu · cheiro · faísca) · tomada de 10 A ou 20 A · Não sei → foto da tomada.
  - **Falta de energia:** só na sua casa ou nos vizinhos também · caiu tudo ou só uma parte · o disjuntor geral está desarmado (sim · não · não sei → foto do quadro).
  - **Troca de quadro de distribuição:** motivo (reforma · disjuntores caindo · quadro velho · aumento de carga) · tem DR (sim · não · não sei → foto do quadro).
  - **Iluminação e instalação nova:** o que precisa (pontos de luz · tomadas · ar-condicionado · outro) · imóvel em obra ou pronto.
  - **Padrão de entrada (Enel):** casa nova ou troca · tipo de ligação (monofásica · bifásica · trifásica · Não sei → foto do medidor).
- **Hospedagem:** Cloudflare Pages (grátis, permite uso comercial), publicando a partir de um repositório no GitHub. O exemplo fica num subdomínio `*.pages.dev`; clientes reais terão domínio próprio.
- **Fotos do exemplo:** só imagens com licença que permita uso comercial (ou ilustrações), nunca fotos de empresas reais.
- **Página única**, sem roteamento.
- **Tipos de pergunta:** única, múltipla e **texto curto** (usado em "o que estava ligado" da tomada).
- **Lista de serviços do exemplo:** a da seção 7.3 + esta seção (prevalece sobre a lista dos rascunhos).
- **Exemplo fora do Google:** com `demonstracao: true`, a página leva `noindex`, para uma empresa fictícia não aparecer em buscas locais. Clientes reais ficam indexados normalmente.
- **Checar cedo** se o Cloudflare (dashboard e `*.pages.dev`) abre na conexão do autor (cabo e ancoragem USB), antes de depender dele.
- **Dados estruturados:** JSON-LD `Electrician` (ou `LocalBusiness` para outros ofícios) com nome, telefone, área atendida e horário.

## 9. Deixado para o construtor

- Formato do arquivo de dados (TS com tipos vs JSON + schema) e organização das pastas.
- Como criar o site de um cliente novo a partir do molde (repositório por cliente, template do GitHub ou várias configurações num repositório só), desde que seja simples e documentado para um iniciante.
- Biblioteca de ícones, fontes e acabamento visual, dentro da direção 7.1.
- Comportamento da interatividade do formulário (JS mínimo; o resto da página deve funcionar sem JS).
- Testes: pelo menos a montagem da mensagem do WhatsApp (formato, codificação da URL, "não sei" → foto), a validação do arquivo de dados e uma checagem de desempenho no celular (meta: Lighthouse mobile ≥ 90).
- README em português: como rodar, editar o arquivo de dados, trocar fotos e publicar.
