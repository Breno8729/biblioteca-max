# Prompt — Modelo de site para Loja de Roupas

> **Como usar:** cole este prompt em uma IA de código (ou passe junto com os arquivos base do modelo).
> Arquivos base desta pasta: `index.html`, `estilo.css`, `app.js`, `capa.jpg`.
> Troque tudo que está entre `[colchetes]` pelos dados da loja.

---

## Papel

Você é um designer e desenvolvedor front-end sênior. Crie uma **landing page de moda completa, responsiva e em português do Brasil** para uma loja de roupas autorais, mantendo o código base deste modelo (HTML + CSS + JavaScript puro + three.js pelo CDN) e adaptando textos, produtos, preços e cores à marca.

## Objetivo da página

Apresentar a coleção com desejo e sofisticação, explicar o diferencial de produção e **capturar e-mails para a lista de lançamentos** (além de dar início à sacola). O visual deve lembrar uma vitrine de boutique, não uma loja de departamento.

## Identidade visual

- **Marca:** `[Vestê]` — nicho: loja de roupas / moda autoral em `[Cidade]`.
- **Cor de destaque:** `#e11d48` (framboesa), com claro `#fb7185` e escuro `#7f1029`. Pode trocar por `[cor do cliente]`, ajustando as variáveis no `:root` e `data-cor` na cena 3D.
- **Fundo:** `#fbf7f2` (creme), seções alternando com `#f4ece2` e cartões brancos. Texto `#1f1a17`, apoio `#6f655d`.
- **Tipografia:** títulos em serifa (Georgia), com itálico framboesa nas palavras-chave; corpo em fonte do sistema. Marca em maiúsculas com letter-spacing largo. Sem fontes externas.
- **Estilo:** editorial e leve: moldura do hero em tom vinho com brilho rosé, cartões de produto com "arte" em degradê pastel + silhueta SVG da peça, etiquetas em pílula, faixa preta com diferenciais em maiúsculas.

## Estrutura obrigatória (nesta ordem)

1. **Cabeçalho fixo** com marca `VESTÊ.`, menu (Coleção, Sobre, Clientes) e botão "Sacola 0" com contador. Menu hambúrguer no celular.
2. **Hero em duas colunas:**
   - Selo: "Nova coleção · `[Verão 2027]`".
   - Título: "Roupas que dizem *quem você é*."
   - Texto de exemplo: "Peças autorais desenhadas no Brasil, costuradas em pequenos lotes com algodão, linho e caimento pensado para o corpo de verdade. Menos tendência, mais identidade."
   - Botões: "Ver a coleção" e "Como produzimos".
   - Três selos: Pequenos lotes (sem desperdício) · Tecidos naturais (algodão e linho) · Frete grátis (acima de R$ 249).
   - **À direita, a cena 3D** (abaixo) com etiqueta flutuante "Coleção Ondas — tecidos que se movem com você".
3. **Faixa preta** com quatro diferenciais: frete grátis acima de R$ 249, troca fácil em 30 dias, costura própria em `[São Paulo]`, parcele em até 6x sem juros.
4. **Coleção cápsula:** grade de 4 produtos. Cada cartão tem: arte em degradê com silhueta SVG inline da peça (vestido, camisa, calça, blazer), etiqueta opcional ("Novo", "Últimas peças", "Mais vendido"), nome, preço, descrição curta e botão "Adicionar à sacola". Exemplos:
   - Vestido Midi Ondas — R$ 329 — viscose leve com caimento fluido e alças reguláveis.
   - Camisa Linho Areia — R$ 189 — linho 100% com toque fresco e botões de madeira.
   - Calça Cargo Preta — R$ 249 — sarja resistente com bolsos laterais e cintura alta.
   - Blazer Alfaiataria — R$ 459 — ombro estruturado, forro em cetim e dois botões.
   - Ao clicar em "Adicionar à sacola", incrementar o contador do cabeçalho e mostrar uma mensagem de confirmação (região `aria-live`).
5. **Sobre a Vestê:** dois parágrafos sobre produção local e costureiras parceiras, três números (ano de fundação, peças vendidas, plástico nas embalagens) e um cartão vinho com frase da fundadora `[Nome]` e carimbo circular "feito em pequenos lotes".
6. **Depoimentos:** três citações de clientes com nome abreviado e peça comprada.
7. **CTA de e-mail:** cartão vinho em degradê com "Receba os lançamentos antes de todo mundo", formulário de e-mail (`input type="email"` + botão "Quero receber"). Valide o e-mail em JavaScript, mostre mensagem de sucesso ou erro numa região `aria-live` e limpe o campo no sucesso. Não envie dados para nenhum servidor.
8. **Rodapé:** endereço do ateliê, horário, links (Coleção, Sobre, Contato, Instagram) e aviso de site demonstrativo, sem vendas reais.

## Elemento 3D (three.js) — obrigatório

- Use o three.js r160 que já vem no HTML pelo CDN: `https://unpkg.com/three@0.160.0/build/three.min.js` (script clássico, expõe o global `THREE`). Não carregue three.js de outro lugar.
- Cena no `div.cena-3d` do hero, com `alpha: true`, `ACESFilmicToneMapping`, câmera em perspectiva e palco arredondado em degradê vinho-escuro com textura de pontinhos.
- **Tecido ondulante:** malha `PlaneGeometry` (7,9×4,9, ~76×46 segmentos) deitada e inclinada, com `MeshStandardMaterial` na cor de destaque (`roughness` ~0,3, `metalness` ~0,42, `DoubleSide`). A cada quadro, desloque o eixo Z local dos vértices com soma de senoides em X e Y (ondas que viajam com o tempo) e recalcule as normais (`computeVertexNormals`) para o brilho metálico acompanhar as dobras. A malha gira levemente.
- **Segunda dobra de tecido ao fundo** em tom vinho mais escuro, com ondas mais lentas, para dar profundidade.
- **Cerca de 150 brilhos flutuantes** (Points com textura suave em canvas e blending aditivo) à frente do tecido, com opacidade pulsando.
- **Cinco esferas satélite** metálicas rosé flutuando ao redor, como botões de roupa.
- Luzes: ambiente rosado, directional branca, point framboesa pulsando, point quente e contra-luz azulada.
- Interação: parallax suave com o ponteiro sobre o hero.
- Respeite `prefers-reduced-motion`, pause fora da tela (IntersectionObserver) e trate falha de WebGL com a classe `sem-webgl` e fallback CSS listrado.

## Responsividade e qualidade

- Abaixo de 1020px: produtos em 2 colunas, hero/história/CTA em 1 coluna, cena com ~440px, depoimentos em 1 coluna. Abaixo de 720px: menu hambúrguer, produtos em 1 coluna, cena com ~360px, formulário em 1 coluna, carimbo menor.
- Sem rolagem horizontal em nenhuma largura. `lang="pt-BR"`, `meta description`, um único `h1`.
- Sem imagens externas: silhuetas em SVG inline, artes em CSS e a cena 3D.

## O que trocar neste modelo

| Item | Onde está | Trocar por |
| --- | --- | --- |
| Nome e marca | `.marca`, rodapé | `[Nome da Loja]` |
| Coleção e estação | `.selo` e etiqueta do hero | `[coleção]`, `[estação]` |
| Produtos, preços e etiquetas | `#colecao` | catálogo real `[ ]` (troque também os `data-produto`) |
| História, números e frase | `#historia` | dados e frase reais `[ ]` |
| Depoimentos | `#depoimentos` | avaliações reais autorizadas |
| Endereço e horário | rodapé | `[endereço]`, `[horário]` |
| Cores | `:root` no `estilo.css` e `data-cor` no `index.html` | `[cor do cliente]` |
| Regra de frete e troca | faixa e hero | `[valor]`, `[prazo]` |

## Critérios de aceite

- A página abre por servidor local (`python3 -m http.server`) sem erros no console e o tecido 3D ondulante aparece animado no hero.
- Botão de sacola incrementa o contador e o formulário valida o e-mail sem recarregar a página.
- Textos em português do Brasil, com tom editorial e sem alegações ambientais não comprovadas.
- Nenhum recurso externo é obrigatório para a página funcionar.
