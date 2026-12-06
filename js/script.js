const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const revealItems = document.querySelectorAll('.reveal');
const yearNode = document.querySelector('[data-year]');

// Dynamic Footer Year
if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

// Mobile Navigation Toggle
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Buka menu navigasi');
    });
  });
}

// Progressive Reveal Animation
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-ready');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// Active Navigation Highlight on Scroll
const sections = document.querySelectorAll('main section[id], main[id]');
const navAnchors = document.querySelectorAll('.site-nav ul a[href^="#"]');

if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navAnchors.forEach((anchor) => {
          const targetId = anchor.getAttribute('href');
          const isActive = targetId === `#${entry.target.id}`;
          anchor.classList.toggle('is-active', isActive);
        });
      });
    },
    { rootMargin: '-30% 0px -50% 0px', threshold: 0.05 }
  );

  document.querySelectorAll('main section').forEach((sec) => {
    if (!sec.id) {
      sec.id = 'top-hero';
    }
  });

  const observedSections = document.querySelectorAll('#top-hero, #about, #skills, #projects, #certificates, #contact');
  observedSections.forEach((section) => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const mappedHash = entry.target.id === 'top-hero' ? '#top' : `#${entry.target.id}`;
          navAnchors.forEach((anchor) => {
            anchor.classList.toggle('is-active', anchor.getAttribute('href') === mappedHash);
          });
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.05 }
    );
    obs.observe(section);
  });
}

// Skills Category Filter (Semua / Bidang IT / Organisasi)
const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
const skillCards = document.querySelectorAll('[data-skill-category]');

skillFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const selected = btn.dataset.skillFilter;

    skillFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

    skillCards.forEach((card) => {
      const cats = (card.dataset.skillCategory || '').split(/\s+/);
      const match = selected === 'all' || cats.includes(selected);
      card.classList.toggle('is-filtered-out', !match);
    });
  });
});

// Projects Category Filter (Semua / IT & Web / Taktis Digital / Organisasi)
const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
const projectCards = document.querySelectorAll('[data-project-category]');

projectFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const selected = btn.dataset.projectFilter;

    projectFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

    projectCards.forEach((card) => {
      const cats = (card.dataset.projectCategory || '').split(/\s+/);
      const match = selected === 'all' || cats.includes(selected);
      card.classList.toggle('is-filtered-out', !match);
    });
  });
});

// Detail Modal for Projects & Organizational Certificates
const modal = document.getElementById('detail-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalDesc = document.getElementById('modal-desc');
const modalTags = document.getElementById('modal-tags');
const modalExtLink = document.getElementById('modal-ext-link');
const modalTriggers = document.querySelectorAll('[data-modal-title]');

let lastFocusedTrigger = null;

const openModal = (trigger) => {
  if (!modal) return;
  lastFocusedTrigger = trigger;

  modalTitle.textContent = trigger.dataset.modalTitle || '';
  modalSubtitle.textContent = trigger.dataset.modalSubtitle || 'Detail';
  modalDesc.textContent = trigger.dataset.modalDesc || '';

  modalTags.innerHTML = '';
  const tags = (trigger.dataset.modalTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  tags.forEach((tagText) => {
    const li = document.createElement('li');
    li.textContent = tagText;
    modalTags.appendChild(li);
  });

  const linkUrl = trigger.dataset.modalLink;
  if (linkUrl) {
    modalExtLink.href = linkUrl;
    modalExtLink.textContent = trigger.dataset.modalLinkLabel || 'Buka Tautan ↗';
    modalExtLink.hidden = false;
  } else {
    modalExtLink.hidden = true;
  }

  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modalCloseBtn?.focus();
};

const closeModal = () => {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedTrigger) {
    lastFocusedTrigger.focus();
  }
};

modalTriggers.forEach((trigger) => {
  trigger.addEventListener('click', () => openModal(trigger));
});

modalCloseBtn?.addEventListener('click', closeModal);

modal?.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal();
    if (siteNav?.classList.contains('is-open')) {
      siteNav.classList.remove('is-open');
      navToggle?.setAttribute('aria-expanded', 'false');
    }
  }
});

// Collaboration Form Handler -> Formats Message & Connects to @taktis.digital
const collabForm = document.getElementById('collab-form');
const formFeedback = document.getElementById('form-feedback');

if (collabForm) {
  collabForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(collabForm);
    const name = String(formData.get('name') || '').trim();
    const contact = String(formData.get('contact') || '').trim();
    const message = String(formData.get('message') || '').trim();

    const formattedText = `Halo Kak Yusup / Tim @taktis.digital!\nPerkenalkan saya ${name} (${contact}).\n\n${message}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formattedText);
      }
    } catch {
      // Clipboard optional fallback
    }

    if (formFeedback) {
      formFeedback.textContent =
        'Pesan kolaborasi telah disalin ke clipboard! Membuka Instagram resmi @taktis.digital...';
    }

    window.open('https://www.instagram.com/taktis.digital/', '_blank', 'noopener,noreferrer');
    collabForm.reset();
  });
}
