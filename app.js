/* ==========================================================================
   ANTARSHILPA INTERIORS — INTERACTIVE LUXURY SITE CONTROLLER (app.js)
   Handles: Scroll Choreography, 3D Tilt Cards, Interactive 3D Dollhouse &
   Panoramic Room Viewer, Portfolio Lightbox, and WhatsApp Redirect Concierge
   ========================================================================== */

(function () {
  const WHATSAPP_NUMBER = '919217463168';

  /* ------------------------------------------------------------------------
     1. NAVBAR SCROLL & EXPLORE DRAWER TOGGLE
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('mainNavbar');
  const navLinks = document.getElementById('navLinks');
  const menuToggleBtn = document.getElementById('menuToggleBtn');

  function handleNavScroll() {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  if (menuToggleBtn && navbar && navLinks) {
    menuToggleBtn.addEventListener('click', () => {
      const isOpen = navbar.classList.toggle('menu-open');
      navLinks.classList.toggle('mobile-active', isOpen);
      menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
      menuToggleBtn.textContent = isOpen ? 'Close' : 'Menu';
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navbar.classList.remove('menu-open');
        navLinks.classList.remove('mobile-active');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
        menuToggleBtn.textContent = 'Menu';
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. SCROLL REVEAL OBSERVER
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ------------------------------------------------------------------------
     3. 3D PERSPECTIVE TILT & GOLD SPECULAR SHEEN CARDS
     ------------------------------------------------------------------------ */
  const tiltCards = document.querySelectorAll('.tilt-card');
  tiltCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const ry = (px - 0.5) * 9;
      const rx = (0.5 - py) * 9;
      card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--go', '1');
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--go', '0');
    });
  });

  /* ------------------------------------------------------------------------
     4. INTERACTIVE 3D DOLLHOUSE & CYLINDRICAL 3D ROOM VIEWER
     Works seamlessly on both http://localhost and direct file:// launches
     ------------------------------------------------------------------------ */
  const studioViewport = document.getElementById('studioViewport');
  const dollhouseStage = document.getElementById('dollhouseStage');
  const dollhouseImg = document.getElementById('dollhouseImg');
  const panoCanvas = document.getElementById('pano360Canvas');
  const studioTabs = document.querySelectorAll('.studio-tab');
  const hotspots = document.querySelectorAll('.room-hotspot');
  const btnResetDollhouse = document.getElementById('btnResetDollhouse');
  const studioRoomTitle = document.getElementById('studioRoomTitle');
  const studioRoomSub = document.getElementById('studioRoomSub');
  const studioHint = document.getElementById('studioHint');

  const STUDIO_VIEWS = {
    'dollhouse-light': {
      mode: 'dollhouse',
      src: 'assets/dollhouse_light.jpg',
      title: '3 BHK Signature Residence — Daylight 3D Cutaway',
      sub: 'Italian marble flooring, bespoke fluted oak panelling, backlit onyx mandir & smart cove lighting.'
    },
    'dollhouse-dark': {
      mode: 'dollhouse',
      src: 'assets/dollhouse_dark.jpg',
      title: '3 BHK Signature Residence — Midnight Luxe 3D Cutaway',
      sub: 'Warm 2700K architectural cove illumination, profile-lit wardrobes & evening ambiance.'
    },
    'room-living': {
      mode: 'pano',
      src: 'assets/living_warm.jpg',
      title: 'Grand Living & Salon — Interactive 3D Spatial View',
      sub: 'Drag left/right to pan across herringbone oak floors, fluted panelling & marble coffee table.'
    },
    'room-master': {
      mode: 'pano',
      src: 'assets/master_bedroom.jpg',
      title: 'Champagne Cove Master Suite — Interactive 3D View',
      sub: 'Bespoke upholstered headboard, recessed gold ceiling cove & floating designer TV console.'
    },
    'room-kitchen': {
      mode: 'pano',
      src: 'assets/kitchen_dining.jpg',
      title: 'Calacatta Waterfall Island Kitchen — Interactive 3D View',
      sub: 'Fluted bronze glass cabinetry, integrated warm LED strips & Italian marble waterfall island.'
    },
    'room-pooja': {
      mode: 'pano',
      src: 'assets/pooja_mandir.jpg',
      title: 'Backlit Honey Onyx Pooja Mandir — Interactive 3D View',
      sub: 'CNC-carved brass lotus jaali, glowing onyx arch & tiered white marble sanctum.'
    },
    'room-study': {
      mode: 'pano',
      src: 'assets/suite2_study.jpg',
      title: 'Vaulted Arch Suite & Study — Interactive 3D View',
      sub: 'Barrel-vaulted ceiling cove, floating fluted oak desk & illuminated bronze glass wardrobe.'
    }
  };

  let currentStudioMode = 'dollhouse';
  let activeRoomImage = new Image();
  let roomLoaded = false;
  let yaw = 0; // -1 to 1 pan offset
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let panoDragging = false;
  let panoLastX = 0;
  let panoLastY = 0;
  let autoPanDir = 1;

  // 3D Tilt on Dollhouse Stage
  if (studioViewport && dollhouseStage) {
    studioViewport.addEventListener('pointermove', (e) => {
      if (currentStudioMode !== 'dollhouse') return;
      const rect = studioViewport.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      dollhouseStage.style.transform = `rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 12).toFixed(2)}deg) scale(1.03)`;
    });

    studioViewport.addEventListener('pointerleave', () => {
      if (currentStudioMode !== 'dollhouse') return;
      dollhouseStage.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    });
  }

  function setStudioView(key) {
    const cfg = STUDIO_VIEWS[key];
    if (!cfg) return;

    studioTabs.forEach((t) => {
      t.classList.toggle('active', t.getAttribute('data-view') === key);
    });

    if (studioRoomTitle) studioRoomTitle.textContent = cfg.title;
    if (studioRoomSub) studioRoomSub.textContent = cfg.sub;

    currentStudioMode = cfg.mode;

    if (cfg.mode === 'dollhouse') {
      if (dollhouseStage) dollhouseStage.style.display = 'block';
      if (panoCanvas) panoCanvas.style.display = 'none';
      if (dollhouseImg) dollhouseImg.src = cfg.src;
      if (studioHint) studioHint.textContent = 'Move cursor for 3D depth • Click pins to enter room';
    } else {
      if (dollhouseStage) dollhouseStage.style.display = 'none';
      if (panoCanvas) panoCanvas.style.display = 'block';
      if (studioHint) studioHint.textContent = 'Drag inside room to look around in 3D';
      roomLoaded = false;
      activeRoomImage = new Image();
      activeRoomImage.onload = () => {
        roomLoaded = true;
        yaw = 0;
        pitch = 0;
        targetYaw = 0;
        targetPitch = 0;
      };
      activeRoomImage.src = cfg.src;
    }
  }

  studioTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.getAttribute('data-view');
      if (view) setStudioView(view);
    });
  });

  hotspots.forEach((pin) => {
    pin.addEventListener('click', () => {
      const target = pin.getAttribute('data-target');
      if (target) setStudioView(target);
    });
  });

  if (btnResetDollhouse) {
    btnResetDollhouse.addEventListener('click', () => setStudioView('dollhouse-light'));
  }

  // Cylindrical 3D Curved Slice Renderer on panoCanvas
  if (panoCanvas) {
    const ctx = panoCanvas.getContext('2d');

    panoCanvas.addEventListener('pointerdown', (e) => {
      panoDragging = true;
      panoLastX = e.clientX;
      panoLastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!panoDragging || currentStudioMode !== 'pano') return;
      const dx = (e.clientX - panoLastX) / panoCanvas.clientWidth;
      const dy = (e.clientY - panoLastY) / panoCanvas.clientHeight;
      targetYaw = Math.max(-1, Math.min(1, targetYaw - dx * 2.4));
      targetPitch = Math.max(-1, Math.min(1, targetPitch - dy * 2.0));
      panoLastX = e.clientX;
      panoLastY = e.clientY;
    });

    window.addEventListener('pointerup', () => {
      panoDragging = false;
    });

    function renderPanoLoop() {
      requestAnimationFrame(renderPanoLoop);
      if (currentStudioMode !== 'pano' || !ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.floor(panoCanvas.clientWidth * dpr);
      const ch = Math.floor(panoCanvas.clientHeight * dpr);
      if (panoCanvas.width !== cw || panoCanvas.height !== ch) {
        panoCanvas.width = cw;
        panoCanvas.height = ch;
      }

      if (!roomLoaded) {
        ctx.fillStyle = '#070d1a';
        ctx.fillRect(0, 0, cw, ch);
        return;
      }

      if (!panoDragging) {
        targetYaw += 0.0022 * autoPanDir;
        if (targetYaw > 0.85) autoPanDir = -1;
        if (targetYaw < -0.85) autoPanDir = 1;
      }

      yaw += (targetYaw - yaw) * 0.08;
      pitch += (targetPitch - pitch) * 0.08;

      const iw = activeRoomImage.naturalWidth;
      const ih = activeRoomImage.naturalHeight;
      if (!iw || !ih) return;

      const imgAspect = iw / ih;
      const canvasAspect = cw / ch;

      ctx.fillStyle = '#070d1a';
      ctx.fillRect(0, 0, cw, ch);

      // Compute exact aspect-ratio-preserving framing so NO image is ever stretched!
      if (imgAspect < canvasAspect * 0.86) {
        // For square / 4:3 rooms (e.g., Living Lounge 1:1, Master Suite 4:3) inside a 16:9 viewport:
        // Draw a rich blurred ambient echo across the sides + crisp un-stretched 1:1 room centered inside.
        ctx.save();
        ctx.filter = 'blur(26px) brightness(0.45) saturate(1.1)';
        const bgScale = Math.max(cw / iw, ch / ih) * 1.12;
        const bgW = iw * bgScale;
        const bgH = ih * bgScale;
        const bgX = (cw - bgW) * 0.5 - yaw * 24;
        const bgY = (ch - bgH) * 0.5 - pitch * 14;
        ctx.drawImage(activeRoomImage, bgX, bgY, bgW, bgH);
        ctx.restore();

        // Slight zoom (1.06x) allows gentle interactive 3D drag look-around with zero stretching
        const zoom = 1.06;
        const frameH = ch;
        const frameW = Math.min(cw, frameH * imgAspect);
        const frameX = (cw - frameW) * 0.5;

        const srcSpanW = iw / zoom;
        const srcSpanH = ih / zoom;
        const maxOffX = (iw - srcSpanW) * 0.5;
        const maxOffY = (ih - srcSpanH) * 0.5;
        const sx0 = maxOffX + yaw * maxOffX;
        const sy0 = maxOffY + pitch * maxOffY;

        ctx.save();
        ctx.beginPath();
        ctx.rect(frameX, 0, frameW, frameH);
        ctx.clip();

        // Gentle 3D vertical curve (very subtle so architectural lines stay crisp and true)
        const slices = 36;
        const sliceW = frameW / slices;
        for (let i = 0; i < slices; i++) {
          const normX = (i / (slices - 1)) * 2 - 1;
          const curveScale = 1 + 0.018 * (normX * normX);
          const destH = frameH * curveScale;
          const destY = (frameH - destH) * 0.5;
          const sx = sx0 + (i / slices) * srcSpanW;
          const sw = srcSpanW / slices;
          ctx.drawImage(
            activeRoomImage,
            sx, sy0, sw, srcSpanH,
            frameX + i * sliceW - 0.5, destY, sliceW + 1.2, destH
          );
        }
        ctx.restore();

        // Subtle champagne-gold hairline frame flanking the centered room portrait
        ctx.strokeStyle = 'rgba(229, 201, 150, 0.35)';
        ctx.lineWidth = Math.max(1, dpr);
        ctx.beginPath();
        ctx.moveTo(frameX, 0);
        ctx.lineTo(frameX, frameH);
        ctx.moveTo(frameX + frameW, 0);
        ctx.lineTo(frameX + frameW, frameH);
        ctx.stroke();
      } else {
        // Widescreen 16:9 rooms (Kitchen, Pooja Mandir, Arch Study): fill full viewport at exact 1:1 ratio!
        const coverScale = Math.max(cw / iw, ch / ih);
        const zoom = 1.07; // Small zoom gives smooth drag/auto-pan travel without cropping the room
        const srcSpanW = Math.min(iw, cw / (coverScale * zoom));
        const srcSpanH = Math.min(ih, ch / (coverScale * zoom));
        const maxOffX = Math.max(0, (iw - srcSpanW) * 0.5);
        const maxOffY = Math.max(0, (ih - srcSpanH) * 0.5);

        const sx0 = maxOffX + yaw * maxOffX;
        const sy0 = maxOffY + pitch * maxOffY;

        const slices = 48;
        const sliceScreenW = cw / slices;
        for (let i = 0; i < slices; i++) {
          const normX = (i / (slices - 1)) * 2 - 1;
          const curveScale = 1 + 0.02 * (normX * normX);
          const destH = ch * curveScale;
          const destY = (ch - destH) * 0.5;
          const sx = sx0 + (i / slices) * srcSpanW;
          const sw = srcSpanW / slices;
          ctx.drawImage(
            activeRoomImage,
            sx, sy0, sw, srcSpanH,
            i * sliceScreenW - 0.6, destY, sliceScreenW + 1.4, destH
          );
        }
      }
    }
    requestAnimationFrame(renderPanoLoop);
  }

  /* ------------------------------------------------------------------------
     5. CURATED PORTFOLIO FILTER & LIGHTBOX VIEWER
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.getAttribute('data-filter');
      portfolioItems.forEach((item) => {
        const match = cat === 'all' || item.getAttribute('data-category') === cat;
        item.classList.toggle('hidden', !match);
      });
    });
  });

  portfolioItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightboxModal || !lightboxImg) return;
      const src = item.getAttribute('data-src') || '';
      const caption = item.getAttribute('data-caption') || '';
      lightboxImg.src = src;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      lightboxModal.classList.add('open');
    });
  });

  if (lightboxClose && lightboxModal) {
    lightboxClose.addEventListener('click', () => lightboxModal.classList.remove('open'));
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) lightboxModal.classList.remove('open');
    });
  }

  /* ------------------------------------------------------------------------
     6. WHATSAPP BRIEF CONCIERGE FORM -> DIRECT WHATSAPP REDIRECT
     ------------------------------------------------------------------------ */
  const briefForm = document.getElementById('whatsappBriefForm');
  if (briefForm) {
    briefForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('clientName')?.value || '').trim();
      const city = (document.getElementById('clientCity')?.value || '').trim();
      const space = document.getElementById('spaceType')?.value || '';
      const pkg = document.getElementById('packageChoice')?.value || '';
      const notes = (document.getElementById('clientNotes')?.value || '').trim();

      const lines = [
        'Hello Antarshilpa Interiors!',
        `My name is *${name}* (${city}).`,
        `I would like to book a Free Interior Design Consultation:`,
        `• Property Type: ${space}`,
        `• Package Tier: ${pkg}`
      ];
      if (notes) {
        lines.push(`• Vision / Notes: ${notes}`);
      }

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
})();
