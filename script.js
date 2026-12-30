/**
 * Vijayalakshmi — Editorial 3D Portfolio (Hero Section)
 * Vanilla JS interactions:
 *   1. Pull-cord light/dark theme toggle with localStorage persistence
 *   2. 3D spiral-bound desk calendar role flipper (3s hold + continuous loop)
 *   3. Desktop mouse-follow 3D parallax (respects prefers-reduced-motion)
 *   4. Compact mobile menu drawer with keyboard support
 *   5. Graceful smooth-scroll anchor handling
 *   6. Portrait image load/missing fallback handler
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'vl-portfolio-theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* Always begin at the very top (Hero) on fresh load or reload / bfcache restore */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  function resetScrollToTop() {
    const prevBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.requestAnimationFrame(function () {
      document.documentElement.style.scrollBehavior = prevBehavior;
    });
  }
  resetScrollToTop();
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      resetScrollToTop();
    }
  });
  window.addEventListener('beforeunload', function () {
    window.scrollTo(0, 0);
  });

  /* ------------------------------------------------------------------------
     0. One-Time Opening Intro Screen & Coordinated Hero Entrance Trigger
     ------------------------------------------------------------------------ */
  const introEl = document.getElementById('site-intro');
  const heroSectionEl = document.getElementById('home');
  const heroTitleLines = Array.from(document.querySelectorAll('#hero-title .reveal-line'));

  /* Split Hero heading lines into accessible word/char spans (no visual change) */
  if (heroTitleLines.length > 0 && !prefersReducedMotion.matches) {
    heroTitleLines.forEach(function (lineEl, lineIdx) {
      const rawText = lineEl.textContent || '';
      const words = rawText.split(' ');
      const baseDelay = lineIdx === 0 ? 0.1 : 0.24;
      let charCounter = 0;

      lineEl.setAttribute('aria-label', rawText);
      lineEl.classList.add('is-char-split');
      lineEl.textContent = '';

      words.forEach(function (word, wordIdx) {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'hero-word';
        wordSpan.setAttribute('aria-hidden', 'true');

        Array.from(word).forEach(function (ch) {
          const charSpan = document.createElement('span');
          charSpan.className = 'hero-char';
          charSpan.style.setProperty('--base-delay', baseDelay + 's');
          charSpan.style.setProperty('--ci', String(charCounter++));
          charSpan.textContent = ch;
          wordSpan.appendChild(charSpan);
        });

        lineEl.appendChild(wordSpan);
        if (wordIdx < words.length - 1) {
          lineEl.appendChild(document.createTextNode(' '));
        }
      });
    });
  }

  let heroReadyFired = false;
  let onHeroReadyCallbacks = [];

  function triggerHeroEntrance() {
    if (heroReadyFired) return;
    heroReadyFired = true;
    resetScrollToTop();
    document.documentElement.classList.add('is-site-entered');
    document.documentElement.classList.add('is-hero-ready');
    if (heroSectionEl) {
      heroSectionEl.classList.add('is-revealed');
    }
    onHeroReadyCallbacks.forEach(function (fn) { fn(); });
    onHeroReadyCallbacks = [];
  }

  if (introEl) {
    const introDuration = prefersReducedMotion.matches ? 420 : 4450;
    const exitTransition = prefersReducedMotion.matches ? 220 : 780;
    let introClosed = false;

    function dismissIntro() {
      if (introClosed) return;
      introClosed = true;
      introEl.classList.add('is-leaving');
      introEl.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('is-intro-active');
      /* Start Hero entrance right as loader dissolves into view */
      window.requestAnimationFrame(triggerHeroEntrance);
      window.setTimeout(function () {
        introEl.classList.add('is-done');
        introEl.remove();
      }, exitTransition);
    }

    window.setTimeout(dismissIntro, introDuration);
    /* Fail-safe so the intro can never trap the visitor */
    window.setTimeout(dismissIntro, 5600);
  } else {
    triggerHeroEntrance();
  }

  /* ------------------------------------------------------------------------
     1. Pull-Cord Theme Switcher
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const metaThemeColor = document.getElementById('meta-theme-color');
  const pullCord = document.getElementById('theme-pull-cord');
  const cordTooltip = document.getElementById('cord-tooltip');
  let cordResetTimer = null;

  function applyTheme(theme, persist) {
    const safeTheme = theme === 'dark' ? 'dark' : 'light';
    htmlEl.setAttribute('data-theme', safeTheme);

    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', safeTheme === 'dark' ? '#381932' : '#FFF3E6');
    }

    if (pullCord) {
      const isDark = safeTheme === 'dark';
      pullCord.setAttribute('aria-checked', String(isDark));
      pullCord.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }

    if (cordTooltip) {
      cordTooltip.textContent = safeTheme === 'dark' ? 'PULL TO LIGHT' : 'PULL TO DARK';
    }

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, safeTheme);
      } catch (e) {
        /* Storage blocked; theme still applies for current session */
      }
    }
  }

  function animateCordPull() {
    if (!pullCord || prefersReducedMotion.matches) return;

    window.clearTimeout(cordResetTimer);
    pullCord.classList.remove('is-pulling', 'is-rebounding');
    void pullCord.offsetWidth;
    pullCord.classList.add('is-pulling');

    cordResetTimer = window.setTimeout(function () {
      pullCord.classList.remove('is-pulling');
      pullCord.classList.add('is-rebounding');
      cordResetTimer = window.setTimeout(function () {
        pullCord.classList.remove('is-rebounding');
      }, 1400);
    }, 560);
  }

  let selectedTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(selectedTheme, false);

  if (pullCord) {
    pullCord.addEventListener('click', function () {
      const next = selectedTheme === 'dark' ? 'light' : 'dark';
      selectedTheme = next;
      // Apply and persist immediately so theme, label, and localStorage stay in sync
      applyTheme(next, true);
      animateCordPull();
    });
  }

  /* ------------------------------------------------------------------------
     2. 3D Spiral-Bound Desk Calendar Role Flipper
     ------------------------------------------------------------------------ */
  const calendarBtn = document.getElementById('role-calendar');
  const calendarPages = Array.from(document.querySelectorAll('#cal-pages .cal-page'));
  const roleLive = document.getElementById('role-live');
  const HOLD_DURATION_MS = 3000;
  const FLIP_DURATION_MS = 880;
  let activePageIndex = 0;
  let isFlipping = false;
  let flipTimer = null;
  let flipFinishTimer = null;

  function updateCalendarA11y(index) {
    const role = calendarPages[index].getAttribute('data-role') || '';
    if (calendarBtn) {
      calendarBtn.setAttribute(
        'aria-label',
        'Current role: ' + role + '. Click to flip to the next role.'
      );
    }
    if (roleLive) {
      roleLive.textContent = role;
    }
    calendarPages.forEach(function (page, idx) {
      page.setAttribute('aria-hidden', idx === index ? 'false' : 'true');
    });
  }

  function scheduleNextFlip() {
    window.clearTimeout(flipTimer);
    if (calendarPages.length < 2 || prefersReducedMotion.matches || document.hidden) return;
    flipTimer = window.setTimeout(function () {
      flipToNextPage();
    }, HOLD_DURATION_MS);
  }

  function flipToNextPage() {
    if (calendarPages.length < 2 || isFlipping) return;

    const currentPage = calendarPages[activePageIndex];
    const nextIndex = (activePageIndex + 1) % calendarPages.length;
    const nextPage = calendarPages[nextIndex];

    // Respect reduced motion with an instant crisp swap
    if (prefersReducedMotion.matches) {
      currentPage.classList.remove('is-active', 'is-next', 'is-flipping');
      nextPage.classList.add('is-active');
      activePageIndex = nextIndex;
      updateCalendarA11y(activePageIndex);
      return;
    }

    isFlipping = true;
    window.clearTimeout(flipTimer);
    window.clearTimeout(flipFinishTimer);

    // Ensure clean starting animation state
    calendarPages.forEach(function (page) {
      if (page !== currentPage && page !== nextPage) {
        page.classList.remove('is-active', 'is-next', 'is-flipping');
      }
    });

    nextPage.classList.remove('is-flipping', 'is-active');
    nextPage.classList.add('is-next');
    currentPage.classList.remove('is-next', 'is-active');
    void currentPage.offsetWidth;
    currentPage.classList.add('is-flipping');

    activePageIndex = nextIndex;
    updateCalendarA11y(activePageIndex);

    flipFinishTimer = window.setTimeout(function () {
      currentPage.classList.remove('is-flipping', 'is-active', 'is-next');
      nextPage.classList.remove('is-next', 'is-flipping');
      nextPage.classList.add('is-active');
      isFlipping = false;
      scheduleNextFlip();
    }, FLIP_DURATION_MS);
  }

  if (calendarPages.length > 0) {
    updateCalendarA11y(activePageIndex);
    /* Start the 3s auto-flip clock once the Hero enters view after the loader */
    if (heroReadyFired) {
      scheduleNextFlip();
    } else {
      onHeroReadyCallbacks.push(scheduleNextFlip);
    }
  }

  if (calendarBtn) {
    calendarBtn.addEventListener('click', function () {
      flipToNextPage();
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.clearTimeout(flipTimer);
    } else if (!isFlipping) {
      scheduleNextFlip();
    }
  });

  /* ------------------------------------------------------------------------
     3. Subtle Desktop Mouse-Follow 3D Parallax
     ------------------------------------------------------------------------ */
  const hero = document.getElementById('home');
  const portraitTilt = document.getElementById('portrait-tilt');
  const parallaxLayers = Array.from(document.querySelectorAll('[data-parallax]'));
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;
  let parallaxEnabled = supportsFinePointer.matches && !prefersReducedMotion.matches;

  function renderParallax() {
    currentX += (targetX - currentX) * 0.085;
    currentY += (targetY - currentY) * 0.085;

    if (portraitTilt) {
      const rotateY = (currentX * 6).toFixed(2);
      const rotateX = (-currentY * 4.5).toFixed(2);
      portraitTilt.style.setProperty('--tilt-x', rotateX + 'deg');
      portraitTilt.style.setProperty('--tilt-y', rotateY + 'deg');
    }

    parallaxLayers.forEach(function (layer) {
      const depth = parseFloat(layer.getAttribute('data-parallax')) || 1;
      const moveX = (currentX * 14 * depth).toFixed(2);
      const moveY = (currentY * 11 * depth).toFixed(2);
      layer.style.setProperty('--px', moveX + 'px');
      layer.style.setProperty('--py', moveY + 'px');
    });

    const delta = Math.abs(targetX - currentX) + Math.abs(targetY - currentY);
    if (delta > 0.002) {
      rafId = window.requestAnimationFrame(renderParallax);
    } else {
      rafId = null;
    }
  }

  function requestParallaxFrame() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(renderParallax);
    }
  }

  function onPointerMove(event) {
    if (!parallaxEnabled || !hero) return;
    const rect = hero.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    targetX = Math.max(-1, Math.min(1, normX));
    targetY = Math.max(-1, Math.min(1, normY));
    requestParallaxFrame();
  }

  function resetParallax() {
    targetX = 0;
    targetY = 0;
    requestParallaxFrame();
  }

  if (hero) {
    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', resetParallax, { passive: true });
  }

  function updateMotionPreferences() {
    parallaxEnabled = supportsFinePointer.matches && !prefersReducedMotion.matches;
    if (!parallaxEnabled) {
      if (portraitTilt) {
        portraitTilt.style.setProperty('--tilt-x', '0deg');
        portraitTilt.style.setProperty('--tilt-y', '0deg');
      }
      parallaxLayers.forEach(function (layer) {
        layer.style.setProperty('--px', '0px');
        layer.style.setProperty('--py', '0px');
      });
    }
    if (prefersReducedMotion.matches) {
      window.clearTimeout(flipTimer);
    } else if (!isFlipping) {
      scheduleNextFlip();
    }
  }

  if (typeof prefersReducedMotion.addEventListener === 'function') {
    prefersReducedMotion.addEventListener('change', updateMotionPreferences);
    supportsFinePointer.addEventListener('change', updateMotionPreferences);
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer & Scrolled Header State
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('is-open')) {
      setMenuOpen(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  document.addEventListener('click', function (event) {
    if (!mobileMenu || !mobileMenu.classList.contains('is-open')) return;
    if (!mobileMenu.contains(event.target) && menuToggle && !menuToggle.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 820 && mobileMenu && mobileMenu.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  function updateHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 14);
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  /* ------------------------------------------------------------------------
     5. Smooth Anchor Scrolling (with clean feedback for future sections)
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('section-toast');
  let toastTimer = null;

  const SECTION_LABELS = {
    '#about': 'About',
    '#projects': 'Projects',
    '#skills': 'Skills',
    '#journey': 'Journey',
    '#certifications': 'Certifications',
    '#contact': 'Contact'
  };

  /* Keep active nav underline synced across built sections */
  const trackedLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
  const observedSections = ['home', 'about', 'projects', 'skills', 'journey', 'certifications', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActiveNav(id) {
    trackedLinks.forEach(function (link) {
      const isMatch = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (observedSections.length > 1 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
    );
    observedSections.forEach(function (sec) { sectionObserver.observe(sec); });
  }

  function showToast(message) {
    if (!toastEl) return;
    window.clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.setAttribute('aria-hidden', 'false');
    toastEl.classList.add('is-visible');

    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2400);
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      setMenuOpen(false);

      if (target) {
        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });
      } else if (Object.prototype.hasOwnProperty.call(SECTION_LABELS, hash)) {
        event.preventDefault();
        showToast(SECTION_LABELS[hash] + ' section will be added next.');
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll-Triggered Motion System (Replay Every Viewport Entry)
     ------------------------------------------------------------------------ */
  const aboutSection = document.getElementById('about');
  const aboutParallaxEls = Array.from(document.querySelectorAll('[data-about-parallax]'));
  const motionSections = Array.from(
    document.querySelectorAll('#home, #about, #projects, #skills, #journey, #certifications')
  );
  const standaloneMotionEls = Array.from(
    document.querySelectorAll('.motion-tilt-reveal, .motion-slide-alt, .motion-timeline-item, .motion-timeline-rail, .motion-cert-reveal, .motion-bloom')
  );

  const skillsSection = document.getElementById('skills');

  function initScrollMotion() {
    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      motionSections.forEach(function (sec) { sec.classList.add('is-revealed'); });
      standaloneMotionEls.forEach(function (el) { el.classList.add('is-revealed'); });
      if (skillsSection) skillsSection.classList.add('is-skills-entered');
      const bookShelfReduced = document.getElementById('bookShelf');
      if (bookShelfReduced) {
        bookShelfReduced.classList.remove('wait');
        bookShelfReduced.classList.add('play');
      }
      return;
    }

    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          const el = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
            el.classList.add('is-revealed');
          } else if (!entry.isIntersecting) {
            /* Fully outside visible area (below sticky header): reset so revisit replays */
            el.classList.remove('is-revealed');
          }
        });
      },
      { threshold: [0, 0.08], rootMargin: '-76px 0px -6% 0px' }
    );

    motionSections.forEach(function (sec) {
      if (sec === skillsSection) return;
      /* Auto-assign stagger indices to future section motion items */
      sec.querySelectorAll('[data-motion-item]').forEach(function (item, idx) {
        if (!item.style.getPropertyValue('--motion-delay')) {
          item.style.setProperty('--motion-delay', String(idx));
        }
      });
      revealObserver.observe(sec);
    });

    if (skillsSection) {
      const skillsObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
              skillsSection.classList.add('is-skills-entered');
            } else if (!entry.isIntersecting) {
              skillsSection.classList.remove('is-skills-entered');
            }
          });
        },
        { threshold: [0, 0.35] }
      );
      skillsObserver.observe(skillsSection);
    }

    standaloneMotionEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* Wait until loader exits so scroll reveals never fire invisibly behind it */
  if (heroReadyFired) {
    initScrollMotion();
  } else {
    onHeroReadyCallbacks.push(initScrollMotion);
  }

  if (aboutSection) {
    let aboutTicking = false;
    function updateAboutParallax() {
      aboutTicking = false;
      if (prefersReducedMotion.matches) {
        aboutParallaxEls.forEach(function (el) {
          el.style.setProperty('--apy', '0px');
        });
        return;
      }
      const rect = aboutSection.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      if (rect.bottom < -120 || rect.top > viewH + 120) return;

      // Normalized progress (-1 to +1 around section center)
      const progress = (rect.top + rect.height * 0.5 - viewH * 0.5) / viewH;
      const clamped = Math.max(-1, Math.min(1, progress));
      aboutParallaxEls.forEach(function (el) {
        const factor = parseFloat(el.getAttribute('data-about-parallax')) || 0;
        el.style.setProperty('--apy', (clamped * factor).toFixed(2) + 'px');
      });
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!aboutTicking) {
          aboutTicking = true;
          window.requestAnimationFrame(updateAboutParallax);
        }
      },
      { passive: true }
    );
    updateAboutParallax();
  }

  /* ------------------------------------------------------------------------
     7. Three Arch Windows — 3D Tilt, Shutter Swing & Project View Modal
     ------------------------------------------------------------------------ */
  const projectsSection = document.getElementById('projects');
  const archWindows = Array.from(document.querySelectorAll('.arch-window'));
  const zoomVeil = document.getElementById('window-zoom-veil');
  const windowModal = document.getElementById('project-window-modal');
  const modalTitle = document.getElementById('window-modal-title');
  const modalIntro = document.getElementById('window-modal-intro');
  const modalList = document.getElementById('window-projects-list');
  const backBtn = document.getElementById('window-back-btn');
  const desktopHoverMQ = window.matchMedia('(hover: hover) and (pointer: fine)');

  const ROLE_CONTENT = {
    frontend: {
      title: 'Full Stack Development',
      introLine1: 'Responsive web applications for desktop and mobile, built from interface to backend with APIs and data.',
      introLine2: ''
    },
    uiux: {
      title: 'UI/UX Design',
      introLine1: 'User-centered digital products shaped around clear flows, hierarchy, and everyday usability.',
      introLine2: 'Designed from early wireframes to polished interfaces that feel intuitive to navigate.'
    },
    graphic: {
      title: 'Graphic Design',
      introLine1: 'Brand identities and social media designs, carried through into websites. Built with intentional colour, typography and storytelling.',
      introLine2: ''
    }
  };

  let activeWindowBtn = null;
  let isTransitioning = false;
  let openTimers = [];

  function clearOpenTimers() {
    openTimers.forEach(function (t) { window.clearTimeout(t); });
    openTimers = [];
  }

  function applyVeilRect(rect, radius, accent) {
    if (!zoomVeil) return;
    zoomVeil.style.backgroundColor = accent;
    zoomVeil.style.top = rect.top + 'px';
    zoomVeil.style.left = rect.left + 'px';
    zoomVeil.style.width = rect.width + 'px';
    zoomVeil.style.height = rect.height + 'px';
    zoomVeil.style.borderRadius = radius;
  }

  function expandVeilToViewport(accent) {
    if (!zoomVeil) return;
    zoomVeil.style.backgroundColor = accent;
    zoomVeil.style.top = '0px';
    zoomVeil.style.left = '0px';
    zoomVeil.style.width = '100vw';
    zoomVeil.style.height = '100vh';
    zoomVeil.style.borderRadius = '0px';
  }

  /* Slight 3D tilt on desktop hover only (disabled on mobile & reduced motion) */
  archWindows.forEach(function (win) {
    win.addEventListener('pointermove', function (event) {
      if (
        event.pointerType !== 'mouse' ||
        !desktopHoverMQ.matches ||
        window.innerWidth < 800 ||
        prefersReducedMotion.matches ||
        win.classList.contains('is-opening')
      ) {
        return;
      }
      const rect = win.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      win.style.setProperty('--win-ry', (x * 11).toFixed(2) + 'deg');
      win.style.setProperty('--win-rx', (-y * 9).toFixed(2) + 'deg');
    });

    win.addEventListener('pointerleave', function () {
      win.style.setProperty('--win-ry', '0deg');
      win.style.setProperty('--win-rx', '0deg');
    });

    win.addEventListener('click', function () {
      openArchWindow(win);
    });
  });

  function populateWindowModal(role, accent) {
    const template = document.getElementById('window-template-' + role);
    const meta = ROLE_CONTENT[role] || { title: role, introLine1: '', introLine2: '' };
    if (!windowModal || !modalList || !template) return;

    windowModal.style.setProperty('--modal-accent', accent);
    if (modalTitle) modalTitle.textContent = meta.title;
    if (modalIntro) {
      modalIntro.innerHTML = '';
      modalIntro.appendChild(document.createTextNode(meta.introLine1));
      if (meta.introLine2) {
        modalIntro.appendChild(document.createElement('br'));
        modalIntro.appendChild(document.createTextNode(meta.introLine2));
      }
    }

    modalList.innerHTML = '';
    modalList.appendChild(template.content.cloneNode(true));
    Array.from(modalList.querySelectorAll('.window-project-item')).forEach(function (item, idx) {
      item.style.setProperty('--item-idx', String(idx));
    });
    Array.from(modalList.querySelectorAll('[data-enlarge-img]')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const src = btn.getAttribute('data-full-src') || '';
        const label = btn.getAttribute('data-full-label') || '';
        if (src) {
          openHeloraLightbox(src, label, btn);
        }
      });
    });
    initHeloraFolder();
  }

  /* ------------------------------------------------------------------------
     8. HELORA Interactive File Folder & Enlarged Lightbox
     ------------------------------------------------------------------------ */
  const heloraLightbox = document.getElementById('helora-lightbox');
  const heloraLightboxImg = document.getElementById('helora-lightbox-img');
  const heloraLightboxCaption = document.getElementById('helora-lightbox-caption');
  const heloraLightboxClose = document.getElementById('helora-lightbox-close');
  let heloraReturnFocusEl = null;

  function openHeloraLightbox(src, label, triggerEl) {
    if (!heloraLightbox || !heloraLightboxImg) return;
    heloraReturnFocusEl = triggerEl || null;
    heloraLightboxImg.src = src;
    heloraLightboxImg.alt = label;
    if (heloraLightboxCaption) heloraLightboxCaption.textContent = label;
    heloraLightbox.hidden = false;
    void heloraLightbox.offsetWidth;
    heloraLightbox.classList.add('is-visible');
    if (heloraLightboxClose) heloraLightboxClose.focus({ preventScroll: true });
  }

  function closeHeloraLightbox() {
    if (!heloraLightbox || heloraLightbox.hidden) return;
    heloraLightbox.classList.remove('is-visible');
    const finish = function () {
      heloraLightbox.hidden = true;
      if (heloraLightboxImg) heloraLightboxImg.src = '';
      if (heloraReturnFocusEl && typeof heloraReturnFocusEl.focus === 'function') {
        heloraReturnFocusEl.focus({ preventScroll: true });
      }
      heloraReturnFocusEl = null;
    };
    if (prefersReducedMotion.matches) {
      finish();
    } else {
      window.setTimeout(finish, 220);
    }
  }

  if (heloraLightboxClose) {
    heloraLightboxClose.addEventListener('click', closeHeloraLightbox);
  }

  if (heloraLightbox) {
    heloraLightbox.addEventListener('click', function (event) {
      if (event.target === heloraLightbox) {
        closeHeloraLightbox();
      }
    });
  }

  function initHeloraFolder() {
    const project = modalList ? modalList.querySelector('[data-helora-project]') : null;
    if (!project) return;

    const openFolderBtn = project.querySelector('[data-helora-open]');
    const filesPanel = project.querySelector('#helora-files-panel');
    const closeFileBtn = project.querySelector('[data-helora-close]');
    const designBtns = Array.from(project.querySelectorAll('[data-helora-item]'));

    if (!openFolderBtn || !filesPanel) return;

    openFolderBtn.addEventListener('click', function () {
      openFolderBtn.setAttribute('aria-expanded', 'true');
      openFolderBtn.hidden = true;
      filesPanel.hidden = false;
      filesPanel.classList.remove('is-closing');
      void filesPanel.offsetWidth;
      filesPanel.classList.add('is-open');
      if (closeFileBtn) closeFileBtn.focus({ preventScroll: true });
    });

    if (closeFileBtn) {
      closeFileBtn.addEventListener('click', function () {
        const restoreFolder = function () {
          filesPanel.classList.remove('is-open', 'is-closing');
          filesPanel.hidden = true;
          openFolderBtn.hidden = false;
          openFolderBtn.setAttribute('aria-expanded', 'false');
          openFolderBtn.focus({ preventScroll: true });
        };

        if (prefersReducedMotion.matches) {
          restoreFolder();
        } else {
          filesPanel.classList.add('is-closing');
          window.setTimeout(restoreFolder, 230);
        }
      });
    }

    designBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const src = btn.getAttribute('data-full-src') || '';
        const label = btn.getAttribute('data-full-label') || '';
        if (src) {
          openHeloraLightbox(src, label, btn);
        }
      });
    });
  }

  function openArchWindow(win) {
    if (!windowModal || isTransitioning || activeWindowBtn) return;

    const role = win.getAttribute('data-window-role') || 'frontend';
    const accent = win.getAttribute('data-window-accent') || '#4A63A8';
    const wrap = win.closest('.arch-window-wrap');

    activeWindowBtn = win;
    win.style.setProperty('--win-ry', '0deg');
    win.style.setProperty('--win-rx', '0deg');
    populateWindowModal(role, accent);

    if (prefersReducedMotion.matches || !zoomVeil) {
      win.classList.add('is-opening');
      if (wrap) wrap.classList.add('is-selected');
      if (projectsSection) projectsSection.classList.add('is-window-entering', 'is-window-open');
      windowModal.hidden = false;
      windowModal.classList.add('is-visible', 'is-content-ready');
      document.documentElement.classList.add('is-window-open');
      if (backBtn) backBtn.focus({ preventScroll: true });
      return;
    }

    isTransitioning = true;
    clearOpenTimers();

    /* Step 1: Shutters swing open while heading & other two windows fade out */
    win.classList.add('is-opening');
    if (wrap) wrap.classList.add('is-selected');
    if (projectsSection) projectsSection.classList.add('is-window-entering');

    /* Step 2: Clicked window scales up to fill the screen */
    openTimers.push(window.setTimeout(function () {
      const frame = win.querySelector('.arch-window-frame') || win;
      const rect = frame.getBoundingClientRect();

      zoomVeil.classList.add('is-instant');
      applyVeilRect(rect, '150px 150px 28px 28px', accent);
      zoomVeil.classList.add('is-visible');
      void zoomVeil.offsetWidth;
      zoomVeil.classList.remove('is-instant');

      expandVeilToViewport(accent);
    }, 380));

    /* Step 3: Hide Projects heading & windows completely, show role page & slide up boxes */
    openTimers.push(window.setTimeout(function () {
      if (projectsSection) projectsSection.classList.add('is-window-open');
      windowModal.hidden = false;
      document.documentElement.classList.add('is-window-open');
      void windowModal.offsetWidth;
      windowModal.classList.add('is-visible');
      windowModal.scrollTop = 0;

      openTimers.push(window.setTimeout(function () {
        windowModal.classList.add('is-content-ready');
        isTransitioning = false;
        if (backBtn) backBtn.focus({ preventScroll: true });
      }, 45));
    }, 930));
  }

  function closeArchWindow() {
    if (!windowModal || !activeWindowBtn || isTransitioning) return;

    const triggerBtn = activeWindowBtn;
    const wrap = triggerBtn.closest('.arch-window-wrap');
    const accent = triggerBtn.getAttribute('data-window-accent') || '#4A63A8';

    clearOpenTimers();

    if (prefersReducedMotion.matches || !zoomVeil) {
      windowModal.classList.remove('is-content-ready', 'is-visible');
      windowModal.hidden = true;
      document.documentElement.classList.remove('is-window-open');
      if (projectsSection) projectsSection.classList.remove('is-window-open', 'is-window-entering');
      if (wrap) wrap.classList.remove('is-selected');
      triggerBtn.classList.remove('is-opening');
      activeWindowBtn = null;
      triggerBtn.focus({ preventScroll: true });
      return;
    }

    isTransitioning = true;
    /* Reverse Step 1: Project boxes & role header fade/slide out */
    windowModal.classList.remove('is-content-ready', 'is-visible');

    /* Reverse Step 2: Reveal windows behind veil & scale veil back down to clicked window */
    openTimers.push(window.setTimeout(function () {
      windowModal.hidden = true;
      document.documentElement.classList.remove('is-window-open');
      if (projectsSection) projectsSection.classList.remove('is-window-open');

      const frame = triggerBtn.querySelector('.arch-window-frame') || triggerBtn;
      const rect = frame.getBoundingClientRect();
      applyVeilRect(rect, '150px 150px 28px 28px', accent);

      /* Reverse Step 3: Fade heading & other two windows back in */
      openTimers.push(window.setTimeout(function () {
        if (projectsSection) projectsSection.classList.remove('is-window-entering');
      }, 360));

      /* Reverse Step 4: Hide veil & swing shutters closed */
      openTimers.push(window.setTimeout(function () {
        zoomVeil.classList.remove('is-visible');
        triggerBtn.classList.remove('is-opening');
        if (wrap) wrap.classList.remove('is-selected');
        activeWindowBtn = null;
        isTransitioning = false;
        triggerBtn.focus({ preventScroll: true });
      }, 540));
    }, 260));
  }

  if (backBtn) {
    backBtn.addEventListener('click', closeArchWindow);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (heloraLightbox && !heloraLightbox.hidden) {
      closeHeloraLightbox();
      return;
    }
    if (certLightbox && !certLightbox.hidden) {
      closeCertLightbox();
      return;
    }
    if (skillBookOverlay && !skillBookOverlay.hidden) {
      closeSkillBook();
      return;
    }
    if (activeWindowBtn && !isTransitioning) {
      closeArchWindow();
    }
  });

  /* ------------------------------------------------------------------------
     9. Skills 3D Bookshelf — Exact Shelf Observer, 3D Book Flight & Trophies
     ------------------------------------------------------------------------ */
  (() => {
    const shelf = document.getElementById("bookShelf");
    if (!shelf || prefersReducedMotion.matches || !('IntersectionObserver' in window)) return;
    // fly in every time the shelf comes into view
    new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.35) { shelf.classList.remove("wait"); shelf.classList.add("play"); }
      else if (!e.isIntersecting) { shelf.classList.remove("play"); shelf.classList.add("wait"); }
    }, { threshold: [0, 0.35] }).observe(shelf);
  })();

  const SKILL_BOOKS = {
    'Wireframing': {
      spine: 'plum',
      category: 'DESIGN SKILLS',
      summary: 'Creating basic screen layouts and defining the structure of digital interfaces.',
      usage: 'I sketch low-fidelity wireframes early to establish content hierarchy, navigation structure, and clear spacing before visual styling begins.',
      capabilities: ['Low-Fidelity Layouts', 'Information Hierarchy', 'Grid Planning', 'Screen Structure'],
      logo: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="14" width="60" height="52" rx="8" stroke="#381932" stroke-width="2.5"/><line x1="10" y1="28" x2="70" y2="28" stroke="#C8A15A" stroke-width="2.2"/><rect x="18" y="36" width="20" height="22" rx="3" stroke="#381932" stroke-width="2"/><line x1="45" y1="38" x2="62" y2="38" stroke="#381932" stroke-width="2.2" stroke-linecap="round"/><line x1="45" y1="47" x2="58" y2="47" stroke="#C8A15A" stroke-width="2.2" stroke-linecap="round"/><line x1="45" y1="56" x2="62" y2="56" stroke="#381932" stroke-width="2.2" stroke-linecap="round"/></svg>'
    },
    'Prototyping': {
      spine: 'cream',
      category: 'DESIGN SKILLS',
      summary: 'Building interactive previews to demonstrate user interactions and interface behaviour.',
      usage: 'I connect screens into clickable prototypes to test transitions, validate user journeys, and communicate interaction behaviour before development.',
      capabilities: ['Interactive Flows', 'Micro-Interactions', 'Usability Previews', 'Transition Timing'],
      logo: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="16" width="34" height="48" rx="6" stroke="#381932" stroke-width="2.4"/><rect x="46" y="24" width="24" height="34" rx="5" stroke="#C8A15A" stroke-width="2.2"/><path d="M25 34L36 40L25 46V34Z" fill="#381932"/><path d="M46 40H39" stroke="#C8A15A" stroke-width="2.2" stroke-linecap="round"/></svg>'
    },
    'User Research': {
      spine: 'plum',
      category: 'DESIGN SKILLS',
      summary: 'Understanding user needs and gathering insights to guide design decisions.',
      usage: 'I identify user pain points, daily habits, and core goals so every interface decision solves a real problem rather than relying on assumptions.',
      capabilities: ['Problem Framing', 'User Needs Analysis', 'Pain-Point Discovery', 'Design Validation'],
      logo: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="35" cy="35" r="18" stroke="#381932" stroke-width="2.5"/><circle cx="35" cy="31" r="5" fill="#C8A15A"/><path d="M26 44C27.8 39.5 31 37.5 35 37.5C39 37.5 42.2 39.5 44 44" stroke="#381932" stroke-width="2.2" stroke-linecap="round"/><line x1="48" y1="48" x2="66" y2="66" stroke="#381932" stroke-width="3.5" stroke-linecap="round"/></svg>'
    },
    'User Flow': {
      spine: 'gold',
      category: 'DESIGN SKILLS',
      summary: 'Mapping the steps users follow to complete tasks in an application.',
      usage: 'I map end-to-end task pathways and decision points to eliminate dead ends and keep multi-step journeys effortless.',
      capabilities: ['Task Mapping', 'Decision Trees', 'Entry & Exit States', 'Navigation Logic'],
      logo: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="31" width="16" height="18" rx="4" fill="#381932"/><rect x="54" y="14" width="16" height="16" rx="4" stroke="#381932" stroke-width="2.4"/><rect x="54" y="50" width="16" height="16" rx="4" stroke="#C8A15A" stroke-width="2.4"/><path d="M26 40H40M40 40V22H54M40 40V58H54" stroke="#C8A15A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    'Responsive Design': {
      spine: 'plum',
      category: 'DESIGN SKILLS',
      summary: 'Designing interfaces that adapt to desktop, tablet and mobile screens.',
      usage: 'I structure fluid grids, flexible typography, and touch-friendly controls so experiences feel native across every screen width.',
      capabilities: ['Fluid Layouts', 'Breakpoint Systems', 'Mobile-First Thinking', 'Touch Ergonomics'],
      logo: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="16" width="46" height="34" rx="4" stroke="#381932" stroke-width="2.4"/><line x1="22" y1="58" x2="44" y2="58" stroke="#381932" stroke-width="2.4" stroke-linecap="round"/><rect x="46" y="30" width="24" height="36" rx="5" fill="#FFF3E6" stroke="#C8A15A" stroke-width="2.4"/><circle cx="58" cy="60" r="1.8" fill="#381932"/></svg>'
    },
    'Figma': {
      spine: 'cream',
      category: 'UI/UX TOOLS',
      summary: 'Interface design, wireframing, prototyping and collaborative design.',
      usage: 'My primary workspace for crafting component libraries, responsive frames, interactive prototypes, and clean developer handoffs.',
      capabilities: ['UI Systems', 'Auto Layout', 'Interactive Prototypes', 'Design Handoff'],
      logo: '<svg viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5Z" fill="#1ABCFE"/><path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5a9.5 9.5 0 0 1-9.5 0Z" fill="#0ACF83"/><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262"/><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E"/><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF"/></svg>'
    },
    'Canva': {
      spine: 'plum',
      category: 'UI/UX TOOLS',
      summary: 'Graphic design, social media creatives and visual communication.',
      usage: 'Used to craft cohesive brand assets, social media posts, carousels, covers, and visual presentations with balanced typography.',
      capabilities: ['Brand Creatives', 'Social Carousels', 'Visual Storytelling', 'Editorial Layouts'],
      logo: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="canva-g" x1="10" y1="10" x2="70" y2="70" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#00C4CC"/><stop offset="55%" stop-color="#5A45FF"/><stop offset="100%" stop-color="#7D2AE8"/></linearGradient></defs><circle cx="40" cy="40" r="32" fill="url(#canva-g)"/><path d="M51.2 48.6C48.7 52.3 44.8 54.4 40.3 54.4C32.7 54.4 27.6 48.7 27.6 40.5C27.6 31.8 33.4 25.4 41.3 25.4C45.9 25.4 49.4 27.6 50.6 30.8C51.2 32.5 50.2 34.1 48.5 34.1C47.1 34.1 46.1 33.2 45.3 32C44.2 30.4 42.8 29.6 40.9 29.6C36.4 29.6 33.2 34.1 33.2 40.3C33.2 46.1 36.2 49.9 40.7 49.9C43.4 49.9 45.8 48.5 47.6 46.1C48.4 45 49.9 44.8 50.9 45.6C51.9 46.4 52 47.6 51.2 48.6Z" fill="#FFFFFF"/></svg>'
    },
    'HTML5': {
      spine: 'gold',
      category: 'FRONTEND',
      summary: 'Structuring web pages and application content.',
      usage: 'I write clean, semantic HTML5 markup with accessible landmarks, headings, and forms as the foundation of every web project.',
      capabilities: ['Semantic Landmarks', 'Accessible Markup', 'Document Structure', 'Form Semantics'],
      logo: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 6H54L50 51L32 58L14 51L10 6Z" fill="#E34F26"/><path d="M32 10V54L46.5 48.4L49.8 10H32Z" fill="#EF652A"/><path d="M32 25H21.2L20.5 18H32V11H13L15.4 32H32V25ZM32 43.3L23.9 41.1L23.4 35H16.5L17.4 46.4L32 50.5V43.3Z" fill="#EBEBEB"/><path d="M32 25V32H41.4L40.5 41.1L32 43.3V50.5L46.6 46.4L48.7 25H32ZM32 11V18H49.3L49.9 11H32Z" fill="#FFFFFF"/></svg>'
    },
    'CSS3': {
      spine: 'plum',
      category: 'FRONTEND',
      summary: 'Styling interfaces, layouts, animations and responsive experiences.',
      usage: 'I use CSS Grid, Flexbox, custom properties, 3D transforms, and theme tokens to craft responsive, polished visual experiences.',
      capabilities: ['Grid & Flexbox', '3D Transforms', 'Custom Properties', 'Responsive Media'],
      logo: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 6H54L50 51L32 58L14 51L10 6Z" fill="#1572B6"/><path d="M32 10V54L46.5 48.4L49.8 10H32Z" fill="#33A9DC"/><path d="M32 25H21.8L22.4 32H32V25ZM32 11H13L13.7 18H32V11ZM32 43.3L23.9 41.1L23.4 35H16.5L17.4 46.4L32 50.5V43.3Z" fill="#EBEBEB"/><path d="M32 25V32H41.4L40.5 41.1L32 43.3V50.5L46.6 46.4L49.9 11H32V18H42.2L41.6 25H32Z" fill="#FFFFFF"/></svg>'
    },
    'JavaScript': {
      spine: 'cream',
      category: 'FRONTEND',
      summary: 'Adding interactive behaviour and dynamic functionality to websites.',
      usage: 'I build DOM interactions, state persistence, keyboard accessibility, scroll-triggered reveals, and API integrations in vanilla JS and React.',
      capabilities: ['DOM & Events', 'State & Storage', 'Interactive UI', 'API Integration'],
      logo: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="52" height="52" rx="6" fill="#F7DF1E"/><path d="M36.8 45.8C38.1 48 39.8 49.6 42.8 49.6C45.3 49.6 46.9 48.3 46.9 46.6C46.9 44.5 45.3 43.8 42.5 42.6L41 41.9C36.7 40.1 33.8 37.8 33.8 32.9C33.8 28.4 37.2 25 42.6 25C46.4 25 49.1 26.3 51.1 29.8L46.5 32.8C45.5 31 44.4 30.3 42.6 30.3C40.8 30.3 39.7 31.4 39.7 32.8C39.7 34.6 40.8 35.3 43.4 36.4L44.9 37.1C50 39.3 52.9 41.5 52.9 46.5C52.9 51.9 48.6 54.9 42.9 54.9C37.3 54.9 33.7 52.2 32 48.8L36.8 45.8ZM20.1 46.3C21 48 21.9 49.4 23.9 49.4C25.8 49.4 27.1 48.6 27.1 45.7V25.5H33V45.8C33 52 29.4 54.8 24.1 54.8C19.3 54.8 16.5 52.3 15.1 49.3L20.1 46.3Z" fill="#1E1E1E"/></svg>'
    },
    'Git': {
      spine: 'plum',
      category: 'VERSION CONTROL',
      summary: 'Tracking code changes and managing development versions.',
      usage: 'I use Git commits, branches, and clean diff history to iterate safely and keep every feature milestone organized.',
      capabilities: ['Branching', 'Commit History', 'Version Tracking', 'Safe Iteration'],
      logo: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M58.8 29.3L34.7 5.2C33.2 3.7 30.8 3.7 29.3 5.2L24.3 10.2L30.6 16.5C32.1 16 33.8 16.3 35 17.5C36.2 18.7 36.5 20.5 36 22L42.1 28.1C43.6 27.6 45.4 27.9 46.6 29.1C48.3 30.8 48.3 33.6 46.6 35.3C44.9 37 42.1 37 40.4 35.3C39.1 34 38.8 32.1 39.4 30.5L33.7 24.8V39.8C34.1 40 34.5 40.3 34.9 40.6C36.6 42.3 36.6 45.1 34.9 46.8C33.2 48.5 30.4 48.5 28.7 46.8C27 45.1 27 42.3 28.7 40.6C29.1 40.2 29.6 39.8 30.1 39.6V24.5C29.6 24.3 29.1 24 28.7 23.5C27.4 22.2 27.1 20.3 27.8 18.7L21.6 12.5L5.2 28.9C3.7 30.4 3.7 32.8 5.2 34.3L29.3 58.4C30.8 59.9 33.2 59.9 34.7 58.4L58.8 34.3C60.3 32.8 60.3 30.8 58.8 29.3Z" fill="#F05032"/></svg>'
    },
    'GitHub': {
      spine: 'gold',
      category: 'VERSION CONTROL',
      summary: 'Hosting repositories and collaborating on software projects.',
      usage: 'I publish project repositories, document builds, and connect live deployments to GitHub for clean project sharing.',
      capabilities: ['Repository Hosting', 'Project Documentation', 'Deploy Workflows', 'Collaboration'],
      logo: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M32 6C17.6 6 6 17.6 6 32C6 43.5 13.5 53.3 23.8 56.7C25.1 56.9 25.6 56.1 25.6 55.5C25.6 54.9 25.6 53 25.6 50.9C19.1 52.1 17.4 49.3 16.9 47.9C16.6 47.1 15.3 44.8 14.2 44.2C13.3 43.7 12 42.5 14.2 42.5C16.2 42.5 17.7 44.3 18.2 45.1C20.5 49 24.2 47.9 25.7 47.2C25.9 45.5 26.6 44.4 27.3 43.8C21.5 43.1 15.4 40.9 15.4 31C15.4 28.2 16.4 25.8 18.1 24C17.8 23.3 16.9 20.6 18.4 17C18.4 17 20.6 16.3 25.6 19.7C27.7 19.1 29.9 18.8 32.1 18.8C34.3 18.8 36.5 19.1 38.6 19.7C43.6 16.3 45.8 17 45.8 17C47.3 20.6 46.4 23.3 46.1 24C47.8 25.8 48.8 28.1 48.8 31C48.8 40.9 42.7 43.1 36.9 43.8C37.8 44.6 38.6 46.1 38.6 48.5C38.6 51.9 38.6 54.6 38.6 55.5C38.6 56.1 39.1 57 40.4 56.7C50.6 53.3 58 43.5 58 32C58 17.6 46.4 6 32 6Z" fill="#181717"/></svg>'
    }
  };

  const bookSlots = Array.from(document.querySelectorAll('#bookShelf .bs-slot'));
  const skillBookOverlay = document.getElementById('skill-book-overlay');
  const skillBook3d = document.getElementById('skill-book-3d');
  const skillBookBackBtn = document.getElementById('skill-book-back-btn');
  const skillPageLogo = document.getElementById('skill-page-logo');
  const skillPageTitle = document.getElementById('skill-page-title');
  const skillPageSummary = document.getElementById('skill-page-summary');
  const skillPageUsage = document.getElementById('skill-page-usage');
  const skillPageChips = document.getElementById('skill-page-chips');

  let activeBookSlot = null;
  let skillBookBusy = false;
  let skillBookTimer = null;

  function clearSkillBookTimer() {
    if (skillBookTimer) {
      window.clearTimeout(skillBookTimer);
      skillBookTimer = null;
    }
  }

  function getFlipTransform(fromRect, toRect) {
    const dx = (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2);
    const dy = (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2);
    const sx = fromRect.width / toRect.width;
    const sy = fromRect.height / toRect.height;
    return 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(' + sx + ', ' + sy + ')';
  }

  function openSkillBook(slot) {
    if (!skillBookOverlay || !skillBook3d || skillBookBusy || activeBookSlot) return;
    const img = slot.querySelector('img');
    const name = img ? img.getAttribute('alt') : '';
    const data = SKILL_BOOKS[name];
    if (!data) return;

    clearSkillBookTimer();
    activeBookSlot = slot;

    if (skillPageLogo) skillPageLogo.innerHTML = data.logo;
    if (skillPageTitle) skillPageTitle.textContent = name;
    if (skillPageSummary) skillPageSummary.textContent = data.summary;
    if (skillPageUsage) skillPageUsage.textContent = data.usage;
    if (skillPageChips) {
      skillPageChips.innerHTML = '';
      data.capabilities.forEach(function (cap) {
        const li = document.createElement('li');
        li.textContent = cap;
        skillPageChips.appendChild(li);
      });
    }

    const fromRect = slot.getBoundingClientRect();
    slot.classList.add('is-slot-empty');
    document.documentElement.classList.add('is-skill-book-open');
    skillBookOverlay.hidden = false;

    if (prefersReducedMotion.matches) {
      skillBook3d.style.transition = 'none';
      skillBook3d.style.transform = 'none';
      skillBook3d.classList.add('is-book-spread');
      skillBookOverlay.classList.add('is-backdrop-visible');
      if (skillBookBackBtn) {
        skillBookBackBtn.classList.add('is-back-visible');
        skillBookBackBtn.focus({ preventScroll: true });
      }
      return;
    }

    skillBookBusy = true;
    skillBook3d.classList.remove('is-book-spread');
    skillBook3d.style.transition = 'none';
    skillBook3d.style.transform = 'none';
    const toRect = skillBook3d.getBoundingClientRect();
    skillBook3d.style.transform = getFlipTransform(fromRect, toRect);
    void skillBook3d.offsetWidth;

    skillBookOverlay.classList.add('is-backdrop-visible');
    if (skillBookBackBtn) skillBookBackBtn.classList.add('is-back-visible');
    skillBook3d.style.transition = 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)';
    skillBook3d.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
    skillBook3d.classList.add('is-book-spread');

    skillBookTimer = window.setTimeout(function () {
      skillBookBusy = false;
      if (skillBookBackBtn) skillBookBackBtn.focus({ preventScroll: true });
    }, 480);
  }

  function closeSkillBook() {
    if (!skillBookOverlay || !skillBook3d || !activeBookSlot || skillBookBusy) return;

    const returnSlot = activeBookSlot;
    clearSkillBookTimer();

    if (prefersReducedMotion.matches) {
      skillBook3d.classList.remove('is-book-spread');
      if (skillBookBackBtn) skillBookBackBtn.classList.remove('is-back-visible');
      skillBookOverlay.classList.remove('is-backdrop-visible');
      skillBookOverlay.hidden = true;
      document.documentElement.classList.remove('is-skill-book-open');
      returnSlot.classList.remove('is-slot-empty');
      activeBookSlot = null;
      returnSlot.focus({ preventScroll: true });
      return;
    }

    skillBookBusy = true;
    if (skillBookBackBtn) skillBookBackBtn.classList.remove('is-back-visible');
    skillBookOverlay.classList.remove('is-backdrop-visible');
    skillBook3d.classList.remove('is-book-spread');

    skillBook3d.style.transition = 'none';
    skillBook3d.style.transform = 'none';
    const toRect = skillBook3d.getBoundingClientRect();
    const backRect = returnSlot.getBoundingClientRect();
    skillBook3d.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
    void skillBook3d.offsetWidth;

    skillBook3d.style.transition = 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)';
    skillBook3d.style.transform = getFlipTransform(backRect, toRect);

    skillBookTimer = window.setTimeout(function () {
      skillBookOverlay.hidden = true;
      document.documentElement.classList.remove('is-skill-book-open');
      skillBook3d.style.transition = '';
      skillBook3d.style.transform = '';
      returnSlot.classList.remove('is-slot-empty');
      activeBookSlot = null;
      skillBookBusy = false;
      returnSlot.focus({ preventScroll: true });
    }, 360);
  }

  bookSlots.forEach(function (slot) {
    const img = slot.querySelector('img');
    if (img && img.alt) {
      slot.setAttribute('role', 'button');
      slot.setAttribute('aria-label', 'Open ' + img.alt + ' skill book');
    }
    slot.addEventListener('click', function () {
      openSkillBook(slot);
    });
    slot.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openSkillBook(slot);
      }
    });
  });

  if (skillBookBackBtn) {
    skillBookBackBtn.addEventListener('click', closeSkillBook);
  }

  if (skillBookOverlay) {
    skillBookOverlay.addEventListener('click', function (event) {
      if (event.target === skillBookOverlay) {
        closeSkillBook();
      }
    });
  }

  /* Bottom Shelf: 4 Soft Skill Trophies */
  const trophyButtons = Array.from(document.querySelectorAll('[data-trophy]'));
  const trophyDetailBar = document.getElementById('trophy-detail-bar');
  const trophyDetailTitle = document.getElementById('trophy-detail-title');
  const trophyDetailText = document.getElementById('trophy-detail-text');
  const trophyDetailClose = document.getElementById('trophy-detail-close');

  const TROPHY_DETAILS = {
    'creativity': {
      title: 'CREATIVITY',
      text: 'Exploring original visual directions, playful interactions, and thoughtful concepts that give digital products a memorable identity.'
    },
    'team-collaboration': {
      title: 'TEAM COLLABORATION',
      text: 'Communicating clearly across design and development, sharing early ideas openly, and building toward a shared goal together.'
    },
    'adaptability': {
      title: 'ADAPTABILITY',
      text: 'Adjusting smoothly to evolving requirements, learning new tools quickly, and refining solutions through feedback.'
    },
    'time-management': {
      title: 'TIME MANAGEMENT',
      text: 'Breaking complex builds into clear milestones, prioritizing essentials, and delivering polished work on schedule.'
    }
  };

  function closeTrophyDetail() {
    trophyButtons.forEach(function (b) {
      b.classList.remove('is-active');
      b.setAttribute('aria-pressed', 'false');
    });
    if (trophyDetailBar) trophyDetailBar.hidden = true;
  }

  trophyButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const key = btn.getAttribute('data-trophy');
      const isAlready = btn.classList.contains('is-active');
      if (isAlready) {
        closeTrophyDetail();
        return;
      }

      const info = TROPHY_DETAILS[key];
      if (!info || !trophyDetailBar) return;

      trophyButtons.forEach(function (b) {
        const match = b === btn;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-pressed', String(match));
      });

      if (trophyDetailTitle) trophyDetailTitle.textContent = info.title;
      if (trophyDetailText) trophyDetailText.textContent = info.text;
      trophyDetailBar.hidden = false;
    });
  });

  if (trophyDetailClose) {
    trophyDetailClose.addEventListener('click', closeTrophyDetail);
  }

  /* ------------------------------------------------------------------------
     10. Journey Section — Scroll-Based Sticky Year Transition
     ------------------------------------------------------------------------ */
  const journeyEntries = Array.from(document.querySelectorAll('[data-journey-entry]'));
  const journeyYearEl = document.getElementById('journey-year-display');
  const journeyDateEl = document.getElementById('journey-date-range');
  const journeyProgressCountEl = document.getElementById('journey-progress-count');
  const journeyProgressBars = Array.from(document.querySelectorAll('[data-journey-bar]'));

  let activeJourneyIdx = 0;
  let journeyYearTimer = null;

  function updateJourneyActive(idx) {
    const entry = journeyEntries[idx];
    if (!entry) return;

    journeyEntries.forEach(function (item, i) {
      item.classList.toggle('is-active', i === idx);
    });

    journeyProgressBars.forEach(function (bar, i) {
      bar.classList.toggle('is-active', i === idx);
    });

    if (journeyProgressCountEl) {
      journeyProgressCountEl.textContent = '0' + (idx + 1) + ' / 0' + journeyEntries.length;
    }

    const nextYear = entry.getAttribute('data-year') || '';
    const nextRange = entry.getAttribute('data-range') || '';

    if (journeyDateEl && journeyDateEl.textContent !== nextRange) {
      journeyDateEl.textContent = nextRange;
    }

    if (journeyYearEl && journeyYearEl.textContent !== nextYear) {
      if (prefersReducedMotion.matches) {
        journeyYearEl.textContent = nextYear;
        journeyYearEl.classList.toggle('is-range', nextYear.includes('–'));
        return;
      }

      if (journeyYearTimer) window.clearTimeout(journeyYearTimer);
      journeyYearEl.classList.remove('is-year-enter');
      journeyYearEl.classList.add('is-year-exit');

      journeyYearTimer = window.setTimeout(function () {
        journeyYearEl.textContent = nextYear;
        journeyYearEl.classList.toggle('is-range', nextYear.includes('–'));
        journeyYearEl.classList.remove('is-year-exit');
        journeyYearEl.classList.add('is-year-enter');
        void journeyYearEl.offsetWidth;
        journeyYearEl.classList.remove('is-year-enter');
      }, 170);
    }
  }

  function syncJourneyToScroll() {
    if (!journeyEntries.length) return;
    const atBottom = (window.scrollY + window.innerHeight) >= (document.documentElement.scrollHeight - 28);
    let bestIdx = 0;

    if (atBottom) {
      bestIdx = journeyEntries.length - 1;
    } else {
      const focusY = window.innerHeight * 0.42;
      let bestDist = Infinity;

      journeyEntries.forEach(function (entry, i) {
        const rect = entry.getBoundingClientRect();
        const center = rect.top + rect.height * 0.38;
        const dist = Math.abs(center - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
    }

    if (bestIdx !== activeJourneyIdx) {
      activeJourneyIdx = bestIdx;
      updateJourneyActive(bestIdx);
    }
  }

  /* ------------------------------------------------------------------------
     11. Contact Section — Card Entrance & Email Copy
     ------------------------------------------------------------------------ */
  const contactSection = document.getElementById('contact');
  const contactCopyBtn = document.getElementById('contact-copy-btn');
  let copyResetTimer = null;

  if (contactSection) {
    const revealContact = function () {
      contactSection.classList.add('is-contact-entered');
    };

    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealContact();
    } else {
      const contactObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting || entry.intersectionRatio > 0) {
              revealContact();
              contactObserver.unobserve(contactSection);
            }
          });
        },
        { threshold: [0, 0.05] }
      );
      contactObserver.observe(contactSection);

      /* Scroll fallback so fast scrolling or short viewports always trigger */
      const checkContactInView = function () {
        const rect = contactSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
          revealContact();
          contactObserver.unobserve(contactSection);
          window.removeEventListener('scroll', checkContactInView);
        }
      };
      window.addEventListener('scroll', checkContactInView, { passive: true });
      checkContactInView();
    }
  }

  function fallbackCopyText(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.focus({ preventScroll: true });
    temp.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_) {
      copied = false;
    }
    document.body.removeChild(temp);
    return copied;
  }

  if (contactCopyBtn) {
    contactCopyBtn.addEventListener('click', function () {
      const email = contactCopyBtn.getAttribute('data-copy-email') || 'vijayalakshmi.ranganathan21@gmail.com';
      const showCopied = function () {
        contactCopyBtn.textContent = 'Copied';
        contactCopyBtn.classList.add('is-copied');
        if (copyResetTimer) window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(function () {
          contactCopyBtn.textContent = 'Copy';
          contactCopyBtn.classList.remove('is-copied');
        }, 2000);
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          if (fallbackCopyText(email)) showCopied();
        });
      } else if (fallbackCopyText(email)) {
        showCopied();
      }
    });
  }

  if (journeyEntries.length) {
    updateJourneyActive(0);

    if ('IntersectionObserver' in window) {
      const journeyEntryObserver = new IntersectionObserver(
        function () {
          syncJourneyToScroll();
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-25% 0px -35% 0px' }
      );
      journeyEntries.forEach(function (entry) {
        journeyEntryObserver.observe(entry);
      });
    }

    let journeyRaf = null;
    window.addEventListener('scroll', function () {
      if (journeyRaf) return;
      journeyRaf = window.requestAnimationFrame(function () {
        journeyRaf = null;
        syncJourneyToScroll();
      });
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     12. Certifications Section — Certificate Wall Lightbox
     ------------------------------------------------------------------------ */
  const certCards = Array.from(document.querySelectorAll('.cert-card[data-cert-src]'));
  const certLightbox = document.getElementById('cert-lightbox');
  const certLightboxImg = document.getElementById('cert-lightbox-img');
  const certLightboxTitle = document.getElementById('cert-lightbox-title');
  const certLightboxMeta = document.getElementById('cert-lightbox-meta');
  const certLightboxClose = document.getElementById('cert-lightbox-close');
  let activeCertTrigger = null;

  function openCertLightbox(card) {
    if (!certLightbox || !certLightboxImg) return;
    activeCertTrigger = card;
    const src = card.getAttribute('data-cert-src') || '';
    const title = card.getAttribute('data-cert-title') || '';
    const meta = card.getAttribute('data-cert-meta') || '';

    certLightboxImg.src = src;
    certLightboxImg.alt = title + ' — ' + meta;
    if (certLightboxTitle) certLightboxTitle.textContent = title;
    if (certLightboxMeta) certLightboxMeta.textContent = meta;

    document.documentElement.classList.add('is-cert-open');
    certLightbox.hidden = false;
    void certLightbox.offsetWidth;
    certLightbox.classList.add('is-visible');
    if (certLightboxClose) certLightboxClose.focus({ preventScroll: true });
  }

  function closeCertLightbox() {
    if (!certLightbox || certLightbox.hidden) return;
    const returnCard = activeCertTrigger;
    certLightbox.classList.remove('is-visible');

    const finishClose = function () {
      certLightbox.hidden = true;
      document.documentElement.classList.remove('is-cert-open');
      certLightboxImg.src = '';
      activeCertTrigger = null;
      if (returnCard) returnCard.focus({ preventScroll: true });
    };

    if (prefersReducedMotion.matches) {
      finishClose();
    } else {
      window.setTimeout(finishClose, 240);
    }
  }

  certCards.forEach(function (card) {
    card.addEventListener('click', function () {
      openCertLightbox(card);
    });
  });

  if (certLightboxClose) {
    certLightboxClose.addEventListener('click', closeCertLightbox);
  }

  if (certLightbox) {
    certLightbox.addEventListener('click', function (event) {
      if (event.target === certLightbox) {
        closeCertLightbox();
      }
    });
  }

})();
