# Prompt — Modelo de site para Clínica Odontológica

> **Como usar:** cole este prompt em uma IA de código (ou passe junto com os arquivos base do modelo).
> Arquivos base desta pasta: `index.html`, `estilo.css`, `app.js`, `capa.jpg`.
> Troque tudo que está entre `[colchetes]` pelos dados do cliente.

---

## Papel

Você é um designer e desenvolvedor front-end sênior. Crie uma **landing page completa, responsiva e em português do Brasil** para uma clínica odontológica, mantendo o código base deste modelo (HTML + CSS + JavaScript puro + three.js pelo CDN) e adaptando textos, cores e seções ao cliente.

## Objetivo da página

Levar o visitante a **agendar uma avaliação** (pelo WhatsApp ou telefone). A página precisa transmitir confiança, cuidado humano e transparência de preços, fugindo do visual frio de clínica genérica.

## Identidade visual

- **Cliente:** `[Nome da Clínica]` — nicho: clínica odontológica em `[Cidade/Bairro]`.
- **Cor de destaque:** `#0d9488` (verde-menta). Pode trocar por `[cor do cliente]`, ajustando `--destaque`, `--destaque-claro`, `--destaque-escuro` e o atributo `data-cor` da cena 3D.
- **Fundo:** `#f4faf8` (claro, limpo) e cartões brancos. Texto `#10211f`.
- **Tipografia:** títulos em serifa (Georgia) com itálico na palavra-chave do título; corpo em fonte do sistema (system-ui). Não carregue fontes externas.
- **Estilo:** cantos bem arredondados (20–38px), sombras suaves de tom esverdeado, muito espaço em branco, selo em formato de pílula, destaque de preço discreto. Nada de azul-clínico genérico.

## Estrutura obrigatória (nesta ordem)

1. **Cabeçalho fixo** com logo (ícone de dente em SVG inline + nome), menu (Tratamentos, Como funciona, Pacientes) e botão "Agendar avaliação". No celular, menu hambúrguer acessível (`aria-expanded`).
2. **Hero em duas colunas:**
   - Selo: "Odontologia humanizada em Vila Nova" → `[Bairro/Cidade]`.
   - Título: "Seu sorriso merece um cuidado *sob medida*." (mude para o cliente).
   - Texto de exemplo: "Da limpeza preventiva aos implantes, cuidamos de cada detalhe com tecnologia de ponta, atendimento sem pressa e um plano que cabe no seu bolso."
   - Botões: "Agendar avaliação gratuita" (principal) e "Ver tratamentos" (secundário).
   - Três provas sociais: 4,9 de nota · +3.200 sorrisos · 12 anos de clínica.
   - **À direita, a cena 3D** (abaixo) e um cartão flutuante: "Primeira consulta com raio-X digital — avaliação completa em até 40 minutos".
3. **Tratamentos:** grade com 6 serviços, cada um com número (01–06), nome, frase curta e "A partir de R$ [valor]" (ou "Avaliação personalizada"). Use: limpeza e prevenção, clareamento dental, ortodontia invisível, implantes, lentes de contato dental e odontopediatria. O primeiro cartão recebe fundo escuro em degradê verde; os demais são brancos com borda.
4. **Como funciona:** bloco de fundo verde escuro com três passos numerados — "Conversa e diagnóstico", "Plano transparente", "Tratamento e acompanhamento".
5. **Depoimentos:** três citações curtas de pacientes com nome abreviado e tratamento realizado.
6. **Chamada final (CTA):** cartão escuro em degradê com "Avaliação gratuita com raio-X digital incluso", botão "Chamar no WhatsApp" (`https://wa.me/[número]`) e telefone.
7. **Rodapé:** nome, endereço, horário, responsável técnica com CRO `[número]` e aviso de site demonstrativo.

## Elemento 3D (three.js) — obrigatório

- Use o three.js r160 que já vem no HTML pelo CDN: `https://unpkg.com/three@0.160.0/build/three.min.js` (script clássico, expõe o global `THREE`). Não carregue three.js de outro lugar.
- Cena no `div.cena-3d` do hero, com `alpha: true`, câmera em perspectiva e palco arredondado com fundo em degradê claro esverdeado.
- **Esfera de partículas:** cerca de 2.200 pontos distribuídos em esfera (espiral de Fibonacci, raio ~2,25), coloridos em degradê do verde de destaque para o branco, com textura de ponto suave gerada em canvas. Os pontos "respiram" (pulsam a partir do centro) e sofrem leve torção senoidal no eixo Y.
- **Dois anéis orbitais** finos (TorusGeometry) girando em planos inclinados.
- **Cinco ou seis cristais** (OctahedronGeometry) flutuando ao redor, alternando verde e verde-claro.
- Poeira luminosa discreta ao fundo.
- Interação: parallax suave com o movimento do ponteiro do mouse sobre o hero.
- Respeite `prefers-reduced-motion` (desenhe um quadro estático) e pause a animação quando a cena sair da tela (IntersectionObserver).
- Se o WebGL falhar, adicione a classe `sem-webgl` ao palco e mostre o fallback CSS. Nunca deixe a página quebrar.

## Responsividade e qualidade

- Layout em 1 coluna abaixo de 980px; abaixo de 720px o menu vira hambúrguer, as grades viram 1 coluna e a cena 3D fica com cerca de 380px de altura.
- Sem rolagem horizontal em nenhuma largura. Imagens ou ícones sempre com `alt`/`aria-hidden` corretos.
- Sem imagens externas pagas ou bancos de imagem: use SVG inline, CSS e a cena 3D.
- Use `lang="pt-BR"`, `meta description` e títulos semânticos (`h1` único).

## O que trocar neste modelo

| Item | Onde está | Trocar por |
| --- | --- | --- |
| Nome da clínica e logo | `.marca` no `index.html` | `[Nome da Clínica]` |
| Cidade/bairro e endereço | hero, selo e rodapé | `[Cidade]`, `[endereço]` |
| Números e provas sociais | `.hero__provas` | `[nota]`, `[nº de pacientes]`, `[anos]` |
| Serviços e preços | `#servicos` | tratamentos e valores reais `[ ]` |
| Depoimentos | `#depoimentos` | depoimentos reais autorizados |
| WhatsApp e telefone | links `#contato` | `https://wa.me/[número]` e `[telefone]` |
| CRO e responsável técnica | rodapé | `[nome]`, `[CRO]` |
| Cor de destaque | `:root` no `estilo.css` e `data-cor` no `index.html` | `[cor do cliente]` |

## Critérios de aceite

- A página abre por servidor local (`python3 -m http.server`) sem erros no console e a esfera 3D aparece animada no hero.
- Todos os textos estão em português do Brasil e soam humanos, sem promessas de resultado garantido.
- Nenhum recurso externo é obrigatório para a página funcionar.
