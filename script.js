/**
 * Sahil More — Portfolio Interactive Engine
 * Features:
 * - Particle Canvas System
 * - Interactive Terminal / Command Palette
 * - Audio FX (Web Audio API)
 * - Dynamic Role Typing
 * - Interactive Code Inspector Tabs
 * - Project Filter Matrix & Architecture Modal
 * - Copy to Clipboard & Toast System
 * - Intersection Observer Reveal & ScrollSpy
 * - Theme Switcher (Dark/Light with persistence)
 * - Live Pune IST Clock
 */

(function () {
  'use strict';

  // --- 1. Sound FX System (Web Audio API) ---
  class SoundManager {
    constructor() {
      this.enabled = localStorage.getItem('sm_sound_enabled') !== 'false';
      this.ctx = null;
    }

    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem('sm_sound_enabled', this.enabled);
      return this.enabled;
    }

    playBlip(freq = 600, type = 'sine', duration = 0.08) {
      if (!this.enabled) return;
      try {
        this.init();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {
        // audio context blocked or unsupported
      }
    }

    click() {
      this.playBlip(750, 'sine', 0.04);
    }

    success() {
      this.playBlip(520, 'triangle', 0.06);
      setTimeout(() => this.playBlip(880, 'triangle', 0.1), 60);
    }

    terminal() {
      this.playBlip(420, 'square', 0.03);
    }
  }

  const sound = new SoundManager();

  // --- 2. Interactive Particle Canvas ---
  function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouse = { x: null, y: null, radius: 120 };

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.speedX = (Math.random() - 0.5) * 0.6;
        this.speedY = (Math.random() - 0.5) * 0.6;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;

        // Mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < mouse.radius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouse.radius - distance) / mouse.radius;
            this.x -= forceDirectionX * force * 3;
            this.y -= forceDirectionY * force * 3;
          }
        }
      }

      draw() {
        ctx.fillStyle = 'rgba(163, 230, 53, 0.4)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
    }

    const particleCount = Math.min(Math.floor((width * height) / 18000), 65);
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function connect() {
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            const alpha = 1 - dist / 110;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.15})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connect();
      requestAnimationFrame(animate);
    }
    animate();
  }

  // --- 3. Dynamic Typing Effect ---
  function initTypingEffect() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) return;

    const phrases = [
      'Full-Stack Developer',
      'Computer Science Undergrad @ Zeal',
      'Building with Java, C++ & Modern Web',
      'Crafting Intuitive Interfaces',
      'Open Source Contributor'
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let delay = 100;

    function type() {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        typingElement.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        delay = 45;
      } else {
        typingElement.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        delay = 90;
      }

      if (!isDeleting && charIndex === current.length) {
        isDeleting = true;
        delay = 2000; // pause at peak
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 400;
      }

      setTimeout(type, delay);
    }
    type();
  }

  // --- 4. Interactive Code Window Inspector ---
  function initCodeInspector() {
    const tabs = document.querySelectorAll('.code-tab-btn');
    const codeDisplay = document.getElementById('interactive-code-content');
    if (!tabs.length || !codeDisplay) return;

    const codeSnippets = {
      'developer.ts': `<span class="c-comment">// Sahil More — Profile Snapshot</span>
<span class="c-keyword">interface</span> <span class="c-func">Engineer</span> {
  name: <span class="c-keyword">string</span>;
  education: <span class="c-keyword">string</span>;
  location: <span class="c-keyword">string</span>;
  stack: <span class="c-keyword">string</span>[];
  focus: <span class="c-keyword">string</span>;
}

<span class="c-keyword">export const</span> <span class="c-var">sahil</span>: <span class="c-func">Engineer</span> = {
  name: <span class="c-str">'Sahil More'</span>,
  education: <span class="c-str">'B.Tech Computer Science (Zeal College)'</span>,
  location: <span class="c-str">'Pune, India'</span>,
  stack: [<span class="c-str">'JavaScript'</span>, <span class="c-str">'Java'</span>, <span class="c-str">'C++'</span>, <span class="c-str">'PHP'</span>, <span class="c-str">'MySQL'</span>],
  focus: <span class="c-str">'Scalable Full-Stack Web Architecture'</span>
};`,

      'experience.json': `<span class="c-comment">// Current Milestones & Academic Track</span>
{
  <span class="c-var">"status"</span>: <span class="c-str">"Active Student & Builder"</span>,
  <span class="c-var">"institution"</span>: <span class="c-str">"Zeal College of Engineering and Research, Pune"</span>,
  <span class="c-var">"degree"</span>: <span class="c-str">"B.Tech in Computer Science & Engineering"</span>,
  <span class="c-var">"core_courses"</span>: [
    <span class="c-str">"Data Structures & Algorithms"</span>,
    <span class="c-str">"Object Oriented Programming"</span>,
    <span class="c-str">"Database Management Systems"</span>,
    <span class="c-str">"Computer Networks & Web Systems"</span>
  ],
  <span class="c-var">"collaboration_ready"</span>: <span class="c-bool">true</span>
}`,

      'connect.sh': `<span class="c-comment">#!/usr/bin/env bash</span>
<span class="c-comment"># Let's collaborate on impactful projects</span>

<span class="c-keyword">echo</span> <span class="c-str">"Connecting to Sahil More..."</span>
<span class="c-keyword">curl</span> -X POST https://api.sahilmore.dev/contact \\
  -H <span class="c-str">"Content-Type: application/json"</span> \\
  -d <span class="c-str">'{"intent": "hire / collaborate", "status": "enthusiastic"}'</span>

<span class="c-keyword">echo</span> <span class="c-str">"Let's build something exceptional together!"</span>`
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const filename = tab.getAttribute('data-tab');
        sound.click();
        if (codeSnippets[filename]) {
          codeDisplay.innerHTML = codeSnippets[filename];
        }
      });
    });
  }

  // --- 5. Project Filter Matrix ---
  function initProjectFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (!filterBtns.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.click();
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-filter');

        projectCards.forEach((card) => {
          const cardCategory = card.getAttribute('data-category');
          if (category === 'all' || cardCategory === category) {
            card.style.display = 'flex';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 50);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(15px)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 300);
          }
        });
      });
    });
  }

  // --- 6. Project Architecture Inspector Modal ---
  const projectDetails = {
    'direct-link': {
      title: 'Direct Link Hands — Verified Donation System',
      category: 'Full-Stack Web Platform',
      overview:
        'A comprehensive transparent donation web application created to bridge donors and verified non-profit initiatives without third-party commission overhead.',
      architecture: [
        'Frontend: Responsive semantic UI using HTML5, CSS3, modern Bootstrap styling, and vanilla JavaScript micro-interactions.',
        'Backend: Modular PHP scripts handling routing, authentication session management, and donor submission workflows.',
        'Database: Structured MySQL relational database with normalized tables for donors, campaigns, transactions, and audit logs.',
        'Security: Input sanitization, password hashing, and prepared SQL statements to prevent injection vulnerabilities.'
      ],
      stack: ['PHP', 'MySQL', 'Bootstrap 5', 'JavaScript', 'HTML5/CSS3', 'Apache'],
      github: 'https://github.com/sahilmore4247-art'
    },
    'portfolio-v2': {
      title: 'Developer Portfolio & Interactive Command Suite',
      category: 'Frontend Engineering & Creative UI',
      overview:
        'A high-performance developer workspace showcasing interactive web techniques, including real-time canvas animation, Web Audio synthesis, and an in-browser terminal.',
      architecture: [
        'Interactive Terminal: Custom event-driven command parser executing client-side commands with formatted terminal streams.',
        'Visual Design: Dual-theme CSS variable token system with glassmorphism, glowing micro-borders, and fluid typography.',
        'Graphics: Zero-dependency particle constellation engine computed using requestAnimationFrame.',
        'Audio: Web Audio API oscillator synthesis generating clean haptic sound feedback.'
      ],
      stack: ['Vanilla JavaScript', 'CSS3 Variables', 'HTML5 Canvas', 'Web Audio API'],
      github: 'https://github.com/sahilmore4247-art'
    },
    'algo-visualizer': {
      title: 'Algorithm & Data Structure Concept Suite',
      category: 'Core Systems & Problem Solving',
      overview:
        'Implementation benchmarks and visual stepping logic for foundational algorithms in C++ and JavaScript.',
      architecture: [
        'Algorithms: Sorting (QuickSort, MergeSort), Graph Traversal (BFS, DFS), and Binary Search Tree operations.',
        'Memory Efficiency: Written with focus on time-space complexity optimization and clean memory usage.',
        'Visual Feedback: Step-by-step state tracking showing pivot selection and pointer traversals in real-time.'
      ],
      stack: ['C++', 'JavaScript', 'Data Structures', 'Algorithms'],
      github: 'https://github.com/sahilmore4247-art'
    }
  };

  function initProjectModal() {
    const inspectBtns = document.querySelectorAll('.project-btn-inspect');
    const modalBackdrop = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close-btn');

    if (!modalBackdrop || !closeBtn) return;

    function openModal(projectId) {
      const data = projectDetails[projectId];
      if (!data) return;

      sound.click();
      document.getElementById('modal-title').textContent = data.title;
      document.getElementById('modal-category').textContent = data.category;
      document.getElementById('modal-overview').textContent = data.overview;

      const archList = document.getElementById('modal-architecture-list');
      archList.innerHTML = '';
      data.architecture.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        archList.appendChild(li);
      });

      const tagsContainer = document.getElementById('modal-tags');
      tagsContainer.innerHTML = '';
      data.stack.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'quick-cmd-chip';
        span.textContent = tag;
        tagsContainer.appendChild(span);
      });

      const linkEl = document.getElementById('modal-github-link');
      linkEl.href = data.github;

      modalBackdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      sound.click();
      modalBackdrop.classList.remove('active');
      document.body.style.overflow = '';
    }

    inspectBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-project-id');
        openModal(id);
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('active')) {
        closeModal();
      }
    });
  }

  // --- 7. Interactive Terminal & Command Center ---
  function initTerminal() {
    const triggerBtn = document.getElementById('terminal-trigger');
    const modalBackdrop = document.getElementById('terminal-modal');
    const closeBtn = document.getElementById('terminal-close');
    const input = document.getElementById('terminal-input');
    const output = document.getElementById('terminal-output');
    const quickChips = document.querySelectorAll('.quick-cmd-chip');

    if (!modalBackdrop || !input) return;

    function openTerminal() {
      sound.terminal();
      modalBackdrop.classList.add('active');
      setTimeout(() => input.focus(), 100);
      document.body.style.overflow = 'hidden';
    }

    function closeTerminal() {
      sound.click();
      modalBackdrop.classList.remove('active');
      document.body.style.overflow = '';
    }

    if (triggerBtn) triggerBtn.addEventListener('click', openTerminal);
    if (closeBtn) closeBtn.addEventListener('click', closeTerminal);

    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeTerminal();
    });

    // Keyboard shortcut Ctrl+K or `~`
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '`' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName))) {
        e.preventDefault();
        if (modalBackdrop.classList.contains('active')) {
          closeTerminal();
        } else {
          openTerminal();
        }
      } else if (e.key === 'Escape' && modalBackdrop.classList.contains('active')) {
        closeTerminal();
      }
    });

    quickChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-cmd');
        input.value = cmd;
        executeCommand(cmd);
      });
    });

    const commands = {
      help: () => `Available Terminal Commands:
  - about     : Overview of Sahil More & background
  - skills    : Detailed list of engineering tools & languages
  - projects  : Highlighted platforms & repositories
  - contact   : Channels to reach out & collaborate
  - theme     : Toggle between dark and light themes
  - time      : Display local time in Pune, India (IST)
  - clear     : Wipe terminal screen
  - matrix    : Run green matrix stream
  - sudo      : Administrative elevation attempt`,

      about: () => `Sahil More
• Education: B.Tech Computer Science, Zeal College of Engineering & Research, Pune.
• Location: Pune, Maharashtra, India.
• Passion: Building clean web apps, robust backend logic, and scalable digital solutions.
• Philosophy: Code with intentionality, refine through continuous practice.`,

      skills: () => `Technical Arsenal:
  [Languages]   : JavaScript (ES6+), Java, C++, C, HTML5, CSS3
  [Web & Data]  : Bootstrap, PHP, MySQL, REST APIs, JSON
  [Dev & Tools] : Git, GitHub, VS Code, Linux shell commands`,

      projects: () => `Featured Builds:
  1. Direct Link Hands — Community Donation Platform (PHP, MySQL, Bootstrap)
  2. Portfolio 2.0 — Glassmorphism & Interactive Command Console (JS, Canvas)
  3. Core Algorithms Suite — Implementations in C++ and JavaScript
  -> Visit GitHub: https://github.com/sahilmore4247-art`,

      contact: () => `Contact Info:
  • Email: sahilmore4247@gmail.com
  • LinkedIn: https://www.linkedin.com/in/sahilmore-7195933a2
  • GitHub: https://github.com/sahilmore4247-art`,

      time: () => {
        const now = new Date();
        const options = { timeZone: 'Asia/Kolkata', hour12: true, hour: 'numeric', minute: 'numeric', second: 'numeric' };
        return `Local Time in Pune, India: ${now.toLocaleTimeString('en-US', options)} (IST, UTC+5:30)`;
      },

      theme: () => {
        toggleTheme();
        return `Theme switched to: ${document.documentElement.getAttribute('data-theme')}`;
      },

      sudo: () => `Permission denied: You are a distinguished guest, but Sahil is the root administrator!`,

      matrix: () => `[01010100 01100101 01100001 01101101]
Entering the construct...
Initializing developer matrix. Happy coding!`,

      clear: () => {
        output.innerHTML = '';
        return null;
      }
    };

    function executeCommand(rawCmd) {
      const cmd = rawCmd.trim().toLowerCase();
      sound.terminal();

      const entry = document.createElement('div');
      entry.className = 'terminal-entry';

      const cmdLine = document.createElement('div');
      cmdLine.className = 'cmd-line';
      cmdLine.textContent = `$ ${rawCmd}`;
      entry.appendChild(cmdLine);

      if (cmd === 'clear') {
        output.innerHTML = '';
        input.value = '';
        return;
      }

      const result = document.createElement('div');
      result.className = 'cmd-result';

      if (commands[cmd]) {
        result.textContent = commands[cmd]();
      } else if (cmd === '') {
        result.textContent = '';
      } else {
        result.textContent = `Command not recognized: '${cmd}'. Type 'help' to see available commands.`;
      }

      entry.appendChild(result);
      output.appendChild(entry);
      output.scrollTop = output.scrollHeight;
      input.value = '';
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        executeCommand(input.value);
      }
    });
  }

  // --- 8. Theme Switcher System ---
  function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const savedTheme = localStorage.getItem('sm_portfolio_theme') || 'dark';

    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        sound.click();
        toggleTheme();
      });
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('sm_portfolio_theme', next);
    updateThemeIcon(next);
  }

  function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle-btn i');
    if (!icon) return;
    if (theme === 'light') {
      icon.className = 'fa-solid fa-moon';
    } else {
      icon.className = 'fa-solid fa-sun';
    }
  }

  // --- 9. Audio FX Toggle Button in Header ---
  function initSoundToggle() {
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (!soundBtn) return;

    function updateSoundIcon() {
      const icon = soundBtn.querySelector('i');
      if (!icon) return;
      if (sound.enabled) {
        icon.className = 'fa-solid fa-volume-high';
        soundBtn.setAttribute('title', 'Mute UI sounds');
      } else {
        icon.className = 'fa-solid fa-volume-xmark';
        soundBtn.setAttribute('title', 'Enable UI sounds');
      }
    }
    updateSoundIcon();

    soundBtn.addEventListener('click', () => {
      const active = sound.toggle();
      updateSoundIcon();
      if (active) sound.click();
      showToast(active ? 'Audio effects enabled' : 'Audio muted');
    });
  }

  // --- 10. Copy To Clipboard & Toast System ---
  function showToast(message) {
    let toast = document.getElementById('toast-notice');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-notice';
      toast.className = 'toast-notice';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
    toast.classList.add('show');
    sound.success();

    setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  function initClipboardCopy() {
    const copyBtn = document.getElementById('copy-email-btn');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', () => {
      const email = 'sahilmore4247@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('Email copied to clipboard!');
      }).catch(() => {
        showToast('Email: sahilmore4247@gmail.com');
      });
    });
  }

  // --- 11. Interactive Contact Form ---
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sound.success();

      const name = document.getElementById('form-name').value.trim();
      const email = document.getElementById('form-email').value.trim();
      const message = document.getElementById('form-message').value.trim();

      if (!name || !email || !message) {
        showToast('Please fill in all fields.');
        return;
      }

      showToast(`Thank you ${name}! Message prepared. Connecting...`);
      // Open mailto link as fallback for guaranteed delivery
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Sahil,\n\n${message}\n\nFrom: ${name} (${email})`);
      window.location.href = `mailto:sahilmore4247@gmail.com?subject=${subject}&body=${body}`;

      form.reset();
    });
  }

  // --- 12. Mobile Menu Navigation ---
  function initMobileMenu() {
    const toggleBtn = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (!toggleBtn || !navMenu) return;

    toggleBtn.addEventListener('click', () => {
      sound.click();
      const isOpen = navMenu.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
      toggleBtn.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    });

    navMenu.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
      });
    });
  }

  // --- 13. ScrollSpy & Reveal On Scroll ---
  function initScrollEffects() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
      const scrollY = window.pageYOffset;

      sections.forEach((current) => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            }
          });
        }
      });
    });

    // Intersection Observer for smooth reveal
    const reveals = document.querySelectorAll('.reveal-fade');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      },
      { threshold: 0.12 }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // --- 14. Live Pune Time Clock ---
  function initPuneClock() {
    const clockEl = document.getElementById('pune-time-display');
    if (!clockEl) return;

    function updateTime() {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      clockEl.textContent = `${timeStr} IST (Pune)`;
    }

    updateTime();
    setInterval(updateTime, 1000);
  }

  // --- 15. Dynamic Copyright Year ---
  function initCopyright() {
    const yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  // Initialize all features once DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSoundToggle();
    initParticleCanvas();
    initTypingEffect();
    initCodeInspector();
    initProjectFilter();
    initProjectModal();
    initTerminal();
    initClipboardCopy();
    initContactForm();
    initMobileMenu();
    initScrollEffects();
    initPuneClock();
    initCopyright();
  });
})();
