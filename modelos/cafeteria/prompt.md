# Prompt — Modelo de site para Cafeteria

> **Como usar:** cole este prompt em uma IA de código (ou passe junto com os arquivos base do modelo).
> Arquivos base desta pasta: `index.html`, `estilo.css`, `app.js`, `capa.jpg`.
> Troque tudo que está entre `[colchetes]` pelos dados do cliente.

---

## Papel

Você é um designer e desenvolvedor front-end sênior. Crie uma **landing page completa, responsiva e em português do Brasil** para uma cafeteria de bairro com torra própria, mantendo o código base deste modelo (HTML + CSS + JavaScript puro + three.js pelo CDN) e adaptando textos, cores e itens de cardápio ao cliente.

## Objetivo da página

Fazer o visitante sentir o clima do lugar e **ir até a cafeteria ou reservar uma mesa pelo WhatsApp**. O tom é acolhedor, artesanal e noturno — nada de cardápio corporativo.

## Identidade visual

- **Cliente:** `[Nome da Cafeteria]` — nicho: cafeteria / café especial em `[Cidade/Bairro]`.
- **Cor de destaque:** `#e8a33d` (âmbar quente). Pode trocar por `[cor do cliente]`, ajustando `--destaque`, `--destaque-claro` e `data-cor` na cena 3D.
- **Fundo:** `#140e0a` (marrom-café quase preto), seções alternando com `#1c130d` e cartões `#211710`. Texto creme `#f6ead8`.
- **Tipografia:** títulos em serifa (Georgia), com itálico âmbar nas palavras-chave; corpo em fonte do sistema. Sem fontes externas.
- **Estilo:** cartões com borda fina clara, cantos arredondados, detalhes em linha (traços e etiquetas em pílula), textura de pontinhos no palco 3D e na seção de visita. Sensação de cafeteria aconchegante ao anoitecer.

## Estrutura obrigatória (nesta ordem)

1. **Cabeçalho fixo** com logo (ícone de xícara em SVG inline + nome), menu (Cardápio, Nossa torra, Onde estamos) e botão "Reservar mesa". Menu hambúrguer no celular.
2. **Hero em duas colunas:**
   - Selo: "Torra própria · desde `[ano]`".
   - Título: "Um café que acolhe. Um lugar para *ficar*."
   - Texto de exemplo: "Grãos selecionados de pequenos produtores, torrados aqui mesmo, todas as terças. Espresso encorpado, coados pacientemente e confeitaria saindo do forno pela manhã."
   - Botões: "Ver o cardápio" e "Como chegar".
   - Avaliação: 5 estrelas, "4,9 no Google · +2.100 avaliações de quem senta, toma um café e volta".
   - **À direita, a cena 3D** (abaixo), com uma etiqueta flutuante "ABERTO HOJE · 7h às 20h" (`[horário]`).
3. **Faixa de diferenciais** em fundo mais escuro: grãos de origem única, torra artesanal semanal, confeitaria própria, Wi-Fi e tomadas em todas as mesas.
4. **Cardápio:** grade de 6 itens com linha divisória fina entre eles. Para cada item: nome, preço, descrição curta e, quando fizer sentido, etiqueta ("Mais pedido", "Origem única", "Sem açúcar", "Feito no dia"). Exemplos: Espresso Aurora R$ 9, Coado V60 R$ 16, Latte de Baunilha R$ 18, Cold Brew R$ 17, Pão de queijo da casa R$ 12, Bolo de cenoura R$ 14.
5. **Nossa torra:** texto sobre compra direta de produtores e torra em lotes pequenos de 4 kg + lista com 3 tópicos (produtores parceiros, torra em lotes pequenos, grãos para levar) e uma grade 2×2 de números (7 anos torrando, 12 produtores, 48h do grão à xícara, 100% café brasileiro).
6. **Depoimento em destaque:** citação grande em serifa itálica, centralizada, com nome abreviado e "cliente desde `[ano]`".
7. **Venha tomar um café:** cartão com endereço, tabela de horários (segunda a sexta, sábado, domingo), botão "Reservar mesa pelo WhatsApp" (`https://wa.me/[número]`) e "Voltar ao topo". Ao lado, um bloco ilustrado em CSS com xícara e vapor animado (sem imagem externa).
8. **Rodapé:** nome, proposta, Instagram `[@perfil]`, telefone e aviso de site demonstrativo.

## Elemento 3D (three.js) — obrigatório

- Use o three.js r160 que já vem no HTML pelo CDN: `https://unpkg.com/three@0.160.0/build/three.min.js` (script clássico, expõe o global `THREE`). Não carregue three.js de outro lugar.
- Cena no `div.cena-3d` do hero, com `alpha: true`, `ACESFilmicToneMapping`, câmera em perspectiva e palco arredondado com fundo radial escuro e brilho âmbar.
- **Xícara flutuante** montada com primitivas: pires (cilindro + aro toroidal), corpo de xícara aberto em cima (cilindro de lados abertos com material de duas faces), fundo, borda toroidal, alça toroidal parcial, café escuro brilhante (círculo com `MeshPhysicalMaterial` e clearcoat) e um arabesco de creme sobre o café (toro achatado). A xícara flutua suavemente (seno no eixo Y) e gira devagar.
- **Vapor:** cerca de 90 partículas (Points com textura suave em canvas) subindo em espiral acima da xícara, recicladas ao chegar ao topo.
- **Grãos de café orbitando:** 16 esferas achatadas em tons de marrom tostado, distribuídas em um grupo inclinado que gira ao redor da xícara.
- Luzes: ambiente quente, directional principal, point light âmbar (pulsando de leve) e uma luz fria azulada de contra-luz. Disco de brilho no "chão" e poeira dourada ao fundo.
- Interação: parallax suave com o ponteiro sobre o hero.
- Respeite `prefers-reduced-motion`, pause fora da tela (IntersectionObserver) e trate falha de WebGL com a classe `sem-webgl` e fallback CSS (ícone de xícara).

## Responsividade e qualidade

- Abaixo de 980px: uma coluna, cena 3D com ~440px, cardápio em 2 colunas. Abaixo de 700px: menu hambúrguer, cardápio em 1 coluna, cena com ~380px e etiqueta menor.
- Sem rolagem horizontal em nenhuma largura. `lang="pt-BR"`, `meta description`, um único `h1`.
- Sem imagens externas: apenas SVG inline, CSS e a cena 3D.

## O que trocar neste modelo

| Item | Onde está | Trocar por |
| --- | --- | --- |
| Nome e logo | `.marca` | `[Nome da Cafeteria]` |
| Ano de fundação e selo | `.selo` | `[ano]`, `[diferencial]` |
| Cardápio e preços | `#cardapio` | itens e valores reais `[ ]` |
| Horários | `.horarios` e etiqueta do hero | `[horários]` |
| Endereço | `#visite` e rodapé | `[endereço]` |
| WhatsApp, telefone e Instagram | CTA, visita e rodapé | `[número]`, `[telefone]`, `[@perfil]` |
| Números da torra | `.torra__numeros` | `[anos]`, `[parceiros]` |
| Cor de destaque | `:root` no `estilo.css` e `data-cor` no `index.html` | `[cor do cliente]` |

## Critérios de aceite

- A página abre por servidor local (`python3 -m http.server`) sem erros no console e a xícara 3D com vapor aparece animada no hero.
- Textos em português do Brasil, com clima acolhedor e sem promessas exageradas.
- Nenhum recurso externo é obrigatório para a página funcionar.
