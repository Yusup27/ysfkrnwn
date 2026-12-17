/**
 * Portofolio Resmi Yusup Kurniawan — Main Interactive Script (js/script.js)
 * Modules:
 * 1. Dynamic Footer Year
 * 2. Mobile Navigation Drawer
 * 3. Progressive Scroll Reveal & Active Nav Spy
 * 4. Floating Back-to-Top Control
 * 5. Reusable Category Filter Engine (Skills, Projects, Certificates)
 * 6. Accessible Detail & Preview Modal
 * 7. Bilingual Switcher (Bahasa Indonesia / English)
 * 8. Multi-Channel Collaboration Form (Instagram DM & Direct Email)
 */
(() => {
  'use strict';

  const EMPTY_IMG_URI = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dynamic Footer Year
  const yearNode = document.querySelector('[data-year]');
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile Navigation Drawer
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');

  const closeMobileNav = () => {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu navigasi');
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });
  }

  // 3. Progressive Scroll Reveal & Active Navigation Spy
  const revealItems = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const navAnchors = document.querySelectorAll('.site-nav ul a[href^="#"]');
  const observedSections = document.querySelectorAll(
    '#top-hero, #about, #skills, #journey, #projects, #certificates, #insights, #contact'
  );

  if ('IntersectionObserver' in window && observedSections.length && navAnchors.length) {
    const sectionObserver = new IntersectionObserver(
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

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  // 4. Floating Back-to-Top Control
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      backToTopBtn.hidden = window.scrollY < 420;
    };

    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 5. Reusable Category Filter Engine (Skills, Projects & Certificates)
  const initCategoryFilter = (buttonAttr, cardAttr) => {
    const buttons = document.querySelectorAll(`[${buttonAttr}]`);
    const cards = document.querySelectorAll(`[${cardAttr}]`);
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute(buttonAttr);

        buttons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });

        cards.forEach((card) => {
          const categories = (card.getAttribute(cardAttr) || '').split(/\s+/);
          const isMatch = selected === 'all' || categories.includes(selected);
          card.classList.toggle('is-filtered-out', !isMatch);
        });
      });
    });
  };

  initCategoryFilter('data-skill-filter', 'data-skill-category');
  initCategoryFilter('data-project-filter', 'data-project-category');
  initCategoryFilter('data-cert-filter', 'data-cert-category');

  // 6. Accessible Detail & Preview Modal
  const modal = document.getElementById('detail-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalMedia = document.getElementById('modal-media');
  const modalImg = document.getElementById('modal-img');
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

    const imgSrc = trigger.dataset.modalImage;
    if (modalMedia && modalImg) {
      if (imgSrc) {
        modalImg.src = imgSrc;
        modalImg.alt = trigger.dataset.modalTitle || 'Preview visual';
        modalMedia.hidden = false;
      } else {
        modalImg.src = EMPTY_IMG_URI;
        modalImg.alt = '';
        modalMedia.hidden = true;
      }
    }

    if (modalTitle) modalTitle.textContent = trigger.dataset.modalTitle || '';
    if (modalSubtitle) modalSubtitle.textContent = trigger.dataset.modalSubtitle || 'Detail';
    if (modalDesc) modalDesc.textContent = trigger.dataset.modalDesc || '';

    if (modalTags) {
      modalTags.innerHTML = '';
      const tags = (trigger.dataset.modalTags || '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);

      tags.forEach((tagText) => {
        const li = document.createElement('li');
        li.textContent = tagText;
        modalTags.appendChild(li);
      });
    }

    if (modalExtLink) {
      const linkUrl = trigger.dataset.modalLink;
      if (linkUrl) {
        modalExtLink.href = linkUrl;
        modalExtLink.textContent = trigger.dataset.modalLinkLabel || 'Buka Tautan ↗';
        modalExtLink.hidden = false;
      } else {
        modalExtLink.hidden = true;
      }
    }

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  };

  modalTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger));
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeModal();
    if (siteNav && siteNav.classList.contains('is-open')) {
      closeMobileNav();
    }
  });

  // 7. Bilingual Switcher (Bahasa Indonesia / English)
  const i18nDict = {
    id: {
      nav_home: 'Beranda',
      nav_about: 'Tentang',
      nav_skills: 'Keahlian',
      nav_journey: 'Perjalanan',
      nav_projects: 'Proyek',
      nav_certs: 'Sertifikat',
      nav_insights: 'Gagasan',
      nav_contact: 'Kontak',
      nav_cta: 'Mari Bicara',
      hero_badge: 'IT Enthusiast • Creative Editor • Organizational Leader',
      hero_greeting: 'Halo, Saya Yusup Kurniawan',
      hero_role: 'Anak IT, Editor & Ketua Organisasi',
      hero_lead:
        'Memadukan keahlian pengembangan teknologi informasi dan editing kreatif visual/video dengan kepemimpinan sebagai <strong>Ketua PC IPNU Kota Bekasi</strong> serta <strong>CO di @taktis.digital</strong> untuk menghadirkan solusi digital dan gerakan kolaboratif yang berdampak.',
      hero_btn_work: 'Lihat Karya',
      hero_btn_cv: 'Lihat / Unduh CV',
      about_badge: 'Tentang Saya',
      about_heading: 'Sinergi Rekayasa Teknologi, Kreativitas Editing & Kepemimpinan Organisasi',
      skills_badge: 'Keahlian & Tools',
      skills_heading: 'Keahlian IT, Editor & Organisasi',
      skills_sub:
        'Perpaduan kemampuan teknis pemrograman, jaringan komputer, editing video & konten visual, serta kepemimpinan organisasi.',
      journey_badge: 'Rekam Jejak',
      journey_heading: 'Perjalanan IT, Kreatif & Kepemimpinan',
      projects_badge: 'Portofolio Karya',
      projects_heading: 'Proyek IT, Editing & Organisasi',
      certs_badge: 'Sertifikasi & Rekognisi',
      certs_heading: 'Sertifikasi IT, Kemahasiswaan & Organisasi',
      insights_badge: 'Gagasan & Catatan',
      insights_heading: 'Perspektif IT, Kreatif & Kepemimpinan',
      contact_badge: 'Hubungi Saya',
      contact_heading: 'Mari Bekerja Sama & Berkolaborasi'
    },
    en: {
      nav_home: 'Home',
      nav_about: 'About',
      nav_skills: 'Skills',
      nav_journey: 'Journey',
      nav_projects: 'Projects',
      nav_certs: 'Certificates',
      nav_insights: 'Insights',
      nav_contact: 'Contact',
      nav_cta: "Let's Talk",
      hero_badge: 'IT Developer • Creative Editor • Organizational Leader',
      hero_greeting: "Hi, I'm Yusup Kurniawan",
      hero_role: 'IT Builder, Creative Editor & Org Leader',
      hero_lead:
        'Combining web engineering and creative video/visual editing with leadership as <strong>Chairman of PC IPNU Bekasi City</strong> and <strong>CO at @taktis.digital</strong> to deliver impactful digital solutions and collaborative movements.',
      hero_btn_work: 'View My Work',
      hero_btn_cv: 'View / Download CV',
      about_badge: 'About Me',
      about_heading: 'Synergizing Web Technology, Creative Editing & Organizational Leadership',
      skills_badge: 'Skills & Suite',
      skills_heading: 'IT, Creative Editing & Leadership Skills',
      skills_sub:
        'A balanced blend of programming, computer networking, video & visual content editing, and strategic organizational management.',
      journey_badge: 'Track Record',
      journey_heading: 'Tech, Creative & Leadership Journey',
      projects_badge: 'My Portfolio',
      projects_heading: 'IT, Editing & Organizational Projects',
      certs_badge: 'Certifications & Honors',
      certs_heading: 'IT, Academic & Organizational Certifications',
      insights_badge: 'Insights & Notes',
      insights_heading: 'Perspectives on Tech, Media & Leadership',
      contact_badge: 'Get In Touch',
      contact_heading: "Let's Work & Collaborate Together"
    }
  };

  let currentLang = 'id';
  const langToggle = document.getElementById('lang-toggle');
  const langIndicators = document.querySelectorAll('[data-lang-ind]');

  const applyLanguage = (lang) => {
    const strings = i18nDict[lang];
    if (!strings) return;

    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (!strings[key]) return;
      if (key === 'hero_lead') {
        el.innerHTML = strings[key];
      } else {
        el.textContent = strings[key];
      }
    });

    langIndicators.forEach((ind) => {
      ind.classList.toggle('is-active', ind.dataset.langInd === lang);
    });
  };

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      applyLanguage(currentLang === 'id' ? 'en' : 'id');
    });
  }

  // 8. Multi-Channel Collaboration Form (Instagram DM @taktis.digital & Direct Email)
  const collabForm = document.getElementById('collab-form');
  const sendEmailBtn = document.getElementById('send-email-btn');
  const formFeedback = document.getElementById('form-feedback');

  const buildCollabPayload = () => {
    const formData = new FormData(collabForm);
    return {
      name: String(formData.get('name') || '').trim(),
      contact: String(formData.get('contact') || '').trim(),
      topic: String(formData.get('topic') || 'Kolaborasi').trim(),
      message: String(formData.get('message') || '').trim()
    };
  };

  if (collabForm) {
    collabForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const { name, contact, topic, message } = buildCollabPayload();
      const formattedText = `Halo Kak Yusup / Tim @taktis.digital!\nPerkenalkan saya ${name} (${contact}).\nTopik: ${topic}\n\n${message}`;

      window.open('https://www.instagram.com/taktis.digital/', '_blank', 'noopener,noreferrer');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(formattedText).catch(() => {});
      }

      if (formFeedback) {
        formFeedback.textContent =
          'Pesan kolaborasi telah disalin otomatis! Silakan tempel (paste) di DM Instagram @taktis.digital yang terbuka.';
      }

      collabForm.reset();
    });
  }

  if (sendEmailBtn && collabForm) {
    sendEmailBtn.addEventListener('click', () => {
      if (!collabForm.reportValidity()) return;
      const { name, contact, topic, message } = buildCollabPayload();
      const subject = encodeURIComponent(`[Portofolio YK] ${topic} — ${name}`);
      const body = encodeURIComponent(
        `Halo Yusup Kurniawan,\n\nNama/Instansi: ${name}\nKontak: ${contact}\nTopik: ${topic}\n\nPesan:\n${message}`
      );

      window.location.href = `mailto:yuskur37@gmail.com?subject=${subject}&body=${body}`;

      if (formFeedback) {
        formFeedback.textContent = 'Membuka aplikasi Email dengan format pesan yang sudah terisi otomatis...';
      }
    });
  }
})();
