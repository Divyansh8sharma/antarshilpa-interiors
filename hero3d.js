/* ==========================================================================
   ANTARSHILPA INTERIORS — CLASSY LUXURY INTERIOR HERO CONTROLLER (hero3d.js)
   - Full-bleed Premium Interior Background Showcase with 3D Depth Parallax
   - Interactive & Auto-Cycling Curated Interior Scenes (Living, Penthouse, Kitchen, Suite)
   - Subtle Transparent 3D Ambient Golden Sunlight Dust Motes Overlay
   ========================================================================== */

(function () {
  const heroSection = document.getElementById('stage-3d');
  const bgStack = document.getElementById('heroBgStack');
  const slides = document.querySelectorAll('.hero-bg-slide');
  const pillBtns = document.querySelectorAll('.scene-pill');
  const sceneTag = document.getElementById('heroSceneTag');
  const sceneTitle = document.getElementById('heroSceneTitle');
  const sceneDesc = document.getElementById('heroSceneDesc');
  const canvas = document.getElementById('hero3dCanvas');

  const SCENES = [
    {
      tag: 'Featured Residence • 01 / 04',
      title: 'Warm Oak & Travertine Living',
      desc: 'Herringbone oak flooring, bespoke fluted wall panelling & brushed brass globe luminaires.'
    },
    {
      tag: 'Signature Penthouse • 02 / 04',
      title: 'Noir & Brass Evening Lounge',
      desc: 'Bookmatched Nero Marquina marble feature wall, warm 2700K cove lighting & designer glass chandelier.'
    },
    {
      tag: 'Culinary Architecture • 03 / 04',
      title: 'Calacatta Waterfall Kitchen',
      desc: 'Italian marble waterfall island, fluted bronze glass cabinetry & integrated warm LED profiles.'
    },
    {
      tag: 'Private Sanctuary • 04 / 04',
      title: 'Champagne Cove Master Suite',
      desc: 'Sculpted upholstered headboard, golden recessed ceiling cove & bespoke floating media console.'
    }
  ];

  let currentSlide = 0;
  let autoTimer = null;

  function activateSlide(index) {
    currentSlide = (index + SCENES.length) % SCENES.length;

    slides.forEach((slide, idx) => {
      slide.classList.toggle('active', idx === currentSlide);
    });

    pillBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === currentSlide);
    });

    const meta = SCENES[currentSlide];
    if (sceneTag) sceneTag.textContent = meta.tag;
    if (sceneTitle) sceneTitle.textContent = meta.title;
    if (sceneDesc) sceneDesc.textContent = meta.desc;
  }

  function resetAutoCycle() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      activateSlide(currentSlide + 1);
    }, 6500);
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-slide-btn') || '0', 10);
      activateSlide(idx);
      resetAutoCycle();
    });
  });

  if (slides.length > 1) {
    resetAutoCycle();
  }

  // Smooth 3D Mouse Depth Parallax on the Interior Background
  if (heroSection && bgStack) {
    window.addEventListener('pointermove', (e) => {
      if (window.scrollY > window.innerHeight) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * -18;
      const ny = (e.clientY / window.innerHeight - 0.5) * -12;
      bgStack.style.setProperty('--hx', `${nx.toFixed(1)}px`);
      bgStack.style.setProperty('--hy', `${ny.toFixed(1)}px`);
    });
  }

  // Subtle Transparent 3D Floating Warm Golden Dust Particles Overlay
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const PARTICLE_COUNT = 38;
  const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.35 + Math.random() * 0.9, // 3D depth factor
    r: 1.0 + Math.random() * 2.1,
    vx: (Math.random() - 0.5) * 0.00014,
    vy: -0.00012 - Math.random() * 0.00022,
    phase: Math.random() * Math.PI * 2
  }));

  let heroVisible = true;
  if ('IntersectionObserver' in window && heroSection) {
    const obs = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0].isIntersecting;
      },
      { threshold: 0.02 }
    );
    obs.observe(heroSection);
  }

  let pointerOffsetX = 0;
  window.addEventListener('pointermove', (e) => {
    pointerOffsetX = (e.clientX / window.innerWidth - 0.5) * 26;
  });

  function animate(now) {
    requestAnimationFrame(animate);
    if (!heroVisible || !width || !height) return;

    ctx.clearRect(0, 0, width, height);
    const t = now * 0.001;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx * p.z;
      p.y += p.vy * p.z;

      if (p.y < -0.05) p.y = 1.05;
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;

      const px = p.x * width + pointerOffsetX * p.z;
      const py = p.y * height;
      const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.6 + p.phase));
      const alpha = (0.14 + 0.28 * twinkle) * Math.min(1, p.z);
      const radius = p.r * p.z;

      const grad = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.2);
      grad.addColorStop(0, `rgba(244, 216, 162, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(209, 169, 104, ${(alpha * 0.45).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(209, 169, 104, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, radius * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  requestAnimationFrame(animate);
})();
