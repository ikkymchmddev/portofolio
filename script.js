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
  renderProjects();
  initProjectModals();
  initContactForm();
  initCopyEmail();
  initDocumentCards();
  initTimelineDocumentation();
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
   7. Data & Renderer Dinamis Kartu Proyek + Modal Preview
   Untuk menambah proyek baru, cukup tambahkan 1 objek ke array PROJECTS.
   ========================================================= */
const PROJECTS = [
  {
    id: 'ikkytoken',
    title: 'IkkyToken dApp: Smart Contracts & Web3',
    category: 'BLOCKCHAIN & WEB3',
    description: 'Aplikasi terdesentralisasi (dApp) yang mengintegrasikan Solidity Smart Contracts dengan antarmuka web modern menggunakan Hardhat dan React.js.',
    previewImage: 'assets/projects/ikkytoken.jpg',
    liveUrl: 'https://ikky-token-d-app.vercel.app',
    repoUrl: 'https://github.com/ikkymchmddev/IkkyToken-DApp',
    tech: ['Solidity', 'Hardhat', 'React.js'],
    modalTech: ['Solidity', 'Hardhat', 'React.js', 'Ethers.js', 'Web3.js'],
    highlights: [
      'Penyusunan dan pengujian smart contract berbasis Solidity menggunakan framework Hardhat',
      'Integrasi dompet Web3 (MetaMask) untuk otorisasi dan penandatanganan transaksi on-chain',
      'Antarmuka pengguna interaktif dan responsif berbasis React.js dengan visualisasi data real-time',
      'Pengujian fungsionalitas dan keamanan smart contracts sebelum deployment ke jaringan uji (testnet)'
    ]
  },
  {
    id: 'lspsertify',
    title: 'LSP Sertify: Sistem Manajemen Sertifikasi',
    category: 'SYSTEM INFORMATION',
    description: 'Sistem informasi untuk pengelolaan dan pengolahan data uji kompetensi serta sertifikasi profesi secara terstruktur dan efisien.',
    previewImage: 'assets/projects/lsp-sertify.jpg',
    liveUrl: 'https://lsp-sertify.vercel.app',
    repoUrl: 'https://github.com/ikkymchmddev/lsp_sertify',
    tech: ['PHP', 'MySQL', 'JavaScript', 'Bootstrap'],
    highlights: [
      'Digitalisasi alur registrasi asesi, penugasan asesor, dan penjadwalan uji kompetensi profesi',
      'Struktur database MySQL terorganisir untuk pengolahan nilai dan riwayat sertifikasi secara cepat',
      'Antarmuka dashboard informatif dan mudah digunakan dengan Bootstrap dan JavaScript',
      'Manajemen hak akses berbasis peran (Admin, Asesor, Asesi) demi akurasi dan keamanan data'
    ]
  },
  {
    id: 'aiinvoice',
    title: 'AI Invoice & Kwitansi Generator',
    category: 'AI & WEB APP',
    description: 'Aplikasi web full-stack ringan untuk membuat Invoice & Kwitansi format A4 dari deskripsi bahasa Indonesia menggunakan Gemini AI, lengkap dengan ekspor PDF, Excel, dan CSV.',
    previewImage: 'assets/projects/ai-invoice.jpg',
    liveUrl: 'https://ai-invoice-kwitansi-generator.vercel.app/',
    repoUrl: 'https://github.com/ikkymchmddev/ai-invoice-kwitansi-generator',
    tech: ['React', 'Gemini API', 'Tailwind CSS', 'jsPDF'],
    modalTech: ['React', 'Vite', 'Tailwind CSS', 'Gemini API', 'jsPDF', 'SheetJS'],
    highlights: [
      'AI parsing bahasa natural via Vercel Serverless Function (/api/generate-invoice) dengan output JSON terstruktur',
      'Fallback mode demo otomatis dengan parser lokal jika berjalan tanpa GEMINI_API_KEY',
      'Mendukung pengaturan diskon, DP, pajak, metode pembayaran, dan catatan transaksi',
      'Ekspor instan ke dokumen PDF A4 (jsPDF), spreadsheet Excel (.xlsx), dan CSV (SheetJS)'
    ]
  },
  {
    id: 'menukita',
    title: 'MenuKita QR: Menu Digital & Bio-Link UMKM',
    category: 'WEB APP & SAAS',
    description: 'Aplikasi web multi-user untuk pemilik UMKM login, mengelola banyak toko/cabang, mengunggah foto produk ke cloud, menerima pesanan via WhatsApp, serta mencetak QR Code link pendek.',
    previewImage: 'assets/projects/menukita.jpg',
    liveUrl: 'https://generator-menu-digital-qr-dan-bio-l.vercel.app/',
    repoUrl: 'https://github.com/ikkymchmddev/Generator-Menu-Digital-QR-dan-Bio-Link-UMKM',
    tech: ['React', 'Vite', 'Supabase', 'QR Code'],
    modalTech: ['React', 'Vite', 'Tailwind CSS', 'Supabase', 'QR Code'],
    highlights: [
      'Autentikasi email/password dan multi-toko berbasis Supabase dengan Row Level Security (RLS)',
      'Katalog publik tanpa perlu login saat pelanggan memindai QR Code atau membuka link toko',
      'Kompresi dan penyimpanan logo serta foto produk otomatis ke Supabase Storage',
      'Pembuatan QR Code instan dan alur pemesanan terintegrasi langsung ke WhatsApp'
    ]
  },
  {
    id: 'camscanner',
    title: 'Web CamScanner: Document Scanner & PDF Builder',
    category: 'WEB UTILITY',
    description: 'Pemindai dokumen 100% client-side langsung di browser tanpa backend sehingga privasi terjaga, lengkap dengan koreksi perspektif 4 titik, filter scan, OCR opsional, dan ekspor PDF multi-halaman.',
    previewImage: 'assets/projects/camscanner.jpg',
    liveUrl: 'https://scannerby-ikkymchmd.vercel.app/',
    repoUrl: 'https://github.com/ikkymchmddev/Web-CamScanner-Document-Scanner-dan-PDF-Builder',
    tech: ['React', 'Canvas API', 'jsPDF', 'Tesseract.js'],
    modalTech: ['React', 'Vite', 'Tailwind CSS', 'Canvas API', 'jsPDF', 'Tesseract.js'],
    highlights: [
      'Input gambar fleksibel lewat drag-and-drop, file upload, maupun kamera HP (capture environment)',
      'Editor crop perspektif 4 titik dengan loupe kaca pembesar presisi dan deteksi tepi otomatis',
      'Filter peningkatan kualitas dokumen serta fitur OCR opsional berbasis Tesseract.js',
      'Penyusunan dan ekspor PDF multi-halaman instan menggunakan jsPDF langsung di perangkat pengguna'
    ]
  },
  {
    id: 'wlp',
    title: 'Lestari Pekalongan (WLP): 1 Desa 1 Bank Sampah',
    category: 'FULL-STACK WEB',
    description: 'Platform edukasi pilah sampah, pelacakan donasi, direktori Bank Sampah desa, dan e-commerce produk daur ulang Kabupaten Pekalongan berbasis Next.js 16 & Supabase.',
    previewImage: 'assets/projects/lestari-wlp.jpg',
    liveUrl: 'https://website-lestari-pekalongan.vercel.app/',
    repoUrl: 'https://github.com/ikkymchmddev/Website-Lestari-Pekalongan',
    tech: ['Next.js 16', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    modalTech: ['Next.js 16', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS', 'Zod'],
    highlights: [
      'Arsitektur cloud-native Next.js 16 (App Router) + TypeScript + Tailwind CSS v4',
      'Database Supabase PostgreSQL (9 tabel inti, view agregasi, dan Row Level Security)',
      'Autentikasi & RBAC 3 peran (warga, pkk_desa, admin_kabupaten) dengan @supabase/ssr',
      'Manajemen media di Supabase Storage untuk edukasi, katalog produk, dan bukti donasi'
    ]
  }
];

function getProjectCategoryIcon(category = '') {
  const key = category.toUpperCase();
  if (key.includes('BLOCKCHAIN') || key.includes('WEB3')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg>';
  }
  if (key.includes('AI')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"></path></svg>';
  }
  if (key.includes('UTILITY') || key.includes('TOOL')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="8" y1="14" x2="16" y2="14"></line></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>';
}

function getDisplayHost(url, fallback) {
  if (!url) return fallback || 'preview';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return fallback || 'preview';
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPreviewViewport(project, isLazy = true) {
  const hasImg = Boolean(project.previewImage && String(project.previewImage).trim());
  const fallbackClass = hasImg ? '' : 'is-fallback';
  const safeTitle = escapeHtml(project.title);
  const safeCategory = escapeHtml(project.category);
  const safeImg = hasImg ? escapeHtml(project.previewImage) : '';

  return `
    <div class="project-preview-viewport ${fallbackClass}">
      ${hasImg ? `<img src="${safeImg}" alt="Preview ${safeTitle}" class="project-preview-img"${isLazy ? ' loading="lazy"' : ''} />` : ''}
      <div class="project-preview-fallback" aria-hidden="${hasImg ? 'true' : 'false'}">
        ${getProjectCategoryIcon(project.category)}
        <span class="project-preview-fallback-title">${safeTitle}</span>
        <span class="project-preview-fallback-cat">${safeCategory}</span>
      </div>
    </div>
  `;
}

function bindPreviewImageFallbacks(root) {
  if (!root) return;
  root.querySelectorAll('.project-preview-img').forEach(img => {
    const viewport = img.closest('.project-preview-viewport');
    const fallbackEl = viewport ? viewport.querySelector('.project-preview-fallback') : null;
    const activateFallback = () => {
      if (viewport) viewport.classList.add('is-fallback');
      if (fallbackEl) fallbackEl.setAttribute('aria-hidden', 'false');
    };
    img.addEventListener('error', activateFallback);
    if (img.complete && img.naturalWidth === 0) activateFallback();
  });
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const githubIcon = '<svg viewBox="0 0 24 24" fill="currentColor" class="sm-icon"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>';

  grid.innerHTML = PROJECTS.map(project => {
    const safeId = escapeHtml(project.id);
    const safeTitle = escapeHtml(project.title);
    const safeCat = escapeHtml(project.category);
    const safeDesc = escapeHtml(project.description);
    const safeRepo = escapeHtml(project.repoUrl || 'https://github.com/ikkymchmddev');
    const hostLabel = escapeHtml(getDisplayHost(project.liveUrl, project.category.toLowerCase()));
    const browserBar = `
      <div class="project-browser-bar" aria-hidden="true">
        <span class="browser-dots"><span></span><span></span><span></span></span>
        <span class="browser-url">${hostLabel}</span>
      </div>
    `;
    const previewInner = `${browserBar}${buildPreviewViewport(project, true)}`;
    const previewWrapper = project.liveUrl
      ? `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="project-preview-frame" title="Buka Live Demo: ${safeTitle}">${previewInner}</a>`
      : `<div class="project-preview-frame">${previewInner}</div>`;

    return `
      <article class="project-card glass-panel" id="project-${safeId}">
        ${previewWrapper}
        <div class="project-body">
          <span class="project-badge">${safeCat}</span>
          <h3 class="project-title">${safeTitle}</h3>
          <p class="project-description">${safeDesc}</p>
          <div class="project-tags">
            ${(project.tech || []).map(t => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="project-links">
            <a href="${safeRepo}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">
              ${githubIcon}
              <span>Lihat Kode</span>
            </a>
            <button type="button" class="btn btn-sm btn-primary project-details-btn" data-project="${safeId}">
              <span>Detail Lengkap</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  bindPreviewImageFallbacks(grid);
}

function initProjectModals() {
  const modalBackdrop = document.getElementById('project-modal');
  const modalContent = document.getElementById('modal-content-body');
  const closeBtn = document.getElementById('modal-close-btn');
  const grid = document.getElementById('projects-grid');

  if (!modalBackdrop || !modalContent) return;

  const openProjectModal = (projectId) => {
    const data = PROJECTS.find(p => p.id === projectId);
    if (!data) return;

    const hasLive = Boolean(data.liveUrl && String(data.liveUrl).trim());
    const safeTitle = escapeHtml(data.title);
    const safeCat = escapeHtml(data.category);
    const safeDesc = escapeHtml(data.description);
    const safeRepo = escapeHtml(data.repoUrl || 'https://github.com/ikkymchmddev');
    const safeLive = hasLive ? escapeHtml(data.liveUrl) : '';
    const techList = data.modalTech || data.tech || [];
    const hostLabel = escapeHtml(getDisplayHost(data.liveUrl, data.category.toLowerCase()));

    modalContent.innerHTML = `
      ${hasLive ? `
      <div class="modal-tabs" role="tablist" aria-label="Mode pratinjau proyek">
        <button type="button" class="modal-tab-btn active" role="tab" aria-selected="true" data-modal-tab="overview">Preview &amp; Detail</button>
        <button type="button" class="modal-tab-btn" role="tab" aria-selected="false" data-modal-tab="live">Live Preview</button>
      </div>` : ''}

      <div class="modal-overview-panel${hasLive ? '' : ' no-tabs'}" id="modal-overview-panel">
        <div class="modal-preview-box">
          <div class="project-browser-bar" aria-hidden="true">
            <span class="browser-dots"><span></span><span></span><span></span></span>
            <span class="browser-url">${hostLabel}</span>
          </div>
          ${buildPreviewViewport(data, false)}
        </div>

        <span class="project-badge" style="margin-bottom: 12px; display: inline-block;">${safeCat}</span>
        <h3 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 12px; color: var(--text-primary);">${safeTitle}</h3>
        <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 18px;">${safeDesc}</p>

        <h4 style="font-size: 0.98rem; font-weight: 700; color: var(--text-primary); margin-bottom: 10px;">Sorotan Arsitektur &amp; Fitur Utama:</h4>
        <ul style="list-style: disc; margin-left: 20px; color: var(--text-secondary); margin-bottom: 20px; line-height: 1.6; font-size: 0.92rem;">
          ${(data.highlights || []).map(h => `<li style="margin-bottom: 6px;">${escapeHtml(h)}</li>`).join('')}
        </ul>

        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px;">
          ${techList.map(t => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>

      ${hasLive ? `
      <div class="modal-live-panel" id="modal-live-panel">
        <div class="modal-iframe-wrap">
          <iframe class="modal-iframe" id="modal-live-iframe" title="Live Preview ${safeTitle}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
        </div>
        <div class="modal-iframe-note">
          <span>Jika pratinjau tidak tampil karena pembatasan embed situs tujuan, silakan buka langsung di tab baru.</span>
          <a href="${safeLive}" target="_blank" rel="noopener noreferrer">Buka di tab baru &nearr;</a>
        </div>
      </div>` : ''}

      <div style="display: flex; flex-wrap: wrap; gap: 12px;">
        <a href="${safeRepo}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
          <span>Lihat Repositori di GitHub</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
            <line x1="7" y1="17" x2="17" y2="7"></line>
            <polyline points="7 7 17 7 17 17"></polyline>
          </svg>
        </a>
        ${hasLive ? `
        <a href="${safeLive}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
          <span>Buka Live Demo</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
            <line x1="7" y1="17" x2="17" y2="7"></line>
            <polyline points="7 7 17 7 17 17"></polyline>
          </svg>
        </a>` : ''}
      </div>
    `;

    bindPreviewImageFallbacks(modalContent);

    if (hasLive) {
      const tabs = modalContent.querySelectorAll('.modal-tab-btn');
      const overviewPanel = modalContent.querySelector('#modal-overview-panel');
      const livePanel = modalContent.querySelector('#modal-live-panel');
      const iframe = modalContent.querySelector('#modal-live-iframe');

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.getAttribute('data-modal-tab');
          tabs.forEach(t => {
            const active = t === tab;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
          });
          if (target === 'live') {
            overviewPanel.classList.add('hidden');
            livePanel.classList.add('active');
            if (iframe && !iframe.src) iframe.src = data.liveUrl;
          } else {
            livePanel.classList.remove('active');
            overviewPanel.classList.remove('hidden');
          }
        });
      });
    }

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  // Delegasi klik supaya kartu baru hasil render dinamis otomatis aktif
  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.project-details-btn');
      if (!btn) return;
      openProjectModal(btn.getAttribute('data-project'));
    });
  }

  const closeModal = () => {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    const iframe = modalContent.querySelector('#modal-live-iframe');
    if (iframe) iframe.removeAttribute('src');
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
  const canProbe = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  const checkDocAvailability = async (src) => {
    try {
      const response = await fetch(src, { method: 'HEAD', cache: 'no-store' });
      return response.ok;
    } catch {
      return false;
    }
  };

  // Fallback untuk kartu di bagian Dokumen & Kredensial
  const docCards = document.querySelectorAll('.doc-card[data-doc-src]');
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

  // Fallback untuk tombol file tunggal (mis. SK Kepengurusan HIMATIKA)
  document.querySelectorAll('a[data-file-src]').forEach(link => {
    const src = link.getAttribute('data-file-src');
    if (!src) return;

    const statusEl = link.parentElement ? link.parentElement.querySelector('.doc-status') : null;
    const missingMsg = link.getAttribute('data-missing-msg') || 'Dokumen belum diunggah. Silakan minta salinan melalui ikkymchmd@gmail.com';

    const setLinkPending = (isPending) => {
      link.dataset.available = isPending ? 'false' : 'true';
      link.classList.toggle('is-pending', isPending);
      link.setAttribute('aria-disabled', String(isPending));
      if (statusEl) {
        statusEl.textContent = isPending ? 'Segera Hadir' : '';
        statusEl.classList.toggle('is-pending', isPending);
      }
    };

    if (canProbe) {
      checkDocAvailability(src).then(available => {
        setLinkPending(!available);
      });
    }

    link.addEventListener('click', async (e) => {
      if (!canProbe) return;

      if (link.dataset.available === 'false') {
        e.preventDefault();
        showToast(missingMsg);
        return;
      }

      if (link.dataset.available === undefined) {
        e.preventDefault();
        const available = await checkDocAvailability(src);
        setLinkPending(!available);

        if (!available) {
          showToast(missingMsg);
          return;
        }

        if (link.hasAttribute('download')) {
          const tempLink = document.createElement('a');
          tempLink.href = src;
          tempLink.download = link.getAttribute('download') || '';
          document.body.appendChild(tempLink);
          tempLink.click();
          tempLink.remove();
        } else {
          window.open(src, '_blank', 'noopener,noreferrer');
        }
      }
    });
  });
}

/* =========================================================
   11. Slot Dokumentasi Gambar Timeline + Lightbox Preview
   ========================================================= */
const TIMELINE_DOCUMENTATION = {
  magang: {
    documentationImage: 'assets/experience/magang-isso.jpg',
    documentationCaption: 'Dokumentasi magang di PT. Imfea Software Solusindo',
    documentationAlt: 'Foto dokumentasi magang di PT. Imfea Software Solusindo (ISSO)'
  },
  himatika: {
    documentationImage: 'assets/experience/himatika-2023-2024.jpg',
    documentationCaption: 'Dokumentasi kegiatan & kepemimpinan HIMATIKA 2023–2024',
    documentationAlt: 'Foto dokumentasi Wakil Ketua HIMATIKA 2023–2024'
  },
  itsnu: {
    documentationImage: 'assets/experience/wisuda-itsnu-2026.jpg',
    documentationCaption: 'Dokumentasi kelulusan S1 Informatika ITSNU Pekalongan',
    documentationAlt: 'Foto dokumentasi kelulusan S1 Informatika ITSNU Pekalongan'
  }
};

function initTimelineDocumentation() {
  const items = document.querySelectorAll('.timeline-item[data-timeline-id]');
  if (items.length === 0) return;

  const lightbox = document.getElementById('doc-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const canProbe = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  const openLightbox = (src, alt, caption) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || 'Dokumentasi';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lightboxImg) lightboxImg.src = '';
    document.body.style.overflow = '';
  };

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  items.forEach(item => {
    const id = item.getAttribute('data-timeline-id');
    const meta = item.querySelector('.timeline-meta');
    const data = TIMELINE_DOCUMENTATION[id];

    // Anti-placeholder: do not render anything if documentationImage is empty/null.
    if (!meta || !data || !data.documentationImage || !String(data.documentationImage).trim()) {
      return;
    }

    const src = String(data.documentationImage).trim();

    const mountDocCard = () => {
      if (meta.querySelector('.timeline-doc-card')) return;

      const figure = document.createElement('figure');
      figure.className = 'timeline-doc-card glass-panel';

      const mediaBtn = document.createElement('button');
      mediaBtn.type = 'button';
      mediaBtn.className = 'timeline-doc-media';
      mediaBtn.setAttribute('aria-label', `Perbesar foto: ${data.documentationAlt || data.documentationCaption || id}`);

      const img = document.createElement('img');
      img.className = 'timeline-doc-img';
      img.alt = data.documentationAlt || data.documentationCaption || 'Dokumentasi';

      const zoomHint = document.createElement('span');
      zoomHint.className = 'timeline-doc-zoom-hint';
      zoomHint.setAttribute('aria-hidden', 'true');
      zoomHint.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg><span>Perbesar</span>';

      mediaBtn.appendChild(img);
      mediaBtn.appendChild(zoomHint);
      figure.appendChild(mediaBtn);

      if (data.documentationCaption) {
        const figcaption = document.createElement('figcaption');
        figcaption.className = 'timeline-doc-caption';
        figcaption.textContent = data.documentationCaption;
        figcaption.title = data.documentationCaption;
        figure.appendChild(figcaption);
      }

      const removeDocCard = () => {
        figure.remove();
        meta.classList.remove('has-doc');
      };

      // Hide and remove entire card if image fails to load.
      img.addEventListener('error', removeDocCard);
      img.addEventListener('load', () => {
        if (img.naturalWidth === 0) {
          removeDocCard();
          return;
        }
        if (!figure.isConnected) {
          meta.appendChild(figure);
          meta.classList.add('has-doc');
        }
      });

      mediaBtn.addEventListener('click', () => {
        openLightbox(src, data.documentationAlt, data.documentationCaption);
      });

      // Only append after load succeeds so broken image boxes never appear.
      img.src = src;
    };

    if (canProbe) {
      fetch(src, { method: 'HEAD', cache: 'no-store' })
        .then(res => {
          if (res.ok) mountDocCard();
        })
        .catch(() => {});
    } else {
      mountDocCard();
    }
  });
}

/* =========================================================
   12. Pemutar Musik Latar (.mp3 Lokal + Smart Autoplay)
   ========================================================= */
function initBackgroundMusic() {
  const audio = document.getElementById('bgm-audio');
  const toggleBtn = document.getElementById('music-toggle-btn');
  if (!audio || !toggleBtn) return;

  const canProbe = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const src = audio.getAttribute('src') || 'assets/audio/bgm.mp3';

  audio.volume = 0.35;

  let isMissing = false;
  let gestureListenerAttached = false;
  const gestureEvents = ['click', 'pointerup', 'touchend', 'keydown'];

  const updateUI = (playing) => {
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute('aria-label', playing ? 'Nonaktifkan musik latar' : 'Nyalakan musik latar');
    toggleBtn.title = isMissing
      ? 'File assets/audio/bgm.mp3 belum ditambahkan'
      : (playing ? 'Klik untuk menonaktifkan musik latar' : 'Klik untuk menyalakan musik latar');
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
          if (!silent) showToast('Musik latar diaktifkan');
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
      showToast('Musik latar dinonaktifkan');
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
