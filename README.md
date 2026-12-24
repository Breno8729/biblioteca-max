# Biblioteca de modelos 3D do Max

Site privado do Breno com 5 modelos de landing pages animadas em 3D (three.js) e os prompts prontos de cada um.

- **Endereço publicado:** https://breno8729.github.io/biblioteca-max/
- **Acesso:** tela de login com senha única (sem nome de usuário, sem conta, sem servidor próprio).

## O que dá para fazer

- **Buscar** por nicho, tag ou palavra-chave (sem acento também funciona: `odonto`, `cafe`, `roupas`).
- **Filtrar por nicho** pelos botões ao lado da busca.
- **Abrir um modelo** clicando no card: o site roda num painel com iframe, na mesma página, sem abrir outra aba.
- **Voltar** para a vitrine; **Tela cheia** para ampliar (`Esc` sai); **Ver prompt** e **Copiar prompt** para levar o prompt do modelo.
- **Sair** (canto superior direito): esquece o acesso e volta para o login.

## Login e senha

- A senha é conferida no navegador pelo **hash SHA-256** guardado em `senha.js`. Nenhuma senha em texto puro fica no repositório.
- Depois de entrar, o navegador guarda só um aviso de acesso liberado (`localStorage`, chave `biblioteca.max.acesso`), nunca a senha. Recarregar continua dentro.
- O aviso é ligado ao hash da senha atual: ao trocar a senha, quem já estava dentro precisa entrar de novo.
- O botão **Sair** apaga esse aviso.

### Como trocar a senha

Na raiz do repositório (onde está `senha.js`), rode o comando com a senha nova **entre aspas**:

```bash
python3 atualizar_senha.py "minha-senha-nova"
```

O script grava só o hash SHA-256 em `senha.js`; a senha não é mostrada na tela nem gravada em arquivo. Sem argumento, ele pede a senha digitada (sem aparecer):

```bash
python3 atualizar_senha.py
```

Depois de trocar, faça commit e push do `senha.js`. Não é preciso rodar `atualizar_dados.py` para trocar a senha.

> **Observação de segurança:** como a conferência acontece no navegador, esta senha é uma trava simples contra visitantes casuais, não uma proteção forte. Use uma senha longa e diferente das outras. Como o repositório do GitHub é público, o `senha.js` (só o hash) e todo o código ficam visíveis.

## Estrutura

```
biblioteca-max/
├── index.html                  # página principal (login + vitrine + preview + prompt)
├── biblioteca.css              # visual escuro com degradê roxo/rosado e textura granulada
├── biblioteca.js               # login, busca, filtro, cards 3D, preview em iframe, tela cheia, copiar prompt
├── dados.js                    # index.json + prompts embutidos (gerado; não edite à mão)
├── senha.js                    # hash SHA-256 da senha de entrada (gerado por atualizar_senha.py)
├── index.json                  # lista dos modelos
├── atualizar_dados.py          # regera dados.js depois de mudar index.json ou algum prompt.md
├── atualizar_senha.py          # troca a senha e regrava senha.js
└── modelos/
    ├── clinica-odontologica/   # Clínica Sorriso Vivo     · destaque #0d9488 · esfera de partículas + anéis
    ├── cafeteria/              # Café Aurora              · destaque #e8a33d · xícara flutuante + vapor + grãos
    ├── portfolio-dev/          # Portfólio Lucas Andrade  · destaque #a78bfa · cards orbitando + núcleo wireframe
    ├── curso-online/           # Fluxo IA                 · destaque #38bdf8 · ondas em wireframe
    └── loja-roupas/            # Vestê                    · destaque #e11d48 · tecido ondulante metálico
```

Cada pasta de modelo contém:

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Página completa do modelo (carrega o three.js r160 pelo CDN unpkg) |
| `estilo.css` | Todo o visual, responsivo, com as cores em variáveis no `:root` |
| `app.js` | Cena 3D em three.js, menu mobile, interações e fallback sem WebGL |
| `prompt.md` | Prompt em português para a IA de código: estilo, seções, textos de exemplo e o que trocar |
| `capa.jpg` | Capa da vitrine (640×410, JPEG qualidade 70, abaixo de 80 KB) |

O **three.js 0.160.0** é carregado pelo CDN `https://unpkg.com/three@0.160.0/build/three.min.js` (script clássico, global `THREE`). Por isso o site publicado precisa de internet para mostrar as cenas 3D; não há cópias `vendor/` no repositório. Para uma versão 100% offline, use o three.js local em `vendor/three.global.js`.

## Modelos

| id | Nome | Nicho | Elemento 3D |
| --- | --- | --- | --- |
| `clinica-odontologica` | Clínica Sorriso Vivo | Clínica odontológica | Esfera de partículas (fibonacci) com anéis orbitais e cristais |
| `cafeteria` | Café Aurora | Cafeteria | Xícara flutuante com café, vapor em partículas e grãos orbitando |
| `portfolio-dev` | Portfólio Lucas Andrade | Portfólio de designer e desenvolvedor | Cards de interface orbitando um núcleo wireframe |
| `curso-online` | Fluxo IA | Curso online | Três ondas em wireframe em camadas com partículas subindo |
| `loja-roupas` | Vestê | Loja de roupas | Tecido ondulante metálico com brilhos flutuantes |

Dados de contato, preços, CRO, CNPJ e depoimentos são fictícios e estão marcados como site demonstrativo.

## Adicionar um novo modelo

1. Crie `modelos/<novo-id>/` com `index.html`, `estilo.css`, `app.js`, `prompt.md` e `capa.jpg`.
2. No `index.html` do modelo, carregue o three.js pelo CDN (`<script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>`) antes de `./app.js`.
3. Acrescente uma entrada em `index.json` com `id`, `nome`, `nicho`, `tags`, `palavras_chave`, `descricao`, `cor_destaque`, `pasta`, `prompt` e `capa`.
4. Rode `python3 atualizar_dados.py` para o modelo aparecer na página principal.

## Rodar localmente

```bash
python3 -m http.server 8080
# abra http://localhost:8080/
```

O login, a vitrine e os prompts funcionam por `file://`; as cenas 3D precisam de internet para buscar o three.js no CDN.
