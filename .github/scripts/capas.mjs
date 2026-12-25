// Gera as capas dos modelos: abre cada página por http local, tira um print
// 1280x820 e salva modelos/<id>/capa.jpg com 640px de largura e qualidade 70.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";

const require = createRequire("/tmp/pw/index.js");
const { chromium } = require("playwright");

const MODELOS = [
  "clinica-odontologica",
  "cafeteria",
  "portfolio-dev",
  "curso-online",
  "loja-roupas",
];
const BASE = "http://127.0.0.1:8123/modelos";

const CONVERTER = `
import sys
from PIL import Image
origem, destino = sys.argv[1], sys.argv[2]
img = Image.open(origem).convert("RGB")
largura = 640
altura = round(img.height * largura / img.width)
img.resize((largura, altura), Image.LANCZOS).save(
    destino, "JPEG", quality=70, optimize=True, progressive=True
)
print("convertido", destino, largura, altura)
`;

const navegador = await chromium.launch({
  args: [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--enable-webgl",
  ],
});

try {
  for (const id of MODELOS) {
    console.log(`abrindo ${id}...`);
    const pagina = await navegador.newPage({
      viewport: { width: 1280, height: 820 },
      deviceScaleFactor: 1,
    });
    await pagina.goto(`${BASE}/${id}/`, { waitUntil: "networkidle", timeout: 90000 });
    await pagina.waitForTimeout(4000);
    const png = `/tmp/capa-${id}.png`;
    await pagina.screenshot({ path: png });
    await pagina.close();
    execFileSync("python3", ["-c", CONVERTER, png, `modelos/${id}/capa.jpg`], {
      stdio: "inherit",
    });
    console.log(`capa ${id}: ${statSync(`modelos/${id}/capa.jpg`).size} bytes`);
  }
} finally {
  await navegador.close();
}
