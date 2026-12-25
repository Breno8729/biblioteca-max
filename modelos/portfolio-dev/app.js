// Cena 3D do modelo "Portfólio de Designer/Dev".
// Núcleo wireframe + cards de interface orbitando em três órbitas inclinadas.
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

// Monta um "card" de interface: placa escura com borda e blocos internos.
function criarCard(cores, largura = 1.5, altura = 1.02) {
  const grupo = new THREE.Group();

  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x14142a, roughness: 0.45, metalness: 0.35 })
  );
  grupo.add(placa);

  const borda = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(largura + 0.02, altura + 0.02, 0.07)),
    new THREE.LineBasicMaterial({ color: cores[0], transparent: true, opacity: 0.85 })
  );
  grupo.add(borda);

  const frente = 0.036;
  // Barra de "título"
  const barra = new THREE.Mesh(
    new THREE.PlaneGeometry(largura * 0.34, 0.07),
    new THREE.MeshBasicMaterial({ color: cores[0] })
  );
  barra.position.set(-largura * 0.26, altura * 0.3, frente);
  grupo.add(barra);

  // Três pontinhos de janela
  [-0.62, -0.52, -0.42].forEach((x, i) => {
    const p = new THREE.Mesh(
      new THREE.CircleGeometry(0.026, 12),
      new THREE.MeshBasicMaterial({ color: cores[i % cores.length], transparent: true, opacity: 0.9 })
    );
    p.position.set(largura * x, altura * 0.31, frente);
    grupo.add(p);
  });

  // Bloco de destaque
  const bloco = new THREE.Mesh(
    new THREE.PlaneGeometry(largura * 0.36, altura * 0.32),
    new THREE.MeshBasicMaterial({ color: cores[1], transparent: true, opacity: 0.9 })
  );
  bloco.position.set(-largura * 0.22, -altura * 0.06, frente);
  grupo.add(bloco);

  // Linhas de texto
  [0.04, -0.14, -0.32].forEach((y, i) => {
    const linha = new THREE.Mesh(
      new THREE.PlaneGeometry(largura * (i === 1 ? 0.4 : 0.32), 0.035),
      new THREE.MeshBasicMaterial({ color: 0x9a97b5, transparent: true, opacity: 0.55 })
    );
    linha.position.set(largura * 0.26, altura * y, frente);
    grupo.add(linha);
  });

  return grupo;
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
  camera.position.set(0, 0.5, 8.2);
  camera.lookAt(0, 0, 0);

  const violeta = new THREE.Color("#a78bfa");
  const ciano = new THREE.Color("#22d3ee");

  // --- Luzes ---
  cena.add(new THREE.AmbientLight(0x8f86d9, 0.9));
  const luz1 = new THREE.PointLight(0xa78bfa, 60, 30, 2);
  luz1.position.set(-4, 3, 5);
  cena.add(luz1);
  const luz2 = new THREE.PointLight(0x22d3ee, 45, 30, 2);
  luz2.position.set(4, -2, 4);
  cena.add(luz2);

  // --- Estrelas de fundo ---
  const estrelasQtd = 420;
  const estrelasPos = new Float32Array(estrelasQtd * 3);
  const estrelasCor = new Float32Array(estrelasQtd * 3);
  for (let i = 0; i < estrelasQtd; i++) {
    const r = 6 + Math.random() * 10;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    estrelasPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    estrelasPos[i * 3 + 1] = r * Math.cos(phi) * 0.7;
    estrelasPos[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 2;
    const c = Math.random() > 0.5 ? violeta : ciano;
    estrelasCor.set([c.r, c.g, c.b], i * 3);
  }
  const estrelasGeo = new THREE.BufferGeometry();
  estrelasGeo.setAttribute("position", new THREE.BufferAttribute(estrelasPos, 3));
  estrelasGeo.setAttribute("color", new THREE.BufferAttribute(estrelasCor, 3));
  const estrelas = new THREE.Points(
    estrelasGeo,
    new THREE.PointsMaterial({ size: 0.11, map: texturaPonto(), vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  cena.add(estrelas);

  // --- Núcleo wireframe ---
  const nucleo = new THREE.Group();
  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshBasicMaterial({ color: violeta, wireframe: true, transparent: true, opacity: 0.85 })
  );
  nucleo.add(ico);
  const cristal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({ color: 0x1b1738, roughness: 0.2, metalness: 0.7, emissive: 0x22d3ee, emissiveIntensity: 0.45, flatShading: true })
  );
  nucleo.add(cristal);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.3, 0.012, 8, 120),
    new THREE.MeshBasicMaterial({ color: ciano, transparent: true, opacity: 0.6 })
  );
  halo.rotation.x = Math.PI / 2.3;
  nucleo.add(halo);
  cena.add(nucleo);

  // --- Cards orbitando ---
  const paletas = [
    [violeta, ciano],
    [ciano, violeta],
    [new THREE.Color("#f0abfc"), new THREE.Color("#a78bfa")],
    [new THREE.Color("#67e8f9"), new THREE.Color("#e879f9")],
  ];
  const inclinacoes = [
    [0.55, 0.18],
    [-0.5, 0.42],
    [0.15, -0.62],
  ];
  const orbitas = [];
  const QTD = 6;
  for (let i = 0; i < QTD; i++) {
    const orbita = new THREE.Group();
    const incl = inclinacoes[i % inclinacoes.length];
    orbita.rotation.set(incl[0], 0, incl[1]);

    const pivo = new THREE.Group();
    orbita.add(pivo);

    const card = criarCard(paletas[i % paletas.length]);
    const raio = 2.35 + (i % 3) * 0.5;
    card.position.x = i % 2 ? -raio : raio;
    card.rotation.y = i % 2 ? Math.PI : 0;
    card.scale.setScalar(1.02 - (i % 3) * 0.08);
    pivo.add(card);

    cena.add(orbita);
    orbitas.push({
      pivo,
      card,
      vel: (i % 2 ? -1 : 1) * (0.26 + (i % 3) * 0.07),
      fase: i * 1.07 + (i < 3 ? 0 : Math.PI),
      baseY: 0,
      faseFlutua: i * 1.7,
    });
  }

  // Anéis finos decorativos
  const anelA = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.008, 6, 180),
    new THREE.MeshBasicMaterial({ color: violeta, transparent: true, opacity: 0.35 })
  );
  anelA.rotation.set(1.2, 0.3, 0.1);
  cena.add(anelA);
  const anelB = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.006, 6, 180),
    new THREE.MeshBasicMaterial({ color: ciano, transparent: true, opacity: 0.28 })
  );
  anelB.rotation.set(-0.8, -0.5, 0.6);
  cena.add(anelB);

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
      nucleo.rotation.y = t * 0.35;
      nucleo.rotation.x = Math.sin(t * 0.4) * 0.25;
      ico.scale.setScalar(1 + Math.sin(t * 1.6) * 0.04);
      cristal.rotation.y = -t * 0.8;
      cristal.rotation.z = t * 0.4;
      halo.rotation.z = t * 0.5;

      for (const o of orbitas) {
        o.pivo.rotation.y = o.fase + t * o.vel;
        o.card.position.y = Math.sin(t * 1.2 + o.faseFlutua) * 0.1;
        o.card.rotation.z = Math.sin(t * 0.7 + o.faseFlutua) * 0.06;
      }

      anelA.rotation.z = t * 0.1;
      anelB.rotation.z = -t * 0.08;
      estrelas.rotation.y = t * 0.012;

      suave.x += (mouse.x - suave.x) * 0.05;
      suave.y += (mouse.y - suave.y) * 0.05;
      cena.rotation.y = suave.x * 0.3;
      cena.rotation.x = suave.y * 0.16;

      renderer.render(cena, camera);
    }
    if (!reduzirMovimento) requestAnimationFrame(quadro);
  }
  quadro();
  if (reduzirMovimento) renderer.render(cena, camera);
}

iniciar();
