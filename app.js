document.addEventListener("DOMContentLoaded", () => {

  // Case-study controls are bound through one delegated listener after the modal is initialized.
  // Touch device detection
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    document.body.classList.add("touch-device");
  }

  // Animation libraries are optional; their absence must never disable site interactions.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // ============================================
  // SOUND ENGINE (Web Audio API)
  // ============================================
  const SoundEngine = {
    ctx: null,
    enabled: true,

    init() {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        this.enabled = false;
      }
    },

    resume() {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    },

    play(type) {
      if (!this.enabled || !this.ctx) return;
      this.resume();

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      switch (type) {
        case "click":
          osc.type = "sine";
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(400, now + 0.08);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          osc.start(now);
          osc.stop(now + 0.1);
          break;

        case "hover":
          osc.type = "sine";
          osc.frequency.setValueAtTime(600, now);
          osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);
          gain.gain.setValueAtTime(0.04, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.08);
          break;

        case "nav":
          osc.type = "triangle";
          osc.frequency.setValueAtTime(500, now);
          osc.frequency.exponentialRampToValueAtTime(700, now + 0.1);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
          break;

        case "boot":
          osc.type = "sine";
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);
          osc.frequency.exponentialRampToValueAtTime(900, now + 0.3);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.start(now);
          osc.stop(now + 0.4);
          break;

        case "tick":
          osc.type = "square";
          osc.frequency.setValueAtTime(1200, now);
          gain.gain.setValueAtTime(0.02, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
          osc.start(now);
          osc.stop(now + 0.02);
          break;
      }
    },

    toggle() {
      this.enabled = !this.enabled;
      const icon = document.getElementById("soundIcon");
      const toggle = document.getElementById("soundToggle");
      if (this.enabled) {
        icon.className = "fas fa-volume-high";
        toggle.classList.remove("muted");
        this.play("click");
      } else {
        icon.className = "fas fa-volume-xmark";
        toggle.classList.add("muted");
      }
      localStorage.setItem("sound", this.enabled ? "on" : "off");
    }
  };

  SoundEngine.init();

  const savedSound = localStorage.getItem("sound");
  if (savedSound === "off") {
    SoundEngine.enabled = false;
    const icon = document.getElementById("soundIcon");
    const toggle = document.getElementById("soundToggle");
    if (icon) icon.className = "fas fa-volume-xmark";
    if (toggle) toggle.classList.add("muted");
  }

  const soundToggleBtn = document.getElementById("soundToggle");
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => SoundEngine.toggle());
  }

  document.querySelectorAll("[data-sound]").forEach(el => {
    const soundType = el.getAttribute("data-sound");
    el.addEventListener("mouseenter", () => {
      if (soundType === "hover") SoundEngine.play("hover");
    });
    el.addEventListener("click", () => {
      if (soundType === "click") SoundEngine.play("click");
    });
  });

  // ============================================
  // MOBILE NAV (HAMBURGER) — bound immediately,
  // works even while the boot loader is running
  // ============================================
  const navToggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");

  function isMobileMenuOpen() {
    return !!(mobileNav && mobileNav.classList.contains("active"));
  }

  function setMobileMenu(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.classList.toggle("active", open);
    mobileNav.classList.toggle("active", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      SoundEngine.play("click");
      setMobileMenu(!isMobileMenuOpen());
    });

    mobileNav.querySelectorAll(".mobile-link").forEach(link => {
      link.addEventListener("click", () => {
        SoundEngine.play("nav");
        setMobileMenu(false);
      });
    });

    mobileNav.addEventListener("click", (e) => {
      if (e.target === mobileNav) setMobileMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isMobileMenuOpen()) setMobileMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && isMobileMenuOpen()) setMobileMenu(false);
    });
  }

  // Start animations when GSAP is available, without blocking core interactions if it fails.
  try {
    if (window.gsap) {
      initMainAnimations();
    }
  } catch (error) {
    console.warn("Portfolio animations could not initialise; core interactions remain available.", error);
  }

  // ============================================
  // MAIN ANIMATIONS
  // ============================================
  function initMainAnimations() {

    // --- CUSTOM CURSOR ---
    const cursorDot = document.getElementById("cursorDot");
    const cursorRing = document.getElementById("cursorRing");
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (cursorDot) {
        cursorDot.style.left = mouseX + "px";
        cursorDot.style.top = mouseY + "px";
      }
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      if (cursorRing) {
        cursorRing.style.left = ringX + "px";
        cursorRing.style.top = ringY + "px";
      }
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll("a, button, .btn, .nav-link").forEach(el => {
      el.addEventListener("mouseenter", () => cursorRing && cursorRing.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursorRing && cursorRing.classList.remove("hover"));
    });

    // --- SCROLL PROGRESS ---
    const progressBar = document.getElementById("scrollProgress");
    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) progressBar.style.width = (scrollTop / docHeight) * 100 + "%";
    });

    // --- NAV SCROLL BEHAVIOR ---
    const nav = document.getElementById("nav");
    window.addEventListener("scroll", () => {
      if (window.scrollY > 80) {
        nav && nav.classList.add("scrolled");
      } else {
        nav && nav.classList.remove("scrolled");
      }
    });

    // --- HERO ENTRANCE ---
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

    heroTl
      .to('#home [data-animate="fade-up"]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 });

    // --- SCROLL: FADE UP ---
    gsap.utils.toArray('.section [data-animate="fade-up"]').forEach(el => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" }
      });
    });

    // --- SCROLL: SLIDE LEFT ---
    gsap.utils.toArray('[data-animate="slide-left"]').forEach(el => {
      gsap.to(el, {
        opacity: 1, x: 0, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" }
      });
    });

    // --- SCROLL: SLIDE RIGHT ---
    gsap.utils.toArray('[data-animate="slide-right"]').forEach(el => {
      gsap.to(el, {
        opacity: 1, x: 0, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" }
      });
    });

    // --- SCROLL: SCALE IN (staggered cards) ---
    gsap.utils.toArray('[data-animate="scale-in"]').forEach((el, i, arr) => {
      const parent = el.parentElement;
      const siblings = Array.from(parent.children).filter(c => c.hasAttribute("data-animate"));
      const indexInGroup = siblings.indexOf(el);

      gsap.to(el, {
        opacity: 1, scale: 1, duration: 0.6, ease: "power3.out",
        delay: indexInGroup * 0.1,
        scrollTrigger: { trigger: parent, start: "top 85%", toggleActions: "play none none none" }
      });
    });

    // --- SCROLL: CLIP REVEAL (section titles) ---
    gsap.utils.toArray('[data-animate="clip-reveal"]').forEach(el => {
      gsap.to(el, {
        opacity: 1, clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" }
      });
    });

    // --- SCROLL: PORTRAIT PARALLAX ---
    gsap.to(".portrait-frame", {
      y: -30,
      scrollTrigger: { trigger: ".hero", start: "top center", end: "bottom top", scrub: 1 }
    });

    // --- FLOATING FA ICONS ---
    const iconsContainer = document.getElementById("floatingIcons");
    if (iconsContainer) {
      const faIcons = [
        "fab fa-html5",
        "fab fa-css3-alt",
        "fab fa-js",
        "fab fa-react",
        "fab fa-node-js",
        "fab fa-python",
        "fab fa-git-alt",
        "fab fa-github",
        "fab fa-figma",
        "fab fa-npm",
        "fab fa-yarn",
        "fab fa-linux",
        "fab fa-windows",
        "fab fa-chrome",
        "fab fa-vscode"
      ];

      const iconCount = 22;

      for (let i = 0; i < iconCount; i++) {
        const el = document.createElement("i");
        const iconClass = faIcons[i % faIcons.length];
        el.className = `floating-icon ${iconClass}`;
        el.setAttribute("aria-hidden", "true");

        const size = 1.2 + Math.random() * 1.5;
        const startX = Math.random() * 100;
        const startOffY = Math.random() * 100;

        el.style.fontSize = size + "rem";
        el.style.left = startX + "%";
        el.style.top = startOffY + "%";
        el.style.opacity = 0.08 + Math.random() * 0.1;

        if (Math.random() > 0.6) {
          el.style.color = "#D4AF37";
          el.style.textShadow = "0 0 20px rgba(212, 175, 55, 0.3)";
        }

        iconsContainer.appendChild(el);

        const floatDuration = 20 + Math.random() * 30;
        const floatDelay = Math.random() * 15;

        gsap.fromTo(el,
          { y: window.innerHeight + 100 },
          {
            y: -150,
            duration: floatDuration,
            ease: "none",
            repeat: -1,
            delay: floatDelay
          }
        );

        gsap.to(el, {
          x: () => (Math.random() - 0.5) * 120,
          duration: 4 + Math.random() * 6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true
        });

        gsap.to(el, {
          rotation: () => -15 + Math.random() * 30,
          duration: 6 + Math.random() * 8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true
        });

        gsap.to(el, {
          opacity: () => 0.08 + Math.random() * 0.12,
          duration: 3 + Math.random() * 5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true
        });
      }
    }

    // --- MAGNETIC HOVER ON BUTTONS ---
    document.querySelectorAll(".btn").forEach(el => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(el, { x: x * 0.2, y: y * 0.2, duration: 0.3, ease: "power2.out" });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" });
      });
    });

    // --- 3D TILT ON CARDS ---
    document.querySelectorAll(".project-card, .skill-card, .portrait-frame").forEach(card => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        gsap.to(card, {
          rotateX, rotateY, scale: 1.02, duration: 0.4, ease: "power2.out", transformPerspective: 800
        });
      });
      card.addEventListener("mouseleave", () => {
        gsap.to(card, {
          rotateX: 0, rotateY: 0, scale: 1, duration: 0.6, ease: "elastic.out(1, 0.6)", transformPerspective: 800
        });
      });
    });

    // --- SMOOTH SCROLL NAV ---
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute("href"));
        if (target) {
          SoundEngine.play("nav");
          gsap.to(window, { scrollTo: { y: target, offsetY: 40 }, duration: 1, ease: "power3.inOut" });
        }
      });
    });

    // --- NAV ACTIVE STATE ---
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section[id]");

    function updateActiveNav() {
      let current = "";
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 150;
        if (window.scrollY >= sectionTop) current = section.getAttribute("id");
      });
      navLinks.forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === "#" + current) link.classList.add("active");
      });
    }
    window.addEventListener("scroll", updateActiveNav);

    // --- AUTO TYPING (starts after boot sequence completes) ---
    const dynamicWords = ["Software Developer", "UI/UX Designer", "Problem Solver", "Digital Marketer"];
    let arrayPointer = 0;
    let stringLetterPointer = 0;
    let removalFlag = false;
    const typingElement = document.querySelector(".typing");

    function processTypingLoop() {
      if (!typingElement) return;
      const contextWord = dynamicWords[arrayPointer];

      if (removalFlag) {
        typingElement.textContent = contextWord.substring(0, stringLetterPointer - 1);
        stringLetterPointer--;
      } else {
        typingElement.textContent = contextWord.substring(0, stringLetterPointer + 1);
        stringLetterPointer++;
      }

      let speed = removalFlag ? 40 : 80;

      if (!removalFlag && stringLetterPointer === contextWord.length) {
        speed = 1600;
        removalFlag = true;
      } else if (removalFlag && stringLetterPointer === 0) {
        removalFlag = false;
        arrayPointer = (arrayPointer + 1) % dynamicWords.length;
        speed = 400;
      }

      setTimeout(processTypingLoop, speed);
    }
    setTimeout(processTypingLoop, 500);
  }

  // ============================================
  // CONTACT FORM
  // ============================================
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const status = document.getElementById("formStatus");
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      SoundEngine.play("click");

      const btn = contactForm.querySelector('button[type="submit"]');
      if (!btn || btn.disabled) return;
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span>Sending...</span><i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
      if (status) status.textContent = "Sending your message securely…";

      const data = Object.fromEntries(new FormData(contactForm));
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await res.json().catch(() => ({}));
        if (!res.ok || !result.success) {
          throw new Error(result.error || "Your message could not be sent. Please try again.");
        }

        contactForm.reset();
        btn.innerHTML = '<span>Message Sent</span><i class="fas fa-check" aria-hidden="true"></i>';
        btn.classList.add("btn-success");
        if (status) status.textContent = "Thank you — your message has been sent.";
      } catch (err) {
        btn.innerHTML = '<span>Try Again</span><i class="fas fa-exclamation-triangle" aria-hidden="true"></i>';
        btn.classList.add("btn-error");
        if (status) status.textContent = err.message || "Something went wrong. Please email me directly.";
        console.error("Portfolio contact form:", err);
      } finally {
        window.setTimeout(() => {
          btn.innerHTML = originalText;
          btn.classList.remove("btn-success", "btn-error");
          btn.disabled = false;
        }, 3500);
      }
    });
  }

  // ============================================
  // CASE STUDY MODAL
  // ============================================
  const caseStudies = {
    "launch-path": {
      tag: "AI Platform",
      title: "LaunchPath AI",
      body: `
        <h3>Overview</h3>
        <p>LaunchPath AI is an AI-powered career development platform designed to help students and aspiring professionals become internship-ready. The platform combines skills assessment, portfolio analysis, interview preparation, internship matching, and application tracking into a single personalized experience.</p>
        <h3>The Challenge</h3>
        <p>Many students struggle to transition from learning technical skills to securing real-world opportunities. Existing platforms often focus on job listings rather than helping students understand their readiness and improve their chances of success.</p>
        <h3>Solution</h3>
        <p>LaunchPath AI acts as a digital career mentor, continuously evaluating a student's profile, identifying growth opportunities, and recommending actions that improve internship readiness.</p>
        <h3>Key Features</h3>
        <ul>
          <li><strong>AI Career Readiness Score</strong> - A dynamic score measuring preparedness for internship opportunities</li>
          <li><strong>GitHub & Portfolio Analysis</strong> - Actionable insights into project quality and portfolio effectiveness</li>
          <li><strong>Internship Matching</strong> - Recommends relevant opportunities based on profile data</li>
          <li><strong>Interview Simulator</strong> - AI-generated interview questions with personalized feedback</li>
          <li><strong>Application Tracker</strong> - Helps users organize and monitor internship applications</li>
        </ul>
        <h3>Outcome</h3>
        <p>LaunchPath AI transforms the internship search process from disconnected activities into a guided career development journey.</p>
      `
    },
    "aeris": {
      tag: "Aviation Platform",
      title: "Aeris",
      body: `
        <h3>Overview</h3>
        <p>Aeris is a modern aviation intelligence platform designed to make aviation data more accessible, understandable, and visually engaging. The platform bridges the gap between complex aviation information and users seeking insights into airlines, airports, aircraft fleets, routes, and industry developments.</p>
        <h3>The Challenge</h3>
        <p>Most aviation websites suffer from one of two problems: they provide large amounts of information but poor user experience, or they focus heavily on enthusiasts while excluding casual users. Users often struggle to discover meaningful insights without navigating through cluttered interfaces.</p>
        <h3>Research & Insights</h3>
        <ul>
          <li><strong>Information Hierarchy</strong> - Aviation data can become overwhelming very quickly</li>
          <li><strong>Editorial Experience</strong> - Combining data, storytelling, and premium UX creates a superior experience</li>
          <li><strong>Progressive Disclosure</strong> - Revealing complexity gradually prevents user overwhelm</li>
          <li><strong>Visual Clutter</strong> - Reducing noise improves information retention and engagement</li>
        </ul>
        <h3>Solution</h3>
        <p>Aeris organizes aviation information into a clean, structured, and accessible experience focusing on aviation intelligence, airline and airport information, fleet and route analysis, and editorial-style content presentation.</p>
        <h3>Technical Implementation</h3>
        <ul>
          <li><strong>Frontend</strong> - React, TypeScript, Vite, React Router</li>
          <li><strong>Architecture</strong> - Component-based with reusable UI systems, custom hooks, and design token system</li>
          <li><strong>UX</strong> - Responsive layouts, scroll-triggered animations, accessibility enhancements, focus management</li>
        </ul>
        <h3>Skills Demonstrated</h3>
        <ul>
          <li>Product Thinking</li>
          <li>TypeScript</li>
          <li>React Architecture</li>
          <li>Accessibility</li>
          <li>Responsive Design</li>
          <li>Design Systems</li>
          <li>Information Architecture</li>
        </ul>
        <h3>Outcome</h3>
        <p>The final result is a premium aviation experience demonstrating the ability to combine data-heavy products with thoughtful user experience design.</p>
      `
    },
    "velaire": {
      tag: "Luxury Fashion",
      title: "VELAIRE",
      body: `
        <h3>Overview</h3>
        <p>VELAIRE is a luxury fashion house concept designed to position itself alongside brands such as Prada, Saint Laurent, Loewe, and The Row. Rather than functioning as a traditional e-commerce website, the platform is envisioned as a digital brand world that communicates culture, craftsmanship, and modern luxury.</p>
        <h3>The Challenge</h3>
        <p>Many emerging fashion brands make the mistake of building websites that look like online stores. They prioritize product grids, discounts, sales messaging, and aggressive conversion tactics. Luxury brands operate differently — they sell belonging, identity, and culture before they sell products.</p>
        <h3>Design Philosophy</h3>
        <p>The design language was inspired by Prada, Saint Laurent, Loewe, The Row, Monocle, and Aesop. Key principles included large-scale editorial imagery, sophisticated typography, architectural layouts, minimal visual noise, deliberate pacing, and generous whitespace.</p>
        <h3>Solution</h3>
        <p>VELAIRE is designed as a digital luxury house rather than an e-commerce storefront. The experience focuses on editorial storytelling, brand philosophy, campaign imagery, cultural content, fashion lookbooks, and craftsmanship narratives.</p>
        <h3>Technical Implementation</h3>
        <ul>
          <li><strong>Frontend</strong> - React, Vite, React Router, JavaScript</li>
          <li><strong>Architecture</strong> - Component-based with Context API, reusable UI systems, and responsive design</li>
          <li><strong>Quality</strong> - Oxlint and performance-focused implementation</li>
        </ul>
        <h3>Skills Demonstrated</h3>
        <ul>
          <li>Product Strategy</li>
          <li>Luxury Brand Design</li>
          <li>Information Architecture</li>
          <li>React Development</li>
          <li>Editorial Experience Design</li>
          <li>Component Architecture</li>
          <li>UX Design</li>
        </ul>
        <h3>Outcome</h3>
        <p>VELAIRE demonstrates the ability to think beyond interfaces and approach digital products from a branding and experience-design perspective, creating a luxury brand ecosystem rather than a simple retail website.</p>
      `
    },
    "vicfalls-one": {
      tag: "Tourism Platform",
      title: "VicFalls One",
      body: `
        <h3>Overview</h3>
        <p>VicFalls One is a digital tourism ecosystem designed to centralize the Victoria Falls travel experience into a single platform — a unified gateway where visitors can discover, plan, and manage their entire trip.</p>
        <h3>The Challenge</h3>
        <p>Visitors planning a trip to Victoria Falls often need to use multiple websites for accommodation, activities, restaurants, transportation, and trip planning. This fragmented experience increases complexity and reduces convenience.</p>
        <h3>Solution</h3>
        <p>VicFalls One brings together tourism services into a single ecosystem where users can explore hotels and lodges, discover activities, browse restaurants, build itineraries, and plan trips more efficiently.</p>
        <h3>Technical Implementation</h3>
        <ul>
          <li><strong>Frontend</strong> - React, Styled Components, Framer Motion</li>
          <li><strong>Backend</strong> - Node.js, Express, PostgreSQL, Sequelize</li>
          <li><strong>Security</strong> - JWT Authentication, protected routes, secure API architecture</li>
        </ul>
        <h3>Challenges</h3>
        <p>The biggest challenge was creating a structure capable of supporting multiple tourism categories while maintaining a simple user experience. This was addressed through modular architecture, reusable components, consistent navigation patterns, and scalable database design.</p>
        <h3>Skills Demonstrated</h3>
        <ul>
          <li>Full-Stack Development</li>
          <li>System Design</li>
          <li>Database Design</li>
          <li>Authentication</li>
          <li>API Development</li>
          <li>Product Strategy</li>
        </ul>
        <h3>Outcome</h3>
        <p>VicFalls One demonstrates full-stack product thinking and the ability to design platforms that solve real-world business problems.</p>
      `
    },
    "flyta-vertex": {
      tag: "Transfers Platform",
      title: "Flyta Vertex",
      body: `
        <h3>Overview</h3>
        <p>Flyta Vertex is a digital airport transfers platform designed to simplify transportation between airports, hotels, tourism destinations, and business locations through a streamlined booking experience.</p>
        <h3>The Challenge</h3>
        <p>Airport transportation is often fragmented. Travelers frequently encounter unclear pricing, unreliable operators, complex booking processes, lack of trust, and poor user experiences — especially when arriving in unfamiliar destinations.</p>
        <h3>Solution</h3>
        <p>Flyta Vertex was designed as a centralized airport transfers platform that allows users to schedule transfers, choose transportation options, manage bookings, and access clear travel information.</p>
        <h3>Technical Implementation</h3>
        <ul>
          <li><strong>Frontend</strong> - React, JavaScript, JSX, Styled Components</li>
          <li><strong>Libraries</strong> - React Router, React Hook Form, Framer Motion</li>
          <li><strong>Integrations</strong> - REST APIs</li>
          <li><strong>UX</strong> - Responsive Design, SPA Architecture, Form Validation, Booking Workflows</li>
        </ul>
        <h3>Building User Trust</h3>
        <p>Transportation services rely heavily on trust. Users need confidence that drivers will arrive on time, pricing is transparent, and bookings are secure. This was addressed through clear booking flows, consistent visual design, strong information hierarchy, and immediate user feedback.</p>
        <h3>Skills Demonstrated</h3>
        <ul>
          <li>Product Design</li>
          <li>Booking Platform Design</li>
          <li>React Development</li>
          <li>API Integration</li>
          <li>Form Architecture</li>
          <li>UX Research</li>
          <li>Responsive Development</li>
        </ul>
        <h3>Outcome</h3>
        <p>Flyta Vertex demonstrates the ability to build service-oriented digital products that solve real-world transportation challenges while maintaining a focus on usability and customer confidence.</p>
      `
    },
    "mbano-manor": {
      tag: "Hospitality Website",
      title: "Mbano Manor",
      body: `
        <h3>Overview</h3>
        <p>Mbano Manor is a luxury hospitality website concept inspired by premium safari lodges and boutique hotels. The goal was to create an online experience that reflects the elegance, exclusivity, and storytelling associated with luxury hospitality brands.</p>
        <h3>The Challenge</h3>
        <p>Many hospitality websites rely heavily on generic templates that fail to communicate the emotional value of a destination. Luxury guests expect experiences that begin long before they arrive.</p>
        <h3>Solution</h3>
        <p>Mbano Manor was designed around immersive storytelling using large imagery, elegant typography, carefully structured content, and smooth interactions to create a premium digital experience.</p>
        <h3>Technical Implementation</h3>
        <ul>
          <li><strong>Frontend</strong> - React, Vite, React Router, Styled Components</li>
          <li><strong>State Management</strong> - Context API</li>
          <li><strong>Design</strong> - Responsive design, premium typography, reusable component system</li>
        </ul>
        <h3>Creating Luxury Through Design</h3>
        <p>Luxury is difficult to communicate digitally. The approach focused on whitespace, typography, visual rhythm, and content hierarchy instead of relying on excessive visual effects.</p>
        <h3>Skills Demonstrated</h3>
        <ul>
          <li>Luxury UX Design</li>
          <li>Brand Experience</li>
          <li>Component Architecture</li>
          <li>Responsive Development</li>
          <li>UI Design</li>
        </ul>
        <h3>Outcome</h3>
        <p>The project demonstrates the ability to design emotionally engaging experiences that support luxury branding and storytelling.</p>
      `
    },
    "netflix-clone": {
      tag: "Streaming Platform",
      title: "Netflix Clone",
      body: `
        <h3>Overview</h3>
        <p>The Netflix Clone project was built to deepen understanding of modern React development by recreating the core experience of a streaming platform.</p>
        <h3>The Challenge</h3>
        <p>Streaming platforms must manage large amounts of content while maintaining fast navigation and engaging user experiences.</p>
        <h3>Solution</h3>
        <p>Key Netflix features were recreated including movie browsing, content categorization, dynamic content rendering, and responsive layouts using the TMDB API.</p>
        <h3>Technical Implementation</h3>
        <ul>
          <li><strong>Frontend</strong> - React, JavaScript, React Router</li>
          <li><strong>API</strong> - TMDB (The Movie Database) API</li>
          <li><strong>Patterns</strong> - Component design, state management, responsive UI</li>
        </ul>
        <h3>Managing Dynamic Data</h3>
        <p>Working with third-party APIs introduced challenges around loading states, error handling, and data consistency. These were addressed through structured state management and reusable components.</p>
        <h3>Skills Demonstrated</h3>
        <ul>
          <li>React</li>
          <li>API Integration</li>
          <li>Component Design</li>
          <li>Responsive UI</li>
          <li>State Management</li>
        </ul>
        <h3>Outcome</h3>
        <p>The project strengthened understanding of React fundamentals, API integration, component architecture, and responsive development.</p>
      `
    },
    "smoke-house": {
      tag: "Restaurant Website",
      title: "Smoke House Redesign",
      body: `
        <h3>Overview</h3>
        <p>The Smoke House Redesign project aimed to transform the restaurant's online presence into a premium digital experience that reflects its atmosphere, cuisine, and brand identity. The goal was to create a visually immersive website that inspires visitors while making reservations and menu exploration effortless.</p>
        <h3>The Challenge</h3>
        <p>The existing experience did not fully communicate the restaurant's unique atmosphere or encourage online engagement. The redesign needed to:</p>
        <ul>
          <li>Capture the restaurant's personality visually</li>
          <li>Present the menu in an engaging format</li>
          <li>Increase reservation opportunities</li>
          <li>Showcase food photography effectively</li>
          <li>Deliver excellent performance on mobile devices</li>
        </ul>
        <h3>The Process</h3>
        <p>The project began with research into premium restaurant websites and hospitality experiences.</p>
        <ul>
          <li>Studying restaurant UX best practices</li>
          <li>Developing a visual direction inspired by the restaurant's atmosphere</li>
          <li>Creating a cinematic hero section</li>
          <li>Designing an intuitive menu browsing experience</li>
          <li>Building a responsive gallery system</li>
          <li>Optimizing performance through image compression and lazy loading</li>
        </ul>
        <h3>Key Features</h3>
        <ul>
          <li><strong>Immersive Hero Experience</strong> - A visually striking hero section introduces visitors to the restaurant's atmosphere immediately.</li>
          <li><strong>Interactive Menu</strong> - Guests can browse menu categories smoothly without leaving the page.</li>
          <li><strong>Visual Gallery</strong> - A curated gallery highlights signature dishes, interiors, and the dining experience.</li>
          <li><strong>Reservation Journey</strong> - Clear booking pathways help visitors make reservations quickly.</li>
          <li><strong>Mobile Optimization</strong> - The experience remains fast and engaging across all devices.</li>
        </ul>
        <h3>Design Decisions</h3>
        <ul>
          <li>Rich imagery creates an emotional connection</li>
          <li>Dark, atmospheric visuals reinforce the restaurant's identity</li>
          <li>Generous spacing improves content readability</li>
          <li>Smooth transitions enhance the premium feel</li>
        </ul>
        <h3>Result</h3>
        <p>The redesigned Smoke House website delivers a sophisticated digital experience that reflects the restaurant's atmosphere, showcases its offerings beautifully, and makes reservations simple for potential guests.</p>
      `
    },
    "malika-elite": {
      tag: "Luxury Brand",
      title: "Malika Elite",
      body: `
        <h3>Overview</h3>
        <p>Malika Elite is a fictional African luxury house designed to redefine how premium African brands are experienced in the digital space. Inspired by the sophistication of global luxury brands while celebrating African heritage, the project explores how storytelling, craftsmanship, and modern technology can create a distinctive luxury experience.</p>
        <p>The platform was designed as a mobile-first luxury lifestyle application that combines brand storytelling, curated collections, exclusive experiences, and seamless digital interactions into a single premium ecosystem.</p>
        <h3>The Challenge</h3>
        <p>Most luxury-inspired digital experiences either rely heavily on traditional European luxury aesthetics or lean too far into cultural stereotypes. The challenge was to create a modern African luxury brand that feels internationally competitive while remaining authentic, sophisticated, and culturally grounded.</p>
        <ul>
          <li>Establish a premium and recognizable visual identity</li>
          <li>Balance African heritage with contemporary luxury design</li>
          <li>Deliver a seamless mobile-first experience</li>
          <li>Create emotional engagement through storytelling</li>
          <li>Communicate exclusivity without overwhelming users</li>
        </ul>
        <h3>Research & Discovery</h3>
        <p>The project began with an analysis of leading luxury brands including Rolex, Hennessy, Louis Vuitton, Aman, and Prada. Key insights included:</p>
        <ul>
          <li>Luxury brands prioritize storytelling over products</li>
          <li>Simplicity often communicates prestige better than complexity</li>
          <li>Strong typography creates a sense of authority and confidence</li>
          <li>Whitespace increases perceived value</li>
          <li>Premium experiences rely on subtle interactions rather than excessive animation</li>
        </ul>
        <h3>Design Strategy</h3>
        <p>The core design principle was: "African Heritage, Refined for the Modern World".</p>
        <p>The visual language combines editorial-inspired layouts, large cinematic imagery, elegant typography, refined color palettes, and minimal but purposeful interactions, creating an experience that feels timeless rather than trendy.</p>
        <h3>The Process</h3>
        <ul>
          <li><strong>Brand Foundation</strong> - Defined the luxury positioning through brand mission, visual identity, color system, typography selection, and art direction.</li>
          <li><strong>User Experience Design</strong> - Mapped the user journey from discovery to engagement, structured around exploration, storytelling, collections, exclusive experiences, and brand heritage.</li>
          <li><strong>Interface Design</strong> - Designed a mobile-first interface with touch-friendly navigation, a consistent spacing system, reusable design components, and clear visual hierarchy.</li>
          <li><strong>Motion & Interaction</strong> - Implemented smooth transitions, content reveals, refined hover states, and micro-interactions that reward exploration.</li>
        </ul>
        <h3>Key Features</h3>
        <ul>
          <li><strong>Luxury Brand Storytelling</strong> - A narrative-driven experience introducing users to the world of Malika Elite through heritage, craftsmanship, and culture.</li>
          <li><strong>Curated Collections</strong> - Premium product and experience showcases presented through immersive visual layouts.</li>
          <li><strong>Editorial Design System</strong> - A design language inspired by luxury magazines and premium brand campaigns.</li>
          <li><strong>Mobile-First Experience</strong> - Optimized layouts and interactions for modern mobile users without compromising the premium feel.</li>
          <li><strong>Seamless Navigation</strong> - Intuitive pathways that encourage discovery while maintaining simplicity.</li>
        </ul>
        <h3>Visual Identity</h3>
        <ul>
          <li><strong>Color Palette</strong> - Warm Ivory, Deep Emerald, Antique Gold, Charcoal Black, and Soft Stone create a timeless luxury aesthetic while differentiating the brand from conventional black-and-gold designs.</li>
          <li><strong>Typography</strong> - Elegant serif headlines combined with modern sans-serif body text create contrast, sophistication, and readability.</li>
        </ul>
        <h3>Outcome</h3>
        <p>The final result is a premium digital experience that positions Malika Elite as a contemporary African luxury house, demonstrating how luxury branding, user experience design, visual storytelling, and mobile-first principles can work together to create an immersive and memorable experience.</p>
        <h3>What I Learned</h3>
        <p>This project reinforced the importance of restraint in luxury design. Rather than relying on excessive visuals or complex interactions, the strongest experiences emerged from thoughtful storytelling, strong typography, consistent branding, and carefully crafted details.</p>
      `
    },
    "delta": {
      tag: "Production Company",
      title: "Delta Production",
      body: `
        <h3>Overview</h3>
        <p>Delta Production is a modern production company website designed to showcase creative work, establish credibility, and generate client inquiries. The project focused on presenting a strong portfolio while reinforcing trust through social proof and a polished user experience.</p>
        <h3>The Challenge</h3>
        <p>Production companies often struggle to balance showcasing their creative work with building trust among potential clients. The website needed to:</p>
        <ul>
          <li>Highlight portfolio projects effectively</li>
          <li>Build credibility through client success stories</li>
          <li>Deliver a premium visual experience</li>
          <li>Maintain fast performance across devices</li>
          <li>Guide visitors toward making inquiries</li>
        </ul>
        <h3>The Process</h3>
        <p>The design process focused on creating a portfolio-first experience:</p>
        <ul>
          <li>Analyzed leading production agency websites</li>
          <li>Structured content around featured projects</li>
          <li>Designed a cinematic hero section to create impact</li>
          <li>Incorporated testimonials and client logos for trust</li>
          <li>Optimized layouts for both desktop and mobile users</li>
          <li>Improved performance through image optimization and efficient code practices</li>
        </ul>
        <h3>Key Features</h3>
        <ul>
          <li><strong>Portfolio Showcase</strong> - Featured projects are displayed prominently with engaging visuals and clear project information.</li>
          <li><strong>Client Trust Section</strong> - Testimonials, client logos, and company achievements help establish credibility.</li>
          <li><strong>Smooth User Experience</strong> - Subtle scroll animations and transitions create a polished browsing experience.</li>
          <li><strong>Responsive Design</strong> - Layouts adapt seamlessly across desktop, tablet, and mobile devices.</li>
          <li><strong>Clear Call-to-Actions</strong> - Strategically placed inquiry buttons encourage potential clients to get in touch.</li>
        </ul>
        <h3>Design Decisions</h3>
        <ul>
          <li>Large visuals emphasize creative work</li>
          <li>Minimalist layouts keep attention on portfolio content</li>
          <li>Dark, professional aesthetics reinforce a premium production brand</li>
          <li>Consistent spacing and typography improve readability</li>
        </ul>
        <h3>Result</h3>
        <p>The final product is a modern production company website that effectively showcases creative work, builds trust, and creates a strong first impression for potential clients.</p>
      `
    },
    "jumpstart": {
      tag: "Landing Page",
      title: "Jumpstart",
      body: `
        <h3>Overview</h3>
        <p>A conversion-focused educational product landing page designed to build credibility and drive enrolments.</p>
        <h3>The Challenge</h3>
        <p>Educational products need to establish credibility quickly, communicate curriculum value, and convert visitors into enrolled students.</p>
        <h3>The Process</h3>
        <ul>
          <li>Analysed top-performing course landing pages for conversion patterns</li>
          <li>Designed a layout with clear social proof sections</li>
          <li>Created structured curriculum breakdowns for transparency</li>
          <li>Placed a prominent enrollment CTA at key decision points</li>
        </ul>
        <h3>Key Features</h3>
        <ul>
          <li>Social proof and testimonials section</li>
          <li>Clear curriculum breakdown with module details</li>
          <li>Multiple strategically placed CTAs</li>
          <li>Fast, accessible page build</li>
        </ul>
        <h3>Result</h3>
        <p>A high-trust landing page that balances rich information with focused conversion paths, making it easy for visitors to enrol.</p>
      `
    },
    "vicfalls": {
      tag: "Community Platform",
      title: "VicFalls Televivi",
      body: `
        <h3>Overview</h3>
        <p>VicFalls Televivi is a digital community and media platform created to serve as a central hub for Victoria Falls events, local content, news, and community engagement. The platform was designed to provide residents and visitors with easy access to information in a clean and organized interface.</p>
        <h3>The Challenge</h3>
        <p>The platform needed to bring together multiple content types while maintaining simplicity and ease of navigation. Key goals included:</p>
        <ul>
          <li>Organizing large amounts of content effectively</li>
          <li>Promoting local events and community activities</li>
          <li>Supporting media-rich content</li>
          <li>Ensuring accessibility across all devices</li>
          <li>Creating a scalable structure for future growth</li>
        </ul>
        <h3>The Process</h3>
        <p>The project followed a content-first approach:</p>
        <ul>
          <li>Researched media and community platforms</li>
          <li>Defined content categories and user flows</li>
          <li>Designed event-focused layouts</li>
          <li>Created responsive navigation structures</li>
          <li>Optimized images and content loading</li>
          <li>Tested usability across different screen sizes</li>
        </ul>
        <h3>Key Features</h3>
        <ul>
          <li><strong>Event Listings</strong> - Users can browse upcoming community events with clear visual hierarchy and easy discovery.</li>
          <li><strong>Content Categories</strong> - News, videos, events, and community content are organized into intuitive sections.</li>
          <li><strong>Media Integration</strong> - Image-rich content is presented in a way that remains fast and engaging.</li>
          <li><strong>Mobile-First Experience</strong> - The platform works seamlessly on smartphones, tablets, and desktops.</li>
          <li><strong>Community Focus</strong> - The design encourages exploration of local information and community activities.</li>
        </ul>
        <h3>Design Decisions</h3>
        <ul>
          <li>Clean layouts reduce information overload</li>
          <li>Card-based content organization improves scanning</li>
          <li>Consistent navigation supports content discovery</li>
          <li>Responsive grids adapt to varying content types</li>
        </ul>
        <h3>Result</h3>
        <p>VicFalls Televivi became a clean, accessible digital platform that successfully showcases community content, promotes local events, and provides an engaging user experience for residents and visitors alike.</p>
      `
    }
  };


    ,"african-sun": {
      tag: "Hospitality · Website Redesign",
      title: "African Sun",
      body: `
        <p class="case-lead">A luxury-focused digital redesign exploring how a hospitality group can present its portfolio of properties through a more coherent, contemporary and guest-centred experience.</p>
        <h3>Context & opportunity</h3>
        <p>The project examines the digital experience across a multi-property hospitality brand. The opportunity is to make the portfolio easier to understand while giving each property enough room to communicate its own character, setting and experiences.</p>
        <h3>Experience objectives</h3>
        <ul><li>Establish a consistent visual language without making every property feel identical.</li><li>Improve the hierarchy between the group, individual hotels and guest experiences.</li><li>Make essential information easier to discover on desktop and mobile.</li><li>Use imagery, typography and spacing to communicate a more considered hospitality experience.</li></ul>
        <h3>Design & implementation approach</h3>
        <p>The redesign uses an editorial layout direction, restrained typography, generous whitespace and structured property cards. Navigation and page hierarchy are being refined around the way prospective guests explore destinations, accommodation and experiences.</p>
        <p><strong>Technology:</strong> Next.js, JavaScript, CSS and a component-led responsive interface.</p>
        <h3>Scope & status</h3>
        <p>This is an independent redesign project. It demonstrates visual direction, interface architecture and front-end implementation; it should not be read as an official commissioned redesign or as evidence of changes to the live business.</p>
        <h3>What this project demonstrates</h3>
        <p>Translating a broad hospitality portfolio into a clear digital system, balancing brand consistency with property-level storytelling, and applying responsive front-end development to a content-rich experience.</p>
      `
    },
    "elephant-hills": {
      tag: "Hospitality · Website Concept",
      title: "Elephant Hills Hotel",
      body: `
        <p class="case-lead">A multi-page hospitality website concept structured around the information guests need when considering a resort stay.</p>
        <h3>Context & opportunity</h3>
        <p>A resort experience spans more than rooms. Prospective guests may want to understand accommodation, dining, golf, leisure facilities, location and how to make an enquiry. The concept brings these parts into one coherent journey.</p>
        <h3>Experience objectives</h3>
        <ul><li>Present the property and its experiences with a clear information hierarchy.</li><li>Give accommodation, golf, dining and activities distinct content pathways.</li><li>Make enquiry actions and essential visitor information easy to locate.</li><li>Maintain a consistent experience across desktop, tablet and mobile.</li></ul>
        <h3>Design & implementation approach</h3>
        <p>The page structure is organised around guest intent, using dedicated content areas rather than forcing every offering into one long page. The interface uses responsive layouts and reusable components to keep navigation and presentation consistent.</p>
        <p><strong>Technology:</strong> Next.js, React and CSS.</p>
        <h3>Scope & status</h3>
        <p>This is an independent website concept, not an official hotel commission. It is presented as a demonstration of hospitality information architecture, responsive interface design and front-end development.</p>
        <h3>What this project demonstrates</h3>
        <p>Breaking a complex hospitality offering into intuitive journeys and translating those journeys into a structured, multi-page digital experience.</p>
      `
    },
    "africa-travel": {
      tag: "Travel · Website Rebuild",
      title: "Africa Travel",
      body: `
        <p class="case-lead">A responsive travel website rebuild focused on clearer content structure, destination discovery and a more consistent browsing experience.</p>
        <h3>Context & opportunity</h3>
        <p>Travel websites need to help visitors move naturally from broad inspiration to destinations, activities and practical trip information. A clear structure is especially important when the content spans multiple locations and experiences.</p>
        <h3>Experience objectives</h3>
        <ul><li>Improve the way destination and activity content is organised.</li><li>Create a consistent visual system across key page types.</li><li>Support intuitive navigation and mobile browsing.</li><li>Keep content presentation flexible as pages and destinations grow.</li></ul>
        <h3>Implementation approach</h3>
        <p>The rebuild uses a component-based front end and responsive CSS, with content sections organised to support scanning and exploration. Existing project assets are served from ImageKit rather than being bundled into the Git repository.</p>
        <p><strong>Technology:</strong> Next.js, JavaScript, CSS and ImageKit-hosted media.</p>
        <h3>Scope & status</h3>
        <p>This case study describes the website rebuild and its implementation direction. It does not claim measured traffic, conversion or revenue improvements.</p>
        <h3>What this project demonstrates</h3>
        <p>Working with an asset-heavy travel experience, structuring destination content and separating media delivery from the application repository.</p>
      `
    },
    "inyoni-safaris": {
      tag: "Travel · Client Website Development",
      title: "Inyoni Overland Safaris",
      body: `
        <p class="case-lead">Ongoing website development and content refinements for an overland safari operator, with an emphasis on extending the existing experience without disrupting established navigation.</p>
        <h3>Context</h3>
        <p>The work involves improving an existing business website while preserving its current page structure and navigation patterns. New content needs to fit naturally into the site rather than creating a disconnected experience.</p>
        <h3>Delivery objectives</h3>
        <ul><li>Add requested safari and activity information to the relevant pages.</li><li>Preserve existing navigation and dropdown behaviour.</li><li>Keep the presentation consistent with the current brand and site structure.</li><li>Ensure new content remains usable on smaller screens.</li></ul>
        <h3>Implementation approach</h3>
        <p>Updates are applied as additions and refinements to the existing Next.js/React experience. Project assets are managed separately through ImageKit, helping avoid unnecessary repository weight while retaining the site's existing media.</p>
        <p><strong>Technology:</strong> Next.js, React, CSS and ImageKit.</p>
        <h3>Scope & confidentiality</h3>
        <p>This is client-facing work. The public case study intentionally focuses on the nature of the contribution and avoids publishing private operational details or claiming outcomes that have not been measured.</p>
        <h3>What this project demonstrates</h3>
        <p>Maintaining an existing production website, making controlled content changes, respecting established user journeys and managing a large media library.</p>
      `
    },
    "ice-t-barbershop": {
      tag: "Business · Website Concept",
      title: "Ice-T Barbershop",
      body: `
        <p class="case-lead">A digital presence concept for a local barbershop, designed to make the business, its services and essential customer information easier to discover.</p>
        <h3>Context & opportunity</h3>
        <p>For a service business, a website should answer practical questions quickly: what the business offers, where it is, how customers can get in touch and what to expect from the service.</p>
        <h3>Experience objectives</h3>
        <ul><li>Give the business a clear and recognisable online presence.</li><li>Present services and key information in a straightforward structure.</li><li>Make contact and visit-related actions easy to find.</li><li>Deliver a mobile-first experience for customers browsing on their phones.</li></ul>
        <h3>Design & implementation approach</h3>
        <p>The concept uses a focused page hierarchy and a responsive interface, prioritising service discovery and direct customer action over unnecessary content.</p>
        <p><strong>Technology:</strong> Next.js, React and CSS.</p>
        <h3>Scope & status</h3>
        <p>This is an independent concept and should not be interpreted as a commissioned or currently adopted business website.</p>
        <h3>What this project demonstrates</h3>
        <p>Applying product thinking to a local service business and turning its customer information needs into a concise digital experience.</p>
      `
    },
    "found-com": {
      tag: "Software · Web Application",
      title: "Found.com",
      body: `
        <p class="case-lead">A web application project that extends beyond a static interface into separate front-end and back-end implementation.</p>
        <h3>Project scope</h3>
        <p>Found.com is represented as an application project with a distinct backend codebase. The work demonstrates experience working across the client-facing interface and server-side parts of a software project.</p>
        <h3>Engineering considerations</h3>
        <ul><li>Keep the interface and server responsibilities clearly separated.</li><li>Structure application code so the front end can communicate with backend functionality.</li><li>Consider data handling and the boundaries between user interface and server logic.</li><li>Maintain a codebase that can be inspected and extended as requirements become clearer.</li></ul>
        <h3>Technical scope</h3>
        <p><strong>Technology:</strong> JavaScript and Node.js. The repository includes separate backend implementation; further framework, database and feature details are not asserted here without verified project documentation.</p>
        <h3>Scope & status</h3>
        <p>This case study is intentionally limited to the implementation details currently confirmed. It does not claim production adoption, user volumes or business outcomes.</p>
        <h3>What this project demonstrates</h3>
        <p>Working beyond the browser interface and considering the separation of front-end and back-end responsibilities in a web application.</p>
      `
    }

  const modal = document.getElementById("caseModal");
  const modalTag = document.getElementById("caseModalTag");
  const modalTitle = document.getElementById("caseModalTitle");
  const modalBody = document.getElementById("caseModalBody");
  const modalClose = document.getElementById("caseModalClose");
  const modalBackdrop = modal ? modal.querySelector(".case-modal-backdrop") : null;

  function openCaseModal(key, sourceCard = null) {
    if (!modal || !modalTag || !modalTitle || !modalBody) return;
    const card = sourceCard || Array.from(document.querySelectorAll("#projects .project-card"))
      .find(item => item.getAttribute("data-case") === key);
    const savedStudy = caseStudies[key];
    const panel = card ? card.querySelector(".case-study-panel") : null;
    const title = card ? card.querySelector("h3")?.textContent?.trim() : "";
    const category = card ? card.querySelector(".project-category")?.textContent?.trim() : "Project";
    const study = savedStudy || (card ? {
      tag: category || "Selected work",
      title: title || "Project case study",
      body: panel?.innerHTML || "<p>Project details will be added here.</p>"
    } : null);
    if (!study) return;
    modalTag.textContent = study.tag;
    modalTitle.textContent = study.title;
    modalBody.innerHTML = study.body;
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("active");
    modal.style.opacity = "1";
    modal.style.visibility = "visible";
    document.body.style.overflow = "hidden";
    SoundEngine.play("click");
  }

  function closeCaseModal() {
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.style.opacity = "";
    modal.style.visibility = "";
    document.body.style.overflow = "";
    SoundEngine.play("click");
  }

  // Capture clicks at document level so buttons remain functional regardless of
  // nested icons, project filtering, or any other project-card event handlers.
  document.addEventListener("click", event => {
    const button = event.target instanceof Element
      ? event.target.closest("#projects button.btn-case-study")
      : null;
    if (!button) return;
    const card = button.closest(".project-card");
    if (!card) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openCaseModal(card.getAttribute("data-case"), card);
  }, true);

  document.querySelectorAll("button.btn-read-more").forEach(btn => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".project-card");
      if (card) {
        const key = card.getAttribute("data-case");
        openCaseModal(key);
      }
    });
  });

  // Every project gets a consistent route from its inline summary to the full case study.
  document.querySelectorAll("#projects .project-card").forEach(card => {
    const panel = card.querySelector(".case-study-panel");
    if (!panel || panel.querySelector(".btn-read-more")) return;
    const link = document.createElement("a");
    link.className = "btn-read-more";
    link.href = "/work/" + card.getAttribute("data-case") + "/";
    link.innerHTML = 'Read Full Case Study <i class="fas fa-arrow-right" aria-hidden="true"></i>';
    panel.appendChild(link);
  });

  // Case-study clicks are handled by the early delegated listener above.

  if (modalClose) modalClose.addEventListener("click", closeCaseModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeCaseModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCaseModal();
  });

});


/* Project filters + progressive project disclosure. */
(function(){
 function init(){
  const section=document.getElementById('projects');
  if(!section||section.dataset.disclosureReady==='true')return;
  const grid=section.querySelector('.projects-grid');
  const cards=Array.from(grid?.querySelectorAll(':scope > .project-card')||[]);
  const filters=Array.from(section.querySelectorAll('.project-filter'));
  const moreButton=section.querySelector('#projectsMore');
  const countLabel=section.querySelector('#projectsCount');
  const emptyLabel=section.querySelector('#projectsEmpty');
  if(!grid||!moreButton||!countLabel||!cards.length)return;
  section.dataset.disclosureReady='true';
  const initialVisible=6;
  let activeFilter='all';
  let expanded=false;
  function matchingCards(){
   return cards.filter(card=>{
    const industries=(card.dataset.industry||'').trim().split(/\s+/).filter(Boolean);
    return activeFilter==='all'||industries.includes(activeFilter);
   });
  }
  function render(){
   const matching=matchingCards();
   const visibleLimit=expanded?matching.length:initialVisible;
   cards.forEach(card=>{
    const index=matching.indexOf(card);
    const hide=index<0||index>=visibleLimit;
    card.classList.toggle('is-project-hidden',hide);
    card.hidden=hide;
    card.setAttribute('aria-hidden',String(hide));
   });
   const hasMore=matching.length>initialVisible;
   if(emptyLabel)emptyLabel.hidden=matching.length!==0;
   moreButton.classList.toggle('is-project-hidden',!hasMore);
   moreButton.hidden=!hasMore;
   moreButton.setAttribute('aria-expanded',String(expanded));
   moreButton.setAttribute('aria-controls','projectsGrid');
   moreButton.innerHTML=(expanded?'View fewer projects':'View more projects')+' <i class="fas '+(expanded?'fa-arrow-up':'fa-arrow-down')+'" aria-hidden="true"></i>';
   countLabel.textContent=expanded?'Showing all '+matching.length+' projects':'Showing '+Math.min(matching.length,initialVisible)+' of '+matching.length+' projects';
  }
  grid.id='projectsGrid';
  filters.forEach(button=>button.addEventListener('click',()=>{
   activeFilter=button.dataset.filter||'all';expanded=false;
   filters.forEach(item=>{
    const selected=item===button;
    item.classList.toggle('active',selected);
    item.setAttribute('aria-pressed',String(selected));
   });
   render();
  }));
  moreButton.addEventListener('click',()=>{
   expanded=!expanded;render();
   if(!expanded)grid.scrollIntoView({behavior:'smooth',block:'start'});
  });
  render();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();
