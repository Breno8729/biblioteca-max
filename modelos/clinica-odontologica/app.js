// Cena 3D do modelo "Clínica Odontológica".
// Esfera de partículas (fibonacci) + anéis orbitais + cristais flutuantes.
// three.js r160 vem do CDN unpkg (script clássico), carregado antes deste arquivo (window.THREE).

const palco = document.getElementById("cena");
const canvas = document.getElementById("canvas");
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Menu mobile (funciona mesmo se o WebGL falhar)
const botaoMenu = document.querySelector(".menu-botao");
const menu = document.getElementById("menu");
if (botaoMenu && menu) {
  botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
  });
  menu.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      menu.classList.remove("aberto");
      botaoMenu.setAttribute("aria-expanded", "false");
    })
  );
}

function criarTexturaPonto() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.85)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function iniciar() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (erro) {
    palco.classList.add("sem-webgl");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.25, 7.6);

  const corDestaque = new THREE.Color(palco.dataset.cor || "#0d9488");

  // --- Esfera de partículas ---
  const TOTAL = 2200;
  const raio = 2.25;
  const posicoes = new Float32Array(TOTAL * 3);
  const bases = [];
  const cores = new Float32Array(TOTAL * 3);
  const ouro = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < TOTAL; i++) {
    const y = 1 - (i / (TOTAL - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const t = ouro * i;
    const px = Math.cos(t) * r * raio;
    const py = y * raio;
    const pz = Math.sin(t) * r * raio;
    posicoes.set([px, py, pz], i * 3);
    bases.push([px, py, pz, 1]);
    const mistura = (py / raio + 1) / 2;
    const cor = new THREE.Color().copy(corDestaque).lerp(new THREE.Color("#ffffff"), 0.02 + mistura * 0.3);
    cores.set([cor.r, cor.g, cor.b], i * 3);
  }
  const geoParticulas = new THREE.BufferGeometry();
  geoParticulas.setAttribute("position", new THREE.BufferAttribute(posicoes, 3));
  geoParticulas.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  const materialParticulas = new THREE.PointsMaterial({
    size: 0.105,
    map: criarTexturaPonto(),
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.NormalBlending,
    sizeAttenuation: true,
  });
  const particulas = new THREE.Points(geoParticulas, materialParticulas);
  cena.add(particulas);

  // --- Anéis orbitais ---
  const anel1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.95, 0.028, 12, 220),
    new THREE.MeshBasicMaterial({ color: corDestaque, transparent: true, opacity: 0.65 })
  );
  anel1.rotation.set(1.15, 0.25, 0.2);
  cena.add(anel1);

  const anel2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.014, 10, 220),
    new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.55 })
  );
  anel2.rotation.set(-0.9, -0.4, 0.5);
  cena.add(anel2);

  // --- Cristais flutuantes ---
  const luz = new THREE.AmbientLight(0xffffff, 1.4);
  cena.add(luz);
  const luzDir = new THREE.DirectionalLight(0xffffff, 2.4);
  luzDir.position.set(4, 5, 6);
  cena.add(luzDir);
  const luzPonto = new THREE.PointLight(corDestaque, 18, 20);
  luzPonto.position.set(-3, -2, 4);
  cena.add(luzPonto);

  const cristais = [];
  const geoCristal = new THREE.OctahedronGeometry(0.17, 0);
  const matCristal = new THREE.MeshStandardMaterial({ color: corDestaque, roughness: 0.18, metalness: 0.55, flatShading: true });
  const matCristalClaro = new THREE.MeshStandardMaterial({ color: 0xccfbf1, roughness: 0.2, metalness: 0.3, flatShading: true });
  const dadosCristais = [
    [-2.9, 1.6, 0.6, 1.0], [3.0, 1.2, -0.4, 1.3], [2.7, -1.7, 0.8, 0.9],
    [-2.6, -2.0, -0.5, 1.15], [0.4, 2.9, 0.9, 0.8], [0.9, -3.0, -0.6, 1.05],
  ];
  dadosCristais.forEach(([x, y, z, escala], i) => {
    const m = new THREE.Mesh(geoCristal, i % 2 ? matCristalClaro : matCristal);
    m.position.set(x, y, z);
    m.scale.setScalar(escala);
    m.userData = { base: new THREE.Vector3(x, y, z), fase: i * 1.31, giro: 0.25 + i * 0.07 };
    cristais.push(m);
    cena.add(m);
  });

  // Poeira luminosa ao fundo
  const poeiraQtd = 160;
  const poeiraPos = new Float32Array(poeiraQtd * 3);
  for (let i = 0; i < poeiraQtd; i++) {
    poeiraPos[i * 3] = (Math.random() - 0.5) * 12;
    poeiraPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    poeiraPos[i * 3 + 2] = -2 - Math.random() * 4;
  }
  const poeiraGeo = new THREE.BufferGeometry();
  poeiraGeo.setAttribute("position", new THREE.BufferAttribute(poeiraPos, 3));
  const poeira = new THREE.Points(
    poeiraGeo,
    new THREE.PointsMaterial({ size: 0.06, color: 0x5eead4, map: criarTexturaPonto(), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  cena.add(poeira);

  // --- Interação e ciclo de vida ---
  const alvo = { x: 0, y: 0 };
  const mouse = { x: 0, y: 0 };
  const palcoEl = palco.parentElement;
  palcoEl.addEventListener("pointermove", (e) => {
    const r = palcoEl.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  palcoEl.addEventListener("pointerleave", () => { mouse.x = 0; mouse.y = 0; });

  function dimensionar() {
    const w = palco.clientWidth || 1;
    const h = palco.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  dimensionar();
  new ResizeObserver(dimensionar).observe(palco);

  let visivel = true;
  new IntersectionObserver((entradas) => { visivel = entradas[0].isIntersecting; }, { threshold: 0.02 }).observe(palco);

  const relogio = new THREE.Clock();
  function quadro() {
    const t = relogio.getElapsedTime();
    if (visivel) {
      // Respiração das partículas: cada ponto pulsa a partir do centro
      const arr = geoParticulas.attributes.position.array;
      for (let i = 0; i < TOTAL; i++) {
        const b = bases[i];
        const pulso = 1 + 0.035 * Math.sin(t * 1.4 + b[1] * 1.6 + b[0] * 0.9);
        const torcao = 0.08 * Math.sin(t * 0.5 + b[1] * 0.7);
        const cos = Math.cos(torcao), sin = Math.sin(torcao);
        arr[i * 3] = (b[0] * cos - b[2] * sin) * pulso;
        arr[i * 3 + 1] = b[1] * pulso + 0.06 * Math.sin(t * 0.8 + b[0] * 2);
        arr[i * 3 + 2] = (b[0] * sin + b[2] * cos) * pulso;
      }
      geoParticulas.attributes.position.needsUpdate = true;

      particulas.rotation.y = t * 0.12;
      anel1.rotation.z = t * 0.22;
      anel2.rotation.z = -t * 0.16;
      anel2.rotation.y = Math.sin(t * 0.3) * 0.25;
      poeira.rotation.y = t * 0.02;

      for (const c of cristais) {
        const d = c.userData;
        c.position.y = d.base.y + Math.sin(t * 0.9 + d.fase) * 0.18;
        c.rotation.x = t * d.giro + d.fase;
        c.rotation.y = t * d.giro * 0.8;
      }

      alvo.x += (mouse.x * 0.28 - alvo.x) * 0.05;
      alvo.y += (mouse.y * 0.18 - alvo.y) * 0.05;
      cena.rotation.y = alvo.x;
      cena.rotation.x = alvo.y;

      renderer.render(cena, camera);
    }
    if (!reduzirMovimento) requestAnimationFrame(quadro);
  }
  quadro();
  if (reduzirMovimento) {
    relogio.getElapsedTime();
    renderer.render(cena, camera);
  }
}

iniciar();
