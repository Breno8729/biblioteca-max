# Prompt — Modelo de site para Curso Online

> **Como usar:** cole este prompt em uma IA de código (ou passe junto com os arquivos base do modelo).
> Arquivos base desta pasta: `index.html`, `estilo.css`, `app.js`, `capa.jpg`.
> Troque tudo que está entre `[colchetes]` pelos dados do curso.

---

## Papel

Você é um designer e desenvolvedor front-end sênior. Crie uma **landing page de vendas completo, responsiva e em português do Brasil** para um curso online, mantendo o código base deste modelo (HTML + CSS + JavaScript puro + three.js pelo CDN) e adaptando conteúdo, módulos, preços e cores ao curso.

## Objetivo da página

Explicar a transformação que o curso entrega, quebrar objeções e **levar o visitante a escolher um plano e se inscrever** (link de checkout ou WhatsApp). O tom é direto, prático e seguro, sem promessas milagrosas.

## Identidade visual

- **Curso:** `[Nome do Curso]` — nicho: curso online de `[tema, ex.: automação com IA para pequenos negócios]`.
- **Cor de destaque:** `#38bdf8` (azul-céu) com `#6366f1` (índigo). Pode trocar por `[cor do cliente]`, ajustando as variáveis no `:root` e `data-cor` na cena 3D.
- **Fundo:** `#060b18` (azul-marinho quase preto), seções alternando com `#0a1226` e cartões `#0e1830`. Texto `#eaf2ff`, apoio `#8fa4c8`.
- **Tipografia:** sans do sistema com títulos pesados (800) e letter-spacing negativo; botões e etiquetas com degradê azul→índigo. Sem fontes externas.
- **Estilo:** "produto digital premium": cartões com borda translúcida, número do módulo em quadrado arredondado, plano recomendado com selo e brilho, ondas de linha ao fundo do hero.

## Estrutura obrigatória (nesta ordem)

1. **Cabeçalho fixo** com logo-mark (quadrado arredondado com uma curva de "fluxo") + nome, menu (Conteúdo, Instrutor, Planos, Dúvidas) e botão "Garantir vaga". Menu hambúrguer no celular.
2. **Hero em duas colunas:**
   - Selo: "Turma de `[janeiro]` · `[60]` vagas".
   - Título: "Automatize o que rouba seu tempo. Foque no que *faz seu negócio crescer*." (trecho em degradê).
   - Texto de exemplo: "Curso online e mão na massa: em 4 semanas você monta respostas automáticas no WhatsApp, organiza seus orçamentos e cria seu primeiro assistente de IA — sem saber programar."
   - Botões: "Quero garantir minha vaga" e "Ver a programação".
   - Provas: +2.400 alunos, 4,8/5, 32 aulas práticas.
   - **À direita, a cena 3D** (abaixo) com cartão flutuante "Aula gratuita: seu primeiro fluxo — 18 min · assista e já aplique hoje".
3. **Programação:** quatro cartões de módulo em grade 2×2, cada um com número, carga (ex.: "6 aulas · 1h20"), título, frase e três tópicos com marcador redondo. O último módulo tem borda e fundo em destaque. Exemplos:
   - 01 Entendendo o fluxo do seu negócio (mapa de tarefas repetitivas, erros caros, escolha da ferramenta).
   - 02 Atendimento automático no WhatsApp (boas-vindas, perguntas frequentes com IA, passagem para humano).
   - 03 Orçamentos, planilhas e documentos (modelos de orçamento, resumos de reunião, organização de pedidos).
   - 04 Seu primeiro assistente de IA (base de conhecimento, gatilhos e testes, publicação e acompanhamento).
4. **Para quem é:** texto curto ("você não precisa saber programar…") + três cartões com número: donos de pequenos negócios, freelancers e autônomos, equipes pequenas.
5. **Quem ensina:** avatar circular com iniciais e aro tracejado girando (CSS), nome `[Instrutor(a)]`, mini-bio e três credenciais com ✓.
6. **Planos:** dois cartões lado a lado, com o segundo destacado e selo "Mais escolhido":
   - Essencial: 12x R$ 29 ou R$ 297 à vista — 32 aulas, materiais, projeto final, acesso por 12 meses.
   - Pro com mentoria: 12x R$ 59 ou R$ 597 à vista — tudo do Essencial + 4 encontros ao vivo, revisão do projeto, biblioteca de automações, acesso por 24 meses.
   - Preços e condições entre `[colchetes]` para o cliente preencher. Abaixo, a linha de garantia de 7 dias.
7. **Dúvidas frequentes:** quatro blocos `<details>` (acordeão nativo, o primeiro aberto): "Preciso saber programar?", "Quanto tempo preciso dedicar por semana?", "As ferramentas usadas são pagas?", "O curso serve para qualquer tipo de negócio?".
8. **CTA final:** cartão centralizado com "Próxima turma começa em `[mês]`. Suas horas livres agradecem." e botão "Garantir minha vaga".
9. **Rodapé:** nome do curso, e-mail `[contato@dominio.com.br]`, CNPJ `[00.000.000/0001-00]` e aviso de site demonstrativo.

## Elemento 3D (three.js) — obrigatório

- Use o three.js r160 que já vem no HTML pelo CDN: `https://unpkg.com/three@0.160.0/build/three.min.js` (script clássico, expõe o global `THREE`). Não carregue three.js de outro lugar.
- Cena no `div.cena-3d` do hero, com `alpha: true`, neblina exponencial (`FogExp2`), câmera em perspectiva olhando as ondas de cima e palco arredondado com fundo em degradê azul-marinho.
- **Três ondas de conhecimento em wireframe**, cada uma em uma malha `PlaneGeometry` (16×11, ~54×36 segmentos) deitada, com material `wireframe: true`, transparência e cores diferentes (azul-céu, índigo, ciano). Cada vértice é deslocado no eixo Y por soma de senoides cruzadas em X e Z, com velocidades e fases distintas; as malhas também deslizam lateralmente e ficam em camadas de profundidade diferentes.
- **Partículas subindo:** cerca de 130 pontos em degradê azul→ciano (textura suave em canvas, blending aditivo) que sobem, balançam e são recicladas.
- Uma luz pontual ciano pulsando sob as ondas.
- Interação: parallax suave com o ponteiro (câmera desloca e gira levemente o conjunto).
- Respeite `prefers-reduced-motion`, pause fora da tela (IntersectionObserver) e trate falha de WebGL com a classe `sem-webgl` e fallback CSS em anéis.

## Responsividade e qualidade

- Abaixo de 980px: uma coluna; módulos e planos em 1 coluna; cena com ~430px. Abaixo de 720px: menu hambúrguer, cena com ~360px, avatar do instrutor menor.
- Sem rolagem horizontal em nenhuma largura. `lang="pt-BR"`, `meta description`, um único `h1`.
- Sem imagens externas: tudo em CSS/SVG e na cena 3D.

## O que trocar neste modelo

| Item | Onde está | Trocar por |
| --- | --- | --- |
| Nome, logo e tema do curso | `.marca`, hero, rodapé | `[Nome do Curso]`, `[tema]` |
| Data da turma e número de vagas | `.selo` | `[mês]`, `[vagas]` |
| Promessa e texto do hero | `.hero__texto` | proposta real do curso `[ ]` |
| Módulos, aulas e tópicos | `#conteudo` | conteúdo real `[ ]` |
| Público-alvo | `.publico` | perfis reais de alunos `[ ]` |
| Instrutor, bio e credenciais | `#instrutor` | `[nome]`, `[bio]`, `[credenciais]` |
| Planos, preços e garantia | `#planos` | `[valores]`, `[condições]` |
| Dúvidas frequentes | `#faq` | perguntas reais de vendas `[ ]` |
| Links de inscrição e contato | `#planos`, rodapé | `[link de checkout]`, `[e-mail]`, `[CNPJ]` |
| Cor de destaque | `:root` no `estilo.css` e `data-cor` no `index.html` | `[cor do cliente]` |

## Critérios de aceite

- A página abre por servidor local (`python3 -m http.server`) sem erros no console e as ondas 3D aparecem animadas no hero.
- Textos em português do Brasil, diretos e sem promessas de renda garantida.
- Nenhum recurso externo é obrigatório para a página funcionar.
