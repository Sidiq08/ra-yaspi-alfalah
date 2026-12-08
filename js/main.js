/**
 * RA Yaspi Al-Falah Cibeber — Main Interactions
 * Pure Vanilla JS: Navbar, Mobile Drawer, Scroll Reveal,
 * Lightweight Parallax, KBC Tabs, Gallery Filter & Lightbox.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  initCurrentYear();
  initStickyHeader();
  initMobileDrawer();
  initActiveNavHighlight();
  initScrollReveal(prefersReducedMotion);
  initParallax(prefersReducedMotion);
  initKbcTabs();
  initGallery();
  initCopyAddress();
});

function initCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initStickyHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

function initMobileDrawer() {
  const header = document.getElementById('siteHeader');
  const toggleBtn = document.getElementById('navToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (!toggleBtn || !drawer) return;

  const closeDrawer = () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Buka menu navigasi');
    drawer.hidden = true;
    document.body.style.overflow = '';
    if (header) header.classList.remove('is-menu-open');
  };

  const openDrawer = () => {
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', 'Tutup menu navigasi');
    drawer.hidden = false;
    drawer.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    if (header) header.classList.add('is-menu-open');
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && !drawer.hidden) {
      closeDrawer();
    }
  });
}

function initActiveNavHighlight() {
  const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === activeId);
        });
      });
    },
    {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function initScrollReveal(prefersReducedMotion) {
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!revealNodes.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.getAttribute('data-reveal-delay') || 0);
        if (delay > 0) {
          entry.target.style.transitionDelay = `${delay}ms`;
        }
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

function initParallax(prefersReducedMotion) {
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  if (!parallaxItems.length || prefersReducedMotion) return;

  let ticking = false;

  const updateParallax = () => {
    ticking = false;
    const isMobile = window.innerWidth < 768;
    const maxOffset = isMobile ? 20 : 42;
    const viewportCenter = window.innerHeight * 0.5;

    parallaxItems.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax') || '0.1');
      const container = el.closest('[data-parallax-container]') || el;
      const rect = container.getBoundingClientRect();

      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) {
        return;
      }

      const elementCenter = rect.top + rect.height * 0.5;
      const distanceFromCenter = elementCenter - viewportCenter;
      const rawOffset = distanceFromCenter * speed;
      const clampedOffset = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));

      el.style.transform = `translate3d(0, ${clampedOffset.toFixed(2)}px, 0)`;
    });
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    }
  };

  updateParallax();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
}

function initKbcTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-kbc-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-kbc-panel]'));
  if (!tabs.length || !panels.length) return;

  const activateTab = (tabToActivate) => {
    const targetId = tabToActivate.getAttribute('data-kbc-tab');

    tabs.forEach((tab) => {
      const isSelected = tab === tabToActivate;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    panels.forEach((panel) => {
      const isMatch = panel.getAttribute('data-kbc-panel') === targetId;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));

    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex]);
        tabs[nextIndex].focus();
      }
    });
  });
}

function initGallery() {
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const emptyState = document.getElementById('galleryEmpty');

  if (filterButtons.length && galleryItems.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        let visibleCount = 0;
        galleryItems.forEach((item) => {
          const category = item.getAttribute('data-category');
          const shouldShow = filter === 'all' || category === filter;
          item.hidden = !shouldShow;
          if (shouldShow) visibleCount += 1;
        });

        if (emptyState) {
          emptyState.hidden = visibleCount > 0;
        }
      });
    });
  }

  // Lightbox Modal
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImage');
  const lightboxCategory = document.getElementById('lightboxCategory');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const triggers = Array.from(document.querySelectorAll('[data-lightbox-index]'));

  if (!lightbox || !triggers.length) return;

  const galleryData = triggers.map((trigger) => {
    const img = trigger.querySelector('img');
    const cat = trigger.querySelector('.gallery-cat');
    const title = trigger.querySelector('h3');
    const desc = trigger.querySelector('.gallery-meta p');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      category: cat ? cat.textContent.trim() : '',
      title: title ? title.textContent.trim() : '',
      caption: desc ? desc.textContent.trim() : '',
      itemEl: trigger.closest('.gallery-item'),
    };
  });

  let activeIndices = galleryData.map((_, idx) => idx);
  let currentPosition = 0;
  let lastTrigger = null;

  const renderSlide = () => {
    const dataIndex = activeIndices[currentPosition];
    const item = galleryData[dataIndex];
    if (!item) return;

    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCategory.textContent = item.category;
    lightboxTitle.textContent = item.title;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${currentPosition + 1} / ${activeIndices.length}`;
  };

  const openLightbox = (rawIndex, triggerEl) => {
    lastTrigger = triggerEl;
    activeIndices = galleryData
      .map((entry, idx) => (entry.itemEl && !entry.itemEl.hidden ? idx : -1))
      .filter((idx) => idx !== -1);

    if (!activeIndices.length) {
      activeIndices = galleryData.map((_, idx) => idx);
    }

    const pos = activeIndices.indexOf(rawIndex);
    currentPosition = pos >= 0 ? pos : 0;
    renderSlide();

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeButton = lightbox.querySelector('.lightbox-close');
    if (closeButton) closeButton.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const showPrev = () => {
    currentPosition = (currentPosition - 1 + activeIndices.length) % activeIndices.length;
    renderSlide();
  };

  const showNext = () => {
    currentPosition = (currentPosition + 1) % activeIndices.length;
    renderSlide();
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-lightbox-index') || 0);
      openLightbox(idx, trigger);
    });
  });

  lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  if (prevBtn) prevBtn.addEventListener('click', showPrev);
  if (nextBtn) nextBtn.addEventListener('click', showNext);

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showPrev();
    if (event.key === 'ArrowRight') showNext();
  });
}

function initCopyAddress() {
  const copyBtn = document.getElementById('copyAddressBtn');
  const copyText = document.getElementById('copyAddressText');
  if (!copyBtn || !copyText) return;

  const fullAddress = 'RA Yaspi Al-Falah Cibeber, Kp. Songgom RT 02/02 Ds. Cipetir, Kec. Cibeber, Kab. Cianjur, Jawa Barat';
  let timerId = null;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      copyText.textContent = 'Alamat Tersalin';
    } catch {
      copyText.textContent = 'Kp. Songgom RT 02/02 Cipetir';
    }

    if (timerId) window.clearTimeout(timerId);
    timerId = window.setTimeout(() => {
      copyText.textContent = 'Salin Alamat Madrasah';
    }, 2400);
  });
}
