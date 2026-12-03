/**
 * Sri Setyowati Memorial Moment - Application Script
 * Orchestrates navigation, Quranic reading, prayers, audio recitation,
 * digital tasbih counter, and Google Drive photo loading.
 */

(function () {
  'use strict';

  const DEFAULT_PHOTO_URL = 'https://drive.google.com/file/d/1YJL0Qbje9zAaoAqgo5dKPRGDCEJTclZR/view?usp=drive_link';

  // Application State
  const state = {
    activeMenu: 'beranda',
    activeSurahTab: '36', // Default Yasin
    activeShortSurahTab: '112', // Default Al-Ikhlas
    currentAudio: null,
    isPlaying: false,
    fontSizeMultiplier: 1.0,
    showLatin: true,
    showTrans: true,
    tasbihCount: 0,
    tasbihTarget: 33,
    drivePhotoUrl: localStorage.getItem('sri_memorial_photo_url') || DEFAULT_PHOTO_URL
  };

  // DOM Cache
  const dom = {
    navBtns: document.querySelectorAll('.nav-btn'),
    sections: document.querySelectorAll('.content-section'),
    fontSizeUpBtn: document.getElementById('btnFontSizeUp'),
    fontSizeDownBtn: document.getElementById('btnFontSizeDown'),
    toggleLatinCheck: document.getElementById('toggleLatin'),
    toggleTransCheck: document.getElementById('toggleTrans'),
    audioBar: document.getElementById('audioPlayerBar'),
    audioTitle: document.getElementById('audioTitle'),
    audioPlayBtn: document.getElementById('audioPlayBtn'),
    audioCloseBtn: document.getElementById('audioCloseBtn'),
    nativeAudio: new Audio(),
    
    // Photo elements
    photoImg: document.getElementById('almarhumahImg'),
    photoPlaceholder: document.getElementById('photoPlaceholder'),
    changePhotoBtn: document.getElementById('changePhotoBtn'),
    photoModal: document.getElementById('photoModal'),
    photoModalClose: document.getElementById('photoModalClose'),
    photoUrlInput: document.getElementById('photoUrlInput'),
    savePhotoBtn: document.getElementById('savePhotoBtn'),
    clearPhotoBtn: document.getElementById('clearPhotoBtn'),
    toast: document.getElementById('toastMsg'),

    // Containers
    surahContentContainer: document.getElementById('surahTabContent'),
    shortSurahContainer: document.getElementById('shortSurahTabContent'),
    ayatMustajabahContainer: document.getElementById('ayatMustajabahList'),
    shalawatContainer: document.getElementById('shalawatList'),
    zikirDoaContainer: document.getElementById('zikirDoaList'),

    // Tasbih
    tasbihDisplay: document.getElementById('tasbihDisplay'),
    tasbihTapBtn: document.getElementById('tasbihTapBtn'),
    tasbihResetBtn: document.getElementById('tasbihResetBtn'),
    tasbihTargetSelect: document.getElementById('tasbihTargetSelect'),
    tasbihModal: document.getElementById('tasbihModal'),
    tasbihOpenBtn: document.getElementById('openTasbihBtn'),
    tasbihCloseBtn: document.getElementById('tasbihModalClose')
  };

  // --------------------------------------------------------------------------
  // Utility: Show Toast
  // --------------------------------------------------------------------------
  function showToast(msg) {
    if (!dom.toast) return;
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    setTimeout(() => {
      dom.toast.classList.remove('show');
    }, 2800);
  }

  // --------------------------------------------------------------------------
  // Utility: Parse Google Drive URL to direct embeddable image
  // --------------------------------------------------------------------------
  function parseGoogleDriveUrl(url) {
    if (!url || typeof url !== 'string') return '';
    url = url.trim();

    // Check for Google Drive file ID
    let fileId = '';
    const match1 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const match2 = url.match(/id=([a-zA-Z0-9_-]+)/);
    const match3 = url.match(/open\?id=([a-zA-Z0-9_-]+)/);
    const match4 = url.match(/\/d\/([a-zA-Z0-9_-]+)/);

    if (match1 && match1[1]) {
      fileId = match1[1];
    } else if (match2 && match2[1]) {
      fileId = match2[1];
    } else if (match3 && match3[1]) {
      fileId = match3[1];
    } else if (match4 && match4[1]) {
      fileId = match4[1];
    }

    if (fileId) {
      // Direct high-res image link via Google CDN
      return `https://lh3.googleusercontent.com/d/${fileId}`;
    }
    return url;
  }

  function applyPhoto(url) {
    const directUrl = parseGoogleDriveUrl(url);
    if (directUrl && dom.photoImg && dom.photoPlaceholder) {
      dom.photoImg.src = directUrl;
      dom.photoImg.style.display = 'block';
      dom.photoPlaceholder.style.display = 'none';
      dom.photoImg.onerror = function () {
        // Fallback to alternative Google Drive host if blocked
        const fileIdMatch = directUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (fileIdMatch && fileIdMatch[1] && !this.dataset.triedFallback) {
          this.dataset.triedFallback = 'true';
          this.src = `https://drive.google.com/thumbnail?id=${fileIdMatch[1]}&sz=w1000`;
        } else {
          dom.photoImg.style.display = 'none';
          dom.photoPlaceholder.style.display = 'flex';
          showToast('Foto tidak dapat dimuat. Pastikan izin berbagi diset Publik (Anyone with link).');
        }
      };
    } else if (dom.photoImg && dom.photoPlaceholder) {
      dom.photoImg.style.display = 'none';
      dom.photoPlaceholder.style.display = 'flex';
    }
  }

  // --------------------------------------------------------------------------
  // Navigation Handling
  // --------------------------------------------------------------------------
  function setActiveSection(targetId) {
    state.activeMenu = targetId;

    // Update nav buttons
    dom.navBtns.forEach(btn => {
      const match = btn.getAttribute('data-target') === targetId;
      btn.classList.toggle('active', match);
    });

    // Update sections
    dom.sections.forEach(sec => {
      const match = sec.id === targetId;
      sec.classList.toggle('active', match);
    });

    if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  }

  dom.navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = btn.getAttribute('data-target');
      if (target) {
        setActiveSection(target);
      }
    });
  });

  // --------------------------------------------------------------------------
  // Reading Controls (Font Size, Latin/Translation toggles)
  // --------------------------------------------------------------------------
  function updateFontSizes() {
    const root = document.documentElement;
    root.style.setProperty('--arabic-size', `${Math.round(28 * state.fontSizeMultiplier)}px`);
    root.style.setProperty('--latin-size', `${Math.round(15 * state.fontSizeMultiplier)}px`);
    root.style.setProperty('--trans-size', `${Math.round(14 * state.fontSizeMultiplier)}px`);
  }

  if (dom.fontSizeUpBtn) {
    dom.fontSizeUpBtn.addEventListener('click', () => {
      if (state.fontSizeMultiplier < 1.6) {
        state.fontSizeMultiplier += 0.1;
        updateFontSizes();
        showToast(`Ukuran teks diperbesar (${Math.round(state.fontSizeMultiplier * 100)}%)`);
      }
    });
  }

  if (dom.fontSizeDownBtn) {
    dom.fontSizeDownBtn.addEventListener('click', () => {
      if (state.fontSizeMultiplier > 0.8) {
        state.fontSizeMultiplier -= 0.1;
        updateFontSizes();
        showToast(`Ukuran teks diperkecil (${Math.round(state.fontSizeMultiplier * 100)}%)`);
      }
    });
  }

  if (dom.toggleLatinCheck) {
    dom.toggleLatinCheck.addEventListener('change', (e) => {
      state.showLatin = e.target.checked;
      document.querySelectorAll('.latin-block, .verse-latin').forEach(el => {
        el.style.display = state.showLatin ? 'block' : 'none';
      });
    });
  }

  if (dom.toggleTransCheck) {
    dom.toggleTransCheck.addEventListener('change', (e) => {
      state.showTrans = e.target.checked;
      document.querySelectorAll('.trans-block, .verse-trans').forEach(el => {
        el.style.display = state.showTrans ? 'block' : 'none';
      });
    });
  }

  // --------------------------------------------------------------------------
  // Audio Player Handling
  // --------------------------------------------------------------------------
  function playAudio(url, title) {
    if (!url) return;
    if (dom.nativeAudio.src !== url) {
      dom.nativeAudio.src = url;
    }
    dom.nativeAudio.play().then(() => {
      state.isPlaying = true;
      if (dom.audioBar) dom.audioBar.classList.add('active');
      if (dom.audioTitle) dom.audioTitle.textContent = title || 'Murottal Al-Qur\'an';
      if (dom.audioPlayBtn) dom.audioPlayBtn.innerHTML = '❚❚';
    }).catch(err => {
      console.warn('Playback error:', err);
      showToast('Tidak dapat memutar audio saat ini');
    });
  }

  function toggleAudio() {
    if (state.isPlaying) {
      dom.nativeAudio.pause();
      state.isPlaying = false;
      if (dom.audioPlayBtn) dom.audioPlayBtn.innerHTML = '▶';
    } else {
      dom.nativeAudio.play();
      state.isPlaying = true;
      if (dom.audioPlayBtn) dom.audioPlayBtn.innerHTML = '❚❚';
    }
  }

  if (dom.audioPlayBtn) {
    dom.audioPlayBtn.addEventListener('click', toggleAudio);
  }

  if (dom.audioCloseBtn) {
    dom.audioCloseBtn.addEventListener('click', () => {
      dom.nativeAudio.pause();
      state.isPlaying = false;
      if (dom.audioBar) dom.audioBar.classList.remove('active');
    });
  }

  dom.nativeAudio.addEventListener('ended', () => {
    state.isPlaying = false;
    if (dom.audioPlayBtn) dom.audioPlayBtn.innerHTML = '▶';
  });

  // --------------------------------------------------------------------------
  // Render: 3. SURAT-SURAT PILIHAN
  // --------------------------------------------------------------------------
  function renderSurahPilihan(surahNum) {
    if (!window.SURAH_DATA || !dom.surahContentContainer) return;
    const surah = window.SURAH_DATA[surahNum];
    if (!surah) return;

    const prayers = window.PRAYERS_DATA || {};
    const keutamaanKeyMap = {
      '36': 'yasin',
      '18': 'alkahfi',
      '48': 'alfath',
      '55': 'alrahmaan',
      '56': 'alwaaqiah',
      '67': 'almulk'
    };

    const virtueData = prayers.keutamaan ? prayers.keutamaan[keutamaanKeyMap[surahNum]] : null;
    const audioUrl = surah.audioFull ? (surah.audioFull['05'] || surah.audioFull['01']) : '';

    let html = `
      <div class="surah-header-banner">
        <div class="surah-banner-name">Surat ${surah.namaLatin} (${surah.nama})</div>
        <div class="surah-banner-meta">${surah.arti} • ${surah.jumlahAyat} Ayat • Diturunkan di ${surah.tempatTurun}</div>
        ${audioUrl ? `
          <button class="control-btn" style="margin-top: 12px; background: rgba(255,255,255,0.9); border:none;" onclick="window.appPlayAudio('${audioUrl}', 'Surat ${surah.namaLatin}')">
            ▶ Putar Murottal Penuh (Syaikh Misyari Rasyid)
          </button>
        ` : ''}
      </div>
    `;

    // 1. Keutamaan & Hadits Section
    if (virtueData) {
      html += `
        <div class="card-box">
          <div class="card-box-header">
            <h3 class="card-box-title">Keutamaan Surat ${surah.namaLatin}</h3>
          </div>
          <div class="arabic-block" style="font-size: 24px; color: var(--color-primary);">${virtueData.arab}</div>
          <div class="trans-block" style="margin-bottom: 1rem; font-weight: 500;">${virtueData.terjemahan}</div>
      `;

      if (virtueData.sabda_hadits && virtueData.sabda_hadits.length > 0) {
        html += `
          <div style="margin-top: 1rem;">
            <h4 style="font-family: var(--font-menu); color: var(--color-primary-dark); margin-bottom: 8px;">Sabda & Hadits Nabi Muhammad SAW:</h4>
        `;
        virtueData.sabda_hadits.forEach(h => {
          html += `
            <div class="virtue-box">
              <strong style="font-size: 13px; color: var(--color-gold); display: block; margin-bottom: 4px;">${h.perawi}</strong>
              <p style="font-size: 14px; color: #4a5568;">${h.teks}</p>
            </div>
          `;
        });
        html += `</div>`;
      }

      if (virtueData.hadits_tambahan) {
        html += `
          <div class="virtue-box" style="margin-top: 1rem;">
            <div class="arabic-block" style="font-size: 20px;">${virtueData.hadits_tambahan.arab}</div>
            <p style="font-size: 14px; color: #4a5568;">${virtueData.hadits_tambahan.terjemahan}</p>
          </div>
        `;
      }

      html += `</div>`;
    }

    // 2. Bacaan Ayat
    const surahSectionMap = {
      '36': '3.1.2 Bacaan Surat Yā-Sīn',
      '18': '3.2.2 Bacaan Surat Al-Kahfi',
      '48': '3.3.2 Bacaan Surat Al-Fath',
      '55': '3.4.2 Bacaan Surat Ar-Rahmān',
      '56': '3.5.2 Bacaan Surat Al-Wāqi\'ah',
      '67': '3.6.2 Bacaan Surat Al-Mulk'
    };
    const bacaanTitle = surahSectionMap[surahNum] || `Bacaan Surat ${surah.namaLatin}`;

    html += `
      <div class="card-box-header" style="margin: 2rem 0 1rem; border-bottom: 2px solid var(--color-gold);">
        <h3 class="card-box-title">${bacaanTitle} (Ayat 1 - ${surah.jumlahAyat})</h3>
      </div>
    `;

    if (surahNum !== '1' && surahNum !== '9') {
      html += `
        <div class="bismillah-box">
          <div class="bismillah-arabic">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
          <div style="font-size: 13px; color: #718096; margin-top: 4px;">Dengan nama Allah Yang Maha Pengasih, Maha Penyayang</div>
        </div>
      `;
    }

    html += `<div class="verses-list">`;
    surah.ayat.forEach(ayat => {
      const latinDisplay = state.showLatin ? 'block' : 'none';
      const transDisplay = state.showTrans ? 'block' : 'none';

      html += `
        <div class="verse-item" id="verse-${surahNum}-${ayat.nomorAyat}">
          <div class="verse-top-row">
            <span class="verse-number-badge">${ayat.nomorAyat}</span>
            <div class="verse-actions">
              ${ayat.audio ? `
                <button class="icon-btn" title="Dengarkan ayat" onclick="window.appPlayAudio('${ayat.audio}', 'Surat ${surah.namaLatin} : Ayat ${ayat.nomorAyat}')">
                  ▶
                </button>
              ` : ''}
              <button class="icon-btn" title="Salin teks" onclick="window.appCopyText('${surah.namaLatin} : ${ayat.nomorAyat}\\n\\n${ayat.teksArab}\\n\\n${ayat.teksLatin}\\n\\n${ayat.teksIndonesia.replace(/'/g, "\\'")}')">
                📋
              </button>
            </div>
          </div>
          <div class="arabic-block">${ayat.teksArab}</div>
          <div class="latin-block verse-latin" style="display: ${latinDisplay};">${ayat.teksLatin}</div>
          <div class="trans-block verse-trans" style="display: ${transDisplay};">${ayat.teksIndonesia}</div>
        </div>
      `;
    });
    html += `</div>`;

    // 3. Doa Setelah Membaca Yaasiin (Khusus Yasin)
    if (surahNum === '36' && prayers.doa_yasin) {
      const doa = prayers.doa_yasin;
      html += `
        <div class="card-box" style="margin-top: 2.5rem; border-top: 4px solid var(--color-gold);">
          <div class="card-box-header">
            <h3 class="card-box-title">${doa.judul}</h3>
            <button class="control-btn" onclick="window.appCopyText('${doa.judul}\\n\\n${doa.arab}\\n\\n${doa.latin}\\n\\n${doa.terjemahan.replace(/'/g, "\\'")}')">
              📋 Salin Doa
            </button>
          </div>
          <div class="arabic-block" style="font-size: 24px; line-height: 2.3;">${doa.arab}</div>
          <div class="latin-block">${doa.latin}</div>
          <div class="trans-block">${doa.terjemahan}</div>
        </div>
      `;
    }

    dom.surahContentContainer.innerHTML = html;
  }

  // Handle Subtabs in SURAT-SURAT PILIHAN
  const surahSubtabs = document.querySelectorAll('.surah-subtab');
  surahSubtabs.forEach(tab => {
    tab.addEventListener('click', () => {
      surahSubtabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const num = tab.getAttribute('data-surah');
      state.activeSurahTab = num;
      renderSurahPilihan(num);
    });
  });

  // --------------------------------------------------------------------------
  // Render: 7. SURAT-SURAT PENDEK
  // --------------------------------------------------------------------------
  function renderShortSurah(surahNum) {
    if (!window.SURAH_DATA || !dom.shortSurahContainer) return;
    const surah = window.SURAH_DATA[surahNum];
    if (!surah) return;

    const shortSurahSectionMap = {
      '112': '7.1 Surat Al-Ikhlas',
      '113': '7.2 Surat Al-Falaq',
      '114': '7.3 Surat An-Nas',
      '94': '7.4 Surat Al-Insyirah',
      '97': '7.5 Surat Al-Qadr'
    };
    const sectionTitle = shortSurahSectionMap[surahNum] || `Surat ${surah.namaLatin}`;
    const audioUrl = surah.audioFull ? (surah.audioFull['05'] || surah.audioFull['01']) : '';

    let html = `
      <div class="surah-header-banner" style="padding: 1.25rem;">
        <div class="surah-banner-name" style="font-size: 28px;">${sectionTitle} (${surah.nama})</div>
        <div class="surah-banner-meta">${surah.arti} • ${surah.jumlahAyat} Ayat</div>
        ${audioUrl ? `
          <button class="control-btn" style="margin-top: 10px; background: rgba(255,255,255,0.9); border:none;" onclick="window.appPlayAudio('${audioUrl}', '${sectionTitle}')">
            ▶ Putar Audio
          </button>
        ` : ''}
      </div>

      <div class="bismillah-box">
        <div class="bismillah-arabic">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
      </div>
      <div class="verses-list">
    `;

    surah.ayat.forEach(ayat => {
      const latinDisplay = state.showLatin ? 'block' : 'none';
      const transDisplay = state.showTrans ? 'block' : 'none';

      html += `
        <div class="verse-item">
          <div class="verse-top-row">
            <span class="verse-number-badge">${ayat.nomorAyat}</span>
            <div class="verse-actions">
              ${ayat.audio ? `
                <button class="icon-btn" title="Dengarkan ayat" onclick="window.appPlayAudio('${ayat.audio}', 'Surat ${surah.namaLatin} : Ayat ${ayat.nomorAyat}')">
                  ▶
                </button>
              ` : ''}
              <button class="icon-btn" title="Salin teks" onclick="window.appCopyText('${surah.namaLatin} : ${ayat.nomorAyat}\\n\\n${ayat.teksArab}\\n\\n${ayat.teksLatin}\\n\\n${ayat.teksIndonesia.replace(/'/g, "\\'")}')">
                📋
              </button>
            </div>
          </div>
          <div class="arabic-block">${ayat.teksArab}</div>
          <div class="latin-block verse-latin" style="display: ${latinDisplay};">${ayat.teksLatin}</div>
          <div class="trans-block verse-trans" style="display: ${transDisplay};">${ayat.teksIndonesia}</div>
        </div>
      `;
    });
    html += `</div>`;

    dom.shortSurahContainer.innerHTML = html;
  }

  const shortSurahSubtabs = document.querySelectorAll('.short-surah-subtab');
  shortSurahSubtabs.forEach(tab => {
    tab.addEventListener('click', () => {
      shortSurahSubtabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const num = tab.getAttribute('data-surah');
      state.activeShortSurahTab = num;
      renderShortSurah(num);
    });
  });

  // --------------------------------------------------------------------------
  // Render: 4. AYAT MUSTAJABAH
  // --------------------------------------------------------------------------
  function renderAyatMustajabah() {
    if (!window.PRAYERS_DATA || !dom.ayatMustajabahContainer) return;
    const items = window.PRAYERS_DATA.ayat_mustajabah;
    let html = '';

    for (let key in items) {
      const it = items[key];
      html += `
        <div class="card-box">
          <div class="card-box-header">
            <h3 class="card-box-title">${it.nama}</h3>
            <button class="control-btn" onclick="window.appCopyText('${it.nama}\\n\\n${it.arab}\\n\\n${it.latin}\\n\\n${it.terjemahan.replace(/'/g, "\\'")}')">
              📋 Salin
            </button>
          </div>
          <div class="arabic-block">${it.arab}</div>
          <div class="latin-block">${it.latin}</div>
          <div class="trans-block">${it.terjemahan}</div>
        </div>
      `;
    }
    dom.ayatMustajabahContainer.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // Render: 5. SHALAWAT
  // --------------------------------------------------------------------------
  function renderShalawat() {
    if (!window.PRAYERS_DATA || !dom.shalawatContainer) return;
    const items = window.PRAYERS_DATA.shalawat;
    let html = '';

    for (let key in items) {
      const it = items[key];
      html += `
        <div class="card-box">
          <div class="card-box-header">
            <h3 class="card-box-title">${it.nama}</h3>
            <div style="display: flex; gap: 8px;">
              <button class="control-btn" onclick="window.appOpenTasbih('${it.nama}', 33)">
                📿 Dzikir 33x
              </button>
              <button class="control-btn" onclick="window.appCopyText('${it.nama}\\n\\n${it.arab}\\n\\n${it.latin}\\n\\n${it.terjemahan.replace(/'/g, "\\'")}')">
                📋 Salin
              </button>
            </div>
          </div>
          <div class="arabic-block">${it.arab}</div>
          <div class="latin-block">${it.latin}</div>
          <div class="trans-block">${it.terjemahan}</div>
        </div>
      `;
    }
    dom.shalawatContainer.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // Render: 6. ZIKIR & DO’A
  // --------------------------------------------------------------------------
  function renderZikirDoa() {
    if (!window.PRAYERS_DATA || !dom.zikirDoaContainer) return;
    const items = window.PRAYERS_DATA.zikir_doa;
    let html = '';

    // 1. Tahlil
    if (items.tahlil) {
      const t = items.tahlil;
      html += `
        <div class="card-box" style="border-top: 4px solid var(--color-primary);">
          <div class="card-box-header">
            <div>
              <h3 class="card-box-title">${t.nama}</h3>
              <p style="font-size: 13px; color: #718096; margin-top: 2px;">${t.deskripsi}</p>
            </div>
            <button class="control-btn" onclick="window.appOpenTasbih('Tahlil: Lā ilāha illallāh', 100)">
              📿 Buka Tasbih Tahlil (100x)
            </button>
          </div>
          <div class="tahlil-steps" style="display: flex; flex-direction: column; gap: 16px; margin-top: 1rem;">
      `;
      t.butir.forEach((step, idx) => {
        html += `
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span class="family-card-header badge" style="font-size: 12px; padding: 2px 8px;">Langkah ${idx + 1}</span>
            </div>
            <div class="arabic-block" style="font-size: 22px; line-height: 2;">${step.arab}</div>
            <div class="latin-block" style="font-size: 14px;">${step.latin}</div>
            <div class="trans-block" style="font-size: 13px;">${step.terjemahan}</div>
          </div>
        `;
      });
      html += `</div></div>`;
    }

    // 2. Doa-doa lainnya
    for (let key in items) {
      if (key === 'tahlil') continue;
      const it = items[key];
      html += `
        <div class="card-box">
          <div class="card-box-header">
            <h3 class="card-box-title">${it.nama}</h3>
            <button class="control-btn" onclick="window.appCopyText('${it.nama}\\n\\n${it.arab}\\n\\n${it.latin}\\n\\n${it.terjemahan.replace(/'/g, "\\'")}')">
              📋 Salin Doa
            </button>
          </div>
          <div class="arabic-block" style="font-size: 24px; line-height: 2.2;">${it.arab}</div>
          <div class="latin-block">${it.latin}</div>
          <div class="trans-block">${it.terjemahan}</div>
        </div>
      `;
    }

    dom.zikirDoaContainer.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // Digital Tasbih Counter Logic
  // --------------------------------------------------------------------------
  function updateTasbihDisplay() {
    if (dom.tasbihDisplay) {
      dom.tasbihDisplay.textContent = state.tasbihCount;
    }
  }

  function tapTasbih() {
    state.tasbihCount++;
    updateTasbihDisplay();

    // Haptic feedback if available on mobile
    if (navigator.vibrate) {
      navigator.vibrate(40);
    }

    if (state.tasbihCount === state.tasbihTarget) {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      showToast(`Alhamdulillah! Telah mencapai target ${state.tasbihTarget} kali.`);
    }
  }

  function resetTasbih() {
    state.tasbihCount = 0;
    updateTasbihDisplay();
    showToast('Tasbih direset kembali ke 0');
  }

  if (dom.tasbihTapBtn) {
    dom.tasbihTapBtn.addEventListener('click', tapTasbih);
  }

  if (dom.tasbihResetBtn) {
    dom.tasbihResetBtn.addEventListener('click', resetTasbih);
  }

  if (dom.tasbihTargetSelect) {
    dom.tasbihTargetSelect.addEventListener('change', (e) => {
      state.tasbihTarget = parseInt(e.target.value, 10) || 33;
    });
  }

  if (dom.tasbihOpenBtn) {
    dom.tasbihOpenBtn.addEventListener('click', () => {
      if (dom.tasbihModal) dom.tasbihModal.classList.add('active');
    });
  }

  if (dom.tasbihCloseBtn) {
    dom.tasbihCloseBtn.addEventListener('click', () => {
      if (dom.tasbihModal) dom.tasbihModal.classList.remove('active');
    });
  }

  // --------------------------------------------------------------------------
  // Google Drive Photo Modal & Local Storage
  // --------------------------------------------------------------------------
  if (dom.changePhotoBtn) {
    dom.changePhotoBtn.addEventListener('click', () => {
      if (dom.photoModal) {
        dom.photoUrlInput.value = state.drivePhotoUrl;
        dom.photoModal.classList.add('active');
      }
    });
  }

  if (dom.photoModalClose) {
    dom.photoModalClose.addEventListener('click', () => {
      if (dom.photoModal) dom.photoModal.classList.remove('active');
    });
  }

  if (dom.savePhotoBtn) {
    dom.savePhotoBtn.addEventListener('click', () => {
      const url = dom.photoUrlInput.value.trim();
      state.drivePhotoUrl = url;
      localStorage.setItem('sri_memorial_photo_url', url);
      applyPhoto(url);
      if (dom.photoModal) dom.photoModal.classList.remove('active');
      showToast('Foto berhasil diperbarui');
    });
  }

  if (dom.clearPhotoBtn) {
    dom.clearPhotoBtn.addEventListener('click', () => {
      state.drivePhotoUrl = DEFAULT_PHOTO_URL;
      localStorage.removeItem('sri_memorial_photo_url');
      if (dom.photoUrlInput) dom.photoUrlInput.value = DEFAULT_PHOTO_URL;
      applyPhoto(DEFAULT_PHOTO_URL);
      if (dom.photoModal) dom.photoModal.classList.remove('active');
      showToast('Foto dikembalikan ke foto utama');
    });
  }

  // Close modals on overlay click
  [dom.photoModal, dom.tasbihModal].forEach(modal => {
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });
    }
  });

  // --------------------------------------------------------------------------
  // Global helpers exposed to window for inline HTML onclick handlers
  // --------------------------------------------------------------------------
  window.appPlayAudio = function (url, title) {
    playAudio(url, title);
  };

  window.appCopyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Teks berhasil disalin ke clipboard');
      }).catch(() => {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  };

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Teks berhasil disalin');
    } catch (e) {
      showToast('Gagal menyalin teks');
    }
    document.body.removeChild(ta);
  }

  window.appOpenTasbih = function (title, target) {
    if (target) {
      state.tasbihTarget = target;
      if (dom.tasbihTargetSelect) dom.tasbihTargetSelect.value = target;
    }
    state.tasbihCount = 0;
    updateTasbihDisplay();
    if (dom.tasbihModal) {
      const titleEl = dom.tasbihModal.querySelector('.modal-header h3');
      if (titleEl) titleEl.textContent = `Tasbih Digital: ${title}`;
      dom.tasbihModal.classList.add('active');
    }
  };

  // --------------------------------------------------------------------------
  // Initial Boot
  // --------------------------------------------------------------------------
  function init() {
    // 1. Initial photo
    applyPhoto(state.drivePhotoUrl);

    // 2. Initial renders
    renderSurahPilihan(state.activeSurahTab);
    renderShortSurah(state.activeShortSurahTab);
    renderAyatMustajabah();
    renderShalawat();
    renderZikirDoa();

    // 3. Set initial active section
    setActiveSection('beranda');
  }

  // Run when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
