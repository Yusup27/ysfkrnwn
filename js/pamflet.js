/**
 * Pamflet Personal Branding — Yusup Kurniawan
 * 1. Format Switcher (A4 Poster vs Social 4:5)
 * 2. Self-Contained ISO/IEC 18004 QR Code SVG Generator (Version 3-L)
 */
(() => {
  'use strict';

  const PORTFOLIO_URL = 'https://yusup27.github.io/portofolio-ucup/';
  const PNG_ASSETS = {
    a4: {
      href: 'assets/pamflet/pamflet-branding-yusup-kurniawan-poster.png',
      download: 'Pamflet-Branding-Yusup-Kurniawan-Poster.png'
    },
    social: {
      href: 'assets/pamflet/pamflet-branding-yusup-kurniawan-ig-feed.png',
      download: 'Pamflet-Branding-Yusup-Kurniawan-IG-Feed.png'
    }
  };

  // 1. Format Switcher & URL Query Support (?format=social&export=1)
  const formatButtons = document.querySelectorAll('[data-set-format]');
  const downloadPngLink = document.getElementById('download-png-link');

  const setPamfletFormat = (fmt) => {
    const mode = fmt === 'social' ? 'social' : 'a4';
    document.body.setAttribute('data-format', mode);

    formatButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.setFormat === mode);
    });

    if (downloadPngLink) {
      downloadPngLink.href = PNG_ASSETS[mode].href;
      downloadPngLink.download = PNG_ASSETS[mode].download;
    }
  };

  formatButtons.forEach((btn) => {
    btn.addEventListener('click', () => setPamfletFormat(btn.dataset.setFormat));
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get('format')) {
    setPamfletFormat(params.get('format'));
  }
  if (params.get('export') === '1') {
    document.body.classList.add('export-clean');
  }

  // 2. Offline ISO/IEC 18004 QR Code SVG Renderer (Version 3-L, Byte Mode)
  const renderPortfolioQR = (url, containerId) => {
    const qrContainer = document.getElementById(containerId);
    if (!qrContainer) return;

    const size = 29;
    const totalDataBytes = 55;
    const ecBytesCount = 15;

    const bits = [];
    const pushBits = (target, val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        target.push((val >> i) & 1);
      }
    };

    pushBits(bits, 0b0100, 4);
    pushBits(bits, url.length, 8);
    for (let i = 0; i < url.length; i++) {
      pushBits(bits, url.charCodeAt(i), 8);
    }
    pushBits(bits, 0, 4);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }

    const padBytes = [0xec, 0x11];
    for (let idx = 0; data.length < totalDataBytes; idx++) {
      data.push(padBytes[idx % 2]);
    }

    // GF(256) Reed-Solomon Error Correction (Primitive Polynomial 0x11d)
    const exp = new Uint8Array(512);
    const log = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      exp[i] = x;
      log[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

    let gen = [1];
    for (let i = 0; i < ecBytesCount; i++) {
      const next = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], exp[i]);
      }
      gen = next;
    }

    const ec = new Array(ecBytesCount).fill(0);
    for (const byte of data) {
      const factor = byte ^ ec[0];
      ec.shift();
      ec.push(0);
      for (let j = 0; j < ecBytesCount; j++) {
        ec[j] ^= gfMul(gen[j + 1], factor);
      }
    }

    const fullBits = [];
    for (const cw of data.concat(ec)) {
      pushBits(fullBits, cw, 8);
    }
    for (let i = 0; i < 7; i++) fullBits.push(0); // Version 3 remainder bits

    const grid = Array.from({ length: size }, () => new Array(size).fill(0));
    const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

    const setModule = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        grid[r][c] = val ? 1 : 0;
        reserved[r][c] = true;
      }
    };

    const placeFinder = (top, left) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setModule(top + r, left + c, inOuter && (onBorder || inCore) ? 1 : 0);
        }
      }
    };

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Version 3 Alignment Pattern at (22, 22)
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        setModule(22 + r, 22 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1 ? 1 : 0);
      }
    }

    // Timing Patterns
    for (let i = 8; i < size - 8; i++) {
      if (!reserved[6][i]) setModule(6, i, i % 2 === 0 ? 1 : 0);
      if (!reserved[i][6]) setModule(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Dark Module & Format Information Reservations
    setModule(size - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = true;
      if (i < 7) reserved[size - 1 - i][8] = true;
    }

    // Zigzag Bit Placement with Mask 0: (r + c) % 2 === 0
    let bitPtr = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!reserved[r][c]) {
            const rawBit = bitPtr < fullBits.length ? fullBits[bitPtr++] : 0;
            grid[r][c] = (r + c) % 2 === 0 ? rawBit ^ 1 : rawBit;
          }
        }
      }
      upward = !upward;
    }

    // Format Info for Level L (01) + Mask 0 (000) => 0x77c4
    const formatBits = 0x77c4;
    const getFormatBit = (idx) => (formatBits >> idx) & 1;
    const topLeftCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];

    for (let i = 0; i < 15; i++) {
      const [r, c] = topLeftCoords[i];
      grid[r][c] = getFormatBit(14 - i);
    }
    for (let i = 0; i < 7; i++) {
      grid[size - 1 - i][8] = getFormatBit(14 - i);
    }
    for (let i = 0; i < 8; i++) {
      grid[8][size - 8 + i] = getFormatBit(7 - i);
    }

    // Render SVG Path
    const quiet = 3;
    const total = size + quiet * 2;
    let pathData = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) pathData += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }

    qrContainer.innerHTML =
      `<svg viewBox="0 0 ${total} ${total}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR Code Portofolio Yusup Kurniawan">` +
      `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
      `<path d="${pathData}" fill="#090917"/>` +
      `</svg>`;
  };

  renderPortfolioQR(PORTFOLIO_URL, 'portfolio-qr');
})();
