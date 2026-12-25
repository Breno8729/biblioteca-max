// Cena 3D do modelo "Loja de Roupas".
// Tecido ondulante em malha metálica + brilhos flutuantes, na cor de destaque.
// three.js r160 vem do CDN unpkg (script clássico), carregado antes deste arquivo (window.THREE).

const palco = document.getElementById("cena");
const canvas = document.getElementById("canvas");
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Menu mobile e sacola (independentes do WebGL)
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

const contador = document.querySelector(".sacola-contador");
const aviso = document.getElementById("avisoSacola");
let itens = 0;
document.querySelectorAll(".produto__botao").forEach((botao) => {
  botao.addEventListener("click", () => {
    itens += 1;
    contador.textContent = String(itens);
    aviso.textContent = `${botao.dataset.produto} foi para a sacola · ${itens} ${itens === 1 ? "item" : "itens"}`;
  });
});

const form = document.getElementById("formNewsletter");
const msg = document.getElementById("msgNewsletter");
if (form && msg) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    msg.textContent = valido
      ? "Pronto! Você está na lista e vai receber o próximo lançamento primeiro."
      : "Confira o e-mail: parece que faltou algo no endereço.";
    if (valido) form.reset();
  });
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const cena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const camera = camara;
  camera.position.set(0, 0.75, 8.4);
  camera.lookAt(0, -0.1, 0);

  const destaque = new THREE.Color(palco.dataset.cor || "#e11d48");

  // --- Luzes ---
  cena.add(new THREE.AmbientLight(0xffd9e2, 0.6));
  const luz1 = new THREE.DirectionalLight(0xffffff, 2.4);
  luz1.position.set(4, 5, 6);
  cena.add(luz1);
  const luzRosa = new THREE.PointLight(0xff4d79, 60, 24, 2);
  luzRosa.position.set(-3.4, 1.8, 3.2);
  cena.add(luzRosa);
  const luzQuente = new THREE.PointLight(0xffb07a, 34, 24, 2);
  luzQuente.position.set(3.4, -1.6, 2.8);
  cena.add(luzQuente);
  const luzFundo = new THREE.DirectionalLight(0x8fb4ff, 0.9);
  luzFundo.position.set(3, 2, -4);
  cena.add(luzFundo);

  // --- Tecido ondulante ---
  const SEG_X = 76;
  const SEG_Y = 46;
  const geo = new THREE.PlaneGeometry(7.9, 4.9, SEG_X, SEG_Y);
  const base = Float32Array.from(geo.attributes.position.array);
  const mat = new THREE.MeshStandardMaterial({
    color: destaque,
    roughness: 0.3,
    metalness: 0.42,
    side: THREE.DoubleSide,
    flatShading: false,
  });
  const tecido = new THREE.Mesh(geo, mat);
  tecido.rotation.set(-1.02, 0.12, 0.24);
  tecido.position.set(0, -0.3, 0);
  cena.add(tecido);

  // Segunda dobra de tecido ao fundo, mais escura, para dar profundidade
  const geoFundo = new THREE.PlaneGeometry(7.9, 4.9, 40, 24);
  const baseFundo = Float32Array.from(geoFundo.attributes.position.array);
  const tecidoFundo = new THREE.Mesh(
    geoFundo,
    new THREE.MeshStandardMaterial({ color: 0x7f1029, roughness: 0.55, metalness: 0.3, side: THREE.DoubleSide })
  );
  tecidoFundo.rotation.set(-1.22, -0.2, -0.3);
  tecidoFundo.position.set(0.3, -0.9, -1.6);
  cena.add(tecidoFundo);

  // --- Brilhos (lantejoulas) flutuando ---
  const QTD = 150;
  const pos = new Float32Array(QTD * 3);
  const dados = [];
  for (let i = 0; i < QTD; i++) {
    dados.push({
      x: (Math.random() - 0.5) * 8,
      y: (Math.random() - 0.5) * 5.4,
      z: 0.8 + Math.random() * 2.6,
      fase: Math.random() * Math.PI * 2,
      vel: 0.3 + Math.random() * 0.6,
    });
  }
  const geoBrilhos = new THREE.BufferGeometry();
  geoBrilhos.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const brilhos = new THREE.Points(
    geoBrilhos,
    new THREE.PointsMaterial({ size: 0.13, map: texturaPonto(), color: 0xffd9e2, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  cena.add(brilhos);

  // Esferas satélite (botões de roupa estilizados)
  const esferas = [];
  const geoEsfera = new THREE.SphereGeometry(0.12, 20, 16);
  const matEsfera = new THREE.MeshStandardMaterial({ color: 0xffd9e2, roughness: 0.2, metalness: 0.75 });
  const pontosEsfera = [[-2.9, 1.7, 1.4], [3.0, 1.5, 0.8], [2.7, -1.6, 1.6], [-3.0, -1.5, 0.9], [0.2, 2.3, 1.2]];
  pontosEsfera.forEach(([x, y, z], i) => {
    const e = new THREE.Mesh(geoEsfera, matEsfera);
    e.position.set(x, y, z);
    e.scale.setScalar(0.8 + (i % 3) * 0.35);
    e.userData = { base: new THREE.Vector3(x, y, z), fase: i * 1.4 };
    esferas.push(e);
    cena.add(e);
  });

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
      // Ondas do tecido principal
      const arr = geo.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = base[i];
        const y = base[i + 1];
        const z = Math.sin(x * 1.05 + t * 0.9) * 0.42
                + Math.cos(y * 1.45 + t * 0.72) * 0.3
                + Math.sin((x - y) * 0.62 + t * 0.55) * 0.2;
        arr[i + 2] = z;
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
      tecido.rotation.y = 0.12 + Math.sin(t * 0.35) * 0.1;

      // Ondas do tecido de fundo
      const arrF = geoFundo.attributes.position.array;
      for (let i = 0; i < arrF.length; i += 3) {
        const x = baseFundo[i];
        const y = baseFundo[i + 1];
        arrF[i + 2] = Math.sin(x * 0.7 - t * 0.6 + 1.2) * 0.4 + Math.cos(y * 1.0 + t * 0.5) * 0.28;
      }
      geoFundo.attributes.position.needsUpdate = true;
      geoFundo.computeVertexNormals();

      const bp = geoBrilhos.attributes.position.array;
      for (let i = 0; i < QTD; i++) {
        const d = dados[i];
        bp[i * 3] = d.x + Math.sin(t * 0.5 + d.fase) * 0.35;
        bp[i * 3 + 1] = d.y + Math.sin(t * 0.8 + d.fase) * 0.3;
        bp[i * 3 + 2] = d.z;
      }
      geoBrilhos.attributes.position.needsUpdate = true;
      brilhos.material.opacity = 0.75 + Math.sin(t * 2.4) * 0.15;

      for (const e of esferas) {
        e.position.y = e.userData.base.y + Math.sin(t * 0.9 + e.userData.fase) * 0.2;
        e.position.x = e.userData.base.x + Math.cos(t * 0.5 + e.userData.fase) * 0.14;
      }

      luzRosa.intensity = 54 + Math.sin(t * 1.8) * 10;

      suave.x += (mouse.x - suave.x) * 0.05;
      suave.y += (mouse.y - suave.y) * 0.05;
      camera.position.x = suave.x * 0.8;
      camera.position.y = 0.75 - suave.y * 0.5;
      camera.lookAt(0, -0.1, 0);

      renderer.render(cena, camera);
    }
    if (!reduzirMovimento) requestAnimationFrame(quadro);
  }
  quadro();
  if (reduzirMovimento) renderer.render(cena, camera);
}

iniciar();
