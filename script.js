/* =========================================================
   AARON JAY DALAWAMPU — PORTFOLIO INTERACTIONS
   ========================================================= */

document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const htmlEl = document.documentElement;

const pad2 = n => String(n).padStart(2, '0');

// ============ TOP BAR + SCROLL PROGRESS ============
const topbar = document.getElementById('topbar');
const scrollProgress = document.getElementById('scrollProgress');
let scrollQueued = false;

function updateScrollUI() {
  const y = window.scrollY;
  if (topbar) topbar.classList.toggle('scrolled', y > 20);
  if (scrollProgress) {
    const max = htmlEl.scrollHeight - window.innerHeight;
    scrollProgress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
  }
  // Safety net for anchor jumps: anything the viewport has already passed
  // should never remain invisible.
  document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(el => {
    if (el.getBoundingClientRect().top < 0) el.classList.add('is-visible');
  });
  scrollQueued = false;
}

window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateScrollUI);
  }
}, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

// ============ LIVE CLOCK ============
const liveClock = document.getElementById('liveClock');
if (liveClock) {
  const tickClock = () => {
    const now = new Date();
    liveClock.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  };
  tickClock();
  setInterval(tickClock, 1000);
}

// ============ HERO SIGNAL ROTATOR ============
const rotator = document.getElementById('heroRotator');
if (rotator) {
  const lines = Array.from(rotator.querySelectorAll('.rotator-line'));
  const dots = Array.from(document.querySelectorAll('.rotator-meter i'));

  if (lines.length > 1 && !reduceMotion) {
    let current = 0;
    let timer = null;

    const step = () => {
      lines[current].classList.remove('is-active');
      current = (current + 1) % lines.length;
      lines[current].classList.add('is-active');
      dots.forEach((dot, index) => dot.classList.toggle('is-on', index === current));
    };
    const start = () => { if (!timer) timer = setInterval(step, 5200); };
    const stop = () => { clearInterval(timer); timer = null; };

    start();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
  }
}

// ============ HERO SEARCHLIGHT ============
const hero = document.querySelector('.hero');
if (hero && finePointer && !reduceMotion) {
  let mx = 0.7;
  let my = 0.38;

  const paint = () => {
    hero.style.setProperty('--mx', `${(mx * 100).toFixed(2)}%`);
    hero.style.setProperty('--my', `${(my * 100).toFixed(2)}%`);
    hero.style.setProperty('--px', (mx - 0.5).toFixed(3));
    hero.style.setProperty('--py', (my - 0.5).toFixed(3));
  };

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    mx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    my = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    hero.classList.add('is-pointing');
    paint();
  }, { passive: true });

  hero.addEventListener('pointerleave', () => {
    hero.classList.remove('is-pointing');
    mx = 0.7;
    my = 0.38;
    paint();
  });
}

// ============ TOUR RAIL ACTIVE STATE ============
const railEl = document.getElementById('tourRail');
const railLinks = Array.from(document.querySelectorAll('.tour-rail a'));
const chapters = Array.from(document.querySelectorAll('.chapter[id]'));
const aboutSection = document.getElementById('about');

if (railLinks.length && chapters.length) {
  let railQueued = false;

  const updateRail = () => {
    railQueued = false;
    const probe = window.innerHeight * 0.42;
    let activeId = chapters[0].id;

    chapters.forEach(chapter => {
      if (chapter.getBoundingClientRect().top <= probe) activeId = chapter.id;
    });

    railLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });

    // Keep the tour hidden during the hero and reveal it as the second
    // section enters the viewport.
    if (railEl) {
      const show = aboutSection
        ? aboutSection.getBoundingClientRect().top <= window.innerHeight * 0.6
        : true;
      railEl.classList.toggle('is-visible', show);
    }
  };

  window.addEventListener('scroll', () => {
    if (railQueued) return;
    railQueued = true;
    requestAnimationFrame(updateRail);
  }, { passive: true });
  window.addEventListener('resize', updateRail);
  updateRail();
}

// ============ SCROLL REVEAL ============
const revealEls = document.querySelectorAll('[data-reveal]');
if (revealEls.length) {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        // Reveal when entering the viewport, or when a jump has already carried
        // the element above the viewport (so nothing is left permanently hidden).
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  }
}

// ============ CERTIFICATION FILTERS ============
const filterBar = document.getElementById('certFilters');
const certGrid = document.getElementById('certGrid');
const certEmpty = document.getElementById('certEmpty');

if (filterBar && certGrid) {
  const certCards = Array.from(certGrid.querySelectorAll('.cert-card'));

  filterBar.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      let visible = 0;

      filterBar.querySelectorAll('.filter-btn').forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      certCards.forEach(card => {
        const show = filter === 'all' || card.dataset.issuer === filter;
        card.hidden = !show;
        if (show) visible++;
      });

      if (certEmpty) certEmpty.hidden = visible !== 0;
    });
  });
}

// ============ COPY TO CLIPBOARD ============
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

document.querySelectorAll('.copy-btn').forEach(button => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy || '';
    try {
      await navigator.clipboard.writeText(value);
      showToast('COPIED TO CLIPBOARD');
    } catch (error) {
      const helper = document.createElement('textarea');
      helper.value = value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand('copy');
        showToast('COPIED TO CLIPBOARD');
      } catch (fallbackError) {
        showToast('COPY FAILED — SELECT MANUALLY');
      }
      helper.remove();
    }
  });
});

// ============ LIGHTBOX ============
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCount = document.getElementById('lightboxCount');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox-group]'));

if (lightbox && lightboxImg && lightboxTriggers.length) {
  let currentGroup = [];
  let currentIndex = 0;
  let lastTrigger = null;

  function renderLightbox() {
    const trigger = currentGroup[currentIndex];
    if (!trigger) return;
    const full = trigger.dataset.full || trigger.querySelector('img')?.src || '';
    const caption = trigger.dataset.caption || trigger.querySelector('img')?.alt || '';
    const alt = trigger.querySelector('img')?.alt || caption;
    lightboxImg.src = full;
    lightboxImg.alt = alt;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCount) lightboxCount.textContent = `${pad2(currentIndex + 1)} / ${pad2(currentGroup.length)}`;
    const single = currentGroup.length <= 1;
    if (lightboxPrev) lightboxPrev.hidden = single;
    if (lightboxNext) lightboxNext.hidden = single;
  }

  function openLightbox(trigger) {
    const groupName = trigger.dataset.lightboxGroup;
    currentGroup = lightboxTriggers.filter(item => item.dataset.lightboxGroup === groupName);
    currentIndex = Math.max(0, currentGroup.indexOf(trigger));
    lastTrigger = trigger;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    lightboxClose?.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    lightboxImg.src = '';
    lastTrigger?.focus();
  }

  function stepLightbox(direction) {
    if (!currentGroup.length) return;
    currentIndex = (currentIndex + direction + currentGroup.length) % currentGroup.length;
    renderLightbox();
  }

  lightboxTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => stepLightbox(-1));
  lightboxNext?.addEventListener('click', () => stepLightbox(1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
    if (event.key === 'Tab') {
      const focusable = [lightboxClose, lightboxPrev, lightboxNext].filter(el => el && !el.hidden);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

// ============ CARD TILT ============
if (finePointer && !reduceMotion) {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      card.style.transform = `translateY(-6px) perspective(900px) rotateX(${(0.5 - y) * 4}deg) rotateY(${(x - 0.5) * 4}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}
