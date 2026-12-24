#!/usr/bin/env python3
"""Troca a senha de entrada da biblioteca de modelos 3D do Max.

Uso (na raiz do projeto, com a senha nova entre aspas):

    python3 biblioteca_sites/atualizar_senha.py "minha-nova-senha"

O script grava em biblioteca_sites/senha.js apenas o hash SHA-256 da senha.
A senha não é gravada em nenhum arquivo e não aparece na saída do comando.
Sem argumento, ele pede a senha digitada (sem mostrar na tela).
"""

from __future__ import annotations

import getpass
import hashlib
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ARQUIVO_SENHA = RAIZ / "senha.js"


def gerar_hash(senha: str) -> str:
    return hashlib.sha256(senha.encode("utf-8")).hexdigest()


def montar_conteudo(senha: str) -> str:
    if not senha:
        raise SystemExit("A senha não pode ficar vazia. Nada foi alterado.")

    resumo = gerar_hash(senha)
    return (
        "// Senha de entrada da biblioteca (gerado por atualizar_senha.py).\n"
        "// Guarda só o hash SHA-256 da senha; a senha em si não fica neste arquivo.\n"
        "// Para trocar a senha, rode na raiz do projeto (com a senha entre aspas):\n"
        '//   python3 biblioteca_sites/atualizar_senha.py "nova-senha"\n'
        "window.BIBLIOTECA_SENHA = {\n"
        '  algoritmo: "SHA-256",\n'
        f'  hash: "{resumo}"\n'
        "};\n"
    )


def gravar_senha(senha: str) -> Path:
    ARQUIVO_SENHA.write_text(montar_conteudo(senha), encoding="utf-8")
    return ARQUIVO_SENHA


def main(argv: list[str]) -> int:
    if len(argv) > 2:
        raise SystemExit('Uso: python3 biblioteca_sites/atualizar_senha.py "nova-senha"')

    senha = argv[1] if len(argv) == 2 else getpass.getpass("Nova senha da biblioteca: ")
    arquivo = gravar_senha(senha)
    print(f"{arquivo} atualizado: só o hash SHA-256 da nova senha foi gravado (a senha não aparece aqui nem em arquivo).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
