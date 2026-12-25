// Cena 3D do modelo "Curso Online".
// Três ondas de conhecimento em wireframe, em camadas, com partículas subindo.
// three.js r160 vem do CDN unpkg (script clássico), carregado antes deste arquivo (window.THREE).

const palco = document.getElementById("cena");
const canvas = document.getElementById("canvas");
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Menu mobile (independente do WebGL)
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

function texturaPonto() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.7)");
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
  cena.fog = new THREE.FogExp2(0x060d1f, 0.055);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
  camera.position.set(0, 2.3, 7.4);
  camera.lookAt(0, -0.35, 0);

  const corDestaque = new THREE.Color(palco.dataset.cor || "#38bdf8");

  // --- Ondas em camadas ---
  const largura = 16;
  const profundidade = 11;
  const segX = 54;
  const segY = 36;
  const camadas = [
    { cor: 0x38bdf8, opacidade: 0.62, ampX: 0.52, ampY: 0.36, vel: 1.0, y: 0.15, z: -1.6 },
    { cor: 0x6366f1, opacidade: 0.42, ampX: 0.44, ampY: 0.42, vel: 0.78, y: -0.35, z: 0.4 },
    { cor: 0x22d3ee, opacidade: 0.26, ampX: 0.62, ampY: 0.4, vel: 1.24, y: 0.55, z: -3.4 },
  ];

  const ondas = camadas.map((cfg, indice) => {
    const geo = new THREE.PlaneGeometry(largura, profundidade, segX, segY);
    geo.rotateX(-Math.PI / 2);
    const base = Float32Array.from(geo.attributes.position.array);
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.cor,
      wireframe: true,
      transparent: true,
      opacity: cfg.opacidade,
      depthWrite: false,
    });
    const malha = new THREE.Mesh(geo, mat);
    malha.position.set(0, cfg.y, cfg.z);
    malha.rotation.y = (indice - 1) * 0.14;
    cena.add(malha);
    return { malha, geo, base, cfg, indice };
  });

  // Ponto luminoso sob as ondas (dá profundidade à cena)
  const brilho = new THREE.PointLight(0x38bdf8, 40, 30, 2);
  brilho.position.set(0, 0.4, 1.2);
  cena.add(brilho);

  // --- Partículas subindo (como trilhas de aula concluída) ---
  const QTD = 130;
  const pos = new Float32Array(QTD * 3);
  const cores = new Float32Array(QTD * 3);
  const dados = [];
  const ciano = new THREE.Color("#67e8f9");
  for (let i = 0; i < QTD; i++) {
    dados.push({
      vida: Math.random(),
      vel: 0.18 + Math.random() * 0.34,
      x: (Math.random() - 0.5) * 9,
      z: (Math.random() - 0.5) * 5 - 0.6,
      fase: Math.random() * Math.PI * 2,
    });
    const c = corDestaque.clone().lerp(ciano, Math.random());
    cores.set([c.r, c.g, c.b], i * 3);
  }
  const geoParticulas = new THREE.BufferGeometry();
  geoParticulas.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geoParticulas.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  const particulas = new THREE.Points(
    geoParticulas,
    new THREE.PointsMaterial({ size: 0.14, map: texturaPonto(), vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  cena.add(particulas);

  // --- Interação, resize e loop ---
  const mouse = { x: 0, y: 0 };
  const suave = { x: 0, y: 0 };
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
      // Desloca os vértices de cada onda em senoides cruzadas
      for (const o of ondas) {
        const arr = o.geo.attributes.position.array;
        const { ampX, ampY, vel } = o.cfg;
        for (let i = 0; i < arr.length; i += 3) {
          const x = o.base[i];
          const z = o.base[i + 2];
          const y = Math.sin(x * 0.85 + t * vel + o.indice * 1.3) * ampX
                  + Math.cos(z * 1.15 - t * vel * 0.8 + o.indice) * ampY
                  + Math.sin((x + z) * 0.55 + t * 0.6) * 0.18;
          arr[i + 1] = y;
        }
        o.geo.attributes.position.needsUpdate = true;
        o.malha.position.x = Math.sin(t * 0.22 + o.indice) * 0.35;
      }

      const pp = geoParticulas.attributes.position.array;
      for (let i = 0; i < QTD; i++) {
        const d = dados[i];
        d.vida += d.vel * 0.016;
        if (d.vida > 1) d.vida -= 1;
        pp[i * 3] = d.x + Math.sin(t * 0.7 + d.fase) * 0.25;
        pp[i * 3 + 1] = -1.8 + d.vida * 4.6;
        pp[i * 3 + 2] = d.z + Math.cos(t * 0.5 + d.fase) * 0.2;
      }
      geoParticulas.attributes.position.needsUpdate = true;

      brilho.intensity = 34 + Math.sin(t * 1.5) * 8;

      suave.x += (mouse.x - suave.x) * 0.05;
      suave.y += (mouse.y - suave.y) * 0.05;
      cena.rotation.y = suave.x * 0.16;
      camera.position.x = suave.x * 0.9;
      camera.position.y = 2.3 - suave.y * 0.5;
      camera.lookAt(0, -0.35, 0);

      renderer.render(cena, camera);
    }
    if (!reduzirMovimento) requestAnimationFrame(quadro);
  }
  quadro();
  if (reduzirMovimento) renderer.render(cena, camera);
}

iniciar();
