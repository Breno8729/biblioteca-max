// Cena 3D do modelo "Cafeteria".
// Xícara flutuante com café, vapor em partículas e grãos orbitando.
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

function texturaSuave() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.6)");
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.9, 7.4);
  camera.lookAt(0, 0.15, 0);

  const destaque = new THREE.Color(palco.dataset.cor || "#e8a33d");

  // --- Luzes ---
  cena.add(new THREE.AmbientLight(0xffe2bd, 0.55));
  const luzPrincipal = new THREE.DirectionalLight(0xfff1dc, 2.6);
  luzPrincipal.position.set(4, 6, 5);
  cena.add(luzPrincipal);
  const luzQuente = new THREE.PointLight(0xff9440, 40, 22, 2);
  luzQuente.position.set(-3.2, 2.4, 2.4);
  cena.add(luzQuente);
  const luzFria = new THREE.DirectionalLight(0x7c9cff, 0.7);
  luzFria.position.set(-4, -1, -3);
  cena.add(luzFria);

  // --- Grupo principal (xícara) ---
  const conjunto = new THREE.Group();
  cena.add(conjunto);

  const matLouca = new THREE.MeshStandardMaterial({ color: 0xf3e4cf, roughness: 0.32, metalness: 0.05 });
  const matLoucaEscura = new THREE.MeshStandardMaterial({ color: 0xdcc7aa, roughness: 0.42, metalness: 0.05 });

  // Pires
  const pires = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.28, 0.1, 72), matLoucaEscura);
  pires.position.y = -0.86;
  conjunto.add(pires);
  const aroPires = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.045, 14, 90), matLouca);
  aroPires.rotation.x = Math.PI / 2;
  aroPires.position.y = -0.8;
  conjunto.add(aroPires);

  // Corpo da xícara (aberto em cima)
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(1.07, 0.7, 1.2, 64, 1, true), matLouca);
  corpo.material.side = THREE.DoubleSide;
  corpo.position.y = -0.2;
  conjunto.add(corpo);
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), matLoucaEscura);
  fundo.rotation.x = Math.PI / 2;
  fundo.position.y = -0.8;
  conjunto.add(fundo);

  // Borda
  const borda = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.045, 16, 90), matLouca);
  borda.rotation.x = Math.PI / 2;
  borda.position.y = 0.4;
  conjunto.add(borda);

  // Café
  const cafe = new THREE.Mesh(
    new THREE.CircleGeometry(1.03, 64),
    new THREE.MeshPhysicalMaterial({ color: 0x2e160a, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 })
  );
  cafe.rotation.x = -Math.PI / 2;
  cafe.position.y = 0.31;
  conjunto.add(cafe);
  const creme = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.05, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.6 })
  );
  creme.rotation.x = -Math.PI / 2;
  creme.position.y = 0.315;
  creme.scale.set(1.2, 0.8, 1);
  conjunto.add(creme);

  // Alça
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.085, 18, 48, Math.PI * 1.35), matLouca);
  alca.position.set(1.1, -0.1, 0);
  alca.rotation.z = -Math.PI * 0.675;
  alca.scale.set(1, 1.12, 1);
  conjunto.add(alca);

  // Canela/pó de café sobre a espuma
  const graosGeo = new THREE.SphereGeometry(0.1, 14, 12);
  const matGrao = new THREE.MeshStandardMaterial({ color: 0x5a2f17, roughness: 0.75, metalness: 0.05 });
  const matGraoClaro = new THREE.MeshStandardMaterial({ color: 0x8a4a22, roughness: 0.7 });
  const orbitas = new THREE.Group();
  orbitas.rotation.set(0.42, 0, -0.22);
  cena.add(orbitas);
  const graos = [];
  const QTD_GRAOS = 16;
  for (let i = 0; i < QTD_GRAOS; i++) {
    const g = new THREE.Mesh(graosGeo, i % 3 === 0 ? matGraoClaro : matGrao);
    const raio = 2.35 + (i % 3) * 0.22;
    const ang = (i / QTD_GRAOS) * Math.PI * 2;
    g.position.set(Math.cos(ang) * raio, (i % 2 ? 1 : -1) * (0.35 + (i % 4) * 0.22), Math.sin(ang) * raio);
    g.scale.set(1, 1.38, 0.92);
    g.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    g.userData = { ang, raio, y: g.position.y, fase: i * 0.9 };
    graos.push(g);
    orbitas.add(g);
  }

  // --- Vapor em partículas ---
  const QTD_VAPOR = 90;
  const vaporPos = new Float32Array(QTD_VAPOR * 3);
  const vaporDados = [];
  for (let i = 0; i < QTD_VAPOR; i++) {
    const vida = Math.random();
    vaporDados.push({ vida, vel: 0.28 + Math.random() * 0.24, fase: Math.random() * Math.PI * 2, raio: Math.random() * 0.42 });
    vaporPos[i * 3] = (Math.random() - 0.5) * 0.8;
    vaporPos[i * 3 + 1] = 0.45 + vida * 2.2;
    vaporPos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  const vaporGeo = new THREE.BufferGeometry();
  vaporGeo.setAttribute("position", new THREE.BufferAttribute(vaporPos, 3));
  const vapor = new THREE.Points(
    vaporGeo,
    new THREE.PointsMaterial({ size: 0.34, map: texturaSuave(), color: 0xfff0dc, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  conjunto.add(vapor);

  // Brilho no chão (disco suave)
  const brilho = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshBasicMaterial({ color: destaque, transparent: true, opacity: 0.1, depthWrite: false })
  );
  brilho.rotation.x = -Math.PI / 2;
  brilho.position.y = -1.65;
  cena.add(brilho);

  // Poeirinha dourada
  const poeiraQtd = 90;
  const poeiraPos = new Float32Array(poeiraQtd * 3);
  for (let i = 0; i < poeiraQtd; i++) {
    poeiraPos[i * 3] = (Math.random() - 0.5) * 11;
    poeiraPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    poeiraPos[i * 3 + 2] = -1.5 - Math.random() * 4;
  }
  const poeiraGeo = new THREE.BufferGeometry();
  poeiraGeo.setAttribute("position", new THREE.BufferAttribute(poeiraPos, 3));
  const poeira = new THREE.Points(
    poeiraGeo,
    new THREE.PointsMaterial({ size: 0.07, map: texturaSuave(), color: 0xffc36b, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  cena.add(poeira);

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
      conjunto.position.y = Math.sin(t * 0.9) * 0.09;
      conjunto.rotation.y = t * 0.28 + suave.x * 0.4;
      conjunto.rotation.z = Math.sin(t * 0.6) * 0.02;
      camera.position.y = 0.9 + suave.y * -0.35;
      camera.lookAt(0, 0.15, 0);

      cafe.rotation.z = t * 0.12;
      creme.rotation.z = -t * 0.2;

      orbitas.rotation.y = t * 0.22;
      for (const g of graos) {
        const d = g.userData;
        const a = d.ang + t * 0.22;
        g.position.set(Math.cos(a) * d.raio, d.y + Math.sin(t * 1.1 + d.fase) * 0.14, Math.sin(a) * d.raio);
        g.rotation.x = t * 0.5 + d.fase;
        g.rotation.y = t * 0.4 + d.fase;
      }

      const vp = vaporGeo.attributes.position.array;
      for (let i = 0; i < QTD_VAPOR; i++) {
        const d = vaporDados[i];
        d.vida += d.vel * 0.016;
        if (d.vida > 1) d.vida -= 1;
        const altura = d.vida;
        vp[i * 3] = Math.sin(t * 0.9 + d.fase + altura * 5) * d.raio * (0.3 + altura) + Math.sin(altura * 8 + d.fase) * 0.22;
        vp[i * 3 + 1] = 0.45 + altura * 2.3;
        vp[i * 3 + 2] = Math.cos(t * 0.7 + d.fase + altura * 4) * d.raio * (0.25 + altura) * 0.7;
      }
      vaporGeo.attributes.position.needsUpdate = true;
      vapor.material.opacity = 0.26;

      poeira.rotation.y = t * 0.03;
      luzQuente.intensity = 36 + Math.sin(t * 2.2) * 6;

      suave.x += (mouse.x - suave.x) * 0.05;
      suave.y += (mouse.y - suave.y) * 0.05;

      renderer.render(cena, camera);
    }
    if (!reduzirMovimento) requestAnimationFrame(quadro);
  }
  quadro();
  if (reduzirMovimento) renderer.render(cena, camera);
}

iniciar();
