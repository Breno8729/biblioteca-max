#!/usr/bin/env python3
"""Gera o arquivo biblioteca_sites/dados.js a partir de index.json e dos prompt.md.

A página principal da biblioteca (index.html) usa dados.js para funcionar também
quando é aberta direto pelo navegador (file://), sem servidor.

Rode este script sempre que mudar o index.json ou algum prompt.md:

    python3 biblioteca_sites/atualizar_dados.py
"""

from __future__ import annotations

import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
INDICE = RAIZ / "index.json"
SAIDA = RAIZ / "dados.js"


def gerar() -> Path:
    indice = json.loads(INDICE.read_text(encoding="utf-8"))
    modelos = indice.get("modelos", [])
    prompts: dict[str, str] = {}

    for modelo in modelos:
        caminho_prompt = RAIZ / modelo["prompt"]
        if not caminho_prompt.is_file():
            raise SystemExit(f"Prompt não encontrado para {modelo['id']}: {caminho_prompt}")
        prompts[modelo["id"]] = caminho_prompt.read_text(encoding="utf-8")

        for campo in ("capa", "pasta"):
            if not (RAIZ / modelo[campo]).exists():
                raise SystemExit(f"Arquivo/pasta não encontrado para {modelo['id']}: {modelo[campo]}")

    conteudo = (
        "// Arquivo gerado por biblioteca_sites/atualizar_dados.py.\n"
        "// Fonte: biblioteca_sites/index.json e modelos/<id>/prompt.md. Não edite à mão.\n"
        "window.BIBLIOTECA_DADOS = "
        + json.dumps({"modelos": modelos, "prompts": prompts}, ensure_ascii=False, indent=2)
        + ";\n"
    )
    SAIDA.write_text(conteudo, encoding="utf-8")
    return SAIDA


if __name__ == "__main__":
    arquivo = gerar()
    dados = json.loads(INDICE.read_text(encoding="utf-8"))
    total = len(dados.get("modelos", []))
    print(f"{arquivo} gerado com {total} modelos e seus prompts ({arquivo.stat().st_size} bytes).")
