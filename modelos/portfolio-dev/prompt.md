# Prompt — Modelo de Portfólio de Designer / Desenvolvedor

> **Como usar:** cole este prompt em uma IA de código (ou passe junto com os arquivos base do modelo).
> Arquivos base desta pasta: `index.html`, `estilo.css`, `app.js`, `capa.jpg`.
> Troque tudo que está entre `[colchetes]` pelos dados do profissional.

---

## Papel

Você é um designer e desenvolvedor front-end sênior. Crie um **portfólio pessoal completo, responsivo e em português do Brasil** para um designer ou desenvolvedor, mantendo o código base deste modelo (HTML + CSS + JavaScript puro + three.js pelo CDN) e adaptando textos, projetos e cores ao profissional.

## Objetivo da página

Mostrar competência técnica e repertório visual em poucos segundos e **gerar contato por e-mail** para novos projetos. O visitante deve pensar "quero trabalhar com essa pessoa".

## Identidade visual

- **Profissional:** `[Nome]` — `[Designer & Desenvolvedor Front-end]` em `[Cidade]`, `[regime: remoto/híbrido]`.
- **Cor de destaque:** `#a78bfa` (violeta) com apoio `#22d3ee` (ciano). Pode trocar por `[cor do cliente]`, ajustando as variáveis no `:root` e `data-cor` na cena 3D.
- **Fundo:** `#07070f` (quase preto azulado), seções alternando com `#0c0c18` e cartões `#11111f`. Texto `#eceaf6`, apoio `#9a97b5`.
- **Tipografia:** sans do sistema com títulos bem pesados (800) e letter-spacing negativo; detalhes e números em monoespaçada (`ui-monospace`). Sem fontes externas.
- **Estilo:** ar de editor de código e estúdio criativo: grades sutis ao fundo, glows violeta/ciano, botões com degradê, numeração de seções (01., 02., …), cartões de projeto com "artes" abstratas feitas em CSS (janelas flutuantes, anéis, blocos). Nada de template genérico.

## Estrutura obrigatória (nesta ordem)

1. **Cabeçalho fixo** com marca "LA" (sigla `[iniciais]`) + `nome.dev`, menu numerado (01. Projetos, 02. Serviços, 03. Sobre) e botão "Vamos conversar". Menu hambúrguer no celular.
2. **Hero em duas colunas:**
   - Selo: "Disponível para projetos · Remoto, Brasil" (`[disponibilidade]`).
   - Título: "Desenho e construo *interfaces* que as pessoas lembram." (palavra destacada em degradê).
   - Texto de exemplo: "Sou `[Lucas]`, designer e desenvolvedor front-end. Uno estética, movimento e código limpo para criar sites e produtos digitais rápidos, acessíveis e com personalidade própria."
   - Botões: "Ver projetos selecionados" e "Me enviar um e-mail".
   - Pílulas de stack: React, Next.js, TypeScript, Three.js, Tailwind, Figma.
   - **À direita, a cena 3D** (abaixo) com legenda "design + código + movimento".
3. **Projetos:** um projeto em destaque ocupando a largura toda (arte abstrata + ano + tipo + título + descrição + tags) e dois projetos menores lado a lado. Exemplos de conteúdo:
   - "Órbita Studio" (2026, site institucional + 3D) — site de estúdio de arquitetura com visualização 3D interativa e conversão 38% maior.
   - "Fluxo Financeiro" (2025, produto SaaS) — painel web para gestão de pequenos negócios, do wireframe ao front-end em produção.
   - "Verde Vivo Plantas" (2025, e-commerce) — loja online com catálogo rápido, checkout em uma etapa e identidade autoral.
4. **Serviços:** três cartões numerados, sendo o do meio em destaque (borda violeta e brilho). Títulos: "Sites e landing pages", "Produtos digitais", "Movimento e 3D". Cada um com frase curta e três itens com seta (→).
5. **Sobre:** dois parágrafos humanos + ficha em cartão com linhas (Base, Experiência, Ferramentas, Entrega) e botão "Baixar currículo em PDF" (`[link do PDF]`).
6. **Contato:** bloco centralizado com "04. Contato", título "Tem uma ideia? Vamos tirar do papel.", prazo de resposta, botão grande com o e-mail `[ola@seudominio.dev]` e links para redes (GitHub, LinkedIn, Behance, Instagram) com URLs reais `[ ]`.
7. **Rodapé:** ano, nome, frase "Feito com código, café e three.js" e link "Voltar ao topo".

## Elemento 3D (three.js) — obrigatório

- Use o three.js r160 que já vem no HTML pelo CDN: `https://unpkg.com/three@0.160.0/build/three.min.js` (script clássico, expõe o global `THREE`). Não carregue three.js de outro lugar.
- Cena no `div.cena-3d` do hero, com `alpha: true`, palco arredondado com fundo radial violeta-escuro, grade pontilhada ao fundo e borda violeta translúcida.
- **Núcleo:** icosaedro wireframe violeta (IcosahedronGeometry com `wireframe: true`) girando, com um octaedro ciano metálico por dentro e um halo toroidal fino.
- **Seis cards de interface orbitando:** cada card é um grupo com placa escura (BoxGeometry), contorno em `LineSegments` na cor da paleta, barra de título, três "pontinhos de janela", um bloco de destaque e três linhas de texto — tudo em geometria simples. Os cards ficam em três órbitas com inclinações diferentes (dois cards por órbita), giram em sentidos alternados e flutuam de leve.
- Dois anéis finos decorativos e cerca de 420 partículas-estrela ao fundo (violeta e ciano).
- Luzes: ambiente, point violeta e point ciano.
- Interação: parallax suave com o ponteiro sobre o hero.
- Respeite `prefers-reduced-motion`, pause fora da tela (IntersectionObserver) e trate falha de WebGL com a classe `sem-webgl` e fallback CSS (ícone "{ }" tracejado).

## Responsividade e qualidade

- Abaixo de 980px: uma coluna, cena com ~440px, projetos em 1 coluna, serviços em 1 coluna, sobre em 1 coluna. Abaixo de 720px: menu hambúrguer, cena com ~360px, ficha do sobre em coluna única.
- Sem rolagem horizontal em nenhuma largura. `lang="pt-BR"`, `meta description`, um único `h1`.
- Sem imagens externas: artes dos projetos em CSS puro e a cena 3D em three.js.

## O que trocar neste modelo

| Item | Onde está | Trocar por |
| --- | --- | --- |
| Nome, sigla e domínio | `.marca`, hero, rodapé | `[Nome]`, `[iniciais]`, `[seudominio]` |
| Cargo e disponibilidade | `.selo` e hero | `[cargo]`, `[disponibilidade]` |
| Stack | `.stack` | `[tecnologias]` |
| Projetos, anos e tags | `#projetos` | projetos reais `[ ]` |
| Serviços e entregas | `#servicos` | serviços reais `[ ]` |
| Cidade, experiência e ferramentas | `.sobre__ficha` | `[dados]` |
| E-mail, redes e currículo | `#contato` | `[links reais]` |
| Cores | `:root` no `estilo.css` e `data-cor` no `index.html` | `[cores do cliente]` |

## Critérios de aceite

- A página abre por servidor local (`python3 -m http.server`) sem erros no console e os cards 3D orbitando aparecem animados no hero.
- Textos em português do Brasil, em primeira pessoa e sem clichês de currículo.
- Nenhum recurso externo é obrigatório para a página funcionar.
