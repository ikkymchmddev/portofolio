/**
 * Rizqi Muchamad Anafis (Ikky) - Skrip Portofolio
 * Menangani interaksi UI, tema gelap/terang, filter keahlian, animasi angka, modal rincian proyek, dan formulir kontak.
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileNav();
  initHeaderScroll();
  initActiveNav();
  initSkillFilters();
  initStatCounters();
  initProjectModals();
  initContactForm();
  initCopyEmail();
  initDocumentCards();
  initBackgroundMusic();
  initBackToTop();
});

/* =========================================================
   1. Pengalih Tema (Gelap / Terang)
   ========================================================= */
function initThemeToggle() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  const html = document.documentElement;
  
  // Cek tema tersimpan di localStorage atau preferensi sistem operasi
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  
  html.setAttribute('data-theme', currentTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const activeTheme = html.getAttribute('data-theme');
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      showToast(`Beralih ke mode ${newTheme === 'dark' ? 'gelap' : 'terang'}`);
    });
  }
}

/* =========================================================
   2. Navigasi Mobile (Hamburger Menu)
   ========================================================= */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-toggle-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    toggleBtn.classList.toggle('open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      toggleBtn.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================================
   3. Efek Gulir Header
   ========================================================= */
function initHeaderScroll() {
  const header = document.getElementById('header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* =========================================================
   4. Penanda Menu Aktif saat Halaman Digulir
   ========================================================= */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    threshold: 0.35
  });

  sections.forEach(sec => observer.observe(sec));
}

/* =========================================================
   5. Filter Kategori Keahlian Teknis
   ========================================================= */
function initSkillFilters() {
  const filterBtns = document.querySelectorAll('#skill-filters .filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const categoryAttr = card.getAttribute('data-category') || '';
        const categories = categoryAttr.split(' ');
        if (filter === 'all' || categories.includes(filter)) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* =========================================================
   6. Animasi Angka Statistik saat Terlihat
   ========================================================= */
function initStatCounters() {
  const statsSection = document.getElementById('stats-grid');
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!statsSection || counters.length === 0) return;

  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        counters.forEach(counter => {
          const targetStr = counter.getAttribute('data-target');
          if (!targetStr) return;

          if (targetStr.includes('.')) {
            // Animasi angka desimal (misalnya: 3.58)
            const target = parseFloat(targetStr);
            animateFloatValue(counter, 0, target, 1600, 2);
          } else {
            // Animasi bilangan bulat (misalnya: 100)
            const target = parseInt(targetStr, 10);
            animateIntValue(counter, 0, target, 1600);
          }
        });
      }
    });
  }, { threshold: 0.25 });

  observer.observe(statsSection);

  function animateIntValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easedProgress = 1 - (1 - progress) * (1 - progress);
      element.innerText = Math.floor(easedProgress * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.innerText = end;
      }
    };
    window.requestAnimationFrame(step);
  }

  function animateFloatValue(element, start, end, duration, decimals = 2) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easedProgress = 1 - (1 - progress) * (1 - progress);
      const current = (easedProgress * (end - start) + start).toFixed(decimals);
      element.innerText = current;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.innerText = end.toFixed(decimals);
      }
    };
    window.requestAnimationFrame(step);
  }
}

/* =========================================================
   7. Modal Rincian Proyek (Bahasa Indonesia)
   ========================================================= */
const PROJECT_DETAILS = {
  ikkytoken: {
    title: 'IkkyToken dApp: Smart Contracts & Web3',
    category: 'BLOCKCHAIN & WEB3',
    description: 'Aplikasi terdesentralisasi (dApp) yang mengintegrasikan Solidity Smart Contracts dengan antarmuka web modern menggunakan Hardhat dan React.js.',
    highlights: [
      'Penyusunan dan pengujian smart contract berbasis Solidity menggunakan framework Hardhat',
      'Integrasi dompet Web3 (MetaMask) untuk otorisasi dan penandatanganan transaksi on-chain',
      'Antarmuka pengguna interaktif dan responsif berbasis React.js dengan visualisasi data real-time',
      'Pengujian fungsionalitas dan keamanan smart contracts sebelum deployment ke jaringan uji (testnet)'
    ],
    tech: ['Solidity', 'Hardhat', 'React.js', 'Ethers.js', 'Web3.js'],
    repo: 'https://github.com/ikkymchmddev/IkkyToken-DApp',
    demo: 'https://ikky-token-d-app.vercel.app'
  },
  lestari: {
    title: 'Lestari Pekalongan: Platform Edukasi & 3R',
    category: 'WEB DEVELOPMENT',
    description: 'Platform terpadu pengelolaan sampah, edukasi lingkungan, dan marketplace kerajinan daur ulang lokal berbasis CodeIgniter 4.',
    highlights: [
      'Arsitektur Model-View-Controller (MVC) yang modular dan terstruktur dengan CodeIgniter 4 & PHP',
      'Manajemen basis data relasional MySQL untuk katalog kerajinan, pelaporan warga, dan transaksi',
      'Fitur edukasi interaktif pemilahan sampah 3R (Reduce, Reuse, Recycle) untuk masyarakat lokal',
      'Validasi form responsif dan navigasi yang dioptimalkan menggunakan JavaScript murni'
    ],
    tech: ['PHP', 'CodeIgniter 4', 'MySQL', 'JavaScript', 'HTML5/CSS3'],
    repo: 'https://github.com/ikkymchmddev'
  },
  lspsertify: {
    title: 'LSP Sertify: Sistem Manajemen Sertifikasi',
    category: 'SYSTEM INFORMATION',
    description: 'Sistem informasi untuk pengelolaan dan pengolahan data uji kompetensi serta sertifikasi profesi secara terstruktur dan efisien.',
    highlights: [
      'Digitalisasi alur registrasi asesi, penugasan asesor, dan penjadwalan uji kompetensi profesi',
      'Struktur database MySQL terorganisir untuk pengolahan nilai dan riwayat sertifikasi secara cepat',
      'Antarmuka dashboard informatif dan mudah digunakan dengan Bootstrap dan JavaScript',
      'Manajemen hak akses berbasis peran (Admin, Asesor, Asesi) demi akurasi dan keamanan data'
    ],
    tech: ['PHP', 'MySQL', 'JavaScript', 'Bootstrap'],
    repo: 'https://github.com/ikkymchmddev/lsp_sertify',
    demo: 'https://lsp-sertify.vercel.app'
  }
};

function initProjectModals() {
  const modalBackdrop = document.getElementById('project-modal');
  const modalContent = document.getElementById('modal-content-body');
  const closeBtn = document.getElementById('modal-close-btn');
  const detailButtons = document.querySelectorAll('.project-details-btn');

  if (!modalBackdrop || !modalContent) return;

  detailButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const projectKey = btn.getAttribute('data-project');
      const data = PROJECT_DETAILS[projectKey];
      if (!data) return;

      modalContent.innerHTML = `
        <span class="project-badge" style="margin-bottom: 12px; display: inline-block;">${data.category}</span>
        <h3 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 16px; color: var(--text-primary);">${data.title}</h3>
        <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 20px;">${data.description}</p>
        
        <h4 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-bottom: 10px;">Sorotan Arsitektur & Fitur Utama:</h4>
        <ul style="list-style: disc; margin-left: 20px; color: var(--text-secondary); margin-bottom: 24px; line-height: 1.6;">
          ${data.highlights.map(h => `<li style="margin-bottom: 6px;">${h}</li>`).join('')}
        </ul>

        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px;">
          ${data.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px;">
          <a href="${data.repo}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            <span>Lihat Repositori di GitHub</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
          ${data.demo ? `
          <a href="${data.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            <span>Kunjungi Live Demo</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>` : ''}
        </div>
      `;

      modalBackdrop.classList.add('open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeModal = () => {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) {
      closeModal();
    }
  });
}

/* =========================================================
   8. Validasi & Pengiriman Formulir Kontak
   ========================================================= */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('form-name');
  const emailInput = document.getElementById('form-email');
  const subjectInput = document.getElementById('form-subject');
  const messageInput = document.getElementById('form-message');
  const submitBtn = document.getElementById('form-submit-btn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    // Validasi Nama
    if (!nameInput.value.trim()) {
      setError(nameInput, true);
      isValid = false;
    } else {
      setError(nameInput, false);
    }

    // Validasi Email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailInput.value.trim())) {
      setError(emailInput, true);
      isValid = false;
    } else {
      setError(emailInput, false);
    }

    // Validasi Subjek
    if (!subjectInput.value.trim()) {
      setError(subjectInput, true);
      isValid = false;
    } else {
      setError(subjectInput, false);
    }

    // Validasi Pesan
    if (messageInput.value.trim().length < 10) {
      setError(messageInput, true);
      isValid = false;
    } else {
      setError(messageInput, false);
    }

    if (!isValid) return;

    // Status pengiriman nyata ke FormSubmit.co via AJAX
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Mengirim Pesan...</span>`;

    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      subject: subjectInput.value.trim(),
      message: messageInput.value.trim(),
      _subject: `Pesan Portofolio Baru dari ${nameInput.value.trim()}: ${subjectInput.value.trim()}`,
      _template: 'table',
      _captcha: 'false'
    };

    fetch('https://formsubmit.co/ajax/ikkymchmd@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP status ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        form.reset();
        showToast('Terima kasih! Pesan Anda telah berhasil dikirim ke email saya.', 'success');
      })
      .catch(err => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        console.error('Pengiriman formulir gagal:', err);
        showToast('Gagal mengirim pesan online. Silakan hubungi langsung via email ikkymchmd@gmail.com', 'error');
      });
  });

  function setError(inputElement, hasError) {
    const parent = inputElement.closest('.form-group');
    if (!parent) return;
    if (hasError) {
      parent.classList.add('has-error');
    } else {
      parent.classList.remove('has-error');
    }
  }
}

/* =========================================================
   9. Fitur Salin Email ke Clipboard
   ========================================================= */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  const emailToCopy = 'ikkymchmd@gmail.com';

  copyBtn.addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(emailToCopy).then(() => {
        showToast('Alamat email berhasil disalin ke papan klip!');
      }).catch(() => {
        fallbackCopy(emailToCopy);
      });
    } else {
      fallbackCopy(emailToCopy);
    }
  });

  function fallbackCopy(text) {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast('Alamat email berhasil disalin ke papan klip!');
  }
}

/* =========================================================
   10. Pemeriksaan Fallback Dokumen & Kredensial
   ========================================================= */
function initDocumentCards() {
  const docCards = document.querySelectorAll('.doc-card[data-doc-src]');
  if (docCards.length === 0) return;

  const canProbe = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  const setCardPending = (card, isPending) => {
    const statusEl = card.querySelector('.doc-status');
    const buttons = card.querySelectorAll('.doc-btn');
    card.dataset.available = isPending ? 'false' : 'true';
    card.classList.toggle('is-pending', isPending);

    if (statusEl) {
      statusEl.textContent = isPending ? 'Segera Hadir' : '';
    }

    buttons.forEach(btn => {
      btn.setAttribute('aria-disabled', String(isPending));
    });
  };

  const checkDocAvailability = async (src) => {
    try {
      const response = await fetch(src, { method: 'HEAD', cache: 'no-store' });
      return response.ok;
    } catch {
      return false;
    }
  };

  docCards.forEach(card => {
    const src = card.getAttribute('data-doc-src');
    if (!src) return;

    if (canProbe) {
      checkDocAvailability(src).then(available => {
        setCardPending(card, !available);
      });
    }

    card.querySelectorAll('.doc-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        if (!canProbe) return;

        if (card.dataset.available === 'false') {
          e.preventDefault();
          showToast('Dokumen belum diunggah. Silakan minta salinan melalui ikkymchmd@gmail.com');
          return;
        }

        if (card.dataset.available === undefined) {
          e.preventDefault();
          const available = await checkDocAvailability(src);
          setCardPending(card, !available);

          if (!available) {
            showToast('Dokumen belum diunggah. Silakan minta salinan melalui ikkymchmd@gmail.com');
            return;
          }

          if (btn.hasAttribute('download')) {
            const tempLink = document.createElement('a');
            tempLink.href = src;
            tempLink.download = btn.getAttribute('download') || '';
            document.body.appendChild(tempLink);
            tempLink.click();
            tempLink.remove();
          } else {
            window.open(src, '_blank', 'noopener,noreferrer');
          }
        }
      });
    });
  });
}

/* =========================================================
   11. Pemutar Musik Latar (.mp3 Lokal + Smart Autoplay)
   ========================================================= */
function initBackgroundMusic() {
  const audio = document.getElementById('bgm-audio');
  const toggleBtn = document.getElementById('music-toggle-btn');
  if (!audio || !toggleBtn) return;

  const labelEl = toggleBtn.querySelector('.music-label');
  const canProbe = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const src = audio.getAttribute('src') || 'assets/audio/bgm.mp3';

  audio.volume = 0.35;

  let isMissing = false;
  let gestureListenerAttached = false;
  const gestureEvents = ['click', 'pointerup', 'touchend', 'keydown'];

  const updateUI = (playing) => {
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute('aria-label', playing ? 'Jeda musik latar' : 'Putar musik latar');
    toggleBtn.title = isMissing
      ? 'File assets/audio/bgm.mp3 belum ditambahkan'
      : (playing ? 'Jeda musik latar' : 'Putar musik latar');
    if (labelEl) {
      labelEl.textContent = isMissing ? 'Musik' : (playing ? 'Aktif' : 'Musik');
    }
  };

  const markMissing = () => {
    isMissing = true;
    toggleBtn.classList.add('is-missing');
    updateUI(false);
    detachGestureFallback();
  };

  const onFirstGesture = (e) => {
    if (toggleBtn.contains(e.target)) return;
    if (isMissing || localStorage.getItem('bgmMuted') === 'true') {
      detachGestureFallback();
      return;
    }
    tryPlay(true);
  };

  const attachGestureFallback = () => {
    if (gestureListenerAttached || isMissing) return;
    gestureListenerAttached = true;
    gestureEvents.forEach(evt => {
      document.addEventListener(evt, onFirstGesture, { capture: true, passive: true });
    });
  };

  const detachGestureFallback = () => {
    if (!gestureListenerAttached) return;
    gestureListenerAttached = false;
    gestureEvents.forEach(evt => {
      document.removeEventListener(evt, onFirstGesture, { capture: true });
    });
  };

  const tryPlay = (silent = false) => {
    if (isMissing) {
      if (!silent) {
        showToast('File musik belum ditambahkan. Simpan file MP3 di assets/audio/bgm.mp3');
      }
      return;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          updateUI(true);
          detachGestureFallback();
          if (!silent) showToast('Musik latar diputar');
        })
        .catch(err => {
          updateUI(false);
          if (err && err.name === 'NotAllowedError') {
            attachGestureFallback();
          } else if (err && (err.name === 'NotSupportedError' || audio.error)) {
            markMissing();
            if (!silent) {
              showToast('File musik belum ditambahkan. Simpan file MP3 di assets/audio/bgm.mp3');
            }
          }
        });
    }
  };

  audio.addEventListener('play', () => {
    updateUI(true);
    detachGestureFallback();
  });
  audio.addEventListener('pause', () => updateUI(false));
  audio.addEventListener('error', markMissing);

  toggleBtn.addEventListener('click', () => {
    if (isMissing) {
      showToast('File musik belum ditambahkan. Simpan file MP3 di assets/audio/bgm.mp3');
      return;
    }

    if (audio.paused) {
      localStorage.setItem('bgmMuted', 'false');
      tryPlay(false);
    } else {
      localStorage.setItem('bgmMuted', 'true');
      detachGestureFallback();
      audio.pause();
      showToast('Musik latar dijeda');
    }
  });

  // Coba langsung putar saat halaman dimuat; jika diblokir browser,
  // putar otomatis pada klik/tap/tombol pertama pengunjung di halaman.
  updateUI(!audio.paused);
  if (localStorage.getItem('bgmMuted') !== 'true') {
    tryPlay(true);
  }

  // Jika file audio ternyata belum ada di server (404), tandai secara halus.
  if (canProbe) {
    fetch(src, { method: 'HEAD', cache: 'no-store' })
      .then(res => {
        if (!res.ok) markMissing();
      })
      .catch(() => {});
  }
}

/* =========================================================
   12. Tombol Kembali ke Atas
   ========================================================= */
function initBackToTop() {
  const topBtn = document.getElementById('back-to-top-btn');
  if (!topBtn) return;

  topBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* =========================================================
   Bantuan Notifikasi Toast
   ========================================================= */
function showToast(message, type = 'normal') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const typeClass = type === 'success' ? 'toast-success' : (type === 'error' ? 'toast-error' : '');
  const icon = type === 'success' ? '✓' : (type === 'error' ? '✕' : 'ℹ');
  toast.className = `toast ${typeClass}`.trim();
  toast.innerHTML = `
    <span>${icon}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}
