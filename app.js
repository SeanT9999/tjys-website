(() => {
  'use strict';

  // =========================================================================
  // 1. Theme Toggle (Gallery Light <-> OLED Dark) + Hero iPhone Auto-Swap
  // =========================================================================
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const heroPhoneImg = document.getElementById('hero-phone-img');
  const STORAGE_THEME = 'tjys-site-theme';

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    if (heroPhoneImg) {
      heroPhoneImg.src = isDark
        ? './assets/screens/iphone-dark.png'
        : './assets/screens/iphone-home.png';
    }
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-label', isDark ? '切换为浅色模式' : '切换为深色模式');
    themeBtn.innerHTML = isDark
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"></path></svg>';
  }

  const savedTheme = (() => {
    try { return localStorage.getItem(STORAGE_THEME); } catch { return null; }
  })();
  const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(STORAGE_THEME, next); } catch { /* ignore */ }
    });
  }

  // =========================================================================
  // 2. Mobile Navigation Drawer (with Escape key & outside click dismissal)
  // =========================================================================
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', '打开导航菜单');
    };
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        menuBtn.focus();
      }
    });
  }

  // =========================================================================
  // 3. Signature Interactive Listening Capsule & Multi-Device Handoff
  // =========================================================================
  const capsule = document.getElementById('listening-capsule');
  if (capsule) {
    const TOTAL_SECONDS = 33 * 60 + 12; // 33:12 (西游记 第七回)
    let currentSec = 12 * 60 + 22; // 12:22
    let playing = false;
    let timerId = null;
    const SPEEDS = [1.0, 1.25, 1.5, 2.0];
    let speedIdx = 1;

    const playBtn = document.getElementById('cap-play');
    const playIcon = document.getElementById('cap-play-icon');
    const backBtn = document.getElementById('cap-back');
    const fwdBtn = document.getElementById('cap-fwd');
    const speedBtn = document.getElementById('cap-speed');
    const silenceBtn = document.getElementById('cap-skip-silence');
    const introBtn = document.getElementById('cap-intro');
    const scrubber = document.getElementById('cap-scrubber');
    const fillEl = document.getElementById('cap-fill');
    const elapsedEl = document.getElementById('cap-elapsed');
    const remainEl = document.getElementById('cap-remain');
    const deviceTagEl = document.getElementById('capsule-device-tag');
    const syncStatusEl = document.getElementById('stage-sync-status');

    const formatMMSS = (sec) => {
      const clamped = Math.max(0, Math.min(TOTAL_SECONDS, Math.floor(sec)));
      const m = Math.floor(clamped / 60);
      const s = clamped % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const renderTime = () => {
      const pct = (currentSec / TOTAL_SECONDS) * 100;
      if (fillEl) fillEl.style.width = `${pct.toFixed(2)}%`;
      if (elapsedEl) elapsedEl.textContent = formatMMSS(currentSec);
      if (remainEl) remainEl.textContent = `-${formatMMSS(TOTAL_SECONDS - currentSec)}`;
    };

    const setPlaying = (next) => {
      playing = next;
      capsule.classList.toggle('is-playing', playing);
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', String(playing));
        playBtn.setAttribute('aria-label', playing ? '暂停演示' : '播放演示');
      }
      if (playIcon) {
        playIcon.innerHTML = playing
          ? '<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>'
          : '<polygon points="6,4 20,12 6,20"></polygon>';
      }
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      if (playing) {
        timerId = setInterval(() => {
          const skipBoost = silenceBtn?.getAttribute('aria-pressed') === 'true' ? 1.08 : 1.0;
          currentSec += SPEEDS[speedIdx] * skipBoost;
          if (currentSec >= TOTAL_SECONDS) currentSec = 30;
          renderTime();
        }, 1000);
      }
    };

    renderTime();

    playBtn?.addEventListener('click', () => setPlaying(!playing));
    backBtn?.addEventListener('click', () => {
      currentSec = Math.max(0, currentSec - 15);
      renderTime();
    });
    fwdBtn?.addEventListener('click', () => {
      currentSec = Math.min(TOTAL_SECONDS, currentSec + 30);
      renderTime();
    });
    speedBtn?.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const val = SPEEDS[speedIdx];
      speedBtn.textContent = `${val.toFixed(val % 1 === 0 ? 1 : 2).replace(/0$/, '')}×`;
    });
    silenceBtn?.addEventListener('click', () => {
      const next = silenceBtn.getAttribute('aria-pressed') !== 'true';
      silenceBtn.setAttribute('aria-pressed', String(next));
      silenceBtn.textContent = next ? '跳空白' : '原音轨';
    });
    introBtn?.addEventListener('click', () => {
      const next = introBtn.getAttribute('aria-pressed') !== 'true';
      introBtn.setAttribute('aria-pressed', String(next));
      introBtn.textContent = next ? '头30s/尾20s' : '不跳片头尾';
    });
    scrubber?.addEventListener('click', (e) => {
      const rect = scrubber.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      currentSec = ratio * TOTAL_SECONDS;
      renderTime();
    });

    // Multi-device continuity switcher in Hero Stage
    const handoffBtns = document.querySelectorAll('.handoff-pill[data-handoff]');
    handoffBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-handoff') || 'Mac / Windows';
        handoffBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (deviceTagEl) deviceTagEl.textContent = target;
        if (syncStatusEl) {
          syncStatusEl.textContent = `已接力至 ${target} · 第七回 ${formatMMSS(currentSec)}`;
        }
      });
    });
  }

  // =========================================================================
  // 4. Interactive Silence-Skip Waveform Demo (Craft Bento)
  // =========================================================================
  const wfContainer = document.getElementById('waveform-bars');
  const wfDemo = document.getElementById('waveform-demo');
  const wfLabel = document.getElementById('wf-saving-label');
  if (wfContainer && wfDemo) {
    // Deterministic audiobook speech profile: speech bursts, natural short breaths, long dead-air gaps
    const PATTERN = [
      { h: 28, t: 'speech' }, { h: 42, t: 'speech' }, { h: 52, t: 'speech' }, { h: 36, t: 'speech' },
      { h: 46, t: 'speech' }, { h: 24, t: 'speech' }, { h: 12, t: 'breath' },
      { h: 34, t: 'speech' }, { h: 48, t: 'speech' }, { h: 40, t: 'speech' }, { h: 22, t: 'speech' },
      { h: 6, t: 'dead' }, { h: 5, t: 'dead' }, { h: 6, t: 'dead' }, { h: 5, t: 'dead' }, { h: 6, t: 'dead' },
      { h: 30, t: 'speech' }, { h: 50, t: 'speech' }, { h: 44, t: 'speech' }, { h: 36, t: 'speech' },
      { h: 11, t: 'breath' }, { h: 13, t: 'breath' },
      { h: 38, t: 'speech' }, { h: 54, t: 'speech' }, { h: 46, t: 'speech' }, { h: 32, t: 'speech' },
      { h: 26, t: 'speech' },
      { h: 5, t: 'dead' }, { h: 6, t: 'dead' }, { h: 5, t: 'dead' }, { h: 5, t: 'dead' }, { h: 6, t: 'dead' }, { h: 5, t: 'dead' },
      { h: 34, t: 'speech' }, { h: 46, t: 'speech' }, { h: 52, t: 'speech' }, { h: 38, t: 'speech' },
      { h: 12, t: 'breath' },
      { h: 40, t: 'speech' }, { h: 48, t: 'speech' }, { h: 30, t: 'speech' }, { h: 20, t: 'speech' },
      { h: 6, t: 'dead' }, { h: 5, t: 'dead' }, { h: 6, t: 'dead' }, { h: 5, t: 'dead' },
      { h: 36, t: 'speech' }, { h: 44, t: 'speech' }, { h: 32, t: 'speech' }
    ];

    wfContainer.innerHTML = PATTERN.map((bar) => {
      const cls = bar.t === 'speech' ? 'wf-bar' : `wf-bar wf-bar--${bar.t}`;
      return `<span class="${cls}" style="height:${bar.h}px"></span>`;
    }).join('');

    const wfBtns = wfDemo.querySelectorAll('.wf-mode-btn[data-wf]');
    wfBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const skipped = btn.dataset.wf === 'skipped';
        wfDemo.classList.toggle('is-skipped', skipped);
        wfBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (wfLabel) {
          wfLabel.textContent = skipped
            ? '本集节省 2 分 18 秒空白 · 保留自然换气'
            : '原始时长 33 分 12 秒 · 包含冗长静音段';
        }
      });
    });
  }

  // =========================================================================
  // 5. Listening Contribution Heatmap (DesignSystem.swift 5-level palette)
  // =========================================================================
  const hmEl = document.getElementById('listening-heatmap');
  if (hmEl) {
    // 22 columns x 5 rows = 110 cells with natural evening/commute cadence
    const LEVELS = [
      1,2,0,3,2, 2,3,1,2,4, 0,1,2,2,3, 3,2,4,3,2, 1,0,2,3,2,
      2,4,3,1,2, 3,2,2,4,3, 1,2,0,2,3, 4,3,2,3,4, 2,1,3,2,2,
      0,2,3,4,3, 2,3,2,1,3, 4,4,3,2,3, 1,2,3,2,1, 3,4,2,3,4,
      2,1,2,3,2, 3,3,4,2,3, 2,2,3,4,3, 4,3,2,3,4, 3,4,4,3,4,
      2,3,4,4,3, 3,4,3,4,4
    ];
    hmEl.innerHTML = LEVELS.map((lvl) => `<span class="hm-cell" data-level="${lvl}"></span>`).join('');
  }

  // =========================================================================
  // 6. All-Platform Real Device Gallery (with Arrow Key Navigation)
  // =========================================================================
  const DEVICES = {
    iphone: {
      eyebrow: 'iOS · iPhone',
      title: '浅色通透，夜间沉静',
      desc: '单手即可浏览继续收听大卡与古典名著书架；夜间模式贴合 OLED 纯黑背景，熄灯睡前收听柔和不刺眼。',
      bullets: [
        '完整支持锁屏、灵动岛、桌面小组件与 CarPlay 车载播控',
        '单集或整本离线缓存，地铁通勤与飞行模式顺畅续听',
        '内置局域网 Wi-Fi 传书与本地音频目录导入',
        '支持在手机端远程管理 Apple Watch 缓存与直连偏好'
      ],
      render: () => `
        <div class="real-phones-pair">
          <div class="real-phone-frame">
            <img src="./assets/screens/iphone-home.png" alt="iPhone 浅色模式实机截图：听见首页与继续收听《西游记》" width="840" height="1826" />
          </div>
          <div class="real-phone-frame real-phone-frame--secondary">
            <img src="./assets/screens/iphone-dark.png" alt="iPhone 深色模式实机截图：夜间沉浸式听见首页" width="840" height="1826" />
          </div>
        </div>`
    },
    ipad: {
      eyebrow: 'iPadOS · 大屏自适应',
      title: '宽广画布，一眼尽览书架',
      desc: '顶部采用 iPadOS 悬浮标签栏，横排展开多张继续收听大卡与古典封面书架，右上角实时呈现今日收听目标环。',
      bullets: [
        '支持 Split View 分屏与横竖屏动态列数自适应',
        '支持外接键盘空格播放/暂停与快捷跳转',
        '与 iPhone、Mac 实时通过 iCloud 汇合进度与书签',
        '大屏专辑详情与章节检索一屏展示，翻找长篇更从容'
      ],
      render: () => `
        <div class="real-ipad-frame">
          <img src="./assets/screens/ipad-home.png" alt="iPad Pro 实机截图：三列继续收听大卡、古典名著推荐与今日 24/30 分钟目标环" width="1280" height="1857" />
        </div>`
    },
    desktop: {
      eyebrow: 'macOS & Windows · 桌面端',
      title: '桌面专注，像系统自带的播客',
      desc: '左侧直达多台自建服务器与资料库，主舞台呈现精选推荐大卡、继续收听横轨与书架网格，底部独立播控胶囊零遮挡。',
      bullets: [
        'macOS 原生 SwiftUI 打造，Windows 提供绿色免安装 x64 解压版',
        '支持悬浮迷你置顶小窗、系统托盘驻留与全局媒体快捷键',
        'Windows 凭据经系统 DPAPI 硬件级加密，macOS 存放于系统钥匙串',
        '通过 WebDAV v1 AES-GCM 端到端加密同步，与手机和平板无缝接力'
      ],
      render: () => `
        <div class="real-desktop-frame">
          <div class="window-chrome" aria-hidden="true">
            <div class="window-dots"><span></span><span></span><span></span></div>
            <span class="window-title">听见有声 · 听见首页</span>
            <span style="width:42px;"></span>
          </div>
          <img src="./assets/screens/windows-home.png" alt="桌面端实机截图：左侧导航栏、精选推荐《西游记》《三国演义》与下方继续收听横轨" width="1280" height="800" />
        </div>`
    },
    detail: {
      eyebrow: 'ALBUM DETAIL · 长篇选集',
      title: '百回长篇，秒级定位每一回',
      desc: '专辑详情顶部一览简介、书架状态、单书片头片尾规则与书签数量；下方章节列表高亮当前收听进度，支持关键词筛选、正倒序与分段跳转。',
      bullets: [
        '针对数千集长篇有声书按页加载并本地缓存，翻页不卡顿',
        '每本书独立记忆跳过片头/片尾秒数与专属倍速，自动跨端同步',
        '支持章节内按关键词或集号即时检索',
        '清晰呈现全书整体进度与当前收听回目'
      ],
      render: () => `
        <div class="real-desktop-frame">
          <div class="window-chrome" aria-hidden="true">
            <div class="window-dots"><span></span><span></span><span></span></div>
            <span class="window-title">西游记 · 共 100 集</span>
            <span style="width:42px;"></span>
          </div>
          <img src="./assets/screens/windows-detail.png" alt="专辑详情页实机截图：《西游记》简介、片头片尾规则与百回古典章节列表" width="1280" height="800" />
        </div>`
    },
    player: {
      eyebrow: 'NOW PLAYING · 沉浸播放',
      title: '封面流光氛围，只留声音与你',
      desc: '点击底部播控条展开全窗沉浸播放页，背景自动提取当前专辑封面色调晕染，片头片尾快捷胶囊、倍速、睡前定时、书签与待播队列触手可及。',
      bullets: [
        '动态提取专辑封面主色调，营造柔和不刺眼的夜间听书氛围',
        '倍速（0.75×–3.0×）、快退/快进秒数与睡前定时单手可调',
        '支持在任意时间点打下文字书签并一键回跳',
        '与悬浮迷你小窗互斥切换，专注工作时也能随手控播'
      ],
      render: () => `
        <div class="real-desktop-frame">
          <img src="./assets/screens/windows-player.png" alt="沉浸播放页实机截图：《西游记》第七回暖色封面取色背景与完整播控界面" width="1280" height="800" />
        </div>`
    },
    tv: {
      eyebrow: 'tvOS · Apple TV 4K',
      title: '把好声音请进客厅音响',
      desc: '专为 4K 大屏与 Siri Remote 焦点导航设计。深色客厅氛围搭配精选推荐横幅与热播榜单，配合 HomePod 或家庭影院轻松享听。',
      bullets: [
        '原生焦点缩放反馈，遥控器轻划即可在听见、书架与搜索间切换',
        '支持 iPhone 扫码一键配对同步服务器列表，免去电视打字输入',
        '完整承接 iCloud 与 WebDAV 加密进度同步',
        '适合全家客厅共听古典评书与睡前故事'
      ],
      render: () => `
        <div class="real-tv-frame">
          <img src="./assets/screens/tv-home.png" alt="Apple TV 4K 实机截图：精选推荐《西游记》与热播排行榜 01 至 06 经典名著封面" width="1600" height="900" />
        </div>`
    },
    watch: {
      eyebrow: 'watchOS · Apple Watch',
      title: '抬腕控播，出门跑步也能独立听',
      desc: '为腕上小屏极简重排：大号播放/暂停、快退 15 秒、快进 30 秒、倍速与睡前定时一眼直达；既可控播 iPhone，也可在 Wi-Fi 或蜂窝下独立直连收听。',
      bullets: [
        '支持数码表冠精细调节音量与轻触反馈',
        '可离线缓存章节到手表，不带手机出门跑步照常听',
        '详细参数在 iPhone 端集中管理，腕上只留高频顺手开关',
        '独立收听进度自动通过 iCloud 汇合回手机与电脑'
      ],
      render: () => `
        <div class="real-watch-showcase">
          <div class="real-watch-frame">
            <img src="./assets/screens/watch-nowplaying.png" alt="Apple Watch 实机截图：《西游记》第七回播放进度、快退 15 秒、快进 30 秒、1.25 倍速与 30 分钟定时" width="416" height="496" />
          </div>
          <span class="real-watch-meta">Apple Watch · 实机运行截图</span>
        </div>`
    }
  };

  const deviceTabs = Array.from(document.querySelectorAll('.device-tab'));
  const frameHost = document.getElementById('device-frame-host');
  const stageEyebrow = document.getElementById('stage-device-eyebrow');
  const stageTitle = document.getElementById('stage-device-title');
  const stageDesc = document.getElementById('stage-device-desc');
  const stageBullets = document.getElementById('stage-device-bullets');

  function renderDevice(id) {
    const dev = DEVICES[id];
    if (!dev || !frameHost) return;
    deviceTabs.forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.device === id));
    });
    frameHost.innerHTML = dev.render();
    if (stageEyebrow) stageEyebrow.textContent = dev.eyebrow;
    if (stageTitle) stageTitle.textContent = dev.title;
    if (stageDesc) stageDesc.textContent = dev.desc;
    if (stageBullets) {
      stageBullets.innerHTML = dev.bullets.map((b) => `<li>${b}</li>`).join('');
    }
  }

  deviceTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.device) renderDevice(tab.dataset.device);
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + deviceTabs.length) % deviceTabs.length;
      const nextTab = deviceTabs[nextIdx];
      nextTab.focus();
      if (nextTab.dataset.device) renderDevice(nextTab.dataset.device);
    });
  });

  // =========================================================================
  // 7. Compatible Protocols Explorer (with Semantic Mapping Chips)
  // =========================================================================
  const CHECK_SVG = '<svg class="capability-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const EXTERNAL_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>';

  const PROVIDERS = {
    audiodown: {
      name: 'AudioDown',
      mode: '兼容连接 · 多节点自动容灾与进度共享',
      badge: 'Open API',
      logo: './assets/audiodown.png',
      semantics: ['精选与榜单', '分类频道', '百集分页选集', '多节点容灾'],
      summary: '完整承接听见推荐、排行榜、分类频道与跨源搜索。针对数千集长篇专辑采用百集按页加载与本地章节缓存，点开书架即可精准定位到当前收听集数。',
      caps: [
        '按页按需加载长篇章节，支持搜集名、集号与正倒序切换',
        '多台 AudioDown 服务器共享收听记录，单服不可用自动切换',
        '支持按分段或整本加入本机离线队列，弱网通勤稳播',
        '智能识别正篇与番外编号，保持清晰简洁的章节标题'
      ],
      links: [
        { label: 'Docker Hub', host: 'hub.docker.com/r/tafebboe/audiodown', url: 'https://hub.docker.com/r/tafebboe/audiodown' }
      ],
      note: '说明：仅作为兼容客户端连接用户自行部署或已获授权的 AudioDown 服务；配置多台实例时会自动复用当前主服缓存。'
    },
    audiobookshelf: {
      name: 'Audiobookshelf',
      mode: '兼容连接 · 原生多媒体库与章节流',
      badge: 'ABS REST API',
      logo: './assets/audiobookshelf.png',
      semantics: ['媒体库范围', '系列与合集', '内嵌章节流', '会话续接'],
      summary: '直连你的自建 Audiobookshelf 实例，完整保留媒体库切换、系列合集与内嵌章节信息，同时支持播放会话续接与直连音频流平滑回退。',
      caps: [
        '支持多媒体库范围切换、系列合集浏览与书库检索',
        '读取 M4B / 多音频轨章节结构，保留原始时长与封面',
        '兼容反向代理子路径与自签局域网 HTTPS 配置',
        '结合本地书架与 iCloud / WebDAV 实现全平台进度接续'
      ],
      links: [
        { label: 'GitHub 项目', host: 'github.com/advplyr/audiobookshelf', url: 'https://github.com/advplyr/audiobookshelf' },
        { label: '官方网站', host: 'audiobookshelf.org', url: 'https://www.audiobookshelf.org' }
      ],
      note: '说明：听见有声为独立第三方兼容客户端，与 Audiobookshelf 开源项目无官方隶属关系；媒体库作为内容范围呈现，不虚构官方分类。'
    },
    emby: {
      name: 'Emby',
      mode: '兼容连接 · 有声书媒体库与文件夹目录',
      badge: 'Emby API',
      logo: './assets/emby.png',
      semantics: ['媒体库筛选', '多层文件夹树', '自然序整理', '子路径反代'],
      summary: '直接读取 Emby 媒体服务器中的有声书视图与文件夹树结构，为存放在家庭 NAS 上的个人收藏提供专注的长音频播控体验。',
      caps: [
        '原生浏览 Emby 有声书媒体库与多层文件夹目录',
        '支持账号密码与 API Token 鉴权，凭据仅留存本机钥匙串/DPAPI',
        '支持章节自然序整理、倍速、跳过空白与单书片头片尾',
        '兼容标准音频直出与反向代理子路径部署'
      ],
      links: [
        { label: '官方网站', host: 'emby.media', url: 'https://emby.media' },
        { label: 'GitHub', host: 'github.com/MediaBrowser/Emby', url: 'https://github.com/MediaBrowser/Emby' }
      ],
      note: '说明：仅通过标准接口兼容连接用户自建 Emby 服务，不修改服务端媒体元数据。'
    },
    leelaa: {
      name: 'LEELAA',
      mode: '兼容连接 · 官方服务端分类与榜单',
      badge: 'Leelaa v1',
      logo: './assets/leelaa.jpg',
      semantics: ['官方服务端分类', '精选推荐', '多端口 HTTPS', '封面持久缓存'],
      summary: '原汁原味承接 LEELAA 服务端官方分类频道、热门与最新排序及搜索体验，支持多端口 HTTPS 访问与封面本地持久化缓存。',
      caps: [
        '完整读取 LEELAA 官方服务端分类体系与精选推荐',
        '支持账号登录自动续期与非标准端口 HTTPS 稳定连接',
        '封面优先命中本地磁盘缓存，二次打开零闪烁秒开',
        '完整支持书签、单书片头片尾与多端进度同步'
      ],
      links: [
        { label: '官方文档', host: 'rdoc.leelaa.cn', url: 'https://rdoc.leelaa.cn' },
        { label: 'Docker Hub', host: 'hub.docker.com/r/leedaisen/leelaa-reader-server', url: 'https://hub.docker.com/r/leedaisen/leelaa-reader-server' }
      ],
      note: '说明：听见有声严格沿用 LEELAA 官方服务端分类结构，不混用其他协议的目录概念。'
    },
    tingreader: {
      name: 'TingReader',
      mode: '兼容连接 · 我的书单与媒体库范围筛选',
      badge: 'TingReader API',
      logo: './assets/tingreader.png',
      semantics: ['我的书单（用户歌单）', '媒体库范围管理', '正篇 + 番外全章节', '服务器独立隔离'],
      summary: '严格尊重 TingReader 自身的数据模型：将用户自建歌单呈现为「我的书单」，将媒体库作为管理范围筛选，并完整加载包含番外在内的全部章节。',
      caps: [
        '清晰区分「我的书单」（用户歌单）与媒体库范围筛选',
        '兼容完整章节偏移分页，正篇与番外不遗漏、不乱序',
        '支持按播讲者、简介与书名检索个人书库',
        '各服务器记录严格隔离，不会与其他书源的收听历史混淆'
      ],
      links: [
        { label: 'GitHub 项目', host: 'github.com/dqsq2e2/ting-reader', url: 'https://github.com/dqsq2e2/ting-reader' },
        { label: '官方网站', host: 'tingreader.cn', url: 'https://www.tingreader.cn' }
      ],
      note: '说明：TingReader 的媒体库属于管理范围，听见有声绝不将其冒充为官方内容分类。'
    },
    local: {
      name: '本地音频库',
      mode: '纯离线运行 · 无需任何服务器',
      badge: 'Local & Wi-Fi',
      logo: null,
      semantics: ['文件夹只读导入', 'M4B 内嵌章节', '自然数字排序', '局域网 Wi-Fi 传书'],
      summary: '不搭服务器也能马上开听。直接导入本机文件或整套有声书目录，或在局域网内通过浏览器 Wi-Fi 传书，享受与在线书库完全一致的听书体验。',
      caps: [
        '支持 MP3、M4A、M4B、FLAC、WAV、OGG、OPUS 等主流格式',
        '自然数字排序（自动识别第 2 集排在第 10 集之前）',
        '仅在本地只读引用或沙盒托管，绝不改写原始音频文件',
        'iOS / iPadOS 内置局域网 Wi-Fi 传书，电脑拖拽即传'
      ],
      links: [],
      note: '说明：本地音频实体文件与本机私有路径永远不会上传到 iCloud 或 WebDAV，仅保留在你自己的设备上。'
    }
  };

  const providerTabs = Array.from(document.querySelectorAll('.provider-tab'));
  const pIdentity = document.querySelector('.provider-panel-identity');
  const pTitle = document.getElementById('provider-panel-title');
  const pMode = document.getElementById('provider-panel-mode');
  const pBadge = document.getElementById('provider-panel-badge');
  const pSemantic = document.getElementById('provider-semantic-map');
  const pSummary = document.getElementById('provider-panel-summary');
  const pCaps = document.getElementById('provider-panel-caps');
  const pLinks = document.getElementById('provider-panel-links');
  const pNote = document.getElementById('provider-panel-note');

  function renderProvider(id) {
    const info = PROVIDERS[id];
    if (!info || !pTitle) return;
    providerTabs.forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.provider === id));
    });
    if (pIdentity) {
      const oldVisual = pIdentity.firstElementChild;
      let nextVisual;
      if (info.logo) {
        nextVisual = document.createElement('img');
        nextVisual.src = info.logo;
        nextVisual.alt = `${info.name} 图标`;
        nextVisual.width = 48;
        nextVisual.height = 48;
      } else {
        nextVisual = document.createElement('span');
        nextVisual.className = 'provider-logo provider-logo--local';
        nextVisual.setAttribute('aria-hidden', 'true');
        nextVisual.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>';
      }
      if (oldVisual) pIdentity.replaceChild(nextVisual, oldVisual);
    }
    pTitle.textContent = info.name;
    if (pMode) pMode.textContent = info.mode;
    if (pBadge) pBadge.textContent = info.badge;
    if (pSemantic) {
      pSemantic.innerHTML =
        '<span class="semantic-map-label">内容结构映射</span>' +
        info.semantics.map((s) => `<span class="semantic-chip">${s}</span>`).join('');
    }
    if (pSummary) pSummary.textContent = info.summary;
    if (pCaps) {
      pCaps.innerHTML = info.caps.map((text) => `<li class="capability-item">${CHECK_SVG}<span>${text}</span></li>`).join('');
    }
    if (pLinks) {
      if (Array.isArray(info.links) && info.links.length > 0) {
        pLinks.hidden = false;
        pLinks.innerHTML =
          '<span class="provider-links-label">项目地址</span>' +
          info.links
            .map(
              (item) =>
                `<a class="provider-link-pill" href="${item.url}" target="_blank" rel="noopener noreferrer"><span>${item.label}</span><span class="provider-link-host">${item.host}</span>${EXTERNAL_SVG}</a>`
            )
            .join('');
      } else {
        pLinks.hidden = true;
        pLinks.innerHTML = '';
      }
    }
    if (pNote) pNote.textContent = info.note;
  }

  providerTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.provider) renderProvider(tab.dataset.provider);
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
      const nextTab = providerTabs[(idx + dir + providerTabs.length) % providerTabs.length];
      nextTab.focus();
      if (nextTab.dataset.provider) renderProvider(nextTab.dataset.provider);
    });
  });

  // =========================================================================
  // 8. Doc Page TOC Scroll-Spy
  // =========================================================================
  const tocLinks = Array.from(document.querySelectorAll('.doc-toc a[href^="#"]'));
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const sections = tocLinks
      .map((link) => ({ link, el: document.querySelector(link.getAttribute('href')) }))
      .filter((item) => item.el);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sections.forEach(({ link, el }) => {
            link.classList.toggle('is-active', el === entry.target);
          });
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );

    sections.forEach(({ el }) => observer.observe(el));
    if (sections[0]) sections[0].link.classList.add('is-active');
  }

  // =========================================================================
  // 9. Copy-to-Clipboard & Footer Year
  // =========================================================================
  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = '已复制';
      } catch {
        const area = document.createElement('textarea');
        area.value = value;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        btn.textContent = '已复制';
      }
      setTimeout(() => { btn.textContent = original; }, 1800);
    });
  });

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
})();
