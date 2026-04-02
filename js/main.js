/* ============================================
   NEXUS — Core JavaScript
   Three.js Particles + GSAP + Custom Cursor
   ============================================ */

// ===== CUSTOM CURSOR =====
(function() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX - 4 + 'px';
    dot.style.top = mouseY - 4 + 'px';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.left = ringX - 20 + 'px';
    ring.style.top = ringY - 20 + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover effects
  const hoverTargets = document.querySelectorAll('a, button, .glass-card, .portfolio-item, input, textarea');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
})();

// ===== NAVBAR SCROLL =====
(function() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
})();

// ===== HAMBURGER MENU =====
(function() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
})();

// ===== THREE.JS PARTICLE HERO =====
(function() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Particles
  const particleCount = 3000;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const velocities = new Float32Array(particleCount * 3);

  const colorPalette = [
    new THREE.Color('#00f0ff'),
    new THREE.Color('#ff00e5'),
    new THREE.Color('#7b61ff'),
    new THREE.Color('#ffd700'),
    new THREE.Color('#00ff88')
  ];

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 20;
    positions[i3 + 1] = (Math.random() - 0.5) * 20;
    positions[i3 + 2] = (Math.random() - 0.5) * 20;

    const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;

    sizes[i] = Math.random() * 3 + 0.5;

    velocities[i3] = (Math.random() - 0.5) * 0.005;
    velocities[i3 + 1] = (Math.random() - 0.5) * 0.005;
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.005;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const vertexShader = `
    attribute float size;
    varying vec3 vColor;
    void main() {
      vColor = color;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = size * (300.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    varying vec3 vColor;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float alpha = 1.0 - smoothstep(0.0, 0.5, d);
      gl_FragColor = vec4(vColor, alpha * 0.8);
    }
  `;

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // Connection lines
  const lineGeometry = new THREE.BufferGeometry();
  const linePositions = new Float32Array(5000 * 6);
  const lineColors = new Float32Array(5000 * 6);
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

  const lineMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending
  });

  const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
  scene.add(lines);

  camera.position.z = 8;

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.001;

    const pos = geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      pos[i3] += velocities[i3] + Math.sin(time + i * 0.01) * 0.001;
      pos[i3 + 1] += velocities[i3 + 1] + Math.cos(time + i * 0.01) * 0.001;
      pos[i3 + 2] += velocities[i3 + 2];

      // Wrap around
      if (Math.abs(pos[i3]) > 10) pos[i3] *= -0.9;
      if (Math.abs(pos[i3 + 1]) > 10) pos[i3 + 1] *= -0.9;
      if (Math.abs(pos[i3 + 2]) > 10) pos[i3 + 2] *= -0.9;
    }
    geometry.attributes.position.needsUpdate = true;

    // Update connections
    let lineIdx = 0;
    const lp = lineGeometry.attributes.position.array;
    const lc = lineGeometry.attributes.color.array;
    const maxDist = 1.5;

    for (let i = 0; i < Math.min(particleCount, 300); i++) {
      for (let j = i + 1; j < Math.min(particleCount, 300); j++) {
        if (lineIdx >= 5000) break;
        const i3 = i * 3;
        const j3 = j * 3;
        const dx = pos[i3] - pos[j3];
        const dy = pos[i3+1] - pos[j3+1];
        const dz = pos[i3+2] - pos[j3+2];
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist < maxDist) {
          const li = lineIdx * 6;
          lp[li] = pos[i3]; lp[li+1] = pos[i3+1]; lp[li+2] = pos[i3+2];
          lp[li+3] = pos[j3]; lp[li+4] = pos[j3+1]; lp[li+5] = pos[j3+2];
          const alpha = 1 - dist / maxDist;
          lc[li] = 0; lc[li+1] = 0.94 * alpha; lc[li+2] = 1 * alpha;
          lc[li+3] = 1 * alpha; lc[li+4] = 0; lc[li+5] = 0.9 * alpha;
          lineIdx++;
        }
      }
    }

    // Clear remaining lines
    for (let i = lineIdx * 6; i < 5000 * 6; i++) {
      lp[i] = 0;
    }

    lineGeometry.attributes.position.needsUpdate = true;
    lineGeometry.attributes.color.needsUpdate = true;

    // Mouse rotation
    particles.rotation.y += (mouseX * 0.3 - particles.rotation.y) * 0.02;
    particles.rotation.x += (-mouseY * 0.3 - particles.rotation.x) * 0.02;
    lines.rotation.copy(particles.rotation);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ===== GSAP SCROLL ANIMATIONS =====
(function() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Reveal from bottom
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Reveal from left
  gsap.utils.toArray('.reveal-left').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Reveal from right
  gsap.utils.toArray('.reveal-right').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Scale reveal
  gsap.utils.toArray('.reveal-scale').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      scale: 1,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Stagger children
  gsap.utils.toArray('.stagger-parent').forEach(parent => {
    const children = parent.querySelectorAll('.stagger-child');
    gsap.from(children, {
      opacity: 0,
      y: 30,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: parent,
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Parallax blobs
  gsap.utils.toArray('.blob').forEach(blob => {
    gsap.to(blob, {
      y: () => Math.random() * 200 - 100,
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1
      }
    });
  });

  // Counter animation
  gsap.utils.toArray('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    gsap.from(el, {
      textContent: 0,
      duration: 2,
      ease: 'power2.out',
      snap: { textContent: 1 },
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Hero content entrance
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    const tl = gsap.timeline({ delay: 1.5 });
    tl.from('.hero-badge', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' })
      .from('.hero h1', { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out' }, '-=0.3')
      .from('.hero p', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.4')
      .from('.hero-buttons', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.3')
      .from('.scroll-indicator', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.2');
  }

  // Horizontal scroll for marquee
  const marqueeTrack = document.querySelector('.marquee-track');
  if (marqueeTrack) {
    gsap.to(marqueeTrack, {
      x: '-50%',
      duration: 30,
      repeat: -1,
      ease: 'none'
    });
  }
})();

// ===== LOADING SCREEN =====
(function() {
  const loader = document.querySelector('.loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      gsap.to(loader, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        onComplete: () => {
          loader.style.display = 'none';
        }
      });
    }, 1500);
  });
})();

// ===== MAGNETIC BUTTON EFFECT =====
(function() {
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
})();

// ===== SMOOTH PAGE TRANSITIONS =====
(function() {
  const links = document.querySelectorAll('a[href$=".html"]');
  const transition = document.querySelector('.page-transition');
  if (!transition || typeof gsap === 'undefined') return;

  links.forEach(link => {
    // Only intercept internal links
    if (link.hostname !== window.location.hostname) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');

      gsap.to(transition, {
        scaleY: 1,
        duration: 0.5,
        ease: 'power4.inOut',
        transformOrigin: 'bottom',
        onComplete: () => {
          window.location.href = href;
        }
      });
    });
  });

  // Animate in on page load
  gsap.fromTo(transition,
    { scaleY: 1, transformOrigin: 'top' },
    { scaleY: 0, duration: 0.5, ease: 'power4.inOut', delay: 0.1 }
  );
})();

// ===== MAGNETIC FORM FOCUS =====
(function() {
  document.querySelectorAll('.form-group input, .form-group textarea').forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement.classList.add('focused');
    });
    input.addEventListener('blur', function() {
      this.parentElement.classList.remove('focused');
    });
  });
})();

// ===== ACTIVE NAV LINK =====
(function() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
})();

// ===== CONTACT FORM HANDLER =====
(function() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Sending...';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #00ff88, #00f0ff)';

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
        form.reset();
      }, 3000);
    }, 1500);
  });
})();

// ===== 3D CARD TILT =====
(function() {
  document.querySelectorAll('.glass-card.tilt').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const tiltX = (y - 0.5) * 10;
      const tiltY = (x - 0.5) * -10;
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
})();

// ===== NOISE OVERLAY (subtle) =====
(function() {
  const noise = document.querySelector('.noise-overlay');
  if (!noise) return;

  // Animate noise position for subtle grain effect
  let frame = 0;
  function animateNoise() {
    frame++;
    noise.style.transform = `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)`;
    if (frame % 3 === 0) requestAnimationFrame(animateNoise);
  }
  animateNoise();
})();
